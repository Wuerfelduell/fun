/* Ablauf: Aufstellung, Knöpfe, Ampel, Rennen, Punkte. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), S = window.Schlitz, { COL, SHADE, LIGHT } = Bild, NAMES = Bande.names;
  const KEYS = [['Space', 'Leertaste'], ['KeyL', 'L'], ['KeyQ', 'Q'], ['KeyP', 'P'], ['KeyB', 'B'], ['KeyM', 'M']], BOTS = ['Ohne Bots', 'Lahm', 'Flott', 'Fies'], POINTS = [5, 3, 2, 1], POINTS6 = [8, 6, 4, 3, 2, 1];
  // Zu fünft und sechst wird jede Strecke in zwei Läufen gefahren, die Zeiten kommen in eine Wertung. Nie mehr als drei halten
  // zugleich, denn ein iPhone meldet höchstens fünf Finger. Jeder trifft im Pokal möglichst jeden, und an jeder Seite des
  // Handys sitzen höchstens zwei Fahrer: die Plätze 1 bis 3 unten, 4 bis 6 oben.
  const HEATS = [[[0, 1, 3], [2, 4, 5]], [[0, 2, 4], [1, 3, 5]], [[1, 2, 5], [0, 3, 4]], [[0, 2, 5], [1, 3, 4]]];
  const TIP = { teppich: 'Vor der Kurve loslassen', achter: 'Achtung, Kreuzung!', schanze: 'Mit Vollgas über die Socke', nacht: 'Hüte dich vor der Pfote', zug: 'Bei Blinklicht kommt der Zug', herz: 'Fahr dem Saugroboter nicht ins Maul', bad: 'In den Pfützen rutscht es', flug: 'Mit Schwung über die Kreuzung' };
  const CUPS = [[0, 1, 2, 3], [4, 5, 6, 7]], LEVELS = ['lahm', 'flott', 'fies'];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem('schlitzohr.' + k); localStorage.setItem('schlitzohr.' + k, v); } catch (e) { /* ohne Speicher */ } return null; };
  const cv = $('view'), ctx = cv.getContext('2d', { alpha: false }), view = {};
  const num = (k, lo, hi, or) => { const v = store(k); return v !== null && +v >= lo && +v <= hi ? +v : or; };
  let humans = Bande.players || 1, bot = num('bots', 0, 3, 2), mode = num('strecke', -2, 7, -1);   // mode -1 und -2: Pokal 1 und 2, sonst eine einzelne Strecke
  let seats = [], world = null, brains = [], gas = Array(6).fill(false), held = [0, 1, 2, 3, 4, 5].map(() => new Set()), zones = [], land = false;
  let phase = 'menu', race = 0, points = Array(6).fill(0), heat = 0, drivers = [0], times = [], wait = 0, lit = 0, clock = 0, shake = 0, paused = false, sayT = 0, grace = 0, time = 0;
  const trackNow = () => (mode < 0 ? CUPS[-1 - mode][race] : mode), secs = (t) => t.toFixed(1).replace('.', ',') + ' s';
  // Rekorde gelten je Strecke und Zahl der Autos
  const record = (i, n = 4) => +store(`rekord.${S.TRACKS[i].id}.${n}`) || 0;
  const level = () => (humans === 1 && !bot ? 2 : bot), demo = () => phase === 'menu', many = () => humans > 4;
  const draw = () => { drivers = many() ? HEATS[race % 4][heat].filter((s) => s < humans) : [0, 1, 2, 3].slice(0, humans); };
  const zoneOf = (seat) => zones.find((z) => z.seat === seat);

  // ---- Wer sitzt wo ----  b unten, t oben, l und r die Hälften
  const PLACES = { 1: ['b'], 2: ['b', 't'], 3: ['bl', 'br', 't'], 4: ['bl', 'br', 'tl', 'tr'] };
  /** Wer von drivers an welcher Seite drückt. Oben zählen die Plätze von rechts nach links, so geht es im Kreis herum. */
  function places() {
    if (!many()) return PLACES[humans].map((place, seat) => ({ place, seat }));
    const low = drivers.filter((s) => s < 3), top = drivers.filter((s) => s > 2);
    return [...low.map((seat, i) => ({ seat, place: low.length < 2 ? 'b' : i ? 'br' : 'bl' })), ...top.map((seat, i) => ({ seat, place: top.length < 2 ? 't' : i ? 'tl' : 'tr' }))];
  }
  function layout() {
    const W = innerWidth, H = innerHeight, g = 10, solo = humans === 1; view.W = W; view.H = H; view.dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * view.dpr; cv.height = H * view.dpr; view.humans = humans; land = W > H;
    const st = Math.round(land ? Math.min(190, Math.max(130, W * .19)) : solo ? Math.min(190, H * .2) : Math.min(150, Math.max(104, H * .16)));
    if (land) view.box = solo ? [70, 0, W - st - 74, H] : [st + g, 0, W - 2 * (st + g), H]; else view.box = solo ? [0, 62, W, H - st - 62 - g] : [0, st + g, W, H - 2 * (st + g)];
    const [bx, by, bw, bh] = view.box, slot = 46 + g, b = $('btnPause').style; if (solo) { b.left = (land ? 10 : W - 56) + 'px'; b.top = land ? '10px' : 'calc(10px + env(safe-area-inset-top))'; } view.turn = bw > bh; view.q = Math.min(1.7, Math.max(1.15, Math.max(bw, bh) / Math.min(bw, bh)));
    for (const z of zones) {
      const p = land && zones.length === 3 && z.place.length === 1 ? (z.place === 't' ? 'tr' : 'bl') : z.place, e = z.el.style, one = p.length === 1; let x, y, w, h, r = 0;
      if (!land) { h = st - g; w = one ? W - 2 * g : (W - 3 * g) / 2; x = p[1] === 'r' ? W - g - w : g; y = p[0] === 'b' ? H - g - h : g; if (p[0] === 't') r = 180; }
      else { w = st - g; h = one ? H - 2 * g : (H - 3 * g) / 2; const right = one ? p === 'b' : p[1] === 'r'; x = right ? W - g - w : g; y = one || p[0] === 't' ? g : H - g - h; r = !one && p[0] === 't' ? 180 : 0; }
      // oben (im Querformat links) bleibt zwischen den Knöpfen Platz für die Pause
      if (!solo && (land ? x === g : p[0] === 't')) {
        if (!land) { if (one) w -= slot; else { w -= slot / 2; if (p[1] === 'r') x += slot / 2; } b.left = (one ? W - g - 46 : W / 2 - 23) + 'px'; b.top = y + h / 2 - 23 + 'px'; }
        else { if (one) { y += slot; h -= slot; } else { h -= slot / 2; if (p[0] === 'b') y += slot / 2; } b.left = x + w / 2 - 23 + 'px'; b.top = (one ? g : H / 2 - 23) + 'px'; }
      }
      e.left = x + 'px'; e.top = y + 'px'; e.width = w + 'px'; e.height = h + 'px'; e.setProperty('--r', r + 'deg'); z.r = r * Math.PI / 180; z.el.classList.toggle('flip', r === 180); z.el.classList.toggle('small', w < 210);
    }
    const s = $('says').style; s.left = bx + 'px'; s.top = by + 'px'; s.width = bw + 'px'; s.height = bh + 'px'; $('lamps').style.left = bx + bw / 2 + 'px'; $('lamps').style.top = by + bh / 2 + 'px';
    $('board').style.cssText = land ? 'left:10px;right:auto;top:64px;width:52px;flex-direction:column' : '';
    if (world) Bild.prepare(view, world.g);
  }
  function buildZones() {
    $('zones').textContent = ''; held.forEach((s) => s.clear()); gas = Array(6).fill(false);
    zones = places().map(({ place, seat }) => {
      const el = document.createElement('button'); el.className = 'zone'; el.dataset.s = seat; el.style.setProperty('--c', COL[seat]); el.style.setProperty('--lip', SHADE[seat]); el.setAttribute('aria-label', `Gas für ${NAMES[seat]}`);
      el.innerHTML = `<span class="cap"></span><span class="in"><b></b><small></small><small class="key">Taste ${KEYS[seat][1]}</small></span>`;
      const z = { seat, place, el, b: el.querySelector('b'), small: el.querySelector('small'), ready: false, txt: '' }; pads(el, seat); $('zones').append(el); return z;
    });
  }
  function pads(el, seat) {
    el.addEventListener('pointerdown', (e) => { if (seat === null && humans > 1) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* künstlicher Zeiger */ } press(seat || 0, e.pointerId, true); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, (e) => press(seat || 0, e.pointerId, false));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  pads(cv, null);   // allein darf man überall drücken
  function press(seat, id, on) {
    const z = zoneOf(seat); if (!z) return; if (on) held[seat].add(id); else held[seat].delete(id);
    const g = held[seat].size > 0; if (g === gas[seat]) return; gas[seat] = g; z.el.classList.toggle('down', g); if (!g) return; Ton.on();
    if (phase === 'ready' && !paused && !z.ready) { z.ready = true; Ton.play('ready', seat); if (zones.every((q) => q.ready)) lights(); }
  }

  // ---- Anzeigen ----
  function labels() {
    const inRace = phase !== 'menu' && phase !== 'over', ord = world ? S.order(world) : [], mine = ord.filter((o) => o.seat < humans);
    for (const z of zones) {
      z.el.style.visibility = inRace ? '' : 'hidden'; if (!inRace) continue;
      const c = world.cars.find((o) => o.seat === z.seat), pos = ord.indexOf(c) + 1, lap = Math.min(world.laps, Math.floor(c.s / world.g.L) + 1); let a, b;
      if (phase === 'ready') { a = z.ready ? 'Bereit' : many() ? NAMES[z.seat] : 'Drücken'; b = z.ready ? 'Gleich geht’s los' : 'wenn bereit'; }
      else if (phase === 'lights') { a = 'Gas'; b = 'Erst bei Grün'; }
      else if (c.place) { a = c.place + '. Platz'; b = mine.some((o) => !o.place) ? (many() ? secs(c.time) : 'Drücken wirft Glibber') : secs(c.time); }
      else { a = pos + '.'; b = lap === world.laps ? 'Letzte Runde' : `Runde ${lap} von ${world.laps}`; }
      z.el.classList.toggle('off', c.fly > 0); if (z.txt !== a + b) { z.txt = a + b; z.b.textContent = a; z.small.textContent = b; }
    }
    const show = humans === 1 && inRace; $('board').hidden = !show; $('btnPause').hidden = !inRace;
    if (show) { const k = ord.map((c) => c.seat).join(); if ($('board').dataset.k !== k) { $('board').dataset.k = k; $('board').replaceChildren(...ord.map((c, i) => { const d = document.createElement('div'); if (c.seat === 0) d.className = 'me'; if (!land) d.append(i + 1 + '.'); d.append(Bild.icon(c.seat, 34)); return d; })); } }
  }
  function say(text, color, sub, secs = 0) {
    const box = $('says'); box.textContent = ''; sayT = secs; if (!text) return;
    for (const turn of humans > 1 && !land ? [true, false] : [false]) { const d = document.createElement('div'); d.className = 'say' + (turn ? ' turn' : ''); if (color) d.style.setProperty('--sc', color); const t = document.createElement('span'); t.textContent = text; d.append(t); if (sub) { const s = document.createElement('small'); s.textContent = sub; d.append(s); } box.append(d); }
  }

  // ---- Rennen ----
  const crew = () => many() ? drivers : [0, 1, 2, 3].filter((i) => i < humans || level() > 0);
  function build(track, laps) {
    const n = many() && !demo() ? 3 : seats.length; world = S.create({ track, q: view.q, seats, slots: n, lanes: seats.map((_, i) => (i + race) % n), laps: laps || (many() ? 3 : 0) });
    brains = []; for (const s of seats) if (demo() || s >= humans) brains[s] = S.newBot(demo() ? 1 : level() - 1, Math.random, demo() ? null : [0, 1, 2, 3].slice(0, humans));
    Bild.prepare(view, world.g); Bild.wipe(); clock = 0; grace = 0; document.body.style.background = Bild.FLOOR[world.g.id];
  }
  const hideCards = () => { for (const i of ['start', 'pause', 'over']) $(i).hidden = true; };
  function show(track) { build(track, 99); world.go = true; }
  function menu() { phase = 'menu'; view.mark = false; paused = false; race = heat = 0; draw(); seats = [0, 1, 2, 3]; buildZones(); layout(); show(trackNow()); say(''); $('lamps').hidden = true; hideCards(); $('start').hidden = false; Ton.drive([], 0, 0); picks(); labels(); }
  function begin() { phase = 'ready'; paused = false; race = heat = 0; times = []; points = Array(6).fill(0); draw(); seats = crew(); buildZones(); layout(); grid(); }
  function grid() {
    phase = 'ready'; hideCards(); letGo(); if (many()) { draw(); seats = crew(); buildZones(); layout(); } for (const z of zones) z.ready = false; const i = trackNow(); build(i); $('lamps').hidden = true;
    const lead = times.length ? times.reduce((a, b) => (b.time && (!a.time || b.time < a.time) ? b : a)) : null;
    say(heat ? 'Zweiter Lauf' : S.TRACKS[i].name, '#ffc93c', heat && lead.time ? `Zu schlagen: ${NAMES[lead.seat]} mit ${secs(lead.time)}` : TIP[world.g.id]); view.mark = true; labels();
  }
  function lights() { phase = 'lights'; lit = 0; wait = .7; say(''); $('lamps').hidden = false; $('lamps').className = ''; for (const l of $('lamps').children) l.className = ''; labels(); }
  const who = (s) => NAMES[s] + (s >= humans ? ' (Bot)' : '');
  function finish() {
    let ord = S.order(world);
    if (many()) {   // erst nach beiden Läufen wird gewertet, nach Zeit; wer nicht ankam, nach Strecke
      times.push(...ord.map((c) => ({ seat: c.seat, place: c.place, time: c.place ? c.time : 0, s: c.s })));
      if (!heat) { heat = 1; grid(); return; }
      ord = times.sort((a, b) => !a.time - !b.time || a.time - b.time || b.s - a.s); times = [];
    }
    const all = ord.map((c) => c.seat), PTS = many() ? POINTS6 : POINTS;
    phase = 'over'; const cup = mode < 0, last = !cup || race === 3; say(''); $('lamps').hidden = true; Ton.drive([], 0, 0);
    $('overSub').textContent = '';
    const top = ord.find((c) => c.seat < humans && c.place), i = trackNow(), n = many() ? 'lauf' : seats.length, old = record(i, n);
    if (top && (!old || top.time < old - .05)) { store(`rekord.${S.TRACKS[i].id}.${n}`, top.time.toFixed(2)); if (old) $('overSub').textContent = `Neuer Rekord: ${secs(top.time)}`; }
    const got = {}; ord.forEach((c, i) => { got[c.seat] = PTS[i]; points[c.seat] += PTS[i]; });
    const rank = Object.fromEntries(ord.map((c, i) => [c.seat, i])), list = cup && last ? [...all].sort((a, b) => points[b] - points[a] || rank[a] - rank[b]) : all, win = list[0]; $('over').className = many() ? 'card six' : 'card';
    if (last) { if (win < humans) { Bande.win(win); if (cup && humans === 1) store('pokal' + mode, Math.max(+store('pokal' + mode) || 0, level())); } Ton.play('win'); for (let i = 0; i < 5; i++) Bild.burst(20 + Math.random() * 60, 20 + Math.random() * (world.g.H - 40), 26, [COL[win], '#fff', '#ffc93c'], 60, 1.6, 1.3); }
    $('overHead').replaceChildren(Bild.icon(win, 100)); $('overTitle').textContent = cup && last ? `${NAMES[win]} holt den Pokal!` : `${NAMES[win]} gewinnt!`;
    $('overList').replaceChildren(...list.map((s, i) => {
      const li = document.createElement('li'), c = ord.find((o) => o.seat === s), put = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = t; li.append(e); };
      put('span', 'n', i + 1 + '.'); li.append(Bild.icon(s, 44)); put('span', '', who(s)); put('em', '', cup ? (last ? '' : many() && c.time ? `${secs(c.time)}  +${got[s]}` : `+${got[s]}`) : c.place ? secs(c.time) : 'unterwegs'); put('span', 'p', cup ? points[s] : ''); return li;
    }));
    $('btnAgain').textContent = last ? (mode === -1 ? 'Weiter zu Pokal 2' : 'Nochmal') : `Rennen ${race + 2} von 4`; $('overMore').hidden = !last; $('over').hidden = false; labels();
  }

  // ---- Ereignisse in Bild und Ton ----
  function buzz(seat, ms) { if (seat < humans && navigator.vibrate && !Ton.mute) try { navigator.vibrate(ms); } catch (e) { /* egal */ } }
  function react() {
    const loud = !demo();
    for (const e of world.events) {
      const zone = zoneOf(e.seat), up = zone ? zone.r : 0, mine = e.seat < humans, note = (t, c) => { if (loud && mine) Bild.text(e.x, e.y, t, c, up); };
      if (e.t === 'out') { Bild.burst(e.x, e.y, 12, ['#fff', COL[e.seat], '#ffc93c'], 45, .6); if (loud) { Ton.play('out'); if (e.why === 'sauger') Ton.play('sauger'); shake = Math.max(shake, 4); buzz(e.seat, 70); } note({ kurve: 'Zu schnell!', tief: 'Zu lahm!', quer: 'Gerammt!', mit: 'Abgeräumt!', katze: 'Miau!', zug: 'Zug!', sauger: 'Eingesaugt!' }[e.why], '#fff'); }
      else if (e.t === 'crash') { Bild.burst(e.x, e.y, 8, ['#fff', '#ffc93c'], 50, .35, .8); if (loud) { Ton.play('crash', e.f); shake = Math.max(shake, 2.5); } }
      else if (e.t === 'back') { Bild.burst(e.x, e.y, 6, ['#fff'], 22, .3); if (loud && mine) Ton.play('back'); }
      else if (e.t === 'turbo' || e.t === 'glibber') { Bild.burst(e.x, e.y, 9, e.t === 'turbo' ? ['#ffe14a', '#fff'] : ['#5ed13c', '#c9ff9f'], 38, .45); if (loud) Ton.play(e.t); }
      else if (e.t === 'perfect') { Bild.burst(e.x, e.y, 9, ['#ffe14a', '#fff'], 38, .4); note('Blitzstart!', '#ffe14a'); if (loud && mine) Ton.play('perfect'); }
      else if (e.t === 'early') { Bild.burst(e.x, e.y, 12, ['rgba(255,255,255,.7)'], 18, .8, 2); note('Frühstart!', '#fff'); if (loud && mine) Ton.play('early'); }
      else if (e.t === 'jump' || e.t === 'land') { if (e.t === 'land') Bild.burst(e.x, e.y, 5, ['#fff'], 24, .3); if (loud && mine) Ton.play(e.t); }
      else if (e.t === 'miau' || e.t === 'schranke' || e.t === 'zug' || e.t === 'schlurf') { if (loud) Ton.play(e.t); }
      else if (e.t === 'wurf') { Bild.burst(e.x, e.y, 12, ['#5ed13c', COL[e.seat]], 36, .5); if (loud) Ton.play('wurf'); }
      else if (e.t === 'paw') { Bild.burst(e.x, e.y, 14, ['#fff', '#ffe3c2'], 48, .4); if (loud) { Ton.play('paw'); shake = Math.max(shake, 5); } }
      else if (e.t === 'lap') { if (loud && mine) Ton.play(e.left === 1 ? 'last' : 'lap'); }
      else if (e.t === 'finish' && loud) { Bild.burst(e.x, e.y, 22, [COL[e.seat], '#fff', '#ffc93c'], 60, .9, 1.2); if (mine || e.place === 1) Ton.play('finish'); if (e.place === 1) say(`${NAMES[e.seat]}!`, LIGHT[e.seat], '', 1.6); }
    }
    world.events.length = 0;
  }
  function advance(dt) {
    const h = 1 / 120; clock = Math.min(clock + dt, .2);
    while (clock >= h) { clock -= h; const g = demo() ? [] : gas.slice(); for (const c of world.cars) if (brains[c.seat]) g[c.seat] = S.think(world, c, brains[c.seat], h); S.step(world, h, g); react(); }
  }
  function tick(dt, blind) {
    if (!paused) {
      time += dt; Bild.tick(dt); shake *= Math.exp(-9 * dt); if (sayT > 0 && (sayT -= dt) <= 0) say('');
      if (phase === 'menu') advance(dt);
      else if (phase === 'lights') {
        S.step(world, 0, gas);
        if ((wait -= dt) <= 0) {
          if (lit < 3) { $('lamps').children[lit++].className = 'on'; Ton.play('lamp'); wait = lit === 3 ? .55 + Math.random() * .8 : .6; }
          else { $('lamps').className = 'go'; Ton.play('go'); world.go = true; phase = 'race'; wait = .8; }
        }
      } else if (phase === 'race') {
        if (wait > 0 && (wait -= dt) <= 0) $('lamps').hidden = true; view.mark = world.t < 1.2;
        const mine = world.cars.filter((c) => c.seat < humans), home = mine.every((c) => c.place); advance(dt * (home ? 1.5 : 1));
        // Sind alle Menschen da, warten wir nur noch kurz; ein Nachzügler hat nach dem Ersten 20 Sekunden
        if (world.done) grace += dt; const need = home ? 2.2 : 20; if (home && !world.homeAt) world.homeAt = grace; if (world.over ? (world.endAt = (world.endAt || 0) + dt) > 1.2 : grace - (home ? world.homeAt : 0) > need) finish();
        else { labels(); Ton.drive([0, 1, 2, 3].map((i) => { const c = world.cars[i]; return c && !c.fly && !c.place ? c.v : 0; }), Math.max(0, ...mine.map((c) => (c.fly ? 0 : c.slip))), humans); }
      } else if (phase === 'ready') labels();
    }
    if (blind) return; view.humans = humans; const k = calm ? 0 : shake; Bild.draw(ctx, view, world, time, [(Math.random() - .5) * k * 2, (Math.random() - .5) * k * 2]);
  }
  let prev = 0; function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; tick(dt); }

  // ---- Karten ----
  function radio(id, list, val, fn) { $(id).replaceChildren(...list.map(([v, t, name]) => { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', v === val); if (name) { b.innerHTML = t; b.setAttribute('aria-label', name); } else b.textContent = t; b.onclick = () => { fn(v); picks(); }; return b; })); }
  function picks() {
    radio('pickN', [1, 2, 3, 4, 5, 6].map((n) => [n, n]), humans, (v) => { humans = v; draw(); buildZones(); layout(); labels(); });
    $('pickBot').style.visibility = humans > 3 ? 'hidden' : ''; radio('pickBot', BOTS.map((t, i) => [i, t]).filter(([i]) => i || humans > 1), level(), (v) => { bot = v; store('bots', v); });
    radio('pickTrack', CUPS.flatMap((c, k) => [[-1 - k, `Pokal ${k + 1}<span class="cups">${LEVELS.map((_, l) => `<i class="${(+store('pokal' + (-1 - k)) || 0) > l ? 'on' : ''}"></i>`).join('')}</span>`, `Pokal ${k + 1}`], ...c.map((i) => [i, Bild.plan(i), S.TRACKS[i].name])]), mode, (v) => { mode = v; store('strecke', v); show(trackNow()); });
    const w = +store('pokal' + mode) || 0; $('info').textContent = many() ? 'Zwei Läufe je Strecke, die Zeit zählt' : mode < 0 ? (w ? `Allein gewonnen: ${LEVELS[w - 1]}` : 'Vier Strecken, ein Pokal') : S.TRACKS[mode].name + (record(mode) ? `, Rekord ${secs(record(mode))}` : '');
  }
  const soundText = () => { $('btnSound').textContent = Ton.mute ? 'Ton einschalten' : 'Ton ausschalten'; };
  function letGo() { held.forEach((s) => s.clear()); gas.fill(false); zones.forEach((z) => z.el.classList.remove('down')); }
  function pause(q) { if (q === paused || (q && (phase === 'menu' || phase === 'over'))) return; paused = q; $('pause').hidden = !q; soundText(); letGo(); Ton.hush(q); }
  $('btnStart').onclick = () => { Ton.on(); begin(); };
  $('btnAgain').onclick = () => { if (mode < 0 && race < 3) { race++; heat = 0; grid(); } else { if (mode === -1) mode = -2; begin(); } };
  $('btnMenu').onclick = menu; $('btnOther').onclick = () => { Ton.hush(false); menu(); }; $('btnNew').onclick = () => { Ton.hush(false); begin(); };
  $('btnPause').onclick = () => pause(true); $('btnGo').onclick = () => pause(false); $('btnSound').onclick = () => { Ton.toggle(); soundText(); };
  for (const b of document.querySelectorAll('[data-home]')) b.onclick = () => Bande.home();
  let hold = false;   // Pause durch die App: danach nur weiter, wenn nicht schon die eigene Pause offen war
  Bande.onPause((q) => { if (q) { hold = paused; paused = true; letGo(); Ton.hush(true); } else { paused = hold; if (!hold) Ton.hush(false); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); pause(true); } });
  addEventListener('resize', layout);
  addEventListener('keydown', (e) => { if (e.code === 'Escape') { pause(!paused); return; } const i = KEYS.findIndex((k) => k[0] === e.code); if (i >= 0 && zoneOf(i) && !paused && phase !== 'menu' && phase !== 'over') { e.preventDefault(); if (!e.repeat) press(i, 'k', true); } });
  addEventListener('keyup', (e) => { const i = KEYS.findIndex((k) => k[0] === e.code); if (i >= 0) { if (phase !== 'menu' && phase !== 'over') e.preventDefault(); press(i, 'k', false); } });
  document.addEventListener('touchmove', (e) => { if (!e.target.closest('.card')) e.preventDefault(); }, { passive: false });

  menu(); if (Bande.players) begin();   // aus der App: gleich mit der gewählten Zahl los
  window.SchlitzTest = { tick, get world() { return world; }, get phase() { return phase; }, get points() { return points; }, get paused() { return paused; }, get gas() { return gas; }, get heat() { return heat; } };
  document.fonts.load('20px "Racing Sans One"').finally(() => requestAnimationFrame(frame));
})();
