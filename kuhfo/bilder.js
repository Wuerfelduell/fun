/* Alle Bilder als SVG-Text. Wesen stehen mit den Füßen auf 0/0 und sind etwa 44 breit, ein Feld ist 60 mal 60. */
(() => {
  const T = '#2b1145', L = (d, c = T, w = 2, m = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
  const P = (d, c, m = '') => `<path d="${d}" fill="${c}" ${m}/>`, K = (x, y, r, c, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${m}/>`, O = (x, y, a, b, c, m = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${m}/>`;
  const Q = (x, y, w, h, c, r = 0, m = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${m}/>`, G = (d, s) => `<g transform="${d}">${s}</g>`;
  const auge = (x, y, r = 4, p = 0.5) => K(x, y, r, '#fff') + K(x, y + r * 0.12, r * p, T);

  /* ---------- Kühe: drei Schwestern ---------- */
  const FELL = [['#fff', '#3b2a55', '#ffb3c1'], ['#c9773a', '#fff1dc', '#ffd0b8'], ['#fbe3b4', '#a8642e', '#ff9fb2']];
  function kuh(w = 0) {
    const [f, k, n] = FELL[w];
    return L('M-19-22q-7 4-4 13', f, 3) + K(-23, -8, 2.8, k) + [-14, -7, 6, 12].map((x) => Q(x - 2.700, -10, 5.4, 10, f, 1.5) + Q(x - 2.700, -3, 5.4, 3, T, 1)).join('') + O(-4, -9.5, 6, 3.5, n) + Q(-20, -30, 36, 21, f, 9)
      + (w === 1 ? P('M-20-20q6-4 12 1t10-2l-3 10h-15q-4-2-4-9z', k) : P('M-16-29q7-3 10 1 1 6-5 7-7 0-5-8zM-1-12q-1-8 6-8t6 5l-3 5z', k))
      + P('M1-39q-8-3-10 2 5 5 11 2zM25-39q8-3 10 2-5 5-11 2z', w === 1 ? f : k) + L('M5-43q-4-3-3-8M21-43q4-3 3-8', '#ffe9a8', 3.6) + P('M2-36Q2-46 13-46T24-36L22-22H4Z', f) + (w === 1 ? P('M10-46h6l1.500 18h-9z', k) : P(w ? 'M15-46q9 0 9 10l-1 4q-8-2-8-14z' : 'M11-46Q2-46 2-36l1 5q8-2 8-15z', k))
      + O(13, -23, 13, 7.5, n) + K(8.5, -24, 1.7, T) + K(17.5, -24, 1.7, T) + L('M9-19.500q4 2.500 8 0', T, 1.6) + auge(8, -34, 3.7) + auge(18, -34, 3.7)
      + (w === 2 ? G('translate(4 -46)', [0, 72, 144, 216, 288].map((a) => G(`rotate(${a})`, O(0, -4, 2.4, 3.2, '#ff6b8b'))).join('') + K(0, 0, 2.2, '#ffd23d')) : '');
  }

  /* ---------- Außerirdische ---------- */
  const fuehler = (x1, x2, y, c, k) => L(`M${x1} ${y}q-4-5-3-10M${x2} ${y}q4-5 3-10`, c, 2.4) + K(x1 - 3, y - 11, 3, k) + K(x2 + 3, y - 11, 3, k);
  const ALIEN = {
    gruen: () => L('M-6-6v5h-5M6-6v5h5', '#6fae1f', 4) + L('M-13-18q-8 2-9 9M13-18q8 2 9 9', '#8fd12f', 4) + P('M-15-14C-15-26-10-32 0-32S15-26 15-14C15-1-15-1-15-14Z', '#a5e23c') + O(0, -11, 8, 6, '#d3f58a') + L('M-7-28l-3-8M7-28l3-8', '#8fd12f', 4) + auge(-10, -40, 8.500, 0.42) + auge(10, -40, 8.500, 0.42) + P('M-6-22h12q-1 7-6 7t-6-7z', T) + Q(-3, -22, 3, 3, '#fff', 0.5),
    huepf: () => L('M0-15l-7-2.500 14-3-14-3.200M-7-3l14-3.500-14-3.500 14-3.500', '#c9bfe0', 3) + O(0, -1.800, 11, 3, '#7a4fd0') + K(0, -33, 15, '#ff6fb0') + O(-4, -40, 7, 3.4, '#ff9ccb', 'transform="rotate(-30 -4 -40)"') + K(0, -35, 8.5, '#fff') + K(0, -34, 3.8, T) + L('M-8-45.500q8-4 16 0', T, 2.4) + P('M-7-24.500q7 3 14 0-1 5.500-7 5.500t-7-5.500z', T) + fuehler(-7, 7, -46, '#ff6fb0', '#ffd23d'),
    lothar: () => L('M-4-8v7h-4M4-8v7h4', '#2c7f86', 4) + P('M-9-8L-7-30H7L9-8Z', '#e8542f') + Q(-9.500, -15, 19, 4, '#ffd23d', 1) + L('M-8-26q-9 4-6 13M8-26q9 4 6 13', '#4fc3c0', 4) + P('M-13-38C-13-53-7-55 0-55S13-53 13-38C13-28-13-28-13-38Z', '#4fc3c0') + Q(-15, -46, 30, 10, T, 5) + Q(-12, -43.500, 24, 5, '#ff3b5c', 2.5) + Q(-9, -42.800, 6, 1.8, '#fff', 0.9) + L('M-4-32.500h8', T, 2) + L('M0-55v-4', '#4fc3c0', 2.4) + K(0, -59.500, 2.6, '#ff3b5c'),
    dick: () => Q(-15, -6, 9, 6, '#6a3fb8', 2) + Q(6, -6, 9, 6, '#6a3fb8', 2) + L('M-22-24q-7 4-5 12M22-24q7 4 5 12', '#8a5be0', 6) + P('M-25-18C-25-38-15-46 0-46S25-38 25-18C25 0-25 0-25-18Z', '#9a6cf0') + Q(-25, -17, 50, 6, '#ffd23d') + Q(-5, -18.500, 10, 9, '#e8542f', 2) + auge(-11, -34, 5) + auge(0, -37, 5.8) + auge(11, -34, 5) + P('M-9-26q9 4 18 0-1 6-9 6t-9-6z', T) + P('M-6-25l2 3.200 2-2.500zM2-24.400l2 2.600 2-3.200z', '#fff') + L('M-12-44l-5-6M12-44l5-6', '#9a6cf0', 4) + K(-18, -51, 3, '#a5e23c') + K(18, -51, 3, '#a5e23c'),
    kostuem: () => [-13, -6, 6, 12].map((x) => Q(x - 3, -10, 6, 10, '#fff', 1.5)).join('') + L('M-14-2h-5M13-2h5', '#a5e23c', 4) + Q(-20, -30, 36, 21, '#fff', 7) + P('M-15-29q8-3 9 2 1 6-5 6-7 0-4-8zM0-13q0-7 6-7t5 4l-2 4z', '#3b2a55') + L('M-20-12L-20-24', '#e8542f', 2.4, 'stroke-dasharray="1.500 3"') + P('M2-36Q2-46 13-46T24-36L22-20H4Z', '#fff') + P('M-1-41l6 1-3 4zM27-41l-6 1 3 4z', '#3b2a55') + P('M4-25h18v2q0 6-9 6t-9-6z', '#ffb3c1') + O(13, -33, 9.500, 7.5, '#a5e23c') + auge(9, -34, 4.8, 0.4) + auge(18, -34, 4.8, 0.4) + L('M10-28q3 1.500 6 0', T, 1.6) + L('M7-45q-3-6-1-11M19-45q3-6 1-11', '#8fd12f', 2.6) + K(6, -57, 3.2, '#a5e23c') + K(20, -57, 3.2, '#a5e23c') + L('M13-46v6', '#e8542f', 2, 'stroke-dasharray="1.500 2.500"'),
    blobb: () => P('M-21-2C-25-14-16-16-14-26S-6-40 1-40 13-34 14-25 26-13 21-2Q17 2 12-1 6 2 0-1-7 2-12-1-17 2-21-2Z', '#35c6e8') + P('M-9-30q3-6 9-6', '#fff0', `stroke="#b8f1ff" stroke-width="3" stroke-linecap="round" fill="none"`) + K(-12, -8, 2.5, '#8fe6f8') + K(14, -11, 3.2, '#8fe6f8') + auge(-6, -24, 5.5) + auge(7, -26, 7) + O(1, -13, 4.5, 3.5, T),
    blobbklein: () => G('scale(.68)', ALIEN.blobb()),
  };
  const heu = () => Q(-21, -30, 42, 30, '#e8b53a', 5) + L('M-17-24h12M-1-26h14M-14-16h20M9-17h8M-16-7h9M0-8h15', '#c98f1c', 2.2) + Q(-12, -30, 4, 30, '#e2574c') + Q(8, -30, 4, 30, '#e2574c') + L('M-21-28l-5-4M20-29l5-5M21-3l5 1', '#e8b53a', 2);
  const ding = (o) => (o.art === 'kuh' ? kuh(o.wer) : o.art === 'heu' ? heu() : ALIEN[o.art === 'blobb' && o.hp < 2 ? 'blobbklein' : o.art]());
  const hoehe = { gruen: 50, huepf: 58, lothar: 62, dick: 54, kostuem: 60, blobb: 41, kuh: 52, heu: 34 };

  /* ---------- UFO, Mutterschiff ---------- */
  const ufo = (c = '#cfd6ec') => P('M-13-6Q-13-20 0-20T13-6Z', '#8ff0e0', 'opacity=".85"') + O(0, -4, 25, 8.5, c) + O(0, -6.500, 25, 6.5, '#f0f3ff') + [-16, -6, 6, 16].map((x, i) => K(x, -2.500 + (i % 3 ? 1.5 : 0), 2.4, i % 2 ? '#ff6fb0' : '#ffd23d')).join('');
  const schiff = () => P('M-46-22Q-46-58 0-58T46-22Z', '#6a5aa8') + [-26, -9, 9, 26].map((x) => K(x, -36, 5.5, '#ffe45c')).join('') + O(0, -16, 88, 21, '#8f86b8') + O(0, -23, 88, 18, '#b9b2dc') + P('M-26-6h52l-7 9h-38z', '#6a5aa8') + [-68, -44, 44, 68].map((x, i) => K(x, -14 + (Math.abs(x) > 60 ? -4 : 0), 5, i % 2 ? '#ff6fb0' : '#a5e23c')).join('') + auge(-20, -23, 8) + auge(20, -23, 8) + P('M-18-10q18 7 36 0-3 9-18 9t-18-9z', T) + P('M-10-8.500l3 4 3-3zM4-7.500l3 3 3-4z', '#fff');

  /* ---------- Hof, Felder 60 mal 60, Ursprung links oben ---------- */
  const HOF = {
    B: () => O(30, 55, 27, 5, '#0d2b2e', 'opacity=".35"') + Q(6, 18, 48, 37, '#b83a3a', 1) + P('M2 22L30-8 58 22Z', '#5b2a4a') + P('M8 20L30-3 52 20Z', '#d24a44') + Q(18, 29, 24, 26, '#f6e3c2') + Q(20.500, 31.500, 19, 23.5, '#8d2b30') + L('M20.500 31.500l19 23.500M39.500 31.500l-19 23.500', '#f6e3c2', 2.6) + Q(24, 6, 12, 10, '#ffd76a', 1) + L('M30 6v10M24 11h12', '#8d2b30', 1.8),
    T: () => O(30, 54, 18, 4, '#0d2b2e', 'opacity=".35"') + Q(26, 34, 8, 20, '#6b4430', 2) + K(20, 26, 14, '#1f7a58') + K(40, 26, 14, '#1f7a58') + K(30, 14, 16, '#279168') + K(24, 20, 9, '#35a97a') + [[19, 30], [38, 20], [31, 9], [43, 31]].map(([x, y]) => K(x, y, 3.2, '#e2574c')).join(''),
    M: () => O(30, 45, 27, 11, '#2e1f1a') + P('M5 44Q10 26 20 25 24 12 34 16 46 20 45 29 55 32 55 44 42 54 30 54T5 44Z', '#7a4f2c') + P('M12 41Q17 30 24 30 29 20 36 23', '#fff0', 'stroke="#a06d3c" stroke-width="3.500" stroke-linecap="round" fill="none"') + L('M38 40l8-3M22 46l7-4M34 31l5 3', '#e8b53a', 2.4) + L('M16 16q-4-4 0-8t0-8M44 13q-4-4 0-8t0-8', '#a5e23c', 2.6, 'opacity=".75"') + G('translate(47 40)', O(0, 0, 3, 2, T) + O(-2, -2, 2.4, 1.4, '#cfe') + O(2, -2, 2.4, 1.4, '#cfe')),
    O: () => K(30, 30, 27, '#d9b23f') + K(30, 30, 21, 'none', 'stroke="#8a6a1c" stroke-width="4"') + K(30, 30, 11, 'none', 'stroke="#8a6a1c" stroke-width="4"') + K(30, 30, 3.500, '#8a6a1c') + [45, 135, 225, 315].map((a) => G(`rotate(${a} 30 30)`, K(30, 9, 4.500, '#8a6a1c'))).join(''),
  };

  /* ---------- Karten, Zeichenfläche 48 mal 48 ---------- */
  const rudi = () => P('M8 13Q1 8 4 1q8 0 11 9zM40 13q7-5 4-12-8 0-11 9z', '#ffe9a8') + P('M9 14Q3 13 1 18q5 5 10 2zM39 14q6-1 8 4-5 5-10 2z', '#6d3420') + P('M8 20Q8 7 24 7T40 20L35 36H13Z', '#8f4a2b') + O(24, 36, 15, 9.5, '#e8b08c') + K(19, 35, 2.5, T) + K(29, 35, 2.5, T) + K(24, 43, 4, 'none', 'stroke="#ffd23d" stroke-width="2.500"') + auge(17, 22, 4.200) + auge(31, 22, 4.200) + L('M11 15l9 4M37 15l-9 4', T, 3);
  const SPIEL = {
    gabel: () => L('M8 42L27 21', '#a8683a', 5) + L('M27 21L21 14 33 4M27 21l7 6L45 16M27 21L40 9', '#9aa6c4', 3.6),
    stiefel: () => P('M14 5h16v22q10 2 14 9v6H14Z', '#3f8f5a') + Q(12, 40, 33, 5, '#23563a', 2) + Q(13, 5, 18, 6, '#8fd3a4', 2) + L('M4 14h5M2 22h7M4 30h5', T, 2.6),
    rudi,
    schlauch: () => K(15, 30, 12, 'none', 'stroke="#2f9e58" stroke-width="5"') + K(15, 30, 5, 'none', 'stroke="#2f9e58" stroke-width="4"') + L('M15 18h10', '#2f9e58', 5) + P('M23 13l9 2v7l-9 2z', '#ffb02e') + L('M36 13q6-4 10-4M36 18.500h10M36 24q6 3 10 4', '#3aa0ff', 3.4),
    heu: () => G('translate(24 40)', heu()),
    glocke: () => L('M10 6h28', '#8f4a2b', 6) + P('M15 11h18l6 25H9z', '#ffc02e') + Q(7, 34, 34, 5, '#d98f12', 2.5) + K(24, 42, 4, '#8a5a10') + P('M18 14h4l-2 17h-5z', '#ffe08a') + L('M3 22q-2 5 0 10M45 22q2 5 0 10', T, 2.4),
    most: () => Q(19, 2, 10, 9, '#c98f1c', 2) + P('M19 10h10v7q9 4 9 13v12q0 4-4 4H14q-4 0-4-4V30q0-9 9-13z', '#4f8a3a') + Q(12, 27, 24, 13, '#fff1c9', 2) + K(24, 33.500, 4.500, '#e2574c') + L('M24 29v-2.500l3-1.500', '#2f6b2a', 2),
    boeller: () => G('rotate(35 24 24)', Q(16, 14, 16, 30, '#e8332f', 3) + Q(16, 20, 16, 4, '#ffd23d') + Q(16, 34, 16, 4, '#ffd23d') + L('M24 14V5', '#6b4430', 3)) + P('M38 0l1.500 5L45 5l-4.500 3.500L42 14l-4.500-3L33 14l1.500-5.500L30 5l5.500-.3z', '#ff9a1f'),
    kran: () => Q(5, 3, 6, 42, '#ffb02e') + Q(5, 3, 38, 6, '#ffb02e') + L('M11 20L23 8', '#d98f12', 3.4) + L('M36 9v13', T, 2.6) + L('M36 22q6 3 4 9t-9 3', '#6b7a99', 4) + Q(1, 42, 16, 4, T, 1),
    tritt: () => P('M4 8l16-4 7 17q12-3 17 6l1 6-28 9z', '#8f4a2b') + P('M14 40l31-9 1 5-31 9z', T) + L('M23 12l6-2M25 17l6-2', '#ffd23d', 2.4),
    locken: () => P('M24 2v10M8 20', 'none') + G('translate(22 46) scale(.82)', kuh(0)) + L('M33 8q5 1 6 6M36 2q9 1 10 11', T, 2.6),
  };
  const karte = (k) => `<svg viewBox="0 0 48 48" aria-hidden="true">${SPIEL[k]()}</svg>`;

  const Z = {
    heim: L('M5 15L16 5l11 10M9 13v13h14V13', 'currentColor', 3.4), menue: L('M6 9h20M6 16h20M6 23h20', 'currentColor', 3.6), zurueck: L('M11 7L5 13l6 6M6 13h12q8 0 8 7t-8 6h-5', 'currentColor', 3.4),
    an: P('M4 12h6l8-7v22l-8-7H4z', 'currentColor') + L('M22 11q4 5 0 10M25.500 7q7 9 0 18', 'currentColor', 2.6), aus: P('M4 12h6l8-7v22l-8-7H4z', 'currentColor') + L('M22 12l7 8M29 12l-7 8', 'currentColor', 2.8),
    hahn: P('M9 28Q3 20 9 14 3 11 4 5 12 6 14 13q3-6 3-9 1-3 6-3l1 5 4 3-4 2Q26 24 17 28z', '#f6a13a') + P('M17 4q-1-4 2-3 1-2 3 0 3-1 2 3z', '#e8332f') + K(21, 7, 1.500, T) + P('M24 6.500l5 2-5 1.500z', '#ffd23d') + P('M22 11q3 1 1 5-3-2-1-5z', '#e8332f') + L('M14 28v3M19 27v4', '#ffd23d', 2),
    ufo: G('translate(16 22) scale(.6)', ufo()), stoss: P('M16 1l3 8 8-4-4 8 8 3-8 3 4 8-8-4-3 8-3-8-8 4 4-8-8-3 8-3-4-8 8 4z', '#ffd23d'), steck: L('M4 16h15M14 9l7 7-7 7', 'currentColor', 3.6), kreuz: L('M8 8l16 16M24 8L8 24', 'currentColor', 3.6),
    kraft: P('M4 22q0-12 8-14l2-5 6 2-2 7q9-1 10 7t-7 9H9q-5 0-5-6z', '#f3b48a') + L('M14 15q5-3 9 1', T, 2), kuh: G('translate(14 31) scale(.62)', kuh(0)), vorrat: G('rotate(-14 16 20)', Q(4, 8, 13, 19, '#fff', 2.5, `stroke="${T}" stroke-width="2"`)) + Q(10, 7, 13, 19, '#fff', 2.5, `stroke="${T}" stroke-width="2"`) + G('rotate(14 16 20)', Q(16, 7, 13, 19, '#ffd23d', 2.5, `stroke="${T}" stroke-width="2"`)),
    tritt: G('scale(.66)', SPIEL.tritt()), tausch: L('M6 11h17l-5-6M26 21H9l5 6', 'currentColor', 3.4), nacht: P('M21 3A13 13 0 1 0 29 21 11 11 0 0 1 21 3Z', '#ffd23d') + L('M20 9h6l-6 6h6', 'currentColor', 2), karten: G('rotate(-12 12 18)', Q(4, 6, 14, 20, '#fff', 2.5, `stroke="${T}" stroke-width="2"`)) + G('rotate(10 20 18)', Q(13, 6, 14, 20, '#ffd23d', 2.5, `stroke="${T}" stroke-width="2"`)),
  };
  const zeichen = (k) => `<svg viewBox="0 0 32 32" aria-hidden="true">${Z[k]}</svg>`;
  const kuhkopf = (w, da = true) => `<svg viewBox="-9 -53 44 40" aria-hidden="true" ${da ? '' : 'class="fort"'}>${kuh(w)}</svg>`;
  const portrait = (a, s = '') => `<svg viewBox="-34 -66 68 70" aria-hidden="true" ${s}>${a === 'kuh' ? kuh(0) : a === 'heu' ? heu() : a === 'schiff' ? G('translate(0 -8) scale(.37)', schiff()) : a === 'ufo' ? G('translate(0 -22) scale(1.200)', ufo()) : HOF[a] ? G('translate(-30 -60)', HOF[a]()) : ALIEN[a]()}</svg>`;

  /* ---------- Finger mit Strohhut ---------- */
  const hut = (c) => P('M-13-1Q-14-17 0-17T13-1Z', '#f0c65a') + Q(-13, -6, 26, 5, c) + P('M-22 1Q0-7 22 1 12 5 0 5T-22 1Z', '#f7d67a') + L('M-22 1l-4-2M20 2l5 1M14 3l3 3', '#f0c65a', 1.8);
  const kopf = (i) => `<svg viewBox="-24 -58 48 50" aria-hidden="true"><svg x="-16" y="-50" width="32" height="52" viewBox="-16 -50 32 52">${window.finger(i).replace('viewBox="0 0 100 240"', 'viewBox="0 -14 100 134" x="-15" y="-46" width="30" height="40.200"')}</svg>${G('translate(0 -37) scale(.95)', hut('#2b1145'))}</svg>`;

  /* ---------- Filmplakate, 150 mal 200 ---------- */
  const FARBEN = { milch: ['#1c2f6b', '#a5e23c'], mist: ['#5a3418', '#ffc02e'], huepf: ['#7a1450', '#ffd23d'], wiederkehr: ['#12514f', '#ffb199'], grauen: ['#8f1d22', '#ffe45c'], dick: ['#3d2183', '#ff9a1f'], kostuem: ['#a3480f', '#ffe9a8'], kreise: ['#27541f', '#f3d35c'], blobb: ['#0f4a78', '#ff8fc0'], schiff: ['#2b1145', '#7deaf0'] };
  const SZENE = {
    milch: () => G('translate(75 44) scale(1.500)', ufo()) + P('M58 46h34l30 110H28z', '#e9ff8a', 'opacity=".5"') + G('translate(74 128) rotate(-14) scale(1.300)', kuh(0)),
    mist: () => G('translate(75 134) scale(2.300)', ALIEN.gruen()) + G('translate(-15 74) scale(3)', HOF.M()),
    huepf: () => G('translate(48 134) scale(1.700)', ALIEN.huepf()) + G('translate(112 96) scale(1.100)', ALIEN.huepf()) + L('M12 146h126', '#ffd23d', 5) + [22, 52, 82, 112].map((x) => Q(x, 134, 7, 34, '#fff1dc')).join(''),
    wiederkehr: () => K(75, 84, 50, '#ffe9b8') + G('translate(68 130) scale(1.700)', kuh(1)) + G('translate(116 48) scale(.8)', ufo()),
    grauen: () => P('M75 62L-10 118v26z', '#ff3b5c') + P('M75 62l85 56v26z', '#ff3b5c') + G('translate(75 156) scale(2.200)', ALIEN.lothar()),
    dick: () => G('translate(75 152) scale(2.350)', ALIEN.dick()),
    kostuem: () => G('translate(50 104) scale(.9)', kuh(1)) + G('translate(112 100) scale(.85)', kuh(2)) + G('translate(66 156) scale(2)', ALIEN.kostuem()),
    kreise: () => G('translate(8 34) scale(2.200)', HOF.O()) + G('translate(75 122) scale(1.400)', ALIEN.gruen()),
    blobb: () => G('translate(75 152) scale(2.700)', ALIEN.blobb()),
    schiff: () => P('M50 78h50l34 90H16z', '#e9ff8a', 'opacity=".55"') + G('translate(75 86) scale(.78)', schiff()) + G('translate(66 142)', ALIEN.gruen()) + G('translate(100 118) rotate(30) scale(.8)', ALIEN.huepf()),
  };
  const plakat = (id) => `<svg class="szene" viewBox="0 0 150 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SZENE[id]()}</svg>`;
  window.Bild = { T, L, P, K, O, Q, G, kuh, ding, hoehe, ufo, schiff, HOF, SPIEL, karte, zeichen, Z, kuhkopf, portrait, kopf, plakat, FARBEN, ALIEN, rudi };
})();
