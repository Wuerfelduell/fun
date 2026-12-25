/* Automatikgetriebe: am Auto (automatik), offen auf der Werkbank (atrieb) und seine Kupplungstrommeln (trommel).
   Drei Familien:
     ULTRA  Chrysler 41TE (quer, mit Zwischenrädern und Differential) und 42RLE (längs). Eine Trommel mit drei Paketen (UD, OD, R),
            dahinter zwei Planetensätze, die von zwei weiteren Paketen (2/4 und L/R) am Gehäuse festgehalten werden.
     RFE    545RFE im Dodge Ram, längs mit fünf Gängen. Dieselbe Trommel wie beim ULTRA, dahinter drei Planetensätze und drei Pakete am Gehäuse (4C, 2C und L/R).
     NAG    Mercedes 722.6, bei Chrysler heißt es W5A580. Drei Kupplungen K1 bis K3, drei Bremsen B1 bis B3, drei Planetensätze.
   PAKET sagt, wie viele Reib- und Stahllamellen ein Paket hat und wie viel Spiel es braucht, GANG, welche Pakete in welcher Stufe halten.
   Daraus entstehen Bilder, Prüfwerte und Handgriffe. Im echten Getriebe stecken die Pakete ineinander, hier liegen sie der Reihe nach auf der Achse. */
(() => {
  const { box, disc, ring, P, L, rays, vf, gear, hose, circle, grund } = Zeichne, { lauf, rad, rund, klaue, bank, tx } = Getriebe, O = '#23282b', DUNKEL = '#2a2f32', S = SCENES;
  const f1 = (x) => (Math.round(x * 10) / 10).toString(), ist = (j, k) => !!j && j.raus.includes(k), drin = (j) => !ist(j, 'automatik.ausbau');
  /** Ausgebaut sieht man, ob ein Paket verbrannt ist: Belag schwarz, Stahl blau angelaufen */
  const verbrannt = (j, id) => !!j && ist(j, `${wo(id)}.${id}`) && !j.neu[`${wo(id)}.${id}`] && Spiel.probleme(j).some((v) => ((FEHLER[v.fehler].auto || {}).verbrannt || []).includes(id));
  const auto = (c) => !!c.automatik, nag = (c) => auto(c) && /^(c300|w204|s211)$/.test(c.id), rfe = (c) => auto(c) && /RFE/.test(c.getriebe), ultra = (c) => auto(c) && !nag(c), art = (c) => (nag(c) ? 'nag' : rfe(c) ? 'rfe' : 'ultra'), quer = (c) => ultra(c) && !c.heck, laengs = (c) => auto(c) && !quer(c);
  const verlauf = (id, f) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${f.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  window.DEFS = window.DEFS.replace('</defs>', `${verlauf('gReib', [[0, '#3b2615'], [.16, '#7f5735'], [.35, '#c0905f'], [.6, '#8a623c'], [1, '#382414']])}${verlauf('gWand', [[0, '#6b5a28'], [.16, '#b89a46'], [.35, '#f0dc93'], [.6, '#b99a45'], [1, '#5d4d20']])}${verlauf('gBlau', [[0, '#39465a'], [.2, '#6d7f9b'], [.4, '#a9b7cf'], [.65, '#71819c'], [1, '#344054']])}</defs>`);

  // ---------- Pakete ----------
  const SPIEL = { k1: { 4: [3, 3.4], 6: [3.6, 4] }, k2: { 4: [2.4, 2.8], 6: [2.7, 3.1] }, k3: { 3: [2.3, 2.7], 5: [2.5, 2.9] }, b1: { 3: [2.7, 3.1], 4: [3, 3.4] }, b2: { 4: [1.9, 2.3], 5: [2, 2.4] }, b3: { 4: [1, 1.4] } };
  const PAKET = {
    ud: { kurz: 'UD', name: 'Underdrive-Kupplung', n: [4, 4], spiel: [.94, 1.5] }, od: { kurz: 'OD', name: 'Overdrive-Kupplung', n: [4, 3], spiel: [1.07, 3.25] }, rl: { kurz: 'R', name: 'Rückwärtskupplung', n: [2, 1], spiel: [.89, 1.37] },
    l24: { kurz: '2/4', name: '2/4-Kupplung', n: [4, 4], spiel: [.76, 2.64] }, llr: { kurz: 'L/R', name: 'Low/Reverse-Kupplung', n: [5, 5], spiel: [.89, 1.47] },
    c4: { kurz: '4C', name: '4C-Kupplung', n: [3, 3], spiel: [.77, 1.39] }, c2: { kurz: '2C', name: '2C-Kupplung', n: [3, 3], spiel: [.46, 1.34] },
    k1: { kurz: 'K1', name: 'Kupplung K1', n: { c300: 6, w204: 4, s211: 4 } }, k2: { kurz: 'K2', name: 'Kupplung K2', n: { c300: 6, w204: 4, s211: 4 } }, k3: { kurz: 'K3', name: 'Kupplung K3', n: { c300: 5, w204: 3, s211: 3 } },
    b1: { kurz: 'B1', name: 'Bremse B1', n: { c300: 4, w204: 3, s211: 3 } }, b2: { kurz: 'B2', name: 'Bremse B2', n: { c300: 5, w204: 4, s211: 4 } }, b3: { kurz: 'B3', name: 'Bremse B3', n: { c300: 4, w204: 4, s211: 4 } },
  };
  const FAMILIE = { ultra: ['ud', 'od', 'rl', 'l24', 'llr'], rfe: ['ud', 'od', 'rl', 'c4', 'c2', 'llr'], nag: ['k1', 'k2', 'k3', 'b1', 'b2', 'b3'] };
  /** Was beim 545RFE an den gleichnamigen Paketen anders ist */
  const RFE = { ud: { spiel: [.84, 1.54] }, od: { spiel: [1.1, 1.86] }, rl: { spiel: [.81, 1.24] }, llr: { n: [6, 6], spiel: [1.14, 1.91] } }, eigen = (c, id, k) => (rfe(c) && RFE[id] && RFE[id][k]) || PAKET[id][k];
  /** Zahl der Reib- und Stahllamellen */
  const zahl = (c, id) => { const n = eigen(c, id, 'n'); return Array.isArray(n) ? n : [n[c.id], n[c.id]]; }, spiel = (c, id) => eigen(c, id, 'spiel') || SPIEL[id][zahl(c, id)[0]];
  const GANG = { ultra: { 1: ['ud', 'llr'], 2: ['ud', 'l24'], 3: ['ud', 'od'], 4: ['od', 'l24'], R: ['rl', 'llr'] }, rfe: { 1: ['ud', 'llr'], 2: ['ud', 'c2'], 3: ['ud', 'od'], 4: ['od', 'c4'], 5: ['od', 'c2'], R: ['rl', 'llr'] }, nag: { 1: ['b2'], 2: ['k1', 'b2'], 3: ['k1', 'k2', 'b2'], 4: ['k1', 'k2', 'k3'], 5: ['k2', 'k3'], R: ['k3', 'b3'] } };
  const gang = (c) => GANG[art(c)], stufen = (c) => Object.keys(gang(c)), direkt = (c) => (nag(c) ? '4' : '3');
  /** In dieser Stufe bleibt er, wenn das Steuergerät aufgibt */
  const notgang = (c) => (rfe(c) ? '3' : '2');
  /** Endspiel der Eingangswelle in mm: von, bis und was man an einem gesunden Getriebe misst */
  const endspiel = (c) => ({ nag: [.3, .5, .41], rfe: [.46, .89, .62], ultra: [.13, .64, .36] }[art(c)]);
  /** Alle Stufen, in denen ein Paket hält */
  const halten = (c, id) => stufen(c).filter((g) => gang(c)[g].includes(id)), wo = (id) => (/^(ud|od|rl|k\d)$/.test(id) ? 'trommel' : 'atrieb'), pakete = (c) => FAMILIE[art(c)];

  // ---------- Stücke von der Seite: x links, y Achse, w Breite, r Halbmesser ----------
  /** Lamellen nebeneinander: Stahl hat die Nasen außen und ist darum größer, Reiblamellen greifen innen in die Nabe */
  const paket = (x, y, w, r, [n, s], tot) => { const b = w / (n + s); return Array.from({ length: n + s }, (_, i) => ((i + (n > s ? 1 : 0)) % 2 ? lauf(x + i * b, y, b * .88, r * .92, tot ? '#1d1511' : 'url(#gReib)', 1) : lauf(x + i * b, y, b * .88, r, tot ? 'url(#gBlau)' : 'url(#gStahl)', 1))).join(''); };
  const planeten = (x, y, w, r) => lauf(x + w * .18, y, w * .64, r * .86, '#30373b') + rad(x + w * .2, y, w * .6, r * .24, 1.5) + [-1, 1].map((v) => rad(x + w * .2, y + v * r * .55, w * .6, r * .27, -1.5)).join('') + lauf(x, y, w * .22, r) + lauf(x + w * .78, y, w * .22, r) + [-1, 1].map((v) => disc(x + w * .11, y + v * r * .55, 3, '#c9a24a', 1) + disc(x + w * .89, y + v * r * .55, 3, '#c9a24a', 1)).join('');
  const trommelbild = (x, y, w, r) => lauf(x + 4, y, w - 4, r, 'url(#gDunk)', 3) + [-.66, -.22, .22, .66].map((q) => `<rect x="${f1(x + w * .34)}" y="${f1(y + q * r - r * .075)}" width="${f1(w * .56)}" height="${f1(r * .15)}" rx="2" fill="#15191b" stroke="${O}" stroke-width="1"/>`).join('') + klaue(x, y, w * .16, r * .98);
  const wandlerbild = (x, y, w, r) => lauf(x + w - 2, y, 14, 11) + `<path d="M${f1(x + 9)} ${f1(y - r)}Q${f1(x + w * .8)} ${f1(y - r)} ${f1(x + w)} ${f1(y - r * .42)}V${f1(y + r * .42)}Q${f1(x + w * .8)} ${f1(y + r)} ${f1(x + 9)} ${f1(y + r)}Q${f1(x)} ${f1(y + r * .9)} ${f1(x)} ${f1(y + r * .5)}V${f1(y - r * .5)}Q${f1(x)} ${f1(y - r * .9)} ${f1(x + 9)} ${f1(y - r)}Z" fill="url(#gWand)" stroke="${O}" stroke-width="1.600"/>` + L(`M${f1(x + 17)} ${f1(y - r + 1)}V${f1(y + r - 1)}`, O, 1.6, .5) + L(`M${f1(x + 20)} ${f1(y - r + 1)}V${f1(y + r - 1)}`, '#fff', 1.4, .4) + [-.55, .55].map((q) => box(x - 5, y + q * r - 6, 8, 12, 2, 'url(#mStahl)')).join('');
  const pumpenbild = (x, y, w, r) => lauf(x + w * .5, y, w * .62, r * .3) + lauf(x - 7, y, 9, r * .24, 'url(#gDunk)') + lauf(x, y, w * .56, r, 'url(#gStahl)', 3) + L(`M${f1(x + w * .2)} ${f1(y - r + 4)}V${f1(y + r - 4)}`, O, 1.2, .4) + lauf(x + w * .56, y, w * .1, r * .62);

  // ---------- Auf der Werkbank ----------
  /** Achse: y und Größe. Quer liegt darunter noch das Differential, darum sitzt sie dort höher. */
  const ACHSE = (c) => (quer(c) ? [138, 1] : [196, 1.2]);
  const REIHE = {
    ultra: { wandler: [18, 56, 64], pumpe: [90, 28, 58], trommel: [122, 48, 54], anlauf: [172, 5, 25], planv: [180, 30, 45], l24: [213, 29, 55], llr: [249, 36, 55], planh: [290, 21, 43] },
    rfe: { wandler: [18, 56, 64], pumpe: [90, 24, 58], trommel: [116, 44, 54], anlauf: [161, 4, 25], c4: [167, 23, 55], planv: [192, 27, 44], c2: [221, 23, 55], planh: [246, 40, 44], llr: [288, 34, 55] },
    nag: { wandler: [18, 56, 64], pumpe: [90, 24, 58], b1: [116, 24, 53], trommel: [144, 90, 50], anlauf: [236, 5, 24], planh: [244, 32, 42], b3: [280, 20, 53], b2: [306, 24, 53] },
  };
  const reihe = (c, id) => { const [y, m] = ACHSE(c), [x, w, r] = REIHE[art(c)][id]; return [x, y, w, r * m]; };
  const DIFF = [240, 304]; // Zwischenwelle und Differential liegen beim 41TE unter der Hauptachse
  const gehaeuse = (c) => {
    const [y] = ACHSE(c);
    return quer(c)
      ? P('M14 34L86 58V350L14 376Z', '#454f53') + P('M8 28H24L92 52V72L24 50H8Z') + P('M8 382H24L92 356V334L24 360H8Z') + P('M86 62H350V350H150V208H86Z', '#454f53') + P('M82 52H352V66H82Z') + P('M82 202H150V214H82Z') + P('M150 344H350V356H142V214H156V344Z') + P('M156 198H304V206H156Z') + P('M82 52h12v28h-12zM82 196h12v18h-12z')
      : P('M14 34L86 104V288L14 366Z', '#454f53') + P('M8 28H24L92 98V122L24 52H8Z') + P('M8 372H24L92 294V270L24 348H8Z') + P('M86 112H336V280H86Z', '#454f53') + P('M82 98H336V114H82Z') + P('M82 278H336V294H82Z') + P(`M82 98h12v26h-12zM82 268h12v26h-12z`) + (nag(c) ? P('M334 98h12v64h-12zM334 230h12v64h-12z') + lauf(330, y, 26, 26, '#6f7a80') : '');
  };
  const welle = (c) => { const [y] = ACHSE(c); return lauf(76, y, 254, 7); };
  /** Eingeschlagene Zeichen über den Paketen, die am Gehäuse hängen */
  const zeichen = (c) => pakete(c).filter((id) => wo(id) === 'atrieb').map((id) => { const [x, , w] = reihe(c, id); return tx(x + w / 2, quer(c) ? 63.5 : 110.5, PAKET[id].kurz, 13, '#46525a'); }).join('');
  const zwischen = () => rad(313, 138, 14, 52, 4) + rad(313, DIFF[0], 14, 50, -4) + lauf(206, DIFF[0], 107, 8) + rad(214, DIFF[0], 18, 17, 3) + lauf(327, DIFF[0], 14, 14, 'url(#gDunk)') + lauf(327, 138, 14, 16, 'url(#gDunk)');
  const diff = () => lauf(160, DIFF[1], 160, 12) + lauf(234, DIFF[1], 42, 31, 'url(#gDunk)', 5) + rad(214, DIFF[1], 18, 46, 4) + [-20, 0, 20].map((d) => disc(240, DIFF[1] + d, 3.4, '#c9d1d4', 1)).join('');
  const deckel = (c) => (quer(c) ? P('M308 70h22q24 2 26 28v176q-2 30 -26 32h-22z') + L('M326 76v224', O, 1.3, .4) + L('M342 96q6 4 6 14v150q0 8 -6 14', '#fff', 2.4, .45) : P('M322 96H340L352 128V264L340 296H322Z') + lauf(350, ACHSE(c)[0], 10, 24, 'url(#gDunk)', 2) + L('M334 104v184', O, 1.3, .4));
  /** Ein Paket in einem der Bilder zeichnen */
  const inReihe = (id) => (c, j) => { const [x, y, w, r] = reihe(c, id); return paket(x, y, w, r, zahl(c, id), verbrannt(j, id)); };
  const bolzen = (id, dy, dx = 6) => (c) => { const [x, y] = reihe(c, id), m = ACHSE(c)[1]; return dy.map((d) => [x + dx, y + d * m]); };
  const pak = (id, extra) => ({ id, name: `Lamellen ${PAKET[id].name}`, wenn: (c) => auto(c) && pakete(c).includes(id), fit: 'fin', ...extra });

  S.atrieb = {
    name: 'Automatik auf der Werkbank', bank: 1, wenn: auto, offen: (j) => ist(j, 'automatik.ausbau'),
    bg: (c) => bank() + gehaeuse(c) + zeichen(c) + welle(c),
    teile: [
      { id: 'diff', name: 'Differential', wenn: quer, d: diff, need: ['atrieb.transfer'], min: 20, preis: 460, fit: 'fin' },
      pak('b2', { d: inReihe('b2'), need: ['atrieb.b3'], bolts: bolzen('b2', [-46, 46], 12), nm: 16, min: 35, preis: 172, tool: 'lamelle' }),
      pak('b3', { d: inReihe('b3'), need: ['atrieb.planh'], min: 30, preis: 118, tool: 'lamelle' }),
      { id: 'planh', name: 'Planetensatz hinten', nenn: (c) => (nag(c) || rfe(c) ? 'Planetensätze Mitte und hinten' : 'Planetensatz hinten'), d: (c) => { const [x, y, w, r] = reihe(c, 'planh'); return (laengs(c) ? lauf(x + w, y, 344 - x - w, 10) : '') + (nag(c) || rfe(c) ? planeten(x, y, w * .52, r) + planeten(x + w * .5, y, w * .5, r * .9) : planeten(x, y, w, r)); }, need: (c) => (nag(c) ? ['atrieb.trommel', 'atrieb.anlauf'] : rfe(c) ? ['atrieb.c2', 'atrieb.tdeckel'] : ['atrieb.llr', quer(c) ? 'atrieb.transfer' : 'atrieb.tdeckel']), min: 20, preis: 290, fit: 'fin' },
      pak('llr', { d: inReihe('llr'), need: (c) => [rfe(c) ? 'atrieb.planh' : 'atrieb.l24'], min: 35, preis: 134, tool: 'lamelle' }),
      pak('c2', { d: inReihe('c2'), need: ['atrieb.planv'], min: 30, preis: 116, tool: 'lamelle' }),
      pak('l24', { d: inReihe('l24'), need: ['atrieb.planv'], min: 30, preis: 128, tool: 'lamelle' }),
      { id: 'planv', name: 'Planetensatz vorn mit Sonnenrad', wenn: ultra, d: (c) => { const [x, y, w, r] = reihe(c, 'planv'); return lauf(x - 5, y, 6, r * .5) + planeten(x, y, w, r); }, need: (c) => (rfe(c) ? ['atrieb.c4'] : ['atrieb.trommel', 'atrieb.anlauf']), min: 15, preis: 265, fit: 'fin' },
      pak('c4', { d: inReihe('c4'), need: ['atrieb.trommel', 'atrieb.anlauf'], min: 30, preis: 121, tool: 'lamelle' }),
      { id: 'anlauf', name: 'Anlaufscheibe', d: (c) => { const [x, y, w, r] = reihe(c, 'anlauf'); return lauf(x, y, w, r, 'url(#gMess)', 1); }, need: ['atrieb.trommel'], min: 10, preis: 14, fit: 'mm', lager: 1, hinweis: 'Es gibt sie in vielen Dicken. Welche passt, sagt die Messuhr an der Eingangswelle.' },
      { id: 'trommel', name: 'Trommel mit den Eingangskupplungen', nenn: (c) => (nag(c) ? 'Kupplungen K1, K2 und K3' : 'Trommel mit den Eingangskupplungen'), d: (c) => { const [x, y, w, r] = reihe(c, 'trommel'); return nag(c) ? [[0, .32, 1], [.34, .32, 1.04], [.68, .32, .92]].map(([a, b, q], i) => trommelbild(x + a * w, y, b * w, r * q) + tx(x + (a + b * .56) * w, y + 4, `K${i + 1}`, 13, '#dfe5e7')).join('') : trommelbild(x, y, w, r); }, need: (c) => (nag(c) ? ['atrieb.pumpe', 'atrieb.b1'] : ['atrieb.pumpe']), gruppen: ['trommel'], min: 12, preis: 0, hinweis: 'Ausgebaut kommt sie daneben auf die Bank. Dort lässt sie sich zerlegen.' },
      pak('b1', { d: inReihe('b1'), need: ['atrieb.pumpe'], bolts: bolzen('b1', [-42, 42], 10), nm: 10, min: 25, preis: 122, tool: 'lamelle' }),
      { id: 'pumpe', name: 'Ölpumpe', nenn: (c) => (nag(c) ? 'Ölpumpe im Wandlergehäuse' : 'Ölpumpe'), d: (c) => pumpenbild(...reihe(c, 'pumpe')), need: ['atrieb.wandler', 'automatik.schieber'], bolts: bolzen('pumpe', [-48, -18, 18, 48], 7), nm: (c) => (nag(c) ? 20 : rfe(c) ? 28 : 27), min: 30, preis: 285, fit: 'fin' },
      { id: 'wandler', name: 'Drehmomentwandler', d: (c) => wandlerbild(...reihe(c, 'wandler')), need: ['automatik.ausbau'], min: 15, preis: 310, fit: 'fin' },
      { id: 'transfer', name: 'Zwischenräder mit Lager', wenn: quer, d: zwischen, need: ['atrieb.tdeckel'], bolts: [[334, 138], [334, DIFF[0]]], nm: 270, min: 45, preis: 240, fit: 'fin', tool: 'abzieher', toolrein: 'platte' },
      { id: 'tdeckel', name: 'Deckel der Zwischenräder', nenn: (c) => (quer(c) ? 'Deckel der Zwischenräder' : 'Verlängerungsgehäuse'), wenn: ultra, d: deckel, need: ['automatik.ausbau'], bolts: (c) => (quer(c) ? [[316, 80], [346, 124], [346, 250], [316, 296]] : [[330, 108], [344, 150], [344, 242], [330, 284]]), nm: (c) => (rfe(c) ? 54 : 19), min: 18, preis: 0 },
    ],
  };

  // ---------- Die Trommeln, aufgeschnitten. Beim ULTRA stecken alle drei Pakete in einer ----------
  const quader = (x, y, w, h, f, r = 2) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${f}" stroke="${O}" stroke-width="1.300"/>`;
  /** Eine Lamelle von der Seite. tot = verbrannt, nass = in ATF eingeweicht */
  const lamelle = (x, y, b, h, reib, tot, nass) => (!reib ? quader(x, y + .5, b, h - 1, tot ? 'url(#gBlau)' : 'url(#mStahl)') + L(`M${f1(x + 4)} ${f1(y + 2.4)}h${f1(b - 8)}`, '#fff', 1, .55)
    : tot ? quader(x + b * .06, y + h * .28, b * .88, h * .46, '#1d1511') : quader(x + b * .06, y + .5, b * .88, h - 1, nass ? '#7a4030' : '#8f6540') + L(`M${f1(x + b * .1)} ${f1(y + h / 2)}h${f1(b * .8)}`, nass ? '#3f1c12' : '#4e3119', h * .3, .55).replace('<path', '<path stroke-dasharray="5 4"'));
  /** Lamellen übereinander. Unten sitzt der Kolben, er drückt immer auf Stahl. Nur wo es eine Reiblamelle mehr gibt, liegt außen je eine davon, zwischen zwei Druckplatten. */
  const stapel = (x, y, b, h, [n, s], tot) => Array.from({ length: n + s }, (_, i) => lamelle(x, y + i * h, b, h, (n + s - 1 - i + (n > s ? 1 : 0)) % 2, tot)).join('');
  const TR = { x: 74, b: 212, h: 9 }; // Innenraum der ULTRA-Trommel
  const LAGE = { rl: 82, od: 127, ud: 203, dicht: 278 };
  const feder = (x, y, h) => L(`M${x - 6} ${y}l12 ${h * .2}l-12 ${h * .2}l12 ${h * .2}l-12 ${h * .2}l12 ${h * .2}`, O, 3.4) + L(`M${x - 6} ${y}l12 ${h * .2}l-12 ${h * .2}l12 ${h * .2}l-12 ${h * .2}l12 ${h * .2}`, '#c9d1d4', 1.8);
  const ultratrommel = () => quader(62, 58, 236, 274, '#1b2022', 5) + quader(146, 66, 68, 250, '#3a4347', 3) + vf(148, 68, 64, 246, 7) + quader(58, 54, 16, 272, 'url(#mGuss)', 3) + quader(286, 54, 16, 272, 'url(#mGuss)', 3) + quader(58, 314, 244, 18, 'url(#mGuss)', 4) + [96, 150, 204, 258].map((y) => quader(60, y, 12, 26, '#1b2022', 1) + quader(288, y, 12, 26, '#1b2022', 1)).join('') + quader(166, 332, 28, 44, 'url(#mStahl)', 2) + vf(167, 344, 26, 30, 6) + [['R', 100], ['OD', 164], ['UD', 244]].map(([t, y]) => tx(326, y + 7, t, 21, '#33403a')).join('');
  const PLATZ = { k1: 66, k2: 180, k3: 294 }; // Mitten der drei Trommeln beim NAG
  const hoehe = (c, id) => { const [n, s] = zahl(c, id); return Math.min(12, 118 / (n + s)); }, unten = 250;
  const nagtrommel = (id) => { const x = PLATZ[id]; return quader(x - 48, 86, 96, 196, '#1b2022', 4) + quader(x - 14, 92, 28, 178, '#3a4347', 2) + vf(x - 13, 94, 26, 174, 4) + quader(x - 52, 82, 11, 196, 'url(#mGuss)', 3) + quader(x + 41, 82, 11, 196, 'url(#mGuss)', 3) + quader(x - 52, 268, 104, 16, 'url(#mGuss)', 4) + quader(x - 38, unten + 3, 76, 13, '#6f7a80', 3) + tx(x, 312, id.toUpperCase(), 25, '#33403a'); };
  const nagpaket = (id) => (c, j) => { const h = hoehe(c, id), [n, s] = zahl(c, id), x = PLATZ[id], y = unten - (n + s) * h; return quader(x - 41, y - 15, 82, 12, 'url(#mStahl)', 2) + quader(x - 44, y - 20, 88, 4, '#23282b', 1) + stapel(x - 41, y, 82, h, [n, s], verbrannt(j, id)); };
  const druckplatte = (y, h) => quader(TR.x, y, TR.b, h, 'url(#mStahl)', 3) + L(`M${TR.x + 6} ${y + 3}h${TR.b - 12}`, '#fff', 1.6, .5), sprengring = (y) => quader(TR.x - 3, y, TR.b + 6, 4, '#23282b', 1);
  S.trommel = {
    name: 'Kupplungstrommel', bank: 1, wenn: auto, offen: (j) => ist(j, 'atrieb.trommel'),
    bg: (c) => bank(nag(c) ? 322 : 374) + (nag(c) ? ['k1', 'k2', 'k3'].map(nagtrommel).join('') : ultratrommel()),
    teile: [
      { id: 'dicht', name: 'Kolben und Dichtringe', d: (c) => (nag(c) ? lauf(60, 358, 240, 10) + lauf(44, 358, 20, 15, 'url(#gDunk)') + [104, 128, 152, 208, 232].map((x) => lauf(x, 358, 6, 12.5, '#a5522f', 1)).join('') : quader(TR.x + 4, LAGE.dicht + 18, TR.b - 8, 15, '#6f7a80', 3) + quader(TR.x + 1, LAGE.dicht + 23, 5, 6, '#a5522f', 1) + quader(TR.x + TR.b - 6, LAGE.dicht + 23, 5, 6, '#a5522f', 1) + [92, 112, 132, 228, 248, 268].map((x) => feder(x, LAGE.dicht, 17)).join('')), need: (c) => (nag(c) ? ['atrieb.trommel'] : ['trommel.ud']), min: 30, preis: 96, fit: 'fin' },
      pak('ud', { d: (c, j) => stapel(TR.x, LAGE.ud, TR.b, TR.h, [4, 4], verbrannt(j, 'ud')), need: ['trommel.od'], min: 40, preis: 146, tool: 'lamelle' }),
      pak('od', { d: (c, j) => stapel(TR.x, LAGE.od, TR.b, TR.h, [4, 3], verbrannt(j, 'od')) + druckplatte(LAGE.od + 63, 11), need: ['trommel.rl'], min: 35, preis: 138, tool: 'lamelle' }),
      pak('rl', { d: (c, j) => sprengring(62) + druckplatte(67, 13) + stapel(TR.x, LAGE.rl, TR.b, TR.h, [2, 1], verbrannt(j, 'rl')) + druckplatte(LAGE.rl + 29, 14), need: ['atrieb.trommel'], min: 25, preis: 92, tool: 'lamelle' }),
      ...['k1', 'k2', 'k3'].map((id, i) => pak(id, { d: nagpaket(id), need: ['atrieb.trommel'], min: 40, preis: [168, 176, 158][i], tool: 'lamelle' })),
    ],
  };

  // ---------- Am Auto ----------
  const offen = (j) => !j || ist(j, 'automatik.wanne'); // ohne Wanne schaut man von unten auf Filter und Schieberkasten
  const R = (c) => (quer(c) ? 322 : 296); // rechtes Ende von Wanne und Schieberkasten
  /* Ist das Getriebe draußen, hängen Wanne, Filter und Schieberkasten noch an ihm. Eine Lupe zeigt sie, kleiner und von unten. */
  const LUPE = [286, 190, 72], MASS = .54, schub = (c) => [LUPE[0] - (126 + R(c)) / 2 * MASS, LUPE[1] + 22 - 276 * MASS];
  const inLupe = (c, j, svg) => { if (drin(j)) return svg; const [x, y] = schub(c); return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${MASS})">${svg}</g>`; };
  const punkte = (c, j, l) => { if (drin(j)) return l; const [x, y] = schub(c); return l.map(([a, b]) => [x + a * MASS, y + b * MASS]); };
  const kasten = (j) => (drin(j) ? [226, 42, 1] : [LUPE[0] - 22, LUPE[1] - 58, .62]), fuehler = (c, j) => (drin(j) ? [154, quer(c) ? 44 : 52, 1] : [LUPE[0] - 42, LUPE[1] - 52, .62]);
  const loch = (c) => P(`M126 224H${R(c)}V304L${R(c) - 12} 314H138L126 304Z`, '#262c2f');
  const aussen = (c, j) => (quer(c)
    ? P('M98 58L152 80V304L98 322Z') + vf(106, 84, 40, 214, 3) + box(96, 54, 9, 272, 3) + P('M150 84H318V306H150Z') + vf(160, 92, 150, 160, 9) + P('M316 88q28 2 30 26v130q-2 24 -30 26z') + L('M326 96v166', O, 1.3, .35) + `<ellipse cx="196" cy="196" rx="30" ry="30" fill="#c2cacd" stroke="${O}" stroke-width="1.500"/>` + `<g opacity=".55">${tx(256, 150, '41TE', 30, '#59656a')}</g>`
    : P('M98 58L152 92V292L98 322Z') + vf(106, 90, 40, 204, 3) + box(96, 54, 9, 272, 3) + P('M150 92H296L312 106V280L296 300H150Z') + vf(160, 100, 130, 150, 8) + (nag(c) ? P('M310 122L336 142V236L310 260Z') : P('M302 96H336V318H314L302 300Z') + L('M313 104v196M325 104v206', O, 1.3, .35)) + `<g opacity=".55">${tx(226, 178, nag(c) ? (c.id === 'c300' ? 'W5A580' : '722.6') : rfe(c) ? '545RFE' : '42RLE', 28, '#59656a')}</g>`)
    + box(108, 104, 30, 17, 3, '#1f2427') + L('M112 118v-11M118 118v-11M124 118v-11M130 118v-11', '#8d979b', 2.6, .8) + (offen(j) ? loch(c) : '');
  /** Ein Anriss an der Mitnehmerscheibe ist zu sehen, sobald das Getriebe weg ist */
  const riss = (j) => !!j && !j.neu['automatik.flex'] && Spiel.probleme(j).some((v) => (FEHLER[v.fehler].auto || {}).riss);
  const flansch = (c) => (quer(c) ? [196, 196] : [336, 189]);
  const antrieb = (c) => { const [x, y] = flansch(c); return quer(c) ? box(-6, y + 34, 112, 11, 4, 'url(#mStahl)') + P(`M96 ${y + 26}l24 -4v34l-24 -4z`, DUNKEL) + box(x - 6, y - 17, 24, 34, 6, '#4b5558') + P(`M${x + 18} ${y - 15}l30 8v14l-30 8z`, DUNKEL) + vf(x + 20, y - 10, 24, 20, 4) + box(x + 47, y - 7, 140, 14, 4, 'url(#mStahl)') : box(x, y - 19, 7, 38, 3, 'url(#mStahl)') + box(x + 7, y - 15, 9, 30, 4, DUNKEL) + box(x + 16, y - 11, 40, 22, 4, 'url(#mGuss)'); };
  const traeger = (c) => (quer(c) ? P('M322 94l14 -18h20v32l-20 12h-14z', '#59646a') + disc(346, 78, 17, 'url(#mGuss)') + disc(346, 78, 11, DUNKEL) + disc(346, 78, 4.5, 'url(#mStahl)') : P('M300 306h50l8 14h-66z', '#59646a') + box(306, 320, 38, 14, 4, DUNKEL) + box(236, 334, 130, 14, 4, '#4b5558'));
  const lupenbild = (c, j) => `<circle cx="${LUPE[0]}" cy="${LUPE[1]}" r="${LUPE[2]}" fill="#aab4b8" stroke="${O}" stroke-width="2.500"/>` + vf(LUPE[0] - 48, LUPE[1] - 44, 96, 34, 7) + (offen(j) ? inLupe(c, j, loch(c)) : '') + tx(LUPE[0] - 2, LUPE[1] + 92, 'Getriebe von unten', 15, '#e3e7dc');
  const magnetquer = (j) => { const [x, y, m] = kasten(j); return `<g transform="translate(${x} ${y}) scale(${m})">${box(0, 0, 88, 46, 6, DUNKEL) + [0, 1, 2, 3].map((i) => disc(14 + i * 20, 15, 7, '#8f999d')).join('')}</g>` + (drin(j) ? hose(`M${x + 12} ${y + 4}Q${x - 40} ${y - 30} 84 26`, 4, '#1f2426') : ''); };

  S.automatik = {
    name: 'Automatikgetriebe', lift: 1, wenn: auto,
    bg: (c, j) => grund('#59625f') + P('M-10 62H84Q96 62 96 74V300L82 318H-10Z', Motorbau.B(c).guss ? 'url(#mGuss)' : 'url(#mAlu)') + P('M-10 318H78L70 352H-10Z') + L('M-10 96H96M-10 284H96', O, 1.3, .35) + (drin(j) ? '' : disc(110, 190, 20, '#33393c') + lupenbild(c, j)) + (laengs(c) && !ist(j, Strang.anschluss(c)) ? antrieb(c) : ''),
    teile: [
      { id: 'flex', name: 'Mitnehmerscheibe', d: (c, j) => (drin(j) ? '' : gear(124, 190, 86, 60, 'url(#mStahl)', .2) + rays(124, 190, 6, () => '<ellipse cy="-43" rx="10" ry="7.500" fill="#59625f" stroke="#23282b" stroke-width="1.400"/>') + rays(124, 190, 4, () => '<circle cy="-66" r="4.500" fill="#23282b"/>') + disc(124, 190, 31, '#aeb7ba') + (riss(j) ? L('M151 163L158 172L172 168L180 181', '#14181a', 3) : '')), need: ['automatik.ausbau'], bolts: circle(124, 190, 22, 6), nm: 75, kreuz: 1, min: 25, preis: 118, fit: 'code', hinweis: 'Dünnes Blech statt Schwungrad: Es verbindet Kurbelwelle und Wandler und trägt den Zahnkranz für den Anlasser.' },
      { id: 'ausbau', name: 'Automatikgetriebe', d: aussen, need: ['automatik.welle', 'strang.welle', 'strang.vwelle', 'strang.vgest', 'automatik.glager', 'automatik.leitung', 'automatik.stecker'], bolts: [[100.5, 72], [100.5, 140], [100.5, 240], [100.5, 308]], nm: (c) => (nag(c) ? 39 : rfe(c) ? 68 : 95), min: 170, preis: 1680, fit: 'fin', tool: 'getr', gruppen: ['atrieb', 'trommel'], ohneOel: 'atf', hinweis: 'Ausgebaut kommt es auf die Werkbank. Dort lässt es sich zerlegen, bis zur letzten Lamelle.' },
      { id: 'sensor', name: 'Eingangsdrehzahlsensor', wenn: ultra, d: (c, j) => { const [x, y, m] = fuehler(c, j); return `<g transform="translate(${x} ${y}) scale(${m})">${box(0, 0, 18, 46, 4, DUNKEL)}</g>` + (drin(j) ? hose(`M${x + 9} ${y + 2}Q${x} ${y - 22} 84 34`, 3.5, '#1f2426') : ''); }, bolts: (c, j) => { const [x, y, m] = fuehler(c, j); return [[x + 9 * m, y + 36 * m]]; }, nm: 27, min: 15, preis: 26, fit: 'fin' },
      { id: 'trs', name: 'Fahrstufensensor', wenn: (c) => ultra(c) && !rfe(c), d: (c, j) => (offen(j) ? inLupe(c, j, box(130, 230, 26, 42, 4, '#4a3f2a') + disc(143, 243, 6, '#c9a24a') + L('M137 262h12', '#c9a24a', 2)) : ''), need: ['automatik.wanne'], bolts: (c, j) => punkte(c, j, [[143, 264]]), nm: 5, min: 20, preis: 74, fit: 'fin', hinweis: 'Er meldet dem Steuergerät, wo der Wählhebel steht, und gibt den Anlasser frei.' },
      { id: 'schieber', name: 'Schieberkasten', d: (c, j) => { if (!offen(j)) return ''; const w = R(c) - 172; return inLupe(c, j, box(160, 232, w, 44, 5, 'url(#mAlu)') + Array.from({ length: Math.floor(w / 32) }, (_, i) => box(168 + i * 32, 240, 22, 9, 3, '#6b7478')).join('') + L(`M168 260h${w - 16}M168 267h${w - 40}`, O, 1.3, .4)); }, need: (c) => ['automatik.filter', 'automatik.platte', ...(quer(c) ? [] : ['automatik.magnet'])], bolts: (c, j) => punkte(c, j, [[166, 268], [(160 + R(c) - 12) / 2, 268], [R(c) - 20, 268]]), nm: (c) => (nag(c) ? 8 : 12), min: 40, preis: 240, fit: 'fin', hinweis: 'Ein Labyrinth aus Kanälen, Federn und Schiebern. Es verteilt den Öldruck auf die Kupplungen.' },
      { id: 'platte', name: 'Leiterplatte mit Drehzahlsensoren', wenn: nag, d: (c, j) => (offen(j) ? inLupe(c, j, P(`M150 236H${R(c) - 8}V280H196L186 292H150Z`, '#22282a') + Array.from({ length: 6 }, (_, i) => disc(166 + i * 20, 250, 7, i % 2 ? '#59646a' : '#8f999d')).join('') + L(`M158 268H${R(c) - 18}M158 274H${R(c) - 30}`, '#c9a24a', 1.6, .8)) : ''), need: ['automatik.filter', 'automatik.stecker'], bolts: (c, j) => punkte(c, j, [[160, 284], [R(c) - 16, 272]]), nm: 8, min: 45, preis: 189, fit: 'fin' },
      { id: 'magnet', name: 'Magnetventilblock', nenn: (c) => (rfe(c) ? 'Magnetventilblock mit Fahrstufensensor' : 'Magnetventilblock'), wenn: ultra, d: (c, j) => (quer(c) ? magnetquer(j) : offen(j) ? inLupe(c, j, box(R(c) - 58, 232, 48, 36, 5, DUNKEL) + (rfe(c) ? [0, 1, 2, 3, 4, 5, 6].map((i) => disc(R(c) - 52 + (i % 4) * 12 + (i > 3 ? 6 : 0), 242 + (i > 3 ? 14 : 0), 4.6, '#8f999d', 1)) : [0, 1, 2, 3].map((i) => disc(R(c) - 49 + (i % 2) * 20 + (i > 1 ? 9 : 0), 243 + (i > 1 ? 14 : 0), 5.5, '#8f999d'))).join('')) : ''), need: (c) => (quer(c) ? [] : ['automatik.filter']), bolts: (c, j) => { if (!quer(c)) return punkte(c, j, [[R(c) - 52, 262], [R(c) - 16, 262]]); const [x, y, m] = kasten(j); return [10, 44, 78].map((d) => [x + d * m, y + 36 * m]); }, nm: 12, min: 45, preis: 138, fit: 'fin' },
      { id: 'filter', name: 'ATF-Filter', d: (c, j) => (offen(j) ? inLupe(c, j, box(170, 268, R(c) - 200, 34, 8, '#e2e2d8') + vf(180, 272, R(c) - 220, 26, 9) + disc(184, 285, 7, '#59646a')) : ''), need: ['automatik.wanne'], min: 12, preis: 46, fit: 'fin', klein: 1, hinweis: 'Die Pumpe saugt alles Öl durch ihn. Am Hals dichtet ein O-Ring.' },
      { id: 'filter2', name: 'Rücklauffilter mit Rückschlagventil', wenn: rfe, d: (c, j) => (offen(j) ? inLupe(c, j, disc(146, 262, 15, '#e2e2d8') + ring(146, 262, 9.5, 1.6, '#8d979b') + disc(146, 262, 4, '#59646a', 1)) : ''), need: ['automatik.wanne'], min: 8, preis: 21, fit: 'fin', klein: 1, hinweis: 'Durch ihn kommt das Öl vom Kühler zurück. Sein kleines Ventil lässt es nur in eine Richtung.' },
      { id: 'wanne', name: 'ATF-Wanne', d: (c, j) => inLupe(c, j, P(`M120 266H${R(c) + 6}V306L${R(c) - 10} 326H136L120 306Z`, 'url(#mStahl)') + L(`M138 288H${R(c) - 12}M144 300H${R(c) - 18}`, O, 1.2, .35)), bolts: (c, j) => { const r = R(c); return punkte(c, j, [[130, 274], [(120 + r) / 2, 274], [r - 4, 274], [150, 318], [r - 24, 318]]); }, nm: (c) => (nag(c) ? 8 : rfe(c) ? 12 : 19), min: 25, preis: 0, nass: 'atf' },
      { id: 'stecker', name: 'Steckerhülse am Getriebe', wenn: nag, d: (c, j) => (drin(j) || ist(j, 'automatik.stecker') ? disc(196, 128, 21, '#3a4246') + disc(196, 128, 16, '#c9b98a') + ring(196, 128, 12.5, 1.6, '#a5522f') + disc(196, 128, 9.5, '#23282b') + rays(196, 128, 8, () => '<circle cy="-6" r="1.300" fill="#d9b23c"/>') : ''), bolts: [[212, 143]], nm: 2.5, min: 12, preis: 19, fit: 'fin', lager: 1, hinweis: 'Hier gehen alle Leitungen vom Steuergerät ins Öl. Zwei kleine O-Ringe halten dicht.' },
      { id: 'seil', name: 'Wählhebelseil', bleibt: 1, d: (c, j) => (drin(j) ? hose(`M212 84Q214 40 ${quer(c) ? 206 : 236} -8`, 5, '#1f2426') + box(196, 82, 34, 11, 5, '#59646a') + disc(202, 87.5, 6, '#c9a24a') : hose(`M212 60Q214 30 ${quer(c) ? 206 : 236} -8`, 5, '#1f2426') + box(204, 54, 16, 14, 4, '#59646a')), tun: { id: 'seil', label: 'Seil neu einstellen', min: 12, wenn: (c, j) => drin(j), danach: 'In P und N springt er an, in allen anderen Stufen nicht. Genau so muss es sein.' } },
      { id: 'glager', name: 'Getriebelager', d: traeger, bolts: (c) => (quer(c) ? [[330, 104], [332, 90]] : [[246, 341], [356, 341]]), nm: 60, min: 20, preis: 62, fit: 'fin', hinweis: 'Es trägt das Getriebe mit. Vorher das Getriebe abstützen.' },
      { id: 'welle', name: 'Antriebswellen', wenn: quer, d: antrieb, need: ['rad.rad'], bolts: (c) => { const [x, y] = flansch(c); return [[x + 6, y - 10], [x + 6, y + 10]]; }, nm: 70, min: 30, preis: 145, fit: 'fin' },
      { id: 'leitung', name: 'Leitungen zum Ölkühler', d: () => [0, 11].map((d) => hose(`M${110 + d} ${262 - d * .4}Q${96 + d} ${312 + d} ${56 + d} ${340 + d}T-8 ${372 + d}`, 5, '#8d979b')).join('') + box(103, 248, 26, 15, 3, '#c9a24a'), bolts: [[109, 255], [122, 255]], nm: 20, min: 20, preis: 58, fit: 'fin', nass: 'atf', saft: ['ATF auffangen', 'Aus den Leitungen und dem Wandler kommen gut zwei Liter.'] },
      { id: 'kabel', name: 'Kabelsatz zum Steuergerät', bleibt: 1, wenn: nag, d: (c, j) => hose(drin(j) ? 'M196 106Q190 40 84 34' : 'M150 60Q130 40 84 34', 7, '#1f2426') + (drin(j) ? box(184, 98, 24, 14, 4, '#3a4246') : box(144, 54, 20, 16, 4, '#3a4246')), tun: { id: 'reinigen', label: 'Öl aus Kabelsatz und Stecker waschen', min: 30, stoff: 'reiniger', immer: 1, danach: 'Stifte und Leitungen sind wieder trocken.' } },
      { id: 'steuer', name: 'Getriebesteuergerät', bleibt: 1, d: () => box(6, 10, 80, 44, 5, 'url(#mAlu)') + vf(14, 16, 64, 20, 9) + box(70, 22, 16, 20, 3, DUNKEL) + tx(42, 49, 'TCM', 14, '#33403a'), tun: { id: 'lernen', label: 'Schaltungen neu anlernen', min: 20, tool: 'obd2', immer: 1, muss: 'laufen', wenn: ultra, danach: 'Alle Kupplungen sind neu eingelernt.' } },
    ],
  };
  window.Automat = { auto, nag, rfe, ultra, art, quer, laengs, notgang, endspiel, PAKET, GANG, zahl, spiel, gang, stufen, direkt, halten, wo, pakete, reihe, ACHSE, paket, lamelle, stapel, quader, planeten, trommelbild, wandlerbild, pumpenbild, flansch, R, DIFF, LUPE, TR, LAGE, PLATZ, kasten, fuehler, inLupe, punkte, drin };
})();
