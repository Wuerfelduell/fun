/* Spielt viele Partien nur mit Bots und prüft Regeln, Länge und Fairness.
   node rauswurf/test/simulate.js [Partien je Aufstellung] [Nummern der Aufstellungen, z. B. 0,6] */
const R = require('../regeln.js'), Bot = require('../bot.js');
const PARTIEN = Number(process.argv[2]) || 200;
let saat = 7;
const rnd = () => { saat = (saat + 0x6d2b79f5) | 0; let t = Math.imul(saat ^ (saat >>> 15), 1 | saat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function pruefe(s) {
  const felder = new Set([s.wirt]);
  let karten = s.stapel.length + s.ablage.length + s.deckel.filter((d) => d.von >= 0).length;
  for (const p of s.spieler) {
    karten += p.hand.length;
    if (p.hand.length > R.HAND_MAX) throw Error('zu viele Karten');
    const st = new Set();
    for (const f of p.fig) {
      if (f.pos >= R.N) { if (st.has(f.pos) || f.pos >= R.N + s.figuren) throw Error('Stuhl'); st.add(f.pos); } else if (f.pos >= 0) {
        const c = R.zelle(s, p.seat, f.pos);
        if (felder.has(c)) throw Error('zwei auf Feld ' + c);
        felder.add(c);
      }
    }
  }
  if (karten !== 41) throw Error('Kartenzahl ' + karten);
  if (new Set(s.deckel.map((d) => d.feld)).size !== s.deckel.length) throw Error('Deckel doppelt');
}

function partie(spieler, figuren, beginnt, z, haus) {
  const s = R.neu({ spieler, figuren, beginnt, haus }, rnd);
  let n = 0;
  while (s.phase !== 'ende') {
    if (++n > 20000) throw Error('OFFEN');
    if (R.zugVorbei(s)) { if (s.wuerfel.every((w) => !w.weg)) z.leer++; R.weiter(s, rnd); continue; }
    const a = Bot.waehle(s, rnd);
    let ev;
    if (a.tu === 'wurf') ev = R.wuerfle(s, rnd);
    else if (a.tu === 'wirt') ev = R.paschWirt(s, a.feld, rnd);
    else if (a.tu === 'zug') ev = R.zieheFigur(s, a.d, a.i, rnd);
    else if (a.tu === 'karte') { const k = s.spieler[s.amZug].hand[a.h]; z.karten[k] = (z.karten[k] || 0) + 1; ev = R.spieleKarte(s, a.h, a.z, rnd); } else { R.weiter(s, rnd); continue; }
    if (!ev.length) throw Error('Aktion ohne Wirkung ' + JSON.stringify(a));
    for (const e of ev) if (e.t === 'raus') z.raus[typeof e.von === 'number' ? 'figur' : e.von] = (z.raus[typeof e.von === 'number' ? 'figur' : e.von] || 0) + 1;
    pruefe(s);
  }
  z.zuege.push(s.zug); if (s.zapfen) z.zapfen++;
  return s.sieger;
}

const auf = [
  ['2 gemein', [0, 2], ['gemein', 'gemein'], 3], ['3 gemein', [0, 1, 2], ['gemein', 'gemein', 'gemein'], 3],
  ['4 gemein', [0, 1, 2, 3], Array(4).fill('gemein'), 3], ['4 gemein, kurz', [0, 1, 2, 3], Array(4).fill('gemein'), 2],
  ['4 lieb', [0, 1, 2, 3], Array(4).fill('lieb'), 3], ['1 gemein, 3 lieb', [0, 1, 2, 3], ['gemein', 'lieb', 'lieb', 'lieb'], 3],
  ['5 gemein', [0, 1, 2, 3, 4], Array(5).fill('gemein'), 2], ['6 gemein', [0, 1, 2, 3, 4, 5], Array(6).fill('gemein'), 2],
  ...['laune', 'fest', 'deckel', 'tuer', 'bank'].flatMap((h) => [['4, ' + h, [0, 1, 2, 3], Array(4).fill('gemein'), 3, h], ['6, ' + h, [0, 1, 2, 3, 4, 5], Array(6).fill('gemein'), 2, h]]),
];
for (const [name, seats, arten, figuren, haus = 'normal'] of auf.filter((_, i) => !process.argv[3] || process.argv[3].split(',').includes(String(i)))) {
  const siege = seats.map(() => 0), z = { zuege: [], raus: {}, karten: {}, leer: 0, zapfen: 0 };
  for (let g = 0; g < PARTIEN; g++) siege[partie(seats.map((seat, i) => ({ seat, bot: arten[i] })), figuren, g % seats.length, z, haus)]++;
  z.zuege.sort((a, b) => a - b);
  const summe = z.zuege.reduce((a, b) => a + b, 0), q = (x) => z.zuege[Math.floor(x * PARTIEN)];
  console.log(`${name}: Siege ${siege.map((x) => Math.round((x / PARTIEN) * 100) + '%').join(' ')} | Züge Mitte ${q(0.5)}, lang ${q(0.95)} | Zapfenstreich ${Math.round((z.zapfen / PARTIEN) * 100)}% | leere Züge ${Math.round((z.leer / summe) * 100)}%`);
  console.log('   Rauswürfe je Partie:', Object.entries(z.raus).map(([k, v]) => k + ' ' + (v / PARTIEN).toFixed(1)).join(', '), '| Karten je Partie:', Object.entries(z.karten).map(([k, v]) => k + ' ' + (v / PARTIEN).toFixed(1)).join(', '));
}
