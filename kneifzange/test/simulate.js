// Lässt Bots gegeneinander und gegen sture Spielweisen antreten. 
// Aufruf: node kneifzange/test/simulate.js [Partien] [bots | tour | Name einer Spielweise] [Leute]. PROBEN=30 davor macht die Bots schneller und etwas dümmer.
const R = require('../regeln.js'), B = require('../bot.js'), N = Number(process.argv[2]) || 200;
const beste = (s) => s.kabel.map((k, i) => ({ i, p: k.ab ? 2 : R.gefahr(s, i).p, f: k.f })).sort((a, b) => a.p - b.p || b.f - a.f)[0];
const rosa = (s) => s.kabel.map((k, i) => ({ i, p: k.ab ? 2 : R.gefahr(s, i).p, f: k.f })).filter((x) => x.p < 1).sort((a, b) => b.f - a.f || a.p - b.p)[0] || beste(s);
const stur = (halt, wahl = beste) => (s) => (R.darf.kneifen(s) && halt(s, s.players[s.amZug]) ? { tu: 'kneifen' } : { tu: 'schneiden', i: wahl(s).i });
const ARTEN = {
  bot: B.zug,
  nie: stur(() => false),
  nieRosa: stur(() => false, rosa),
  sofort: stur((s, p) => p.beute > 0),
  ab6: stur((s, p) => p.beute >= 6 * s.mal),
  ab12: stur((s, p) => p.beute >= 12 * s.mal),
  ab25Prozent: stur((s) => beste(s).p > 0.25),
  zufall: (s) => (R.darf.kneifen(s) && Math.random() < 0.25 ? { tu: 'kneifen' } : { tu: 'schneiden', i: R.misch(s.kabel.map((k, i) => (k.ab ? -1 : i)).filter((i) => i >= 0))[0] }),
};
function partie(arten, runden, st) {
  const s = R.neu(arten.map(() => 'bot'), runden);
  while (s.phase !== 'ende') {
    R.naechsteBombe(s);
    while (s.phase === 'zug') {
      const wer = s.amZug, z = ARTEN[arten[wer]](s); st.zuege++; st[z.tu] = (st[z.tu] || 0) + 1;
      if (z.tu === 'schneiden') { const e = R.schneiden(s, z.i); st.schnitte++; st['f' + s.kabel[z.i].f] = (st['f' + s.kabel[z.i].f] || 0) + 1; if (e.scharf) st.bumm++; } else R[z.tu](s, z.i);
      if (s.offen !== null) { R.wette(s, B.wette(s)); st.wetten = (st.wetten || 0) + 1; }
      if (s.players.some((p) => p.geld < 0 || p.beute < 0)) throw new Error('Münzen unter null');
    }
    st.treffer = (st.treffer || 0) + s.wetten.filter((w) => w.ok).length;
    st.bomben++; st[s.ausgang.art] = (st[s.ausgang.art] || 0) + 1;
    s.players.forEach((p) => { st.plus += p.plus; });
  }
  st.geld += Math.max(...s.players.map((p) => p.geld));
  return s;
}
const leer = () => ({ zuege: 0, schnitte: 0, bumm: 0, bomben: 0, geld: 0, plus: 0 }), pz = (a, b) => `${Math.round((100 * a) / b)}%`;
const nur = process.argv[3];
if (!nur || nur === 'bots') for (const n of process.argv[4] ? [Number(process.argv[4])] : [2, 3, 4, 5, 6]) {
  const st = leer(), sieg = Array(n).fill(0), mut = []; const vorn = Array(n).fill(0);
  for (let g = 0; g < N; g++) { const s = partie(Array(n).fill('bot'), n > 4 ? 3 : 5, st); for (const i of R.sieger(s)) { sieg[i]++; mut.push(s.players[i].nerv); vorn[(i - s.erster + n) % n]++; } }
  console.log(`${n} Bots: Siege ${sieg.map((x) => pz(x, N)).join(' ')} | nach Startplatz ${vorn.map((x) => pz(x, N)).join(' ')} | je Bombe ${(st.zuege / st.bomben).toFixed(1)} Züge, ${(st.schnitte / st.bomben).toFixed(1)} Schnitte, ${(st.bumm / st.bomben).toFixed(2)} Explosionen, ${((st.kneifen || 0) / st.bomben).toFixed(2)} Kneifer | Weiß/Türkis/Rosa ${st.f0}/${st.f1}/${st.f2} | Topf: Letzter ${pz(st.letzter, st.bomben)}, entschärft ${pz(st.entschaerft || 0, st.bomben)}, keiner ${pz(st.keiner, st.bomben)} | gespickt ${st.spicken}, geschubst ${st.schubsen}, verdoppelt ${st.doppelt}, Wetten ${st.wetten || 0}, richtig ${pz(st.treffer, st.wetten || 1)} | Nerven der Sieger ${(mut.reduce((a, b) => a + b, 0) / mut.length).toFixed(2)} | Siegergeld ${(st.geld / N).toFixed(0)}`);
}
// Tour: hört auf, sobald das Ziel erreicht ist und das beste Kabel gefährlicher ist als die Schwelle.
if (!nur || nur === 'tour') for (const n of [1, 2, 4]) for (const mut of [0, 0.15, 0.25]) {
  const l = [];
  for (let g = 0; g < N * 10; g++) {
    const s = R.neueTour(Array(n).fill('mensch'));
    while (s.phase !== 'ende' && s.nr < 200) {
      R.naechsteBombe(s);
      while (s.phase === 'zug') {
        const c = s.kabel.map((k, i) => ({ i, k })).filter((x) => !x.k.ab).map(({ i, k }) => { const p = R.gefahr(s, i).p; return { i, p, w: (1 - p) * (s.tour.beute + R.wert(s, k.f) + 8) }; }).sort((a, b) => b.w - a.w)[0];
        if (R.darf.kneifen(s) && c.p > mut) R.kneifen(s); else if (c.p > 0.2 && R.darf.spicken(s) && !s.kabel[c.i].mark) R.spicken(s, c.i); else R.schneiden(s, c.i);
      }
    }
    l.push(s.tour.geschafft);
  }
  l.sort((a, b) => a - b); console.log(`Tour zu ${n}, Mut ${mut}: geschafft im Mittel ${(l.reduce((a, b) => a + b, 0) / l.length).toFixed(1)}, Mitte ${l[l.length >> 1]}, bestes Zehntel ab ${l[Math.floor(l.length * 0.9)]}`);
}
for (const art of Object.keys(ARTEN).slice(1).filter((a) => !nur || a === nur)) {
  const teil = (l) => { let w = 0; for (let g = 0; g < N; g++) { const t = R.sieger(partie(l, 5, leer())); if (t.includes(0)) w += 1 / t.length; } return pz(w, N); };
  console.log(art.padEnd(12), 'gegen 3 Bots (25% wäre gleich gut):', teil([art, 'bot', 'bot', 'bot']), '| gegen 1 Bot (50%):', teil([art, 'bot']));
}
