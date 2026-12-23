/* Prüft jede Bahn: Der Bot spielt sie mit ruhiger und mit zittriger Hand. Gezeigt werden Schläge und die Quote für ein Ass.
   node minigolf/test/bahnen.js [Bahn-id] [Runden] */
const G = require('../physik.js'), LANES = require('../bahnen.js'), Bot = require('../bot.js');
const only = process.argv[2] && process.argv[2] !== 'alle' ? process.argv[2] : null, N = Number(process.argv[3]) || 12;
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
let bad = 0;
for (const def of LANES) {
  if (only && def.id !== only) continue;
  const L = G.build(def), res = {};
  if (new G.World(L).blocked(...def.tee, 2)) { console.log('ABSCHLAG BLOCKIERT', def.id); bad++; }
  let slow = 0, long = 0;
  for (const [who, err, perr] of [['ruhig', 0.004, 0.01], ['mensch', 0.05, 0.07]]) {
    const scores = [];
    for (let n = 0; n < N; n++) {
      const w = new G.World(L, (Math.random() * 5000) | 0); w.quiet = true; const b = w.add(0, ...def.tee);
      let s = 0;
      while (s < 6) {
        const t0 = Date.now(), p = new Bot.Planner(w, 0, 0); while (!p.work(1000));
        slow = Math.max(slow, Date.now() - t0);
        s++; w.shoot(b, p.best.angle + gauss() * err, p.best.power * (1 + gauss() * perr));
        let k = 0; while (!w.calm && k < 20 / G.DT) { w.step(); k++; }
        long = Math.max(long, k * G.DT);
        if (!w.calm) { console.log('BALL KOMMT NICHT ZUR RUHE', def.id, b); bad++; b.still = true; }
        if (b.state === 'nass') s++;
        if (b.x < 0 || b.x > 360 || b.y < 0 || b.y > 600 || !(b.x === b.x)) { console.log('BALL AUSSERHALB', def.id, b); bad++; break; }
        if (b.state === 'in') break;
      }
      scores.push(b.state === 'in' ? s : 7);
    }
    res[who] = scores;
  }
  const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1), ace = a => Math.round(a.filter(x => x === 1).length / a.length * 100) + ' %';
  console.log(def.id.padEnd(11), 'Soll', def.par, '| ruhig', avg(res.ruhig), 'Ass', ace(res.ruhig).padStart(5), '| zittrig', avg(res.mensch), 'Ass', ace(res.mensch).padStart(5), '| längster Ball', long.toFixed(1), 's | Bot denkt', slow, 'ms');
  if (res.ruhig.some(s => s === 7)) { console.log('  NICHT GESCHAFFT', res.ruhig.join(' ')); bad++; }
}
process.exitCode = bad ? 1 : 0;
