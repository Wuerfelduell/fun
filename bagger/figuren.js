/* Kleine Bilder als SVG: Maulwürfe, Funde, Zeichen. Für Knöpfe direkt, für die Leinwand als fertige Bilder. */
(function () {
  'use strict';
  const C = Bande.colors, T = '#2a1a2e', S = '#fff6ec';
  const mix = (a, b, t) => { const p = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  /* Jeder Maulwurf hat etwas Eigenes, damit man ihn auch ohne Farbe erkennt. */
  const KOPF = [
    c => `<path d="M20 44q0-28 30-28t30 28z" fill="${c}"/><path d="M12 42h76v8H12z" rx="4" fill="${mix(c, T, 0.25)}"/><path d="M44 14h12v28H44z" fill="${mix(c, '#ffffff', 0.35)}"/>`,
    c => `<path d="M22 42q2-26 28-26t28 26z" fill="${c}"/><path d="M20 38h72q2 9-10 9H20z" fill="${mix(c, T, 0.3)}"/>`,
    c => `<path d="M20 44q0-28 30-28t30 28z" fill="${c}"/><path d="M14 42h72v7H14z" fill="${mix(c, T, 0.25)}"/><circle cx="50" cy="29" r="10" fill="${T}"/><circle cx="50" cy="29" r="7" fill="#fff"/>`,
    c => `<path d="M20 46q0-30 30-30t30 30z" fill="${c}"/><path d="M18 36h64v13H18z" fill="${mix(c, '#ffffff', 0.4)}"/><circle cx="50" cy="13" r="9" fill="#fff"/>`,
    c => `<path d="M50 24L24 8v32zM50 24l26-16v32z" fill="${c}"/><circle cx="50" cy="24" r="8" fill="${mix(c, T, 0.3)}"/>`,
    c => `<path d="M8 40q10-6 18-8 4-20 24-20t24 20q8 2 18 8-20 9-42 9T8 40z" fill="${c}"/><path d="M26 32q24 8 48 0v7q-24 7-48 0z" fill="${mix(c, T, 0.35)}"/>`,
  ];
  const GESICHT = i => `<path d="M16 96V58q0-34 34-34t34 34v38z" fill="#4a3550"/><path d="M27 100V78q0-16 23-16t23 16v22z" fill="#6b4f70"/>` +
    [`<circle cx="36" cy="58" r="4.500" fill="#fff"/><circle cx="64" cy="58" r="4.500" fill="#fff"/>`, `<g fill="#fff" stroke="${T}" stroke-width="4"><circle cx="35" cy="58" r="11"/><circle cx="65" cy="58" r="11"/></g><circle cx="37" cy="59" r="4" fill="${T}"/><circle cx="63" cy="59" r="4" fill="${T}"/>`, `<path d="M29 60q7-8 14 0M57 60q7-8 14 0" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>`, `<circle cx="36" cy="58" r="4.500" fill="#fff"/><circle cx="64" cy="58" r="4.500" fill="#fff"/><path d="M27 48l15 4M73 48l-15 4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, `<circle cx="36" cy="58" r="5" fill="#fff"/><circle cx="64" cy="58" r="5" fill="#fff"/><path d="M28 54l-6-4M72 54l6-4" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`, `<circle cx="36" cy="58" r="4.500" fill="#fff"/><path d="M57 58h14" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>`][i] +
    `<ellipse cx="50" cy="72" rx="11" ry="8.500" fill="#ff9db0"/><ellipse cx="47" cy="69" rx="4" ry="2.500" fill="#ffd3da"/>` + (i === 5 ? `<path d="M50 80q-8-3-18 4 10 6 18 0 8 6 18 0-10-7-18-4z" fill="${T}"/>` : `<path d="M45 84h10v7H45z" fill="#fff"/>`);
  const maul = i => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 0 92 100">${GESICHT(i)}<g stroke="${T}" stroke-width="8" stroke-linejoin="round">${KOPF[i](C[i])}</g>${KOPF[i](C[i])}</svg>`;
  const s = (b, t) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${b}">${t}</svg>`;
  const FUND = {
    topf: s(100, `<path d="M36 14h28v12q22 12 22 36 0 26-24 32H38Q14 88 14 62q0-24 22-36z" fill="#d9713f"/><path d="M30 10h40v10H30z" fill="#b4532a"/><path d="M15 56h70v12H15z" fill="${T}"/><path d="M20 62l8-4 8 8 8-8 8 8 8-8 8 8 8-8 6 6" stroke="#ffd9b0" stroke-width="3.500" fill="none"/>`),
    knochen: s(100, `<path d="M28 60L62 26a13 13 0 1 1 20-4 13 13 0 1 1-4 20L42 76a13 13 0 1 1-20 6 13 13 0 1 1 6-22z" fill="#fff3dc"/><path d="M42 62l24-24" stroke="#dcc7a5" stroke-width="5" stroke-linecap="round"/>`),
    kiste: s(100, `<path d="M10 46q0-26 26-26h28q26 0 26 26v40H10z" fill="#8a4b2d"/><path d="M10 46h80v10H10z" fill="#ffc93c"/><path d="M24 22h10v64H24zM66 22h10v64H66z" fill="#ffc93c"/><path d="M41 44h18v22H41z" fill="#fff3a8"/><circle cx="50" cy="54" r="4" fill="${T}"/>`),
    moped: s(120, `<circle cx="28" cy="84" r="19" fill="none" stroke="${T}" stroke-width="9"/><circle cx="94" cy="84" r="19" fill="none" stroke="${T}" stroke-width="9"/><path d="M28 84l22-26h28l16 26M50 58l12 26h16l8-40H74" fill="none" stroke="#3fb8a0" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M30 48h30v10H34z" fill="#b8432a"/><path d="M76 40h22" stroke="${T}" stroke-width="7" stroke-linecap="round"/>`),
    zwerg: s(100, `<path d="M50 2L76 46H24z" fill="#e8392f"/><path d="M28 94V68q0-14 22-14t22 14v26z" fill="#2f7ad1"/><circle cx="50" cy="48" r="15" fill="#ffd0b0"/><path d="M33 50q2 32 17 34 15-2 17-34-8 8-17 8t-17-8z" fill="#fff"/><circle cx="44" cy="45" r="2.800" fill="${T}"/><circle cx="56" cy="45" r="2.800" fill="${T}"/><circle cx="50" cy="51" r="4.500" fill="#ff9d8a"/>`),
    findling: s(100, `<path d="M8 62L20 28 50 10l32 14 12 34-14 28-40 6-26-8z" fill="#8e93a8"/><path d="M20 28L50 10l32 14-26 18z" fill="#b4b9cc"/><path d="M56 42l38 16-14 28-26-10z" fill="#737890"/>`),
  };
  /* Rohre: Farbe wie auf echten Leitungsplänen, dazu ein Zeichen */
  const ROHR = {
    gas: s(60, `<circle cx="30" cy="30" r="28" fill="${T}"/><circle cx="30" cy="30" r="24" fill="#ffd21f"/><path d="M30 10q13 13 11 25a11 11 0 0 1-22 0q0-6 5-10 1 5 4 6 4-9 2-21z" fill="${T}"/>`),
    wasser: s(60, `<circle cx="30" cy="30" r="28" fill="${T}"/><circle cx="30" cy="30" r="24" fill="#3aa0ff"/><path d="M30 11q14 18 14 25a14 14 0 0 1-28 0q0-7 14-25z" fill="#fff"/>`),
    strom: s(60, `<circle cx="30" cy="30" r="28" fill="${T}"/><circle cx="30" cy="30" r="24" fill="#ff4a3d"/><path d="M34 9L17 34h11l-3 17 18-26H32z" fill="#fff"/>`),
    kanal: s(60, `<circle cx="30" cy="30" r="28" fill="${T}"/><circle cx="30" cy="30" r="24" fill="#a77b52"/><path d="M14 24q8-8 16 0t16 0M14 37q8-8 16 0t16 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`),
  };
  const z = t => `<svg viewBox="0 0 48 48" class="z">${t}</svg>`;
  const ZEICHEN = {
    tief: z(`<path d="M12 8h12l14 12v12q0 8-10 8H14l-2-6h8z" fill="currentColor"/><path d="M12 34l-6 6h9zM20 36l-4 8h9z" fill="currentColor"/>`),
    glatt: z(`<path d="M10 14h14l18 10v14H4l2-5h16z" fill="currentColor"/><path d="M4 42h40" stroke="currentColor" stroke-width="3" stroke-dasharray="6 4"/>`),
    hammer: z(`<path d="M15 4h18v20H15z" fill="currentColor"/><path d="M20 24h8v12l-4 9-4-9z" fill="currentColor"/><path d="M8 38l5-3M40 38l-5-3" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`),
    ueber: z(`<circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="5"/><path d="M24 14v11l8 5" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
    band: z(`<path d="M6 10v32M42 10v32" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M6 17h36v12H6z" fill="#fff"/><path d="M6 17h8l-6 12H6zM20 17h9l-6 12h-9zM35 17h7v4l-4 8h-9z" fill="#e8392f"/>`),
    ruettel: z(`<path d="M10 32h28l3 8H7z" fill="currentColor"/><path d="M15 20h18v12H15z" fill="currentColor"/><path d="M28 20L38 5" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M4 20v8M44 20v8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`),
  };
  const stern = `<svg viewBox="0 0 24 24"><path d="M12 1.800l3.100 6.700 7.300.8-5.500 4.900 1.500 7.200L12 17.800l-6.400 3.600 1.500-7.200L1.600 9.300l7.300-.8z"/></svg>`;
  const lade = t => { const b = new Image(); b.src = 'data:image/svg+xml,' + encodeURIComponent(t.replace('<svg ', '<svg width="160" height="160" ')); return b; };
  const alle = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, lade(v)]));
  const oma = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${GESICHT(1)}<path d="M18 44q0-26 32-26t32 26q-14-12-32-12T18 44z" fill="#e9e2ee"/><circle cx="50" cy="14" r="11" fill="#e9e2ee"/></svg>`;
  window.Figuren = { C, T, S, mix, maul, FUND, ROHR, ZEICHEN, stern, b: { maul: C.map((_, i) => lade(maul(i))), fund: alle(FUND), rohr: alle(ROHR), oma: lade(oma) }, schrift: i => i === 2 || i > 3 ? T : '#fff' };
})();
