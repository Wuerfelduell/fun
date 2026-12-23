/* Bilder: das Werkstück auf der Schiefertafel, Zeichen der Stationen, das Glühwürmchen. */
(() => {
  const { F, text, linie, kreis } = Hand.zeichen, { STUECK } = Daten;
  const laenge = (T) => T.teile.reduce((a, t) => a + formlaenge(T, t), 0);
  const formlaenge = (T, t) => { const X = FORMEN[T.arb[t.a] && T.arb[t.a].form]; return X ? X.ziel[X.ziel.length - 1][0] : 150; };
  /** Querschnitte entlang des Stücks. fertig: so wie gezeichnet, sonst so weit, wie es ist. */
  function profil(j, T, fertig) {
    const l = [];
    T.teile.forEach((t) => {
      const A = T.arb[t.a], X = FORMEN[A && A.form] || { roh: [11, 11], ziel: [[0, 11, 11], [150, 11, 11]] }, L = X.ziel[X.ziel.length - 1][0];
      let q = Array.from({ length: 40 }, (_, i) => (fertig ? Eisen.zielbei(X.ziel, (i + 0.5) * L / 40) : (j.f && j.f[t.a] && j.f[t.a][i]) || X.roh)); if (t.um) q = [...q].reverse(); l.push(...q.filter((x) => x[0] > 0).map((x) => [x[0], x[1], L / 40]));
    });
    return l;
  }
  const bogenArb = (T) => Object.values(T.arb).find((a) => a.spiel === 'biegen');
  const drallArb = (T) => Object.values(T.arb).find((a) => a.spiel === 'drehen');
  const umlegen = (a, n) => { const o = Array(n).fill(0); a.forEach((w, i) => { const v = i * n / a.length, b = (i + 1) * n / a.length; for (let k = Math.floor(v); k < b && k < n; k++) o[k] += w * (Math.min(k + 1, b) - Math.max(k, v)) / (b - v); }); return o; };
  /** Mittellinie und Breiten in mm. */
  function gestalt(j, T, fertig) {
    const p = profil(j, T, fertig), B = bogenArb(T), n = p.length, L = p.reduce((a, q) => a + q[2], 0), w = T.auge ? Array(n).fill(0) : fertig ? (B ? Hand.winkel(B.boegen, L, n) : Array(n).fill(0)) : j.bogen ? umlegen(j.bogen, n) : Array(n).fill(0), v = T.sicht === 'b' ? 1 : 0;
    const k = Hand.kurve(w, L), b = p.map((q) => q[v]), weg = T.auge && (fertig || (j.fertig && j.fertig.biegen)) ? Math.round(T.auge / L * n) : 0;
    return { p: k.slice(weg), b: b.slice(weg), w: w.slice(weg), ganz: n, weg };
  }
  function umriss(g, s) { const a = [], b = []; let w = 0; for (let i = 0; i < g.p.length; i++) { w += (g.w[i] || 0); const k = g.b[Math.min(i, g.b.length - 1)], k0 = g.b[Math.max(0, i - 1)], h = (k + k0) / 4 * s, x = g.p[i][0] * s, y = g.p[i][1] * s, nx = -Math.sin(w), ny = Math.cos(w); a.push([x - nx * h, y - ny * h]); b.push([x + nx * h, y + ny * h]); } return [a, b]; }

  function tafel(c, w, h) {
    c.fillStyle = '#39426a'; c.fillRect(0, 0, w, h); c.fillStyle = '#262d4c'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(174,181,214,.09)'; c.lineWidth = 1; const r = w / 14; for (let x = r / 2; x < w; x += r) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = r / 2; y < h; y += r) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.strokeStyle = 'rgba(223,228,245,.05)'; c.lineWidth = r * 0.7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-20, h * (0.2 + i * 0.27)); c.quadraticCurveTo(w * 0.5, h * (0.1 + i * 0.3), w + 20, h * (0.26 + i * 0.25)); c.stroke(); }
  }
  function griff(c, T, g, s, da) {
    c.save(); c.globalAlpha = da ? 1 : 0.35; const f = (a) => { c.beginPath(); a(); c.closePath(); if (da) { c.fillStyle = '#7a4e33'; c.fill(); c.strokeStyle = '#a5714a'; c.lineWidth = 2; c.stroke(); } else { c.setLineDash([6, 5]); c.strokeStyle = F.kreide; c.lineWidth = 1.6; c.stroke(); } };
    if (T.griff === 'messer') { f(() => c.roundRect(-62 * s, -11 * s, 100 * s, 22 * s, 8 * s)); if (da) for (const x of [-42, -14, 14]) kreis(c, x * s, 0, 2.6 * s, '#d9b45a'); } else { const x = g.p[Math.round(g.p.length * 0.18)][0] * s; f(() => c.roundRect(x - 11 * s, -34 * s, 22 * s, 130 * s, 6 * s)); }
    c.restore();
  }
  function stueck(c, j, T, g, s, blank, damast) {
    const [a, b] = umriss(g, s), n = a.length - 1, D = j.drall ? umlegen(j.drall, n) : null; let dr = 0;
    c.beginPath(); a.forEach(([x, y]) => c.lineTo(x, y)); [...b].reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10; c.shadowOffsetY = 5; const ys = [...a, ...b].map((q) => q[1]), gr = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); (blank ? ['#dfe4ee', '#aab2c4', '#c9cfdc'] : j.fertig && j.fertig.ober && j.fertig.ober.wahl === 'zink' ? ['#cfd6e2', '#9aa5ba', '#b9c2d3'] : ['#8d96b4', '#6a7393', '#7b84a4']).forEach((f, i) => gr.addColorStop(i / 2, f)); c.fillStyle = gr; c.fill(); c.restore();
    c.save(); c.clip();
    if (D) for (let i = 0; i < n; i++) { const d1 = dr + D[i]; if (Math.abs(D[i]) > 0.02) for (let k = 0; k < 4; k++) { if (Math.cos((dr + d1) / 2 + k * 1.571) < 0) continue; const u = 0.5 + Math.sin(dr + k * 1.571) / 2, v = 0.5 + Math.sin(d1 + k * 1.571) / 2; linie(c, [[a[i][0] + (b[i][0] - a[i][0]) * u, a[i][1] + (b[i][1] - a[i][1]) * u], [a[i + 1][0] + (b[i + 1][0] - a[i + 1][0]) * v, a[i + 1][1] + (b[i + 1][1] - a[i + 1][1]) * v]], 'rgba(20,22,44,.6)', Math.max(1.5, 1.6 * s)); } dr = d1; }
    if (damast) { c.strokeStyle = 'rgba(40,44,70,.75)'; c.lineWidth = 1.3 * s; for (let q = -7; q < 8; q++) { c.beginPath(); for (let x = 0; x <= 200; x += 5) c.lineTo(x * s, (q * 3.4 + Math.sin(x / 11 + q * 0.6) * 3 + Math.sin(x / 27 + q) * 3) * s); c.stroke(); } }
    if (blank && T.soll) { c.fillStyle = 'rgba(255,255,255,.75)'; if (T.griff === 'messer') { c.beginPath(); a.slice(10).forEach(([x, y]) => c.lineTo(x, y)); [...a.slice(10)].reverse().forEach(([x, y]) => c.lineTo(x, y + 4 * s)); c.fill(); } else { const x = a[n][0]; c.fillRect(x - 7 * s, -300, 9 * s, 600); } }
    c.restore();
    if (g.weg) { const x = a[0][0], r = 12 * s, h = Math.max(b[0][1], 14 * s) + 2 * s, q = c.createLinearGradient(x - r, 0, x + r, 0); ['#5a638a', '#aab3cd', '#5a638a'].forEach((f, i) => q.addColorStop(i / 2, f)); c.fillStyle = q; c.beginPath(); c.roundRect(x - r, -h, r * 2, h * 2, 2 * s); c.fill(); }
    c.beginPath(); a.forEach(([x, y]) => c.lineTo(x, y)); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.stroke();
    if (j.fertig && j.fertig.lochen && T.loch) T.loch.forEach((u) => { const q = g.p[Math.max(0, Math.min(n, Math.round(u * g.ganz) - g.weg))]; if (T.griff === 'beil') { c.fillStyle = '#1b2036'; c.beginPath(); c.roundRect(q[0] * s - 9 * s, -15 * s, 18 * s, 30 * s, 6 * s); c.fill(); } else kreis(c, q[0] * s, q[1] * s, 3.6 * s, '#1b2036'); });
  }
  /** Zeichnet den Auftrag j in ein Feld w × h: Kreide zeigt, wie es werden soll, darauf liegt, was schon da ist. */
  function auftrag(cv, j, nur) {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = r.width * d, h = r.height * d; if (!w || !h) return; cv.width = w; cv.height = h;
    const c = cv.getContext('2d'), T = STUECK[j.typ || j.was], ziel = gestalt(j, T, true), ist = gestalt(j, T, nur === 'fertig'); tafel(c, w, h);
    const l = [...ziel.p, ...(nur ? [] : ist.p)], rand = Math.max(...ziel.b) / 2 + 6, gx = T.griff === 'messer' ? 66 : 0, gy = T.griff === 'beil' ? 60 : 0, ring = T.kette && (nur || (j.fertig && j.fertig.schweissen)), X0 = ring ? -20 : Math.min(...l.map((q) => q[0])) - rand - gx, X1 = ring ? 102 : Math.max(...l.map((q) => q[0])) + rand, Y0 = ring ? -10 : Math.min(...l.map((q) => q[1])) - rand - (T.zange ? 26 : 0), Y1 = ring ? 50 : Math.max(...l.map((q) => q[1])) + rand + gy + (T.zange ? 26 : 0);
    const oben = nur ? 0 : 58 * d, unten = nur ? 0 : 8 * d, s = Math.min((w - 24 * d) / (X1 - X0), (h - oben - unten - (nur ? 12 : 6) * d) / (Y1 - Y0), 2.6 * d);
    c.save(); c.translate(w / 2 - (X0 + X1) / 2 * s, oben + (h - oben - unten) / 2 - (Y0 + Y1) / 2 * s);
    const da = j.fertig || {}, blank = nur === 'fertig' ? !!T.soll : !!da.schleifen, zeichne = () => stueck(c, nur === 'fertig' ? { fertig: Object.fromEntries(Object.keys(T.arb).map((k) => [k, { wahl: T.arb[k].wahl && T.arb[k].wahl.gut }])), drall: drallArb(T) ? Array(44).fill(6.283 * 2 / 44) : null } : j, T, ist, s, blank, T.damast && (nur === 'fertig' || (da.ober && da.ober.wahl === 'aetzen')));
    if (T.griff && nur !== 'fertig' && !(da.ober && T.griff === 'messer')) griff(c, T, ziel, s, blank && T.griff === 'beil');
    if (T.griff && nur === 'fertig' && T.griff === 'beil') griff(c, T, ziel, s, true);
    const kreideum = () => { const [a, b] = umriss(ziel, s); linie(c, [...a, ...b.reverse(), a[0]], 'rgba(223,228,245,.75)', 1.6 * d, [7 * d, 5 * d]); };
    if (T.zange) { for (const m of [1, -1]) { c.save(); c.rotate(m * 0.13); c.scale(1, m); c.translate(0, 0); if (m === 1 || da.schenkel2 || nur === 'fertig') zeichne(); if (!nur) kreideum(); c.restore(); } if (da.nieten || nur) { const q = ist.p[Math.round(ist.p.length * 0.3)]; kreis(c, q[0] * s, 0, 9 * s, '#aab2c4'); } } else if (T.kette) { if (nur || da.schweissen) { c.save(); c.translate(0, 0); const e = (x) => { c.beginPath(); c.ellipse(x * s, 20 * s, 29 * s, 18 * s, 0, 0, 7); c.lineWidth = 11 * s; c.strokeStyle = '#7b84a4'; c.stroke(); c.lineWidth = 3 * s; c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke(); }; e(20); if (nur || da.schweissen2) e(62); c.restore(); } if (!nur && !da.schweissen) { zeichne(); kreideum(); } } else { if (da.stahl || nur) zeichne(); if (!nur) kreideum(); }
    if (T.griff === 'messer' && (nur === 'fertig' || da.ober)) griff(c, T, ziel, s, true);
    c.restore();
    if (!nur && !da.stahl) text(c, 'Noch liegt nichts auf der Tafel.', w / 2, h - 18 * d, 15 * d, F.leise, 'center');
  }

  // ---------- Zeichen der Stationen, flach und dick ----------
  const sv = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`, G1 = '#aeb8d8', G2 = '#7d88ad', H = '#b57d50', O = '#ff8a3c', O2 = '#ffc45a';
  const ZEICHEN = {
    lager: sv(`<g transform="rotate(-8 24 24)"><path fill="${G2}" d="M4 30h40v7H4z"/><path fill="${G1}" d="M8 21h36v7H8z"/><path fill="${G2}" d="M3 12h34v7H3z"/><path fill="${O}" d="M37 12h5v7h-5zM3 30h5v7H3z"/></g>`),
    amboss: sv(`<path fill="${G1}" d="M2 14h13v-3h29v10c-6 0-10 2-12 6v5h6v7H14v-7h6v-5c-1-4-4-6-9-6C6 21 3 18 2 14z"/><path fill="${O}" d="M20 5h20v5H20z"/><path fill="${O2}" d="M33 5h7v5h-7z"/>`),
    horn: sv(`<path fill="${G1}" d="M46 14v13H31C18 27 7 25 2 19c5-4 14-5 29-5z"/><path fill="${G2}" d="M30 27h12v14H30z"/><path fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round" d="M18 41V18a7 7 0 0 0-14 0"/>`),
    stock: sv(`<path fill="${G2}" d="M8 8h11v24H8zM29 8h11v24H29zM18 32h12v11H18z"/><path fill="${G1}" d="M6 8h13v6H6zM29 8h13v6H29z"/><path fill="${O}" d="M20 2h8v26h-8z"/><path stroke="#7c2f1c" stroke-width="2" d="M20 9l8-5M20 16l8-5M20 23l8-5"/>`),
    loch: sv(`<path fill="${O}" d="M3 26h42v13H3z"/><circle cx="24" cy="32.500" r="4.500" fill="#1b2036"/><path fill="${G1}" d="M19 4h10v14l-3 8h-4l-3-8z"/><path fill="${G2}" d="M17 3h14v4H17z"/>`),
    schweiss: sv(`<path fill="${O}" d="M24 3c3 8 13 12 13 25a13 13 0 0 1-26 0c0-8 6-10 7-16 3 2 5 4 5 7 2-4 2-10 1-16z"/><path fill="${O2}" d="M24 22c2 4 6 6 6 11a6 6 0 0 1-12 0c0-5 4-7 6-11z"/><path fill="${G1}" d="M2 40h26l-5 6H2zM46 40H31l-5 6h20z"/>`),
    niet: sv(`<path fill="${G2}" d="M3 20h42v8H3z"/><path fill="${G1}" d="M3 28h42v8H3z"/><path fill="${O}" d="M13 20a11 11 0 0 1 22 0zM19 36h10v6H19z"/>`),
    haerte: sv(`<path fill="#4f93c4" d="M8 25h32l-3 20H11z"/><path fill="${G2}" d="M6 22h36v6H6z"/><path fill="${G1}" d="M21 2h7v12h-7z"/><path fill="${O}" d="M21 12h7v10h-7z"/><path fill="none" stroke="#dfe4f5" stroke-width="2.500" stroke-linecap="round" d="M12 17c-3-4 3-5 0-10M37 17c-3-4 3-5 0-10"/>`),
    anlass: sv(`<path fill="#d8c25c" d="M4 14h11v12H4z"/><path fill="#a6643f" d="M14 14h9v12h-9z"/><path fill="#7a468c" d="M22 14h9v12h-9z"/><path fill="#3f66c4" d="M30 14h8l7 12H30z"/><path fill="${O}" d="M6 29h34v12H6z"/>`),
    schleif: sv(`<circle cx="22" cy="27" r="17" fill="${G1}"/><circle cx="22" cy="27" r="5" fill="#1b2036"/><path fill="${G2}" d="M9 40h26v5H9z"/><path stroke="${O2}" stroke-width="3" stroke-linecap="round" d="M33 11l9-7M37 17l9-3M29 8l4-6"/>`),
    ober: sv(`<path fill="${H}" d="M31 4l11 11-14 13-10-10z"/><path fill="${G2}" d="M18 18l10 10-5 5-10-10z"/><path fill="#e7dcc0" d="M13 23l10 10C18 42 10 43 4 43c2-4 1-14 9-20z"/>`),
    pruef: sv(`<path fill="${G1}" d="M3 10h42v8H3zM3 18h9l-4 18H3zM22 18h9v18h-4z"/><path stroke="#1b2036" stroke-width="2" d="M16 10v4M21 10v4M26 10v4M31 10v4M36 10v4M41 10v4"/>`),
  };
  /** Das Glühwürmchen mit Hammer. */
  const WURM = '<g><circle cx="58" cy="138" r="40" fill="#c9f24b" opacity=".28"/><circle cx="58" cy="138" r="29" fill="#c9f24b"/><circle cx="84" cy="122" r="27" fill="#8a6bd1"/><circle cx="108" cy="103" r="28" fill="#9b7de0"/><circle cx="130" cy="74" r="38" fill="#ad91ee"/><path d="M40 128q8-8 18-8" fill="none" stroke="#f4ffc9" stroke-width="7" stroke-linecap="round"/><path d="M96 58c0-24 16-36 36-36s37 13 36 36z" fill="#5b4632"/><path d="M88 58q44-12 88 0l-3 9q-41-11-82 0z" fill="#7a5f44"/><g fill="#2b1145"><circle cx="122" cy="80" r="6.500"/><circle cx="148" cy="80" r="6.500"/></g><path d="M122 96q13 11 27-1" fill="none" stroke="#2b1145" stroke-width="5.500" stroke-linecap="round"/></g>';
  window.Bilder = { auftrag, tafel, ZEICHEN, WURM, wurm: (kl = '') => `<svg class="wurm ${kl}" viewBox="8 8 200 184" aria-hidden="true">${WURM}<g transform="translate(26 6) rotate(30 150 130)"><path d="M144 104h11v66h-11z" fill="#b57d50"/><path d="M128 88h44v24h-44z" fill="#aeb8d8"/><path d="M164 88h8v24h-8z" fill="#dfe4f5"/></g><circle cx="164" cy="146" r="11" fill="#9b7de0"/></svg>` };
})();
