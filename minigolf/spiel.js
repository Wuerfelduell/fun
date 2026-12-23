/* Ablauf: Menü, Runde, Schläge, Punktekarte. Physik in physik.js, Bilder in zeichnen.js. */
(() => {
  'use strict';
  const G = window.Golf, M = window.Mal, T = window.Ton, $ = id => document.getElementById(id);
  const B = window.Bande || { players: null, colors: ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a', '#ff7ac8', '#7deaf0'], names: ['Rot', 'Blau', 'Gelb', 'Grün', 'Pink', 'Türkis'], home() { location.href = '../spiele/'; }, win() {}, onPause() {} };
  const MAX = 6, PULL = 150, DEAD = 14, BOT_WAIT = Math.round(2.2 / G.DT);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('minigolf.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('minigolf.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher */ } } };
  const cv = $('view'), c = cv.getContext('2d'), on = col => ['#ffc400', '#ff7ac8', '#7deaf0'].includes(col) ? '#2b1145' : '#fff';
  const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 13l5 5L19 7"/></svg>', clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const buzz = ms => { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* egal */ } };

  let mode = 'menu', paused = false, now = 0;
  let players = [], cur = 0, course = [], nr = 0, practice = false, seat = B.players > 1 ? String(B.players) : B.players === 1 ? '1' : '2', length = 6;
  let L = BAHNEN[0], world = null, layers = null, view = { w: 1, h: 1, s: 1, ox: 0, oy: 0 }, laneDef = BAHNEN[0];
  let aim = null, plan = null, swing = null, hold = 0, taught = store.get('taught', 0);
  let face = { open: 0, chew: 0, look: [0, 1], mood: 'gier', moodT: 0 }, wob = {}, bits = [], eaten = [], rots = {}, best = store.get('best', {});
  let spiced = store.get('gewürze', true), level = store.get('bot', 1), fast = false, rolled = 0, slowed = 0, trails = {};
  const HAND = [[0.085, 0.13], [0.045, 0.065], [0.014, 0.022]], SPICES = ['chili', 'honig', 'pfeffer'];
  /** Sterne einer Bahn: unter Soll drei, Soll zwei, geschafft einer. */
  const stars = def => { const s = best[def.id]; return !s ? 0 : s < def.par ? 3 : s === def.par ? 2 : 1; }, allStars = () => BAHNEN.reduce((a, d) => a + stars(d), 0), STAR = '<svg class="star" viewBox="0 0 24 24"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.300 6.700L12 17.500l-6 3.300 1.300-6.700-5-4.600 6.800-.8z"/></svg>';

  /* ---------- Bild ---------- */
  function resize() {
    const dpr = Math.min(2.5, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const top = Math.max($('btnPause').getBoundingClientRect().bottom, $('chips').getBoundingClientRect().bottom) + 6, bottom = $('panel').getBoundingClientRect().top - 6;
    const s = Math.min(W / 356, (bottom - top) / 572);
    view = { w: cv.width, h: cv.height, s: s * dpr, ox: (W - 360 * s) / 2 * dpr, oy: ((top + bottom) / 2 - 312 * s) * dpr, dpr };
    layers = mode === 'menu' ? null : M.bake(L, view);
  }

  function loadLane(def) {
    laneDef = def; L = G.build(def); world = new G.World(L, 0); rots = {}; bits = []; eaten = []; wob = {}; trails = {}; fast = false; aim = plan = swing = null;
    face = { open: 0, chew: 0, look: [0, 1], mood: 'gier', moodT: 0 }; resize();
    document.querySelector('meta[name=theme-color]').content = def.cloth[1];
  }

  /* ---------- Runde ---------- */
  function start(ids, isPractice, run) {
    practice = !!isPractice; length = ids.length; if (run) { seat = run.seat; spiced = run.spiced; level = run.level; }
    const bot = seat === 'bot', n = practice ? 1 : bot ? 2 : Number(seat);
    players = Array.from({ length: n }, (_, i) => ({ i, bot: bot && !practice && i === 1, color: B.colors[i], name: n === 1 ? 'Du' : bot ? (i ? 'Bot' : 'Du') : B.names[i], scores: [], strokes: 0, done: false, ball: null }));
    document.body.classList.toggle('many', n > 4); // ab fünf stehen die Leute oben in zwei Reihen
    course = ids; nr = 0; if (run) { nr = run.nr; players.forEach((p, i) => { p.scores = run.scores[i]; }); } show(null); document.body.classList.add('play'); lane();
  }
  function pick(n) { // zufällige Auswahl in fester Reihenfolge, Bahnen der letzten Runde kommen seltener dran
    const old = store.get('zuletzt', []), rank = BAHNEN.map((d, i) => [Math.random() + (old.includes(d.id) ? 0.7 : 0), i]).sort((a, b) => a[0] - b[0]);
    const out = rank.slice(0, n).map(q => q[1]).sort((a, b) => a - b); store.set('zuletzt', out.map(i => BAHNEN[i].id)); return out;
  }
  /** Angefangene Runde, falls sie zu den heutigen Bahnen passt. */
  function savedRun() {
    const r = store.get('lauf', null); if (!r || !Array.isArray(r.course) || !Array.isArray(r.scores)) return null;
    const ids = r.course.map(id => BAHNEN.findIndex(d => d.id === id)), n = r.seat === 'bot' ? 2 : Number(r.seat);
    return ids.includes(-1) || r.nr < 1 || r.nr >= ids.length || r.scores.length !== n || r.scores.some(s => s.length !== r.nr) ? null : { ...r, ids };
  }
  const saveRun = at => store.set('lauf', { seat, spiced, level, course: course.map(i => BAHNEN[i].id), nr: at, scores: players.map(p => p.scores) });
  function lane() {
    mode = 'intro'; loadLane(BAHNEN[course[nr]]);
    for (const p of players) { p.strokes = 0; p.done = false; p.ball = null; }
    if (players.length > 1 && spiced) { const kinds = SPICES.slice().sort(() => Math.random() - 0.5); world.items = laneDef.spice.map(([x, y], i) => ({ x, y, type: kinds[i] })); }
    cur = (nr + players.length - 1) % players.length; // nextTurn zählt weiter: jede Bahn beginnt jemand anderes
    const el = $('intro'); el.style.setProperty('--rim', laneDef.mouth);
    el.children[0].textContent = practice ? 'Übungsbahn' : `${nr + 1}. Gang`; el.children[1].textContent = laneDef.name; el.children[2].textContent = laneDef.hint;
    el.classList.add('show'); hold = 2.8; hud(); nextTurn(true);
  }
  function hideIntro() { $('intro').classList.remove('show'); if (mode === 'intro') mode = players[cur].done ? 'roll' : 'aim'; }

  function nextTurn(first) {
    if (players.every(p => p.done)) return finishLane();
    do cur = (cur + 1) % players.length; while (players[cur].done);
    const p = players[cur];
    if (!p.ball) { const [x, y] = world.free(...L.tee); p.ball = world.add(p.i, x, y); rots[p.i] = [1, 0, 0, 0, 1, 0, 0, 0, 1]; }
    if (!first) { mode = 'aim'; if (players.length > 1) T.dran(p.i); }
    plan = null; aim = null; hud();
  }
  function shoot(angle, power) {
    const p = players[cur]; p.strokes++; rolled = slowed = 0; fast = false; world.shoot(p.ball, angle, power); mode = 'roll'; hold = 0; aim = null; plan = null; hud();
    if (!p.bot && taught < 2) store.set('taught', ++taught);
  }
  /** Der Ball ist im Mund. Auch fremde Schläge zählen: wer hineingeschubst wird, ist fertig. */
  function eatenBy(p) {
    if (p.done) return;
    const gift = p.i !== cur || mode === 'aim'; p.done = true; const s = Math.max(1, p.strokes), d = s - laneDef.par; p.scores[nr] = s;
    say(gift ? `Geschenk für ${p.name === 'Du' ? 'dich' : p.name}!` : s === 1 ? 'Mit einem Haps!' : d < 0 ? 'Köstlich!' : d === 0 ? 'Lecker!' : d === 1 ? 'Geht so.' : 'Zäh!', 1500);
    if (s === 1) { T.ass(); confetti(p.color); }
    buzz(s === 1 ? [20, 40, 60] : 25); hold = players.length > 4 ? 1.1 : 1.7; hud();
    if (mode === 'aim' && p.i === cur) { mode = 'roll'; aim = plan = null; }
  }
  function settle() {
    const p = players[cur];
    if (!p.done && p.strokes >= MAX) {
      p.done = true; p.scores[nr] = MAX + 1; p.ball.state = 'weg'; puff(p.ball.x, p.ball.y, p.color, 14); say('Der Mund bleibt hungrig', 1500); T.schade(); mood('sauer', 2); hold = 1.5; hud(); return;
    }
    nextTurn();
  }
  const sum = p => p.scores.reduce((a, b) => a + b, 0), parSum = () => course.slice(0, nr + 1).reduce((a, i) => a + BAHNEN[i].par, 0);

  function finishLane() {
    mode = 'card'; fast = false; const last = nr === course.length - 1, solo = players.length === 1; $('say').classList.remove('show');
    if (!practice) last ? store.set('lauf', null) : saveRun(nr + 1);
    const had = stars(laneDef), gold = allStars();
    if (solo) { const s = players[0].scores[nr]; if (s <= MAX && !(best[laneDef.id] <= s)) { best[laneDef.id] = s; store.set('best', best); } }
    let title, text = '';
    const diff = solo ? sum(players[0]) - parSum() : 0, words = d => d === 0 ? 'genau Soll' : d < 0 ? `${-d} unter Soll` : `${d} über Soll`;
    if (practice) { const s = players[0].scores[0]; title = s > MAX ? 'Nicht geschafft' : s === 1 ? 'Ein Schlag!' : `${s} Schläge`; text = best[laneDef.id] ? `Soll ${laneDef.par}. Dein Rekord: ${best[laneDef.id]}` : `Soll ${laneDef.par}`; }
    else if (!last) { title = laneDef.name; text = solo ? `Bisher ${words(diff)}` : ''; }
    else if (solo) {
      const key = 'runde' + length, old = best[key]; title = `${sum(players[0])} Schläge`; text = words(diff);
      if (old === undefined || diff < old) { best[key] = diff; store.set('best', best); text += old === undefined ? '' : '. Neuer Rekord!'; } else text += `. Dein Rekord: ${words(old)}`;
      if (diff <= 0) { B.win(0); T.sieg(); confetti(players[0].color); }
    } else {
      const low = Math.min(...players.map(sum)), win = players.filter(p => sum(p) === low);
      title = win.length > 1 ? 'Gleichstand!' : win[0].name === 'Du' ? 'Du gewinnst!' : `${win[0].name} gewinnt!`;
      text = win.length > 1 ? win.map(p => p.name).join(' und ') + ` mit ${low} Schlägen` : `Mit ${low} Schlägen`;
      win.forEach(p => { if (!p.bot) B.win(p.i); confetti(p.color); }); win.every(p => p.bot) ? T.schade() : T.sieg();
    }
    $('cardTitle').textContent = title; $('cardText').textContent = text; table();
    $('btnNext').textContent = practice ? 'Nochmal' : last ? 'Neue Runde' : 'Nächster Gang'; $('cardMore').hidden = !last;
    $('btnModes').textContent = practice ? 'Andere Bahn' : 'Anders spielen';
    const won = $('stars'); won.hidden = !solo || (last && !practice); won.innerHTML = [0, 1, 2].map(i => STAR.replace('star', 'star' + (i < stars(laneDef) ? i >= had ? ' on new' : ' on' : ''))).join('');
    if (gold < BAHNEN.length * 3 && allStars() === BAHNEN.length * 3) { $('cardText').textContent = 'Alle Sterne! Ab jetzt spielst du mit dem goldenen Löffel.'; confetti('#ffc400'); T.sieg(); }
    show('card');
  }
  function table() {
    const from = length > 12 ? (nr < 9 ? 0 : 9) : 0, part = length > 12 ? course.slice(from, from + 9) : course;
    const el = $('table'); el.hidden = practice; el.textContent = ''; if (practice) return;
    const row = (cls, cells) => { const r = document.createElement('div'); r.className = 'line ' + cls; r.style.setProperty('--n', part.length); for (const [k, t] of cells) { const s = document.createElement('span'); s.className = k; s.textContent = t; r.append(s); } el.append(r); return r; };
    row('h', [['p', ''], ...part.map((_, i) => ['', from + i + 1]), ['s', 'Summe']]);
    for (const p of [...players].sort((a, b) => sum(a) - sum(b))) {
      const r = row('', [['p', p.name.slice(0, 2)], ...part.map((id, i) => { const s = p.scores[from + i], d = s - BAHNEN[id].par; return [s === undefined ? '' : s === 1 ? 'a' : d < 0 ? 'g' : d > 1 ? 'b' : '', s ?? '']; }), ['s', sum(p)]]);
      r.style.setProperty('--c', p.color); r.style.setProperty('--o', on(p.color));
    }
    row('h', [['p', ''], ...part.map(id => ['', BAHNEN[id].par]), ['s', 'Soll']]);
  }

  /* ---------- Anzeige ---------- */
  function show(id) { for (const s of ['menu', 'lanes', 'card', 'pause']) $(s).classList.toggle('show', s === id); }
  let sayT = 0;
  function say(t, ms) { const e = $('say'); e.textContent = ''; const s = document.createElement('span'); s.textContent = t; e.append(s); e.classList.add('show'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('show'), ms); }
  function hud() {
    const p = players[cur]; if (!p) return;
    const box = $('chips'); box.innerHTML = '';
    players.forEach(q => { const d = document.createElement('div'); d.className = 'chip' + (q.i === cur && !q.done ? ' now' : q.done ? ' done' : ''); d.style.cssText = `--c:${q.color};--o:${on(q.color)}`; d.setAttribute('aria-label', `${q.name}: ${sum(q) + (q.done ? 0 : q.strokes)} Schläge`); d.innerHTML = (players.length > 4 ? `<i>${q.name}</i>` : '') + (q.done && players.length < 5 ? CHECK : '') + (sum(q) + (q.done ? 0 : q.strokes)); box.append(d); });
    const st = document.documentElement.style; st.setProperty('--who', p.color); st.setProperty('--on', on(p.color));
    $('who').textContent = players.length === 1 ? `${Math.min(MAX, p.strokes + (mode === 'roll' ? 0 : 1))}. Schlag` : p.name === 'Du' ? 'Du bist dran' : p.name === 'Bot' ? 'Der Bot ist dran' : `${p.name} ist dran`;
    $('stroke').textContent = mode === 'roll' ? 'Halten spult vor' : !p.bot && taught < 2 ? 'Zurückziehen, loslassen' : players.length === 1 ? `Höchstens ${MAX}` : `${Math.min(MAX, p.strokes + (mode === 'roll' ? 0 : 1))}. Schlag von höchstens ${MAX}`;
    $('par').textContent = `Soll ${laneDef.par}`; $('lane').textContent = practice ? laneDef.name : `Bahn ${nr + 1} von ${course.length}`;
  }

  /* ---------- Effekte ---------- */
  const bit = (x, y, vx, vy, r, col, life, g) => { if (bits.length < 260) bits.push({ x, y, vx, vy, r, col, t: life, life, g: g || 0 }); };
  function puff(x, y, col, n, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = (v || 90) * (0.3 + Math.random()); bit(x, y, Math.cos(a) * s, Math.sin(a) * s - 20, 1.5 + Math.random() * 2.5, col, 0.35 + Math.random() * 0.35, 160); } }
  function confetti(col) { for (let i = 0; i < 90; i++) bit(Math.random() * 360, -20 - Math.random() * 120, (Math.random() - 0.5) * 60, 80 + Math.random() * 120, 3 + Math.random() * 3, i % 2 ? col : ['#fff6e6', '#ffc400', '#ff8fb1'][i % 3], 2.6 + Math.random(), 60); }
  function mood(m, t) { face.mood = m; face.moodT = t; }

  const SPICE_SAY = { chili: 'Chili! Ein Schlag geschenkt', honig: 'Honig! Der Mund kommt dir entgegen', pfeffer: 'Hatschi!' };
  function handle(e) {
    const p = players.find(q => q.i === e.ball);
    if (e.type === 'schlag') { T.schlag(e.power); buzz(8); }
    else if (e.type === 'stoß') {
      const x = e.extra; if (x.kind === 'pudding') { wob[x.idx] = { t: 0.7, nx: x.nx, ny: x.ny }; T.boing(); buzz(10); } else T.wand(e.power * 1.3);
      if (e.power > 0.35) puff(e.x - x.nx * 7, e.y - x.ny * 7, '#ffffffc0', 4, 50);
    } else if (e.type === 'klack') { T.klack(e.power * 2); buzz(8); if (e.power > 0.3) puff(e.x, e.y, '#fff', 5, 70); }
    else if (e.type === 'platsch') { T.platsch(); puff(e.x, e.y, '#ff9257', 18, 120); buzz(30); if (p && p.i === cur && mode === 'roll') { p.strokes++; say('Suppe! Ein Schlag extra', 1200); hud(); } }
    else if (e.type === 'rein') T.rein();
    else if (e.type === 'raus') { T.raus(); puff(e.x, e.y, '#fff', 6, 60); }
    else if (e.type === 'sprung') T.sprung();
    else if (e.type === 'landung') { T.wand(0.5); puff(e.x, e.y, '#ffffffa0', 5, 50); }
    else if (e.type === 'gewürz' && p) {
      const q = e.extra; puff(q.x, q.y, { chili: '#ff5a4a', honig: '#ffc93f', pfeffer: '#5b4a63' }[q.type], 16, 110); buzz(15); say(SPICE_SAY[q.type], 1400);
      if (q.type === 'chili') p.strokes = Math.max(0, p.strokes - 1);
      if (q.type === 'pfeffer') { const h = G.holeAt(L, world.t); T.niesen(); mood('sauer', 1.2); face.open = 1; puff(h.x, h.y, '#ffffffc0', 30, 260); shake = 0.35; } else T.fund();
      hud();
    }
    else if (e.type === 'vorbei') { mood('sauer', 1.1); if (mode === 'roll' && !p.done && !$('say').classList.contains('show')) say('Knapp!', 700); }
    else if (e.type === 'haps' && p) { T.haps(); eaten.push({ x: e.x, y: e.y, t: 0.16, color: p.color }); face.chew = 0.85; eatenBy(p); }
  }

  /* ---------- Takt ---------- */
  let acc = 0, prev = 0, shake = 0;
  function frame(ms) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ms - prev) / 1000 || 0); prev = ms; if (paused || document.hidden) return;
    now += dt; if (mode === 'menu') { if ($('menu').classList.contains('show')) drawMenu(dt); return; }
    acc += dt * pace(dt);
    while (acc >= G.DT) {
      acc -= G.DT;
      const old = world.balls.map(b => [b.x, b.y, b.state]); world.step();
      world.balls.forEach((b, i) => { if (old[i] && b.state === 'on' && old[i][2] === 'on') M.spin(rots[b.i], b.x - old[i][0], b.y - old[i][1], G.BALL); });
      if (world.tick % 3 === 0) for (const b of world.balls) { const q = trails[b.i] = trails[b.i] || []; q.push(b.state === 'on' && !b.still && b.z < 2 ? [b.x, b.y, Math.hypot(b.vx, b.vy)] : null); if (q.length > 14) q.shift(); }
      if (plan && plan.at === world.tick) { const q = plan.search.best, k = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15; shoot(q.angle + k() * HAND[level][0], clamp(q.power * (1 + k() * HAND[level][1]), 0.05, 1)); }
      if (world.events.length) { const list = world.events; world.events = []; list.forEach(handle); }
    }
    if (mode === 'intro' && (hold -= dt) <= 0) hideIntro();
    if (mode === 'roll' && world.calm) { hold -= dt; if (hold <= -0.25) { hold = 0; settle(); } }
    const p = players[cur];
    if (mode === 'aim' && p.bot && p.ball.still) {
      if (!plan) plan = { search: new Bot.Planner(world, p.i, BOT_WAIT), at: world.tick + BOT_WAIT };
      plan.search.work(6);
    }
    moods(dt); draw(dt);
  }
  /** Tempo: Zeitlupe kurz vor dem Mund, Vorspulen beim Halten und bei sehr langen Rollern. */
  function pace(dt) {
    if (mode !== 'roll') return 1; rolled += dt; if (fast) return 3.2;
    const h = G.holeAt(L, world.t);
    if (slowed < 0.8 && world.balls.some(b => { if (b.state !== 'on' || b.still) return false; const dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx, dy), v = Math.hypot(b.vx, b.vy); return d < 48 && v < 300 && v > 25 && (b.vx * dx + b.vy * dy) / (d * v || 1) > 0.8; })) { slowed += dt; return 0.42; }
    return rolled > (players.length > 4 ? 2.5 : 4.5) ? 2 : 1;
  }
  function moods(dt) {
    const h = G.holeAt(L, world.t); let near = null, nd = 1e9;
    for (const b of world.balls) if (b.state === 'on') { const d = Math.hypot(b.x - h.x, b.y - h.y) - (b.still ? 0 : 60); if (d < nd) { nd = d; near = b; } }
    const want = near && !near.still ? clamp(1.3 - (nd + 60) / 120, 0, 1) : 0; face.open += (want - face.open) * Math.min(1, dt * 12);
    if (near) { const dx = near.x - h.x, dy = near.y - h.y + 25, d = Math.hypot(dx, dy) || 1; face.look[0] += (dx / d - face.look[0]) * Math.min(1, dt * 14); face.look[1] += (dy / d - face.look[1]) * Math.min(1, dt * 14); }
    if (face.chew > 0 && (face.chew -= dt) <= 0) { face.chew = 0; mood('froh', 1.1); puff(h.x, h.y - 6, '#ffffffb0', 7, 40); }
    if (face.moodT > 0 && (face.moodT -= dt) <= 0) face.mood = 'gier';
  }

  /* ---------- Malen ---------- */
  function aimState() {
    const p = players[cur]; if (!p || !p.ball || mode !== 'aim') return null;
    if (plan && plan.search.done) { const left = (plan.at - world.tick) * G.DT; if (left < 0.95) return { angle: plan.search.best.angle, power: plan.search.best.power * clamp((0.95 - left) / 0.6, 0.02, 1) }; }
    if (aim && aim.power > 0) return aim;
    return null;
  }
  function draw(dt) {
    const t = world.t, p = players[cur], golden = !p.bot && allStars() === BAHNEN.length * 3;
    if (shake > 0) shake -= dt; const jolt = shake > 0 ? Math.sin(now * 90) * shake * 14 : 0;
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layers.boden, 0, 0); c.setTransform(view.s, 0, 0, view.s, view.ox, view.oy);
    M.belts(c, L, t); M.movers(c, L, t, true);
    const h = G.holeAt(L, t), live = world.balls.filter(b => b.state === 'on');
    if (h.hop) M.oval(c, h.x + 5, h.y + 6, 20 - h.hop * 5, 19 - h.hop * 5, '#12304a50');
    for (const b of live) M.ballShadow(c, b.x, b.y, G.BALL, b.z);
    for (const q of world.items) M.spice(c, q, now);
    for (const k in trails) trails[k].forEach((q, i) => { if (!q || q[2] < 170) return; c.globalAlpha = i / 14 * clamp((q[2] - 170) / 500, 0, 0.5); M.disc(c, q[0], q[1], G.BALL * (0.3 + i / 14 * 0.6), '#fff'); }); c.globalAlpha = 1;
    const lured = world.balls.some(b => b.lure && b.state === 'on'), drawMouth = () => M.mouth(c, h.x + jolt, h.y - h.hop * 34, { ...face, color: laneDef.mouth, warn: h.warn || 0 }, 1 + h.hop * 0.15 + (lured ? 0.16 : 0), now);
    if (!h.hop) drawMouth();
    const a = aimState();
    if (mode === 'aim' && p.ball.still && p.ball.state === 'on') { const r = 12 + Math.sin(now * 5) * 1.5; c.beginPath(); c.arc(p.ball.x, p.ball.y - 1, r, 0, 6.3); c.lineWidth = 2.4; c.strokeStyle = '#ffffffd0'; c.stroke(); }
    const many = players.length > 4 && mode === 'aim';
    live.sort((q, r) => q.y - r.y); for (const b of live) if (b.z <= 6) M.ball(c, b.x, b.y, G.BALL, B.colors[b.i], rots[b.i], b.z);
    eaten = eaten.filter(e => (e.t -= dt) > 0); for (const e of eaten) M.ball(c, h.x + (e.x - h.x) * e.t / 0.16, h.y + (e.y - h.y) * e.t / 0.16, G.BALL * (0.35 + e.t * 4), e.color);
    for (const k in wob) if ((wob[k].t -= dt) <= 0) delete wob[k];
    M.puddings(c, L, wob, now); M.movers(c, L, t);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layers.wand, 0, 0); c.setTransform(view.s, 0, 0, view.s, view.ox, view.oy);
    for (const b of world.balls) if (b.state === 'pipe' && b.pipe.look === 'nudel') { // Beule wandert durch die Nudel
      const q = b.pipe, u = 1 - clamp(b.wait / (q.time || 0.6), 0, 1), v = 1 - u, [x1, y1] = q.in, [x2, y2] = q.out, f = (a0, a1, a2, a3) => v * v * v * a0 + 3 * v * v * u * a1 + 3 * v * u * u * a2 + u * u * u * a3;
      const x = f(x1, x1, x2, x2), y = f(y1 - 8, y1 - 95, y2 + 95, y2 + 6); M.disc(c, x, y, 18, '#c98412'); M.disc(c, x, y, 16, '#ffc93f'); M.disc(c, x - 5, y - 5, 5, '#ffe48f');
    }
    for (const b of live) if (b.z > 6) M.ball(c, b.x, b.y, G.BALL * (1 + b.z * 0.005), B.colors[b.i], rots[b.i], b.z);
    if (h.hop) drawMouth();
    if (many) for (const b of live) if (b.i !== cur) tag(b, view.dpr / view.s);
    if (a) {
      if (!p.bot) {
        const pts = G.aimPath(L, p.ball.x, p.ball.y, a.angle, 34 + a.power * 150), col = M.mix('#ffffff', '#ffd000', clamp(a.power * 1.6, 0, 1)), hot = M.mix(col, '#ff3b30', clamp(a.power * 2 - 1, 0, 1));
        pts.forEach(([x, y], i) => { const r = 3.6 - i / pts.length * 1.8; M.disc(c, x, y, r + 1.2, '#2b114590'); M.disc(c, x, y, r, hot); });
      }
      M.club(c, p.ball.x, p.ball.y, a.angle, 9 + a.power * 42, golden); swing = { x: p.ball.x, y: p.ball.y, angle: a.angle, back: 9 + a.power * 42, t: 0 };
    } else if (swing) { if (mode === 'roll' && swing.t < 0.3) { swing.t += dt; c.globalAlpha = clamp((0.3 - swing.t) * 8, 0, 1); M.club(c, swing.x, swing.y, swing.angle, swing.back * Math.max(-0.4, 1 - swing.t * 22), golden); c.globalAlpha = 1; } else swing = null; }
    drawBits(dt);
  }
  /** Zu fünft und sechst steht an den wartenden Bällen, wem sie gehören. k: ein Bildschirmpixel in Bahneinheiten */
  function tag(b, k) {
    const q = players[b.i], x = clamp(b.x, 16, 344), y = b.y - G.BALL - 10 * k; c.beginPath(); c.roundRect(x - 11 * k, y - 8 * k, 22 * k, 15 * k, 5 * k); c.fillStyle = '#2b1145d0'; c.fill();
    c.font = `600 ${12 * k}px Rubik, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(q.name.slice(0, 2), x, y);
  }
  function drawBits(dt) { bits = bits.filter(b => (b.t -= dt) > 0); for (const b of bits) { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = clamp(b.t / b.life * 2, 0, 1); M.disc(c, b.x, b.y, b.r, b.col); } c.globalAlpha = 1; }

  /** Titelbild: ein Ball kreist um den großen Mund und verschwindet darin. */
  let title = { t: 0 };
  function drawMenu(dt) {
    const W = innerWidth, d = view.dpr, sheet = $('menu').querySelector('.sheet').getBoundingClientRect().top, top = document.querySelector('#menu h1').getBoundingClientRect().bottom;
    c.setTransform(d, 0, 0, d, 0, 0); M.cloth(c, ['karo', '#ff8a7a', '#ffb3a3'], 0, 0, W, innerHeight);
    const room = sheet - top, k = clamp(room / 74, 1.6, 5.4), x = W / 2, y = top + room / 2 + k * 8, T0 = 4.2, u = (title.t += dt) % T0;
    let bx, by, r = 7 * k * 0.8, look = [0, 1], chew = 0, open = 0.3, m = 'gier', vis = true;
    if (u < 2.6) { const f = u / 2.6, a = -2.6 + f * f * 11 + 3, R = (1 - f) * (1 - f) * W * 0.55 + k * 21 * (1 - f * 0.75); bx = x + Math.cos(a) * R; by = y + Math.sin(a) * R * 0.9; open = f; } else { vis = false; chew = u < 3.5 ? 1 : 0; m = 'froh'; }
    if (vis) { const q = Math.hypot(bx - x, by - y + 25 * k) || 1; look = [(bx - x) / q, (by - y + 25 * k) / q]; }
    M.oval(c, x + k * 2, y + k * 4, 22 * k, (chew ? 11 : 21) * k, '#1a0a3333'); M.mouth(c, x, y, { open, chew, look, mood: m, color: '#e8336d', warn: 0 }, k, now);
    if (vis) { M.oval(c, bx + r * 0.4, by + r * 0.6, r, r * 0.85, '#1a0a3340'); M.ball(c, bx, by, r, B.colors[Math.floor(title.t / T0) % B.colors.length]); }
  }

  /* ---------- Bedienung ---------- */
  function canAim() { const p = players[cur]; return mode === 'aim' && !paused && p && !p.bot && p.ball && p.ball.still && p.ball.state === 'on'; }
  cv.addEventListener('pointerdown', e => {
    T.on(); if (mode === 'intro') { hideIntro(); }
    if (mode === 'roll') { fast = true; return; }
    if (!canAim() || (aim && aim.id !== e.pointerId)) return;
    aim = { id: e.pointerId, x: e.clientX, y: e.clientY, power: 0, angle: -Math.PI / 2 }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* künstliche Zeiger */ }
  });
  cv.addEventListener('pointermove', e => {
    if (!aim || aim.id !== e.pointerId) return;
    const dx = aim.x - e.clientX, dy = aim.y - e.clientY, d = Math.hypot(dx, dy); if (d < DEAD) { aim.power = 0; return; }
    aim.angle = Math.atan2(dy, dx); aim.power = clamp((d - DEAD) / PULL, 0.02, 1);
  });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { fast = false; });
  cv.addEventListener('pointerup', e => { if (!aim || aim.id !== e.pointerId) return; const a = aim; if (canAim() && a.power > 0) shoot(a.angle, a.power); aim = null; });
  cv.addEventListener('pointercancel', () => { aim = null; });
  cv.addEventListener('contextmenu', e => e.preventDefault());

  function menu() {
    mode = 'menu'; players = []; document.body.classList.remove('play'); $('intro').classList.remove('show'); $('say').classList.remove('show'); setPause(false); show('menu'); resize(); seats();
    document.querySelector('meta[name=theme-color]').content = '#ff8a7a';
  }
  function seats() {
    const el = $('seats'); el.textContent = '';
    for (const [id, name, n] of [['1', 'Allein', 1], ['bot', 'Mit Bot', 0], ['2', 'zweit', 2], ['3', 'dritt', 3], ['4', 'viert', 4], ['5', 'fünft', 5], ['6', 'sechst', 6]]) {
      const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === seat); b.innerHTML = n > 1 ? `<i>${B.colors.slice(0, n).map(q => `<u style="--c:${q}"></u>`).join('')}</i><b>${n}</b>` : name; b.setAttribute('aria-label', n > 1 ? `Zu ${name}` : name);
      b.addEventListener('click', () => { T.on(); seat = id; seats(); }); el.append(b);
    }
    // Mehr Leute, weniger Bahnen: sonst dauert eine Runde zu sechst ewig
    const lens = seat >= 5 ? [4, 8, 12] : [6, 12, 18]; document.querySelectorAll('[data-len]').forEach((q, i) => { q.dataset.len = lens[i]; q.children[0].textContent = lens[i]; q.children[1].textContent = lens[i] === BAHNEN.length ? 'alle Bahnen' : 'Bahnen'; });
    $('btnLanes').hidden = seat !== '1'; $('btnLanes').innerHTML = `Bahnen üben <span>${STAR.replace('star', 'star on')} ${allStars()} von ${BAHNEN.length * 3}</span>`;
    $('btnSpice').hidden = seat === '1'; $('btnSpice').setAttribute('aria-pressed', spiced); $('btnSpice').innerHTML = `Gewürze <span>${spiced ? 'an' : 'aus'}</span>`;
    $('btnBot').hidden = seat !== 'bot'; $('btnBot').innerHTML = `Bot <span>${['gemütlich', 'normal', 'Profi'][level]}</span>`;
    const r = savedRun(); $('btnResume').hidden = !r; if (r) $('btnResume').textContent = `Weiter${r.seat === '1' ? ' allein' : r.seat === 'bot' ? ' gegen den Bot' : ` zu ${['', '', 'zweit', 'dritt', 'viert', 'fünft', 'sechst'][r.seat]}`}: Bahn ${r.nr + 1} von ${r.ids.length}`;
  }
  function lanes() {
    const g = $('grid'); g.textContent = '';
    BAHNEN.forEach((def, i) => {
      const b = document.createElement('button'), s = 0.62, Lx = G.build(def), v = { w: 360 * s, h: 600 * s, s, ox: 0, oy: -8 * s }, im = M.bake(Lx, v), k = document.createElement('canvas'); k.width = v.w; k.height = v.h;
      const x = k.getContext('2d'), h = G.holeAt(Lx, 0); x.drawImage(im.boden, 0, 0); x.setTransform(s, 0, 0, s, 0, v.oy); M.belts(x, Lx, 0); M.movers(x, Lx, 0, true); M.mouth(x, h.x, h.y, { open: 0.3, chew: 0, look: [0, 1], mood: 'gier', color: def.mouth }, 1.15, 0); M.puddings(x, Lx, {}, 0); M.movers(x, Lx, 0); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(im.wand, 0, 0);
      b.append(k, def.name); const r = document.createElement('small'); r.innerHTML = [0, 1, 2].map(q => STAR.replace('star', 'star' + (q < stars(def) ? ' on' : ''))).join(''); r.setAttribute('aria-label', `${stars(def)} von 3 Sternen, Soll ${def.par}`); b.append(r);
      b.addEventListener('click', () => { T.on(); seat = '1'; start([i], true); }); g.append(b);
    });
    show('lanes');
  }
  function setPause(q) { paused = q; aim = null; T.hush(q); }
  $('btnPause').addEventListener('click', () => { if (mode === 'card') return; setPause(true); show('pause'); });
  $('btnGo').addEventListener('click', () => { setPause(false); show(null); });
  $('btnRestart').addEventListener('click', () => { setPause(false); start(practice ? course : pick(length), practice); });
  $('btnMenu').addEventListener('click', menu); $('btnModes').addEventListener('click', () => { const back = practice; menu(); if (back) { seat = '1'; seats(); lanes(); } });
  $('btnSpice').addEventListener('click', () => { T.on(); store.set('gewürze', spiced = !spiced); seats(); });
  $('btnBot').addEventListener('click', () => { T.on(); store.set('bot', level = (level + 1) % 3); seats(); });
  $('btnResume').addEventListener('click', () => { T.on(); const r = savedRun(); if (r) start(r.ids, false, r); });
  $('btnLanes').addEventListener('click', lanes); $('btnBack').addEventListener('click', () => { show('menu'); seats(); });
  $('btnNext').addEventListener('click', () => { T.on(); if (practice) start(course, true); else if (nr === course.length - 1) start(pick(length)); else { nr++; show(null); lane(); } });
  document.querySelectorAll('[data-len]').forEach(b => b.addEventListener('click', () => { T.on(); start(pick(Number(b.dataset.len))); }));
  document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', () => B.home()));
  const mute = () => document.body.classList.toggle('mute', T.mute);
  $('btnSound').addEventListener('click', () => { T.on(); T.toggle(); mute(); });
  B.onPause(q => { if (q) setPause(true); else if (!$('pause').classList.contains('show')) setPause(false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) aim = null; if (!paused) T.hush(document.hidden); });
  addEventListener('resize', resize);

  window.Spiel = { get mode() { return mode; }, get world() { return world; }, get players() { return players; }, get cur() { return cur; }, get lane() { return laneDef; }, start, seat(s) { seat = s; } };
  mute(); menu(); requestAnimationFrame(frame);
  document.fonts.load('20px "Bagel Fat One"').then(resize);
})();
