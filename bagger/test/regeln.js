/* Prüft die Regeln ohne Bildschirm. Zwei Teile, können nebeneinander laufen:
   node bagger/test/regeln.js plaene     steht jeder Plan von selbst?
   node bagger/test/regeln.js klein|mittel|gross [Partien]     Computer spielen gegeneinander */
const R = require('../regeln.js'), P = require('../plaene.js'), Bot = require('../bot.js'), [teil = 'plaene', m = '6'] = process.argv.slice(2);
let schlecht = 0; const pruef = (ok, was) => { if (!ok && schlecht++ < 12) console.log('FEHLER', was); };
/* Jeder fertige Plan muss trocken stehen bleiben, sonst ist er nicht schaffbar. */
const steht = (plan, name) => { const g = new R.Grube(plan); g.fl.forEach((_, k) => pruef(!g.fertig(k), name + ': Feld ' + k + ' ist von Anfang an fertig')); g.s.set(g.p); g.funde = []; g.ruhe(); for (let k = 0; k < plan.felder; k++) pruef(g.fertig(k), name + ': Feld ' + k + ' rutscht zu'); };
function partie(seed, gr, wer) {
  const g = new R.Grube(P.wett(seed, gr)), pt = wer.map(() => 0), r = R.zufall(seed); let n = 0, wo = 0, wechsel = 0, vorn = -1; const t0 = Date.now(), max = R.maxZuege(g);
  while (!g.alle && n < max) { const i = n % wer.length, z = Bot.zug(g, i, wer[i], r); if (!z) break; Bot.fahr(g, z); const l = g.lohn().reduce((a, b) => a + b[1], 0); g.ruhe(); const f = g.fahnen(i); pt[i] += l <= 0 && !f.neu.length ? l - 1 : l; wo += f.weg.length; n++; pruef(g.s.every(Number.isFinite) && g.l.every(v => v > -1e-3), 'krumme Zahlen'); const e = pt.map((p, i) => p + g.fahnenwert(i)), v = e.indexOf(Math.max(...e)); if (v !== vorn) { wechsel++; vorn = v; } }
  return { name: g.plan.name, boden: g.plan.boden.map(q => q[0]).join(), n, max, e: pt.map((p, i) => p + g.fahnenwert(i)), wechsel, gefallen: wo, offen: g.fl.map((f, k) => f < 0 ? JSON.stringify(g.rest(k)) : 0).filter(Boolean), ms: Math.round((Date.now() - t0) / n) };
}
if (teil === 'plaene') { P.AUFTRAG.forEach(a => { steht(a.plan, a.name); const g = new R.Grube(a.plan); console.log(a.name.padEnd(20), 'm²', g.offen().toFixed(1), 'Funde', g.funde.length, 'Rohre', g.rohre.length); }); for (let s = 1; s < 80; s++) for (const gr of ['klein', 'mittel', 'gross']) steht(P.wett(s, gr), `Wett ${s} ${gr}`); }
else { const L = { klein: [['mittel', 'mittel']], mittel: [['schwer', 'leicht'], ['leicht', 'schwer']], gross: [Array(6).fill('mittel')] }[teil]; for (const l of L) for (let s = 1; s <= m; s++) { const p = partie(s * 31 + 5, teil, l); console.log(l.length > 2 ? 'zu sechst' : l.join('/'), JSON.stringify(p)); pruef(!p.offen.length, 'nicht fertig geworden'); } }
console.log(schlecht ? schlecht + ' Fehler' : 'alles gut'); process.exitCode = schlecht ? 1 : 0;
