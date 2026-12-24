/* Alles, was auf die Leinwand kommt. Grün geflammte Fliesen, nasser Ton, Hände. */
(() => {
  const F = { tusche: '#16281f', glasur: '#f5f2e6', gruen: '#1f5a40', flamme: '#3f8a5f', ton: ['#7d3f26', '#a95a35', '#cb7b4d', '#e7a87c', '#f7d3b5'] };
  const PI2 = Math.PI * 2;
  const mix = (a, b, f) => { const p = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * f)).join()})`; };
  /** Farbe der Wand: dick ist dunkel, dünn ist blass */
  const tonfarbe = (w) => { const x = Math.max(0, Math.min(3.999, 4 - (w - 0.28) / 0.34)), i = Math.floor(x); return mix(F.ton[i], F.ton[i + 1], x - i); };
  const FARBE = Array.from({ length: 80 }, (_, i) => tonfarbe(i * 0.025));

  /** Geflammte Schlaufen, in einem Zug wie mit dem Malhorn gezogen: eine Welle, die sich überschlägt */
  function flammen(c, x0, y0, b, h, gross, farbe) {
    c.save(); c.strokeStyle = farbe; c.lineCap = c.lineJoin = 'round';
    for (let j = 0, y = y0; y < y0 + h + gross; y += gross * 1.5, j++) {
      for (const [d, br] of [[0, 0.2], [0.27, 0.09], [0.44, 0.05]]) {
        c.lineWidth = gross * br; c.beginPath();
        for (let a = -PI2 * 1.5; a < (b / (gross * 1.7) + 1.5) * PI2; a += 0.22) { const w = 1 + 0.25 * Math.sin(a * 0.31 + j * 2); c.lineTo(x0 + (a / PI2 + (j % 2) * 0.5) * gross * 1.7 - Math.sin(a) * gross * 0.5 * w, y + d * gross - Math.cos(a) * gross * 0.42 * w); }
        c.stroke();
      }
    }
    c.restore();
  }

  function grund(b, h, dpr) {
    const e = document.createElement('canvas'); e.width = b * dpr; e.height = h * dpr; const c = e.getContext('2d'); c.scale(dpr, dpr);
    c.fillStyle = F.glasur; c.fillRect(0, 0, b, h); flammen(c, 0, 0, b, h, Math.max(54, Math.min(b, h) * 0.19), '#dfe8d6');
    return e;
  }

  /** Scheibe von der Seite, Mitte x, Oberkante y, Radius r, Drehwinkel w */
  function scheibe(c, x, y, r, w, unten) {
    const e = r * 0.17;
    c.fillStyle = F.gruen; c.fillRect(0, y + e + 16, x * 2 + 900, unten - y);
    c.fillStyle = mix(F.gruen, F.tusche, 0.45); c.fillRect(x - r * 0.16, y + e, r * 0.32, unten - y);
    c.fillStyle = F.tusche; c.beginPath(); c.ellipse(x, y + 11, r, e, 0, 0, Math.PI); c.lineTo(x - r, y); c.lineTo(x + r, y); c.lineTo(x + r, y + 11); c.fill();
    c.fillStyle = '#6d7f76'; c.beginPath(); c.ellipse(x, y, r, e, 0, 0, PI2); c.fill();
    c.strokeStyle = '#8b9b92'; c.lineWidth = 2;
    for (const f of [0.86, 0.68]) { c.beginPath(); c.ellipse(x, y, r * f, e * f, 0, 0, PI2); c.stroke(); }
    c.fillStyle = '#4c5d55'; for (let i = 0; i < 3; i++) { const a = w + i * PI2 / 3; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.93, y + Math.sin(a) * e * 0.93, 4.5, 2.2, 0, 0, PI2); c.fill(); }
  }

  /** Der Umriss als Pfad. p: [{x: Radius, y: Höhe, s: seitlicher Versatz}] in Pixeln über der Scheibe */
  function pfad(c, x, y, p) {
    const o = p[p.length - 1], u = p[0], k = 0.17;
    c.beginPath(); c.moveTo(x - u.x + u.s, y - u.y);
    for (const q of p) c.lineTo(x - q.x + q.s, y - q.y);
    c.ellipse(x + o.s, y - o.y, o.x, o.x * k, 0, Math.PI, PI2);
    for (let i = p.length - 1; i >= 0; i--) c.lineTo(x + p[i].x + p[i].s, y - p[i].y);
    c.ellipse(x + u.s, y - u.y, u.x, u.x * k, 0, 0, Math.PI); c.closePath();
  }
  function rand(c, x, y, p, wand, farbe) {
    const o = p[p.length - 1], k = 0.17, i = Math.max(1, o.x - wand);
    c.fillStyle = farbe; c.beginPath(); c.ellipse(x + o.s, y - o.y, o.x, o.x * k, 0, 0, PI2); c.fill();
    c.fillStyle = 'rgba(40,16,10,.82)'; c.beginPath(); c.ellipse(x + o.s, y - o.y + wand * 0.1, i, i * k, 0, 0, PI2); c.fill();
  }

  /** Augen und Mund. x, y: Mitte, g: Größe, q: Not, blick: [-1..1, -1..1] */
  function gesicht(c, x, y, g, q, blick, zeit) {
    const angst = Math.max(0, Math.min(1, (q - 0.55) / 0.42)), a = g * (0.3 + 0.13 * angst), ab = g * 0.5;
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = F.tusche; c.fillStyle = F.tusche;
    const zu = angst < 0.3 && zeit % 3.7 < 0.12;
    for (const s of [-1, 1]) {
      if (zu) { c.lineWidth = g * 0.09; c.beginPath(); c.moveTo(s * ab - a * 0.7, 0); c.lineTo(s * ab + a * 0.7, 0); c.stroke(); continue; }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(s * ab, 0, a, 0, PI2); c.fill();
      c.fillStyle = F.tusche; c.beginPath(); c.arc(s * ab + blick[0] * a * 0.45, blick[1] * a * 0.45, a * (0.55 - 0.27 * angst), 0, PI2); c.fill();
      if (angst > 0.25) { c.lineWidth = g * 0.09; c.beginPath(); c.moveTo(s * (ab - a * 0.8), -a * (1.45 + 0.3 * angst)); c.lineTo(s * (ab + a * 0.7), -a * 1.15); c.stroke(); }
    }
    c.lineWidth = g * 0.1; const my = g * 0.62;
    if (q >= 1) { c.fillStyle = '#5e1420'; c.beginPath(); c.ellipse(0, my + g * 0.08, g * 0.2, g * 0.28, 0, 0, PI2); c.fill(); c.stroke(); } else if (angst > 0.35) { c.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12 - 0.5; c.lineTo(u * g * 0.8, my + Math.sin(i * 1.6 + zeit * 14) * g * 0.07 * angst); } c.stroke(); } else { c.beginPath(); c.arc(0, my - g * 0.22, g * 0.32, Math.PI * (0.18 + 0.2 * angst), Math.PI * (0.82 - 0.2 * angst)); c.stroke(); }
    if (angst > 0.6) for (const s of [-1, 1]) { const u = (zeit * 1.6 + (s > 0 ? 0.5 : 0)) % 1; c.fillStyle = `rgba(108,190,230,${1 - u})`; c.beginPath(); c.arc(s * g * (1.05 + u * 0.35), -g * 0.35 - u * g * 0.4 + u * u * g, g * 0.09, 0, PI2); c.fill(); }
    c.restore();
  }

  /** Nasser Topf. t: Topf, m: Pixel je cm, w: Drehwinkel, wackel(i, y) -> Versatz in Pixeln */
  function nass(c, t, x, y, m, w, wackel, q, blick, zeit, mimik = true) {
    const n = t.n, p = []; let s = 0;
    p.push({ x: Topf.aussen(t, 0) * m, y: 0, s: 0 });
    for (let i = 0; i < n; i++) { s += t.h[i]; p.push({ x: Topf.aussen(t, i) * m, y: (s - t.h[i] / 2) * m, s: wackel(i, s) }); }
    p.push({ x: Topf.aussen(t, n - 1) * m, y: s * m, s: wackel(n - 1, s) });
    c.save(); pfad(c, x, y, p); c.lineWidth = 6; c.strokeStyle = F.tusche; c.lineJoin = 'round'; c.stroke(); c.clip();
    const f = (i) => FARBE[Math.max(0, Math.min(79, Math.round(Topf.wand(t, Math.max(0, Math.min(n - 1, i))) / 0.025)))];
    c.fillStyle = f(0); c.fillRect(0, y - 2, 4000, 200);
    let yy = 0;
    for (let i = 0; i < n; i++) { const h = t.h[i]; c.fillStyle = f(i); const r = p[i + 1]; c.fillRect(x - r.x - 40, y - (yy + h) * m - 0.7, r.x * 2 + 80, h * m + 1.4); yy += h; }
    c.fillStyle = f(n - 1); c.fillRect(0, y - s * m - 60, 4000, 61);
    // Drehrillen: kurze Striche, die mit der Scheibe wandern
    c.lineCap = 'round'; c.lineWidth = 2.4;
    for (let i = 2; i < n; i += 3) for (let j = 0; j < 3; j++) {
      const a = ((w * 0.9 + i * 1.7 + j * 2.1) % PI2 + PI2) % PI2; if (a > Math.PI) continue;
      const r = p[i + 1], a2 = Math.min(Math.PI, a + 0.5), ey = r.x * 0.17;
      c.strokeStyle = j ? 'rgba(255,240,220,.34)' : 'rgba(70,25,10,.25)'; c.beginPath();
      for (let k = 0; k <= 4; k++) { const b = a + (a2 - a) * k / 4; c.lineTo(x + r.s - Math.cos(b) * r.x, y - r.y + Math.sin(b) * ey); } c.stroke();
    }
    c.fillStyle = 'rgba(60,20,10,.13)'; c.beginPath(); for (let i = 0; i < p.length; i++) c.lineTo(x + p[i].x * 0.62 + p[i].s, y - p[i].y); c.lineTo(x + 2000, y - s * m); c.lineTo(x + 2000, y + 60); c.lineTo(x + p[0].x * 0.62, y + 60); c.fill();
    c.restore(); rand(c, x, y, p, Topf.wand(t, n - 1) * m, f(n - 1));
    if (mimik) { // das Gesicht sitzt dort, wo am meisten Platz ist, aber nicht am Boden
      let bi = 0, bw = -1; for (let i = 6; i < n - 3; i++) { const ho = p[i + 1].y / (s * m), v = Math.min(p[i + 1].x, p[i].x) * (1 - 0.7 * Math.abs(ho - 0.58)); if (v > bw) { bw = v; bi = i; } }
      const r = p[bi + 1], g = Math.min(r.x * 0.62, s * m * 0.3, 54);
      gesicht(c, x + r.s, y - r.y - g * 0.1 + r.x * 0.1, g, q, blick, zeit);
    }
    return p;
  }

  /** Fertiger, glasierter Topf. u: { h, r[] } in cm; farben: Kerben von unten nach oben, sonst grün geflammt */
  function glasiert(c, u, x, y, m, farben, auf = 1) {
    const n = u.r.length, p = u.r.map((r, i) => ({ x: r * m, y: (i + 0.5) / n * u.h * m, s: 0 })); p.unshift({ x: u.r[0] * m, y: 0, s: 0 }); p.push({ x: u.r[n - 1] * m, y: u.h * m, s: 0 });
    const H = u.h * m;
    c.save(); pfad(c, x, y, p); c.lineWidth = Math.max(3, m * 0.45); c.lineJoin = 'round'; c.strokeStyle = F.tusche; c.stroke(); c.clip();
    c.fillStyle = F.glasur; c.fillRect(x - 900, y - H - 300, 1800, H + 600);
    if (farben) {
      const b = H * 0.86 / farben.length; farben.forEach((f, i) => {
        if (i >= farben.length * auf) return;
        c.fillStyle = Bande.colors[f]; const y1 = y - H * 0.07 - i * b, r = u.r[Math.min(n - 1, Math.floor((i + 0.5) / farben.length * n))] * m, e = r * 0.17;
        c.beginPath(); c.ellipse(x, y1, r + 3, e, 0, Math.PI, 0, true); c.lineTo(x + r + 9, y1 - b); c.ellipse(x, y1 - b * 0.86, r + 9, e, 0, 0, Math.PI); c.fill();
      });
    } else flammen(c, x - 14 * m, y - H - m * 2, 28 * m, H + m * 5, m * 3.3, F.gruen);
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); for (let i = 3; i < p.length - 2; i++) c.lineTo(x - p[i].x * 0.72, y - p[i].y); for (let i = p.length - 3; i >= 3; i--) c.lineTo(x - p[i].x * 0.58, y - p[i].y); c.fill();
    c.fillStyle = 'rgba(10,40,30,.12)'; c.beginPath(); for (const q of p) c.lineTo(x + q.x * 0.66, y - q.y); c.lineTo(x + 900, y - H); c.lineTo(x + 900, y + 90); c.fill();
    c.restore(); rand(c, x, y, p, m * 0.6, F.glasur);
  }

  /** Vorlage als gestrichelte Linie */
  function vorlage(c, u, x, y, m, dick = 3) {
    const n = u.r.length, L = [[u.r[0], 0], ...u.r.map((r, i) => [r, (i + 0.5) / n * u.h]), [u.r[n - 1], u.h]];
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [f, b, d] of [[F.glasur, dick * 2.1, []], [F.tusche, dick, [dick * 2.4, dick * 2.2]]]) {
      c.strokeStyle = f; c.lineWidth = b; c.setLineDash(d); c.beginPath();
      for (const [r, h] of L) c.lineTo(x - r * m, y - h * m);
      for (const [r, h] of L.slice().reverse()) c.lineTo(x + r * m, y - h * m);
      c.stroke();
    }
    c.restore();
  }

  /** Eine Hand in Spielerfarbe, Fingerspitzen bei (x, y), s: -1 links, 1 rechts */
  function hand(c, x, y, s, farbe, g = 1) {
    c.save(); c.translate(x, y); c.scale(s * g, g); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = F.tusche; c.lineWidth = 3.5;
    c.fillStyle = farbe; c.beginPath(); c.moveTo(120, 2); c.lineTo(62, -4); c.lineTo(58, 28); c.lineTo(120, 38); c.fill(); c.stroke();
    c.fillStyle = '#f0c6a4'; c.beginPath(); c.moveTo(64, -8);
    c.bezierCurveTo(48, -20, 26, -18, 8, -11); c.bezierCurveTo(-3, -7, -2, 2, 8, 1); c.lineTo(26, -1);
    c.bezierCurveTo(12, 1, 1, 3, 2, 9); c.bezierCurveTo(4, 14, 14, 12, 27, 9); c.bezierCurveTo(16, 13, 8, 15, 9, 20); c.bezierCurveTo(12, 26, 24, 21, 32, 18);
    c.bezierCurveTo(40, 32, 52, 34, 60, 31); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  function klecks(c, x, y, r, s) {
    const n = 11, p = []; for (let i = 0; i < n; i++) { const a = i / n * PI2, k = r * (1 + 0.2 * Math.sin(i * 2.7 + s) + 0.12 * Math.sin(i * 5 + s * 3)); p.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); }
    c.beginPath(); for (let i = 0; i <= n; i++) { const q = p[i % n], u = p[(i + 1) % n]; if (i) c.quadraticCurveTo(q[0], q[1], (q[0] + u[0]) / 2, (q[1] + u[1]) / 2); else c.moveTo((q[0] + u[0]) / 2, (q[1] + u[1]) / 2); } c.fill();
  }

  window.Malen = { F, grund, scheibe, nass, glasiert, vorlage, hand, klecks, flammen };
})();
