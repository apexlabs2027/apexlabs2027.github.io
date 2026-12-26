/* ShapeKit: single-stroke shape recognition (after PaleoSketch pre-processing and CALI hull features; rotation invariant) */
(function (g) {
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), TAU = Math.PI * 2;
  const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return d(p, [a[0] + t * x, a[1] + t * y]); };
  const len = p => p.reduce((s, q, i) => s + (i ? d(p[i - 1], q) : 0), 0);
  function resample(p, n) {
    const step = len(p) / (n - 1), out = [p[0]]; let acc = 0, a = p[0];
    for (let i = 1; i < p.length; i++) {
      const b = p[i]; let l = d(a, b);
      while (acc + l >= step && l > 0) { const t = (step - acc) / l; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); l = d(a, b); acc = 0; }
      acc += l; a = b;
    }
    if (out.length < n) out.push(p[p.length - 1]); return out;
  }
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  function hull(p) {
    const s = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = l => { const h = []; for (const q of l) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
    return half(s).concat(half(s.slice().reverse()));
  }
  function kgon(h, k) {                       // largest-area k corners: drop the flattest vertex until k remain
    const v = h.slice();
    while (v.length > k) { let m = 0, best = Infinity; v.forEach((q, i) => { const a = Math.abs(cross(v[(i + v.length - 1) % v.length], q, v[(i + 1) % v.length])); if (a < best) { best = a; m = i; } }); v.splice(m, 1); }
    return v;
  }
  function refine(v, p) {                     // least-squares line per side, corners where neighbours meet
    const n = v.length, sides = v.map(() => []);
    p.forEach(q => { let m = 0, best = Infinity; v.forEach((a, i) => { const e = seg(q, a, v[(i + 1) % n]); if (e < best) { best = e; m = i; } }); sides[m].push(q); });
    const lines = sides.map((s, i) => {
      const a = v[i], b = v[(i + 1) % n], c = s.filter(q => d(q, a) > d(a, b) * 0.12 && d(q, b) > d(a, b) * 0.12);
      if (c.length < 3) return [a, Math.atan2(b[1] - a[1], b[0] - a[0])];
      const m = [0, 1].map(j => c.reduce((t, q) => t + q[j], 0) / c.length); let xx = 0, yy = 0, xy = 0;
      c.forEach(q => { const x = q[0] - m[0], y = q[1] - m[1]; xx += x * x; yy += y * y; xy += x * y; });
      return [m, Math.atan2(2 * xy, xx - yy) / 2];
    });
    return v.map((q, i) => {
      const [a, s] = lines[(i + n - 1) % n], [b, t] = lines[i], den = Math.sin(t - s); if (Math.abs(den) < 0.2) return q;
      const u = ((b[0] - a[0]) * Math.sin(t) - (b[1] - a[1]) * Math.cos(t)) / den, x = [a[0] + u * Math.cos(s), a[1] + u * Math.sin(s)];
      return d(x, q) < len(v) * 0.08 ? x : q;
    });
  }
  const rot = (q, a, c) => { const x = q[0] - c[0], y = q[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const box = p => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  const snap = (a, lim) => { const s = Math.round(a / (Math.PI / 2)) * Math.PI / 2; return Math.abs(a - s) < lim ? s : a; };
  function frame(p, h) {                      // smallest enclosing rectangle
    let best;
    h.forEach((a, i) => { const b = h[(i + 1) % h.length], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), B = box(h.map(q => rot(q, -ang, [0, 0]))), area = (B[2] - B[0]) * (B[3] - B[1]); if (!best || area < best.area) best = { ang, area }; });
    let ang = ((best.ang % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); if (ang > Math.PI / 4) ang -= Math.PI / 2;
    if (Math.abs(ang) < 0.14) ang = 0;
    const B = box(p.map(q => rot(q, -ang, [0, 0]))), c = [(B[0] + B[2]) / 2, (B[1] + B[3]) / 2];
    return { ang, c, w: B[2] - B[0], h: B[3] - B[1], at: rot(c, ang, [0, 0]) };
  }
  const rect = (f, w, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => rot([f.at[0] + x * w / 2, f.at[1] + y * h / 2], f.ang, f.at));
  function ellipse(p) {
    const c = [0, 1].map(j => p.reduce((t, q) => t + q[j], 0) / p.length); let xx = 0, yy = 0, xy = 0;
    p.forEach(q => { const x = q[0] - c[0], y = q[1] - c[1]; xx += x * x; yy += y * y; xy += x * y; });
    let ang = snap(Math.atan2(2 * xy, xx - yy) / 2, 0.2), B = box(p.map(q => rot(q, -ang, c)));
    let a = (B[2] - B[0]) / 2, b = (B[3] - B[1]) / 2; const o = rot([(B[0] + B[2]) / 2, (B[1] + B[3]) / 2], ang, c);
    const round = Math.min(a, b) / Math.max(a, b) > 0.86; if (round) { a = b = (a + b) / 2; ang = 0; }
    return { name: round ? 'Circle' : 'Oval', v: Array.from({ length: 72 }, (_, i) => rot([o[0] + a * Math.cos(i / 72 * TAU), o[1] + b * Math.sin(i / 72 * TAU)], ang, o)) };
  }
  function dense(v, closed, step) { const r = closed ? v.concat([v[0]]) : v; return resample(r, Math.max(2, Math.ceil(len(r) / step))); }
  function error(p, v, D) {                   // both directions: ink on the outline, and outline covered by ink
    const near = q => v.reduce((m, a, i) => Math.min(m, seg(q, a, v[(i + 1) % v.length])), Infinity);
    const out = dense(v, true, D / 30).map(q => p.reduce((m, a, i) => i ? Math.min(m, seg(q, p[i - 1], a)) : m, Infinity));
    const ink = p.map(near), avg = a => a.reduce((s, x) => s + x, 0) / a.length;
    return { e: (avg(ink) + avg(out)) / 2 / D, max: Math.max(...ink, ...out) / D };
  }
  function fit(points, scale = 1) {
    let p = points.map(q => [q[0], q[1]]).filter((q, i, a) => !i || d(q, a[i - 1]) > 0);
    if (p.length < 4) return null;
    const B = box(p), D = Math.hypot(B[2] - B[0], B[3] - B[1]); if (D * scale < 32) return null;
    p = resample(p, 96);
    const w = points.map(q => q[2]).sort((a, b) => a - b)[points.length >> 1];
    const done = (name, v, closed) => ({ name, p: dense(v, closed, 3 / scale).map(q => [q[0], q[1], w]) });
    const a = p[0], z = p[p.length - 1], chord = d(a, z);
    if (chord > len(p) * 0.9 && p.every(q => seg(q, a, z) < chord * 0.06)) {
      const ang = Math.atan2(z[1] - a[1], z[0] - a[0]), s = Math.round(ang / (Math.PI / 4)) * Math.PI / 4, to = Math.abs(ang - s) < 0.07 ? s : ang;
      return done('Line', [a, [a[0] + chord * Math.cos(to), a[1] + chord * Math.sin(to)]], false);
    }
    let cut = null;                           // closing point, tolerating overshoot and a small gap
    for (let i = 0; i < 20; i++) for (let j = 76; j < 96; j++) { const s = d(p[i], p[j]) + (i + 95 - j) * D * 0.002; if (!cut || s < cut.s) cut = { i, j, s, gap: d(p[i], p[j]) }; }
    if (cut.gap > D * 0.25) return null;
    const ring = p.slice(cut.i, cut.j + 1); if (len(ring) < D * 1.8) return null;
    const h = hull(ring), f = frame(ring, h), tries = [];
    const add = (name, v, cost) => { const r = error(ring.concat([ring[0]]), v, D); tries.push({ name, v, e: r.e, max: r.max, score: r.e * cost }); };
    const E = ellipse(ring); add(E.name, E.v, 1);
    const square = Math.abs(f.w - f.h) < Math.max(f.w, f.h) * 0.12;
    const R = refine(rect(f, f.w, f.h), ring), W = (d(R[0], R[1]) + d(R[3], R[2])) / 2, H = (d(R[1], R[2]) + d(R[0], R[3])) / 2;   // fit sides through the ink, not around it
    f.at = [0, 1].map(j => R.reduce((t, q) => t + q[j], 0) / 4);
    add(square ? 'Square' : 'Rectangle', rect(f, square ? (W + H) / 2 : W, square ? (W + H) / 2 : H), 0.8);
    [[3, 'Triangle', 1], [4, 'Quadrilateral', 1.4], [5, 'Pentagon', 1.6], [6, 'Hexagon', 1.7]].forEach(([k, name, cost]) => { if (h.length < k) return; const v = refine(kgon(h, k), ring);
      if (k > 3 && v.some((u, i) => d(u, v[(i + 1) % k]) < D * 0.1)) return;   // a stub side is just the closing joint
      if (k > 3 && v.some((u, i) => { const a = v[(i + k - 1) % k], b = v[(i + 1) % k]; return ((a[0] - u[0]) * (b[0] - u[0]) + (a[1] - u[1]) * (b[1] - u[1])) / (d(a, u) * d(b, u) || 1) < -0.87; })) return;   // a nearly flat corner is not a corner
      add(name, v, cost); });
    const q = tries.find(t => t.name === 'Quadrilateral');
    const right = q && q.v.every((u, i) => { const a = q.v[(i + 3) % 4], b = q.v[(i + 1) % 4]; return Math.abs(((a[0] - u[0]) * (b[0] - u[0]) + (a[1] - u[1]) * (b[1] - u[1])) / (d(a, u) * d(b, u) || 1)) < 0.2; });
    if (right && tries.some(t => /Square|Rectangle/.test(t.name) && t.e < 0.027)) for (let i = tries.length - 1; i >= 0; i--) if (/Quadrilateral|gon$/.test(tries[i].name)) tries.splice(i, 1);
    if (q && !right) {                        // a rhombus drawn upright becomes an exact diamond
      const Q = box(q.v), mx = (Q[0] + Q[2]) / 2, my = (Q[1] + Q[3]) / 2, V = [[mx, Q[1]], [Q[2], my], [mx, Q[3]], [Q[0], my]];
      if (V.every(t => q.v.some(u => d(t, u) < D * 0.09))) add('Diamond', V, 0.9);
    }
    tries.sort((x, y) => x.score - y.score);
    const best = tries.find(t => t.e < 0.027 && t.max < (/gon/.test(t.name) ? 0.07 : 0.11));
    return best ? done(best.name, best.v, true) : null;
  }
  g.ShapeKit = { fit };
})(typeof window !== 'undefined' ? window : globalThis);
