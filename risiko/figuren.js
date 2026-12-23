// Zeichnungen: Tierköpfe, Inselzeichen, Muster und Würfel, alles als SVG-Text.
(function (root) {
  // Farbe der Felder, Kante darunter, blasse Kopffarbe, dunkle Schrift, Farbe der Bedienfläche und Schrift darauf
  const TIERE = [
    { name: 'Krabben', farbe: '#f23d3d', kante: '#a81c22', blass: '#ffe3dd', tinte: '#5c0a10', flaeche: '#d42a2e', schrift: '#ffffff' },
    { name: 'Wale', farbe: '#2b6cff', kante: '#1741a8', blass: '#dfe9ff', tinte: '#0c2566', flaeche: '#2259dc', schrift: '#ffffff' },
    { name: 'Enten', farbe: '#ffc400', kante: '#b98100', blass: '#fff6cf', tinte: '#4a3000', flaeche: '#ffc400', schrift: '#2e1e00' },
    { name: 'Frösche', farbe: '#12b76a', kante: '#0a7743', blass: '#dcf8e6', tinte: '#04391f', flaeche: '#12b76a', schrift: '#02291a' },
    { name: 'Schweine', farbe: '#ff7ac8', kante: '#b03f84', blass: '#ffe7f5', tinte: '#55103c', flaeche: '#ff8fd1', schrift: '#2b1145' },
    { name: 'Quallen', farbe: '#5fe3ea', kante: '#1d96a3', blass: '#e6fdff', tinte: '#073b45', flaeche: '#7deaf0', schrift: '#2b1145' },
  ];
  const auge = (x, y, r, t) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="${r * .45}" fill="${t}" stroke="none"/>`;
  // Köpfe um (0,0), Radius rund 10. Die Zahl der Truppen steht mitten im Gesicht.
  const KOPF = [
    c => `<g fill="${c.farbe}" stroke="${c.tinte}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-9,4.5l-4.4,1.6M-8,7l-3.6,3M9,4.5l4.4,1.6M8,7l3.6,3M-9,-3q-3,-1 -3.4,-4M9,-3q3,-1 3.4,-4M-3.6,-7l-.5,-4M3.6,-7l.5,-4" fill="none"/>
      <path d="M-12.6,-8.2L-10.4,-12A4.3,4.3 0 1 1 -14.8,-12Z"/><path d="M12.6,-8.2L14.8,-12A4.3,4.3 0 1 1 10.4,-12Z"/>
      ${auge(-4.1, -11.6, 2.5, c.tinte)}${auge(4.1, -11.6, 2.5, c.tinte)}
      <ellipse cx="0" cy="1" rx="11" ry="9.4" fill="${c.blass}"/></g>`,
    c => `<g fill="${c.farbe}" stroke="${c.tinte}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-2,-9.5q0,-4 -4,-4.6M-2,-9.5q0,-4 4,-4.6" fill="none" stroke="${c.farbe}" stroke-width="2.2"/>
      <path d="M7,5Q14,4 13.4,-3.6q-4.4,-.6 -4.8,-5q4,-.4 5.2,2.2q1.6,-2.8 5,-2.4q.2,4.4 -3.4,5.4Q16.4,7 8,8.6Z"/>
      <ellipse cx="-1" cy="1" rx="11" ry="9.6" fill="${c.blass}"/>
      <circle cx="-8.4" cy="-3.4" r="1.15" fill="${c.tinte}" stroke="none"/></g>`,
    c => `<g fill="${c.farbe}" stroke="${c.tinte}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M0,-8.6q-1.2,-4.6 -5.2,-4.4q1.6,1.4 1.8,3M0,-8.8q.2,-4.4 3.6,-5.4q-.4,2.6 .2,4.6"/>
      <path d="M7.4,-3.4Q14,-5.4 17.4,-2.2Q18,.2 15.4,1.2Q17.4,2.6 15.2,4.2Q11.6,5.4 7.6,4Z" fill="#ff8420"/><path d="M9,1.2H15.2" fill="none"/>
      <circle cx="-1" cy="1" r="10.2" fill="${c.blass}"/>
      <circle cx="5.2" cy="-4.8" r="1.3" fill="${c.tinte}" stroke="none"/></g>`,
    c => `<g fill="${c.farbe}" stroke="${c.tinte}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="-6" cy="-7.6" r="4.6"/><circle cx="6" cy="-7.6" r="4.6"/>
      <g stroke="none">${auge(-6, -8, 2.9, c.tinte)}${auge(6, -8, 2.9, c.tinte)}</g>
      <ellipse cx="0" cy="1" rx="12" ry="9.4" fill="${c.blass}"/>
      <path d="M-7,6.2Q0,10.2 7,6.2" fill="none" stroke-width="1.2"/></g>`,
    c => `<g fill="${c.farbe}" stroke="${c.tinte}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-10.4,3q-3.4,1.4 -4.4,-1q-.4,-2.4 1.8,-2.2q1.8,.8 .2,2.6q-1.8,1.4 -4,.2" fill="none"/>
      <path d="M-8.8,-5.4Q-10.6,-12.4 -7.6,-14.4Q-3,-13 -1.6,-8.4Z"/><path d="M1.2,-8.6Q3,-13.2 7.2,-14.4Q10,-12 8,-5.6Z"/>
      <ellipse cx="-.6" cy="1" rx="11" ry="9.8" fill="${c.blass}"/>
      <ellipse cx="11.6" cy="2" rx="3.6" ry="4.6"/><path d="M10.8,.9v1.4M12.9,.9v1.4" fill="none"/>
      <circle cx="6.6" cy="-4.6" r="1.25" fill="${c.tinte}" stroke="none"/></g>`,
    c => `<g fill="${c.farbe}" stroke="${c.tinte}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-7.6,5q-2,2.4 0,4t-.8,2.6M-2.6,5.6q-2,2.2 0,3.6t-.6,2.4M2.6,5.6q2,2.2 0,3.6t.6,2.4M7.6,5q2,2.4 0,4t.8,2.6" fill="none"/>
      <path d="M-7.6,5q-2,2.4 0,4t-.8,2.6M-2.6,5.6q-2,2.2 0,3.6t-.6,2.4M2.6,5.6q2,2.2 0,3.6t.6,2.4M7.6,5q2,2.4 0,4t.8,2.6" fill="none" stroke="${c.kante}" stroke-width=".9"/>
      <path d="M-11.6,4.4Q-12.6,-13.6 0,-13.6Q12.6,-13.6 11.6,4.4Q9.4,7.2 5.8,5.4Q3,7.8 0,5.8Q-3,7.8 -5.8,5.4Q-9.4,7.2 -11.6,4.4Z" fill="${c.blass}"/>
      <path d="M-10,-5Q-8.6,-12 0,-12Q8.6,-12 10,-5Q5,-8.8 0,-8.8Q-5,-8.8 -10,-5Z" stroke="none"/>
      <circle cx="-3.4" cy="-7.4" r="1.15" fill="${c.tinte}" stroke="none"/><circle cx="3.4" cy="-7.4" r="1.15" fill="${c.tinte}" stroke="none"/></g>`,
  ];
  const kopf = t => KOPF[t](TIERE[t]);
  // Kopf als eigenständiges Bild, z. B. für die Anzeige oben
  const bild = (t, cls) => `<svg class="${cls || ''}" viewBox="-18 -17 38 29" aria-hidden="true">${kopf(t)}</svg>`;

  const T = '#3b2a1e';
  // Inselzeichen um (0,0), rund 10 breit
  const ZEICHEN = [
    `<path d="M-5.4,2.8L4.6,-3.6Q5.8,-1.4 5.4,2.8Z" fill="#ffcf3d" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><circle cx="1.6" cy="1" r=".95" fill="#e09a12"/><circle cx="3.6" cy="-1.1" r=".7" fill="#e09a12"/><circle cx="-1.7" cy="1.6" r=".6" fill="#e09a12"/>`,
    `<path d="M-5.2,-3.4L-.8,-1.1H.8L5.2,-3.4L4.4,-1.8L5.4,0L4.4,1.8L5.2,3.4L.8,1.1H-.8L-5.2,3.4L-4.4,1.8L-5.4,0L-4.4,-1.8Z" fill="#ffdc8a" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><path d="M-2.6,-.7L2.6,.7M-2.6,.7L2.6,-.7" stroke="${T}" stroke-width=".6"/>`,
    `<path d="M2,-2Q4,-5 5.4,-4.6M2,-2Q5,-3 5.8,-1.8M2,-2Q2,-5 3.2,-5.4" stroke="#1f8a3d" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M-5.4,4.6Q-2.6,-3 .8,-3.2Q3.4,-2.6 3.2,-.2Q2.2,2.6 -5.4,4.6Z" fill="#ff8a2a" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/>`,
    `<path d="M-2.9,-.4V-4.6M-1,-.4V-5.4M1,-.4V-4.8M2.9,-.4V-5.2" stroke="${T}" stroke-width="2.4"/><path d="M-2.9,-.4V-4M-1,-.4V-4.8M1,-.4V-4.2M2.9,-.4V-4.6" stroke="#ffd34d" stroke-width="1.2"/><path d="M-4.4,-1.4Q0,.6 4.4,-1.4L3.4,4.4H-3.4Z" fill="#f0453a" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/>`,
    `<circle r="4.7" fill="#e9a95c" stroke="${T}" stroke-width=".9"/><path d="M0,-3.9C2.6,-4 4.2,-2 3.8,.2C3.5,1.8 2.6,1.6 1.8,2.6C.8,3.8 -.6,3 -1.8,3.4C-3.4,3.6 -4.2,1.4 -3.8,-.4C-3.6,-2.6 -2,-3.9 0,-3.9Z" fill="#ff8fb8"/><circle r="1.5" fill="#bfe6e1" stroke="${T}" stroke-width=".8"/><path d="M-2.2,-1.8l.7,-.4M1.7,-2.4l.6,.5M2.6,.4l.1,.7M-2.6,1l.4,.6M-.2,2.4h.7" stroke="#fff" stroke-width=".7" stroke-linecap="round"/>`,
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path id="p" d="M-2.6,3.6L2,-1C3.6,-2.8 5,-1.6 4.8,.4C4.5,3.2 2,4.2 0,4.2C-2,4.2 -4.5,3.2 -4.8,.4C-5,-1.6 -3.6,-2.8 -2,-1L2.6,3.6" stroke="${T}" stroke-width="2.9" transform="translate(0,-1)"/><path d="M-2.6,3.6L2,-1C3.6,-2.8 5,-1.6 4.8,.4C4.5,3.2 2,4.2 0,4.2C-2,4.2 -4.5,3.2 -4.8,.4C-5,-1.6 -3.6,-2.8 -2,-1L2.6,3.6" stroke="#c9772e" stroke-width="1.4" transform="translate(0,-1)"/></g>`.replace(' id="p"', ''),
    // 6 Blatt, 7 Patty, 8 Soßenflasche, 9 Salami, 10 Ananas, 11 Fisch, 12 Pilz, 13 Schokolade, 14 Erdbeere, 15 Eistüte, 16 Haselnuss, 17 Brötchen
    // 18 Aufstrich, 19 Wurst, 20 Radieschen, 21 Traube, 22 Spiegelei
    `<path d="M-5,4.4Q-5.4,-3.6 4.8,-4.8Q5.2,4.8 -3.4,3Z" fill="#4fbf4a" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><path d="M-4.8,4.4Q-1,.6 2.6,-2.6M-1.2,.8V-1.8M.8,-1H3" fill="none" stroke="${T}" stroke-width=".7" stroke-linecap="round"/>`,
    `<rect x="-5.4" y="-2.6" width="10.8" height="5.4" rx="2.6" fill="#8a4a24" stroke="${T}" stroke-width=".9"/><path d="M-3,-1l1.6,2M0,-1l1.6,2M3,-1l.9,1.2" stroke="#5a2c12" stroke-width=".9" stroke-linecap="round"/>`,
    `<path d="M-1,-3.2L0,-5.6L1,-3.2Z" fill="#ffd34d" stroke="${T}" stroke-width=".8" stroke-linejoin="round"/><path d="M-1.6,-3.2H1.6L2.8,-1V4.8H-2.8V-1Z" fill="#f0453a" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><rect x="-2.3" y=".2" width="4.6" height="2.4" fill="#fffaf0"/>`,
    `<circle r="4.7" fill="#d9473c" stroke="${T}" stroke-width=".9"/><circle cx="-1.8" cy="-1.4" r=".9" fill="#ffc9b8"/><circle cx="1.6" cy="-2" r=".7" fill="#ffc9b8"/><circle cx="1.9" cy="1.2" r="1" fill="#ffc9b8"/><circle cx="-1" cy="2" r=".8" fill="#ffc9b8"/>`,
    `<path d="M0,-2Q-3,-3 -2.6,-5.4Q-.8,-4.8 0,-3.4Q.8,-4.8 2.6,-5.4Q3,-3 0,-2Z" fill="#3fae49" stroke="${T}" stroke-width=".7" stroke-linejoin="round"/><ellipse cy="1.6" rx="3.3" ry="3.9" fill="#ffc52e" stroke="${T}" stroke-width=".9"/><path d="M-2.2,-.4L2,3.8M-2.8,2L.6,5M2.2,-.4L-2,3.8M2.8,2L-.6,5" stroke="#c9861a" stroke-width=".6"/>`,
    `<path d="M2.4,0L5.6,-3V3Z" fill="#5aa9e6" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><ellipse cx="-1" rx="4.5" ry="3" fill="#7cc4f2" stroke="${T}" stroke-width=".9"/><circle cx="-3.2" cy="-.6" r=".6" fill="${T}"/><path d="M-1,-1.4Q0,0 -1,1.4M1,-1.2Q1.9,0 1,1.2" fill="none" stroke="${T}" stroke-width=".6"/>`,
    `<path d="M-1.6,.4H1.6L2,4.6H-2Z" fill="#fff1d8" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><path d="M-5,.6Q-5,-4.8 0,-4.8Q5,-4.8 5,.6Z" fill="#c98a5a" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><circle cx="-1.9" cy="-2" r=".9" fill="#fff1d8"/><circle cx="1.8" cy="-2.6" r=".7" fill="#fff1d8"/>`,
    `<rect x="-4.4" y="-4.6" width="8.8" height="9.2" rx=".9" fill="#7a4423" stroke="${T}" stroke-width=".9"/><path d="M0,-4.6V4.6M-4.4,-1.5H4.4M-4.4,1.6H4.4" stroke="#4c2710" stroke-width=".8"/>`,
    `<path d="M0,4.9Q-5,1.4 -4.2,-2Q-3.2,-4 0,-3Q3.2,-4 4.2,-2Q5,1.4 0,4.9Z" fill="#f2415a" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><path d="M-2.6,-3.6L0,-2.4L2.6,-3.6L1,-4.4L0,-5.6L-1,-4.4Z" fill="#3fae49" stroke="${T}" stroke-width=".7" stroke-linejoin="round"/><path d="M-1.8,-.4v.6M1.8,-.4v.6M0,1.6v.6" stroke="#fff" stroke-width=".7" stroke-linecap="round"/>`,
    `<path d="M-2.8,-.2H2.8L0,5.4Z" fill="#e3a656" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><circle cy="-2" r="3.2" fill="#fff0b8" stroke="${T}" stroke-width=".9"/>`,
    `<path d="M0,-4.4Q5,-2 4,1.6Q2.6,4.8 0,4.8Q-2.6,4.8 -4,1.6Q-5,-2 0,-4.4Z" fill="#c07a3a" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><path d="M-4,1.4Q0,3.4 4,1.4Q2.6,4.8 0,4.8Q-2.6,4.8 -4,1.4Z" fill="#e8c08a"/>`,
    `<path d="M-5.4,1.4Q-5.2,-4.4 0,-4.4Q5.2,-4.4 5.4,1.4Q5.4,3.6 3.4,3.6H-3.4Q-5.4,3.6 -5.4,1.4Z" fill="#e6a04a" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><path d="M-2.4,-1.6l.8,.3M.2,-2.8h.8M2.4,-1.2l.7,-.4" stroke="#fff3d6" stroke-width=".9" stroke-linecap="round"/>`,
    `<path d="M1.4,-2L4.6,-5.2" stroke="${T}" stroke-width="2.2" stroke-linecap="round"/><path d="M-4.6,-.6Q-3.4,-3.6 -1,-2.4Q1.4,-4.4 4.6,-.6Z" fill="#fff0b8" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><path d="M-5.2,-.6H5.2Q4.8,4.6 0,4.6Q-4.8,4.6 -5.2,-.6Z" fill="#7cc4f2" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/>`,
    `<path d="M-4.4,-2.6Q-3,3.4 4.2,2.4" fill="none" stroke="${T}" stroke-width="5.2" stroke-linecap="round"/><path d="M-4.4,-2.6Q-3,3.4 4.2,2.4" fill="none" stroke="#d9473c" stroke-width="3.5" stroke-linecap="round"/><path d="M-3.4,-1.2l1.6,-.9M-1.8,1l1.3,-1.3M.8,2.3l.7,-1.7" stroke="#ffb7a8" stroke-width=".8" stroke-linecap="round"/>`,
    `<path d="M0,-1.6Q-3.6,-2 -3.4,-5.2Q-1,-5 0,-3Q1,-5 3.4,-5.2Q3.6,-2 0,-1.6Z" fill="#3fae49" stroke="${T}" stroke-width=".8" stroke-linejoin="round"/><path d="M0,-2.2Q4.2,-2.2 4,1Q3.4,3.6 0,5.4Q-3.4,3.6 -4,1Q-4.2,-2.2 0,-2.2Z" fill="#ec3a62" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><path d="M-1.6,3.7Q0,2.6 1.6,3.7Q1,4.8 0,5.2Q-1,4.8 -1.6,3.7Z" fill="#fff"/>`,
    `<path d="M0,-3V-5.4M0,-4.4Q2,-5.8 3.8,-4.6" fill="none" stroke="#3f7d2e" stroke-width="1.3" stroke-linecap="round"/><g fill="#8d63c9" stroke="${T}" stroke-width=".8"><circle cx="-2.9" cy="-1.6" r="1.8"/><circle cx="2.9" cy="-1.6" r="1.8"/><circle cy="-1.9" r="1.8"/><circle cx="-1.5" cy="1.1" r="1.8"/><circle cx="1.5" cy="1.1" r="1.8"/><circle cy="3.7" r="1.8"/></g>`,
    `<path d="M-1.4,-4.2Q1.6,-5.4 3.2,-3Q5.8,-2 4.8,.8Q5,3.8 1.8,3.8Q-.8,5.4 -2.8,3.4Q-5.8,2.8 -4.8,-.2Q-5,-3.4 -1.4,-4.2Z" fill="#fff" stroke="${T}" stroke-width=".9" stroke-linejoin="round"/><circle cx=".2" cy="-.2" r="2.1" fill="#ffb81f" stroke="${T}" stroke-width=".7"/>`,
  ];

  // Muster je Insel, liegen halbdurchsichtig über der Spielerfarbe
  const d = 'rgba(0,0,0,.13)', h = 'rgba(255,255,255,.2)';
  const MUSTER = [
    `<pattern id="m0" width="13" height="11" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.7" fill="${d}"/><circle cx="9.4" cy="7.6" r="2.2" fill="${d}"/><circle cx="8.8" cy="1.6" r=".8" fill="${d}"/><circle cx="2.4" cy="8.8" r=".9" fill="${d}"/></pattern>`,
    `<pattern id="m1" width="6" height="3.4" patternUnits="userSpaceOnUse"><path d="M0,1.7Q1.5,.2 3,1.7T6,1.7" fill="none" stroke="${d}" stroke-width=".8"/></pattern>`,
    `<pattern id="m2" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M1,4Q1.4,1 4.4,1Q4.2,4 1,4ZM5.4,8.6Q5.8,5.6 8.8,5.6Q8.6,8.6 5.4,8.6Z" fill="${d}"/></pattern>`,
    `<pattern id="m3" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect x=".6" y=".4" width="1.5" height="4.6" rx=".3" fill="${d}"/><rect x="4" y="2.6" width="1.5" height="4" rx=".3" fill="${d}"/></pattern>`,
    `<pattern id="m4" width="9" height="8" patternUnits="userSpaceOnUse"><path d="M1.4,1.6l1.4,.8M6.2,1l-.4,1.6M3.6,4.8l1.6,-.2M7.4,5.4l1,1.1M1.2,6.4l.3,1.4" stroke="${d}" stroke-width=".9" stroke-linecap="round"/><path d="M4.2,1.8l.9,1.2M7.8,3.4l-1.3,.6M2.6,7.2l1.4,.2" stroke="${h}" stroke-width=".9" stroke-linecap="round"/></pattern>`,
    `<pattern id="m5" width="8" height="7" patternUnits="userSpaceOnUse"><g fill="${h}"><ellipse cx="1.8" cy="1.8" rx="1" ry=".6" transform="rotate(30 1.8 1.8)"/><ellipse cx="5.8" cy="4.6" rx="1" ry=".6" transform="rotate(-35 5.8 4.6)"/></g><ellipse cx="5.6" cy="1" rx=".9" ry=".5" fill="${d}" transform="rotate(-15 5.6 1)"/><ellipse cx="1.8" cy="5.4" rx=".9" ry=".5" fill="${d}" transform="rotate(60 1.8 5.4)"/></pattern>`,
  ];

  MUSTER.push(`<pattern id="m6" width="8" height="7" patternUnits="userSpaceOnUse"><g stroke="${d}" stroke-width=".9" stroke-linecap="round"><path d="M1,1.6l1.4,1.4M5,4.6l1.6,1.2M5.6,1.2l-1.2,1.2M2.2,5.4l-1.2,.8"/></g></pattern>`);

  // Kräfte der Tiere, Text in der Du- und der Ihr-Form gleich
  const KRAFT = [
    { name: 'Harte Schale', text: 'Einmal pro Runde verteidigt sich eine einzelne Krabbe mit 2 Würfeln.' },
    { name: 'Großes Maul', text: 'Die erste Eroberung in jedem Zug bringt eine Truppe dazu.' },
    { name: 'Zugvögel', text: 'Beim Verschieben fliegen sie überallhin, und eine Truppe kommt dazu.' },
    { name: 'Weitsprung', text: 'Sie greifen auch über ein Feld hinweg an und der erste Sprung im Zug gewinnt bei Gleichstand.' },
    { name: 'Schwein gehabt', text: 'Einmal pro Zug zählt ein Angriffswurf nicht, wenn er gar nichts trifft.' },
    { name: 'Nesseln', text: 'Einmal pro Runde verliert eine Truppe, wer ihnen ein Feld abnimmt.' },
  ];

  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  const wuerfel = (n, t) => `<svg viewBox="-12 -12 24 24" aria-hidden="true"><rect x="-10.8" y="-9.2" width="21.6" height="21" rx="4.6" fill="${TIERE[t].tinte}"/><rect x="-10.8" y="-11" width="21.6" height="21" rx="4.6" fill="${TIERE[t].blass}" stroke="${TIERE[t].tinte}" stroke-width="1.3"/>${PIPS[n].map(p => `<circle cx="${p[0] * 5.6}" cy="${p[1] * 5.4 - .5}" r="2.15" fill="${TIERE[t].tinte}"/>`).join('')}</svg>`;

  // Besteck auf den Karten: Gabel, Messer, Löffel
  const BESTECK = ['Gabel', 'Messer', 'Löffel'];
  const besteck = k => `<svg viewBox="0 0 24 36" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${[
    '<path d="M7,3v7q0,4.6 5,4.6q5,0 5,-4.6V3M12,3v30"/>',
    '<path d="M10,33V3q7,3 7,16h-7" fill="currentColor" fill-opacity=".25"/>',
    '<ellipse cx="12" cy="9" rx="5.4" ry="6.6" fill="currentColor" fill-opacity=".25"/><path d="M12,16v17"/>'][k]}</g></svg>`;

  root.Figuren = { TIERE, KRAFT, kopf, bild, ZEICHEN, MUSTER, wuerfel, BESTECK, besteck };
})(this);
