/* Rechnet die Sturmnacht mit einfachen Mitspielern durch: node dach/test/nacht.js. Zeigt, wie oft die Gruppe gewinnt. */
const N = require('../nacht.js');
const wurf = (p, q) => { let t = 0; for (let i = 0; i < 3; i++) if (Math.random() < q + (p.rolle === 3 ? 0.1 : 0)) t++; return t; };
/** q: Trefferquote. klug: schaut auf die nächste Böe. */
function zug(s, q, klug) {
  const p = N.ich(s); let n = 0; while (s.taten > 0 && n++ < 9) {
    const voll = s.kuebel.map((v, x) => [v, x]).filter(([v]) => v >= 3).length, k = N.id(p.x, p.y);
    if (p.y < 0) { if (!N.geht(s, 'kuebel') && s.kuebel[p.x] >= 2) { N.tun(s, 'kuebel'); continue; } const w = s.kuebel.map((v, x) => [v, x]).sort((a, b) => b[0] - a[0])[0]; if (w[0] >= 2 && w[1] !== p.x) { N.gehen(s, w[1], -1); continue; } if (N.LUKE.includes(p.x)) N.gehen(s, p.x, 0); else N.gehen(s, p.x < 3 ? 1 : 4, -1); continue; }
    if (!N.geht(s, 'flicken')) { N.flicken(s, wurf(p, q)); continue; } if (klug && s.taten === 1 && !N.geht(s, 'seil') && s.karten[0].y === p.y) { N.tun(s, 'seil'); continue; } if (!N.geht(s, 'ziegel') && p.ziegel < 2) { N.tun(s, 'ziegel'); continue; }
    if (voll >= 2 && N.LUKE.includes(p.x) && p.y === 0) { N.gehen(s, p.x, -1); continue; }
    const z = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { const f = s.feld[N.id(x, y)]; if (!f || (f === 2 && !p.ziegel)) continue; const e = Math.abs(x - p.x) + Math.abs(y - p.y), dr = klug && s.karten[0].y === y ? 1.5 : 0; z.push([e - (f === 2 ? 2 : 0) - dr, x, y]); } z.sort((a, b) => a[0] - b[0]);
    let ziel = z[0] ? [z[0][1], z[0][2]] : null; if (!p.ziegel && !ziel) ziel = [p.x < 3 ? 0 : 5, 0]; if (!ziel) break; const l = N.ziele(s).filter(([, y]) => y >= 0).sort((a, b) => Math.abs(a[0] - ziel[0]) + Math.abs(a[1] - ziel[1]) - Math.abs(b[0] - ziel[0]) - Math.abs(b[1] - ziel[1])); if (!l.length) break; N.gehen(s, ...l[0]); void k;
  }
}
for (const [q, klug] of [[0.6, 0], [0.78, 1]]) for (let st = 0; st < 3; st++) { const z = []; for (let n = 2; n <= 6; n++) { let g = 0, w = 0; const V = 800; for (let i = 0; i < V; i++) { const s = N.neu(n, st); while (!s.ende) { zug(s, q, klug); N.boe(s); } if (s.ende === 'gewonnen') g++; w += s.wasser; } z.push(`${n}: ${Math.round(g / V * 100)} % (${(w / V).toFixed(1)} l)`); } console.log(`Treffer ${q}, ${klug ? 'mit' : 'ohne'} Vorausschau, ${N.STUFE[st].n.padEnd(14)} ${z.join('  ')}`); }
