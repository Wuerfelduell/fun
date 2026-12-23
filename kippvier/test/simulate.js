// node kippvier/test/simulate.js [Partien]: prüft die Regeln und lässt Bots gegeneinander spielen (Länge, Fairness, Kippen).
const assert = require('assert'), R = require('../regeln.js'), B = require('../bot.js');
const partien = +process.argv[2] || 24;
let saat = 7; const zufall = () => { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 2 ** 32; };
const brett = (zeilen, o = {}) => { const s = R.neu({ plaetze: 2, takt: 0, ...o }); zeilen.forEach((z, i) => [...z].forEach((c, j) => { s.feld[(s.n - zeilen.length + i) * s.n + j] = +c || 0; })); return s; };
const zeile = (s, z) => [...s.feld.slice(z * s.n, z * s.n + s.n)].join('');

{ // Links kippen: Was links unten lag, liegt danach unten; der Boden wird zur rechten Wand.
  const s = brett(['12.....']); R.zug(s, 'L');
  assert.equal(zeile(s, 6), '0000001'); assert.equal(zeile(s, 5), '0000002'); assert.equal(s.kipper[0], 2);
  const t = brett(['12.....']); R.zug(t, 'R'); assert.equal(zeile(t, 6), '2000000'); assert.equal(zeile(t, 5), '1000000');
}
{ // Reihe zählt, platzt und lässt nachrutschen, auch als Kette.
  const s = brett(['...2...', '222.2..', '111.1..']); s.feld[4 * 7 + 3] = 0; R.zug(s, 3);
  assert.deepEqual(s.punkte, [1, 0]); assert.equal(zeile(s, 6), '2220200');
  // Kippen nach links: die Einsen werden zur Reihe, danach rutschen die Zweien zusammen.
  const k = brett(['1......', '1......', '1......', '1......']); assert.deepEqual(R.reihen(k).length, 1); R.zug(k, 'R'); assert.deepEqual(k.punkte, [1, 0]); assert(!k.feld.some(Boolean));
}
{ // Joker zählen für jeden, fallen in die angesagte Spalte und können eine Reihe schließen.
  const s = brett(['118.22.']); R.zug(s, 3); assert.deepEqual(s.punkte, [1, 0]); assert.equal(zeile(s, 6), '0000220');
  const t = brett(['1112...'], { takt: 1 }); t.feld[6 * 7 + 3] = 0; t.jokerIn = 1; t.jokerSpalte = 3; t.dran = 1; R.zug(t, 6, zufall);
  assert.deepEqual(t.punkte, [1, 0]); assert.equal(t.jokerIn, 2);
}
{ // Bombe räumt 3 mal 3 Felder, nur Nägel bleiben; ein Klebestein bleibt beim Kippen, wo er ist.
  const s = brett(['222....', '121....'], { extras: true, brett: 'nagel' }); R.zug(s, 'B1');
  assert.equal(zeile(s, 6), '1210000'); assert.equal(zeile(s, 5), '0000000'); assert.deepEqual(s.extras, [['K'], ['B', 'K']]);
  const t = brett(['2......'], { extras: true }); R.zug(t, 'K0'); assert.equal(t.feld[5 * 7], 17); R.zug(t, 'L');
  assert.equal(t.feld.filter((v) => v === 17).length, 1); assert.equal(t.feld[6 * 7 + 5], 17);
  const u = brett(['111....'], { extras: true }); R.zug(u, 'K3'); assert.deepEqual(u.punkte, [1, 0]);
}
{ // Ein Nagel hält Steine auf.
  const s = R.neu({ plaetze: 2, brett: 'nagel', takt: 0 }); assert.equal(R.landung(s, 3), 2); R.zug(s, 3); assert.equal(s.feld[2 * 7 + 3], 1);
}
for (const b of Object.keys(R.BRETTER)) for (const p of [2, 3, 4, 5, 6]) { // Bretter bleiben beim Drehen gleich.
  const s = R.neu({ plaetze: p, brett: b }), v = [...s.feld].join(''); s.feld[s.n * s.n - 1] = 1; R.zug(s, 'L');
  assert.equal([...s.feld].map((x) => (x === 9 ? 9 : 0)).join(''), v);
}

function spiel(o, staerken) {
  const s = R.neu(o, zufall), st = { zuege: 0, kippen: 0, ketten: 0, extras: 0, voll: 0, kippPunkte: 0, geschenkt: 0, ms: 0 };
  while (s.sieger === null) {
    if (++st.zuege > 1500) throw new Error('Partie endet nicht: ' + JSON.stringify(o));
    const wer = s.dran, t = performance.now(), z = B.denken(s, staerken[wer], zufall); st.ms = Math.max(st.ms, performance.now() - t);
    const vor = s.punkte.slice(), schritte = R.zug(s, z, zufall);
    if (typeof z === 'string' && z.length > 1) st.extras++; else if (typeof z === 'string') { st.kippen++; if (s.punkte[wer] > vor[wer]) st.kippPunkte++; }
    if (s.punkte.some((p, i) => i !== wer && p > vor[i])) st.geschenkt++;
    if (schritte.some((x) => x.kette > 1)) st.ketten++;
    if (schritte.some((x) => x.art === 'auskippen')) st.voll++;
  }
  return { ...st, sieger: s.sieger };
}
function reihe(name, o, staerken, zahl = partien) {
  const siege = Array(o.plaetze).fill(0), sum = {}; let max = 0, laengste = 0;
  for (let i = 0; i < zahl; i++) { const e = spiel(o, staerken); siege[e.sieger]++; max = Math.max(max, e.ms); laengste = Math.max(laengste, e.zuege); for (const k in e) sum[k] = (sum[k] || 0) + e[k]; }
  const m = (k) => (sum[k] / zahl).toFixed(1);
  console.log(`${name.padEnd(18)} Siege ${siege.join('/').padEnd(12)} Züge ${m('zuege')} (max ${laengste}), gekippt ${m('kippen')}, davon mit Punkt ${m('kippPunkte')}, geschenkt ${m('geschenkt')}, Ketten ${m('ketten')}, Extras ${m('extras')}, voll ${m('voll')}, längstes Denken ${max.toFixed(0)} ms`);
  return siege;
}
const zz = (n) => Array(n).fill('zaeh');
const REIHEN = {};
for (const b of Object.keys(R.BRETTER)) { REIHEN[`2 zäh, ${b}`] = [{ plaetze: 2, brett: b }, zz(2)]; }
REIHEN['2 zäh, Extras'] = [{ plaetze: 2, extras: true }, zz(2)];
REIHEN['4 zäh, Extras'] = [{ plaetze: 4, extras: true }, zz(4), Math.ceil(partien / 2)];
for (const p of [5, 6]) REIHEN[`${p} zäh, Extras`] = [{ plaetze: p, extras: true }, zz(p), Math.ceil(partien / 2)];
for (const p of [3, 4]) for (const b of ['glatt', 'vier']) REIHEN[`${p} zäh, ${b}`] = [{ plaetze: p, brett: b }, zz(p), Math.ceil(partien / 2)];
REIHEN['2 locker'] = [{ plaetze: 2 }, ['locker', 'locker']];
REIHEN['zäh gegen locker'] = [{ plaetze: 2 }, ['zaeh', 'locker']];
REIHEN['locker gegen zäh'] = [{ plaetze: 2 }, ['locker', 'zaeh']];
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
if (isMainThread) { // Die Reihen verteilen sich auf die Prozessorkerne.
  console.log('Regeln in Ordnung.');
  const offen = Object.keys(REIHEN).reverse(), siege = {};
  const weiter = () => { const name = offen.shift(); if (name) new Worker(__filename, { workerData: name, argv: process.argv.slice(2) }).on('message', (m) => { siege[name] = m; }).on('exit', weiter); };
  for (let i = 0; i < require('os').cpus().length; i++) weiter();
  process.on('exit', () => assert(siege['zäh gegen locker'][0] + siege['locker gegen zäh'][1] > partien * 1.7, 'Der zähe Bot muss den lockeren deutlich schlagen'));
} else parentPort.postMessage(reihe(workerData, ...REIHEN[workerData]));
