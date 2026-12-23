/* Spielt das Werk ohne Bild mit einem einfachen Schichtleiter durch. Aufruf: node test/simulate.js [Tage] [Läufe]
   Prüft: keine Fehler, keine Zahl läuft aus dem Ruder, jede Sorte ist herstellbar, und ein ordentlich geführtes Werk verdient. */
require('../daten.js'); require('../faelle.js'); require('../werk.js');
const { Werk: W, Daten: D } = globalThis, tage = +process.argv[2] || 12, laeufe = +process.argv[3] || 6;
const saat = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* Sucht für eine Straße Regler, die alle Sollwerte treffen: beweist, dass es eine Lösung gibt */
function suche(id, prod) {
  const soll = Object.fromEntries(D.PRODUKT[prod].soll.map(([k, a, b]) => [k, [a, b]])), regler = D.ANLAGE[id].regler, r = W.S.rez[id][prod];
  const fehler = () => { const w = W.werte(id, prod, { w: { HT: 600, U: 27 } }); let f = 0; for (const [k, v] of Object.entries(w)) if (soll[k]) { const [a, b] = soll[k], m = a != null && b != null ? (a + b) / 2 : a != null ? a * 1.15 : b * .7, s = Math.abs(a != null && b != null ? (b - a) / 2 : m * .3) || 1; const x = (v - m) / s; if ((a != null && v < a) || (b != null && v > b)) f += 10; f += (a != null && b != null) ? x * x : Math.max(0, a != null ? -x : x) ** 2; }
    if (id === 'stahlwerk') f += Math.max(0, Math.abs(w.U - 27) - 5) * 2 + (w.nach ? 20 : 0) + r.beh * .2; if (id === 'strang') f += 20 * (w.U && r.vg > w.grenze - .15 ? 1 : 0) + Math.max(0, 1.1 - r.vg) * 2 + 0; return f; };
  let best = fehler();
  for (let i = 0; i < 700; i++) { const x = regler[Math.floor(W.zufall() * regler.length)], alt = r[x[0]]; r[x[0]] = +(x[2] + Math.round(W.zufall() * (x[3] - x[2]) / x[4]) * x[4]).toFixed(3); const f = fehler(); if (f <= best) best = f; else r[x[0]] = alt; }
  if (id === 'strang') r.kuehl = D.PRODUKT[prod].heikel ? 2 : D.PRODUKT[prod].sicht ? 1 : prod === 'offshore' ? 2 : 0;
  return best;
}
function chef(S, klug) {
  for (const m of Object.keys(D.ROHSTOFF)) { if (D.ROHSTOFF[m].kauf && !S.ausbau[D.ROHSTOFF[m].kauf]) continue; const da = S.lager[m] + S.unterwegs.filter((u) => u.mat === m).reduce((n, u) => n + u.t, 0); if (da < D.ROHSTOFF[m].menge * 1.45) W.bestelle(m, 0); }
  if (S.plan.length < 14) { const a = S.angebote[0]; if (a) { if (klug) for (const id of D.PRODUKT[a.prod].wege.concat('stahlwerk', 'strang')) suche(id, a.prod); W.annehmen(a.id); } }
  if (klug) for (const l of S.lose) if (l.pos === 'warten' && D.ANLAGE[l.ort] && !l.such) { l.such = l.ort; suche(l.ort, l.prod); }
  S.lose.forEach((l) => { if (l.such && l.such !== l.ort) l.such = null; });
  S.auftraege.forEach((a) => W.nachplanen(a));
  if (klug && S.pfannen.every((p) => p.voll || p.ort === 'rep') && S.ofen.herd > 350) W.grube();
  for (const [id, a] of Object.entries(D.ANLAGE)) {
    const st = S.stoer[id], s = S.still[id];
    for (const k of Object.keys(a.teile)) if (W.w(id, k) > .5 && S.vorrat[id + '.' + k] <= 0 && !S.teilWeg.some((u) => u.key === id + '.' + k)) W.bestelleTeil(id + '.' + k, !!st && st.teil === k);
    if (st && !s) W.planeStill(id, [st.teil], 0);
    else if (!s && klug) { const f = Object.keys(a.teile).filter((k) => W.w(id, k) > .74 && S.vorrat[id + '.' + k] > 0); if (f.length) W.planeStill(id, f, 0); }
    if (s && s.phase === 'sperren') W.freigeben(id, []); if (s && s.phase === 'bereit') W.anfahren(id);
  }
  if (S.geld > 9e6 && !S.ausbau.eaf) W.kaufe('eaf');
  if (S.geld > 2.5e6 && !S.ausbau.lok) { W.kaufe('lok'); W.lok(4, 'coils'); }
  if (!S.ausbau.lok) { const w = W.wartend('coils'), v = W.wartend('versand'); W.lok(3, w > v ? 'coils' : 'versand'); }
}
let ok = true;
for (const klug of [true, false]) for (let l = 0; l < laeufe; l++) {
  W.zufall = saat(100 + l); const S = W.neu(); let st = 0, bmin = 99, bmax = 0, stehen = {};
  while (S.t < tage * W.TAG && !S.ende) {
    W.schritt(10); chef(S, klug); st += Object.keys(S.stoer).length ? 10 : 0; bmin = Math.min(bmin, S.becken); bmax = Math.max(bmax, S.becken);
    for (const id in D.ANLAGE) if (!W.laeuft(id)) stehen[id] = (stehen[id] || 0) + 10;
    for (const x of [S.t, S.geld, S.ofen.tm, S.ofen.si, S.ofen.herd, S.becken, ...Object.values(S.lager), ...Object.values(S.bunker)]) if (!Number.isFinite(x) || x < -5e6) { ok = false; throw new Error('Zahl kaputt ' + JSON.stringify([S.ofen, S.lager, S.bunker])); }
  }
  if (klug && S.ende) ok = false;
  console.log(klug ? 'klug' : 'lässig', 'Tag', (S.t / 1440).toFixed(0), 'Geld', (S.geld / 1e6).toFixed(1), 'gut', S.gut, 'Ruf', S.ruf, 'Berichte', S.berichte.map((b) => b.prod + ':' + b.m.map((m) => m.k + Math.round(m.v * 1000) / 1000).join('+')).slice(0, 4).join(' '), 'Störung%', Math.round(st / S.t * 100), 'Becken', bmin.toFixed(0), bmax.toFixed(0), 'Ofen', S.ofen.tm.toFixed(0), S.ofen.si.toFixed(2), 'steht%', Object.entries(stehen).map(([k, v]) => k + Math.round(v / S.t * 100)).join(' '));
}
/* Jede Sorte muss mit neuen Teilen machbar sein */
W.zufall = saat(5); W.neu(); for (const t of Object.values(W.S.teile)) t.w = 0;
for (const p of Object.keys(D.PRODUKT)) for (const id of ['stahlwerk', 'strang', ...D.PRODUKT[p].wege]) { const f = suche(id, p); if (f >= 8) { ok = false; console.log('NICHT MACHBAR', p, id, f.toFixed(1), W.werte(id, p, { w: { U: 27, HT: 600 } })); } }
console.log(ok ? 'OK' : 'FEHLER'); process.exit(ok ? 0 : 1);
