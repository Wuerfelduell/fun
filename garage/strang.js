/* Antriebsstrang: alles zwischen Getriebe und Hinterrädern, von unten gesehen. Vorn ist oben, die Fahrerseite rechts im Bild.
   WELLE sagt je Auto, wie es dort gebaut ist. Autos ohne Eintrag haben keinen (Frontantrieb, Motor im Heck).
     vorn, hinten  womit die Kardanwelle dort hängt: scheibe = Gelenkscheibe aus Gummi, flansch = Kreuzgelenk am Flansch, steck = Kreuzgelenk mit Steckverzahnung,
                   gleich = Gleichlaufgelenk, joch = Kreuzgelenk, das mit Bügeln direkt im Joch vom Ritzel sitzt
     mitte         zweiteilige Welle mit Mittellager
     tausch        die Kreuzgelenke halten mit Sicherungsringen und lassen sich einzeln erneuern, sonst sind sie verstemmt
     dick, rohr    Halbmesser im Bild und Oberfläche: Lack, Stahl, Alu oder Kohle (Kohlefaser)
     achse         einzel = Differential am Achsträger mit Gelenkwellen, starr = Achsrohr mit Steckachsen
     geh           Gehäuse vom Differential: guss oder alu
     nm            Schrauben der Kardanwelle, stopfen = Schrauben am Differential, liter = Achsöl
     deckel        Achsdeckel, hinter dem das Öl herauskommt. Eine Ablassschraube gibt es dort nicht. Die Steckachsen halten innen mit Klammern.
     nurein        nur eine Einfüllschraube, das alte Öl wird abgesaugt
     luft          erlaubtes Spiel zwischen Kegel- und Tellerrad in mm
     sperre        Sperrdifferential mit Lamellen, braucht einen Zusatz im Öl
     vtg           Verteilergetriebe für zuschaltbaren Allrad: hebel = mit Schalthebel und Gestänge, taste = mit Tasten und Stellmotor
     visko         ständiger Allrad: Mitteldifferential mit Viskokupplung hinten im Getriebe
   Was davon nachgelesen ist und was aus der Erinnerung kommt, steht in der README. */
(() => {
  const { box, disc, ring, P, L, rays, vf, fins, hose, circle, grund } = Zeichne, { lauf, rund, tx } = Getriebe, O = '#23282b', DUNKEL = '#2a2f32', NACHT = '#1d2326', GUSS = 'url(#mGuss)', ALU = 'url(#mAlu)', S = SCENES;
  const WELLE = {
    e46: { vorn: 'scheibe', hinten: 'gleich', mitte: 1, dick: 13, rohr: 'Lack', achse: 'einzel', geh: 'guss', nm: 64, stopfen: 65, liter: 1.1 },
    e90: { vorn: 'scheibe', hinten: 'gleich', mitte: 1, dick: 13, rohr: 'Lack', achse: 'einzel', geh: 'alu', nm: 60, stopfen: 60, liter: 1, nurein: 1 },
    w204: { vorn: 'scheibe', hinten: 'scheibe', mitte: 1, dick: 13, rohr: 'Lack', achse: 'einzel', geh: 'guss', nm: 68, stopfen: 50, liter: .7 },
    s211: { vorn: 'scheibe', hinten: 'scheibe', mitte: 1, dick: 13, rohr: 'Lack', achse: 'einzel', geh: 'guss', nm: 68, stopfen: 50, liter: 1.1 },
    w124: { vorn: 'scheibe', hinten: 'scheibe', mitte: 1, dick: 12, rohr: 'Lack', achse: 'einzel', geh: 'guss', nm: 45, stopfen: 50, liter: .7 },
    c300: { vorn: 'scheibe', hinten: 'scheibe', mitte: 1, dick: 14, rohr: 'Stahl', achse: 'einzel', geh: 'guss', nm: 65, stopfen: 60, liter: 1.4 },
    mustang: { vorn: 'flansch', hinten: 'flansch', mitte: 1, dick: 14, rohr: 'Stahl', achse: 'starr', geh: 'guss', nm: 103, stopfen: 30, liter: 1.7, deckel: 1, sperre: 1, luft: [.2, .4] },
    mx5: { vorn: 'steck', hinten: 'flansch', dick: 11, rohr: 'Lack', achse: 'einzel', geh: 'alu', nm: 30, stopfen: 45, liter: .65 },
    rx8: { vorn: 'steck', hinten: 'flansch', dick: 13, rohr: 'Kohle', achse: 'einzel', geh: 'guss', nm: 52, stopfen: 47, liter: 1.3 },
    wrangler: { vorn: 'steck', hinten: 'joch', tausch: 1, dick: 11, rohr: 'Stahl', achse: 'starr', geh: 'guss', nm: 19, stopfen: 41, liter: 1.7, deckel: 1, vtg: 'hebel', luft: [.12, .2] },
    jimny: { vorn: 'flansch', hinten: 'flansch', tausch: 1, dick: 9, rohr: 'Lack', achse: 'starr', geh: 'guss', nm: 50, stopfen: 50, liter: 1.3, vtg: 'taste' },
    ram: { vorn: 'steck', hinten: 'joch', tausch: 1, dick: 17, rohr: 'Alu', achse: 'starr', geh: 'guss', nm: 29, stopfen: 41, liter: 2.2, deckel: 1, sperre: 1, luft: [.12, .2] },
    forester: { vorn: 'steck', hinten: 'flansch', mitte: 1, dick: 12, rohr: 'Lack', achse: 'einzel', geh: 'guss', nm: 31, stopfen: 49, liter: .8, visko: 1 },
  };
  const f1 = (x) => (Math.round(x * 10) / 10).toString(), ist = (j, k) => !!j && j.raus.includes(k), W = (c) => WELLE[c.id] || {}, gibt = (...k) => (c) => k.every((x) => W(c)[x]);
  const starr = (c) => W(c).achse === 'starr', vtg = gibt('vtg'), hebel = (c) => W(c).vtg === 'hebel', taste = (c) => W(c).vtg === 'taste', visko = gibt('visko'), deckel = gibt('deckel');
  /* Stehende Rohre brauchen einen Verlauf von links nach rechts */
  const quer = (id, f) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${f.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  window.DEFS = window.DEFS.replace('</defs>', `${quer('hStahl', [[0, '#4b565c'], [.14, '#a4b0b5'], [.34, '#f1f5f6'], [.6, '#b0bbc0'], [.87, '#6d787f'], [1, '#414b50']])}${quer('hLack', [[0, '#14191b'], [.18, '#4b565b'], [.36, '#9aa6ab'], [.52, '#566268'], [.86, '#252c2f'], [1, '#14191b']])}${quer('hAlu', [[0, '#7b868b'], [.16, '#c9d1d4'], [.36, '#fbfcfc'], [.62, '#d3dadd'], [.88, '#98a3a7'], [1, '#6d787d']])}<pattern id="hKohle" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0H6V6H0Z" fill="#1d2224"/><path d="M0 0H3V3H0ZM3 3H6V6H3Z" fill="#39424a"/><path d="M0 .8H3M3 3.800H6" stroke="#6b767c" stroke-width=".6"/></pattern></defs>`);

  // ---------- Stücke von der Seite: x Mitte, von y bis z, r Halbmesser ----------
  const M = 180, H = 322; // Mitte vom Auto, Hinterachse
  const VX = 228; // Kardanwelle zur Vorderachse, auf der Fahrerseite
  const rohr = (x, y, z, r, f = 'url(#hStahl)', rx = 2) => `<rect x="${f1(x - r)}" y="${f1(y)}" width="${f1(2 * r)}" height="${f1(z - y)}" rx="${rx}" fill="${f}" stroke="${O}" stroke-width="1.500"/>`;
  const hals = (x, y, r, z, s, f) => P(`M${f1(x - r)} ${f1(y)}H${f1(x + r)}L${f1(x + s)} ${f1(z)}H${f1(x - s)}Z`, f, 1.5);
  const platte = (x, y, b = 40, h = 6) => box(x - b / 2, y, b, h, 1.5, 'url(#hStahl)');
  const kopf = (x, y, r = 3.4) => disc(x, y, r, '#c5ccd0', 1.1);
  /** Kreuzgelenk. Oben eine Gabel von der Seite, unten eine mit dem Auge zum Betrachter. ringe = Sicherungsringe, sonst verstemmt */
  const gabel = 'M-8 -19H8L17 -8V6H10V-3Q0 -12 -10 -3V6H-17V-8Z', auge = 'M-8 19H8L10 8V-4Q0 -12 -10 -4V8Z';
  const kappe = (ringe) => disc(0, 0, 6.2, '#c5ccd0', 1.3) + (ringe ? ring(0, 0, 4.1, 1.2, O) + L('M2.600 -3.200l2 -2', O, 1.6) : rays(0, 0, 4, () => '<path d="M0 -6.200v2.600" stroke="#23282b" stroke-width="1.500"/>'));
  const gelenk = (x, y, k, ringe, f = 'url(#hLack)') => `<g transform="translate(${x} ${y}) scale(${k})">${box(-15, -4, 30, 8, 2, '#8d979b')}${P(gabel, f)}${[-20, 14].map((a) => box(a, -5, 6, 10, 1.5, '#c5ccd0')).join('')}${P(auge, f)}${kappe(ringe)}</g>`;
  /** Dasselbe Gelenk im Joch vom Ritzel: Die Kappen liegen links und rechts in Mulden, das Auge gehört zur Welle */
  const jochgelenk = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})">${box(-15, -4, 30, 8, 2, '#8d979b')}${[-20, 13].map((a) => box(a, -5, 7, 10, 1.5, '#c5ccd0')).join('')}<g transform="scale(1 -1)">${P(auge, f)}</g>${kappe(1)}</g>`;
  const joch = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k}) scale(1 -1)">${P('M-8 -19H8L18 -8V7H9V-3Q0 -12 -9 -3V7H-18V-8Z', 'url(#hStahl)')}</g>`;
  /** Gelenkscheibe von der Kante: Gummi mit Cordfäden, darin Metallbuchsen. Die Pfeile auf dem Umfang zeigen zu den Flanscharmen. */
  const gummi = (y, riss) => P(`M${M - 26} ${y}Q${M - 31} ${y + 7} ${M - 26} ${y + 14}H${M + 26}Q${M + 31} ${y + 7} ${M + 26} ${y}Z`, NACHT) + L(`M${M - 27} ${y + 4.5}H${M + 27}M${M - 27} ${y + 9.5}H${M + 27}`, '#56636a', 1.1, .7) + [-18, 0, 18].map((d) => box(M + d - 4.5, y - .5, 9, 15, 1.5, '#aab4b8')).join('')
    + [-9, 9].map((d) => P(`M${M + d - 3} ${y + 10}h6l-3 -6z`, '#e3e7dc', .6)).join('') + (riss ? L(`M${M - 13} ${y}l3 5l-3 4l4 5M${M + 5} ${y + 14}l-1 -5l4 -4l-1 -5`, '#d9c79a', 2) : '');
  const topf = (y) => P(`M${M - 9} ${y - 13}H${M + 9}L${M + 17} ${y}H${M - 17}Z`, NACHT) + L(`M${M - 11} ${y - 9}H${M + 11}M${M - 14} ${y - 4}H${M + 14}`, '#56636a', 1.2) + rohr(M, y, y + 18, 20, 'url(#hLack)', 3) + [-13, 0, 13].map((d) => kopf(M + d, y + 11, 2.9)).join('');

  // ---------- Lage im Bild ----------
  /** a = hier endet das Getriebe oder das Verteilergetriebe, e = Flansch am Differential, m = Mittellager */
  const ORT = (c) => (vtg(c) ? { a: 180, e: 284 } : { a: 54, m: W(c).mitte ? 156 : 0, e: 284 }), mass = (c) => (vtg(c) ? .86 : 1), farbe = (c) => `url(#h${W(c).rohr})`;
  const RX = (c) => (vtg(c) ? 304 : 316); // innere Kante vom Hinterrad
  /** Wo die Schrauben der Kardanwelle sitzen */
  function schrauben(c) {
    const { a, e, m } = ORT(c), w = W(c), an = (art, y) => (/scheibe|gleich/.test(art) ? [-18, 0, 18] : art === 'flansch' ? [-14, 14] : art === 'joch' ? [-16, 16] : []).map((d) => [M + d, y]);
    return [...an(w.vorn, w.vorn === 'scheibe' ? a + 17 : a + 3), ...(w.mitte ? [[M - 47, m], [M + 47, m]] : []), ...an(w.hinten, w.hinten === 'scheibe' ? e - 17 : w.hinten === 'gleich' ? e - 6 : w.hinten === 'joch' ? e - 9 : e - 3)];
  }
  const delle = (c, r, y) => P(`M${M + r + .8} ${y - 11}Q${M - 2} ${y - 2} ${M + r + .8} ${y + 11}Z`, tunnel(c), 1.2) + L(`M${M + r - 5} ${y - 9}Q${M + r - 9} ${y - 1} ${M + r - 6} ${y + 9}`, '#e9eeef', 1.4, .7);
  function welle(c, j) {
    const { a, e, m } = ORT(c), w = W(c), k = mass(c), f = farbe(c), r = w.dick, t = !!w.tausch;
    const oben = { scheibe: [28, () => platte(M, a + 14, 48) + hals(M, a + 20, 17, a + 29, r, f)], flansch: [6 + 36 * k, () => platte(M, a) + gelenk(M, a + 6 + 18 * k, k, t, f)], steck: [6 + 36 * k, () => rohr(M, a - 12, a + 8, 10) + gelenk(M, a + 6 + 18 * k, k, t, f)] }[w.vorn];
    const unten = { scheibe: [28, () => platte(M, e - 20, 48) + hals(M, e - 29, r, e - 20, 17, f)], gleich: [28, () => topf(e - 18)], flansch: [6 + 36 * k, () => platte(M, e - 6) + gelenk(M, e - 6 - 18 * k, k, t, f)], joch: [8 + 18 * k, () => jochgelenk(M, e - 8, k, f)] }[w.hinten];
    const o = a + oben[0], u = e - unten[0], glanz = (y, z) => L(`M${f1(M - r * .36)} ${y + 5}V${z - 5}`, '#fff', 2, .35), naht = (y, z) => L(`M${M - r + 1} ${y + 4}h${2 * r - 2}M${M - r + 1} ${z - 4}h${2 * r - 2}`, '#8d979b', 1.6, .8);
    const lang = (y, z, extra = '') => rohr(M, y, z, r, f) + glanz(y, z) + (z - y > 26 ? naht(y, z) : '') + (y > m && sieht(j, 'welle') ? delle(c, r, (y + z) / 2 + 12) : '') + extra, gewicht = (y) => box(M - 6, y, 12, 9, 1, '#c5ccd0');
    return (m ? lang(o, m - 12) + hals(M, m - 12, r, m - 6, 8, f) + rohr(M, m - 6, m + 12, 8) + gelenk(M, m + 29, 1, t, f) + lang(m + 47, u, u - m > 80 ? gewicht(m + 58) : '') : lang(o, u, u - o > 60 ? gewicht(o + 14) : '')) + oben[1]() + unten[1]();
  }
  /** Mittellager: Kugellager in einem Ring aus Gummi, außen ein Blechbügel, der am Tunnel hängt */
  const mittellager = (c, riss) => { const y = ORT(c).m; return P(`M${M - 58} ${y - 7}H${M - 28}V${y - 13}H${M + 28}V${y - 7}H${M + 58}V${y + 7}H${M + 28}V${y + 13}H${M - 28}V${y + 7}H${M - 58}Z`, '#8d979b') + box(M - 25, y - 10, 50, 20, 4, NACHT) + L(`M${M - 21} ${y - 5}H${M - 13}M${M - 21} ${y}H${M - 13}M${M - 21} ${y + 5}H${M - 13}M${M + 13} ${y - 5}H${M + 21}M${M + 13} ${y}H${M + 21}M${M + 13} ${y + 5}H${M + 21}`, '#56636a', 1.2) + (riss ? L(`M${M - 20} ${y - 9}l4 6l-3 5l4 7M${M + 19} ${y - 9}l-4 7l3 4l-4 7`, '#d9c79a', 2) : '') + box(M - 11, y - 12, 22, 24, 2, 'url(#hStahl)') + L(`M${M - 9} ${y - 5}h18M${M - 9} ${y + 5}h18`, O, 1.2, .5); };

  // ---------- Was fest am Auto ist ----------
  const reifen = (x, y, h) => box(x, y - h / 2, 38, h, 9, '#333c40') + [.2, .4, .6, .8].map((q) => L(`M${f1(x + 38 * q)} ${y - h / 2 + 5}V${y + h / 2 - 5}`, '#15191b', 2.4)).join('') + Array.from({ length: 9 }, (_, i) => L(`M${x + 1.5} ${f1(y - h / 2 + 9 + i * (h - 18) / 8)}h5M${x + 31.5} ${f1(y - h / 2 + 9 + i * (h - 18) / 8)}h5`, '#15191b', 1.6)).join('');
  /** Bremse und Nabe an einem Hinterrad, x = innere Kante vom Rad, rechte Seite */
  const bremse = (c) => { const x = RX(c), t = Achsen.HD(c).trommel; return (t ? box(x - 8, H - 30, 14, 60, 4, GUSS) + L(`M${x - 4} ${H - 24}v48`, '#fff', 1.4, .2) : box(x - 5, H - 34, 8, 68, 2, '#aab4b8') + box(x - 9, H + 6, 16, 26, 4, '#69757b')) + (starr(c) ? '' : P(`M${x - 18} ${H - 20}H${x - 8}V${H + 20}H${x - 18}L${x - 22} ${H + 12}V${H - 12}Z`, GUSS)); };
  const spiegel = (s) => `<g transform="translate(360 0) scale(-1 1)">${s}</g>`, arm = (x, y, X, Y, w = 7) => L(`M${x} ${y}L${X} ${Y}`, O, w + 3) + L(`M${x} ${y}L${X} ${Y}`, '#59656a', w) + disc(x, y, 5.5, '#3a4347', 1.3) + disc(X, Y, 5, '#3a4347', 1.3);
  /** Achsträger mit Lenkern */
  const traeger = (c) => `<path fill-rule="evenodd" d="M98 284Q98 274 108 274H252Q262 274 262 284V372Q262 382 252 382H108Q98 382 98 372ZM120 296V360H240V296Z" fill="#434f54" stroke="${O}" stroke-width="1.600"/>` + L('M106 280H254M106 376H254', '#fff', 1.6, .14) + [[106, 282], [254, 282], [106, 374], [254, 374]].map(([x, y]) => disc(x, y, 7, NACHT) + disc(x, y, 3, '#8d979b', 1)).join('');
  const lenker = (c) => { const x = RX(c) - 14; return arm(250, 300, x, H - 14) + arm(250, 356, x, H + 15) + (Achsen.HD(c).zwei ? arm(x + 4, H - 24, x - 12, 212, 8) : ''); };
  const rohrachse = (c) => { const x = RX(c); return lauf(360 - x + 4, H, 2 * x - 368, 11, 'url(#gStahl)') + [x - 8, 360 - x + 2].map((a) => box(a - (a > M ? 4 : 0), H - 15, 8, 30, 2, GUSS)).join(''); };
  /** Aufgeschnittenes Achsrohr rechts: Darin liegt die Steckachse. */
  const fenster = (c) => P(`M224 ${H - 8}Q229 ${H - 3} 225 ${H + 1}T224 ${H + 8}H${RX(c) - 24}Q${RX(c) - 29} ${H + 3} ${RX(c) - 24} ${H - 1}T${RX(c) - 24} ${H - 8}Z`, NACHT, 1.2);
  /** Dichtring zwischen Flansch und Gehäuse. Mit Achsdeckel sitzt er etwas höher, sonst verschwindet er im Bild dahinter. */
  const dichtring = (c) => { const y = ORT(c).e + (deckel(c) ? 7 : 10); return rohr(M, y - 3.5, y + 3.5, 14, NACHT) + L(`M${M - 11} ${y}h22`, '#8d979b', 1.4, .8); };
  const metall = (c) => (W(c).geh === 'alu' ? ALU : GUSS);
  const nase = (c) => P(`M${M - 13} ${H - 32}H${M + 13}L${M + 22} ${H - 18}H${M - 22}Z`, metall(c));
  /** Mitte der Starrachse. Offen sieht man in das Gehäuse hinein. */
  const kugel = (c, j) => (W(c).hinten === 'joch' ? '' : platte(M, ORT(c).e, 36) + rohr(M, ORT(c).e + 6, ORT(c).e + 14, 9)) + nase(c) + disc(M, H + 6, 40, metall(c)) + (deckel(c) ? disc(M, H + 7, 33, NACHT) : ist(j, 'strang.diff') ? disc(M, H + 2, 27, NACHT) : '');
  /** Getriebe von unten. Bei den Autos mit Verteilergetriebe reicht es bis dorthin. */
  const getriebe = (c) => {
    const { a } = ORT(c), auto = !!c.automatik, w = W(c);
    if (visko(c)) return P('M138 -10H222V4H138Z', ALU) + rohr(M, 0, 46, 6) + L('M150 0V-10M170 0V-10M190 0V-10M210 0V-10', O, 1.2, .35);
    const ende = hebel(c) ? 122 : taste(c) ? 74 : a, unten = auto ? P(`M${M - 34} -10H${M + 34}V${ende - 44}L${M + 26} ${ende - 34}H${M - 26}L${M - 34} ${ende - 44}Z`, ALU) + box(M - 27, -8, 54, ende - 44, 4, '#3f4a4f') + L(`M${M - 20} -4V${ende - 60}M${M} -4V${ende - 60}M${M + 20} -4V${ende - 60}`, '#6d787d', 1.6) : P(`M${M - 32} -10H${M + 32}V${ende - 46}L${M + 24} ${ende - 34}H${M - 24}L${M - 32} ${ende - 46}Z`, ALU) + vf(M - 26, -6, 52, ende - 46, 5);
    return unten + P(`M${M - 24} ${ende - 35}H${M + 24}L${M + 15} ${ende - 8}V${ende}H${M - 15}V${ende - 8}Z`, ALU) + L(`M${M - 12} ${ende - 32}L${M - 8} ${ende - 4}M${M + 12} ${ende - 32}L${M + 8} ${ende - 4}`, O, 1.2, .35) + (hebel(c) ? '' : w.vorn === 'steck' ? rohr(M, ende - 4, ende + 1, 13, DUNKEL) : rohr(M, ende - 5, ende, 8) + platte(M, ende - 6, w.vorn === 'scheibe' ? 48 : 38));
  };
  const los = (c, j) => ist(j, c.automatik ? 'automatik.ausbau' : 'kupplung.getriebe');
  /** Das ausgebaute Getriebe liegt auf der Werkbank, und mit ihm alles, was hinten an ihm hängt */
  const bank = (c) => { const h = hebel(c) ? 196 : taste(c) ? 76 : 66; return `<rect x="${M - 62}" y="-6" width="${hebel(c) ? 142 : 124}" height="${h + 6}" rx="4" fill="url(#gHolz)" stroke="${O}" stroke-width="1.600"/>` + L(`M${M - 58} ${h - 9}H${M + (hebel(c) ? 76 : 58)}`, '#8a6231', 1.4) + tx(M + (hebel(c) ? 52 : -40), h - 14, 'Werkbank', 12, '#6b4a22'); };
  const tunnel = (c) => (c.rahmen ? '#47504d' : '#434b49'), boden = (c) => grund('#59625f') + (c.rahmen ? `<rect x="78" y="-10" width="204" height="420" fill="${tunnel(c)}"/>` + [66, 278].map((x) => box(x, -12, 16, 424, 2, '#2b3337') + L(`M${x + 4} 0V400`, '#fff', 1.4, .12)).join('') + box(82, 236, 196, 12, 2, '#343d41')
    : `<path d="M124 -10H236V268H124Z" fill="${tunnel(c)}"/>` + L('M124 -6V268M236 -6V268', O, 2, .7) + L('M130 -6V268M230 -6V268', '#fff', 1.6, .1)) + [30, 330].map((x) => L(`M${x} 60V${H - 90}M${x + (x < M ? 34 : -34)} 60V${H - 90}`, O, 1.2, .25)).join('');
  /** Vorderachse beim zuschaltbaren Allrad, das Differential sitzt auf der Fahrerseite */
  const vorderachse = (c) => { const x = RX(c); return reifen(x, 12, 124) + reifen(360 - x - 38, 12, 124) + lauf(360 - x, 12, 2 * x - 360, 8, 'url(#gStahl)') + [x - 7, 360 - x - 1].map((a) => box(a, -6, 8, 36, 3, GUSS)).join('') + P(`M${VX - 12} 36H${VX + 12}L${VX + 20} 22H${VX - 20}Z`, GUSS) + disc(VX, 6, 27, GUSS) + rays(VX, 6, 10, () => disc(0, -22, 2, '#8d979b', .8)) + disc(VX, 6, 16, '#59656a', 1.2) + (hebel(c) ? '' : platte(VX, 35, 32, 5)); };

  // ---------- Teile hinten ----------
  /** Gelenkwelle rechts, mit zwei Manschetten. riss = die äußere ist offen */
  const gelenkwelle = (c, riss) => { const x = RX(c) - 22, balg = (a, v) => P(`M${a} ${H - 12}L${a + 17 * v} ${H - 6}V${H + 6}L${a} ${H + 12}Z`, NACHT) + [4, 9].map((d) => L(`M${a + d * v} ${H - 10 + d * .3}V${H + 10 - d * .3}`, '#56636a', 1.3)).join(''); return box(217, H - 15, 7, 30, 2, 'url(#gStahl)') + box(223, H - 13, 14, 26, 4, '#4b5558') + lauf(250, H, x - 262, 5) + balg(236, 1) + balg(x - 9, -1) + (riss ? L(`M${x - 20} ${H - 7}l4 6l-2 5l3 5`, '#d9c79a', 2.2) + disc(x - 18, H + 14, 3, '#3a2f1c', 0) : '') + box(x - 10, H - 13, 14, 26, 4, '#4b5558'); };
  const steckachse = (c) => { const x = RX(c); return lauf(225, H, x - 245, 5) + box(x - 21, H - 18, 7, 36, 2, 'url(#gStahl)') + [-12, 12].map((d) => kopf(x - 17.5, H + d, 2.6)).join(''); };
  /** Kegel- und Tellerrad im offenen Gehäuse der Starrachse: das Tellerrad von der Kante, das Ritzel kommt von vorn */
  const duenn = (x, y, w, h, f) => `<rect x="${M + x}" y="${H + y}" width="${w}" height="${h}" rx=".8" fill="${f}" stroke="${O}" stroke-width=".7"/>`;
  const kegel = (c) => rohr(M, H - 30, H - 16, 7) + P(`M${M - 7} ${H - 18}H${M + 7}L${M + 14} ${H - 5}H${M - 14}Z`, 'url(#hStahl)') + L([-9, -4.5, 0, 4.5, 9].map((d) => `M${f1(M + d * .6)} ${H - 17}L${f1(M + d * 1.2)} ${H - 6}`).join(''), O, 1.1, .6)
    + lauf(M - 28, H + 13, 9, 12, '#dfe6e8') + lauf(M + 19, H + 13, 9, 12, '#dfe6e8') + lauf(M - 20, H + 13, 30, 15, 'url(#gDunk)', 3) + (W(c).sperre ? duenn(-19, 2, 26, 22, NACHT) + duenn(-8, 5, 4, 16, '#aab4b8') : '') + lauf(M + 6, H + 13, 11, 26) + rund(M + 6, H + 13, 11, 26, 17, 3) + [-9, 0, 9].map((d) => disc(M + 2, H + 13 + d, 2, '#c9d1d4', .8)).join('');
  const einheit = (c) => { const e = ORT(c).e; return platte(M, e, W(c).hinten === 'flansch' ? 40 : 48) + rohr(M, e + 6, e + 14, 9) + P(`M${M - 14} ${e + 12}H${M + 14}L${M + 24} ${H - 14}Q${M + 34} ${H - 8} ${M + 34} ${H + 4}Q${M + 34} ${H + 22} ${M + 22} ${H + 28}H${M - 22}Q${M - 34} ${H + 22} ${M - 34} ${H + 4}Q${M - 34} ${H - 8} ${M - 24} ${H - 14}Z`, metall(c)) + L(`M${M - 8} ${e + 16}L${M - 14} ${H - 8}M${M + 8} ${e + 16}L${M + 14} ${H - 8}`, O, 1.3, .35) + [-35, 28].map((d) => box(M + d, H - 13, 7, 26, 2, '#6d787d')).join('')
    + P(`M${M - 26} ${H + 26}H${M + 26}Q${M + 30} ${H + 44} ${M + 16} ${H + 46}H${M - 16}Q${M - 30} ${H + 44} ${M - 26} ${H + 26}Z`, ALU) + vf(M - 20, H + 29, 40, 13, 5) + [[-22, 28], [22, 28], [0, 28]].map(([x, y]) => kopf(M + x, H + y, 2.4)).join(''); };
  /** Suzuki: Kegel- und Tellerrad hängen in einem Träger, der nach vorn herauskommt */
  const einsatz = (c) => nase(c) + platte(M, ORT(c).e, 36, 5) + disc(M, H + 2, 34, GUSS) + rays(M, H + 2, 8, () => kopf(0, -28, 2.6)) + disc(M, H + 2, 19, '#59656a', 1.2) + L(`M${M - 10} ${H - 8}L${M - 5} ${H + 12}M${M + 10} ${H - 8}L${M + 5} ${H + 12}`, O, 1.2, .4);
  const haube = (c) => disc(M, H + 7, 37, c.id === 'ram' ? 'url(#mStahl)' : '#3a4347') + rays(M, H + 7, 10, () => kopf(0, -32, 2.8)) + disc(M, H + 7, 25, c.id === 'ram' ? 'url(#mStahl)' : '#465157', 1.2) + L(`M${M - 15} ${H - 4}Q${M} ${H - 14} ${M + 15} ${H - 4}`, '#fff', 2.4, .3) + disc(M + 12, H + 14, 4.6, NACHT, 1);
  const dmitte = (c) => (starr(c) ? [M, H + 7] : [M, H + 4]);
  /** Ölspur unter einer undichten Stelle */
  const nass = (x, y, w, h) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#2b1f0e" opacity=".55"/><ellipse cx="${x - w * .2}" cy="${y - h * .25}" rx="${f1(w * .4)}" ry="${f1(h * .3)}" fill="#c98a1c" opacity=".35"/>`;

  // ---------- Verteilergetriebe und was dazugehört ----------
  const verteiler = (c) => P(`M148 126Q148 121 153 121H${VX + 14}Q${VX + 20} 121 ${VX + 20} 128V152Q${VX + 18} 166 ${VX - 2} 166H206L198 178H162L154 166Q148 164 148 158Z`, ALU) + disc(VX, 142, 17, 'url(#mAlu)') + ring(VX, 142, 11, 1.4, 'rgba(0,0,0,.3)') + fins(156, 128, 44, 34, 5) + [[154, 127], [206, 127], [154, 160], [214, 160]].map(([x, y]) => kopf(x, y, 2.8)).join('') + rohr(M, 176, 181, 12, DUNKEL) + (taste(c) ? platte(M, 116, 30, 5) + rohr(M, 119, 123, 7) + platte(M, 175, 36, 5) : '') + rohr(VX, 117, 122, 9, DUNKEL);
  const wellevorn = (c) => { const f = farbe(c), t = 1; return hebel(c) ? rohr(VX, 58, 82, 8, f) + joch(VX, 42, .72) + jochgelenk(VX, 42, .72, f) + gelenk(VX, 94, .68, t, f) + gelenk(VX, 107, .68, t, f) : platte(VX, 40, 32, 5) + gelenk(VX, 58, .72, t, f) + rohr(VX, 71, 87, 7, f) + gelenk(VX, 100, .72, t, f) + platte(VX, 113, 32, 5); };
  const zwischenwelle = () => platte(M, 74, 30, 5) + gelenk(M, 88, .6, 1, 'url(#hLack)') + gelenk(M, 104, .6, 1, 'url(#hLack)') + platte(M, 111, 30, 5);
  /** An den Tasten oder am Hebel sieht man, was eingelegt ist */
  const an = (j) => (!!j && !j.done.includes('c:strang.hebel') && Spiel.probleme(j).map((v) => (FEHLER[v.fehler].strang || {}).an).find(Boolean)) || 0;
  const TAFEL = [62, 196]; // linke obere Ecke vom Bild aus dem Innenraum
  const schalter = (c, j) => {
    const [x, y] = TAFEL, karte = `<rect x="${x - 6}" y="${y - 6}" width="80" height="82" rx="6" fill="#e3e7dc" stroke="${O}" stroke-width="1.800"/>`, vier = an(j), t = (a, b, s, f) => `<text x="${a}" y="${b}" font-size="13" font-weight="700" font-family="Barlow" fill="${f}">${s}</text>`;
    if (taste(c)) return karte + [['2WD', !vier], ['4WD', vier], ['4WD-L', false]].map(([s, ein], i) => box(x, y + i * 24, 68, 21, 4, ein ? '#3f4a4f' : '#20272a') + disc(x + 9, y + 10.5 + i * 24, 3.6, ein ? (i ? '#59c26a' : '#f2b632') : '#59656a', 1) + t(x + 18, y + 15 + i * 24, s, '#e3e7dc')).join('');
    return karte + box(x + 4, y + 2, 14, 66, 7, '#20272a') + ['2H', '4H', 'N', '4L'].map((s, i) => t(x + 32, y + 15 + i * 17, s, O)).join('') + L(`M${x + 11} ${y + 11 + (vier ? 17 : 0)}h8`, '#c23a2d', 4) + disc(x + 11, y + 11 + (vier ? 17 : 0), 9, DUNKEL) + disc(x + 8.5, y + 8 + (vier ? 17 : 0), 2.6, '#8d979b', 0);
  };
  const gestaenge = () => L('M102 196V168Q102 158 112 157H140', O, 8.5) + L('M102 196V168Q102 158 112 157H140', '#8d979b', 5.5) + box(138, 148, 14, 18, 3, '#59656a') + disc(145, 157, 4.6, '#e3b04a') + disc(102, 186, 4.6, '#e3b04a');
  const stellmotor = () => hose('M118 146Q98 128 100 96', 4, '#1f2426') + box(116, 138, 34, 24, 4, DUNKEL) + box(120, 142, 14, 16, 3, '#59656a') + kopf(144, 143, 2.6) + kopf(144, 157, 2.6);
  const ventile = () => box(74, 72, 44, 22, 4, '#3a4347') + [84, 104].map((x) => rohr(x, 60, 76, 7, 'url(#hStahl)') + disc(x, 60, 3, '#e3b04a', 1)).join('') + tx(96, 89, '1   2', 11, '#e3e7dc');
  const schlauch = (c) => { const x = RX(c); return hose(`M84 57Q82 34 ${360 - x + 6} 26`, 4, '#1f2426') + hose(`M104 57Q106 38 140 34T${x - 6} 28`, 4, '#1f2426'); };
  const nabe = (c) => { const x = RX(c) + 37; return box(x, -8, 13, 40, 4, 'url(#hStahl)') + box(x + 12, 0, 6, 24, 2, '#59656a'); };

  // ---------- Allrad beim Subaru: Verlängerung, Mitteldifferential mit Viskokupplung ----------
  const verlaengerung = () => P('M148 2H212V26L198 46V54H162V46L148 26Z', ALU) + L('M160 8L168 46M200 8L192 46M180 6V46', O, 1.3, .35) + [[153, 8], [207, 8], [153, 24], [207, 24]].map(([x, y]) => kopf(x, y, 3)).join('') + rohr(M, 48, 55, 13, DUNKEL);
  const kupplungstopf = () => rohr(M, 2, 13, 27) + L(Array.from({ length: 11 }, (_, i) => `M${f1(M - 25 * Math.cos((i + .5) / 11 * Math.PI))} 4v7`).join(''), O, 1.2, .6) + rohr(M, 13, 42, 20, 'url(#hLack)', 4) + L('M162 20H198M162 34H198', '#8d979b', 1.6, .8) + tx(M, 31, 'VISKO', 10, '#e3e7dc');

  const hinterachse = (c, j) => (starr(c) ? rohrachse(c) + kugel(c, j) + fenster(c) + (W(c).hinten === 'joch' ? joch(M, ORT(c).e - 8, mass(c)) : '') : traeger(c) + lenker(c) + spiegel(lenker(c) + gelenkwelle(c)));
  const nm = (k) => (c) => W(c)[k], rad = (c, d) => spiegel(reifen(RX(c), H, 122) + bremse(c)) + bremse(c) + (d ? '' : reifen(RX(c), H, 122));
  S.strang = {
    name: 'Antriebsstrang', lift: 1, wenn: (c) => !!WELLE[c.id],
    bg: (c, j) => boden(c) + (los(c, j) ? bank(c) : '') + getriebe(c) + (vtg(c) ? vorderachse(c) : '') + rad(c, ist(j, 'hachse.rad')) + hinterachse(c, j),
    teile: [
      { id: 'uschlauch', name: 'Unterdruckschläuche zu den Naben', wenn: taste, d: schlauch, min: 15, preis: 14, fit: 'mm', lager: 1, norm: 1, hinweis: 'Nur Unterdruck rückt die Freilaufnaben ein. Ein Riss, so breit wie ein Haar, und es passiert nichts.' },
      { id: 'uventil', name: 'Magnetventile der Freilaufnaben', wenn: taste, d: ventile, bolts: [[78, 90], [114, 90]], nm: 10, min: 15, preis: 88, fit: 'fin', hinweis: 'Sie sitzen oben an der Spritzwand. Ventil 1 rückt ein, Ventil 2 rückt aus.' },
      { id: 'nabe', name: 'Freilaufnabe links', wenn: taste, d: nabe, need: ['rad.rad'], bolts: (c) => [[RX(c) + 44, -2], [RX(c) + 44, 26]], nm: 33, min: 20, preis: 145, fit: 'fin', hinweis: 'Eine Membran schiebt innen einen Zahnring vor. Dann dreht das Rad die Antriebswelle mit.' },
      { id: 'visko', name: 'Mitteldifferential mit Viskokupplung', wenn: visko, d: (c, j) => (ist(j, 'strang.verl') ? kupplungstopf() : ''), need: ['strang.verl'], min: 30, preis: 390, fit: 'code', hinweis: 'Das Differential teilt die Kraft auf vorn und hinten auf, die Viskokupplung daneben bremst, sobald eine Achse schneller dreht. Sie ist zugeschweißt und voll Silikonöl, öffnen lässt sie sich nicht.' },
      { id: 'verl', name: 'Getriebeverlängerung', wenn: visko, d: verlaengerung, need: ['strang.welle', 'kupplung.seil', 'kupplung.glager'], bolts: [[153, 8], [207, 8], [153, 24], [207, 24]], nm: 26, min: 35, preis: 0, nass: 'getr', hinweis: 'Unter ihr steckt das Mitteldifferential. Das Getriebe bleibt dafür im Auto.' },
      { id: 'aring', name: 'Simmerring an der Verlängerung', wenn: visko, d: (c, j) => (ist(j, 'strang.verl') ? '' : (sieht(j, 'aring') ? nass(M + 4, 60, 20, 8) : '') + rohr(M, 51, 57, 14, DUNKEL) + rohr(M, 55, 58, 9, '#8d979b')), need: ['strang.welle'], sitzt: 'strang.verl', min: 15, preis: 11, fit: 'mm', lager: 1, toolrein: 'eintreiber', nass: 'getr' },
      { id: 'vtg', name: 'Verteilergetriebe', wenn: vtg, d: verteiler, need: ['strang.welle', 'strang.vwelle', 'strang.zwelle', 'strang.vgest', 'strang.vstell'], bolts: [[154, 127], [206, 127], [154, 160], [214, 160]], nm: 47, min: 60, preis: 890, fit: 'fin', tool: 'getr', hinweis: (c) => (hebel(c) ? 'Eine breite Kette bringt darin die Kraft zur Vorderachse. Ein Mitteldifferential gibt es nicht, vorn und hinten sind im Allrad starr verbunden.' : 'Es sitzt für sich allein hinter dem Getriebe. Ein Mitteldifferential gibt es nicht, vorn und hinten sind im Allrad starr verbunden.'), tun: { id: 'kette', label: 'Zerlegen und neue Kette einlegen', min: 110, kosten: 85, lose: 1, wenn: hebel, danach: 'Die neue Kette liegt straff auf den Rädern.' } },
      { id: 'vgest', name: 'Schaltgestänge am Verteilergetriebe', wenn: hebel, d: gestaenge, min: 15, preis: 34, fit: 'fin', hinweis: 'An beiden Enden steckt eine Buchse aus Kunststoff. Ohne sie bewegt sich der Hebel, aber sonst nichts.' },
      { id: 'vstell', name: 'Stellmotor am Verteilergetriebe', wenn: taste, d: stellmotor, bolts: [[144, 143], [144, 157]], nm: 12, min: 20, preis: 235, fit: 'fin', hinweis: 'Er schaltet um, sobald jemand auf eine der Tasten drückt.' },
      { id: 'hebel', name: 'Allradhebel', nenn: (c) => (taste(c) ? 'Allradtasten' : 'Allradhebel'), wenn: vtg, bleibt: 1, d: schalter, hinweis: 'Sitzt innen in der Mittelkonsole. Hier siehst du, was eingelegt ist.', tun: { id: 'zwei', label: 'Auf Hinterradantrieb schalten', min: 2, wenn: (c, j) => an(j), danach: 'Hinterradantrieb ist eingelegt. Beim Zurückrollen hat es einmal laut geknackt, dann war die Spannung aus dem Antrieb.' } },
      { id: 'zwelle', name: 'Zwischenwelle', wenn: taste, d: zwischenwelle, bolts: [[M - 11, 76.5], [M + 11, 76.5], [M - 11, 113.5], [M + 11, 113.5]], nm: nm('nm'), min: 25, preis: 160, fit: 'fin', hinweis: 'Eine kurze Welle vom Getriebe zum Verteilergetriebe.' },
      { id: 'vwelle', name: 'Kardanwelle zur Vorderachse', wenn: vtg, d: wellevorn, bolts: (c) => (hebel(c) ? [[VX - 12, 42], [VX + 12, 42], [VX - 9, 117], [VX + 9, 117]] : [[VX - 11, 42.5], [VX + 11, 42.5], [VX - 11, 115.5], [VX + 11, 115.5]]), nm: nm('nm'), min: 25, preis: 280, fit: 'fin' },
      { id: 'dlager', name: 'Gummilager am Differential', wenn: (c) => !starr(c), d: (c, j) => P(`M${M - 17} ${H + 68}V${H + 52}Q${M} ${H + 38} ${M + 17} ${H + 52}V${H + 68}Z`, '#59656a') + disc(M, H + 60, 14, '#8d979b') + disc(M, H + 60, 11, NACHT) + (sieht(j, 'dlager') ? L(`M${M - 10} ${H + 56}l5 3l1 6l6 4M${M + 3} ${H + 50}l1 5l6 2`, '#d9c79a', 1.8) : '') + disc(M, H + 60, 4.5, 'url(#mStahl)'), need: ['strang.diff'], min: 25, preis: 44, fit: 'fin', tool: 'presse', hinweis: 'Es hält das Differential am Achsträger und schluckt den Ruck, wenn die Kraft kommt.' },
      { id: 'diff', name: 'Differential', nenn: (c) => (!starr(c) ? 'Differential' : deckel(c) ? 'Kegel- und Tellerrad mit Lagern' : 'Differentialträger'), d: (c, j) => (!starr(c) ? einheit(c) : !deckel(c) ? einsatz(c) : ist(j, 'strang.deckel') ? kegel(c) : ''), need: ['strang.welle', 'strang.scheibeh', 'strang.hwelle', 'strang.deckel'], bolts: (c) => (!starr(c) ? [[M - 26, H - 12], [M + 26, H - 12], [M - 22, H + 28], [M + 22, H + 28]] : deckel(c) ? [[M - 23.5, H + 4], [M - 23.5, H + 22], [M + 23.5, H + 4], [M + 23.5, H + 22]] : [0, 2, 4, 6].map((i) => circle(M, H + 2, 28, 8)[i])), nm: (c) => (starr(c) ? 80 : 100), min: (c) => (starr(c) && deckel(c) ? 150 : 60), preis: (c) => (starr(c) ? 520 : 640), fit: 'fin', tool: 'getr', nass: 'achs', ohneOel: 'achs', gruppen: ['strang.ritzelring', 'strang.ring', 'strang.sperrlam'], hinweis: 'Das kleine Kegelrad treibt das große Tellerrad an, um die Ecke zu den Rädern. In Kurven lässt es das äußere Rad schneller drehen als das innere.' },
      { id: 'sperrlam', name: 'Lamellen der Sperre (Satz)', wenn: gibt('sperre'), d: (c, j) => (ist(j, 'strang.deckel') && !ist(j, 'strang.diff') ? [-17.5, -14.5, -11.5, -2.5, .5, 3.5].map((x, i) => duenn(x, 4, 2.2, 18, i % 3 === 1 ? '#8a6a45' : '#c9d1d4')).join('') + `<rect x="${M - 20}" y="${H - 1}" width="28" height="28" fill="#000" fill-opacity="0"/>` : ''), need: ['strang.hwelle'], sitzt: 'strang.diff', min: 70, preis: 95, fit: 'fin', nass: 'achs', hinweis: 'Zwei Pakete, links und rechts der Ausgleichsräder, von einer Feder auseinandergedrückt. Dafür bleibt der Rest vom Differential in der Achse.' },
      { id: 'ring', name: 'Simmerring links am Differential', nenn: (c) => (starr(c) ? 'Simmerring links im Achsrohr' : 'Simmerring links am Differential'), d: (c, j) => (starr(c) ? (sieht(j, 'ring') ? nass(RX(c) - 12, H + 24, 9, 13) : '') + box(RX(c) - 25, H - 9, 6, 18, 2, NACHT) + L(`M${RX(c) - 22} ${H - 5}v10`, '#8d979b', 1.6) : ist(j, 'strang.diff') ? '' : (sieht(j, 'ring') ? nass(M + 34, H + 18, 8, 14) : '') + box(M + 34, H - 10, 6, 20, 2, NACHT) + L(`M${M + 37} ${H - 6}v12`, '#8d979b', 1.6)), need: ['strang.hwelle'], sitzt: (c) => (starr(c) ? '' : 'strang.diff'), min: 15, preis: 12, fit: 'mm', lager: 1, toolrein: 'eintreiber', nass: 'achs' },
      { id: 'deckel', name: 'Achsdeckel', wenn: deckel, d: haube, bolts: (c) => circle(M, H + 7, 32, 10), nm: 41, kreuz: 1, min: 25, preis: 48, fit: 'fin', nass: 'achs', hinweis: 'Eine Ablassschraube gibt es an dieser Achse nicht. Das alte Öl kommt heraus, wenn der Deckel aufgeht.' },
      { id: 'ritzelring', name: 'Simmerring am Ritzel', d: (c, j) => (starr(c) || !ist(j, 'strang.diff') ? (sieht(j, 'ritzelring') ? nass(M, ORT(c).e + 16, 24, 9) : '') + dichtring(c) : ''), need: ['strang.welle', 'strang.scheibeh'], sitzt: (c) => (starr(c) ? '' : 'strang.diff'), bolts: (c) => [[M, ORT(c).e + 3]], nm: 200, min: 40, preis: 16, fit: 'mm', lager: 1, tool: 'abzieher', toolrein: 'eintreiber', nass: 'achs', hinweis: 'Er sitzt hinter dem Flansch. Dessen Mutter gibt auch den Kegelrollenlagern ihre Vorspannung, darum vorher die Stellung markieren und genau dorthin zurück.' },
      { id: 'ablassd', name: 'Ablassschraube am Differential', nenn: (c) => (W(c).nurein ? 'Einfüllschraube am Differential' : 'Ablassschraube am Differential'), wenn: (c) => !deckel(c), d: (c, j) => (starr(c) || !ist(j, 'strang.diff') ? disc(M - 16, H + 16, 7.5, 'url(#mStahl)') + P(`M${M - 19.5} ${H + 14}l3.500 -2l3.500 2v4l-3.500 2l-3.500 -2z`, '#30373b', 1) : ''), sitzt: (c) => (starr(c) ? '' : 'strang.diff'), bolts: [[M - 16, H + 16]], nm: nm('stopfen'), min: 8, preis: 0, nass: 'achs', hinweis: (c) => (W(c).nurein ? 'Eine zweite Schraube zum Ablassen gibt es nicht. Das alte Öl wird durch diese Öffnung abgesaugt.' : 'Vor dem Ablassen immer zuerst die Einfüllschraube öffnen. Geht die nicht auf, steht das Auto sonst ohne Öl da.') },
      { id: 'hwelle', name: 'Antriebswelle hinten links', nenn: (c) => (starr(c) ? 'Steckachse links' : 'Antriebswelle hinten links'), d: (c, j) => (starr(c) ? steckachse(c) : gelenkwelle(c, sieht(j, 'hwelle'))), need: (c) => (deckel(c) ? ['hachse.rad', 'strang.deckel'] : ['hachse.rad']), bolts: (c) => (starr(c) ? [[RX(c) - 17.5, H - 12], [RX(c) - 17.5, H + 12]] : [[220.5, H - 9], [220.5, H + 9]]), nm: (c) => (starr(c) ? 48 : 70), min: 30, preis: (c) => (starr(c) ? 175 : 165), fit: 'fin', hinweis: (c) => (deckel(c) ? 'Innen hält sie eine Klammer, die man nur bei offenem Achsdeckel erreicht. Außen läuft sie direkt auf den Rollen vom Radlager.' : starr(c) ? 'Sie steckt im Achsrohr und trägt außen das Rad.' : 'Zwei Gelenke lassen das Rad federn, während sie dreht.') },
      { id: 'scheibeh', name: 'Gelenkscheibe hinten', wenn: (c) => W(c).hinten === 'scheibe', d: (c, j) => gummi(ORT(c).e - 14, sieht(j, 'scheibeh')), need: ['strang.welle'], bolts: (c) => [-18, 0, 18].map((d) => [M + d, ORT(c).e - 7]), nm: nm('nm'), min: 15, preis: 46, fit: 'fin' },
      { id: 'scheibe', name: 'Gelenkscheibe vorn', wenn: (c) => W(c).vorn === 'scheibe', d: (c, j) => gummi(ORT(c).a, sieht(j, 'scheibe')), need: ['strang.welle'], bolts: (c) => [-18, 0, 18].map((d) => [M + d, ORT(c).a + 7]), nm: nm('nm'), min: 15, preis: 46, fit: 'fin' },
      { id: 'mittellager', name: 'Mittellager', wenn: gibt('mitte'), d: (c, j) => mittellager(c, sieht(j, 'mittellager')), need: ['strang.welle'], min: 35, preis: 64, fit: 'fin', tool: 'abzieher', toolrein: 'presse', hinweis: 'Es trägt die zweiteilige Welle in der Mitte. Das Kugellager hängt in einem Ring aus Gummi, damit nichts bis in die Sitze brummt.' },
      { id: 'kreuz', name: 'Kreuzgelenke der Kardanwelle (Satz)', wenn: gibt('tausch'), d: (c, j) => { const { a, e } = ORT(c), k = mass(c), w = W(c), stern = (y) => `<g transform="translate(${M} ${y}) scale(${k})">${box(-15, -4, 30, 8, 2, '#c5ccd0')}${box(-4, -15, 8, 30, 2, '#c5ccd0')}${[-20, 14].map((x) => box(x, -5, 6, 10, 1.5, '#e9eeef')).join('')}${kappe(1)}</g>`; return ist(j, 'strang.welle') ? stern(a + 6 + 18 * k) + stern(w.hinten === 'joch' ? e - 8 : e - 6 - 18 * k) : ''; }, need: ['strang.welle'], min: 45, preis: 42, fit: 'mm', lager: 1, tool: 'presse', hinweis: 'Je vier Nadellager auf einem Kreuz, außen mit Sicherungsringen gehalten. Hier lassen sie sich einzeln erneuern.' },
      { id: 'welle', name: 'Kardanwelle', nenn: (c) => (vtg(c) ? 'Kardanwelle hinten' : 'Kardanwelle'), d: welle, bolts: schrauben, nm: nm('nm'), min: (c) => (W(c).mitte ? 45 : 30), preis: (c) => (W(c).mitte ? 410 : 290), fit: 'fin', stellt: ['c:strang.welle'], hinweis: (c) => (W(c).tausch ? 'Sie dreht drei- bis viermal so schnell wie die Räder. Vor dem Lösen Flansch und Welle mit Farbe markieren, sie sind gemeinsam gewuchtet.' : 'Sie dreht drei- bis viermal so schnell wie die Räder. Vor dem Lösen Flansch und Welle mit Farbe markieren, sie sind gemeinsam gewuchtet. Die Kreuzgelenke sind verstemmt und kommen nur mit der ganzen Welle.'), tun: { id: 'marken', label: 'Lösen und nach den Marken ansetzen', min: 25, danach: 'Strich steht auf Strich, vorn wie hinten.' } },
    ],
  };
  /** Zeigt sich ein Schaden an diesem Teil schon von außen? Das steht als strang.bild am Fehler. */
  function sieht(j, id) { return !!j && !j.neu[`strang.${id}`] && Spiel.probleme(j).some((v) => (FEHLER[v.fehler].strang || {}).bild === id && !j.done.includes(`strang.${id}`)); }
  /** Fürs Handbuch */
  const daten = (c) => (WELLE[c.id] ? [['Achsöl hinten', `${zahl(W(c).liter)} l, ${STOFFE[richtig(c, 'achs')].name}`]] : []);
  /** Welche Welle hinten am Getriebe hängt und vor ihm heraus muss */
  const anschluss = (c) => (taste(c) ? 'strang.zwelle' : 'strang.welle');
  window.Strang = { WELLE, W, anschluss, starr, vtg, hebel, taste, visko, deckel, ORT, RX, M, H, VX, mass, rohr, hals, platte, kopf, gelenk, kappe, gummi, topf, joch, jochgelenk, welle, mittellager, schrauben, gelenkwelle, einheit, kegel, reifen, an, daten };
})();
