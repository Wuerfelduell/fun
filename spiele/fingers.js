/* Die Bande: vier Finger mit aufgemalten Gesichtern. Zeichenfläche 100 breit, das Gesicht sitzt oben,
   darunter ist Platz für die Ringe. */
(() => {
  const INK = '#2b1145';
  const COLORS = ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a'];
  const SHADE = ['#c92636', '#1a4fd0', '#eba100', '#0b9456'];
  const line = (d, w = 5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
  const eye = (x, y, r = 10) => `<g class="lid"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>${dot(x + 1, y + 1, r * .52)}</g>`;
  const shut = (x, y, r = 8) => line(`M${x - r} ${y}q${r} ${r * .9} ${r * 2} 0`, 4.5);

  // Haare, offene Augen, geschlossene Augen, wacher Mund, schlafender Mund
  const FACES = [
    { hair: '',
      open: eye(33, 52, 9) + eye(67, 52, 9) + line('M20 36l20 8M80 36l-20 8', 7), shut: shut(33, 50) + shut(67, 50) + line('M22 38h16M78 38H62', 7),
      mouth: `<path d="M50 76c-7-9-22-7-28 5 9 5 21 4 28-1 7 5 19 6 28 1-6-12-21-14-28-5z" fill="${INK}"/>` },
    { hair: '',
      open: `<circle cx="31" cy="50" r="16" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="69" cy="50" r="16" fill="#fff" stroke="${INK}" stroke-width="5"/>${line('M47 48q3-3 6 0')}<g class="lid">${dot(33, 51, 5.5)}${dot(67, 51, 5.5)}</g>`,
      shut: `<circle cx="31" cy="50" r="16" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="69" cy="50" r="16" fill="#fff" stroke="${INK}" stroke-width="5"/>${line('M47 48q3-3 6 0')}${shut(31, 50, 7)}${shut(69, 50, 7)}`,
      mouth: line('M38 82q12 9 24-1'), sleep: line('M44 84h12') },
    { hair: line('M50 6C48-8 34-12 33-3s13 8 16-5M50 5c2-12 17-16 19-6', 5),
      open: eye(32, 48, 11) + eye(68, 48, 11), shut: shut(32, 48) + shut(68, 48),
      mouth: `<path d="M27 68h46c0 17-10 25-23 25S27 85 27 68z" fill="${INK}"/><path d="M37 86c3-6 23-6 26 0-4 5-8 7-13 7s-9-2-13-7z" fill="#ff7d8c"/>`, sleep: `<ellipse cx="50" cy="76" rx="6" ry="7" fill="${INK}"/>` },
    { hair: line('M30 9l-3-14M43 4l-1-15M57 4l2-15M70 9l4-13', 5),
      open: eye(30, 50, 8) + eye(66, 47, 14), shut: shut(31, 50) + shut(67, 49),
      mouth: line('M28 76q22 14 44-3') + '<rect x="48" y="80" width="11" height="12" rx="2.5" fill="#fff"/>' },
  ];

  const ring = (y, h, cls, label = '') => `<g class="ring ${cls}"><rect x="-1" y="${y}" width="102" height="${h}" rx="7" fill="#ffd84a"/><path d="M-1 ${y + h * .62}h102v${h * .38 - 7}a7 7 0 0 1-7 7H6a7 7 0 0 1-7-7z" fill="#c98500"/>${label ? `<text x="50" y="${y + h * .72}" text-anchor="middle" font-family="Bagel Fat One" font-size="26" fill="${INK}">${label}</text>` : ''}</g>`;

  const HATS = ['#ffd84a', '#ffffff', '#ff7a1f', '#ffd84a'], BRIM = ['#d9a400', '#c4bbdd', '#c9500a', '#d9a400'];
  const helmet = (i) => `<path d="M7 30C7-2 26-19 50-19S93-2 93 30z" fill="${HATS[i]}"/><path d="M62-17C82-12 93 6 93 30H77C77 8 72-8 62-17z" fill="${BRIM[i]}"/><rect x="42" y="-24" width="16" height="50" rx="8" fill="${BRIM[i]}"/><rect x="-3" y="23" width="106" height="12" rx="6" fill="${HATS[i]}"/><path d="M4 30h92a6 6 0 0 1-3 5H7a6 6 0 0 1-3-5z" fill="${BRIM[i]}"/>`;

  /** Ein Finger als SVG. hat: mit Bauhelm. rings: Zahl der Siege, fresh: der letzte Ring fällt gerade darauf. */
  window.finger = (i, { rings = 0, fresh = false, hat = false } = {}) => {
    const f = FACES[i];
    let gold = '';
    if (rings > 3) gold = ring(122, 32, fresh ? 'new' : '', rings);
    else for (let k = 0; k < rings; k++) gold += ring(146 - k * 20, 15, fresh && k === rings - 1 ? 'new' : '');
    return `<svg viewBox="0 0 100 240" aria-hidden="true"><g class="sway">
      <rect x="4" y="4" width="92" height="700" rx="46" fill="${COLORS[i]}"/>
      <path d="M96 50v654H78V60C78 34 66 14 48 4h2a46 46 0 0 1 46 46z" fill="${SHADE[i]}"/>
      ${hat ? helmet(i) : f.hair}<g class="awake">${f.open}${f.mouth}</g><g class="asleep">${f.shut}${f.sleep || f.mouth}</g>
      ${rings ? '' : `<path d="M30 122q18 7 38 0M34 132q14 5 29 0" fill="none" stroke="${SHADE[i]}" stroke-width="5" stroke-linecap="round"/>`}${gold}
    </g></svg>`;
  };
  window.FINGER_COLORS = COLORS;
})();
