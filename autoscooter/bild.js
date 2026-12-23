/* Alles Gemalte: Rummelplatz bei Nacht tief unten, die Platte, Autos mit der Viererbande am Steuer, Funken.
   Der Blick geht senkrecht nach unten: Hohes rückt vom Bildmittelpunkt weg, Tiefes zu ihm hin (lift). */
(() => {
  'use strict';
  const S = window.Scooter, INK = '#2b1145', TAU = Math.PI * 2;
  const COL = ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a', '#ff7ac8', '#7deaf0'], SHADE = ['#b81f33', '#1746b8', '#d98c00', '#087c48', '#c23a86', '#1d8f9c'], LIGHT = ['#ff7d74', '#74a4ff', '#ffe27a', '#63dca0', '#ffb8e2', '#c6fbff'];
  const FLOOR = { platte: ['#e9e1ff', '#d3c5f8', '#ffd84a'], loch: ['#d9f4ee', '#b5e2dd', '#ff8fb8'], flipper: ['#ffe3d2', '#fcc9b4', '#7fd4ff'], karussell: ['#fff3f0', '#ff9a9a', '#ffd84a'], eis: ['#f1fbff', '#c5e9fa', '#ffffff'], zahnrad: ['#ffeeb0', '#ffd873', '#ff8a5c'], besen: ['#e2f5c8', '#c3e59b', '#ff8fb8'] };
  const P = (d) => new Path2D(d);
  const stroke = (c, d, w) => { c.lineWidth = w; c.stroke(typeof d === 'string' ? P(d) : d); };

  // Gesichter der Viererbande, Zeichenfläche 100 breit wie in spiele/fingers.js. Pupillen kommen extra dazu.
  const FACES = [
    { eyes: [[33, 52, 11], [67, 52, 11]], pup: 6, over: P('M18 33l23 10M82 33l-23 10'), ow: 8, fill: P('M50 76c-7-9-22-7-28 5 9 5 21 4 28-1 7 5 19 6 28 1-6-12-21-14-28-5z') },
    { eyes: [[31, 50, 16], [69, 50, 16]], pup: 6, rim: 5, over: P('M47 48q3-3 6 0M38 82q12 9 24-1'), ow: 5 },
    { eyes: [[32, 48, 12], [68, 48, 12]], pup: 6.5, hair: P('M50 6C48-8 34-12 33-3s13 8 16-5M50 5c2-12 17-16 19-6'), fill: P('M27 68h46c0 17-10 25-23 25S27 85 27 68z'), tongue: P('M37 86c3-6 23-6 26 0-4 5-8 7-13 7s-9-2-13-7z') },
    { eyes: [[30, 50, 10], [66, 47, 15]], pup: 6, hair: P('M30 9l-3-14M43 4l-1-15M57 4l2-15M70 9l4-13'), over: P('M28 76q22 14 44-3'), ow: 5, tooth: 1 },
    { eyes: [[32, 54, 12], [68, 54, 12]], pup: 6, peak: P('M12 27C22 8 36 3 50 3s28 5 38 24c-13-5-27-3-38 9C39 24 25 22 12 27z'), lid: P('M19 53a13 13 0 0 1 26 0zM55 53a13 13 0 0 1 26 0z'), over: P('M19 53h26M55 53h26M31 77q19 11 38 0'), ow: 5, fangs: P('M35 80l4 11 5-8zM65 80l-4 11-5-8z') },
    { eyes: [[50, 49, 24]], pup: 12, hair: P('M38 8C37-3 32-9 25-11M62 8C63-3 68-9 75-11'), balls: [[24, -12], [76, -12]], over: P('M36 87q5-6 9 0t10 0 9 0'), ow: 5 },
  ];
  /** Kopf von Finger i um 0/0, Halbmesser r. look = Blickrichtung im Kopf, dizzy = benommen. */
  function face(c, i, r, look, dizzy) {
    const f = FACES[i], k = r / 50; c.save(); c.scale(k, k); c.translate(-50, -52); c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = INK; if (f.hair) stroke(c, f.hair, 6);
    c.fillStyle = SHADE[i]; c.beginPath(); c.arc(50, 52, 50, 0, TAU); c.fill();
    c.fillStyle = COL[i]; c.beginPath(); c.arc(46, 49, 46, 0, TAU); c.fill();
    c.strokeStyle = c.fillStyle = INK; if (f.peak) c.fill(f.peak); if (f.balls) for (const [x, y] of f.balls) { c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); }
    for (const [x, y, q] of f.eyes) {
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); if (f.rim) { c.lineWidth = f.rim; c.stroke(); }
      if (dizzy) { c.lineWidth = 5; const z = q * 0.55; c.beginPath(); c.moveTo(x - z, y - z); c.lineTo(x + z, y + z); c.moveTo(x + z, y - z); c.lineTo(x - z, y + z); c.stroke(); } else {
        const m = Math.max(1, q - f.pup); c.fillStyle = INK; c.beginPath(); c.arc(x + Math.cos(look) * m, y + Math.sin(look) * m, f.pup, 0, TAU); c.fill();
      }
    }
    if (f.lid && !dizzy) { c.fillStyle = COL[i]; c.fill(f.lid); } if (f.fangs) { c.fillStyle = '#fff'; c.fill(f.fangs); }
    c.fillStyle = INK; if (f.fill) c.fill(f.fill); if (f.tongue) { c.fillStyle = '#ff7d8c'; c.fill(f.tongue); }
    if (f.over) stroke(c, f.over, f.ow); if (f.tooth) { c.fillStyle = '#fff'; c.fillRect(48, 80, 11, 12); }
    c.restore();
  }

  const lift = (z) => 1 + z * 0.0042;

  // ---- Auto, Nase nach +x, Einheit = Halbmesser 12,5 ----
  const RUBBER = P('M-11.5-6.500Q-11-10.8-5-11.300L4.5-11.100Q12.5-9 12.5 0Q12.5 9 4.5 11.100L-5 11.300Q-11 10.8-11.5 6.500Q-12.3 0-11.5-6.500Z');
  const BODY = P('M-9.3-5Q-8.7-8.4-4-8.700L3.5-8.500Q10.2-7 10.2 0Q10.2 7 3.5 8.500L-4 8.700Q-8.7 8.4-9.3 5Q-10 0-9.3-5Z');
  function car(c, v, o) {
    const { x, y, a, seat, up, t } = v, s = (v.r || S.R) / S.R, L = (z, f) => { const k = lift(z * s); c.save(); c.translate(x * k, y * k); c.rotate(a); c.scale(s, s); f(); c.restore(); };
    if (!v.falling) { c.save(); c.translate(x + 2, y + 3); c.rotate(a); c.scale(s * 1.04, s * 1.04); c.fillStyle = 'rgba(43,17,69,.3)'; c.fill(RUBBER); c.restore(); }
    if (v.boss) L(3, () => { c.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { const q = i / 14 * TAU; c.save(); c.rotate(q); c.translate(11.4, 0); c.beginPath(); c.moveTo(0, -2); c.lineTo(3.4, 0); c.lineTo(0, 2); c.fill(); c.restore(); } });
    if (v.turbo && v.gas) L(3, () => { const f = 9 + Math.random() * 7; c.fillStyle = '#ff7a1f'; c.beginPath(); c.moveTo(-10, -5); c.lineTo(-10 - f, 0); c.lineTo(-10, 5); c.fill(); c.fillStyle = '#fff0a8'; c.beginPath(); c.moveTo(-10, -2.5); c.lineTo(-10 - f * 0.55, 0); c.lineTo(-10, 2.5); c.fill(); });
    L(2, () => { c.fillStyle = '#170628'; c.fill(RUBBER); });
    L(5, () => { c.fillStyle = INK; c.fill(RUBBER); c.strokeStyle = 'rgba(201,180,255,.5)'; c.lineWidth = 0.9; c.save(); c.scale(0.93, 0.93); c.stroke(RUBBER); c.restore(); });
    L(7, () => { c.fillStyle = SHADE[seat]; c.fill(BODY); });
    L(11, () => {
      c.fillStyle = COL[seat]; c.fill(BODY); c.save(); c.clip(BODY);
      c.fillStyle = '#fff'; c.fillRect(3.4, -1.9, 9, 3.8); c.fillStyle = LIGHT[seat]; c.fillRect(-9, -8.8, 17, 1.7);
      c.restore();
      c.fillStyle = v.dead ? '#6b5a80' : '#fff6c8'; for (const q of [-5.3, 5.3]) { c.beginPath(); c.ellipse(7.3, q, 1.5, 1.9, q > 0 ? -0.5 : 0.5, 0, TAU); c.fill(); }
      c.fillStyle = INK; c.beginPath(); c.ellipse(-2, 0, 6.6, 7, 0, 0, TAU); c.fill();
    });
    if (v.glove) L(9, () => { const q = Math.sin(t * 9) * 0.8; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(11, 0); for (let i = 0; i < 4; i++) c.lineTo(12.5 + i * 1.5, i % 2 ? 2 : -2); c.stroke(); glove(c, 21 + q, 0, 1); });
    // Kopf: steht immer richtig herum für den, dem das Auto gehört
    const k = lift(17 * s), hx = (x - Math.cos(a) * 2 * s) * k, hy = (y - Math.sin(a) * 2 * s) * k;
    c.save(); c.translate(hx, hy); c.rotate(up + (v.dizzy ? Math.sin(t * 16) * 0.25 : 0)); c.scale(s, s); face(c, seat, 7.2, a - up, v.dizzy || v.dead); c.restore();
    // Stromstange mit Wimpel
    const b0 = lift(11 * s), b1 = lift(38 * s), bx = x - Math.cos(a) * 9 * s, by = y - Math.sin(a) * 9 * s;
    c.strokeStyle = '#fff'; c.lineWidth = 1.5 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx * b0, by * b0); c.lineTo(bx * b1, by * b1); c.stroke();
    c.fillStyle = v.dead ? '#8d7ba6' : v.gas ? '#fff0a8' : LIGHT[seat]; c.beginPath(); c.arc(bx * b1, by * b1, 2.2 * s, 0, TAU); c.fill();
    if (v.balloon || v.fly) balloons(c, x, y, s * (v.fly ? 1.25 : 0.85), t, v.fly ? 3 : 1);
    if (v.gas && o && !v.falling) spark(c, bx * b1, by * b1, 4 + Math.random() * 4);
  }
  function spark(c, x, y, r) { c.strokeStyle = '#bff3ff'; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i < 4; i++) { const a = Math.random() * TAU; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.5 + Math.random() * 2 - 1, y + Math.sin(a) * r * 0.5); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); }
  function balloons(c, x, y, s, t, n) {
    const k = lift(34), px = x * k, py = y * k;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + t, bx = px + (n > 1 ? Math.cos(a) * 9 * s : 6 * s), by = py + (n > 1 ? Math.sin(a) * 9 * s : -8 * s); c.strokeStyle = '#fff'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by); c.stroke(); balloon(c, bx, by, 6.5 * s, ['#ff5fa2', '#27c4dd', '#ffd84a'][i]); }
  }
  function balloon(c, x, y, r, col) { c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 0.9, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.4, r * 0.28, r * 0.18, -0.7, 0, TAU); c.fill(); }
  function star(c, x, y, r, a) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i / 10 * TAU, z = i % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(q) * z, y + Math.sin(q) * z); } c.closePath(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.fillStyle = '#ffd84a'; c.fill(); }
  const CROWN = P('M-8 5.500L-9.5-4.500L-4.3-0.500L0-7.500L4.3-0.500L9.5-4.500L8 5.500Z');
  function crown(c, x, y, k, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.stroke(CROWN); c.fillStyle = '#ffc400'; c.fill(CROWN); c.fillStyle = '#fff'; for (const [px, py] of [[-9.5, -4.5], [0, -7.5], [9.5, -4.5]]) { c.beginPath(); c.arc(px, py, 1.7, 0, TAU); c.fill(); } c.fillStyle = '#f23d3d'; c.beginPath(); c.arc(0, 2, 1.6, 0, TAU); c.fill(); c.restore(); }
  function puddle(c, o) { const k = Math.min(1, o.age * 5, o.t); c.save(); c.translate(o.x, o.y); c.scale(k, k); c.fillStyle = '#23103a'; c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, q = o.r * (1 + 0.16 * Math.sin(a * 5 + o.by * 2)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.strokeStyle = '#8a6cd8'; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, o.r * 0.6, 3.6, 5); c.stroke(); c.strokeStyle = '#57d6c4'; c.beginPath(); c.arc(0, 0, o.r * 0.35, 3.8, 5); c.stroke(); c.restore(); }
  function arm(c, w) {
    const [ex, ey] = S.armEnd(w), A = w.arm, line = (z, col, wd, dash) => { const k = lift(z); c.strokeStyle = col; c.lineWidth = wd; c.lineCap = dash ? 'butt' : 'round'; c.setLineDash(dash || []); c.beginPath(); c.moveTo(0, 0); c.lineTo(ex * k, ey * k); c.stroke(); c.setLineDash([]); };
    c.save(); c.translate(2, 3); line(0, 'rgba(43,17,69,.3)', 9); c.restore();
    line(3, INK, 10); line(6, '#fff', 7); line(6, A.hit > 0.3 ? '#fff' : '#f23d3d', 7, [8, 8]);
  }
  function glove(c, x, y, k) {   // Boxhandschuh, Faust nach +x
    c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#fff'; c.fillRect(-6.5, -3.6, 3, 7.2);
    c.fillStyle = '#ff4f9a'; c.beginPath(); c.moveTo(-3.8, -4); c.bezierCurveTo(2, -7, 7, -5, 7, 0); c.bezierCurveTo(7, 5, 2, 6, -3.8, 4); c.fill();
    c.fillStyle = '#c92670'; c.beginPath(); c.ellipse(-0.5, -4.2, 3.2, 1.9, 0.3, 0, TAU); c.fill(); c.restore();
  }
  function tyre(c, t, sc) {
    c.save(); c.translate(t.x * sc, t.y * sc); c.rotate((t.t || 0) * 9); const r = t.r;
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = COL[t.seat]; c.lineWidth = r * 0.3; c.setLineDash([r * 0.7, r * 0.35]); c.beginPath(); c.arc(0, 0, r * 0.7, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#efe7ff'; c.beginPath(); c.arc(0, 0, r * 0.32, 0, TAU); c.fill(); c.restore();
  }
  function icon(c, kind) {     // Zeichen auf der Kiste, etwa 12 breit
    if (kind === 'handschuh') glove(c, 0, 0, 0.95);
    else if (kind === 'turbo') { c.fillStyle = '#ff7a1f'; for (const x of [-5, 0.5]) { c.beginPath(); c.moveTo(x, -5); c.lineTo(x + 5.5, 0); c.lineTo(x, 5); c.lineTo(x + 1.6, 0); c.fill(); } }
    else if (kind === 'ballon') balloon(c, 0, -1, 5, '#ff5fa2');
    else if (kind === 'oel') { c.fillStyle = '#23103a'; c.beginPath(); c.moveTo(0, -6.5); c.bezierCurveTo(2, -2, 5, 0, 5, 2.5); c.arc(0, 2.5, 5, 0, Math.PI); c.bezierCurveTo(-5, 0, -2, -2, 0, -6.5); c.fill(); c.strokeStyle = '#8a6cd8'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, 2.5, 2.8, 1.8, 3); c.stroke(); }
    else if (kind === 'strom') { c.fillStyle = '#7a35e8'; c.beginPath(); c.moveTo(1.6, -6.5); c.lineTo(-4.5, 1); c.lineTo(-0.6, 1); c.lineTo(-1.6, 6.5); c.lineTo(4.5, -1.3); c.lineTo(0.6, -1.3); c.fill(); }
    else { c.fillStyle = '#0b9456'; c.beginPath(); c.arc(0, -4, 2.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-3, -3); c.lineTo(3, -3); c.lineTo(5.5, 5.5); c.lineTo(-5.5, 5.5); c.fill(); }
  }
  function tally(c, x, y, n, up) { c.save(); c.translate(x, y); c.rotate(up); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 6.4, 0, TAU); c.fill(); c.fillStyle = '#ffd84a'; c.font = '8.5px Chango'; c.textAlign = 'center'; c.fillText(n, 0, 3.1); c.restore(); }
  function item(c, it, t) {
    const p = Math.min(1, it.t * 4), k = lift(5 + Math.sin(t * 4) * 2), s = p * (1 + Math.sin(t * 4) * 0.04);
    c.fillStyle = 'rgba(43,17,69,.28)'; c.beginPath(); c.arc(it.x + 1.5, it.y + 2.5, 9 * p, 0, TAU); c.fill();
    c.save(); c.translate(it.x * k, it.y * k); c.scale(s, s); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 8.3, 0, TAU); c.fill(); icon(c, it.kind); c.restore();
  }

  // ---- Platte ----
  function cached(w, s, pad) {
    const k = pad < 0 ? 'p0' : 'p1'; if (s[k] && s.pt === w.turn) return s[k];
    if (s.pt !== w.turn) { s.p0 = s.p1 = null; s.pt = w.turn; } return s[k] = segPath(w, s, w.turn, pad);
  }
  function segPath(w, s, turn, pad) {
    const r = S.RINGS[s.ring], p = new Path2D(), n = r.n, a0 = turn + s.i / n * TAU, a1 = turn + (s.i + 1) / n * TAU;
    if (r.a === 0) { p.ellipse(0, 0, r.b * w.ax - pad, r.b * w.ay - pad, 0, 0, TAU); return p; }
    const o = pad / 100, g = (q) => o / q;
    const arc = (q, x, y, ccw) => { for (let i = 0; i <= 8; i++) { const a = ccw ? y - (y - x) * i / 8 : x + (y - x) * i / 8; p.lineTo(Math.cos(a) * q * w.ax, Math.sin(a) * q * w.ay); } };
    arc(r.b - o, a0 + g(r.b), a1 - g(r.b), false); arc(r.a + o, a0 + g(r.a), a1 - g(r.a), true); p.closePath(); return p;
  }
  function mid(w, s, turn) { const r = S.RINGS[s.ring], a = turn + (s.i + 0.5) / r.n * TAU, q = r.a ? (r.a + r.b) / 2 : 0; return [Math.cos(a) * q * w.ax, Math.sin(a) * q * w.ay]; }
  function floor(c, w, t) {
    const F = FLOOR[w.arena], live = w.segs.filter((s) => s.state !== S.GONE);
    for (const [z, col] of [[-26, '#14051f'], [-15, '#3b1a63'], [-6, '#6a3fa6']]) { c.save(); const k = lift(z); c.scale(k, k); c.fillStyle = col; for (const s of live) c.fill(cached(w, s, -0.3)); c.restore(); }
    for (const s of live) {
      const p = cached(w, s, 0.55), core = s.ring === 4, warn = s.state === S.WARN;
      c.save(); if (warn) c.translate(Math.random() * 1.6 - 0.8, Math.random() * 1.6 - 0.8);
      c.fillStyle = core ? F[2] : (s.i + (w.arena === 'karussell' || w.arena === 'zahnrad' ? 0 : s.ring)) % 2 ? F[1] : F[0]; c.fill(p);
      if (warn) { c.fillStyle = Math.sin(s.t * 19) > 0 ? '#ff4a2b' : '#ffb347'; c.fill(p); }
      if (!core && !warn) { const [x, y] = mid(w, s, w.turn); c.fillStyle = 'rgba(43,17,69,.13)'; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); }
      c.restore();
    }
    if (live.some((s) => s.ring === 4)) { c.save(); c.scale(w.ax / 100, w.ay / 100); c.rotate(w.turn); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, q = i % 2 ? 7 : 15; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); }
    // Lauflicht am Rand
    for (const s of live) if (s.ring === 0) for (let j = 0; j < 3; j++) {
      const id = s.i * 3 + j, a = w.turn + (id + 0.5) / 36 * TAU, x = Math.cos(a) * 0.965 * w.ax, y = Math.sin(a) * 0.965 * w.ay, on = (id + Math.floor(t * 7)) % 3 === 0;
      c.fillStyle = INK; c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); c.fillStyle = on ? '#fff3b0' : '#e79a1c'; c.beginPath(); c.arc(x, y, on ? 1.9 : 1.5, 0, TAU); c.fill();
    }
  }
  function post(c, p) {
    const s = 1 + p.hit * 0.18; c.fillStyle = 'rgba(43,17,69,.3)'; c.beginPath(); c.arc(p.x + 2, p.y + 3, p.r * 1.1, 0, TAU); c.fill();
    for (const [z, r, col] of [[1, 1, INK], [7, 1, '#0b7f94'], [13, 1, p.hit > 0.3 ? '#fff' : '#27c4dd'], [14, 0.66, '#fff'], [15, 0.4, p.hit > 0.3 ? '#ffd84a' : '#f23d3d']]) { const k = lift(z); c.fillStyle = col; c.beginPath(); c.arc(p.x * k, p.y * k, p.r * r * (z > 6 ? s : 1), 0, TAU); c.fill(); }
  }

  // ---- Rummelplatz unten, einmal gemalt ----
  function ground(W, H) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    c.fillStyle = '#1b0932'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#2c1350'; c.lineWidth = 34; c.lineCap = 'round'; for (const [a, b, d, e] of [[-.1, .2, 1.1, .42], [-.1, .8, 1.1, .6], [.3, -.1, .6, 1.1]]) { c.beginPath(); c.moveTo(a * W, b * H); c.lineTo(d * W, e * H); c.stroke(); }
    const put = []; for (let i = 0; i < 260 && put.length < 26; i++) {
      const r = 18 + rnd() * 34, x = rnd() * W, y = rnd() * H; if (put.some((q) => Math.hypot(q[0] - x, q[1] - y) < q[2] + r + 9)) continue; put.push([x, y, r]);
      const [m, d] = [['#6b2350', '#4b1740'], ['#233d85', '#1a2b63'], ['#7a4a1e', '#553015'], ['#1c5a56', '#143f43']][Math.floor(rnd() * 4)], n = 12, o = rnd() * 3;
      for (let k = 0; k < n; k++) { c.fillStyle = k % 2 ? m : d; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, o + k / n * TAU, o + (k + 1) / n * TAU); c.fill(); }
      c.fillStyle = '#ffcf6b'; c.globalAlpha = 0.75; for (let k = 0; k < n; k++) { c.beginPath(); c.arc(x + Math.cos(o + k / n * TAU) * (r + 2), y + Math.sin(o + k / n * TAU) * (r + 2), 1.3, 0, TAU); c.fill(); } c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); c.globalAlpha = 1;
    }
    return cv;
  }

  // ---- Teilchen ----
  const marks = [];   // Reifenspuren
  const bits = [], falls = [], rings = [], texts = [];
  function burst(x, y, n, cols, v, life = 0.5) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (0.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: life * (0.5 + Math.random()), m: life, c: cols[i % cols.length], r: 1.2 + Math.random() * 1.8 }); } }
  function tick(dt) {
    for (const [l, f] of [[bits, (b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - 2.5 * dt; b.vy *= 1 - 2.5 * dt; }], [falls, (b) => { b.z += b.vz * dt; b.vz += 420 * dt; b.x += (b.vx || 0) * dt; b.y += (b.vy || 0) * dt; b.a = (b.a || 0) + b.w * dt; }], [rings, () => { }], [marks, () => { }], [texts, () => { }]])
      for (let i = l.length; i--;) { f(l[i]); if ((l[i].l -= dt) <= 0) l.splice(i, 1); }
  }
  function clear() { marks.length = bits.length = falls.length = rings.length = texts.length = 0; }

  let bg = null;
  /** view: { W, H, dpr, cx, cy, s, up[seat], humans } */
  function draw(c, view, w, t, shake) {
    const { W, H, dpr, cx, cy, s } = view; if (!bg || bg.width !== W || bg.height !== H) bg = ground(W, H);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(bg, 0, 0);
    if (!w) return;
    c.translate(cx + shake[0], cy + shake[1]); c.rotate(view.rot); c.scale(s, s);
    const deep = falls.filter((f) => f.z > 26), high = falls.filter((f) => f.z <= 26);
    const fall = (f) => {
      const k = 1 / (1 + f.z * 0.0042); c.save(); c.globalAlpha = Math.min(1, f.l * 2.5);
      if (f.kind === 'seg') { c.translate(f.mx * k, f.my * k); c.rotate(f.a); c.scale(k, k); c.translate(-f.mx, -f.my); c.fillStyle = f.z < 60 ? '#ff7a3d' : '#7b56b8'; c.fill(f.path); }
      else { c.translate(f.x * k, f.y * k); c.scale(k, k); if (f.kind === 'car') car(c, { x: 0, y: 0, a: f.a, seat: f.seat, up: view.up[f.seat] + f.a * 0.6, r: f.r, dizzy: true, falling: true, t }); else if (f.kind === 'tyre') tyre(c, { x: 0, y: 0, r: 7, seat: f.seat, t }, 1); else post(c, { x: 0, y: 0, r: 9, hit: 0 }); }
      c.restore();
    };
    deep.forEach(fall); floor(c, w, t); high.forEach(fall);
    // Reifenspuren, Öl, Sterne, Krone am Boden
    if (marks.length) { c.lineCap = 'round'; c.lineWidth = 2.2; for (const m of marks) if (S.solid(w, m.x, m.y)) { c.strokeStyle = `rgba(43,17,69,${Math.min(0.16, m.l * 0.05)})`; c.beginPath(); c.moveTo(m.x - m.dy * 5, m.y + m.dx * 5); c.lineTo(m.x - m.dy * 5 - m.dx * m.n, m.y + m.dx * 5 - m.dy * m.n); c.moveTo(m.x + m.dy * 5, m.y - m.dx * 5); c.lineTo(m.x + m.dy * 5 - m.dx * m.n, m.y - m.dx * 5 - m.dy * m.n); c.stroke(); } }
    const left = Math.ceil(S.C.limit - w.t); if (w.mode !== 'oben' && !w.over && left <= 10 && left > 0) for (const up of view.sides) { c.save(); c.rotate(up); c.fillStyle = 'rgba(43,17,69,.3)'; c.font = '34px Chango'; c.textAlign = 'center'; c.fillText(left, 0, view.sides.length > 1 ? Math.min(48, w.ay * 0.55) : 12); c.restore(); }
    for (const o of w.oil) puddle(c, o);
    for (const o of w.stars) { const k = Math.min(1, o.t * 3), h = lift(4 + Math.sin(k * Math.PI) * 30), x = o.fx + (o.x - o.fx) * k, y = o.fy + (o.y - o.fy) * k; c.fillStyle = 'rgba(43,17,69,.28)'; c.beginPath(); c.arc(x + 1.5, y + 2.5, 5.5 * k, 0, TAU); c.fill(); star(c, x * h, y * h, 7.5 * (o.fx === o.x ? k : 1), t * 1.5 + o.x); }
    if (w.crown && w.crown.by < 0) { const o = w.crown; c.fillStyle = 'rgba(43,17,69,.28)'; c.beginPath(); c.ellipse(o.x + 2, o.y + 4, 9, 7, 0, 0, TAU); c.fill(); crown(c, o.x * 1.03, o.y * 1.03, 1.05 + Math.sin(t * 5) * 0.08, Math.sin(t * 3) * 0.15); }
    for (const it of w.items) item(c, it, t);
    if (w.arm) arm(c, w);
    for (const p of w.posts) post(c, p);
    // Zielpfeil: nur für Menschen, zeigt beim Drehen, wohin es gleich geht
    for (const o of w.cars) if (o.alive && !o.fly && view.humans[o.seat] && !o.stun && !o.dead && !w.over) {
      c.save(); c.translate(o.x, o.y); c.rotate(o.a); c.fillStyle = SHADE[o.seat]; const n = o.gas ? 1 : 3;
      for (let i = 0; i < n; i++) { const x = o.r + 5 + i * 8 + (o.glove ? 12 : 0); c.globalAlpha = 0.95 - i * 0.25; c.beginPath(); c.moveTo(x, -5); c.lineTo(x + 7, 0); c.lineTo(x, 5); c.lineTo(x + 2, 0); c.fill(); } c.restore();
    }
    for (const o of w.tyres) { if (!o.air) { c.fillStyle = 'rgba(43,17,69,.28)'; c.beginPath(); c.arc(o.x + 2, o.y + 3, 7, 0, TAU); c.fill(); } tyre(c, o, lift(o.air ? 10 : 3)); }
    for (const o of w.cars) if (o.alive && !o.fly) {
      if (view.teams) { c.strokeStyle = o.team ? '#fff' : INK; c.lineWidth = 2.4; c.setLineDash(o.team ? [5, 4] : []); c.beginPath(); c.arc(o.x, o.y, o.r + 4, 0, TAU); c.stroke(); c.setLineDash([]); }
      const part = w.mode === 'krone' ? S.total(w, o.team, 'hold') / S.goal(w) : 0;   // so nah ist die Krone am Sieg
      if (part > 0) { c.lineCap = 'round'; c.strokeStyle = 'rgba(43,17,69,.35)'; c.lineWidth = 5; c.beginPath(); c.arc(o.x, o.y, o.r + 6, 0, TAU); c.stroke(); c.strokeStyle = SHADE[o.seat]; c.lineWidth = 3.6; const a = view.up[o.seat] - Math.PI / 2; c.beginPath(); c.arc(o.x, o.y, o.r + 6, a, a + TAU * Math.min(1, part)); c.stroke(); }
      if (o.safe) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(o.x, o.y, o.r + 3 + (1 - o.safe) * 10, 0, TAU); c.stroke(); }
    }
    for (const o of w.cars.filter((q) => q.alive).sort((a, b) => S.rho(w, a.x, a.y) - S.rho(w, b.x, b.y))) car(c, { ...o, up: view.up[o.seat], t, dizzy: o.stun > 0.12 }, true);
    for (const o of w.cars) if (o.alive) { const k = lift(26), u = view.up[o.seat], q = o.r / S.R; if (w.crown && w.crown.by === o.seat) crown(c, o.x * k + Math.sin(u) * 11 * q, o.y * k - Math.cos(u) * 11 * q, 0.85 * q, u); if (w.mode === 'sterne') tally(c, o.x * k - Math.sin(u) * -13 * q, o.y * k - Math.cos(u) * 13 * q, S.total(w, o.team, 'stars'), u); }
    // Ausgeschiedene mit ihrem Reifen am Rand
    if (w.mode === 'oben') for (const o of w.cars) if (!o.alive && w.t - o.fellAt > 0.8) {
      const x = Math.cos(o.orbit) * S.ORBIT * w.ax, y = Math.sin(o.orbit) * S.ORBIT * w.ay, q = 1 - o.reload / S.C.reload;
      c.save(); c.translate(x, y); const a = Math.atan2(-y, -x);
      if (q >= 1 && !w.over) { tyre(c, { x: 0, y: 0, r: 7.5, seat: o.seat, t: t * 0.3 }, 1); c.rotate(a); c.fillStyle = LIGHT[o.seat]; c.beginPath(); c.moveTo(10, -4); c.lineTo(16, 0); c.lineTo(10, 4); c.fill(); }
      else { c.globalAlpha = 0.8; c.strokeStyle = COL[o.seat]; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 6, a, a + TAU * Math.max(0.02, q)); c.stroke(); }
      c.restore();
    }
    for (const r of rings) { const k = 1 - r.l / r.m; c.strokeStyle = r.c; c.globalAlpha = 1 - k; c.lineWidth = r.w * (1 - k) + 0.4; c.beginPath(); c.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * k, 0, TAU); c.stroke(); }
    for (const b of bits) { c.globalAlpha = Math.min(1, b.l / b.m * 1.5); c.fillStyle = b.c; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); }
    for (const x of texts) { const k = 1 - x.l / x.m; c.save(); c.globalAlpha = Math.min(1, x.l * 4); const lim = Math.max(0, (view.rot ? H : W) / 2 / s - x.s.length * x.size * 0.42); c.translate(Math.max(-lim, Math.min(lim, x.x)), x.y); c.rotate(x.up); c.translate(0, -14 - k * 12); const z = Math.min(1, k * 9); c.scale(z, z); c.font = `${x.size}px Chango`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText(x.s, 0, 0); c.fillStyle = x.c; c.fillText(x.s, 0, 0); c.restore(); }
    c.globalAlpha = 1;
    // Stromausfall: Licht flackert weg
    const dark = Math.max(0, ...w.cars.filter((o) => o.alive).map((o) => o.dead));
    if (dark > 0) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = `rgba(20,5,40,${dark > 1.55 || (dark < 0.3 && Math.random() < 0.5) ? 0.12 : 0.42})`; c.fillRect(0, 0, W, H); }
  }

  window.Bild = {
    COL, SHADE, LIGHT, draw, tick, clear, burst, face, segPath, mid,
    fall: (o) => falls.push({ z: 0, vz: 30, w: 0, l: 1.5, ...o }),
    ring: (x, y, c, r1 = 26, w = 5) => rings.push({ x, y, c, r0: 4, r1, w, l: 0.35, m: 0.35 }),
    text: (x, y, s, c, up, size = 12) => texts.push({ x, y, s, c, up, size, l: 0.9, m: 0.9 }),
    mark: (x, y, a, n) => { if (marks.length > 140) marks.shift(); marks.push({ x, y, dx: Math.cos(a), dy: Math.sin(a), n, l: 5 }); },
    /** Kopf als kleines Bild für Knöpfe und Tafeln. */
    head(i, px, dizzy) { const v = document.createElement('canvas'); v.width = v.height = px * 2; v.style.width = v.style.height = px + 'px'; const c = v.getContext('2d'); c.translate(px, px * 1.13); face(c, i, px * 0.8, Math.PI / 2, dizzy); return v; },
  };
})();
