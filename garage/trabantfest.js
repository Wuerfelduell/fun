/* Was am Trabant bleibt, wenn man schraubt: Schilder für alles, was in seinen Bildern festsitzt.
   Seine Baugruppen sind neu gezeichnet, darum gilt für sie nur diese Tafel. Wo ein Bild dem der übrigen Autos gleicht, holt „wie“ Fläche und Text aus fest.js, die Datei lädt also danach.
   Aufbau wie dort: Trabant.FEST.baugruppe = [Name, Text, Fläche, { wenn, vor, strich, voll }] */
(() => {
  const A = Achsen, T = Trabant, wort = (x) => (typeof x === 'function' ? x(CARS.trabant) : x);
  const k = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const weg = (key) => (c, j) => !!(j && j.raus && j.raus.includes(key)), drin = (key) => (c, j) => !weg(key)(c, j);
  /** Ein Schild aus der allgemeinen Tafel, bei Bedarf mit eigenem Namen und Text */
  const wie = (sid, name, neu = {}) => { const [n, t, d, w] = Fest.FEST[sid].find((e) => wort(e[0]) === name); return [neu.nenn || n, neu.text || t, d, w]; };
  const umriss = (l, h) => `M${l.map(([x, y]) => A.s([x, y, h])).join('L')}Z`, linie = (a, b) => `M${A.s(a)}L${A.s(b)}`;

  // ---------- Texte, die in mehreren Bildern vorkommen ----------
  const WAND = ['Seitenwand vom Motorraum', 'Unter der Haut aus Duroplast steckt ein Gerippe aus Stahlblech. Das Gerippe kann rosten, die Haut nicht.'];
  const RADHAUS = 'Die Innenseite vom Kotflügel. Außen ist er aus Duroplast, das Blech dahinter ist aus Stahl und rostet wie bei jedem anderen Auto.';
  const HILFSRAHMEN = ['Hilfsrahmen', 'An ihm hängen Motor, Getriebe und die unteren Querlenker. Sechs Schrauben halten ihn an der Karosserie. Ausgebaut wird er bei der Lenkung.'];
  const KASTEN = 'Ein Blechkasten um beide Zylinder. Der Lüfter bläst ihn voll, und die Luft muss an allen Rippen vorbei. Zerlegt wird er bei „Lüfter & Riemen“.';
  const GEHAEUSE = 'Beim Zweitakter ist es zugleich die Pumpe. Geht der Kolben hinauf, saugt es Gemisch an. Geht er hinunter, drückt es dieses Gemisch in den Zylinder. Darum muss es luftdicht sein.';
  const TANK = 'Er sitzt höher als der Vergaser. Das Benzin rinnt von selbst hinunter, eine Pumpe gibt es nicht.';
  const TROMMEL = 'Innen drücken zwei Zylinder die beiden Backen auseinander. Zerlegt wird sie bei „Rad & Bremse“.';

  const [FX, FY] = T.FAN, [KW, KH] = T.KURBEL, [UX, UY] = T.UB;
  T.FEST = {
    // ---------- Räder und Achsen ----------
    rad: [
      ['Radhaus', RADHAUS, 'M-5 40H365V120Q300 70 180 70T-5 130Z'],
      ['Schwenklager', 'Es verbindet die Bremse mit Feder und Querlenker. Ausgebaut wird es bei der Vorderachse.', 'M-6 172L60 190V214L-6 204Z'],
      ['Ankerblech', 'Eine Platte aus Stahlblech, die sich nicht mitdreht. An ihr hängt alles, was in der Trommel arbeitet.', o(180, 212, 130)],
      ['Zapfen der Gelenkwelle', 'Er kommt durch das Radlager nach außen und dreht die Trommel. Seine Mutter bekommt 160 bis 200 Newtonmeter.', o(180, 212, 26)],
    ],
    fahrwerk: [
      wie('fahrwerk', 'Radhaus', { text: RADHAUS }), wie('fahrwerk', 'Vorderwagen', { text: 'Das Gerippe aus Stahlblech, hier aufgeschnitten gezeichnet. Die äußere Haut darüber ist aus Duroplast.' }), wie('fahrwerk', 'Längsträger'),
      wie('fahrwerk', 'Federbeindom', { nenn: 'Halter vom Stoßdämpfer', text: 'Hier oben hängt nur der Stoßdämpfer. Das Gewicht vom Auto trägt die Blattfeder.' }),
      wie('fahrwerk', 'Getriebe', { text: 'Es sitzt neben dem Motor. Aus ihm kommen die beiden Gelenkwellen.' }), [HILFSRAHMEN[0], HILFSRAHMEN[1], umriss([[40, 17], [84, 17], [84, -20], [40, -20], [37, -14], [37, 12]], -8)],
      wie('fahrwerk', 'Lenkgetriebe'), wie('fahrwerk', 'Spurstange'), wie('fahrwerk', 'Vorderrad'),
      wie('fahrwerk', 'Bremsscheibe', { nenn: 'Trommelbremse', text: TROMMEL }), wie('fahrwerk', 'Achsschenkel', { nenn: 'Radträger', text: 'In ihm steckt das Radlager. Beim Lenken schwenkt er mit dem Schwenklager um dessen Bolzen.' }),
    ],
    lenkung: [
      ...['Armaturenbrett', 'Rundinstrument', 'Ablage', 'Lenksäule', 'Spritzwand', 'Vorderrad', 'Rechtes Vorderrad'].map((n) => wie('lenkung', n)),
      wie('lenkung', 'Achsschenkel', { nenn: 'Radträger' }), wie('lenkung', 'Spurstangenkopf'),
      ['Schalthebel', 'Er kommt aus dem Armaturenbrett. Man zieht, schiebt und dreht ihn wie den Griff von einem Spazierstock. Ein langes Rohr bringt die Bewegung zum Getriebe.', 'M184 116H226Q238 116 238 128V150', { strich: 24 }],
    ],
    hachse: [
      wie('hachse', 'Radhaus hinten'), wie('hachse', 'Kofferraumboden'), wie('hachse', 'Längsträger hinten'), wie('hachse', 'Bremse hinten'),
      ['Querträger', 'Ein Rohr quer unter dem Boden. An seinen Böcken hängen die beiden Dreieckslenker in Gummilagern.', linie([14, 34, 5], [94, 34, 5]), { strich: 26 }],
      ['Halter der Blattfeder', 'Hier ist die Feder in ihrer Mitte festgeschraubt, links und rechts liegt sie nur auf.', (([x, y]) => k(x - 24, y - 26, 48, 22))(A.p([62, -6, 17]))],
    ],

    // ---------- Motor ----------
    motor: [
      [...WAND, 'M-6 -6H72Q84 70 74 150Q66 240 78 406H-6ZM366 -6H338Q326 90 334 180Q338 280 326 406H366Z'],
      ['Getriebe', 'Motor und Getriebe sitzen quer nebeneinander. Zerlegt wird es bei „Getriebe & Kupplung“.', k(240, 250, 86, 100), { wenn: drin('heben.motor') }],
      ['Schaltrohr', 'Von hier geht es nach hinten zum Schalthebel am Armaturenbrett.', 'M306 246V206', { strich: 20, wenn: drin('heben.motor') }],
      ['Kurbelgehäuse', GEHAEUSE, k(82, 240, 158, 92), { wenn: drin('heben.motor') }],
      ['Ansaugstutzen', 'Hier geht das Gemisch ins Kurbelgehäuse, nicht in den Kopf. Ventile hat der Motor keine, zwei Drehschieber auf der Kurbelwelle öffnen den Weg.', k(137, 188, 26, 54), { wenn: drin('heben.motor') }],
      ['Kühlluftgehäuse', KASTEN, 'M84 224Q84 210 98 210H224Q240 210 240 226V318H84Z', { wenn: (c, j) => drin('heben.motor')(c, j) && drin('geblaese.kasten')(c, j) }],
      ['Zylinderköpfe', 'Zwei einzelne Köpfe aus Aluminium. Darin steckt nur je eine Zündkerze. Ausgebaut werden sie bei „Zylinder & Kolben“.', k(92, 224, 68, 84) + k(160, 224, 68, 84), { wenn: (c, j) => drin('heben.motor')(c, j) && weg('geblaese.kasten')(c, j) && drin('kopf.kopf')(c, j) }],
      ['Lüfter', 'Er sitzt vorn am Motor und saugt sich seine Luft durch den Kühlergrill. Ausgebaut wird er bei „Lüfter & Riemen“.', k(58, 214, 27, 106), { wenn: (c, j) => drin('heben.motor')(c, j) && drin('geblaese.rad')(c, j) }],
      ['Lichtmaschine', 'Der Keilriemen dreht sie mit. Ausgebaut wird sie bei „Lüfter & Riemen“.', k(26, 296, 48, 52), { wenn: (c, j) => drin('heben.motor')(c, j) && drin('geblaese.lima')(c, j) }],
      ['Krümmer und Vorschalldämpfer', 'Zwei kurze Rohre führen das Abgas in den Topf quer vor dem Motor. Ausgebaut wird beides beim Auspuff.', k(116, 322, 20, 26) + k(184, 322, 20, 26) + k(76, 348, 218, 36), { wenn: (c, j) => drin('heben.motor')(c, j) && drin('abgas.kruemmer')(c, j) }],
      ['Batterie', 'Zerlegt wird dieser Teil bei „Batterie & Licht“.', k(296, 362, 58, 44)],
    ],
    geblaese: [
      ['Rand vom Motorraum', 'Auf ihm liegt die Haube auf.', 'M-6 -6H366V34Q250 18 180 18T-6 40Z'],
      ['Hilfsrahmen', HILFSRAHMEN[1], k(-6, 374, 372, 34)],
      ['Kurbelgehäuse', GEHAEUSE, 'M84 258H222L252 288V346Q252 366 232 366H76Q58 366 58 346V288Z'],
      ['Zylinder 2', 'Er steht gleich hinter dem Lüfter, Zylinder 1 dahinter beim Getriebe. Die Rippen geben ihre Hitze an die Luft ab. Ausgebaut werden beide bei „Zylinder & Kolben“.', k(92, 98, 112, 158), { wenn: (c, j) => weg('geblaese.kasten')(c, j) && drin('kopf.zyl2')(c, j) }],
      ['Zylinderkopf', 'Aluminium mit Rippen. Er ist der heißeste Teil vom Motor. Ausgebaut wird er bei „Zylinder & Kolben“.', k(98, 62, 100, 36), { wenn: (c, j) => weg('geblaese.kasten')(c, j) && drin('kopf.kopf')(c, j) }],
      ['Halter der Lichtmaschine', 'Mit dem Umstieg auf 12 Volt kam eine größere Lichtmaschine, und die braucht diesen eigenen Halter.', 'M236 292L262 262L300 268L304 284L254 314Z'],
      ['Ende der Kurbelwelle', 'Auf ihr sitzen Riemenscheibe und Unterbrecher. Rundherum dichtet ein Wellendichtring das Kurbelgehäuse ab.', o(KW, KH, 25), { wenn: weg('geblaese.kscheibe') }],
      ['Unterbrecher', 'Er sitzt außen auf der Kurbelwelle, darum gibt es keinen Verteiler. Zerlegt wird er beim Unterbrecher.', o(KW, KH, 25), { vor: 'lima', wenn: drin('zvert.platte') }],
    ],
    zvert: [
      ['Rand vom Motorraum', 'Hier schaut man von der rechten Seite durch den Radkasten auf das Ende der Kurbelwelle.', 'M-6 -6H366V60Q300 24 180 24T-6 66Z'],
      ['Hilfsrahmen', HILFSRAHMEN[1], k(-6, 372, 372, 34)],
      ['Riemenscheibe', 'Sie treibt den Keilriemen an und trägt außen die Kerben für den Zündzeitpunkt. Ausgebaut wird sie bei „Lüfter & Riemen“.', o(UX, UY, 158), { wenn: drin('geblaese.kscheibe') }],
      ['Kerbe', 'Eine einzelne Kerbe gehört zu Zylinder 1. Gegenüber sitzen zwei dicht nebeneinander, die gehören zu Zylinder 2.', o(UX, UY - 139, 17), { wenn: drin('geblaese.kscheibe') }],
      ['Ende der Kurbelwelle', 'Auf diesem Zapfen steckt der Nocken. Er dreht sich so schnell wie die Welle selbst, denn ein Zweitakter zündet bei jeder Umdrehung.', o(UX, UY, 20)],
    ],
    vergas: [
      ['Werkbank', 'Hier ist es hell und sauber. In einem Vergaser zählt jedes Staubkorn.', k(-10, 344, 380, 70)],
      ['Vergasergehäuse', 'Im Schnitt gezeichnet. Oben strömt die Luft waagrecht hindurch, darunter hängt die Schwimmerkammer.', 'M40 70H318V166H262V190H98V166H40Z'],
      ['Luftweg', 'Von rechts kommt die Luft aus dem Filter, links geht es zum Motor. Dazwischen steht die Drosselklappe, die dein Gaspedal dreht.', 'M40 88H150Q176 88 186 98T214 108Q240 108 262 92T318 86V152Q288 152 262 144T214 132Q190 132 180 142T150 152H40Z'],
      ['Lufttrichter', 'Hier wird das Rohr eng. Die Luft muss schneller hindurch, dabei sinkt ihr Druck, und das zieht das Benzin aus der Düse herauf.', 'M178 92Q192 108 214 108Q240 108 262 92V144Q240 132 214 132Q192 132 178 146Z'],
      ['Steigrohr', 'Durch dieses Rohr steigt das Gemisch von der Hauptdüse in den Luftstrom.', 'M206 188V136', { strich: 14 }],
      ['Leerlaufkanal', 'Ein eigener kleiner Weg für den Leerlauf. Er mündet dort, wo hinter der fast geschlossenen Klappe der Sog am größten ist.', 'M128 188V162H112V154', { strich: 13 }],
      ['Flansch zum Motor', 'Mit ihm sitzt der Vergaser auf dem Ansaugstutzen, dazwischen liegt eine Dichtung. Ist sie undicht, bekommt der Motor falsche Luft.', k(28, 62, 14, 112)],
    ],
    kopf: [
      [...WAND, k(-6, -6, 26, 412) + k(344, -6, 22, 412)],
      ['Kurbelgehäuse', GEHAEUSE, 'M34 268H326V336Q326 352 310 352H50Q34 352 34 336Z'],
      ['Riemenseite', 'Hier sitzen Unterbrecher und Riemenscheibe auf der Kurbelwelle.', k(-6, 284, 40, 54)],
      ['Kupplungsseite', 'Hier hängen Schwungscheibe, Kupplung und Getriebe. Der Zylinder daneben ist Nummer 1.', k(326, 280, 40, 62)],
      ['Vorschalldämpfer', 'In ihn münden beide Krümmerrohre. Ausgebaut wird er beim Auspuff.', k(60, 366, 240, 40), { wenn: drin('abgas.kruemmer') }],
      ...[1, 2].map((n) => ['Pleuel', 'Es ist aus einem Stück und läuft auf Rollen. Von der Kurbelwelle abnehmen kann man es nicht, die beiden gehören fest zusammen.', k(T.ZX[n] - 13, 190, 26, 72), { wenn: weg(`kopf.zyl${n}`) }]),
    ],
    block: [
      ['Werkbank', 'Hier liegt der Motor trocken und auf Arbeitshöhe.', k(-10, 330, 380, 80)],
      ['Untere Gehäusehälfte', 'Aluminium, längs geteilt. Beide Hälften sind zusammen bearbeitet und gehören ein Leben lang zueinander.', 'M26 196H334V296Q334 318 312 318H48Q26 318 26 296Z'],
      ...[[1, 246], [2, 114]].map(([n, x]) => [`Kammer ${n}`, `Die Pumpe für Zylinder ${n}. Jeder Zylinder braucht seine eigene, denn ihre Kolben laufen gegengleich: Saugt die eine Kammer, drückt die andere.`, `M${x - 50} 196H${x + 50}V262Q${x + 50} 292 ${x} 292T${x - 50} 262Z`]),
      ['Lagersitze', 'In ihnen liegen die drei Lager der Kurbelwelle. Eine Ölbohrung gibt es nicht, ihr Öl kommt mit dem Benzin.', [40, 180, 320].map((x) => k(x - 14, 196, 28, 28)).join('')],
    ],
    heben: [
      ['Spritzwand', 'Sie trennt den Motorraum vom Innenraum und hält Lärm, Hitze und Dämpfe draußen.', k(46, 26, 268, 266)],
      ['Benzintank', TANK, 'M92 48Q92 38 102 38H246Q256 38 256 48V104Q256 114 246 114H102Q92 114 92 104Z', { wenn: drin('motor.tank') }],
      [...WAND, 'M380 -10H306Q314 60 308 130T314 258H380ZM-20 -10H54Q46 60 52 130T46 258H-20Z'],
      ['Hilfsrahmen', HILFSRAHMEN[1], 'M52 308H308L294 338H66Z'],
    ],
    kupplung: [
      ['Kühlluftgehäuse', KASTEN, 'M-10 40H62Q84 40 88 62L95 178H-10Z'],
      ['Kurbelgehäuse, Kupplungsseite', 'Hier endet der Motor. Seine Kurbelwelle schaut auf dieser Seite heraus und trägt die Schwungscheibe.', 'M-10 178H95V318H-10Z'],
      wie('kupplung', 'Hinteres Ende der Kurbelwelle', { text: 'Ein Kegel. Eine einzige große Mutter zieht die Schwungscheibe darauf fest.' }), wie('kupplung', 'Getriebe, Wellenseite'),
    ],
    abgas: [
      ['Kühlluftgehäuse', KASTEN, 'M20 4H228V68H20Z', { wenn: drin('geblaese.kasten') }],
      ['Beide Zylinder', 'Die Rippen geben die Hitze an die Luft ab. Ausgebaut werden sie bei „Zylinder & Kolben“.', k(34, 12, 84, 66) + k(130, 12, 84, 66), { wenn: weg('geblaese.kasten') }],
      ['Auslass', 'Ein Fenster in der Zylinderwand, kein Ventil. Der Kolben gibt es frei, wenn er unten ankommt, und das Abgas schießt heraus.', k(14, 78, 220, 14) + o(76, 86, 17) + o(172, 86, 17), { voll: 1 }],
    ],
    heizung: [
      ['Spritzwand', 'Dahinter sitzt man. Durch das runde Loch kommt die warme Luft ins Auto.', k(-6, -6, 372, 102)],
      ['Kühlluftgehäuse', 'Der Lüfter bläst Luft über beide Zylinder. Ein Teil davon geht durch das Loch oben in die Heizung. Ohne Kühlwasser ist das die einzige Wärme, die es gibt.', 'M20 232Q20 208 44 208H214Q232 208 232 228V330H20Z'],
      ['Motorraum', 'Weiter vorn und unten liegen Vergaser, Motor und Auspuff.', k(-6, 330, 372, 76)],
    ],

    // ---------- Strom, Bremse ----------
    strom: [
      ['Rand der Motorhaube', 'Ohne sie kommt man an Batterie und Kabel nicht heran.', k(-6, -6, 372, 40)],
      [...WAND, k(-6, 34, 96, 180)],
      ['Halter der Batterie', 'Rinnt Säure aus, frisst sie hier am Blech.', k(196, 182, 156, 14) + k(198, 196, 8, 18) + k(342, 196, 8, 18)],
      ['Kotflügel', 'Er ist aus Duroplast und leitet keinen Strom. Darum braucht jede Lampe ihr eigenes Massekabel zum Blech.', 'M8 404V262Q8 232 40 228L330 222Q362 222 366 252V404Z'],
      ['Topf vom Scheinwerfer', 'Hier sitzt der Scheinwerfer drin.', o(206, 298, 60)],
      ['Stoßstange', 'Ein Blechprofil. Abgenommen wird sie im Reiter „Karosserie“.', k(-14, 386, 388, 24)],
    ],
    hydr: [
      ['Innenraum', 'Rechts von der Spritzwand sitzt man, links davon ist der Motorraum.', 'M234 -4H364V404H234Z'], wie('hydr', 'Spritzwand'), ['Armaturenbrett', 'Darunter ist das Pedal aufgehängt.', 'M262 -4H364V64Q312 80 276 58Z'], ['Teppich', 'Darunter liegt das Bodenblech.', 'M270 326H364V404H262Z'],
      ['Benzintank', TANK, 'M-6 12H86Q96 12 96 22V84Q96 94 86 94H-6Z'],
      ['Radhaus', 'Dahinter liegt der Motorraum, darunter dreht sich das Vorderrad.', 'M-4 292H110Q148 292 160 318L172 404H-4Z'],
      ['Trommelbremse vorn', TROMMEL, o(30, 376, 80)],
      ['Bremsleitungen', 'Zwei getrennte Kreise, für jede Achse einer. Wird einer undicht, bremst der andere noch.', 'M150 190V216Q150 226 140 226H60Q48 226 48 238V290M184 190V236Q184 246 174 246H150Q140 246 140 256V306M184 236V262Q184 272 196 272H232', { strich: 13 }],
      ['Druckstange', 'Sie geht vom Pedal zum Hauptzylinder, ganz ohne Verstärker. Vor dem Kolben hat sie ein wenig Luft, sonst gingen die Bremsen nicht mehr ganz auf.', 'M234 170H296', { strich: 16 }],
      ['Bremspedal', 'Ein Hebel: Er macht aus deiner Fußkraft ein Vielfaches. Mehr Hilfe gibt es hier nicht, darum muss man fest treten.', 'M296 98Q314 196 290 282', { strich: 20 }],
    ],
  };
})();
