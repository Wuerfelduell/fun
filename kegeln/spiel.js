/* Ablauf: Menü, Bahnen, Würfe, Gemeinheiten, Punkte. Physik in physik.js, Bilder in zeichnen.js. */
(() => {
  'use strict';
  const K = window.Kegel, L = window.Bahnen, M = window.Bild, T = window.Ton, $ = id => document.getElementById(id), { clamp } = K;
  const B = window.Bande || { players: null, colors: M.COLORS, names: ['Rot', 'Blau', 'Gelb', 'Grün', 'Pink', 'Türkis'], home() { location.href = '../spiele/'; }, win() {}, onPause() {} };
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('kegeln.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('kegeln.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher */ } } };
  const cv = $('view'), on = i => i === 2 || i > 3 ? '#2b1145' : '#fff', shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]), buzz = ms => { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* egal */ } };
  let ROUNDS = 6;
  const PUDEL = 2, NEUNE = 15, RAEUM = 12, KRANZ = 12;

  let mode = 'menu', paused = false, wait = 0, kind = 'abend', seat = B.players > 1 ? String(B.players) : B.players === 1 ? 'bot' : '2';
  let players = [], active = [], order = [], at = 0, nr = 0, lanes = [], extra = false, kasse = 0, prev = null, throwNr = 0, turn = null, after = null;
  let world = new K.World(L[0]), startX = 0, drag = null, plan = null, goal = 0, path = [], slow = 0, put = null, taught = store.get('taught', 0), mem = {}, demo = 0, level = clamp(store.get('level', 1), 0, 2), best = store.get('best', {}), said = 0, ticks = 0, tock = 0;
  const ALLE = Object.keys(K.ITEMS), solo = () => kind === 'solo', zwei = () => kind === 'abend' || kind === 'solo'; // zwei Würfe auf dieselben Kegel

  /* ---------- Namen ---------- */
  const du = p => p.name === 'Du', cur = () => order[at], ist = p => du(p) ? 'Du bist' : `${p.name} ist`, dem = p => du(p) ? 'dich' : p.name === 'Der Bot' ? 'den Bot' : p.name;
  const house = (p, h) => p.slots.slice(h * 3, h * 3 + 3), value = s => s.reduce((a, v, i) => a + (v || 0) * [100, 10, 1][i], 0);
  const sum = p => kind === 'haus' ? value(house(p, 0)) + value(house(p, 1)) + p.bonus : p.pts.reduce((a, b) => a + (b || 0), 0);

  /* ---------- Partie ---------- */
  function start(k) {
    kind = k; const bots = k === 'solo' ? 0 : seat === 'bot' ? 1 : seat === 'bots' ? 3 : 0, n = k === 'solo' ? 1 : bots ? bots + 1 : Number(seat), first = Math.random() * n | 0;
    ROUNDS = n > 4 && k !== 'haus' ? 4 : 6; document.body.classList.toggle('many', n > 4); // zu fünft und zu sechst kürzer
    players = Array.from({ length: n }, (_, i) => ({ i, bot: bots > 0 && i > 0, name: bots ? (i ? (bots > 1 ? `Bot ${B.names[i]}` : 'Der Bot') : 'Du') : k === 'solo' ? 'Du' : B.names[i], pts: [], slots: Array(6).fill(null), bonus: 0, hand: shuffle(ALLE).slice(0, 3) }));
    order = players.map((_, i) => players[(i + first) % n]); active = players.slice(); extra = false; kasse = 0; nr = 0; prev = null; mem = {};
    if (!solo()) lanes = [L[0], ...shuffle(L.slice(1)).slice(0, ROUNDS - 1)]; show(null); document.body.classList.add('play'); setPause(false); lane();
  }
  function lane() {
    at = 0; mem = {}; world = new K.World(lanes[nr]); M.setLane(world); M.view('show', true); mode = 'intro'; wait = 3.4; const e = $('intro').children; e[0].textContent = solo() ? (best[world.lane.id] ? `Dein Rekord: ${best[world.lane.id]}` : 'Üben') : extra ? 'Gleichstand, ein Stechen!' : `Bahn ${nr + 1} von ${ROUNDS}`; e[1].textContent = world.lane.name; e[2].textContent = world.lane.hint; $('intro').classList.add('show'); hud();
  }
  function begin() { // Zug von cur()
    $('intro').classList.remove('show'); const p = cur(), t = world.tick; if (at || world.pins.some(q => q.gone)) { world = new K.World(lanes[nr]); world.tick = t; } M.clearItems(); throwNr = 1; turn = { sum: 0, pudel: 0 }; startX = 0; M.setTrail(null);
    if (kind === 'abend' && prev && prev !== p && prev.hand.length && !extra) return nasty();
    kind === 'ansage' ? ask() : aim();
  }
  /* ---------- Ansage ---------- */
  function ask() {
    const p = cur(); mode = 'ansage'; said = 0; M.view('aim'); document.body.classList.add('ansage'); hud(); T.dran(p.i); if (p.bot) wait = 1.1;
  }
  function announce(n) { if (mode !== 'ansage') return; said = n; T.punkt(n); document.body.classList.remove('ansage'); aim(); }

  function aim() {
    const p = cur(); mode = 'aim'; document.body.classList.remove('nasty', 'ansage'); M.view('aim'); drag = plan = null; hud(); if (throwNr === 1 && kind !== 'ansage') T.dran(p.i); if (world.lane.id === 'zug') T.pfiff(); else if (world.lane.id === 'alm') T.muh(); const m = mem[p.i]; M.setTrail(m, p.i);
    if (p.bot) { goal = world.tick + 340; plan = new Bot.Planner(world, goal); }
  }
  function launch(s) {
    const p = cur(); world.throw(s); path = []; mode = 'roll'; wait = 0; slow = 0; drag = plan = null; M.setTrail(null); M.view('roll'); buzz(15); if (!p.bot && taught < 3) store.set('taught', ++taught); turn.speed = s.speed; hud();
  }
  function settle() {
    const p = cur(), fate = world.roll.fate, before = world.pins.filter(q => !q.gone).length; mem[p.i] = path; const n = world.clear(), left = world.standing, king = before === 9 && left.length === 1 && left[0].i === K.KING, pudel = !n && !!fate, all = !left.length; let big = String(n), text = n === 1 ? 'Kegel' : 'Kegel', end = 1.5;
    mode = 'result'; turn.sum += n; M.view('pins');
    if (pudel) { big = ''; text = { rinne: 'Pudel!', loch: 'Platsch!', zurueck: 'Retour!', steckt: 'Steht!' }[fate]; if (zwei()) { turn.pudel++; if (!solo()) kasse += PUDEL; } say(text, solo() ? '2 Punkte weg' : zwei() ? `${PUDEL} Punkte in die Kasse` : 'Null Kegel', 1900); M.view('pudel'); M.bark(1.7); T.wuff(); end = 2.1; }
    else if (kind === 'ansage' && n < said) { say(n ? `Nur ${n}!` : 'Daneben!', `${said} angesagt, 0 Punkte`, 1800); T.schade(); end = 1.9; }
    else if (kind === 'ansage') { const exact = n === said; turn.sum = exact ? 2 * n : said; say(exact ? (n === 9 ? 'Alle Neune!' : 'Punktgenau!') : `${n} gefallen`, exact ? `Doppelt: ${2 * n} Punkte` : `${said} angesagt, ${said} Punkte`, 2000); exact ? T.neune() : T.gut(); if (exact) { M.glad(2); confetti(p.i, 70); } end = 2.1; }
    else if (!n) { say('Daneben!', '', 1200); T.schade(); }
    else if (all && before === 9) { const got = kasse; if (zwei()) { turn.sum = NEUNE + kasse; kasse = 0; } say('Alle Neune!', zwei() ? (got ? `15 und die Kasse mit ${got}` : '15 Punkte') : '', 2100); T.neune(); M.glad(2.4); confetti(p.i); buzz(60); end = 2.4; }
    else if (all) { turn.sum = RAEUM; say('Geräumt!', '12 Punkte', 1700); T.gut(); M.glad(1.6); confetti(p.i, 40); end = 1.9; }
    else if (king && zwei()) { turn.sum = KRANZ; say('Kranz!', '12 Punkte, der König steht', 2100); T.neune(); confetti(p.i, 60); end = 2.3; }
    else { say(null, text, 1200, big); T.gut(); }
    const over = !zwei() || throwNr > 1 || all || king; wait = end; after = over ? () => finish(p, n) : () => { throwNr = 2; startX = clamp(startX, -1, 1); aim(); }; hud();
  }
  function finish(p, n) {
    if (kind === 'ansage') { p.pts[nr] = (p.pts[nr] || 0) + (n < said ? 0 : turn.sum); turn.sum = 0; if (throwNr === 1) { hud(); const t = world.tick; world = new K.World(lanes[nr]); world.tick = t; throwNr = 2; turn = { sum: 0, pudel: 0 }; return ask(); } return next(); }
    if (solo()) { const v = turn.sum - turn.pudel * PUDEL, id = world.lane.id; if (v > (best[id] || 0)) { best[id] = v; store.set('best', best); say('Rekord!', `${v} Punkte`, 1500); T.sieg(); confetti(0, 50); } const t = world.tick; world = new K.World(lanes[0]); world.tick = t; return begin(); }
    if (kind === 'haus') { if (extra) { p.bonus += n; return next(); } return place(p, n); } p.pts[nr] = turn.sum - turn.pudel * PUDEL; next();
  }
  function next() { prev = cur(); hud(); if (++at < order.length) return begin(); at = order.length - 1; card(); }

  /* ---------- Gemeinheiten ---------- */
  const ART = { sprungbrett: '<path d="M4 27L35 12" stroke="#2b8cff" stroke-width="7" stroke-linecap="round"/><path d="M10 32c0-3 8-2 8-5s-7-2-7-4M34 32c0-4-8-3-8-7s7-3 7-7" stroke="#ffc400" stroke-width="3" stroke-linecap="round"/>', magnet: '<path d="M10 30V17a10 10 0 0 1 20 0v13" stroke="#2b1145" stroke-width="11"/><path d="M10 24v-7a10 10 0 0 1 20 0v7" stroke="#f23d3d" stroke-width="7"/><path d="M10 24v4.500M30 24v4.500" stroke="#fff" stroke-width="7"/>', rauch: '<path d="M9 27c-7-4-2-13 5-10 1-11 15-11 15-1 8-2 11 9 3 11z" fill="#f1ecf7" stroke="#2b1145" stroke-width="2"/><path d="M20 33v-4" stroke="#e8343f" stroke-width="7"/>', banane: '<path d="M7 11c2 14 12 21 25 16 2-1 2-4-1-4-9 1-15-4-17-14-1-3-7-2-7 2z" fill="#ffdf2e" stroke="#2b1145" stroke-width="2"/>', igel: '<path d="M5 29c-1-14 8-21 17-20 9 1 14 9 13 20z" fill="#7d4d3a" stroke="#2b1145" stroke-width="2"/><path d="M8 16l-4-4M14 10l-2-5M22 9l1-6M29 12l4-5M34 19l5-2" stroke="#2b1145" stroke-width="2.500" stroke-linecap="round"/><ellipse cx="13" cy="25" rx="8" ry="5" fill="#f2c9a4"/><circle cx="12" cy="20" r="2" fill="#2b1145"/><circle cx="6" cy="25" r="2.300" fill="#2b1145"/>', kaugummi: '<path d="M8 27c-6-5 0-11 5-9 1-9 13-9 14-2 8-2 11 7 5 10-3 7-9 4-12 3-4 3-10 2-12-2z" fill="#ff6fc0" stroke="#2b1145" stroke-width="2"/>' };
  function nasty() {
    mode = 'nasty'; put = null; M.view('place'); document.body.classList.add('nasty'); hud(); if (prev.bot) wait = prev.hand.length && Math.random() < 0.55 ? 1.5 : 0.01;
  }
  function choose(type) {
    if (put) { M.clearItems(); if (put.type === type) { put = null; hud(); return; } } const s = put || Bot.nasty(world.lane, type), it = { type, x: clamp(s.x, -1.1, 1.1), d: s.d }; put = it; put.g = M.item(it, world); T.quiek(); hud();
  }
  function drop() { const it = { type: put.type, x: put.x, d: put.d }; world.items = [it]; put.g.it = it; prev.hand.splice(prev.hand.indexOf(it.type), 1); put = null; T.schmatz(); buzz(20); if (it.type === 'rauch') world.items = [it]; aim(); }
  const spot = e => { const g = M.ground(e.clientX, e.clientY); if (g && put) { put.x = clamp(g[0], -1.1, 1.1); put.d = clamp(g[1], 2.6, 14.2); if (world.lane.hole && put.d > 8.3 && put.d < 13) put.d = put.d < 10.7 ? 8.3 : 13; M.moveItem(put.g, put.x, put.d, world); } };
  function botNasty(dt) { if (put) { if ((wait -= dt) < 0) drop(); } else if ((wait -= dt) < 0) return aim(); else if (wait < 1.1) { choose(prev.hand[Math.random() * prev.hand.length | 0]); wait = 1.1; } }

  /* ---------- Hausnummer ---------- */
  function houses(p, n, pick) {
    return [0, 1].map(h => { const el = document.createElement('div'); el.className = 'house'; house(p, h).forEach((v, i) => { const b = document.createElement('button'); b.textContent = v ?? ''; b.disabled = v !== null || !pick; b.setAttribute('aria-label', ['Hunderter', 'Zehner', 'Einer'][i] + ` in Haus ${h + 1}`); b.addEventListener('click', () => pick(h * 3 + i)); el.append(b); }); return el; });
  }
  function place(p, n) {
    mode = 'place'; const free = p.slots.map((v, i) => v === null ? i : -1).filter(i => i >= 0), pick = i => { if (mode !== 'place' || p.slots[i] !== null) return; p.slots[i] = n; T.punkt(n); mode = 'result'; draw(null); wait = 0.9; after = () => { show(null); next(); }; hud(); };
    const draw = q => $('houses').replaceChildren(...houses(p, n, q)); $('placeTitle').textContent = p.bot ? `${p.name} setzt die ${n}` : `${du(p) ? 'Wohin' : p.name + ', wohin'} mit der ${n}?`; draw(p.bot ? null : pick); show('place'); hud(); if (p.bot) { wait = 0.9; place.go = () => pick(Bot.place(n, free)); } else place.go = null;
  }

  /* ---------- Punktekarte ---------- */
  function card() {
    mode = 'card'; prev = order[order.length - 1]; const best = Math.max(...players.map(sum)), top = players.filter(p => sum(p) === best), last = nr + 1 >= ROUNDS, over = last && top.length === 1, tie = last && !over, cols = kind === 'haus' ? 2 : Math.max(ROUNDS, nr + 1);
    let title = lanes[nr].name, text = top.length > 1 ? 'Vorne steht es gleich.' : `${du(top[0]) ? 'Du liegst' : top[0].name + ' liegt'} vorn.`;
    if (over) { const p = top[0]; title = du(p) ? 'Du gewinnst!' : `${p.name} gewinnt!`; text = ''; if (!p.bot) B.win(p.i); p.bot && players.some(q => !q.bot) ? T.schade() : T.sieg(); M.view('pins'); confetti(p.i, 90); M.glad(5); } else if (tie) { title = 'Gleichstand!'; text = 'Ein Stechen entscheidet.'; }
    $('cardTitle').textContent = title; $('cardText').textContent = text; $('btnNext').textContent = over ? 'Nochmal' : tie ? 'Zum Stechen' : 'Nächste Bahn'; $('cardMore').hidden = !over;
    $('btnNext').onclick = () => { T.on(); if (over) return start(kind); if (tie) { extra = true; active = top; order = order.filter(p => top.includes(p)); lanes.push(shuffle(L.filter(l => !lanes.slice(-6).includes(l)))[0]); } nr++; show(null); lane(); };
    const el = $('table'); el.textContent = '';
    for (const p of [...players].sort((a, b) => sum(b) - sum(a))) {
      const row = document.createElement('div'); row.className = 'line'; row.style.cssText = `--n:${cols};--sw:${kind === 'haus' ? 62 : 46}px;--c:${B.colors[p.i]};--o:${on(p.i)}`; const add = (k, t) => { const s = document.createElement('span'); s.className = k; s.textContent = t; row.append(s); };
      add('p', du(p) ? 'Du' : p.name === 'Der Bot' ? 'Bot' : B.names[p.i]); if (kind === 'haus') for (const h of [0, 1]) add('h', house(p, h).map(v => v ?? '–').join('')); else for (let i = 0; i < cols; i++) add(p.pts[i] >= (kind === 'ansage' ? 14 : 12) ? 'g' : '', p.pts[i]?.toString().replace('-', '−') ?? (i <= nr ? '–' : '')); add('s', sum(p)); el.append(row);
    }
    hud(); show('card');
  }

  /* ---------- Anzeige ---------- */
  function show(id) { for (const s of ['menu', 'help', 'card', 'pause', 'place', 'practice']) $(s).classList.toggle('show', s === id); }
  let sayT = 0, sayAt = 0; const sayAge = () => performance.now() - sayAt; function say(t, small, ms, num) { sayAt = performance.now(); const e = $('say'); e.textContent = ''; if (num) { const i = document.createElement('i'); i.textContent = num; e.append(i); } else e.append(t); if (small) { const s = document.createElement('small'); s.textContent = small; e.append(s); } e.classList.add('show'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('show'), ms / (Spiel.tempo || 1)); }
  function hud() {
    const p = cur(); if (!p) return; const box = $('chips'), busy = mode === 'nasty', me = busy ? prev : p; box.textContent = '';
    for (const q of players) { const d = document.createElement('div'); d.className = 'chip' + (q === me && mode !== 'card' && mode !== 'intro' ? ' now' : '') + (active.includes(q) ? '' : ' out'); d.style.cssText = `--c:${B.colors[q.i]};--o:${on(q.i)}`; d.textContent = sum(q) + (q === p && zwei() && turn && !q.pts[nr] && ['roll', 'aim', 'result'].includes(mode) && q.pts[nr] === undefined ? turn.sum - turn.pudel * PUDEL : 0); if (players.length > 4) { const s = document.createElement('small'); s.textContent = q.name; d.append(s); } if (solo()) d.textContent = turn ? turn.sum - turn.pudel * PUDEL : 0; d.setAttribute('aria-label', `${q.name}: ${sum(q)} Punkte`); box.append(d); }
    const st = document.documentElement.style; st.setProperty('--who', B.colors[me.i]); st.setProperty('--on', on(me.i));
    $('who').textContent = solo() ? world.lane.name : mode === 'intro' ? `${du(p) ? 'Du fängst' : p.name + ' fängt'} an` : mode === 'ansage' ? (p.bot ? `${p.name} überlegt …` : `${du(p) ? 'Wie' : p.name + ', wie'} viele fallen?`) : busy ? (me.bot ? `${me.name} ist gemein …` : `${du(me) ? 'Etwas' : me.name + ', was'} Gemeines für ${dem(p)}?`) : `${ist(p)} dran`;
    let h = ''; if (busy) h = me.bot ? '' : put ? 'Tipp auf die Bahn, wo es liegen soll.' : 'Leg dem Nächsten was in den Weg.'; else if (mode === 'ansage') h = p.bot ? '' : 'Mindestens so viele zählen. Genau getroffen zählt doppelt.'; else if (mode === 'aim' && said && kind === 'ansage') h = `Angesagt: ${said}`; else if (mode === 'aim') h = p.bot ? 'Der schaut noch …' : taught < 3 ? 'Schieben, dann nach oben wischen' : solo() ? `${throwNr}. Wurf, Rekord ${best[world.lane.id] || 0}` : zwei() ? `${throwNr}. Wurf` : world.lane.name; else if (mode === 'roll') h = `${Math.round(turn.speed * 3)} km/h`; else if (mode === 'intro') h = kind === 'haus' ? 'Ein Wurf, eine Ziffer' : kind === 'ansage' ? 'Zweimal ansagen, zweimal werfen' : 'Zwei Würfe für jeden'; $('hint').textContent = h;
    $('kasse').innerHTML = kind === 'abend' && kasse ? `<small>Kasse</small>${kasse}` : ''; $('pins').innerHTML = world.pins.map(q => { const s = K.SPOTS[q.i]; return `<circle cx="${30 + s.x * 27}" cy="${54 - s.row * 12}" r="${q.i === K.KING ? 6 : 5}" fill="currentColor" class="${q.gone || q.down ? 'no' : ''}"/>`; }).join('');
    const hand = $('hand'); hand.textContent = ''; if (mode === 'ansage' && !p.bot) for (let n = 1; n <= 9; n++) { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-label', `${n} ansagen`); b.addEventListener('click', () => { T.on(); announce(n); }); hand.append(b); } if (busy && !me.bot) { for (const t of me.hand) { const b = document.createElement('button'); b.setAttribute('aria-pressed', !!put && put.type === t); b.innerHTML = `<svg viewBox="0 0 40 36">${ART[t]}</svg>${K.ITEMS[t].name}`; b.addEventListener('click', () => { T.on(); if (mode === 'nasty') choose(t); }); hand.append(b); } const g = document.createElement('button'); g.className = 'go'; g.textContent = put ? 'Hinlegen' : 'Nett sein'; g.addEventListener('click', () => { if (mode === 'nasty') put ? drop() : aim(); }); hand.append(g); }
    const f = $('finger'), tip = mode === 'aim' && !p.bot && taught < 2; if (tip) { const s = M.screen(startX, 0.3, 0); f.style.left = s[0] + 'px'; f.style.top = clamp(s[1], 0, innerHeight - 40) + 'px'; } f.classList.toggle('show', tip && !drag);
  }
  function confetti(i, n) { for (const x of [-2, 0, 2]) M.burst(x, 0.6, -K.MID + 0.5, (n || 100) / 3 | 0, [B.colors[i], M.LIGHT[i], '#fff4e2', '#ffd24a'], 5.5, 1.7, 0.09); }

  /* ---------- Ereignisse ---------- */
  function handle(e) {
    if (e.type === 'wurf') T.wurf(e.power); else if (e.type === 'plumps') { T.plumps(e.power); M.jolt(e.power * 0.6); }
    else if (e.type === 'treffer') { T.klack(e.power); if (world.roll.t - world.roll.hit < 0.02 && !slow) { slow = 0.5; M.view('pins'); M.jolt(0.5 + e.power * 0.6); buzz(35); M.burst(e.x, 0.4, e.z, 10, ['#ffffff', '#ffe071'], 3, 0.5, 0.05); } }
    else if (e.type === 'klack' || e.type === 'wand') T.klack(e.power * 0.8); else if (e.type === 'post' || e.type === 'wurst') { e.type === 'post' ? (world.lane.id === 'alm' ? T.muh() : world.lane.id === 'zug' ? T.plumps(1) : T.boing()) : T.plumps(1); if (e.i >= 0) M.boing(e.i); M.burst(e.x, 0.5, e.z, 10, ['#ffffff', '#ffd24a'], 2.5, 0.5, 0.05); buzz(20); }
    else if (e.type === 'igel') { T.quiek(); M.burst(e.x, 0.4, e.z, 10, ['#4a2b2b', '#f2c9a4'], 2.5, 0.5, 0.05); buzz(20); } else if (e.type === 'banane') { T.rutsch(); M.burst(e.x, 0.2, e.z, 12, ['#ffdf2e', '#fff6b0'], 3, 0.6, 0.06); } else if (e.type === 'kaugummi') T.schmatz(); else if (e.type === 'sprung') { T.sprung(); buzz(25); } else if (e.type === 'magnet') T.summ();
    else if (e.type === 'loch') { T.platsch(); M.burst(e.x, -0.4, e.z, 40, ['#ffffff', '#8fdcff', '#2aa7e8'], 5, 0.9, 0.09); } else if (e.type === 'rinne') { T.plumps(0.7); buzz(25); } else if (e.type === 'hinten') T.plumps(e.power); else if (e.type === 'faellt') hud();
  }

  /* ---------- Takt ---------- */
  let acc = 0, last = 0;
  function frame(ms) {
    requestAnimationFrame(frame); const real = Math.min(0.05, (ms - last) / 1000 || 0) * (Spiel.tempo || 1), raw = ms - last; last = ms; if (paused || document.hidden) return;
    if (raw < 250 && ++ticks > 60) { tock += raw; if (ticks >= 150) { if (tock / 90 > 23) M.relax(); ticks = tock = 0; } } // dauerhaft unter 43 Bildern je Sekunde: einfacher malen
    slow = Math.max(0, slow - real); const dt = real * (slow > 0 ? 0.4 : 1);
    acc += dt; while (acc >= K.DT) { acc -= K.DT; if (mode === 'aim' && plan && plan.go && world.tick >= plan.go.tick) launch(plan.go); world.step(); const b = world.ball; if (b && !b.gone && world.roll && path.length < 60 && world.tick % 9 === 0 && -b.z < K.HEAD - 0.5) path.push([b.x, b.y - K.BALL.r, b.z]); if (world.events.length) { const l = world.events; world.events = []; if (mode !== 'menu') l.forEach(handle); } if (mode === 'roll' && world.done) break; }
    const b = world.ball; T.rollen(mode !== 'menu' && b && !b.gone && !b.air ? Math.hypot(b.vx, b.vz) : 0);
    if (mode === 'menu') demoStep(real); else if (mode === 'intro') { if ((wait -= real) <= 0) begin(); } else if (mode === 'aim') botTurn(); else if (mode === 'ansage') { if (cur().bot && (wait -= real) < 0) announce(Bot.announce(world.lane, level)); } else if (mode === 'nasty') { if (prev.bot) botNasty(real); } else if (mode === 'roll') { if (world.done) { if ((wait += real) > 0.25) settle(); } } else if (mode === 'result') { if ((wait -= real) <= 0) { const f = after; after = null; if (f) f(); } } else if (mode === 'place' && place.go) { if ((wait -= real) <= 0) place.go(); }
    const p = cur(), aiming = mode === 'aim' && p; M.frame(real, world, { p: p ? p.i : mode === 'menu' ? world.who || 0 : 0, wait: aiming || (mode === 'ansage' && p) ? { x: startX, z: drag ? drag.z : 0, press: !!drag } : null, bot: p && p.bot, dance: mode === 'menu' || mode === 'card' || mode === 'intro' });
  }
  function botTurn() {
    if (!plan) return; if (!plan.go) { const done = plan.work(6); if (world.tick > goal - 50 || (done && world.tick > goal - 220)) { plan.go = plan.shot(world.tick + 40, level); plan.go.tick = Math.max(plan.go.tick, world.tick + 40); plan.from = startX; plan.t0 = world.tick; } }
    if (plan.go) startX = plan.from + (plan.go.x - plan.from) * clamp((world.tick - plan.t0) / 40, 0, 1);
  }
  function demoStep(dt) { // Menü: ab und zu kracht es
    if ((demo -= dt) > 0) return; if (world.ball || world.pins.some(p => p.gone)) { if (world.done || world.pins.some(p => p.gone)) { const t = world.tick; world = new K.World(L[0]); world.tick = t; demo = 2.2; } return; } world.who = Math.random() * 6 | 0; world.throw({ x: 0.2, angle: (Math.random() - 0.5) * 0.02, speed: 10, spin: 0 }); demo = 0;
  }

  /* ---------- Wischen ---------- */
  /** Aus den Fingerpunkten wird ein Wurf: Länge und Zeit geben Tempo, Neigung die Richtung, Bogen den Drall. null = kein Wurf. */
  function swipe(P) {
    const end = P[P.length - 1]; let i = P.length - 1; while (i > 0 && end.t - P[i - 1].t < 420 && P[i - 1].y >= P[i].y - 1) i--; const s = P[i], dx = end.x - s.x, dy = s.y - end.y, len = Math.hypot(dx, dy); if (dy < 45 || dy < Math.abs(dx) * 0.9) return null;
    let j = P.length - 1; while (j > i && end.t - P[j].t < 90) j--; const v = Math.hypot(end.x - P[j].x, end.y - P[j].y) / Math.max(8, end.t - P[j].t) * 1000 / innerHeight; if (v < 0.25) return null;
    let dev = 0; for (let k = i + 1; k < P.length - 1; k++) { const q = ((P[k].x - s.x) * dy + (P[k].y - s.y) * dx) / len; if (Math.abs(q) > Math.abs(dev)) dev = q; } const bow = dev / len, spin = -Math.sign(bow) * clamp((Math.abs(bow) - 0.04) / 0.13, 0, 1);
    return { x: startX, angle: clamp((a => a * (0.17 + 0.3 * Math.abs(a)))(Math.atan2(dx, dy)), -0.2, 0.2), speed: 6 + 8 * Math.pow(clamp((v - 0.3) / 2.7, 0, 1), 0.8), spin };
  }
  const mine = () => mode === 'aim' && !paused && cur() && !cur().bot;
  cv.addEventListener('pointerdown', e => {
    T.on(); if (mode === 'intro') { if (wait < 3) begin(); return; } if (mode === 'result' && after && wait > 0) { if (sayAge() > 550) { wait = 0; $('say').classList.remove('show'); } return; } if (mode === 'nasty' && !prev.bot && put) { put.id = e.pointerId; spot(e); return; } if (!mine() || drag) return;
    drag = { id: e.pointerId, x0: startX, px: e.clientX, top: e.clientY, z: 0, up: false, P: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }] }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* künstliche Zeiger */ } $('finger').classList.remove('show');
  });
  cv.addEventListener('pointermove', e => {
    if (mode === 'nasty' && put && put.id === e.pointerId) return spot(e); if (!drag || drag.id !== e.pointerId) return; for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) drag.P.push({ x: q.clientX, y: q.clientY, t: q.timeStamp }); if (drag.P.length > 400) drag.P.splice(0, 200);
    drag.top = Math.max(drag.top, e.clientY); const up = drag.top - e.clientY; if (up < 12 && drag.up) { drag.up = false; drag.x0 = startX; drag.px = e.clientX; } if (up > 26) drag.up = true; if (up < 4) drag.top = e.clientY;
    if (!drag.up) startX = clamp(drag.x0 + (e.clientX - drag.px) / (M.screen(1, 0, 0)[0] - M.screen(0, 0, 0)[0]), -1, 1); drag.z = -clamp(up / 160, 0, 0.6);
  });
  cv.addEventListener('pointerup', e => { if (put && put.id === e.pointerId) put.id = null; if (!drag || drag.id !== e.pointerId) return; drag.P.push({ x: e.clientX, y: e.clientY, t: e.timeStamp }); const s = mine() && swipe(drag.P); drag = null; if (s) launch(s); else hud(); });
  cv.addEventListener('pointercancel', e => { if (drag && drag.id === e.pointerId) drag = null; }); cv.addEventListener('contextmenu', e => e.preventDefault());

  /* ---------- Menü ---------- */
  function menu() { mode = 'menu'; players = []; order = []; world = new K.World(L[0]); world.tick = 200; demo = 1.6; after = put = plan = drag = null; M.setLane(world); M.view('menu', true); document.body.classList.remove('play', 'nasty', 'ansage'); $('intro').classList.remove('show'); $('say').classList.remove('show'); $('finger').classList.remove('show'); setPause(false); show('menu'); seats(); }
  function seats() {
    const el = $('seats'); el.textContent = '';
    for (const [id, name, n, bots] of [['bot', '1 Bot', 2, 1], ['bots', '3 Bots', 4, 3], ...[2, 3, 4, 5, 6].map(n => [String(n), String(n), n, 0])]) { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === seat); if (!bots) b.setAttribute('aria-label', `${n} Leute`); b.innerHTML = `<i>${Array.from({ length: n }, (_, i) => `<u class="${bots && i ? 'bot' : ''}" style="--c:${B.colors[i]}"></u>`).join('')}</i>${name}`; b.addEventListener('click', () => { T.on(); seat = id; seats(); }); el.append(b); }
    const lv = $('level'); lv.hidden = !seat.startsWith('bot'); lv.replaceChildren(...['Gemütlich', 'Normal', 'Profi'].map((n, i) => { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', i === level); b.textContent = n; b.addEventListener('click', () => { level = i; store.set('level', i); seats(); }); return b; }));
  }
  function practice() {
    const n = L.filter(l => best[l.id] >= NEUNE).length; $('stars').textContent = n ? `${n} von ${L.length} Bahnen mit allen Neunen auf einen Wurf geschafft` : 'Schaffst du auf jeder Bahn alle Neune auf einen Wurf?';
    $('grid').replaceChildren(...L.map(l => { const b = document.createElement('button'), S = M.LOOK[l.id], v = best[l.id]; b.style.cssText = `--sky:${S.sky};--floor:${S.floor};--lane:${S.lane[0]}`; b.innerHTML = `<i>${v >= NEUNE ? '<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.600 6.800-.8z"/></svg>' : ''}</i><b>${l.name}</b><small>${v ? 'Rekord ' + v : 'Noch neu'}</small>`; b.addEventListener('click', () => { T.on(); lanes = [l]; start('solo'); }); return b; })); show('practice');
  }
  let shown = null; function setPause(q) { paused = q; if (q) drag = null; T.hush(q); }
  $('btnPause').addEventListener('click', () => { if (mode === 'card' || paused) return; shown = $('place').classList.contains('show') ? 'place' : null; setPause(true); $('btnMenu').textContent = solo() ? 'Andere Bahn' : 'Anders spielen'; show('pause'); }); $('btnGo').addEventListener('click', () => { setPause(false); show(shown); }); $('btnRestart').addEventListener('click', () => { document.body.classList.remove('nasty', 'ansage'); put = null; $('say').classList.remove('show'); start(kind); }); $('btnMenu').addEventListener('click', () => { const s = solo(); menu(); if (s) practice(); }); $('btnPractice').addEventListener('click', () => { T.on(); practice(); }); $('btnPracticeBack').addEventListener('click', () => show('menu')); $('btnModes').addEventListener('click', menu); $('btnHelp').addEventListener('click', () => show('help')); $('btnHelpOk').addEventListener('click', () => show('menu'));
  document.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => { T.on(); start(b.dataset.kind); })); document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', () => B.home()));
  const mute = () => document.body.classList.toggle('mute', T.mute); $('btnSound').addEventListener('click', () => { T.on(); T.toggle(); mute(); });
  B.onPause(q => { if (q) setPause(true); else if (!$('pause').classList.contains('show')) setPause(false); }); document.addEventListener('visibilitychange', () => { if (document.hidden) drag = null; if (!paused) T.hush(document.hidden); });
  const resize = () => { M.resize(innerWidth, innerHeight, window.devicePixelRatio || 1); hud(); }; addEventListener('resize', resize);

  /** Nur für Tests. */
  const Spiel = window.Spiel = { tempo: 1, get mode() { return mode; }, get world() { return world; }, get players() { return players; }, get cur() { return cur(); }, get prev() { return prev; }, get nr() { return nr; }, get kasse() { return kasse; }, get startX() { return startX; }, get throwNr() { return throwNr; }, swipe, start, setLanes(ids) { lanes = ids.map(i => L.find(l => l.id === i)); }, lane };
  try { M.init(cv); } catch (e) { $('menu').querySelector('.sheet').textContent = 'Dein Browser zeigt hier leider kein 3D an. Probier es in Chrome oder Safari.'; show('menu'); throw e; }
  resize(); mute(); menu(); requestAnimationFrame(frame);
})();
