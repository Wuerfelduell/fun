/* Zitterpartie: Startseite, Ablauf, Finger und Anzeigen. Regeln in regeln.js, Scheiben in scheiben.js, Bild in zeichnen.js. */
(() => {
  'use strict';
  const R = Regeln, S = Scheiben.S, Bild = Zeichnen, NAME = Bande.names, $ = (q) => document.querySelector(q), app = $('#app'), blatt = $('#blatt');
  const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem('darts.' + k)) ?? sonst; } catch (e) { return sonst; } };
  const merke = (k, v) => { try { localStorage.setItem('darts.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } };
  const ART = { mensch: 'Mensch', kind: 'Kind', locker: 'Bot, locker', zaeh: 'Bot, zäh', leer: 'frei' }, ARTEN = Object.keys(ART);
  const WAHL = { 5: ['Kleine Tour', '5 Scheiben'], 10: ['Große Tour', '10 Scheiben'], 301: ['301', 'klassisch'], leben: ['Überbieten', 'mehr als davor'] };
  const JOKER = { wasser: 'Zielwasser', dick: 'Brocken', gold: 'Goldpfeil' }, JOKERTEXT = { wasser: 'Prost! Ruhige Hand.', dick: 'Der haut mehr raus', gold: 'Zählt doppelt' };
  const mensch = (a) => a === 'mensch' || a === 'kind';
  const PLATZ = NAME.map((_, i) => i);
  let wahl = lies('wahl', '5'), sitze = sitzeFuer(Bande.players || 1), beginnt = 0;
  let s = null, partie = [], mode = 'start', t = 0, halt = false, ruck = 0; // Partie, Sitz je Spieler, Ablaufzustand, Spielzeit
  let zug = null, warte = 0, danach = null, demo = null;

  function sitzeFuer(menschen) { const alt = lies('sitze', null); if (Array.isArray(alt) && alt.filter(mensch).length === menschen) return PLATZ.map((i) => alt[i] || 'leer'); return PLATZ.map((i) => (i < menschen ? 'mensch' : i === 1 ? 'locker' : 'leer')); }
  const I = (d, voll = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round">${voll}<path d="${d}"/></svg>`;
  const tonBild = () => I(Ton.stumm ? 'm16 9.500 5 5m0-5-5 5' : 'M16 9a4.500 4.500 0 0 1 0 6M18.500 6a9 9 0 0 1 0 12', '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>');
  const FLASCHE = '<svg viewBox="0 0 34 60"><path d="M12 2h10v14c0 5 9 8 9 18v18c0 4-2 6-6 6H9c-4 0-6-2-6-6V34c0-10 9-13 9-18z" fill="#8fd8f5"/><path d="M3 36h28v16c0 4-2 6-6 6H9c-4 0-6-2-6-6z" fill="#2f9be0"/><rect x="10" y="0" width="14" height="8" rx="2.500" fill="#f23d3d"/><circle cx="17" cy="43" r="8" fill="#fff"/><circle cx="17" cy="43" r="4.500" fill="#f23d3d"/><path d="M8 34v14" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/></svg>';
  const JBILD = { wasser: FLASCHE, dick: '<svg viewBox="0 0 34 60"><path d="M17 0v16" stroke="#8f95ad" stroke-width="4"/><path d="M8 14h18l4 8v14l-4 6H8l-4-6V22z" fill="#8f95ad"/><path d="M8 14h9v28H8l-4-6V22z" fill="#c9cfe0"/><path d="M17 38l15 10v12l-15-5-15 5V48z" fill="#f23d3d"/></svg>', gold: '<svg viewBox="0 0 34 60"><path d="M17 0v18" stroke="#8f95ad" stroke-width="3"/><path d="M12 16h10l3 6v14l-3 6H12l-3-6V22z" fill="#ffc400"/><path d="M17 16h5l3 6v14l-3 6h-5z" fill="#e29a00"/><path d="M17 38l14 9v13l-14-5-14 5V47z" fill="#ffd23e"/><path d="M17 38l14 9v13l-14-5z" fill="#eca81c"/></svg>' };
  const HERZ = (voll) => `<svg class="herz${voll ? '' : ' leer'}" viewBox="0 0 20 18"><path d="M10 17C2 11 0 8 0 5a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3-2 6-10 12z"/></svg>`;
  const tonWechseln = () => { Ton.an(); Ton.wechseln(); document.querySelectorAll('.ton').forEach((k) => { k.innerHTML = tonBild(); }); };
  const klick = (q, fn, wo = app) => { const k = wo.querySelector(q); if (k) k.onclick = () => { Ton.an(); fn(k); }; };
  const bot = (p) => !mensch(sitze[partie[p]]);

  // ---- Startseite
  function start() {
    mode = 'start'; s = null; zug = null; halt = false; blatt.hidden = true; Bild.leer(); const alt = lies('partie2', null);
    app.innerHTML = `<main class="start">
      <header><button class="rund" id="heim" aria-label="Zur Spielauswahl">${I('M14.500 5 7.500 12l7 7')}</button><span></span><button class="rund ton" aria-label="Ton an oder aus">${tonBild()}</button></header>
      <h1 aria-label="Zitterpartie">${[...'Zitterpartie'].map((b) => `<span aria-hidden="true">${b}</span>`).join('')}</h1><div class="platz"></div>
      <div class="sitze">${sitze.map((a, i) => `<button data-sitz="${i}" class="${a}" aria-label="${NAME[i]}: ${ART[a]}"><i>${finger(i)}</i><span>${ART[a].replace(', ', '<br>')}</span></button>`).join('')}</div>
      <div class="wahl">${['5', '10', '301', 'leben'].map((w) => `<button data-wahl="${w}" aria-pressed="${w === wahl}">${WAHL[w][0]}<small>${WAHL[w][1]}</small></button>`).join('')}</div>
      <button class="gross" id="los"></button><div class="neben">${alt ? '<button id="weiter">Weiterspielen</button>' : ''}<button id="alle">Alle Scheiben</button><button id="regeln">So geht’s</button></div></main>`;
    klick('#heim', () => Bande.home()); klick('.ton', tonWechseln); klick('#regeln', () => regeln(() => { blatt.hidden = true; }));
    klick('#alle', scheibenZeigen);
    klick('#weiter', () => { ({ wahl, beginnt, partie } = alt); sitze = PLATZ.map((i) => alt.sitze[i] || 'leer'); t = alt.t; spielen(alt.s); });
    app.querySelectorAll('[data-sitz]').forEach((k) => { k.onclick = () => { const i = +k.dataset.sitz; sitze[i] = ARTEN[(ARTEN.indexOf(sitze[i]) + 1) % ARTEN.length]; k.className = sitze[i]; k.lastChild.innerHTML = ART[sitze[i]].replace(', ', '<br>'); k.setAttribute('aria-label', `${NAME[i]}: ${ART[sitze[i]]}`); pruefen(); }; });
    app.querySelectorAll('[data-wahl]').forEach((k) => { k.onclick = () => { wahl = k.dataset.wahl; merke('wahl', wahl); app.querySelectorAll('[data-wahl]').forEach((b) => b.setAttribute('aria-pressed', b === k)); pruefen(); }; });
    klick('#los', () => { merke('sitze', sitze); partie = plaetze(); beginnt = Math.floor(Math.random() * partie.length); neuePartie(); });
    pruefen(); demo = null; Bild.messen($('.platz'));
  }
  const plaetze = () => PLATZ.filter((i) => sitze[i] !== 'leer');
  /** Ein Mensch allein spielt um den Rekord, nur Überbieten braucht jemanden dagegen. */
  function pruefen() {
    const l = $('#los'), n = plaetze().length, geht = n > 1 || n === 1 && mensch(sitze[plaetze()[0]]) && wahl !== 'leben', r = lies('rekorde', {})[wahl];
    app.querySelector('[data-wahl="301"]').firstChild.textContent = n >= R.VIELE ? '201' : '301';
    l.disabled = !geht; l.textContent = !geht ? 'Noch jemand muss mit' : n > 1 ? 'Los' : r ? `Rekord: ${r}${wahl === '301' ? ' Pfeile' : ''}` : 'Allein um den Rekord';
  }

  // ---- Partie
  function neuePartie() { t = 0; spielen(R.neu({ art: +wahl === 5 || +wahl === 10 ? 'tour' : wahl, n: partie.length, zahl: +wahl || 5, beginnt })); }
  /** Eine einzelne Scheibe allein üben, drei Pfeile um den Scheibenrekord. */
  function ueben(id) { const i = Math.max(0, sitze.findIndex(mensch)); if (!mensch(sitze[i])) sitze[i] = 'mensch'; partie = [i]; t = 0; spielen({ ...R.neu({ n: 1, scheiben: [id] }), uebung: id }); }
  const nochmal = () => (s.uebung ? ueben(s.uebung) : neuePartie());
  function spielen(zustand) {
    s = zustand; blatt.hidden = true; halt = false; Bild.leer();
    app.innerHTML = `<main class="spiel n${s.n}"><header><button class="rund" id="menue" aria-label="Pause">${I('M8.500 5v14M15.500 5v14')}</button><div class="leute">${partie.map((q) => `<div class="kopf">${finger(q)}<b></b></div>`).join('')}</div></header>
      <p id="ansage" aria-live="polite"></p><div class="platz"></div>
      <footer><div class="karte"><h2><span></span><small></small></h2><p></p><div class="koecher"></div></div><div class="joker">${Object.keys(JOKER).filter((j) => s.joker.some((q) => q[j])).map((j) => `<button data-joker="${j}">${JBILD[j]}<span></span></button>`).join('')}</div></footer></main>`;
    klick('#menue', pauseZeigen);
    app.querySelectorAll('[data-joker]').forEach((k) => { k.onclick = () => { const j = k.dataset.joker; Ton.an(); if (mode !== 'bereit' || bot(s.dran) || s.joker[s.dran][j] < 1) return; s.an = s.an === j ? null : j; anzeigen(); ansage(s.an ? JOKERTEXT[j] : `${NAME[partie[s.dran]]} ist dran`); if (s.an) Ton.spiel(j === 'wasser' ? 'wasser' : 'joker'); }; });
    Bild.messen($('.platz')); bereit();
  }
  function anzeigen() {
    app.querySelectorAll('.kopf').forEach((k, p) => { k.classList.toggle('dran', p === s.dran); const b = k.querySelector('b'); if (s.leben) b.innerHTML = `<i class="herzen" aria-label="${s.leben[p]} Leben">${Array.from({ length: R.LEBEN[s.n] }, (_, i) => HERZ(i < s.leben[p])).join('')}</i>`; else b.textContent = s.stechen ? R.aufScheibe(s, p) : R.stand(s, p);
      k.style.opacity = s.stechen && !s.stechen.includes(p) || s.leben && !s.leben[p] ? 0.4 : 1; });
    const [name, nr] = app.querySelectorAll('.karte h2 > *'), rest = R.pfeileUebrig(s, s.dran);
    name.textContent = s.stechen ? 'Stechen' : s.art === '301' ? 'Noch ' + s.punkte[s.dran] : S[s.scheibe].name; nr.textContent = s.stechen || s.uebung ? '' : s.leben ? (s.latte ? `über ${s.latte}` : 'frei') : s.art === '301' ? `Runde ${s.runde}` : `${s.nr + 1} von ${s.scheiben.length}`;
    $('.karte p').textContent = hinweis();
    $('.koecher').style.setProperty('--f', (partie[s.dran] > 3 ? Bild.DUNKEL : Bild.FARBE)[partie[s.dran]]); $('.koecher').innerHTML = Array.from({ length: s.stechen || s.leben ? 1 : s.je || R.PFEILE }, (_, i) => `<i${i < rest ? '' : ' class="leer"'}></i>`).join('');
    app.querySelectorAll('[data-joker]').forEach((k) => { const j = k.dataset.joker, n = s.joker[s.dran][j]; k.disabled = !n || bot(s.dran); k.setAttribute('aria-pressed', s.an === j); k.setAttribute('aria-label', `${JOKER[j]}, noch ${n}`); k.lastChild.textContent = `${n}×`; });
  }
  function hinweis() {
    if (s.stechen) return 'Gleichstand! Jeder ein Pfeil, der höchste gewinnt.';
    if (s.art === '301') { const l = R.letzterPfeil(s.punkte[s.dran]); return l ? `Fertig mit ${{ voll: 'der Mitte', bull: 'dem Bull', einfach: 'der ' + l.f, doppel: 'Doppel ' + l.f, dreifach: 'Dreifach ' + l.f }[l.ring]}.` : 'Runter auf genau null. Wer drüber wirft, fängt den Zug von vorn an.'; }
    return (R.doppelt(s) ? 'Alles doppelt! ' : '') + S[s.scheibe].text;
  }
  const ansage = (text, laut) => { const a = $('#ansage'); if (!a) return; a.textContent = text; a.style.fontSize = text.length > 20 ? '20px' : ''; a.classList.remove('laut'); if (laut) { void a.offsetWidth; a.classList.add('laut'); } };
  const speichern = () => merke('partie2', { s, t, sitze, wahl, beginnt, partie });

  function bereit() {
    mode = 'bereit'; s.an = null; zug = { f: Math.random() * 6.28 }; const p = s.dran, name = NAME[partie[p]], nerv = R.nerven(s, p) > 1; speichern(); anzeigen(); Ton.spiel('dran');
    const erster = !lies('kann', false) && !bot(p);
    ansage(bot(p) ? `${name} zielt` : erster ? 'Finger drauf und halten' : s.latte ? `${name}: mehr als ${s.latte}` : nerv ? `${name} wird nervös` : `${name} ist dran`);
    if (bot(p)) { warte = 0.7; danach = () => { zug.plan = Bot.plan(s, t, sitze[partie[p]]); s.an = zug.plan.joker; zug.x = 0; zug.y = 60; if (s.an) { ansage(`${name} nimmt ${s.an === 'wasser' ? 'Zielwasser' : 'den ' + JOKER[s.an]}`); Ton.spiel(s.an === 'wasser' ? 'wasser' : 'joker'); anzeigen(); } warte = Math.max(0.01, zug.plan.warte); danach = zielen; }; }
  }
  function zielen() { mode = 'zielen'; zug.h = 0; zug.k = R.nerven(s, s.dran) * (s.an === 'wasser' ? Hand.WASSER : 1) * (sitze[partie[s.dran]] === 'kind' ? Hand.KIND : 1); zug.schlag = 0; $('.spiel').classList.add('zielt'); if (!lies('kann', false) && !bot(s.dran)) ansage('Bei Grün loslassen'); }
  function abwurf(rutscht) {
    if (rutscht) { zug.wx *= 1.8; zug.wy = Math.abs(zug.wy) * 1.5 + 14; ansage('Abgerutscht!', true); }
    mode = 'flug'; zug.zx = zug.x + zug.wx; zug.zy = zug.y + zug.wy; zug.k2 = 0; zug.joker = s.an; Ton.spiel('wurf'); if (!bot(s.dran)) merke('kann', true);
  }
  function einschlag() {
    const id = s.scheibe, l = S[id].lage(t, s.z), alt = new Map(s.pfeile.map((q) => [q, Scheiben.hinaus(l, q.x, q.y)])), e = R.werfen(s, zug.zx, zug.zy, t), F = Bild.FARBE;
    const o = e.wand && !S[id].zieh ? { x: zug.zx, y: zug.zy } : Scheiben.hinaus(l, e.x, e.y), faktor = R.doppelt(s) ? 2 : 1, gut = e.pkt >= 40;
    mode = 'nach'; ruck = gut ? 1 : 0.5; $('.spiel').classList.remove('zielt');
    for (const q of e.raus) { const v = alt.get(q); Bild.effekt({ art: 'fall', p: partie[q.p], x: v.x, y: v.y, vx: (v.x - o.x) * 5 + 20, vy: -90, pf: q.art, dreh: 7, dauer: 1.3 }); }
    Bild.effekt({ art: 'ring', x: o.x, y: o.y, r: gut ? 46 : 24, dauer: 0.35 });
    if (e.weg === 'ballon') Bild.splitter(o.x, o.y, ['#ff5fa8', '#ffc400', '#fff', '#2b6cff'], 18, 120); if (e.weg === 'torte') Bild.splitter(o.x, o.y, ['#ff9ec4', '#fff1d6', '#8a4a2c', '#fff'], 20, 90); if (e.was === 'Bumm!') { ruck = 1.6; Bild.splitter(o.x, o.y, ['#ff8a3c', '#ffe14d', '#f23d3d', '#2b1145'], 26, 170); } if (gut) Bild.splitter(o.x, o.y, [F[partie[e.p]], '#ffc400', '#fff'], 16);
    Bild.effekt({ art: 'zahl', x: Math.max(-88, Math.min(88, o.x)), y: Math.max(-88, o.y - 22), text: e.ueber ? 'Zu viel!' : e.pkt > 0 ? '+' + e.pkt * faktor : e.pkt < 0 ? '−' + -e.pkt * faktor : '0', gr: gut ? 44 : 32, f: e.pkt < 0 || e.ueber || s.leben && !e.geschafft ? '#c92636' : undefined, dauer: 1.25 });
    Ton.spiel(e.wand ? 'wand' : e.weg || (e.was === 'Kuckuck!' ? 'kuckuck' : e.was === 'Bumm!' ? 'bumm' : e.pkt < 0 ? 'autsch' : 'treffer')); if (e.raus.length) Ton.spiel('raus'); else if (s.leben && !e.geschafft) Ton.spiel('leben'); else if (gut && !e.weg) Ton.spiel('gut');
    if (navigator.vibrate && !bot(e.p)) navigator.vibrate(gut ? [30, 40, 60] : 20);
    const wer = NAME[partie[e.p]]; ansage(s.leben ? (e.geschafft ? (e.latte ? `${e.pkt} schlägt ${e.latte}!` : e.was) : e.aus ? `${wer} ist raus!` : `${wer} verliert ein Leben`) : s.sieger !== null ? 'Aus! Genau null.' : e.ueber ? 'Überworfen!' : e.raus.length ? raus(e.raus) : e.was, true);
    anzeigen(); warte = e.raus.length || s.leben && !e.geschafft ? 1.8 : 1.25; danach = () => { if (s.sieger !== null) ende(); else if (s.fertig) abrechnen(); else { R.weiter(s); if (s.sieger !== null) ende(); else bereit(); } };
  }

  const raus = (l) => { const n = [...new Set(l.map((q) => NAME[partie[q.p]]))]; return n.length > 2 ? `${n.length} auf einmal rausgehauen!` : `${n.join(' und ')} rausgehauen!`; };

  // ---- Finger: die Hand schwebt über dem Finger, damit man das Ziel sieht
  const el = $('#bild'); let griff = null;
  el.addEventListener('pointerdown', (e) => {
    Ton.an(); if (mode !== 'bereit' || halt || bot(s.dran) || griff) return; try { el.setPointerCapture(e.pointerId); } catch (_) { /* egal */ }
    const q = Bild.einheit(e.clientX, e.clientY - 92); griff = { id: e.pointerId, px: e.clientX, py: e.clientY, x: grenze(q.x, 112), y: grenze(q.y, 100) }; zug.zielx = zug.x = griff.x; zug.ziely = zug.y = griff.y; zielen();
  });
  const grenze = (v, m) => Math.max(-m, Math.min(m, v));
  el.addEventListener('pointermove', (e) => { if (!griff || e.pointerId !== griff.id || mode !== 'zielen') return; const k = 1.2 / Bild.M.u; zug.zielx = grenze(griff.x + (e.clientX - griff.px) * k * (S[s.scheibe].verkehrt ? -1 : 1), 125); zug.ziely = grenze(griff.y + (e.clientY - griff.py) * k, 125); });
  el.addEventListener('pointerup', (e) => { if (!griff || e.pointerId !== griff.id) return; griff = null; if (mode !== 'zielen' || halt) return; if (zug.h < 0.25) abbrechen('Länger halten'); else abwurf(); });
  el.addEventListener('pointercancel', (e) => { if (griff && e.pointerId === griff.id) { griff = null; abbrechen('Nochmal zielen'); } });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  /** Zu kurz getippt oder vom System unterbrochen: kein Wurf, der Joker bleibt. */
  function abbrechen(text) { if (mode !== 'zielen') return; mode = 'bereit'; $('.spiel').classList.remove('zielt'); anzeigen(); ansage(text); }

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
    if (mode === 'zielen') hand = { p, x: zug.x + zug.wx, y: zug.y + zug.wy, w: zug.w, kreuz: true, joker: s.an, zustand: zug.h < 1 ? 'wild' : zug.h < Hand.MUEDE ? 'ruhig' : 'muede', schweiss: Math.max(zug.h - Hand.MUEDE, zug.k > 1 ? 0.8 : 0) };
    else if (mode === 'flug') { zug.k2 += dt / Hand.FLUG; if (zug.k2 >= 1) einschlag(); else flug = { p, x: zug.zx, y: zug.zy, k: zug.k2, joker: zug.joker }; }
    if ((mode === 'flug' || mode === 'nach') && zug.k2 < 3) { if (mode === 'nach') zug.k2 += dt / Hand.FLUG; hand = { p, x: zug.zx, y: zug.zy, ohne: true, runter: (zug.k2 / 2.4) ** 2 }; }
    const l301 = s.art === '301' && (mode === 'bereit' || mode === 'zielen') ? R.letzterPfeil(s.punkte[p]) : null;
    Bild.bild({ id: s.scheibe, z: s.z, t, dt, farbe: partie[p], pfeile: s.pfeile, wand: s.wand, sitze: partie, hand, flug, ruck, tipp: l301, hell: mode === 'nach', naehe: mode === 'zielen' && s.art === 'tour' ? naehe(p) : null, blick: mode === 'zielen' ? { x: zug.x + zug.wx, y: zug.y + zug.wy } : mode === 'flug' ? { x: zug.zx, y: zug.zy } : null });
  }
  /** Umkreis auf der Scheibe, in dem der Pfeil gerade etwas raushauen würde. */
  function naehe(p) { const B = S[s.scheibe], tl = t + Hand.FLUG, l = B.lage(tl, s.z); let q = Scheiben.hinein(l, zug.x + zug.wx, zug.y + zug.wy); if (B.zieh) q = B.zieh(s.z, q.x, q.y, tl); return { p, x: q.x, y: q.y, r: R.RAUS * (s.an === 'dick' ? 2.6 : 1) / l.s }; }
  /** Auf der Startseite wechseln die Scheiben durch, die Hand zittert davor. */
  function vorfuehren(dt) {
    if (!demo || (demo.t += dt) > 4.6) { const i = demo ? demo.i + 1 : 0, id = ['maul', 'pizza', 'enten', 'torte', 'kaese', 'karussell', 'bombe', 'kuckuck', 'ballons', 'rad', 'spiegel', 'klassik', 'wolle'][i % 13]; demo = { i, id, t: 0, z: S[id].neu(Math.random), f: i * 1.7, pfeile: [], p: i % 6 }; Bild.leer(); }
    const w = Hand.wackeln(Math.min(demo.t + 0.2, 2.4), demo.f, 1), x = 18 + w.x, y = 26 + w.y, auf = Math.max(0, 1 - demo.t / 0.35); let hand = { p: demo.p, x, y, runter: auf * auf }, flug = null;
    if (demo.t > 2.4) { const k = (demo.t - 2.4) / Hand.FLUG; demo.x ??= x; demo.y ??= y; hand = { p: demo.p, x: demo.x, y: demo.y, ohne: true, runter: (k / 2.4) ** 2 }; if (k < 1) flug = { p: demo.p, x: demo.x, y: demo.y, k }; else if (!demo.fertig) { demo.fertig = true; ruck = 0.6; const l = S[demo.id].lage(t, demo.z), q = Scheiben.hinein(l, demo.x, demo.y), h = S[demo.id].treffer(demo.z, q.x, q.y, t); if (!h.weg && !h.wand) demo.pfeile.push({ p: demo.p, x: q.x, y: q.y }); if (S[demo.id].nach) S[demo.id].nach(demo.z, h); Bild.effekt({ art: 'zahl', x: demo.x, y: demo.y - 24, text: h.pkt < 0 ? '−' + -h.pkt : '' + h.pkt, gr: 40, dauer: 1.4 }); } if (k > 3) hand = null; }
    Bild.bild({ id: demo.id, z: demo.z, t, dt, farbe: 0, pfeile: demo.pfeile, wand: [], sitze: PLATZ, sockel: true, hand, flug, ruck, blick: { x: demo.x ?? x, y: demo.y ?? y } });
  }

  // ---- Blätter
  function zeigen(html) { blatt.innerHTML = `<section class="${s && s.n >= R.VIELE ? 'viele' : ''}">${html}</section>`; blatt.hidden = false; }
  const liste = (werte, plus) => `<ol>${partie.map((q, p) => ({ q, p })).sort((a, b) => (b.p === s.sieger) - (a.p === s.sieger) || (s.art === '301' ? werte[a.p] - werte[b.p] : werte[b.p] - werte[a.p])).map(({ q, p }) => `<li>${finger(q)}<b>${NAME[q]}</b><span>${plus ? (plus[p] < 0 ? '−' + -plus[p] : '+' + plus[p]) : ''}</span><em>${werte[p]}</em></li>`).join('')}</ol>`;
  /** Alle Scheiben zum Üben, mit dem eigenen Rekord aus drei Pfeilen. */
  function scheibenZeigen() {
    const r = lies('rekorde', {}); halt = true;
    zeigen(`<h2>Alle Scheiben</h2><button class="rund" id="zu" aria-label="Schließen">${I('M6 6l12 12M18 6 6 18')}</button><p class="kurz">Drei Pfeile, ein Rekord.</p><div class="galerie">${Scheiben.IDS.map((id) => `<button data-id="${id}"><canvas width="220" height="220"></canvas><b>${S[id].name}</b><small>${r[id] ? 'Rekord ' + r[id] : 'neu'}</small></button>`).join('')}</div>`);
    blatt.querySelectorAll('[data-id]').forEach((k) => { Bild.vorschau(k.firstChild, k.dataset.id); k.onclick = () => { Ton.an(); ueben(k.dataset.id); }; });
    klick('#zu', () => { blatt.hidden = true; halt = false; }, blatt);
  }
  /** Auszeichnungen für die Endseite: bester Wurf, meiste Rauswürfe, meiste Wandtreffer. */
  function preise() {
    if (s.n < 2) return ''; const o = [], meist = (k) => { const m = Math.max(...s.stat.map((q) => q[k])), wer = s.stat.map((q, p) => p).filter((p) => s.stat[p][k] === m); return wer.length === 1 && m > 0 ? { p: wer[0], m } : null; };
    let q = meist('best'); if (q) o.push(['Bester Wurf', q.p, `${q.m} Punkte`]); q = meist('raus'); if (q && q.m > 1) o.push(['Rausschmeißer', q.p, `${q.m} Pfeile`]); q = meist('wand'); if (q && q.m > 1) o.push(['Wandschreck', q.p, `${q.m}× Wand`]);
    if (s.n >= R.VIELE) o.length = Math.min(o.length, 2);
    return o.length ? `<div class="preise">${o.map(([n, p, m]) => `<div style="--f:${Bild.FARBE[partie[p]]}"><i></i><b>${n}</b><span>${NAME[partie[p]]}, ${m}</span></div>`).join('')}</div>` : '';
  }
  function abrechnen() {
    const name = s.stechen ? 'Stechen' : S[s.scheibe].name, plus = partie.map((_, p) => R.aufScheibe(s, p)); R.abrechnen(s); if (s.sieger !== null) return ende(); mode = 'karte'; t = 0; speichern();
    zeigen(`<h2>${name}</h2>${liste(s.punkte, plus)}<button class="gross" id="fort">${s.stechen ? 'Gleichstand: Stechen' : R.doppelt(s) ? 'Letzte Scheibe, alles doppelt' : 'Nächste Scheibe'}</button>`);
    if (blatt.querySelector('#fort').textContent.length > 18) blatt.querySelector('#fort').style.fontSize = '20px';
    klick('#fort', () => { blatt.hidden = true; Bild.leer(); t = 0; bereit(); }, blatt); anzeigen();
  }
  function pauseZeigen() {
    halt = true; griff = null; abbrechen('Nochmal zielen');
    zeigen(`<h2>Pause</h2><button class="gross" id="fort">Weiter</button><button class="zeile" id="hilfe">So geht’s</button><button class="zeile" id="neu">Neu anfangen</button><button class="zeile" id="aendern">Leute und Spiel ändern</button><button class="zeile" id="raus">Zur Spielauswahl</button><button class="rund ton" aria-label="Ton an oder aus">${tonBild()}</button>`);
    klick('#fort', () => { blatt.hidden = true; halt = false; if (mode === 'bereit' && zug.plan) bereit(); }, blatt); klick('#hilfe', () => regeln(pauseZeigen), blatt); klick('#neu', nochmal, blatt); klick('#aendern', start, blatt); klick('#raus', () => Bande.home(), blatt); klick('.ton', tonWechseln, blatt);
  }
  function regeln(zurueck) {
    zeigen(`<h2>So geht’s</h2><ul><li><b>Zielen:</b> Finger auflegen, halten und schieben. Die Hand wird ruhig, der Ring grün. Dann loslassen. Wer zu lange wartet, zittert wieder und rutscht irgendwann ab.</li>
      <li><b>Tour:</b> Reihum wirft jeder einen Pfeil, drei je Scheibe, ab fünf Leuten zwei. Die letzte Scheibe zählt doppelt.</li><li><b>Überbieten:</b> Triff mehr als der Wurf davor, sonst verlierst du ein Leben und es kommt eine neue Scheibe.</li><li><b>Raushauen:</b> Triffst du knapp neben einen fremden Pfeil, fällt er herunter und seine Punkte sind weg.</li>
      <li><b>301:</b> Je drei Pfeile, von 301 auf genau null, ab fünf Leuten von 201. Wer drüber wirft, steht wieder wie vor dem Zug.</li><li><b>Joker:</b> Vor dem Wurf antippen. Zielwasser macht die Hand ruhig, der Brocken haut in großem Umkreis raus, der Goldpfeil zählt doppelt.</li><li><b>Kind:</b> Diesen Platz antippen, bis „Kind“ dasteht. Dann wackelt die Hand weniger.</li><li><b>Nerven:</b> Wer deutlich führt oder kurz vor null steht, zittert mehr.</li></ul><button class="gross" id="gut">Alles klar</button>`);
    klick('#gut', zurueck, blatt);
  }
  function ende() {
    mode = 'ende'; merke('partie2', null); Ton.spiel('sieg'); const q = partie[s.sieger], allein = s.n === 1; if (!allein && !bot(s.sieger)) Bande.win(q);
    let titel = `${NAME[q]} gewinnt`, mitte = s.leben ? '' : liste(s.punkte);
    if (allein) {
      const k = s.uebung || wahl, r = lies('rekorde', {}), alt = r[k], wert = s.art === '301' ? s.stat[0].n : s.punkte[0], gilt = s.art !== '301' || !s.punkte[0], besser = gilt && (s.art === '301' ? !alt || wert < alt : wert > (alt || 0)); if (besser) { r[k] = wert; merke('rekorde', r); }
      titel = !gilt ? 'Zu viele Runden' : `${wert} ${s.art === '301' ? 'Pfeile' : 'Punkte'}`; mitte = `<p class="rekord">${besser ? (alt ? `Neuer Rekord! Bisher ${alt}.` : 'Dein erster Rekord!') : alt ? `Dein Rekord bleibt ${alt}.` : ''}</p>`;
    }
    zeigen(`<div class="sieger">${finger(q)}</div><h2>${titel}</h2>${mitte}${preise()}<button class="gross" id="nochmal">Nochmal</button>${s.uebung ? '<button class="zeile" id="andere">Andere Scheibe</button>' : ''}<button class="zeile" id="aendern">Leute und Spiel ändern</button>${s.uebung ? '' : '<button class="zeile" id="raus">Zur Spielauswahl</button>'}`);
    klick('#nochmal', () => { beginnt = (beginnt + 1) % partie.length; nochmal(); }, blatt); klick('#andere', () => { start(); scheibenZeigen(); }, blatt); klick('#aendern', start, blatt); klick('#raus', () => Bande.home(), blatt);
  }
  let vorher = false;
  Bande.onPause((an) => { if (an) { vorher = halt; halt = true; griff = null; if (s) abbrechen('Nochmal zielen'); } else { halt = vorher; if (!halt && s && mode === 'bereit' && zug.plan) bereit(); } });
  addEventListener('visibilitychange', () => { if (document.hidden && s && blatt.hidden) pauseZeigen(); });
  addEventListener('resize', () => Bild.messen($('.platz')));
  window.Zitterpartie = { get s() { return s; }, get t() { return t; }, get mode() { return mode; }, get zug() { return zug; }, get partie() { return partie; }, schritt, bot: (p) => bot(p), set halt(v) { halt = v; }, zeig(id) { s.scheibe = id; s.z = S[id].neu(Math.random); s.pfeile = []; s.wand = []; bereit(); } };
  start(); document.fonts.load('20px Shrikhand').then(() => requestAnimationFrame(takt));
})();
