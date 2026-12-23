/* Bilder: die Möbel aus Quadern, passend zum Stand der Arbeit, dazu Werkstatt und Werkzeugzeichnungen. */
(() => {
  const { moebel, brett } = Holz;
  const q = (x, y, z, w, d, h, f, saat, ex, o = {}) => ({ x, y, z, w, d, h, f, saat, ex, ...o });
  const fest = (l, art) => l.map((b) => ({ art, ...b }));

  /** Möbel fertig gedacht. hat(id): ist die Arbeit getan? ex: wohin ein Teil vor dem Verleimen auseinanderrückt. */
  const MODELL = {
    brett: (hat) => [3, 2, 1, 0].map((i) => q(0, i * 6, 0, hat('form') ? 38 : 42, 6, 3.4, 'x', i + 1, [(i % 2 ? 1 : -1) * (hat('fuegen') ? 0 : 2.2), i * 3.2, 0])),
    hocker: (hat) => [q(0, 26, 0, 4.5, 4.5, 42, 'z', 1, [-5, 6, 0]), q(26, 26, 0, 4.5, 4.5, 42, 'z', 2, [5, 6, 0]), q(4.5, 27, 35, 21.5, 2.4, 6, 'x', 3, [0, 6, 0]), q(1, 4.5, 35, 2.4, 21.5, 6, 'y', 4, [-5, 0, 0]), q(27, 4.5, 35, 2.4, 21.5, 6, 'y', 5, [5, 0, 0]), q(0, 0, 0, 4.5, 4.5, 42, 'z', 6, [-5, -6, 0]), q(26, 0, 0, 4.5, 4.5, 42, 'z', 7, [5, -6, 0]), q(4.5, 1, 35, 21.5, 2.4, 6, 'x', 8, [0, -6, 0]), ...(hat('press') ? [q(-1.5, -1.5, 42, 33.5, 33.5, 2.8, 'x', 9)] : [])],
    regal: (hat) => [q(0, 0, 0, 2, 20, 64, 'z', 1, [-7, 0, 0]), ...[0, 1, 2].map((i) => q(2, 1, 3 + i * 27, 86, 19, 2, 'x', i + 2)), q(88, 0, 0, 2, 20, 64, 'z', 5, [7, 0, 0]), ...(hat('wand') ? [[8, 5, '#c9452c', 17], [13.5, 4, '#2d6fb0', 19], [18, 6, '#f2c230', 15], [24.500, 4, '#3b7d5b', 18], [50, 14, '#e9e4d4', 9]].map(([x, w, c, h]) => ({ ...q(x, 5, 32, w, 11, h), art: c, oel: false })) : [])],
    schranktuer: (hat) => [q(0, 0, 0, 7, 2.4, 100, 'z', 1, [-8, 0, 0]), ...(hat('mass') || hat('*') ? [q(7, 0.8, 8, 36, 1, 84, 'z', 4, [0, 0, 0])] : []), q(7, 0, 0, 36, 2.4, 9, 'x', 2, [0, 0, -9]), q(7, 0, 91, 36, 2.4, 9, 'x', 3, [0, 0, 9]), q(43, 0, 0, 7, 2.4, 100, 'z', 5, [8, 0, 0]), ...(hat('einst') ? [{ ...q(45, -2, 48, 3, 2, 3), art: '#b9a14a', oel: false }] : [])],
    kommode: (hat) => {
      const l = [];
      if (hat('passen')) { l.push(q(-4, 6, -28, 84, 44, 4, 'x', 11), q(-4, 48, -24, 84, 2, 44, 'x', 12), q(-4, 6, -24, 3, 42, 44, 'z', 13), q(-1, 6.5, -24, 78, 1.5, 24, 'x', 14), q(77, 6, -24, 3, 42, 44, 'z', 15), q(-5, 5, 20, 86, 45, 3, 'x', 16)); return [...l.slice(0, 4), ...lade(-14), l[4], l[5]]; }
      return lade(0);
      function lade(y) { return [q(0, 40 + y, 0, 76, 1.6, 16, 'x', 3, [0, 10, 0], { art: 'fichte' }), q(0, 1.8 + y, 0, 1.6, 38, 16, 'y', 4, [-9, 0, 0], { art: 'eiche' }), q(1.6, 1.8 + y, 1, 72.8, 38, 0.8, 'y', 5, [0, 0, 0], { art: 'fichte' }), q(74.4, 1.8 + y, 0, 1.6, 38, 16, 'y', 6, [9, 0, 0], { art: 'eiche' }), q(0, y, 0, 76, 1.8, 17, 'x', 7, [0, -12, 0]), ...(hat('press') ? [{ ...q(16, y - 1.6, 7, 7, 1.5, 3), art: '#b9a14a', oel: false }, { ...q(53, y - 1.6, 7, 7, 1.5, 3), art: '#b9a14a', oel: false }] : [])]; }
    },
    tisch: (hat) => { const bein = (x, y, s, e) => q(x, y, 0, 8, 8, 70, 'z', s, e), pl = hat('platte'); return [bein(5, 72, 1, [-8, 8, 0]), bein(147, 72, 2, [8, 8, 0]), q(13, 75, 58, 134, 2.4, 11, 'x', 3, [0, 8, 0]), q(8, 14, 58, 2.4, 58, 11, 'y', 4, [-8, 0, 0]), q(150, 14, 58, 2.4, 58, 11, 'y', 5, [8, 0, 0]), bein(5, 6, 6, [-8, -8, 0]), bein(147, 6, 7, [8, -8, 0]), q(13, 8, 58, 134, 2.4, 11, 'x', 8, [0, -8, 0]), ...(hat('holz') || hat('*') ? [4, 3, 2, 1, 0].map((i) => q(0, i * 17.2, pl ? 70 : 96, 160, 17.2, 3.6, 'x', i + 1, [0, hat('pressp') ? 0 : i * 2.4, 0], { eigen: hat('pressp') })) : [])]; },
    zimmertuer: (hat) => { const w = { art: '#e3ddcc', oel: false }, z = hat('zarge') || hat('*'); return [{ ...q(-34, 0, 0, 34, 12, 128), ...w }, ...(z ? [q(0, -1, 0, 5, 14, 104, 'z', 1), ...(hat('einst') ? [] : [{ ...q(5, 12, 0, 41, 1, 99), art: '#9db7ac', oel: false }]), q(41, -1, 0, 5, 14, 104, 'z', 2), q(0, -1.4, 99, 46, 14, 5, 'x', 3)] : []), { ...q(0, 0, 104, 46, 12, 24), ...w }, { ...q(46, 0, 0, 34, 12, 128), ...w }, ...(hat('einst') ? [q(4, -3, 1, 38, 3, 99, 'z', 4), { ...q(35, -6, 48, 5, 3, 2), art: '#c3ccce', oel: false }] : z ? [q(58, -12, hat('kuerzen') ? 2 : 0, 38, 3, hat('kuerzen') ? 98 : 101, 'z', 4)] : [])]; },
    fenster: (hat) => [q(0, 0, 0, 8, 6, 78, 'z', 1, [-9, 0, 0]), ...(hat('glas') ? [{ ...q(8, 2, 8, 46, 1.5, 62), art: '#a9d8e2', klar: 0.62, oel: false }] : []), q(8, 0, 0, 46, 6, 8, 'x', 2, [0, 0, -10]), q(8, 0, 70, 46, 6, 8, 'x', 3, [0, 0, 10]), q(54, 0, 0, 8, 6, 78, 'z', 4, [9, 0, 0]), ...(hat('einst') ? [{ ...q(57, -2.4, 36, 2, 2, 9), art: '#e8ecec', oel: false }] : [])],
    sideboard: (hat) => [...[[8, 34], [138, 34], [8, 3], [138, 3]].slice(0, 2).map(([x, y], i) => q(x, y, -16, 4, 4, 16, 'z', i + 20)), q(0, 38, 0, 150, 1, 52, 'x', 9, [0, 14, 0], { art: hat('furnier') || hat('*') ? undefined : '#c8b28b' }), q(0, 0, 0, 150, 38, 2.4, 'x', 1, [0, 0, -8]), q(0, 0, 2.4, 2.4, 38, 48, 'z', 2, [-10, 0, 0]), q(147.6, 0, 2.4, 2.4, 38, 48, 'z', 3, [10, 0, 0]), q(8, 3, -16, 4, 4, 16, 'z', 22, [0, 0, -8]), q(138, 3, -16, 4, 4, 16, 'z', 23, [0, 0, -8]), q(0, 0, 50.400, 150, 38, 2.4, 'x', 4, [0, 0, 10]), ...(hat('furnier') || hat('*') ? [0, 1, 2, 3].map((i) => q(3 + i * 36.2, -2, 3, 36, 2, 46.5, 'z', 11, [0, -26, 0])) : [])],
    kueche: (hat) => { const d = '#e7e4d8', l = []; if (hat('waage') || hat('*')) for (let i = 0; i < 3; i++) l.push({ ...q(i * 60, 0, 10, 59, 56, 72), art: d, oel: false }, { ...q(i * 60 + 2, 6, 0, 56, 48, 10), art: '#4b5652', oel: false }); else for (let i = 0; i < 3; i++) l.push({ ...q(i * 60, 0, 10 + [3, 0, 4][i], 59, 56, 72), art: d, oel: false }); if (hat('schnitt') || hat('*')) for (let i = 0; i < 3; i++) if (hat('einst')) l.push(q(i * 60 + 0.8, -2, 11, 57.500, 2, 70, 'z', i + 1), { ...q(i * 60 + 18, -4, 74, 22, 2, 1.6), art: '#7d898c', oel: false }); else l.push(q(192 + i * 5, -8 - i * 7, 0, 40, 2, 62, 'z', i + 1)); if (hat('waage') || hat('*')) { l.push({ ...q(-1, -3, 82, 181, 61, 4), art: '#59625f', oel: false }); if (hat('ausschnitt')) l.push({ ...q(66, 12, 86, 48, 36, 0.4), art: hat('becken') ? '#c3ccce' : '#1b2321', oel: false }); if (hat('becken')) l.push({ ...q(88, 46, 86, 3, 3, 26), art: '#aab4b7', oel: false }, { ...q(88, 28, 110, 3, 18, 2.4), art: '#aab4b7', oel: false }); } return l; },
    treppe: () => { const n = 10, l = [q(-4, 62, -6, n * 20 + 8, 4, 26, 'x', 1, [0, 14, 0], { steig: n * 14 })]; for (let i = n - 1; i >= 0; i--) l.push(q(i * 20 + 1, 4, i * 14 + 11, 25, 58, 3.6, 'y', i % 6 + 1)); l.push(q(-4, 0, -14, n * 20 + 8, 4, 26, 'x', 4, [0, -14, 0], { steig: n * 14, klar: 0.5 })); return l; },
  };
  const LEIMT = { zimmertuer: null, kueche: null };

  /** Stand eines Auftrags: { l, e } */
  function modell(S, alles) {
    const hat = (id) => !!alles || !!S.a[id], M = MODELL[S.typ], roh = !alles && !hat('holz') && !hat('schnitt') && S.typ !== 'zimmertuer' && S.typ !== 'kueche';
    let l = fest(M(hat), S.holz);
    if (roh) l = l.map((b) => ({ ...b, geist: true }));
    const e = alles || S.typ in LEIMT || hat('press') ? 0 : roh ? 0 : 1, oel = hat('oel') || hat('lack') || hat('lasur') ? 1 : 0;
    return { l, e, oel };
  }
  /** Zeichnet ein Möbel in ein Feld. e überschreibt den Zug auseinander, für die Bewegung beim Zusammenbauen. */
  function moebelbild(c, S, o) {
    const m = modell(S, o.alles), e = o.e === undefined ? m.e : o.e;
    // Eine schon verleimte Tischplatte bleibt beisammen, auch wenn das Gestell noch offen ist
    const l = m.l.map((b) => (b.eigen ? { ...b, ex: null } : b));
    moebel(c, l, { ...o, e, eMax: o.alles ? 0 : 1, oel: m.oel });
    return m;
  }

  // ---------- Werkstatt ----------
  let grund = null;
  function werkstatt(w, h) {
    if (grund && grund.width === w && grund.height === h) return grund;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), s = h / 300;
    c.fillStyle = '#6f9384'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 46 * s) { c.fillStyle = 'rgba(20,50,40,.16)'; c.fillRect(x, 0, 2 * s, h); }
    // Fenster und Licht
    const fx = w * 0.62, fb = 104 * s; c.fillStyle = '#f7e9bd'; c.fillRect(fx, 22 * s, fb, 92 * s); c.fillStyle = '#e8c98a'; c.fillRect(fx, 78 * s, fb, 36 * s); c.fillStyle = '#7fa06b'; c.beginPath(); c.moveTo(fx, 88 * s); c.quadraticCurveTo(fx + fb * 0.4, 66 * s, fx + fb, 92 * s); c.lineTo(fx + fb, 114 * s); c.lineTo(fx, 114 * s); c.fill();
    c.strokeStyle = '#38564c'; c.lineWidth = 6 * s; c.strokeRect(fx, 22 * s, fb, 92 * s); c.beginPath(); c.moveTo(fx + fb / 2, 22 * s); c.lineTo(fx + fb / 2, 114 * s); c.moveTo(fx, 62 * s); c.lineTo(fx + fb, 62 * s); c.lineWidth = 4 * s; c.stroke();
    c.save(); c.globalAlpha = 0.17; c.fillStyle = '#ffeeb4'; c.beginPath(); c.moveTo(fx, 22 * s); c.lineTo(fx + fb, 22 * s); c.lineTo(fx - 60 * s, h); c.lineTo(fx - 300 * s, h); c.fill(); c.restore();
    // Bretterregal
    [[34, 'kiefer'], [46, 'nuss'], [58, 'eiche'], [88, 'buche'], [100, 'ahorn']].forEach(([y, a], i) => brett(c, -10, y * s, w * (0.36 - i % 3 * 0.05), 10 * s, a, i + 1)); c.fillStyle = '#38564c'; [0.08, 0.26].forEach((x) => c.fillRect(w * x, 22 * s, 5 * s, 96 * s)); c.fillRect(0, 69 * s, w * 0.34, 4 * s); c.fillRect(0, 111 * s, w * 0.34, 4 * s);
    // Hobelbank
    brett(c, 0, h - 74 * s, w, 60 * s, 'buche', 4, false, { mass: 0.5 }); c.fillStyle = 'rgba(255,240,200,.16)'; c.fillRect(0, h - 74 * s, w, 3 * s); c.fillStyle = 'rgba(50,26,8,.55)'; c.fillRect(0, h - 16 * s, w, 16 * s);
    for (let x = 30 * s; x < w; x += 58 * s) { c.fillStyle = 'rgba(50,26,8,.65)'; c.fillRect(x, h - 32 * s, 10 * s, 7 * s); }
    for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(Holz.streu(i) * w, h - (22 + Holz.streu(i + 40) * 44) * s, (3 + 4 * Holz.streu(i + 9)) * s, i, i + 4.4); c.strokeStyle = 'rgba(250,226,178,.75)'; c.lineWidth = 1.8 * s; c.stroke(); }
    return (grund = cv);
  }

  // ---------- Werkzeuge an der Wand ----------
  const G = '#c9452c', S = '#c9d2d3', D = '#7d898c', H = '#d9a866', B = '#8a5a30', N = '#17332c', Y = '#f2c230';
  const svg = (d) => `<svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;
  const WERKZEUG = {
    holz: svg(`<path d="M6 44h52v9H6z" fill="${B}"/><path d="M6 32h48v9H6z" fill="${H}"/><path d="M12 20h46v9H12z" fill="#e9c48c"/><path d="M8 9h40v8H8z" fill="${H}"/><path d="M12 36h22M20 24h26M14 13h20" stroke="${B}" stroke-width="1.6"/>`),
    riss: svg(`<path d="M10 8h11v38h33v11H10z" fill="${S}"/><path d="M10 8h11v49H10z" fill="${B}"/><path d="M28 51v-4M35 51v-4M42 51v-4M49 51v-4" stroke="${N}" stroke-width="2"/><path d="M52 6l6 6-22 24-8 3 2-9z" fill="${Y}"/><path d="M28 39l2-9 6 6z" fill="#f3d9ab"/>`),
    saege: svg(`<path d="M22 22l38 10v12l-42 2z" fill="${S}"/><path d="M18 46l42-2-1 3-3-2-2 3-3-3-2 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-2 3z" fill="${D}"/><path d="M6 18c8-5 18-2 19 5l-2 24c-6 5-17 4-19-3zM12 25l-2 16c3 4 7 3 8 0l1-14c0-4-5-5-7-2z" fill="${G}" fill-rule="evenodd"/>`),
    hobel: svg(`<path d="M4 38h56v9H4z" fill="${D}"/><path d="M6 27h52v12H6z" fill="${G}"/><path d="M30 38l10-26 6 2-9 24z" fill="${S}"/><circle cx="16" cy="22" r="7" fill="${B}"/><path d="M46 28c0-10 4-14 9-14l2 14z" fill="${B}"/><path d="M8 52c6-4 12 2 18-1" stroke="#f3dcae" stroke-width="3" fill="none"/>`),
    eisen: svg(`<path d="M17 4h12v24H17z" rx="4" fill="${G}"/><path d="M16 27h14v5H16z" fill="${D}"/><path d="M18 32h10v24l-10 4z" fill="${S}"/><path d="M38 12h18v18H38z" fill="${B}"/><path d="M44 30h6v28h-6z" fill="${H}"/>`),
    bohrer: svg(`<path d="M8 14h32v15H8z" fill="${G}"/><path d="M40 17h9v9h-9z" fill="${D}"/><path d="M49 20h13v3H49z" fill="${S}"/><path d="M12 28h12l3 18H15z" fill="${N}"/><path d="M10 46h22v10H10z" fill="${Y}"/>`),
    fraese: svg(`<path d="M20 6h24v32H20z" fill="${D}"/><path d="M20 12h24v5H20z" fill="${G}"/><circle cx="12" cy="30" r="7" fill="${B}"/><circle cx="52" cy="30" r="7" fill="${B}"/><path d="M10 40h44v6H10z" fill="${S}"/><path d="M28 46h8v13h-8z" fill="${N}"/><path d="M36 48h4v9h-4z" fill="${S}"/>`),
    leim: svg(`<path d="M28 4h8l2 12H26z" fill="${Y}"/><path d="M18 18c0-3 28-3 28 0v38c0 4-28 4-28 0z" fill="#f7f3dc"/><path d="M18 28h28v17H18z" fill="#2d6fb0"/><path d="M25 36h14" stroke="#f7f3dc" stroke-width="4"/>`),
    zwinge: svg(`<path d="M12 6h8v54h-8z" fill="${S}"/><path d="M12 8h32v8H12z" fill="${D}"/><path d="M12 36h32v8H12z" fill="${D}"/><path d="M38 22h5v24h-5z" fill="${S}"/><path d="M33 20h15v4H33z" fill="${N}"/><path d="M35 46h11v15H35z" fill="${G}"/>`),
    papier: svg(`<path d="M8 14h42l6 6v26H8z" fill="${B}"/><path d="M8 40h48v10H8z" fill="#a43a20"/><path d="M12 20h34v12H12z" fill="${H}"/><g fill="#f0c9a0"><circle cx="14" cy="45" r="1"/><circle cx="22" cy="46" r="1"/><circle cx="30" cy="44" r="1"/><circle cx="39" cy="46" r="1"/><circle cx="48" cy="45" r="1"/></g>`),
    pinsel: svg(`<path d="M27 4h10l2 26H25z" fill="${G}"/><path d="M20 30h24v10H20z" fill="${S}"/><path d="M20 40h24l-3 18-5-3-4 5-5-5-4 3z" fill="#eedcb2"/>`),
    schrauber: svg(`<path d="M26 4h12l2 26H24z" fill="${Y}"/><path d="M29 4h2v26h-2z" fill="#c29408"/><path d="M29.500 30h5v24h-5z" fill="${S}"/><path d="M27 54h10l-2 6h-6z" fill="${D}"/>`),
    pruef: svg(`<path d="M4 38h56v12H4z" fill="${G}"/><path d="M22 40h20v8H22z" fill="#c5e86c"/><circle cx="33" cy="44" r="3" fill="#fbffe8"/><path d="M8 8h10v26H8z" fill="${S}"/><path d="M8 8h40v8H8z" fill="${S}"/>`),
    stein: svg(`<path d="M6 40h52v9H6z" fill="#b9643f"/><path d="M6 32h52v8H6z" fill="#e6d8b4"/><path d="M2 49h60v7H2z" fill="${B}"/><path d="M20 31l26-20 6 7-22 13z" fill="${S}"/>`),
  };
  window.Bilder = { MODELL, modell, moebelbild, werkstatt, WERKZEUG };
})();
