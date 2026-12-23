/* Die Kartoffel mit ihren Gesichtern und das, was die Finger der Bande im Spiel zusätzlich können. */
(() => {
  const INK = '#2b1145';
  const l = (d, w = 5, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const auge = (x, y, r, px = 0, py = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + px}" cy="${y + py}" r="${r * .45}" fill="${INK}"/>`;

  // Vier Gesichter von gemütlich bis kurz vor dem Knall, dazu das schlafende.
  const GESICHT = {
    0: auge(44, 66, 9, 1, 2) + auge(72, 66, 9, 1, 2) + `<path d="M34 65a10 10 0 0 1 20 0zM62 65a10 10 0 0 1 20 0z" fill="var(--rand)"/>` + l('M48 86q11 8 21-1'),
    1: auge(43, 64, 10, 1, 0) + auge(73, 64, 10, 1, 0) + l('M51 87h16'),
    2: auge(42, 65, 12, 0, -2) + auge(74, 65, 12, 0, -2) + l('M31 50l15-6M85 50l-15-6') + l('M45 90q5-7 10 0t10 0 8-2') + `<path d="M95 52c6 8 6 14 0 14s-6-6 0-14z" fill="#8fe0ff"/>`,
    3: auge(41, 63, 15) + auge(76, 63, 15) + l('M27 42l17 5M90 42l-17 5', 6) + `<rect x="40" y="83" width="38" height="17" rx="7" fill="#fff" stroke="${INK}" stroke-width="5"/>` + l('M50 85v13M59 85v13M68 85v13', 3.5),
    s: l('M34 67q9 8 18 0M64 67q9 8 18 0') + `<ellipse cx="58" cy="87" rx="6" ry="7" fill="${INK}"/>`,
  };
  const KAESE = `<path d="M22 58C22 34 38 22 60 22s40 14 40 36c0 8-9 9-10 1-1-7-9-7-9 0v0c0 5-6 5-7 0-2-9-26-10-29-2-1 4 0 12-5 12s-4-9-6-12-5-1-5 3c0 5-7 5-7-2z" fill="#ffd84a"/><circle cx="50" cy="35" r="4" fill="#eba100"/><circle cx="72" cy="38" r="5" fill="#eba100"/>`;

  /** Die Kartoffel als SVG, 120 breit. Farbe über --haut und --rand (style.css, je nach Stufe). */
  window.kartoffelBild = (sorte = 'normal') => `<svg viewBox="0 0 120 120" aria-hidden="true">
    <g class="schnur">${l('M62 26C60 14 70 12 72 6', 5, '#fff3d6')}<g class="funke" transform="translate(72 4)"><path d="M0-15l4 9 10-4-5 9 9 6-10 2 2 10-9-6-8 7 1-11-10-2 9-6-6-9 10 3z" fill="#ff8a1f"/><circle r="6" fill="#fff3a0"/></g></g>
    <path class="haut" d="M60 24c26 0 44 14 46 38 2 26-16 48-46 48-28 0-48-16-48-42 0-28 22-44 48-44z"/>
    <path class="rand" d="M84 30c14 7 21 18 22 32 2 26-16 48-46 48-13 0-24-3-32-10 40 6 68-24 56-70z"/>
    <g fill="var(--rand)"><circle cx="26" cy="80" r="3.5"/><circle cx="58" cy="36" r="3"/><circle cx="33" cy="48" r="2.6"/><circle cx="64" cy="104" r="3"/></g>
    ${sorte === 'kaese' ? KAESE : ''}
    ${[0, 1, 2, 3, 's'].map((g) => `<g class="g g${g}">${GESICHT[g]}</g>`).join('')}
    ${sorte === 'still' ? `<path d="M28 42C36 20 62 10 88 20l12 22c-22-12-48-12-72 0z" fill="#8b6cff"/><path d="M88 20c12-2 20 6 22 18l-10 4z" fill="#6a4ae0"/><circle cx="111" cy="42" r="7" fill="#fff"/>` : ''}
    ${sorte === 'gold' ? `<path d="M20 44L14 14l17 13 11-19 10 20 19-10-6 25c-14-3-31-1-45 1z" fill="#ffd84a"/><path d="M20 44l-1-6c15-3 31-4 47-2l-1 7c-14-3-31-1-45 1z" fill="#eba100"/><circle cx="42" cy="27" r="4" fill="#ff5a6e"/>` : ''}
    ${sorte === 'schwindel' ? l('M22 78c0-7 9-7 9-1s-12 7-13-2 14-14 18-4M90 78c0-7 9-7 9-1s-12 7-13-2 14-14 18-4', 3.5, '#ff7dc6') : ''}
    ${sorte === 'schnell' ? l('M4 60h-12M8 80h-18M8 40h-12', 5, '#fff3d6') : ''}
  </svg>`;

  /** Ein Finger der Bande mit Schreckgesicht (.panik) und Brei am Kopf (.brei). */
  const PANIK = auge(31, 50, 14, 0, -5) + auge(69, 50, 14, 0, -5) + l('M18 29l16-6M82 29l-16-6', 6) + `<path d="M32 86c0-12 8-17 18-17s18 5 18 17c-6-5-12 3-18 3s-12-8-18-3z" fill="${INK}"/>`;
  const MATSCH = `<path d="M-6 44C-10 12 18-10 50-8s60 22 56 52c-1 12-12 12-13 2-1-8-9-8-10 0-1 7-2 26-9 26s-5-20-8-27-10-5-12 2-1 14-7 14-4-14-8-18-9 0-10 8-1 22-8 22-6-24-9-31-7-3-8 2-9 6-10 0z" fill="#ffe08a"/><path d="M20 6c10-6 22-8 32-6" fill="none" stroke="#fff6d8" stroke-width="7" stroke-linecap="round"/>`
    + l('M24 56l14 12M38 56L24 68M64 56l14 12M78 56L64 68', 6) + l('M36 92q7-8 14 0t14 0');
  window.fingerBild = (i, o) => window.finger(i, o).replace(/<\/g><\/svg>$/, `<g class="panik">${PANIK}</g><g class="matsch">${MATSCH}</g></g></svg>`);
  window.herz = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C4 15 1 11 1 7a6 6 0 0 1 11-3.400A6 6 0 0 1 23 7c0 4-3 8-11 14z"/></svg>';
})();
