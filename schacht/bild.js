/* Alles Gezeichnete: das Spielfeld auf Canvas (Stollen, Licht, Leute, Dinger) und die Köpfe als SVG.
   Licht: Der Stollen wird zweimal gemalt, einmal finster und einmal beleuchtet. Eine Maske aus Lichtkegeln schneidet das helle Bild aus. */
(() => {
  const R = window.Regeln, TAU = Math.PI * 2, { B, H, F, NACHBAR } = R;
  const neu = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const wurf = (n) => { let s = n * 2654435761 >>> 0 || 7; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 >>> 0) / 4294967296); };
  const HELL = { boden: '#a8946b', boden2: '#8d7a55', korn: '#c9b68a', riss: '#5f5038', fels: '#4b5559', kante: '#8b979a', strich: '#22282b', holz: '#7b5330', holz2: '#4d311b', eisen: '#5c5a55' };
  const DUNKEL = { boden: '#1c2225', boden2: '#181d20', korn: '#232a2e', riss: '#12171a', fels: '#0a0d0f', kante: '#2a3338', strich: '#12171a', holz: '#241f1b', holz2: '#171412', eisen: '#262c2f' };

  /* ---------- Köpfe ---------- */
  const HAAR = {
    hauer: '<path d="M17 38q2 20 15 20t15-20q-6 6-15 6t-15-6z" fill="#5a3b22"/><path d="M24 43q8-5 16 0" stroke="#3a2413" stroke-width="3" fill="none"/>',
    lampen: '<path d="M22 44q5-5 10-1 5-4 10 1-5 3-10 1-5 2-10-1z" fill="#c9c4b8"/><circle cx="25" cy="34" r="5.5" fill="none" stroke="#2a2a2a" stroke-width="1.6"/><circle cx="39" cy="34" r="5.5" fill="none" stroke="#2a2a2a" stroke-width="1.6"/>',
    sani: '<path d="M16 28q-4 16 1 26l5-4q-3-10-1-20zM48 28q4 16-1 26l-5-4q3-10 1-20z" fill="#8c4a22"/>',
    spreng: '<path d="M17 27q-7 10-4 22l6-3q-2-8 1-17zM47 27q7 10 4 22l-6-3q2-8-1-17z" fill="#1d1a18"/><path d="M38 37l7 6" stroke="#8d3428" stroke-width="2.4"/>',
    bub: '<path d="M18 28q6 5 12 1 7 4 16-1l-1-4H19z" fill="#c99542"/><path d="M27 41h1M36 41h1M24 39h1M40 39h1" stroke="#7a5636" stroke-width="1.6" stroke-linecap="round"/>',
    ruf: '<path d="M15 30q-3 24 17 27 20-3 17-27l-5 2q2 17-12 18-14-1-12-18z" fill="#74323a"/>',
  };
  function kopf(id, farbe, zustand = '') {
    const tot = zustand === 'tot', haut = tot ? '#8e9a92' : '#d3a985';
    const auge = (x) => (tot ? `<path d="M${x - 3} 31l6 6M${x + 3} 31l-6 6" stroke="#1a1512" stroke-width="2"/>` : `<ellipse cx="${x}" cy="34" rx="3.8" ry="3.2" fill="#fff6e2"/><circle cx="${x}" cy="34" r="1.8" fill="#1a1512"/>`);
    return `<svg viewBox="8 2 48 60" aria-hidden="true"><path d="M12 66q2-13 20-13t20 13z" fill="${farbe}"/><path d="M18 26q-1 27 14 28 15-1 14-28z" fill="${haut}"/><path d="M18 38q4 14 14 16 10-2 14-16-3 9-14 8-10 1-14-8z" fill="#2c231d" opacity=".35"/><path d="M20 30q6-3 11 1M44 30q-6-3-11 1" stroke="#2c231d" stroke-width="1.8" fill="none"/>${auge(25)}${auge(39)}<path d="M32 35l-2 6h3" stroke="#6d4a35" stroke-width="1.5" fill="none"/><path d="M28 47q4-2 8 0" stroke="#4e2d22" stroke-width="1.8" fill="none"/>${HAAR[id]}
      <path d="M15 27Q15 7 32 7t17 20q-17-5-34 0z" fill="#3b4144"/><path d="M12 28q20-8 40 0l-1 3q-19-7-38 0z" fill="#23282a"/><circle cx="32" cy="16" r="5.4" fill="#14181a"/><circle cx="32" cy="16" r="3.7" fill="${tot ? '#3a4144' : '#ffdf8a'}"/>${zustand === 'wund' ? '<path d="M41 24q-1 8 1 13 1 6-1 9-3-2-2-8 1-7-2-13z" fill="#b3231c"/>' : ''}</svg>`;
  }

  /* ---------- Stollen ---------- */
  function stollen(S, c, P) {
    const b = neu(B * c, H * c), g = b.getContext('2d'), z = wurf(S.start * 31 + S.ziel.p * 7 + 3);
    g.fillStyle = P.boden; g.fillRect(0, 0, b.width, b.height);
    for (let i = 0; i < 900; i++) { g.fillStyle = [P.boden2, P.korn, P.riss][Math.floor(z() * 3)]; g.globalAlpha = 0.5; const s = z() * c * 0.07 + 1; g.fillRect(z() * b.width, z() * b.height, s * (1 + z() * 2), s); } g.globalAlpha = 1;
    /* Gleis vom Anfang zum Ausgang */
    const d = R.weit(S.fels, S.ziel.p), gleis = [S.start]; for (let p = S.start; p !== S.ziel.p && d[p] > 0;) { p = NACHBAR[p].find((n) => n >= 0 && d[n] >= 0 && d[n] < d[p]); gleis.push(p); }
    const m = (p) => [(p % B + 0.5) * c, (Math.floor(p / B) + 0.5) * c]; g.lineJoin = 'round';
    for (let i = 1; i < gleis.length; i++) { const [x, y] = m(gleis[i - 1]), [u, v] = m(gleis[i]), w = Math.atan2(v - y, u - x); for (let k = 0; k < 3; k++) { g.save(); g.translate(x + (u - x) * (k / 3 + 0.17), y + (v - y) * (k / 3 + 0.17)); g.rotate(w + (z() - 0.5) * 0.2); g.fillStyle = P.holz; g.fillRect(-c * 0.05, -c * 0.24, c * 0.1, c * 0.48); g.restore(); } }
    const h = neu(b.width, b.height), q = h.getContext('2d'); q.lineJoin = 'round'; q.beginPath(); gleis.forEach((p, i) => { const [x, y] = m(p); i ? q.lineTo(x, y) : q.moveTo(x, y); });
    q.strokeStyle = P.eisen; q.lineWidth = c * 0.34; q.stroke(); q.globalCompositeOperation = 'destination-out'; q.lineWidth = c * 0.25; q.stroke(); g.drawImage(h, 0, 0);
    /* Zimmerung in engen Gängen */
    for (let p = 0; p < F; p++) if (!S.fels[p] && p !== S.ziel.p && (p * 7 + S.start) % 3 === 0) { const N = NACHBAR[p], zu = (r) => N[r] < 0 || S.fels[N[r]], quer = zu(1) && zu(3) && !zu(0) && !zu(2), laengs = zu(0) && zu(2) && !zu(1) && !zu(3); if (!quer && !laengs) continue; const [x, y] = m(p); g.save(); g.translate(x, y); if (laengs) g.rotate(Math.PI / 2); g.fillStyle = P.holz2; g.fillRect(-c * 0.5, -c * 0.06, c, c * 0.16); g.fillStyle = P.holz; g.fillRect(-c * 0.5, -c * 0.09, c, c * 0.12); g.fillStyle = P.holz2; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * c * 0.43, 0, c * 0.1, 0, TAU); g.fill(); } g.restore(); }
    /* Fels mit gezackter Kante und Holzschnitt-Strichen */
    const zacke = (p) => { const x = (p % B) * c, y = Math.floor(p / B) * c, q = wurf(p * 97 + 11), N = NACHBAR[p], a = [], frei = (r) => N[r] >= 0 && !S.fels[N[r]], j = (r) => (frei(r) ? -q() * c * 0.11 + c * 0.03 : c * 0.02);
      for (let i = 0; i < 5; i++) a.push([x + c * i / 5, y - j(0)]); for (let i = 0; i < 5; i++) a.push([x + c + j(1), y + c * i / 5]); for (let i = 0; i < 5; i++) a.push([x + c - c * i / 5, y + c + j(2)]); for (let i = 0; i < 5; i++) a.push([x - j(3), y + c - c * i / 5]); return a; };
    for (const lage of ['schatten', 'fels']) for (let p = 0; p < F; p++) if (S.fels[p]) { const a = zacke(p); g.fillStyle = lage === 'fels' ? P.fels : P.riss; g.beginPath(); a.forEach(([x, y], i) => (i ? g.lineTo(x, y + (lage === 'fels' ? 0 : c * 0.09)) : g.moveTo(x, y + (lage === 'fels' ? 0 : c * 0.09)))); g.closePath(); g.globalAlpha = lage === 'fels' ? 1 : 0.7; g.fill(); g.globalAlpha = 1; }
    g.lineCap = 'round';
    for (let p = 0; p < F; p++) if (S.fels[p]) { const x = (p % B) * c, y = Math.floor(p / B) * c, q = wurf(p * 53 + 5), N = NACHBAR[p];
      for (let r = 0; r < 4; r++) if (N[r] >= 0 && !S.fels[N[r]]) for (let i = 0; i < 7; i++) { const t = (i + 0.3 + q() * 0.4) / 7 * c, l = c * (0.1 + q() * 0.2), e = c * 0.05, [a, b2, u, v] = r === 0 ? [x + t, y + e, 0.35, 1] : r === 1 ? [x + c - e, y + t, -1, 0.35] : r === 2 ? [x + t, y + c - e, -0.35, -1] : [x + e, y + t, 1, -0.35]; g.strokeStyle = i % 3 ? P.kante : P.strich; g.lineWidth = Math.max(1, c * 0.03); g.beginPath(); g.moveTo(a, b2); g.lineTo(a + u * l, b2 + v * l); g.stroke(); } }
    return b;
  }

  /* ---------- Dinge auf dem Boden ---------- */
  function ding(g, was, x, y, c) {
    g.save(); g.translate(x, y); g.scale(c / 50, c / 50); g.fillStyle = '#0007'; g.beginPath(); g.ellipse(0, 10, 13, 5, 0, 0, TAU); g.fill();
    if (was === 'oel') { g.fillStyle = '#a5432b'; g.fillRect(-8, -7, 16, 17); g.fillStyle = '#7c2f1d'; g.fillRect(3, -7, 5, 17); g.fillStyle = '#e0b64c'; g.fillRect(-8, -1, 16, 5); g.strokeStyle = '#a5432b'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, -7); g.lineTo(12, -14); g.moveTo(-6, -8); g.arc(-2, -9, 4, Math.PI, 0); g.stroke(); }
    else if (was === 'fackel') { g.rotate(0.7); g.fillStyle = '#7b5330'; g.fillRect(-2.5, -5, 5, 18); g.fillStyle = '#d9cbb0'; g.fillRect(-4.5, -13, 9, 9); g.fillStyle = '#e2762c'; g.fillRect(-4.5, -13, 9, 3); }
    else if (was === 'dynamit') { g.rotate(-0.5); for (const k of [-6, 0, 6]) { g.fillStyle = k ? '#b3231c' : '#d13a2c'; g.fillRect(k - 3, -9, 5.6, 18); } g.fillStyle = '#1a1512'; g.fillRect(-9.5, -2, 18, 4); g.strokeStyle = '#d9cbb0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(2, -17, 9, -15); g.stroke(); }
    else if (was === 'verband') { g.fillStyle = '#e8dfcb'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.fillRect(0, 3, 14, 6); g.strokeStyle = '#a59a82'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.stroke(); g.fillStyle = '#b3231c'; g.fillRect(-1.5, -5, 3, 10); g.fillRect(-5, -1.5, 10, 3); }
    else if (was === 'lampe') { g.fillStyle = '#3b4144'; g.fillRect(-6, 1, 12, 8); g.fillStyle = '#ffdf8a'; g.beginPath(); g.arc(0, -3, 6, 0, TAU); g.fill(); g.strokeStyle = '#3b4144'; g.lineWidth = 2; g.beginPath(); g.arc(0, -6, 8, Math.PI, 0); g.stroke(); }
    g.restore();
  }
  function ausgang(g, S, c, hell) {
    const Z = S.ziel, x = (Z.p % B) * c, y = Math.floor(Z.p / B) * c; g.save(); g.translate(x, y); g.scale(c / 50, c / 50); if (!hell) g.globalAlpha = 0.55;
    if (Z.schutt > 0 && Z.art === 'mauer') { g.fillStyle = '#6b3527'; g.fillRect(1, 1, 48, 48); g.strokeStyle = '#b9ab92'; g.lineWidth = 2; for (let r = 0; r < 5; r++) { g.beginPath(); g.moveTo(1, r * 10 + 1); g.lineTo(49, r * 10 + 1); for (let k = 0; k < 3; k++) { const u = k * 18 + (r % 2 ? 9 : 0) + 3; g.moveTo(u, r * 10 + 1); g.lineTo(u, r * 10 + 11); } g.stroke(); } }
    else {
      g.fillStyle = '#07090a'; g.fillRect(4, 3, 42, 44);
      if (Z.art === 'korb') { g.strokeStyle = S.runde > Z.ab ? '#b9a878' : '#4a4a45'; g.lineWidth = 3; g.strokeRect(8, 7, 34, 36); g.lineWidth = 2; g.beginPath(); for (let k = 1; k < 4; k++) { g.moveTo(8 + k * 8.5, 7); g.lineTo(8 + k * 8.5, 43); g.moveTo(8, 7 + k * 9); g.lineTo(42, 7 + k * 9); } if (S.runde > Z.ab) g.stroke(); }
      else { g.fillStyle = '#dfe8e6'; g.globalAlpha *= 0.25; g.fillRect(12, 3, 26, 20); g.globalAlpha /= 0.25; g.strokeStyle = '#8a6338'; g.lineWidth = 4; g.beginPath(); g.moveTo(15, 3); g.lineTo(15, 47); g.moveTo(35, 3); g.lineTo(35, 47); g.stroke(); g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 5; k++) { g.moveTo(15, 8 + k * 9); g.lineTo(35, 8 + k * 9); } g.stroke(); }
      if (Z.schutt > 0) { const q = wurf(9); for (let k = 0; k < 13; k++) { g.fillStyle = ['#59636a', '#444d52', '#6d777c'][k % 3]; g.beginPath(); const a = 8 + q() * 34, b = 9 + q() * 33, r = 7 + q() * 5; for (let i = 0; i < 6; i++) g.lineTo(a + Math.cos(i * 1.05 + k) * r * (0.7 + q() * 0.4), b + Math.sin(i * 1.05 + k) * r * (0.7 + q() * 0.4)); g.fill(); } }
    }
    g.restore();
  }
  function schild(g, t, x, y, c, f = '#e9dfc6', bg = '#0b0e10') { g.save(); g.font = `700 ${Math.max(13, c * 0.3)}px Grenze, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = Math.max(c * 0.4, g.measureText(t).width + c * 0.18); g.fillStyle = bg; g.beginPath(); g.rect(x - w / 2, y - c * 0.19, w, c * 0.38); g.fill(); g.fillStyle = f; g.fillText(t, x, y + c * 0.02); g.restore(); }

  /* ---------- Leute, von oben ---------- */
  const WINKEL = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  function mensch(g, l, x, y, w, c, o) {
    g.save(); g.translate(x, y); g.scale(c / 50, c / 50); g.fillStyle = '#0009'; g.beginPath(); g.ellipse(1, 4, 17, 14, 0, 0, TAU); g.fill();
    g.save(); g.rotate(w); const s = Math.sin(o.gang || 0) * 5; g.fillStyle = '#26201b'; g.fillRect(-4 + s, -11, 13, 6); g.fillRect(-4 - s, 5, 13, 6);
    g.fillStyle = o.farbe; g.beginPath(); g.ellipse(-1, 0, 9, 16, 0, 0, TAU); g.fill(); g.strokeStyle = '#0b0e10'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#0003'; g.beginPath(); g.ellipse(-5, 0, 5, 15, 0, 0, TAU); g.fill();
    g.fillStyle = '#d3a985'; g.beginPath(); g.arc(8 + s, -13, 3.2, 0, TAU); g.arc(8 - s, 13, 3.2, 0, TAU); g.fill();
    g.fillStyle = '#23282a'; g.beginPath(); g.ellipse(2, 0, 12.5, 11.5, 0, 0, TAU); g.fill(); g.fillStyle = '#4a5256'; g.beginPath(); g.arc(1, 0, 9.6, 0, TAU); g.fill();
    g.fillStyle = l.an && l.oel > 0 ? '#fff1b8' : '#14181a'; g.beginPath(); g.arc(11, 0, 3.6, 0, TAU); g.fill(); g.restore();
    if (l.hp < 2) { g.fillStyle = '#c22a1f'; g.beginPath(); g.arc(-9, 9, 5, 0, TAU); g.arc(-14, 13, 2.6, 0, TAU); g.arc(-5, 15, 2, 0, TAU); g.fill(); }
    g.fillStyle = '#fff6e2'; g.font = '700 15px Grenze, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.name[0].toUpperCase(), 0, 1); g.restore();
  }

  /* ---------- Was da unten wohnt, von oben ---------- */
  const AUGEN = { bleich: ['#e8f1dc', 2.1, 4.2], hetz: ['#ff9a4d', 1.7, 3.2], motte: ['#c9e86a', 3.4, 5.5], alter: ['#ff4030', 3, 7] };
  function wesen(g, d, x, y, w, c, t, hell) {
    const a = d.art, k = Math.sin(t / 260 + d.nr) * (hell ? 0 : 1), haut = { bleich: '#cfd3c2', hetz: '#a08478', blind: '#c0ada6', motte: '#8d8763', alter: '#78807a' }[a], schatten = { bleich: '#7f8878', hetz: '#5c4038', blind: '#7b5f5c', motte: '#544f33', alter: '#3f4743' }[a], gr = a === 'alter' ? 1.3 : a === 'hetz' ? 0.95 : 1.05;
    g.save(); g.translate(x, y); g.scale(c / 50 * gr, c / 50 * gr); g.rotate(w); g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = '#0007'; g.beginPath(); g.ellipse(-3, 3, 18, 11, 0, 0, TAU); g.fill();
    const glied = (x0, y0, x1, y1, x2, y2, dick) => { for (const [f, q] of [[schatten, dick + 1.6], [haut, dick]]) { g.strokeStyle = f; g.lineWidth = q; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke(); } if (a !== 'motte') { g.strokeStyle = haut; g.lineWidth = 1.2; for (const v of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 + Math.cos(v) * 5.5, y2 + Math.sin(v) * 5.5); g.stroke(); } } };
    if (a === 'motte') {
      g.fillStyle = schatten; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(3, s * 2); g.quadraticCurveTo(8, s * 24, -8, s * (21 + k)); g.quadraticCurveTo(-20, s * 13, -7, s * 2); g.fill(); g.fillStyle = haut; g.beginPath(); g.arc(-4, s * 13, 4, 0, TAU); g.fill(); g.fillStyle = '#1a1712'; g.beginPath(); g.arc(-4, s * 13, 2, 0, TAU); g.fill(); g.fillStyle = schatten; }
      g.strokeStyle = haut; g.lineWidth = 1.4; g.beginPath(); g.moveTo(9, -2); g.lineTo(17, -9); g.moveTo(9, 2); g.lineTo(17, 9); g.stroke(); g.fillStyle = haut; g.beginPath(); g.ellipse(-4, 0, 13, 5.5, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(8, 0, 6, 0, TAU); g.fill();
    } else {
      const sp = a === 'hetz' ? 1.12 : 1, dk = a === 'alter' ? 5.5 : a === 'hetz' ? 2.6 : 3.4;
      for (const s of [-1, 1]) { glied(-11, s * 4, -10 * sp - 3, s * (15 + k), -20 * sp, s * (12 - k), dk); glied(5, s * 5, 5, s * (17 * sp - k), 15 * sp, s * (17 * sp + k), dk); if (a === 'hetz') glied(-3, s * 4, -3, s * 18, 5, s * (22 + k), 2.2); }
      g.fillStyle = schatten; g.beginPath(); g.ellipse(-4, 0, 14.5, a === 'alter' ? 11 : a === 'hetz' ? 5.5 : 7.5, 0, 0, TAU); g.fill(); g.fillStyle = haut; g.beginPath(); g.ellipse(-4, -0.8, 13, a === 'alter' ? 9.5 : a === 'hetz' ? 4.3 : 6, 0, 0, TAU); g.fill();
      g.strokeStyle = schatten; g.lineWidth = 1.4; g.beginPath(); for (let i = -14; i < 6; i += 3.5) { g.moveTo(i, -4.5); g.quadraticCurveTo(i + 2, 0, i, 4.5); } g.moveTo(-15, 0); g.lineTo(6, 0); g.stroke();
      if (a === 'blind') { g.fillStyle = schatten; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(8, s * 10, 4, 6, s * 0.5, 0, TAU); g.fill(); } }
      g.fillStyle = schatten; g.beginPath(); g.arc(11, 0, a === 'alter' ? 9 : a === 'blind' ? 9 : 7.2, 0, TAU); g.fill(); g.fillStyle = haut; g.beginPath(); g.arc(10.6, -0.4, a === 'alter' ? 7.8 : a === 'blind' ? 7.8 : 6.2, 0, TAU); g.fill();
      if (a === 'alter' || d.name) { g.fillStyle = '#2b2f30'; g.beginPath(); g.arc(8, 0, a === 'alter' ? 8.5 : 6.4, Math.PI * 0.5, Math.PI * 1.5); g.fill(); }
      if (a === 'blind') { g.fillStyle = '#2a0f0d'; g.beginPath(); g.ellipse(15, 0, 3, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#eee3cf'; for (let i = -4; i <= 4; i += 2) { g.fillRect(13, i - 0.6, 2, 1.3); g.fillRect(15.8, i - 0.6, 1.8, 1.3); } }
      else { g.fillStyle = '#2a0f0d'; g.beginPath(); g.ellipse(16.5, 0, 1.6, 3.4, 0, 0, TAU); g.fill(); }
    }
    g.restore();
  }
  /* Was man im Finstern davon sieht: Augen. Beim Blinden nur die Zähne. */
  function augen(g, d, x, y, w, c, t, stark) {
    const gr = d.art === 'alter' ? 1.3 : 1; g.save(); g.translate(x, y); g.scale(c / 50 * gr, c / 50 * gr); g.globalAlpha = stark;
    if (d.art === 'blind') { g.fillStyle = '#e8dcc4'; for (let i = -7; i <= 7; i += 2.8) { g.beginPath(); g.moveTo(i - 1.4, -3); g.lineTo(i + 1.4, -3); g.lineTo(i, 1 + Math.abs(i) * -0.15); g.fill(); g.beginPath(); g.moveTo(i - 1.4, 5 - Math.abs(i) * 0.2); g.lineTo(i + 1.4, 5 - Math.abs(i) * 0.2); g.lineTo(i, 1.6); g.fill(); } g.restore(); return; }
    const [f, r, ab] = AUGEN[d.art], zu = (t / 1000 + d.nr * 1.7) % 4.3 < 0.13 ? 0.12 : 1, ox = Math.cos(w) * 7, oy = Math.sin(w) * 6;
    for (const s of [-1, 1]) { const q = g.createRadialGradient(ox + s * ab, oy, 0, ox + s * ab, oy, r * 4); q.addColorStop(0, f); q.addColorStop(1, f + '00'); g.globalAlpha = stark * 0.35; g.fillStyle = q; g.fillRect(ox + s * ab - r * 4, oy - r * 4, r * 8, r * 8); g.globalAlpha = stark; g.fillStyle = f; g.beginPath(); g.ellipse(ox + s * ab, oy, r * 1.15, r * zu, 0, 0, TAU); g.fill(); g.fillStyle = '#0a0a08'; g.beginPath(); g.ellipse(ox + s * ab, oy, r * 0.35, r * 0.7 * zu, 0, 0, TAU); g.fill(); }
    g.restore();
  }

  /* ---------- Das Spielfeld ---------- */
  class Feld {
    constructor(canvas) { this.cv = canvas; this.g = canvas.getContext('2d'); this.wo = {}; this.schl = ''; this.funken = []; this.blut = []; this.zeit = 0; this.blitz = 0; }
    groesse(c) { const d = Math.min(2, window.devicePixelRatio || 1); this.css = c; this.c = c * d; this.cv.width = Math.round(B * this.c); this.cv.height = Math.round(H * this.c); this.cv.style.width = B * c + 'px'; this.cv.style.height = H * c + 'px'; this.schicht = neu(this.cv.width, this.cv.height); this.maske = neu(B * 14, H * 14); this.schl = ''; }
    mitte(p) { return [(p % B + 0.5) * this.c, (Math.floor(p / B) + 0.5) * this.c]; }
    ort(k, p, dt, w) { const [x, y] = this.mitte(p); let o = this.wo[k]; if (!o) o = this.wo[k] = { x, y, w: w === undefined ? 0 : w, gang: 0 }; const f = Math.min(1, dt / 75), dx = x - o.x, dy = y - o.y, l = Math.hypot(dx, dy); if (l > 1) { o.x += dx * f; o.y += dy * f; o.gang += l * f / this.c * 9; if (w === undefined && l > this.c * 0.1) o.ziel = Math.atan2(dy, dx); } else { o.x = x; o.y = y; o.gang = 0; } const z = w === undefined ? o.ziel : w; if (z !== undefined) { let u = (z - o.w) % TAU; if (u > Math.PI) u -= TAU; if (u < -Math.PI) u += TAU; o.w += u * f; } return o; }
    vergiss() { this.wo = {}; this.funken = []; this.blut = []; }
    spritz(p, farbe, n = 16, bleibt = false) { const [x, y] = this.mitte(p); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (0.02 + Math.random() * 0.1) * this.c / 16; this.funken.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v, t: 300 + Math.random() * 400, r: this.c * (0.02 + Math.random() * 0.05), farbe }); } if (bleibt) for (let i = 0; i < 9; i++) this.blut.push([x + (Math.random() - 0.5) * this.c * 0.8, y + (Math.random() - 0.5) * this.c * 0.7, this.c * (0.03 + Math.random() * 0.1)]); }
    /* Lichtkegel in die Maske: aus der Lampe, bis Fels oder jemand im Weg steht */
    kegel(m, S, p, r, x, y, flacker) {
      const e = 14, belegt = new Set([...S.leute.filter(R.da).map((l) => l.p), ...S.dinger.map((d) => d.p)]); let q = NACHBAR[p][r], n = 0; while (q >= 0 && !S.fels[q]) { n++; if (belegt.has(q)) break; q = NACHBAR[q][r]; }
      m.save(); m.translate(x / this.c * e, y / this.c * e); m.rotate(WINKEL[r]); const l = n * e + e * 0.5, gr = m.createLinearGradient(0, 0, Math.max(l, e), 0); gr.addColorStop(0, `rgba(255,255,255,${0.95 * flacker})`); gr.addColorStop(1, `rgba(255,255,255,${0.72 * flacker})`); m.fillStyle = gr;
      m.beginPath(); m.moveTo(e * 0.2, -e * 0.12); if (n) { m.lineTo(e * 0.62, -e * 0.44); m.lineTo(l, -e * 0.47); m.lineTo(l, e * 0.47); m.lineTo(e * 0.62, e * 0.44); } else { m.lineTo(e * 0.55, -e * 0.35); m.lineTo(e * 0.55, e * 0.35); } m.lineTo(e * 0.2, e * 0.12); m.fill(); m.restore();
    }
    male(S, o, t) {
      const g = this.g, c = this.c, dt = Math.min(60, t - this.zeit); this.zeit = t; if (!c) return;
      const k = S.fels.map(Number).join('') + S.ziel.p + c; if (k !== this.schl) { this.schl = k; this.dunkel = stollen(S, c, DUNKEL); this.hell = stollen(S, c, HELL); }
      const h = this.schicht.getContext('2d'), m = this.maske.getContext('2d'), L = R.licht(S), e = 14, orte = {}; h.globalCompositeOperation = 'source-over'; h.drawImage(this.hell, 0, 0); g.globalAlpha = 1; g.drawImage(this.dunkel, 0, 0);
      S.leute.forEach((l, i) => { if (R.da(l)) orte['l' + i] = this.ort('l' + i, l.p, dt, WINKEL[l.dir]); }); for (const d of S.dinger) orte['d' + d.nr] = this.ort('d' + d.nr, d.p, dt);
      /* helles Bild */
      h.fillStyle = '#6d1410'; for (const [x, y, r] of this.blut) { h.beginPath(); h.arc(x, y, r, 0, TAU); h.fill(); } g.fillStyle = '#2a0b0a'; for (const [x, y, r] of this.blut) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      for (const [z, hell] of [[g, false], [h, true]]) { ausgang(z, S, c, hell); for (const l of S.loecher) { const [x, y] = this.mitte(l.p), q = wurf(l.p + 2); z.fillStyle = '#000'; z.beginPath(); for (let i = 0; i < 11; i++) z.lineTo(x + Math.cos(i * 0.571) * c * (0.3 + q() * 0.13), y + Math.sin(i * 0.571) * c * (0.28 + q() * 0.13)); z.fill(); z.strokeStyle = hell ? '#5f5038' : '#2f383c'; z.lineWidth = c * 0.03; z.closePath(); z.stroke(); } }
      for (const d of S.dinger) { const q = orte['d' + d.nr]; wesen(h, d, q.x, q.y, q.w, c, t, true); g.globalAlpha = 0.3; wesen(g, d, q.x, q.y, q.w, c, t, false); g.globalAlpha = 1; }
      /* Maske */
      m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, B * e, H * e); m.globalCompositeOperation = 'lighter'; const flack = (n) => 0.93 + Math.sin(t / 90 + n * 2) * 0.03 + Math.sin(t / 37 + n) * 0.03;
      const hof = (x, y, r, a) => { const q = m.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); m.fillStyle = q; m.fillRect(x - r, y - r, r * 2, r * 2); };
      S.leute.forEach((l, i) => { if (!R.da(l)) return; const q = orte['l' + i]; hof(q.x / c * e, q.y / c * e, e * 0.62, l.an && l.oel > 0 ? 0.5 : 0.16); if (l.an && l.oel > 0) for (const r of l.rund ? [0, 1, 2, 3] : [l.dir]) this.kegel(m, S, l.p, r, q.x, q.y, flack(i) * (l.oel === 1 ? 0.7 + 0.25 * Math.sin(t / 60) : 1)); });
      for (const l of S.lichter) { const [x, y] = this.mitte(l.p); if (l.fackel) { for (const q of R.RUND[l.p]) if (!S.fels[q]) { const [u, v] = this.mitte(q); m.fillStyle = `rgba(255,255,255,${0.75 * flack(q)})`; m.fillRect(u / c * e - e / 2, v / c * e - e / 2, e, e); } hof(x / c * e, y / c * e, e * 1.7, 0.4); } else { hof(x / c * e, y / c * e, e * 0.6, 0.6); this.kegel(m, S, l.p, l.dir, x, y, flack(l.p)); } }
      if (this.blitz > 0) { m.fillStyle = `rgba(255,255,255,${this.blitz})`; m.fillRect(0, 0, B * e, H * e); this.blitz = Math.max(0, this.blitz - dt / 420); }
      h.globalCompositeOperation = 'destination-in'; h.imageSmoothingEnabled = true; h.drawImage(this.maske, 0, 0, this.schicht.width, this.schicht.height); g.drawImage(this.schicht, 0, 0);
      /* immer sichtbar */
      for (const [p, was] of Object.entries(S.kisten)) { const [x, y] = this.mitte(+p); g.globalAlpha = L[p] ? 1 : 0.62; ding(g, was, x, y, c); } g.globalAlpha = 1;
      for (const l of S.lichter) { const [x, y] = this.mitte(l.p); if (l.fackel) { ding(g, 'fackel', x, y, c); for (let i = 0; i < 4; i++) { g.fillStyle = ['#ffd76a', '#f08a2c'][i % 2]; g.globalAlpha = 0.8; g.beginPath(); g.arc(x + c * 0.17 + Math.sin(t / 70 + i * 2) * c * 0.06, y - c * (0.2 + 0.05 * i), c * (0.1 - i * 0.015), 0, TAU); g.fill(); } g.globalAlpha = 1; } else { ding(g, 'lampe', x, y, c); schild(g, String(l.oel), x + c * 0.3, y + c * 0.32, c * 0.8, '#ffdf8a'); } }
      for (const p of S.bomben) { const [x, y] = this.mitte(p); ding(g, 'dynamit', x, y, c); }
      this.zeichen(S, o, t, 'unten');
      for (const l of S.leichen) { const [x, y] = this.mitte(l.p); g.fillStyle = '#6d1410'; g.beginPath(); g.ellipse(x, y + c * 0.1, c * 0.33, c * 0.24, 0.4, 0, TAU); g.fill(); g.fillStyle = '#2b2f30'; g.beginPath(); g.ellipse(x, y, c * 0.28, c * 0.14, 0.6, 0, TAU); g.fill(); g.fillStyle = '#8e9a92'; g.beginPath(); g.arc(x - c * 0.2, y - c * 0.14, c * 0.1, 0, TAU); g.fill(); }
      S.leute.forEach((l, i) => { if (!R.da(l)) return; const q = orte['l' + i]; if (o.dran === i) { g.strokeStyle = '#fff6e2'; g.lineWidth = c * 0.05; g.globalAlpha = 0.65 + 0.35 * Math.sin(t / 260); g.beginPath(); g.arc(q.x, q.y, c * 0.44, 0, TAU); g.stroke(); g.globalAlpha = 1; } mensch(g, l, q.x, q.y, q.w, c, { farbe: o.farben[l.sitz], gang: q.gang }); });
      for (const d of S.dinger) { const q = orte['d' + d.nr], hell = L[d.p]; augen(g, d, q.x, q.y, q.w, c, t, hell ? 0.55 : 1); const zaeh = R.DINGER[d.art].zaeh; if (d.hiebe) for (let i = 0; i < zaeh; i++) { g.fillStyle = i < d.hiebe ? '#c22a1f' : '#e9dfc6'; g.fillRect(q.x + (i - zaeh / 2) * c * 0.15 + c * 0.02, q.y + c * 0.36, c * 0.11, c * 0.07); } if (d.name) { g.font = `700 ${Math.max(12 * c / this.css, c * 0.25)}px Grenze, serif`; g.textAlign = 'center'; g.lineWidth = c * 0.07; g.strokeStyle = '#0b0e10'; g.strokeText(d.name, q.x, q.y - c * 0.3); g.fillStyle = '#c9d2bd'; g.fillText(d.name, q.x, q.y - c * 0.3); } }
      for (const l of S.loecher) { const [x, y] = this.mitte(l.p); schild(g, String(Math.max(1, l.in)), x, y, c, L[l.p] ? '#8f9a9c' : '#ff8a5c', '#000'); }
      { const [x, y] = this.mitte(S.ziel.p); if (S.ziel.schutt > 0) schild(g, String(S.ziel.schutt), x, y, c); else if (S.runde <= S.ziel.ab) schild(g, 'in ' + (S.ziel.ab + 1 - S.runde), x, y, c); }
      this.wasser(S, t); this.zeichen(S, o, t, 'oben');
      this.funken = this.funken.filter((f) => (f.t -= dt) > 0); for (const f of this.funken) { f.x += f.u * dt; f.y += f.v * dt; f.u *= 0.95; f.v *= 0.95; g.fillStyle = f.farbe; g.globalAlpha = Math.min(1, f.t / 200); g.beginPath(); g.arc(f.x, f.y, f.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
    }
    wasser(S, t) {
      const g = this.g, c = this.c, y = S.flut * c, w = this.cv.width, b = R.bald(S);
      if (S.flut < H) { g.fillStyle = '#04141acc'; g.beginPath(); g.moveTo(0, H * c); for (let x = 0; x <= w; x += c / 5) g.lineTo(x, y + Math.sin(x / c * 2.2 + t / 600) * c * 0.05); g.lineTo(w, H * c); g.fill(); g.strokeStyle = '#4f8b93'; g.lineWidth = c * 0.03; for (let r = S.flut; r < H; r++) { g.globalAlpha = r === S.flut ? 0.9 : 0.25; g.beginPath(); for (let x = 0; x <= w; x += c / 5) g.lineTo(x, r * c + Math.sin(x / c * 2.2 + t / 600 + r) * c * 0.05); g.stroke(); } g.globalAlpha = 1; }
      if (b >= 0 && b < S.flut) { g.strokeStyle = '#7fc6cf'; g.globalAlpha = 0.45 + 0.35 * Math.sin(t / 350); g.lineWidth = c * 0.05; g.setLineDash([c * 0.14, c * 0.14]); g.beginPath(); g.moveTo(0, b * c); g.lineTo(w, b * c); g.stroke(); g.setLineDash([]); g.globalAlpha = 0.16; g.fillStyle = '#4f8b93'; g.fillRect(0, b * c, w, c); g.globalAlpha = 1; }
    }
    /* Hinweise: erreichbare Felder, Wurfziele, was im Dunkel passieren wird */
    zeichen(S, o, t, lage) {
      const g = this.g, c = this.c;
      if (lage === 'unten') { if (o.wege) for (let p = 0; p < F; p++) if (o.wege[p] > 0) { const [x, y] = this.mitte(p); if (p === S.ziel.p) { g.strokeStyle = '#fff6e2'; g.lineWidth = c * 0.06; g.globalAlpha = 0.6 + 0.4 * Math.sin(t / 250); g.strokeRect(x - c * 0.44, y - c * 0.44, c * 0.88, c * 0.88); } else { g.fillStyle = o.farbe; g.globalAlpha = 0.9; g.beginPath(); g.arc(x, y, c * 0.1, 0, TAU); g.fill(); g.strokeStyle = '#0b0e10'; g.lineWidth = c * 0.03; g.stroke(); } g.globalAlpha = 1; } return; }
      if (o.ziele) for (const p of o.ziele) { const [x, y] = this.mitte(p); g.strokeStyle = '#ffdf8a'; g.lineWidth = c * 0.06; g.globalAlpha = 0.65 + 0.35 * Math.sin(t / 200); g.strokeRect(x - c * 0.42, y - c * 0.42, c * 0.84, c * 0.84); g.globalAlpha = 1; }
      for (const w of o.drohung || []) { g.strokeStyle = w.farbe; g.lineWidth = c * 0.05; g.setLineDash([c * 0.1, c * 0.1]); g.lineDashOffset = -t / 40 * c / 50; if (w.pfad.length > 1) { g.beginPath(); w.pfad.forEach((p, i) => { const [x, y] = this.mitte(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); } g.setLineDash([]); if (w.p !== undefined) { const [x, y] = this.mitte(w.p), r = c * (0.46 + 0.03 * Math.sin(t / 120)); g.lineWidth = c * 0.07; g.beginPath(); for (let i = 0; i <= 16; i++) { const q = i % 2 ? r * 0.8 : r; g.lineTo(x + Math.cos(i * TAU / 16) * q, y + Math.sin(i * TAU / 16) * q); } g.stroke(); } }
    }
  }
  const einzeln = (art) => { const cv = neu(120, 120), g = cv.getContext('2d'); if (R.DINGER[art]) { g.fillStyle = '#a8946b'; g.beginPath(); g.arc(60, 60, 58, 0, TAU); g.fill(); wesen(g, { art, nr: 1 }, 62, 60, 0, art === 'alter' ? 78 : 96, 0, true); augen(g, { art, nr: 1 }, 62, 60, 0, art === 'alter' ? 78 : 96, 2000, art === 'blind' ? 0 : 0.8); } else ding(g, art, 60, 60, 160); return cv.toDataURL(); };
  window.Bild = { kopf, Feld, einzeln };
})();
