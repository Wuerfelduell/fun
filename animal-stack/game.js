/* Animal Stack: Ablauf, Steuerung, Kamera. */
(function () {
  'use strict';
  const { Tower, Bot, FORMS, extent, hangY, STEP, WATER, DECK } = window.Stack;
  const $ = id => document.getElementById(id), body = document.body;
  const B = window.Bande || { players: null, colors: ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a'], names: ['Rot', 'Blau', 'Gelb', 'Grün'], home() { location.href = '../spiele/'; }, win() {}, onPause() {} };
  const cv = $('view'), g = cv.getContext('2d');
  const INK = '#1c2747';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = Math.random;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
  const metres = h => h.toFixed(1).replace('.', ',') + ' m';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get: k => { try { return localStorage.getItem('animalstack.' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('animalstack.' + k, v); } catch (e) { /* ohne Speicher */ } } };

  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12 2 8a5.300 5.300 0 0 1 10-2.400A5.300 5.300 0 0 1 22 8c0 4-3 7.500-10 13z"/></svg>';
  const ROBOT = '<svg class="bot" viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13.500v1M15 13.500v1"/></svg>';

  let W = 0, H = 0, dpr = 1, S = 50;
  let mode = 'menu', kindOfGame = null;     // menu | aim | bot | fall | over
  let paused = false, tower, players, cur, held, next, bag, best = parseFloat(store.get('best')) || 0;
  let clock = 0, acc = 0, slow = 0, fallT = 0, bot = null, botT = 0, shake = 0, turnFallen = 0, photo = null, topNow = 0, hinted = false, slowed = false;
  let swimmers = [], drops = [], cam = { up: 0, z: 1 };
  let inset = { top: 70, bottom: 130 };
  const spin = { dir: 0, t: 0 };

  // ---- Größe und Kamera -------------------------------------------------
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    S = Math.min(W / 8.2, H / 12.5);
    measure(); drawNext();
  }
  function measure() {
    const sheet = document.querySelector('.sheetwrap.show:not(.dim) .sheet');
    const wide = W >= 700 && H <= 560;
    inset.bottom = sheet ? (wide ? 20 : sheet.offsetHeight) : wide ? 90 : $('panel').offsetHeight;
    inset.top = mode === 'menu' ? $('menu').querySelector('h1').offsetHeight + 24 : 66;
  }
  // Bildzeile des Decks, wenn die Kamera ganz unten ist
  const sea = () => Math.min(2.7, H / S * 0.2);
  function view() {
    const s = S * cam.z;
    return { W, H, s, y0: H - inset.bottom - sea() * s + cam.up * s, t: clock };
  }
  function moveCamera(dt) {
    const base = H - inset.bottom, wreck = mode === 'fall' && (tower.fallen.length > turnFallen || falling());
    let up = 0, z = 1;
    if (mode === 'menu' || mode === 'over' || wreck) {
      const room = (base - inset.top) / S;
      z = clamp(room / (topNow + sea() + 0.6), 0.3, 1);
    } else {
      const free = (base - inset.top) / S - sea();   // Meter über dem Deck, die ohne Schwenk zu sehen sind
      up = Math.max(0, topNow + 0.6 + 3.3 - free);
    }
    const k = 1 - Math.exp(-dt * (wreck ? 5 : 3.2));
    cam.up += (up - cam.up) * k; cam.z += (z - cam.z) * k;
  }
  // unterwegs ins Wasser (wer nur an der Bordwand hängt, zählt nicht)
  const falling = () => tower.items.some(i => i.y > 0.35 && i.body.getLinearVelocity().length() > 0.3);

  // ---- Runde ------------------------------------------------------------
  function draw() {
    if (!bag.length) { bag = FORMS.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
    return { kind: bag.pop(), flip: rnd() < 0.5 };
  }
  function start(kind) {
    kindOfGame = kind;
    const solo = kind === 'solo', n = solo ? 1 : kind === 'bot' ? 2 : +kind;
    players = Array.from({ length: n }, (_, i) => ({ i, hearts: solo ? 3 : 2, max: solo ? 3 : 2, joker: 1, bot: kind === 'bot' && i === 1, name: kind === 'bot' ? (i ? 'Der Bot' : 'Du') : B.names[i], color: B.colors[i] }));
    show(null); body.classList.add('play');
    reset(); cur = 0;
    chips(); measure(); turn();
  }
  function reset() {
    tower = new Tower(); tower.onHit = hit; bag = []; next = draw(); held = null;
    swimmers = []; drops = []; photo = null; topNow = 0; turnFallen = 0; paused = false; bot = null; hinted = false;
  }
  function take(p) {
    held = { kind: p.kind, flip: p.flip, x: 0, a: 0, ta: 0, y: hangY(topNow, p.kind, p.flip, 0) - 5 };
  }
  function turn(keep) {
    if (!keep) { take(next); next = draw(); drawNext(); }
    const p = players[cur];
    mode = p.bot ? 'bot' : 'aim'; bot = null; botT = 0;
    body.style.setProperty('--who', p.color);
    $('panel').classList.toggle('wait', !!p.bot);
    joker(); chips();
    if (players.length > 1) { say(p.bot ? 'Der Bot ist dran' : kindOfGame === 'bot' ? 'Du bist dran' : p.name + ' ist dran', 1100); window.Sound.turn(cur); }
    if (!hinted && !p.bot) setTimeout(() => $('hint').classList.toggle('show', mode === 'aim' && !hinted), players.length > 1 ? 1250 : 300);
  }
  function release() {
    if (mode !== 'aim' && mode !== 'bot' && mode !== 'menu') return;
    const h = held; if (!h) return;
    held = null;
    tower.add(h.kind, h.flip, h.x, h.y, h.a);
    const menu = mode === 'menu';
    if (!menu) { mode = 'fall'; $('panel').classList.add('wait'); $('hint').classList.remove('show'); }
    fallT = 0; acc = 0; slowed = false; turnFallen = tower.fallen.length;
    window.Sound.drop();
  }
  function settle() {
    tower.freeze(); topNow = tower.height();
    const fell = tower.fallen.slice(turnFallen);
    if (!photo || topNow > photo.h) photo = { h: topNow, items: tower.items.map(i => ({ kind: i.kind, flip: i.flip, x: i.x, y: i.y, a: i.a })) };
    const p = players[cur];
    if (fell.length) {
      p.hearts--; chips();
      const alive = players.filter(q => q.hearts > 0);
      if (!alive.length || (players.length > 1 && alive.length === 1)) return finish(alive[0] || null);
      window.Sound.lose();
      say(fell.length === 1 ? FORMS[fell[0].kind].def.name + ' geht baden!' : fell.length + ' Tiere gehen baden!', 1500, true);
      mode = 'pause'; setTimeout(() => { if (mode === 'pause') { advance(); turn(); } }, 1500);
      return;
    }
    advance(); turn();
  }
  function advance() { do cur = (cur + 1) % players.length; while (players[cur].hearts <= 0); }
  function finish(winner) {
    mode = 'over'; body.classList.remove('play');
    const h = photo ? photo.h : 0, n = photo ? photo.items.length : 0, animals = n === 1 ? '1 Tier' : n + ' Tiere';
    const big = $('overBig');
    if (kindOfGame === 'solo') {
      const rec = h > best + 0.04;
      $('overTitle').textContent = rec ? 'Neuer Rekord!' : 'Dein höchster Turm';
      big.textContent = metres(h);
      $('overText').textContent = animals + ' gestapelt.' + (rec ? (best ? ' Vorher waren es ' + metres(best) + '.' : '') : ' Dein Rekord: ' + metres(best) + '.');
      if (rec) { best = h; store.set('best', h.toFixed(2)); window.Sound.win(); } else window.Sound.lose();
    } else {
      const me = kindOfGame === 'bot';
      $('overTitle').textContent = me ? (winner.bot ? 'Der Bot gewinnt' : 'Du gewinnst!') : winner.name + ' gewinnt!';
      big.textContent = '';
      $('overText').textContent = 'Höchster Turm: ' + metres(h) + ', ' + animals + '.';
      if (!winner.bot) { B.win(winner.i); window.Sound.win(); } else window.Sound.lose();
    }
    show('over'); shoot();
  }
  function pass() {
    if (mode !== 'aim') return;
    const p = players[cur]; if (!p.joker) return;
    p.joker = 0; window.Sound.tick();
    if (kindOfGame === 'solo') { const h = held; take(next); next = { kind: h.kind, flip: h.flip }; drawNext(); joker(); return; }
    const n = held; advance(); take(n); turn(true);
    say(players[cur].bot ? 'Der Bot muss ran' : 'Geschenk für ' + players[cur].name + '!', 1300);
  }

  // ---- Anzeige ----------------------------------------------------------
  function show(id) {
    for (const s of document.querySelectorAll('.sheetwrap')) s.classList.toggle('show', s.id === id);
    measure();
  }
  function chips() {
    const box = $('chips');
    if (kindOfGame === 'solo') {
      const p = players[0], top = photo ? photo.h : 0;
      box.innerHTML = `<div class="score"><b>${metres(top)}</b><span aria-label="${p.hearts} Herzen">${HEART.repeat(p.max)}</span></div>`;
      box.querySelectorAll('svg').forEach((s, k) => s.classList.toggle('gone', k >= p.hearts));
      return;
    }
    if (box.children.length !== players.length || !box.querySelector('.chip'))
      box.innerHTML = players.map(p => `<div class="chip" style="--c:${p.color}${p.i === 2 ? ';color:' + INK : ''}">${p.bot ? ROBOT : ''}${HEART.repeat(p.max)}</div>`).join('');
    players.forEach((p, i) => {
      const c = box.children[i];
      c.classList.toggle('now', i === cur && p.hearts > 0); c.classList.toggle('out', p.hearts <= 0);
      c.setAttribute('aria-label', `${p.name}: ${p.hearts} Herzen`);
      c.querySelectorAll('svg:not(.bot)').forEach((s, k) => s.classList.toggle('gone', k >= p.hearts));
    });
  }
  function joker() {
    const p = players[cur], b = $('btnJoker');
    b.hidden = !p.joker || p.bot;
    b.innerHTML = kindOfGame === 'solo'
      ? '<svg viewBox="0 0 24 24"><path d="M4 9h14l-4-4M20 15H6l4 4"/></svg>Tauschen (1×)'
      : '<svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg>Weitergeben (1×)';
  }
  let sayT = 0;
  function say(t, ms, top) { const s = $('say'); s.innerHTML = '<span></span>'; s.firstChild.textContent = t; s.classList.toggle('top', !!top); s.classList.add('show'); clearTimeout(sayT); sayT = setTimeout(() => s.classList.remove('show'), ms); }

  function drawNext() {
    const c = $('nextView'); if (!next || !kindOfGame) return;
    c.width = 62 * dpr; c.height = 50 * dpr;
    portrait(c.getContext('2d'), [{ kind: next.kind, flip: next.flip, x: 0, y: 0, a: 0 }], c.width, c.height, 0.08);
  }
  // Tiere formatfüllend in ein kleines Bild
  function portrait(x, items, w, h, pad, deck) {
    let x0 = deck ? -DECK : 1e9, x1 = deck ? DECK : -1e9, y0 = deck ? -1 : 1e9, y1 = deck ? 1.1 : -1e9;
    for (const i of items) { const e = extent(i.kind, i.flip, i.a); x0 = Math.min(x0, i.x + e.x0); x1 = Math.max(x1, i.x + e.x1); y0 = Math.min(y0, i.y + e.y0 - 0.1); y1 = Math.max(y1, i.y + e.y1); }
    const k = Math.min(w / (x1 - x0), h / (y1 - y0)) * (1 - pad);
    x.save(); x.translate(w / 2 - (x0 + x1) / 2 * k, deck ? h - y1 * k : h / 2 - (y0 + y1) / 2 * k); x.scale(k, k);
    if (deck) window.Scene.boat(x);
    for (const i of items) window.Paint.animal(x, i.kind, i.flip, i.x, i.y, i.a, spriteScale(), {});
    x.restore();
    return k;
  }
  function shoot() {
    const c = $('photo'), x = c.getContext('2d');
    c.width = c.clientWidth * 2.5; c.height = c.clientHeight * 2.5;
    const f = x.createLinearGradient(0, 0, 0, c.height), h = photo ? photo.h : 0;
    f.addColorStop(0, window.Scene.sky(h + 1)); f.addColorStop(1, window.Scene.sky(0));
    x.fillStyle = f; x.fillRect(0, 0, c.width, c.height);
    if (photo) portrait(x, photo.items.sort((a, b) => b.y - a.y), c.width, c.height, 0.1, true);
  }

  // ---- Zusammenstöße, Platscher -----------------------------------------
  function hit(f, a, b) {
    let m = 1; for (const x of [a, b]) if (x.isDynamic()) m = Math.min(m === 1 ? 9 : m, x.getMass());
    const v = f / m;                     // Geschwindigkeitsänderung des leichteren Tiers
    if (v < 0.5) return;
    if (mode !== 'menu') window.Sound.knock(v, m);
    if (v > 2.6 && !calm) shake = Math.max(shake, Math.min(0.06, v * 0.009 * Math.sqrt(m)));
  }
  function splash(it) {
    const size = FORMS[it.kind].area;
    for (let i = 0; i < 12 + size * 6; i++) drops.push({ x: it.x + (rnd() - 0.5) * 1.2, y: WATER, vx: (rnd() - 0.5) * 4, vy: -2.5 - rnd() * 4.5, r: 0.04 + rnd() * 0.09 });
    if (mode !== 'menu') { window.Sound.splash(size); if (navigator.vibrate) try { navigator.vibrate(70); } catch (e) { /* egal */ } }
    // schwimmt dorthin, wo noch am meisten Platz ist
    const edge = Math.min(W / S / 2 - 0.5, 6);
    if (swimmers.length > 13) swimmers.shift();
    let tx = 0, room = -1;
    for (let i = 0; i < 8; i++) {
      const x = (rnd() * 2 - 1) * edge, d = Math.min(9, ...swimmers.map(s => Math.abs(s.tx - x))) - Math.abs(x - it.x) * 0.15;
      if (d > room || !i) { room = d; tx = x; }
    }
    swimmers.push({ kind: it.kind, flip: it.flip, x: it.x, tx, born: clock, p: rnd() * 6, tilt: (rnd() - 0.5) * 0.5 });
  }

  // ---- Bot --------------------------------------------------------------
  function runBot(dt, tries, sloppy) {
    if (!held) return;
    botT += dt;
    if (!bot) { if (botT < 0.35) return; bot = new Bot(tower, held.kind, held.flip, rnd, tries); bot.done = false; }
    if (!bot.done) {
      bot.done = bot.think(6);
      if (bot.done) { bot.x = bot.best.x + gauss() * sloppy; bot.a = bot.best.a + gauss() * sloppy * 0.35; botT = 0; }
    }
    const x = bot.done ? bot.x : bot.best ? bot.best.x : 0, a = bot.done ? bot.a : bot.best ? bot.best.a : 0;
    held.x += (x - held.x) * (1 - Math.exp(-dt * 6)); held.ta = a;
    if (bot.done && botT > 0.75) { held.x = x; held.a = a; place(); release(); bot = null; botT = 0; }
  }

  // ---- Zeitschritt ------------------------------------------------------
  function place() { if (held) held.y = hangY(topNow, held.kind, held.flip, held.a); }
  function limit() {
    if (!held) return;
    const e = extent(held.kind, held.flip, held.a), half = Math.min(W / S / 2 - 0.1, 5);
    held.x = clamp(held.x, Math.min(-half - e.x0, 0), Math.max(half - e.x1, 0));
  }
  function simulate(dt) {
    const t0 = tower.fallen.length;
    acc = Math.min(acc + dt * (slow > 0 ? 0.3 : 1), 0.1);
    if (slow > 0) slow -= dt;
    while (acc >= STEP) { tower.step(); acc -= STEP; fallT += STEP; }
    for (let i = t0; i < tower.fallen.length; i++) splash(tower.fallen[i]);
    if (!slowed && falling() && !calm) { slowed = true; slow = 0.55; }
    return fallT > 0.5 && (tower.quiet() || (fallT > 1.7 && tower.still(0.03)) || (fallT > 6 && tower.still(0.15)) || fallT > 11) && !falling();
  }
  function update(dt) {
    clock += dt;
    if (held) {
      if (spin.dir && mode === 'aim') { spin.t += dt; if (spin.t > 0.24) held.ta += spin.dir * 2.4 * dt; }
      held.a += (held.ta - held.a) * (1 - Math.exp(-dt * 16));
      limit();
      const y = hangY(topNow, held.kind, held.flip, held.a);
      held.y += (y - held.y) * (1 - Math.exp(-dt * 11));
    }
    if (mode === 'bot') runBot(dt, 12, 0.15);
    else if (mode === 'fall') {
      const done = simulate(dt);
      if (kindOfGame === 'solo') { const h = tower.height(); if (tower.fallen.length === turnFallen && !falling()) topNow = Math.max(0, h); }
      else if (!falling()) topNow = tower.height();
      if (done) settle();
    } else if (mode === 'menu') {
      if (!held && fallT < 0) { fallT += dt; if (fallT >= 0) { if (tower.fallen.length || topNow > 6.5) reset(); take(next); next = draw(); botT = 0; } }
      else if (held) runBot(dt, 8, 0.1);
      else if (simulate(dt)) { tower.freeze(); topNow = tower.height(); fallT = tower.fallen.length ? -2 : -0.5; }
    } else if (mode === 'over' || mode === 'pause') { if (tower.fallen.length) simulate(dt); }
    for (const d of drops) { d.vy += 11 * dt; d.x += d.vx * dt; d.y += d.vy * dt; }
    drops = drops.filter(d => d.y < WATER + 0.3);
    for (const s of swimmers) s.x += (s.tx - s.x) * dt * 0.6;
    shake *= Math.exp(-dt * 9);
    moveCamera(dt);
  }

  // ---- Zeichnen ---------------------------------------------------------
  const spriteScale = () => Math.round(S * dpr);
  function render() {
    const v = view(), sc = spriteScale(), blend = acc / STEP;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    window.Scene.back(g, v);
    g.save(); g.translate(W / 2 + Math.sin(clock * 71) * shake * v.s, v.y0 + Math.cos(clock * 83) * shake * v.s); g.scale(v.s, v.s);
    const low = v.y0 < H + 3 * v.s;
    if (low) { window.Scene.seaBack(g, v); window.Scene.boat(g); }

    // Zielstreifen unter dem hängenden Tier
    const topY = -v.y0 / v.s;
    if (held && mode !== 'menu') {
      const e = extent(held.kind, held.flip, held.a);
      g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(held.x + e.x0, held.y + e.y1, e.x1 - e.x0, 60);
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.035; g.setLineDash([0.14, 0.14]);
      g.beginPath(); g.moveTo(held.x, held.y + e.y1 + 0.1); g.lineTo(held.x, held.y + 60); g.stroke(); g.setLineDash([]);
      if (low) { g.save(); g.beginPath(); g.rect(-50, 0, 100, 10); g.clip(); window.Scene.seaBack(g, v); window.Scene.boat(g); g.restore(); }
    }
    if (low) window.Scene.seaMid(g, v);
    marks(v);

    const live = tower.items.map(i => ({ i, x: i.px + (i.x - i.px) * blend, y: i.py + (i.y - i.py) * blend, a: i.pa + (i.a - i.pa) * blend })).sort((a, b) => b.y - a.y);
    const moving = mode === 'fall' || mode === 'menu' && !held;
    const look = held ? [held.x, held.y] : moving && tower.items.length ? (l => [l.x, l.y])(tower.items[tower.items.length - 1]) : null;
    for (const o of live) {
      const vl = o.i.body.getLinearVelocity(), w = Math.abs(o.i.body.getAngularVelocity()), m = moving ? clamp((Math.hypot(vl.x, vl.y) - 0.25) * 0.7 + w * 0.7, 0, 1) : 0;
      o.i.mood = (o.i.mood || 0) + (m - (o.i.mood || 0)) * 0.2;
      window.Paint.animal(g, o.i.kind, o.i.flip, o.x, o.y, o.a, sc, { mood: o.i.mood, look: o.i.mood > 0.4 ? null : look, blink: blinks(o.i.kind * 3.7 + o.i.body.getMass() * 9) });
    }
    if (held) {
      const y = held.y;
      g.strokeStyle = '#8a5a30'; g.lineWidth = 0.07; g.beginPath(); g.moveTo(held.x, topY - 1); g.lineTo(held.x, y + extent(held.kind, held.flip, held.a).y0 * 0.55); g.stroke();
      window.Paint.animal(g, held.kind, held.flip, held.x, y, held.a, sc, { look: [held.x, y + 9], blink: blinks(held.kind) });
    }
    if (low) {
      for (const s of swimmers) {
        const t = clock - s.born - 0.45; if (t < 0) continue;
        const e = extent(s.kind, s.flip, 0), hgt = e.y1 - e.y0, k = Math.min(1, t * 2.2), rise = k * k * (3 - 2 * k);
        const y = WATER + 0.62 + hgt * 0.5 - rise * hgt * 0.62 + Math.sin(clock * 1.9 + s.p) * 0.07;
        window.Paint.animal(g, s.kind, s.flip, s.x, y, s.tilt * 0.6 + Math.sin(clock * 1.4 + s.p) * 0.1, sc, { look: [0, -topNow], blink: blinks(s.p * 5) });
      }
      window.Scene.seaFront(g, v);
      g.fillStyle = '#e8fbf8'; for (const d of drops) { g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }
    }
    g.restore();
  }
  const blinks = p => (clock * 0.31 + p) % 1 < 0.035;

  // Höhenlinie am Rand, in der Rekordjagd auch die Bestmarke
  function marks(v) {
    if (mode === 'menu' || mode === 'over') return;
    const right = W / v.s / 2, font = (px, t, x, y) => { g.save(); g.translate(x, y); g.scale(1 / v.s, 1 / v.s); g.font = px + 'px "Lilita One", sans-serif'; g.fillText(t, 0, 0); g.restore(); };
    g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.95)';
    const a = Math.max(1, Math.floor((v.y0 - H) / v.s)), b = Math.ceil(v.y0 / v.s);
    for (let m = a; m < b; m++) { g.globalAlpha = 0.75; g.fillRect(right - (m % 5 ? 0.14 : 0.3), -m - 0.02, 0.3, 0.04); if (!(m % 5)) font(15, m + ' m', right - 0.38, -m); g.globalAlpha = 1; }
    if (kindOfGame === 'solo' && best > 0.5) {
      g.strokeStyle = '#ffd34d'; g.lineWidth = 0.05; g.setLineDash([0.22, 0.16]); g.beginPath(); g.moveTo(-right, -best); g.lineTo(right, -best); g.stroke(); g.setLineDash([]);
      g.fillStyle = INK; g.textAlign = 'left'; font(15, 'Rekord', -right + 0.18, -best - 0.22);
    }
    if (topNow > 0.2 && kindOfGame !== 'solo') {
      const y = -topNow, w = 58 / v.s, h = 26 / v.s;
      g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(right - w - h * 0.4, y); g.lineTo(right - w, y - h / 2); g.lineTo(right, y - h / 2); g.lineTo(right, y + h / 2); g.lineTo(right - w, y + h / 2); g.closePath(); g.fill();
      g.fillStyle = INK; g.textAlign = 'center'; font(15, metres(topNow), right - w / 2, y);
    }
  }

  // ---- Bedienung --------------------------------------------------------
  let drag = null;
  cv.addEventListener('pointerdown', e => { window.Sound.on(); if (mode !== 'aim' || paused || drag) return; drag = { id: e.pointerId, x: e.clientX, from: held.x, held }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } });
  cv.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || held !== drag.held || !held) return;
    held.x = drag.from + (e.clientX - drag.x) / S * 1.15;
    const want = held.x; limit(); if (held.x !== want) { drag.from = held.x; drag.x = e.clientX; }
    if (!hinted && Math.abs(e.clientX - drag.x) > 12) { hinted = true; $('hint').classList.remove('show'); }
  });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { if (drag && e.pointerId === drag.id) drag = null; });

  function twist(d) { if (mode !== 'aim' || paused || !held) return; held.ta += d * Math.PI / 12; spin.dir = d; spin.t = 0; window.Sound.tick(); }
  const stop = () => { spin.dir = 0; };
  for (const [id, d] of [['btnL', -1], ['btnR', 1]]) {
    const b = $(id);
    b.addEventListener('pointerdown', e => { window.Sound.on(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } twist(d); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, stop);
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); twist(d); stop(); } });
  }
  $('btnDrop').addEventListener('click', () => { if (mode === 'aim' && !paused) { held.a = held.ta; limit(); place(); release(); } });
  $('btnJoker').addEventListener('click', () => { if (!paused) pass(); });
  const keys = {};
  addEventListener('keydown', e => {
    if (e.repeat && !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    if (e.key === 'Escape' && body.classList.contains('play')) return hold(!paused);
    if (mode !== 'aim' || paused) return;
    if (e.key === ' ') { e.preventDefault(); $('btnDrop').click(); }
    else if (e.key === 'q' || e.key === 'ArrowUp') twist(-1); else if (e.key === 'e' || e.key === 'ArrowDown') twist(1);
    else if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 1; else if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 1;
  });
  addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 0; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 0; if ('qeArrowUpArrowDown'.includes(e.key)) stop(); });

  function hold(on) { paused = on; drag = null; stop(); show(on ? 'pause' : null); }
  function menu() {
    body.classList.remove('play'); mode = 'menu'; kindOfGame = null; reset(); fallT = -0.3; cam = { up: 0, z: 1 };
    $('party').hidden = B.players === 1;
    if (best) $('menuBest').textContent = 'Dein Rekord: ' + metres(best);
    show('menu');
  }
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { window.Sound.on(); start(b.dataset.mode); }));
  document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', () => B.home()));
  $('btnPause').addEventListener('click', () => hold(true));
  $('btnGo').addEventListener('click', () => hold(false));
  for (const id of ['btnRestart', 'btnAgain']) $(id).addEventListener('click', () => { window.Sound.on(); start(kindOfGame); });
  for (const id of ['btnModes', 'btnModes2']) $(id).addEventListener('click', () => { B.players = null; menu(); });
  $('btnSound').addEventListener('click', () => { window.Sound.on(); window.Sound.toggle(); body.classList.toggle('mute', window.Sound.mute); });
  body.classList.toggle('mute', window.Sound.mute);
  let outside = false;
  B.onPause(p => { outside = !!p; window.Sound.hush(outside); });
  document.addEventListener('visibilitychange', () => window.Sound.hush(document.hidden || outside));
  document.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('resize', resize);

  // ---- los --------------------------------------------------------------
  let then = 0;
  function frame(now) {
    const dt = Math.min((now - then) / 1000 || 0, 0.05); then = now;
    if (!paused && !outside) {
      if (mode === 'aim' && held && (keys.l || keys.r)) held.x += ((keys.r || 0) - (keys.l || 0)) * dt * 3.2;
      update(dt); render();
    }
    requestAnimationFrame(frame);
  }
  players = []; cur = 0; reset(); menu(); resize();
  if (B.players > 1) start(String(B.players));
  document.fonts.ready.then(measure);
  requestAnimationFrame(frame);

  // für die Tests
  window.AnimalStack = { get s() { return { mode, kindOfGame, players, cur, held, tower, topNow, photo, best, swimmers, cam, next }; }, start, release };
})();
