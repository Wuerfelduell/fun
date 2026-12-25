/* Der VW Käfer: ein luftgekühlter Boxer im Heck. Fast jede Baugruppe sieht bei ihm anders aus als bei den übrigen Autos.
   Baugruppen, die es überall gibt (Zündung & Luft, Zylinderkopf, Öl), behalten ihre Kennungen und bekommen hier nur ein anderes Bild, andere Schrauben und andere Vorarbeiten.
   Was es sonst nirgends gibt, ist eine eigene Baugruppe: Gebläse mit Keilriemen, Zündverteiler mit Kontakten, Vergaser auf der Werkbank, Auspuff mit Heizung.
   Gezeichnet wird der Motor von oben: links die Riemenscheibe (am Auto ganz hinten), rechts Schwungrad und Getriebe, oben im Bild die linke Seite vom Auto mit den Zylindern 3 und 4. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, grund, marke } = Zeichne, MB = Motorbau, S = SCENES, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', KUPFER = 'url(#mKup)', NACHT = '#262c2f', LOCH = '#15181a', BLECH = '#2b3235', BRAUN = '#7a4a30', HEISS = '#8d7a68', ROT = '#a5342a';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !weg(j, k), T = MB.T;
  const luft = (c) => !!c.luftkuehl, res = (v, c, j) => (typeof v === 'function' ? v(c, j) : v);
  const schraube = (x, y, r = 4) => disc(z(x), z(y), r, '#c6ced1', 1) + `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r * .4)}" fill="#59646a"/>`;

  /** Beim Käfer gelten andere Werte: Für alle übrigen Autos bleibt am Teil alles, wie es war. Ein Wert undefined heißt: hier gibt es das nicht. */
  const JE_AUTO = 'wenn d nenn need bolts nm winkel kreuz innen folge sitzt min preis fit mass sorte wahl tool toolrein lager norm nass stellt verstellt verstelltNeu bleibt hinweis tun'.split(' '); // nur diese Felder liest das Spiel für jedes Auto einzeln
  function anders(szene, id, neu) {
    const t = S[szene].teile.find((q) => q.id === id); if (!t) throw new Error(`Käfer: ${szene}.${id} fehlt`);
    for (const [k, v] of Object.entries(neu)) { if (!JE_AUTO.includes(k)) throw new Error(`Käfer: ${szene}.${id}.${k} gilt für alle Autos`); const alt = t[k] === undefined ? { nenn: t.name, need: [] }[k] : t[k]; t[k] = k === 'tun' ? Object.assign({}, alt, v) : (c, j, ...r) => (luft(c) ? (typeof v === 'function' ? v(c, j, ...r) : v) : typeof alt === 'function' ? alt(c, j, ...r) : alt); }
  }
  /** Diese Baugruppe oder dieses Teil hat der Käfer nicht */
  const ohne = (szene, ...ids) => { if (!ids.length) { const q = S[szene], alt = q.wenn; q.wenn = (c) => !luft(c) && (!alt || alt(c)); return; } ids.forEach((id) => { const t = S[szene].teile.find((q) => q.id === id), alt = t.wenn; t.wenn = (c, j) => !luft(c) && (!alt || alt(c, j)); }); };

  // ---------- Motor von oben: Zündung und Gemisch ----------
  const BOXER = [MB.feld(46, 36, 206, 66, 2), MB.feld(46, 298, 206, 66, 2, 1)]; // die beiden Köpfe
  const KAPPE = [80, 151], PUMPE = [136, 154], VERGASER = [204, 200];
  /** Rippen an einem Zylinder, von oben gesehen. Ohne Blech schaut man auf sie hinunter. */
  const zylinder = (x, y0, y1) => box(x - 38, y0, 76, y1 - y0, 3, '#7c878b') + wieder(9, (i) => L(`M${x - 41} ${z(y0 + 4 + i * (y1 - y0 - 8) / 8)}h82`, i % 2 ? '#59646a' : '#aab4b8', 2.6));
  /** Das schwarze Blech über den Zylindern hält die Kühlluft dicht an den Rippen. In die Löcher drückt sich der Gummi vom Kerzenstecker. */
  function zylinderblech(s) {
    const y = s < 0 ? 98 : 248, K = BOXER[s < 0 ? 0 : 1];
    return P(`M44 ${y}H254L262 ${y + 10}V${y + 44}L254 ${y + 54}H44Z`, BLECH) + L(`M52 ${y + (s < 0 ? 6 : 48)}H250`, '#fff', 1.6, .18) + [52, 150, 246].map((x) => schraube(x, y + (s < 0 ? 47 : 7), 3)).join('') + [0, 1].map((i) => disc(K.X(i), kerzeY(s), 13, LOCH)).join('');
  }
  const kerzeY = (s) => (s < 0 ? 119 : 281), seite = (n) => (n > 2 ? -1 : 1), kerzeX = (n) => BOXER[seite(n) < 0 ? 0 : 1].X([4, 2].includes(n) ? 0 : 1);
  function motorgrund(c, j) {
    let s = grund('#4d5654');
    // Auspuffrohre und Heizbirnen außen, Zylinderköpfe mit ihrem Deckel, dazwischen die Zylinder unter Blech
    s += [-1, 1].map((q) => { const K = BOXER[q < 0 ? 0 : 1], y = q < 0 ? 4 : 368; return box(20, y, 252, 28, 12, HEISS) + fins(28, y + 4, 236, 20, 4) + [66, 232].map((x) => box(x - 9, q < 0 ? 28 : 356, 18, 16, 4, HEISS)).join('') + zylinder(K.X(0), q < 0 ? 96 : 250, q < 0 ? 150 : 304) + zylinder(K.X(1), q < 0 ? 96 : 250, q < 0 ? 150 : 304) + MB.platte(c, K) + (weg(j, 'kopf.deckel') && Zylinder.kopfreihe(c, j).includes(q < 0 ? 4 : 2) ? (weg(j, 'kopf.kipp') ? '' : MB.kipphebel(c, K)) : MB.haube(c, K, q < 0 ? [4, 3] : [2, 1])); }).join('');
    s += box(40, 148, 216, 104, 8, ALU) + L('M44 200H252', '#59646a', 2) + wieder(7, (i) => L(`M${58 + i * 30} 156V${i > 3 ? 190 : 162}M${58 + i * 30} 244V${i > 3 ? 210 : 238}`, '#7c878b', 3));
    s += zylinderblech(-1) + zylinderblech(1);
    // Riemenscheibe der Kurbelwelle, darüber Lichtmaschine mit Träger und Öleinfüllstutzen
    s += box(4, 158, 20, 84, 5, STAHL) + L('M14 160V240', NACHT, 7) + box(24, 192, 16, 16, 2, STAHL);
    s += P('M52 176H132L140 186V214L132 224H52Z', '#8b969b') + (weg(j, 'geblaese.lima') ? box(60, 184, 72, 32, 4, LOCH) : box(28, 180, 118, 40, 9, '#343c40') + L('M36 187H138', '#fff', 3, .22) + box(62, 177, 12, 46, 2, STAHL) + box(112, 177, 12, 46, 2, STAHL) + box(12, 184, 18, 32, 4, STAHL)) + box(44, 232, 30, 26, 6, '#30383c') + disc(59, 245, 14, NACHT) + ring(59, 245, 9, 2, '#59646a');
    // Gebläsekasten, davon steht im Bild nur die obere Kante
    s += weg(j, 'geblaese.kasten') ? box(262, 90, 76, 220, 10, '#59646a') + wieder(8, (i) => L(`M274 ${104 + i * 26}h52`, '#3c4549', 4)) : P('M264 82Q264 62 284 62H326Q344 62 344 84V316Q344 338 326 338H284Q264 338 264 318Z', '#1f2527') + L('M276 78V322', '#fff', 2.4, .16) + [96, 150, 250, 304].map((y) => schraube(272, y, 3)).join('');
    // Kanäle in den Köpfen, sichtbar ohne Ansaugrohr
    return s + [-1, 1].map((q) => { const y = q < 0 ? 96 : 304; return box(134, y - 9, 30, 18, 6, '#8b969b') + (weg(j, 'motor.saugrohr') ? disc(149, y, 7, LOCH, 1) : ''); }).join('');
  }
  /** Ansaugrohr: ein dünnes Rohr quer über den Motor. Unter dem Vergaser läuft ein zweites mit heißem Abgas mit, sonst vereist das Rohr sogar im Sommer. */
  const saugrohr = () => L('M214 222Q240 268 232 330V362M214 178Q240 132 232 70V38', O, 11) + L('M214 222Q240 268 232 330V362M214 178Q240 132 232 70V38', '#9b8468', 8) + hose('M204 176Q206 132 176 116Q152 104 149 96M204 224Q206 268 176 284Q152 296 149 304', 21, '#a9b3b7') + box(186, 182, 36, 36, 6, ALU) + [96, 304].map((y) => box(134, y - 6, 30, 12, 3, ALU)).join('');
  const SAUGBOLZEN = [[139, 96], [159, 96], [139, 304], [159, 304]];
  const flansch = () => P('M184 188Q184 182 190 182H218Q224 182 224 188V212Q224 218 218 218H190Q184 218 184 212Z', '#d8cdb4') + disc(204, 200, 11, LOCH, 1) + [191, 217].map((x) => disc(x, 200, 3, LOCH, 1)).join('');
  /** Vergaser Solex 30 PICT von oben: ein Schacht mit der Starterklappe, links die Startautomatik, rechts die Schwimmerkammer */
  const vergaser = () => box(182, 176, 58, 50, 9, ALU) + disc(204, 200, 19, '#8b969b') + disc(204, 200, 14, LOCH) + `<ellipse cx="204" cy="200" rx="14" ry="5" fill="#c9a86a" stroke="${O}"/>` + disc(170, 208, 15, NACHT) + ring(170, 208, 9.5, 2, '#8b969b') + L('M170 208v-7', '#c9a227', 2) + box(232, 182, 14, 16, 3, KUPFER) + hose('M240 190Q258 176 250 150Q244 132 214 140Q170 152 152 152', 5, '#3a4246') + box(222, 204, 22, 10, 3, STAHL) + L('M244 209H268', '#c6ced1', 2.4) + [191, 230].map((x) => schraube(x, 182, 3)).join('');
  const VBOLZEN = [[186, 221], [224, 221]];
  const filter = () => P('M236 176L276 158V184L248 208Z', NACHT) + disc(204, 200, 46, '#262c2f') + ring(204, 200, 37, 2.4, '#4a5458') + rays(204, 200, 24, () => '<path d="M0 -44v5" stroke="#4a5458" stroke-width="2"/>') + disc(204, 200, 9, STAHL) + [0, 1, 2].map((i) => `<g transform="translate(204 200) rotate(${i * 120 + 30})">${box(-6, -49, 12, 9, 2, STAHL)}</g>`).join('');
  const unterdruck = () => hose('M184 214Q168 238 152 206Q140 176 112 170', 5, '#22282b');
  /** Zündspule: beim Käfer hängt sie links am Gebläsekasten */
  const spule = () => box(278, 70, 26, 64, 8, '#30383c') + box(276, 92, 30, 12, 2, STAHL) + box(284, 130, 14, 14, 3, '#1b1f21') + disc(291, 146, 5, KUPFER, 1) + L('M284 78V122', '#fff', 2, .25) + [[298, 136], [284, 136]].map(([x, y]) => disc(x, y, 2.6, KUPFER, .8)).join('');
  const benzinpumpe = () => hose('M136 166Q134 186 150 236Q166 268 214 262', 5, '#3a4246') + box(118, 136, 36, 36, 6, '#8b969b') + disc(...PUMPE, 16, ALU) + rays(...PUMPE, 6, () => `<circle cy="-13" r="1.900" fill="#59646a"/>`) + disc(...PUMPE, 6, '#8b969b', 1) + box(146, 146, 12, 8, 2, '#c9a227');
  const PUMPENBOLZEN = [[122, 140], [150, 168]];

  // Verteiler: Kappe mit vier Türmen, im Uhrzeigersinn 1-4-3-2
  const turm = (i, r = 15) => [z(KAPPE[0] + Math.cos((i * 90 - 45) / 57.3) * r), z(KAPPE[1] + Math.sin((i * 90 - 45) / 57.3) * r)];
  const kappe = () => disc(...KAPPE, 25, BRAUN) + disc(...KAPPE, 20, '#8f5a3a') + [0, 1, 2, 3].map((i) => { const [x, y] = turm(i); return disc(x, y, 6.5, BRAUN) + disc(x, y, 2.8, KUPFER, 1); }).join('') + disc(...KAPPE, 7, BRAUN) + disc(...KAPPE, 2.8, KUPFER, 1) + [-1, 1].map((s) => box(z(KAPPE[0] + s * 26 - 3), KAPPE[1] - 6, 6, 12, 2, STAHL)).join('');
  const laeufer = () => `<g transform="translate(${KAPPE[0]} ${KAPPE[1]}) rotate(-45)">${P('M-8 -8h13l14 4v8l-14 4h-13q-7 0 -7 -8t7 -8z', BRAUN)}${box(-2, -2.5, 22, 5, 1, KUPFER)}${disc(-3, 0, 4.8, '#8f5a3a')}</g>`;
  const verteiler = (c, j) => box(KAPPE[0] + 18, KAPPE[1] + 10, 22, 14, 5, '#59646a') + disc(KAPPE[0] + 38, KAPPE[1] + 18, 12, '#6b767a') + disc(...KAPPE, 29, '#59646a') + disc(...KAPPE, 25, '#4a5458') + disc(...KAPPE, 20, '#8b969b') + (weg(j, 'zvert.kontakte') ? '' : box(KAPPE[0] - 18, KAPPE[1] - 12, 15, 8, 2, '#c9a227')) + disc(...KAPPE, 6, STAHL) + L(`M${KAPPE[0] - 33} ${KAPPE[1] + 8}l-7 3`, '#f2b632', 3) + schraube(KAPPE[0] - 22, KAPPE[1] + 25, 4);
  const draht = (d, f = '#2f373b') => L(d, O, 6.5) + L(d, f, 4.4) + L(d, '#fff', 1, .3);
  /** Weg vom Turm zur Kerze. Der Funke geht im Uhrzeigersinn herum: 1, 4, 3, 2 */
  function kabelweg(n) { const [a, q] = turm([1, 4, 3, 2].indexOf(n) + 1), x = kerzeX(n), y = kerzeY(seite(n)); return [a, q, ...{ 1: [178, 214], 2: [52, 236], 3: [150, 96], 4: [74, 116] }[n], x, y]; }
  const kabelsatz = () => draht(`M${KAPPE[0]} ${KAPPE[1]}Q150 60 226 84Q286 104 291 146`) + disc(291, 146, 6.5, '#1b1f21') + [2, 1, 3, 4].map((n) => { const [a, q, kx, ky, x, y] = kabelweg(n); return draht(`M${a} ${q}Q${kx} ${ky} ${x} ${y}`) + disc(x, y, 14, '#1b1f21') + ring(x, y, 9, 2, '#4a5458') + T(x, y + 5, n, 14) + disc(a, q, 5.5, '#1b1f21'); }).join('') + disc(...KAPPE, 6, '#1b1f21');
  const kerze = (c, j, n) => { const x = kerzeX(n), y = kerzeY(seite(n)); return disc(x, y, 9, '#59646a') + disc(x, y, 5.4, '#f1f2ee') + disc(x, y, 2, STAHL, 1) + (weg(j, 'motor.zkabel') ? T(x + 22, y + 5, n, 14) + marke(j, 'motor.kerze' + n, x, y + seite(n) * 24, 70) : ''); };

  { const alt = S.motor.bg; S.motor.bg = (c, j) => (luft(c) ? motorgrund(c, j) : alt(c, j)); }
  anders('motor', 'saugrohr', { d: saugrohr, nenn: 'Ansaugrohr mit Vorwärmung', bolts: () => SAUGBOLZEN, nm: 19, preis: 128, hinweis: 'Ein einziges dünnes Rohr für beide Seiten. Heißes Abgas wärmt es unter dem Vergaser vor.' });
  anders('motor', 'vflansch', { d: flansch, nenn: 'Dichtung unter dem Vergaser', bolts: () => [], preis: 3, hinweis: 'Ein Stück Papier zwischen Vergaser und Ansaugrohr. Wer die Muttern zu fest zieht, verbiegt den Flansch, und dann saugt der Motor hier falsche Luft.' });
  anders('motor', 'vergaser', { d: vergaser, bolts: () => VBOLZEN, nm: 20, min: 20, preis: 265 });
  anders('motor', 'luftfilter', { d: filter, bolts: () => [[204, 200]], nenn: 'Luftfilter' });
  anders('motor', 'unterdruck', { d: unterdruck });
  anders('motor', 'zspule', { d: spule, bolts: () => [[276, 98], [306, 98]] });
  anders('motor', 'verteiler', { d: verteiler, bleibt: 0, bolts: () => [[88, 186]], nm: 20, min: 8, hinweis: 'Er steckt im Gehäuse und dreht halb so schnell wie die Kurbelwelle. Eine Mutter hält ihn am Motor, eine Klemme an seinem Hals. Zum Ausbauen löst man nur die Mutter, dann bleibt die Zündung eingestellt.' });
  anders('motor', 'vlaeufer', { d: laeufer });
  anders('motor', 'vkappe', { d: kappe, bolts: () => [[KAPPE[0] - 26, KAPPE[1]], [KAPPE[0] + 26, KAPPE[1]]] });
  anders('motor', 'zkabel', { d: kabelsatz });
  for (const n of [1, 2, 3, 4]) anders('motor', 'kerze' + n, { d: (c, j) => kerze(c, j, n), bolts: () => [[kerzeX(n), kerzeY(seite(n))]] });
  ohne('motor', 'nwsensor');
  S.motor.teile.splice(S.motor.teile.findIndex((t) => t.id === 'verteiler'), 0, { id: 'benzinp', name: 'Benzinpumpe', wenn: luft, d: benzinpumpe, bolts: PUMPENBOLZEN, nm: 20, min: 25, preis: 48, fit: 'code', hinweis: 'Ein Stößel vom Verteilerantrieb drückt auf eine Gummihaut, und die saugt das Benzin von ganz vorn aus dem Tank. Reißt sie, läuft das Benzin ins Motoröl.' });

  // ---------- Gebläse und Keilriemen, von hinten gesehen ----------
  /* Der Käfer hat kein Kühlwasser. Ein Lüfterrad bläst Luft über Ölkühler und Zylinder, und es sitzt auf derselben Welle wie die Lichtmaschine.
     Reißt der Keilriemen, fehlt beides zugleich: Strom und Kühlung. */
  const LIMA = [180, 142], KURBEL = [180, 318], RS = 31, RK = 45; // Lichtmaschine und Kurbelwelle, dazu die Halbmesser ihrer Riemenscheiben
  const KASTEN = 'M46 238V206Q46 176 78 170Q82 34 180 34Q278 34 282 170Q314 176 314 206V238Z';
  /** Zylinder mit Kopf und Ventildeckel im Schnitt von hinten. s = -1 links */
  const flanke = (s) => `<g transform="translate(180 0) scale(${s} 1)">${box(50, 262, 70, 62, 3, '#7c878b')}${wieder(8, (i) => L(`M${55 + i * 8.6} 260v66`, i % 2 ? '#59646a' : '#aab4b8', 2.6))}${box(118, 256, 34, 74, 5, ALU)}${wieder(4, (i) => L(`M${122 + i * 8} 260v66`, '#7c878b', 2))}${box(150, 262, 22, 62, 8, NACHT)}${L('M152 270V318', '#fff', 1.8, .2)}${hose('M128 330Q132 362 112 372', 16, HEISS)}</g>`;
  /** Motor von hinten, ohne alles, was man abschrauben kann */
  function rumpf(c, j) {
    return (weg(j, 'kopf.kopf') ? '' : flanke(-1) + flanke(1))
      + P('M130 262L146 246H214L230 262V340L212 362H148L130 340Z', ALU) + L('M180 248V360', O, 1.6, .55) + [270, 346].map((y) => schraube(170, y, 3.6) + schraube(190, y, 3.6)).join('') + disc(...KURBEL, 20, LOCH) + disc(...KURBEL, 13, STAHL)
      + P('M160 246H200L206 196H154Z', '#8b969b') + L('M166 240L170 202M194 240L190 202', '#59646a', 3) // Träger der Lichtmaschine
      + hose('M210 236Q236 232 244 214', 22, '#8b969b') + disc(247, 208, 15, NACHT) + ring(247, 208, 9.5, 2, '#59646a')
      + (weg(j, 'heizung.topf') ? '' : box(30, 368, 300, 30, 14, HEISS) + L('M50 375H310', '#fff', 2, .22) + (weg(j, 'heizung.rohre') ? '' : [134, 226].map((x) => disc(x, 390, 10, STAHL) + disc(x, 390, 6.5, LOCH, 1)).join('')));
  }
  const geblaesegrund = (c, j) => grund('#4d5654') + rumpf(c, j);
  const gkasten = () => P(KASTEN, '#20272a') + L('M58 230V208Q58 186 86 180M302 230V208Q302 186 274 180', '#fff', 2, .16) + `<path d="M92 160Q96 48 180 48Q264 48 268 160" fill="none" stroke="#fff" stroke-width="2.4" opacity=".18" stroke-linecap="round"/>` + L('M50 222H310', '#000', 2, .5) + [[60, 228], [120, 228], [240, 228], [300, 228]].map(([x, y]) => schraube(x, y, 3.6)).join('') + ring(...LIMA, 66, 3, '#3a4448') + [45, 135, 225, 315].map((g) => schraube(LIMA[0] + 58 * Math.cos(g / 57.3), LIMA[1] + 58 * Math.sin(g / 57.3), 4)).join('') + hose('M66 196Q34 190 26 224L22 262', 20, '#6b767a') + hose('M294 196Q326 190 334 224L338 262', 20, '#6b767a');
  /** Lüfterrad mit seinen gebogenen Schaufeln */
  const luefterrad = () => disc(...LIMA, 76, '#6b767a') + rays(...LIMA, 24, () => '<path d="M-3 -74Q8 -62 4 -44" fill="none" stroke="#23282b" stroke-width="6"/><path d="M-3 -73Q8 -62 4 -45" fill="none" stroke="#c6ced1" stroke-width="3.2"/>') + disc(...LIMA, 42, '#8b969b') + ring(...LIMA, 34, 2, '#59646a') + disc(...LIMA, 15, STAHL) + disc(...LIMA, 7, '#59646a', 1);
  /** Ölkühler: Er steht aufrecht im Luftstrom vor Zylinder 3 */
  const oelkuehler = () => box(88, 176, 40, 78, 4, '#59646a') + wieder(10, (i) => L(`M91 ${181 + i * 7.4}h34`, i % 2 ? '#c6ced1' : '#8b969b', 3.6)) + box(84, 248, 48, 10, 3, STAHL) + [92, 124].map((x) => schraube(x, 253, 3.4)).join('');
  /** Zwei Klappen unten im Kasten geben der Luft den Weg frei. Eine Feder zieht sie auf, der kalte Thermostat hält sie zu. */
  const klappen = () => L('M66 246H294', O, 7) + L('M66 246H294', '#c6ced1', 4) + [[60, 1], [300, -1]].map(([x, s]) => P(`M${x} 242l${s * 48} -14v-8l${-s * 48} 14z`, '#8b969b') + disc(x + s * 4, 246, 5, STAHL)).join('') + L('M262 246V292', '#c6ced1', 3);
  const thermostat = () => P('M240 332V286H284V332', 'none', 3) + L('M240 332V286H284V332', '#8b969b', 4) + wieder(5, (i) => box(250, 294 + i * 7, 24, 7, 3, '#c9a24a')).replace(/stroke-width="1.6" opacity=".35"/g, 'stroke-width="1" opacity=".3"') + L('M262 294V250', '#c6ced1', 3) + schraube(262, 334, 4.4);
  const bleche = () => [-1, 1].map((s) => `<g transform="translate(180 0) scale(${s} 1)">${P('M54 332H118L112 352H62Z', BLECH)}${L('M62 338H112', '#fff', 1.6, .22)}${wieder(3, (i) => L(`M${70 + i * 17} 344h8`, '#8b969b', 3))}</g>`).join('');
  const lichtmaschine = () => disc(...LIMA, 48, '#3a4448') + rays(...LIMA, 4, () => '<path d="M-12 -40a42 42 0 0 1 24 0l-4 11a30 30 0 0 0 -16 0z" fill="#15181a" stroke="#23282b" stroke-width="1.4"/>') + ring(...LIMA, 47, 3, '#59646a') + disc(...LIMA, 26, '#8b969b') + disc(...LIMA, 10, STAHL) + box(126, 176, 108, 12, 3, STAHL) + box(172, 184, 16, 12, 3, STAHL) + [[132, 118, 'D+'], [228, 118, 'DF']].map(([x, y, t]) => disc(x, y, 7, KUPFER) + T(x + (x < 180 ? -16 : 16), y + 5, t, 13)).join('');
  const LIMABOLZEN = [[139, 101], [221, 101], [139, 183], [221, 183]];
  /** Die Kohlen schleifen auf dem Kollektor. Man sieht sie durch die Fenster im Gehäuse. */
  const kohlen = () => [[180, 104, 0], [180, 180, 180]].map(([x, y, w]) => `<g transform="translate(${x} ${y}) rotate(${w})">${box(-7, -4, 14, 16, 2, '#4a4038')}${L('M0 -4q6 -8 16 -6', '#c9853f', 2.4)}${L('M-9 -2q9 -12 18 0', '#c6ced1', 2)}</g>`).join('');
  const rillen = (x, y, r, f = STAHL) => disc(x, y, r, '#30383c') + disc(x, y, r * .9, f) + ring(x, y, r * .74, 1.4, 'rgba(0,0,0,.3)');
  /** Riemenscheibe der Lichtmaschine: zwei Hälften, dazwischen dünne Scheiben. Je weniger dazwischen liegen, desto höher läuft der Riemen und desto strammer sitzt er. */
  const lscheibe = () => rillen(...LIMA, RS) + rays(...LIMA, 3, () => '<path d="M-6 -21h12l-2 7h-8z" fill="#59646a" stroke="#23282b" stroke-width="1.2"/>') + ring(...LIMA, 12, 2.4, '#c9a24a') + disc(...LIMA, 9, STAHL) + P(`M${LIMA[0] - 6} ${LIMA[1] - 3.4}l6 -3.4l6 3.4v6.800l-6 3.400l-6 -3.400z`, '#dfe5e7', 1.2) + box(LIMA[0] + RS * .62, LIMA[1] - 4, 8, 8, 1, LOCH);
  /** Riemenscheibe der Kurbelwelle mit den Kerben für den oberen Totpunkt und die Zündung */
  const kscheibe = () => rillen(...KURBEL, RK) + rays(...KURBEL, 4, () => '<ellipse cy="-24" rx="8" ry="6" fill="#59646a" stroke="#23282b" stroke-width="1.2"/>') + disc(...KURBEL, 11, '#8b969b') + disc(...KURBEL, 7, STAHL) + [[-3, '#f2b632'], [7, '#c23a2d']].map(([g, f]) => { const a = (g - 90) / 57.3; return L(`M${z(KURBEL[0] + Math.cos(a) * (RK - 6))} ${z(KURBEL[1] + Math.sin(a) * (RK - 6))}L${z(KURBEL[0] + Math.cos(a) * (RK + .5))} ${z(KURBEL[1] + Math.sin(a) * (RK + .5))}`, f, 3); }).join('') + L(`M180 ${KURBEL[1] - RK - 10}v7`, '#f2b632', 3);
  /** Keilriemen um beide Scheiben. bauch = so weit gibt er links und rechts nach */
  function keilriemen(bauch = 0) {
    const [x, y0] = LIMA, y1 = KURBEL[1], a = RS - 2, b = RK - 3, s = (b - a) / (y1 - y0), w = Math.asin(s), cx = Math.cos(w), sx = Math.sin(w), m = (y0 + y1) / 2, q = (v) => `Q${z(x + v * ((a + b) / 2 * cx - bauch))} ${m}`;
    const d = `M${z(x - a * cx)} ${z(y0 - a * sx)}A${a} ${a} 0 1 1 ${z(x + a * cx)} ${z(y0 - a * sx)}${q(1)} ${z(x + b * cx)} ${z(y1 - b * sx)}A${b} ${b} 0 1 1 ${z(x - b * cx)} ${z(y1 - b * sx)}${q(-1)} ${z(x - a * cx)} ${z(y0 - a * sx)}Z`;
    return `<path d="${d}" fill="none" stroke="${O}" stroke-width="12"/><path d="${d}" fill="none" stroke="#30383c" stroke-width="9"/><path d="${d}" fill="none" stroke="#6b767a" stroke-width="1.6" opacity=".7"/>`;
  }
  S.geblaese = {
    name: 'Gebläse & Keilriemen', wenn: luft, bg: geblaesegrund,
    teile: [
      { id: 'bleche', name: 'Luftleitbleche unter den Zylindern', d: bleche, need: ['geblaese.kasten'], bolts: [[92, 338], [268, 338]], nm: 7, min: 20, preis: 24, fit: 'code', hinweis: 'Sie klemmen unter den Zylindern und zwingen die Luft einmal ganz herum. Fehlen sie, bleibt die Unterseite heiß.' },
      { id: 'kuehler', name: 'Ölkühler mit Dichtringen', d: oelkuehler, need: ['geblaese.kasten'], bolts: [[92, 253], [124, 253]], nm: 7, min: 25, preis: 78, fit: 'code', nass: 'oel', hinweis: 'Das ganze Öl läuft hier durch, mitten im Luftstrom. Zylinder 3 bekommt dahinter nur noch vorgewärmte Luft.' },
      { id: 'klappen', name: 'Luftklappen mit Gestänge', d: klappen, need: ['geblaese.kasten'], bolts: [[64, 246], [296, 246]], nm: 6, min: 20, preis: 46, fit: 'code', tun: { id: 'gaengig', label: 'Klappen gängig machen und einstellen', min: 15, stoff: 'rost', danach: 'Beide Klappen fallen von selbst auf und gehen ohne Kraft wieder zu.' } },
      { id: 'thermostat', name: 'Thermostat für die Kühlluft', d: thermostat, bolts: [[262, 334]], nm: 10, min: 20, preis: 68, fit: 'code', hinweis: 'Ein Faltenbalg aus Messing, gefüllt mit einer Flüssigkeit, die bei 65 Grad verdampft. Kalt ist er kurz und hält die Klappen zu.' },
      { id: 'rad', name: 'Lüfterrad', d: luefterrad, need: ['geblaese.kasten'], bolts: [LIMA], nm: 59, min: 20, preis: 64, fit: 'code', toolrein: 'dreh' },
      { id: 'kasten', name: 'Gebläsekasten', d: gkasten, need: ['geblaese.lima', 'motor.zspule', 'geblaese.thermostat'], bolts: [[60, 228], [300, 228]], nm: 10, min: 35, preis: 145, fit: 'code', tun: { id: 'putzen', label: 'Laub und Öl herausholen, Kühlrippen freiblasen', min: 25, tool: 'kompri', lose: 1, danach: 'Zwischen den Rippen sieht man wieder durch.' }, hinweis: 'Er verteilt die Luft: links über den Ölkühler, rechts und links über die Zylinder, und ein Teil geht zu den Heizbirnen.' },
      { id: 'lima', name: 'Lichtmaschine', d: lichtmaschine, need: ['geblaese.riemen', 'motor.vergaser', 'strom.batterie'], bolts: LIMABOLZEN, nm: 10, min: 50, preis: 215, fit: 'code', hinweis: 'Eine alte Gleichstrommaschine. Im Leerlauf liefert sie kaum Strom, darum darf die Ladekontrolle dort ein wenig glimmen.' },
      { id: 'kohlen', name: 'Kohlebürsten der Lichtmaschine', d: kohlen, bolts: [[180, 100], [180, 184]], nm: 1, min: 15, preis: 9, fit: 'code', lager: 1, hinweis: 'Zwei Stück Kohle, von Federn auf den Kollektor gedrückt. Über sie fließt der ganze Strom.' },
      { id: 'riemen', name: 'Keilriemen', d: () => keilriemen(), need: ['geblaese.scheibe'], min: 5, preis: 9, fit: 'mm', lager: 1, norm: 1, hinweis: 'Er treibt Lichtmaschine und Lüfterrad zugleich. Leuchtet beim Fahren die rote Lampe, muss der Käfer sofort stehen bleiben.' },
      { id: 'scheibe', name: 'Riemenscheibe der Lichtmaschine', d: lscheibe, bolts: [LIMA], nm: 59, min: 10, preis: 22, fit: 'code', hinweis: 'Zwei Hälften mit dünnen Scheiben dazwischen. Mit ihnen stellt man die Spannung ein.' },
      { id: 'kscheibe', name: 'Riemenscheibe der Kurbelwelle', d: kscheibe, need: ['geblaese.riemen'], bolts: [KURBEL], nm: 44, min: 15, preis: 38, fit: 'code', hinweis: 'In ihrem Rand sind Kerben. Steht eine davon über der Fuge vom Gehäuse, weiß man genau, wo die Kolben sind.' },
    ],
  };

  // ---------- Auspuff und Heizung, von unten gesehen: vorn ist oben, rechts im Bild liegt die Fahrerseite ----------
  /* Der Käfer heizt mit seinem Auspuff: Um jedes Auspuffrohr sitzt eine Blechhülle, die Heizbirne. Das Gebläse drückt Luft hindurch, und die geht durch die Schweller nach vorn.
     Ist das Rohr darin durchgerostet, kommt mit der warmen Luft auch Abgas in den Innenraum. */
  const spiegelbild = (fn) => fn(1) + `<g transform="translate(360 0) scale(-1 1)">${fn(-1)}</g>`;
  /** Motor von unten: Gehäuse, Stößelrohre, Köpfe und Deckel */
  function motorunten(c, j, sieb = 1) {
    return spiegelbild(() => box(18, 104, 26, 186, 9, NACHT) + L('M24 116V278', '#fff', 2, .2) + box(42, 98, 30, 198, 4, ALU) + wieder(5, (i) => L(`M${47 + i * 5} 102V292`, '#7c878b', 1.6)) + [146, 246].map((y) => box(70, y - 40, 46, 80, 3, '#7c878b') + wieder(6, (i) => L(`M${74 + i * 7.6} ${y - 42}v84`, i % 2 ? '#59646a' : '#aab4b8', 2.6))).join('')
      + (weg(j, 'kopf.rohre') ? '' : [124, 144, 248, 268].map((y) => box(68, y - 5, 60, 10, 4, '#c6ced1') + wieder(3, (i) => L(`M${72 + i * 4} ${y - 4}v8M${116 + i * 4} ${y - 4}v8`, '#59646a', 1.4))).join('')))
      + P('M126 92L140 76H220L234 92V300L220 316H140L126 300Z', ALU) + L('M180 78V170M180 250V314', O, 1.6, .5) + wieder(4, (i) => L(`M136 ${104 + i * 16}h30M194 ${104 + i * 16}h30M136 ${272 + i * 10}h30M194 ${272 + i * 10}h30`, '#7c878b', 3)) + (sieb ? disc(180, 206, 35, '#8b969b') + wieder(6, (i) => { const a = i * 1.0472; return schraube(180 + 29 * Math.cos(a), 206 + 29 * Math.sin(a), 3.4); }) + disc(180, 206, 9, STAHL) : '');
  }
  function heizgrund(c, j) {
    return grund('#59625f') + P('M96 -6H264L250 66H110Z', GUSS) + wieder(5, (i) => L(`M${128 + i * 26} 6V56`, '#4a5458', 3)) + spiegelbild(() => box(-6, 20, 116, 20, 5, '#525f65') + P('M112 -6H132L122 74H100Z', '#39434a')) + motorunten(c, j);
  }
  /** Heizbirne: Blechhülle mit Naht, vorn der Klappenkasten, hinten der Stutzen für die Luft vom Gebläse. Innen läuft das Auspuffrohr. */
  const birne = () => hose('M62 292V324', 16, HEISS) + hose('M108 118Q112 96 92 92', 15, HEISS) + P('M50 112Q50 98 64 98H104Q116 98 116 112V272Q116 290 100 290H64Q50 290 50 274Z', '#a39a8c') + L('M83 104V284', '#6a5f50', 2) + wieder(9, (i) => L(`M56 ${122 + i * 18}h54`, '#7c7264', 2.4)) + box(94, 284, 20, 16, 4, '#8b969b') + [104, 294].map((y) => schraube(60, y, 3.6)).join('');
  const BIRNENBOLZEN = [[60, 104], [60, 294]];
  const topf = () => box(36, 318, 288, 40, 18, HEISS) + L('M56 328H304', '#fff', 2.4, .22) + L('M116 320V356M244 320V356', '#5f5144', 2.4) + [62, 298].map((x) => box(x - 13, 310, 26, 12, 3, '#6f5f50')).join('');
  const endrohre = () => [132, 228].map((x) => box(x - 9, 354, 18, 44, 4, STAHL) + L(`M${x - 4} 360v34`, '#fff', 2, .5) + box(x - 12, 352, 24, 9, 2, '#8b969b')).join('');
  const dichtungen = () => [62, 298].map((x) => ring(x, 316, 9, 4, '#c9a24a') + disc(x, 316, 7, LOCH, 1)).join('') + [104, 256].map((x) => ring(x, 304, 9, 3.4, '#c6ced1')).join('');
  const kasten2 = () => spiegelbild(() => box(66, 74, 44, 28, 4, '#6b767a') + L('M72 88H104', '#c6ced1', 3) + disc(66, 88, 5, STAHL) + L('M66 88L52 76', '#c6ced1', 4) + disc(52, 76, 3.4, '#c9a24a', 1));
  const zuege = () => spiegelbild(() => L('M52 76Q46 40 60 -6', O, 5.4) + L('M52 76Q46 40 60 -6', '#aab4b8', 3) + box(47, 66, 10, 9, 2, KUPFER));
  const heizschlauch = () => spiegelbild(() => hose('M88 74Q88 40 72 -8', 25, '#6b767a') + wieder(6, (i) => L(`M${z(75 + i * 1.8)} ${z(66 - i * 12)}h26`, '#3a4246', 2)) + box(74, 66, 28, 8, 2, STAHL) + hose('M104 294Q104 312 126 306', 16, '#6b767a'));
  S.heizung = {
    name: 'Auspuff & Heizung', lift: 1, wenn: luft, bg: heizgrund,
    teile: [
      { id: 'birnel', name: 'Heizbirne links', d: () => `<g transform="translate(360 0) scale(-1 1)">${birne()}</g>`, need: ['heizung.topf', 'heizung.zuege', 'heizung.schlauch'], bolts: BIRNENBOLZEN.map(([x, y]) => [360 - x, y]), nm: 19, min: 35, preis: 189, fit: 'code', hinweis: 'Das Auspuffrohr von Zylinder 3 läuft mitten hindurch und ist mit Rippen besetzt. An ihnen wärmt sich die Luft.' },
      { id: 'birner', name: 'Heizbirne rechts', d: birne, need: ['heizung.topf', 'heizung.zuege', 'heizung.schlauch'], bolts: BIRNENBOLZEN, nm: 19, min: 35, preis: 189, fit: 'code', hinweis: 'Das Auspuffrohr von Zylinder 1 läuft mitten hindurch und ist mit Rippen besetzt. An ihnen wärmt sich die Luft.' },
      { id: 'klappen', name: 'Heizklappen (Paar)', d: kasten2, need: ['heizung.zuege', 'heizung.schlauch'], bolts: [[72, 80], [288, 80]], nm: 6, min: 20, preis: 34, fit: 'code', hinweis: 'Zu heißt: Die warme Luft geht nach unten ins Freie. Auf heißt: Sie strömt durch die Schweller nach vorn.', tun: { id: 'gaengig', label: 'Klappen entrosten und schmieren', min: 15, stoff: 'rost', danach: 'Beide Klappen drehen frei und schließen dicht.' } },
      { id: 'dichtung', name: 'Auspuffdichtungen mit Schellen', d: dichtungen, need: ['heizung.topf'], min: 8, preis: 16, fit: 'code', lager: 1, klein: 1, norm: 1 },
      { id: 'topf', name: 'Auspufftopf', d: topf, need: ['heizung.rohre'], bolts: [[56, 316], [304, 316], [104, 312], [256, 312]], nm: 19, min: 30, preis: 118, fit: 'code', tun: { id: 'schweissen', label: 'Loch schweißen', min: 30, tool: 'schweiss', danach: 'Die Naht ist dicht.' } },
      { id: 'rohre', name: 'Endrohre (Paar)', d: endrohre, bolts: [[122, 356], [238, 356]], nm: 10, min: 10, preis: 32, fit: 'code', lager: 1, hinweis: 'Zwei kurze Rohre mit Blech und Löchern darin. Von ihnen kommt das Pfeifen, an dem man jeden Käfer erkennt.' },
      { id: 'zuege', name: 'Heizungszüge (Paar)', d: zuege, bolts: [[52, 71], [308, 71]], nm: 4, min: 25, preis: 19, fit: 'code', lager: 1, hinweis: 'Zwei Seile von den Hebeln neben der Handbremse bis zu den Klappen, fast drei Meter lang.' },
      { id: 'schlauch', name: 'Luftschläuche der Heizung (Satz)', d: heizschlauch, min: 12, preis: 24, fit: 'code', lager: 1 },
    ],
  };

  // ---------- Ölsieb, Ölpumpe und Öldruck, von unten gesehen ----------
  /** Der Käfer hat keinen Ölfilter, nur ein Sieb. Es sitzt mit sechs Hutmuttern unten im Gehäuse. */
  const SIEB = [180, 206];
  const sechsum = (r) => Array.from({ length: 6 }, (_, i) => [z(SIEB[0] + r * Math.cos(i * 1.0472)), z(SIEB[1] + r * Math.sin(i * 1.0472))]);
  function oelgrund(c, j) {
    return grund('#59625f') + `<g transform="translate(-144 -124) scale(1.8 1.6)">${motorunten(c, j, 0)}</g>` + disc(...SIEB, 78, '#8b969b') + disc(...SIEB, 60, LOCH) + (weg(j, 'oel.sieb') ? sechsum(69).map(([x, y]) => disc(x, y, 4.5, STAHL)).join('') + box(168, 176, 24, 60, 8, '#59646a') + disc(180, 206, 9, LOCH) : '') + disc(102, 330, 17, LOCH) + (weg(j, 'oel.pumpe') ? disc(180, 352, 27, LOCH) + disc(180, 352, 8, STAHL) : '');
  }
  const siebbild = () => disc(...SIEB, 76, STAHL) + ring(...SIEB, 58, 1.6, 'rgba(0,0,0,.3)') + ring(...SIEB, 77, 2.4, '#d8cdb4') + sechsum(66).map(([x, y]) => disc(x, y, 7, '#dfe5e7') + disc(x, y, 3, '#8b969b', 1)).join('') + disc(...SIEB, 22, '#8b969b');
  const oelpumpe = () => box(146, 322, 68, 60, 12, ALU) + disc(180, 352, 17, '#8b969b') + disc(180, 352, 6, STAHL) + PUMPENMUTTERN.map(([x, y]) => schraube(x, y, 4.6)).join('');
  const PUMPENMUTTERN = [[155, 331], [205, 331], [155, 373], [205, 373]];
  const druckregler = () => disc(102, 330, 15, STAHL) + L('M92 330H112', O, 4) + ring(102, 330, 15, 2.4, '#b5763c');
  const druckschalter = () => box(276, 84, 16, 32, 4, KUPFER) + hose('M284 84Q286 50 268 30', 4, '#1f2426');
  { const alt = S.oel.bg; S.oel.bg = (c, j) => (luft(c) ? oelgrund(c, j) : alt(c, j)); }
  { const alt = S.oel.name; S.oel.name = (c) => (c && luft(c) ? 'Ölsieb & Ölpumpe' : alt); }
  ohne('oel', 'kfilter', 'simmer', 'lager', 'wanne', 'gewinde', 'filter', 'schutz');
  anders('oel', 'schalter', { d: druckschalter, bolts: () => [[284, 98]], need: () => [] });
  anders('oel', 'pumpe', { nenn: 'Ölpumpe', wenn: true, d: oelpumpe, need: () => ['geblaese.kscheibe'], bolts: () => PUMPENMUTTERN, nm: 14, preis: 58, hinweis: 'Zwei Zahnräder, angetrieben vom Ende der Nockenwelle. Sind ihr Deckel und die Räder eingelaufen, sinkt der Druck im Leerlauf.' });
  anders('oel', 'ablass', { d: () => disc(...SIEB, 15, STAHL) + ring(...SIEB, 15, 3, '#b5763c'), bolts: () => [SIEB], nm: 34, need: () => [] });
  S.oel.teile.push(
    { id: 'sieb', name: 'Ölsieb mit Dichtungen', wenn: luft, d: siebbild, need: ['oel.ablass'], bolts: sechsum(66), nm: 7, kreuz: 1, min: 15, preis: 8, fit: 'code', lager: 1, norm: 1, klein: 1, hinweis: 'Ein Drahtsieb mit einer Dichtung darüber und einer darunter. Feinen Abrieb hält es nicht auf, darum muss das Öl alle 5.000 Kilometer heraus.', tun: { id: 'reinigen', label: 'Sieb auswaschen, neue Dichtungen auflegen', min: 12, kosten: 4, lose: 1, stoff: 'reiniger', danach: 'Das Sieb ist blank, beide Dichtungen sind neu.' } },
    { id: 'regler', name: 'Überdruckventil vom Öl', wenn: luft, d: druckregler, bolts: [[102, 330]], nm: 40, min: 15, preis: 14, fit: 'code', hinweis: 'Ein Kolben mit Feder. Bei kaltem, zähem Öl gibt er nach und lässt es am Ölkühler vorbei.', tun: { id: 'gaengig', label: 'Kolben gangbar machen und Bohrung säubern', min: 12, lose: 1, stoff: 'reiniger', danach: 'Der Kolben gleitet von selbst in seine Bohrung.' } });
  { const l = S.oel.teile, i = l.findIndex((t) => t.id === 'ablass'), a = l.splice(i, 1)[0]; l.push(a); } // zuoberst, auch über dem Sieb

  // ---------- Zündverteiler von oben, Kappe und Finger sind herunten ----------
  /* Ein Schalter, den der Motor selbst betätigt: Vier Nocken auf der Welle drücken die Kontakte auseinander. In diesem Moment bricht der Strom in der Spule zusammen, und es funkt.
     Wie weit sie öffnen, bestimmt, wie lang die Spule vorher laden kann. Und jeder andere Abstand verschiebt auch den Zündzeitpunkt. */
  const ZV = [168, 214], ZR = 118;
  const zvgrund = (c, j) => grund('#4d5654') + L('M-6 214H60', '#1f2426', 9) + disc(...ZV, ZR + 12, '#59646a') + disc(...ZV, ZR, '#3c4549') + disc(...ZV, ZR - 8, '#8b969b') + ring(...ZV, ZR - 14, 1.6, 'rgba(0,0,0,.3)') + [[-128, 0], [128, 0]].map(([x, y]) => box(ZV[0] + x - 7, ZV[1] + y - 16, 14, 32, 3, STAHL)).join('') + L(`M${ZV[0] - 62} ${ZV[1] - 112}l-6 -12`, '#f2b632', 4);
  /** Vier Nocken: ein Quadrat mit runden Ecken. weite = Verdrehung in Grad */
  const nockenform = (r, w) => `<g transform="translate(${ZV[0]} ${ZV[1]}) rotate(${w})"><path d="M${-r * .62} ${-r * .62}Q0 ${-r * .98} ${r * .62} ${-r * .62}Q${r * .98} 0 ${r * .62} ${r * .62}Q0 ${r * .98} ${-r * .62} ${r * .62}Q${-r * .98} 0 ${-r * .62} ${-r * .62}Z" fill="url(#mStahl)" stroke="${O}" stroke-width="1.6"/></g>`;
  const verteilerwelle = () => disc(...ZV, 46, '#6b767a') + [0, 180].map((w) => `<g transform="translate(${ZV[0]} ${ZV[1]}) rotate(${w + 20})">${P('M-34 -10Q-30 -38 0 -40Q14 -40 20 -32Q0 -30 -14 -18Z', '#59646a')}${hose('M20 -30Q34 -20 36 0', 3, '#c9a24a')}</g>`).join('') + nockenform(34, 0) + disc(...ZV, 12, '#8b969b') + box(ZV[0] - 4, ZV[1] - 11, 8, 9, 1, LOCH) + disc(...ZV, 5, STAHL);
  /** Kontaktsatz: Amboss fest auf der Platte, der Hebel schleift mit seinem Nocken auf der Welle. spalt = Abstand der Kontakte im Bild */
  const kontakte = (spalt = 5, farbe = '#dfe5e7') => { const x = ZV[0], y = ZV[1]; return P(`M${x - 92} ${y - 66}L${x - 70} ${y - 96}L${x + 2} ${y - 92}L${x + 8} ${y - 74}L${x - 40} ${y - 66}L${x - 62} ${y - 44}Z`, '#aab4b8') + L(`M${x - 82} ${y - 62}l14 -18`, LOCH, 7) + schraube(x - 74, y - 73, 6) + box(x - 6, y - 92, 14, 20, 2, STAHL) + box(z(x + 8), y - 88, 6, 12, 1.500, farbe)
    + P(`M${z(x + 14 + spalt)} ${y - 90}h12v12l24 6Q${x + 72} ${y - 62} ${x + 72} ${y - 40}l-10 4Q${x + 58} ${y - 52} ${x + 44} ${y - 56}L${x + 16} ${y - 66}l-2 -10Z`, '#c9853f') + box(z(x + 14 + spalt), y - 88, 6, 12, 1.5, farbe) + P(`M${x + 4} ${y - 58}h20l-4 24h-12z`, '#5f4632') + disc(x + 68, y - 38, 9, STAHL) + disc(x + 68, y - 38, 4, '#59646a', 1) + L(`M${x + 76} ${y - 34}Q${x + 92} ${y - 60} ${x + 60} ${y - 84}`, '#c6ced1', 3); };
  const kondensator = () => L('M58 246Q80 240 92 226', '#1f2426', 5) + box(18, 236, 34, 74, 12, STAHL) + box(12, 262, 46, 12, 2, '#8b969b') + schraube(18, 268, 4) + T(35, 298, '0,2 µF', 11, '#23282b');
  const dose = () => L('M286 268L226 250', O, 9) + L('M286 268L226 250', '#c6ced1', 6) + disc(222, 249, 6, STAHL) + `<g transform="rotate(17 306 274)">${box(286, 240, 40, 68, 14, '#6b767a')}${L('M294 248V300', '#fff', 2, .3)}${box(324, 268, 20, 12, 3, STAHL)}</g>` + hose('M340 284Q352 290 366 288', 6, '#22282b');
  S.zvert = {
    name: 'Zündverteiler innen', wenn: luft, need: 'motor.vlaeufer', bg: zvgrund,
    teile: [
      { id: 'dose', name: 'Unterdruckdose', d: dose, need: [], bolts: [[284, 246], [300, 304]], nm: 3, min: 20, preis: 62, fit: 'code', hinweis: 'Unterdruck vom Vergaser zieht an einer Gummihaut, und die dreht die Platte mit den Kontakten. So zündet der Motor bei wenig Gas früher.' },
      { id: 'welle', name: 'Verteilerwelle mit Fliehgewichten', d: verteilerwelle, need: ['zvert.kontakte'], min: 45, preis: 138, fit: 'code', hinweis: 'Je schneller sie dreht, desto weiter schwingen zwei Gewichte unter der Platte hinaus und verdrehen die Nocken nach früh.', tun: { id: 'schmieren', label: 'Fliehgewichte gangbar machen und ölen', min: 15, immer: 1, stoff: 'rost', danach: 'Der Finger springt von allein zurück, wenn man ihn verdreht und loslässt.' } },
      { id: 'kondensator', name: 'Kondensator', d: kondensator, need: [], bolts: [[18, 268]], nm: 2, min: 10, preis: 12, fit: 'code', lager: 1, hinweis: 'Er schluckt den Funken an den Kontakten. Ohne ihn brennen sie in kurzer Zeit ab, und an der Kerze kommt kaum etwas an.' },
      { id: 'kontakte', name: 'Unterbrecherkontakte', d: (c, j) => kontakte(), need: [], bolts: [[ZV[0] - 74, ZV[1] - 73]], nm: 2, min: 15, preis: 8, fit: 'code', lager: 1, hinweis: 'Sie öffnen und schließen bei jeder Zündung. Bei 3.000 Umdrehungen sind das hundertmal in der Sekunde.', tun: { id: 'abstand', label: 'Kontaktabstand einstellen', min: 12, danach: 'Auf der Nockenspitze passt die Lehre mit 0,40 mm saugend hindurch.' } },
    ],
  };

  // ---------- Vergaser auf der Werkbank ----------
  /* Solex 30 PICT: ein einziger Schacht, 30 Millimeter weit. Aus dem Schwimmerbecken kommt das Benzin durch Düsen, deren Löcher auf Hundertstel gebohrt sind.
     Im Schnitt gezeichnet: links das Schwimmerbecken, in der Mitte der Luftschacht, rechts die Startautomatik. */
  const BENZIN = '#d9b45a';
  function vergasgrund(c, j) {
    const d = (k) => da(j, 'vergas.' + k);
    return grund('#b9bfba') + box(-10, 344, 380, 70, 4, '#8a6d4a') + L('M0 356H360M0 378H360', '#6f5537', 2, .6)
      // Gehäuse im Schnitt: Becken, Schacht mit Lufttrichter, Kanäle
      + P('M60 158H262V322L246 336H76L60 322Z', '#a9b3b7') + P('M74 158H150V286H74Z', '#e3e7dc', 1.4) + `<path d="M75 ${d('schwimmer') ? 206 : 214}H149V285H75Z" fill="${BENZIN}" fill-opacity=".55"/>`
      + P('M174 158H242V206Q226 224 242 246V336H174V246Q190 224 174 206Z', '#e3e7dc', 1.4) + L('M150 268H162V212H186', '#59646a', 5) + L('M150 268H162V212H186', BENZIN, 3) + L('M162 268V306H176', '#59646a', 5) + L('M162 268V306H176', BENZIN, 3) + box(178, 206, 12, 9, 2, '#c9a24a')
      + box(56, 330, 210, 12, 3, '#8b969b') + [72, 250].map((x) => schraube(x, 336, 4)).join('');
  }
  const vdeckel = () => P('M56 122H164V92Q164 80 176 80H240Q252 80 252 92V122H268V148H56Z', ALU) + P('M176 92H240V148H176Z', '#e3e7dc', 1.4) + `<g transform="rotate(-62 208 116)">${box(180, 113, 56, 6, 2, '#c9a86a')}</g>` + disc(208, 116, 4, STAHL) + box(30, 128, 30, 10, 3, '#c9a24a') + box(56, 148, 212, 6, 1, '#d8cdb4') + [66, 158, 258].map((x) => schraube(x, 134, 4.4)).join('');
  const schwimmer = () => box(82, 190, 58, 34, 12, '#d9c79a') + L('M92 198H130', '#fff', 2, .5) + L('M140 200Q150 196 150 178', '#c9a24a', 4);
  const nadelventil = () => box(96, 156, 20, 14, 3, '#c9a24a') + P('M100 170h12l-3 10h-6z', STAHL, 1.2);
  const hauptduese = () => box(144, 262, 26, 13, 3, '#c9a24a') + L('M148 268H166', O, 2) + T(157, 288, '125', 11, '#23282b');
  const leerlaufduese = () => box(158, 218, 15, 24, 3, '#c9a24a') + L('M165 222V238', O, 2) + T(150, 232, '55', 11, '#23282b', 'end');
  const abschaltventil = () => box(166, 298, 16, 14, 2, '#c9a24a') + box(116, 294, 52, 22, 5, STAHL) + box(104, 300, 14, 10, 2, KUPFER) + L('M104 305Q90 306 84 318', '#c23a2d', 3);
  const membran = () => box(40, 246, 18, 66, 6, ALU) + L('M58 250Q66 279 58 308', '#c9584a', 5) + L('M40 262L18 296', O, 7) + L('M40 262L18 296', '#c6ced1', 4.4) + disc(40, 262, 4.4, STAHL) + [252, 306].map((y) => schraube(48, y, 3.4)).join('');
  const klappenwelle = () => `<g transform="rotate(-24 208 296)">${box(176, 293, 64, 6, 2, '#c9a86a')}</g>` + disc(208, 296, 6, STAHL) + box(244, 290, 20, 12, 3, '#c9a24a') + L('M254 296L292 322', O, 9) + L('M254 296L292 322', '#c6ced1', 6) + disc(292, 322, 5, STAHL);
  const automatik = () => box(252, 180, 18, 40, 3, '#8b969b') + disc(302, 200, 35, NACHT) + disc(302, 200, 27, '#4a5458') + L('M302 200q0 -8 8 -8t10 10t-14 14t-18 -12t14 -22t28 14', '#c9a24a', 3) + L('M302 200L268 200', '#c6ced1', 3) + [45, 165, 285].map((g) => schraube(302 + 31 * Math.cos(g / 57.3), 200 + 31 * Math.sin(g / 57.3), 3.4)).join('') + box(296, 158, 12, 9, 2, KUPFER) + L('M302 158Q304 138 322 130', '#c23a2d', 3);
  S.vergas = {
    name: 'Vergaser auf der Werkbank', wenn: luft, need: 'motor.vergaser', offen: (j) => j.raus.includes('motor.vergaser'), bank: 1, bg: vergasgrund,
    teile: [
      { id: 'welle', name: 'Drosselklappenwelle mit Buchsen', d: klappenwelle, need: ['vergas.deckel'], min: 60, preis: 38, fit: 'code', toolrein: 'presse', hinweis: 'Ausgeschlagen lässt sie Luft hinein, wo keine hingehört. Der Leerlauf schwankt dann, und keine Schraube bringt ihn zur Ruhe.' },
      { id: 'hduese', name: 'Hauptdüse', d: hauptduese, need: ['vergas.deckel', 'vergas.schwimmer'], min: 5, preis: 7, fit: 'code', lager: 1, tun: { id: 'ausblasen', label: 'Mit Luft ausblasen', min: 6, lose: 1, tool: 'kompri', danach: 'Durch die Bohrung sieht man wieder das Licht.' }, hinweis: 'Die Zahl ist ihr Durchmesser in Hundertstel Millimetern. Nie mit Draht hineinfahren, das weitet sie.' },
      { id: 'lduese', name: 'Leerlaufdüse', d: leerlaufduese, need: ['vergas.deckel'], min: 5, preis: 6, fit: 'code', lager: 1, tun: { id: 'ausblasen', label: 'Mit Luft ausblasen', min: 6, lose: 1, tool: 'kompri', danach: 'Durch die Bohrung sieht man wieder das Licht.' }, hinweis: 'Ihr Loch ist nur gut einen halben Millimeter groß. Ein einziges Körnchen reicht, und der Motor stirbt im Leerlauf ab.' },
      { id: 'schwimmer', name: 'Schwimmer', d: schwimmer, need: ['vergas.deckel'], min: 5, preis: 18, fit: 'code', hinweis: 'Er hebt sich mit dem Benzin und drückt oben die Nadel zu. Läuft er voll, steigt das Benzin über.' },
      { id: 'nadel', name: 'Schwimmernadelventil', d: nadelventil, need: ['vergas.deckel'], min: 8, preis: 14, fit: 'code', lager: 1, tool: '', hinweis: 'Es sitzt im Deckel und macht den Zulauf dicht, sobald das Becken voll ist.' },
      { id: 'membran', name: 'Membran der Beschleunigerpumpe', d: membran, need: [], bolts: [[48, 252], [48, 306]], nm: 3, min: 12, preis: 9, fit: 'code', lager: 1, hinweis: 'Beim Gasgeben spritzt sie einen kleinen Strahl Benzin in den Schacht. Ohne ihn verschluckt sich der Motor.' },
      { id: 'abschalt', name: 'Leerlaufabschaltventil', d: abschaltventil, need: [], bolts: [[142, 305]], nm: 4, min: 8, preis: 24, fit: 'code', lager: 1, hinweis: 'Mit der Zündung bekommt es Strom und zieht eine Nadel zurück. Zündung aus, Nadel zu: So läuft der Motor nicht nach.' },
      { id: 'autom', name: 'Startautomatik', d: automatik, need: [], bolts: [[324, 222], [279, 207], [310, 170]], nm: 2, min: 12, preis: 36, fit: 'code', hinweis: 'Eine Feder aus zwei Metallen, daneben ein Heizdraht. Kalt schließt sie die Starterklappe, nach zwei Minuten Strom ist die Klappe offen.', tun: { id: 'kerbe', label: 'Deckel auf die Kerbe drehen', min: 6, danach: 'Bei 20 Grad liegt die Starterklappe gerade an, nach zwei Minuten steht sie senkrecht.' } },
      { id: 'deckel', name: 'Vergaserdeckel mit Dichtung', d: vdeckel, need: [], bolts: [[66, 134], [158, 134], [258, 134]], nm: 4, min: 8, preis: 14, fit: 'code', lager: 1, klein: 1, hinweis: 'Gerechnet wird nur die Dichtung. Der Deckel selbst kommt wieder drauf.' },
    ],
  };

  // ---------- Fahrwerk: Punkte wie in achsen.js [nach innen, nach vorn, nach oben], Blick von hinten auf das linke Rad ----------
  const A = Achsen, ARM = '#737e83', ROHR = '#59656a', mitte = (q) => A.p(q);
  /** Runder Kotflügel und die Wand der Karosserie, beide durchgeschnitten gezeichnet */
  function radhaus(c, j) {
    const f = A.lack(j, c, .36), hell = A.lack(j, c, .1), R = c.R + 5, aus = A.bogen(-12, R, 1.72, -.32), [ax, ay] = A.rand(-12, R, 1.72), schnitt = `M${ax} ${ay}L28 56Q36 20 88 18H208Q262 22 262 84V146H366`;
    return P(`M${aus}L262 262V84Q262 22 208 18H88Q36 20 28 56Z`, '#39434a', 0) + L(`M${aus}`, O, 6) + L(`M${aus}`, f, 3.5) + P('M28 56Q36 20 88 18H208Q262 22 262 84V146H366V-6H28Z', f) + L('M292 -4V140M330 -4V140', A.lack(j, c, .52), 3) + L(schnitt, O, 9) + L(schnitt, hell, 6);
  }
  const TON = (w) => `M${A.s([46, 6, w + 12])}H372V${A.p([46, 6, w - 12])[1]}H${A.p([46, 6, 0])[0]}Z`;
  /** Stoßdämpfer mit einem Auge unten und oben */
  const daempfer = (a, b, d = 17) => A.achse(a, b, (h) => box(-d / 2, -h * .54, d, h * .54 - 5, 4, '#2f383c') + L(`M${-d * .22} ${z(-h * .5)}V-10`, '#fff', 1.8, .3) + box(-2.5, -h + 12, 5, h * .46 - 10, 1, '#e4e9ea') + box(-d / 2 - 2, -h + 12, d + 4, h * .3, 3, '#4b575c') + disc(0, 0, 9, ROHR) + disc(0, 0, 4, '#c3cbce', 1) + disc(0, z(-h), 9, ROHR) + disc(0, z(-h), 4, '#c3cbce', 1));
  /** Bremse von der Autoseite: vorn das Ankerblech, dahinter die Trommel */
  const vonInnen = (ab) => (ab ? A.backen() : A.topf());

  // Vorderachse: zwei Rohre quer, darin die Federstäbe, an ihren Enden je ein Kurbellenker nach hinten
  const OBEN = [18, 16, 8], UNTEN = [18, 16, -7], GO = [9.5, 0, 10], GU = [9.5, 0, -10], TURM = [22, 15, 33], AUGE = [15, 5, -7];
  function vorn(c, j) {
    const turm = [[15, 16, -12], [27, 16, -12], [27, 16, 12], [26, 16, 36], [18, 16, 36], [15, 16, 12]].map((q, i) => `${i ? 'L' : 'M'}${A.s(q)}`).join('') + 'Z';
    return grund() + radhaus(c, j) + A.stab([20, 24, -6], [66, 24, -6], 9, '#4b575c', .3) + P(turm, '#6d777c') + A.stab(OBEN, [95, 16, 8], 24, ROHR, .3) + A.stab(UNTEN, [95, 16, -7], 24, ROHR, .3)
      + P(TON(0), '#4b575c') + [[52, 10], [52, -9]].map(([u, w]) => A.mutter(...A.p([u, 6, w]), 6)).join('') + L(`M${A.s([50, 6, 2])}H366`, '#6b787d', 5)
      + (weg(j, 'fahrwerk.lager') ? [OBEN, UNTEN].map((q) => (([x, y]) => `<ellipse cx="${z(x)}" cy="${z(y)}" rx="5" ry="10" fill="${LOCH}"/>`)(A.p(q))).join('') : '')
      + (weg(j, 'rad.rad') ? '' : A.rad(c)) + vonInnen(weg(j, 'rad.trommel')) + A.traeger(-1, { oben: 11, unten: -11, hebel: 13, hw: -4, f: GUSS });
  }
  /** Die beiden Rohrenden mit Nadellager und Schmiernippel. Der Nippel allein wäre zum Antippen zu klein, darum gehört ein Stück vom Rohr dazu. */
  const rohrlager = () => [OBEN, UNTEN].map((q) => { const [x, y] = A.p(q); return box(x - 8, y - 14, 12, 28, 3, '#8d979b') + disc(x + 22, y - 12, 3.4, '#c9a24a', 1) + `<rect x="${z(x + 4)}" y="${z(y - 17)}" width="50" height="34" fill-opacity="0"/>`; }).join('');
  const kurbel = (r, g) => A.stab(r, g, 21, ARM, .35) + (([x, y]) => disc(x, y, 15, ARM) + disc(x, y, 8, '#59646a', 1.2) + A.mutter(x, y, 5))(A.p(r)) + disc(...A.p(g), 12, ARM);
  const F = S.fahrwerk, H = S.hachse, LK = S.lenkung, RD = S.rad;
  /** Eigenes Grundbild und eigene Ebenen, für alle anderen Autos bleibt alles gleich */
  function szene(q, neu) { for (const [k, v] of Object.entries(neu)) { const alt = q[k]; q[k] = k === 'ebene' ? { vor: (c, j) => (luft(c) ? v.vor : alt && res(alt.vor, c, j)), d: (c, j) => (luft(c) ? v.d(c, j) : alt ? alt.d(c, j) : '') } : k === 'ordnung' ? (l, c) => (luft(c) ? v(l, c) : alt ? alt(l, c) : l) : (c, j) => (luft(c) ? v(c, j) : res(alt, c, j)); } }
  szene(F, { bg: vorn, ebene: { vor: 'spur', d: (c, j) => (weg(j, 'lenkung.axial') ? '' : A.stab([25, -14, -3], [92, -17, 3], 9, '#aab4b8')) }, ordnung: (l) => ['lager', 'oben', 'querlenker', 'traggelenk', 'federbein', 'spur'].map((id) => l.find((t) => t.id === id)) });
  ohne('fahrwerk', 'antrieb', 'koppel');
  F.teile.unshift({ id: 'lager', name: 'Lager der Kurbellenker (Satz)', wenn: luft, d: rohrlager, need: ['rad.rad', 'fahrwerk.oben', 'fahrwerk.querlenker'], min: 70, preis: 48, fit: 'mm', lager: 1, tool: 'eintreiber', hinweis: 'In jedem Rohrende stecken ein Nadellager und innen eine Buchse. Sie leben vom Fett: Alle 10.000 Kilometer presst man an vier Nippeln neues hinein, bis das alte außen herausquillt.', tun: { id: 'abschmieren', label: 'Vorderachse abschmieren', min: 15, immer: 1, stoff: 'fett', tool: 'fettpresse', danach: 'An allen vier Rohrenden quillt frisches Fett heraus.' } });
  anders('fahrwerk', 'oben', { wenn: true, nenn: 'Kurbellenker oben', d: () => kurbel(OBEN, GO), need: () => ['rad.rad', 'fahrwerk.traggelenk'], bolts: () => [A.p(OBEN)], nm: 45, preis: 84, tool: '', verstellt: '' });
  anders('fahrwerk', 'querlenker', { nenn: 'Kurbellenker unten', d: () => kurbel(UNTEN, GU), need: () => ['rad.rad', 'fahrwerk.traggelenk', 'fahrwerk.federbein'], bolts: () => [A.p(UNTEN)], nm: 45, preis: 84, tool: '', verstellt: '', hinweis: 'Ein kurzer Arm, der auf die Federstäbe gesteckt ist. Eine Madenschraube mit Kontermutter hält ihn, ihre Spitze sitzt in einer Kuhle der Stäbe.', tun: { wenn: (c) => !luft(c) && (c.starr ? !!Achse.soll(c).wie.nl : /^(nut|exz)$/.test(Achse.soll(c).wie.sv)) } });
  anders('fahrwerk', 'federbein', { nenn: 'Stoßdämpfer', d: () => daempfer(AUGE, TURM), need: () => ['rad.rad'], bolts: () => [A.p(TURM), A.p(AUGE)], nm: 32, min: 25, preis: 34, fit: 'mm', tool: '', verstellt: '', hinweis: 'Hier dämpft er nur. Die Federn stecken als Pakete aus flachen Stäben in den beiden Achsrohren.' });
  /** Traggelenk: oben mit der Exzenterbuchse, an der man den Sturz dreht */
  const gelenke = () => A.kugel(GO, -1, 9) + A.kugel(GU, 1, 9) + (([x, y]) => box(x - 11, y + 8, 22, 8, 3, '#e2b33a'))(A.p([9.5, 0, 10]));
  anders('fahrwerk', 'traggelenk', { wenn: true, d: gelenke, need: () => ['rad.rad'], bolts: () => [A.p([9.5, 0, 6]), A.p([9.5, 0, -6])], nm: 60, min: 70, preis: 58, tool: 'gelenk', hinweis: 'Oben und unten je eines, sie sind in die Kurbellenker gepresst. Um den Zapfen vom oberen sitzt die Exzenterbuchse, mit ihr stellt man den Sturz.', verstellt: 'ev' });
  F.teile.find((t) => t.id === 'traggelenk').tun = { tool: 'achs', muss: 'stehen', immer: 1, id: 'sturz', label: 'Sturz einstellen', min: 30, wenn: luft, danach: 'Die Buchse steht richtig, die Mutter ist fest.' };

  // Hinterachse: Pendelachse. Am Getriebe schwenkt ein Rohr, außen sitzt das Rad fest darauf
  const DR = [20, 42, 2], FALTEN = [48, 58];
  function hinten(c, j) {
    const [x, y] = A.p(DR), [gx] = A.p([57, 0, 0]);
    return grund() + radhaus(c, j) + A.stab([22, 42, 2], [90, 42, 2], 38, ROHR, .25) + (weg(j, 'hachse.laengs') ? disc(x, y, 24, ROHR) + disc(x, y, 13, LOCH, 1.2) : '')
      + P(`M${gx + 4} 186Q${gx + 12} 176 ${gx + 26} 176H372V338H${gx + 30}Q${gx + 8} 336 ${gx + 4} 318Z`, ALU) + fins(gx + 34, 190, 60, 50, 4) + [196, 316].map((v) => schraube(gx + 18, v, 5)).join('') + disc(gx + 8, 254, 31, '#8b969b') + ring(gx + 8, 254, 26, 2, '#59646a');
  }
  /** Das verzahnte Ende vom Drehstab. Zu sehen ist es erst, wenn die Federstrebe herunter ist. */
  const stabende = (c, j) => { const [x, y] = A.p(DR); return weg(j, 'hachse.laengs') ? disc(x, y, 12, STAHL) + rays(x, y, 22, () => `<path d="M0 -12v3.500" stroke="${O}" stroke-width="1.300"/>`) + `<circle cx="${z(x)}" cy="${z(y)}" r="25" fill-opacity="0"/>` : ''; };
  const achsrohr = (c, j) => A.stab([9, 0, 0], [54, 0, .5], 27, '#4b575c', .28) + vonInnen(weg(j, 'bremst.trommel')) + A.kreis(8.5, 7.6, GUSS) + [[-5, 5], [5, 5], [-5, -5], [5, -5]].map(([v, w]) => A.mutter(...A.p([8.8, v, w]), 4)).join('');
  function federstrebe() {
    const [x, y] = A.p(DR), v = (l, f, u) => A.laengs(u, `<path d="${l}" fill="${f}" stroke="${O}" stroke-width="1.600" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`), d = 'M-3 5L-3 -5L6 -5.5L38 -4.5Q46 -4 46 1T38 6L6 5.5Z';
    return v(d, '#3f4a4f', 15) + v(d, '#8a959a', 17) + [[-1, 2.5], [4, 2.5], [1.5, -3]].map(([a, b]) => { const [px, py] = A.p([17.2, a, b]); return `<ellipse cx="${px}" cy="${py}" rx="8" ry="5" fill="${LOCH}"/>` + A.mutter(px, py, 5); }).join('') + disc(x, y, 25, '#69757b') + [45, 135, 225, 315].map((a) => schraube(x + 18 * Math.cos(a / 57.3), y + 18 * Math.sin(a / 57.3), 3.6)).join('') + disc(x, y, 9, '#4b575c');
  }
  const DAU = [16, -6, -4], DAO = [24, 24, 24];
  const manschette = () => { const [x0, y] = A.p([FALTEN[0], 0, .5]), [x1] = A.p([FALTEN[1], 0, .5]), n = 5; let o = '', u = ''; for (let i = 0; i <= 2 * n; i++) { const x = z(x0 + (x1 - x0) * i / (2 * n)), r = z((17 + 13 * i / (2 * n)) * (i % 2 ? 1 : .8)); o += `${i ? 'L' : 'M'}${x} ${z(y - r)}`; u = `L${x} ${z(y + r)}${u}`; } return P(`${o}${u}Z`, NACHT) + L(`M${z(x0 + 4)} ${z(y - 5)}H${z(x1 - 3)}`, '#59646a', 2) + [0, 1, 2, 3].map((i) => schraube(z(x0 + 7 + i * 10), z(y + 2), 2.4)).join('') + box(x0 - 4, z(y - 16), 6, 32, 2, STAHL) + box(x1 - 3, z(y - 31), 6, 62, 2, STAHL); };
  szene(H, { bg: hinten, ebene: { vor: 'daempfer', d: achsrohr }, ordnung: (l) => ['rad', 'laengs', 'drehstab', 'daempfer', 'manschette'].map((id) => l.find((t) => t.id === id)) });
  ohne('hachse', 'feder');
  anders('hachse', 'laengs', { wenn: true, nenn: 'Federstrebe', d: federstrebe, need: () => ['hachse.rad', 'hachse.daempfer'], bolts: () => [[-1, 2.5], [4, 2.5], [1.5, -3]].map(([a, b]) => A.p([17.2, a, b])), nm: 108, min: 50, preis: 46, lager: 1, verstellt: 'eh', hinweis: 'Ein Blech, das vorn auf der Verzahnung vom Drehstab steckt und hinten am Achsrohr verschraubt ist. Seine Löcher sind lang: Verschiebt man das Achsrohr darin, ändert sich die Spur.' });
  anders('hachse', 'daempfer', { d: () => daempfer(DAU, DAO), bolts: () => [A.p(DAU), A.p(DAO)], nm: 60, preis: 68, fit: 'mm' });
  H.teile.push(
    { id: 'drehstab', name: 'Drehstab hinten', wenn: luft, d: stabende, need: ['hachse.laengs'], min: 60, preis: 88, fit: 'bau', hinweis: 'Ein runder Stahlstab, 21 Millimeter dick. Innen hat er 40 Zähne, außen 44. Er ist mit L und R gestempelt, denn er ist vorgespannt und darf nur in eine Richtung verdreht werden.', tun: { id: 'winkel', label: 'Federstrebe einstellen', min: 35, lose: 1, danach: 'Der Winkel stimmt, beide Seiten stehen gleich hoch.' } },
    { id: 'manschette', name: 'Achsmanschetten (Paar)', wenn: luft, d: manschette, need: ['hachse.rad'], bolts: () => [0, 3].map((i) => { const [x0, y] = A.p([FALTEN[0], 0, .5]); return [x0 + 7 + i * 10, y + 2]; }), nm: 1, min: 35, preis: 24, fit: 'mm', lager: 1, ohneOel: 1, hinweis: 'Sie hält das Getriebeöl am Gelenk. Zum Wechseln muss die Achse nicht heraus: Die neue ist der Länge nach geteilt und wird um das Rohr herum verschraubt. Die Naht gehört nach hinten, nicht nach unten.' });
  H.teile.find((t) => t.id === 'daempfer').need = ['hachse.rad'];

  // Lenkung: Das Lenkgetriebe sitzt links auf dem oberen Achsrohr. Links geht eine kurze, rechts eine lange Spurstange zum Rad
  const YO = 278, YU = 352, YS = 314, strich = A.strich;
  function lenkbild(c, j) {
    const f = A.lack(j, c, .14), tief = A.lack(j, c, .34), rad = (x) => (x < 100 && weg(j, 'rad.rad') ? box(18, 280, 26, 68, 5, GUSS) : A.reifen(x, 246, 136)), [LX, LY] = A.LR;
    return '<rect width="360" height="400" fill="#c9cfca"/>' + box(-6, -6, 372, 200, 0, '#59656a') + P('M-6 26Q180 6 366 26V126Q180 138 -6 126Z', f) + L('M-6 116Q180 128 366 116', '#dfe5e7', 4) + P('M-6 126Q180 138 366 126V150Q180 160 -6 150Z', tief)
      + disc(LX, 52, 31, '#dfe5e7') + disc(LX, 52, 27, '#1b2124') + ring(LX, 52, 21, 1.4, '#8e999d') + L(`M${LX} 52l-11 -12`, '#e2643c', 2.4) + wieder(5, (i) => L(`M${188 + i * 9} 46V98`, tief, 4)) + box(258, 42, 92, 62, 7, tief) + box(258, 42, 92, 62, 7, 'none') + disc(304, 94, 5, '#dfe5e7', 1.2) + [[160, 104], [244, 104]].map(([x, y]) => disc(x, y, 7, '#1b2124')).join('')
      + strich(`M${LX} ${LY + 4}L126 176`, 22, '#2b3236', .2) + P('M-6 178H366V194H-6Z', f) + P('M-6 194H366V228H-6Z', '#8d989d', 0) + L('M-6 228H366', O, 1.6) + box(112, 170, 30, 28, 5, '#2b3236')
      + strich(`M52 ${YU}H308`, 24, ROHR, .25) + strich(`M52 ${YO}H308`, 24, ROHR, .25) + [44, 300].map((x) => box(x, 246, 16, 126, 4, '#6d777c')).join('') + P(`M166 ${YO - 20}H236L246 ${YO}V${YU}L236 ${YU + 20}H166L156 ${YU}V${YO}Z`, '#4b575c') + [[176, YO], [226, YO], [176, YU], [226, YU]].map(([x, y]) => disc(x, y, 9.5, '#59656a') + A.mutter(x, y, 6)).join('')
      + rad(-14) + rad(330) + [[30, 1], [330, -1]].map(([x, s]) => P(`M${x} 284h${s * 10}l${s * 8} 14v32l${-s * 8} 14h${-s * 10}Z`, ARM)).join('') + (weg(j, 'fahrwerk.spur') ? '' : [58, 302].map((x) => disc(x, YS, 9, ROHR) + disc(x, YS, 4, '#c3cbce', 1)).join(''));
  }
  const gelenkscheibe = () => strich('M134 226L124 250', 11, '#8d989d') + P('M118 194h30l5 13h-40z', '#8d989d') + box(110, 207, 46, 12, 5, NACHT) + P('M113 219h40l-6 12h-28z', '#69757b') + [118, 148].map((x) => box(x - 3, 202, 6, 22, 1.5, STAHL)).join('');
  const lenkgetriebe = () => strich(`M118 ${YO + 8}V${YS}`, 15, '#5b676c', .3) + disc(118, YS, 12, '#5b676c') + P(`M92 ${YO - 28}Q92 ${YO - 36} 100 ${YO - 36}H138Q146 ${YO - 36} 146 ${YO - 28}V${YO + 6}Q146 ${YO + 16} 136 ${YO + 16}H102Q92 ${YO + 16} 92 ${YO + 6}Z`, '#aab3b7') + L(`M98 ${YO - 30}H138`, '#fff', 2, .5) + disc(119, YO - 12, 15, '#8d979b') + A.mutter(119, YO - 12, 10) + disc(119, YO - 12, 4.5, STAHL, 1) + L(`M116 ${YO - 12}h6`, O, 1.6) + [100, 138].map((x) => box(x - 5, YO + 2, 10, 18, 2, '#59656a') + schraube(x, YO + 8, 4)).join('');
  const spurstangen = () => strich(`M70 ${YS}H108`, 9, '#aab4b8') + strich(`M130 ${YS}H290`, 9, '#aab4b8') + [[108, YS], [130, YS]].map(([x, y]) => disc(x, y, 8, ROHR) + disc(x, y, 3.6, '#c3cbce', 1)).join('') + [74, 286].map((x) => box(x - 5, YS - 9, 9, 18, 2, '#c9a24a')).join('') + `<path d="M70 ${YS}H290" fill="none" stroke="#000" stroke-opacity="0" stroke-width="22" pointer-events="stroke"/>`;
  const lenkdaempfer = () => strich(`M166 ${YS + 19}H196`, 6, '#e4e9ea') + strich(`M196 ${YS + 19}H252`, 15, '#3b4448', .3) + L(`M160 ${YS + 4}V${YS + 18}`, O, 8) + L(`M160 ${YS + 4}V${YS + 18}`, ROHR, 5) + [160, 260].map((x) => disc(x, YS + 19, 7.5, ROHR) + disc(x, YS + 19, 3.4, '#c3cbce', 1)).join('');
  szene(LK, { bg: lenkbild });
  ohne('lenkung', 'traeger', 'balg');
  anders('lenkung', 'axial', { nenn: 'Spurstangen (Paar)', d: spurstangen, need: () => ['rad.rad', 'fahrwerk.spur', 'lenkung.daempfer'], bolts: () => [[108, YS], [130, YS]], nm: 30, preis: 38 });
  anders('lenkung', 'getriebe', { d: lenkgetriebe, need: () => ['lenkung.axial', 'lenkung.gelenk'], bolts: () => [[100, YO + 8], [138, YO + 8]], nm: 30, min: 80, preis: 240, verstelltNeu: 'ev', hinweis: 'Eine Schnecke dreht sich, und eine Rolle läuft in ihrem Gang. Genau geradeaus ist sie ohne Spiel, zu den Anschlägen hin wird sie lockerer. Das ist so gebaut.' });
  anders('lenkung', 'daempfer', { wenn: true, d: lenkdaempfer, bolts: () => [[160, YS + 19], [260, YS + 19]], nm: 40, preis: 36, hinweis: 'Er schluckt, was von der Straße in die Lenkung schlägt. Ohne ihn flattert das Lenkrad bei 80.' });
  anders('lenkung', 'gelenk', { nenn: 'Gelenkscheibe der Lenkung', d: gelenkscheibe, bolts: () => [[118, 205], [148, 205]], nm: 20, preis: 18, fit: 'mm', lager: 1, hinweis: 'Eine Scheibe aus Gummi und Gewebe zwischen Lenksäule und Lenkgetriebe. Ein kleines Massekabel führt um sie herum, denn ohne Masse geht die Hupe nicht.' });

  // Vorderrad: eine Trommel auf dem Achszapfen, darin zwei Kegelrollenlager, die man selbst einstellt
  const TQ = Trommel, [TX, TY] = TQ.M, tief6 = (s) => `<g transform="translate(0 6)">${s}</g>`, unten6 = (l) => l.map(([x, y]) => [x, y + 6]);
  const zapfen = () => disc(TX, TY, 34, GUSS) + disc(TX, TY, 19, STAHL) + ring(TX, TY, 15.5, 1.2, '#59646a') + ring(TX, TY, 12.5, 1.2, '#59646a') + box(TX - 5, TY - 5, 10, 10, 1.5, '#c9a24a');
  const radgrund = (c, j) => grund() + P('M-5 40H365V120Q300 70 180 70T-5 130Z', '#59625f') + P('M-6 172L60 186V214L-6 208Z', GUSS) + P('M-6 250L60 236V262L-6 286Z', GUSS) + tief6(disc(TX, TY, 134, '#3c464a') + disc(TX, TY, 128, '#6b767a') + ring(TX, TY, 120, 2, 'rgba(0,0,0,.25)') + (weg(j, 'rad.radzyl') ? disc(TX, 110, 13, LOCH) + [150, 210].map((x) => disc(x, 110, 4, LOCH)).join('') : '') + [[132, 290], [228, 290]].map(([x, y]) => box(x - 11, y - 7, 22, 13, 6, NACHT)).join('') + zapfen());
  const klemmmutter = () => disc(TX, TY, 24, '#dfe5e7') + ring(TX, TY, 20, 5, '#8b969b') + rays(TX, TY, 14, () => `<path d="M-1.6 -23L1.6 -23L1.2 -16L-1.2 -16Z" fill="#c6ced1" stroke="${O}" stroke-width=".8"/>`) + disc(TX, TY, 15, '#aab4b8') + P(`M${TX - 13} ${TY + 9}L${TX - 13} ${TY - 9}L${TX} ${TY - 16}L${TX + 13} ${TY - 9}V${TY + 9}L${TX} ${TY + 16}Z`, STAHL) + disc(TX, TY, 7, LOCH) + box(TX - 3.5, TY - 3.5, 7, 7, 1, '#c9a24a') + L(`M${TX + 5} ${TY + 7}L${TX + 14} ${TY + 16}`, O, 2.4) + disc(TX - 8, TY + 9, 2.6, LOCH, 1);
  const fettkappe = () => disc(TX, TY, 27, STAHL) + ring(TX, TY, 22, 1.6, 'rgba(0,0,0,.35)') + `<path d="M${TX - 17} ${TY - 9}A19 19 0 0 1 ${TX + 2} ${TY - 19}" fill="none" stroke="#fff" stroke-width="2.600" opacity=".6" stroke-linecap="round"/>` + box(TX - 6, TY - 6, 12, 12, 1.5, LOCH) + box(TX - 4, TY - 4, 8, 8, 1, '#c9a24a') + L(`M${TX - 9} ${TY}H${TX + 9}`, '#dfe5e7', 2.4);
  szene(RD, { bg: radgrund, ordnung: (l) => ['radzyl', 'steller', 'belag', 'federn', 'trommel', 'radlager', 'kappe', 'rad'].map((id) => l.find((t) => t.id === id)) });
  ohne('rad', 'abs', 'nabe', 'scheibe', 'halter', 'sattel');
  anders('rad', 'belag', { nenn: 'Bremsbacken vorn (Satz)', d: (c, j) => tief6(TQ.teile.backen(c, j, 'v')), need: () => ['rad.trommel', 'rad.federn'], min: 25, preis: 36, toolrein: '', hinweis: 'Vier Stück für die ganze Achse. Vorn müssen sie den größeren Teil der Arbeit machen.' });
  anders('rad', 'radlager', { nenn: 'Radlager vorn (Satz)', d: () => tief6(klemmmutter()), need: () => ['rad.rad', 'rad.kappe'], bolts: () => [[TX, TY + 6]], nm: 12, min: 30, preis: 38, lager: 1, tool: '', hinweis: 'Zwei Kegelrollenlager, eines außen, eines innen in der Trommel. Die Mutter vom linken Rad hat Linksgewinde, sonst könnte sie sich beim Fahren losdrehen.', tun: { id: 'lagerspiel', label: 'Lagerspiel einstellen', min: 15, wenn: luft, danach: 'Die Druckscheibe lässt sich mit dem Schraubendreher gerade noch verschieben, und die Klemmschraube ist fest.' } });
  RD.teile.push(
    { id: 'radzyl', name: 'Radbremszylinder vorn (Paar)', wenn: luft, d: (c, j) => tief6(TQ.teile.zylinder(c, j, 'zylinderv')), need: ['rad.trommel', 'rad.belag'], bolts: unten6([[162, 110], [198, 110]]), nm: 22, min: 25, preis: 42, fit: 'mm', lager: 1, hinweis: 'Zwei Kolben mit Gummimanschetten. Unter den Staubkappen darf es nie nass sein.' },
    { id: 'steller', name: 'Stellräder vorn (Satz)', wenn: luft, d: (c, j) => tief6(TQ.teile.steller(c, j)), need: ['rad.trommel', 'rad.belag'], min: 12, preis: 24, fit: 'mm', lager: 1, hinweis: 'Zwei Sternräder je Rad, für jede Backe eines. Man dreht sie von hinten durch ein Loch im Ankerblech.', tun: { id: 'gaengig', label: 'Gangbar machen und fetten', min: 15, lose: 1, stoff: 'rost', danach: 'Es dreht sich mit zwei Fingern.' } },
    { id: 'federn', name: 'Federn und Haltestifte vorn (Satz)', wenn: luft, d: (c, j) => tief6(TQ.teile.federn(c, j, 'v')), need: ['rad.trommel'], min: 12, preis: 14, fit: 'mm', lager: 1, norm: 1, klein: 1 },
    { id: 'trommel', name: 'Bremstrommeln vorn (Paar)', wenn: luft, d: (c, j) => tief6(TQ.trommel(c, j) + disc(TX, TY, 24, LOCH) + disc(TX, TY, 15, STAHL) + box(TX - 4, TY - 4, 8, 8, 1, '#c9a24a')), need: ['rad.rad', 'rad.radlager'], min: 20, preis: 74, fit: 'mm', lager: 1, hinweis: 'Sie dreht sich auf dem Achszapfen, das Lager steckt in ihr. Geht sie nicht herunter, hängt sie am Rostrand: Dann dreht man zuerst die Stellräder zurück.', tun: { id: 'nachstellen', label: 'Vorderradbremse nachstellen', min: 15, immer: 1, muss: 'nachstellen', danach: 'Alle vier Stellräder sitzen: anliegen lassen, dann zwei bis drei Zähne zurück. Beide Räder drehen frei.' } },
    { id: 'kappe', name: 'Fettkappe mit Tachoantrieb', wenn: luft, d: () => tief6(fettkappe()), need: ['rad.rad'], min: 5, preis: 7, fit: 'mm', lager: 1, norm: 1, klein: 1, hinweis: 'Links hat sie in der Mitte ein viereckiges Loch. Darin steckt die Tachowelle, sie kommt durch den hohlen Achszapfen und dreht sich mit dem Rad.' });

  /** Der ganze Motor von hinten mit allem, was gerade noch dran ist */
  const vonHinten = (c, j) => rumpf(c, j) + S.geblaese.teile.filter((t) => da(j, `geblaese.${t.id}`)).map((t) => res(t.d, c, j)).join('');

  window.Kaefer = { luft, anders, ohne, szene, vonHinten, KAPPE, turm, kabelweg, kerzeX, kerzeY, kabelmitte: (n) => { const [a, q, kx, ky, x, y] = kabelweg(n); return [z((a + 2 * kx + x) / 4), z((q + 2 * ky + y) / 4)]; }, zylinder, BOXER, LIMA, KURBEL, RS, RK, keilriemen, ZV, nockenform, kontakte };
})();
