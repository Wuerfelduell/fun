/* Schnecken, Dinge, Käfer und die Kröte, alles auf Canvas gezeichnet. */
(() => {
  const TINTE = '#1f2a16', PI = Math.PI;
  const form = (g, f, d) => { g.fillStyle = f; g.fill(new Path2D(d)); };
  const linie = (g, f, b, d) => { g.strokeStyle = f; g.lineWidth = b; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
  const kreis = (g, f, x, y, r, s = r) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r, s, 0, 0, PI * 2); g.fill(); };

  /* ---------- Häuser: Fußpunkt bei 0/0, etwa 28 breit und 28 hoch ---------- */
  const HAUS = {
    conny(g) {
      form(g, '#fff6e0', 'M-17-3V-14Q-17-25-6-25H9Q16-25 17-12V-3Z'); form(g, '#ff8b2b', 'M-17-12H17V-7H-17Z');
      form(g, '#5cc4e0', 'M-12-21H-3V-14H-12ZM1-21H9Q12-20 12.500-14H1Z'); form(g, '#ffffff99', 'M-11-20h3l-3 4zM2-20h3l-3 4z');
      linie(g, '#9a8d76', 1.4, 'M-9-25v-6M-13-31h8'); kreis(g, TINTE, -4, -2.5, 5); kreis(g, '#cfd4d6', -4, -2.5, 2.2);
    },
    graf(g) {
      form(g, '#8f94a8', 'M-15 0V-20H-19V-28H-14V-25H-10V-28H-6V-20H5V-28H9V-25H13V-28H18V-20H14V0Z'); form(g, '#787d93', 'M4 0V-20H14V0Z');
      form(g, '#3c3350', 'M-7 0V-8Q-7-13-2.500-13T2-8V0ZM-12-18h3v5h-3zM8-18h3v5H8z'); linie(g, '#5a5f75', 1.2, 'M-14-7h4M-1-17h4M7-7h5M-9-22h2');
      linie(g, '#5a4030', 1.5, 'M0-20V-37'); form(g, '#8d3fd1', 'M0-37L11-33.500 0-30Z');
    },
    frosti(g) {
      form(g, '#d8f3fb', 'M-17 0Q-17-25 0-25T17 0Z'); form(g, '#b3e0f0', 'M6 0Q15-10 8-23 17-18 17 0Z'); linie(g, '#7fbdd6', 1.3, 'M-15.500-8H4M-12-16H12M-6-8V0M-1-16V-8M-9-16V-8M4-23V-16M-4-24.500V-16M11-16V-8');
      form(g, '#2c5d80', 'M2 0V-5Q2-10 7-10T12-5V0Z'); linie(g, '#fff', 2.4, 'M1 0V-5Q1-11.500 7-11.500T13-5V0');
    },
    heinz(g) {
      form(g, '#b5763e', 'M-13 0V-24H13V0Z'); linie(g, '#8a5429', 1.3, 'M-7-24V0M7-24V0'); form(g, '#d2935a', 'M-7 0V-21H7V0Z'); linie(g, '#a86a35', 1.1, 'M0-9V0M0-21v3');
      form(g, '#5b2f14', 'M0-9.500Q-5.500-13-4-16T0-15.500 4-16 0-9.500Z'); form(g, '#d6452e', 'M-17-23L-15-28 16-33 18-27Z'); kreis(g, '#f5d36b', 4.6, -7, 1.3);
    },
    gugl(g) {
      form(g, '#a85a20', 'M-18 0Q-19-10-12-19 0-26 12-19 19-10 18 0Z'); linie(g, '#7c3e12', 1.8, 'M-11 0Q-11-10-6-20M-3.500 0V-21M4 0V-21M11 0Q11-10 6-20');
      form(g, '#fffdf5', 'M-14-14Q-11-24 0-25 11-24 14-14 11-9 8.500-14 6-18 4-13 1-8-2-14-5-18-7-12-11-9-14-14Z'); kreis(g, '#de2140', 0, -27, 4); linie(g, '#3d7a2a', 1.3, 'M0-30Q1-34 5-35'); kreis(g, '#ff9fb0', -1.3, -28.300, 1.1);
    },
    didi(g, t) {
      g.save(); g.beginPath(); g.arc(0, -14, 15, 0, PI * 2); g.clip(); g.fillStyle = '#7d86b8'; g.fillRect(-16, -30, 32, 32);
      const F = ['#ff6ec7', '#ffe14d', '#6ef0ff', '#dfe6ff', '#aab4e6', '#9a7bff'];
      for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) { g.fillStyle = F[(r * 5 + k * 3 + Math.floor(t * 2.5)) % 6]; const y = -28.500 + r * 5; g.fillRect(-16 + k * 4.900 + (r % 2), y, 4, 4.100); }
      g.globalAlpha = 0.28; kreis(g, '#1c1450', 7, -7, 14); g.restore(); kreis(g, '#ffffffcc', -6, -21, 3, 2); linie(g, '#fff', 1.6, 'M12-31v6M9-28h6');
    },
    ritter(g) {
      form(g, '#e2322e', 'M-3-25Q-20-38-22-18-16-24-9-20Z'); form(g, '#b9c3cc', 'M-15 0V-13Q-15-28 1-28T17-13L15 0Z'); form(g, '#97a3ae', 'M3 0V-28Q17-26 17-13L15 0Z');
      form(g, '#1f2a36', 'M1-17H16.500V-13H1Z'); linie(g, '#5e6a76', 1.5, 'M4-8h9M4-4h8M1-28V0'); kreis(g, '#f2c53d', -2, -15, 2);
    },
    hilde(g) {
      kreis(g, '#e58aa8', 0, -14, 16, 15); linie(g, '#fff0dc', 3.4, 'M12-4Q18-18 4-26-12-28-12-14-11-3 0-4 8-7 6-14 2-20-4-16-5-11 0-11'); linie(g, '#b9567a', 1, 'M-14-9l3 2M-15-15h4M-12-22l3 3M-5-27l1 4M8-26l-2 4M14-19l-4 1M14-10l-4-1M7-2L5-6');
      linie(g, '#c9a45a', 1.700, 'M-15-33L4-9M10-35L-3-10'); kreis(g, '#8d3fd1', -15, -33, 2.2); kreis(g, '#8d3fd1', 10, -35, 2.2);
    },
  };
  const HAUT = { conny: ['#f0c48a', '#d9a466'], graf: ['#b7d08e', '#93b066'], frosti: ['#a9cfe8', '#7fb0d0'], heinz: ['#f2b06e', '#d68c48'], gugl: ['#f6d79a', '#deb56c'], didi: ['#d9a3e8', '#b97acb'], ritter: ['#e6b59b', '#cb8f70'], hilde: ['#f3cdb8', '#dba78c'] };

  /* o: t Zeit, zieh 0..1 (gestreckt beim Kriechen), schlaf, wirr, chili, froh, links */
  function schnecke(g, id, x, y, m, o = {}) {
    const t = o.t || 0, z = o.zieh || 0, [haut, dunkel] = HAUT[id], b = 21 + z * 5, h = Math.sin(t * 2 + id.length) * 0.6;
    g.save(); g.translate(x, y); g.scale(o.links ? -m : m, m); if (o.dreh) g.rotate(o.dreh);
    g.globalAlpha *= 0.25; kreis(g, '#000', 0, 1, b + 3, 3.4); g.globalAlpha /= 0.25;
    const kx = b - 3, ky = (o.schlaf ? -4 : -15) + z * 3 + h;
    // Körper: Schwanz links, Hals und Kopf rechts, unten eine wellige Sohle
    form(g, haut, `M${-b - 5} 1Q${-b + 2}-7-8-8H8Q${kx - 6}-8 ${kx - 5} ${ky}Q${kx - 4} ${ky - 7} ${kx + 2} ${ky - 7}T${kx + 8} ${ky + 1}Q${kx + 8} ${Math.min(-5, ky + 6)} ${kx + 4} ${Math.min(-4, ky + 9)}Q${kx + 3}-3 ${b + 6} 1Z`);
    form(g, dunkel, `M${-b - 5} 1Q${-b / 2}-4 0-2.500T${b + 5} 1Z`);
    // Fühler mit Augen
    if (o.schlaf) { linie(g, dunkel, 2.2, `M${kx + 1} ${ky - 6}q1-3 4-3M${kx + 5} ${ky - 5}q2-2 5-1`); linie(g, TINTE, 1.3, `M${kx + 1} ${ky - 1}q2 2 4 0`); }
    else {
      const w = o.wirr ? Math.sin(t * 7) * 2.5 : h, e1 = [kx - 1 + w, ky - 17 + (o.froh ? Math.sin(t * 12) * 1.5 : 0)], e2 = [kx + 8 + w * 0.7, ky - 15];
      linie(g, haut, 2.8, `M${kx} ${ky - 5}Q${kx - 1} ${ky - 10} ${e1}M${kx + 4} ${ky - 5}Q${kx + 6} ${ky - 9} ${e2}`);
      for (const [ex, ey] of [e1, e2]) {
        kreis(g, '#fff', ex, ey, 4.1);
        if (o.wirr) { g.strokeStyle = TINTE; g.lineWidth = 1; g.beginPath(); for (let a = 0; a < 11; a += 0.5) g.lineTo(ex + Math.cos(a + t * 5) * a * 0.3, ey + Math.sin(a + t * 5) * a * 0.3); g.stroke(); } else { kreis(g, TINTE, ex + 1.3, ey + 0.2, 2.1); kreis(g, '#fff', ex + 1.8, ey - 0.6, 0.7); }
      }
      if (id === 'hilde') { g.strokeStyle = '#7a2f8f'; g.lineWidth = 1.3; for (const [ex, ey] of [e1, e2]) { g.beginPath(); g.arc(ex, ey, 4.7, 0, PI * 2); g.stroke(); } }
      if (id === 'graf') { kreis(g, '#1f2a16', e1[0] - 0.5, e1[1] - 5, 4.4, 1.2); form(g, '#1f2a16', `M${e1[0] - 3} ${e1[1] - 5}v-6h5v6z`); }
      linie(g, TINTE, 1.4, o.froh || o.chili ? `M${kx + 2} ${ky - 1}q3 4 5-1` : `M${kx + 3} ${ky}q2 1.500 4-.5`);
      if (id === 'heinz' && !o.froh) kreis(g, '#7fd6f5', kx - 3, ky - 4, 1.1, 1.8);
    }
    g.save(); g.translate(-4 - z * 2, -5 + z * 1.5); g.rotate(-0.06 - z * 0.05); HAUS[id](g, t); g.restore();
    if (o.chili) { for (let i = 0; i < 3; i++) { const a = (t * 1.6 + i / 3) % 1; g.globalAlpha = 1 - a; kreis(g, i % 2 ? '#ff5a1f' : '#ffc21f', -b - 4 - a * 9, -4 - a * 6 - i * 2, 3.4 * (1 - a * 0.5)); } g.globalAlpha = 1; }
    g.restore();
    if (o.schlaf) { g.fillStyle = '#fff'; g.strokeStyle = TINTE; g.lineWidth = 3; g.lineJoin = 'round'; for (let i = 0; i < 2; i++) { const a = (t * 0.5 + i / 2) % 1; g.globalAlpha = Math.sin(a * PI); g.font = `${(9 + a * 5) * m}px "Spicy Rice"`; g.strokeText('z', x + (17 + a * 7) * m, y - (12 + a * 18) * m); g.fillText('z', x + (17 + a * 7) * m, y - (12 + a * 18) * m); } g.globalAlpha = 1; }
  }

  /* ---------- Dinge: Mitte bei 0/0, etwa 30 groß ---------- */
  const DING = {
    salat(g) { form(g, '#5fae2e', 'M-14 4Q-17-6-9-9-7-16 1-14 10-16 12-7 18-1 13 6 8 13 0 12-10 14-14 4Z'); form(g, '#8ed24a', 'M-10 4Q-12-4-5-6-2-12 4-9 11-8 10-1 13 5 6 8-6 11-10 4Z'); form(g, '#c6ee84', 'M-5 4Q-6-2 0-4 6-5 6 1 6 6 0 6T-5 4Z'); linie(g, '#4b9420', 1.2, 'M0 11Q0 4 1-1M-7 8Q-5 3-6-1M8 8Q5 4 7-2'); },
    salz(g) { form(g, '#dfe6ee', 'M-14 9Q-8-4-1-6 7-3 14 9Q0 13-14 9Z'); form(g, '#fff', 'M-11 7Q-6-3-1-5 3-3 6 3 0 9-11 7Z'); for (const [x, y] of [[-12, 3], [10, 1], [5, -7], [-7, -7], [13, 6]]) { g.fillStyle = '#fff'; g.fillRect(x, y, 2.4, 2.4); } linie(g, '#9fb0c2', 1.1, 'M-3 2l1 1M3 6l1 0M-6 6l1 0'); },
    bier(g) { linie(g, '#e8edf0', 3.4, 'M8-3Q16-4 15 3T7 8'); form(g, '#f7ab16', 'M-10-7H8L7 13H-9Z'); form(g, '#ffd05a', 'M-7-4h3l1 14h-3zM0-4h3v14H0z'); form(g, '#fffdf4', 'M-12-6Q-14-12-8-12-6-17-1-14 5-17 7-12 12-11 9-5 6-2 4-6 0-1-3-5-8-1-12-6Z'); },
    seife(g) { form(g, '#ff8fbd', 'M-14 0Q-14-6-8-6H8Q14-6 14 0V4Q14 9 8 9H-8Q-14 9-14 4Z'); form(g, '#ffc0da', 'M-11-1Q-11-4-7-4H7Q11-4 11-1T7 2H-7Q-11 2-11-1Z'); for (const [x, y, r] of [[-7, -11, 4], [2, -13, 3], [9, -10, 3.600]]) { kreis(g, '#dff6ffcc', x, y, r); g.strokeStyle = '#7ec9e6'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.stroke(); } },
    kanne(g) { linie(g, '#2d8f86', 3, 'M-6-6Q-6-15 3-13 12-10 8-2'); linie(g, '#36a89c', 4, 'M-7 6L-15-6'); form(g, '#36a89c', 'M-8-5H9V12H-8Z'); form(g, '#2d8f86', 'M4-5H9V12H4Z'); form(g, '#36a89c', 'M-19-5L-12-10-11-6-17-2Z'); for (const [x, y] of [[-17, 2], [-13, 6], [-18, 8]]) kreis(g, '#58c4ec', x, y, 1.500, 2.2); },
    chili(g) { form(g, '#e0221c', 'M-6-9Q3-12 6-5 9 5-10 13-1 4-6-9Z'); form(g, '#ff6d5a', 'M-2-7Q2-6 2-1 1 4-3 7 1 0-2-7Z'); form(g, '#4d9a2b', 'M-8-8Q-3-15 6-8-1-6-8-8Z'); linie(g, '#4d9a2b', 2.4, 'M-1-11Q0-16 5-16'); form(g, '#ffb21f', 'M11 12Q5 7 10 0 11 4 13 3 14-2 12-5 19 2 17 8 15 12 11 12Z'); },
    lied(g) { form(g, '#6b57c9', 'M-15-2Q-15-14 0-14T15-2 0 9L-7 14-6 8Q-15 6-15-2Z'); linie(g, '#fff', 2.4, 'M-4 2V-8L6-10V0'); kreis(g, '#fff', -6.500, 2.500, 3, 2.400); kreis(g, '#fff', 3.500, 0.500, 3, 2.400); },
    stups(g) { form(g, '#f6bf93', 'M-5 14Q-11 8-10 1-9-2-5 1V-10Q-5-14-1.500-14T2-10V-3Q4-5 6-2 9-4 10 0 13-1 13 3 13 10 8 14Z'); linie(g, '#d18f5e', 1.300, 'M2-3V3M6-1.500V4M10 0V4'); linie(g, '#1f2a16', 2, 'M-12-9l-4-2M9-11l4-3M-9-15l-2-3'); },
  };
  const ding = (g, art, x, y, m) => { g.save(); g.translate(x, y); g.scale(m, m); DING[art](g); g.restore(); };

  /* ---------- Die sechs Käfer auf der Tribüne: Fußpunkt 0/0, etwa 44 breit, 40 hoch ---------- */
  function kaefer(g, platz, farbe, x, y, m, laune = 0) {
    g.save(); g.translate(x, y); g.scale(m, m); const arm = laune > 0 ? -30 : -12;
    const auge = (ax, ay, r) => { kreis(g, '#fff', ax, ay, r); kreis(g, TINTE, ax + (laune < 0 ? 0 : 0.8), ay + (laune < 0 ? 1.4 : 0), r * 0.5); };
    if (platz === 4) { form(g, '#c43f8f', 'M-6-14Q-26-38-24-18-24-6-8-8ZM6-14Q26-38 24-18 24-6 8-8Z'); kreis(g, '#ffe14d', -17, -20, 3.4); kreis(g, '#ffe14d', 17, -20, 3.4); }
    if (platz === 2) { form(g, '#ffffffc4', 'M-8-14Q-26-32-24-16-20-6-8-10ZM8-14Q26-32 24-16 20-6 8-10Z'); }
    if (platz === 5) { form(g, '#ffffffb0', 'M-8-12Q-26-20-24-8-18 0-8-6ZM8-12Q26-20 24-8 18 0 8-6Z'); }
    linie(g, TINTE, 2.4, `M-11-9Q-18-10-19 ${arm}M11-9Q18-10 19 ${arm}`);
    form(g, farbe, 'M-14 0Q-15-18 0-18T14 0Z');
    if (platz === 0) { for (const [a, b] of [[-8, -7], [8, -7], [-4, -14], [5, -13], [0, -4]]) kreis(g, TINTE, a, b, 2.3); }
    if (platz === 2) form(g, TINTE, 'M-14-3Q0-7 14-3V0H-14ZM-13.500-9Q0-13 13.500-9V-6.500Q0-10-13.800-6.500Z');
    if (platz === 1) linie(g, '#153c9e', 1.8, 'M0-17V0');
    if (platz === 3) { linie(g, '#0b7d48', 2.6, 'M-13 0L-21-15-23 0M13 0L21-15 23 0'); }
    const kf = [TINTE, '#17338a', '#ffdf66', '#4bdb95', '#ffd3ec', '#1c7d88'][platz]; kreis(g, kf, 0, -24, platz === 3 ? 9 : 11, platz === 3 ? 12 : 9.500);
    if (platz === 1) linie(g, '#17338a', 4, 'M-7-31Q-15-37-8-44M7-31Q15-37 8-44M-12-39l5 0M12-39l-5 0');
    else if (platz === 3) linie(g, '#0b7d48', 1.8, 'M-3-35Q-6-48-16-46M3-35Q6-48 16-46');
    else { linie(g, TINTE, 1.8, 'M-4-32Q-6-38-10-39M4-32Q6-38 10-39'); kreis(g, platz === 4 ? '#c43f8f' : TINTE, -10, -39, 2.2); kreis(g, platz === 4 ? '#c43f8f' : TINTE, 10, -39, 2.2); }
    if (platz === 5) { kreis(g, '#d6362f', -7, -26, 6.500); kreis(g, '#d6362f', 7, -26, 6.500); kreis(g, '#ff9b8c', -8.500, -28, 2); kreis(g, '#ff9b8c', 5.500, -28, 2); kreis(g, TINTE, -6, -25, 2.200); kreis(g, TINTE, 8, -25, 2.200); } else { auge(-4.600, -26, 3.900); auge(4.600, -26, 3.900); }
    linie(g, platz === 0 || platz === 1 || platz === 5 ? '#fff' : TINTE, 1.7, laune > 0 ? 'M-4-20Q0-15 4-20' : laune < 0 ? 'M-4-17Q0-20 4-17' : 'M-3-19Q0-17.500 3-19');
    g.restore();
  }
  /* Die Buchmacherin: Kröte mit Schirmmütze */
  function kroete(g, x, y, m, t = 0, mund = 0) {
    g.save(); g.translate(x, y); g.scale(m, m);
    form(g, '#7c9a3a', 'M-22 0Q-26-18-12-22H12Q26-18 22 0Z'); form(g, '#d9e39a', 'M-13 0Q-14-10 0-10T13 0Z'); kreis(g, '#7c9a3a', -11, -23, 7.500); kreis(g, '#7c9a3a', 11, -23, 7.500);
    for (const a of [-11, 11]) { kreis(g, '#ffe98a', a, -23, 5.200); kreis(g, TINTE, a, -23, 3.800, Math.sin(t * 0.9) > 0.97 ? 0.4 : 1.700); }
    if (mund) kreis(g, '#7a1f2b', 0, -13, 9, 2 + mund * 3.500); linie(g, '#4c6420', 2, 'M-15-15Q0-9 15-15'); for (const [a, b] of [[-19, -9], [18, -8], [-16, -4], [15, -3]]) kreis(g, '#64802c', a, b, 1.800);
    form(g, '#1e9e6a', 'M-13-27Q-12-39 1-39 13-38 13-27L25-25Q24-22 12-24 0-27-13-27Z'); g.restore();
  }

  /* Fertige Bilder für Knöpfe, einmal gezeichnet und gemerkt */
  const lager = {};
  function bild(k, b, h, mal) { if (!lager[k]) { const c = document.createElement('canvas'); c.width = b * 3; c.height = h * 3; const g = c.getContext('2d'); g.scale(3, 3); mal(g); lager[k] = c.toDataURL(); } return `<img src="${lager[k]}" width="${b}" height="${h}" alt="" draggable="false">`; }
  window.Figuren = {
    schnecke, ding, kaefer, kroete,
    bildSchnecke: (id, o = {}) => bild('s' + id + (o.froh ? 'f' : ''), 62, 50, (g) => schnecke(g, id, 29, 47, 1, { t: 1, ...o })),
    bildDing: (d) => bild('d' + d, 40, 40, (g) => ding(g, d, 20, 21, 1)),
    bildKaefer: (p, f, laune = 0) => bild('k' + p + laune, 52, 48, (g) => kaefer(g, p, f, 26, 48, 1, laune)),
    bildKroete: () => bild('kr', 48, 38, (g) => kroete(g, 24, 38, 0.98)),
  };
})();
