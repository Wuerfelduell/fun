/* Waren, Kunden, Lkw, Fahrer, Ausbauten, Ereignisse, Ziele. */
(() => {
  // r: Reihen auf der Ladefläche (11 Reihen zu je 3 Paletten), t: Tonnen, w: Preis im Verhältnis, k: Kunde, von: typische Ladeorte
  const WAREN = {
    papier: { name: 'Papierrollen', auf: 'plane', r: [8, 11], t: [20, 24], w: 1, k: 'wackel' },
    klopapier: { name: 'Klopapier', auf: 'plane', r: [6, 11], t: [4, 7], w: 1, k: 'wackel' },
    moebel: { name: 'Möbel', auf: 'plane', r: [4, 9], t: [3, 8], w: 1.05, k: 'wackel' },
    waschm: { name: 'Waschmaschinen', auf: 'plane', r: [4, 8], t: [6, 11], w: 1, k: 'wackel' },
    daemm: { name: 'Dämmwolle', auf: 'plane', r: [9, 11], t: [2, 4], w: 0.95, k: 'wackel' },
    coil: { name: 'Stahlcoil', auf: 'plane', r: [3, 3], t: [18, 24], w: 1.1, k: 'blech', von: ['LNZ', 'KTW', 'TRS', 'HAN'] },
    traeger: { name: 'Stahlträger', auf: 'plane', r: [5, 7], t: [16, 23], w: 1.05, k: 'blech', von: ['LNZ', 'KTW', 'BRQ', 'GRZ'] },
    teile: { name: 'Autoteile', auf: 'plane', r: [3, 7], t: [4, 10], w: 1.15, k: 'blech', von: ['STR', 'GRZ', 'MUC', 'BTS', 'LNZ'] },
    dosen: { name: 'Dosentomaten', auf: 'plane', r: [5, 9], t: [13, 22], w: 1, k: 'oma', von: ['BLQ', 'VRN', 'TRS'] },
    fliesen: { name: 'Fliesen', auf: 'plane', r: [4, 7], t: [14, 23], w: 1, k: 'oma', von: ['BLQ', 'VRN', 'WIE'] },
    grab: { name: 'Grabsteine', auf: 'plane', r: [2, 4], t: [8, 16], w: 1.1, k: 'oma' },
    zwerge: { name: 'Gartenzwerge', auf: 'plane', r: [2, 6], t: [2, 7], w: 1.1, k: 'oma' },
    bier: { name: 'Bier', auf: 'plane', r: [5, 11], t: [12, 24], w: 1.05, k: 'prost', von: ['MUC', 'PRG', 'SBG', 'NUE', 'LNZ'] },
    wasser: { name: 'Mineralwasser', auf: 'plane', r: [6, 11], t: [16, 24], w: 0.95, k: 'prost' },
    lack: { name: 'Lackdosen', auf: 'plane', r: [2, 6], t: [3, 11], w: 1.4, k: 'bumm', adr: 1 },
    feuer: { name: 'Feuerwerk', auf: 'plane', r: [2, 5], t: [2, 6], w: 1.6, k: 'bumm', adr: 1 },
    pizza: { name: 'Tiefkühlpizza', auf: 'kuehl', r: [5, 11], t: [6, 14], w: 1.35, k: 'frost' },
    joghurt: { name: 'Joghurt', auf: 'kuehl', r: [4, 9], t: [7, 18], w: 1.35, k: 'frost', von: ['SBG', 'MUC', 'INN', 'LNZ'] },
    obst: { name: 'Pfirsiche', auf: 'kuehl', r: [5, 11], t: [8, 18], w: 1.35, k: 'frost', von: ['VRN', 'BLQ', 'MIL'] },
    blumen: { name: 'Schnittblumen', auf: 'kuehl', r: [3, 7], t: [1, 4], w: 1.45, k: 'frost', von: ['HAM', 'HAN', 'VRN'] },
    speck: { name: 'Speck', auf: 'kuehl', r: [2, 6], t: [4, 12], w: 1.4, k: 'frost', von: ['INN', 'GRZ', 'VIL', 'BLQ'] },
    milch: { name: 'Milch', auf: 'tank', r: [11, 11], t: [22, 25], w: 1.45, k: 'prost' },
    wein: { name: 'Wein', auf: 'tank', r: [11, 11], t: [20, 25], w: 1.55, k: 'prost', von: ['VRN', 'BUD', 'TRS', 'WIE', 'GRZ'] },
    schoko: { name: 'Flüssigschokolade', auf: 'tank', r: [11, 11], t: [18, 24], w: 1.65, k: 'oma' },
    benzin: { name: 'Benzin', auf: 'tank', r: [11, 11], t: [22, 25], w: 1.75, k: 'bumm', adr: 1, von: ['TRS', 'HAM', 'WIE', 'BTS', 'LEJ'] },
    bagger: { name: 'Bagger', auf: 'tief', r: [11, 11], t: [18, 26], w: 1.75, k: 'gigant' },
    boot: { name: 'Segelboot', auf: 'tief', r: [11, 11], t: [8, 16], w: 1.85, k: 'gigant', von: ['HAM', 'TRS', 'ZRH', 'BUD'] },
    trafo: { name: 'Transformator', auf: 'tief', r: [11, 11], t: [22, 26], w: 1.9, k: 'gigant', von: ['LNZ', 'NUE', 'BER', 'GRZ'] },
    saurier: { name: 'Dinosaurierskelett', auf: 'tief', r: [11, 11], t: [6, 10], w: 2.1, k: 'gigant' },
  };
  const KUNDEN = {
    blech: { name: 'Blech & Söhne', farbe: '#5a6b7c' }, wackel: { name: 'Möbel Wackel', farbe: '#b2622a' }, oma: { name: 'Omas Vorrat', farbe: '#b8405e' },
    prost: { name: 'Zisch & Prost', farbe: '#b98a12' }, frost: { name: 'Frostig', farbe: '#2c86b8' }, bumm: { name: 'Bumm Chemie', farbe: '#7a4bb0' }, gigant: { name: 'Gigant Kran', farbe: '#2f7f52' },
  };
  const AUFLIEGER = {
    plane: { name: 'Plane', text: 'Für alles auf Paletten. Wird von der Seite entladen, die Reihenfolge ist egal.', woche: 0, leer: [1.6, 5.2] },
    kuehl: { name: 'Kühler', text: 'Für Kühlware und auch für Paletten. Entladen geht nur von hinten.', woche: 140, leer: [2, 5.9] },
    tank: { name: 'Tank', text: 'Nur Flüssiges, immer eine ganze Ladung. Gut bezahlt, zurück oft leer.', woche: 220, leer: [1.4, 4.6] },
    tief: { name: 'Tieflader', text: 'Schwere Einzelstücke. Seltene Aufträge, sehr gut bezahlt.', woche: 260, leer: [2.4, 6.4] },
  };
  // l: Diesel auf 100 km bei halber Ladung, robust: wie langsam er verschleißt
  const LKW = {
    rost: { name: 'Rostlaube', text: 'Säuft und bleibt gern stehen. Dafür fast geschenkt.', woche: 220, l: 34, zustand: 62, robust: 0.75, gesamt: 40 },
    pferd: { name: 'Arbeitspferd', text: 'Macht seine Kilometer und keinen Ärger.', woche: 480, l: 29, zustand: 90, robust: 1, gesamt: 40 },
    chrom: { name: 'Chromschiff', text: 'Sparsam, zäh, und Kunden zahlen 4 % mehr.', woche: 820, l: 25, zustand: 100, robust: 1.7, gesamt: 40, bonus: 0.04 },
    strom: { name: 'Stromer', text: 'Kaum Maut, billiger Strom, darf 42 Tonnen. Nach 500 km am Tag ist der Akku leer.', woche: 1050, l: 0, strom: 0.27, zustand: 100, robust: 1.6, gesamt: 42, maxKm: 500 },
  };
  // haut, haar, bart usw. sind fürs Bild
  const FAHRER = {
    gitti: { name: 'Gitti', lohn: 880, kann: 'adr', text: 'Hat den Gefahrgutschein. Darf Benzin, Lack und Feuerwerk.', b: { haut: '#f0c3a0', haar: '#d9742c', frisur: 'dutt', brille: 1 } },
    ferdl: { name: 'Ferdl', lohn: 760, kann: 'sitz', text: 'Eiserner Hintern: darf dreimal pro Woche 10 Stunden fahren.', b: { haut: '#eab38c', haar: '#8d8d8d', frisur: 'glatze', bart: 'schnauz' } },
    milena: { name: 'Milena', lohn: 860, kann: 'spar', text: 'Fährt vorausschauend: 12 % weniger Verbrauch.', b: { haut: '#f3cfb2', haar: '#4a2c1c', frisur: 'zopf' } },
    kurti: { name: 'Kurti', lohn: 780, kann: 'blei', text: 'Bleifuß: 7 % schneller, 8 % mehr Diesel.', b: { haut: '#eab892', haar: '#e3b34c', frisur: 'vokuhila', brille: 2 } },
    ayse: { name: 'Ayşe', lohn: 850, kann: 'stapler', text: 'Staplerprofi: lädt und entlädt fast doppelt so schnell.', b: { haut: '#dba57c', haar: '#241a1c', frisur: 'locken' } },
    branko: { name: 'Branko', lohn: 820, kann: 'kennt', text: 'Kennt jeden Beamten. Halb so viele Kontrollen.', b: { haut: '#e2ab82', haar: '#2a2220', frisur: 'kurz', bart: 'voll' } },
    lois: { name: 'Lois', lohn: 830, kann: 'schraub', text: 'Schraubt selbst: Pannen kosten ihn nur eine Stunde.', b: { haut: '#f0bf9c', haar: '#7b5230', frisur: 'kappe', bart: 'schnauz' } },
    hanni: { name: 'Hanni', lohn: 800, kann: 'frueh', text: 'Steht um 4 Uhr auf und fährt zwei Stunden vor allen anderen los.', b: { haut: '#f4d0b4', haar: '#e8e2d8', frisur: 'dutt' } },
    dragana: { name: 'Dragana', lohn: 840, kann: 'charme', text: 'Charmant an der Rampe: Pünktliches zählt beim Kunden doppelt.', b: { haut: '#ecb993', haar: '#7c1f2f', frisur: 'locken', brille: 1 } },
    piotr: { name: 'Piotr', lohn: 700, kann: 'genuegsam', text: 'Billig und genügsam. Will nie heim.', b: { haut: '#f3c8a8', haar: '#c79a4e', frisur: 'kurz' } },
    resi: { name: 'Resi', lohn: 870, kann: 'trink', text: 'Bekommt bei jeder pünktlichen Lieferung 60 € Trinkgeld für die Kassa.', b: { haut: '#eebb96', haar: '#3b2a4d', frisur: 'zopf' } },
    gustl: { name: 'Gustl', lohn: 720, kann: 'schnarch', text: 'Fährt solide. Kann sonst nichts, sagt er selbst.', b: { haut: '#eab08a', haar: '#5d4632', frisur: 'kappe', bart: 'voll' } },
    fatima: { name: 'Fatima', lohn: 890, kann: 'adr', text: 'Hat den Gefahrgutschein. Darf Benzin, Lack und Feuerwerk.', b: { haut: '#c98f66', haar: '#1f1a2e', frisur: 'tuch' } },
    jean: { name: 'Jean', lohn: 810, kann: 'spar', text: 'Fährt vorausschauend: 12 % weniger Verbrauch.', b: { haut: '#8a5a3c', haar: '#1c1512', frisur: 'kurz', brille: 1 } },
    uschi: { name: 'Uschi', lohn: 790, kann: 'blei', text: 'Bleifuß: 7 % schneller, 8 % mehr Diesel.', b: { haut: '#f2c4a2', haar: '#f0d774', frisur: 'locken', brille: 2 } },
    zoltan: { name: 'Zoltán', lohn: 740, kann: 'sitz', text: 'Eiserner Hintern: darf dreimal pro Woche 10 Stunden fahren.', b: { haut: '#e5b48e', haar: '#222', frisur: 'vokuhila', bart: 'schnauz' } },
  };
  const AUSBAU = {
    stern: { name: 'Neue Lackierung', text: 'Schaut nach etwas aus. Alle Kunden zahlen 6 % mehr.', preis: 1800 },
    werk: { name: 'Eigene Werkstatt', text: 'Wer daheim übernachtet, steht am Morgen repariert da. Gratis.', preis: 1400 },
    tank: { name: 'Hoftank', text: 'Diesel bunkern, wenn er billig ist. Bis 5000 Liter.', preis: 400 },
    anwalt: { name: 'Hausanwalt', text: 'Halbiert jede Strafe.', preis: 900 },
    dispo: { name: 'Disponentin', text: 'Weiß heute schon, was morgen an die Börse kommt.', preis: 1300 },
    hof: { name: 'Hof vergrößern', text: 'Platz für zwei Lkw mehr.', preis: [3500, 8000, 15000], nurSolo: 1 },
  };

  /* Ereignisse unterwegs. x: geld(betrag, art), zeit(h), zustand(±), chance(p), treue(±), text. Jede Antwort gibt den Ausgang zurück. */
  const EREIGNISSE = {
    stau: { titel: 'Stau', wo: (c) => !c.berg, text: (c) => `Auf der ${c.strasse} steht alles. Im Radio sagen sie zwei Stunden.`, wahl: [
      ['Stehen bleiben', 'kostet 2 Stunden', (x) => { x.zeit(2); return 'Zwei Stunden, drei Hörbücher, ein leeres Sackerl Chips.'; }],
      ['Über die Dörfer', '70 % schneller, 30 % kracht es', (x) => { if (x.chance(0.7)) { x.zeit(0.8); return 'Durch vier Ortschaften gezwängt. Nur 50 Minuten verloren.'; } x.zeit(1.5); x.geld(-420, 'strafe'); return 'Der Balkon war niedriger als gedacht. 420 € für neue Geranien samt Balkon.'; }],
    ] },
    block: { titel: 'Blockabfertigung', wo: (c) => c.grenze, text: () => 'An der Grenze lassen sie nur 100 Lkw pro Stunde durch. Du bist Nummer 214.', wahl: [
      ['Anstellen', 'kostet 2 Stunden', (x) => { x.zeit(2); return 'Irgendwann warst du dran.'; }],
      ['Schleichweg', 'verboten, 33 % erwischt', (x) => { if (x.chance(0.667)) { x.zeit(0.5); return 'Niemand hat etwas gesehen. Außer den Kühen.'; } x.zeit(1.5); x.geld(-550, 'strafe'); return 'Hinter der Kurve stand die Polizei. 550 €.'; }],
    ] },
    schnitzel: { titel: 'Schnitzelwette', wo: () => 1, text: (c) => `Im Rasthaus: Wer das Zwei-Kilo-Schnitzel schafft, bekommt 600 €. Einsatz 200 €. ${c.fahrer} schaut hungrig.`, wahl: [
      ['Aufessen!', '50 %: plus 600 € oder minus 200 €', (x) => { x.zeit(0.5); if (x.chance(0.5)) { x.geld(600, 'extra'); return 'Weg war es. Samt Petersilie. 600 € und ein Foto an der Wand.'; } x.geld(-200, 'extra'); return 'Beim letzten Bissen aufgegeben. 200 € und Bauchweh.'; }],
      ['Weiterfahren', 'kostet nichts', () => 'Vernünftig. Und fad.'],
    ] },
    karten: { titel: 'Kartenrunde am Rastplatz', wo: () => 1, text: () => 'Drei Kollegen mit Campingtisch. „Spielst mit? Nur um ein bisserl was."', wahl: [
      ['500 € setzen', '47 % Gewinn', (x) => { x.zeit(0.75); if (x.chance(0.47)) { x.geld(500, 'extra'); return 'Vier Könige. 500 € gewonnen.'; } x.geld(-500, 'extra'); return 'Der mit dem Campingtisch hatte ein Ass zu viel. 500 € weg.'; }],
      ['100 € setzen', '47 % Gewinn', (x) => { x.zeit(0.75); if (x.chance(0.47)) { x.geld(100, 'extra'); return '100 € gewonnen.'; } x.geld(-100, 'extra'); return '100 € verloren. Dafür gab es Kaffee.'; }],
      ['Nein danke', 'kostet nichts', () => 'Einer hat dir noch lange nachgewinkt.'],
    ] },
    beiladung: { titel: 'Drei Kisten ohne Papiere', wo: () => 1, text: () => 'Ein Mann im Trainingsanzug: „Nimmst das mit? 700 € bar. Nicht aufmachen."', wahl: [
      ['Mitnehmen', '700 €, 25 % kontrolliert', (x) => { if (x.chance(0.75)) { x.geld(700, 'extra'); return 'Abgegeben, kassiert, nie wieder davon geredet.'; } x.zeit(1); x.geld(-900, 'strafe'); return 'Der Zoll fand 4000 gefälschte Kuckucksuhren. 900 € Strafe.'; }],
      ['Sicher nicht', 'kostet nichts', () => 'Er hat schon den nächsten gefragt.'],
    ] },
    kollege: { titel: 'Kollege mit Panne', wo: () => 1, text: () => 'Am Pannenstreifen winkt einer. Keilriemen gerissen.', wahl: [
      ['Helfen', 'kostet 1 Stunde', (x) => { x.zeit(1); if (x.chance(0.6)) { x.geld(450, 'extra'); return 'Er fuhr für einen Juwelier. 450 € Dankeschön.'; } x.treue(1); return 'Er hat dich beim Kunden gelobt. Das zählt wie eine pünktliche Lieferung.'; }],
      ['Hupen und vorbei', 'kostet nichts', () => 'Er hat zurückgewinkt. Mit einem Finger.'],
    ] },
    reifen: { titel: 'Reifenplatzer', wo: () => 1, text: () => 'Peng. Hinten links hängt nur noch Gummisalat.', wahl: [
      ['Pannendienst', '520 €, 1 Stunde', (x) => { x.zeit(1); x.geld(-520, 'reparatur'); return 'Neuer Reifen, neuer Freund beim Pannendienst.'; }],
      ['Selbst wechseln', 'kostet 2,5 Stunden', (x) => { x.zeit(2.5); return 'Schwarze Hände, stolzes Gesicht.'; }],
      ['Auf fünf Reifen weiter', '50 %, dass es schiefgeht', (x) => { if (x.chance(0.5)) { x.zustand(-6); return 'Gehalten! Der Lkw zieht jetzt leicht nach links.'; } x.zeit(2); x.zustand(-12); x.geld(-780, 'reparatur'); return 'Der zweite Reifen ging mit. 780 € und zwei Stunden.'; }],
    ] },
    schafe: { titel: 'Schafe auf der Autobahn', wo: () => 1, text: () => 'Vierzig Stück. Keines hat es eilig.', wahl: [
      ['Warten', 'kostet 1 Stunde', (x) => { x.zeit(1); return 'Ein Hund kam, bellte zweimal, fertig.'; }],
      ['Selbst treiben', '50 %, dass es schneller geht', (x) => { if (x.chance(0.5)) { x.zeit(0.3); x.geld(150, 'extra'); return 'Du kannst das! Der Schäfer gab dir 150 €.'; } x.zeit(1.5); return 'Jetzt stehen sie auf beiden Fahrbahnen.'; }],
    ] },
    diesel: { titel: 'Diesel vom Kumpel', wo: (c) => !c.strom, text: () => 'Ein Kanister-Karli verkauft billig: „Volltanken, 300 € gespart, frag nicht."', wahl: [
      ['Volltanken', 'spart 300 €, 25 % Motorschaden', (x) => { x.geld(300, 'extra'); if (x.chance(0.75)) return 'War wirklich Diesel. 300 € gespart.'; x.zustand(-22); return 'War überwiegend Frittierfett. Der Motor hustet und riecht nach Pommes.'; }],
      ['Lieber nicht', 'kostet nichts', () => 'Karli zuckt mit den Schultern.'],
    ] },
    schnee: { titel: 'Schnee am Pass', wo: (c) => c.berg, text: (c) => `Auf der ${c.strasse} liegt Schnee. Ketten anlegen?`, wahl: [
      ['Ketten anlegen', 'kostet 1 Stunde', (x) => { x.zeit(1); return 'Kalte Finger, sicher drüben.'; }],
      ['Geht schon so', '33 %, dass du hängst', (x) => { if (x.chance(0.667)) return 'Drüber gerutscht wie auf Butter.'; x.zeit(3); x.geld(-250, 'reparatur'); return 'Quergestanden. Drei Stunden und 250 € für den Schneepflug.'; }],
    ] },
    kuehl: { titel: 'Kühlung spinnt', wo: (c) => c.kuehl, text: () => 'Das Kühlaggregat brummt eine Melodie. Minus 18 ist es hinten nicht mehr.', wahl: [
      ['Techniker rufen', '380 €, 1 Stunde', (x) => { x.zeit(1); x.geld(-380, 'reparatur'); return 'Eine Sicherung um 80 Cent. Anfahrt extra.'; }],
      ['Dagegentreten', '50 %, dass die Ware antaut', (x) => { if (x.chance(0.5)) return 'Ein Tritt, ein Rülpser, es kühlt wieder.'; x.verdorben(0.4); return 'Hinten tropft es. Der Kunde zahlt 40 % weniger.'; }],
    ] },
    navi: { titel: 'Das Navi sagt links', wo: () => 1, text: () => '„In 200 Metern scharf links abbiegen." Links ist ein Feldweg.', wahl: [
      ['Dem Navi glauben', '50 % Abkürzung', (x) => { if (x.chance(0.5)) { x.zeit(-0.7); return 'Eine echte Abkürzung! 40 Minuten gespart.'; } x.zeit(1.3); return 'Der Bauer hat dich mit dem Traktor herausgezogen. Er macht das jede Woche.'; }],
      ['Geradeaus', 'kostet nichts', () => 'Das Navi redet seither nicht mehr mit dir.'],
    ] },
    anhalter: { titel: 'Anhalterin mit Ziege', wo: () => 1, text: (c) => `Sie will Richtung ${c.ziel}. Die Ziege auch.`, wahl: [
      ['Mitnehmen', '60 % Fahrgeld, 40 % Schaden', (x) => { if (x.chance(0.6)) { x.geld(280, 'extra'); return 'Die Ziege ist preisgekrönt. 280 € Fahrgeld.'; } x.geld(-190, 'reparatur'); return 'Die Ziege hat den Beifahrersitz gegessen. 190 €.'; }],
      ['Nur grüßen', 'kostet nichts', () => 'Die Ziege hat dir lange nachgeschaut.'],
    ] },
    zoll: { titel: 'Zoll will alles sehen', wo: (c) => c.zuerich, text: () => 'Der Zöllner blättert. Dann blättert er zurück.', wahl: [
      ['Geduldig bleiben', 'kostet 1,5 Stunden', (x) => { x.zeit(1.5); return 'Stempel. Stempel. Stempel. Gute Fahrt.'; }],
      ['Schokolade anbieten', '33 %, dass er keinen Spaß versteht', (x) => { if (x.chance(0.667)) return '„Merci vilmal." Durchgewunken.'; x.zeit(1); x.geld(-400, 'strafe'); return 'Bestechung mit ausländischer Schokolade. 400 Franken.'; }],
    ] },
  };
  /* Nachrichten: gelten zwei Tage. was(j) ändert den Preis neuer Fracht, diesel den Preis je Tag. */
  const NEUES = [
    { id: 'messe', text: 'Messe in Hannover: Fracht dorthin zahlt 35 % mehr.', nach: 'HAN', mal: 1.35 },
    { id: 'pfirsich', text: 'Pfirsichernte in Verona: viel Kühlfracht, 20 % teurer.', ware: 'obst', mal: 1.2 },
    { id: 'hafen', text: 'Drei Riesenfrachter in Hamburg: der Hafen geht über.', von: 'HAM' },
    { id: 'triest', text: 'In Triest stapeln sich die Container.', von: 'TRS' },
    { id: 'wien', text: 'In Wien ist das Klopapier aus. Hinfahren lohnt sich.', nach: 'WIE', ware2: 'klopapier', mal: 1.45 },
    { id: 'berlin', text: 'Berlin baut wieder einmal. Fracht dorthin zahlt 30 % mehr.', nach: 'BER', mal: 1.3 },
    { id: 'zuerich', text: 'Zürich zahlt gerade jeden Preis.', nach: 'ZRH', mal: 1.4 },
    { id: 'stahl', text: 'Linz kocht Stahl wie verrückt.', von: 'LNZ' },
    { id: 'dhoch', text: 'Gerücht: Diesel wird morgen deutlich teurer.', diesel: 0.17 },
    { id: 'drunter', text: 'Gerücht: Diesel fällt morgen kräftig.', diesel: -0.15 },
    { id: 'kontrolle', text: 'Schwerpunktaktion: doppelt so viele Kontrollen.', kontrolle: 2 },
    { id: 'schnee', text: 'Wintereinbruch in den Alpen.', schnee: 1 },
  ];
  const ZIELE = [
    { id: 'erste', text: 'Liefere die erste Fracht ab', lohn: 300, wenn: (p) => p.stat.geliefert >= 1 },
    { id: 'zehn', text: 'Liefere 10 Frachten pünktlich', lohn: 800, wenn: (p) => p.stat.puenktlich >= 10 },
    { id: 'zwei', text: 'Fahre mit 2 Lkw', lohn: 500, wenn: (p) => p.lkw.length >= 2 },
    { id: 'mix', text: 'Habe 3 Frachten zugleich auf einem Lkw', lohn: 700, wenn: (p) => p.stat.zugleich >= 3 },
    { id: 'leer', text: 'Eine Woche mit höchstens 12 % Leerkilometern', lohn: 1200, wenn: (p) => p.stat.besteLeer <= 0.12 },
    { id: 'haus', text: 'Werde Hausspedition bei einem Kunden', lohn: 1000, wenn: (p) => Object.values(p.treue).some((v) => v >= 4) },
    { id: 'saurier', text: 'Transportiere ein Dinosaurierskelett', lohn: 1500, wenn: (p) => p.stat.waren.saurier > 0 },
    { id: 'zuerich', text: 'Liefere nach Zürich und fahr beladen wieder hinaus', lohn: 1200, wenn: (p) => p.stat.zuerich >= 2 },
    { id: 'vier', text: 'Fahre mit 4 Lkw', lohn: 2000, wenn: (p) => p.lkw.length >= 4 },
    { id: 'gefahr', text: 'Liefere 5-mal Gefahrgut', lohn: 1500, wenn: (p) => p.stat.adr >= 5 },
    { id: 'gewinn', text: 'Mach 8.000 € Gewinn in einer Woche', lohn: 2500, wenn: (p) => p.stat.besteWoche >= 8000 },
    { id: 'alle', text: 'Hausspedition bei 4 Kunden', lohn: 4000, wenn: (p) => Object.values(p.treue).filter((v) => v >= 4).length >= 4 },
    { id: 'acht', text: 'Fahre mit 8 Lkw', lohn: 6000, wenn: (p) => p.lkw.length >= 8 },
    { id: 'reich', text: 'Habe 150.000 € auf dem Konto', lohn: 10000, wenn: (p) => p.geld >= 150000 },
  ];
  const Daten = { WAREN, KUNDEN, AUFLIEGER, LKW, FAHRER, AUSBAU, EREIGNISSE, NEUES, ZIELE };
  if (typeof module !== 'undefined') module.exports = Daten; else window.Daten = Daten;
})();
