/* node eisstock/test/aufgaben.js: Ist jedes Kunststück schaffbar, und wie oft gelingt der beste Schuss mit zittriger Hand?
   Mehrere Stöcke: Suche Schuss für Schuss, bewertet nach den Blauen, die noch im Haus liegen. */
const G = require('../physik.js'), A = require('../aufgaben.js'), { HAND, gauss } = require('../bot.js');
const only = process.argv[2], run = w => { let n = 0; while (!w.calm && n++ < 3000) w.step(); w.clearShort(); return w; };
let bad = 0;
const keep = (w, q, p = 0) => { const c = Object.assign(w.clone(), { stocks: w.stocks.map(s => ({ ...s })) }); c.shoot(p, q.type, q.angle, q.power, q.spin); return run(c); };
function search(w, a, k) {
  const score = c => a.goal(c) ? 100 : -c.stocks.filter(s => s.p === 1 && s.state === 'on' && Math.hypot(s.x, s.y - 46) < 7.5).length * 10 + (c.ranking().some(r => r.s.p === 0) ? 1 : 0), all = [];
  for (const spin of [0, -1, 1]) for (let i = -16; i <= 16; i++) for (let p = 0.42; p <= 1; p += 0.03) all.push({ type: a.hand[k], angle: i * 0.0115 - spin * 0.05, power: p, spin });
  const good = all.map(q => ({ q, v: score(keep(w, q)) })).filter(e => e.v > (k < a.hand.length - 1 ? -21 : 99)).sort((x, y) => y.v - x.v).slice(0, 60);
  for (const g of good) { g.n = 0; for (let j = 0; j < 12; j++) g.n += Math.min(1, score(keep(w, { ...g.q, angle: g.q.angle + gauss() * HAND.angle * 0.8, power: g.q.power + gauss() * HAND.power * 0.8 })) / 100 + (k < a.hand.length - 1 ? 0.4 : 0)) / 12; }
  return good.sort((x, y) => y.n - x.n);
}
for (const a of A.LIST) {
  if (only && a.id !== only) continue; let w = A.build(a), line = '', ok = a.goal(w) ? 'schon am Anfang erfüllt!' : '';
  for (let k = 0; k < a.hand.length && !ok; k++) {
    const g = search(w, a, k); if (!g.length) { ok = 'NICHT SCHAFFBAR'; break; }
    line += ` ${g[0].q.type} ${g[0].q.angle.toFixed(3)}/${Math.round(g[0].q.power * 100)}/${g[0].q.spin} (${Math.round(g[0].n * 100)} %, ${g.length} Lösungen)`; w = keep(w, g[0].q);
  }
  if (!ok && !a.goal(w)) ok = 'NICHT GELÖST'; if (ok) bad++; console.log(a.id.padEnd(9), ok || 'geht', line);
}
process.exitCode = bad ? 1 : 0;
