/* Alle Zeichnungen als SVG. Das Brett misst 100 × 114 Einheiten. */
(() => {
  const R = window.Regeln, { N } = R;
  const B = 100, H = 114, TINTE = '#2b1145';
  const FARBE = Bande.colors, DUNKEL = ['#b81f2c', '#1747b8', '#d99a00', '#0b8a4e', '#c93f92', '#1f9aa3'];

  /* ---------- Rundgang: abgerundetes Rechteck, an den Seiten eingedrückt ---------- */
  function punkte(rand, rund, quer, hoch) {
    const p = [], l = rand, r = B - rand, o = rand, u = H - rand, K = 40;
    const seite = (x0, y0, x1, y1, nx, ny, delle) => {
      for (let i = 0; i < K; i++) { const t = i / K, d = delle * Math.sin(Math.PI * t) ** 2; p.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]); }
    };
    const ecke = (cx, cy, w0) => { for (let i = 0; i < K; i++) { const w = w0 + (Math.PI / 2) * (i / K); p.push([cx + rund * Math.cos(w), cy + rund * Math.sin(w)]); } };
    // ab der Mitte der Ecke links unten, im Uhrzeigersinn
    ecke(l + rund, u - rund, Math.PI / 2);
    seite(l, u - rund, l, o + rund, 1, 0, hoch);
    ecke(l + rund, o + rund, Math.PI);
    seite(l + rund, o, r - rund, o, 0, 1, quer);
    ecke(r - rund, o + rund, -Math.PI / 2);
    seite(r, o + rund, r, u - rund, -1, 0, hoch);
    ecke(r - rund, u - rund, 0);
    seite(r - rund, u, l + rund, u, 0, -1, quer);
    return p.slice(K / 2).concat(p.slice(0, K / 2));
  }
  const pfad = (p) => 'M' + p.map((q) => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L') + 'Z';

  const RUND = 29;
  /** Alle Orte für ein Wirtshaus mit 4 oder 6 Haustüren. */
  function geometrie(tueren) {
    const sechs = tueren === 6, hoch = sechs ? 13 : 6.5, spur = punkte(6.4, RUND, 6.5, hoch);
    const q = spur.concat([spur[0]]), l = [0];
    for (let i = 1; i < q.length; i++) l.push(l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const ganz = l[l.length - 1], schritt = ganz / N, FELD = [];
    // Vier Türen: gleich nach den Ecken. Sechs: Tür 1 und 4 liegen genau in der Mitte der langen Seiten.
    const null0 = sechs ? l[40] - 6 * schritt : schritt / 2;
    for (let c = 0; c < N; c++) {
      const w = (null0 + c * schritt + ganz) % ganz; let i = 1;
      while (l[i] < w) i++;
      const t = (w - l[i - 1]) / (l[i] - l[i - 1]);
      FELD.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t]);
    }
    // Plätze im Uhrzeigersinn ab links unten
    const M = H / 2, ECKE = sechs ? [[0, H], [0, M], [0, 0], [B, 0], [B, M], [B, H]] : [[0, H], [0, 0], [B, 0], [B, H]];
    const MITTE = sechs ? [[1, -1], [1, 0], [1, 1], [-1, 1], [-1, 0], [-1, -1]] : [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    const DRAUSSEN = ECKE.map(([x, y], e) => {
      const [a, b] = MITTE[e];
      if (!b) return [[x + a * 4.6, y - 3], [x + a * 4.6, y + 8]];
      if (sechs) return [[x + a * 5, y + b * 5], [x + a * 4.6, y + b * 16.5]];   // die Tür liegt hier an der kurzen Seite
      return [[x + a * 5, y + b * 5], [x + a * 14.5, y + b * 4.3], [x + a * 4.3, y + b * 14.5]];
    });
    const TISCH = ECKE.map(([x, y], e) => { const [a, b] = MITTE[e]; return sechs ? [x + a * (b ? 27.5 : 33.5), y + b * 26.5] : [x + a * 28.5, y + b * 29.5]; });
    const weit = sechs ? 7.6 : 9.3;
    const STUHL = TISCH.map(([x, y], e) => {
      const w0 = Math.atan2(-MITTE[e][1], -MITTE[e][0]);
      return (sechs ? [-1.7, 1.7] : [-1.15, Math.PI, 1.15]).map((d) => [x + weit * Math.cos(w0 + d), y + weit * Math.sin(w0 + d)]);
    });
    const WURF = sechs ? [[50, 49.5], [50, 64.5]] : [[43, 57], [57, 57]];
    return { tueren, sechs, hoch, spur, FELD, ECKE, MITTE, DRAUSSEN, TISCH, STUHL, WURF };
  }
  const GEO = { 4: geometrie(4), 6: geometrie(6) };
  let G = GEO[4];

  /** Mittelpunkt für eine Figur: pos wie in den Regeln, i = Nummer der Figur (für den Platz draußen). */
  const ort = (s, seat, pos, i) => (pos < 0 ? G.DRAUSSEN[seat][i] : pos >= N ? G.STUHL[seat][pos - N] : G.FELD[R.zelle(s, seat, pos)]);

  /* ---------- Figuren: Füße bei 0/0, etwa 10 breit und 14 hoch ---------- */
  const augen = (y = -8.6, blick = 0) => `<circle cx="-1.5" cy="${y}" r="1.25" fill="#fff"/><circle cx="1.5" cy="${y}" r="1.25" fill="#fff"/><circle cx="${-1.5 + blick}" cy="${y + 0.15}" r=".68" fill="${TINTE}"/><circle cx="${1.5 + blick}" cy="${y + 0.15}" r=".68" fill="${TINTE}"/>`;
  const rumpf = (f, d) => `<path d="M-4.3 0C-4.6-4-2.6-6.6 0-6.6S4.6-4 4.3 0Q0 1.7-4.3 0z" fill="${f}"/><path d="M1.2-6.5C3.6-5.6 4.5-3.4 4.3 0Q3 .6 1.6.8 2.8-3 1.2-6.5z" fill="${d}"/>`;
  const kopf = '<circle cx="0" cy="-8.3" r="3.5" fill="#ffd9bd"/>';
  const GAST = [
    // Rot: Feuerwehr mit Helm
    () => rumpf(FARBE[0], DUNKEL[0]) + '<path d="M-3.9-2.6Q0-1.2 3.9-2.6V-1.4Q0 0-3.9-1.4z" fill="#ffe08a"/>' + kopf + augen() + `<path d="M-1.6-6.6q.8-.7 1.6 0 .8-.7 1.6 0" fill="none" stroke="${TINTE}" stroke-width=".9" stroke-linecap="round"/><path d="M-4.7-9.6C-4.4-13.4-2.4-14.4 0-14.4s4.4 1 4.7 4.8Q0-11.2-4.7-9.6z" fill="${FARBE[0]}"/><path d="M-.7-15.2h1.4v5h-1.4z" fill="#ffe08a"/>`,
    // Blau: Post mit Kappe und Tasche
    () => rumpf(FARBE[1], DUNKEL[1]) + '<path d="M-3-5.6L3.4-1.6" stroke="#8a5a34" stroke-width="1"/><rect x="1.2" y="-3" width="3.6" height="2.9" rx=".6" fill="#b87a48"/>' + kopf + augen() + `<path d="M-.9-6.3h1.8" stroke="${TINTE}" stroke-width=".8" stroke-linecap="round"/><path d="M-3.8-10.2C-4.6-13.6-2-14 0-14s4.6.4 3.8 3.8z" fill="${FARBE[1]}"/><path d="M-3.9-10.9h7.8v1.3h-7.8z" fill="${TINTE}"/><path d="M-3.4-9.8Q0-8.4 3.4-9.8z" fill="${TINTE}"/><circle cx="0" cy="-12.2" r=".8" fill="#ffe08a"/>`,
    // Gelb: Bäuerin mit Strohhut und Zöpfen
    () => rumpf(FARBE[2], DUNKEL[2]) + '<path d="M-3.6-9q-1.6 3-.6 5.4M3.6-9q1.6 3 .6 5.4" stroke="#8a4b2a" stroke-width="1.5" fill="none" stroke-linecap="round"/>' + kopf + augen() + `<path d="M-1.1-6.7q1.1 1 2.2 0" fill="none" stroke="${TINTE}" stroke-width=".7" stroke-linecap="round"/><ellipse cx="0" cy="-10.6" rx="5.9" ry="1.5" fill="${DUNKEL[2]}"/><path d="M-3-11C-2.8-14 2.8-14 3-11Q0-9.9-3-11z" fill="${FARBE[2]}"/><path d="M-3-11.6Q0-10.6 3-11.6V-10.9Q0-9.8-3-10.9z" fill="#f23d6d"/>`,
    // Grün: Jäger mit Hut, Feder und Bart
    () => rumpf(FARBE[3], DUNKEL[3]) + kopf + '<path d="M-3.5-8C-3.4-3.8 3.4-3.8 3.5-8Q1.8-6.8 0-6.9-1.8-6.8-3.5-8z" fill="#e9e4ee"/>' + augen(-9) + `<path d="M-.7-6h1.4" stroke="${TINTE}" stroke-width=".7" stroke-linecap="round"/><path d="M2.4-12.6q.4-4 3-4.4-.4 3.2-2 5z" fill="#ff8a3c"/><path d="M-5-10.4Q0-12 5-10.4 3.4-11 2.6-13.4 0-15.2-2.6-13.4-3.4-11-5-10.4z" fill="${DUNKEL[3]}"/><path d="M-3.1-11.6Q0-12.6 3.1-11.6" stroke="#ffe08a" stroke-width=".8" fill="none"/>`,
    // Pink: Sängerin mit Hochsteckfrisur und Perlenkette
    () => rumpf(FARBE[4], DUNKEL[4]) + '<path d="M-3.4-8.6C-5.6-12.6-3-13.4-2.6-15.2-1.8-17.4 1.8-17.4 2.6-15.2 3-13.4 5.6-12.6 3.4-8.6z" fill="#7a3b1e"/>' + kopf + '<path d="M-3.4-9.2Q-2.6-12 0-11.6 2.6-12 3.4-9.2 1.6-10.8 0-10.7-1.6-10.8-3.4-9.2z" fill="#7a3b1e"/>' + augen() + `<path d="M-2.9-9.8l-.8-.6M2.9-9.8l.8-.6" stroke="${TINTE}" stroke-width=".6" stroke-linecap="round"/><path d="M-1-6.5Q0-7.1 1-6.5 0-5.4-1-6.5z" fill="#d61f4e"/><path d="M-2-4.6Q0-3.3 2-4.6" fill="none" stroke="#fff" stroke-width=".9" stroke-dasharray=".01 1.05" stroke-linecap="round"/><path d="M0-13.6l-2.5-1.4v2.8zM0-13.6l2.5-1.4v2.8z" fill="${FARBE[4]}"/><circle cx="0" cy="-13.6" r=".7" fill="${DUNKEL[4]}"/>`,
    // Türkis: Badegast mit Haube, Taucherbrille und Reifen
    () => rumpf(FARBE[5], DUNKEL[5]) + '<ellipse cx="0" cy="-2.4" rx="5.3" ry="2" fill="#fff"/><path d="M-5.3-2.4Q-5-3.8-3-4.1L-2.4-.6Q-5-.9-5.3-2.4zM5.3-2.4Q5-3.8 3-4.1L2.4-.6Q5-.9 5.3-2.4z" fill="#ff5a3c"/>' + kopf + `<path d="M-3.7-9.4C-3.8-13.4 3.8-13.4 3.7-9.4Q0-11-3.7-9.4z" fill="${DUNKEL[5]}"/><path d="M-1.4-12.2q1.4-.6 2.8 0" stroke="#fff" stroke-width=".7" fill="none" stroke-linecap="round"/><rect x="-3.5" y="-10.2" width="7" height="3.3" rx="1.5" fill="${TINTE}"/>` + augen() + `<circle cx="0" cy="-5.9" r=".65" fill="none" stroke="${TINTE}" stroke-width=".6"/>`,
  ];
  const WIRT = `<path d="M-5.6 0C-6.4-5-4-8.4 0-8.4S6.4-5 5.6 0Q0 2-5.6 0z" fill="#7c3fa0"/><path d="M-5.3-5.2Q-8-4.4-6.6-1.6M5.3-5.2Q8-4.4 6.6-1.6" stroke="#ffcfae" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-3.3-6.6H3.3L4 .7Q0 1.8-4 .7z" fill="#fff"/><path d="M-1.8-3.4H1.8V-1.4Q0-.6-1.8-1.4z" fill="#e3dcec"/><ellipse cx="0" cy="-10.6" rx="4.4" ry="4.2" fill="#ffcfae"/><circle cx="-1.8" cy="-11.4" r="1.4" fill="#fff"/><circle cx="1.8" cy="-11.4" r="1.4" fill="#fff"/><circle cx="-1.4" cy="-11.2" r=".75" fill="${TINTE}"/><circle cx="1.4" cy="-11.2" r=".75" fill="${TINTE}"/><path d="M-3.6-13.3L-.8-12.3M3.6-13.3L.8-12.3" stroke="${TINTE}" stroke-width=".95" stroke-linecap="round"/><path d="M0-9.4C1.4-10 3-9.4 4.8-8.2 3.4-6.8 1.4-7 0-8.2-1.4-7-3.4-6.8-4.8-8.2-3-9.4-1.4-10 0-9.4z" fill="${TINTE}"/>`;
  const kopfbild = (p) => `<svg viewBox="-6.8 -17.6 13.6 14.6" aria-hidden="true">${GAST[p]()}</svg>`;

  /* ---------- Karten und Deckel, 24 × 24 ---------- */
  const st = (d, w = 2.2, f = 'none') => `<path d="${d}" fill="${f}" stroke="${TINTE}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const BILD = {
    platzda: '<circle cx="6" cy="12" r="4" fill="#2b6cff"/><circle cx="18" cy="12" r="4" fill="#f23d3d"/>' + st('M7 5Q12 1.5 17 5M14.6 5.6L17.4 5.3 17 2.4M17 19Q12 22.5 7 19M9.4 18.4L6.6 18.7 7 21.6', 1.9),
    schubser: '<path d="M12 7h7.5a2 2 0 0 1 0 4H21a2 2 0 0 1-1 3.7A2 2 0 0 1 18.5 18H13q-3 0-4-2.5V9.5z" fill="#ffcfae"/><path d="M19 6.5h4v12h-4z" fill="#7c3fa0" transform="translate(0 0)"/>' + st('M7 8L2.5 12.5 7 17', 2.4),
    stamperl: '<path d="M6 4h12l-2 16H8z" fill="#cfeef7"/><path d="M6.7 10h10.6L16 20H8z" fill="#ffb020"/>' + st('M6 4h12l-2 16H8z', 1.8),
    wirt: `<g transform="translate(12 32) scale(1.65)">${WIRT}</g>`,
    gezinkt: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="#fff"/>' + st('M8 3.5h8a4.5 4.5 0 0 1 4.5 4.5v8a4.5 4.5 0 0 1-4.5 4.5H8A4.5 4.5 0 0 1 3.5 16V8A4.5 4.5 0 0 1 8 3.5z', 1.8) + [[8, 7.5], [16, 7.5], [8, 12], [16, 12], [8, 16.5], [16, 16.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#f23d3d"/>`).join(''),
    langfinger: '<rect x="9" y="2.5" width="10" height="14" rx="1.8" fill="#fff" stroke="#2b1145" stroke-width="1.7" transform="rotate(14 14 9)"/><path d="M2 22c0-7 4-8 7-9l5-2.5q2-.4 1.7 1.5L11 15h4q2 .3 1.5 2.2L10 22z" fill="#ffcfae"/>',
    sperrstund: '<circle cx="12" cy="12" r="9.5" fill="#fff"/>' + st('M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z', 1.9) + '<path d="M12 12V5.5M12 12L8.5 9" stroke="#f23d3d" stroke-width="2.4" stroke-linecap="round"/>',
    kugel: '<path d="M17.5 3q2.6 0 2.2 3-.2 1.6-.7 3 2.5 4.5 1.5 11.5h-6q-1-7 1.5-11.5-.5-1.4-.7-3-.4-3 2.2-3z" fill="#fff" stroke="#2b1145" stroke-width="1.5" transform="rotate(16 17 14)"/><circle cx="8" cy="15.5" r="6" fill="#2b1145"/><circle cx="6.8" cy="13.3" r=".9" fill="#fff"/><circle cx="9.6" cy="13.1" r=".9" fill="#fff"/><path d="M1 5.5h6M1 8.5h3.5" stroke="#2b1145" stroke-width="1.7" stroke-linecap="round"/>',
    nochmal: '<rect x="6.5" y="7" width="11" height="11" rx="3" fill="#12b76a"/><circle cx="9.7" cy="10.2" r="1.2" fill="#fff"/><circle cx="14.3" cy="14.8" r="1.2" fill="#fff"/>' + st('M2.5 10.5A10 10 0 0 1 20 5.5M20.5 1.8V6h-4.2M21.5 14A10 10 0 0 1 4 19M3.5 22.7V18.5h4.2', 1.9),
    knall: '<path d="M12 .8l2.3 5.4 5.2-2.8-1.6 5.7 5.7 1.5-5 3.2 3.2 5-5.9-.8L14 23.5l-3.5-4.8-5 3 .8-5.9L.6 14l4.9-3.2-3-5 5.7.9z" fill="#ff8a3c"/><circle cx="12" cy="12.5" r="4.6" fill="#ffe08a"/><path d="M10 12.2v.01M14 12.2v.01M10.4 14.6q1.6 1 3.2 0" stroke="#2b1145" stroke-width="1.7" stroke-linecap="round" fill="none"/>',
    luke: '<path d="M3 9l18 0v10H3z" fill="#2b1145"/><path d="M3 9L6 1.5h15L21 9z" fill="#b87a48"/><path d="M9.5 9L11 1.5M15.5 9L16.2 1.5" stroke="#8a5a34" stroke-width="1.3"/><path d="M8 11.5v7.5M16 11.5v7.5M8 14h8M8 17h8" stroke="#ffe08a" stroke-width="1.5"/>',
    lacke: '<path d="M3 17c-1-4 4-4 5-6s7-2 8 1 6 1 6 5-19 5-19 0z" fill="#ffb020"/><ellipse cx="9" cy="16" rx="3" ry="1.2" fill="#fff3c9"/><path d="M11 9L15 2.5l5 3-4 6z" fill="#cfeef7" stroke="#2b1145" stroke-width="1.6" stroke-linejoin="round"/>',
    kleber: '<path d="M4 20q-1-4 4-4.5C9 9 7 6 12 5s4 5 4.5 10.5Q21 16 20 20q-8 3-16 0z" fill="#ff7fb8"/><path d="M8 3.5h9v3.5H8z" fill="#8a5a34"/><ellipse cx="9.5" cy="17.5" rx="2.2" ry="1" fill="#ffc6e0"/>',
    freibier: '<path d="M5 8h11v13H5z" fill="#ffb020"/><path d="M16 10.5h3q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-3" fill="none" stroke="#cfeef7" stroke-width="2.2"/><path d="M4 9q-1-3 2-3.5Q7 2 10.5 3 15 1.5 15.5 5.5 18 6.5 17 9z" fill="#fff"/>' + st('M8.5 12v5.5M12.5 12v5.5', 1.5),
    fund: '<rect x="3" y="9" width="18" height="11.5" rx="2" fill="#b87a48"/><path d="M8 9V6q0-2 2-2h4q2 0 2 2v3" fill="none" stroke="#2b1145" stroke-width="2"/><path d="M3 13.5h18" stroke="#8a5a34" stroke-width="1.6"/><rect x="10" y="12" width="4" height="3.5" rx=".8" fill="#ffe08a"/>',
  };
  const kartenbild = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${BILD[k]}</svg>`;

  const ZACKEN = (() => { let d = ''; for (let i = 0; i < 48; i++) { const w = (i / 48) * 2 * Math.PI, r = i % 2 ? 3.75 : 4.15; d += (i ? 'L' : 'M') + (r * Math.cos(w)).toFixed(2) + ' ' + (r * Math.sin(w)).toFixed(2); } return d + 'Z'; })();
  /** Verdeckter Bierdeckel; kenn = Art, wenn man sie gerade sehen darf. */
  function deckel(feld, von, kenn) {
    const [x, y] = typeof feld === 'number' ? G.FELD[feld] : [0, 0], rand = von < 0 ? '#9a8fa8' : FARBE[von];
    return `<g transform="translate(${x} ${y}) rotate(${(((Number(feld) || 1) * 37) % 30) - 15})"><path d="${ZACKEN}" fill="${TINTE}" opacity=".25" transform="translate(.3 .6)"/><path d="${ZACKEN}" fill="${rand}"/><circle r="2.95" fill="#fff"/>${kenn ? `<g transform="translate(-2.4 -2.4) scale(.2)">${BILD[kenn]}</g>` : `<path d="M-1-.9Q-.9-1.9 0-1.9 1.1-1.9 1.1-.8 1.1 0 0 .5V.8M0 1.9V1.95" fill="none" stroke="${TINTE}" stroke-width=".85" stroke-linecap="round"/>`}</g>`;
  }

  const AUGEN = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  /** Würfel um 0/0, Kante 10. */
  const wuerfel = (n, f = '#fff') => `<rect x="-5" y="-4.3" width="10" height="10" rx="2.3" fill="${TINTE}" opacity=".3"/><rect x="-5" y="-5" width="10" height="10" rx="2.3" fill="${f}"/>${AUGEN[n].map(([x, y]) => `<circle cx="${x * 2.6}" cy="${y * 2.6}" r="1.05" fill="${TINTE}"/>`).join('')}`;

  /** Ein Feld um 0/0. art: '', 'bank', 'schank' */
  const feld = (art, zu) => (art === 'bank'
    ? `<circle r="4.15" fill="${zu ? '#8a9a98' : '#2f9c95'}"/><path d="M-2.6-1.9h5.2v2h-5.2z" fill="#ffe9c4"/><path d="M-3 .4h6v1.1h-6z" fill="#fff"/><path d="M-2.3 1.5v1.3M2.3 1.5v1.3" stroke="#fff" stroke-width=".8"/>${zu ? '<path d="M-2.9 2.9L2.9-2.9" stroke="#ff3b3b" stroke-width="1.2" stroke-linecap="round"/>' : ''}`
    : art === 'schank' ? '<circle r="4.15" fill="#fff4de"/><g transform="rotate(-10)"><rect x="-1.7" y="-2.5" width="3.8" height="5.2" rx=".7" fill="#7c3fa0"/><path d="M.2-1.1v2.4M-1 .1h2.4" stroke="#fff" stroke-width=".7" stroke-linecap="round"/></g>'
      : '<circle r="4.15" fill="#fff4de"/><circle r="3.1" fill="none" stroke="#e9d2ac" stroke-width=".5"/>');

  /* ---------- das Brett ---------- */
  function brett(s) {
    G = GEO[R.abschnitt(s) === 6 ? 6 : 4];
    const { FELD, ECKE, MITTE, DRAUSSEN, TISCH, STUHL, spur, hoch, sechs } = G, plaetze = ECKE.map(() => -1);
    s.spieler.forEach((p, i) => { plaetze[p.seat] = i; });
    // plaetze[seat] = Spielernummer oder -1
    const haus = pfad(punkte(0.7, RUND + 3.5, 5.2, hoch - 1.3)), mauer = pfad(punkte(-0.6, RUND + 4.5, 5, hoch - 1.5));
    let o = `<defs>
<pattern id="boden" width="14" height="7" patternUnits="userSpaceOnUse"><rect width="14" height="7" fill="#e8a765"/><rect width="14" height="3.3" fill="#edb173"/><path d="M0 3.4h14M0 6.9h14M4 0v3.4M11 3.4v3.5" stroke="#c98548" stroke-width=".28"/></pattern>
<pattern id="pflaster" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="6" fill="#17303f"/><rect x=".3" y=".3" width="7.4" height="2.5" rx=".9" fill="#1e3d4f"/><rect x="-3.7" y="3.3" width="7.4" height="2.5" rx=".9" fill="#1b3848"/><rect x="4.3" y="3.3" width="7.4" height="2.5" rx=".9" fill="#204254"/></pattern>
${[...DUNKEL, '#9a7d68'].map((f, k) => `<pattern id="karo${k}" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#fff"/><rect width="1.5" height="3" fill="${f}" opacity=".55"/><rect width="3" height="1.5" fill="${f}" opacity=".55"/></pattern>`).join('')}
<clipPath id="imhaus"><path d="${haus}"/></clipPath></defs>
<rect width="${B}" height="${H}" rx="5" fill="url(#pflaster)"/>`;
    DRAUSSEN.forEach((d, e) => {
      const p = plaetze[e];
      d.forEach(([x, y]) => { o += `<ellipse cx="${x}" cy="${y + 0.3}" rx="4" ry="2.7" fill="${p < 0 ? '#142a37' : FARBE[p]}" opacity="${p < 0 ? 0.6 : 0.55}"/>`; });
    });
    const ECK = [[0, H], [0, 0], [B, 0], [B, H]], ECK_MITTE = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    o += '<g id="regen" stroke="#a9d3e6" stroke-width=".35" stroke-linecap="round" opacity=".5">';
    for (let i = 0; i < 44; i++) {
      const e = ECK[i % 4], z = ECK_MITTE[i % 4], a = ((i * 7.3) % 19), b = ((i * 11.7) % 19);
      if (a + b < 26) o += `<path d="M${(e[0] + z[0] * a).toFixed(1)} ${(e[1] + z[1] * b).toFixed(1)}l-.7 2.4" style="animation-delay:${-(i % 9) / 9}s"/>`;
    }
    o += `</g><path d="${mauer}" fill="#5b2b1f"/><path d="${haus}" fill="url(#boden)"/>
<g clip-path="url(#imhaus)"><path d="${pfad(spur)}" fill="none" stroke="#a85f33" stroke-width="10.4" opacity=".55"/></g>`;
    // Tanzboden in der Mitte: hier rollen die Würfel
    const [rx, ry] = sechs ? [9.5, 19] : [19, 14];
    o += `<ellipse cx="50" cy="57.6" rx="${rx}" ry="${ry}" fill="#7a2f45"/><ellipse cx="50" cy="57" rx="${rx}" ry="${ry}" fill="#a3425a"/><ellipse cx="50" cy="57" rx="${rx - 2}" ry="${ry - 2}" fill="none" stroke="#ffd9a0" stroke-width=".6" stroke-dasharray="1.2 1.2"/>`;
    const stuhl = sechs ? 3.3 : 3.7, tisch = sechs ? 4.2 : 5.4;
    TISCH.forEach(([x, y], e) => {
      const p = plaetze[e], f = p < 0 ? '#9a7d68' : DUNKEL[p];
      const tuerv = FELD[R.mod(R.tuer(s, e) - 1)], s0 = STUHL[e][0];
      o += `<path d="M${tuerv[0]} ${tuerv[1]}L${s0[0]} ${s0[1]}" stroke="${f}" stroke-width="2.4" stroke-dasharray=".01 3.2" stroke-linecap="round" opacity=".75"/>`;
      STUHL[e].forEach(([a, b]) => { o += `<circle cx="${a}" cy="${b + 0.7}" r="${stuhl}" fill="#7a4424"/><circle cx="${a}" cy="${b}" r="${stuhl}" fill="${p < 0 ? '#c49a78' : FARBE[p]}"/><circle cx="${a}" cy="${b}" r="${stuhl - 1.2}" fill="none" stroke="#fff" stroke-width=".5" opacity=".6"/>`; });
      o += `<g><circle cx="${x}" cy="${y + 0.9}" r="${tisch}" fill="#5b2b1f"/><circle cx="${x}" cy="${y}" r="${tisch}" fill="url(#karo${p < 0 ? 6 : p})"/></g>`;
      if (p >= 0) o += `<g transform="translate(${x - 2.6} ${y - 3.4}) scale(.24)">${BILD.freibier}</g>`;
    });
    FELD.forEach(([x, y], c) => {
      const e = Math.floor(c / R.abschnitt(s)), p = plaetze[e];
      o += `<circle cx="${x}" cy="${y + 0.7}" r="4.15" fill="#7d4324"/>`;
      if (R.istTuer(s, c)) {
        const n = FELD[(c + 1) % N], w = (Math.atan2(n[1] - y, n[0] - x) * 180) / Math.PI;
        o += `<circle cx="${x}" cy="${y}" r="4.15" fill="${p < 0 ? '#b9a08c' : FARBE[p]}"/><path d="M-1.2-1.9L1.2 0-1.2 1.9" transform="translate(${x} ${y}) rotate(${w})" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`;
      } else o += `<g transform="translate(${x} ${y})">${feld(R.istBank(s, c) ? 'bank' : R.istSchank(s, c) ? 'schank' : '', s.haus === 'bank')}</g>`;
    });
    return `<svg viewBox="0 -6 ${B} ${H + 6}" role="img" aria-label="Spielbrett">${o}<g id="l-deckel"></g><g id="l-marken"></g><g id="l-wuerfel"></g><g id="l-figuren"></g><g id="l-oben"></g></svg>`;
  }

  window.Bilder = { get FELD() { return G.FELD; }, get WURF() { return G.WURF; }, feld, FARBE, DUNKEL, TINTE, ort, GAST, WIRT, kopfbild, kartenbild, BILD, deckel, wuerfel, brett };
})();
