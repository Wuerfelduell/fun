/* Ablauf: Aufstellung, Knöpfe, Runden, Punkte. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), S = window.Scooter, { COL, SHADE } = Bild, NAMES = Bande.names, GOAL = 3, INK = '#2b1145';
  const KEYS = [['Space', 'Leertaste'], ['KeyL', 'L'], ['KeyQ', 'Q'], ['KeyP', 'P']];
  const BOTS = ['Aus', 'Lieb', 'Normal', 'Fies'], WORD = { handschuh: 'Boxhandschuh!', dick: 'Dickes Ding!', turbo: 'Turbo!', strom: 'Strom weg!' };
  const TITLE = { platte: 'Platte', loch: 'Loch in der Mitte', flipper: 'Flipper', karussell: 'Karussell' };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cv = $('view'), ctx = cv.getContext('2d', { alpha: false });
  const view = { up: [0, 0, 0, 0], humans: [] };
  let humans = Bande.players || 1, bot = 2, seats = [], world = null, demo = true, gas = [false, false, false, false], held = [new Set(), new Set(), new Set(), new Set()], brains = [];
  let phase = 'menu', clock = 0, wait = 0, slow = 0, stop = 0, shake = 0, paused = false, score = [], kicks = [], round = 0, order = [], zones = [], land = false, count = 0;
  try { const b = +localStorage.getItem('autoscooter.bots'); if (b >= 1 && b <= 3) bot = b; if (localStorage.getItem('autoscooter.bots') === '0') bot = 0; } catch (e) { /* ohne Speicher */ }
  const botLevel = () => humans === 1 && bot === 0 ? 2 : bot;

  // ---- Wer sitzt wo ----  Ecken: bl, br, tl, tr; b und t gehen über die ganze Seite
  const PLACES = { 1: ['b'], 2: ['b', 't'], 3: ['bl', 'br', 't'], 4: ['bl', 'br', 'tl', 'tr'] };
  // Startwinkel je Aufstellung, damit jeder auf seiner Seite losfährt
  const D = Math.PI / 180, HOME = { b: 90, t: -90, bl: 135, br: 45, tl: -135, tr: -45 };
  function layout() {
    const W = innerWidth, H = innerHeight, pad = 8; view.W = W; view.H = H; view.dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * view.dpr; cv.height = H * view.dpr; land = W > H;
    const big = land ? W : H, st = Math.round(Math.min(200, Math.max(land ? 128 : 116, big * 0.17))), solo = humans === 1;
    let box;
    if (land) box = solo ? [70, 0, W - st - 70 - pad, H] : [st + pad, 0, W - 2 * st - 2 * pad, H];
    else box = solo ? [0, 74, W, H - st - 74 - pad] : [0, st + pad, W, H - 2 * st - 2 * pad];
    view.box = box; view.cx = box[0] + box[2] / 2; view.cy = box[1] + box[3] / 2;
    view.q = Math.min(1.35, Math.max(1 / 1.35, box[3] / box[2]));
    fit();
    // im Querformat wandern die Ecken: unten links -> links unten, unten rechts -> rechts unten
    for (const z of zones) {
      const p = z.place, e = z.el.style, g = pad; let x, y, w, h, r = 0, flip = false;
      if (!land) { h = st - g; w = p.length === 1 ? W - 2 * g : (W - 3 * g) / 2; x = p[1] === 'r' ? W - g - w : g; y = p[0] === 'b' ? H - g - h : g; if (p[0] === 't') { r = 180; flip = true; } }
      else { w = st - g; h = p.length === 1 ? H - 2 * g : (H - 3 * g) / 2; const right = p.length === 1 ? p === 'b' : p[1] === 'r'; x = right ? W - g - w : g; y = p.length === 1 ? g : p[0] === 'b' ? H - g - h : g; r = solo ? 0 : right ? -90 : 90; }
      e.left = x + 'px'; e.top = y + 'px'; e.width = w + 'px'; e.height = h + 'px'; e.setProperty('--r', r + 'deg'); z.el.classList.toggle('flip', flip); z.el.classList.toggle('small', (r === 90 || r === -90 ? h : w) < 200); view.up[z.seat] = r * D;
    }
    for (let i = 0; i < 4; i++) if (!zones.some((z) => z.seat === i)) view.up[i] = 0;
    const s = $('says').style; s.left = box[0] + 'px'; s.top = box[1] + 'px'; s.width = box[2] + 'px'; s.height = box[3] + 'px';
    const bp = $('btnPause').style; if (solo && !land) { bp.left = W - 56 + 'px'; bp.top = 'calc(14px + env(safe-area-inset-top))'; } else if (land) { bp.left = box[0] + (solo ? -58 : 4) + 'px'; bp.top = '10px'; } else { bp.left = '8px'; bp.top = box[1] + 2 + 'px'; }
    $('board').style.cssText = land ? 'left:10px;right:auto;top:66px;width:50px;flex-direction:column' : '';
    if (!held.some((s) => s.size)) for (const z of zones) z.el.classList.remove('down');
  }
  function fit() { const w = world || { ax: 100 / Math.sqrt(view.q), ay: 100 * Math.sqrt(view.q) }, m = S.ORBIT + 0.09; view.s = Math.min(view.box[2] / (2 * w.ax * m), view.box[3] / (2 * w.ay * m)); }

  function bulbs(n, fresh) { let h = '<span class="bulbs">'; for (let i = 0; i < GOAL; i++) h += `<i class="${i < n ? 'on' : ''}${fresh && i === n - 1 ? ' new' : ''}"></i>`; return h + '</span>'; }
  function buildZones() {
    $('zones').textContent = ''; held.forEach((s) => s.clear()); gas = [false, false, false, false];
    zones = PLACES[humans].map((place, seat) => {
      const el = document.createElement('button'); el.className = 'zone'; el.dataset.s = seat; el.style.setProperty('--c', COL[seat]); el.style.setProperty('--lip', SHADE[seat]); el.setAttribute('aria-label', `Gas für ${NAMES[seat]}`);
      el.innerHTML = `<span class="cap"><span class="fill"></span><span class="in"><span class="sc"></span><b></b><small></small><small class="key">Taste ${KEYS[seat][1]}</small></span></span>`;
      const z = { seat, place, el, b: el.querySelector('b'), small: el.querySelector('small'), sc: el.querySelector('.sc'), fill: el.querySelector('.fill'), ready: false, txt: '' };
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* künstlicher Zeiger */ } press(seat, e.pointerId, true); });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, (e) => press(seat, e.pointerId, false));
      el.addEventListener('contextmenu', (e) => e.preventDefault());
      $('zones').append(el); return z;
    });
    view.humans = [0, 1, 2, 3].map((i) => i < humans);
  }
  function press(seat, id, on) {
    const z = zones[seat]; if (!z) return; if (on) held[seat].add(id); else held[seat].delete(id);
    const g = held[seat].size > 0; if (g === gas[seat]) return; gas[seat] = g; z.el.classList.toggle('down', g);
    if (!g) return; Ton.on();
    if (phase === 'ready' && !paused && !z.ready) { z.ready = true; Ton.play('ready', seat); labels(); if (zones.every((q) => q.ready)) { wait = 0.35; phase = 'go'; } }
  }
  function set(z, a, b) { const t = a + '|' + b; if (z.txt === t) return; z.txt = t; z.b.textContent = a; z.small.textContent = b; z.small.hidden = !b; }
  function labels(fresh = -1) {
    for (const z of zones) {
      const c = world && world.cars.find((o) => o.seat === z.seat), out = !demo && c && !c.alive && !world.over;
      z.el.classList.toggle('out', !!out); z.el.style.visibility = phase === 'menu' || phase === 'over' ? 'hidden' : '';
      if (z.last !== score[z.seat] + '/' + fresh) { z.last = score[z.seat] + '/' + fresh; z.sc.innerHTML = bulbs(score[z.seat] || 0, fresh === z.seat); }
      if (phase === 'ready') set(z, z.ready ? 'Bereit' : 'Drücken!', z.ready ? '' : 'wenn du bereit bist');
      else if (out) set(z, 'Reifen', 'Drücken wirft'); else set(z, 'Gas', round === 1 && !demo ? (zones.length > 2 || land ? 'Loslassen dreht' : 'Halten fährt, loslassen dreht') : '');
    }
    $('board').hidden = humans !== 1 || phase === 'menu' || phase === 'over';
    if (!$('board').hidden) { const k = seats.map((s) => score[s] + (world.cars.find((c) => c.seat === s).alive ? '' : 'x')).join(); if ($('board').dataset.k !== k) { $('board').dataset.k = k; $('board').textContent = ''; for (const s of seats) { const d = document.createElement('div'); d.append(Bild.head(s, 30)); d.insertAdjacentHTML('beforeend', bulbs(score[s])); d.className = world.cars.find((c) => c.seat === s).alive ? '' : 'gone'; $('board').append(d); } } }
    $('btnPause').hidden = phase === 'menu' || phase === 'over';
  }
  function say(text, color, sub, rows) {
    const box = $('says'); box.textContent = ''; if (!text) return;
    const both = humans > 1 && !land;
    for (const turn of both ? [true, false] : [false]) {
      const d = document.createElement('div'); d.className = 'say' + (turn ? ' turn' : ''); if (color) d.style.setProperty('--sc', color); const t = document.createElement('span'); t.textContent = text; d.append(t);
      if (sub) { const s = document.createElement('small'); s.textContent = sub; d.append(s); }
      if (rows) { const r = document.createElement('div'); r.className = 'rows'; for (const s of seats) { const q = document.createElement('div'); q.append(Bild.head(s, 28)); q.insertAdjacentHTML('beforeend', bulbs(score[s], s === rows.fresh)); r.append(q); } d.append(r); }
      box.append(d);
    }
  }

  // ---- Runden ----
  function crew() {   // Menschen zuerst, dann füllen Bots auf vier auf
    const list = []; for (let i = 0; i < 4; i++) if (i < humans || botLevel() > 0) list.push(i); return list;
  }
  function homes() {
    const h = {}; const taken = [];
    zones.forEach((z) => { let a = HOME[z.place]; if (land) a = z.place.length === 1 ? (z.place === 'b' ? 0 : 180) : a; h[z.seat] = a; taken.push(a); });
    const free = (seats.length === 4 && humans < 3 ? [90, -90, 0, 180] : humans === 3 ? [-90, 135, 45, land ? 180 : -90] : []).filter((a) => !taken.some((b) => ((a - b) % 360 + 360) % 360 === 0));
    if (humans === 3 && seats.length === 4) { h[2] = land ? 180 + 45 : -135; h[3] = -45; }
    seats.forEach((s) => { if (h[s] == null) h[s] = free.shift(); }); return h;
  }
  function build(arena) {
    const h = homes(); world = S.create({ arena, q: view.q, cars: seats.map((seat) => ({ seat, home: h[seat] * D })) });
    brains = []; for (const s of seats) if (demo || s >= humans) brains[s] = ScooterBot.create(s, demo ? 1 : botLevel() - 1); Bild.clear(); fit();
  }
  function menu() { phase = 'menu'; demo = true; score = [0, 0, 0, 0]; seats = [0, 1, 2, 3]; buildZones(); layout(); build('platte'); say(''); $('start').hidden = false; $('over').hidden = $('pause').hidden = true; paused = false; picks(); labels(); }
  function begin() {
    demo = false; seats = crew(); score = [0, 0, 0, 0]; kicks = [0, 0, 0, 0]; round = 0; order = ['platte']; $('start').hidden = $('over').hidden = $('pause').hidden = true; paused = false;
    buildZones(); layout(); nextRound(); phase = 'ready'; say('Autoscooter', '#ffd84a', 'Wer zuletzt oben ist, holt den Punkt'); labels();
  }
  function nextRound() {
    round++;
    if (!order.length) { const l = S.ARENAS.filter((a) => a !== world.arena); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } order = l; }
    build(order.shift()); phase = 'go'; wait = 0.5; count = 3; slow = 0; labels();
  }
  function endRound() {
    const w = world.winner; phase = 'end'; wait = 2.4; slow = 0.7; for (const c of world.cars) kicks[c.seat] += c.kicks;
    if (w >= 0) { score[w]++; Ton.play('point'); }
    wait = w >= 0 && score[w] >= GOAL ? 1.9 : 2.6;
  }
  const who = (s) => NAMES[s] + (s >= humans ? ' (Bot)' : '');
  function finish() {
    phase = 'over'; const w = seats.reduce((a, b) => score[b] > score[a] ? b : a); if (w < humans) Bande.win(w);
    say(''); Ton.motor(0, 0); Ton.play('win'); $('overHead').replaceChildren(Bild.head(w, 84)); $('overTitle').textContent = `${NAMES[w]} gewinnt!`;
    const l = $('overList'); l.textContent = '';
    for (const s of [...seats].sort((a, b) => score[b] - score[a] || kicks[b] - kicks[a])) { const li = document.createElement('li'); li.append(Bild.head(s, 32)); const n = document.createElement('span'); n.textContent = who(s); li.append(n); li.insertAdjacentHTML('beforeend', bulbs(score[s])); const e = document.createElement('em'); e.textContent = `${kicks[s]} geschubst`; li.append(e); l.append(li); }
    $('over').hidden = false; labels();
    for (let i = 0; i < 5; i++) setTimeout(() => Bild.burst((Math.random() - 0.5) * 160, (Math.random() - 0.5) * 200, 24, [COL[w], '#fff', '#ffd84a'], 120, 1.1), i * 260);
  }

  // ---- Ereignisse der Physik in Bild und Ton ----
  function react() {
    for (const e of world.events) {
      const loud = !demo;
      if (e.t === 'hit') { const f = e.f; if (f > 25) { Bild.burst(e.x, e.y, Math.min(16, 3 + f / 14), ['#fff', '#ffd84a', '#bff3ff'], 40 + f * 0.6, 0.35); if (f > 70) Bild.ring(e.x, e.y, '#fff', 12 + f / 8); } if (loud) { if (f > 12) Ton.play('hit', f); if (f > 90) { stop = Math.max(stop, 0.045); shake = Math.max(shake, Math.min(6, f / 28)); buzz(e.b, 18); } } }
      else if (e.t === 'boxen') { Bild.ring(e.x, e.y, '#ff4f9a', 40, 9); if (loud) { Ton.play('boxen'); shake = 8; stop = 0.09; Bild.text(e.x, e.y, 'WUMMS', '#ff8fc0', 0, 15); } }
      else if (e.t === 'post') { Bild.ring(e.x, e.y, '#7ff0ff', 22); if (loud) Ton.play('post'); }
      else if (e.t === 'fall') {
        Bild.fall({ kind: 'car', x: e.x, y: e.y, vx: e.vx * 0.5, vy: e.vy * 0.5, a: e.a, r: e.r, seat: e.seat, w: 5 }); Bild.burst(e.x, e.y, 14, [COL[e.seat], '#fff'], 70, 0.6);
        if (loud) { Ton.play('fall'); shake = Math.max(shake, 4); buzz(e.seat, 60); if (e.by >= 0) { const b = world.cars.find((c) => c.seat === e.by); if (b.alive) Bild.text(b.x, b.y, '+1', Bild.LIGHT[e.by], view.up[e.by], 15); } }
      }
      else if (e.t === 'drop') { const s = e.seg, [mx, my] = Bild.mid(world, s, world.turn); Bild.fall({ kind: 'seg', path: Bild.segPath(world, s, world.turn, 0.55), mx, my, w: (Math.random() - 0.5) * 1.6, l: 1.2 }); if (loud) Ton.play('drop'); }
      else if (e.t === 'warn') { if (loud) Ton.play('warn'); }
      else if (e.t === 'pick') { Bild.ring(e.x, e.y, '#fff', 30); const c = world.cars.find((o) => o.seat === e.seat); if (loud) { Ton.play(e.kind === 'strom' ? 'strom' : 'pick'); Bild.text(c.x, c.y, WORD[e.kind], '#fff', view.up[e.seat]); } }
      else if (e.t === 'tyre') { if (loud) Ton.play('tyre'); }
      else if (e.t === 'tyrefall') Bild.fall({ kind: 'tyre', x: e.tyre.x, y: e.tyre.y, vx: e.tyre.vx * 0.5, vy: e.tyre.vy * 0.5, seat: e.tyre.seat, w: 6 });
      else if (e.t === 'postfall') Bild.fall({ kind: 'post', x: e.post.x, y: e.post.y, w: 2 });
      else if (e.t === 'end' && loud) endRound();
    }
    world.events.length = 0;
  }
  function buzz(seat, ms) { if (seat < humans && navigator.vibrate && !Ton.mute) try { navigator.vibrate(ms); } catch (e) { /* egal */ } }

  function advance(dt) {
    const h = 1 / 120; clock += dt; let k = 0;
    while (clock >= h && k++ < 24) { clock -= h; const g = gas.slice(); if (demo) g.fill(false); for (const s of seats) if (brains[s]) g[s] = brains[s](world); S.step(world, h, g); react(); }
    if (k >= 24) clock = 0;
  }
  let prev = 0, time = 0, goT = 0;
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - prev) / 1000 || 0); prev = now; tick(dt); }
  function tick(dt, blind) {
    if (!paused) {
      time += dt; Bild.tick(dt); shake *= Math.exp(-9 * dt);
      if (phase === 'menu' || phase === 'over') { if (demo) { advance(dt); if (world.over && (wait += dt) > 2) { wait = 0; build(S.ARENAS[Math.floor(Math.random() * 4)]); } } }
      else if (phase === 'ready' || phase === 'go') {
        for (const c of world.cars) c.a += c.dir * S.C.spin * dt * (phase === 'go' ? 1 : 0.6);
        if (phase === 'go' && (wait -= dt) <= 0) {
          if (count > 0) { say(String(count), '#ffd84a', count === 3 ? `Runde ${round}: ${TITLE[world.arena]}` : ''); Ton.play('tick'); count--; wait = count === 2 ? 0.95 : 0.55; }
          else { say('Los!', '#7df0b4'); Ton.play('go'); phase = 'play'; clock = 0; labels(); goT = 0.6; }
        }
      } else {
        if (goT > 0 && (goT -= dt) <= 0 && phase === 'play') say('');
        if (stop > 0) stop -= dt; else { const lone = phase === 'play' && !world.cars.some((c) => c.alive && c.seat < humans); advance(dt * (slow > 0 ? 0.35 : lone ? 1.7 : 1)); }
        if (phase === 'end') {
          const was = wait; if (slow > 0) slow -= dt; wait -= dt; const lim = score.some((x) => x >= GOAL) ? 1.4 : 2;
          if (was > lim && wait <= lim) { const w = world.winner; say(w < 0 ? 'Keiner!' : `${NAMES[w]}!`, w < 0 ? '#fff' : Bild.LIGHT[w], w < 0 ? 'Alle runtergefallen' : '', { fresh: w }); labels(w); }
          if (wait <= 0) { if (score.some((x) => x >= GOAL)) finish(); else { say(''); nextRound(); } }
        } else labels();
        for (const z of zones) { const c = world.cars.find((o) => o.seat === z.seat); z.fill.style.transform = `scaleX(${c.alive || world.over ? 0 : 1 - c.reload / S.C.reload})`; }
        const g = world.cars.filter((c) => c.gas); Ton.motor(phase === 'play' ? g.length : 0, g.length ? g.reduce((a, c) => a + Math.hypot(c.vx, c.vy), 0) / g.length : 0);
      }
    }
    if (blind) return;
    const q = calm ? 0 : shake; Bild.draw(ctx, view, world, time, [(Math.random() - 0.5) * q * 2, (Math.random() - 0.5) * q * 2]);
  }

  // ---- Karten ----
  function radio(box, list, val, fn) {
    box.textContent = ''; for (const [v, t] of list) { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', v === val); b.textContent = t; b.onclick = () => { fn(v); picks(); }; box.append(b); }
  }
  function picks() {
    radio($('pickN'), [1, 2, 3, 4].map((n) => [n, n]), humans, (v) => { humans = v; buildZones(); layout(); labels(); }); $('pickN').setAttribute('aria-label', 'Wie viele spielen mit?');
    $('pickBot').style.visibility = humans === 4 ? 'hidden' : '';
    radio($('pickBot'), BOTS.map((t, i) => [i, i ? t : 'Ohne Bots']).filter(([i]) => i || humans > 1), botLevel(), (v) => { bot = v; try { localStorage.setItem('autoscooter.bots', v); } catch (e) { /* egal */ } });
  }
  function pause(q) {
    if (q === paused || (q && (phase === 'menu' || phase === 'over'))) return; paused = q; $('pause').hidden = !q; $('btnSound').textContent = Ton.mute ? 'Ton einschalten' : 'Ton ausschalten'; Ton.hush(q); if (!q) prev = performance.now();
  }
  $('btnStart').onclick = () => { Ton.on(); begin(); };
  $('btnAgain').onclick = begin; $('btnMenu').onclick = menu; $('btnOther').onclick = () => { Ton.hush(false); menu(); }; $('btnNew').onclick = () => { Ton.hush(false); begin(); };
  $('btnPause').onclick = () => pause(true); $('btnGo').onclick = () => pause(false);
  $('btnSound').onclick = () => { Ton.toggle(); $('btnSound').textContent = Ton.mute ? 'Ton einschalten' : 'Ton ausschalten'; };
  for (const b of document.querySelectorAll('[data-home]')) b.onclick = () => Bande.home();
  let hold = false;   // Pause durch die App: danach nur weiter, wenn nicht schon die eigene Pause offen war
  Bande.onPause((q) => { if (q) { hold = paused; paused = true; Ton.hush(true); } else { paused = hold; if (!hold) Ton.hush(false); prev = performance.now(); } });
  addEventListener('visibilitychange', () => { if (document.hidden) { held.forEach((s) => s.clear()); gas.fill(false); zones.forEach((z) => z.el.classList.remove('down')); pause(true); } });
  addEventListener('resize', layout);
  addEventListener('keydown', (e) => { if (e.code === 'Escape') { pause(!paused); return; } const i = KEYS.findIndex((k) => k[0] === e.code); if (i >= 0 && i < humans && !paused && phase !== 'menu' && phase !== 'over') { e.preventDefault(); if (!e.repeat) press(i, 'k', true); } });
  addEventListener('keyup', (e) => { const i = KEYS.findIndex((k) => k[0] === e.code); if (i >= 0) { if (phase !== 'menu' && phase !== 'over') e.preventDefault(); press(i, 'k', false); } });
  document.addEventListener('touchmove', (e) => { if (!e.target.closest('.card')) e.preventDefault(); }, { passive: false });

  menu(); if (Bande.players) begin();   // aus der App: gleich mit der gewählten Zahl los
  window.AutoscooterTest = { tick, get world() { return world; }, get phase() { return phase; }, get score() { return score; }, get paused() { return paused; } };
  document.fonts.load('20px Chango').finally(() => requestAnimationFrame(frame));
})();
