/* Die Badewanne: ein Canvas mit 8 × 8 Feldern, Schaum, Schiffen und allem, was kracht.
   Gezeichnet wird, was in `bild` steht; Animationen ändern bild.feld Schritt für Schritt. */
(() => {
  const R = window.Regeln, { X, Y } = R, INK = Bild.INK;
  const el = document.createElement('canvas'), g = el.getContext('2d'), fest = document.createElement('canvas'), f = fest.getContext('2d');
  const TEMPO = () => window.TESTLAUF || (Wanne.schnell ? 0.55 : 1);
  let B = 0, z = 0, rand = 0, dpr = 1, neu = true;
  /** modus: 'feind' (nur Bekanntes), 'eigen' (Schiffe unter dünnem Schaum), 'bau' (ohne Schaum) */
  let bild = { modus: 'bau', sitz: 0, feld: [], schiffe: [], weg: new Set(), radar: [] };
  let peil = null, zieh = null, teile = [], extra = [];

  const BILDER = {};
  const kahn = (id, i, w) => { const k = id + i + w; if (!BILDER[k]) { BILDER[k] = Bild.alsBild(Bild.schiff(id, i, w)); BILDER[k].onload = () => { neu = true; }; } return BILDER[k]; };
  const torpedo = Bild.alsBild(Bild.zeichen('torpedo').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"'));
  // fester „Zufall“ je Feld, damit der Schaum nicht flackert
  const w = (c, k) => { const s = Math.sin(c * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const mx = (c) => rand + (X(c) + 0.5) * z, my = (c) => rand + (Y(c) + 0.5) * z;
  const rund = (k, x, y, b, h, r) => { k.beginPath(); k.roundRect(x, y, b, h, r); };

  function messen() {
    const r = el.parentElement && el.parentElement.getBoundingClientRect(); if (!r || !r.width) return;
    B = Math.floor(Math.min(r.width, r.height - 9)); dpr = Math.min(3, devicePixelRatio || 1);
    rand = Math.max(11, B * 0.038); z = (B - 2 * rand) / R.N;
    for (const c of [el, fest]) { c.width = B * dpr; c.height = B * dpr; } el.style.width = el.style.height = `${B}px`; neu = true;
  }

  // misst neu, sobald sich der Platz ändert, auch wenn die Leisten darunter erst später gefüllt werden
  const wache = new ResizeObserver(() => messen());
  function einbau(e) { e.append(el); wache.disconnect(); wache.observe(e); messen(); }

  function malSchiff(k, s, i, wrack, x = s.x, y = s.y) {
    const l = R.SCHIFFE[s.id].l;
    k.save(); k.translate(rand + x * z, rand + y * z);
    if (!s.quer) { k.translate(z, 0); k.rotate(Math.PI / 2); }
    if (s.ring && bild.modus !== 'feind') { // Schwimmring rund ums Schiff
      for (const [farbe, br, ab] of [[INK, 0.2, 0], ['#fff', 0.13, 0], ['#ff7a1f', 0.13, 1]]) { rund(k, z * 0.02, z * 0.02, l * z - z * 0.04, z * 0.96, z * 0.46); k.strokeStyle = farbe; k.lineWidth = z * br; if (ab) k.setLineDash([z * 0.3, z * 0.3]); k.stroke(); k.setLineDash([]); }
    }
    const b = kahn(s.id, i, !!wrack); if (b.complete && b.naturalWidth) k.drawImage(b, 0, 0, l * z, z);
    k.restore();
  }
  function stern(k, x, y, r, dreh = 0) {
    for (const [q, farbe] of [[1, '#ff5a1f'], [0.62, '#ffd84a'], [0.26, '#fff']]) {
      k.beginPath(); for (let i = 0; i < 16; i++) { const a = dreh + i * Math.PI / 8, l = r * q * (i % 2 ? 0.58 : 1); k.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } k.closePath(); k.fillStyle = farbe; k.fill();
    }
  }
  function festes() {
    neu = false;
    const { modus, feld, schiffe, weg, sitz } = bild;
    f.setTransform(dpr, 0, 0, dpr, 0, 0); f.clearRect(0, 0, B, B);
    // Wannenrand und Wasser
    rund(f, 0, 0, B, B, rand * 2.1); f.fillStyle = '#c9d6ee'; f.fill();
    rund(f, 0, 0, B, B - 4, rand * 2.1); f.fillStyle = '#fff'; f.fill();
    const u = rand * 0.55, v = f.createLinearGradient(0, 0, 0, B); v.addColorStop(0, '#0f9fbe'); v.addColorStop(0.12, '#1fb9d2'); v.addColorStop(1, '#35cfd9');
    rund(f, u, u, B - 2 * u, B - 2 * u - 4, rand * 1.5); f.fillStyle = v; f.fill();
    f.save(); f.clip();
    f.fillStyle = 'rgba(255,255,255,.13)';
    for (let c = 0; c < R.N * R.N; c++) if ((X(c) + Y(c)) % 2) f.fillRect(rand + X(c) * z, rand + Y(c) * z, z, z);
    // Schiffe
    for (const s of schiffe) {
      if (zieh && zieh.id === s.id) continue;
      const tot = weg.has(s.id);
      if (modus === 'feind' && !tot) continue;
      if (tot) { f.globalAlpha = 0.8; malSchiff(f, s, sitz, true); f.globalAlpha = 1; } else malSchiff(f, s, sitz);
      if (tot) { f.fillStyle = 'rgba(16,140,170,.42)'; for (const c of R.felder(s)) f.fillRect(rand + X(c) * z, rand + Y(c) * z, z, z); }
    }
    if (modus !== 'bau') {
      const schaum = feld.map((q, c) => (q === '.' ? c : -1)).filter((c) => c >= 0);
      if (modus === 'eigen') f.globalAlpha = 0.34;
      // erst alle Schatten, dann alles Weiße: so wächst der Schaum zusammen
      const lage = document.createElement('canvas'), k = modus === 'eigen' ? lage.getContext('2d') : f;
      if (k !== f) { lage.width = fest.width; lage.height = fest.height; k.setTransform(dpr, 0, 0, dpr, 0, 0); }
      for (const [dy, farbe, gr] of [[z * 0.1, '#a3b9ea', 1], [0, '#fff', 1]]) {
        k.fillStyle = farbe;
        for (const c of schaum) {
          rund(k, mx(c) - z * 0.44, my(c) - z * 0.44 + dy, z * 0.88, z * 0.88, z * 0.3); k.fill();
          // Lücken zu den Nachbarn schließen, damit es eine Decke wird
          if (X(c) < R.N - 1 && feld[c + 1] === '.') k.fillRect(mx(c), my(c) - z * 0.36 + dy, z, z * 0.72);
          if (Y(c) < R.N - 1 && feld[c + R.N] === '.') k.fillRect(mx(c) - z * 0.36, my(c) + dy, z * 0.72, z);
          if (X(c) < R.N - 1 && Y(c) < R.N - 1 && feld[c + 1] === '.' && feld[c + R.N] === '.' && feld[c + R.N + 1] === '.') k.fillRect(mx(c), my(c) + dy, z, z);
        }
        for (const c of schaum) for (let i = 0; i < 6; i++) {
          const a = i * 1.047 + w(c, i), d = z * 0.27; k.beginPath(); k.arc(mx(c) + Math.cos(a) * d, my(c) + Math.sin(a) * d + dy, z * (0.26 + w(c, i + 9) * 0.08) * gr, 0, 7); k.fill();
        }
      }
      for (const c of schaum) {
        rund(k, mx(c) - z * 0.44, my(c) - z * 0.44, z * 0.88, z * 0.88, z * 0.24); k.fillStyle = (X(c) + Y(c)) % 2 ? '#e3ebfc' : '#f6f9ff'; k.fill();
        k.strokeStyle = '#c3d2f6'; k.lineWidth = Math.max(1, z * 0.035);
        for (let i = 0; i < 2; i++) { const r = z * (0.07 + w(c, i + 20) * 0.07); k.beginPath(); k.arc(mx(c) + (w(c, i + 30) - 0.5) * z * 0.5, my(c) + (w(c, i + 40) - 0.5) * z * 0.5, r, 0, 7); k.stroke(); }
      }
      if (k !== f) { f.setTransform(1, 0, 0, 1, 0, 0); f.drawImage(lage, 0, 0); f.setTransform(dpr, 0, 0, dpr, 0, 0); }
      f.globalAlpha = 1;
      feld.forEach((q, c) => {
        if (q === 'x' && !schiffe.some((s) => weg.has(s.id) && R.felder(s).includes(c))) {
          if (modus === 'feind') { f.fillStyle = Bild.DUNKEL[sitz]; rund(f, mx(c) - z * 0.4, my(c) - z * 0.4, z * 0.8, z * 0.8, z * 0.2); f.fill(); }
          stern(f, mx(c), my(c), z * 0.4, w(c, 1));
        }
        if (q === 'g') {
          if (modus === 'feind') { f.fillStyle = Bild.TON[sitz]; rund(f, mx(c) - z * 0.42, my(c) - z * 0.42, z * 0.84, z * 0.84, z * 0.2); f.fill(); }
          f.beginPath(); f.arc(mx(c), my(c), z * 0.27, 0, 7); f.fillStyle = '#fff'; f.fill(); f.beginPath(); f.arc(mx(c), my(c), z * 0.14, 0, 7); f.fillStyle = INK; f.fill();
        }
        if (q === 'w') { f.beginPath(); f.arc(mx(c), my(c), z * 0.1, 0, 7); f.strokeStyle = 'rgba(255,255,255,.75)'; f.lineWidth = z * 0.05; f.stroke(); }
      });
      for (const c of bild.frisch || []) { rund(f, mx(c) - z * 0.46, my(c) - z * 0.46, z * 0.92, z * 0.92, z * 0.22); f.strokeStyle = '#ffd400'; f.lineWidth = z * 0.09; f.stroke(); }
      for (const r of R.sicht({ feld, radar: bild.radar, schiffe: [] }).radar) {
        const x0 = Math.max(0, X(r.c) - 1), y0 = Math.max(0, Y(r.c) - 1), x1 = Math.min(R.N, X(r.c) + 2), y1 = Math.min(R.N, Y(r.c) + 2);
        rund(f, rand + x0 * z + 2, rand + y0 * z + 2, (x1 - x0) * z - 4, (y1 - y0) * z - 4, z * 0.3); f.strokeStyle = '#0b9c86'; f.lineWidth = 3; f.setLineDash([7, 5]); f.stroke(); f.setLineDash([]);
        f.beginPath(); f.arc(mx(r.c), my(r.c), z * 0.36, 0, 7); f.fillStyle = '#0b7f70'; f.fill();
        f.fillStyle = '#fff'; f.font = `800 ${z * 0.52}px "Baloo 2"`; f.textAlign = 'center'; f.textBaseline = 'middle'; f.fillText(r.rest, mx(r.c), my(r.c) + z * 0.05);
      }
    }
    f.restore();
  }

  function kreuz(t) {
    const p = peil; if (!p) return; const s = 1 + Math.sin(t / 160) * 0.05;
    g.lineCap = 'round';
    if (p.art === 'torpedo') {
      const l = R.bahn(p.von, p.k), quer = p.von === 'l' || p.von === 'r', vor = p.von === 'l' || p.von === 'o' ? 1 : -1;
      g.fillStyle = 'rgba(255,90,78,.28)'; if (quer) g.fillRect(rand, rand + p.k * z, z * R.N, z); else g.fillRect(rand + p.k * z, rand, z, z * R.N);
      g.strokeStyle = '#ff3b2e'; g.lineWidth = z * 0.12;
      for (let j = 1; j < R.N; j++) { const x = mx(l[j]) + (quer ? vor * ((t / 260) % 1) * z * 0.3 : 0), y = my(l[j]) + (quer ? 0 : vor * ((t / 260) % 1) * z * 0.3), a = z * 0.14; g.beginPath(); if (quer) { g.moveTo(x - a * vor, y - a); g.lineTo(x, y); g.lineTo(x - a * vor, y + a); } else { g.moveTo(x - a, y - a * vor); g.lineTo(x, y); g.lineTo(x + a, y - a * vor); } g.stroke(); }
      malTorpedo(mx(l[0]), my(l[0]), p.von); return;
    }
    const gross = p.art === 'salve' || p.art === 'radar', farbe = p.art === 'radar' || p.art === 'brause' ? '#0b7f70' : p.art === 'aal' ? '#7a4be0' : p.art === 'bombe' ? '#d93a7d' : '#ff3b2e';
    if (p.art === 'bombe') { g.fillStyle = farbe + '66'; g.strokeStyle = farbe; g.lineWidth = 4; for (const c of R.kreuz(p.c)) { rund(g, mx(c) - z * 0.45, my(c) - z * 0.45, z * 0.9, z * 0.9, z * 0.22); g.fill(); g.stroke(); } return; }
    if (gross) {
      const x0 = Math.max(0, X(p.c) - 1), y0 = Math.max(0, Y(p.c) - 1), x1 = Math.min(R.N, X(p.c) + 2), y1 = Math.min(R.N, Y(p.c) + 2);
      rund(g, rand + x0 * z, rand + y0 * z, (x1 - x0) * z, (y1 - y0) * z, z * 0.3); g.fillStyle = farbe + '3a'; g.fill(); g.strokeStyle = farbe; g.lineWidth = 4; g.stroke(); return;
    }
    const x = mx(p.c), y = my(p.c), r = z * 0.44 * s;
    for (const [b, q] of [[z * 0.19, '#fff'], [z * 0.1, farbe]]) {
      g.strokeStyle = q; g.lineWidth = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); g.lineTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); g.stroke(); }
    }
  }
  function malTorpedo(x, y, von) { g.save(); g.translate(x, y); g.rotate({ l: 0, r: Math.PI, o: Math.PI / 2, u: -Math.PI / 2 }[von]); g.drawImage(torpedo, -z * 0.62, -z * 0.62, z * 1.24, z * 1.24); g.restore(); }

  let vorher = 0;
  function takt(t) {
    requestAnimationFrame(takt);
    if (!el.isConnected || !B) return;
    const dt = Math.min(50, t - vorher) / 1000 / TEMPO(); vorher = t;
    if (neu) festes();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, el.width, el.height); g.drawImage(fest, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (bild.modus !== 'feind') { // sanfte Wellen
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.5; g.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const x = rand + ((w(i, 3) * R.N * z + t * 0.006) % ((R.N - 1) * z)), y = rand + (i + 0.7) * z * 1.1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + z * 0.18, y - z * 0.13 * Math.sin(t / 700 + i), x + z * 0.36, y); g.quadraticCurveTo(x + z * 0.54, y + z * 0.13 * Math.sin(t / 700 + i), x + z * 0.72, y); g.stroke(); }
    }
    if (zieh) {
      const s = zieh; g.fillStyle = s.geht ? 'rgba(255,255,255,.55)' : 'rgba(242,61,61,.5)';
      R.felder({ ...s, x: 0, y: 0 }).forEach((c) => { const x = Math.round(s.x) + X(c), y = Math.round(s.y) + Y(c); if (x >= 0 && y >= 0 && x < R.N && y < R.N) { rund(g, rand + x * z + 2, rand + y * z + 2, z - 4, z - 4, z * 0.2); g.fill(); } });
      g.save(); g.shadowColor = 'rgba(20,60,100,.5)'; g.shadowOffsetY = 10 * dpr; malSchiff(g, s, bild.sitz, false, s.x, s.y - 0.12); g.restore();
    }
    kreuz(t);
    extra.forEach((fn) => fn(t));
    teile = teile.filter((p) => (p.t += dt) < p.d);
    for (const p of teile) {
      const q = p.t / p.d, x = p.x + p.vx * p.t, y = p.y + p.vy * p.t + (p.g || 0) * p.t * p.t;
      g.globalAlpha = 1 - q * q; g.beginPath();
      if (p.ring) { g.arc(p.x, p.y, p.r * (0.2 + q), 0, 7); g.strokeStyle = p.f; g.lineWidth = p.b * (1 - q) + 0.5; g.stroke(); } else { g.arc(x, y, Math.max(0.1, p.r * (p.waechst ? 0.6 + q : 1 - q * 0.6)), 0, 7); if (p.hohl) { g.strokeStyle = p.f; g.lineWidth = 2; g.stroke(); } else { g.fillStyle = p.f; g.fill(); } }
    }
    g.globalAlpha = 1;
  }
  requestAnimationFrame(takt);

  // ---------- Animationen ----------
  /** fn(0..1) läuft ms lang mit jedem Bild */
  const lauf = (ms, fn) => new Promise((fertig) => {
    let a = null; const d = ms * TEMPO();
    const s = (t) => { a ??= t; const q = Math.min(1, (t - a) / d); if (q >= 1 || !el.isConnected) { extra.splice(extra.indexOf(s), 1); fertig(); } else fn(q); };
    extra.push(s);
    setTimeout(() => { if (extra.includes(s)) { extra.splice(extra.indexOf(s), 1); fertig(); } }, d + 900); // falls die Seite verdeckt ist
  });
  const streu = (c, n, o) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = z * (o.v || 2) * (0.4 + Math.random()); teile.push({ x: mx(c) + (Math.random() - 0.5) * z * 0.5, y: my(c) + (Math.random() - 0.5) * z * 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.hoch || 0) * z, t: 0, d: (o.d || 0.5) * (0.6 + Math.random() * 0.7), r: z * (o.r || 0.12) * (0.5 + Math.random()), ...o.p, f: Array.isArray(o.f) ? o.f[i % o.f.length] : o.f }); } };
  const platzen = (c) => streu(c, 9, { f: '#fff', v: 1.5, r: 0.16, d: 0.4 });
  const setzen = (c, q) => { if (bild.feld[c] === '.' || bild.feld[c] === 'g') platzen(c); bild.feld[c] = q; neu = true; };
  const ring = (c, farbe, r = 1.1, d = 0.5) => teile.push({ ring: true, x: mx(c), y: my(c), r: z * r, b: z * 0.14, f: farbe, t: 0, d, vx: 0, vy: 0 });
  const kugel = (c) => lauf(330, (q) => {
    const h = (1 - q) * z * 5, x = mx(c) + (1 - q) * z * 1.4, r = z * (0.3 + (1 - q) * 0.35);
    g.fillStyle = 'rgba(20,50,90,.25)'; g.beginPath(); g.ellipse(mx(c), my(c), z * 0.3 * q, z * 0.2 * q, 0, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); g.arc(x, my(c) - h, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.35, my(c) - h - r * 0.35, r * 0.22, 0, 7); g.fill();
  });

  window.Wanne = {
    el, einbau, lauf, setzen, kugel, malTorpedo, mx, my,
    get bild() { return bild; }, zeig(b) { bild = { weg: new Set(), radar: [], ...b }; neu = true; if (!B) messen(); }, neu() { neu = true; },
    get peil() { return peil; }, set peil(p) { peil = p; }, get zieh() { return zieh; }, set zieh(s) { zieh = s; neu = true; },
    /** Bildschirmpunkt in Feldern, mit Nachkommastellen */
    ort(e) { const r = el.getBoundingClientRect(); return { x: (e.clientX - r.left - rand) / z, y: (e.clientY - r.top - rand) / z }; },
    platsch(c) { ring(c, '#fff'); streu(c, 7, { f: ['#fff', '#bdf2f5'], v: 1.6, hoch: 2.4, r: 0.1, d: 0.5, p: { g: z * 5 } }); },
    knall(c) { ring(c, '#ffd84a', 1.6); streu(c, 16, { f: ['#ff5a1f', '#ffd84a', '#fff', '#5b4a72'], v: 4, r: 0.17, d: 0.6 }); el.classList.remove('wackel'); void el.offsetWidth; el.classList.add('wackel'); },
    boing(c) { for (const [q, r] of [['#ff7a1f', 1.5], ['#fff', 1.05]]) ring(c, q, r, 0.7); streu(c, 12, { f: ['#ff7a1f', '#fff'], v: 3.4, r: 0.13, d: 0.6 }); },
    funken(a, b) { return lauf(420, () => { for (const [farbe, br] of [['#7a4be0', 0.2], ['#ffe14d', 0.09]]) { g.beginPath(); g.moveTo(mx(a), my(a)); for (let i = 1; i < 5; i++) g.lineTo(mx(a) + (mx(b) - mx(a)) * i / 5 + (Math.random() - 0.5) * z * 0.5, my(a) + (my(b) - my(a)) * i / 5 + (Math.random() - 0.5) * z * 0.5); g.lineTo(mx(b), my(b)); g.strokeStyle = farbe; g.lineWidth = z * br; g.lineJoin = 'round'; g.stroke(); } }); },
    strahl(c, r) { return lauf(260, (q) => { g.beginPath(); g.arc(mx(c), my(c), z * (r + q) + 1, 0, 7); g.strokeStyle = 'rgba(31,176,216,.8)'; g.lineWidth = z * 0.2 * (1 - q) + 1; g.stroke(); }); },
    sinken(s) { return lauf(650, (q) => { g.save(); const l = R.SCHIFFE[s.id].l / 2, x = rand + (s.x + (s.quer ? l : 0.5)) * z, y = rand + (s.y + (s.quer ? 0.5 : l)) * z; g.translate(x, y); g.rotate(Math.sin(q * 22) * 0.09 * (1 - q)); g.scale(1.14 - q * 0.14, 1.14 - q * 0.14); g.translate(-x, -y); g.globalAlpha = 1 - q * 0.5; malSchiff(g, s, bild.sitz); g.restore(); }); },
    strudel() { return lauf(1300, (q) => { g.globalAlpha = Math.sin(q * Math.PI) * 0.75; g.strokeStyle = '#0b6f93'; g.lineCap = 'round'; g.lineWidth = z * 0.16; for (let a = 0; a < 4; a++) { g.beginPath(); for (let i = 0; i < 26; i++) { const w2 = a * 1.571 + i * 0.16 - q * 9, r = z * (0.3 + i * 0.145); g.lineTo(B / 2 + Math.cos(w2) * r, B / 2 + Math.sin(w2) * r); } g.stroke(); } g.globalAlpha = 1; }); },
    wachsen(l) { l.forEach((c) => { bild.feld[c] = '.'; platzen(c); }); neu = true; },
    blubb(l) { for (const c of l) streu(c, 7, { f: '#fff', v: 0.5, hoch: 1.2, r: 0.14, d: 1.1, p: { hohl: true, waechst: true } }); },
    torpedoAuf(a, b, von) { return lauf(75, (q) => malTorpedo(mx(a) + (mx(b) - mx(a)) * q, my(a) + (my(b) - my(a)) * q, von)); },
    welle(c) { return lauf(900, (q) => { for (const o of [0, 0.33]) { const p = q - o; if (p > 0) { g.globalAlpha = Math.max(0, 1 - p * 1.4); g.beginPath(); g.arc(mx(c), my(c), z * 2.1 * p * 1.4, 0, 7); g.strokeStyle = '#0b9c86'; g.lineWidth = z * 0.14; g.stroke(); g.globalAlpha = 1; } } }); },
  };
})();
