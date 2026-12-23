/* Die vier Barone, die Kuriositäten und der Sack, alles als SVG-Text. */
(() => {
  const TINTE = '#3a1238', HAUT = '#ffd9bd', ROT = '#f4a08f';
  const ROCK = ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a'], DUNKEL = ['#b81f2c', '#1743b8', '#d99400', '#0a8049'];
  const strich = (d, w = 4, c = TINTE) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const f = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const o = (x, y, r, c, ry) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry || r}" fill="${c}"/>`;

  const HINTEN = [
    // Rot: gepuderte Seitenlocken
    o(30, 78, 12, '#fff') + o(28, 96, 11, '#f1e2ee') + o(88, 82, 9, '#f1e2ee') + f('M30 60h60v24H30z', '#fff'),
    // Blau: Turmfrisur
    f('M26 100C10 74 20 14 60 8c36-4 48 40 38 84z', '#e6dcff') + strich('M34 34q24-14 52 0M28 54q12-8 18-6M27 74q8-4 12-3', 4, '#bfb0ea') + o(24, 94, 10, '#e6dcff') + o(98, 92, 9, '#d2c4f5'),
    // Gelb: Lockenberg
    [[30, 46], [44, 28], [64, 22], [84, 30], [94, 48], [24, 66], [22, 86], [28, 104], [97, 68], [97, 88]].map(([x, y]) => o(x, y, 15, '#8a4a2f')).join('') + f('M34 40h54v50H34z', '#8a4a2f') + [[30, 44], [44, 26], [64, 20], [24, 64], [22, 84]].map(([x, y]) => strich(`M${x - 6} ${y}q6-8 12 0`, 3, '#b36b48')).join(''),
    // Grün: Zopf mit Schleife
    f('M34 50h54v36H34z', '#e2782c') + f('M34 78c-20 6-22 24-14 40 8-4 10-20 20-26z', '#e2782c') + f('M14 92l14 5-4 12-14-4z', TINTE),
  ];
  const VORN = [
    f('M18 46c10-26 74-30 88-2-10-6-20-8-44-8s-36 4-44 10z', '#7a1230') + f('M12 48c26-16 74-18 100-2-6-22-22-34-50-34S18 26 12 48z', '#b81f2c') + strich('M16 46c26-14 68-16 92-2', 4, '#ffc94a') + o(36, 30, 7, '#ffc94a') + strich('M76 88q8-8 16-2 6 2 8-4M74 88q-10-7-18 0-6 3-9-3', 5),
    f('M36 52c8-16 40-20 50-2-16-6-34-6-50 2z', '#e6dcff') + f('M44 12h34l-7 10H52z', '#a8562c') + f('M59-14v24M59-14', TINTE) + f('M61-14c12 4 14 14 13 22H61zM57-9c-8 5-11 11-11 17h11z', '#fff') + strich('M59-16v27', 3) + o(54, 84, 2.2, TINTE),
    f('M34 54c4-18 44-24 54-2-10-6-18-8-26-6-10 0-20 2-28 8z', '#8a4a2f') + `<circle cx="80" cy="64" r="11.500" fill="#cdf3ff" fill-opacity=".45" stroke="#d99400" stroke-width="3.500"/>` + strich('M80 76c0 16-6 24-14 30', 2.5, '#d99400'),
    f('M26 48l70-2-8-34c-18-8-40-6-52 2z', '#0a8049') + f('M20 46c24-8 60-8 82-2l-2 9c-26-7-54-7-78 1z', '#064f2e') + f('M34 18C20 4 6 6 0 0c0 18 14 32 34 30z', '#fff') + strich('M34 26C22 20 12 12 6 6', 2.5, '#c9b6c6') + f('M58 98c4 18 18 18 24 0-8 4-16 4-24 0z', '#e2782c') + strich('M76 87q9-7 18-3M74 87q-8-7-17-2', 5, '#b3531a'),
  ];

  /** seat 0 bis 3, nase: Zahl der aufgeflogenen Lügen, miene: ruhig | froh | schock | frech, tick: Name eines Ticks. */
  function baron(seat, { nase = 0, miene = 'ruhig', tick = '' } = {}) {
    const L = 13 + Math.min(nase, 9) * 8, sp = 84 + L, y = 74 - Math.min(nase, 9) * 1.5;
    const auge = miene === 'schock' ? o(62, 63, 8, '#fff') + o(80, 63, 8, '#fff') + o(63, 63, 3, TINTE) + o(81, 63, 3, TINTE)
      : miene === 'froh' ? strich('M56 65q6-8 12 0M75 65q6-8 12 0')
      : `<g class="aug">${o(62, 64, 6.5, '#fff') + o(80, 64, 6.5, '#fff')}<g class="pup">${o(64, 64, 3.6, TINTE) + o(82, 64, 3.6, TINTE)}</g></g>`;
    const braue = miene === 'schock' ? strich('M55 50q6-5 12-2M76 48q6-2 11 3', 3.5) : miene === 'frech' ? strich('M54 55l13 3M76 58l12-5', 3.5) : `<g class="brau">${strich('M55 54q6-4 12-1M76 53q6-3 11 1', 3.5)}</g>`;
    const mund = tick === 'pfeift' ? o(72, 95, 4, TINTE, 5) : miene === 'schock' ? o(72, 97, 7, TINTE, 8) + o(72, 101, 4, '#f2566a', 3.5) : miene === 'froh' || miene === 'frech' ? f('M60 92q13 5 26-1-3 14-13 14t-13-13z', TINTE) + f('M66 102q7-4 13-1-6 6-13 1z', '#f2566a') : strich('M64 96q8 4 16-1');
    const extra = tick === 'schwitzt' ? `<g class="tropf">${f('M42 44c-6 9-6 14 0 14s6-5 0-14z', '#4fc3ff')}</g><g class="tropf zwei">${f('M95 42c-5 8-5 12 0 12s5-4 0-12z', '#4fc3ff')}</g>`
      : tick === 'pfeift' ? `<g class="note">${strich('M104 104v-18l12-3v17', 3.5, '#fff') + o(100, 104, 5, '#fff', 4) + o(112, 101, 5, '#fff', 4)}</g>` : '';
    return `<svg class="baron t-${tick}" viewBox="0 -18 124 156" aria-hidden="true">
      ${HINTEN[seat]}
      ${f('M6 140c2-26 22-34 54-34s52 8 54 34z', ROCK[seat]) + f('M44 106h34l-17 32z', '#fff') + f('M50 112q11 8 22 0l4 14q-15 10-30 0z', '#f1e2ee') + f('M44 106L26 114l24 26h10zM78 106l18 8-24 26H61z', DUNKEL[seat])}
      ${f('M36 62c0-20 12-28 28-28s28 10 28 30-10 44-27 44-29-22-29-46z', HAUT) + o(50, 80, 7, ROT, 5) + auge + braue + mund}
      <g class="nase"><path d="M85 65C${88 + L * .5} ${y - 5} ${sp - 6} ${y - 8} ${sp} ${y - 5}c6 3 5 11-2 12C${sp - 8} ${y + 8} ${86 + L * .3} 86 84 83c-10 1-11-17 1-18z" fill="${ROT}"/>${o(sp - 1, y - 2, 2.4, '#ffd3c6')}</g>
      ${VORN[seat]}${extra}
    </svg>`;
  }

  const STERN = 'M0-10L2.900-4 9.500-3.100 4.700 1.500 5.900 8.100 0 5-5.900 8.100-4.700 1.500-9.500-3.100-2.900-4z';
  const funkel = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-10Q1-1 10 0 1 1 0 10-1 1-10 0-1-1 0-10z" fill="#fff"/>`;
  const ente = (x, y, c) => `<g transform="translate(${x} ${y})">${f('M-20 2c8 14 34 14 38-4 1-6-4-8-8-6-10 4-20-2-30 10z', c) + o(16, -10, 9, '#0a8049') + f('M23-12l12 3-11 4z', '#ff9d2e') + o(18, -12, 1.8, '#fff') + strich('M-8 4q8 6 16-2', 3, TINTE)}</g>`;
  const pferd = (c, d) => f('M30 128l4-46c2-18 14-26 34-26 8-22 20-32 36-34l2-10 8 8c10 8 18 22 24 34 2 8-8 14-14 8l-14-8c-4 20-6 34-10 40l6 34H92l-6-30H52l-6 30z', c) + f('M66 56c8-24 20-36 38-40-14 12-20 26-22 44z', d);

  const DING = {
    kugel: () => strich('M14 118l26-14M8 94l24-8M26 138l22-18', 6, '#f58fb6') + o(92, 82, 46, '#4a3b66') + f('M138 82a46 46 0 0 1-78 33c40 10 66-20 62-62a46 46 0 0 1 16 29z', '#2e2145') + o(74, 62, 13, '#8d7bb3', 9) + o(118, 40, 11, '#ffc94a') + strich('M120 32q4-18 18-14', 5, '#a8562c') + funkel(142, 18, 1.5),
    hirsch: () => strich('M66 66C50 50 52 30 40 20M56 42L36 40M94 66c16-16 14-36 26-46M104 42l20-2', 7, '#8a4a2f') + [[40, 20], [32, 40], [58, 28], [120, 20], [128, 40], [102, 28], [80, 22], [68, 40], [92, 40]].map(([x, y]) => o(x, y, 13, '#3fae62')).join('') + [[36, 24], [60, 34], [84, 26], [100, 36], [126, 26], [30, 44], [124, 46]].map(([x, y]) => o(x, y, 5, '#f23d3d')).join('') + f('M52 74c0-14 56-14 56 0 0 20-12 34-14 54-2 12-26 12-28 0-2-20-14-34-14-54z', '#c97a45') + f('M52 74c-16-6-24-2-26 4 8 8 18 8 28 4zM108 74c16-6 24-2 26 4-8 8-18 8-28 4z', '#a8562c') + o(80, 128, 11, TINTE, 8) + o(67, 90, 5, TINTE) + o(93, 90, 5, TINTE),
    pferd: () => `<g transform="translate(20 0)">${pferd('#f4ead9', '#8a4a2f')}</g>` + f('M44 50h16v84H44z', '#f9bcd3') + f('M60 60c-7 8 7 14 0 24s7 14 0 22v-46z', '#e4483d') + strich('M58 72C36 74 28 96 26 126M58 84C44 88 40 108 39 130', 6, '#4fc3ff') + o(32, 138, 24, '#4fc3ff', 7) + o(123, 40, 3.8, TINTE),
    turm: () => f('M54 150V92l26-42 26 42v58z', '#d8c7ef') + f('M80 26l34 68H46z', '#5a6fd6') + f('M80 26l34 68H88z', '#3f51b0') + strich('M80 28V6M72 13h16', 5, '#ffc94a') + `<g transform="translate(66 38) scale(.52)">${pferd('#a8562c', '#5e2a14')}${o(123, 40, 5, '#fff')}</g>` + strich('M82 24q24 20 44 30', 4, TINTE) + f('M70 150v-20a10 10 0 0 1 20 0v20z', TINTE) + o(20, 150, 40, '#fff', 14) + o(136, 152, 40, '#fff', 14),
    enten: () => strich('M8 124C40 130 40 92 66 94s34-10 46-34 24-26 40-36', 4, '#fff') + ente(34, 116, '#c9905a') + ente(76, 82, '#e8b98a') + ente(114, 44, '#c9905a') + f('M8 120l-6 12 14 2z', '#f2566a'),
    hase: () => f('M60 70C46 44 42 18 54 14s18 24 18 50zM78 64C76 36 84 12 94 16s6 32-4 54z', '#d9cdee') + f('M61 60c-8-18-9-34-5-36s9 18 9 34z', '#f58fb6') + o(66, 82, 26, '#efe6fb') + o(100, 100, 42, '#efe6fb', 26) + o(144, 92, 10, '#fff') + strich('M70 118l-8 22M84 122l-4 22M104 122l4 22M122 118l10 20', 10, '#efe6fb') + strich('M82 78l-14-26M102 74l-2-26M118 78l12-24M132 86l18-18', 9, '#c3b2e0') + o(56, 78, 4.5, TINTE) + f('M40 84l8-3v7z', '#f2566a') + strich('M46 92q8 6 14 0', 3.5),
    horn: () => `<path d="M34 62a34 34 0 1 1 20 60" fill="none" stroke="#d99400" stroke-width="15"/><path d="M34 62a34 34 0 1 1 20 60" fill="none" stroke="#ffc94a" stroke-width="9"/>` + f('M60 112l-44 10 10 32 42-24z', '#ffc94a') + o(20, 138, 8, '#d99400', 17) + strich('M36 66l-16-18', 9, '#d99400') + f('M30 90l7 26 7-24zM58 38l6 28 8-27zM88 60l6 30 8-28zM56 130l6 24 8-28z', '#aeeaff') + strich('M118 60V30l20-5v28', 5, '#fff') + o(111, 61, 8, '#fff', 6) + o(131, 54, 8, '#fff', 6),
    zopf: () => o(80, 152, 66, '#7da35c', 16) + o(48, 148, 9, '#5d8242', 4) + o(116, 154, 12, '#5d8242', 4) + strich('M80 140V48', 30, '#8a4a2f') + [58, 78, 98, 118].map((y) => f(`M65 ${y}q15 18 30 0v10q-15 18-30 0z`, '#b36b48')).join('') + f('M80 40L50 22v34zM80 40l30-18v34z', '#f23d3d') + o(80, 40, 9, '#b81f2c') + f('M58 22c0-16 44-16 44 0l-8 12H66z', HAUT) + strich('M70 12v12M80 10v13M90 12v12', 3, '#e0a184'),
    bohne: () => o(110, 36, 28, '#ffe9a8') + o(100, 28, 5, '#f0cf73') + o(118, 46, 7, '#f0cf73') + strich('M50 150C20 120 84 112 56 84S74 60 98 50', 9, '#2f9c55') + f('M48 128c-24 4-34-8-36-18 18-4 32 2 36 18zM68 108c22 6 34-4 38-14-18-6-32 0-38 14zM54 80C34 80 26 68 26 58c16 0 28 8 28 22z', '#5fd085') + o(52, 152, 34, '#a8562c', 10) + funkel(26, 30, 1.2) + funkel(146, 84, .9),
    rohr: () => f('M36 118L118 36l22 34-86 60z', '#ffc94a') + f('M54 130l86-60-10-16-84 72z', '#d99400') + `<ellipse cx="130" cy="52" rx="13" ry="26" transform="rotate(-33 130 52)" fill="#a8562c"/><ellipse cx="131" cy="52" rx="8" ry="19" transform="rotate(-33 131 52)" fill="${TINTE}"/>` + f('M46 96c-22-8-38 8-34 28 4 18 22 24 30 12 4-8 12-10 14-20 1-8-2-17-10-20z', HAUT) + strich('M24 122c-2-14 8-18 16-14 6 4 2 12-4 14', 4, '#e0a184') + strich('M146 26q8 6 9 16M134 14q6 1 10 4', 4.5, '#fff'),
    schatz: () => f('M18 84h124v56H18z', '#a8562c') + f('M18 84c0-40 124-40 124 0z', '#c97a45') + f('M26 84c0-12 108-12 108 0z', TINTE) + [[40, 80], [58, 74], [78, 72], [98, 74], [118, 80], [68, 82], [90, 83]].map(([x, y]) => o(x, y, 11, '#ffc94a') + o(x, y, 6, '#ffe39a')).join('') + f('M18 86h124v11H18z', '#ffc94a') + f('M68 88h24v26H68z', '#ffc94a') + o(80, 98, 4.5, TINTE) + f('M78 98h4v11h-4z', TINTE) + f('M106 60l10-14 10 14-10 12z', '#4fc3ff') + funkel(34, 48, 1.3) + funkel(130, 34, 1),
    beil: () => f('M150 78A66 66 0 1 1 84 12a52 52 0 0 0 66 66z', '#ffe9a8') + f('M150 78A66 66 0 0 1 36 126c50 12 84-10 96-50 6 2 12 3 18 2z', '#f0cf73') + strich('M54 124L112 30', 10, '#a8562c') + f('M92 30c18-18 40-14 54-2-14 8-16 26-10 40-20 0-36-8-42-22z', '#eef3ff') + f('M146 28c-14 8-16 26-10 40-4 0-8 0-12-1-4-14-2-32 12-46 4 2 7 4 10 7z', '#aebbe0') + funkel(120, 42, 1.4) + funkel(28, 30, 1),
  };
  const ding = (id) => `<svg class="ding" viewBox="0 0 160 160" aria-hidden="true">${DING[id]()}</svg>`;
  const stern = '<svg class="stern" viewBox="-11 -11 22 22" aria-hidden="true"><path d="' + STERN + '" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  const muenze = '<svg class="muenze" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="11" fill="#c97f00"/><circle r="11" cy="-1.500" fill="#ffc94a"/><circle r="6.500" cy="-1.500" fill="#ffe39a"/></svg>';
  const stein = '<svg class="muenze" viewBox="-12 -12 24 24" aria-hidden="true"><path d="M-11 4C-12-5-5-11 2-10s10 7 9 13-6 8-12 8-9-2-10-7z" fill="#75688c"/><path d="M-7 0C-6-6-1-8 3-7c-3 1-6 3-10 7z" fill="#a99cc0"/></svg>';
  /** inhalt: '' (zu), 'gold' oder 'stein' (offen). */
  function sack(inhalt) {
    const voll = inhalt === 'gold' ? [[42, 40], [58, 34], [74, 40], [50, 30], [66, 28]].map(([x, y]) => o(x, y, 9, '#ffc94a') + o(x, y, 5, '#ffe39a')).join('') : inhalt === 'stein' ? [[42, 40], [59, 35], [76, 40], [50, 29], [68, 28]].map(([x, y], i) => o(x, y, 10, i % 2 ? '#8c7fa6' : '#75688c', 8.500)).join('') : '';
    return `<svg class="sack" viewBox="8 6 102 112" aria-hidden="true">${inhalt ? voll + f('M34 42c8 7 42 7 50 0 2 10 26 30 22 54-2 22-92 22-94 0-4-24 20-44 22-54z', '#c98a56') + f('M34 42c8 7 42 7 50 0l2 8c-10 7-44 7-54 0z', '#a8673a') : f('M40 14q19 12 38 0l-8 22H48z', '#c98a56') + f('M46 38c-10 8-36 32-32 58 2 22 88 22 90 0 4-26-20-50-32-58z', '#c98a56') + strich('M44 37h30', 7, '#f23d3d')}${strich('M30 78q-6 10-4 20', 5, '#e0a878')}</svg>`;
  }
  window.Figuren = { baron, ding, stern, muenze, stein, sack, ROCK, TICKS: ['schwitzt', 'pfeift', 'zwinkert', 'zuckt'] };
})();
