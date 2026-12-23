/* Sprüche und Logbuch. */
window.Texte = {
  rumms: ['Rumms!', 'Der Fels war zuerst da.', 'Das war ein Berg.', 'Einparken nach Gehör.'],
  mine: ['Die war noch gut!', 'Bumm!', 'Flohmarkt-Qualität!'],
  wal: ['Der Wal wollte nur kuscheln.', 'Ein Wal! Und er freut sich so.'],
  kopf: ['Kopfstand!', 'Alles rutscht!', 'Oben ist jetzt woanders.'],
  gehalten: ['hält den Riss mit dem Rücken zu.', 'lehnt sich lässig dagegen. Der Riss gibt auf.', 'steht im richtigen Moment im Weg.'],
  schuss: { mine: 'Volltreffer! Die Gurke hat die Mine geknackt.', qualle: 'Die Qualle nimmt die Gurke und zieht ab.', tang: 'Die Gurke hat eine Schneise in den Tang gehauen.', wal: 'Der Wal liebt Gurken. Er bleibt zurück und kaut.' },
  ende: {
    wasser: ['Das Boot ist jetzt ein Aquarium.', 'Rein technisch tauchen wir noch.', 'Die Crew ist an Land geschwommen. Bis auf die, die nicht schwimmen können: alle.'],
    luft: ['Die Luft ist aus. Alle atmen jetzt im Schlauchboot weiter.', 'Zu viel gebremst, zu wenig gefahren. Die Luft war alle.'],
    sieg: ['Angelegt! Der Hafenmeister hat nur kurz geschrien.', 'Alle da, und das Boot fast auch.', 'Angekommen, und niemand weiß, wie.'],
  },
  /** Orden im Logbuch: [was gezählt wird, Titel, Satz mit der Zahl] */
  orden: [
    ['flick', 'Klebeband des Tages', (n) => `${n} ${n === 1 ? 'Loch' : 'Löcher'} geflickt`], ['wasser', 'Lebender Schwamm', (n) => `${n} Wasser hinausbefördert`], ['schuss', 'Gurkengeneral', (n) => `${n} ${n === 1 ? 'Gurke' : 'Gurken'} verschossen`],
    ['schieb', 'Möbelpacker', (n) => `Klavier ${n}-mal verschoben`], ['suppe', 'Kombüsenstar', (n) => `${n}-mal Suppe serviert`], ['scheuch', 'Lautsprecher', (n) => `andere ${n}-mal gescheucht`], ['tank', 'Luftikus', (n) => `${n}-mal an der Pressluft gedreht`],
    ['brems', 'Angsthase vom Dienst', (n) => `${n}-mal gebremst`], ['halt', 'Türstopper', (n) => `${n} ${n === 1 ? 'Riss' : 'Risse'} zugehalten`], ['geh', 'Kilometergeld', (n) => `${n} ${n === 1 ? 'Raum' : 'Räume'} gelaufen`],
  ],
  nichts: ['Ballast', 'hat sehr wichtig geschaut'],
};
