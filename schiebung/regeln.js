/* Regeln von Schiebung!: Partie, Quoten, Einsätze, Pfand und Computer. Ohne Bildschirm, läuft auch in Node. Zahlen zum Drehen stehen in Z. */
(() => {
  const Br = typeof module !== 'undefined' ? require('./brett.js') : window.Brett;
  const Z = {
    start: 20, limit: 6, gabe: 3,             // Nüsse am Anfang, Tischlimit je Zug, Nüsse vom Haus für Pleitegeier
    pfand: 8, ausloesen: 10,                  // Kleidungsstück bringt, kostet am Ende
    anteil: 0.96, proben: 1200, werkzeug: 3,
    quoten: [1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8],
  };
  const PFAND = ['den Hut', 'die Fliege', 'die Jacke'];
  const LAUNEN = {
    normal: { name: '', tut: 'Setzen, schrauben, hoffen.' },
    zwilling: { name: 'Zwillinge', tut: 'Zwei Kugeln fallen, jede zahlt.' },
    gummi: { name: 'Gummikugel', tut: 'Die Kugel springt wie verrückt.' },
    dunkel: { name: 'Stromausfall', tut: 'Die Quoten siehst du erst nach dem Setzen.' },
    doppelt: { name: 'Überstunden', tut: 'Jeder schraubt zwei Teile an.' },
    hoch: { name: 'Spendierhosen', tut: 'Tischlimit: 12 Nüsse statt 6.' },
    elster: { name: 'Diebische Elster', tut: 'Zum Schluss schraubt die Elster selbst.' },
    letzte: { name: 'Letzte Kugel', tut: 'Jeder Gewinn zählt doppelt!' },
  };
  const LAEUFE = (n) => (n === 2 ? 2 : 1);
  const kugeln = (n, lang) => (n === 3 ? 3 : n < 3 ? 4 : n) * (lang ? 2 : 1);
  const misch = (l, r) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const wuerfel = (P) => { P.saat = (Math.imul(P.saat, 1664525) + 1013904223) >>> 0; return Br.zufall(P.saat); };

  /* leute: [{name, sitz, bot}] bot 0 = Mensch, 1 bis 3 = Stärke */
  function partie(leute, lang, saat) {
    const P = { v: 1, saat, lang, nr: -1, von: kugeln(leute.length, lang), leute: leute.map((l) => ({ ...l, nuesse: Z.start, pfand: 0, hand: [], best: 0, hinten: 0 })) };
    const r = wuerfel(P), n = leute.length;
    P.erster = Math.floor(r() * n);
    const b = Object.keys(Br.BRETTER).slice(1); P.bretter = ['klassik', ...misch(b.slice(), r), ...misch(['klassik', ...b], r)].slice(0, P.von);
    const l = Object.keys(LAUNEN).filter((k) => k !== 'normal' && k !== 'letzte');
    P.launen = ['normal', ...misch(l.slice(), r), ...misch(l.slice(), r)].slice(0, P.von); P.launen[P.von - 1] = 'letzte';
    P.leute.forEach((x) => { x.hand = []; auffuellen(P, x, r); });
    return P;
  }
  /* Drei verschiedene Werkzeuge auf der Hand. */
  function auffuellen(P, l, r) { const alle = Object.keys(Br.TEILE); while (l.hand.length < Z.werkzeug) { const t = alle[Math.floor(r() * alle.length)]; if (!l.hand.includes(t)) l.hand.push(t); } }

  function naechste(P) {
    P.nr++; const r = wuerfel(P);
    P.laune = P.launen[P.nr]; P.brett = Br.neu(P.bretter[P.nr], r);
    /* Wer zuletzt schraubt, hat es am besten. Das darf der Ärmste, sein Nachbar fängt an und es geht im Kreis. */
    const n = P.leute.length, arm = Math.min(...P.leute.map(wert));
    P.zuletzt = P.nr ? P.leute.map((l, i) => i).filter((i) => wert(P.leute[i]) === arm).sort((a, b) => P.leute[a].hinten - P.leute[b].hinten)[0] : (P.erster + n - 1) % n;
    P.leute[P.zuletzt].hinten++; P.dran = (P.zuletzt + 1) % n; P.zug = 0; P.zuege = P.leute.length * LAEUFE(P.leute.length);
    P.setz = []; P.jetzt = new Array(Br.FAECHER).fill(0); P.phase = 'setzen'; P.schraub = schraubzahl(P); P.vorher = null;
    quoten(P);
  }
  const schraubzahl = (P) => (P.laune === 'doppelt' ? 2 : 1);
  const kugelzahl = (P) => (P.laune === 'zwilling' ? 2 : 1);
  const optionen = (P) => ({ gummi: P.laune === 'gummi' });
  const limit = (P) => (P.laune === 'hoch' ? 2 : 1) * Z.limit;
  const quote = (p) => { const q = Z.anteil / Math.max(p, 0.001); let b = Z.quoten[0]; for (const x of Z.quoten) if (x <= q) b = x; return b; };
  /* Zwei Kugeln heißt doppelte Chance, also halbe Quote. */
  function quoten(P) {
    const z = Br.zaehle(Br.bau(P.brett, optionen(P)), Z.proben, wuerfel(P));
    P.vorher = P.quote || null; P.chance = z.map((x) => x / Z.proben); P.quote = P.chance.map((p) => quote(p * kugelzahl(P)));
  }

  /* ---------- Setzen ---------- */
  const gesetzt = (P) => P.jetzt.reduce((a, b) => a + b, 0);
  const ich = (P) => P.leute[P.dran];
  function setze(P, f) { if (P.phase !== 'setzen' || gesetzt(P) >= limit(P) || ich(P).nuesse < 1) return false; ich(P).nuesse--; P.jetzt[f]++; return true; }
  function zurueck(P) { ich(P).nuesse += gesetzt(P); P.jetzt.fill(0); }
  /* Wer nichts mehr hat, muss etwas versetzen. Ist alles weg, gibt es drei Nüsse vom Haus. */
  const darfPfand = (P) => P.phase === 'setzen' && ich(P).pfand < 3 && ich(P).nuesse + gesetzt(P) < Z.limit;
  function versetze(P) { const l = ich(P); if (l.pfand >= 3) return -1; l.nuesse += Z.pfand; return l.pfand++; }
  /* Am Zugbeginn: Index des Pfands, 3 für die Gnadengabe, -1 wenn nichts nötig war. */
  function notfall(P) { const l = ich(P); if (l.nuesse + gesetzt(P) > 0) return -1; if (l.pfand < 3) return versetze(P); l.nuesse += Z.gabe; return 3; }
  function gibSetzen(P) {
    if (!gesetzt(P)) return false;
    P.jetzt.forEach((n, f) => { if (n) P.setz.push({ wer: P.dran, f, n, q: P.quote[f] }); });
    P.jetzt.fill(0); P.phase = 'schrauben'; return true;
  }
  /* Was Platz i bekommt, wenn eine Kugel in Fach f fällt. */
  const gewinn = (P, i, f) => { let s = 0; for (const e of P.setz) if (e.wer === i && e.f === f) s += e.n * e.q; return Math.ceil(s - 1e-9) * (P.laune === 'letzte' ? 2 : 1); };

  /* ---------- Schrauben ---------- */
  /* teil null = auslassen, dafür drei neue Werkzeuge */
  function schraube(P, teil) {
    const l = ich(P), r = wuerfel(P);
    if (teil) { Br.schraube(P.brett, { ...teil, wer: P.dran }); l.hand.splice(l.hand.indexOf(teil.t), 1); quoten(P); P.schraub--; } else { l.hand = []; P.schraub = 0; }
    auffuellen(P, l, r);
    if (P.schraub > 0) return;
    P.zug++; P.schraub = schraubzahl(P);
    if (P.zug >= P.zuege) P.phase = P.laune === 'elster' ? 'elster' : 'fall';
    else { P.dran = (P.dran + 1) % P.leute.length; P.phase = 'setzen'; }
  }
  /* Die Elster schraubt irgendwas irgendwohin, nur nicht Schieber oder Zange: Man soll sehen, was sie tut. */
  function elsterTeil(P) {
    const r = wuerfel(P), t = ['latte', 'pilz', 'magnet', 'quirl', 'foehn'][Math.floor(r() * 5)];
    for (let i = 0; i < 60; i++) { const p = Br.klemme(P.brett, { t, x: 60 + r() * 240, y: 170 + r() * 140, w: Br.stelle(t) * (r() < 0.5 ? -1 : 1), wer: -2 }); if (Br.passt(P.brett, p)) return p; }
    return null;
  }
  function elster(P, p) { if (p) { Br.schraube(P.brett, p); quoten(P); } P.phase = 'fall'; }

  /* ---------- Abrechnung ---------- */
  function abrechnen(P, faecher) {
    const plus = P.leute.map((l, i) => faecher.reduce((s, f) => s + gewinn(P, i, f), 0));
    P.leute.forEach((l, i) => { l.nuesse += plus[i]; l.best = Math.max(l.best, plus[i]); }); P.phase = 'fertig'; return plus;
  }
  const vorbei = (P) => P.nr >= P.von - 1;
  const wert = (l) => l.nuesse - l.pfand * Z.ausloesen;
  const rangliste = (P) => P.leute.map((l, i) => ({ i, l, wert: wert(l) })).sort((a, b) => b.wert - a.wert);

  /* ---------- Computer ---------- */
  /* Probiert ein paar Stellen aus und nimmt die beste Kombination aus Fach und Teil. Stufe 1 schaut kaum, Stufe 3 viel.
     Kommt als Generator, damit das Handy zwischendurch zeichnen kann. */
  const FLEISS = [0, [3, 40, 0.0], [10, 70, 0.35], [26, 90, 0.6]];
  function* plan(P, nurTeil) {
    const l = ich(P), r = wuerfel(P), [viele, proben, neid] = FLEISS[l.bot || 2], o = optionen(P), k = kugelzahl(P), saat = Math.floor(r() * 1e9), n = P.leute.length;
    const wahl = [null];
    for (let i = 0; i < viele * 4 && wahl.length <= viele; i++) {
      const t = l.hand[Math.floor(r() * l.hand.length)], p = Br.klemme(P.brett, { t, x: 20 + r() * 320, y: 95 + r() * 225, w: Br.stelle(t) * (r() < 0.5 ? -1 : 1), wer: P.dran });
      if (Br.passt(P.brett, p)) wahl.push(p);
    }
    let best = null;
    for (const p of wahl) {
      const b = p ? Br.schraube(Br.kopie(P.brett), p) : P.brett, c = Br.zaehle(Br.bau(b, o), proben, Br.zufall(saat)).map((x) => x / proben * k);
      let alt = 0; for (let f = 0; f < Br.FAECHER; f++) for (let i = 0; i < n; i++) { const g = gewinn(P, i, f); if (g) alt += c[f] * g * (i === P.dran ? 1 : -neid / (n - 1)); }
      const dunkel = P.laune === 'dunkel';
      let bf = -1, bw = -9; if (!nurTeil) for (let f = 0; f < Br.FAECHER; f++) { const w = c[f] * (dunkel ? 4 : P.quote[f]) - 1 + r() * (l.bot === 1 ? 0.6 : 0.05); if (w > bw) { bw = w; bf = f; } }
      const ein = Math.min(limit(P), l.nuesse + gesetzt(P), bw > 0.5 ? 12 : bw > 0.15 ? Math.ceil(limit(P) * 0.7) : 2);
      const w = alt + (nurTeil ? 0 : bw * ein);
      if (!best || w > best.w) best = { w, teil: p, f: bf, n: Math.max(1, ein) };
      yield;
    }
    return best;
  }
  const sofort = (P, nurTeil) => { const g = plan(P, nurTeil); let s; do s = g.next(); while (!s.done); return s.value; };

  const api = { Z, PFAND, LAUNEN, LAEUFE, kugeln, partie, naechste, kugelzahl, optionen, limit, gesetzt, setze, zurueck, darfPfand, versetze, notfall, gibSetzen, gewinn, schraube, elsterTeil, elster, abrechnen, vorbei, wert, rangliste, plan, sofort };
  if (typeof module !== 'undefined') module.exports = api; else window.Regeln = api;
})();
