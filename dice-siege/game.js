/* Dice Siege, Anzeige und Ablauf. Regeln: rules.js, Bot: bot.js, Zeichnungen: art.js, Töne: sound.js. */
{
  const R = window.Rules, A = window.Art, { TEAM, icon } = A, play = window.Sound.play;
  const $ = (q) => document.querySelector(q);
  const SAVE = 'diceSiegeSave', CONF = 'diceSiegeConf', DONE = 'diceSiegeDragons';
  const store = {
    get(k, d = null) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } },
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FACE = { sword: ['Schwert', 'Schwerter'], shield: ['Schild', 'Schilde'], coin: ['Münze', 'Münzen'], skull: ['Totenkopf', 'Totenköpfe'] };
  const SHOP = { repair: ['hammer', 'Reparieren', '+3 Leben'], wall: ['wall', 'Mauer', '+2 Rüstung'], arrows: ['arrows', 'Pfeilhagel', '2 Schaden'], ballista: ['ballista', 'Balliste', '4 durch Rüstung'], sabotage: ['bomb', 'Sabotage', 'Rüstung weg'], die: ['die', 'Würfel', '+1 für immer'], wheel: ['wheel', 'Glücksrad', 'Glück oder Pech'] };
  const LORD = { blech: 'shield', geiz: 'coin', wut: 'sword', fortuna: 'clover', bruch: 'skull', salbe: 'heart', finger: 'mask', eile: 'glass' };
  const NEWS = { market: 'coins', fog: 'wind', moon: 'moon', rage: 'sword', curse: 'skull', rain: 'coin', storm: 'bolt', feast: 'heart' };
  /* Reihenfolge wie Rules.WHEEL */
  const FIELDS = [
    ['coins', 'Jackpot! 8 Gold', '#ffc93c'], ['wind', 'Nichts. Der Wind lacht dich aus.', '#8f78b8'], ['fire', 'Feuerball! 5 Schaden am Ziel', '#ffb38a'], ['wall', 'Steinmauer! 3 Rüstung', '#f6e3bb'],
    ['bomb', 'Rohrkrepierer! 3 Schaden an dir', '#c9a7f5'], ['mask', 'Dieb! 3 Gold vom Ziel geklaut', '#8fe0b5'], ['quake', 'Erdbeben! 3 Schaden für alle', '#ffd9b0'], ['heart', 'Segen! 4 Leben', '#ffc2dd'],
    ['purse', 'Bankrott! Dein ganzes Gold ist weg', '#6b5a7c'], ['bolt', 'Blitz! 2 Schaden am Ziel', '#8fb8ff'], ['die', 'Glückswürfel! Ein Würfel mehr', '#fff3dc'], ['meteor', 'Meteor! 7 Schaden am Ziel', '#ff9a8a'],
  ];

  let g = null, view = null, conf = { humans: 2, bots: 0, brain: 'normal', mode: 'siege', level: 0, sound: true, seen: false, ...store.get(CONF) };
  let busy = true, paused = false, fast = false, match = 0, lords = [], picked = false, log = [];

  /* ---------- Zeit ---------- */
  /* Ein Versprechen aus einer abgebrochenen Partie wird nie eingelöst, so endet ihr Ablauf von selbst. */
  const live = (p) => { const m = match; return new Promise((ok) => p.then((v) => m === match && ok(v))); };
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  /** Mehreren Bots hintereinander zuzusehen soll nicht dauern. */
  const hurry = () => (fast ? 0.22 : g && isBot(g.cur) && g.players.filter((p) => p.bot && !p.out && !p.dragon).length > 1 ? 0.6 : 1);
  const wait = (ms) => live((async () => { await sleep(ms * hurry()); while (paused) await sleep(100); })());
  const isBot = (i) => g.players[i].bot;
  const solo = () => g.players.filter((p) => !p.bot).length === 1;
  const mine = () => g && !busy && !paused && !g.over && !isBot(g.cur) && $('#veil').hidden && $('#stage').hidden;
  const who = (i) => (i === g.n ? R.DRAGONS[g.level].name : TEAM[i].name), tag = (i) => (i === g.n ? `<b>${who(i)}</b>` : `<b class="t${i}">${who(i)}</b>`);
  const lordOf = (i) => R.LORDS[g.players[i].lord];

  /* ---------- Szene ---------- */
  /** Was gerade zu sehen ist. Eilt den Regeln hinterher, damit Treffer erst zählen, wenn das Geschoss ankommt. */
  function sync() { view = { cur: g.cur, round: g.round, event: g.event, p: g.players.map(({ hp, max, armor, gold, dice, out }) => ({ hp, max, armor, gold, dice, out })) }; }
  function castleCard(i) {
    const p = view.p[i], on = i === view.cur && !g.over, aim = !on && !p.out && g.mode === 'siege' && i === g.target && !g.over, ally = g.mode === 'dragon' && i === g.ally && i !== g.cur && !p.out, bot = g.players[i].bot;
    const can = mine() && !p.out && (g.mode === 'dragon' ? alive() > 1 : i !== g.cur && g.n > 2);
    return `<button class="spot t${i}${on ? ' on' : ''}${p.out ? ' out' : ''}${aim ? ' aim' : ''}${can ? ' can' : ''}" data-i="${i}" aria-label="${who(i)}: ${p.out ? 'gefallen' : `${p.hp} Leben, ${p.armor} Rüstung, ${p.gold} Gold, ${p.dice} Würfel`}">
      <span class="art">${A.castle(i, A.stateOf(p), on ? 'angry' : '')}${aim ? icon('aim', 'mark') : ally ? icon('shield', 'mark') : ''}</span>
      <span class="plate"><span class="name">${g.players[i].lord ? icon(LORD[g.players[i].lord]) : ''}${who(i)}${bot ? '<i>Bot</i>' : ''}</span><span class="hp${p.hp <= p.max / 3 ? ' low' : ''}"><i style="width:${p.hp / p.max * 100}%"></i><b>${p.hp}</b></span>
      <span class="stats"><span>${icon('shield')}${p.armor}</span><span>${icon('coin')}${p.gold}</span><span>${icon('die')}${p.dice}</span></span></span></button>`;
  }
  const alive = () => R.alive(g).length;
  function planText(p, all = [p.i]) {
    const at = all.filter((i) => i !== undefined).map(tag).join(' ');
    return { fire: ['fire', `${p.n} Feuer auf ${at}`], bite: ['claw', `${p.n} durch die Rüstung von ${at}`], sweep: ['wind', `${p.n} für alle`], scales: ['scales', `Panzert sich: +${p.n}`], nap: ['nap', `Schläft: +${p.n} Leben`] }[p.do];
  }
  /** Gleiche Angriffe auf mehrere Burgen stehen in einer Zeile. */
  function plans(b) { const m = {}; b.plans.forEach((p) => (m[p.do + p.n] = m[p.do + p.n] || []).push(p)); return Object.values(m); }
  function drawScene() {
    const b = R.boss(g), box = $('#boss'); box.hidden = !b;
    $('#scene').className = `n${g.n}${b ? ' hunt' : ''}`;
    if (b) {
      const v = view.p[g.n];
      box.innerHTML = `<span class="art">${A.dragon(g.level, v.hp <= v.max / 3)}</span><span class="plate"><span class="name">${who(g.n)}</span><span class="hp"><i style="width:${v.hp / v.max * 100}%"></i><b>${v.hp}${v.armor ? ` + ${v.armor} Panzer` : ''}</b></span><span class="plan"><em>Am Rundenende:</em>${plans(b).map((all) => { const [i, t] = planText(all[0], all.map((p) => p.i)); return `<span>${icon(i)}<span>${t}</span></span>`; }).join('')}</span></span>`;
    }
    $('#castles').innerHTML = Array.from({ length: g.n }, (_, i) => castleCard(i)).join('');
    $('#round').innerHTML = g.mode === 'siege' && view.round >= R.FURY ? `Runde ${view.round} <small>Die Mauern bröckeln</small>` : `Runde ${view.round}`;
    const n = $('#news'); n.hidden = !view.event; if (view.event) n.innerHTML = `${icon(NEWS[view.event])}${R.NEWS[view.event].name}`;
  }
  const spot = (i) => (i === g.n ? $('#boss') : $(`#castles [data-i="${i}"]`));
  /** Mitte der gezeichneten Burg. Sie steht unten in ihrem Feld und füllt es nicht immer aus. */
  function middle(i) {
    const e = spot(i) && spot(i).querySelector('.art'); if (!e) return null;
    const r = e.getBoundingClientRect(), high = i === g.n ? r.height : Math.min(r.height, r.width * 0.92);
    return { x: r.left + r.width / 2, y: r.bottom - high / 2, high };
  }
  function shake(i, cls) { const e = spot(i) && spot(i).querySelector('.art'); if (e) { e.classList.remove('hit', 'glow'); void e.offsetWidth; e.classList.add(cls); } }
  function float(i, text, cls = '') {
    const m = middle(i); if (!m) return;
    const n = document.querySelectorAll(`.float[data-i="${i}"]`).length, e = document.createElement('div');
    e.className = 'float ' + cls; e.dataset.i = i; e.innerHTML = text; e.style.left = m.x + 'px'; e.style.top = m.y - m.high * 0.2 + n * 27 + 'px';
    document.body.append(e); setTimeout(() => e.remove(), 1350);
  }
  /** Lässt Geschosse von Burg a nach Burg b fliegen. */
  async function fly(a, b, id, n = 1) {
    const s = middle(a), t = middle(b); if (!s || !t || calm) { await wait(150); return; }
    const { x, y } = s, dx = t.x - x, dy = t.y - y, ms = 420 * Math.max(0.5, hurry());
    play(id === 'fire' ? 'fire' : 'shoot');
    for (let k = 0; k < n; k++) {
      const e = document.createElement('div'); e.className = 'shot'; e.innerHTML = icon(id); e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e);
      const up = -60 - Math.random() * 30, off = (k - (n - 1) / 2) * 13;
      e.animate([{ transform: 'translate(-50%,-50%) scale(.6)' }, { transform: `translate(calc(-50% + ${dx / 2 + off}px), calc(-50% + ${dy / 2 + up}px)) scale(1.15) rotate(200deg)`, offset: 0.5 }, { transform: `translate(calc(-50% + ${dx + off}px), calc(-50% + ${dy}px)) scale(.9) rotate(400deg)` }], { duration: ms, delay: k * 55, easing: 'ease-in', fill: 'both' });
      setTimeout(() => e.remove(), ms + k * 55 + 30);
    }
    await wait(420 + (n - 1) * 40);
  }
  let toastOut;
  function toast(html, ms = 1700) {
    const e = $('#toast'); e.innerHTML = html; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show');
    clearTimeout(toastOut); toastOut = setTimeout(() => e.classList.remove('show'), fast ? ms * 0.45 : ms);
  }

  /* ---------- Hof und Pult ---------- */
  function hint() {
    const t = who(g.target), bust = R.bust(g), c = R.counts(g);
    if (g.over) return 'Die Belagerung ist vorbei.';
    if (R.me(g).out) return 'Diese Burg ist gefallen.';
    if (isBot(g.cur)) return `${who(g.cur)} ${g.phase === 'roll' ? 'würfelt' : 'ist auf dem Markt'}.`;
    if (g.phase === 'shop') return g.mode === 'dragon' ? (g.ally === g.cur ? 'Gib dein Gold aus.' : `Mauer und Reparatur gehen an ${who(g.ally)}.`) : g.n > 2 ? `Gib dein Gold aus. Ziel: ${t}` : 'Gib dein Gold aus.';
    if (R.fresh(g)) return g.mode === 'dragon' ? (alive() > 1 ? (g.ally === g.cur ? 'Tippe an, wen deine Schilde schützen.' : `Deine Schilde schützen ${who(g.ally)}.`) : 'Der Drache sagt an, was er vorhat.') : g.n > 2 ? `Ziel: ${t}. Tippe eine andere Burg an, um zu wechseln.` : 'Würfel los!';
    if (!R.canRoll(g)) return 'Kein Wurf mehr: kassieren oder zocken.';
    return c.skull === bust - 1 ? 'Noch ein Totenkopf und du bist pleite!' : 'Tippe Würfel an, die liegen bleiben sollen.';
  }
  function drawYard(rolling = []) {
    const n = g.dice.length, c = R.counts(g), bust = R.bust(g), can = mine();
    $('#hint').textContent = hint();
    $('#skulls').innerHTML = R.fresh(g) || g.phase !== 'roll' ? '' : `${icon('skull')}${c.skull} von ${bust}`; $('#skulls').className = c.skull === bust - 1 ? 'near' : c.skull >= bust ? 'near' : '';
    const box = $('#dice'); box.className = n > 7 ? 'two' : n > 5 ? 'mid' : ''; box.style.setProperty('--n', n > 7 ? Math.ceil(n / 2) : n);
    box.innerHTML = g.dice.map((d, i) => `<button class="die${d.f ? ' ' + d.f : ' blank'}${d.held ? ' held' : ''}${rolling.includes(d) ? ' rolling' : ''}" data-d="${i}" aria-label="Würfel ${i + 1}${d.f ? ': ' + FACE[d.f][0] : ''}" aria-pressed="${d.held}" ${can && R.canHold(g, i) ? '' : 'tabindex="-1"'}>${d.f ? icon(d.f) : ''}</button>`).join('');
  }
  const amounts = (y, cls = '') => `<span class="gain ${cls}">${['sword', 'shield', 'coin'].filter((f) => y[f]).map((f) => `<span>${icon(f)}${y[f]}</span>`).join('') || 'nichts'}</span>`;
  const COMBO = ['', '', '', 'Dreier', 'Vierer', 'Fünfer'];
  function drawDesk() {
    const d = $('#desk'), p = R.me(g), i = g.cur; d.className = `t${i}`;
    const title = `<h2>${solo() && !p.bot ? 'Du bist dran' : `${who(i)} ist dran`}</h2>`;
    if (!mine()) {
      const watch = p.bot && !g.over && g.players.some((x) => !x.bot);
      d.innerHTML = `<div class="head">${title}${watch ? `<button class="plain" id="fast" aria-pressed="${fast}">${fast ? 'Normales Tempo' : 'Vorspulen'}</button>` : ''}</div><ul class="log">${log.map((x) => `<li>${x}</li>`).join('')}</ul>`;
      return;
    }
    if (g.phase === 'shop') {
      d.innerHTML = `<div class="shop">${Object.entries(SHOP).map(([k, [ic, name, text]]) => `<button class="item" data-buy="${k}" ${R.canBuy(g, k) ? '' : 'disabled'}>${icon(ic)}<b>${name}</b><small>${text}</small><span class="price">${R.cost(g, k)}${icon('coin')}</span></button>`).join('')}<button class="item end" data-end><b>Zug beenden</b><small>${p.gold} Gold bleibt</small></button></div>`;
      return;
    }
    if (R.fresh(g)) {
      const l = lordOf(i);
      d.innerHTML = `<div class="head">${title}</div>${l ? `<p class="lord">${icon(LORD[p.lord])}<span><b>${l.full}.</b> ${l.text}</span></p>` : ''}<button class="go big" data-roll>${icon('die')}Würfeln</button>`;
      return;
    }
    const y = R.yields(g), c = R.counts(g), kombo = ['sword', 'shield', 'coin'].filter((f) => c[f] >= 3).map((f) => `${c[f] > 5 ? 'Sechser' : COMBO[c[f]]} ${FACE[f][1]}: +${R.combo(c[f])}`);
    d.innerHTML = `<div class="pair"><button class="go" data-roll ${R.canRoll(g) ? '' : 'disabled'}>${icon('die')}Würfeln<small>noch ${g.rolls}-mal</small></button><button class="go bank" data-bank>Kassieren${amounts(y)}</button></div>
      <div class="bets"><p>${kombo.length ? `<b class="kombo">${kombo.join(', ')}</b>` : ''}<span>Doppelt oder nichts${R.luck(g) > 0.5 ? ` (${Math.round(R.luck(g) * 100)} %)` : ''}:</span></p><div>${['sword', 'shield', 'coin'].map((f) => `<button class="bet" data-bet="${f}" ${R.canGamble(g, f) ? '' : 'disabled'} aria-label="${FACE[f][1]} verdoppeln">${icon(f)}<b>${y[f] ? `${y[f]} ▸ ${y[f] * 2}` : '0'}</b></button>`).join('')}<button class="bet all" data-bet="all" ${R.canGamble(g, 'all') ? '' : 'disabled'}><b>Alles</b></button></div></div>`;
  }
  function draw(rolling) { drawScene(); drawYard(rolling); drawDesk(); }
  function say(t) { log = [t, ...log].slice(0, 4); if (!mine()) drawDesk(); }
  function save() { store.set(SAVE, g && !g.over ? { g: { ...g, rng: undefined }, conf } : null); }

  /* ---------- Ereignisse abspielen ---------- */
  async function show(ev, shot = 'sword') {
    for (const e of ev) {
      const v = e.i === undefined ? null : view.p[e.i];
      if (e.t === 'turn') { view.cur = e.i; if (!isBot(e.i)) fast = false; drawScene(); drawDesk(); }
      else if (e.t === 'dragon') {
        const p = e.plan, t = planText(p)[1]; play('roar'); shake(g.n, 'glow'); toast(`<b>${who(g.n)}</b>${t.replace(/<[^>]+>/g, '')}`, 1700); await wait(650);
        if (p.do === 'fire') await fly(g.n, p.i, 'fire', 3);
        if (p.do === 'bite') await fly(g.n, p.i, 'claw');
        shot = null;
      } else if (e.t === 'hurt') {
        if (shot && e.i !== view.cur && (e.n || e.blocked)) await fly(view.cur, e.i, shot, shot === 'sword' ? Math.min(5, e.n + e.blocked) : 1);
        v.armor -= e.blocked; v.hp -= e.n; drawScene();
        if (e.blocked) { float(e.i, `${icon('shield')}−${e.blocked}`, 'cool'); play('block'); }
        if (e.n) { float(e.i, `${icon('heart')}−${e.n}`, 'bad'); shake(e.i, 'hit'); play('hit', e.n); if (e.n >= 6 && navigator.vibrate) try { navigator.vibrate(60); } catch (x) { /* egal */ } }
        await wait(e.n ? 330 : 200);
      } else if (e.t === 'heal') { if (e.n) { v.hp += e.n; drawScene(); float(e.i, `${icon('heart')}+${e.n}`, 'good'); shake(e.i, 'glow'); play('heal'); await wait(230); } }
      else if (e.t === 'armor') { if (e.n) { v.armor += e.n; drawScene(); float(e.i, `${icon('shield')}${e.n > 0 ? '+' : '−'}${Math.abs(e.n)}`, 'cool'); play('armor'); await wait(230); } }
      else if (e.t === 'gold') { if (e.n) { v.gold += e.n; drawScene(); float(e.i, `${icon('coin')}${e.n > 0 ? '+' : '−'}${Math.abs(e.n)}`, e.n > 0 ? 'gold' : 'bad'); play('coin'); await wait(230); } }
      else if (e.t === 'die') { v.dice++; drawScene(); float(e.i, `${icon('die')}+1`, 'gold'); play('combo'); await wait(250); }
      else if (e.t === 'sabotage') { await fly(view.cur, e.i, 'bomb'); v.armor = 0; drawScene(); float(e.i, `${icon('shield')}−${e.n}`, 'bad'); shake(e.i, 'hit'); play('hit', 4); await wait(300); }
      else if (e.t === 'underdog') { v.gold++; float(e.i, `${icon('coin')}+1 Trost`, 'gold'); say(`${tag(e.i)} hat am wenigsten Leben und bekommt 1 Gold extra.`); }
      else if (e.t === 'bust') { play('bust'); float(e.i, 'Pleite!', 'bad'); toast('<b>Pleite!</b>Zu viele Totenköpfe, der Wurf ist weg.', 1500); say(`${tag(e.i)} ist pleite, der Wurf ist weg.`); await wait(450); }
      else if (e.t === 'news') { view.round = g.round; view.event = g.event; drawScene(); play('news'); toast(`<b>${icon(NEWS[e.id])}${R.NEWS[e.id].name}</b>${R.NEWS[e.id].text}`, 2400); say(`Der Herold ruft: ${R.NEWS[e.id].name}.`); await wait(1500); }
      else if (e.t === 'fury') { view.round = g.round; drawScene(); play('fall'); toast(`<b>Die Mauern bröckeln</b>Jede Burg verliert ${e.n} Leben, nächste Runde mehr.`, 2000); shot = null; await wait(900); }
      else if (e.t === 'fall') { v.out = true; drawScene(); shake(e.i, 'hit'); play('fall'); toast(`<b>${who(e.i)} ist gefallen</b>`, 1700); say(`Die Burg von ${tag(e.i)} ist gefallen.`); await wait(1000); }
      else if (e.t === 'slain') { play('roar'); drawScene(); shake(g.n, 'hit'); await wait(700); }
    }
  }

  /* ---------- Züge ---------- */
  /** Nach jeder Wirkung: anzeigen, dann Ende, Rauswurf oder weiter. */
  async function after(ev, shot) {
    busy = true; await show(ev, shot); sync();
    if (g.over) { draw(); finish(); return; }
    if (R.me(g).out) { draw(); await wait(700); endTurn(); return; }
    if (isBot(g.cur)) { draw(); return; }
    busy = false; save(); draw();
  }
  async function roll() {
    busy = true; play('roll'); const l = R.roll(g); draw(l); await wait(520);
    const c = R.counts(g), best = Math.max(c.sword, c.shield, c.coin), ev = R.settle(g);
    if (!ev.length && best >= 4 && g.rolls < 2) play('combo');
    drawYard(); await after(ev);
  }
  async function bank(what = null, mult = 1) {
    busy = true; const y = R.yields(g), m = (f) => y[f] * (what === f || what === 'all' ? mult : 1), t = g.target, a = g.ally, me = tag(g.cur);
    const got = [m('sword') && `${m('sword')} Schaden gegen ${tag(t)}`, m('shield') && `${m('shield')} Rüstung${a !== g.cur ? ` für ${tag(a)}` : ''}`, m('coin') && `${m('coin')} Gold`].filter(Boolean);
    say(`${me} kassiert ${got.join(', ') || 'nichts'}.`);
    const ev = R.bank(g, what, mult); drawYard(); drawDesk(); await after(ev);
  }
  async function bet(what) {
    busy = true; const won = R.flip(g), y = R.yields(g), box = $('#stage'); drawDesk();
    const front = what === 'all' ? icon('coins') : icon(what);
    box.innerHTML = `<h2>Doppelt oder nichts</h2><div class="flipper"><div>${front}<b>×2</b></div><div class="back">${icon('wind')}</div></div><p></p>`; box.hidden = false;
    const coin = box.querySelector('.flipper'), ms = Math.max(500, 1500 * hurry());
    coin.animate([{ transform: 'translateY(0) rotateX(0)' }, { transform: `translateY(-90px) rotateX(${won ? 900 : 990}deg)`, offset: 0.45 }, { transform: `translateY(0) rotateX(${won ? 1800 : 1980}deg)` }], { duration: calm ? 200 : ms, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'forwards' });
    for (let k = 0; k < 8; k++) setTimeout(() => play('tick'), k * ms / 9);
    await live(sleep(ms + 80)); while (paused) await wait(50);
    box.querySelector('p').textContent = won ? (what === 'all' ? 'Alles verdoppelt!' : `${y[what] * 2} ${FACE[what][1]}!`) : what === 'all' ? 'Alles weg.' : `${FACE[what][1]} weg.`; box.className = won ? 'won' : 'lost'; play(won ? 'win' : 'bust');
    await wait(1000); box.hidden = true; box.className = '';
    say(`${tag(g.cur)} zockt um ${what === 'all' ? 'alles' : FACE[what][1]}: ${won ? 'verdoppelt' : 'verloren'}.`);
    await bank(what, won ? 2 : 0);
  }
  async function buy(k) {
    busy = true; const t = tag(g.target), a = g.ally === g.cur ? '' : ` bei ${tag(g.ally)}`, ev = R.buy(g, k); view.p[g.cur].gold = g.players[g.cur].gold;
    if (k === 'wheel') { await wheel(); return; }
    say(`${tag(g.cur)} ${{ repair: `repariert${a}`, wall: `baut eine Mauer${a}`, arrows: `schickt einen Pfeilhagel auf ${t}`, ballista: `feuert die Balliste auf ${t}`, sabotage: `sabotiert die Rüstung von ${t}`, die: 'kauft einen Würfel' }[k]}.`);
    await after(ev, k);
  }
  let angle = 0;
  async function wheel() {
    const idx = R.spin(g), seg = 360 / FIELDS.length, box = $('#stage'), ms = calm ? 300 : Math.max(900, 3000 * hurry());
    drawDesk();
    const pt = (r, a) => `${(r * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(-r * Math.cos(a * Math.PI / 180)).toFixed(1)}`;
    box.innerHTML = `<h2>Glücksrad</h2><div class="wheel"><i></i><svg viewBox="-110 -110 220 220"><circle r="108" fill="${A.INK}"/><circle r="103" fill="#c98500"/><g id="rim">${FIELDS.map((f, i) => `<path d="M0 0L${pt(96, i * seg)}A96 96 0 0 1 ${pt(96, (i + 1) * seg)}z" fill="${f[2]}" stroke="${A.INK}" stroke-width="1.5"/><g transform="rotate(${(i + 0.5) * seg}) translate(0 -72)"><svg x="-15" y="-15" width="30" height="30" viewBox="0 0 24 24">${A.ICON[f[0]]}</svg></g>`).join('')}</g><circle r="17" fill="${A.INK}"/><circle r="9" fill="${A.GOLD}"/></svg></div><p></p>`; box.hidden = false;
    // Zeiger oben: Die Mitte von Feld idx liegt (idx + .5) * seg im Uhrzeigersinn.
    const from = angle % 360; angle = 360 * 5 + 360 - (idx + 0.5) * seg + (Math.random() - 0.5) * seg * 0.7;
    const an = box.querySelector('#rim').animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${angle}deg)` }], { duration: ms, easing: 'cubic-bezier(.12,.7,.15,1)', fill: 'forwards' });
    box.onclick = () => an.updatePlaybackRate(4);
    for (let k = 0; k < ms * 0.9; k += 50 + k * 0.1) setTimeout(() => play('tick'), k);
    await live(an.finished.catch(() => {})); while (paused) await wait(50);
    const [ic, text] = FIELDS[idx], bad = ['bomb', 'purse', 'wind'].includes(ic); box.querySelector('p').textContent = text; box.className = bad ? 'lost' : 'won'; play(bad ? 'bust' : 'win');
    await wait(1250); box.hidden = true; box.className = ''; box.onclick = null;
    say(`${tag(g.cur)} dreht am Glücksrad: ${text}`);
    await after(R.land(g, idx), ['fire', 'bolt', 'meteor'].includes(ic) ? ic : null);
  }
  async function endTurn() {
    busy = true; const ev = R.endTurn(g); drawDesk(); await show(ev, null); sync();
    if (g.over) { draw(); finish(); return; }
    save();
    if (isBot(g.cur)) { draw(); botTurn(); return; }
    if (!solo()) play('turn');
    busy = false; draw();
  }
  async function botTurn() {
    const turn = g.turns, going = () => !g.over && g.turns === turn && !R.me(g).out;
    await wait(420);
    while (going()) {
      g.brain = conf.brain; const a = window.Bot.next(g);
      if (a.do === 'target') { R.setTarget(g, a.i); play('hold'); drawScene(); await wait(360); }
      if (a.do === 'roll') {
        g.dice.forEach((d, i) => { d.held = a.hold[i]; });
        if (a.hold.some(Boolean)) { play('hold'); drawYard(); await wait(480); }
        await roll(); if (going()) await wait(420);
      }
      if (a.do === 'bank') { await bank(); if (going()) await wait(380); }
      if (a.do === 'gamble') { await bet(a.what); if (going()) await wait(300); }
      if (a.do === 'buy') { await buy(a.k); if (going()) await wait(480); }
      if (a.do === 'end') { endTurn(); return; }
    }
  }

  /* ---------- Bedienung ---------- */
  $('#dice').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'), i = b && +b.dataset.d; if (b && mine() && R.canHold(g, i)) { g.dice[i].held = !g.dice[i].held; play('hold'); drawYard(); drawDesk(); } });
  $('#desk').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled || paused) return;
    if (b.id === 'fast') { fast = !fast; play('tap'); drawDesk(); return; }
    if (!mine()) return;
    const d = b.dataset;
    if ('roll' in d) { if (R.canRoll(g)) roll(); } else if ('bank' in d) bank(); else if (d.bet) bet(d.bet); else if (d.buy) buy(d.buy); else if ('end' in d) { play('tap'); endTurn(); }
  });
  $('#castles').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]'); if (!b || !g || g.over) return;
    const i = +b.dataset.i, l = lordOf(i), info = l ? `<b>${icon(LORD[g.players[i].lord])}${who(i)}: ${l.full}</b>${l.text}` : `<b>${who(i)}</b>`;
    if (g.players[i].out) return;
    if (mine() && R.setTarget(g, i)) { play('hold'); drawScene(); drawYard(); drawDesk(); if (i !== g.cur && g.n > 2) { toast(info, 1500); return; } }
    toast(info, 2200);
  });
  $('#news').addEventListener('click', () => { const n = g && g.event && R.NEWS[g.event]; if (n) toast(`<b>${n.name}</b>${n.text}`, 2200); });
  addEventListener('pointerdown', () => window.Sound.wake(), { capture: true });
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { const b = $('#sheet [data-esc]'); if (!$('#veil').hidden && b) b.click(); else if ($('#veil').hidden) openMenu(); return; }
    if (!mine() || (e.target.closest('button') && /^( |Enter)$/.test(e.key))) return;
    if (e.key === ' ') { e.preventDefault(); if (R.canRoll(g)) roll(); } else if (e.key === 'Enter') { if (g.phase === 'shop') endTurn(); else if (R.canBank(g)) bank(); }
    else if (/^[0-9]$/.test(e.key)) { const i = e.key === '0' ? 9 : +e.key - 1; if (R.canHold(g, i)) { g.dice[i].held = !g.dice[i].held; play('hold'); drawYard(); drawDesk(); } }
  });

  /* ---------- Fenster ---------- */
  function sheet(html, cls = '') { const s = $('#sheet'); s.innerHTML = html; s.className = cls; $('#veil').hidden = false; s.scrollTop = 0; s.focus({ preventScroll: true }); }
  function closeSheet() { $('#veil').hidden = true; paused = false; if (g && !busy) draw(); }
  const seg = (key, opts) => `<div class="seg" data-key="${key}">${opts.map(([v, t, off]) => `<button data-v="${v}" aria-pressed="${String(conf[key]) === String(v)}" ${off ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
  const least = () => (conf.mode === 'dragon' ? 1 : 2);
  function fit() { conf.bots = Math.min(6 - conf.humans, Math.max(least() - conf.humans, conf.bots, 0)); }
  function deal() { const l = Object.keys(R.LORDS); lords = Array.from({ length: 6 }, () => l.splice(Math.floor(Math.random() * l.length), 1)[0]); }
  function stop() { match++; busy = true; paused = false; fast = false; $('#stage').hidden = true; $('#stage').className = ''; $('#toast').classList.remove('show'); document.querySelectorAll('.float,.shot,.rain').forEach((x) => x.remove()); }
  let told = '';
  function openStart() { stop(); g = null; told = ''; fit(); if (!lords.length) deal(); drawStart(); }
  function drawStart() {
    const n = conf.humans + conf.bots, old = store.get(SAVE), can = old && old.g && !old.g.over, done = store.get(DONE, -1);
    sheet(`<h1>Dice Siege</h1><div class="gang">${Array.from({ length: n }, (_, i) => `<button class="t${i}" data-lord="${i}" aria-label="${TEAM[i].name}: ${R.LORDS[lords[i]].full}">${A.castle(i, 0, 'angry')}<b>${i < conf.humans ? TEAM[i].name : 'Bot'}</b><span>${icon(LORD[lords[i]])}${R.LORDS[lords[i]].name}</span></button>`).join('')}</div>
      <p class="told">${told || 'Tippe eine Burg an, um den Burgherrn zu wechseln.'}</p>${can ? '<button class="go wide" id="resume">Weiterspielen</button>' : ''}
      <div class="opts"><label>Spielart</label>${seg('mode', [['siege', 'Jeder für sich'], ['dragon', 'Drachenjagd']])}<label>Menschen</label>${seg('humans', [1, 2, 3, 4, 5, 6].map((v) => [v, v]))}<label>Bots</label>${seg('bots', [0, 1, 2, 3, 4, 5].map((v) => [v, v, conf.humans + v < least() || conf.humans + v > 6]))}
      ${conf.bots ? `<label>Bots sind</label>${seg('brain', [['easy', 'zahm'], ['normal', 'normal'], ['hard', 'fies']])}` : ''}${conf.mode === 'dragon' ? `<label>Drache</label>${seg('level', R.DRAGONS.map((_, i) => [i, `${i + 1}${i <= done ? ' ✓' : ''}`]))}` : ''}</div>
      ${conf.mode === 'dragon' ? `<p class="told">Alle zusammen gegen ${R.DRAGONS[conf.level].name}, ${['ziemlich zahm', 'schon etwas bissig', 'ein harter Brocken', 'nur mit guter Absprache', 'fast nicht zu schaffen'][conf.level]}.</p>` : ''}
      <button class="${can ? 'plain' : 'go'} wide" id="startBtn">${can ? 'Neue Partie' : "Los geht's"}</button><div class="links"><button class="link" id="rulesBtn">Regeln</button><button class="link" id="homeBtn">Alle Spiele</button></div>`, 'start');
  }
  function begin(first = 0) {
    stop(); store.set(CONF, conf); $('#veil').hidden = true; log = [];
    g = R.newGame(Array.from({ length: conf.humans + conf.bots }, (_, i) => i >= conf.humans), { lords, mode: conf.mode, level: conf.level, first });
    sync(); say(conf.mode === 'dragon' ? `${who(g.n)} greift an. Haltet zusammen!` : `Die Belagerung beginnt. ${tag(first)} fängt an.`);
    if (isBot(g.cur)) { draw(); botTurn(); } else { busy = false; save(); play('turn'); draw(); }
  }
  async function resume() {
    const old = store.get(SAVE); stop(); conf = { ...conf, ...old.conf, sound: conf.sound, seen: conf.seen }; g = old.g; g.rng = Math.random; $('#veil').hidden = true; log = []; sync();
    if (g.pending) { await after(R.settle(g)); if (g.over) return; }
    if (isBot(g.cur)) { draw(); botTurn(); } else { busy = false; draw(); }
  }
  function openRules(back) {
    const row = (id, t) => `<li>${icon(id)}<div>${t}</div></li>`;
    sheet(`<h1>So geht's</h1><ul class="rules">
      ${row('die', '<b>Würfeln.</b> Bis zu 3-mal pro Zug. Tippe Würfel an, damit sie liegen bleiben.')}
      ${row('sword', '<b>Schwerter</b> beschießen dein Ziel. Rüstung fängt sie ab.')}
      ${row('shield', `<b>Schilde</b> geben Rüstung, höchstens ${R.MAX_ARMOR}. <b>Münzen</b> geben Gold.`)}
      ${row('coins', '<b>Gleiche zahlen mehr:</b> Dreier +1, Vierer +2, Fünfer +4, ab Sechser +6.')}
      ${row('skull', '<b>Totenköpfe</b> bleiben liegen. Bei 3 bist du pleite: Der Wurf ist weg und du verlierst 2 Leben. Mit 6 Würfeln sind es 4, mit 8 sind es 5.')}
      ${row('clover', '<b>Kassieren</b> löst den Wurf ein. Bei <b>Doppelt oder nichts</b> entscheidet vorher die Münze.')}
      ${row('hammer', '<b>Markt.</b> Danach gibst du dein Gold aus. Jeder Zug bringt 1 Gold.')}
      ${row('aim', '<b>Ziel.</b> Ab 3 Burgen tippst du an, wen du beschießt. Wer am wenigsten Leben hat, bekommt 1 Gold extra pro Zug.')}
      ${row('bolt', `<b>Ereignisse.</b> Ab Runde 3 ruft jede zweite Runde der Herold etwas aus. Ab Runde ${R.FURY} bröckeln alle Mauern.`)}
      ${row('fire', '<b>Drachenjagd.</b> Alle gegen einen. Der Drache sagt an, was er am Rundenende tut. Tippe eine Burg an, dann bekommt sie deine Schilde, Mauern und Reparaturen.')}</ul>
      <h2>Burgherren</h2><ul class="rules small">${Object.entries(R.LORDS).map(([k, l]) => row(LORD[k], `<b>${l.full}.</b> ${l.text}`)).join('')}</ul><button class="go wide stick" id="okBtn" data-esc>Verstanden</button>`, 'text');
    $('#okBtn').onclick = back;
  }
  function openMenu() {
    if (!g || g.over || !$('#veil').hidden) return;
    paused = true;
    sheet(`<h1>Pause</h1><button class="go wide" id="contBtn" data-esc>Weiterspielen</button><button class="plain wide" id="rulesBtn">Regeln und Burgherren</button><button class="plain wide" id="soundBtn">Ton: ${window.Sound.on ? 'an' : 'aus'}</button>${window.Bande.inApp || !document.documentElement.requestFullscreen ? '' : '<button class="plain wide" id="fullBtn">Vollbild</button>'}
      <button class="plain wide" id="newBtn">Neue Partie</button><button class="plain wide" id="homeBtn">Alle Spiele</button><p class="told">Deine Partie bleibt gespeichert.</p>`, 'menu');
  }
  $('#menuBtn').innerHTML = icon('menu'); $('#menuBtn').addEventListener('click', openMenu);
  $('#sheet').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    play('tap');
    if (b.dataset.v !== undefined) { const k = b.parentNode.dataset.key, v = b.dataset.v; conf[k] = /^\d$/.test(v) ? +v : v; fit(); store.set(CONF, conf); drawStart(); return; }
    if (b.dataset.lord) { const i = +b.dataset.lord, ids = Object.keys(R.LORDS); lords[i] = ids[(ids.indexOf(lords[i]) + 1) % ids.length]; picked = true; told = `<b>${R.LORDS[lords[i]].full}.</b> ${R.LORDS[lords[i]].text}`; drawStart(); return; }
    ({
      resume, contBtn: closeSheet, homeBtn: () => window.Bande.home(), newBtn: openStart, otherBtn: openStart,
      startBtn: () => { if (conf.seen) begin(); else openRules(() => { conf.seen = true; begin(); }); },
      rulesBtn: () => openRules(g ? () => { closeSheet(); openMenu(); } : drawStart),
      soundBtn: () => { window.Sound.on = conf.sound = !window.Sound.on; store.set(CONF, conf); b.textContent = `Ton: ${conf.sound ? 'an' : 'aus'}`; },
      fullBtn: () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => {}); },
      again: () => { if (!picked) deal(); begin((g.first + 1) % g.n); }, nextBtn: () => { conf.level = Math.min(4, conf.level + 1); if (!picked) deal(); begin(); },
    }[b.id] || (() => {}))();
  });

  /* ---------- Schluss ---------- */
  /* Dieselben Schlüssel wie im alten Dice Siege, damit die Siege von dort weiterzählen. */
  const winKey = () => (conf.bots ? `diceSiegeWins-${conf.humans}-${conf.bots}` : conf.humans === 2 ? 'diceSiegeWins' : `diceSiegeWins${conf.humans}`);
  function rain(colors) {
    if (calm) return;
    for (let i = 0; i < 70; i++) { const c = document.createElement('div'); c.className = 'rain'; c.style.cssText = `left:${Math.random() * 100}vw;background:${colors[i % colors.length]};animation-duration:${1.6 + Math.random() * 1.7}s;animation-delay:${Math.random() * 0.7}s`; $('#veil').append(c); setTimeout(() => c.remove(), 4300); }
  }
  async function finish() {
    busy = true; save(); await wait(700);
    const hunt = g.mode === 'dragon', w = g.winner, good = hunt ? g.won : w !== null && !isBot(w), rounds = `Runde ${g.round}`; let title, sub, wins = null;
    if (hunt) {
      if (g.won) { store.set(DONE, Math.max(store.get(DONE, -1), g.level)); g.players.forEach((p, i) => { if (!p.bot) window.Bande.win(i); }); }
      title = g.won ? 'Drache besiegt!' : 'Der Drache gewinnt'; sub = g.won ? `${who(g.n)} fällt in ${rounds}.` : `${who(g.n)} hatte noch ${g.players[g.n].hp} Leben.`;
    } else {
      const s = store.get(winKey()); wins = Array.isArray(s) && s.length === g.n ? s : Array(g.n).fill(0);
      if (w !== null) { wins[w]++; store.set(winKey(), wins); if (good) window.Bande.win(w); }
      title = w === null ? (solo() ? 'Deine Burg ist gefallen' : 'Die Bots gewinnen') : solo() && good ? 'Du gewinnst!' : `${who(w)} gewinnt!`; sub = w === null ? `In ${rounds} stehen nur noch Bots.` : `Die letzte Burg steht in ${rounds}.`;
    }
    const order = Array.from({ length: g.n }, (_, i) => i).sort((a, b) => (b === w) - (a === w) || g.players[a].out - g.players[b].out || g.players[b].dealt - g.players[a].dealt);
    sheet(`<div class="hero">${hunt ? A.dragon(g.level, g.won) : A.castle(w === null ? 0 : w, w === null ? 3 : 0, '')}</div><h1${w !== null && !hunt ? ` class="t${w}"` : ''}>${title}</h1><p class="told">${sub}</p>
      <ol class="rank">${order.map((i) => { const p = g.players[i]; return `<li class="t${i}">${A.castle(i, A.stateOf(p))}<div><b>${who(i)}${p.bot ? ' (Bot)' : ''}</b><span>${p.dealt} Schaden, bester Wurf ${p.best}${p.busts ? `, ${p.busts}-mal pleite` : ''}</span></div>${wins ? `<em>${wins[i]}<small>${wins[i] === 1 ? 'Sieg' : 'Siege'}</small></em>` : p.out ? '<em>✕</em>' : `<em>${p.hp}<small>Leben</small></em>`}</li>`; }).join('')}</ol>
      ${hunt && g.won && g.level < 4 ? `<button class="go wide" id="nextBtn">Nächster: ${R.DRAGONS[g.level + 1].name}</button><button class="plain wide" id="again">Noch einmal</button>` : '<button class="go wide" id="again">Revanche</button>'}<button class="plain wide" id="otherBtn">Andere Partie</button><div class="links"><button class="link" id="homeBtn">Alle Spiele</button></div>`, 'end');
    play(good ? 'fanfare' : 'bust'); if (good) rain(hunt ? TEAM.slice(0, g.n).map((t) => t.c) : [TEAM[w].c, A.GOLD, A.CREAM]);
  }

  /* ---------- Start ---------- */
  window.Sound.on = conf.sound;
  window.Bande.onPause((p) => { paused = p || (!$('#veil').hidden && !!g && !g.over); });
  if (window.Bande.players) { if (window.Bande.players !== conf.humans) conf.bots = 0; conf.humans = window.Bande.players; }
  openStart();
  window.diceSiege = { get g() { return g; }, get busy() { return busy; } }; // für die Tests
}
