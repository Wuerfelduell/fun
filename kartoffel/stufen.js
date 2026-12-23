/* Die Solo-Stufen. bots: Zahl der Gegner, koennen: 0 bis 1, herzen: Herzen je Bot (man selbst hat drei),
   sorten: welche Sonderkartoffeln vorkommen, immer: jede Runde eine davon. */
(function (root) {
  const alle = ['schnell', 'still', 'kaese', 'zwilling', 'gold', 'riese', 'schwindel'];
  const STUFEN = [
    { name: 'Probierküche', text: 'Zu zweit, ganz gemütlich.', bots: 1, koennen: .1, herzen: 2, sorten: [] },
    { name: 'Dreikampf', text: 'Jetzt suchst du dir aus, wen es trifft.', bots: 2, koennen: .2, herzen: 2, sorten: [] },
    { name: 'Frühschicht', text: 'Nur Frühkartoffeln mit kurzer Zündschnur.', bots: 2, koennen: .3, herzen: 2, sorten: ['schnell'], immer: true },
    { name: 'Volle Küche', text: 'Das erste Mal gegen alle drei.', bots: 3, koennen: .3, herzen: 2, sorten: ['schnell'] },
    { name: 'Käsekeller', text: 'Alles klebt noch viel länger.', bots: 2, koennen: .45, herzen: 2, sorten: ['kaese'], immer: true },
    { name: 'Mittagsschlaf', text: 'Schlafende Kartoffeln verraten nichts.', bots: 3, koennen: .45, herzen: 2, sorten: ['still'], immer: true },
    { name: 'Goldrausch', text: 'Triff im richtigen Moment und hol dir Herzen.', bots: 3, koennen: .5, herzen: 2, sorten: ['gold'], immer: true },
    { name: 'Zwillingstag', text: 'Zwei Kartoffeln, ein Finger.', bots: 3, koennen: .6, herzen: 2, sorten: ['zwilling'], immer: true },
    { name: 'Drehwurm', text: 'Schau hin, bevor du tippst.', bots: 3, koennen: .65, herzen: 2, sorten: ['schwindel'], immer: true },
    { name: 'Riesenhunger', text: 'Jeder Knall kostet zwei Herzen.', bots: 2, koennen: .75, herzen: 3, sorten: ['riese'], immer: true },
    { name: 'Resteessen', text: 'Von allem etwas, und die Bots sind wach.', bots: 3, koennen: .85, herzen: 2, sorten: alle },
    { name: 'Küchenchef', text: 'Blau allein. Blau kann alles.', bots: 1, koennen: 1, herzen: 3, sorten: alle },
    { name: 'Dauerfeuer', text: 'Wie viele Siege schaffst du am Stück?', bots: 3, koennen: 1, herzen: 2, sorten: alle, endlos: true },
  ];
  const TYPEN = [undefined, 'schlau', 'zappelig', 'mutig'];   // Rot, Blau, Gelb, Grün
  if (typeof module !== 'undefined') module.exports = { STUFEN, TYPEN }; else Object.assign(root, { STUFEN, TYPEN });
})(this);
