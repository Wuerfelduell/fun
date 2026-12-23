/* Zeichnungen als SVG: Bomben mit Gesicht, Kabel, Zange, kleine Zeichen. */
(() => {
  const INK = '#2b1145';
  const L = (d, w = 5, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const K = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const P = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const KÖRPER = { knolle: ['#6f56d9', '#5640b4'], schwein: ['#ff9ec0', '#ea769f'], wackel: ['#5cbcec', '#3a97cb'], zwilling: ['#ff9248', '#e0702a'], geheim: ['#8794a8', '#69768b'], oma: ['#c79bec', '#a676d2'], klette: ['#a5c94e', '#7fa32f'], gier: ['#f0605a', '#c93f45'], blind: ['#d9cdb4', '#b8a98a'], uhr: ['#cf9360', '#a86d3e'] };
  const funke = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="funke">${P('M0-15l4 9 10-4-5 9 9 6-11 2 1 11-8-7-8 7 1-11-11-2 9-6-5-9 10 4z', '#ff5a2e')}${K(0, 1, 5, '#fff3b0')}</g></g>`;

  /* Augen: x, y, Größe. Stimmung: ruhig, kitzel (wird gerade geschnitten), weh, lach, schlaf */
  function augen(x1, x2, y, r, st) {
    if (st === 'schlaf') return L(`M${x1 - r} ${y}q${r} ${r} ${2 * r} 0M${x2 - r} ${y}q${r} ${r} ${2 * r} 0`);
    if (st === 'lach') return L(`M${x1 - r} ${y + 4}q${r} ${-r * 1.4} ${2 * r} 0M${x2 - r} ${y + 4}q${r} ${-r * 1.4} ${2 * r} 0`, 6);
    if (st === 'weh') return L(`M${x1 - r} ${y - r * .7}l${r * 1.7} ${r * .7}-${r * 1.7} ${r * .7}M${x2 + r} ${y - r * .7}l-${r * 1.7} ${r * .7} ${r * 1.7} ${r * .7}`, 6);
    const g = st === 'kitzel' ? 1.25 : 1, p = st === 'kitzel' ? .3 : .5, dy = st === 'kitzel' ? r * .5 : r * .15;
    return [x1, x2].map((x, i) => K(x, y, r * g, '#fff') + `<g class="blick">${K(x + (i ? -2 : 2), y + dy, r * p, INK)}</g>`).join('') + (st === 'ruhig' ? L(`M${x1 - r} ${y - r - 5}l${r * 1.7} 5M${x2 + r} ${y - r - 5}l-${r * 1.7} 5`, 6) : '');
  }
  function mund(x, y, b, st) {
    if (st === 'kitzel') return `<rect x="${x - b}" y="${y - 7}" width="${2 * b}" height="16" rx="7" fill="#fff" stroke="${INK}" stroke-width="5"/>` + L(`M${x - b / 3} ${y - 6}v14M${x + b / 3} ${y - 6}v14`, 4);
    if (st === 'lach') return P(`M${x - b} ${y - 9}h${2 * b}q-2 ${b * 1.2}-${b} ${b * 1.2}t-${b}-${b * 1.2}z`, INK) + P(`M${x - b * .5} ${y + b * .55}q${b * .5}-${b * .5} ${b} 0-${b * .5} ${b * .45}-${b} 0z`, '#ff7d8c');
    if (st === 'weh') return `<ellipse cx="${x}" cy="${y + 1}" rx="${b * .4}" ry="${b * .45}" fill="${INK}"/>`;
    if (st === 'schlaf') return L(`M${x - b * .6} ${y}q${b * .6} ${b * .5} ${b * 1.2} 0`) + P(`M${x + 1} ${y + 4}h${b * .5}v7a${b * .25} ${b * .25} 0 0 1-${b * .5} 0z`, '#ff7d8c');
    return L(`M${x - b} ${y - 1}q${b * 1.1} ${b * .75} ${b * 2} -5`);
  }
  const schweiß = (x, y) => P(`M${x} ${y}q9 12 0 17-9-5 0-17z`, '#d8f3ff');

  /** Kopf einer Bombe, Zeichenfläche 200 breit. ganz: runde Bombe statt nur Kopf hinter dem Kasten. */
  function bombe(art, st = 'ruhig', ganz = false) {
    const [c, d] = KÖRPER[art];
    const kugel = (x, y, r) => K(x, y, r, c) + P(`M${x + r * .35} ${y - r * .937}A${r} ${r} 0 1 1 ${x - r * .8} ${y + r * .6}A${r * 1.05} ${r * 1.05} 0 0 0 ${x + r * .35} ${y - r * .937}z`, d) + `<ellipse cx="${x - r * .5}" cy="${y - r * .62}" rx="${r * .17}" ry="${r * .1}" transform="rotate(-38 ${x - r * .5} ${y - r * .62})" fill="#fff" opacity=".75"/>`;
    const zünder = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${st === 'schlaf' ? '' : funke(27, -25)}${L('M0 0C0-16 10-24 26-22', 6, '#8a6a4a')}<rect x="-15" y="-5" width="30" height="16" rx="5" fill="${INK}"/></g>`;
    let vor = '', nach = '', gesicht = augen(74, 126, 82, 15, st) + mund(100, 114, 22, st);
    if (art === 'schwein') {
      vor = P('M38 58L30 18q26 0 42 18zM162 58l8-40q-26 0-42 18z', d);
      nach = `<rect x="82" y="28" width="36" height="7" rx="3.5" fill="${INK}"/>` + (st === 'schlaf' ? '' : funke(100, 12, .9));
      gesicht = augen(66, 134, 76, 14, st) + `<ellipse cx="100" cy="93" rx="22" ry="15" fill="${d}"/>${K(92, 93, 4, INK)}${K(108, 93, 4, INK)}` + mund(100, 120, 16, st);
    } else if (art === 'wackel') {
      vor = L('M62 40L44 10M138 40l18-30', 6, INK) + K(44, 10, 8, '#ffe65c') + K(156, 10, 8, '#ff5a6e');
      nach = `<g class="${st === 'schlaf' ? '' : 'blitz'}">${P('M104 2l-20 22h13l-9 18 26-24h-14l12-16z', '#fff')}</g>`;
      gesicht = augen(72, 128, 80, 13, st).replace(`r="${13}" fill="#fff"`, 'r="19" fill="#fff"') + mund(100, 114, 20, st);
    } else if (art === 'zwilling') {
      const kopf = (x, s) => kugel(x, 100, 58) + zünder(x, 42, .8) + augen(x - 19, x + 19, 82, 11, s) + mund(x, 106, 14, s);
      return `<svg class="bombe" preserveAspectRatio="xMidYMax meet" viewBox="${ganz ? '-8 -6 216 176' : '-8 0 216 146'}" aria-hidden="true">${kopf(48, st)}${kopf(152, st === 'ruhig' ? 'schlaf' : st)}</svg>`;
    } else if (art === 'geheim') {
      nach = P('M44 44q56-22 112 0l12 10q-68-22-136 0z', INK) + P('M62 40L70 4q30-10 60 0l8 36q-38-12-76 0z', '#46305f') + L('M64 34q36-11 72 0', 7, '#ff5a6e');
      gesicht = augen(74, 126, 80, 13, st) + mund(100, 122, 13, st) + P('M100 100q-10-9-24 1-9 6-16-1 4 18 24 14 12-2 16-8 4 6 16 8 20 4 24-14-7 7-16 1-14-10-24-1z', INK);
    } else if (art === 'oma') {
      nach = [[34, 62, 15], [44, 42, 17], [66, 28, 18], [92, 21, 18], [118, 23, 18], [142, 34, 18], [159, 52, 16], [167, 70, 12]].map(([x, y, r]) => K(x, y, r, '#f4eef8') + L(`M${x - r * .4} ${y + 2}a${r * .42} ${r * .42} 0 1 1 ${r * .6} ${r * .3}`, 3, '#cbb9da')).join('') + K(100, 4, 15, '#f4eef8') + (st === 'schlaf' ? '' : funke(122, -4, .8));
      gesicht = augen(72, 128, 82, 13, st) + `<g fill="none" stroke="${INK}" stroke-width="5">${`<circle cx="72" cy="82" r="22"/><circle cx="128" cy="82" r="22"/>`}<path d="M94 80q6-5 12 0"/></g>` + mund(100, 122, 17, st) + K(52, 112, 8, '#f08ab4') + K(148, 112, 8, '#f08ab4');
    } else if (art === 'klette') {
      vor = Array.from({ length: 13 }, (_, i) => { const a = (i * 15 - 180) * Math.PI / 180, x = 100 + Math.cos(a) * 84, y = 112 + Math.sin(a) * 84, X = 100 + Math.cos(a) * 103, Y = 112 + Math.sin(a) * 103, px = -Math.sin(a) * 9, py = Math.cos(a) * 9; return P(`M${x + px} ${y + py}L${X} ${Y}L${x - px} ${y - py}z`, d) + K(X, Y, 4, INK); }).join('');
      nach = zünder(100, 27, .9);
    } else if (art === 'gier') {
      nach = zünder(100, 27) + (st === 'schlaf' ? '' : L('M52 30l10 12M148 30l-10 12', 7));
      gesicht = augen(74, 126, 68, 13, st) + (st === 'ruhig' ? P('M48 94h104q-4 44-52 44T48 94z', INK) + P('M54 94h16l-8 15zM76 94h16l-8 15zM108 94h16l-8 15zM130 94h16l-8 15z', '#fff') + P('M76 130q24-22 48 0-10 8-24 8t-24-8z', '#ff7d8c') : mund(100, 108, 30, st));
    } else if (art === 'blind') {
      nach = zünder(100, 27) + `<g transform="rotate(-20 146 50)"><rect x="126" y="42" width="42" height="17" rx="8" fill="#fff3d6"/><rect x="141" y="42" width="12" height="17" fill="#f2c9a0"/></g>`;
      if (st === 'ruhig' || st === 'schlaf') gesicht = P('M46 70h48v12q-2 20-24 20T46 82zM106 70h48v12q-2 20-24 20t-24-20z', INK) + L('M34 70h132', 7) + L('M56 78l8 10M116 78l8 10', 4, '#8d7fb3') + mund(100, 120, 18, st);
    } else if (art === 'uhr') {
      nach = P('M100-12L176 46l-12 14L100 14 36 60 24 46z', '#7a4524') + (st === 'schlaf' ? '' : funke(168, 28, .7)) + `<circle cx="100" cy="42" r="15" fill="${INK}"/>` + (st === 'lach' || st === 'kitzel' ? K(100, 40, 11, '#ffd84a') + P('M106 38l16 4-15 6z', '#ff5a2e') + K(102, 37, 2.5, INK) : L('M100 42v-8M100 42l6 3', 3.5, '#fff'));
      gesicht = augen(72, 128, 86, 14, st) + mund(100, 118, 19, st);
    } else nach = zünder(100, 27);
    if (st === 'kitzel') gesicht += schweiß(150, 62) + schweiß(46, 74);
    return `<svg class="bombe" preserveAspectRatio="xMidYMax meet" viewBox="${ganz ? '4 -22 192 222' : '0 -14 200 160'}" aria-hidden="true">${vor}${kugel(100, 112, 84)}${nach}${gesicht}</svg>`;
  }

  const KABEL = [['#ffffff', '#c9c3d6'], ['#2fd6c3', '#0f6f78'], ['#ff6fae', '#ffffff']];
  /** Ein Kabel zwischen zwei Buchsen. zustand: '', 'ab' oder 'knall'. */
  function kabel(f, i, zustand) {
    const b = [7, -6, 4, -8, 6][i % 5], [c, m] = KABEL[f];
    const muster = (d) => L(d, 11, c) + (f === 1 ? `<path d="${d}" fill="none" stroke="${m}" stroke-width="11" stroke-dasharray="5 8"/>` : f === 2 ? `<path d="${d}" fill="none" stroke="${m}" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 11"/>` : L(d, 3, m));
    const buchse = (y) => `<rect x="9" y="${y}" width="26" height="11" rx="4" fill="#8f7fb0"/>`;
    const litze = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${L('M0 0v9M-3 0l-4 8M3 0l4 8', 2.4, '#ffb03a')}</g>`;
    let innen;
    if (!zustand) innen = `<g class="draht">${muster(`M22 8C${22 + b} 24 ${22 - b} 50 22 68`)}</g>`;
    else innen = `<g class="oben">${litze(16, 24, 24)}${muster('M22 8Q23 18 17 23')}</g><g class="unten">${litze(28, 54, 205)}${muster('M22 68Q21 59 27 54')}</g>`;
    if (zustand === 'knall') innen = P('M22 12l6 12 12-6-4 12 8 8-10 4 3 14-12-7-10 8 1-13-13-3 9-9-5-12 11 4z', '#ff5a2e') + K(22, 37, 7, '#fff3b0') + `<g opacity=".45">${innen}</g>`;
    return `<svg viewBox="0 0 44 76" aria-hidden="true">${innen}${buchse(0)}${buchse(65)}</svg>`;
  }
  const zange = `<svg class="zange" viewBox="0 0 80 120" aria-hidden="true"><g class="backe l">${P('M38 46C20 38 16 18 30 4c1 14 6 20 12 24z', '#cfd6e4')}<path d="M42 50C56 66 60 88 54 116" fill="none" stroke="#f23d3d" stroke-width="13" stroke-linecap="round"/></g><g class="backe r">${P('M42 46C60 38 64 18 50 4c-1 14-6 20-12 24z', '#eef1f7')}<path d="M38 50C24 66 20 88 26 116" fill="none" stroke="#c92636" stroke-width="13" stroke-linecap="round"/></g>${K(40, 48, 8, INK)}</svg>`;
  const muenze = `<svg class="mz" viewBox="0 0 20 20" aria-label="Münzen">${K(10, 10, 9.5, '#d98a00')}${K(10, 9, 8.4, '#ffc93c')}<path d="M10 5v8" stroke="#b87200" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  const topf = `<svg viewBox="0 0 90 84" aria-hidden="true">${K(28, 24, 11, '#ffc93c')}${K(48, 17, 12, '#ffd865')}${K(66, 25, 11, '#ffc93c')}<rect x="6" y="26" width="78" height="13" rx="6.5" fill="#54307f"/>${P('M11 38h68q6 44-34 44T11 38z', '#3f2068')}</svg>`;
  const knall = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${P('M0-98l17 42 34-32-5 45 48-13-31 35 35 22-42 10 18 44-41-20-9 45-24-37-31 34-1-46-45 13 25-37-46-15 43-17-27-39 45 12z', '#ff5a2e')}${P('M0-62l13 27 24-18-4 30 32-5-21 22 23 17-30 5 9 29-27-14-9 29-15-26-22 21 1-31-30 6 18-24-29-13 30-9-15-27 29 9z', '#ffc400')}${K(0, 0, 26, '#fff8d8')}</svg>`;
  const lupe = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13" cy="13" r="8.500" fill="#d8f3ff" stroke="currentColor" stroke-width="4.500"/><path d="M20 20l8 8" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>`;
  const hand = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 16h14M12 8l9 8-9 8" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 5v22" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>`;
  const gut = `<svg viewBox="0 0 24 24" aria-hidden="true">${K(12, 12, 12, '#12b76a')}${L('M6.500 12.500l4 4 7-8', 3.6, '#fff')}</svg>`;
  const schlecht = `<svg viewBox="0 0 24 24" aria-hidden="true">${K(12, 12, 12, '#ff5a2e')}${L('M7.500 7.500l9 9M16.500 7.500l-9 9', 3.6, '#fff')}</svg>`;
  const herz = (voll) => `<svg class="herz" viewBox="0 0 24 22" aria-hidden="true">${P('M12 21C2 14 0 9 1.500 5 3.500 0 10 0 12 5c2-5 8.500-5 10.500 0C24 9 22 14 12 21z', voll ? '#f23d3d' : '#2b114533')}</svg>`;
  const mal2 = `<svg viewBox="0 0 32 32" aria-hidden="true"><text x="16" y="26" text-anchor="middle" font-family="Bagel Fat One" font-size="27" fill="currentColor">×2</text></svg>`;
  window.Bilder = { herz, mal2, bombe, kabel, zange, muenze, topf, knall, lupe, hand, gut, schlecht, KÖRPER };
})();
