/* Die sechs Gäste als SVG. Pfand 0 bis 3: erst fehlt der Hut, dann die Fliege, dann die Jacke, und es bleibt das Fass. */
(() => {
  const T = '#2b1145';
  const NAMEN = ['Fuchs', 'Elefant', 'Löwe', 'Frosch', 'Schwein', 'Sittich'];
  const F = [['#f23d3d', '#b51f2c'], ['#2b6cff', '#1746b8'], ['#ffc400', '#d98a00'], ['#12b76a', '#0a7f49'], ['#ff7ac8', '#d6459c'], ['#7deaf0', '#36b3c0']];
  const augen = (y, d, m, r = 7) => {
    if (m === 'froh') return `<path d="M${50 - d - r} ${y + 2}q${r} -9 ${2 * r} 0M${50 + d - r} ${y + 2}q${r} -9 ${2 * r} 0" fill="none" stroke="${T}" stroke-width="3.6" stroke-linecap="round"/>`;
    const p = m === 'schlau' ? 3 : 0;
    return `<circle cx="${50 - d}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${50 + d}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${50 - d + p}" cy="${y + 1}" r="3.4" fill="${T}"/><circle cx="${50 + d + p}" cy="${y + 1}" r="3.4" fill="${T}"/>`
      + (m === 'schlau' ? `<path d="M${50 - d - r} ${y - 9}l${2 * r} 4M${50 + d - r} ${y - 5}l${2 * r} -4" stroke="${T}" stroke-width="3.4" stroke-linecap="round"/>` : m === 'pleite' ? `<path d="M${50 - d - r} ${y - 7}l${2 * r} -4M${50 + d - r} ${y - 11}l${2 * r} 4" stroke="${T}" stroke-width="3.4" stroke-linecap="round"/>` : '');
  };
  const mund = (x, y, m, b = 9) => `<path d="M${x - b} ${m === 'pleite' ? y + 4 : y}q${b} ${m === 'pleite' ? -8 : m === 'froh' ? 13 : 7} ${2 * b} 0${m === 'froh' ? 'z' : ''}" fill="${m === 'froh' ? T : 'none'}" stroke="${T}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const KOPF = [
    (f, d, m) => `<path d="M24 46L20 14l20 13h20l20-13-4 32c4 14-14 30-26 32-12-2-30-18-26-32z" fill="${f}"/><path d="M25 21l3 14 8-6zM75 21l-3 14-8-6z" fill="${d}"/><path d="M26 50c10-2 18 4 24 14 6-10 14-16 24-14 0 14-14 26-24 28-10-2-24-14-24-28z" fill="#fff"/>${augen(44, 13, m)}<ellipse cx="50" cy="62" rx="5" ry="4" fill="${T}"/>${mund(50, 69, m, 6)}`,
    (f, d, m) => `<ellipse cx="17" cy="42" rx="17" ry="22" fill="${d}"/><ellipse cx="83" cy="42" rx="17" ry="22" fill="${d}"/><ellipse cx="50" cy="44" rx="27" ry="28" fill="${f}"/>${augen(38, 12, m)}<path d="M36 58q-3 7 2 12M65 58q3 6-1 9" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M43 50h14c0 12 0 20 4 26 3 5 9 4 11 0" fill="none" stroke="${d}" stroke-width="13" stroke-linecap="round"/><path d="M50 50c0 14 2 22 8 27 5 4 12 2 14-2" fill="none" stroke="${f}" stroke-width="12" stroke-linecap="round"/>`,
    (f, d, m) => `<path d="M50 6l9 8 12-4 3 12 13 3-3 13 9 9-9 9 3 13-13 3-3 12-12-3-9 8-9-8-12 3-3-12-13-3 3-13-9-9 9-9-3-13 13-3 3-12 12 4z" fill="${d}"/><circle cx="50" cy="46" r="25" fill="${f}"/>${augen(40, 11, m)}<ellipse cx="50" cy="56" rx="13" ry="9" fill="#fff3c9"/><path d="M45 50h10l-5 6z" fill="${T}" stroke="${T}" stroke-width="2" stroke-linejoin="round"/>${mund(50, 60, m, 6)}`,
    (f, d, m) => `<circle cx="32" cy="26" r="13" fill="${f}"/><circle cx="68" cy="26" r="13" fill="${f}"/><ellipse cx="50" cy="50" rx="34" ry="27" fill="${f}"/>${augen(26, 18, m, 8)}<path d="M22 54${m === 'pleite' ? 'q28 -10 56 0' : 'q28 20 56 0'}" fill="none" stroke="${T}" stroke-width="3.6" stroke-linecap="round"/><circle cx="46" cy="45" r="1.8" fill="${T}"/><circle cx="54" cy="45" r="1.8" fill="${T}"/><ellipse cx="24" cy="48" rx="6" ry="4" fill="${d}"/><ellipse cx="76" cy="48" rx="6" ry="4" fill="${d}"/>`,
    (f, d, m) => `<path d="M24 34L20 14l20 8zM76 34l4-20-20 8z" fill="${d}"/><ellipse cx="50" cy="46" rx="31" ry="29" fill="${f}"/>${augen(38, 14, m)}<ellipse cx="50" cy="54" rx="14" ry="10" fill="${d}"/><ellipse cx="45" cy="54" rx="2.600" ry="4" fill="${T}"/><ellipse cx="55" cy="54" rx="2.600" ry="4" fill="${T}"/>${mund(50, 67, m, 7)}`,
    (f, d, m) => `<path d="M44 16q2-14 12-12-6 4-2 10M50 16q8-10 16-4-8 0-8 6" fill="${d}"/><path d="M22 46c0-20 12-32 28-32s28 12 28 32-10 32-28 32-28-12-28-32z" fill="${f}"/><path d="M30 24q20-14 40 0M28 32q5-5 10-4M72 32q-5-5-10-4" fill="none" stroke="${d}" stroke-width="3.6" stroke-linecap="round"/>${augen(42, 14, m)}<path d="M40 50q10-10 20 0-2 12-10 17-8-5-10-17z" fill="#ffb02e"/><path d="M42 54q8 4 16 0" stroke="${T}" stroke-width="2.600" fill="none"/><circle cx="29" cy="58" r="5" fill="${d}"/><circle cx="71" cy="58" r="5" fill="${d}"/>`,
  ];
  const HUTY = [21, 20, 18, 22, 19, 17];
  function gast(i, pfand = 0, m = 'normal') {
    const [f, d] = F[i];
    const leib = pfand < 3
      ? `<path d="M10 104c0-20 16-29 40-29s40 9 40 29z" fill="${T}"/><path d="M36 76h28L50 104z" fill="#fff"/><path d="M36 76l-9 6 17 22h6zM64 76l9 6-17 22h-6z" fill="#4a2a70"/>`
      : `<path d="M14 104c0-20 14-30 36-30s36 10 36 30z" fill="${f}"/><path d="M24 74l5 18M76 74l-5 18" stroke="#6b3a1c" stroke-width="5"/><path d="M20 90h60v14H20z" fill="#c98a4b"/><path d="M34 90v14M50 90v14M66 90v14" stroke="#8d5727" stroke-width="3"/><path d="M18 90h64" stroke="#6b3a1c" stroke-width="5" stroke-linecap="round"/>`;
    const fliege = pfand < 2 ? `<path d="M50 84l-13-7v14zM50 84l13-7v14z" fill="${i === 0 ? '#ffd76a' : '#f23d3d'}" stroke="${T}" stroke-width="1.500"/><circle cx="50" cy="84" r="3.500" fill="${T}"/>` : '';
    const hut = pfand < 1 ? `<g transform="translate(0 ${HUTY[i] - 20}) rotate(-7 50 18)"><path d="M33 -9h34l-2 26H35z" fill="${T}"/><path d="M34.500 9h31l-.6 8H35z" fill="#ffd76a"/><path d="M24 18q26 7 52 0" stroke="${T}" stroke-width="6" stroke-linecap="round" fill="none"/></g>` : '';
    return `<svg viewBox="0 -14 100 118" aria-hidden="true">${leib}${KOPF[i](f, d, m)}${fliege}${hut}</svg>`;
  }
  window.Figuren = { NAMEN, F, gast };
})();
