/* Baut die Denkaufgaben in aufgaben.js neu: zu jedem Plan ein Vorrat, der ohne Blümchen aufgeht.
   node mauer/test/aufgaben-bauen.js > mauer/aufgaben.js
   Achtung: neue Aufgaben machen gespeicherte Sterne sinnlos, also nur hinten etwas anhängen. */
const R = require('../regeln.js');
let s = 77; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const V = (n, z) => Array(n).fill(z);
/* [Name, Auftrag, Mindestversatz, größter Vorrat je Länge 1 bis 4, wie schwer (0 bis 1), Plan] */
const A = [
  ['Probemauer', 'Der Polier schaut zu. Kein Druck.', 1, [0, 40, 0, 40], 0, V(3, '########')],
  ['Hochbeet', 'Für die Tomaten von Frau Huber.', 1, [0, 3, 40, 40], 0, V(3, '##########')],
  ['Grillplatz', 'Muss bis Samstag stehen. Die Würstel sind schon da.', 1, [2, 40, 40, 40], 0.3, ['####....####', '####....####', '############', '############']],
  ['Stiege', 'Für einen Dackel. Kurze Beine.', 1, [0, 40, 40, 40], 0.4, ['....####', '....####', '..######', '..######', '########', '########']],
  ['Hundehütte', 'Der Bewohner knurrt schon.', 1, [0, 40, 40, 40], 0.5, ['############', '##SSSSSSSS##', '####oooo####', '####oooo####']],
  ['Schmaler Rauchfang', 'Hier ist kein Platz für Fehler.', 1, [0, 40, 40, 1], 0.5, V(7, '######')],
  ['Halber Versatz', 'Ab jetzt schaut der Bauleiter: Fugen müssen einen halben Stein Abstand halten.', 2, [0, 40, 0, 40], 0, V(4, '##########')],
  ['Gartentor', 'Das Tor kommt später. Vielleicht.', 2, [0, 40, 40, 40], 0.2, ['####....####', '####....####', '####....####', '############', '############']],
  ['Kapelle', 'Klein, aber der Pfarrer kommt.', 2, [0, 40, 40, 40], 1, ['....####....', '....####....', '..########..', '..########..', '############', '############']],
  ['Der Turm', 'Oben wohnt niemand. Zum Glück.', 2, [0, 40, 40, 40], 1, V(9, '########')],
  ['Burgzinne', 'Der Nachbar hat auch eine.', 2, [0, 40, 40, 40], 1, ['####..####..####', '####..####..####', '################', '################', '################']],
  ['Meisenkasten', 'Hier wird gebrütet. Leise mauern.', 2, [0, 40, 40, 40], 0.3, ['############', '############', '#####NN#####', '############', '############']],
  ['Dreiviertelmond', 'Beim Händler gab es nur krumme Längen.', 1, [0, 4, 40, 2], 1, V(5, '##############')],
  ['Kellerfenster', 'Damit die Erdäpfel was sehen.', 2, [1, 40, 40, 40], 0.4, ['################', '####SSSSSSSS####', '######oooo######', '################', '################']],
  ['Garage', 'Das Auto ist breiter als gedacht.', 2, [2, 40, 40, 40], 1, ['################', '################', '##SSSSSSSSSSSS##', '####oooooooo####', '####oooooooo####', '####oooooooo####']],
  ['Pizzaofen', 'Bezahlt wird in Pizza.', 2, [2, 40, 40, 40], 0.6, ['......####......', '......####......', '################', '####SSSSSSSS####', '######oooo######', '######oooo######', '################']],
  ['Hühnerstall', 'Vier Damen, ein Eingang.', 2, [2, 40, 40, 40], 0.7, ['....########....', '..############..', '################', '####SSSS########', '#####oo####NN###', '#####oo#########']],
  ['Schiefer Giebel', 'Der Architekt nennt es modern.', 2, [2, 40, 40, 40], 0.8, ['##..............', '#####...........', '########........', '###########.....', '##############..', '################', '################']],
  ['Bröselziegel', 'Beim Abladen ist was runtergefallen.', 1, [6, 40, 40, 1], 1, V(5, '############')],
  ['Vogelhotel', 'Ausgebucht bis September.', 2, [2, 40, 40, 40], 0.8, ['##############', '##NN######NN##', '##############', '######NN######', '##############', '##NN######NN##', '##############']],
  ['Stadttor', 'Es muss ein Pferd durchpassen.', 2, [2, 40, 40, 40], 0.8, ['###..######..###', '################', '################', '####SSSSSSSS####', '######oooo######', '######oooo######', '######oooo######']],
  ['Zwei Fenster', 'Eins zum Rausschauen, eins zum Zurückschauen.', 2, [2, 40, 40, 40], 0.5, ['################', '##SSSS####SSSS##', '###oo######oo###', '###oo######oo###', '################']],
  ['Wirtshaus', 'Die Gäste sitzen schon.', 2, [2, 40, 40, 40], 0.40, ['################', '################', '##SSSS####SSSS##', '###oo######oo###', '###oo######oo###', '################', '################', '################']],
  ['Meisterstück', 'Wer das schafft, darf Pause machen.', 2, [2, 40, 40, 40], 1, ['....########....', '..############..', '################', '##SSSSSSSS##NN##', '####oooo########', '####oooo########', '################', '##NN############', '################']],
];
const muehe = (plan, u, v) => { let s = 0; for (let i = 0; i < 12; i++) { const p = [0, rnd(), rnd(), rnd(), rnd()]; const w = new R.Wand(plan, u); let n = 0; const r = R.loese(w, v, 3000, () => { n++; return rnd() - 0.5; }); s += r ? Math.log(1 + n) : Math.log(6000); } return s / 12; };
const aus = A.map(([name, text, u, max, ziel, plan]) => {
  plan.forEach(z => { if (z.length !== plan[0].length) throw name; }); const L = [];
  for (let i = 0; L.length < 24 && i < 400; i++) {
    const g = [0, rnd() + 0.6, rnd(), rnd() * 0.40, rnd() * 0.7], r = R.loese(new R.Wand(plan, u), [0, ...max], 4000, (a, b) => g[a] - g[b] + (rnd() - 0.5) * 1.2); if (!r) continue;
    const v = [0, 0, 0, 0, 0]; r.forEach(z => v[z[2]]++); L.push([muehe(plan, u, v), v]);
  }
  if (!L.length) { console.error('KEINE LÖSUNG: ' + name); process.exitCode = 1; return null; } L.sort((a, b) => a[0] - b[0]); const q = L[Math.round(ziel * (L.length - 1))];
  process.stderr.write(`${name} Mühe ${q[0].toFixed(1)} (${L[0][0].toFixed(1)} bis ${L[L.length - 1][0].toFixed(1)}) Vorrat ${q[1].slice(1)}\n`);
  return { name, text, u, v: q[1], plan };
});
console.log('/* Denkaufgaben, erzeugt mit test/aufgaben-bauen.js. u: Mindestabstand der Fugen in Viertelsteinen, v[n]: Vorrat an Steinen der Länge n */\n(function (root) {\n  root.Aufgaben = [\n' + aus.filter(Boolean).map(a => '    ' + JSON.stringify(a)).join(',\n') + ',\n  ];\n  if (typeof module !== \'undefined\') module.exports = root.Aufgaben;\n})(typeof window !== \'undefined\' ? window : globalThis);');
