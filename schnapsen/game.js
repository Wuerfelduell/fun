/* Ablauf und Oberfläche. Alle 20 Karten sind feste Elemente; legen() rechnet für jede den Platz aus,
   die Bewegung dazwischen macht CSS. */
(() => {
  const R = window.Regeln, $ = (id) => document.getElementById(id);
  const GEGNER = {
    ferdl: { name: 'Ferdl', stufe: 'leicht', text: 'Spielt nach Gefühl, zählt nie mit.', geben: ['Prost!', 'Schau ma mal.', 'Na servas.'], froh: ['Ha! Hast des gsehn?', 'Mei, a Glück.'], grant: ['Geh bitte!', 'I brauch no a Bier.'] },
    resi: { name: 'Resi', stufe: 'mittel', text: 'Wirtin. Merkt sich, was gefallen ist.', geben: ['Gspielt wird!', 'Pass auf, gell?', 'I hab Zeit.'], froh: ['Des war sauber.', 'So macht ma des.'], grant: ['Na wart.', 'Zahlst trotzdem.'] },
    hofrat: { name: 'Hofrat', stufe: 'schwer', text: 'Rechnet jeden Stich bis zum Ende durch.', geben: ['Habe die Ehre.', 'Bitte sehr.', 'Nur zu.'], froh: ['Wie erwartet.', 'Küss die Hand.'], grant: ['Unerhört.', 'Respekt.'] },
  };
  const zufall = (l) => l[Math.floor(Math.random() * l.length)];

  // ---------- Speicher ----------
  const lies = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch (e) { return v; } };
  const merk = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* dann eben nicht */ } };
  const opt = { deck: 'dd', zaehlen: true, ton: true, gegner: 'resi', ...lies('schnapsen.opt', {}) };
  if (!Bild.DECKS[opt.deck]) opt.deck = 'dd';
  if (!GEGNER[opt.gegner]) opt.gegner = 'resi';
  Ton.an(opt.ton);
  const optMerken = () => { merk('schnapsen.opt', opt); Ton.an(opt.ton); };
  const standKey = (n) => `schnapsen.stand${n}`;
  const sichern = () => merk(standKey(G.leute), G);

  let G = null;       // { leute, gegner, s, rest, bummerl, stapel }
  let lauf = 0;       // jede neue Partie macht ältere Abläufe ungültig
  let sicht = 0;      // wer unten sitzt
  let auf = true;     // liegt die untere Hand offen?
  let warte = null;   // offene Eingabe
  let ab = 0;         // erst ab diesem Zeitpunkt zählt ein Tipp, sonst spielt ein Doppeltipp eine Karte
  let getan = [];     // was der andere vor dem Weitergeben angesagt hat
  let halt = false;   // App hat angehalten
  let neu = [];       // eben gezogene Karten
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
    while (rest > 0 || halt) { await new Promise((r) => setTimeout(r, Math.min(50, Math.max(rest, 20)))); if (!halt) rest -= 50; if (L !== lauf) break; }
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

  function legen(sofort) {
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
    $('unten').innerHTML = `${deckel(sicht)}<div class="wer"><span>${augenText(sicht) || `<b>${name(sicht)}</b>`}</span><em id="hinweis">${hinweis()}</em></div>`;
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

  // ---------- Eingabe ----------
  function antworten(z) { const w = warte; warte = null; sicher = false; neu = []; w(z); }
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
    if (bot(p)) await pause(z.t === 'ansage' ? 700 : 1000);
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
        await pause(1150);
        if (L !== lauf) return;
        getan = [];
        const k = s.tisch.map((t) => t.c), w = R.stichSieger(s), vor = s.hand[sicht].slice();
        R.einziehen(s);
        G.stapel[w].push(...k);
        neu = s.hand[sicht].filter((c) => !vor.includes(c));
        if (G.leute === 2 && s.dran !== sicht) auf = false;
        Ton.spiel('stich'); sichern(); zeichnen();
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
      }
      sichern();
    }
    laune = bot(1) ? (p === 1 ? 'froh' : 'grant') : 'ruhig';
    auf = true; warte = null; zeichnen();
    if (bot(1)) sagen(1, zufall(GEGNER[G.gegner][laune]));
    Ton.spiel(bot(p) ? 'aus' : 'sieg');
    await pause(1300);
    if (L !== lauf) return;
    const fertig = G.rest[p] <= 0, n = s.ende.punkte;
    const kopfzeile = fertig ? (name(p) === 'Du' ? 'Bummerl gewonnen!' : `${name(p)} gewinnt das Bummerl`) : `${n} ${n === 1 ? 'Punkt' : 'Punkte'} für ${name(p) === 'Du' ? 'dich' : name(p)}`;
    blatt(`<h1>${kopfzeile}</h1><p>${grund(s)}</p>
      ${fertig && G.schneider ? `<p><b>Schneider!</b> ${satz(1 - p, 'hast', 'hat')} keinen einzigen Punkt, das zählt doppelt.</p>` : ''}
      <div class="stand">${[0, 1].map((i) => `<div>${kopf(i, i === p ? 'froh' : 'grant')}<strong>${name(i)}</strong>${deckel(i)}</div>`).join('')}</div>
      <p class="klein">${fertig ? 'Jeder Punkt am Bierdeckel ist ein verlorenes Bummerl.' : 'Am Bierdeckel steht, was noch zum Bummerl fehlt.'}</p>
      <button class="gross" data-tu="weiter">${fertig ? 'Nächstes Bummerl' : 'Weiter'}</button>
      ${fertig ? '<button class="flach" data-tu="heim">Zur Spielauswahl</button>' : ''}`, 'ergebnis');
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

  function partie(leute, gegner, weiter) {
    zu();
    G = weiter || { leute, gegner, s: null, rest: [7, 7], bummerl: [0, 0], stapel: [[], []] };
    if (weiter) spielen(); else austeilen();
  }

  // ---------- Blätter: Start, Menü, Regeln ----------
  function blatt(h, kl = '') { const b = $('blatt'); b.hidden = false; b.className = kl; b.innerHTML = `<div class="innen">${h}</div>`; b.scrollTop = 0; }
  function zu() { $('blatt').hidden = true; }
  const heil = (g) => { try { return g && g.s && g.s.hand.length === 2 && g.stapel.length === 2 && (g.leute === 2 || GEGNER[g.gegner]) ? g : null; } catch (e) { return null; } };
  const alt = (n) => heil(lies(standKey(n), null));

  const schalter = () => `<div class="wahl" role="group" aria-label="Kartenblatt">${Object.entries(Bild.DECKS).map(([k, d]) => `<button data-tu="deck" data-w="${k}" aria-pressed="${opt.deck === k}"><span>${[0, 1, 2, 3].map((f) => Bild.zeichen(k, f)).join('')}</span>${d.name}</button>`).join('')}</div>`;
  let wo = 'start';
  function start() {
    wo = 'start'; lauf++; warte = null; $('decke').hidden = true; $('blase').hidden = true;
    const n = Bande.players, a1 = alt(1);
    const zweit = n === 1 ? '' : `<button class="zweit" data-tu="zweit">${Bild.kopf('mensch', 'froh', 0)}${Bild.kopf('mensch', 'froh', 1)}<span><b>Zu zweit</b>Ein Handy, die Karten bleiben geheim.</span></button>`;
    blatt(`<button class="rund heim" data-tu="heim" aria-label="Zurück zur Spielauswahl"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button>
      <h1 class="titel">Schnapsen</h1>
      ${a1 ? `<button class="gross" data-tu="weiterspielen">Weiter gegen ${GEGNER[a1.gegner].name}, ${a1.rest.map((x) => Math.max(0, x)).join(' : ')}</button>` : ''}
      <h2>Wer sitzt dir gegenüber?</h2>
      <div class="gegner">${Object.entries(GEGNER).map(([k, g]) => `<button data-tu="gegen" data-w="${k}">${Bild.kopf(k, 'ruhig')}<span><b>${g.name}</b>${g.text}</span><i>${g.stufe}</i></button>`).join('')}${zweit}</div>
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
      <button class="flach" data-tu="neu">Neu anfangen</button>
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
      <h2>Punkte</h2><p>3 Punkte, wenn der andere keinen Stich hat, 2 Punkte unter 33 Augen, sonst 1. Hat niemand 66, bringt der letzte Stich 1 Punkt. Jeder startet bei 7 und zählt hinunter. Wer bei 0 ist, gewinnt, der andere hat ein <b>Bummerl</b>.</p>
      <button class="gross" data-tu="regelnzu">Verstanden</button>`);
  }
  const wieder = () => (wo === 'start' ? start() : menue());
  const TU = {
    heim: () => { if (G) sichern(); Bande.home(); },
    menue: () => { halt = true; menue(); },
    zurueck: () => { halt = false; zu(); if (G.s.ende) spielen(); else zeichnen(); },
    regeln, regelnzu: wieder,
    deck: (b) => { opt.deck = b.dataset.w; optMerken(); malen(); if (G) zeichnen(); wieder(); },
    zaehlen: () => { opt.zaehlen = !opt.zaehlen; optMerken(); menue(); },
    ton: () => { opt.ton = !opt.ton; optMerken(); menue(); },
    gegen: (b) => { opt.gegner = b.dataset.w; optMerken(); partie(1, opt.gegner); },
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
