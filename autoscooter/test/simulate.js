// Bots gegeneinander: prüft, dass jede Runde endet, und misst Dauer und Fairness.
// Aufruf: node autoscooter/test/simulate.js [Runden je Aufstellung]
const S = require('../engine.js'), Bot = require('../bot.js');
const G = +process.argv[2] || 150;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 + t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function round(seed, arena, levels, q) {
  const rand = mulberry(seed), n = levels.length;
  const w = S.create({ arena, q, rand, cars: levels.map((_, i) => ({ seat: i, home: Math.PI / 4 + i * Math.PI * 2 / n })) });
  const bots = levels.map((l, i) => l < 0 ? () => false : Bot.create(i, l)), st = { falls: 0, pushed: 0, first: 0, hits: 0 };
  while (!w.over) {
    S.step(w, 1 / 120, bots.map((b) => b(w)));
    for (const e of w.events) { if (e.t === 'fall') { st.falls++; if (e.by >= 0) st.pushed++; st.first = st.first || w.t; } if (e.t === 'hit') st.hits++; }
    w.events.length = 0;
    for (const c of w.cars) if (!isFinite(c.x + c.y + c.vx + c.a)) throw new Error('Zahl kaputt');
    if (w.t > 90) throw new Error(`Runde endet nicht: ${arena} ${levels} ${seed}`);
  }
  return { ...st, t: w.t, win: w.winner };
}
for (const [name, levels] of [['4 normal', [1, 1, 1, 1]], ['2 normal', [1, 1]], ['lieb/normal/fies/normal', [0, 1, 2, 1]], ['4 fies', [2, 2, 2, 2]], ['Mensch schläft', [-1, 1, 1, 1]]])
  for (const arena of S.ARENAS) {
    const r = []; for (let i = 0; i < G; i++) r.push(round(i * 97 + 5, arena, levels, i % 2 ? 1.3 : 1));
    const av = (f) => (r.reduce((s, x) => s + f(x), 0) / G);
    const wins = levels.map((_, i) => r.filter((x) => x.win === i).length), ts = r.map((x) => x.t).sort((a, b) => a - b);
    console.log(`${name.padEnd(24)} ${arena.padEnd(10)} Dauer ${ts[0].toFixed(0)}/${ts[G >> 1].toFixed(0)}/${ts[G - 1].toFixed(0)} s  erster Sturz ${av((x) => x.first).toFixed(1)}  geschubst ${(100 * av((x) => x.pushed) / av((x) => x.falls)).toFixed(0)} %  Treffer ${av((x) => x.hits).toFixed(0)}  Siege ${wins.join('/')}  Remis ${r.filter((x) => x.win < 0).length}`);
  }
