/* Kipp-Vier: Startseite, Ablauf und Anzeigen. Die Regeln stehen in regeln.js, das Bild in brett.js. */
(() => {
  const R = window.Regeln, NAME = Bande.names, $ = (q) => document.querySelector(q), app = $('#app'), blatt = $('#blatt');
  const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem('kippvier.' + k)) ?? sonst; } catch (e) { return sonst; } };
  const merke = (k, v) => { try { localStorage.setItem('kippvier.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } };
  const ART = { mensch: 'Mensch', locker: 'Bot locker', zaeh: 'Bot zäh', leer: 'frei' }, ARTEN = Object.keys(ART);
  const SITZE = [0, 1, 2, 3, 4, 5], BRETT = { glatt: 'Glatt', nagel: 'Nagel', vier: '4 Nägel', windrad: 'Windrad' }, EXTRA = { B: 'Bombe', K: 'Kleber' };
  let wahl = { ziel: 3, brett: 'glatt', extras: true, ...lies('wahl', {}) }, serie = SITZE.map(() => 0), sitze = sitzeFuer(Bande.players || 1), beginnt = 0, stand = null, partie = null, lauf = 0;

  function sitzeFuer(menschen) {
    let alt = lies('sitze', null);
    if (alt) alt = SITZE.map((i) => alt[i] || 'leer'); // früher gab es nur vier Plätze
    if (alt && alt.filter((a) => a === 'mensch').length === menschen) return alt;
    return SITZE.map((i) => (i < menschen ? 'mensch' : i === 1 ? 'zaeh' : 'leer'));
  }
  const BILD = {
    B: '<svg viewBox="0 0 48 48"><path d="M29 14c2-8 8-9 12-6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="29" r="16" fill="currentColor"/><circle cx="16" cy="23" r="4" fill="#2b1145" opacity=".55"/><circle cx="41" cy="8" r="5" fill="#ffc400"/></svg>',
    K: '<svg viewBox="0 0 48 48"><g fill="#fff3c4"><circle cx="24" cy="10" r="8"/><circle cx="38" cy="18" r="7"/><circle cx="37" cy="33" r="8"/><circle cx="24" cy="40" r="7"/><circle cx="10" cy="33" r="8"/><circle cx="10" cy="17" r="7"/></g><circle cx="24" cy="25" r="14" fill="currentColor" stroke="#2b1145" stroke-width="3"/><circle cx="24" cy="25" r="5" fill="#2b1145"/></svg>',
    zurueck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4 3.500 8.500 8 13M4 8.500h10a6 6 0 0 1 0 12H9"/></svg>',
    neu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19.500 12a7.500 7.500 0 1 1-2.500-5.600M19.500 3v5h-5"/></svg>',
    tipp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17c0-2.500-3-3.500-3-7.500a6 6 0 0 1 12 0c0 4-3 5-3 7.500zM10 21h4"/></svg>',
    haken: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 5 5 9-11"/></svg>',
    haus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14.500 5 7.500 12l7 7"/></svg>',
    menue: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1.500"/><rect x="14" y="4" width="5" height="16" rx="1.500"/></svg>',
    ton: () => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>${Ton.an ? '<path d="M16 9a4.500 4.500 0 0 1 0 6M18.500 6a9 9 0 0 1 0 12"/>' : '<path d="m16 9.500 5 5m0-5-5 5"/>'}</svg>`,
    // Brett, das sich auf eine Seite legt; für rechts wird es gespiegelt
    kipp: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="17" y="16" width="22" height="22" rx="4" stroke-width="4" transform="rotate(-24 28 27)"/><path d="M27 6C15 5 7 13 6 25" stroke-width="4.500"/><path d="m0.500 19 5.500 8 7-6.500" stroke-width="4.500"/></svg>',
  };
  const stein = (i) => `<svg class="stein" viewBox="-.5 -.5 1 1"><circle r=".47" fill="${Brett.DUNKEL[i]}"/><path d="M-.47 0A.47.47 0 0 1 .47 0 .47.47 0 0 1 .3.33.6.6 0 0 1-.45.14.5.5 0 0 1-.47 0z" fill="${Brett.FARBE[i]}"/>${Brett.AUGEN[i].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y + r * 0.35}" r="${r * 0.55}" fill="#2b1145"/>`).join('')}</svg>`;
  const JOKER = `<svg class="stein" viewBox="-.5 -.5 1 1">${Brett.FARBE.slice(0, 4).map((f, i) => `<path d="M0 0H.47A.47.47 0 0 1 0 .47z" transform="rotate(${i * 90})" fill="${f}"/>`).join('')}<circle r=".31" fill="#fff"/><path d="m0-.2.055.125.135.012-.102.09.03.133L0 .09l-.118.07.03-.133-.102-.09.135-.012z" fill="#2b1145"/></svg>`;
  const grund = (i) => { document.body.dataset.farbe = i; };

  // ---- Startseite
  function start() {
    const ich = ++lauf; partie = null; blatt.hidden = true; Brett.freigeben(null); Brett.joker(null); grund(1);
    const alt = lies('runde', null);
    app.innerHTML = `<main class="start">
      <header><button class="rund" id="heim" aria-label="Zur Spielauswahl">${BILD.haus}</button><span></span><button class="rund" id="ton" aria-label="Ton an oder aus">${BILD.ton()}</button></header>
      <h1><span>Kipp-</span><span>Vier</span></h1>
      <div class="platz"></div>
      <div class="sitze">${sitze.map((a, i) => `<button data-sitz="${i}" class="${a}">${stein(i)}<b>${NAME[i]}</b><small>${ART[a]}</small></button>`).join('')}</div>
      <div class="reihe"><span>Ziel</span>${[2, 3, 5].map((z) => `<button data-ziel="${z}" aria-pressed="${z === wahl.ziel}">${z} Vierer</button>`).join('')}</div>
      <div class="reihe vier"><span>Brett</span>${Object.keys(BRETT).map((b) => `<button data-brett="${b}" aria-pressed="${b === wahl.brett}">${BRETT[b]}</button>`).join('')}</div>
      <div class="reihe zwei"><span>Extras</span>${[[true, 'Bombe und Kleber'], [false, 'ohne']].map(([e, n]) => `<button data-extras="${e}" aria-pressed="${e === wahl.extras}">${n}</button>`).join('')}</div>
      <div class="starten"><button class="gross" id="los">Los</button><button class="gross hell" id="raetsel">Rätsel</button></div>
      <div class="neben">${alt ? '<button id="weiter">Letzte Partie weiterspielen</button>' : ''}<button id="regeln">So geht’s</button></div>
    </main>`;
    $('#heim').onclick = () => Bande.home(); $('#ton').onclick = tonWechseln; $('#regeln').onclick = () => regeln(() => { blatt.hidden = true; });
    if (alt) $('#weiter').onclick = () => { sitze = alt.sitze; wahl = alt.wahl; serie = alt.serie; beginnt = alt.beginnt; spielen(alt.plaetze, { ...alt.stand, feld: Uint8Array.from(alt.stand.feld) }); };
    app.querySelectorAll('[data-sitz]').forEach((k) => { k.onclick = () => sitzWechseln(+k.dataset.sitz); });
    app.querySelectorAll('[data-ziel]').forEach((k) => { k.onclick = () => { wahl.ziel = +k.dataset.ziel; druecken(k); }; });
    app.querySelectorAll('[data-brett]').forEach((k) => { k.onclick = () => { wahl.brett = k.dataset.brett; druecken(k); vorfuehren(++lauf); }; });
    app.querySelectorAll('[data-extras]').forEach((k) => { k.onclick = () => { wahl.extras = k.dataset.extras === 'true'; druecken(k); }; });
    $('#raetsel').onclick = raetselListe;
    $('#los').onclick = () => { const p = plaetze(); if (p.length < 2) return; merke('sitze', sitze); serie = SITZE.map(() => 0); beginnt = Math.floor(Math.random() * p.length); neuePartie(); };
    pruefen(); vorfuehren(ich);
  }
  const plaetze = () => SITZE.filter((i) => sitze[i] !== 'leer');
  function druecken(k) { merke('wahl', wahl); k.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === k)); }
  function sitzWechseln(i) {
    sitze[i] = ARTEN[(ARTEN.indexOf(sitze[i]) + 1) % ARTEN.length];
    const k = $(`[data-sitz="${i}"]`); k.className = sitze[i]; k.querySelector('small').textContent = ART[sitze[i]]; pruefen();
  }
  function pruefen() { const l = $('#los'), zu = plaetze().length < 2; l.disabled = zu; l.textContent = zu ? 'Zu wenige' : 'Los'; }
  function tonWechseln() { Ton.setze(!Ton.an); document.querySelectorAll('#ton').forEach((k) => { k.innerHTML = BILD.ton(); }); Ton.spiel('tick'); }

  /** Kleines Brett auf der Startseite, das vor sich hin kippt. */
  async function vorfuehren(ich) {
    const s = R.neu({ plaetze: 2, brett: wahl.brett, takt: 0, ziel: 99 }); s.feld = s.feld.map((v) => v);
    for (const [i, x] of [3, 2, 4, 3, 3, 1, 5, 2, 0, 4, 6, 1].entries()) { if (!R.frei(s, x)) continue; const z = R.landung(s, x); s.feld[z * s.n + x] = i % 4 + 1; }
    if (R.reihen(s).length) s.feld.fill(0);
    Brett.setzen(s, [0, 1, 2, 3]); Brett.joker(null);
    for (let i = 0; ich === lauf; i++) {
      await Brett.nach(i ? 1500 : 700); if (ich !== lauf) return;
      const t = R.kopie(s); t.kipper[t.dran] = 3; t.plaetze = 4; t.punkte = [0, 0, 0, 0]; t.kipper = [3, 3, 3, 3];
      const wohin = i % 3 === 1 ? 'L' : 'R', schritte = R.zug(t, wohin); Object.assign(s, { feld: t.feld });
      Brett.lehnen(wohin === 'L' ? -0.12 : 0.12); await Brett.nach(260); Brett.lehnen(0);
      for (const x of schritte.filter((q) => q.art !== 'auskippen')) { if (ich !== lauf) return; await Brett.spiele(x); }
      if (!s.feld.some((v) => v && v !== R.NAGEL)) return vorfuehren(ich);
    }
  }

  // ---- Partie
  function neuePartie() { const p = plaetze(); spielen(p, R.neu({ plaetze: p.length, ziel: wahl.ziel, brett: wahl.brett, extras: wahl.extras, beginnt: beginnt % p.length })); }
  const punkte = '<i class="zahl"></i>';
  const kippKnopf = (k, innen) => `<button class="kipp${k === 'R' ? ' rechts' : ''}" data-k="${k}" aria-label="Nach ${k === 'R' ? 'rechts' : 'links'} kippen">${BILD.kipp}${innen || `<span>${k === 'R' ? 'rechts' : 'links'}</span>`}</button>`;
  const bot = (p) => sitze[partie[p]] !== 'mensch';
  function spielen(p, s) {
    partie = p; stand = s; blatt.hidden = true; const ich = ++lauf;
    app.innerHTML = `<main class="spiel n${p.length}">
      <header><button class="rund" id="menue" aria-label="Pause">${BILD.menue}</button><div class="leute">${p.map((sitz, i) => `<div class="kopf" data-p="${i}">${stein(sitz)}<div><b>${NAME[sitz]}</b><i></i></div></div>`).join('')}</div></header>
      <p id="ansage" aria-live="polite"></p>
      <div class="platz"></div>
      ${wahl.extras ? `<footer class="eng">${kippKnopf('L', punkte)}${Object.keys(EXTRA).map((e) => `<button class="extra" data-e="${e}" aria-pressed="false">${BILD[e]}<span>${EXTRA[e]}</span></button>`).join('')}${kippKnopf('R', punkte)}</footer>`
    : `<footer>${kippKnopf('L')}<div class="kipper">${punkte}<span>Kippen</span></div>${kippKnopf('R')}</footer>`}
    </main>`;
    $('#menue').onclick = pauseZeigen;
    Brett.setzen(s, p); anzeigen(s); ablauf(ich);
  }
  function anzeigen(s) {
    app.querySelectorAll('.kopf').forEach((k, i) => {
      k.classList.toggle('dran', i === stand.dran); k.querySelector('i').innerHTML = partie.length > 4 ? `${s.punkte[i]}<small>/${stand.ziel}</small>` : Array.from({ length: Math.max(stand.ziel, s.punkte[i]) }, (_, j) => `<u${j < s.punkte[i] ? ' class="voll"' : ''}></u>`).join('');
      k.setAttribute('aria-label', `${NAME[partie[i]]}: ${s.punkte[i]} von ${stand.ziel} Vierern`);
    });
    const kipper = Array.from({ length: R.KIPPER }, (_, j) => `<u${j < s.kipper[stand.dran] ? ' class="voll"' : ''}></u>`).join('');
    app.querySelectorAll('.zahl').forEach((k) => { k.innerHTML = kipper; });
  }
  const ansage = (t, laut, klein) => { const a = $('#ansage'); if (a) { a.textContent = t; if (klein) a.append(Object.assign(document.createElement('small'), { textContent: klein })); a.classList.toggle('laut', !!laut); } };

  async function ablauf(ich) {
    let anfang = 2;
    while (ich === lauf) {
      const wer = stand.dran, sitz = partie[wer], b = bot(wer);
      merke('runde', { stand: { ...stand, feld: [...stand.feld] }, sitze, wahl, serie, beginnt, plaetze: partie });
      grund(sitz); anzeigen(stand); Brett.joker(stand); ansage(b ? `${NAME[sitz]} grübelt` : `${NAME[sitz]} ist dran`, false, !b && anfang-- > 0 && 'Spalte antippen oder unten kippen');
      const zug = b ? await botZug(ich, sitze[sitz]) : await menschZug();
      if (ich !== lauf) return;
      knoepfe(false); Brett.freigeben(null);
      if (typeof zug === 'string') ansage(zug.length > 1 ? (zug[0] === 'B' ? 'Bombe!' : 'Der klebt fest!') : b ? `${NAME[sitz]} kippt!` : 'Rutschpartie!');
      const vor = stand, neu = R.kopie(stand), schritte = R.zug(neu, zug, Math.random); stand = { ...neu, dran: wer };
      for (const x of schritte) {
        if (x.art === 'vierer') vierer(x, wer);
        if (x.art === 'joker') ansage('Joker!', true);
        if (x.art === 'auskippen') ansage('Voll! Alles raus.', true);
        await Brett.spiele(x); if (ich !== lauf) return;
        if (x.art === 'vierer') anzeigen(x);
        if (x.art === 'einwurf' || x.art === 'kippen') anzeigen({ punkte: vor.punkte, kipper: vor.kipper.map((k, i) => k - (i === wer && x.art === 'kippen')) });
      }
      stand = neu;
      if (stand.sieger !== null) { await Brett.nach(350); if (ich === lauf) ende(); return; }
      await Brett.nach(180);
    }
  }
  function vierer({ reihen, kette }, wer) {
    const leute = [...new Set(reihen.map((r) => r.wer))], namen = leute.map((i) => NAME[partie[i]]).join(' und ');
    ansage(kette > 1 ? `Kette! Noch einer für ${namen}` : !leute.includes(wer) ? `Geschenk für ${namen}!` : leute.length > 1 ? `Vierer für ${namen}!` : reihen.length > 1 ? `${reihen.length} Vierer auf einmal!` : `Vierer für ${namen}!`, true);
    if (navigator.vibrate) navigator.vibrate(40);
  }
  function extrasAn(an) { app.querySelectorAll('.extra[data-e]').forEach((k) => { k.setAttribute('aria-pressed', false); k.classList.toggle('weg', !stand.extras[stand.dran].includes(k.dataset.e)); k.disabled = !an || k.classList.contains('weg'); }); }
  function knoepfe(an) {
    extrasAn(an !== null && an !== false); app.querySelectorAll('.kipp').forEach((k) => { k.disabled = !an; }); }
  function menschZug() {
    return new Promise((ok) => {
      Brett.freigeben(stand, ok, () => ansage('Die Spalte ist voll'));
      knoepfe(R.zuege(stand).includes('L')); extrasAn(true);
      app.querySelectorAll('.extra[data-e]').forEach((k) => {
        k.onclick = () => { const an = k.getAttribute('aria-pressed') !== 'true'; extrasAn(true); k.setAttribute('aria-pressed', an); Brett.extra(an ? k.dataset.e : null); Ton.spiel('tick'); ansage(!an ? `${NAME[partie[stand.dran]]} ist dran` : k.dataset.e === 'B' ? 'Wohin mit der Bombe?' : 'Wo soll er kleben?'); };
      });
      app.querySelectorAll('.kipp').forEach((k) => {
        const w = k.dataset.k === 'L' ? -0.16 : 0.16;
        k.onpointerdown = () => { if (!k.disabled) Brett.lehnen(w); };
        k.onpointerleave = k.onpointercancel = () => Brett.lehnen(0);
        k.onclick = () => { if (!k.disabled) { knoepfe(false); ok(k.dataset.k); } };
      });
    });
  }
  async function botZug(ich, staerke) {
    knoepfe(false); await Brett.nach(300); if (ich !== lauf) return null;
    const z = Bot.denken(stand, staerke);
    if (z === 'L' || z === 'R') { Brett.lehnen(z === 'L' ? -0.16 : 0.16); await Brett.nach(420); } else { const e = typeof z === 'string'; Brett.zeige(stand, e ? +z.slice(1) : z, e ? z[0] : null); await Brett.nach(420); }
    return z;
  }

  // ---- Rätsel
  const RAETSEL = window.RAETSEL;
  let raetsel = null; // { nr, verlauf: Stände, tipp: wurde einer genommen }
  const geloest = () => lies('raetsel', {}); // Nummer: 2 ohne Tipp, 1 mit Tipp
  const zuegeText = (z) => (z === 1 ? 'Noch 1 Zug' : `Noch ${z} Züge`);
  function raetselListe() {
    ++lauf; blatt.hidden = true; Brett.freigeben(null); grund(2);
    const g = geloest(), naechstes = RAETSEL.findIndex((_, i) => !g[i]);
    const gruppen = [...new Set(RAETSEL.map((r) => r.zuege))];
    app.innerHTML = `<main class="liste"><header><button class="rund" id="heim" aria-label="Zurück">${BILD.haus}</button><h2>Rätsel</h2></header>
      <p>Lass in der erlaubten Zahl von Zügen genug rote Vierer platzen. Jeder Einwurf und jedes Kippen ist ein Zug, und Blau schaut nur zu.</p>
      ${gruppen.map((z) => `<h3>${z} Züge</h3><div class="nummern">${RAETSEL.map((r, i) => (r.zuege === z ? `<button data-r="${i}" class="g${g[i] || 0}${i === naechstes ? ' jetzt' : ''}" aria-label="Rätsel ${i + 1}${g[i] ? ', gelöst' : ''}">${i + 1}${g[i] ? BILD.haken : ''}</button>` : '')).join('')}</div>`).join('')}
      <p class="fuss">${Object.keys(g).length} von ${RAETSEL.length} gelöst. Grün heißt: ohne Tipp.</p></main>`;
    $('#heim').onclick = start; app.querySelectorAll('[data-r]').forEach((k) => { k.onclick = () => raetselStart(+k.dataset.r); });
  }
  function raetselStart(nr) {
    raetsel = { nr, verlauf: [Raetsel.stand(RAETSEL[nr])], tipp: false }; partie = [0, 1]; blatt.hidden = true; grund(0);
    app.innerHTML = `<main class="spiel"><header><button class="rund" id="heim" aria-label="Alle Rätsel">${BILD.haus}</button><h2>Rätsel ${nr + 1}</h2><button class="rund" id="ton" aria-label="Ton an oder aus">${BILD.ton()}</button></header>
      <p id="ansage" aria-live="polite"></p><div class="platz"></div>
      <footer class="eng fuenf">${kippKnopf('L')}<button class="extra" id="neu">${BILD.neu}<span>Neu</span></button><button class="extra" id="zurueck">${BILD.zurueck}<span>Zurück</span></button><button class="extra" id="tipp">${BILD.tipp}<span>Tipp</span></button>${kippKnopf('R')}</footer></main>`;
    $('#heim').onclick = raetselListe; $('#ton').onclick = tonWechseln;
    $('#neu').onclick = () => { raetsel.verlauf.length = 1; raetselWeiter(); };
    $('#zurueck').onclick = () => { if (raetsel.verlauf.length > 1) raetsel.verlauf.pop(); raetselWeiter(); };
    $('#tipp').onclick = raetselTipp; raetselWeiter();
  }
  async function raetselWeiter() {
    const ich = ++lauf, { verlauf, nr } = raetsel, { zuege, ziel } = RAETSEL[nr];
    Brett.setzen(verlauf[verlauf.length - 1], [0, 1]);
    while (ich === lauf) {
      stand = verlauf[verlauf.length - 1]; const rest = zuege - verlauf.length + 1, fehlt = ziel - stand.punkte[0];
      $('#neu').disabled = $('#zurueck').disabled = verlauf.length < 2; $('#tipp').disabled = !rest || !fehlt;
      if (stand.sieger === 0) return raetselGeloest(ich);
      if (!rest) { knoepfe(false); Brett.freigeben(null); ansage('Leider nein', true, 'Geh einen Zug zurück oder fang neu an.'); return; }
      ansage(zuegeText(rest), false, fehlt === 1 ? 'Ein roter Vierer fehlt.' : `${fehlt} rote Vierer fehlen.`);
      const zug = await menschZug(); if (ich !== lauf) return;
      knoepfe(false); Brett.freigeben(null);
      const neu = R.kopie(stand), schritte = R.zug(neu, zug); neu.dran = 0; verlauf.push(neu); $('#neu').disabled = $('#zurueck').disabled = false; $('#tipp').disabled = true;
      for (const x of schritte) {
        if (x.art === 'vierer') ansage(x.reihen.some((r) => r.wer === 0) ? (x.kette > 1 ? 'Kette!' : 'Vierer!') : 'Blau platzt auch', true);
        await Brett.spiele(x); if (ich !== lauf) return;
      }
    }
  }
  function raetselTipp() {
    const { verlauf, nr } = raetsel, { zuege } = Raetsel.loesen(stand, RAETSEL[nr].zuege - verlauf.length + 1);
    if (!zuege.length) { ansage('Sackgasse', true, 'So geht es nicht mehr auf. Geh einen Zug zurück.'); return; }
    raetsel.tipp = true; const z = zuege[0], ich = lauf; Ton.spiel('joker');
    if (typeof z === 'string') { Brett.lehnen(z === 'L' ? -0.16 : 0.16); setTimeout(() => { if (ich === lauf) Brett.lehnen(0); }, 900); ansage(`Kipp nach ${z === 'L' ? 'links' : 'rechts'}`, true); } else { Brett.zeige(stand, z); setTimeout(() => { if (ich === lauf) Brett.zeige(stand, null); }, 1300); ansage('Wirf hier ein', true); }
  }
  async function raetselGeloest(ich) {
    const { nr, tipp } = raetsel, g = geloest(); g[nr] = Math.max(g[nr] || 0, tipp ? 1 : 2); merke('raetsel', g);
    ansage('Gelöst!', true); Ton.spiel('sieg'); await Brett.nach(700); if (ich !== lauf) return;
    const weiter = [...RAETSEL.keys()].map((i) => (nr + 1 + i) % RAETSEL.length).find((i) => !g[i]);
    zeigen(`<div class="sieger">${stein(0)}</div><h2>${weiter === undefined ? 'Alle gelöst!' : 'Gelöst!'}</h2><p class="mitte">${tipp ? 'Mit Tipp. Schaffst du es auch ohne?' : 'Ganz ohne Tipp.'}</p>${weiter === undefined ? '' : '<button class="gross" id="weiter">Nächstes Rätsel</button>'}<button class="zeile" id="nochmal">Nochmal</button><button class="zeile" id="alle">Alle Rätsel</button>`);
    if (weiter !== undefined) $('#weiter').onclick = () => raetselStart(weiter); $('#nochmal').onclick = () => raetselStart(nr); $('#alle').onclick = raetselListe;
  }

  // ---- Blätter
  function zeigen(html) { blatt.innerHTML = `<section>${html}</section>`; blatt.hidden = false; }
  function pauseZeigen() {
    Brett.halten(true);
    zeigen(`<h2>Pause</h2><button class="gross" id="fort">Weiter</button><button class="zeile" id="hilfe">So geht’s</button><button class="zeile" id="neu">Neu anfangen</button><button class="zeile" id="aendern">Leute und Brett ändern</button><button class="zeile" id="raus">Zur Spielauswahl</button><button class="rund" id="ton" aria-label="Ton an oder aus">${BILD.ton()}</button>`);
    const zu = (fn) => () => { Brett.halten(false); blatt.hidden = true; if (fn) fn(); };
    $('#fort').onclick = zu(); $('#hilfe').onclick = () => regeln(pauseZeigen); $('#neu').onclick = zu(neuePartie); $('#aendern').onclick = zu(start); $('#raus').onclick = () => Bande.home(); blatt.querySelector('#ton').onclick = tonWechseln;
  }
  function regeln(zurueck) {
    zeigen(`<h2>So geht’s</h2><ul>
      <li>${stein(0)}<p>Wer dran ist, wirft einen Stein ein <b>oder</b> kippt das Brett. Beim Kippen wird die Seitenwand zum Boden, und alles rutscht.</p></li>
      <li>${stein(1)}<p>Vier in einer Reihe, auch schräg: ein Punkt. Die Reihe platzt, der Rest rutscht nach, und das kann gleich die nächste Reihe geben.</p></li>
      <li>${stein(2)}<p>Du kannst dreimal kippen. Bei jedem Vierer, egal von wem, bekommen alle einmal Kippen zurück.</p></li>
      <li>${JOKER}<p>Der Joker zählt für alle. Über dem Brett siehst du, wo er fällt und in wie vielen Zügen.</p></li>
      <li>${stein(3)}<p>Aufpassen: Kippst du anderen einen Vierer zusammen, gehört der Punkt ihnen.</p></li>
      <li><i class="marke">${BILD.B}</i><p>Extras hat jeder einmal je Partie. Die Bombe räumt 3 mal 3 Felder leer.</p></li>
      <li><i class="marke">${BILD.K}</i><p>Der Klebestein zählt wie deine anderen, bleibt aber beim Kippen hängen.</p></li></ul><button class="gross" id="gut">Alles klar</button>`);
    $('#gut').onclick = zurueck;
  }
  function ende() {
    const s = stand.sieger, sitz = partie[s]; merke('runde', null); Ton.spiel('sieg'); serie[sitz]++; if (!bot(s)) Bande.win(sitz); grund(sitz);
    const liste = partie.map((p, i) => ({ p, k: stand.punkte[i] })).sort((a, b) => (b.p === sitz) - (a.p === sitz) || b.k - a.k);
    zeigen(`<div class="sieger">${stein(sitz)}</div><h2>${NAME[sitz]} gewinnt</h2><ol>${liste.map(({ p, k }) => `<li>${stein(p)}<b>${NAME[p]}</b><span>${k} Vierer${serie.reduce((a, b) => a + b) > 1 ? `, ${serie[p]} ${serie[p] === 1 ? 'Sieg' : 'Siege'}` : ''}</span></li>`).join('')}</ol><button class="gross" id="nochmal">Nochmal</button><button class="zeile" id="aendern">Leute und Brett ändern</button><button class="zeile" id="raus">Zur Spielauswahl</button>`);
    $('#nochmal').onclick = () => { beginnt++; neuePartie(); }; $('#aendern').onclick = start; $('#raus').onclick = () => Bande.home();
  }
  Bande.onPause((an) => { if (an) Brett.halten(true); else if (blatt.hidden || !blatt.querySelector('#fort')) Brett.halten(false); });
  window.KippVier = { get stand() { return stand; }, get partie() { return partie; }, get raetsel() { return raetsel; } };
  start();
})();
