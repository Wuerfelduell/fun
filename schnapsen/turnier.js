/* Preisschnapsen: acht Leute, drei Runden, ein Preis. Dazu die Speis mit allem Gewonnenen. */
(() => {
  const T = '#2b1145', strich = (d, f = T, w = 3) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const gesicht = (x, y) => `<circle cx="${x - 9}" cy="${y}" r="3.200" fill="${T}"/><circle cx="${x + 9}" cy="${y}" r="3.200" fill="${T}"/>${strich(`M${x - 6} ${y + 7}q6 6 12 0`)}`;
  const PREISE = {
    gansl: { name: 'ein Weihnachtsgansl', bild: `<ellipse cx="50" cy="82" rx="44" ry="9" fill="#cfd8dc"/><path d="M14 66c0-24 18-36 40-36 20 0 34 14 34 32 0 14-14 20-36 20S14 80 14 66z" fill="#c9702c"/><path d="M58 60c10-8 26-6 30 4 2 8-14 14-26 10-8-3-10-9-4-14z" fill="#e08a3e"/><path d="M84 58l12-12" stroke="#fff" stroke-width="8" stroke-linecap="round"/>${gesicht(36, 56)}` },
    geselchtes: { name: 'ein Geselchtes', bild: `<path d="M50 4v16" stroke="#d9b98a" stroke-width="5"/><path d="M50 16c22 4 34 24 32 44S66 94 50 94 20 82 18 60s10-40 32-44z" fill="#a5402f"/><path d="M50 40c14 2 21 12 20 24S60 86 50 86 31 78 30 64s6-22 20-24z" fill="#f2a08c"/>${gesicht(50, 62)}` },
    speck: { name: 'eine Speckseite', bild: `<path d="M50 4v18" stroke="#d9b98a" stroke-width="5"/><path d="M20 22q30-10 60 0l4 60q-34 14-68 0z" fill="#7a3a24"/><path d="M24 34q26-8 52 0l1 10q-27-7-54 0zM23 66q27 8 54 0l1 11q-28 9-56 0z" fill="#ffe9d6"/>${gesicht(50, 53)}` },
    wurst: { name: 'ein Kranz Würstl', bild: `<path d="M50 14a36 36 0 1 0 1 0" fill="none" stroke="#c4523a" stroke-width="19" stroke-linecap="round"/><path d="M50 5v18M13 50h18M69 50h18M50 77v18" stroke="#7d2a1c" stroke-width="4"/>${gesicht(50, 47)}` },
    kaese: { name: 'ein Laib Bergkäse', bild: `<path d="M8 44v28c0 10 20 18 42 18s42-8 42-18V44z" fill="#e0a12e"/><ellipse cx="50" cy="44" rx="42" ry="20" fill="#ffd769"/><path d="M50 44L88 36c-6-8-18-11-30-12z" fill="#fff0b8"/><circle cx="28" cy="43" r="5" fill="#e0a12e"/>${gesicht(44, 68)}` },
    eier: { name: 'ein Korb Eier', bild: `<ellipse cx="32" cy="42" rx="12" ry="15" fill="#fff3dc"/><ellipse cx="68" cy="42" rx="12" ry="15" fill="#f0cfa6"/><ellipse cx="50" cy="38" rx="13" ry="16" fill="#fff"/><path d="M10 48h80l-9 38q-31 10-62 0z" fill="#b5793c"/><path d="M12 56h76" stroke="#8a5426" stroke-width="5"/>${gesicht(50, 68)}` },
    gugelhupf: { name: 'ein Gugelhupf', bild: `<ellipse cx="50" cy="86" rx="44" ry="8" fill="#cfd8dc"/><path d="M12 82c0-34 12-52 28-54h20c16 2 28 20 28 54q-38 8-76 0z" fill="#a8623a"/><path d="M28 50c4-14 8-20 14-22h16c6 2 10 8 14 22-6 8-10-2-15 2s-9 6-14 0-9 6-15-2z" fill="#fff"/><ellipse cx="50" cy="28" rx="9" ry="4" fill="#6b3a1e"/>${gesicht(50, 66)}` },
    baum: { name: 'ein Christbaum', bild: `<path d="M43 78h14v16H43z" fill="#7a4a22"/><path d="M50 6L74 38H62L82 62H68l20 20H12l20-20H18l20-24H26z" fill="#2f8a4a"/><circle cx="34" cy="50" r="4.500" fill="#f5c451"/><circle cx="66" cy="76" r="4.500" fill="#d32f45"/><circle cx="58" cy="33" r="4" fill="#d32f45"/><circle cx="27" cy="75" r="4.500" fill="#f5c451"/>${gesicht(50, 57)}` },
    krapfen: { name: 'ein Trostkrapfen', trost: true, bild: `<ellipse cx="50" cy="58" rx="40" ry="28" fill="#c9782f"/><path d="M10 58q40 12 80 0" fill="none" stroke="#ffe2a8" stroke-width="7"/><path d="M18 44c6-14 18-18 32-18s26 4 32 18q-32-10-64 0z" fill="#fff"/><circle cx="50" cy="30" r="4" fill="#d32f45"/>${gesicht(50, 68)}` },
  };
  const RUNDEN = ['Viertelfinale', 'Halbfinale', 'Finale'];

  /** Der Turnierplan: plan[0] acht Plätze, plan[1] vier, plan[2] zwei, plan[3] der Sieger. */
  function neu(leute, speis, rnd = Math.random) {
    const m = leute.slice();
    for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; }
    const alle = Object.keys(PREISE).filter((k) => !PREISE[k].trost), offen = alle.filter((k) => !speis[k]);
    const l = offen.length ? offen : alle;
    return { plan: [['du', ...m]], preis: l[Math.floor(rnd() * l.length)], raus: false };
  }
  const runde = (t) => t.plan.length - 1;
  const gegner = (t) => { const p = t.plan[runde(t)], i = p.indexOf('du'); return i < 0 || p.length < 2 ? null : p[i ^ 1]; };
  /** Eigenes Ergebnis eintragen, die anderen Tische spielen mit. kraft: id -> Stärke. */
  function weiter(t, gewonnen, kraft, rnd = Math.random) {
    const p = t.plan[runde(t)], n = [];
    for (let i = 0; i < p.length; i += 2) {
      const [a, b] = [p[i], p[i + 1]];
      if (a === 'du' || b === 'du') n.push(gewonnen ? 'du' : a === 'du' ? b : a);
      else n.push(rnd() < kraft[a] / (kraft[a] + kraft[b]) ? a : b);
    }
    if (!gewonnen) t.raus = true;
    t.plan.push(n);
    while (t.raus && t.plan[runde(t)].length > 1) {
      const q = t.plan[runde(t)], m = [];
      for (let i = 0; i < q.length; i += 2) m.push(rnd() < kraft[q[i]] / (kraft[q[i]] + kraft[q[i + 1]]) ? q[i] : q[i + 1]);
      t.plan.push(m);
    }
  }
  const bild = (k) => `<svg class="preis" viewBox="0 0 100 100" aria-hidden="true">${PREISE[k].bild}</svg>`;
  const X = { PREISE, RUNDEN, neu, runde, gegner, weiter, bild };
  if (typeof module !== 'undefined') module.exports = X; else window.Turnier = X;
})();
