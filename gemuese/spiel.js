/* Ablauf, Bedienung, Kamera. Ein Zug: bereit, zug, flug, ruhe, dann das nächste Gemüse. */
(function () {
  'use strict';
  const { W, H, DT, FR, BRETT, WAFFEN, WAFFE, KARTEN, Welt } = Gemuese, B = Bild, TAU = Math.PI * 2, $ = id => document.getElementById(id);
  const PLAETZE = [0, 1, 2, 3, 4, 5], viele = n => n > 4, zeit0 = () => viele(reihe.length) ? 30 : 45, ebbe = () => viele(reihe.length) ? 3 : 7; // Sekunden je Zug, Runden bis die Suppe steigt; zu fünft und sechst kürzer
  const BANDEN = ['Die Radieschen', 'Das Blaukraut', 'Die Paprikas', 'Die Gurken', 'Die Rüben', 'Der Brokkoli'], SCHRIFT = ['#fff', '#fff', '#2e1e00', '#02291a', '#2b1145', '#2b1145'];
  const SPRUCH = { aua: ['Au, mein Strunk!', 'Das gibt Druckstellen.', 'He, ich bin bio!', 'Mir wird ganz matschig.', 'Wer war das?'], treffer: ['Guten Appetit!', 'Frisch püriert!', 'Mahlzeit!', 'Das war Handarbeit.'], daneben: ['Der Wind war’s.', 'Nur zum Warmwerden.', 'Knapp vorbei ist auch gesund.', 'War so geplant.'], kiste: ['Meins!', 'Für mich? Danke!'], selbst: ['Das war Absicht.', 'Falschrum gehalten.'] };
  const NAMEN = [['Rosi', 'Rudi', 'Ria', 'Radolf'], ['Blanka', 'Krauti', 'Kohlrad', 'Berta'], ['Pepe', 'Paula', 'Poldi', 'Pia'], ['Günther', 'Gerda', 'Gustl', 'Gitti'], ['Runa', 'Rolf', 'Rita', 'Rüdi'], ['Brokki', 'Kolja', 'Olli', 'Britt']];
  const cv = $('bild'), g = cv.getContext('2d'), mag = Math.max, mig = Math.min;
  let vw = 0, vh = 0, dpr = 1, welt = null, boden = null, modus = 'menue', halt = false, zeit = 0, uhr = 0, wart = 0, figur = null, waffe = 'tomate', ziel = null, tippx = null, bot = null, plan = null, reihe = [], zugNr = 0, zeiger = {}, letzte = {}, teile = [], zahlen = [], ruettel = 0, dorn = null;
  const kam = { x: W / 2, y: 420, z: 0.6, frei: false, wo: null };
  let wahl = { sitze: null, groesse: 0, stufe: 1, karte: 0 }, sitze = [], stufe = 1, turnier = -1, schnell = false, sterne = [];
  let wurfAlt = {}, spruch = null, bilanz = {}, brettbau = null, merk = null; // letzter Wurf je Gemüse, Sprechblase, Rekorde der Runde, Brett in der Hand, Schaden dieses Zugs
  try { Object.assign(wahl, JSON.parse(localStorage.getItem('gemuese.wahl') || '{}')); } catch (e) { /* ohne Speicher */ }
  try { sterne = JSON.parse(localStorage.getItem('gemuese.sterne') || '[]'); } catch (e) { /* ohne Speicher */ }
  const mensch = () => figur && sitze[figur.team] === 'mensch';

  // ---- Bildgröße
  function groesse() { vw = innerWidth; vh = innerHeight; dpr = mig(2.5, devicePixelRatio || 1); cv.width = vw * dpr; cv.height = vh * dpr; kam.z = grundzoom(); }
  const grundzoom = () => mag(0.5, mig(1.7, vh / 440, vw / 470)), ganz = () => mig(vw / (W + 60), vh / 640);
  addEventListener('resize', groesse);

  // ---- Menü
  function sitzwahl() {
    const n = Bande.players; if (!wahl.sitze || (n && wahl.sitze.filter(s => s === 'mensch').length !== n)) wahl.sitze = PLAETZE.map(i => i < (n || 2) ? 'mensch' : (n === 1 && i === 1) ? 'bot' : 'leer'); while (wahl.sitze.length < 6) wahl.sitze.push('leer'); // alte Einstellungen kannten vier Plätze
  }
  const banden = () => wahl.sitze.filter(s => s !== 'leer').length, jeBande = () => mig(viele(banden()) ? 3 : 4, wahl.groesse || (banden() > 2 ? 2 : 3));
  function menue() {
    modus = 'menue'; $('oben').hidden = $('unten').hidden = true; zeig('menue'); sage(); const s = $('sitze'); s.textContent = '';
    wahl.sitze.forEach((w, i) => { const b = document.createElement('button'); b.className = 'sitz ' + w; b.style.setProperty('--c', B.FARBE[i]); b.style.setProperty('--a', SCHRIFT[i]); const f = document.createElement('div'); f.className = 'feld'; f.append(B.kopf(i, 62)); b.append(f, w === 'leer' ? 'frei' : w === 'bot' ? 'Bot' : 'Mensch'); b.setAttribute('aria-label', BANDEN[i] + ': ' + w);
      b.onclick = () => { Ton.an(); Ton.knopf(); wahl.sitze[i] = { mensch: 'bot', bot: 'leer', leer: 'mensch' }[w]; menue(); }; s.append(b); });
    for (const [id, v, k] of [['wGroesse', jeBande(), 'groesse'], ['wStufe', wahl.stufe, 'stufe'], ['wKarte', wahl.karte, 'karte']]) for (const b of $(id).children) { b.className = Number(b.dataset.v) === v ? 'an' : ''; b.onclick = () => { Ton.an(); Ton.knopf(); wahl[k] = Number(b.dataset.v); menue(); }; }
    $('wGroesse').lastElementChild.hidden = viele(banden()); $('zeileBots').hidden = !wahl.sitze.includes('bot'); const zu = wahl.sitze.filter(x => x !== 'leer').length < 2; $('kStart').disabled = zu; $('kStart').style.opacity = zu ? 0.4 : 1;
    if (!welt) buehne();
  }
  function buehne() { welt = new Welt({ seed: 11, karte: 'beet', teams: [0, 1, 2, 3].map(i => ({ i, namen: ['a', 'b'] })) }); boden = B.erde(welt); figur = null; }
  const zeig = id => { for (const d of document.querySelectorAll('.decke')) d.classList.toggle('da', d.id === id); };

  function turnierwahl() {
    const s = $('stufen'); s.textContent = ''; TURNIER.forEach((t, i) => { const b = document.createElement('button'), n = document.createElement('b'), k = document.createElement('small'), zu = i > 0 && !sterne[i - 1]; b.className = 'stufe'; b.disabled = zu; b.style.setProperty('--c', B.FARBE[t.gegner[0][0]]); n.textContent = (i + 1) + '. ' + t.name;
      if (sterne[i]) { k.className = 'sterne'; k.textContent = '★'.repeat(sterne[i]) + '☆'.repeat(3 - sterne[i]); k.setAttribute('aria-label', sterne[i] + ' von 3 Sternen'); } else k.textContent = zu ? 'Gesperrt' : 'Noch offen'; b.append(n, k); b.onclick = () => { Ton.an(); start(i); }; s.append(b); }); zeig('turnier');
  }
  function start(nr = -1) {
    try { localStorage.setItem('gemuese.wahl', JSON.stringify(wahl)); } catch (e) { /* egal */ }
    turnier = nr; const n = jeBande(), T = TURNIER[nr]; let teams;
    if (T) { sitze = ['mensch', 'leer', 'leer', 'leer']; stufe = T.stufe; teams = [{ i: 0, namen: NAMEN[0].slice(0, T.ich) }]; for (const [i, z, leben] of T.gegner) { sitze[i] = 'bot'; teams.push({ i, namen: NAMEN[i].slice(0, z), leben }); } }
    else { sitze = [...wahl.sitze]; stufe = wahl.stufe; teams = PLAETZE.filter(i => sitze[i] !== 'leer').map(i => ({ i, namen: NAMEN[i].slice(0, n) })); }
    reihe = teams.map(t => t.i); wurfAlt = {}; spruch = null; bilanz = {}; brettbau = null; merk = null;
    welt = new Welt({ seed: T ? T.seed : Math.random() * 1e9 | 0, karte: T ? T.karte : KARTEN[wahl.karte ? wahl.karte - 1 : Math.random() * KARTEN.length | 0], teams }); boden = B.erde(welt); voll = {}; for (const t of reihe) voll[t] = welt.leben(t);
    zeiger = {}; letzte = {}; zugNr = 0; dorn = T ? reihe.length - 1 : Math.random() * reihe.length | 0; teile = []; zahlen = []; halt = false; figur = null; kam.x = W / 2; kam.y = 430; kam.z = ganz(); kam.frei = false;
    $('oben').hidden = false; $('unten').hidden = true; zeig(null); const t = $('teams'); t.textContent = ''; for (const i of reihe) { const d = document.createElement('div'); d.className = 'team'; d.style.setProperty('--c', B.FARBE[i]); d.dataset.i = i; const b = document.createElement('div'); b.className = 'balken'; b.append(document.createElement('i')); d.append(B.kopf(i, 26), b); t.append(d); } $('oben').classList.toggle('viele', viele(reihe.length)); document.body.classList.toggle('viele', viele(reihe.length));
    naechster();
  }
  let voll = {};
  function leiste() { for (const d of $('teams').children) { const i = Number(d.dataset.i), l = welt.leben(i); d.querySelector('i').style.width = mig(100, 100 * l / voll[i]) + '%'; d.classList.toggle('raus', !l); d.classList.toggle('dran', !!figur && figur.team === i); d.setAttribute('aria-label', BANDEN[i] + ' ' + l); } }

  let sagT = 0;
  function sage(kopf, text, team, dauer = 1.8) { const a = $('ansage'); if (!kopf) { a.classList.remove('da'); sagT = 0; return; } a.textContent = ''; const s = document.createElement('span'), b = document.createElement('b'); b.textContent = kopf; s.append(b); if (text) { const e = document.createElement('em'); e.textContent = text; s.append(e); } a.style.setProperty('--wer', team === undefined ? '#fff6e6' : B.FARBE[team]); a.style.setProperty('--auf', team === undefined ? '#2b1145' : SCHRIFT[team]); a.append(s); a.classList.add('da'); sagT = dauer; }

  // ---- Zugfolge
  function naechster() {
    const da = welt.lebende(); figur = null; if (da.length < 2) return ende(da[0]);
    zugNr++; const steigt = zugNr > ebbe() * reihe.length; if (steigt) { welt.suppe -= 14; Ton.steigt(); if (zugNr === ebbe() * reihe.length + 1) sage('Die Suppe steigt!', 'Ab jetzt nach jedem Zug ein Stück.', undefined, 2.4); }
    do dorn = (dorn + 1) % reihe.length; while (!da.includes(reihe[dorn])); const t = reihe[dorn];
    const m = welt.figs.filter(f => f.team === t), k = zeiger[t] || 0; let f = null; for (let i = 0; i < m.length && !f; i++) { const q = m[(k + i) % m.length]; if (!q.tot) { f = q; zeiger[t] = k + i + 1; } } figur = f;
    welt.wind = Math.round((welt.r() * 2 - 1) * 10) / 10; windbild(); kam.frei = false; modus = 'kiste'; wart = steigt ? 1.1 : 0.2; if (zugNr > 1 && welt.r() < 0.33) { kam.wo = welt.kisteAb(); wart = 0.7; } else kam.wo = steigt ? { x: f.x, y: f.y } : null;
    $('unten').hidden = true; $('uhr').textContent = ''; leiste();
  }
  function bereit() {
    if (figur.tot || figur.hp <= 0) return beruhige(); const t = figur.team, i = mensch(), allein = sitze.filter(s => s === 'mensch').length === 1; modus = 'bereit'; kam.wo = null; wart = i ? (allein ? 0.9 : 1.3) : 0.7; uhr = zeit0(); ziel = tippx = null; Ton.dran(t); waffe = letzte[t] && welt.vorrat[t][letzte[t]] > 0 ? letzte[t] : 'tomate';
    document.documentElement.style.setProperty('--wer', B.FARBE[t]); document.documentElement.style.setProperty('--auf', SCHRIFT[t]); sage(figur.name + ' ist dran', i ? (zugNr <= reihe.length * 2 ? 'Am Gemüse ziehen, loslassen zum Werfen' : BANDEN[t]) : 'Bot überlegt', t, i ? 3.2 : 1.4); knopfbild(); leiste();
    if (!i) { bot = null; plan = null; } leisten(i); if (i) knopfbild();
  }
  function leisten(i) { $('unten').hidden = false; for (const k of ['kLinks', 'kRechts', 'kSprung', 'kWaffe']) $(k).hidden = !i; $('kSchnell').hidden = i; $('kLos').hidden = true; }
  function rede(f, art, wahrsch = 1) { if (!f || f.tot || Math.random() > wahrsch) return; const s = SPRUCH[art]; spruch = { f, s: s[Math.random() * s.length | 0], t: 0 }; }
  function abrechnen() { // nach dem Zug: Rekord merken, einer sagt was dazu
    const m = merk; merk = null; if (!m || !m.waffe) return; if (m.gegner > ((bilanz.wurf || {}).d || 0)) bilanz.wurf = { d: m.gegner, name: m.f.name, waffe: WAFFE[m.waffe].name };
    if (m.waffe === 'bohne') return; if (m.gegner >= 40) rede(m.f, 'treffer'); else if (m.selbst > 0 && !m.gegner) rede(m.f, 'selbst'); else if (!m.gegner && !m.selbst) rede(m.f, 'daneben', 0.6); else if (m.opfer && m.opfer.hp > 0) rede(m.opfer, 'aua', 0.8);
  }
  function beruhige() { modus = 'ruhe'; brettbau = null; wart = 0.45; $('unten').hidden = true; if (figur) figur.geht = 0; ziel = tippx = null; zeig(null); kam.wo = null; }
  function werfen(a) { if (!figur || figur.luft && WAFFE[waffe].modus === 'leg' || figur.luft && WAFFE[waffe].modus === 'nah') return; if (!welt.feuer(figur, waffe, a)) return; merk = { f: figur, waffe, gegner: 0, selbst: 0 }; if (a.kraft) wurfAlt[figur.id] = { winkel: a.winkel, kraft: a.kraft }; letzte[figur.team] = waffe; if (waffe === 'eieruhr') sage('Weg da!', '', figur.team, 1.2); knopfbild(); ziel = tippx = null; modus = 'flug'; wart = 1.1; kam.frei = false; $('kLos').hidden = true; $('uhr').textContent = ''; }
  function ende(t) {
    modus = 'ende'; $('unten').hidden = true; leiste(); const b = $('siegbild'); b.textContent = '';
    if (t === undefined) { $('siegtext').textContent = 'Alles Suppe!'; $('siegmehr').textContent = 'Keiner ist übrig. Unentschieden.'; }
    else { b.append(B.kopf(t, 104)); const n = welt.figs.filter(f => f.team === t && !f.tot).length, ein = t === 1 || t === 5; $('siegtext').textContent = BANDEN[t] + (ein ? ' gewinnt!' : ' gewinnen!'); $('siegmehr').textContent = n === 1 ? welt.figs.find(f => f.team === t && !f.tot).name + ' steht als Einziges noch, mit ' + welt.leben(t) + ' Leben.' : n + ' stehen noch, zusammen mit ' + welt.leben(t) + ' Leben.'; if (sitze[t] === 'mensch' && turnier < 0) Bande.win(t); if (sitze[t] === 'mensch') Ton.sieg(); else Ton.steigt(); }
    const p = $('siegrekord'), w = bilanz.wurf; p.textContent = w ? `Bester Wurf: ${w.name}, ${w.waffe}, ${w.d} Schaden.` : ''; $('kNochmal').textContent = 'Noch eine Runde'; $('kAnders').textContent = 'Anders spielen';
    if (turnier >= 0) { $('kAnders').textContent = 'Alle Stufen'; const ok = t === 0, an = welt.figs.filter(f => f.team === 0 && !f.tot).length, s = ok ? 1 + (an * 2 >= TURNIER[turnier].ich) + (an === TURNIER[turnier].ich) : 0; if (ok) { sterne[turnier] = mag(sterne[turnier] || 0, s); try { localStorage.setItem('gemuese.sterne', JSON.stringify(sterne)); } catch (e) { /* egal */ } $('siegtext').textContent = '★'.repeat(s) + '☆'.repeat(3 - s); if (turnier < TURNIER.length - 1) $('kNochmal').textContent = 'Nächste Stufe'; else $('siegmehr').textContent = 'Turnier gewonnen! Der ganze Topf gehört den Radieschen.'; } else { $('siegtext').textContent = 'Verkocht!'; if (t !== undefined) $('siegmehr').textContent = 'Gegner: ' + $('siegmehr').textContent; $('kNochmal').textContent = 'Nochmal versuchen'; } }
    setTimeout(() => { if (modus === 'ende') zeig('ende'); }, 900);
  }

  function tick() {
    if (modus === 'menue' || modus === 'ende') { welt.schritt(); return ereignisse(); }
    if (modus === 'zug' || modus === 'flug') figur.geht = mensch() && !ziel ? (taste.r ? 1 : 0) - (taste.l ? 1 : 0) : modus === 'zug' ? figur.geht : 0;
    welt.schritt(); ereignisse(); wart -= DT;
    if (modus === 'kiste') { if (wart < 0 && welt.ruhig()) bereit(); }
    else if (modus === 'bereit') { if (wart < 0) { modus = 'zug'; if (!mensch()) bot = new Bot(welt, figur, stufe); } }
    else if (modus === 'zug') {
      if (figur.tot || figur.hp <= 0) return beruhige();
      if (mensch()) { const a = Math.ceil(uhr); uhr -= DT; if (Math.ceil(uhr) !== a && uhr < 6 && uhr > 0) Ton.tick(); if (uhr <= 0) { sage('Zeit um!', '', figur.team); beruhige(); } } else botzug();
    } else if (modus === 'flug') { if (welt.shots.length) wart = mag(wart, 0.9); else if (wart < 0 || !mensch()) beruhige(); }
    else if (modus === 'ruhe') { if (!welt.ruhig()) wart = 0.45; else if (wart < 0) { const t = welt.figs.find(f => !f.tot && f.hp <= 0); if (t) { kam.wo = { x: t.x, y: t.y }; kam.frei = false; if (!t.zaehlt) { t.zaehlt = true; wart = 0.5; } else { welt.raeume(); wart = 0.8; } } else { if (merk) { abrechnen(); if (spruch) { wart = 0.9; return; } } naechster(); } } }
  }
  function botzug() {
    if (!plan) { const t = performance.now(); let f = false; while (!f && performance.now() - t < 5) f = bot.denke(); if (f) { plan = { ...bot.best, rest: Math.abs(bot.best.p.n), ziel: 0 }; waffe = plan.id; } return; }
    if (plan.rest > 0 && !figur.luft) { plan.rest--; figur.geht = Math.sign(plan.p.n); return; } figur.geht = 0; if (figur.luft) return;
    plan.ziel += DT / 0.75; const a = mig(1, plan.ziel); if (plan.x !== undefined) tippx = plan.x; else { figur.blick = Math.cos(plan.winkel) < 0 ? -1 : 1; ziel = { winkel: plan.winkel, kraft: plan.kraft * a, bot: true }; } if (plan.ziel > 1.25) { const p = plan; plan = null; ziel = null; werfen(p); }
  }

  // ---- Was in der Welt passiert: Bild und Ton dazu
  function ereignisse() {
    for (const e of welt.ereignisse) {
      if (e.art === 'loch') boden.loch(e.x, e.y, e.r);
      else if (e.art === 'knall') { Ton.knall(e.r); ruettel = mag(ruettel, e.r / 9); if (e.r > 30 && navigator.vibrate) navigator.vibrate(mig(60, e.r / 1.6)); const f = { erbse: ['#8fd14a', '#d3f59a'], chili: ['#ff5a1f', '#ffc93d'], eieruhr: ['#fff', '#b98cff'], glas: ['#c8dc6c', '#e8f6f2'], tomate: ['#e8402c', '#ff8b6b'], zwiebel: ['#fff', '#f0b45c'], popcorn: ['#ffc93d', '#fff3c9'], korn: ['#fff3c9', '#ffc93d'], moehre: ['#ff8420', '#743f52'], melone: ['#ff4f6b', '#23844a'], regen: ['#e9bf83', '#743f52'], ende: ['#7cc93e', '#fff'] }[e.id]; teile.push({ art: 'ring', x: e.x, y: e.y, r: e.r, t: 0, d: 0.35, f: f[0] }); for (let i = 0; i < 8 + e.r / 3; i++) { const a = Math.random() * TAU, s = (60 + Math.random() * 260) * mig(1.5, e.r / 45); teile.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, r: 2 + Math.random() * e.r / 11, t: 0, d: 0.5 + Math.random() * 0.6, f: f[i % 2] }); } if (!kam.wo) kam.wo = { x: e.x, y: e.y }; }
      else if (e.art === 'platsch') { Ton.platsch(e.klein); for (let i = 0; i < (e.klein ? 7 : 20); i++) teile.push({ x: e.x + (Math.random() - 0.5) * 20, y: welt.suppe, vx: (Math.random() - 0.5) * 170, vy: -90 - Math.random() * (e.klein ? 140 : 320), r: 2 + Math.random() * 5, t: 0, d: 0.9, f: i % 2 ? '#f7951d' : '#ffc04d' }); if (e.f) { sage(e.f.name + ' ist Suppe', '', e.f.team); leiste(); } }
      else if (e.art === 'schaden') { zahlen.push({ x: e.f.x, y: e.f.y - 34, t: 0, s: '−' + e.d, team: e.f.team }); Ton.aua(e.f.team); leiste(); if (merk) { if (e.f.team === merk.f.team) merk.selbst += e.d; else { merk.gegner += e.d; merk.opfer = e.f; } } }
      else if (e.art === 'kiste') { Ton.kiste(); zahlen.push({ x: e.f.x, y: e.f.y - 40, t: -0.5, s: e.was === 'brotzeit' ? '+30' : '+1 ' + WAFFE[e.was].name, team: e.f.team }); leiste(); rede(e.f, 'kiste', 0.7); if (mensch() && modus !== 'flug') knopfbild(); }
      else if (e.art === 'brett') { boden.brett(e.x, e.y, e.winkel); Ton.brett(); }
      else if (e.art === 'versetzt') { Ton.versetzt(); for (const [x, y] of [[e.x0, e.y0], [e.x, e.y]]) teile.push({ art: 'ring', x, y, r: 34, t: 0, d: 0.45, f: '#b98cff' }); }
      else if (e.art === 'feuer') { if (e.id === 'nudelholz') { teile.push({ art: 'schwung', f0: e.f, w: e.winkel, t: 0, d: 0.3 }); } Ton.wurf(); }
      else if (e.art === 'klatsch') { Ton.klatsch(); ruettel = 6; } else if (e.art === 'plumps') Ton.plumps(); else if (Ton[e.art]) Ton[e.art]();
    }
    welt.ereignisse.length = 0;
  }

  // ---- Kamera
  function kamera(dt) {
    let x, y, z = grundzoom(), v = 5, alles = false; const s = welt.shots[0];
    if (modus === 'menue') { x = W / 2 + Math.sin(zeit * 0.12) * 260; y = vh > vw ? 560 : 520; z = mag(grundzoom(), 0.62); v = 9; }
    else if (kam.griff || kam.frei && modus !== 'flug') return;
    else if (s && s.id !== 'eieruhr') { x = s.x; y = mag(-120, s.y); z *= 0.88; v = 7; }
    else if (kam.wo) { x = kam.wo.x; y = kam.wo.y; if (kam.wo.was) z *= 0.8; }
    else { const l = welt.figs.find(f => !f.tot && f.luft); const f = (modus === 'ruhe' && l) || figur; if (!f) { x = W / 2; y = 430; } else { x = f.x; y = f.y; } if ((modus === 'zug' || modus === 'bereit') && WAFFE[waffe].modus === 'tipp' && (mensch() || tippx !== null)) { z = ganz(); x = W / 2; y = 400; alles = true; } else if (ziel) z *= 0.86; }
    const a = 1 - Math.exp(-dt * v); kam.z += (z - kam.z) * (1 - Math.exp(-dt * 4)); kam.x += (x - kam.x) * a; kam.y += ((alles ? y : mig(y, H + 150 - vh / 2 / z)) - kam.y) * a;
  }
  const inWelt = (px, py) => [(px - vw / 2) / kam.z + kam.x, (py - vh / 2) / kam.z + kam.y], aufBild = (x, y) => [(x - kam.x) * kam.z + vw / 2, (y - kam.y) * kam.z + vh / 2];

  // ---- Finger: am Gemüse ziehen zielt, daneben ziehen schiebt das Bild, zwei Finger zoomen
  const finger = new Map(); let zug = null, zwick = null;
  const weit = () => mig(150, mig(vw, vh) * 0.4);
  cv.addEventListener('pointerdown', e => {
    Ton.an(); if (halt || modus === 'menue' || modus === 'ende') return; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* künstlicher Finger */ } finger.set(e.pointerId, [e.clientX, e.clientY]);
    if (finger.size === 2) { zug = null; ziel = ziel && ziel.bot ? ziel : null; const [a, b] = [...finger.values()]; zwick = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: kam.z }; kam.griff = kam.frei = true; return; }
    if (finger.size > 2) return; const am = (modus === 'zug' || modus === 'bereit') && mensch(); if (am && modus === 'bereit') { modus = 'zug'; sage(); }
    if (am && WAFFE[waffe].modus === 'tipp') { zug = { art: 'tipp' }; tippe(e); return; }
    if (am && WAFFE[waffe].modus === 'brett') { const [x, y] = inWelt(e.clientX, e.clientY); zug = { art: 'brett', x: e.clientX, y: e.clientY }; brettbau = { x, y, winkel: brettbau ? brettbau.winkel : 0, ok: false }; pruefe(); return; }
    const [fx, fy] = am ? aufBild(figur.x, figur.y) : [-999, -999]; if (am && WAFFE[waffe].modus !== 'leg' && Math.hypot(e.clientX - fx, e.clientY - fy) < 72) { zug = { art: 'ziel', x: e.clientX, y: e.clientY }; figur.geht = 0; } else { zug = { art: 'schieb', x: e.clientX, y: e.clientY, kx: kam.x, ky: kam.y }; }
  });
  function pruefe() { brettbau.ok = welt.brettGeht(figur, brettbau.x, brettbau.y, brettbau.winkel); $('kLos').hidden = !brettbau.ok; $('kLos').textContent = 'Aufbauen'; }
  function tippe(e) { $('kLos').textContent = 'Abwurf!'; tippx = mag(0, mig(W, inWelt(e.clientX, 0)[0])); $('kLos').hidden = false; }
  cv.addEventListener('pointermove', e => {
    if (!finger.has(e.pointerId)) return; finger.set(e.pointerId, [e.clientX, e.clientY]);
    if (zwick && finger.size === 2) { const [a, b] = [...finger.values()]; kam.z = mag(0.22, mig(2.2, zwick.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / zwick.d)); return; }
    if (!zug) return; if (zug.art === 'tipp') return tippe(e); const dx = e.clientX - zug.x, dy = e.clientY - zug.y, l = Math.hypot(dx, dy);
    if (zug.art === 'brett') { if (modus === 'zug' && l > 14) { brettbau.winkel = Math.round(Math.atan2(dy, dx) / (Math.PI / 24)) * Math.PI / 24; pruefe(); } return; }
    if (zug.art === 'schieb') { if (l > 8) { kam.griff = kam.frei = true; kam.wo = null; } if (kam.griff) { kam.x = mag(-100, mig(W + 100, zug.kx - dx / kam.z)); kam.y = mag(-200, mig(H, zug.ky - dy / kam.z)); } return; }
    if (modus !== 'zug') return; if (l < 16) { ziel = null; return; } if (!ziel) sage(); ziel = { winkel: Math.atan2(-dy, -dx), kraft: mig(1, (l - 12) / (weit() - 12)) }; figur.blick = dx > 0 ? -1 : 1;
  });
  function los(e) {
    if (!finger.delete(e.pointerId)) return; if (zwick) { if (!finger.size) { zwick = null; kam.griff = false; } return; } kam.griff = false; const z = zug; zug = null;
    if (z && z.art === 'ziel') { const a = ziel; ziel = null; if (a && e.type === 'pointerup' && modus === 'zug') werfen(a); }
  }
  cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
  cv.addEventListener('wheel', e => { kam.frei = true; kam.z = mag(0.22, mig(2.2, kam.z * Math.exp(-e.deltaY * 0.0012))); }, { passive: true });

  const taste = { l: false, r: false }, darf = () => !halt && mensch() && (modus === 'zug' || modus === 'flug' || modus === 'bereit');
  function geh(k, an) { taste[k] = an && darf(); if (taste[k]) { if (modus === 'bereit') { modus = 'zug'; sage(); } kam.frei = false; } $(k === 'l' ? 'kLinks' : 'kRechts').classList.toggle('unten', taste[k]); }
  for (const [id, k] of [['kLinks', 'l'], ['kRechts', 'r']]) { const b = $(id); b.addEventListener('pointerdown', e => { Ton.an(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* künstlicher Finger */ } geh(k, true); }); for (const w of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(w, () => geh(k, false)); }
  const hopp = () => { if (darf() && !ziel) { if (modus === 'bereit') { modus = 'zug'; sage(); } kam.frei = false; welt.springe(figur); } };
  $('kSprung').addEventListener('pointerdown', hopp);
  addEventListener('keydown', e => { if (e.repeat) return; if (e.key === 'ArrowLeft') geh('l', true); else if (e.key === 'ArrowRight') geh('r', true); else if (e.key === 'ArrowUp') hopp(); else if (e.key === 'Escape' && modus !== 'menue' && modus !== 'ende') pause(!halt); });
  addEventListener('keyup', e => { if (e.key === 'ArrowLeft') geh('l', false); if (e.key === 'ArrowRight') geh('r', false); });
  addEventListener('contextmenu', e => e.preventDefault());

  // ---- Waffen
  function knopfbild() { if (!figur) return; const b = $('kWaffe'); b.textContent = ''; b.append(B.bild(waffe, 56)); const n = welt.vorrat[figur.team][waffe]; if (n < 99) { const s = document.createElement('span'); s.className = 'anzahl'; s.textContent = n; b.append(s); } $('kLos').hidden = true; tippx = null; brettbau = null; if (WAFFE[waffe].modus === 'leg' && mensch() && (modus === 'zug' || modus === 'bereit')) { $('kLos').textContent = 'Hinlegen'; $('kLos').hidden = false; } }
  $('kWaffe').onclick = () => {
    if (!darf() || modus === 'flug') return; Ton.knopf(); const r = $('regal'); r.textContent = '';
    for (const w of WAFFEN) { const n = welt.vorrat[figur.team][w.id], b = document.createElement('button'), d = document.createElement('div'), h = document.createElement('b'), t = document.createElement('small'); b.className = 'waffe' + (w.id === waffe ? ' an' : ''); b.disabled = !n; h.textContent = w.name; h.lang = 'de'; t.textContent = w.text; d.append(h, t); b.append(B.bild(w.id, 54), d); if (n < 99) { const s = document.createElement('span'); s.className = 'anzahl'; s.textContent = n; b.append(s); }
      b.onclick = () => { Ton.knopf(); waffe = w.id; kam.frei = false; knopfbild(); zeig(null); if (modus === 'zug' || modus === 'bereit') { modus = 'zug'; sage(w.name, w.text, figur.team, 2.4); } }; r.append(b); }
    zeig('waffen');
  };
  $('kZu').onclick = () => zeig(null); $('waffen').addEventListener('pointerdown', e => { if (e.target === $('waffen')) zeig(null); });
  $('kLos').onclick = () => { if (modus === 'bereit' && mensch()) { modus = 'zug'; sage(); } if (modus !== 'zug') return; if (waffe === 'eieruhr') return werfen({}); if (waffe === 'brett') { if (brettbau && welt.brett(figur, brettbau.x, brettbau.y, brettbau.winkel)) { waffe = letzte[figur.team] && welt.vorrat[figur.team][letzte[figur.team]] > 0 ? letzte[figur.team] : 'tomate'; knopfbild(); sage('Steht!', 'Jetzt noch werfen.', figur.team, 1.6); } return; }
    if (tippx !== null && modus === 'zug') werfen({ x: tippx }); };
  function pause(an) { if (modus === 'menue' || modus === 'ende') return; halt = an; taste.l = taste.r = false; $('kTon').textContent = Ton.mute ? 'Ton einschalten' : 'Ton ausschalten'; zeig(an ? 'pause' : null); }
  $('kPause').onclick = () => pause(true); $('kWeiter').onclick = () => pause(false); $('kTon').onclick = () => { Ton.um(); pause(true); }; $('kNeu').onclick = () => { halt = false; start(turnier); };
  $('kStart').onclick = () => { Ton.an(); start(); }; $('kNochmal').onclick = () => start(turnier >= 0 && sterne[turnier] && $('kNochmal').textContent === 'Nächste Stufe' ? turnier + 1 : turnier); $('kAnders').onclick = () => { const t = turnier >= 0; welt = null; menue(); if (t) turnierwahl(); };
  $('kTurnier').onclick = () => { Ton.an(); Ton.knopf(); turnierwahl(); }; $('kTZu').onclick = () => menue(); $('kSchnell').onclick = () => { schnell = !schnell; $('kSchnell').classList.toggle('an', schnell); $('kSchnell').setAttribute('aria-pressed', schnell); }; for (const b of document.querySelectorAll('[data-heim]')) b.onclick = () => Bande.home();
  Bande.onPause(an => { if (an) { halt = true; } else if (!$('pause').classList.contains('da')) halt = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  function windbild() { const w = welt.wind, l = Math.abs(w) * 22, d = Math.sign(w) || 1, x = 30 + d * l, x0 = 30 - d * l; $('windpfeil').setAttribute('d', l < 2 ? 'M27 12h6' : `M${x0} 12H${x}M${x - d * 7} 5l${d * 7} 7l${-d * 7} 7`); $('wind').setAttribute('aria-label', l < 2 ? 'Kein Wind' : 'Wind nach ' + (w > 0 ? 'rechts' : 'links') + ', Stärke ' + Math.round(Math.abs(w) * 10)); }

  // ---- Malen
  const schrift = (s, x, y, gr, f) => { g.font = `400 ${gr}px "Rammetto One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = f; g.fillText(s, x, y); };
  function male(dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); const kx = kam.x, ky = kam.y; if (ruettel > 0.2) { kam.x += (Math.random() - 0.5) * ruettel; kam.y += (Math.random() - 0.5) * ruettel; ruettel *= Math.exp(-dt * 9); }
    B.hintergrund(g, kam, vw, vh, zeit, welt.suppe, welt.karte); B.suppe(g, kam, vw, vh, zeit, welt.suppe, false, welt.karte);
    g.save(); g.translate(vw / 2, vh / 2); g.scale(kam.z, kam.z); g.translate(-kam.x, -kam.y);
    g.drawImage(boden.c, 0, 0, W, H);
    for (const k of welt.kisten) { if (!k.steht) { g.strokeStyle = '#2b114590'; g.lineWidth = 1.2; g.beginPath(); for (let i = -4; i <= 4; i++) { g.moveTo(k.x, k.y - 30); g.lineTo(k.x + i * 5, k.y - 50 + Math.abs(i) * 2.4); } g.moveTo(k.x, k.y - 30); g.lineTo(k.x, k.y - 8); g.stroke(); g.fillStyle = '#fff'; for (let i = -4; i <= 4; i++) { g.beginPath(); g.arc(k.x + i * 5, k.y - 51 + Math.abs(i) * 2.4, 3.4, 0, TAU); g.fill(); } }
      B.pfad(g, '#fff6e6', q => q.arc(k.x, k.y, 14, 0, TAU)); g.save(); g.translate(k.x, k.y); const s = k.was === 'melone' ? 0.75 : 0.9; g.scale(s, s); B.DING[k.was](g); g.restore(); }
    for (const q of welt.glaeser) { g.save(); g.translate(q.x, q.y); B.glas(g, zeit + q.x, q.lunte); g.restore(); }
    for (const q of welt.glut) { const s = (1 + Math.sin(zeit * 19 + q.x) * 0.25) * mig(1, (3 - q.t) * 2); for (const [r, f] of [[8, '#ff5a1f'], [4.6, '#ffc93d']]) B.pfad(g, f, p => { p.moveTo(q.x - r, q.y + 2); p.quadraticCurveTo(q.x - r, q.y - r, q.x, q.y - r * 2.1 * s); p.quadraticCurveTo(q.x + r, q.y - r, q.x + r, q.y + 2); p.closePath(); }); if (Math.random() < 0.02) Ton.brutzel(); }
    if (brettbau) { g.fillStyle = '#ffffff28'; g.beginPath(); g.arc(figur.x, figur.y, BRETT.weit, 0, TAU); g.fill(); g.save(); g.translate(brettbau.x, brettbau.y); g.rotate(brettbau.winkel); g.globalAlpha = brettbau.ok ? 0.95 : 0.35; B.brett(g); g.restore(); }
    const dran = figur && (modus === 'zug' || modus === 'bereit');
    for (const f of welt.figs) {
      if (f.tot) continue; g.save(); g.translate(f.x, f.y); const ich = f === figur && dran; if (f.luft) g.rotate(mag(-0.7, mig(0.7, f.vx / 500)));
      B.gemuese(g, f.team, { blick: f.blick, aua: f.aua > 0 || f.hp <= 0, schritt: f.schritt, luft: f.luft, winkel: ich && ziel ? ziel.winkel : null, zeit, id: f.id, schwach: f.hp < 35 });
      if (ich && WAFFE[waffe].modus !== 'tipp' && waffe !== 'brett') { const w = ziel ? ziel.winkel : f.blick > 0 ? -0.5 : Math.PI + 0.5, r = ziel ? 19 - ziel.kraft * 6 : 17; g.translate(Math.cos(w) * r, Math.sin(w) * r); g.rotate(waffe === 'moehre' || waffe === 'nudelholz' ? w : 0); const s = waffe === 'melone' ? 0.8 : 0.95; g.scale(s, s); B.DING[waffe](g); } g.restore();
    }
    for (const s of welt.shots) { if (s.warte > 0) continue; g.save(); g.translate(s.x, s.y); g.rotate(s.id === 'moehre' ? Math.atan2(s.vy, s.vx) : s.t * (s.vx > 0 ? 7 : -7) * (Math.hypot(s.vx, s.vy) > 20 ? 1 : 0)); B.DING[s.id](g); g.restore(); if (WAFFE[s.id] && WAFFE[s.id].zeit) schrift(mag(1, Math.ceil(WAFFE[s.id].zeit - s.t)), s.x, s.y - 22, 17, B.INK); if (Math.random() < 0.5 && !(WAFFE[s.id] && WAFFE[s.id].zeit)) teile.push({ x: s.x, y: s.y, vx: 0, vy: 0, r: 3, t: 0, d: 0.4, f: '#ffffffb0', leicht: true }); }
    if (ziel && figur && WAFFE[waffe].modus === 'ziel') bahn(); if (ziel && figur && WAFFE[waffe].modus === 'nah') { g.fillStyle = '#ffffff90'; g.beginPath(); g.moveTo(figur.x, figur.y); g.arc(figur.x, figur.y, 58, ziel.winkel - 1.1, ziel.winkel + 1.1); g.fill(); }
    if (tippx !== null) { g.fillStyle = B.FARBE[figur.team]; g.globalAlpha = 0.2; g.fillRect(tippx - 90, -400, 180, welt.suppe + 400); g.globalAlpha = 1; for (let i = 0; i < 3; i++) { const y = 60 + i * 34 + (zeit * 40 % 34); g.beginPath(); g.moveTo(tippx - 22, y); g.lineTo(tippx + 22, y); g.lineTo(tippx, y + 20); g.fill(); } }
    teile = teile.filter(p => { p.t += dt; const a = p.t / p.d; if (a >= 1) return false;
      if (p.art === 'ring') { g.globalAlpha = 1 - a; g.fillStyle = p.f; g.beginPath(); g.arc(p.x, p.y, p.r * (0.5 + 0.6 * Math.sqrt(a)), 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, p.r * 0.7 * (1 - a), 0, TAU); g.fill(); g.globalAlpha = 1; return true; }
      if (p.art === 'schwung') { const w = p.w + (a - 0.5) * 2.4 * (Math.cos(p.w) < 0 ? -1 : 1); g.save(); g.translate(p.f0.x + Math.cos(w) * 30, p.f0.y + Math.sin(w) * 30); g.rotate(w); g.scale(1.6, 1.6); B.DING.nudelholz(g); g.restore(); return true; }
      if (!p.leicht) p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.fillStyle = p.f; g.beginPath(); g.arc(p.x, p.y, p.r * (1 - a), 0, TAU); g.fill(); return true; });
    g.restore(); B.suppe(g, kam, vw, vh, zeit, welt.suppe, true, welt.karte);
    // Beschriftung in fester Bildschirmgröße
    if (modus !== 'menue') for (const f of welt.figs) { if (f.tot) continue; const [x, y] = aufBild(f.x, f.y - 24), ich = f === figur && dran; if (x < -20 || x > vw + 20 || y < -60) continue; const s = String(f.hp), b = 14 + s.length * 9; g.fillStyle = B.FARBE[f.team]; g.beginPath(); g.roundRect(x - b / 2, y - 20, b, 19, 9.5); g.fill(); g.font = '700 14px Rubik, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = SCHRIFT[f.team]; g.fillText(s, x, y - 10);
      if (ich && !ziel) { const h = y - 28 - Math.abs(Math.sin(zeit * 4)) * 8; g.fillStyle = B.INK; g.beginPath(); g.moveTo(x - 9, h - 12); g.lineTo(x + 9, h - 12); g.lineTo(x, h); g.fill(); } }
    if (spruch) { spruch.t += dt; const f = spruch.f; if (spruch.t > 1.9 || f.tot) spruch = null; else { const [x, y] = aufBild(f.x, f.y - 24); g.font = '700 15px Rubik, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const b = g.measureText(spruch.s).width + 24, bx = mag(b / 2 + 6, mig(vw - b / 2 - 6, x)), h = y - 54, q = mig(1, spruch.t * 8); g.save(); g.translate(x, y - 26); g.scale(q, q); g.translate(-x, -y + 26); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(bx - b / 2, h - 16, b, 32, 16); g.moveTo(x - 7, h + 14); g.lineTo(x, h + 26); g.lineTo(x + 7, h + 14); g.fill(); g.fillStyle = B.INK; g.fillText(spruch.s, bx, h); g.restore(); } }
    zahlen = zahlen.filter(n => { n.t += dt; if (n.t > 1.1) return false; const [x, y] = aufBild(n.x, n.y), q = mag(0, n.t); g.globalAlpha = mig(1, (1.1 - q) * 3); g.font = '400 25px "Rammetto One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#fff6e6'; g.strokeText(n.s, x, y - 16 - q * 34); g.fillStyle = B.DUNKEL[n.team]; g.fillText(n.s, x, y - 16 - q * 34); g.globalAlpha = 1; return true; });
    if (modus !== 'menue' && modus !== 'ende') for (const f of welt.figs) { if (f.tot) continue; const [x, y] = aufBild(f.x, f.y); if (x > -6 && x < vw + 6) continue; const li = x < 0, px = li ? 7 : vw - 7, py = mag(80, mig(vh - 110, y)), d = li ? 1 : -1; g.fillStyle = B.FARBE[f.team]; g.beginPath(); g.moveTo(px, py); g.lineTo(px + d * 11, py - 8); g.lineTo(px + d * 11, py + 8); g.fill(); }
    kam.x = kx; kam.y = ky;
  }
  function bahn() { // nur der Anfang der Bahn, der Rest ist Gefühl
    const s = welt.schuss(figur, waffe, ziel.winkel, ziel.kraft), f = B.FARBE[figur.team]; if (!ziel.bot) for (let i = 1; i <= 36; i++) { if (welt.fliege(s)) break; if (i % 4 === 0) { g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x, s.y, 7 - i * 0.08, 0, TAU); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(s.x, s.y, 4.8 - i * 0.055, 0, TAU); g.fill(); } }
    const a = wurfAlt[figur.id]; if (a && !ziel.bot) { g.strokeStyle = '#ffffffc0'; g.lineWidth = 3; g.lineCap = 'round'; const c = Math.cos(a.winkel), n = Math.sin(a.winkel); g.beginPath(); g.moveTo(figur.x + c * 40, figur.y + n * 40); g.lineTo(figur.x + c * (46 + a.kraft * 60), figur.y + n * (46 + a.kraft * 60)); g.stroke(); } // so ging der letzte Wurf
    g.strokeStyle = '#2b114530'; g.lineWidth = 6; g.beginPath(); g.arc(figur.x, figur.y, 32, -Math.PI / 2, Math.PI * 1.5); g.stroke(); g.strokeStyle = f; g.lineCap = 'round'; g.beginPath(); g.arc(figur.x, figur.y, 32, -Math.PI / 2, -Math.PI / 2 + TAU * ziel.kraft); g.stroke();
  }

  let vorher = 0, rest = 0;
  function bild(t) {
    requestAnimationFrame(bild); const dt = mig(0.05, (t - vorher) / 1000 || 0); vorher = t; if (halt) return; zeit += dt; rest += dt * Spiel.tempo * (schnell && figur && !mensch() ? 3 : 1); while (rest >= DT) { rest -= DT; tick(); }
    if (sagT > 0 && (sagT -= dt) <= 0) sage(); if (modus === 'zug' && mensch()) { const u = String(mag(0, Math.ceil(uhr))); if ($('uhr').textContent !== u) { $('uhr').textContent = u; $('uhr').classList.toggle('knapp', uhr < 6); } }
    kamera(dt); male(dt);
  }
  window.Spiel = { start, wahl, kam, tempo: 1, aufBild, weit, get welt() { return welt; }, get modus() { return modus; }, get figur() { return figur; }, TURNIER, get sitze() { return sitze; }, get mensch() { return mensch(); }, get zugNr() { return zugNr; } };
  sitzwahl(); groesse(); menue(); requestAnimationFrame(bild);
})();
