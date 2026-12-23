/* Lässt Bots gegeneinander spielen und zeigt, ob Plätze und Burgherren gleich gut sind, wie lange es dauert und wie schwer die Drachen sind.
   Aufruf: node test/simulate.js [Partien je Zeile] */
const R = require('../rules.js'), Bot = require('../bot.js');
/** Führt einen Schritt aus. brains: je Platz 'easy', 'normal' oder 'hard'. */
function step(g, brains) {
  g.brain = brains ? brains[g.cur] : 'normal';
  const a = Bot.next(g);
  if (a.do === 'target') { if (!R.setTarget(g, a.i)) throw new Error('Ziel ungültig'); }
  else if (a.do === 'roll') { g.dice.forEach((d, i) => { d.held = a.hold[i]; }); if (!R.canRoll(g)) throw new Error('Wurf ungültig'); R.roll(g); R.settle(g); }
  else if (a.do === 'bank') { if (!R.canBank(g)) throw new Error('Kassieren ungültig'); R.bank(g); }
  else if (a.do === 'gamble') { if (!R.canGamble(g, a.what)) throw new Error('Zocken ungültig'); R.bank(g, a.what, R.flip(g) ? 2 : 0); }
  else if (a.do === 'buy') { if (!R.canBuy(g, a.k)) throw new Error('Kauf ungültig: ' + a.k); R.buy(g, a.k); if (a.k === 'wheel') R.land(g, R.spin(g)); }
  if (!g.over && (a.do === 'end' || R.me(g).out)) R.endTurn(g);
  for (const p of g.players) if (p.hp < 0 || p.gold < 0 || p.armor < 0 || (!p.dragon && p.armor > R.MAX_ARMOR)) throw new Error('Kaputter Stand ' + JSON.stringify(p));
}
const deal = (n) => { const l = Object.keys(R.LORDS); return Array.from({ length: n }, () => l.splice(Math.floor(Math.random() * l.length), 1)[0]); };
function play(n, opts = {}, brains) {
  const g = R.newGame(Array(n).fill(true), { lords: deal(n), ...opts });
  while (!g.over) { step(g, brains); if (g.turns > 2000) throw new Error('Partie endet nicht'); }
  return g;
}
module.exports = { play, step, deal };
const pct = (x) => (100 * x).toFixed(0) + ' %';
const JOBS = {
  ...Object.fromEntries([2, 3, 4, 5, 6].map((n) => [`${n} Burgen`, (N) => {
    const wins = Array(n).fill(0), turns = [], lords = {}; let dice = 0;
    for (let i = 0; i < N; i++) { const g = play(n); wins[g.winner]++; turns.push(g.turns); dice += g.players[g.winner].dice; g.players.forEach((p, k) => { const l = lords[p.lord] = lords[p.lord] || [0, 0]; l[0]++; l[1] += k === g.winner; }); }
    turns.sort((a, b) => a - b);
    return `Siege je Platz ${wins.map((w) => pct(w / N)).join(' ')}, Züge Mitte ${turns[N >> 1]}, lang ${turns[Math.floor(N * 0.9)]}, Würfel des Siegers ${(dice / N).toFixed(1)}\n   Burgherren (100 = Durchschnitt): ${Object.entries(lords).sort().map(([k, [a, b]]) => `${k} ${(100 * n * b / a).toFixed(0)}`).join(', ')}`;
  }])),
  ...Object.fromEntries([['normal', 'easy'], ['hard', 'normal']].map(([a, b]) => [`${a} gegen ${b}`, (N) => { const M = N >> 2; let w = 0; for (let i = 0; i < M; i++) { const l = i % 2 ? [a, b] : [b, a]; w += l[play(2, {}, l).winner] === a; } return pct(w / M); }])),
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`Drachenjagd mit ${n}`, (N) => R.DRAGONS.map((d, level) => { const M = N >> 3; let w = 0, r = 0; for (let i = 0; i < M; i++) { const g = play(n, { mode: 'dragon', level }); w += g.won; r += g.round; } return `${d.name} ${pct(w / M)} (${(r / M).toFixed(0)} R.)`; }).join(', ')])),
};
if (require.main === module) {
  const { Worker, isMainThread, workerData } = require('worker_threads'), N = +process.argv[2] || 2000;
  if (isMainThread) { // jeder Teil rechnet für sich, höchstens vier gleichzeitig
    const todo = Object.keys(JOBS), go = () => { const j = todo.shift(); if (j) new Worker(__filename, { argv: [N], workerData: j }).on('exit', go); };
    for (let i = 0; i < 4; i++) go();
  } else console.log(`${workerData}: ${JOBS[workerData](N)}`);
}
