/* Stakeout interface: draws the table, runs turns, and stages the wheel. */
{
  const $ = (id) => document.getElementById(id);
  const E = window.Engine, R = E.RULES, SAVE = 'stakeout-save-1';
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const COLOR = ['var(--red)', 'var(--black)'], SIDE = ['red', 'black'];
  const SUIT = ['M12 21C5 15 2 11.5 2 7.500A5 5 0 0 1 12 5.5 5 5 0 0 1 22 7.500C22 11.5 19 15 12 21Z',
    'M12 2C17 7 22 10.5 22 14.500A4.5 4.5 0 0 1 13.5 16.500C13.6 19 14.5 20.5 16 22H8C9.5 20.5 10.4 19 10.5 16.500A4.5 4.5 0 0 1 2 14.500C2 10.5 7 7 12 2Z'];
  const KEYS = [['q', 'w', 'e', 'r'], ['i', 'o', 'p', 'u']];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pct = (p) => Math.round(p * 100) + '%';
  const chips = (n) => n + (n === 1 ? ' chip' : ' chips');

  let s = null, sel = null, send = 1, drop = 1, loaded = false, busy = true, sound = true, game = 0;
  let conf = { names: ['Red', 'Black'], cpu: false, rounds: 10 };
  const isCpu = (p) => conf.cpu && p === 1;
  const name = (p) => conf.names[p];

  /* A promise from an abandoned game never resolves, so its turn loop just stops. */
  const live = (p) => { const g = game; return new Promise((ok) => p.then((v) => g === game && ok(v))); };
  const wait = (ms) => live(new Promise((ok) => setTimeout(ok, calm.matches ? ms / 2 : ms)));

  /* ---------- Sound ---------- */
  let ac;
  function tone(freq, at = 0, len = 0.09, type = 'triangle', vol = 0.12) {
    if (!sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
    } catch (e) { /* no audio on this device */ }
  }
  const sfx = {
    chip() { tone(1900, 0, 0.04, 'square', 0.04); tone(2500, 0.05, 0.04, 'square', 0.04); },
    turn() { tone(420); tone(630, 0.09); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.2)); },
    lose() { [330, 262, 196].forEach((f, i) => tone(f, i * 0.12, 0.2)); },
  };

  /* ---------- Board ---------- */
  const S = 50, W = Math.sqrt(3) * S;
  const spot = (h) => [W * (h.q + h.r / 2), 1.5 * S * h.r];
  const hexPath = (r) => [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 3 * i + Math.PI / 6; return (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1); }).join(' ');
  const FACE = hexPath(46), EDGE = hexPath(45);
  const MARK = {
    vault: '<path class="mark" fill-rule="evenodd" d="M-13-39h26v17h-26zM0-36.500a6 6 0 1 0 .1 0zM0-33a2.5 2.5 0 1 1-.1 0z"/>',
    shield: '<path class="mark" d="M0-41 11-37V-30C11-25 6-22 0-19-6-22-11-25-11-30V-37Z"/>',
    jackpot: '', normal: '',
  };
  function chipSvg(p, n, k) {
    const layers = Math.min(4, Math.floor(n / 2.5)), y = -2;
    let out = '';
    for (let i = layers; i >= 0; i--) out += `<circle r="20" cy="${y + i * 3.5}" fill="${i ? (p ? '#4b4759' : '#8e1f17') : COLOR[p]}" stroke="#f6ead2" stroke-width="1.5"/>`;
    return `<g class="chip" data-chip="${k}">${out}<circle r="17.5" cy="${y}" fill="none" stroke="#f6ead2" stroke-width="5" stroke-dasharray="9.16 9.16"/><circle r="14" cy="${y}" fill="#f6ead2" ${n === R.cap ? 'stroke="#f2b632" stroke-width="4"' : ''}/><text y="${y + 7.5}">${n}</text></g>`;
  }
  const canPlay = () => s && !busy && s.winner === null && !isCpu(s.turn);
  const canSend = () => sel && s.actions > 0 && s.hexes[sel].chips > 1;

  function describe(k, h) {
    const kind = { vault: 'vault', jackpot: 'jackpot tile', shield: 'stronghold', normal: 'tile' }[h.kind];
    return `${h.owner === null ? 'Free' : name(h.owner)} ${kind}, pays ${h.pay}` + (h.chips ? `, ${chips(h.chips)}` : '');
  }
  function drawBoard() {
    const svg = $('board'), focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
    svg.setAttribute('viewBox', '-325 -290 650 580');
    const near = canPlay() && canSend() ? E.neighbours(s, sel) : [];
    svg.innerHTML = Object.entries(s.hexes).map(([k, h]) => {
      const [x, y] = spot(h), mine = canPlay() && h.owner === s.turn, target = near.includes(k), foe = target && h.owner === E.other(s.turn);
      const cls = ['hex', h.kind, h.owner === null ? '' : 'o' + h.owner, k === sel ? 'sel' : '', target ? 'target' : '', mine || target ? 'can' : ''].join(' ');
      const pips = Array.from({ length: h.pay }, (_, i) => `<circle class="mark" r="3.8" cx="${(i - (h.pay - 1) / 2) * 11}" cy="32"/>`).join('');
      const pot = h.kind === 'jackpot' ? `<text class="pot" y="${h.chips ? -26 : 0}">${h.chips ? s.jackpot : ''}</text>` + (h.chips ? '' : `<text class="pot" y="-9">Jackpot</text><text class="pot" y="16" style="font-size:25px">${s.jackpot}</text>`) : '';
      const odds = foe ? `<g class="odds"><rect x="-24" y="14" width="48" height="21" rx="10"/><text y="30">${pct(E.odds(send, h.chips, R.edge[h.kind], loaded, false))}</text></g>` : '';
      return `<g class="${cls}" data-k="${k}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" ${mine || target ? `tabindex="0" role="button" aria-label="${esc(describe(k, h))}"` : ''}><polygon class="low" points="${FACE}" transform="translate(0 6)"/><polygon class="face" points="${FACE}"/>${MARK[h.kind]}${pips}${pot}${h.chips ? (MARK[h.kind] || h.kind === 'jackpot' ? `<g transform="translate(0 5)">${chipSvg(h.owner, h.chips, k)}</g>` : chipSvg(h.owner, h.chips, k)) : ''}${odds}<polygon class="edge" points="${EDGE}"/></g>`;
    }).join('');
    if (focus) { const f = svg.querySelector(`[data-k="${focus}"][tabindex]`); if (f) f.focus(); }
  }
  function slide(from, to) {
    const c = $('board').querySelector(`[data-chip="${to}"]`);
    if (!c || calm.matches) return;
    const a = spot(s.hexes[from]), b = spot(s.hexes[to]);
    c.animate([{ transform: `translate(${a[0] - b[0]}px,${a[1] - b[1]}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }

  /* ---------- Panels ---------- */
  const suit = (p) => `<svg class="suit" viewBox="0 0 24 24" aria-hidden="true"><path d="${SUIT[p]}"/></svg>`;
  function drawCards() {
    for (const p of [0, 1]) {
      const me = s.players[p], on = s.turn === p && s.winner === null, el = $('p' + p);
      el.className = `card ${SIDE[p]} ${on ? 'on' : 'wait'}`;
      el.innerHTML = `<div class="who">${suit(p)}<span>${esc(name(p))}</span></div>
        <div class="bank"><span class="num">${me.bank}</span> in the bank</div>
        <dl><dt>Per turn</dt><dd>+${E.income(s, p)}</dd><dt class="more">On the board</dt><dd class="more">${E.boardChips(s, p)}</dd><dt class="more">Net worth</dt><dd class="more">${E.worth(s, p)}</dd></dl>
        <div class="tokens"><span class="token ${me.loaded ? '' : 'used'}">Loaded wheel</span><span class="token ${me.respin ? '' : 'used'}">Re-spin</span></div>
        <svg class="deco" viewBox="0 0 24 24" aria-hidden="true"><path d="${SUIT[p]}"/></svg>
        <div class="moves">${on ? Array.from({ length: R.actions }, (_, i) => `<i class="${i < s.actions ? '' : 'gone'}"></i>`).join('') + `<span>${s.actions} ${s.actions === 1 ? 'move' : 'moves'}</span>` : ''}</div>`;
    }
    const a = E.worth(s, 0), b = E.worth(s, 1);
    $('tug').firstElementChild.style.width = Math.min(88, Math.max(12, 100 * a / (a + b))) + '%';
    $('tug0').textContent = a; $('tug1').textContent = b;
    $('tug').setAttribute('aria-label', `Net worth: ${name(0)} ${a}, ${name(1)} ${b}`);
    $('round').textContent = s.round === s.rounds ? 'Last round' : `Round ${s.round} of ${s.rounds}`;
  }
  function drawDock() {
    const d = $('dock');
    if (!canPlay()) { d.innerHTML = `<p class="say">${s.winner === null && isCpu(s.turn) ? esc(name(1)) + ' is thinking.' : ''}</p>`; return; }
    const me = s.players[s.turn], h = sel && s.hexes[sel], parts = [];
    let say;
    if (!s.actions) say = 'No moves left.' + (s.betUsed || !me.bank ? ' End your turn.' : ' Bet, or end your turn.');
    else if (!h) say = `${esc(name(s.turn))}, pick one of your tiles.`;
    else if (h.chips > 1) say = 'Pick a dashed tile to send chips there.';
    else say = 'One chip has to stay behind. Add more from the bank to move.';
    if (h && s.actions) {
      const max = h.chips - 1, fit = Math.min(me.bank, E.room(s, sel));
      if (max > 0) {
        parts.push(`<div class="group"><label for="send">Send</label><input type="range" id="send" min="1" max="${max}" value="${send}" ${max === 1 ? 'disabled' : ''}><span class="count" id="send-n">${send}</span></div>`);
        if (me.loaded && E.neighbours(s, sel).some((n) => s.hexes[n].owner === E.other(s.turn))) parts.push(`<button id="btn-loaded" aria-pressed="${loaded}">Loaded wheel +20%</button>`);
      }
      if (fit > 0) parts.push(`<div class="group"><label for="drop">From bank</label><input type="range" id="drop" min="1" max="${fit}" value="${drop}" ${fit === 1 ? 'disabled' : ''}><span class="count" id="drop-n">${drop}</span><button id="btn-drop">Add chips</button></div>`);
      else if (h.chips >= R.cap) say += ` This tile is full at ${R.cap}.`;
    }
    d.innerHTML = `<p class="say">${say}</p>${parts.join('')}<div class="group"><button id="btn-bet" ${s.betUsed || !me.bank ? 'disabled' : ''}>Bet<kbd>B</kbd></button><button id="btn-end" class="${s.actions ? '' : 'go'}">End turn<kbd>Space</kbd></button></div>`;
  }
  function draw() { drawBoard(); drawCards(); drawDock(); }
  function pick(k) {
    sel = k; loaded = false;
    if (k) { send = Math.max(1, s.hexes[k].chips - 1); drop = Math.max(1, Math.min(s.players[s.turn].bank, E.room(s, k))); }
  }
  function banner(text, color) {
    const b = $('banner'); b.textContent = text; b.style.background = color; $('live').textContent = text;
    b.animate([{ opacity: 0, transform: 'scaleY(.3)' }, { opacity: 1, transform: 'none', offset: 0.15 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1300 });
  }
  function save() {
    try { if (s && s.winner === null) localStorage.setItem(SAVE, JSON.stringify({ s, conf })); else localStorage.removeItem(SAVE); } catch (e) { /* storage blocked */ }
  }

  /* ---------- Stage ---------- */
  function openStage(html, slim) {
    const st = $('stage'); st.className = slim ? 'slim' : ''; st.innerHTML = html; $('veil').hidden = false; st.scrollTop = 0; st.focus({ preventScroll: true });
    return st;
  }
  const closeStage = () => { $('veil').hidden = true; $('stage').innerHTML = ''; };
  const wheel = (bg, hub) => `<div class="wheel"><div class="disc" style="background:${bg}"></div><div class="hub">${hub}</div></div>`;
  const slice = (c1, p, c2) => `conic-gradient(${c1} 0 ${p * 360}deg, ${c2} 0)`;
  /* The disc stops with the drawn number u under the pointer, so what you see is the actual roll. */
  function turnWheel(u) {
    const d = $('stage').querySelector('.disc'), ms = calm.matches ? 500 : 3200, from = +(d.dataset.at || 0), to = Math.ceil(from / 360) * 360 + 1800 - u * 360;
    d.dataset.at = to;
    if (!calm.matches) for (let i = 0; i < 26; i++) tone(900, 3 * Math.pow(i / 26, 2.2), 0.025, 'square', 0.035);
    const a = d.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: ms, easing: 'cubic-bezier(.12,.7,.12,1)', fill: 'forwards' });
    return live(a.finished);
  }

  let hotkeys = {};
  /* Shows buttons on one player's side and resolves with the chosen id. */
  function ask(p, buttons) {
    const box = $('acts' + p);
    hotkeys = {};
    return live(new Promise((ok) => {
      box.innerHTML = buttons.map((b, i) => (b.raw || '') + `<button data-a="${b.id}" class="${b.main ? 'main' : ''}" ${b.off ? 'disabled' : ''} ${b.toggle ? 'aria-pressed="false"' : ''}>${b.text}<kbd>${KEYS[p][i].toUpperCase()}</kbd></button>`).join('');
      buttons.forEach((b, i) => { if (!b.off) hotkeys[KEYS[p][i]] = box.querySelector(`[data-a="${b.id}"]`); });
      box.onclick = (e) => {
        const btn = e.target.closest('button'); if (!btn) return;
        const def = buttons.find((b) => b.id === btn.dataset.a);
        if (def.toggle) { def.toggle(btn); return; }
        hotkeys = {}; box.onclick = null; ok(def.id);
      };
    }));
  }

  function stageDuel(title) {
    openStage(`<h2 id="d-title">${title}</h2><p class="sub" id="d-sub"></p><div class="duel">
      ${[0, 1].map((p) => `<div class="side ${SIDE[p]}"><div class="name">${esc(name(p))}</div><div class="num" id="stake${p}"></div><div class="pct" id="pct${p}"></div><div class="acts" id="acts${p}"></div></div>`).join(wheel('var(--paper-low)', ''))}</div>`);
  }
  function paintDuel(extra = 0, pretend = null) {
    const sd = s.showdown, l = sd.loaded.slice();
    if (pretend !== null) l[pretend] = true;
    const p = E.odds(sd.a, sd.d + extra, sd.edge, l[sd.att], l[sd.def]);
    $('stake' + sd.att).textContent = sd.a; $('stake' + sd.def).textContent = sd.d + extra;
    $('pct' + sd.att).textContent = pct(p) + ' to win' + (l[sd.att] ? ', loaded' : '');
    $('pct' + sd.def).textContent = pct(1 - p) + ' to win' + (l[sd.def] ? ', loaded' : '');
    $('stage').querySelector('.disc').style.background = slice(COLOR[sd.att], p, COLOR[sd.def]);
    $('stage').querySelector('.hub').textContent = sd.a + sd.d + extra + ' in play';
  }
  const sub = (t) => { $('d-sub').textContent = t; $('live').textContent = t; };
  const clearActs = () => [0, 1].forEach((p) => { $('acts' + p).innerHTML = ''; });

  async function runShowdown() {
    const sd = s.showdown, { att, def } = sd, tile = s.hexes[sd.to], vault = tile.kind === 'vault';
    let result = null;
    stageDuel(vault ? `${esc(name(att))} goes for the vault` : `${esc(name(att))} moves in on ${esc(name(def))}`);
    paintDuel();
    sub(`${name(def)} defends with +${sd.edge} home edge on the wheel.` + (vault ? ' If the vault falls, the game is over.' : ''));
    tone(300, 0, 0.2); tone(300, 0.2, 0.3);

    let useLoaded = false, raise = Math.min(s.players[def].bank, sd.a);
    const loadBtn = (p) => ({ id: 'loaded', text: 'Loaded wheel +20%', off: !s.players[p].loaded, toggle(b) { useLoaded = !useLoaded; b.setAttribute('aria-pressed', useLoaded); paintDuel(0, useLoaded ? p : null); } });
    let choice;
    if (isCpu(def)) { await wait(1500); const d = window.AI.chooseDefence(s); choice = d.choice; raise = d.n || raise; useLoaded = d.loaded; } else {
      const list = [{ id: 'call', text: 'Call and spin', main: true }];
      list.push({ id: 'raise', text: raise ? `Raise by <span id="raise-n">${raise}</span>` : 'Raise', off: !raise, raw: raise > 1 ? `<input type="range" id="raise" aria-label="Raise by" min="1" max="${raise}" value="${raise}" style="width:100%">` : '' });
      if (!vault) list.push({ id: 'fold', text: `Cash out for ${chips(sd.d + E.cashOut(s))}` });
      list.push(loadBtn(def));
      const asked = ask(def, list), slider = $('raise');
      if (slider) slider.oninput = () => { raise = +slider.value; $('raise-n').textContent = raise; };
      choice = await asked;
    }
    clearActs();
    if (choice === 'fold') sub(`${name(def)} cashes out and hands over the tile.`);
    E.defend(s, choice, raise, useLoaded);

    if (s.showdown && s.showdown.stage === 'answer') {
      paintDuel(); sfx.chip(); useLoaded = false;
      sub(`${name(def)} raises by ${sd.raise}. ${name(att)}, your answer?`);
      if (isCpu(att)) { await wait(1500); const a = window.AI.chooseAnswer(s); choice = a.choice; useLoaded = a.loaded; } else {
        choice = await ask(att, [
          { id: 'match', text: `Match ${sd.raise}`, main: true, off: s.players[att].bank < sd.raise },
          { id: 'stand', text: 'Spin as it stands' },
          { id: 'fold', text: `Back off, lose ${E.foldCost(sd.a)}` }, loadBtn(att)]);
      }
      clearActs();
      if (choice === 'fold') sub(`${name(att)} backs off and leaves ${chips(E.foldCost(sd.a))} behind.`);
      else sub(choice === 'match' ? `${name(att)} matches.` : `${name(att)} lets it ride.`);
      E.answer(s, choice, useLoaded);
    }
    while (s.showdown) {
      if (sd.stage === 'spin') {
        paintDuel(); sub('No more bets.'); await wait(700);
        E.spin(s); await turnWheel(sd.u);
        const w = sd.attWins ? att : def; sfx[isCpu(w) ? 'lose' : 'win']();
        sub(`${name(w)} wins the spin.`); await wait(500);
      } else if (sd.stage === 'respin') {
        const l = sd.loser; let yes;
        if (isCpu(l)) { await wait(700); yes = window.AI.chooseRespin(s); } else { sub(`${name(l)} can spin again, once per game.`); yes = (await ask(l, [{ id: 'yes', text: 'Use your re-spin', main: true }, { id: 'no', text: 'Take the loss' }])) === 'yes'; }
        clearActs();
        if (yes) { sub(`${name(l)} uses the re-spin.`); await wait(600); }
        E.respin(s, yes);
      } else {
        const w = sd.attWins ? att : def; result = E.settle(s);
        sub(s.winner !== null ? 'The vault is open.' : `${name(w)} ${sd.attWins ? 'takes' : 'keeps'} the tile and wins ${chips(result.prize)}. ${result.lost - result.prize} more to the jackpot.`);
      }
    }
    await wait(1700);
    closeStage();
  }

  /* Spins a single-player wheel: the side bet or the jackpot pull. */
  async function soloWheel(title, note, p, out, msg) {
    openStage(`<h2>${title}</h2><p class="sub" id="d-sub">${note}</p>${wheel(slice('var(--gold)', p, 'var(--rail)'), pct(p))}<div style="height:12px"></div>`, true);
    await wait(700); await turnWheel(out.u);
    sfx[out.won ? 'win' : 'lose'](); sub(msg); await wait(1500);
    closeStage();
  }
  const betMsg = (r) => (r.won ? `Gold! ${chips(r.amount)} to the bank.` : `Lost. ${chips(r.amount)} to the jackpot.`);
  function openBet() {
    const p = s.turn, bank = s.players[p].bank; let i = 0, n = Math.max(1, Math.floor(bank / 2));
    openStage(`<h2>Side bet</h2><p class="sub">Land on gold and the bet pays out. If it misses, your chips feed the jackpot.</p>${wheel('', '')}
      <div class="bets" style="margin-top:16px">${R.bets.map((b, j) => `<button data-bet="${j}" aria-pressed="${!j}"><b>x${b.mult}</b>${pct(b.p)} chance</button>`).join('')}</div>
      <div class="row"><label for="bet-n">Bet</label><input type="range" id="bet-n" min="1" max="${bank}" value="${n}" ${bank === 1 ? 'disabled' : ''}><span class="count" id="bet-c" style="color:var(--red-deep)"></span><button class="go" id="bet-go"></button><button id="bet-no">Cancel</button></div>`, true);
    const st = $('stage'), paint = () => {
      const b = R.bets[i];
      st.querySelector('.disc').style.background = slice('var(--gold)', b.p, 'var(--rail)'); st.querySelector('.hub').textContent = pct(b.p);
      st.querySelectorAll('[data-bet]').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.bet === i));
      $('bet-c').textContent = n; $('bet-go').textContent = `Spin for ${n * b.mult}`;
    };
    st.querySelectorAll('[data-bet]').forEach((x) => x.addEventListener('click', () => { i = +x.dataset.bet; paint(); }));
    $('bet-n').addEventListener('input', (e) => { n = +e.target.value; paint(); });
    $('bet-no').addEventListener('click', closeStage);
    $('bet-go').addEventListener('click', () => sideBet(i, n));
    paint();
  }
  async function sideBet(i, n) {
    busy = true;
    const b = R.bets[i], r = E.bet(s, i, n);
    await soloWheel(`${esc(name(s.turn))} bets ${n}`, `Gold pays ${n * b.mult}.`, b.p, r, betMsg(r));
    busy = false; if (sel) pick(sel); save(); draw();
  }

  /* ---------- Turns ---------- */
  async function doMove(from, to, n, load) {
    busy = true;
    const r = E.move(s, from, to, n, load);
    sfx.chip();
    if (r === 'showdown') { drawBoard(); drawCards(); drawDock(); await runShowdown(); }
    if (s.winner !== null) { finish(); return; }
    busy = false;
    const h = s.hexes[to]; pick(h.owner === s.turn && h.chips > 1 && s.actions ? to : null);
    save(); draw(); if (r === 'moved') slide(from, to);
  }
  function doDrop(k, n) { E.deploy(s, k, n); sfx.chip(); pick(k); save(); draw(); }
  async function endTurn() {
    if (busy || s.winner !== null) return;
    busy = true; sel = null;
    const pot = s.jackpot, r = E.endTurn(s);
    if (r.over) {
      if (r.u !== undefined) await soloWheel('Dead heat', `One spin decides it. Gold means ${esc(name(0))} wins.`, 0.5, { u: r.u, won: s.winner === 0 }, `${name(s.winner)} wins the spin.`);
      finish(); return;
    }
    draw(); await startTurn(r, pot);
  }
  async function startTurn(r) {
    sfx.turn(); banner(`${name(s.turn)}'s turn` + (r ? `, +${r.paid}` : ''), COLOR[s.turn]);
    await wait(900);
    if (r && r.pull) await soloWheel(`${esc(name(s.turn))} pulls the jackpot`, `Holding the middle gives one try at ${chips(r.pull.amount)} each turn.`, R.jackpotOdds, r.pull, r.pull.won ? `Jackpot! ${chips(r.pull.amount)} to the bank.` : 'Not this time. The jackpot stays put.');
    busy = false; save(); draw();
    if (isCpu(s.turn)) cpuTurn();
  }
  async function cpuTurn() {
    for (;;) {
      await wait(750);
      const a = window.AI.chooseAction(s);
      if (a.type === 'end') { endTurn(); return; }
      if (a.type === 'deploy') doDrop(a.k, a.n);
      else if (a.type === 'bet') await live(sideBet(a.i, a.n));
      else { await live(doMove(a.from, a.to, a.n, a.loaded)); if (s.winner !== null) return; }
    }
  }
  function finish() {
    save(); sel = null; busy = true; draw();
    const w = s.winner, a = E.worth(s, w), b = E.worth(s, E.other(w));
    const why = s.how === 'vault' ? `${name(E.other(w))}'s vault is cracked in round ${s.round}.` : s.how === 'worth' ? `${a} net worth against ${b}.` : 'Level on net worth, settled by the wheel.';
    sfx[isCpu(w) ? 'lose' : 'win']();
    const st = openStage(`<div style="text-align:center;--me:${COLOR[w]}"><svg class="suit" style="width:130px;height:130px" viewBox="0 0 24 24"><path d="${SUIT[w]}"/></svg></div><h2 style="color:${COLOR[w]}">${esc(name(w))} wins</h2><p class="sub">${esc(why)}</p><div class="row"><button class="go" id="again">Rematch</button><button id="setup">Change setup</button><button id="look">See the board</button></div>`, true);
    st.querySelector('#again').addEventListener('click', begin); st.querySelector('#setup').addEventListener('click', openStart); st.querySelector('#look').addEventListener('click', closeStage);
  }
  function begin() { game++; s = E.newGame({ rounds: conf.rounds }); sel = null; busy = true; closeStage(); save(); draw(); startTurn(null); }

  /* ---------- Start and rules ---------- */
  const RULES_HTML = `<ul class="rules">
    <li><b>Win</b> by cracking the other vault, or by having the higher net worth after the last round. Land counts for ${R.landWorth} per dot.</li>
    <li><b>Each turn</b> you collect 1 chip per dot on your land, then make ${R.actions} moves. A move sends chips to a neighbouring tile or adds chips from your bank to a tile. The player who starts gets ${R.firstTurnActions} moves on turn one.</li>
    <li><b>Tiles</b> hold up to ${R.cap} chips, and one chip always stays behind on land you leave.</li>
    <li><b>Attack</b> by sending chips onto enemy land. More chips means a bigger slice of the wheel. Defenders get extra slices: +${R.edge.normal}, +${R.edge.shield} on a stronghold (shield), +${R.edge.vault} at a vault.</li>
    <li><b>The defender</b> calls, raises from the bank, or cashes out: they give up the tile, keep their chips and get ${R.landWorth} per dot from the jackpot. A vault can't be cashed out.</li>
    <li><b>Losing a spin</b> costs at most what the winner staked. Half goes to the winner and half to the jackpot. The rest of your stake goes back to your bank.</li>
    <li><b>The jackpot</b> sits in the middle. Start your turn holding it and you get a 1 in 3 try at the whole pot.</li>
    <li><b>Side bet:</b> once a turn, gamble from your bank for x2, x3 or x6.</li>
    <li><b>Once per game</b> each player has a Loaded wheel (+20% on one spin) and a Re-spin after a loss.</li></ul>`;
  function openRules() {
    const back = $('stage').querySelector('#start-go') ? openStart : closeStage;
    openStage(`<h2>How to play</h2>${RULES_HTML}<div class="row"><button class="go" id="rules-ok">Got it</button></div>`);
    $('rules-ok').addEventListener('click', back);
  }
  function openStart() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(SAVE)); if (saved && !(saved.s && saved.s.hexes && !saved.s.showdown)) saved = null; } catch (e) { saved = null; }
    const st = openStage(`<h2 style="font-size:clamp(40px,7vw,64px);color:var(--red)">Stakeout</h2>
      <p class="sub">Spread your chips, grab land and crack the other vault. Every fight is settled on the wheel, and your stake is your slice.</p>
      <div class="seg" id="mode"><button data-v="0">Two players</button><button data-v="1">Against the computer</button></div>
      <div class="fields"><div><label for="name0">Red player</label><input type="text" id="name0" maxlength="12" autocomplete="off"></div><div><label for="name1">Black player</label><input type="text" id="name1" maxlength="12" autocomplete="off"></div></div>
      <div style="margin-top:14px">Length<div class="seg" id="len"><button data-v="6">6 rounds</button><button data-v="10">10 rounds</button><button data-v="14">14 rounds</button></div></div>
      <div class="row"><button class="go" id="start-go" style="font-size:19px;padding:12px 30px">Deal me in</button>${saved ? '<button id="resume">Resume last game</button>' : ''}<button id="start-rules">Rules</button></div>`, true);
    const cur = { cpu: conf.cpu, rounds: conf.rounds };
    $('name0').value = conf.names[0]; $('name1').value = conf.names[1];
    const paint = () => {
      st.querySelectorAll('#mode button').forEach((b) => b.setAttribute('aria-pressed', !!+b.dataset.v === cur.cpu));
      st.querySelectorAll('#len button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.v === cur.rounds));
    };
    const keep = () => { conf = { names: [0, 1].map((p) => $('name' + p).value.trim() || ['Red', 'Black'][p]), cpu: cur.cpu, rounds: cur.rounds }; };
    st.querySelectorAll('#mode button').forEach((b) => b.addEventListener('click', () => { cur.cpu = !!+b.dataset.v; paint(); }));
    st.querySelectorAll('#len button').forEach((b) => b.addEventListener('click', () => { cur.rounds = +b.dataset.v; paint(); }));
    $('start-go').addEventListener('click', () => { keep(); begin(); });
    $('start-rules').addEventListener('click', () => { keep(); openRules(); });
    if (saved) $('resume').addEventListener('click', () => { game++; s = saved.s; conf = saved.conf; sel = null; busy = true; closeStage(); draw(); startTurn(null); });
    paint();
  }

  /* ---------- Input ---------- */
  function clickHex(k) {
    if (!canPlay()) return;
    const h = s.hexes[k];
    if (sel && canSend() && k !== sel && E.neighbours(s, sel).includes(k)) {
      if (h.owner !== s.turn) { doMove(sel, k, send, loaded && h.owner !== null); return; }
      const n = Math.min(send, E.room(s, k));
      if (n > 0) { doMove(sel, k, n, false); return; }
    }
    pick(h.owner === s.turn && k !== sel ? k : null);
    draw();
  }
  $('board').addEventListener('click', (e) => { const g = e.target.closest('.hex'); if (g) clickHex(g.dataset.k); else if (canPlay()) { pick(null); draw(); } });
  $('board').addEventListener('keydown', (e) => { if (e.key === 'Enter') { const g = e.target.closest('.hex'); if (g) clickHex(g.dataset.k); } });
  $('dock').addEventListener('input', (e) => {
    if (e.target.id === 'send') { send = +e.target.value; $('send-n').textContent = send; drawBoard(); }
    if (e.target.id === 'drop') { drop = +e.target.value; $('drop-n').textContent = drop; }
  });
  $('dock').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !canPlay()) return;
    if (b.id === 'btn-drop') doDrop(sel, drop);
    if (b.id === 'btn-loaded') { loaded = !loaded; draw(); }
    if (b.id === 'btn-bet') openBet();
    if (b.id === 'btn-end') endTurn();
  });
  /* The computer's turn and running spins own the stage, so menus wait for them. */
  const free = () => $('veil').hidden && (canPlay() || s.winner !== null);
  $('btn-rules').addEventListener('click', () => { if (free()) openRules(); });
  $('btn-new').addEventListener('click', () => {
    if (!free()) return;
    const st = openStage('<h2>Start a new game?</h2><p class="sub">The game on the table will be dropped once you deal a new one.</p><div class="row"><button class="go" id="yes">New game</button><button id="no">Keep playing</button></div>', true);
    st.querySelector('#yes').addEventListener('click', openStart); st.querySelector('#no').addEventListener('click', closeStage);
  });
  $('btn-sound').addEventListener('click', () => { sound = !sound; $('btn-sound').textContent = sound ? 'Sound on' : 'Sound off'; });
  const root = document.documentElement, goFull = root.requestFullscreen || root.webkitRequestFullscreen;
  const isFull = () => document.fullscreenElement || document.webkitFullscreenElement;
  function toggleFull() {
    try {
      const r = isFull() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : goFull.call(root);
      if (r && r.catch) r.catch(() => { $('btn-full').textContent = 'No fullscreen here'; });
    } catch (e) { $('btn-full').textContent = 'No fullscreen here'; }
  }
  if (!goFull) $('btn-full').hidden = true;
  $('btn-full').addEventListener('click', toggleFull);
  for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { $('btn-full').textContent = isFull() ? 'Leave fullscreen' : 'Fullscreen'; });
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.type === 'text') return;
    const k = e.key.toLowerCase();
    if (hotkeys[k]) { e.preventDefault(); hotkeys[k].click(); return; }
    if (k === 'f' && goFull) { toggleFull(); return; }
    if (!$('veil').hidden || !canPlay()) return;
    if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); endTurn(); }
    if (k === 'b' && !s.betUsed && s.players[s.turn].bank) openBet();
    if (k === 'escape') { pick(null); draw(); }
  });

  s = E.newGame({ rounds: conf.rounds }); draw(); openStart();
}
