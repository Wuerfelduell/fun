/* Ablauf und Oberfläche. Regeln in regeln.js, Bots in bot.js, Zeichnungen in figuren.js. */
(() => {
  const R = window.Regeln, F = window.Figuren, $ = (q) => document.querySelector(q), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, NAME = Bande.names, SCHRIFT = ['#fff', '#fff', '#3a1238', '#fff'];
  const TEMPO = window.TESTLAUF || 1;           // Tests spielen schneller
  const M = F.muenze, ST = F.stern;
  const lies = (k) => { try { return JSON.parse(localStorage.getItem('luegenbaron.' + k)); } catch (e) { return null; } };
  const merk = (k, v) => { try { if (v === null) localStorage.removeItem('luegenbaron.' + k); else localStorage.setItem('luegenbaron.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } };

  let s = null;                                  // Spielstand
  let schritt = 'start';                         // start | gib | geheim | bereit | ansagen | licht | wirbel | ergebnis | ende
  let werBietet = 0, claim = 0, honest = null;   // Eingabe beim geheimen Bieten
  let licht = null;                              // laufendes Rampenlicht: Zeit, Meinungen, Pläne der Bots
  let folge = null;                              // letztes Ergebnis
  let warte = [];                                // geplante Schritte, stehen in der Pause still
  let kinds = null, rounds = 6;
  Ton.setze(lies('ton') !== false);

  const farbe = (seat) => `--c:${FARBE[seat]};--s:${SCHRIFT[seat]}`;
  const menschen = () => s.players.filter((p) => p.kind === 'mensch').length;
  const solo = () => menschen() === 1;
  const istDu = (i) => solo() && s.players[i].kind === 'mensch';
  /** „Rot zahlt“ oder „Du zahlst“ */
  const wer = (i, er, du) => `${istDu(i) ? 'Du' : NAME[s.players[i].seat]} ${istDu(i) ? du : er}`;
  const wem = (i) => (istDu(i) ? 'dich' : NAME[s.players[i].seat]);
  const gold = (n) => `<span class="nw">${n} ${M}</span>`;
  const sterne = (n) => `<span class="nw">${n} ${ST}</span>`;
  const MENÜ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4,7H20M4,12H20M4,17H20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  const menüknopf = (k = '') => `<button class="rund ${k}" data-a="menue" aria-label="Menü">${MENÜ}</button>`;
  const spät = (ms, fn) => warte.push({ t: ms * TEMPO, fn });
  const bilder = (ids) => `<div class="bilder ${ids.length > 1 ? 'viele' : ''}">${ids.slice(-3).map(F.ding).join('')}</div>`;
  const namen = (ids) => ids.map((i) => R.DINGE[i].name).join(' und ');

  /* ---------- Bausteine ---------- */
  function los() {
    const viele = s.lot.length > 1, kann = s.lot.filter((i) => R.DINGE[i].kann);
    const text = viele ? (kann.length ? kann.map((i) => R.DINGE[i].text).join(' ') : 'Keiner wollte es, jetzt gibt es alles zusammen.') : R.DINGE[s.lot[0]].text;
    return `<section class="los">${bilder(s.lot)}<div><h2 lang="de">${viele ? `${s.lot.length} Stücke im Paket` : namen(s.lot)}</h2><p class="viel">${sterne(R.wert(s))}</p><p>${text}</p></div></section>`;
  }
  function danach() {
    const n = s.deck[s.round];
    if (!n) return '<p class="danach">Letzte Runde. Am Ende zählen je 5 Gold wie ein Stern.</p>';
    return `<p class="danach">Danach: ${R.DINGE[n].name} ${sterne(R.DINGE[n].stars)}</p>`;
  }
  const hilft = (p) => p.items.filter((i) => ['zopf', 'bohne', 'rohr'].includes(i));
  const stand = (extras = s.players.some((p) => hilft(p).length)) => `<div class="stand">${s.players.map((p) => `<div style="${farbe(p.seat)}">${F.baron(p.seat, { nase: p.nose })}${extras ? `<div class="extras">${hilft(p).map(F.ding).join('')}</div>` : ''}${gold(p.gold)} ${sterne(p.stars)}</div>`).join('')}</div>`;

  /* ---------- Start ---------- */
  function start() {
    schritt = 'start'; warte = []; licht = null; app.className = '';
    if (!kinds) sitze(Bande.players || 1);
    const alt = lies('stand');
    app.innerHTML = `<div class="seite start">
      <h1>Lügenbaron</h1>
      <div class="bild">${F.baron(0, { nase: 5, miene: 'frech' })}</div>
      <p class="kurz">Sag laut, was du zahlst. Steck heimlich Gold oder Steine in den Sack. Und erwisch die anderen beim Lügen.</p>
      <div class="lücke"></div>
      <div class="sitze" id="sitze"></div>
      <div class="wahl" id="laenge"></div>
      <button class="gross" data-a="los">Los geht’s</button>
      ${alt ? `<button class="gross" style="background:var(--puder);color:var(--tinte)" data-a="weiterspielen">Weiterspielen, Runde ${alt.s.round} von ${alt.s.rounds}</button>` : ''}
      <div class="unten"><button class="neben" data-a="regeln">So geht’s</button><button class="neben" data-a="heim">Zur Spielauswahl</button></div>
    </div>`;
    startwahl();
  }
  function sitze(n) { kinds = [0, 1, 2, 3].map((i) => (i < n ? 'mensch' : n === 1 || (n === 2 && i === 2) ? 'bot' : null)); }
  function startwahl() {
    const text = { mensch: 'Mensch', bot: 'Bot', null: 'frei' };
    $('#sitze').innerHTML = kinds.map((k, i) => `<button class="sitz ${k || 'leer'}" style="${farbe(i)}" data-a="sitz" data-i="${i}" aria-label="${NAME[i]}: ${text[k]}, antippen zum Wechseln">${F.baron(i)}<b>${NAME[i]}</b><small>${text[k]}</small></button>`).join('');
    $('#laenge').innerHTML = [[6, 'Kurz, 6 Runden'], [9, 'Lang, 9 Runden']].map(([n, t]) => `<button class="${rounds === n ? 'an' : ''}" aria-pressed="${rounds === n}" data-a="laenge" data-i="${n}">${t}</button>`).join('');
    $('[data-a=los]').disabled = kinds.filter(Boolean).length < 2 || !kinds.includes('mensch');
  }
  function neuesSpiel() {
    s = R.neu(kinds, rounds);
    // Jeder Bot hat einen Tick, der ihn oft, aber nicht immer verrät.
    const ticks = F.TICKS.slice().sort(() => Math.random() - 0.5);
    s.players.forEach((p, i) => { p.tick = ticks[i]; });
    if (!lies('kennt')) { merk('kennt', true); zeigRegeln(true); }
    bieten();
  }

  /* ---------- Geheim bieten ---------- */
  function bieten() {
    merk('stand', { s, kinds });
    werBietet = -1; nächster();
  }
  function nächster() {
    const reihe = R.reihum(s);
    for (;;) {
      werBietet++;
      if (werBietet >= reihe.length) return solo() ? ansagen() : bereit();
      const i = reihe[werBietet];
      if (s.players[i].kind === 'mensch') return solo() ? geheim(i) : gib(i);
      const g = Bot.gebot(s, i); R.biete(s, i, g.claim, g.honest);
    }
  }
  const amZug = () => R.reihum(s)[werBietet];

  function gib(i) {
    schritt = 'gib'; app.className = '';
    const p = s.players[i];
    app.innerHTML = `<div class="seite gib" style="${farbe(p.seat)}">
      <div class="kopf">${menüknopf()}<span>Runde ${s.round} von ${s.rounds}</span></div>
      <div class="mitte">${F.baron(p.seat, { nase: p.nose })}<h1>Gib ${NAME[p.seat]} das Handy</h1><p>Die anderen schauen weg.</p></div>
      <div class="karte">${los()}${stand()}</div>
      <button class="gross" data-a="bin">Ich bin ${NAME[p.seat]}</button>
    </div>`;
  }

  function geheim(i) {
    schritt = 'geheim'; app.className = ''; honest = null;
    const p = s.players[i];
    claim = Math.min(p.gold, R.wert(s) + 1);
    app.innerHTML = `<div class="seite">
      <div class="kopf">${menüknopf()}<span>Runde ${s.round} von ${s.rounds}</span><b>${solo() ? 'Du hast' : `${NAME[p.seat]} hat`} ${gold(p.gold)}</b></div>
      ${los()}${danach()}${stand()}
      <section class="preis"><p>Du behauptest, du zahlst:</p>
        <div class="reihe"><button class="rund" data-a="weniger" aria-label="Weniger">−</button><output id="preis"></output><button class="rund" data-a="mehr" aria-label="Mehr">+</button></div>
        <input type="range" id="regler" min="0" max="${p.gold}" value="${claim}" aria-label="Behaupteter Preis"></section>
      <div id="unten" style="display:contents"></div>
      <button class="gross" data-a="zu" id="zu"></button>
    </div>`;
    $('#regler').addEventListener('input', (e) => { claim = +e.target.value; Ton.spiel('tick'); preis(); });
    preis();
  }
  function preis() {
    const p = s.players[amZug()], r = $('#regler'), o = $('#preis');
    r.value = claim; r.style.setProperty('--p', (p.gold ? claim / p.gold * 100 : 0) + '%');
    o.className = claim ? '' : 'null'; o.innerHTML = claim ? `${claim}${M}` : 'nichts';
    $('#unten').innerHTML = claim ? `<div class="säcke">
        <button data-a="ehrlich" class="${honest === true ? 'an' : ''}" aria-pressed="${honest === true}">${F.sack('gold')}<strong>Gold rein</strong><span>Ehrlich. Kostet ${gold(claim)}, wenn du gewinnst.</span></button>
        <button data-a="luege" class="${honest === false ? 'an' : ''}" aria-pressed="${honest === false}">${F.sack('stein')}<strong>Steine rein</strong><span>Gelogen. Gratis, aber erwischt zahlst du ${gold(R.strafeLuege(p))}.</span></button></div>`
      : '<p class="ohne">Diese Runde bietest du nicht mit.<br>Lügner anklagen darfst du trotzdem.</p>';
    const z = $('#zu'); z.disabled = claim > 0 && honest === null; z.textContent = claim ? (honest === null ? 'Gold oder Steine?' : 'Sack zubinden') : 'Zuschauen';
  }

  /* ---------- Der Tisch ---------- */
  /** Wo die Menschen sitzen: unten, und ab zwei Leuten auch gegenüber. */
  function plätze() {
    const m = s.players.map((_, i) => i).filter((i) => s.players[i].kind === 'mensch');
    return m.length === 1 ? { unten: m, oben: [] } : m.length === 2 ? { unten: [m[0]], oben: [m[1]] } : { unten: [m[0], m[1]], oben: m.slice(2) };
  }
  function tisch(bühne, pad) {
    app.className = 'nacht';
    const pl = plätze(), bau = (l) => l.map((i) => `<div class="pad" data-pad="${i}" style="${farbe(s.players[i].seat)}">${pad(i)}</div>`).join('');
    app.innerHTML = `<div class="tisch ${pl.oben.length ? '' : 'weit'}"><div class="pads oben">${bau(pl.oben)}</div><div class="bühne">${menüknopf('menü')}${bühne}</div><div class="pads">${bau(pl.unten)}</div></div>`;
  }
  const beidseitig = (h) => (plätze().oben.length ? `<div class="ruf kopfüber" aria-hidden="true">${h}</div>` : '');
  const worum = (ids = s.lot) => `<div class="worum">${bilder(ids)}${sterne(ids.reduce((n, i) => n + R.DINGE[i].stars, 0))}</div>`;

  function bereit() {
    schritt = 'bereit';
    tisch(`<h1>Handy in die Mitte</h1><p class="folge">Wer eine Lüge riecht, haut auf „Lügner!“.<br>Nur der Erste zählt.</p><button class="gross" data-a="bereit">Alle bereit</button>`, (i) => `<div class="sag">${NAME[s.players[i].seat]} sitzt hier</div>`);
  }
  function ansagenleiste(neu) {
    return `<div class="ansagen">${R.reihum(s).map((i, k) => {
      const p = s.players[i], b = s.bids[i], platz = s.order.indexOf(i), raus = platz >= 0 && platz < s.spot;
      return `<div class="ansage ${i === R.imLicht(s) && !neu ? 'dran' : ''} ${raus ? 'raus' : ''}" data-ans="${i}" style="${farbe(p.seat)};${neu ? `animation-delay:${k * 0.28 * TEMPO}s` : 'animation:none'}">${F.baron(p.seat, { nase: p.nose })}${b.claim || '–'}</div>`;
    }).join('')}</div>`;
  }
  function ansagen() {
    schritt = 'ansagen'; R.aufdecken(s);
    const eigene = (i) => `<div class="sag">${s.bids[i].claim ? `Deine Ansage: ${gold(s.bids[i].claim)}` : 'Du bietest nicht mit'}</div>`;
    tisch(`${worum()}<h1>Die Ansagen</h1>${ansagenleiste(true)}`, eigene);
    s.players.forEach((_, k) => spät(k * 280, () => Ton.spiel('ansage')));
    spät(s.players.length * 280 + 1300, () => (s.phase === 'licht' ? insLicht() : ergebnis({ leer: true })));
  }

  function insLicht() {
    schritt = 'licht';
    const i = R.imLicht(s), p = s.players[i], b = s.bids[i], einMensch = solo();
    // Der Tick verrät oft, aber nicht immer.
    let tick = '';
    if (p.kind === 'bot') {
      if (Math.random() < (b.honest ? 0.18 : 0.78)) tick = p.tick;
      else if (Math.random() < 0.4) tick = F.TICKS.filter((t) => t !== p.tick)[Math.floor(Math.random() * 3)];
    }
    licht = { i, t: 0, dauer: (einMensch ? (p.kind === 'mensch' ? 5 : 14) : 9) * 1000 * TEMPO, sperre: 450 * TEMPO, meint: s.players.map(() => null), plan: [] };
    s.players.forEach((q, k) => {
      if (k === i || q.kind !== 'bot') return;
      const klagt = Bot.klagt(s, k), spanne = einMensch && p.kind === 'bot' ? [4500, 7500] : [1600, 4200];
      licht.plan.push({ k, klagt, t: (spanne[0] + Math.random() * spanne[1]) * TEMPO });
    });
    const ruf = `${wer(i, 'zahlt', 'zahlst')} ${gold(b.claim)}!`;
    tisch(`${worum()}${beidseitig(ruf)}<div class="star">${F.baron(p.seat, { nase: p.nose, tick })}${F.sack('')}</div><div class="ruf">${ruf}</div><div class="uhr"><i></i></div>${ansagenleiste()}`, (k) => padLicht(k));
  }
  function padLicht(k) {
    const q = s.players[k];
    if (k === licht.i) return `<div class="wer">${solo() ? 'Du stehst' : `${NAME[q.seat]} steht`} im Rampenlicht</div><div class="sag">Lass dir nichts anmerken!</div>`;
    if (licht.meint[k]) return `<div class="sag">Du glaubst es.</div><div class="wer">Mal sehen, was die anderen sagen.</div>`;
    return `<button class="lügner" data-klage="${k}">Lügner!<small>richtig: +${R.strafeLuege(s.players[licht.i])}, falsch: −${Math.min(q.gold, R.strafeKlage(q))}</small></button><button class="glaub" data-glaub="${k}">Glaub ich</button>`;
  }
  function glaube(k) {
    if (schritt !== 'licht' || licht.meint[k] || k === licht.i) return;
    licht.meint[k] = 'glaubt';
    const pad = $(`[data-pad="${k}"]`); if (pad) { pad.innerHTML = padLicht(k); pad.classList.add('warten'); Ton.spiel('tick'); }
    const an = $(`[data-ans="${k}"]`); if (an) an.insertAdjacentHTML('beforeend', '<span class="meint">glaubt’s</span>');
    // Sind nur noch Bots unentschlossen, geht es schneller.
    if (s.players[k].kind === 'mensch' && s.players.every((q, j) => j === licht.i || q.kind === 'bot' || licht.meint[j])) for (const pl of licht.plan) if (pl.t > licht.t) pl.t = licht.t + (500 + Math.random() * 1300) * TEMPO;
    if (s.players.every((_, j) => j === licht.i || licht.meint[j])) aufmachen(null);
  }
  function klage(k) {
    if (schritt !== 'licht' || licht.meint[k] || k === licht.i) return;
    aufmachen(k);
  }
  function lichtlauf(dt) {
    licht.t += dt;
    const bar = $('.uhr i'); if (bar) bar.style.transform = `scaleX(${Math.max(0, 1 - licht.t / licht.dauer)})`;
    for (const pl of licht.plan) if (!pl.fertig && licht.t >= pl.t) { pl.fertig = true; if (pl.klagt) return klage(pl.k); glaube(pl.k); if (schritt !== 'licht') return; }
    if (licht.t >= licht.dauer) aufmachen(null);
  }

  /** Trommelwirbel, dann geht der Sack auf. by = Ankläger oder null, wenn alle glauben. */
  function aufmachen(by) {
    schritt = 'wirbel';
    const i = licht.i, p = s.players[i];
    Ton.spiel(by === null ? 'tick' : 'klage'); spät(250, () => Ton.spiel('wirbel'));
    try { if (by !== null && navigator.vibrate) navigator.vibrate(60); } catch (e) { /* egal */ }
    const ruf = by === null ? 'Alle glauben es' : `${wer(by, 'ruft', 'rufst')} „Lügner!“`;
    tisch(`${beidseitig(ruf)}<div class="star" style="animation:none">${F.baron(p.seat, { nase: p.nose, miene: by === null ? 'froh' : 'schock' })}<div class="bebt">${F.sack('')}</div></div><div class="ruf">${ruf}</div><p class="folge">Sack auf …</p>`,
      (k) => `<div class="sag">${k === by ? 'Du klagst an!' : k === i ? 'Jetzt kommt’s raus' : 'Mal sehen …'}</div>`);
    spät(1700, () => {
      const vorher = s.players.map((q) => q.gold), ansage = s.bids[i].claim, ehrlich = s.bids[i].honest;
      const e = by === null ? R.glauben(s) : R.anklagen(s, by);
      ergebnis({ ...e, i, by, ansage, ehrlich, diff: s.players.map((q, k) => q.gold - vorher[k]) });
    });
  }

  function ergebnis(e) {
    schritt = 'ergebnis'; folge = e; licht = null;
    const fertig = s.phase === 'verkauft', vorbei = R.vorbei(s);
    const knopf = `<button class="gross" data-a="weiter">${!fertig ? 'Nächste Ansage' : vorbei ? 'Zur Abrechnung' : 'Nächste Runde'}</button>`;
    const liegt = fertig && s.lot.length ? (vorbei ? 'Niemand bekommt das Silberbeil.' : 'Verkauft wird nichts. Das Stück kommt in der nächsten Runde dazu.') : '';
    if (e.leer) return tisch(`${worum()}<h1>Niemand bietet</h1><p class="folge">${liegt}</p>${knopf}`, () => '<div class="sag">Alle zu geizig</div>');
    const p = s.players[e.i];
    Ton.spiel(e.ehrlich ? 'gold' : 'steine'); if (e.items) spät(700, () => Ton.spiel('verkauft'));
    const ruf = e.ehrlich ? 'Die Wahrheit!' : e.by === null ? 'Gelogen, und keiner hat’s gemerkt!' : 'Gelogen!';
    const sätze = [];
    if (e.by !== null && e.pay) sätze.push(`${wer(e.from, 'zahlt', 'zahlst')} ${gold(e.pay)} an ${wem(e.to)}.`);
    if (e.items) sätze.push(`${wer(e.i, 'bekommt', 'bekommst')} ${sterne(e.items.reduce((n, x) => n + R.DINGE[x].stars, 0))} ${e.paid ? `für ${gold(e.paid)}` : 'völlig umsonst'}.`);
    if (liegt) sätze.push(liegt);
    tisch(`${beidseitig(ruf)}<div class="star">${`<div class="${e.ehrlich ? '' : 'wächst'}">${F.baron(p.seat, { nase: p.nose, miene: e.ehrlich ? 'froh' : e.by === null ? 'frech' : 'schock' })}</div>`}${F.sack(e.ehrlich ? 'gold' : 'stein')}${e.items ? `<div class="folge">${bilder(e.items)}</div>` : ''}</div><div class="ruf">${ruf}</div><p class="folge">${sätze.join('<br>')}</p>${knopf}`, (k) => {
      const d = e.diff[k], q = s.players[k];
      const text = e.items && k === e.i ? namen(e.items) + ' gehört dir!' : k === e.i ? 'Erwischt!' : k === e.by ? (e.ehrlich ? 'Daneben.' : 'Gute Nase!') : e.by === null && !e.ehrlich ? 'Reingefallen!' : 'Nur zugeschaut.';
      return `${d ? `<div class="plus">${d > 0 ? '+' : '−'}${Math.abs(d)} ${M}</div>` : ''}<div class="sag" style="font-size:19px">${text}</div><div class="wer">${gold(q.gold)} ${sterne(q.stars)}</div>`;
    });
    // Kurze Sperre, damit ein verspäteter Schlag nicht gleich weiterklickt.
    const w = $('[data-a=weiter]'); w.disabled = true; spät(700, () => { w.disabled = false; });
  }
  function weiter() {
    if (s.phase === 'licht') return insLicht();
    if (R.vorbei(s)) return ende();
    R.runde(s); bieten();
  }

  /* ---------- Ende ---------- */
  function ende() {
    schritt = 'ende'; merk('stand', null); app.className = '';
    const l = R.rang(s), erste = l.filter((e) => e.platz === 1), sieger = erste[0];
    if (erste.length === 1 && sieger.p.kind === 'mensch') Bande.win(sieger.p.seat);
    Ton.spiel('sieg');
    const nase = Math.max(...s.players.map((p) => p.nose)), lang = s.players.map((_, i) => i).filter((i) => s.players[i].nose === nase);
    const titel = !nase ? 'Kein einziger Schwindel kam ans Licht. Verdächtig.' : lang.length > 1 ? `Die längsten Nasen: ${lang.map((i) => NAME[s.players[i].seat]).join(', ').replace(/, (?=[^,]*$)/, ' und ')}.` : `${istDu(lang[0]) ? 'Du bist' : NAME[s.players[lang[0]].seat] + ' ist'} Lügenbaron des Abends: ${nase} ${nase === 1 ? 'Lüge kam' : 'Lügen kamen'} ans Licht.`;
    app.innerHTML = `<div class="seite ende">
      <h1>${erste.length > 1 ? 'Unentschieden' : istDu(sieger.i) ? 'Du gewinnst!' : `${NAME[sieger.p.seat]} gewinnt!`}</h1>
      <p class="titel">${titel}</p>
      ${l.map((e) => `<div class="platz" style="${farbe(e.p.seat)};--n:${Math.min(e.p.nose, 9)}">${F.baron(e.p.seat, { nase: e.p.nose, miene: e.platz === 1 ? 'froh' : 'ruhig' })}<div class="name"><b>${NAME[e.p.seat]}</b> <span class="leise">${sterne(e.p.stars)} und ${gold(e.p.gold)}</span><div class="dinge">${e.p.items.map(F.ding).join('')}</div></div><div class="pkt">${sterne(e.punkte)}</div></div>`).join('')}
      <p class="titel leise">Je 5 Gold zählen wie ein Stern.${l[1].punkte === l[0].punkte && l[1].platz > 1 ? ' Bei Gleichstand gewinnt mehr Gold.' : ''}</p>
      <div class="lücke"></div>
      <button class="gross" data-a="los">Nochmal</button>
      <div class="unten"><button class="neben" data-a="start">Andere Runde</button><button class="neben" data-a="heim">Zur Spielauswahl</button></div>
    </div>`;
  }

  /* ---------- Menü und Regeln ---------- */
  let appPause = false;
  const steht = () => !blatt.hidden || appPause || document.hidden;
  function zeigMenü() {
    blatt.innerHTML = `<div role="dialog" aria-label="Menü"><h2>Pause</h2><button class="gross" data-a="zurueck">Weiterspielen</button><button class="gross hell" data-a="regeln">So geht’s</button><button class="gross hell" data-a="ton">Ton ist ${Ton.an ? 'an' : 'aus'}</button><button class="gross hell" data-a="start">Neu anfangen</button><button class="gross hell" data-a="heim">Zur Spielauswahl</button></div>`;
    blatt.hidden = false;
  }
  function zeigRegeln(erste) {
    const bots = kinds.includes('bot');
    blatt.innerHTML = `<div role="dialog" aria-label="So geht’s"><h2>So geht’s</h2><ol>
      <li>Jede Runde wird ein Fundstück versteigert. Alle sagen, was sie zahlen, und füllen heimlich ihren Sack: mit <b>Gold</b> (ehrlich) oder mit <b>Steinen</b> (gelogen).</li>
      <li>Die höchste Ansage steht im Rampenlicht. Wer zuerst <b>„Lügner!“</b> haut, klagt an.</li>
      <li>Waren es Steine, zahlt der Lügner 3 Gold an den Ankläger und fliegt raus. Dann ist die nächste Ansage dran.</li>
      <li>War es Gold, zahlt der Ankläger 5 Gold, und das Stück ist verkauft.</li>
      <li>Klagt niemand an, bekommt der Baron das Stück. Auch wenn es gelogen war, dann sogar umsonst.</li>
    </ol><p>Jede Runde bekommen alle 3 Gold. Es gewinnt, wer am Ende die meisten Sterne hat, je 5 Gold zählen wie ein Stern. Bei gleichen Ansagen gilt, wer zuerst geboten hat.</p>
    <p>${bots ? 'Schau den Bots ins Gesicht: Jeder hat einen eigenen Tick, der ihn beim Lügen oft verrät. ' : ''}Jede Lüge, die ans Licht kommt, macht die Nase länger.</p>
    <button class="gross" data-a="${erste || schritt === 'start' ? 'zurueck' : 'menue'}">Verstanden</button></div>`;
    blatt.hidden = false;
  }

  /* ---------- Eingaben ---------- */
  const TUN = {
    sitz: (i) => { const f = ['mensch', 'bot', null]; kinds[i] = f[(f.indexOf(kinds[i]) + 1) % 3]; startwahl(); },
    laenge: (i) => { rounds = i; startwahl(); },
    los: neuesSpiel,
    weiterspielen: () => { const a = lies('stand'); s = a.s; kinds = a.kinds; rounds = s.rounds; bieten(); },
    bin: () => geheim(amZug()),
    weniger: () => { claim = Math.max(0, claim - 1); preis(); },
    mehr: () => { claim = Math.min(s.players[amZug()].gold, claim + 1); preis(); },
    ehrlich: () => { honest = true; preis(); },
    luege: () => { honest = false; preis(); },
    zu: () => { R.biete(s, amZug(), claim, honest); Ton.spiel('zu'); nächster(); },
    bereit: ansagen, weiter,
    menue: zeigMenü, regeln: () => zeigRegeln(false), zurueck: () => { blatt.hidden = true; },
    ton: () => { Ton.setze(!Ton.an); merk('ton', Ton.an); zeigMenü(); },
    start: () => { blatt.hidden = true; start(); },
    heim: () => Bande.home(),
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    Ton.wecke(); if (!['zu', 'mehr'].includes(b.dataset.a)) Ton.spiel('tick');
    TUN[b.dataset.a](+b.dataset.i);
  });
  // Auf dem Tisch zählt der erste Finger, auch wenn mehrere gleichzeitig drücken. Deshalb nicht auf click warten.
  const hau = (e) => {
    const b = e.target.closest('[data-klage],[data-glaub]'); if (!b || steht() || !licht || licht.t < licht.sperre) return;
    Ton.wecke(); if (b.dataset.klage) klage(+b.dataset.klage); else glaube(+b.dataset.glaub);
  };
  document.addEventListener('pointerdown', hau);
  document.addEventListener('click', (e) => { if (e.detail === 0) hau(e); });   // Tastatur
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  Bande.onPause((an) => { appPause = an; });

  let zuletzt = 0;
  requestAnimationFrame(function lauf(t) {
    const dt = Math.min(100, t - zuletzt); zuletzt = t;
    if (!steht()) {
      for (const w of warte) w.t -= dt;
      const reif = warte.filter((w) => w.t <= 0); warte = warte.filter((w) => w.t > 0);
      for (const w of reif) w.fn();
      if (schritt === 'licht') lichtlauf(dt);
    }
    requestAnimationFrame(lauf);
  });
  window.Spiel = { get s() { return s; }, get schritt() { return schritt; } };
  start();
})();
