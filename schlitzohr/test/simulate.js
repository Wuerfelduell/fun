// Lässt Bots tausende Rennen fahren und zeigt, ob Tempo, Fairness und Können stimmen.
// Aufruf: node schlitzohr/test/simulate.js [Rennen je Strecke]
const S = require('../engine.js'), M = Number(process.argv[2]) || 150;
let bad = 0;
const check = (ok, text) => { if (!ok) { bad++; console.log('  FEHLER', text); } };
function race(track, q, levels, startLanes) {
  const w = S.create({ track, q, seats: levels.map((_, i) => i), lanes: startLanes }), bots = levels.map((l) => S.newBot(l)), gas = [], why = {};
  w.go = true;
  while (!w.over && w.t < 200) {
    w.cars.forEach((c, i) => { gas[c.seat] = S.think(w, c, bots[i], 1 / 60); }); S.step(w, 1 / 60, gas);
    for (const e of w.events) if (e.t === 'out') why[e.why] = (why[e.why] || 0) + 1; w.events.length = 0;
  }
  return { w, why };
}
S.TRACKS.forEach((tr, i) => {
  for (const q of [1.15, 1.3, 1.7]) for (const lanes of [2, 3, 4]) {
    const g = S.build(tr, q, lanes); let min = 99;
    for (let l = 0; l < lanes; l++) for (let s = 0; s < g.L; s += .5) { const p = S.at(g, l, s); min = Math.min(min, 1 / Math.max(.001, Math.abs(p.k))); check(p.c > .2 && p.x > 2 && p.x < 98 && p.y > 2 && p.y < g.H - 2, `${tr.id} Spur ${l} bei ${s} liegt falsch`); }
    if (lanes === 4) console.log(tr.id, 'q', q, 'Länge', g.L.toFixed(0), 'engste Kurve', min.toFixed(1), 'Weiche', g.cross.a.toFixed(0), g.cross.b.toFixed(0));
    check(g.cross.a > 0 && g.cross.b < g.L, tr.id + ': Weiche liegt über der Startlinie'); if (g.jump) check(g.jump.a > 0 && g.jump.b < g.L, 'Schanze über der Startlinie');
  }
  for (const levels of [[1, 1, 1, 1], [0, 1, 2, 2]]) {
    const win = [0, 0, 0, 0], why = {}; let time = 0, gap = 0, outs = [0, 0, 0, 0];
    for (let k = 0; k < M; k++) { const r = race(i, 1.3, levels); check(r.w.over, 'Rennen endet nicht'); const o = S.order(r.w); win[o[0].seat]++; time += o[0].time; gap += o[3].time - o[0].time; r.w.cars.forEach((c) => { outs[c.seat] += c.outs; }); for (const x in r.why) why[x] = (why[x] || 0) + r.why[x]; }
    console.log(' ', levels.join(''), 'Siege', win.join('/'), 'Zeit', (time / M).toFixed(1), 'Abstand', (gap / M).toFixed(1), 'Abflüge', outs.map((x) => (x / M).toFixed(1)).join('/'), JSON.stringify(Object.fromEntries(Object.entries(why).map(([a, b]) => [a, +(b / M).toFixed(2)]))));
  }
});
process.exit(bad ? 1 : 0);
