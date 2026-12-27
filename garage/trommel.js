/* Trommelbremsen hinten an elf Autos, am Käfer dazu vorn (die steht in kaefer.js).
   Gezeichnet ist das linke Hinterrad von außen, vorn ist links. Innen drückt ein Zylinder zwei Backen auseinander, bis sie an der Trommel reiben.
   Die vordere Backe wird von der Drehung mitgenommen und beißt sich von selbst fester. Darum bremst eine Trommel stark, aber nie ganz gleichmäßig.
   Prüfungen, Beschwerden und Fehler stehen in trommelfaelle.js, die Spiele in trommelspiele.js. */
(() => {
  const { box, disc, ring, P, L, hose, rays, gear } = Zeichne, O = '#23282b', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', ALU = 'url(#mAlu)', LOCH = '#14181a', z = (n) => +n.toFixed(1);
  const weg = (j, k) => !!j && !!j.raus && j.raus.includes(k);
  /* d     Innendurchmesser in mm: neu und Verschleißgrenze. Die Grenze ist in jede Trommel eingegossen.
     sitz  womit die Trommel hält: nabe (Nabe und Lager stecken in ihr, in der Mitte eine Mutter), schraube (eine kleine Schraube, fest macht sie erst das Rad),
           klammer (Blechklammern auf den Radbolzen), bolzen (nur die Radmuttern, dazu zwei Gewinde zum Abdrücken), welle (Verzahnung der Achswelle mit Kronenmutter)
     nach  Nachsteller: keil (ein Keil mit Feder rutscht nach), stern (ein Sternrad mit Hebel dreht sich weiter), hand (zwei Sternräder, die stellt man selbst),
           reib (Reibscheiben im Steg der Backe rutschen mit), exz (zwei Exzenter, die man von hinten am Ankerblech dreht)
     lager Radlager: kegel (zwei Kegelrollenlager mit einstellbarem Spiel), nabe (fertige Nabe mit Lager), trommel (in die Trommel gepresst), sonst anderswo
     zug   womit man die Feststellbremse zieht          seillos  1 = die Handbremse wirkt vorn, hier hinten hängt kein Seil */
  const TR = {
    smart: { d: [203, 204], sitz: 'schraube', nach: 'stern', lager: 'nabe' },
    golf2: { d: [180, 181], sitz: 'nabe', nach: 'keil', lager: 'kegel', nm: 25 }, twingo: { d: [180.2, 181.2], sitz: 'nabe', nach: 'stern', lager: 'trommel', nm: 160 }, p206: { d: [203.1, 204.4], sitz: 'nabe', nach: 'stern', lager: 'trommel', nm: 200 },
    corsa: { d: [200, 201], sitz: 'schraube', nach: 'stern', lager: 'nabe' }, fabia: { d: [200, 201], sitz: 'schraube', nach: 'keil', lager: 'nabe' }, fiat500: { d: [180, 181], sitz: 'schraube', nach: 'stern', lager: 'nabe' }, ka: { d: [180, 181], sitz: 'nabe', nach: 'stern', lager: 'trommel', nm: 235 }, yaris: { d: [180, 181], sitz: 'bolzen', nach: 'stern', lager: 'nabe' }, puchg: { d: [260, 261], sitz: 'bolzen', nach: 'stern' }, clio: { d: [180, 181.2], sitz: 'nabe', nach: 'stern', lager: 'trommel', nm: 175 },
    duster: { d: [228.5, 229.5], sitz: 'nabe', nach: 'stern', lager: 'trommel', nm: 175 }, zoe: { d: [228.5, 229.5], sitz: 'nabe', nach: 'stern', lager: 'trommel', nm: 175 },
    forester: { d: [228.6, 230.6], sitz: 'bolzen', nach: 'stern' }, jimny: { d: [220, 222], sitz: 'bolzen', nach: 'stern' }, niva: { d: [250, 251], sitz: 'schraube', nach: 'reib' },
    voyager: { d: [228.6, 230.1], sitz: 'klammer', nach: 'stern', lager: 'nabe', zug: 'Fußpedal' }, wrangler: { d: [228.6, 230.1], sitz: 'klammer', nach: 'stern' },
    kaefer: { d: [230, 231.5], sitz: 'welle', nach: 'hand', nm: 300 }, trabant: { d: [200, 202], sitz: 'nabe', nach: 'reib', lager: 'trommel', nm: 180 }, ente: { d: [180, 181], sitz: 'nabe', nach: 'exz', lager: 'trommel', nm: 370, seillos: 1 },
  };
  const T = (c) => TR[c.id] || {}, hat = (c) => !!TR[c.id], sitz = (...a) => (c) => a.includes(T(c).sitz), nach = (...a) => (c) => a.includes(T(c).nach), lager = (...a) => (c) => a.includes(T(c).lager);
  const M = [180, 206], [MX, MY] = M, RA = 113, LOCHKREIS = 37;
  /** Punkte und Ringstücke um eine Mitte */
  const um = (x, y) => {
    const pol = (r, w) => [z(x + r * Math.cos(w / 57.2958)), z(y + r * Math.sin(w / 57.2958))];
    /** Stück von einem Ring, Winkel in Grad im Uhrzeigersinn, 0 ist rechts */
    const bogen = (r1, r2, a, b) => { const g = b - a > 180 ? 1 : 0; return `M${pol(r2, a)}A${r2} ${r2} 0 ${g} 1 ${pol(r2, b)}L${pol(r1, b)}A${r1} ${r1} 0 ${g} 0 ${pol(r1, a)}Z`; };
    return { pol, bogen };
  }, { pol, bogen } = um(MX, MY);
  /** Zugfeder zwischen zwei Punkten, mit Haken an beiden Enden */
  const zugfeder = (a, b, n = 12, w = 6, f = '#c6ced1') => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, k = 13; const p = Array.from({ length: n + 1 }, (_, i) => { const t = k + (l - 2 * k) * i / n, s = i % 2 ? w : -w; return `${z(a[0] + ux * t - uy * s)} ${z(a[1] + uy * t + ux * s)}`; }).join('L'); const d = `M${a}L${p}L${b}`; return L(d, O, 4.4) + L(d, f, 2.4); };

  // ---------- Zeichnung ----------
  const bolzen = (c, r = 5) => Array.from({ length: c.bolzen }, (_, i) => pol(LOCHKREIS, i * 360 / c.bolzen - 90)).map(([x, y]) => [x, y, r]);
  /** Was in der Mitte sitzt, wenn die Trommel ab ist */
  function mitte(c, j) {
    if (sitz('welle')(c)) return disc(MX, MY, 47, ALU) + [45, 135, 225, 315].map((w) => { const [x, y] = pol(37, w); return disc(x, y, 6.5, STAHL) + disc(x, y, 2.8, '#59646a', 1); }).join('') + (weg(j, 'bremst.simmer') ? disc(MX, MY, 26, LOCH) : '') + welle();
    if (sitz('nabe')(c)) return disc(MX, MY, 40, GUSS) + [45, 135, 225, 315].map((w) => { const [x, y] = pol(31, w); return disc(x, y, 5, STAHL); }).join('') + disc(MX, MY, 21, STAHL) + disc(MX, MY, 12, '#aab4b8') + ring(MX, MY, 8, 1.2, '#59646a') + disc(MX, MY, 2.6, LOCH, 1);
    if (lager('nabe')(c) && weg(j, 'bremst.lager')) return disc(MX, MY, 40, LOCH) + [45, 135, 225, 315].map((w) => { const [x, y] = pol(47, w); return disc(x, y, 5, LOCH); }).join('');
    return lager('nabe')(c) ? '' : flansch(c);
  }
  /** Ende der Achswelle mit Verzahnung, darauf steckt beim Käfer die Trommel */
  const welle = () => disc(MX, MY, 17, STAHL) + rays(MX, MY, 24, () => `<path d="M0 -17v4" stroke="${O}" stroke-width="1.6"/>`) + disc(MX, MY, 9, '#aab4b8') + disc(MX, MY, 3, LOCH, 1);
  /** Flansch, an dem Trommel und Rad sitzen */
  const flansch = (c) => disc(MX, MY, 53, STAHL) + disc(MX, MY, 24, '#8b969b') + disc(MX, MY, 15, GUSS) + bolzen(c).map(([x, y]) => (sitz('schraube')(c) ? disc(x, y, 5, LOCH) : disc(x, y, 6.5, '#c6ced1') + disc(x, y, 3.4, '#59646a', 1))).join('');
  function grundbild(c, j) {
    const leer = weg(j, 'bremst.zylinder');
    return Zeichne.grund() + P('M-5 34H365V120Q300 62 180 62T-5 124Z', '#59625f') + P(`M366 188L300 192V224L366 230Z`, GUSS) + disc(...M, 134, '#3c464a') + disc(...M, 128, '#6b767a') + ring(...M, 120, 2, 'rgba(0,0,0,.25)')
      + [[-150, 96], [-30, 96], [30, 96], [150, 96]].map(([w, r]) => { const [x, y] = pol(r, w); return disc(x, y, 9, '#59646a', 1.2); }).join('')
      + box(78, 254, 22, 13, 6, weg(j, 'bremst.stopfen') ? LOCH : '#1f2426') // Schauloch mit Gummistopfen
      + (leer ? disc(MX, 110, 13, LOCH) + [150, 210].map((x) => disc(x, 110, 4, LOCH)).join('') : '')
      + (nach('hand')(c) ? '' : box(152, 294, 56, 20, 4, '#8b969b') + [164, 196].map((x) => disc(x, 304, 4.6, STAHL)).join('')) + mitte(c, j);
  }
  const seil = () => hose('M368 342Q306 340 270 300', 10, '#1f2426') + box(259, 288, 17, 15, 3, STAHL) + L('M266 292L252 268', O, 5) + L('M266 292L252 268', '#c6ced1', 3) + disc(251, 266, 5, '#c9a24a');
  const zylinder = (c, j, k = 'zylinder') => { const nass = Trommel.nass(j, k); return box(130, 103, 100, 14, 3, STAHL) + box(144, 97, 72, 26, 8, ALU) + box(138, 98, 12, 24, 4, '#1f2426') + box(210, 98, 12, 24, 4, '#1f2426') + L('M156 104H204', '#fff', 2.4, .4) + (nass ? `<path d="M136 122q-6 12 0 16t6 -4t-6 -12zM126 138q-5 10 0 14t5 -4t-5 -10z" fill="#e0c04a" stroke="${O}" stroke-width="1.2"/>` : ''); };
  /** Stellrad, das unten zwischen den Backen sitzt (Käfer): links und rechts je eines */
  const stellrad = (x, w) => `<g transform="translate(${x} 304) rotate(${w})">${box(-24, -4, 24, 8, 2, STAHL)}</g>` + box(x - 9, 294, 18, 20, 3, '#8b969b') + gear(x, 304, 14, 14, '#c9a24a', .28);
  /** Reibscheiben (Trabant): Sie klemmen im Steg der Backe. Ist der Weg zur Trommel zu weit, rutscht die Backe darin ein Stück nach außen und bleibt dort. */
  const reibscheiben = () => [168, 12].map((w) => { const [x, y] = pol(92, w); return disc(x, y, 14, '#8b969b') + disc(x, y, 10, '#7a5a3c') + disc(x, y, 5.5, STAHL) + `<path d="M${x - 3} ${y}h6M${x} ${y - 3}v6" stroke="${O}" stroke-width="1.3"/>`; }).join('');
  /** Exzenter (Ente): Auf jeder Scheibe liegt eine Backe. Dreht man außen am Sechskant, drückt die dicke Seite sie zur Trommel. */
  const exzenter = () => [172, 8].map((w, i) => { const [x, y] = pol(78, w), s = i ? 1 : -1; return disc(x + s * 5, y, 15, '#c9a24a') + disc(x, y, 6, STAHL) + disc(x, y, 2.4, LOCH, 1); }).join('');
  function steller(c, j) {
    if (nach('exz')(c)) return exzenter();
    if (nach('hand')(c)) return stellrad(158, 0) + stellrad(202, 180) + box(174, 296, 12, 16, 2, '#59646a');
    if (nach('reib')(c)) return reibscheiben() + box(112, 226, 136, 9, 3, STAHL);
    if (nach('keil')(c)) return box(104, 142, 152, 11, 3, STAHL) + P('M118 130h12l-4 44h-4z', '#c9a24a') + zugfeder([124, 172], [118, 226], 8, 5);
    return box(104, 144, 60, 9, 3, STAHL) + box(196, 144, 60, 9, 3, STAHL) + L('M164 148.5H196', '#8b969b', 6) + gear(178, 148.5, 13, 16, '#c9a24a', .3) + P('M186 158L212 150L218 158L196 172Z', '#8b969b');
  }
  /** Eine Backe: außen der Belag, innen der Steg aus Blech. s = 1 rechts (hinten), -1 links (vorn) */
  const WINKEL = { 1: [-62, 76], [-1]: [104, 242] };
  const backe = (s, dick = 10, farbe = '#8a6a4a') => { const [a, b] = WINKEL[s]; return P(bogen(84, 101, a, b), '#7d888d') + P(bogen(99, 104, a - 1, b + 1), '#aab4b8') + P(bogen(104, 104 + dick, a + 9, b - 9), farbe) + [-34, 34].map((w) => { const [x, y] = pol(92, (a + b) / 2 + w); return disc(x, y, 4, LOCH, 1); }).join(''); };
  const hebel = () => { const d = 'M236 134Q262 200 251 266'; return L(d, O, 12) + L(d, '#59646a', 8.5) + disc(236, 134, 5, STAHL); };
  /** k = 'v': die vorderen vom Käfer, an ihnen hängt kein Handbremsseil */
  function backen(c, j, k = '') {
    const b = Trommel.belag(j, k), oel = Trommel.nass(j, `backen${k}`);
    return backe(-1, b.dick, oel ? '#4b3524' : b.farbe) + backe(1, b.dick, oel ? '#4b3524' : b.farbe) + (k || T(c).seillos ? '' : hebel()) + (oel ? [160, 200, -20, 24].map((w, i) => { const [x, y] = pol(109, w); return `<ellipse cx="${x}" cy="${y}" rx="${5 + i % 2 * 2}" ry="7" fill="#1b140d" opacity=".55"/>`; }).join('') : '');
  }
  /** Rückholfedern oben und unten, dazu die Halteteller mit ihren Stiften */
  const federn = (c, j, k = '') => (Trommel.bruch(j, `feder${k}`) ? L('M116 172L138 176M244 172L226 182', O, 5) + L('M116 172L138 176M244 172L226 182', '#c6ced1', 2.6) : zugfeder([112, nach('hand')(c) ? 138 : 176], [248, nach('hand')(c) ? 138 : 176], 18)) + zugfeder([122, 280], [238, 280], 14, 5) + [-1, 1].map((s) => { const [x, y] = pol(93, s > 0 ? 7 : 173); return disc(x, y, 12, '#aab4b8') + ring(x, y, 8, 2, '#59646a') + box(x - 6, y - 2, 12, 4, 1.5, '#23282b'); }).join('');
  /** Bremstrommel von außen. rost = 0 bis 1 */
  function trommel(c, j) {
    const k = sitz('welle')(c), n = sitz('nabe')(c), [x0, y0] = pol(LOCHKREIS, 38);
    return disc(...M, 126, GUSS) + ring(...M, 119, 3, 'rgba(0,0,0,.28)') + ring(...M, 124, 1.6, 'rgba(255,255,255,.25)') + rays(MX, MY, 24, () => '<path d="M0 -114v9" stroke="rgba(0,0,0,.35)" stroke-width="5"/>') + disc(...M, 98, '#7d888d') + ring(...M, 92, 1.4, 'rgba(0,0,0,.2)') + disc(...M, 58, n || k ? GUSS : '#8b969b')
      + bolzen(c).map(([x, y]) => (n || k || sitz('schraube')(c) ? disc(x, y, 5.4, LOCH) : disc(x, y, 6.5, '#c6ced1') + disc(x, y, 3.4, '#59646a', 1) + (sitz('klammer')(c) ? ring(x, y, 9, 3, '#dfe5e7') : ''))).join('')
      + (n ? disc(MX, MY, 24, lager('kegel')(c) ? LOCH : STAHL) + (lager('kegel')(c) ? disc(MX, MY, 11, '#aab4b8') : disc(MX, MY, 13, '#c6ced1') + ring(MX, MY, 24, 1.6, O)) : k ? disc(MX, MY, 24, '#aab4b8') : disc(MX, MY, 24, '#59646a') + disc(MX, MY, 15, GUSS))
      + (sitz('schraube')(c) ? disc(x0, y0, 5, STAHL) + L(`M${x0 - 3} ${y0}h6M${x0} ${y0 - 3}v6`, O, 1.4) : '') + (sitz('bolzen')(c) ? [20, 200].map((w) => { const [x, y] = pol(74, w); return disc(x, y, 6, LOCH) + ring(x, y, 4.4, 1, '#8b969b'); }).join('') : '')
      + `<text x="${MX}" y="${MY + 80}" text-anchor="middle" font-size="12" font-weight="700" fill="#23282b" opacity=".75">max. ${T(c).d[1].toFixed(1).replace('.', ',')} mm</text>`;
  }
  /** Kegelrollenlager mit Druckscheibe, Mutter und Fettkappe (Golf II). Es sitzt vor der Trommel und kommt zuerst heraus. */
  const kegellager = () => disc(MX, MY, 23, '#dfe5e7') + ring(MX, MY, 19, 5, '#8b969b') + rays(MX, MY, 14, () => '<path d="M-1.6 -22L1.6 -22L1.2 -15L-1.2 -15Z" fill="#c6ced1" stroke="#23282b" stroke-width=".8"/>') + P(Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${pol(12, i * 60)}`).join('') + 'Z', STAHL) + disc(MX, MY, 6, '#aab4b8') + L(`M${MX - 11} ${MY + 3}H${MX + 11}`, '#c9a24a', 2.4);
  const mutter = (r = 15) => P(Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${pol(r, i * 60 + 30)}`).join('') + 'Z', STAHL) + disc(MX, MY, r * .55, '#aab4b8') + disc(MX, MY, r * .2, LOCH, 1);
  const kronenmutter = () => mutter(24) + rays(MX, MY, 6, () => `<path d="M-2.500 -20h5v7h-5z" fill="${LOCH}"/>`) + L(`M${MX - 16} ${MY}H${MX + 16}`, '#c9a24a', 3);

  // ---------- Teile ----------
  const rad = ['hachse.rad'], nabig = sitz('nabe'), eck = [45, 135, 225, 315];
  SCENES.bremst = {
    name: 'Trommelbremse hinten', lift: 1, wenn: hat, need: 'hachse.rad', bg: grundbild,
    teile: [
      { id: 'seil', name: 'Handbremsseile (Paar)', wenn: (c) => !T(c).seillos, nenn: (c) => (T(c).zug ? 'Seile der Feststellbremse (Paar)' : 'Handbremsseile (Paar)'), d: seil, need: ['bremst.trommel'], bolts: [[268, 296]], nm: 6, min: 40, preis: 42, fit: 'bau', lager: 1, hinweis: 'Ein Drahtseil in einer Hülle. Dringt Wasser ein, rostet es innen fest: Dann zieht man die Bremse noch zu, aber sie geht nicht mehr auf.', tun: { id: 'zug', label: 'Handbremse einstellen', min: 12, immer: 1, muss: 'fahren', danach: 'Nach fünf Zähnen ist sie fest, und gelöst drehen beide Räder frei.' } },
      { id: 'zylinder', name: 'Radbremszylinder (Paar)', d: zylinder, need: ['bremst.trommel', 'bremst.backen'], bolts: [[162, 110], [198, 110]], nm: 10, min: 25, preis: 34, fit: 'mm', lager: 1, hinweis: 'Zwei kleine Kolben mit Gummimanschetten. Unter den Staubkappen darf es nie nass sein.' },
      { id: 'steller', name: 'Nachsteller (Paar)', nenn: (c) => (nach('hand')(c) ? 'Stellräder (Satz)' : nach('keil')(c) ? 'Druckstange mit Nachstellkeil (Paar)' : nach('reib')(c) ? 'Reibscheiben der Nachstellung (Satz)' : nach('exz')(c) ? 'Exzenter der Nachstellung (Satz)' : 'Nachsteller (Paar)'), d: steller, need: ['bremst.trommel', 'bremst.backen'], min: 12, preis: 28, fit: 'mm', lager: 1, hinweis: (c) => (nach('hand')(c) ? 'Hier stellt sich nichts von selbst nach. Alle 10.000 Kilometer dreht man die vier Räder je Achse von Hand.' : nach('reib')(c) ? 'Zwei Scheiben klemmen im Steg der Backe. Wird der Belag dünner, rutscht die Backe darin weiter nach außen und bleibt dort stehen.' : nach('exz')(c) ? 'Zwei Scheiben, deren Loch nicht in der Mitte sitzt. Hinten am Ankerblech schaut je ein Sechskant heraus. Dreht man daran, schiebt die Scheibe ihre Backe näher an die Trommel. Von selbst geschieht hier nichts.' : nach('keil')(c) ? 'Je dünner die Beläge, desto tiefer rutscht der Keil. So bleiben die Backen nah an der Trommel.' : 'Bei jedem Bremsen mit genug Weg dreht ein Hebel das Rad um einen Zahn weiter. So bleiben die Backen nah an der Trommel.'), tun: { id: 'gaengig', label: (c) => (nach('reib')(c) ? 'Entrosten und gangbar machen' : 'Gangbar machen und fetten'), min: 15, lose: 1, stoff: 'rost', danach: (c) => (nach('reib')(c) ? 'Beide Scheiben klemmen wieder satt und lassen sich doch verschieben. Fett kommt hier keines hin.' : 'Es dreht sich mit zwei Fingern.') } },
      { id: 'lager', name: 'Radnabe mit Lager hinten', nenn: (c) => (sitz('welle')(c) ? 'Radlager hinten (Paar)' : 'Radnabe mit Lager hinten'), wenn: (c) => lager('nabe')(c) || sitz('welle')(c), d: (c) => (sitz('welle')(c) ? disc(MX, MY, 33, '#dfe5e7') + ring(MX, MY, 26, 8, '#8b969b') + rays(MX, MY, 9, () => `<circle cy="-26" r="5.5" fill="#dfe5e7" stroke="${O}" stroke-width="1.200"/>`) + welle() : flansch(c)), need: (c) => (sitz('welle')(c) ? ['bremst.trommel', 'bremst.simmer'] : ['bremst.trommel']), bolts: (c) => (sitz('welle')(c) ? [] : eck.map((w) => pol(46, w))), nm: 80, min: (c) => (sitz('welle')(c) ? 50 : 35), preis: (c) => (sitz('welle')(c) ? 46 : 74), fit: 'mm', lager: 1, tool: (c) => (sitz('welle')(c) ? 'abzieher' : '') },
      { id: 'simmer', name: 'Simmerringe am Achsrohr (Paar)', wenn: sitz('welle'), d: () => disc(MX, MY, 24, '#2a2f32') + ring(MX, MY, 20, 2, '#8b969b') + welle(), need: ['bremst.trommel'], bolts: eck.map((w) => pol(37, w)), nm: 60, min: 45, preis: 22, fit: 'fin', lager: 1, hinweis: 'Er hält das Getriebeöl im Achsrohr. Dahinter sitzt gleich das Radlager.' },
      { id: 'backen', name: 'Bremsbacken (Satz)', d: backen, need: ['bremst.trommel', 'bremst.federn'], min: 25, preis: 36, fit: 'mm', lager: 1, hinweis: 'Vier Stück für die ganze Achse. Unter 2 mm Belag ist Schluss, bei genieteten zählt der Abstand zum Niet.', tun: { id: 'kanten', label: 'Beläge anschleifen, Kanten brechen, Auflagen fetten', min: 25, lose: 1, stoff: 'fett', danach: 'Die Beläge sind matt, die Kanten schräg, und die blanken Stellen am Ankerblech haben einen Hauch Fett.' } },
      { id: 'federn', name: 'Federn und Haltestifte (Satz)', d: federn, need: ['bremst.trommel'], min: 12, preis: 14, fit: 'mm', lager: 1, norm: 1, klein: 1 },
      { id: 'trommel', name: 'Bremstrommeln (Paar)', nenn: (c) => (lager('trommel')(c) ? 'Bremstrommeln mit Radlager (Paar)' : 'Bremstrommeln (Paar)'), d: (c, j) => trommel(c, j) + (sitz('welle')(c) ? kronenmutter() : nabig(c) && !lager('kegel')(c) ? mutter(15) : ''), need: (c) => (lager('kegel')(c) ? ['bremst.lager2'] : rad), bolts: (c) => (sitz('welle')(c) || (nabig(c) && !lager('kegel')(c)) ? [M] : sitz('schraube')(c) ? [pol(LOCHKREIS, 38)] : []), nm: (c) => T(c).nm || 7, min: 25, preis: (c) => (lager('trommel')(c) ? 118 : 68), fit: 'mm', lager: 1, hinweis: 'Die Verschleißgrenze ist eingegossen. Darüber wird sie zu dünn und zu weit, und das Pedal geht tiefer.', tun: { id: 'nachstellen', label: 'Hinterradbremse nachstellen', min: 15, immer: 1, wenn: nach('hand', 'exz'), muss: 'nachstellen', danach: (c) => (nach('exz')(c) ? 'Alle vier Exzenter sitzen: bis die Backe anliegt, dann ein kleines Stück zurück. Beide Räder drehen frei.' : 'Alle vier Stellräder sitzen: anliegen lassen, dann zwei bis drei Zähne zurück. Beide Räder drehen frei.') } },
      { id: 'lager2', name: 'Radlager hinten (Satz)', wenn: lager('kegel'), d: kegellager, need: rad, bolts: [M], nm: 25, min: 25, preis: 26, fit: 'mm', lager: 1, hinweis: 'Zwei Kegelrollenlager, eines außen, eines innen in der Trommel. Ihr Spiel stellt man an der Mutter ein.', tun: { id: 'lagerspiel', label: 'Lagerspiel einstellen', min: 12, danach: 'Die Druckscheibe lässt sich mit dem Schraubendreher gerade noch verschieben.' } },
    ],
  };

  /** Fehler am Auftrag, der zu diesem Teil gehört und noch nicht behoben ist */
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].tr && !Spiel.geloest(v)).map((v) => { const { tr } = FEHLER[v.fehler]; return typeof tr === 'function' ? tr(CARS[v.car], { ...v, n: Spiel.stelle(v) }) : tr; }) : []);
  /** Messwerte aus dem Feld tr am Fehler, einem Objekt oder (c, v) => Objekt. Was dort nicht steht, ist gesund.
        zaehne  so weit geht die Handbremse            fest, hinten, vorn  [links, rechts] Anteil der gesunden Kraft
        schleift  Rad, das gelöst nicht frei dreht: vl vr hl hr            puls  v oder h: Kraft schwankt bei jeder Umdrehung
        belag, belagv  Dicke in mm    rund, rundv  Trommel unrund in mm    weit, weitv  mm über dem Neumaß
        nass  Teile, die nass sind    saft  bremse oder getriebe           tief  1 = das Pedal kommt höher, wenn die Handbremse zwei Zähne gezogen ist
        laut  Geräusch, das auch die Handbremse macht */
  const werte = (j) => {
    const w = { zaehne: 5, fest: [1, 1], hinten: [1, 1], vorn: [1, 1], schleift: '', puls: '', belag: 4, belagv: 4, rund: 0, rundv: 0, weit: .3, weitv: .3, nass: '', saft: '', tief: 0, laut: '' };
    offen(j).forEach((t) => { ['fest', 'hinten', 'vorn'].forEach((k) => { if (t[k]) w[k] = w[k].map((x, i) => x * t[k][i]); }); ['zaehne', 'schleift', 'puls', 'belag', 'belagv', 'rund', 'rundv', 'weit', 'weitv', 'nass', 'saft', 'tief', 'laut'].forEach((k) => { if (t[k] !== undefined) w[k] = t[k]; }); });
    return w;
  };
  // ---------- Was am Auto bleibt: [Name, Text, Fläche, Angaben] für fest.js ----------
  const rund = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, zapfig = sitz('nabe'), ohneNabe = (c, j) => lager('nabe')(c) && weg(j, 'bremst.lager');
  /** Woran das Ankerblech hängt, je nach Bauart der Hinterachse */
  const ACHSE = {
    pendel: ['Achsrohr', 'In ihm dreht sich die Achswelle im Öl vom Getriebe. Es schwenkt am Getriebe auf und ab, und das Rad kippt dabei mit.'],
    starr: ['Starrachse', 'Ein Rohr von Rad zu Rad. In ihm dreht sich die Steckachse, die das Rad antreibt.'],
    blatt: ['Hinterachse', 'Ein Rohr von Rad zu Rad, ohne Antrieb. Zwei Blattfedern tragen es.'],
    lenker: ['Radträger', 'An ihm sind alle Lenker der Hinterachse festgeschraubt. Durch seine Mitte geht die Antriebswelle.'],
    dreieck: ['Dreieckslenker', 'Ein Dreieck aus Blech, vorn in zwei Gummilagern. An sein Ende sind Ankerblech und Achszapfen geschraubt.'],
    schwinge: ['Schwinge hinten', 'Der Arm trägt das Rad. Vorn schwenkt er um das Querrohr am Rahmen, und sein Hebel zieht an der Feder unter dem Boden.'],
    verbund: ['Längslenker', 'Der Arm der Hinterachse. An sein Ende sind Ankerblech und Achszapfen geschraubt.'],
  }, achse = (c) => ACHSE[c.luftkuehl ? 'pendel' : c.zweitakt ? 'dreieck' : c.ente ? 'schwinge' : { starr: 'starr', blatt: 'blatt', mehr: 'lenker', doppel: 'lenker' }[Achsen.HB(c)] || 'verbund'];
  const FEST = [
    ['Radhaus hinten', 'Die Innenseite vom Kotflügel. Steine und Salz schlagen hier dauernd dagegen.', 'M-5 34H365V120Q300 62 180 62T-5 124Z'],
    [(c) => achse(c)[0], (c) => achse(c)[1], 'M366 188L300 192V224L366 230Z'],
    ['Ankerblech', (c) => `Eine Platte aus Stahlblech, fest mit der Achse verschraubt. An ihr hängt alles, was in der Trommel arbeitet. ${nach('exz')(c) ? 'Hinten schauen zwei Sechskante heraus, mit ihnen stellt man die Backen nach' : `Durch das kleine Loch mit dem Gummistopfen kommt man ${nach('hand')(c) ? 'an die Stellräder' : 'an den Nachsteller'}`}, ohne die Trommel abzunehmen.`, rund(...M, 134)],
    ['Stützlager', 'Ein Bock aus Stahl, fest am Ankerblech. An ihm stützen sich beide Backen unten ab.', 'M152 294h56v20h-56Z', { wenn: (c) => !nach('hand')(c) }],
    ['Loch für den Radzylinder', 'Hinter dem Blech kommt hier die Bremsleitung an. Durch die zwei kleinen Löcher gehen die Schrauben.', rund(MX, 110, 13), { wenn: (c, j) => weg(j, 'bremst.zylinder') }],
    ['Achszapfen', 'Er ist fest an die Hinterachse geschraubt und dreht sich nicht. Auf ihm läuft die Trommel mit ihrem Radlager.', rund(...M, 40), { wenn: zapfig }],
    ['Loch für die Radnabe', 'Hier steckt sonst die Nabe mit dem Radlager. Ihre vier Schrauben halten auch das Ankerblech.', rund(...M, 40), { wenn: ohneNabe }],
    ['Radflansch', (c) => `Er sitzt am Ende der ${Achsen.HB(c) === 'starr' ? 'Steckachse' : 'Radnabe'} und dreht sich mit. An seinen ${Zylinder.wort(c.bolzen)} Bolzen hängen Trommel und Rad.`, rund(...M, 53), { wenn: (c) => sitz('bolzen', 'klammer')(c) && !lager('nabe')(c) }],
    ['Lagerdeckel', 'Vier Schrauben halten ihn am Achsrohr. Dahinter sitzt das Radlager, und in ihm steckt der Simmerring.', rund(...M, 47), { wenn: sitz('welle') }],
    ['Achswelle', 'Sie kommt aus dem Getriebe und treibt das Rad an. Auf ihren Zähnen steckt die Bremstrommel.', rund(...M, 18), { wenn: sitz('welle') }],
  ];

  const VORN = { zylinderv: 'rad.radzyl', backenv: 'rad.belag', federnv: 'rad.federn' }, neu = (j, k) => { const s = VORN[k] || `bremst.${k}`; return !!j && !!((j.neu && j.neu[s]) || (j.done && j.done.includes(`c:${s}`))); };
  window.Trommel = {
    TR, T, FEST, hat, sitz, nach, lager, um, pol, bogen, zugfeder, backe, trommel, kronenmutter, M, teile: { zylinder, steller, backen, federn, reibscheiben }, werte,
    nass: (j, k) => !neu(j, k) && offen(j).some((t) => (t.nass || '').split(' ').includes(k)),
    bruch: (j, k) => !neu(j, k === 'federv' ? 'federnv' : 'federn') && offen(j).some((t) => t.bruch === k),
    belag: (j, k = '') => { const t = offen(j).find((x) => x[`belag${k}`] !== undefined); return neu(j, `backen${k}`) ? { dick: 11, farbe: '#a8815a' } : { dick: t ? Math.max(1.5, t[`belag${k}`] * 2) : 8, farbe: t && t.glas ? '#4a4038' : '#8a6a4a' }; },
  };
})();
