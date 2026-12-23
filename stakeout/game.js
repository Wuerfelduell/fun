/* Stakeout, Anzeige und Ablauf. Die Regeln stehen in rules.js, der Bot in bot.js. */
{
  const R = window.Rules, { TEAM, INK, CREAM, faceG, face, icon, ICON } = window.Faces, play = window.Sound.play;
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  const SAVE = 'stakeout-save-2', CONF = 'stakeout-conf-2', SIZE = 40;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } },
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let s = null, conf = { humans: 2, bots: 0, level: 'normal', long: false, house: true, sound: true, seen: false, ...store.get(CONF) };
  let busy = true, paused = false, fast = false, match = 0;
  let pick = null; // {k, n, load}: angetipptes Feld und Einsatz
  let aim = null; // Trickkarte, die gerade gezielt oder erklärt wird
  let ask = null; // offene Frage an einen Menschen: {kind:'defend'|'again', load, done}
  let say = ''; // Text im Pult, während etwas abläuft

  /* ---------- Zeit ---------- */
  /* Ein Versprechen aus einer abgebrochenen Partie wird nie eingelöst, so endet ihr Ablauf von selbst. */
  const live = (p) => { const m = match; return new Promise((ok) => p.then((v) => m === match && ok(v))); };
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  /** Mehreren Bots untereinander zuzusehen soll nicht dauern. */
  const hurry = () => (fast ? 0.25 : s && isBot(s.cur) && s.players.filter((p) => p.bot && !p.out).length > 1 && (!s.duel || isBot(s.duel.def)) ? 0.6 : 1);
  const wait = (ms) => live((async () => { await sleep(ms * hurry()); while (paused) await sleep(100); })());
  const isBot = (i) => s.players[i].bot;
  const mine = () => s && !busy && !paused && !ask && !s.over && !s.duel && !isBot(s.cur) && $('#veil').hidden;
  const solo = () => s.players.filter((p) => !p.bot).length === 1;
  const who = (i) => TEAM[i].name, tag = (i) => `<b class="t${i}">${who(i)}</b>`;
  const chips = (n) => (n === 1 ? '1 Chip' : `${n} Chips`), pct = (p) => `${Math.round(p * 100)} %`;

  /* ---------- Brett ---------- */
  const at = (h) => [1.5 * h.q * SIZE, Math.sqrt(3) * (h.r + h.q / 2) * SIZE];
  const hexPath = (r) => 'M' + [0, 60, 120, 180, 240, 300].map((a) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)].map((v) => v.toFixed(1)).join(' ')).join('L') + 'z';
  /* Ab fünf Spielern ist die Karte größer. Zu fünft fehlt oben eine Ecke, deshalb darf sie höher rücken. */
  const VIEW = { 4: '-222 -250 444 512', 5: '-282 -246 564 570', 6: '-282 -316 564 640' };
  const HEX = hexPath(SIZE * 0.955), RIM = hexPath(SIZE * 0.86), INNER = hexPath(SIZE * 0.74);
  const glyph = (id, x, y, size, color) => `<svg class="ic" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" viewBox="0 0 24 24" style="color:${color}">${ICON[id]}</svg>`;

  function slices(share, r) { // Tortenstück oben beginnend, im Uhrzeigersinn
    const a = share * 2 * Math.PI, x = r * Math.sin(a), y = -r * Math.cos(a);
    return `M0 0V${-r}A${r} ${r} 0 ${share > 0.5 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}z`;
  }
  function tileHtml(k, ctx) {
    const h = s.hexes[k], [x, y] = at(h), o = h.owner, t = o === null ? null : TEAM[o], sel = pick && pick.k === k, foe = o !== null && o !== s.cur;
    const cut = o !== null && !ctx.linked[o].has(k), cls = ['hex', o === null ? 'free' : 'own', ctx.can.has(k) ? 'can' : '', ctx.edge.has(k) ? 'edge' : '', ctx.edge.has(k) && foe ? 'foe' : '', sel ? 'sel' : '', cut ? 'cut' : '', h.kind].join(' ');
    let g = `<path class="side" d="${HEX}" transform="translate(0 7)" fill="${t ? t.deep : '#b98f57'}"/><path class="top" d="${HEX}" fill="${t ? t.c : '#f6e3bb'}"/>`;
    if (h.kind === 'bunker') g += `<path d="${RIM}" fill="none" stroke="${INK}" stroke-opacity=".78" stroke-width="5" stroke-dasharray="9 3"/>`;
    if (h.kind === 'mid') g += `<path d="${RIM}" fill="${t ? 'none' : '#ffe9a8'}" stroke="#ffb400" stroke-width="5"/>`;
    if (h.kind === 'vault') g += `<path d="${RIM}" fill="${INK}" fill-opacity=".3" stroke="${CREAM}" stroke-width="2.6"/>`;
    if (cut) g += `<path d="${HEX}" fill="url(#hatch)"/>`;
    // Auszahlung als Münzen auf einem dunklen Schild
    const w = h.pay * 9 + 6, coins = Array.from({ length: h.pay }, (_, i) => `<circle cx="${(i - (h.pay - 1) / 2) * 9}" cy="24" r="3.5"/>`).join('');
    g += `<rect x="${-w / 2}" y="18" width="${w}" height="12" rx="6" fill="${INK}" fill-opacity=".86"/><g fill="${cut ? '#8d7f98' : '#ffcf33'}">${coins}</g>`;
    const stake = sel ? pick.n : 0;
    if (stake && foe) { // Angriff: Das Feld wird zum kleinen Rad
      const p = R.odds(s, stake, h.chips, R.EDGE[h.kind], [pick.load, false]);
      g += `<g class="pie"><circle cy="-5" r="24" fill="${CREAM}"/><g transform="translate(0 -5)"><circle r="21.5" fill="${t.c}" stroke="${t.deep}"/><path d="${slices(p, 21.5)}" fill="${TEAM[s.cur].c}"/><circle r="12.5" fill="${CREAM}"/><text y="5" class="num" style="font-size:13px">${Math.round(p * 100)}</text></g></g>`;
    } else if (o !== null || stake) {
      const n = h.chips + stake, c = stake ? TEAM[s.cur] : t;
      g += `<g transform="translate(0 -6)"><circle r="16.5" cy="1.8" fill="${INK}" fill-opacity=".35"/><circle r="16.5" fill="${CREAM}"/><circle r="14.6" fill="none" stroke="${c.c}" stroke-width="3.4" stroke-dasharray="7.64 7.64"/><text y="6.3" class="num">${n}</text></g>`;
    } else if (h.kind === 'mid') g += `<g transform="translate(0 -6)">${glyph('star', 0, 0, 34, '#e08a00')}</g>`;
    else if (h.crate) g += `<g class="crate">${glyph('crate', 0, -7, 31, '#8a4b12')}</g>`;
    if (h.crate && (o !== null || h.kind === 'mid' || stake)) g += `<g class="crate small"><circle cx="-22" cy="-17" r="11.5" fill="${CREAM}"/>${glyph('crate', -22, -17, 17, '#8a4b12')}</g>`;
    if (h.kind === 'vault') g += `<circle cx="22" cy="-17" r="11.5" fill="${INK}"/>${glyph('vault', 22, -17, 17, CREAM)}`;
    if (h.kind === 'bunker') g += `<circle cx="22" cy="-17" r="11.5" fill="${INK}"/>${glyph('shield', 22, -17, 16, CREAM)}`;
    if (h.kind === 'mid' && o !== null) g += `<circle cx="22" cy="-17" r="11.5" fill="#ffb400"/>${glyph('star', 22, -17, 17, INK)}`;
    if (cut) g += `<circle cx="-22" cy="11" r="9.5" fill="${INK}"/>${glyph('link', -22, 11, 14, '#ffb0a0')}`;
    g += `<path class="ring" d="${HEX}"/>`;
    return `<g class="${cls}" data-k="${k}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" ${ctx.can.has(k) ? 'role="button" tabindex="0"' : 'role="img"'} aria-label="${label(k)}"><g class="lift">${g}</g></g>`;
  }
  const KIND = { land: 'Feld', mid: 'Jackpotfeld', bunker: 'Bunker', vault: 'Tresor' };
  function label(k) {
    const h = s.hexes[k];
    return `${h.owner === null ? 'Frei' : who(h.owner)}: ${KIND[h.kind]}, zahlt ${h.pay}${h.owner === null ? '' : ', ' + chips(h.chips)}${h.crate ? ', mit Kiste' : ''}`;
  }
  function drawBoard() {
    const can = new Set(), edge = new Set();
    if (mine()) {
      if (aim) (R.CARDS[aim].aim ? R.cardTargets(s, aim) : []).forEach((k) => { can.add(k); edge.add(k); });
      else R.targets(s).forEach((k) => { can.add(k); if (s.hexes[k].owner !== s.cur) edge.add(k); });
    }
    const ctx = { can, edge, linked: s.players.map((_, i) => R.linked(s, i)) };
    const keys = Object.keys(s.hexes).sort((a, b) => at(s.hexes[a])[1] - at(s.hexes[b])[1]);
    if (pick) keys.push(...keys.splice(keys.indexOf(pick.k), 1)); // das gewählte Feld liegt obenauf
    $('#board').innerHTML = `<defs><pattern id="hatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="4" height="8" fill="${INK}" fill-opacity=".42"/></pattern></defs>${keys.map((k) => tileHtml(k, ctx)).join('')}`;
  }
  const tile = (k) => $(`#board [data-k="${k}"] .lift`);
  function wobble(k, cls) { const e = tile(k); if (e) { e.classList.remove(cls); void e.getBoundingClientRect(); e.classList.add(cls); } }

  /* ---------- Spieler ---------- */
  function drawPlayers() {
    const v = s.players.map((_, i) => R.worth(s, i)), top = Math.max(...v);
    $('#players').innerHTML = s.players.map((p, i) => `<div class="card t${i}${i === s.cur && !s.over ? ' on' : ''}${p.out ? ' out' : ''}" data-i="${i}" aria-label="${who(i)}: Vermögen ${v[i]}, Kasse ${p.bank}">
      ${face(i, p.out ? 'sad' : v[i] === top && s.round > 1 ? 'happy' : 'calm')}<div><b>${p.out ? 'raus' : v[i]}</b><span>${icon('chip')}${p.bank}</span></div>${p.bot ? '<i>Bot</i>' : ''}</div>`).join('');
  }
  function float(i, text, good = true) {
    const c = $(`#players [data-i="${i}"]`); if (!c) return;
    const r = c.getBoundingClientRect(), e = document.createElement('div');
    e.className = 'float' + (good ? '' : ' bad'); e.textContent = text; e.style.left = r.left + r.width / 2 + 'px'; e.style.top = r.bottom - 6 + 'px';
    document.body.append(e); setTimeout(() => e.remove(), 1300);
  }
  let toastOut;
  function toast(html, ms = 1500) {
    const e = $('#toast'); e.innerHTML = html; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show');
    clearTimeout(toastOut); toastOut = setTimeout(() => e.classList.remove('show'), fast ? ms * 0.5 : ms);
  }

  /* ---------- Pult ---------- */
  const cardBtn = (id, extra = '') => `<button class="trick${extra}" data-card="${id}">${icon(id)}<span>${R.CARDS[id].name}</span></button>`;
  function drawDesk() {
    const d = $('#desk'), i = ask ? ask.i : s.cur, p = s.players[i];
    d.className = `t${i}`;
    const head = (title, right = `${icon('chip')}<b>${p.bank}</b>`) => `<div class="head">${face(i, ask && ask.kind === 'again' ? 'sad' : 'calm')}<h2>${title}</h2><div class="bank">${right}</div></div>`;
    const name = solo() && !p.bot ? 'Du bist' : `${who(i)} ist`;

    if (ask && ask.kind === 'defend') {
      const u = s.duel, most = R.maxRaise(s), has = p.cards.includes('load'), h = s.hexes[u.k];
      const p0 = (n) => 1 - R.odds(s, u.a, u.d + n, u.edge, [u.load[0], ask.load]);
      const steps = [...new Set([0, Math.ceil(most / 2), most])];
      d.innerHTML = head(`${solo() ? 'Du verteidigst' : `${who(i)}, verteidigen!`}`) + `<p class="hint">${tag(u.att)} setzt ${chips(u.a)} auf ${h.kind === 'vault' ? 'deinen Tresor' : 'dein Feld'}.</p>
        <div class="row steps">${steps.map((n) => `<button class="go" data-raise="${n}"><b>${n ? '+' + n : 'Halten'}</b><small>${pct(p0(n))}</small></button>`).join('')}</div>${has ? `<div class="row">${cardBtn('load', ask.load ? ' lit' : '')}</div>` : ''}`;
      return;
    }
    if (ask && ask.kind === 'again') {
      d.innerHTML = head(solo() ? 'Du hast verloren' : `${who(i)} verliert`) + `<p class="hint">Noch steht nichts fest: Die Karte „Nochmal!“ dreht das Rad ein zweites Mal.</p>
        <div class="row steps"><button class="plain" data-again="0">Hinnehmen</button><button class="go" data-again="1">${icon('again')}Nochmal drehen</button></div>`;
      return;
    }
    if (s.over) { d.innerHTML = head('Kasse zu', '') + '<p class="hint">Alle Chips werden gezählt.</p>'; return; }
    if (!mine()) {
      const bots = p.bot && !ask && s.players.some((x) => !x.bot);
      d.innerHTML = head(p.bot ? `${who(i)} ist dran` : `${name} dran`) + `<p class="hint">${say || (p.bot ? 'Der Bot rechnet.' : '&nbsp;')}</p>${bots ? `<div class="row end"><button class="plain" id="fast" aria-pressed="${fast}">${fast ? 'Normales Tempo' : 'Vorspulen'}</button></div>` : ''}`;
      return;
    }
    const moves = `<span class="moves" aria-label="${s.moves} Züge übrig">${'<i></i>'.repeat(s.moves)}</span>`;
    if (aim) {
      const c = R.CARDS[aim], ok = R.canPlay(s, aim);
      d.innerHTML = head(c.name, icon(aim)) + `<p class="hint">${c.text}${c.duel ? ' Du kannst sie einsetzen, sobald es so weit ist.' : ok ? (c.aim ? ' <b>Tippe ein markiertes Feld an.</b>' : '') : ' <b>Gerade gibt es dafür kein Ziel.</b>'}</p>
        <div class="row"><button class="plain" data-close>Zurück</button>${ok && !c.aim ? '<button class="go" data-play>Ausspielen</button>' : ''}</div>`;
      return;
    }
    if (pick) {
      const h = s.hexes[pick.k], own = h.owner === s.cur, foe = h.owner !== null && !own, most = R.maxStake(s, pick.k), base = own ? h.chips : 0;
      const slots = Array.from({ length: R.CAP }, (_, x) => `<i class="${x < base ? 'old' : x < base + pick.n ? 'in' : x < base + most ? '' : 'no'}"></i>`).join('');
      const edge = R.EDGE[h.kind], p = foe ? R.odds(s, pick.n, h.chips, edge, [pick.load, false]) : 0;
      const what = foe ? `${who(h.owner)}: ${chips(h.chips)}${edge ? ` + ${edge} für ${h.kind === 'vault' ? 'den Tresor' : 'den Bunker'}` : ''}` : own ? 'Dein Feld verstärken' : `${h.kind === 'mid' ? 'Jackpotfeld' : h.kind === 'bunker' ? 'Freier Bunker' : 'Freies Feld'}, zahlt ${h.pay}`;
      d.innerHTML = head(what) + `<div class="slots" id="slots" role="slider" tabindex="0" aria-label="Einsatz" aria-valuemin="1" aria-valuemax="${most}" aria-valuenow="${pick.n}">${slots}</div>
        <div class="row"><button class="plain x" data-close aria-label="Zurück">✕</button>${foe && R.me(s).cards.includes('load') ? cardBtn('load', pick.load ? ' lit' : '') : ''}<button class="go" data-go>${foe ? `${pick.n} setzen: <b>${pct(p)}</b>` : `${chips(pick.n)} setzen`}</button></div>`;
      return;
    }
    const broke = !R.me(s).bank, hint = !s.moves ? 'Keine Züge mehr. Beende deinen Zug.' : broke ? 'Die Kasse ist leer. Beende deinen Zug.' : s.turns <= s.n ? `${s.turns === 1 && s.moves === 1 ? 'Wer anfängt, setzt nur einmal. ' : ''}Tippe ein umrandetes Feld an und setze Chips darauf.` : `Noch ${s.moves === 1 ? 'ein Zug' : s.moves + ' Züge'}. Nächstes Mal bekommst du ${R.income(s, s.cur)}.`;
    d.innerHTML = head(`${name} dran${moves}`) + `<p class="hint">${hint}</p><div class="row tricks">${R.me(s).cards.map((c) => cardBtn(c, R.CARDS[c].duel ? ' duel' : '')).join('')}<button class="${s.moves && !broke ? 'plain' : 'go'} done" data-end>Zug beenden</button></div>`;
  }
  function draw() {
    $('#table').className = `n${s.n}`; $('#board').setAttribute('viewBox', VIEW[s.n] || VIEW[4]);
    $('#round').innerHTML = s.round === s.rounds ? '<b>Letzte Runde</b>' : `<b>Runde ${s.round}</b> von ${s.rounds}`;
    $('#pot b').textContent = s.pot;
    drawBoard(); drawPlayers(); drawDesk();
  }
  function save() { store.set(SAVE, s && !s.over ? { s, conf } : null); }
  function saveConf() { store.set(CONF, conf); }

  /* ---------- Ereignisse abspielen ---------- */
  async function show(ev) {
    const q = s && isBot(s.cur) ? 0.75 : 1;
    for (const e of ev) {
      if (e.t === 'round') { if (e.n === s.rounds) { play('turn'); toast('<b>Letzte Runde!</b>Der Reichste fängt an, der Ärmste hat das letzte Wort.', 2600); await wait(2300); } }
      if (e.t === 'drop') { draw(); wobble(e.k, 'drop'); await wait(260); }
      if (e.t === 'comfort' && s.players.some((p) => !p.bot)) { play('card'); float(e.i, R.CARDS[e.card].name); if (!isBot(e.i)) { toast(`<b>Trostkarte für ${who(e.i)}</b>${R.CARDS[e.card].name}: ${R.CARDS[e.card].text}`, 2400); await wait(1500); } else await wait(400); }
      if (e.t === 'income') { draw(); if (e.n) { play('coin'); float(e.i, '+' + e.n); } await wait(350 * q); }
      if (e.t === 'pull') await slot(e);
      if (e.t === 'place') { play('chips', e.n); draw(); wobble(e.k, 'pop'); await wait(180 * q); }
      if (e.t === 'crate') { play('crate'); draw(); toast(e.card ? `<b>Kiste: ${R.CARDS[e.card].name}</b>${R.CARDS[e.card].text}` : `<b>Kiste: ${e.chips} Chips</b>Mehr als ${R.HAND} Karten passen nicht auf die Hand.`, isBot(e.i) ? 1300 : 2300); await wait(isBot(e.i) ? 700 : 500); }
      if (e.t === 'card') { play('card'); if (isBot(e.i)) { toast(`<b>${who(e.i)} spielt ${R.CARDS[e.id].name}</b>${R.CARDS[e.id].text}`, 1700); await wait(1000); } }
      if (['bribe', 'ball', 'vein', 'alarm'].includes(e.t)) { draw(); wobble(e.k, e.t === 'ball' ? 'shake' : 'pop'); play(e.t === 'ball' ? 'attack' : 'chips', 4); await wait(400); }
      if (e.t === 'steal') { float(e.from, '−' + e.n, false); float(e.i, '+' + e.n); play('coin'); await wait(220); }
      if (e.t === 'duel') { draw(); wobble(e.k, e.taken ? 'pop' : 'shake'); }
      if (e.t === 'rob') { play('rob'); toast(`<b>Tresor geknackt!</b>${who(e.i)} erbeutet ${e.n} Chips. ${who(e.from)} zieht um.`, 2400); float(e.i, '+' + e.n); await wait(1700); }
      if (e.t === 'home') { draw(); wobble(e.k, 'drop'); await wait(350); }
      if (e.t === 'out') { play('lose'); toast(`<b>${who(e.i)} ist pleite</b>Kein Feld mehr übrig.`, 2000); await wait(1500); }
      if (e.t === 'final') { draw(); play('jackpot'); wobble(R.MID, 'pop'); float(e.i, '+' + e.n); toast(`<b>Der Jackpot geht an ${who(e.i)}</b>${e.n} Chips für die Mitte.`, 2600); await wait(2200); }
      if (e.t === 'over') finish();
    }
  }
  /** Der Automat in der Mitte: dreimal die 7 leert den Jackpot. */
  async function slot(e) {
    const box = $('#slot'), reels = [...box.querySelectorAll('span')], signs = ['7', '★', '♣\uFE0E', '7', '♦\uFE0E', 'BAR'], q = isBot(e.i) ? 0.6 : 1;
    const end = e.won ? ['7', '7', '7'] : [['7', '7', '★'], ['7', '7', '♣\uFE0E'], ['★', '7', '♦\uFE0E'], ['BAR', '★', '7']][Math.floor(Math.random() * 4)];
    box.className = ''; box.hidden = false; box.querySelector('p').innerHTML = `${who(e.i)} hält die Mitte und zieht um ${chips(e.n)}`;
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 6; i++) { reels.forEach((x, j) => { if (j >= r) x.textContent = signs[(i * (j + 2) + r) % signs.length]; }); play('tick'); await wait(65 * q); }
      reels[r].textContent = end[r]; play('chips', 1);
    }
    if (e.won) { box.className = 'won'; play('jackpot'); float(e.i, '+' + e.n); rain(TEAM[e.i].c, 40); }
    box.querySelector('p').textContent = e.won ? `Jackpot! ${chips(e.n)} für ${who(e.i)}` : 'Knapp daneben.';
    draw(); await wait(e.won ? 1700 : 650 * q); box.hidden = true;
  }
  function rain(color, n = 70) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div'); c.className = 'rain'; c.style.cssText = `left:${Math.random() * 100}vw;--c:${[color, '#ffcf33', CREAM][i % 3]};animation-duration:${1.5 + Math.random() * 1.6}s;animation-delay:${Math.random() * 0.7}s`;
      ($('#veil').hidden ? document.body : $('#veil')).append(c); setTimeout(() => c.remove(), 4200);
    }
  }

  /* ---------- Duell ---------- */
  let spun = 0, spinAnim = null;
  /** Jeder Chip ist ein Fach am Rad. Wer 6 von 9 Fächern hat, gewinnt zwei von drei Malen. */
  function pockets() {
    const d = s.duel, p = R.duelOdds(s), nd = d.d + d.edge, n = d.a + nd, l = []; let a = 0, seenA = 0, seenD = 0;
    for (let i = 0; i < n; i++) {
      const att = Math.floor((i + 1) * d.a / n) > Math.floor(i * d.a / n), w = att ? p / d.a : (1 - p) / nd;
      l.push({ att, from: a, w, extra: !att && seenD >= d.d }); a += w; if (att) seenA++; else seenD++;
    }
    return l;
  }
  function drawWheel() {
    const d = s.duel, l = pockets(), pt = (t, r) => `${(r * Math.sin(t * 2 * Math.PI)).toFixed(2)} ${(-r * Math.cos(t * 2 * Math.PI)).toFixed(2)}`;
    $('#wheel').innerHTML = `<circle r="108" fill="${INK}"/><circle r="104" fill="#c98a1b"/><circle r="104" fill="none" stroke="#ffe08a" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${(99.5 * Math.sin(i * Math.PI / 6)).toFixed(1)}" cy="${(-99.5 * Math.cos(i * Math.PI / 6)).toFixed(1)}" r="2.2" fill="#fff3dc"/>`).join('')}
      <g id="spin" style="transform:rotate(${spun}deg)">${l.map((x) => `<path d="M${pt(x.from, 40)}L${pt(x.from, 95)}A95 95 0 ${x.w > 0.5 ? 1 : 0} 1 ${pt(x.from + x.w, 95)}L${pt(x.from + x.w, 40)}z" fill="${x.att ? TEAM[d.att].c : x.extra ? TEAM[d.def].deep : TEAM[d.def].c}" stroke="${CREAM}" stroke-width="1.6"/>${x.extra ? `<circle cx="${pt(x.from + x.w / 2, 80).split(' ')[0]}" cy="${pt(x.from + x.w / 2, 80).split(' ')[1]}" r="3.4" fill="${CREAM}"/>` : ''}`).join('')}</g>
      <circle r="42" fill="${INK}"/><g transform="translate(-17 0) scale(.86)">${faceG(d.att)}</g><g transform="translate(17 0) scale(.86)">${faceG(d.def)}</g>`;
    const p = R.duelOdds(s);
    $('#versus').innerHTML = `<div class="t${d.att}"><b>${pct(p)}</b><span>${who(d.att)} · ${d.a}</span></div><div class="t${d.def}"><b>${pct(1 - p)}</b><span>${who(d.def)} · ${d.d}${d.edge ? `+${d.edge}` : ''}</span></div>`;
  }
  async function spinWheel(ms) {
    const d = R.spin(s), l = pockets(), p = R.duelOdds(s), side = l.filter((x) => x.att === d.attWins), t = d.attWins ? d.u / p : (d.u - p) / (1 - p), f = Math.min(side.length - 1e-6, t * side.length);
    const x = side[Math.floor(f)], stop = (x.from + x.w * (0.12 + 0.76 * (f % 1))) * 360, from = spun, to = from + 360 * 4 + ((360 - stop - from) % 360 + 360) % 360;
    spun = to % 360;
    const g = $('#spin'), ease = 'cubic-bezier(.13,.68,.18,1)';
    if (calm) ms = 300;
    ms *= Math.max(0.4, hurry());
    spinAnim = g.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: ms, easing: ease, fill: 'forwards' });
    for (let k = 0, a = 0; a < ms * 0.9; k++) { setTimeout(() => play('tick'), a); a += 45 + 260 * (a / ms) ** 2.4; }
    await live(spinAnim.finished.catch(() => {})); spinAnim = null;
    while (paused) await wait(60);
    g.style.transform = `rotate(${spun}deg)`;
  }
  async function duel() {
    const d = s.duel, watch = isBot(d.att) && isBot(d.def), box = $('#duel');
    busy = true; pick = null; draw(); play('attack'); wobble(d.k, 'shake');
    say = `${tag(d.att)} greift ${d.edge && s.hexes[d.k].kind === 'vault' ? `den Tresor von ${tag(d.def)}` : tag(d.def)} an.`; drawDesk();
    await wait(watch ? 300 : 420);
    $('#verdict').textContent = ''; box.className = ''; box.hidden = false; drawWheel();
    if (d.stage === 'defend') {
      let a = { n: 0, load: false };
      if (isBot(d.def)) { await wait(watch ? 200 : 450); a = window.Bot.defence(s); }
      else if (R.maxRaise(s) || s.players[d.def].cards.includes('load')) a = await question({ kind: 'defend', i: d.def, load: false });
      else await wait(500);
      const ev = R.defend(s, a.n, a.load);
      if (ev.length || a.load) { play('chips', a.n + 1); drawBoard(); drawPlayers(); drawWheel(); say = `${tag(d.def)} ${ev.length ? `legt ${a.n} nach` : 'hält'}${a.load ? ' und zinkt das Rad' : ''}.`; drawDesk(); await wait(watch ? 250 : 550); }
    }
    for (;;) {
      if (d.stage === 'spin') await spinWheel(watch ? 1150 : 2100);
      const lose = d.attWins ? d.def : d.att, win = d.attWins ? d.att : d.def;
      box.className = `t${win} done`; $('#verdict').textContent = d.attWins ? `${who(win)} erobert!` : `${who(win)} hält!`;
      const good = solo() ? !isBot(win) : true; play(good ? 'win' : 'lose');
      if (d.stage !== 'again') break;
      await wait(watch ? 300 : 500);
      const yes = isBot(lose) ? window.Bot.again(s) : await question({ kind: 'again', i: lose });
      R.again(s, yes);
      if (!yes) break;
      play('card'); box.className = ''; $('#verdict').textContent = 'Nochmal!'; say = `${tag(lose)} dreht noch einmal.`; drawDesk(); await wait(500); $('#verdict').textContent = '';
    }
    await wait(watch ? 450 : 750); box.hidden = true;
    const ev = R.settle(s), e = ev[0];
    say = e.taken ? `${tag(e.win)} erobert das Feld${e.prize ? ` und kassiert ${chips(e.prize)}` : ''}.` : `${tag(e.win)} hält das Feld${e.prize ? ` und kassiert ${chips(e.prize)}` : ''}.`;
    drawDesk(); await show(ev); say = '';
  }
  function question(q) { return live(new Promise((done) => { ask = { ...q, done: (v) => { ask = null; drawDesk(); done(v); } }; if (!solo() || q.kind === 'defend') play('turn'); drawDesk(); })); }

  /* ---------- Züge ---------- */
  function rest() { // zurück an den Menschen, der dran ist
    if (s.over) return;
    busy = false; pick = null; aim = null; say = ''; save(); draw();
  }
  async function commit() {
    const { k, n, load } = pick, foe = s.hexes[k].owner !== null && s.hexes[k].owner !== s.cur;
    busy = true; pick = null;
    if (foe) { R.attack(s, k, n, load); await duel(); } else await show(R.place(s, k, n));
    rest();
  }
  async function playCard(id, k) { busy = true; aim = null; await show(R.play(s, id, k)); rest(); }
  async function endTurn() {
    busy = true; pick = null; aim = null; say = '';
    const ev = R.endTurn(s); save(); draw();
    if (!isBot(s.cur)) fast = false;
    await show(ev);
    if (s.over) return;
    if (isBot(s.cur)) { botTurn(); return; }
    if (!solo()) play('turn');
    rest();
  }
  async function botTurn() {
    busy = true; save(); draw(); await wait(350);
    while (!s.over) {
      s.level = conf.level;
      const a = window.Bot.next(s);
      if (a.do === 'end') break;
      if (a.do === 'card') await show(R.play(s, a.id, a.k));
      if (a.do === 'place') { const own = s.hexes[a.k].owner === s.cur; say = `${tag(s.cur)} setzt ${chips(a.n)} auf ${own ? 'das eigene Feld' : 'ein freies Feld'}.`; await show(R.place(s, a.k, a.n)); await wait(380); }
      if (a.do === 'attack') { R.attack(s, a.k, a.n, a.load); await duel(); }
      if (!s.over) { save(); draw(); await wait(200); }
    }
    if (!s.over) endTurn();
  }

  /* ---------- Bedienung ---------- */
  function choose(k) {
    const h = s.hexes[k], most = R.maxStake(s, k), own = h.owner === s.cur;
    if (pick && pick.k === k) { commit(); return; }
    if (!s.moves) { toast('Du hast keine Züge mehr.', 1100); return; }
    if (!most) { pick = null; toast(h.owner !== null && !own && s.round === 1 && R.borders(s, k, s.cur) ? 'In der ersten Runde greift noch niemand an.' : !R.me(s).bank ? 'Die Kasse ist leer.' : own ? `Hier liegen schon ${R.CAP} Chips, mehr passt nicht.` : 'Du kommst nur an Felder neben deinem Land.', 1500); draw(); return; }
    pick = { k, n: own ? Math.min(3, most) : h.owner === null ? Math.min(2, most) : most, load: false };
    play('tap'); draw();
  }
  function onBoard(e) {
    const g = e.target.closest('[data-k]');
    if (!g) { if (mine() && (pick || aim)) { pick = null; aim = null; draw(); } return; }
    if (!mine()) return;
    const k = g.dataset.k;
    if (!aim) { choose(k); return; }
    if (R.CARDS[aim].aim && R.canPlay(s, aim) && R.cardTargets(s, aim).includes(k)) playCard(aim, k); else { aim = null; choose(k); }
  }
  $('#board').addEventListener('click', onBoard);
  $('#board').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBoard(e); } });

  /* Einsatz: auf die Fächer tippen oder darüber wischen */
  function setStake(n) {
    const most = R.maxStake(s, pick.k); n = Math.max(1, Math.min(most, n));
    if (n !== pick.n) { pick.n = n; play('chips', 1); draw(); }
  }
  let sliding = false;
  function slide(e) {
    const box = $('#slots'); if (!box || !pick) return;
    const r = box.getBoundingClientRect(), h = s.hexes[pick.k], base = h.owner === s.cur ? h.chips : 0;
    setStake(Math.ceil((e.clientX - r.left) / r.width * R.CAP) - base);
  }
  $('#desk').addEventListener('pointerdown', (e) => { if (e.target.closest('#slots') && mine()) { sliding = true; e.preventDefault(); slide(e); } });
  addEventListener('pointermove', (e) => { if (sliding) slide(e); });
  ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => { sliding = false; }));

  $('#desk').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || paused) return;
    if (b.id === 'fast') { fast = !fast; play('tap'); drawDesk(); return; }
    if (ask) {
      if (b.dataset.card === 'load') { ask.load = !ask.load; play('card'); drawDesk(); } else if (b.dataset.raise) ask.done({ n: +b.dataset.raise, load: ask.load }); else if (b.dataset.again) ask.done(b.dataset.again === '1');
      return;
    }
    if (!mine()) return;
    if ('end' in b.dataset) { play('tap'); endTurn(); } else if ('close' in b.dataset) { pick = null; aim = null; play('tap'); draw(); } else if ('go' in b.dataset) commit(); else if ('play' in b.dataset) playCard(aim);
    else if (b.dataset.card) { play('tap'); if (pick) pick.load = !pick.load; else aim = b.dataset.card; draw(); }
  });
  $('#duel').addEventListener('click', () => { if (spinAnim) spinAnim.updatePlaybackRate(4); });
  $('#pot').addEventListener('click', () => { if (s && !s.over) toast(`<b>Jackpot: ${s.pot}</b>Wer die Mitte hält, zieht vor jedem Zug: 1 von 3 Mal gehört alles dir. Am Ende bekommt ihn, wer die Mitte hält.`, 3400); });
  $('#players').addEventListener('click', (e) => {
    const c = e.target.closest('[data-i]'); if (!c || !s || s.over) return;
    const i = +c.dataset.i, p = s.players[i]; if (p.out) return;
    toast(`<b>${who(i)}: ${R.worth(s, i)} Vermögen</b>Kasse ${p.bank}, zahlt ${R.income(s, i)} pro Runde. ${p.cards.length ? 'Karten: ' + p.cards.map((x) => R.CARDS[x].name).join(', ') + '.' : 'Keine Trickkarten.'}`, 3200);
  });
  addEventListener('pointerdown', () => window.Sound.wake(), { capture: true });
  document.addEventListener('keydown', (e) => {
    if (e.repeat && !/Arrow/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && !$('#veil').hidden) { const b = $('#sheet [data-esc]'); if (b) b.click(); return; }
    if (!mine()) return;
    if (e.key === 'Escape') { pick = null; aim = null; draw(); } else if (pick && (e.key === 'ArrowRight' || e.key === 'ArrowUp')) setStake(pick.n + 1); else if (pick && (e.key === 'ArrowLeft' || e.key === 'ArrowDown')) setStake(pick.n - 1);
    else if (pick && e.key === 'Enter' && !e.target.closest('button,[data-k]')) commit(); else if (e.key.toLowerCase() === 'e') endTurn();
  });

  /* ---------- Fenster ---------- */
  function sheet(html, cls = '') { $('#sheet').innerHTML = html; $('#sheet').className = cls; $('#veil').hidden = false; $('#sheet').scrollTop = 0; $('#sheet').focus({ preventScroll: true }); }
  function closeSheet() { $('#veil').hidden = true; paused = false; if (s && !busy) draw(); }
  const seg = (key, opts) => `<div class="seg" data-key="${key}">${opts.map(([v, t, off]) => `<button data-v="${v}" aria-pressed="${String(conf[key]) === String(v)}" ${off ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
  function fit() { conf.bots = Math.min(6 - conf.humans, Math.max(conf.humans === 1 ? 1 : 0, conf.bots)); }

  function openStart() {
    match++; s = null; busy = true; paused = false; ask = null; fast = false;
    ['#duel', '#slot'].forEach((q) => { $(q).hidden = true; }); $('#toast').classList.remove('show');
    fit(); drawStart();
  }
  function drawStart() {
    const n = conf.humans + conf.bots, old = store.get(SAVE), can = old && old.s && !old.s.over;
    sheet(`<div class="logo"><div class="gang">${Array.from({ length: n }, (_, i) => `<span>${face(i, 'happy')}<small>${i < conf.humans ? who(i) : 'Bot'}</small></span>`).join('')}</div><h1>Stakeout</h1><p>Chips setzen, Land holen, Tresore knacken.</p></div>
      ${can ? '<button class="go wide" id="resume">Weiterspielen</button>' : ''}
      <div class="opts"><label>Menschen</label>${seg('humans', [1, 2, 3, 4, 5, 6].map((v) => [v, v]))}<label>Bots</label>${seg('bots', [0, 1, 2, 3, 4, 5].map((v) => [v, v, conf.humans + v < 2 || conf.humans + v > 6]))}
      ${conf.bots ? `<label>Bots sind</label>${seg('level', [['easy', 'zahm'], ['normal', 'normal'], ['hard', 'fies']])}` : ''}<label>Partie</label>${seg('long', R.ROUNDS[n].map((r, i) => [!!i, `${r} Runden`]))}<label>Hausregel</label>${seg('house', [[true, 'Zufall'], [false, 'keine']])}</div>
      <button class="${can ? 'plain' : 'go'} wide" id="startBtn">${can ? 'Neue Partie' : "Los geht's"}</button><div class="links"><button class="link" id="rulesBtn">Regeln</button><button class="link" id="homeBtn">Alle Spiele</button></div>`, 'start');
  }
  function begin(first = 0) {
    saveConf(); match++; spun = 0; busy = true; paused = false; pick = aim = ask = null; fast = false; say = '';
    const ids = Object.keys(R.HOUSE).filter((x) => x !== 'none'), house = conf.house && conf.seen ? ids[Math.floor(Math.random() * ids.length)] : 'none';
    const seats = Array.from({ length: conf.humans + conf.bots }, (_, i) => i >= conf.humans);
    s = R.newGame(seats, { first, house, rounds: R.ROUNDS[seats.length][conf.long ? 1 : 0] });
    ['#duel', '#slot'].forEach((q) => { $(q).hidden = true; }); $('#veil').hidden = true;
    draw(); run(house !== 'none');
  }
  async function run(announce) {
    if (announce) { play('card'); toast(`<b>Hausregel: ${R.HOUSE[s.house].name}</b>${R.HOUSE[s.house].text}`, 2800); await wait(isBot(s.cur) ? 2200 : 900); }
    if (isBot(s.cur)) botTurn(); else { play('turn'); rest(); }
  }
  async function resume() {
    const old = store.get(SAVE); match++; s = old.s; conf = { ...conf, ...old.conf, sound: conf.sound, seen: conf.seen };
    busy = true; paused = false; pick = aim = ask = null; $('#veil').hidden = true; draw();
    if (s.duel) { await duel(); if (s.over) return; }
    if (isBot(s.cur)) botTurn(); else rest();
  }

  function openRules(back) {
    const row = (id, t) => `<li>${icon(id)}<div>${t}</div></li>`;
    sheet(`<h1>So läuft's</h1><ul class="rules">
      ${row('chip', `<b>3-mal setzen.</b> In jedem Zug legst du bis zu dreimal Chips: auf dein Land, auf ein freies Nachbarfeld oder auf ein fremdes. Mehr als ${R.CAP} passen auf kein Feld.`)}
      ${row('load', '<b>Duell.</b> Setzt du auf ein fremdes Feld, dreht sich das Rad. Jeder Chip ist ein Fach. Der Verteidiger darf bis zu 5 nachlegen. Der Sieger bekommt das Feld und die Hälfte der verlorenen Chips.')}
      ${row('link', `<b>Auszahlung.</b> Die Münzen auf einem Feld zahlen vor jedem deiner Züge, aber nur mit Verbindung zu deinem Tresor. In die Kasse passen dabei ${R.BANK}.`)}
      ${row('star', '<b>Jackpot.</b> Wer die Mitte hält, zieht vor seinem Zug am Automaten. Am Ende bekommt den Jackpot, wer die Mitte hält.')}
      ${row('vault', `<b>Tresor.</b> Er hat 4 Fächer extra am Rad. Wer ihn knackt, erbeutet ${R.LOOT} Chips, und das Opfer zieht auf ein anderes Feld um.`)}
      ${row('shield', '<b>Bunker.</b> 4 Fächer extra für den Verteidiger.')}
      ${row('crate', '<b>Kisten.</b> Darin steckt eine Trickkarte. Hol dir das Feld oder leg dort Chips dazu. Der Letzte bekommt jede Runde eine Karte geschenkt.')}
      ${row('again', '<b>Letzte Runde.</b> Der Reichste fängt an, der Ärmste hat das letzte Wort.')}
      ${row('shift', '<b>Start.</b> Später dran zu sein ist ein Vorteil. Deshalb starten die Letzten mit weniger Chips.')}
      </ul><p class="goal"><b>Es gewinnt das größte Vermögen:</b> alle Chips in der Kasse und auf dem Brett, dazu ${R.LAND} für jede Münze auf deinem Land.</p>
      <h2>Trickkarten</h2><ul class="rules small">${Object.entries(R.CARDS).map(([id, c]) => row(id, `<b>${c.name.replace(/!$/, '')}.</b> ${c.text}`)).join('')}</ul>
      ${s && s.house !== 'none' ? `<h2>Hausregel heute</h2><p><b>${R.HOUSE[s.house].name}.</b> ${R.HOUSE[s.house].text}</p>` : ''}<button class="go wide stick" id="okBtn" data-esc>Verstanden</button>`, 'text');
    $('#okBtn').onclick = back;
  }
  function openMenu() {
    if (!s || s.over || !$('#veil').hidden) return;
    paused = true;
    sheet(`<h1>Pause</h1>${s.house !== 'none' ? `<p class="mid"><b>Hausregel: ${R.HOUSE[s.house].name}.</b> ${R.HOUSE[s.house].text}</p>` : ''}
      <button class="go wide" id="contBtn" data-esc>Weiterspielen</button><button class="plain wide" id="rulesBtn">Regeln und Trickkarten</button><button class="plain wide" id="soundBtn">Ton: ${window.Sound.on ? 'an' : 'aus'}</button>${window.Bande.inApp || !document.documentElement.requestFullscreen ? '' : '<button class="plain wide" id="fullBtn">Vollbild</button>'}
      <button class="plain wide" id="newBtn">Neue Partie</button><button class="plain wide" id="homeBtn">Alle Spiele</button><p class="mid dim">Deine Partie bleibt gespeichert.</p>`, 'menu');
  }
  $('#menuBtn').addEventListener('click', openMenu);
  $('#sheet').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    play('tap');
    if (b.dataset.v !== undefined) { const k = b.parentNode.dataset.key, v = b.dataset.v; conf[k] = /^\d$/.test(v) ? +v : v === 'true' ? true : v === 'false' ? false : v; fit(); saveConf(); drawStart(); return; }
    ({
      resume, contBtn: closeSheet, homeBtn: () => window.Bande.home(), newBtn: openStart,
      startBtn: () => { if (conf.seen) begin(); else openRules(() => { begin(); conf.seen = true; saveConf(); }); },
      rulesBtn: () => openRules(s ? () => { closeSheet(); openMenu(); } : drawStart),
      soundBtn: () => { window.Sound.on = conf.sound = !window.Sound.on; saveConf(); b.textContent = `Ton: ${conf.sound ? 'an' : 'aus'}`; },
      fullBtn: () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => {}); },
      again: () => begin((s.first + 1) % s.n), otherBtn: openStart,
    }[b.id] || (() => {}))();
  });

  /* ---------- Schluss ---------- */
  function awards() {
    const p = s.players, l = [], best = (f) => p.map((x, i) => [f(x, i), i]).sort((a, b) => b[0] - a[0]);
    const luck = best((x) => (x.won + x.lost >= 4 ? x.won / (x.won + x.lost) : 0)), rob = best((x) => x.heists), land = best((_, i) => R.owned(s, i).length);
    if (rob[0][0]) l.push(`<b>Panzerknacker:</b> ${who(rob[0][1])} mit ${rob[0][0] === 1 ? 'einem Tresor' : rob[0][0] + ' Tresoren'}`);
    if (luck[0][0] > 0.5) { const x = p[luck[0][1]]; l.push(`<b>Glückspilz:</b> ${who(luck[0][1])} gewinnt ${x.won} von ${x.won + x.lost} Duellen`); }
    if (luck.length && l.length < 2) l.push(`<b>Großgrundbesitz:</b> ${who(land[0][1])} mit ${land[0][0]} Feldern`);
    return l.slice(0, 2);
  }
  async function finish() {
    const order = R.ranking(s), w = order[0], human = !isBot(w), top = R.worth(s, w);
    busy = true; save(); draw(); if (human) window.Bande.win(w);
    await wait(500);
    const rows = order.map((i, n) => {
      const p = s.players[i], own = R.owned(s, i), on = own.reduce((t, k) => t + s.hexes[k].chips, 0), land = own.reduce((t, k) => t + R.LAND * s.hexes[k].pay, 0), v = p.bank + on + land;
      return `<li class="t${i}">${face(i, n ? 'sad' : 'happy')}<div><span>${who(i)}${p.bot ? ' (Bot)' : ''}</span><div class="bar" style="--w:${p.out ? 0 : v / top * 100}%"><i style="flex:${land}"></i><i style="flex:${on}"></i><i style="flex:${p.bank}"></i></div></div><b>${p.out ? 'raus' : v}</b></li>`;
    }).join('');
    sheet(`<h1 class="t${w}">${solo() && human ? 'Du gewinnst!' : `${who(w)} gewinnt!`}</h1><ol class="rank">${rows}</ol><p class="key"><i></i>Land<i></i>Chips auf dem Brett<i></i>Kasse</p><ul class="awards">${awards().map((x) => `<li>${x}</li>`).join('')}</ul>
      <button class="go wide" id="again">Revanche</button><button class="plain wide" id="otherBtn">Andere Partie</button><div class="links"><button class="link" id="homeBtn">Alle Spiele</button></div>`, 'end');
    play(human ? 'fanfare' : 'lose'); if (human) rain(TEAM[w].c);
  }

  /* ---------- Start ---------- */
  window.Sound.on = conf.sound;
  window.Bande.onPause((p) => { paused = p || !$('#veil').hidden && !!s && !s.over; if (spinAnim) { if (p) spinAnim.pause(); else spinAnim.play(); } });
  if (window.Bande.players) { conf.humans = window.Bande.players; if (conf.humans > 1 && !(store.get(CONF) || {}).bots) conf.bots = 0; }
  store.set('stakeout-save-1', null); // Spielstände des alten Stakeout passen nicht mehr
  openStart();
  window.stakeout = { get s() { return s; }, get busy() { return busy; }, get ask() { return ask; } }; // für die Tests
}
