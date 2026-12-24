/* Spielregeln: Baustellen, Ziehen, Abrechnen, Computerspieler. Läuft auch in Node. */
const Regeln = (() => {
  const St = typeof Statik !== 'undefined' ? Statik : require('./statik.js').Statik;
  const WERT = { S: 3, P: 1, B: 2, G: 1, D: 2, A: 2 };
  const EINSTURZ = 8, ABSTURZ = 2, GROSS = 6, WIND = 0.42, NACHSCHUB = ['wanne', 'kapelle', 'klavier', 'maurer', 'fass', 'ziegel'];
  const wert = (p) => WERT[p.t === 'S' && p.kurz ? 'P' : p.t];
  const zufall = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* Wer oben arbeitet. kn ist das Gewicht samt Werkzeug. */
  const LEUTE = {
    maler: { name: 'der Maler', kn: 1.2 }, lehrling: { name: 'der Lehrling', kn: 0.9 },
    maurer: { name: 'der Maurer', kn: 2.4 }, chefin: { name: 'die Bauleiterin', kn: 1.4 },
    ziegel: { name: 'die Ziegelpalette', kn: 5, steht: true }, fass: { name: 'das Bierfass', kn: 3, steht: true },
    klavier: { name: 'das Klavier', kn: 4, steht: true }, wanne: { name: 'die Badewanne', kn: 2.6, steht: true }, kapelle: { name: 'der Tubaspieler', kn: 2.2 },
  };

  /* hoch: Stockwerke je Feld. ohne: fehlende Stiele unten [Achse, Stockwerke]. diag, anker: [Feld, Stock, Richtung], [Achse, Lage]. */
  const BAUSTELLEN = [
    { id: 'zinshaus', name: 'Zinshaus', hoch: [5, 5, 5, 5], diag: [[0, 0, 1], [3, 0, -1], [1, 1, 1], [2, 1, -1], [0, 2, 1], [3, 2, -1], [1, 3, 1], [2, 3, -1]], anker: [[0, 1], [2, 2], [4, 1], [0, 3], [4, 3], [2, 4]], leute: [['maler', 0, 4], ['maurer', 2, 2], ['lehrling', 3, 3]] },
    { id: 'wirtshaus', name: 'Wirtshaus', hoch: [4, 4, 4, 4], diag: [[0, 0, 1], [3, 0, 1], [1, 1, -1], [2, 1, 1], [0, 2, 1], [3, 2, -1], [2, 0, -1]], anker: [[0, 1], [4, 1], [1, 3], [3, 3], [2, 2]], leute: [['maurer', 1, 3], ['fass', 3, 2], ['maler', 2, 1]] },
    { id: 'kirche', name: 'Kirchturm', hoch: [3, 6, 6, 3], diag: [[0, 0, 1], [3, 0, -1], [1, 1, 1], [2, 1, -1], [1, 2, -1], [2, 2, 1], [1, 3, 1], [2, 4, 1], [0, 1, 1]], anker: [[1, 2], [3, 2], [1, 4], [3, 4], [2, 5], [2, 3]], leute: [['maler', 1, 5], ['lehrling', 2, 3], ['ziegel', 0, 1], ['maurer', 3, 2]], wind: true },
    { id: 'einfahrt', name: 'Einfahrt', hoch: [4, 4, 4, 4], ohne: [[2, 1]], diag: [[1, 1, -1], [2, 1, 1], [0, 0, 1], [3, 0, -1], [0, 2, 1], [3, 2, -1], [1, 2, 1]], anker: [[0, 1], [4, 1], [1, 2], [3, 2], [2, 3]], leute: [['maurer', 0, 3], ['maler', 2, 2], ['chefin', 3, 3]] },
    { id: 'theater', name: 'Theater', hoch: [3, 5, 5, 3], diag: [[0, 0, 1], [1, 0, 1], [2, 0, -1], [3, 0, -1], [0, 1, 1], [3, 1, -1], [1, 2, 1], [2, 3, 1], [2, 1, 1]], anker: [[0, 1], [4, 1], [1, 3], [3, 3], [2, 4]], leute: [['chefin', 1, 4], ['maler', 2, 3], ['maurer', 0, 2], ['lehrling', 3, 1]], wind: true },
    { id: 'speicher', name: 'Getreidespeicher', hoch: [5, 5, 4, 4], diag: [[0, 0, 1], [1, 1, 1], [0, 3, -1], [2, 0, -1], [3, 1, -1], [2, 2, 1], [0, 2, 1], [3, 0, 1]], anker: [[0, 2], [0, 4], [2, 1], [2, 3], [4, 2], [4, 3]], leute: [['ziegel', 1, 3], ['maurer', 3, 3], ['lehrling', 0, 4]] },
  ];

  function gestell(bs) {
    const F = bs.hoch.length, teile = [], n = (o) => teile.push({ id: teile.length, ...o }), ohne = new Map(bs.ohne || []);
    for (let x = 0; x <= F; x++) { const h = Math.max(bs.hoch[x - 1] || 0, bs.hoch[x] || 0); for (let e = ohne.get(x) || 0; e < h; e++) n({ t: 'S', x, e, kurz: e === h - 1 }); }
    bs.hoch.forEach((h, x) => { for (let e = 1; e < h; e++) { n({ t: 'B', x, e }); n({ t: 'G', x, e }); } });
    for (const [x, e, d] of bs.diag) n({ t: 'D', x, e, d });
    for (const [x, e] of bs.anker) n({ t: 'A', x, e });
    return { teile, lasten: bs.leute.map(([wer, x, e], i) => ({ id: i, wer, x, e, kn: LEUTE[wer].kn })) };
  }

  /** Neue Partie. leute: Zahl der Plätze, bots: Liste true/false je Platz */
  function partie({ plaetze, bots, staerke = 1, saat = Date.now() % 1e9 | 0 }) {
    const z = zufall(saat), haeuser = plaetze > 3 ? 2 : 3;
    const rest = BAUSTELLEN.map((_, i) => i).sort(() => z() - 0.5), P = { plaetze, bots, staerke, saat, haeuser, folge: rest.slice(0, haeuser), haus: 0, dran: z() * plaetze | 0, punkte: Array(plaetze).fill(0), beute: Array.from({ length: plaetze }, () => []), tricks: Array.from({ length: plaetze }, () => ({ jause: 1, pfiff: 1, akkord: 1 })), zug: 0, schuld: Array(plaetze).fill(0), bilanz: [], doppelt: false };
    stelleAuf(P); return P;
  }
  const wuerfel = (P) => zufall(P.saat + P.haus * 7919 + P.zug * 104729);
  function stelleAuf(P) {
    const g = gestell(BAUSTELLEN[P.folge[P.haus]]);
    P.teile = g.teile; P.lasten = g.lasten; P.anfang = g.teile.length; P.vorher = P.punkte.slice(); P.doppelt = false; P.takt = 0; P.nach = P.haus * 2; sageAn(P);
  }
  const bs = (P) => BAUSTELLEN[P.folge[P.haus]];

  /** Wohin kann jemand oben gehen? Nachbarfelder, auch eine Lage höher oder tiefer. */
  function wege(P, q) {
    if (LEUTE[q.wer].steht) return [];
    return [[-1, 0], [1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ x: q.x + a, e: q.e + b })).filter((o) => P.teile.some((p) => p.t === 'B' && p.x === o.x && p.e === o.e) && !P.lasten.some((l) => l.x === o.x && l.e === o.e));
  }
  function sageAn(P) {
    P.zug++; const z = wuerfel(P), alle = [];
    if (++P.takt >= 4 && z() < 0.5) { /* der Kran bringt etwas */
      const frei = P.teile.filter((p) => p.t === 'B' && !steht(P, p));
      if (frei.length) { P.takt = 0; const p = frei[z() * frei.length | 0], wer = NACHSCHUB[(P.nach++ + P.saat) % NACHSCHUB.length]; P.ansage = { art: 'kommt', id: 100 + P.nach, wer, x: p.x, e: p.e }; return; }
    }
    if (bs(P).wind && z() < 0.3) { P.ansage = { art: 'wind', r: z() < 0.5 ? -1 : 1 }; return; }
    for (const q of P.lasten) for (const o of wege(P, q)) alle.push({ art: 'geht', id: q.id, x: o.x, e: o.e });
    P.ansage = alle.length ? alle[z() * alle.length | 0] : { art: 'nix' };
  }
  const steht = (P, p) => p.t === 'B' && P.lasten.some((l) => l.x === p.x && l.e === p.e);
  const ziehbar = (P) => P.teile.filter((p) => !steht(P, p));

  /** Was nach dem Ziehen passiert: Die Ansage wird wahr. */
  function folge(teile, lasten, a) {
    if (a.art === 'wind') return St.setze(teile, lasten, WIND * a.r);
    if (a.art === 'kommt') return teile.some((p) => p.t === 'B' && p.x === a.x && p.e === a.e) && !lasten.some((l) => l.x === a.x && l.e === a.e) ? Object.assign(St.setze(teile, lasten.concat({ id: a.id, wer: a.wer, x: a.x, e: a.e, kn: LEUTE[a.wer].kn })), { gegangen: true }) : null;
    if (a.art !== 'geht') return null;
    const q = lasten.find((l) => l.id === a.id);
    if (!q || !teile.some((p) => p.t === 'B' && p.x === a.x && p.e === a.e) || lasten.some((l) => l !== q && l.x === a.x && l.e === a.e)) return null;
    return Object.assign(St.setze(teile, lasten.map((l) => (l === q ? { ...l, x: a.x, e: a.e } : l))), { gegangen: true });
  }

  /** Teil herausziehen. Liefert die Schritte zum Zeigen und verändert P. */
  function zieh(P, id) {
    const p = P.teile.find((q) => q.id === id), i = P.dran, schritte = [];
    P.beute[i].push({ t: p.t, k: !!p.kurz }); P.punkte[i] += wert(p);
    let r = St.setze(P.teile.filter((q) => q !== p), P.lasten); schritte.push({ art: 'zug', p, r });
    P.teile = r.teile; P.lasten = r.lasten;
    let faellt = r.fall.flat().length, ab = r.stuerzt.length;
    const nochmal = P.doppelt && !ab && faellt < GROSS && P.teile.length > 6;
    if (!nochmal && !ab && faellt < GROSS && P.ansage.art !== 'nix') {
      const f = folge(P.teile, P.lasten, P.ansage); schritte.push({ art: 'ansage', a: P.ansage, r: f });
      if (f) { P.teile = f.teile; P.lasten = f.lasten; faellt += f.fall.flat().length; ab += f.stuerzt.length; }
    }
    const aus = faellt >= GROSS || ab > 0, strafe = aus ? EINSTURZ + ab * ABSTURZ : faellt;
    P.punkte[i] -= strafe;
    if (aus) { P.schuld[i]++; P.bilanz[P.haus] = { wer: i, faellt, ab, strafe }; }
    P.doppelt = false;
    const leer = !aus && (!P.lasten.length || ziehbar(P).length < 5);
    if (leer) P.bilanz[P.haus] = { wer: null };
    const e = { schritte, plus: wert(p), strafe, faellt, ab, aus, leer, nochmal };
    if (!aus && !leer && !nochmal) weiter(P);
    return e;
  }
  function weiter(P) { P.dran = (P.dran + 1) % P.plaetze; P.doppelt = false; sageAn(P); }
  function jause(P) { P.tricks[P.dran].jause--; weiter(P); }
  function pfiff(P, id, x, e) { P.tricks[P.dran].pfiff--; P.ansage = { art: 'geht', id, x, e, pfiff: true }; }
  function akkord(P) { P.tricks[P.dran].akkord--; P.doppelt = true; }
  /** Nächste Baustelle. Es beginnt, wer hinten liegt. false, wenn die Partie aus ist. */
  function naechste(P) {
    if (P.haus + 1 >= P.haeuser) return false;
    P.haus++; P.dran = P.punkte.indexOf(Math.min(...P.punkte)); stelleAuf(P); return true;
  }

  /** Computerspieler: rechnet jedes Teil durch, schätzt aber je nach Können daneben. */
  function* denkt(P, z = Math.random) {
    const daneben = [1.1, 0.5, 0.16][P.staerke], mut = [0.5, 0.45, 0.4][P.staerke], T = P.tricks[P.dran];
    let best = null;
    for (const p of ziehbar(P)) {
      yield; if (P.staerke === 0 && z() < 0.35) continue;
      const r = St.setze(P.teile.filter((q) => q !== p), P.lasten); let f = r.fall.flat().length, ab = r.stuerzt.length, lam = r.erg.lam;
      if (!ab && f < GROSS) { const g = folge(r.teile, r.lasten, P.ansage); if (g) { f += g.fall.flat().length; ab += g.stuerzt.length; if (P.ansage.art !== 'wind') lam = Math.min(lam, g.erg.lam); } }
      const aus = f >= GROSS || ab, gl = aus ? 0.55 : lam, gef = gl * Math.exp((z() + z() + z() - 1.5) * daneben);
      const risiko = 1 / (1 + Math.exp((gef - 1.02) * (P.staerke === 2 ? 22 : 9)));
      const v = wert(p) - (aus ? 0 : f) - risiko * (EINSTURZ + 3) + z() * 0.25 + (P.staerke && lam < 1.5 ? mut * 0.6 : 0);
      if (!best || v > best.v) best = { id: p.id, v, risiko };
    }
    if (!best) return { id: ziehbar(P)[0].id };
    if (best.risiko > 0.4 && T.jause) return { jause: true };
    if (best.v > 1.9 && best.risiko < 0.05 && T.akkord && !P.doppelt && P.teile.length < P.anfang * 0.72 && z() < 0.35) best.akkord = true;
    return best;
  }
  const denk = (P, z) => { const g = denkt(P, z); let r; do r = g.next(); while (!r.done); return r.value; };
  return { WERT, wert, EINSTURZ, ABSTURZ, GROSS, WIND, LEUTE, BAUSTELLEN, gestell, partie, bs, wege, steht, ziehbar, zieh, jause, pfiff, akkord, naechste, denk, denkt, zufall };
})();
if (typeof module !== 'undefined') module.exports = { Regeln };
