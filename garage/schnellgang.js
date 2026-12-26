/* Schnellgang (Volvo 240 mit dem Getriebe M46): ein fünfter Gang als eigenes kleines Getriebe hinter dem vierten.
     strang    od, das ganze Aggregat am Ende vom Schaltgetriebe
     odrive    der Schnellgang am Auto: Taste, Kabel, Gangschalter, Magnetventil, Ölwanne mit Sieb und drei Stopfen. Vorn ist im Bild links
     odinnen   derselbe Schnellgang offen auf der Werkbank: Bremsring, Federn, Kegelkupplung, Planetensatz, Freilauf, Arbeitskolben
   Zu odrive geht es über einen Knopf beim Antriebsstrang (karte.js, UNTER). Gefragt wird nach dem Feld c.schnellgang. Prüfungen und Fehler stehen in volvofaelle.js, die Spiele in volvospiele.js. */
window.Schnellgang = (() => {
  const { box, disc, ring, P, L, hose, rays, grund } = Zeichne, { lauf, rund, rad, lager, keil } = Getriebe, T = Motorbau.T, S = SCENES;
  const O = '#23282b', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', LACK = 'url(#gDunk)', NACHT = '#1d2326', DUNKEL = '#2a2f32', GOLD = '#e3b04a', GELB = '#e9c23c', BELAG = '#8a5a34';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!(j && j.raus.includes(k)), hat = (c) => !!(c && c.schnellgang);
  const vor = (s, id, ...t) => S[s].teile.splice(S[s].teile.findIndex((q) => q.id === id), 0, ...t), tipp = (x, y, b, h) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="#000" fill-opacity="0"/>`;
  const sechskant = (x, y, r, f = STAHL) => disc(x, y, r, f, 1.4) + P(`M${z(x - r * .55)} ${z(y - r * .32)}L${x} ${z(y - r * .64)}L${z(x + r * .55)} ${z(y - r * .32)}V${z(y + r * .32)}L${x} ${z(y + r * .64)}L${z(x - r * .55)} ${z(y + r * .32)}Z`, '#59646a', 1), mutter = (x, y) => sechskant(x, y, 5.5, '#c6ced1');

  /* Zustand, am Fehler im Feld od. Was dort nicht steht, ist gesund.
       lampe    1 = die Kontrolllampe geht mit der Taste an, 0 = nie, 'dauer' = sie brennt immer, 'alle' = in jedem Gang, 'ecke' = nur wenn man den Hebel fest in die Ecke drückt, 'ruettel' = sie flackert beim Rütteln
       klick    1 = das Magnetventil klickt mit
       k15, k86, k85, k87   am Sockel vom Relais: Volt vom Zündschloss, Volt bei gedrückter Taste, Ohm zum Gangschalter im vierten Gang, Ohm zum Magnetventil
       amp      Strom, den das Magnetventil zieht           zieht    0 = es bekommt Strom und bewegt sich trotzdem nicht
       druck    bar ohne und mit Schnellgang, Sekunden bis er nach dem Ausschalten wieder unten ist        heiss   bar mit Schnellgang nach einer halben Stunde Autobahn
       fahrt    'gut', 'nichts', 'rutscht', 'springt' (nach zehn Minuten), 'schlagloch', 'haengt', 'spaet', 'alle'
       hand     'frei', 'sperrt' = die Kardanwelle lässt sich rückwärts nicht drehen
       relais   'gut', 'riss', 'klebt', 'falsch'            kabel    'gut', 'bruch', 'scheuert', 'dauer'
       sieb     'sauber', 'zu', 'messing', 'belag'          rechnung 'f' = Typ F eingefüllt, 'dexron'
       kegel    'gut', 'glatt', 'duenn'                     kolben   'weich', 'hart'            freilauf 'gut', 'rutscht'            planet  'gut', 'rau' */
  const GESUND = { lampe: 1, klick: 1, k15: 12.3, k86: 12.1, k85: .3, k87: 6, amp: 2, zieht: 1, druck: [1.5, 32, 3], heiss: 31, fahrt: 'gut', hand: 'frei', relais: 'gut', kabel: 'gut', sieb: 'sauber', rechnung: 'f', kegel: 'gut', kolben: 'weich', freilauf: 'gut', planet: 'gut' };
  const offen = (j) => (j && Spiel.offene ? Spiel.offene(j).map((v) => (FEHLER[v.fehler] || {}).od).filter(Boolean) : []), werte = (j) => Object.assign({}, GESUND, ...offen(j));

  // ---------- Am Auto, von der Seite ----------
  const A = 196, am = (j) => !weg(j, 'strang.od'); // A = Höhe der Welle
  const innenraum = (an) => box(-10, -14, 380, 100, 0, '#a99d87') + L('M-10 26H370', '#fff', 1.4, .16) + box(-10, 68, 380, 18, 0, '#6b5a48') + L('M-10 69H370', '#8b7a66', 2, .8) + box(-10, 85, 380, 9, 0, '#3c4543')
    + box(238, 6, 110, 52, 8, NACHT) + T(270, 37, 'Tacho', 13, '#8d979b') + disc(322, 32, 15, an ? '#f2b632' : '#3a3220', 1.6) + T(322, 38, '5', 17, an ? O : '#7d6d45');
  const stange = () => L('M70 128L73 40', O, 9) + L('M70 128L73 40', '#8d979b', 5.5) + P('M42 86L56 62H90L104 86Z', DUNKEL) + L('M49 78H97M53 70H93', '#4f585c', 1.6);
  const getriebe = () => P('M-10 128H78V264H-10Z', ALU) + L('M8 134V258M26 134V258M44 134V258M62 134V258', O, 1.2, .3) + L('M-10 142H76', '#fff', 2.2, .35) + box(78, 122, 14, 148, 2, ALU) + P('M92 136H112V258H92Z', ALU) + L('M102 140V254', O, 1.2, .3) + mutter(85, 134) + mutter(85, 258);
  /** Das Aggregat ohne Bremsring: vorderes Gehäuse, hinteres Gehäuse, Flansch */
  const aggregat = () => P('M112 142Q112 134 120 134H192V262H178L172 270H128L122 262H112Z', ALU) + L('M124 145H184', '#fff', 2.2, .35) + L('M112 176H192M112 208H128', O, 1.2, .3) + [142, 170, 222, 252].map((y) => mutter(183, y)).join('')
    + P('M212 130H228Q240 130 248 137L300 174V218L248 255Q240 262 228 262H212Z', ALU) + L('M228 134V258M250 141V251M276 160V232', O, 1.2, .35) + L('M218 141H230Q240 142 248 149L296 183', '#fff', 2.2, .3) + [144, 248].map((y) => mutter(220, y)).join('') + lauf(300, A, 12, 17, LACK, 2) + lauf(312, A, 9, 32);
  const kardan = () => lauf(321, A, 8, 32) + P(`M329 ${A - 18}H344L356 ${A - 12}V${A + 12}L344 ${A + 18}H329Z`, DUNKEL) + disc(343, A, 7, STAHL) + lauf(354, A, 20, 13);
  /** Unten im Bild dasselbe Gehäuse, von unten gesehen */
  const vonUnten = () => box(8, 296, 344, 100, 9, '#465350') + T(38, 340, 'Von', 13, '#c5cfca') + T(38, 356, 'unten', 13, '#c5cfca') + box(72, 304, 252, 86, 7, ALU) + box(92, 312, 212, 70, 4, '#39434a');
  function bg(c, j) {
    const gdrin = !weg(j, 'kupplung.getriebe'), links = gdrin ? 104 : -10, tisch = !am(j) || !gdrin;
    return grund('#59625f') + (tisch ? box(links, 94, 380 - links, 200, 0, '#dbe1d8') + box(links, 272, 380 - links, 22, 0, 'url(#gHolz)') + L(`M${links} 272H370`, '#6b4a22', 2.4) + T(322, 288, 'Werkbank', 12, '#6b4a22') : '') + (gdrin ? L('M70 128L73 86', O, 9) + L('M70 128L73 86', '#8d979b', 5.5) : '')
      + innenraum(werte(j).lampe === 'dauer') + stange() + getriebe() + (am(j) ? '' : lauf(92, A, 22, 8)) + aggregat() + (!tisch && !weg(j, 'strang.welle') ? kardan() : '') + vonUnten();
  }
  const KNOPF = [73, 28], GANG = [31, 116], MAGNET = [150, 232], STOPFEN = { filter: [130, 347, 21], pumpe: [198, 347, 18], ventil: [264, 347, 18] }, SCHR = [[98, 318], [198, 316], [298, 318], [98, 376], [198, 378], [298, 376]];
  const knopf = () => P('M56 30Q56 10 73 10T90 30Q90 44 80 50H66Q56 44 56 30Z', DUNKEL) + L('M61 27Q62 16 72 15', '#fff', 2.4, .35) + box(63, 4, 20, 9, 3, '#8d979b') + T(73, 38, '5', 15, '#e3e7dc');
  const gangschalter = () => hose('M31 98V88', 4, '#c23a2d') + box(21, 96, 20, 13, 3, DUNKEL) + box(18, 108, 26, 13, 2, GOLD) + L('M27 108v13M36 108v13', O, 1, .4) + box(24, 121, 14, 9, 1, STAHL);
  /** Kabel: vom Hebel unter dem Teppich zum Stecker am Tunnel, von dort hinunter zum Magnetventil. blank = hier sieht man Kupfer */
  const kabel = (c, j) => { const k = werte(j).kabel, blank = k !== 'gut' && !(j && j.done.some((x) => /^(c:)?odrive\.kabel$/.test(x))); return hose('M100 78Q134 72 166 77Q190 80 190 94V104', 5, '#22282b') + L('M100 78Q134 72 166 77Q190 80 190 94V104', GELB, 1.5) + hose('M191 118Q196 158 176 188T153 216', 5, '#22282b') + L('M191 118Q196 158 176 188T153 216', GELB, 1.5)
    + (blank ? L(k === 'bruch' ? 'M141 75l5 -3M150 77l5 3' : 'M140 74q8 3 16 2', '#e08a3c', 3) : '') + box(178, 103, 26, 16, 3, '#dfe3da') + L('M186 107v8M191 107v8M196 107v8', O, 1.2, .6) + tipp(104, 64, 76, 22); };
  const magnet = () => { const [x, y] = MAGNET; return disc(x, y, 20, '#59646a') + sechskant(x, y, 17) + disc(x, y, 6, GOLD, 1.2) + L(`M${x + 1} ${y - 6}L153 216`, O, 3.4); };
  const bremsring = () => box(192, 122, 20, 148, 2, GUSS) + L('M197 128V264M207 128V264', O, 1.1, .35) + tipp(188, 122, 28, 148);
  const wanne = () => box(126, 268, 48, 14, 3, STAHL) + box(88, 308, 220, 78, 7, STAHL) + box(112, 322, 172, 50, 9, '#a5b0b4') + L('M120 330H276', '#fff', 2.6, .4) + SCHR.map(([x, y]) => mutter(x, y)).join('');
  /** Saugsieb: ein Rahmen mit feinem Geflecht. Was es gefangen hat, sieht man gleich. */
  function sieb(c, j) {
    if (!weg(j, 'odrive.wanne')) return '';
    const w = werte(j).sieb, neu = !!j && j.done.some((x) => /odrive\.sieb$/.test(x)), belag = neu ? 'sauber' : w, dreck = { zu: ['#4a3d2c', 26], messing: ['#d9b04a', 16], belag: ['#231d18', 22] }[belag];
    return box(104, 316, 188, 62, 6, '#8d979b') + box(112, 323, 172, 48, 3, '#c7b98f') + L(wieder(16, (i) => `M${z(117 + i * 10.6)} 323v48`) + wieder(6, (i) => `M112 ${327 + i * 8}h172`), '#6f6344', 1, .7) + (dreck ? wieder(dreck[1], (i) => `<ellipse cx="${118 + (i * 53) % 160}" cy="${328 + (i * 29) % 40}" rx="${belag === 'zu' ? 9 : 2.6}" ry="${belag === 'zu' ? 4 : 1.6}" transform="rotate(${(i * 47) % 180} ${118 + (i * 53) % 160} ${328 + (i * 29) % 40})" fill="${dreck[0]}" opacity=".85"/>`) : '') + mutter(108, 347) + mutter(288, 347);
  }
  const stopfen = (id) => (c, j) => { if (!weg(j, 'odrive.sieb')) return ''; const [x, y, r] = STOPFEN[id]; return disc(x, y, r + 4, '#6f7a80', 1.2) + disc(x, y, r, STAHL) + ring(x, y, r - 5, 1.4, 'rgba(0,0,0,.3)') + [-7, 7].map((d) => disc(x + d, y, 3, NACHT, 1)).join(''); };
  const ort = (id) => [STOPFEN[id].slice(0, 2)];

  S.odrive = {
    name: 'Schnellgang', lift: 1, wenn: hat, knopf: () => ['grp', 'Zum Antriebsstrang', 'strang'], bg,
    teile: [
      { id: 'gang4', name: 'Schalter vom vierten Gang', d: gangschalter, need: ['kupplung.glager'], bolts: [GANG], nm: 25, min: 20, preis: 32, fit: 'fin', hinweis: 'Er steckt oben im Getriebe und ist nur im vierten Gang geschlossen. Dann verbindet er das Relais mit Masse. Damit man an ihn herankommt, muss das Getriebe hinten ein Stück herunter.' },
      { id: 'kabel', name: 'Kabel zum Schnellgang', d: kabel, min: 35, preis: 29, fit: 'fin', hinweis: 'Es läuft vom Schalthebel unter dem Teppich zu einem Stecker am Tunnel. Von dort bringt die gelbe Ader den Strom hinunter zum Magnetventil.', tun: { id: 'flicken', label: 'Ader neu verbinden, isolieren, vom Blech weg verlegen', min: 25, stoff: 'verbinder', immer: 1, danach: 'Jede Ader hat ihre eigene Hülle, und kein Blech drückt mehr darauf.' } },
      { id: 'magnet', name: 'Magnetventil vom Schnellgang', d: magnet, bolts: [MAGNET], nm: 48, min: 15, preis: 96, fit: 'fin', nass: 'getr', hinweis: 'Spule und Ventil sind ein Teil. Bekommt es Strom, steigt der Öldruck von 1,5 auf über 30 bar.' },
      { id: 'ring', name: 'Bremsring von außen', bleibt: 1, d: bremsring, hinweis: 'Ein Ring aus Guss zwischen den beiden Gehäusen. Er dreht sich nie. An ihm hält sich die Kegelkupplung fest, solange der Schnellgang eingeschaltet ist.', tun: { id: 'losklopfen', label: 'Rundum mit dem Schonhammer abklopfen', min: 15, tool: 'hammer', danach: 'Beim achten Schlag hat es innen dumpf geklackt.' } },
      { id: 'ventil', name: 'Überdruckventil vom Schnellgang', d: stopfen('ventil'), need: ['odrive.sieb'], bolts: ort('ventil'), nm: 22, min: 12, preis: 58, fit: 'fin', nass: 'getr', hinweis: 'Eine Feder bestimmt, bei welchem Druck es aufgeht. Ein Dämpfkolben davor lässt den Druck weich ansteigen, damit der Schnellgang nicht hart zupackt.' },
      { id: 'pumpe', name: 'Ölpumpe vom Schnellgang', d: stopfen('pumpe'), need: ['odrive.sieb'], bolts: ort('pumpe'), nm: 22, min: 15, preis: 74, fit: 'fin', nass: 'getr', hinweis: 'Ein einziger kleiner Kolben. Ein Nocken auf der Welle drückt ihn bei jeder Umdrehung einmal, darum gibt es im Stand keinen Druck.' },
      { id: 'filter', name: 'Druckfilter vom Schnellgang', d: stopfen('filter'), need: ['odrive.sieb'], bolts: ort('filter'), nm: 22, min: 10, preis: 22, fit: 'fin', nass: 'getr', hinweis: 'Er sitzt hinter der Pumpe und hält fest, was durch das Sieb gerutscht ist. Ist er zu, wächst der Druck nur langsam.' },
      { id: 'sieb', name: 'Saugsieb vom Schnellgang', d: sieb, need: ['odrive.wanne'], bolts: [[108, 347], [288, 347]], nm: 6, min: 5, preis: 16, fit: 'fin', nass: 'getr', hinweis: 'Durch dieses Geflecht saugt die Pumpe ihr Öl an.', tun: { id: 'auswaschen', label: 'Sieb auswaschen und ausblasen', min: 10, stoff: 'reiniger', lose: 1, danach: 'Hält man es gegen das Licht, sieht man durch jede Masche.' } },
      { id: 'wanne', name: 'Ölwanne vom Schnellgang', d: wanne, bolts: SCHR, nm: 9, kreuz: 1, min: 15, preis: 0, nass: 'getr', hinweis: 'Eine Blechwanne, so klein wie eine Brotdose. Darüber sitzt das Saugsieb. Getriebe und Schnellgang teilen sich dasselbe Öl, darum rinnt hier alles heraus.' },
      { id: 'knopf', name: 'Schaltknauf mit Taste', d: knopf, min: 8, preis: 48, fit: 'fin', hinweis: 'Die Taste gibt dem Relais nur einen kurzen Stromstoß. Halten muss es sich danach selbst.' },
    ].map((t) => ({ wenn: hat, ...t })),
  };

  // ---------- Offen auf der Werkbank ----------
  const B = 150;
  /** Hinteres Gehäuse, aufgeschnitten: Hohlrad, Abtriebswelle, zwei Lager, Flansch */
  const hinten = () => P('M206 64H224Q240 64 250 72L330 122V178L250 228Q240 236 224 236H206Z', ALU) + P('M206 76H222Q236 76 245 83L321 131V169L245 217Q236 224 222 224H206Z', '#39434a') + lauf(262, B, 82, 13) + lager(284, B, 15, 32, 13) + lager(306, B, 12, 25, 13) + lauf(334, B, 10, 34)
    + [-1, 1].map((v) => P(`M212 ${B + v * 62}L260 ${B + v * 67}V${B + v * 52}H212Z`, STAHL) + L(wieder(7, (i) => `M${216 + i * 6} ${B + v * 52}v${-v * 5}`), O, 1.6, .8)).join('') + box(258, B - 67, 9, 134, 2, STAHL) + lauf(258, B, 14, 26, LACK);
  /** Vorderes Gehäuse, von hinten gesehen: zwei Bohrungen für die Arbeitskolben */
  const VORN = [98, 314], BOHR = [[60, 296], [136, 332]], vorneLiegt = () => disc(...VORN, 64, ALU) + ring(...VORN, 58, 2, 'rgba(0,0,0,.3)') + disc(...VORN, 21, NACHT) + ring(...VORN, 25, 4, '#8d979b') + BOHR.map(([x, y]) => disc(x, y, 18, NACHT)).join('') + [30, 100, 160, 210, 280, 340].map((g) => disc(z(VORN[0] + Math.cos(g / 57.3) * 55), z(VORN[1] + Math.sin(g / 57.3) * 55), 4, '#59646a', 1)).join('');
  const obg = (c, j) => Getriebe.bank(384) + P('M274 200L262 384H344L334 176Z', '#4b6e8c') + L('M282 214L274 378M326 196L334 378', '#7fa3bf', 2, .6) + hinten() + (weg(j, 'odinnen.vgeh') ? vorneLiegt() : '');
  const freilauf = () => lauf(236, B, 22, 25, LACK) + rund(238, B, 18, 25, 9, 0, '#e9eeef', 3.4, .85) + lauf(230, B, 6, 19);
  const planet = () => lauf(146, B, 72, 9) + keil(146, B, 20, 10) + box(212, B - 46, 6, 92, 2, '#aab4b8') + box(248, B - 46, 7, 92, 2, '#aab4b8') + [-31, 31].map((d) => rad(219, B + d, 28, 15, 3)).join('') + rad(219, B, 28, 15, -3) + [-31, 31].map((d) => disc(251.5, B + d, 3, NACHT, .8)).join('');
  /** Der Kegel: vorn Drucklager und Scheibe, hinten der Belag, der sich in den Bremsring drückt */
  const kegel = (c, j) => { const k = j && j.neu && j.neu['odinnen.kegel'] ? 'gut' : werte(j).kegel; return lauf(144, B, 15, 36, LACK, 3) + [-24, -8, 8, 24].map((d) => disc(151.5, B + d, 3.6, '#dfe6e8', 1)).join('') + lauf(159, B, 12, 62) + P(`M171 ${B - 70}L209 ${B - 78}V${B + 78}L171 ${B + 70}Z`, k === 'glatt' ? '#3d2b1e' : BELAG) + L(wieder(12, (i) => `M172 ${z(B - 64 + i * 11.6)}L208 ${z(B - 71 + i * 12.9)}`), k === 'glatt' ? '#6b5544' : '#5b3a20', k === 'duenn' ? .8 : 1.6, k === 'duenn' ? .4 : .7) + (k === 'glatt' ? L(`M180 ${B - 40}L200 ${B - 43}M178 ${B + 8}H202`, '#fff', 3, .3) : ''); };
  const bremsringinnen = () => box(174, B - 88, 24, 176, 3, GUSS) + L(`M181 ${B - 82}V${B + 82}M191 ${B - 82}V${B + 82}`, O, 1.2, .35) + L(`M178 ${B - 80}V${B + 80}`, '#fff', 1.8, .3) + [-74, 74].map((d) => disc(186, B + d, 4.4, NACHT, 1)).join('');
  const feder = (y) => { const d = `M108 ${y - 6}${wieder(8, (i) => `L${z(112 + i * 4)} ${y + (i % 2 ? -6 : 6)}`)}L144 ${y - 6}`; return L(d, O, 4.6) + L(d, '#aeb8bc', 2.6); };
  const federn = () => [-29, -10, 10, 29].map((d) => feder(B + d)).join('') + tipp(104, B - 38, 42, 76);
  const vgeh = () => P(`M50 98Q50 84 64 84H144L156 62H174V238H156L144 224H132L126 240H78L72 224H64Q50 224 50 210Z`, ALU) + L('M62 98Q63 95 68 95H146', '#fff', 2.4, .4) + L('M60 128H150M60 176H150M100 84V128', O, 1.2, .3) + lauf(38, B, 13, 20, LACK) + disc(98, 200, 16, NACHT) + ring(98, 200, 18, 3, '#8d979b') + box(80, 236, 44, 9, 2, STAHL) + MUTTERN.map(([x, y]) => mutter(x, y)).join('');
  const MUTTERN = [[165, 78], [165, 112], [165, 188], [165, 222], [214, 76], [214, 224]];
  const kolben = (c, j) => (weg(j, 'odinnen.vgeh') ? BOHR.map(([x, y]) => disc(x, y, 16, STAHL) + ring(x, y, 13.5, 3, NACHT) + disc(x, y, 5, '#8d979b', 1)).join('') : '');
  const dichtung = (c, j) => (weg(j, 'odinnen.vgeh') ? `<path fill-rule="evenodd" d="M216 270a44 44 0 1 0 .1 0ZM216 279a35 35 0 1 1 -.1 0Z" fill="#8a946a" stroke="${O}" stroke-width="1.4"/>` + [0, 60, 120, 180, 240, 300].map((g) => disc(z(216 + Math.cos(g / 57.3) * 39.5), z(314 + Math.sin(g / 57.3) * 39.5), 2.4, '#dbe1d8', .8)).join('') + tipp(172, 270, 88, 88) : '');

  S.odinnen = {
    name: 'Schnellgang zerlegt', bank: 1, wenn: hat, offen: (j) => !am(j), knopf: () => ['grp', 'Von außen', 'odrive'], bg: obg,
    teile: [
      { id: 'freilauf', name: 'Freilauf vom Schnellgang', d: freilauf, need: ['odinnen.planet'], min: 15, preis: 118, fit: 'fin', hinweis: 'Rollen auf schrägen Flächen. In der einen Richtung klemmen sie sich fest und nehmen das Hohlrad mit, in der anderen lassen sie es davonlaufen. Vorwärts im vierten Gang geht die ganze Kraft durch ihn.' },
      { id: 'planet', name: 'Planetensatz mit Sonnenrad', d: planet, need: ['odinnen.kegel'], min: 12, preis: 285, fit: 'fin', hinweis: 'Steht das Sonnenrad still, rollen drei kleine Räder darauf ab und treiben das Hohlrad schneller an, als sich die Getriebewelle dreht. Aus einer Umdrehung werden eineinviertel.' },
      { id: 'kegel', name: 'Kegelkupplung vom Schnellgang', d: kegel, need: ['odinnen.bremsring', 'odinnen.federn'], min: 12, preis: 210, fit: 'fin', hinweis: 'Sie sitzt fest auf dem Sonnenrad und trägt innen und außen einen Reibbelag. Nach hinten gedrückt dreht sie mit dem Hohlrad mit. Nach vorn gezogen steht sie am Bremsring still.' },
      { id: 'bremsring', name: 'Bremsring', d: bremsringinnen, need: ['odinnen.vgeh'], min: 8, preis: 84, fit: 'fin', hinweis: 'Innen ist er kegelig und glatt wie eine Bremsscheibe. Er dreht sich nie.' },
      { id: 'federn', name: 'Andruckfedern vom Schnellgang', d: federn, need: ['odinnen.vgeh'], min: 5, preis: 28, fit: 'fin', hinweis: 'Ohne Öldruck schieben sie den Kegel nach hinten auf das Hohlrad. Dann dreht sich alles als ein Block, das ist der ganz normale vierte Gang.' },
      { id: 'dicht', name: 'Dichtungen vom Schnellgang', d: dichtung, need: ['odinnen.vgeh'], min: 10, preis: 9, fit: 'fin', lager: 1, norm: 1, hinweis: 'Zwei Ringe aus Papier, vor und hinter dem Bremsring. Einmal zusammengedrückt, dichten sie kein zweites Mal.' },
      { id: 'kolben', name: 'Arbeitskolben mit Dichtringen', d: kolben, need: ['odinnen.vgeh'], min: 15, preis: 38, fit: 'fin', hinweis: 'Zwei Kolben im vorderen Gehäuse. Der Öldruck schiebt sie nach vorn, und sie ziehen den Kegel mit. Um jeden liegt ein Dichtring.' },
      { id: 'vgeh', name: 'Vorderes Gehäuse vom Schnellgang', d: vgeh, need: ['strang.od'], bolts: MUTTERN, nm: 11, kreuz: 1, min: 25, preis: 0, hinweis: 'Dahinter drücken Federn. Darum löst man die Muttern reihum immer nur ein kleines Stück, und genauso zieht man sie wieder an.' },
    ].map((t) => ({ wenn: hat, ...t })),
  };

  // ---------- Am Antriebsstrang, von unten ----------
  const M = 180, schraubenOd = [[154, 8], [206, 8], [154, 22], [206, 22]];
  const vonDort = () => P('M149 3H211V27H149Z', ALU) + box(162, 6, 36, 18, 3, STAHL) + box(168, 10, 24, 10, 3, '#a5b0b4') + schraubenOd.map(([x, y]) => mutter(x, y)).join('') + box(146, 27, 68, 6, 1, GUSS) + P('M150 33H210L198 48H162Z', ALU) + L('M162 34L168 47M198 34L192 47M180 34V47', O, 1.2, .35) + box(137, 9, 13, 13, 3, GOLD) + hose('M138 15Q126 14 122 -8', 3.4, '#22282b') + box(171, 47, 18, 5, 1, LACK) + box(156, 50, 48, 5, 1, STAHL);
  vor('strang', 'dlager', { id: 'od', name: 'Schnellgang', wenn: hat, d: vonDort, need: ['strang.welle', 'kupplung.glager'], bolts: schraubenOd, nm: 9, min: 45, preis: 640, fit: 'fin', nass: 'getr', ohneOel: 'getr', gruppen: ['odinnen'], hinweis: 'Ein eigenes kleines Getriebe mit nur einer Aufgabe: Es dreht die Kardanwelle schneller, als der Motor dreht. Das Öl teilt es sich mit dem Schaltgetriebe. Erst muss die Verzahnung auf der Welle entlastet sein, sonst geht es nicht herunter.' });
  const knopfAlt = S.strang.knopf; S.strang.knopf = (j) => (hat(CARS[j.car]) ? ['grp', 'Zum Schnellgang', 'odrive'] : knopfAlt(j));
  /** Ende vom Schaltgetriebe von unten, daran hängt der Schnellgang */
  const stumpf = () => P('M146 -10H214V3H146Z', ALU) + L('M156 -8V2M168 -8V2M180 -8V2M192 -8V2M204 -8V2', O, 1.2, .35) + box(172, 2, 16, 12, 1, STAHL) + L('M175 3v10M180 3v10M185 3v10', O, 1, .5);
  /** Getriebe von der Seite (getriebe.js, Maße vom Bild auf der Werkbank): Zwischengehäuse, und wenn er dran ist, der Schnellgang */
  const zwischen = (j) => P('M298 70H326V292H298Z', ALU) + L('M312 76V286', O, 1.3, .35) + (weg(j, 'strang.od') ? lauf(326, Getriebe.E, 34, 12) + L(`M330 ${Getriebe.E - 5}h28M330 ${Getriebe.E + 5}h28`, O, 1, .5)
    : P('M326 84Q326 76 334 76H354V216H326Z', ALU) + box(330, 216, 22, 11, 2, STAHL) + box(354, 68, 9, 156, 1, GUSS) + P('M363 78L392 112V164L363 214Z', ALU) + L('M376 98V190', O, 1.2, .35) + disc(341, 190, 9, GOLD) + lauf(391, Getriebe.E, 9, 22, LACK, 2));

  // ---------- Was bleibt, wo es ist ----------
  const flach = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  const FEST = {
    odrive: [
      ['Kontrolllampe', 'Sie hängt an derselben Leitung wie das Magnetventil. Leuchtet sie, hat das Relais durchgeschaltet.', flach(238, 6, 110, 52)],
      ['Innenraum', 'Sicherung und Relais vom Schnellgang sitzen vorn beim Fahrer, bei den anderen Sicherungen.', flach(106, 0, 130, 62)],
      ['Schaltgetriebe', 'Vier Gänge. Ausgebaut wird es bei Getriebe und Kupplung.', flach(0, 130, 112, 132)],
      ['Gehäuse vom Schnellgang', (c, j) => (am(j) ? 'Zwei Hälften, dazwischen der Bremsring. Ausgebaut wird er beim Antriebsstrang.' : 'Er liegt auf der Werkbank. Zerlegt wird er im Bild daneben.'), 'M112 134H192V262H112Z M212 130H228L300 174V218L228 262H212Z'],
      ['Kardanwelle', 'Sie bringt die Kraft nach hinten zur Achse.', flach(321, A - 32, 40, 64), { wenn: (c, j) => am(j) && !weg(j, 'strang.welle') && !weg(j, 'kupplung.getriebe') }],
    ],
    odinnen: [
      ['Werkbank', 'Hier liegt alles auf einem sauberen Tuch, in der Reihenfolge, in der es herauskam.', flach(0, 384, 360, 16)],
      ['Hohlrad im hinteren Gehäuse', 'Es sitzt fest auf der Abtriebswelle. Innen hat es Zähne für die drei Planeten, außen ist es kegelig, dort greift die Kupplung.', 'M206 64H224Q240 64 250 72L330 122V178L250 228Q240 236 224 236H206Z'],
      ['Flansch', 'Hier kommt die Kardanwelle daran.', flach(334, B - 34, 10, 68)],
      ['Vorderes Gehäuse', 'Von hinten gesehen. In den beiden Bohrungen laufen die Arbeitskolben.', `M${VORN[0] - 64} ${VORN[1]}a64 64 0 1 0 128 0a64 64 0 1 0 -128 0Z`, { wenn: (c, j) => weg(j, 'odinnen.vgeh') }],
    ],
  };
  return { hat, GESUND, werte, offen, stumpf, zwischen, FEST, STOPFEN, aggregat, innenraum, bremsring, freilauf, planet, kegel, kolben, sieb, hinten, sechskant, tipp, mutter, A, B };
})();
