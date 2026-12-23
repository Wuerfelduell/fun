/* Der Bot probiert Schläge in einer Kopie der Welt durch und nimmt den besten, danach zittert seine Hand. */
(function (root) {
  'use strict';
  const G = root.Golf || require('./physik.js'), CELL = 10, W = 36, H = 60;

  /** Weg zum Mund je Rasterzelle, um Wände herum und durch Röhren. */
  function field(L) {
    if (L.field) return L.field;
    const D = new Float32Array(W * H).fill(1e9), open = new Uint8Array(W * H), posts = L.posts, links = {};
    const cell = (x, y) => Math.floor(y / CELL) * W + Math.floor(x / CELL);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = i * CELL + 5, y = j * CELL + 5, z = G.zoneAt(L, x, y);
      open[j * W + i] = !(L.segs.some(s => G.distSeg(s, x, y) < 9) || posts.some(p => Math.hypot(p.x - x, p.y - y) < p.r + 3) || (z && z.type === 'suppe')) ? 1 : 0;
    }
    for (const p of L.pipes) (links[cell(...p.out)] = links[cell(...p.out)] || []).push(cell(...p.in));
    for (const z of L.zones) if (z.type === 'rampe') { const c = cell(z.x + z.w / 2, z.y - 175); (links[c] = links[c] || []).push(cell(z.x + z.w / 2, z.y + z.h / 2)); }
    let front = [];
    for (const [x, y] of L.def.hole.spots || [[L.def.hole.x, L.def.hole.y]]) { D[cell(x, y)] = 0; front.push(cell(x, y)); }
    while (front.length) {
      const next = [];
      for (const c of front) {
        const cx = c % W, cy = (c / W) | 0, go = (n, d) => { if (D[c] + d < D[n] - 0.01) { D[n] = D[c] + d; next.push(n); } };
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx, y = cy + dy; if ((!dx && !dy) || x < 0 || y < 0 || x >= W || y >= H || !open[y * W + x]) continue;
          go(y * W + x, dx && dy ? 14.1 : 10);
        }
        for (const n of links[c] || []) go(n, 30);
      }
      front = next;
    }
    return (L.field = D);
  }
  function distance(L, x, y) {
    const D = field(L); let best = 1e9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = Math.floor(x / CELL) + dx, j = Math.floor(y / CELL) + dy; if (i >= 0 && j >= 0 && i < W && j < H) best = Math.min(best, D[j * W + i] + Math.hypot(i * CELL + 5 - x, j * CELL + 5 - y)); }
    return Math.min(best, 2000);
  }

  function tryShot(world, i, angle, power, maxT) {
    const w = world.clone(), b = w.balls.find(q => q.i === i), got = b.got; w.shoot(b, angle, power);
    for (let n = 0; n < (maxT || 11) / G.DT; n++) { w.step(); if (b.state === 'in') return -100 + n * 0.01; if (b.state === 'nass') return 900 + distance(w.L, b.sx, b.sy); if (b.still && b.state === 'on') break; }
    return distance(w.L, b.x, b.y) - (b.got - got) * 45;
  }

  /** Sucht häppchenweise: work(ms) rechnet, bis fertig; dann steht der Schlag in .best. wait = Ticks bis zum Schlag. */
  class Planner {
    constructor(world, i, wait, angles, powers) {
      this.w = world.clone(); this.i = i; this.best = { score: 1e9, angle: -Math.PI / 2, power: 0.5 }; this.k = 0; this.fine = 0;
      for (let n = 0; n < wait; n++) this.w.step();
      const A = angles || 48, P = powers || [0.3, 0.48, 0.68, 0.9]; this.list = [];
      const off = Math.random();
      for (let a = 0; a < A; a++) for (const p of P) this.list.push([(a + off) / A * 2 * Math.PI, p]);
      this.step = 2 * Math.PI / A;
    }
    get done() { return this.k >= this.list.length; }
    work(ms) {
      const end = Date.now() + ms;
      do {
        if (this.done) return true;
        const [angle, power] = this.list[this.k++], score = tryShot(this.w, this.i, angle, power);
        if (score < this.best.score) this.best = { score, angle, power };
        if (this.done && this.fine < 2) { // um den besten herum feiner suchen
          this.fine++; const s = this.step / (this.fine * 3), b = this.best;
          for (let a = -2; a <= 2; a++) for (const p of [-0.08, -0.03, 0, 0.03, 0.08]) this.list.push([b.angle + a * s, Math.max(0.05, Math.min(1, b.power + p / this.fine))]);
        }
      } while (Date.now() < end);
      return this.done;
    }
  }
  const api = { Planner, distance, tryShot, field };
  root.Bot = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
