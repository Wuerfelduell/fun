/* Alle Zeichnungen als SVG-Text: Ladung, Lkw, Fahrer, Tachoscheibe, Titelbild.
   Lkw im Maßstab 20 Einheiten = 1 Meter, Boden bei y = 100, Fahrtrichtung rechts. */
(() => {
  const D = window.Daten, T = '#1b2433';
  const rep = (w, n, f) => { let s = ''; for (let i = 0; i < n; i++) s += f(i * w / n, w / n, i); return s; };
  const pal = (w) => `<path d="M0 0h${w}v-3H0z" fill="#a8743a"/>`;
  const kiste = (x, b, h, f, r = 1.5) => `<rect x="${x + 0.7}" y="${-h}" width="${b - 1.4}" height="${h - 3}" rx="${r}" fill="${f}"/>`;
  /* Ladung im Kasten w breit, H hoch, Nullpunkt unten links, n Reihen */
  const LADUNG = {
    papier: (w, H, n) => pal(w) + rep(w, n, (x, b) => `<rect x="${x + 1}" y="-46" width="${b - 2}" height="43" rx="3" fill="#e9dcc0"/><ellipse cx="${x + b / 2}" cy="-44" rx="${b / 2 - 1}" ry="4" fill="#fff6e0"/><ellipse cx="${x + b / 2}" cy="-44" rx="3" ry="1.500" fill="#8a6a3c"/>`),
    klopapier: (w, H, n) => pal(w) + rep(w, n, (x, b) => kiste(x, b, 48, '#f4f8ff', 5) + `<path d="M${x + 4} -36h${b - 8}M${x + 4} -25h${b - 8}M${x + 4} -14h${b - 8}" stroke="#8fc0ea" stroke-width="4" stroke-linecap="round"/>`),
    moebel: (w, H, n) => pal(w) + rep(w, n, (x, b, i) => i % 2 ? kiste(x, b, 44, '#b2622a') + `<path d="M${x + b / 2} -42v36" stroke="#7d3f14" stroke-width="1.500"/><circle cx="${x + b / 2 - 3}" cy="-24" r="1.500" fill="#ffd98a"/>` : `<path d="M${x + 2} -3v-24q0-5 5-5h${b - 14}q5 0 5 5v24z" fill="#d2784e"/><path d="M${x + 2} -14h${b - 4}v9h-${b - 4}z" fill="#ee9a6e"/>`),
    waschm: (w, H, n) => pal(w) + rep(w, n, (x, b) => [0, 1].map((k) => `<g transform="translate(${x + 1} ${-24 - k * 21})"><rect width="${b - 2}" height="20" rx="2" fill="#f3f6f9"/><circle cx="${b / 2 - 1}" cy="11.500" r="6" fill="#6fa8c9"/><path d="M3 3h6" stroke="#8c99a8" stroke-width="2"/></g>`).join('')),
    daemm: (w, H, n) => pal(w) + rep(w, n, (x, b, i) => kiste(x, b, 52, i % 2 ? '#f2cf4a' : '#f7dc74', 7) + `<path d="M${x + 5} -40q6 5 ${b - 10} 0M${x + 5} -22q6 5 ${b - 10} 0" fill="none" stroke="#c99a1c" stroke-width="2"/>`),
    coil: (w) => `<path d="M0 0h${w}v-5H0z" fill="#7d5226"/><circle cx="${w / 2}" cy="-26" r="22" fill="#8fa0b3"/><circle cx="${w / 2}" cy="-26" r="17" fill="none" stroke="#6d7f93" stroke-width="2"/><circle cx="${w / 2}" cy="-26" r="12.500" fill="none" stroke="#6d7f93" stroke-width="2"/><circle cx="${w / 2}" cy="-26" r="7.500" fill="${T}"/><path d="M${w / 2 - 26} -5l12-8M${w / 2 + 26} -5l-12-8" stroke="#a8743a" stroke-width="5"/>`,
    traeger: (w) => [0, 1, 2].map((k) => `<path d="M1 ${-5 - k * 10}h${w - 2}v-2H1zM1 ${-12 - k * 10}h${w - 2}v-2H1z" fill="#5d7189"/><path d="M1 ${-7 - k * 10}h${w - 2}v-5H1z" fill="#8095ab"/>`).join('') + `<path d="M8 0v-4M${w - 8} 0v-4" stroke="#7d5226" stroke-width="8"/>`,
    teile: (w, H, n) => pal(w) + rep(w, n, (x, b, i) => kiste(x, b, 34, '#3f6fb5') + `<circle cx="${x + b / 2}" cy="-19" r="6.500" fill="none" stroke="#dfeaf8" stroke-width="3.500" stroke-dasharray="3.4 1.700"/><circle cx="${x + b / 2}" cy="-19" r="4.500" fill="#dfeaf8"/><circle cx="${x + b / 2}" cy="-19" r="1.800" fill="#3f6fb5"/>`),
    dosen: (w, H, n) => pal(w) + rep(w, n * 2, (x, b) => [0, 1, 2].map((k) => `<rect x="${x + 0.6}" y="${-15 - k * 13}" width="${b - 1.2}" height="12" rx="1.500" fill="#d8321f"/><path d="M${x + 0.6} ${-11 - k * 13}h${b - 1.2}v4h-${b - 1.2}z" fill="#ffe9c9"/>`).join('')),
    fliesen: (w, H, n) => pal(w) + rep(w, n, (x, b, i) => kiste(x, b, 24, i % 2 ? '#4fa3a0' : '#e2875c') + `<path d="M${x + 1} -17h${b - 2}M${x + 1} -10h${b - 2}" stroke="#fff" stroke-width="1.500"/>`),
    grab: (w, H, n) => pal(w) + rep(w, n, (x, b) => `<path d="M${x + 3} -3v-22a${b / 2 - 3} ${b / 2 - 3} 0 01${b - 6} 0v22z" fill="#8d959e"/><path d="M${x + b / 2} -28v13M${x + b / 2 - 4} -24h8" stroke="#535c66" stroke-width="2.200"/>`),
    zwerge: (w, H, n) => pal(w) + rep(w, n * 2, (x, b, i) => `<path d="M${x + 1} -3q0-11 5-11t5 11z" fill="${['#2b6cb8', '#2f8f52', '#b8405e'][i % 3]}"/><circle cx="${x + 6}" cy="-17" r="4" fill="#f3c7a2"/><path d="M${x + 2} -15.500q4 9 8 0z" fill="#fff"/><path d="M${x + 1.500} -19q4.500-3 9 0L${x + 6} -33z" fill="#d8321f"/>`),
    bier: (w, H, n) => pal(w) + rep(w, n, (x, b) => [0, 1, 2].map((k) => `<rect x="${x + 0.8}" y="${-15 - k * 13}" width="${b - 1.6}" height="12" rx="1.500" fill="#c98a12"/><path d="M${x + 5} ${-12 - k * 13}h3v5h-3zM${x + b - 8} ${-12 - k * 13}h3v5h-3z" fill="#fff3cf"/>`).join('')),
    wasser: (w, H, n) => pal(w) + rep(w, n * 2, (x, b) => [0, 1].map((k) => `<path d="M${x + 1} ${-4 - k * 19}v-10q0-3 3-4v-3h4v3q3 1 3 4v10z" fill="#7fc3e8"/><path d="M${x + 1} ${-8 - k * 19}h${b - 2}v-4h-${b - 2}z" fill="#fff"/>`).join('')),
    lack: (w, H, n) => pal(w) + rep(w, n * 2, (x, b, i) => [0, 1].map((k) => `<rect x="${x + 0.8}" y="${-16 - k * 14}" width="${b - 1.6}" height="13" rx="1" fill="#cfd6de"/><path d="M${x + 0.8} ${-13 - k * 14}h${b - 1.6}v6h-${b - 1.6}z" fill="${['#d8321f', '#f0a818', '#2f8f52', '#7a4bb0', '#2b6cb8'][(i * 2 + k) % 5]}"/>`).join('')),
    feuer: (w, H, n) => pal(w) + rep(w, n * 2, (x, b, i) => `<path d="M${x + 6} -3v-12" stroke="#a8743a" stroke-width="1.800"/><rect x="${x + 2.500}" y="-31" width="7" height="18" fill="${i % 2 ? '#7a4bb0' : '#d8321f'}"/><path d="M${x + 1} -31h10l-5-9z" fill="#ffc400"/><path d="M${x + 2.500} -24h7v3h-7z" fill="#ffc400"/>`),
    pizza: (w, H, n) => pal(w) + rep(w, n, (x, b) => [0, 1].map((k) => kisteAt(x, -3 - k * 19, b, 18, '#fff') + `<circle cx="${x + b / 2}" cy="${-12 - k * 19}" r="7" fill="#eda93a"/><path d="M${x + b / 2 - 3} ${-14 - k * 19}h.1M${x + b / 2 + 3} ${-13 - k * 19}h.1M${x + b / 2 - 1} ${-9 - k * 19}h.1" stroke="#c4341f" stroke-width="4" stroke-linecap="round"/>`).join('')),
    joghurt: (w, H, n) => pal(w) + rep(w, n * 2, (x, b, i) => [0, 1, 2].map((k) => `<path d="M${x + 1} ${-15 - k * 13}h${b - 2}l-1.500 11h-${b - 5}z" fill="#fff"/><path d="M${x + 1} ${-15 - k * 13}h${b - 2}v3h-${b - 2}z" fill="${i % 2 ? '#e8638f' : '#4a9ed8'}"/>`).join('')),
    obst: (w, H, n) => pal(w) + rep(w, n, (x, b) => [0, 1, 2].map((k) => `<path d="M${x + 5} ${-14 - k * 13}h.1M${x + b / 2} ${-15 - k * 13}h.1M${x + b - 5} ${-14 - k * 13}h.1" stroke="#ff9a52" stroke-width="8" stroke-linecap="round"/><rect x="${x + 0.8}" y="${-12 - k * 13}" width="${b - 1.6}" height="9" fill="#c98d4c"/>`).join('')),
    blumen: (w, H, n) => pal(w) + rep(w, n, (x, b, i) => `<path d="M${x + 4} -3h${b - 8}l2-14h-${b - 4}z" fill="#3b74a8"/><path d="M${x + 6} -17v-10M${x + b / 2} -17v-15M${x + b - 6} -17v-9" stroke="#2f8f52" stroke-width="2.500"/><path d="M${x + 6} -28h.1M${x + b / 2} -34h.1M${x + b - 6} -27h.1" stroke="${['#e8486f', '#ffc400', '#a85fd0'][i % 3]}" stroke-width="9" stroke-linecap="round"/>`),
    speck: (w, H, n) => pal(w) + rep(w, n, (x, b) => `<path d="M${x + 1} -40h${b - 2}" stroke="#7b8794" stroke-width="2.500"/>` + [0, 1].map((k) => `<path d="M${x + 3 + k * 10} -39h7v24q-3.500 6-7 0z" fill="#a8402c"/><path d="M${x + 5 + k * 10} -36v20" stroke="#f3c9b0" stroke-width="2"/>`).join('')),
    bagger: (w) => `<g transform="translate(${w / 2 - 62} -2)"><rect x="18" y="-14" width="66" height="14" rx="7" fill="${T}"/><path d="M26 -7h.1M40 -7h.1M54 -7h.1M68 -7h.1" stroke="#7b8794" stroke-width="8" stroke-linecap="round"/><path d="M22 -16h58v-14l-6-4H22z" fill="#f5b81f"/><path d="M50 -34v-18h20l6 18z" fill="#f5b81f"/><path d="M54 -36v-12h13l4 12z" fill="#bfe3f2"/><path d="M78 -26L100 -54 122 -30 116 -14" fill="none" stroke="#e09a08" stroke-width="7" stroke-linejoin="round"/><path d="M106 -16h16l-2 12q-12 4-16-4z" fill="#59636f"/></g>`,
    boot: (w) => `<g transform="translate(${w / 2 - 70} 0)"><path d="M30 0l10-12M100 0l-10-12" stroke="#a8743a" stroke-width="5"/><path d="M4 -30h136q-10 22-40 22H34Q12 -8 4 -30z" fill="#fff"/><path d="M7 -24h128l-5 6H10z" fill="#d8321f"/><path d="M40 -30v-12h44l12 12z" fill="#dfe8ee"/><path d="M48 -38h12v5H48zM66 -38h12v5H66z" fill="#3b74a8"/><path d="M0 -46h138" stroke="#c98d4c" stroke-width="4" stroke-linecap="round"/></g>`,
    trafo: (w) => `<g transform="translate(${w / 2 - 50} 0)"><rect x="6" y="-40" width="88" height="40" rx="3" fill="#5f8a72"/><path d="M16 -36v32M27 -36v32M38 -36v32M49 -36v32M60 -36v32M71 -36v32M82 -36v32" stroke="#44695a" stroke-width="5"/><path d="M22 -40v-13M50 -40v-13M78 -40v-13" stroke="#c4633a" stroke-width="8"/><path d="M17 -45h10M45 -45h10M73 -45h10M17 -50h10M45 -50h10M73 -50h10" stroke="#8c3d1d" stroke-width="2"/><path d="M43 -27l9-7-2 8h8l-11 13 3-10z" fill="#ffc400"/></g>`,
    saurier: (w) => `<g transform="translate(${w / 2 - 78} 0)" fill="none" stroke="#f6ecd2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 -20Q30 -36 54 -34T108 -38Q122 -52 134 -48" stroke-width="5"/><path d="M58 -32v16M66 -32v19M74 -33v20M82 -34v20M90 -35v18" stroke-width="3.500"/><path d="M52 -32l-6 16 7 14h7M98 -34l6 16-4 16h7" stroke-width="5"/><path d="M132 -52h16l8 7-6 5h-12z" fill="#f6ecd2" stroke-width="2"/><circle cx="141" cy="-47" r="2.200" fill="${T}" stroke="none"/><path d="M140 -39l12-1" stroke-width="3"/></g>`,
  };
  const kisteAt = (x, y, b, h, f) => `<rect x="${x + 0.8}" y="${y - h}" width="${b - 1.6}" height="${h}" rx="1.500" fill="${f}"/>`;
  const FLUESSIG = { milch: '#fdfdf6', wein: '#8d1f45', schoko: '#5a3018', benzin: '#e2a51a' };
  const REIHE = 24, STIRN = 274, BODEN = 77;

  /** Kleines Bild einer Ware für Frachtbriefe */
  function ware(id, r) {
    const a = D.WAREN[id].auf;
    if (a === 'tank') return `<svg viewBox="0 0 72 56"><rect x="3" y="12" width="66" height="32" rx="16" fill="#c9d3dc"/><rect x="9" y="18" width="54" height="20" rx="10" fill="${FLUESSIG[id]}"/><path d="M30 12v-5h12v5M14 44v7M58 44v7" stroke="#7b8794" stroke-width="5" fill="none"/></svg>`;
    if (a === 'tief') return `<svg viewBox="-4 -58 166 62">${LADUNG[id](158, 54)}</svg>`;
    const n = Math.min(3, r || 3); return `<svg viewBox="0 -54 72 56"><g transform="translate(${36 - n * 12} 0)">${LADUNG[id](n * 24, 54, n)}</g></svg>`;
  }
  const rad = (x, r = 10) => `<circle cx="${x}" cy="${100 - r}" r="${r}" fill="#141a24"/><circle cx="${x}" cy="${100 - r}" r="${r * 0.5}" fill="#aeb8c4"/><circle cx="${x}" cy="${100 - r}" r="${r * 0.18}" fill="#141a24"/>`;
  const KABINE = {
    rost: (f) => `<path d="M284 84V36q0-6 6-6h26q6 0 9 7l8 24v23z" fill="${f}"/><path d="M302 38h13q4 0 6 5l6 17h-25z" fill="#bfe0ee"/><path d="M284 72h49v5h-49z" fill="#0003"/><path d="M288 42q8-3 8 5t-7 6zM305 68q9-3 10 5t-12 5zM326 66l7-2v11z" fill="#8a4a1c"/><path d="M329 78h6v7h-8z" fill="#59636f"/><path d="M328 68h5v5h-5z" fill="#ffe9a0"/><path d="M288 30v-9" stroke="#59636f" stroke-width="4"/>`,
    pferd: (f) => `<path d="M284 86V30q0-8 8-8h32q8 0 9 8l2 30v26z" fill="${f}"/><path d="M308 34h20q3 0 3 4l2 20h-25z" fill="#bfe0ee"/><path d="M290 34h12v18h-12z" fill="#0002"/><path d="M284 74h51v5h-51z" fill="#0003"/><path d="M329 66h6v7h-6z" fill="#ffe9a0"/><path d="M326 80h10v7h-10z" fill="#2b3648"/>`,
    chrom: (f) => `<path d="M284 86V18q0-8 8-8h20q12 1 17 12l7 20v44z" fill="${f}"/><path d="M308 30h16l9 26h-25z" fill="#bfe0ee"/><path d="M286 14h26" stroke="#fff" stroke-width="3" stroke-dasharray="3 3"/><path d="M328 58h9v26h-9z" fill="#dfe6ee"/><path d="M328 63h9M328 69h9M328 75h9" stroke="#7b8794" stroke-width="2"/><path d="M284 78h53v6h-53z" fill="#dfe6ee"/><path d="M281 84V8" stroke="#dfe6ee" stroke-width="5"/><path d="M322 62l-30 6" stroke="#ffc400" stroke-width="4"/>`,
    strom: (f) => `<path d="M284 88V24q0-10 10-10 26 0 36 24 7 16 7 34v16z" fill="${f}"/><path d="M306 26q18 4 25 34h-25z" fill="#26364d"/><path d="M284 82h53v6h-53z" fill="#26364d"/><path d="M331 66l5 1v5h-7z" fill="#aef2ff"/><path d="M294 40l9-9-3 10h7l-12 15 3-12z" fill="#fff"/>`,
  };
  /** Sattelzug. da: [{ j, p, auf, id }], offen: Ladung sichtbar, blass: noch nicht geladen */
  function zug({ typ, farbe, auflieger, da = [], offen = true, ziehbar, dreck = 0, was = 'Sattelzug' }) {
    const F = STIRN; let s = '';
    if (auflieger === 'tief') s += `<path d="M4 78h200l22-14h50v9h-44l-22 14H4z" fill="#ffc400"/><path d="M4 82h196l3-2" stroke="#d8321f" stroke-width="4" stroke-dasharray="8 8" fill="none"/>`;
    else s += `<path d="M6 ${BODEN}h${F - 2}v7H6z" fill="#3c485c"/>`;
    if (auflieger === 'tank') { const f = da[0]; s += `<rect x="4" y="24" width="${F - 4}" height="52" rx="26" fill="#d6dee6"/><rect x="12" y="32" width="${F - 20}" height="36" rx="18" fill="#9fadbb"/>${f ? `<rect x="12" y="32" width="${F - 20}" height="36" rx="18" fill="${FLUESSIG[f.j.ware]}" ${f.auf === false && !offen ? 'opacity=".5"' : ''}/>` : ''}<path d="M80 24v-6h20v6M170 24v-6h20v6" fill="none" stroke="#7b8794" stroke-width="5"/>`; }
    else if (auflieger === 'tief') { const f = da[0]; if (f) s += `<g transform="translate(14 77)">${LADUNG[f.j.ware](186, 54)}</g>`; }
    else {
      const k = auflieger === 'kuehl'; s += `<path d="M6 21h${F - 4}v56H6z" fill="${k ? '#dff0f7' : '#ffffff'}" opacity="${k ? 1 : 0.92}"/>`;
      for (let i = 1; i < 11; i++) s += `<path d="M${F - i * REIHE} 24v53" stroke="${k ? '#b8d6e2' : '#dde3ea'}" stroke-width="1"/>`;
      for (const f of da) s += `<g class="stk${ziehbar && ziehbar(f) ? ' zieh' : ''}" data-j="${f.j.id}" transform="translate(${F - (f.p + f.j.r) * REIHE} ${BODEN})"><rect x="0" y="-55" width="${f.j.r * REIHE}" height="55" fill="#0000"/>${LADUNG[f.j.ware](f.j.r * REIHE, 54, f.j.r)}</g>`;
      s += `<path d="M6 21h${F - 4}v56" fill="none" stroke="${farbe}" stroke-width="5"/><path d="M6 21v56" stroke="${k ? '#7b8794' : farbe}" stroke-width="4" stroke-dasharray="${k ? '' : '6 4'}"/>`;
      if (k) s += `<rect x="${F}" y="26" width="8" height="22" rx="2" fill="#7b8794"/>`;
    }
    s += `<path d="M216 84h118v5H216z" fill="#26303f"/>` + KABINE[typ](farbe) + rad(62) + rad(88) + rad(114) + rad(236) + rad(311);
    return `<svg class="zug" viewBox="0 4 342 98" role="img" aria-label="${was}">${s}</svg>`;
  }
  /** Fahrerkopf */
  function kopf(id, farbe = '#0b4a9e') {
    const { b } = D.FAHRER[id], h = b.haar, dunkel = '#2a1c1a'; let hinten = '', vorn = '';
    if (b.frisur === 'dutt') { hinten = `<circle cx="32" cy="9" r="8" fill="${h}"/><circle cx="32" cy="28" r="19" fill="${h}"/>`; vorn = `<path d="M14 28q2-15 18-15t18 15q-9-8-18-8t-18 8z" fill="${h}"/>`; }
    if (b.frisur === 'zopf') { hinten = `<circle cx="32" cy="28" r="19" fill="${h}"/><path d="M47 34q10 6 5 22l-8-3z" fill="${h}"/>`; vorn = `<path d="M14 29q0-17 18-17t18 17q-6-9-24-10-7 3-12 10z" fill="${h}"/>`; }
    if (b.frisur === 'locken') { hinten = `<path d="M32 26h.1M16 28h.1M48 28h.1M14 40h.1M50 40h.1M22 17h.1M42 17h.1" stroke="${h}" stroke-width="19" stroke-linecap="round"/>`; vorn = `<path d="M19 21h.1M28 16h.1M38 17h.1M46 22h.1" stroke="${h}" stroke-width="11" stroke-linecap="round"/>`; }
    if (b.frisur === 'vokuhila') { hinten = `<path d="M13 26h38l3 26H10z" fill="${h}"/>`; vorn = `<path d="M13 28q0-18 19-18t19 18l-5-6-5 4-6-5-6 5-6-5-5 6z" fill="${h}"/>`; }
    if (b.frisur === 'kurz') vorn = `<path d="M14 28q-1-18 18-18t18 18q-3-6-6-8-14 3-24 0-4 3-6 8z" fill="${h}"/>`;
    if (b.frisur === 'glatze') vorn = `<path d="M14 33q-3-4 0-9 3 3 3 9zM50 33q3-4 0-9-3 3-3 9z" fill="${h}"/><path d="M24 17q5-4 10-3" stroke="#fff8" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (b.frisur === 'kappe') { hinten = `<circle cx="32" cy="30" r="18.500" fill="${h}"/>`; vorn = `<path d="M14 25q1-16 18-16t18 16z" fill="${farbe}"/><path d="M12 25q22-7 46 1-2 4-6 3-20-5-38 0z" fill="#0005"/><path d="M12 24q22-6 46 1-2 3-6 2-20-5-38 0z" fill="${farbe}"/>`; }
    if (b.frisur === 'tuch') { hinten = `<path d="M11 58q-2-48 21-48t21 48z" fill="#2f9c94"/>`; vorn = `<path d="M13 34q2-20 19-20t19 20q3-26-19-26T13 34z" fill="#2f9c94"/>`; }
    const bart = b.bart === 'schnauz' ? `<path d="M22 42q5-6 10-2 5-4 10 2-5 4-10 1-5 3-10-1z" fill="${h}"/>` : b.bart === 'voll' ? `<path d="M15 34q4 5 8 5 9-4 18 0 4 0 8-5 0 20-17 20T15 34z" fill="${h}"/><path d="M27 44q5 3 10 0" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round"/>` : `<path d="M26 43q6 5 12 0" stroke="${dunkel}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`;
    const brille = b.brille === 1 ? `<g fill="none" stroke="${dunkel}" stroke-width="2"><circle cx="24.500" cy="31" r="5.500"/><circle cx="39.500" cy="31" r="5.500"/><path d="M30 31h4"/></g>` : b.brille === 2 ? `<path d="M17 27h30l-2 7q-6 4-11-3h-4q-5 7-11 3z" fill="${dunkel}"/>` : '';
    return `<svg class="kopf" viewBox="4 0 56 60" aria-hidden="true">${hinten}<path d="M8 62q2-13 24-13t24 13z" fill="${farbe}"/><path d="M26 44h12v9q-6 4-12 0z" fill="${b.haut}"/><ellipse cx="32" cy="32" rx="17" ry="19" fill="${b.haut}"/><circle cx="24.500" cy="31" r="2.300" fill="${dunkel}"/><circle cx="39.500" cy="31" r="2.300" fill="${dunkel}"/><path d="M32 33q3 4-1 5" stroke="#0003" stroke-width="2" fill="none" stroke-linecap="round"/>${bart}${vorn}${brille}</svg>`;
  }
  /** Fahrtenschreiberscheibe: 24 Stunden rundum, 0 Uhr oben. segs aus Regeln, bis: nur bis zu dieser Uhrzeit zeichnen */
  const P = (r, h) => { const a = (h / 24) * 2 * Math.PI - Math.PI / 2; return `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`; };
  const bogen = (r, a, b) => `M${P(r, a)}A${r} ${r} 0 ${b - a > 12 ? 1 : 0} 1 ${P(r, b)}`;
  function tacho(h, bis = Infinity, mitte = '') {
    let s = `<circle cx="100" cy="100" r="99" fill="#fbf6e4"/><circle cx="100" cy="100" r="78" fill="none" stroke="#2f7d5b" stroke-width="1"/><circle cx="100" cy="100" r="44" fill="none" stroke="#2f7d5b" stroke-width="1"/>`;
    let t = ''; for (let i = 0; i < 96; i++) t += `M${P(97, i / 4)}L${P(i % 4 ? 93 : 88, i / 4)}`; s += `<path d="${t}" stroke="#2f7d5b" stroke-width="1.300"/>`;
    for (let i = 0; i < 24; i += 3) { const [x, y] = P(80, i).split(' '); s += `<text x="${x}" y="${+y + 5}" text-anchor="middle" font-size="15" fill="#1d5a40">${i || 24}</text>`; }
    if (h) {
      const legal = 9; let f = 0;
      for (const g of h.segs) {
        if (g.von >= bis) break; const b = Math.min(g.bis, bis), n = 24;
        if (g.art === 'fahrt') { const vor = f; f += b - g.von; const grenze = g.von + Math.max(0, legal - vor); if (grenze > g.von) s += `<path d="${bogen(60, g.von, Math.min(b, grenze))}" stroke="${g.leer ? '#e59a2c' : '#0b4a9e'}" stroke-width="${g.leer ? 13 : 20}" fill="none"/>`; if (b > grenze) s += `<path d="${bogen(60, Math.max(g.von, grenze), b)}" stroke="#d8321f" stroke-width="20" fill="none"/>`; }
        else s += `<path d="${bogen(60, g.von, Math.max(b, g.von + 0.02))}" stroke="${g.art === 'pause' ? '#7d9f8e' : g.art === 'halt' ? '#d8321f' : '#6c7a8c'}" stroke-width="${g.art === 'pause' ? 5 : g.art === 'halt' ? 7 : 10}" fill="none"/>`;
      }
    }
    return `<svg class="tacho" viewBox="0 0 200 200" role="img" aria-label="Tachoscheibe">${s}${mitte ? `<text x="100" y="100" text-anchor="middle" class="tm">${mitte[0]}</text><text x="100" y="120" text-anchor="middle" class="tk">${mitte[1]}</text>` : '<circle cx="100" cy="100" r="13" fill="none" stroke="#2f7d5b" stroke-width="2"/>'}</svg>`;
  }
  /** Titelbild: die Tachoscheibe geht hinter den Alpen auf */
  function titel() {
    let str = ''; for (let i = 0; i < 24; i++) { const a = i * 15 * Math.PI / 180; str += `M200 170L${(200 + 420 * Math.cos(a - 0.045)).toFixed(0)} ${(170 + 420 * Math.sin(a - 0.045)).toFixed(0)}L${(200 + 420 * Math.cos(a + 0.045)).toFixed(0)} ${(170 + 420 * Math.sin(a + 0.045)).toFixed(0)}z`; }
    return `<svg viewBox="0 0 400 380" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><rect x="-200" y="-300" width="800" height="700" fill="#ff9a3c"/><path d="${str}" fill="#ffb45e"/><g transform="translate(72 42) scale(1.280)" class="sonne">${tacho({ segs: [{ art: 'fahrt', von: 5, bis: 9.5 }, { art: 'pause', von: 9.5, bis: 10.25 }, { art: 'fahrt', von: 10.25, bis: 14.75 }, { art: 'arbeit', von: 14.75, bis: 16 }, { art: 'fahrt', von: 16, bis: 18.6 }] }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
<path d="M-200 330V252l60-34 40 26 48-52 36 36 34-34 44 58 34-22 46 34 48-26 42 6 44-46 40 40 56-34 50 48 80-32v130z" fill="#27508f"/><path d="M-52 192l-19 21 12-2 9 9 14-12zM18 194l-17 17 11 0 9 9 9-11z" fill="#ffe9cf"/>
<path d="M-200 320v-40q90-30 180-6t170-8 180 4 270-16v76z" fill="#2f7d5b"/><path d="M-200 340v-28q200-22 400-6t400-8v50z" fill="#1f5c43"/>
<rect x="-200" y="318" width="800" height="90" fill="#3a4354"/><path d="M-200 325h800" stroke="#fff" stroke-width="3"/><path d="M-200 366h800" stroke="#fff" stroke-width="5" stroke-dasharray="44 30"/>
<g class="rollt" transform="translate(46 256) scale(.9)"><g>${zug({ typ: 'chrom', farbe: '#d8321f', auflieger: 'plane', da: [{ j: { id: 1, ware: 'coil', r: 3 }, p: 1 }, { j: { id: 2, ware: 'zwerge', r: 3 }, p: 4 }, { j: { id: 3, ware: 'moebel', r: 3 }, p: 7 }] }).replace('<svg ', '<svg width="342" height="98" ')}</g></g></svg>`;
  }
  window.Bilder = { ware, zug, kopf, tacho, titel, LADUNG, STIRN, REIHE };
})();
