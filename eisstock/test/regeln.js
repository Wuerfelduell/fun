/* node eisstock/test/regeln.js [Runden]: Physik, Wertung und eine Reihe von Bot-Kehren ohne Bild. */
const G = require('../physik.js'), Bot = require('../bot.js'), assert = require('assert');
const run = w => { let n = 0; while (!w.calm && n++ < 3000) w.step(); assert(n < 3000, 'kommt nicht zur Ruhe'); return n * G.DT; };
const put = (w, p, x, y, type = 'normal') => { const s = w.shoot(p, type, 0, 0); s.x = x; s.y = y; s.vx = s.vy = s.w = 0; return s; };
const at = (x = 0, y = 46) => ({ x, y });

{ // Wertung: 3 für den besten, 2 für jeden weiteren vor dem ersten fremden
  const w = new G.World(at()); put(w, 0, 0, 48); put(w, 0, 0, 43); put(w, 1, 4, 46); put(w, 0, -6, 46);
  const r = w.result(); assert.deepStrictEqual([r.p, r.points, r.stones.length], [0, 5, 2]);
  assert.strictEqual(new G.World(at()).result().p, -1);
}
{ // zu kurz, in den Schnee
  const w = new G.World(at()); w.shoot(0, 'normal', 0, 0.2); run(w); assert.strictEqual(w.clearShort().length, 1); assert.strictEqual(w.ranking().length, 0);
  w.shoot(0, 'normal', 0.4, 0.6); run(w); assert.strictEqual(w.stocks[1].state, 'weg');
}
{ // hart getroffene Daube kommt ins Haus zurück, auch wenn die Mitte belegt ist
  const w = new G.World(at(0, 44)); put(w, 1, 0, 46.9); put(w, 1, 2.5, 46); w.shoot(0, 'normal', 0, 0.9); run(w);
  assert(Math.hypot(w.daube.x, w.daube.y - 46) <= G.HOUSE.r); assert(w.isFree(w.daube.x, w.daube.y));
}
{ // Dicker schiebt weiter als ein Normaler, Pickerter bleibt eher liegen
  const push = (a, b) => { const w = new G.World(at(5, 46)), t = put(w, 1, 0, 40, b); t.stuck = b === 'pick'; w.shoot(0, a, 0, 0.62); run(w); return t.y - 40; };
  const n = push('normal', 'normal'), d = push('dick', 'normal'), p = push('normal', 'pick'); console.log('Schub normal', n.toFixed(1), 'dick', d.toFixed(1), 'gegen Pickerten', p.toFixed(1)); assert(d > n && n > p * 2);
}
{ // gleiche Lage, gleicher Schuss
  const f = () => { const w = new G.World(at(1, 45), { wind: 0.5 }); put(w, 1, 0, 44); w.shoot(0, 'normal', 0.01, 0.6); run(w); return JSON.stringify(w.stocks); }; assert.strictEqual(f(), f());
}
const N = Number(process.argv[2] || 30), wins = [0, 0], start = [0, 0]; let pts = 0, zero = 0, ms = 0, shots = 0, time = 0, dist = 0;
for (let k = 0; k < N; k++) {
  const w = new G.World(at(Math.random() * 4 - 2, 43 + Math.random() * 6), [{}, { glide: 1.3 }, { wind: 0.5 }, { holes: [{ x: 3, y: 40, r: 1.3 }] }][k % 4]), hands = [0, 1].map(() => k % 2 ? ['dick', 'pick', 'normal', 'normal'] : Array(4).fill('normal'));
  for (let i = 0; i < 8; i++) {
    const p = i % 2, t = Date.now(), plan = new Bot.Planner(w, p, hands[p]); while (!plan.work(500)); ms += Date.now() - t; shots++;
    const q = plan.shot(); hands[p].splice(hands[p].indexOf(q.type), 1); w.shoot(p, q.type, q.angle, q.power, q.spin); time += run(w); w.clearShort(); if (!i && w.ranking()[0]) dist += w.ranking()[0].d;
  }
  const r = w.result(); if (r.p < 0) zero++; else { wins[r.p]++; pts += r.points; }
}
console.log(`${N} Bot-Kehren: Anfänger ${wins[0]}, Letzter ${wins[1]}, leer ${zero}, Punkte im Schnitt ${(pts / N).toFixed(1)}, Rechnen ${Math.round(ms / shots)} ms, Schuss ${(time / shots).toFixed(1)} s, erster Stock liegt ${(dist / N).toFixed(1)} weg`);
{ // Drall zieht in seine Richtung, Fassl wirft zurück, Krapfen zählt nur einmal, Teams werten gemeinsam
  const x = spin => { const w = new G.World(at(9, 60)); w.shoot(0, 'normal', 0, 0.57, spin); run(w); return w.stocks[0].x; }; console.log('Drall', x(1).toFixed(1)); assert(x(1) > 3 && Math.abs(x(1) + x(-1)) < 1e-6 && x(0) === 0);
  const f = new G.World(at(5, 50), { posts: [{ x: 0, y: 40, r: 1.2 }], treats: [{ x: 0, y: 20, r: 0.8 }] }); f.shoot(1, 'normal', 0, 0.7); run(f); assert(f.stocks[0].y < 38 && f.treats[0].by === 1);
  const t = new G.World(at(), {}, [0, 1, 0, 1]); put(t, 0, 0, 48); put(t, 2, 0, 43); put(t, 1, 5, 46); assert.strictEqual(t.result().points, 5);
}
