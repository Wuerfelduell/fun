/* Die Spieleliste der App. Ein Eintrag je Spiel; jeder Thread ändert nur seinen eigenen.
   id       Ordnername, zugleich Name des Kachelbilds in art/<id>.svg
   url      Pfad zum Spiel, von spiele/ aus gesehen
   name     Name auf der Kachel, höchstens etwa 14 Zeichen
   text     ein kurzer Satz, worum es geht, höchstens etwa 45 Zeichen
   players  [min, max] Menschen an einem Handy, höchstens 6; 1 heißt: allein spielbar (auch gegen den Bot)
   minutes  ungefähre Dauer einer Runde, weglassen bei Endlosspielen
   orient   'hoch' oder 'quer', wenn das Spiel nur so gut aussieht, sonst weglassen
   color    Farbe der Kachel
   tabs     in welchen Tabs das Spiel außer „Alle“ steht, mehrere sind erlaubt:
            'handwerk', 'lustig', 'gegeneinander' (jeder für sich), 'gemeinsam' (alle gegen das Spiel).
            Gilt es nur für manche Spielerzahlen: 'gemeinsam:2' oder 'gemeinsam:2-4'
   live     true, sobald das Spiel auf main liegt; false zeigt „Kommt bald" */

/* Die Tabs über den Kacheln, in dieser Reihenfolge. hat: was die Finger dort auf dem Kopf haben, siehe fingers.js */
window.TABS = [
  { id: 'alle', name: 'Alle' },
  { id: 'handwerk', name: 'Handwerker', hat: 'helm' },
  { id: 'lustig', name: 'Lustig', hat: 'party' },
  { id: 'gegeneinander', name: 'Gegeneinander', hat: 'band' },
  { id: 'gemeinsam', name: 'Gemeinsam', hat: 'team' },
];

window.GAMES = [
  {
    id: 'risiko', url: '../risiko/', name: 'Futterneid',
    text: 'Mini-Risiko um Burger, Pizza und Jause.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], color: '#a9e5dc', minutes: 15, live: true,
  },
  {
    id: 'animal-stack', url: '../animal-stack/', name: 'Animal Stack',
    text: 'Tiere stapeln, ohne dass der Turm kippt.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], color: '#5ccfe0', live: true,
  },
  {
    id: 'kartoffel', url: '../kartoffel/', name: 'Heiße Kartoffel',
    text: 'Weiterwerfen, bevor sie bei dir knallt.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 3, orient: 'hoch', color: '#ff8a3c', live: true,
  },
  {
    id: 'schafe', url: '../schafe/', name: 'Schafe klauen',
    text: 'Schafe heimtreiben und den anderen mopsen.',
    tabs: ['lustig', 'gegeneinander', 'gemeinsam:2'],
    players: [1, 6], orient: 'hoch', color: '#cfe58a', minutes: 5, live: true,
  },
  {
    id: 'dice-siege', url: '../dice-siege/', name: 'Dice Siege',
    text: 'Fremde Burgen schleifen oder zusammen den Drachen jagen.',
    tabs: ['gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#9a5cf0', live: true,
  },
  {
    id: 'luegenbaron', url: '../luegenbaron/', name: 'Lügenbaron',
    text: 'Bluffen, bieten und Lügner erwischen.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#a8327a', live: true,
  },
  {
    id: 'kritzel', url: '../kritzel/', name: 'Kritzelkönig',
    text: 'Einer zeichnet, alle raten, der König auch.',
    tabs: ['lustig', 'gegeneinander', 'gemeinsam:2'],
    players: [1, 6], minutes: 12, orient: 'hoch', color: '#e3f63c', live: true,
  },
  {
    id: 'stakeout', url: '../stakeout/', name: 'Stakeout',
    text: 'Chips setzen, Land holen, Tresore knacken.',
    tabs: ['gegeneinander'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#17998c', live: true,
  },
  {
    id: 'strassenbau', url: '../strassenbau/', name: 'Mautmeister',
    text: 'Straßen bauen und an der Maut verdienen.',
    players: [1, 1], color: '#f5b81f', live: true,
  },
  {
    id: 'minigolf', url: '../minigolf/', name: 'Lochfraß',
    text: 'Minigolf auf 18 schrägen Bahnen.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#ff8a7a', live: true,
  },
  {
    id: 'billard', url: '../billard/', name: 'Querschläger',
    text: 'Billard mit Jokern auf verrückten Tischen.',
    tabs: ['gegeneinander'],
    players: [1, 6], minutes: 6, orient: 'hoch', color: '#2fa58c', live: true,
  },
  {
    id: 'garage', url: '../garage/', name: 'Schrauberbude',
    text: 'Autos annehmen, Fehler finden, reparieren.',
    players: [1, 1], color: '#a4d66f', live: true,
  },
  {
    id: 'stahlbau', url: '../stahlbau/', name: 'Richtfest',
    text: 'Hallen und Kranbahnen aus Stahl bauen.',
    tabs: ['handwerk'],
    players: [1, 1], orient: 'hoch', color: '#9cc3d4', live: true,
  },
  {
    id: 'acker', url: '../acker/', name: 'Fruchtfolge',
    text: 'Felder bestellen, ernten, allein oder zu mehreren.',
    tabs: ['gegeneinander:2-6', 'gemeinsam:2-6'],
    players: [1, 6], orient: 'hoch', color: '#e9b44c', live: true,
  },
  {
    id: 'haus', url: '../haus/', name: 'Bruchbude',
    text: 'Wohnungen sanieren und Häuser bauen.',
    tabs: ['handwerk'],
    players: [1, 1], orient: 'hoch', color: '#f0a58a', live: true,
  },
  {
    id: 'eselsruecken', url: '../eselsruecken/', name: 'Eselsrücken',
    text: 'Weichen stellen, Züge bauen, pünktlich sein.',
    tabs: ['gegeneinander:2-6'],
    players: [1, 6], minutes: 5, orient: 'hoch', color: '#ffb35c', live: true,
  },
  {
    id: 'huette', url: '../huette/', name: 'Abstich',
    text: 'Ein ganzes Stahlwerk führen, vom Hafen an.',
    players: [1, 1], orient: 'hoch', color: '#f0a868', live: true,
  },
  {
    id: 'diceduel', url: '../diceduel/', name: 'DiceDuel',
    text: 'Würfelduelle mit Fähigkeiten und Kampagne.',
    tabs: ['gegeneinander'],
    players: [1, 4], color: '#2a62c9', live: true,
  },
  {
    id: 'skigebiet', url: '../skigebiet/', name: 'Pistenkaiser',
    text: 'Lifte bauen, Pisten walzen, Pannen beheben.',
    players: [1, 1], orient: 'hoch', color: '#4fa8ea', live: true,
  },
  {
    id: 'autoscooter', url: '../autoscooter/', name: 'Autoscooter',
    text: 'Ein Knopf: rempeln, Krone klauen, oben bleiben.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 4, color: '#ff8fb8', live: true,
  },
  {
    id: 'schnapsen', url: '../schnapsen/', name: 'Schnapsen',
    text: 'Wirtshausgegner und Preisschnapsen ums Gansl.',
    tabs: ['gegeneinander'],
    players: [1, 2], minutes: 10, orient: 'hoch', color: '#98202f', live: true,
  },
  {
    id: 'kneifzange', url: '../kneifzange/', name: 'Kneifzange',
    text: 'Kabel durchschneiden oder rechtzeitig kneifen.',
    tabs: ['lustig', 'gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#ffe65c', live: true,
  },
  {
    id: 'gemuese', url: '../gemuese/', name: 'Krawallgemüse',
    text: 'Reihum Gemüse in die Suppe bomben.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 10, color: '#7fc4e8', live: true,
  },
  {
    id: 'eisstock', url: '../eisstock/', name: 'Stockfinster',
    text: 'Eisstockschießen am nächtlichen Teich.',
    tabs: ['gegeneinander'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#4c57b0', live: true,
  },
  {
    id: 'schlitzohr', url: '../schlitzohr/', name: 'Schlitzohr',
    text: 'Autorennbahn mit Vollgas und Katze.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 4, orient: 'hoch', color: '#3fb8a6', live: true,
  },
  {
    id: 'kippvier', url: '../kippvier/', name: 'Kipp-Vier',
    text: 'Vier gewinnt zum Kippen, dazu 40 Rätsel.',
    tabs: ['gegeneinander'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#a9c8ff', live: true,
  },
  {
    id: 'blubb', url: '../blubb/', name: 'Blubb',
    text: 'Schiffe versenken mit Torpedo und Radar.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#ffc2d8', live: true,
  },
  {
    id: 'kegeln', url: '../kegeln/', name: 'Pudelwohl',
    text: 'Kegeln auf Bahnen, die es nicht geben dürfte.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#c8863f', live: true,
  },
  {
    id: 'hai', url: '../hai/', name: 'Grundstückshai',
    text: 'Häuser ersteigern, Miete kassieren, zubeißen.',
    tabs: ['gegeneinander'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#ffd98f', live: true,
  },
  {
    id: 'rauswurf', url: '../rauswurf/', name: 'Rauswurf',
    text: 'Alle an den Stammtisch, der Rest fliegt raus.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 12, orient: 'hoch', color: '#3f7f9c', live: true,
  },
  {
    id: 'darts', url: '../darts/', name: 'Zitterpartie',
    text: 'Darts mit Wackelhand auf schrägen Scheiben.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#c9a6ff', live: true,
  },
  {
    id: 'elektriker', url: '../elektriker/', name: 'Wackelkontakt',
    text: 'Elektriker: messen, klemmen, Fehler finden.',
    tabs: ['handwerk', 'gegeneinander:2-6'],
    players: [1, 6], minutes: 15, orient: 'hoch', color: '#ffb52e', live: true,
  },
  {
    id: 'rohr', url: '../rohr/', name: 'Rohrkrepierer',
    text: 'Lecks suchen, löten und Bäder einbauen.',
    tabs: ['handwerk', 'gegeneinander:2-6'],
    players: [1, 6], minutes: 15, orient: 'hoch', color: '#6fd6b4', live: true,
  },
  {
    id: 'tischlerei', url: '../tischlerei/', name: 'Spanferkel',
    text: 'Möbel bauen, reparieren, Säcke draufpacken.',
    players: [1, 6], orient: 'hoch', color: '#8fc4a8', live: true,
    tabs: ['handwerk', 'gegeneinander:2-6'],
  },
  {
    id: 'schmiede', url: '../schmiede/', name: 'Glühwürmchen',
    text: 'Glühen, hämmern, härten in der Schmiede.',
    tabs: ['handwerk', 'gegeneinander:2-6', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 15, orient: 'hoch', color: '#7d8fd6', live: true,
  },
  {
    id: 'imbiss', url: '../imbiss/', name: 'Extrawurst',
    text: 'Alle in einer Imbissbude, jeder erbt das Chaos.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 5, orient: 'hoch', color: '#ff6b5e', live: true,
  },
  {
    id: 'schlauchsteher', url: '../schlauchsteher/', name: 'Schlauchsteher',
    text: 'Feuerwehr: zusammen löschen und Leute retten.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#5b8def', live: true,
  },
  {
    id: 'dach', url: '../dach/', name: 'Dachschaden',
    text: 'Dächer decken, Lecks finden, Sturm überstehen.',
    tabs: ['handwerk', 'gemeinsam', 'gegeneinander:2-6'],
    players: [1, 6], minutes: 12, orient: 'hoch', color: '#e0744a', live: true,
  },
  {
    id: 'langfinger', url: '../langfinger/', name: 'Langfinger',
    text: 'Zusammen Banken ausräumen, als Deko getarnt.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 15, orient: 'hoch', color: '#6a57b8', live: true,
  },
  {
    id: 'schieflage', url: '../schieflage/', name: 'Schieflage',
    text: 'U-Boot ohne Ruder: Die Crew lenkt mit Gewicht.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#2fa9c4', live: true,
  },
  {
    id: 'fliesen', url: '../fliesen/', name: 'Verfliest',
    text: 'Fliesen legen, schneiden, Kreuzfugen meiden.',
    tabs: ['handwerk', 'gegeneinander:2-6'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#8fd3cf', live: true,
  },
  {
    id: 'polterabend', url: '../polterabend/', name: 'Polterabend',
    text: 'Geister aufspüren, einsaugen, Flüche aushalten.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#a9cf8c', live: true,
  },
  {
    id: 'mauer', url: '../mauer/', name: 'Mauerblümchen',
    text: 'Reihum mauern. Schlampige Fugen blühen.',
    tabs: ['handwerk', 'gegeneinander'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#f0a58a', live: true,
  },
  {
    id: 'kehren', url: '../kehren/', name: 'Schwarzarbeit',
    text: 'Rauchfänge kehren, bevor der Ruß zurückpufft.',
    tabs: ['handwerk', 'lustig', 'gegeneinander'],
    players: [1, 6], minutes: 5, orient: 'hoch', color: '#4f9a96', live: true,
  },
  {
    id: 'maler', url: '../maler/', name: 'Tapetenwechsel',
    text: 'Streichen, tapezieren und um die Wand streiten.',
    tabs: ['handwerk', 'gegeneinander:2-6', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#5fb0e8', live: true,
  },
  {
    id: 'bagger', url: '../bagger/', name: 'Tiefstapler',
    text: 'Eine Grube, ein Bagger, jeder einen Löffel.',
    tabs: ['handwerk', 'gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#ffb199', live: true,
  },
  {
    id: 'bergrettung', url: '../bergrettung/', name: 'Durchhänger',
    text: 'Bergrettung: alle am selben Seil, bis es ruckt.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 12, orient: 'hoch', color: '#9c89b1', live: true,
  },
  {
    id: 'umzug', url: '../umzug/', name: 'Sofa so gut',
    text: 'Umzug: Möbel zusammen um Ecken bugsieren.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#e8b04a', live: true,
  },
  {
    id: 'gaensemarsch', url: '../gaensemarsch/', name: 'Gänsemarsch',
    text: 'Ausgebüxte Zootiere in einer Reihe heimbringen.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#8fd3b0', live: true,
  },
  {
    id: 'uhren', url: '../uhren/', name: 'Unruhestifter',
    text: 'Uhrmacher: reihum Zahnräder ins Werk setzen.',
    tabs: ['handwerk', 'gegeneinander'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#2f8f83', live: true,
  },
  {
    id: 'steinreich', url: '../steinreich/', name: 'Steinreich',
    text: 'Tempelgänge verschieben, Schätze zum Bus werfen.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#62c08c', live: true,
  },
  {
    id: 'kuhfo', url: '../kuhfo/', name: 'Kuhfo',
    text: 'Außerirdische vom Hof schubsen, Kühe retten.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#6d5bd0', live: true,
  },
  {
    id: 'backpfeife', url: '../backpfeife/', name: 'Backpfeife',
    text: 'Ein Ofen für alle: Dein Brot schubst ihre raus.',
    tabs: ['handwerk', 'lustig', 'gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#ee7fa0', live: true,
  },
  {
    id: 'naehen', url: '../naehen/', name: 'Platzangst',
    text: 'Schneider: Der Kunde isst. Wessen Naht platzt?',
    tabs: ['handwerk', 'lustig', 'gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#5b7bd6', live: true,
  },
  {
    id: 'bescherung', url: '../bescherung/', name: 'Schöne Bescherung',
    text: 'Eisregen am Heiligabend: Packerl heimschubsen.',
    tabs: ['lustig', 'gemeinsam'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#6f9fd8', live: true,
  },
  {
    id: 'friseur', url: '../friseur/', name: 'Kahlschlag',
    text: 'Friseur: nass schneiden, beim Föhnen zittern.',
    tabs: ['handwerk', 'lustig', 'gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#cfe0a6', live: true,
  },
  {
    id: 'geruest', url: '../geruest/', name: 'Stangenware',
    text: 'Gerüst abbauen, während oben noch wer arbeitet.',
    tabs: ['handwerk', 'lustig', 'gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 9, orient: 'hoch', color: '#5f74b0', live: true,
  },
  {
    id: 'schluessel', url: '../schluessel/', name: 'Schlüsselreiz',
    text: 'Schlüsseldienst: Alle feilen am selben Schlüssel.',
    tabs: ['handwerk', 'lustig', 'gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#e86a90', live: true,
  },
  {
    id: 'topf', url: '../topf/', name: 'Tonstörung',
    text: 'Töpfer: reihum ziehen, bis der Topf einsackt.',
    tabs: ['handwerk', 'lustig', 'gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#3f8a5f', live: true,
  },
  {
    id: 'hecke', url: '../hecke/', name: 'Stutzig',
    text: 'Gärtner: Wird die Hecke Huhn oder Bierkrug?',
    tabs: ['handwerk', 'lustig', 'gegeneinander', 'gemeinsam:2-6'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#ffcf9c', live: true,
  },
  {
    id: 'schacht', url: '../schacht/', name: 'Schicht im Schacht',
    text: 'Düster und hart: Licht hält sie auf. Noch.',
    tabs: ['gemeinsam'],
    players: [1, 6], minutes: 15, orient: 'hoch', color: '#2f3b41', live: true,
  },
  {
    id: 'kriechspur', url: '../kriechspur/', name: 'Kriechspur',
    text: 'Schneckenrennen: wetten, dann Salat streuen.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 10, orient: 'hoch', color: '#b7d968', live: true,
  },
  {
    id: 'sattelfest', url: '../sattelfest/', name: 'Sattelfest',
    text: 'Spedition: Fracht jagen, nie leer heimfahren.',
    tabs: ['gegeneinander'],
    players: [1, 6], minutes: 20, orient: 'hoch', color: '#ff9d3f', live: true,
  },
  {
    id: 'schiebung', url: '../schiebung/', name: 'Schiebung!',
    text: 'Casino-Abend: setzen, dann am Brett schrauben.',
    tabs: ['lustig', 'gegeneinander'],
    players: [1, 6], minutes: 8, orient: 'hoch', color: '#ffb14a', live: true,
  },
];
