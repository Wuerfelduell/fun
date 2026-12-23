/* Ablauf: Menü, Kehren, Schüsse, Messen, Punktekarte. Physik in physik.js, Bilder in zeichnen.js. */
(() => {
  'use strict';
  const G = window.Eis, A = window.Aufgaben, M = window.Mal, T = window.Ton, $ = id => document.getElementById(id), { clamp } = M;
  const B = window.Bande || { players: null, colors: M.COLORS, names: ['Rot', 'Blau', 'Gelb', 'Grün', 'Pink', 'Türkis'], home() { location.href = '../spiele/'; }, win() {}, onPause() {} };
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('eisstock.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('eisstock.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher */ } } };
  const cv = $('view'), c = cv.getContext('2d'), on = i => i === 2 || i > 3 ? '#2b1145' : '#fff', rnd = (a, b) => a + Math.random() * (b - a);
  const buzz = ms => { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* egal */ } };
  const DEAD = 14;

  /** Was am Wilden Teich passieren kann. ice(daube) liefert die Besonderheiten fürs Eis. */
  const EVENTS = {
    spiegel: { name: 'Spiegeleis', hint: 'Heute rutscht alles viel weiter. Weniger ziehen!', ice: () => ({ glide: 1.4 }) },
    schnee: { name: 'Neuschnee', hint: 'Schneeflecken bremsen. Durch oder dran vorbei?', ice: () => { const s = Math.random() < 0.5 ? -1 : 1; return { snow: [{ x: s * rnd(0.6, 2), y: rnd(19, 23), r: 2.7 }, { x: -s * rnd(2.8, 4), y: rnd(28, 31), r: 2.4 }, { x: s * rnd(3.4, 5), y: rnd(38, 41), r: 2 }] }; } },
    wind: { name: 'Seitenwind', hint: 'Die Fähnchen zeigen, wohin es deinen Stock treibt.', ice: () => ({ wind: (Math.random() < 0.5 ? -1 : 1) * rnd(0.4, 0.75) }) },
    loch: { name: 'Löcher im Eis', hint: 'Was hineinrutscht, ist weg. Auch fremde Stöcke.', ice: d => { const holes = []; while (holes.length < 2) { const h = { x: rnd(-5.5, 5.5), y: rnd(38, 52), r: 1.45 }; if (Math.hypot(h.x - d.x, h.y - d.y) > 3.4 && Math.hypot(h.x, h.y - 46) > 2.6 && holes.every(q => Math.hypot(q.x - h.x, q.y - h.y) > 5)) holes.push(h); } return { holes }; } },
    finster: { name: 'Stromausfall', hint: 'Stockfinster! Nur bei der Daube brennt noch Licht. Merk dir, was wo liegt.', ice: () => ({}), dark: true },
    nervoes: { name: 'Nervöse Daube', hint: 'Nach jedem Schuss hüpft sie woanders hin.', ice: () => ({}), nervous: true },
    fassl: { name: 'Bierfassl', hint: 'Wer hat die da hingestellt? Von Fässern prallst du ab.', ice: d => { const posts = []; while (posts.length < 3) { const h = { x: rnd(-6, 6), y: rnd(37, 53), r: 1.15 }; if (Math.hypot(h.x - d.x, h.y - d.y) > 3.2 && Math.hypot(h.x, h.y - 46) > 2.4 && posts.every(q => Math.hypot(q.x - h.x, q.y - h.y) > 4.5)) posts.push(h); } return { posts }; } },
    krapfen: { name: 'Krapfen', hint: 'Wer mit seinem Stock drüberrutscht, bekommt sofort einen Punkt.', ice: () => { const treats = []; while (treats.length < 4) { const h = { x: rnd(-5.5, 5.5), y: rnd(20, 54), r: 0.8 }; if (treats.every(q => Math.hypot(q.x - h.x, q.y - h.y) > 7)) treats.push(h); } return { treats }; } },
    gold: { name: 'Doppelte Punkte', hint: 'Diese Kehre zählt alles zweimal.', ice: () => ({}), times: 2 },
  };

  let mode = 'menu', paused = false, now = 0, wait = 0, kind = 'wild', seat = B.players > 1 ? String(B.players) : B.players === 1 ? 'bot' : '2';
  let players = [], order = [], active = [], cur = 0, turn = 0, nr = 0, total = 4, deck = [], ev = null, extra = false;
  let units = [], team = store.get('team', false), six = store.get('sechs', ''), level = store.get('level', 'mittel'), task = null, tries = 0, hopped = false, spin = 0, peek = false, fast = false, mine = [], world = new G.World({ x: 0, y: 46 }), type = 'normal', aim = null, plan = null, think = 0, shot = null, hits = {}, lead = null, meter = null, taught = store.get('taught', 0);
  let view = { W: 1, H: 1, dpr: 1 }, camA = null, camH = null, camM = null, cu = 1, cuTo = 1, bits = [], flakes = [], bird = { look: [0, 1], fear: 0, dizzy: 0, z: 0 }, shake = 0, dark = 0;

  /* ---------- Bild ---------- */
  function resize() {
    const W = innerWidth, H = innerHeight, dpr = Math.min(2.5, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); view = { W, H, dpr };
    const top = Math.max($('btnPause').getBoundingClientRect().bottom, players.length > 4 ? $('chips').getBoundingClientRect().bottom : 0) + 8, bottom = $('panel').getBoundingClientRect().top, room = bottom - top;
    // Zielkamera: Abschuss unten (mit Platz fürs Zurückziehen), Haus oben
    const th = 0.62, D = 74, ty = 24, probe = new M.Cam({ ty, D, th, s: 1, ox: 0, oy: 0 }), lo = probe.at(0, -4)[1], hi = probe.at(0, 58.5)[1], s = Math.min(room / (lo - hi), W / 13.4);
    camA = { ty, D, th, s, ox: W / 2, oy: bottom - lo * s - (room - (lo - hi) * s) * 0.35 };
    camH = { ty: 45, D: 50, th: 0.98, s: Math.min(W / 18.5, room / 24), ox: W / 2, oy: top + room * 0.53 };
    flakes = Array.from({ length: 46 }, () => [Math.random() * W, Math.random() * H, rnd(0.8, 2.4), Math.random() * 6]);
    if (mode === 'menu') menuCam();
  }
  function menuCam() {
    const a = document.querySelector('#menu h1').getBoundingClientRect().bottom, b = $('menu').querySelector('.sheet').getBoundingClientRect().top;
    camM = { ty: 46, D: 34, th: 0.6, s: clamp((b - a) / 13, 14, 34), ox: view.W / 2, oy: (a + b) / 2 + (b - a) * 0.08 };
  }
  function camera() {
    const q = mode === 'menu' ? new M.Cam(camM || camH) : M.Cam.mix(camA, camH, cu * cu * (3 - 2 * cu)); q.W = view.W; q.H = view.H; if (shake > 0) { q.ox += Math.sin(now * 90) * shake * 7; q.oy += Math.cos(now * 77) * shake * 5; } return q;
  }

  /* ---------- Spiel ---------- */
  const label = p => p.name === 'Du' ? 'Du bist' : `${p.name} ist`, sum = u => u.pts.reduce((a, b) => a + (b || 0), 0) + (u.bonus || 0), unit = i => units.find(u => u.ids.includes(i));
  function start(k) {
    kind = k; task = null; mine = []; const bots = seat === 'bot' ? 1 : seat === 'bots' ? 3 : 0, n = bots ? bots + 1 : Number(seat);
    players = Array.from({ length: n }, (_, i) => ({ i, bot: bots > 0 && i > 0, name: bots ? (i ? (bots > 1 ? `Bot ${B.names[i]}` : 'Der Bot') : 'Du') : B.names[i], hand: [] }));
    const sets = n === 4 && team ? [[0, 2], [1, 3]] : n === 6 && six === 'drei' ? [[0, 2, 4], [1, 3, 5]] : n === 6 && six === 'paare' ? [[0, 3], [1, 4], [2, 5]] : null; units = sets ? sets.map(ids => ({ ids, pts: [], bonus: 0, name: bots && !ids[0] ? 'Ihr' : ids.map(i => B.names[i]).join(', ').replace(/, (?=[^,]*$)/, ' und ') })) : players.map(p => ({ ids: [p.i], pts: [], bonus: 0, name: p.name }));
    total = n === 3 || n === 6 && sets ? 3 : n === 5 ? 5 : 4; nr = 0; extra = false; active = players.slice(); turn = Math.random() * n | 0;
    deck = Object.keys(EVENTS).map(e => [Math.random(), e]).sort((a, b) => a[0] - b[0]).map(e => e[1]); if (deck[0] === 'finster') deck.push(deck.shift());
    show(null); document.body.classList.add('play'); setPause(false); kehre(); resize();
  }
  function kehre() {
    ev = task ? { dark: task.dark } : kind === 'wild' ? EVENTS[deck[nr % deck.length]] : null; const d = { x: rnd(-2.2, 2.2), y: 46 + rnd(-3.2, 3) };
    world = task ? A.build(task) : new G.World(d, ev ? ev.ice(d) : {}, players.map(p => units.findIndex(u => u.ids.includes(p.i)))); bits = []; peek = false; hopped = false; units.forEach(u => { u.now = 0; }); lead = meter = plan = aim = shot = null; bird = { look: [0, 1], fear: 0, dizzy: 0, z: 0 };
    if (task) { players[0].hand = task.hand.slice(); players[0].left = task.hand.length; order = active; cur = 0; } else {
    const n = shotsEach(); for (const p of players) p.left = active.includes(p) ? n : 0;
    // zu fünft und sechst: zwei Schüsse, aber am Wilden Teich alle drei Sorten zur Wahl
    for (const p of players) p.hand = active.includes(p) ? (kind === 'wild' ? ['normal', 'normal', 'dick', 'pick'].slice(n > 3 ? 0 : 1) : Array(n).fill('normal')) : [];
    order = active.map((_, i) => active[(i + turn + nr) % active.length]); cur = players.indexOf(order[0]); // jede Kehre fängt jemand anderes an
    }
    const el = $('intro'), first = nr === 0 && !taught; el.children[0].textContent = task ? `Kunststück ${A.LIST.indexOf(task) + 1}` : extra ? 'Gleichstand!' : `Kehre ${nr + 1} von ${total}`; el.children[1].textContent = task ? task.name : extra ? 'Entscheidung' : ev ? ev.name : first ? 'Zur Daube!' : `${order[0].name === 'Du' ? 'Du fängst' : order[0].name + ' fängt'} an`;
    el.children[2].textContent = task ? task.text : ev ? (extra ? `${ev.name}: ${ev.hint}` : ev.hint) : 'Wer am Ende am nächsten bei der Daube liegt, bekommt die Punkte.';
    if (task && tries > 1) { mode = 'intro'; cu = cuTo = 1; wait = task.dark ? 1.6 : 0.5; return hud(); }
    el.classList.add('show'); mode = 'intro'; wait = task ? 3.6 : 3.2; cu = cuTo = 1; hud(); if (ev && ev.dark) T.strom(); else T.gurr();
  }
  function next(first) {
    if (task && !players[0].hand.length) return failed();
    const i = order.findIndex(p => p.i === cur); let k = first ? i : i + 1; if (active.every(p => !p.hand.length)) return measure();
    while (!order[k % order.length].hand.length) k++;
    const p = order[k % order.length]; cur = p.i; type = p.hand[0]; mode = 'aim'; cuTo = 0; spin = 0; peek = false; hopped = false; if (!p.bot) fast = false; plan = aim = null; think = 0; $('intro').classList.remove('show'); hud(); if (!first) T.dran(p.i); if (p.bot) plan = new Bot.Planner(world, p.i, p.hand, level, p.left);
  }
  function shoot(angle, power) {
    const p = players[cur]; p.hand.splice(p.hand.indexOf(type), 1); if (!--p.left) p.hand = []; shot = world.shoot(p.i, type, angle, power, spin); mine[p.i] = Math.round(power * 100); peek = false; hits = {}; mode = 'slide'; wait = 0; aim = plan = null; lead = null; buzz(12);
    if (!p.bot && taught < 3) store.set('taught', ++taught); hud();
  }
  function settle() {
    if (hopped) return next();
    const short = world.clearShort(); for (const s of short) puff(s.x, s.y, '#fff', 12);
    const r = world.ranking()[0], own = r && r.s === shot; lead = r ? r.s : null;
    if (short.includes(shot)) say('Zu kurz!', 1000); else if (hits.out) say(hits.out > 1 ? 'Abgeräumt!' : 'Weg damit!', 1100); else if (hits.self) say(hits.self === 'nass' ? 'Platsch!' : 'In den Schnee!', 1000); else if (own && r.d < 0.35) say('An der Daube!', 1100);
    if (task && task.goal(world)) return solved();
    if (ev && ev.nervous && players.some(p => p.hand.length)) { // sie hüpft erst, wenn alles liegt
      let to; do { const a = rnd(0, 6.3), r = rnd(0, 4.6); to = [Math.cos(a) * r, 46 + Math.sin(a) * r]; } while (!world.isFree(...to) || Math.hypot(to[0] - world.daube.x, to[1] - world.daube.y) < 2.5);
      world.hop(world.daube, to); hopped = true; lead = null; wait = 0; return;
    }
    next();
  }

  /* ---------- Kunststücke ---------- */
  const stars = n => n <= 2 ? 3 : n <= 5 ? 2 : 1, won = store.get('sterne', {});
  function startTask(a) { kind = 'aufgabe'; task = a; tries = 1; ev = null; players = [{ i: 0, bot: false, name: 'Du', hand: [], left: 0 }]; units = [{ ids: [0], pts: [], bonus: 0, name: 'Du' }]; active = players.slice(); nr = 0; extra = false; mine = []; show(null); document.body.classList.add('play'); setPause(false); kehre(); resize(); }
  function failed() { tries++; say('Nochmal!', 900); T.schade(); mode = 'pausiert'; wait = 1.1; hud(); }
  function solved() {
    const n = stars(tries), id = task.id, last = A.LIST.indexOf(task) === A.LIST.length - 1; if (!(won[id] >= n)) { won[id] = n; store.set('sterne', won); } mode = 'card'; T.sieg(); confetti(0); cuTo = 1; buzz([20, 40, 60]);
    $('cardTitle').textContent = 'Geschafft!'; $('cardText').textContent = tries === 1 ? 'Auf Anhieb' : `Im ${tries}. Versuch`; $('table').innerHTML = `<div class="stars">${star(n)}</div>`;
    $('btnNext').textContent = last ? 'Alle Kunststücke' : 'Nächstes Kunststück'; $('btnNext').onclick = () => { T.on(); if (last) { menu(); tasks(); } else startTask(A.LIST[A.LIST.indexOf(task) + 1]); }; $('cardMore').hidden = false; hud(); show('card');
  }
  const star = n => [1, 2, 3].map(k => `<svg viewBox="0 0 24 24" class="${k <= n ? 'on' : ''}" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.600.900-4.800 4.600 1.200 6.600-5.900-3.200-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.900z"/></svg>`).join('');
  function tasks() {
    const g = $('grid'); g.textContent = ''; const sumS = A.LIST.reduce((a, q) => a + (won[q.id] || 0), 0); $('starSum').textContent = `${sumS} von ${A.LIST.length * 3} Sternen`;
    A.LIST.forEach((a, i) => { const b = document.createElement('button'); b.innerHTML = `<b>${i + 1}</b><span>${a.name}</span><i class="stars" aria-label="${won[a.id] || 0} von 3 Sternen">${star(won[a.id] || 0)}</i>`; b.addEventListener('click', () => { T.on(); startTask(a); }); g.append(b); });
    show('tasks');
  }

  /** Messen: ein Kreis wächst von der Daube weg, bis der erste fremde Stock im Weg ist. */
  function measure() { mode = 'measure'; cuTo = 1; const r = world.result(); meter = { ...r, R: 0, n: 0, end: 0, tags: [] }; lead = null; hud(); if (r.p < 0) say('Keiner im Haus', 1300); }
  function measuring(dt) {
    if (Math.abs(cu - cuTo) > 0.02) return; const m = meter, times = ev && ev.times || 1;
    if (m.p >= 0 && m.R < m.limit) { m.R = Math.min(m.limit, m.R + dt * Math.max(1.6, m.limit / 2.4)); while (m.n < m.stones.length && m.stones[m.n].d <= m.R) { const q = m.stones[m.n]; m.tags.push({ s: q.s, text: '+' + (m.n ? 2 : 3) * times, t: 0 }); T.punkt(m.n++); buzz(15); } }
    else if ((m.end += dt) > 1.3) { units.forEach(u => { u.pts[nr] = u === units[m.p] ? m.points * times : active.some(p => u.ids.includes(p.i)) ? 0 : null; }); card(); }
    m.tags.forEach(q => { q.t += dt; });
  }
  function card() {
    mode = 'card'; const m = meter, w = m.p < 0 ? null : units[m.p], got = w ? w.pts[nr] : 0, best = Math.max(...units.map(sum)), top = units.filter(p => sum(p) === best), over = nr + 1 >= total && top.length === 1, tie = nr + 1 >= total && !over;
    let title = w ? `${w.name === 'Du' ? 'Du holst' : w.name === 'Ihr' ? 'Ihr holt' : w.name + (w.ids[1] ? ' holen' : ' holt')} ${got}` : 'Keine Punkte', text = '';
    if (over) { const p = top[0]; title = p.name === 'Du' ? 'Du gewinnst!' : p.name === 'Ihr' ? 'Ihr gewinnt!' : `${p.name} ${p.ids[1] ? 'gewinnen' : 'gewinnt'}!`; text = `Mit ${best} Punkten`; const human = p.ids.filter(i => !players[i].bot); human.forEach(i => B.win(i)); human.length ? T.sieg() : T.schade(); p.ids.forEach(confetti); } else if (tie) text = 'Oben steht es gleich. Eine Kehre entscheidet.';
    $('cardTitle').textContent = title; $('cardText').textContent = text; $('btnNext').textContent = over ? 'Nochmal' : tie ? 'Entscheidung' : 'Nächste Kehre'; $('btnNext').onclick = () => { T.on(); if (over) return start(kind); if (tie) { extra = true; active = players.filter(p => top.some(u => u.ids.includes(p.i))); } nr++; show(null); kehre(); }; $('cardMore').hidden = !over;
    const el = $('table'); el.textContent = '';
    const cols = Math.max(total, nr + 1), treats = units.some(u => u.bonus);
    for (const p of [...units].sort((a, b) => sum(b) - sum(a))) {
      const row = document.createElement('div'); row.className = 'line'; row.style.cssText = `--n:${cols + (treats ? 1 : 0)};--c:${B.colors[p.ids[0]]};--o:${on(p.ids[0])};--first:${units.some(u => u.ids[1]) ? units[0].ids.length * 27 : 58}px`; const add = (k, t) => { const s = document.createElement('span'); s.className = k; s.textContent = t; row.append(s); };
      if (p.ids[1]) { const s = document.createElement('span'); s.className = 'duo'; s.innerHTML = p.ids.map(i => `<u style="--c:${B.colors[i]};--o:${on(i)}">${B.names[i].slice(0, 2)}</u>`).join(''); row.append(s); } else add('p', p.name === 'Du' ? 'Du' : p.name === 'Der Bot' ? 'Bot' : B.names[p.ids[0]]); for (let i = 0; i < cols; i++) add(p.pts[i] ? 'g' : '', p.pts[i] ?? (i <= nr ? '–' : '')); if (treats) add(p.bonus ? 'k' : '', p.bonus ? `+${p.bonus}` : ''); add('s', sum(p)); el.append(row);
    }
    hud(); show('card');
  }

  /* ---------- Anzeige ---------- */
  function show(id) { for (const s of ['menu', 'help', 'tasks', 'card', 'pause']) $(s).classList.toggle('show', s === id); }
  let sayT = 0;
  function say(t, ms) { const e = $('say'), s = document.createElement('span'); s.textContent = t; e.replaceChildren(s); e.classList.add('show'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('show'), ms); }
  const ICON = { normal: [15, 8, ''], dick: [19, 12, '<path d="M4 26h32" stroke="#fff6e6" stroke-width="2.500"/>'], pick: [15, 8, ''] };
  function icon(t, i) {
    const [r, h, more] = ICON[t], y = 32 - h, C = M.COLORS[i];
    return `<svg viewBox="0 0 40 40" aria-hidden="true">${t === 'pick' ? '<path d="M1 34c3-4 6-3 9-4h20c4 1 7 0 9 4 0 5-5 2-8 5-4 2-6-2-11-1s-7 3-10 1c-4-3-9 0-9-5z" fill="#8b4fe0"/>' : ''}<path d="M20 ${y}V8" stroke="#8a4a2c" stroke-width="4.500" stroke-linecap="round"/><circle cx="20" cy="7" r="4.200" fill="${M.LIGHT[i]}" stroke="${M.INK}" stroke-width="1.500"/><rect x="${20 - r}" y="${y - 2}" width="${r * 2}" height="${h}" rx="4" fill="${C}" stroke="${M.INK}" stroke-width="1.500"/>${more}<rect x="${20 - r - 1}" y="30" width="${r * 2 + 2}" height="5" rx="2.500" fill="${M.INK}"/></svg>`;
  }
  function hud() {
    const p = players[cur]; if (!p) return; tools(); const box = $('chips'); box.textContent = ''; box.classList.toggle('many', players.length > 4);
    for (const q of players) {
      const d = document.createElement('div'), full = task ? task.hand.length : shotsEach(), pts = sum(unit(q.i)); d.className = 'chip' + (q === p && (mode === 'aim' || mode === 'slide') ? ' now' : '') + (active.includes(q) ? '' : ' out'); d.style.cssText = `--c:${B.colors[q.i]};--o:${on(q.i)}`; d.setAttribute('aria-label', `${q.name}: ${pts} Punkte, noch ${q.left} Stöcke`);
      d.innerHTML = `${players.length > 4 ? `<small>${B.names[q.i]}</small><b>${pts}</b>` : task ? `<small>${tries}. Versuch</small>` : pts}<i>${Array.from({ length: full }, (_, k) => `<u class="${k < q.left ? '' : 'no'}"></u>`).join('')}</i>`; box.append(d);
    }
    const st = document.documentElement.style; st.setProperty('--who', B.colors[p.i]); st.setProperty('--on', on(p.i));
    $('who').textContent = mode === 'measure' || mode === 'card' && !task ? 'Nachgemessen' : task ? task.name : `${label(p)} dran`; hint();
    const hand = $('hand'); hand.textContent = ''; hand.hidden = kind !== 'wild' && !(task && task.hand.some(t => t !== 'normal')) || p.bot || mode === 'measure' || mode === 'card';
    if (!hand.hidden) for (const t of ['normal', 'dick', 'pick']) {
      const n = p.hand.filter(q => q === t).length, b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', mode === 'aim' && t === type); b.disabled = !n; b.innerHTML = icon(t, p.i) + G.TYPES[t].name + (n > 1 ? `<em>${n}×</em>` : '');
      b.addEventListener('click', () => { if (mode === 'aim' && !aim) { type = t; hud(); } }); hand.append(b);
    }
  }
  /** Schüsse je Spieler und Kehre */
  const shotsEach = () => active.length > 4 ? 2 : active.length > 2 ? 3 : 4;
  let hintNow = '';
  function hint() {
    const p = players[cur]; let t = '';
    if (mode === 'aim' && aim && aim.power > 0) t = `Kraft ${Math.round(aim.power * 100)}${mine[cur] && !p.bot ? `, zuletzt ${mine[cur]}` : ''}`;
    else if (mode === 'aim' && p.bot) t = fast ? 'Schneller Vorlauf' : 'Tippen spult vor';
    else if (task) t = mode === 'card' ? '' : task.text;
    else if (mode === 'aim' && taught < 3) t = 'Zurückziehen, loslassen';
    else if (mode === 'aim' && lead) t = `${players[lead.p].name === 'Du' ? 'Du liegst' : players[lead.p].name + ' liegt'} vorn`;
    else if (mode === 'measure' || mode === 'card') t = '';
    else if (ev) t = ev.name || '';
    if (t !== hintNow) $('hint').textContent = hintNow = t;
  }

  /* ---------- Effekte ---------- */
  const bit = (x, y, z, vx, vy, vz, r, col, life) => { if (bits.length < 260) bits.push({ x, y, z, vx, vy, vz, r, col, t: life, life }); };
  function puff(x, y, col, n, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = (v || 4) * Math.random(); bit(x, y, 0.2, Math.cos(a) * s, Math.sin(a) * s, 2 + Math.random() * 5, 0.1 + Math.random() * 0.24, col, 0.5 + Math.random() * 0.4); } }
  function confetti(i) { for (let k = 0; k < 110; k++) bit(rnd(-9, 9), rnd(38, 56), rnd(8, 18), rnd(-2, 2), rnd(-1, 1), rnd(-1, 4), rnd(0.12, 0.26), k % 2 ? M.COLORS[i] : ['#fff6e6', '#ffd98a', '#ff8fb8'][k % 3], 3); }
  function handle(e) {
    const mine = s => shot && s.p === shot.p;
    if (e.type === 'schuss') T.schuss(e.power);
    else if (e.type === 'klack') { T.klack(e.power); buzz(e.power > 0.35 ? 25 : 10); if (e.power > 0.4) shake = Math.min(1, e.power); puff((e.b.x + e.other.x) / 2, (e.b.y + e.other.y) / 2, '#fff', 3 + e.power * 14 | 0, 5); }
    else if (e.type === 'daube') { if (e.power > 0.04) { T.gurr(); bird.dizzy = Math.max(bird.dizzy, 0.6 + e.power); } }
    else if (e.type === 'schnee' || e.type === 'nass') { e.type === 'nass' ? T.platsch() : T.schnee(); puff(e.x, e.y, e.type === 'nass' ? '#8fc4ff' : '#fff', 20, 6); if (e.b === shot) hits.self = e.type; else if (!mine(e.b)) hits.out = (hits.out || 0) + 1; }
    else if (e.type === 'fassl') { T.fassl(e.power); buzz(12); if (e.power > 0.4) shake = Math.min(0.8, e.power); puff(e.x, e.y, '#ffe071', 4 + e.power * 10 | 0, 5); }
    else if (e.type === 'krapfen') { T.punkt(2); buzz(20); puff(e.other.x, e.other.y, '#ffd98a', 14, 4); if (!task) { const u = unit(e.b.p); u.bonus++; say(`Krapfen! ${players[e.b.p].name === 'Du' ? 'Du bekommst' : players[e.b.p].name + ' bekommt'} 1`, 1000); hud(); } }
    else if (e.type === 'hupf') { T.flattern(); T.gurr(); }
    else if (e.type === 'flug') { T.flattern(); T.gurr(); for (let i = 0; i < 5; i++) bit(e.x, e.y, 1, rnd(-2, 2), rnd(-2, 2), rnd(1, 4), 0.2, '#d5daf0', 1.2); }
  }

  /* ---------- Takt ---------- */
  let acc = 0, prev = 0, demo = 0;
  function frame(ms) {
    requestAnimationFrame(frame); const dt = Math.min(0.05, (ms - prev) / 1000 || 0) * (Spiel.tempo || 1) * (fast && mode !== 'card' && mode !== 'measure' ? 3 : 1); prev = ms; if (paused || document.hidden) return;
    now += dt; acc += dt; while (acc >= G.DT) { acc -= G.DT; world.step(); if (world.events.length) { const l = world.events; world.events = []; if (mode !== 'menu') l.forEach(handle); } }
    let top = 0; for (const s of world.stocks) if (s.state === 'on') top = Math.max(top, Math.hypot(s.vx, s.vy)); T.gleiten(mode === 'menu' ? 0 : top);
    if (mode === 'menu') demoStep(dt);
    else if (mode === 'intro') { if ((wait -= dt) <= 0) next(true); }
    else if (mode === 'pausiert') { if ((wait -= dt) <= 0) kehre(); }
    else if (mode === 'aim') { botTurn(dt); if (!players[cur].bot && mode === 'aim') cuTo = peek && !aim ? 1 : 0; }
    else if (mode === 'slide') { cuTo = hopped ? 1 : clamp((Math.max(shot.y, shot.state === 'on' ? 0 : 40) - 9) / 24, 0, 1); if (world.calm) { if ((wait += dt) > 0.45) settle(); } else wait = 0; }
    else if (mode === 'measure') measuring(dt);
    cu += (cuTo - cu) * (1 - Math.exp(-dt * (mode === 'slide' ? 9 : 5.5))); if (Math.abs(cu - cuTo) < 0.002) cu = cuTo; shake = Math.max(0, shake - dt * 4); dark += ((ev && ev.dark && mode !== 'measure' && mode !== 'card' && mode !== 'menu' && !(task && mode === 'intro') ? 0.95 : 0) - dark) * Math.min(1, dt * 5);
    mood(dt); draw(dt); if (mode === 'aim') hint();
  }
  function botTurn(dt) {
    const p = players[cur]; if (!p.bot) return; think += dt; if (cu > 0.35 || !plan.work(6)) return;
    if (!plan.go) { plan.go = plan.shot(); plan.t = Math.max(think, 0.7); type = plan.go.type; spin = plan.go.spin; }
    const u = clamp((think - plan.t) / 0.7, 0, 1); aim = { angle: plan.go.angle, power: plan.go.power * u, bot: true }; if (think - plan.t > 0.95) shoot(plan.go.angle, plan.go.power);
  }
  function demoStep(dt) { // Menübild: ab und zu rutscht ein Stock ins Haus
    if ((demo -= dt) > 0 || !world.calm) return; demo = 0.9; if (world.stocks.filter(s => s.state === 'on').length > 6) { world.stocks = []; }
    const s = world.shoot(world.tick % 4, ['normal', 'normal', 'dick', 'pick'][Math.random() * 4 | 0], rnd(-0.07, 0.07), rnd(0.53, 0.62)); s.a = rnd(0, 6);
  }
  function mood(dt) {
    const D = world.daube; let near = null, nd = 99; for (const s of world.stocks) if (s.state === 'on') { const v = Math.hypot(s.vx, s.vy), d = Math.hypot(s.x - D.x, s.y - D.y); if (v > 0.5 && d < nd) { nd = d; near = s; } }
    const fear = D.state !== 'on' ? 1 : near ? clamp(1.25 - nd / 22, 0, 1) : 0, l = near ? [clamp((near.x - D.x) / nd * 1.4, -1, 1), clamp((D.y - near.y) / nd, -1, 1)] : [Math.sin(now * 0.7) * 0.6, 0.5]; bird.fear += (fear - bird.fear) * Math.min(1, dt * 9);
    for (const k of [0, 1]) bird.look[k] += (l[k] - bird.look[k]) * Math.min(1, dt * 10); bird.dizzy = Math.max(0, bird.dizzy - dt * 0.7); bird.z = D.state === 'on' ? 0 : Math.sin(Math.min(1, D.t) * Math.PI) * 4.5;
  }

  /* ---------- Malen ---------- */
  /** Fester Hintergrund: steht die Kamera, wird er nur einmal gemalt. */
  let still = null, stillKey = '';
  function ground(cam, q) {
    const key = [cam.ox, cam.oy, cam.s, cam.ty, cam.th, view.W, view.H, q.dark, q.title].join(), props = !world.ice.wind;
    if (key !== stillKey || stillIce !== world.ice) {
      const same = key === stillNext && stillIce2 === world.ice; stillNext = key; stillIce2 = world.ice;
      if (!same) { stillKey = ''; c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); M.place(c, cam, q); if (props) M.props(c, cam, q); return; }
      still = still || document.createElement('canvas'); if (still.width !== cv.width || still.height !== cv.height) { still.width = cv.width; still.height = cv.height; }
      const x = still.getContext('2d'); x.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); M.place(x, cam, q); if (props) M.props(x, cam, q); stillKey = key; stillIce = world.ice;
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(still, 0, 0);
  }
  let stillNext = '', stillIce = null, stillIce2 = null;
  /** Ziellinie mit Drall, ohne Wind: ein Probeschuss auf leerem Eis. */
  function path(a) {
    const w = new G.World({ x: 99, y: 46 }, { glide: world.ice.glide }), s = w.shoot(0, type, a.angle, a.power, spin), out = [], end = 7 + a.power * 17; w.quiet = true; let run = 0, last = 0;
    for (let n = 0; n < 900 && run < end && s.state === 'on' && w.moving(s); n++) { const x = s.x, y = s.y; w.slide(s); run += Math.hypot(s.x - x, s.y - y); if (run - last > 0.2) { out.push([s.x, s.y]); last = run; } } return out;
  }
  function draw(dt) {
    const d = view.dpr, cam = camera(), q = { t: now, ice: world.ice, dark: dark > 0.5, title: mode === 'menu' }, p = players[cur]; ground(cam, q); c.setTransform(d, 0, 0, d, 0, 0); M.treats(c, cam, world.treats, now);
    if (lead && mode === 'aim' && lead.state === 'on' && dark < 0.5) M.chain(c, cam, world.daube.x, world.daube.y, lead.x, lead.y, M.COLORS[lead.p]);
    if (meter) { const m = meter, D = world.daube, col = m.p < 0 ? '' : M.COLORS[m.stones[0].s.p]; if (m.R > 0) { M.ring(c, cam, D.x, D.y, m.R); c.fillStyle = col + '40'; c.fill(); c.lineWidth = 7; c.strokeStyle = M.INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = col; c.stroke(); } }
    if (world.ice.wind) M.props(c, cam, q);
    const items = world.stocks.filter(s => s.state !== 'weg').map(s => ({ y: s.y, s })); items.push({ y: world.daube.y + (world.daube.state === 'on' ? 0 : -3), bird: true }); if (mode === 'aim' && p) items.push({ y: 0, me: true }); for (const o of world.ice.posts || []) items.push({ y: o.y, post: o });
    items.sort((a, b) => b.y - a.y);
    for (const o of items) {
      if (o.bird) M.daube(c, cam, world.daube, { ...bird, t: now, flap: world.daube.state !== 'on' });
      else if (o.post) M.keg(c, cam, o.post);
      else if (o.me) { const a = aim && aim.power > 0 ? aim : { angle: 0, power: 0 }, k = a.power * 2.6, s = { p: p.i, type, r: G.TYPES[type].r, x: -Math.sin(a.angle) * k, y: -Math.cos(a.angle) * k, a: 0 }, h = M.stock(c, cam, s, { glow: `rgba(255,255,255,${a.power ? 0.9 : 0.55 + 0.4 * Math.sin(now * 5)})` }); if (spin) M.curl(c, cam, s, spin, now); if (a.power) M.mitten(c, h[0], h[1], h[2], p.i); }
      else { const s = o.s, out = s.state !== 'on'; M.stock(c, cam, s, out ? { sink: s.t * (s.state === 'nass' ? 1.6 : 0.5), alpha: clamp((0.8 - s.t) * 4, 0, 1) } : { glow: meter && meter.tags.some(q => q.s === s) ? '#fff' : null }); }
    }
    M.lamps(c, cam, q);
    if (dark > 0.02) { const s = [[world.daube.x, world.daube.y, 4.2]]; if (mode === 'aim') s.push([0, 0.5, 4.5]); if (shot && mode === 'slide' && shot.state !== 'weg') s.push([shot.x, shot.y, 3.6]); if (mode === 'intro') s[0][2] = 5; M.blackout(c, cam, s, dark); }
    if (mode === 'aim' && aim && aim.power > 0 && !aim.bot) M.dots(c, cam, path(aim), now, `hsl(${50 - aim.power * 50} 100% 62%)`);
    if (mode === 'aim' && taught < 2 && !aim && p && !p.bot && cu < 0.1) M.finger(c, view.W / 2, view.H * 0.42, view.H * 0.24, now % 2.4 / 2.4);
    bits = bits.filter(b => (b.t -= dt) > 0); for (const b of bits) { b.vz -= 11 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z = Math.max(0, b.z + b.vz * dt); const s = cam.at(b.x, b.y, b.z); c.globalAlpha = clamp(b.t / b.life * 2, 0, 1); M.oval(c, s[0], s[1], b.r * s[2], b.r * s[2], b.col); } c.globalAlpha = 1;
    const w = (world.ice.wind || 0) * 260; c.fillStyle = '#ffffffb0'; for (const f of flakes) { f[1] += (14 + f[2] * 13) * dt; f[0] += (Math.sin(now + f[3]) * 7 + w) * dt; if (f[1] > view.H) { f[1] = -5; f[0] = Math.random() * view.W; } if (f[0] < -6) f[0] = view.W + 5; if (f[0] > view.W + 6) f[0] = -5; c.beginPath(); if (w) c.ellipse(f[0], f[1], f[2] * 3, f[2] * 0.7, 0.15 * Math.sign(w), 0, 7); else c.arc(f[0], f[1], f[2], 0, 7); c.fill(); }
    if (meter) for (const g of meter.tags) { const s = cam.at(g.s.x, g.s.y, 3), k = Math.min(1, g.t * 6), z = 34 * (k + Math.sin(k * Math.PI) * 0.35); c.font = `${z}px "Bagel Fat One", system-ui`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = M.INK; c.strokeText(g.text, s[0], s[1]); c.fillStyle = '#fff6e6'; c.fillText(g.text, s[0], s[1]); }
  }

  /* ---------- Bedienung ---------- */
  const pull = () => clamp(view.H * 0.34, 170, 280), canAim = () => mode === 'aim' && !paused && !peek && players[cur] && !players[cur].bot;
  /** Zugrichtung am Bild in Richtung am Eis: die Tupfen laufen genau gegen den Zug. */
  function aimFrom(dx, dy, len) {
    const cam = new M.Cam(camA), a = cam.at(0, 0), d = Math.hypot(dx, dy), g = cam.ground(a[0] + dx / d * 40, a[1] + dy / d * 40); return { angle: clamp(Math.atan2(g[0], g[1]), -0.6, 0.6), power: clamp((d - DEAD) / len, 0.01, 1) };
  }
  cv.addEventListener('pointerdown', e => {
    T.on(); if (mode === 'intro') { if (wait < 2.9) next(true); return; }
    if (peek) { peek = false; tools(); return; } if (players[cur] && players[cur].bot && (mode === 'aim' || mode === 'slide')) { fast = !fast; hud(); return; } if (!canAim() || aim) return;
    // wer unten anfasst, hat weniger Weg bis zum Bildrand: dann zieht jeder Pixel mehr
    aim = { id: e.pointerId, len: clamp(view.H - 14 - e.clientY - DEAD, 120, pull()), x: e.clientX, y: e.clientY, power: 0, angle: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* künstliche Zeiger */ }
  });
  cv.addEventListener('pointermove', e => { if (!aim || aim.id !== e.pointerId) return; const dx = aim.x - e.clientX, dy = aim.y - e.clientY; if (Math.hypot(dx, dy) < DEAD || dy > -4) { aim.power = 0; return; } Object.assign(aim, aimFrom(dx, dy, aim.len)); });
  cv.addEventListener('pointerup', e => { if (!aim || aim.id !== e.pointerId) return; const a = aim; aim = null; if (canAim() && a.power > 0.03) shoot(a.angle, a.power); });
  cv.addEventListener('pointercancel', e => { if (aim && aim.id === e.pointerId) aim = null; });
  cv.addEventListener('contextmenu', e => e.preventDefault());

  function menu() { mode = 'menu'; players = []; units = []; ev = task = null; fast = peek = false; dark = 0; meter = lead = shot = plan = aim = null; bits = []; world = new G.World({ x: 0, y: 46 }); demo = 0; document.body.classList.remove('play'); $('intro').classList.remove('show'); $('say').classList.remove('show'); setPause(false); show('menu'); seats(); }
  function seats() {
    const el = $('seats'); el.textContent = '';
    for (const [id, name, n, bots] of [['bot', '1 Bot', 2, 1], ['bots', '3 Bots', 4, 3], ['2', 'Zu zweit', 2, 0], ['3', 'Zu dritt', 3, 0], ['4', 'Zu viert', 4, 0], ['5', 'Zu fünft', 5, 0], ['6', 'Zu sechst', 6, 0]]) {
      const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === seat); b.innerHTML = `<i>${Array.from({ length: n }, (_, i) => `<u class="${bots && i ? 'bot' : ''}" style="--c:${B.colors[i]}"></u>`).join('')}</i>${name}`; b.addEventListener('click', () => { T.on(); seat = id; seats(); }); el.append(b);
    }
    const bots = seat === 'bot' || seat === 'bots', four = seat === '4' || seat === 'bots';
    pick('level', bots, [['leicht', 'Leicht'], ['mittel', 'Mittel'], ['stark', 'Stark']], level, v => { level = v; store.set('level', v); });
    pick('team', four, [[false, 'Jeder für sich'], [true, '2 gegen 2']], team, v => { team = v; store.set('team', v); });
    pick('six', seat === '6', [['', 'Einzeln'], ['drei', '3 gegen 3'], ['paare', '3 Paare']], six, v => { six = v; store.set('sechs', v); });
    if (mode === 'menu') resize();
  }
  function pick(id, visible, list, value, set) {
    const el = $(id); el.hidden = !visible; el.textContent = '';
    for (const [v, name] of list) { const b = document.createElement('button'); b.textContent = name; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', v === value); b.addEventListener('click', () => { T.on(); set(v); seats(); }); el.append(b); }
  }
  /** Die runden Knöpfe überm Eis: Drall links und rechts, Haus anschauen. */
  function tools() {
    const p = players[cur], ok = mode === 'aim' && p && !p.bot; $('tools').hidden = !ok; if (!ok) return;
    for (const [id, v] of [['btnLeft', -1], ['btnRight', 1]]) { $(id).setAttribute('aria-pressed', spin === v); $(id).hidden = peek; } $('btnLook').setAttribute('aria-pressed', peek);
  }
  for (const [id, v] of [['btnLeft', -1], ['btnRight', 1]]) $(id).addEventListener('click', () => { if (aim) return; T.on(); spin = spin === v ? 0 : v; tools(); });
  $('btnLook').addEventListener('click', () => { if (aim) return; T.on(); peek = !peek; tools(); });
  $('btnTasks').addEventListener('click', () => { T.on(); tasks(); }); $('btnBack').addEventListener('click', () => show('menu'));
  function setPause(q) { paused = q; if (aim && !aim.bot) aim = null; T.hush(q); }
  $('btnPause').addEventListener('click', () => { if (mode === 'card') return; setPause(true); show('pause'); });
  $('btnGo').addEventListener('click', () => { setPause(false); show(null); }); $('btnRestart').addEventListener('click', () => task ? startTask(task) : start(kind)); $('btnMenu').addEventListener('click', menu); $('btnModes').addEventListener('click', menu);
  $('btnHelp').addEventListener('click', () => show('help')); $('btnHelpOk').addEventListener('click', () => show('menu'));
  document.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => { T.on(); start(b.dataset.kind); })); document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', () => B.home()));
  const mute = () => document.body.classList.toggle('mute', T.mute); $('btnSound').addEventListener('click', () => { T.on(); T.toggle(); mute(); });
  B.onPause(q => { if (q) setPause(true); else if (!$('pause').classList.contains('show')) setPause(false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && aim && !aim.bot) aim = null; if (!paused) T.hush(document.hidden); });

  addEventListener('resize', resize);

  /** Nur für Tests. */
  const Spiel = window.Spiel = { tempo: 1, get mode() { return mode; }, get world() { return world; }, get players() { return players; }, get cur() { return cur; }, get ev() { return ev; }, get nr() { return nr; }, get cu() { return cu; }, get pull() { return pull(); }, get cam() { return camA; }, setSeat(s) { seat = s; }, setDeck(d) { deck = d; }, setTeam(t) { team = t; }, setSix(t) { six = t; }, get task() { return task; }, kehre, start, startTask };
  M.init(); mute(); menu(); requestAnimationFrame(frame); document.fonts.load('20px "Bagel Fat One"').then(resize);
})();
