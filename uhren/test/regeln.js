/* Bots spielen ganze Partien: node uhren/test/regeln.js [Partien] [Nummer der Besetzung, 0 bis 5] */
const R = require('../regeln.js'), anzahl = Number(process.argv[2] || 12), nur = process.argv[3];
const KOMPS = [0, 5, 5, 6, 6, 7, 7];
function partie(stufen, art, seed) {
  const rnd = R.zufall(seed), n = stufen.length, G = R.werk(art, KOMPS[n], rnd), sp = stufen.map(() => ({ ...R.VORRAT, p: 0 })), z = { zuege: 0, flug: 0, falsch: 0, zug: 0, pinz: 0, ms: 0 };
  let cur = Math.floor(rnd() * n), passt = 0; const start = cur;
  while (R.offen(G).length && z.zug < R.RUNDEN[n] * n && passt < n) {
    const t0 = Date.now(), q = R.botZug(G, cur, sp, stufen[cur], rnd, z.zug ? 0 : 1), s = sp[cur]; z.ms = Math.max(z.ms, Date.now() - t0); z.zug++;
    if (q.ziehen !== undefined) { R.ziehen(G, q.ziehen); s.pinzette--; z.pinz++; passt = 0; }
    else if (!q.zug.length) passt++;
    else {
      passt = 0; const vor = R.kopie(G), punkte = sp.map(a => a.p), alt = { ...s }; let i = 0;
      for (const t of q.zug) {
        if (rnd() > R.HAND[stufen[cur]][i++]) { Object.assign(G, vor); sp.forEach((a, j) => a.p = punkte[j]); s.rad = alt.rad; s.rubin = alt.rubin; z.flug++; break; }
        const e = R.setzen(G, t.id, t.t, cur, t.rubin); if (e.klemmt) throw Error('Bot klemmt'); if (t.t === R.RAD) s.rad--; if (t.rubin) s.rubin--; z.zuege++;
        for (const f of e.fertig) { if (!f.richtig) z.falsch++; for (const j in f.punkte) sp[j].p += f.punkte[j]; }
      }
      if (R.lauf(G).klemmt) throw Error('Werk klemmt');
    }
    cur = (cur + 1) % n;
  }
  return { sp: sp.map(a => a.p), offen: R.offen(G).length, start, ...z };
}
module.exports = { partie };
if (require.main === module) for (const st of [['mittel', 'schwer'], ['leicht', 'mittel'], ['mittel', 'mittel'], ['mittel', 'mittel', 'mittel'], Array(4).fill('mittel'), Array(6).fill('mittel')].filter((_, i) => nur === undefined || i === Number(nur))) {
  const m = { zug: 0, zuege: 0, flug: 0, falsch: 0, offen: 0, pinz: 0, ms: 0 }, siege = st.map(() => 0), sum = st.map(() => 0); let erster = 0;
  for (let i = 0; i < anzahl; i++) { const e = partie(st, Object.keys(R.WERKE)[i % 3], 100 + i); for (const k in m) m[k] = k === 'ms' ? Math.max(m.ms, e.ms) : m[k] + e[k] / anzahl; const b = e.sp.indexOf(Math.max(...e.sp)); siege[b]++; if (b === e.start) erster++; e.sp.forEach((p, j) => sum[j] += p / anzahl); }
  console.log(st.join(','), 'Siege', siege.join('/'), 'Startspieler', erster, 'Punkte', sum.map(x => x.toFixed(1)).join('/'), Object.entries(m).map(([k, v]) => k + ' ' + v.toFixed(1)).join(' '));
}
