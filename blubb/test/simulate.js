// Lässt Bots gegeneinander spielen und prüft nach jedem Zug die Regeln.
// Aufruf: node blubb/test/simulate.js [Partien] [Nummer der Reihe]   Mit Nummer läuft nur diese, so gehen mehrere gleichzeitig.
const R = require('../regeln.js'), B = require('../bot.js'), P = Number(process.argv[2]) || 200;
function pruefen(G) {
  for (const s of G.sitze) if (s) {
    for (const q of s.schiffe) if (!R.passt(s.schiffe, q)) throw Error('Schiffe berühren sich');
    s.feld.forEach((f, c) => { const da = s.schiffe.some((q) => R.felder(q).includes(c)); if (f === 'w' && da) throw Error('Schiff auf offenem Wasser'); if ('xg'.includes(f) && !da) throw Error('Treffer ohne Schiff'); });
    if (s.dampf < 0) throw Error('Dampf unter null');
  }
}
/** typen: Bots je Sitz, oder die Nummer eines Ligaspiels mit einer Bürste an Stelle des Menschen */
function partie(typen) {
  const liga = typeof typen === 'number', G = liga ? B.ligaspiel(typen) : R.neu(typen, true), nutz = {}, treff = {};
  if (liga) G.sitze[0].typ = 'buerste';
  R.weiter(G); if (liga) B.ligastart(G);
  const erster = G.dran;
  while (G.sieger === null && !(liga && G.sitze[0].raus)) {
    const a = B.denken(G);
    if (R.sperre(G, G.dran, a.art) || !R.waffen(G.sitze[G.dran]).includes(a.art)) throw Error('unerlaubt ' + a.art);
    if (['kanone', 'aal'].includes(a.art) && !R.offen(G.sitze[a.ziel].feld[a.c])) throw Error('schon offen');
    const e = R.tu(G, a); nutz[a.art] = (nutz[a.art] || 0) + 1;
    treff[a.art] = (treff[a.art] || 0) + e.ev.filter((x) => x.t === 'treffer').length;
    pruefen(G);
    if (!e.nochmal && G.sieger === null) { R.weiter(G); pruefen(G); }
    if (G.zug > 1000) throw Error('endlos');
  }
  return { G, erster, nutz, treff, sieger: G.sieger ?? 1 };
}
function reihe(name, typen) {
  const sieg = [0, 0, 0, 0, 0, 0], nutz = {}, treff = {}, wahl = {}; let zuege = 0, erster = 0;
  for (let i = 0; i < P; i++) {
    const r = partie(typen); sieg[r.sieger]++; zuege += r.G.zug; erster += r.sieger === r.erster;
    r.G.sitze.forEach((s, k) => s && Object.values(s.wahl).forEach((w) => { wahl[w] ??= [0, 0]; wahl[w][0]++; wahl[w][1] += k === r.sieger; }));
    for (const k in r.nutz) { nutz[k] = (nutz[k] || 0) + r.nutz[k] / P; treff[k] = (treff[k] || 0) + r.treff[k] / P; }
  }
  const pz = (x) => `${Math.round(100 * x)}%`;
  if (typeof typen === 'number') { console.log(name.padEnd(28), 'Bürste als Mensch gewinnt', pz(sieg[0] / P), '| Züge', (zuege / P).toFixed(1)); return; }
  console.log(name.padEnd(28), 'Siege', typen.map((t, i) => pz(sieg[i] / P)).join(' '), '| Erster', pz(erster / P), '| Züge', (zuege / P).toFixed(1), '\n   ', Object.keys(nutz).map((k) => `${k} ${nutz[k].toFixed(1)}× (${(treff[k] / nutz[k]).toFixed(2)})`).join(', '), '\n    Siege mit', Object.keys(wahl).map((w) => `${w} ${pz(wahl[w][1] / wahl[w][0])}`).join(', '));
}
const REIHEN = [['Bürste gegen Bürste', ['buerste', 'buerste']], ['Bürste gegen Schwamm', ['buerste', 'schwamm']], ['Schwamm gegen Lappen', ['schwamm', 'lappen']], ['Vier Schwämme', ['schwamm', 'schwamm', 'schwamm', 'schwamm']], ['Fünf Schwämme', Array(5).fill('schwamm')], ['Sechs Schwämme', Array(6).fill('schwamm')], ...B.LIGA.map((l, i) => [`Liga ${i + 1}: ${l.name}`, i])];
REIHEN.filter((_, i) => !process.argv[3] || i === Number(process.argv[3])).forEach(([n, t]) => reihe(n, t));
