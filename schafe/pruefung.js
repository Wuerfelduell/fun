// Die Hirtenprüfung: zwölf Aufgaben für einen allein.
// zeit: Zeitlimit, stern: Sekunden für drei und für zwei Sterne. stellen: [Art, x, Höhe 0..1, Radius]. orte: feste Plätze der Schafe.
(function (root) {
  const P = (o) => ({ schafe: 6, gold: 0, pruefung: true, ...o });
  const AUFGABEN = [
    P({ id: 'wiese', name: 'Der erste Tag', text: 'Lauf hinter das Schaf, dann läuft es vor dir her. Bring alle drei heim.', schafe: 3, zeit: 60, stern: [16, 28], orte: [[150, .6], [210, .45], [120, .35]] }),
    P({ id: 'wiese', name: 'Kleine Herde', text: 'Sechs Schafe. Treib mehrere auf einmal, das spart Wege.', schafe: 6, zeit: 80, stern: [30, 48] }),
    P({ id: 'wiese', name: 'Heuernte', text: 'Zwischen den Strohballen wird es eng.', schafe: 7, zeit: 90, stern: [38, 58], stellen: [['heu', 180, .5, 19], ['heu', 95, .52, 19], ['heu', 265, .48, 19], ['heu', 200, .74, 19], ['heu', 150, .27, 19]] }),
    P({ id: 'heide', name: 'Das schnelle Gold', text: 'Das goldene Schaf läuft schneller als alle anderen.', schafe: 5, gold: 1, goldTempo: 1.16, zeit: 90, stern: [36, 56], orte: [[90, .3], [150, .45], [230, .6], [270, .35], [200, .75], [310, .12]] }),
    P({ id: 'herbst', name: 'Ausbrecherkönige', text: 'Alle paar Sekunden büxt eins aus. Behalt deinen Pferch im Auge.', schafe: 7, buexen: 7, zeit: 110, stern: [46, 72] }),
    P({ id: 'winter', name: 'Glatteis', text: 'Auf dem See rutschst du. Brems früh genug.', schafe: 8, zeit: 100, stern: [42, 64] }),
    P({ id: 'herbst', name: 'Schwarze Schafe', text: 'Acht Schafe sollen heim, die drei schwarzen müssen draußen bleiben.', schafe: 8, schwarz: 3, zeit: 110, stern: [46, 72] }),
    P({ id: 'heide', name: 'Der Heckengarten', text: 'Such dir einen Weg durch die Büsche.', schafe: 8, zeit: 110, stern: [46, 72], stellen: [['busch', 60, .5, 17], ['busch', 130, .4, 17], ['busch', 200, .5, 17], ['busch', 290, .44, 17], ['busch', 160, .66, 17], ['busch', 250, .7, 17], ['busch', 220, .27, 17], ['busch', 90, .24, 17]] }),
    P({ id: 'alm', name: 'Der Bock', text: 'Wenn er scharrt, geh aus dem Weg. Bellen lenkt ihn ab.', schafe: 8, bock: true, zeit: 110, stern: [46, 72] }),
    P({ id: 'nacht', name: 'Wolfsnacht', text: 'Der Wolf will in deinen Pferch. Bell ihn weg!', schafe: 9, wolf: [9, 26, 46], zeit: 110, stern: [48, 74] }),
    P({ id: 'wiese', name: 'Der Nachbar', text: 'Blau klaut mit. Hab sieben Schafe gleichzeitig im Pferch.', schafe: 11, ziel: 7, gegner: [1], sachen: true, zeit: 120, stern: [40, 70] }),
    P({ id: 'nacht', name: 'Meisterprüfung', text: 'Zwei schwarze Schafe, ein Bock, ein goldenes Schaf und der Wolf.', schafe: 9, gold: 1, schwarz: 2, bock: true, wolf: [14, 38, 62], sachen: true, zeit: 140, stern: [62, 95] }),
  ];
  const sterne = (a, t) => (t <= a.stern[0] ? 3 : t <= a.stern[1] ? 2 : 1);
  root.Pruefung = { AUFGABEN, sterne };
})(typeof module === 'object' ? module.exports : this);
