/* Der Trabant 601, zweiter Teil: Fahrwerk, Lenkung, Trommelbremsen, Kupplung und Getriebe, Motorausbau, Auspuff, Strom, Bremspedal.
   Steht hinter kabine.js und scheibe.js, weil auch deren Baugruppen beim Trabant anders aussehen. Der erste Teil ist trabant.js.
   anders(szene, teil, {…}) ändert ein Teil nur für den Trabant, ohne(szene, …teile) nimmt es ihm weg, szene(q, {…}) gibt ihm einen eigenen Hintergrund. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, grund } = Zeichne, S = SCENES, { zt, anders, ohne, szene, lack, schraube, sechseck } = Trabant, A = Achsen, T = Motorbau.T, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#262c2f', LOCH = '#15181a', MESSING = '#c9a24a', BLECH = '#47545a', GUMMI = '#22282b', HEISS = '#8d7a68';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), teil = (s, id) => S[s].teile.find((t) => t.id === id);
  const reihe = (...ids) => (l) => ids.map((id) => l.find((t) => t.id === id)).filter(Boolean), mutter = (q, r = 5) => A.mutter(...A.p(q), r);

  // ---------- Vorderachse: Punkte wie in achsen.js [nach innen, nach vorn, nach oben], Blick von hinten auf das linke Rad ----------
  /* Oben hängt das Rad an einer Blattfeder, die quer durchs Auto geht. Sie trägt und führt zugleich. Unten hält ein Lenker aus Blech.
     Die Mitte vom Auto liegt 60 cm neben dem Rad, dort ist die Feder festgeklemmt. */
  const MITTE = 60, AUGE = [14, 0, 13], UNTEN = [9.5, 0, -11], DU = [25, -3, -9], DO = [26, -4, 38];
  /** Höhe der Feder im Abstand u vom Rad: in der Mitte am höchsten */
  const hoehe = (u, [aussen, mitte], ab) => mitte - (mitte - aussen) * ((MITTE - u) / (MITTE - ab)) ** 2;
  /** Paket aus Blättern. Das längste liegt unten und trägt an seinen Enden das Auge, jedes weitere ist auf beiden Seiten kürzer. bruch = in diesem Abstand vom Rad ist das zweite Blatt durch */
  function blattpaket(h, ab, v, n, bruch) {
    const lage = (a, b, i) => Array.from({ length: 13 }, (_, k) => { const u = a + (b - a) * k / 12; return A.s([u, v, hoehe(u, h, ab) + i * 1.05]); }).join('L'), bis = 74;
    return wieder(n, (i) => { const a = ab + i * 5.4, d = `M${lage(a, bis, i)}`; return i === 1 && bruch ? `M${lage(a, bruch - .8, i)}M${lage(bruch + .8, bis, i)}`.split('M').slice(1).map((q) => L(`M${q}`, O, 6.4) + L(`M${q}`, '#7d8a90', 4)).join('') : L(d, O, 6.4) + L(d, i % 2 ? '#7d8a90' : '#69767c', 4); })
      + `<path d="M${lage(ab, bis, 0)}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="30" pointer-events="stroke"/>`;
  }
  /** Bügel in der Mitte vom Auto: Er drückt alle Blätter zusammen, und in der Mitte steckt der Herzbolzen */
  const federbuegel = (h, v) => { const [x, y] = A.p([MITTE, v, h[1] + 3]); return box(x - 19, y - 12, 38, 36, 4, '#59656a') + [-11, 11].map((d) => A.mutter(x + d, y - 5, 4.6)).join('') + disc(x, y + 12, 4.4, MESSING); };
  const HV = [13, 19], HH = [6, 13];
  const federauge = () => { const [x, y] = A.p(AUGE); return disc(x, y, 11, '#59656a') + disc(x, y, 8, GUMMI, 1) + disc(x, y, 3.8, '#c3cbce', 1); };
  /** Stoßdämpfer mit einem Auge unten und oben */
  const daempfer = (a, b, d = 17) => A.achse(a, b, (h) => box(-d / 2, z(-h * .54), d, z(h * .54 - 5), 4, '#2f383c') + L(`M${z(-d * .22)} ${z(-h * .5)}V-10`, '#fff', 1.8, .3) + box(-2.5, z(-h + 12), 5, z(h * .46 - 10), 1, '#e4e9ea') + box(-d / 2 - 2, z(-h + 12), d + 4, z(h * .3), 3, '#4b575c') + disc(0, 0, 9, '#59656a') + disc(0, 0, 4, '#c3cbce', 1) + disc(0, z(-h), 9, '#59656a') + disc(0, z(-h), 4, '#c3cbce', 1));
  const GETRIEBE = `M${A.s([52, 14, 9])}Q${A.s([55, 14, 13])} ${A.s([60, 14, 14])}H372V${A.p([80, 0, -9])[1]}H${A.p([56, 0, -9])[0]}Q${A.s([51, 0, -9])} ${A.s([51, 0, -5])}Z`, RAHMEN = [[40, 17], [84, 17], [84, -20], [40, -20], [37, -14], [37, 12]];
  const bremse = (c, j) => (weg(j, 'rad.rad') ? '' : A.rad(c)) + (weg(j, 'rad.trommel') ? A.backen() : A.topf());
  /** Lenkgetriebe hinter der Achse und die Spurstange, soweit beides noch da ist */
  function lenkung(c, j) {
    const { mutter: a, innen: b } = A.LENK(c), q = A.plus(b, [11, 0, .4]);
    return (weg(j, 'lenkung.getriebe') ? '' : A.stab(q, [90, b[1], .5], 21, '#b7c0c4') + (weg(j, 'lenkung.balg') ? A.stab(b, q, 9, '#dfe5e7') : wieder(6, (i) => { const [x, y] = A.p(A.zwischen(A.plus(b, [-1, 0, 0]), q, (i + .5) / 6)); return `<ellipse cx="${x}" cy="${y}" rx="5" ry="${8 + i * 1.5}" fill="#2b3236" stroke="${O}" stroke-width="1.3"/>`; })))
      + (weg(j, 'lenkung.axial') ? '' : A.stab(A.plus(a, [-3, 0, 0]), b, 8, '#aab4b8'));
  }
  function vorn(c, j) {
    return grund() + A.radhaus(c, j, [26, -4, 44], [15, 27]) + P(GETRIEBE, '#a9b2b6') + L(`M${A.s([56, 14, 4])}H366`, '#8d979b', 3) + A.platte(RAHMEN, -9.5, 3, '#69757b') + lenkung(c, j)
      + bremse(c, j) + A.traeger(-1, { oben: 11, unten: -10, hw: -4, f: GUSS });
  }
  const querlenker = () => A.platte([[45, 14], [40, 13], [18, 4], [9, 3.5], [6.5, 0], [9, -3.5], [18, -4], [40, -18], [45, -19], [45, -13], [27, -1], [27, 1], [45, 8]], -11, 1.7, BLECH) + A.buchse([43, 11, -11], 10) + A.buchse([43, -16, -11], 10) + A.buchsehoch(UNTEN, 13);
  /** Gelenkwelle: außen das Scharniergelenk, innen steckt sie mit Gleitsteinen im Getriebe, darüber eine Manschette */
  function gelenkwelle() {
    const [x, y] = A.p([13, 0, 0]), [xi, yi] = A.p([45, 1.5, 1.4]), falte = wieder(4, (i) => `<ellipse cx="${z(xi + i * 8)}" cy="${z(yi - i * .4)}" rx="6" ry="${11 + i * 3}" fill="${GUMMI}" stroke="${O}" stroke-width="1.3"/>`);
    return A.stab([21, 0, .4], [46, 1.5, 1.4], 13, '#8d989d') + P(`M${x - 6} ${y - 16}H${x + 8}L${x + 22} ${y - 9}V${y + 9}L${x + 8} ${y + 16}H${x - 6}Z`, '#8a959a') + P(`M${x + 40} ${y - 12}H${x + 26}L${x + 14} ${y - 7}V${y + 7}L${x + 26} ${y + 12}H${x + 40}Z`, '#a9b3b7') + disc(x + 18, y, 8, STAHL) + disc(x + 18, y, 3, LOCH, 1) + box(x + 15, y - 22, 6, 8, 1.5, MESSING) + falte + box(xi - 6, yi - 11, 5, 22, 1.5, '#c6ced1');
  }
  const federgabel = () => { const [x, y] = A.p(AUGE), [a, b] = A.p([9.5, 0, 7]); return P(`M${a - 8} ${b + 6}L${a - 8} ${y + 2}Q${x - 14} ${y - 18} ${x} ${y - 18}Q${x + 15} ${y - 18} ${x + 15} ${y}Q${x + 14} ${y + 13} ${x} ${y + 13}L${a + 9} ${y + 18}V${b + 6}Z`, '#8a959a') + A.mutter(x, y, 7) + disc(x, y, 2.4, LOCH, 1) + L(`M${a - 4} ${b}V${y + 6}`, '#fff', 1.8, .35); };
  /** Schwenklager: ein Bolzen, um den das ganze Rad beim Lenken schwenkt, oben und unten eine Buchse mit Schmiernippel */
  const schwenklager = () => { const [x, y0] = A.p([10, 0, 7]), y1 = A.p([10, 0, -9])[1]; return box(x - 6, y0, 12, y1 - y0, 3, '#c6ced1') + L(`M${x - 2} ${y0 + 6}V${y1 - 6}`, '#fff', 2, .6) + [y0 + 5, y1 - 5].map((y) => box(x - 12, y - 7, 24, 14, 3, '#8a959a') + box(x + 12, y - 3, 8, 6, 1.5, MESSING)).join(''); };
  const F = S.fahrwerk, H = S.hachse, LK = S.lenkung, RD = S.rad;
  szene(F, { bg: vorn, ebene: { vor: 'spur', d: () => '' }, ordnung: reihe('feder', 'querlenker', 'antrieb', 'schwenk', 'gabel', 'federbein', 'spur') });
  ohne('fahrwerk', 'koppel');
  anders('fahrwerk', 'querlenker', { nenn: 'Querlenker unten', d: querlenker, need: () => ['rad.rad', 'fahrwerk.federbein', 'fahrwerk.schwenk'], bolts: () => [A.p([43, 11, -11]), A.p([43, -16, -11])], nm: 78, min: 40, preis: 58, tool: '', verstellt: '', hinweis: 'Ein Dreieck aus Blech. Innen sitzt es in zwei Gummibuchsen, außen steckt das Lenkerlager drin. Seine Buchsen werden mit der Zeit locker, dann klappert es metallisch.' });
  anders('fahrwerk', 'antrieb', { nenn: 'Gelenkwelle mit Scharniergelenk', d: gelenkwelle, need: () => ['rad.rad', 'rad.trommel', 'fahrwerk.schwenk'], bolts: () => [], nm: undefined, min: 45, preis: 96, tool: '', hinweis: 'Außen ein Scharnier mit einem Kreuz, innen zwei Gleitsteine, die im Getriebe hin und her rutschen. Ein Scharnier dreht das Rad nicht ganz gleichmäßig. Beim vollen Einschlag spürt man das im Lenkrad.', tun: { id: 'fetten', label: 'Scharniergelenk abschmieren', min: 12, immer: 1, wenn: zt, stoff: 'fett', tool: 'fettpresse', danach: 'Rund zwanzig Hübe, dann war das Gehäuse voll.' } });
  anders('fahrwerk', 'federbein', { nenn: 'Stoßdämpfer vorn', d: () => daempfer(DU, DO), need: () => ['rad.rad'], bolts: () => [A.p(DO), A.p(DU)], nm: 40, min: 25, preis: 42, fit: 'mm', tool: '', verstellt: '', hinweis: 'Er dämpft nur. Getragen wird das Auto von der Blattfeder.' });
  F.teile.unshift(
    { id: 'feder', name: 'Querblattfeder vorn', wenn: zt, d: (c, j) => blattpaket(HV, AUGE[0], 0, 6, j && Spiel.leidet(j, 'querbruch') ? 37 : 0) + federauge() + federbuegel(HV, 0), need: ['rad.rad', 'fahrwerk.gabel'], bolts: () => { const [x, y] = A.p([MITTE, 0, HV[1] + 3]); return [[x - 11, y - 5], [x + 11, y - 5]]; }, nm: 75, min: 90, preis: 118, fit: 'bau', hinweis: 'Ein Paket aus Stahlblättern quer durchs Auto, in der Mitte festgeklemmt. An jedem Ende hängt ein Rad. Es federt und führt zugleich, darum braucht der Trabant oben keinen Lenker.', tun: { id: 'herzbolzen', label: 'Feder in die Mitte rücken, Bügel festziehen', min: 25, immer: 1, danach: 'Links und rechts ist sie gleich lang, und der Herzbolzen sitzt fest in seinem Loch.' } },
    { id: 'schwenk', name: 'Schwenklager mit Bolzen und Buchsen', wenn: zt, d: schwenklager, need: ['rad.rad', 'fahrwerk.gabel', 'fahrwerk.spur'], min: 70, preis: 64, fit: 'mm', lager: 1, tool: 'presse', hinweis: 'Um diesen Bolzen schwenkt das Rad beim Lenken. Kugelgelenke gibt es hier nicht. Seine Buchsen leben vom Fett.', tun: { id: 'abschmieren', label: 'Schwenklager abschmieren', min: 12, immer: 1, stoff: 'fett', tool: 'fettpresse', danach: 'Oben und unten quillt frisches Fett aus den Buchsen.' } },
    { id: 'gabel', name: 'Federgabel mit Silentbuchse', wenn: zt, d: federgabel, need: ['rad.rad', 'fahrwerk.federbein'], bolts: () => [A.p(AUGE)], nm: 78, min: 35, preis: 26, fit: 'mm', lager: 1, tool: 'eintreiber', hinweis: 'Sie verbindet das Ende der Blattfeder mit dem Schwenklager. Der Gummi darin hält im Mittel 35.000 Kilometer.' });

  // ---------- Hinterachse: zwei Dreieckslenker, darauf liegt die zweite Querblattfeder ----------
  const LA = [22, 37, 1], LI = [52, 28, 1], HU = [17, -11, -3], HO = [22, -11, 33], HM = 62;
  const hgrund = ((alt) => (c, j) => alt(c, j) + A.stab([14, 34, 5], [94, 34, 5], 26, '#69757b', .25) + [LA, LI].map((q) => { const [x, y] = A.p(q); return box(x - 15, y - 26, 30, 34, 4, '#59656a') + A.mutter(x - 8, y - 19, 4) + A.mutter(x + 8, y - 19, 4); }).join('') + (([x, y]) => box(x - 24, y - 26, 48, 22, 3, '#59656a'))(A.p([HM, -6, HH[1] + 4])))(H.bg);
  const dreieck = () => A.platte([[8, -9], [8, 7], [18, 34], [25, 38], [52, 30], [56, 24], [28, 2], [20, -10]], 0, 2.6, BLECH) + (([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="8" fill="#1b2124" stroke="${O}" stroke-width="1.2"/>`)(A.p([30, 22, 0])) + (([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="6" fill="#2f383c" stroke="${O}" stroke-width="1.4"/>`)(A.p([18, -6, 1])) + A.buchse(LA, 11, 5) + A.buchse(LI, 11, 5);
  szene(H, { bg: hgrund, ordnung: reihe('rad', 'laengs', 'feder', 'daempfer') });
  anders('hachse', 'laengs', { wenn: true, nenn: 'Dreieckslenker hinten', d: dreieck, need: () => ['hachse.rad', 'hachse.feder', 'hachse.daempfer'], bolts: () => [A.p(LA), A.p(LI)], nm: 78, min: 70, preis: 110, lager: 1, verstellt: '', hinweis: 'Vorn hängt er in zwei Gummilagern an der Karosserie, hinten sitzt das Rad. Zu stellen gibt es nichts: Stimmt die Spur nicht, ist der Lenker krumm oder sein Halter durchgerostet.' });
  anders('hachse', 'feder', { nenn: 'Querblattfeder hinten', d: () => blattpaket(HH, 18, -6, 6) + (([x, y]) => box(x - 9, y - 3, 18, 12, 4, GUMMI))(A.p([18, -6, HH[0] - 1])) + federbuegel(HH, -6), need: () => ['hachse.rad', 'hachse.daempfer'], bolts: () => { const [x, y] = A.p([MITTE, -6, HH[1] + 3]); return [[x - 11, y - 5], [x + 11, y - 5]]; }, nm: 75, min: 60, preis: 112, fit: 'bau', tool: undefined, hinweis: 'Sie ist in der Mitte unter dem Kofferraumboden festgeschraubt. Mit ihren Enden liegt sie nur auf den Lenkern auf.' });
  anders('hachse', 'daempfer', { d: () => daempfer(HU, HO, 15), bolts: () => [A.p(HU), A.p(HO)], nm: 40, preis: 78, fit: 'mm' });

  // ---------- Lenkung: Zahnstange, dazu der Schalthebel am Armaturenbrett ----------
  /** Der Schalthebel kommt aus dem Armaturenbrett. Man dreht und zieht ihn wie einen Spazierstock. */
  const schaltstock = () => A.strich('M190 116H226Q238 116 238 128V142', 8, '#aab4b8') + disc(238, 150, 11, NACHT) + disc(235, 147, 3, '#59646a', 0) + box(180, 106, 14, 20, 3, '#59646a');
  const gewebescheibe = () => A.strich('M136 232L150 268', 11, '#8d989d') + P('M116 202h32l6 13h-44z', '#8d989d') + box(107, 214, 52, 12, 5, NACHT) + L('M110 220h46', '#6b5a48', 2.4) + P('M112 226h42l-7 11h-28z', '#69757b') + [118, 148].map((x) => box(x - 3, 207, 6, 25, 1.5, STAHL)).join('');
  szene(LK, { bg: ((alt) => (c, j) => alt(c, j) + schaltstock())(LK.bg) });
  anders('lenkung', 'traeger', { nenn: 'Hilfsrahmen', hinweis: 'Sechs Schrauben halten ihn an der Karosserie. An ihm hängen Motor und Getriebe und die unteren Lenker.' });
  anders('lenkung', 'gelenk', { nenn: 'Gewebescheibe der Lenksäule', d: gewebescheibe, bolts: () => [[118, 212], [148, 212]], nm: 20, min: 30, preis: 12, fit: 'mm', lager: 1, hinweis: 'Eine Scheibe aus Gummi und Gewebe zwischen Lenksäule und Lenkgetriebe. Sie schluckt das Zittern der Straße. Reißt sie, lenkt man ins Leere, darum wird sie beim ersten Riss getauscht.' });
  anders('lenkung', 'axial', { nenn: 'Spurstangen (Paar)', nm: 40, preis: 34 });
  anders('lenkung', 'getriebe', { nm: 8, min: 110, preis: 190, hinweis: 'Zahnstange und Ritzel. Die Schrauben am Flansch vertragen nur 7 bis 9 Newtonmeter, sonst bricht das Gehäuse.' });

  // ---------- Trommelbremse vorn: zwei Radzylinder je Seite, dazu die Selbstnachstellung mit Reibscheiben ----------
  const TQ = Trommel, [TX, TY] = TQ.M, tief6 = (s) => `<g transform="translate(0 6)">${s}</g>`, unten6 = (l) => l.map(([x, y]) => [x, y + 6]), kopfueber = (s) => `<g transform="rotate(180 ${TX} ${TY})">${s}</g>`;
  const radgrund = (c, j) => grund() + P('M-5 40H365V120Q300 70 180 70T-5 130Z', '#59625f') + P('M-6 172L60 190V214L-6 204Z', GUSS) + tief6(disc(TX, TY, 134, '#3c464a') + disc(TX, TY, 128, '#6b767a') + ring(TX, TY, 120, 2, 'rgba(0,0,0,.25)')
    + (weg(j, 'rad.radzyl') ? [110, 302].map((y) => disc(TX, y, 13, LOCH) + [150, 210].map((x) => disc(x, y, 4, LOCH)).join('')).join('') : '')
    + disc(TX, TY, 42, GUSS) + [45, 135, 225, 315].map((w) => schraube(...TQ.pol(33, w), 5)).join('') + (weg(j, 'rad.radlager') ? disc(TX, TY, 26, LOCH) : '') + wellenende());
  /** Ende der Gelenkwelle mit Kegel, Keil und Gewinde. Darauf sitzt die Trommel. */
  const wellenende = () => disc(TX, TY, 18, STAHL) + box(TX - 3, TY - 19, 6, 8, 1, '#8b969b') + disc(TX, TY, 10, '#aab4b8') + ring(TX, TY, 7, 1.2, '#59646a') + disc(TX, TY, 2.6, LOCH, 1);
  const kugellager = () => disc(TX, TY, 33, '#dfe5e7') + ring(TX, TY, 25.5, 9, '#8b969b') + rays(TX, TY, 9, () => `<circle cy="-25.5" r="5.5" fill="#dfe5e7" stroke="${O}" stroke-width="1.2"/>`) + wellenende();
  szene(RD, { bg: radgrund, ordnung: reihe('radlager', 'radzyl', 'belag', 'steller', 'federn', 'trommel', 'rad') });
  ohne('rad', 'abs', 'nabe', 'scheibe', 'halter', 'sattel');
  anders('rad', 'belag', { nenn: 'Bremsbacken vorn (Satz)', d: (c, j) => tief6(TQ.teile.backen(c, j, 'v')), need: () => ['rad.trommel', 'rad.federn'], min: 25, preis: 34, toolrein: '', hinweis: 'Vier Stück für die ganze Achse. Jede Backe hat ihren eigenen Zylinder, darum beißen sich hier beide von selbst fest und nicht nur eine.' });
  anders('rad', 'radlager', { nenn: 'Radlager vorn (Satz)', d: () => tief6(kugellager()), need: () => ['rad.trommel', 'rad.belag'], bolts: () => [], nm: undefined, min: 70, preis: 38, lager: 1, tool: 'presse', hinweis: 'Zwei Kugellager je Rad, beide sitzen im Schwenklager. Sie halten rund 60.000 Kilometer. Fangen sie in Kurven zu knacken an, ist es so weit.' });
  anders('rad', 'radzyl', { wenn: true, nenn: 'Radbremszylinder vorn (Satz)', d: (c, j) => tief6(TQ.teile.zylinder(c, j, 'zylinderv') + kopfueber(TQ.teile.zylinder(c, null, 'zylinderv'))), need: () => ['rad.trommel', 'rad.belag'], bolts: () => unten6([[162, 110], [198, 110], [162, 302], [198, 302]]), nm: 12, min: 30, preis: 56, hinweis: 'Vier Stück für die ganze Achse: Oben und unten sitzt je einer, jeder drückt eine Backe. Vor 1967 gab es nur einen je Rad.' });
  anders('rad', 'steller', { wenn: true, nenn: 'Reibscheiben der Nachstellung vorn (Satz)', d: () => tief6(TQ.teile.reibscheiben()), need: () => ['rad.trommel'], min: 12, preis: 18, hinweis: 'Zwei Scheiben klemmen im Steg der Backe. Wird der Belag dünner, rutscht die Backe darin weiter nach außen und bleibt dort stehen. Zwischen Belag und Trommel bleiben 0,3 bis 0,45 mm.' });
  anders('rad', 'federn', { wenn: true, nenn: 'Rückholfedern vorn (Satz)', d: (c, j) => tief6(TQ.teile.federn(c, j, 'v')), need: () => ['rad.trommel'] });
  const nabenmutter = () => sechseck(TX, TY, 19) + disc(TX, TY, 10, '#aab4b8') + disc(TX, TY, 2.6, LOCH, 1) + L(`M${TX - 15} ${TY + 4}H${TX + 15}`, MESSING, 2.6);
  anders('rad', 'trommel', { wenn: true, nenn: 'Bremstrommeln vorn (Paar)', d: (c, j) => tief6(TQ.trommel(c, j) + disc(TX, TY, 27, STAHL) + nabenmutter()), need: () => ['rad.rad'], bolts: () => [[TX, TY + 6]], nm: 180, min: 30, preis: 88, tool: 'abzieher', hinweis: 'Trommel und Nabe sind ein Teil. Sie sitzt auf dem Kegel der Gelenkwelle, darum geht sie nur mit dem Abzieher herunter. Die Mutter bekommt 160 bis 200 Newtonmeter und einen Splint.', tun: { wenn: (c) => !zt(c) } });
  ohne('rad', 'kappe');

  // ---------- Kupplung und Getriebe ----------
  /* Links steht der Motor mit seinem schwarzen Kühlluftgehäuse, rechts das Getriebe. Das Schwungrad hält eine einzige Mutter auf einem Kegel. */
  const offen = (j) => weg(j, 'kupplung.getriebe'), am = (c, x, y) => Getriebe.am(c, x, y), K = S.kupplung;
  const luftgehaeuse = () => '<path d="M-12 319H100V360H-12Z" fill="#59625f"/>' + L('M-10 318H82', O, 1.8) + P('M-10 40H62Q84 40 88 62L95 178H-10Z', NACHT) + wieder(5, (i) => L(`M2 ${60 + i * 24}H${68 + i * 3}`, '#3c464a', 4)) + L('M-10 236H95', O, 1.6, .45) + [206, 262, 300].map((y) => schraube(84, y, 5)).join('');
  szene(K, { bg: ((alt) => (c, j) => alt(c, j) + luftgehaeuse())(K.bg) });
  const innenwelle = (c) => { const [x, y] = am(c, 219, 300); return box(x - 6, y - 20, 14, 40, 4, GUSS) + box(x + 40, y - 7, 118, 14, 4, STAHL) + [3, 2, 1, 0].map((i) => `<ellipse cx="${z(x + 17 + i * 9)}" cy="${y}" rx="7" ry="${19 - i * 3}" fill="${GUMMI}" stroke="${O}" stroke-width="1.3"/>`).join('') + box(x + 7, y - 21, 6, 42, 1.5, '#c6ced1'); };
  const schaltrohr = (c) => { const [x, y] = am(c, 254, 19), d = `M${x} ${y}L${x + 40} ${y - 10}L${x + 112} ${y - 26}`; return L(d, O, 12) + L(d, '#aab4b8', 8.5) + L(`M${x + 44} ${y - 13}L${x + 108} ${y - 28}`, '#fff', 1.8, .5) + box(x + 62, y - 27, 17, 22, 4, GUMMI) + disc(x, y, 9, NACHT) + disc(x, y, 3.4, STAHL, 1); };
  const mitte = () => disc(136, 190, 25, '#8b969b') + sechseck(136, 190, 17) + disc(136, 190, 8.5, '#aab4b8') + P('M150 176l9 -5l4 7l-8 5z', MESSING, 1);
  anders('kupplung', 'schwung', { d: ((alt) => (c, j) => (offen(j) ? alt(c, j) + mitte() : ''))(teil('kupplung', 'schwung').d), bolts: () => [[136, 190]], nm: 160, winkel: undefined, kreuz: undefined, tool: 'abzieher', preis: 92, hinweis: 'Eine Mutter mit Sicherungsblech drückt es auf den Kegel der Kurbelwelle. Dort sitzt es so fest, dass nur ein Abzieher es löst. Beim Festziehen hält man es mit einem Gegenhalter.' });
  anders('kupplung', 'scheibe', { nenn: 'Mitnehmerscheibe', preis: 48, hinweis: 'Neu ist sie 6 mm dick, 0,7 mm darf sie dünner werden. Im Schnitt hält sie 50.000 Kilometer.' });
  anders('kupplung', 'druck', { nenn: 'Tellerfederkupplung', hinweis: 'Sechs Schrauben, über Kreuz und immer nur ein Stück. Sonst verzieht sich der Deckel, und die Kupplung rupft.' });
  anders('kupplung', 'ausruecker', { preis: 24, hinweis: 'Es sitzt auf der Ausrückgabel. Ein dünner Stift verbindet die Gabel mit ihrer Welle. Bricht er, geht das Pedal ins Leere, obwohl das Seil heil ist.' });
  anders('kupplung', 'kwring', { nenn: 'Wellendichtring am Schwungrad', preis: 9, hinweis: 'Er hält das Gemisch im Kurbelgehäuse. Ist er undicht, zieht der Motor dort Luft oder drückt Öl auf die Kupplung.' });
  anders('kupplung', 'getriebe', { nm: 23, preis: 340, hinweis: 'Getriebe und Ausgleich stecken in einem Gehäuse. Es ist der Länge nach geteilt, die untere Hälfte hebt man ab. Seine Schrauben am Motor bekommen 23 Newtonmeter. Sind sie locker, schlägt die Mitnehmerscheibe aus.' });
  anders('kupplung', 'glager', { nenn: 'Hintere Getriebeaufhängung', nm: 25, winkel: undefined, preis: 22, fit: 'mm', lager: 1 });
  anders('kupplung', 'simmerg', { nenn: 'Dichtring am Achswellendeckel', preis: 8 });
  const draht = { ...S.kupplung.teile.find((t) => t.id === 'seil').tun }; // am Käfer wird an derselben Stelle eine Schraube gesichert
  anders('kupplung', 'nehmer', { nenn: 'Kupplungsseil', preis: 12, fit: 'mm', lager: 1, hinweis: 'Neue Seile dehnen sich. Nach 1000 Kilometern misst man das Spiel noch einmal nach.' });
  anders('kupplung', 'seil', { nenn: 'Schaltrohr', d: schaltrohr, preis: 28, hinweis: 'Ein langes Rohr vom Schaltstock am Armaturenbrett bis zum Getriebe. Läuft es trocken, schaltet es sich schwer. Seine Gummibuchse leiert mit den Jahren aus.',
    tun: { wenn: (c, j) => zt(c) || draht.wenn(c, j), label: (c) => (zt(c) ? 'Schaltrohr und Buchse schmieren' : draht.label), kosten: (c) => (zt(c) ? 3 : draht.kosten), danach: (c) => (zt(c) ? 'Das Rohr gleitet wieder leicht durch seine Führung.' : draht.danach) } });
  anders('kupplung', 'welle', { nenn: 'Innere Gelenkwellen mit Manschetten', d: innenwelle, bolts: (c) => { const [x, y] = am(c, 219, 300); return [[x + 10, y - 21]]; }, nm: 4, min: 25, preis: 58, hinweis: 'Zwei Gleitsteine gleiten in den Achswellenrädern hin und her und gleichen die Länge aus. Rutschen sie heraus, fallen sie ins Getriebe.' });
  anders('kupplung', 'anlasser', { preis: 88 });

  // ---------- Freilauf im 4. Gang ----------
  /* Er steckt im Losrad vom 4. Gang auf der Eingangswelle: ein Korb mit Rollen, die sich beim Gasgeben zwischen Nocken und Rad verklemmen und beim Gaswegnehmen loslassen. Zu sehen ist er erst, wenn das Rad herunten ist. */
  const [FM, FX, FY] = Getriebe.GROSS({ getriebe: '4-Gang' }).ein, freilauf = () => { const x = 252 * FM + FX, w = 20 * FM; return Getriebe.lauf(x, FY, w, 31, 'url(#gDunk)') + wieder(7, (i) => { const y = FY - 26 + i * 8.7, h = [4.5, 6, 7, 7.4, 7, 6, 4.5][i]; return box(x + 4, z(y - h / 2), w - 8, h, z(h / 2.2), '#dfe6e8'); }) + L(`M${x + 2} ${FY - 30}v60M${x + w - 2} ${FY - 30}v60`, MESSING, 2.6); };
  S.wellen.teile.push({ id: 'freilauf', name: 'Freilauf im 4. Gang', wenn: zt, d: (c, j) => (weg(j, 'schalt.ewelle') && weg(j, 'wellen.rad4') ? freilauf() : ''), need: ['schalt.ewelle', 'wellen.rad4'], min: 15, preis: 46, fit: 'code', hinweis: 'Rollen zwischen Nocken und Zahnrad. Zieht der Motor, verklemmen sie sich. Geht man vom Gas, rollt der Wagen frei. Ein Zweitakter bekommt sein Öl mit dem Benzin, im Schiebebetrieb liefe er sonst trocken.' });

  // ---------- Motor ausbauen: von vorn gesehen, am Kran ----------
  /* 54 Kilogramm. Das Werk hebt Motor und Getriebe zusammen nach oben heraus, hier ist das Getriebe schon unten. */
  const HL = [[142, 296], [214, 296]];
  function hebgrund(c, j) {
    const halb = (s) => `<g transform="translate(180 0) scale(${s} 1)">${P('M200 -10H126Q134 60 128 130T134 258H200Z', lack(c, j))}${P('M140 -10Q146 60 141 130T146 258H200V-10Z', lack(c, j, .55), 1)}</g>`;
    return grund('#39423f') + P('M46 26H314V292H46Z', '#48524f', 1) + (weg(j, 'motor.tank') ? '' : P('M92 48Q92 38 102 38H246Q256 38 256 48V104Q256 114 246 114H102Q92 114 92 104Z', '#59646a') + L('M104 50H240', '#fff', 3, .25)) + halb(-1) + halb(1)
      + P('M52 308H308L294 338H66Z', '#3a4347') + L('M76 318H284', '#59646a', 3) + (weg(j, 'heben.lager') ? HL.map(([x]) => disc(x, 314, 5, LOCH, 1)).join('') + Kurbel.kran(c, j) : '') + (weg(j, 'heben.motor') ? T(180, 208, 'Der Motor hängt am Ständer.', 15) : '');
  }
  function motorvorn(c, j) {
    const kasten = !weg(j, 'geblaese.kasten'), topf = (x) => box(x - 24, 150, 48, 62, 4, GUSS) + wieder(7, (i) => L(`M${x - 29} ${156 + i * 8.6}h58`, i % 2 ? '#59646a' : '#aab4b8', 3)) + box(x - 26, 130, 52, 21, 5, ALU) + wieder(3, (i) => L(`M${x - 22} ${135 + i * 6}h44`, '#8b969b', 2)) + box(x - 3, 114, 6, 17, 1.5, '#e9e7df') + box(x - 4.5, 109, 9, 7, 1, STAHL);
    return box(238, 196, 13, 92, 4, GUSS) + wieder(8, (i) => L(`M238 ${204 + i * 11}h13`, O, 1.2, .6)) + P('M116 208H238V262L226 282H130L114 264Z', ALU) + L('M114 244H238', O, 1.6, .5) + [128, 164, 200, 228].map((x) => schraube(x, 244, 4)).join('') + box(98, 224, 15, 42, 3, '#59646a') + L('M105 226V264', O, 2, .5) + box(90, 238, 9, 14, 2, STAHL)
      + topf(148) + topf(206) + (kasten ? P('M108 138Q108 122 124 122H230Q240 122 240 134V200H112Z', NACHT) + wieder(4, (i) => L(`M122 ${140 + i * 15}H230`, '#3c464a', 4)) + P('M70 126Q64 160 70 196H112V126Z', '#30383c') + L('M80 130V192M92 130V192', '#4a5458', 3) + [148, 206].map((x) => box(x - 5, 108, 10, 16, 2, '#e9e7df')).join('') : '')
      + [148, 206].map((x) => disc(x, 224, 10, '#5b4a3b') + disc(x, 224, 6, LOCH, 1)).join('');
  }
  Object.assign(Trabant, { motorvorn, hebgrund });
  const vorderlager = () => HL.map(([x, y]) => P(`M${x - 16} 280H${x + 16}L${x + 9} 292H${x - 9}Z`, '#8b969b') + box(x - 14, y - 4, 28, 14, 5, GUMMI) + disc(x, y + 3, 5, STAHL, 1)).join('');
  const motorkabel = () => hose('M70 44Q60 100 82 128', 6, '#1f2426') + hose('M74 40Q132 74 148 104', 5, '#1f2426') + hose('M290 60Q270 120 236 158', 6, '#1f2426') + L('M286 44Q254 82 226 112', '#c6ced1', 2.6) + L('M262 56Q246 150 246 196', '#7d8a90', 3.4) + [[78, 122], [226, 152]].map(([x, y]) => box(x, y, 14, 11, 2, '#5f7a5c')).join('') + disc(246, 198, 5, MESSING);
  szene(S.heben, { bg: hebgrund, ordnung: reihe('motor', 'lager', 'kabel') });
  ohne('heben', 'sprit');
  anders('heben', 'motor', { d: motorvorn, need: () => ['kupplung.getriebe', 'heben.kabel', 'heben.lager', 'motor.luftfilter', 'motor.schlauch', 'motor.bschlauch', 'motor.zkabel', 'heizung.wschlauch', 'abgas.vtopf'], min: 45, preis: 690, fit: 'code', hinweis: 'Neu heißt hier: ein überholter Austauschmotor, wie ihn früher jede Werkstatt im Tausch bekam. Er wiegt nur 54 Kilogramm. Das Werk hebt Motor und Getriebe in einem Stück heraus.' });
  anders('heben', 'lager', { nenn: 'Vordere Motoraufhängung', d: vorderlager, bolts: () => HL.map(([x, y]) => [x, y + 3]), nm: 25, min: 20, preis: 18, fit: 'mm', lager: 1, hinweis: 'Zwei Gummiblöcke am Hilfsrahmen. Ein dickes Kabel daneben verbindet den Motor mit der Karosserie, ohne es dreht der Anlasser nicht.' });
  anders('heben', 'kabel', { nenn: 'Kabel, Züge und Tachowelle', d: motorkabel, min: 20, hinweis: 'Lichtmaschine, Zündspulen, Anlasser, dazu Gaszug, Starterzug und Tachowelle.' });

  // ---------- Auspuff ----------
  /* Vorn quer unter dem Motor liegt der Vorschalldämpfer, dann ein langes Rohr, hinten der Nachschalldämpfer. Einen Kat und Sonden gibt es nicht. */
  function abgasgrund(c, j) {
    const topf = (x) => box(x - 38, 12, 76, 66, 5, GUSS) + wieder(6, (i) => L(`M${x - 42} ${20 + i * 11}h84`, i % 2 ? '#59646a' : '#aab4b8', 3.6));
    return grund('#4d5654') + topf(76) + topf(172) + (weg(j, 'geblaese.kasten') ? '' : P('M20 4H228V68H20Z', NACHT) + wieder(4, (i) => L(`M34 ${16 + i * 14}H214`, '#3c464a', 4))) + box(14, 78, 220, 14, 3, ALU) + [76, 172].map((x) => disc(x, 86, 15, '#5b4a3b') + disc(x, 86, 10, LOCH, 1)).join('');
  }
  const kruemmer = () => hose('M76 92Q76 140 116 152', 25, HEISS) + hose('M172 92Q172 140 132 152', 25, HEISS) + P('M104 142h40v26h-40z', HEISS) + [76, 172].map((x) => box(x - 27, 80, 54, 13, 4, HEISS) + [-20, 20].map((d) => schraube(x + d, 86.5, 4.4)).join('')).join('') + box(98, 164, 52, 10, 3, '#a08c78');
  const vtopf = () => box(98, 173, 52, 10, 3, '#8f8a80') + box(112, 180, 24, 18, 2, '#8f8a80') + P('M26 210q0 -16 16 -16h166q16 0 16 16v36q0 16 -16 16H42q-16 0 -16 -16z', GUSS) + fins(46, 202, 158, 52, 7) + box(222, 218, 34, 18, 3, '#8f8a80') + box(240, 212, 11, 30, 2, STAHL);
  const nachtopf = () => P('M44 332q0 -16 16 -16h150q16 0 16 16v34q0 16 -16 16H60q-16 0 -16 -16z', GUSS) + fins(62, 324, 146, 50, 7) + box(4, 342, 42, 14, 4, STAHL) + box(224, 340, 18, 19, 3, STAHL) + [70, 135, 200].map((x) => L(`M${x} 318v-12`, '#59646a', 5) + box(x - 9, 298, 18, 10, 3, GUMMI)).join('');
  szene(S.abgas, { name: 'Auspuff', bg: abgasgrund, ordnung: reihe('rohr', 'endtopf', 'kruemmer', 'vtopf') });
  ohne('abgas', 'kat', 'sonde1', 'sonde2', 'flex', 'schild');
  S.abgas.teile.push({ id: 'vtopf', name: 'Vorschalldämpfer', wenn: zt, d: vtopf, bolts: [[104, 176], [144, 176], [245, 214]], nm: 25, min: 25, preis: 74, fit: 'bau', hinweis: 'Zweitakter blasen immer ein wenig Öl mit hinaus. Hier setzt es sich als Kohle fest, am meisten auf kurzen Strecken. Zugleich rostet er am Eingang zuerst durch, denn dort steht das Schwitzwasser.', tun: { id: 'ausbrennen', label: 'Ausbrennen und ausklopfen', min: 35, lose: 1, tool: 'schweiss', danach: 'Mit der Flamme hat die Ölkohle zu glühen angefangen und ist von selbst weitergebrannt. Danach fiel der Rest beim Klopfen heraus.' } });
  anders('abgas', 'kruemmer', { nenn: 'Auspuffkrümmer mit Dichtungen', d: kruemmer, need: () => ['geblaese.kasten', 'abgas.vtopf'], bolts: () => [[56, 86.5], [96, 86.5], [152, 86.5], [192, 86.5]], nm: 12, min: 30, preis: 42, hinweis: 'Aus Gusseisen. Pfeift es dort, ist die Dichtung durch, und mit der Heizung zieht Abgas ins Auto.' });
  anders('abgas', 'rohr', { nenn: 'Zwischenrohr', d: () => hose('M254 227H318Q338 227 338 247V330Q338 350 318 350H242', 16, '#8f8a80') + L('M338 262v52', '#fff', 3, .25), bolts: () => [[245, 234]], preis: 38 });
  anders('abgas', 'endtopf', { nenn: 'Nachschalldämpfer', d: nachtopf, bolts: () => [[70, 303], [135, 303], [200, 303]], nm: 10, preis: 62, hinweis: 'Er hängt an drei Gummis unter dem Boden.' });

  // ---------- Heizung: Der Lüfter vom Motor bläst warme Luft durch einen Schlauch ins Auto ----------
  /* Von vorn oben in den Motorraum geschaut: links das Kühlluftgehäuse, hinten die Spritzwand. */
  function heizgrund(c, j) {
    return grund('#48524f') + P('M-6 -6H366V96H-6Z', lack(c, j, .8)) + L('M-6 96H366', O, 3) + disc(292, 60, 23, NACHT) + disc(292, 60, 17, LOCH, 1) + box(248, 6, 84, 20, 5, NACHT) + T(290, 21, 'nach innen', 14, '#e3e7dc')
      + P('M20 232Q20 208 44 208H214Q232 208 232 228V330H20Z', NACHT) + wieder(5, (i) => L(`M38 ${228 + i * 20}H214`, '#3c464a', 5)) + disc(74, 212, 23, NACHT) + disc(74, 212, 17, LOCH, 1) + P('M-6 330H366V406H-6Z', '#39423f') + L('M-6 330H366', O, 2.4) + T(128, 290, 'Kühlluftgehäuse', 15, '#c6ced1');
  }
  const wellschlauch = (d, w) => L(d, O, w + 4) + L(d, '#7d8a90', w) + `<path d="${d}" fill="none" stroke="#4a5458" stroke-width="${w}" stroke-dasharray="3 6"/>`;
  const wschlauch = () => wellschlauch('M74 214Q74 150 106 142', 30) + box(54, 204, 40, 9, 2, '#c6ced1') + P('M100 122l9 2l-4 40l-9 -2z', '#c6ced1');
  const hdaempfer = () => P('M108 124Q108 112 120 112H196Q208 112 208 124V156Q208 168 196 168H120Q108 168 108 156Z', '#59646a') + L('M118 122H198', '#fff', 3, .25) + fins(122, 130, 72, 30, 8) + wellschlauch('M208 140Q276 142 288 76', 28) + box(268, 74, 46, 9, 2, '#c6ced1');
  const heizklappe = () => `<ellipse cx="292" cy="60" rx="14" ry="6" fill="#aab4b8" stroke="${O}" stroke-width="1.6"/>` + L('M306 60H330', '#c6ced1', 4) + disc(330, 60, 5, MESSING) + L('M330 60Q346 40 344 -6', '#1f2426', 4.4);
  const waerme = () => P('M250 240Q250 226 264 226H330Q344 226 344 240V318H250Z', HEISS) + fins(260, 238, 74, 70, 7) + wellschlauch('M296 228Q296 188 240 184T190 160', 20) + box(280, 220, 32, 9, 2, '#c6ced1') + T(297, 340, 'Krümmer', 14, '#aeb8b6');
  const HZ = S.heizung, altheiz = HZ.wenn;
  HZ.wenn = (c) => zt(c) || altheiz(c);
  ohne('heizung', ...HZ.teile.map((t) => t.id));
  HZ.teile.push(
    { id: 'hklappe', name: 'Heizklappe mit Zug', wenn: zt, d: heizklappe, need: ['heizung.hdaempfer'], bolts: [[330, 60]], nm: 3, min: 15, preis: 14, fit: 'mm', lager: 1, hinweis: 'Eine Scheibe im Rohr. Der Zug vom Hebel am Armaturenbrett dreht sie auf und zu.', tun: { id: 'stellen', label: 'Zug neu einstellen', min: 10, immer: 1, danach: 'Bei Warm steht die Klappe ganz offen, bei Kalt liegt sie rundum an.' } },
    { id: 'waerme', name: 'Heizmantel am Krümmer', wenn: zt, d: waerme, need: ['geblaese.kasten'], bolts: [[262, 300], [332, 300]], nm: 10, min: 25, preis: 46, fit: 'bau', hinweis: 'Ein Blechmantel um den heißen Krümmer. Die Luft streicht zwischen beiden hindurch. Ist der Krümmer undicht, kommt mit der Wärme auch Abgas.' },
    { id: 'hdaempfer', name: 'Heizungsdämpfer', wenn: zt, d: hdaempfer, bolts: [[120, 118], [196, 118]], nm: 6, min: 15, preis: 34, fit: 'bau', hinweis: 'Ein Schalldämpfer für die warme Luft, sonst hört man innen den Lüfter heulen. Er muss fest sitzen: Dicht daneben läuft das Pluskabel.' },
    { id: 'wschlauch', name: 'Warmluftschlauch', wenn: zt, d: wschlauch, min: 6, preis: 9, fit: 'mm', lager: 1, hinweis: 'Er geht vom Kühlluftgehäuse zum Heizungsdämpfer. Hängt er ab, bläst die Wärme in den Motorraum.' });
  szene(HZ, { name: 'Heizung', bg: heizgrund, ordnung: reihe('hklappe', 'waerme', 'hdaempfer', 'wschlauch') });

  // ---------- Batterie im Motorraum, Scheinwerfer im Kotflügel ----------
  /* Oben schaut man von der Seite in den Motorraum, unten steht man vor dem linken Kotflügel. */
  const SW = [206, 298];
  function strombild(c, j) {
    const f = lack(c, j), t = lack(c, j, .62);
    return grund('#3d4543') + P('M-6 -6H366V34H-6Z', lack(c, j, .8)) + L('M-6 34H366', O, 3) + P('M-6 34H90V214H-6Z', t) + L('M90 34V214', lack(c, j, .42), 3) + box(196, 182, 156, 14, 3, '#59646a') + L('M202 196V214M346 196V214', '#59646a', 7) + disc(150, 196, 9, LOCH) + disc(340, 64, 5, '#59646a')
      + P('M-6 214H366V404H-6Z', '#5f7a5c') + P('M8 404V262Q8 232 40 228L330 222Q362 222 366 252V404Z', f) + L('M22 392V268Q22 246 44 243L326 236', '#fff', 5, .22) + L('M-6 214H366', LOCH, 5)
      + disc(...SW, 60, lack(c, j, .7)) + disc(...SW, 51, LOCH) + ring(...SW, 43, 2.4, '#3a4246') + box(-14, 386, 388, 24, 6, STAHL) + L('M-6 392H366', '#fff', 3, .6);
  }
  const MASSE = 'M318 97Q356 92 340 66', PLUS = 'M226 98Q190 100 178 142T150 192';
  szene(S.strom, { bg: strombild, ordnung: (l) => [...l.filter((t) => t.id !== 'masse'), ...l.filter((t) => t.id === 'masse')] });
  anders('strom', 'masse', { d: () => L(MASSE, O, 11) + L(MASSE, '#b5763c', 8) + L(MASSE, '#e0a466', 2) + disc(340, 64, 8, STAHL) + box(309, 90, 18, 13, 3, 'url(#mKup)'), bolts: () => [[340, 64]] });
  anders('strom', 'plus', { d: () => hose(PLUS, 10, '#a5342a') + disc(150, 196, 9, 'url(#mKup)'), bolts: () => [[150, 196]], need: () => ['strom.batterie'], hinweis: 'Es geht zum Anlasser und kommt dabei dicht am Heizungsdämpfer vorbei. Scheuert es dort durch, gibt es einen Kurzschluss, und keine Sicherung schützt davor.' });
  anders('strom', 'batterie', { d: () => box(206, 92, 134, 92, 6, NACHT) + box(206, 92, 134, 20, 6, '#3a4246') + wieder(6, (i) => disc(221 + i * 20.8, 106, 5, '#59646a')) + disc(226, 96, 8, STAHL) + disc(318, 96, 8, STAHL) + T(226, 136, '+', 22, '#d5695e') + T(318, 136, '−', 22, '#9fb3bd') + '<rect x="226" y="144" width="94" height="26" rx="3" fill="#d9c23c"/>' + T(273, 163, '12 V 38 Ah', 14, O), bolts: () => [[318, 96], [226, 96]], preis: 62, hinweis: 'Sechs Stopfen: Hier füllt man noch destilliertes Wasser nach. Unter ihr rostet das Blech zuerst, weil Säure danebentropft.' });
  anders('strom', 'stecker', { nenn: 'Lampenstecker', d: () => hose(`M${SW[0] - 6} ${SW[1] + 4}Q${SW[0] - 34} ${SW[1] + 34} ${SW[0] - 44} ${SW[1] - 6}`, 6, '#7a4a2a') + disc(...SW, 25, NACHT) + [[0, -14], [-13, 8], [13, 8]].map(([x, y]) => box(SW[0] + x - 5, SW[1] + y - 2, 10, 4, 1, MESSING)).join('') });
  anders('strom', 'birne', { nenn: 'Glühlampe R2 45/40 W', d: () => disc(...SW, 21, STAHL) + `<circle cx="${SW[0]}" cy="${SW[1]}" r="15" fill="#e6f3f7" stroke="${O}" stroke-width="1.4"/>` + L(`M${SW[0] - 8} ${SW[1] + 4}l5 -9l5 9l5 -9M${SW[0] - 6} ${SW[1] + 8}h12`, '#a5782a', 2), sorte: () => ['R2, Sockel P45t', 'H4, Sockel P43t'], fit: undefined, preis: 5, hinweis: 'Noch keine Halogenlampe, die kam erst später. Zwei Glühfäden in einem Kolben: einer für Abblendlicht, einer für Fernlicht.' });
  anders('strom', 'blinkv', { nenn: 'Blinkerlampe vorn P21W', sorte: () => ['P21W, klar', 'PY21W, orange'], need: () => [], d: () => box(160, 362, 92, 20, 8, '#ee8a1c') + L('M172 367H240', '#ffd08a', 3) + wieder(8, (i) => L(`M${172 + i * 10} 363V381`, '#c96a10', 1.2)) + [166, 246].map((x) => disc(x, 372, 2.6, STAHL, 1)).join('') });
  anders('strom', 'scheinwerfer', { nenn: 'Scheinwerfer', d: () => disc(...SW, 58, STAHL) + `<clipPath id="trabantglas"><circle cx="${SW[0]}" cy="${SW[1]}" r="50"/></clipPath>` + disc(...SW, 50, '#dbe8ea') + `<g clip-path="url(#trabantglas)">${wieder(11, (i) => L(`M${SW[0] - 50 + i * 10} ${SW[1] - 50}v100`, '#a9bcc2', 1.6))}<path d="M${SW[0] - 50} ${SW[1] + 8}h100v10h-100z" fill="#fff" opacity=".35"/><path d="M${SW[0] - 34} ${SW[1] - 24}q14 -20 38 -20" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/></g>` + disc(SW[0], SW[1] + 54, 4, STAHL), bolts: () => [[SW[0], SW[1] + 54]], nm: 3, min: 8, preis: 34, hinweis: 'Eine Schraube unten am Zierring, dann kommt der Einsatz nach vorn heraus.' });

  // ---------- Sicherungen und Rückleuchten: Zeichnung in elektrik.js ----------
  ohne('sich', 'bschalter'); // sitzt am Hauptzylinder
  ohne('leucht', 'lampe3', 'tuelle');
  anders('leucht', 'schloss', { nenn: 'Schloss vom Kofferraumdeckel' });
  anders('leucht', 'glas', { nm: 2, preis: 24, hinweis: 'Dünner Kunststoff. Zieht man seine Schrauben zu fest, platzt er.' });

  // ---------- Bremspedal und Hauptzylinder ----------
  /* Schnitt von der Seite, links ist vorn. Das Pedal hängt oben und drückt ohne Verstärker auf den Hauptzylinder. Zwischen Druckstange und Kolben bleibt ein wenig Luft. */
  const rohr = (d) => L(d, O, 6.5) + L(d, '#aab4b8', 4), nachRechts = (dx, s) => `<g transform="translate(${dx} 0)">${s}</g>`, DX = 68;
  function hydrbild(c, j) {
    const f = lack(c, j, .7);
    return grund('#48524f') + P('M234 -4H364V404H234Z', '#6b655a') + P('M262 -4H364V64Q312 80 276 58Z', '#59564c') + L('M262 -4L276 58Q312 80 364 64', '#7a756a', 3) + P('M270 326H364V404H262Z', '#3b352d') + L('M276 336H364M274 348H364M272 360H364', '#4c453a', 3)
      + P('M226 -4H242V246L280 326H364V340H270L226 254Z', f) + P('M-4 292H110Q148 292 160 318L172 404H-4Z', NACHT) + P('M-6 12H86Q96 12 96 22V84Q96 94 86 94H-6Z', '#59646a') + L('M4 24H84', '#fff', 3, .25) + T(44, 60, 'Tank', 15, '#c6ced1')
      + disc(30, 376, 80, '#59646a') + disc(30, 376, 72, GUSS) + ring(30, 376, 63, 2, '#4a5458') + disc(30, 376, 26, STAHL) + disc(30, 376, 9, NACHT) + box(100, 344, 22, 26, 4, GUSS)
      + rohr('M150 188V216Q150 226 140 226H60Q48 226 48 238V292') + rohr('M184 188V236Q184 246 174 246H150Q140 246 140 256V308') + rohr('M184 236V262Q184 272 196 272H234')
      + box(238, 84, 66, 22, 4, '#3a4246') + L('M232 170H299', O, 9) + L('M232 170H299', '#aab4b8', 6) + sechseck(270, 170, 8, MESSING) + L('M296 98Q314 196 290 282', O, 15) + L('M296 98Q314 196 290 282', '#59646a', 10.5) + disc(296, 98, 7, STAHL) + disc(301, 170, 5, STAHL)
      + `<g transform="translate(288 290) rotate(-64)">${box(-22, -6, 44, 14, 4, '#1f2426', vf(-18, -4, 36, 10, 8))}</g>`;
  }
  const HY = S.hydr, altHbz = teil('hydr', 'hbz').d, altPegel = teil('hydr', 'behaelter').d;
  szene(HY, { bg: hydrbild, ordnung: reihe('hbz', 'bschalter', 'behaelter', 'schlauch') });
  ohne('hydr', 'bkv');
  anders('hydr', 'hbz', { d: (c, j) => nachRechts(DX, altHbz(c, j)), need: () => ['hydr.bschalter'], bolts: () => [[154 + DX, 152], [154 + DX, 192]], nm: 25, min: 35, preis: 54, hinweis: 'Er sitzt vorn an der Spritzwand, einen Verstärker gibt es nicht. Seit 1980 stecken zwei Kolben hintereinander darin, für jede Achse ein eigener Kreis. Tropft er, frisst die Bremsflüssigkeit den Lack am Boden vor dem Fahrersitz.', tun: { id: 'spiel', label: 'Leerweg an der Druckstange einstellen', min: 10, immer: 1, wenn: zt, danach: 'Am Pedal sind es wieder 5 mm, bis die Stange den Kolben berührt.' } });
  anders('hydr', 'behaelter', { d: (c, j) => nachRechts(DX, altPegel(c, j)) });
  anders('hydr', 'bschalter', { wenn: true, d: () => box(116, 164, 18, 16, 3, MESSING) + box(98, 162, 19, 20, 4, NACHT) + hose('M100 168Q78 160 74 128', 4, '#1f2426') + hose('M100 176Q70 172 64 132', 4, '#7a4a2a'), bolts: () => [], need: () => [], hinweis: 'Kein Schalter am Pedal: Er sitzt vorn im Hauptzylinder und schließt erst, wenn dort Druck ist.' });

  // ---------- Scheibe und Wischer ----------
  /* Vor der Scheibe liegt lackiertes Blech, das zum Gerippe gehört. An Motor und Gestänge kommt man von innen, unter dem Armaturenbrett. Fehlt dort die Ablage, zeigt das Bild den Blick durch das Blech hindurch. */
  const vorblech = (c, j) => P('M20 262H340L336 306Q180 318 24 306Z', '#4a4238') + L('M34 288Q180 300 326 288', '#6f6250', 2) + [52, 308].map((x) => disc(x, 297, 4, '#aab4b8')).join('') + P('M12 214Q96 214 180 217T348 214L352 228V266Q180 280 8 266V228Z', lack(c, j)) + L('M20 226Q180 232 340 226', '#fff', 2.4, .3) + L('M8 268Q180 282 352 268', '#1f2426', 7);
  anders('glas', 'windlauf', { nenn: 'Ablage unter dem Armaturenbrett', d: vorblech, need: () => [], bolts: () => [[52, 297], [308, 297]], nm: 3, min: 6, preis: 18, hinweis: 'Eine Platte aus gepresster Pappe. Dahinter sitzen Wischermotor und Gestänge.' });
  anders('glas', 'gestaenge', { need: () => ['glas.windlauf', 'glas.arme', 'glas.wmotor'] });

  // ---------- Was es beim Trabant nicht gibt ----------
  ohne('glas', 'ablauf'); // unter dem Blech vor der Scheibe gibt es keinen Wasserkasten
  ohne('luft'); // warme Luft kommt vom Lüfter am Motor, ein Heizgebläse gibt es nicht
  ohne('karov', 'schale'); // ein Radhaus ohne Kunststoff
  // Außenhaut aus Duroplast: Man kann sie kleben, aber nicht schweißen
  anders('karov', 'kotfl', { tun: { id: 'glasfaser', label: 'Riss von innen mit Harz und Glasfaser schließen', min: 60, lose: 1, kosten: 26, wenn: zt, danach: 'Innen liegen drei Lagen Glasfaser in Harz über dem Riss. Außen ist die Stelle rau und wartet auf Schleifpapier.' } });
  anders('karoh', 'seite', { tun: { wenn: ((alt) => (c, j) => !zt(c) && alt(c, j))(S.karoh.teile.find((t) => t.id === 'seite').tun.wenn) } });
  ohne('tuerin', 'laut', 'kabel'); // in der Tür liegt kein einziges Kabel
})();
