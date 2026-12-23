/* Alle Bilder von Extrawurst als SVG: Essen, Gäste, Pannen und die sechs Orte. Flach, ohne Umriss, Gesichter in Tinte. */
(() => {
  const INK = '#2b1145';
  const ln = (d, w = 4, f = INK) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fl = (d, f) => `<path d="${d}" fill="${f}"/>`, kr = (x, y, r, f = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, el = (x, y, a, b, f = INK) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const auge = (x, y, r = 8, dx = 0, dy = 1) => kr(x, y, r, '#fff') + kr(x + dx, y + dy, r * .5);
  const svg = (box, x, k = '') => `<svg viewBox="${box}" class="${k}" aria-hidden="true">${x}</svg>`;

  /* ---------- Essen, je 44 x 44 ---------- */
  const wurst = (a, b, c, mehr = '') => `<g transform="rotate(-24 22 22)">${fl('M4 21c0-7 5-9 10-7 6 2 11 2 16 0 5-2 10 0 10 7s-5 10-10 10H14C8 31 4 28 4 21z', a)}${fl('M4 22c0 6 4 9 10 9h16c6 0 10-3 10-9-3 4-7 4-11 4H15c-4 0-9 0-11-4z', b)}${ln('M13 17l3 6M21 18l3 6M29 17l3 6', 2.6, c)}</g>${mehr}`;
  const D = {
    w: wurst('#d9672f', '#a8431a', '#7a2b10'),
    r: wurst('#ffb3b8', '#f08a94', '#ffdfe0'),
    k: wurst('#4a3a4e', '#2c1f33', '#7d6b82', ln('M14 8q-4-3 0-6M27 6q4-3 0-6', 2.4, '#8d7f96')),
    p: [8, 13, 18, 23, 28, 32].map((x, i) => `<rect x="${x}" y="${[9, 4, 8, 3, 7, 10][i]}" width="5" height="24" rx="1.5" fill="${i % 2 ? '#ffd23c' : '#f7b718'}" transform="rotate(${(i - 2.5) * 4} ${x + 2} 30)"/>`).join('') + fl('M6 20q16 7 32 0l-4 21H10z', '#f23d3d') + fl('M6 20q16 7 32 0l-1.200 6q-15 6-29.600 0z', '#fff'),
    l: fl('M28 3l5 1-6 14-4-1z', '#f23d3d') + fl('M9 10h26l-3 30q-10 3-20 0z', '#dff4ff') + fl('M10 17h24l-2.300 22q-9.700 3-19.400 0z', '#ffa51f') + kr(18, 26, 2.500, '#ffd98f') + kr(25, 32, 2, '#ffd98f') + fl('M14 14h3l1 22-3 1z', '#fff8'),
    s: fl('M4 25c0-11 8-16 18-16s18 5 18 16-8 11-18 11S4 36 4 25z', '#f2b35a') + fl('M5 28c2 7 8 8 17 8s15-1 17-8c-9 4-25 4-34 0z', '#cf8431') + ln('M22 12v11M13 15q3 4 9 8M31 15q-3 4-9 8', 2.600, '#cf8431'),
    t: fl('M19 3h6l2 9h-10z', '#c7203a') + fl('M12 16q0-5 5-5h10q5 0 5 5v21q0 4-4 4H16q-4 0-4-4z', '#f23d3d') + kr(22, 27, 7, '#fff') + kr(22, 28, 4.200, '#f23d3d') + ln('M22 23v-2', 2.400, '#12b76a'),
    m: fl('M19 3h6l2 9h-10z', '#c98500') + fl('M12 16q0-5 5-5h10q5 0 5 5v21q0 4-4 4H16q-4 0-4-4z', '#ffc400') + fl('M15 20h14v14H15z', '#fff') + ln('M18 30v-6l4 4 4-4v6', 2.600, '#a86a00'),
    g: `<g transform="rotate(38 22 22)">${fl('M13 14q0-11 9-11t9 11v16q0 11-9 11t-9-11z', '#5fae3a')}${fl('M25 3.500q6 2 6 10.500v16q0 9-6 10.700z', '#3f8527')}${[[18, 12], [23, 19], [17, 25], [23, 32]].map(([x, y]) => kr(x, y, 2, '#b8e08a')).join('')}</g>`,
    z: kr(22, 23, 17, '#c183d8') + kr(22, 23, 13.500, '#fff') + kr(22, 23, 9.500, '#dcb4ea') + kr(22, 23, 6, '#fff') + kr(22, 23, 2.500, '#c183d8'),
  };
  const ding = (d, k = '') => svg('0 0 44 44', D[d], 'ding ' + k);

  /** Wurst auf dem Grill: Farbe folgt der Garzeit. */
  const misch = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  function brät(art, p, q) { // p: 0 bis 1 bis gar, q: 0 bis 1 bis verkohlt
    const f = (a, b, c) => (q > 0 ? misch(b, c, q * q) : misch(a, b, p));
    if (art === 'grill') return svg('0 0 44 44', wurst(f('#ffb3b8', '#d9672f', '#4a3a4e'), f('#f08a94', '#a8431a', '#2c1f33'), f('#ffdfe0', '#7a2b10', '#7d6b82')));
    return svg('0 0 44 44', [5, 11, 17, 23, 29, 34].map((x, i) => `<rect x="${x}" y="${[12, 8, 13, 9, 12, 10][i]}" width="6" height="25" rx="2" fill="${f(i % 2 ? '#fff3c4' : '#f6e6a8', i % 2 ? '#ffd23c' : '#f7b718', i % 2 ? '#4a3a4e' : '#2c1f33')}" transform="rotate(${[-14, 9, -5, 12, -8, 10][i]} ${x + 3} 24)"/>`).join(''));
  }
  const glas = (p) => svg('0 0 44 60', fl('M8 8h28l-3 46q-11 4-22 0z', '#e8f7ff') + `<clipPath id="gl"><path d="M9 8h26l-3 45q-10 4-20 0z"/></clipPath><g clip-path="url(#gl)"><rect x="0" y="${54 - 42 * p}" width="44" height="60" fill="#ffa51f"/><rect x="0" y="${52 - 42 * p}" width="44" height="5" fill="#ffe3ad"/></g>` + fl('M13 12h3l1.500 38-3 1z', '#fff9'));
  const flamme = svg('0 0 60 60', `<g class="züngeln">${fl('M30 1c3 12 20 18 20 36 0 13-9 21-20 21S10 50 10 37c0-8 5-11 7-19 4 3 5 6 6 9 4-6 8-13 7-26z', '#ff5a2e')}${fl('M31 22c2 8 11 11 11 21 0 8-5 13-12 13s-12-5-12-12c0-5 3-7 4-11 2 2 3 3 4 5 3-4 5-9 5-16z', '#ffc93c')}</g>${kr(25, 45, 2.800) + kr(36, 45, 2.800)}${ln('M27 51q3.500 3 7 0', 2.600)}`, 'flamme');

  /* ---------- Gäste, je 120 breit, unten hinter der Theke ---------- */
  const rumpf = (f, d) => fl('M12 124c0-24 16-36 48-36s48 12 48 36z', f) + fl('M76 90c20 3 32 14 32 34H86c0-14-2-26-10-34z', d);
  const mund = { froh: ln('M48 73q12 10 24 0'), naja: ln('M50 75h20'), sauer: ln('M48 78q12-10 24 0') };
  const brauen = { froh: '', naja: '', sauer: ln('M36 40l15 6M84 40l-15 6', 5) };
  const HAUT = [['#ffd2b0', '#f0ae87'], ['#c98a5e', '#a86a42'], ['#8a5a3c', '#6c422a'], ['#ffe0c8', '#f2b99c'], ['#e6ac7c', '#c98a58']];
  const KLEID = [['#2b6cff', '#1a4fd0'], ['#12b76a', '#0b9456'], ['#ff7a1f', '#d4560a'], ['#8a5cf0', '#6a3cd0'], ['#f23d3d', '#c92636'], ['#ff7ac8', '#dd4fa3'], ['#3a8fa0', '#286c7a']];
  const HAAR = ['#3a2320', '#c65a1e', '#f4cf5a', '#6b4a35', '#d8d3e0', '#2b1145'];
  const kopf = (h) => el(60, 58, 30, 33, h[0]) + fl('M72 28c20 6 25 48 0 61 9-16 10-44 0-61z', h[1]);
  const FRISUR = [
    (f) => fl('M29 56c-6-34 20-40 34-36 20-2 32 14 27 36-3-12-8-18-16-20-14 6-32 4-45 20z', f),
    (f) => fl('M26 80C16 40 34 18 60 18s44 22 34 62c-6-2-8-10-8-24-8-4-14-10-18-18-6 8-20 14-34 16 0 14-2 24-8 26z', f),
    (f) => fl('M30 46c0-20 14-26 30-26s30 6 30 26c-6-6-54-6-60 0z', f) + fl('M22 46q38-12 76 0l-3 6q-35-9-70 0z', f) , // Kappe
    (f) => kr(36, 32, 12, f) + kr(52, 24, 13, f) + kr(70, 24, 13, f) + kr(85, 34, 12, f) + kr(30, 46, 8, f) + kr(91, 48, 8, f),
    () => ln('M52 26q4-6 8-6M60 26q4-6 9-5', 3, '#6b4a35'), // fast kahl
    (f) => fl('M52 28l4-22 6 10 7-9 3 21z', f) + fl('M34 40q8-14 26-14t26 14q-26-8-52 0z', f),
  ];
  const EXTRA = [() => '', () => ln('M38 55h16M66 55h16M54 55h12', 3), () => fl('M46 69q14-9 28 0-14 5-28 0z', '#6b4a35'), () => '', () => kr(39, 68, 5, '#ff8f7a88') + kr(81, 68, 5, '#ff8f7a88')];
  const G = {
    gast(l, n) { const h = HAUT[n % 5], k = KLEID[(n >> 3) % 7], f = HAAR[(n >> 6) % 6], i = (n >> 9) % 6; return rumpf(...k) + kopf(h) + auge(46, 55) + auge(74, 55) + brauen[l] + mund[l] + FRISUR[i](i === 2 ? KLEID[(n >> 6) % 7][1] : f) + EXTRA[(n >> 12) % 5](); },
    oma: (l) => rumpf('#b98ad8', '#9565b8') + kr(60, 14, 13, '#e6e2ee') + kopf(HAUT[3]) + fl('M27 56c-2-26 14-36 33-36s35 10 33 36c-6-14-16-20-33-20s-27 6-33 20z', '#e6e2ee') + `<circle cx="46" cy="56" r="11" fill="#fff" stroke="${INK}" stroke-width="3.500"/><circle cx="74" cy="56" r="11" fill="#fff" stroke="${INK}" stroke-width="3.500"/>${kr(47, 57, 4) + kr(73, 57, 4)}` + mund[l] + kr(46, 96, 3.500, '#fff') + kr(60, 99, 3.500, '#fff') + kr(74, 96, 3.500, '#fff'),
    wankel: (l) => rumpf('#7d8a5a', '#5f6b40') + `<g class="wackelt">${kopf(HAUT[0])}${auge(46, 55, 8, -3) + auge(74, 55, 8, 3)}${brauen[l]}${ln('M46 76q5-6 9 0t9 0 9 0')}${fl('M22 38q38-10 76 0l2 6q-40-8-80 0z', '#5a3a2a')}${fl('M38 36q-2-24 22-22t22 22q-22-5-44 0z', '#7a5038')}</g>` + ln('M92 104q8-16-8-24', 7, '#f0ae87'),
    dackel: (l) => fl('M18 124c2-40 20-52 42-52s40 12 42 52z', '#d8b06a') + fl('M74 75c18 6 27 24 28 49H84c0-22-3-38-10-49z', '#b98d48') + ln('M60 78v46', 3, '#8a6428') + kr(66, 96, 3, '#8a6428') + kr(66, 112, 3, '#8a6428')
      + fl('M36 40q-14 4-13 26 1 10 9 7 7-4 8-26z', '#5a3220') + fl('M84 40q14 4 13 26-1 10-9 7-7-4-8-26z', '#5a3220') + el(60, 48, 25, 25, '#8a4e2e') + el(60, 62, 14, 13, '#c98a5e') + el(60, 55, 7, 5) + auge(50, 43, 6.500) + auge(70, 43, 6.500) + (l === 'sauer' ? ln('M52 70q8-5 16 0', 3) : fl('M52 66q8 7 16 0-1 12-8 12t-8-12z', '#ff7d8c'))
      + fl('M24 28q36-10 72 0l2 6q-38-8-76 0z', '#4a3a5a') + fl('M40 26q-2-18 20-18t20 18q-20-5-40 0z', '#5e4c70')
      + `<g class="guckt">${el(38, 108, 12, 9, '#8a4e2e')}${el(33, 111, 5, 4, '#c98a5e')}${kr(29, 109, 2.500)}${kr(39, 105, 2.200)}</g>`,
    geist: (l) => `<g class="schwebt">${fl('M22 124V62c0-28 18-44 38-44s38 16 38 44v62l-13-9-12 9-13-9-13 9-12-9z', '#eef4ff')}${fl('M78 24c14 7 20 21 20 38v62l-13-9V60c0-14-2-26-7-36z', '#c6d2f0')}${el(47, 58, 7, 10) + el(73, 58, 7, 10) + kr(49, 54, 2.500, '#fff') + kr(75, 54, 2.500, '#fff')}${l === 'sauer' ? el(60, 84, 10, 5) : el(60, 82, 7, 9)}</g>`,
    vampir: (l) => fl('M8 124c0-30 8-46 22-52l30 30 30-30c14 6 22 22 22 52z', '#3a1d5c') + fl('M30 72l30 30 30-30 6 16-36 36-36-36z', '#c92636') + kopf(['#d6dcef', '#aab4d4']) + fl('M28 58c-2-32 16-38 32-38s34 6 32 38c-4-14-8-20-16-22l-16 12-16-12c-8 2-12 8-16 22z', INK) + auge(46, 58) + auge(74, 58) + brauen[l] + ln('M46 74q14 8 28 0') + el(60, 79, 7, 2, '#ff8f9a'),
    drache: (l) => rumpf('#2f9e6a', '#1f7a50') + fl('M36 34L26 8l22 16zM84 34L94 8 72 24z', '#ffc93c') + el(60, 56, 32, 32, '#3fbf82') + fl('M74 28c20 8 24 44 0 57 10-16 10-40 0-57z', '#2f9e6a') + el(60, 72, 24, 15, '#a6e8a0') + kr(51, 67, 3) + kr(69, 67, 3) + auge(45, 47, 9) + auge(75, 47, 9) + brauen[l] + (l === 'sauer' ? ln('M46 80q14-7 28 0') : ln('M46 77q14 7 28 0')) + `<g class="dampft">${ln('M46 62q-8-6-4-14M74 62q8-6 4-14', 3, '#fff9')}</g>`,
    pruefer: (l) => rumpf('#5d6b8a', '#434f6b') + fl('M50 90l10 12 10-12 4 34H46z', '#fff') + fl('M57 98h6l4 22-7 6-7-6z', '#c92636') + kopf(HAUT[3]) + fl('M30 44q4-22 30-22t30 22q-10-10-30-10T30 44z', '#6b4a35') + `<rect x="33" y="48" width="23" height="15" rx="4" fill="#fff" stroke="${INK}" stroke-width="3.500"/><rect x="64" y="48" width="23" height="15" rx="4" fill="#fff" stroke="${INK}" stroke-width="3.500"/>${ln('M56 54h8', 3.500)}${kr(48, 56, 3.500) + kr(72, 56, 3.500)}` + (l === 'froh' ? mund.naja : mund.sauer) + `<g transform="rotate(8 100 104)"><rect x="84" y="86" width="30" height="40" rx="3" fill="#b07a3e"/><rect x="87" y="92" width="24" height="34" fill="#fff"/>${ln('M91 99h15M91 106h11M91 113h15', 2.500, '#8d97b0')}<rect x="93" y="83" width="12" height="7" rx="2" fill="#8d97b0"/></g>`,
    zweikopf: (l) => rumpf('#ff7a1f', '#d4560a') + [[-26, 0, 0], [26, 4, 2]].map(([x, y, i]) => `<g transform="translate(${60 + x} ${62 + y}) rotate(${x / 4}) scale(.72) translate(-60 -58)">${kopf(HAUT[4])}${auge(46, 55, 8, i ? -2 : 3)}${auge(74, 55, 8, i ? -2 : 3)}${brauen[l]}${i ? mund.naja : mund[l]}${FRISUR[i ? 5 : 1](i ? '#c65a1e' : '#c65a1e')}</g>`).join(''),
    diva: (l) => fl('M4 124c4-26 20-34 56-34s52 8 56 34z', '#c2185b') + fl('M42 90q18 16 36 0l8 34H34z', '#ffe0c8') + kopf(HAUT[3]) + FRISUR[1]('#f4cf5a') + fl('M34 26l6-20 12 12 8-16 8 16 12-12 6 20q-26-8-52 0z', '#ffc400') + kr(60, 18, 4, '#f23d3d') + ln('M39 54q7-7 14 0M67 54q7-7 14 0', 4) + `<g class="singt">${el(60, 76, 11, 13)}${el(60, 82, 7, 5, '#ff7d8c')}</g>` + [44, 54, 66, 76].map((x, i) => kr(x, [98, 103, 103, 98][i], 4, '#fff')).join(''),
    alien: (l) => rumpf('#7a5cf0', '#5a3cd0') + ln('M46 30Q40 10 28 8M74 30Q80 10 92 8', 4, '#7fd06a') + kr(27, 8, 6, '#ff7ac8') + kr(93, 8, 6, '#ff7ac8') + fl('M60 24c26 0 36 14 34 32S76 92 60 92 28 74 26 56s8-32 34-32z', '#9be886') + fl('M76 27c14 5 20 16 18 29-2 16-14 31-26 35 14-18 18-44 8-64z', '#7fd06a') + `<g transform="rotate(16 44 58)">${el(44, 56, 10, 14)}${kr(47, 50, 3.500, '#fff')}</g><g transform="rotate(-16 76 58)">${el(76, 56, 10, 14)}${kr(79, 50, 3.500, '#fff')}</g>` + (l === 'sauer' ? ln('M53 82q7-5 14 0', 3.500) : ln('M53 79q7 6 14 0', 3.500)),
  };
  const gast = (art, laune, form = 0) => svg('0 0 120 120', G[art](laune, form));

  /* ---------- Pannen ---------- */
  const taube = svg('0 0 90 80', fl('M8 46q-4-8 2-10l22 6z', '#8a93ad') + fl('M20 48c2-18 16-26 34-24 4-14 24-16 26 0 1 8-6 12-8 20-3 14-14 22-28 22S18 62 20 48z', '#a9b3cc') + fl('M26 46q14-10 30 2-6 14-20 13-10-3-10-15z', '#7d87a3') + fl('M60 34q10 6 17-2-1 10-9 14z', '#4fb8a0') + fl('M79 24l10 4-10 4z', '#ffa51f') + auge(70, 22, 5.500, 1) + ln('M64 13l10 3', 3.500) + ln('M42 66v10M42 76h-6M42 76h6M52 65v11M52 76h-6M52 76h6', 3, '#f27d4a'));
  const läufer = svg('0 0 70 60', `<g class="beine">${ln('M26 40l-8 14h-6', 4)}</g><g class="beine zwei">${ln('M44 40l8 14h6', 4)}</g>` + `<g transform="translate(4 -2) scale(1.4)">${wurst('#d9672f', '#a8431a', '#7a2b1000')}</g>` + auge(30, 22, 6, 2) + auge(43, 17, 6, 2) + ln('M35 32q6 2 8-4', 3));
  const KLECKS = 'M50 8c10 0 9 12 18 12s18-2 20 8-10 13-6 22 12 14 6 23-17 3-24 9-4 14-15 14-9-12-18-13-19 2-22-8 9-13 6-22S4 40 10 31s17-1 24-7 6-16 16-16z';
  const klecks = (f) => { const [a, b] = { t: ['#e8293f', '#ff7382'], m: ['#ffc400', '#ffe48a'], l: ['#ffa51f', '#ffd08a'] }[f]; return svg('0 0 100 100', fl(KLECKS, a) + kr(4, 74, 4, a) + kr(94, 14, 5, a) + el(38, 34, 9, 5, b) + kr(56, 28, 3, b)); };
  const eimer = svg('0 0 44 44', fl('M7 12h30l-3 29H10z', '#8d7fa8') + fl('M29 12h8l-3 29h-8z', '#6f6189') + '<rect x="4" y="7" width="36" height="7" rx="3" fill="#a99cc2"/><rect x="17" y="3" width="10" height="5" rx="2" fill="#6f6189"/>' + auge(16, 23, 4) + auge(27, 23, 4) + ln('M17 32q4.500-4 9 0', 2.600));
  const herz = (voll) => svg('0 0 24 22', fl('M12 21C4 15 1 11 1 6.500 1 3 3.500 1 6.500 1 9 1 11 2.500 12 5c1-2.500 3-4 5.500-4C20.500 1 23 3 23 6.500 23 11 20 15 12 21z', voll ? '#f23d3d' : '#2b114533'), 'herz');
  const stern = (voll) => svg('0 0 24 24', fl('M12 1.500l3.200 6.800 7.300 1-5.300 5.200 1.300 7.400L12 18.300l-6.500 3.600 1.300-7.400L1.500 9.300l7.300-1z', voll ? '#ffc400' : '#2b114533'), 'stern');
  const mütze = svg('0 0 100 60', fl('M6 58C2 24 24 4 50 4s48 20 44 54q-44-14-88 0z', '#fff') + fl('M66 6c20 6 31 26 28 52q-8-3-17-5c2-18-1-34-11-47z', '#d8d0ea') + ln('M8 54q42-13 84 0', 6, '#ff6b5e'));

  /* ---------- Orte: Hintergrund hinter der Bude, 360 x 220 ---------- */
  const ORT = {
    bahnhof: ['#3d4f8f', '<rect y="150" width="360" height="80" fill="#2d3b70"/><path d="M0 0h360v26L180 58 0 26z" fill="#2a3566"/><path d="M40 34v120M320 34v120" stroke="#2a3566" stroke-width="10"/><rect x="20" y="92" width="330" height="62" rx="16" fill="#e8553f"/><path d="M20 132h330v22H20z" fill="#b83a2a"/>' + [40, 92, 144, 196, 248, 300].map((x) => `<rect x="${x}" y="102" width="38" height="22" rx="5" fill="#ffe9a8"/>`).join('') + `<circle cx="180" cy="66" r="19" fill="#fff"/><path d="M180 55v11l8 6" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`],
    freibad: ['#7fd3f0', '<circle cx="310" cy="40" r="26" fill="#ffe38a"/><path d="M0 130q60-34 130-10t230-14v124H0z" fill="#7cc46a"/><path d="M0 164h360v70H0z" fill="#2fa9d8"/><path d="M0 172q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" stroke="#bfeeff" stroke-width="5" fill="none"/><path d="M52 160V60M76 160V60M52 80h24M52 100h24M52 120h24M52 140h24" stroke="#fff" stroke-width="6"/><path d="M44 54h72v10H44z" fill="#f23d3d"/><path d="M250 150V84" stroke="#fff" stroke-width="6"/><path d="M206 96q44-52 88 0z" fill="#ff7a1f"/><path d="M234 78q16-24 32 0l4 18h-40z" fill="#fff"/>'],
    geisterbahn: ['#2c1f57', '<circle cx="70" cy="44" r="24" fill="#f6ecc0"/><circle cx="80" cy="38" r="21" fill="#2c1f57"/><path d="M90 230V110l40-36V46l22-22 22 22v20l26-30 26 30V46l22-22 22 22v28l40 36v120z" fill="#160d33"/><rect x="140" y="58" width="22" height="26" rx="11" fill="#ffb52e"/><rect x="238" y="58" width="22" height="26" rx="11" fill="#ffb52e"/><path d="M160 230v-60q40-44 80 0v60z" fill="#5fd06a"/><path d="M162 164l8 16 8-24 9 22 10-30 11 28 9-20 9 24 8-16" fill="#160d33"/><path d="M20 90q8-12 14 0 7-12 14 0-14-4-14 6 0-10-14-6zM300 40q8-12 14 0 7-12 14 0-14-4-14 6 0-10-14-6z" fill="#160d33"/>'],
    finanzamt: ['#a9b4c4', '<path d="M30 80L180 14l150 66z" fill="#dfe4ea"/><path d="M70 74L180 28l110 46z" fill="#bcc6d2"/><rect x="36" y="80" width="288" height="16" fill="#eef1f5"/>' + [50, 100, 150, 200, 250, 290].map((x) => `<rect x="${x}" y="96" width="22" height="110" fill="#eef1f5"/><rect x="${x + 14}" y="96" width="8" height="110" fill="#c4ccd8"/>`).join('') + '<rect x="0" y="190" width="360" height="40" fill="#8a95a8"/><circle cx="180" cy="56" r="13" fill="#ffc400"/><path d="M185 50q-9-3-10 6t10 6M171 54h9M171 59h8" stroke="#8a6400" stroke-width="2.500" fill="none"/>'],
    opernball: ['#7a1836', '<path d="M0 0h76q-6 90-34 230H0zM360 0h-76q6 90 34 230h42z" fill="#b3234a"/><path d="M30 0h16q0 110-20 230H14zM330 0h-16q0 110 20 230h12z" fill="#8f1a3a"/><path d="M180 0v34" stroke="#ffc93c" stroke-width="5"/><path d="M116 44q64 52 128 0l-14 34q-50 20-100 0z" fill="#ffc93c"/>' + [116, 148, 180, 212, 244].map((x, i) => `<rect x="${x - 4}" y="${[26, 38, 42, 38, 26][i]}" width="8" height="18" fill="#fff"/><path d="M${x} ${[10, 22, 26, 22, 10][i]}q8 10 0 16-8-6 0-16z" fill="#ffe48a"/>`).join('') + '<path d="M86 230q0-90 94-90t94 90z" fill="#5a0f26"/>'],
    mond: ['#1b1240', [[30, 30], [88, 70], [140, 24], [230, 52], [330, 90], [44, 120], [200, 96], [318, 20], [110, 110]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.6 + i % 3}" fill="#fff"/>`).join('') + '<circle cx="276" cy="58" r="34" fill="#3f8fe0"/><path d="M252 40q16-14 30 0-2 14-16 12-14 2-14-12zM282 66q16-6 24 4-8 18-22 14-8-8-2-18z" fill="#5fc46a"/><path d="M0 150q90-40 190-14t170-6v100H0z" fill="#b9b4cc"/><ellipse cx="80" cy="172" rx="34" ry="10" fill="#948eac"/><ellipse cx="250" cy="164" rx="24" ry="7" fill="#948eac"/><path d="M140 140V84" stroke="#fff" stroke-width="4"/><path d="M142 86h40l-8 11 8 11h-40z" fill="#ff6b5e"/>'],
  };
  const hinten = (o) => `<svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect y="-300" width="360" height="600" fill="${ORT[o][0]}"/>${ORT[o][1]}</svg>`;
  /* Kleine Zeichen */
  const Z = {
    pause: svg('0 0 24 24', '<rect x="5" y="4" width="5" height="16" rx="2" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="2" fill="currentColor"/>'),
    zurück: svg('0 0 24 24', ln('M14 5l-7 7 7 7', 4, 'currentColor')),
    schloss: svg('0 0 24 24', '<rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/>' + ln('M8 10V7a4 4 0 0 1 8 0v3', 3, 'currentColor')),
    blitz: svg('0 0 24 24', fl('M14 1L4 14h7l-2 9 11-14h-7z', '#ffc400')),
  };
  window.Bilder = { ding, brät, glas, flamme, gast, taube, läufer, klecks, eimer, herz, stern, mütze, hinten, Z, INK };
})();
