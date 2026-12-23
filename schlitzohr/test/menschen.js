// Lässt nachgemachte Menschen gegen die Bots fahren: Anfänger reagieren spät und verschätzen sich.
// Ziel: Anfänger gewinnen öfter gegen „lahm“, Geübte manchmal gegen „flott“, Könner etwa jedes dritte Rennen gegen „fies“.
// Aufruf: node schlitzohr/test/menschen.js [Strecken, z. B. 0,1] [Rennen]
const S = require('../engine.js'), M = Number(process.argv[3]) || 20, list = process.argv[2] ? process.argv[2].split(',').map(Number) : S.TRACKS.map((_, i) => i);
const HUMANS = { Anfänger: { lag: .25, nerve: .86, wob: .2 }, Geübte: { lag: .185, nerve: .92, wob: .13 }, Könner: { lag: .135, nerve: .98, wob: .07 } };
for (const track of list) for (const h in HUMANS) {
  const row = [0, 1, 2].map((level) => {
    let place = 0, wins = 0, outs = 0;
    for (let k = 0; k < M; k++) {
      const w = S.create({ track, q: 1.35, seats: [0, 1, 2, 3], lanes: [0, 1, 2, 3].map((i) => (i + k) % 4) }), gas = [];
      const drivers = w.cars.map((_, i) => (i ? S.newBot(level, Math.random, [0]) : { ...S.newBot(1), ...HUMANS[h] })); w.go = true;
      while (!w.over && w.t < 150) { w.cars.forEach((c, i) => { gas[i] = S.think(w, c, drivers[i], 1 / 60); }); S.step(w, 1 / 60, gas); w.events.length = 0; }
      const c = w.cars[0]; place += c.place || 4; wins += c.place === 1; outs += c.outs;
    }
    return `${['lahm', 'flott', 'fies'][level]}: Platz ${(place / M).toFixed(1)}, ${Math.round(wins / M * 100)} % Siege, ${(outs / M).toFixed(1)} Abflüge`;
  });
  console.log(S.TRACKS[track].name.padEnd(13), h.padEnd(9), row.join(' | '));
}
