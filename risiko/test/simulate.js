// Bots gegeneinander: prüft die Regeln und misst Dauer und Fairness.
// Aufruf: node risiko/test/simulate.js [Partien je Aufstellung] [Teil/Teile]. Mit 1/4 bis 4/4 laufen
// vier Teile nebeneinander. OFFEN darf nie vorkommen: jede Partie muss enden.
const R = require('../engine.js'), Bot = require('../ai.js');
const G = +process.argv[2] || 100, [TEIL, TEILE] = (process.argv[3] || '1/1').split('/').map(Number);
let nr = 0; const dran = () => nr++ % TEILE === TEIL - 1;
function check(s) {
  for (let i = 0; i < R.N; i++) if (!(s.arm[i] >= 1) || s.own[i] < 0) throw new Error('Feld ' + i + ' ungültig');
  s.players.forEach((p, k) => { if (p.alive !== R.count(s, k) > 0) throw new Error('Spieler ' + k + ' falsch als lebend geführt'); });
}
function play(levels, short, karte, kraft, tiere) {
  const s = R.create({ players: levels.map((level, i) => ({ animal: tiere ? tiere[i] : i, kind: 'bot', level })), short, karte, kraft, first: 0 });
  const st = { attacks: 0, rolls: 0, turns: 0, ms: 0 };
  while (s.phase !== 'over' && st.turns < 600) {
    const t0 = performance.now(); let c;
    while ((c = Bot.cards(s)) && s.pool >= 0) R.trade(s, c);
    while (s.pool) { const [f, n] = Bot.place(s); if (!R.place(s, f, n)) throw new Error('Setzen ging nicht'); }
    if (!R.toAttack(s)) throw new Error('Angriffsphase gesperrt');
    let a;
    while (s.phase === 'attack' && (a = Bot.attack(s))) {
      st.attacks++;
      while (s.phase === 'attack' && R.canAttack(s, a[0], a[1])) { const r = R.roll(s, a[0], a[1]); st.rolls++; if (!r) throw new Error('Wurf ging nicht'); if (r.won || !Bot.keep(s, a[0], a[1])) break; }
      if (s.pending) R.follow(s, Bot.follow(s));
      check(s);
    }
    if (s.phase === 'over') break;
    R.toMove(s); let m; const wer = s.turn;
    while (s.turn === wer && s.phase === 'move' && (m = Bot.move(s))) if (!R.move(s, ...m)) throw new Error('Verschieben ging nicht');
    if (s.turn === wer && s.phase === 'move') R.endTurn(s);
    check(s); st.turns++; st.ms = Math.max(st.ms, performance.now() - t0);
  }
  return { ...st, winner: s.winner, round: s.round };
}
function series(name, levels, short, rotate, karte, kraft) {
  if (!dran()) return;
  const win = Array(levels.length).fill(0), byLevel = {}, rounds = []; let att = 0, rolls = 0, turns = 0, ms = 0, open = 0;
  for (let g = 0; g < G; g++) {
    const lv = rotate ? levels.map((_, i) => levels[(i + g) % levels.length]) : levels;
    const r = play(lv, short, karte, kraft); if (r.winner < 0) { open++; continue; }
    win[r.winner]++; byLevel[lv[r.winner]] = (byLevel[lv[r.winner]] || 0) + 1; rounds.push(r.round); att += r.attacks; rolls += r.rolls; turns += r.turns; ms = Math.max(ms, r.ms);
  }
  rounds.sort((a, b) => a - b); const q = p => rounds[Math.floor(p * (rounds.length - 1))];
  console.log(name.padEnd(26), 'Siege nach Sitz', win.map(w => Math.round(w / G * 100) + '%').join(' '), rotate ? JSON.stringify(byLevel) : '', '| Runden', q(.1), q(.5), q(.9), '| Angriffe/Zug', (att / turns).toFixed(1), 'Würfe/Zug', (rolls / turns).toFixed(1), '| längster Zug ms', Math.round(ms), open ? 'OFFEN ' + open : '');
}
for (const short of [true, false]) for (const n of [2, 3, 4]) series((short ? 'kurz' : 'lang') + ' ' + n + ' schwer', Array(n).fill('schwer'), short);
for (const lv of ['mittel', 'leicht']) for (const short of [true, false]) for (const n of [2, 3, 4]) series((short ? 'kurz' : 'lang') + ' ' + n + ' ' + lv, Array(n).fill(lv), short);
series('Stufen schwer/mittel', ['schwer', 'mittel'], true, true);
series('Stufen mittel/leicht', ['mittel', 'leicht'], true, true);
series('Stufen alle drei', ['schwer', 'mittel', 'leicht'], true, true);
R.KARTEN.forEach((K, k) => series('kurz 4 ' + K.name, Array(4).fill('schwer'), true, false, k));
for (const n of [5, 6]) {
  for (const k of [0, 1, 2, 4]) series('kurz ' + n + ' ' + R.KARTEN[k].name, Array(n).fill('mittel'), true, false, k);
  series('kurz ' + n + ' schwer', Array(n).fill('schwer'), true, false, 4);
  series('lang ' + n + ' mittel', Array(n).fill('mittel'), false, false, 4);
}
{ // Kräfte zu sechst auf der großen Karte
  const w = Array(6).fill(0);
  if (dran()) {
    for (let g = 0; g < G; g++) { const t = [0, 1, 2, 3, 4, 5].map(i => (i + g) % 6), r = play(Array(6).fill('mittel'), true, 4, true, t); if (r.winner >= 0) w[t[r.winner]]++; }
    console.log('Kräfte zu sechst'.padEnd(26), 'Krabben Wale Enten Frösche Schweine Quallen', w.map(x => Math.round(x / G * 100) + '%').join(' '));
  }
}
// Kräfte: Siege je Tier, die Sitze werden durchgewechselt
R.KARTEN.forEach((K, k) => {
  if (!dran()) return;
  const w = [0, 0, 0, 0];
  for (let g = 0; g < G; g++) { const t = [0, 1, 2, 3].map(i => (i + g) % 4), r = play(Array(4).fill('schwer'), true, k, true, t); if (r.winner >= 0) w[t[r.winner]]++; }
  console.log(('Kräfte ' + K.name).padEnd(26), 'Krabben Wale Enten Frösche', w.map(x => Math.round(x / G * 100) + '%').join(' '));
});
