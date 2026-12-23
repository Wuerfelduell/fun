/* Alle Bilder als SVG: die vier Haie, vierzehn Häuser aus versunkenem Gerümpel und die Sonderfelder. Licht von links oben. */
(() => {
  const T = '#2b1145', LICHT = '#ffe27a';
  const FARBEN = ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a'], DUNKEL = ['#c0202f', '#1a4fd0', '#dc9200', '#0a7a47'];
  const NAMEN = ['Hammerhai', 'Blauhai', 'Zitronenhai', 'Sägehai'];
  const l = (d, w = 4, c = T) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const p = (d, c) => `<path d="${d}" fill="${c}"/>`, o = (x, y, r, c, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}"/>`;
  const q = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const auge = (x, y, r = 7) => `<g class="auge">${o(x, y, r, '#fff')}${o(x + r * .3, y, r * .52, T)}</g>`;
  const zähne = '<path d="M80 47c12 5 22 3 31-4l-3 8-5-3-3 7-5-4-4 6-4-6-4 3z" fill="#fff"/>';

  // Kopfteile je Art: Augen, Hut und was sonst vorne dran ist
  const ART = [
    (c, d) => q(90, 6, 17, 56, d, 8) + q(88, 4, 16, 56, c, 8) + auge(96, 12, 7.5) + auge(97, 51, 6) + l('M85 5l15-3', 5) + p('M66 47c7 7 16 8 23 4l-2 7-5-3-3 6-4-6-5 2z', '#fff'),
    (c, d) => p('M100 22c14 2 21 9 21 14 0 6-8 9-18 9z', c) + auge(89, 32) + l('M79 21l17 5', 5) + zähne + p('M66 17c0-20 26-24 31-3l1 5-32 3z', T) + p('M59 25c12-8 32-12 46-7 3 5-2 6-6 5-12-2-22 0-33 5-5 2-9 1-7-3z', T) + p('M67 13l30-4 1 5-31 4z', '#ff8fb8'),
    (c, d) => auge(89, 32, 9) + `<circle cx="90" cy="32" r="12" fill="none" stroke="${T}" stroke-width="3.5"/>` + l('M82 41q-6 14-14 18', 2.5) + l('M76 17q8-5 17-1', 5) + zähne + p('M50 7l25-6 3 17-24 5z', d) + p('M44 27c12-9 29-13 42-10 1 4-2 5-6 5-11 0-20 3-29 8-5 2-9 0-7-3z', d),
    (c, d) => p('M105 27l44-3q4 4 0 8l-42 6z', '#dfe8ee') + p('M112 26l3-7 4 7zM123 25l3-7 4 7zM134 25l3-7 4 7zM112 37l4 7 3-8zM123 36l4 7 3-8zM134 34l4 7 3-8z', '#dfe8ee') + auge(88, 31) + l('M78 24q9 0 17-6', 5) + zähne,
  ];
  /** Ein Hai von der Seite, schaut nach rechts. kopf = nur der Kopf für die Leiste. */
  function hai(i, kopf) {
    const c = FARBEN[i], d = DUNKEL[i];
    return `<svg viewBox="${kopf ? '50 -8 74 74' : '0 -8 152 86'}" class="hai" aria-hidden="true">
      <g class="flosse">${p('M24 42L3 16q16 4 27 17zM24 42L8 68q15-4 25-17z', d)}</g>${p('M50 20Q54 0 68-4q-3 11 6 20z', d)}
      ${p('M16 42C32 22 60 12 86 16c16 3 26 11 28 19 2 9-4 12-10 16-10 7-22 13-42 13-20 0-36-8-46-22z', c)}
      ${p('M24 49c24 8 54 8 88-6-4 6-10 9-14 12-10 6-20 9-36 9-16 0-29-6-38-15z', '#fff3e0')}
      ${l('M66 32q-4 7 0 14M59 33q-4 7 0 13', 3, d)}${p('M54 47q-2 18-20 28 22 2 34-20z', d)}
      ${ART[i](c, d)}</svg>`;
  }
  const fenster = (x, y, w = 9, h = 9) => q(x, y, w, h, T, 2) + q(x + 1.8, y + 1.8, w - 3.6, h - 3.6, LICHT, 1), bull = (x, y, r = 7) => o(x, y, r, T) + o(x, y, r * .62, LICHT);
  const tür = (x, y = 70, w = 12, c = '#7a3b2e') => `<path d="M${x} 88V${y + 6}a${w / 2} ${w / 2} 0 0 1 ${w} 0V88z" fill="${T}"/><path d="M${x + 2} 88V${y + 6.5}a${w / 2 - 2} ${w / 2 - 2} 0 0 1 ${w - 4} 0V88z" fill="${c}"/>`;
  // Häuser: 100 breit, stehen auf y = 88
  const HAUS = {
    dose: () => p('M26 26h48v58q-24 8-48 0z', '#e8eef2') + p('M58 26h16v58q-8 3-16 4z', '#b9c6d2') + p('M26 38h48v32H26z', '#ff7b54') + p('M58 38h16v32H58z', '#d95a38') + o(50, 26, 24, '#f7fafc', 6) + p('M30 22L62 6q8 0 8 6L66 26z', '#c9d5df') + fenster(32, 45) + fenster(58, 45) + tür(44, 62),
    fass: () => p('M28 14h44q12 37 0 74H28q-12-37 0-74z', '#c47b3f') + p('M60 14h12q12 37 0 74H60q10-37 0-74z', '#985a2a') + p('M24 26h52l2 8H22zM22 66h56l-2 8H24z', '#5d6b7c') + o(50, 14, 22, '#e3a566', 4) + bull(50, 47, 9) + tür(44, 71),
    kanne: () => l('M76 44q18-4 14 14-4 12-16 14', 7, '#d9608f') + p('M26 62L6 40q0-6 8-6 8 8 16 12z', '#f58ab2') + o(51, 58, 30, '#ff9fc4', 30) + p('M60 30c28 6 30 54-4 58 14-14 16-42 4-58z', '#e2709d') + p('M32 34q19-16 38 0-19 8-38 0z', '#fff') + o(51, 21, 6, '#fff') + bull(38, 54, 6.5) + bull(64, 54, 6.5) + tür(45, 68),
    stiefel: () => p('M30 8h32v44q22 4 28 18 4 10 2 14H30z', '#a8643a') + p('M50 8h12v44q22 4 28 18 4 10 2 14H70c4-14-20-18-20-30z', '#824624') + q(28, 80, 66, 8, T, 3) + q(26, 6, 40, 11, '#d99058', 4) + l('M60 34h-9M61 43h-9M64 52l-9 2', 3, '#ffe9c9') + fenster(35, 26, 10, 11) + tür(37, 62, 13, '#ffc94a'),
    koffer: () => l('M40 26v-9q0-5 5-5h10q5 0 5 5v9', 6, '#6a3a22') + q(14, 25, 72, 63, '#2fa39a', 9) + p('M66 25h11q9 0 9 9v45q0 9-9 9H66z', '#1e7a75') + q(24, 25, 8, 63, '#ffd08a') + q(68, 25, 8, 63, '#e0a657') + fenster(38, 38, 10, 11) + fenster(53, 38, 10, 11) + tür(43, 62, 14, '#f2566a'),
    glas: () => q(24, 24, 52, 64, '#bdeee6', 12) + p('M62 24h2q12 0 12 12v40q0 12-12 12h-6q8-32 4-64z', '#84cfc8') + q(28, 10, 44, 15, '#f2566a', 4) + p('M60 10h8q4 0 4 4v7q0 4-4 4h-8z', '#bd2f47') + l('M32 36v22', 5, '#fff') + p('M38 88V62l14-12 14 12v26z', '#fff7e8') + p('M34 64l18-16 18 16-4 4-14-12-14 12z', '#8a4bd0') + tür(46, 70),
    uboot: () => l('M52 32V10h13', 6, '#5d6b7c') + q(34, 28, 34, 22, '#f0b400', 7) + p('M14 48L2 36v46l12-10z', '#c98d00') + p('M8 62q0-24 32-24h26q30 0 30 22 0 24-30 24H40Q8 84 8 62z', '#ffd23a') + p('M8 62q40 14 88-2 0 24-30 24H40Q8 84 8 62z', '#e0a200') + bull(34, 58, 8) + bull(56, 58, 8) + bull(77, 57, 7) + p('M24 82h52l5 6H19z', T),
    toaster: () => p('M32 26V8q9-7 18 0v18z', '#f0b469') + p('M52 26V13q9-7 17 0v13z', '#dd9648') + q(14, 24, 72, 58, '#dfe6ee', 15) + p('M66 24h5q15 0 15 15v28q0 15-15 15h-9q8-29 4-58z', '#a9b8c8') + q(22, 81, 12, 7, T) + q(66, 81, 12, 7, T) + q(84, 38, 10, 7, T, 3) + fenster(24, 40, 12, 11) + fenster(63, 40, 12, 11) + tür(43, 60, 14, '#2f86d6'),
    wasch: () => q(18, 10, 64, 78, '#f6f8fb', 7) + p('M70 10h5q7 0 7 7v64q0 7-7 7h-5z', '#c5cfdb') + q(24, 16, 22, 8, '#8fb4d9', 2) + o(62, 20, 4, '#f2566a') + o(73, 20, 3, T) + o(50, 50, 23, '#a9b8c8') + o(50, 50, 18, T) + o(50, 50, 15, '#69d2e7') + p('M36 54q7-6 14 0t14 0q-3 11-14 11T36 54z', '#fff') + tür(44, 72, 12, '#8fb4d9'),
    helm: () => q(20, 74, 60, 14, '#a8641e', 6) + p('M18 48q0-38 32-38t32 38q0 24-12 30H30Q18 72 18 48z', '#e59a3c') + p('M56 10q26 3 26 38 0 24-12 30H56q22-34 0-68z', '#b8701f') + o(48, 46, 19, '#ffd08a') + o(48, 46, 14, T) + o(48, 46, 11, LICHT) + l('M48 34v24M36 46h24', 3) + bull(75, 46, 5) + q(42, 5, 12, 8, '#a8641e', 3) + tür(43, 73, 11, '#2fa39a'),
    wrack: () => l('M40 54V4M66 54V14', 5, '#6a3a22') + p('M43 6q24 8 20 34-10-6-20-4z', '#fff') + p('M69 16q16 7 14 26-7-4-14-3z', '#e4dcef') + p('M37 5L22 11l15 5z', '#f23d3d') + p('M4 44l16 8h60l18-14q0 34-18 50H22Q6 74 4 44z', '#9a5a33') + p('M98 38q0 34-18 50H56q26-10 24-36z', '#73401f') + l('M9 62h80', 3, '#d99058') + bull(28, 71, 6) + bull(46, 71, 6) + bull(66, 71, 6),
    wanne: () => l('M78 40V14q0-8-9-8t-9 7', 5, '#8fa3bf') + o(30, 36, 11, '#fff') + o(46, 32, 13, '#e9f8ff') + o(62, 37, 9, '#fff') + p('M10 38h80q4 0 4 5l-2 3q0 36-24 36H32Q8 82 8 46l-2-3q0-5 4-5z', '#fdfdff') + p('M90 38q4 0 4 5l-2 3q0 36-24 36H54q26-6 26-44z', '#ccd3e6') + p('M22 80h12l-4 8h-8zM66 80h12v8h-8z', '#e0a200') + bull(28, 58, 6) + bull(68, 58, 6) + tür(43, 60, 14, '#f58ab2'),
    zelle: () => q(26, 8, 48, 80, '#e5352f', 5) + p('M62 8h7q5 0 5 5v75H62z', '#ad1c22') + p('M22 12q28-16 56 0v6H22z', '#ff6a5c') + q(33, 22, 34, 7, '#fff', 2) + [34, 47, 60].map((y) => fenster(33, y, 15, 11) + fenster(52, y, 15, 11)).join('') + q(33, 74, 34, 8, '#ad1c22', 2),
    klavier: () => q(12, 12, 76, 60, '#5b3a86', 5) + p('M72 12h11q5 0 5 5v55H72z', '#3f2465') + q(8, 8, 84, 8, '#7d55b3', 3) + fenster(22, 23, 14, 12) + fenster(43, 23, 14, 12) + fenster(64, 23, 14, 12) + q(4, 48, 92, 13, '#fff', 3) + [15, 25, 43, 53, 63, 81].map((x) => q(x, 48, 5, 8, T)).join('') + q(10, 60, 9, 28, '#3f2465') + q(81, 60, 9, 28, '#3f2465') + tür(43, 66, 14, '#ffc94a'),
  };
  const SONDER = {
    start: () => p('M50 82C18 82 4 56 8 34q10-6 16 2 2-18 14-20 8 0 12 8 4-8 12-8 12 2 14 20 6-8 16-2c4 22-10 48-42 48z', '#ff9fc4') + p('M62 16c12 2 14 20 14 20q6-8 16-2c4 22-10 48-42 48 18-14 20-44 12-66z', '#e2709d') + l('M50 76V32M42 74L28 42M58 74l14-32', 4, '#fff3f8') + o(50, 78, 9, '#fff'),
    post: () => `<g transform="rotate(24 50 50)">${q(41, 2, 18, 12, '#a8643a', 3)}${p('M42 12h16v16q14 8 14 22v32q0 8-8 8H36q-8 0-8-8V50q0-14 14-22z', '#8ee6b4')}${p('M58 28q14 8 14 22v32q0 8-8 8h-8q6-34 2-62z', '#4fbf88')}${q(37, 46, 24, 34, '#fff7e0', 3)}${l('M42 54h14M42 62h14M42 70h8', 3, '#c9a36a')}</g>`,
    haken: () => l('M56 2v18', 4, '#fff') + l('M56 28v32q0 20-18 20T20 62', 9, '#dfe8ee') + p('M14 64l5-20 14 14z', '#dfe8ee') + `<circle cx="56" cy="24" r="6" fill="none" stroke="#dfe8ee" stroke-width="5"/>` + l('M30 74q14 10 20-4 4-14 16-12t18-12', 9, '#ff7d8c') + o(84, 44, 8, '#ff7d8c') + o(82, 42, 2, T) + o(88, 43, 2, T),
    strudel: () => o(50, 50, 44, '#0b5f86') + l('M50 50q6-8 13 0t-6 17-26-6-2-30 38-8 16 40-34 22', 7, '#bdf3f3') + o(50, 50, 5, '#fff'),
    muschel: () => p('M6 48Q50 26 94 48q-4 38-44 40Q10 86 6 48z', '#8a4bd0') + p('M8 42Q12 6 50 6t42 36Q50 26 8 42z', '#b98af0') + p('M70 10q20 10 22 32-12-5-24-7z', '#8a4bd0') + l('M50 12v14M32 16l5 14M68 16l-5 14', 4, '#dcc4ff') + p('M12 48Q50 32 88 48 50 66 12 48z', T) + o(50, 48, 11, '#fff') + o(47, 45, 3.5, '#e5d8ff'),
  };
  const bild = (k) => (HAUS[k] || SONDER[k])();
  const svg = (k, kl = '') => `<svg viewBox="0 0 100 90" class="${kl}" aria-hidden="true">${bild(k)}</svg>`;
  /** Haus mit aufgestockten Etagen darunter. */
  const haus = (k, etagen, c = '#8a4bd0', d = '#5b2f96') => {
    let s = ''; for (let e = 0; e < etagen; e++) { const y = 88 - (e + 1) * 17; s += q(14, y, 72, 17, c) + q(68, y, 18, 17, d) + q(11, y - 1, 78, 4, '#fff') + [22, 45, 68].map((x) => fenster(x, y + 5, 10, 9)).join(''); }
    return s + `<g transform="translate(${etagen * 4} ${-17 * etagen + etagen * 7}) scale(${1 - etagen * .08})">${bild(k)}</g>`;
  };
  const kies = '<svg viewBox="0 0 24 20" class="kies" aria-hidden="true"><path d="M8 7C10 2 18 1 21 5s2 8-3 9-12-2-10-7z" fill="#93a4bd"/><path d="M1 13c0-5 6-8 11-6s6 9 1 11-12 0-12-5z" fill="#fff" stroke="#2b1145" stroke-width="1.6"/><path d="M5 12q2-3 5-2.500" stroke="#b9c6d8" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg>';
  const zahn = '<svg viewBox="0 0 20 20" class="zahn" aria-hidden="true"><path d="M2 3q8-3 16 0-1 10-9 16Q3 12 2 3z" fill="#fff" stroke="#2b1145" stroke-width="1.600" stroke-linejoin="round"/></svg>';
  const NEWS = {
    touristen: () => o(76, 20, 14, '#ffc400') + p('M6 88q44-14 88 0z', '#ecd29c') + l('M44 84L54 34', 5, '#8a5a34') + p('M12 44Q22 8 58 12t40 42Q80 40 70 48 58 34 42 42 26 34 12 44z', '#f2566a') + p('M58 12q-18 6-16 30 16-8 28 6 2-26-12-36z', '#fff') + p('M58 78l26-8 8 6-24 12z', '#2f86d6'),
    ebbe: () => p('M4 66q24-10 46 0t46 0v24H4z', '#ecd29c') + p('M4 80q12-6 24 0t24 0 24 0 20 0v10H4z', '#38b8c4') + `<g transform="translate(26 22) rotate(-14 26 20)">${p('M0 22q16-22 42-8l14-12-2 20 2 18-14-10Q16 42 0 22z', '#8fa3bf')}${o(12, 20, 5, '#fff')}${o(13, 21, 2.5, T)}</g>`,
    ausverkauf: () => q(46, 40, 8, 50, '#8a5a34') + q(8, 10, 84, 40, '#f2566a', 8) + q(14, 16, 72, 28, '#fff', 5) + l('M36 38l28-16', 6, '#f2566a') + o(36, 24, 5.5, '#f2566a') + o(64, 36, 5.5, '#f2566a'),
    bauboom: () => p('M14 62Q14 22 50 22t36 40z', '#ffc400') + p('M58 23q28 5 28 39H66q2-24-8-39z', '#dc9200') + q(4, 60, 92, 12, '#ffd84a', 6) + q(43, 14, 14, 40, '#ffe27a', 6),
    zahltag: () => p('M36 24h28l-6 12q30 16 26 40-2 14-34 14T16 76q-4-24 26-40z', '#c98a56') + p('M58 36q30 16 26 40-2 14-34 14 26-20 8-54z', '#a8673a') + q(36, 32, 28, 6, '#ffc94a', 3) + `<g transform="translate(30 50) scale(1.6)">${o(7, 12, 6.5, '#fff', 5)}${o(17, 8, 6, '#c7d3e3', 5)}</g>`,
    zahnfee: () => p('M26 40Q-2 20 6 12t28 22zM74 40q28-20 20-28T66 34z', '#c4eff0') + p('M24 26q26-12 52 0-4 38-26 62-22-24-26-62z', '#fff') + p('M60 21q10 1 16 5-4 38-26 62 14-34 10-67z', '#d6dcea') + o(41, 44, 4, T) + o(58, 44, 4, T) + l('M42 58q7 6 14 0', 3.5),
    sturm: () => p('M58 4L22 50h22l-8 38 42-52H54z', '#ffc400'),
  };
  const news = (k) => `<svg viewBox="0 0 100 90" aria-hidden="true">${NEWS[k]()}</svg>`;
  const AUGEN = [[], [[50, 50]], [[28, 28], [72, 72]], [[26, 26], [50, 50], [74, 74]], [[28, 28], [72, 28], [28, 72], [72, 72]], [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]]];
  const würfel = (n) => `<svg viewBox="0 0 100 108" class="würfel" aria-hidden="true">${q(2, 8, 96, 98, '#c9bfe0', 22)}${q(2, 2, 96, 96, '#fff', 22)}${AUGEN[n].map(([x, y]) => o(x, y, 9.5, T)).join('')}</svg>`;
  window.Figuren = { hai, haus, news, bild, svg, kies, zahn, würfel, FARBEN, DUNKEL, NAMEN, HAUS, SONDER };
})();
