/* Animal Stack: Ablauf, Steuerung, Kamera. */
(function () {
  'use strict';
  const { Tower, Bot, FORMS, MAPS, extent, hangY, STEP, WATER, WAVE } = window.Stack;
  const TASKS = window.TASKS, Sound = window.Sound, Scene = window.Scene, Paint = window.Paint;
  const $ = id => document.getElementById(id), body = document.body, all = q => document.querySelectorAll(q);
  const B = window.Bande || { players: null, colors: ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a', '#ff7ac8', '#7deaf0'], names: ['Rot', 'Blau', 'Gelb', 'Grün', 'Pink', 'Türkis'], home() { location.href = '../spiele/'; }, win() {}, onPause() {} };
  const cv = $('view'), g = cv.getContext('2d');
  const INK = '#1c2747', PUMP = 1.4, GIFT = 0.42;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
  const num = h => h.toFixed(1).replace('.', ','), metres = h => num(h) + ' m';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get: k => { try { return localStorage.getItem('animalstack.' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('animalstack.' + k, v); } catch (e) { /* ohne Speicher */ } } };
  const def = k => FORMS[k].def, KIND = Object.fromEntries(FORMS.map((f, i) => [f.def.id, i]));

  const svg = (d, c) => `<svg viewBox="0 0 24 24"${c ? ` class="${c}"` : ''}><path d="${d}"/></svg>`;
  const HEARTD = 'M12 21C5 15.500 2 12 2 8a5.300 5.300 0 0 1 10-2.400A5.300 5.300 0 0 1 22 8c0 4-3 7.500-10 13z', HEART = svg(HEARTD);
  const STAR = on => svg('M12 2.500l2.900 6.100 6.700.900-4.900 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.400 9.500l6.700-.900z', on ? 'on' : '');
  const stars = n => `<span class="stars">${STAR(n > 0)}${STAR(n > 1)}${STAR(n > 2)}</span>`;
  const ROBOT = '<svg class="bot" viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13.500v1M15 13.500v1"/></svg>';
  // Joker: Beschriftung und Zeichen (dasselbe Zeichen steckt in der Geschenkblase)
  const JOKER = {
    pass: { label: 'Weiter', d: 'M4 12h15M13 6l6 6-6 6' },
    swap: { label: 'Tausch', d: 'M4 9h14l-4-4M20 15H6l4 4' },
    glue: { label: 'Kleber', d: 'M8.500 9h7l2 4v8h-11v-8zM10.500 9l.900-6h1.200l.900 6M6.500 15.500h11' },
    ring: { label: 'Ring', d: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 8.500a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7M5.600 5.600l3.900 3.900M14.500 14.500l3.900 3.900M18.400 5.600l-3.900 3.900M9.500 14.500l-3.900 3.900' },
    pump: { label: 'Pumpe', d: 'M12 3a6 6 0 0 1 6 6c0 4-4 7-6 8c-2-1-6-4-6-8a6 6 0 0 1 6-6M10.500 21h3M12 17v4' },
  };
  const GIFTPATH = { heart: new Path2D(HEARTD) };
  for (const k in JOKER) GIFTPATH[k] = new Path2D(JOKER[k].d);

  let W = 0, H = 0, dpr = 1, S = 50;
  let mode = 'menu', kindOfGame = null, mapId = 'arche', round = 0;   // mode: menu | aim | bot | fall | wave | pause | over
  let paused = false, tower, players, cur, held, next, bag;
  let clock = 0, acc = 0, slow = 0, fallT = 0, bot = null, botT = 0, shake = 0, turnFallen = 0, photo = null, topNow = 0, hinted = false, slowed = false;
  let swimmers = [], drops = [], puffs = [], floats = [], cam = { up: 0, z: 1 };
  let gift = null, turnNo = 0, waveIn = 0, thrown = null, before = null, task = null, taskNo = 0, queue = null, wanted = null;
  let inset = { top: 70, bottom: 130 };
  const spin = { dir: 0, t: 0 };
  const best = Object.fromEntries(Object.keys(MAPS).map(id => [id, parseFloat(store.get(id === 'arche' ? 'best' : 'best.' + id)) || 0]));
  let done = []; try { done = JSON.parse(store.get('trip') || '[]'); } catch (e) { /* neu anfangen */ }
  const goalLine = () => task ? task.m : kindOfGame === 'solo' ? best[mapId] : 0;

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
    inset.bottom = sheet ? (wide ? 20 : Math.min(sheet.offsetHeight, H * 0.62)) : wide ? 90 : $('panel').offsetHeight;
    inset.top = $('menu').classList.contains('show') ? $('menu').querySelector('h1').offsetHeight + 24 : body.classList.contains('many') ? 84 : 66;
  }
  const sea = () => Math.min(2.7, H / S * 0.2);
  function view() {
    const s = S * cam.z;
    return { W, H, s, y0: H - inset.bottom - sea() * s + cam.up * s, t: clock, map: mapId, swell: mode === 'wave' && tower.wave >= 0 ? Math.sin(Math.PI * clamp(tower.wave / WAVE, 0, 1)) : 0 };
  }
  function moveCamera(dt) {
    const base = H - inset.bottom, wreck = mode === 'wave' || mode === 'fall' && (tower.fallen.length > turnFallen || tower.falling());
    let up = 0, z = 1;
    if (mode === 'menu' || mode === 'over' || wreck) {
      z = clamp((base - inset.top) / S / (topNow + sea() + 0.6), 0.3, 1);
    } else {
      const free = (base - inset.top) / S - sea(), e = held && extent(held, held.a);   // Meter über dem Deck, die ohne Schwenk zu sehen sind
      up = Math.max(0, topNow + 0.6 + Math.max(3.3, e ? e.y1 - e.y0 + 0.2 : 0) - free);
    }
    const k = 1 - Math.exp(-dt * (wreck ? 5 : 3.2));
    cam.up += (up - cam.up) * k; cam.z += (z - cam.z) * k;
  }

  // ---- Runde ------------------------------------------------------------
  function draw() {
    if (queue) return queue.length ? queue.shift() : null;
    if (!bag.length) { bag = FORMS.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
    return { kind: bag.pop(), flip: rnd() < 0.5 };
  }
  // kind: 'solo' | 'bot' | '2' bis '6' | 'trip'
  function start(kind, map) {
    kindOfGame = kind; task = kind === 'trip' ? TASKS[taskNo] : null; mapId = task ? task.map : map;
    const solo = kind === 'solo' || !!task, n = solo ? 1 : kind === 'bot' ? 2 : +kind;
    players = Array.from({ length: n }, (_, i) => ({ i, hearts: solo ? 3 : 2, max: solo ? 3 : 2, jokers: task ? [] : [solo ? 'swap' : 'pass'], bot: kind === 'bot' && i === 1, name: kind === 'bot' ? (i ? 'Der Bot' : 'Du') : B.names[i], color: B.colors[i] }));
    show(null); body.classList.add('play'); body.classList.toggle('many', n > 4);
    reset(); cur = round++ % n;
    waveIn = MAPS[mapId].waves ? swellEvery() : 0;
    $('chips').innerHTML = ''; chips(); measure();
    if (task) say(task.m ? `Staple ${num(task.m).replace(',0', '')} m hoch!` : `Alle ${task.animals.length} an Bord!`, 1900);
    turn();
  }
  // nie ein Vielfaches der Spielerzahl, sonst trifft die Welle immer dieselbe Person
  const swellEvery = () => task || [3, 5].includes(players.filter(p => p.hearts > 0).length) ? 4 : 5;
  function reset() {
    tower = new Tower(mapId); tower.onHit = hit; tower.onStick = (x, y) => { Sound.glue(); puff(x, y, 5, 'rgba(255,236,150,'); };
    bag = []; queue = task ? task.animals.map((a, i) => ({ kind: KIND[a], flip: (i * 5 + taskNo) % 3 === 0 })) : null;
    next = draw(); held = null; swimmers = []; drops = []; puffs = []; floats = []; gift = null; turnNo = 0; thrown = null;
    photo = null; topNow = 0; turnFallen = 0; paused = false; bot = null; hinted = false; fallT = 0; acc = 0; slow = 0;
  }
  function take(p) {
    held = { kind: p.kind, flip: p.flip, size: p.size || 1, x: 0, a: 0, ta: 0, y: 0 };
    held.y = hangY(topNow, held, 0) - 5;
  }
  function turn(keep) {
    const p = players[cur];
    if (!keep) {
      take(next); next = draw(); drawNext(); turnNo++;
      if (MAPS[mapId].waves) waveIn--;
      giftTurn();
    }
    // Zu fünft und sechst haben nach zwei Runden alle nur noch ein Herz, damit niemand ewig wartet
    const last = !keep && players.length > 4 && turnNo === players.length * 2 + 1;
    if (last) for (const q of players) { q.hearts = Math.min(q.hearts, 1); q.max = 1; }
    let big = false;
    if (p.pumped) { p.pumped = false; held.size = PUMP; big = true; }
    mode = p.bot ? 'bot' : 'aim'; bot = null; botT = 0;
    body.style.setProperty('--who', p.color);
    $('panel').classList.toggle('wait', !!p.bot);
    jokers(); chips(); waveSign();
    if (last) { Sound.wave(); say('Endspurt: ein Herz!', 1700); const n = turnNo; setTimeout(() => { if (mode === 'aim' && n === turnNo) say(p.name + ' ist dran', 1000); }, 1900); }
    else if (players.length > 1 && !keep) { say(big ? 'Riesentier für ' + (p.bot ? 'den Bot' : kindOfGame === 'bot' ? 'dich' : p.name) + '!' : p.bot ? 'Der Bot ist dran' : kindOfGame === 'bot' ? 'Du bist dran' : p.name + ' ist dran', 1100); Sound.turn(cur); }
    // erste Schritte: Zielen, und beim ersten Mal die Blase
    if (!p.bot) setTimeout(() => {
      const h = $('hint'), blob = gift && !store.get('blase'), want = mode === 'aim' && (!hinted || blob) && !$('say').classList.contains('show');
      if (want) h.textContent = hinted || turnNo > 3 && blob ? 'Triff die Blase, dann gehört dir der Inhalt' : 'Wische hin und her zum Zielen';
      h.classList.toggle('show', want);
    }, players.length > 1 ? 1300 : task ? 2000 : 300);
  }
  function release() {
    if (mode !== 'aim' && mode !== 'bot' && mode !== 'menu') return;
    const h = held; if (!h) return;
    held = null;
    before = tower.items.map(i => [i, i.x, i.y]);
    thrown = tower.add(h, h.x, h.y, h.a);
    if (h.glue) tower.glue = thrown;
    if (mode !== 'menu') { mode = 'fall'; $('panel').classList.add('wait'); $('hint').classList.remove('show'); Sound.voice(def(h.kind).id); }
    fallT = 0; acc = 0; slowed = false; turnFallen = tower.fallen.length;
    Sound.drop();
  }
  function settle() {
    // erst die Welle, dann wird abgerechnet
    if (mode === 'fall' && MAPS[mapId].waves && waveIn <= 0) {
      waveIn = swellEvery(); mode = 'wave'; fallT = 0; waveSign(); topNow = tower.height();
      tower.startWave(); Sound.wave(); say('Welle!', 1100, true); return;
    }
    const was = topNow;
    tower.freeze(); topNow = tower.height();
    const fell = tower.fallen.slice(turnFallen), p = players[cur];
    if (topNow > (photo ? photo.h : -1)) photo = { h: topNow, items: tower.items.map(i => ({ kind: i.kind, flip: i.flip, size: i.size, x: i.x, y: i.y, a: i.a })), tilt: tower.tilt };
    if (queue && !task.m) for (const f of fell) queue.push({ kind: f.kind, flip: f.flip });
    if (queue && !next && queue.length) { next = draw(); }
    const safe = p.ring; p.ring = false;
    if (fell.length) {
      if (!safe) p.hearts--;
      chips(); drawNext();
      const alive = players.filter(q => q.hearts > 0);
      if (!alive.length || (players.length > 1 && alive.length === 1)) return finish(alive[0] || null);
      if (task && ended()) return finish(null);
      if (!safe) Sound.lose();
      const who = fell.length === 1 ? def(fell[0].kind).name + ' geht baden!' : fell.length + ' Tiere gehen baden!';
      say(safe ? 'Rettungsring! Kein Herz weg' : who, 1500, true);
      mode = 'pause'; const t = tower; setTimeout(() => { if (mode === 'pause' && t === tower) { advance(); turn(); } }, 1500);
      return;
    }
    // Ansage am Turm: knapp überstanden oder dazugewonnene Höhe
    const moved = before ? before.reduce((s, [i, x, y]) => s + Math.hypot(i.x - x, i.y - y), 0) : 0;
    const topIt = tower.items.reduce((a, b) => !a || b.y < a.y ? b : a, null);
    if (topIt) floats.push({ x: clamp(topIt.x, -2.6, 2.6), y: -topNow - 0.35, t: 0, text: moved > 0.9 ? 'Puh!' : topNow - was > 0.15 ? '+' + metres(topNow - was) : 'Passt!' });
    if (gift && gift.got) grant(p);
    if (task && ended()) return finish(null);
    advance(); turn();
  }
  // Reise: geschafft oder Tiere aus?
  function ended() { return task.m ? topNow >= task.m || !next : !next; }
  function advance() { do cur = (cur + 1) % players.length; while (players[cur].hearts <= 0); }

  function finish(winner) {
    mode = 'over'; gift = null; body.classList.remove('play');
    const h = photo ? photo.h : 0, n = photo ? photo.items.length : 0, animals = n === 1 ? '1 Tier' : n + ' Tiere';
    const big = $('overBig'), title = $('overTitle'), text = $('overText'), again = $('btnAgain'), other = $('btnOther');
    again.textContent = 'Nochmal'; other.textContent = 'Andere Unterlage'; again.dataset.go = 'same'; big.textContent = '';
    if (task) {
      const p = players[0], ok = p.hearts > 0 && (task.m ? topNow >= task.m : !next);
      other.textContent = 'Alle Aufgaben';
      title.textContent = ok ? 'Geschafft!' : task.m && p.hearts > 0 ? 'Tiere sind aus' : 'Alles nass';
      if (ok) {
        big.innerHTML = stars(p.hearts); done[taskNo] = Math.max(done[taskNo] || 0, p.hearts); store.set('trip', JSON.stringify(done.map(x => x || 0)));
        text.textContent = p.hearts === 3 ? 'Kein einziges Herz verloren.' : 'Für drei Sterne darf nichts ins Wasser fallen.';
        if (taskNo < TASKS.length - 1) { again.textContent = 'Nächste Aufgabe'; again.dataset.go = 'next'; } else text.textContent = 'Das war die letzte Aufgabe. Reise geschafft!';
        Sound.win();
      } else { text.textContent = task.m ? `Du warst bei ${metres(h)}, gebraucht hättest du ${metres(task.m)}.` : 'Drei Herzen weg. Versuch es mit einem flachen Tier unten.'; Sound.lose(); }
    } else if (kindOfGame === 'solo') {
      const old = best[mapId], rec = h > old + 0.04;
      title.textContent = rec ? 'Neuer Rekord!' : 'Dein höchster Turm';
      big.textContent = metres(h);
      text.textContent = `${animals} auf ${{ arche: 'der Arche', floesse: 'zwei Flößen', nuss: 'der Nussschale', scholle: 'der Eisscholle', kutter: 'dem Kutter', wippe: 'der Wippe' }[mapId]}.` + (rec ? (old ? ' Vorher waren es ' + metres(old) + '.' : '') : ' Dein Rekord: ' + metres(old) + '.');
      if (rec) { best[mapId] = h; store.set(mapId === 'arche' ? 'best' : 'best.' + mapId, h.toFixed(2)); Sound.win(); } else Sound.lose();
    } else {
      title.textContent = winner.bot ? 'Der Bot gewinnt' : kindOfGame === 'bot' ? 'Du gewinnst!' : winner.name + ' gewinnt!';
      text.textContent = 'Höchster Turm: ' + metres(h) + ', ' + animals + '.';
      if (!winner.bot) { B.win(winner.i); Sound.win(); } else Sound.lose();
    }
    show('over'); shoot();
  }

  // ---- Geschenke und Joker ----------------------------------------------
  // Eine Blase schwebt neben der Turmspitze: Wer sie mit seinem Tier berührt und nichts verliert, bekommt den Inhalt.
  function giftTurn() {
    if (gift && (gift.got || --gift.left <= 0)) gift = null;
    if (gift || task || turnNo < 3 || rnd() > 0.5) return;
    const top = tower.items.reduce((a, b) => !a || b.y < a.y ? b : a, null), spans = MAPS[mapId].spans, lo = spans[0][0] + 0.2, hi = spans[spans.length - 1][1] - 0.2;
    for (let i = 0; i < 12; i++) {
      const x = (top ? top.x : 0) + (rnd() < 0.5 ? -1 : 1) * (0.75 + rnd() * 0.9), y = -Math.max(0.7, topNow - 0.5 + rnd() * 1.3);
      if (x < lo || x > hi || tower.items.some(t => tower.touches(t, x, y, 0.55))) continue;
      const p = players[cur], kinds = players.length > 1 ? ['glue', 'glue', 'ring', 'ring', 'pump', 'pump', 'pass'] : ['glue', 'glue', 'ring', 'ring', 'swap'];
      if (players.length < 5 && players.some(q => q.hearts > 0 && q.hearts < q.max)) kinds.push('heart', 'heart', 'heart');
      gift = { x, y, kind: pick(kinds), left: players.filter(q => q.hearts > 0).length + 2, got: false, born: clock, p: p.i };
      return;
    }
  }
  function grant(p) {
    const k = gift.kind, at = gift; gift = null; store.set('blase', '1');
    Sound.gift();
    if (k === 'heart') { p.hearts++; p.max = Math.max(p.max, p.hearts); chips(); } else { if (p.jokers.length > 2) p.jokers.shift(); p.jokers.push(k); p.fresh = k; }
    floats.push({ x: at.x, y: at.y - 0.4, t: 0, text: k === 'heart' ? '+1 Herz' : '+ ' + JOKER[k].label });
  }
  function use(k) {
    if (paused || (mode !== 'aim' && mode !== 'bot') || !held) return;
    const p = players[cur], i = p.jokers.indexOf(k); if (i < 0) return;
    p.jokers.splice(i, 1); Sound.tick();
    const nextUp = () => { let c = cur; do c = (c + 1) % players.length; while (players[c].hearts <= 0); return players[c]; };
    const forWhom = q => q.bot ? 'den Bot' : kindOfGame === 'bot' ? 'dich' : q.name;
    if (k === 'pass') { const h = held; held = null; p.ring = false; advance(); take(h); turn(true); say('Geschenk für ' + forWhom(players[cur]) + '!', 1300); return; }
    if (k === 'swap') { const h = held; if (next) { take(next); next = { kind: h.kind, flip: h.flip }; drawNext(); } }
    if (k === 'glue') { held.glue = true; say('Dieses Tier klebt fest', 1200); }
    if (k === 'ring') { p.ring = true; say('Sturz diesmal gratis', 1300); }
    if (k === 'pump') { const q = nextUp(); q.pumped = true; say('Riesentier für ' + forWhom(q) + ' bestellt', 1400); }
    jokers();
  }

  // ---- Anzeige ----------------------------------------------------------
  function show(id) {
    for (const s of all('.sheetwrap')) s.classList.toggle('show', s.id === id);
    measure();
  }
  function chips() {
    const box = $('chips');
    if (players.length === 1) {
      const p = players[0], total = task && !task.m ? task.animals.length : 0;
      const t = task ? (task.m ? `${num(topNow)} / ${num(task.m).replace(',0', '')} m` : `${tower.items.length} / ${total}`) : metres(photo ? photo.h : 0);
      box.innerHTML = `<div class="score"><b>${t}</b><span aria-label="${p.hearts} Herzen">${HEART.repeat(p.max)}</span></div>`;
      box.querySelectorAll('svg').forEach((s, k) => s.classList.toggle('gone', k >= p.hearts));
      return;
    }
    const many = players.length > 4;     // zwei Reihen zu dritt, mit Namen und Zahl statt Herzchen
    players.forEach((p, i) => {
      let c = box.children[i];
      if (!c || c.dataset.max !== String(p.max)) {
        const t = document.createElement('div'); t.className = 'chip'; t.dataset.max = p.max; t.style.setProperty('--c', p.color); if (p.i === 2 || p.i > 3 || many && p.i === 3) t.style.color = INK;
        t.innerHTML = many ? `<span>${p.name}</span>${HEART}<b></b>` : (p.bot ? ROBOT : '') + HEART.repeat(p.max);
        if (c) c.replaceWith(t); else box.append(t); c = t;
      }
      c.classList.toggle('now', i === cur && p.hearts > 0); c.classList.toggle('out', p.hearts <= 0);
      c.setAttribute('aria-label', `${p.name}: ${p.hearts} Herzen`);
      if (many) { c.querySelector('b').textContent = p.hearts; c.querySelector('svg').classList.toggle('gone', !p.hearts); }
      else c.querySelectorAll('svg:not(.bot)').forEach((s, k) => s.classList.toggle('gone', k >= p.hearts));
    });
  }
  function jokers() {
    const p = players[cur], box = $('jokers'); box.innerHTML = '';
    if (p.bot) return;
    for (const k of p.jokers) {
      const b = document.createElement('button'); b.innerHTML = svg(JOKER[k].d) + JOKER[k].label;
      if (k === p.fresh) { b.className = 'new'; p.fresh = null; }
      b.addEventListener('click', () => use(k)); box.append(b);
    }
  }
  function waveSign() {
    const w = $('wave'); w.hidden = !MAPS[mapId].waves; if (w.hidden) return;
    w.classList.toggle('now', waveIn <= 0 || mode === 'wave');
    w.querySelector('b').textContent = waveIn <= 0 || mode === 'wave' ? 'jetzt!' : 'in ' + waveIn;
  }
  let sayT = 0;
  function say(t, ms, top) { const s = $('say'); s.innerHTML = '<span></span>'; s.firstChild.textContent = t; s.classList.toggle('top', !!top); s.classList.add('show'); $('hint').classList.remove('show'); clearTimeout(sayT); sayT = setTimeout(() => s.classList.remove('show'), ms); }

  const spriteScale = () => Math.round(S * dpr);
  function drawNext() {
    if (!kindOfGame) return;
    $('next').style.opacity = next ? 1 : 0;
    if (!next) return;
    $('nextText').textContent = queue ? (queue.length ? 'noch ' + (queue.length + 1) : 'letztes') : 'danach';
    const c = $('nextView'); c.width = 62 * dpr; c.height = 50 * dpr;
    portrait(c.getContext('2d'), [{ kind: next.kind, flip: next.flip, size: 1, x: 0, y: 0, a: 0 }], c.width, c.height, 0.08);
  }
  // Tiere formatfüllend in ein kleines Bild
  function portrait(x, items, w, h, pad, map, tilt) {
    const D = map ? 2.75 : 0;
    let x0 = map ? -D : 1e9, x1 = map ? D : -1e9, y0 = map ? -1 : 1e9, y1 = map ? 1.2 : -1e9;
    for (const i of items) { const e = extent(i, i.a); x0 = Math.min(x0, i.x + e.x0); x1 = Math.max(x1, i.x + e.x1); y0 = Math.min(y0, i.y + e.y0 - 0.1); y1 = Math.max(y1, i.y + e.y1); }
    const k = Math.min(w / (x1 - x0), h / (y1 - y0)) * (1 - pad);
    x.save(); x.translate(w / 2 - (x0 + x1) / 2 * k, map ? h - y1 * k : h / 2 - (y0 + y1) / 2 * k); x.scale(k, k);
    if (map) Scene.base(x, map, tilt);
    for (const i of items) Paint.animal(x, i, i.x, i.y, i.a, spriteScale(), {});
    x.restore();
  }
  function backdrop(c, map, h) {
    const x = c.getContext('2d'), f = x.createLinearGradient(0, 0, 0, c.height);
    f.addColorStop(0, Scene.sky(h + 2, map)); f.addColorStop(1, Scene.sky(-2, map)); x.fillStyle = f; x.fillRect(0, 0, c.width, c.height);
    return x;
  }
  function shoot() {
    const c = $('photo'); c.width = c.clientWidth * 2.5; c.height = c.clientHeight * 2.5;
    const p = photo || { h: 0, items: [], tilt: 0 };
    portrait(backdrop(c, mapId, p.h), p.items.sort((a, b) => b.y - a.y), c.width, c.height, 0.1, mapId, p.tilt);
  }
  // Vorschaubild einer Unterlage, mit einem Tier darauf
  const MODEL = { arche: ['elefant', 0], floesse: ['krokodil', 0], nuss: ['schnecke', 0], scholle: ['pinguin', 0.4], kutter: ['dackel', 0], wippe: ['schwein', -1.5] };
  function thumb(c, map) {
    c.width = Math.max(60, c.clientWidth) * 2; c.height = Math.max(44, c.clientHeight) * 2;
    const x = backdrop(c, map, 1), k = Math.min(c.width / 5.9, c.height / 4), [who, px] = MODEL[map], p = { kind: KIND[who], flip: map === 'wippe', size: 1 };
    const tilt = map === 'wippe' ? -0.13 : map === 'kutter' ? 0.08 : 0;
    x.save(); x.translate(c.width / 2, c.height * 0.62); x.scale(k, k);
    Scene.base(x, map, tilt);
    x.save(); x.rotate(tilt); Paint.animal(x, p, px, -extent(p, 0).y1 - (map === 'scholle' ? 0.03 : 0), 0, spriteScale(), {}); x.restore();
    x.translate(0, -0.65); const v = { W: c.width, s: k, t: 1, map }; Scene.seaMid(x, v); Scene.seaFront(x, v);
    x.restore();
  }

  function toMenu() {
    body.classList.remove('play'); mode = 'menu'; kindOfGame = null; task = null; mapId = 'arche'; reset(); fallT = -0.3; cam = { up: 0, z: 1 };
    $('party').hidden = B.players === 1;
    const top = Math.max(...Object.values(best)), st = done.reduce((s, x) => s + (x || 0), 0);
    if (top) $('menuBest').textContent = metres(top);
    if (st) $('menuTrip').textContent = `${st} von ${TASKS.length * 3} Sternen`;
    show('menu');
  }
  // Auswahl der Unterlage
  function toMaps(kind) {
    if (mode !== 'menu') toMenu();
    wanted = kind; const box = $('mapGrid'), last = store.get('map'); box.innerHTML = '';
    $('mapsText').textContent = kind === 'solo' ? 'Drei Herzen, der höchste Turm zählt.' : kind === 'bot' ? 'Je zwei Herzen. Fällt in deinem Zug ein Tier, ist eins weg.' : 'Reihum ein Tier. Fällt in deinem Zug eins ins Wasser, ist ein Herz weg.' + (+kind > 4 ? ' Nach zwei Runden haben alle nur noch eins.' : '');
    show('maps');
    for (const id in MAPS) {
      const b = document.createElement('button'), c = document.createElement('canvas'), t = document.createElement('span');
      t.textContent = MAPS[id].name; b.append(c, t); b.classList.toggle('last', id === last); b.setAttribute('aria-label', MAPS[id].name + ': ' + MAPS[id].text);
      if (kind === 'solo' && best[id]) { const s = document.createElement('small'); s.textContent = ' ' + metres(best[id]); t.append(s); }
      b.addEventListener('click', () => go(id)); box.append(b); thumb(c, id);
    }
    measure();
  }
  function go(id) { Sound.on(); store.set('map', id); start(wanted, id); if (!hinted) say(MAPS[id].text, 1700); }
  // Auswahl der Aufgaben: die nächste offene und eine dahinter sind frei
  function toTrip() {
    if (mode !== 'menu') toMenu();
    const box = $('tripGrid'), n = done.filter(x => x > 0).length, st = done.reduce((s, x) => s + (x || 0), 0); box.innerHTML = '';
    $('tripText').textContent = n ? `${n} von ${TASKS.length} geschafft, ${st} Sterne.` : 'Drei Herzen je Aufgabe. Was übrig bleibt, wird zu Sternen.';
    show('trip');
    let row = null, map = null, open = 0;
    TASKS.forEach((t, i) => {
      if (t.map !== map) { map = t.map; row = document.createElement('div'); const c = document.createElement('canvas'); c.setAttribute('aria-label', MAPS[map].name); row.append(c); box.append(row); thumb(c, map); }
      const b = document.createElement('button'), got = done[i] || 0; if (!got) open++;
      b.disabled = !got && open > 2; b.classList.toggle('open', !got && open <= 2);
      b.innerHTML = `<b>${i + 1}</b>` + (got ? stars(got) : ''); b.setAttribute('aria-label', `Aufgabe ${i + 1}, ${MAPS[t.map].name}, ${got} Sterne`);
      b.addEventListener('click', () => { Sound.on(); taskNo = i; start('trip'); }); row.append(b);
    });
    measure();
  }

  // ---- Zusammenstöße, Platscher -----------------------------------------
  function puff(x, y, n, col) { if (puffs.length < 60) for (let i = 0; i < n; i++) puffs.push({ x, y, vx: (rnd() - 0.5) * 2.4, vy: -rnd() * 0.9, r: 0.05 + rnd() * 0.09, t: 0, col: col || 'rgba(255,250,240,' }); }
  function hit(f, a, b, ct) {
    let m = 99; for (const x of [a, b]) if (x.isDynamic() && x.getUserData()) m = Math.min(m, x.getMass());
    const v = f / m;                     // Geschwindigkeitsänderung des leichteren Tiers
    if (v < 0.5) return;
    if (mode !== 'menu') Sound.knock(v, m);
    if (v > 1.6) { const w = ct.getWorldManifold(null); if (w && w.points[0]) puff(w.points[0].x, w.points[0].y, 4); }
    if (v > 2.6 && !calm) shake = Math.max(shake, Math.min(0.06, v * 0.009 * Math.sqrt(m)));
  }
  function splash(it) {
    const size = FORMS[it.kind].area * it.size;
    for (let i = 0; i < 12 + size * 6; i++) drops.push({ x: it.x + (rnd() - 0.5) * 1.2, y: WATER, vx: (rnd() - 0.5) * 4, vy: -2.5 - rnd() * 4.5, r: 0.04 + rnd() * 0.09 });
    if (mode !== 'menu') { Sound.splash(size); Sound.voice(def(it.kind).id, true); if (navigator.vibrate) try { navigator.vibrate(70); } catch (e) { /* egal */ } }
    // schwimmt dorthin, wo noch am meisten Platz ist
    const edge = Math.min(W / S / 2 - 0.5, 6);
    if (swimmers.length > 13) swimmers.shift();
    let tx = 0, room = -1;
    for (let i = 0; i < 8; i++) {
      const x = (rnd() * 2 - 1) * edge, d = Math.min(9, ...swimmers.map(s => Math.abs(s.tx - x))) - Math.abs(x - it.x) * 0.15;
      if (d > room || !i) { room = d; tx = x; }
    }
    swimmers.push({ kind: it.kind, flip: it.flip, size: it.size, x: it.x, tx, born: clock, p: rnd() * 6, tilt: (rnd() - 0.5) * 0.5 });
  }

  // ---- Bot --------------------------------------------------------------
  function runBot(dt, tries, sloppy) {
    if (!held) return;
    botT += dt;
    if (!bot) { if (botT < 0.35) return; bot = new Bot(tower, held, rnd, tries, gift); bot.done = false; }
    if (!bot.done) {
      bot.done = bot.think(6);
      if (bot.done) {
        bot.x = bot.best.x + gauss() * sloppy; bot.a = bot.best.a + gauss() * sloppy * 0.35; botT = 0;
        if (mode === 'bot') { const has = k => players[cur].jokers.includes(k), bad = bot.best.s > 900, due = MAPS[mapId].waves && waveIn <= 0;
          if ((bad || due) && has('ring')) use('ring');
          else if ((bad || due && rnd() < 0.6) && has('pass')) return use('pass');
          if (has('pump') && rnd() < 0.5) use('pump');
          if (has('glue') && (bad || due || rnd() < 0.3)) use('glue');
        }
      }
    }
    const x = bot.done ? bot.x : bot.best ? bot.best.x : 0, a = bot.done ? bot.a : bot.best ? bot.best.a : 0;
    held.x += (x - held.x) * (1 - Math.exp(-dt * 6)); held.ta = a;
    if (bot.done && botT > 0.75) { held.x = x; held.a = a; place(); release(); bot = null; botT = 0; }
  }

  // ---- Zeitschritt ------------------------------------------------------
  function place() { if (held) held.y = hangY(topNow, held, held.a); }
  function limit() {
    if (!held) return;
    const e = extent(held, held.a), half = Math.min(W / S / 2 - 0.1, 5);
    held.x = clamp(held.x, Math.min(-half - e.x0, 0), Math.max(half - e.x1, 0));
  }
  function simulate(dt) {
    const t0 = tower.fallen.length;
    acc = Math.min(acc + dt * (slow > 0 ? 0.3 : 1), 0.1);
    if (slow > 0) slow -= dt;
    while (acc >= STEP) {
      tower.step(); acc -= STEP; fallT += STEP;
      if (gift && !gift.got && thrown && thrown.body && tower.touches(thrown, gift.x, gift.y, GIFT)) { gift.got = true; gift.at = clock; Sound.tick(); }
    }
    for (let i = t0; i < tower.fallen.length; i++) splash(tower.fallen[i]);
    if (!slowed && !calm && tower.falling()) { slowed = true; slow = 0.55; }
    return tower.settled(fallT);
  }
  function update(dt) {
    clock += dt;
    if (held) {
      if (spin.dir && mode === 'aim') { spin.t += dt; if (spin.t > 0.24) held.ta += spin.dir * 2.4 * dt; }
      held.a += (held.ta - held.a) * (1 - Math.exp(-dt * 16));
      limit();
      held.y += (hangY(topNow, held, held.a) - held.y) * (1 - Math.exp(-dt * 11));
    }
    if (mode === 'bot') runBot(dt, 12, 0.15);
    else if (mode === 'fall' || mode === 'wave') {
      if (simulate(dt)) settle(); else if (!tower.falling() && mode === 'wave') topNow = tower.height();
    } else if (mode === 'menu') {
      if (!held && fallT < 0) { fallT += dt; if (fallT >= 0) { if (tower.fallen.length || topNow > 6.5) reset(); take(next); next = draw(); botT = 0; } }
      else if (held) runBot(dt, 8, 0.1);
      else if (simulate(dt)) { tower.freeze(); topNow = tower.height(); fallT = tower.fallen.length ? -2 : -0.5; }
    } else if (mode === 'over' || mode === 'pause') { if (tower.fallen.length) simulate(dt); }
    for (const d of drops) { d.vy += 11 * dt; d.x += d.vx * dt; d.y += d.vy * dt; }
    drops = drops.filter(d => d.y < WATER + 0.3);
    for (const p of puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.exp(-dt * 4); p.r += dt * 0.14; }
    puffs = puffs.filter(p => p.t < 0.45);
    for (const f of floats) f.t += dt;
    floats = floats.filter(f => f.t < 1.5);
    for (const s of swimmers) s.x += (s.tx - s.x) * dt * 0.6;
    shake *= Math.exp(-dt * 9);
    moveCamera(dt);
  }

  // ---- Zeichnen ---------------------------------------------------------
  const font = (v, px, t, x, y) => { g.save(); g.translate(x, y); g.scale(1 / v.s, 1 / v.s); g.font = px + 'px "Lilita One", sans-serif'; g.fillText(t, 0, 0); g.restore(); };
  function tag(v, px, t, x, y, bg, fg) {
    g.font = px + 'px "Lilita One", sans-serif'; const w = (g.measureText(t).width + px * 1.1) / v.s, h = px * 1.6 / v.s;
    g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h * 0.4); g.fill();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; font(v, px, t, x, y + 0.5 / v.s);
  }
  function render() {
    const v = view(), sc = spriteScale(), blend = acc / STEP;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    Scene.back(g, v);
    g.save(); g.translate(W / 2 + Math.sin(clock * 71) * shake * v.s, v.y0 + Math.cos(clock * 83) * shake * v.s); g.scale(v.s, v.s);
    const low = v.y0 < H + 3 * v.s, ground = () => { Scene.seaBack(g, v); Scene.base(g, mapId, tower.tilt); };

    // Zielstreifen unter dem hängenden Tier, die Unterlage verdeckt ihn
    const topY = -v.y0 / v.s;
    if (held && mode !== 'menu') {
      const e = extent(held, held.a);
      g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(held.x + e.x0, held.y + e.y1, e.x1 - e.x0, 60);
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.035; g.setLineDash([0.14, 0.14]);
      g.beginPath(); g.moveTo(held.x, held.y + e.y1 + 0.1); g.lineTo(held.x, held.y + 60); g.stroke(); g.setLineDash([]);
    }
    if (low) { ground(); Scene.seaMid(g, v); }
    marks(v);
    if (gift) blob(v);

    const live = tower.items.map(i => ({ i, x: i.px + (i.x - i.px) * blend, y: i.py + (i.y - i.py) * blend, a: i.pa + (i.a - i.pa) * blend })).sort((a, b) => b.y - a.y);
    const moving = mode === 'fall' || mode === 'wave' || mode === 'menu' && !held;
    const look = held ? [held.x, held.y] : moving && thrown && thrown.body ? [thrown.x, thrown.y] : null;
    for (const o of live) {
      const vl = o.i.body.getLinearVelocity(), w = Math.abs(o.i.body.getAngularVelocity()), m = moving ? clamp((Math.hypot(vl.x, vl.y) - 0.25) * 0.7 + w * 0.7, 0, 1) : 0;
      o.i.mood = (o.i.mood || 0) + (m - (o.i.mood || 0)) * 0.2;
      Paint.animal(g, o.i, o.x, o.y, o.a, sc, { mood: o.i.mood, look: o.i.mood > 0.4 ? null : look, blink: blinks(o.i.kind * 3.7 + o.i.body.getMass() * 9) });
    }
    for (const p of puffs) { g.fillStyle = p.col + (0.75 * (1 - p.t / 0.45)) + ')'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    if (held) {
      const e = extent(held, held.a), d = def(held.kind);
      g.strokeStyle = '#8a5a30'; g.lineWidth = 0.07; g.beginPath(); g.moveTo(held.x, topY - 1); g.lineTo(held.x, held.y + e.y0 * 0.55); g.stroke();
      Paint.animal(g, held, held.x, held.y, held.a, sc, { look: [held.x, held.y + 9], blink: blinks(held.kind) });
      const t = [d.tag, held.glue && 'mit Kleber', players[cur] && players[cur].ring && 'mit Ring'].filter(Boolean).join(' · ');
      if (t && mode !== 'menu') tag(v, 15, t, held.x, held.y + e.y1 + 0.3, INK, '#fff');
    }
    for (const f of floats) {
      const k = Math.min(1, f.t * 6); g.globalAlpha = clamp((1.5 - f.t) * 3, 0, 1);
      tag(v, 20 * (1.25 - 0.25 * k), f.text, f.x, f.y - f.t * 0.35, '#fffaf0', INK); g.globalAlpha = 1;
    }
    if (low) {
      for (const s of swimmers) {
        const t = clock - s.born - 0.45; if (t < 0) continue;
        const e = extent(s, 0), hgt = e.y1 - e.y0, k = Math.min(1, t * 2.2), rise = k * k * (3 - 2 * k);
        const y = WATER + 0.62 + hgt * 0.5 - rise * hgt * 0.62 + Math.sin(clock * 1.9 + s.p) * 0.07 - v.swell * 0.3;
        Paint.animal(g, s, s.x, y, s.tilt * 0.6 + Math.sin(clock * 1.4 + s.p) * 0.1, sc, { look: [0, -topNow], blink: blinks(s.p * 5) });
      }
      Scene.seaFront(g, v);
      g.fillStyle = '#e8fbf8'; for (const d of drops) { g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }
    }
    g.restore();
  }
  const blinks = p => (clock * 0.31 + p) % 1 < 0.035;

  // Geschenkblase
  function blob(v) {
    const t = clock - gift.born, k = gift.got ? 1 + (clock - gift.at) * 5 : Math.min(1, t * 3), y = gift.y + Math.sin(clock * 2) * 0.05;
    if (k > 2.4) return;
    g.save(); g.translate(gift.x, y); g.scale(k, k); g.globalAlpha = gift.got ? Math.max(0, 2.4 - k) / 1.4 : 1;
    g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); g.arc(0, 0, GIFT, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 0.05; g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-0.17, -0.24, 0.1, 0.055, -0.7, 0, 7); g.fill();
    g.scale(0.021, 0.021); g.translate(-12, -11.5);
    if (gift.kind === 'heart') { g.fillStyle = '#e0302d'; g.fill(GIFTPATH.heart); } else { g.strokeStyle = INK; g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; g.stroke(GIFTPATH[gift.kind]); }
    g.restore(); g.globalAlpha = 1;
  }
  // Höhenlinie am Rand, dazu Bestmarke oder Ziel
  function marks(v) {
    if (mode === 'menu' || mode === 'over') return;
    const right = W / v.s / 2, goal = goalLine();
    g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.95)';
    const a = Math.max(1, Math.floor((v.y0 - H) / v.s)), b = Math.ceil(v.y0 / v.s);
    for (let m = a; m < b; m++) { g.globalAlpha = 0.75; g.fillRect(right - (m % 5 ? 0.14 : 0.3), -m - 0.02, 0.3, 0.04); if (!(m % 5)) font(v, 15, m + ' m', right - 0.38, -m); g.globalAlpha = 1; }
    if (goal > 0.5) {
      g.strokeStyle = '#ffd34d'; g.lineWidth = 0.06; g.setLineDash([0.22, 0.16]); g.beginPath(); g.moveTo(-right, -goal); g.lineTo(right, -goal); g.stroke(); g.setLineDash([]);
      tag(v, 15, task ? 'Ziel ' + metres(goal) : 'Rekord', right - 0.85, -goal, '#ffd34d', INK);
    }
    if (topNow > 0.2 && Math.abs(topNow - goal) > 0.5) tag(v, 15, metres(topNow), right - 0.72, -topNow, '#fffaf0', INK);
  }

  // ---- Bedienung --------------------------------------------------------
  let drag = null;
  cv.addEventListener('pointerdown', e => { Sound.on(); if (mode !== 'aim' || paused || drag) return; drag = { id: e.pointerId, x: e.clientX, from: held.x, held }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } });
  cv.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || held !== drag.held || !held) return;
    held.x = drag.from + (e.clientX - drag.x) / S * 1.15;
    const want = held.x; limit(); if (held.x !== want) { drag.from = held.x; drag.x = e.clientX; }
    if (!hinted && Math.abs(e.clientX - drag.x) > 12) { hinted = true; $('hint').classList.remove('show'); }
  });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { if (drag && e.pointerId === drag.id) drag = null; });

  function twist(d) { if (mode !== 'aim' || paused || !held) return; held.ta += d * Math.PI / 12; spin.dir = d; spin.t = 0; Sound.tick(); }
  const stop = () => { spin.dir = 0; };
  for (const [id, d] of [['btnL', -1], ['btnR', 1]]) {
    const b = $(id);
    b.addEventListener('pointerdown', e => { Sound.on(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } twist(d); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, stop);
    b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); twist(d); stop(); } });
  }
  $('btnDrop').addEventListener('click', () => { Sound.on(); if (mode === 'aim' && !paused) { held.a = held.ta; limit(); place(); release(); } });
  const keys = {};
  addEventListener('keydown', e => {
    if (e.repeat && !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    if (e.key === 'Escape' && body.classList.contains('play')) return hold(!paused);
    if (mode !== 'aim' || paused) return;
    if (e.key === ' ') { e.preventDefault(); $('btnDrop').click(); }
    else if (e.key === 'q' || e.key === 'ArrowUp') twist(-1); else if (e.key === 'e' || e.key === 'ArrowDown') twist(1);
    else if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 1; else if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 1;
  });
  addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 0; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 0; if (['q', 'e', 'ArrowUp', 'ArrowDown'].includes(e.key)) stop(); });

  function hold(on) { paused = on; drag = null; stop(); show(on ? 'pause' : null); }
  for (const b of all('[data-mode]')) b.addEventListener('click', () => { Sound.on(); b.dataset.mode === 'trip' ? toTrip() : toMaps(b.dataset.mode); });
  for (const b of all('[data-home]')) b.addEventListener('click', () => B.home());
  $('btnAny').addEventListener('click', () => { const last = store.get('map'); go(pick(Object.keys(MAPS).filter(k => k !== last))); });
  for (const id of ['btnMenu', 'btnMenu2', 'btnModes']) $(id).addEventListener('click', () => { if (id !== 'btnMenu2') B.players = null; toMenu(); });
  $('btnPause').addEventListener('click', () => hold(true));
  $('btnGo').addEventListener('click', () => hold(false));
  $('btnRestart').addEventListener('click', () => { Sound.on(); round--; start(kindOfGame, mapId); });
  $('btnAgain').addEventListener('click', e => { Sound.on(); if (e.target.dataset.go === 'next') taskNo++; start(kindOfGame, mapId); });
  $('btnOther').addEventListener('click', () => task ? toTrip() : toMaps(kindOfGame));
  $('btnSound').addEventListener('click', () => { Sound.on(); Sound.toggle(); body.classList.toggle('mute', Sound.mute); });
  body.classList.toggle('mute', Sound.mute);
  let outside = false;
  B.onPause(p => { outside = !!p; Sound.hush(outside); });
  document.addEventListener('visibilitychange', () => Sound.hush(document.hidden || outside));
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
  players = []; cur = 0; W = innerWidth; H = innerHeight; toMenu(); resize();
  if (B.players > 1) toMaps(String(B.players));
  document.fonts.ready.then(() => { measure(); if ($('maps').classList.contains('show')) toMaps(wanted); });
  requestAnimationFrame(frame);

  // für die Tests
  window.AnimalStack = { get s() { return { mode, kindOfGame, mapId, players, cur, held, tower, topNow, photo, best, swimmers, cam, next, gift, waveIn, task, taskNo, done }; }, start, release, use, set gift(x) { gift = x; }, set taskNo(i) { taskNo = i; } };
})();
