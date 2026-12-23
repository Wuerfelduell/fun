// Lässt Bots gegeneinander und gegen sture Spielweisen spielen. Aufruf: node luegenbaron/test/simulate.js [Partien]
const R = require('../regeln.js'), B = require('../bot.js'), N = Number(process.argv[2]) || 4000;
const rnd = Math.random, z = (n) => Math.floor(rnd() * n);
const STUR = {
  bot: B,
  ehrlich: { gebot: (s, i) => ({ claim: Math.min(s.players[i].gold, Math.max(R.mindest(s, s.players[i]), 1 + z(R.wert(s) * 2))), honest: true }), klagt: B.klagt },
  luegt: { gebot: (s, i) => ({ claim: Math.min(s.players[i].gold, Math.max(R.mindest(s, s.players[i]), 1 + z(R.wert(s) * 2))), honest: false }), klagt: B.klagt },
  meistEhrlich: { gebot: (s, i) => { const g = B.gebot(s, i); return { claim: g.claim, honest: rnd() < 0.85 }; }, klagt: B.klagt },
  meistLuegt: { gebot: (s, i) => { const g = B.gebot(s, i); return { claim: g.claim, honest: rnd() < 0.25 }; }, klagt: B.klagt },
  schwörtImmer: { ...B, schwört: () => true },
  schwörtLügen: { ...B, schwört: (s, i) => !s.bids[i].honest },
  schwörtWahres: { ...B, schwört: (s, i) => s.bids[i].honest },
  schwörtNie: { ...B, schwört: () => false },
  passtImmer: { gebot: () => ({ claim: 0 }), klagt: B.klagt },
  klagtImmer: { gebot: B.gebot, klagt: () => true },
  klagtNie: { gebot: B.gebot, klagt: () => false },
  zufall: { gebot: (s, i) => ({ claim: Math.min(s.players[i].gold, Math.max(R.mindest(s, s.players[i]), z(s.players[i].gold + 1))), honest: rnd() < 0.5 }), klagt: () => rnd() < 0.4 },
};
function partie(arten, rounds, st) {
  const s = R.neu(arten.map((a) => a && 'bot'), rounds), wer = arten.filter(Boolean).map((a) => STUR[a] || B);
  s.players.forEach((p, i) => { const a = arten.filter(Boolean)[i]; if (B.CHARAKTERE[a]) p.art = a; });
  for (;;) {
    for (const i of R.reihum(s)) { const g = wer[i].gebot(s, i); R.biete(s, i, g.claim, g.honest); st.gebote++; if (!g.claim) st.passt++; else { st.summe += g.claim; if (!g.honest) st.lügen++; } }
    R.aufdecken(s);
    while (s.phase === 'licht') {
      const a = R.imLicht(s);
      if ((wer[a].schwört || B.schwört)(s, a)) { R.schwören(s); st.schwur++; }
      const k = s.players.map((_, i) => i).filter((i) => i !== a && wer[i].klagt(s, i));
      st.licht++;
      if (!s.bids[a].honest) st.lichtLüge++;
      if (k.length) { st.klagen++; const e = R.anklagen(s, k[z(k.length)]); if (e.lie) st.treffer++; } else { if (!s.bids[a].honest) st.durch++; R.glauben(s); }
      if (s.players.some((p) => p.gold < 0)) throw new Error('Gold unter null');
    }
    if (s.lot.length) st.liegen++;
    st.runden++;
    if (R.vorbei(s)) break;
    R.runde(s);
  }
  for (const p of s.players) st.gold += p.gold / s.players.length;
  return R.rang(s);
}
const pz = (a, b) => (100 * a / b).toFixed(0) + '%';
for (const [n, rounds] of [[2, 6], [2, 9], [3, 6], [3, 9], [4, 6], [4, 9], [5, 5], [5, 7], [6, 5], [6, 7]]) {
  const st = { gebote: 0, passt: 0, lügen: 0, summe: 0, schwur: 0, licht: 0, lichtLüge: 0, klagen: 0, treffer: 0, durch: 0, liegen: 0, runden: 0, gold: 0 }, sieg = Array(n).fill(0);
  let abstand = 0;
  for (let g = 0; g < N; g++) { const r = partie(Array(n).fill('bot'), rounds, st); sieg[r[0].i]++; abstand += r[0].punkte - r[1].punkte; }
  console.log(`${n} Bots, ${rounds} Runden: Siege ${sieg.map((x) => pz(x, N)).join(' ')} | Ansage im Schnitt ${(st.summe / (st.gebote - st.passt)).toFixed(1)}, passt ${pz(st.passt, st.gebote)}, lügt ${pz(st.lügen, st.gebote - st.passt)} | im Licht gelogen ${pz(st.lichtLüge, st.licht)}, angeklagt ${pz(st.klagen, st.licht)}, davon richtig ${pz(st.treffer, st.klagen)} | bleibt liegen ${pz(st.liegen, st.runden)} | Restgold ${(st.gold / N).toFixed(1)}, Vorsprung ${(abstand / N).toFixed(1)}`);
}
const leer = () => new Proxy({}, { get: (o, k) => o[k] || 0 });
for (const art of Object.keys(STUR).slice(1)) console.log(`${art} gegen 3 Bots (25% wäre gleich gut):`, pz(Array.from({ length: N }, () => partie([art, 'bot', 'bot', 'bot'], 6, leer())).filter((r) => r[0].i === 0).length, N), '| gegen 1 Bot (50%):', pz(Array.from({ length: N }, () => partie([art, 'bot'], 6, leer())).filter((r) => r[0].i === 0).length, N));
{
  const arten = Object.keys(B.CHARAKTERE), sieg = {};
  for (let g = 0; g < N; g++) { const m = arten.slice().sort(() => rnd() - 0.5), r = partie(m, 6, leer()); sieg[m[r[0].i]] = (sieg[m[r[0].i]] || 0) + 1; }
  console.log('Charaktere gegeneinander:', arten.map((a) => `${a} ${pz(sieg[a], N)}`).join(', '));
}
