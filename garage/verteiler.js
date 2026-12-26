/* Verteilergetriebe: Zeichnung, Teile und gesunde Werte. Prüfungen und Fehler stehen in verteilerfaelle.js, die Spiele in verteilerspiele.js.
   Zur Baugruppe vtg geht es über einen Knopf beim Antriebsstrang (karte.js, UNTER). Eingebaut sieht man das Gehäuse von der Seite und kommt nur außen heran, ausgebaut liegt es auf der Werkbank und lässt sich öffnen.
   Vorn ist im Bild links. Zwei Bauarten:
     Räder (Lada Niva)          drei Wellen übereinander, die unterste ist das Mitteldifferential. Sperre vorn, Geländegang über eine Schiebemuffe
     Kette (Jimny, Wrangler)    Planetensatz für den Geländegang, eine breite Kette zur Vorderachse, kein Mitteldifferential */
window.Verteiler = (() => {
  const { box, disc, ring, P, L, hose, rays, fins, grund } = Zeichne, G = Getriebe, { lauf, rad, keil, lager, syn } = G, S = Strang, O = '#23282b', NACHT = '#1d2326', DUNKEL = '#2a2f32', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', GOLD = '#e3b04a', LACK = 'url(#gDunk)';
  const hat = S.vtg, raeder = S.mittel, kette = (c) => hat(c) && !raeder(c), taste = S.taste, wrangler = S.hebel;
  const weg = (j, k) => !!(j && j.raus && j.raus.includes(k)), am = (j) => !weg(j, 'strang.vtg'), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  /* zittern  ab welcher Stufe der Suche es zittert: 0 nie, 1 Motor, 2 Zwischenwelle, 3 Kardanwellen oder Mitteldifferential, 4 nur unter Last
     spalt    Spalt zwischen Gelenktopf und Flansch in mm: oben, rechts, unten, links          halter  gut, riss, locker          kurz  gut, gummi, trocken, marken
     schalt   gut, lahm (rastet kaum), fest (nur mit beiden Händen), halb (bleibt vor der Sperre stehen), zaeh (wie in Honig), leer (Hebel ohne Gegenkraft), kracht
     pegel    voll, leer, ueber, dick (falsches, zähes Öl), schaum          magnet  schlamm, spaene, krumen (Kunststoff), blank
     ohr      Lautstärke 0 bis 5 am Eingang, in der Mitte, am Ausgang vorn, am Ausgang hinten          kurve  Lautstärke 0 bis 5 mit eingeschlagenen Rädern
     schalter [offen, geschlossen] in Ohm, 999 = keine Verbindung          warm  Gehäuse nach 20 Minuten Landstraße in °C
     haengt   Durchhang der Kette in mm          pads  Dicke der Gleitstücke in mm          dreh  [Nm, mm Spiel] am Mitteldifferential          rille  1 = der Fingernagel hakt am Flansch
     geber    1 = der Tacho lebt          stecker  V am Stecker vom Stellmotor          fahrt  gut, nursperre, nie          nass  undichte Ringe          zu  1 = der Entlüfter ist dicht */
  const GESUND = { zittern: 0, spalt: [.3, .3, .4, .3], halter: 'gut', kurz: 'gut', schalt: 'gut', pegel: 'voll', magnet: 'schlamm', ohr: [1, 1, 1, 1], kurve: 0, schalter: [999, .3], warm: 62, haengt: 9, pads: 3.2, dreh: [11, .06], rille: 0, geber: 1, stecker: 12.2, fahrt: 'gut' };
  const offen = (j) => (j ? Spiel.offene(j).map((v) => FEHLER[v.fehler].vt).filter(Boolean) : []);
  const SCHLEUDERT = 'welle_versetzt kreuz_rast kreuz_fest mitte_gummi kardan_delle kardan_gewicht';
  /** Alles, was hier gerade nicht stimmt. Was von einer Kardanwelle kommt, sehen zwei der Prüfungen auch. */
  const werte = (j) => { const w = Object.assign({}, GESUND, ...offen(j)); if (!w.zittern && Spiel.offene(j).some((v) => SCHLEUDERT.split(' ').includes(v.fehler))) w.zittern = 3; if (w.fahrt === 'gut') { const steht = Spiel.offene(j).filter((v) => FEHLER[v.fehler].c === 'getrtot'); if (steht.length) w.fahrt = steht.every((v) => v.fehler === 'kardan_getr') ? 'nursperre' : 'nie'; } return w; };
  const leidet = (j, f) => { const v = j && Spiel.leidet(j, f); return v && !(v.done && Spiel.geloest(v)) ? v : null; };

  // ---------- Lage der Wellen ----------
  /** Höhe der Achsen: Eingang vom Getriebe, Ausgang zur Vorderachse, Ausgang zur Hinterachse */
  const ACHSE = (c) => (raeder(c) ? { ein: 112, vorn: 312, hinten: 312 } : { ein: 132, vorn: 292, hinten: 132 }), MITTE = 207; // Zwischenwelle vom Niva
  const RAND = { raeder: 'M58 40H302V376H58Z', kette: 'M50 62H312V200H266V356H140V200H50Z' }, INNEN = { raeder: 'M70 52V364H290V52Z', kette: 'M62 74V188H152V344H254V188H300V74Z' };
  const bau = (c) => (raeder(c) ? 'raeder' : 'kette');
  const schale = (c) => `<path fill-rule="evenodd" d="${RAND[bau(c)]}${INNEN[bau(c)]}" fill="${ALU}" stroke="${O}" stroke-width="1.700"/>`, tief = (c) => P(INNEN[bau(c)].replace(/M(\d+) (\d+)V/, 'M$1 $2V'), '#39434a');
  const mutter = (x, y, r = 11) => lauf(x, y, 7, r) + L(`M${x + 1.5} ${y - r * .4}h4M${x + 1.5} ${y + r * .4}h4`, O, 1, .6);

  // ---------- Hintergrund: im Auto oder auf der Werkbank ----------
  /** Eingebaut kommen von beiden Seiten die Wellen, oben liegt das Bodenblech */
  function auto(c, j) {
    const a = ACHSE(c), w = (k) => !weg(j, `strang.${k}`), topf = (x, y, r) => lauf(x, y, 20, r, LACK, 3), rohr = (x, y, b) => lauf(x, y, b, 11, LACK, 2);
    return grund('#59625f') + `<rect x="-60" y="-20" width="480" height="40" fill="#434b49"/>` + L('M-60 20H420', O, 2) + L('M-60 16H420', '#fff', 1.6, .12)
      + (raeder(c) ? [92, 246].map((x) => P(`M${x - 6} 20H${x + 30}L${x + 24} 40H${x}Z`, '#8d979b') + box(x + 2, 24, 20, 12, 3, NACHT)).join('') : '')
      + (raeder(c) ? (w('zwelle') ? P(`M-10 ${a.ein - 9}H4L22 ${a.ein - 18}V${a.ein + 18}L4 ${a.ein + 9}H-10Z`, NACHT) + topf(20, a.ein, 24) : '') : taste(c) ? (w('zwelle') ? rohr(-10, a.ein, 16) + topf(4, a.ein, 22) : '') : P(`M-10 ${a.ein - 46}H26L50 ${a.ein - 30}V${a.ein + 30}L26 ${a.ein + 46}H-10Z`, ALU))
      + (w('vwelle') ? rohr(-10, a.vorn, raeder(c) ? 16 : 46) + topf(raeder(c) ? 0 : 32, a.vorn, 20) : '') + (w('welle') ? topf(340, a.hinten, 20) + rohr(356, a.hinten, 20) : '');
  }
  const bg = (c, j) => (am(j) ? auto(c, j) : G.bank(384) + [96, 236].map((x) => P(`M${x} 384l6 -10h24l6 10z`, '#4b6e8c')).join('')) + tief(c) + (raeder(c) ? huelsen() : '') + schale(c);
  /** Sitze der Lager in den Wänden vom Niva */
  const huelsen = () => [[ACHSE_N.ein, 26], [MITTE, 25], [ACHSE_N.vorn, 31]].map(([y, r]) => [58, 282].map((x) => box(x, y - r, 20, 2 * r, 2, '#6f7a80')).join('')).join('');
  const ACHSE_N = { ein: 112, vorn: 312 };

  // ---------- Niva: Zahnräder ----------
  const flansch = (x, y, r = 24) => lauf(x, y, 9, r) + lauf(x + 9, y, 10, 13);
  const flanschr = (x, y, r = 24) => lauf(x - 10, y, 10, 13) + lauf(x, y, 9, r);
  const eingang = () => { const y = 112; return lauf(46, y, 250, 9) + flansch(40, y) + rad(92, y, 26, 45, 3) + G.klaue(118, y, 5, 30) + syn(128, y, 28, 30, 0) + G.klaue(161, y, 5, 24) + rad(170, y, 26, 33, 3) + lauf(202, y, 40, 14) + lager(62, y, 14, 24, 10) + lager(284, y, 14, 25, 10) + mutter(299, y); };
  const zwischen = () => { const y = MITTE; return lauf(44, y, 252, 11) + lauf(36, y, 16, 7, GOLD) + rad(92, y, 26, 49, -3) + lauf(118, y, 52, 22) + rad(170, y, 26, 61, -3) + lager(62, y, 14, 23, 12) + lager(284, y, 14, 25, 12) + mutter(299, y); };
  const diff = () => { const y = 312; return lauf(30, y, 40, 12) + keil(40, y, 26, 14) + lauf(214, y, 112, 11) + rad(92, y, 26, 56, 3) + lauf(118, y, 88, 42, LACK, 6) + P(`M138 ${y - 24}H186L176 ${y - 6}H148Z`, NACHT, 1.2) + P(`M138 ${y + 24}H186L176 ${y + 6}H148Z`, NACHT, 1.2) + P(`M146 ${y - 22}h32l-8 13h-16z`, STAHL, 1.1) + P(`M146 ${y + 22}h32l-8 -13h-16z`, STAHL, 1.1) + lauf(159, y, 6, 34) + [-34, -12, 12, 34].map((d) => disc(124, y + d, 3, '#c9d1d4', 1)).join('') + lager(68, y, 14, 30, 14) + lager(208, y, 14, 30, 13) + lager(284, y, 14, 26, 12) + flanschr(326, y); };
  const lagersatz = (c) => (raeder(c) ? [[62, 112, 24, 10], [284, 112, 25, 10], [62, MITTE, 23, 12], [284, MITTE, 25, 12], [68, 312, 30, 14], [284, 312, 26, 12]] : [[54, 132, 28, 13], [286, 132, 26, 11], [154, 292, 24, 10], [238, 292, 24, 10]]).map(([x, y, r, b]) => lager(x, y, 14, r, b)).join('');
  /** Schaltgabel: Klemmstück auf der Stange, zwei Arme greifen in die Nut der Muffe */
  const gabelform = (x, oben, y, r, f = '#b9884a') => P(`M${x - 12} ${oben - 8}h24v16l-6 9V${y - r + 4}q7 ${r * .8} 1 ${r * 1.7}h-14q-6 ${-r * .9} 1 ${-r * 1.7}V${oben + 17}l-6 -9z`, f) + L(`M${x - 6} ${oben}h12`, '#5b3d14', 2.4, .6);
  const gabel = (c) => (raeder(c) ? lauf(74, 66, 214, 4.5) + gabelform(142, 66, 112, 30) : lauf(66, 86, 100, 4.5) + gabelform(131, 86, 132, 26));
  const sgeh = () => P('M58 262H34Q14 268 14 292V332Q14 356 34 362H58Z') + L('M52 270V354', O, 1.3, .35) + L('M26 288q0 -12 14 -14', '#fff', 2.4, .5) + lauf(2, 312, 14, 13) + lauf(0, 312, 8, 25);
  const muffe = (c) => (raeder(c) ? syn(36, 312, 22, 27, 0) : syn(222, 132, 22, 30, 0));
  const sgabel = (c, j) => (raeder(c) ? lauf(20, 272, 44, 4) + gabelform(47, 272, 312, 27) : lauf(170, 86, 116, 4.5) + gabelform(233, 86, 132, 30) + (weg(j, 'vtg.pads') ? '' : pads()));
  const pads = () => [[226, 108], [226, 152]].map(([x, y]) => box(x, y - 6, 14, 12, 2, '#e9e4d2') + L(`M${x + 3} ${y}h8`, '#a49a78', 1.4)).join('');

  // ---------- Jimny und Wrangler: Planetensatz und Kette ----------
  const planet = (c) => { const y = 132; return (taste(c) ? lauf(20, y, 34, 11) + flansch(14, y) : keil(16, y, 40, 13)) + lauf(54, y, 26, 14) + [-54, 44].map((d) => box(78, y + d, 34, 10, 2, '#8b969b') + L(wieder(6, (i) => `M${82 + i * 5} ${d < 0 ? y + d + 10 : y + d}v${d < 0 ? 3 : -3}`), O, 1.2, .6)).join('') + rad(80, y - 30, 28, 13, 0) + rad(80, y + 30, 28, 13, 0) + rad(78, y, 32, 16, 0) + box(110, y - 44, 7, 88, 2, '#aab4b8') + [-30, 30].map((d) => disc(113.5, y + d, 2.6, NACHT, .8)).join(''); };
  const hwelle = () => { const y = 132; return lauf(120, y, 206, 10) + syn(121, y, 20, 26, 0) + rad(176, y, 34, 38, 0) + G.klaue(210, y, 5, 26) + keil(218, y, 34, 12) + flanschr(326, y); };
  const vwelle = () => { const y = 292; return lauf(60, y, 196, 10) + flansch(54, y) + rad(176, y, 34, 38, 0); };
  /** Die Kette von der Kante: Glieder über beiden Rädern. Ist sie gelängt, sieht man unten blanke Spuren am Gehäuse. */
  const kettenbild = (c, j) => box(173, 88, 40, 248, 8, '#4b555a') + wieder(19, (i) => box(175, 92 + i * 12.8, 36, 9.6, 3, i % 2 ? '#8d979b' : '#aab4b8') + L(`M${181} ${96.8 + i * 12.8}h24`, '#59646a', 1.2, .8)) + (leidet(j, 'vtg_kette') ? L('M168 338q22 9 46 0', '#eef3f4', 2.6, .9) : '');
  const pumpe = () => hose('M262 160V322Q262 336 248 336H236', 7, '#8d979b') + box(214, 328, 26, 15, 3, '#59646a') + L('M218 333h18M218 338h18', '#c9d1d4', 1.2, .7) + lauf(254, 132, 16, 34, LACK, 3) + [-24, 24].map((d) => disc(262, 132 + d, 2.8, '#c9d1d4', 1)).join('');
  const oring = () => ring(262, 180, 7, 4, NACHT) + ring(262, 180, 8, .8, '#8d979b');

  // ---------- Außen am Gehäuse ----------
  const deckelbild = (c) => P(RAND[bau(c)]) + (raeder(c) ? fins(84, 60, 190, 40, 8) + L('M66 160H294M66 256H294', O, 1.3, .35) + [[112, 28], [MITTE, 27], [312, 34]].map(([y, r]) => disc(278, y, r, '#c2cacd') + ring(278, y, r - 6, 1.6, 'rgba(0,0,0,.28)')).join('') + disc(150, 312, 50, '#c2cacd') + ring(150, 312, 40, 1.6, 'rgba(0,0,0,.25)') + disc(74, 236, 7, STAHL, 1.3) + P('M70.500 234l3.500 -2l3.500 2v4l-3.500 2l-3.500 -2z', '#30373b', 1)
    : fins(70, 78, 220, 28, 9) + disc(96, 132, 50, '#c2cacd') + ring(96, 132, 40, 1.6, 'rgba(0,0,0,.25)') + L('M146 200H262', O, 1.3, .35) + box(160, 204, 84, 140, 12, '#c2cacd') + L('M172 216V330M232 216V330', O, 1.2, .3) + disc(281, 132, 30, '#c2cacd') + disc(256, 258, 7, STAHL, 1.3) + P('M252.500 256l3.500 -2l3.500 2v4l-3.500 2l-3.500 -2z', '#30373b', 1));
  const NM = { niva: { deckel: 20, flansch: 105, schalter: 36, rast: 20, ablass: 25 }, jimny: { deckel: 18, flansch: 130, schalter: 19, rast: 25, ablass: 23 }, wrangler: { deckel: 27, flansch: 150, schalter: 34, rast: 30, ablass: 27 } }, nm = (k) => (c) => NM[c.id][k];
  const DECKEL = { raeder: [[84, 46], [150, 46], [216, 46], [290, 60], [290, 160], [290, 256], [220, 370], [150, 370]], kette: [[64, 68], [140, 68], [220, 68], [304, 84], [304, 184], [146, 220], [146, 320], [200, 350], [260, 320], [260, 224], [58, 184]] };
  const PLATZ = (c) => (raeder(c) ? { luft: [272, 34], ablass: [112, 380], schalter: [40, 256], geber: [46, MITTE], rasten: [84, 34], vring: [26, 312], hring: [309, 312] } : { luft: [92, 56], ablass: [246, 360], schalter: [252, 54], geber: [306, 92], rasten: [288, 56], vring: [134, 292], hring: [318, 132], stecker: [136, 238] });
  const an = (k, fn) => (c, j) => { const [x, y] = PLATZ(c)[k]; return fn(x, y, c, j); };
  const sechskant = (x, y, r, f = STAHL) => disc(x, y, r, f, 1.4) + P(`M${x - r * .55} ${y - r * .3}L${x} ${y - r * .62}L${x + r * .55} ${y - r * .3}V${y + r * .3}L${x} ${y + r * .62}L${x - r * .55} ${y + r * .3}Z`, '#30373b', 1);
  const fleck = (x, y, w, h) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#2b1f0e" opacity=".5"/><ellipse cx="${x - w * .2}" cy="${y - h * .25}" rx="${w * .4}" ry="${h * .3}" fill="#c98a1c" opacity=".4"/>`;
  const nass = (j, k) => !!j && !(j.neu && j.neu[`vtg.${k}`]) && offen(j).some((v) => (v.nass || []).includes(k));
  const dichtring = (k) => an(k, (x, y, c, j) => (nass(j, k) ? fleck(x + (k === 'vring' ? -2 : 4), y + 36, 13, 24) : '') + box(x - 5, y - 17, 10, 34, 3, NACHT) + L(`M${x} ${y - 13}v26`, '#8d979b', 1.6));

  SCENES.vtg = {
    name: 'Verteilergetriebe', lift: 1, wenn: hat, knopf: () => ['grp', 'Zum Antriebsstrang', 'strang'], bg,
    teile: [
      // ---- Innen, von unten nach oben ----
      { id: 'lager', name: 'Lagersatz vom Verteilergetriebe', wenn: hat, d: (c, j) => (weg(j, 'vtg.deckel') ? lagersatz(c) : ''), need: (c) => (raeder(c) ? ['vtg.eingang', 'vtg.zwischen'] : ['vtg.hwelle', 'vtg.vwelle']), min: 45, preis: (c) => (raeder(c) ? 58 : 145), fit: 'mm', tool: 'abzieher', toolrein: 'platte', hinweis: 'Auf jeder Welle sitzt vorn und hinten eines. Sie tragen auch die Kräfte, mit denen sich die schrägen Zähne zur Seite drücken.' },
      { id: 'diff', name: 'Mitteldifferential', wenn: raeder, d: diff, need: ['vtg.zwischen', 'vtg.sgeh'], min: 25, preis: 128, fit: 'fin', hinweis: 'Zwei kleine Räder auf einer Achse gleichen aus, wenn die Hinterachse in der Kurve einen kürzeren Weg hat als die vordere. Beide Hälften vom Gehäuse sind zusammen gewuchtet, darum zeichnet man sie vor dem Zerlegen an.', tun: { id: 'haelften', label: 'Öffnen und nach den Körnerpunkten zusammensetzen', min: 35, lose: 1, danach: 'Körnerpunkt neben Körnerpunkt, alle Schrauben mit 74 Nm.' } },
      { id: 'zwischen', name: 'Zwischenwelle mit zwei Rädern', wenn: raeder, d: zwischen, need: ['vtg.eingang', 'vtg.geber'], min: 20, preis: 74, fit: 'fin', hinweis: 'Das große Rad gehört zum Geländegang, das kleine zum Straßengang. Vom kleinen geht die Kraft hinunter zum Mitteldifferential. Beide Wellen setzt man gemeinsam ein.' },
      { id: 'eingang', name: 'Eingangswelle mit Schiebemuffe', wenn: raeder, d: eingang, need: ['vtg.gabel'], min: 25, preis: 132, fit: 'fin', tool: 'abzieher', hinweis: 'Vorn läuft lose das Rad für die Straße, hinten das für den Geländegang. Die Muffe dazwischen verbindet immer nur eines davon mit der Welle. Steht sie in der Mitte, ist Leerlauf.' },
      { id: 'planet', name: 'Eingangswelle mit Planetensatz', wenn: kette, d: planet, need: ['vtg.hwelle'], min: 25, preis: 310, fit: 'fin', hinweis: (c) => `Im Straßengang geht die Kraft gerade durch. Im Geländegang laufen drei kleine Räder zwischen Sonne und Hohlrad, und der Ausgang dreht nur noch ${taste(c) ? 'halb' : 'gut ein Drittel'} so schnell.` },
      { id: 'vwelle', name: 'Abtriebswelle zur Vorderachse', wenn: kette, d: vwelle, need: ['vtg.kette', 'strang.vwelle'], min: 15, preis: 165, fit: 'fin' },
      { id: 'hwelle', name: 'Abtriebswelle zur Hinterachse', wenn: kette, d: hwelle, need: ['vtg.kette', 'vtg.gabel', 'strang.welle'], min: 20, preis: 220, fit: 'fin', hinweis: 'Auf ihr läuft lose das obere Kettenrad. Erst die Muffe vom Allrad verbindet es mit der Welle.' },
      { id: 'kette', name: 'Kette zur Vorderachse', wenn: kette, d: kettenbild, need: ['vtg.muffe'], min: 25, preis: (c) => (taste(c) ? 118 : 96), fit: 'fin', hinweis: 'So breit wie zwei Daumen, aus lauter dünnen Blechen. Sie wird samt der vorderen Welle herausgehoben und wieder eingesetzt, beide Räder zugleich.' },
      { id: 'muffe', name: 'Schiebemuffe', nenn: (c) => (raeder(c) ? 'Sperrmuffe' : 'Schiebemuffe vom Allrad'), wenn: hat, d: muffe, need: (c) => (raeder(c) ? ['vtg.sgabel'] : ['vtg.sgabel', 'vtg.pumpe']), min: 10, preis: (c) => (raeder(c) ? 24 : 88), fit: 'fin', hinweis: (c) => (raeder(c) ? 'Sie sitzt auf den Keilen vom Mitteldifferential. Nach hinten geschoben hält sie beide Ausgänge aneinander fest, dann drehen vorn und hinten gleich schnell.' : 'Sie verbindet das Kettenrad mit der Welle. Erst dann bekommt die Vorderachse Kraft.'), tun: { id: 'entgraten', label: 'Grat mit der Feile abziehen', min: 20, lose: 1, wenn: raeder, danach: 'Keine scharfe Kante mehr. Sie gleitet mit einem Finger auf die Keile.' } },
      { id: 'pads', name: 'Gleitstücke der Schaltgabel', wenn: kette, d: (c, j) => (weg(j, 'vtg.sgabel') ? `<g transform="translate(-6 210)">${pads()}</g>` : ''), need: ['vtg.sgabel'], min: 8, preis: 14, fit: 'fin', hinweis: 'Zwei Schuhe aus Kunststoff an den Enden der Gabel. Sie laufen in der Nut der Muffe mit und nutzen sich ab, damit es die Gabel nicht tut.' },
      { id: 'sgabel', name: 'Schaltgabel der Sperre', nenn: (c) => (raeder(c) ? 'Schaltgabel der Sperre' : 'Schaltgabel vom Allrad'), wenn: hat, d: sgabel, need: (c) => [raeder(c) ? 'vtg.sgeh' : 'vtg.deckel'], bolts: (c) => [raeder(c) ? [47, 272] : [233, 86]], nm: 15, min: 12, preis: (c) => (raeder(c) ? 18 : 74), fit: 'fin' },
      { id: 'gabel', name: 'Schaltgabel vom Geländegang', wenn: hat, d: gabel, need: ['vtg.deckel', 'vtg.rasten'], bolts: (c) => [raeder(c) ? [142, 66] : [131, 86]], nm: 15, min: 15, preis: (c) => (raeder(c) ? 18 : 74), fit: 'fin', hinweis: 'Sie schiebt die Muffe zwischen Straßengang und Geländegang hin und her.' },
      { id: 'oring', name: 'O-Ring am Saugrohr', wenn: wrangler, d: (c, j) => (!weg(j, 'vtg.pumpe') ? '' : leidet(j, 'vtoring') && !(j.neu && j.neu['vtg.oring']) ? `<circle cx="262" cy="180" r="8" fill="#1d2326" fill-opacity=".6" stroke="#8d979b" stroke-width="1.4" stroke-dasharray="3 2.4"/>` : oring()), need: ['vtg.pumpe'], min: 5, preis: 4, fit: 'mm', lager: 1, norm: 1, hinweis: 'Er dichtet das Saugrohr an der Ölpumpe ab. Fehlt er, saugt die Pumpe Luft statt Öl.' },
      { id: 'pumpe', name: 'Ölpumpe mit Saugrohr', wenn: wrangler, d: pumpe, need: ['vtg.deckel'], min: 10, preis: 82, fit: 'fin', hinweis: 'Sie sitzt auf der hinteren Welle und fördert, sobald sich die dreht. Unten hängt ein Sieb im Öl.' },
      { id: 'sgeh', name: 'Gehäuse der Sperre', wenn: raeder, d: sgeh, need: ['strang.vtg', 'vtg.schalter'], bolts: [[52, 268], [52, 296], [52, 328], [52, 356]], nm: nm('deckel'), min: 15, preis: 0, nass: 'voel', hinweis: 'Darin sitzt die Welle zur Vorderachse. Die Sperrmuffe steckt auf ihr und auf dem Mitteldifferential.' },
      { id: 'deckel', name: 'Gehäusedeckel', nenn: (c) => (raeder(c) ? 'Gehäusedeckel' : 'Hintere Gehäusehälfte'), wenn: hat, d: deckelbild, need: (c) => ['strang.vtg', ...(raeder(c) ? ['vtg.hebel'] : taste(c) ? ['vtg.schalter', 'vtg.geber'] : [])], bolts: (c) => DECKEL[bau(c)], nm: nm('deckel'), kreuz: 1, min: 25, preis: 0, nass: 'voel' },

      // ---- Außen, auch am Auto zu erreichen ----
      { id: 'hebel', name: 'Hebelbock mit beiden Hebeln', wenn: raeder, d: () => box(126, 26, 128, 14, 3, '#59646a') + lauf(132, 28, 116, 5) + [[158, -14], [214, 12]].map(([x, d]) => L(`M${x} 28L${x + d} -14`, O, 11) + L(`M${x} 28L${x + d} -14`, '#8d979b', 7) + disc(x, 28, 8.5, STAHL, 1.4) + disc(x, 28, 3.4, NACHT, 1)).join(''), bolts: [[132, 35], [248, 35]], nm: nm('deckel'), min: 20, preis: 34, fit: 'fin', hinweis: 'Beide Hebel drehen sich auf derselben Achse, in Buchsen aus Kunststoff. Der eine legt die Sperre ein, der andere den Geländegang.', tun: { id: 'hebelfett', label: 'Achse putzen und Hebel fetten', min: 25, stoff: 'fett', immer: 1, danach: 'Beide Hebel fallen von selbst, wenn man sie loslässt.' } },
      { id: 'schalter', name: 'Schalter der Kontrolllampe', nenn: (c) => (raeder(c) ? 'Schalter der Sperrenlampe' : 'Allradschalter'), wenn: (c) => raeder(c) || taste(c), d: an('schalter', (x, y) => hose(`M${x} ${y - 14}Q${x - 6} ${y - 40} ${x - 34} ${y - 44}`, 3.4, '#1f2426') + box(x - 7, y - 18, 14, 12, 3, NACHT) + box(x - 10, y - 8, 20, 9, 2, GOLD) + lauf(x - 6, y + 5, 12, 5)), bolts: (c) => [PLATZ(c).schalter], nm: nm('schalter'), min: 10, preis: (c) => (raeder(c) ? 7 : 46), fit: 'fin', lager: 1, hinweis: (c) => (raeder(c) ? 'Ein Stift tastet die Stange der Sperre ab. Ist sie eingelegt, leuchtet am Armaturenbrett die Lampe.' : 'Er meldet dem Steuergerät, dass die Muffe wirklich dort ist, wo sie sein soll. Erst dann hört die grüne Lampe auf zu blinken.') },
      { id: 'stecker', name: 'Stecker am Verteilergetriebe', wenn: taste, d: an('stecker', (x, y) => hose(`M${x - 12} ${y}Q${x - 60} ${y + 6} ${x - 96} ${y - 30}`, 5, '#1f2426') + box(x - 14, y - 10, 26, 20, 4, DUNKEL) + L(`M${x - 8} ${y - 4}h14M${x - 8} ${y + 4}h14`, GOLD, 2)), min: 6, preis: 24, fit: 'fin', lager: 1, hinweis: 'Er hängt unten vorn, genau im Spritzwasser. Durch ihn laufen die Leitungen zu Stellmotor und Allradschalter.', tun: { id: 'kontaktblank', label: 'Kontakte reinigen und abdichten', min: 15, stoff: 'reiniger', immer: 1, danach: 'Alle Stifte glänzen, und auf dem Gummi liegt ein Film Fett.' } },
      { id: 'geber', name: 'Geschwindigkeitsgeber', wenn: (c) => raeder(c) || taste(c), d: an('geber', (x, y) => hose(`M${x - 10} ${y}Q${x - 26} ${y - 6} ${x - 50} ${y - 26}`, 3.4, '#1f2426') + box(x - 14, y - 11, 22, 22, 4, DUNKEL) + box(x + 6, y - 7, 8, 14, 1, STAHL) + disc(x - 4, y, 4, '#59646a', 1)), bolts: (c) => { const [x, y] = PLATZ(c).geber; return [[x - 3, y - 7]]; }, nm: 10, min: 10, preis: (c) => (raeder(c) ? 15 : 58), fit: 'fin', hinweis: (c) => (raeder(c) ? 'Ein Schneckenrad auf der Zwischenwelle dreht ihn. Tacho und Motorsteuergerät lesen beide mit.' : 'Er zählt die Zähne eines Rades auf der hinteren Welle und gibt dem Tacho die Geschwindigkeit.') },
      { id: 'rasten', name: 'Rastkugeln mit Federn', wenn: hat, d: an('rasten', (x, y) => sechskant(x, y, 8.5)), bolts: (c) => [PLATZ(c).rasten], nm: nm('rast'), min: 10, preis: 9, fit: 'mm', lager: 1, hinweis: 'Unter der Schraube sitzt eine Feder, darunter eine Kugel. Sie fällt in Kerben der Schaltstange, und nur das hält den Gang drin.' },
      { id: 'vring', name: 'Dichtring am Ausgang vorn', wenn: hat, d: dichtring('vring'), need: ['strang.vwelle'], bolts: (c) => [[PLATZ(c).vring[0], ACHSE(c).vorn]], nm: nm('flansch'), min: 25, preis: 8, fit: 'mm', lager: 1, tool: 'abzieher', toolrein: 'eintreiber', nass: 'voel', hinweis: 'Er sitzt hinter dem Flansch. Seine Lippe läuft auf dem blanken Hals vom Flansch, und dort sieht man auch, ob eine Rille eingelaufen ist.', tun: { id: 'versetzen', label: 'Beilage unterlegen, Lippe um 1 mm versetzen', min: 5, lose: 1, wenn: raeder, danach: 'Mit der Beilage dahinter läuft die Lippe auf frischem Metall.' } },
      { id: 'hring', name: 'Dichtring am Ausgang hinten', wenn: hat, d: dichtring('hring'), need: ['strang.welle'], bolts: (c) => [[PLATZ(c).hring[0], ACHSE(c).hinten]], nm: nm('flansch'), min: 25, preis: 8, fit: 'mm', lager: 1, tool: 'abzieher', toolrein: 'eintreiber', nass: 'voel', hinweis: 'Er sitzt hinter dem Flansch der hinteren Kardanwelle.' },
      { id: 'luft', name: 'Entlüfter', wenn: hat, bleibt: 1, d: an('luft', (x, y, c, j) => (offen(j).some((v) => v.zu) ? disc(x, y - 8, 15, '#5b4a34', 1.2) : '') + box(x - 4, y - 4, 8, 12, 1.5, STAHL) + box(x - 9, y - 14, 18, 11, 5, GOLD) + L(`M${x - 5} ${y - 9}h10`, '#8a6231', 1.4)), hinweis: 'Eine Kappe mit einem kleinen Loch. Wird das Öl warm, dehnt sich die Luft im Gehäuse aus, und hier darf sie hinaus.', tun: { id: 'luftfrei', label: 'Ausbauen, durchblasen und putzen', min: 8, stoff: 'reiniger', danach: 'Man bläst hindurch, und unter der Kappe zischt es.' } },
      { id: 'ablass', name: 'Ablassschraube', wenn: hat, d: an('ablass', (x, y) => sechskant(x, y, 9)), bolts: (c) => [PLATZ(c).ablass], nm: nm('ablass'), min: 10, preis: 0, nass: 'voel', hinweis: 'In ihr steckt ein Magnet. Vor dem Ablassen öffnet man immer zuerst die Einfüllschraube, sonst steht das Auto am Ende ohne Öl da.' },
    ],
  };

  // ---------- Was bleibt, wo es ist ----------
  const flach = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, rund = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const FEST = [
    ['Werkbank', 'Hier liegt es trocken und auf Arbeitshöhe. Unter dem Gehäuse stehen zwei Böcke.', flach(0, 384, 360, 16), { wenn: (c, j) => !am(j) }],
    ['Bodenblech', 'Darüber sitzen Fahrer und Beifahrer. Was hier unten zittert, spürt man oben in den Füßen.', flach(0, 0, 360, 20), { wenn: (c, j) => am(j) }],
    ['Halter am Boden', 'Zwei Winkel mit Gummi. Ausgebaut werden sie beim Antriebsstrang.', flach(86, 20, 36, 20) + flach(240, 20, 36, 20), { wenn: (c, j) => raeder(c) && am(j) }],
    [(c) => (raeder(c) || taste(c) ? 'Zwischenwelle' : 'Getriebe'), 'Von hier kommt die Kraft vom Motor. Ausgebaut wird es beim Antriebsstrang.', (c) => flach(0, ACHSE(c).ein - (wrangler(c) ? 46 : 24), wrangler(c) ? 48 : 38, wrangler(c) ? 92 : 48), { wenn: (c, j) => am(j) && (wrangler(c) || !weg(j, 'strang.zwelle')) }],
    ['Kardanwelle zur Vorderachse', 'Ausgebaut wird sie beim Antriebsstrang.', (c) => flach(0, ACHSE(c).vorn - 20, raeder(c) ? 20 : 52, 40), { wenn: (c, j) => am(j) && !weg(j, 'strang.vwelle') }],
    ['Kardanwelle zur Hinterachse', 'Ausgebaut wird sie beim Antriebsstrang.', (c) => flach(338, ACHSE(c).hinten - 20, 22, 40), { wenn: (c, j) => am(j) && !weg(j, 'strang.welle') }],
    ['Gehäuse', (c) => (raeder(c) ? 'Aluminium. Vorn hat es zwei Löcher: Durch das obere füllt man ein, und seine Unterkante zeigt den Ölstand. Durch das untere lässt man ab.' : 'Zwei Hälften aus Aluminium, dazwischen Dichtmasse. Seitlich sitzt die Einfüllschraube, ihre Unterkante zeigt den Ölstand.'), (c) => RAND[bau(c)] + INNEN[bau(c)]],
  ];

  SCENES.strang.knopf = (j) => (hat(CARS[j.car]) ? ['grp', 'Zum Verteilergetriebe', 'vtg'] : null);
  /** Fürs Handbuch */
  const daten = (c) => (hat(c) ? [['Verteilergetriebe', `${zahl(menge(c, 'voel'))} l, ${STOFFE[richtig(c, 'voel')].name}`]] : []);
  return { hat, raeder, kette, taste, wrangler, GESUND, werte, offen, leidet, ACHSE, MITTE, PLATZ, FEST, daten, am, deckelbild, schale, eingang, zwischen, diff, planet, hwelle, vwelle, kettenbild, pads, gabelform, flansch, flanschr, sechskant, sgeh, muffe, DECKEL, RAND, INNEN };
})();
