/* Steinreich: alle Bilder als SVG. Eine Platte ist 60 × 60, Figuren stehen mit den Füßen auf (0, 0). */
(() => {
  const T = '#2b1145', P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, L = (d, s, w = 3, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`, C = (x, y, r, f, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${m}/>`, E = (x, y, a, b, f, m = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`, Q = (x, y, w, h, r, f, m = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${m}/>`;
  const auge = (x, y, r = 3.4, dx = 0.6, dy = 0.4) => C(x, y, r, '#fff') + C(x + dx, y + dy, r * 0.55, T);
  const bild = (s, vb, x = '') => `<svg viewBox="${vb}" aria-hidden="true" ${x}>${s}</svg>`;

  /* ---------- Platten ---------- */
  const STEIN = '#b8683f', HELL = '#d58a58', DUNKEL = '#8e4a2c', WEG = '#ffe9bd', RAND = '#e6bf85';
  const ECKE = [ /* eingemeißelte Zeichen in den Mauerecken */
    (x, y) => L(`M${x - 4} ${y + 3}h8v-6h-6v3h3`, DUNKEL, 1.6), (x, y) => C(x, y, 3.6, 'none', `stroke="${DUNKEL}" stroke-width="1.600"`) + C(x, y, 1.2, DUNKEL),
    (x, y) => L(`M${x - 4} ${y - 2}l4 4 4-4M${x - 4} ${y + 2}l4 4 4-4`, DUNKEL, 1.6), (x, y) => C(x - 2, y - 1, 1.2, DUNKEL) + C(x + 3, y - 1, 1.2, DUNKEL) + L(`M${x - 3} ${y + 3}h7`, DUNKEL, 1.6)];
  function weg(o, breit) {
    const a = 30 - breit, b = 30 + breit; let s = Q(a, a, breit * 2, breit * 2, 5, 'currentColor'); if (o & 1) s += P(`M${a} 0h${breit * 2}v32h-${breit * 2}z`, 'currentColor'); if (o & 2) s += P(`M28 ${a}h32v${breit * 2}h-32z`, 'currentColor'); if (o & 4) s += P(`M${a} 28h${breit * 2}v32h-${breit * 2}z`, 'currentColor'); if (o & 8) s += P(`M0 ${a}h32v${breit * 2}h-32z`, 'currentColor'); return s;
  }
  function platte(t) {
    let s = Q(1, 1, 58, 58, 6, DUNKEL) + Q(1, 1, 58, 55, 6, STEIN) + Q(3, 2.5, 54, 3, 1.5, HELL); const [i, j] = [[9.5, 11], [50.5, 11], [50.5, 48], [9.5, 48]][t.m % 4]; s += ECKE[(t.id * 7) % 4](i, j);
    if (t.id % 3 === 0) s += P('M1 50q5-4 8 0t7 1q-1 6-6 6h-5q-4 0-4-4z', '#4f9a4a') + C(8, 50, 1.4, '#ffc4dd');
    if (t.id % 5 === 1) s += P('M59 9q-6-1-7 3t-6 1q0-6 5-10h4q4 0 4 4z', '#4f9a4a');
    s += `<g style="color:${RAND}">${weg(t.o, 15.5)}</g><g style="color:${WEG}">${weg(t.o, 13.5)}</g>`; if (t.m === 1) s += L('M24 36h5M33 25h4', RAND, 1.8); if (t.m === 2) s += C(24, 25, 1.4, RAND) + C(36, 35, 1.8, RAND);
    if (t.art === 'loch') s += E(30, 31, 14.5, 13, '#c99a5e') + E(30, 32, 12.5, 11, '#3d1c33') + E(30, 35, 9.5, 7.5, '#22102b') + L('M17 30q-4-4-4-7M43 34q3 2 5 6', RAND, 2);
    if (t.art === 'kroete') s += `<g transform="translate(30 38)">${kroete()}</g>`;
    if (t.art === 'gang') s += C(30, 30, 14, '#7a4bb0') + C(30, 30, 11, '#4a2a7a') + L('M30 30q3-4 6 0t-6 7-10-7 10-10', '#c9a4ff', 2.4);
    if (t.art === 'zu') s += Q(13, 13, 34, 34, 4, DUNKEL) + Q(16, 16, 28, 28, 3, '#5a2c3c') + P('M20 16h20l3 28H17z', '#ffe9bd', 'opacity=".25"') + L('M13 24h4M43 24h4M13 36h4M43 36h4M24 13v4M36 13v4M24 43v4M36 43v4', HELL, 1.6);
    if (t.voll) s += C(30, 31, 12, '#a9a0b5') + L('M22 28q4-6 9-6', '#cfc8d8', 2.5) + C(27, 33, 1.5, T) + C(34, 33, 1.5, T) + L('M27 38h7', T, 1.6);
    if (t.riss) s += L('M12 8l9 11-4 9 12 5 2 12 11 8M21 19l12-6M29 33l14-5', T, 2.2, 'opacity=".75"');
    return s;
  }
  const kroete = () => E(0, 1, 13, 8, '#4a8f2f') + E(0, 3, 9, 5.5, '#b9d86a') + C(-6, -6, 4.6, '#4a8f2f') + C(6, -6, 4.6, '#4a8f2f') + C(-6, -6.5, 3, '#fff') + C(6, -6.5, 3, '#fff') + Q(-8.5, -7, 5, 1.8, 0.9, T) + Q(3.500, -7, 5, 1.8, 0.9, T) + L('M-7-1q7 3 14 0', T, 1.8) + C(-10, 1, 1.4, '#2f6a1e') + C(10, 0, 1.4, '#2f6a1e');

  /* ---------- Reisegruppe ---------- */
  const HAUT = ['#f4a987', '#e8b48a', '#f2c6a2', '#ef8d78', '#c98a5f', '#8f5a3c'];
  const KOPF = [
    /* Renate: Strohhut, Sonnenbrand */ () => P('M-15-36q15-6 30 0-2 4-15 4t-15-4z', '#e9c25a') + P('M-9-37q0-11 9-11t9 11q-9 4-18 0z', '#f4d679') + P('M-9-39q9 3 18 0v3q-9 3-18 0z', '#d5486a'),
    /* Horst: Anglerhut, Schnauzer */ () => P('M-9-37q1-9 9-9t9 9z', '#7e8f6a') + P('M-12-34q2-5 12-5t12 5q-12-2-24 0z', '#96a87f') + P('M-6-24q3-4 6-1 3-3 6 1-3 3-6 1-3 2-6-1z', '#7a5a42'),
    /* Gerti: Locken, Sonnenbrille */ () => [[-9, -33], [-7, -39], [0, -42], [7, -39], [9, -33]].map(([x, y]) => C(x, y, 5, '#e9e4f2')).join('') + Q(-9, -33.5, 8, 5.5, 2, T) + Q(1, -33.5, 8, 5.5, 2, T) + L('M-2-32h4', T, 1.6) + Q(-9, -38, 18, 2.6, 1, '#ff7a4d'),
    /* Günter: Glatze, Handtuch */ () => L('M-4-42q2-3 5-1M-1-42q3-2 5 1', '#8a5a40', 1.4) + P('M-9-20l5-1 2 16h-6z', '#fff') + L('M-7.500-15l5-.6M-7-11l5-.6', '#2b8fd6', 1.6),
    /* Uschi: Turmfrisur, Handtasche */ () => P('M-10-32q-4-22 10-22t10 22q-3-6-10-6t-10 6z', '#a8412e') + L('M-6-44q6-4 12 0M-7-39q7-4 14 0', '#7e2c20', 1.5) + L('M9-18q6-6 9 2', '#5a2a6a', 2) + Q(8, -16, 15, 13, 3, '#8a3fa8') + Q(13, -14, 5, 3, 1, '#ffd84d'),
    /* Kevin: Kappe verkehrt, Selfiestick */ () => P('M-10-35q0-10 10-10t10 10z', '#3a3f56') + P('M-10-35h-6q0-4 7-4z', '#3a3f56') + L('M10-16L21-37', '#8f9ab0', 2) + Q(15, -47, 11, 13, 2, T) + Q(16.5, -45, 8, 9, 1, '#9fe3ff'),
  ];
  /** zustand: null, 'platt', 'ballon' oder 'traurig' */
  function figur(id, farbe, zustand) {
    const h = HAUT[id], beine = L('M-4-6v5M4-6v5', h, 4) + L('M-4-1h-2M4-1h2', T, 3.4) + L('M-4-4v0M4-4v0', '#fff', 4.4), mund = zustand === 'traurig' ? L('M-3-23q3-3 6 0', T, 1.6) : id === 1 ? '' : L('M-3.500-25q3.500 4 7 0', T, 1.7), augen = id === 2 ? '' : auge(-4, -30.5) + auge(4, -30.5);
    const kopf = C(0, -30, 10, h) + (id === 0 || id === 3 ? E(-6.5, -26, 2.4, 1.8, '#e2574a') + E(6.500, -26, 2.4, 1.8, '#e2574a') : '');
    if (zustand === 'ballon') return `<g class="schweb">${L('M-9-3v3M9-3v3', T, 4)}${C(0, -18, 18, farbe)}${E(-7, -26, 4, 6, '#fff', 'opacity=".45" transform="rotate(35 -7 -26)"')}${L('M-17-20l-6-3M17-20l6-3', h, 4)}<g transform="translate(0 -10) scale(.8)">${kopf}${augen}${E(-6, -24, 4, 3.4, h)}${E(6, -24, 4, 3.4, h)}${C(0, -23.5, 1.7, T)}${KOPF[id]()}</g></g>`;
    const ganz = beine + P('M-8-20q8-5 16 0l1.500 14q-9.500 4-19 0z', farbe) + L('M-8-17l-4 7', farbe, 4.4) + (id === 5 ? L('M8-17l2 1', farbe, 4.4) : L('M8-17l4 7', farbe, 4.4)) + kopf + (zustand === 'platt' ? L('M-6-32l4 4M-2-32l-4 4M2-32l4 4M6-32l-4 4', T, 1.8) + L('M-4-24q2-2 4 0t4 0', T, 1.7) : augen + mund) + KOPF[id]();
    return zustand === 'platt' ? `<g transform="translate(0 2) scale(1.35 .36)">${ganz}</g>` : ganz;
  }
  /** Nur der Kopf, für Leiste und Knöpfe */
  const kopf = (id, farbe, z) => bild(figur(id, farbe, z), z === 'platt' ? '-22 -26 44 40' : id === 4 ? '-19 -56 38 40' : z === 'ballon' ? '-24 -54 48 58' : '-18 -51 36 37');

  /* ---------- Kugel, Affe, Götze am Eingang ---------- */
  const kugel = () => C(0, 0, 20, '#6f6780') + C(-2, -2, 17.5, '#8f869f') + E(-8, -10, 5, 3.4, '#b9b1c6', 'transform="rotate(-35 -8 -10)"') + L('M12-9l-4 4 3 4M-14 7l5 1 2 5', '#5c546e', 1.8) + L('M-10-6l7 3M10-6l-7 3', T, 2.8) + auge(-5, 0, 3.6, 0, 0.6) + auge(5, 0, 3.6, 0, 0.6) + L('M-6 10q6-5 12 0', T, 2.4);
  const affe = (last, ruh) => L('M8-6q12 2 10-10t4-6', '#7a4a2c', 3.4) + E(0, -8, 9, 9, '#8a5533') + E(0, -6, 5.5, 6, '#e8bf93') + L('M-6-1h-3M6-1h3', '#7a4a2c', 4) + (last ? L('M-7-11l-3-12M7-11l3-12', '#8a5533', 4) : L('M-7-11l-5 7M7-11l5 7', '#8a5533', 4)) + C(-9, -23, 4, '#8a5533') + C(9, -23, 4, '#8a5533') + C(-9, -23, 2, '#e8bf93') + C(9, -23, 2, '#e8bf93') + C(0, -23, 9, '#8a5533') + E(0, -20.5, 7.5, 6, '#e8bf93') + (ruh ? L('M-6-25l4 1M6-25l-4 1M-3-17h6', T, 1.8) : auge(-3.4, -24.5, 2.8) + auge(3.4, -24.5, 2.8) + L('M-4-19q4 5 8 0', T, 1.8));
  const maul = (voll) => P('M-34 30V8q0-14 12-14h44q12 0 12 14v22z', '#6d8a6a') + P('M-34 30V8q0-14 12-14h6v36z', '#84a37f') + Q(-30, -10, 60, 7, 3, '#4f6b52') + C(-15, 5, 5, '#ffe14d') + C(15, 5, 5, '#ffe14d') + C(-15, 6, 2.3, T) + C(15, 6, 2.3, T) + L('M-22-1l12 3M22-1l-12 3', '#3c5340', 3) + P('M-13 30V20q0-7 13-7t13 7v10z', '#2c1836') + (voll ? `<g transform="translate(0 27) scale(.5)">${kugel()}</g>` : '');
  const bus = () => Q(-46, -4, 92, 30, 7, '#ffcf33') + Q(-46, 12, 92, 5, 0, '#e2574a') + [-40, -20, 14, 31].map((x) => Q(x, 0, 14, 10, 2, '#bfeaf5')).join('') + Q(-4, -1, 14, 25, 2, '#7a4a1c') + C(-28, 27, 6.5, T) + C(28, 27, 6.5, T) + C(-28, 27, 2.6, '#cfc8d8') + C(28, 27, 2.6, '#cfc8d8') + C(38, 6, 3.6, '#e8b48a') + P('M34 4q4-5 8 0z', '#2f4a8a');

  /* ---------- Schätze und Mitbringsel, rund 24 groß um (0, 0) ---------- */
  const G = '#ffc51f', O = '#d98a06', gl = (x, y) => P(`M${x} ${y - 3.5}l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z`, '#fff');
  const SCHATZ = [
    () => P('M-11 8l-1-14 6 6 6-9 6 9 6-6-1 14z', G) + Q(-11, 6, 22, 4, 1.5, O) + C(0, 1, 2.4, '#e2304e') + C(-7, 3, 1.6, '#2b8fd6') + C(7, 3, 1.6, '#2b8fd6'),
    () => P('M-8-10H8q0 11-6 13v3h4v4H-6V6h4V3q-6-2-6-13z', G) + L('M-8-7q-5 0-3 5t5 3M8-7q5 0 3 5T6 1', O, 2) + C(0, -4, 2.6, '#12a06a'),
    () => C(0, 3, 8, 'none', `stroke="${G}" stroke-width="4"`) + P('M-7-7l3-4h8l3 4-7 6z', '#ff4f8b') + P('M-7-7h14l-7 6z', '#c92a63'),
    () => P('M-10-9q10-4 20 0 1 15-10 20-11-5-10-20z', G) + E(-4, -2, 2.6, 2, T) + E(4, -2, 2.6, 2, T) + P('M-4 4h8q-1 4-4 4t-4-4z', T) + L('M0-8v7', O, 2) + L('M-10-4h-2M12-4h-2', O, 2),
    () => P('M-11-3l5-7H6l5 7L0 11z', '#3fd0e8') + P('M-11-3h22L0 11z', '#1f9fc4') + P('M-5-3l5-7 5 7-5 14z', '#a9f0fa'),
    () => E(0, 1, 8, 10, '#1fae8a') + L('M0-5v15', '#0b6b54', 2) + P('M-7-4q0-7 7-7t7 7z', '#0b6b54') + L('M-8 0h-3M8 0h3M-7 6l-3 2M7 6l3 2', G, 2) + C(-3, -7, 1.4, G) + C(3, -7, 1.4, G),
    () => P('M-9-10h9V1l10 1q3 7-4 7H-9z', G) + Q(-10, -11, 11, 4, 1.5, O) + L('M2 5h6', O, 2) + C(-4, 2, 2, '#e2304e'),
    () => P('M9-10q3 14-8 18-8 2-9-3 11 0 14-15z', G) + L('M8-11v-1M-8 5l-1 0', O, 3) + L('M6-6q0 9-9 12', O, 1.6),
  ];
  const goetze = (g = G, o = O) => P('M-13 10V-1q0-4 4-4H5l1-5q6-4 9 0l3 2v3h-5L11 2v8H8V4H-9v6z', g) + P('M7-10q-3 1-2 9l3-1q2-4 1-8z', o) + C(12, -8, 1.3, T) + C(18, -6, 1.4, T) + L('M-12-3q-4-3-3-7', g, 2.6) + Q(-14, 9, 28, 3, 1, o);
  const MITBRINGSEL = {
    schieb: () => Q(-9, 6, 18, 6, 2, '#b0356a') + C(0, -2, 10, '#bfeaf5') + P('M-9 2q9-3 18 0-3 6-9 6T-9 2z', '#fff') + P('M-5 3l5-10 5 10z', '#2f8a4a') + C(-5, -6, 1.2, '#fff') + C(5, -4, 1.2, '#fff') + C(1, -10, 1, '#fff'),
    kugel: () => Q(-11, -8, 22, 17, 3, '#2b8fd6') + P('M-11 5q6-5 11 0t11-1v5q0 1-2 1H-9q-2 0-2-2z', '#ffe08a') + C(5, -3, 3, '#ffe14d') + L('M-6 4v-8M-6-4l-4 2M-6-4l4 2M-6-4l-2-3', '#2f8a4a', 1.8),
    loch: () => Q(-8, -7, 14, 18, 3, '#ffb52e') + L('M7-3q6 0 5 6t-6 4', '#ffb52e', 2.6) + L('M-4-2v9M1-2v9', '#e08c10', 2) + [[-6, -8], [-1, -10], [4, -8]].map(([x, y]) => C(x, y, 4, '#fff')).join(''),
    kroete: () => P('M-11 1h16q7-2 6 3-2 7-11 7t-11-10z', '#ffd21f') + C(4, -4, 6.5, '#ffd21f') + P('M9-5h6l-1 4H9z', '#ff7a1f') + C(5, -6, 1.5, T) + L('M-6 4q4 3 7 0', O, 1.8),
    gang: () => E(0, 5, 13, 5, '#e9c25a') + P('M-8 4q0-12 8-12T8 4q-8 4-16 0z', '#f4d679') + P('M-8 1q8 4 16 0v3q-8 4-16 0z', '#2b8fd6'),
    zu: () => P('M-10 9V-3L0-12l10 9V9z', '#9a5a2e') + L('M-12-2L0-12l12 10', '#5e3318', 3) + C(0, 1, 5, '#fff') + L('M0 1v-3M0 1l2 1', T, 1.4) + Q(-3, -9, 6, 4, 1, '#ffd21f') + L('M-4 9v3M4 9v3', '#5e3318', 1.6),
    affe: () => Q(-7, 8, 14, 4, 2, '#6a57b8') + L('M0 9V3', '#6a57b8', 2.4) + P('M9-11q4 14-9 16-8 0-9-4 13 0 14-12z', '#ffe14d') + L('M-10-9l-2-2M-3-11v-2M-12-2h-3', '#ffb52e', 1.8),
    zwei: () => P('M0 11q-13-9-12-16 2-7 8-6 3 1 4 4 1-3 4-4 6-1 8 6 1 7-12 16z', '#8a4a24') + L('M0 8q-10-7-9-13 2-4 6-3 2 1 3 4 1-3 3-4 4-1 6 3 1 6-9 13z', '#fff', 1.6) + L('M-4 0h8', '#ff7ac8', 2.4),
    riss: () => L('M-5 11V2M4 11V2', '#ffc04a', 3) + E(-1, 1, 7, 4.5, '#ffc04a') + L('M4 0L7-8', '#ffc04a', 4) + E(9, -9, 4.500, 3, '#ffc04a') + C(-3, 0, 1.6, '#b0661a') + C(2, 2, 1.5, '#b0661a') + C(6, -4, 1.3, '#b0661a') + C(10, -10, 1, T) + Q(-10, 10, 20, 3, 1, '#e2304e'),
    goetze: () => goetze('#b0662e', '#7a3f18'),
  };
  /** Ein Ding aus dem Spielstand */
  const ding = (d, tempel) => (d.art === 'goetze' ? goetze() : d.art === 'souvenir' ? C(0, 0, 14, '#ff7ac8') + C(0, 0, 12, '#ffe3f1') + `<g transform="scale(.76)">${(MITBRINGSEL[tempel] || MITBRINGSEL.schieb)()}</g>` : SCHATZ[d.m % 8]() + gl(8, -8));
  const Z = {
    zurueck: L('M15 5l-7 7 7 7', 'currentColor', 3.4), undo: L('M9 5L4 10l5 5M4 10h9q7 0 7 6v2', 'currentColor', 3), stern: P('M12 2l3 7 7 .6-5.400 4.800 1.700 7.200-6.300-4-6.300 4 1.700-7.200L2 9.600 9 9z', 'currentColor'), fuss: P('M3 6h8v5l8 2q3 1 3 6H3z', 'currentColor'), schub: L('M3 12h18M7 7l-5 5 5 5M17 7l5 5-5 5', 'currentColor', 3), menue: L('M5 7h14M5 12h14M5 17h14', 'currentColor', 3),
    hoch: L('M12 19V5M5 12l7-7 7 7', 'currentColor', 3.4), rechts: L('M5 12h14M12 5l7 7-7 7', 'currentColor', 3.4), runter: L('M12 5v14M5 12l7 7 7-7', 'currentColor', 3.4), links: L('M19 12H5M12 5l-7 7 7 7', 'currentColor', 3.4),
    ton: P('M3 9h4l6-5v16l-6-5H3z', 'currentColor') + L('M16 9q2 3 0 6M19 6q4 6 0 12', 'currentColor', 2.4), stumm: P('M3 9h4l6-5v16l-6-5H3z', 'currentColor') + L('M16 9l5 6M21 9l-5 6', 'currentColor', 2.4),
    wurf: L('M3 19Q8 3 19 12', 'currentColor', 3, 'stroke-dasharray="1 5"') + L('M20 5v8h-8', 'currentColor', 3), haken: L('M4 13l5 5L20 6', 'currentColor', 3.6), angel: L('M4 21L15 5', 'currentColor', 2.8) + L('M15 5q6 3 4 9', 'currentColor', 2) + C(19, 16, 2.4, 'currentColor'),
  };
  const zeichen = (k) => bild(Z[k], '0 0 24 24');
  const PLUS = {
    schuhe: () => P('M-10-9h9V0l9 3q3 1 3 6H-10z', '#9a5a2e') + Q(-11, 8, 23, 4, 1, '#5e3318') + L('M-1-5h-4M-1-1h-4', '#ffe14d', 1.8), oel: () => P('M-3-12h6v5l4 4v14H-7V-3l4-4z', '#cddc39') + Q(-6, 0, 12, 7, 1, '#fff') + Q(-3.500, -13, 7, 3, 1, '#2f8a4a'), tasche: () => L('M-13-3q13-6 26 0', T, 3) + P('M-10-3q10-3 20 0l-2 10q-8 4-16 0z', '#ff4f8b') + L('M-6 1h12', '#fff', 1.8),
    polster: () => P('M-10-9q10 3 20 0-3 9 0 18-10-3-20 0 3-9 0-18z', '#6a8fe8') + C(0, 0, 2, '#fff'), trinkgeld: () => C(-4, 3, 7, O) + C(-4, 1, 7, G) + C(5, -3, 7, O) + C(5, -5, 7, G) + L('M7-8q-4-1-4 3t4 3M1-5h4', O, 1.6), kaffee: () => P('M-9-4H6q0 13-7 13T-9-4z', '#fff') + L('M7-2q6 0 3 5t-6 1', '#fff', 2.4) + E(-1.500, -4, 7.500, 2.200, '#6b3a1c') + L('M-4-8q-2-2 0-4M1-8q-2-2 0-4', '#cfc8d8', 1.8),
  };
  window.Bild = { P, L, C, E, Q, bild, platte, kroete, figur, kopf, kugel, affe, maul, bus, ding, SCHATZ, MITBRINGSEL, goetze, PLUS, zeichen, WEG };
})();
