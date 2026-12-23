/* Computer spielen gegeneinander. node backpfeife/test/simulate.js [Partien je Zahl] [ofen] */
const R = require('../regeln.js'), N = +process.argv[2] || 6, NUR = process.argv[3];
function partie(leute, ofen, saat) {
  const w = R.wuerfler(saat * 31 + 7), S = R.neu({ ofen, saat, leute }); let gefallen = 0, voll = 0, ms = 0, mx = 0, kein = 0, tief = 0; const zeug = {};
  while (!S.ende) {
    const t = Date.now(), z = R.botZug(S, w), d = Date.now() - t; ms += d; mx = Math.max(mx, d);
    if (z.holen && !R.hole(S, z.holen)) throw Error('holen'); if (z.zeug) { zeug[z.zeug.k] = (zeug[z.zeug.k] || 0) + 1; const k = R.werkzeug(S, z.zeug.k, z.zeug.id, z.zeug.dx, z.zeug.dy); if (!k) throw Error('zeug'); if (k !== true) gefallen += R.ganz(S, k).length; }
    if (z.ein) { const p = R.darf(S, S.leute[S.dran].brett[z.ein.i], z.ein.x, z.ein.y, z.ein.w) ? z.ein : R.platzBei(S, S.leute[S.dran].brett[z.ein.i], z.ein.x, z.ein.y, z.ein.w, 40); if (p) R.einschiessen(S, z.ein.i, p.x, p.y, z.ein.w); else kein++; } else { kein++; if (z.fuettern >= 0) R.fuettern(S, z.fuettern); }
    gefallen += R.ganz(S, R.takt(S)).length; voll += S.brote.length; for (const b of S.brote) if (![b.x, b.y, b.w, b.b, b.g].every(Number.isFinite)) throw Error('NaN');
    R.weiter(S);
  } R.raeumen(S); return { S, gefallen, voll: voll / S.zuege, ms: ms / S.zuege, mx, kein, zeug };
}
if (require.main === module) for (const ofen of Object.keys(R.OEFEN)) { if (NUR && NUR !== ofen) continue; for (const n of [2, 3, 4, 6]) { const st = {}, pl = Array(n).fill(0), sieg = {}, z = {}; let g = 0, v = 0, ms = 0, mx = 0, kein = 0, alt = 0; for (let s = 1; s <= N; s++) { const L = Array.from({ length: n }, (_, i) => ({ name: 'B' + i, platz: i, bot: n === 3 ? ['lehrling', 'geselle', 'meister'][(i + s) % 3] : 'geselle' })), e = partie(L, ofen, s); g += e.gefallen; v += e.voll; ms += e.ms; mx = Math.max(mx, e.mx); kein += e.kein; for (const k in e.zeug) z[k] = (z[k] || 0) + e.zeug[k]; const r = R.rang(e.S); r.forEach((x) => { pl[(x.i - (s % n) + n) % n] += x.p; sieg[L[x.i].bot] = (sieg[L[x.i].bot] || 0) + x.p; e.S.leute[x.i].regal.forEach((b) => { st[b.stufe] = (st[b.stufe] || 0) + 1; alt += b.kleb; }); }); } console.log(ofen.padEnd(7), n, 'Punkte nach Reihenfolge', pl.map((x) => (x / N).toFixed(0)).join(' '), n === 3 ? JSON.stringify(Object.fromEntries(Object.entries(sieg).map(([k, x]) => [k, Math.round(x / N)]))) : '', '| gefallen', (g / N).toFixed(1), '| im Ofen', (v / N).toFixed(1), '| ohne Teig', (kein / N).toFixed(1), '| klebt', (alt / N).toFixed(1), '| ms', (ms / N).toFixed(0), mx, JSON.stringify(st), JSON.stringify(z)); } }
module.exports = { partie };
