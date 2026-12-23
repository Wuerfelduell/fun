/* Die Rummel-Tour für einen allein: zehn Stationen, jede mit eigenen Gegnern. bots = Stufe 0 bis 2 je Gegner,
   boss = der wievielte Gegner das dicke Auto fährt. rounds: [Platte, Rundenart], wird der Reihe nach wiederholt. */
window.TOUR = [
  { name: 'Probefahrt', text: 'Ein Gegner, und der ist lieb.', bots: [0], rounds: [['platte', 'oben'], ['loch', 'oben']] },
  { name: 'Gedränge', text: 'Drei liebe Gegner auf einmal.', bots: [0, 0, 0], rounds: [['platte', 'oben'], ['karussell', 'oben']] },
  { name: 'Sternenregen', text: 'Sammle Sterne. Wer rempelt, klaut.', bots: [0, 1], rounds: [['platte', 'sterne'], ['flipper', 'sterne']] },
  { name: 'Der Brocken', text: 'Boss: doppelt so schwer wie du.', bots: [0], boss: 0, rounds: [['flipper', 'oben'], ['karussell', 'oben']] },
  { name: 'Kronendiebe', text: 'Hol die Krone und halte sie fest.', bots: [1, 1, 0], rounds: [['karussell', 'krone'], ['platte', 'krone']] },
  { name: 'Glatteis', text: 'Hier bremst niemand.', bots: [1, 1, 1], rounds: [['eis', 'oben'], ['eis', 'sterne']] },
  { name: 'Kehraus', text: 'Der Besen fegt alles weg.', bots: [1, 1, 1], rounds: [['besen', 'oben'], ['besen', 'krone']] },
  { name: 'Brocken auf Eis', text: 'Der Boss ist zurück und hat Hilfe.', bots: [1, 0], boss: 0, rounds: [['eis', 'krone'], ['karussell', 'oben']] },
  { name: 'Zahnradbahn', text: 'Lücken im Rand, drei fiese Gegner.', bots: [2, 2, 2], rounds: [['zahnrad', 'oben'], ['zahnrad', 'sterne']] },
  { name: 'Finale', text: 'Zwei Fiese und ein Brocken.', bots: [2, 1, 2], boss: 1, rounds: [['platte', 'oben'], ['besen', 'krone'], ['flipper', 'oben']] },
];
