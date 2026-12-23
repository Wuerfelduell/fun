/* Der Bot probiert Würfe in einer Kopie der Welt durch: erst nur die Kugel, die besten dann mit Kegeln und zittriger Hand.
   Weil sich auf vielen Bahnen etwas bewegt, legt er vorher fest, in welchem Takt (tick) er loslässt. */
(function (root) {
  'use strict';
  const K = root.Kegel || require('./physik.js');
  const HAND = { x: 0.06, angle: 0.016, speed: 0.6, spin: 0.14 };
  const LEVEL = [2.4, 1.3, 0.6]; // gemütlich, normal, Profi: so sehr zittert die Hand
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73;
  const shaky = (s, k) => ({ x: K.clamp(s.x + gauss() * HAND.x * k, -1, 1), angle: s.angle + gauss() * HAND.angle * k, speed: K.clamp(s.speed + gauss() * HAND.speed * k, 6, 14), spin: K.clamp(s.spin + gauss() * HAND.spin * k, -1, 1), tick: s.tick });

  /** Nur die Kugel: wo kommt sie bei den Kegeln an? null = gar nicht. */
  function arrive(world, s) {
    const w = world.clone(), keep = w.pins; w.pins = []; w.tick = s.tick; w.throw(s);
    for (let n = 0; n < 1300; n++) { w.step(); if (w.roll.fate || w.ball.gone) return null; if (-w.ball.z > K.HEAD - 0.6) { w.pins = keep; return { x: w.ball.x, y: w.ball.y, w }; } } return null;
  }
  function full(world, s) { const w = world.clone(); w.tick = s.tick; w.throw(s); for (let n = 0; n < 2600 && !w.done; n++) w.step(); const king = w.standing.length === 1 && w.standing[0].i === K.KING, before = world.standing.length, n = w.clear(); return n + (n === before ? 3 : king && before === 9 ? 3 : 0) + (n ? 0 : w.roll.fate ? -1 : 0); }

  class Planner {
    constructor(world, tick) {
      this.w = world.clone(); this.stage = 0; this.good = []; this.list = []; this.best = null; const T = world.lane.time ? [0, 100, 200, 300, 420, 540] : [0], up = world.standing;
      this.aim = up.length > 5 ? null : up;
      for (let k = 0; k < 80; k++) this.list.push({ tick: tick + T[Math.random() * T.length | 0], x: (Math.random() * 2 - 1) * 0.8, angle: (Math.random() * 2 - 1) * 0.07, speed: 8 + Math.random() * 5, spin: Math.random() < 0.5 ? 0 : (Math.random() * 2 - 1) * 0.8 });
    }
    /** rechnet höchstens ms Millisekunden, true = fertig */
    work(ms) {
      const end = Date.now() + ms;
      while (this.stage < 2) {
        const s = this.list.pop();
        if (s && this.stage === 0) { const a = arrive(this.w, s); if (a && a.y < 0.8) { s.off = this.aim ? Math.min(...this.aim.map(p => Math.abs(Math.abs(p.x - a.x) - 0.08))) : Math.abs(Math.abs(a.x) - 0.2); this.good.push(s); } }
        else if (s) { s.of.sum += full(this.w, s.sh); s.of.n++; }
        if (!this.list.length) { this.stage++; if (this.stage === 1) { this.good = this.good.sort((a, b) => a.off - b.off).slice(0, 6); for (let k = 0; k < 2; k++) for (const g of this.good) { g.sum = g.sum || 0; g.n = g.n || 0; this.list.push({ of: g, sh: shaky(g, 1) }); } if (!this.good.length) this.stage = 2; } }
        if (Date.now() >= end) break;
      }
      return this.stage > 1;
    }
    /** Der beste Wurf bis jetzt, so wie ihn die Hand hinbekommt. */
    shot(tick, level) { const v = g => g.n ? g.sum / g.n : -5, g = this.good.filter(q => q.tick >= tick).sort((a, b) => v(b) - v(a))[0]; return shaky(g || { x: 0.15, angle: 0, speed: 10, spin: 0, tick }, LEVEL[level ?? 1]); }
  }
  /** Wohin mit der Gemeinheit? Auf den Weg, den die meisten nehmen. */
  function nasty(lane, type) { const far = type === 'sprungbrett', d = far ? 13 + Math.random() : lane.id === 'schanze' ? 3.5 + Math.random() * 3 : 6 + Math.random() * 6; return { x: type === 'magnet' ? (Math.random() < 0.5 ? -1.1 : 1.1) : gauss() * 0.3, d }; }
  /** Hausnummer: welcher freie Platz (0 = Hunderter, 1 = Zehner, 2 = Einer) für n? */
  function place(n, free) { const want = n >= 8 ? 0 : n >= 5 ? 1 : 2; return free.slice().sort((a, b) => Math.abs(a % 3 - want) - Math.abs(b % 3 - want) || a - b)[0]; }
  /** Ansage: Zahl vor dem Wurf. Der gemütliche Bot traut sich gern zu viel. */
  function announce(lane, level) { const base = { schanze: 6, pilze: 4, maulwurf: 4, baum: 5, zug: 5 }[lane.id] || 6; return K.clamp(Math.round(base + (level || 0) * 0.5 + gauss() * (1.4 - (level || 0) * 0.4)), 2, 9); }
  const api = { announce, Planner, full, arrive, shaky, gauss, nasty, place };
  root.Bot = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
