/* Der Bot schießt in einer Kopie der Welt alles Mögliche durch, prüft die besten Schüsse noch einmal mit
   zittriger Hand und nimmt den, der auch dann noch taugt. work(ms) rechnet häppchenweise. */
(function (root) {
  'use strict';
  const G = root.Eis || require('./physik.js');
  const HAND = { angle: 0.015, power: 0.026 }; // Streuung des echten Schusses

  function value(w, me, last) {
    w.clearShort(); const r = w.result(), R = w.ranking(), mine = R.find(q => q.s.p === me);
    return (r.p === me ? r.points : -r.points) * 10 - (mine ? Math.min(12, mine.d) : 14) * (last ? 0.5 : 1.3);
  }
  function tryShot(world, me, type, angle, power, last) {
    const w = world.clone(); w.shoot(me, type, angle, power);
    for (let n = 0; n < 1400 && !w.calm; n++) w.step();
    return value(w, me, last);
  }
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73;

  class Planner {
    constructor(world, me, hand) {
      this.w = world.clone(); this.me = me; this.last = hand.length === 1; this.list = []; this.all = []; this.stage = 0; this.best = null;
      for (const type of new Set(hand)) for (let a = -9; a <= 9; a++) for (const p of [0.44, 0.49, 0.53, 0.565, 0.6, 0.64, 0.7, 0.8, 0.95]) this.list.push({ type, angle: a * 0.02, power: p });
    }
    get done() { return this.stage > 2; }
    work(ms) {
      const end = Date.now() + ms;
      do {
        if (this.done) return true;
        const q = this.list.pop();
        if (this.stage < 2) { q.v = tryShot(this.w, this.me, q.type, q.angle, q.power, this.last) - (q.type !== 'normal' && !this.last ? 2.5 : 0); this.all.push(q); }
        else q.of.v2 += tryShot(this.w, this.me, q.type, q.angle, q.power, this.last) / 6;
        if (!this.list.length) this.advance();
      } while (Date.now() < end);
      return this.done;
    }
    advance() {
      this.stage++; this.all.sort((a, b) => b.v - a.v);
      if (this.stage === 1) for (const q of this.all.slice(0, 5)) for (const a of [-0.008, 0, 0.008]) for (const p of [-0.016, 0, 0.016]) this.list.push({ type: q.type, angle: q.angle + a, power: q.power + p });
      if (this.stage === 2) for (const q of this.all.slice(0, 14)) { q.v2 = 0; for (let k = 0; k < 6; k++) this.list.push({ of: q, type: q.type, angle: q.angle + gauss() * HAND.angle, power: q.power + gauss() * HAND.power }); }
      if (this.stage === 3) this.best = this.all.slice(0, 14).sort((a, b) => b.v2 - a.v2)[0];
    }
    /** Der gewählte Schuss, so wie ihn die Hand hinbekommt. */
    shot() { const q = this.best; return { type: q.type, angle: q.angle + gauss() * HAND.angle, power: q.power + gauss() * HAND.power }; }
  }
  const api = { Planner, tryShot, gauss, HAND };
  root.Bot = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
