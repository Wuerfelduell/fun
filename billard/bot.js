/* Der Bot probiert Stöße in einer Kopie der Welt durch und nimmt den, der auch mit zittriger Hand noch gut ausgeht. */
(function (root) {
  'use strict';
  const K = root.Kugel || require('./physik.js'), Rg = root.Regeln || require('./regeln.js');
  const STUFEN = { leicht: 0.03, mittel: 0.011, schwer: 0.0025 };   // Zittern in Bogenmaß

  function freieBahn(w, x1, y1, x2, y2, ohne) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    return w.balls.every(b => {
      if (!b.da || ohne.includes(b)) return true;
      const t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / l2)); return Math.hypot(b.x - x1 - dx * t, b.y - y1 - dy * t) > 2 * K.R - 0.5;
    });
  }
  /** Gerade Stöße: Kugel z ins Loch p, von (x, y) aus. Größer ist leichter, 0 geht nicht. */
  function guete(w, x, y, z, p) {
    const lx = p[0] - z.x, ly = p[1] - z.y, l = Math.hypot(lx, ly) || 1, gx = z.x - lx / l * 2 * K.R, gy = z.y - ly / l * 2 * K.R;
    const ax = gx - x, ay = gy - y, a = Math.hypot(ax, ay) || 1, c = (ax * lx + ay * ly) / (a * l);
    if (c < 0.15 || !freieBahn(w, x, y, gx, gy, [w.weiss, z]) || !freieBahn(w, z.x, z.y, p[0], p[1], [w.weiss, z])) return null;
    return { wert: c * c / (1 + (a + l) / 260), winkel: Math.atan2(ay, ax), gx, gy, dx: lx / l, dy: ly / l };
  }
  const ziele = (w, rest, i) => w.balls.filter(b => b.da && b.wer === (rest[i] > 0 ? i : Rg.SCHWARZ));
  function lage(w, rest, i) {
    let best = 0;
    for (const z of ziele(w, rest, i)) for (const p of w.naechste || w.loecher) { const g = guete(w, w.weiss.x, w.weiss.y, z, p); if (g && g.wert > best) best = g.wert; }
    return best;
  }

  function probe(welt, rest, i, s) {
    const w = welt.kopie(); w.joker = s.joker || null; w.eigen = i; if (s.pos) { w.weiss.x = s.pos[0]; w.weiss.y = s.pos[1]; w.weiss.da = true; }
    w.spiele(s.winkel, s.kraft, s.seite, s.hoch);
    for (let n = 0; n < 4200 && !w.ruhig; n++) w.step();
    const r = rest.slice(), e = Rg.werte(r, i, w.stoss, s.joker);
    if (e.sieg) return 1000;
    let v = e.eigene * 70 - e.fremde.length * 45 - (e.foul ? 110 : 0) - (e.zurueck.length ? 160 : 0);
    if (e.foul) return v;
    const n = (i + 1) % rest.length;
    return v + (e.nochmal ? lage(w, r, i) * 50 : -lage(w, r, n) * (n === i ? -30 : 30)) + (w.stoss.erste === i ? 4 : 0);
  }

  class Denker {
    constructor(welt, rest, i, stufe, hand, joker) {
      this.welt = welt.kopie(); this.rest = rest.slice(); this.i = i; this.sigma = STUFEN[stufe] || STUFEN.mittel; this.fertig = false; this.best = null; this.joker = [...new Set(joker || [])];
      this.lauf = this.denke(hand);
    }
    /** Rechnet höchstens ms lang weiter, true wenn fertig. */
    arbeite(ms) { const ende = Date.now() + ms; while (!this.fertig && Date.now() < ende) if (this.lauf.next().done) this.fertig = true; return this.fertig; }

    *denke(hand) {
      const { welt: w, rest, i } = this, liste = [], tu = s => { s.wert = probe(w, rest, i, s); liste.push(s); }, starts = [];
      if (hand) {
        for (const z of ziele(w, rest, i)) for (const p of w.loecher) {
          const l = Math.hypot(p[0] - z.x, p[1] - z.y) || 1, x = z.x - (p[0] - z.x) / l * 75, y = z.y - (p[1] - z.y) / l * 75;
          if (w.frei(x, y, w.weiss)) { const g = guete(w, x, y, z, p); if (g) starts.push({ pos: [x, y], wert: g.wert }); }
        }
        starts.sort((a, b) => b.wert - a.wert); starts.length = Math.min(3, starts.length);
        if (!starts.length) starts.push({ pos: w.platz(...w.def.weiss, w.weiss) });
      } else starts.push({ pos: null });
      for (const st of starts) {
        if (st.pos) { w.weiss.x = st.pos[0]; w.weiss.y = st.pos[1]; w.weiss.da = true; }
        const gut = [];
        for (const z of ziele(w, rest, i)) for (const p of w.loecher) { const g = guete(w, w.weiss.x, w.weiss.y, z, p); if (g) gut.push(g); }
        gut.sort((a, b) => b.wert - a.wert);
        for (const g of gut.slice(0, 7)) for (const [kraft, hoch] of [[0.35, 0], [0.55, 0], [0.55, -0.7], [0.75, 0.6]]) { tu({ winkel: g.winkel, kraft, seite: 0, hoch, pos: st.pos }); yield; }
        const N = hand ? 14 : 40, los = Math.random();
        for (let k = 0; k < N; k++) { tu({ winkel: (k + los) / N * 2 * Math.PI, kraft: 0.45 + (k % 3) * 0.2, seite: 0, hoch: 0, pos: st.pos }); yield; }
        for (const z of ziele(w, rest, i).slice(0, 5)) for (const d of [-0.05, 0, 0.05]) { tu({ winkel: Math.atan2(z.y - w.weiss.y, z.x - w.weiss.x) + d, kraft: 0.5, seite: 0, hoch: 0, pos: st.pos }); yield; }
      }
      liste.sort((a, b) => b.wert - a.wert);
      for (const s of liste.slice(0, 5)) for (const d of [-0.02, -0.008, 0.008, 0.02]) { tu({ ...s, winkel: s.winkel + d }); yield; }
      liste.sort((a, b) => b.wert - a.wert);
      for (const s of liste.slice(0, 7)) {
        s.mittel = s.wert;
        for (const d of [-1.2, -0.5, 0.5, 1.2]) { s.mittel += probe(w, rest, i, { ...s, winkel: s.winkel + d * this.sigma, kraft: s.kraft * (1 + d * this.sigma * 2) }); yield; }
        if (!this.best || s.mittel > this.best.mittel) this.best = s;
      }
      // Joker nur, wenn er deutlich mehr bringt als der beste Stoß ohne
      const ohne = this.best.mittel, probieren = [...liste.slice(0, 4)], w0 = this.best.pos || [w.weiss.x, w.weiss.y];
      for (const z of ziele(w, rest, i).slice(0, 4)) for (const kraft of [0.5, 0.8]) probieren.push({ winkel: Math.atan2(z.y - w0[1], z.x - w0[0]), kraft, seite: 0, hoch: 0, pos: this.best.pos });
      for (const joker of this.joker) for (const s0 of probieren) {
        const s = { ...s0, joker }; s.mittel = 0;
        for (const d of [-1.2, -0.5, 0, 0.5, 1.2]) { s.mittel += probe(w, rest, i, { ...s, winkel: s.winkel + d * this.sigma }); yield; }
        if (s.mittel > ohne + 220 && s.mittel > this.best.mittel) this.best = s;
      }
    }
    /** Der gewählte Stoß mit zittriger Hand. */
    stoss() {
      const z = () => Math.random() + Math.random() + Math.random() - 1.5, s = this.best;
      return { ...s, winkel: s.winkel + z() * 2 * this.sigma, kraft: Math.max(0.05, Math.min(1, s.kraft * (1 + z() * this.sigma * 5))) };
    }
  }
  root.Bot = { Denker, probe, STUFEN };
  if (typeof module !== 'undefined') module.exports = root.Bot;
})(typeof window !== 'undefined' ? window : globalThis);
