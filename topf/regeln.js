/* Regeln und Computer für „Scherbengericht“ (gegeneinander). Ohne Bildschirm, läuft auch in Node. */
(() => {
  const T = typeof module !== 'undefined' ? require('./topf.js').Topf : window.Topf;

  /* Die Bestellungen. start: Startklumpen [Ton, Radius, Höhe]; ab: erste Kerbe, schritt: Abstand der Kerben;
     nimmt: ab so vielen Kerben nimmt die Kundschaft den Topf */
  const WUNSCH = {
    hoehe: { name: 'Bodenvase', will: 'Hoch soll sie sein!', mass: 'Höhe', einheit: 'cm', start: [380, 5, 7], ab: 8, schritt: 0.6 },
    inhalt: { name: 'Maßkrug', will: 'Viel muss rein!', mass: 'Inhalt', einheit: 'l', start: [380, 5, 7], ab: 0.5, schritt: 0.1 },
    breite: { name: 'Obstschüssel', will: 'Breit soll sie sein!', mass: 'Breite', einheit: 'cm', start: [380, 5, 7], ab: 13.6, schritt: 0.58 },
    bauch: { name: 'Bauchvase', will: 'Dicker Bauch, enger Mund!', mass: 'Bauch minus Mund', einheit: 'cm', start: [380, 5, 8], ab: 2.4, schritt: 0.75 },
    taille: { name: 'Eieruhr', will: 'Schmale Taille, bitte!', mass: 'Dick minus Taille', einheit: 'cm', start: [400, 4.6, 10], ab: 0.8, schritt: 0.42 },
    mund: { name: 'Blumentopf', will: 'Die Öffnung ganz weit!', mass: 'Öffnung', einheit: 'cm', start: [380, 5, 7], ab: 9.5, schritt: 0.78 },
  };
  const KERBEN = 20, NIMMT = 11;
  /** Was eine Kerbe zählt: unten 1, in der Mitte 2, ganz oben 3 */
  const wert = (k) => (k < NIMMT ? 1 : k < 16 ? 2 : 3);
  const kerbeBei = (art, m) => Math.max(0, Math.min(KERBEN, Math.floor((m - WUNSCH[art].ab) / WUNSCH[art].schritt) + 1));
  const TOEPFE = [0, 5, 5, 5, 4, 4, 3];
  const NASS = [0, 0.95, 0.95, 0.955, 0.96, 0.965, 0.97];
  const STRAFE = 3, FOEHN = 2, FOEHNT = 1.28;

  /** leute: [{ name, sitz, bot: 0 = Mensch, 1 bis 3 = Computer }] */
  function partie(leute, keim) {
    const z = T.zufall(keim), arten = Object.keys(WUNSCH);
    for (let i = arten.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [arten[i], arten[j]] = [arten[j], arten[i]]; }
    return { leute: leute.map((l) => ({ ...l, punkte: 0, foehn: FOEHN, scherben: 0 })), arten: arten.slice(0, TOEPFE[leute.length]), nr: -1, erst: Math.floor(z() * leute.length), fertig: [], topf: null };
  }
  function naechster(p) {
    p.nr++; p.art = p.arten[p.nr]; p.topf = T.neu(...WUNSCH[p.art].start); p.kerben = []; p.griffe = 0;
    p.dran = (p.erst + p.nr) % p.leute.length;
  }
  /** Hände nass machen: der Ton wird weicher. Passiert am Anfang jedes Griffs. */
  const nass = (p) => { p.topf.fest *= NASS[p.leute.length]; };
  /** Nach einem Griff: neue Kerben gehören dem, der dran ist. Gibt die neuen Kerben zurück. */
  function kerben(p) {
    const neu = [], bis = kerbeBei(p.art, T.mass[p.art](p.topf));
    while (p.kerben.length < bis) { neu.push(p.kerben.length); p.kerben.push(p.dran); }
    return neu;
  }
  const weiter = (p) => { T.ordne(p.topf); p.griffe++; p.dran = (p.dran + 1) % p.leute.length; };
  const darfSchneiden = (p) => p.kerben.length >= NIMMT;
  const imTopf = (p, i) => p.kerben.reduce((s, w, k) => s + (w === i ? wert(k) : 0), 0);
  const foehnen = (p) => { p.leute[p.dran].foehn--; p.topf.fest = Math.min(1, p.topf.fest * FOEHNT); };
  /** Abrechnen. schuld: wer den Topf ruiniert hat, oder -1, wenn er heil von der Scheibe kam */
  function abrechnen(p, schuld) {
    const plus = p.leute.map((l, i) => (i === schuld ? -STRAFE : imTopf(p, i)));
    plus.forEach((x, i) => { p.leute[i].punkte = Math.max(0, p.leute[i].punkte + x); });
    if (schuld >= 0) p.leute[schuld].scherben++;
    p.fertig.push({ art: p.art, schuld, topf: schuld < 0 ? { ...T.umriss(p.topf, 24), farben: p.kerben.map((i) => p.leute[i].sitz) } : null });
    return plus;
  }
  /** Alle Kerben voll: Meisterstück, der Topf ist von selbst fertig */
  const voll = (p) => p.kerben.length >= KERBEN;
  const vorbei = (p) => p.nr >= p.arten.length - 1;
  /** Sieger: meiste Punkte, bei Gleichstand weniger Scherben, sonst teilen sie sich den Sieg */
  function sieger(p) { const b = (l) => l.punkte * 100 - l.scherben, m = Math.max(...p.leute.map(b)); return p.leute.map((l, i) => i).filter((i) => b(p.leute[i]) === m); }

  /* ---------- Computer ---------- */
  const BLICK = [0, 0.1, 0.055, 0.025];   // wie sehr er sich beim Hinschauen verschätzt
  const kippt = (q, streu) => 1 / (1 + Math.exp((1 - q) / (streu * 0.6)));

  /** Bester Griff nach einer Wertung f(topf, q). grenze: höchste Not, die er in Kauf nimmt */
  function such(t, f, grenze, griff = T.Z.griff, darf = null, kstep = 3) {
    let best = null; const S = 6;
    for (let k = 1; k < T.N; k += kstep) for (let a = 0; a < 16; a++) {
      const dr = Math.cos(a * Math.PI / 8), dz = Math.sin(a * Math.PI / 8);
      if (darf && !darf(Math.abs(dr) < 1e-9 ? 0 : dr, Math.abs(dz) < 1e-9 ? 0 : dz)) continue;
      const c = T.kopie(t);
      for (let s = 1; s <= S; s++) {
        T.zieh(c, k, dr * griff / S, dz * griff / S);
        const q = T.not(c).q; if (q > grenze) break;
        const v = f(c, q); if (!best || v > best.v + 1e-9) best = { v, k, dr, dz, weg: s * griff / S, q };
      }
    }
    return best;
  }
  /** Was macht der Computer? { schneiden } | { foehn } | { k, dr, dz, weg } */
  function bot(p, z) {
    const ich = p.leute[p.dran], streu = BLICK[ich.bot], n = p.leute.length, laune = [0, 0.6, 0.3, 0.05][ich.bot];
    const blick = 1 + streu * (z() + z() + z() + z() - 2) * 1.7;            // so sieht er heute die Not
    const t = T.kopie(p.topf); t.fest *= NASS[n];
    const q0 = T.not(t).q * blick, m0 = p.kerben.length, w = WUNSCH[p.art], mein = imTopf(p, p.dran), ab = darfSchneiden(p);
    const g = such(t, (c, q) => {
      const m = (T.mass[p.art](c) - w.ab) / w.schritt + 1, k = Math.min(KERBEN, Math.max(m0, Math.floor(m))), x = kippt(q * blick, streu);
      let s = 0; for (let i = m0; i < k; i++) s += wert(i);
      const rest = m - Math.floor(m);                                        // eine halbe Kerbe schenkt er den Nächsten
      return (1 - x) * (s - (ich.bot > 1 ? 0.5 * rest * wert(k) : 0)) - x * (mein + STRAFE) + 0.05 * (m - m0) + laune * z() - (s ? 0.1 : 0.8) * Math.max(0, q - 0.6);
    }, 1.02 / blick, T.Z.griff, null, ich.bot === 1 ? 5 : 3);
    const andere = Math.max(...p.leute.map((_, i) => (i === p.dran ? 0 : imTopf(p, i))));
    // Wer im Topf vorn liegt, beendet ihn lieber. Der Meister weiß das genauer als der Lehrling.
    if (ab && (!g || g.v < (ich.bot === 1 ? 0.9 : mein > andere ? ich.bot === 3 ? 2 : 1 : 0.4))) return { schneiden: true };
    if (ich.foehn && !ab && (!g || g.v < 0.2) && p.topf.fest < 0.92) return { foehn: true };
    if (!g) return { k: Math.max(1, T.not(t).wo), dr: -0.5, dz: -0.86, weg: 0.5 };   // festgefahren: die schwache Stelle stauchen
    g.weg *= [0, 0.7 + 0.3 * z(), 0.86 + 0.14 * z(), 1][ich.bot];              // zaghafte Hände holen weniger heraus
    return g;
  }

  const Regeln = { WUNSCH, KERBEN, NIMMT, STRAFE, FOEHN, NASS, wert, kerbeBei, partie, naechster, nass, kerben, weiter, darfSchneiden, imTopf, foehnen, abrechnen, voll, vorbei, sieger, such, bot };
  if (typeof module !== 'undefined') module.exports = { Regeln }; else window.Regeln = Regeln;
})();
