/* Dice Siege, alles Gezeichnete: Farben, Symbole, Burgen und Drachen. */
{
  const INK = '#2b1145', CREAM = '#fff3dc', GOLD = '#ffc93c';
  const TEAM = [
    { name: 'Rot', c: '#e8403c', deep: '#a3202c', on: '#fff' },
    { name: 'Blau', c: '#2f6df6', deep: '#1a41ad', on: '#fff' },
    { name: 'Gelb', c: '#ffc61a', deep: '#c48300', on: INK },
    { name: 'Grün', c: '#1fbf6b', deep: '#0b7a45', on: INK },
    { name: 'Pink', c: '#ff7ac8', deep: '#c93b90', on: INK },
    { name: 'Türkis', c: '#6fe3ea', deep: '#2a9aa6', on: INK },
  ];

  /* Symbole, 24 x 24 */
  const ICON = {
    sword: '<path d="M21.5 2.500l-.6 4.700L10.8 17.300l-4.1-4.100L16.8 3.100z" fill="#8ea2ba"/><path d="M21.5 2.500L8.7 15.200l2.1 2.100L20.9 7.200z" fill="#5f7690"/><path d="M4.4 11.600l8 8-1.8 1.8-8-8z" fill="#c9472f"/><path d="M5.9 16.300l1.8 1.8-3.5 3.500a1.3 1.3 0 0 1-1.8-1.800z" fill="#7a3b1c"/>',
    shield: '<path d="M12 2l8.5 2.800v6.500c0 5.3-3.6 8.9-8.5 10.9-4.9-2-8.5-5.6-8.5-10.900V4.800z" fill="#2f7fd6"/><path d="M12 2v20.200c4.9-2 8.5-5.6 8.5-10.900V4.800z" fill="#1d5cab"/><path d="M12 6.200v11.600M7 10.600h10" stroke="#fff3dc" stroke-width="2.2" stroke-linecap="round"/>',
    coin: '<circle cx="12" cy="13" r="9.6" fill="#c98500"/><circle cx="12" cy="11.6" r="9.6" fill="#ffc93c"/><circle cx="12" cy="11.6" r="6.6" fill="none" stroke="#c98500" stroke-width="1.6"/><path d="M8.6 14.200V9.400l2 1.800L12 8.600l1.4 2.6 2-1.800v4.800z" fill="#c98500"/>',
    skull: '<path d="M12 2.400c-5.3 0-9 3.6-9 8.4 0 3 1.5 5.1 3.7 6.300v2.500c0 1 .8 1.8 1.8 1.800h7c1 0 1.8-.8 1.8-1.800v-2.500c2.2-1.2 3.7-3.3 3.7-6.3 0-4.8-3.7-8.4-9-8.400z" fill="#fff3dc"/><circle cx="8.4" cy="11.2" r="2.5" fill="#2b1145"/><circle cx="15.6" cy="11.2" r="2.5" fill="#2b1145"/><path d="M12 13.600l1.3 2.400h-2.600zM10 18.600v2.800M14 18.600v2.8" fill="#2b1145" stroke="#2b1145" stroke-width="1.2"/>',
    heart: '<path d="M12 21C5.5 16.6 2.4 12.9 2.4 8.9 2.4 5.9 4.7 3.8 7.3 3.800c1.9 0 3.7 1 4.7 2.9 1-1.9 2.8-2.9 4.7-2.9 2.6 0 4.9 2.1 4.9 5.1 0 4-3.1 7.7-9.6 12.100z" fill="#e8403c"/><path d="M7.2 6.600c-1.2.2-2 1.2-2 2.5" stroke="#ffb3a8" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    die: '<rect x="3" y="4.2" width="18" height="18" rx="4" fill="#b8a27c"/><rect x="3" y="2" width="18" height="18" rx="4" fill="#fff3dc"/><g fill="#2b1145"><circle cx="8" cy="7" r="1.9"/><circle cx="16" cy="7" r="1.9"/><circle cx="12" cy="11" r="1.9"/><circle cx="8" cy="15" r="1.9"/><circle cx="16" cy="15" r="1.9"/></g>',
    hammer: '<path d="M10.5 9.500l3 3L6 20.400a2.1 2.1 0 0 1-3-3z" fill="#9a5a2a"/><path d="M9 4.800c2.4-2.2 5.3-2.6 7.3-1.700l-1.4 2 6 6-3.6 3.6-6-6-1.4 1.100z" fill="#5f7690"/>',
    wall: '<g fill="#d9774a"><path d="M2.5 5h8v4.200h-8zM12 5h9.500v4.200H12zM2.5 15.200h8v4.300h-8zM12 15.200h9.500v4.300H12z"/><path d="M2.5 10.400h4.200v3.700H2.500zM8.2 10.400h7.600v3.700H8.200zM17.3 10.400h4.200v3.700h-4.200z" fill="#b8552f"/></g>',
    arrows: '<g stroke="#9a5a2a" stroke-width="1.9" stroke-linecap="round"><path d="M4 9L15.5 3.500M4 15.500l13-6.200M7 21l11.5-5.5"/></g><g fill="#5f7690"><path d="M14 1.600l6.3-.2-4 4.900zM15.5 7.400l6.3-.2-4 4.900zM16.8 13.600l5.7-.2-3.6 4.500z"/></g>',
    ballista: '<path d="M3.5 4.500c7-.5 15.5 7.5 16 16" fill="none" stroke="#9a5a2a" stroke-width="3" stroke-linecap="round"/><path d="M3.5 4.500l4.5 11.5 11.5 4.5" fill="none" stroke="#2b1145" stroke-width="1.1"/><path d="M5 19L17.5 6.5" stroke="#7a3b1c" stroke-width="2.2" stroke-linecap="round"/><path d="M15 4.400L21.6 2.400l-2 6.600z" fill="#5f7690"/>',
    bomb: '<circle cx="10.5" cy="14" r="8" fill="#3d2a5c"/><path d="M14.5 6.600l2.6 2.6 1.4-1.4-2.6-2.600z" fill="#3d2a5c"/><path d="M17.4 6.500c1.4-2 2.7-1.3 3.1-2.9" fill="none" stroke="#9a5a2a" stroke-width="1.7" stroke-linecap="round"/><path d="M20.6.6l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" fill="#ff8a2b"/><path d="M6 12c.4-1.7 1.5-2.8 3.2-3.2" stroke="#8f78b8" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    wheel: '<circle cx="12" cy="12" r="10" fill="#c98500"/><g stroke="#fff3dc" stroke-width=".9"><path d="M12 12V3.500a8.5 8.5 0 0 1 7.4 4.300z" fill="#e8403c"/><path d="M12 12l7.4-4.200a8.5 8.5 0 0 1 0 8.500z" fill="#ffc93c"/><path d="M12 12l7.4 4.200a8.5 8.5 0 0 1-7.4 4.300z" fill="#1fbf6b"/><path d="M12 12v8.500a8.5 8.5 0 0 1-7.4-4.300z" fill="#2f6df6"/><path d="M12 12l-7.4 4.200a8.5 8.5 0 0 1 0-8.500z" fill="#ff7ac8"/><path d="M12 12L4.6 7.800A8.5 8.5 0 0 1 12 3.500z" fill="#9a5cf0"/></g><circle cx="12" cy="12" r="2.2" fill="#fff3dc"/>',
    fire: '<path d="M12.5 1.500c.8 4.2 6.7 6.2 6.7 12.3 0 4.9-3.3 8.4-7.3 8.400S4.8 19 4.8 14.700c0-2.9 1.5-5 3.1-6.4.2 1.5.8 2.4 1.7 2.9-.3-3.9.6-7.4 2.9-9.700z" fill="#ff6a2b"/><path d="M12.3 11.600c.3 2.2 3 3.2 3 6 0 2.3-1.5 3.9-3.4 3.900s-3.3-1.5-3.3-3.500c0-2.4 2.4-3.5 3.7-6.400z" fill="#ffc93c"/>',
    wind: '<g fill="none" stroke="#a7b7cc" stroke-width="2.6" stroke-linecap="round"><path d="M2.5 9h11.800a3 3 0 1 0-2.8-4M2.5 13.500h16a3 3 0 1 1-2.8 4.200M2.5 18h7.500a2.2 2.2 0 1 1-2 3"/></g>',
    bolt: '<path d="M13.8 1.500L4.5 13.700h5.700L8.6 22.5 19.5 9.600h-6.300z" fill="#ffc93c" stroke="#c98500" stroke-width="1.2" stroke-linejoin="round"/>',
    meteor: '<path d="M22 2L9.5 7.500l3 .6L3 13l4.5.3-1.5 3L13 13z" fill="#ff8a2b"/><circle cx="8.5" cy="15.5" r="6" fill="#7a4a3a"/><circle cx="6.8" cy="14.2" r="1.5" fill="#54301f"/><circle cx="10.3" cy="17.3" r="1.2" fill="#54301f"/>',
    mask: '<path d="M1.5 8.500C6 5.8 8.8 8 12 8s6-2.2 10.5.5c.2 5.6-2.5 8.3-5.6 8.3-2.7 0-3.3-2.3-4.9-2.300s-2.2 2.3-4.9 2.300c-3.1 0-5.8-2.7-5.6-8.300z" fill="#b58cff"/><ellipse cx="7.2" cy="11.5" rx="2.2" ry="1.5" fill="#2b1145"/><ellipse cx="16.8" cy="11.5" rx="2.2" ry="1.5" fill="#2b1145"/>',
    quake: '<path d="M1.5 8h9l-2 4 4 3-2 6.500H1.500z" fill="#9a5a2a"/><path d="M13.5 8h9v13.500h-9l2-6-4-3.500z" fill="#7a3b1c"/><path d="M4 5.500l1.5-3M12 5V1.500M20 5.500l-1.5-3" stroke="#ff8a2b" stroke-width="2" stroke-linecap="round"/>',
    coins: '<g stroke="#c98500" stroke-width="1.3" fill="#ffc93c"><ellipse cx="8" cy="19" rx="6" ry="2.6"/><ellipse cx="8" cy="15.6" rx="6" ry="2.6"/><ellipse cx="8" cy="12.2" rx="6" ry="2.6"/><ellipse cx="16.5" cy="19" rx="5.5" ry="2.5"/><ellipse cx="16.5" cy="15.6" rx="5.5" ry="2.5"/><circle cx="16" cy="6.2" r="4.7"/></g>',
    purse: '<path d="M8.5 7.500h7c3 2.6 5 6 5 9.2 0 3.3-2.6 4.8-8.5 4.800s-8.5-1.5-8.5-4.800c0-3.2 2-6.6 5-9.200z" fill="#9a5a2a"/><path d="M7.5 7.300h9M8.2 2.500l1.7 3.500h4.200l1.7-3.5-2.2 1L12 2.200l-1.6 1.300z" fill="#7a3b1c" stroke="#7a3b1c" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.3 12l5.4 5.400M14.7 12l-5.4 5.4" stroke="#ffb3a8" stroke-width="2.2" stroke-linecap="round"/>',
    moon: '<path d="M15.5 2.200A10 10 0 1 0 21.8 16 8.3 8.3 0 0 1 15.5 2.200z" fill="#ffe39a"/>',
    clover: '<g fill="#1fbf6b"><circle cx="8" cy="7.5" r="4.3"/><circle cx="16" cy="7.5" r="4.3"/><circle cx="8" cy="14.5" r="4.3"/><circle cx="16" cy="14.5" r="4.3"/></g><path d="M12 11c.3 5 1.8 8.5 5 11" stroke="#0b7a45" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    glass: '<path d="M5 2.500h14M5 21.500h14" stroke="#7a3b1c" stroke-width="2.6" stroke-linecap="round"/><path d="M6.5 3.500h11c0 4.5-4 6-4 8.500s4 4 4 8.500h-11c0-4.5 4-6 4-8.500s-4-4-4-8.500z" fill="#cfe3f0"/><path d="M8 6.500h8c-1 2-2.7 3-4 4.5-1.3-1.5-3-2.5-4-4.500zM12 15.500c1.7 1.3 3.7 2.5 4.5 4.500h-9c.8-2 2.8-3.2 4.5-4.500z" fill="#ff8a2b"/>',
    aim: '<circle cx="12" cy="12" r="8" fill="#fff" fill-opacity=".9" stroke="#e8403c" stroke-width="3"/><circle cx="12" cy="12" r="2.8" fill="#e8403c"/><path d="M12 .8v5M12 18.200v5M.8 12h5M18.2 12h5" stroke="#e8403c" stroke-width="2.4" stroke-linecap="round"/>',
    claw: '<g fill="none" stroke="#e8403c" stroke-width="3" stroke-linecap="round"><path d="M6 3c-1 6-1 12 1.5 18M12 2c-1 7-.8 13 1 20M18.5 3c-.6 6-.6 12-.3 17"/></g>',
    scales: '<g fill="#7f8fa8" stroke="#4e5c75" stroke-width="1.2"><path d="M2.5 4h6.300v4.500a3.150 3.150 0 0 1-6.3 0zM8.850 4h6.300v4.500a3.150 3.150 0 0 1-6.3 0zM15.2 4h6.300v4.500a3.150 3.150 0 0 1-6.3 0z"/><path d="M5.7 11.500H12V16a3.150 3.150 0 0 1-6.3 0zM12 11.500h6.300V16A3.150 3.150 0 0 1 12 16z"/></g>',
    nap: '<g fill="none" stroke="#8f78b8" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h8l-8 9.500h8M14 3h6.500L14 10.500h6.5"/></g>',
    menu: '<path d="M4 6.500h16M4 12h16M4 17.500h16" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  };
  const icon = (id, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg>`;

  /* ---------- Burgen: jede Farbe hat ihre eigene Bauart ---------- */
  const merlons = (x, y, w, c) => `<path d="M${x} ${y + 9}v-9h${w * 0.24}v4h${w * 0.14}v-4h${w * 0.24}v4h${w * 0.14}v-4h${w * 0.24}v9z" fill="${c}"/>`;
  const ROOF = [
    (x, w, t) => merlons(x - 2, 20, w + 4, t.c) + `<path d="M${x - 2} 28h${w + 4}v4h-${w + 4}z" fill="${t.deep}"/>`,
    (x, w, t) => `<path d="M${x - 4} 32L${x + w / 2} 3l${w / 2 + 4} 29z" fill="${t.deep}"/><path d="M${x + w / 2} 3l${w / 2 + 4} 29h-${w / 2}z" fill="${INK}" fill-opacity=".25"/>`,
    (x, w, t) => `<path d="M${x - 3} 32c-3-13 7-15 ${w / 2 + 3}-26 ${w / 2 - 4} 11 ${w / 2 + 6} 13 ${w / 2 + 3} 26z" fill="${t.deep}"/><circle cx="${x + w / 2}" cy="5" r="2.6" fill="${GOLD}"/>`,
    (x, w, t) => `<path d="M${x - 5} 33c8-3 12-13 ${w / 2 + 5}-27 ${w / 2 - 7} 14 ${w / 2 - 3} 24 ${w / 2 + 5} 27z" fill="${CREAM}"/><path d="M${x + 3} 32c4-6 7-14 ${w / 2 - 3}-26 1 12 4 20 ${w / 2 - 3} 26z" fill="${t.deep}"/>`,
    (x, w, t) => `<path d="M${x - 3} 32v-6h5v-6h5v-6h${w - 14}v6h5v6h5v6z" fill="${t.deep}"/>`,
    (x, w, t) => `<path d="M${x - 5} 32c0-10 8-17 ${w / 2 + 5}-17s${w / 2 + 5} 7 ${w / 2 + 5} 17z" fill="${t.deep}"/><path d="M${x + w / 2} 16V6l9 3.5-9 3.5" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`,
  ];
  /** state: 0 heil, 1 angeknackst, 2 fast hin, 3 Ruine. mood: '' oder 'angry'. */
  function castleG(i, state = 0, mood = '') {
    const t = TEAM[i];
    if (state === 3) return `<ellipse cx="50" cy="84" rx="44" ry="7" fill="${INK}" fill-opacity=".35"/><path d="M8 84l7-16 10-3 5-9 12 6 9-6 8 9 11-3 6 10 9 2 7 10z" fill="${t.deep}"/><path d="M15 84l6-10 11 2 6-8 13 7 10-3 7 8 12 4z" fill="${t.c}"/><path d="M50 66V26" stroke="#7a3b1c" stroke-width="3.5" stroke-linecap="round"/><path d="M51 27c9-4 13 4 24 0v17c-11 4-15-4-24 0z" fill="#fff"/><path d="M34 76l4 4m0-4l-4 4M52 78l4 4m0-4l-4 4" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    const bricks = `<path d="M12 46h8M20 58h7M11 68h7M82 44h8M76 55h7M84 66h7M38 47.500h9M58 50h9" stroke="${t.deep}" stroke-width="2.4" stroke-linecap="round"/>`;
    const eyes = state === 2
      ? `<circle cx="40" cy="57" r="4.6" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="60" cy="57" r="4.6" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="40" cy="58.5" r="1.9" fill="${INK}"/><circle cx="60" cy="58.5" r="1.9" fill="${INK}"/><path d="M33 51.500l8-3M67 51.500l-8-3" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
      : `<circle cx="40" cy="57" r="3.2" fill="${INK}"/><circle cx="60" cy="57" r="3.2" fill="${INK}"/>${mood === 'angry' || state === 1 ? `<path d="M34 49.500l9 3.500M66 49.500l-9 3.5" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>` : `<path d="M35 51q4-3 8-1M57 50q4-2 8 1" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`}`;
    const crack = state ? `<path d="M24 34l-5 8 6 5-5 9 4 5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M68 82l3-7-5-4 4-6" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` : '';
    const right = state === 2
      ? `<path d="M71 86V54l5-6 4 5 5-9 4 8 4-3v37z" fill="${t.c}"/><path d="M71 54l5-6 4 5 5-9 4 8 4-3" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><g class="smoke" fill="#e8dff2"><circle cx="81" cy="38" r="6" fill-opacity=".85"/><circle cx="87" cy="27" r="5" fill-opacity=".6"/><circle cx="82" cy="17" r="4" fill-opacity=".4"/></g>`
      : `<path d="M71 31h22v55H71z" fill="${t.c}"/>${ROOF[i](71, 22, t)}<path d="M78 40h7v-3a3.5 3.5 0 0 0-7 0z" fill="${INK}"/>`;
    return `<ellipse cx="50" cy="86" rx="48" ry="5" fill="${INK}" fill-opacity=".3"/>${right}<path d="M7 31h22v55H7z" fill="${t.c}"/>${ROOF[i](7, 22, t)}<path d="M14.5 40h7v-3a3.5 3.5 0 0 0-7 0z" fill="${INK}"/>
      <path d="M25 44h50v42H25z" fill="${t.c}"/><path d="M25 82h50v4H25z" fill="${t.deep}"/>${merlons(24, 36, 52, t.c)}<path d="M25 43.500h50" stroke="${t.deep}" stroke-width="2"/>${bricks}
      <path class="mouth" d="M39 86V76a11 11 0 0 1 22 0v10z" fill="${INK}"/><path d="M43 86v-3a7 5 0 0 1 14 0v3z" fill="#e2476f"/><path d="M44 68v5M50 66v6M56 68v5" stroke="${CREAM}" stroke-width="2.6" stroke-linecap="round"/>${eyes}${crack}`;
  }
  const castle = (i, state, mood) => `<svg class="castle" viewBox="0 0 100 92" preserveAspectRatio="xMidYMax" aria-hidden="true">${castleG(i, state, mood)}</svg>`;
  const stateOf = (p) => (p.out ? 3 : p.hp <= p.max / 3 ? 2 : p.hp <= p.max * 2 / 3 ? 1 : 0);

  /* ---------- Drachen ---------- */
  const SKIN = [['#7ed957', '#3f9a2e', '#e9ffc9'], ['#ff9d3c', '#c75a12', '#ffe9b8'], ['#b98cff', '#6d3fc4', '#f0e2ff'], ['#f0483e', '#9c1f2b', '#ffd9b0'], ['#544766', '#241b33', '#cdb9e6']];
  function dragon(level, sad) {
    const [c, d, b] = SKIN[level], horn = (x, y, s, r) => `<path d="M0 0C-3-9 2-17 9-20 6-13 9-7 9 1z" transform="translate(${x} ${y}) rotate(${r}) scale(${s} ${Math.abs(s)})" fill="${CREAM}" stroke="${INK}" stroke-width="1.5"/>`;
    const wing = '<path d="M46 52C34 26 20 16 2 14c5 6 5 11 3 17 6 0 9 3 10 9 6-1 9 1 11 7 6-2 10 0 14 8z"/>';
    return `<svg class="dragon" viewBox="0 0 140 100" aria-hidden="true"><g fill="${d}">${wing}<g transform="translate(140 0) scale(-1 1)">${wing}</g></g>
      ${horn(49, 27, 1, -28)}${horn(91, 27, -1, 28)}${level > 1 ? horn(60, 19, 0.8, -10) + horn(80, 19, -0.8, 10) : ''}
      <path d="M70 14c20 0 32 14 32 32 0 9-3 14-3 22 0 14-12 24-29 24s-29-10-29-24c0-8-3-13-3-22 0-18 12-32 32-32z" fill="${c}"/><path d="M70 58c16 0 25 7 25 17S84 92 70 92s-25-7-25-17 9-17 25-17z" fill="${b}"/>
      ${level > 3 ? `<path d="M58 14l3-11 5 7 4-9 4 9 5-7 3 11z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>` : level > 0 ? `<path d="M64 17l6-10 6 10z" fill="${d}"/>` : ''}
      <path d="M48 40q9-7 17 2-6 9-17-2zM92 40q-9-7-17 2 6 9 17-2z" fill="${sad ? '#fff' : GOLD}" stroke="${INK}" stroke-width="2"/><path d="M57 37.500v6.500M83 37.500v6.5" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="${sad ? 'M46 36l16-6M94 36l-16-6' : 'M46 30l18 7M94 30l-18 7'}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="61" cy="66" rx="3.2" ry="2.3" fill="${INK}"/><ellipse cx="79" cy="66" rx="3.2" ry="2.3" fill="${INK}"/><path d="M50 76q20 ${sad ? -6 : 12} 40 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M57 ${sad ? 73.5 : 79.5}l3 7 3-6zM83 ${sad ? 73.5 : 79.5}l-3 7-3-6z" fill="#fff" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  }
  window.Art = { INK, CREAM, GOLD, TEAM, icon, ICON, castle, castleG, stateOf, dragon };
}
