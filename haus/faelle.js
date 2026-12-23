/* Störungen im Haus: was man messen kann, was man tun kann, und die Fälle mit Lösung und Erklärung. */
(() => {
  const { rnd, ri, wahl } = Hand;

  /** g Gruppe, h Stunden, tage: so lange muss die Messung liegen, normal: was ein gesundes Haus zeigt. */
  const PRUEFUNG = {
    hygro: { g: 'luft', n: 'Temperatur und Luftfeuchte messen', h: 0.5, normal: '20,5 °C, 46 % Luftfeuchte' },
    oberfl: { g: 'luft', n: 'Oberfläche der Wand messen', h: 0.5, normal: 'überall zwischen 17,5 und 18,5 °C' },
    wandf: { g: 'luft', n: 'Bohrmehl aus drei Höhen wiegen', h: 1, normal: 'unten 1,0 %, Mitte 1,1 %, oben 1,0 % Wasser' },
    salz: { g: 'luft', n: 'Putz genau ansehen', h: 0.5, normal: 'fest, keine Ausblühungen' },
    zaehler: { g: 'wasser', n: 'Alle Hähne zu, Wasserzähler beobachten', h: 0.5, normal: 'steht still' },
    abdr: { g: 'wasser', n: 'Leitungen einzeln abdrücken', h: 1.5, wz: ['pumpe'], normal: 'kalt und warm halten den Druck' },
    dusche: { g: 'wasser', n: 'Dusche zehn Minuten mit gefärbtem Wasser', h: 0.5, normal: 'darunter bleibt alles trocken' },
    siphon: { g: 'wasser', n: 'In die Geruchsverschlüsse leuchten', h: 0.5, normal: 'alle stehen voll Wasser' },
    lueft: { g: 'wasser', n: 'Lüftungsrohr auf dem Dach prüfen', h: 1, normal: 'frei' },
    spann: { g: 'netz', n: 'Spannung an der Steckdose', h: 0.5, normal: '231 V zwischen L und N, 230 V zwischen L und PE' },
    iso: { g: 'netz', n: 'Isolation jedes Stromkreises messen', h: 1, wz: ['tester'], normal: 'alle Kreise über 200 MΩ' },
    fi: { g: 'netz', n: 'FI-Schalter prüfen', h: 0.5, wz: ['tester'], normal: 'löst bei 22 mA nach 24 ms aus' },
    vertei: { g: 'netz', n: 'Verteiler öffnen und Adern verfolgen', h: 1, normal: 'jeder Neutralleiter liegt beim FI seines Kreises' },
    vorl: { g: 'heizung', n: 'Vorlauf und Rücklauf je Heizkörper', h: 1, normal: 'überall etwa 55 °C hin und 44 °C zurück' },
    druckh: { g: 'heizung', n: 'Anlagendruck ablesen', h: 0.5, normal: '1,6 bar' },
    entl: { g: 'heizung', n: 'Entlüftungsventil öffnen', h: 0.5, normal: 'es kommt sofort Wasser' },
    gefaess: { g: 'heizung', n: 'Luftventil am Ausdehnungsgefäß antippen', h: 0.5, normal: 'es zischt trockene Luft heraus' },
    stift: { g: 'heizung', n: 'Thermostatköpfe abnehmen, Stifte drücken', h: 0.5, normal: 'alle federn leicht zurück' },
    riss: { g: 'bau', n: 'Rissbreite und Verlauf aufnehmen', h: 0.5, normal: 'keine Risse über 0,2 mm' },
    gips: { g: 'bau', n: 'Gipsmarken setzen, zwei Wochen warten', h: 0.5, tage: 14, normal: 'alle Marken sind heil' },
    aussen: { g: 'bau', n: 'Einmal ums Haus gehen', h: 0.5, normal: 'Sockel trocken, Rinnen und Fallrohre in Ordnung' },
    silik: { g: 'bau', n: 'Fugen im Bad ansehen', h: 0.5, normal: 'geschlossen und elastisch' },
  };

  /** heilt: Messungen, die danach normal sind. spiel: Handgriff mit Vorgaben. */
  const MASSNAHME = {
    innend: { g: 'luft', n: 'Kalziumsilikatplatten in die kalte Ecke kleben', h: 8, eur: 380, heilt: ['oberfl'] },
    lueften: { g: 'luft', n: 'Hygrometer aufhängen, drei Mal täglich stoßlüften', h: 1, eur: 25, heilt: ['hygro'] },
    sommer: { g: 'luft', n: 'Kellerfenster tagsüber zu, nur in kühlen Nächten lüften', h: 0.5, eur: 25, heilt: ['hygro'] },
    sperre: { g: 'luft', n: 'Horizontalsperre in die Wand injizieren, Sanierputz', h: 16, eur: 1400, heilt: ['wandf', 'salz'] },
    rohrneu: { g: 'wasser', n: 'Undichtes Rohrstück ersetzen', h: 5, eur: 160, wz: ['presse'], spiel: 'pressen', p: { was: 'Warmwasserrohr 22 mm' }, heilt: ['zaehler', 'abdr'] },
    silineu: { g: 'wasser', n: 'Silikonfugen der Dusche erneuern', h: 2, eur: 35, spiel: 'silikon', p: {}, heilt: ['silik', 'dusche'] },
    belueft: { g: 'wasser', n: 'Lüftungsrohr auf dem Dach freimachen', h: 2, eur: 40, heilt: ['lueft', 'siphon'] },
    siphonv: { g: 'wasser', n: 'Geruchsverschlüsse reinigen und auffüllen', h: 1, eur: 15, heilt: ['siphon'] },
    kreisneu: { g: 'netz', n: 'Außensteckdose durch eine dichte ersetzen', h: 2, eur: 45, spiel: 'klemmen', p: { alt: false }, heilt: ['iso'] },
    nneu: { g: 'netz', n: 'Neutralleiter auf die richtige Schiene legen', h: 1.5, eur: 10, heilt: ['vertei'] },
    fineu: { g: 'netz', n: 'FI-Schalter austauschen', h: 1.5, eur: 85, heilt: ['fi'] },
    entlueft: { g: 'heizung', n: 'Entlüften und Wasser nachfüllen', h: 1, eur: 5, heilt: ['druckh', 'entl'] },
    gefneu: { g: 'heizung', n: 'Ausdehnungsgefäß tauschen', h: 2, eur: 120, heilt: ['gefaess'] },
    stiftf: { g: 'heizung', n: 'Festen Ventilstift gangbar machen', h: 0.5, eur: 5, heilt: ['stift', 'vorl'] },
    abgl: { g: 'heizung', n: 'Hydraulischen Abgleich machen', h: 6, eur: 220, heilt: ['vorl'] },
    pumpeauf: { g: 'heizung', n: 'Heizungspumpe eine Stufe höher stellen', h: 0.5, eur: 0, heilt: [] },
    fallrohr: { g: 'bau', n: 'Fallrohr anschließen, Baugrund an der Ecke verfestigen', h: 14, eur: 1900, heilt: ['gips', 'aussen'] },
    risszu: { g: 'bau', n: 'Riss aufweiten, Gewebe einlegen, verspachteln', h: 4, eur: 60, spiel: 'glaetten', p: { tol: 1.8, grob: 0.6 }, heilt: ['riss'] },
  };

  /** ort: Stelle im Hausbild. b: was von normal abweicht. loes: alles davon ist nötig. */
  const FALL = {
    kaltecke: { stufe: 0, n: 'Schwarze Ecke im Schlafzimmer', ort: [94, 86], preis: 1650, frist: 6, klage: 'Oben in der Außenecke wird es schwarz. Mein Vermieter sagt, ich lüfte falsch. Dabei mache ich drei Mal am Tag auf!', b: { hygro: '19,5 °C, 52 % Luftfeuchte', oberfl: 'Wandmitte 17,0 °C, Außenecke oben 10,8 °C' }, loes: ['innend'], warum: 'Bei 19,5 °C und 52 % reicht eine Wand unter 12,7 °C, damit Schimmel wächst. Die Ecke hat 10,8 °C, weil dort viel Außenfläche auf wenig Innenfläche trifft. Die Luft war in Ordnung, der Mieter hat also recht. Kalziumsilikat macht die Oberfläche wärmer und nimmt Feuchte auf.' },
    nassluft: { stufe: 0, n: 'Schimmel hinter dem Schrank', ort: [128, 112], preis: 420, frist: 5, klage: 'Hinter dem Schrank ist alles grau. Wir trocknen halt die Wäsche im Zimmer, draußen ist es ja kalt.', b: { hygro: '21,0 °C, 71 % Luftfeuchte', oberfl: 'überall etwa 16 °C, hinter dem Schrank 15,2 °C' }, loes: ['lueften'], warum: 'Bei 21 °C und 71 % schimmelt schon jede Fläche unter 19 °C. Hier wäre auch eine gut gedämmte Wand schwarz geworden. Die Wäsche bringt Liter an Wasser in die Luft, die müssen hinaus. Und der Schrank braucht Abstand zur Außenwand.' },
    keller: { stufe: 0, n: 'Keller tropft im August', ort: [120, 206], preis: 480, frist: 4, klage: 'Seit Juni steht im Keller Wasser an der Wand. Wir haben die Fenster Tag und Nacht gekippt, es wird immer schlimmer!', b: { hygro: 'Keller 16 °C, 93 % Luftfeuchte. Draußen 27 °C, 60 %', oberfl: 'Kellerwand 15,5 °C', wandf: 'unten 2,2 %, Mitte 2,1 %, oben 2,3 % Wasser' }, loes: ['sommer'], warum: 'Luft mit 27 °C und 60 % hat ihren Taupunkt bei 18,6 °C. An der 15,5 °C kalten Kellerwand schlägt sie sich nieder wie an einer Bierflasche. Lüften macht es im Sommer schlimmer. Gegen Wasser von unten spricht, dass die Wand in allen Höhen gleich feucht ist.' },
    aufstieg: { stufe: 1, n: 'Putz bröselt im Erdgeschoss', ort: [92, 158], preis: 5200, frist: 9, klage: 'Unten an der Wand fällt der Putz ab, und da wächst so weißer Flaum. Wir haben schon zwei Mal drübergestrichen.', b: { wandf: 'unten 9,4 %, in 80 cm Höhe 3,2 %, oben 1,0 % Wasser', salz: 'weiße Kristalle bis 70 cm Höhe, Putz darunter mürb' }, loes: ['sperre'], warum: 'Die Feuchte ist unten am größten und nimmt nach oben ab, dazu das Salz: Das Wasser kommt aus dem Boden. In alten Häusern fehlt oft die Sperrschicht in der Wand. Farbe drüber schiebt das Wasser nur höher.' },
    deckenfleck: { stufe: 0, n: 'Fleck an der Küchendecke', ort: [214, 126], preis: 1900, frist: 5, klage: 'Der Fleck wird jeden Tag größer. Oben drüber ist das Bad. Auch als wir im Urlaub waren, ist er gewachsen.', b: { zaehler: 'dreht sich ganz langsam, etwa 0,3 Liter je Minute', abdr: 'Kaltwasser hält. Warmwasser verliert 0,8 bar in zehn Minuten' }, loes: ['rohrneu'], warum: 'Der Zähler läuft, obwohl alles zu ist, also ist eine Druckleitung undicht. Wäre es der Abfluss oder die Dusche, stünde der Zähler still und im Urlaub wäre der Fleck getrocknet. Das Abdrücken zeigt, welche Leitung es ist.' },
    duschfleck: { stufe: 0, n: 'Es tropft beim Duschen', ort: [214, 126], preis: 680, frist: 4, klage: 'Immer wenn mein Mann duscht, tropft es unten in der Küche. Wenn ich bade, nie. Der Installateur wollte schon die Wand aufstemmen.', b: { dusche: 'nach sechs Minuten tropft es unten gefärbt durch', silik: 'in der Ecke der Dusche hat sich das Silikon vom Rand gelöst' }, loes: ['silineu'], warum: 'Nur beim Duschen und bei stehendem Zähler: Dann läuft Spritzwasser durch eine Fuge. Silikon ist eine Wartungsfuge und muss alle paar Jahre neu. Die Leitung in der Wand war dicht, Stemmen hätte nichts gebracht.' },
    regenfi: { stufe: 0, n: 'FI fliegt bei Regen', ort: [262, 164], preis: 560, frist: 4, klage: 'Bei schönem Wetter geht alles. Kaum regnet es, ist das ganze Haus dunkel. Ich hab den FI schon selber tauschen lassen!', b: { iso: 'Terrasse 0,04 MΩ, alle anderen Kreise über 200 MΩ' }, loes: ['kreisneu'], warum: 'Der FI ist gesund, er tut genau seine Arbeit: Über die nasse Außensteckdose fließt Strom zur Erde. Unter 1 MΩ ist ein Kreis nicht in Ordnung. Wer jeden Kreis einzeln misst, findet die Stelle sofort.' },
    vertauscht: { stufe: 1, n: 'Licht aus, wenn der Herd läuft', ort: [236, 150], preis: 640, frist: 4, klage: 'Seit der Renovierung fliegt der FI, aber nur wenn in der Küche etwas Großes läuft. Einzeln geht jedes Gerät einwandfrei.', b: { vertei: 'der Neutralleiter der Küche liegt auf der Schiene vom anderen FI' }, loes: ['nneu'], warum: 'Ein FI vergleicht, ob hin und zurück gleich viel Strom fließt. Hier geht er durch den einen FI hin und durch den anderen zurück, beide sehen einen Unterschied. Die Isolation ist dabei einwandfrei, deshalb findet man es nur im Verteiler.' },
    dachkalt: { stufe: 0, n: 'Oben bleibt die Heizung kalt', ort: [180, 60], preis: 880, frist: 4, klage: 'Der Heizkörper unterm Dach wird nur unten warm. Wir entlüften jede Woche, und jede Woche ist wieder Luft drin.', b: { druckh: '0,6 bar', entl: 'es zischt lange, dann kommt ein wenig Wasser', gefaess: 'aus dem Luftventil kommt Wasser', vorl: 'im Dach 48 °C hin, 24 °C zurück, sonst normal' }, loes: ['gefneu', 'entlueft'], warum: 'Kommt am Luftventil Wasser, ist die Membran im Ausdehnungsgefäß gerissen. Beim Aufheizen steigt der Druck dann zu hoch, das Sicherheitsventil lässt Wasser ab, und beim Abkühlen fehlt es oben. Entlüften allein hilft nur eine Woche.' },
    kinderz: { stufe: 0, n: 'Ein Heizkörper bleibt kalt', ort: [142, 100], preis: 260, frist: 3, klage: 'Nur im Kinderzimmer wird es nicht warm. Im Sommer war der Thermostat natürlich zu. Der Nachbar meint, wir brauchen eine neue Pumpe.', b: { vorl: 'Kinderzimmer 23 °C hin, 21 °C zurück, alle anderen normal', stift: 'im Kinderzimmer sitzt der Stift fest und kommt nicht hoch' }, loes: ['stiftf'], warum: 'Alle anderen Heizkörper sind heiß, also laufen Pumpe und Kessel. Steht ein Ventil monatelang zu, klebt der Stift fest. Mit der Zange vorsichtig bewegen, ein Tropfen Öl, fertig.' },
    ungleich: { stufe: 1, n: 'Unten Sauna, oben Eiskeller', ort: [180, 96], preis: 1450, frist: 5, klage: 'Im Wohnzimmer neben dem Kessel ist es zu heiß, oben im letzten Zimmer kommen wir nicht über 17 Grad. Der Druck passt, Luft ist keine drin.', b: { vorl: 'neben dem Kessel 62 °C hin, 58 °C zurück. Ganz hinten 41 °C hin, 27 °C zurück' }, loes: ['abgl'], warum: 'Vorne kommt das Wasser fast so heiß zurück, wie es hinfließt: Es rauscht einfach durch. Hinten bleibt zu wenig übrig. Beim Abgleich wird jedes Ventil so weit gedrosselt, dass jeder Heizkörper bekommt, was er braucht. Eine stärkere Pumpe macht nur mehr Lärm.' },
    treppenriss: { stufe: 1, n: 'Riss an der Hausecke', ort: [272, 120], preis: 7400, frist: 24, klage: 'Der Riss geht wie eine Treppe durch die Wand. Vor einem Jahr haben wir ihn zugespachtelt, jetzt ist er wieder da.', b: { riss: 'treppenförmig entlang der Fugen, unten 1 mm, oben 4 mm', gips: 'die Marke an der Hausecke ist gerissen', aussen: 'an der Hausecke ist das Fallrohr abgerissen, der Boden davor ist weich' }, loes: ['fallrohr', 'risszu'], warum: 'Treppenförmig und nach oben breiter heißt: Die Hausecke sinkt. Die Gipsmarke beweist, dass es weitergeht. Das Regenwasser aus dem kaputten Fallrohr hat den Boden unter dem Fundament aufgeweicht. Zuerst die Ursache, dann den Riss, sonst kommt er wieder.' },
    gestank: { stufe: 0, n: 'Es stinkt aus dem Gästebad', ort: [142, 156], preis: 540, frist: 4, klage: 'Im Gästebad riecht es nach Kanal. Wenn oben jemand spült, gluckert unten das Waschbecken. Mit Wasser nachgießen hält zwei Tage.', b: { siphon: 'im Gästebad leer', lueft: 'verstopft, darin sitzt ein altes Vogelnest' }, loes: ['belueft'], warum: 'Rauscht oben Wasser durch das Fallrohr, muss von oben Luft nachkommen. Ist die Lüftung zu, zieht der Sog das Wasser aus dem Geruchsverschluss. Nachfüllen hilft nur bis zur nächsten Spülung.' },
  };

  const ORT = ['Gmunden', 'Wels', 'Passau', 'Steyr', 'Linz', 'Traun', 'Ried', 'Landshut'], WER = ['Frau Huber', 'Herr Demir', 'Familie Egger', 'Frau Novak', 'Herr Pichler', 'Familie Lang', 'Frau Adeyemi', 'Herr Strobl'];
  const neuerFall = (id) => ({ art: 'fall', typ: 'fall', fall: id, n: FALL[id].n, kunde: wahl(WER), ort: wahl(ORT), jahr: ri(1932, 1998), frist: FALL[id].frist, preis: Math.round(FALL[id].preis * rnd(0.95, 1.1) / 10) * 10, a: {}, b: {}, taten: [], m: [], start: 0, kosten: 0 });
  window.Faelle = { PRUEFUNG, MASSNAHME, FALL, neuerFall };
})();
