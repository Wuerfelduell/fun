/* Doppelkupplungsgetriebe mit zwei nassen Kupplungen (DQ250, sechs Gänge). Eigentlich sind es zwei Getriebe in einem Gehäuse:
   Kupplung 1 treibt die innere Antriebswelle mit den Gängen 1, 3 und 5, Kupplung 2 die hohle Welle rundherum mit 2, 4, 6 und dem Rückwärtsgang.
   Wie beim Käfer (kaefer.js) wirkt alles nur für Autos mit dem Feld dsg, siehe sonder.js. Baugruppen:
     kupplung  außen am Auto: Filter, Ölkühler, Mechatronik mit ihren Ventilen, Stecker, Schwungrad
     dkupp     das Getriebe steht mit der Glocke nach oben auf der Werkbank, darin die Doppelkupplung
     schalt    dasselbe Getriebe liegend und offen: zwei Antriebswellen, zwei Abtriebswellen, Rücklaufwelle, Differential
   Fehler und Prüfungen stehen in dsgfaelle.js, die Spiele in dsgspiele.js. Aufbau und Reihenfolge sind vereinfacht. */
window.Dsg = (() => {
  const { box, disc, ring, P, L, hose, rays, gear, grund, circle } = Zeichne, G = Getriebe, S = SCENES, { tester } = Niveau;
  const O = '#23282b', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', LOCH = '#14181a', GUMMI = '#2a2f32', NACHT = '#262c2f', GOLD = '#c9a24a', BLAU = '#4f7fa8', ROT = '#b5573f';
  const hat = (c) => !!c && !!c.dsg, weg = (j, k) => !!j && !!j.raus && j.raus.includes(k), drin = (j) => !weg(j, 'kupplung.getriebe'), z = (n) => Math.round(n * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const { anders, ohne, szene } = Sonder(hat, 'DSG'), nach = (l, reihe) => reihe.map((id) => l.find((t) => t.id === id)).filter(Boolean);
  /** Neue Teile, die es nur hier gibt */
  const dazu = (s, ...neu) => neu.forEach((t) => S[s].teile.push({ ...t, wenn: hat }));
  const schraube = (x, y, r = 4) => disc(z(x), z(y), r, '#c6ced1', 1) + disc(z(x), z(y), z(r * .4), '#59646a', 0);
  /** Nach Arbeiten an Kupplung und Mechatronik gilt nicht mehr, was das Steuergerät gelernt hat */
  const verlernt = (j) => { if (!hat(CARS[j.car])) return; j.lernAuf = true; j.done = j.done.filter((x) => x !== 'c:kupplung.dlern'); };

  // ---------- Außen am Auto ----------
  /* Filter, Kühler und Mechatronik sitzen am Gehäuse. Liegt das Getriebe draußen, sind sie im grauen Feld rechts oben gezeichnet: [x, y, Maßstab] am Auto und dort */
  const ORT = { dfilter: [[211, 50, 1], [246, 24, 1]], dkuehler: [[246, 60, 1], [286, 30, 1]], mecha: [[166, 122, 1], [235, 88, .93]] };
  const ort = (id, j) => ORT[id][drin(j) ? 0 : 1], setz = (id, svg) => (c, j) => { const [x, y, m] = ort(id, j); return `<g transform="translate(${x} ${y}) scale(${m})">${svg(c, j)}</g>`; }, punkte = (id, l) => (c, j) => { const [x, y, m] = ort(id, j); return l.map(([a, b]) => [z(x + a * m), z(y + b * m)]); };
  const DECKEL = [[10, 9], [62, 7], [114, 9], [118, 55], [114, 101], [62, 103], [10, 101], [6, 55]], MSCHRAUBEN = [[14, 14], [110, 14], [14, 96], [66, 96]];
  const gehaeuse = () => P('M97 80L152 98V300L97 316Z') + wieder(4, (i) => L(`M${108 + i * 11} ${z(92 + i * 3.6)}V${z(306 - i * 3.6)}`, O, 1.2, .3)) + box(94, 78, 8, 240, 3) + [95.5, 147.8, 252.3, 304.5].map((y) => disc(97.7, y, 3.2, '#59646a')).join('')
    + P('M312 108h10q20 2 20 20v112q0 18-20 20h-10Z') + L('M323 118v134', O, 1.2, .35) + P('M196 262Q196 313 237 313T278 262Z') + P('M152 98H300L314 110V260L302 272H152Z') + L('M160 104H298', '#fff', 2, .4)
    + box(208, 84, 32, 18, 4) + `<ellipse cx="224" cy="87" rx="12" ry="4" fill="${LOCH}" stroke="${O}" stroke-width="1.400"/>` + box(244, 94, 62, 8, 3, '#8b969b') + disc(176, 256, 14, '#aab4b8') + disc(304, 214, 13, '#3a4145') + wieder(8, (i) => disc(z(304 + Math.cos(i * .785) * 7), z(214 + Math.sin(i * .785) * 7), 1.4, GOLD, 0));
  /** Der Raum hinter dem Deckel, wenn die Mechatronik fehlt: vier Kolben, die über die Schaltgabeln die Gänge einlegen, und die Kanäle fürs Öl */
  const hohl = () => box(4, 4, 116, 102, 6, LOCH) + [[24, 30], [100, 30], [24, 82], [100, 82]].map(([x, y]) => disc(x, y, 9, '#59646a') + disc(x, y, 4.5, STAHL, 1)).join('') + box(44, 34, 36, 42, 4, '#3a4145') + [[54, 46], [70, 46], [54, 64], [70, 64]].map(([x, y]) => disc(x, y, 3.4, LOCH, 1)).join('');
  const deckelbild = () => box(0, 0, 124, 110, 12, NACHT) + box(16, 16, 92, 78, 8, '#343b3f') + [32, 48, 64].map((y) => L(`M24 ${y - 6}H100`, '#4a5458', 2)).join('') + G.tx(62, 82, 'DSG', 20, '#8b969b') + DECKEL.map(([x, y]) => schraube(x, y)).join('');
  const mechabild = () => box(6, 6, 112, 98, 6, '#9aa5aa') + box(12, 44, 100, 24, 3, '#7c878b') + [0, 1, 2, 3, 4].map((i) => L(`M${20 + i * 20} 48q8 8 0 16`, O, 1.4, .5)).join('') + box(66, 12, 48, 28, 4, '#2f5d43') + wieder(4, (i) => box(72 + i * 10, 18, 7, 6, 1, NACHT)) + L('M72 32h36', GOLD, 2) + wieder(3, (i) => box(14 + i * 18, 72, 14, 24, 3, NACHT) + box(16 + i * 18, 76, 10, 5, 1, GOLD)) + MSCHRAUBEN.map(([x, y]) => schraube(x, y)).join('');
  /** Druckventil einer Kupplung: Spule mit Stecker, vorn die Hülse mit dem Schieber */
  const ventil = (x, nr) => box(x, 12, 20, 24, 3, nr === 1 ? BLAU : ROT) + box(x + 5, 34, 10, 9, 2, STAHL) + G.tx(x + 10, 28, `K${nr}`, 11, '#fff');
  const geberbild = () => hose('M92 78Q80 70 84 58', 3, '#1f2426') + box(86, 74, 28, 22, 4, NACHT) + disc(100, 85, 6, '#59646a') + disc(100, 85, 2.4, STAHL, 1);
  const kuehlerbild = (c, j) => (drin(j) ? hose('M14 2Q14 -34 44 -48T92 -70', 7, GUMMI) + hose('M42 2Q46 -22 70 -34T116 -66', 7, GUMMI) : '') + box(0, 0, 58, 38, 4) + [7, 14, 21, 28].map((y) => L(`M3 ${y}H55`, O, 1.2, .45)).join('') + box(8, -5, 12, 8, 2, '#8b969b') + box(36, -5, 12, 8, 2, '#8b969b');
  const filterbild = () => box(6, 0, 14, 9, 2, '#3a4145') + box(0, 8, 26, 27, 4, NACHT) + [5, 10, 15, 20].map((x) => L(`M${x + .5} 12v19`, '#4a5458', 1.6)).join('') + box(-3, 33, 32, 7, 3, NACHT);
  /** Schwungrad mit zwei Massen: In der Mitte steckt keine Kupplungsscheibe, sondern die verzahnte Nabe der Doppelkupplung */
  const schwungbild = (c, j) => (drin(j) ? '' : gear(136, 190, 88, 60, GUSS, .2) + disc(136, 190, 66, '#8b969b') + ring(136, 190, 66, 2, '#30373a') + wieder(4, (i) => `<path d="M136 190m${z(Math.cos(i * 1.571 + .4) * 52)} ${z(Math.sin(i * 1.571 + .4) * 52)}" />`) + [35, 155, 275].map((w) => L(`M${z(136 + 55 * Math.cos(w / 57.3))} ${z(190 + 55 * Math.sin(w / 57.3))}A55 55 0 0 1 ${z(136 + 55 * Math.cos((w + 70) / 57.3))} ${z(190 + 55 * Math.sin((w + 70) / 57.3))}`, '#4b5357', 9)).join('') + disc(136, 190, 30, STAHL) + disc(136, 190, 19, LOCH) + rays(136, 190, 18, () => `<path d="M0 -20v5" stroke="#c6ced1" stroke-width="2.600"/>`));

  const alt = S.kupplung.bg;
  szene(S.kupplung, { wenn: 1, name: 'Doppelkupplungsgetriebe', ort: () => ['Doppelkupplungs\u00adgetriebe', 'Getriebe'],
    bg: (c, j) => alt(c, j) + (drin(j) ? '' : box(231, 10, 124, 248, 9, '#aab4b8') + G.tx(293, 238, 'am Getriebe', 14, '#33403a') + `<g transform="translate(${ORT.mecha[1][0]} ${ORT.mecha[1][1]}) scale(${ORT.mecha[1][2]})">${hohl()}</g>`),
    ordnung: (l) => nach(l, ['kwring', 'schwung', 'getriebe', 'simmerg', 'ablassg', 'mecha', 'n215', 'n216', 'dgeber', 'mdeckel', 'dkuehler', 'dfilter', 'glager', 'wseil', 'dstecker', 'welle', 'anlasser', 'dlern']) });
  ohne('kupplung', 'scheibe', 'druck', 'ausruecker', 'nehmer', 'seil', 'rfschalter');
  anders('kupplung', 'schwung', { d: schwungbild, need: ['kupplung.getriebe'], bolts: circle(136, 190, 42, 6), preis: 395, hinweis: 'Zwei Schwungmassen, dazwischen lange Bogenfedern. Sie schlucken die Stöße vom Diesel. In der verzahnten Mitte steckt die Nabe der Doppelkupplung.' });
  anders('kupplung', 'getriebe', { nenn: 'Doppelkupplungsgetriebe', d: (c, j) => (drin(j) ? gehaeuse() + `<g transform="translate(${ORT.mecha[0][0]} ${ORT.mecha[0][1]})">${hohl()}</g>` : ''), need: ['kupplung.anlasser', 'kupplung.welle', 'kupplung.wseil', 'kupplung.dstecker', 'kupplung.glager'], preis: 1980, hinweis: 'Es wiegt rund 90 Kilo. Ausgebaut kommt es auf die Werkbank: zuerst mit der Glocke nach oben, damit man an die Doppelkupplung kommt.' });
  anders('kupplung', 'ablassg', { nenn: 'Kontrollschraube mit Überlaufrohr', d: (c, j) => { const [x, y] = drin(j) ? [176, 256] : [G.LUPE[0] + 34, G.LUPE[1] + 34]; return disc(x, y, 9.5, STAHL) + P(`M${x - 4.5} ${y - 2.6}L${x} ${y - 5.2}L${x + 4.5} ${y - 2.6}V${y + 2.6}L${x} ${y + 5.2}L${x - 4.5} ${y + 2.6}Z`, '#30373b', 1); }, bolts: (c, j) => [drin(j) ? [176, 256] : [G.LUPE[0] + 34, G.LUPE[1] + 34]], nm: 45, hinweis: 'Dahinter steckt ein schwarzes Röhrchen. Seine Länge legt fest, wie hoch das Öl steht: Alles darüber läuft hinein und unten heraus. Zum Ablassen dreht man auch das Röhrchen heraus.' });
  anders('kupplung', 'glager', { d: () => P('M298 108L314 92H350L346 118H304Z', '#59646a') + disc(336, 82, 18, GUSS) + disc(336, 82, 12, GUMMI) + disc(336, 82, 5, STAHL), bolts: [[312, 108], [332, 108]] });
  dazu('kupplung',
    { id: 'mecha', name: 'Mechatronik', d: setz('mecha', mechabild), need: ['kupplung.mdeckel', 'kupplung.dstecker', 'kupplung.dgeber'], bolts: punkte('mecha', MSCHRAUBEN), nm: 5, winkel: [90], min: 40, preis: 1290, fit: 'code', eingebaut: verlernt, hinweis: 'Computer und Ventile in einem Block, und das Ganze steht im heißen Getriebeöl. Er kuppelt und schaltet mit Öldruck. Vorher fasst man an blankes Metall, damit kein Funke vom Pullover den Computer trifft.',
      tun: { id: 'ventilspuelen', label: 'Ventile herausnehmen und spülen', min: 45, stoff: 'reiniger', lose: 1, danach: 'Alle Schieber gleiten von selbst in ihre Bohrung.', macht: verlernt } },
    { id: 'n215', name: 'Druckventil N215 (Kupplung 1)', d: setz('mecha', () => ventil(18, 1)), need: ['kupplung.mdeckel'], bolts: punkte('mecha', [[28, 9]]), nm: 5, min: 15, preis: 88, fit: 'code', eingebaut: verlernt, hinweis: 'Es regelt, wie fest das Öl die Kupplung 1 zusammendrückt. Sie treibt die Gänge 1, 3 und 5.' },
    { id: 'n216', name: 'Druckventil N216 (Kupplung 2)', d: setz('mecha', () => ventil(42, 2)), need: ['kupplung.mdeckel'], bolts: punkte('mecha', [[52, 9]]), nm: 5, min: 15, preis: 88, fit: 'code', eingebaut: verlernt, hinweis: 'Es regelt, wie fest das Öl die Kupplung 2 zusammendrückt. Sie treibt die Gänge 2, 4, 6 und den Rückwärtsgang.' },
    { id: 'dgeber', name: 'Geber für Drehzahl und Öltemperatur', d: setz('mecha', geberbild), need: ['kupplung.mdeckel'], bolts: punkte('mecha', [[108, 79]]), nm: 5, min: 12, preis: 74, fit: 'code', hinweis: 'Er sitzt dort, wo das Öl von den Kupplungen weggeschleudert wird, denn dort ist es am heißesten.' },
    { id: 'mdeckel', name: 'Deckel der Mechatronik', d: setz('mecha', deckelbild), need: [], bolts: punkte('mecha', DECKEL), nm: 5, winkel: [90], kreuz: 1, min: 20, preis: 46, fit: 'code', nass: 'getr', hinweis: 'Rundherum läuft eine Dichtung. Dahinter steht das Getriebeöl.' },
    { id: 'dkuehler', name: 'Ölkühler am Getriebe', d: setz('dkuehler', kuehlerbild), need: [], bolts: punkte('dkuehler', [[7, 33], [51, 33]]), nm: 20, min: 20, preis: 98, fit: 'code', nass: 'kuehl', hinweis: 'In ihm laufen Getriebeöl und Kühlwasser in dünnen Schichten aneinander vorbei. Dazwischen ist nur ein dünnes Blech.' },
    { id: 'dfilter', name: 'Ölfilter mit Deckel', d: setz('dfilter', filterbild), need: [], bolts: punkte('dfilter', [[13, 4]]), nm: 20, min: 10, preis: 27, fit: 'code', lager: 1, hinweis: 'Eine Patrone unter einem schwarzen Deckel. Beim Herausziehen kippt man sie leicht, dann rinnt das Öl zurück ins Getriebe.' },
    { id: 'wseil', name: 'Wählhebelseil', d: () => L('M326 170V140', O, 9) + L('M326 170V140', '#8d979b', 5.5) + disc(326, 170, 9, GUMMI) + hose('M326 140Q346 132 368 134', 5, '#1f2426') + box(337, 127, 16, 12, 3, GOLD), min: 12, preis: 68, fit: 'fin', hinweis: 'Bei diesem Getriebe zieht das Seil nur die Parksperre und sagt der Mechatronik, wo der Wählhebel steht. Geschaltet wird mit Öldruck.',
      tun: { id: 'seil', label: 'Seil neu einstellen', min: 12, danach: 'Hebel und Anzeige zeigen in jeder Stellung dasselbe.' } },
    { id: 'dstecker', name: 'Runder Stecker an der Mechatronik', d: (c, j) => (drin(j) ? hose('M316 218Q342 224 368 244', 6, '#1f2426') + disc(304, 214, 15, NACHT) + ring(304, 214, 10, 2, '#59646a') + box(300, 197, 8, 6, 2, GOLD) : ''), min: 6, preis: 19, fit: 'code', lager: 1, hinweis: 'Zwanzig Stifte unter einem Ring, den man dreht. Er steckt direkt im Getriebe, und nur eine Dichtung hält das Öl draußen.',
      tun: { id: 'trocknen', label: 'Reinigen und neu abdichten', min: 12, stoff: 'reiniger', lose: 1, danach: 'Alle Stifte sind blank und trocken, die neue Dichtung sitzt.' } },
    { id: 'dlern', name: 'Tester fürs Getriebe', bleibt: 1, d: (c, j) => tester(112, 332, 'GETRIEBE', j && j.lernAuf ? 'LEER' : 'OK', j && j.lernAuf ? 1 : 0, 'M114 362Q60 376 -8 384'), hinweis: 'Er hängt an der Diagnosebuchse. Mit ihm lernt das Steuergerät, bei welchem Druck jede Kupplung greift und wo die Gänge einrasten.',
      tun: { id: 'dsglernen', label: 'Grundeinstellung machen', min: 20, tool: 'obd2', muss: 'dsglernen', immer: 1, klappt: (c, j) => !(window.Dsg.werte && Dsg.werte(j).lern), misslingt: (c, j) => Dsg.LERN[Dsg.werte(j).lern], danach: 'Beide Kupplungen und alle Schaltpunkte sind gelernt.', macht: (j) => { j.lernAuf = false; } } });

  // ---------- Werkbank: Blick von oben in die Glocke ----------
  const M = [172, 180], [MX, MY] = M, kreis = (r, f, w) => disc(MX, MY, r, f, w), zahnkranz = (r, n, f, a = 0) => `<g transform="translate(${MX} ${MY}) rotate(${a})">${gear(0, 0, r, n, f, .8)}</g>`;
  const OHREN = [18, 62, 108, 152, 200, 246, 292, 338];
  const nabe = (r) => kreis(r, STAHL) + rays(MX, MY, 22, () => `<path d="M0 ${-r + 1}v6" stroke="#59646a" stroke-width="2"/>`);
  const glocke = () => OHREN.map((w) => { const x = z(MX + 160 * Math.cos(w / 57.3)), y = z(MY + 160 * Math.sin(w / 57.3)); return disc(x, y, 15, ALU) + disc(x, y, 6, LOCH); }).join('') + kreis(158, ALU) + ring(MX, MY, 152, 2, 'rgba(255,255,255,.35)') + kreis(144, '#59646a') + kreis(138, '#20272a') + wieder(10, (i) => { const w = i * .628; return L(`M${z(MX + 60 * Math.cos(w))} ${z(MY + 60 * Math.sin(w))}L${z(MX + 134 * Math.cos(w))} ${z(MY + 134 * Math.sin(w))}`, '#38424a', 5); }) + kreis(54, '#454f53') + kreis(40, '#6f7a80') + nabe(26) + kreis(9, LOCH, 1);
  /** Die Nabe mit den vier Ringen von der Seite, damit man sie sieht: Zwischen den Ringen drückt das Öl in die Kupplungen */
  const KR = [284, 300], ringbild = (mit) => box(KR[0] - 4, KR[1] - 4, 78, 82, 8, '#eef1ea') + box(KR[0] + 14, KR[1] + 2, 42, 72, 3, STAHL) + [0, 1, 2, 3].map((i) => (mit ? box(KR[0] + 10, KR[1] + 10 + i * 16, 50, 6, 2, GOLD) : box(KR[0] + 14, KR[1] + 10 + i * 16, 42, 6, 1, LOCH))).join('');
  const lamellen = (r1, r2, n) => wieder(n, (i) => ring(MX, MY, z(r1 + (r2 - r1) * i / (n - 1)), 2, i % 2 ? '#8a6a50' : '#59646a'));
  S.dkupp = {
    name: 'Doppelkupplung auf der Werkbank', bank: 1, wenn: hat, offen: (j) => weg(j, 'kupplung.getriebe'),
    bg: (c, j) => G.bank(376) + glocke() + (weg(j, 'dkupp.dkupplung') ? ringbild(0) : ''),
    teile: [
      { id: 'kringe', name: 'Kolbenringe (4 Stück)', wenn: hat, d: (c, j) => (weg(j, 'dkupp.dkupplung') ? ringbild(1) : ''), need: ['dkupp.dkupplung'], min: 12, preis: 16, fit: 'code', lager: 1, hinweis: 'Vier dünne Ringe auf der Nabe. Zwischen ihnen drückt das Öl in die Kupplungen. Sie müssen sich leicht drehen, und ihre Spalte dürfen nicht übereinander liegen.' },
      { id: 'dkupplung', name: 'Doppelkupplung', wenn: hat, d: () => zahnkranz(126, 48, '#8b969b') + kreis(116, '#aab4b8') + kreis(110, '#3a4145') + lamellen(76, 106, 8) + kreis(70, '#aab4b8') + lamellen(44, 66, 6) + kreis(38, '#8b969b') + kreis(28, STAHL) + kreis(20, LOCH), need: ['dkupp.pwelle'], min: 25, preis: 690, fit: 'code', tool: 'getr', eingebaut: verlernt, hinweis: 'Außen Kupplung 1, innen Kupplung 2. Beide laufen im Öl. Zerlegen darf man das Paket nicht, es ist ab Werk auf Zehntelmillimeter eingestellt.' },
      { id: 'pwelle', name: 'Welle der Ölpumpe', wenn: hat, d: () => kreis(18, '#454f53') + kreis(11, STAHL) + rays(MX, MY, 8, () => '<path d="M0 -10v4" stroke="#59646a" stroke-width="1.600"/>') + kreis(4, LOCH, 1), need: ['dkupp.dring'], min: 8, preis: 46, fit: 'code', hinweis: 'Eine lange, dünne Welle mitten durch alle anderen hindurch. Sie bringt den Motor zur Ölpumpe am anderen Ende. Ohne sie gibt es keinen Druck, und ohne Druck keinen Gang.' },
      { id: 'dring', name: 'Sprengring der Doppelkupplung', wenn: hat, d: () => ring(MX, MY, 25, 5, '#23282b') + ring(MX, MY, 25, 3, GOLD) + box(MX - 5, MY - 30, 10, 10, 1, '#59646a'), need: ['dkupp.mitnehmer'], min: 8, preis: 12, fit: 'code', lager: 1, tool: 'seeger', norm: 1, hinweis: 'Es gibt ihn in zehn Dicken, immer ein Zehntel mehr. Er bestimmt, wie viel Luft die Kupplung hat.' },
      { id: 'mitnehmer', name: 'Mitnehmerscheibe', wenn: hat, d: () => zahnkranz(132, 60, '#9aa5aa') + kreis(118, '#aab4b8') + wieder(6, (i) => { const w = i * 1.047 + .3; return disc(z(MX + 84 * Math.cos(w)), z(MY + 84 * Math.sin(w)), 15, '#59646a'); }) + ring(MX, MY, 56, 2, '#6f7a80') + nabe(34) + kreis(16, LOCH, 1), need: ['dkupp.ddeckel'], min: 10, preis: 0, tool: 'abzieher', hinweis: 'Ihre Zähne greifen in den Korb der Doppelkupplung, ihre Nabe steckt im Schwungrad. Vor dem Herausziehen zeichnet man an, wie sie sitzt.' },
      { id: 'ddeckel', name: 'Abschlussdeckel', wenn: hat, d: () => kreis(142, GUMMI) + kreis(136, '#b4bec2') + ring(MX, MY, 112, 2, '#7c878b') + ring(MX, MY, 74, 2, '#7c878b') + L(`M${MX - 96} ${MY - 40}A104 104 0 0 1 ${MX - 30} ${MY - 100}`, '#fff', 4, .5) + kreis(44, GUMMI) + nabe(30) + kreis(14, LOCH, 1), need: ['kupplung.getriebe'], min: 15, preis: 24, fit: 'code', lager: 1, tool: 'hebel', hinweis: 'Ein Blech mit Gummi am Rand und einer Dichtlippe in der Mitte. Beim Herausziehen verbiegt es sich. Dahinter läuft die Kupplung im Öl.' },
    ],
  };
  // ---------- Das Getriebe liegend und offen ----------
  /* Von links kommen zwei Antriebswellen, die eine steckt in der anderen. Darunter liegt die Abtriebswelle mit den Gängen 1 bis 4, darüber die mit 5, 6 und R.
     Jedes Stück steht wie in getriebe.js als [Art, x, Breite, Halbmesser, Schräge oder Bohrung, Klauen] in der Tabelle. Räder, die ineinandergreifen, stehen an derselben Stelle x */
  const EIN = 176, AB1 = 250, AB2 = 110, RUECK = 147, DIFF = 313, { lauf, rad, keil, lager, stueck } = G;
  const WELLEN = {
    ein1: [['welle', 50, 264, 7.5], ['keil', 14, 40, 7.5], ['rad', 205, 15, 17], ['rad', 248, 15, 33], ['rad', 288, 15, 40]],
    ein2: [['welle', 76, 112, 13], ['keil', 44, 34, 13], ['rad', 122, 15, 38], ['rad', 165, 15, 27]],
    ab1: [['welle', 88, 226, 10], ['rad', 98, 17, 19, -3], ['rad', 122, 15, 36, -3, 'r'], ['syn', 141, 22, 38, 0], ['rad', 166, 14, 47, -3, 'l'], ['rad', 205, 15, 57, -3, 'r'], ['syn', 224, 22, 42, 0], ['rad', 249, 14, 41, -3, 'l'], ['lager', 307, 13, 24, 10]],
    ab2: [['welle', 88, 226, 9], ['rad', 98, 17, 17, -3], ['rad', 122, 15, 28, -3, 'r'], ['syn', 141, 22, 34, 0], ['rad', 166, 14, 42, 0, 'l'], ['syn', 266, 18, 28, 0], ['rad', 288, 15, 26, -3, 'l'], ['lager', 307, 13, 22, 9]],
    rueck: [['welle', 154, 78, 5], ['rad', 166, 14, 13, 0], ['rad', 205, 15, 14, 0]],
  };
  const welle = (id, y) => WELLEN[id].map((e) => stueck(e, [1, 0, y])).join('');
  /** Schaltgabel zwischen zwei kleinen Kolben: Öl drückt sie nach links oder rechts */
  const gabelbild = (x, y, r, v) => { const f = y + v * (r + 9); return lauf(x - 34, f, 68, 3.5) + [-40, 28].map((d) => box(x + d, f - 8, 12, 16, 3, '#59646a')).join('') + P(`M${x - 8} ${z(f + 7 * v)}h16l-3 ${z(-12 * v)}V${z(y + r * .2 * v)}q6 ${z(-r * .5 * v)} 1 ${z(-r * .85 * v)}h-10q-8 ${z(r * .35 * v)} -2 ${z(r * .75 * v)}V${z(f - 5 * v)}z`, '#b9884a'); };
  const huelle = () => P('M94 54H312L326 68V296L312 310H216V350Q210 362 198 362H94Z') + L('M112 64H304', '#fff', 2, .4) + [76, 92, 280, 296].map((y) => L(`M110 ${y}H310`, O, 1.2, .3)).join('') + disc(134, 316, 32, '#aab4b8') + ring(134, 316, 21, 2, '#7c878b') + `<g opacity=".55">${G.tx(208, 192, 'DSG 6-GANG', 32, '#59656a')}</g>`;
  const HSCHRAUBEN = [[106, 66], [172, 64], [240, 64], [306, 72], [314, 180], [306, 298], [204, 350], [106, 350]];
  szene(S.schalt, { wenn: 1, bg: () => G.bank() + P('M14 34L86 58V352L14 378Z', '#454f53') + P('M8 28H24L92 52V72L24 50H8Z') + P('M8 384H24L92 358V336L24 362H8Z') + P('M80 52h14v306h-14z') + [[AB2, 22], [EIN, 26], [AB1, 24], [DIFF, 22]].map(([y, r]) => box(77, y - r, 19, 2 * r, 3, '#6f7a80')).join(''),
    ordnung: (l) => nach(l, ['dlager', 'diff', 'awelle2', 'awelle', 'ewelle', 'ewelle2', 'wlager', 'rueck', 'gabel', 'gehaeuse']) });
  ohne('schalt', 'schaltw', 'gang5', 'deckel');
  anders('schalt', 'dlager', { d: (c, j) => lager(80, DIFF, 14, 26, 12) + (weg(j, 'schalt.diff') ? lager(116, 344, 14, 26, 12) : lager(158, DIFF, 14, 26, 12)) });
  anders('schalt', 'diff', { d: () => lauf(62, DIFF, 36, 12) + keil(62, DIFF, 14, 11) + lauf(149, DIFF, 26, 12) + lauf(115, DIFF, 36, 24, 'url(#gDunk)', 5) + rad(98, DIFF, 17, 44, 3), need: ['schalt.awelle', 'schalt.awelle2'], preis: 460, tun: { wenn: (c) => c.id === 'golf2' }, hinweis: 'Es bekommt seine Kraft von beiden Abtriebswellen, je nachdem, welcher Gang gerade drin ist.' });
  anders('schalt', 'awelle', { nenn: 'Abtriebswelle 1 (1. bis 4. Gang)', d: () => welle('ab1', AB1), need: ['schalt.ewelle2'], preis: 390 });
  anders('schalt', 'ewelle', { nenn: 'Antriebswelle 1 (innen: 1., 3., 5. Gang)', d: () => welle('ein1', EIN), need: ['schalt.gabel', 'schalt.rueck'], preis: 310, hinweis: 'Sie steckt in der hohlen Welle und kommt vorn aus ihr heraus. Kupplung 1 treibt sie an.' });
  anders('schalt', 'rueck', { nenn: 'Rücklaufwelle', d: () => welle('rueck', RUECK), bolts: [[158, RUECK]], preis: 84 });
  anders('schalt', 'gabel', { nenn: 'Schaltgabeln (4 Stück)', d: () => gabelbild(152, AB1, 38, 1) + gabelbild(235, AB1, 42, 1) + gabelbild(152, AB2, 34, -1) + gabelbild(275, AB2, 28, -1), need: ['schalt.gehaeuse'], bolts: undefined, nm: undefined, preis: 146, hinweis: 'Jede sitzt zwischen zwei kleinen Kolben, die das Öl bewegt. Einen Hebel nach außen gibt es nicht.' });
  anders('schalt', 'gehaeuse', { nenn: 'Getriebegehäuse', d: huelle, need: ['kupplung.getriebe', 'dkupp.dkupplung', 'kupplung.mecha'], bolts: HSCHRAUBEN, preis: 420, nass: 'getr', hinweis: 'Zuerst müssen die Doppelkupplung und die Mechatronik heraus, denn beide greifen durch das Gehäuse hindurch.' });
  dazu('schalt',
    { id: 'ewelle2', name: 'Antriebswelle 2 (hohl: 2., 4., 6. Gang)', d: () => welle('ein2', EIN), need: ['schalt.ewelle'], min: 15, preis: 290, fit: 'code', hinweis: 'Eine Welle wie ein Rohr. Kupplung 2 treibt sie an. Vom Rad für den Vierten wird auch der Sechste angetrieben.' },
    { id: 'awelle2', name: 'Abtriebswelle 2 (5., 6. und Rückwärtsgang)', d: () => welle('ab2', AB2), need: ['schalt.ewelle2'], min: 15, preis: 340, fit: 'code' },
    { id: 'wlager', name: 'Lager der Antriebswellen', d: (c, j) => (weg(j, 'schalt.ewelle') ? lager(238, 344, 14, 24, 13) + lager(284, 344, 14, 24, 8) : lager(98, EIN, 14, 24, 13) + lager(306, EIN, 14, 24, 8)), need: ['schalt.ewelle'], min: 25, preis: 118, fit: 'mm', tool: 'abzieher', toolrein: 'platte', hinweis: 'Je eines an beiden Enden. Sie tragen beide Wellen zugleich.' });

  // ---------- Schilder für alles, was festsitzt, Aufbau wie in fest.js ----------
  const flach = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, rund = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const FEST = {
    dkupp: [
      ['Werkbank', 'Das Getriebe steht hier aufrecht, mit der Glocke nach oben. So rinnt kein Öl heraus, und das Paket lässt sich gerade herausheben.', flach(0, 376, 360, 24)],
      ['Getriebeglocke', 'In ihr laufen die beiden Kupplungen im Öl. An ihrem Rand ist am Auto der Motor angeflanscht.', rund(MX, MY, 172), { voll: 1 }],
      ['Nabe von der Seite', 'Dasselbe Stück wie in der Mitte der Glocke, nur von der Seite gezeichnet, damit man die vier Nuten für die Ringe sieht.', flach(KR[0] - 4, KR[1] - 4, 78, 82), { wenn: (c, j) => weg(j, 'dkupp.dkupplung') }],
    ],
    kupplung: [
      ['Außen am Getriebe', 'Diese Teile sitzen am Gehäuse. Weil das Getriebe draußen liegt, sind sie hier einzeln gezeichnet.', flach(231, 10, 124, 248), { wenn: (c, j) => hat(c) && !drin(j) }],
      ['Raum der Mechatronik', 'Hier liegt am Auto die Mechatronik im Öl. Die vier runden Kolben bewegen die Schaltgabeln, durch die Bohrungen in der Mitte kommt der Öldruck.', flach(170, 126, 116, 102), { wenn: (c, j) => hat(c) && drin(j) && weg(j, 'kupplung.mecha'), vor: 'mecha', voll: 1 }],
    ],
  };

  return { hat, FEST, verlernt, drin, weg, M, KR, ORT, wieder, z, gehaeuse, hohl, deckelbild, mechabild, ventil, geberbild, kuehlerbild, filterbild, glocke, lamellen, nabe, kreis, zahnkranz, ringbild, EIN, AB1, AB2, RUECK };
})();
