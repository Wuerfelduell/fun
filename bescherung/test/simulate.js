/* Lässt ein Computerteam Packerl ausliefern und prüft dabei die Regeln.
   node bescherung/test/simulate.js [Spiele] [Türchen|post|Bereich wie 1-6] [Figuren]   STUFE=leicht|schwer   SCHUSSEL=0 spielt ohne Patzer */
const R = require('../regeln.js');
let saat = 1; const zufall = () => { saat = (Math.imul(saat, 1664525) + 1013904223) >>> 0; return (saat >>> 4) / 268435456; };

/** Handgriffe, die eine Figur von c aus überallhin braucht, Rutscher und Schritte */
function wege(S, c0) {
  const d = new Array(R.FELDER).fill(9), q = [c0]; d[c0] = 0; const zu = new Set(); for (let c = 0; c < R.FELDER; c++) if (!R.frei(S, c) && c !== c0) zu.add(c);
  while (q.length) { const c = q.shift(); if (d[c] > 5) break; R.RI.forEach((r) => { let x = c, n = 0; for (;;) { const y = R.nachbar(x, r); if (y < 0 || zu.has(y)) break; x = y; n++; if (n === 1 && d[x] > d[c] + 1) { d[x] = d[c] + 1; q.push(x); } if (S.splitt.includes(x)) break; } if (n > 1 && d[x] > d[c] + 1) { d[x] = d[c] + 1; q.push(x); } }); } return d;
}
/** Wert einer Lage für das Team, größer ist besser */
function wert(S) {
  if (S.ende === 'geschafft') return 1e5; let w = S.zeit * 14 + S.vorrat * 5; const n = S.leute.length, fern = S.leute.map((f, j) => [wege(S, f.c), (j - S.dran + n) % n || n]), rest = [];
  S.packs.forEach((p) => {
    if (p.wo === 'da') { w += 100; return; } if (p.wo === 'korb') { w -= 70; return; }
    const d = R.schuebe(S, p.i, true), k = d[p.c] < 0 ? 6 : d[p.c]; let nah = 9;
    R.RI.forEach((r) => { const h = R.nachbar(p.c, R.kehrt(r)); if (h < 0 || R.fest(S, h)) return; let x = p.c, z = 0; let m = 0; for (;;) { const y = R.nachbar(x, r); if (y < 0 || R.fest(S, y) || R.wer(S, y) || (p.art === 'schwer' && m >= 2)) break; x = y; m++; if (x === R.matte(S, p.haus) || S.splitt.includes(x)) break; } if (!m) x = h; z = x === R.matte(S, p.haus) ? 0 : d[x]; const v = R.nachbar(p.c, r); if (R.frei(S, v)) z = v === R.matte(S, p.haus) ? 0 : Math.min(z, d[v]); if (z < 0 || z >= k) return; fern.forEach(([f, dann]) => { nah = Math.min(nah, f[h] + 0.35 * dann); }); });
    w -= 18 * k; rest.push(nah);
  });
  rest.sort((a, b) => a - b).forEach((x, i) => { w -= x * [3.2, 1.6, 0.8][Math.min(2, i)]; });
  if (S.krampus && S.krampus.korb >= 0) w -= 4 * Math.min(...R.RI.map((r) => R.nachbar(S.krampus.c, r)).filter((c) => c >= 0).map((c) => Math.min(...fern.map(([f]) => f[c]))));
  S.kinder.forEach((q) => { const b = R.blick(S, q); if (b.wen >= 0) { const dann = (b.wen - S.dran + n) % n || n; w -= q.in <= dann ? 28 : 3; } }); return w;
}
/** Beste Folge von Handgriffen. Jeder: ['zieh', Richtung, klein] oder ['streu', Feld] */
function denke(S0, patzer = 0) {
  const gesehen = new Map(); let best = [], bw = -1e9; const rausch = () => zufall() * (0.5 + patzer * 50);
  (function tief(S, zug) {
    const key = JSON.stringify([S.leute, S.packs.map((p) => [p.c, p.wo]), S.splitt, S.onkel.map((o) => o.c), S.krampus && S.krampus.c]); if (gesehen.has(key) && gesehen.get(key) >= S.rest) return; const alt = gesehen.has(key); gesehen.set(key, S.rest);
    if (!alt) { const w = wert(S) + rausch(); if (w > bw) { bw = w; best = zug; } } if (S.ende || !S.rest) return;
    if (S.vorrat && zug.length < 3 && !zug.some((z) => z[0] === 'streu')) S.packs.forEach((p) => { if (p.wo !== 'eis' || p.art === 'schwer') return; const d = R.schuebe(S, p.i); if (d[p.c] < 2) return; R.RI.forEach((r) => { let x = p.c; for (;;) { x = R.nachbar(x, r); if (!R.frei(S, x)) break; if (d[x] === 1 && R.frei(S, R.nachbar(p.c, R.kehrt(r)))) { const T = R.kopie(S); if (R.streu(T, x)) tief(T, zug.concat([['streu', x]])); } } }); });
    R.RI.forEach((r) => [false, true].forEach((kl) => { const T = R.kopie(S); if (R.zieh(T, r, kl)) tief(T, zug.concat([['zieh', r, kl]])); }));
  })(S0, []); return best;
}
function pruefe(S, wo) {
  const f = (t) => { throw new Error(`${wo}, Zug ${S.zug}: ${t}`); }, da = new Set();
  const steh = (k, c) => { if (!(c >= 0 && c < R.FELDER)) f(k + ' außerhalb'); if (R.fest(S, c)) f(k + ' in der Wand'); if (da.has(c)) f(k + ' auf besetztem Feld'); da.add(c); };
  S.leute.forEach((q, i) => steh('f' + i, q.c)); S.packs.forEach((p) => { if (p.wo === 'eis') steh('p' + p.i, p.c); }); S.onkel.forEach((o, i) => steh('o' + i, o.c)); if (S.krampus) steh('k', S.krampus.c);
  if (S.packs.filter((p) => p.wo === 'da').length !== S.geliefert) f('falsch gezählt'); if (S.packs.filter((p) => p.wo === 'korb').length !== (S.krampus && S.krampus.korb >= 0 ? 1 : 0)) f('Korb stimmt nicht'); if (S.rest < 0 || S.zeit < 0) f('unter null');
}
function spiele(S, name, schussel) {
  pruefe(S, name); S.packs.forEach((p) => { const d = R.schuebe(S, p.i); d.forEach((x, c) => { if (!R.fest(S, c) && x < 0 && c !== R.matte(S, p.haus)) throw new Error(`${name}: Packerl ${p.i} kommt von Feld ${c} nie heim`); }); });
  while (!S.ende) { for (const [a, v, k] of denke(S, schussel && zufall() < 0.25 ? 1 : 0)) { if (!R[a](S, v, k)) throw new Error(name + ': Griff geht nicht'); pruefe(S, name); if (S.ende) break; } if (!S.ende) { R.fertig(S); pruefe(S, name); } } return S;
}
module.exports = { R, denke };
if (require.main === module) {
  const N = +process.argv[2] || 10, was = process.argv[3], nur = +process.argv[4], stufe = process.env.STUFE || 'normal', schussel = process.env.SCHUSSEL !== '0', wieviele = nur ? [nur] : [2, 3, 4, 6];
  if (was === 'post') { wieviele.forEach((n) => { const e = []; for (let g = 0; g < N; g++) { let nr = 1, S, z = 0; do { S = spiele(R.neu(nr, { leute: n, stufe, regel: R.nachlieferung(nr, g * 999), dorfSaat: g * 31 + nr, saat: g, zeit: z }), `post ${nr}`, schussel); z = Math.floor(S.zeit / 2); nr++; } while (S.ende === 'geschafft' && nr < 40); e.push(nr - 2); } console.log(`Nachlieferung zu ${n}: ${e.sort((a, b) => a - b).join(' ')}`); }); }
  else R.TUEREN.forEach((T, i) => { const [ab, bis = ab] = (was || '1-24').split('-').map(Number); if (i + 1 < ab || i + 1 > bis) return; let z = `${String(i + 1).padStart(2)} ${T.name.padEnd(24)}`; wieviele.forEach((n) => { let ok = 0, zuege = 0, st = 0, max = 0, pan = 0; for (let g = 0; g < N; g++) { const S = spiele(R.neu(i + 1, { leute: n, stufe, saat: g + 1 }), `${T.name} zu ${n}`, schussel); if (S.ende === 'geschafft') { ok++; st += R.sterne(S); } zuege += S.zug; max += S.zeitMax; pan += S.pannen; } z += `| ${n}: ${String(Math.round((100 * ok) / N)).padStart(3)}% ${(zuege / N).toFixed(1)}/${(max / N).toFixed(1)} ★${(st / Math.max(1, ok)).toFixed(1)} !${(pan / N).toFixed(1)} `; }); console.log(z); });
}
