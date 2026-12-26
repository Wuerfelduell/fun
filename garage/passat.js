/* VW Passat B6 2.0 TDI, was nur dieses Auto hat: eine Ölpumpe am Ende der Ausgleichswellen, angetrieben von einem kurzen Stück Sechskantstahl, und ein Lenkradschloss mit Motor.
   Hier stehen Teile, Messwerte, Prüfungen und Fehler, die Spiele in passatspiele.js.
   Gefragt wird nach der Bauart: sechs(c) = Ölpumpe mit Sechskantwelle (pumpe: 'sechskant' in motorblock.js), schloss(c) = Lenkradschloss mit Motor (Feld elv am Auto), nase(c) = Spannrolle vom Zahnriemen mit einer Nase, die in ein Loch der Rückwand gehört (Feld nase am Zahnriemen in triebe.js).
   Das Feld pa am Fehler füttert Messungen und Spiele, siehe werte(). */
window.Passat = (() => {
  const { box, disc, P, L } = Zeichne, ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = '#8b969b', NACHT = '#2b3236', KANTE = '#59646a';
  const sechs = (c) => Motorbau.B(c).pumpe === 'sechskant', schloss = (c) => !!c.elv, nase = (c) => !!((Triebe.MOTOR[c.id] || {}).zahn || {}).nase, vor = (sid, id, ...t) => SCENES[sid].teile.splice(SCENES[sid].teile.findIndex((q) => q.id === id), 0, ...t);
  const krank = (j, fehler, ...heil) => !!j && !!Spiel.leidet(j, fehler) && !heil.some((k) => j.done.includes(k)), tipp = (x, y, b, h) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="#000" fill-opacity="0"/>`;

  /* Messwerte. Was am Fehler nicht im Feld pa steht, ist gesund.
       welle   1 = die Ecken der Sechskantwelle sind rund         nabe   1 = auch die Nabe in der Ausgleichswelle ist rund
       riegel  0 = der Motor im Lenkradschloss dreht nicht        a, b   0 = dieser Endschalter im Schloss schaltet nicht um */
  const GESUND = { welle: 0, nabe: 0, riegel: 1, a: 1, b: 1 };
  const werte = (j) => Object.assign({}, GESUND, ...Spiel.offene(j).map((v) => (FEHLER[v.fehler] || {}).pa || {}));
  const misst = (pid) => (c, v) => PROBEN[pid].befund(PROBEN[pid].mess(v.ganz || v), c);

  // ---------- Ölpumpe: Zahnräder, Ausgleichswellen, Sechskant, Pumpe, eines hinter dem anderen ----------
  /** Zahnrad von der Seite */
  const zahnseite = (x, y, h, f) => box(x, y, 14, h, 2, f, Array.from({ length: Math.round(h / 4) - 1 }, (_, i) => L(`M${x + 1} ${y + 4 + i * 4}h12`, KANTE, 1.2)).join(''));
  /** Gehäuse der Ausgleichswellen von unten: links ihre Räder, in den Fenstern die Gewichte, rechts die Nabe für den Sechskant */
  const modulbild = () => zahnseite(103, 224, 26, GUSS) + zahnseite(103, 250, 24, STAHL) + zahnseite(103, 274, 24, STAHL) + box(119, 250, 92, 52, 6, ALU) + [256, 280].map((y) => box(130, y, 62, 16, 4, NACHT) + box(133, y + 2, 56, 12, 4, STAHL) + L(`M137 ${y + 11}H185`, KANTE, 2.4)).join('') + box(203, 277, 14, 18, 3, GUSS);
  const sechskantbild = (c, j) => { const rund = krank(j, 'sechskantrund nabeweit', 'oel.sechskant'); return box(212, 281, 36, 10, rund ? 4 : 1, STAHL) + L('M214 284.500H246M214 287.500H246', rund ? '#c9d1d4' : KANTE, 1) + tipp(206, 266, 50, 38); };
  /** Welche Länge drinsteckt, sieht man erst am alten Stück. Die Grenze beim Baujahr ist angenommen. */
  const LAENGE = ['77 mm', '100 mm'], lang = (c, j) => (j.jahr >= 2007 ? 1 : 0);
  vor('oel', 'pumpe',
    { id: 'ausgleich', name: 'Ausgleichswellen mit Gehäuse', wenn: sechs, d: modulbild, need: ['oel.sechskant'], bolts: [[125, 256], [204, 256], [125, 296], [196, 296]], nm: 20, winkel: [90], kreuz: 1, min: 70, preis: 398, fit: 'code', toolrein: 'winkel', bringt: ['oel.sechskant'],
      hinweis: 'Zwei Wellen mit schweren Hälften. Sie drehen doppelt so schnell wie die Kurbelwelle, gegeneinander, und heben ihr Rütteln auf. Das Ende der einen treibt über den Sechskant die Ölpumpe an. Bei einem neuen Gehäuse liegt eine neue Sechskantwelle gleich dabei.' },
    { id: 'sechskant', name: 'Sechskantwelle der Ölpumpe', wenn: sechs, d: sechskantbild, need: ['oel.pumpe'], min: 5, preis: 24, art: 'Länge', sorte: LAENGE, wahl: lang, zeigt: (c, j) => `Die alte Welle misst ${LAENGE[lang(c, j)]}`,
      hinweis: 'Ein Stück Sechskantstahl. Vorn steckt es in der Ausgleichswelle, hinten in der Pumpe, und sonst hält es nichts.' });

  // ---------- Lenkradschloss mit Motor ----------
  function schlossbild() {
    const x = Achsen.LR[0] + 24, y = Achsen.LR[1] + 38;
    return L(`M${x + 50} ${y + 17}h12q9 0 9 9v22`, '#1f2426', 5) + box(x, y, 46, 35, 5, NACHT) + box(x + 5, y + 5, 25, 25, 4, '#46525a') + L(`M${x + 12} ${y + 17}v-4a5.500 5.500 0 0 1 11 0v4`, '#d9dedb', 2.600) + box(x + 9.500, y + 16, 16, 10, 2, '#d9dedb') + [[37, 8], [37, 27]].map(([a, b]) => disc(x + a, y + b, 3.600, STAHL)).join('') + box(x + 43, y + 9, 10, 17, 3, '#3f7f86');
  }
  vor('lenkung', 'lenkrad', { id: 'elv', name: 'Elektrisches Lenkradschloss', wenn: schloss, d: schlossbild, need: ['lenkung.lenkrad', 'airbag.feder', 'lenkung.gelenk'], min: 70, preis: 286, fit: 'fin', eingebaut: (j, neu) => { if (neu) j.done = j.done.filter((k) => k !== 'c:lenkung.elv'); }, // ein neues kennt das Auto noch nicht
    hinweis: 'Ein Kästchen mit Motor, Riegel und zwei winzigen Schaltern. Seine Schrauben haben keinen Kopf mehr: Der reißt beim Festziehen ab, damit kein Dieb es losschrauben kann. Zum Tauschen kommt die ganze Lenksäule heraus.',
    tun: { id: 'schlosslernen', label: 'Lenkradschloss anlernen', min: 20, tool: 'obd2', muss: 'schlosslernen', immer: 1, danach: 'Schlüssel, Lenkradschloss und Motorsteuergerät kennen einander.' } });

  // ---------- Prüfungen ----------
  Object.assign(PROBEN, {
    sechsblick: { name: 'Sechskantwelle und Nabe unter die Lampe halten', min: 6, nur: sechs, need: ['oel.sechskant'], altteil: 1, mess: werte, spiel: 'sechsblick', soll: 'Sechs scharfe Ecken an der Welle und sechs in der Nabe, in der sie steckt. Sind sie rund, dreht sich die eine, und die andere bleibt stehen.',
      befund: (d) => (d.nabe ? 'Rund sind beide: die Ecken der Welle und die in der Nabe der Ausgleichswelle.' : d.welle ? 'Die Welle ist an einem Ende rund wie ein Bleistift. In der Nabe sind alle sechs Ecken scharf.' : 'Alle Ecken sind scharf, an der Welle und in der Nabe.') },
    schlosshorch: { name: 'Schlüssel hineindrücken und am Lenkrad rütteln', min: 3, nur: schloss, mess: werte, spiel: 'schlossruettel', soll: 'Bevor irgendetwas anderes passiert, zieht ein kleiner Motor den Riegel aus der Lenksäule. Es surrt, es klackt, das Lenkrad ist frei, und erst dann geht der Tacho an.',
      befund: (d) => (!d.riegel ? 'Kein Surren, kein Klack. Das Lenkrad bleibt gesperrt, und der Tacho bleibt finster.' : d.a && d.b ? 'Es surrt, es klackt, das Lenkrad ist frei, und der Tacho leuchtet.' : 'Es surrt, es klackt, und das Lenkrad ist frei. Der Tacho bleibt trotzdem finster.') },
    endschalter: { name: 'Endschalter im Lenkradschloss mitlesen', min: 6, tool: 'obd2', nur: schloss, mess: werte, spiel: 'endschalter', soll: 'Im Schloss melden zwei winzige Schalter, wo der Riegel steht. Zieht der Motor ihn zurück, springen beide um, A zuerst und B gleich danach. Erst dann gibt das Auto den Start frei.',
      befund: (d) => (!d.riegel ? 'Der Motor bekommt Strom und dreht nicht. Schalter A und B rühren sich nicht.' : d.a && d.b ? 'Schalter A springt um, gleich danach Schalter B. Das Schloss meldet „offen“.' : `Schalter ${d.a ? 'A' : 'B'} springt um. Schalter ${d.a ? 'B' : 'A'} bleibt stehen, obwohl der Riegel draußen ist.`) },
  });
  KLAGEN.oeldruck.proben.push('sechsblick'); KLAGEN.startetnicht.proben.push('schlosshorch', 'endschalter');

  // ---------- Fehler ----------
  /** Ein Fehler samt den Prüfungen, die seinetwegen etwas anderes anzeigen */
  const pa = (f) => {
    const wer = { ...GESUND, ...f.pa }, b = {}; ['sechsblick', 'schlosshorch', 'endschalter'].forEach((pid) => { if (PROBEN[pid].befund(wer) !== PROBEN[pid].befund(GESUND)) b[pid] = misst(pid); });
    return { ...f, b: { ...b, ...f.b } };
  };
  const NULL = { obd: 'P0524: Öldruck zu niedrig.', oeldruck: 'Der Motor läuft, und der Zeiger bleibt auf null, kalt wie warm. Nach drei Sekunden stellst du ab.', probefahrt: 'Er springt an, und die rote Lampe geht nicht aus. Oben fängt es zu tickern an. Du stellst sofort wieder ab.' };
  const PUMPE = 'Von Hand dreht sie sich leicht und schmatzt vor Öl. Ihr fehlt nichts.', STUMM = { startspannung: 'Bleibt bei 12,6 V. Es dreht sich gar nichts.', kl50: '0 V. Der Startbefehl kommt gar nicht erst an.' };
  Object.assign(FEHLER, {
    sechskantrund: pa({ c: 'oeldruck', lvl: 4, std: 3.6, nur: sechs, key: 'sechsblick', name: 'Sechskantwelle der Ölpumpe rund', pa: { welle: 1 }, sagt: ['Auf der Autobahn ist die rote Öllampe angegangen. Ich hab sofort abgestellt und mich abschleppen lassen.', 'Öl ist genug drin! Trotzdem schreit er mich seit gestern mit der roten Kanne an, kalt genauso wie warm.'], b: NULL,
      t: { 'oel.wanne': 'Sauber, und das Ansaugsieb ist frei.', 'oel.pumpe': PUMPE, 'oel.sechskant': 'Auf einer Seite sind alle sechs Ecken weg. Sie ist dort rund wie ein Bleistift.', 'oel.ausgleich': 'Beide Wellen laufen leicht, und in der Nabe stehen sechs scharfe Ecken.', 'oel.schalter': 'Er schaltet, wie er soll. Er hat die Wahrheit gesagt.' }, fix: [['oel.sechskant']], half: ['oel.pumpe'], halfText: 'Neue Pumpe, dieselbe rote Lampe. Auch die neue steht still, weil sie niemand antreibt.',
      warum: 'Null bar, kalt genauso wie warm: Das ist kein Verschleiß, da steht die Pumpe. Bei diesem Motor sitzt sie am Ende der Ausgleichswellen, und dazwischen steckt nur ein Stück Sechskantstahl, kaum länger als ein Finger. Jede Zündung klopft daran, und irgendwann sind die Ecken rund. Dann dreht sich die Welle in ihrer Nabe, und die Pumpe bekommt davon nichts mit. Geschadet hat es hier noch nichts, weil sofort abgestellt wurde. Eine Minute weiter, und Turbo und Lager wären hin gewesen. Rote Öllampe heißt: Motor aus, sofort, auch auf der Autobahn.' }),
    nabeweit: pa({ c: 'oeldruck', lvl: 5, std: 5, nur: sechs, key: 'sechsblick', name: 'Nabe der Ausgleichswelle ausgeschlagen', pa: { welle: 1, nabe: 1 }, sagt: ['Vor einem Jahr hat wer das Wellchen an der Ölpumpe getauscht. Seit heute leuchtet die rote Lampe wieder.', 'Mein Schwager hat das repariert, mit einem Teil aus dem Internet. Zwölftausend Kilometer hat es gehalten.'], b: NULL,
      t: { 'oel.wanne': 'Sauber, und das Ansaugsieb ist frei.', 'oel.pumpe': PUMPE, 'oel.sechskant': 'Die Welle ist fast neu, und ihre Ecken sind schon wieder rund.', 'oel.ausgleich': 'In der Nabe sind die Ecken ausgeschlagen. Eine neue Welle wackelt darin.', 'oel.schalter': 'Er schaltet, wie er soll. Er hat die Wahrheit gesagt.' }, fix: [['oel.ausgleich', 'oel.sechskant']], half: ['oel.sechskant'], halfText: 'Der Druck ist wieder da. Ein paar Monate später steht er mit derselben roten Lampe vor der Tür: Die weite Nabe hat auch diese Welle rund geklopft.',
      warum: 'Geht ein neues Teil nach einem Jahr wieder kaputt, war es nicht die Ursache. Ecken tragen nur, wenn sie satt anliegen. Hier war die Nabe in der Ausgleichswelle schon ausgeschlagen, der Sechskant hatte Luft, und jede Zündung hat ihn ein Stück runder geklopft. Von außen sieht man das nicht, man muss mit der Lampe in das Loch schauen. Die Nabe gibt es nicht einzeln, darum kommt das ganze Gehäuse mit beiden Wellen neu, und der Sechskant liegt gleich dabei. 2009 hat VW wegen verformter Naben 27.300 Autos zurückgerufen. Wer nur tauscht, was rund ist, und nicht fragt, warum, tauscht es zweimal.' }),
    spannernase: { c: 'steuerzeit', lvl: 4, std: 3.6, nur: nase, key: 'riemenspannung', name: 'Spannrolle beim Einbau nicht eingehängt', sagt: ['Zahnriemen neu, Rolle neu, Wasserpumpe neu. Und nach 8.000 Kilometern rattert es genau dort!', 'Der Riemen ist vom Sommer. Aber die Werkstatt von damals hat inzwischen zugesperrt.'],
      b: { probefahrt: 'Im Leerlauf rattert es hinter dem Zahnriemendeckel.', riemenspannung: 'Der Zeiger wandert hin und her, und die ganze Rolle wackelt mit.' }, t: { 'zahn.zspanner': 'Ihre Haltenase ist verbogen. Sie hat neben dem Loch eine Kerbe in die Rückwand geschlagen, drinnen ist sie nie gesteckt.', 'zahn.zriemen': 'Erst ein paar Monate alt, aber eine Kante franst schon aus.' },
      fix: [['zahn.zspanner', 'zahn.zriemen']], half: ['zahn.zspanner'], halfText: 'Die neue Rolle sitzt, und es ist still. Im Herbst reißt der angefranste Riemen auf der Autobahn.',
      warum: 'Hinten an der Spannrolle steht eine kleine Nase heraus. Sie gehört in ein Loch in der Rückwand und hält die Rolle fest, damit sie sich nicht mitdreht. Sehen kann man das Loch beim Einbau kaum, man muss es ertasten. Steckt die Nase daneben, lässt sich die Mutter trotzdem festziehen, und die Rolle steht ein wenig schief. Dann läuft der Riemen auf einer Kante und schabt sich auf. Bei diesem Motor geht ein neuer Zahnriemen deswegen am häufigsten zu früh kaputt. Was nach ein paar Monaten hin ist, war selten schlecht gebaut. Meistens war es schlecht eingebaut.' },
    elvsteckt: pa({ c: 'startetnicht', lvl: 3, std: 2.6, nur: schloss, key: 'schlosshorch', name: 'Motor im Lenkradschloss steckt', pa: { riegel: 0 }, sagt: ['Schlüssel hineingedrückt, und nichts passiert. Das Lenkrad rührt sich auch nicht.', 'Zuerst hat er nur in der Früh gesponnen. Hab ich unten gegen die Lenksäule geklopft, ist er gegangen. Heute hilft klopfen auch nicht mehr.'], b: STUMM,
      t: { 'lenkung.elv': 'Der kleine Motor ist fest. Nach einem Klaps macht er eine halbe Umdrehung und bleibt wieder stehen.', 'kupplung.anlasser': 'An der Batterie dreht er kräftig. Er hat nur nie einen Befehl bekommen.', 'strom.batterie': 'Voll und gesund.' }, fix: [['lenkung.elv', 'c:lenkung.elv']], half: ['lenkung.elv'], halfText: 'Das neue Schloss surrt und klackt, und das Lenkrad geht auf. Starten darf er nicht: Die Wegfahrsperre kennt es noch nicht.',
      warum: 'Dieses Auto hat kein Zündschloss zum Drehen. Der Schlüssel ist ein Kästchen, das man in einen Schlitz drückt. Das Lenkrad sperrt darum ein kleiner Motor auf, und erst wenn es frei ist, schaltet sich der Rest vom Auto ein. Hier war der Motor am Ende, und das Klopfen hat ihn eine Weile wachgehalten. Kein Surren, kein Klack, Lenkrad fest: Drei Sekunden horchen, und Batterie und Anlasser waren freigesprochen. Das neue Schloss muss man anlernen. Es ist Teil der Wegfahrsperre, sonst könnte jeder Dieb ein eigenes mitbringen.' }),
    elvstumm: pa({ c: 'startetnicht', lvl: 4, std: 2.8, nur: schloss, key: 'endschalter', name: 'Endschalter im Lenkradschloss meldet nichts', pa: { b: 0 }, sagt: ['Neue Batterie, neuer Anlasser, 700 Euro. Und er startet noch immer nur jedes fünfte Mal.', 'Das Lenkrad geht auf, das höre ich ja. Nur der Rest vom Auto glaubt es nicht.'], b: STUMM,
      t: { 'lenkung.elv': 'Der Riegel gleitet. An einem der zwei winzigen Schalter ist die Feder gebrochen.', 'kupplung.anlasser': 'Fast neu und gesund.', 'strom.batterie': 'Fast neu und voll.' }, fix: [['lenkung.elv', 'c:lenkung.elv']], half: ['kupplung.anlasser'], halfText: 'Auch dieser Anlasser wartet auf einen Befehl, der nicht kommt. Das Lenkrad geht auf, der Tacho bleibt finster.',
      warum: 'Das Schloss hat getan, was es soll: gesurrt, geklackt, Lenkrad frei. Der Computer verlässt sich aber nicht aufs Geräusch. Zwei winzige Schalter müssen ihm melden, dass der Riegel wirklich draußen ist, denn ein Lenkrad, das bei 130 einrastet, wäre das Ende. Schalter A ist umgesprungen, Schalter B nicht. Also keine Freigabe, keine Zündung, und an der Klemme 50 kam nie etwas an. Darum misst man dort, bevor man einen Anlasser kauft: Kommt kein Befehl, sucht man bei dem, der ihn geben soll.' }),
  });
  return { sechs, schloss, nase, werte, GESUND, LAENGE, lang };
})();
