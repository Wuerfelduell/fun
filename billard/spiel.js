/* Ablauf: Menü, Partie, Zielen, Stoß, Abrechnung. Physik in physik.js, Regeln in regeln.js, Bilder in zeichnen.js. */
(() => {
  'use strict';
  const K = window.Kugel, M = window.Mal, T = window.Ton, Rg = window.Regeln, $ = id => document.getElementById(id);
  const B = window.Bande || { players: null, names: ['Rot', 'Blau', 'Gelb', 'Grün'], home() { location.href = '../spiele/'; }, win() {}, onPause() {} };
  const lager = { get(k, d) { try { return JSON.parse(localStorage.getItem('billard.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('billard.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher */ } } };
  const cv = $('view'), c = cv.getContext('2d'), klemme = (v, a, b) => Math.max(a, Math.min(b, v)), auf = f => f === '#ffc400' ? '#2b1145' : '#fff';
  const summ = ms => { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* egal */ } };
  const FARBE = w => w === K.SCHWARZ ? '#1b1026' : w === K.WEISS ? '#ffffff' : M.FARBEN[w], BONUS = 3, RUNDEN = 3;

  let modus = 'menu', pause = false, jetzt = 0;
  let sitz = B.players > 1 ? String(B.players) : B.players === 1 ? '1' : '2', stufe = lager.get('stufe', 'mittel');
  let leute = [], rest = [], cur = 0, erster = 0, tour = [], nr = 0, stoesse = 0;
  let def = TISCHE[0], welt = null, tisch = null, sicht = { s: 1, ox: 0, oy: 0, dpr: 1, w: 1, h: 1 };
  let winkel = -Math.PI / 2, kraft = 0, effet = { x: 0, y: 0 }, hand = false, griff = null, zug = null, plan = null, warte = 0, linie = null, schlag = null;
  let mats = [], fall = [], funken = [], knall = {}, geübt = lager.get('geuebt', 0);

  /* ---------- Bild ---------- */
  function groesse() {
    const dpr = Math.min(2.5, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const oben = $('btnPause').getBoundingClientRect().bottom + 7, unten = $('panel').getBoundingClientRect().top - 5, s = Math.min(W / 364, (unten - oben) / 604);
    sicht = { w: cv.width, h: cv.height, s: s * dpr, ox: (W - 360 * s) / 2 * dpr, oy: ((oben + unten) / 2 - 300 * s) * dpr, dpr }; tisch = welt ? M.backe(def, sicht) : null;
  }
  const inWelt = e => [(e.clientX * sicht.dpr - sicht.ox) / sicht.s, (e.clientY * sicht.dpr - sicht.oy) / sicht.s];

  /* ---------- Partie ---------- */
  function start(tische) {
    const bot = sitz === 'bot', n = bot ? 2 : Number(sitz);
    leute = Array.from({ length: n }, (_, i) => ({ i, bot: bot && i === 1, name: n === 1 || (bot && !i) ? 'Du' : bot ? 'Bot' : B.names[i], punkte: 0 }));
    tour = tische; nr = 0; erster = n > 1 ? Math.floor(Math.random() * n) : 0; document.body.classList.add('play'); neuerTisch();
  }
  function neuerTisch() {
    def = TISCHE.find(t => t.id === tour[nr]); const n = leute.length;
    rest = Array(n).fill(Rg.KUGELN[n]); welt = K.aufbau(def, n, Rg.KUGELN[n]); mats = welt.balls.map(() => M.zufall()); fall = []; funken = []; knall = {}; stoesse = 0;
    cur = (erster + nr) % n; hand = false; modus = 'intro'; warte = 2.6; zeige(null); setPause(false); groesse();
    $('intro').children[0].textContent = def.name; $('intro').children[1].textContent = def.text; $('intro').classList.add('show');
    document.querySelector('meta[name=theme-color]').content = def.boden[0]; dran(true);
  }
  function introWeg() { $('intro').classList.remove('show'); if (modus === 'intro') { modus = 'ziel'; anzeige(); } }

  function dran(neu) {
    plan = null; zug = griff = null; kraft = 0; effet = { x: 0, y: 0 }; if (!neu) { modus = 'ziel'; if (leute.length > 1) T.dran(cur); }
    // Queue zeigt am Anfang auf die nächste eigene Kugel
    const w = welt.weiss, soll = rest[cur] > 0 ? cur : K.SCHWARZ, z = neu ? [def.haufen || [180, 300]].map(p => ({ x: p[0], y: p[1] }))[0] : welt.balls.filter(b => b.da && b.wer === soll).sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y))[0];
    if (z) winkel = Math.atan2(z.y - w.y, z.x - w.x);
    anzeige(); effetBild();
  }
  function stosse(p) {
    schlag = { t: 0, von: p, kraft: p, wer: cur, eff: { ...effet } }; modus = 'schlag'; kraft = 0; zug = griff = null; stoesse++;
    if (!leute[cur].bot && geübt < 3) lager.set('geuebt', ++geübt); anzeige(); queueBild(0);
  }
  const holeZurueck = liste => { for (const f of liste) { const b = welt.balls.find(q => !q.da && q.wer === f); if (b) { welt.zurueck(b); puste(b.x, b.y, FARBE(f), 10); } } };

  function abrechnen() {
    const s = welt.stoss, e = Rg.werte(rest, cur, s), p = leute[cur], n = leute.length, naechster = (cur + 1) % n, wer = leute[e.nochmal ? cur : naechster];
    if (e.sieg) return fertig();
    holeZurueck(e.zurueck); if (e.weiss) holeZurueck([K.WEISS]);
    hand = !!e.foul; if (e.foul && n === 1) stoesse++;
    const legt = n === 1 ? 'Ein Stoß extra, leg sie neu hin' : wer.name === 'Du' ? 'Du darfst sie hinlegen, wo du willst' : `${wer.name} darf sie hinlegen, wo es passt`;
    if (e.zurueck.length) { sag(e.frueh ? 'Schwarze zu früh!' : 'Schwarze ungültig!', e.zurueck.length > 1 ? 'Sie kommt zurück und eine eigene dazu' : 'Sie kommt zurück', 2100); T.schade(); }
    else if (e.weiss) { sag('Weiße versenkt!', legt, 2000); T.schade(); }
    else if (e.foul) { sag('Nichts getroffen!', legt, 2000); T.schade(); }
    else if (e.eigene && rest[cur] === 0) { sag('Jetzt die Schwarze!', '', 1500); T.gut(); }
    else if (e.eigene > 1) { sag(e.eigene > 2 ? 'Gleich drei!' : 'Doppelt!', '', 1300); T.gut(); }
    else if (e.fremde.length) { const q = leute[e.fremde[0]]; sag(q.name === 'Du' ? 'Danke, Bot!' : `Geschenk für ${q.name}!`, '', 1300); }
    else if (e.eigene) T.gut();
    if (!e.nochmal) cur = naechster;
    anzeige();
    if (welt.beginneUmzug()) modus = 'umzug'; else dran();
  }
  /** Was beim Umzug von selbst ins Loch fällt, zählt für die Farbe. */
  function nachUmzug() {
    const v = welt.stoss.versenkt;
    for (const f of v) if (f >= 0 && f < rest.length) rest[f]--;
    if (v.includes(K.SCHWARZ)) holeZurueck([K.SCHWARZ]);
    if (v.includes(K.WEISS)) { holeZurueck([K.WEISS]); hand = true; }
    if (v.length) sag('Vom Loch erwischt!', v.includes(K.WEISS) ? 'Die Weiße darf neu gelegt werden' : '', 1500);
    dran();
  }

  function fertig() {
    modus = 'card'; const n = leute.length, p = leute[cur], letzte = nr === tour.length - 1, grossTour = tour.length > 1; anzeige();
    let titel, text = ''; const el = $('score'); el.textContent = '';
    if (n === 1) {
      const alt = lager.get('rekord', {}), r = alt[def.id]; titel = `${stoesse} Stöße`;
      if (r === undefined || stoesse < r) { alt[def.id] = stoesse; lager.set('rekord', alt); text = r === undefined ? `Dein erster Rekord am Tisch „${def.name}“` : `Neuer Rekord, vorher ${r}`; B.win(0); } else text = `Dein Rekord am Tisch „${def.name}“: ${r}`;
      T.sieg(); konfetti(0);
    } else {
      leute.forEach((q, i) => { q.plus = Rg.KUGELN[n] - rest[i] + (i === cur ? BONUS : 0); q.punkte += q.plus; });
      const hoch = Math.max(...leute.map(q => q.punkte)), sieger = !grossTour ? [p] : letzte ? leute.filter(q => q.punkte === hoch) : [p];
      titel = sieger.length > 1 ? 'Gleichstand!' : sieger[0].name === 'Du' ? 'Du gewinnst!' : sieger[0].bot ? 'Der Bot gewinnt!' : `${sieger[0].name} gewinnt!`;
      if (grossTour && !letzte) { titel = p.name === 'Du' ? 'Der Tisch gehört dir!' : `Der Tisch gehört ${p.name === 'Bot' ? 'dem Bot' : p.name}!`; text = `Als Nächstes: ${TISCHE.find(t => t.id === tour[nr + 1]).name}`; } else if (grossTour) text = 'Die Kneipentour ist zu Ende';
      if (letzte) sieger.forEach(q => { if (!q.bot) B.win(q.i); konfetti(q.i); });
      if (grossTour) for (const q of [...leute].sort((a, b) => b.punkte - a.punkte)) {
        const d = document.createElement('div'); d.className = 'line'; d.style.cssText = `--c:${M.FARBEN[q.i]};--o:${auf(M.FARBEN[q.i])}`;
        const a = document.createElement('b'), m = document.createElement('span'), z = document.createElement('strong'); a.textContent = q.name; m.textContent = q === p ? `${q.plus - BONUS} Kugeln + ${BONUS}` : q.plus === 1 ? '1 Kugel' : `${q.plus} Kugeln`; z.textContent = q.punkte; d.append(a, m, z); el.append(d);
      }
      sieger.every(q => q.bot) ? T.schade() : T.sieg();
    }
    $('cardTitle').textContent = titel; $('cardText').textContent = text; $('btnNext').textContent = letzte ? 'Nochmal' : 'Weiterziehen'; $('cardMore').hidden = !letzte;
    warte = 0.9;
  }

  /* ---------- Anzeige ---------- */
  function zeige(id) { for (const s of ['menu', 'tables', 'card', 'pause', 'spin']) $(s).classList.toggle('show', s === id); }
  let sagT = 0;
  function sag(t, klein, ms) { const e = $('say'), s = document.createElement('span'); e.textContent = ''; s.textContent = t; if (klein) { const k = document.createElement('small'); k.textContent = klein; s.append(k); } e.append(s); e.classList.add('show'); clearTimeout(sagT); sagT = setTimeout(() => e.classList.remove('show'), ms); }
  const amZug = () => modus === 'ziel' && !pause && leute[cur] && !leute[cur].bot;
  function anzeige() {
    const p = leute[cur]; if (!p) return; const n = leute.length, el = $('chips'); el.textContent = '';
    leute.forEach((q, i) => {
      const d = document.createElement('div'); d.className = 'chip' + (i === cur ? ' now' : ''); d.style.cssText = `--c:${M.FARBEN[i]};--o:${auf(M.FARBEN[i])}`; d.setAttribute('aria-label', `${q.name}: noch ${rest[i]} Kugeln`);
      if (n === 1) { d.style.flexBasis = '190px'; }
      if (rest[i] === 0) { const s = document.createElement('em'); s.textContent = '8'; d.append(s); } else for (let k = 0; k < Rg.KUGELN[n]; k++) { const u = document.createElement('u'); if (k >= rest[i]) u.className = 'weg'; d.append(u); }
      el.append(d);
    });
    const st = document.documentElement.style; st.setProperty('--who', M.FARBEN[p.i]); st.setProperty('--on', auf(M.FARBEN[p.i]));
    $('who').textContent = n === 1 ? `${stoesse + (modus === 'ziel' || modus === 'intro' ? 1 : 0)}. Stoß` : p.name === 'Du' ? 'Du bist dran' : p.name === 'Bot' ? 'Der Bot ist dran' : `${p.name} ist dran`;
    $('tip').textContent = p.bot ? '' : hand && modus === 'ziel' ? 'Weiße verschieben, dann zielen' : geübt < 3 ? 'Auf dem Tisch wischen: zielen' : rest[cur] === 0 ? 'Die Schwarze fehlt noch' : tour.length > 1 ? `Tisch ${nr + 1} von ${tour.length}` : def.name;
    document.body.classList.toggle('wait', !(modus === 'ziel' || modus === 'intro') || p.bot);
  }
  const zugMax = () => Math.min(200, $('queue').clientWidth * 0.66);
  function queueBild(k) { $('stick').style.transform = `translateX(${-k * zugMax()}px)`; $('fill').style.width = k ? `${k * zugMax() + 6}px` : 0; $('queue').setAttribute('aria-valuenow', Math.round(k * 100)); $('queue').querySelector('span').textContent = k ? `Kraft ${Math.round(k * 100)} %` : geübt < 3 ? 'Hier ziehen, loslassen' : ''; }
  function effetBild() {
    const setz = (el, r) => { el.style.transform = `translate(${effet.x * r}px, ${-effet.y * r}px)`; }; setz($('btnSpin').firstElementChild, 19); setz($('ball').lastElementChild, 70); linie = null;
    const o = effet.y > 0.2 ? 'Die Weiße läuft nach dem Treffer weiter' : effet.y < -0.2 ? 'Die Weiße kommt nach dem Treffer zurück' : '', s = effet.x > 0.2 ? 'biegt nach rechts ab' : effet.x < -0.2 ? 'biegt nach links ab' : '';
    $('spinText').textContent = o && s ? `${o} und ${s}` : o || (s ? `Die Weiße ${s}` : 'Tippe auf die Kugel, wo der Queue treffen soll');
  }

  /* ---------- Effekte ---------- */
  function puste(x, y, f, n, v) { for (let i = 0; i < n && funken.length < 260; i++) { const a = Math.random() * 6.3, q = (v || 90) * (0.3 + Math.random()); funken.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: 1.5 + Math.random() * 2.3, f, t: 0.35 + Math.random() * 0.3, g: 0 }); } }
  function konfetti(i) { for (let k = 0; k < 90; k++) funken.push({ x: Math.random() * 360, y: -20 - Math.random() * 130, vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 120, r: 3 + Math.random() * 3, f: k % 2 ? M.FARBEN[i] : ['#fff6e6', '#ffb21f', '#ff8fb8'][k % 3], t: 2.8 + Math.random(), g: 60 }); }
  function melde(e) {
    if (e.typ === 'stoss') { T.stoss(e.kraft); summ(8); }
    else if (e.typ === 'klack') { T.klack(e.kraft); if (e.kraft > 0.35) { puste(e.x, e.y, '#ffffff', 5, 80); summ(6); } }
    else if (e.typ === 'bande') { T.bande(e.kraft); if (e.kraft > 0.4) puste(e.x, e.y, '#ffffff90', 4, 50); }
    else if (e.typ === 'balken') T.balken(e.kraft);
    else if (e.typ === 'pilz') { T.pilz(); knall[e.extra] = 1; puste(e.x, e.y, '#fff6c8', 6, 110); summ(8); }
    else if (e.typ === 'tor') { if (e.kraft) T.tor(); puste(e.x, e.y, e.extra, 9, 100); }
    else if (e.typ === 'umzug') T.umzug(!!def.scheibe);
    else if (e.typ === 'loch') { T.loch(); const l = e.extra.loch; fall.push({ x: e.x, y: e.y, lx: l[0], ly: l[1], wer: e.extra.wer, m: mats[e.extra.id], t: 0 }); puste(l[0], l[1], FARBE(e.extra.wer), 12, 110); summ(20); }
  }

  /* ---------- Takt ---------- */
  let rueck = 0, vorher = 0;
  function bild(ms) {
    requestAnimationFrame(bild); const dt = Math.min(0.05, (ms - vorher) / 1000 || 0); vorher = ms; if (pause || document.hidden) return;
    jetzt += dt; if (modus === 'menu' || !welt) return;
    if (modus === 'intro' && (warte -= dt) <= 0) introWeg();
    if (modus === 'card' && warte > 0 && (warte -= dt) <= 0) zeige('card');
    if (modus === 'schlag') { schlag.t += dt; if (schlag.t > 0.09) { welt.spiele(winkel, schlag.kraft, schlag.eff.x, schlag.eff.y); schlag.weg = [welt.weiss.x, welt.weiss.y]; modus = 'roll'; rueck = 0; hand = false; anzeige(); } }
    if (modus === 'roll' || modus === 'umzug') {
      rueck += dt; let n = 0;
      while (rueck >= K.DT && n++ < 14) {
        rueck -= K.DT; welt.step();
        if (welt.ruhig) break;
      }
      welt.balls.forEach((b, i) => { if (b.da && !b.ruht) mats[i] = M.drehe(mats[i], b.wx, b.wy, b.wz, dt); });
      const liste = welt.events; welt.events = []; liste.forEach(melde);
      if (welt.ruhig && !fall.length) modus === 'roll' ? abrechnen() : nachUmzug();
    }
    if (modus === 'ziel' && leute[cur].bot) bot(dt);
    if (schlag && schlag.weg) { schlag.t += dt; if (schlag.t > 0.5) schlag = null; }
    fall = fall.filter(f => (f.t += dt * 4) < 1); for (const k in knall) knall[k] = Math.max(0, knall[k] - dt * 5);
    funken = funken.filter(f => { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += f.g * dt; return f.t > 0; });
    male();
  }
  function bot(dt) {
    if (!plan) { plan = { d: new window.Bot.Denker(welt, rest, cur, stufe, hand), t: 0 }; return; }
    plan.t += dt;
    if (!plan.s) { if (plan.d.arbeite(8) && plan.t > 0.7) { plan.s = plan.d.stoss(); plan.t = 0; plan.von = winkel; if (plan.s.pos) { plan.p0 = [welt.weiss.x, welt.weiss.y]; } effet = { x: plan.s.seite, y: plan.s.hoch }; effetBild(); } return; }
    const u = klemme(plan.t / 0.6, 0, 1), w = u * u * (3 - 2 * u), s = plan.s;
    if (plan.p0) { welt.weiss.x = plan.p0[0] + (s.pos[0] - plan.p0[0]) * w; welt.weiss.y = plan.p0[1] + (s.pos[1] - plan.p0[1]) * w; }
    let d = s.winkel - plan.von; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; winkel = plan.von + d * w;
    kraft = s.kraft * klemme((plan.t - 0.7) / 0.45, 0, 1); if (plan.t > 1.3) { winkel = s.winkel; stosse(s.kraft); }
  }

  function male() {
    const s = sicht; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tisch, 0, 0); c.setTransform(s.s, 0, 0, s.s, s.ox, s.oy); M.boden(c, welt, jetzt, knall);
    for (const f of fall) { const u = Math.min(1, f.t * 1.4), r = K.R * (1 - f.t * 0.75); c.globalAlpha = 1 - f.t * 0.6; M.kugel(c, f.x + (f.lx - f.x) * u, f.y + (f.ly - f.y) * u, r, f.wer, f.m); c.globalAlpha = 1; }
    const w = welt.weiss, ich = amZug() || modus === 'intro' && !leute[cur].bot, balls = welt.balls.filter(b => b.da); for (const b of balls) M.schatten(c, b.x, b.y, K.R);
    M.balken(c, welt);
    if (modus === 'ziel' && rest[cur] === 0) for (const b of balls) if (b.wer === K.SCHWARZ) M.ring(c, b.x, b.y, K.R + 4 + Math.sin(jetzt * 5) * 1.5, 2.5, M.FARBEN[cur]);
    if (ich && hand) { M.ring(c, w.x, w.y, K.R + 9 + Math.sin(jetzt * 4) * 2, 3, '#e8336d'); }
    for (const b of balls) M.kugel(c, b.x, b.y, K.R, b.wer, mats[b.id]);
    if (ich) {
      const p = kraft || 0.55, id = [winkel, p, effet.x, effet.y, w.x, w.y].join(); if (!linie || linie.id !== id) { linie = K.ziel(welt, winkel, p, effet.x, effet.y); linie.id = id; }
      M.linie(c, linie, f => f === K.SCHWARZ ? '#d9d0e6' : FARBE(f), w.x, w.y);
    }
    if (modus === 'ziel' || modus === 'intro') M.queue(c, w.x, w.y, winkel, 16 + kraft * 80, M.FARBEN[cur]);
    else if (modus === 'schlag') M.queue(c, w.x, w.y, winkel, 16 + schlag.von * 80 * (1 - schlag.t / 0.09), M.FARBEN[cur]);
    else if (schlag && schlag.weg) M.queue(c, ...schlag.weg, winkel, 12, M.FARBEN[schlag.wer], Math.max(0, 1 - schlag.t * 2.4));
    for (const f of funken) { c.globalAlpha = Math.min(1, f.t * 3); M.scheibe(c, f.x, f.y, f.r, f.f); } c.globalAlpha = 1;
  }

  /* ---------- Bedienung ---------- */
  const richtung = p => Math.atan2(p[1] - welt.weiss.y, p[0] - welt.weiss.x);
  cv.addEventListener('pointerdown', e => {
    T.an(); if (modus === 'intro') introWeg(); if (!amZug() || griff || zug) return; $('say').classList.remove('show');
    const p = inWelt(e), w = welt.weiss, d = Math.hypot(p[0] - w.x, p[1] - w.y);
    griff = { id: e.pointerId, art: hand && d < 34 ? 'legen' : 'zielen', x: e.clientX, y: e.clientY, t: performance.now(), a: richtung(p), nah: d < 45, dx: w.x - p[0], dy: w.y - p[1], tipp: true };
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* künstliche Zeiger */ }
  });
  cv.addEventListener('pointermove', e => {
    if (!griff || griff.id !== e.pointerId || !amZug()) return; const p = inWelt(e), g = griff;
    if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 6) g.tipp = false;
    if (g.art === 'legen') { const x = p[0] + g.dx, y = p[1] + g.dy, w = welt.weiss; for (const [q, r] of [[x, y], [x, w.y], [w.x, y]]) if (welt.frei(q, r, w)) { w.x = q; w.y = r; break; } return; }
    // Der Queue dreht sich mit dem Finger um die Weiße: weit weg wischen zielt genauer
    const a = richtung(p); if (g.nah) { if (Math.hypot(p[0] - welt.weiss.x, p[1] - welt.weiss.y) > 25) winkel = a; } else { let d = a - g.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; winkel += d; } g.a = a;
  });
  cv.addEventListener('pointerup', e => { if (!griff || griff.id !== e.pointerId) return; if (griff.tipp && performance.now() - griff.t < 220 && griff.art === 'zielen' && !griff.nah && amZug()) winkel = richtung(inWelt(e)); griff = null; });
  cv.addEventListener('pointercancel', () => { griff = null; });
  cv.addEventListener('contextmenu', e => e.preventDefault());

  const q = $('queue');
  q.addEventListener('pointerdown', e => { T.an(); if (modus === 'intro') introWeg(); if (!amZug() || zug) return; griff = null; zug = { id: e.pointerId, x: e.clientX }; try { q.setPointerCapture(e.pointerId); } catch (err) { /* künstliche Zeiger */ } });
  q.addEventListener('pointermove', e => { if (!zug || zug.id !== e.pointerId) return; const d = zug.x - e.clientX; kraft = d < 8 ? 0 : klemme((d - 8) / (zugMax() - 8), 0.02, 1); queueBild(kraft); });
  q.addEventListener('pointerup', e => { if (!zug || zug.id !== e.pointerId) return; const k = kraft; zug = null; if (k > 0 && amZug()) stosse(k); else { kraft = 0; queueBild(0); } });
  q.addEventListener('pointercancel', () => { zug = null; kraft = 0; queueBild(0); });
  addEventListener('keydown', e => {
    if (!amZug() || $('spin').classList.contains('show')) return; const fein = e.shiftKey ? 0.001 : 0.006;
    if (e.key === 'ArrowLeft') winkel -= fein; else if (e.key === 'ArrowRight') winkel += fein;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { kraft = klemme(kraft + (e.key === 'ArrowDown' ? 0.05 : -0.05), 0, 1); queueBild(kraft); } else if (e.key === 'Enter' && kraft > 0 && e.target.tagName !== 'BUTTON') stosse(kraft); else return; e.preventDefault();
  });

  const ball = $('ball'); let dreht = null;
  const setzeEffet = e => { const r = ball.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 70, y = -(e.clientY - r.top - r.height / 2) / 70; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } effet = { x: Math.abs(x) < 0.12 ? 0 : x, y: Math.abs(y) < 0.12 ? 0 : y }; effetBild(); };
  ball.addEventListener('pointerdown', e => { dreht = e.pointerId; try { ball.setPointerCapture(dreht); } catch (err) { /* künstliche Zeiger */ } setzeEffet(e); });
  ball.addEventListener('pointermove', e => { if (dreht === e.pointerId) setzeEffet(e); });
  for (const t of ['pointerup', 'pointercancel']) ball.addEventListener(t, () => { dreht = null; });
  $('btnSpin').addEventListener('click', () => { T.an(); if (modus === 'intro') introWeg(); if (amZug()) zeige('spin'); });
  $('btnSpinOk').addEventListener('click', () => zeige(null)); $('btnMid').addEventListener('click', () => { effet = { x: 0, y: 0 }; effetBild(); });
  $('spin').addEventListener('click', e => { if (e.target === $('spin')) zeige(null); });

  /* ---------- Menüs ---------- */
  const mische = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const zufallsTische = n => mische(TISCHE.map(t => t.id)).slice(0, n);
  function menu() {
    modus = 'menu'; leute = []; welt = null; document.body.classList.remove('play', 'wait'); $('intro').classList.remove('show'); $('say').classList.remove('show'); setPause(false); zeige('menu'); sitze();
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); document.querySelector('meta[name=theme-color]').content = '#137a68';
  }
  function wahl(el, liste, ist, tu) { el.textContent = ''; for (const [id, name, punkte] of liste) { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === ist); if (punkte) { const i = document.createElement('i'); for (const k of punkte) { const u = document.createElement('u'); u.style.setProperty('--c', M.FARBEN[k]); i.append(u); } b.append(i); } b.append(name); b.addEventListener('click', () => { T.an(); tu(id); sitze(); }); el.append(b); } }
  function sitze() {
    wahl($('seats'), [['1', 'Allein', [0]], ['bot', 'Mit Bot', [0, 1]], ['2', 'Zu zweit', [0, 1]], ['3', 'Zu dritt', [0, 1, 2]], ['4', 'Zu viert', [0, 1, 2, 3]]], sitz, id => { sitz = id; });
    wahl($('level'), [['leicht', 'Anfänger'], ['mittel', 'Stammgast'], ['schwer', 'Profi']], stufe, id => { stufe = id; lager.set('stufe', id); }); $('level').hidden = sitz !== 'bot';
    $('btnTour').innerHTML = sitz === '1' ? '<b>Irgendein Tisch</b><small>Mit wenigen Stößen abräumen</small>' : '<b>Kneipentour</b><small>Drei Tische, jede Kugel zählt</small>';
  }
  function tische() {
    const g = $('grid'), rek = lager.get('rekord', {}); g.textContent = '';
    for (const d of TISCHE) {
      const b = document.createElement('button'), s = 0.7, v = { w: 360 * s, h: 600 * s, s, ox: 0, oy: 0 }, k = M.backe(d, v), x = k.getContext('2d'), w = K.aufbau(d, 2, 5); x.setTransform(s, 0, 0, s, 0, 0); M.boden(x, w, 0, {});
      for (const q of w.balls) { M.schatten(x, q.x, q.y, K.R); M.kugel(x, q.x, q.y, K.R, q.wer, M.zufall()); } M.balken(x, w);
      b.append(k, d.name); const r = document.createElement('small'); r.textContent = sitz === '1' && rek[d.id] ? `Rekord ${rek[d.id]}` : ''; if (sitz === '1') b.append(r); b.addEventListener('click', () => { T.an(); start([d.id]); }); g.append(b);
    }
    zeige('tables'); g.scrollTop = 0;
  }
  function setPause(p) { pause = p; griff = zug = null; kraft = 0; queueBild(0); T.still(p); }
  function regelText() {
    const n = leute.length, z = n === 1 ? ['Räum alle roten Kugeln ab, dann die Schwarze.', 'Weiße im Loch oder nichts getroffen: ein Stoß extra.'] : ['Jeder hat eine Farbe. Erst alle eigenen Kugeln ins Loch, dann die Schwarze.', 'Eigene versenkt: nochmal dran.', 'Weiße im Loch oder nichts getroffen: Der Nächste legt die Weiße hin, wo er will.'];
    $('rules').textContent = ''; for (const t of [...z, 'Schwarze zu früh: Sie kommt zurück und eine eigene dazu.', 'Der rosa Punkt auf der Weißen unten stellt den Effet ein.']) { const li = document.createElement('li'); li.textContent = t; $('rules').append(li); }
  }
  $('btnPause').addEventListener('click', () => { if (modus === 'card') return; regelText(); setPause(true); zeige('pause'); });
  $('btnGo').addEventListener('click', () => { setPause(false); zeige(null); });
  $('btnRestart').addEventListener('click', () => start(tour));
  $('btnMenu').addEventListener('click', menu); $('btnModes').addEventListener('click', menu); $('btnBack').addEventListener('click', () => zeige('menu')); $('btnPick').addEventListener('click', () => { T.an(); tische(); });
  $('btnTour').addEventListener('click', () => { T.an(); start(zufallsTische(sitz === '1' ? 1 : RUNDEN)); });
  $('btnNext').addEventListener('click', () => { T.an(); if (nr < tour.length - 1) { nr++; neuerTisch(); } else start(tour.length > 1 ? zufallsTische(RUNDEN) : tour); });
  document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', () => B.home()));
  const stumm = () => document.body.classList.toggle('mute', T.stumm); $('btnSound').addEventListener('click', () => { T.an(); T.umschalten(); stumm(); });
  B.onPause(p => { if (p) setPause(true); else if (!$('pause').classList.contains('show')) setPause(false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { griff = zug = null; kraft = 0; queueBild(0); } if (!pause) T.still(document.hidden); });
  addEventListener('resize', groesse);

  window.Spiel = { get modus() { return modus; }, get welt() { return welt; }, get leute() { return leute; }, get rest() { return rest; }, get cur() { return cur; }, get hand() { return hand; }, get winkel() { return winkel; }, get sicht() { return sicht; }, start, sitz(s) { sitz = s; } };
  fetch('titel.svg').then(r => r.text()).then(t => { $('hero').innerHTML = t; }).catch(() => {});
  stumm(); menu(); groesse(); requestAnimationFrame(bild); document.fonts.load('20px "Bagel Fat One"').catch(() => {});
})();
