/* Sechs Bälle, Gewürze und wilde Schläge auf jeder Bahn: Kein Ball darf das Feld verlassen, alle müssen liegen bleiben.
   node minigolf/test/zufall.js [Runden je Bahn] */
const G = require('../physik.js'), LANES = require('../bahnen.js'), N = Number(process.argv[2]) || 25;
let bad = 0, got = 0;
const inside = (L, x, y) => L.outlines.some(o => { let c = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > y) !== (o[j][1] > y) && x < (o[j][0] - o[i][0]) * (y - o[i][1]) / (o[j][1] - o[i][1]) + o[i][0]) c = !c; return c; });
for (const def of LANES) {
  const L = G.build(def), out = [];
  for (const [x, y] of def.spice) { const w = new G.World(L); if (w.blocked(x, y, -3)) out.push(`Gewürz ${x},${y} in der Wand`); }
  for (let n = 0; n < N; n++) {
    const w = new G.World(L, Math.random() * 9999 | 0); def.spice.forEach(([x, y], i) => w.items.push({ x, y, type: ['pfeffer', 'honig', 'chili'][(i + n) % 3] }));
    for (let i = 0; i < 6; i++) w.add(i, ...w.free(...def.tee));
    for (let s = 0; s < 18; s++) {
      const b = w.balls[s % 6]; if (b.state !== 'on') continue; w.shoot(b, Math.random() * 6.3, Math.random());
      let k = 0; do { w.step(); k++; } while (!w.calm && k < 22 / G.DT);
      if (!w.calm) { out.push('kommt nicht zur Ruhe'); w.balls.forEach(q => { q.still = true; }); }
      for (const q of w.balls) if (q.state === 'on' && !inside(L, q.x, q.y)) { out.push(`Ball draußen bei ${q.x.toFixed()},${q.y.toFixed()}`); q.state = 'weg'; }
    }
    got += w.events.filter(e => e.type === 'gewürz').length;
  }
  if (out.length) { bad++; console.log(def.id, out.length, [...new Set(out)].slice(0, 4).join(' | ')); }
}
console.log(bad ? 'FEHLER' : 'alles in Ordnung', '| Gewürze eingesammelt', got); process.exitCode = bad ? 1 : 0;
