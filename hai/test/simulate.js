// Lässt Bots gegeneinander und gegen sture Spielweisen spielen. Aufruf: node hai/test/simulate.js [Partien]
const R = require('../regeln.js'), B = require('../bot.js'), N = Number(process.argv[2]) || 2000;
const eins = (o) => o[Math.floor(Math.random() * o.length)];
const lieber = (t, ...nicht) => (s) => { const o = R.optionen(s); return o.find((x) => x.t === t) || (nicht.length && o.find((x) => !nicht.includes(x.t))) || B.zug(s); };
const STUR = {
  bot: B.zug, zufall: (s) => eins(R.optionen(s)),
  kauftImmer: lieber('kauf'), kauftNie: (s) => (s.phase === 'angebot' ? { t: 'auktion' } : s.phase === 'auktion' ? { t: 'raus' } : B.zug(s)),
  versteigertImmer: (s) => (s.phase === 'angebot' ? { t: 'auktion' } : B.zug(s)),
  zocktImmer: lieber('zock'), zocktNie: lieber('zahl'), beisstNie: (s) => (s.phase === 'biss' ? { t: 'lass' } : B.zug(s)), beisstImmer: lieber('biss'),
  bautNie: (s) => (s.phase === 'ausbau' ? { t: 'lass' } : B.zug(s)), nimmtSumme: (s) => (s.phase === 'zug' ? R.optionen(s).at(-1) : B.zug(s)),
};
function partie(arten, runden, st, wie, sitze) {
  const s = R.neu(sitze || arten.map(() => 'bot'), runden, wie); let n = 0;
  while (s.phase !== 'ende') {
    if (++n > 5000) throw new Error('Endlos');
    const vor = s.sp.reduce((a, p) => a + p.geld, 0), ph = s.phase, wer = s.wer, w = STUR[arten[wer]](s), ev = R.mach(s, w);
    st.taps++; st[ph + ':' + w.t]++;
    let flow = 0; for (const e of ev) { if (e.e === 'kies') { flow += (e.an >= 0 ? e.n : 0) - (e.von >= 0 ? e.n : 0); st['kies ' + e.grund] += e.n; } if (e.e === 'hammer') { st['hammer ' + e.art + (e.haelt ? ' haelt' : '')]++; st['preis ' + e.art] += e.n / R.FELDER[e.f].preis; } if (e.e === 'not' || e.e === 'blank' || e.e === 'liegt') st[e.e]++; }
    if (vor + flow !== s.sp.reduce((a, p) => a + p.geld, 0)) throw new Error('Kies verschwunden');
    if (s.sp.some((p) => p.geld < 0 || p.zaehne < 0)) throw new Error('Unter null');
  }
  st.frei += R.HAEUSER.filter((i) => s.f[i][0] < 0).length; st.etagen += s.f.reduce((a, f) => a + f[1], 0);
  st.sieger += s.schluss[0].summe; st.doppelt += s.schluss[0].summe > 2 * s.schluss[1].summe; st.letzter += s.schluss.at(-1).summe; st.erster += s.schluss[0].i === s.erster;
  return s.schluss;
}
const leer = () => new Proxy({}, { get: (o, k) => o[k] || 0 }), pz = (a, b) => (100 * a / b).toFixed(0) + '%';
for (const n of [2, 3, 4, 5, 6]) for (const runden of [R.runden(n, false), R.runden(n, true)]) {
  const st = leer(), sieg = Array(n).fill(0);
  for (let g = 0; g < N; g++) sieg[partie(Array(n).fill('bot'), runden, st)[0].i]++;
  console.log(`\n${n} Haie, ${runden} Runden: Siege ${sieg.map((x) => pz(x, N)).join(' ')}, Startspieler ${pz(st.erster, N)}`);
  console.log(Object.entries(st).filter(([k]) => k !== 'erster').map(([k, v]) => `${k} ${(v / N).toFixed(1)}`).join(' | '));
}
console.log('\nSture Spielweisen: gegen 3 Bots (25% wäre gleich gut) | gegen 1 Bot (50%)');
for (const a of Object.keys(STUR).slice(1)) console.log(a.padEnd(18), ...[[a, 'bot', 'bot', 'bot'], [a, 'bot']].map((x) => pz(Array.from({ length: N }, () => partie(x, 8, leer())).filter((r) => r[0].i === 0).length, N)));

// Können die vier Haie gleich viel? Zu viert und in jedem Paar. Und wird der Bot mit der Stufe besser?
{ const sieg = [0, 0, 0, 0]; for (let g = 0; g < 2 * N; g++) sieg[partie(['bot', 'bot', 'bot', 'bot'], g % 2 ? 8 : 12, leer())[0].i]++; console.log('\nHaie zu viert:', sieg.map((x) => pz(x, 2 * N)).join(' '));
  for (const [a, b] of [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]) { let n = 0; for (let g = 0; g < N; g++) n += partie(['bot', 'bot'], 8, leer(), {}, [0, 1, 2, 3].map((c) => (c === a || c === b ? 'bot' : null)))[0].i === 0; console.log(`  ${a} gegen ${b}: ${pz(n, N)}`); }
  { const w = [0, 0, 0, 0, 0, 0]; for (let g = 0; g < 2 * N; g++) w[partie(Array(6).fill('bot'), g % 2 ? 6 : 8, leer())[0].i]++; console.log('Haie zu sechst:', w.map((x) => pz(x, 2 * N)).join(' ')); }
  for (let k = 0; k < 3; k++) { const st = leer(); for (let g = 0; g < N; g++) partie(['bot', 'bot', 'bot'], 8, st, { brett: k }); console.log(R.BRETTER[k].name.padEnd(18), 'Sieger', (st.sieger / N).toFixed(0), 'Letzter', (st.letzter / N).toFixed(0), 'doppelt', pz(st.doppelt, N)); }
  STUR.zahm = (s) => { s.stark = 0; const w = B.zug(s); s.stark = 1; return w; }; STUR.bissig = (s) => { s.stark = 2; const w = B.zug(s); s.stark = 1; return w; };
  for (const a of ['zahm', 'bissig']) console.log(a, 'gegen 3 mittlere:', pz(Array.from({ length: N }, () => partie([a, 'bot', 'bot', 'bot'], 8, leer(), {}, null)).filter((r) => r[0].i === 0).length, N)); }
