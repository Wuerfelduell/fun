/* Lässt ein Computerteam Tiere einsammeln und prüft dabei die Regeln.
   node gaensemarsch/test/simulate.js [Spiele] [Ausbruch|schicht] [Figuren]   STUFE=leicht|schwer   SCHUSSEL=0 spielt ohne Patzer */
const R = require('../regeln.js');
let saat = 1; const zufall = () => { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 4294967296; };

/** Wert einer Lage für das Team, größer ist besser */
function wert(S, i) {
  if (S.ende === 'geschafft') return 1e5; let w = 0; const zwei = R.suche(S, 'R') >= 0, L = S.leutchen[i], frei = S.tiere.filter((t) => t.wo === 'frei'), dran = R.naechste(S), ruhe = R.krach(S, i);
  const von = {}, dist = (a, b) => { if (!von[a]) von[a] = R.flut(a, (c) => R.gehbar(S, c)).d; const d = von[a][b]; return d < 0 ? 12 : d; };
  S.tiere.forEach((t) => { if (t.wo === 'zoo') w += 100; else if (t.wo === 'reihe') w += 62; });
  S.leutchen.forEach((Q, j) => Q.reihe.forEach((k) => { const ziel = R.suche(S, zwei && R.TIERE[S.tiere[k].art].art === 'raub' ? 'R' : 'Z'); w -= dist(ziel, Q.c) * (j === i ? 2.2 : 2); }));
  if (ruhe.length) w -= 45 + 50 * (L.reihe.length - Math.min(...ruhe.map((p) => p[1]))); S.leutchen.forEach((_, j) => { if (j !== i) w -= 25 * R.krach(S, j).length; });
  frei.forEach((t) => { const p = dran.includes(t.i) ? R.plan(S, t.i) : null; if (p && p.art === 'unfug') w -= 16 * R.TIERE[t.art].unfug; if (p && p.art === 'nach') w += 20; });
  if (frei.length && L.reihe.length < R.LANG) { const last = L.reihe.length ? S.tiere[L.reihe[L.reihe.length - 1]].art : null; let b = -30; frei.forEach((t) => { const d = Math.min(...R.NB[t.c].filter((c) => R.gehbar(S, c)).map((c) => dist(c, L.c)), 14); let v = -3 * d + (t.c === R.suche(S, R.TIERE[t.art].ziel) ? 7 * R.TIERE[t.art].unfug : 0) + (t.schluessel ? 14 : 0); if (last && R.streit(last, t.art) >= 0) v -= 22; S.leutchen.forEach((Q, j) => { if (j !== i && R.abstand(Q.c, t.c) < 3) v -= t.art === 'elefant' ? -9 : 5; }); if (v > b) b = v; }); w += b; }
  if (S.bahn && S.bahn.in === 1) { if (R.feld(S, L.c) === '-') w -= 60 * L.reihe.length + 3; else { const k = L.reihe.findIndex((_, n) => R.feld(S, L.spur[n + 1]) === '-'); if (k >= 0) w -= 60 * (L.reihe.length - k); } } return w;
}
/** Beste Folge von Handgriffen für die Figur, die dran ist. Jeder Griff: [Name, Wert] */
function denke(S0, patzer = 0) {
  const i = S0.dran, gesehen = new Map(); let best = null, bw = -1e9; const rausch = () => zufall() * (0.5 + patzer * 60);
  (function tief(S, zug) {
    const L = S.leutchen[i], key = L.c + '|' + L.reihe + '|' + S.leutchen.map((q) => q.reihe.length) + '|' + S.tiere.map((t) => (t.wo === 'frei' ? t.c : t.wo[0])); if (gesehen.has(key) && gesehen.get(key) >= S.rest) return; gesehen.set(key, S.rest);
    const w = wert(S, i) + rausch(); if (w > bw) { bw = w; best = zug; } if (zug.length > 5 || S.ende) return; const mach = (n, v) => { const T = R.kopie(S); if (R[n](T, v)) tief(T, zug.concat([[n, v]])); };
    S.tiere.forEach((t) => { if (t.wo === 'frei' && !R.fangbar(S, t.i)) mach('fang', t.i); }); if (S.rest > 0) R.partner(S).forEach((j) => { mach('gib', j); mach('nimm', j); }); if (R.krach(S, i).length) mach('lass'); mach('kehrt');
    if (!zug.length || zug[zug.length - 1][0] !== 'geh') { const w2 = R.wege(S); Object.keys(w2).forEach((c) => { c = +c; if (S.rest - w2[c].length > 0 && !R.tor(S, c)) { const T = S.tiere.some((t) => t.wo === 'frei' && R.abstand(t.c, c) <= 2) || S.leutchen.some((q, j) => j !== i && R.abstand(q.c, c) <= 2); if (!T) { const X = { ...S, leutchen: S.leutchen.slice(), rest: 0 }; X.leutchen[i] = { ...L, c, spur: w2[c].slice().reverse().concat(L.spur) }; const v = wert(X, i) + rausch(); if (v > bw) { bw = v; best = zug.concat([['geh', c]]); } return; } } mach('geh', c); }); }
  })(S0, []); return best || [];
}
function pruefe(S, wo) {
  const f = (t) => { throw new Error(`${wo}, Zug ${S.zug}: ${t}`); }, orte = new Set();
  S.tiere.forEach((t) => { const in_ = S.leutchen.filter((L) => L.reihe.includes(t.i)).length; if (in_ !== (t.wo === 'reihe' ? 1 : 0)) f('Tier doppelt oder verloren ' + t.art); if (t.wo === 'frei') { if (!(t.c >= 0)) f('Tier ohne Feld'); if (orte.has(t.c)) f('zwei Tiere auf einem Feld'); orte.add(t.c); if (!R.gehbar(S, t.c) && !(t.art === 'kroko' && R.feld(S, t.c) === '~')) f(t.art + ' steht im Haus'); if (S.leutchen.some((L) => L.c === t.c)) f('Tier auf Figur'); } });
  S.leutchen.forEach((L) => { if (L.reihe.length > R.LANG) f('Reihe zu lang'); if (R.feld(S, L.c) === '#') f('Figur im Haus'); });
}
/** Schwimmende Tiere fängt man vom Ufer, jedes andere Feld muss zu Fuß erreichbar sein */
function karten() { R.AUSBRUECHE.forEach((A) => { const S = { karte: A.karte }, z = R.suche(S, 'Z'); if (A.karte.length !== R.H || A.karte.some((r) => r.length !== R.B)) throw new Error(A.id + ': Karte hat falsche Maße'); const d = R.flut(z, (c) => R.gehbar(S, c)).d; d.forEach((e, c) => { if (e < 0 && R.gehbar(S, c)) throw new Error(`${A.id}: Feld ${c} unerreichbar`); }); A.tiere.concat(A.mehr, A.vorrat || []).forEach((t) => { if (R.suche(S, R.TIERE[t].ziel) < 0) throw new Error(`${A.id}: kein Ziel für ${t}`); }); }); }
/** Die wichtigsten Regeln an festen Beispielen */
function regeltest() {
  const pr = (ok, t) => { if (!ok) throw new Error('Regel verletzt: ' + t); }, lage = (arten, rollen) => { const S = R.neu('probe', { leute: 2, arten: arten.concat('zebra'), rollen }); arten.forEach((_, k) => { S.tiere[k].wo = 'reihe'; S.tiere[k].c = -1; S.leutchen[0].reihe.push(k); }); S.tiere[arten.length].c = 0; S.leutchen[0].c = 45; S.leutchen[0].spur = [45, 44, 43, 42, 35, 28]; return S; }, rest = (a, r) => { const S = lage(a, r); R.fertig(S); return S.leutchen[0].reihe.map((k) => S.tiere[k].art).join(' '); };
  pr(rest(['loewe', 'zebra', 'kroete']) === 'loewe', 'hinter dem Löwen haut das Zebra ab, mit allen dahinter'); pr(rest(['zebra', 'loewe']) === '', 'vor dem Löwen reißt das Zebra alle mit'); pr(rest(['loewe', 'kroete', 'zebra']) === 'loewe kroete zebra', 'die Schildkröte trennt'); pr(rest(['maus', 'elefant']) === 'maus', 'Elefant flieht vor der Maus');
  pr(rest(['zebra', 'stinker']) === 'zebra stinker', 'Stinktier am Ende stört nicht'); pr(rest(['stinker', 'zebra']) === 'stinker', 'hinter dem Stinktier geht keiner'); pr(rest(['loewe', 'zebra'], [4, 0]) === 'loewe zebra', 'Teekanne beruhigt die ersten zwei'); pr(rest(['pinguin', 'affe']) === 'affe pinguin', 'der Affe drängelt');
  const S = lage(['loewe', 'zebra']); S.leutchen[0].c = 58; pr(R.geh(S, 59) && S.tiere[1].wo === 'zoo' && !S.leutchen[0].reihe.length, 'im Tor ist jeder Streit vorbei');
}
function spiel(id, n, stufe, schussel, opt = {}) {
  const S = R.neu(id, { leute: n, stufe, ...opt });
  while (!S.ende && S.zug < 200) { const P = zufall() < schussel ? 1 : 0; for (const [a, v] of denke(S, P)) if (!R[a](S, v)) throw new Error('Handgriff geht nicht: ' + a); pruefe(S, id); if (!S.ende) R.fertig(S); pruefe(S, id); }
  return S;
}
module.exports = { denke, R };
if (require.main === module) {
  R.zufall = zufall; karten(); regeltest(); const [, , N = 20, nur, fig] = process.argv, stufe = process.env.STUFE || 'normal', sch = process.env.SCHUSSEL === undefined ? 1 / 5 : +process.env.SCHUSSEL;
  if (nur === 'schicht') { for (const n of fig ? [+fig] : [2, 4, 6]) { const o = []; for (let g = 0; g < N; g++) { let nr = 1, chaos = 0, letzte = null; for (;;) { const w = R.schicht(nr, n, letzte), S = spiel(w.id, n, stufe, sch, { arten: w.arten, chaos }); if (S.ende !== 'geschafft') break; chaos = Math.max(0, S.chaos - 4); letzte = w.id; if (++nr > 30) break; } o.push(nr - 1); } console.log('Überstunden zu', n, o.sort((a, b) => a - b).join(' ')); } process.exit(); }
  for (const A of R.AUSBRUECHE) { if (nur && nur !== A.id) continue; let z = A.id.padEnd(11); for (const n of fig ? [+fig] : [2, 3, 4, 5, 6]) { let ok = 0, ch = 0, zug = 0, st = 0, zf = 0; for (let g = 0; g < N; g++) { const S = spiel(A.id, n, stufe, sch); if (S.ende === 'geschafft') { ok++; ch += S.chaos; zug += S.zug; } zf += S.zoff; st += R.sterne(S); } z += ` | ${n}: ${String(Math.round((ok / N) * 100)).padStart(3)}% ${(st / N).toFixed(1)}* ch${(ch / (ok || 1)).toFixed(1)} z${(zug / (ok || 1)).toFixed(0)} zf${(zf / N).toFixed(1)}`; } console.log(z); }
}
