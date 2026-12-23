/* Alles Gezeichnete: Spielkarten in zwei Blättern und die Köpfe der Gegner, als SVG-Text. */
(() => {
  const T = '#2b1145';
  const DECKS = {
    dd: { name: 'Doppeldeutsch', farben: ['Herz', 'Schelle', 'Laub', 'Eichel'], rang: ['U', 'O', 'K', '10', 'A'], voll: ['Unter', 'Ober', 'König', 'Zehner', 'Ass'] },
    fr: { name: 'Französisch', farben: ['Herz', 'Karo', 'Pik', 'Kreuz'], rang: ['B', 'D', 'K', '10', 'A'], voll: ['Bube', 'Dame', 'König', 'Zehner', 'Ass'] },
  };
  const TON = { dd: ['#d32f45', '#d98200', '#2f8a4a', '#8a5426'], fr: ['#d32f45', '#d98200', T, '#2f8a4a'] };

  // Farbzeichen im Feld 24 x 24
  const herz = '<path d="M12 22C5 16 1.500 12.500 1.500 8a5.300 5.300 0 0 1 10.500-1.800A5.300 5.300 0 0 1 22.500 8c0 4.500-3.500 8-10.500 14z" fill="#d32f45"/>';
  const ZEICHEN = {
    dd: [
      herz,
      `<circle cx="12" cy="12.500" r="10" fill="#f0a21c"/><path d="M2 11.500h20v3.600H2z" fill="#b8420f"/><circle cx="12" cy="18.300" r="1.700" fill="${T}"/><path d="M12 18v4" stroke="${T}" stroke-width="1.500"/><path d="M9.500 3.200a2.500 2.500 0 0 1 5 0" fill="none" stroke="#b8420f" stroke-width="2"/>`,
      '<path d="M12 1C18 5.500 23 9.500 21.500 14.500c-1.300 4-6.500 4-9.500 1.300-3 2.700-8.200 2.700-9.500-1.300C1 9.500 6 5.500 12 1z" fill="#2f8a4a"/><path d="M12 7v13q0 2 2.500 3" fill="none" stroke="#1c5c30" stroke-width="2" stroke-linecap="round"/>',
      '<path d="M5 10h14c0 6-3.500 10.500-7 13-3.500-2.500-7-7-7-13z" fill="#d08a3e"/><path d="M2.500 11c0-5.500 4.300-8 9.500-8s9.500 2.500 9.500 8q-9.500 3-19 0z" fill="#6b3d1a"/><path d="M12 4V.800" stroke="#6b3d1a" stroke-width="2.600" stroke-linecap="round"/>',
    ],
    fr: [
      herz,
      '<path d="M12 .800L21.500 12 12 23.200 2.500 12z" fill="#e58a00"/>',
      `<path d="M12 1.500c5 5 10 8 10 13 0 4.300-6 5.300-8.500 2 0 2 .8 4.500 2.500 6H8c1.700-1.500 2.500-4 2.500-6-2.500 3.300-8.500 2.300-8.500-2 0-5 5-8 10-13z" fill="${T}"/>`,
      '<circle cx="12" cy="6.300" r="5" fill="#2f8a4a"/><circle cx="6.300" cy="14" r="5" fill="#2f8a4a"/><circle cx="17.700" cy="14" r="5" fill="#2f8a4a"/><path d="M12 9c0 6-.8 10-4 13.500h8C12.800 19 12 15 12 9z" fill="#2f8a4a"/><circle cx="12" cy="12" r="3" fill="#2f8a4a"/>',
    ],
  };
  const zeichen = (d, f) => `<svg class="zeichen" viewBox="0 0 24 24" aria-hidden="true">${ZEICHEN[d][f]}</svg>`;
  const pip = (d, f, x, y, g) => `<svg x="${x - g / 2}" y="${y - g / 2}" width="${g}" height="${g}" viewBox="0 0 24 24">${ZEICHEN[d][f]}</svg>`;

  const augen = (y) => `<circle cx="42" cy="${y}" r="3" fill="${T}"/><circle cx="60" cy="${y}" r="3" fill="${T}"/>`;
  const strich = (d, f = T, w = 3) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  function figur(d, r, ton) {
    const leib = `<path d="M4 160c0-34 18-46 47-46s47 12 47 46z" fill="${ton}"/>`;
    if (r === 2) return leib + `
      <path d="M22 122q29 14 58 0l5 11q-34 16-68 0z" fill="#fff"/><path d="M28 129l3 5M42 133l1 5M60 133l-1 5M74 129l-3 5" stroke="${T}" stroke-width="3" stroke-linecap="round"/>
      <path d="M28 76h46v22a23 23 0 0 1-46 0z" fill="#ffd9bd"/>
      <path d="M26 84c0 34 12 44 25 46 13-2 25-12 25-46-4 8-8 11-14 11-5 0-8-3-11-3s-6 3-11 3c-6 0-10-3-14-11z" fill="#e9e2f2"/>
      ${strich('M44 105q7 4 14 0')}${augen(83)}
      <path d="M24 76l-5-28 16 11 16-17 16 17 16-11-5 28q-27 7-54 0z" fill="#ffc52e"/><circle cx="51" cy="66" r="4.500" fill="${ton}"/><path d="M24 76q27 7 54 0l-1 5q-26 7-52 0z" fill="#d98200"/>`;
    if (r === 1 && d === 'fr') return `<path d="M20 126C14 90 22 56 51 56s37 34 31 70z" fill="#8a3b1e"/>` + leib + `
      <path d="M36 114q15 18 30 0l4 4q-19 24-38 0z" fill="#fff"/><path d="M43 98h16v18q-8 8-16 0z" fill="#f4bfa0"/>
      <path d="M30 80c0-12 8-16 21-16s21 4 21 16c0 18-9 29-21 29S30 98 30 80z" fill="#ffd9bd"/>
      <path d="M28 86c2-14 10-18 20-22 8 8 18 8 26 20 0-20-8-28-23-28S26 66 28 86z" fill="#a84a26"/>
      ${augen(86)}${strich('M44 98q7 6 14 0', '#d32f45', 4)}<circle cx="35" cy="95" r="4" fill="#f4a08f"/><circle cx="67" cy="95" r="4" fill="#f4a08f"/>
      <path d="M30 60l3-12 9 6 9-10 9 10 9-6 3 12q-21-8-42 0z" fill="#ffc52e"/>`;
    if (r === 1) return leib + `
      <path d="M44 114h14v46H44z" fill="#fff"/><circle cx="51" cy="130" r="3" fill="${T}"/><circle cx="51" cy="144" r="3" fill="${T}"/><path d="M36 114l15 14-20 16zM66 114l-15 14 20 16z" fill="#fff" opacity=".35"/>
      <path d="M29 72h44v18a22 24 0 0 1-44 0z" fill="#ffd9bd"/>${augen(85)}
      <path d="M51 94c-6-3-14 0-20 7 8 3 16 2 20-3 4 5 12 6 20 3-6-7-14-10-20-7z" fill="#5a2d16"/>${strich('M46 105q5 3 10 0')}
      <path d="M12 74q39-14 78 0-4 7-39 7t-39-7z" fill="${T}"/><path d="M27 70c0-22 8-28 24-28s24 6 24 28q-24-7-48 0z" fill="${ton}"/><path d="M27 70q24-7 48 0v-7q-24-7-48 0z" fill="#ffc52e"/><path d="M70 62C74 44 84 38 92 38c-2 12-8 22-19 26z" fill="#fff"/>`;
    return leib + `
      <path d="M34 114q17 14 34 0l3 8q-20 14-40 0z" fill="#ffc52e"/>
      <path d="M26 76h50l2 26q-6 8-12 4H36q-8 4-12-4z" fill="#e0a03a"/><path d="M31 74h40v18a20 22 0 0 1-40 0z" fill="#ffd9bd"/>
      ${augen(88)}${strich('M43 99q8 8 16 0')}<circle cx="36" cy="96" r="4" fill="#f4a08f"/><circle cx="66" cy="96" r="4" fill="#f4a08f"/>
      <path d="M31 84c6-2 9-6 10-9 8 6 20 7 30 7v-12H31z" fill="#e0a03a"/>
      <path d="M22 72c-2-20 12-28 32-26 16 1 26 10 24 26q-28-9-56 0z" fill="${ton}"/><path d="M22 73q28-9 56 0l-1 6q-27-8-54 0z" fill="#fff"/>`;
  }

  function vorne(d, c) {
    const f = Math.floor(c / 5), r = c % 5, D = DECKS[d], ton = TON[d][f];
    let bild = '';
    if (r === 4) {
      bild = `<circle cx="50" cy="92" r="37" fill="${ton}" opacity=".13"/>` + pip(d, f, 50, 92, 58);
    } else if (r === 3) {
      for (const y of [58, 81, 104, 127]) bild += pip(d, f, 30, y, 17) + pip(d, f, 70, y, 17);
      bild += pip(d, f, 50, 69.5, 17) + pip(d, f, 50, 115.5, 17);
    } else {
      // wie im echten Blatt: der Ober trägt das Zeichen oben, der Unter unten
      bild = figur(d, r, ton === T ? '#5a4a86' : ton) + pip(d, f, 80, r === 0 && d === 'dd' ? 138 : 24, 27);
      if (r === 0 && d === 'dd') bild = figur(d, r, ton) + `<circle cx="80" cy="137" r="18" fill="#fffaf0"/>` + pip(d, f, 80, 137, 24);
    }
    return `<svg viewBox="0 0 100 156" aria-hidden="true">${bild}
      <text x="${r === 3 ? 5 : 8}" y="37" font-size="38" fill="${ton}" class="ecke">${D.rang[r]}</text>${r === 3 ? pip(d, f, 60, 24, 24) : pip(d, f, r === 4 ? 78 : 43, 24, r === 4 ? 26 : 20)}</svg>`;
  }
  const hinten = () => {
    let r = '';
    for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) r += `<path d="M${20 + x * 20} ${17 + y * 24.4}l7 9-7 9-7-9z"/>`;
    return `<svg viewBox="0 0 100 156" aria-hidden="true"><rect x="7" y="7" width="86" height="142" rx="7" fill="#1d5f63"/><g fill="#f5c451">${r}</g></svg>`;
  };

  // Köpfe, Feld 100 x 100, laune: ruhig | froh | grant
  const mund = (l, y = 72) => (l === 'froh' ? `<path d="M37 ${y - 3}q13 5 26 0-2 15-13 15t-13-15z" fill="${T}"/><path d="M43 ${y + 7}q7-4 14 0-6 6-14 0z" fill="#f2566a"/>`
    : strich(l === 'grant' ? `M39 ${y + 5}q11-9 22 0` : `M40 ${y + 1}q10 5 20 0`, T, 4));
  const brauen = (l) => (l === 'grant' ? strich('M31 42l13 5M69 42l-13 5', T, 4) : l === 'froh' ? strich('M31 42q6-5 12-1M69 42q-6-5-12-1', T, 4) : '');
  const blick = (y = 53) => `<circle cx="38" cy="${y}" r="4.200" fill="${T}"/><circle cx="62" cy="${y}" r="4.200" fill="${T}"/>`;
  const KOPF = {
    ferdl: (l) => `<path d="M8 104c0-18 16-22 42-22s42 4 42 22z" fill="#3f7d4a"/><path d="M36 82l14 14 14-14z" fill="#fff"/>
      <circle cx="20" cy="58" r="7" fill="#f4bfa0"/><circle cx="80" cy="58" r="7" fill="#f4bfa0"/><path d="M21 40h58v18c0 22-14 31-29 31S21 80 21 58z" fill="#ffd9bd"/>
      <circle cx="28" cy="66" r="7" fill="#f4a08f"/><circle cx="72" cy="66" r="7" fill="#f4a08f"/>${blick()}${brauen(l)}${mund(l, 76)}<ellipse cx="50" cy="62" rx="8" ry="7" fill="#e8604c"/>
      <path d="M8 38q42-12 84 0-6 7-42 7T8 38z" fill="#4c3a22"/><path d="M22 35C22 12 34 8 50 8s28 4 28 27q-28-7-56 0z" fill="#6f5530"/><path d="M22 35q28-7 56 0v-7q-28-7-56 0z" fill="#f5c451"/><path d="M72 28C74 10 84 4 92 4c0 12-6 22-17 26z" fill="#fff"/>`,
    resi: (l) => `<circle cx="50" cy="14" r="13" fill="#b9b2c9"/><path d="M8 104c0-18 16-22 42-22s42 4 42 22z" fill="#c2415e"/><path d="M30 83q20 20 40 0l6 21H24z" fill="#fff"/>
      <path d="M16 62C10 32 26 18 50 18s40 14 34 44z" fill="#cfc9dc"/><path d="M22 46h56v14c0 20-14 28-28 28S22 80 22 60z" fill="#ffd9bd"/><path d="M20 54c4-16 18-18 30-24 12 6 26 8 30 24 0-24-10-32-30-32S20 30 20 54z" fill="#cfc9dc"/>
      ${blick(55)}${brauen(l)}<circle cx="38" cy="55" r="10.500" fill="none" stroke="#7a2140" stroke-width="3.500"/><circle cx="62" cy="55" r="10.500" fill="none" stroke="#7a2140" stroke-width="3.500"/>${strich('M48.500 54h3', '#7a2140', 3.5)}
      <circle cx="27" cy="69" r="5" fill="#f4a08f"/><circle cx="73" cy="69" r="5" fill="#f4a08f"/>${mund(l, 74)}<circle cx="19" cy="69" r="4" fill="#f5c451"/><circle cx="81" cy="69" r="4" fill="#f5c451"/>`,
    hofrat: (l) => `<path d="M8 104c0-18 16-22 42-22s42 4 42 22z" fill="#33285a"/><path d="M34 82l16 18 16-18z" fill="#fff"/><path d="M50 90l-12-6v12zM50 90l12-6v12z" fill="#d32f45"/>
      <circle cx="21" cy="56" r="6" fill="#f0c6aa"/><circle cx="79" cy="56" r="6" fill="#f0c6aa"/><path d="M23 40c0-18 12-26 27-26s27 8 27 26v20c0 20-13 28-27 28S23 80 23 60z" fill="#f8dcc6"/>
      <path d="M17 52c-2-12 2-22 9-26 0 10 0 18-3 26zM83 52c2-12-2-22-9-26 0 10 0 18 3 26z" fill="#fff"/>${strich('M40 25q10-4 20 0', '#e0b89c', 3)}
      ${blick()}${brauen(l)}<circle cx="62" cy="53" r="10" fill="#fff" opacity=".35"/><circle cx="62" cy="53" r="10" fill="none" stroke="#f5c451" stroke-width="3.500"/>${strich('M72 56q8 14 2 32', '#f5c451', 2)}
      ${mund(l, 78)}<path d="M50 66c-8-5-20-3-32-8 2 12 14 18 24 16 4-1 6-3 8-5 2 2 4 4 8 5 10 2 22-4 24-16-12 5-24 3-32 8z" fill="#fff"/>`,
    poldi: (l) => `<path d="M8 104c0-18 16-22 42-22s42 4 42 22z" fill="#f08a24"/><path d="M40 84h20l-10 14z" fill="#ffd9bd"/><circle cx="20" cy="58" r="7" fill="#f4bfa0"/><circle cx="80" cy="58" r="7" fill="#f4bfa0"/><path d="M22 36h56v24c0 20-14 28-28 28S22 80 22 60z" fill="#ffd9bd"/>
      <path d="M20 50c-2-10 0-18 4-22h52c4 4 6 12 4 22l-8-12-9 7-8-8-10 8-9-8-8 7z" fill="#d9662b"/>${blick(56)}${brauen(l)}<circle cx="29" cy="66" r="1.800" fill="#c9702c"/><circle cx="34" cy="69" r="1.800" fill="#c9702c"/><circle cx="66" cy="69" r="1.800" fill="#c9702c"/><circle cx="71" cy="66" r="1.800" fill="#c9702c"/>${mund(l, 74)}
      <path d="M18 34C18 14 34 8 50 8s32 6 32 26q-32-10-64 0z" fill="#2b6cff"/><path d="M38 32q12-4 24 0v-9q-12-4-24 0z" fill="#ffd9bd"/><path d="M36 24q14-6 28 0" fill="none" stroke="#2b6cff" stroke-width="5"/>`,
    burgl: (l) => `<path d="M8 104c0-18 16-22 42-22s42 4 42 22z" fill="#2f6f9e"/><path d="M50 82l-20 20h40z" fill="#fff"/><path d="M13 58C10 26 28 10 50 10s40 16 37 48c-2 20-18 34-37 34S15 78 13 58z" fill="#f5c451"/><path d="M40 86l10 8 10-8 6 14-16-5-16 5z" fill="#e0a12e"/>
      <path d="M24 50c4-14 14-20 26-20s22 6 26 20v10c0 18-12 26-26 26S24 78 24 60z" fill="#ffd9bd"/><path d="M24 52c4-14 12-18 26-18s22 4 26 18c-10-4-20-8-26-14-6 6-16 10-26 14z" fill="#8a5426"/><g fill="#d32f45"><circle cx="28" cy="26" r="3.500"/><circle cx="50" cy="19" r="3.500"/><circle cx="72" cy="26" r="3.500"/></g>
      ${blick(57)}${brauen(l)}<circle cx="31" cy="68" r="7" fill="#f4908a"/><circle cx="69" cy="68" r="7" fill="#f4908a"/>${mund(l, 74)}`,
    pfarrer: (l) => `<path d="M8 104c0-18 16-22 42-22s42 4 42 22z" fill="${T}"/><path d="M36 82h28l-3 12H39z" fill="${T}"/><path d="M42 84h16v9H42z" fill="#fff"/><circle cx="19" cy="56" r="7" fill="#f4bfa0"/><circle cx="81" cy="56" r="7" fill="#f4bfa0"/><path d="M20 44c0-20 14-30 30-30s30 10 30 30v16c0 20-14 28-30 28S20 80 20 60z" fill="#ffd9bd"/>
      <path d="M17 54c-3-14 0-22 5-26 2 8 2 16 2 24zM83 54c3-14 0-22-5-26-2 8-2 16-2 24z" fill="#8c7fa6"/>${strich('M40 24q8-5 16-2', '#fff', 4)}${blick(53)}${brauen(l)}${strich('M30 45q7-5 14 0M56 45q7-5 14 0', '#8c7fa6', 4)}<circle cx="30" cy="66" r="6" fill="#f4a08f"/><circle cx="70" cy="66" r="6" fill="#f4a08f"/>${mund(l, 72)}`,
    inspektor: (l) => `<path d="M8 104c0-18 16-22 42-22s42 4 42 22z" fill="#2c5c8f"/><path d="M40 82l10 12 10-12z" fill="#fff"/><path d="M47 90h6l2 14H45z" fill="${T}"/><circle cx="74" cy="93" r="4" fill="#f5c451"/><circle cx="21" cy="58" r="6" fill="#e8b48f"/><circle cx="79" cy="58" r="6" fill="#e8b48f"/><path d="M22 40h56v20c0 20-14 28-28 28S22 80 22 60z" fill="#f4c7a1"/>
      ${blick(55)}${brauen(l)}${mund(l, 79)}<path d="M50 64c-6-3-17-1-19 9 7 1 14 0 19-4 5 4 12 5 19 4-2-10-13-12-19-9z" fill="#4c2a18"/><path d="M18 42q32-12 64 0l2 6q-34-9-68 0z" fill="${T}"/><path d="M20 40C12 26 18 12 50 10c32 2 38 16 30 30q-30-10-60 0z" fill="#2c5c8f"/><path d="M20 40q30-10 60 0l1-6q-31-10-62 0z" fill="#d32f45"/><circle cx="50" cy="23" r="6" fill="#f5c451"/>`,
    mensch: (l, i) => { const f = ['#f23d3d', '#2b6cff'][i]; return `<path d="M8 104c0-18 16-22 42-22s42 4 42 22z" fill="${f}"/><path d="M22 42h56v18c0 20-14 28-28 28S22 80 22 60z" fill="#ffd9bd"/>
      ${blick(56)}${brauen(l)}<circle cx="29" cy="68" r="5" fill="#f4a08f"/><circle cx="71" cy="68" r="5" fill="#f4a08f"/>${mund(l, 72)}<path d="M16 46C14 20 30 10 50 10s36 10 34 36q-34-12-68 0z" fill="${f}"/><path d="M16 47q34-12 68 0v-8q-34-12-68 0z" fill="#fff"/>`; },
  };
  const kopf = (wer, laune = 'ruhig', i = 0) => `<svg class="kopf" viewBox="0 0 100 100" aria-hidden="true">${KOPF[wer](laune, i)}</svg>`;

  window.Bild = { DECKS, zeichen, vorne, hinten, kopf };
})();
