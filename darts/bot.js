/* Bots zielen mit derselben wackeligen Hand wie Menschen; sie schummeln nicht beim Treffen.
   Was sie unterscheidet: wie gut sie die Stelle aussuchen und wie geduldig sie den ruhigen Moment abwarten. */
(function (wurzel) {
  'use strict';
  const node = typeof module !== 'undefined', R = node ? require('./regeln.js') : wurzel.Regeln, Sch = node ? require('./scheiben.js') : wurzel.Scheiben, Hand = node ? require('./hand.js') : wurzel.Hand;
  const ART = { locker: { streu: 17, daneben: 11 }, zaeh: { streu: 10, daneben: 7 } };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
  const PROBEN = Array.from({ length: 14 }, (_, i) => { const w = i * 2.4, d = Math.sqrt((i + 0.5) / 14) * 1.7; return [Math.cos(w) * d, Math.sin(w) * d]; });

  function wert(s, x, y, t) {
    const h = R.lande(s, x, y, t), p = s.dran;
    if (s.art === '301') { const rest = s.punkte[p] - h.pkt; return rest === 0 ? 150 : rest < 0 ? -25 : h.pkt; }
    if (s.art === 'leben') return (h.pkt > s.latte ? 60 : 0) + h.pkt * 0.4;
    return h.pkt + R.getroffen(s, p, h).reduce((a, q) => a + q.pkt * (s.n > 2 ? 0.6 : 0.9), 0);
  }
  /** Beste Stelle, wenn der Pfeil zur Zeit tw ankommt. */
  function suche(s, a, tw, n = 500) {
    const l = Sch.S[s.scheibe].lage(tw, s.z); let best = null;
    for (let i = 0; i < n; i++) {
      const w = i * 2.39996, d = Math.sqrt(i / n) * 116, x = l.x + Math.cos(w) * d, y = l.y + Math.sin(w) * d;
      let v = 0; for (const [px, py] of PROBEN) v += wert(s, x + px * a.streu, y + py * a.streu, tw);
      v += Math.random() * a.streu * 6; if (!best || v > best.v) best = { v, x, y, l };
    }
    return best;
  }
  /** Joker für diesen Wurf aussuchen, oder null. */
  function joker(s, staerke) {
    const j = s.joker[s.dran], zaeh = staerke === 'zaeh', fremd = s.pfeile.reduce((v, q) => v + (q.p !== s.dran ? q.pkt : 0), 0);
    if (j.dick > 0 && s.art === 'tour' && fremd >= 60 && Math.random() < (zaeh ? 0.6 : 0.25)) return 'dick';
    const ernst = s.stechen || (s.art === '301' ? s.punkte[s.dran] <= 40 : s.art === 'leben' ? s.latte >= 30 : R.doppelt(s));
    if (!ernst) return j.wasser > 0 && Math.random() < 0.05 ? 'wasser' : null;
    if (j.gold > 0 && Math.random() < (zaeh ? 0.5 : 0.3)) return 'gold';
    return j.wasser > 0 && Math.random() < (zaeh ? 0.9 : 0.5) ? 'wasser' : null;
  }
  /** Sucht Stelle, Zeitpunkt und Joker. t ist die Zeit jetzt; warte sagt, wie lange der Bot vorher noch zuschaut. */
  function plan(s, t, staerke) {
    const a = ART[staerke], an = joker(s, staerke), vorher = s.an; s.an = an; let best = null;
    for (const warte of staerke === 'zaeh' ? [0, 0.9, 1.8] : [Math.random() * 1.5]) { const q = suche(s, a, t + warte + 2.1 + Hand.FLUG, staerke === 'zaeh' ? 300 : 500); q.v -= warte * 12; if (!best || q.v > best.v) best = { ...q, warte }; }
    s.an = vorher; const q = Sch.hinein(best.l, best.x + gauss() * a.daneben, best.y + gauss() * a.daneben);
    return { x: q.x, y: q.y, warte: best.warte, joker: an, ab: staerke === 'zaeh' ? 1.5 + Math.random() * 0.5 : 0.9 + Math.random() * 1.3, geduld: staerke === 'zaeh' ? 2.3 : 0 };
  }
  /** Wohin der Finger des Bots nach h Sekunden zeigt (Wandkoordinaten): der Scheibe nach, mit Vorhalt für den Flug. */
  const finger = (s, z, t) => { const l = Sch.S[s.scheibe].lage(t + Hand.FLUG, s.z); return Sch.hinaus(l, z.x, z.y); };
  const loslassen = (z, h, w) => h >= z.ab && (h >= z.geduld || Math.hypot(w.x, w.y) < 6);
  const api = { ART, plan, finger, loslassen };
  if (node) module.exports = api; else wurzel.Bot = api;
})(this);
