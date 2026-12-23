/* Die Spieleliste der App. Ein Eintrag je Spiel; jeder Thread ändert nur seinen eigenen.
   id       Ordnername, zugleich Name des Kachelbilds in art/<id>.svg
   url      Pfad zum Spiel, von spiele/ aus gesehen
   name     Name auf der Kachel, höchstens etwa 14 Zeichen
   text     ein kurzer Satz, worum es geht, höchstens etwa 45 Zeichen
   players  [min, max] Menschen an einem Handy; 1 heißt: allein spielbar (auch gegen den Bot)
   minutes  ungefähre Dauer einer Runde, weglassen bei Endlosspielen
   orient   'hoch' oder 'quer', wenn das Spiel nur so gut aussieht, sonst weglassen
   color    Farbe der Kachel
   live     true, sobald das Spiel auf main liegt; false zeigt „Kommt bald" */
window.GAMES = [
  {
    id: 'risiko', url: '../risiko/', name: 'Mini-Risiko',
    text: 'Länder erobern, bis nur noch einer übrig ist.',
    players: [1, 4], color: '#e8553a', live: false,
  },
  {
    id: 'animal-stack', url: '../animal-stack/', name: 'Animal Stack',
    text: 'Tiere stapeln, ohne dass der Turm kippt.',
    players: [1, 4], color: '#3fb8e8', live: false,
  },
  {
    id: 'dice-siege', url: '../dice-siege/', name: 'Dice Siege',
    text: 'Würfeln, zocken und die fremde Burg schleifen.',
    players: [2, 3], minutes: 10, orient: 'hoch', color: '#8a4fd8', live: true,
  },
  {
    id: 'stakeout', url: '../stakeout/app.html', name: 'Stakeout',
    text: 'Chips setzen, Land holen, Tresor knacken.',
    players: [1, 2], minutes: 15, orient: 'hoch', color: '#1f8f5f', live: true,
  },
  {
    id: 'strassenbau', url: '../strassenbau/', name: 'Mautmeister',
    text: 'Straßen bauen und an der Maut verdienen.',
    players: [1, 1], color: '#f5b81f', live: true,
  },
  {
    id: 'garage', url: '../garage/', name: 'Garage',
    text: 'Autos annehmen, Fehler finden, reparieren.',
    players: [1, 1], color: '#ff7a59', live: false,
  },
  {
    id: 'diceduel', url: '../diceduel/', name: 'DiceDuel',
    text: 'Würfelduelle mit Fähigkeiten und Kampagne.',
    players: [1, 4], color: '#17468f', live: true,
  },
];
