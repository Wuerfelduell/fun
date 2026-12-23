/* Ein Computer-Team zieht um. Prüft, ob jede Wohnung zu schaffen ist, und zeigt, wie knapp es wird.
   node umzug/test/simulate.js [Runden] [Wohnung] [Figuren]   STUFE=leicht|normal|schwer  SPIEGEL=1  PATZER=0.15 */
const R = require('../regeln.js'), RUNDEN = +process.argv[2] || 3, NUR = process.argv[3], LEUTE = +process.argv[4] || 3, PATZER = process.env.PATZER ? +process.env.PATZER : 0.15;
let saat = +process.env.SAAT || 7; const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
const G = 6, NW = 32, NX = R.B / G, NY = R.H / G, DREH = (Math.PI * 2) / NW;

/** Entfernung jeder Lage (Ort und Drehung) zum Platz im Wagen, für ein Stück. Alles andere steht im Weg */
function feld(S, k, ziel, frei, irgendwo) {
  const W = R.karte(S), o = S.stuecke[k], r = R.MOEBEL[o.art].r, hin = [];
  W.fest.forEach((f) => hin.push(f)); S.stuecke.forEach((q, i) => { if (i !== k && !frei.has(i)) R.welt(q).forEach((t) => hin.push(t)); });
  S.vasen.forEach((v) => { if (v.heil) hin.push(R.kasten([[v.x - 9, v.y - 9], [v.x + 9, v.y - 9], [v.x + 9, v.y + 9], [v.x - 9, v.y + 9]])); });
  const D = new Float32Array(NX * NY * NW).fill(-2), platz = (x, y, a) => { const T = R.welt({ ...o, x, y, a }); for (const f of hin) { if (f.a > x + r || f.c < x - r || f.b > y + r || f.d < y - r) continue; for (const t of T) { const c = R.schnitt(t, f); if (c && c.tief > 0.9) return false; } } return true; };
  const imWagen = (x, y, a) => R.welt({ ...o, x, y, a }).every((t) => t.a > W.lade[0] - 0.9 && t.c < W.lade[1] + 0.9 && t.b > R.LADE_OBEN - 4 && t.d < R.LADE_UNTEN + 0.9);
  const ix = (x, y, w) => (y * NX + x) * NW + w, start = [Math.round(ziel.x / G), Math.round(ziel.y / G), ((Math.round(ziel.a / DREH) % NW) + NW) % NW], q = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const x = start[0] + dx, y = start[1] + dy, i = ix(x, y, start[2]); if (imWagen(x * G, y * G, start[2] * DREH) && platz(x * G, y * G, start[2] * DREH)) { D[i] = 0; q.push(i); } }
  if (!q.length || irgendwo) for (let x = 0; x < NX; x++) for (let y = 60; y < NY; y++) for (let w = 0; w < NW; w++) { const i = ix(x, y, w); if (D[i] !== 0 && imWagen(x * G, y * G, w * DREH) && platz(x * G, y * G, w * DREH)) { D[i] = 0; q.push(i); } }
  for (let n = 0; n < q.length; n++) {
    const i = q[n], w = i % NW, xy = (i - w) / NW, x = xy % NX, y = (xy - x) / NX;
    for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const u = x + a, v = y + b, z = (w + c + NW) % NW; if (u < 0 || v < 0 || u >= NX || v >= NY) continue; const j = ix(u, v, z); if (D[j] !== -2) continue; if (!platz(u * G, v * G, z * DREH)) { D[j] = -1; continue; } D[j] = D[i] + 1; q.push(j); }
  }
  return { bei(x, y, a) { /* bester Wert in der Nähe, denn die echte Lage liegt nie genau auf dem Raster */ let best = 1e6; const X = Math.round(x / G), Y = Math.round(y / G), A = Math.round(a / DREH); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (let w = -1; w <= 1; w++) { const p = X + u, s = Y + v; if (p < 0 || s < 0 || p >= NX || s >= NY) continue; const d = D[ix(p, s, (((A + w) % NW) + NW) % NW)]; if (d >= 0) best = Math.min(best, d + (Math.abs(p * G - x) + Math.abs(s * G - y)) / G + Math.abs(a / DREH - A - w)); } return best; } };
}
const kopie = (S) => ({ ...S, vorher: null, stuecke: S.stuecke.map((q) => ({ ...q })), vasen: S.vasen.map((v) => ({ ...v })), narben: [], griff: S.griff && { ...S.griff, werk: { ...S.griff.werk } }, kater: S.kater && { ...S.kater } });
/** Ein Computer-Kopf, der sagt, wo zu ziehen ist. Merkt sich, welches Stück gerade dran ist */
function team(S0) {
  const ziele = R.karte(S0).stuecke.map((z) => ({ x: z[4], y: z[5], a: (z[6] * Math.PI) / 180 })), t = { k: 0, F: null, zaeh: 0, wo: '' }, bei = (S) => t.F.bei(S.stuecke[t.k].x, S.stuecke[t.k].y, S.stuecke[t.k].a);
  const rechne = (S) => { const spaeter = new Set(S.stuecke.map((_, i) => i).filter((i) => i > t.k)); t.F = feld(S, t.k, ziele[t.k], new Set()); if (bei(S) > 1e5) t.F = feld(S, t.k, ziele[t.k], spaeter, true); if (bei(S) > 1e5) t.F = feld(S, t.k, ziele[t.k], new Set(S.stuecke.map((_, i) => i))); if (bei(S) > 1e5) t.wo = 'kein Weg: ' + S.stuecke[t.k].art; };
  /** Vor jedem Zug: Welches Stück ist dran? */
  t.zug = (S) => {
    /* Die Letzten passen nicht mehr hinein: erst einmal das krummste Stück im Wagen gerade rücken */
    if (++t.zaeh > 6) { const schief = S.stuecke.map((q, i) => [i, i !== t.k && R.drinnen(S, i) ? Math.hypot(q.x - ziele[i].x, q.y - ziele[i].y) + 12 * Math.abs(Math.sin((q.a - ziele[i].a) / 2)) : 0]).sort((a, b) => b[1] - a[1])[0]; if (schief[1] > 2.5) t.k = schief[0]; t.F = null; t.zaeh = 1; }
    if (!t.F) rechne(S);
    for (let n = 0; n < 2 && t.nah(S); n++) { t.k++; t.zaeh = 1; if (t.k >= S.stuecke.length) t.k = Math.max(0, S.stuecke.findIndex((_, i) => !R.drinnen(S, i))); rechne(S); }
  };
  const wert = (T, S) => bei(T) + (S.kaution - T.kaution) * 0.35; t.nah = (S) => bei(S) < 1.6 && R.drinnen(S, t.k);
  /** Jeder Griff, 12 Richtungen, mit und ohne Festhalten: das Beste. fest: der Griff ist schon gewählt, dann null, wenn nichts mehr hilft */
  t.denke = (S, fest) => {
    const k = t.k, griffe = R.form(S.stuecke[k].art, S.stuecke[k].sp).griffe.map((_, h) => h).filter((h) => !R.besetzt(S, k, h)); let best = null;
    for (const h of fest ? [fest.h] : griffe) for (const a of fest ? [fest.a] : [-1, ...R.helfer(S, k).map((f) => f.wer)]) for (let r = 0; r < 12; r++) for (const l of [14, 45]) { const T = kopie(S); if (!R.packe(T, k, h)) continue; if (a >= 0 && !fest) R.halte(T, a); const p = R.griff(T.stuecke[k], h), w = (r / 12) * Math.PI * 2; R.zieh(T, p[0] + Math.cos(w) * l, p[1] + Math.sin(w) * l, l); if (!T.griff.weg) continue; const v = wert(T, S); if (!best || v < best.v) best = { v, k, h, a, r: w, l }; }
    return !best || (fest && best.v > wert(S, S) - 0.4) ? null : best;
  };
  return t;
}
function partie(id, opt) {
  const S = R.neu(id, opt), t = team(S), je = S.stuecke.map(() => 0);
  while (!S.ende) {
    t.zug(S); let fest = null;
    for (let teil = 0; teil < 6; teil++) {
      const b = t.denke(S, fest); if (!b) break; if (!fest) { R.packe(S, b.k, b.h); if (b.a >= 0) R.halte(S, b.a); fest = b; }
      /* Menschen treffen nicht genau */
      const schief = zufall() < PATZER ? (zufall() - 0.5) * 2.2 : (zufall() - 0.5) * 0.25, l = b.l * (1 + (zufall() < PATZER ? 0.6 : 0)), p = R.griff(S.stuecke[b.k], b.h); R.zieh(S, p[0] + Math.cos(b.r + schief) * l, p[1] + Math.sin(b.r + schief) * l, l); if (S.ende || S.griff.atem < 5 || t.nah(S)) break;
    }
    je[t.k]++; R.fertig(S);
    for (const q of S.stuecke) if (!isFinite(q.x + q.y + q.a) || q.x < 0 || q.x > R.B || q.y < 0 || q.y > R.H) throw Error('Stück weg: ' + q.art);
  }
  return { S, je, wo: t.wo };
}
if (require.main === module) {
  let pech = 0;
  for (const w of R.WOHNUNGEN) {
    if (NUR && NUR !== w.id) continue; let gut = 0, zg = 0, kt = 0, st = [0, 0, 0, 0]; const t = Date.now(), je = []; let wo = '', aus = {};
    for (let i = 0; i < RUNDEN; i++) { const e = partie(w.id, { leute: LEUTE, stufe: process.env.STUFE, sp: !!process.env.SPIEGEL }); if (e.S.ende === 'geschafft') { gut++; zg += e.S.zug; kt += e.S.kaution; } aus[e.S.ende] = (aus[e.S.ende] || 0) + 1; st[R.sterne(e.S)]++; e.je.forEach((n, j) => { je[j] = (je[j] || 0) + n / RUNDEN; }); wo = wo || e.wo || ''; }
    if (!gut) pech++;
    console.log(`${w.id.padEnd(10)} ${gut}/${RUNDEN} geschafft, ${gut ? (zg / gut).toFixed(1) : '-'} von ${R.neu(w.id, { leute: LEUTE, stufe: process.env.STUFE }).zuege} Zügen, Kaution ${gut ? Math.round(kt / gut) : '-'} von ${w.kaution}, Sterne ${st.join('/')}  ${Object.entries(aus).map((a) => a.join(' ')).join(', ')}  [${w.stuecke.map((z, i) => z[0] + ' ' + je[i].toFixed(1)).join(', ')}] ${wo} ${((Date.now() - t) / 1000 / RUNDEN).toFixed(1)} s`);
  }
  process.exit(pech ? 1 : 0);
}
module.exports = { partie, feld, team };
