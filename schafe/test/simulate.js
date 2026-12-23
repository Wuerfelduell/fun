// Bots gegeneinander, ohne Anzeige: node schafe/test/simulate.js
const { Herde } = require('../herde.js'), { Bots } = require('../bots.js');
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function runde(r, H, stufen, seed, teams, quer) {
  const plaetze = stufen.map((s, i) => (s ? i : -1)).filter((i) => i >= 0), w = Herde.neueWeide(r, H, plaetze, rng(seed), teams, quer);
  const bots = stufen.map((stufe) => ({ stufe })), z = { drin: 0, raus: 0, wuff: 0, wolf: 0, buexe: 0 };
  let n = 0;
  while (!w.aus && n++ < 60 * 400) {
    for (const i of plaetze) if (stufen[i] !== 'steht') Bots.denke(w, i, bots[i], 1 / 60);
    Herde.schritt(w, 1 / 60);
    for (const e of w.ereignisse) if (e.art in z) z[e.art]++;
    w.ereignisse.length = 0;
    for (const q of [...w.schafe, ...w.hunde]) if (!(q.x >= 0 && q.x <= w.W && q.y >= 0 && q.y <= H)) throw new Error('außerhalb der Weide: ' + JSON.stringify(q));
  }
  return { p: Herde.stand(w), t: w.t, sieger: w.sieger, frei: w.schafe.filter((s) => s.in < 0).length, z };
}
const N = 40;
function reihe(name, r, H, stufen, teams, quer) {
  const s = Array(6).fill(0), sieg = Array(6).fill(0), z = {}; let frei = 0, t = 0, tmax = 0;
  for (let k = 0; k < N; k++) {
    const e = runde(r, H, stufen, k + 1, teams, quer); frei += e.frei; t += e.t; tmax = Math.max(tmax, e.t);
    e.p.forEach((v, i) => { s[i] += v / N; });
    if (r.stechen) sieg[e.sieger]++; else e.p.forEach((v, i) => { if (v === Math.max(...e.p)) sieg[i]++; });
    for (const q in e.z) z[q] = (z[q] || 0) + e.z[q] / N;
  }
  console.log(name.padEnd(30), 'Schafe', s.map((v) => v.toFixed(1)).join(' '), '| Siege', sieg.join(' '), '| frei', (frei / N).toFixed(1), '| Dauer', (t / N).toFixed(0), 'max', tmax.toFixed(0), '|', Object.entries(z).map(([q, v]) => q + ' ' + v.toFixed(0)).join(' '));
}
const [r1, r2, r3] = Herde.RUNDEN, f = 'flink';
reihe('Wiese, 4 flink', r1, 540, [f, f, f, f]);
reihe('Heide, 4 flink', r2, 440, [f, f, f, f]);
reihe('Nacht, 4 flink', Herde.RUNDEN[5], 540, [f, f, f, f]);
reihe('Winter, 4 flink', r3, 540, [f, f, f, f]);
reihe('Schwarze Schafe, 4 flink', Herde.RUNDEN[3], 540, [f, f, f, f]);
reihe('Alm, 4 flink', Herde.RUNDEN[4], 540, [f, f, f, f]);
reihe('Teams, 4 flink', r1, 540, [f, f, f, f], true);
reihe('Duell flink', r1, 500, [f, f, 0, 0]);
reihe('gerissen gegen lahm', r1, 540, ['gerissen', 'lahm', 'flink', 'lahm']);
reihe('Rot steht nur', r1, 540, ['steht', f, f, f]);
reihe('Stechen', Herde.STECHEN, 500, [f, f, 0, 0]);
// Zu fünft und zu sechst: Weide quer, 250 hoch.
for (const r of Herde.RUNDEN) reihe(r.name + ', zu sechst', r, 250, Array(6).fill(f), false, { W: 700, n: 6 });
reihe('Wiese, zu fünft', r1, 250, Array(5).fill(f), false, { W: 700, n: 5 });
reihe('Teams, zu sechst', r1, 250, Array(6).fill(f), true, { W: 700, n: 6 });
reihe('Stechen, zu sechst', Herde.STECHEN, 250, [f, 0, 0, f, 0, f], false, { W: 700, n: 6 });

// Jede Aufgabe der Hirtenprüfung muss zu schaffen sein; die Zeiten zeigen, ob die Sterne passen.
const { Pruefung } = require('../pruefung.js');
Pruefung.AUFGABEN.forEach((a, k) => {
  const t = []; let ok = 0; const plaetze = [0, ...(a.gegner || [])];
  for (let n = 0; n < 12; n++) {
    const w = Herde.neueWeide(a, n % 2 ? 480 : 620, plaetze, rng(n + 1)), bots = plaetze.map((i) => ({ stufe: i ? 'lahm' : 'gerissen' }));
    while (!w.aus) { plaetze.forEach((i, q) => Bots.denke(w, i, bots[q], 1 / 60)); Herde.schritt(w, 1 / 60); w.ereignisse.length = 0; }
    if (w.geschafft) ok++; t.push(w.t);
  }
  t.sort((x, y) => x - y); console.log('Aufgabe', String(k + 1).padStart(2), a.name.padEnd(20), `geschafft ${ok}/12, mittlere Zeit ${t[6].toFixed(0)}, Sterne ab ${a.stern.join('/')}, Limit ${a.zeit}`);
  if (ok < 6) process.exitCode = 1;
});
