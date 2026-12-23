/* Stakeout, alles Gezeichnete: Spielerfarben, Chipgesichter und kleine Symbole. */
{
  const INK = '#2b1145', CREAM = '#fff3dc';
  const TEAM = [
    { name: 'Rot', c: '#e8403c', deep: '#a3202c', on: '#fff' },
    { name: 'Blau', c: '#2f6df6', deep: '#1a41ad', on: '#fff' },
    { name: 'Gelb', c: '#ffc61a', deep: '#c48300', on: INK },
    { name: 'Grün', c: '#1fbf6b', deep: '#0b7a45', on: INK },
    { name: 'Pink', c: '#ff7ac8', deep: '#c93b90', on: INK },
    { name: 'Türkis', c: '#6fe3ea', deep: '#2a9aa6', on: INK },
  ];
  const line = `fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  /* Jede Farbe hat ihren eigenen Charakter: Draufgänger, Schlawiner, Träumer, Geizhals, Diva, Angeber. */
  const LOOK = [
    `<circle cx="-5" cy="-2" r="2.3" fill="${INK}"/><circle cx="5" cy="-2" r="2.3" fill="${INK}"/><path d="M-9-7l6 2.4M9-7l-6 2.4" ${line}/>`,
    `<path d="M-8.4-3.4h6.4a3.2 3.2 0 0 1-6.4 0zM2-3.4h6.4a3.2 3.2 0 0 1-6.4 0z" fill="${INK}"/><path d="M-9-4h7M2-4h7M3-8.4l5-1" ${line}/>`,
    `<circle cx="-5" cy="-2.4" r="4" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="5" cy="-2.4" r="4" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="-4.4" cy="-3" r="1.7" fill="${INK}"/><circle cx="4.4" cy="-3" r="1.7" fill="${INK}"/>`,
    `<circle cx="-5" cy="-2.4" r="2.2" fill="${INK}"/><circle cx="5" cy="-2.4" r="4.4" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="5" cy="-2.4" r="2" fill="${INK}"/><path d="M9.4-1.4v7M-8.4-7.4l5.4.8" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
    `<path d="M-8.6-3q3.4 4 6.8 0M1.8-3q3.4 4 6.8 0" ${line}/><path d="M-8.6-3l-2-1.8M-7-1.2l-1.6 2M8.6-3l2-1.8M7-1.2l1.6 2" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`,
    `<path d="M-10.4-6h20.8v1.4q0 5-4.8 5-4.2 0-4.8-4.2h-1.6q-.6 4.2-4.8 4.2-4.8 0-4.8-5z" fill="${INK}"/><path d="M-8.2-4.2l2.6 2.6M2.8-4.2l2.6 2.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>`,
  ];
  const MOUTH = {
    calm: ['M-6 5q7 6 13-1.6', 'M-5 6q5 1 9-3', 'M-3 6.4q3 2 6 0', 'M-6 7q3-3.4 6-.6q3-2.8 6 .6', 'M-2.6 5.6q2.6-2 5.2 0q-2.6 3.4-5.2 0z', 'M-4 6.6q4.6 1.4 8-2.8'],
    happy: Array(6).fill('M-7 3.6q7 10 14 0z'),
    sad: Array(6).fill('M-6 8.4q6-6 12 0'),
  };
  /** Das Gesicht eines Spielers als Chip, Radius 20 um den Nullpunkt. */
  function faceG(i, mood = 'calm') {
    const t = TEAM[i];
    return `<circle r="20" cy="1.6" fill="${t.deep}"/><circle r="20" fill="${t.c}"/><circle r="16.6" fill="none" stroke="${CREAM}" stroke-width="6.6" stroke-dasharray="8.69 8.69"/><circle r="13.2" fill="${CREAM}"/>${LOOK[i]}<path d="${MOUTH[mood][i]}" ${line} ${mood === 'happy' ? `style="fill:${INK}"` : ''}/>`;
  }
  const face = (i, mood) => `<svg class="face" viewBox="-21 -21 42 43.6" aria-hidden="true">${faceG(i, mood)}</svg>`;

  /* Symbole der Trickkarten, 24 x 24 */
  const ICON = {
    load: '<circle cx="12" cy="12" r="8.6"/><path d="M12 12V3.4M12 12l7.4 4.4M12 12l-7.4 4.4"/><circle cx="15.6" cy="8.4" r="1.7" fill="currentColor"/>',
    again: '<path d="M19.6 12a7.6 7.6 0 1 1-2.4-5.6"/><path d="M18.6 2.6v4.6H14"/>',
    bribe: '<rect x="3" y="7" width="18" height="11" rx="1.6"/><circle cx="12" cy="12.5" r="2.6"/><path d="M6 10v.1M18 15v.1"/>',
    ball: '<path d="M4 3h9v6"/><circle cx="13" cy="15" r="5.6" fill="currentColor"/>',
    vein: '<path d="M4 20L15 9"/><path d="M8.6 5.4C13 3 18 6 19.6 11 16 8.6 12 7.6 8.6 5.4z" fill="currentColor"/>',
    alarm: '<path d="M6 17V11a6 6 0 0 1 12 0v6zM3.6 20h16.8M12 2v1.4M3 6l1.4 1M21 6l-1.4 1"/>',
    shift: '<circle cx="12" cy="12.6" r="8.4"/><path d="M12 7.6v5l3.4 2.4"/>',
    thief: '<path d="M2.6 9.4c4-1.6 6 .6 9.4.6s5.4-2.2 9.4-.6c0 5-2.4 7-5 7-2.4 0-3-2-4.4-2s-2 2-4.4 2c-2.6 0-5-2-5-7z"/><circle cx="7.6" cy="12" r="1.3" fill="currentColor"/><circle cx="16.4" cy="12" r="1.3" fill="currentColor"/>',
    chip: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.4"/><path d="M12 3v4.4M12 16.6V21M3 12h4.4M16.6 12H21"/>',
    crate: '<rect x="4" y="5" width="16" height="15" rx="1.6"/><path d="M4 9.4h16M8.6 5v4.4M15.4 5v4.4"/><path d="M10 13.4a2 2 0 1 1 2.6 2v.8M12.4 18v.1"/>',
    shield: '<path d="M12 3l7.6 2.6V12c0 4.6-3.2 7.4-7.6 9-4.4-1.6-7.6-4.4-7.6-9V5.6z"/>',
    vault: '<rect x="3.4" y="3.4" width="17.2" height="16" rx="2"/><circle cx="12" cy="11.4" r="4"/><path d="M12 7.4v8M8 11.4h8M6.4 19.4V21M17.6 19.4V21"/>',
    link: '<path d="M9.6 14.4l-3 3a3.4 3.4 0 0 1-4.8-4.8l3-3M14.4 9.6l3-3a3.4 3.4 0 0 1 4.8 4.8l-3 3M8 5.4L7 3M16 18.6l1 2.4"/>',
    star: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1L6.4 20l1.2-6.2L3 9.5l6.3-.8z" fill="currentColor"/>',
  };
  const icon = (id) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg>`;
  window.Faces = { INK, CREAM, TEAM, faceG, face, icon, ICON };
}
