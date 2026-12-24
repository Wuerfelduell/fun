/* Die Bühne: zeigt das Gerüst, biegt es nach den gerechneten Werten, lässt es schwanken und einstürzen. */
const Buehne = (() => {
  const St = Statik, TAU = Math.PI * 2, UEBER = 15, STRASSE = 52; /* UEBER: so stark wird die Biegung übertrieben gezeigt */
  const cv = document.getElementById('bild'), c = cv.getContext('2d');
  let W = 300, H = 300, dpr = 1, m = { x: 0, y: 0, s: 20 }, hausbild = null, B = null, zeit = 0, letzt = 0, halt = false, warter = [];
  const api = { mal: 1, get B() { return B; }, get m() { return m; }, get W() { return W; }, get H() { return H; } };

  function mass() {
    const r = cv.parentElement.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(200, r.height); dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (!B) return; const F = B.hoch.length, E = Math.max(...B.hoch);
    m.s = Math.min((W - 40) / (F * 2.5 + 0.4), (H - STRASSE - 26) / (E * 2 - 0.4), 46); m.x = (W - F * 2.5 * m.s) / 2; m.y = H - STRASSE;
    hausbild = Malen.haus(W, H, dpr, m, B.art, B.hoch, B.boden);
  }
  addEventListener('resize', mass);

  api.start = (o) => { B = { lam: 9, von: new Map(), nach: new Map(), t0: -9, sel: null, zug: [0, 0], koerper: [], staub: [], flug: [], ansage: null, geister: null, wahl: null, wind: null, lehnt: null, klopf: null, farbe: '#fff', beute: null, bander: null, wackel: 0, ...o, lasten: o.lasten.map((q) => ({ ...q, fx: q.x, fe: q.e })) }; mass(); };
  const weichU = (v) => { const l = Math.hypot(v[0], v[1]) * m.s * UEBER, g = 26 * Math.tanh(l / 26); return l > 0.01 ? [v[0] * m.s * UEBER * g / l, -v[1] * m.s * UEBER * g / l] : [0, 0]; };
  /** neues Gleichgewicht: das Gerüst schwingt dorthin, je knapper die Sicherheit, desto langsamer und weiter */
  api.ruhe = (erg, teile) => {
    const jetzt = new Map(); for (const k of B.nach.keys()) jetzt.set(k, versatz(k, true));
    if (teile) B.teile = teile.slice(); B.von = jetzt; B.nach = new Map(); for (const [k, v] of erg.u) B.nach.set(k, weichU(v)); B.t0 = zeit; B.lam = erg.ok ? erg.lam : 1; B.kraft = erg.kraft;
  };
  function versatz(k, ohne) {
    const z = B.nach.get(k), a = B.von.get(k), t = zeit - B.t0, w = TAU * 1.7 * Math.sqrt(Math.max(0.05, 1 - 1 / B.lam)), d = Math.exp(-t * (0.9 + w * 0.12)), q = z || [0, 0], p = a || q, f = z ? d * Math.cos(w * t) : 1;
    let x = q[0] + (p[0] - q[0]) * f, y = q[1] + (p[1] - q[1]) * f;
    if (!ohne) {
      const r = Math.floor(k / St.BREIT), h = r / (Math.max(...B.hoch) * 2), eng = Math.max(0, Math.min(1, (1.75 - B.lam) / 0.75));
      x += Math.sin(zeit * (2.6 - eng * 1.3)) * h * (0.35 + eng * 6);
      if (B.wind) x += B.wind * h * (5 + Math.sin(zeit * 9) * 2.5);
      if (B.lehnt) { const v = B.lehnt.u.get(k), g = Math.min(1, (zeit - B.lehnt.t) / 0.7); if (v) { x += v[0] * g * g * g * 34; y -= v[1] * g * g * g * 34; } }
    }
    return [x, y];
  }
  const punkt = (k) => { const [x, y] = St.ort(k), v = versatz(k); return [m.x + x * m.s + v[0], m.y - y * m.s + v[1]]; };
  function punkte(p) {
    let r; if (p.t === 'A') r = [punkt(St.key(p.x, p.e * 2))]; else { const s = St.staebe(p); r = s.length > 1 ? [punkt(s[0][0]), punkt(s[0][1]), punkt(s[1][1])] : [punkt(s[0][0]), punkt(s[0][1])]; }
    if (B.klopf && B.klopf.id === p.id) { const t = zeit - B.klopf.t, a = B.klopf.w * Math.exp(-t * 7) * Math.sin(t * 62), l = r.length > 1 ? Math.hypot(r[r.length - 1][0] - r[0][0], r[r.length - 1][1] - r[0][1]) : 1, n = r.length > 1 ? [-(r[r.length - 1][1] - r[0][1]) / l * a, (r[r.length - 1][0] - r[0][0]) / l * a] : [a, 0]; r = r.map((q) => [q[0] + n[0], q[1] + n[1]]); }
    if (B.sel && B.sel.id === p.id) r = r.map((q) => [q[0] + B.zug[0], q[1] + B.zug[1]]);
    return r;
  }
  api.punkte = punkte;
  const abst = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0.12, Math.min(0.88, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
  /** nächstliegende Teile zu einem Punkt, nahe zuerst */
  api.nahe = (x, y, liste, weit = 26) => liste.map((p) => { const q = punkte(p); return { p, d: q.length === 1 ? Math.hypot(x - q[0][0], y - q[0][1]) - 5 : q.length === 3 ? Math.min(abst(x, y, q[0], q[1]), abst(x, y, q[1], q[2])) : abst(x, y, q[0], q[1]) }; }).filter((o) => o.d < weit).sort((a, b) => a.d - b.d).map((o) => o.p);
  api.feld = (x, e) => [m.x + (x + 0.5) * 2.5 * m.s, m.y - e * 2 * m.s];
  api.klopf = (p, w) => { B.klopf = { id: p.id, t: zeit, w }; };
  api.warte = (ms) => new Promise((r) => warter.push({ t: zeit + ms / 1000, r }));
  api.ausWarten = () => { warter = []; };
  api.pause = (p) => { halt = p; };

  /** Teil fliegt auf den Laster */
  api.nimm = (p) => { const q = punkte(p); B.teile = B.teile.filter((o) => o.id !== p.id); B.flug.push({ p, q, t: zeit }); B.zug = [0, 0]; B.sel = null; };
  const mitteTeil = (q) => [(q[0][0] + q[q.length - 1][0]) / 2, (q[0][1] + q[q.length - 1][1]) / 2];
  function loslassen(p, wild) {
    const q = punkte(p), z = mitteTeil(q); B.teile = B.teile.filter((o) => o.id !== p.id);
    B.koerper.push({ p, q: q.map((o) => [o[0] - z[0], o[1] - z[1]]), x: z[0], y: z[1], a: 0, vx: (Math.random() - 0.5) * 90 * wild, vy: -Math.random() * 60 * wild, va: (Math.random() - 0.5) * 5 * wild, boden: m.y + 4 + Math.random() * 24, t: zeit });
  }
  /** Einsturz zeigen: erst neigt sich, was nachgibt, dann fällt es */
  api.stuerze = async (r) => {
    const n = r.fall.flat().length, wild = n >= Regeln.GROSS ? 1 : 0.5;
    for (let i = 0; i < r.fall.length; i++) {
      const w = r.fall[i];
      if (w.modus && !i) { let g = 0; for (const v of w.modus.values()) g = Math.max(g, Math.hypot(v[0], v[1])); const u = new Map(); for (const [k, v] of w.modus) u.set(k, [v[0] / g, v[1] / g]); B.lehnt = { u, t: zeit }; Ton.spiel('knarz', 3); B.schreck = true; await api.warte(700); }
      if (n >= Regeln.GROSS && !i) Ton.spiel('krach'); else if (!i) Ton.spiel('klirr');
      const oben = w.slice().sort((a, b) => b.e - a.e); for (let j = 0; j < oben.length; j++) { loslassen(oben[j], wild); if (j % 5 === 4) await api.warte(28); }
      for (const q of B.lasten.slice()) if (r.stuerzt.some((s) => s.id === q.id) && w.some((p) => p.t === 'B' && p.x === q.x && p.e === q.e)) abstuerzen(q);
      B.lehnt = null; await api.warte(90);
    }
    for (const q of B.lasten.slice()) if (r.stuerzt.some((s) => s.id === q.id)) abstuerzen(q);
    B.lehnt = null;
  };
  function abstuerzen(q) { const [x, y] = ortLast(q); B.lasten = B.lasten.filter((o) => o !== q); Ton.spiel('schrei'); B.koerper.push({ last: q.wer, x, y: y - 16, a: 0, vx: (Math.random() - 0.5) * 60, vy: -120, va: (Math.random() - 0.5) * 7, boden: m.y + 14 + Math.random() * 14, t: zeit }); }
  api.staub = (x, y, n) => { for (let i = 0; i < n; i++) B.staub.push({ x: x + (Math.random() - 0.5) * 30, y, r: 5 + Math.random() * 12, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 40, t: zeit, d: 0.6 + Math.random() * 0.8 }); };
  function ortLast(q) {
    const x = m.x + (q.fx + 0.5) * 2.5 * m.s, y = m.y - q.fe * 2 * m.s, a = B.nach.has(St.key(q.x, q.e * 2)) ? versatz(St.key(q.x, q.e * 2)) : [0, 0], b = B.nach.has(St.key(q.x + 1, q.e * 2)) ? versatz(St.key(q.x + 1, q.e * 2)) : [0, 0];
    return [x + (a[0] + b[0]) / 2, y + (a[1] + b[1]) / 2 - 5];
  }
  api.geh = async (id, x, e, dauer = 700) => { const q = B.lasten.find((l) => l.id === id); if (!q) return; const a = [q.fx, q.fe], t = zeit; q.x = x; q.e = e; q.geh = true; while (zeit - t < dauer / 1000) { const f = Math.min(1, (zeit - t) / dauer * 1000); q.fx = a[0] + (x - a[0]) * f; q.fe = a[1] + (e - a[1]) * f; await api.warte(1); } q.fx = x; q.fe = e; q.geh = false; };
  api.komm = async (q, vonUnten) => { const l = { ...q, fx: q.x, fe: vonUnten ? 0 : Math.max(...B.hoch) + 0.2, haengt: !vonUnten }; B.lasten.push(l); await api.geh(l.id, q.x, q.e, vonUnten ? 380 + q.e * 160 : 900); l.haengt = false; };
  api.leer = () => { B.koerper = []; B.staub = []; };

  function zeichne() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); if (!B) return;
    c.drawImage(hausbild, 0, 0, W, H);
    const ord = { D: 0, B: 1, S: 3, G: 4, A: 5 }, teile = B.teile.slice().sort((a, b) => ord[a.t] - ord[b.t]), band = (p) => (B.bander ? B.bander[p.id] : undefined), puls = 0.5 + 0.5 * Math.sin(zeit * 5);
    /* Fußplatten */
    c.fillStyle = Malen.T; for (const p of B.teile) if (p.t === 'S' && p.e === 0) { const q = punkte(p)[0]; c.fillRect(q[0] - 8, q[1] - 1, 16, 5); }
    if (B.geister) { c.setLineDash([5, 5]); c.lineCap = 'butt'; for (const p of B.geister) { const q = punkte(p); if (p.t === 'A') { c.lineWidth = 2; c.strokeStyle = Malen.T; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(q[0][0], q[0][1], 9, 0, TAU); c.fill(); c.stroke(); } else { c.strokeStyle = 'rgba(31,42,68,.55)'; c.lineWidth = 7; Malen.linie(c, ...q[0], ...q[q.length - 1]); c.strokeStyle = '#fff'; c.lineWidth = 4; Malen.linie(c, ...q[0], ...q[q.length - 1]); } } c.setLineDash([]); }
    let i = 0; const male = (bis) => { for (; i < teile.length && ord[teile[i].t] < bis; i++) { const p = teile[i]; if (B.sel && B.sel.id === p.id) continue; c.globalAlpha = B.lose && B.lose.has(p.id) ? 0.5 : 1; Malen.teil(c, p.t, punkte(p), { band: band(p) }); c.globalAlpha = 1; } };
    male(2);
    for (const s of B.soll || []) if (!B.lasten.some((q) => q.id === s.id)) { const [x, y] = api.feld(s.x, s.e); c.save(); c.translate(x, y - 5); c.globalAlpha = 0.9; c.fillStyle = '#fff'; Malen.eck(c, -24, -44, 48, 40, 8); c.fill(); c.strokeStyle = Malen.T; c.setLineDash([4, 4]); c.lineWidth = 2; c.stroke(); c.setLineDash([]); c.translate(0, -7); c.scale(0.86, 0.86); Malen.last(c, s.wer, { zeit: 0 }); c.restore(); }
    const g = Math.min(1.15, m.s / 27);
    for (const q of B.lasten) { const [x, y] = ortLast(q); if (q.haengt) { c.strokeStyle = Malen.T; c.lineWidth = 2; Malen.linie(c, x, -4, x, y - 34 * g); } c.save(); c.translate(x, y); c.scale(g, g); Malen.last(c, q.wer, { angst: B.schreck || B.lehnt || B.lam < 1.12 ? 2 : B.lam < 1.6 ? 1 : 0, geh: q.geh, arme: !!B.lehnt || (B.lam < 1.12 && !q.geh), zeit: zeit + q.id }); c.restore(); }
    male(9);
    if (B.sel) { const p = B.sel, q = punkte(p); c.lineCap = 'round'; c.strokeStyle = B.farbe; c.globalAlpha = 0.95; if (q.length === 1) { c.fillStyle = '#fff'; c.beginPath(); c.arc(...q[0], 15, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); } else { c.lineWidth = 19; c.strokeStyle = B.farbe; Malen.linie(c, ...q[0], ...q[q.length - 1]); c.lineWidth = 14; c.strokeStyle = '#fff'; Malen.linie(c, ...q[0], ...q[q.length - 1]); } c.globalAlpha = 1; Malen.teil(c, p.t, q, { band: band(p) }); }
    /* Ansage: was gleich passiert */
    const a = B.ansage;
    if (a && a.art === 'geht') { const q = B.lasten.find((l) => l.id === a.id); if (q) { const [x, y] = ortLast(q), [zx, zy] = api.feld(a.x, a.e), dx = zx - x, dy = zy - y, l = Math.hypot(dx, dy), n = 18 * g, yo = y - 20 * g; const w = 0.72 + 0.25 * Math.abs(dy) / l; Malen.pfeil(c, x + dx / l * n, yo + dy / l * n, x + dx * w, yo + dy * w, Malen.T); } }
    if (a && a.art === 'kommt') { const [x, y] = api.feld(a.x, a.e), o = 50 * g + Math.sin(zeit * 1.6) * 2; c.strokeStyle = Malen.T; c.lineWidth = 2; Malen.linie(c, x, -4, x, o - 36 * g); c.save(); c.translate(x, o); c.scale(g, g); Malen.last(c, a.wer, { zeit, angst: 1 }); c.restore(); if (y - o > 34) Malen.pfeil(c, x, o + 7, x, Math.min(y - 12, o + 34), Malen.T); c.strokeStyle = Malen.T; c.lineWidth = 2.5; c.setLineDash([5, 4]); Malen.eck(c, x - 22 * g, y - 42 * g, 44 * g, 36 * g, 7); c.stroke(); c.setLineDash([]); }
    if ((a && a.art === 'wind') || B.wind) { const r = B.wind ? Math.sign(B.wind) : a.r, st = B.wind ? 1 : 0.5; for (let k = 0; k < 5; k++) { const f = ((zeit * (B.wind ? 1.5 : 0.35) + k * 0.23) % 1), x = r > 0 ? -60 + f * (W + 90) : W + 60 - f * (W + 90), y = H * (0.12 + k * 0.13); c.strokeStyle = '#fff'; c.globalAlpha = 0.9 * st * Math.sin(f * Math.PI); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 50, y); c.lineTo(x, y); c.arc(x, y - 7, 7, Math.PI / 2, r > 0 ? -Math.PI * 0.8 : Math.PI * 1.8, r > 0); c.stroke(); } c.globalAlpha = 1; if (!B.wind) { const x = r > 0 ? 26 : W - 26; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, 26, 19, 0, TAU); c.fill(); Malen.pfeil(c, x - r * 9, 26, x + r * 8, 26, Malen.T); } }
    if (B.wahl) for (const w of B.wahl) { const [x, y] = api.feld(w.x, w.e); c.fillStyle = '#fff'; c.strokeStyle = Malen.T; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 22, 13 + puls * 3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = Malen.T; c.beginPath(); c.moveTo(x - 6, y - 25); c.lineTo(x + 6, y - 25); c.lineTo(x, y - 16); c.fill(); }
    if (B.beute) Malen.laster(c, W - 4 + (B.laster || 0), H - 5, B.farbe, B.beute, B.wackel);
    for (const k of B.koerper) { c.save(); c.translate(k.x, k.y); c.rotate(k.a); if (k.last) { c.translate(0, 16 * g); c.scale(g, g); Malen.last(c, k.last, { angst: k.liegt ? 1 : 2, arme: !k.liegt, zeit }); } else Malen.teil(c, k.p.t, k.q, { band: band(k.p) }); c.restore(); if (k.last && k.liegt && Malen.MENSCH[k.last]) for (let j = 0; j < 3; j++) { const w = zeit * 4 + j * 2.1; c.fillStyle = '#ffd23f'; c.strokeStyle = Malen.T; c.lineWidth = 1; c.beginPath(); c.arc(k.x + Math.cos(w) * 14, k.y - 28 * g + Math.sin(w) * 4, 3, 0, TAU); c.fill(); c.stroke(); } }
    for (const s of B.staub) { const f = (zeit - s.t) / s.d; c.globalAlpha = 0.6 * (1 - f); c.fillStyle = '#f3ead9'; c.beginPath(); c.arc(s.x, s.y, s.r * (1 + f), 0, TAU); c.fill(); } c.globalAlpha = 1;
    for (const f of B.flug) { const t = Math.min(1, (zeit - f.t) / 0.45), z = mitteTeil(f.q), x = z[0] + (W - 76 - z[0]) * t, y = z[1] + (H - 30 - z[1]) * t - Math.sin(t * Math.PI) * 50, w = Math.atan2(f.q[f.q.length - 1][1] - f.q[0][1], f.q[f.q.length - 1][0] - f.q[0][0]); let d = -w; while (d > Math.PI / 2) d -= Math.PI; while (d < -Math.PI / 2) d += Math.PI; c.save(); c.translate(x, y); c.rotate(d * t); Malen.teil(c, f.p.t, f.q.map((o) => [o[0] - z[0], o[1] - z[1]]), { band: B.farbe }); c.restore(); }
  }
  function bewege(dt) {
    for (const k of B.koerper) { if (k.liegt) continue; k.vy += 900 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.a += k.va * dt; if (k.y > k.boden) { k.y = k.boden; if (k.vy > 160) { api.staub(k.x, k.boden, 2); k.vy *= -0.28; k.vx *= 0.6; k.va *= 0.5; } else { k.liegt = true; if (k.last) k.a = 0; else { const q = k.q, w = Math.atan2(q[q.length - 1][1] - q[0][1], q[q.length - 1][0] - q[0][0]); k.a = Math.round((k.a + w) / Math.PI) * Math.PI - w + (Math.random() - 0.5) * 0.25; } } } }
    if (B.koerper.length && B.raeumt) B.koerper = B.koerper.filter((k) => !k.liegt || zeit - k.t < 3.5);
    B.staub = B.staub.filter((s) => zeit - s.t < s.d); for (const s of B.staub) { s.x += s.vx * dt; s.y += s.vy * dt; }
    B.flug = B.flug.filter((f) => { if (zeit - f.t < 0.45) return true; B.wackel = 0.4; return false; }); B.wackel = Math.max(0, B.wackel - dt);
  }
  function bild(t) {
    const dt = Math.min(0.05, (t - letzt) / 1000 || 0); letzt = t;
    if (!halt) { const n = Math.ceil(api.mal); for (let i = 0; i < n; i++) { zeit += dt * api.mal / n; if (B) bewege(dt * api.mal / n); const f = warter.filter((w) => w.t <= zeit); if (f.length) { warter = warter.filter((w) => w.t > zeit); f.forEach((w) => w.r()); } } zeichne(); }
    requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);
  return api;
})();
