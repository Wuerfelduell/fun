/* Heiße Kartoffel: Tisch, Eingabe und Ablauf. Die Regeln stehen in engine.js. */
(() => {
  const R = window.Regeln, $ = (q, e = document) => e.querySelector(q);
  const tisch = $('#tisch'), luft = $('#luft'), ansage = $('#ansage'), blatt = $('#blatt'), menue = $('#menue');
  const FARBE = Bande.colors, NAME = Bande.names;
  const DUNKEL = ['#8c1431', '#173793', '#a86200', '#075f3c'], KANTE = ['#b81f33', '#1746bd', '#cf8d00', '#0a7d49'], SCHRIFT = ['#fff', '#fff', '#2b1145', '#2b1145'];
  const TICK = [.6, .42, .27, .14];

  let menschen = Bande.players, bots = 0, s = null, felder = [], anker = [], teile = new Map();
  let bereit = new Set(), warten = null, pause = false, zuletzt = 0;

  const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem('kartoffel.' + k)) ?? sonst; } catch (e) { return sonst; } };
  const merke = (k, v) => { try { localStorage.setItem('kartoffel.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } };
  const koennen = () => menschen === 1 ? Math.min(1, .2 + lies('serie', 0) * .15) : .6;

  /* ---------- Tisch aufbauen ---------- */

  /** Wer sitzt wo: Rasterflächen je Spieler und wer von oben auf das Handy schaut. */
  function sitze(h, b) {
    const n = h + b, bot = (i) => String.fromCharCode(97 + i);
    if (h === 1) return { raster: `"${Array.from({ length: b }, (_, k) => bot(k + 1)).join(' ')}" 32fr "${'a '.repeat(b)}" 68fr`, oben: [] };
    if (h === 2) {
      if (!b) return { raster: '"b" 1fr "a" 1fr', oben: [1] };
      return { raster: `"${'b '.repeat(b)}" 38fr "${b === 2 ? 'c d' : 'c'}" 24fr "${'a '.repeat(b)}" 38fr`, oben: [1] };
    }
    if (n === 3) return { raster: '"c c" 1fr "a b" 1fr', oben: [2] };
    return { raster: '"d c" 1fr "a b" 1fr', oben: h === 3 ? [2] : [2, 3] };
  }

  function aufbauen() {
    const n = menschen + bots, { raster, oben } = sitze(menschen, bots);
    s = R.neu(Array.from({ length: n }, (_, i) => i >= menschen));
    tisch.style.gridTemplate = raster;
    tisch.style.gridAutoColumns = '1fr';
    tisch.innerHTML = s.spieler.map((p, i) => `<section class="feld${p.bot ? ' bot' : ''}${oben.includes(i) ? ' kopf' : ''}" aria-label="${NAME[i]}" style="grid-area:${String.fromCharCode(97 + i)};--c:${FARBE[i]};--d:${DUNKEL[i]};--s:${SCHRIFT[i]}">
      <div class="figur">${fingerBild(i)}</div>
      <div class="pult"><div class="herzen"></div>${p.bot ? '' : '<div class="ziele"></div>'}</div>
      ${p.bot ? '' : `<button class="karte"><b>${menschen === 1 ? 'Achtung, heiß!' : NAME[i]}</b><p>Tipp auf ein Gesicht: Die Kartoffel fliegt dorthin.</p><p>Je länger du sie hältst, desto länger klebt sie beim Nächsten.</p><i>Bereit</i></button>`}
    </section>`).join('');
    felder = [...tisch.children];
    luft.innerHTML = ''; $('#patsch')?.remove(); teile.clear(); Brei.leer(); bereit.clear(); warten = null; ansage.hidden = true;
    messen();
    s.spieler.forEach((p, i) => { herzen(i); if (!p.bot) { ziele(i); $('.karte', felder[i]).onclick = (e) => melden(i, e.currentTarget); } });
    menue.hidden = false; blatt.hidden = true; pause = false;
  }

  /** Wo die Kartoffel bei jedem liegt: oben auf der Fingerkuppe. */
  function messen() {
    if (!felder.length) return;
    anker = felder.map((f) => {
      const r = $('.figur', f).getBoundingClientRect(), kopf = f.classList.contains('kopf');
      const g = r.width * 1.06, mitte = f.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: kopf ? r.bottom + g * .36 : r.top - g * .36, g, dreh: kopf ? 180 : 0, mx: mitte.left + mitte.width / 2, my: mitte.top + mitte.height / 2 };
    });
    const a = felder[0].getBoundingClientRect(), eck = menschen > 2;
    menue.style.left = (eck ? innerWidth / 2 : a.right - 32) + 'px';
    menue.style.top = (eck ? a.top - 4 : a.top + 32) + 'px';
  }

  function herzen(i, weg) {
    const h = s.spieler[i].herzen;
    $('.herzen', felder[i]).innerHTML = Array.from({ length: R.HERZEN }, (_, k) => herz.replace('<svg', `<svg class="${k < h ? 'da' : weg && k === h ? 'weg' : ''}"`)).join('');
    $('.herzen', felder[i]).setAttribute('aria-label', `${h} Herzen`);
  }

  /** Die Knöpfe liegen so, wie die anderen aus Sicht des Spielers um den Tisch sitzen. */
  function ziele(i) {
    const box = $('.ziele', felder[i]), ich = anker[i], v = ich.dreh ? -1 : 1;
    const reihe = s.spieler.map((_, j) => j).filter((j) => j !== i)
      .map((j) => ({ j, w: Math.atan2(Math.max(1, (ich.my - anker[j].my) * v), (ich.mx - anker[j].mx) * v) })).sort((a, b) => a.w - b.w);
    box.innerHTML = reihe.map(({ j }) => `<button class="ziel" data-j="${j}" aria-label="Zu ${NAME[j]} werfen" style="--z:${KANTE[j]};--zd:${DUNKEL[j]}">${finger(j)}</button>`).join('');
    for (const b of box.children) {
      const wirf = () => tippen(i, Number(b.dataset.j));
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); wirf(); });
      b.addEventListener('click', (e) => { if (e.detail === 0) wirf(); });   // Tastatur
    }
  }

  /* ---------- Ablauf ---------- */

  function melden(i, karte) {
    if (bereit.has(i)) return;
    bereit.add(i); karte.classList.add('ja'); Ton.wecke(); Ton.spiel('bereit');
    if (bereit.size === menschen) spaeter(.45, naechste);
  }
  const spaeter = (t, fn) => { warten = { t, fn }; };

  function naechste() {
    luft.innerHTML = ''; $('#patsch')?.remove(); teile.clear();
    felder.forEach((f) => f.classList.remove('getroffen'));
    R.runde(s);
    const art = R.SORTEN[s.sorte], text = art.name ? `<b>${art.name}</b>${art.text}` : `<b>${s.runde === 1 ? 'Los geht’s!' : `Runde ${s.runde}`}</b>`;
    ansage.innerHTML = `<div>${text}</div>` + (menschen > 1 ? `<div aria-hidden="true">${text}</div>` : '');
    ansage.hidden = false; Ton.spiel('los');
    spaeter(art.name ? 2.1 : 1.1, () => { ansage.hidden = true; s.kartoffeln.forEach(zeigen); R.los(s); Ton.spiel('wurf', 0); });
  }

  function zeigen(k) {
    const e = document.createElement('div');
    e.className = 'kart flug s0';
    e.innerHTML = `<svg class="ring" viewBox="0 0 152 152"><circle class="bahn" cx="76" cy="76" r="70"/><circle class="wert" cx="76" cy="76" r="70" pathLength="1" stroke-dasharray="0 2"/></svg><div class="leib">${kartoffelBild(s.sorte)}</div>`;
    luft.append(e);
    teile.set(k, { e, wert: $('.wert', e), tick: .3, tack: false, plan: null, von: { x: innerWidth / 2, y: innerHeight / 2, g: 150, dreh: 0 } });
  }

  function tippen(i, j) {
    if (pause || !s) return;
    const meine = s.kartoffeln.filter((k) => k.bei === i && k.lage === 'frei').sort((a, b) => b.t - a.t)[0];
    if (R.werfen(s, i, j) === 'geworfen') flieg(meine, i);
    faerben();
  }
  function flieg(k, i) {
    const t = teile.get(k);
    t.von = { ...ort(k, i) }; t.plan = null;
    Ton.spiel('wurf', k.ladung); if (!s.spieler[i].bot) Ton.brumm(12);
  }

  /** Klassen an Feldern und Kartoffeln nachziehen, nur wenn sich die Lage geändert hat. */
  function faerben() {
    felder.forEach((f, i) => {
      const hier = s.laeuft ? s.kartoffeln.filter((k) => k.bei === i && k.lage !== 'flug') : [];
      const stufe = s.sorte === 'still' ? 0 : Math.max(0, ...hier.map((k) => k.stufe));
      f.classList.toggle('haelt', hier.length > 0);
      f.classList.toggle('darf', hier.some((k) => k.lage === 'frei'));
      f.classList.toggle('s2', hier.length > 0 && stufe === 2);
      f.classList.toggle('s3', hier.length > 0 && stufe === 3);
      const w = hier.find((k) => k.wunsch !== null);
      for (const b of f.querySelectorAll('.ziel')) b.classList.toggle('wunsch', !!w && w.wunsch === Number(b.dataset.j));
    });
    for (const [k, t] of teile) t.e.className = `kart ${k.lage} s${s.sorte === 'still' ? 0 : k.stufe} ${s.sorte}`;
  }

  /** Lage einer ruhenden Kartoffel; zwei beim selben Spieler liegen nebeneinander. */
  function ort(k, i) {
    const a = anker[i], zwei = s.kartoffeln.length > 1 && s.kartoffeln.every((q) => q.bei === i);
    return zwei ? { ...a, x: a.x + (k.nr ? .42 : -.42) * a.g, g: a.g * .78 } : a;
  }

  function malen(k, t) {
    let o = ort(k, k.bei), x = o.x, y = o.y, g = o.g, dreh = o.dreh;
    if (k.lage === 'flug') {
      const p = Math.min(1, k.t / R.FLUG), q = p * p * (3 - 2 * p) * .4 + p * .6, v = t.von;
      x = v.x + (o.x - v.x) * q; y = v.y + (o.y - v.y) * q;
      g = (v.g + (o.g - v.g) * q) * (1 + .5 * Math.sin(p * Math.PI));
      dreh = v.dreh + (o.dreh + 360 - v.dreh) * q;
    }
    t.e.style.transform = `translate(${x}px,${y}px) rotate(${dreh}deg) scale(${g / 120})`;
    if (k.lage === 'flug') return;
    const wert = k.lage === 'klebt' ? 1 - k.t / k.kleb : k.ladung;
    t.wert.style.strokeDasharray = `${wert <= .01 ? 0 : wert} 2`;
    t.wert.style.opacity = wert <= .01 ? 0 : 1;
    if (k.lage === 'frei' && k.ladung === 1 && !t.voll) { t.voll = true; if (!s.spieler[k.bei].bot) Ton.spiel('voll'); }
    t.e.classList.toggle('voll', !!t.voll);
  }

  function ereignis(e) {
    const t = e.k && teile.get(e.k), mensch = e.i !== undefined && !s.spieler[e.i].bot;
    if (e.art === 'fang') { t.voll = false; Ton.spiel('fang'); if (mensch) Ton.brumm(25); }
    if (e.art === 'frei') { if (mensch) Ton.spiel('frei'); else t.plan = R.botZug(s, e.k, koennen()); }
    if (e.art === 'wurf') flieg(e.k, e.i);
    if (e.art === 'knall') knall(e);
  }

  function knall({ i, k, raus }) {
    const a = ort(k, i), f = felder[i], hoch = a.dreh ? -1 : 1;
    for (const { e } of teile.values()) e.remove();
    teile.clear();
    Brei.knall(a.x, a.y, hoch);
    $('#patsch')?.remove();
    const w = document.createElement('div'); w.id = 'patsch'; w.innerHTML = '<span></span>'; document.body.append(w); $('span', w).textContent = raus ? 'Püree!' : 'Patsch!';
    const breite = f.getBoundingClientRect().width, gr = Math.min(1.5, breite * 1.05 / w.offsetWidth);
    const x = Math.max(w.offsetWidth * gr / 2 + 4, Math.min(innerWidth - w.offsetWidth * gr / 2 - 4, a.x));
    w.style.transform = `translate(${x}px,${a.y}px) rotate(${a.dreh}deg) scale(${gr}) translate(-50%,-50%)`;
    document.body.classList.remove('beben'); void document.body.offsetWidth; document.body.classList.add('beben');
    f.classList.add('getroffen'); herzen(i, true);
    Ton.spiel('knall'); Ton.brumm([90, 40, 180]);
    if (raus) { f.classList.add('raus'); Ton.spiel('raus'); if (!s.spieler[i].bot) pustePult(i); felder.forEach((x) => $(`.ziel[data-j="${i}"]`, x)?.classList.add('leer')); }
    const menschDa = s.spieler.some((p) => !p.bot && p.herzen > 0);
    spaeter(s.ende !== null || !menschDa ? 1.9 : 1.6, s.ende !== null || !menschDa ? schluss : () => { felder.forEach((x) => { const b = $('.pusten', x); if (b) b.disabled = false; }); naechste(); });
  }

  /** Wer raus ist, bekommt statt der Wurfknöpfe einen Knopf zum Anheizen. */
  function pustePult(i) {
    $('.ziele', felder[i]).innerHTML = '<button class="pusten">Glut anpusten</button>';
    const b = $('.pusten', felder[i]);
    b.addEventListener('click', () => {
      if (pause || !R.pusten(s, i)) return;
      b.disabled = true; Ton.spiel('puste');
      for (const k of s.kartoffeln) { const o = ort(k, k.bei); Brei.puste(o.x, o.y); }
    });
  }

  /* ---------- Blätter ---------- */

  const zeige = (klasse, html, stil = '') => { blatt.className = klasse; blatt.style.cssText = stil; blatt.innerHTML = html; blatt.hidden = false; };
  const alleSpiele = () => { $('.heim', blatt).onclick = () => Bande.home(); };

  function start() {
    menue.hidden = true;
    zeige('', `<div class="deko"><svg class="stern" viewBox="0 0 200 200"><path d="M100 4l18 42 34-31-2 46 46-6-28 36 32 21-41 14 18 43-44-13-3 42-30-32-30 32-3-42-44 13 18-43L0 112l32-21L4 55l46 6-2-46 34 31z" fill="#ffd84a"/></svg><div class="kart s3"><div class="leib">${kartoffelBild()}</div></div></div><h1>Heiße Kartoffel</h1><p>Sie tickt. Wirf sie weiter, bevor sie bei dir knallt. Wie viele spielen mit?</p>
      <div class="leute">${[1, 2, 3, 4].map((n) => `<button data-n="${n}" aria-label="${n} ${n === 1 ? 'Mensch' : 'Leute'}">${n}<i>${FARBE.slice(0, n).map((c) => `<u style="--p:${c}"></u>`).join('')}</i></button>`).join('')}</div><button class="gross heim">Alle Spiele</button>`);
    for (const b of blatt.querySelectorAll('[data-n]')) b.onclick = () => { menschen = Number(b.dataset.n); bots = menschen === 1 ? 3 : 0; aufbauen(); };
    alleSpiele();
  }

  function anhalten() {
    if (pause || !s || !blatt.hidden) return;
    pause = true;
    let neueBots = bots;
    const wahl = [0, 1, 2, 3].filter((b) => b + menschen <= 4 && b + menschen > 1);
    zeige('pause', `<h1>Pause</h1>
      <p>Tipp auf ein Gesicht, um ihm die Kartoffel zuzuwerfen. Der weiße Ring lädt den Wurf auf: Je voller, desto länger klebt sie beim Nächsten. Knallt sie bei dir, ist ein Herz weg.</p>
      ${wahl.length > 1 ? `<div class="wahl">Bots<span>${wahl.map((b) => `<button data-b="${b}" aria-pressed="${b === bots}">${b}</button>`).join('')}</span></div>` : ''}
      <div class="wahl">Ton<span><button data-t="1" aria-pressed="${Ton.an}">An</button><button data-t="0" aria-pressed="${!Ton.an}">Aus</button></span></div>
      <button class="gross haupt">Weiter</button><button class="gross neu">Neu starten</button><button class="gross heim">Alle Spiele</button>`);
    const druck = (gruppe, b) => blatt.querySelectorAll(`[data-${gruppe}]`).forEach((x) => x.setAttribute('aria-pressed', x === b));
    for (const b of blatt.querySelectorAll('[data-b]')) b.onclick = () => { neueBots = Number(b.dataset.b); druck('b', b); $('.haupt', blatt).hidden = neueBots !== bots; };
    for (const b of blatt.querySelectorAll('[data-t]')) b.onclick = () => { Ton.setze(b.dataset.t === '1'); druck('t', b); };
    $('.haupt', blatt).onclick = () => { blatt.hidden = true; pause = false; };
    $('.neu', blatt).onclick = () => { bots = neueBots; aufbauen(); };
    alleSpiele();
  }

  function schluss() {
    const i = s.ende, mensch = i !== null && !s.spieler[i].bot, allein = menschen === 1;
    let titel, text = '';
    if (mensch) {
      Bande.win(i); Ton.spiel('sieg');
      titel = allein ? 'Gewonnen!' : `${NAME[i]} gewinnt!`;
      const h = s.spieler[i].herzen; text = h === R.HERZEN ? 'Und das ohne einen einzigen Knall.' : `Mit ${h === 1 ? 'nur einem Herz' : `${h} Herzen`} übrig.`;
      if (allein) { const n = lies('serie', 0) + 1; merke('serie', n); text += n === 1 ? ' Die Bots werden jetzt besser.' : ` ${n} Siege am Stück, die Bots werden besser.`; }
    } else {
      const n = lies('serie', 0);
      titel = 'Alles Püree!';
      text = !allein ? 'Diesmal haben die Bots gewonnen.' : n ? `Deine Serie endet bei ${n} ${n === 1 ? 'Sieg' : 'Siegen'}.` : 'Diesmal waren die Bots schneller.';
      if (allein) merke('serie', 0);
    }
    menue.hidden = true; luft.innerHTML = ''; $('#patsch')?.remove();
    zeige('', `<h1>${titel}</h1><p>${text}</p><button class="gross haupt">Nochmal</button><button class="gross heim">Alle Spiele</button>
      <div class="sieger">${mensch ? finger(i, { rings: 1, fresh: true }) : `<div class="getroffen">${fingerBild(0)}</div>`}</div>`,
    mensch ? `--b:${DUNKEL[i]};--bs:#fff` : '');
    $('.haupt', blatt).onclick = () => { aufbauen(); felder.forEach((f, j) => { const k = $('.karte', f); if (k) melden(j, k); }); };
    alleSpiele();
  }

  /* ---------- Takt ---------- */

  function takt(jetzt) {
    requestAnimationFrame(takt);
    const dt = Math.min(.05, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
    if (pause || !s) return;
    Brei.schritt(dt);
    if (warten && (warten.t -= dt) <= 0) { const { fn } = warten; warten = null; fn(); }
    if (!s.laeuft) return;
    const was = R.schritt(s, dt);
    was.forEach(ereignis);
    let wurf = false;
    for (const [k, t] of teile) {
      if (t.plan !== null && k.lage === 'frei' && k.t >= t.plan) { const i = k.bei; if (R.werfen(s, i, R.botZiel(s, i, k)) === 'geworfen') { flieg(k, i); wurf = true; } }
      malen(k, t);
      if (k.lage === 'flug') continue;
      const stufe = s.sorte === 'still' ? 0 : k.stufe;
      if ((t.tick -= dt) <= 0) {
        t.tick = TICK[stufe]; t.tack = !t.tack; Ton.spiel(t.tack ? 'tick' : 'tack', stufe);
        const l = $('.leib', t.e); l.getAnimations().forEach((a) => a.cancel());
        l.animate([{}, { transform: 'scale(1.1,.93)' }, {}], 120);
      }
    }
    if (was.length || wurf) faerben();
  }

  menue.onclick = anhalten;
  Bande.onPause((an) => { if (blatt.hidden || !blatt.classList.contains('pause')) pause = an; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) anhalten(); });
  addEventListener('resize', messen);
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  window.Kartoffel = { get stand() { return s; }, tippen };   // für test/browser.js

  if (menschen) { bots = menschen === 1 ? 3 : 0; aufbauen(); } else start();
  requestAnimationFrame((t) => { zuletzt = t; takt(t); });
})();
