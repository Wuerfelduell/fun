/* Prüft jede Bahn: Ist sie zu schaffen, was wirft der Bot, was ein zufälliger Wurf geradeaus? Und ob gleicher Wurf gleich ausgeht.
   node kegeln/test/regeln.js [bahn] [Würfe] */
const K = require('../physik.js'), B = require('../bahnen.js'), Bot = require('../bot.js');
const [only, N = 24] = process.argv.slice(2); let bad = 0;
for (const L of B.filter(b => !only || b.id === only)) {
  const row = [], blind = []; let ms = 0, clear = 0, pudel = 0;
  for (let i = 0; i < N; i++) {
    const w = new K.World(L); w.quiet = true; w.tick = Math.random() * 5000 | 0; const t0 = Date.now(), p = new Bot.Planner(w, w.tick + 300); while (!p.work(50)); ms += Date.now() - t0;
    const s = p.shot(0); w.tick = s.tick; const c = w.clone(); for (const q of [w, c]) { q.throw(s); for (let n = 0; n < 4000 && !q.done; n++) q.step(); }
    if (!w.done) { bad++; console.log(L.id, 'Wurf endet nicht'); }
    if (w.pins.some((q, k) => q.x !== c.pins[k].x)) { bad++; console.log(L.id, 'nicht wiederholbar'); }
    if (w.pins.some(q => !Number.isFinite(q.x + q.y + q.z))) { bad++; console.log(L.id, 'kaputte Zahlen'); }
    if (w.roll.fate) pudel++; const n = w.clear(); row.push(n); if (n === 9) clear++;
    const z = new K.World(L); z.tick = s.tick + i * 37; blind.push(Math.max(0, Bot.full(z, { ...Bot.shaky({ x: 0, angle: 0, speed: 10, spin: 0 }, 3), tick: z.tick })));
  }
  const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1); if (avg(row) < 3) { bad++; }
  console.log(L.id.padEnd(10), 'Bot', avg(row), 'alle Neune', clear + '/' + N, 'Pudel', pudel, '| blind geradeaus', avg(blind), '| Rechnen', Math.round(ms / N), 'ms');
}
process.exitCode = bad ? 1 : 0;
