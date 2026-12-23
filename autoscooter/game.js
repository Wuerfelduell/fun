/* Ablauf: Aufstellung, Knöpfe, Runden, Punkte. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), S = window.Scooter, { COL, SHADE } = Bild, NAMES = Bande.names;
  const KEYS = [['Space', 'Leertaste'], ['KeyL', 'L'], ['KeyQ', 'Q'], ['KeyP', 'P'], ['KeyC', 'C'], ['Enter', 'Eingabe']];
  const BOTS = ['Aus', 'Lieb', 'Normal', 'Fies'], WORD = { handschuh: 'Boxhandschuh!', dick: 'Dickes Ding!', turbo: 'Turbo!', strom: 'Strom weg!', ballon: 'Rettungsballon!', oel: 'Ölspur!' };
  const PLAY = { mix: 'Mix', oben: 'Oben bleiben', krone: 'Krone', sterne: 'Sterne' };
  const TITLE = { platte: 'Platte', loch: 'Loch in der Mitte', flipper: 'Flipper', karussell: 'Karussell', eis: 'Eisplatte', zahnrad: 'Zahnrad', besen: 'Kehrmaschine' };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cv = $('view'), ctx = cv.getContext('2d', { alpha: false });
  const view = { up: [0, 0, 0, 0, 0, 0], humans: [], rot: 0 };
  // Zu fünft und sechst wird getippt statt gehalten: ein iPhone verwirft alle Berührungen, sobald es mehr als fünf sind.
  const six = () => [0, 0, 0, 0, 0, 0], crowd = () => humans > 4; let taps = six();
  let humans = Bande.players || 1, bot = 2, seats = [], world = null, demo = true, gas = six().fill(false), held = six().map(() => new Set()), brains = [];
  let phase = 'menu', clock = 0, wait = 0, slow = 0, stop = 0, shake = 0, paused = false, score = [], kicks = [], round = 0, order = [], zones = [], land = false, count = 0;
  let kind = 'mix', pairs = false, tour = -1, goal = 3, modes = [], last = [], stars = [];
  const load = (k) => { try { return JSON.parse(localStorage.getItem('autoscooter.' + k)); } catch (e) { return null; } };
  const save = (k, v) => { try { localStorage.setItem('autoscooter.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher */ } };
  { const b = load('bots'); if (b >= 0 && b <= 3 && b !== null) bot = b; if (PLAY[load('art')]) kind = load('art'); pairs = load('teams') === true; const t = load('tour'); stars = TOUR.map((_, i) => Array.isArray(t) && t[i] > 0 ? Math.min(3, t[i]) : 0); }
  const botLevel = () => humans === 1 && bot === 0 ? 2 : bot;
  const canTeam = () => humans > 1 && (humans === 4 || humans === 6 || botLevel() > 0), teams = () => pairs && canTeam() && tour < 0 && !demo;
  const names = (list) => list.length > 2 ? 'Team ' + NAMES[list[0]] : list.map((i) => NAMES[i]).join(' & ');

  // ---- Wer sitzt wo ----  Ecken: bl, br, tl, tr; b und t gehen über die ganze Seite
  const PLACES = { 1: ['b'], 2: ['b', 't'], 3: ['bl', 'br', 't'], 4: ['bl', 'br', 'tl', 'tr'], 5: ['u0', 'u1', 'u2', 'o0', 'o1'], 6: ['u0', 'u1', 'u2', 'o0', 'o1', 'o2'] };
  // Startwinkel je Aufstellung, damit jeder auf seiner Seite losfährt
  const D = Math.PI / 180, HOME = { b: 90, t: -90, bl: 135, br: 45, tl: -135, tr: -45 };
  const HOME6 = { 5: [145, 90, 35, -40, -140], 6: [145, 90, 35, -35, -90, -145] };   // die Platte liegt dann immer quer
  function layout() {
    const W = innerWidth, H = innerHeight, pad = 8; view.W = W; view.H = H; view.dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * view.dpr; cv.height = H * view.dpr; land = W > H; document.body.classList.toggle('crowd', crowd()); document.body.classList.toggle('upright', crowd() && !land);
    if (crowd()) return seatCrowd(W, H, pad); view.rot = 0;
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
    for (let i = 0; i < 6; i++) if (!zones.some((z) => z.seat === i)) view.up[i] = 0;
    view.sides = humans > 1 && !land ? [0, Math.PI] : [0];
    const s = $('says').style; s.transform = ''; s.left = box[0] + 'px'; s.top = box[1] + 'px'; s.width = box[2] + 'px'; s.height = box[3] + 'px';
    const bp = $('btnPause').style; if (solo && !land) { bp.left = W - 56 + 'px'; bp.top = 'calc(14px + env(safe-area-inset-top))'; } else if (land) { bp.left = box[0] + (solo ? -58 : 4) + 'px'; bp.top = '10px'; } else { bp.left = '8px'; bp.top = box[1] + 2 + 'px'; }
    const bs = $('btnSet').style; bs.left = box[0] + box[2] - 54 + 'px'; bs.top = land ? '10px' : box[1] + 2 + 'px';
    $('board').style.cssText = land ? 'left:10px;right:auto;top:66px;width:50px;flex-direction:column' : '';
    if (!held.some((s) => s.size)) for (const z of zones) z.el.classList.remove('down');
  }
  /** Fünf und sechs: drei Knöpfe an jeder langen Kante. Hochkant sind das rechts und links, die Platte dreht sich mit. */
  function seatCrowd(W, H, pad) {
    const L = Math.max(W, H), B = Math.min(W, H), g = 6, st = Math.round(Math.min(120, Math.max(66, B * 0.18))), ins = land ? pad : 14;
    view.rot = land ? 0 : -Math.PI / 2; view.box = land ? [0, st + g, W, H - 2 * (st + g)] : [st + g, 0, W - 2 * (st + g), H]; view.cx = W / 2; view.cy = H / 2;
    view.q = Math.min(1 / 1.3, Math.max(1 / 2.3, (B - 2 * (st + g)) / L * 0.95)); fit();
    for (const z of zones) {
      const up = z.place[0] === 'o', k = +z.place[1], n = up ? humans - 3 : 3, len = (L - 2 * ins - (n - 1) * g) / n, along = ins + k * (len + g), e = z.el.style;
      // along zählt aus Sicht der Leute an dieser Kante von links nach rechts
      const x = land ? (up ? W - along - len : along) : up ? g : W - g - st, y = land ? (up ? g : H - g - st) : up ? along : H - along - len, r = land ? (up ? 180 : 0) : up ? 90 : -90;
      e.left = x + 'px'; e.top = y + 'px'; e.width = (land ? len : st) + 'px'; e.height = (land ? st : len) + 'px'; e.setProperty('--r', r + 'deg'); z.el.classList.toggle('flip', land && up); z.el.classList.add('small'); view.up[z.seat] = r * D - view.rot;
    }
    if (humans === 5) view.up[5] = Math.PI; view.sides = [0, Math.PI];
    const s = $('says').style, w = L, h = B - 2 * (st + g); s.width = w + 'px'; s.height = h + 'px'; s.left = (W - w) / 2 + 'px'; s.top = (H - h) / 2 + 'px'; s.transform = land ? '' : 'rotate(-90deg)';
    const a = $('btnPause').style, b = $('btnSet').style; a.left = view.box[0] + 6 + 'px'; a.top = view.box[1] + 6 + 'px'; b.left = view.box[0] + view.box[2] - 52 + 'px'; b.top = a.top;
    $('board').style.cssText = '';
  }
  function fit() { const w = world || { ax: 100 / Math.sqrt(view.q), ay: 100 * Math.sqrt(view.q) }, m = S.ORBIT + 0.09; if (crowd()) { const [a, b] = view.rot ? [view.box[3], view.box[2]] : [view.box[2], view.box[3]]; view.s = Math.min(a / (2 * w.ax * S.ORBIT + 16), b / (2 * w.ay + 18)); return; } view.s = Math.min(view.box[2] / (2 * w.ax * m), view.box[3] / (2 * w.ay * m)); }

  function bulbs(n, fresh) { let h = '<span class="bulbs">'; for (let i = 0; i < goal; i++) h += `<i class="${i < n ? 'on' : ''}${fresh && i === n - 1 ? ' new' : ''}"></i>`; return h + '</span>'; }
  function buildZones() {
    $('zones').textContent = ''; held.forEach((s) => s.clear()); gas = six().fill(false); taps = six();
    zones = PLACES[humans].map((place, seat) => {
      const el = document.createElement('button'); el.className = 'zone'; el.dataset.s = seat; el.style.setProperty('--c', COL[seat]); el.style.setProperty('--lip', SHADE[seat]); el.setAttribute('aria-label', `Gas für ${NAMES[seat]}`);
      el.innerHTML = `<span class="cap"><span class="fill"></span><span class="in"><span class="sc"></span><b></b><small></small><small class="key">Taste ${KEYS[seat][1]}</small></span></span>`;
      const z = { seat, place, el, b: el.querySelector('b'), small: el.querySelector('small'), sc: el.querySelector('.sc'), fill: el.querySelector('.fill'), ready: false, txt: '' };
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* künstlicher Zeiger */ } press(seat, e.pointerId, true); });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, (e) => press(seat, e.pointerId, false));
      el.addEventListener('contextmenu', (e) => e.preventDefault());
      $('zones').append(el); return z;
    });
    view.humans = [0, 1, 2, 3, 4, 5].map((i) => i < humans);
  }
  function press(seat, id, on) {
    const z = zones[seat]; if (!z) return; if (on) held[seat].add(id); else held[seat].delete(id);
    const g = held[seat].size > 0; if (g === gas[seat]) return; gas[seat] = g; if (crowd()) { if (g) taps[seat] = S.C.tap; } z.el.classList.toggle('down', g);
    if (!g) return; Ton.on();
    if (phase === 'ready' && !paused && !z.ready) { z.ready = true; Ton.play('ready', seat); labels(); if (zones.every((q) => q.ready)) { wait = 0.35; phase = 'go'; } }
  }
  function set(z, a, b) { const t = a + '|' + b; if (z.txt === t) return; z.txt = t; z.b.textContent = a; z.small.textContent = b; z.small.hidden = !b; }
  function labels(fresh = []) {
    for (const z of zones) {
      const c = world && world.cars.find((o) => o.seat === z.seat), out = !demo && c && !c.alive && !world.over;
      z.el.classList.toggle('out', !!out); z.el.style.visibility = phase === 'menu' || phase === 'over' ? 'hidden' : '';
      if (z.last !== score[z.seat] + '/' + fresh) { z.last = score[z.seat] + '/' + fresh; z.sc.innerHTML = bulbs(score[z.seat] || 0, fresh.includes(z.seat)); }
      if (phase === 'ready') set(z, z.ready ? 'Bereit' : crowd() ? 'Tippen!' : 'Drücken!', z.ready ? '' : 'wenn du bereit bist');
      else if (!demo && z.long > 0.9 && !world.over && phase === 'play') set(z, 'Loslassen!', 'Nur kurz tippen');
      else if (out && world.mode !== 'oben') set(z, 'Hoppla', 'Gleich zurück');
      else if (out) set(z, 'Reifen', 'Drücken wirft');
      else if (!demo && c && world.mode !== 'oben' && !world.over && world.t > 0) { const k = world.mode === 'krone'; set(z, 'Gas', `${Math.floor(S.total(world, c.team, k ? 'hold' : 'stars'))} von ${S.goal(world)}${k ? (crowd() ? ' s' : ' Sekunden') : ' Sternen'}`); }
      else set(z, 'Gas', round === 1 && !demo ? (crowd() ? 'Kurz tippen' : zones.length > 2 || land ? 'Loslassen dreht' : 'Halten fährt, loslassen dreht') : '');
    }
    $('board').hidden = humans !== 1 || phase === 'menu' || phase === 'over';
    if (!$('board').hidden) { const k = seats.map((s) => score[s] + (world.cars.find((c) => c.seat === s).alive ? '' : 'x') + goal).join(); if ($('board').dataset.k !== k) { $('board').dataset.k = k; $('board').textContent = ''; for (const s of seats) { const d = document.createElement('div'); d.append(Bild.head(s, 30)); d.insertAdjacentHTML('beforeend', bulbs(score[s])); d.className = world.cars.find((c) => c.seat === s).alive ? '' : 'gone'; $('board').append(d); } } }
    $('btnPause').hidden = phase === 'menu' || phase === 'over'; $('btnSet').hidden = phase !== 'ready';
  }
  function say(text, color, sub, rows) {
    const box = $('says'); box.textContent = ''; if (!text) return;
    const both = humans > 1 && (!land || crowd());
    for (const turn of both ? [true, false] : [false]) {
      const d = document.createElement('div'); d.className = 'say' + (turn ? ' turn' : '') + (text.length > 9 ? ' long' : ''); if (color) d.style.setProperty('--sc', color); const t = document.createElement('span'); t.textContent = text; d.append(t);
      if (sub) { const s = document.createElement('small'); s.textContent = sub; d.append(s); }
      if (rows) { const r = document.createElement('div'); r.className = 'rows'; for (const s of seats) { const q = document.createElement('div'); q.append(Bild.head(s, 28)); q.insertAdjacentHTML('beforeend', bulbs(score[s], rows.fresh.includes(s))); r.append(q); } d.append(r); }
      box.append(d);
    }
  }

  // ---- Runden ----
  function crew() {
    if (crowd()) return six().map((_, i) => i).slice(0, teams() ? 6 : humans);   // hier gibt es Bots nur, damit zwei Teams aufgehen
    // Menschen zuerst, dann füllen Bots auf vier auf
    if (tour >= 0) return [0, ...TOUR[tour].bots.map((_, i) => i + 1)];
    const list = []; for (let i = 0; i < 4; i++) if (i < humans || botLevel() > 0) list.push(i); return list;
  }
  function homes() {
    const h = {}; const taken = []; if (crowd()) { seats.forEach((s) => { h[s] = HOME6[seats.length][s]; }); return h; }
    zones.forEach((z) => { let a = HOME[z.place]; if (land) a = z.place.length === 1 ? (z.place === 'b' ? 0 : 180) : a; h[z.seat] = a; taken.push(a); });
    const free = (seats.length === 4 && humans < 3 ? [90, -90, 0, 180] : seats.length === 2 ? [land ? 180 : -90] : seats.length === 3 ? (land ? [150, -150] : [-150, -30]) : []).filter((a) => !taken.some((b) => ((a - b) % 360 + 360) % 360 === 0));
    if (humans === 3 && seats.length === 4) { h[2] = land ? 180 + 45 : -135; h[3] = -45; }
    seats.forEach((s) => { if (h[s] == null) h[s] = free.shift(); }); return h;
  }
  function build(arena, mode = 'oben') {
    const h = homes(); const tm = view.teams = teams(), T = TOUR[tour];
    world = S.create({ arena, mode, q: view.q, cars: seats.map((seat) => ({ seat, home: h[seat] * D, team: tm ? (crowd() ? +(seat > 2) : seat >> 1) : seat, boss: !!T && T.boss === seat - 1 })) });
    brains = []; for (const s of seats) if (demo || s >= humans) brains[s] = ScooterBot.create(s, demo ? 1 : T ? T.bots[s - 1] : botLevel() - 1); Bild.clear(); fit();
  }
  function menu() { phase = 'menu'; demo = true; tour = -1; goal = 3; $('tour').hidden = true; score = six(); seats = six().map((_, i) => i).slice(0, crowd() ? 6 : 4); buildZones(); layout(); build('platte'); say(''); $('start').hidden = false; $('over').hidden = $('pause').hidden = true; paused = false; picks(); labels(); }
  function begin(station = -1) {
    demo = false; tour = station; if (tour >= 0) humans = 1; goal = tour >= 0 || crowd() ? 2 : 3; modes = []; last = []; $('tour').hidden = true; seats = crew(); score = six(); kicks = six(); round = 0; order = ['platte']; $('start').hidden = $('over').hidden = $('pause').hidden = true; paused = false;
    buildZones(); layout(); nextRound(); phase = 'ready'; if (tour >= 0) say(TOUR[tour].name, '#ffd84a', TOUR[tour].text); else say('Autoscooter', '#ffd84a', teams() ? (humans === 2 ? 'Zusammen gegen die Bots' : crowd() ? 'Eure Tischseite gegen die andere' : `${NAMES[0]} & ${NAMES[1]} gegen ${NAMES[2]} & ${NAMES[3]}`) : crowd() ? 'Kurz tippen, nicht halten' : `Spielart: ${PLAY[kind]}`); labels();
  }
  function nextRound() {
    round++;
    if (!order.length) { const l = S.ARENAS.filter((a) => a !== world.arena); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } order = l; }
    if (tour >= 0) { const l = TOUR[tour].rounds; build(...l[(round - 1) % l.length]); }
    else {
      let m = kind; if (kind === 'mix') { if (!modes.length) modes = round === 1 ? ['oben', ...(Math.random() < 0.5 ? ['krone', 'sterne'] : ['sterne', 'krone'])] : ['oben', 'krone', 'oben', 'sterne']; m = modes.shift(); }
      build(order.shift(), m);
    }
    phase = 'go'; wait = 0.5; count = 3; slow = 0; last = []; labels();
  }
  function endRound() {
    const w = world.winner; phase = 'end'; slow = world.mode === 'oben' ? 0.7 : 0.3; for (const c of world.cars) kicks[c.seat] += c.kicks;
    if (w >= 0) { for (const i of world.winners) score[i]++; Ton.play('point'); }
    wait = w >= 0 && score[w] >= goal ? 1.9 : 2.6;
  }
  const starRow = (n) => [0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}"><path d="M12 2.5l2.9 6.3 6.9.8-5.1 4.7 1.4 6.800L12 17.700l-6.1 3.4 1.4-6.800L2.2 9.600l6.9-.8z"/></svg>`).join('');
  const who = (s) => NAMES[s] + (s >= humans ? ' (Bot)' : '');
  function finish() {
    phase = 'over'; const top = Math.max(...seats.map((i) => score[i])), won = seats.filter((i) => score[i] === top), w = won[0]; for (const i of won) if (i < humans) Bande.win(i);
    say(''); Ton.motor(0, 0); Ton.play('win'); $('overHead').replaceChildren(...won.map((i) => Bild.head(i, won.length > 2 ? 70 : 84))); $('overTitle').textContent = won.length > 2 ? `${names(won)} gewinnt!` : won.length > 1 ? `${names(won)} gewinnen!` : `${NAMES[w]} gewinnt!`;
    $('overStars').hidden = tour < 0; $('btnAgain').textContent = 'Nochmal'; $('btnNext').hidden = true; $('btnMenu').textContent = tour < 0 ? 'Einstellungen' : 'Zur Tour';
    if (tour >= 0) {
      const lost = round - score[0], n = w ? 0 : lost < 1 ? 3 : lost < 2 ? 2 : 1, end = !w && tour === TOUR.length - 1; stars[tour] = Math.max(stars[tour], n); save('tour', stars);
      $('overTitle').textContent = w ? 'Das war nichts' : end ? 'Tour geschafft!' : 'Station geschafft!'; $('overStars').innerHTML = starRow(n); $('btnNext').hidden = !!w || end;
    }
    $('btnAgain').classList.toggle('alt', !$('btnNext').hidden);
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
        if (loud) { Ton.play('fall'); shake = Math.max(shake, 4); buzz(e.seat, 60); if (e.by >= 0) { const b = world.cars.find((c) => c.seat === e.by); last[e.by] = world.t - (last[e.by] ? last[e.by].t : -9) < 4 ? { t: world.t, n: last[e.by].n + 1 } : { t: world.t, n: 1 }; const n = last[e.by].n; if (b.alive) Bild.text(b.x, b.y, ['', '+1', 'Doppelt!', 'Dreifach!'][Math.min(3, n)], Bild.LIGHT[e.by], view.up[e.by], n > 1 ? 17 : 15); } }
      }
      else if (e.t === 'drop') { const s = e.seg, [mx, my] = Bild.mid(world, s, world.turn); Bild.fall({ kind: 'seg', path: Bild.segPath(world, s, world.turn, 0.55), mx, my, w: (Math.random() - 0.5) * 1.6, l: 1.2 }); if (loud) Ton.play('drop'); }
      else if (e.t === 'warn') { if (loud) Ton.play('warn'); }
      else if (e.t === 'pick') { Bild.ring(e.x, e.y, '#fff', 30); const c = world.cars.find((o) => o.seat === e.seat); if (loud) { Ton.play(e.kind === 'strom' ? 'strom' : 'pick'); Bild.text(c.x, c.y, WORD[e.kind], '#fff', view.up[e.seat]); } }
      else if (e.t === 'stern') { Bild.burst(e.x, e.y, 8, ['#ffd84a', '#fff'], 50, 0.35); if (loud) Ton.play('stern', e.n); }
      else if (e.t === 'krone') { Bild.ring(e.x, e.y, '#ffc400', 34, 7); if (loud) { Ton.play('krone'); if (e.from >= 0) Bild.text(e.x, e.y, 'Geklaut!', '#ffd84a', view.up[e.seat]); } }
      else if (e.t === 'verloren') { if (loud) Ton.play('verloren'); }
      else if (e.t === 'rettung') { Bild.burst(e.x, e.y, 12, ['#ff5fa2', '#fff'], 60, 0.5); if (loud) { Ton.play('rettung'); Bild.text(e.x * 0.8, e.y * 0.8, 'Gerettet!', '#ff8fc0', view.up[e.seat]); } }
      else if (e.t === 'zurueck') { if (loud && e.seat < humans) Ton.play('rettung'); }
      else if (e.t === 'rutsch') { Bild.burst(e.x, e.y, 10, ['#23103a', '#8a6cd8'], 60, 0.4); if (loud) Ton.play('rutsch'); }
      else if (e.t === 'besen') { if (e.f > 45) Bild.burst(e.x, e.y, 5, ['#fff', '#f23d3d'], 50, 0.3); if (loud && e.f > 45) { Ton.play('besen'); shake = Math.max(shake, 2.5); buzz(e.seat, 20); } }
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
    while (clock >= h && k++ < 24) { clock -= h; const g = crowd() ? taps.map((v) => v > 0) : gas.slice(); if (crowd()) taps = taps.map((v) => Math.max(0, v - h)); if (demo) g.fill(false); for (const s of seats) if (brains[s]) g[s] = brains[s](world); S.step(world, h, g); react(); if (++tread % 7 === 0) skid(); }
    if (k >= 24) clock = 0;
  }
  let tread = 0, still = false;
  function skid() {     // Spuren, wo ein Auto quer rutscht oder hart anfährt; die Karussellplatte dreht sich darunter weg
    if (world.arena === 'karussell') return;
    for (const c of world.cars) { if (!c.alive || c.fly) continue; const v = Math.hypot(c.vx, c.vy), side = Math.abs(-c.vx * Math.sin(c.a) + c.vy * Math.cos(c.a)); if (v > 22 && (c.stun || side > 20 || (c.gas && c.held < 0.3))) Bild.mark(c.x, c.y, Math.atan2(c.vy, c.vx), v * 7 / 120 + 0.6); }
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
          if (count > 0) { const n = S.goal(world), task = { oben: 'Bleib als Letzter oben', krone: `Halte die Krone ${n} Sekunden`, sterne: `Sammle ${n} Sterne` }[world.mode];
            say(String(count), '#ffd84a', `${TITLE[world.arena]}: ${task}`); Ton.play('tick'); count--; wait = count === 2 ? (round === 1 || world.mode !== 'oben' ? 1.3 : 0.8) : 0.5; }
          else { say('Los!', '#7df0b4'); Ton.play('go'); phase = 'play'; clock = 0; labels(); goT = 0.6; }
        }
      } else {
        if (goT > 0 && (goT -= dt) <= 0 && phase === 'play') say('');
        if (stop > 0) stop -= dt; else { const lone = phase === 'play' && world.mode === 'oben' && !world.cars.some((c) => c.alive && c.seat < humans); advance(dt * (slow > 0 ? 0.35 : lone ? 1.7 : 1)); }
        if (phase === 'end') {
          const was = wait; if (slow > 0) slow -= dt; wait -= dt; const lim = score.some((x) => x >= goal) ? 1.4 : 2;
          if (was > lim && wait <= lim) { const w = world.winner; say(w < 0 ? 'Keiner!' : `${names(world.winners)}!`, w < 0 ? '#fff' : Bild.LIGHT[w], w < 0 ? 'Alle runtergefallen' : '', { fresh: world.winners }); labels(world.winners); }
          if (wait <= 0) { if (score.some((x) => x >= goal)) finish(); else { say(''); nextRound(); } }
        } else labels();
        if (crowd()) for (const z of zones) z.long = gas[z.seat] ? (z.long || 0) + dt : 0;
        for (const z of zones) { const c = world.cars.find((o) => o.seat === z.seat); z.fill.style.transform = `scaleX(${c.alive || world.over || world.mode !== 'oben' ? 0 : 1 - c.reload / S.C.reload})`; }
        const g = world.cars.filter((c) => c.gas); Ton.motor(phase === 'play' ? g.length : 0, g.length ? g.reduce((a, c) => a + Math.hypot(c.vx, c.vy), 0) / g.length : 0);
      }
    }
    if (blind || (paused && still)) return; still = paused;
    const q = calm ? 0 : shake; Bild.draw(ctx, view, world, time, [(Math.random() - 0.5) * q * 2, (Math.random() - 0.5) * q * 2]);
  }

  // ---- Karten ----
  function radio(box, list, val, fn) {
    box.textContent = ''; for (const [v, t] of list) { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', v === val); b.textContent = t; b.onclick = () => { fn(v); picks(); }; box.append(b); }
  }
  function picks() {
    radio($('pickN'), [1, 2, 3, 4, 5, 6].map((n) => [n, n]), humans, (v) => { humans = v; menu(); });
    radio($('pickArt'), Object.entries(PLAY).map(([k, t]) => [k, t]), kind, (v) => { kind = v; save('art', v); });
    $('pickBot').hidden = humans === 4 || humans === 6; $('hint').textContent = crowd() ? 'Kurz tippen gibt einen Stoß, dazwischen dreht das Auto.' : 'Halten gibt Gas, loslassen dreht.';
    radio($('pickBot'), BOTS.map((t, i) => [i, i ? t : 'Keine']).filter(([i]) => i || humans > 1), botLevel(), (v) => { bot = v; save('bots', v); });
    $('pickTeam').hidden = !canTeam(); radio($('pickTeam'), [[false, 'Jeder für sich'], [true, humans === 2 ? 'Gemeinsam' : crowd() ? '3 gegen 3' : '2 gegen 2']], pairs, (v) => { pairs = v; save('teams', v); });
    for (const id of ['pickBot', 'pickTeam']) $(id).previousElementSibling.hidden = $(id).hidden;
    $('btnTour').hidden = humans > 1; const open = stars.findIndex((n) => !n); $('btnTour').querySelector('small').textContent = open < 0 ? `${stars.reduce((a, b) => a + b)} von 30 Sternen` : `Station ${open + 1}: ${TOUR[open].name}`; $('btnStart').textContent = humans > 1 ? 'Los' : 'Freies Spiel'; $('btnStart').classList.toggle('alt', humans === 1);
  }
  function showTour() {
    menu(); $('start').hidden = true; $('tour').hidden = false; $('tourSum').textContent = `${stars.reduce((a, b) => a + b)} von 30 Sternen`;
    const l = $('tourList'); l.textContent = ''; const open = stars.findIndex((n) => !n);
    TOUR.forEach((t, i) => { const b = document.createElement('button'), shut = open >= 0 && i > open; b.disabled = shut; b.className = i === open ? 'next' : ''; b.innerHTML = `<b>${i + 1}</b><span>${t.name}</span><i class="stars">${shut ? '' : starRow(stars[i])}</i>`; b.setAttribute('aria-label', `Station ${i + 1}, ${t.name}, ${shut ? 'noch zu' : stars[i] + ' von 3 Sternen'}`); b.onclick = () => { Ton.on(); begin(i); }; l.append(b); });
    const n = l.querySelector('.next'); if (n) n.scrollIntoView({ block: 'nearest' });
  }
  function pause(q) {
    if (q === paused || (q && (phase === 'menu' || phase === 'over'))) return; paused = q; $('pause').hidden = !q; $('btnOther').textContent = tour >= 0 ? 'Zur Tour' : 'Einstellungen'; $('btnSound').textContent = Ton.mute ? 'Ton einschalten' : 'Ton ausschalten'; Ton.hush(q); if (!q) prev = performance.now();
  }
  $('btnStart').onclick = () => { Ton.on(); begin(); }; $('btnTour').onclick = () => { Ton.on(); showTour(); }; $('btnBack').onclick = menu; $('btnSet').onclick = () => (tour >= 0 ? showTour() : menu()); $('btnNext').onclick = () => begin(tour + 1);
  const leave = () => (tour >= 0 ? showTour() : menu());
  $('btnAgain').onclick = () => begin(tour); $('btnMenu').onclick = leave; $('btnOther').onclick = () => { Ton.hush(false); leave(); }; $('btnNew').onclick = () => { Ton.hush(false); begin(tour); };
  $('btnPause').onclick = () => pause(true); $('btnGo').onclick = () => pause(false);
  $('btnSound').onclick = () => { Ton.toggle(); $('btnSound').textContent = Ton.mute ? 'Ton einschalten' : 'Ton ausschalten'; };
  for (const b of document.querySelectorAll('[data-home]')) b.onclick = () => Bande.home();
  let hold = false;   // Pause durch die App: danach nur weiter, wenn nicht schon die eigene Pause offen war
  Bande.onPause((q) => { if (q) { hold = paused; paused = true; Ton.hush(true); } else { paused = hold; if (!hold) Ton.hush(false); prev = performance.now(); } });
  addEventListener('visibilitychange', () => { if (document.hidden) { held.forEach((s) => s.clear()); gas.fill(false); taps = six(); zones.forEach((z) => z.el.classList.remove('down')); pause(true); } });
  addEventListener('resize', () => { still = false; layout(); });
  addEventListener('keydown', (e) => { if (e.code === 'Escape') { pause(!paused); return; } const i = KEYS.findIndex((k) => k[0] === e.code); if (i >= 0 && i < humans && !paused && phase !== 'menu' && phase !== 'over') { e.preventDefault(); if (!e.repeat) press(i, 'k', true); } });
  addEventListener('keyup', (e) => { const i = KEYS.findIndex((k) => k[0] === e.code); if (i >= 0) { if (phase !== 'menu' && phase !== 'over') e.preventDefault(); press(i, 'k', false); } });
  document.addEventListener('touchmove', (e) => { if (!e.target.closest('.card')) e.preventDefault(); }, { passive: false });

  menu(); if (Bande.players > 1) begin();   // aus der App: gleich mit der gewählten Zahl los; allein erst Tour oder freies Spiel wählen
  window.AutoscooterTest = { tick, get world() { return world; }, get phase() { return phase; }, get score() { return score; }, get paused() { return paused; } };
  document.fonts.load('20px Chango').finally(() => requestAnimationFrame(frame));
})();
