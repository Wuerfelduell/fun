/* Scheibenbremse hinten an 26 Autos, dazu die Feststellbremse in drei Bauarten.
   Gezeichnet ist das linke Hinterrad von außen, vorn ist links. Der Sattel sitzt hier vor der Achse, damit man die Bremse nicht mit der vorderen verwechselt.
   Prüfungen, Beschwerden und Fehler stehen in hinterfaelle.js, die Spiele in hinterspiele.js. Die Trommeln stehen in trommel.js. */
window.Hbremse = (() => {
  const { box, disc, ring, P, L, hose, rays, gear } = Zeichne, { tester } = Niveau, { zugfeder, um } = Trommel, O = '#23282b', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', ALU = 'url(#mAlu)', SCHEIBE = 'url(#mScheibe)', LOCH = '#14181a', KUNST = '#262c2f', ROST = '#9a5a2c', z = (n) => +n.toFixed(1);
  const weg = (j, k) => !!j && !!j.raus && j.raus.includes(k);
  /* d        Bremsscheibe hinten in mm: neu, Mindestdicke, Durchmesser
     fest     Feststellbremse: hebel (ein Seil zieht am Sattel einen Hebel, der den Kolben hinausdrückt), topf (zwei kleine Backen im Topf der Scheibe),
              motor (ein Elektromotor am Sattel), leer (sie wirkt vorn)
     sattel   fest: Er steht still und hat Kolben auf beiden Seiten. Sonst schwimmt er auf zwei Bolzen
     fuss     man tritt sie mit dem linken Fuß      topf  Innendurchmesser der kleinen Trommel
     schraube hinten im Sattel steckt eine Stellschraube für die Feststellbremse
     luft     innenbelüftet      alu  Sattel aus Leichtmetall      steh  Stehbolzen mit Muttern statt Radschrauben
     nm       Schrauben von Sattel und Träger, wo nachgelesen */
  const TAB = {
    golf4: { d: [9, 7, 232], fest: 'hebel' }, octavia: { d: [10, 8, 253], fest: 'hebel' }, focus: { d: [11, 9, 271], fest: 'hebel', steh: 1 }, mini: { d: [10, 8, 259], fest: 'hebel' },
    mx5: { d: [9, 8, 231], fest: 'hebel', schraube: 1, steh: 1 }, rx8: { d: [18, 16, 302], fest: 'hebel', schraube: 1, steh: 1, luft: 1, alu: 1 }, alfa147: { d: [10, 9, 251], fest: 'hebel' }, civic: { d: [9, 8, 239], fest: 'hebel', steh: 1 }, berlingo: { d: [12, 10, 268], fest: 'hebel', lager: 1 },
    t4: { d: [12, 10, 280], fest: 'hebel' }, t5: { d: [21, 19, 294], fest: 'hebel', luft: 1 }, mustang: { d: [19, 17.4, 300], fest: 'hebel', steh: 1, luft: 1, nm: [33, 90] }, prius: { d: [9, 7, 259], fest: 'hebel', fuss: 1, steh: 1 },
    golf7: { d: [10, 8, 272], fest: 'motor' }, passat: { d: [12, 10, 286], fest: 'motor', nm: [35, 90] }, superb: { d: [12, 10, 300], fest: 'motor', nm: [35, 90] }, a4: { d: [12, 10, 300], fest: 'motor', alu: 1 }, model3: { d: [20, 18, 335], fest: 'motor', steh: 1, luft: 1, alu: 1, schirm: 1, nm: [27, 83] },
    e46: { d: [19, 17.4, 294], fest: 'topf', topf: 160, luft: 1 }, e90: { d: [20, 18.4, 300], fest: 'topf', topf: 160, luft: 1 }, w204: { d: [9, 7, 278], fest: 'topf', topf: 164, fuss: 1 }, s211: { d: [10, 8, 300], fest: 'topf', topf: 164, fuss: 1 },
    w124: { d: [9, 7.3, 258], fest: 'topf', topf: 164, fuss: 1, sattel: 'fest' }, p911: { d: [28, 26, 330], fest: 'topf', topf: 180, sattel: 'fest', luft: 1, alu: 1, loch: 1 }, v70: { d: [11, 10, 288], fest: 'topf', topf: 178 },
    c300: { d: [22, 20.5, 320], fest: 'topf', topf: 180, fuss: 1, steh: 1, luft: 1, nm: [31, 115] }, ptcruiser: { d: [9, 7.3, 270], fest: 'topf', topf: 172, steh: 1 }, ram: { d: [22, 20.4, 352], fest: 'topf', topf: 210, fuss: 1, steh: 1, luft: 1 }, astra: { d: [10, 8, 240], fest: 'topf', topf: 160 },
    xantia: { d: [9, 7, 224], fest: '', sattel: 'fest' }, v240: { d: [9.6, 8.4, 281], fest: 'topf', topf: 160, sattel: 'fest' }, wj: { d: [10, 8.5, 305], fest: 'topf', topf: 195, steh: 1, nm: [35, 100] }, e30: { d: [10, 8.4, 258], fest: 'topf', topf: 160 }, panda: { d: [11, 9.2, 240], fest: 'hebel' }, zafira: { d: [10, 8, 264], fest: 'hebel' },
    sprinter: { d: [16, 14, 272], fest: 'topf', topf: 172 },
  };
  const LEER = { d: [10, 8, 260], fest: '' }, B = (c) => TAB[c.id] || LEER, hat = (c) => !!TAB[c.id], art = (...a) => (c) => hat(c) && a.includes(B(c).fest);
  const hebel = art('hebel'), topf = art('topf'), motor = art('motor'), hand = art('hebel', 'topf'), stehend = (c) => B(c).sattel === 'fest', schwimmt = (c) => hat(c) && !stehend(c);
  /** Zieht man die Feststellbremse mit dem Fuß? Gilt auch für Autos mit Trommeln */
  const fuss = (c) => !!B(c).fuss || Trommel.T(c).zug === 'Fußpedal';
  const M = [212, 206], [MX, MY] = M, { pol, bogen } = um(...M);
  /* Halbmesser im Bild: Scheibe, Topf (bei kleinen Backen etwas größer als in echt, damit man sie sieht), Nabe, Lochkreis. E ist der linke Rand der Scheibe, I der innere Rand der Beläge */
  const R = (c) => z(94 + (B(c).d[2] - 224) / 128 * 28), TOPF = (c) => (topf(c) ? z(R(c) * Math.min(.72, 1.17 * B(c).topf / B(c).d[2])) : 50), NABE = (c) => (topf(c) ? 38 : 42), LK = (c) => (topf(c) ? 28 : 31), E = (c) => MX - R(c), I = (c) => Math.max(TOPF(c) + 11, R(c) - 44);

  // ---------- Was am Auftrag krank aussieht ----------
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].hb && !Spiel.geloest(v)).map((v) => FEHLER[v.fehler].hb) : []);
  const neu = (j, k) => !!j && (k === 'nabe' ? (j.done || []).includes('c:bremsh.scheibe') : !!((j.neu && j.neu[`bremsh.${k}`]) || (j.done && j.done.includes(`c:bremsh.${k}`)))); // den Rost auf der Nabe holt nur die Bürste herunter
  /** Aussehen eines Teils aus dem Feld hb.bild am Fehler, etwa rost, stein oder bruch. Ein neues oder überholtes Teil ist wieder in Ordnung */
  const sieht = (j, k) => (neu(j, k) ? '' : (offen(j).map((h) => (h.bild || {})[k]).find(Boolean) || ''));

  // ---------- Hintergrund: Achse, Radträger, Nabe ----------
  const gewinde = (c) => Array.from({ length: c.bolzen }, (_, i) => pol(LK(c), i * 360 / c.bolzen - 90)), sechseck = (r, f = STAHL) => P(Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${pol(r, i * 60 + 30)}`).join('') + 'Z', f);
  /** Steckt das Radlager in der Scheibe? Dann hält sie eine einzige Mutter auf dem Achszapfen. */
  const imLager = (c) => !!B(c).lager;
  const mitte = (c) => (imLager(c) ? disc(MX, MY, 18, STAHL) + sechseck(13, '#aab4b8') + disc(MX, MY, 5, '#59646a', 1) : c.heck || c.allrad ? disc(MX, MY, 17, GUSS) + sechseck(12) + disc(MX, MY, 5, '#8b969b', 1) : disc(MX, MY, 17, '#aab4b8') + ring(MX, MY, 11, 1.6, '#59646a'));
  /** Ohne Scheibe bleibt nur der Zapfen übrig, auf dem das Lager gesessen ist */
  const zapfen = disc(MX, MY, 42, GUSS) + [45, 135, 225, 315].map((w) => disc(...pol(33, w), 5, STAHL)).join('') + disc(MX, MY, 22, STAHL) + ring(MX, MY, 17, 1.4, 'rgba(255,255,255,.5)') + disc(MX, MY, 12, '#aab4b8') + ring(MX, MY, 8.500, 1.2, '#59646a');
  const nabe = (c, rost) => imLager(c) ? zapfen : disc(MX, MY, NABE(c), STAHL) + (rost ? ring(MX, MY, LK(c), 15, ROST) + ring(MX, MY, LK(c), 9, '#7d441f') + [20, 96, 170, 250, 316].map((w) => { const [x, y] = pol(LK(c), w); return disc(x, y, 4, '#b8763c', .8); }).join('') : ring(MX, MY, NABE(c) - 5, 1.4, 'rgba(255,255,255,.5)')) + mitte(c) + gewinde(c).map(([x, y]) => (B(c).steh ? disc(x, y, 6, '#c6ced1') + disc(x, y, 3, '#59646a', 1) : disc(x, y, 5, LOCH))).join('');
  /** Woran der Radträger hängt, je nach Bauart der Hinterachse */
  function achse(c) {
    const a = Achsen.HB(c);
    if (a === 'starr') return P('M-5 292L196 236v24L-5 318Z', '#59646a') + P('M226 170L262 52l22 6L256 178Z', '#3a4448') + P('M243 116L262 52l22 6L265 122Z', STAHL) + disc(MX, MY, 74, GUSS) + [45, 135, 225, 315].map((w) => { const [x, y] = pol(60, w); return disc(x, y, 6, STAHL); }).join('');
    if (/verbund|laengs|schraeg/.test(a)) return P('M-5 214L150 168L246 160V252L150 262L-5 276Z', GUSS) + L('M-5 232L150 186M-5 262L150 246', 'rgba(255,255,255,.25)', 3) + disc(MX, MY, 66, GUSS);
    return P('M196 170L276 58l22 12L242 184Z', GUSS) + disc(288, 62, 13, '#2a2f32') + disc(288, 62, 5, STAHL) + P('M198 240L170 366h26L238 244Z', GUSS) + disc(183, 362, 14, '#2a2f32') + disc(183, 362, 5, STAHL) + P('M-5 236L170 208v18L-5 262Z', '#59646a') + disc(MX, MY, 66, GUSS);
  }
  function grundbild(c, j) {
    const r = R(c), e = E(c), loch = [160, 200].map((w) => pol(r - 26, w));
    return Zeichne.grund() + P('M-5 34H365V126Q314 66 212 66T-5 132Z', '#59625f') + achse(c) + P(bogen(40, r - 12, 148, 212), GUSS) + loch.map(([x, y]) => disc(x, y, 6, LOCH)).join('')
      + hose(stehend(c) ? `M64 58Q36 96 ${pol(r + 14, 206)}` : `M64 58Q40 118 ${z(e - 26)} 150`, 7, '#1f2426') + nabe(c, sieht(j, 'nabe') === 'rost') + (weg(j, 'bremsh.service') ? dienst(c, j) : '');
  }

  // ---------- Teile ----------
  /** Schutzblech hinter der Scheibe. Bei Backen im Topf ist es zugleich die Ankerplatte */
  function blech(c, j) {
    const r = R(c) + 9, k = sieht(j, 'blech'), voll = topf(c), f = k === 'rost' ? '#8a5a38' : '#8b969b';
    const p = voll ? P(bogen(44, r, 216, 504) + bogen(44, R(c) - 16, 144, 216), f) : P(bogen(52, r, 216, 504), f);
    return p + `<g fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2"><path d="${bogen(r - 10, r - 9, 222, 498)}"/></g>` + (k === 'rost' ? [250, 320, 20, 74, 120].map((w, i) => { const [x, y] = pol(r - 3, w); return `<path d="M${x - 9} ${y - 3}l6 -5l8 3l4 7l-7 6l-9 -3z" fill="${i % 2 ? '#5e3519' : '#a7612c'}"/>`; }).join('') : '')
      + (k === 'krumm' ? P(bogen(r - 3, r + 11, 14, 44), '#c5ccd0') : '') + (k === 'stein' ? stein(c) : '');
  }
  const stein = (c) => { const [x, y] = pol(R(c) + 4, 52); return `<path d="M${x - 7} ${y + 1}l4 -7l8 -1l4 6l-4 7l-8 1z" fill="#c9b48a" stroke="${O}" stroke-width="1.6"/>`; };
  /** Handbremsseil. Am Hebel zieht es außen am Sattel, bei Backen im Topf endet es unten in einem Spreizschloss */
  function seil(c, j) {
    const e = E(c), riss = sieht(j, 'seil') === 'riss';
    if (hebel(c)) return hose(`M${e - 66} 404V338`, 11, '#1f2426') + box(e - 74, 316, 16, 24, 3, STAHL) + (riss ? L(`M${e - 66} 316V300l-6 -8M${e - 66} 300l5 -9M${e - 66} 300v-10`, '#c6ced1', 1.8) : L(`M${e - 66} 318V268`, O, 5) + L(`M${e - 66} 318V268`, '#c6ced1', 3) + disc(e - 66, 266, 6, '#c9a24a'));
    const y = MY + TOPF(c) - 14, [x1, y1] = pol(R(c) + 8, 112), ohne = weg(j, 'bremsh.blech');
    return hose(ohne ? `M-6 388Q120 384 ${MX - 4} ${y + 12}` : `M-6 388Q${z(x1 - 60)} 386 ${x1} ${y1}`, 10, '#1f2426') + (ohne ? '' : disc(MX, y + 13, 8, '#1f2426') + disc(MX, y + 13, 3.5, '#4a555a', 1)) + box(MX - 17, y - 9, 34, 15, 3, STAHL) + disc(MX - 9, y - 1.5, 4, '#59646a', 1.2) + disc(MX + 9, y - 1.5, 4, '#59646a', 1.2);
  }
  /** Kleine Bremsbacke im Topf. s = 1 rechts (hinten), -1 links (vorn) */
  function backe(c, s, zustand) {
    const [a, b] = s > 0 ? [-76, 76] : [104, 256], t = TOPF(c) - 2, lose = zustand === 'lose' && s > 0, f = zustand === 'glatt' ? '#4a3a2e' : zustand === 'rost' ? '#8a4a22' : '#8a6a4a';
    return P(bogen(45, t - 7, a, b), zustand === 'rost' ? '#8a5a38' : '#7d888d') + P(bogen(t - 9, t - 6, a - 1, b + 1), '#aab4b8') + (lose ? P(bogen(t - 6, t, a + 8, a + 58), f) + `<g transform="translate(7 9)">${P(bogen(t - 6, t, a + 66, b - 8), f)}</g>` : P(bogen(t - 6, t, a + 8, b - 8), f));
  }
  const backen = (c, j) => { const k = sieht(j, 'backen'); return backe(c, -1, k) + backe(c, 1, k); };
  /** Zugfedern, Haltefedern und oben das Stellrad mit seinen zwei Gewindehülsen */
  function federn(c, j) {
    const t = TOPF(c), y = MY - t + 12, zu = sieht(j, 'federn') === 'bruch', a = pol(t - 13, 232), b = pol(t - 13, 308);
    return box(MX - 27, y - 5, 54, 10, 3, '#aab4b8') + gear(MX, y, 11, 14, '#c9a24a', .28) + (zu ? L(`M${a}l14 5M${b}l-9 8`, O, 5) + L(`M${a}l14 5M${b}l-9 8`, '#c6ced1', 2.6) : zugfeder([a[0], a[1] + 4], [b[0], b[1] + 4], 12, 4)) + zugfeder(pol(t - 12, 128), pol(t - 12, 52), 12, 4)
      + [0, 180].map((w) => { const [x, yy] = pol(t - 13, w); return disc(x, yy, 8, '#aab4b8') + box(x - 5, yy - 1.5, 10, 3, 1, O); }).join('');
  }
  function scheibe(c, j) {
    const r = R(c), h = TOPF(c) + 5, k = sieht(j, 'scheibe'), t = B(c), [sx, sy] = pol(LK(c) + 3, c.bolzen === 4 ? 45 : 18);
    return disc(MX, MY, r, SCHEIBE) + [.93, .8, .68].map((q) => ring(MX, MY, Math.max(h + 4, r * q), .8, 'rgba(0,0,0,.18)')).join('')
      + (t.loch ? [0, 1, 2].map((i) => rays(MX, MY, 14, () => `<circle cx="${i * 5 - 5}" cy="${z(-(h + 8 + (r - h - 14) * (i + .5) / 3))}" r="2.600" fill="${LOCH}"/>`)).join('') : '') + (t.luft ? ring(MX, MY, r - 1.5, 2.6, '#59646a') : '')
      + (k === 'rost' ? ring(MX, MY, (r + h) / 2, r - h - 2, ROST) + ring(MX, MY, (r + h) / 2 + 3, 9, '#c5ccd0') + ring(MX, MY, r - 4, 5, '#6d3a1c') : k === 'riefen' ? [.95, .9, .84, .77, .7].map((q) => ring(MX, MY, Math.max(h + 3, r * q), 1.6, '#4f5a5f')).join('') : ring(MX, MY, r - 2, 2, 'rgba(120,70,30,.55)'))
      + disc(MX, MY, h, GUSS) + ring(MX, MY, h - 4, 1.4, 'rgba(255,255,255,.28)') + disc(MX, MY, 19, '#59646a') + mitte(c) + gewinde(c).map(([x, y]) => (t.steh ? disc(x, y, 6, '#c6ced1') + disc(x, y, 3, '#59646a', 1) : disc(x, y, 5.4, LOCH))).join('') + (t.steh || t.lager ? '' : disc(sx, sy, 5, STAHL) + L(`M${sx - 3} ${sy}h6M${sx} ${sy - 3}v6`, O, 1.4));
  }
  const TURM = [[137, 149], [211, 223]];
  function traeger(c, j) {
    const r = R(c), rost = sieht(j, 'traeger') === 'rost';
    return P(bogen(r + 3, r + 14, 139, 221), GUSS) + TURM.map(([a, b]) => P(bogen(I(c) - 3, r + 14, a, b), GUSS)).join('') + [150, 210].map((w) => { const [x, y] = pol((I(c) + r) / 2, w); return `<g transform="translate(${x} ${y}) rotate(${w - 180})">${box(-15, -4, 30, 8, 2, rost ? '#a7612c' : '#d6dde0')}</g>`; }).join('');
  }
  /** Führungsbolzen in ihren Gummibälgen. Ist der Träger ab, liegen sie unten auf dem Tuch */
  function fuehrung(c, j) {
    const r = R(c), rost = sieht(j, 'fuehrung') === 'rost', f = rost ? '#8a4a22' : '#dfe5e7';
    if (weg(j, 'bremsh.traeger')) return [250, 304].map((x, i) => box(x, 372, 46, 9, 3, f) + box(x + 30, 367, 20, 19, 5, '#1f2426') + (i ? '' : '')).join('');
    return [143, 217].map((w) => { const [x, y] = pol(r + 2, w); return disc(x, y, 12, '#1f2426') + ring(x, y, 9, 1.6, '#4a555a') + disc(x, y, 6, f) + box(x - 4, y - 1.5, 8, 3, 1, '#59646a'); }).join('');
  }
  function belag(c) {
    const r = R(c), i = I(c), m = (i + r) / 2; return P(bogen(i, r - 3, 152, 208), '#7b5a48') + P(bogen(i + 5, r - 6, 150, 210), '#2c3235') + [150, 210].map((w) => { const [x, y] = pol(m, w); return `<g transform="translate(${x} ${y}) rotate(${w - 180})">${box(-8, -5, 16, 10, 2, '#2c3235')}</g>`; }).join('') + P(bogen(m - 1.5, m + 1.5, 162, 198), '#4a555a');
  }
  /** Festsattel: ein Block, der still steht. Durch das Fenster sieht man die Rücken der Beläge */
  const FENSTER = [158, 202];
  function festsattel(c) {
    const r = R(c), i = I(c), f = B(c).alu ? '#3a4246' : GUSS, [a, b] = FENSTER;
    return `<path d="${bogen(i - 7, r + 20, 146, 214)}${bogen(i + 3, r + 2, a, b)}" fill="${f}" fill-rule="evenodd" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` + [152, 208].map((w) => { const [x, y] = pol(r + 8, w), [u, v] = pol(i + 5, w); return disc(x, y, 6, STAHL) + disc(x, y, 2.6, LOCH, 1) + disc(u, v, 6, STAHL) + disc(u, v, 2.6, LOCH, 1); }).join('') + P(bogen(r + 9, r + 14, 164, 196), 'rgba(255,255,255,.18)', 0);
  }
  /** Haltestifte mit der Kreuzfeder (nur am Festsattel) */
  function stifte(c) {
    const r = R(c), [a, b] = [166, 194].map((w) => [pol(I(c), w), pol(r + 5, w)]);
    return P(`M${a[1][0] + 14} ${a[1][1] + 6}L${b[0][0] - 8} ${b[0][1] - 5}l6 5L${a[1][0] + 6} ${a[1][1] + 14}Z`, '#dfe5e7', 1.4) + P(`M${b[1][0] + 14} ${b[1][1] - 6}L${a[0][0] - 8} ${a[0][1] + 5}l6 -5L${b[1][0] + 6} ${b[1][1] - 14}Z`, '#c6ced1', 1.4) + [a, b].map(([p, q]) => L(`M${p}L${q}`, O, 7) + L(`M${p}L${q}`, '#dfe5e7', 4) + disc(...q, 5, '#c9a24a', 1.4)).join('');
  }
  /** Schwimmsattel: links der Zylinder, rechts die zwei Finger, die von außen auf den Belag drücken */
  function sattel(c, j) {
    if (stehend(c)) return festsattel(c);
    const r = R(c), e = E(c), f = B(c).alu ? ALU : GUSS, k = sieht(j, 'sattel'), zy = z(MY);
    const zylinder = box(e - 60, zy - 33, 54, 66, 12, f) + [-50, -42, -34].map((x) => L(`M${e + x} ${zy - 30}V${zy + 30}`, 'rgba(0,0,0,.28)', 1.8)).join('') + box(e - 30, zy - 46, 9, 16, 3, '#c9a24a') + disc(e - 25.5, zy - 47, 4, '#1f2426', 1.2);
    const bruecke = P(bogen(r - 12, r + 17, 153, 207), f) + [[156, 172], [188, 204]].map(([a, b]) => P(bogen(I(c) + 6, r - 8, a, b), f)).join('') + P(bogen(r - 13, r - 3, 155, 205), f, 0) + [[137, 155], [205, 223]].map(([a, b]) => P(bogen(r - 9, r + 15, a, b), f)).join('') + P(bogen(r + 8, r + 12, 158, 202), 'rgba(255,255,255,.3)', 0);
    const nass = k === 'nass' ? `<path d="M${e - 22} ${zy + 28}q-8 16 0 22t8 -6t-8 -16z" fill="#e0c04a" stroke="${O}" stroke-width="1.2"/>` : '';
    return zylinder + (hebel(c) ? hebelbild(c, k) : '') + bruecke + nass;
  }
  /** Hebel der Handbremse am Sattel, mit seiner Rückholfeder */
  function hebelbild(c, k) {
    const e = E(c), rost = k === 'rost', x = e - 40, y = 224;
    return P(`M${e - 30} 236L${e - 56} 330h-22l6 -14L${e - 48} 236Z`, '#6b767a') + L(`M${x} ${y}L${e - 66} 264`, O, 15) + L(`M${x} ${y}L${e - 66} 264`, rost ? '#8a4a22' : '#aab4b8', 11) + disc(x, y, 13, rost ? '#6d3a1c' : STAHL) + ring(x, y, 9, 3.4, rost ? '#a7612c' : '#c6ced1') + disc(x, y, 4, LOCH, 1) + disc(e - 66, 264, 5, STAHL, 1.4) + (B(c).schraube ? disc(e - 48, 186, 7, '#c9a24a', 1.6) + P(`M${e - 51} 186l1.500 -2.600h3l1.500 2.600l-1.500 2.600h-3z`, LOCH, 0) : '');
  }
  /** Stellmotor der elektrischen Parkbremse, außen am Zylinder angeschraubt */
  function stellmotor(c, j) {
    const e = E(c), nass = sieht(j, 'motor') === 'wasser', liegt = weg(j, 'bremsh.sattel');
    return `<g transform="translate(${liegt ? z(110 - e) : 0} ${liegt ? 146 : 0})">` + box(e - 92, 184, 40, 62, 10, KUNST) + box(e - 84, 168, 24, 20, 4, '#59656a') + (liegt ? '' : L(`M${e - 72} 168V148`, '#3a4448', 6)) + disc(e - 72, 228, 11, '#3a4246', 1.4) + disc(e - 72, 202, 8, '#3a4246', 1.4) + [190, 240].map((y) => disc(e - 54, y, 5, STAHL)).join('') + (nass ? `<path d="M${e - 78} 246q-6 12 0 16t6 -4t-6 -12zM${e - 66} 248q-5 9 0 13t5 -4t-5 -9z" fill="#8fc0d8" stroke="${O}" stroke-width="1.2"/>` : '') + '</g>';
  }
  /** Kabel vom Radhaus zum Stellmotor, mit Stecker. Es hängt frei, wenn Motor oder Sattel weg sind */
  const kabel = (c, j) => { const e = E(c), frei = weg(j, 'bremsh.motor') || weg(j, 'bremsh.sattel'); return hose(`M24 58Q8 130 ${z(e - 76)} 172`, 6, '#3a4448') + box(z(e - 85), frei ? 166 : 160, 20, 24, 4, '#59656a') + L(`M${z(e - 80)} ${frei ? 172 : 166}v12M${z(e - 75)} ${frei ? 172 : 166}v12M${z(e - 70)} ${frei ? 172 : 166}v12`, '#3a4448', 1.4); };
  /** Der Tester am Diagnosestecker. Beim Tesla macht das der Bildschirm im Auto */
  const dienst = (c, j) => { const los = weg(j, 'bremsh.service'), titel = B(c).schirm ? 'Bildschirm' : 'Parkbremse'; return tester(262, 336, titel, los ? 'Service' : 'Betrieb', los ? 1 : 0); };

  // ---------- Baugruppe ----------
  const RAD = 'hachse.rad', q = (k) => `bremsh.${k}`, nm = (c, i) => (B(c).nm || [35, 75])[i], sbc = (c) => (window.Sbc && Sbc.hat(c) ? ['sbc.druck'] : []);
  SCENES.bremsh = {
    name: 'Scheibenbremse hinten', lift: 1, wenn: hat, need: RAD, bg: grundbild,
    teile: [
      { id: 'blech', name: 'Schutzbleche hinten (Paar)', nenn: (c) => (topf(c) ? 'Ankerbleche hinten (Paar)' : 'Schutzbleche hinten (Paar)'), d: blech, need: (c) => [RAD, q('scheibe'), ...(topf(c) ? [q('federn'), q('backen')] : [])], bolts: (c) => [225, 315, 45].map((w) => pol(topf(c) ? 50 : 62, w)), nm: 10, min: 40, preis: 46, fit: 'bau', lager: 1,
        hinweis: (c) => (topf(c) ? 'Eine Platte aus Stahlblech. Sie hält Wasser und Steine von der Scheibe fern, und an ihr hängen die kleinen Backen der Feststellbremse.' : 'Ein dünnes Blech hinter der Scheibe. Es hält Wasser und Steine fern. Zwischen Blech und Scheibe ist nur ein schmaler Spalt.'),
        tun: { id: 'biegen', label: 'Steine herausholen, Blech gerade biegen', min: 12, immer: 1, offen: [RAD], danach: 'Rundherum passt ein Finger zwischen Blech und Scheibe, und beim Drehen ist es still.' } },
      { id: 'seil', name: 'Handbremsseile hinten (Paar)', wenn: hand, nenn: (c) => (fuss(c) ? 'Seile der Feststellbremse hinten (Paar)' : 'Handbremsseile hinten (Paar)'), d: seil, need: (c) => (topf(c) ? [RAD, q('scheibe'), q('federn'), q('backen')] : [RAD]), bolts: (c) => (topf(c) ? [[MX - 26, z(MY + TOPF(c) - 14)]] : [[z(E(c) - 66), 328]]), nm: 8, min: 45, preis: 48, fit: 'bau', lager: 1,
        hinweis: 'Ein Drahtseil in einer Hülle. An den Enden sitzen Gummikappen. Sind sie rissig, rinnt Wasser hinein, und das Seil rostet oder friert fest.', tun: { id: 'zug', label: (c) => (fuss(c) ? 'Feststellbremse einstellen' : 'Handbremse einstellen'), min: 12, immer: 1, muss: 'fahren', danach: 'Nach fünf Zähnen ist sie fest, und gelöst drehen beide Räder frei.' } },
      { id: 'backen', name: 'Backen der Feststellbremse (Satz)', wenn: topf, d: backen, need: [RAD, q('scheibe'), q('federn')], min: 25, preis: 38, fit: 'mm', lager: 1, hinweis: 'Vier kleine Backen, sie halten nur das stehende Auto. Beim Fahren reiben sie nie, darum halten sie meist länger als das Auto. Kaputt gehen sie vom Rost.',
        tun: { id: 'stellrad', label: 'Durch das Loch am Stellrad einstellen', min: 15, immer: 1, muss: 'stellrad', danach: 'Zudrehen, bis das Rad steht, dann ein paar Zähne zurück. Beide Räder drehen gerade frei.' } },
      { id: 'federn', name: 'Federn und Stellräder (Satz)', wenn: topf, d: federn, need: [RAD, q('scheibe')], min: 12, preis: 18, fit: 'mm', lager: 1, norm: 1, klein: 1, hinweis: 'Zwei Zugfedern holen die Backen zurück. Oben sitzt ein Rad auf einem Gewinde: Dreht man es, rücken die Backen auseinander.' },
      { id: 'scheibe', name: 'Bremsscheiben hinten (Satz)', nenn: (c) => (imLager(c) ? 'Bremsscheiben mit Radlager (Satz)' : 'Bremsscheiben hinten (Satz)'), d: scheibe, need: (c) => [RAD, q(stehend(c) ? 'sattel' : 'traeger')], bolts: (c) => (imLager(c) ? [[MX, MY]] : B(c).steh ? [] : [pol(LK(c) + 3, c.bolzen === 4 ? 45 : 18)]), nm: (c) => (imLager(c) ? 200 : 5), min: 12, preis: (c) => (imLager(c) ? 164 : 78), fit: 'mm', lager: 1, hinweis: (c) => (imLager(c) ? 'Nabe, Radlager und der Magnetring fürs ABS stecken in der Scheibe. Unter der Fettkappe hält sie eine einzige Mutter, und die kommt jedes Mal neu.' : topf(c) ? 'Außen reiben die Beläge, innen im Topf die kleinen Backen der Feststellbremse. Sitzt sie fest, dreht man zuerst das Stellrad zurück.' : 'Hinten bremst ein Auto weniger als vorn. Darum rostet diese Scheibe leichter, vor allem bei kurzen Wegen.'),
        tun: { id: 'nabe', label: 'Nabe und Scheibe innen blank bürsten', wenn: (c) => !imLager(c), min: 15, lose: 1, danach: 'Die Nabe ist blank. Die Scheibe liegt rundherum satt an.' } },
      { id: 'traeger', name: 'Sattelträger hinten', wenn: schwimmt, d: traeger, need: [RAD, q('sattel'), q('belag')], bolts: (c) => [143, 217].map((w) => pol(I(c) + 8, w)), nm: (c) => nm(c, 1), min: 15, preis: 52, fit: 'mm', lager: 1, hinweis: 'Ein Rahmen aus Guss. In seinen Schächten gleiten die Beläge auf zwei Blechen, in seinen Bohrungen die Führungsbolzen.',
        tun: { id: 'schacht', label: 'Schächte entrosten, neue Haltebleche einlegen', min: 20, lose: 1, stoff: 'rost', danach: 'Unter den Blechen ist kein Rost mehr. Die Beläge fallen fast von selbst in die Schächte.' } },
      { id: 'fuehrung', name: 'Führungsbolzen mit Manschetten (Satz)', wenn: schwimmt, d: fuehrung, need: [RAD, q('sattel')], min: 12, preis: 16, fit: 'mm', lager: 1, norm: 1, klein: 1, hinweis: 'Auf zwei glatten Bolzen rutscht der Sattel hin und her. So drückt ein einziger Kolben beide Beläge an. Die Gummibälge halten Wasser und Schmutz draußen.',
        tun: { id: 'gleiten', label: 'Bolzen blank machen und mit Silikonfett einsetzen', min: 15, lose: 1, stoff: 'fett', danach: 'Der Sattel gleitet mit einem Finger hin und her.' } },
      { id: 'belag', name: 'Bremsbeläge hinten (Satz)', d: belag, need: (c) => [RAD, q(stehend(c) ? 'stifte' : 'sattel')], min: 12, preis: 32, fit: 'mm', lager: 1, toolrein: 'kolben', hinweis: 'Vier Stück für die ganze Achse. Unter 2 mm Belag ist Schluss. Der innere sitzt am Kolben und wird meist zuerst dünn.',
        tun: { id: 'kerbe', label: 'Beläge neu einsetzen, Nase in die Kerbe', wenn: hebel, min: 12, lose: 1, danach: 'Die Nase hinten am Belag steckt in der Kerbe vom Kolben. Er kann sich nicht mehr mitdrehen.' } },
      { id: 'sattel', name: 'Bremssattel hinten', d: sattel, need: (c) => [RAD, ...(stehend(c) ? [q('belag')] : []), ...(motor(c) ? [q('service')] : []), ...sbc(c)], bolts: (c) => (stehend(c) ? [152, 208].map((w) => pol(R(c) + 8, w)) : [143, 217].map((w) => pol(R(c) + 2, w))), nm: (c) => (stehend(c) ? nm(c, 1) : nm(c, 0)), min: 18, preis: (c) => (stehend(c) ? 158 : hebel(c) ? 142 : 124), fit: 'bau', nass: 0,
        hinweis: (c) => (stehend(c) ? 'Er steht still und drückt mit Kolben von beiden Seiten. Führungsbolzen braucht er keine.' : hebel(c) ? 'Ein Kolben, zwei Aufgaben: Beim Bremsen schiebt ihn die Flüssigkeit, beim Parken der Hebel. Im Kolben steckt ein Gewinde, das sich selbst nachstellt, wenn die Beläge dünner werden.' : motor(c) ? 'Im Kolben steckt eine Spindel mit einer Mutter. Der Motor dreht sie, und die Mutter drückt den Kolben an die Scheibe. Dort bleibt sie auch ohne Strom stehen.' : 'Ein Kolben drückt den inneren Belag an, und der Sattel zieht den äußeren nach.'),
        tun: { id: 'hebel', label: (c) => (B(c).schraube ? 'An der Stellschraube einstellen' : 'Hebel entrosten und gangbar machen'), wenn: hebel, min: 25, immer: 1, offen: [RAD], stoff: 'rost', danach: (c) => (B(c).schraube ? 'Hineingedreht, bis die Beläge gerade anliegen, dann ein kleines Stück zurück. Das Rad dreht frei.' : 'Der Hebel schnappt von selbst zurück bis an seinen Anschlag.') } },
      { id: 'stifte', name: 'Haltestifte und Kreuzfedern (Satz)', wenn: stehend, d: stifte, need: [RAD], min: 8, preis: 14, fit: 'mm', lager: 1, norm: 1, klein: 1, hinweis: 'Zwei Stifte halten die Beläge im Sattel. Die Feder drückt sie nieder, damit nichts klappert.' },
      { id: 'motor', name: 'Stellmotor der Parkbremse', wenn: motor, d: stellmotor, need: [RAD, q('service')], bolts: (c) => [190, 240].map((y) => [z(E(c) - 54), y]), nm: 12, min: 20, preis: 126, fit: 'code', lager: 1, hinweis: 'Ein kleiner Elektromotor mit einem Getriebe. Über 100 Umdrehungen vom Motor geben eine an der Spindel, darum hat er so viel Kraft.' },
      { id: 'service', name: 'Grundeinstellung der Parkbremse', wenn: motor, d: dienst, min: 6, preis: 0, tool: (c) => (B(c).schirm ? '' : 'obd2'), worte: ['Servicestellung anfahren', 'Grundeinstellung starten'], hinweis: (c) => `Zum Wechseln der Beläge muss die Mutter im Kolben ganz zurück. ${B(c).schirm ? 'Das geht am Bildschirm im Auto, mit dem Fuß auf der Bremse.' : 'Das macht der Tester.'} Danach fährt die Parkbremse einmal ganz zu und merkt sich den neuen Weg.`, eingebaut: (j) => { if (!j.done.includes('c:bremsh.service')) j.done.push('c:bremsh.service'); },
        tun: { id: 'grund', label: 'Grundeinstellung starten', min: 6, immer: 1, wenn: (c, j) => motor(c) && !weg(j, 'bremsh.service'), danach: 'Beide Motoren sind einmal ganz auf- und zugefahren. Das Steuergerät kennt den Weg wieder.' } },
    ],
  };

  // ---------- Was am Auto bleibt: [Name, Text, Fläche, Angaben] für fest.js ----------
  const rund = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, HB = (c) => Achsen.HB(c), starr = (c) => HB(c) === 'starr', arm = (c) => /verbund|laengs|schraeg/.test(HB(c)), lenker = (c) => !starr(c) && !arm(c), ohne = (k) => (c, j) => weg(j, `bremsh.${k}`);
  const FEST = [
    ['Radhaus hinten', 'Die Innenseite vom Kotflügel. Steine und Salz schlagen hier dauernd dagegen.', 'M-5 34H365V126Q314 66 212 66T-5 132Z'],
    ['Längslenker', 'Der Arm der Hinterachse. An seinem Ende sitzt die Radnabe, und an ihm sind Sattel und Schutzblech festgeschraubt.', `M-5 214L150 168L246 160V252L150 262L-5 276Z${rund(MX, MY, 66)}`, { wenn: arm, voll: 1 }],
    ['Starrachse', 'Ein Rohr von Rad zu Rad. In ihm dreht sich die Steckachse, die das Rad antreibt.', rund(MX, MY, 74), { wenn: starr }],
    ['Lenker der Starrachse', 'Er hält die Achse nach vorn und hinten. Ausgebaut wird er bei der Hinterachse.', 'M-5 292L196 236v24L-5 318Z', { wenn: starr }],
    ['Stoßdämpfer hinten', 'Er gehört zur Hinterachse und bremst nur das Federn, nicht das Rad.', 'M226 170L262 52l22 6L256 178Z', { wenn: starr }],
    ['Radträger', 'An ihm sind alle Lenker der Hinterachse festgeschraubt, und in ihm steckt das Radlager. Der Bremssattel hängt auch an ihm.', rund(MX, MY, 66), { wenn: lenker }],
    ['Lenker oben', 'Er gehört zur Hinterachse und hält den Radträger oben.', `M196 170L276 58l22 12L242 184Z${rund(288, 62, 13)}`, { wenn: lenker, voll: 1 }],
    ['Lenker unten', 'Er gehört zur Hinterachse und hält den Radträger unten.', `M198 240L170 366h26L238 244Z${rund(183, 362, 14)}`, { wenn: lenker, voll: 1 }],
    ['Lenker nach vorn', 'Er gehört zur Hinterachse. Er nimmt die Kräfte auf, die beim Bremsen und Anfahren nach vorn und hinten ziehen.', 'M-5 236L170 208v18L-5 262Z', { wenn: lenker }],
    ['Gewinde für den Bremssattel', (c) => (stehend(c) ? 'Hier schraubt man den Bremssattel an.' : 'Hier schraubt man den Sattelträger an. Beim Bremsen ziehen die Beläge mit ein paar Tausend Newton daran.'), (c) => bogen(52, R(c) - 12, 150, 210), { wenn: (c, j) => weg(j, `bremsh.${stehend(c) ? 'sattel' : 'traeger'}`) && weg(j, 'bremsh.scheibe') }],
    ['Radnabe', 'Sie sitzt im Radlager und dreht sich mit dem Rad. Auf ihr liegt die Bremsscheibe. Liegt Rost dazwischen, läuft die Scheibe schief.', (c) => rund(MX, MY, NABE(c)), { wenn: (c, j) => !imLager(c) && weg(j, 'bremsh.scheibe') }],
    ['Achszapfen', 'Er steht still. Auf ihm sitzt das Radlager, und das steckt bei diesem Auto in der Bremsscheibe.', rund(MX, MY, 26), { wenn: (c, j) => imLager(c) && weg(j, 'bremsh.scheibe') }],
    ['Bremsschlauch hinten', 'Er bringt den Druck vom Pedal zum Sattel und macht jede Bewegung der Achse mit.', (c) => (stehend(c) ? `M64 58Q36 96 ${pol(R(c) + 14, 206)}` : `M64 58Q40 118 ${z(E(c) - 26)} 150`), { strich: 16 }],
  ];

  return { TAB, B, FEST, hat, imLager, hebel, topf, motor, hand, stehend, schwimmt, fuss, M, pol, bogen, R, TOPF, E, sieht, offen, neu, NABE, LK, I, bild: { nabe, blech, seil, backe, backen, federn, scheibe, traeger, fuehrung, belag, sattel, stifte, stellmotor, kabel, festsattel } };
})();
