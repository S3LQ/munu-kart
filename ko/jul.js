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
  function snow(el, { count = 60, color = '255,255,255', opacity = .85, size = 1 } = {}) {
    if (!on || !el || reduce) return null;
    const cv = document.createElement('canvas');
    cv.className = 'ko-snow';
    el.appendChild(cv);
    const cx = cv.getContext('2d');
    let W = 0, H = 0, flakes = [], raf = 0, running = true;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    function resize() {
      W = el.clientWidth; H = el.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function flake(top) {
      const r = (Math.random() * 2.2 + .8) * size;
      return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r, vy: .25 + r * .22, ph: Math.random() * 6.28, sw: .4 + Math.random() * .8, a: .35 + Math.random() * .6 };
    }
    resize(); flakes = Array.from({ length: count }, () => flake(false));
    new ResizeObserver(resize).observe(el);
    let last = performance.now();
    function draw(t) {
      if (!running) return;
      const dt = Math.min(50, t - last) / 16.7; last = t;
      cx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.vy * dt; f.ph += .012 * dt; f.x += Math.sin(f.ph) * f.sw * .3 * dt;
        if (f.y > H + 10) Object.assign(f, flake(true));
        cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283);
        cx.fillStyle = `rgba(${color},${f.a * opacity})`; cx.fill();
      }
      raf = requestAnimationFrame(draw);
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
      .ko-lights .kb { animation: kb-tw 2.6s ease-in-out infinite; filter: drop-shadow(0 0 4px currentColor); }
      @keyframes kb-tw { 0%,100% { opacity:1 } 45% { opacity:.35 } 55% { opacity:.35 } }
      .ko-snow { position:absolute; inset:0; pointer-events:none; z-index:15; }
      .ko-jul-tag { display:inline-flex; align-items:center; gap:.45rem; font-weight:600; }
      .ko-jul-tag svg { flex:none; }
      @media (prefers-reduced-motion: reduce) { .ko-lights .kb { animation:none } }`;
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

  window.KoJul = { on, lights, snow, tree, hat };

  // Confetti over the whole page for a few seconds. Works all year, not only at Christmas.
  window.KoConfetti = function confetti({ count = 180, ms = 4200 } = {}) {
    if (reduce) return;
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999';
    document.body.appendChild(cv);
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const cx = cv.getContext('2d'); cx.scale(dpr, dpr);
    const cols = ['#000743', '#D6F3FF', '#F1B7F2', '#CF2141', '#F6C34A', '#2fbf71'];
    const s = Math.max(W, H) / 1000;
    const bits = Array.from({ length: count }, (_, i) => {
      const left = i % 2 === 0;   // two cannons, bottom corners
      return { x: left ? -10 : W + 10, y: H * .85, vx: (left ? 1 : -1) * (4 + Math.random() * 9) * s, vy: -(9 + Math.random() * 11) * s,
               w: (6 + Math.random() * 8) * s, h: (3 + Math.random() * 5) * s, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4,
               c: cols[i % cols.length], wob: Math.random() * 6.28 };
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
        cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cx.restore();
      }
      if (k < 1) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  };
})();
