/* Lässt Computer gegeneinander fahren und prüft Regeln und Gleichgewicht.
   Aufruf: node sattelfest/test/simulate.js [Partien je Aufstellung] */
const R = require('../regeln.js'), B = require('../bot.js'), assert = require('assert');
const N = Number(process.argv[2] || 60);
function pruefe(s) { // was immer stimmen muss
  const ids = [...s.markt, ...s.spieler.flatMap((p) => [...p.buch, ...p.lkw.flatMap((l) => l.fracht.map((f) => f.j))])].map((j) => j.id); assert.equal(new Set(ids).size, ids.length, 'Fracht doppelt');
  for (const p of s.spieler) { assert(Number.isFinite(p.geld), 'Geld'); assert(p.tank >= 0); for (const l of p.lkw) { assert(R.passt(l), 'Ladung überlappt'); assert(l.pos.ort ? R.K.STAEDTE[l.pos.ort] : l.pos.km > 0 && l.pos.km < R.K.STRASSEN[l.pos.e].km, 'Ort'); for (const f of l.fracht) assert(l.halte.some((h) => h.a === 'liefer' && h.j === f.j.id), 'Fracht ohne Ziel'); } }
}
function partie(opt, denk = B.plane) {
  let s = R.neu(opt), n = 0;
  while (s.phase !== 'ende' && n++ < 5000) {
    if (s.phase === 'ausschreibung') { while (!s.aus.fertig) R.biete(s, R.bieter(s) < 0 ? R.gegnerGebot(s) : B.bieten(s)); s.phase = 'plan'; }
    else if (s.phase === 'plan') { denk(s, R.spieler(s)); pruefe(s); R.losfahren(s); }
    else if (s.phase === 'fahrt') { const l = R.lkwDran(s); if (!l) { R.weiter(s); pruefe(s); } else if (l.frage) R.antworte(s, l, B.antwort(s, l)); else R.fahreWeiter(s, l); }
    else if (s.phase === 'woche') { if (opt.wochen && s.tag >= opt.wochen * 5) break; R.montag(s); }
    if (n % 7 === 0) s = JSON.parse(JSON.stringify(s), (k, v) => k === 'tage' && v === null ? Infinity : v); // Speichern und Laden darf nichts ändern
  }
  return s;
}
const m = (l) => Math.round(l.reduce((a, b) => a + b, 0) / l.length);
module.exports = { partie };
if (require.main === module) {
  for (const [anz, tage] of [[2, 10], [3, 10], [4, 5], [6, 5]]) {
    const heim = {}, sitz = Array(anz).fill(0), geld = [], leer = [], lief = [], stufe = { 1: [0, 0], 2: [0, 0], 3: [0, 0] }, w = [], erster = [0, 0]; let spaet = 0, wert = 0;
    for (let i = 0; i < N; i++) {
      const H = R.HEIME.slice().sort(() => Math.random() - 0.5), s = partie({ tage, saat: i * 7919 + anz, spieler: Array.from({ length: anz }, (_, k) => ({ name: 'P' + k, heim: H[k], bot: process.env.GLEICH ? 3 : 1 + (i + k) % 3 })) }); const r = R.rangliste(s); sitz[r[0].i]++; if (r[0].i === s.erster) erster[0]++; erster[1]++;
      for (const { p } of r) { const h = heim[p.heim] = heim[p.heim] || [0, 0]; h[1]++; stufe[p.bot][1]++; if (p === r[0].p) { h[0]++; stufe[p.bot][0]++; } geld.push(p.geld); leer.push(p.stat.leer / p.stat.km * 100); lief.push(p.stat.geliefert); wert += p.stat.geliefert; spaet += p.stat.geliefert - p.stat.puenktlich; w.push(p.lkw.length); }
    }
    console.log(`${anz} Spieler, ${tage} Tage: Schnitt ${m(geld)} €, leer ${m(leer)} %, Lieferungen ${m(lief)}, spät ${(spaet / wert * 100).toFixed(0)} %, Lkw ${(w.reduce((a, b) => a + b) / w.length).toFixed(1)}`);
    console.log('  Siege je Sitz', sitz.join(' '), '| Startspieler', erster.join('/'), '| Stufe', Object.entries(stufe).map(([k, v]) => `${k}: ${(v[0] / v[1] * 100).toFixed(0)}%`).join(' '), '| Heim', Object.entries(heim).map(([k, v]) => `${k} ${(v[0] / v[1] * 100).toFixed(0)}%`).join(' '));
  }
  for (const [name, denk] of [['tüchtig', (s, p) => solo(s, p, 2)], ['ausgefuchst', (s, p) => solo(s, p, 3)]]) {
    const st = [1, 2, 4, 8].map(() => []); let pleite = 0; const z = [];
    for (let i = 0; i < Math.ceil(N / 4); i++) [1, 2, 4, 8].forEach((wo, k) => { const s = partie({ art: 'solo', wochen: wo, saat: i * 31 + k, spieler: [{ name: 'Ich', heim: 'LNZ' }] }, denk); if (s.pleite) pleite++; st[k].push(s.spieler[0].geld); if (wo === 8) z.push(s.spieler[0].ziele.length); });
    console.log(`Eigene Firma, ${name}: nach 1, 2, 4, 8 Wochen`, st.map(m).join(' / '), '€, pleite', pleite, ', Ziele nach 8 Wochen', m(z));
  }
}
function solo(s, p, stufe) { if (R.maxLkw(s, p) === p.lkw.length && p.geld > (R.ausbauPreis(p, 'hof') || 1e9) + 3000) R.baueAus(s, p, 'hof'); B.plane(s, p, stufe); }
