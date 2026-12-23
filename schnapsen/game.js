/* Ablauf und Oberfläche. Alle 20 Karten sind feste Elemente; legen() rechnet für jede den Platz aus,
   die Bewegung dazwischen macht CSS. */
(() => {
  const R = window.Regeln, $ = (id) => document.getElementById(id);
  const GEGNER = {
    ferdl: { name: 'Ferdl', stufe: 'leicht', grad: 'leicht', kraft: 2, text: 'Spielt nach Gefühl, zählt nie mit.', geben: ['Prost!', 'Schau ma mal.', 'Na servas.'], froh: ['Ha! Hast des gsehn?', 'Mei, a Glück.'], grant: ['Geh bitte!', 'I brauch no a Bier.'], stich: ['Der ghört mir!', 'Hoppla.'], au: ['Mei Zehner!', 'Des war Absicht.'] },
    poldi: { name: 'Poldi', stufe: 'wild', grad: 'leicht', kraft: 3, text: 'Jung und ungeduldig. Dreht zu, sobald es nur irgendwie geht.', geben: ['Geht scho, geht scho!', 'I dreh glei zu.'], froh: ['Zack, bumm!', 'Zu leicht.'], grant: ['Des zählt ned!', 'Noch amal!'], stich: ['Zack!', 'Gemma!'], au: ['Oida!', 'Wurscht.'] },
    burgl: { name: 'Burgl', stufe: 'fest', grad: 'mittel', kraft: 5, text: 'Bäuerin mit guter Nase. Gibt keinen Zehner her.', geben: ['Setz di her.', 'I muss no melken.'], froh: ['So, und jetzt Jause.', 'Brav verloren.'], grant: ['Himmel, na!', 'Des merk i ma.'], stich: ['Eingfahren.', 'Danke schön.'], au: ['Mei schöne Karte!', 'Wart nur.'] },
    resi: { name: 'Resi', stufe: 'mittel', grad: 'mittel', kraft: 4, text: 'Die Wirtin. Merkt sich, was gefallen ist.', geben: ['Gspielt wird!', 'Pass auf, gell?', 'I hab Zeit.'], froh: ['Des war sauber.', 'So macht ma des.'], grant: ['Na wart.', 'Zahlst trotzdem.'], stich: ['Kassiert!', 'Des nehm i.'], au: ['Frechheit.', 'Schreib i auf.'] },
    pfarrer: { name: 'Pfarrer', stufe: 'brav', grad: 'mittel', kraft: 5, text: 'Spielt sauber und dreht niemals zu.', geben: ['Gott zum Gruße.', 'In aller Ruhe.'], froh: ['Halleluja!', 'Vergelt’s Gott.'], grant: ['Heiliger Strohsack!', 'Eine Prüfung.'], stich: ['Amen.', 'Gesegnet.'], au: ['Ich vergebe dir.', 'Na so was.'] },
    inspektor: { name: 'Inspektor', stufe: 'streng', grad: 'schwer', kraft: 8, text: 'Beobachtet genau und schlägt im richtigen Moment zu.', geben: ['Kartenkontrolle!', 'Keine Tricks.'], froh: ['Fall gelöst.', 'Abgeführt!'], grant: ['Verdächtig.', 'Das wird gemeldet.'], stich: ['Beschlagnahmt.', 'Erwischt!'], au: ['Notiert.', 'Aha.'] },
    hofrat: { name: 'Hofrat', stufe: 'schwer', grad: 'schwer', kraft: 9, text: 'Rechnet jeden Stich bis zum Ende durch.', geben: ['Habe die Ehre.', 'Bitte sehr.', 'Nur zu.'], froh: ['Wie erwartet.', 'Küss die Hand.'], grant: ['Unerhört.', 'Respekt.'], stich: ['Sehr aufmerksam.', 'Erlaube mir.'], au: ['Einkalkuliert.', 'Bemerkenswert.'] },
  };
  const KRAFT = Object.fromEntries(Object.entries(GEGNER).map(([k, g]) => [k, g.kraft]));
  const zufall = (l) => l[Math.floor(Math.random() * l.length)];

  // ---------- Speicher ----------
  const lies = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch (e) { return v; } };
  const merk = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* dann eben nicht */ } };
  const opt = { deck: 'dd', zaehlen: true, ton: true, gegner: 'resi', ...lies('schnapsen.opt', {}) };
  if (!Bild.DECKS[opt.deck]) opt.deck = 'dd';
  if (!GEGNER[opt.gegner]) opt.gegner = 'resi';
  Ton.an(opt.ton);
  const optMerken = () => { merk('schnapsen.opt', opt); Ton.an(opt.ton); };
  const standKey = (n) => `schnapsen.stand${n}`; // 1 allein, 2 zu zweit, T Turnier
  const sichern = () => merk(standKey(G.turnier ? 'T' : G.leute), G);
  const bilanz = lies('schnapsen.bilanz', {}) || {}; // je Gegner [gewonnen, verloren]
  const speis = lies('schnapsen.speis', {}) || {};   // Preis -> Anzahl
  let tur = lies('schnapsen.turnier', null);
  if (tur && !(Array.isArray(tur.plan) && Turnier.PREISE[tur.preis])) tur = null;
  const turMerken = () => merk('schnapsen.turnier', tur);

  let G = null;       // { leute, gegner, s, rest, bummerl, stapel }
  let lauf = 0;       // jede neue Partie macht ältere Abläufe ungültig
  let sicht = 0;      // wer unten sitzt
  let auf = true;     // liegt die untere Hand offen?
  let warte = null;   // offene Eingabe
  let ab = 0;         // erst ab diesem Zeitpunkt zählt ein Tipp, sonst spielt ein Doppeltipp eine Karte
  let getan = [];     // was der andere vor dem Weitergeben angesagt hat
  let halt = false;   // App hat angehalten
  let neu = [];       // eben gezogene Karten
  let zeig = [];      // Karten, die gerade kurz offen in der Mitte liegen
  let tipp = null;    // vorgeschlagene Karte
  let eilig = false;  // ein Tipp auf den Tisch kürzt die Pause nach dem Stich ab
  Bande.onPause((v) => { halt = v; });

  const deck = () => Bild.DECKS[opt.deck];
  const bot = (p) => G.leute === 1 && p === 1;
  const name = (p) => (G.leute === 2 ? Bande.names[p] : p ? GEGNER[G.gegner].name : 'Du');
  const kopf = (p, l) => (bot(p) ? Bild.kopf(G.gegner, l) : Bild.kopf('mensch', l, p));
  /** „Du hast“ oder „Resi hat“ */
  const satz = (p, du, er) => (name(p) === 'Du' ? `Du ${du}` : `${name(p)} ${er}`);

  async function pause(ms) {
    const L = lauf;
    let rest = ms;
    while ((rest > 0 && !eilig) || halt) { await new Promise((r) => setTimeout(r, Math.min(50, Math.max(rest, 20)))); if (!halt) rest -= 50; if (L !== lauf) break; }
  }

  // ---------- Karten ----------
  const el = [];
  for (let c = 0; c < 20; c++) {
    const e = document.createElement('button');
    e.className = 'karte'; e.type = 'button';
    e.innerHTML = '<span class="dreh"><span class="rueck"></span><span class="bild"></span></span>';
    e.addEventListener('click', () => tippen(c));
    $('karten').append(e); el.push(e);
  }
  function malen() {
    el.forEach((e, c) => {
      e.querySelector('.bild').innerHTML = Bild.vorne(opt.deck, c);
      e.querySelector('.rueck').innerHTML = Bild.hinten();
    });
  }
  const kartenname = (c) => `${deck().farben[R.farbe(c)]} ${deck().voll[R.rang(c)]}`;

  let M = null;
  function messen() {
    const t = $('tisch'), W = t.clientWidth, H = t.clientHeight;
    const cw = Math.min((W - 20) / 5.15, H * 0.108, 100), ch = cw * 1.56;
    const st = getComputedStyle(t), ot = parseFloat(st.getPropertyValue('--ot')) || 0, ub = parseFloat(st.getPropertyValue('--ub')) || 0;
    const handY = H - ub - 14 - ch / 2, knopfY = handY - ch / 2 - 62, untenY = knopfY - 66;
    const gegY = 86 + ot + ch * 0.31;
    M = { W, H, cw, ch, handY, untenY, gegY, mitte: (gegY + ch * 0.31 + untenY) / 2 };
    t.style.setProperty('--cw', `${cw}px`); t.style.setProperty('--ch', `${ch}px`);
    $('knoepfe').style.top = `${knopfY}px`; $('unten').style.top = `${untenY}px`;
    $('talontext').style.top = `${M.mitte + ch / 2 + 10}px`;
    $('decke').style.top = `${untenY - 4}px`;
  }

  const sortiert = (h) => h.slice().sort((a, b) => R.farbe(a) - R.farbe(b) || R.rang(b) - R.rang(a));

  function legen(sofort) { // erst Plätze ausrechnen, dann alle Karten auf einmal setzen
    const { s } = G, { W, cw, ch } = M;
    const P = {};
    const setz = (c, x, y, o = {}) => { P[c] = { x, y, dreh: 0, gr: 1, z: 1, offen: false, ...o }; };
    const tx = W * 0.27, n = s.talon.length;
    s.talon.forEach((c, i) => {
      const unten = i === n - 1;
      if (unten) setz(c, tx + (s.zu ? 0 : cw * 0.56), M.mitte, { dreh: s.zu ? 84 : 90, z: s.zu ? 40 : 1, offen: !s.zu, gr: 0.94 });
      else setz(c, tx + (n - 1 - i) * 0.7, M.mitte - (n - 1 - i) * 1.1, { z: 2 + (n - i), gr: 0.94 });
    });
    s.tisch.forEach((t, i) => {
      const u = t.p === sicht;
      setz(t.c, W * 0.7 + (u ? -8 : 10), M.mitte + (u ? 1 : -1) * ch * 0.17, { dreh: u ? -4 : 7, z: 50 + i, offen: true });
    });
    for (const p of [0, 1]) {
      const u = p === sicht;
      G.stapel[p].forEach((c, i) => setz(c, W - 34 - (i % 2) * 2, (u ? M.untenY + 28 : M.gegY) - i * 0.6, { gr: 0.36, dreh: 90 + ((c * 37) % 9) - 4, z: 3 + i }));
      const h = sortiert(s.hand[p]), k = h.length;
      h.forEach((c, i) => {
        const m = i - (k - 1) / 2;
        const zeigen = s.ende ? true : u && auf;
        if (u) setz(c, W / 2 + m * (cw + (W - 16 - 5 * cw) / 5), M.handY, { z: 60 + i, offen: zeigen });
        else setz(c, W / 2 + m * cw * (s.ende ? 0.62 : 0.4), M.gegY + Math.abs(m) * 2, { z: 20 + i, gr: 0.6, dreh: s.ende ? 0 : -m * 5, offen: zeigen });
      });
    }
    zeig.forEach((c, i) => {
      const paar = zeig.length === 1;
      setz(c, paar ? W * 0.7 - cw * 0.5 : W * 0.44 + i * (cw + 10), paar ? M.mitte - ch * 0.22 : M.mitte, { z: paar ? 49 : 72 + i, offen: true, dreh: paar ? -9 : i * 6 - 3 });
    });
    const amZug = warte && auf ? R.spielbar(s) : null;
    el.forEach((e, c) => {
      const p = P[c];
      if (!p) return;
      e.style.transition = sofort ? 'none' : '';
      e.style.transform = `translate(${p.x - cw / 2}px, ${p.y - ch / 2}px) rotate(${p.dreh}deg) scale(${p.gr})`;
      e.style.zIndex = p.z;
      const inHand = s.hand[sicht].includes(c) && auf && !s.ende;
      e.classList.toggle('offen', p.offen);
      e.classList.toggle('hand', inHand);
      e.classList.toggle('matt', !!(amZug && inHand && !amZug.includes(c)));
      e.classList.toggle('neu', inHand && neu.includes(c));
      e.classList.toggle('tipp', inHand && tipp === c);
      e.classList.toggle('sieger', s.tisch.length === 2 && s.tisch.some((t) => t.c === c && t.p === R.stichSieger(s)));
      e.classList.toggle('liegt', s.tisch.some((t) => t.c === c));
      e.tabIndex = inHand ? 0 : -1;
      e.setAttribute('aria-label', p.offen ? kartenname(c) : 'verdeckte Karte');
      e.setAttribute('aria-hidden', String(!p.offen));
    });
    if (sofort) void $('karten').offsetWidth;
  }

  // ---------- Anzeigen rundherum ----------
  const deckel = (p) => `<div class="deckel" aria-label="${name(p)}: noch ${Math.max(0, G.rest[p])} Punkte bis zum Bummerl, ${G.bummerl[p]} Bummerl kassiert"><b>${Math.max(0, G.rest[p])}</b><i>${'●'.repeat(Math.min(6, G.bummerl[p]))}</i></div>`;
  function augenText(p) {
    const { s } = G;
    if (!opt.zaehlen) return '';
    const wart = !s.stiche[p] && s.ansagen[p] ? ` <small>(+${s.ansagen[p]} wartet)</small>` : '';
    return `<b>${R.summe(s, p)}</b> Augen${wart}`;
  }
  let laune = 'ruhig';
  function zeichnen(sofort) {
    const { s } = G, o = 1 - sicht;
    $('oben').innerHTML = `<button class="rund" data-tu="heim" aria-label="Zurück zur Spielauswahl"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button>
      ${kopf(o, laune)}<div class="wer"><strong>${name(o)}</strong><span>${augenText(o)}</span></div>${deckel(o)}
      <button class="rund" data-tu="menue" aria-label="Menü"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>`;
    $('unten').innerHTML = `${deckel(sicht)}<div class="wer"><span>${augenText(sicht) || `<b>${name(sicht)}</b>`}</span><em id="hinweis">${hinweis()}</em></div>${warte && auf && !G.turnier ? '<button class="rat" data-tu="tipp">Tipp</button>' : ''}${G.stapel[sicht].length && auf ? '<button class="stapel" data-tu="letzter" aria-label="Letzten eigenen Stich ansehen"></button>' : ''}`;
    const z = `${Bild.zeichen(opt.deck, s.atout)}<b>Atout ${deck().farben[s.atout]}</b>`;
    $('talontext').innerHTML = z + `<span>${s.zu ? 'zugedreht' : s.talon.length ? `noch ${s.talon.length} Karten` : 'Talon ist leer'}</span>`;
    knoepfe();
    legen(sofort);
  }
  function hinweis() {
    const { s } = G;
    if (s.ende) return '';
    if (!warte) return s.tisch.length < 2 && s.dran !== sicht ? `${name(s.dran)} überlegt` : '';
    if (s.angesagt !== null) return `Jetzt ${deck().voll[2]} oder ${deck().voll[1]} ausspielen`;
    if (!s.tisch.length) return 'Du spielst aus';
    return R.zwang(s) ? 'Farbe zugeben, stechen wenn möglich' : 'Du darfst alles zugeben';
  }
  let sicher = false; // zweiter Tipp fürs Zudrehen
  function knoepfe() {
    const { s } = G, k = [];
    if (warte && auf) {
      if (R.darfTauschen(s)) k.push(['tausch', `${deck().voll[0]} tauschen`]);
      for (const f of R.paare(s)) k.push([`ansage${f}`, `${Bild.zeichen(opt.deck, f)} ${f === s.atout ? 40 : 20} ansagen`]);
      if (R.darfMelden(s) && (!opt.zaehlen || R.summe(s, s.dran) >= 66)) k.push(['genug', 'Genug!']);
      if (R.darfZudrehen(s)) k.push(['zu', sicher ? 'Wirklich zudrehen?' : 'Zudrehen', sicher ? 'heiss' : 'leise']);
    }
    $('knoepfe').innerHTML = k.map(([t, x, kl]) => `<button data-tu="${t}" class="${kl || ''}">${x}</button>`).join('');
  }
  function sagen(p, text) {
    const b = $('blase');
    b.hidden = false; b.textContent = text;
    b.className = p === sicht ? 'unten' : 'oben';
    b.style.top = p === sicht ? '' : 'calc(var(--ot) + 74px)';
    b.style.bottom = p === sicht ? `${M.H - M.untenY + 6}px` : '';
    clearTimeout(sagen.t); sagen.t = setTimeout(() => { b.hidden = true; }, 1700);
  }

  function schweben(p, text) {
    const e = document.createElement('div');
    e.className = 'plus'; e.textContent = text;
    e.style.top = `${(p === sicht ? M.untenY : M.gegY) - 34}px`;
    $('tisch').append(e); setTimeout(() => e.remove(), 1100);
  }
  function brummen(m) { try { if (opt.ton && navigator.vibrate) navigator.vibrate(m); } catch (e) { /* geht nicht überall */ } }

  // ---------- Eingabe ----------
  function antworten(z) { const w = warte; warte = null; sicher = false; neu = []; tipp = null; zeig = []; w(z); }
  async function rat() {
    const L = lauf, w = warte, h = $('hinweis');
    if (!w || rat.an) return;
    if (G.s.angesagt !== null) { h.textContent = `Eher den ${deck().voll[1] === 'Dame' ? 'König als die Dame' : 'König als den Ober'}`; h.classList.add('laut'); return; }
    rat.an = true; h.textContent = 'Kurz nachdenken'; h.classList.remove('laut');
    const d = Bot.denker(G.s, 'schwer', G.rest);
    while (!d.fertig) { const t = performance.now(); do d.schritt(); while (!d.fertig && performance.now() - t < 10); await new Promise((r) => setTimeout(r, 0)); }
    rat.an = false;
    if (L !== lauf || warte !== w) return;
    const z = d.zug(), n = d.chance ? Math.round(d.chance() * 10) : 0;
    const f = z.f !== undefined ? deck().farben[z.f] : '';
    const was = { genug: 'Du hast genug, ausmelden!', tausch: `Erst den ${deck().voll[0]} tauschen`, zu: 'Jetzt zudrehen!', ansage: `${z.f === G.s.atout ? 40 : 20} in ${f} ansagen`, karte: z.c !== undefined ? kartenname(z.c) : '' }[z.t];
    tipp = z.c !== undefined ? z.c : null;
    legen();
    const p = $('hinweis');
    p.innerHTML = `${was}${d.chance ? `<small>Chance etwa ${n} von 10</small>` : ''}`; p.classList.add('laut');
  }
  async function letzterStich() {
    if (letzterStich.an) return;
    const l = G.stapel[sicht].slice(-2), L = lauf;
    letzterStich.an = true; zeig = l; legen();
    await new Promise((r) => setTimeout(r, 1700));
    letzterStich.an = false;
    if (L === lauf && zeig === l) { zeig = []; legen(); }
  }
  $('tisch').addEventListener('pointerdown', (e) => { if (!warte && G && G.s && G.s.tisch.length === 2 && !e.target.closest('button')) eilig = true; });
  function tippen(c) {
    if (!warte || !auf || performance.now() < ab || !G.s.hand[sicht].includes(c)) return;
    const { s } = G;
    if (!R.spielbar(s).includes(c)) {
      const h = s.hand[sicht], h0 = $('hinweis');
      let t = `Erst ${deck().voll[2]} oder ${deck().voll[1]} der Ansage spielen`;
      if (s.tisch.length) {
        const f = R.farbe(s.tisch[0].c);
        t = h.some((x) => R.farbe(x) === f) ? (R.farbe(c) === f ? 'Du musst drüber, wenn du kannst' : `Du musst ${deck().farben[f]} zugeben`) : `Du musst mit ${deck().farben[s.atout]} stechen`;
      }
      h0.textContent = t; h0.classList.add('laut');
      el[c].classList.remove('nein'); void el[c].offsetWidth; el[c].classList.add('nein');
      Ton.spiel('nein');
      return;
    }
    // wer aus einem Paar ausspielt, will die Ansage nicht verschenken
    const r = R.rang(c);
    if (opt.zaehlen && (r === 1 || r === 2) && R.paare(s).includes(R.farbe(c))) antworten({ t: 'ansage', f: R.farbe(c), c });
    else antworten({ t: 'karte', c });
  }
  addEventListener('click', (e) => {
    const b = e.target.closest('[data-tu]');
    if (!b) return;
    const t = b.dataset.tu;
    if (TU[t]) return TU[t](b);
    if (!warte || performance.now() < ab) return;
    if (t === 'tausch' || t === 'genug') antworten({ t });
    else if (t === 'zu') { if (sicher) antworten({ t }); else { sicher = true; knoepfe(); } }
    else if (t.startsWith('ansage')) antworten({ t: 'ansage', f: Number(t.slice(6)) });
  });

  // ---------- Ablauf ----------
  async function ausfuehren(p, z) {
    const { s } = G;
    if (z.t === 'karte') { R.tun(s, z); Ton.spiel('karte'); sichern(); zeichnen(); return; }
    if (z.t === 'tausch') { const a = s.talon[s.talon.length - 1]; R.tun(s, z); if (p === sicht) neu = [a]; Ton.spiel('karte'); getan.push(`hat den ${deck().voll[0]} getauscht`); sagen(p, 'Ich tausch.'); }
    if (z.t === 'zu') { R.tun(s, z); Ton.spiel('zu'); getan.push('hat zugedreht'); sagen(p, 'Zugedreht!'); }
    if (z.t === 'genug') R.tun(s, z);
    if (z.t === 'ansage') {
      R.tun(s, z); Ton.spiel('ansage');
      getan.push(`sagt ${z.f === s.atout ? 40 : 20} in ${deck().farben[z.f]} an`);
      sagen(p, `${z.f === s.atout ? 'Vierzger' : 'Zwanzger'} in ${deck().farben[z.f]}!`);
      if (z.c !== undefined && !(R.darfMelden(s) && R.summe(s, p) >= 66)) { R.tun(s, { t: 'karte', c: z.c }); Ton.spiel('karte'); }
    }
    sichern(); zeichnen();
    if (z.t === 'ansage' && bot(p)) { zeig = [z.f * 5 + 3 - R.rang(z.c)].filter((c) => s.hand[p].includes(c)); legen(); await pause(1500); zeig = []; legen(); } else if (bot(p)) await pause(1000);
  }

  async function ueberlegen(L) {
    const d = Bot.denker(G.s, GEGNER[G.gegner].stufe, G.rest), t0 = performance.now();
    while (!d.fertig) {
      const t = performance.now();
      do d.schritt(); while (!d.fertig && performance.now() - t < 10);
      await new Promise((r) => setTimeout(r, 0));
      if (L !== lauf) return null;
    }
    await pause(650 - (performance.now() - t0));
    return d.zug();
  }

  function zudecken(p) {
    auf = false; sicht = p; zeichnen();
    const d = $('decke');
    d.hidden = false;
    d.innerHTML = `${Bild.kopf('mensch', 'ruhig', p)}<h2>${name(p)} ist dran</h2>${getan.length ? `<p><b>${name(1 - p)} ${getan.join(' und ')}.</b></p>` : ''}<p>Handy weitergeben, ${name(1 - p)} schaut weg.</p><button data-tu="aufdecken" class="gross">Karten aufdecken</button>`;
    return new Promise((r) => { TU.aufdecken = () => { d.hidden = true; auf = true; getan = []; delete TU.aufdecken; r(); }; });
  }

  async function spielen(gleiten) {
    const L = ++lauf;
    warte = null; laune = 'ruhig'; $('decke').hidden = true; $('blase').hidden = true;
    sicht = 0; auf = G.leute === 1;
    zeichnen(!gleiten);
    if (gleiten) await pause(700);
    while (L === lauf) {
      const { s } = G;
      if (s.ende) { await ende(L); return; }
      if (s.tisch.length === 2) {
        zeichnen(); eilig = false;
        await pause(1150);
        eilig = false;
        if (L !== lauf) return;
        getan = [];
        const k = s.tisch.map((t) => t.c), w = R.stichSieger(s), vor = s.hand[sicht].slice();
        R.einziehen(s);
        G.stapel[w].push(...k);
        neu = s.hand[sicht].filter((c) => !vor.includes(c));
        if (G.leute === 2 && s.dran !== sicht) auf = false;
        const plus = R.wert(k[0]) + R.wert(k[1]);
        Ton.spiel('stich'); sichern(); zeichnen();
        if (opt.zaehlen) schweben(w, `+${plus}`);
        if (w === sicht) brummen(12);
        if (bot(1) && plus >= 14 && !s.ende && Math.random() < 0.45) {
          laune = w === 1 ? 'froh' : 'grant'; zeichnen(); sagen(1, zufall(GEGNER[G.gegner][w === 1 ? 'stich' : 'au']));
          setTimeout(() => { if (L === lauf && !s.ende && laune !== 'ruhig') { laune = 'ruhig'; const kf = document.querySelector('#oben .kopf'); if (kf) kf.outerHTML = kopf(1, laune); } }, 1800);
        }
        await pause(450);
        continue;
      }
      const p = s.dran;
      if (R.darfMelden(s) && R.summe(s, p) >= 66 && (bot(p) || opt.zaehlen)) {
        sagen(p, 'Genug!'); await pause(900); if (L !== lauf) return;
        R.tun(s, { t: 'genug' }); sichern(); continue;
      }
      if (bot(p)) {
        zeichnen();
        const z = await ueberlegen(L);
        if (L !== lauf) return;
        await ausfuehren(p, z);
        continue;
      }
      if (G.leute === 2 && (sicht !== p || !auf)) {
        const alt = G.gesehen && G.gesehen[p];
        await zudecken(p);
        if (L !== lauf) return;
        neu = alt ? s.hand[p].filter((c) => !alt.includes(c)) : [];
      }
      const z = await new Promise((r) => { warte = r; ab = performance.now() + 280; zeichnen(); });
      if (L !== lauf) return;
      await ausfuehren(p, z);
      if (G.leute === 2) { (G.gesehen = G.gesehen || [null, null])[p] = s.hand[p].slice(); }
    }
  }

  function grund(s) {
    const p = s.ende.sieger, v = 1 - p, a = R.summe(s, p);
    let t;
    if (s.ende.grund === 'falsch') return `${satz(v, 'hast', 'hat')} „Genug!“ gerufen, aber erst ${R.summe(s, v)} Augen.`;
    if (s.ende.grund === 'letzter') return `Keiner hat sich ausgemeldet. ${satz(p, 'machst', 'macht')} den letzten Stich.`;
    if (s.zu && s.zu.wer === v) return `${satz(v, 'hast', 'hat')} zugedreht und 66 nicht geschafft.`;
    t = `${satz(p, 'hast', 'hat')} ${a} Augen. `;
    const wann = s.zu ? ' beim Zudrehen' : '';
    if (s.ende.punkte === 3) t += `${satz(v, 'hattest', 'hatte')}${wann} noch keinen Stich.`;
    else if (s.ende.punkte === 2) t += `${satz(v, 'warst', 'war')}${wann} unter 33.`;
    else t += `${satz(v, 'hattest', 'hatte')}${wann} mindestens 33.`;
    return t;
  }

  async function ende(L) {
    const { s } = G, p = s.ende.sieger;
    if (!s.gezaehlt) {
      s.gezaehlt = true;
      G.rest[p] -= s.ende.punkte;
      if (G.rest[p] <= 0) {
        G.schneider = G.rest[1 - p] === 7;
        G.bummerl[1 - p] += G.schneider ? 2 : 1;
        if (!bot(p)) Bande.win(p);
        if (G.leute === 1) { const b = bilanz[G.gegner] = bilanz[G.gegner] || [0, 0]; b[p]++; merk('schnapsen.bilanz', bilanz); }
        if (G.turnier && tur) {
          Turnier.weiter(tur, p === 0, KRAFT);
          const r = Turnier.runde(tur);
          if (p === 0 && r === 3) speis[tur.preis] = (speis[tur.preis] || 0) + 1;
          else if (p === 1 && tur.plan[2].includes('du')) speis.krapfen = (speis.krapfen || 0) + 1;
          merk('schnapsen.speis', speis); turMerken();
        }
      }
      sichern();
    }
    laune = bot(1) ? (p === 1 ? 'froh' : 'grant') : 'ruhig';
    auf = true; warte = null; zeichnen();
    if (bot(1)) sagen(1, zufall(GEGNER[G.gegner][laune]));
    Ton.spiel(bot(p) ? 'aus' : 'sieg'); if (!bot(p)) brummen([20, 60, 40]);
    await pause(1300);
    if (L !== lauf) return;
    const fertig = G.rest[p] <= 0, n = s.ende.punkte;
    const kopfzeile = fertig ? (name(p) === 'Du' ? 'Bummerl gewonnen!' : `${name(p)} gewinnt das Bummerl`) : `${n} ${n === 1 ? 'Punkt' : 'Punkte'} für ${name(p) === 'Du' ? 'dich' : name(p)}`;
    blatt(`<h1>${kopfzeile}</h1><p>${grund(s)}</p>
      ${fertig && G.schneider ? `<p><b>Schneider!</b> ${satz(1 - p, 'hast', 'hat')} keinen einzigen Punkt, das zählt doppelt.</p>` : ''}
      <div class="stand">${[0, 1].map((i) => `<div>${kopf(i, i === p ? 'froh' : 'grant')}<strong>${name(i)}</strong>${deckel(i)}<span>${R.summe(s, i)} Augen</span></div>`).join('')}</div>
      <p class="klein">${fertig ? 'Jeder Punkt am Bierdeckel ist ein verlorenes Bummerl.' : 'Am Bierdeckel steht, was noch zum Bummerl fehlt.'}</p>
      ${fertig && G.turnier ? '<button class="gross" data-tu="plan">Zum Turnierplan</button>' : `<button class="gross" data-tu="weiter">${fertig ? 'Nächstes Bummerl' : 'Weiter'}</button>`}
      ${fertig && !G.turnier ? '<button class="flach" data-tu="heim">Zur Spielauswahl</button>' : ''}`, 'ergebnis');
  }

  function austeilen() {
    if (G.rest[0] <= 0 || G.rest[1] <= 0) { G.rest = [7, 7]; G.schneider = false; }
    const geber = G.s ? 1 - G.s.geber : Math.random() < 0.5 ? 0 : 1;
    G.s = R.geben(geber); G.stapel = [[], []]; G.gesehen = null; neu = []; getan = [];
    sichern();
    // alles auf den Talon, dann von dort austeilen
    const { hand, talon } = G.s;
    G.s.hand = [[], []]; G.s.talon = [...hand[0], ...hand[1], ...talon];
    warte = null; auf = false; laune = 'ruhig'; legen(true);
    G.s.hand = hand; G.s.talon = talon;
    Ton.spiel('geben');
    if (G.leute === 1 && Math.random() < 0.6) setTimeout(() => G && !G.s.gespielt.length && sagen(1, zufall(GEGNER[G.gegner].geben)), 500);
    $('karten').classList.add('geben'); setTimeout(() => $('karten').classList.remove('geben'), 900);
    spielen(true);
  }

  function partie(leute, gegner, weiter, turnier = false) {
    zu(); halt = false; zeig = []; tipp = null;
    G = weiter || { leute, gegner, turnier, s: null, rest: [7, 7], bummerl: [0, 0], stapel: [[], []] };
    if (weiter) spielen(); else austeilen();
  }

  // ---------- Blätter: Start, Menü, Regeln ----------
  function blatt(h, kl = '') { const b = $('blatt'); b.hidden = false; b.className = kl; b.innerHTML = `<div class="innen">${h}</div>`; b.scrollTop = 0; }
  function zu() { $('blatt').hidden = true; }
  const heil = (g) => { try { return g && g.s && !(g.turnier && (g.rest[0] <= 0 || g.rest[1] <= 0)) && g.s.hand.length === 2 && g.stapel.length === 2 && (g.leute === 2 || GEGNER[g.gegner]) ? g : null; } catch (e) { return null; } };
  const alt = (n) => heil(lies(standKey(n), null));

  const schalter = () => `<div class="wahl" role="group" aria-label="Kartenblatt">${Object.entries(Bild.DECKS).map(([k, d]) => `<button data-tu="deck" data-w="${k}" aria-pressed="${opt.deck === k}"><span>${[0, 1, 2, 3].map((f) => Bild.zeichen(k, f)).join('')}</span>${d.name}</button>`).join('')}</div>`;
  let wo = 'start';
  const bil = (k) => { const b = bilanz[k]; return b ? `${b[0]} : ${b[1]}` : 'neu'; };
  const kopfMit = (id, l) => (id === 'du' ? Bild.kopf('mensch', l, 0) : Bild.kopf(id, l));
  const wer = (id) => (id === 'du' ? 'Du' : GEGNER[id].name);

  function speisBlatt() {
    const n = Object.values(speis).reduce((a, b) => a + b, 0);
    blatt(`<h1>Deine Speis</h1><p>${n ? 'Alles beim Preisschnapsen gewonnen.' : 'Noch leer. Beim Preisschnapsen gibt es was zu holen.'}</p>
      <div class="regal">${Object.keys(Turnier.PREISE).map((k) => `<div class="${speis[k] ? '' : 'fehlt'}">${Turnier.bild(k)}<b>${speis[k] ? `${speis[k]} ×` : '?'}</b></div>`).join('')}</div>
      <button class="gross" data-tu="regelnzu">Zurück</button>`);
  }
  function plan() {
    wo = 'plan'; lauf++; warte = null; G = null; $('decke').hidden = true; $('blase').hidden = true;
    if (!tur) { tur = Turnier.neu(Object.keys(GEGNER), speis); turMerken(); merk(standKey('T'), null); }
    const r = Turnier.runde(tur), g = Turnier.gegner(tur), P = Turnier.PREISE[tur.preis], offen = alt('T');
    const siege = tur.plan.filter((p) => p.includes('du')).length - 1;
    let oben, unten;
    if (g) {
      oben = `<p>${P.name[0].toUpperCase() + P.name.slice(1)} für den Sieger. Wer ein Bummerl verliert, fliegt raus.</p>`;
      unten = `<button class="gross" data-tu="turnierspiel">${offen ? `Weiter gegen ${wer(g)}` : `${Turnier.RUNDEN[r]} gegen ${wer(g)}`}</button><button class="flach" data-tu="zumstart">Später weiterspielen</button>`;
    } else if (!tur.raus) {
      oben = `<h2>Gewonnen! Das wandert in deine Speis.</h2>`;
      unten = '<button class="gross" data-tu="turnierneu">Noch ein Turnier</button><button class="flach" data-tu="speis">Speis anschauen</button><button class="flach" data-tu="zumstart">Zum Anfang</button>';
    } else {
      oben = `<h2>${siege === 2 ? 'Zweiter Platz! Dafür gibt es einen Krapfen.' : `Im ${Turnier.RUNDEN[siege]} ausgeschieden.`}</h2><p>${wer(tur.plan[3][0])} trägt ${P.name.replace(/^ein /, 'den Preis heim: ein ').replace(/^eine /, 'den Preis heim: eine ')}.</p>`;
      unten = '<button class="gross" data-tu="turnierneu">Noch ein Turnier</button><button class="flach" data-tu="zumstart">Zum Anfang</button>';
    }
    const feld = (i, j) => { const id = (tur.plan[i] || [])[j]; const aus = id && tur.plan[i + 1] && tur.plan[i + 1][j >> 1] !== id;
      return `<div class="platz${id === 'du' ? ' ich' : ''}${aus ? ' aus' : ''}">${id ? `${kopfMit(id, aus ? 'grant' : 'ruhig')}<b>${wer(id)}</b>` : ''}</div>`; };
    const spalte = (i, n) => `<div class="spalte">${[...Array(n).keys()].map((j) => feld(i, j)).join('')}</div>`;
    const sieg = !g && !tur.raus;
    blatt(`<h1>Preisschnapsen</h1><div class="topf${sieg ? ' hurra' : ''}">${Turnier.bild(tur.raus && siege === 2 ? 'krapfen' : tur.preis)}</div>${oben}
      <div class="baum">${spalte(0, 8)}${spalte(1, 4)}${spalte(2, 2)}</div>${unten}`, 'plan');
    if (sieg) { Ton.spiel('preis'); brummen([30, 50, 30, 50, 80]); }
  }
  function start() {
    wo = 'start'; lauf++; warte = null; $('decke').hidden = true; $('blase').hidden = true;
    G = null;
    const n = Bande.players, a1 = alt(1), g = GEGNER[opt.gegner], b = bilanz[opt.gegner], lt = tur && Turnier.gegner(tur);
    const zweit = n === 1 ? '' : `<button class="zweit" data-tu="zweit">${Bild.kopf('mensch', 'froh', 0)}${Bild.kopf('mensch', 'froh', 1)}<span><b>Zu zweit</b>Ein Handy, die Karten bleiben geheim.</span></button>`;
    blatt(`<button class="rund heim" data-tu="heim" aria-label="Zurück zur Spielauswahl"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button>
      <h1 class="titel">Schnapsen</h1>
      ${a1 ? `<button class="gross" data-tu="weiterspielen">Weiter gegen ${GEGNER[a1.gegner].name}, ${a1.rest.map((x) => Math.max(0, x)).join(' : ')}</button>` : ''}
      <button class="banner" data-tu="turnier">${Turnier.bild(lt ? tur.preis : Object.keys(Turnier.PREISE).find((k) => !speis[k]) || 'gansl')}<span><b>Preisschnapsen</b>${lt ? `${Turnier.RUNDEN[Turnier.runde(tur)]} gegen ${wer(lt)}` : 'Drei Runden, acht Leute, ein Preis.'}</span></button>
      ${zweit}
      <h2>Oder ein einzelnes Bummerl</h2>
      <div class="runde">${Object.entries(GEGNER).map(([k, x]) => `<button data-tu="waehl" data-w="${k}" aria-pressed="${k === opt.gegner}">${Bild.kopf(k, k === opt.gegner ? 'froh' : 'ruhig')}<b>${x.name}</b><small>${bil(k)}</small></button>`).join('')}<button data-tu="speis" class="speis">${Turnier.bild('geselchtes')}<b>Speis</b><small>${Object.keys(speis).length} von ${Object.keys(Turnier.PREISE).length}</small></button></div>
      <p class="wen"><b>${g.name}, ${g.grad}.</b> ${g.text}${b ? ` Bummerl bisher: ${b[0]} gewonnen, ${b[1]} verloren.` : ''}</p>
      <button class="gross" data-tu="gegen">Gegen ${g.name} spielen</button>
      ${schalter()}
      <button class="flach" data-tu="regeln">Wie geht Schnapsen?</button>`, 'start');
  }
  function menue() {
    wo = 'menue';
    blatt(`<h1>Pause</h1><button class="gross" data-tu="zurueck">Weiterspielen</button>
      ${schalter()}
      <button class="zeile" data-tu="zaehlen" role="switch" aria-checked="${opt.zaehlen}"><span><b>Augen mitzählen</b>Aus: Du zählst selbst und rufst „Genug!“.</span><i></i></button>
      <button class="zeile" data-tu="ton" role="switch" aria-checked="${opt.ton}"><span><b>Ton</b></span><i></i></button>
      <button class="flach" data-tu="regeln">Regeln</button>
      ${G.turnier ? '<button class="flach" data-tu="zumplan">Zum Turnierplan</button>' : '<button class="flach" data-tu="neu">Neu anfangen</button>'}
      <button class="flach" data-tu="heim">Zur Spielauswahl</button>`);
  }
  function regeln() {
    const v = deck().voll, k = opt.deck === 'dd' ? 'Ober' : 'Dame';
    blatt(`<h1>So geht Schnapsen</h1>
      <p>Wer zuerst <b>66 Augen</b> hat, gewinnt die Runde. Augen stecken in den Karten, die du mit Stichen holst.</p>
      <table>${[4, 3, 2, 1, 0].map((r) => `<tr><td>${v[r]}</td><td>${R.WERT[r]}</td></tr>`).join('')}</table>
      <h2>Der Stich</h2><p>Einer spielt aus, der andere gibt zu. Die höhere Karte derselben Farbe gewinnt, Atout sticht alles andere. Solange der Talon offen liegt, darfst du zugeben, was du willst. Danach ziehen beide nach, der Sieger zuerst.</p>
      <h2>Zwanzger und Vierzger</h2><p>König und ${k} einer Farbe bringen beim Ausspielen 20 Augen, in Atout 40. Sie zählen, sobald du einen Stich hast.</p>
      <h2>Atout-${v[0]} tauschen</h2><p>Bist du am Ausspielen, kannst du den Atout-${v[0]} gegen die offene Atoutkarte tauschen.</p>
      <h2>Zudrehen</h2><p>Glaubst du, dass deine Karten für 66 reichen, drehst du zu. Keiner zieht mehr nach. Schaffst du es nicht, bekommt der andere 2 Punkte, ohne Stich beim Zudrehen sogar 3.</p>
      <h2>Farbzwang</h2><p>Ist zugedreht oder der Talon leer, musst du die Farbe zugeben und drüber, wenn du kannst. Hast du die Farbe nicht, musst du mit Atout stechen.</p>
      <h2>Kleine Hilfen</h2><p>„Tipp“ verrät dir, was der Hofrat spielen würde. Tippst du auf deinen Stichhaufen, siehst du deinen letzten Stich. Nach jedem Stich geht es mit einem Tipp auf den Tisch schneller weiter.</p>
      <h2>Punkte</h2><p>3 Punkte, wenn der andere keinen Stich hat, 2 Punkte unter 33 Augen, sonst 1. Hat niemand 66, bringt der letzte Stich 1 Punkt. Jeder startet bei 7 und zählt hinunter. Wer bei 0 ist, gewinnt, der andere hat ein <b>Bummerl</b>.</p>
      <button class="gross" data-tu="regelnzu">Verstanden</button>`);
  }
  const wieder = () => (wo === 'start' ? start() : wo === 'plan' ? plan() : menue());
  const TU = {
    heim: () => { if (G) sichern(); Bande.home(); },
    menue: () => { halt = true; menue(); },
    zurueck: () => { halt = false; zu(); if (G.s.ende) spielen(); else zeichnen(); },
    regeln, regelnzu: wieder,
    deck: (b) => { opt.deck = b.dataset.w; optMerken(); malen(); if (G) zeichnen(); wieder(); },
    zaehlen: () => { opt.zaehlen = !opt.zaehlen; optMerken(); menue(); },
    ton: () => { opt.ton = !opt.ton; optMerken(); menue(); },
    waehl: (b) => { const y = $('blatt').scrollTop; opt.gegner = b.dataset.w; optMerken(); start(); $('blatt').scrollTop = y; },
    gegen: () => partie(1, opt.gegner),
    turnier: () => { if (tur && !Turnier.gegner(tur)) tur = null; plan(); },
    turnierneu: () => { tur = null; plan(); },
    turnierspiel: () => { const g = Turnier.gegner(tur), a = alt('T'); partie(1, g, a && a.gegner === g ? a : null, true); },
    plan, zumplan: () => { halt = false; sichern(); plan(); }, zumstart: start,
    speis: speisBlatt, tipp: rat, letzter: letzterStich,
    zweit: () => partie(2, null, alt(2)),
    weiterspielen: () => partie(1, null, alt(1)),
    neu: () => { halt = false; merk(standKey(G.leute), null); if (Bande.players === 2) partie(2); else { G = null; start(); } },
    weiter: () => { zu(); austeilen(); },
  };

  addEventListener('resize', () => { messen(); if (G) zeichnen(true); });
  malen(); messen();
  if (Bande.players === 2) partie(2, null, alt(2)); else start();
  document.fonts.ready.then(() => { messen(); if (G) zeichnen(true); });
})();
