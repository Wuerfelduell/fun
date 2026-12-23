/* Die Gangprobe: Papierstreifen, Unruh und zwei Hebel. */
(function () {
  'use strict';
  const S = Spiel, $ = id => document.getElementById(id), INK = '#14232b', PX = 260;
  const Z = { u: null, punkte: [], ph: 0, still: 0, griff: null, t: 0, seit: 9 };
  const eins = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',').replace('-', '−'), gz = n => (Math.round(n) > 0 ? '+' : '') + S.zahl(Math.round(n));
  function start() { S.modus = 'gang'; S.sp = S.besetzung(); S.uhr = []; Z.runden = S.sp.length > 4 ? [1, 2] : [0, 1, 2]; Z.r = 0; S.start = Math.floor(Math.random() * S.sp.length); S.sp.forEach(p => { p.liste = []; }); $('kopf').hidden = false; $('unten').hidden = true; Z.n = 0; uebergabe(); }
  const spieler = () => (S.start + Z.r + Z.n) % S.sp.length;
  function uebergabe() {
    S.cur = spieler(); const p = S.sp[S.cur], U = Gang.UHREN[Z.runden[Z.r]]; S.farbe(p.i); S.leiste(); Z.u = Gang.neu(Z.runden[Z.r], Math.random); Z.punkte = []; Z.ph = 0; Z.seit = 0; Z.griff = null;
    if (p.bot) { const e = Gang.abrechnen(Gang.bot(Z.u, p.stufe, Math.random)); p.p += e.fehler; p.liste.push(e); S.phase = 'bot'; return befund(p, e); }
    S.phase = 'warten'; S.karte(S.istDran(p), `Uhr ${Z.r + 1} von ${Z.runden.length}: ${U.name}. ${['Ein gutmütiges Stück zum Eingewöhnen.', 'Kann magnetisch sein. Liegend und hängend geht sie verschieden.', 'Winzige Hebel. Jeder Hauch zählt.'][Z.u.nr]}`, '', 'Auf die Zeitwaage', () => { S.phase = 'mess'; S.zeig('gang'); werte(); masse(); }, false);
  }
  function masse() { for (const id of ['papier', 'werkbild']) { const k = $(id), d = Math.min(3, devicePixelRatio || 1); k.width = k.offsetWidth * d; k.height = k.offsetHeight * d; k.d = d; } hebel(); }
  function werte() {
    const u = Z.u, m = Gang.messen(u), da = Z.seit > 1.1 && !Z.griff; $('gGang').textContent = da ? gz(m.gang) : '…'; $('gAbfall').textContent = da ? eins(Math.abs(m.abfall)) : '…'; $('gAmp').textContent = da ? m.amplitude + '°' : '…'; $('gLage').textContent = u.liegt ? 'liegend' : 'hängend';
    $('gAb').innerHTML = `Abgeben<small>${u.griffe === 1 ? 'noch 1 Griff' : u.griffe ? `noch ${u.griffe} Griffe` : 'kein Griff mehr'}</small>`; $('gUm').hidden = !Gang.UHREN[u.nr].lage; $('gMag').hidden = !Gang.UHREN[u.nr].magnet; $('gMag').disabled = !u.griffe && !u.magnet; for (const id of ['hX', 'hY']) $(id).classList.toggle('aus', !u.griffe && !Z.griff);
  }
  function hebel() { for (const [id, k] of [['hX', 'x'], ['hY', 'y']]) { const e = $(id), g = Z.griff && Z.griff.was === k ? Z.griff : null, w = e.offsetWidth / 2; e.querySelector('i').style.transform = `translateX(${Z.u[k] * (w - 16)}px)`; const u = e.querySelector('u'); u.style.opacity = g ? 1 : 0; if (g) u.style.transform = `translateX(${Math.max(-w + 8, Math.min(w - 8, Z.u[k] * (w - 16) + (g.weg - (Z.u[k] - g.von)) * PX))}px)`; } }
  for (const [id, k] of [['hX', 'x'], ['hY', 'y']]) {
    const e = $(id); e.addEventListener('pointerdown', ev => { if (S.phase !== 'mess' || S.halt || Z.griff || !Z.u.griffe) return; ev.preventDefault(); Ton.an(); e.setPointerCapture(ev.pointerId); Z.griff = Gang.greifen(Z.u, k); Z.griff.x0 = ev.clientX; Z.griff.weg = 0; Z.griff.finger = ev.pointerId; werte(); hebel(); });
    e.addEventListener('pointermove', ev => { const g = Z.griff; if (!g || g.was !== k || g.finger !== ev.pointerId) return; g.weg = (ev.clientX - g.x0) / PX; if (Gang.schieben(Z.u, g, g.weg) && S.t - (Z.kr || 0) > 0.07) { Z.kr = S.t; Ton.kratz(); } hebel(); });
    const los = ev => { const g = Z.griff; if (!g || g.was !== k || g.finger !== ev.pointerId) return; Z.griff = null; if (g.los) { Z.u.griffe--; Z.seit = 0; Ton.tipp(); } werte(); hebel(); }; e.addEventListener('pointerup', los); e.addEventListener('pointercancel', los); e.addEventListener('touchstart', ev => ev.preventDefault(), { passive: false });
  }
  $('gUm').onclick = () => { if (S.phase !== 'mess' || Z.griff) return; Ton.an(); Ton.tipp(); Z.u.liegt = !Z.u.liegt; Z.seit = 0; werte(); };
  $('gMag').onclick = () => { if (S.phase !== 'mess' || Z.griff) return; Ton.an(); Ton.magnet(); if (Z.u.magnet) { Z.u.magnet = false; S.sag('Sie war magnetisch. Jetzt nicht mehr.'); } else { Z.u.griffe--; S.sag('Sie war gar nicht magnetisch. Ein Griff weg.'); } Z.seit = 0; werte(); };
  $('gAb').onclick = () => { if (S.phase !== 'mess' || Z.griff) return; Ton.an(); const p = S.sp[S.cur], e = Gang.abrechnen(Z.u); p.p += e.fehler; p.liste.push(e); S.leiste(); S.phase = 'befund'; befund(p, e); };
  function befund(p, e) {
    const U = Gang.UHREN[Z.u.nr], z = U.lage ? [['Liegend', gz(e.liegend) + ' s'], ['Hängend', gz(e.haengend) + ' s']] : [['Gang am Tag', gz(e.tag) + ' s']]; z.push(['Abfall', eins(e.abfall) + ' ms']); if (e.magnet) z.push(['Noch magnetisch', '+20']);
    const warum = e.magnet ? 'Ein magnetisches Spiralfederchen klebt zusammen und die Uhr rennt. Mit dem Rücker allein wird das nichts.' : e.chrono ? 'Chronometerwürdig! Dafür sind im Schnitt −4 bis +6 Sekunden am Tag erlaubt.' : e.abfall > 1 ? 'Tick und Tack sind noch ungleich. Profis stellen zuerst den Abfall und erst danach den Gang, weil sich sonst beides verschiebt.' : Math.abs(e.tag) > 15 ? `In einer Woche geht sie rund ${Math.max(2, Math.round(Math.abs(e.tag) * 7 / 60))} Minuten ${e.tag > 0 ? 'vor' : 'nach'}.` : 'Damit kann man leben. Und pünktlich kommen.';
    if (e.chrono) Ton.gut(); else Ton.tipp(); S.karte(p.name === 'Du' ? 'Deine Uhr' : `Uhr von ${p.name}`, warum, z.map(([a, b]) => `<div class="posten"><span>${a}</span><b>${b}</b></div>`).join('') + `<div class="posten summe"><span>Fehlerpunkte</span><b>${e.fehler}</b></div>`, 'Weiter', weiter, false);
  }
  function weiter() {
    if (++Z.n < S.sp.length) return uebergabe(); Z.n = 0; Z.r++; if (Z.r < Z.runden.length) { S.leiste(); return S.karte(`Uhr ${Z.r} von ${Z.runden.length} fertig`, 'Wenige Fehlerpunkte sind gut.', S.tafel(p => p.p, true), 'Nächste Uhr', uebergabe); }
    const s = S.sieger(p => p.p, true), ich = S.sp[0]; let text = 'Wenige Fehlerpunkte sind gut.'; if (ich.name === 'Du') { const alt = S.P.gangBest; if (alt === null || ich.p < alt) { S.P.gangBest = ich.p; S.merk(); if (alt !== null) text += ` Neue Bestleistung, bisher ${alt}.`; } else text += ` Deine Bestleistung: ${alt}.`; }
    S.modus = 'ende'; Ton.sieg(); S.karte(s.titel, text, S.tafel(p => p.p, true), 'Noch einmal', start);
  }
  // ---------- Bild ----------
  function papier(dt) {
    const k = $('papier'), x = k.getContext('2d'), d = k.d || 1, W = k.width / d, H = k.height / d, v = 46, U = Gang.UHREN[Z.u.nr], m = Gang.messen(Z.u);
    for (const p of Z.punkte) p.x -= v * dt; Z.punkte = Z.punkte.filter(p => p.x > -4); Z.t += dt; Z.takt = (Z.takt || 0) + dt;
    if (!Z.griff) { Z.seit += dt; const schlag = 0.09; while (Z.takt > schlag) { Z.takt -= schlag; Z.tock = !Z.tock; Z.ph += m.gang * 0.0075; const y = Z.ph + (Z.tock ? 1 : -1) * m.abfall * 3.6 + (Math.random() - 0.5) * 1.6; Z.punkte.push({ x: W - 14 - Z.takt * v, y, a: Z.tock }); } } else Z.takt = 0;
    x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#fbfdf9'; x.fillRect(0, 0, W, H); x.strokeStyle = '#cfe0d6'; x.lineWidth = 1; const s = (Z.t * v) % 23; for (let i = -s; i < W; i += 23) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let i = H / 8; i < H; i += H / 8) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
    for (const p of Z.punkte) { x.fillStyle = p.a ? '#14232b' : '#d3225b'; const y = (((H / 2 - p.y) % H) + H) % H; x.fillRect(p.x - 1.5, y - 1.5, 3, 3); } x.fillStyle = INK; x.fillRect(W - 12, 0, 4, H);
    // Ticken mit hörbarem Abfall: das eine Paar enger, das andere weiter
    Z.ton = (Z.ton || 0) - dt; if (!Z.griff && Z.ton <= 0) { Z.tt = !Z.tt; Ton.tick(Z.tt, 0.14); Z.ton = U.schlag * (1 + (Z.tt ? 1 : -1) * Math.min(0.45, Math.abs(m.abfall) * 0.13)); }
  }
  function werkbild() {
    const k = $('werkbild'), x = k.getContext('2d'), d = k.d || 1, W = k.width / d, H = k.height / d, r = Math.min(H * 0.38, W * 0.3), u = Z.u; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.translate(W / 2, H * 0.56);
    const w = Z.griff ? 0.4 : Math.sin(Z.t * 7) * 2.4; x.fillStyle = 'rgba(4,30,30,.4)'; x.beginPath(); x.arc(3, 6, r * 1.03, 0, 7); x.fill(); x.fillStyle = '#c9d3d4'; x.beginPath(); x.arc(0, 0, r * 1.03, 0, 7); x.fill();
    x.save(); x.rotate(w); x.strokeStyle = '#8a5f17'; x.lineWidth = r * 0.14; x.beginPath(); x.arc(0, 0, r * 0.86, 0, 7); x.stroke(); x.strokeStyle = '#e3b04b'; x.lineWidth = r * 0.1; x.stroke(); x.lineWidth = r * 0.09; for (let i = 0; i < 3; i++) { x.rotate(Math.PI * 2 / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(r * 0.84, 0); x.stroke(); } x.restore();
    x.strokeStyle = '#2454b8'; x.lineWidth = 1.6; x.beginPath(); const eng = u.magnet ? 0.55 : 1; for (let i = 0; i <= 260; i++) { const a = i * 0.12, q = r * (0.07 + i * 0.002 * (i < 200 ? eng : 1 - (1 - eng) * (260 - i) / 60)), z = a + w * 0.18 * (1 - i / 260); x.lineTo(Math.cos(z) * q, Math.sin(z) * q); } x.stroke();
    const arm = (winkel, lang, f, aktiv) => { x.save(); x.rotate(winkel); x.fillStyle = aktiv ? '#ffd87a' : f; x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-r * 0.09, 0); x.lineTo(-r * 0.05, -lang); x.arc(0, -lang, r * 0.05, Math.PI, 0); x.lineTo(r * 0.09, 0); x.closePath(); x.fill(); x.stroke(); x.restore(); };
    arm(0.62 + u.y * 0.5, r * 1.16, '#aebbbf', Z.griff && Z.griff.was === 'y'); arm(-0.62 + u.x * 0.5, r * 1.2, '#f2f6f6', Z.griff && Z.griff.was === 'x'); x.fillStyle = '#e3b04b'; x.strokeStyle = INK; x.beginPath(); x.arc(0, 0, r * 0.15, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#d3225b'; x.beginPath(); x.arc(0, 0, r * 0.08, 0, 7); x.fill();
  }
  let las = false; function bild(dt) { if (S.phase !== 'mess' || !$('gang').classList.contains('da')) return; papier(dt); werkbild(); const da = Z.seit > 1.1; if (da !== las) { las = da; werte(); } }
  window.Gangspiel = { start, bild, masse, aus() { Z.griff = null; }, Z };
})();
