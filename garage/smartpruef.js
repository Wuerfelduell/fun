/* Smart fortwo: welche Fehler der anderen Autos nicht zu ihm passen, dazu seine eigenen Prüfungen und Beschwerden.
   Das Feld sg am Fehler füttert die Messungen, siehe GESUND. Messwerte stehen darum nie von Hand in den Texten.
   Die Fehler stehen in smartfaelle.js, die Spiele in smartspiele.js. Lädt nach allen anderen Fehlerdateien. */
(() => {
  const { sm } = Smart, { eigen, nicht } = Sonder(sm, 'Smart'), komma = (v, n = 1) => v.toFixed(n).replace('.', ',');

  // ---------- Was von den anderen nicht passt ----------
  nicht(FEHLER, 'nwsensor flexleck kat_tot ladeschlauch suv rohrriss flexriss luefterstrom pumprelais stossratsch rostkotfl rostbogen gewindetot ruhestrom hauptsicherung'); // diese Teile hat er nicht, oder sie sitzen im SAM
  nicht(FEHLER, 'getrein getrtrocken motorlager limafest ritzelfest insp_kerzen3 ablasstropf oel_im_schacht zuvieloel geberstumm wapulager kerze turbo_tot'); // der Motor liegt hinten, hat sechs Kerzen und keine Ablassschraube: dafür gibt es eigene Fassungen
  nicht(FEHLER, 'delle knick gelbfleck spachtellos bombe hageldelle hagelalu hagelriss steinschlag restrost rosttuer rostklappe alublasen'); // außen ist alles aus Kunststoff, der bekommt weder Dellen noch Rost
  nicht(KLAGEN, 'rostblasen hagel');
  nicht(PROBEN, 'relaistausch pedal phase startsignal verdreh'); // die Relais sind auf der Platine verlötet, ein Kupplungspedal, einen Nockenwellengeber und ein Zweimassenschwungrad hat er nicht
  nicht(FEHLER, 'duesebruch');
  const dazu = (tabelle, ids) => ids.split(' ').forEach((id) => { const q = tabelle[id], alt = q.nur; if (alt) q.nur = (c) => sm(c) || alt(c); });
  dazu(PROBEN, 'gangohr getroel getrlager lastwechsel zahnbild lagerhand getrohr'); dazu(KLAGEN, 'getrlaut oeldruck');
  dazu(FEHLER, 'ringmuede schaftdicht pleuellager hauptlager pleuelkrumm kolbenfest lagerfest'); // im Motor sieht es innen aus wie bei den anderen
  eigen('motorkipp', { soll: 'Unter dem Boden vom Kofferraum neigt sich der Motor etwa einen Zentimeter und kommt weich zurück.' });
  eigen('wellenspiel', { need: ['lade.tik'] });
  eigen('oszinw', { soll: 'Das Signal der Kurbelwelle ist sauber und ohne Lücken, auch bei heißem Motor.', ok: 'Das Kurbelsignal ist lückenlos.' });
  eigen('ladedruck', { ok: 'Soll 0,8 bar, Ist 0,8 bar.' });
  eigen('lastwechsel', { soll: 'Jeder Gang bleibt drin, und im Display bleibt seine Zahl stehen.', ok: 'Jeder Gang bleibt drin.' });
  eigen('getrohr', { soll: 'Im Leerlauf surrt leise die Eingangswelle, sonst ist es fast still. Drückt der Aktuator die Kupplung auf, steht alles.' });
  eigen('gangohr', { soll: 'Sechs Gänge, aber nur drei Räderpaare: Der 1. und der 4. teilen sich eines, der 2. und der 5., der 3. und der 6. Danach geht es über das kleine Ritzel, Gänge 1 bis 3, oder über das große, Gänge 4 bis 6. Welche Gänge laut sind, sagt also, welche Räder es sind. In jedem Gang und auch im Stand: das Lager der Eingangswelle. Nur mit dem Tempo: Zwischenwelle oder Differential.', ok: 'In allen Gängen gleich leise, auch im Leerlauf.' });

  // ---------- Messwerte ----------
  /* zeigt    was bei „Bremse treten, Gang wählen“ geschieht, '' = der Gang kommt              speicher was im Speicher vom Getriebe steht
     ablauf   dasselbe für das Handspiel strichblick (smartspiele.js), dort sind die Zeichen erklärt
     stange   so weit fährt die Druckstange hinaus, in mm, 0 = gar nicht                      hebel    1 = der Ausrückhebel geht mit, 0 = er bleibt stehen
     ruck     1 = die Stange ruckt und quietscht                                              kraft    Vorspannung in Newton      luft  statt dessen Luft zwischen Stange und Hebel, in mm
     greift   Schleifpunkt in Prozent vom Weg, als Text: kein klarer Wert                     walze    was die Linie der Schaltwalze macht: '' luecke zappelt steht
     kabel    1 = drückt man auf den Kabelbaum, kommen und gehen die Striche                  zeit     Sekunden je Schaltvorgang  langsam  [Wechsel, Sekunden, Zusatz], wenn nur einer anders ist
     rutscht  1 = am Berg läuft die Drehzahl davon                                            bart     1 = Eisenspäne am Drehzahlgeber
     lern     Schritt, an dem das Anlernen abbricht, siehe LERN. 0 = es klappt                tle      Ventil der Teillastentlüftung: '' offen zu      kanal  1 = Entlüftung im Ventildeckel zugewachsen
     sam      wie die Stecker am SAM aussehen                                                 unten    wie die unteren drei Kerzen aussehen
     takt     1 = das Taktventil klopft am Tester      dose  was die Druckdose vom Wastegate macht: '' riss fest      ladeluft  Temperatur der Ladeluft im Stau, in °C
     marke    wo das Loch im Nockenrad steht, wenn Kolben 1 oben ist
     abs      Eintrag im ABS-Speicher     rad  Linie der Radsensoren: '' luecke aus matt      ring     wie der Zahnkranz hinten aussieht */
  const GESUND = { zeigt: '', ablauf: 'AM1', speicher: '', stange: 18, hebel: 1, ruck: 0, kraft: 50, luft: 0, greift: 42, walze: '', kabel: 0, zeit: .6, langsam: null, rutscht: 0, bart: 0, lern: 0, tle: '', kanal: 0, sam: '', unten: '', takt: 1, dose: '', ladeluft: 48, marke: '', abs: '', rad: '', ring: '' };
  /** Jemand war an Kupplung oder Schaltung, und angelernt ist noch nichts */
  const OFFEN = { zeigt: 'Drei Striche. Aktuator und Schaltmotor zucken nur kurz.', ablauf: 'am-', speicher: 'Kupplung und Gänge nicht angelernt.', greift: 'Kein Wert gespeichert.' };
  const werte = (j) => Object.assign({}, GESUND, j.lernAuf ? OFFEN : {}, ...Spiel.offene(j).map((v) => { const k = FEHLER[v.fehler].sg; return typeof k === 'function' ? k(Spiel.stelle(v)) : k || {}; }));
  const misst = (pid) => (c, v) => PROBEN[pid].befund(PROBEN[pid].mess(v.ganz || v), c);
  /** Wo das Anlernen abbricht. Der Schritt sagt, welches Stück der Kette nicht antwortet */
  const LERN = { 1: 'Abbruch bei Schritt 1 von 3: Die Schaltwalze findet ihre Anschläge nicht.', 2: 'Abbruch bei Schritt 2 von 3: Der Nullpunkt der Kupplung liegt außerhalb der Grenze.', 3: 'Abbruch bei Schritt 3 von 3: Der Schleifpunkt liegt außerhalb der Grenze.', 4: 'Das Programm startet nicht. Auf dem Schirm steht „Bremspedal treten“, und du trittst es schon.' };
  const daten = () => [['Schaltzeit', 'rund 0,6 s'], ['Vorspannung Aktuator', '50 N'], ['Schleifpunkt', 'neu um 40 %, Ende bei 75 %'], ['Zündkerzen', 'zwei je Zylinder, 22 Nm']];
  Object.assign(Smart, { werte, misst, GESUND, LERN, daten });

  const EIGENE = {
    // Kupplung und Schaltung
    strichblick: { name: 'Zündung an, Bremse treten, Gang wählen', min: 3, spiel: 'strichblick', soll: 'Im Display steht zuerst N, dann die Zahl vom Gang. Hinten surrt kurz der Aktuator und gleich danach der Schaltmotor. Drei Striche heißen: Irgendwo in dieser Kette hat der Computer nicht bekommen, was er erwartet.', befund: (d) => d.zeigt || 'N, dann 1. Hinten surrt es zweimal kurz.' },
    gangspeicher: { name: 'Speicher vom Getriebe auslesen', min: 8, tool: 'obd2', soll: 'Kupplung und Schaltung haben ihren eigenen Speicher. Er sagt, an welcher Stelle der Ablauf hängen blieb, aber nicht, welches Teil schuld ist.', befund: (d) => d.speicher || 'Nichts gespeichert.' },
    kupplwert: { name: 'Gelernten Schleifpunkt ablesen', min: 6, tool: 'obd2', soll: 'Mit neuer Kupplung greift er nach rund 40 Prozent vom Weg. Je dünner der Belag, desto später. Ab 75 Prozent gibt der Computer auf.', befund: (d) => (typeof d.greift === 'string' ? d.greift : `Die Kupplung greift bei ${d.greift} Prozent vom Weg.`) },
    aktblick: { name: 'Dem Aktuator zuschauen', min: 8, spiel: 'aktblick', soll: 'Einer schaltet vorn, der andere schaut hinten zu. Die Druckstange fährt rund 18 mm hinaus, und der Hebel in der Glocke geht vom ersten Millimeter an mit.', befund: (d) => (!d.stange ? 'Nichts rührt sich. Die Stange bleibt, wo sie ist.' : !d.hebel ? 'Die Stange fährt ganz hinaus, und der Hebel bleibt stehen.' : d.luft ? `Die ersten ${d.luft} mm fährt die Stange ins Leere. Erst dann geht der Hebel mit.` : d.ruck ? 'Die Stange fährt in kleinen Rucken hinaus und quietscht dabei. Der Hebel geht mit.' : `Die Stange fährt ${d.stange} mm hinaus, und der Hebel geht sofort mit.`) },
    federzug: { name: 'Vorspannung vom Aktuator messen', min: 10, spiel: 'federzug', soll: 'Mit 50 Newton soll er am Hebel anliegen, gemessen mit der Federwaage. Zu wenig, und die Stange fährt zuerst ins Leere. Zu viel, und die Kupplung wird nie ganz losgelassen.', befund: (d) => (!d.hebel ? 'Die Waage bleibt bei null. Die Stange findet am Hebel keinen Halt.' : d.luft ? `Gar keine. Zwischen Stange und Hebel sind ${d.luft} mm Luft.` : `${d.kraft} Newton.`) },
    walzensignal: { name: 'Stellung der Schaltwalze mitlesen', min: 10, tool: 'obd2', spiel: 'walzensignal', soll: 'Die Walze dreht einmal von R über N bis zum 6. Gang. Die Linie steigt dabei in acht gleichmäßigen Stufen und reißt nirgends ab.', befund: (d) => ({ luecke: 'Zwischen dem 2. und dem 3. Gang fällt die Linie auf null. Dreht die Walze zurück, reißt sie an derselben Stelle wieder ab.', zappelt: 'Die Linie zappelt, einmal hier, einmal dort. Zwei Durchläufe sehen nie gleich aus.', steht: 'Eine waagrechte Linie. Die Walze bewegt sich nicht.' }[d.walze] || 'Acht saubere Stufen, kein Ausreißer.') },
    kabeldruck: { name: 'Kabelbaum am Getriebe Stück für Stück drücken', min: 8, spiel: 'kabeldruck', soll: 'Einer schaut ins Display, der andere drückt und biegt den Strang vom Stecker bis zum Motor. Ändert sich dabei etwas, ist man an der kranken Stelle.', befund: (d) => (d.kabel ? 'Hinter dem Luftschacht: Drückst du dort, kommen die drei Striche. Lässt du los, sind sie weg.' : 'Egal, wo du drückst, es ändert sich nichts.') },
    schaltuhr: { name: 'Schaltzeiten stoppen', min: 15, muss: 'fahren', spiel: 'schaltuhr', soll: 'Vom Wegnehmen der Kraft bis zum nächsten Zug vergehen rund 0,6 Sekunden. Gemütlich ist er also auch gesund. Wichtig ist, ob alle Wechsel gleich lang dauern.', befund: (d) => (d.langsam ? `Alle Wechsel dauern rund ${komma(d.zeit)} Sekunden. Nur ${d.langsam[0]} sind es ${komma(d.langsam[1])}${d.langsam[2] ? `, und ${d.langsam[2]}` : ''}.` : `Jeder Wechsel dauert rund ${komma(d.zeit)} Sekunden.`) },
    bergprobe: { name: 'Im 4. Gang am Berg Vollgas geben', min: 12, muss: 'fahren', soll: 'Drehzahl und Tempo steigen miteinander. Läuft die Drehzahl davon, rutscht die Kupplung.', befund: (d) => (d.rutscht ? 'Die Drehzahl springt auf 5000, und das Tempo bleibt. Dazu riecht es verbrannt.' : 'Drehzahl und Tempo steigen miteinander.') },
    drehzblick: { name: 'Drehzahlgeber am Getriebe ansehen', min: 5, need: ['kupplung.drehz'], altteil: 1, soll: 'Ein kleiner Magnet mit einer Spule. Er schaut auf die Zähne im Getriebe, und seine Spitze soll sauber sein.', befund: (d) => (d.bart ? 'An der Spitze hängt ein Bart aus feinen Eisenspänen.' : 'Die Spitze ist sauber, nur ein Film Öl.') },
    // Motor: Entlüftung und die versteckten Kerzen
    tleblasen: { name: 'Ventil der Teillastentlüftung durchblasen', min: 4, need: ['motor.tle'], altteil: 1, soll: 'Vom Motor zur Ansaugung geht die Luft durch, zurück sperrt es. Lässt es in beide Richtungen durch, drückt der Turbo ins Kurbelgehäuse. Sperrt es in beide, kann der Druck nicht heraus.', befund: (d) => ({ offen: 'Die Luft geht in beide Richtungen durch.', zu: 'Es geht in keine Richtung Luft durch.' }[d.tle] || 'Hin geht die Luft durch, zurück sperrt es.') },
    kanalblick: { name: 'Entlüftung im Ventildeckel ansehen', min: 5, need: ['kopf.entl'], altteil: 1, soll: 'Unter dem kleinen Deckel liegt der Kanal, durch den das Kurbelgehäuse ausatmet. Er ist frei, man sieht das blanke Metall.', befund: (d) => (d.kanal ? 'Zugewachsen mit hartem, schwarzem Öl. Durch die Mitte passt kein Streichholz.' : 'Frei, nur ein dünner Film Öl.') },
    kerzenunten: { name: 'Die unteren drei Kerzen herausdrehen und ansehen', min: 12, tool: 'kerzen', need: ['motor.ukabel'], soll: 'Jeder Zylinder hat zwei Kerzen. Hellbraun sollen beide sein, mit scharfen Kanten an den Elektroden. An die unteren kommt man erst, wenn Heckverkleidung und Pralldämpfer herunten sind.', befund: (d) => d.unten || 'Alle drei hellbraun, mit scharfen Kanten.' },
    // Ladedruck und Steuerkette
    taktprobe: { name: 'Taktventil vom Tester ansteuern lassen', min: 5, tool: 'obd2', soll: 'Der Tester schaltet das Ventil ein paar Mal in der Sekunde, und man hört es klopfen. Es lässt einen Teil vom Druck ab, der zur Druckdose will. So bleibt die Klappe am Turbo länger zu, und der Ladedruck darf höher steigen.', befund: (d) => (d.takt ? 'Es klopft im Takt vom Tester.' : 'Es bleibt still. Am Stecker liegt Strom an.') },
    dosenprobe: { name: 'Druckdose am Turbo mit der Handpumpe prüfen', min: 8, tool: 'vakuum', soll: 'Die Pumpe kann auch Druck machen. Bei rund 0,4 bar fängt die Stange an, sich zu bewegen, und der Druck bleibt stehen. Dann geht auch die Klappe im Turbo auf.', befund: (d) => ({ riss: 'Der Zeiger fällt sofort wieder auf null, und die Stange rührt sich nicht.', fest: 'Der Druck hält, aber die Stange rührt sich nicht. Von Hand geht der Hebel am Turbo auch nicht.' }[d.dose] || 'Bei 0,4 bar bewegt sich die Stange, und der Druck hält.') },
    luftwarm: { name: 'Ladeluft messen, nach zehn Minuten im Stau', min: 20, tool: 'obd2', muss: 'fahren', soll: 'Der Turbo macht die Luft heiß, der Ladeluftkühler kühlt sie wieder. Hinten im Motorraum gibt es kaum Fahrtwind, darum hilft im Stau ein Lüfter. Unter 60 °C ist alles gut.', befund: (d) => `${d.ladeluft} °C.` },
    markenloch: { name: 'Zylinder 1 auf OT drehen, Nockenrad ansehen', min: 20, need: ['kopf.deckel'], soll: 'Steht Kolben 1 ganz oben, zeigt der Pfeil am Nockenrad nach oben, und sein kleines Loch steht halb über der Kante vom Zylinderkopf.', befund: (d) => d.marke || 'Der Pfeil zeigt nach oben, das Loch steht halb über der Kante.' },
    // SAM und ABS
    samblick: { name: 'Stecker am SAM abziehen und ansehen', min: 15, need: ['sich.deckel'], soll: 'Alle Kontakte sind blank und trocken. Grüne Krümel kommen von Wasser. Es rinnt an der Scheibe oder von der Klimaanlage herunter.', befund: (d) => d.sam || 'Blank und trocken.' },
    absspeicher: { name: 'Speicher vom ABS auslesen', min: 8, tool: 'obd2', soll: 'Er nennt das Rad. Ob dort der Sensor, das Kabel oder der Zahnkranz schuld ist, sagt er nicht.', befund: (d) => d.abs || 'Nichts gespeichert.' },
    radsignal: { name: 'Alle vier Radsensoren beim Fahren mitlesen', min: 15, tool: 'obd2', muss: 'fahren', spiel: 'radsignal', soll: 'Vier gleiche Linien. Fehlt bei jeder Umdrehung ein Zacken, fehlt auch am Zahnkranz einer. Bleibt eine Linie flach, kommt vom Sensor nichts.', befund: (d) => ({ luecke: 'Hinten links fällt die Linie bei jeder Umdrehung einmal kurz auf null.', aus: 'Vorn links kommt gar nichts, die anderen drei sind gleich.', matt: 'Vorn links ist die Linie nur halb so hoch, und unter 20 km/h verschwindet sie ganz.' }[d.rad] || 'Vier gleiche Linien.') },
    absringblick: { name: 'Zahnkranz auf der Antriebswelle ableuchten', min: 8, soll: '42 Zähne, keiner fehlt, und der Ring sitzt satt auf der Welle.', befund: (d) => d.ring || 'Alle 42 Zähne sind da, kein Riss.' },
  };
  Object.values(EIGENE).forEach((p) => { p.nur = sm; p.mess = werte; });
  Object.assign(PROBEN, EIGENE);
  /** Baukasten für Fehler mit dem Feld sg: Was eine Prüfung seinetwegen anders zeigt als am gesunden Auto, trägt er von selbst in b ein */
  const fall = (f) => {
    const krank = { ...GESUND, ...(typeof f.sg === 'function' ? f.sg(1) : f.sg) }, b = {};
    Object.entries(EIGENE).forEach(([pid, p]) => { if (p.befund(krank) !== p.befund(GESUND)) b[pid] = misst(pid); });
    return { nur: sm, ...f, b: { ...b, ...f.b } };
  };
  Smart.fall = fall;

  // ---------- Beschwerden ----------
  const auch = (id, ...proben) => KLAGEN[id].proben.push(...proben.filter((p) => !KLAGEN[id].proben.includes(p)));
  auch('ruckelt', 'kerzenunten', 'tleblasen'); auch('oelfresser', 'tleblasen', 'kanalblick'); auch('oelleck', 'tleblasen', 'kanalblick'); auch('drehtnur', 'samblick'); auch('blinker', 'samblick'); auch('inspektion', 'kerzenunten'); auch('klopft', 'getrlager');
  auch('ladedruck', 'taktprobe', 'dosenprobe', 'luftwarm'); auch('kat', 'tleblasen'); auch('rasselt', 'markenloch');

  Object.assign(KLAGEN, {
    dreistriche: { lvl: 3, kurz: 'Drei Striche statt dem Gang', nur: sm, sagt: ['Da stehen nur noch drei Striche, und er rührt sich nicht. Ist das ein Morsezeichen?', 'Gestern ist er noch gefahren. Heute früh drei Striche im Display, und der Anlasser macht keinen Mucks.', 'Er ist mit dem Abschleppwagen gekommen. Der Fahrer hat ihn fast in die Hosentasche gesteckt.'],
      proben: ['strichblick', 'gangspeicher', 'ruhe', 'pedalschalter', 'lichtrunde', 'aktblick', 'federzug', 'kupplwert', 'walzensignal', 'kabeldruck', 'obd'], offen: 'Bremse treten, Gang wählen: Da stehen noch immer drei Striche.',
      buch: 'Der Smart hat kein Kupplungspedal. Ein Computer kuppelt und schaltet mit zwei Elektromotoren: Der Aktuator drückt über eine Stange auf den Hebel der Kupplung. Der Schaltmotor dreht eine Walze, und die Walze schiebt der Reihe nach die Gänge hinein. Drei Striche heißen nur, dass irgendwo in dieser Kette etwas nicht so antwortet wie erwartet. Man geht sie Glied für Glied durch. Weiß der Computer, dass jemand bremst? Fährt der Aktuator? Geht der Hebel mit? Dreht sich die Walze, und meldet ihr Geber, wo sie steht? Solange die Striche dastehen, bekommt auch der Anlasser keinen Strom. Und nach jeder Arbeit an der Kette muss der Computer neu lernen, wo die Kupplung greift und wo die Gänge sitzen.' },
    schaltaerger: { lvl: 3, kurz: 'Schaltung macht Ärger', nur: sm, sagt: ['Beim Schalten nicken wir alle mit dem Kopf. Die Kinder finden es lustig, ich nicht.', 'Zwischen zwei Gängen könnte ich einen Kaffee trinken.'],
      proben: ['probefahrt', 'schaltuhr', 'gangspeicher', 'kupplwert', 'bergprobe', 'aktblick', 'federzug', 'drehzblick', 'lastwechsel', 'getrlager', 'uv', 'getroel', 'zahnbild'], offen: 'Er fährt. Aber beim Schalten macht er noch immer seltsame Sachen.',
      buch: 'Für jeden Gang braucht dieses Getriebe gut eine halbe Sekunde, und so lang zieht nichts. Ein kleiner Nicker ist also normal. Zählt man die Zeit mit, zeigt sich, ob alle Wechsel gleich lang dauern. Sind alle langsam, liegt es an dem, was sie gemeinsam haben: Aktuator, Vorspannung, Kupplung. Ist nur einer langsam, sitzt es im Getriebe, an genau der Muffe, die dabei schiebt. Und am Berg im 4. Gang zeigt sich, ob die Kupplung überhaupt hält.' },
    abslampe: { lvl: 2, kurz: 'ABS-Lampe leuchtet', nur: sm, sagt: ['Die gelbe Lampe mit ABS drauf geht nicht mehr aus. Bremsen tut er aber.', 'Kurz vor der Ampel rattert das Pedal, obwohl es trocken ist. Und jetzt leuchtet auch noch was.'],
      proben: ['absspeicher', 'radsignal', 'absringblick', 'probefahrt', 'pedalgefuehl', 'bremsfluessig'], offen: 'Er bremst. Aber die gelbe Lampe leuchtet noch.',
      buch: 'An jedem Rad sitzt ein Sensor und schaut auf einen Kranz aus Zähnen. Aus den Zacken rechnet der Computer, wie schnell sich das Rad dreht. Bleibt eines plötzlich stehen, lässt er dort kurz Bremsdruck ab, damit es wieder rollt. Fehlt ein Signal, schaltet er das ABS ab und zündet die Lampe. Gebremst wird trotzdem, nur blockieren die Räder dann wie früher. Ein gerissener Kranz ist gemein: Bei jeder Umdrehung fehlt ein Zahn, und der Computer glaubt kurz, das Rad steht. Dann rattert das Pedal beim sanften Bremsen vor der Ampel.' },
  });
})();
