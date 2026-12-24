/* Ablauf und Bedienung: Menü, „Haare lassen“ (gegeneinander), Salon (allein oder gemeinsam reihum) */
(() => {
  const H = Haar, R = Regeln, M = Malen, $ = (i) => document.getElementById(i), FARBE = Bande.colors, NAME = Bande.names, SCHRIFT = ['#fff', '#fff', '#2b1145', '#fff', '#2b1145', '#2b1145'];
  const NUR_TROCKEN = 2, STUFEN = [50, 72, 88], BOTS = ['Figaro', 'Locke'];
  let alt = {}; try { alt = JSON.parse(localStorage.getItem('kahlschlag.v1')) || {}; } catch (e) { /* ohne Speicher */ }
  const SP = Object.assign({ sterne: {}, stufe: 2, ton: true, lauf: null }, alt); Ton.aus = !SP.ton;
  const sichern = () => { try { localStorage.setItem('kahlschlag.v1', JSON.stringify(SP)); } catch (e) { /* ohne Speicher */ } };
  let leute = Bande.players || 1;

  /* G: alles, was gerade zu sehen ist */
  const G = { art: 'menue', kopf: null, seed: 1, phase: '', tool: 'schere', auf: 0, a: null, b: null, flug: [], tropfen: [], haufen: [], stimmung: 'ruhig', bis: 0, pflaster: [], unruhe: '', auf0: 0, umhang: '#f4f1e6' };
  let zeit = 0, letzte = 0, halt = false, warte = [];
  const nach = (s, fn) => warte.push([zeit + s, fn]);
  const bild = $('bild'), cx = bild.getContext('2d'); let B = 0, HO = 0, mass = 1, mx = 0, my = 0, hinten = null, dpr = 1, scharf = 2.5, traege = 0;

  function groesse() {
    const r = $('raum').getBoundingClientRect(); if (!r.width || !r.height) return; dpr = Math.min(scharf, devicePixelRatio || 1); B = r.width; HO = r.height; bild.width = B * dpr; bild.height = HO * dpr;
    mass = Math.min(B / 348, HO / (G.phase === 'ergebnis' || G.art === 'menue' ? 330 : 404)); mx = B / 2; my = 170 * mass + Math.max(0, HO - 404 * mass) * 0.3;
    hinten = document.createElement('canvas'); hinten.width = bild.width; hinten.height = bild.height; const c = hinten.getContext('2d'); c.scale(dpr, dpr); M.wand(c, B, HO, mass, mx, my); zeichne();
  }
  new ResizeObserver(groesse).observe($('raum'));

  const pose = () => (G.unruhe && (G.phase === 'ziel' || G.phase === 'schnitt') ? M.regung(G.unruhe, zeit) : { x: 0, y: 0, r: 0, laut: '' });
  const welt = (px, py) => [(px - mx) / mass, (py - my) / mass];
  const imKopf = (q, p) => { const x = q[0] - p.x, y = q[1] - 80 - p.y, c = Math.cos(-p.r), s = Math.sin(-p.r); return [x * c - y * s, x * s + y * c + 80]; };
  const ausKopf = (q, p) => { const y = q[1] - 80, c = Math.cos(p.r), s = Math.sin(p.r); return [q[0] * c - y * s + p.x, q[0] * s + y * c + 80 + p.y]; };

  function zeichne() {
    if (!hinten) return; const c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(hinten, 0, 0); c.setTransform(dpr * mass, 0, 0, dpr * mass, mx * dpr, my * dpr); if (!G.kopf) return;
    const p = G.frost || pose(), ziel = G.phase === 'ziel', stimmung = zeit < G.bis ? G.stimmung : G.grund || 'ruhig';
    let blick = [Math.sin(zeit * 0.7) * 0.5, 0.1]; if (G.b) { const d = Math.hypot(G.b[0], G.b[1]) || 1; blick = [G.b[0] / d, G.b[1] / d]; }
    M.person(c, G.kopf, { umhang: G.umhang, stimmung, blick, blinzelt: zeit % 3.7 < 0.13, pose: p, pflaster: G.pflaster, farbe: G.farbe, darauf: (c2) => {
      if (ziel || G.phase === 'schnitt') M.wunschlinie(c2, G.kopf, zeit);
      if (G.zeigen) for (const s of G.kopf.st) if (s.zeig && (s.u === 'kurz' || (G.art === 'salon' && s.u === 'lang'))) { const e = H.sichtbar(s, G.kopf.w), q = s.pts[Math.min(s.pts.length - 1, Math.round(e / H.SCHRITT))]; if (s.u === 'kurz') { c2.beginPath(); c2.moveTo(q[0] - 5, q[1] - 5); c2.lineTo(q[0] + 5, q[1] + 5); c2.moveTo(q[0] + 5, q[1] - 5); c2.lineTo(q[0] - 5, q[1] + 5); M.strich(c2, '#fff', 6); M.strich(c2, G.art === 'streit' && s.wer >= 0 ? FARBE[s.wer] : '#c5233f', 3.4); M.strich(c2, '#2b1145', 1); } else { M.bogen(c2, q[0], q[1], 4, 4); M.fuell(c2, '#ffc400'); M.strich(c2, '#2b1145', 1.4); } }
    } });
    if (p.laut) { c.font = '800 24px Schwung'; c.textAlign = 'left'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 6; const q = [Math.min(64 + p.x, B / mass / 2 - c.measureText(p.laut).width - 8), 66 + p.y]; c.strokeText(p.laut, q[0], q[1]); c.fillStyle = '#c5233f'; c.fillText(p.laut, q[0], q[1]); }
    for (const t of G.tropfen) { M.bogen(c, t.x, t.y, 2.2, 3.6); M.fuell(c, '#5fb4dc'); }
    for (const f of G.flug) { c.save(); c.globalAlpha = f.warte > 0 ? 1 : Math.min(1, f.leben * 2.5); c.translate(f.x + f.mx, f.y + f.my); c.rotate(f.r); c.translate(-f.mx, -f.my); M.band(c, f.pts, f.von, f.e, f.b, f.k, G.kopf.w, f.ph, f.farbe); c.restore(); }
    const boden = (HO - my) / mass; for (const h of G.haufen) { c.beginPath(); const x = h.x * B / mass / 2, y = boden - h.y; c.moveTo(x - 8, y); c.quadraticCurveTo(x + h.k, y - 9, x + 9, y + h.d); M.strich(c, h.f, 3); }
    if (G.a && (ziel || G.phase === 'schnitt')) {
      const f = G.umhang === '#f4f1e6' ? '#c5233f' : G.umhang, a = G.a, b = G.b;
      if (G.tool === 'schere') { const zu = G.phase === 'schnitt' ? Math.max(0, 0.3 - (zeit - G.auf0) * 3.4) : 0.3; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); M.strich(c, '#fff', 6); M.strich(c, '#2b1145', 2.4); c.setLineDash([]); if (Math.abs(a[0]) > Math.abs(b[0])) M.schere(c, b, a, zu, f); else M.schere(c, a, b, zu, f); }
      if (G.tool === 'maschine') { const an = G.phase === 'schnitt' ? Math.min(1, (zeit - G.auf0) / 0.6) : 0, l = G.kopf.st.filter((s) => H.abstand(s.pts[0][0], s.pts[0][1], imKopf(a, p), imKopf(b, p)) < H.BREIT); M.schermaschine(c, a, b, an, f); if (ziel) for (const s of l) { const q = ausKopf(s.pts[Math.min(s.pts.length - 1, Math.round(H.MASCHINE[G.auf] * (1 - s.k * (1 - G.kopf.w)) / 3))], p); M.bogen(c, q[0], q[1], 3.4, 3.4); M.fuell(c, '#fff'); M.strich(c, '#2b1145', 1.6); } }
      if (G.tool === 'wuchs' || G.tool === 'probe') { c.globalAlpha = 0.5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); M.strich(c, G.tool === 'wuchs' ? '#7be07b' : '#fff', 28); c.globalAlpha = 1; if (G.tool === 'probe') M.foehn(c, b[0] + 40, b[1] + 10, Math.PI, '#ffc400', zeit); }
      if (ziel) for (const q of [a, b]) M.griffpunkt(c, q, mass);
    }
    if (G.phase === 'foehn') { const u = (zeit - G.auf0) / 2.2, w = Math.sin(u * 9); M.foehn(c, w * 120, -30 + Math.abs(w) * 60 - 60 * (1 - Math.abs(w)), w > 0 ? Math.PI - 0.5 * w : 0.5 * -w, '#ffc400', zeit); }
  }

  let bildnr = 0;
  function lauf(t) {
    requestAnimationFrame(lauf); const roh = (t - letzte) / 1000 || 0, d = Math.min(0.05, roh) * Kahl.mal; letzte = t; if (halt || document.hidden) return; zeit += d;
    /* Langsame Handys: lieber etwas unschärfer als ruckelig */
    traege = roh > 0.04 && roh < 0.3 ? traege + 1 : Math.max(0, traege - 0.5); if (traege > 45 && scharf > 1.25) { scharf = Math.max(1.25, dpr - 0.5); traege = 0; groesse(); } bildnr++;
    for (let i = 0; i < warte.length; i++) if (warte[i][0] <= zeit) { const f = warte.splice(i, 1)[0][1]; f(); i = -1; }
    if (G.phase === 'foehn') { const u = Math.min(1, (zeit - G.auf0) / 2); G.kopf.w = 1 - u * u * (3 - 2 * u); }
    if (G.kopf) for (const s of G.kopf.st) if (s.probe) { const u = zeit - s.probe; s.wl = u < 0.6 ? 1 - u / 0.6 : u < 2.6 ? 0 : (u - 2.6) / 0.5; if (u > 3.1) { delete s.wl; delete s.probe; } }
    for (const f of G.flug) { if (f.warte > 0) { f.warte -= d; continue; } f.vy += 620 * d; f.x += f.vx * d; f.y += f.vy * d; f.r += f.vr * d; f.leben -= d; } G.flug = G.flug.filter((f) => f.leben > 0);
    if (G.kopf && G.kopf.w > 0.8 && G.art !== 'menue' && Math.random() < d * 2.5) { const s = G.kopf.st[Math.floor(Math.random() * G.kopf.st.length)], q = s.pts[Math.min(s.pts.length - 1, Math.floor(H.sichtbar(s, 1) / 3))]; if (s.s > 10) G.tropfen.push({ x: q[0], y: q[1], v: 0 }); }
    for (const t2 of G.tropfen) { t2.v += 500 * d; t2.y += t2.v * d; } G.tropfen = G.tropfen.filter((t2) => t2.y < 260);
    const lebt = G.unruhe || G.flug.length || G.zieht || G.phase === 'foehn' || G.phase === 'schnitt' || G.tropfen.length; if (lebt || bildnr % 3 === 0) zeichne();
  }

  /* ---------- Zielen ---------- */
  const laenge = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const ran = (p) => { let best = G.kopf.st[0], d0 = 1e9; for (const s of G.kopf.st) { if (s.art === 'pony') continue; const d = Math.hypot(s.pts[0][0] - p[0], s.pts[0][1] - p[1]); if (d < d0) { d0 = d; best = s; } } return best.pts[0].slice(); };
  const MAXI = () => (G.tool === 'maschine' ? 52 : G.tool === 'probe' ? 40 : H.SPANN);
  function stutze(fest, frei) { const l = laenge(fest, frei) || 1, m = Math.max(16, Math.min(MAXI(), l)); return [fest[0] + (frei[0] - fest[0]) / l * m, fest[1] + (frei[1] - fest[1]) / l * m]; }
  function rasten() { if (G.tool !== 'maschine' || !G.a) return; const p = pose(); G.a = ausKopf(ran(imKopf(G.a, p)), p); G.b = ausKopf(ran(imKopf(G.b, p)), p); if (laenge(G.a, G.b) > 56) { const q = stutze(G.a, G.b); G.b = ausKopf(ran(imKopf(q, p)), p); } }
  const ort = (e) => { const r = bild.getBoundingClientRect(); return welt(e.clientX - r.left, e.clientY - r.top); };
  bild.addEventListener('pointerdown', (e) => {
    if (G.phase !== 'ziel' || G.bot || G.zieht) return; const q = ort(e), n = 30 / mass; const fr = $('foto').getBoundingClientRect(), amFoto = !$('foto').hidden && e.clientX < fr.right && e.clientY < fr.bottom; if ($('foto').classList.contains('gross')) { $('foto').classList.remove('gross'); return; } $('foto').classList.add('blass'); try { bild.setPointerCapture(e.pointerId); } catch (x) { /* künstlicher Finger */ }
    if (G.a) { const da = laenge(q, G.a), db = laenge(q, G.b), m = H.abstand(q[0], q[1], G.a, G.b); if (Math.min(da, db) < n) { const w = da < db ? 'a' : 'b'; G.zieht = { w, id: e.pointerId, dx: G[w][0] - q[0], dy: G[w][1] - q[1] }; return; } if (m < 24 / mass) { G.zieht = { w: 'ab', id: e.pointerId, q, a: G.a, b: G.b }; return; } }
    const vorher = [G.a, G.b]; G.a = q; G.b = [q[0] + 0.1, q[1]]; G.zieht = { w: 'neu', id: e.pointerId, q, amFoto, vorher };
  });
  bild.addEventListener('pointermove', (e) => {
    const z = G.zieht; if (!z || z.id !== e.pointerId || G.phase !== 'ziel') return; const q = ort(e);
    if (z.w === 'neu') G.b = laenge(G.a, q) > MAXI() ? stutze(G.a, q) : q;
    else if (z.w === 'ab') { const dx = q[0] - z.q[0], dy = q[1] - z.q[1]; G.a = [z.a[0] + dx, z.a[1] + dy]; G.b = [z.b[0] + dx, z.b[1] + dy]; }
    else { const o = z.w === 'a' ? 'b' : 'a'; G[z.w] = stutze(G[o], [q[0] + z.dx, q[1] + z.dy]); }
  });
  /* Ohne das hält der Browser den Wisch für eine Rollgeste und verschluckt den nächsten Tipp. */
  bild.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  /* Bei zappelnden Köpfen zählt der Moment, deshalb schnippt es schon beim Drücken. Der Klick bleibt für die Tastatur. */
  $('unten').addEventListener('pointerdown', (e) => { const k = e.target.closest('#kSchnipp'); if (k && !k.disabled && k.onclick) k.onclick(); });
  const los = (e) => { const z = G.zieht; if (!z || z.id !== e.pointerId) return; G.zieht = null; $('foto').classList.remove('blass'); if (G.phase !== 'ziel') return; if (z.amFoto && laenge(G.a, G.b) < 14) { G.a = z.vorher[0]; G.b = z.vorher[1]; $('foto').classList.add('gross'); return; } if (z.w === 'neu' && laenge(G.a, G.b) < 14) { const m = MAXI() * 0.42; G.b = [G.a[0] + m, G.a[1]]; G.a = [G.a[0] - m, G.a[1]]; } rasten(); knopf(); };
  bild.addEventListener('pointerup', los); bild.addEventListener('pointercancel', los);

  /* ---------- Schneiden ---------- */
  function schneide(wer, fertig) {
    const p = pose(); G.frost = p; G.phase = 'schnitt'; G.auf0 = zeit; G.zieht = null; const a = imKopf(G.a, p), b = imKopf(G.b, p), ma = G.tool === 'maschine';
    Ton.spiel(ma ? 'brumm' : 'schnipp');
    nach(ma ? 0.5 : 0.1, () => {
      const liste = ma ? H.maschine(G.kopf, a, b, H.MASCHINE[G.auf]) : H.vorschau(G.kopf, a, b), weg = H.anwenden(liste, wer); let viel = 0;
      for (const { s, von, bis } of weg) {
        const f = 1 - s.k * (1 - G.kopf.w), v = von * f, e = bis * f, m = s.pts[Math.min(s.pts.length - 1, Math.floor((v + e) / 2 / 3))], q = ausKopf(m, p); viel = Math.max(viel, e - v);
        G.flug.push({ pts: s.pts, von: v, e, b: s.b, k: s.k, ph: s.ph, farbe: M.dunkel(G.kopf.kunde.farbe, s.ton * 0.2), mx: m[0], my: m[1], x: q[0] - m[0], y: q[1] - m[1], r: p.r, vx: (Math.random() - 0.5) * 60 + q[0] * 0.25, vy: -30 - Math.random() * 50, vr: (Math.random() - 0.5) * 3, leben: 0.95, warte: Math.random() * 0.06 });
        if (G.haufen.length < 170) G.haufen.push({ x: (Math.random() + Math.random() - 1), y: 2 + Math.random() * (4 + G.haufen.length * 0.11), k: Math.random() * 14 - 7, d: Math.random() * 8 - 4, f: M.dunkel(G.kopf.kunde.farbe, Math.random() * 0.25) });
      }
      const weh = ma ? [] : H.autsch(a, b); for (const w of weh) { if (!G.pflaster.some((x) => x[0] === w[0] && x[1] === w[1])) G.pflaster.push(w); Ton.spiel('aua'); ruf('Aua! ' + (w[0] === 'Ohr' ? 'Mein Ohr!' : 'Meine Nase!')); }
      G.stimmung = weh.length || viel > 95 ? 'schreck' : 'sorge'; G.bis = zeit + 1.3; nach(weh.length ? 1.2 : 0.75, () => { G.frost = null; fertig(weh.length, weg.length); });
    });
  }
  function extra(art) {
    const p = pose(), a = imKopf(G.a, p), b = imKopf(G.b, p), l = G.P.leute[G.P.dran];
    const nah = () => G.kopf.st.filter((s) => { const n = Math.min(s.pts.length, Math.ceil(H.sichtbar(s, 1) / 3) + 1); for (let i = 0; i < n; i++) if (H.abstand(s.pts[i][0], s.pts[i][1], a, b) < 13) return true; return false; });
    const treff = nah(); if (!treff.length) { ruf('Da ist kein Haar'); return; }
    l.extra[art] = 0; if (art === 'probe') { treff.forEach((s) => { s.probe = zeit; }); Ton.spiel('probe'); } else { H.waechst(G.kopf, a, b, R.WUCHS); Ton.spiel('nass'); G.stimmung = 'froh'; G.bis = zeit + 1.2; }
    G.tool = 'schere'; G.a = G.b = null; merken(); leisteStreit();
  }

  /* ---------- Teile der Oberfläche ---------- */
  const IKON = {
    schere: '<svg viewBox="0 0 28 26"><circle cx="6" cy="6" r="4"/><circle cx="6" cy="20" r="4"/><path d="M9.500 8.500L25 20M9.500 17.500L25 6"/></svg>',
    maschine: '<svg viewBox="0 0 28 26"><rect x="3" y="8" width="16" height="10" rx="4"/><path d="M19 6v14M19 7h5M19 13h5M19 19h5"/></svg>',
    wuchs: '<svg viewBox="0 0 28 26"><path d="M10 3h8M11 3v5l-5 6v9h16v-9l-5-6V3M10 17h8M14 13v8"/></svg>',
    probe: '<svg viewBox="0 0 28 26"><rect x="8" y="3" width="17" height="11" rx="5"/><path d="M17 14l2 9h-6l-1-9M4 5H1M4 9H1M4 13H1"/></svg>',
    hicks: '<svg viewBox="0 0 28 26"><path d="M14 23V6M7 12l7-7 7 7M4 20l2 3M24 20l-2 3"/></svg>',
    menue: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>', zurueck: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  };
  const stern = (n, von = 3) => '<div class="sterne" aria-label="' + n + ' von ' + von + ' Sternen">' + Array.from({ length: von }, (_, i) => `<svg viewBox="0 0 24 24"><path class="${i < n ? 'da' : ''}" d="M12 1.500l3.200 6.900 7.500.9-5.500 5.200 1.400 7.400L12 18.200l-6.600 3.700 1.400-7.400L1.300 9.300l7.500-.9z"/></svg>`).join('') + '</div>';
  const fv = (i) => `--f:${FARBE[i]};--ft:${SCHRIFT[i]}`;
  function ruf(t) { $('ruf').innerHTML = '<b>' + t + '</b>'; const ich = $('ruf').firstChild; nach(1.5, () => { if ($('ruf').firstChild === ich) $('ruf').innerHTML = ''; }); }
  function sitzfarbe(i) { const s = document.documentElement.style; if (i === null) { s.removeProperty('--sp'); s.removeProperty('--spt'); G.umhang = '#f4f1e6'; } else { s.setProperty('--sp', FARBE[i]); s.setProperty('--spt', SCHRIFT[i]); G.umhang = FARBE[i]; } $('unten').className = i === null ? 'solo' : ''; }
  function platzleiste(werte, dran) { $('kopf').className = ''; $('kopf').innerHTML = `<button class="rund" id="kM" aria-label="Menü">${IKON.menue}</button>` + werte.map((w, i) => `<div class="platz${i === dran ? ' dran' : ''}" style="${fv(i)}"><span>${w[0]}</span><b>${w[1]}</b></div>`).join(''); $('kM').onclick = pause; }
  function kundenkopf(name, text) { $('kopf').className = ''; $('kopf').innerHTML = `<button class="rund" id="kM" aria-label="Menü">${IKON.menue}</button><div class="kundin"><b>${name}</b><span>${text}</span></div>`; $('kM').onclick = pause; }
  function wunschfoto() { const f = $('foto'); f.innerHTML = ''; f.append(M.foto(G.kopf.kunde, G.seed, 300)); f.hidden = false; f.className = ''; f.onclick = () => f.classList.toggle('gross'); }
  function knopf() { const k = $('kSchnipp'), h = document.querySelector('.hinweis'); if (k) k.disabled = !G.a; if (h && G.a && G.tool === 'schere') h.textContent = 'Weiße Punkte ziehen, dann Schnipp!'; }
  function nimm(t, neu) { if (G.phase !== 'ziel') return; G.tool = t; if (t === 'maschine' || t === 'probe') { if (G.a) { G.b = stutze(G.a, G.b); rasten(); } } neu(); }
  function aufsatz(neu) { let d = $('raum').querySelector('.auf'); if (d) d.remove(); if (G.tool !== 'maschine' || G.phase !== 'ziel') return; d = document.createElement('div'); d.className = 'auf'; d.innerHTML = ['Kurz', 'Mittel', 'Lang'].map((n, i) => `<button class="${i === G.auf ? 'an' : ''}" data-i="${i}">${n}</button>`).join(''); d.onclick = (e) => { const i = e.target.dataset.i; if (i !== undefined) { G.auf = +i; aufsatz(neu); } }; $('raum').append(d); }
  const wort = { schere: 'Schnipp!', maschine: 'Brumm!', wuchs: 'Einreiben!', probe: 'Anföhnen!' };
  function neuerKopf(kunde, seed) { Object.assign(G, { kopf: H.kopf(kunde, seed), seed, flug: [], tropfen: [], pflaster: [], a: null, b: null, tool: 'schere', farbe: null, zeigen: false, grund: 'ruhig', bis: 0, bot: false, frost: null, zieht: null }); }
  function raeum() { warte = []; $('ruf').innerHTML = ''; const d = $('raum').querySelector('.auf'); if (d) d.remove(); $('blatt').hidden = true; }

  /* ---------- Haare lassen ---------- */
  function streitStart(n) {
    const l = Array.from({ length: n }, (_, i) => ({ name: NAME[i] })); if (n === 1) BOTS.forEach((b) => l.push({ name: b, bot: SP.stufe }));
    G.P = R.partie(l, Math.floor(Math.random() * 1e9)); G.haufen = []; streitKunde();
  }
  const punkteleiste = () => platzleiste(G.P.leute.map((l) => [l.name, l.punkte]), G.phase === 'ergebnis' || G.phase === 'foehn' ? -1 : G.P.dran);
  function streitKunde() {
    raeum(); const P = G.P; R.naechster(P); const seed = P.seed + P.nr * 77; neuerKopf(P.kopf.kunde, seed); P.kopf = G.kopf; G.art = 'streit'; G.phase = 'auftritt'; G.unruhe = ''; sitzfarbe(null); wunschfoto(); punkteleiste(); merken(); auftritt(`Kopf ${P.nr + 1} von ${P.kunden.length}`, streitZug);
  }
  function auftritt(oben, weiter) { const k = G.kopf.kunde; $('unten').innerHTML = `<div class="spruch"><b>${k.name}: „${k.wunsch}“</b><p>${oben}. Gestrichelt ist die Frisur, wie sie trocken sein soll.</p></div><div class="reihe"><button class="gross" id="kLos">Umhang um, los</button></div>`; $('kLos').onclick = weiter; }
  function streitZug() {
    const P = G.P, l = P.leute[P.dran]; $('foto').classList.remove('gross'); G.phase = 'ziel'; G.tool = 'schere'; G.a = G.b = null; G.bot = !!l.bot; sitzfarbe(P.dran); G.unruhe = P.hicks ? 'schluckauf' : P.kopf.kunde.unruhe || ''; punkteleiste();
    ruf(P.hicks ? 'Schluckauf für ' + l.name + '!' : l.name + ' ist dran'); Ton.spiel(P.hicks ? 'hicks' : 'dran'); leisteStreit(); if (G.bot) botZug();
  }
  function leisteStreit() {
    const P = G.P, l = P.leute[P.dran], runde = Math.floor(P.zug / P.leute.length) + 1; if (G.bot) { $('unten').innerHTML = `<div class="hinweis" style="padding:36px 8px;font-size:17px">${l.name} überlegt …</div>`; aufsatz(); return; }
    const w = (t, n, da, zahl) => `<button class="werk${G.tool === t ? ' an' : ''}" data-t="${t}" ${da ? '' : 'disabled'}>${IKON[t]}${n}</button>`;
    $('unten').innerHTML = `<div class="reihe">${w('schere', 'Schere', 1)}${w('maschine', 'Maschine', l.maschine)}${w('wuchs', 'Haarwasser', l.extra.wuchs)}${w('probe', 'Probeföhn', l.extra.probe)}${w('hicks', P.hicksNaechster ? 'Hicks sitzt' : 'Schluckauf', l.extra.hicks)}</div>
      <div class="hinweis">${{ schere: `Runde ${runde} von ${P.runden}: Wisch, wo du schneiden willst`, maschine: 'Über die Kopfhaut wischen. Einmal je Kopf', wuchs: 'Lässt Haar nachwachsen. Kostet keinen Zug', probe: 'Zeigt kurz die Wahrheit. Kostet keinen Zug' }[G.tool]}</div>
      <div class="reihe">${R.darfRufen(P) ? '<button class="leise" id="kRuf">Föhnen!<small>Schluss für alle</small></button>' : ''}<button class="gross" id="kSchnipp" ${G.a ? '' : 'disabled'}>${wort[G.tool]}</button></div>`;
    $('unten').querySelectorAll('.werk').forEach((k) => { k.onclick = () => { if (G.phase !== 'ziel') return; if (k.dataset.t === 'hicks') { l.extra.hicks = 0; P.hicksNaechster = true; Ton.spiel('hicks'); ruf('Der Nächste bekommt Schluckauf'); merken(); leisteStreit(); } else nimm(k.dataset.t, leisteStreit); }; });
    $('kSchnipp').onclick = () => { if (!G.a || G.phase !== 'ziel') return; if (G.tool === 'wuchs' || G.tool === 'probe') extra(G.tool); else streitSchnitt(); }; if ($('kRuf')) $('kRuf').onclick = () => { if (G.phase === 'ziel') { P.rufer = P.dran; ruf(l.name + ' ruft: Föhnen!'); foehnen(streitEnde); } }; aufsatz(leisteStreit);
  }
  function streitSchnitt() {
    const P = G.P, l = P.leute[P.dran]; if (G.tool === 'maschine') l.maschine = 0; aufsatzWeg(); sperre();
    schneide(P.dran, (weh) => { l.aua += weh; if (R.weiter(P)) foehnen(streitEnde); else { merken(); streitZug(); } });
  }
  const aufsatzWeg = () => { const d = $('raum').querySelector('.auf'); if (d) d.remove(); }, sperre = () => $('unten').querySelectorAll('button').forEach((k) => { k.disabled = true; });
  function botZug() {
    const P = G.P; nach(0.9, () => {
      const g = R.bot(P, Math.random); if (g.ruf) { P.rufer = P.dran; ruf(P.leute[P.dran].name + ' ruft: Föhnen!'); foehnen(streitEnde); return; }
      if (g.hicks) { P.leute[P.dran].extra.hicks = 0; P.hicksNaechster = true; }
      G.tool = g.maschine ? 'maschine' : 'schere'; G.auf = Math.max(0, H.MASCHINE.indexOf(g.auf)); const j = G.unruhe && !g.maschine ? (Math.random() - 0.5) * 14 : 0;
      nach(0.75, () => { const p = pose(); G.a = ausKopf([g.a[0], g.a[1] + j], p); G.b = ausKopf([g.b[0], g.b[1] + j], p); streitSchnitt(); }); const p = pose(); G.a = ausKopf(g.a, p); G.b = ausKopf(g.b, p); });
  }
  function foehnen(weiter) {
    aufsatzWeg(); G.phase = 'foehn'; G.auf0 = zeit; G.a = G.b = null; G.frost = null; G.unruhe = ''; for (const s of G.kopf.st) { delete s.wl; delete s.probe; } G.stimmung = 'schreck'; G.bis = zeit + 2.2; sitzfarbe(null); $('unten').innerHTML = '<div class="hinweis" style="padding:36px 8px;font-size:17px">Jetzt wird es ernst …</div>'; if (G.art === 'streit') punkteleiste(); Ton.spiel('foehn'); nach(2.3, () => { G.kopf.w = 0; weiter(); });
  }
  /* Strähne für Strähne zeigen, wem sie gehört */
  function aufdecken(fertig) {
    G.phase = 'zaehlen'; G.zeigen = true; const l = G.kopf.st.filter((s) => (G.art === 'streit' ? s.wer >= 0 : s.u !== 'sitzt')).sort((a, b) => a.wer - b.wer || (a.art < b.art ? -1 : a.art > b.art ? 1 : a.t - b.t)); G.farbe = (s) => (G.art === 'streit' && s.zeig && s.u === 'sitzt' && s.wer >= 0 ? FARBE[s.wer] : null);
    l.forEach((s, i) => nach(0.2 + i * 0.045, () => { s.zeig = true; Ton.spiel(s.u === 'sitzt' ? 'zaehl' : 'kurz', i); })); nach(0.6 + l.length * 0.045, fertig);
  }
  function streitEnde() {
    const P = G.P, e = R.abrechnen(P); aufdecken(() => {
      const k = G.kopf.kunde, gut = P.guete >= 70, letzter = P.nr >= P.kunden.length; G.phase = 'ergebnis'; G.grund = P.guete >= 70 ? 'froh' : P.guete > 45 ? 'sorge' : 'sauer'; punkteleiste(); $('foto').hidden = true; Ton.spiel(gut ? 'ende' : 'oje'); if (letzter) SP.lauf = null; else SP.lauf = { P: Object.assign({}, P, { kopf: null }), neu: true }; sichern();
      $('unten').innerHTML = `<div class="spruch"><b>„${gut ? k.gut : k.mies}“</b></div><table class="tafel"><tr><th></th><th>sitzt</th><th>zu kurz</th><th>Aua</th><th>Föhnruf</th><th>Punkte</th></tr>${e.map((x, i) => `<tr><td><span class="schild" style="${fv(i)}">${P.leute[i].name}</span></td><td>${x.sitzt}</td><td>${x.kurz ? '−' + x.kurz : 0}</td><td>${x.aua ? '−' + x.aua * R.AUTSCH : 0}</td><td>${x.ruf > 0 ? '+' + x.ruf : x.ruf < 0 ? '−' + -x.ruf : ''}</td><td>${x.summe < 0 ? '−' + -x.summe : x.summe}</td></tr>`).join('')}</table><div class="reihe"><button class="gross" id="kLos">${letzter ? 'Wer hat gewonnen?' : 'Nächster Kopf'}</button></div>`;
      $('kLos').onclick = letzter ? streitSieg : streitKunde; groesse();
    });
  }
  function streitSieg() {
    const P = G.P, r = P.leute.map((l, i) => [l.punkte, i, l]).sort((a, b) => b[0] - a[0]), top = r.filter((x) => x[0] === r[0][0]); for (const t of top) if (!t[2].bot) Bande.win(t[1]); Ton.spiel('ende');
    sitzfarbe(top.length === 1 ? r[0][1] : null); G.grund = 'froh';
    $('unten').innerHTML = `<div class="spruch"><b>${top.length > 1 ? 'Unentschieden: ' + top.map((t) => t[2].name).join(' und ') : r[0][2].name + ' bekommt den Meisterbrief'}</b><p>${r[r.length - 1][2].name} kehrt die Haare zusammen.</p></div><table class="tafel">${r.map((x) => `<tr><td><span class="schild" style="${fv(x[1])}">${x[2].name}</span></td>${x[2].stand.map((s) => `<td>${s}</td>`).join('')}<td>${x[0]}</td></tr>`).join('')}</table><div class="reihe"><button class="leise" id="kMe">Menü</button><button class="gross" id="kNo">Noch einmal</button></div>`;
    $('kMe').onclick = menue; $('kNo').onclick = () => streitStart(P.leute.filter((l) => !l.bot).length); groesse();
  }
  /* Laufende Partie merken. Die Haarlinien entstehen aus dem Seed neu, gespeichert werden nur die Längen. */
  function merken() { const P = G.P; SP.lauf = { P: Object.assign({}, P, { kopf: null }), st: G.kopf.st.map((s) => [s.s, s.log]), pf: G.pflaster }; sichern(); }
  function fortsetzen() {
    const L = SP.lauf; raeum(); G.P = L.P; G.art = 'streit'; G.haufen = []; if (L.neu) { streitKunde(); return; }
    const k = Kunden.find((x) => x.id === L.P.kunden[L.P.nr]); neuerKopf(k, L.P.seed + L.P.nr * 77); L.st.forEach((x, i) => { G.kopf.st[i].s = x[0]; G.kopf.st[i].log = x[1]; }); G.P.kopf = G.kopf; G.pflaster = L.pf; wunschfoto(); streitZug();
  }

  /* ---------- Salon ---------- */
  function salonListe() {
    raeum(); const b = $('blatt'), fertig = Kunden.filter((k) => SP.sterne[k.id]).length; b.className = ''; b.hidden = false; b.innerHTML = `<div><div class="oben"><button class="rund" id="kZ" aria-label="Zurück">${IKON.zurueck}</button><h2>Salon</h2></div><p>${leute > 1 ? `Ihr schneidet zu ${['zweit', 'dritt', 'viert', 'fünft', 'sechst'][leute - 2]}, reihum je ein Schnitt.` : 'Wenige Schnitte, dann kommt der Föhn.'} ${Object.values(SP.sterne).reduce((a, c) => a + c, 0)} von ${Kunden.length * 3} Sternen.</p><div class="gitter"></div></div>`; $('kZ').onclick = menue;
    const g = b.querySelector('.gitter'); Kunden.forEach((k, i) => { const c = document.createElement('button'); c.className = 'karte'; c.disabled = i > fertig + 2; g.append(c); c.innerHTML = `<span>${c.disabled ? 'Kommt später' : k.name}</span>` + stern(SP.sterne[k.id] || 0); c.onclick = () => salonStart(i); setTimeout(() => c.prepend(M.foto(k, 100 + i, 190)), 10 + i * 12); });
  }
  function salonStart(i) {
    raeum(); G.art = 'salon'; G.nr = i; const k = Kunden[i]; neuerKopf(k, 100 + i); Object.assign(G, { phase: 'auftritt', haufen: [], rest: k.schnitte, trocken: false, sitz: 0, aua: 0, unruhe: '' }); sitzfarbe(null); wunschfoto(); kundenkopf(k.name, 'nimmt Platz'); auftritt(`${k.schnitte} Schnitte, dann der Föhn und noch ${NUR_TROCKEN} zum Ausbessern`, salonZug); groesse();
  }
  function salonZug() {
    $('foto').classList.remove('gross'); G.phase = 'ziel'; G.a = G.b = null; G.tool = 'schere'; G.unruhe = G.kopf.kunde.unruhe || ''; if (leute > 1) { sitzfarbe(G.sitz); if (!G.trocken || G.rest) ruf(NAME[G.sitz] + ' ist dran'); } else sitzfarbe(null); leisteSalon();
  }
  function leisteSalon() {
    const k = G.kopf.kunde, r = G.rest; kundenkopf(k.name, r ? `noch ${r} ${r === 1 ? 'Schnitt' : 'Schnitte'}${G.trocken ? ' zum Ausbessern' : ''}` : 'keine Schnitte mehr');
    const w = (t, n) => `<button class="werk${G.tool === t ? ' an' : ''}" data-t="${t}" ${r ? '' : 'disabled'}>${IKON[t]}${n}</button>`;
    $('unten').innerHTML = `<div class="reihe">${w('schere', 'Schere')}${w('maschine', 'Maschine')}<button class="werk" id="kF">${G.trocken ? '<svg viewBox="0 0 28 26"><path d="M5 14l6 6L24 5"/></svg>Fertig' : IKON.probe + 'Föhnen'}</button></div><div class="hinweis">${!r ? (G.trocken ? 'Zeig den Spiegel' : 'Jetzt hilft nur noch der Föhn') : G.tool === 'maschine' ? 'Über die Kopfhaut wischen' : G.trocken ? 'Trocken gilt die Linie genau' : 'Nass ist länger als trocken'}</div><div class="reihe"><button class="gross" id="kSchnipp" ${G.a ? '' : 'disabled'}>${wort[G.tool]}</button></div>`;
    $('unten').querySelectorAll('[data-t]').forEach((x) => { x.onclick = () => nimm(x.dataset.t, leisteSalon); }); $('kF').onclick = () => { if (G.phase === 'ziel') (G.trocken ? salonEnde : salonFoehn)(); };
    $('kSchnipp').onclick = () => { if (!G.a || G.phase !== 'ziel') return; aufsatzWeg(); sperre(); schneide(G.sitz, (weh) => { G.aua += weh; G.rest--; G.sitz = (G.sitz + 1) % leute; if (G.rest > 0) salonZug(); else if (G.trocken) salonEnde(); else salonFoehn(); }); }; aufsatz(leisteSalon);
  }
  function salonFoehn() { foehnen(() => { G.trocken = true; G.rest = NUR_TROCKEN; G.stimmung = 'sorge'; G.bis = zeit + 1.5; salonZug(); }); }
  function salonEnde() {
    aufsatzWeg(); G.a = G.b = null; sperre(); sitzfarbe(null); G.unruhe = ''; for (const s of G.kopf.st) { const b = H.besitzer(s); s.u = b.u; s.wer = b.wer; if (b.u === 'lang' && !s.offen) s.u = 'sitzt'; }
    const k = G.kopf.kunde, q = Math.max(0, H.guete(G.kopf) - G.aua * 4), n = STUFEN.filter((x) => q >= x).length, kurz = G.kopf.st.filter((s) => s.u === 'kurz'), lang = G.kopf.st.filter((s) => s.u === 'lang').length;
    aufdecken(() => {
      G.phase = 'ergebnis'; G.grund = n > 1 ? 'froh' : n ? 'sorge' : 'sauer'; $('foto').hidden = true; Ton.spiel(n ? 'ende' : 'oje'); if (n > (SP.sterne[k.id] || 0)) { SP.sterne[k.id] = n; sichern(); }
      const zahl = Array(leute).fill(0); kurz.forEach((s) => { if (s.wer >= 0) zahl[s.wer]++; }); const m = Math.max(...zahl), schuld = leute > 1 && m ? ` Die meisten davon: ${NAME[zahl.indexOf(m)]}.` : '', next = G.nr + 1 < Kunden.length && (n || SP.sterne[k.id]);
      kundenkopf(k.name, q + ' von 100'); $('unten').innerHTML = `${stern(n)}<div class="spruch" style="margin-top:12px"><b>„${n > 1 ? k.gut : k.mies}“</b><p>${kurz.length ? `✕ ${kurz.length} ${kurz.length === 1 ? 'Strähne' : 'Strähnen'} zu kurz.${schuld} ` : 'Nichts zu kurz. '}${lang ? `Gelber Punkt: ${lang} noch zu lang.` : 'Nichts zu lang.'}</p></div><p class="lehre">${k.lehre}</p><div class="reihe"><button class="leise" id="kL">Alle</button><button class="leise" id="kN">Noch mal</button>${next ? '<button class="gross" id="kW">Nächster Kopf</button>' : ''}</div>`;
      $('kL').onclick = salonListe; $('kN').onclick = () => salonStart(G.nr); if (next) $('kW').onclick = () => salonStart(G.nr + 1); groesse();
    });
  }

  /* ---------- Menü ---------- */
  function menue() {
    raeum(); G.art = 'menue'; G.phase = ''; G.unruhe = ''; G.haufen = []; sitzfarbe(null); $('foto').hidden = true; const wer = ['lena', 'didi', 'leopold', 'mila', 'rocco', 'bjoern', 'fifi'], id = wer[Math.floor(Math.random() * wer.length)], k = Kunden.find((x) => x.id === id); neuerKopf(k, 3); G.grund = 'sorge';
    $('kopf').className = 'titelkopf'; $('kopf').innerHTML = '<h1>Kahlschlag</h1><p>Nass sieht alles gut aus.</p>'; menueUnten();
  }
  function menueUnten() {
    const u = $('unten'), L = SP.lauf; u.className = 'menue solo'; u.innerHTML = `<div class="leute" role="radiogroup" aria-label="Wie viele Leute?">${[1, 2, 3, 4, 5, 6].map((n) => `<button role="radio" aria-checked="${n === leute}" class="${n === leute ? 'an' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
      <div class="reihe"><button class="gross" id="kS">Haare lassen<small>${leute > 1 ? 'Gegeneinander an einem Kopf' : 'Gegen zwei Computer an einem Kopf'}</small></button></div>
      <div class="reihe"><button class="gross zweit" id="kA">Salon<small>${leute > 1 ? 'Gemeinsam' : 'Allein'}, 24 Kunden, wenige Schnitte</small></button></div>
      <div class="reihe">${L ? '<button class="leise" id="kW" style="flex:1">Partie fortsetzen</button>' : ''}${leute === 1 ? `<button class="leise" id="kB" style="flex:1">Computer: ${['', 'leicht', 'mittel', 'schwer'][SP.stufe]}</button>` : ''}</div>
      <div class="reihe"><button class="leise" id="kH" style="flex:1">So geht’s</button><button class="leise" id="kX" style="flex:1">Zur Spielauswahl</button></div>`;
    u.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { leute = +b.dataset.n; menueUnten(); }; }); $('kS').onclick = () => streitStart(leute); $('kA').onclick = salonListe; $('kH').onclick = () => hilfe(); $('kX').onclick = () => Bande.home(); if (L) $('kW').onclick = fortsetzen; if ($('kB')) $('kB').onclick = () => { SP.stufe = SP.stufe % 3 + 1; sichern(); menueUnten(); };
  }
  function hilfe(zurueck) {
    const b = $('blatt'); b.className = ''; b.hidden = false; b.innerHTML = `<div><h2>So geht’s</h2><ul>
      <li><b>Nass ist länger als trocken.</b> Die gestrichelte Linie zeigt die trockene Frisur. Glattes Haar bleibt fast gleich, Locken springen beim Föhnen weit nach oben. Je welliger es nass schon aussieht, desto mehr.</li>
      <li><b>Schneiden:</b> über die Haare wischen, die weißen Punkte zurechtziehen, dann „Schnipp!“. Ohren und Nase gehören nicht unter die Schere.</li>
      <li><b>Maschine:</b> über die Kopfhaut wischen. Sie macht alles darunter gleich kurz.</li></ul>
      <h2>Haare lassen</h2><ul>
      <li>Alle schneiden reihum am selben Kopf. Nach dem Föhnen gehört jede Strähne, die passt, dem, der sie <b>zuletzt</b> geschnitten hat: 1 Punkt. Man kann sie sich also gegenseitig wegschnippen.</li>
      <li>Zu kurz: 1 Minuspunkt für den, der sie zu kurz gemacht hat. Ohr oder Nase: 3 Minuspunkte.</li>
      <li><b>Föhnen!</b> beendet den Kopf sofort. Wer dann vorne liegt und selbst gerufen hat, bekommt 5 Punkte dazu, sonst 5 weniger.</li>
      <li>Einmal je Partie: <b>Haarwasser</b> lässt Haar nachwachsen, der <b>Probeföhn</b> zeigt kurz die Wahrheit, <b>Schluckauf</b> bekommt der Kopf beim Nächsten.</li></ul>
      <h2>Salon</h2><p>24 Köpfe mit begrenzten Schnitten. Zu mehrt schneidet ihr reihum und bekommt die Sterne zusammen.</p><button class="gross" id="kZ">Alles klar</button></div>`; $('kZ').onclick = zurueck || (() => { b.hidden = true; }); b.scrollTop = 0;
  }
  function pause() {
    halt = true; const b = $('blatt'), weiter = () => { b.hidden = true; halt = false; }; b.className = 'dunkel'; b.hidden = false;
    b.innerHTML = `<div><h2>Pause</h2><button class="gross" id="pW">Weiterschneiden</button><button class="leise" id="pH">So geht’s</button><button class="leise" id="pT">Ton: ${Ton.aus ? 'aus' : 'an'}</button>${G.art === 'salon' ? '<button class="leise" id="pN">Diesen Kopf neu beginnen</button>' : ''}<button class="leise" id="pM">Zum Menü</button><button class="leise" id="pX">Zur Spielauswahl</button></div>`;
    $('pW').onclick = weiter; $('pH').onclick = () => hilfe(pause); $('pT').onclick = () => { Ton.aus = !Ton.aus; SP.ton = !Ton.aus; sichern(); pause(); }; if ($('pN')) $('pN').onclick = () => { halt = false; salonStart(G.nr); }; $('pM').onclick = () => { halt = false; menue(); }; $('pX').onclick = () => Bande.home();
  }
  Bande.onPause((an) => { halt = an || (!$('blatt').hidden && $('blatt').className === 'dunkel'); });
  window.Kahl = { G, SP, ausKopf, imKopf, pose, mitte: () => [mx, my, mass], mal: 1 }; // für die Tests: mal = Zeitraffer
  menue(); document.fonts.ready.then(zeichne); requestAnimationFrame(lauf);
})();
