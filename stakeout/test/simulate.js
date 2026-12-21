/* Plays computer-vs-computer matches: checks the rules hold and reports balance. */
const assert = require('assert'), E = require('../engine.js'), AI = require('../ai.js');
if (process.env.R) Object.assign(E.RULES, JSON.parse(process.env.R));
const N = +process.argv[2] || 200, rounds = +process.argv[3] || 10;
const t = { starter: 0, red: 0, vault: 0, fights: 0, fold: 0, call: 0, raise: 0, ansFold: 0, attWins: 0, spins: 0, pulls: 0, jack: 0, len: 0, margin: 0, leadHalf: 0, acts: 0, land: 0 };
for (let g = 0; g < N; g++) {
  const s = E.newGame({ rounds }); let half = null, guard = 0;
  while (s.winner === null) {
    assert(++guard < 3000);
    if (s.round === Math.ceil(rounds / 2) && half === null) half = E.worth(s, 0) >= E.worth(s, 1) ? 0 : 1;
    const total = () => s.jackpot + [0, 1].reduce((x, p) => x + s.players[p].bank + E.boardChips(s, p), 0) + (s.showdown ? s.showdown.a + s.showdown.d : 0);
    const before = total(), a = AI.chooseAction(s);
    if (a.type === 'end') { const r = E.endTurn(s); if (r.pull) { t.pulls++; t.jack += r.pull.won; } continue; }
    t.acts++;
    if (a.type === 'bet') { E.bet(s, a.i, a.n); continue; }
    if (a.type === 'deploy') E.deploy(s, a.k, a.n);
    else if (E.move(s, a.from, a.to, a.n, a.loaded) === 'showdown') {
      t.fights++;
      const d = AI.chooseDefence(s); t[d.choice]++; E.defend(s, d.choice, d.n, d.loaded);
      if (s.showdown && s.showdown.stage === 'answer') { const x = AI.chooseAnswer(s); if (x.choice === 'fold') t.ansFold++; E.answer(s, x.choice, x.loaded); }
      while (s.showdown) {
        if (s.showdown.stage === 'spin') { E.spin(s); t.spins++; t.attWins += s.showdown.attWins; }
        else if (s.showdown.stage === 'respin') E.respin(s, AI.chooseRespin(s));
        else E.settle(s);
      }
    }
    assert.equal(total(), before, 'chips must be conserved');
    for (const h of Object.values(s.hexes)) assert(h.owner === null ? h.chips === 0 : h.chips > 0, 'owned land holds chips');
    for (const p of s.players) assert(p.bank >= 0);
  }
  t.starter += s.winner === s.starter; t.red += s.winner === 0; t.vault += s.how === 'vault'; t.len += s.round;
  t.margin += Math.abs(E.worth(s, 0) - E.worth(s, 1)); if (half !== null) { t.halves = (t.halves||0)+1; t.leadHalf += half === s.winner; } t.land += E.owned(s, 0).length + E.owned(s, 1).length;
}
const pc = (a, b) => (100 * a / b).toFixed(0) + '%';
console.log({ games: N, starterWins: pc(t.starter, N), redWins: pc(t.red, N), byVault: pc(t.vault, N), avgRounds: t.len / N, halfwayLeaderWins: pc(t.leadHalf, t.halves), avgMargin: t.margin / N, landTaken: t.land / N, showdownsPerGame: t.fights / N, fold: pc(t.fold, t.fights), call: pc(t.call, t.fights), raise: pc(t.raise, t.fights), attackerFoldsToRaise: pc(t.ansFold, t.raise), attackerWinsSpin: pc(t.attWins, t.spins), jackpotPulls: t.pulls / N, jackpotsWon: t.jack / N, actions: t.acts / N });
