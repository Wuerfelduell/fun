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
function partie(arten, runden, st) {
  const s = R.neu(arten.map(() => 'bot'), runden); let n = 0;
  while (s.phase !== 'ende') {
    if (++n > 5000) throw new Error('Endlos');
    const vor = s.sp.reduce((a, p) => a + p.geld, 0), ph = s.phase, wer = s.wer, w = STUR[arten[wer]](s), ev = R.mach(s, w);
    st.taps++; st[ph + ':' + w.t]++;
    let flow = 0; for (const e of ev) { if (e.e === 'kies') { flow += (e.an >= 0 ? e.n : 0) - (e.von >= 0 ? e.n : 0); st['kies ' + e.grund] += e.n; } if (e.e === 'hammer') { st['hammer ' + e.art + (e.haelt ? ' haelt' : '')]++; st['preis ' + e.art] += e.n / R.FELDER[e.f].preis; } if (e.e === 'not' || e.e === 'blank' || e.e === 'liegt') st[e.e]++; }
    if (vor + flow !== s.sp.reduce((a, p) => a + p.geld, 0)) throw new Error('Kies verschwunden');
    if (s.sp.some((p) => p.geld < 0 || p.zaehne < 0)) throw new Error('Unter null');
  }
  st.frei += R.HAEUSER.filter((i) => s.f[i][0] < 0).length; st.etagen += s.f.reduce((a, f) => a + f[1], 0);
  st.sieger += s.schluss[0].summe; st.letzter += s.schluss.at(-1).summe; st.erster += s.schluss[0].i === s.erster;
  return s.schluss;
}
const leer = () => new Proxy({}, { get: (o, k) => o[k] || 0 }), pz = (a, b) => (100 * a / b).toFixed(0) + '%';
for (const n of [2, 3, 4]) for (const runden of [8, 12]) {
  const st = leer(), sieg = Array(n).fill(0);
  for (let g = 0; g < N; g++) sieg[partie(Array(n).fill('bot'), runden, st)[0].i]++;
  console.log(`\n${n} Haie, ${runden} Runden: Siege ${sieg.map((x) => pz(x, N)).join(' ')}, Startspieler ${pz(st.erster, N)}`);
  console.log(Object.entries(st).filter(([k]) => k !== 'erster').map(([k, v]) => `${k} ${(v / N).toFixed(1)}`).join(' | '));
}
console.log('\nSture Spielweisen: gegen 3 Bots (25% wäre gleich gut) | gegen 1 Bot (50%)');
for (const a of Object.keys(STUR).slice(1)) console.log(a.padEnd(18), ...[[a, 'bot', 'bot', 'bot'], [a, 'bot']].map((x) => pz(Array.from({ length: N }, () => partie(x, 8, leer())).filter((r) => r[0].i === 0).length, N)));
