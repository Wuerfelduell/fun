/* node elektriker/test/pruefen.js
   Jede heile Anlage muss die Abnahme bestehen, jede Störung muss durchfallen, der Zufall muss immer etwas Spürbares liefern. */
require('./laden.js')('netz.js', 'teile.js', 'anlagen.js', 'pruefung.js', 'faelle.js');
let schlecht = 0;
const muss = (ok, s) => { if (!ok) { schlecht++; console.log('FEHLER', s); } };
Object.keys(Anlagen).forEach((a) => { const m = Pruefung.alles(neueAnlage(a)).m; muss(!m.length, `${a} heil, aber: ${JSON.stringify(m)}`); });
Object.keys(Faelle.FALL).forEach((f) => muss(Pruefung.alles(Faelle.auftrag(f)).m.length, `${f} fällt nicht auf`));
Object.keys(Anlagen).forEach((a) => { for (let i = 0; i < 25; i++) { const z = Faelle.zufall(a); muss(z && z.klage && z.warum, `Zufall ${a}`); } });
// Automat zu Leitung und Schalter: 10 A vor dem Lichtschalter gehen, 13 A nicht, vor reinen Steckdosen gehen 16 A
[['Q4', 'B', 10, ''], ['Q4', 'B', 13, 'schalt'], ['Q4', 'B', 25, 'dick'], ['Q3', 'B', 20, ''], ['Q3', 'B', 25, 'dick']].forEach(([q, c, a, soll]) => {
  const S = neueAnlage('kueche');
  S.b.UV.ls = { [q]: [c, a] };
  const ist = Pruefung.alles(S).m.map((x) => x.id).join();
  muss(ist === soll, `${q} mit ${c}${a}: "${ist}" statt "${soll}"`);
});
console.log(schlecht ? `${schlecht} Fehler` : 'alles in Ordnung');
process.exit(schlecht ? 1 : 0);
