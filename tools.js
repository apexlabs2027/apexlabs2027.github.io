// Laser pointer (temporary glowing ink) (shape tidying lives in shapekit.js).
(() => {
  const $ = id => document.getElementById(id), T = window.TOOLS = { laser: false, shape: false, last: null };
  const say = m => { const t = $('toast'); t.textContent = m; t.classList.add('show', 'on'); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove('show', 'on'), 1800); };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const length = P => P.reduce((t, q, i) => i ? t + dist(P[i - 1], q) : 0, 0);
  function even(P, n) {                                     // n points evenly spaced along the path
    const step = length(P) / (n - 1), out = [P[0]]; let a = P[0], need = step;
    for (let i = 1; i < P.length; i++) { let b = P[i], d = dist(a, b); while (d >= need && d > 0) { a = [a[0] + (b[0] - a[0]) * need / d, a[1] + (b[1] - a[1]) * need / d]; out.push(a); d = dist(a, b); need = step; } need -= d; a = b; }
    while (out.length < n) out.push(P[P.length - 1]); return out;
  }
  const near = (A, B) => A.reduce((t, a) => { let m = 1e18; for (const b of B) { const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; if (d < m) m = d; } return t + Math.sqrt(m); }, 0) / A.length;
  const straight = (P, a, b) => { const c = dist(a, b) || 1; return Math.max(...P.map(q => Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / c)) < c * 0.09; };
  // Returns { i, a, b, fx, fy } for a confident match, otherwise null so the drawing is left alone.
  window.recognise = (raw, outline, count, scale) => {
    if (raw.length < 6) return null;
    const L = length(raw), xs = raw.map(q => q[0]), ys = raw.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, D = Math.hypot(w, h);
    if (D * scale < 40) return null;                        // handwriting-sized marks are never changed
    const P = even(raw, 96), A = P[0], B = P[95], gap = dist(A, B);
    if (gap > L * 0.24) {                                    // open: only a line or an arrow
      if (gap > L * 0.93 && straight(P, A, B)) return { i: 0, a: A, b: B };
      let t = 0; P.forEach((q, i) => { if (dist(A, q) > dist(A, P[t])) t = i; });
      const tip = P[t], shaft = dist(A, tip), head = P.slice(t), hl = length(head);
      if (straight(P.slice(0, t + 1), A, tip) && hl > shaft * 0.15 && hl < shaft * 1.1 && head.every(q => dist(q, tip) < shaft * 0.4) && head.some(q => dist(q, tip) > shaft * 0.1)) return { i: 1, a: A, b: tip };
      return null;
    }
    if (L < D * 1.7 || L > D * 6) return null;                // too flat, or a scribble
    let best = null;
    const off = (Q, ox, oy) => Q.reduce((t, q) => t + Math.abs(Math.hypot((q[0] - ox) / (w / 2 || 1) - 1, (q[1] - oy) / (h / 2 || 1) - 1) - 1), 0) / Q.length;
    const cornered = off(P, x0, y0) > 0.08;              // has corners: never turn it into an oval
    for (let i = 2; i < count; i++) {
      const cs = outline(i), ring = even([...cs.pts, cs.pts[0]].map(q => [q[0] * w, q[1] * h]), 160);
      if (cornered && off(ring, 0, 0) < 0.03) continue;
      for (const [fx, fy] of [[0, 0], [0, 1], [1, 0]]) {
        const S = ring.map(q => [x0 + (fx ? w - q[0] : q[0]), y0 + (fy ? h - q[1] : q[1])]);
        const err = (near(P, S) + near(S, P)) / 2 / D, score = err * (i > 7 ? 1.12 : 1);   // simple shapes win ties
        if (!best || score < best.score) best = { i, fx, fy, err, score, a: [x0, y0], b: [x0 + w, y0 + h] };
      }
    }
    return best && best.err < 0.038 ? best : null;
  };

  addEventListener('DOMContentLoaded', () => {
    const cv = $('cv'), lc = document.createElement('canvas'), g = lc.getContext('2d'); lc.id = 'laser'; cv.after(lc);
    let trails = [], live = null, raf = 0;
    const off = document.createElement('canvas'), o = off.getContext('2d'), LIFE = 6000, RED = '#ff2d46';
    let ink = RED, custom = ''; try { const v = localStorage.getItem('sketchpad:laser-hex'); if (/^#[0-9a-f]{6}$/i.test(v)) custom = v; } catch (_) {}

    const bar = document.createElement('div'); bar.id = 'lzbar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Laser colour');
    const make = (label, pick) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.onclick = pick; bar.append(b); return b; };
    const hex = document.createElement('input'); hex.placeholder = '#RRGGBB'; hex.maxLength = 7; hex.spellcheck = false; hex.hidden = true; hex.setAttribute('aria-label', 'Custom hex colour');
    const sw = [['Red', RED], ['Orange', '#ff9500'], ['Green', '#28cd5f'], ['Blue', '#1e90ff'], ['Purple', '#af52de']]
      .map(([n, c]) => { const b = make(n, () => { ink = c; hex.hidden = true; mark(); }); b.style.setProperty('--c', c); b.dataset.c = c; return b; });
    const own = make('Custom colour', () => { hex.hidden = !hex.hidden; if (custom) ink = custom; mark(); if (!hex.hidden) { hex.value = custom; hex.focus(); } });
    own.textContent = '#'; bar.append(hex);
    function mark() {
      sw.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === ink));
      own.setAttribute('aria-pressed', ink === custom); own.classList.toggle('set', !!custom); own.style.setProperty('--c', custom || 'transparent');
    }
    hex.oninput = () => {
      let v = hex.value.trim().replace(/^#/, ''); if (v.length === 3) v = v.replace(/./g, '$&$&');
      if (!/^[0-9a-f]{6}$/i.test(v)) return;
      ink = custom = '#' + v.toLowerCase(); mark(); try { localStorage.setItem('sketchpad:laser-hex', custom); } catch (_) {}
    };
    hex.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') hex.hidden = true; };
    mark(); document.body.append(bar);

    const fit = () => { const r = devicePixelRatio || 1; for (const [c, x] of [[lc, g], [off, o]]) { c.width = innerWidth * r; c.height = innerHeight * r; x.setTransform(r, 0, 0, r, 0, 0); } };
    // opaque, tapering segments: overlaps are invisible, so no beads along the trail
    function trace(x, t, now, wd, color) {
      x.lineCap = 'round'; x.strokeStyle = color;
      for (let i = 1; i < t.length; i++) {
        const a = 1 - (now - t[i][2]) / LIFE; if (a <= 0) continue;
        x.lineWidth = wd * Math.pow(a, 0.7); x.beginPath(); x.moveTo(t[i - 1][0], t[i - 1][1]); x.lineTo(t[i][0], t[i][1]); x.stroke();
      }
    }
    function paint() {
      const now = performance.now(); g.clearRect(0, 0, innerWidth, innerHeight);
      trails = trails.filter(t => t === live || now - t[t.length - 1][2] < LIFE);
      for (const t of trails) {
        o.clearRect(0, 0, innerWidth, innerHeight); trace(o, t, now, 9, t.c);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = t.c; g.shadowBlur = 18; g.drawImage(off, 0, 0); g.restore();   // one glow per trail
        trace(g, t, now, 3, '#fff');
      }
      raf = trails.length ? requestAnimationFrame(paint) : 0;
    }
    const at = e => [e.clientX, e.clientY, performance.now()];
    lc.onpointerdown = e => { if (e.button || !e.isPrimary) return; lc.setPointerCapture(e.pointerId); live = [at(e), at(e)]; live.c = ink; trails.push(live); if (!raf) paint(); };
    lc.onpointermove = e => { if (live && e.isPrimary) { live.push(at(e)); if (!raf) paint(); } };
    lc.onpointerup = lc.onpointercancel = () => { live = null; };
    lc.onwheel = e => { e.preventDefault(); cv.dispatchEvent(new WheelEvent('wheel', e)); };
    addEventListener('resize', fit); fit();
    function set(key, on) {
      T[key] = on; 
      const b = $('lz'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      if (key === 'laser') { if (on) T.deselect?.(); lc.classList.toggle('on', on); bar.classList.toggle('open', on); hex.hidden = true; live = null; }
    }
    $('lz').onclick = () => { set('laser', !T.laser); say(T.laser ? 'Laser pointer on' : 'Laser pointer off'); };
    document.addEventListener('click', e => {                 // picking any other tool puts the laser away
      const b = T.laser && e.target.closest('#ui button,#mm button,#bp button,#pal button,#shp button,#hm button');
      if (b && !['lz', 'undo', 'redo', 'more', 'fs', 'th'].includes(b.id) && b.dataset.id !== 'lz') set('laser', false);
    }, true);
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input,textarea')) return;
      const k = e.key.toLowerCase(); if (k === 'l') $('lz').click(); else if (T.laser && ['escape', 'p', 'e', 'h', 'v', 't', 'b'].includes(k)) set('laser', false);
    });
  });
})();
