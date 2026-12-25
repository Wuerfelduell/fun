/* Der VW Käfer, zweiter Teil: Motor ausbauen und zerlegen, Kupplung, Strom, Sicherungen, Bremspedal, Scheibe.
   Steht hinter kabine.js und scheibe.js, weil auch deren Baugruppen beim Käfer anders aussehen. Der erste Teil ist kaefer.js.
   anders(szene, teil, {…}) ändert ein Teil nur für den Käfer, ohne(szene, …teile) nimmt es ihm weg, szene(q, {…}) gibt ihm einen eigenen Hintergrund. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, grund } = Zeichne, S = SCENES, { luft, anders, ohne, szene, vonHinten } = Kaefer, T = Motorbau.T, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#262c2f', LOCH = '#15181a', MESSING = '#c9a24a';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k);
  const farbe = (c, j) => (j && j.farbe) || c.farben[0], dunkler = (f, t) => Raum.ton(Raum.hell(f), t), teil = (s, id) => S[s].teile.find((t) => t.id === id);
  const beide = (fn) => fn(1) + `<g transform="translate(360 0) scale(-1 1)">${fn(-1)}</g>`;

  // ---------- Motor ausbauen: von hinten gesehen, das Auto steht hoch ----------
  /* Das Getriebe bleibt im Auto. Nach vier Schrauben zieht man den Motor ein Stück nach hinten und lässt ihn auf dem Wagenheber hinunter. */
  const HALTER = [[134, 146], [226, 146], [142, 226], [218, 226]], MITTE = 196, KLEIN = .6;
  const ort = (x, y) => [z(180 + (x - 180) * KLEIN), z(MITTE + (y - 200) * KLEIN)]; // Punkt aus dem Bild vom Gebläse
  function heckgrund(c, j) {
    const heber = P('M112 392L128 366H232L248 392Z', '#a5342a') + L('M150 366L206 338M206 366L150 338', '#59646a', 8) + box(134, 328, 92, 11, 3, '#30383c') + [126, 234].map((x) => disc(x, 390, 8, NACHT)).join('');
    return grund('#39423f') + beide(() => box(2, 252, 46, 126, 15, '#1c2022') + wieder(9, (i) => L(`M6 ${266 + i * 12}h38`, '#30383c', 2.4))) + P('M66 -6H294V262H66Z', '#5b6763') + wieder(4, (i) => L(`M${92 + i * 58} 10V96`, '#4a5552', 5))
      + disc(180, 188, 72, GUSS) + ring(180, 188, 62, 2.4, '#4a5458') + disc(180, 188, 50, '#30383c') + disc(180, 188, 22, '#59646a') + disc(180, 188, 11, STAHL) + HALTER.map(([x, y]) => disc(x, y, 7, STAHL) + disc(x, y, 3, LOCH, 1)).join('')
      + heber + (weg(j, 'heben.motor') ? T(180, 316, 'Der Motor steht auf der Werkbank.', 15) : '');
  }
  /** Kotflügel und Schlussblech liegen vor dem Motor */
  function heckblech(c, j) {
    const f = farbe(c, j), t = dunkler(f, .6);
    return `<path fill-rule="evenodd" d="M52 -10H308Q318 60 314 132Q312 200 306 238Q180 268 54 238Q48 200 46 132Q42 60 52 -10ZM96 4Q180 -8 264 4L278 196Q180 218 82 196Z" fill="${f}" stroke="${O}" stroke-width="1.8"/>` + L('M100 9Q180 -3 260 9L273 191Q180 212 87 191Z', '#1f2426', 4) + L('M62 226Q180 254 298 226', t, 3)
      + beide(() => P('M-10 90Q34 88 50 140Q62 200 58 262Q28 282 -10 278Z', f) + L('M-6 104Q28 104 40 146Q50 200 47 250', '#fff', 3, .18) + L('M-10 268Q30 272 54 254', t, 3) + disc(20, 164, 21, STAHL) + `<path d="M3 164a17 17 0 0 1 34 0z" fill="#ee8a1c" stroke="${O}" stroke-width="1.2"/><path d="M3 164a17 17 0 0 0 34 0z" fill="#b5302a" stroke="${O}" stroke-width="1.2"/><circle cx="20" cy="170" r="5.5" fill="#dfe5e2" stroke="${O}" stroke-width="1"/>`);
  }
  const hinterMotor = (c, j) => `<g transform="translate(180 ${MITTE}) scale(${KLEIN}) translate(-180 -200)">${vonHinten(c, j)}</g>`;
  const kabelbaum = () => { const [a, b] = ort(132, 118), [d, e] = ort(228, 118); return hose(`M92 52Q104 128 ${a} ${b}`, 5, '#1f2426') + hose(`M92 40Q170 60 ${d} ${e}`, 5, '#1f2426') + hose('M90 70Q92 142 112 172', 5, '#1f2426') + L('M180 6Q186 60 196 96', '#c6ced1', 2.6) + [[a, b], [d, e], [112, 172]].map(([x, y]) => disc(x, y, 5.5, MESSING)).join('') + box(84, 34, 14, 44, 3, NACHT); };
  const benzinschlauch = () => hose('M84 178Q100 214 132 200', 7, '#3a4246') + box(124, 194, 14, 11, 2, MESSING) + disc(86, 180, 6, STAHL);
  szene(S.heben, { bg: heckgrund, ebene: { vor: 'kabel', d: heckblech }, ordnung: (l) => ['motor', 'kabel', 'sprit'].map((id) => l.find((t) => t.id === id)) });
  ohne('heben', 'lager');
  anders('heben', 'motor', { d: hinterMotor, need: () => ['motor.luftfilter', 'heben.kabel', 'heben.sprit', 'heizung.zuege', 'heizung.schlauch'], bolts: () => HALTER, nm: 30, min: 40, tool: 'heber', hinweis: 'Neu heißt hier: ein überholter Austauschmotor mit Köpfen und Ölsieb, aber ohne Anbauteile. Beim Ausbauen darf der Motor nie an der Getriebewelle hängen, sonst verbiegt sie.' });
  anders('heben', 'kabel', { nenn: 'Kabel und Gaszug', d: kabelbaum, min: 15, hinweis: 'Lichtmaschine, Zündspule, Vergaser, Öldruck: sieben Stecker und Klemmen. Der Gaszug geht durch ein Rohr im Gebläsekasten nach vorn.' });
  anders('heben', 'sprit', { nenn: 'Benzinschlauch', d: benzinschlauch, min: 5, hinweis: 'Der Tank liegt vorn und höher als der Motor. Wer den Schlauch nicht abklemmt, dem läuft er leer.' });

  // ---------- Zylinderkopf ----------
  /* Zwei Köpfe, jeder für zwei Zylinder. Eine Kopfdichtung gibt es nicht, der Zylinder steckt blank im Kopf. */
  ohne('kopf', 'schaft', 'stoessel');
  szene(S.kopf, { ordnung: (l) => ['dichtung', 'nocken', 'kopf', 'rohre', 'stangen', 'kipp', 'deckel'].map((id) => l.find((t) => t.id === id)) });
  S.kopf.teile.push({ id: 'rohre', name: 'Stößelschutzrohre (Satz)', wenn: luft, d: (c) => Motorbau.schnitt(c).rohr, need: ['kopf.stangen'], min: 25, preis: 34, fit: 'code', lager: 1, hinweis: 'Dünne Blechrohre mit Falten an den Enden, dort sitzen Gummiringe. Durch sie läuft das Öl vom Kopf zurück. Zum Nachrüsten gibt es welche, die man zusammenschieben kann: Die passen auch, wenn der Kopf drinbleibt.' });
  anders('kopf', 'deckel', { nenn: 'Ventildeckel mit Dichtung', need: () => [], min: 6, preis: 14, hinweis: 'Ein Bügel aus Federstahl hält ihn, keine einzige Schraube. Man kommt von unten hin.' });
  anders('kopf', 'kipp', { min: 12, preis: 88, tun: { wenn: ((alt) => (c, j) => luft(c) || alt(c, j))(teil('kopf', 'kipp').tun.wenn), danach: ((alt) => (c) => (luft(c) ? 'Alle acht Ventile haben wieder ihr Maß: 0,15 mm bei kaltem Motor.' : alt(c)))(teil('kopf', 'kipp').tun.danach) } });
  anders('kopf', 'stangen', { hinweis: 'Sie rollen über eine ebene Fläche, wenn sie gerade sind. Mehr als 0,3 mm Schlag dürfen sie nicht haben.' });
  anders('kopf', 'kopf', { need: () => ['kopf.stangen', 'kopf.rohre', 'motor.saugrohr', 'geblaese.bleche', 'heizung.birnel', 'heizung.birner', 'heben.motor'], nm: 31, winkel: undefined, min: 45, preis: 265, nass: '', toolrein: '', hinweis: 'Zwischen Kopf und Zylinder liegt keine Dichtung. Ist die Fläche verbrannt, zischt er dort.', tun: { wenn: (c) => !luft(c) } });
  anders('kopf', 'dichtung', { nenn: 'Zylinderfußdichtungen (Satz)', need: () => ['block.zylinder'], min: 10, preis: 5, lager: 1, hinweis: 'Ringe aus Papier zwischen Zylinder und Gehäuse. Mehr Dichtung hat der Motor dort nicht.' });
  anders('kopf', 'nocken', { need: () => ['block.hdeckel'], min: 30, preis: 165, hinweis: 'Zwei Zahnräder treiben sie an, ohne Kette und ohne Riemen. Beide tragen eine Marke.' });

  // ---------- Zylinder, Kolben, Gehäuse ----------
  ohne('block', 'lauf');
  S.block.teile.splice(S.block.teile.findIndex((t) => t.id === 'lauf') + 1, 0, { id: 'zylinder', name: 'Zylinder mit Kolben (Satz)', wenn: luft, d: teil('block', 'lauf').d, need: ['kopf.kopf'], min: 40, preis: 265, fit: 'code', toolrein: 'ringzange', bringt: ['block.kolben', 'pleuel.kolben', 'pleuel.ringe', 'pleuel.bolzen'], hinweis: 'Vier einzelne Töpfe aus Grauguss mit Kühlrippen. Aufbohren lohnt nicht, man kauft den Satz neu.' });
  anders('block', 'kolben', { nenn: 'Kolben', need: () => ['block.zylinder'], min: 30, tool: 'seeger', toolrein: '', hinweis: 'Den Drahtring heraus, dann lässt sich der Bolzen hinausdrücken. Der Pfeil auf dem Boden muss später zum Schwungrad zeigen.' });
  anders('block', 'hdeckel', { nenn: 'Rechte Gehäusehälfte', need: () => ['heben.motor', 'block.kolben', 'kupplung.schwung', 'oel.pumpe', 'oel.sieb', 'motor.verteiler', 'motor.benzinp', 'geblaese.kscheibe'], nm: 34, min: 80, hinweis: 'Das Gehäuse ist in der Mitte senkrecht geteilt, Kurbelwelle und Nockenwelle liegen dazwischen. Die Fuge bekommt keine Dichtung, nur einen dünnen Faden Dichtmasse.' });
  anders('block', 'guss', { nenn: 'Kurbelgehäuse', tun: { wenn: ((alt) => (c, j) => !luft(c) && (!alt || alt(c, j)))(teil('block', 'guss').tun.wenn) } });

  // ---------- Kupplung und Getriebe ----------
  /* Die Kupplung kommt mit dem Motor heraus, das Getriebe bleibt im Auto. Darum ist es klein daneben gezeichnet, sobald der Motor fehlt. */
  const draussen = (j) => weg(j, 'heben.motor'), alsob = (j) => (!j ? j : { ...j, raus: draussen(j) ? [...j.raus, 'kupplung.getriebe'] : j.raus.filter((k) => k !== 'kupplung.getriebe') });
  const NEBEN = [195, 240, .45], neben = ([x, y]) => [z(NEBEN[0] + x * NEBEN[2]), z(NEBEN[1] + y * NEBEN[2])];
  szene(S.kupplung, { bg: (c, j) => grund('#59625f') + P('M-10 62H84Q96 62 96 74V300L84 312H-10Z', ALU) + L('M-10 186H96', O, 1.6, .45) + wieder(5, (i) => L(`M4 ${84 + i * 18}H72M4 ${212 + i * 18}H72`, '#7c878b', 3)) + (draussen(j) ? disc(110, 190, 20, '#33393c') + T(290, 238, 'Getriebe im Auto', 14) : '') });
  ohne('kupplung', 'welle', 'simmerg');
  for (const id of ['kwring', 'schwung', 'scheibe', 'druck', 'ausruecker']) { const alt = teil('kupplung', id).d; anders('kupplung', id, { d: (c, j) => alt(c, alsob(j)) }); }
  anders('kupplung', 'schwung', { bolts: () => [[136, 190]], nm: 343, winkel: undefined, kreuz: undefined, preis: 148, hinweis: 'Eine einzige hohle Schraube in der Mitte hält es, Schlüsselweite 36. Dahinter liegen drei dünne Scheiben. Mit ihnen stellt man ein, wie weit die Kurbelwelle längs wandern darf.' });
  anders('kupplung', 'druck', { need: () => ['heben.motor'], nm: 24 });
  anders('kupplung', 'scheibe', { preis: 118 });
  anders('kupplung', 'ausruecker', { need: () => ['heben.motor'], bolts: () => [], nm: undefined, preis: 26, hinweis: 'Zwei Drahtklammern halten es an der Ausrückgabel. Es sitzt am Getriebe und bleibt im Auto, wenn der Motor herauskommt.' });
  anders('kupplung', 'kwring', { nenn: 'Kurbelwellen-Dichtring am Schwungrad' });
  S.kupplung.teile.splice(S.kupplung.teile.findIndex((t) => t.id === 'anlasser'), 0, { id: 'buchse', name: 'Anlasserbuchse im Getriebe', wenn: luft, d: () => ring(104, 62, 11, 5, MESSING), need: ['kupplung.anlasser'], min: 12, preis: 4, fit: 'mm', lager: 1, tool: 'eintreiber', hinweis: 'Eine Hülse aus Bronze im Gehäuse. In ihr läuft das vordere Ende der Anlasserwelle. Zu einem neuen Anlasser gehört immer eine neue Buchse.' });
  const schaltstange = () => box(318, 142, 18, 24, 3, GUSS) + L('M334 154H366', O, 11) + L('M334 154H366', '#aab4b8', 7.5) + box(330, 143, 22, 22, 5, '#30383c') + [148, 160].map((y) => disc(341, y, 3.2, STAHL, 1)).join('');
  anders('kupplung', 'seil', { nenn: 'Kupplung der Schaltstange', d: schaltstange, bolts: () => [[341, 148], [341, 160]], nm: 9, min: 12, preis: 16, fit: 'mm', lager: 1, hinweis: 'Unter einem Deckel im Boden, dazu kommt die Rückbank heraus. Zwei Gummistücke halten Schaltstange und Getriebe zusammen. Bröseln sie, findet man keinen Gang mehr.' });
  for (const id of ['getriebe', 'ablassg', 'glager', 'nehmer', 'seil', 'buchse', 'anlasser']) {
    const t = teil('kupplung', id), { d, bolts } = t;
    anders('kupplung', id, { d: (c, j) => (draussen(j) ? `<g transform="translate(${NEBEN[0]} ${NEBEN[1]}) scale(${NEBEN[2]})">${d(c, alsob({ ...j, raus: [] }))}</g>` : d(c, alsob(j))), bolts: (c, j) => { const l = (typeof bolts === 'function' ? bolts(c, j && { ...j, raus: [] }) : bolts) || []; return draussen(j) ? l.map(neben) : l; } });
  }
  anders('kupplung', 'getriebe', { nenn: 'Getriebe mit Differential', bolts: () => [], need: () => ['heben.motor', 'kupplung.anlasser', 'kupplung.seil', 'kupplung.nehmer', 'kupplung.glager', 'hachse.laengs'], nm: undefined, min: 90, hinweis: 'Getriebe und Differential stecken in einem Gehäuse, links und rechts gehen die Achsrohre ab. Ausgebaut kommt es auf die Werkbank.' });

  // ---------- Sicherungen und Rückleuchten: Zeichnung in elektrik.js ----------
  ohne('sich', 'bschalter');
  ohne('leucht', 'lampe3', 'tuelle');
  anders('leucht', 'schloss', { nenn: 'Schloss vom Motordeckel' });

  // ---------- Batterie unter der Rückbank, Scheinwerfer im Kotflügel ----------
  /* Oben schaut man unter die hochgeklappte Rückbank, unten steht man vor dem linken Kotflügel. */
  const SW = [214, 300];
  function strombild(c, j) {
    const f = farbe(c, j), t = dunkler(f, .62);
    return grund('#3d4543') + wieder(6, (i) => L(`M${132 + i * 40} 52V214`, '#4a5451', 7)) + P('M-6 20H112L126 222H-6Z', t) + L('M112 22L126 222', dunkler(f, .42), 3) + P('M150 40H198L208 222H140Z', '#2c3230') + L('M158 48L150 218M190 48L198 218', '#4a5451', 2)
      + P('M-6 -6H366V26Q180 46 -6 26Z', '#4a3d31') + wieder(9, (i) => L(`M${18 + i * 40} -4V${30 + 5 * Math.sin(i / 8 * 3.14)}`, '#38302a', 3)) + L('M-6 27Q180 47 366 27', '#6d5c4a', 3.4) + disc(178, 194, 9, LOCH) + disc(348, 152, 5, '#59646a')
      + P('M-6 222H366V404H-6Z', '#5f7a5c') + P('M34 404Q34 268 140 236Q262 206 334 256Q374 288 374 404Z', f) + L('M46 392Q50 280 146 248Q256 222 322 262', '#fff', 5, .22) + L('M-6 222H366', LOCH, 5)
      + disc(...SW, 58, dunkler(f, .7)) + disc(...SW, 50, LOCH) + ring(...SW, 43, 2.4, '#3a4246')
      + box(-14, 372, 388, 25, 9, STAHL) + box(-14, 381, 388, 7, 2, '#1f2426') + box(280, 374, 58, 21, 6, NACHT) + disc(309, 384.500, 7, '#c9cfd1');
  }
  szene(S.strom, { bg: strombild, ordnung: (l) => [...l.filter((t) => !/masse|haube/.test(t.id)), ...l.filter((t) => t.id === 'masse'), ...l.filter((t) => t.id === 'haube')] });
  const MASSE = 'M318 97Q352 92 348 148', PLUS = 'M230 98Q200 102 196 140T180 190';
  anders('strom', 'masse', { d: () => L(MASSE, O, 11) + L(MASSE, '#b5763c', 8) + L(MASSE, '#e0a466', 2) + disc(348, 152, 8, STAHL) + box(309, 90, 18, 13, 3, 'url(#mKup)'), bolts: () => [[348, 152]] });
  anders('strom', 'plus', { d: () => hose(PLUS, 10, '#a5342a') + disc(178, 194, 9, 'url(#mKup)'), bolts: () => [[178, 194]], need: () => ['strom.batterie'] });
  anders('strom', 'batterie', {
    d: () => box(210, 92, 130, 94, 6, '#262c2f') + box(210, 92, 130, 20, 6, '#3a4246') + wieder(6, (i) => disc(224 + i * 20.400, 106, 5, '#59646a')) + disc(230, 96, 8, STAHL) + disc(318, 96, 8, STAHL) + T(230, 138, '+', 22, '#d5695e') + T(318, 138, '−', 22, '#9fb3bd') + '<rect x="228" y="146" width="94" height="26" rx="3" fill="#d9c23c"/>' + T(275, 165, '12 V 45 Ah', 14, O),
    bolts: () => [[318, 96], [230, 96]], need: () => ['strom.haube'], preis: 74, hinweis: 'Sechs Stopfen: Hier füllt man noch destilliertes Wasser nach. Sie steht unter der Rückbank, in Fahrtrichtung rechts.',
  });
  S.strom.teile.push({ id: 'haube', name: 'Abdeckung der Batterie', wenn: luft, d: () => `<path d="M202 88h146l8 104h-162z" fill="#59646a" fill-opacity=".5" stroke="${O}" stroke-width="1.6"/>` + L('M206 104H346M200 178H352', '#c6ced1', 2, .6) + T(275, 128, 'Abdeckung', 14, '#eef2ec'), min: 1, preis: 12, fit: 'mm', lager: 1, hinweis: 'Eine Platte aus Kunststoff. Ohne sie drücken sich die Stahlfedern der Rückbank auf die Pole, sobald hinten jemand sitzt. So sind schon Käfer abgebrannt.' });
  S.strom.teile.splice(1, 0, { id: 'regler', name: 'Spannungsregler', wenn: luft, d: () => hose('M54 122Q30 150 34 214', 7, '#7a4a2a') + box(46, 88, 62, 50, 5, ALU) + box(54, 96, 46, 24, 3, '#2b3134') + T(77, 113, '14 V', 14, '#dfe6e4') + box(44, 126, 26, 17, 3, NACHT), bolts: [[52, 92], [102, 134]], need: ['strom.batterie'], nm: 5, min: 12, preis: 38, fit: 'code', hinweis: 'Er sitzt unter der Rückbank links an der Wand. Er schaltet den Strom für das Magnetfeld der Lichtmaschine so schnell ein und aus, dass sie immer rund 14 Volt liefert.' });
  anders('strom', 'stecker', { nenn: 'Lampenstecker', d: () => hose(`M${SW[0] - 6} ${SW[1] + 4}Q${SW[0] - 34} ${SW[1] + 34} ${SW[0] - 44} ${SW[1] - 6}`, 6, '#7a4a2a') + disc(...SW, 25, NACHT) + [[0, -14], [-13, 8], [13, 8]].map(([x, y]) => box(SW[0] + x - 5, SW[1] + y - 2, 10, 4, 1, MESSING)).join('') });
  anders('strom', 'birne', { nenn: 'Glühlampe R2 45/40 W', d: () => disc(...SW, 21, STAHL) + `<circle cx="${SW[0]}" cy="${SW[1]}" r="15" fill="#e6f3f7" stroke="${O}" stroke-width="1.4"/>` + L(`M${SW[0] - 8} ${SW[1] + 4}l5 -9l5 9l5 -9M${SW[0] - 6} ${SW[1] + 8}h12`, '#a5782a', 2), sorte: () => ['R2, Sockel P45t', 'H4, Sockel P43t'], fit: undefined, preis: 5, hinweis: 'Noch keine Halogenlampe. Zwei Glühfäden in einem Kolben: einer für Abblendlicht, einer für Fernlicht.' });
  anders('strom', 'blinkv', { nenn: 'Blinkerlampe vorn P21W', sorte: () => ['P21W, klar', 'PY21W, orange'], need: () => [], d: () => box(282, 376, 54, 17, 5, '#ee8a1c') + L('M290 380H328', '#ffd08a', 3) + wieder(5, (i) => L(`M${290 + i * 10} 377V392`, '#c96a10', 1.2)) + [286, 332].map((x) => disc(x, 384.500, 2.4, STAHL, 1)).join('') });
  anders('strom', 'scheinwerfer', { nenn: 'Scheinwerfer', d: () => disc(...SW, 57, STAHL) + `<clipPath id="kaeferglas"><circle cx="${SW[0]}" cy="${SW[1]}" r="49"/></clipPath>` + disc(...SW, 49, '#dbe8ea') + `<g clip-path="url(#kaeferglas)">${wieder(11, (i) => L(`M${SW[0] - 50 + i * 10} ${SW[1] - 50}v100`, '#a9bcc2', 1.6))}<path d="M${SW[0] - 50} ${SW[1] + 8}h100v10h-100z" fill="#fff" opacity=".35"/><path d="M${SW[0] - 34} ${SW[1] - 24}q14 -20 38 -20" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/></g>` + disc(SW[0], SW[1] + 53, 4, STAHL), bolts: () => [[SW[0], SW[1] + 53]], nm: 3, min: 8, preis: 62, hinweis: 'Eine einzige Schraube unten am Chromring. Danach kippt der ganze Einsatz nach vorn heraus.' });

  // ---------- Bremspedal und Hauptzylinder ----------
  /* Schnitt von der Seite, links ist vorn. Die Pedale stehen beim Käfer auf dem Boden. Vor der Stirnwand liegt der Hauptzylinder, die Flüssigkeit kommt aus einem Behälter oben im Kofferraum.
     Er hat keinen Verstärker, die ganze Kraft kommt vom Fuß. */
  const rohr = (d) => L(d, O, 6.5) + L(d, '#aab4b8', 4), PEDAL = [300, 318];
  function hydrbild(c, j) {
    const f = dunkler(farbe(c, j), .7), t = dunkler(farbe(c, j), .5);
    return grund(t) + P('M232 -4H366V404H232Z', '#6b655a') + P('M262 -4H366V52Q314 70 276 46Z', '#2b3134') + L('M262 -4L276 46Q314 70 366 54', '#4a5458', 3)
      + P('M-6 70Q60 40 128 62L150 84L142 196Q80 226 -6 204Z', '#4a5552') + L('M-6 84Q60 56 122 74M-6 190Q70 208 132 184', '#6d7a76', 3) + T(34, 142, 'Tank', 15, '#aeb8b6') // Tank
      + P('M-6 236H176L196 250H226V404H-6Z', '#262c2f') + P('M226 218L280 350L268 404H226Z', '#4b575c') + P('M224 -4H240V196L292 336H366V350H280L224 214Z', f) + P('M282 350H366V404H270Z', '#3b352d') + L('M284 362H366M282 376H366', '#4c453a', 3)
      + disc(30, 376, 80, '#59646a') + disc(30, 376, 72, GUSS) + ring(30, 376, 63, 2, '#4a5458') + disc(30, 376, 26, STAHL) + disc(30, 376, 9, NACHT) + box(100, 344, 22, 26, 4, GUSS) // Trommel mit Ankerblech und Radzylinder
      + rohr('M164 306H150Q140 306 140 298') + rohr('M204 304V328Q204 338 216 338H232') + box(131, 296, 18, 9, 2, '#59646a')
      + box(276, 322, 48, 16, 4, NACHT) + L(`M${PEDAL[0]} ${PEDAL[1]}Q314 262 288 214`, O, 15) + L(`M${PEDAL[0]} ${PEDAL[1]}Q314 262 288 214`, '#59646a', 10.5) + `<g transform="translate(284 208) rotate(58)">${box(-22, -5, 44, 12, 3, '#1f2426', vf(-18, -3, 36, 8, 8))}</g>`
      + L('M242 288H304', O, 9) + L('M242 288H304', '#c6ced1', 5.5) + disc(304, 288, 5, STAHL) + disc(...PEDAL, 7, STAHL);
  }
  const hauptzyl = () => box(132, 272, 96, 32, 8, ALU) + box(226, 262, 9, 52, 2, ALU) + disc(142, 288, 6.5, STAHL) + L('M166 274V302M196 274V302', '#8d979b', 2) + box(150, 264, 14, 10, 2, NACHT) + box(188, 264, 14, 10, 2, NACHT);
  const altPegel = teil('hydr', 'behaelter').d;
  szene(S.hydr, { bg: hydrbild, ordnung: (l) => ['hbz', 'bschalter', 'behaelter', 'schlauch'].map((id) => l.find((t) => t.id === id)).filter(Boolean) });
  ohne('hydr', 'bkv');
  anders('hydr', 'hbz', { d: hauptzyl, need: () => ['rad.rad', 'hydr.bschalter'], bolts: () => [[230, 268], [230, 308]], nm: 25, min: 40, preis: 58, hinweis: 'Er sitzt hinter dem linken Vorderrad an der Stirnwand. Zwei Kolben hintereinander für zwei Kreise. Zwischen Druckstange und Kolben muss immer 1 mm Luft sein, sonst löst die Bremse nicht ganz.' });
  anders('hydr', 'schlauch', { d: () => { const d = 'M140 304Q176 340 118 356'; return L(d, O, 13) + L(d, '#2a2f32', 10) + L(d, '#4a5458', 1.6) + box(133, 296, 14, 13, 2, MESSING) + box(110, 349, 13, 14, 2, MESSING); }, bolts: () => [[140, 302], [116, 356]] });
  anders('hydr', 'behaelter', { d: (c, j) => hose('M88 146V208Q88 240 120 246Q157 250 157 266', 7, '#4a5458') + hose('M124 146V200Q126 224 160 232Q195 238 195 266', 7, '#4a5458') + altPegel(c, j), tun: {} });
  S.hydr.teile.splice(2, 0, { id: 'bschalter', name: 'Bremslichtschalter am Hauptzylinder', wenn: luft, d: () => [150, 180].map((x) => box(x - 7, 302, 14, 15, 2, MESSING) + box(x - 5, 316, 10, 9, 2, NACHT) + L(`M${x} 324q2 14 -12 16H${x - 40}`, '#1f2426', 3)).join(''), bolts: [], need: ['rad.rad'], min: 15, preis: 9, fit: 'mm', lager: 1, hinweis: 'Kein Schalter am Pedal: Zwei Druckschalter sitzen direkt in der Bremsleitung, einer je Kreis. Erst wenn Druck da ist, geht das Bremslicht an.' });

  // ---------- Scheibe und Wischer ----------
  /* Vor der Scheibe liegt beim Käfer lackiertes Blech mit Luftschlitzen, kein Kunststoff. An Motor und Gestänge kommt man vom Kofferraum aus, hinter einer Pappe. Fehlt sie, zeigt das Bild den Blick durch das Blech hindurch. */
  const vorblech = (c, j) => { const f = farbe(c, j); return P('M20 262H340L336 306Q180 318 24 306Z', '#8a7a62') + L('M34 288Q180 300 326 288', '#6f6250', 2) + [52, 180, 308].map((x) => disc(x, x === 180 ? 302 : 297, 4, '#33393c')).join('')
    + P('M12 214Q96 214 180 217T348 214L352 228V266Q180 280 8 266V228Z', f) + L('M20 226Q180 232 340 226', '#fff', 2.4, .3) + wieder(12, (i) => L(`M${98 + i * 15} 236l-3 24`, LOCH, 4.6)) + L('M8 268Q180 282 352 268', '#1f2426', 7); };
  anders('glas', 'windlauf', { nenn: 'Pappe vor dem Wischermotor', d: vorblech, need: () => [], min: 4, preis: 14, hinweis: 'Sie steckt im Kofferraum unter dem Blech vor der Scheibe. Dahinter liegen Wischermotor, Gestänge und die Rückseite vom Tacho.' });
  anders('glas', 'gestaenge', { need: () => ['glas.windlauf', 'glas.arme', 'glas.wmotor'] });
  anders('glas', 'wmotor', { preis: 96 });
  anders('glas', 'duese', { hinweis: 'Eine Pumpe gibt es nicht: Das Wasser drückt der Reifen vom Reserverad heraus. Ein Schlauch führt von dessen Ventil zum Wasserbehälter.' });

  // ---------- Was es beim Käfer nicht gibt ----------
  ohne('kuehl'); // keine Kühlung mit Wasser
  ohne('abgas'); // Auspuff und Heizung zeichnet kaefer.js als eigene Baugruppe
  ohne('luft'); // warme Luft kommt von den Heizbirnen, ein Heizgebläse gibt es nicht
  ohne('karov', 'schale'); // ein Radhaus ohne Kunststoff
  ohne('tuerin', 'laut', 'kabel'); // in der Tür liegt kein einziges Kabel
  anders('hachse', 'laengs', { tun: { tool: 'achs', muss: 'stehen', immer: 1, id: 'hspur', label: 'Spur hinten einstellen', min: 35, wenn: luft, danach: 'Das Achsrohr steht richtig, die drei Schrauben sind fest.' } });

  // ---------- Hinter der Pappe und im Kofferraum: Tacho, Reserverad und Scheibenwascher ----------
  /* Die Lämpchen im Tacho steckt man vom Kofferraum aus von hinten hinein. Das Wasser für die Scheibe drückt die Luft aus dem Reserverad heraus, eine Pumpe gibt es nicht. */
  const TACHO = [252, 285], LADE = [TACHO[0] + 11, TACHO[1] - 9], RAD = [92, 452], KANNE = [214, 352];
  const kofferraum = () => { const [x, y] = TACHO, [rx, ry] = RAD, [kx, ky] = KANNE;
    return disc(x, y, 25, '#8d979b') + ring(x, y, 20, 1.6, '#59646a') + disc(x, y, 5.5, STAHL) + L(`M${x} ${y + 4}q-2 22 -20 30`, O, 7) + L(`M${x} ${y + 4}q-2 22 -20 30`, '#33393c', 4.5) // Rückseite vom Tacho mit seiner Welle
      + [[-12, -9], [-12, 10], [12, 10]].map(([dx, dy]) => disc(x + dx, y + dy, 4.4, '#2a2f32') + disc(x + dx, y + dy, 1.8, '#c6ced1', .8)).join('') + disc(...LADE, 4.6, LOCH)
      + disc(rx, ry, 92, '#23282b') + ring(rx, ry, 84, 3, '#3b4245') + disc(rx, ry, 66, '#59646a') + disc(rx, ry, 58, '#8d979b') + box(rx + 32, ry - 66, 8, 20, 3, '#2a2f32') // Reserverad mit Ventil
      + `<path d="M${kx} ${ky}h62l6 52h-74z" fill="#e9eef0" fill-opacity=".9" stroke="${O}" stroke-width="2"/><path d="M${kx - 3} ${ky + 26}h68l4 26h-75z" fill="#a9d3e4" fill-opacity=".85"/>` + box(kx + 18, ky - 9, 26, 11, 3, '#3d5f7d') + L(`M${kx + 48} ${ky + 2}Q${kx + 62} ${ky - 26} ${kx + 36} ${ky - 44}`, '#1f2426', 4);
  };
  { const alt = S.glas.bg; S.glas.bg = (c, j) => alt(c, j) + (luft(c) ? kofferraum() : ''); }
  const lade = () => disc(...LADE, 6.5, '#c23a2d') + disc(...LADE, 3, '#f4f1da', 1) + L(`M${LADE[0] + 5} ${LADE[1] - 3}q16 -8 12 -24`, '#3f7fb5', 3) + `<rect x="${LADE[0] - 15}" y="${LADE[1] - 15}" width="34" height="32" fill="#fff" fill-opacity="0"/>`;
  const wdruck = () => { const d = `M${RAD[0] + 36} ${RAD[1] - 64}C${RAD[0] + 40} ${RAD[1] - 118} ${KANNE[0] - 34} ${KANNE[1] - 40} ${KANNE[0] + 26} ${KANNE[1] - 6}`; return L(d, O, 9) + L(d, '#33393c', 6) + L(d, '#6d777b', 1.4) + box(RAD[0] + 30, RAD[1] - 70, 12, 12, 3, MESSING); };
  S.glas.teile.splice(S.glas.teile.findIndex((t) => t.id === 'windlauf'), 0, // vor der Abdeckung gezeichnet, damit die Pappe das Lämpchen verdeckt
    { id: 'ladelampe', name: 'Lämpchen der Ladekontrolle', wenn: luft, d: lade, need: ['glas.windlauf'], min: 5, preis: 1.5, sorte: ['Glühlämpchen 12 V, 2 W', 'Leuchtdiode 12 V'], lager: 1, norm: 1, klein: 1, hinweis: 'Es steckt von hinten im Tacho. Durch seinen Glühfaden bekommt die Lichtmaschine ihren ersten Strom. Eine Leuchtdiode lässt dafür zu wenig durch.' },
    { id: 'wdruck', name: 'Druckschlauch zum Reserverad', wenn: luft, d: wdruck, min: 6, preis: 6, fit: 'mm', lager: 1, norm: 1, hinweis: 'Er verbindet das Ventil vom Reserverad mit dem Wasserbehälter. Unter 1,8 bar macht ein kleines Ventil darin zu.', tun: { id: 'pumpen', label: 'Reserverad aufpumpen', min: 4, wenn: luft, danach: 'Dicht. Das Reserverad hat wieder 2,8 bar.' } },
  );

  // ---------- Riemen spannen, Längsspiel der Kurbelwelle ----------
  anders('geblaese', 'scheibe', { tun: { id: 'distanz', label: 'Riemen spannen: Scheiben umlegen', min: 12, tool: 'ratsche', wenn: luft, muss: 'riemenda', danach: 'Der Riemen gibt in der Mitte 13 mm nach.' } });
  anders('kupplung', 'schwung', { tun: { id: 'endspiel', label: 'Längsspiel messen, Anlaufscheiben aussuchen', min: 30, tool: 'messuhr', kosten: 9, lose: 1, wenn: luft, danach: 'Drei Scheiben liegen dahinter, das Längsspiel beträgt 0,10 mm.' } });
  // Zu den hinteren Getriebelagern kommt man erst, wenn der Motor heraußen ist: Sie sitzen am Träger zwischen den beiden Rahmenholmen
  anders('kupplung', 'glager', { need: () => ['heben.motor'], min: 35, preis: 46, hinweis: 'Zwei Gummilager am Träger zwischen den Rahmenholmen. An ihnen hängen Motor und Getriebe gemeinsam, der Motor hat keine eigenen.' });
  // Die Schraube, mit der die Schaltstange an ihrer Kupplung hängt, gehört mit Draht gesichert
  anders('kupplung', 'seil', { tun: { id: 'draht', label: 'Schraube eindrehen und mit Draht sichern', min: 12, kosten: 1, immer: 1, wenn: luft, danach: 'Die Schraube sitzt in ihrer Vertiefung, der Draht hält sie. Alle Gänge gehen sauber hinein.' } });
  // ---------- Stehbolzen vom Ölsieb: sechs Stück M6 im weichen Magnesium ----------
  { const l = S.oel.teile, i = l.findIndex((t) => t.id === 'sieb'), platz = l[i].bolts;
    l.splice(i, 0, { id: 'bolzen', name: 'Stehbolzen vom Ölsieb', bleibt: 1, wenn: luft, need: ['oel.sieb'], klein: 1, d: (c, j) => platz.map(([x, y], n) => disc(x, y, 6.5, '#6d777b') + disc(x, y, 4, 'url(#mStahl)') + (n === 2 && j && Spiel.leidet(j, 'siebbolzen') ? L(`M${x - 8} ${y + 7}l5 -3M${x + 4} ${y + 9}l3 -4`, '#e6ebed', 2) : '')).join(''),
      hinweis: 'Sechs Bolzen aus Stahl stecken im Gehäuse aus Magnesium. Sie vertragen 7 Newtonmeter, mehr nicht.', tun: { id: 'stufe', label: 'Stufenbolzen eindrehen', min: 25, tool: 'gewinde', kosten: 4, danach: 'Unten ist er dicker, oben passt die alte Mutter. Er sitzt fest.' } }); }
})();
