/* Lässt Bots gegeneinander spielen und zeigt, ob die Plätze gleich gut sind und wie lange es dauert.
   Aufruf: node test/simulate.js [Partien je Spielerzahl] */
const R = require('../rules.js'), Bot = require('../bot.js');
/** Führt einen Schritt aus; bots darf je Platz eine eigene next-Funktion haben. */
function step(g, next = Bot.next) {
  const a = next(g);
  if (a.do === 'target') { if (!R.setTarget(g, a.i)) throw new Error('Ziel ungültig'); }
  else if (a.do === 'roll') { g.dice.forEach((d, i) => { d.held = a.hold[i]; }); if (!R.canRoll(g)) throw new Error('Wurf ungültig'); R.roll(g); R.settle(g); }
  else if (a.do === 'bank') { if (!R.canBank(g)) throw new Error('Kassieren ungültig'); R.bank(g); }
  else if (a.do === 'gamble') { if (!R.canGamble(g, a.what)) throw new Error('Zocken ungültig'); R.bank(g, a.what, R.flip(g) ? 2 : 0); }
  else if (a.do === 'buy') { if (!R.canBuy(g, a.k)) throw new Error('Kauf ungültig: ' + a.k); R.buy(g, a.k); if (a.k === 'wheel') R.land(g, R.spin(g)); }
  if (!g.over && (a.do === 'end' || R.me(g).out)) R.endTurn(g);
}
function play(n, brains = []) {
  const g = R.newGame(Array(n).fill(true));
  while (!g.over) { step(g, brains[g.cur]); if (g.turns > 2000) throw new Error('Partie endet nicht'); }
  return g;
}
module.exports = { play, step };
if (require.main === module) {
  const N = +process.argv[2] || 3000;
  for (const n of [2, 3, 4]) {
    const wins = Array(n).fill(0); const turns = []; let dice = 0;
    for (let i = 0; i < N; i++) { const g = play(n); wins[g.winner]++; turns.push(g.turns); dice += g.players[g.winner].dice; }
    turns.sort((a, b) => a - b);
    console.log(`${n} Burgen, ${R.HP[n]} Leben, Gold ${R.START_GOLD[n]}: Siege je Platz ${wins.map((w) => (100 * w / N).toFixed(1) + '%').join(' ')}, Züge Mitte ${turns[N >> 1]}, lang ${turns[Math.floor(N * 0.9)]}, Würfel des Siegers ${(dice / N).toFixed(1)}`);
  }
}
