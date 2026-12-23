/* Dice Siege, Anzeige und Ablauf. Die Regeln stehen in rules.js, der Bot in bot.js. */
{
  const R = window.Rules, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const COLORS = ['#ff5a5f', '#4ea8ff', '#ffe14a', '#58d68d'], NAMES = ['Rot', 'Blau', 'Gelb', 'Grün'], CASTLES = ['🏰', '🏯', '🏛️', '🎪'];
  const ICON = { sword: '⚔️', shield: '🛡️', coin: '💰', skull: '💀', all: '🎰' };
  const FACE_NAME = { sword: 'Schwert', shield: 'Schild', coin: 'Münze', skull: 'Totenkopf' };
  const BET_NAME = { sword: 'Schwerter', shield: 'Schilde', coin: 'Münzen', all: 'Alles' };
  /* Reihenfolge wie Rules.WHEEL */
  const FIELDS = [
    ['💎', 'JACKPOT! +8 Gold', '#ffc94a'], ['💨', 'Nichts. Der Wind lacht dich aus.', '#6b6385'], ['🔥', 'Feuerball! 5 Schaden am Ziel', '#ff6b3d'],
    ['🧱', 'Steinmauer! +3 Rüstung', '#b5835a'], ['💥', 'Rohrkrepierer! 3 Schaden an dir', '#8a2be2'], ['🦝', 'Dieb! 3 Gold vom Ziel geklaut', '#3fbf7f'],
    ['🌋', 'Erdbeben! 3 Schaden an allen Burgen', '#d9534f'], ['💚', 'Segen! +4 Leben', '#58d68d'], ['💸', 'BANKROTT! Dein ganzes Gold ist weg', '#444055'],
    ['⚡', 'Blitz! 2 Schaden am Ziel', '#4ea8ff'], ['🎲', 'Glückswürfel! +1 Würfel (oder +4 Gold)', '#e8e2d0'], ['☄️', 'METEOR! 7 Schaden am Ziel', '#ff3d7f'],
  ];

  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } },
  };

  let g = null, setup = { humans: 2, bots: 0 }, busy = false, paused = false, sound = true, match = 0, wins = [];

  /* Ein Versprechen aus einer abgebrochenen Partie wird nie eingelöst, so endet ihr Ablauf von selbst. */
  const live = (p) => { const m = match; return new Promise((ok) => p.then((v) => m === match && ok(v))); };
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const wait = (ms) => live((async () => { await sleep(ms); while (paused) await sleep(120); })());

  const isBot = (i) => g.players[i].bot;
  const alone = () => setup.humans === 1;
  const mine = () => g && !g.over && !busy && !paused && !isBot(g.cur) && !$('.overlay.show');
  /** Bots spielen zügiger, erst recht, wenn man mehreren zusehen muss. */
  const pace = () => (isBot(g.cur) ? (setup.bots > 1 ? 0.55 : 0.75) : 1);

  /* ---------- Ton ---------- */
  let ac;
  function tone(f, d = 0.08, type = 'square', v = 0.05, slide = 0) {
    if (!sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
      a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d);
    } catch (e) { /* kein Ton auf diesem Gerät */ }
  }
  const sfx = {
    roll() { for (let i = 0; i < 6; i++) setTimeout(() => tone(200 + Math.random() * 400, 0.04, 'triangle', 0.04), i * 60); },
    hold() { tone(660, 0.05); },
    coin() { tone(988, 0.07, 'square', 0.04); setTimeout(() => tone(1319, 0.12, 'square', 0.04), 70); },
    hit() { tone(180, 0.25, 'sawtooth', 0.08, -120); },
    heal() { tone(523, 0.1, 'sine', 0.07); setTimeout(() => tone(784, 0.15, 'sine', 0.07), 90); },
    bust() { tone(300, 0.5, 'sawtooth', 0.07, -250); },
    win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.07), i * 140)); },
    tick() { tone(1200, 0.02, 'square', 0.02); },
  };

  /* ---------- Burgen ---------- */
  const panels = NAMES.map((name, i) => {
    const el = document.createElement('section');
    el.className = `player p${i}`; el.id = 'p' + i; el.style.setProperty('--c', COLORS[i]);
    el.innerHTML = `<div class="pname"></div><div class="wins"></div><div class="castle">${CASTLES[i]}</div><div class="bar"><i></i><b></b></div>
      <div class="stats"><div class="stat arm"><div class="v"></div><div class="l">🛡️<span class="w"> Rüstung</span></div></div><div class="stat gold"><div class="v"></div><div class="l">💰<span class="w"> Gold</span></div></div><div class="stat"><div class="v"></div><div class="l">🎲<span class="w"> Würfel</span></div></div></div>`;
    el.addEventListener('click', () => { if (mine() && g.n > 2 && R.setTarget(g, i)) { sfx.hold(); render(); } });
    $('#table').append(el);
    return el;
  });
  const nm = (i) => `<b style="color:${COLORS[i]}">${NAMES[i]}</b>`;

  function float(i, txt, col) {
    const el = document.createElement('div'); el.className = 'float'; el.textContent = txt; el.style.color = col;
    // Mehrere Meldungen auf einmal stapeln sich, statt übereinander zu liegen.
    el.style.top = 26 + 22 * panels[i].querySelectorAll('.float').length + '%';
    panels[i].append(el); setTimeout(() => el.remove(), 1300);
  }
  function bump(i, cls) { const c = panels[i].querySelector('.castle'); c.classList.remove('hit', 'heal'); void c.offsetWidth; c.classList.add(cls); }
  function log(html) { const d = document.createElement('div'); d.innerHTML = html; $('#log').prepend(d); while ($('#log').children.length > 6) $('#log').lastChild.remove(); }

  /** Zeigt, was die Regeln gemeldet haben. */
  function show(ev) {
    for (const e of ev) {
      if (e.t === 'hurt') {
        if (e.blocked) float(e.i, `🛡️ -${e.blocked}`, '#9fd3ff');
        if (e.n) { float(e.i, `❤️ -${e.n}`, '#ff6b6b'); bump(e.i, 'hit'); sfx.hit(); }
      } else if (e.t === 'heal') { if (e.n) { float(e.i, `❤️ +${e.n}`, '#58d68d'); bump(e.i, 'heal'); sfx.heal(); } }
      else if (e.t === 'armor') { if (e.n) float(e.i, `🛡️ +${e.n}`, '#9fd3ff'); }
      else if (e.t === 'gold') { if (e.n > 0) { float(e.i, `💰 +${e.n}`, '#ffc94a'); sfx.coin(); } else if (e.n < 0) float(e.i, `💰 ${e.n}`, '#ff6b6b'); }
      else if (e.t === 'die') { float(e.i, '🎲 +1', '#fff'); sfx.coin(); }
      else if (e.t === 'sabotage') { float(e.i, `🧨 -${e.n}`, '#ff9a3d'); bump(e.i, 'hit'); sfx.hit(); }
      else if (e.t === 'underdog') { float(e.i, '💰 +1 Trost', '#ffc94a'); log(`${nm(e.i)} hat am wenigsten Leben und bekommt 1💰 extra.`); }
      else if (e.t === 'bust') { sfx.bust(); float(e.i, '💀 Pleite!', '#fff'); log(`💀 ${nm(e.i)} ist pleite, der Wurf ist weg.`); }
      else if (e.t === 'fall') log(`🏚️ Die Burg von ${nm(e.i)} ist gefallen!`);
    }
  }

  /* ---------- Züge ---------- */
  /** Nach jeder Wirkung: anzeigen, dann Ende, Rauswurf oder weiter. */
  async function after(ev) {
    show(ev); busy = false; render();
    if (g.over) { finish(); return; }
    if (R.me(g).out) { busy = true; render(); await wait(1300); endTurn(); }
  }
  async function roll() {
    busy = true; sfx.roll();
    const l = R.roll(g); render(l);
    await wait(520);
    const ev = R.settle(g);
    await after(ev);
  }
  async function bank(what = null, won = true) {
    const c = R.counts(g), m = (f) => (what === f || what === 'all' ? (won ? 2 : 0) : 1), t = g.target, ev = R.bank(g, what, won ? 2 : 0), got = [];
    const val = (k) => (ev.find((e) => e.t === k) || { n: 0 }).n;
    if (c.shield * m('shield')) got.push(`+${val('armor')}🛡️`);
    if (c.coin * m('coin')) got.push(`+${val('gold')}💰`);
    if (c.sword * m('sword')) got.push(`${c.sword * m('sword')}⚔️ auf ${nm(t)}, ${val('hurt')} Schaden`);
    log(`${nm(g.cur)} kassiert: ${got.join(', ') || 'nichts'}${what ? ` (${BET_NAME[what]} ${won ? 'verdoppelt' : 'verzockt'})` : ''}`);
    await after(ev);
  }
  async function gamble(what) {
    busy = true; render();
    const won = R.flip(g), coin = $('#coin'), q = pace(), ms = 1600 * q;
    $('#coin .front').textContent = ICON[what]; $('#coinRes').textContent = '';
    coin.style.transition = 'none'; coin.style.transform = 'rotateY(0)'; open('#coinOv'); void coin.offsetWidth;
    coin.style.transition = `transform ${ms}ms cubic-bezier(.2,.8,.3,1)`; coin.style.transform = `rotateY(${won ? 1800 : 1980}deg)`;
    for (let i = 0; i < 12; i++) setTimeout(sfx.tick, i * ms / 15);
    await wait(ms + 100);
    $('#coinRes').innerHTML = won ? `<span class="good">${BET_NAME[what]} verdoppelt!</span>` : `<span class="bad">${what === 'all' ? 'Alles weg.' : BET_NAME[what] + ' weg.'}</span>`;
    if (won) sfx.win(); else sfx.bust();
    await wait(1100 * q); shut('#coinOv');
    await bank(what, won);
  }
  async function buy(k) {
    const t = g.target, me = nm(g.cur), before = g.players[t].armor, ev = R.buy(g, k), dealt = (ev.find((e) => e.t === 'hurt') || { n: 0 }).n;
    if (k === 'wheel') { await wheel(); return; }
    log({
      repair: `${me} repariert die Burg 🔨`, wall: `${me} baut eine Mauer 🧱`, arrows: `${me} schickt einen Pfeilhagel auf ${nm(t)} 🗡️ ${dealt} Schaden`,
      ballista: `${me} trifft ${nm(t)} mit der Balliste 🏹 ${dealt} Schaden`, sabotage: `${me} sabotiert ${nm(t)} 🧨 ${before} Rüstung weg`, die: `${me} kauft einen Würfel 🎲`,
    }[k]);
    if (k === 'wall') sfx.hold();
    await after(ev);
  }
  let angle = 0;
  async function wheel() {
    busy = true; render();
    const idx = R.spin(g), seg = 360 / FIELDS.length, q = pace(), ms = 3600 * q, w = $('#wheel');
    $('#wheelRes').textContent = ''; open('#wheelOv'); void w.offsetWidth;
    // Zeiger oben: Die Mitte von Feld idx liegt (idx + .5) * seg im Uhrzeigersinn.
    angle += 360 * 5 - (angle % 360) + 360 - (idx + 0.5) * seg + (Math.random() - 0.5) * seg * 0.7;
    w.style.transition = `transform ${ms}ms cubic-bezier(.12,.7,.15,1)`; w.style.transform = `rotate(${angle}deg)`;
    for (let t = 0; t < ms - 300; t += 60 + t * 0.12) setTimeout(sfx.tick, t);
    await wait(ms + 100);
    const [ic, txt] = FIELDS[idx];
    $('#wheelRes').textContent = `${ic} ${txt}`;
    await wait(1400 * Math.max(q, 0.75)); shut('#wheelOv');
    log(`${nm(g.cur)} dreht am Glücksrad: ${ic} ${txt}`);
    await after(R.land(g, idx));
  }
  function endTurn() {
    const ev = R.endTurn(g);
    busy = false; sfx.hold(); show(ev); render();
    if (isBot(g.cur)) botTurn();
  }
  async function botTurn() {
    const turn = g.turns, q = setup.bots > 1 ? 0.65 : 1;
    busy = true; render();
    await wait(700 * q);
    while (!g.over && g.turns === turn && !R.me(g).out) {
      const a = window.Bot.next(g);
      if (a.do === 'target') { R.setTarget(g, a.i); sfx.hold(); render(); await wait(450 * q); }
      if (a.do === 'roll') {
        g.dice.forEach((d, i) => { d.held = a.hold[i]; });
        if (a.hold.some(Boolean)) { sfx.hold(); render(); await wait(650 * q); }
        await roll(); await botPause(q, turn);
      }
      if (a.do === 'bank') { await bank(); await botPause(q, turn); }
      if (a.do === 'gamble') { await gamble(a.what); await botPause(q, turn); }
      if (a.do === 'buy') { await buy(a.k); await botPause(q, turn); }
      if (a.do === 'end') { endTurn(); return; }
    }
  }
  /** Zwischen zwei Schritten des Bots bleiben die Knöpfe gesperrt. */
  async function botPause(q, turn) { if (g.over || g.turns !== turn) return; busy = true; render(); await wait(850 * q); }

  function finish() {
    const w = g.winner; busy = true;
    if (w !== null) { wins[w]++; store.set(winKey(), wins); if (!isBot(w)) window.Bande.win(w); }
    const color = w === null ? 'var(--ink)' : COLORS[w];
    $('#winIcon').textContent = w === null ? '🏚️' : isBot(w) ? '🤖' : '👑';
    $('#winTitle').innerHTML = w === null ? (alone() ? 'Deine Burg ist gefallen' : 'Die Bots gewinnen') : alone() && w === 0 ? `<span style="color:${color}">Du gewinnst!</span>` : `<span style="color:${color}">${NAMES[w]}</span> gewinnt!`;
    const rounds = g.round === 1 ? 'einer Runde' : `${g.round} Runden`;
    $('#winText').textContent = w === null ? `Nach ${rounds} stehen nur noch Bots.` : `Letzte Burg nach ${rounds}. Siege bisher: ${wins.map((x, i) => `${NAMES[i]} ${x}`).join(', ')}.`;
    live(sleep(800)).then(() => { open('#winOv'); if (w === null || isBot(w)) sfx.bust(); else { sfx.win(); confetti(color); } });
  }
  function confetti(col) {
    for (let i = 0; i < 80; i++) {
      const c = document.createElement('div'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = [col, '#ffc94a', '#fff'][i % 3];
      c.style.animationDuration = 1.8 + Math.random() * 2 + 's'; c.style.animationDelay = Math.random() * 0.8 + 's';
      document.body.append(c); setTimeout(() => c.remove(), 5000);
    }
  }

  /* ---------- Anzeige ---------- */
  function hint() {
    const c = R.counts(g), t = NAMES[g.target];
    if (g.over) return 'Die Belagerung ist vorbei.';
    if (R.me(g).out) return 'Diese Burg ist gefallen.';
    if (isBot(g.cur)) return g.phase === 'roll' ? (g.n > 2 ? `Der Bot würfelt gegen ${t}.` : 'Der Bot würfelt.') : 'Der Bot ist auf dem Markt.';
    if (g.phase === 'shop') return g.n > 2 ? `Gib dein Gold aus. Ziel: ${t}` : 'Gib dein Gold aus, dann beende den Zug.';
    if (g.rolls === R.ROLLS) return g.n > 2 ? `Ziel: ${t}. Tippe eine Burg an, um es zu wechseln.` : 'Würfel los!';
    if (g.rolls === 0) return 'Kein Wurf mehr übrig: kassieren oder zocken.';
    return c.skull === R.bustAt(g.dice.length) - 1 ? 'Noch ein Totenkopf und du bist pleite!' : 'Würfel antippen und behalten, oder kassieren.';
  }
  function render(rolling = []) {
    const n = g.n, my = !busy && !g.over && !isBot(g.cur), cur = R.me(g);
    $('#table').className = `n${n}`;
    document.documentElement.style.setProperty('--pc', COLORS[g.cur]);
    $('#round').textContent = `Runde ${g.round}`;
    panels.forEach((el, i) => {
      const p = g.players[i]; el.hidden = !p; if (!p) return;
      const aim = n > 2 && i !== g.cur && !p.out && !g.over, v = el.querySelectorAll('.v');
      el.classList.toggle('active', i === g.cur && !g.over); el.classList.toggle('out', p.out);
      el.classList.toggle('target', aim && i === g.target); el.classList.toggle('aim', aim && my);
      el.querySelector('.pname').textContent = NAMES[i] + (p.bot ? ' 🤖' : '');
      el.querySelector('.wins').textContent = `Siege: ${wins[i]}`;
      v[0].textContent = p.armor; v[1].textContent = p.gold; v[2].textContent = p.dice;
      el.querySelector('.bar i').style.width = p.hp / g.maxHp * 100 + '%';
      el.querySelector('.bar b').textContent = n === 4 ? `❤️ ${p.hp}` : `❤️ ${p.hp} / ${g.maxHp}`;
      el.querySelector('.bar').classList.toggle('low', p.hp <= g.maxHp / 3);
    });
    $('#banner').textContent = alone() && !isBot(g.cur) ? 'Du bist dran' : `${NAMES[g.cur]} ist dran`;
    $('#sub').textContent = hint();

    const box = $('#dice'), many = g.dice.length > 7;
    box.style.setProperty('--n', many ? Math.ceil(g.dice.length / 2) : g.dice.length); $('.tray').classList.toggle('many', many);
    box.replaceChildren(...g.dice.map((d, i) => {
      const b = document.createElement('button');
      b.className = `die${d.f ? '' : ' blank'}${d.held ? ' held' : ''}${d.f === 'skull' ? ' skull' : ''}${rolling.includes(d) ? ' rolling' : ''}`;
      b.textContent = d.f ? ICON[d.f] : ''; b.setAttribute('aria-label', `Würfel ${i + 1}${d.f ? ': ' + FACE_NAME[d.f] : ''}`); b.setAttribute('aria-pressed', d.held);
      b.addEventListener('click', () => hold(i));
      return b;
    }));
    const c = R.counts(g), bust = R.bustAt(g.dice.length);
    $('#tally').innerHTML = `<span>⚔️ ${c.sword}</span><span>🛡️ ${c.shield}</span><span>💰 ${c.coin}</span><span class="${c.skull === bust - 1 ? 'danger' : ''}">💀 ${c.skull}/${bust}</span>`;
    $('#rollBtn').disabled = !my || !R.canRoll(g); $('#rollsLeft').textContent = `noch ${g.rolls}-mal`;
    $('#bankBtn').disabled = !my || !R.canBank(g);
    $$('[data-gamble]').forEach((b) => { b.disabled = !my || !R.canGamble(g, b.dataset.gamble); });
    $$('[data-buy]').forEach((b) => { b.disabled = !my || !R.canBuy(g, b.dataset.buy); });
    $('#endBtn').disabled = !my || g.phase !== 'shop' || cur.out;
  }

  /* ---------- Bedienung ---------- */
  const open = (id) => $(id).classList.add('show'), shut = (id) => $(id).classList.remove('show');
  function hold(i) { if (mine() && R.canHold(g, i)) { g.dice[i].held = !g.dice[i].held; sfx.hold(); render(); } }
  const doRoll = () => { if (mine() && R.canRoll(g)) roll(); };
  const doBank = () => { if (mine() && R.canBank(g)) bank(); };
  const doGamble = (what) => { if (mine() && R.canGamble(g, what)) gamble(what); };
  const doBuy = (k) => { if (mine() && R.canBuy(g, k)) buy(k); };
  const doEnd = () => { if (mine() && g.phase === 'shop') endTurn(); };
  $('#rollBtn').addEventListener('click', doRoll);
  $('#bankBtn').addEventListener('click', doBank);
  $$('[data-gamble]').forEach((b) => b.addEventListener('click', () => doGamble(b.dataset.gamble)));
  $$('[data-buy]').forEach((b) => b.addEventListener('click', () => doBuy(b.dataset.buy)));
  $('#endBtn').addEventListener('click', doEnd);

  /* ---------- Neues Spiel ---------- */
  /* Dieselben Schlüssel wie im alten Dice Siege, damit die Siege von dort weiterzählen. */
  const winKey = () => (setup.bots ? `diceSiegeWins-${setup.humans}-${setup.bots}` : setup.humans === 2 ? 'diceSiegeWins' : `diceSiegeWins${setup.humans}`);
  function start() {
    match++; busy = false; paused = false;
    ['#setupOv', '#winOv', '#coinOv', '#wheelOv'].forEach(shut); $('#log').replaceChildren(); $$('.float,.confetti').forEach((x) => x.remove());
    g = R.newGame(Array.from({ length: setup.humans + setup.bots }, (_, i) => i >= setup.humans));
    const w = store.get(winKey(), null); wins = Array.isArray(w) && w.length === g.n ? w : Array(g.n).fill(0);
    log(`Die Belagerung beginnt. ${nm(0)} fängt an.`); render();
  }
  function seg(id, values, key, ok) {
    $(id).replaceChildren(...values.map((v) => {
      const b = document.createElement('button'); b.textContent = v; b.setAttribute('aria-pressed', pick[key] === v); b.disabled = !ok(v);
      b.addEventListener('click', () => { pick[key] = v; fit(); sfx.hold(); drawSetup(); });
      return b;
    }));
  }
  let pick = { ...setup };
  /** Zwei bis vier Burgen: Die Zahl der Bots richtet sich nach den Menschen. */
  function fit() { pick.bots = Math.min(4 - pick.humans, Math.max(pick.humans === 1 ? 1 : 0, pick.bots)); }
  function drawSetup() {
    seg('#humans', [1, 2, 3, 4], 'humans', () => true);
    seg('#bots', [0, 1, 2, 3], 'bots', (v) => pick.humans + v >= 2 && pick.humans + v <= 4);
    $('#seats').innerHTML = Array.from({ length: pick.humans + pick.bots }, (_, i) => `<span style="color:${COLORS[i]}"><i>${CASTLES[i]}</i>${NAMES[i]}${i >= pick.humans ? ' 🤖' : ''}</span>`).join('');
  }
  function openSetup() {
    const running = g && !g.over;
    shut('#winOv'); pick = { ...setup }; fit(); drawSetup();
    $('#resumeBtn').hidden = !running; $('#goBtn').textContent = running ? 'Neues Spiel' : "Los geht's"; $('#rules').open = !!running;
    if (running) paused = true;
    open('#setupOv');
  }
  function resume() { if (g && !g.over) { shut('#setupOv'); paused = false; } }
  $('#goBtn').addEventListener('click', () => { sfx.coin(); setup = { ...pick }; store.set('diceSiegeSetup', setup); start(); });
  $('#resumeBtn').addEventListener('click', resume);
  $('#helpBtn').addEventListener('click', () => { if (!$('.overlay.show')) openSetup(); });
  $('#againBtn').addEventListener('click', start);
  $('#otherBtn').addEventListener('click', openSetup);

  /* ---------- App ---------- */
  /* Wer mitten im Spiel geht, verliert die Partie. Deshalb fragt der Knopf nach. */
  let sure;
  const inGame = () => g && !g.over && (g.turns > 1 || g.rolls < R.ROLLS);
  $('#backBtn').addEventListener('click', (e) => {
    e.preventDefault();
    const b = $('#backBtn');
    if (!inGame() || b.classList.contains('sure')) { window.Bande.home(); return; }
    b.classList.add('sure'); b.textContent = 'Beenden?';
    clearTimeout(sure); sure = setTimeout(() => { b.classList.remove('sure'); b.textContent = '‹ Spiele'; }, 2500);
  });
  window.Bande.onPause((p) => { paused = p || $('#setupOv').classList.contains('show'); });

  function toggleSound() { sound = !sound; $('#soundBtn').textContent = sound ? '🔊' : '🔇'; }
  function toggleFull() {
    const d = document, el = d.documentElement, full = d.fullscreenElement || d.webkitFullscreenElement;
    const r = (full ? d.exitFullscreen || d.webkitExitFullscreen : el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(full ? d : el);
    if (r && r.catch) r.catch(() => {});
  }
  if (window.Bande.inApp) $('#fsBtn').hidden = true; // die App ist schon im Vollbild
  $('#soundBtn').addEventListener('click', toggleSound);
  $('#fsBtn').addEventListener('click', toggleFull);
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'f') toggleFull();
    else if (k === 'm') toggleSound();
    else if (k === 'escape') resume();
    else if (k === 'h') { if ($('#setupOv').classList.contains('show')) resume(); else if (!$('.overlay.show')) openSetup(); }
    else if (!mine()) return;
    else if (k === ' ') { e.preventDefault(); doRoll(); }
    else if (k === 'enter') { e.preventDefault(); if (g.phase === 'roll') doBank(); else doEnd(); }
    else if ({ z: 1, x: 1, c: 1, v: 1 }[k]) doGamble({ z: 'sword', x: 'shield', c: 'coin', v: 'all' }[k]);
    else if (k === 'n') doEnd();
    else if (k === 'g' && g.n > 2) { let i = R.nextAlive(g, g.target); if (i === g.cur) i = R.nextAlive(g, i); if (R.setTarget(g, i)) { sfx.hold(); render(); } }
    else if (/^[0-9]$/.test(k)) hold(k === '0' ? 9 : +k - 1);
    else { const b = { q: 'repair', w: 'wall', e: 'arrows', r: 'ballista', t: 'sabotage', y: 'die', u: 'wheel' }[k]; if (b) doBuy(b); }
  });

  $('#wheel').style.background = `conic-gradient(${FIELDS.map((f, i) => `${f[2]} ${i * 30}deg ${(i + 1) * 30}deg`).join(',')})`;
  $('#wheel').innerHTML = FIELDS.map((f, i) => { const a = ((i + 0.5) * 30 - 90) * Math.PI / 180; return `<span style="left:${50 + 37 * Math.cos(a)}%;top:${50 + 37 * Math.sin(a)}%">${f[0]}</span>`; }).join('');

  /* Start: Die App sagt, wie viele Menschen mitspielen. Mehrere legen gleich los, sobald das Spiel hier schon einmal lief.
     Wer allein ist, wählt vorher die Bots. */
  const last = store.get('diceSiegeSetup', null), known = last && last.humans >= 1 && last.bots >= 0 && last.humans + last.bots <= 4;
  if (known) setup = { humans: last.humans, bots: last.bots };
  if (window.Bande.players) setup = { humans: window.Bande.players, bots: known && last.humans === window.Bande.players ? last.bots : 0 };
  pick = { ...setup }; fit(); setup = { ...pick };
  start(); // der Tisch steht schon hinter der Auswahl bereit
  if (!(known && window.Bande.players > 1)) { g = null; openSetup(); if (!known) $('#rules').open = true; }
  window.diceSiege = { get g() { return g; }, get busy() { return busy; } }; // für die Tests
}
