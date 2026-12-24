/* Regeln für „Haare lassen“ und den Salon, dazu die Computerspieler. Ohne Bildschirm, läuft auch in Node. */
(function (raus) {
  const H = typeof window === 'undefined' ? require('./haar.js').Haar : window.Haar, K = typeof window === 'undefined' ? require('./kunden.js').Kunden : window.Kunden;
  /* [Kundschaft, Schnitte je Spieler und Kunde] nach Zahl der Mitspieler */
  const DAUER = { 2: [3, 5], 3: [3, 4], 4: [4, 3], 5: [3, 2], 6: [3, 2] };
  const WUCHS = 45, FOEHN_PLUS = 5, AUTSCH = 3;

  function partie(leute, seed) {
    const n = leute.length, z = H.zufall(seed), [kunden, runden] = DAUER[n];
    const topf = K.filter((k) => ['novak', 'emil', 'berger', 'zipf', 'franz'].indexOf(k.id) < 0 || (n < 4 && k.id !== 'zipf' && k.id !== 'berger'));
    const wahl = []; while (wahl.length < kunden) { const k = topf[Math.floor(z() * topf.length)]; if (!wahl.includes(k.id)) wahl.push(k.id); }
    return { seed, runden, kunden: wahl, nr: 0, erster: Math.floor(z() * n), leute: leute.map((l) => ({ name: l.name, bot: l.bot || 0, punkte: 0, stand: [], extra: { wuchs: 1, probe: 1, hicks: 1 } })) };
  }
  function naechster(p) {
    const n = p.leute.length;
    p.kopf = H.kopf(K.find((k) => k.id === p.kunden[p.nr]), p.seed + p.nr * 77); p.dran = p.erster; p.zug = 0; p.hicks = false; p.rufer = -1;
    p.leute.forEach((l) => { l.maschine = 1; l.aua = 0; }); p.max = n * p.runden; return p;
  }
  function weiter(p) { p.zug++; p.dran = (p.dran + 1) % p.leute.length; p.hicks = !!p.hicksNaechster; p.hicksNaechster = false; return p.zug >= p.max; }
  const darfRufen = (p) => p.zug >= p.leute.length;

  /* Nach dem Föhnen: Wer hat wie viele Strähnen? */
  function abrechnen(p) {
    const e = p.leute.map((l) => ({ sitzt: 0, kurz: 0, aua: l.aua, ruf: 0, summe: 0 }));
    for (const s of p.kopf.st) { const b = H.besitzer(s); s.wer = b.wer; s.u = b.u; if (b.wer >= 0) e[b.wer][b.u === 'sitzt' ? 'sitzt' : 'kurz']++; }
    if (p.rufer >= 0) { const r = e[p.rufer], beste = Math.max(...e.map((x) => x.sitzt - x.kurz)); r.ruf = r.sitzt - r.kurz === beste ? FOEHN_PLUS : -FOEHN_PLUS; }
    e.forEach((x, i) => { x.summe = x.sitzt - x.kurz - x.aua * AUTSCH + x.ruf; p.leute[i].punkte += x.summe; p.leute[i].stand.push(x.summe); });
    p.guete = H.guete(p.kopf); 
    /* Spät dran zu sein ist ein Vorteil, deshalb beginnt beim nächsten Kopf, wer führt. */
    let vorn = 0; p.leute.forEach((l, i) => { if (l.punkte > p.leute[vorn].punkte) vorn = i; }); p.erster = vorn; p.nr++; return e;
  }

  /* Bewertet einen Schnitt so, wie ihn jemand sieht, der den Schwund nur schätzt. */
  function wert(liste, wer, schaetz, streu) {
    let v = 0;
    for (const { s, neu } of liste) {
      const k = Math.max(0, Math.min(0.7, s.k * schaetz + (s.k > 0.02 ? 0.01 : 0))), d = neu * (1 - k) - s.ziel, t = H.tol(s), g = (x) => 1 / (1 + Math.exp(-x / streu));
      const ok = g(d - t[0]) * g(t[1] - d), kurz = 1 - g(d - t[0]); v += ok - 1.15 * kurz;
      if (s.log.length) { const alt = s.s * (1 - k) - s.ziel, l = s.log[s.log.length - 1]; if (l[0] === wer) v -= g(alt - t[0]) * g(t[1] - alt); else if (alt < t[0]) v += 1.15 * kurz; }
    }
    return v;
  }
  /* stufe 1 bis 3, 9 = kennt den Schwund genau (zum Eichen der Aufgaben) */
  function denk(kopf, wer, stufe, z, mitMaschine) {
    const fehl = { 1: 0.45, 2: 0.24, 3: 0.12, 9: 0 }[stufe], schaetz = 1 + (z() + z() - 1) * fehl, streu = { 1: 5, 2: 3.5, 3: 2.5, 9: 1 }[stufe], viele = { 1: 90, 2: 260, 3: 600, 9: 1800 }[stufe];
    let best = { v: -1e9 };
    for (let i = 0; i < viele; i++) {
      const s = kopf.st[Math.floor(z() * kopf.st.length)], ma = mitMaschine && i % 5 === 0; let a, b, l, auf = 0;
      if (ma) { const q = kopf.st[Math.max(0, Math.min(kopf.st.length - 1, s.i + Math.round((z() - 0.5) * 20)))]; if (q.art !== s.art) continue; a = s.pts[0]; b = q.pts[0]; const lg = Math.hypot(b[0] - a[0], b[1] - a[1]); if (lg > 52) continue; auf = H.MASCHINE[Math.floor(z() * 3)]; l = H.maschine(kopf, a, b, auf); }
      else {
        const t = H.tol(s), w = H.sichtbar(s, kopf.w), wo = (s.ziel + (t[0] + t[1]) / 2 * z()) / (1 - Math.min(0.7, s.k * schaetz)) * (1 - s.k * (1 - kopf.w)); if (wo > w - 1) continue;
        const j = Math.min(s.pts.length - 2, Math.floor(wo / H.SCHRITT)), m = s.pts[j], n = s.pts[j + 1], r = Math.atan2(n[1] - m[1], n[0] - m[0]) + Math.PI / 2 + (z() - 0.5) * (z() < 0.4 ? 0.3 : 2), h = 28, o = (z() - 0.5) * 46;
        a = [m[0] + Math.cos(r) * (o - h), m[1] + Math.sin(r) * (o - h)]; b = [m[0] + Math.cos(r) * (o + h), m[1] + Math.sin(r) * (o + h)]; if (H.autsch(a, b).length) continue; l = H.vorschau(kopf, a, b);
      }
      const v = wert(l, wer, schaetz, streu); if (v > best.v) best = { v, a, b, maschine: ma, auf, liste: l };
    }
    return best;
  }
  /* Ganzer Zug eines Computerspielers: { extra, ruf, a, b, maschine, auf } */
  function bot(p, z) {
    const l = p.leute[p.dran], best = denk(p.kopf, p.dran, l.bot, z, l.maschine > 0), zug = { a: best.a, b: best.b, maschine: best.maschine, auf: best.auf };
    if (darfRufen(p) && best.v < 0.8) { zug.ruf = true; return zug; }
    if (!best.a) { zug.a = [120, 190]; zug.b = [160, 190]; zug.maschine = false; }
    if (l.extra.hicks && l.bot > 1 && z() < 0.18) zug.hicks = true;
    return zug;
  }
  raus.Regeln = { DAUER, WUCHS, FOEHN_PLUS, AUTSCH, partie, naechster, weiter, darfRufen, abrechnen, denk, bot };
})(typeof window === 'undefined' ? module.exports : window);
