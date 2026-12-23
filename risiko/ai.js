// Computergegner. Bewertet Stellungen, spielt Angriffe gedanklich mit den echten
// Siegchancen durch und nimmt den Zug mit dem besten Erwartungswert.
(function (root) {
  const R = typeof module !== 'undefined' ? require('./engine.js') : root.Regeln;

  // Leicht: greift planlos an und verteilt Truppen fast zufällig. Mittel: plant einen Schritt voraus.
  // Schwer: plant drei Schritte voraus und achtet auf Gegner, die kurz vor dem Sieg stehen.
  const LEVEL = {
    leicht: { depth: 0, noise: 7, min: 2.2, chunks: 3, stop: .5, macht: 2 },
    mittel: { depth: 0, noise: .8, min: .25, chunks: 2, stop: .04 },
    schwer: { depth: 2, noise: 0, min: .05, chunks: 3, stop: 0, w: { ein: 3, weg: .9, angst: 2.1, alle: .55, top: .35 } },
  };

  // Gewichte der Bewertung: Einkommen, Weg zur ganzen Insel, Angst um Grenzfelder, alle Gegner, stärkster Gegner
  const G0 = { ein: 2.3, weg: .9, angst: 1, alle: .55, top: .35 };
  function score(own, arm, me, s) {
    const { N, NB, ISL, MEMBERS, GEBIET } = R, W = (LEVEL[s.players[me].level] || LEVEL.mittel).w || G0;
    const P = s.players.length, cnt = Array(P).fill(0), tr = Array(P).fill(0), bon = Array(P).fill(0);
    let prog = 0, exposed = 0;
    for (let i = 0; i < N; i++) { cnt[own[i]]++; tr[own[i]] += arm[i]; }
    for (let k = 0; k < ISL.length; k++) {
      const m = MEMBERS[k], first = own[m[0]]; let mine = 0, all = true;
      for (const i of m) { if (own[i] === me) mine++; if (own[i] !== first) all = false; }
      if (all) bon[first] += ISL[k].bonus;
      const q = mine / m.length; prog += q * q * ISL[k].bonus * W.weg;
    }
    for (let i = 0; i < N; i++) {
      if (own[i] !== me) continue;
      let max = 0, sum = 0;
      for (const j of NB[i]) if (own[j] !== me) { const a = arm[j]; sum += a - 1; if (a > max) max = a; }
      if (!sum) { exposed += (arm[i] - 1) * .22; continue; }     // Truppen im Hinterland nützen wenig
      const th = max + (sum - max + 1) * .4 + 1.5, p = R.odds(Math.round(th), arm[i]).p;
      const k = GEBIET[i], full = MEMBERS[k].every(x => own[x] === me);
      exposed += p * (.7 + (full ? ISL[k].bonus * 1.5 : 0));
    }
    const pow = p => tr[p] + W.ein * (Math.max(3, Math.floor(cnt[p] / 3)) + bon[p]) + .35 * cnt[p];
    let rest = 0, top = 0, foes = 0;
    for (let p = 0; p < P; p++) if (p !== me && cnt[p]) { const w = pow(p) + s.players[p].cards.length * 1.2 + Math.max(0, cnt[p] - s.goal + 4) * 3 + (cnt[p] >= s.goal ? 25 : 0); rest += w; foes++; if (w > top) top = w; }
    if (!foes) return 1000;
    const near = Math.max(0, Math.min(5, cnt[me] - s.goal + 4)) * 2.5;
    return pow(me) + prog + near - exposed * W.angst - (rest * W.alle + top * W.top);
  }

  function attacks(own, arm, me, s, only) {
    const { N, NB, NAH2 } = R, out = [], sprung = R.kann(s, me, R.FROSCH);
    for (let i = 0; i < N; i++) if (own[i] === me && arm[i] > 1 && (only === undefined || only === i)) for (const j of NB[i]) if (own[j] !== me && arm[i] > arm[j] * .6) out.push([i, j]);
    if (sprung) for (let i = 0; i < N; i++) if (own[i] === me && arm[i] > 2 && (only === undefined || only === i)) for (const j of NAH2[i]) if (own[j] !== me && arm[i] > arm[j] * .9) out.push([i, j]);
    return out;
  }
  // Wert des besten Angriffs; depth: wie viele Folgeangriffe aus dem eroberten Feld mitgedacht werden
  function best(own, arm, me, s, L, won, depth, only) {
    const N = R.N, base = score(own, arm, me, s); let top = { v: 0, a: -1 };
    for (const [i, j] of attacks(own, arm, me, s, only)) {
      const o = R.odds(arm[i], arm[j], s.own[j] === own[j] && R.schale(s, j), R.frisch(s, i, j), R.schwein(s, me)); if (o.p < .3) continue;
      const q = own[j], ai = arm[i], aj = arm[j], left = Math.max(2, Math.round(o.left) - (R.nesselt(s, q) ? 1 : 0));
      own[j] = me; arm[i] = 1; arm[j] = left - 1;
      let gain = score(own, arm, me, s) - base + (won ? 0 : 1.6 + (R.kann(s, me, R.WAL) ? 1 : 0));
      let elim = true; for (let k = 0; k < N; k++) if (own[k] === q) { elim = false; break; }
      if (elim) gain += 3 + s.players[q].cards.length * 2;
      if (depth > 0 && left > 2) { const nx = best(own, arm, me, s, L, true, depth - 1, j); gain += Math.max(0, nx.v); }
      own[j] = q; arm[i] = 1; arm[j] = Math.max(1, Math.round(o.def));
      const loss = score(own, arm, me, s) - base;
      arm[i] = ai; arm[j] = aj;
      const v = o.p * gain + (1 - o.p) * loss + (L.noise ? (Math.random() - .5) * L.noise : 0);
      if (v > top.v || top.a < 0) top = { v, a: i, b: j, p: o.p };
    }
    return top;
  }

  const api = {
    LEVEL, score,
    // Welche Karten eintauschen? Immer, sobald ein Satz da ist.
    cards: s => R.findSet(s.players[s.turn].cards),
    // Nächste Verstärkung: [Feld, Anzahl]
    place(s) {
      const { N, NB } = R, me = s.turn, L = LEVEL[s.players[me].level] || LEVEL.mittel, n = Math.min(s.pool, Math.max(1, Math.ceil(s.pool / L.chunks)));
      let top = null;
      for (let i = 0; i < N; i++) {
        if (s.own[i] !== me || !NB[i].some(j => s.own[j] !== me)) continue;
        s.arm[i] += s.pool;
        const v0 = score(s.own, s.arm, me, s), b = best(s.own, s.arm, me, s, L, false, L.depth);
        s.arm[i] -= s.pool;
        const v = v0 + Math.max(0, b.v) + (L.noise ? (Math.random() - .5) * L.noise * 2 : 0);
        if (!top || v > top.v) top = { v, f: i };
      }
      return [top ? top.f : s.own.indexOf(me), n];
    },
    // Nächster Angriff [von, nach] oder null
    attack(s) {
      const N = R.N, me = s.turn, L = LEVEL[s.players[me].level] || LEVEL.mittel;
      // Mit klarer Übermacht zieht jeder Bot durch, sonst ziehen sich lange Partien endlos.
      let mine = 0, rest = 0; for (let i = 0; i < N; i++) if (s.own[i] === me) mine += s.arm[i]; else rest += s.arm[i];
      if (mine > rest * (L.macht || 1.25)) {
        let top = null;
        for (const [i, j] of attacks(s.own, s.arm, me, s)) { const p = R.chance(s, i, j).p, v = p + Math.min(.3, s.arm[i] / 200); if (p > .62 && (!top || v > top.v)) top = { v, m: [i, j] }; }
        if (top) return top.m;
      }
      if (Math.random() < L.stop && s.won) return null;
      const b = best(s.own, s.arm, me, s, L, s.won, L.depth);
      return b.a >= 0 && b.v > L.min ? [b.a, b.b] : null;
    },
    // Nach einem Wurf ohne Entscheidung weiterwürfeln?
    keep: (s, a, b) => R.chance(s, a, b).p > .42,
    // Wie viele Truppen nach einer Eroberung nachziehen?
    follow(s) {
      const me = s.turn, m = s.pending, L = LEVEL[s.players[me].level] || LEVEL.mittel; let top = null;
      for (const n of new Set([0, Math.floor(m.more / 2), m.more])) {
        s.arm[m.from] -= n; s.arm[m.to] += n;
        const v = score(s.own, s.arm, me, s) + Math.max(0, best(s.own, s.arm, me, s, L, true, L.depth).v);
        s.arm[m.from] += n; s.arm[m.to] -= n;
        if (!top || v > top.v) top = { v, n };
      }
      return top.n;
    },
    // Verschieben am Zugende: [von, nach, Anzahl] oder null
    move(s) {
      const N = R.N, me = s.turn, L = LEVEL[s.players[me].level] || LEVEL.mittel; const mit = R.kann(s, me, R.ENTE) ? 1 : 0; let top = { v: score(s.own, s.arm, me, s) + .2 };
      if (L.noise > 3 && !mit) return null;
      for (let i = 0; i < N; i++) if (s.own[i] === me && s.arm[i] > 1) for (const j of R.reach(s, i)) {
        for (const n of new Set([s.arm[i] - 1, Math.floor(s.arm[i] / 2), 1])) {
          s.arm[i] -= n; s.arm[j] += n + mit; const v = score(s.own, s.arm, me, s); s.arm[i] += n; s.arm[j] -= n + mit;
          if (v > top.v) top = { v, m: [i, j, n] };
        }
      }
      return top.m || null;
    },
  };
  if (typeof module !== 'undefined') module.exports = api; else root.Bot = api;
})(this);
