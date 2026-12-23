/* Computergegner. Er sucht ein paar Züge voraus und nimmt an, dass alle anderen gegen ihn spielen.
   Statt der Zeit wird die Zahl der geprüften Stellungen begrenzt, damit er auf jedem Handy gleich gut spielt. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln;
  const PUNKT = 1000, SIEG = 100000, WERT = [0, 1, 6, 30, 60];
  const fenster = {};
  /** Alle Vierergruppen eines Bretts, hintereinander in einer Liste. */
  function gruppen(n) {
    if (fenster[n]) return fenster[n];
    const l = [];
    for (const [dz, dx] of [[0, 1], [1, 0], [1, 1], [1, -1]]) for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) {
      const ez = z + 3 * dz, ex = x + 3 * dx;
      if (ez < n && ex >= 0 && ex < n) for (let k = 0; k < 4; k++) l.push((z + k * dz) * n + x + k * dx);
    }
    return (fenster[n] = Int16Array.from(l));
  }
  function bewerten(s, ich) {
    if (s.sieger !== null) return s.sieger === ich ? SIEG : -SIEG;
    const g = gruppen(s.n), f = s.feld; let w = (s.kipper[ich] - 1) * 4 + s.extras[ich].length * 28; // Extras hebt er sich für Wichtiges auf
    for (let i = 0; i < g.length; i += 4) {
      let v = 0, k = 0;
      for (let j = i; j < i + 4; j++) { const a = f[g[j]] & R.SORTE; if (!a) continue; k++; if (a === R.JOKER) continue; if (v && a !== v || a === R.NAGEL) { k = 0; break; } v = a; }
      if (k && v) w += v - 1 === ich ? WERT[k] : -WERT[k];
    }
    for (let i = 0; i < s.plaetze; i++) w += (i === ich ? 1 : -1) * s.punkte[i] * PUNKT * (1 + s.punkte[i] / s.ziel);
    return w;
  }
  const STAERKE = {
    locker: { stellungen: 0, tiefe: 1, patzer: 0.22 },
    zaeh: { stellungen: 11000, tiefe: 5, patzer: 0 },
  };

  /** Bester Zug für den, der dran ist. zufall() liefert Werte von 0 bis 1. */
  function denken(s, staerke = 'zaeh', zufall = Math.random) {
    const { stellungen, tiefe, patzer } = STAERKE[staerke], ich = s.dran;
    const mitte = (z) => (typeof z === 'number' ? Math.abs(z - (s.n - 1) / 2) : z.length > 1 ? 9 + Math.abs(z.slice(1) - (s.n - 1) / 2) : 9);
    let liste = R.zuege(s, true).map((z) => ({ z, w: 0, r: zufall() })).sort((a, b) => mitte(a.z) - mitte(b.z) || a.r - b.r);
    if (zufall() < patzer) { const steine = liste.filter((e) => typeof e.z === 'number'); if (steine.length) return steine[Math.floor(zufall() * steine.length)].z; }
    let rest = stellungen;
    function suche(st, t, a, b) {
      if (t === 0 || st.sieger !== null) { const w = bewerten(st, ich); return w > SIEG / 2 ? w + t : w < -SIEG / 2 ? w - t : w; }
      const max = st.dran === ich; let best = max ? -Infinity : Infinity;
      for (const z of R.zuege(st).sort((p, q) => mitte(p) - mitte(q))) {
        if (rest-- < 0 && t < tiefe) return best === (max ? -Infinity : Infinity) ? bewerten(st, ich) : best;
        const k = R.kopie(st); R.zug(k, z);
        const w = suche(k, t - 1, a, b);
        if (max) { if (w > best) best = w; if (w > a) a = w; } else { if (w < best) best = w; if (w < b) b = w; }
        if (a >= b) break;
      }
      return best;
    }
    for (let t = 1; t <= tiefe; t++) {
      const runde = []; let a = -Infinity;
      for (const e of liste) {
        const k = R.kopie(s); R.zug(k, e.z);
        const w = suche(k, t - 1, a - 3, Infinity) + e.r * 2;
        runde.push({ ...e, w }); if (w > a) a = w;
        if (rest < 0 && t > 1) break;
      }
      if (rest < 0 && t > 1) break; // Diese Tiefe ist unfertig, also gilt die letzte fertige.
      liste = runde.sort((p, q) => q.w - p.w);
      if (liste[0].w > SIEG / 2) break;
    }
    return liste[0].z;
  }
  const B = { STAERKE, denken };
  if (typeof module !== 'undefined') module.exports = B; else window.Bot = B;
})();
