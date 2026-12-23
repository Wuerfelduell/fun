// Ablauf, Lenkfelder und Karten.
(() => {
  const { W, RUNDEN, STECHEN, neueWeide, schritt, belle, stand, klemme } = Herde;
  const $ = (id) => document.getElementById(id);
  const tisch = $('tisch'), weideEl = $('weide'), leinwand = $('bild'), ansage = $('ansage'), karte = $('karte'), c = leinwand.getContext('2d');
  const NAMEN = Bande.names, TEXTFARBE = ['#fff', '#fff', '#2b1145', '#fff'], PFOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5.600" ry="4.600"/><circle cx="5" cy="10.500" r="2.300"/><circle cx="9.500" cy="6.500" r="2.400"/><circle cx="14.500" cy="6.500" r="2.400"/><circle cx="19" cy="10.500" r="2.300"/></svg>';
  const lies = (k, s) => { try { return JSON.parse(localStorage.getItem('schafe.' + k)) ?? s; } catch (e) { return s; } };
  const merke = (k, v) => { try { localStorage.setItem('schafe.' + k, JSON.stringify(v)); } catch (e) { /* dann eben nicht */ } };

  let menschen = Bande.players || 0, stufe = lies('stufe', 'flink'), mitBots = lies('bots', true), tonAn = lies('ton', true);
  if (!Bots.STUFEN[stufe]) stufe = 'flink';
  let w = null, bots = {}, runde = 0, summe = [0, 0, 0, 0], effekte = [], boden = null, warnung = 0;
  let zustand = 'karte', vorher = '', zaehler = 0, uhr = 0, massstab = 1, dpr = 1, sekunde = 0;
  const felder = {}, tasten = {};
  Ton.setze(tonAn);

  const plaetze = () => [0, 1, 2, 3].filter((i) => i < menschen || mitBots || menschen < 2);
  const istMensch = (i) => i < menschen;

  // ---------- Größe ----------
  function miss() {
    const vw = innerWidth, vh = innerHeight, breite = Math.min(vw, Math.round(vh * .6));
    tisch.style.width = breite + 'px';
    tisch.style.setProperty('--feld', Math.round(klemme(vh * .165, 96, 150)) + 'px');
    dpr = Math.min(devicePixelRatio || 1, 2.5);
    const r = weideEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    leinwand.width = Math.round(r.width * dpr); leinwand.height = Math.round(r.height * dpr);
    massstab = leinwand.width / W;
    const H = leinwand.height / massstab;
    if (w && Math.abs(w.H - H) > .5) {
      // Handy gedreht oder Leiste eingeblendet: alles mitziehen.
      const f = H / w.H; w.H = H;
      for (const o of [...w.schafe, ...w.hunde, ...w.hindernisse, ...(w.wolf ? [w.wolf] : [])]) o.y *= f;
    }
    if (w) boden = Zeichnen.boden(w, massstab);
    return H;
  }
  addEventListener('resize', miss);

  // ---------- Lenkfelder ----------
  function baueFelder() {
    $('oben').textContent = ''; $('unten').textContent = '';
    for (const k in felder) delete felder[k];
    // Von links nach rechts, so wie die Ecken der Weide liegen.
    for (const [reihe, sitze] of [['oben', [3, 1]], ['unten', [0, 2]]]) for (const i of sitze) if (istMensch(i)) $(reihe).append(baueFeld(i));
    tisch.classList.toggle('geteilt', menschen > 2);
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
  function loslassen() { for (const i in felder) { const f = felder[i]; f.finger = null; f.x = f.y = 0; f.tipps.clear(); f.el.classList.remove('faehrt'); } for (const k in tasten) delete tasten[k]; }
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
    nacht: 'Der Wolf kommt und jagt die Schafe aus dem vollsten Pferch. Bell ihn weg!',
  };
  function neuesSpiel() { runde = 0; summe = [0, 0, 0, 0]; baueFelder(); bereite(RUNDEN[0]); rundenKarte(); }
  function bereite(r, wer) {
    const sitze = wer || plaetze(); bots = {}; effekte = []; warnung = 0;
    for (const i of sitze) if (!istMensch(i)) bots[i] = { stufe };
    w = null; const H = miss() || 500; w = neueWeide(r, H, sitze); boden = Zeichnen.boden(w, massstab);
    hilfe((i) => (sitze.includes(i) ? '<div>Ziehen: laufen<br>Antippen: bellen</div>' : '<div>Diesmal schaust du zu</div>'));
  }
  function los() { karte.hidden = true; karte.textContent = ''; Ton.wecke(); loslassen(); zustand = 'zaehlen'; zaehler = 3; sage('3'); Ton.spiel('zaehl'); }
  function sage(s, kurz) { ansage.textContent = s; ansage.classList.toggle('kurz', !!kurz); ansage.classList.remove('hopp'); void ansage.offsetWidth; if (s) ansage.classList.add('hopp'); }

  function rundeVorbei() {
    zustand = 'ende'; loslassen(); Ton.spiel('schluss'); sage('Schluss!', true); setTimeout(auswertung, 1300);
  }
  function auswertung() {
    if (zustand !== 'ende') return;
    sage('');
    if (w.runde.stechen) return siegerKarte(w.sieger);
    const p = stand(w); p.forEach((v, i) => { summe[i] += v; }); runde++;
    const sitze = plaetze(), platz = (i) => 1 + sitze.filter((k) => summe[k] > summe[i]).length;
    hilfe((i) => `<div class="bilanz">${schafe(p[i])}<small>Zusammen ${summe[i]}, Platz ${platz(i)}</small></div>`);
    if (runde < RUNDEN.length) return zwischenKarte(p);
    const beste = sitze.filter((i) => summe[i] === Math.max(...sitze.map((k) => summe[k])));
    if (beste.length === 1) return siegerKarte(beste[0], p);
    zustand = 'karte'; const wer = beste.map((i) => NAMEN[i]);
    zeige(`<h1>Gleichstand!</h1><p>${wer.slice(0, -1).join(', ')} und ${wer[wer.length - 1]} haben je ${summe[beste[0]]}. Wer das goldene Schaf heimbringt, gewinnt.</p>${tabelle(p)}<button class="gross" data-tu="los">Zum Stechen</button>`,
      { los() { bereite(STECHEN, beste); los(); } });
  }
  const schafe = (n) => (n === 1 ? '1 Punkt' : n + ' Punkte');

  // ---------- Karten ----------
  function zeige(html, tu) {
    karte.innerHTML = `<div class="blatt" role="dialog">${html}</div>`; karte.hidden = false; karte.scrollTop = 0;
    karte.onclick = (e) => { const b = e.target.closest('[data-tu]'); if (b) { Ton.wecke(); tu[b.dataset.tu](b.dataset.w, b); } };
  }
  const heimweg = '<button class="still" data-tu="heim">Zur Spielauswahl</button>';
  function tabelle(p) {
    return '<table>' + plaetze().sort((a, b) => summe[b] - summe[a]).map((i) => `<tr><td><i style="--c:${Bande.colors[i]}"></i></td><td>${NAMEN[i]}${istMensch(i) ? '' : ' (Bot)'}</td><td class="p">${p ? '+' + p[i] : ''}</td><td class="z">${summe[i]}</td></tr>`).join('') + '</table>';
  }
  const wahl = (tu, werte, jetzt) => `<div class="wahl">${werte.map(([v, n]) => `<button data-tu="${tu}" data-w="${v}" aria-pressed="${v === jetzt}">${n}</button>`).join('')}</div>`;
  const einstellungen = () => (menschen > 1 && menschen < 4 ? `<div class="titel">Freie Ecken</div>${wahl('bots', [['ja', 'Bots'], ['nein', 'Leer']], mitBots ? 'ja' : 'nein')}` : '')
    + (menschen < 4 && (menschen < 2 || mitBots) ? `<div class="titel">Bots sind</div>${wahl('stufe', [['lahm', 'lahm'], ['flink', 'flink'], ['gerissen', 'gerissen']], stufe)}` : '');

  function leuteKarte() {
    zustand = 'karte'; if (!w) { menschen = 1; bereite(RUNDEN[0]); menschen = 0; }
    zeige(`<canvas data-szene></canvas><h1>Schafe klauen</h1><p>Wie viele spielen mit?</p><div class="wahl leute">${[1, 2, 3, 4].map((n) => `<button class="${n === 3 ? 'gelb' : ''}" style="--c:${Bande.colors[n - 1]}" data-tu="n" data-w="${n}">${n}</button>`).join('')}</div>${heimweg}`,
      { n(v) { menschen = +v; neuesSpiel(); }, heim: Bande.home });
    szene('klau');
  }
  function rundenKarte() {
    zustand = 'karte';
    zeige(`<canvas data-szene></canvas><h1>Schafe klauen</h1><p>${RUNDENTEXT.wiese}</p>${einstellungen()}<button class="gross" data-tu="los">Los</button><div class="zwei"><button class="still" data-tu="leute">Spielerzahl</button>${heimweg}</div>`, {
      los, leute: leuteKarte, heim: Bande.home,
      bots(v) { mitBots = v === 'ja'; merke('bots', mitBots); bereite(RUNDEN[0]); rundenKarte(); },
      stufe(v) { stufe = v; merke('stufe', v); bereite(RUNDEN[0]); rundenKarte(); },
    });
    szene('klau');
  }
  function zwischenKarte(p) {
    zustand = 'karte'; const r = RUNDEN[runde];
    zeige(`<h1>Runde ${runde} vorbei</h1>${tabelle(p)}<canvas data-szene></canvas><p>${RUNDENTEXT[r.id]}</p><button class="gross" data-tu="los">Runde ${runde + 1} von ${RUNDEN.length}</button>`,
      { los() { bereite(r); los(); } });
    szene(r.id);
  }
  function siegerKarte(i, p) {
    zustand = 'karte'; if (istMensch(i)) Bande.win(i); Ton.spiel('sieg');
    hilfe((k) => `<div class="bilanz">${k === i ? 'Gewonnen!' : 'Verloren!'}<small>${schafe(summe[k])}</small></div>`);
    zeige(`<canvas data-szene></canvas><h1>${NAMEN[i]} gewinnt!</h1>${tabelle(p)}<button class="gross" data-tu="noch">Nochmal</button><div class="zwei"><button class="still" data-tu="leute">Spielerzahl</button>${heimweg}</div>`,
      { noch: neuesSpiel, leute: leuteKarte, heim: Bande.home });
    szene('sieg', i);
  }
  function pause() {
    if (zustand !== 'spiel' && zustand !== 'zaehlen') return;
    vorher = zustand; zustand = 'pause'; loslassen();
    zeige(`<h1>Pause</h1><button class="gross" data-tu="weiter">Weiterspielen</button><div class="titel">Ton</div>${wahl('ton', [['an', 'An'], ['aus', 'Aus']], tonAn ? 'an' : 'aus')}<button class="still" data-tu="neu">Neu anfangen</button>${heimweg}`, {
      weiter() { karte.hidden = true; karte.textContent = ''; zustand = vorher; }, neu() { sage(''); neuesSpiel(); }, heim: Bande.home,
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
    q.fillStyle = { klau: '#cfe58a', heide: '#e6b9d6', nacht: '#4d4a8f', sieg: Bande.colors[i] }[art]; q.fillRect(0, 0, b, h);
    q.translate(b / 2, h / 2); q.scale(1.9, 1.9);
    const s = (x, y, a, m) => Zeichnen.schaf(q, { x, y, a, r: 9, schreck: 0, lauf: x, ...m }, 0), d = (x, y, a, n) => Zeichnen.hund(q, { i: n, x, y, a, vx: 0, vy: 0, bell: 0, benommen: 0, lauf: 8 }, .1);
    if (art === 'klau') { d(-58, 4, 0, 0); s(-16, -10, .1, { schreck: 1 }); s(-8, 13, -.2, { schreck: 1 }); s(17, 2, 0, { schreck: 1 }); d(60, -2, Math.PI, 1); }
    if (art === 'heide') { s(-52, 8, -.3); s(0, 0, .3, { gold: 1, r: 10 }); s(50, -6, 2.8); }
    if (art === 'nacht') { Zeichnen.wolf(q, { x: -44, y: 0, a: 0, lauf: 8 }, 0); s(14, -12, 0, { schreck: 1 }); s(27, 12, .2, { schreck: 1 }); s(52, -4, 0, { schreck: 1 }); }
    if (art === 'sieg') { s(-60, 10, .4); s(-34, -10, .2); d(0, 2, .5, i); s(38, -9, 2.7); s(62, 11, 3.6); }
  }

  // ---------- Schleife ----------
  function ereignisse() {
    for (const e of w.ereignisse) {
      const plus = (text, farbe, m) => effekte.push({ art: 'text', x: e.x, y: e.y, t: 0, dauer: 1, text, farbe, ...m });
      if (e.art === 'wuff') { Ton.spiel('wuff', e.i); effekte.push({ art: 'wuff', x: e.x, y: e.y, t: 0, dauer: .45 }); plus('Wuff!', '#fff', { dauer: .6, g: 21 }); }
      else if (e.art === 'drin') { Ton.spiel(e.gold ? 'gold' : 'drin'); if (!w.runde.stechen) plus('+' + e.wert, '#fff', { rand: Zeichnen.DUNKEL[e.i], g: e.gold ? 30 : 20 }); }
      else if (e.art === 'raus') Ton.spiel('raus');
      else if (e.art === 'buexe') plus('Tschüss!', '#fff', { dauer: 1.3, g: 17 });
      else if (e.art === 'wolf') { Ton.spiel('wolf'); warnung = 2; if (navigator.vibrate) navigator.vibrate(120); }
      else if (e.art === 'wolfweg') { Ton.spiel('wolfweg'); plus('Jaul!', '#fff', { g: 22 }); }
      else if (e.art === 'umgehauen') Ton.spiel('umgehauen');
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
      if (t && f.finger === null) { h.sx = (tasten[t[1]] || 0) - (tasten[t[0]] || 0); h.sy = (tasten[t[3]] || 0) - (tasten[t[2]] || 0); }
    }
    schritt(w, dt);
    const s = Math.ceil(w.rest); if (s !== sekunde) { sekunde = s; if (s <= 5 && s > 0) Ton.spiel('tick'); }
    ereignisse();
  }
  let zuletzt = 0, rest = 0;
  function male() {
    c.setTransform(massstab, 0, 0, massstab, 0, 0);
    Zeichnen.bild(c, w, { boden, effekte, t: uhr, stand: stand(w), oben: menschen > 1, warnung });
  }
  function schleife(jetzt) {
    const dt = Math.min(.1, (jetzt - zuletzt) / 1000 || 0); zuletzt = jetzt;
    if (zustand !== 'pause') {
      uhr += dt; warnung -= dt; rest += dt;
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
