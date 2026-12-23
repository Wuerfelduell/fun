/* Bilder: Schnitt durchs Haus mit der Anlage (antippbar, Zeiger folgen den Werten) und die Einbau-Baustellen. */
(() => {
  const { enge, zahl } = Hand;
  const K = '#2b86cf', W = '#d8452f', KU = '#c97f4e', AB = '#8d6a4a', HV = '#c8452f', HR = '#4d83b8', T = '#123236';
  const r = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
  const k = (x, y, q, f, e = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${e}/>`;
  const p = (d, f, b, e = '') => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linejoin="round" stroke-linecap="round" ${e}/>`;
  const f = (d, q, e = '') => `<path d="${d}" fill="${q}" ${e}/>`;
  const t = (x, y, s, g = 11, q = '#48605b', a = 'middle', e = '') => `<text x="${x}" y="${y}" font-size="${g}" fill="${q}" text-anchor="${a}" ${e}>${s}</text>`;
  const rohr = (d, q, b = 7) => p(d, '#fff', b + 3) + p(d, q, b);

  function haus(raeume, erde = 192) {
    return `${r(0, 0, 360, 400, '#cfe6ea')}${f('M180 -34L372 40H-12z', '#7c4a3a')}${r(8, 36, 344, 156, '#f4f6ee')}${r(0, erde, 360, 210, '#a58f74')}${r(8, erde, 344, 202, '#dbe0dc')}${r(8, 110, 344, 6, '#9fb0ab')}${r(8, 188, 344, 7, '#8b9b96')}${r(8, 394, 344, 6, '#8b9b96')}${r(8, 36, 5, 358, '#8b9b96')}${r(347, 36, 5, 358, '#8b9b96')}${raeume.map(([x, y, n]) => t(x, y, n, 10.5, '#7b8f89', 'start')).join('')}`;
  }
  const teil = (id, x, y, q, inh, sel) => `<g class="teil" data-t="${id}" role="button" tabindex="0" aria-label="${id}">${sel === id ? k(x, y, q + 4, 'rgba(255,215,110,.85)') : ''}${inh}${k(x, y, q, 'transparent')}</g>`;
  const flach = (id, x, y, b, h, inh, sel) => `<g class="teil" data-t="${id}" role="button" tabindex="0" aria-label="${id}">${sel === id ? r(x - 4, y - 4, b + 8, h + 8, 'rgba(255,215,110,.85)', 'rx="8"') : ''}${inh}${r(x, y, b, h, 'transparent')}</g>`;
  const hahn = (x, y, auf, senk, q = '#d9a83f') => `${k(x, y, 8.5, q)}${k(x, y, 8.5, 'none', 'stroke="#8f6a1e" stroke-width="1.5"')}<g transform="rotate(${(senk ? 90 : 0) + (auf ? 0 : 90)} ${x} ${y})">${r(x - 4, y - 3.5, 20, 7, '#d23f35', 'rx="3"')}</g>`;
  const uhr = (x, y, q, v, max, ziel) => { const w = (a) => Math.PI * (0.75 + 1.5 * enge(a / max, 0, 1)), a = w(v); const bo = ziel ? p(`M${x + Math.cos(w(ziel[0])) * q * 0.74} ${y + Math.sin(w(ziel[0])) * q * 0.74}A${q * 0.74} ${q * 0.74} 0 0 1 ${x + Math.cos(w(ziel[1])) * q * 0.74} ${y + Math.sin(w(ziel[1])) * q * 0.74}`, '#58c795', 3.5) : ''; return `${k(x, y, q + 2, '#6f8084')}${k(x, y, q, '#fff')}${bo}${p(`M${x} ${y}L${x + Math.cos(a) * q * 0.78} ${y + Math.sin(a) * q * 0.78}`, '#c93a22', 2.4)}${k(x, y, 2.2, T)}`; };
  const tropf = (x, y) => `<path class="tropf" d="M${x} ${y}q4.500 6 0 8.500q-4.500 -2.500 0 -8.500z" fill="#2f8fd6"/>`;
  const mess = (x, y, s, a = 'middle') => `<text x="${x}" y="${y}" font-size="12.5" font-weight="700" fill="${T}" text-anchor="${a}" paint-order="stroke" stroke="#fff" stroke-width="3">${s}</text>`;

  // ---------- Heizung ----------
  function heizung(s, sel) {
    const z = Anlage.heizung.zeiger(s), hk = [[36, 144], [222, 144], [36, 66], [222, 66]];
    let o = haus([[18, 50, 'Bad'], [330, 50, ''], [18, 128, 'Küche'], [200, 50, 'Schlafzimmer'], [200, 128, 'Wohnzimmer']]);
    o += rohr('M94 268H250V218H170V104', HV) + rohr('M94 330H190V108', HR);
    [[104, 108], [180, 184]].forEach(([a, b]) => { o += rohr(`M170 ${a}H34M170 ${a}H226`, HV, 4) + rohr(`M190 ${b}H128M190 ${b}H318`, HR, 4); });
    o += rohr('M250 268H282M94 366H100V389H282V372', HV, 5) + rohr('M340 196V378H318', K, 5) + rohr('M190 304H228V330', HR, 5) + rohr('M112 330V352', HR, 5);
    hk.forEach(([x, y], i) => { const q = Anlage.heizung.strom(s).hk[i]; let g = r(x, y, 98, 34, '#fff', 'rx="4" stroke="#b9c8c3" stroke-width="1.5"'); for (let n = 0; n < 9; n++) g += r(x + 6 + n * 10, y + 4, 6, 26, '#dbe5e1', 'rx="2"'); g += k(x - 3, y + 5, 6.5, '#fff', 'stroke="#8fa39d" stroke-width="2"') + r(x + 98, y + 3, 6, 5, '#d9a83f') + r(x + 88, y + 30, 6, 7, '#d9a83f'); o += flach(`hk${i}`, x - 9, y - 6, 114, 46, g, sel); });
    o += flach('kessel', 22, 246, 74, 138, `${r(22, 246, 74, 138, '#fbfdfb', 'rx="7" stroke="#8fa39d" stroke-width="2"')}${r(32, 258, 54, 34, '#0c2f33', 'rx="4"')}<text x="59" y="281" font-size="17" font-weight="700" fill="${z.an ? '#ffd76e' : '#48605b'}" text-anchor="middle">${z.an ? `${Math.round(z.vor)}°` : 'aus'}</text>${r(40, 322, 38, 26, '#22383b', 'rx="5"')}${z.an ? '<path class="flamme" d="M49 344q-3-9 3-15q1 6 4 6q0-7 4-10q9 9 6 19z" fill="#5db4ff"/>' : ''}`, sel);
    o += teil('mano', 118, 246, 17, p('M118 262V268', KU, 5) + uhr(118, 246, 15, z.druck, 4), sel) + mess(118, 226, `${zahl(z.druck)} bar`);
    o += teil('sv', 156, 272, 18, `${r(147, 252, 18, 14, '#d23f35', 'rx="3"')}${r(145, 264, 22, 11, '#d9a83f', 'rx="2"')}${p('M156 275V288', KU, 4)}${f('M144 296h24l-3 17h-18z', '#4d83b8')}${s.kuebel > 0.15 || s.F.svheiz || s.F.mag || s.F.kappe || s.F.vordruck ? r(146, 299, 20, 3, '#bfe3ff') : ''}${z.tropft ? tropf(156, 287) : ''}`, sel);
    o += teil('pumpe', 208, 268, 18, `${k(208, 268, 15, '#17806f')}${k(208, 268, 10.5, '#1ea48e')}${r(201, 264, 14, 8, z.an && s.F.pumpe ? '#ff5b3e' : '#0c2f33', 'rx="1.500"')}`, sel);
    o += teil('bremse', 250, 243, 15, `${r(241, 233, 18, 20, '#d9a83f', 'rx="3"')}${f('M245 248h10l-5-9z', '#7a5714')}${k(262, 243, 3.5, '#7a5714')}`, sel) + teil('vv', 212, 218, 17, hahn(212, 218, s.v.vv), sel);
    o += teil('sieb', 150, 334, 17, `${r(136, 323, 28, 14, '#d9a83f', 'rx="3"')}${f('M144 336h13l8 14h-13z', '#b98a2c')}`, sel) + teil('kappe', 228, 306, 14, `${k(228, 306, 8, '#d9a83f')}${r(224, 293, 8, 11, '#8f6a1e', 'rx="2"')}`, sel);
    o += teil('mag', 228, 350, 25, `<ellipse cx="228" cy="350" rx="25" ry="23" fill="#d8452f"/>${r(203, 348, 50, 3.500, '#8f1f14')}<ellipse cx="219" cy="339" rx="8" ry="4" fill="#f08a78"/>${r(226, 372, 4, 6, '#333')}`, sel);
    o += teil('fuell', 112, 360, 16, `${hahn(112, 352, 0, 1)}${p('M112 361q1 14 14 14', '#58c795', 4)}`, sel);
    o += flach('speicher', 270, 278, 54, 108, `${r(270, 278, 54, 108, '#eef3f1', 'rx="13" stroke="#8fa39d" stroke-width="2"')}${p('M282 300h24q8 0 8 7t-8 7h-16q-8 0-8 7t8 7h16q8 0 8 7t-8 7h-16q-8 0-8 7t8 7h-8', HV, 4)}`, sel) + teil('kwv', 340, 250, 16, hahn(338, 250, s.v.kwv, 1), sel);
    return o + mess(136, 322, '') + mess(207, 206, `${Math.round(z.vor)}°`) + mess(168, 352, `${Math.round(z.rueck)}°`, 'start');
  }

  // ---------- Wasser ----------
  const strahl = (x, y, a) => (a ? p(`M${x} ${y}v13`, a === 'w' ? '#e98a78' : '#5fb2ee', 4, 'class="fluss"') : '');
  function wasser(s, sel) {
    const z = Anlage.wasser.zeiger(s), auf = (q) => s.v.haupt && s.z[q];
    let o = haus([[18, 50, 'Bad'], [18, 128, 'Küche']]);
    o += rohr('M0 370H190V104H44M190 104H300V96M190 182H64M190 204H326V160H352', K) + rohr('M190 370H262', K) + rohr('M292 272V238H208V98H60M208 98H288V90M208 176H82', W) + p('M208 120V90', W, 0) + rohr('M222 98V262H270', '#d98a2c', 3.5) + rohr('M134 176V226', W, 5);
    o += flach('wt', 34, 62, 48, 38, `${f('M36 76h44q-2 16-22 16t-22-16z', '#fff', 'stroke="#b9c8c3" stroke-width="1.500"')}${p('M50 76v-9h11v3', '#93a5aa', 5)}${strahl(61, 72, auf('wt'))}${k(48, 98, 3, '#d9a83f')}${k(66, 98, 3, '#d9a83f')}`, sel);
    o += flach('wc', 104, 46, 40, 58, `${r(106, 46, 36, 26, '#fff', 'rx="3" stroke="#b9c8c3" stroke-width="1.500"')}${k(124, 59, 5, '#dbe5e1')}${f('M108 80h32q0 18-12 22h-8q-12-4-12-22z', '#fff', 'stroke="#b9c8c3" stroke-width="1.500"')}`, sel);
    o += flach('du', 258, 44, 74, 62, `${r(258, 44, 74, 62, '#d6ebec', 'rx="3"')}${p('M294 88V52h20v5', '#93a5aa', 4)}${f('M306 57h16l3 6h-22z', '#93a5aa')}${r(280, 84, 28, 9, '#cfd9dc', 'rx="4"')}${strahl(314, 66, auf('du'))}`, sel);
    o += flach('ku', 34, 134, 66, 44, `${r(34, 152, 66, 26, '#c9b48f', 'rx="2"')}${r(42, 150, 34, 8, '#b7c3c6')}${p('M60 150v-14h12v5', '#93a5aa', 5)}${strahl(72, 144, auf('ku'))}`, sel);
    o += flach('ww', 197, 130, 34, 34, `${r(198, 131, 32, 32, 'rgba(120,150,140,.18)', 'rx="4" stroke="#8fa39d" stroke-dasharray="3 3"')}`, sel) + teil('tot', 134, 226, 17, `${r(127, 222, 14, 9, '#d9a83f', 'rx="2"')}`, sel);
    o += flach('ga', 326, 140, 34, 40, `${k(346, 160, 8, '#d9a83f')}${r(343, 145, 6, 10, '#d23f35', 'rx="2"')}${p('M351 160v9', '#d9a83f', 5)}${strahl(351, 172, auf('ga'))}`, sel) + teil('gv', 304, 206, 16, hahn(304, 204, s.v.gv), sel);
    o += teil('haupt', 30, 368, 17, hahn(30, 370, s.v.haupt), sel) + teil('uhr', 72, 366, 20, `${k(72, 366, 17, '#2b86cf')}${k(72, 366, 13, '#fff')}<g class="${z.liter > 0.02 ? z.liter > 3 ? 'rad schnell' : 'rad' : ''}" style="transform-origin:72px 366px">${f('M72 356l3 7 7 3-7 3-3 7-3-7-7-3 7-3z', '#d23f35')}</g>`, sel);
    o += teil('filter', 114, 368, 19, `${r(103, 358, 22, 11, '#d9a83f', 'rx="2"')}${r(105, 368, 18, 23, '#b9dbe6', 'rx="4" opacity=".9"')}`, sel) + teil('druckm', 158, 356, 23, `${r(148, 362, 20, 14, '#d9a83f', 'rx="2"')}${r(150, 374, 16, 13, '#33464b', 'rx="3"')}${p('M158 362v-8', KU, 4)}${uhr(158, 342, 13, z.druck, 10, [3.5, 4.5])}`, sel) + mess(158, 324, `${zahl(z.druck)} bar`);
    o += teil('spv', 216, 370, 16, hahn(216, 370, s.v.spv), sel) + teil('svw', 246, 334, 18, `${p('M246 370V344', KU, 5)}${r(237, 330, 18, 12, '#d9a83f', 'rx="2"')}${r(239, 317, 14, 13, '#d23f35', 'rx="3"')}${p('M237 337h-7v9', KU, 4)}${z.tropft ? tropf(230, 348) : ''}`, sel);
    o += teil('zirk', 250, 262, 16, `${k(250, 262, 13, '#a8501f')}${k(250, 262, 8.5, '#d98a2c')}`, sel) + flach('speicher', 264, 272, 66, 116, `${r(264, 272, 66, 116, '#eef3f1', 'rx="15" stroke="#8fa39d" stroke-width="2"')}${r(284, 296, 26, 20, '#0c2f33', 'rx="3"')}<text x="297" y="311" font-size="13" font-weight="700" fill="#ffd76e" text-anchor="middle">${Math.round(z.sp)}°</text>`, sel);
    return o;
  }

  // ---------- Abfluss ----------
  function abfluss(s, sel) {
    let o = haus([[18, 50, 'Bad'], [280, 128, 'Küche']]);
    o += rohr('M180 -6V356', AB, 12) + rohr('M66 100L172 106M250 100L188 106', AB, 7) + rohr('M126 102L172 110', AB, 9) + rohr('M300 180V210L188 224', AB, 7) + rohr('M96 372V350H180M180 356H360', AB, 12) + rohr('M256 300V350', AB, 7);
    o += teil('dach', 180, 12, 19, `${r(171, -4, 18, 26, '#6d4f33', 'rx="2"')}${f('M166 -2h28l-6-8h-16z', '#46301c')}`, sel);
    o += flach('wt', 34, 58, 48, 42, `${f('M36 66h44q-2 16-22 16t-22-16z', '#fff', 'stroke="#b9c8c3" stroke-width="1.500"')}${p('M50 66v-7h11v3', '#93a5aa', 4)}${p('M58 82v5h-7v8q5 5 13 0', '#93a5aa', 5)}`, sel) + flach('wc', 104, 46, 42, 62, `${r(107, 46, 36, 26, '#fff', 'rx="3" stroke="#b9c8c3" stroke-width="1.500"')}${f('M109 80h32q0 18-12 22h-8q-12-4-12-22z', '#fff', 'stroke="#b9c8c3" stroke-width="1.500"')}`, sel);
    o += flach('du', 218, 44, 76, 60, `${r(218, 44, 76, 56, '#d6ebec', 'rx="3"')}${p('M280 88V52h-18v5', '#93a5aa', 4)}${f('M254 57h16l3 6h-22z', '#93a5aa')}${r(238, 98, 24, 6, '#93a5aa', 'rx="1"')}`, sel) + flach('ku', 262, 134, 70, 50, `${r(262, 152, 70, 28, '#c9b48f', 'rx="2"')}${r(284, 150, 34, 8, '#b7c3c6')}${p('M300 150v-13h-11v4', '#93a5aa', 5)}${p('M300 158v6h-6v8q5 4 11 0', '#93a5aa', 4)}`, sel);
    o += flach('kl', 206, 201, 84, 28, p('M288 211L206 222', '#a98665', 3), sel) + flach('fall', 164, 124, 32, 58, r(170, 128, 20, 6, '#6d4f33') + r(170, 172, 20, 6, '#6d4f33'), sel);
    o += flach('wm', 230, 254, 78, 64, `${r(262, 262, 46, 54, '#fff', 'rx="4" stroke="#b9c8c3" stroke-width="1.500"')}${k(285, 292, 14, '#cfe0e4')}${k(285, 292, 10, '#8fb8c4')}${r(268, 267, 14, 5, '#dbe5e1')}${p(s.F.schlauch ? 'M264 306q-6 10-8-4V284' : 'M264 276q-8-18-8 4v8', '#5d7278', 3.5)}`, sel);
    o += teil('bod', 96, 376, 18, `${r(80, 384, 32, 8, '#5d7278', 'rx="1"')}${p('M96 384v-8', AB, 8)}`, sel) + teil('rev', 180, 300, 18, `${r(168, 288, 24, 24, '#a98665', 'rx="3"')}${[[172, 292], [188, 292], [172, 308], [188, 308]].map(([a, b]) => k(a, b, 1.8, '#46301c')).join('')}`, sel) + teil('rueck', 318, 356, 20, `${r(304, 340, 28, 30, '#33464b', 'rx="4"')}${p('M312 346v18', '#ff9c3e', 4)}`, sel);
    return o;
  }

  const anlage = (s, sel) => `<svg viewBox="0 0 360 400" preserveAspectRatio="xMidYMid meet">${{ heizung, wasser, abfluss }[s.sys](s, sel)}</svg>`;

  // ---------- Einbau-Baustellen ----------
  const kachel = (x, y, b, h, q = '#e4efe9', g = 24) => { let o = r(x, y, b, h, q); for (let i = x + g; i < x + b; i += g) o += r(i, y, 1, h, '#c3d6cd'); for (let i = y + g; i < y + h; i += g) o += r(x, i, b, 1, '#c3d6cd'); return o; };
  const BAU = {
    wc: (a) => `${kachel(0, 0, 360, 216)}${r(0, 214, 360, 40, '#a9b8b1')}${r(118, 70, 124, 30, '#f7faf8', 'rx="4"')}${r(150, 76, 60, 18, '#dfe8e4', 'rx="3"')}${a.alt ? '' : f('M128 120h104q0 60-30 74v20h-44v-20q-30-14-30-74z', '#e8dcbc')}${a.alt && !a.haengen ? k(180, 176, 17, '#6d4f33') + k(180, 134, 8, K) + k(148, 128, 4, '#5d7278') + k(212, 128, 4, '#5d7278') : ''}${a.matte && a.matte.opt === 'ja' && !a.haengen ? r(140, 112, 80, 84, 'rgba(60,80,80,.35)', 'rx="8"') : ''}${a.haengen ? f('M124 116h112q4 66-42 80h-28q-46-14-42-80z', '#fff', 'stroke="#b9c8c3" stroke-width="2"') + '<ellipse cx="180" cy="117" rx="56" ry="9" fill="#cddbd6"/>' : ''}`,
    wt: (a) => `${kachel(0, 0, 360, 216)}${r(0, 214, 360, 40, '#a9b8b1')}${r(120, 14, 120, 66, '#cfe6ea', 'rx="6" stroke="#93a5aa" stroke-width="3"')}${a.alt && !a.armatur ? k(150, 150, 6, W) + k(210, 150, 6, K) + k(180, 160, 9, AB) : f(`M92 114h176q-8 46-88 46t-88-46z`, a.armatur ? '#fff' : '#e8dcbc', 'stroke="#b9c8c3" stroke-width="2"')}${!a.alt || a.armatur ? p('M168 114V96h30v8', a.armatur ? '#93a5aa' : '#b7a16a', 8) : ''}${a.eck ? k(150, 178, 7, '#cfd9dc') + k(210, 178, 7, '#cfd9dc') : ''}${a.siphon ? p('M180 160v20h-12v16q12 8 24 0V178h40', '#93a5aa', 8) : ''}`,
    bad: (a) => { const zu = a.zu; return `${zu ? kachel(0, 0, 360, 214) : r(0, 0, 360, 214, '#e7dcc6')}${zu ? '' : [30, 104, 178, 252, 326].map((x) => r(x, 0, 9, 214, '#b9c3c8')).join('')}${r(0, 214, 360, 40, '#9aa5a0')}${a.plan && !zu ? rohr('M0 60H92V96M92 60H190V120M190 60H292V96', W, 5) + rohr('M0 84H112V96M112 84H202V120M202 84H312V96', K, 5) + rohr('M0 200H102V130M190 200V170M190 200H302V190', AB, 10) : ''}${a.daemm && !zu ? p('M0 60H92V96M92 60H190M190 60H292V96M0 84H112V96M112 84H202V120M202 84H312V96', '#e58b7b', 11, 'opacity=".8"') : ''}${zu ? k(90, 100, 4, W) + k(114, 100, 4, K) + k(290, 100, 4, W) + k(314, 100, 4, K) : ''}${a.haengen ? f('M160 128h60q2 40-22 48h-16q-24-8-22-48z', '#fff', 'stroke="#b9c8c3" stroke-width="2"') : ''}`; },
    fbh: (a) => { let o = `${r(0, 0, 360, 96, '#eef0e6')}${r(130, 14, 90, 60, '#bfe0ea', 'stroke="#fff" stroke-width="5"')}${f('M0 96H360V254H0z', a.estrich ? '#a9aeaa' : a.folie ? '#dfe9ee' : '#8f9a94')}${r(14, 28, 46, 60, '#fff', 'rx="3" stroke="#93a5aa" stroke-width="2"')}`; if (a.rohr && !a.estrich) for (let i = 0; i < 6; i++) o += p(`M${70 - i * 9} ${112 + i * 24}H${310 + i * 6}v12H${66 - i * 9}`, i % 2 ? HR : HV, 5); if (a.anschl) o += p('M24 88v14M34 88v14M44 88v14', KU, 5); if (a.kurve) o += f('M180 200q-20-30 0-44q20-20 4-40', 'none', 'stroke="#e98a78" stroke-width="5" stroke-linecap="round"'); return o; },
    hk: (a) => `${r(0, 0, 360, 214, '#f1ecdc')}${r(0, 214, 360, 40, '#b98d57')}${r(96, 8, 168, 78, '#bfe0ea', 'stroke="#fff" stroke-width="7"')}${a.alt && !a.neu ? '' : r(84, 112, 192, 78, a.neu ? '#fff' : '#d8c79a', 'rx="6" stroke="#b9c8c3" stroke-width="2"') + Array.from({ length: a.neu ? 15 : 9 }, (_, i) => r(92 + i * (a.neu ? 12 : 21), 118, a.neu ? 7 : 14, 66, a.neu ? '#e3ebe7' : '#c4b284', 'rx="3"')).join('')}${rohr('M64 214V126H84M296 214V182H276', KU, 6)}${a.ventil ? k(70, 126, 10, '#fff', 'stroke="#93a5aa" stroke-width="3"') : k(70, 126, 7, '#8f6a1e')}`,
    boiler: (a) => `${kachel(0, 0, 360, 214)}${r(0, 214, 360, 40, '#a9b8b1')}${a.alt && !a.haengen ? k(150, 40, 4, '#5d7278') + k(210, 40, 4, '#5d7278') : `${r(126, 18, 108, 142, a.haengen ? '#fff' : '#e3d6b2', 'rx="24" stroke="#b9c8c3" stroke-width="2"')}${k(180, 134, 11, a.temp ? '#ffd76e' : '#93a5aa')}`}${rohr('M204 160V214', K, 6) + rohr('M156 160V214', W, 6)}${a.gruppe ? r(192, 176, 24, 14, '#d9a83f', 'rx="3"') + r(214, 170, 16, 12, '#d23f35', 'rx="3"') : ''}`,
    wp: (a) => `${r(0, 0, 360, 214, '#dbe0dc')}${r(0, 214, 360, 40, '#9aa5a0')}${a.alt ? '' : r(40, 60, 84, 146, '#d08a3c', 'rx="6"') + r(56, 80, 52, 26, '#46301c', 'rx="4"')}${a.geraet ? r(36, 40, 92, 168, '#fff', 'rx="8" stroke="#8fa39d" stroke-width="2"') + r(54, 62, 56, 26, '#0c2f33', 'rx="4"') + r(262, 96, 88, 112, '#eef3f1', 'rx="8" stroke="#8fa39d" stroke-width="2"') + k(306, 150, 36, '#9fb0ab') + k(306, 150, 30, '#5d7278') : ''}${a.rohre ? rohr('M128 74H262', HV, 7) + rohr('M128 104H262', HR, 7) : ''}${a.magw ? '<ellipse cx="196" cy="164" rx="27" ry="25" fill="#d8452f"/>' + p('M196 138V108', KU, 5) : ''}`,
    garten: (a) => `${r(0, 0, 360, 254, '#cfe6ea')}${r(0, 0, 190, 254, '#dbe0dc')}${r(168, 0, 42, 254, '#c9653f')}${r(210, 200, 150, 54, '#7fae5b')}${a.rohr ? rohr('M0 90H214', K, 7) : ''}${a.innen ? hahn(70, 90, 1) + p('M86 96v18', '#d9a83f', 5) : ''}${a.aussen ? k(222, 90, 11, '#d9a83f') + r(218, 68, 8, 14, '#d23f35', 'rx="2"') + p('M230 90v16', '#d9a83f', 7) : ''}${f('M262 212l6-34h34l6 34z', '#4d83b8')}`,
  };
  const bau = (b, a) => `<svg viewBox="0 0 360 254" preserveAspectRatio="xMidYMid slice">${BAU[b](a)}</svg>`;
  window.Bilder = { anlage, bau };
})();
