/* Alle Bilder als SVG: Schiffe von oben (Bug rechts, 100 je Feld), Kapitäne und Zeichen. */
(() => {
  const INK = '#2b1145', TON = ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a', '#ff7ac8', '#7deaf0'], DUNKEL = ['#c02134', '#194ac4', '#e09400', '#0a8a50', '#d6479c', '#2a9fb4'];
  const auge = (x, y, r = 13, tot) => (tot ? `<path d="M${x - r * 0.7} ${y - r * 0.7}l${r * 1.4} ${r * 1.4}m0-${r * 1.4}l-${r * 1.4} ${r * 1.4}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.28}" cy="${y}" r="${r * 0.55}" fill="${INK}"/>`);
  const S = {
    dampfer: (a, b, w, t) => `<path d="M12 50C12 24 26 14 60 14H285C338 14 376 32 392 50 376 68 338 86 285 86H60C26 86 12 76 12 50z" fill="${a}"/><path d="M12 50C12 76 26 86 60 86H285C338 86 376 68 392 50z" fill="${b}"/>
      <rect x="42" y="28" width="212" height="44" rx="14" fill="${w}"/><path d="M42 54h212v4a14 14 0 0 1-14 14H56a14 14 0 0 1-14-14z" fill="${INK}" opacity=".14"/>
      ${[78, 134, 190].map((x) => `<circle cx="${x}" cy="50" r="21" fill="${b}"/><circle cx="${x}" cy="50" r="21" fill="none" stroke="${w}" stroke-width="5"/><circle cx="${x}" cy="50" r="11" fill="${INK}"/>`).join('')}
      <path d="M270 26v48" stroke="${w}" stroke-width="8" stroke-linecap="round"/>${auge(312, 34, 14, t)}${auge(312, 66, 14, t)}`,
    faehre: (a, b, w, t) => `<rect x="10" y="12" width="280" height="76" rx="20" fill="${a}"/><path d="M10 50h280v18a20 20 0 0 1-20 20H30a20 20 0 0 1-20-20z" fill="${b}"/>
      <rect x="28" y="24" width="190" height="52" rx="8" fill="${INK}" opacity=".82"/><path d="M38 50h168" stroke="${w}" stroke-width="4" stroke-dasharray="14 11"/>
      <rect x="38" y="29" width="46" height="16" rx="6" fill="#ff8fb8"/><rect x="98" y="29" width="42" height="16" rx="6" fill="#fff"/><rect x="60" y="55" width="50" height="16" rx="6" fill="#ffd84a"/><rect x="132" y="55" width="66" height="16" rx="5" fill="#7fe0d0"/>
      <path d="M232 20v60" stroke="${w}" stroke-width="9" stroke-linecap="round"/>${auge(260, 33, 13, t)}${auge(260, 67, 13, t)}`,
    uboot: (a, b, w, t) => `<path d="M30 50L8 26v48z" fill="${b}"/><path d="M22 50C22 26 60 16 120 16h90c50 0 80 16 80 34s-30 34-80 34h-90C60 84 22 74 22 50z" fill="${a}"/><path d="M22 50c0 24 38 34 98 34h90c50 0 80-16 80-34z" fill="${b}"/>
      <path d="M60 50h26" stroke="${w}" stroke-width="7" stroke-linecap="round"/><ellipse cx="146" cy="50" rx="44" ry="22" fill="${w}"/><circle cx="146" cy="50" r="13" fill="${b}"/><path d="M146 50h36" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="184" cy="50" r="7" fill="#7fe0d0"/>${auge(232, 36, 14, t)}${auge(232, 64, 14, t)}`,
    schlepper: (a, b, w, t) => `<path d="M12 50C12 22 22 12 52 12h76c34 0 60 24 62 38-2 14-28 38-62 38H52C22 88 12 78 12 50z" fill="${INK}"/><path d="M22 50C22 28 30 20 54 20h72c30 0 50 18 54 30-4 12-24 30-54 30H54C30 80 22 72 22 50z" fill="${a}"/><path d="M22 50c0 22 8 30 32 30h72c30 0 50-18 54-30z" fill="${b}"/>
      <rect x="64" y="28" width="48" height="44" rx="10" fill="${w}"/><circle cx="88" cy="50" r="12" fill="${INK}"/><circle cx="42" cy="50" r="9" fill="${w}"/>${auge(136, 36, 13, t)}${auge(136, 64, 13, t)}`,
    ente: (a, b, w, t) => `<path d="M66 40c16-2 26 2 28 10-2 8-12 12-28 10z" fill="#ff7a1f"/><path d="M6 50l16-12v24z" fill="#e09400"/><ellipse cx="42" cy="50" rx="30" ry="33" fill="#ffc400"/><path d="M12 50a30 33 0 0 0 60 0z" fill="#eba100"/><circle cx="56" cy="50" r="22" fill="#ffd84a"/>${auge(62, 39, 8, t)}${auge(62, 61, 8, t)}`,
  };
  // Türkis verschwindet sonst im Wasser
  const umriss = (s, i) => (i === 5 ? s.replaceAll(`fill="${TON[5]}"`, `fill="${TON[5]}" stroke="${INK}" stroke-width="7"`) : s);
  /** Ein Schiff in den Farben von Sitz i. wrack: versenkt */
  const schiff = (id, i, wrack) => { const l = Regeln.SCHIFFE[id].l; return `<svg xmlns="http://www.w3.org/2000/svg" class="kahn" viewBox="0 0 ${l * 100} 100" width="${l * 100}" height="100">${umriss(S[id](TON[i], DUNKEL[i], wrack ? '#b9d5de' : '#fff', wrack), i)}</svg>`; };

  const linie = (d, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const glotz = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 2}" cy="${y + 1}" r="${r * 0.52}" fill="${INK}"/>`;
  const X = (x, y) => linie(`M${x - 7} ${y - 7}l14 14m0-14l-14 14`);
  const KAP = {
    mensch: (a, b, m) => `<path d="M18 84c-8-22-4-30 6-38 6 12 20 16 34 14 34-4 52 12 48 34-4 18-22 26-46 26S26 108 18 84z" fill="${a}"/><path d="M106 94c-4 18-22 26-46 26S26 108 18 84c14 14 62 20 88 10z" fill="${b}"/>
      <circle cx="78" cy="48" r="31" fill="${a}"/><path d="M109 48a31 31 0 0 1-52 23c26 6 40-14 38-48a31 31 0 0 1 14 25z" fill="${b}"/><path d="M96 50c14-4 26-2 28 4-4 8-16 12-30 10-6-2-6-12 2-14z" fill="${a === TON[2] ? '#ff7a1f' : '#ffa62b'}"/>${linie('M98 57q12 2 22-2', 4)}
      ${m === 'tot' ? X(70, 46) + X(92, 44) : glotz(70, 46, 10) + glotz(92, 44, 9) + linie('M60 34l14 4M100 31l-11 5', 5)}
      <path d="M46 26c6-18 48-24 62-6l-4 10c-16-6-38-4-54 4z" fill="#fff"/><path d="M50 34c16-8 38-10 54-4l8 4c-6 4-50 4-60 6z" fill="${INK}"/><circle cx="80" cy="17" r="5.5" fill="#ffc400"/><path d="M44 88c14-6 30-4 40 4-10 12-34 12-40-4z" fill="${b}"/>`,
    lappen: (a, b, m) => `<path d="M18 40c4-20 22-26 44-24s44 0 48 20c2 14-4 22 0 38 2 12-2 22 2 38-12 6-20-6-30 0s-18 4-26-2-18 6-28 2c-10-2-12-4-14-10 6-20 2-42 4-62z" fill="${a}"/><path d="M28 112c-10-2-12-4-14-10l1-8c16 6 28-4 42 0s36 2 53-4l2 22c-12 6-20-6-30 0s-18 4-26-2-18 6-28 2z" fill="${b}"/><path d="M15 88c16 6 28-4 42 0s36 2 53-4" fill="none" stroke="#fff" stroke-width="5"/>
      ${m === 'tot' ? X(46, 48) + X(82, 48) : glotz(46, 48, 13) + glotz(82, 50, 9) + linie('M32 30l18-4M74 32l14 6')}${linie('M46 74q10-8 18 0t20-2')}`,
    schwamm: (a, b, m) => `<path d="M16 34c0-12 8-18 20-16 10-8 22-4 30 0 12-6 24-2 32 2 10 0 14 8 12 18 4 10 2 18 0 26 4 12 2 20-2 30-2 12-12 16-24 12-10 6-20 4-30 0-12 4-24 2-30-4-10-2-12-12-8-22-4-14-4-30 0-46z" fill="${a}"/><path d="M108 94c-2 12-12 16-24 12-10 6-20 4-30 0-12 4-24 2-30-4-10-2-12-12-8-22 20 16 70 16 94-8 2 8 0 14-2 22z" fill="${b}"/><g fill="${b}"><circle cx="30" cy="66" r="6"/><circle cx="96" cy="32" r="6"/><circle cx="64" cy="28" r="4"/><circle cx="100" cy="68" r="4"/><circle cx="34" cy="30" r="4"/></g>
      ${m === 'tot' ? X(48, 52) + X(80, 52) : glotz(48, 52, 12) + glotz(80, 52, 12) + linie('M36 36h22M70 36h22')}${linie('M46 80h32')}`,
    buerste: (a, b, m) => `<path d="M58 70h16v52H58z" fill="${b}"/><path d="M50 108h32v14H50z" fill="${b}"/><g fill="none" stroke="${b}" stroke-width="9" stroke-linecap="round"><path d="M32 30L16 20M28 48L8 46M32 66L14 76M100 30l16-10M104 48l20-2M100 66l18 10M52 14L46 2M80 14l6-12M66 12V0"/></g><circle cx="66" cy="48" r="38" fill="${a}"/><path d="M104 48a38 38 0 0 1-66 25c34 8 54-14 48-59a38 38 0 0 1 18 34z" fill="${b}"/>
      ${m === 'tot' ? X(52, 46) + X(82, 46) : glotz(52, 46, 11) + glotz(82, 46, 11) + linie('M36 28l24 10M98 28L74 38', 8)}<path d="M48 64h38c0 12-8 16-19 16s-19-4-19-16z" fill="${INK}"/><path d="M54 64h8v7h-8zM70 64h8v7h-8z" fill="#fff"/>`,
  };
  KAP.seife = (a, b, m) => `<circle cx="22" cy="24" r="11" fill="#fff" opacity=".8"/><circle cx="106" cy="16" r="8" fill="#fff" opacity=".8"/><circle cx="112" cy="38" r="5" fill="#fff" opacity=".8"/><rect x="10" y="32" width="108" height="78" rx="34" fill="${a}"/><path d="M10 76v0a34 34 0 0 0 34 34h40a34 34 0 0 0 34-34v-6c-30 22-80 22-108 0z" fill="${b}"/><path d="M34 42h34" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
      ${m === 'tot' ? X(46, 64) + X(82, 64) : glotz(46, 64, 12) + glotz(82, 64, 12) + linie('M34 50q10-8 22-2M72 48q12-6 22 2')}${linie('M50 86q14 12 30-2')}`;
  KAP.stoepsel = (a, b, m) => `<path d="M26 60h76l-8 52c-14 10-46 10-60 0z" fill="${a}"/><path d="M100 72l-6 40c-14 10-46 10-60 0l-2-12c24 8 54 0 68-28z" fill="${b}"/><rect x="14" y="44" width="100" height="24" rx="12" fill="${b}"/><path d="M34 46L28 12l20 14L64 4l16 22 20-14-6 34z" fill="#ffc400"/><path d="M34 46l-2-10h64l-2 10z" fill="#e09400"/><circle cx="64" cy="26" r="5" fill="#f23d3d"/>
      ${m === 'tot' ? X(48, 80) + X(80, 80) : glotz(48, 80, 12) + glotz(80, 80, 12) + linie('M34 66l20 7M94 66l-20 7', 7)}${linie('M50 101q14-9 28 0')}`;
  const kapitaen = (typ, i, m) => `<svg class="kap" viewBox="0 0 128 124" aria-hidden="true">${KAP[typ](TON[i], DUNKEL[i], m)}</svg>`;

  const Z = {
    kanone: `<circle cx="46" cy="56" r="30" fill="${INK}"/><circle cx="36" cy="45" r="8" fill="#fff" opacity=".9"/><path d="M66 34l9-10" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M82 4l3 10 10 2-8 7 3 10-9-5-9 5 2-10-8-7 11-2z" fill="#ff7a1f"/>`,
    salve: [[24, 30], [64, 22], [38, 66], [76, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="${INK}"/><circle cx="${x - 5}" cy="${y - 6}" r="4.5" fill="#fff"/>`).join(''),
    torpedo: `<path d="M22 50L4 30v40z" fill="${INK}"/><path d="M16 50c0-14 12-18 26-18h26c16 0 26 10 28 18-2 8-12 18-28 18H42c-14 0-26-4-26-18z" fill="#ff5a4e"/><path d="M66 32c18 0 28 10 30 18-2 8-12 18-30 18 6-10 6-26 0-36z" fill="${INK}"/><path d="M34 42h20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
    radar: `<circle cx="50" cy="50" r="42" fill="#0b9c86"/><circle cx="50" cy="50" r="25" fill="none" stroke="#bff5e6" stroke-width="5"/><path d="M50 50L50 8A42 42 0 0 1 86 29z" fill="#bff5e6"/><circle cx="32" cy="62" r="7" fill="#fff"/><circle cx="50" cy="50" r="6" fill="#fff"/>`,
    umparken: `<path d="M12 62h76c-4 16-14 24-26 24H34C22 86 14 78 12 62z" fill="#7a4be0"/><path d="M34 60V44h26v16z" fill="${INK}"/><path d="M20 30C30 12 62 8 76 24" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M84 8l-2 26-22-8z" fill="${INK}"/>`,
    bombe: `<circle cx="50" cy="54" r="36" fill="#ff5d9e"/><path d="M86 54a36 36 0 0 1-66 20c30 10 54-8 48-51a36 36 0 0 1 18 31z" fill="#d93a7d"/><g fill="#fff"><circle cx="38" cy="42" r="7"/><circle cx="56" cy="58" r="5"/><circle cx="34" cy="64" r="4"/></g><path d="M50 4v10M22 12l5 9M78 12l-5 9" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    aal: `<path d="M12 74C24 96 40 78 44 62S58 30 74 40" fill="none" stroke="#7a4be0" stroke-width="19" stroke-linecap="round"/><circle cx="76" cy="40" r="15" fill="#7a4be0"/><circle cx="80" cy="36" r="6" fill="#fff"/><circle cx="82" cy="36" r="3" fill="${INK}"/><path d="M34 4L16 32h13l-6 20 22-28H31z" fill="#ffb300"/><path d="M84 62L70 82h11l-5 15 18-22H83z" fill="#ffb300"/>`,
    brause: `<path d="M66 40L90 14" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M34 30l38 38c-12 10-30 8-40-2s-8-26 2-36z" fill="#8794b8"/><path d="M30 34l38 38-6 6-38-38z" fill="${INK}"/><g stroke="#1fb0d8" stroke-width="7" stroke-linecap="round"><path d="M24 54L10 68M34 64L18 82M46 74L34 92"/></g>`,
    ring: `<circle cx="50" cy="50" r="31" fill="none" stroke="#fff" stroke-width="24"/><circle cx="50" cy="50" r="31" fill="none" stroke="#ff7a1f" stroke-width="24" stroke-dasharray="24.3 24.3"/><circle cx="50" cy="50" r="43" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="50" r="19" fill="none" stroke="${INK}" stroke-width="4"/>`,
    pokal: `<path d="M26 14h48v24c0 18-10 28-24 28S26 56 26 38z" fill="#ffc400"/><path d="M50 66c14 0 24-10 24-28V14H60c2 30-4 44-22 48 4 3 8 4 12 4z" fill="#e09400"/><path d="M26 22H12c0 16 6 24 18 24M74 22h14c0 16-6 24-18 24" fill="none" stroke="#e09400" stroke-width="7"/><path d="M44 64h12v14H44z" fill="#e09400"/><path d="M28 78h44v12H28z" fill="${INK}"/>`,
    stern: `<path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z" fill="#ffb300"/>`,
    schloss: `<path d="M32 46V32a18 18 0 0 1 36 0v14" fill="none" stroke="${INK}" stroke-width="10"/><rect x="20" y="44" width="60" height="44" rx="10" fill="${INK}"/>`,
    tausch: linie('M18 36h58M62 20l16 16-16 16M82 68H24M38 52L22 68l16 16', 9),
    auge: `<path d="M4 50C20 22 80 22 96 50 80 78 20 78 4 50z" fill="#fff"/><circle cx="50" cy="50" r="18" fill="${INK}"/><circle cx="56" cy="44" r="6" fill="#fff"/>`,
    dampf: `<g fill="#fff"><circle cx="32" cy="58" r="22"/><circle cx="62" cy="46" r="28"/><circle cx="74" cy="66" r="18"/></g><path d="M50 34q-10 8-8 18" stroke="#b4c8f0" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    heim: linie('M62 18L30 50l32 32', 13), menue: linie('M20 26h60M20 50h60M20 74h60', 12), drehen: `${linie('M76 32A34 34 0 1 0 84 54', 11)}<path d="M88 12v28H60z" fill="${INK}"/>`,
    mischen: `<rect x="14" y="14" width="72" height="72" rx="18" fill="#fff" stroke="${INK}" stroke-width="9"/><g fill="${INK}"><circle cx="35" cy="35" r="8"/><circle cx="65" cy="35" r="8"/><circle cx="50" cy="50" r="8"/><circle cx="35" cy="65" r="8"/><circle cx="65" cy="65" r="8"/></g>`,
  };
  const zeichen = (n) => `<svg class="z" viewBox="0 0 100 100" aria-hidden="true">${Z[n]}</svg>`;
  const alsBild = (svg) => { const b = new Image(); b.src = `data:image/svg+xml,${encodeURIComponent(svg)}`; return b; };
  window.Bild = { INK, TON, DUNKEL, schiff, kapitaen, zeichen, alsBild };
})();
