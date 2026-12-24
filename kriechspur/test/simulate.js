// Rechnet das Gleichgewicht nach. Aufruf: node kriechspur/test/simulate.js [Partien]
const R = require('../regeln.js'), Bot = require('../bot.js'), assert = require('assert');
const { execFile } = require('child_process');
const N = Number(process.argv[2]) || 60, pz = (x) => (100 * x).toFixed(0).padStart(3) + '%', o = { z: 4711 }, TEIL = process.argv[3];

if (!TEIL) {
  // 1. Einzelne Regeln
  {
    const b = (s, d = {}) => { const x = { s: s.map(([id, l, c]) => ({ id, l, c, wirr: 0, chili: 0, schlaf: 0 })), d: Array(60).fill(0), n: Array(60).fill(0), t: 0, h: 10, k: s.map((_, i) => i) }; for (const k in d) x.d[R.nr(...k.split(',').map(Number))] = d[k]; return x; };
    const lauf = (x, i, w) => { R.kriech(x, i, w); return [x.s[i].l, x.s[i].c]; };
    assert.deepEqual(lauf(b([['gugl', 2, 0]]), 0, 3), [2, 3], 'geradeaus');
    assert.deepEqual(lauf(b([['graf', 2, 0]], { '1,1': 'salat' }), 0, 3), [1, 1], 'Salat lockt und hält auf');
    assert.deepEqual(lauf(b([['gugl', 2, 0]], { '1,1': 'salat' }), 0, 3), [1, 3], 'Gugl frisst nebenbei');
    assert.deepEqual(lauf(b([['gugl', 0, 0]], { '0,1': 'salz' }), 0, 1), [1, 1], 'Salz: Bogen');
    assert.deepEqual(lauf(b([['graf', 0, 0]], { '0,1': 'salz' }), 0, 2), [0, 2], 'Graf mag Salz');
    let x = b([['gugl', 0, 0]], { '0,1': 'salz', '1,1': 'salz' }); assert.deepEqual(lauf(x, 0, 2), [0, 0], 'Salzwand hält'); assert.deepEqual(lauf(x, 0, 2), [0, 2], 'und löst sich auf');
    x = b([['graf', 2, 4]], { '2,5': 'bier' }); assert.deepEqual(lauf(x, 0, 3), [2, 5]); assert.deepEqual(lauf(x, 0, 3), [2, 2], 'betrunken rückwärts'); assert.deepEqual(lauf(x, 0, 1), [2, 4], 'danach vorwärts und über den eigenen Schleim');
    x = b([['didi', 2, 4]], { '2,5': 'bier' }); lauf(x, 0, 1); assert.deepEqual(lauf(x, 0, 2), [2, 9], 'Didi doppelt');
    x = b([['gugl', 2, 2], ['graf', 2, 0]]); lauf(x, 0, 2); assert.deepEqual(lauf(x, 1, 2), [2, 3], 'einmal rutschen');
    x = b([['gugl', 2, 2], ['frosti', 2, 1]]); lauf(x, 0, 3); assert.deepEqual(lauf(x, 1, 1), [2, 4], 'Frosti rutscht doppelt');
    x = b([['gugl', 2, 3], ['ritter', 2, 1]]); assert.deepEqual(lauf(x, 1, 2), [2, 4], 'Ritter rempelt und rutscht auf der Spur der Gerempelten'); assert.deepEqual([x.s[0].l, x.s[0].c], [1, 3]);
    x = b([['gugl', 2, 2], ['hilde', 2, 0]]); assert.equal(lauf(x, 1, 1)[1], 2, 'Oma holt auf');
  }

  // 2. Rennen ohne Eingriffe: Wie oft gewinnt wer?
  {
    const sieg = {}, last = {}, da = {}; let zuege = 0;
    for (let k = 0; k < 4000; k++) {
      const s = R.neu([{ name: 'a', platz: 0 }], { saat: (R.zufall(o) * 1e9) | 0 }), e = R.fertig(s.b, o), m = R.letzte(e); zuege += e.t;
      for (const x of e.s) { da[x.id] = (da[x.id] || 0) + 1; if (x.c >= R.ZIEL) sieg[x.id] = (sieg[x.id] || 0) + 1; if (x.c === m) last[x.id] = (last[x.id] || 0) + 1; }
    }
    console.log('Züge je Rennen ohne Eingriffe:', (zuege / 4000).toFixed(1));
    for (const id in R.SCHNECKEN) console.log(' ', R.SCHNECKEN[id].name.padEnd(14), 'Sieg', pz(sieg[id] / da[id]), ' Laterne', pz(last[id] / da[id]));
  }
}

// 3. Ganze Partien. Sture Spielweisen auf Platz 0 gegen normale Bots.
const stur = {
  bot: null,
  'nie wetten': (s) => ({ a: 'ruf', i: s.b.k[0] }),
  'alles auf Favorit': (s) => { const p = s.p[s.dran], q = s.quoten.sieg, i = q.reduce((m, x, j) => (x && (!q[m] || x < q[m]) ? j : m), 0); return q[i] && p.gutschein ? { a: 'wette', art: 'sieg', i, gratis: true } : q[i] && p.geld ? { a: 'wette', art: 'sieg', i, satz: p.geld } : { a: 'ruf', i: s.b.k[0] }; },
  'nur kleine Wetten': (s) => { const p = s.p[s.dran], i = [0, 1, 2, 3, 4].filter((j) => s.quoten.sieg[j]); const j = R.wahl(o, i); return i.length && p.geld >= 20 ? { a: 'wette', art: 'sieg', i: j, satz: 20 } : { a: 'ruf', i: s.b.k[0] }; },
  zufällig: (s) => { for (;;) { const p = s.p[s.dran], z = R.wahl(o, [{ a: 'ruf', i: R.wahl(o, s.b.k) }, { a: 'wette', art: 'sieg', i: R.wahl(o, [0, 1, 2, 3, 4]), satz: Math.min(20, p.geld) }, { a: 'ding', d: p.hand[0], l: R.wahl(o, [0, 1, 2, 3, 4]), c: R.wahl(o, [3, 5, 7, 9]), i: R.wahl(o, [0, 1, 2, 3, 4]), r: 1 }]); if (R.erlaubt(s, z)) return z; } },
};
function partie(n, art, stark = 1) {
  const s = R.neu(Array.from({ length: n }, (_, i) => ({ name: 'P' + i, platz: i })), { saat: (R.zufall(o) * 1e9) | 0, stark }), z = {}; let zuege = 0, jackpot = 0, langsam = 0;
  while (s.phase !== 'ende') {
    if (s.phase === 'pause') { R.weiter(s); continue; }
    const t = performance.now(), zug = s.dran === 0 && stur[art] ? stur[art](s) : Bot.zug(s, o); langsam = Math.max(langsam, performance.now() - t);
    z[zug.a] = (z[zug.a] || 0) + 1; zuege++; R.mach(s, zug); assert(zuege < 600); assert(s.p.every((p) => p.geld >= 0 && Number.isInteger(p.geld)));
  }
  return { s, zuege, z, langsam };
}
if (Number(TEIL)) {
  const n = Number(TEIL);
  const siege = Array(n).fill(0), start = Array(n).fill(0), geld = []; let zuege = 0, langsam = 0; const z = {};
  for (let k = 0; k < N; k++) { const e = partie(n, 'bot'), r = R.rang(e.s); for (const x of r.filter((y) => y.platz === 1)) { siege[x.i]++; start[(x.i - e.s.erster + n) % n]++; } zuege += e.zuege; langsam = Math.max(langsam, e.langsam); geld.push(r[0].geld); for (const a in e.z) z[a] = (z[a] || 0) + e.z[a]; }
  geld.sort((a, b) => a - b);
  console.log(`${n} Bots: Züge je Partie ${(zuege / N).toFixed(0)}, Siege je Sitz`, siege.map((x) => pz(x / N)).join(''), '| ab Startspieler', start.map((x) => pz(x / N)).join(''), '| Sieger hat', geld[N >> 1], `(${geld[Math.floor(N * 0.1)]} bis ${geld[Math.floor(N * 0.9)]})`, '|', Object.entries(z).map(([a, x]) => a + pz(x / zuege)).join(' '), `| längster Zug ${langsam.toFixed(0)} ms`);
}
else if (TEIL) { const art = TEIL; let w = 0, g = 0; for (let k = 0; k < N; k++) { const e = partie(3, art); if (R.rang(e.s).some((x) => x.i === 0 && x.platz === 1)) w++; g += e.s.p[0].geld; } console.log(`gegen zwei Bots: ${art.padEnd(18)} gewinnt ${pz(w / N)}, im Schnitt ${(g / N).toFixed(0)} Kröten`); }
else for (const teil of ['2', '3', '4', '5', '6', ...Object.keys(stur).filter((a) => stur[a])]) execFile(process.execPath, [__filename, N, teil], (e, aus, err) => { console.log((aus + err).trim()); if (e) process.exitCode = 1; });
