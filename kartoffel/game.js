/* Heiße Kartoffel: Tisch, Eingabe und Ablauf. Die Regeln stehen in engine.js. */
(() => {
  const R = window.Regeln, $ = (q, e = document) => e.querySelector(q);
  const tisch = $('#tisch'), luft = $('#luft'), ansage = $('#ansage'), blatt = $('#blatt'), menue = $('#menue');
  const FARBE = Bande.colors, NAME = Bande.names;
  const DUNKEL = ['#8c1431', '#173793', '#a86200', '#075f3c', '#96306f', '#1b6d79'], KANTE = ['#b81f33', '#1746bd', '#cf8d00', '#0a7d49', '#d14d9b', '#3aaeba'], SCHRIFT = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'];
  const REGELN = '<p>Tipp auf ein Gesicht, dann fliegt sie hin.</p><p>Voller Ring: Sie klebt beim Nächsten länger.</p><p>Klebt sie bei dir, tipp ganz schnell!</p>';
  const REGELN_KURZ = '<p>Tipp auf ein Gesicht und wirf. Klebt sie, tipp ganz schnell!</p>';
  const TICK = [.6, .42, .27, .14];

  let menschen = Bande.players, bots = 0, stufe = 0, laenge = 3, s = null, felder = [], anker = [], teile = new Map();
  let bereit = new Set(), warten = null, pause = false, zuletzt = 0;

  const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem('kartoffel.' + k)) ?? sonst; } catch (e) { return sonst; } };
  const merke = (k, v) => { try { localStorage.setItem('kartoffel.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } };
  const allein = () => menschen === 1;
  /** Ab fünf Leuten sitzen alle an den langen Kanten, die Felder liegen quer. */
  const viele = () => menschen > 4;
  const laengen = () => viele() ? [2, 3] : [2, 3, 5];
  const koennen = () => allein() ? STUFEN[stufe].koennen : .6;
  const offen = () => Math.min(STUFEN.length - 1, Math.max(0, lies('offen', 0)));

  /* ---------- Tisch aufbauen ---------- */

  /** Wer sitzt wo: Rasterflächen je Spieler und um wie viel Grad sein Feld gedreht ist (0: unten, 90: links, 180: oben, 270: rechts). */
  function sitze(h, b) {
    const n = h + b, bot = (i) => String.fromCharCode(97 + i);
    if (h === 6) return { raster: '"a f" 1fr "b e" 1fr "c d" 1fr', dreh: [90, 90, 90, 270, 270, 270] };
    if (h === 5) return { raster: '"a e" 1fr "a e" 1fr "b e" 1fr "b d" 1fr "c d" 1fr "c d" 1fr', dreh: [90, 90, 90, 270, 270] };
    if (h === 1) return { raster: `"${Array.from({ length: b }, (_, k) => bot(k + 1)).join(' ')}" 32fr "${'a '.repeat(b)}" 68fr`, dreh: [] };
    if (h === 2) {
      if (!b) return { raster: '"b" 1fr "a" 1fr', dreh: [0, 180] };
      return { raster: `"${'b '.repeat(b)}" 38fr "${b === 2 ? 'c d' : 'c'}" 24fr "${'a '.repeat(b)}" 38fr`, dreh: [0, 180] };
    }
    if (n === 3) return { raster: '"c c" 1fr "a b" 1fr', dreh: [0, 0, 180] };
    return { raster: '"d c" 1fr "a b" 1fr', dreh: h === 3 ? [0, 0, 180] : [0, 0, 180, 180] };
  }

  function aufbauen() {
    const l = allein() ? STUFEN[stufe] : null;
    if (l) bots = l.bots;
    const n = menschen + bots, { raster, dreh } = sitze(menschen, bots);
    s = R.neu(Array.from({ length: n }, (_, i) => i >= menschen), l
      ? { herzen: [3, ...Array(bots).fill(l.herzen)], sorten: l.sorten, immer: l.immer, ab: l.immer ? 1 : 3 }
      : { herzen: laenge });
    tisch.className = viele() ? 'viele' : '';
    tisch.style.gridTemplate = raster;
    tisch.style.gridAutoColumns = '1fr';
    tisch.innerHTML = s.spieler.map((p, i) => `<div class="platz" style="grid-area:${String.fromCharCode(97 + i)}"><section class="feld${p.bot ? ' bot' : ''}" data-dreh="${dreh[i] || 0}" aria-label="${NAME[i]}" style="--dreh:${dreh[i] || 0}deg;--c:${FARBE[i]};--d:${DUNKEL[i]};--s:${SCHRIFT[i]}">
      <div class="figur">${fingerBild(i)}</div>
      <div class="pult"><div class="herzen"></div>${p.bot ? '' : '<div class="ziele"></div>'}</div>${l && stufe === 0 && !p.bot ? '<div class="tipp"></div>' : ''}
      ${p.bot ? '' : `<button class="karte">${l ? `<b>${l.name}</b><p>${l.endlos ? 'Endlos' : `Stufe ${stufe + 1} von ${STUFEN.length - 1}`}: ${l.text}</p>` : `<b>${NAME[i]}</b>`}${viele() ? REGELN_KURZ : !l || stufe < 2 ? REGELN : ''}<i>Bereit</i></button>`}
    </section></div>`).join('');
    felder = [...tisch.querySelectorAll('.feld')];
    luft.innerHTML = ''; $('#patsch')?.remove(); teile.clear(); Brei.leer(); bereit.clear(); warten = null; ansage.hidden = true;
    messen();
    s.spieler.forEach((p, i) => { herzen(i); if (!p.bot) { ziele(i); $('.karte', felder[i]).onclick = (e) => melden(i, e.currentTarget); } });
    menue.hidden = false; blatt.hidden = true; pause = false;
  }

  /** Wo die Kartoffel bei jedem liegt: oben auf der Fingerkuppe. */
  function messen() {
    if (!felder.length) return;
    anker = felder.map((f) => {
      const e = $('.figur', f), r = e.getBoundingClientRect(), m = f.getBoundingClientRect(), dreh = Number(f.dataset.dreh);
      const w = dreh * Math.PI / 180, hoch = { x: Math.round(Math.sin(w)), y: -Math.round(Math.cos(w)) }, rechts = { x: -hoch.y, y: hoch.x };
      const g = e.offsetWidth * 1.06, ab = e.offsetHeight / 2 + g * .36;
      return { x: r.left + r.width / 2 + hoch.x * ab, y: r.top + r.height / 2 + hoch.y * ab, g, dreh, hoch, rechts, mx: m.left + m.width / 2, my: m.top + m.height / 2 };
    });
    const a = felder[0].getBoundingClientRect(), eck = menschen > 2;
    menue.classList.toggle('klein', viele());
    menue.style.left = (eck ? innerWidth / 2 : a.right - 32) + 'px';
    menue.style.top = (menschen === 6 ? a.bottom + 3 : menschen === 5 ? innerHeight / 2 : eck ? a.top - 4 : a.top + 32) + 'px';
  }
  /** Ein Bildschirmvektor aus Sicht von Spieler i: x nach rechts, y von ihm weg. */
  const sicht = (i, x, y) => { const { hoch: h, rechts: q } = anker[i]; return { x: x * q.x + y * q.y, y: x * h.x + y * h.y }; };

  /** vorher: Stand vor dem Knall, die verlorenen Herzen platzen. */
  function herzen(i, vorher = 0) {
    const { herzen: h, max } = s.spieler[i];
    $('.herzen', felder[i]).innerHTML = Array.from({ length: max }, (_, k) => herz.replace('<svg', `<svg class="${k < h ? 'da' : k < vorher ? 'weg' : ''}"`)).join('');
    $('.herzen', felder[i]).setAttribute('aria-label', `${h} Herzen`);
  }

  /** Die Knöpfe liegen so, wie die anderen aus Sicht des Spielers um den Tisch sitzen. */
  function ziele(i) {
    const box = $('.ziele', felder[i]), ich = anker[i];
    const reihe = s.spieler.map((_, j) => j).filter((j) => j !== i).map((j) => {
      const p = sicht(i, anker[j].mx - ich.mx, anker[j].my - ich.my);
      return { j, ...p, w: Math.atan2(Math.max(1, p.y), -p.x) };
    }).sort((a, b) => a.w - b.w);
    const knopf = ({ j }) => `<button class="ziel" data-platz="${j}"></button>`;
    if (viele()) {   // Gegenüber liegen oben, die Nachbarn an ihrer Seite, der nächste unten
      const quer = reihe.filter((p) => p.y > 20).sort((a, b) => a.x - b.x), neben = reihe.filter((p) => p.y <= 20).sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
      box.innerHTML = `<div class="drueben">${quer.map(knopf).join('')}</div><div class="links">${neben.filter((p) => p.x < 0).map(knopf).join('')}</div><div class="rechts">${neben.filter((p) => p.x > 0).map(knopf).join('')}</div>`;
    } else box.innerHTML = reihe.map(knopf).join('');
    for (const b of box.querySelectorAll('.ziel')) {
      belegen(b, Number(b.dataset.platz));
      const wirf = () => tippen(i, Number(b.dataset.j));
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); wirf(); });
      b.addEventListener('click', (e) => { if (e.detail === 0) wirf(); });   // Tastatur
    }
  }
  function belegen(b, j) {
    b.classList.toggle('leer', !R.lebt(s, j));
    if (b.dataset.j === String(j)) return;
    b.dataset.j = j; b.setAttribute('aria-label', `Zu ${NAME[j]} werfen`);
    b.style.setProperty('--z', KANTE[j]); b.style.setProperty('--zd', DUNKEL[j]); b.innerHTML = finger(j);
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
    felder.forEach((f) => { f.classList.remove('getroffen'); for (const b of f.querySelectorAll('.ziel')) belegen(b, Number(b.dataset.platz)); });
    R.runde(s);
    const art = R.SORTEN[s.sorte], text = s.finale ? '<b>Finale!</b>Zwei Finger, zwei Herzen, kurze Schnur.' : art.name ? `<b>${art.name}</b>${art.text}` : `<b>${s.runde === 1 ? 'Los geht’s!' : `Runde ${s.runde}`}</b>${viele() && s.runde === 1 ? 'Ihr seid viele, also fliegen zwei.' : ''}`;
    ansage.className = viele() ? 'quer' : '';
    ansage.innerHTML = `<div>${text}</div>` + (menschen > 1 ? `<div aria-hidden="true">${text}</div>` : '');
    ansage.hidden = false; Ton.spiel('los');
    spaeter(s.finale || (art.name && !(s.immer && s.sorten.length === 1 && s.runde > 1)) ? 2.1 : 1.1, () => { ansage.hidden = true; s.kartoffeln.forEach(zeigen); R.los(s); Ton.spiel('wurf', 0); });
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
    const was = R.werfen(s, i, j);
    if (was === 'geworfen') flieg(meine, i);
    if (was === 'gerubbelt') rubbeln(i);
    faerben();
  }
  function rubbeln(i) {
    const k = s.kartoffeln.find((x) => x.bei === i && x.lage === 'klebt'), t = teile.get(k);
    $('.leib', t.e).animate([{ transform: 'rotate(-11deg)' }, { transform: 'rotate(9deg)' }, {}], 110);
    if (!s.spieler[i].bot) Ton.spiel('rubbel');
  }
  /** Ein Zuruf im Feld des Spielers, richtig herum für ihn. */
  function ruf(i, text) {
    const e = document.createElement('div'); e.className = 'ruf'; e.textContent = text;
    e.addEventListener('animationend', () => e.remove()); felder[i].append(e);
  }
  function flieg(k, i) {
    const t = teile.get(k);
    t.von = { ...ort(k, i) }; t.plan = null;
    if (k.perfekt) { ruf(i, 'Perfekt!'); Ton.spiel('perfekt'); }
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
    let a = anker[i]; const zwei = s.kartoffeln.length > 1 && s.kartoffeln.every((q) => q.bei === i);
    if (s.sorte === 'riese') a = { ...a, x: a.x + a.hoch.x * .1 * a.g, y: a.y + a.hoch.y * .1 * a.g, g: a.g * (viele() ? 1.12 : 1.28) };
    return zwei ? { ...a, x: a.x + a.rechts.x * (k.nr ? .42 : -.42) * a.g, y: a.y + a.rechts.y * (k.nr ? .42 : -.42) * a.g, g: a.g * .78 } : a;
  }

  function malen(k, t) {
    let o = ort(k, k.bei), x = o.x, y = o.y, g = o.g, dreh = o.dreh;
    if (k.lage === 'flug') {
      const p = Math.min(1, k.t / k.flug), q = p * p * (3 - 2 * p) * .4 + p * .6, v = t.von;
      x = v.x + (o.x - v.x) * q; y = v.y + (o.y - v.y) * q;
      g = (v.g + (o.g - v.g) * q) * (1 + .5 * Math.sin(p * Math.PI));
      dreh = v.dreh + (o.dreh + 360 - v.dreh) * q;
    }
    t.x = x; t.y = y;
    t.e.style.transform = `translate(${x}px,${y}px) rotate(${dreh}deg) scale(${g / 120})`;
    if (k.lage === 'flug') return;
    const wert = k.lage === 'klebt' ? 1 - k.t / k.kleb : k.ladung;
    t.wert.style.strokeDasharray = `${wert <= .01 ? 0 : wert} 2`;
    t.wert.style.opacity = wert <= .01 ? 0 : 1;
    if (k.lage === 'frei' && k.ladung === 1 && !t.voll) { t.voll = true; if (!s.spieler[k.bei].bot) Ton.spiel('voll'); }
    t.e.classList.toggle('perfekt', k.lage === 'frei' && k.t >= R.LADEN && k.t <= R.LADEN + R.PERFEKT);
  }

  /** Alle schauen der Kartoffel nach, die ihnen am nächsten ist. */
  function schauen() {
    felder.forEach((f, i) => {
      let dx = 0, dy = 0, nah = 1e9;
      for (const t of teile.values()) {
        const x = (t.x ?? anker[i].x) - anker[i].x, y = (t.y ?? anker[i].y) - anker[i].y, w = Math.hypot(x, y);
        if (w > 1 && w < nah) { nah = w; dx = x / w * 4; dy = y / w * 4; }
      }
      const v = sicht(i, dx, dy), st = f.style;
      st.setProperty('--px', v.x.toFixed(1) + 'px'); st.setProperty('--py', (-v.y).toFixed(1) + 'px');
    });
  }

  /** Schwindelkartoffel: Die Knöpfe des Fängers liegen plötzlich anders. */
  function mischen(i) {
    const da = [...felder[i].querySelectorAll('.ziel:not(.leer)')]; if (da.length < 2) return;
    const alt = da.map((b) => Number(b.dataset.j)), schub = 1 + Math.floor(Math.random() * (da.length - 1));
    da.forEach((b, n) => { belegen(b, alt[(n + schub) % da.length]); b.animate([{ transform: 'scale(.3) rotate(200deg)' }, {}], 230); });
  }

  function tipp() {
    const e = $('.tipp', felder[0]); if (!e) return;
    const k = s.laeuft && s.kartoffeln.find((x) => x.bei === 0 && x.lage !== 'flug');
    const text = !k ? '' : k.lage === 'klebt' ? 'Klebt! Tipp schnell auf Blau.' : k.stufe === 3 ? 'Weg damit!' : k.ladung < 1 ? 'Halten lädt den Ring auf …' : 'Voll! Jetzt werfen.';
    if (e.textContent !== text) e.textContent = text;
  }

  function ereignis(e) {
    const t = e.k && teile.get(e.k), mensch = e.i !== undefined && !s.spieler[e.i].bot;
    if (e.art === 'fang') { t.voll = false; Ton.spiel('fang'); if (mensch) { Ton.brumm(25); if (s.sorte === 'schwindel') mischen(e.i); } }
    if (e.art === 'frei') { if (mensch) Ton.spiel('frei'); else t.plan = R.botZug(s, e.k, koennen(), TYPEN[e.i]); }
    if (e.art === 'wurf') flieg(e.k, e.i);
    if (e.art === 'knall') knall(e);
  }

  function knall({ i, k, raus, treffer, herz: gold }) {
    const a = ort(k, i), f = felder[i];
    for (const { e } of teile.values()) e.remove();
    teile.clear();
    Brei.knall(a.x, a.y, { x: -a.hoch.x, y: -a.hoch.y });
    $('#patsch')?.remove();
    const w = document.createElement('div'); w.id = 'patsch'; w.innerHTML = '<span></span>'; document.body.append(w); $('span', w).textContent = raus ? 'Püree!' : 'Patsch!';
    if (treffer !== null) { w.insertAdjacentHTML('beforeend', `<small>Volltreffer von ${NAME[treffer]}</small>`); if (!s.spieler[treffer].bot) Ton.spiel('perfekt'); }
    if (gold !== null) { herzen(gold); ruf(gold, '+1 Herz'); }
    const gr = Math.min(1.5, f.offsetWidth * 1.05 / w.offsetWidth), lang = w.offsetWidth * gr / 2 + 4, kurz = 40 * gr, [bx, by] = a.hoch.x ? [kurz, lang] : [lang, kurz];
    const x = Math.max(bx, Math.min(innerWidth - bx, a.x)), y = Math.max(by, Math.min(innerHeight - by, a.y));
    w.style.transform = `translate(${x}px,${y}px) rotate(${a.dreh}deg) scale(${gr}) translate(-50%,-50%)`;
    document.body.classList.remove('beben'); void document.body.offsetWidth; document.body.classList.add('beben');
    f.classList.add('getroffen'); herzen(i, s.spieler[i].herzen + (R.SORTEN[s.sorte].schaden || 1));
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
      <div class="leute">${[1, 2, 3, 4, 5, 6].map((n) => `<button data-n="${n}" aria-label="${n} ${n === 1 ? 'Mensch' : 'Leute'}">${n}<i>${FARBE.slice(0, n).map((c) => `<u style="--p:${c}"></u>`).join('')}</i></button>`).join('')}</div><button class="gross heim">Alle Spiele</button>`);
    for (const b of blatt.querySelectorAll('[data-n]')) b.onclick = () => { menschen = Number(b.dataset.n); beginnen(); };
    alleSpiele();
  }

  function beginnen() { bots = 0; stufe = offen(); const l = lies(viele() ? 'laenge6' : 'laenge', 0); laenge = laengen().includes(l) ? l : viele() ? 2 : 3; aufbauen(); }

  function anhalten() {
    if (pause || !s || !blatt.hidden) return;
    pause = true;
    let neueBots = bots, neueLaenge = laenge, neueStufe = stufe;
    const wahl = [0, 1, 2, 3].filter((b) => b + menschen <= 4 && b + menschen > 1);
    zeige('pause', `<h1>Pause</h1>
      <p>Der weiße Ring lädt den Wurf auf: Je voller, desto länger klebt sie beim Nächsten. Wirfst du genau, wenn er blau aufblitzt, ist der Wurf perfekt. Klebt sie bei dir, rubbel sie mit schnellen Tipps los.</p>
      ${allein() ? `<div class="wahl">Stufe<span><button data-w="-1" aria-label="Stufe zurück">‹</button><em></em><button data-w="1" aria-label="Stufe vor">›</button></span></div>` : `<div class="wahl">Herzen<span>${laengen().map((h) => `<button data-h="${h}" aria-pressed="${h === laenge}">${h}</button>`).join('')}</span></div>`}
      ${!allein() && wahl.length > 1 ? `<div class="wahl">Bots<span>${wahl.map((b) => `<button data-b="${b}" aria-pressed="${b === bots}">${b}</button>`).join('')}</span></div>` : ''}
      <div class="wahl">Ton<span><button data-t="1" aria-pressed="${Ton.an}">An</button><button data-t="0" aria-pressed="${!Ton.an}">Aus</button></span></div>
      <button class="gross haupt">Weiter</button><button class="gross neu">Neu starten</button><button class="gross heim">Alle Spiele</button>`);
    const druck = (gruppe, b) => blatt.querySelectorAll(`[data-${gruppe}]`).forEach((x) => x.setAttribute('aria-pressed', x === b));
    const neuNoetig = () => { $('.haupt', blatt).hidden = neueBots !== bots || neueLaenge !== laenge || neueStufe !== stufe; };
    for (const b of blatt.querySelectorAll('[data-b]')) b.onclick = () => { neueBots = Number(b.dataset.b); druck('b', b); neuNoetig(); };
    for (const b of blatt.querySelectorAll('[data-h]')) b.onclick = () => { neueLaenge = Number(b.dataset.h); druck('h', b); neuNoetig(); };
    const stufeZeigen = () => {
      const e = $('.wahl em', blatt); if (!e) return;
      e.innerHTML = `${neueStufe + 1}<small>${STUFEN[neueStufe].name}</small>`;
      $('[data-w="-1"]', blatt).disabled = neueStufe === 0; $('[data-w="1"]', blatt).disabled = neueStufe >= offen();
    };
    stufeZeigen();
    for (const b of blatt.querySelectorAll('[data-w]')) b.onclick = () => { neueStufe += Number(b.dataset.w); stufeZeigen(); neuNoetig(); };
    for (const b of blatt.querySelectorAll('[data-t]')) b.onclick = () => { Ton.setze(b.dataset.t === '1'); druck('t', b); };
    $('.haupt', blatt).onclick = () => { blatt.hidden = true; pause = false; };
    $('.neu', blatt).onclick = () => { bots = neueBots; stufe = neueStufe; laenge = neueLaenge; merke(viele() ? 'laenge6' : 'laenge', laenge); aufbauen(); };
    alleSpiele();
  }

  /** Kleine Auszeichnungen aus der Partie, höchstens eine je Sorte. */
  function preise() {
    const beste = (feld, ab, satz) => {
      const w = s.spieler.map((p) => p[feld]), m = Math.max(...w);
      return m >= ab && w.filter((x) => x === m).length === 1 ? [w.indexOf(m), satz(m)] : null;
    };
    return [
      beste('treffer', 2, (n) => `${n} Volltreffer`),
      beste('perfekt', 2, (n) => `${n} perfekte Würfe`),
      beste('mut', 1.5, (n) => `Hielt sie ${n.toFixed(1).replace('.', ',')} s lang heiß`),
    ].filter(Boolean).map(([i, satz]) => `<li style="--p:${FARBE[i]};--d:${SCHRIFT[i]}"><b>${NAME[i]}</b>${satz}</li>`).join('');
  }

  function schluss() {
    const i = s.ende, mensch = i !== null && !s.spieler[i].bot, l = allein() ? STUFEN[stufe] : null;
    let titel, text, weiter = false;
    if (mensch) {
      Bande.win(i); Ton.spiel('sieg');
      const { herzen: h, max } = s.spieler[i];
      titel = l ? 'Geschafft!' : `${NAME[i]} gewinnt!`;
      text = h === max ? 'Und das mit allen Herzen.' : `Mit ${h === 1 ? 'nur einem Herz' : `${h} Herzen`} übrig.`;
      if (l && l.endlos) {
        const n = lies('serie', 0) + 1, rekord = Math.max(n, lies('rekord', 0)); merke('serie', n); merke('rekord', rekord);
        text = `${n} ${n === 1 ? 'Sieg' : 'Siege'} am Stück. Dein Rekord: ${rekord}.`;
      } else if (l) { weiter = true; if (stufe + 1 > offen()) merke('offen', stufe + 1); }
    } else {
      titel = 'Alles Püree!';
      text = !l ? 'Diesmal haben die Bots gewonnen.' : l.endlos && lies('serie', 0) ? `Deine Serie endet bei ${lies('serie', 0)}. Dein Rekord: ${lies('rekord', 0)}.` : 'Der nächste Versuch wird knuspriger.';
      if (l && l.endlos) merke('serie', 0);
    }
    menue.hidden = true; luft.innerHTML = ''; $('#patsch')?.remove();
    zeige('', `<h1>${titel}</h1><p>${text}</p><ul class="preise">${preise()}</ul>
      ${weiter ? `<button class="gross haupt">Weiter: ${STUFEN[stufe + 1].name}</button>` : '<button class="gross haupt">Nochmal</button>'}<button class="gross heim">Alle Spiele</button>
      <div class="sieger">${mensch ? finger(i, { rings: 1, fresh: true }) : `<div class="getroffen">${fingerBild(0)}</div>`}</div>`,
    mensch ? `--b:${DUNKEL[i]};--bs:#fff` : '');
    $('.haupt', blatt).onclick = () => {
      if (weiter) stufe++;
      aufbauen();
      // Eine neue Stufe stellt sich erst vor, eine Wiederholung geht sofort los.
      if (!weiter) felder.forEach((f, j) => { const k = $('.karte', f); if (k) melden(j, k); });
    };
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
    for (const k of s.kartoffeln) {
      const i = k.bei;
      if (s.laeuft && s.spieler[i].bot && R.botRubbelt(s, k, koennen(), dt)) { R.werfen(s, i, k.wunsch ?? R.botZiel(s, i, k, TYPEN[i])); rubbeln(i); }
    }
    for (const [k, t] of teile) {
      if (t.plan !== null && k.lage === 'frei' && k.t >= t.plan) { const i = k.bei; if (R.werfen(s, i, R.botZiel(s, i, k, TYPEN[i])) === 'geworfen') { flieg(k, i); wurf = true; } }
      malen(k, t);
      if (k.lage === 'flug') continue;
      const stufe = s.sorte === 'still' ? 0 : k.stufe;
      if ((t.tick -= dt) <= 0) {
        t.tick = TICK[stufe]; t.tack = !t.tack; Ton.spiel(t.tack ? 'tick' : 'tack', stufe);
        const l = $('.leib', t.e); l.getAnimations().forEach((a) => a.cancel());
        l.animate([{}, { transform: 'scale(1.1,.93)' }, {}], 120);
      }
    }
    schauen(); tipp();
    if (was.length || wurf) faerben();
  }

  menue.onclick = anhalten;
  Bande.onPause((an) => { if (blatt.hidden || !blatt.classList.contains('pause')) pause = an; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) anhalten(); });
  addEventListener('resize', messen);
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  window.Kartoffel = { get stand() { return s; }, tippen };   // für test/browser.js

  if (menschen) beginnen(); else start();
  requestAnimationFrame((t) => { zuletzt = t; takt(t); });
})();
