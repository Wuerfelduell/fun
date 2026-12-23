/* Prüft die Pläne und lässt ein einfaches Computerteam einbrechen.
   node langfinger/test/simulate.js [Partien je Fall] [Bank] [Zahl der Figuren], STUFE=leicht|schwer ändert die Wachen. */
const R = require('../regeln.js'), N = +process.argv[2] || 100, NUR = process.argv[3], LEUTE = process.argv[4] ? [+process.argv[4]] : [2, 3, 4, 5, 6], stufe = process.env.STUFE || 'normal';

/** Entfernung zu einem Ziel (Feld oder Feld daneben), ohne Wachen. */
function karte(S, ziele, aus) {
  const D = Array(S.N + 1).fill(99), q = []; ziele.forEach((z) => { D[z] = 0; q.push(z); });
  while (q.length) { const p = q.shift(), nb = p === S.N ? R.ausgaenge(S) : [0, 1, 2, 3].filter((r) => { const k = R.kante(S, p, r); return !(k === 3 && !aus) && !(k === 4 && !S.schluessel); }).map((r) => R.nach(S, p, r));
    for (const z of nb) if (z >= 0 && D[z] === 99 && (z === S.N || !R.fest(S, z))) { D[z] = D[p] + 1; q.push(z); } }
  return D;
}
function zug(S) {
  const f = S.fig[S.dran], n = S.fig.length, da = S.geholt.length + S.fig.reduce((a, g) => a + g.last.length, 0), fertig = da >= S.soll;
  if (f.haft && !R.klammer(S)) return;
  const orte = S.orte.filter((o) => o.was), auto0 = karte(S, [S.N], false), laser = S.rechts.includes(3) || S.unten.includes(3);
  const eng = laser && (S.fig.some((g) => !g.haft && auto0[g.p] === 99) || (!fertig && orte.filter((o) => karte(S, [o.p], false)[S.N] < 99).length + da < S.soll));
  let halter = -1; if (eng) halter = S.fig.findIndex((g) => !g.haft && !g.last.length && auto0[g.p] < 99);
  for (let runde = 0; runde < 12 && !S.ende; runde++) {
    const W = R.wege(S), T = R.taten(S, W), V = R.vorschau(S), tp = R.tarnpreis(f), aus = R.laserAus(S, f); let D;
    const zuTun = Math.max(0, S.soll - da), platten = S.feld.map((c, p) => [c, p]).filter(([c, p]) => c === 'P' && auto0[p] < 99).map(([, p]) => p);
    if (halter === S.dran) D = karte(S, platten, false);
    else if (f.last.length || fertig) D = karte(S, [S.N], aus);
    else {
      const alle = orte.map((o) => ({ o, D: karte(S, [o.p], aus) })).filter((x) => x.D[f.p] < 99).sort((a, b) => a.D[f.p] - b.D[f.p]);
      const key = S.wachen.find((x) => x.schluessel);
      if (key && (!alle.length || zuTun > alle.length)) D = karte(S, [key.p], aus);
      else if (S.fig.some((g) => g.haft) && n > 1 && karte(S, [S.kammerl], aus)[f.p] < 6) D = karte(S, [S.kammerl], aus);
      else D = alle.length ? alle[Math.min(alle.length - 1, S.dran % Math.max(1, Math.min(alle.length, zuTun)))].D : karte(S, [S.N], aus);
    }
    const gut = T.filter((a) => (a.t === 'nimm' || a.t === 'knack' ? !fertig && halter !== S.dran : a.t === 'klau' ? a.was === 'schluessel' || a.kosten < 3 : a.t === 'frei')
      && (!V.seh.has(a.ort) || S.schritte - a.kosten >= tp)).sort((a, b) => a.kosten - b.kosten)[0];
    if (gut) { if (gut.ort !== f.p) R.gehe(S, gut.ort, W); if (gut.t === 'knack') { const c = S.orte.find((o) => o.p === gut.z).codes[0]; R.drehe(S, gut.z, Math.floor((c.von + c.bis) / 2)); } else R.tu(S, gut); if (gut.t === 'nimm') return zug(S); continue; }
    const wert = (p) => { if (p === S.N) return D[p] * 10; const rest = S.schritte - W.D[p], t = (f.tarn && p === f.p) || (rest >= tp && !f.last.some((b) => R.BEUTE[b.was].sperrig)); return D[p] * 10 + (V.pfad.has(p) ? 15 : 0) + (V.seh.has(p) ? (t ? 8 + f.blicke * 20 * (p === f.p) : 60) : t ? 0 : 14) + W.D[p] * 0.1; };
    let b = f.p; for (let p = 0; p <= S.N; p++) if (W.D[p] < 99 && R.frei(S, p) && wert(p) < wert(b)) b = p;
    if (b !== f.p) { R.gehe(S, b, W); continue; }
    if (R.tarnbar(S)) R.tarne(S); return;
  }
}
module.exports = { zug };
if (require.main !== module) return;
/* Ohne Bank: jede Bank als eigener Prozess, so viele zugleich, wie der Rechner Kerne hat */
if (!NUR) {
  const { execFile } = require('child_process'), offen = R.BANKEN.map((b) => b.id);
  const naechste = () => { const id = offen.shift(); if (id) execFile(process.execPath, [__filename, N, id, ...process.argv.slice(4)], (f, o, e) => { console.log(o.trimEnd() || e); if (f) process.exitCode = 1; naechste(); }); };
  for (let i = 0; i < require('os').cpus().length; i++) naechste();
  return;
}
for (const b of R.BANKEN) {
  if (NUR && NUR !== b.id) continue; const Z = [];
  for (const n of LEUTE) {
    /* Erreicht man alles? */
    const P = R.neu(b, [0, 1, 2, 3, 4, 5].slice(0, n)), K = { ...P, schluessel: true }, D = karte(K, [P.N], true);
    P.feld.forEach((c, p) => { const nb = [0, 1, 2, 3].some((r) => { const q = R.nach(P, p, r); return q >= 0 && D[q] < 99; }); if (R.fest(P, p) ? 'BSVK'.includes(c) && !nb : D[p] === 99) throw new Error(`${b.id}: Feld ${p} (${c}) ist nicht erreichbar`); });
    if (P.orte.length < P.soll) throw new Error(b.id + ': zu wenig Beute');
    let sieg = 0, al = 0, gef = 0, st = 0; const zeiten = [], gr = {}, wie = { offen: 0, enttarnt: 0, stockt: 0, gefilmt: 0 }; let letzt = {};
    for (let i = 0; i < N; i++) { const S = R.neu(b, [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, n), { stufe }); if (process.env.OFFEN) S.zeit = 999; while (!S.ende) { zug(S); if (!S.ende) for (const e of R.fertig(S)) { if (e.t === 'erwischt' && letzt.t !== 'enttarnt') wie.offen++; if (e.t in wie) wie[e.t]++; letzt = e; } }
      al += S.alarm; gef += S.gefangen; if (S.ende.sieg) { sieg++; st += S.ende.sterne; zeiten.push(S.zug); } else gr[S.ende.grund] = (gr[S.ende.grund] || 0) + 1; }
    zeiten.sort((a, b) => a - b); Z.push(`${n}: ${Math.round(sieg / N * 100)}% Züge ${zeiten[zeiten.length >> 1]}/${zeiten[Math.floor(zeiten.length * 0.9)]} von ${P.zeit}, Alarm ${(al / N).toFixed(1)} ${JSON.stringify(gr).replace(/"/g, '')} erwischt ${Object.entries(wie).map(([k, v]) => `${k} ${(v / N).toFixed(1)}`).join(', ')}`);
  }
  console.log(b.id.padEnd(12) + Z.join('\n            '));
}
