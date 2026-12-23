/* Zitterpartie: Startseite, Ablauf, Finger und Anzeigen. Regeln in regeln.js, Scheiben in scheiben.js, Bild in zeichnen.js. */
(() => {
  'use strict';
  const R = Regeln, S = Scheiben.S, Bild = Zeichnen, NAME = Bande.names, $ = (q) => document.querySelector(q), app = $('#app'), blatt = $('#blatt');
  const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem('darts.' + k)) ?? sonst; } catch (e) { return sonst; } };
  const merke = (k, v) => { try { localStorage.setItem('darts.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } };
  const ART = { mensch: 'Mensch', locker: 'Bot, locker', zaeh: 'Bot, zäh', leer: 'frei' }, ARTEN = Object.keys(ART);
  const WAHL = { 5: ['Kleine Tour', '5 Scheiben'], 10: ['Große Tour', '10 Scheiben'], 301: ['301', 'klassisch'] };
  let wahl = lies('wahl', '5'), sitze = sitzeFuer(Bande.players || 1), beginnt = 0;
  let s = null, partie = [], mode = 'start', t = 0, halt = false, ruck = 0; // Partie, Sitz je Spieler, Ablaufzustand, Spielzeit
  let zug = null, warte = 0, danach = null, demo = null;

  function sitzeFuer(menschen) { const alt = lies('sitze', null); if (Array.isArray(alt) && alt.filter((a) => a === 'mensch').length === menschen) return alt; return [0, 1, 2, 3].map((i) => (i < menschen ? 'mensch' : i === 1 ? 'locker' : 'leer')); }
  const I = (d, voll = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round">${voll}<path d="${d}"/></svg>`;
  const tonBild = () => I(Ton.stumm ? 'm16 9.500 5 5m0-5-5 5' : 'M16 9a4.500 4.500 0 0 1 0 6M18.500 6a9 9 0 0 1 0 12', '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>');
  const FLASCHE = '<svg viewBox="0 0 34 60"><path d="M12 2h10v14c0 5 9 8 9 18v18c0 4-2 6-6 6H9c-4 0-6-2-6-6V34c0-10 9-13 9-18z" fill="#8fd8f5"/><path d="M3 36h28v16c0 4-2 6-6 6H9c-4 0-6-2-6-6z" fill="#2f9be0"/><rect x="10" y="0" width="14" height="8" rx="2.500" fill="#f23d3d"/><circle cx="17" cy="43" r="8" fill="#fff"/><circle cx="17" cy="43" r="4.500" fill="#f23d3d"/><path d="M8 34v14" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/></svg>';
  const tonWechseln = () => { Ton.an(); Ton.wechseln(); document.querySelectorAll('.ton').forEach((k) => { k.innerHTML = tonBild(); }); };
  const klick = (q, fn, wo = app) => { const k = wo.querySelector(q); if (k) k.onclick = () => { Ton.an(); fn(k); }; };
  const bot = (p) => sitze[partie[p]] !== 'mensch';

  // ---- Startseite
  function start() {
    mode = 'start'; s = null; zug = null; halt = false; blatt.hidden = true; Bild.leer(); const alt = lies('partie', null);
    app.innerHTML = `<main class="start">
      <header><button class="rund" id="heim" aria-label="Zur Spielauswahl">${I('M14.500 5 7.500 12l7 7')}</button><span></span><button class="rund ton" aria-label="Ton an oder aus">${tonBild()}</button></header>
      <h1 aria-label="Zitterpartie">${[...'Zitterpartie'].map((b) => `<span aria-hidden="true">${b}</span>`).join('')}</h1><div class="platz"></div>
      <div class="sitze">${sitze.map((a, i) => `<button data-sitz="${i}" class="${a}" aria-label="${NAME[i]}: ${ART[a]}"><i>${finger(i)}</i><span>${ART[a]}</span></button>`).join('')}</div>
      <div class="wahl">${['5', '10', '301'].map((w) => `<button data-wahl="${w}" aria-pressed="${w === wahl}">${WAHL[w][0]}<small>${WAHL[w][1]}</small></button>`).join('')}</div>
      <button class="gross" id="los"></button><div class="neben">${alt ? '<button id="weiter">Letzte Partie weiterspielen</button>' : ''}<button id="regeln">So geht’s</button></div></main>`;
    klick('#heim', () => Bande.home()); klick('.ton', tonWechseln); klick('#regeln', () => regeln(() => { blatt.hidden = true; }));
    klick('#weiter', () => { ({ sitze, wahl, beginnt, partie } = alt); t = alt.t; spielen(alt.s); });
    app.querySelectorAll('[data-sitz]').forEach((k) => { k.onclick = () => { const i = +k.dataset.sitz; sitze[i] = ARTEN[(ARTEN.indexOf(sitze[i]) + 1) % 4]; k.className = sitze[i]; k.lastChild.textContent = ART[sitze[i]]; k.setAttribute('aria-label', `${NAME[i]}: ${ART[sitze[i]]}`); pruefen(); }; });
    app.querySelectorAll('[data-wahl]').forEach((k) => { k.onclick = () => { wahl = k.dataset.wahl; merke('wahl', wahl); app.querySelectorAll('[data-wahl]').forEach((b) => b.setAttribute('aria-pressed', b === k)); }; });
    klick('#los', () => { merke('sitze', sitze); partie = plaetze(); beginnt = Math.floor(Math.random() * partie.length); neuePartie(); });
    pruefen(); demo = null; Bild.messen($('.platz'));
  }
  const plaetze = () => [0, 1, 2, 3].filter((i) => sitze[i] !== 'leer');
  function pruefen() { const l = $('#los'), n = plaetze().length; l.disabled = n < 2; l.textContent = n < 2 ? 'Noch jemand muss mit' : 'Los'; }

  // ---- Partie
  function neuePartie() { t = 0; spielen(R.neu({ art: wahl === '301' ? '301' : 'tour', n: partie.length, zahl: +wahl, beginnt })); }
  function spielen(zustand) {
    s = zustand; blatt.hidden = true; halt = false; Bild.leer();
    app.innerHTML = `<main class="spiel n${s.n}"><header><button class="rund" id="menue" aria-label="Pause">${I('M8.500 5v14M15.500 5v14')}</button><div class="leute">${partie.map((q) => `<div class="kopf">${finger(q)}<b></b></div>`).join('')}</div></header>
      <p id="ansage" aria-live="polite"></p><div class="platz"></div>
      <footer><div class="karte"><h2><span></span><small></small></h2><p></p><div class="koecher"></div></div><button id="wasser">${FLASCHE}<span></span></button></footer></main>`;
    klick('#menue', pauseZeigen); klick('#wasser', () => { if (mode !== 'bereit' || bot(s.dran)) return; zug.wasser = !zug.wasser; if (zug.wasser) Ton.spiel('wasser'); anzeigen(); if (zug.wasser) ansage('Prost! Ruhige Hand.'); });
    Bild.messen($('.platz')); bereit();
  }
  function anzeigen() {
    app.querySelectorAll('.kopf').forEach((k, p) => { k.classList.toggle('dran', p === s.dran); k.querySelector('b').textContent = s.stechen ? R.aufScheibe(s, p) : R.stand(s, p); k.style.opacity = s.stechen && !s.stechen.includes(p) ? 0.4 : 1; });
    const [name, nr] = app.querySelectorAll('.karte h2 > *'), rest = R.pfeileUebrig(s, s.dran);
    name.textContent = s.stechen ? 'Stechen' : s.art === '301' ? 'Noch ' + s.punkte[s.dran] : S[s.scheibe].name; nr.textContent = s.stechen ? '' : s.art === '301' ? `Runde ${s.runde}` : `${s.nr + 1} von ${s.scheiben.length}`;
    $('.karte p').textContent = hinweis();
    $('.koecher').style.setProperty('--f', Bild.FARBE[partie[s.dran]]); $('.koecher').innerHTML = Array.from({ length: s.stechen ? 1 : R.PFEILE }, (_, i) => `<i${i < rest ? '' : ' class="leer"'}></i>`).join('');
    const w = $('#wasser'), n = s.wasser[s.dran]; w.disabled = !n || bot(s.dran); w.setAttribute('aria-pressed', !!zug.wasser); w.lastChild.textContent = zug.wasser ? 'Getrunken' : `Zielwasser ${n}×`;
  }
  function hinweis() {
    if (s.stechen) return 'Gleichstand! Jeder ein Pfeil, der höchste gewinnt.';
    if (s.art === '301') { const l = R.letzterPfeil(s.punkte[s.dran]); return l ? `Fertig mit ${{ voll: 'der Mitte', bull: 'dem Bull', einfach: 'der ' + l.f, doppel: 'Doppel ' + l.f, dreifach: 'Dreifach ' + l.f }[l.ring]}.` : 'Runter auf genau null. Wer drüber wirft, fängt den Zug von vorn an.'; }
    return (R.doppelt(s) ? 'Alles doppelt! ' : '') + S[s.scheibe].text;
  }
  const ansage = (text, laut) => { const a = $('#ansage'); if (!a) return; a.textContent = text; a.style.fontSize = text.length > 20 ? '20px' : ''; a.classList.remove('laut'); if (laut) { void a.offsetWidth; a.classList.add('laut'); } };
  const speichern = () => merke('partie', { s, t, sitze, wahl, beginnt, partie });

  function bereit() {
    mode = 'bereit'; zug = { f: Math.random() * 6.28, wasser: false }; const p = s.dran, name = NAME[partie[p]], nerv = R.nerven(s, p) > 1; speichern(); anzeigen(); Ton.spiel('dran');
    const erster = !lies('kann', false) && !bot(p);
    ansage(bot(p) ? `${name} zielt` : erster ? 'Finger drauf und halten' : nerv ? `${name} wird nervös` : `${name} ist dran`);
    if (bot(p)) { warte = 0.7; danach = () => { zug.plan = Bot.plan(s, t, sitze[partie[p]]); zug.wasser = zug.plan.wasser; zug.x = 0; zug.y = 60; if (zug.wasser) Ton.spiel('wasser'); zielen(); }; }
  }
  function zielen() { mode = 'zielen'; zug.h = 0; zug.k = R.nerven(s, s.dran) * (zug.wasser ? Hand.WASSER : 1); if (zug.wasser) s.wasser[s.dran]--; zug.schlag = 0; anzeigen(); $('.spiel').classList.add('zielt'); if (!lies('kann', false) && !bot(s.dran)) ansage('Bei Grün loslassen'); }
  function abwurf(rutscht) {
    if (rutscht) { zug.wx *= 1.8; zug.wy = Math.abs(zug.wy) * 1.5 + 14; ansage('Abgerutscht!', true); }
    mode = 'flug'; zug.zx = zug.x + zug.wx; zug.zy = zug.y + zug.wy; zug.k2 = 0; Ton.spiel('wurf'); if (!bot(s.dran)) merke('kann', true);
  }
  function einschlag() {
    const id = s.scheibe, l = S[id].lage(t, s.z), alt = new Map(s.pfeile.map((q) => [q, Scheiben.hinaus(l, q.x, q.y)])), e = R.werfen(s, zug.zx, zug.zy, t), F = Bild.FARBE;
    const o = e.wand && !S[id].zieh ? { x: zug.zx, y: zug.zy } : Scheiben.hinaus(l, e.x, e.y), faktor = R.doppelt(s) ? 2 : 1, gut = e.pkt >= 40;
    mode = 'nach'; ruck = gut ? 1 : 0.5; $('.spiel').classList.remove('zielt');
    for (const q of e.raus) { const v = alt.get(q); Bild.effekt({ art: 'fall', p: partie[q.p], x: v.x, y: v.y, vx: (v.x - o.x) * 5 + 20, vy: -90, dreh: 7, dauer: 1.3 }); }
    Bild.effekt({ art: 'ring', x: o.x, y: o.y, r: gut ? 46 : 24, dauer: 0.35 });
    if (e.weg === 'ballon') Bild.splitter(o.x, o.y, ['#ff5fa8', '#ffc400', '#fff', '#2b6cff'], 18, 120); if (gut) Bild.splitter(o.x, o.y, [F[partie[e.p]], '#ffc400', '#fff'], 16);
    Bild.effekt({ art: 'zahl', x: Math.max(-88, Math.min(88, o.x)), y: Math.max(-88, o.y - 22), text: e.ueber ? 'Zu viel!' : e.pkt > 0 ? '+' + e.pkt * faktor : e.pkt < 0 ? '−' + -e.pkt * faktor : '0', gr: gut ? 44 : 32, f: e.pkt < 0 || e.ueber ? '#c92636' : undefined, dauer: 1.25 });
    Ton.spiel(e.wand ? 'wand' : e.weg || (e.was === 'Kuckuck!' ? 'kuckuck' : e.pkt < 0 ? 'autsch' : 'treffer')); if (e.raus.length) Ton.spiel('raus'); else if (gut && !e.weg) Ton.spiel('gut');
    if (navigator.vibrate && !bot(e.p)) navigator.vibrate(gut ? [30, 40, 60] : 20);
    ansage(s.sieger !== null ? 'Aus! Genau null.' : e.ueber ? 'Überworfen!' : e.raus.length ? `${[...new Set(e.raus.map((q) => NAME[partie[q.p]]))].join(' und ')} rausgehauen!` : e.was, true);
    anzeigen(); warte = e.raus.length ? 1.7 : 1.25; danach = () => { if (s.sieger !== null) ende(); else if (s.fertig) abrechnen(); else { R.weiter(s); if (s.sieger !== null) ende(); else bereit(); } };
  }

  // ---- Finger: die Hand schwebt über dem Finger, damit man das Ziel sieht
  const el = $('#bild'); let griff = null;
  el.addEventListener('pointerdown', (e) => {
    Ton.an(); if (mode !== 'bereit' || halt || bot(s.dran) || griff) return; try { el.setPointerCapture(e.pointerId); } catch (_) { /* egal */ }
    const q = Bild.einheit(e.clientX, e.clientY - 92); griff = { id: e.pointerId, px: e.clientX, py: e.clientY, x: grenze(q.x, 112), y: grenze(q.y, 100) }; zug.zielx = zug.x = griff.x; zug.ziely = zug.y = griff.y; zielen();
  });
  const grenze = (v, m) => Math.max(-m, Math.min(m, v));
  el.addEventListener('pointermove', (e) => { if (!griff || e.pointerId !== griff.id || mode !== 'zielen') return; const k = 1.2 / Bild.M.u; zug.zielx = grenze(griff.x + (e.clientX - griff.px) * k, 125); zug.ziely = grenze(griff.y + (e.clientY - griff.py) * k, 125); });
  el.addEventListener('pointerup', (e) => { if (!griff || e.pointerId !== griff.id) return; griff = null; if (mode !== 'zielen' || halt) return; if (zug.h < 0.25) abbrechen('Länger halten'); else abwurf(); });
  el.addEventListener('pointercancel', (e) => { if (griff && e.pointerId === griff.id) { griff = null; abbrechen('Nochmal zielen'); } });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  /** Zu kurz getippt oder vom System unterbrochen: kein Wurf, Zielwasser kommt zurück. */
  function abbrechen(text) { if (mode !== 'zielen') return; if (zug.wasser) s.wasser[s.dran]++; mode = 'bereit'; $('.spiel').classList.remove('zielt'); anzeigen(); ansage(text); }

  // ---- Bildtakt
  let letzte = 0;
  function takt(jetzt) {
    const dt = Math.min(0.05, (jetzt - letzte) / 1000 || 0); letzte = jetzt; if (!halt) schritt(dt); requestAnimationFrame(takt);
  }
  function schritt(dt) {
    t += dt; ruck = Math.max(0, ruck - dt * 4); if (mode === 'start') return vorfuehren(dt);
    if (warte > 0 && (warte -= dt) <= 0) { const f = danach; danach = null; if (f) f(); if (!s) return; }
    let hand = null, flug = null; const p = s.dran;
    if (mode === 'zielen') {
      zug.h += dt; const k = 1 - Math.exp(-dt * (zug.plan ? 4.5 : 16)); if (zug.plan) { const q = Bot.finger(s, zug.plan, t); zug.zielx = q.x; zug.ziely = q.y; }
      if (zug.plan && zug.h > 0.9) { zug.x += (zug.zielx - zug.x) * Math.min(1, dt * 14); zug.y += (zug.ziely - zug.y) * Math.min(1, dt * 14); } else { zug.x += (zug.zielx - zug.x) * k; zug.y += (zug.ziely - zug.y) * k; }
      const w = Hand.wackeln(zug.h, zug.f, zug.k); zug.wx = w.x; zug.wy = w.y; zug.w = w.w; const n = Math.floor(zug.h / Hand.PULS); if (n >= zug.schlag) { zug.schlag = n + 1; Ton.spiel('puls'); }
      if (zug.plan ? Bot.loslassen(zug.plan, zug.h, w) : false) abwurf(); else if (zug.h > Hand.RUTSCH) { griff = null; abwurf(true); }
    }
    if (mode === 'zielen') hand = { p, x: zug.x + zug.wx, y: zug.y + zug.wy, w: zug.w, kreuz: true, zustand: zug.h < 1 ? 'wild' : zug.h < Hand.MUEDE ? 'ruhig' : 'muede', schweiss: Math.max(zug.h - Hand.MUEDE, zug.k > 1 ? 0.8 : 0) };
    else if (mode === 'flug') { zug.k2 += dt / Hand.FLUG; if (zug.k2 >= 1) einschlag(); else flug = { p, x: zug.zx, y: zug.zy, k: zug.k2 }; }
    if ((mode === 'flug' || mode === 'nach') && zug.k2 < 3) { if (mode === 'nach') zug.k2 += dt / Hand.FLUG; hand = { p, x: zug.zx, y: zug.zy, ohne: true, runter: (zug.k2 / 2.4) ** 2 }; }
    const l301 = s.art === '301' && (mode === 'bereit' || mode === 'zielen') ? R.letzterPfeil(s.punkte[p]) : null;
    Bild.bild({ id: s.scheibe, z: s.z, t, dt, farbe: partie[p], pfeile: s.pfeile, wand: s.wand, sitze: partie, hand, flug, ruck, tipp: l301, hell: mode === 'nach', blick: mode === 'zielen' ? { x: zug.x + zug.wx, y: zug.y + zug.wy } : mode === 'flug' ? { x: zug.zx, y: zug.zy } : null });
  }
  /** Auf der Startseite wechseln die Scheiben durch, die Hand zittert davor. */
  function vorfuehren(dt) {
    if (!demo || (demo.t += dt) > 4.6) { const i = demo ? demo.i + 1 : 0, id = ['maul', 'pizza', 'kaese', 'karussell', 'kuckuck', 'ballons', 'klassik', 'wolle'][i % 8]; demo = { i, id, t: 0, z: S[id].neu(Math.random), f: i * 1.7, pfeile: [], p: i % 4 }; Bild.leer(); }
    const w = Hand.wackeln(Math.min(demo.t + 0.2, 2.4), demo.f, 1), x = 18 + w.x, y = 26 + w.y, auf = Math.max(0, 1 - demo.t / 0.35); let hand = { p: demo.p, x, y, runter: auf * auf }, flug = null;
    if (demo.t > 2.4) { const k = (demo.t - 2.4) / Hand.FLUG; demo.x ??= x; demo.y ??= y; hand = { p: demo.p, x: demo.x, y: demo.y, ohne: true, runter: (k / 2.4) ** 2 }; if (k < 1) flug = { p: demo.p, x: demo.x, y: demo.y, k }; else if (!demo.fertig) { demo.fertig = true; ruck = 0.6; const l = S[demo.id].lage(t, demo.z), q = Scheiben.hinein(l, demo.x, demo.y), h = S[demo.id].treffer(demo.z, q.x, q.y, t); if (!h.weg && !h.wand) demo.pfeile.push({ p: demo.p, x: q.x, y: q.y }); if (S[demo.id].nach) S[demo.id].nach(demo.z, h); Bild.effekt({ art: 'zahl', x: demo.x, y: demo.y - 24, text: h.pkt < 0 ? '−15' : '' + h.pkt, gr: 40, dauer: 1.4 }); } if (k > 3) hand = null; }
    Bild.bild({ id: demo.id, z: demo.z, t, dt, farbe: 0, pfeile: demo.pfeile, wand: [], sitze: [0, 1, 2, 3], sockel: true, hand, flug, ruck, blick: { x: demo.x ?? x, y: demo.y ?? y } });
  }

  // ---- Blätter
  function zeigen(html) { blatt.innerHTML = `<section>${html}</section>`; blatt.hidden = false; }
  const liste = (werte, plus) => `<ol>${partie.map((q, p) => ({ q, p })).sort((a, b) => (b.p === s.sieger) - (a.p === s.sieger) || (s.art === '301' ? werte[a.p] - werte[b.p] : werte[b.p] - werte[a.p])).map(({ q, p }) => `<li>${finger(q)}<b>${NAME[q]}</b><span>${plus ? (plus[p] < 0 ? '−' + -plus[p] : '+' + plus[p]) : ''}</span><em>${werte[p]}</em></li>`).join('')}</ol>`;
  function abrechnen() {
    const name = s.stechen ? 'Stechen' : S[s.scheibe].name, plus = partie.map((_, p) => R.aufScheibe(s, p)); R.abrechnen(s); if (s.sieger !== null) return ende(); mode = 'karte'; t = 0; speichern();
    zeigen(`<h2>${name}</h2>${liste(s.punkte, plus)}<button class="gross" id="fort">${s.stechen ? 'Gleichstand: Stechen' : R.doppelt(s) ? 'Letzte Scheibe, alles doppelt' : 'Nächste Scheibe'}</button>`);
    if (blatt.querySelector('#fort').textContent.length > 18) blatt.querySelector('#fort').style.fontSize = '20px';
    klick('#fort', () => { blatt.hidden = true; Bild.leer(); t = 0; bereit(); }, blatt); anzeigen();
  }
  function pauseZeigen() {
    halt = true; griff = null; abbrechen('Nochmal zielen');
    zeigen(`<h2>Pause</h2><button class="gross" id="fort">Weiter</button><button class="zeile" id="hilfe">So geht’s</button><button class="zeile" id="neu">Neu anfangen</button><button class="zeile" id="aendern">Leute und Spiel ändern</button><button class="zeile" id="raus">Zur Spielauswahl</button><button class="rund ton" aria-label="Ton an oder aus">${tonBild()}</button>`);
    klick('#fort', () => { blatt.hidden = true; halt = false; if (mode === 'bereit' && zug.plan) bereit(); }, blatt); klick('#hilfe', () => regeln(pauseZeigen), blatt); klick('#neu', neuePartie, blatt); klick('#aendern', start, blatt); klick('#raus', () => Bande.home(), blatt); klick('.ton', tonWechseln, blatt);
  }
  function regeln(zurueck) {
    zeigen(`<h2>So geht’s</h2><ul><li><b>Zielen:</b> Finger auflegen, halten und schieben. Die Hand wird ruhig, der Ring grün. Dann loslassen. Wer zu lange wartet, zittert wieder und rutscht irgendwann ab.</li>
      <li><b>Tour:</b> Reihum wirft jeder einen Pfeil, drei je Scheibe. Die letzte Scheibe zählt doppelt.</li><li><b>Raushauen:</b> Triffst du knapp neben einen fremden Pfeil, fällt er herunter und seine Punkte sind weg.</li>
      <li><b>301:</b> Je drei Pfeile, von 301 auf genau null. Wer drüber wirft, steht wieder wie vor dem Zug.</li><li><b>Zielwasser:</b> Vor dem Wurf trinken, dann ist die Hand einmal ganz ruhig.</li><li><b>Nerven:</b> Wer deutlich führt oder kurz vor null steht, zittert mehr.</li></ul><button class="gross" id="gut">Alles klar</button>`);
    klick('#gut', zurueck, blatt);
  }
  function ende() {
    mode = 'ende'; merke('partie', null); Ton.spiel('sieg'); const q = partie[s.sieger]; if (!bot(s.sieger)) Bande.win(q);
    zeigen(`<div class="sieger">${finger(q)}</div><h2>${NAME[q]} gewinnt</h2>${liste(s.punkte)}<button class="gross" id="nochmal">Nochmal</button><button class="zeile" id="aendern">Leute und Spiel ändern</button><button class="zeile" id="raus">Zur Spielauswahl</button>`);
    klick('#nochmal', () => { beginnt = (beginnt + 1) % partie.length; neuePartie(); }, blatt); klick('#aendern', start, blatt); klick('#raus', () => Bande.home(), blatt);
  }
  let vorher = false;
  Bande.onPause((an) => { if (an) { vorher = halt; halt = true; griff = null; if (s) abbrechen('Nochmal zielen'); } else { halt = vorher; if (!halt && s && mode === 'bereit' && zug.plan) bereit(); } });
  addEventListener('visibilitychange', () => { if (document.hidden && s && blatt.hidden) pauseZeigen(); });
  addEventListener('resize', () => Bild.messen($('.platz')));
  window.Zitterpartie = { get s() { return s; }, get t() { return t; }, get mode() { return mode; }, get zug() { return zug; }, get partie() { return partie; }, schritt, bot: (p) => bot(p), set halt(v) { halt = v; }, zeig(id) { s.scheibe = id; s.z = S[id].neu(Math.random); s.pfeile = []; s.wand = []; bereit(); } };
  start(); document.fonts.load('20px Shrikhand').then(() => requestAnimationFrame(takt));
})();
