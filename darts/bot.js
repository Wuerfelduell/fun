/* Bots zielen mit derselben wackeligen Hand wie Menschen; sie schummeln nicht beim Treffen.
   Was sie unterscheidet: wie gut sie die Stelle aussuchen und wie geduldig sie den ruhigen Moment abwarten. */
(function (wurzel) {
  'use strict';
  const node = typeof module !== 'undefined', R = node ? require('./regeln.js') : wurzel.Regeln, Sch = node ? require('./scheiben.js') : wurzel.Scheiben, Hand = node ? require('./hand.js') : wurzel.Hand;
  const ART = { locker: { streu: 17, daneben: 11 }, zaeh: { streu: 10, daneben: 6 } };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
  const PROBEN = Array.from({ length: 14 }, (_, i) => { const w = i * 2.4, d = Math.sqrt((i + 0.5) / 14) * 1.7; return [Math.cos(w) * d, Math.sin(w) * d]; });

  function wert(s, x, y, t) {
    const h = R.lande(s, x, y, t), p = s.dran;
    if (s.art === '301') { const rest = s.punkte[p] - h.pkt; return rest === 0 ? 150 : rest < 0 ? -25 : h.pkt; }
    return h.pkt + R.getroffen(s, p, h).reduce((a, q) => a + q.pkt * (s.n > 2 ? 0.6 : 0.9), 0);
  }
  /** Sucht eine Stelle auf der Scheibe. t ist die Zeit jetzt, geworfen wird rund zwei Sekunden später. */
  function plan(s, t, staerke) {
    const a = ART[staerke], S = Sch.S[s.scheibe], tw = t + 2.1 + Hand.FLUG, l = S.lage(tw, s.z); let best = null;
    for (let i = 0; i < 700; i++) {
      const w = i * 2.39996, d = Math.sqrt(i / 700) * 116, x = l.x + Math.cos(w) * d, y = l.y + Math.sin(w) * d;
      let v = 0; for (const [px, py] of PROBEN) v += wert(s, x + px * a.streu, y + py * a.streu, tw);
      v += Math.random() * a.streu * 6; if (!best || v > best.v) best = { v, x, y };
    }
    const q = Sch.hinein(l, best.x + gauss() * a.daneben, best.y + gauss() * a.daneben), ernst = s.stechen || (s.art === '301' ? s.punkte[s.dran] <= 40 : R.doppelt(s));
    return { x: q.x, y: q.y, wasser: s.wasser[s.dran] > 0 && (ernst ? staerke === 'zaeh' || Math.random() < 0.5 : Math.random() < 0.06), ab: staerke === 'zaeh' ? 1.5 + Math.random() * 0.5 : 0.9 + Math.random() * 1.3, geduld: staerke === 'zaeh' ? 2.3 : 0 };
  }
  /** Wohin der Finger des Bots nach h Sekunden zeigt (Wandkoordinaten): der Scheibe nach, mit Vorhalt für den Flug. */
  const finger = (s, z, t) => { const l = Sch.S[s.scheibe].lage(t + Hand.FLUG, s.z); return Sch.hinaus(l, z.x, z.y); };
  const loslassen = (z, h, w) => h >= z.ab && (h >= z.geduld || Math.hypot(w.x, w.y) < 6);
  const api = { ART, plan, finger, loslassen };
  if (node) module.exports = api; else wurzel.Bot = api;
})(this);
