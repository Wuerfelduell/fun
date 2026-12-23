/* Ablauf und Oberfläche. Regeln in regeln.js, Bots in bot.js, Zeichnungen in bilder.js. */
(() => {
  const R = window.Regeln, B = window.Bilder, $ = (q) => document.querySelector(q), app = $('#app'), blatt = $('#blatt'), luft = $('#luft');
  const FARBE = Bande.colors, NAME = Bande.names, SCHRIFT = ['#fff', '#fff', '#2b1145', '#2b1145'];
  const TEMPO = window.TESTLAUF || 1;            // Tests spielen schneller
  const lies = (k) => { try { return JSON.parse(localStorage.getItem('kneifzange.' + k)); } catch (e) { return null; } };
  const merk = (k, v) => { try { if (v === null) localStorage.removeItem('kneifzange.' + k); else localStorage.setItem('kneifzange.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } };

  let s = null;                                   // Spielstand
  let schritt = 'start';                          // start | zug | bot | film | bilanz | ende
  let kinds = null, runden = 5;
  let halt = null;                                // Zange drückt gerade: { i, t, dauer }
  let spickt = false, sperre = 0, stimmung = 'ruhig';
  let warte = [], pause = false;                  // geplante Schritte, stehen in der Pause still
  Ton.setze(lies('ton') !== false);

  const farbe = (seat) => `--c:${FARBE[seat]};--s:${SCHRIFT[seat]}`;
  const solo = () => s.players.filter((p) => p.kind === 'mensch').length === 1;
  const istDu = (i) => solo() && s.players[i].kind === 'mensch';
  const wer = (i, er, du) => (istDu(i) ? `Du ${du}` : `${NAME[s.players[i].seat]} ${er}`);
  const mz = (n) => `<span class="nw">${n}${B.muenze}</span>`;
  /** Sind alle Menschen draußen, spielen die Bots schneller zu Ende. */
  const eile = () => (s.players.some((p) => p.kind === 'mensch' && p.lage === 'dran') || s.phase !== 'zug' ? 1 : 0.4) * TEMPO;
  const spät = (ms, fn) => warte.push({ t: ms * eile(), fn });
  const finger = (seat, k = '') => `<span class="finger ${k}">${window.finger(seat)}</span>`;
  const MENÜ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/></svg>';

  /* ---------- Start ---------- */
  function sitze(n) { kinds = [0, 1, 2, 3].map((i) => (i < n ? 'mensch' : n === 1 ? 'bot' : null)); }
  function start() {
    schritt = 'start'; warte = []; halt = null; Ton.locker(); app.className = 'start'; luft.innerHTML = '';
    if (!kinds) sitze(Bande.players || 1);
    const alt = lies('stand');
    app.innerHTML = `<h1>Kneifzange</h1>
      <div class="bild">${B.bombe('knolle', 'kitzel', true)}${B.zange}</div>
      <p class="kurz">Schneid ein Kabel durch oder kneif rechtzeitig. Wer sich verzockt, fliegt raus.</p>
      <div class="sitze" id="sitze"></div>
      <div class="wahl" id="laenge"></div>
      <button class="gross" data-a="los">Los geht’s</button>
      ${alt ? `<button class="gross hell" data-a="weiterspielen">Weiterspielen, Bombe ${alt.s.nr + 1} von ${alt.s.bomben.length}</button>` : ''}
      <div class="unten"><button data-a="regeln">So geht’s</button><button data-a="heim">Zur Spielauswahl</button></div>`;
    startwahl();
  }
  function startwahl() {
    const text = { mensch: 'Mensch', bot: 'Bot', null: 'frei' };
    $('#sitze').innerHTML = kinds.map((k, i) => `<button class="sitz ${k || 'leer'}" style="${farbe(i)}" data-a="sitz" data-i="${i}" aria-label="${NAME[i]}: ${text[k]}, antippen zum Wechseln">${finger(i, k === 'mensch' ? '' : 'müde')}<b>${text[k]}</b></button>`).join('');
    $('#laenge').innerHTML = [[3, '3 Bomben'], [5, '5 Bomben']].map(([n, t]) => `<button class="${runden === n ? 'an' : ''}" aria-pressed="${runden === n}" data-a="laenge" data-i="${n}">${t}</button>`).join('');
    $('[data-a=los]').disabled = kinds.filter(Boolean).length < 2 || !kinds.includes('mensch');
  }
  function neuesSpiel() {
    s = R.neu(kinds, runden); merk('stand', null);
    if (!lies('kennt')) { merk('kennt', true); zeigRegeln(() => vorhang()); } else vorhang();
  }
  const steckbrief = (art) => `<div class="steckbrief">${B.bombe(art, 'ruhig', true)}<div><h2>${R.BOMBEN[art].name}</h2><p>${R.BOMBEN[art].text}</p></div></div>`;
  /** Vor der ersten Bombe. */
  function vorhang() {
    schritt = 'bilanz'; app.className = 'bilanz';
    const art = s.bomben[0];
    app.innerHTML = `<div class="auftritt">${B.bombe(art, 'ruhig', true)}</div><h1>${R.BOMBEN[art].name}</h1><p class="kurz">${R.BOMBEN[art].text}<br>${wer(s.erster, 'fängt an.', 'fängst an.')}</p><button class="gross" data-a="bombe">Ran an die Bombe</button>`;
  }

  /* ---------- An der Bombe ---------- */
  function bombe() {
    R.naechsteBombe(s); aufbau(); zug();
  }
  function aufbau() {
    app.className = 'tisch'; stimmung = 'ruhig';
    app.style.setProperty('--b', B.KÖRPER[s.art][0]); app.style.setProperty('--bd', B.KÖRPER[s.art][1]);
    app.innerHTML = `<header><button class="rund" data-a="menue" aria-label="Menü">${MENÜ}</button><h2>${R.BOMBEN[s.art].name}</h2><span>${s.nr + 1} von ${s.bomben.length}</span></header>
      <div class="kopf"><div id="topf" aria-live="polite"></div><div id="gesicht"></div><div id="gefahr"></div></div>
      <div id="meldung" role="status"></div>
      <section class="kasten"><div id="fach"></div></section>
      <div id="leute"></div>
      <section id="pult"></section>`;
    alles();
  }
  function alles() { zeigTopf(); zeigGesicht(); zeigFach(); zeigLeute(); zeigPult(); zeigGefahr(); }
  const zeigTopf = () => { $('#topf').innerHTML = `${B.topf}<b>${s.topf}</b><small>Topf</small>`; };
  const zeigGesicht = (st = stimmung) => { if (st !== stimmung || !$('#gesicht').firstChild) { stimmung = st; $('#gesicht').innerHTML = B.bombe(s.art, st); } };
  function zeigFach() {
    $('#fach').innerHTML = R.FARBEN.map((F, f) => {
      const l = R.lage(s, f), viel = l.von === l.bis ? l.von : `${l.von}–${l.bis}`;
      const text = !l.zu ? 'alle durch' : !l.n ? 'alle geprüft' : l.bis === 0 ? (l.n < l.zu ? '<i>Rest harmlos</i>' : '<i>alle harmlos</i>') : l.von === l.n ? (l.n < l.zu ? '<em>Rest scharf</em>' : '<em>alle scharf</em>') : `<b>${viel}</b> von <b>${l.n}</b><br>scharf`;
      return `<div class="reihe f${f}"><div class="schild"><strong>${mz(R.wert(s, f))}</strong><span>${text}</span></div>${s.kabel.map((k, i) => {
        if (k.f !== f) return '';
        const z = k.ab ? (k.scharf ? 'knall' : 'ab') : '', wort = k.ab ? 'durchgeschnitten' : k.mark ? (k.scharf ? 'geprüft, scharf' : 'geprüft, harmlos') : `${R.wert(s, f)} Münzen`;
        return `<button class="kabel ${z}" data-k="${i}" ${k.ab ? 'disabled' : ''} aria-label="Kabel ${F.name}, ${wort}">${B.kabel(f, i, z)}${k.mark && !k.ab ? `<span class="marke">${k.scharf ? B.schlecht : B.gut}</span>` : ''}</button>`;
      }).join('')}</div>`;
    }).join('');
    $('#fach').classList.toggle('spickt', spickt);
  }
  function zeigLeute() {
    $('#leute').innerHTML = s.players.map((p, i) => {
      const unten = p.lage === 'dran' ? (p.beute ? `Beute ${p.beute}` : 'dabei') : { weg: 'gekniffen', bumm: 'raus', held: `+${p.plus}` }[p.lage];
      return `<div class="${p.lage} ${i === s.amZug && s.phase === 'zug' ? 'an' : ''}" data-p="${i}" style="${farbe(p.seat)}"><b>${istDu(i) ? 'Du' : NAME[p.seat]} ${mz(p.geld)}</b><small>${unten}</small></div>`;
    }).join('');
  }
  function zeigPult() {
    if (s.phase !== 'zug') return;
    const i = s.amZug, p = s.players[i], bot = p.kind === 'bot', e = $('#pult');
    let text = 'Halt ein Kabel gedrückt oder kneif.';
    if (spickt) text = 'Welches Kabel willst du prüfen? Tipp es an.';
    else if (bot) text = s.finale ? 'Ein harmloses Kabel, und der Topf ist weg.' : s.muss ? 'Muss schneiden.' : `Bot, ${Bot.art(p)}. Überlegt.`;
    else if (s.finale) text = `Noch ein harmloses Kabel, dann ist auch der Topf deiner.`;
    else if (s.geschubst) text = 'Du wurdest geschubst und musst schneiden.';
    else if (s.muss) text = 'Und noch ein Kabel, du musst.';
    const werkzeug = (id, name, bild) => `<button data-a="${id}" ${bot || !R.darf[id](s) ? 'disabled' : ''} class="${id === 'spicken' && spickt ? 'an' : ''} ${p[id] ? '' : 'weg'}">${bild}<span>${name}</span></button>`;
    e.style.cssText = farbe(p.seat);
    e.innerHTML = `${finger(p.seat)}<div class="sagt"><h2>${wer(i, 'ist dran', 'bist dran')}</h2><p>${text}</p></div>
      <div class="knöpfe"><button class="kneif" data-a="kneifen" ${bot || !R.darf.kneifen(s) ? 'disabled' : ''}>Kneifen<small>${p.beute ? `${mz(p.beute)} sichern` : 'ohne Beute'}</small></button>${werkzeug('spicken', 'Spicken', B.lupe)}${werkzeug('schubsen', 'Schubsen', B.hand)}</div>`;
  }
  function zeigGefahr() {
    const e = $('#gefahr');
    if (halt) {
      const g = R.gefahr(s, halt.i), k = s.kabel[halt.i];
      e.className = 'groß'; e.innerHTML = `<b>${g.genau ? Math.round(g.p * 100) + '%' : '??'}</b><small>${k.mark ? (k.scharf ? 'sicher scharf' : 'harmlos') : 'Gefahr'}</small>`;
    } else if (s.art === 'wackel' && s.phase === 'zug') {
      const n = R.WACKEL - (s.schnitte % R.WACKEL);
      e.className = ''; e.innerHTML = `<b>${n}</b><small>${n === 1 ? 'Schnitt' : 'Schnitte'} bis zum Wackler</small>`;
    } else { e.className = ''; e.innerHTML = ''; }
  }
  function melde(t) {
    const m = $('#meldung'); m.innerHTML = t ? `<span>${t}</span>` : '';
  }

  function zug() {
    spickt = false; halt = null; merk('stand', { s, kinds, runden });
    zeigGesicht('ruhig'); alles();
    const p = s.players[s.amZug]; $('#pult').className = ''; void $('#pult').offsetWidth; $('#pult').classList.add('rein');
    sperre = 350 * TEMPO;
    if (p.kind === 'mensch') { schritt = 'zug'; return; }
    schritt = 'bot';
    spät(650, () => {
      const z = Bot.zug(s);
      spät(250 + Math.random() * 500, () => { melde(''); if (z.tu === 'schneiden') drück(z.i); else tu(z.tu, z.i); });
    });
  }

  /* ---------- Schneiden ---------- */
  function drück(i) {
    if (halt || s.kabel[i].ab) return;
    const g = R.gefahr(s, i), dauer = (520 + g.p * 1100) * eile();
    halt = { i, t: 0, dauer };
    const k = $(`[data-k="${i}"]`); k.classList.add('hält'); k.insertAdjacentHTML('beforeend', `<span class="greif">${B.zange}</span>`);
    app.classList.add('spannend'); app.style.setProperty('--g', g.p); melde(''); zeigGesicht('kitzel'); zeigGefahr(); Ton.spanne(dauer, g.p);
  }
  function lass() {
    if (!halt) return;
    const k = $(`[data-k="${halt.i}"]`); k.classList.remove('hält'); k.querySelector('.greif').remove();
    const kurz = halt.t < 260 * TEMPO; halt = null; Ton.locker(); app.classList.remove('spannend'); zeigGesicht('ruhig'); zeigGefahr();
    if (kurz) melde('Zum Schneiden gedrückt halten');
  }
  function schnapp() {
    const i = halt.i, topfVor = s.topf; halt = null; schritt = 'film'; Ton.locker(); app.classList.remove('spannend');
    s.geschubst = false;
    const e = R.schneiden(s, i), p = s.players[e.wer];
    merk('stand', { s, kinds, runden });
    Ton.spiel('schnipp'); if (navigator.vibrate && p.kind === 'mensch') navigator.vibrate(e.scharf ? [60, 60, 400] : 25);
    zeigGefahr();
    if (!e.scharf) {
      zeigFach(); zeigGesicht('weh'); Ton.spiel('muenzen'); flieg($(`[data-k="${i}"]`), $(`[data-p="${e.wer}"]`), Math.min(e.plus, 8));
      melde(`Puh! ${e.plus} Münzen für ${istDu(e.wer) ? 'dich' : NAME[p.seat]}`);
      spät(850, () => wackler(e));
      return;
    }
    // Ein Atemzug Stille, dann knallt es.
    zeigGesicht('lach');
    spät(380, () => {
      const h = document.createElement('div'); h.className = 'krach'; h.innerHTML = `${B.knall}<b>Kawumm!</b>`; h.style.setProperty('--t', `${1.3 * eile()}s`); luft.append(h);
      app.classList.remove('bebt'); void app.offsetWidth; app.classList.add('bebt'); Ton.spiel('bumm');
      zeigFach(); zeigLeute(); $('#pult .finger').classList.add('ruß'); $('#pult').classList.add('aus');
      $('#pult .sagt').innerHTML = `<h2>${wer(e.wer, 'ist raus', 'bist raus')}</h2><p>${e.trost ? `Als Trost gibt es einmal ${e.trost === 'spicken' ? 'Spicken' : 'Schubsen'} zurück.` : 'Das gibt Ruß in den Haaren.'}</p>`;
      spät(1350, () => {
        h.remove();
        if (e.verloren) { flieg($(`[data-p="${e.wer}"]`), $('#topf'), Math.min(e.verloren, 10)); if (s.phase === 'zug') zeigTopf(); else $('#topf b').textContent = topfVor + e.verloren; melde(`${mz(e.verloren)} Beute fallen in den Topf`); } else melde('Zum Glück war noch keine Beute da');
        spät(1150, () => wackler(e));
      });
    });
  }
  function wackler(e) {
    if (e.wackel === null || s.phase !== 'zug') return weiter();
    Ton.spiel('wackel'); app.classList.remove('bebt'); void app.offsetWidth; app.classList.add('bebt'); zeigFach();
    $(`.reihe.f${e.wackel}`).classList.add('neu'); melde(`Wackler! Bei ${R.FARBEN[e.wackel].name} ist eins mehr scharf`);
    spät(1500, weiter);
  }
  function weiter() {
    if (s.phase === 'zug') { const f = s.finale && !s.gesagt; if (f) s.gesagt = true; zug(); melde(f ? 'Letzter! Noch ein Kabel für den Topf' : ''); return; }
    schritt = 'film'; s.gesagt = false; merk('stand', s.phase === 'ende' ? null : { s, kinds, runden });
    const a = s.ausgang; zeigGesicht(a.art === 'keiner' ? 'lach' : 'schlaf'); zeigGefahr(); zeigFach(); app.classList.add('vorbei');
    if (a.art === 'keiner') melde('Alle draußen. Der Topf verpufft.');
    else {
      Ton.spiel('entschaerft'); a.wer.forEach((i) => flieg($('#topf'), $(`[data-p="${i}"]`), Math.min(a.teil, 12)));
      melde(a.art === 'letzter' ? `${wer(a.wer[0], 'holt', 'holst')} den Topf: ${mz(a.teil)}` : a.wer.length > 1 ? `Nur noch scharfe Kabel. Topf geteilt, je ${mz(a.teil)}` : `Nur noch scharfe Kabel. ${wer(a.wer[0], 'holt', 'holst')} den Topf`);
    }
    $('#topf b').textContent = 0; zeigLeute(); $('#pult').className = 'aus'; $('#pult').innerHTML = `<div class="schluss"><h2>${a.art === 'keiner' ? 'Die Bombe gewinnt' : 'Bombe entschärft'}</h2><p>${a.art === 'keiner' ? 'Diesmal lacht nur sie.' : 'Sie schläft jetzt. Psst.'}</p></div>`;
    $('#pult').style.cssText = '--c:#2b1145;--s:#fff';
    spät(2300, s.phase === 'ende' ? ende : bilanz);
  }

  /* ---------- Kneifen, Spicken, Schubsen ---------- */
  function tu(was, i) {
    if (was === 'spicken') {
      const e = R.spicken(s, i); spickt = false; schritt = 'film'; merk('stand', { s, kinds, runden });
      zeigFach(); zeigPult(); $(`[data-k="${i}"]`).classList.add('geprüft'); Ton.spiel(e.scharf ? 'schlecht' : 'gut'); melde(e.scharf ? 'Finger weg, das ist scharf!' : 'Das ist harmlos');
      return spät(900, () => { const m = $('#meldung').innerHTML; zug(); if (schritt === 'zug') $('#meldung').innerHTML = m; });
    }
    schritt = 'film'; spickt = false; s.geschubst = false;
    if (was === 'kneifen') {
      const e = R.kneifen(s), p = s.players[e.wer]; Ton.spiel('kneif'); zeigLeute();
      $('#pult').classList.add('aus'); $('#pult .finger').classList.add('müde');
      melde(`${wer(e.wer, 'kneift', 'kneifst')} ${e.plus ? `und ${istDu(e.wer) ? 'sicherst' : 'sichert'} ${mz(e.plus)}` : 'ohne Beute'}`);
      $('#pult .sagt').innerHTML = `<h2>${istDu(e.wer) ? 'Du kneifst' : `${NAME[p.seat]} kneift`}</h2><p>Bei dieser Bombe draußen.</p>`;
    } else {
      const e = R.schubsen(s); s.geschubst = true; Ton.spiel('schubs'); $('#pult').classList.add('schub'); zeigLeute();
      melde(`${wer(e.wer, 'schubst', 'schubst')} ${istDu(e.wen) ? 'dich' : NAME[s.players[e.wen].seat]} an die Bombe`);
    }
    merk('stand', { s, kinds, runden });
    spät(1250, weiter);
  }

  /** Münzen fliegen von einem Element zum anderen. */
  function flieg(von, nach, n) {
    if (!von || !nach) return;
    const a = von.getBoundingClientRect(), b = nach.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const m = document.createElement('i'); m.className = 'flug'; m.innerHTML = B.muenze; luft.append(m);
      const x = a.left + a.width / 2, y = a.top + a.height / 2, X = b.left + b.width / 2, Y = b.top + b.height / 2, q = (Math.random() - 0.5) * 90;
      m.animate([{ transform: `translate(${x}px,${y}px) scale(.5)` }, { transform: `translate(${x + q}px,${y - 30 - Math.random() * 40}px) scale(1.2)`, offset: 0.35 }, { transform: `translate(${X}px,${Y}px) scale(.7)` }], { duration: 620 * eile(), delay: i * 35 * eile(), easing: 'ease-in', fill: 'both' }).onfinish = () => m.remove();
    }
  }

  /* ---------- Bilanz und Ende ---------- */
  function tabelle(schluss = false) {
    const max = Math.max(1, ...s.players.map((p) => p.geld));
    return `<ol class="rang">${R.rang(s).map(({ i }) => {
      const p = s.players[i], was = { held: `+${p.plus} mit Topf`, weg: p.plus ? `+${p.plus} gekniffen` : 'ohne Beute gekniffen', bumm: 'hochgegangen' }[p.lage];
      return `<li style="${farbe(p.seat)};--w:${p.geld / max}">${finger(p.seat, p.lage === 'bumm' && !schluss ? 'ruß' : '')}<div><b>${istDu(i) ? 'Du' : NAME[p.seat]}</b>${schluss ? '' : `<small>${was}</small>`}</div><strong>${mz(p.geld)}</strong></li>`;
    }).join('')}</ol>`;
  }
  function bilanz() {
    schritt = 'bilanz'; app.className = 'bilanz'; luft.innerHTML = '';
    app.innerHTML = `<h1>Zwischenstand</h1>${tabelle()}<h3>Bombe ${s.nr + 2} von ${s.bomben.length}, ${wer((s.erster + s.nr + 1) % s.players.length, 'fängt an', 'fängst an')}</h3>${steckbrief(s.bomben[s.nr + 1])}<button class="gross" data-a="bombe">Ran an die Bombe</button>`;
  }
  function ende() {
    schritt = 'ende'; app.className = 'bilanz ende'; luft.innerHTML = ''; merk('stand', null);
    const w = R.sieger(s); w.forEach((i) => { if (s.players[i].kind === 'mensch') Bande.win(s.players[i].seat); });
    Ton.spiel('sieg');
    app.innerHTML = `<h1>${w.length > 1 ? 'Gleichstand!' : wer(w[0], 'gewinnt!', 'gewinnst!')}</h1><div class="siegerbild">${w.map((i) => finger(s.players[i].seat)).join('')}</div>${tabelle(true)}<button class="gross" data-a="los">Nochmal</button><div class="unten"><button data-a="start">Spieler ändern</button><button data-a="heim">Zur Spielauswahl</button></div>`;
  }

  /* ---------- Menü und Regeln ---------- */
  let nachBlatt = null;
  function zeigBlatt(html, danach = null) { lass(); nachBlatt = danach; blatt.innerHTML = `<div>${html}</div>`; blatt.hidden = false; pause = true; const k = blatt.querySelector('.gross'); if (k) k.focus({ preventScroll: true }); }
  function zurück() { blatt.hidden = true; pause = false; const f = nachBlatt; nachBlatt = null; if (f) f(); }
  function menü() {
    zeigBlatt(`<h2>Pause</h2><button class="gross" data-a="zurueck">Weiter</button><button class="gross hell" data-a="ton">Ton ist ${Ton.an ? 'an' : 'aus'}</button><button class="gross hell" data-a="regeln">So geht’s</button><button class="gross hell" data-a="start">Neues Spiel</button><button class="gross hell" data-a="heim">Zur Spielauswahl</button>`);
  }
  function zeigRegeln(danach) {
    zeigBlatt(`<h2>So geht’s</h2><ul>
      <li>Ihr seid reihum dran: <b>Kabel durchschneiden</b> (gedrückt halten) oder <b>kneifen</b>.</li>
      <li>Harmlos? Die Münzen kommen in deine Beute. Scharf? Du fliegst raus, und deine Beute fällt in den Topf.</li>
      <li>Wer kneift, sichert seine Beute und schaut bei dieser Bombe nur noch zu.</li>
      <li>Wer als Letzter übrig ist, braucht noch <b>ein harmloses Kabel</b>. Dann gehört ihm auch der Topf.</li>
      <li><b>Spicken</b> prüft ein Kabel, alle sehen das Ergebnis. <b>Schubsen</b> zwingt den Nächsten zum Schneiden. Beides geht einmal, und wer hochgeht, bekommt eins davon zurück.</li>
    </ul><p>Am Ende gewinnt, wer die meisten Münzen hat.</p><button class="gross" data-a="zurueck">Verstanden</button>`, danach);
  }

  const TU = {
    sitz(i) { const f = ['mensch', 'bot', null]; kinds[i] = f[(f.indexOf(kinds[i]) + 1) % 3]; startwahl(); },
    laenge(n) { runden = n; startwahl(); },
    los: neuesSpiel, bombe, start() { blatt.hidden = true; pause = false; nachBlatt = null; start(); },
    weiterspielen() {
      const a = lies('stand'); ({ s, kinds, runden } = a);
      if (s.phase === 'zug') { aufbau(); zug(); } else bilanz();
    },
    regeln() { zeigRegeln(null); }, menue: menü, zurueck: zurück, heim() { Bande.home(); },
    ton() { Ton.setze(!Ton.an); merk('ton', Ton.an); menü(); },
    kneifen() { if (bereit() && R.darf.kneifen(s)) tu('kneifen'); },
    schubsen() { if (bereit() && R.darf.schubsen(s)) tu('schubsen'); },
    spicken() { if (bereit() && R.darf.spicken(s)) { spickt = !spickt; melde(''); zeigPult(); zeigFach(); } },
  };
  const bereit = () => schritt === 'zug' && sperre <= 0 && !pause && !halt;
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) TU[b.dataset.a](b.dataset.i === undefined ? undefined : +b.dataset.i); });
  function anfassen(k) {
    if (!k || k.disabled || !bereit()) return;
    const i = +k.dataset.k;
    if (!spickt) drück(i); else if (!s.kabel[i].mark) tu('spicken', i);
  }
  let zeiger = null;
  document.addEventListener('pointerdown', (e) => { Ton.wecke(); if (zeiger !== null && halt) return; const k = e.target.closest('.kabel'); if (k) { zeiger = e.pointerId; anfassen(k); } });
  for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, (e) => { if (e.pointerId === zeiger) { zeiger = null; if (schritt === 'zug') lass(); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && app.className.startsWith('tisch')) { if (blatt.hidden) menü(); else zurück(); } if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) anfassen(e.target.closest('.kabel')); });
  document.addEventListener('keyup', (e) => { if ((e.key === ' ' || e.key === 'Enter') && schritt === 'zug') lass(); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  let vonApp = false;
  Bande.onPause((an) => { if (an) { lass0(); vonApp = !pause; pause = true; } else if (vonApp) { vonApp = false; pause = false; } });
  function lass0() { if (schritt === 'zug') lass(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) lass0(); });

  let vorher = performance.now();
  function takt(jetzt) {
    const dt = Math.min(50, jetzt - vorher); vorher = jetzt; requestAnimationFrame(takt);
    if (pause) return;
    if (sperre > 0) sperre -= dt;
    if (halt) {
      halt.t += dt; const p = Math.min(1, halt.t / halt.dauer), g = $('.greif'); if (g) g.style.setProperty('--z', p);
      if (p >= 1) schnapp();
    }
    const fällig = warte.filter((w) => (w.t -= dt) <= 0); if (fällig.length) { warte = warte.filter((w) => w.t > 0); fällig.forEach((w) => w.fn()); }
  }
  requestAnimationFrame(takt);
  window.Spiel = { get s() { return s; }, get schritt() { return schritt; }, get bereit() { return bereit(); } };
  start();
})();
