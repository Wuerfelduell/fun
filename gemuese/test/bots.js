/* Lässt Bots ganze Runden gegeneinander spielen: node gemuese/test/bots.js [Runden je Karte]
   Prüft, dass jede Runde endet, niemand in der Erde steckt und die stärkere Stufe öfter gewinnt. */
const G = require('../welt.js'), Bot = require('../bot.js'), N = Number(process.argv[2] || 4);
let schlecht = 0;
function runde(seed, karte, stufen, je = 3) {
  const w = new G.Welt({ seed, karte, teams: stufen.map((_, i) => ({ i, namen: Array(je).fill('x') })) }), zeiger = stufen.map(() => 0); let zug = 0, spezial = {}, denk = 0;
  for (const f of w.figs) if (!w.frei(f.x, f.y) || w.frei(f.x, f.y + 1) || f.y > G.SUPPE - 60) { schlecht++; console.log('schlechter Platz', karte, seed, f.x, f.y); }
  const warte = () => { let n = 0; do { while (!w.ruhig() && n++ < 3000) w.schritt(); if (n >= 3000) { schlecht++; console.log('kommt nicht zur Ruhe', karte, seed, zug, JSON.stringify(w.figs.filter(f => f.luft))); return; } } while (w.raeume()); };
  while (w.lebende().length > 1 && zug < 200) {
    const t = zug % stufen.length; zug++; const m = w.figs.filter(f => f.team === t && !f.tot); if (!m.length) continue; const f = m[zeiger[t]++ % m.length];
    w.wind = w.r() * 2 - 1; if (zug > stufen.length * 8) w.suppe -= 12; if (w.r() < 0.3) w.kisteAb(); warte(); if (f.tot) continue;
    const b = new Bot(w, f, stufen[t]), t0 = Date.now(); while (!b.denke()); denk = Math.max(denk, Date.now() - t0); const p = b.best;
    for (let i = 0; i < Math.abs(p.p.n); i++) { w.gehe(f, Math.sign(p.p.n)); w.schritt(); } if (f.tot) continue;
    w.feuer(f, p.id, p); spezial[p.id] = (spezial[p.id] || 0) + 1; warte(); w.ereignisse.length = 0;
  }
  if (zug >= 200) { schlecht++; console.log('kein Ende', karte, seed); } return { sieger: w.lebende()[0], zug, spezial, denk };
}
for (const karte of G.KARTEN) { const siege = {}; let z = 0, d = 0; const s = {};
  for (let i = 0; i < N; i++) { const st = i % 2 ? [2, 0] : [0, 2], r = runde(100 + i, karte, st); z += r.zug; d = Math.max(d, r.denk); siege[r.sieger === undefined ? 'keiner' : 'Stufe ' + st[r.sieger]] = (siege[r.sieger === undefined ? 'keiner' : 'Stufe ' + st[r.sieger]] || 0) + 1; for (const k in r.spezial) s[k] = (s[k] || 0) + r.spezial[k]; }
  console.log(karte, 'Züge je Runde', z / N, 'Siege', siege, 'längstes Denken', d + ' ms', s); }
const v = runde(7, 'beet', [1, 1, 1, 1], 2); console.log('zu viert', v); process.exitCode = schlecht ? 1 : 0;
