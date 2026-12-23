/* Die Spieleliste der App. Ein Eintrag je Spiel; jeder Thread ändert nur seinen eigenen.
   id       Ordnername, zugleich Name des Kachelbilds in art/<id>.svg
   url      Pfad zum Spiel, von spiele/ aus gesehen
   name     Name auf der Kachel, höchstens etwa 14 Zeichen
   text     ein kurzer Satz, worum es geht, höchstens etwa 45 Zeichen
   players  [min, max] Menschen an einem Handy; 1 heißt: allein spielbar (auch gegen den Bot)
   minutes  ungefähre Dauer einer Runde, weglassen bei Endlosspielen
   orient   'hoch' oder 'quer', wenn das Spiel nur so gut aussieht, sonst weglassen
   color    Farbe der Kachel
   hub      Untermenü, in dem das Spiel steht, zum Beispiel 'handwerk'; weglassen für die Hauptauswahl
   live     true, sobald das Spiel auf main liegt; false zeigt „Kommt bald" */

/* Untermenüs: eine Kachel in der Hauptauswahl, dahinter alle Spiele mit diesem hub. Kachelbild: art/<id>.svg */
window.HUBS = [
  { id: 'handwerk', name: 'Handwerk', text: 'Bauen, sanieren und ordentlich anpacken.', color: '#4f86ea' },
];

window.GAMES = [
  {
    id: 'risiko', url: '../risiko/', name: 'Futterneid',
    text: 'Mini-Risiko um sechs Snackinseln.',
    players: [1, 4], color: '#a9e5dc', minutes: 15, live: true,
  },
  {
    id: 'animal-stack', url: '../animal-stack/', name: 'Animal Stack',
    text: 'Tiere stapeln, ohne dass der Turm kippt.',
    players: [1, 4], color: '#5ccfe0', live: true,
  },
  {
    id: 'kartoffel', url: '../kartoffel/', name: 'Heiße Kartoffel',
    text: 'Weiterwerfen, bevor sie bei dir knallt.',
    players: [1, 4], minutes: 3, orient: 'hoch', color: '#ff8a3c', live: true,
  },
  {
    id: 'schafe', url: '../schafe/', name: 'Schafe klauen',
    text: 'Schafe heimtreiben und den anderen mopsen.',
    players: [1, 4], orient: 'hoch', color: '#cfe58a', minutes: 5, live: true,
  },
  {
    id: 'dice-siege', url: '../dice-siege/', name: 'Dice Siege',
    text: 'Würfeln, zocken und die fremde Burg schleifen.',
    players: [1, 4], minutes: 10, orient: 'hoch', color: '#9a5cf0', live: true,
  },
  {
    id: 'luegenbaron', url: '../luegenbaron/', name: 'Lügenbaron',
    text: 'Bluffen, bieten und Lügner erwischen.',
    players: [1, 4], minutes: 10, orient: 'hoch', color: '#a8327a', live: true,
  },
  {
    id: 'kritzel', url: '../kritzel/', name: 'Kritzelkönig',
    text: 'Einer zeichnet, alle raten, der König auch.',
    players: [1, 4], minutes: 10, orient: 'hoch', color: '#e3f63c', live: true,
  },
  {
    id: 'stakeout', url: '../stakeout/app.html', name: 'Stakeout',
    text: 'Chips setzen, Land holen, Tresor knacken.',
    players: [1, 2], minutes: 15, orient: 'hoch', color: '#17998c', live: true,
  },
  {
    id: 'strassenbau', url: '../strassenbau/', name: 'Mautmeister',
    text: 'Straßen bauen und an der Maut verdienen.',
    players: [1, 1], color: '#f5b81f', live: true,
  },
  {
    id: 'minigolf', url: '../minigolf/', name: 'Lochfraß',
    text: 'Minigolf auf zwölf schrägen Bahnen.',
    players: [1, 4], minutes: 10, orient: 'hoch', color: '#ff8a7a', live: true,
  },
  {
    id: 'billard', url: '../billard/', name: 'Querschläger',
    text: 'Billard mit Effet auf verrückten Tischen.',
    players: [1, 4], minutes: 6, orient: 'hoch', color: '#2fa58c', live: true,
  },
  {
    id: 'garage', url: '../garage/', name: 'Schrauberbude',
    text: 'Autos annehmen, Fehler finden, reparieren.',
    players: [1, 1], color: '#a4d66f', live: true,
  },
  {
    id: 'stahlbau', url: '../stahlbau/', hub: 'handwerk', name: 'Richtfest',
    text: 'Hallen und Kranbahnen aus Stahl bauen.',
    players: [1, 1], orient: 'hoch', color: '#9cc3d4', live: true,
  },
  {
    id: 'acker', url: '../acker/', name: 'Fruchtfolge',
    text: 'Felder bestellen, ernten, allein oder zu zweit.',
    players: [1, 2], orient: 'hoch', color: '#e9b44c', live: true,
  },
  {
    id: 'haus', url: '../haus/', hub: 'handwerk', name: 'Bruchbude',
    text: 'Wohnungen sanieren und Häuser bauen.',
    players: [1, 1], orient: 'hoch', color: '#f0a58a', live: true,
  },
  {
    id: 'eselsruecken', url: '../eselsruecken/', name: 'Eselsrücken',
    text: 'Weichen stellen, Züge bauen, pünktlich sein.',
    players: [1, 1], minutes: 5, orient: 'hoch', color: '#ffb35c', live: true,
  },
  {
    id: 'huette', url: '../huette/', name: 'Abstich',
    text: 'Ein ganzes Stahlwerk führen, vom Hafen an.',
    players: [1, 1], orient: 'hoch', color: '#f0a868', live: true,
  },
  {
    id: 'diceduel', url: '../diceduel/', name: 'DiceDuel',
    text: 'Würfelduelle mit Fähigkeiten und Kampagne.',
    players: [1, 4], color: '#2a62c9', live: true,
  },
  {
    id: 'skigebiet', url: '../skigebiet/', name: 'Pistenkaiser',
    text: 'Lifte bauen, Pisten walzen, Pannen beheben.',
    players: [1, 1], orient: 'hoch', color: '#4fa8ea', live: true,
  },
  {
    id: 'autoscooter', url: '../autoscooter/', name: 'Autoscooter',
    text: 'Ein Knopf: die anderen von der Platte rempeln.',
    players: [1, 4], minutes: 3, color: '#ff8fb8', live: true,
  },
  {
    id: 'schnapsen', url: '../schnapsen/', name: 'Schnapsen',
    text: 'Stiche, Zwanzger und Mut zum Zudrehen.',
    players: [1, 2], minutes: 10, orient: 'hoch', color: '#98202f', live: true,
  },
  {
    id: 'kneifzange', url: '../kneifzange/', name: 'Kneifzange',
    text: 'Kabel durchschneiden oder rechtzeitig kneifen.',
    players: [1, 4], minutes: 8, orient: 'hoch', color: '#ffe65c', live: true,
  },
  {
    id: 'gemuese', url: '../gemuese/', name: 'Krawallgemüse',
    text: 'Reihum Gemüse in die Suppe bomben.',
    players: [1, 4], minutes: 10, color: '#7fc4e8', live: true,
  },
  {
    id: 'eisstock', url: '../eisstock/', name: 'Stockfinster',
    text: 'Eisstockschießen am nächtlichen Teich.',
    players: [1, 4], minutes: 8, orient: 'hoch', color: '#4c57b0', live: true,
  },
  {
    id: 'schlitzohr', url: '../schlitzohr/', name: 'Schlitzohr',
    text: 'Autorennbahn mit Vollgas und Katze.',
    players: [1, 4], minutes: 4, orient: 'hoch', color: '#3fb8a6', live: true,
  },
  {
    id: 'kippvier', url: '../kippvier/', name: 'Kipp-Vier',
    text: 'Vier gewinnt, nur darfst du das Brett kippen.',
    players: [1, 4], minutes: 8, orient: 'hoch', color: '#a9c8ff', live: true,
  },
  {
    id: 'blubb', url: '../blubb/', name: 'Blubb',
    text: 'Schiffe versenken mit Torpedo und Radar.',
    players: [1, 4], minutes: 8, orient: 'hoch', color: '#ffc2d8', live: true,
  },
  {
    id: 'kegeln', url: '../kegeln/', name: 'Pudelwohl',
    text: 'Kegeln auf Bahnen, die es nicht geben dürfte.',
    players: [1, 4], minutes: 10, orient: 'hoch', color: '#c8863f', live: true,
  },
  {
    id: 'hai', url: '../hai/', name: 'Grundstückshai',
    text: 'Häuser ersteigern, Miete kassieren, zubeißen.',
    players: [1, 4], minutes: 10, orient: 'hoch', color: '#ffd98f', live: true,
  },
  {
    id: 'rauswurf', url: '../rauswurf/', name: 'Rauswurf',
    text: 'Alle an den Stammtisch, der Rest fliegt raus.',
    players: [1, 4], minutes: 12, orient: 'hoch', color: '#3f7f9c', live: true,
  },
  {
    id: 'darts', url: '../darts/', name: 'Zitterpartie',
    text: 'Darts mit Wackelhand auf schrägen Scheiben.',
    players: [1, 4], minutes: 8, orient: 'hoch', color: '#c9a6ff', live: true,
  },
];
