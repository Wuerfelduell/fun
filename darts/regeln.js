/* Ablauf einer Partie ohne Bild: wer ist dran, was zählt, wer gewinnt. Läuft auch in Node.
   Der Zustand besteht nur aus einfachen Daten und wird zwischen den Würfen gespeichert. */
(function (wurzel) {
  'use strict';
  const Sch = typeof module !== 'undefined' ? require('./scheiben.js') : wurzel.Scheiben;
  const RAUS = 8.5, PFEILE = 3, RUNDEN = 15; // Abstand zum Raushauen, Pfeile je Kopf und Scheibe, Rundengrenze bei 301

  function mischen(l, r) { l = l.slice(); for (let i = l.length; i > 1;) { const j = Math.floor(r() * i--); [l[i], l[j]] = [l[j], l[i]]; } return l; }

  /** art: 'tour' (reihum je ein Pfeil, Scheiben wechseln) oder '301' (je drei Pfeile, genau auf null). */
  function neu({ art = 'tour', n = 2, zahl = 5, beginnt = 0, scheiben = null }, r = Math.random) {
    const s = { art, n, beginnt, nr: 0, wurf: 0, punkte: Array(n).fill(art === '301' ? 301 : 0), pfeile: [], wand: [], sicher: Array(n).fill(0), wasser: Array(n).fill(zahl > 5 || art === '301' ? 2 : 1), stechen: null, sieger: null };
    // Der Stammtisch macht den Anfang, damit alle einmal eine normale Scheibe gesehen haben.
    s.scheiben = art === '301' ? ['klassik'] : scheiben || ['klassik', ...mischen(Sch.IDS.slice(1), r)].slice(0, zahl);
    if (art === '301') { s.dran = beginnt % n; s.zug = { n: 0, start: 301 }; s.runde = 1; }
    aufhaengen(s, r); return s;
  }
  function aufhaengen(s, r = Math.random) {
    s.scheibe = s.stechen ? 'klassik' : s.scheiben[s.nr]; s.z = Sch.S[s.scheibe].neu(r); s.pfeile = []; s.wand = []; s.sicher = Array(s.n).fill(0); s.wurf = 0; s.fertig = false;
    if (s.art === 'tour') s.dran = reihe(s)[0];
  }
  /** Wer auf dieser Scheibe wirft, Wurf für Wurf. Wer anfängt, wechselt mit jeder Scheibe. */
  function reihe(s) {
    if (s.stechen) return s.stechen;
    return Array.from({ length: s.n * PFEILE }, (_, i) => (s.beginnt + s.nr + i) % s.n);
  }
  const doppelt = (s) => s.art === 'tour' && !s.stechen && s.nr === s.scheiben.length - 1;
  /** Punkte auf der hängenden Scheibe, so wie sie gerade zählen. */
  const aufScheibe = (s, p) => (s.sicher[p] + s.pfeile.reduce((a, q) => a + (q.p === p ? q.pkt : 0), 0)) * (doppelt(s) ? 2 : 1);
  const stand = (s, p) => (s.art === '301' ? s.punkte[p] : s.punkte[p] + aufScheibe(s, p));
  const pfeileUebrig = (s, p) => (s.art === '301' ? (p === s.dran ? PFEILE - s.zug.n : 0) : reihe(s).slice(s.wurf).filter((q) => q === p).length);

  /** Wer kurz vor dem Sieg steht, zittert mehr. */
  function nerven(s, p) {
    if (s.stechen) return 1.3; if (s.art === '301') return s.punkte[p] <= 50 ? 1.3 : 1;
    const andere = Math.max(...s.punkte.map((_, i) => (i === p ? -99 : stand(s, i)))); return s.nr > 0 && stand(s, p) >= andere + 25 ? 1.25 : 1;
  }
  /** Wo ein Pfeil landet, der zur Zeit t vor der Stelle x/y ankommt (Wandkoordinaten), und was er bringt. */
  function lande(s, x, y, t) {
    const S = Sch.S[s.scheibe]; let q = Sch.hinein(S.lage(t, s.z), x, y); if (S.zieh) q = S.zieh(s.z, q.x, q.y, t);
    return { ...S.treffer(s.z, q.x, q.y, t), x: q.x, y: q.y };
  }
  const getroffen = (s, p, h) => (s.art === '301' || h.wand || h.weg ? [] : s.pfeile.filter((q) => q.p !== p && Math.hypot(q.x - h.x, q.y - h.y) <= RAUS / Sch.S[s.scheibe].lage(0, s.z).s));

  /** Wurf ausführen. Gibt zurück, was passiert ist: { p, pkt, was, raus, ueber, ... } */
  function werfen(s, x, y, t) {
    const p = s.dran, S = Sch.S[s.scheibe], h = lande(s, x, y, t), e = { ...h, p, raus: getroffen(s, p, h) };
    if (e.raus.length) s.pfeile = s.pfeile.filter((q) => !e.raus.includes(q));
    if (h.wand) { const w = S.zieh ? Sch.hinaus(S.lage(t, s.z), h.x, h.y) : { x, y }; s.wand.push({ p, x: w.x, y: w.y }); } else if (h.weg) s.sicher[p] += h.pkt; else s.pfeile.push({ p, x: h.x, y: h.y, pkt: h.pkt });
    if (S.nach) S.nach(s.z, h);
    s.wurf++;
    if (s.art === '301') {
      s.zug.n++; const rest = s.punkte[p] - h.pkt; e.ueber = s.ueber = rest < 0;
      if (e.ueber) s.punkte[p] = s.zug.start; else s.punkte[p] = rest;
      if (rest === 0) s.sieger = p;
    } else { const l = reihe(s); if (s.wurf >= l.length) { s.fertig = true; e.fertig = true; } }
    return e;
  }
  /** Nach dem Zeigen des Treffers: nächster ist dran. */
  function weiter(s) {
    if (s.sieger !== null || s.fertig) return;
    if (s.art === 'tour') s.dran = reihe(s)[s.wurf]; else if (s.ueber || s.zug.n >= PFEILE) naechster(s);
  }
  function naechster(s) {
    s.dran = (s.dran + 1) % s.n; s.pfeile = []; s.wand = []; if (s.dran === s.beginnt % s.n) s.runde++;
    s.zug = { n: 0, start: s.punkte[s.dran] }; s.ueber = false;
    if (s.runde > RUNDEN) { const m = Math.min(...s.punkte); s.sieger = s.punkte.indexOf(m); }
  }
  /** Scheibe abrechnen und die nächste aufhängen, oder Sieger bestimmen. */
  function abrechnen(s, r = Math.random) {
    const plus = s.punkte.map((_, p) => aufScheibe(s, p));
    s.punkte = s.punkte.map((v, p) => v + (s.stechen ? 0 : plus[p])); s.pfeile = []; s.sicher.fill(0);
    let vorn;
    if (s.stechen) { const m = Math.max(...s.stechen.map((p) => plus[p])); vorn = s.stechen.filter((p) => plus[p] === m); }
    else { s.nr++; if (s.nr < s.scheiben.length) { aufhaengen(s, r); return; } const m = Math.max(...s.punkte); vorn = s.punkte.map((_, p) => p).filter((p) => s.punkte[p] === m); }
    if (vorn.length === 1) { s.sieger = vorn[0]; return; }
    s.stechen = vorn; aufhaengen(s, r);
  }

  /** Bei 301: Feld, mit dem ein einziger Pfeil fertig macht. */
  function letzterPfeil(rest) {
    if (rest === 50) return { ring: 'voll' }; if (rest === 25) return { ring: 'bull' }; if (rest <= 20) return { ring: 'einfach', f: rest };
    if (rest % 2 === 0 && rest <= 40) return { ring: 'doppel', f: rest / 2 }; return rest % 3 === 0 && rest <= 60 ? { ring: 'dreifach', f: rest / 3 } : null;
  }

  const api = { RAUS, PFEILE, RUNDEN, neu, aufhaengen, reihe, doppelt, aufScheibe, stand, pfeileUebrig, nerven, lande, getroffen, werfen, weiter, naechster, abrechnen, letzterPfeil };
  if (typeof module !== 'undefined') module.exports = api; else wurzel.Regeln = api;
})(this);
