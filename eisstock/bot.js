/* Der Bot schießt in einer Kopie der Welt alles Mögliche durch, prüft die besten Schüsse noch einmal mit
   zittriger Hand und nimmt den, der auch dann noch taugt. work(ms) rechnet häppchenweise. */
(function (root) {
  'use strict';
  const G = root.Eis || require('./physik.js');
  const HAND = { angle: 0.015, power: 0.026 }; // Streuung des echten Schusses, mal LEVEL
  const LEVEL = { leicht: 2.1, mittel: 1.15, stark: 0.5 };

  function value(w, me, last) {
    const S = w.sides; me = S[me]; w.clearShort(); const r = w.result(), R = w.ranking(), mine = R.find(q => S[q.s.p] === me); let extra = 0; for (const t of w.treats) if (t.by >= 0) extra += S[t.by] === me ? 9 : -9;
    return extra + (r.p === me ? r.points : -r.points) * 10 - (mine ? Math.min(12, mine.d) : 14) * (last ? 0.5 : 1.3);
  }
  function tryShot(world, me, q, last) {
    const w = world.clone(); w.shoot(me, q.type, q.angle, q.power, q.spin);
    for (let n = 0; n < 1400 && !w.calm; n++) w.step();
    return value(w, me, last);
  }
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73;

  class Planner {
    /** left: wie viele Schüsse noch, falls mehr Sorten zur Wahl stehen */
    constructor(world, me, hand, level, left) {
      this.shake = LEVEL[level] || LEVEL.mittel;
      this.w = world.clone(); this.me = me; this.last = (left || hand.length) === 1; this.list = []; this.all = []; this.stage = 0; this.best = null;
      for (const type of new Set(hand)) for (let a = -9; a <= 9; a++) for (const p of [0.44, 0.49, 0.53, 0.565, 0.6, 0.64, 0.7, 0.8, 0.95]) this.list.push({ type, angle: a * 0.02, power: p, spin: 0 });
      for (const type of new Set(hand)) for (const spin of [-1, 1]) for (let a = -5; a <= 5; a++) for (const p of [0.5, 0.55, 0.6, 0.66, 0.8]) this.list.push({ type, angle: a * 0.032 - spin * 0.08, power: p, spin });
    }
    get done() { return this.stage > 2; }
    work(ms) {
      const end = Date.now() + ms;
      do {
        if (this.done) return true;
        const q = this.list.pop();
        if (this.stage < 2) { q.v = tryShot(this.w, this.me, q, this.last) - (q.spin ? 1 : 0) - (q.type !== 'normal' && !this.last ? 2.5 : 0); this.all.push(q); }
        else q.of.v2 += tryShot(this.w, this.me, q, this.last) / 6;
        if (!this.list.length) this.advance();
      } while (Date.now() < end);
      return this.done;
    }
    advance() {
      this.stage++; this.all.sort((a, b) => b.v - a.v);
      if (this.stage === 1) for (const q of this.all.slice(0, 5)) for (const a of [-0.008, 0, 0.008]) for (const p of [-0.016, 0, 0.016]) this.list.push({ type: q.type, spin: q.spin, angle: q.angle + a, power: q.power + p });
      if (this.stage === 2) for (const q of this.all.slice(0, 14)) { q.v2 = 0; for (let k = 0; k < 6; k++) this.list.push({ of: q, ...this.wobble(q) }); }
      if (this.stage === 3) this.best = this.all.slice(0, 14).sort((a, b) => b.v2 - a.v2)[0];
    }
    /** Der gewählte Schuss, so wie ihn die Hand hinbekommt. */
    shot() { return this.wobble(this.best); }
    wobble(q) { const k = this.shake; return { type: q.type, spin: q.spin, angle: q.angle + gauss() * HAND.angle * k, power: q.power + gauss() * HAND.power * k }; }
  }
  const api = { Planner, tryShot, gauss, HAND, LEVEL };
  root.Bot = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
