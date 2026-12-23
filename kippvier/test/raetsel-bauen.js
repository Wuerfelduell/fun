// node kippvier/test/raetsel-bauen.js [Sekunden je Kern]: sucht zufällige Bretter, die genau in der gewünschten Zugzahl aufgehen,
// nur mit einem bestimmten ersten Zug und nicht ohne Kippen. Schreibt raetsel-bretter.js neu, also alle Rätsel ändern sich.
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'), fs = require('fs'), path = require('path');
const R = require('../regeln.js'), L = require('../raetsel.js');
// Züge, Vierer, Zahl der Rätsel, höchstens so viele Steine, Joker, Nägel
const STUFEN = [[2, 1, 4, 8, 0, 0], [2, 2, 3, 12, 0, 0], [3, 1, 6, 9, 0, 0], [3, 2, 5, 13, 0, 0], [3, 2, 3, 12, 1, 0], [3, 2, 3, 12, 0, 1], [4, 2, 5, 12, 0, 0], [4, 3, 4, 16, 0, 0], [4, 2, 3, 12, 1, 1], [5, 3, 4, 15, 0, 1]];
if (isMainThread) {
  const funde = STUFEN.map(() => []), spiegel = (b) => b.split('/').map((z) => [...z].reverse().join('')).join('/'), dauer = (+process.argv[2] || 50) * 1000; let offen = require('os').cpus().length;
  for (let i = offen; i--;) new Worker(__filename, { workerData: dauer }).on('message', ([s, f]) => funde[s].push(f)).on('exit', () => {
    if (--offen) return;
    const einmal = (l) => l.filter((r, i) => !l.slice(0, i).some((q) => q.brett === r.brett || q.brett === spiegel(r.brett)));
    const liste = STUFEN.flatMap(([zuege, ziel, zahl], s) => einmal(funde[s].sort((a, b) => a.wege - b.wege || a.steine - b.steine)).slice(0, zahl).map(({ brett }) => ({ zuege, ziel, brett })));
    console.log(STUFEN.map((s, i) => `${s[0]} Züge, ${s[1]} Vierer: ${funde[i].length} gefunden`).join('\n'), liste.length);
    fs.writeFileSync(path.join(__dirname, '../raetsel-bretter.js'), `/* Erzeugt von test/raetsel-bauen.js, Zeichen siehe raetsel.js. */\nwindow.RAETSEL = [\n${liste.map((r) => `  { zuege: ${r.zuege}, ziel: ${r.ziel}, brett: '${r.brett}' },`).join('\n')}\n];\n`);
  });
} else {
  const ende = Date.now() + workerData, wahl = (n) => Math.floor(Math.random() * n), gesehen = STUFEN.map(() => 0);
  /** Geht es auch ganz ohne Kippen? */
  const ohneKippen = (s, t) => s.sieger === 0 || (t > 0 && R.zuege(s).some((z) => { if (typeof z !== 'number') return false; const f = R.kopie(s); R.zug(f, z); return ohneKippen(f, t - 1); }));
  const wege = (s, t) => (s.sieger === 0 ? 1 : t === 0 ? 0 : R.zuege(s).reduce((k, z) => { const f = R.kopie(s); R.zug(f, z); return k + wege(f, t - 1); }, 0));
  for (let v = wahl(99); Date.now() < ende; v++) {
    let i = v % STUFEN.length; const [zuege, ziel, zahl, max, joker, nagel] = STUFEN[i]; if (gesehen[i] >= zahl * 3) continue;
    const s = L.stand({ brett: '......', ziel }), steine = max - wahl(4);
    for (let k = 0; k < nagel; k++) s.feld[(1 + wahl(4)) * 6 + 1 + wahl(4)] = R.NAGEL;
    for (let k = 0; k < steine; k++) { const x = wahl(6); if (!R.frei(s, x)) continue; s.feld[R.landung(s, x) * 6 + x] = k < joker ? R.JOKER : Math.random() < 0.6 ? 1 : 2; }
    if (R.reihen(s).length) continue;
    const l = L.loesen(s, zuege); if (l.laenge !== zuege || l.zuege.length !== 1 || ohneKippen(s, zuege)) continue;
    gesehen[i]++;
    const zeilen = Array.from({ length: 6 }, (_, z) => [...s.feld.slice(z * 6, z * 6 + 6)].map((c) => ({ 0: '.', 1: 'r', 2: 'b', 8: 'j', 9: '#' }[c])).join(''));
    while (zeilen[0] === '......') zeilen.shift();
    parentPort.postMessage([i, { brett: zeilen.join('/'), wege: wege(s, zuege), steine }]);
  }
}
