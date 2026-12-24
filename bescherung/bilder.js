/* Alle Bilder als SVG-Text. Wer steht oder rutscht, hat die Füße auf 0/0. Felder sind 50 mal 50, Ursprung links oben. */
(() => {
  const T = '#2b1145', L = (d, c = T, w = 2, m = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
  const P = (d, c, m = '') => `<path d="${d}" fill="${c}" ${m}/>`, K = (x, y, r, c, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${m}/>`, O = (x, y, a, b, c, m = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${m}/>`;
  const Q = (x, y, w, h, c, r = 0, m = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${m}/>`, G = (d, s) => `<g transform="${d}">${s}</g>`;
  const augen = (x, y, a = 3.6, r = 3.2) => [x - a, x + a].map((q) => K(q, y, r, '#fff') + K(q + 0.5, y + 0.4, r * 0.55, T)).join('');

  /* ---------- Familien: Farbe, Schatten und Zeichen ---------- */
  const FARBE = ['#d9483b', '#2f7fc1', '#d99200', '#2f9160', '#8450b4', '#c4527f'], DUNKEL = ['#a83026', '#1f5c92', '#a66c00', '#1f6b45', '#5f358a', '#93375b'];
  /** Zeichen der Familie, rund 20 groß um 0/0 */
  const ZEICHEN = [
    (c) => P('M0-10L2.900-3.700 9.600-3 4.600 1.500 6 8.200 0 4.800-6 8.200-4.600 1.500-9.600-3-2.900-3.700Z', c),
    (c) => P('M0 8.500C-14-1-8.500-9.500-4.200-8.800-1.800-8.500-.5-6.800 0-5.200.5-6.800 1.800-8.500 4.200-8.800 8.500-9.500 14-1 0 8.500Z', c),
    (c) => P('M3-9.500A9.700 9.700 0 1 0 8.500 5.500 8.200 8.200 0 0 1 3-9.500Z', c),
    (c) => P('M-9 5.500Q-6 3-6-2.500-5.500-8.500 0-9 5.500-8.500 6-2.500 6 3 9 5.500Z', c) + K(0, 7.500, 2.600, c),
    (c) => P('M0-10.500L5.500-4H3L7.500 1.500H4.500L9 7H-9L-4.500 1.500H-7.500L-3-4H-5.500Z', c) + Q(-1.700, 6, 3.400, 4, c),
    (c) => P('M-4-1.500H4V9H-4Z', c) + P('M0-11Q4.500-6.500 3-3.500 0-1.500-3-3.500-4.500-6.500 0-11Z', c),
  ];
  const marke = (h, x, y, gr = 1) => G(`translate(${x} ${y}) scale(${gr})`, ZEICHEN[h](FARBE[h]));

  /* ---------- Packerl ---------- */
  const zettel = (h, x, y, r = 9) => K(x, y, r + 1.5, DUNKEL[h]) + K(x, y, r, '#fff') + marke(h, x, y, r / 12.5);
  const masche = (x, y) => P(`M${x} ${y}q-10-10-12-3 0 6 12 3zM${x} ${y}q10-10 12-3 0 6-12 3z`, '#fff') + K(x, y, 2.600, '#dfe6f7');
  const PACK = {
    normal: (h) => Q(-14, -23, 28, 23, FARBE[h], 2) + Q(-14, -7, 28, 7, DUNKEL[h], 2) + Q(-16, -27, 32, 7, FARBE[h], 2) + Q(-16, -22, 32, 2, DUNKEL[h]) + Q(-3, -27, 6, 27, '#fff') + masche(0, -28) + zettel(h, 0, -12),
    glas: (h) => K(0, -15, 15, FARBE[h]) + P('M9-27A15 15 0 0 1-7.500-2 17 17 0 0 0 9-27Z', DUNKEL[h]) + Q(-4, -33, 8, 5, '#ffcf5a', 1.500) + L('M0-34q-4-5 0-6 4 1 0 6', '#ffcf5a', 1.800) + P('M-10-21Q-7-27-1-27.500-6-24-8-18Z', '#fff', 'opacity=".85"') + zettel(h, 0, -13),
    schwer: (h) => Q(-20, -29, 40, 29, FARBE[h], 2) + Q(-20, -8, 40, 8, DUNKEL[h], 2) + Q(-14, -29, 5, 29, '#fff') + Q(9, -29, 5, 29, '#fff') + L('M-6-29q0-8 6-8t6 8', T, 3.500) + zettel(h, 0, -15, 10),
    welpe: (h) => G('translate(0 -25)', `<g class="wippt">${P('M-9-10Q-15-10-14 1-10 3-8-3ZM9-10Q15-10 14 1 10 3 8-3Z', '#8a5530')}${Q(-9, -13, 18, 18, '#e2aa6a', 8)}${O(0, -1, 6, 4.500, '#fff3df')}${O(0, -3.500, 2.500, 1.800, T)}${augen(0, -7.500, 4, 2.900)}${P('M-1.800 1h3.600v3q-1.800 2-3.600 0z', '#ff7d8c')}</g>`) + Q(-15, -21, 30, 21, FARBE[h], 2) + Q(-15, -6, 30, 6, DUNKEL[h], 2) + L('M-15-21l-6-4M15-21l6-4', FARBE[h], 4) + zettel(h, 0, -10.500),
  };
  const packerl = (art, h, sprung) => O(0, 0, art === 'schwer' ? 21 : 16, 4, '#2b114528') + PACK[art](h) + (sprung ? L('M-9-26l5 6-3 5 6 4M9-24l-4 5', '#fff', 1.800) : '');
  const packbild = (art, h) => `<svg viewBox="-22 -46 44 48" aria-hidden="true">${packerl(art, h)}</svg>`;

  /* ---------- Engerl, Onkel, Krampus, Kinder ---------- */
  const finger = (i) => window.finger(i).replace('viewBox="0 0 100 240"', 'viewBox="0 -18 100 138" x="-15" y="-45" width="30" height="41.4"');
  const FLUEGEL = P('M-8-22C-14-36-27-35-26-25-29-22-27-17-23-16-22-11-13-10-8-14Z', '#fff') + P('M-10-19q-8 1-13-3M-10-16q-6 2-10 0', 'none', 'stroke="#b9cbe9" stroke-width="1.600" stroke-linecap="round"');
  const figur = (i) => O(0, 0, 15, 4, '#2b114530') + `<g class="flattert">${FLUEGEL}${G('scale(-1 1)', FLUEGEL)}</g><svg x="-16" y="-48" width="32" height="48" viewBox="-16 -48 32 48">${finger(i)}</svg>` + O(0, -47, 10, 3.400, 'none', 'stroke="#d99200" stroke-width="4"') + O(0, -47, 10, 3.400, 'none', 'stroke="#ffd84a" stroke-width="2.400"');
  const kopf = (i) => `<svg viewBox="-24 -54 48 50" aria-hidden="true">${figur(i)}</svg>`;
  const onkel = (n) => { const [a, b] = n ? ['#7b4a8c', '#5b3269'] : ['#3f7d4c', '#2b5c37']; return O(0, 0, 16, 4, '#2b114530') + Q(-8, -8, 6, 8, T, 2) + Q(3, -8, 6, 8, T, 2) + P('M-15-7Q-16-27 0-28 16-27 15-7Q0-2-15-7Z', a) + P('M5-27.500Q16-25 15-7 11-5 7-4.600 10-18 5-27.500Z', b) + K(0, -19, 1.500, '#ffd84a') + K(0, -12, 1.500, '#ffd84a') + Q(-10, -44, 20, 19, '#ffc9a3', 9) + P('M-10-34Q-9-25 0-24.500 9-25 10-34 5-29 0-31-5-29-10-34Z', n ? '#7a4a22' : '#e7e2ee') + L('M-7-38.500l5 .5M7-38.500l-5 .5', T, 2.400) + K(-4.500, -35.500, 1.500, T) + K(4.500, -35.500, 1.500, T) + K(0, -33.500, 3.800, '#f0453c') + P('M-15-42Q0-47 15-42 14-39 0-41-14-39-15-42Z', b) + P('M-9-43L-7-53Q0-56 7-53L9-43Q0-46-9-43Z', a) + L('M7-46q7-4 6-12', n ? '#fff' : '#d9483b', 2.600) + L('M-14-20q-6 2-7-3', a, 6) + Q(-27, -31, 9, 10, '#d9483b', 2) + L('M-27-28q-4 0-4 3t4 2', '#d9483b', 2) + L('M-24-34q-2-3 0-5t0-5', '#fff', 1.800, 'class="dampf"'); };
  const krampus = (last) => O(0, 0, 17, 4, '#2b114530') + (last || '') + P('M-19-27h12v18h-9z', '#8a5530') + L('M-19-22h12M-18-16h11', '#5f3718', 1.600) + Q(-8, -8, 7, 8, '#241a33', 2) + Q(3, -8, 7, 8, '#241a33', 2) + P('M-14-6L-15-14-12-15-14-23-9-24Q0-30 9-24L14-23 12-15 15-14 14-6 9-8 5-4 0-7-5-4-9-8Z', '#3d2d52') + P('M-9-40C-17-44-17-54-10-58-11-51-7-49-4-45ZM9-40C17-44 17-54 10-58 11-51 7-49 4-45Z', '#e9d7a8') + Q(-11, -45, 22, 23, '#4a3763', 9) + O(0, -31, 7.500, 6, '#7a5a96') + L('M-9-41l7 3M9-41l-7 3', T, 3) + augen(0, -36.500, 4.300, 3) + P('M-4.500-30h9q-1 3-2 3h-1v6q-1.500 2.500-3 0v-6h-1q-1.500-1-2-3z', '#e8323c') + P('M-4.500-30.500l1.200 2.800 1.200-2.800zM2-30.500l1.200 2.800 1.200-2.800z', '#fff') + L('M16-26V0', '#8a5530', 2.600) + L('M16-26l-4-7M16-26l1-8M16-26l5-6', '#8a5530', 1.800);
  /** Kind am Fenster, Kopf um 0/0. n wechselt Haut und Haar */
  const kind = (n) => { const [h, f] = [['#ffd0ad', '#7a4a22'], ['#c98a5c', '#2b1145'], ['#ffd9bd', '#e8a02b'], ['#f3b98f', '#b5432a']][n % 4]; return K(0, 0, 9.500, h) + P('M-10-1Q-11-12 0-12T10-1Q6-6 1-6-5-6-10-1Z', f) + (n % 2 ? K(-10, -4, 3.600, f) + K(10, -4, 3.600, f) : L('M0-11l2-4', f, 2.500)) + K(-3.600, 0.500, 2.900, '#fff') + K(3.600, 0.500, 2.900, '#fff') + K(-3.200, 0.700, 1.700, T) + K(4, 0.700, 1.700, T) + O(0, 5.500, 2, 1.600, T); };

  /* ---------- Dorf ---------- */
  const fenster = (x, y, an) => Q(x, y, 11, 12, an ? '#ffd766' : '#33427a', 1.500) + L(`M${x + 5.500} ${y}v12M${x} ${y + 6}h11`, '#fff', 1.500);
  /** Ein Haus, 50 breit, das Dach ragt oben hinaus. seite: 1 rechts, 2 unten, 3 links; froh: alle Packerl da */
  const haus = (h, seite, froh) => {
    const w = ['#fbe3c0', '#f6e7ef', '#fff0c4', '#e6f0d8', '#f7dccb', '#e4e9fa'][h];
    let s = O(25, 47, 24, 4, '#2b114526') + Q(3, 8, 44, 38, w, 1) + Q(39, 8, 8, 38, '#2b114518') + P('M-2 11L9-13H41L52 11Z', FARBE[h]) + P('M41-13L52 11H42L35-13Z', DUNKEL[h]) + P('M-4 12Q-2 5 1 4L8-14Q9-18 13-18H37Q41-18 42-14L49 4Q53 6 54 12 50 15 46 11 42 15 38 10 33 14 29 9.500 25 14 20 9.500 16 14 12 10.500 8 15 4 11 0 15-4 12Z', '#fff') + P('M4 4L11-10H38L45 4Q38 7 33 3 27 7 21 3 15 7 4 4Z', FARBE[h]) + Q(32, -26, 7, 12, DUNKEL[h]) + Q(30, -28, 11, 4, '#fff', 2);
    s += K(25, -3.500, 10.500, '#fff') + marke(h, 25, -3.500, 0.82);
    if (seite === 2) s += Q(17, 23, 16, 23, DUNKEL[h], 2) + Q(19, 25, 12, 21, froh ? '#ffd766' : FARBE[h], 1) + K(28, 36, 1.500, '#ffd766') + fenster(5, 22, froh) + fenster(35, 22, froh);
    else { const x = seite === 1 ? 37 : 3; s += Q(x, 22, 10, 24, DUNKEL[h], 1) + Q(x + 1.500, 24, 7, 22, froh ? '#ffd766' : FARBE[h], 1) + Q(seite === 1 ? 35 : -5, 18, 20, 4.500, '#fff', 2) + fenster(seite === 1 ? 6 : 18, 22, froh) + fenster(seite === 1 ? 20 : 33, 22, froh); }
    return s;
  };
  /** Fußmatte mit Lichtschein, vor der Tür. seite wie beim Haus */
  const matte = (h, seite) => { const g = seite === 2 ? 0 : seite === 1 ? -90 : 90; return G(`rotate(${g} 25 25)`, P('M14 0H36L48 46H2Z', '#ffe9a0', 'opacity=".75"')) + G(`rotate(${g} 25 25)`, Q(6, 9, 38, 33, DUNKEL[h], 4) + Q(8, 11, 34, 29, FARBE[h], 3) + L('M10 45v-3M16 45v-3M22 45v-3M28 45v-3M34 45v-3M40 45v-3', DUNKEL[h], 2)) + K(25, 25, 12, '#fff') + marke(h, 25, 25, 0.95); };
  const DEKO = {
    tanne: () => O(25, 46, 17, 4, '#2b114526') + Q(22, 38, 6, 8, '#7a4a22') + P('M25-12L38 10H33L43 26H37L46 40H4L13 26H7L17 10H12Z', '#1f7a55') + P('M25-12L38 10H33L43 26H37L46 40H28Z', '#17603f') + P('M25-13L33 1Q29 5 25 1 21 5 17 1ZM17 10L12 10 15 5Q18 9 17 10ZM36 18L43 26Q38 28 35 24 31 28 27 23ZM12 18L7 26Q12 28 15 24 18 27 20 23ZM39 31L46 40Q40 42 37 38 33 42 30 37ZM10 31L4 40Q10 42 13 38 17 42 19 37Z', '#fff'),
    schneemann: () => O(25, 46, 17, 4, '#2b114526') + K(25, 33, 14, '#fff') + P('M34 22A14 14 0 0 1 20 46 15 15 0 0 0 34 22Z', '#c6d8f0') + K(25, 12, 10, '#fff') + L('M12 29L3 20M3 20l-3 1M3 20v-4M38 29l9-8M47 21l3 2', '#7a4a22', 2.400) + Q(15, 18, 20, 5, '#d9483b', 2.500) + Q(29, 20, 5, 11, '#a83026', 2) + K(21.500, 10, 1.800, T) + K(28.500, 10, 1.800, T) + P('M25 12l12 3-12 1.500z', '#ff8a1f') + Q(17, -10, 16, 12, T, 1.500) + Q(12, 0, 26, 3.500, T, 1.700) + Q(17, -3, 16, 3, '#d9483b') + K(25, 29, 1.600, T) + K(25, 35, 1.600, T),
    brunnen: () => O(25, 45, 23, 6, '#2b114526') + O(25, 37, 22, 9, '#8794b8') + Q(3, 28, 44, 9, '#8794b8') + O(25, 28, 22, 9, '#b4bfda') + O(25, 28, 17, 6, '#d8f0fb') + Q(21, 2, 8, 26, '#9aa6c8', 2) + O(25, 5, 11, 4, '#b4bfda') + P('M14 5q1 13 3 15 1-8 2-14 2 6 3 12 2-3 2-11 2 9 3 15 2-6 2-15 1 6 3 10 2-5 3-12z', '#e6f7ff') + P('M14 4Q25-5 36 4 25 8 14 4Z', '#fff'),
    krippe: () => O(25, 46, 23, 4, '#2b114526') + Q(5, 14, 40, 32, '#8a5530') + Q(9, 20, 32, 26, '#4a2c16') + P('M-1 17L25-6 51 17 47 20 25 1 3 20Z', '#fff') + P('M14 38h22l-4 8H18Z', '#c98f52') + L('M13 37l5 2 4-3 5 3 5-3 5 2', '#ffd766', 3) + K(25, 33, 4.500, '#ffd0ad') + G('translate(25 -9) scale(.9)', ZEICHEN[0]('#ffd84a')) + O(13, 32, 4, 5, '#b4bfda') + O(37, 32, 4, 5, '#a56b3c') + K(13, 26, 3.500, '#d5dcee') + K(37, 26, 3.500, '#c98f52'),
    stand: () => O(25, 46, 24, 4, '#2b114526') + Q(4, 24, 42, 22, '#a5683a', 2) + Q(4, 24, 42, 5, '#d79a5c') + Q(6, 2, 3, 24, '#7a4a22') + Q(41, 2, 3, 24, '#7a4a22') + O(25, 24, 11, 4, T) + P('M14 14h22v8q-11 5-22 0z', '#5b6690') + O(25, 14, 11, 4, '#8f2d3a') + L('M20 9q-3-3 0-6M27 8q-3-3 0-7', '#fff', 2, 'class="dampf"') + [0, 1, 2, 3, 4].map((k) => P(`M${2 + k * 9.200}-6h9.200v10a4.600 4.600 0 0 1-9.200 0z`, k % 2 ? '#fff' : '#d9483b')).join('') + P('M0-6Q4-14 12-12 25-17 38-12 47-14 50-6Z', '#fff') + `<text x="25" y="41" text-anchor="middle" font-size="12" fill="#fff">Punsch</text>`,
  };
  const pflug = () => O(0, 0, 40, 5, '#2b114530') + Q(-38, -34, 44, 26, '#ff8a1f', 3) + Q(-38, -14, 44, 6, '#c9620a') + Q(4, -44, 25, 36, '#ff8a1f', 4) + Q(11, -39, 15, 14, '#cdeaf7', 2) + Q(10, -50, 9, 7, '#ffd84a', 3, 'class="blinkt"') + K(-25, -6, 7, T) + K(-25, -6, 3, '#b4bfda') + K(15, -6, 7, T) + K(15, -6, 3, '#b4bfda') + P('M31-26Q44-16 46 1H33Q36-12 29-22Z', '#e8ecf7') + P('M34-24Q44-15 46 1H42Q41-13 31-22Z', '#fff');
  const splitt = () => [[-11, -5, 2.600], [-4, 2, 3], [5, -6, 2.500], [12, 1, 2.800], [-13, 6, 2.200], [3, 8, 2.700], [-3, -11, 2.100], [9, 9, 2], [14, -9, 2], [-8, 11, 2.300], [-17, 0, 1.900], [0, -3, 1.900], [17, 6, 1.800]].map(([x, y, r], i) => P(`M${x - r} ${y + r * 0.5}l${r * 0.7}-${r * 1.4} ${r * 1.2} ${r * 0.3} ${r * 0.2} ${r * 1.2}z`, i % 3 ? '#6b5f73' : '#94889c')).join('');

  /* ---------- Zeichen, 32 mal 32 ---------- */
  const Z = {
    heim: L('M6 15L16 6l10 9M9 13v13h14V13', 'currentColor', 3.400), menue: L('M7 10h18M7 16h18M7 22h18', 'currentColor', 3.400), an: P('M5 12h5l8-7v22l-8-7H5z', 'currentColor') + L('M22 11q4 5 0 10M26 7q7 9 0 18', 'currentColor', 2.800), aus: P('M5 12h5l8-7v22l-8-7H5z', 'currentColor') + L('M22 12l7 8M29 12l-7 8', 'currentColor', 2.800),
    zurueck: L('M12 6l-7 7 7 7M5 13h13q9 0 9 7t-9 7h-5', 'currentColor', 3.400), stern: P('M16 3l4 9 9 1-7 6 2 10-8-5-8 5 2-10-7-6 9-1z', 'currentColor'), splitt: P('M3 26q3-10 9-13 5-5 9 0 6 4 8 13z', '#94889c') + P('M6 26l4-8 6 2 2 6zM17 17l5-3 4 6-6 2z', '#6b5f73') + P('M12 14l3-2 3 3-3 3z', '#c9bfd0') + K(3, 28, 1.600, '#6b5f73') + K(29, 28.500, 1.800, '#94889c'), pack: G('translate(16 29) scale(.86)', PACK.normal(0)),
    wisch: L('M5 16h20M18 8l8 8-8 8', 'currentColor', 3.600), tipp: P('M11 29l-6-9q-1-3 2-3l4 3V6q0-3 2.500-3T16 6v8l8 2q3 1 2.500 4L25 29z', 'currentColor'), tausch: L('M6 11h18M19 5l6 6-6 6M26 22H8M13 16l-6 6 6 6', 'currentColor', 3), schlitten: L('M4 24h22q4 0 3-5M9 24v-7M21 24v-7M5 16h20', 'currentColor', 3.200),
  };
  const zeichen = (k) => `<svg viewBox="0 0 32 32" aria-hidden="true">${Z[k]}</svg>`, bild = (inhalt, vb = '-26 -58 52 62') => `<svg viewBox="${vb}" aria-hidden="true">${inhalt}</svg>`;

  window.Bild = { T, L, P, K, O, Q, G, FARBE, DUNKEL, marke, packerl, packbild, figur, kopf, onkel, krampus, kind, haus, matte, DEKO, pflug, splitt, zeichen, bild, ZEICHEN };
})();
