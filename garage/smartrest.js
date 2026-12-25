/* Smart fortwo, zweiter Teil: die Verkleidungen aus Kunststoff, der Pralldämpfer hinten, der Motorausbau nach unten, das Öl ohne Ablassschraube,
   die Batterie im Fußraum, das SAM (Sicherungen und Relais auf einer Platine), die runden Rückleuchten und die ABS-Ringe hinten.
   Steht hinter kabine.js und elektrik.js, weil auch deren Baugruppen beim Smart anders aussehen. Der erste Teil ist smart.js. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, grund } = Zeichne, S = SCENES, { sm, strang, schraube } = Smart, A = Achsen, T = Motorbau.T, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#262c2f', LOCH = '#15181a', HEISS = '#8d7a68', BLECH = '#47545a', GUMMI = '#22282b', MESSING = '#c9a24a', STECKER = '#3f7f86';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !weg(j, k);
  const { anders, ohne, szene } = Sonder(sm, 'Smart'), dazu = (s, ...neu) => neu.forEach((t) => S[s].teile.push({ ...t, wenn: sm })), nach = (...ids) => (l) => ids.map((id) => l.find((t) => t.id === id)).filter(Boolean);

  // ---------- Außenhaut: Front und Heck sind je ein einziges Stück Kunststoff, geschraubt und geklipst auf die Zelle aus Stahl ----------
  /** Schrauben in Zentimetern am Auto, vorn = 1 oder hinten = 0 */
  const amAuto = (vorn, l) => (c) => { const s = Karo.sicht(c, vorn), m = Karo.masse(c); return l(m).map(([x, y]) => s.p(x, y).map(z)); };
  ohne('karov', 'kotfl', 'halter'); ohne('karoh', 'seite');
  anders('karov', 'stoss', { nenn: 'Frontverkleidung', need: ['karov.spiegel'], bolts: amAuto(1, (m) => [[m.d0 - 3, m.b - 10], [m.d0 - 3, m.b - 24], [8, 52], [13, 34], [m.d0 - 7, m.b - 1]]), nm: 3, min: 30, preis: 290, hinweis: 'Grill, Stoßstange und Kotflügel sind ein Stück. Eine Schraube versteckt sich hinter dem Dreieck am Spiegel. Unten ist die Front am Unterboden eingeklipst. Zu zweit geht es leichter, und die Kabel der Seitenblinker hängen noch dran.' });
  anders('karov', 'tuer', { hinweis: 'Das Gerippe ist aus Stahl, die Haut außen aus Kunststoff. Sie hängt an der Zelle, erst Batterie und Stecker ab.' });
  anders('karoh', 'schweller', { hinweis: 'Ein Stück der Sicherheitszelle. Sie ist aus Stahl, trägt das ganze Auto und bleibt sichtbar. An der Kante setzt der Wagenheber an.' });
  anders('karoh', 'stossh', { nenn: 'Heckverkleidung', bolts: amAuto(0, (m) => [[184, 43], [m.E - 3, 58], [m.E - 3, 44], [m.E - 6, 70]]), nm: 3, min: 20, preis: 260, hinweis: 'Ein Stück vom linken bis zum rechten Radlauf. Vor den Rädern sitzt je eine längere Schraube, unten sind es fünf kurze. Danach ist sie nur noch geklipst.' });
  const prall = () => `<rect x="188" y="-72" width="44" height="9" rx="2" fill="#8d979b" stroke="${O}" stroke-width=".8"/><rect x="226" y="-76" width="17" height="18" rx="3" fill="#c3ccd0" stroke="${O}" stroke-width=".9"/><path d="M229 -73v12" stroke="#fff" stroke-width="1.6" opacity=".6"/><path d="M190 -76h14v17h-14z" fill="#59656a" stroke="${O}" stroke-width=".8"/>`;
  dazu('karoh', { id: 'prall', name: 'Pralldämpfer hinten', d: (c) => `<g transform="${Karo.sicht(c, 0).t}">${prall()}</g>`, need: ['karoh.stossh'], bolts: amAuto(0, () => [[194, 73], [200, 73], [197, 62]]), nm: 45, min: 15, preis: 118, fit: 'bau', hinweis: 'Ein Träger quer hinter dem Auto, mit drei Schrauben je Seite. Er fängt kleine Stöße ab. Dahinter liegen Auspuff, Turbo und Zündspulen.' });
  szene(S.karoh, { ordnung: nach('schweller', 'prall', 'stossh') });

  // ---------- Motorausbau: Der Hilfsrahmen kommt mit dem Motor nach unten heraus. Blick von hinten, rechts ist die Riemenseite ----------
  /** Motor auf dem Hilfsrahmen. Was am Motor schon fehlt, fehlt auch hier */
  function antrieb(c, j) {
    const spule = (n) => (da(j, `motor.spule${n}`) ? box(290 - n * 34, 112, 25, 18, 3, NACHT) + L(`M${296 - n * 34} 117h13`, '#fff', 1.4, .2) : '');
    return P('M10 234H70L84 280H276L290 234H350V254H308L292 306H68L52 254H10Z', BLECH) + L('M16 239H66M294 239H344M90 287H270', '#fff', 2, .22) + [22, 42, 318, 338].map((x) => disc(x, 244, 4, LOCH, 1)).join('')
      + box(166, 170, 118, 86, 6, ALU) + vf(176, 184, 98, 60, 12) + (da(j, 'oel.wanne') ? P('M176 256H278V270Q278 282 266 282H188Q176 282 176 270Z', '#2f373b') + L('M184 262H270', '#fff', 1.6, .2) : box(176, 256, 102, 8, 2, GUSS))
      + (da(j, 'kopf.kopf') ? box(162, 134, 126, 38, 5, ALU) + [183, 224, 265].map((x) => box(x - 9, 147, 18, 12, 3, LOCH)).join('') : '') + (da(j, 'kopf.kopf') && da(j, 'kopf.deckel') ? box(166, 104, 118, 32, 8, '#a3adb1') + L('M174 111H276', '#fff', 2, .35) + [1, 2, 3].map(spule).join('') : '')
      + (da(j, 'kopf.kopf') && da(j, 'abgas.turbo') ? strang('M183 153V168M224 153V168M265 153V168', 12) + strang('M183 170H262', 14) + disc(196, 200, 20, HEISS) + disc(196, 200, 7, '#4a4038') + disc(170, 204, 17, ALU) + disc(170, 204, 7, '#3a4145') : '')
      + (da(j, 'kupplung.schwung') ? box(150, 160, 14, 98, 3, GUSS) + wieder(11, (i) => L(`M150 ${165 + i * 9}h14`, '#3c4549', 1.4)) + box(142, 178, 9, 62, 3, '#59646a') : box(156, 200, 10, 20, 2, STAHL)) + box(286, 162, 9, 90, 3, '#59646a') + (da(j, 'riemen.riemen') ? L('M294 168V246', '#15181a', 7) + L('M294 168V246', '#3c4549', 2) : '');
  }
  /** Der leere Schacht hinten im Auto: links und rechts die Zelle, unten die vier Stellen für die großen Schrauben */
  function hebgrund(c, j) {
    const holm = (x) => box(x, -8, 42, 240, 4, c.zelle) + L(`M${x + 8} 2V222`, '#fff', 3, .35) + [40, 120, 200].map((y) => disc(x + 21, y, 5, LOCH, 1)).join('');
    return grund('#39423f') + P('M52 -10H308V232H52Z', '#2f3734', 1) + fins(64, 60, 232, 96, 16) + P('M52 -10H308V40H52Z', '#8d979b') + L('M60 30H300', '#59646a', 2) + T(180, 18, 'Kofferraumboden', 14, O) + holm(10) + holm(308) + P('M70 346H290L280 372H80Z', '#3a4347') + (weg(j, 'heben.motor') ? T(180, 206, 'Motor und Rahmen sind unten.', 15) : '');
  }
  Object.assign(Smart, { antrieb, hebgrund });
  const kabelbaum = () => hose('M96 20Q104 74 128 92T160 112', 10, '#1f2426') + hose('M120 84Q150 70 176 96', 7, '#1f2426') + hose('M112 66Q92 118 116 176', 7, '#1f2426') + [[156, 106, 16], [170, 92, 14], [110, 172, 14]].map(([x, y, w]) => box(x, y, w, 12, 2, STECKER)).join('') + L('M100 34l12 -5M106 52l12 -6', '#ee7a1c', 4);
  const leitungen = () => ['M262 20V72Q262 92 278 92H288', 'M276 20V64Q276 78 292 78H300'].map((d, i) => L(d, O, 7) + L(d, i ? '#8d979b' : '#4f7fa8', 4.4)).join('') + box(284, 86, 16, 12, 3, '#d9b23c') + box(294, 72, 14, 12, 3, '#d9b23c');
  const lagerbild = () => P('M286 188H304V228H286Z', '#8b969b') + P('M284 250L290 226H318L324 250Z', '#59656a') + disc(304, 236, 15, GUSS) + disc(304, 236, 10, GUMMI) + disc(304, 236, 4, STAHL);
  szene(S.heben, { bg: hebgrund, ordnung: nach('motor', 'lager', 'kabel', 'sprit') });
  anders('heben', 'motor', { nenn: 'Motor mit Hilfsrahmen', d: antrieb, need: ['kupplung.getriebe', 'heben.kabel', 'heben.sprit', 'abgas.endtopf', 'lade.tik', 'lade.druckrohr', 'motor.schlauch', 'kuehl.schlauch'], bolts: [[22, 244], [42, 244], [318, 244], [338, 244]], nm: 100, tool: 'heber', min: 75, hinweis: 'Vier große Schrauben, und der Rahmen kommt samt Motor nach unten heraus. Manche Werkstätten lassen Getriebe und Räder dran und rollen gleich alles zusammen hinaus.' });
  anders('heben', 'lager', { nenn: 'Motorlager', d: (c, j) => (weg(j, 'heben.motor') ? '' : lagerbild()), bolts: [[295, 197], [295, 216], [304, 236]], nm: 45, min: 35, preis: 62, hinweis: 'Gummi zwischen Motor und Hilfsrahmen, auf der Riemenseite. Das zweite Lager sitzt am Getriebe. Ist der Gummi durch, spürt man den Dreizylinder bis ins Lenkrad.' });
  anders('heben', 'kabel', { d: kabelbaum, hinweis: 'Ein dicker Stecker links über dem Rahmen, zwei am Steuergerät, dazu das Masseband.' });
  anders('heben', 'sprit', { nenn: 'Benzinleitungen', d: leitungen, hinweis: 'Zwei Schnellkupplungen. Vorher muss der Druck heraus.' });

  // ---------- Öl: Die Wanne hat ab Werk keine Ablassschraube. Man saugt es durch das Rohr vom Messstab ab ----------
  const ROHR = 'M86 34V60Q86 96 110 114L126 126';
  ohne('oel', 'schutz', 'gewinde');
  anders('oel', 'ablass', { nenn: 'Ölmessstab', d: () => strang(ROHR, 8, '#a9b3b7') + L('M86 30V44', '#d9a520', 3) + box(78, 30, 16, 12, 3, '#f2b632') + ring(86, 19, 9, 4.5, O) + ring(86, 19, 9, 3, '#f2b632'), need: [], bolts: [], nm: undefined, min: 12, preis: 14, tun: { wenn: (c) => !sm(c) }, hinweis: 'Die Ölwanne hat ab Werk keine Ablassschraube. Abgelassen wird das Öl nicht, sondern durch dieses Rohr abgesaugt, am besten warm.' });
  anders('oel', 'filter', { hinweis: 'Ein Einsatz aus Papier unter einem Deckel zum Schrauben. Im Deckel liegt ein O-Ring, der mit dem Filter neu kommt.' });
  ['kfilter', 'schalter'].forEach((id) => anders('oel', id, { need: [] }));
  anders('oel', 'simmer', { need: ['riemen.daempfer'] });
  anders('oel', 'wanne', { hinweis: 'Dünnes Blech ohne Ablassschraube. Im Zubehör gibt es Wannen, die eine haben.' });

  // ---------- Batterie im rechten Fußraum unter dem Teppich, vorn die Scheinwerfer ----------
  const teppich = () => grund('#5b615e') + P('M0 0H360V252H0Z', '#4b5250') + wieder(9, (i) => L(`M${8 + i * 42} 6v240`, '#535b58', 9)) + P('M22 70Q16 58 30 54H196Q210 58 206 74L214 204Q214 222 196 222H36Q18 220 20 202Z', '#2f3532') + P('M214 60Q236 44 262 60L342 86Q356 96 344 108Q290 150 232 140Q214 100 214 60Z', '#6b726d') + L('M224 68Q262 92 336 98', '#828a84', 3) + P('M0 252H360V400H0Z', '#8d9693') + L('M0 252H360', O, 2.4) + T(348, 270, 'vorn am Auto', 14, O, 'end');
  const lampe = () => P('M146 314Q144 276 186 268Q214 264 234 280Q252 292 274 284Q318 272 330 302Q336 340 296 346Q262 348 240 336Q216 352 186 350Q150 346 146 314Z', '#dfe9ea') + [[190, 309, 29], [288, 314, 23]].map(([x, y, r]) => disc(x, y, r, '#aebfc5') + disc(x, y, z(r * .58), '#eef6f6') + `<path d="M${x - r * .5} ${y - r * .5}q${r * .5} ${-r * .3} ${r} 0" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>`).join('') + box(222, 296, 32, 26, 9, '#ee9a34') + L('M228 303h20', '#ffd08a', 2.4);
  szene(S.strom, { bg: teppich });
  ohne('strom', 'vluefter', 'vabs', 'haupt', 'vdeckel');
  anders('strom', 'batterie', { d: () => box(40, 92, 130, 96, 6, NACHT) + box(40, 92, 130, 20, 6, '#3a4246') + disc(62, 94, 8, STAHL) + disc(148, 94, 8, STAHL) + T(62, 134, '−', 22, '#9fb3bd') + T(148, 134, '+', 22, '#d5695e') + '<rect x="58" y="146" width="94" height="26" rx="3" fill="#d9c23c"/>' + T(105, 165, '12 V 42 Ah', 14, O), hinweis: 'Sie steht rechts im Fußraum unter dem Teppich. Vor Arbeiten an der Elektronik abklemmen und zehn Minuten warten.' });
  anders('strom', 'plus', { nenn: 'Pluskabel zum Sicherungskasten', d: () => hose('M148 94Q152 34 96 30T-6 34', 10, '#a5342a') + disc(20, 33, 10, 'url(#mKup)') + P('M8 20H32V28H8Z', '#c23a2d'), need: ['strom.batterie'], bolts: [[20, 33]], hinweis: 'Es läuft quer unter dem Armaturenbrett zum SAM im linken Fußraum. Unter der roten Kappe sitzt die Mutter.' });
  anders('strom', 'blinkv', { d: () => box(226, 299, 14, 20, 3, STAHL) + disc(247, 309, 11, '#f3a13c') });
  anders('strom', 'scheinwerfer', { d: lampe, need: ['karov.stoss'], bolts: [[154, 282], [326, 288], [160, 340]], hinweis: 'An die Schrauben kommt man erst, wenn die ganze Front herunten ist.' });

  // ---------- SAM: Sicherungen, Relais und Steuergerät auf einer Platine ----------
  /** Die Relais sind auf der Platine verlötet. Man sieht sie, ziehen kann man sie nicht */
  const GELOETET = [['K4', 'PUMPE'], ['K7', 'MOTOR'], ['K9', 'GÄNGE'], ['K8', 'LICHT']];
  const nass = (j) => !!Spiel.leidet(j, 'samnass') && !j.done.includes('c:sich.sam');
  const platine = (c, j) => '<rect x="14" y="200" width="332" height="90" rx="6" fill="#35523f" stroke="#1f2a22" stroke-width="1.6"/>' + L('M20 214H120M150 214H240M262 214H340M20 282H340', '#5f8a6b', 2) + GELOETET.map(([k, t], i) => { const x = 58 + i * 82; return box(x - 34, 220, 68, 54, 4, '#23282b') + `<path d="M${x - 24} 274v8M${x - 8} 274v8M${x + 8} 274v8M${x + 24} 274v8" stroke="#c6ced1" stroke-width="3"/>` + T(x, 242, k, 14, '#e3e7dc') + T(x, 262, t, 14, '#aeb8b6'); }).join('')
    + (nass(j) ? P('M24 222Q40 206 74 212Q92 224 82 246Q62 270 40 262Q20 246 24 222Z', '#6fa58a', 1) + L('M34 230q14 -8 28 0M40 246q12 -6 26 2', '#cfe6d8', 2.4) : '');
  Elektrik.RELAIS.forEach((r) => { const fuer = r[4]; r[4] = (c) => !sm(c) && fuer(c); });
  ohne('sich', ...Elektrik.RELAIS.map((r) => r[0]));
  S.sich.teile.unshift({ id: 'sam', name: 'SAM (Steuergerät mit Relais)', bleibt: 1, wenn: sm, d: platine, need: ['sich.deckel'], hinweis: 'Eine einzige Platine für Sicherungen, Relais und Verteilung. Steckrelais gibt es hier keine, sie sind verlötet.',
    tun: { id: 'reparatur', label: 'SAM ausbauen und reparieren lassen (190 €)', min: 80, kosten: 190, fremd: 'Elektroniker', offen: ['strom.batterie', 'strom.plus'], danach: 'Die Leiterbahnen sind geflickt, zwei Relais neu verlötet. Die Daten vom Auto sind noch drin, also muss nichts angelernt werden.' } });
  anders('sich', 'deckel', { nenn: 'Verkleidung vor dem SAM' });
  anders('sich', 'bschalter', { hinweis: 'Er sitzt ganz unten im Pedalkasten, und dort sammelt sich Wasser. Von ihm holt sich auch das Getriebe die Erlaubnis zum Schalten: Ohne sein Signal bleibt es im Leerlauf.' });
  ohne('leucht', 'lampe2');

  // ---------- Kabelbaum am Getriebe: Beim Käfer sichert man an diesem Platz eine Schraube, darum steht die Arbeit hier und nicht in smart.js ----------
  anders('kupplung', 'seil', { tun: Smart.jeAuto('seil', { label: 'Durchgescheuerte Kabel flicken', kosten: 6, wenn: (c, j) => weg(j, 'lade.schacht'), danach: 'Geflickt, in Schutzschlauch gezogen und weg vom Luftschacht festgebunden.' }) });

  // ---------- Vorn gibt es keine Haube, nur zwei kleine Klappen ----------
  anders('karo', 'haube', { min: 3, preis: 78, hinweis: 'Zwei Klappen aus Kunststoff. Jede hält ein Drehriegel, eine Vierteldrehung genügt. Unter der einen sitzt der Behälter der Bremse, unter der anderen das Kühlmittel.' });

  // ---------- ABS: vorn der Sensor, hinten die Ringe ----------
  anders('rad', 'abs', { tun: { id: 'spitze', label: 'Spitze vom Sensor sauber machen', min: 6, lose: 1, wenn: sm, danach: 'Die Spitze ist blank, und das Loch in der Nabe ist ausgewischt.' } });
  const RING = [22, 0, 1];
  /** Auf der eingebauten Welle sieht man ihn von vorn, auf der ausgebauten von der Seite */
  const absring = (c, j) => {
    const kaputt = Spiel.leidet(j, 'absring') && !j.neu['hachse.absring'], farbe = kaputt ? '#9a5a32' : '#aab4b8';
    if (weg(j, 'kupplung.welle')) {
      const [x, y] = A.LIEGT, zahn = wieder(13, (i) => `M${x + 3} ${z(y + 30 * Math.sin((i - 6) * Math.PI / 13))}h20`);
      return `<rect x="${x - 8}" y="${y - 40}" width="42" height="80" fill="transparent"/>` + box(x + 3, y - 31, 20, 62, 2, farbe) + L(zahn, O, 1.6) + (kaputt ? L(`M${x + 2} ${y - 4}l8 5l-4 5l9 6l8 -3`, LOCH, 3.4) : '');
    }
    const [x, y] = A.p(RING);
    return rays(x, y, 24, () => '<path d="M0 -31V-24" stroke="#8b969b" stroke-width="4"/>') + `<circle cx="${z(x)}" cy="${z(y)}" r="22" fill="none" stroke="${O}" stroke-width="10"/><circle cx="${z(x)}" cy="${z(y)}" r="22" fill="none" stroke="${farbe}" stroke-width="7"/>` + (kaputt ? L(`M${z(x + 13)} ${z(y - 27)}l5 12`, LOCH, 4) : '');
  };
  dazu('hachse', { id: 'absring', name: 'ABS-Ring auf der Antriebswelle', d: absring, need: ['kupplung.welle'], min: 25, preis: 22, fit: 'code', lager: 1, tool: 'hammer', hinweis: 'Ein Kranz mit 42 Zähnen. Der Sensor zählt sie und weiß so, wie schnell sich das Rad dreht.' });
})();
