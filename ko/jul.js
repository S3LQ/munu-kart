// munu. kø — Christmas theme: a string of lights and snow.
// On from 1 December to 6 January. Override with theme in config.js: 'jul' (always), 'off' (never), 'auto'.
(function () {
  const mode = (window.KO_CONFIG && window.KO_CONFIG.theme) || 'auto';
  const d = new Date();
  const season = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  const on = mode === 'jul' || (mode === 'auto' && season);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COLORS = ['#CF2141', '#F6C34A', '#2fbf71', '#F1B7F2', '#D6F3FF'];

  // String of lights: a sagging wire with bulbs that twinkle out of step.
  function lights(el, { count = 18, height = 26 } = {}) {
    if (!on || !el) return;
    const w = 1000, sag = height * .45;
    let path = `M0 4`, bulbs = '';
    for (let i = 0; i < count; i++) {
      const x0 = (i / count) * w, x1 = ((i + 1) / count) * w, mx = (x0 + x1) / 2;
      path += ` Q${mx} ${4 + sag * 2} ${x1} 4`;
      const c = COLORS[i % COLORS.length], delay = ((i * 37) % 23) / 10;
      bulbs += `<g transform="translate(${mx} ${4 + sag})"><rect x="-2.6" y="-1" width="5.2" height="4" rx="1" fill="#2a3150"/>
        <ellipse cx="0" cy="9" rx="5" ry="7.5" fill="${c}" class="kb" style="animation-delay:${delay}s"/></g>`;
    }
    const div = document.createElement('div');
    div.className = 'ko-lights';
    div.innerHTML = `<svg viewBox="0 0 ${w} ${height + 8}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${path}" fill="none" stroke="#2a3150" stroke-width="1.6"/>${bulbs}</svg>`;
    el.appendChild(div);
  }

  // Snow: a canvas over the content that ignores taps.
  // Kept light for slow screens (the Elo kiosk): 1× pixels, at most `fps` frames a second,
  // nothing drawn while the element is hidden, and the snowdrift redrawn only when it grows.
  function snow(el, { count = 60, color = '255,255,255', opacity = .85, size = 1, pile = 0, fps = 30, res = 1 } = {}) {
    if (!on || !el || reduce) return null;
    const cv = document.createElement('canvas');
    cv.className = 'ko-snow';
    el.appendChild(cv);
    const cx = cv.getContext('2d');
    let W = 0, H = 0, flakes = [], raf = 0, running = true;
    const dpr = res;   // < 1 draws fewer pixels (softer flakes, much cheaper)
    function resize() {
      W = el.clientWidth; H = el.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function flake(top) {
      const r = (Math.random() * 2.2 + .8) * size;
      const a = .35 + Math.random() * .6;
      return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r, vy: .25 + r * .22, ph: Math.random() * 6.28, sw: .4 + Math.random() * .8, fs: `rgba(${color},${(a * opacity).toFixed(2)})` };
    }
    // pile > 0: flakes that land build a snowdrift along the bottom, up to pile × height.
    const BINS = 80, drift = new Float32Array(BINS);
    const layer = document.createElement('canvas'), lx = layer.getContext('2d');
    let driftDirty = false;
    function drawDrift() {
      layer.width = W * dpr; layer.height = Math.ceil((H * pile + 24) * dpr);
      lx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const LH = layer.height / dpr;
      lx.clearRect(0, 0, W, LH); lx.beginPath(); lx.moveTo(0, LH);
      for (let i = 0; i <= BINS; i++) {
        const x = i / BINS * W, a = drift[Math.max(0, i - 1)], c = drift[Math.min(BINS - 1, i)];
        lx.lineTo(x, LH - (a + c) / 2);
      }
      lx.lineTo(W, LH); lx.closePath();
      lx.fillStyle = 'rgba(255,255,255,.96)'; lx.shadowColor = 'rgba(214,243,255,.9)'; lx.shadowBlur = 8; lx.fill();
      driftDirty = false;
    }
    resize(); flakes = Array.from({ length: count }, () => flake(false));
    new ResizeObserver(resize).observe(el);
    let last = performance.now();
    const minGap = 1000 / fps - 2;
    function draw(t) {
      if (!running) return;
      raf = requestAnimationFrame(draw);
      if (t - last < minGap) return;
      if (document.hidden || !el.offsetWidth) { last = t; return; }
      const dt = Math.min(50, t - last) / 16.7; last = t;
      cx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.vy * dt; f.ph += .012 * dt; f.x += Math.sin(f.ph) * f.sw * .3 * dt;
        if (pile) {
          const b = Math.max(0, Math.min(BINS - 1, Math.floor(f.x / W * BINS)));
          if (f.y > H - drift[b]) {
            const max = H * pile;
            if (drift[b] < max) {   // settle, and let it slide a little to the sides
              drift[b] += f.r * .55; driftDirty = true;
              if (b > 0 && drift[b - 1] < drift[b] - 3) drift[b - 1] += f.r * .25;
              if (b < BINS - 1 && drift[b + 1] < drift[b] - 3) drift[b + 1] += f.r * .25;
            }
            Object.assign(f, flake(true)); continue;
          }
        } else if (f.y > H + 10) Object.assign(f, flake(true));
        cx.fillStyle = f.fs; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
      }
      if (pile) {
        if (driftDirty || layer.width !== Math.round(W * dpr)) drawDrift();
        cx.drawImage(layer, 0, H - layer.height / dpr, W, layer.height / dpr);
      }
    }
    raf = requestAnimationFrame(draw);
    return { stop() { running = false; cancelAnimationFrame(raf); }, start() { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(draw); } } };
  }

  if (on) {
    document.documentElement.classList.add('jul');
    const st = document.createElement('style');
    st.textContent = `
      .ko-lights { position:absolute; left:0; right:0; top:100%; height:2.1rem; pointer-events:none; z-index:20; }
      .ko-lights svg { width:100%; height:100%; display:block; overflow:visible; }
      .ko-lights .kb { animation: kb-tw 2.6s ease-in-out infinite; }
      @keyframes kb-tw { 0%,100% { opacity:1 } 45% { opacity:.35 } 55% { opacity:.35 } }
      .ko-snow { position:absolute; inset:0; pointer-events:none; z-index:15; }
      .ko-jul-tag { display:inline-flex; align-items:center; gap:.45rem; font-weight:600; }
      .ko-jul-tag svg { flex:none; }
      .ko-tree .ko-bl { animation: ko-bl 1.8s ease-in-out infinite; }
      @keyframes ko-bl { 0%,100% { opacity:1 } 50% { opacity:.35 } }
      .ko-tree .ko-star { transform-origin: 52px 11px; animation: ko-star 2.4s ease-in-out infinite; }
      @keyframes ko-star { 0%,100% { transform: scale(1) rotate(0) } 50% { transform: scale(1.18) rotate(8deg) } }
      .ko-sleigh { position:absolute; left:0; pointer-events:none; z-index:18; will-change:transform; }
      .ko-sleigh svg { width:100%; height:100%; display:block; overflow:visible; }
      .ko-sleigh .ko-nose { animation: ko-bl .8s ease-in-out infinite; }
      .ko-dust { position:absolute; width:6px; height:6px; border-radius:50%; pointer-events:none; z-index:17; animation: ko-dust 1.4s ease-out forwards; }
      @keyframes ko-dust { to { opacity:0; transform: translateY(26px) scale(.2) } }
      .ko-frost { position:absolute; inset:0; pointer-events:none; z-index:19; border-radius:inherit;
        background: radial-gradient(circle at 0 0, rgba(255,255,255,.55), transparent 16%), radial-gradient(circle at 100% 0, rgba(255,255,255,.5), transparent 14%),
                    radial-gradient(circle at 0 100%, rgba(255,255,255,.45), transparent 14%), radial-gradient(circle at 100% 100%, rgba(255,255,255,.55), transparent 16%);
        box-shadow: inset 0 0 60px rgba(214,243,255,.45); }
      .ko-spark { position:fixed; pointer-events:none; z-index:9998; transform:translate(-50%,-50%); text-shadow:0 0 6px rgba(255,255,255,.9); animation: ko-spark .9s ease-out forwards; }
      @keyframes ko-spark { to { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(160deg) scale(.4); opacity:0 } }
      .ko-count { display:inline-flex; align-items:center; gap:.4rem; font-weight:600; }
      @media (prefers-reduced-motion: reduce) { .ko-lights .kb, .ko-tree .ko-bl, .ko-tree .ko-star { animation:none } }`;
    document.head.appendChild(st);
  }

  // A small fir tree for the "God jul" greeting.
  const tree = (s = 18, c = '#2fbf71') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2 6 10h3l-4 6h4l-3 4h12l-3-4h4l-4-6h3z" fill="${c}"/><rect x="10.5" y="20" width="3" height="3" fill="#8a5a3c"/>
    <circle cx="12" cy="2.5" r="1.6" fill="#F6C34A"/></svg>`;

  // Santa hat, drawn on a canvas context. (x, y) is the top-left corner of a w-wide box;
  // the hat is about 0.62 w tall, the brim sits at the bottom of that box.
  function hat(cx, x, y, w) {
    const P = (px, py) => [x + px * w, y + py * w];
    cx.save();
    // red body, slightly bent to the right
    cx.beginPath();
    cx.moveTo(...P(.06, .50));
    cx.bezierCurveTo(...P(.12, .18), ...P(.42, .02), ...P(.74, .06));
    cx.bezierCurveTo(...P(.88, .08), ...P(.96, .20), ...P(.93, .30));
    cx.bezierCurveTo(...P(.86, .22), ...P(.80, .30), ...P(.86, .50));
    cx.closePath();
    const g = cx.createLinearGradient(...P(0, 0), ...P(0, .5));
    g.addColorStop(0, '#e0304f'); g.addColorStop(1, '#b0182f');
    cx.fillStyle = g; cx.fill();
    // white brim
    cx.beginPath();
    const [bx, by] = P(0, .44), bw = w, bh = w * .17, r = bh / 2;
    cx.moveTo(bx + r, by); cx.lineTo(bx + bw - r, by); cx.arc(bx + bw - r, by + r, r, -Math.PI / 2, Math.PI / 2);
    cx.lineTo(bx + r, by + bh); cx.arc(bx + r, by + r, r, Math.PI / 2, Math.PI * 1.5); cx.closePath();
    cx.fillStyle = '#ffffff'; cx.shadowColor = 'rgba(0,7,67,.25)'; cx.shadowBlur = w * .03; cx.fill();
    // pom-pom
    cx.beginPath(); cx.arc(...P(.92, .31), w * .085, 0, 6.283); cx.fill();
    cx.restore();
  }

  const JUL_COLORS = ['#CF2141', '#2fbf71', '#F6C34A', '#ffffff', '#D6F3FF', '#F1B7F2'];

  // Days to Christmas Eve, as a short Norwegian line for a badge.
  function countdown(now = new Date()) {
    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    if (m === 0) return 'Godt nytt år';
    if (m !== 11) return '';
    if (d === 24) return 'Det er julaften';
    if (d > 24) return d === 31 ? 'Godt nytt år i morgen' : 'God jul';
    const days = Math.round((new Date(y, 11, 24) - new Date(y, 11, d)) / 864e5);
    return days === 1 ? '1 dag til julaften' : `${days} dager til julaften`;
  }

  // A big decorated tree (SVG string) with blinking baubles and a glowing star.
  function bigTree(h = 220) {
    const balls = [[50, 58], [38, 82], [64, 78], [30, 108], [52, 102], [72, 112], [24, 136], [44, 130], [62, 140], [80, 134]];
    const c = ['#CF2141', '#F6C34A', '#D6F3FF', '#F1B7F2', '#ffffff'];
    return `<svg class="ko-tree" viewBox="0 0 104 176" height="${h}" aria-hidden="true">
      <rect x="45" y="150" width="14" height="18" rx="2" fill="#8a5a3c"/>
      <path d="M52 14 22 64h14L14 104h16L4 150h96L74 104h16L68 64h14Z" fill="#1f8a52"/>
      <path d="M52 14 22 64h14L14 104h16L4 150h48Z" fill="#26a463"/>
      <path d="M30 70q22 14 46-4M22 110q30 16 60-6M12 146q40 14 80-8" fill="none" stroke="#F6C34A" stroke-width="2.2" stroke-dasharray="1 5" stroke-linecap="round"/>
      ${balls.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${c[i % c.length]}" class="ko-bl" style="animation-delay:${(i * .37) % 2}s"/>`).join('')}
      <circle cx="52" cy="11" r="11" fill="#F6C34A" opacity=".25"/>
      <path class="ko-star" d="M52 0l3.6 7.6 8.2 1-6 5.6 1.6 8.2L52 18.4l-7.4 4 1.6-8.2-6-5.6 8.2-1z" fill="#F6C34A"/>
    </svg>`;
  }

  // A small pile of presents (SVG string).
  function gifts(h = 90) {
    return `<svg class="ko-gifts" viewBox="0 0 120 80" height="${h}" aria-hidden="true">
      <rect x="4" y="34" width="46" height="44" rx="3" fill="#CF2141"/><rect x="24" y="34" width="6" height="44" fill="#F6C34A"/><rect x="4" y="50" width="46" height="6" fill="#F6C34A"/>
      <path d="M27 34c-8-12-20-6-10 0M27 34c8-12 20-6 10 0" fill="none" stroke="#F6C34A" stroke-width="4" stroke-linecap="round"/>
      <rect x="54" y="46" width="34" height="32" rx="3" fill="#D6F3FF"/><rect x="68" y="46" width="6" height="32" fill="#F1B7F2"/>
      <path d="M71 46c-6-9-15-4-7 0M71 46c6-9 15-4 7 0" fill="none" stroke="#F1B7F2" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="90" y="22" width="28" height="56" rx="3" fill="#1f8a52"/><rect x="101" y="22" width="6" height="56" fill="#ffffff"/>
      <path d="M104 22c-5-8-13-4-6 0M104 22c5-8 13-4 6 0" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }

  // Santa's sleigh with two reindeer flies across el every `every` seconds, leaving a sparkly trail.
  const SLEIGH = `<svg viewBox="0 0 260 90" aria-hidden="true">
    <g fill="currentColor" stroke="currentColor">
      <path d="M8 44c6-4 14-3 18 2l10-1 18-2c4 0 6 2 6 5l-2 9 4 14-4 1-5-12-14 1-4 12-4-1 2-13c-10 0-18-4-24-10z"/>
      <path d="M22 40l-6-14m6 14 4-15m-10 1-6-4m16 3 5-6" fill="none" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M78 44c6-4 14-3 18 2l10-1 18-2c4 0 6 2 6 5l-2 9 4 14-4 1-5-12-14 1-4 12-4-1 2-13c-10 0-18-4-24-10z"/>
      <path d="M92 40l-6-14m6 14 4-15m-10 1-6-4m16 3 5-6" fill="none" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M58 52 150 58M128 52l22 6" fill="none" stroke-width="1.6"/>
      <path d="M150 46h70c10 0 16-8 16-18h6c0 16-10 28-24 28h-6l-4 8h18c6 0 10-3 12-7l4 2c-3 6-9 9-16 9h-70v-4h8l4-8h-10c-8 0-12-6-8-10z"/>
    </g>
    <circle cx="20" cy="34" r="2.6" fill="#CF2141" class="ko-nose"/>
    <path d="M168 46c0-12 6-22 18-22s18 10 18 22z" fill="#CF2141"/><circle cx="186" cy="20" r="8" fill="#f4d3b8"/>
    <path d="M176 16c4-10 16-10 20 0z" fill="#CF2141"/><circle cx="198" cy="12" r="3.5" fill="#fff"/><path d="M176 24q10 10 20 0" fill="#fff"/>
    <rect x="200" y="30" width="22" height="16" rx="3" fill="#F6C34A"/><rect x="209" y="30" width="4" height="16" fill="#CF2141"/>
  </svg>`;
  function sleigh(el, { every = 60, first = 6, height = 90, color = '#D6F3FF' } = {}) {
    if (!on || !el || reduce) return;
    const fly = () => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const w = document.createElement('div');
      w.className = 'ko-sleigh'; w.style.color = color;
      w.style.height = height + 'px'; w.style.width = height * 2.9 + 'px';
      w.style.top = (8 + Math.random() * Math.max(10, r.height * .25)) + 'px';
      w.innerHTML = SLEIGH;
      el.appendChild(w);
      const dur = 9000 + Math.random() * 3000, t0 = performance.now(), W = r.width + height * 3;
      let lastDust = 0;
      (function step(t) {
        const k = (t - t0) / dur;
        if (k >= 1 || !w.isConnected) return w.remove();
        const x = r.width + 20 - k * W, y = Math.sin(k * 12) * 6 - k * 30;
        w.style.transform = `translate(${x}px, ${y}px) rotate(${-4 + Math.sin(k * 12) * 2}deg)`;
        if (t - lastDust > 120) {   // trail of sparkles behind the sleigh
          lastDust = t;
          const d = document.createElement('i');
          d.className = 'ko-dust';
          d.style.left = (x + height * 2.6) + 'px'; d.style.top = (parseFloat(w.style.top) + y + height * .6) + 'px';
          d.style.background = d.style.color = JUL_COLORS[2 + ((Math.random() * 3) | 0)];
          el.appendChild(d); setTimeout(() => d.remove(), 1400);
        }
        requestAnimationFrame(step);
      })(t0);
    };
    setTimeout(fly, first * 1000);
    setInterval(fly, every * 1000);
  }

  // Frosty corners on a screen.
  function frost(el) {
    if (!on || !el) return;
    const f = document.createElement('div'); f.className = 'ko-frost'; el.appendChild(f);
  }

  // Snowflakes and stars that pop out wherever someone taps.
  function sparkles(root = document) {
    if (!on || reduce) return;
    const glyphs = ['❄', '✦', '❅', '★', '✧'];
    root.addEventListener('pointerdown', e => {
      for (let i = 0; i < 9; i++) {
        const s = document.createElement('span');
        s.className = 'ko-spark';
        s.textContent = glyphs[i % glyphs.length];
        const a = Math.random() * 6.28, dist = 40 + Math.random() * 70;
        s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
        s.style.color = JUL_COLORS[i % JUL_COLORS.length];
        s.style.setProperty('--dx', Math.cos(a) * dist + 'px'); s.style.setProperty('--dy', Math.sin(a) * dist + 'px');
        s.style.fontSize = (12 + Math.random() * 14) + 'px';
        document.body.appendChild(s); setTimeout(() => s.remove(), 900);
      }
    }, { passive: true });
  }

  // Christmas confetti: red, green, gold and snowflakes.
  const burst = (o = {}) => window.KoConfetti && window.KoConfetti(Object.assign({ colors: JUL_COLORS, flakes: true, count: 200 }, o));

  // Everything for a TV screen in one call: frost, a sleigh now and then. Pages call this,
  // so new effects can be added here without touching the pages.
  function tv(el, { sleighEvery = 75 } = {}) {
    if (!on || !el) return;
    frost(el);
    sleigh(el, { every: sleighEvery, first: 8, height: Math.round(Math.max(60, el.clientHeight * .09)) });
  }

  window.KoJul = { on, lights, snow, tree, hat, countdown, bigTree, gifts, sleigh, frost, sparkles, burst, tv };

  // Confetti over the whole page for a few seconds. Works all year, not only at Christmas.
  window.KoConfetti = function confetti({ count = 180, ms = 4200, colors = null, flakes = false } = {}) {
    if (reduce) return;
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999';
    document.body.appendChild(cv);
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const cx = cv.getContext('2d'); cx.scale(dpr, dpr);
    const cols = colors || ['#000743', '#D6F3FF', '#F1B7F2', '#CF2141', '#F6C34A', '#2fbf71'];
    const s = Math.max(W, H) / 1000;
    const bits = Array.from({ length: count }, (_, i) => {
      const left = i % 2 === 0;   // two cannons, bottom corners
      return { x: left ? -10 : W + 10, y: H * .85, vx: (left ? 1 : -1) * (4 + Math.random() * 9) * s, vy: -(9 + Math.random() * 11) * s,
               w: (6 + Math.random() * 8) * s, h: (3 + Math.random() * 5) * s, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4,
               c: cols[i % cols.length], wob: Math.random() * 6.28, star: flakes && i % 3 === 0 };
    });
    const t0 = performance.now();
    (function frame(t) {
      const k = (t - t0) / ms;
      cx.clearRect(0, 0, W, H);
      cx.globalAlpha = k > .75 ? Math.max(0, 1 - (k - .75) / .25) : 1;
      for (const b of bits) {
        b.vy += .28 * s; b.vx *= .985; b.vy *= .985; b.wob += .15;
        b.x += b.vx + Math.sin(b.wob) * .6 * s; b.y += b.vy; b.r += b.vr;
        cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.scale(1, Math.cos(b.wob));
        if (b.star) {   // a small six-armed snowflake
          cx.strokeStyle = '#ffffff'; cx.lineWidth = 1.6 * s; cx.beginPath();
          for (let a = 0; a < 6; a++) { const r = b.w * .7; cx.moveTo(0, 0); cx.lineTo(Math.cos(a * 1.047) * r, Math.sin(a * 1.047) * r); }
          cx.stroke();
        } else { cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); }
        cx.restore();
      }
      if (k < 1) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  };
})();
