// Bots gegeneinander: prüft, dass jede Runde endet, und misst Dauer und Fairness.
// Aufruf: node autoscooter/test/simulate.js [Runden je Aufstellung] [Rundenart] [Aufstellung]
const S = require('../engine.js'), Bot = require('../bot.js');
const G = +process.argv[2] || 60, ONLY = process.argv[3], CREW = process.argv[4];
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 + t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function round(seed, arena, mode, { levels, teams, boss, q: wide, tap }, q) {
  const rand = mulberry(seed), n = levels.length;
  const w = S.create({ arena, mode, q: wide || q, rand, cars: levels.map((_, i) => ({ seat: i, home: n > 4 ? { 5: [145, 90, 35, -40, -140], 6: [145, 90, 35, -35, -90, -145] }[n][i] * Math.PI / 180 : Math.PI / 4 + i * Math.PI * 2 / n, team: teams ? teams[i] : i, boss: boss === i })) });
  const bots = levels.map((l, i) => l < 0 ? () => false : Bot.create(i, l)), st = { falls: 0, pushed: 0, first: 0, hits: 0, arm: 0 };
  const left = levels.map(() => 0);
  while (!w.over) {
    // tap: statt zu halten nur tippen, wie es fünf und sechs Leute tun
    S.step(w, 1 / 120, bots.map((b, i) => { const g = b(w); if (!tap) return g; if (g && left[i] <= 0) left[i] = S.C.tap; left[i] -= 1 / 120; return left[i] > 0; }));
    for (const e of w.events) { if (e.t === 'fall') { st.falls++; if (e.by >= 0) st.pushed++; st.first = st.first || w.t; } if (e.t === 'hit') st.hits++; if (e.t === 'besen') st.arm++; }
    w.events.length = 0;
    for (const c of w.cars) if (!isFinite(c.x + c.y + c.vx + c.a) || c.stars < 0) throw new Error(`Zahl kaputt: ${arena} ${mode}`);
    if (w.t > 90) throw new Error(`Runde endet nicht: ${arena} ${mode} ${levels} ${seed}`);
  }
  return { ...st, t: w.t, win: w.winners };
}
const CREWS = { '4 normal': { levels: [1, 1, 1, 1] }, '2 normal': { levels: [1, 1] }, 'lieb normal fies normal': { levels: [0, 1, 2, 1] }, '2 gegen 2': { levels: [1, 1, 1, 1], teams: [0, 0, 1, 1] }, 'Boss gegen drei': { levels: [1, 1, 1, 1], boss: 3 }, 'fies gegen Boss': { levels: [2, 1], boss: 1 }, '6 normal': { levels: [1, 1, 1, 1, 1, 1], q: 0.44, tap: true }, '5 normal': { levels: [1, 1, 1, 1, 1], q: 0.44, tap: true }, '3 gegen 3': { levels: [1, 1, 1, 1, 1, 1], teams: [0, 0, 0, 1, 1, 1], q: 0.44, tap: true }, 'einer schläft': { levels: [-1, 1, 1, 1] } };
for (const mode of S.MODES.filter((m) => !ONLY || m === ONLY)) for (const [name, crew] of Object.entries(CREWS).filter(([k]) => !CREW || k.includes(CREW))) for (const arena of S.ARENAS) {
  const r = []; for (let i = 0; i < G; i++) r.push(round(i * 97 + 5, arena, mode, crew, i % 2 ? 1.3 : 1));
  const av = (f) => (r.reduce((s, x) => s + f(x), 0) / G), wins = crew.levels.map((_, i) => r.filter((x) => x.win.includes(i)).length), ts = r.map((x) => x.t).sort((a, b) => a - b);
  console.log(`${mode.padEnd(7)}${name.padEnd(24)}${arena.padEnd(10)} Dauer ${ts[0].toFixed(0)}/${ts[G >> 1].toFixed(0)}/${ts[G - 1].toFixed(0)} s  erster Sturz ${av((x) => x.first).toFixed(1)}  Stürze ${av((x) => x.falls).toFixed(1)}  geschubst ${(100 * av((x) => x.pushed) / av((x) => x.falls)).toFixed(0)} %  Treffer ${av((x) => x.hits).toFixed(0)}  Siege ${wins.join('/')}`);
}
