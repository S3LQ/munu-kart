// Sync between the kiosk and the TVs through ntfy.sh (free pub/sub, no account).
// Every change is a message. Every screen replays the messages and ends up with the same queue.
(function () {
  const cfg = window.KO_CONFIG;
  const qs = new URLSearchParams(location.search);
  const BASE = (qs.get('ntfy') || 'https://ntfy.sh').replace(/\/$/, '');
  const TOPIC = qs.get('rom') || cfg.topic;

  const items = new Map();   // id -> sak
  const seen = new Set();    // ntfy message ids already replayed
  const listeners = [];
  let es, online = false;

  const startOfDay = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

  function apply(ev) {
    if (!ev || !ev.t) return;
    if (ev.t === 'add' && ev.id && !items.has(ev.id)) items.set(ev.id, { ...ev, status: 'waiting' });
    if (ev.t === 'status' && items.has(ev.id)) Object.assign(items.get(ev.id), { status: ev.status, updatedAt: ev.ts });
  }

  function emit() {
    const today = startOfDay();
    // Sign-ups nobody closed drop off after cfg.staleAfterMin (default 2 hours) without a change.
    const stale = Date.now() - (cfg.staleAfterMin || 120) * 60000;
    const list = [...items.values()]
      .filter(i => i.ts >= today && (i.updatedAt || i.ts) >= stale && (i.status === 'waiting' || i.status === 'active'))
      .sort((a, b) => a.ts - b.ts);
    listeners.forEach(fn => fn(list, online));
  }

  let emitTimer;
  const emitSoon = () => { clearTimeout(emitTimer); emitTimer = setTimeout(emit, 30); };

  function connect() {
    try { es && es.close(); } catch {}
    es = new EventSource(`${BASE}/${encodeURIComponent(TOPIC)}/sse?since=all`);
    es.onopen = () => { online = true; emitSoon(); };
    es.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.event && m.event !== 'message') return;
      if (seen.has(m.id)) return; seen.add(m.id);
      try { apply(JSON.parse(m.message)); } catch {}
      emitSoon();
    };
    es.onerror = () => { online = false; emitSoon(); if (es.readyState === 2) setTimeout(connect, 3000); };
  }

  // ntfy.sh refuses publishes from web pages on other sites (403, no CORS).
  // In the kiosk app (munu-ko.apk) messages are therefore sent by the app, which ntfy accepts.
  const pending = {};
  window.__koNativeDone = (id, status) => { const p = pending[id]; if (!p) return; delete pending[id]; status >= 200 && status < 300 ? p.ok() : p.fail(new Error('Publisering feilet: ' + status)); };
  function viaApp(body) {
    return new Promise((ok, fail) => {
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      pending[id] = { ok, fail };
      setTimeout(() => { if (pending[id]) { delete pending[id]; fail(new Error('Tidsavbrudd')); } }, 15000);
      window.MunuKoNative.publish(TOPIC, body, id);
    });
  }

  async function publish(ev) {
    ev.ts = ev.ts || Date.now();
    const body = JSON.stringify(ev);
    if (window.MunuKoNative && !qs.get('ntfy')) {
      await viaApp(body);
    } else {
      const r = await fetch(`${BASE}/${encodeURIComponent(TOPIC)}`, { method: 'POST', body });
      if (!r.ok) throw new Error('Publisering feilet: ' + r.status);
    }
    apply(ev); emitSoon();   // show it locally at once
    return ev;
  }

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  window.KO = {
    cfg,
    onChange(fn) { listeners.push(fn); },
    add(data) { return publish({ t: 'add', id: uid(), ...data }); },
    // Today's queue number: 1 for the first sign-up today, counting up. Never starts at 0.
    nextNo() {
      const today = startOfDay();
      let max = 0, n = 0;
      for (const i of items.values()) if (i.ts >= today) { n++; if (+i.no > max) max = +i.no; }
      return Math.max(max, n) + 1;
    },
    setStatus(id, status) { return publish({ t: 'status', id, status }); },
    team: id => cfg.teams.find(t => t.id === id) || { name: '?' },
    area: id => cfg.areas.find(c => c.id === id) || { name: '', icon: '', recommend: [] },
    type: id => cfg.types.find(c => c.id === id) || { name: '', icon: '' },
    esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    start: connect,
  };

  setInterval(emit, 30000);  // refreshes "waiting x min" and rolls over at midnight
})();
