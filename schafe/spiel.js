// Ablauf, Lenkfelder und Karten.
(() => {
  const { BREITE, QUER_HOCH, RUNDEN, STECHEN, partie, team, neueWeide, schritt, belle, stand, klemme } = Herde;
  const $ = (id) => document.getElementById(id);
  const tisch = $('tisch'), weideEl = $('weide'), leinwand = $('bild'), ansage = $('ansage'), karte = $('karte'), c = leinwand.getContext('2d');
  const NAMEN = Bande.names, TEXTFARBE = ['#fff', '#fff', '#2b1145', '#fff', '#2b1145', '#2b1145'], PFOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5.6" ry="4.6"/><circle cx="5" cy="10.5" r="2.3"/><circle cx="9.5" cy="6.5" r="2.4"/><circle cx="14.5" cy="6.5" r="2.4"/><circle cx="19" cy="10.5" r="2.3"/></svg>';
  const lies = (k, s) => { try { return JSON.parse(localStorage.getItem('schafe.' + k)) ?? s; } catch (e) { return s; } };
  const merke = (k, v) => { try { localStorage.setItem('schafe.' + k, JSON.stringify(v)); } catch (e) { /* dann eben nicht */ } };

  let menschen = Bande.players || 0, stufe = lies('stufe', 'flink'), mitBots = lies('bots', true), tonAn = lies('ton', true);
  let teams = lies('teams', false), laenge = lies('laenge', 3), folge = [], aufgabe = -1, taten = null, fristen = [];
  if (laenge !== 3 && laenge !== 6) laenge = 3;
  if (!Bots.STUFEN[stufe]) stufe = 'flink';
  let w = null, bots = {}, runde = 0, summe = Array(6).fill(0), effekte = [], drehung = 0, boden = null, warnung = 0, wackeln = 0;
  let zustand = 'karte', vorher = '', zaehler = 0, uhr = 0, massstab = 1, dpr = 1, sekunde = 0, breite = BREITE;
  const felder = {}, tasten = {};
  Ton.setze(tonAn);

  const { AUFGABEN, sterne } = Pruefung;
  /** Ab fünf Leuten liegt das Handy quer, drei sitzen an jeder langen Kante, und gelenkt wird mit Tippen statt Ziehen:
      Ein iPhone meldet gar nichts mehr, sobald ein sechster Finger liegen bleibt. */
  const quer = () => menschen > 4;
  /** Bots füllen von selbst nur bis zu vier Plätzen auf, im Teamspiel zu fünft den sechsten. */
  const plaetze = () => (quer() ? [0, 1, 2, 3, 4, 5].filter((i) => i < menschen || teams) : [0, 1, 2, 3].filter((i) => i < menschen || mitBots || teams || menschen < 2));
  const TEAMS = () => (quer() ? ['Rot, Blau, Gelb', 'Grün, Pink, Türkis'] : ['Rot und Blau', 'Gelb und Grün']);
  const kinder = (i) => [0, 1, 2, 3, 4, 5].slice(0, quer() ? 6 : 4).filter((k) => team(k, quer()) === team(i, quer()));
  /** Punkte, die für i zählen: die eigenen oder die des Teams. */
  const gesamt = (i, p = summe) => (teams ? kinder(i).reduce((a, k) => a + p[k], 0) : p[i]);
  const istMensch = (i) => i < menschen;

  // ---------- Größe ----------
  function miss() {
    const vw = innerWidth, vh = innerHeight; tisch.classList.toggle('quer', quer());
    if (quer()) {
      // Die lange Kante bleibt immer dieselbe Kante des Handys, auch wenn sich das Bild auf dem Tisch von selbst dreht.
      const grad = screen.orientation ? screen.orientation.angle : (window.orientation + 360) % 360 || 0;
      tisch.classList.toggle('steht', vh >= vw); drehung = vw > vh ? (grad === 270 ? 180 : 0) : grad === 180 ? 270 : 90;
      const lang = Math.max(vw, vh), kurz = Math.min(vw, vh, Math.round(lang * .62));
      tisch.style.cssText = `width:${lang}px;height:${kurz}px;inset:auto;left:${(vw - lang) / 2}px;top:${(vh - kurz) / 2}px;transform:rotate(${drehung}deg)`;
      tisch.style.setProperty('--feld', Math.round(klemme(kurz * .19, 66, 116)) + 'px');
    } else {
      drehung = 0; tisch.style.cssText = `width:${Math.min(vw, Math.round(vh * .6))}px`;
      tisch.style.setProperty('--feld', Math.round(klemme(vh * .165, 96, 150)) + 'px');
    }
    dpr = Math.min(devicePixelRatio || 1, 2.5);
    const r = { width: weideEl.clientWidth, height: weideEl.clientHeight }; // ohne die Drehung gemessen
    if (!r.width || !r.height) return;
    leinwand.width = Math.round(r.width * dpr); leinwand.height = Math.round(r.height * dpr);
    massstab = quer() ? leinwand.height / QUER_HOCH : leinwand.width / BREITE;
    const H = leinwand.height / massstab, B = leinwand.width / massstab; breite = B;
    if (w && w.quer && Math.abs(w.W - B) > .5) {
      const f = B / w.W; w.W = B; for (const o of [...w.schafe, ...w.hunde, ...w.hindernisse, w.wolf, w.bock, w.sache, ...w.eis]) if (o) o.x *= f;
    }
    if (w && !w.quer && Math.abs(w.H - H) > .5) {
      // Handy gedreht oder Leiste eingeblendet: alles mitziehen.
      const f = H / w.H; w.H = H;
      for (const o of [...w.schafe, ...w.hunde, ...w.hindernisse, w.wolf, w.bock, w.sache, ...w.eis]) if (o) o.y *= f;
    }
    if (w && (!boden || boden.fuer !== w || boden.k !== massstab || boden.H !== w.H || boden.B !== w.W)) { boden = Zeichnen.boden(w, massstab); boden.fuer = w; boden.k = massstab; boden.H = w.H; boden.B = w.W; }
    return H;
  }
  addEventListener('resize', miss);

  // ---------- Lenkfelder ----------
  function baueFelder() {
    $('oben').textContent = ''; $('unten').textContent = '';
    for (const k in felder) delete felder[k];
    // Von links nach rechts, so wie die Ecken der Weide liegen.
    for (const [reihe, sitze] of (quer() ? [['oben', [5, 4, 3]], ['unten', [0, 1, 2]]] : [['oben', [3, 1]], ['unten', [0, 2]]])) for (const i of sitze) {
      if (istMensch(i)) $(reihe).append(quer() ? baueTippfeld(i) : baueFeld(i));
      else if (quer() && teams) { // Platzhalter, damit jeder vor seinem Pferch sitzt
        const el = document.createElement('div'); el.className = 'feld'; el.style.cssText = `--f:${Bande.colors[i]};--t:${TEXTFARBE[i]}`; el.innerHTML = `<div class="hilfe">${NAMEN[i]} ist ein Bot</div>`; $(reihe).append(el);
      }
    }
    tisch.classList.toggle('geteilt', menschen > 2 && !quer());
  }
  function baueFeld(i) {
    const el = document.createElement('div'); el.className = 'feld'; el.dataset.i = i;
    el.style.cssText = `--f:${Bande.colors[i]};--d:${Zeichnen.DUNKEL[i]};--t:${TEXTFARBE[i]}`;
    el.innerHTML = `<div class="ring"></div><div class="knauf">${PFOTE}</div><div class="hilfe"></div>`;
    const oben = i === 1 || i === 3, ring = el.children[0], knauf = el.children[1];
    const f = felder[i] = { el, x: 0, y: 0, finger: null, tipps: new Map() };
    const lage = (dx, dy) => { // Das obere Feld ist gedreht, der Bildschirm nicht.
      const r = el.getBoundingClientRect(), px = f.ox - r.left, py = f.oy - r.top, x = oben ? r.width - px : px, y = oben ? r.height - py : py, s = oben ? -1 : 1;
      ring.style.transform = `translate(${x}px,${y}px)`; knauf.style.transform = `translate(${x + dx * s}px,${y + dy * s}px)`;
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); Ton.wecke(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* künstlicher Finger */ }
      f.tipps.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() });
      if (f.finger === null) { f.finger = e.pointerId; f.ox = e.clientX; f.oy = e.clientY; f.x = f.y = 0; lage(0, 0); el.classList.add('faehrt'); }
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== f.finger) return;
      let dx = e.clientX - f.ox, dy = e.clientY - f.oy; const d = Math.hypot(dx, dy), max = 38;
      if (d > max) { // Der Ring kommt mit, damit eine Umkehr sofort wirkt.
        const z = 1 - max / d; f.ox += dx * z; f.oy += dy * z; dx *= max / d; dy *= max / d;
      }
      const k = Math.min(1, d / 26); f.x = d < 5 ? 0 : dx / d * k * Math.min(1, d / max * 99); f.y = d < 5 ? 0 : dy / d * k * Math.min(1, d / max * 99);
      if (d > max) { const n = Math.hypot(dx, dy); f.x = dx / n; f.y = dy / n; }
      lage(dx, dy);
    });
    const ende = (e) => {
      const t = f.tipps.get(e.pointerId); f.tipps.delete(e.pointerId);
      if (e.pointerId === f.finger) { f.finger = null; f.x = f.y = 0; el.classList.remove('faehrt'); }
      if (t && e.type === 'pointerup' && performance.now() - t.t < 260 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 14) wuff(i);
    };
    el.addEventListener('pointerup', ende); el.addEventListener('pointercancel', ende);
    return el;
  }
  /** Tippfeld für fünf und sechs Leute: links antippen gibt die Richtung vor, der Hund läuft von selbst weiter. Rechts ist der Knopf zum Bellen. */
  function baueTippfeld(i) {
    const el = document.createElement('div'); el.className = 'feld tippt'; el.dataset.i = i;
    el.style.cssText = `--f:${Bande.colors[i]};--d:${Zeichnen.DUNKEL[i]};--t:${TEXTFARBE[i]}`;
    el.innerHTML = `<div class="lenk"><b>${NAMEN[i]}</b><i class="nadel"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 20h22M21 10l10 10-10 10"/></svg></i></div><div class="knopf"><span>Wuff</span></div><div class="hilfe"></div>`;
    const lenk = el.children[0], knopf = el.children[1], nadel = lenk.children[1], f = felder[i] = { el, x: 0, y: 0, finger: null, tipps: new Map() };
    const richte = (e) => {
      const r = lenk.getBoundingClientRect(), a = drehung * Math.PI / 180, gekippt = drehung % 180 !== 0;
      const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, b = (gekippt ? r.height : r.width) / 2, h = (gekippt ? r.width : r.height) / 2;
      // Vom Bildschirm auf den gedrehten Tisch; das Feld ist flach, deshalb zählen beide Achsen gleich viel.
      const x = (dx * Math.cos(a) + dy * Math.sin(a)) / b, y = (dy * Math.cos(a) - dx * Math.sin(a)) / h, n = Math.hypot(x, y);
      if (n < .24) { f.x = f.y = 0; } else { f.x = x / n; f.y = y / n; }
      zeigen();
    };
    const zeigen = f.zeigen = () => { nadel.classList.toggle('steht', !f.x && !f.y); nadel.style.transform = `rotate(${Math.atan2(f.y, f.x) * 180 / Math.PI + (i > 2 ? 180 : 0)}deg)`; };
    lenk.addEventListener('pointerdown', (e) => { e.preventDefault(); Ton.wecke(); if (zustand !== 'spiel') return; f.finger = e.pointerId; el.classList.add('faehrt'); richte(e); });
    lenk.addEventListener('pointermove', (e) => { if (e.pointerId === f.finger) richte(e); });
    for (const t of ['pointerup', 'pointercancel']) lenk.addEventListener(t, (e) => { if (e.pointerId === f.finger) f.finger = null; });
    knopf.addEventListener('pointerdown', (e) => { e.preventDefault(); Ton.wecke(); wuff(i); });
    zeigen(); return el;
  }
  function loslassen() { for (const i in felder) { const f = felder[i]; f.finger = null; f.x = f.y = 0; f.tipps.clear(); f.el.classList.remove('faehrt'); if (f.zeigen) f.zeigen(); } for (const k in tasten) delete tasten[k]; }
  function wuff(i) {
    if (zustand !== 'spiel' || !belle(w, i)) return;
    const el = felder[i].el; el.classList.remove('wuff'); void el.offsetWidth; el.classList.add('wuff');
  }
  const hilfe = (text) => { for (const i in felder) felder[i].el.querySelector('.hilfe').innerHTML = typeof text === 'function' ? text(+i) : text; };

  // Am Rechner: Rot mit Pfeilen und Leertaste, Blau mit WASD und Q.
  const TASTEN = [['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'], ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyQ']];
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape') { if (zustand === 'spiel' || zustand === 'zaehlen') pause(); return; }
    if (zustand !== 'spiel') return;
    TASTEN.forEach((t, i) => { if (istMensch(i) && t.includes(e.code)) { e.preventDefault(); tasten[e.code] = 1; if (e.code === t[4] && !e.repeat) wuff(i); } });
  });
  addEventListener('keyup', (e) => { delete tasten[e.code]; });

  // ---------- Runden ----------
  const RUNDENTEXT = {
    wiese: 'Treib die Schafe in deine Ecke. Die Schafe der anderen darfst du klauen.',
    heide: 'Jetzt ist ein goldenes Schaf dabei. Es zählt 3.',
    winter: 'Der See ist zugefroren. Auf dem Eis rutschen Hunde und Schafe.',
    herbst: 'Schwarze Schafe kosten 2 Punkte. Treib sie zu den anderen!',
    alm: 'Der Bock rennt Hunde um. Wenn er scharrt, geh weg. Bell ihn an, dann nimmt er einen anderen.',
    nacht: 'Der Wolf kommt und jagt die Schafe aus dem vollsten Pferch. Bell ihn weg!',
  };
  function neuesSpiel() {
    runde = 0; aufgabe = -1; summe = Array(6).fill(0); taten = { geklaut: Array(6).fill(0), gebellt: Array(6).fill(0) }; folge = partie(laenge);
    baueFelder(); bereite(RUNDEN[0]); rundenKarte();
  }
  function bereite(r, wer) {
    fristen.forEach(clearTimeout); fristen = []; const sitze = wer || plaetze(); bots = {}; effekte = []; warnung = 0;
    for (const i of sitze) if (!istMensch(i)) bots[i] = { stufe: r.pruefung ? 'lahm' : stufe };
    w = null; const H = miss() || 500; w = neueWeide(r, H, sitze, null, teams && !r.pruefung, quer() ? { W: breite, n: teams ? 6 : menschen } : null); miss();
    hilfe((i) => (sitze.includes(i) ? quer() ? '' : '<div>Ziehen: laufen<br>Antippen: bellen</div>' : '<div>Diesmal schaust du zu</div>'));
  }
  function los() { karte.hidden = true; karte.textContent = ''; Ton.wecke(); loslassen(); zustand = 'zaehlen'; zaehler = 3; sage('3'); Ton.spiel('zaehl'); }
  function sage(s, kurz) { ansage.textContent = s; ansage.classList.toggle('kurz', !!kurz); ansage.classList.remove('hopp'); void ansage.offsetWidth; if (s) ansage.classList.add('hopp'); }

  function rundeVorbei() {
    zustand = 'ende'; loslassen(); Ton.spiel('schluss'); sage(w.runde.pruefung ? (w.geschafft ? 'Alle da!' : 'Zeit um!') : 'Schluss!', true); fristen.push(setTimeout(auswertung, 1300));
  }
  function auswertung() {
    if (zustand !== 'ende') return;
    sage('');
    if (w.runde.pruefung) return pruefungsEnde();
    for (const k in taten) w[k].forEach((v, i) => { taten[k][i] += v; });
    if (w.runde.stechen) return siegerKarte(w.sieger);
    const p = stand(w); p.forEach((v, i) => { summe[i] += v; }); runde++;
    const sitze = plaetze(), platz = (i) => 1 + (teams ? +(gesamt(kinder(0).includes(i) ? (quer() ? 3 : 2) : 0) > gesamt(i)) : sitze.filter((k) => summe[k] > summe[i]).length);
    hilfe((i) => `<div class="bilanz">${schafe(p[i])}<small>${teams ? 'Team' : 'Zusammen'} ${gesamt(i)}, Platz ${platz(i)}</small></div>`);
    if (runde < folge.length) return zwischenKarte(p);
    const beste = sitze.filter((i) => gesamt(i) === Math.max(...sitze.map((k) => gesamt(k))));
    if (beste.length === 1 || (teams && beste.length === kinder(0).length)) return siegerKarte(beste[0], p);
    zustand = 'karte'; const wer = teams ? TEAMS() : beste.map((i) => NAMEN[i]);
    zeige(`<h1>Gleichstand!</h1><p>${wer.slice(0, -1).join(', ')} und ${wer[wer.length - 1]} haben je ${gesamt(beste[0])}. Wer das goldene Schaf heimbringt, gewinnt.</p>${tabelle(p)}<button class="gross" data-tu="los">Zum Stechen</button>`,
      { los() { bereite(STECHEN, beste); los(); } });
  }
  const schafe = (n) => (Math.abs(n) === 1 ? n + ' Punkt' : n + ' Punkte');

  // ---------- Karten ----------
  function zeige(html, tu) {
    karte.innerHTML = `<div class="blatt" role="dialog">${html}</div>`; karte.hidden = false; karte.scrollTop = 0;
    karte.onclick = (e) => { const b = e.target.closest('[data-tu]'); if (b) { Ton.wecke(); tu[b.dataset.tu](b.dataset.w, b); } };
  }
  const heimweg = '<button class="still" data-tu="heim">Zur Spielauswahl</button>';
  function tabelle(p) {
    const plus = (n) => (n < 0 ? '−' + -n : '+' + n), zahl = (n) => String(n).replace('-', '−');
    if (teams) return '<table>' + [0, quer() ? 3 : 2].sort((a, b) => gesamt(b) - gesamt(a)).map((i) => `<tr><td class="paar p${kinder(i).length}">${kinder(i).map((k) => `<i style="--c:${Bande.colors[k]}"></i>`).join('')}</td><td>${TEAMS()[team(i, quer())]}</td><td class="p">${p ? plus(gesamt(i, p)) : ''}</td><td class="z">${zahl(gesamt(i))}</td></tr>`).join('') + '</table>';
    return `<table${quer() ? ' class="viele"' : ''}>` + plaetze().sort((a, b) => summe[b] - summe[a]).map((i) => `<tr><td><i style="--c:${Bande.colors[i]}"></i></td><td>${NAMEN[i]}${istMensch(i) ? '' : ' (Bot)'}</td><td class="p">${p ? plus(p[i]) : ''}</td><td class="z">${zahl(summe[i])}</td></tr>`).join('') + '</table>';
  }
  const wahl = (tu, werte, jetzt) => `<div class="wahl">${werte.map(([v, n]) => `<button data-tu="${tu}" data-w="${v}" aria-pressed="${v === jetzt}">${n}</button>`).join('')}</div>`;
  const einstellungen = () => `<div class="titel">Wer mit wem</div>${wahl('teams', [['nein', 'Jeder für sich'], ['ja', 'Zwei Teams']], teams ? 'ja' : 'nein')}<div class="titel">Runden</div>${wahl('laenge', [['3', '3'], ['6', '6, alle Weiden']], String(laenge))}`
    + (menschen > 1 && menschen < 4 && !teams ? `<div class="titel">Freie Ecken</div>${wahl('bots', [['ja', 'Bots'], ['nein', 'Leer']], mitBots ? 'ja' : 'nein')}` : '')
    + ((menschen < 4 && (menschen < 2 || mitBots || teams)) || (menschen === 5 && teams) ? `<div class="titel">Bots sind</div>${wahl('stufe', [['lahm', 'lahm'], ['flink', 'flink'], ['gerissen', 'gerissen']], stufe)}` : '');

  function leuteKarte() {
    zustand = 'karte'; if (!w) { menschen = 1; bereite(RUNDEN[0]); menschen = 0; }
    zeige(`<canvas data-szene></canvas><h1>Schafe klauen</h1><p>Wie viele spielen mit?</p><div class="wahl leute">${[1, 2, 3, 4, 5, 6].map((n) => `<button class="${TEXTFARBE[n - 1] === '#fff' ? '' : 'dunkel'}" style="--c:${Bande.colors[n - 1]}" data-tu="n" data-w="${n}">${n}</button>`).join('')}</div>${heimweg}`,
      { n(v) { menschen = +v; neuesSpiel(); }, heim: Bande.home });
    szene('klau');
  }
  function rundenKarte() {
    zustand = 'karte';
    zeige(`<canvas data-szene></canvas><h1>Schafe klauen</h1><p>${quer() ? RUNDENTEXT.wiese.replace('deine Ecke', 'deinen Pferch') : RUNDENTEXT.wiese}</p>${quer() ? '<p>Legt das Handy in die Mitte, die langen Kanten zu euch. Tippt in euer Feld, wohin der Hund laufen soll. Er läuft von selbst weiter, ein Tipp in die Mitte hält ihn an.</p>' : ''}${teams ? quer() ? '<p>Jede lange Kante ist ein Team.</p>' : '<p>Rot und Blau halten zusammen, Gelb und Grün auch. Die Pferche des Partners zählen mit.</p>' : ''}<button class="gross" data-tu="los">Los</button>${menschen === 1 ? `<button class="gross zart" data-tu="pruefung">Hirtenprüfung <small>${sternzahl()} von ${AUFGABEN.length * 3} Sternen</small></button>` : ''}<button class="gross zart" data-tu="regeln">Einstellungen <small>${[teams ? 'Teams' : 'Jeder für sich', laenge + ' Runden', plaetze().length > menschen ? 'Bots ' + stufe : ''].filter(Boolean).join(', ')}</small></button><div class="zwei"><button class="still" data-tu="leute">Spielerzahl</button>${heimweg}</div>`, {
      los, leute: leuteKarte, heim: Bande.home,
      regeln: regelKarte, pruefung: pruefungsKarte,
    });
    szene('klau');
  }
  function regelKarte() {
    const neu = (fn) => (v) => { fn(v); regelKarte(); };
    zeige(`<h1>Einstellungen</h1>${einstellungen()}<button class="gross" data-tu="fertig">Fertig</button>`, {
      fertig: neuesSpiel,
      teams: neu((v) => { teams = v === 'ja'; merke('teams', teams); }), laenge: neu((v) => { laenge = +v; merke('laenge', laenge); }),
      bots: neu((v) => { mitBots = v === 'ja'; merke('bots', mitBots); }), stufe: neu((v) => { stufe = v; merke('stufe', v); }),
    });
  }

  // ---------- Hirtenprüfung ----------
  const geholt = () => { const g = lies('pruefung', []); return AUFGABEN.map((a, k) => (Array.isArray(g) && g[k] > 0 ? g[k] : 0)); };
  const sternzahl = () => geholt().reduce((a, b) => a + b, 0);
  const STERN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg>';
  const sternreihe = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'voll' : ''}">${STERN}</i>`).join('')}</span>`;
  /** Offen ist alles bis zwei Aufgaben hinter der letzten geschafften, damit niemand festhängt. */
  const offen = (g, k) => k < 2 || g[k] > 0 || g[k - 1] > 0 || g[k - 2] > 0;
  function pruefungsKarte() {
    zustand = 'karte'; const g = geholt();
    zeige(`<h1>Hirtenprüfung</h1><p>Zwölf Aufgaben für dich und deinen Hund.</p><div class="aufgaben">${AUFGABEN.map((a, k) => `<button data-tu="nimm" data-w="${k}" aria-label="Aufgabe ${k + 1}: ${a.name}" ${offen(g, k) ? '' : 'disabled'}><b>${k + 1}</b>${sternreihe(g[k])}</button>`).join('')}</div><button class="still" data-tu="zurueck">Zurück</button>`,
      { nimm(v) { aufgabenKarte(+v); }, zurueck: neuesSpiel });
  }
  function aufgabenKarte(k) {
    zustand = 'karte'; aufgabe = k; const a = AUFGABEN[k]; bereite(a, [0, ...(a.gegner || [])]);
    zeige(`<h1>${k + 1}. ${a.name}</h1><p>${a.text}</p><table class="zeiten">${[[3, a.stern[0]], [2, a.stern[1]], [1, a.zeit]].map(([n, s]) => `<tr><td>${sternreihe(n)}</td><td class="z">${s} s</td></tr>`).join('')}</table><button class="gross" data-tu="los">Los</button><button class="still" data-tu="zurueck">Alle Aufgaben</button>`,
      { los, zurueck: pruefungsKarte });
  }
  function pruefungsEnde() {
    zustand = 'karte'; const a = AUFGABEN[aufgabe], n = w.geschafft ? sterne(a, w.t) : 0, g = geholt(), alt = g[aufgabe], letzte = aufgabe === AUFGABEN.length - 1;
    if (n > alt) { g[aufgabe] = n; merke('pruefung', g); }
    Ton.spiel(n ? 'sieg' : 'pech'); hilfe(`<div class="bilanz">${n ? w.t.toFixed(1).replace('.', ',') + ' Sekunden' : 'Nicht geschafft'}</div>`);
    const weiter = !letzte && offen(geholt(), aufgabe + 1);
    zeige(`<canvas data-szene></canvas><h1>${n ? ['Geschafft!', 'Gut gehütet!', 'Meisterhaft!'][n - 1] : 'Zeit um'}</h1><div class="gross-sterne">${sternreihe(n)}</div><p>${n ? w.t.toFixed(1).replace('.', ',') + ' Sekunden.' + (n < 3 ? ` Für ${n + 1} Sterne brauchst du höchstens ${a.stern[n === 1 ? 1 : 0]}.` : '') : 'Versuch, mehrere Schafe auf einmal zu treiben.'}</p>${n && weiter ? '<button class="gross" data-tu="weiter">Nächste Aufgabe</button>' : ''}<button class="gross${n && weiter ? ' zart' : ''}" data-tu="noch">Nochmal</button><button class="still" data-tu="zurueck">Alle Aufgaben</button>`,
      { weiter() { aufgabenKarte(aufgabe + 1); }, noch() { bereite(a, [0, ...(a.gegner || [])]); los(); }, zurueck: pruefungsKarte });
    szene(n ? 'sieg' : 'klau', 0);
  }
  function zwischenKarte(p) {
    zustand = 'karte'; const r = folge[runde];
    zeige(`<h1>Runde ${runde} vorbei</h1>${tabelle(p)}<canvas data-szene></canvas><p>${RUNDENTEXT[r.id]}${runde === 1 ? '<br>Neu in der Mitte: Der Knochen macht schnell, der Futtereimer lockt Schafe an.' : ''}</p><button class="gross" data-tu="los">Runde ${runde + 1} von ${folge.length}: ${r.name}</button>`,
      { los() { bereite(r); los(); } });
    szene(r.id);
  }
  function siegerKarte(i, p) {
    zustand = 'karte'; const sieger = teams ? kinder(i) : [i]; for (const k of sieger) if (istMensch(k)) Bande.win(k); Ton.spiel('sieg');
    hilfe((k) => `<div class="bilanz">${sieger.includes(k) ? 'Gewonnen!' : 'Verloren!'}<small>${taten.geklaut[k]} geklaut</small></div>`);
    zeige(`<canvas data-szene></canvas><h1>${teams ? TEAMS()[team(i, quer())] + ' gewinnen!' : NAMEN[i] + ' gewinnt!'}</h1>${tabelle(p)}${titel()}<button class="gross" data-tu="noch">Nochmal</button><div class="zwei"><button class="still" data-tu="leute">Spielerzahl</button>${heimweg}</div>`,
      { noch: neuesSpiel, leute: leuteKarte, heim: Bande.home });
    szene('sieg', i);
  }
  /** Zwei Ehrentitel zum Schluss, nur wenn sie eindeutig sind. */
  function titel() {
    const bester = (l) => { const m = Math.max(...l); return m > 0 && l.filter((v) => v === m).length === 1 ? l.indexOf(m) : -1; };
    const d = bester(taten.geklaut), l = bester(taten.gebellt), z = [];
    if (d >= 0) z.push(`Meisterdieb: ${NAMEN[d]}, ${taten.geklaut[d]} geklaut`); if (l >= 0) z.push(`Größte Klappe: ${NAMEN[l]}, ${taten.gebellt[l]} Mal gebellt`);
    return z.length ? `<p class="titel mitte">${z.join('<br>')}</p>` : '';
  }
  function pause() {
    if (zustand !== 'spiel' && zustand !== 'zaehlen') return;
    vorher = zustand; zustand = 'pause'; loslassen();
    zeige(`<h1>Pause</h1><button class="gross" data-tu="weiter">Weiterspielen</button><div class="titel">Ton</div>${wahl('ton', [['an', 'An'], ['aus', 'Aus']], tonAn ? 'an' : 'aus')}<button class="still" data-tu="neu">Neu anfangen</button>${heimweg}`, {
      weiter() { karte.hidden = true; karte.textContent = ''; zustand = vorher; }, neu() { sage(''); if (w.runde.pruefung) aufgabenKarte(aufgabe); else neuesSpiel(); }, heim: Bande.home,
      ton(v, b) { tonAn = v === 'an'; merke('ton', tonAn); Ton.setze(tonAn); for (const q of b.parentNode.children) q.setAttribute('aria-pressed', q === b); },
    });
  }
  $('halt').addEventListener('click', pause);
  Bande.onPause((an) => { if (an) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  /** Kleines Bild auf der Karte, gemalt mit denselben Figuren wie im Spiel. */
  function szene(art, i) {
    const el = karte.querySelector('[data-szene]'), k = Math.min(devicePixelRatio || 1, 2.5), b = el.clientWidth, h = el.clientHeight; if (!b || !h) return;
    el.width = b * k; el.height = h * k; const q = el.getContext('2d'); q.scale(k, k);
    q.fillStyle = { klau: '#cfe58a', winter: '#a9ddf3', herbst: '#f2c4a0', alm: '#b3d6b4', heide: '#e6b9d6', nacht: '#4d4a8f', sieg: Bande.colors[i] }[art]; q.fillRect(0, 0, b, h);
    q.translate(b / 2, h / 2); q.scale(1.9, 1.9);
    const s = (x, y, a, m) => Zeichnen.schaf(q, { x, y, a, r: 9, schreck: 0, lauf: x, ...m }, 0), d = (x, y, a, n) => Zeichnen.hund(q, { i: n, x, y, a, vx: 0, vy: 0, bell: 0, benommen: 0, lauf: 8 }, .1);
    if (art === 'klau') { d(-58, 4, 0, 0); s(-16, -10, .1, { schreck: 1 }); s(-8, 13, -.2, { schreck: 1 }); s(17, 2, 0, { schreck: 1 }); d(60, -2, Math.PI, 1); }
    if (art === 'heide') { s(-52, 8, -.3); s(0, 0, .3, { gold: 1, r: 10 }); s(50, -6, 2.8); }
    if (art === 'winter') { q.strokeStyle = '#7cc0de'; q.lineWidth = 2; for (const y of [-3, 7]) { q.beginPath(); q.moveTo(-70, y - 6); q.quadraticCurveTo(-50, y + 5, -22, y); q.stroke(); } d(-8, 0, -.5, 0); s(38, 8, 2.2, { schreck: 1 }); s(62, -10, .8, { schreck: 1 }); }
    if (art === 'herbst') { s(-48, -4, .2); s(0, 3, .1, { schwarz: 1 }); s(48, -5, 2.9); }
    if (art === 'alm') { Zeichnen.bock(q, { x: -36, y: 0, a: 0, lauf: 6, zielt: 0, rennt: 1 }, 0); Zeichnen.hund(q, { i: 1, x: 44, y: 2, a: 2.4, vx: 0, vy: 0, bell: 0, benommen: 1, lauf: 8 }, .1); }
    if (art === 'nacht') { Zeichnen.wolf(q, { x: -44, y: 0, a: 0, lauf: 8 }, 0); s(14, -12, 0, { schreck: 1 }); s(27, 12, .2, { schreck: 1 }); s(52, -4, 0, { schreck: 1 }); }
    if (art === 'sieg') { s(-60, 10, .4); s(-34, -10, .2); if (teams && quer()) kinder(i).forEach((k, q) => d(-34 + q * 34, q === 1 ? 7 : -4, q === 2 ? 2.8 : .3, k)); else if (teams && !w.runde.pruefung) { d(-20, 3, .2, kinder(i)[0]); d(27, -2, 2.9, kinder(i)[1]); } else d(0, 2, .5, i); s(teams && !w.runde.pruefung ? 66 : 38, -13, 2.7); s(62, 11, 3.6); }
  }

  // ---------- Schleife ----------
  function ereignisse() {
    for (const e of w.ereignisse) {
      const plus = (text, farbe, m) => effekte.push({ art: 'text', x: e.x, y: e.y, t: 0, dauer: 1, text, farbe, ...m });
      if (e.art === 'wuff') { Ton.spiel('wuff', e.i); effekte.push({ art: 'wuff', x: e.x, y: e.y, t: 0, dauer: .45 }); plus('Wuff!', '#fff', { dauer: .6, g: 21 }); }
      else if (e.art === 'drin') { Ton.spiel(e.gold ? 'gold' : e.schwarz ? 'schwarz' : e.geklaut ? 'geklaut' : 'drin'); if (!w.runde.stechen) plus(e.geklaut ? 'Geklaut!' : (e.wert < 0 ? '−' : '+') + Math.abs(e.wert), '#fff', { rand: Zeichnen.DUNKEL[e.i], g: e.gold || e.schwarz ? 30 : 20 }); }
      else if (e.art === 'raus') Ton.spiel('raus');
      else if (e.art === 'buexe') plus('Tschüss!', '#fff', { dauer: 1.3, g: 17 });
      else if (e.art === 'wolf') { Ton.spiel('wolf'); warnung = 2; if (navigator.vibrate) navigator.vibrate(120); }
      else if (e.art === 'wolfweg') { Ton.spiel('wolfweg'); plus('Jaul!', '#fff', { g: 22 }); }
      else if (e.art === 'umgehauen') Ton.spiel('umgehauen');
      else if (e.art === 'scharrt' || e.art === 'bock' || e.art === 'sache') Ton.spiel(e.art);
      else if (e.art === 'bums') { Ton.spiel('bums'); plus('Bums!', '#fff', { g: 26 }); wackeln = .3; if (istMensch(e.i) && navigator.vibrate) navigator.vibrate(60); }
      else if (e.art === 'genommen') { Ton.spiel('genommen'); plus(e.was === 'knochen' ? 'Turbo!' : 'Futter!', '#fff', { rand: Zeichnen.DUNKEL[e.i], g: 25 }); }
      else if (e.art === 'schluss') rundeVorbei();
    }
    w.ereignisse.length = 0;
  }
  function tick(dt) {
    if (zustand === 'zaehlen') {
      const n = Math.ceil(zaehler); zaehler -= dt * 1.4;
      if (zaehler <= 0) { zustand = 'spiel'; sekunde = 0; sage('Los!', true); Ton.spiel('los'); setTimeout(() => { if (ansage.textContent === 'Los!') sage(''); }, 600); }
      else if (Math.ceil(zaehler) !== n) { sage(String(Math.ceil(zaehler))); Ton.spiel('zaehl'); }
    }
    if (zustand !== 'spiel') return;
    for (const h of w.hunde) {
      if (!istMensch(h.i)) { Bots.denke(w, h.i, bots[h.i], dt); continue; }
      const f = felder[h.i], t = TASTEN[h.i]; h.sx = f.x; h.sy = f.y;
      if (t && f.finger === null && !quer()) { h.sx = (tasten[t[1]] || 0) - (tasten[t[0]] || 0); h.sy = (tasten[t[3]] || 0) - (tasten[t[2]] || 0); }
    }
    schritt(w, dt);
    const s = Math.ceil(w.rest); if (s !== sekunde) { sekunde = s; if (s <= 5 && s > 0) Ton.spiel('tick'); }
    ereignisse();
  }
  let zuletzt = 0, rest = 0;
  function male() {
    const z = wackeln > 0 ? wackeln * 14 * massstab : 0; c.setTransform(massstab, 0, 0, massstab, Math.sin(uhr * 70) * z, Math.cos(uhr * 57) * z);
    for (const h of w.hunde) if (felder[h.i]) felder[h.i].el.classList.toggle('leer', h.bell > 0);
    Zeichnen.bild(c, w, { boden, effekte, t: uhr, stand: stand(w), ziel: w.runde.ziel || w.schafe.filter((s) => !s.schwarz).length, oben: menschen > 1, warnung });
  }
  function schleife(jetzt) {
    const dt = Math.min(.1, (jetzt - zuletzt) / 1000 || 0); zuletzt = jetzt;
    if (zustand !== 'pause') {
      uhr += dt; warnung -= dt; wackeln -= dt; rest += dt;
      while (rest >= 1 / 60) { rest -= 1 / 60; tick(1 / 60); }
      for (const e of effekte) e.t += dt;
      effekte = effekte.filter((e) => e.t < e.dauer);
    }
    if (w && boden) male();
    requestAnimationFrame(schleife);
  }

  if (menschen) neuesSpiel(); else leuteKarte();
  document.fonts.ready.then(() => requestAnimationFrame(schleife));
  // Für die Prüfung im Browser
  window.Schafe = { get w() { return w; }, get zustand() { return zustand; }, felder, set zeit(v) { w.rest = v; } };
})();
