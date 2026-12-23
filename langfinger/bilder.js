/* Langfinger: alles Gezeichnete als SVG. Figuren stehen mit den Füßen auf (0,0), ein Feld ist 100 breit. */
(() => {
  const T = '#2b1145';
  const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, L = (d, f, w = 4, x = '') => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const K = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, B = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`, O = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const auge = (x, y, r = 6) => `<g class="lid">${K(x, y, r, '#fff')}${K(x + 0.6, y + 0.8, r * 0.52, T)}</g>`;
  const schatten = (r = 26) => O(0, 0, r, r * 0.27, '#00000038');

  /* ---------- Die Bande: Finger aus der Spiele-App, mit Maske und Ringelleiberl ---------- */
  const MASKE = ['M6 40Q50 30 94 40V62Q72 74 50 62 28 74 6 62Z', 'M6 40Q50 32 94 40V62Q72 72 50 62 28 72 6 62Z', 'M6 36Q50 28 94 36V58Q72 70 50 60 28 70 6 58Z', 'M6 38Q50 28 94 36V60Q72 70 50 60 28 70 6 60Z', 'M6 42Q50 34 94 42V64Q72 74 50 64 28 74 6 64Z', 'M6 40Q50 20 94 40V60Q50 78 6 60Z'];
  const finger = (i, schlaf) => {
    let s = window.finger(i).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    s = s.replace('<g class="awake">', `<path d="${MASKE[i]}" fill="#3a2455"/><g class="awake">`);
    const streifen = [106, 124, 142, 160].map((y) => B(4, y, 92, 10, T)).join('');
    s = s.replace(/<path d="M30 122q18 7[^>]*>/, `${B(4, 98, 92, 90, '#fff')}${streifen}<path d="M96 98v90H78V98z" fill="#2b114530"/>`);
    return `<svg x="-31" y="-103" width="62" height="103" viewBox="-6 -32 112 186" class="${schlaf ? 'schlaf' : ''}">${s}</svg>`;
  };

  /* ---------- Tarnungen. a: mit Augen (jemand steckt drin) oder ohne (echte Deko) ---------- */
  const blatt = (r, l, b, f) => `<g transform="translate(0 -30) rotate(${r})">${P(`M0 0C${-b} ${-l * 0.35} ${-b} ${-l * 0.75} 0 ${-l}C${b} ${-l * 0.75} ${b} ${-l * 0.35} 0 0Z`, f)}${L(`M0-4V${-l * 0.8}`, '#0b7a48', 2)}</g>`;
  const TARN = [
    (a) => B(-19, -68, 38, 67, '#f23d3d', 11) + P('M19-57V-12Q19-1 8-1H4Q10-8 10-20V-66Q19-65 19-57Z', '#c92636') + B(-7, -78, 14, 12, '#aeb8c4', 2) + L('M-4-80L16-88M-4-78L18-76', T, 5) + L('M-7-74C-30-78-32-50-27-30', T, 5) + P('M-31-32h9l3 13h-14z', T) + B(-13, -34, 24, 22, '#fff', 3) + P('M-1-15c-8 0-8-8-3-13 0 4 3 3 3-3 8 4 9 16 0 16z', '#ff8a2e') + (a ? auge(-8, -51, 7.5) + auge(8, -51, 7.5) : ''),
    (a) => B(-20, -44, 40, 43, '#eef3f8', 5) + P('M20-39V-6q0 5-5 5H9V-44h6q5 0 5 5z', '#cbd6e2') + B(-12, -34, 9, 8, '#2b6cff', 2) + B(3, -34, 9, 8, '#f23d3d', 2) + B(-13, -19, 26, 5, '#b4c1cf', 2) + P('M-8-44V-49C-20-52-20-58-20-64V-88Q-20-96-12-96H12Q20-96 20-88V-64C20-58 20-52 8-49V-44Z', '#6ea6ff') + P('M-20-76Q-10-80 0-76T20-76V-64C20-58 20-52 8-49H-8C-20-52-20-58-20-64Z', '#2b6cff') + K(-11, -86, 2.5, '#fff') + (a ? auge(-8, -68, 7.5) + auge(8, -68, 7.5) : K(6, -62, 2.5, '#9cc4ff')),
    (a) => O(0, -4, 20, 6, '#7a4f1c') + B(-3, -60, 6, 56, '#a8752c') + L('M12-56V-38', '#a8752c', 2) + K(12, -36, 3, '#a8752c') + P('M-15-97H15L29-54Q0-46-29-54Z', '#ffc400') + P('M5-97H15L29-54Q22-51 14-50Z', '#eba100') + P('M-29-54Q0-46 29-54L30-50Q0-41-30-50Z', '#fff3b0') + (a ? auge(-9, -72, 7.5) + auge(9, -72, 7.5) : ''),
    (a) => blatt(-62, 42, 11, '#0f9c5a') + blatt(62, 42, 11, '#0f9c5a') + blatt(-32, 58, 14, '#12b76a') + blatt(32, 58, 14, '#12b76a') + blatt(0, 68, 15, '#2ccf80') + (a ? auge(-9, -52, 7.5) + auge(9, -52, 7.5) : '') + P('M-21-32H21L16-1H-16Z', '#d0693a') + B(-24, -36, 48, 9, '#e8834f', 3) + P('M12-27H20L16-1H7Z', '#00000022'),
    (a) => B(-21, -14, 10, 13, '#dd4fa3', 3) + B(11, -14, 10, 13, '#dd4fa3', 3) + O(0, -34, 32, 27, '#ff7ac8') + P('M10-59A32 27 0 0 1 10-9Q34-34 10-59Z', '#dd4fa3', 'opacity=".55"') + P('M-24-52l-4-17 16 7zM12-62l16-6-3 18z', '#ff7ac8') + B(-9, -63, 18, 5, T, 2) + L('M31-38q8-4 5-11t-6 1', '#dd4fa3', 4) + O(-5, -28, 11, 8.5, '#ffb3df') + K(-9, -28, 2, T) + K(-1, -28, 2, T) + (a ? auge(-15, -43, 7.5) + auge(6, -43, 7.5) : L('M-19-44q4-4 8 0M3-44q4-4 8 0', T, 3)),
    (a) => B(-22, -24, 44, 23, '#e6dcc6', 2) + B(-26, -29, 52, 7, '#f7efdd', 2) + B(-26, -5, 52, 5, '#cdbf9f', 2) + P('M-25-29C-25-47-12-48-7-50V-58H7V-50C12-48 25-47 25-29Z', '#5fd0d8') + O(0, -72, 17, 21, '#7deaf0') + P('M4-92A17 21 0 0 1 4-51Q24-70 4-92Z', '#45c4d0') + L('M-17-82q3-12 17-13t17 13', '#2f9aa6', 5) + P('M-18-80l-6-7 9 0zM18-80l6-7-9 0zM-12-89l-4-8 9 3zM12-89l4-8-9 3z', '#2f9aa6') + (a ? auge(0, -72, 10) : L('M-10-74h7M3-74h7M0-72v8', '#2f9aa6', 3)) + L('M-6-58h12', '#2f9aa6', 3),
  ];
  const tarnung = (id, a = true) => schatten() + TARN[id](a);

  /* ---------- Beute und Gürtelsachen, etwa 40 breit um (0,0) ---------- */
  const DING = {
    sack: P('M-8-10C-22 0-22 18-8 18H8C22 18 22 0 8-10Z', '#c99a5b') + P('M8-10C22 0 22 18 8 18H2C16 14 14 0 4-10Z', '#a67a3f') + P('M-10-19L-4-10H4L10-19Q0-14-10-19Z', '#c99a5b') + L('M-7-10H7', '#7a4f1c', 4) + O(0, 5, 7, 6, '#3f9c53') + K(-3, 0, 2.6, '#3f9c53') + K(3, 0, 2.6, '#3f9c53') + K(-3, 0, 1.1, T) + K(3, 0, 1.1, T),
    kette: L('M-15-12C-14 14 14 14 15-12', '#e8d9c0', 2) + [[-15, -12, 3.5], [-14, -4, 4], [-10, 3, 4.5], [-5, 8, 5], [15, -12, 3.5], [14, -4, 4], [10, 3, 4.5], [5, 8, 5]].map(([x, y, r]) => K(x, y, r, '#fff') + K(x + 1, y + 1, r * 0.55, '#e3d3ea')).join('') + P('M0 8l6 6-6 8-6-8z', '#f23d3d'),
    bild: B(-17, -19, 34, 38, '#e0a92e', 3) + B(-12, -14, 24, 28, '#5a7f73') + P('M-10 14Q-9 4 0 4T10 14Z', T) + O(0, -3, 7, 8, '#ffd3b0') + L('M-5 1q5-3 10 0', '#7a4524', 3) + K(-3, -4, 1.4, T) + K(3, -4, 1.4, T) + P('M-7-7q0-6 7-6t7 6q-7-3-14 0z', '#7a4524'),
    gold: P('M-19 9L-12-6H12L19 9Z', '#ffc400') + P('M-12-6L-6-13H16L12-6Z', '#ffe680') + P('M12-6L16-13 23 1 19 9Z', '#d99a00') + L('M-9 2H8', '#d99a00', 3),
    klo: P('M-4 4H12L9 19H-1Z', '#e0a000') + P('M-10-4H18Q17 9 4 9T-10-4Z', '#ffc400') + O(4, -4, 14, 4.5, '#fff0a0') + O(4, -4, 9, 2.6, '#b57d00') + B(-18, -20, 12, 20, '#ffd23d', 3) + B(-20, -23, 16, 5, '#fff0a0', 2) + K(-12, -13, 2, '#b57d00'),
    papagei: P('M4 4L16 22 6 18 0 8Z', '#2b6cff') + O(0, 0, 10, 14, '#12b76a') + P('M3-6Q16 0 8 14 1 8 3-6Z', '#ffc400') + K(-2, -12, 8.5, '#f23d3d') + P('M-9-14Q-19-13-15-3-10-5-8-9Z', '#ffc400') + K(-3, -14, 3.6, '#fff') + K(-3.6, -14, 1.7, T) + L('M-3 14v5M3 14v5', '#e07a1f', 2.5),
    schluessel: `<g transform="rotate(35)"><circle cx="0" cy="-9" r="7.500" fill="none" stroke="#ffc400" stroke-width="5"/>${L('M0-1V17M0 16h7M0 9h5', '#ffc400', 5)}</g>`,
    jause: P('M-18 3H18Q17 13 8 13H-8Q-17 13-18 3Z', '#d9954a') + L('M-15 2q5 5 10 0t10 0 10 0', '#6fbf4a', 4) + B(-18, -3, 36, 5, '#f0808a', 2.5) + P('M-18-4Q-16-16 0-16T18-4Z', '#eab065') + L('M-6-11l3 2M4-12l3 2', '#fff0d0', 2),
  };
  const ding = (k, s = 1) => `<g transform="scale(${s})">${DING[k]}</g>`;

  /* ---------- Wachen ---------- */
  const lampe = (dir) => ({ 0: `<g transform="translate(20 -40)">${B(-4, -14, 8, 16, T, 2) + B(-6, -19, 12, 7, '#ffe14d', 2)}</g>`, 1: `<g transform="translate(20 -30)">${B(-2, -4, 16, 8, T, 2) + B(13, -6, 7, 12, '#ffe14d', 2)}</g>`, 2: `<g transform="translate(20 -28)">${K(0, 0, 8, T) + K(0, 1, 6, '#ffe14d')}</g>`, 3: `<g transform="translate(-20 -30)">${B(-14, -4, 16, 8, T, 2) + B(-20, -6, 7, 12, '#ffe14d', 2)}</g>` })[dir];
  function wache(wer, dir) {
    const b = [23, 17, 19][wer], h = [0, 6, 2][wer], haut = ['#ffd3b0', '#c98d62', '#f4bd92'][wer], u = '#31467c', d = '#22325c', dx = dir === 1 ? 6 : dir === 3 ? -6 : 0, k = -58 - h;
    let s = schatten() + B(-13, -14, 10, 13, T, 3) + B(3, -14, 10, 13, T, 3) + P(`M${-b}-10C${-b - 2}-34 ${-b + 4} ${-48 - h} 0 ${-48 - h}S${b + 2}-34 ${b}-10Z`, u) + P(`M${b}-10C${b + 2}-34 ${b - 4} ${-48 - h} 4 ${-48 - h}Q14-30 10-10Z`, d) + B(-b, -20, b * 2, 6, T);
    if (dir !== 0) s += B(-4, -21, 8, 8, '#ffc400', 2) + P(`M${-4 + dx / 2} ${-46 - h}h8l-2 14h-4z`, '#f23d3d');
    if (wer === 1) s += K(dir === 1 ? -15 : dir === 3 ? 15 : 0, k - 16, 9, '#d8d3e6');
    s += O(0, k, 16, 17, haut);
    if (dir !== 0) {
      s += K(-6 + dx, k, 4.6, '#fff') + K(6 + dx, k, 4.6, '#fff') + K(-6 + dx * 1.25, k + 0.6, 2.3, T) + K(6 + dx * 1.25, k + 0.6, 2.3, T) + O(dx * 1.3, k + 6, 3.4, 3, ['#f0a07c', '#a86f47', '#e09a70'][wer]);
      s += wer === 0 ? P(`M${dx} ${k + 7}c-4-3-12-1-13 5 5 1 10 1 13-2 3 3 8 3 13 2-1-6-9-8-13-5z`, '#7a4524') : wer === 1 ? L(`M${dx - 4} ${k + 12}h8`, T, 2.6) + L(`M${dx - 11} ${k - 7}l8 3M${dx + 11} ${k - 7}l-8 3`, '#8a84a0', 3) : O(dx, k + 12, 3, 2.4, T);
    } else s += P(`M-15 ${k}q15 14 30 0v-6h-30z`, ['#7a4524', '#d8d3e6', '#e07a1f'][wer]);
    if (wer === 2) s += L(`M-16 ${k}V${k - 6}Q-15 ${k - 22} 0 ${k - 22}T16 ${k - 6}V${k}`, '#f23d3d', 3.5) + B(-20, k - 4, 7, 11, '#f23d3d', 3) + B(13, k - 4, 7, 11, '#f23d3d', 3);
    s += P(`M-17 ${k - 7}Q-20 ${k - 22} 0 ${k - 24}T17 ${k - 7}Z`, u) + B(-17, k - 11, 34, 5, T) + (dir !== 0 ? P(`M${-14 + dx} ${k - 7}h28q-2 6-14 6t-14-6z`, T) + K(dx * 0.6, k - 16, 3.4, '#ffc400') : '');
    return s + lampe(dir);
  }
  const sterne = () => `<g class="kreisel">${[0, 120, 240].map((w) => `<path d="M0-6l2 4 4 0-3 3 1 5-4-3-4 3 1-5-3-3 4 0z" fill="#ffe14d" transform="rotate(${w}) translate(0 -20)"/>`).join('')}</g>`;
  const dackel = (l) => `<g transform="scale(${l ? -1 : 1} 1)">${O(0, 0, 34, 6, '#00000038')}${B(-26, -12, 7, 12, '#7a4524', 3) + B(-17, -12, 7, 12, '#5e3318', 3) + B(8, -12, 7, 12, '#5e3318', 3) + B(17, -12, 7, 12, '#7a4524', 3)}${L('M-28-20q-10-4-11-15', '#7a4524', 5)}${B(-31, -27, 56, 17, '#8a5227', 8)}${B(16, -27, 8, 15, '#f23d3d', 3)}${O(26, -34, 13, 12, '#8a5227')}${P('M30-38Q46-36 46-29T30-26Z', '#a9693a')}${K(45, -32, 4, T)}${K(30, -38, 4, '#fff')}${K(31.5, -38, 2, T)}${P('M22-42Q12-40 13-24 23-22 26-32Z', '#5e3318')}</g>`;
  const robo = () => O(0, -6, 32, 13, '#00000038') + O(0, -12, 31, 15, '#aab4c2') + O(0, -17, 31, 15, '#f2f5f9') + O(0, -19, 17, 8, '#cfd8e4') + O(0, -20, 6, 3, '#12b76a') + P('M-31-13q31 22 62 0v3q-31 22-62 0z', '#3a4660') + auge(-9, -9, 5.5) + auge(9, -9, 5.5) + L('M-30-5l-7 6M30-5l7 6', '#ffc400', 3);
  const kamera = (dir) => schatten(18) + B(-5, -58, 10, 56, '#5b6878') + O(0, -3, 16, 5, '#3a4660') + `<g transform="translate(0 -68)">${dir === 2 ? B(-15, -13, 30, 25, '#e8edf3', 5) + K(0, 0, 9, T) + K(0, 0, 5, '#ff5a4a') : dir === 0 ? B(-15, -13, 30, 25, '#c3ccd8', 5) + L('M-7-4h14M-7 3h14', '#8f9bab', 3) : `<g transform="scale(${dir === 1 ? 1 : -1} 1)">${B(-20, -12, 34, 22, '#e8edf3', 5) + B(14, -9, 8, 16, T, 2) + K(22, -1, 4, '#ff5a4a')}</g>`}${K(-9, -8, 2.4, '#ff3b30')}</g>`;

  /* ---------- Möbel. Ursprung ist die linke obere Ecke des Felds ---------- */
  const tresor = (o) => {
    const gross = o.codes.length > 1 || o.gross, a = gross ? '#d9a63a' : '#8b9bab', b = gross ? '#a87a1c' : '#64748a', zu = o.codes.length > 0; let s = B(8, 14, 84, 78, '#00000030', 8) + B(8, 2, 84, 84, b, 8) + B(8, 2, 84, 76, a, 8);
    if (!zu) return s + B(17, 11, 66, 58, '#241a33', 4) + B(17, 60, 66, 9, '#3c2d52') + B(1, 8, 12, 64, b, 3) + (o.was ? `<g transform="translate(50 42) scale(1.250)">${DING[o.was]}</g>` : L('M24 18l10 10M34 18l-10 10M30 23h40', '#4b3b66', 2));
    s += B(17, 11, 66, 58, gross ? '#f0c55a' : '#a7b5c3', 5) + K(50, 40, 20, b) + K(50, 40, 15, '#fff') + L('M50 40V29', '#f23d3d', 4) + Array.from({ length: 10 }, (_, i) => `<path d="M50 23v4" stroke="${T}" stroke-width="2" transform="rotate(${i * 36} 50 40)"/>`).join('') + L('M76 32v16', b, 6);
    return s + (gross ? [0, 1].map((i) => K(26 + i * 12, 19, 4, i < 2 - o.codes.length ? '#12b76a' : '#7a2a2a')).join('') : '');
  };
  const vitrine = (o) => B(14, 60, 72, 30, '#00000030', 6) + B(16, 48, 68, 38, '#7a4a3a', 4) + B(12, 42, 76, 10, '#9c6248', 3) + (o.was ? `<g transform="translate(50 24) scale(1.150)">${DING[o.was]}</g>` : '') + B(20, -8, 60, 52, '#dff6ff', 5).replace('/>', ' opacity=".28"/>') + L('M28 34V4l8-6', '#fff', 3, 'opacity=".8"') + B(40, 60, 20, 10, '#ffc400', 2);
  const tisch = (v) => B(6, 26, 88, 66, '#00000030', 6) + B(6, 34, 88, 50, '#6d4326', 5) + B(4, 14, 92, 52, '#a56a3c', 6) + (v % 3 === 0 ? B(30, 4, 38, 28, '#2a3350', 4) + B(34, 8, 30, 20, '#7fd6c2', 2) + B(44, 32, 10, 6, '#2a3350') + B(28, 42, 42, 12, '#e8e2f0', 3) : v % 3 === 1 ? B(16, 22, 26, 34, '#fff', 2) + L('M21 30h16M21 37h16M21 44h10', '#b9b0c8', 2.5) + B(60, 24, 18, 18, '#f23d3d', 4) + L('M78 28q8 0 7 6t-7 5', '#f23d3d', 3.5) + O(69, 26, 7, 3, '#5a2b16') : B(18, 26, 40, 28, '#e4d3a8', 3) + P('M18 26l20 15 20-15z', '#cbb57f') + K(74, 38, 10, '#ffc400') + K(74, 38, 6, '#e0a000'));
  const kammerl = () => B(8, -6, 84, 96, '#4a2f24', 5) + B(14, 0, 72, 88, '#a2623a', 3) + B(20, 6, 60, 46, '#1c1330', 3) + B(20, 58, 60, 24, '#8a5030', 3) + K(76, 60, 4.5, '#ffc400');
  const gitter = () => [32, 44, 56, 68].map((x) => L(`M${x} 6V52`, '#c3ccd8', 4)).join('') + L('M20 29H80', '#c3ccd8', 3);
  const platte = (an) => B(16, 22, 68, 62, '#00000040', 8) + B(16, an ? 22 : 16, 68, 60, an ? '#12b76a' : '#ffc400', 8) + B(26, an ? 31 : 25, 48, 42, an ? '#0b9456' : '#e0a000', 5) + `<g transform="translate(50 ${an ? 52 : 46})">${L('M-11 0h22M0-9v18', '#fff', 5, 'transform="rotate(45)"')}</g>`;
  const auto = () => {
    return `<g>${B(4, 78, 232, 10, '#00000040', 5)}${P('M6 14Q6 6 14 6H168Q190 6 200 28L208 44 228 50Q236 52 236 60V78H6Z', '#f7efdd')}${P('M6 56H236V78H6Z', '#e2674a')}${P('M170 14H176Q188 14 195 30L201 43H170Z', '#7fc4e8')}${B(160, 14, 4, 60, '#d8ccb0')}<text x="82" y="31" class="autotext" fill="${T}">Putzerei</text><text x="82" y="48" class="autotext" fill="${T}">Rein &amp; Raus</text>${K(52, 78, 17, T) + K(52, 78, 8, '#c3ccd8') + K(194, 78, 17, T) + K(194, 78, 8, '#c3ccd8')}${B(228, 56, 8, 9, '#ffe14d', 2)}</g>`;
  };

  /* ---------- Zeichen für Knöpfe und Anzeigen, 24 x 24 ---------- */
  const Z = {
    menue: L('M4 7h16M4 12h16M4 17h16', 'currentColor', 2.8), pfeil: L('M14 5l-7 7 7 7', 'currentColor', 3.2), zurueck: L('M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10H9', 'currentColor', 2.8),
    schritt: P('M8 3c3 0 4 3 3 6-.6 2-1 3-3 3s-3-1-3.500-3C4 6 5 3 8 3zM5.500 13.500h5c0 2.500-1 3.500-2.500 3.500s-2.500-1-2.500-3.500zM16.500 7c3 0 4 3 3.200 6-.5 2-1.200 3-3 3s-3-1-3.400-3c-.6-3 .2-6 3.200-6zM14 17.500h5c0 2.500-1 3.500-2.500 3.500S14 20 14 17.500z', 'currentColor'),
    pfiff: P('M3 9h9l8-3v5l-4 1.500A6 6 0 1 1 5 14.500V13H3z', 'currentColor') + K(10, 15, 2, '#fff') + L('M8 5V2.500M12 5l1.500-2.500M4.500 5.500L3 3.500', 'currentColor', 2),
    glocke: P('M12 2.500c-5 0-6.500 4-6.500 8 0 4-2 5-2.500 7h18c-.5-2-2.500-3-2.500-7 0-4-1.500-8-6.500-8zM9.500 19a2.500 2.500 0 0 0 5 0z', 'currentColor'),
    stern: P('M12 2l3 6.600 7 .8-5.200 4.900 1.400 7.100L12 17.900 5.800 21.400l1.400-7.100L2 9.400l7-.8z', 'currentColor'),
    tresor: B(3, 3, 18, 17, 'currentColor', 3) + K(12, 11.5, 5, '#fff') + L('M12 11.500V8', 'currentColor', 2) + B(5, 20, 3, 2, 'currentColor') + B(16, 20, 3, 2, 'currentColor'), griff: P('M7 12V6.500a1.500 1.500 0 0 1 3 0V4.500a1.500 1.500 0 0 1 3 0V5.500a1.500 1.500 0 0 1 3 0v2a1.500 1.500 0 0 1 3 0V15c0 4-2.500 7-6.500 7-3 0-4.500-1.500-6-4L3 14c-.8-1.500 1-2.800 2.200-1.500z', 'currentColor'),
    gib: L('M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4', 'currentColor', 2.6), frei: P('M6 10V8a6 6 0 0 1 11.500-2.300l-2.600 1A3.200 3.200 0 0 0 8.800 8v2H19v11H5V10z', 'currentColor') + K(12, 15.5, 2, '#fff'),
    klammer: L('M8 7v10a4 4 0 0 0 8 0V6a3 3 0 0 0-6 0v10a1.200 1.200 0 0 0 3 0V8', 'currentColor', 2.2), mond: P('M15 3a9 9 0 1 0 6 13A8 8 0 0 1 15 3z', 'currentColor'),
    sonne: K(12, 12, 4.6, 'currentColor') + L('M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400', 'currentColor', 2.2), kroete: O(12, 14, 9, 7, 'currentColor') + K(7, 7, 3.6, 'currentColor') + K(17, 7, 3.6, 'currentColor') + K(7, 7, 1.6, '#fff') + K(17, 7, 1.6, '#fff') + L('M7 14.500q5 4 10 0', '#fff', 1.8),
    ohr: L('M7 9a5 5 0 1 1 9 3c-1.500 2-3 2.500-3 5a3 3 0 0 1-5.500 1.500M10 9.500a2 2 0 1 1 3.500 1.500', 'currentColor', 2.4),
  };
  const zeichen = (n, x = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${x}>${Z[n]}</svg>`;
  const allein = (inhalt, vb = '-36 -106 72 112', x = '') => `<svg viewBox="${vb}" aria-hidden="true" ${x}>${inhalt}</svg>`;

  /* ---------- Die Bank selbst: Böden, Wände, Türen ---------- */
  const BODEN = ['#8c4a5e', '#4d6795', '#a9764c', '#75639a', '#93563f'];
  function raeume(S) {
    const N = Array(S.N).fill(-1), a = [];
    for (let s = 0; s < S.N; s++) { if (N[s] >= 0) continue; const r = { nr: a.length, f: [] }; a.push(r); const q = [s]; N[s] = r.nr;
      while (q.length) { const p = q.pop(); r.f.push(p); for (let d = 0; d < 4; d++) if (Regeln.kante(S, p, d) === 0) { const z = Regeln.nach(S, p, d); if (z >= 0 && z < S.N && N[z] < 0) { N[z] = r.nr; q.push(z); } } } }
    let k = 0; const aus = Regeln.ausgaenge(S), gross = a.slice().sort((x, y) => y.f.length - x.f.length)[0];
    a.forEach((r) => { r.art = r.f.some((p) => 'SV'.includes(S.feld[p])) && r.f.length < 14 ? 'stahl' : r.f.some((p) => aus.includes(p)) || r === gross ? 'marmor' : 'teppich'; r.farbe = BODEN[k % BODEN.length]; if (r.art === 'teppich') k++; });
    return a;
  }
  function boden(S) {
    let s = ''; for (const r of raeume(S)) for (const p of r.f) { const x = p % S.w, y = (p - x) / S.w, X = x * 100, Y = y * 100, g = (x + y) % 2;
      s += r.art === 'marmor' ? B(X, Y, 101, 101, g ? '#5f9a8c' : '#6ba697') : r.art === 'stahl' ? B(X, Y, 101, 101, g ? '#66778a' : '#6d7f92') + [[12, 12], [88, 12], [12, 88], [88, 88]].map(([a, b]) => K(X + a, Y + b, 3, '#55657a')).join('') : B(X, Y, 101, 101, r.farbe) + P(`M${X + 50} ${Y + 40}l10 10-10 10-10-10z`, '#ffffff14') + P(`M${X} ${Y - 10}l10 10-10 10-10-10z`, '#ffffff14'); }
    return s;
  }
  const OBEN = '#f2e6c9', VORN = '#bfa87a';
  function waende(S) {
    let hin = '', senk = '';
    const h = (X, Y, w) => B(X, Y - 20, w, 14, OBEN) + B(X, Y - 6, w, 12, VORN), v = (X, Y, l) => B(X - 7, Y, 14, l, OBEN);
    for (let y = 0; y <= S.h; y++) for (let x = 0; x < S.w; x++) { const k = y === 0 ? 1 : S.unten[(y - 1) * S.w + x], X = x * 100, Y = y * 100; if (k === 1) hin += h(X - 7, Y, 114); else if (k > 1) hin += h(X - 7, Y, 23) + h(X + 84, Y, 23) + (k === 2 && y < S.h ? B(X + 16, Y - 8, 68, 10, '#00000024') : '') + (k === 4 ? `<g class="tuer">${B(X + 14, Y - 26, 72, 32, '#8a4a22', 3) + B(X + 20, Y - 21, 28, 21, '#a8602f', 2) + B(X + 52, Y - 21, 28, 21, '#a8602f', 2) + K(X + 76, Y - 9, 5, '#ffc400')}</g>` : ''); }
    for (let y = 0; y < S.h; y++) for (let x = 0; x <= S.w; x++) { const k = x === 0 ? 1 : S.rechts[y * S.w + x - 1], X = x * 100, Y = y * 100; if (k === 1) senk += v(X, Y - 20, 114); else if (k > 1) senk += v(X, Y - 20, 34) + B(X - 7, Y + 14, 14, 10, VORN) + v(X, Y + 82, 14) + (k === 2 ? B(X - 5, Y + 24, 10, 58, '#00000024') : '') + (k === 4 ? `<g class="tuer">${B(X - 9, Y + 8, 18, 80, '#8a4a22', 3) + B(X - 5, Y + 14, 10, 66, '#a8602f', 2) + K(X, Y + 68, 4.5, '#ffc400')}</g>` : ''); }
    return hin + senk;
  }
  /** Laserstrahlen quer durch die Türen. */
  function laser(S) {
    let s = ''; for (let p = 0; p < S.N; p++) { const x = p % S.w, X = x * 100, Y = (p - x) / S.w * 100;
      if (S.rechts[p] === 3) s += [32, 48, 64, 78].map((d) => L(`M${X + 90} ${Y + d}H${X + 110}`, '#ff2d3f', 5)).join('') + L(`M${X + 100} ${Y + 22}V${Y + 84}`, '#ff8a94', 5);
      if (S.unten[p] === 3) s += [0, 1, 2].map((i) => L(`M${X + 16} ${Y + 84 + i * 9}H${X + 84}`, '#ff2d3f', 4.5)).join(''); }
    return s;
  }
  /** Lichtkegel einer Lampe, auf ihre beleuchteten Felder zugeschnitten. */
  function strahl(S, p, dir, felder, farbe, id) {
    if (!felder.length) return ''; const x = p % S.w * 100 + 50, y = Math.floor(p / S.w) * 100 + 50, weit = Math.max(...felder.map((q) => Math.abs(q % S.w - p % S.w) * (dir % 2) + Math.abs(Math.floor(q / S.w) - Math.floor(p / S.w)) * (1 - dir % 2))), l = weit * 100 + 50;
    const F = felder.map((q) => B(q % S.w * 100, Math.floor(q / S.w) * 100, 100, 100, '#000')).join('');
    return `<clipPath id="${id}">${F}${B(x - 50, y - 50, 100, 100, '#000')}</clipPath><g clip-path="url(#${id})">${felder.map((q) => B(q % S.w * 100 + 3, Math.floor(q / S.w) * 100 + 3, 94, 94, farbe, 10)).join('').replace(/\/>/g, ' opacity=".34"/>')}<path d="M-13 -14L-150 ${-l}Q0 ${-l - 24} 150 ${-l}L13 -14Z" fill="${farbe}" opacity=".46" transform="translate(${x} ${y}) rotate(${dir * 90})"/></g>`;
  }
  window.Bild = { P, L, K, B, O, finger, tarnung, ding, wache, sterne, dackel, robo, kamera, tresor, vitrine, tisch, kammerl, gitter, platte, auto, zeichen, allein, boden, waende, laser, strahl, schatten };
})();
