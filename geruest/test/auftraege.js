/* node geruest/test/auftraege.js von bis [sekunden]   sucht je Auftrag das billigste Gerüst, das die Abnahme besteht */
const { Auftraege: A } = require('../auftraege.js'), { Statik: S } = require('../statik.js');
const von = +(process.argv[2] ?? 0), bis = +(process.argv[3] ?? A.LISTE.length), sek = +(process.argv[4] ?? 8);
const mach = (a) => {
  const pl = A.plaetze(a), last = a.leute.map((_, i) => A.last(a, i)), pflicht = new Set(a.leute.flatMap(([, x, e]) => ['B' + x + ',' + e, 'G' + x + ',' + e]));
  const haelt = (t) => { if (S.lose(t).length) return false; for (const w of a.wind ? [a.wind, -a.wind] : [0]) if (!S.rechne(t, last, w).ok) return false; return true; };
  let voll = pl.filter((p) => !(p.t === 'D' && p.d < 0) && !p.kurz); const da = new Set(voll.map(A.platz)); voll = voll.concat(pl.filter((p) => p.kurz && !da.has(A.platz(p))));
  voll = voll.filter((p) => !S.lose(voll).includes(p));
  if (!haelt(voll)) return { nein: 1 };
  let c = voll, kc = A.kosten(c), best = null, kb = 1e9; const t0 = Date.now(), r = Math.random; let T;
  while ((T = 1 - (Date.now() - t0) / sek / 1000) > 0) {
    if (best && r() < 0.0015) { c = best; kc = kb; }
    let n = c.slice();
    for (let m = r() < 0.5 ? 1 : r() < 0.6 ? 2 : 4; m > 0 && n; m--) {
      if (r() < 0.62 && n.length) {
        const i = r() * n.length | 0; if (pflicht.has(A.platz(n[i]))) continue; n.splice(i, 1);
        if (r() < 0.6) { const l = new Set(S.lose(n)); n = [...l].some((p) => pflicht.has(A.platz(p))) ? null : n.filter((p) => !l.has(p)); }
      } else { const p = pl[r() * pl.length | 0]; n = n.filter((q) => A.platz(q) !== A.platz(p)); n.push(p); }
    }
    if (!n) continue; const k = A.kosten(n); if (k > kc && r() > Math.exp((kc - k) / (0.15 + 2.2 * T))) continue;
    if (!haelt(n)) continue; c = n; kc = k; if (k < kb && A.abnahme(a, n).gut) { best = n; kb = k; }
  }
  return { kb, best };
};
for (let i = von; i < Math.min(bis, A.LISTE.length); i++) { const a = A.LISTE[i], e = mach(a); console.log(i, a.name, e.nein ? 'GEHT NICHT' : 'gut: ' + e.kb, 'steht', a.gut, e.best ? e.best.map((p) => p.t + (p.kurz ? 'k' : '') + p.x + p.e + (p.d ? (p.d > 0 ? '/' : '\\') : '')).join(' ') : ''); }
