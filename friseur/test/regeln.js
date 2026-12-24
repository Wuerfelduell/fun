/* node friseur/test/regeln.js [Partien]: Schnitte für den Salon eichen und Computer gegeneinander spielen lassen */
const { Haar: H } = require('../haar.js'), { Kunden: K } = require('../kunden.js'), { Regeln: R } = require('../regeln.js');
const N = +process.argv[2] || 20, z = H.zufall(5);
console.log('Salon: Güte nach jedem Schnitt eines Könners');
for (const k of K) { const p = H.kopf(k, 1), g = [H.guete(p)]; let hin = 0; for (let i = 0; i < k.schnitte; i++) { const b = R.denk(p, 0, 9, z, true); if (b.v > 0.3) H.anwenden(b.liste, 0); g.push(H.guete(p)); if (!hin && g[i + 1] >= 88) hin = i + 1; }
  console.log(k.id.padEnd(10), String(p.st.length).padStart(3), 'offen', String(p.st.filter((s) => s.offen).length).padStart(3), 'drei Sterne nach', hin || 'NIE', '|', g.join(' ')); }
for (const n of [2, 3, 4, 5, 6]) {
  const sieg = Array(n).fill(0), start = Array(n).fill(0), anz = Array(n).fill(0); let guete = 0, kd = 0, rufe = 0, rufgut = 0, sp = 0, spitz = 0, zuege = 0, kurz = 0;
  for (let i = 0; i < N; i++) { const p = R.partie(Array.from({ length: n }, (_, j) => ({ name: 'B' + j, bot: 2 })), i * 31 + n);
    while (p.nr < p.kunden.length) { R.naechster(p); const erst = p.dran; for (;;) { const g = R.bot(p, z); if (g.ruf) { p.rufer = p.dran; rufe++; break; } H.anwenden(g.maschine ? H.maschine(p.kopf, g.a, g.b, g.auf) : H.vorschau(p.kopf, g.a, g.b), p.dran); if (g.maschine) p.leute[p.dran].maschine = 0; zuege++; if (R.weiter(p)) break; }
      const e = R.abrechnen(p); guete += p.guete; kd++; e.forEach((x, j) => { start[(j - erst + n) % n] += x.summe; kurz += x.kurz; if (x.ruf > 0) rufgut++; }); }
    const pk = p.leute.map((l) => l.punkte), m = Math.max(...pk); sieg[pk.indexOf(m)]++; sp += pk.reduce((a, b) => a + b, 0) / n; spitz += m; }
  console.log(n + ' Leute: Punkte im Schnitt', (sp / N).toFixed(1), 'Sieger', (spitz / N).toFixed(1), 'Güte', (guete / kd).toFixed(0), 'Züge je Kunde', (zuege / kd).toFixed(1), 'zu kurz', (kurz / kd).toFixed(1), 'Rufe', rufe, 'davon gut', rufgut, '| Punkte nach Sitz im Kunden', start.map((s) => (s / kd).toFixed(1)).join(' '));
}
