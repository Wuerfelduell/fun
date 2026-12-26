/* Was an der Ente bleibt, wenn man schraubt: Schilder für alles, was in ihren Bildern festsitzt.
   Ihre Baugruppen sind neu gezeichnet, darum gilt für sie nur diese Tafel. Wo ein Bild dem der übrigen Autos gleicht, holt „wie“ Fläche und Text aus fest.js, die Datei lädt also danach.
   Aufbau wie dort: Ente.FEST.baugruppe = [Name, Text, Fläche, { wenn, vor, strich, voll }] */
(() => {
  const A = Achsen, E = Ente, wort = (x) => (typeof x === 'function' ? x(CARS.ente) : x);
  const k = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, zwei = (x, y, w, h) => k(x, y, w, h) + k(360 - x - w, y, w, h);
  const weg = (key) => (c, j) => !!(j && j.raus && j.raus.includes(key)), drin = (key) => (c, j) => !weg(key)(c, j), und = (...f) => (c, j) => f.every((q) => q(c, j));
  /** Ein Schild aus der allgemeinen Tafel, bei Bedarf mit eigenem Namen und Text */
  const wie = (sid, name, neu = {}) => { const [n, t, d, w] = Fest.FEST[sid].find((e) => wort(e[0]) === name); return [neu.nenn || n, neu.text || t, neu.d || d, w]; };
  /** Kreis um einen Punkt, der nicht genau auf der Achse vom Rad liegt */
  const scheibe = (u, r, v, w) => `M${Array.from({ length: 28 }, (_, i) => A.s([u, v + r * Math.sin(i / 14 * Math.PI), w + r * Math.cos(i / 14 * Math.PI)])).join('L')}Z`;
  const umriss = (l) => `M${l.map((q) => A.s(q)).join('L')}Z`, linie = (a, b) => `M${A.s(a)}L${A.s(b)}`, imAuto = drin('heben.motor');

  // ---------- Texte, die in mehreren Bildern vorkommen ----------
  const KOTFL = 'Er ist nur angeschraubt. Wer länger am Motor arbeitet, nimmt ihn ganz ab, dann ist überall Platz.';
  const ROHRVORN = 'Ein dickes Querrohr. In ihm steckt die Zahnstange der Lenkung, und um seine Enden schwenken die beiden Arme mit den Vorderrädern.';
  const GEHAEUSE = 'Zwei Hälften aus Aluminium, links und rechts, ohne Dichtung dazwischen. Unten steht das Öl. Zerlegt wird es bei „Kurbelgehäuse“, wenn der Motor heraus ist.';
  const LEITBLECH = 'Der Lüfter bläst, und dieses Blech zwingt die Luft durch die Rippen von Zylinder und Kopf. Abgenommen wird es mit dem Lüftergehäuse.';
  const DECKEL = 'Darunter arbeiten Einlass- und Auslassventil. Eine einzige Mutter hält ihn. Abgenommen wird er bei „Köpfe & Zylinder“.';
  const ZYLINDER = 'Ein einzelnes Rohr aus Grauguss mit Rippen. Wasser hat er keines, nur die Luft vom Lüfter und das Öl. Ausgebaut wird er bei „Köpfe & Zylinder“.';
  const LUEFTER = 'Er sitzt direkt auf der Kurbelwelle, einen Riemen braucht er nicht. Steht er, steht auch der Motor. Zerlegt wird er bei „Lüfter & Ölkühler“.';
  const SCHEIBEN = 'Vorn sitzen die Bremsen nicht am Rad, sondern hier innen am Getriebe. Zerlegt werden sie bei „Bremsen vorn“.';
  const GETRIEBE = 'Es sitzt längs hinter dem Motor. Sein Schaltgestänge geht oben gerade nach hinten zum Armaturenbrett. Zerlegt wird es bei „Getriebe & Kupplung“.';
  const HAUBENRAND = 'Hier liegt die Motorhaube auf. Sie hängt an der Kante vor der Scheibe und lässt sich zum Schrauben ganz abnehmen.';
  const BANK = 'Hier ist es hell und trocken, und nichts rollt davon.';

  // ---------- Umrisse, die der Zeichnung folgen ----------
  const [KW, NW] = [E.KW, E.NW], [UX, UY] = E.UB, WAENDE = 'M-6 -6H34Q26 120 34 220T62 406H-6ZM366 -6H326Q334 120 326 220T298 406H366Z';
  const [BX, BY] = E.BM, [SX, SY] = E.SW;

  E.FEST = {
    // ---------- Räder und Achsen ----------
    rad: [
      ['Kotflügel von innen', `${KOTFL} Radhäuser wie bei anderen Autos gibt es nicht.`, 'M-5 40H365V120Q300 70 180 70T-5 130Z'],
      ['Schwinge', 'Der Arm, an dem das Rad hängt. Er kommt von hinten und schwenkt dort um das Querrohr. Ausgebaut wird er bei der Vorderachse.', 'M366 190L262 176V252L366 244Z'],
      ['Achsschenkelbolzen', 'Um ihn schwenkt das Rad beim Lenken. Der kleine Nippel unten ist zum Schmieren da. Ausgebaut wird er bei der Vorderachse.', k(153, 92, 54, 48) + k(153, 286, 54, 58), { voll: 1 }],
      ['Achsschenkel', 'In ihm steckt das Radlager, gehalten von einem großen Ring mit Gewinde.', o(E.TX, E.TY, 66)],
      ['Ende der Antriebswelle', 'Sie kommt vom Getriebe und dreht über feine Zähne die Radnabe.', o(E.TX, E.TY, 21), { wenn: weg('rad.radlager') }],
    ],
    fahrwerk: [
      ['Kotflügel', KOTFL, 'M20 134Q14 60 44 34T120 14H168Q200 18 206 60V150L196 158Q184 92 150 74T84 62Q44 70 34 136Z'],
      ['Querrohr der Vorderachse', ROHRVORN, linie([28, -40, 2], [92, -40, 2]), { strich: 34 }],
      ['Rahmen', 'Zwei Längsträger, oben und unten mit Blech verschlossen. An ihm hängt alles. Er rostet von innen, und das am liebsten hier vorn, wo die Achse angeschraubt ist.', umriss([[38, -58, 5], [47, -58, 5], [47, 34, 5], [38, 34, 5]])],
      ['Getriebe', GETRIEBE, (() => { const [gx, gy] = A.p([54, 6, 3]); return `M${gx} ${gy - 46}H372V${gy + 44}H${gx}Q${gx - 12} ${gy} ${gx} ${gy - 46}Z`; })(), { wenn: drin('kupplung.getriebe') }],
      ['Bremsscheibe', SCHEIBEN, scheibe(48, 12, 6, 3), { wenn: drin('ibrems.scheibe') }],
      wie('fahrwerk', 'Vorderrad', { text: 'Drei Muttern halten es. Es kommt bei „Radlager“ herunter.' }),
      ['Radnabe', 'Auf ihr sitzt das Rad. Abgezogen wird sie bei „Radlager“.', A.kreisweg(5, 7), { wenn: und(weg('rad.rad'), drin('rad.nabe')) }],
    ],
    lenkung: [
      ...['Armaturenbrett', 'Rundinstrument', 'Lenksäule', 'Spritzwand', 'Vorderrad', 'Rechtes Vorderrad'].map((n) => wie('lenkung', n)),
      ['Ablage', 'Ein offenes Fach statt einem Radio. Hat mit der Lenkung nichts zu tun.', k(224, 34, 108, 60)],
      ['Schalthebel', 'Er kommt waagrecht aus dem Armaturenbrett, und sein Griff zeigt nach oben. Eine flache Stange läuft von dort über den Motor zum Getriebe.', 'M166 118H222V100', { strich: 26 }],
      wie('lenkung', 'Achsschenkel'), wie('lenkung', 'Spurstangenkopf'),
    ],
    hachse: [
      wie('hachse', 'Radhaus hinten', { nenn: 'Kotflügel hinten', text: 'Er ist nur angeschraubt. Ein Radwechsel hinten geht leichter, wenn man ihn vorher abnimmt.' }), wie('hachse', 'Kofferraumboden'),
      wie('hachse', 'Längsträger hinten', { nenn: 'Rahmen', text: 'Er läuft unter dem Auto von vorn bis hinten durch. Hier hinten trägt er auch den Tank.' }), wie('hachse', 'Bremse hinten'),
      ['Querrohr der Hinterachse', 'Um sein Ende schwenkt der Arm mit dem Rad auf und ab. Am Arm hängt auch der Hebel, der an der Feder im Federtopf zieht.', linie([26, 40, 2], [94, 40, 2]), { strich: 30 }],
    ],
    ibrems: [
      ['Haube und Kotflügel', HAUBENRAND, 'M-6 -6H366V26Q200 8 -6 34Z'],
      ['Motor', 'Er sitzt gleich davor. Der Lüfter ganz vorn schickt durch den Luftkanal auch Luft auf die Bremse.', k(-6, 128, 34, 190), { wenn: imAuto }],
      ['Getriebe', GETRIEBE, 'M24 150H232Q258 150 258 172V300Q258 322 232 322H24Z', { wenn: drin('kupplung.getriebe') }],
      ['Ausgang vom Getriebe', 'Diese kurze Welle dreht die Bremsscheibe und mit ihr die Antriebswelle.', o(BX, BY, 26), { wenn: und(drin('kupplung.getriebe'), weg('ibrems.scheibe')) }],
      ['Querrohr der Vorderachse', ROHRVORN, 'M286 366V120', { strich: 22 }],
      ['Rahmen', 'Auf seinen vorderen Enden sitzen Motor und Getriebe.', k(-6, 366, 372, 40)],
      ['Antriebswelle', 'Man schaut ihr hier genau auf das Ende. Sechs Schrauben halten sie an der Scheibe. Ausgebaut wird sie bei der Vorderachse.', o(BX, BY, 58), { vor: 'sattel', wenn: und(drin('ibrems.scheibe'), drin('fahrwerk.antrieb')) }],
    ],
    kupplung: [
      ['Kurbelgehäuse', 'Zwei Hälften aus Aluminium. Hier wird das Getriebe angeflanscht.', 'M0 62H84Q96 62 96 74V300L82 318H0Z'],
      ['Boden vom Kurbelgehäuse', 'Hier unten steht das Motoröl. Eine eigene Ölwanne hat sie nicht.', 'M0 319H78L70 352H0Z'],
      wie('kupplung', 'Hinteres Ende der Kurbelwelle'),
      ['Getriebe, Wellenseite', 'Das Getriebe von der anderen Seite. An diesem Ausgang sitzt die Bremsscheibe. Den Dichtring dahinter findest du bei „Bremsen vorn, innen“.', o(...Getriebe.LUPE, 55), { wenn: weg('kupplung.getriebe') }],
    ],
    ftopf: [
      ['Karosserie', 'Nur aufgeschraubt. Die ganze Federung sitzt am Rahmen darunter.', k(-6, -6, 372, 70)],
      ['Vorderrad', 'Es kommt bei „Radlager“ herunter.', o(-22, 250, 72)],
      ['Hinterrad', 'Es kommt bei der Hinterachse herunter.', o(382, 250, 72)],
      ['Boden der Werkstatt', 'Er muss eben sein, sonst stimmt keine einzige Messung der Bodenhöhe.', k(-6, 322, 372, 84)],
      ['Schwinge vorn', 'Federt das Rad ein, schwenkt der Arm um das Querrohr, und sein kurzer Hebel zieht an der Zugstange. Ausgebaut wird er bei der Vorderachse.', 'M52 134L-32 232', { strich: 24 }],
      ['Schwinge hinten', 'Federt das Rad ein, schwenkt der Arm um das Querrohr, und sein kurzer Hebel zieht an der Zugstange. Ausgebaut wird er bei der Hinterachse.', 'M308 134L392 232', { strich: 24 }],
      ['Querrohr', 'Um dieses Rohr schwenkt der Arm. Es ist mit dem Rahmen verschraubt.', o(52, 134, 22) + o(308, 134, 22)],
    ],
    // ---------- Motor ----------
    motor: [
      ['Kotflügel', KOTFL, WAENDE],
      ['Querrohr der Vorderachse', ROHRVORN, 'M30 104H330', { strich: 22 }],
      ['Getriebe', GETRIEBE, 'M146 8H214L224 132H136Z', { wenn: drin('kupplung.getriebe') }],
      ['Bremsscheiben vorn', SCHEIBEN, k(104, 30, 28, 92) + k(228, 30, 28, 92), { wenn: drin('ibrems.scheibe') }],
      ['Schläuche der Heizung', 'Aus Pappe, mit Aluminium überzogen. Sie bringen die warme Luft in den Innenraum. Abgenommen werden sie bei der Heizung.', 'M300 188V70Q300 40 272 26V-8M60 188V70Q60 40 88 26V-8', { strich: 26, wenn: drin('heizung.schlauch1') }],
      ['Batterie', 'Klein und leicht. Ausgebaut wird sie bei „Batterie & Licht“.', k(46, 34, 52, 52), { wenn: drin('strom.batterie') }],
      ['Behälter für LHM', 'Ein grünes Mineralöl, mit dem die Bremse arbeitet. Hier darf keine Bremsflüssigkeit hinein. Dazu gehört die Baugruppe Bremspedal.', k(272, 30, 34, 48), { wenn: drin('hydr.behaelter') }],
      ['Kurbelgehäuse', GEHAEUSE, k(136, 146, 88, 150), { wenn: imAuto }],
      ['Luftleitblech', LEITBLECH, zwei(46, 182, 94, 94), { wenn: und(imAuto, drin('geblaese.kasten')) }],
      ['Zylinder und Kopf', `${ZYLINDER} Rechts und links sitzt je einer, flach nach außen.`, zwei(46, 184, 94, 84), { wenn: und(imAuto, weg('geblaese.kasten'), drin('kopf.kopf1')) }],
      ['Ventildeckel', DECKEL, zwei(22, 192, 24, 68), { wenn: und(imAuto, drin('kopf.deckel')) }],
      ['Lüftergehäuse', LUEFTER, 'M76 344Q76 292 104 292H256Q284 292 284 344V410H76Z', { wenn: und(imAuto, drin('geblaese.kasten')) }],
    ],
    geblaese: [
      ['Rand vom Motorraum', HAUBENRAND, 'M-6 -6H366V30Q250 14 180 14T-6 34Z'],
      ['Kotflügel', KOTFL, 'M-6 60Q34 80 30 190T56 372H-6ZM366 60Q326 80 330 190T304 372H366Z'],
      ['Vorderes Ende vom Rahmen', 'Auf ihm steht der Motor in Gummi, und davor sitzt die Stoßstange.', k(-6, 372, 372, 34)],
      ['Zylinder', ZYLINDER, zwei(46, 134, 72, 112), { wenn: und(imAuto, drin('kopf.zyl1')) }],
      ['Ventildeckel', DECKEL, zwei(28, 150, 18, 80), { wenn: und(imAuto, drin('kopf.deckel')) }],
      ['Kurbelgehäuse', GEHAEUSE, 'M124 122H236L244 246Q240 310 180 310T116 246Z', { wenn: imAuto }],
      ['Ende der Kurbelwelle', 'Ein Konus. Eine einzige Schraube zieht den Lüfter darauf fest, und in sie greift auch die Andrehkurbel.', o(...KW, 24), { wenn: und(imAuto, weg('geblaese.riemen')) }],
      ['Unterbrecher', 'Er sitzt vorn auf der Nockenwelle, mitten im Wind vom Lüfter. Zerlegt wird er bei „Unterbrecher“.', o(...NW, 28), { vor: 'kuehler', wenn: und(imAuto, drin('zvert.platte')) }],
    ],
    zvert: [
      ['Kurbelgehäuse von vorn', 'Hier sieht man es erst, wenn der Lüfter und sein Gehäuse weg sind. In der Mitte stoßen die beiden Hälften aneinander.', 'M40 -6H320L336 130Q344 330 180 372T24 130Z'],
      ['Ende der Kurbelwelle', 'Sie dreht sich doppelt so schnell wie die Nockenwelle darunter.', o(180, 46, 40)],
      ['Ende der Nockenwelle', 'Auf ihr sitzt der Nocken mit zwei Spitzen. Darum funkt es bei jeder Umdrehung vom Motor einmal, und zwar an beiden Kerzen zugleich.', o(UX, UY, 60), { wenn: weg('zvert.nocken') }],
    ],
    vergas: [
      ['Werkbank', 'Hier ist es hell und sauber. In einem Vergaser zählt jedes Staubkorn.', k(-10, 344, 380, 70)],
      ['Vergasergehäuse', 'Im Schnitt gezeichnet. Die Luft fällt von oben durch zwei Schächte, links daneben steht das Benzin in seiner Kammer.', 'M48 112H326V250H292V312H136V262H48Z'],
      ['Schwimmerkammer', 'Hier steht das Benzin immer gleich hoch. Dafür sorgen der Schwimmer und seine Nadel.', k(58, 124, 84, 112)],
      ['Erste Stufe', 'Der enge Schacht. Seine Klappe öffnet zuerst, darum fährt man die meiste Zeit nur mit ihm und spart Benzin.', 'M155 110H194V304H155Z'],
      ['Zweite Stufe', 'Der weite Schacht. Er kommt dazu, wenn das Gaspedal schon weit unten ist.', 'M222 110H272V304H222Z'],
      ['Benzinkanäle', 'Aus den beiden Hauptdüsen steigt das Benzin in die engste Stelle vom Schacht. Dort zieht die schnelle Luft es heraus.', 'M76 248V256H148V170H164M116 248V262H212V172H226', { strich: 11 }],
      ['Flansch zum Saugrohr', 'Darunter liegt eine Dichtung. Ist sie undicht, bekommt der Motor falsche Luft und läuft im Leerlauf unrund.', k(128, 306, 172, 14)],
    ],
    kopf: [
      ['Rand vom Motorraum', HAUBENRAND, 'M-6 -6H366V34Q250 18 180 18T-6 38Z'],
      ['Saugrohr', 'Zwei lange Arme, einer zu jedem Kopf. Abgebaut wird es bei „Zündung & Vergaser“.', 'M180 78Q236 78 268 96T302 134M180 78Q124 78 92 96T58 134', { strich: 20, wenn: drin('motor.saugrohr') }],
      ['Vergaser', 'Er sitzt genau in der Mitte. Abgebaut wird er bei „Zündung & Vergaser“.', k(148, 40, 64, 46), { wenn: drin('motor.vergaser') }],
      ['Kurbelgehäuse', `Hier mitten durchgeschnitten, damit man alles sieht. ${GEHAEUSE}`, 'M142 118H218V292H250V326Q250 338 238 338H122Q110 338 110 326V292H142Z'],
      ['Motoröl', 'Es schmiert nicht nur. Weil Wasser fehlt, trägt es einen guten Teil der Hitze zum Ölkühler.', k(122, 306, 116, 18)],
      ['Kurbelwelle mit Pleueln', 'Beide Kolben laufen immer gegeneinander, darum läuft ein Boxer so ruhig. Welle und Pleuel sind zusammengepresst, zerlegen kann man sie nicht.', o(180, 190, 34)],
      ['Nockenwelle', 'Sie liegt unter der Kurbelwelle und dreht halb so schnell. Über Stößel und lange Stangen öffnet sie die Ventile auf beiden Seiten.', o(180, 266, 18)],
    ],
    block: [
      ['Werkbank', `${BANK} Zerlegt wird der Motor immer in derselben Reihenfolge, und jede Mutter kommt in ihre Schachtel.`, k(-10, 352, 380, 60)],
      ['Linke Gehäusehälfte', 'Aluminium. Beide Hälften sind zusammen gebohrt und passen nur zueinander. Abgedichtet wird mit einem dünnen Strich Dichtmittel, nicht mit Papier.', 'M54 64H300Q314 64 314 78V292Q314 336 276 338H92Q54 336 54 292Z', { wenn: weg('heben.motor') }],
    ],
    oel: [
      ['Kotflügel', KOTFL, 'M-6 -6H366V26Q200 10 -6 42Z'],
      ['Kurbelgehäuse von links', GEHAEUSE, 'M52 108H300Q312 108 312 120V286Q312 322 280 324H84Q52 322 52 286Z'],
      ['Kupplungsglocke', 'In ihr sitzen Schwungrad und Kupplung. Dahinter beginnt das Getriebe.', k(300, 96, 60, 190)],
      ['Lüftergehäuse', LUEFTER, 'M18 74H54V310H18Z', { wenn: drin('geblaese.kasten') }],
      ['Stößelrohre', 'In jedem läuft eine Stößelstange zum Kopf hinauf, und das Öl rinnt darin wieder herunter. Lecken sie, tropft es genau hier. Heraus kommen sie bei „Köpfe & Zylinder“.', 'M166 176L160 226M198 176L200 226', { strich: 17 }],
      ['Linker Zylinder', DECKEL.replace('Darunter', 'Man schaut ihm genau auf den Ventildeckel. Darunter'), k(116, 86, 132, 100)],
    ],
    abgas: [
      ['Kotflügel', KOTFL, k(-6, -6, 46, 412) + k(336, -6, 30, 412)],
      ['Rahmen', 'Seine beiden Träger laufen links und rechts vom Getriebe nach hinten.', zwei(62, 96, 20, 316)],
      ['Beide Zylinder', ZYLINDER, k(40, 0, 104, 68) + k(216, 0, 104, 68), { wenn: imAuto }],
      ['Kurbelgehäuse', GEHAEUSE, k(146, -10, 68, 86), { wenn: imAuto }],
      ['Getriebe', GETRIEBE, 'M144 76H216L224 236Q180 256 136 236Z', { wenn: drin('kupplung.getriebe') }],
      ['Querrohr der Vorderachse', ROHRVORN, 'M52 262H308', { strich: 24 }],
      ['Abgasrohre vom Kopf', 'Sie laufen durch die Wärmetauscher der Heizung. Abgebaut werden sie dort.', 'M292 62Q292 112 264 136M68 62Q68 112 96 136', { strich: 36, wenn: drin('heizung.tauscher1') }],
    ],
    heizung: [
      ['Spritzwand', 'Dahinter sitzt man. Durch die beiden runden Löcher kommt die warme Luft herein.', k(-6, -6, 372, 80)],
      ['Querrohr der Vorderachse', ROHRVORN, 'M20 130H340', { strich: 20 }],
      ['Getriebe', GETRIEBE, 'M146 82H214L222 190H138Z', { wenn: drin('kupplung.getriebe') }],
      ['Kurbelgehäuse', GEHAEUSE, k(140, 196, 80, 120), { wenn: imAuto }],
      ['Luftleitblech', LEITBLECH, zwei(42, 218, 98, 84), { wenn: imAuto }],
      ['Ventildeckel', DECKEL, zwei(20, 226, 22, 68), { wenn: imAuto }],
      ['Lüftergehäuse', LUEFTER, 'M88 356Q88 322 116 322H244Q272 322 272 356V410H88Z', { wenn: drin('geblaese.kasten') }],
    ],
    heben: [
      ['Kotflügel', KOTFL, 'M-20 -10H48Q30 60 34 130T28 250H-20ZM380 -10H312Q330 60 326 130T332 250H380Z'],
      ['Vorderes Ende vom Rahmen', 'Auf diesem Querträger steht der Motor in zwei Gummilagern.', 'M20 330H340', { strich: 26 }],
      ['Kupplungsglocke', 'Hier war das Getriebe angeflanscht.', o(180, 176, 62), { wenn: und(weg('heben.motor'), drin('kupplung.getriebe')) }],
    ],
    // ---------- Strom, Tür, Bremspedal ----------
    strom: [
      ['Motorhaube', 'Sie ist zum Schrauben ganz abgenommen. Unter ihrem Rand sitzt die Batterie.', k(-6, -6, 372, 36)],
      ['Halter der Batterie', 'Zwei Winkel und eine Spange. Säure frisst ihn an, darum gehört er sauber und lackiert.', k(26, 176, 138, 17)],
      ['Getriebe mit Anlasser', 'Am Anlasser endet das dicke rote Kabel von der Batterie. Ausgebaut wird beides bei „Getriebe & Kupplung“.', 'M186 118H262L274 214H176Z'],
      ['Kotflügel', KOTFL, 'M286 214Q344 238 366 300V214ZM-6 214H70Q34 262 -6 280Z'],
      ['Kühlergrill', 'Einen Kühler gibt es nicht, aber Öffnungen für den Lüfter. Im Winter steckt man eine Abdeckung davor, sonst wird der Motor nie richtig warm.', 'M108 226H320L300 380H128Z'],
      ['Scheinwerferstange', 'Beide Scheinwerfer sitzen auf ihr. Ein Drehknopf im Innenraum kippt sie, und damit das Licht.', 'M-6 362H366', { strich: 22 }],
    ],
    tuerin: [
      ['Türblech', 'Eine einzige Haut aus Blech. Man kann die ganze Tür aus ihren Scharnieren heben, wenn sie weit offen steht.', `${E.TUER}M52 118Q56 56 124 52H256Q302 56 308 118ZM50 130H310V204H50Z`],
      ['Obere Scheibe', 'Sie sitzt fest in ihrem Rahmen. Nur die untere Hälfte lässt sich öffnen.', 'M52 118Q56 56 124 52H256Q302 56 308 118Z'],
      ['Innenseite der Tür', 'Ein Hohlraum ist hier kaum. Darum gibt es auch keine Kurbel, denn eine Scheibe hätte keinen Platz zum Versinken.', 'M40 222H320V376H40Z', { wenn: weg('tuerin.verkl') }],
      ['Türsäule', 'Hier hängt die Tür am Auto.', k(338, -6, 28, 412)],
      ['Scharniere', 'Man fettet sie einmal im Jahr. Sind sie ausgeschlagen, hängt die Tür und klappert.', k(324, 156, 22, 38) + k(324, 328, 22, 38)],
    ],
    hydr: [
      ['Getriebe und Bremsscheibe', SCHEIBEN, `M-4 262H120Q138 262 138 280V404H-4Z`],
      ['Bremspedal', 'Es hängt oben an seinem Lager und drückt über eine Stange auf den Hauptzylinder. Einen Verstärker gibt es nicht.', 'M296 98Q314 196 290 282', { strich: 26 }],
      ['Druckstange', 'Zwischen ihr und dem Kolben muss ein klein wenig Luft bleiben, sonst löst die Bremse nicht ganz. Eingestellt wird das hier an der Mutter.', 'M232 170H299', { strich: 20 }],
      ['Lager vom Pedal', 'Eine Buchse aus Kunststoff. Trocken quietscht sie bei jedem Bremsen.', k(238, 84, 66, 22)],
      ['Spritzwand', 'Sie trennt den Motorraum vom Innenraum. An manchen Enten reißt ihr Blech dort, wo die Batterie daran hängt.', 'M226 -4H242V246L280 326H364V340H270L226 254Z'],
      ['Bremsleitungen', 'Zwei Rohre, denn es gibt zwei Kreise: einen für vorn und einen für hinten. Platzt einer, bremst der andere noch.', 'M150 188V216Q150 226 140 226H74Q62 226 62 238V264M184 188V268Q184 280 196 280H250', { strich: 18 }],
      ['Boden', 'Eine Gummimatte auf Blech. Nass wird sie von oben und von unten.', 'M270 326H364V404H262Z'],
    ],
  };
})();
