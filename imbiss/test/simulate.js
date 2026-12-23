// Spielt viele Abende mit verschieden flinken Aushilfen, jeder Ort in einem eigenen Prozess. Aufruf: node imbiss/test/simulate.js [Abende]
const R = require('../regeln.js'), N = +process.argv[2] || 200;
const KOENNEN = { gemütlich: [1.4, 0.12], anfänger: [1.05, 0.10], geübt: [0.75, 0.05], flink: [0.52, 0.02] }; // Sekunden je Handgriff, Anteil Fehlgriffe
const mittel = (l) => l.reduce((a, b) => a + b, 0) / l.length;
function abend(ort, leute, [tempo, patzer], zeug) {
  const s = R.neu(ort, leute, zeug); let uhr = 0, hand = 0, schritte = 0;
  while (s.phase !== 'ende') {
    if (++schritte > 1e5) throw Error('hängt');
    if (s.phase === 'uebergabe') { if (s.wahl.length !== 2) throw Error('keine zwei Mitbringsel'); R.beginne(s, s.wahl[Math.floor(Math.random() * 2)]); hand = uhr + 1.2; }
    R.takt(s, 0.05); uhr += 0.05;
    if (uhr >= hand && s.phase === 'schicht') {
      let a = R.rat(s); if (a && Math.random() < patzer) a = ['zutat', s.ordnung[Math.floor(Math.random() * s.ordnung.length)]];
      if (a) { const vor = JSON.stringify([s.tablett, s.grill, s.fritt, s.zapf, s.gaeste.map((g) => g && g.id), s.flecken, s.dunkel, s.taube]); R.tipp(s, ...a); if (a[0] !== 'zutat' && vor === JSON.stringify([s.tablett, s.grill, s.fritt, s.zapf, s.gaeste.map((g) => g && g.id), s.flecken, s.dunkel, s.taube]) && a[0] !== 'flucht') throw Error('Rat bewirkt nichts: ' + a); hand = uhr + tempo * (0.7 + Math.random() * 0.6); }
    }
    if (s.ruf < 0 || s.tablett.length > 6 || !Number.isFinite(s.geld) || s.rest < 0) throw Error('kaputter Stand');
    s.ev.length = 0;
  }
  if (s.stat.reduce((a, x) => a + x.geld, 0) !== s.geld) throw Error('Kasse stimmt nicht');
  return { rate: s.geld / (s.schichten * s.dauer), ruf: s.ruf, st: R.sterne(s) };
}
function pruefe(o) { for (const k in KOENNEN) {
  const l = Array.from({ length: N }, (_, i) => abend(o, 1 + i % 6, KOENNEN[k])), v = l.filter((x) => x.ruf > 0).map((x) => x.rate).sort((a, b) => a - b);
  const q = (p) => (v[Math.floor(v.length * p)] || 0).toFixed(2);
  console.log(R.ORTE[o].name.padEnd(12), k.padEnd(9), `€/s ${q(0.1)} ${q(0.5)} ${q(0.9)}`, `pleite ${(100 * l.filter((x) => !x.ruf).length / N).toFixed(0)}%`.padEnd(12), `Ruf ${mittel(l.map((x) => x.ruf)).toFixed(1)}`, 'Sterne 0-3:', [0, 1, 2, 3].map((n) => (100 * l.filter((x) => x.st === n).length / N).toFixed(0) + '%').join(' '));
}
}
if (process.argv[3] !== undefined) pruefe(+process.argv[3]);
else for (let o = 0; o < R.ORTE.length; o++) require('child_process').execFile(process.execPath, [__filename, N, o], (e, aus, err) => { console.log(aus + err); if (e) process.exitCode = 1; });
if (process.argv[3] === '5') { const voll = R.ZEUG.map((z) => z.id); console.log('Mond mit aller Ausrüstung, geübt:', mittel(Array.from({ length: N }, (_, i) => abend(5, 1 + i % 6, KOENNEN.geübt, voll).st)).toFixed(2), 'Sterne'); }
