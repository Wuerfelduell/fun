/* Ein einfaches Computerteam für die Tests: probiert alle Schübe und Wege eines Zugs durch und nimmt den besten. */
(() => {
  const R = typeof module !== 'undefined' ? require('../regeln.js') : window.Regeln, { B, N } = R;
  /** Abstände von p aus. Durch eine Mauer kostet extra, weil man erst schieben muss. */
  function weit(S, p) {
    const D = new Float64Array(N).fill(99), q = [p]; D[p] = 0;
    for (let i = 0; i < q.length; i++) { const a = q[i]; for (let r = 0; r < 4; r++) { const b = R.nach(a, r); if (b < 0) continue; const c = D[a] + (R.offen(S, a, r) >= 0 ? 1 : 3) + (S.platten[b].art === 'loch' ? 3 : 0); if (c < D[b] - 1e-9) { D[b] = c; q.push(b); } } }
    return D;
  }
  function wert(S, mitS) {
    if (S.ende === 'sieg') return 1e6 + S.zeit; if (S.ende) return -1e6; const t = R.torfeld(S), D = weit(S, t), auf = R.hat(S, t, 2) ? 0 : 2; let v = S.zeit * 5;
    for (const d of S.dinge) {
      if (S.geholt.includes(d.id)) { v += d.art === 'souvenir' ? 14 : 40; continue; } const w = d.art === 'souvenir' ? (mitS ? 0.3 : 0) : 1; if (!w) continue; const i = S.fig.findIndex((f) => f.last.includes(d.id));
      if (i >= 0) { v += w * (14 - (D[S.fig[i].p] + auf) * (d.art === 'goetze' ? 1.5 : 1) - 0.25 * ((i - S.dran + S.fig.length) % S.fig.length)); continue; }
      const p = d.p >= 0 ? d.p : S.affe.p, E = weit(S, p), art = S.platten[p].art, hilfe = art === 'loch' ? 'ballon' : art === 'zu' ? 'platt' : null; let best = 99;
      /* Zu Inseln geht es nur über eine Kröte, in zugemauerte Kammern nur unter der Kugel durch */
      const um = hilfe && (art === 'loch' ? S.platten.map((t, q) => q).filter((q) => S.platten[q].art === 'kroete') : S.kugeln.map((k) => k.p)).map((q) => [E[q], weit(S, q)]);
      S.fig.forEach((f, j) => {
        let c = f.z === 'platt' ? Math.abs(f.p % B - p % B) + Math.abs((f.p / B | 0) - (p / B | 0)) : E[f.p];
        if (hilfe && f.z !== hilfe) c = Math.min(c + 6, ...um.map(([e, F]) => e + F[f.p] + 1)); else if (hilfe) c -= 4;
        best = Math.min(best, c + (f.last.length && R.platz(S, f) < 1 ? 6 : 0) + 0.25 * ((j - S.dran + S.fig.length) % S.fig.length));
      });
      v -= w * (D[p] + auf + 1.1 * best + (d.p < 0 ? 4 : 0) + (S.platten[p].art === 'zu' ? 3 : 0));
    }
    return v;
  }
  /** Der beste Zug als Liste von Handgriffen: ['geh', weg], ['schieb', achse, k, d], ['wirf', i], ['angel', id] */
  function zug(S0, opt = {}) {
    let best = null, wo = null; const mitS = opt.souvenir !== false;
    const fertig = (S, z) => { const E = R.klon(S); if (!E.ende) R.ende(E); const v = wert(E, mitS); if (best === null || v > best + 1e-9) { best = v; wo = z; } };
    const tu = (S, h) => { const T = R.klon(S); R[h[0]](T, ...h.slice(1)); return T; };
    const wuerfe = (S, z) => { fertig(S, z); if (S.ende) return; for (const i of R.wurfziele(S)) fertig(tu(S, ['wirf', i]), [...z, ['wirf', i]]); for (const id of R.angelbar(S)) { const T = tu(S, ['angel', id]); fertig(T, [...z, ['angel', id]]); for (const i of R.wurfziele(T)) fertig(tu(T, ['wirf', i]), [...z, ['angel', id], ['wirf', i]]); } };
    const laufen = (S, z, tief) => { wuerfe(S, z); if (S.ende) return; const W = R.wege(S); for (const q in W) { const h = ['geh', W[q]], T = tu(S, h); wuerfe(T, [...z, h]); if (T.schritte && tief && (T.fig[T.dran].last.length !== S.fig[S.dran].last.length || T.geholt.length > S.geholt.length)) laufen(T, [...z, h], tief - 1); } };
    const schieben = (S, z, f) => { if (S.ende || R.schubPreis(S) !== 0) return; for (let a = 0; a < 2; a++) for (let k = 0; k < 6; k++) for (const d of [1, -1]) { const h = ['schieb', a, k, d]; f(tu(S, h), [...z, h]); } };
    laufen(S0, [], 1); schieben(S0, [], (T, z) => laufen(T, z, 1));
    const W = R.wege(S0), n0 = S0.fig[S0.dran].last.length; for (const q in W) { const h = ['geh', W[q]], T = tu(S0, h); schieben(T, [h], T.fig[T.dran].last.length !== n0 ? (U, z) => laufen(U, z, 0) : fertig); }
    return wo;
  }
  const X = { zug, wert }; if (typeof module !== 'undefined') module.exports = X; else window.Team = X;
})();
