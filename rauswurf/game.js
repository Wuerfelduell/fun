/* Ablauf und Oberfläche. Die Regeln stehen in regeln.js, hier wird nur gezeigt und gefragt. */
(() => {
  const R = window.Regeln, B = window.Bilder, { N, KARTEN } = R;
  const $ = (id) => document.getElementById(id);
  const NAME = Bande.names, SPEICHER = 'rauswurf.stand', WAHL = 'rauswurf.wahl', ERSTE = 'rauswurf.erste';
  const RUFE = ['Raus!', 'Baba!', 'Pfiat di!', 'Hopp!', 'Schleich di!'];
  const PLAETZE = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] };
  const hell = (p) => p === 2 || p >= 4;   // auf Gelb, Pink und Türkis gehört dunkle Schrift

  let s = null;            // Spielstand
  let lauf = 0;            // zählt Partien, damit alte Abläufe still enden
  let antwort = null;      // wartende Eingabe eines Menschen
  let offen = false;       // Karten des Menschen am Zug aufgedeckt?
  let zeigD = [];          // Deckel, wie sie gerade auf dem Brett liegen
  let zeigP = [];          // Figuren, wie sie gerade stehen: zeigP[p][i] = {pos, x, y}
  let wirtOrt = null, fig = [], wirtEl = null;
  let tippziele = [], pause = false, dice = [];
  let eile = false;        // Bots im Zeitraffer, bis wieder ein Mensch dran ist

  const KLEIN = 0.82;      // draußen stehen die Figuren enger
  const tempo = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.5 : 1);
  const bot = (p) => s.spieler[p].bot;
  const menschen = () => s.spieler.filter((p) => !p.bot).length;
  const nurIch = (p) => !bot(p) && menschen() === 1;
  const sichern = () => { try { if (s.phase === 'ende') localStorage.removeItem(SPEICHER); else localStorage.setItem(SPEICHER, JSON.stringify(s)); } catch (e) { /* ohne Speicher eben nicht */ } };
  const text = (t) => { $('text').textContent = t; };
  Bande.onPause((an) => { pause = an; });

  /* ---------- Zeit ---------- */
  /** Ruft fn(0..1) über ms Millisekunden auf; steht still, solange die App pausiert. */
  function spiele(ms, fn) {
    ms *= tempo() * (eile && s && bot(s.amZug) ? 0.3 : 1);
    return new Promise((ok) => {
      let t = 0, vor = performance.now();
      const bild = (jetzt) => {
        if (!pause) t += Math.min(60, jetzt - vor);
        vor = jetzt;
        const k = Math.min(1, t / ms);
        fn(k);
        if (k < 1) requestAnimationFrame(bild); else ok();
      };
      requestAnimationFrame(bild);
    });
  }
  const warte = (ms) => spiele(ms, () => {});

  /* ---------- Zeichnen ---------- */
  function setze(el, x, y, dreh = 0, gross = 1) {
    el.setAttribute('transform', `translate(${x.toFixed(2)} ${(y + 2.2).toFixed(2)}) scale(${gross.toFixed(3)}) rotate(${dreh.toFixed(1)} 0 -6)`);
    el._y = y;
  }
  /** Wer weiter unten steht, wird später gezeichnet. */
  function ordne() {
    const l = $('l-figuren');
    [...l.children].sort((a, b) => a._y - b._y).forEach((e) => l.appendChild(e));
  }
  const g = (inhalt) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = inhalt; return e; };
  const schatten = '<ellipse cx="0" cy=".4" rx="4.6" ry="1.7" fill="#2b1145" opacity=".28"/>';

  function baue() {
    $('brett').innerHTML = B.brett(s);
    fig = s.spieler.map((sp, p) => sp.fig.map(() => { const e = g(`${schatten}<g class="kerl">${B.GAST[p]()}</g>`); $('l-figuren').appendChild(e); return e; }));
    wirtEl = g(schatten.replace('4.6', '6') + B.WIRT);
    $('l-figuren').appendChild(wirtEl);
    $('brett').firstChild.addEventListener('pointerdown', getippt);
    gleiche();
  }
  /** Bild genau auf den Spielstand bringen. */
  function gleiche() {
    zeigP = s.spieler.map((sp, p) => sp.fig.map((f, i) => { const [x, y] = B.ort(s, sp.seat, f.pos, i); setze(fig[p][i], x, y, 0, f.pos < 0 ? KLEIN : 1); return { pos: f.pos, x, y }; }));
    wirtOrt = s.wirt;
    setze(wirtEl, ...B.FELD[s.wirt]);
    zeigD = s.deckel.map((d) => ({ ...d }));
    klebt(); deckel(); wuerfel(); leute(); ordne();
  }
  function klebt() {
    s.spieler.forEach((sp, p) => sp.fig.forEach((f, i) => {
      const e = fig[p][i]; let k = e.querySelector('.kleb');
      if (f.klebt && !k) { k = g('<ellipse cx="0" cy=".6" rx="5.4" ry="2.3" fill="#ff7fb8"/><path d="M-4 .2L-2.5-3M4 .2L2.5-3" stroke="#ff7fb8" stroke-width="1.2" stroke-linecap="round"/>'); k.setAttribute('class', 'kleb'); e.appendChild(k); } else if (!f.klebt && k) k.remove();
    }));
  }
  const darfSehen = (p) => p >= 0 && !bot(p) && (nurIch(p) || (offen && p === s.amZug));
  function deckel() { $('l-deckel').innerHTML = zeigD.map((d) => B.deckel(d.feld, d.von, darfSehen(d.von) ? d.art : null)).join(''); }

  function wuerfel() {
    dice = s.wuerfel.map((w) => ({ ...w }));
    $('l-wuerfel').innerHTML = dice.map((w, d) => `<g transform="translate(${B.WURF[d].join(' ')}) rotate(${d ? 9 : -7})" opacity="${w.weg ? 0.28 : 1}">${B.wuerfel(w.n)}</g>`).join('');
  }

  const KARTE_MINI = '<svg viewBox="0 0 9 12"><rect x=".5" y=".5" width="8" height="11" rx="2" fill="currentColor"/></svg>';
  function leute() {
    $('leute').className = s.spieler.length > 4 ? 'eng' : '';
    $('leute').innerHTML = s.spieler.map((sp, p) => {
      const da = sp.fig.filter((f) => f.pos >= N).length;
      return `<div class="wer ${p === s.amZug ? 'dran' : ''} ${hell(p) ? 'hell' : ''}" style="--c:${B.FARBE[p]}">${B.kopfbild(p)}<div><b>${nurIch(p) ? 'Du' : NAME[p]}</b><div class="stand" aria-label="${da} am Tisch, ${sp.hand.length} Karten">${sp.fig.map((_, i) => `<i class="${i < da ? 'da' : ''}"></i>`).join('')}${KARTE_MINI}${sp.hand.length}</div></div></div>`;
    }).join('');
    $('tresen').style.setProperty('--ich', B.FARBE[s.amZug]);
  }

  /** Untere Leiste: Knopf rechts und die Hand. */
  function knopf(t, fn) { const k = $('knopf'); k.hidden = !t; k.textContent = t || ''; k.onclick = fn || null; k.classList.remove('leise'); }
  function hand(aktiv) {
    const h = $('hand'); h.className = ''; h.innerHTML = '';
    // Allein gegen Bots bleiben die eigenen Karten immer sichtbar, sonst die von dem, der dran ist.
    const p = menschen() === 1 ? s.spieler.findIndex((x) => !x.bot) : s.amZug;
    const sicht = darfSehen(p), karten = s.spieler[p].hand;
    for (let k = 0; k < R.HAND_MAX; k++) {
      const art = karten[k];
      if (!art) { const d = document.createElement('div'); d.className = 'karte leer'; h.appendChild(d); continue; }
      const b = document.createElement('button');
      if (sicht) {
        const geht = aktiv && R.kartenZiele(s, art).length > 0;
        b.className = 'karte' + (geht ? '' : ' nicht');
        b.innerHTML = `${B.kartenbild(art)}<span>${KARTEN[art].name}</span>`;
        if (aktiv) b.onclick = () => karteAnsehen(k);
      } else {
        b.className = 'karte zu';
        b.innerHTML = aktiv ? '<span>Karte ansehen</span>' : '';
        b.setAttribute('aria-label', 'Verdeckte Karte');
        if (aktiv) b.onclick = () => { offen = true; Ton.karte(); deckel(); hand(true); };
      }
      h.appendChild(b);
    }
  }

  /* ---------- Tippen auf dem Brett ---------- */
  function getippt(e) {
    const svg = $('brett').firstChild, m = svg.getScreenCTM();
    if (!m) return;
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    let best = null, bd = 8.5;
    for (const z of tippziele) { const d = Math.hypot(z.x - q.x, z.y - q.y); if (d < bd) { bd = d; best = z; } }
    if (best) { e.preventDefault(); best.fn(); }
  }
  function leereZiele() {
    tippziele = [];
    if ($('l-marken')) { $('l-marken').innerHTML = ''; $('l-oben').innerHTML = ''; }
    fig.flat().forEach((e) => e.querySelector('.kerl').classList.remove('huepf'));
  }
  const RING = (x, y, f = '#fff', r = 5) => `<g transform="translate(${x} ${y})"><circle class="puls" r="${r}" fill="${f}" fill-opacity=".35" stroke="${f}" stroke-width="1.2"/></g>`;
  /** Zielmarke; zeichen ist eine Augenzahl oder leer, wirft malt sie rot. */
  const MARKE = (x, y, zeichen, wirft) => `${RING(x, y, wirft ? '#ff3b3b' : '#fff')}${zeichen ? `<g transform="translate(${x + 3.6} ${y - 4.4}) scale(.5)">${B.wuerfel(zeichen, wirft ? '#ffd0c9' : '#fff')}</g>` : ''}`;
  const ortVon = (p, i) => B.ort(s, s.spieler[p].seat, s.spieler[p].fig[i].pos, i);

  const fertig = (a) => { leereZiele(); knopf(null); const f = antwort; antwort = null; if (f) f(a); };

  /* ---------- Ein Mensch ist dran ---------- */
  function mensch() {
    return new Promise((ok) => { antwort = ok; frage(); });
  }
  function frage() {
    leereZiele(); hand(true);
    const p = s.amZug, ich = nurIch(p) ? 'Du bist' : `${NAME[p]} ist`;
    if (s.phase === 'wurf') {
      const draussen = s.spieler[p].fig.every((f) => f.pos < 0 || f.pos >= N);
      text(draussen ? `${ich} dran. Hinein mit ${s.haus === 'tuer' ? 'jeder Zahl' : '1 oder 6'}.` : `${ich} dran.`);
      knopf('Würfeln', () => fertig({ tu: 'wurf' }));
      tippziele = [{ x: 50, y: 57, fn: () => fertig({ tu: 'wurf' }) }];
      $('l-marken').innerHTML = '';
      return;
    }
    if (s.phase === 'wirt') {
      text('Pasch! Wohin soll der Wirt? Wer dort steht, fliegt raus.');
      knopf(null); hand(false);
      zeigeFelder(R.wirtZiele(s, R.paschWeite(s)), (feld) => fertig({ tu: 'wirt', feld }), true);
      return;
    }
    const zuege = R.zuege(s);
    if (!zuege.length) {
      text('Damit geht kein Zug. Vielleicht hilft eine Karte?');
      knopf('Fertig', () => fertig({ tu: 'ende' }));
      return;
    }
    knopf(null);
    const wer = [...new Set(zuege.map((z) => z.i))];
    text(wer.length === 1 ? 'Wohin damit?' : 'Welche Figur soll laufen?');
    waehleFigur(zuege, wer, wer.length === 1 ? wer[0] : null);
  }

  function waehleFigur(zuege, wer, i) {
    leereZiele();
    const p = s.amZug; let unten = '', oben = '';
    for (const k of wer) {
      const [x, y] = ortVon(p, k), meine = zuege.filter((z) => z.i === k);
      fig[p][k].querySelector('.kerl').classList.add('huepf');
      unten += k === i ? RING(x, y + 0.4, B.FARBE[p], 5.4) : RING(x, y + 0.4, '#fff', 4.8);
      tippziele.push({ x, y: y - 2, fn: () => { if (meine.length === 1) fertig({ tu: 'zug', d: meine[0].d, i: k }); else { Ton.schritt(2); text('Wohin damit?'); waehleFigur(zuege, wer, k); } } });
    }
    for (const z of zuege) {
      if (z.i !== i) continue;
      const [x, y] = B.ort(s, s.spieler[p].seat, z.pos, i);
      oben += MARKE(x, y, s.wuerfel[z.d].n, z.wirft);
      tippziele.push({ x, y, fn: () => fertig({ tu: 'zug', d: z.d, i }) });
    }
    $('l-marken').innerHTML = unten; $('l-oben').innerHTML = oben;
  }

  function zeigeFelder(felder, fn, opfer) {
    leereZiele();
    let o = '';
    for (const c of felder) {
      const [x, y] = B.FELD[c], w = opfer && R.wer(s, c);
      o += RING(x, y, w ? '#ff3b3b' : '#fff', 4.7);
      tippziele.push({ x, y, fn: () => fn(c) });
    }
    $('l-oben').innerHTML = o;
  }
  function zeigeFiguren(liste, fn, farbe = '#fff') {
    leereZiele();
    let o = '';
    for (const [p, i] of liste) {
      const [x, y] = ortVon(p, i);
      o += RING(x, y + 0.4, farbe, 5.2);
      fig[p][i].querySelector('.kerl').classList.add('huepf');
      tippziele.push({ x, y: y - 2, fn: () => fn(p, i) });
    }
    $('l-marken').innerHTML = o;
  }

  /* ---------- Karten ausspielen ---------- */
  function warumNicht(art) {
    if (R.kartenZu(s)) return 'Mehr Karten gehen in diesem Zug nicht.';
    if ((art === 'gezinkt' || art === 'nochmal') && s.phase === 'wurf') return 'Erst würfeln, dann geht sie.';
    return 'Die Karte passt gerade nicht.';
  }
  function wahlHand(h, knoepfe) {
    const box = $('hand'), art = s.spieler[s.amZug].hand[h];
    box.className = 'wahl';
    box.innerHTML = `<div class="karte">${B.kartenbild(art)}<span>${KARTEN[art].name}</span></div>`;
    for (const [t, fn, leise] of knoepfe) { const b = document.createElement('button'); b.className = 'gross' + (leise ? ' leise' : ''); b.textContent = t; b.onclick = fn; box.appendChild(b); }
  }
  function karteAnsehen(h) {
    const art = s.spieler[s.amZug].hand[h], ziele = R.kartenZiele(s, art), K = KARTEN[art];
    Ton.karte(); leereZiele(); knopf(null);
    text(ziele.length ? K.text : `${K.text} ${warumNicht(art)}`);
    wahlHand(h, ziele.length ? [[K.deckel ? 'Verdeckt legen' : 'Ausspielen', () => karteZielen(h, art, ziele)], ['Zurück', frage, 1]] : [['Zurück', frage, 1]]);
  }
  function karteZielen(h, art, ziele) {
    const los = (z) => fertig({ tu: 'karte', h, z }), p = s.amZug;
    wahlHand(h, [['Zurück', frage, 1]]);
    const einmal = (l) => [...new Map(l.map((x) => [x.join(), x])).values()];
    if (KARTEN[art].deckel) { text('Auf welches Feld? Die anderen sehen nur den Deckel.'); zeigeFelder(ziele.map((z) => z.feld), (feld) => los({ feld })); } else if (art === 'wirt') { text('Wohin soll der Wirt?'); zeigeFelder(ziele.map((z) => z.feld), (feld) => los({ feld }), true); } else if (art === 'schubser') { text('Wen schubsen?'); zeigeFiguren(ziele.map((z) => [z.p, z.j]), (q, j) => los({ p: q, j }), '#ff3b3b'); } else if (art === 'stamperl') { text('Wer kriegt das Stamperl?'); zeigeFiguren(ziele.map((z) => [p, z.i]), (_, i) => los({ i })); } else if (art === 'kugel') { text('Wer soll kegeln?'); zeigeFiguren(ziele.map((z) => [p, z.i]), (_, i) => los({ i })); } else if (art === 'platzda') {
      const zweite = (i) => { text('Und mit wem tauschen?'); zeigeFiguren(ziele.filter((z) => z.i === i).map((z) => [z.p, z.j]), (q, j) => los({ i, p: q, j }), '#ff3b3b'); };
      const meine = einmal(ziele.map((z) => [p, z.i]));
      if (meine.length === 1) zweite(meine[0][1]); else { text('Welche eigene Figur tauschen?'); zeigeFiguren(meine, (_, i) => zweite(i)); }
    } else if (art === 'langfinger') {
      if (ziele.length === 1) { los(ziele[0]); return; }
      text('Wem in die Tasche greifen?');
      const box = $('hand'); box.innerHTML = '';
      for (const z of ziele) { const b = document.createElement('button'); b.className = 'gross'; b.textContent = NAME[z.p]; b.style.background = B.FARBE[z.p]; if (hell(z.p)) b.style.color = B.TINTE; b.onclick = () => los(z); box.appendChild(b); }
      knopf('Zurück', frage); $('knopf').classList.add('leise');
    } else if (art === 'gezinkt') {
      text('Welche Zahl darf es sein?');
      const box = $('hand'); box.className = 'zahlen'; box.innerHTML = '';
      s.wuerfel.forEach((w, d) => {
        if (w.weg) return;
        const r = document.createElement('div'); r.className = 'reihe';
        for (let n = 1; n <= 6; n++) {
          const b = document.createElement('button');
          b.innerHTML = `<svg viewBox="-6 -6 12 12.5">${B.wuerfel(n, n === w.n ? '#cdbfa0' : '#fff')}</svg>`;
          b.setAttribute('aria-label', `Würfel ${d + 1} auf ${n}`); b.disabled = n === w.n;
          b.onclick = () => los({ d, n }); r.appendChild(b);
        }
        box.appendChild(r);
      });
      knopf('Zurück', frage); $('knopf').classList.add('leise');
    } else los({});
  }

  /* ---------- Ereignisse zeigen ---------- */
  function ruf(x, y, t) {
    const e = g(`<text class="ruf">${t}</text>`); e.setAttribute('transform', 'scale(0)'); $('l-oben').appendChild(e);
    const bx = Math.max(17, Math.min(83, x)), by = Math.max(14, y - 9);
    spiele(1000, (k) => { const q = Math.min(1, k * 6); e.setAttribute('transform', `translate(${bx} ${by - k * 4}) rotate(-6) scale(${(0.4 + 0.6 * q).toFixed(2)})`); e.setAttribute('opacity', k > 0.75 ? (1 - k) * 4 : 1); }).then(() => e.remove());
  }
  async function gehe(el, von, nach, ms, bogen = 2.5, dreh = 0) {
    await spiele(ms, (k) => setze(el, von[0] + (nach[0] - von[0]) * k, von[1] + (nach[1] - von[1]) * k - Math.sin(Math.PI * k) * bogen, dreh * k));
    setze(el, nach[0], nach[1]);
  }
  async function schritte(p, i, von, nach, ms) {
    const seat = s.spieler[p].seat, el = fig[p][i], r = Math.sign(nach - von);
    let a = [zeigP[p][i].x, zeigP[p][i].y], k = von;
    $('l-figuren').appendChild(el);
    while (k !== nach) {
      // am Tisch geht es direkt zum Stuhl
      k = von < N && k + r >= N ? nach : k + r;
      const b = B.ort(s, seat, k, i);
      await gehe(el, a, b, ms); Ton.schritt(k); a = b;
    }
    zeigP[p][i] = { pos: nach, x: a[0], y: a[1] };
    ordne();
  }
  const wen = (p) => (nurIch(p) ? 'dich' : NAME[p]);
  /** „Du wirfst" / „Rot wirft" */
  const tut = (p, du, er) => (nurIch(p) ? `Du ${du}` : `${NAME[p]} ${er}`);

  async function zeige(ev) {
    for (const e of ev) {
      if (e.t === 'dran') {
        offen = false; leute(); deckel(); wuerfel(); hand(false); text(`${nurIch(e.p) ? 'Du bist' : NAME[e.p] + ' ist'} dran.`);
        if (!bot(e.p)) { eile = false; knopf(null); if (menschen() > 1) await weitergeben(e.p); }
      } else if (e.t === 'wurf') {
        Ton.wurf(); text(bot(s.amZug) ? `${NAME[s.amZug]} würfelt.` : 'Die Würfel rollen.');
        const ziel = [e.a, e.b]; let alt = -1, z = [1, 1];
        await spiele(620, (k) => {
          const t = Math.floor(k * 9); if (t !== alt) { alt = t; z = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]; }
          if (k === 1) z = ziel;
          $('l-wuerfel').innerHTML = [0, 1].map((d) => `<g transform="translate(${B.WURF[d][0] + (d ? 1 : -1) * (1 - k) * 9} ${B.WURF[d][1] - Math.abs(Math.sin(k * 9.42)) * 9 * (1 - k)}) rotate(${(d ? 9 : -7) + (1 - k) * (d ? 400 : -460)})">${B.wuerfel(z[d])}</g>`).join('');
        });
        wuerfel(); await warte(150);
      } else if (e.t === 'pasch') { ruf(50, 62, 'Pasch!'); Ton.gut(); await warte(bot(s.amZug) ? 500 : 250); } else if (e.t === 'lauf') { wuerfel(); await schritte(e.p, e.i, e.von, e.nach, 115); } else if (e.t === 'rutsch') { text(e.nach < e.von ? `${tut(e.p, 'rutschst', 'rutscht')} zurück.` : `${tut(e.p, 'läufst', 'läuft')} beschwingt weiter.`); await schritte(e.p, e.i, e.von, e.nach, 75); } else if (e.t === 'raus') await raus(e);
      else if (e.t === 'karte') { Ton.karte(); leute(); if (bot(s.amZug) || e.p === s.amZug) hand(false); } else if (e.t === 'gespielt') { Ton.karte(); leute(); hand(false); text(`${tut(e.p, 'spielst', 'spielt')} ${KARTEN[e.art].name}`); if (bot(e.p)) await zeigKarte(e.art); } else if (e.t === 'gelegt') {
        const d = s.deckel.find((x) => x.feld === e.feld); zeigD.push({ ...d }); Ton.deckel(); deckel(); leute(); hand(false);
        text(`${tut(e.p, 'legst', 'legt')} einen Deckel aus. Was wohl drunter ist?`);
        const [x, y] = B.FELD[e.feld]; $('l-oben').innerHTML = RING(x, y); await warte(bot(e.p) ? 1100 : 350); $('l-oben').innerHTML = '';
      } else if (e.t === 'deckel') {
        zeigD = zeigD.filter((d) => d.feld !== e.feld); deckel();
        if (KARTEN[e.art].boese) Ton.schlecht(); else Ton.gut();
        text(`${KARTEN[e.art].name}! ${{ luke: 'Da geht es abwärts.', knall: 'Deckung!', lacke: 'Da rutscht man aus.', kleber: 'Eine Runde festgeklebt.', freibier: 'Das beflügelt.', fund: 'Zwei Karten!' }[e.art]}`);
        await zeigKarte(e.art, B.FELD[e.feld]); klebt();
      } else if (e.t === 'aufgeraeumt') { zeigD = zeigD.filter((d) => d.feld !== e.feld); deckel(); text(`Der Wirt räumt einen Deckel weg: ${KARTEN[e.art].name}.`); await warte(900); } else if (e.t === 'wirt') {
        text('Der Wirt kommt!'); $('l-figuren').appendChild(wirtEl);
        while (wirtOrt !== e.nach) { const a = B.FELD[wirtOrt]; wirtOrt = R.mod(wirtOrt + 1); await gehe(wirtEl, a, B.FELD[wirtOrt], 95, 1.6); Ton.wirt(); }
        ordne();
      } else if (e.t === 'tausch') {
        const a = zeigP[e.p][e.i], b = zeigP[e.q][e.j], A = [a.x, a.y], C = [b.x, b.y];
        await Promise.all([gehe(fig[e.p][e.i], A, C, 600, 9), gehe(fig[e.q][e.j], C, A, 600, -5)]);
        zeigP[e.p][e.i] = { x: C[0], y: C[1] }; zeigP[e.q][e.j] = { x: A[0], y: A[1] }; Ton.gut(); ordne();
      } else if (e.t === 'gedreht') { wuerfel(); Ton.deckel(); await warte(300); } else if (e.t === 'geklaut') { Ton.karte(); leute(); hand(false); text(`${tut(e.p, 'klaust', 'klaut')} ${nurIch(e.q) ? 'dir' : NAME[e.q]} eine Karte.`); await warte(1000); } else if (e.t === 'neuwurf') { Ton.wurf(); wuerfel(); await warte(350); } else if (e.t === 'neudeckel') {
        zeigD.push({ ...s.deckel.find((x) => x.feld === e.feld) }); Ton.deckel(); deckel(); text('Noch ein Bierdeckel liegt herum.');
        const [x, y] = B.FELD[e.feld]; $('l-oben').innerHTML = RING(x, y); await warte(800); $('l-oben').innerHTML = '';
      } else if (e.t === 'kugel') await kugel(e);
      else if (e.t === 'warnung') { Ton.wirt(); text('Der Wirt gähnt. In 5 Runden ist Zapfenstreich!'); ruf(50, 60, 'Letzte Runden!'); await warte(1700); } else if (e.t === 'zapfen') { Ton.wirt(); text('Zapfenstreich! Es zählt, wer am weitesten ist.'); ruf(50, 60, 'Zapfenstreich!'); await warte(1700); } else if (e.t === 'bleibt') await warte(250);
      else if (e.t === 'sitzt') { leute(); Ton.sitzt(); const z = zeigP[e.p][e.i]; ruf(z.x, z.y, 'Prost!'); text(`${tut(e.p, 'hast', 'hat')} einen Platz am Stammtisch.`); await warte(600); }
    }
    gleiche();
  }
  /** Das Handy wandert: groß zeigen, wer jetzt dran ist. */
  async function weitergeben(p) {
    const e = g(`<rect x="-31" y="-13" width="62" height="26" rx="8" fill="#2b1145" opacity=".3" transform="translate(.6 1.2)"/><rect x="-31" y="-13" width="62" height="26" rx="8" fill="${B.FARBE[p]}"/><circle cx="-18" cy="0" r="10" fill="#fff4de"/><g transform="translate(-18 13) scale(1.25)"><g transform="translate(0 0)">${B.GAST[p]()}</g></g><text class="dran-text" x="8" y="3.2" fill="${hell(p) ? B.TINTE : '#fff'}">${NAME[p]}</text>`);
    e.setAttribute('transform', 'scale(0)');
    $('l-oben').appendChild(e);
    await spiele(850, (k) => e.setAttribute('transform', `translate(50 57) scale(${Math.min(1, k * 7, (1 - k) * 9).toFixed(3)})`));
    e.remove();
  }
  async function kugel(e) {
    text('Die Kugel rollt!');
    const k = g('<g class="ball"><ellipse cy="3" rx="3" ry="1" fill="#2b1145" opacity=".3"/><circle r="3.1" fill="#2b1145"/><circle cx="-.7" cy="-1" r=".5" fill="#fff"/><circle cx=".9" cy="-1" r=".5" fill="#fff"/></g>'); k.setAttribute('transform', 'scale(0)'); $('l-oben').appendChild(k);
    for (let c = e.von; c !== e.nach;) {
      const a = B.FELD[c]; c = R.mod(c + 1); const b = B.FELD[c];
      await spiele(90, (t) => k.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t} ${a[1] + (b[1] - a[1]) * t}) rotate(${t * 180})`));
      Ton.wirt();
    }
    k.remove();
  }
  async function zeigKarte(art, ort) {
    const e = g(''); e.setAttribute('transform', 'scale(0)'); $('l-oben').appendChild(e);
    e.innerHTML = `<rect x="-11" y="-13" width="22" height="26" rx="3.5" fill="#2b1145" opacity=".3" transform="translate(.6 1.2)"/><rect x="-11" y="-13" width="22" height="26" rx="3.5" fill="#fff"/><g transform="translate(-9 -9) scale(.75)">${B.BILD[art]}</g>`;
    const [x, y] = ort || [50, 57];
    await spiele(1100, (k) => { const q = Math.min(1, k * 5), w = Math.min(1, (1 - k) * 8); e.setAttribute('transform', `translate(${x + (Math.max(14, Math.min(86, x)) - x) * q} ${y + (Math.max(16, Math.min(98, y)) - y) * q}) scale(${(q * w).toFixed(3)})`); });
    e.remove();
  }
  async function raus(e) {
    const el = fig[e.p][e.i], a = zeigP[e.p][e.i], b = B.ort(s, s.spieler[e.p].seat, -1, e.i);
    $('l-figuren').appendChild(el); Ton.raus();
    ruf(a.x, a.y, RUFE[Math.floor(Math.random() * RUFE.length)]);
    if (e.von === 'luke') { text(`${tut(e.p, 'fällst', 'fällt')} durch die Kellerluke und ${nurIch(e.p) ? 'stehst' : 'steht'} draußen.`); await spiele(400, (k) => setze(el, a.x, a.y + k * 2, k * 200, 1 - k * 0.9)); await gehe(el, [b[0], b[1] + 5], b, 300, 8); } else {
      text(e.von === 'knall' ? `Bumm! ${tut(e.p, 'fliegst', 'fliegt')} raus!` : e.von === 'wirt' ? `Der Wirt wirft ${wen(e.p)} raus!` : e.von === e.p ? `${tut(e.p, 'fliegst', 'fliegt')} raus!` : `${tut(e.von, 'wirfst', 'wirft')} ${wen(e.p)} raus!`);
      await gehe(el, [a.x, a.y], b, 680, 24, 720 * (b[0] > a.x ? 1 : -1));
      navigator.vibrate?.(40);
      await spiele(220, (k) => { const w = Math.sin(k * 12) * (1 - k); $('brett').style.transform = `translate(${w * 5}px,${w * 3}px)`; });
      $('brett').style.transform = '';
    }
    setze(el, b[0], b[1], 0, KLEIN); zeigP[e.p][e.i] = { pos: -1, x: b[0], y: b[1] }; ordne();
    await warte(bot(s.amZug) ? 350 : 150);
  }

  /* ---------- Ablauf ---------- */
  function tue(a) {
    if (a.tu === 'wurf') return R.wuerfle(s);
    if (a.tu === 'wirt') return R.paschWirt(s, a.feld);
    if (a.tu === 'zug') return R.zieheFigur(s, a.d, a.i);
    if (a.tu === 'karte') return R.spieleKarte(s, a.h, a.z);
    return R.weiter(s);
  }
  async function schleife() {
    const ich = ++lauf;
    while (ich === lauf) {
      if (s.phase === 'ende') { await warte(500); if (ich === lauf) ende(); return; }
      let ev;
      if (R.zugVorbei(s)) {
        if (s.wuerfel.some((w) => !w.weg)) { text(s.wuerfel.every((w) => !w.weg) ? 'Damit geht gar nichts.' : 'Mit dem zweiten Würfel geht nichts.'); hand(false); await warte(1100); } else await warte(250);
        if (ich !== lauf) return;
        ev = R.weiter(s);
      } else {
        let a;
        if (bot(s.amZug)) { hand(false); if (eile) knopf(null); else { knopf('Schneller', () => { eile = true; knopf(null); }); $('knopf').classList.add('leise'); } await warte(420); if (ich !== lauf) return; a = Bot.waehle(s); } else a = await mensch();
        if (ich !== lauf || !a) return;
        ev = tue(a);
      }
      sichern();
      await zeige(ev);
    }
  }
  function starte(stand) {
    lauf++; if (antwort) { const f = antwort; antwort = null; f(null); }
    s = stand; offen = false; tippziele = [];
    zu(); baue(); knopf(null); hand(false); sichern(); schleife();
  }
  function neuePartie(w) {
    localStorage.setItem(WAHL, JSON.stringify(w));
    const n = w.menschen + w.bots, seats = PLAETZE[n], arten = Object.keys(R.HAUS);
    // Die allererste Partie ist immer ein normaler Abend.
    const haus = w.haus === 'normal' || !localStorage.getItem(ERSTE) ? 'normal' : arten[Math.floor(Math.random() * arten.length)];
    localStorage.setItem(ERSTE, '1');
    starte(R.neu({ spieler: seats.map((seat, i) => ({ seat, bot: i < w.menschen ? null : w.art })), figuren: n > 4 ? 2 : w.figuren, haus, beginnt: Math.floor(Math.random() * n) }));
    if (haus !== 'normal') { const el = blatt(`<h2>Heute: ${R.HAUS[haus].name}</h2><p>${R.HAUS[haus].text}</p><div class="knoepfe"><button class="gross" data-k="w">Alles klar</button></div>`); klick(el, 'w', zu); }
  }

  /* ---------- Blätter ---------- */
  function blatt(html) { const b = $('blatt'); b.innerHTML = `<div>${html}</div>`; b.hidden = false; b.scrollTop = 0; pause = true; return b.firstChild; }
  function zu() { $('blatt').hidden = true; pause = false; }
  const klick = (el, was, fn) => { const k = el.querySelector(`[data-k=${was}]`); if (k) k.onclick = fn; };

  function wahlLesen() {
    let w = { menschen: 1, bots: 2, art: 'gemein', figuren: 3, haus: 'zufall' };
    try { w = { ...w, ...JSON.parse(localStorage.getItem(WAHL) || '{}') }; } catch (e) { /* Vorgabe */ }
    if (Bande.players && Bande.players !== w.menschen) { w.menschen = Bande.players; w.bots = w.menschen === 1 ? 2 : 0; }
    return w;
  }
  function einstellen(zurueck) {
    const w = wahlLesen();
    const mal = () => {
      w.bots = Math.max(w.menschen === 1 ? 1 : 0, Math.min(6 - w.menschen, w.bots));
      const stufen = (feld, liste) => `<div class="stufen">${liste.map(([v, t, aus]) => `<button data-f="${feld}" data-v="${v}" aria-pressed="${String(w[feld]) === String(v)}" ${aus ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
      const el = blatt(`<h1>Rauswurf</h1>
<div class="feldwahl"><span>Leute am Handy</span>${stufen('menschen', [1, 2, 3, 4, 5, 6].map((n) => [n, n]))}</div>
<div class="feldwahl"><span>Bots dazu</span>${stufen('bots', [0, 1, 2, 3, 4, 5].map((n) => [n, n, n + w.menschen > 6 || n + w.menschen < 2]))}</div>
${w.bots ? `<div class="feldwahl"><span>Die Bots sind</span>${stufen('art', [['lieb', 'halbwegs nett'], ['gemein', 'gemein']])}</div>` : ''}
<div class="feldwahl"><span>Figuren pro Kopf</span>${w.menschen + w.bots > 4 ? '<div class="stufen"><button aria-pressed="true">2, damit es flott geht</button></div>' : stufen('figuren', [[2, '2, kurz'], [3, '3, lang']])}</div>
<div class="feldwahl"><span>Hausordnung</span>${stufen('haus', [['zufall', 'Überraschung'], ['normal', 'normal']])}</div>
<div class="knoepfe"><button class="gross" data-k="los">Losspielen</button><button class="gross leise" data-k="weg">${zurueck ? 'Zurück' : 'Zur Spielauswahl'}</button></div>`);
      el.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { w[b.dataset.f] = ['art', 'haus'].includes(b.dataset.f) ? b.dataset.v : Number(b.dataset.v); mal(); }; });
      klick(el, 'los', () => neuePartie(w)); klick(el, 'weg', zurueck || Bande.home);
    };
    mal();
  }

  const feldbild = (art) => `<svg viewBox="-5 -5 10 10">${B.feld(art)}</svg>`;
  function anleitung(danach) {
    const el = blatt(`<h2>So geht’s</h2><ul class="regeln">
<li>${B.kopfbild(0)}<span>Bring alle deine Figuren einmal rundherum an deinen Stammtisch. Hinein geht es mit 1 oder 6.</span></li>
<li><svg viewBox="-7 -7 14 14">${B.wuerfel(5)}</svg><span>Zwei Würfel, zwei Züge: mit einer Figur oder mit zweien. Wer ziehen kann, muss.</span></li>
<li><svg viewBox="-8 -17 16 18">${B.WIRT}</svg><span>Bei Pasch schickst du den Wirt los. Wo er stehen bleibt, fliegt jeder raus.</span></li>
<li>${feldbild('schank')}<span>Hier ziehst du eine Karte. Eine gibt es auch als Trost, wenn du rausfliegst.</span></li>
<li>${feldbild('bank')}<span>Auf der Bank bist du sicher, nur nicht vor dem Wirt.</span></li>
<li><svg viewBox="-5 -5 10 10">${B.deckel(null, 1)}</svg><span>Unter Bierdeckeln steckt eine Falle oder etwas Gutes. Der Rand zeigt, wer ihn gelegt hat.</span></li></ul>
<div class="knoepfe"><button class="gross" data-k="ok">Verstanden</button><button class="gross leise" data-k="karten">Alle Karten</button></div>`);
    klick(el, 'ok', () => { localStorage.setItem('rauswurf.gelesen', '1'); danach(); });
    klick(el, 'karten', () => {
      const k = blatt(`<h2>Alle Karten</h2><p>Pro Zug darfst du eine spielen, solange noch ein Würfel übrig ist. Nach vielen Runden ist Zapfenstreich, dann gewinnt, wer am weitesten ist.</p><div class="kartenliste">${Object.entries(KARTEN).map(([a, x]) => `<div>${B.kartenbild(a)}<span><b>${x.name}${x.deckel ? ' (Deckel)' : ''}</b>${x.text}</span></div>`).join('')}</div><div class="knoepfe"><button class="gross" data-k="z">Zurück</button></div>`);
      klick(k, 'z', () => anleitung(danach));
    });
  }
  function menue() {
    const el = blatt(`<h2>Pause</h2>${s.haus && s.haus !== 'normal' ? `<p><b>${R.HAUS[s.haus].name}:</b> ${R.HAUS[s.haus].text}</p>` : ''}<div class="knoepfe"><button class="gross" data-k="w">Weiterspielen</button><button class="gross leise" data-k="a">So geht’s</button><button class="gross leise" data-k="t">Ton ${Ton.stumm ? 'einschalten' : 'ausschalten'}</button><button class="gross leise" data-k="n">Neue Partie</button><button class="gross leise" data-k="h">Zur Spielauswahl</button></div>`);
    klick(el, 'w', zu); klick(el, 'a', () => anleitung(menue)); klick(el, 't', () => { Ton.schalte(); menue(); });
    klick(el, 'n', () => einstellen(menue)); klick(el, 'h', () => Bande.home());
  }
  /** Kleine Ehrungen für den Abend. */
  function titel() {
    const meist = (fn) => { const w = s.spieler.map((sp) => fn(sp) || 0), m = Math.max(...w); return m > 1 && w.filter((x) => x === m).length === 1 ? [w.indexOf(m), m] : null; };
    const l = [['Rausschmeißer des Abends', meist((x) => x.geworfen), 'Rauswürfe'], ['Nasseste Füße', meist((x) => x.raus), 'Mal im Regen'], ['Fallensteller', meist((x) => x.fallen), 'Fallen mit Erfolg']].filter((x) => x[1]);
    return l.length ? `<ul class="titel">${l.map(([t, [p, n], was]) => `<li>${B.kopfbild(p)}<span><b>${t}</b>${nurIch(p) ? 'Du' : NAME[p]}, ${n} ${was}</span></li>`).join('')}</ul>` : '';
  }
  function ende() {
    const w = s.sieger; Ton.sieg();
    if (!bot(w)) Bande.win(w);
    const reihe = R.rang(s).map((p) => ({ sp: s.spieler[p], p }));
    const el = blatt(`<div class="sieger ${hell(w) ? 'hell' : ''}" style="--c:${B.FARBE[w]}">${B.kopfbild(w)}<h1>${nurIch(w) ? 'Du gewinnst!' : NAME[w] + ' gewinnt!'}</h1><p>${s.zapfen ? 'Zapfenstreich, weiter kam niemand.' : 'Der ganze Stammtisch sitzt.'}</p></div>
<table><tr><th></th><th>am Tisch</th><th>raus-<br>geworfen</th><th>raus-<br>geflogen</th></tr>${reihe.map(({ sp, p }) => `<tr><td>${B.kopfbild(p)}${nurIch(p) ? 'Du' : NAME[p]}</td><td>${sp.fig.filter((f) => f.pos >= N).length}</td><td>${sp.geworfen}</td><td>${sp.raus}</td></tr>`).join('')}</table>${titel()}
<div class="knoepfe"><button class="gross" data-k="r">Revanche</button><button class="gross leise" data-k="n">Andere Runde</button><button class="gross leise" data-k="h">Zur Spielauswahl</button></div>`);
    klick(el, 'r', () => neuePartie(wahlLesen())); klick(el, 'n', () => einstellen()); klick(el, 'h', () => Bande.home());
  }

  /* ---------- Start ---------- */
  $('menu').onclick = menue;
  function gespeichert() {
    try { const x = JSON.parse(localStorage.getItem(SPEICHER)); if (x && x.v === 1 && x.phase !== 'ende' && (!Bande.players || x.spieler.filter((p) => !p.bot).length === Bande.players)) return x; } catch (e) { /* kaputt: neu */ }
    return null;
  }
  const alt = gespeichert();
  s = alt || R.neu({ spieler: PLAETZE[4].map((seat) => ({ seat, bot: 'lieb' })) });   // Brett hinter den Blättern
  baue(); hand(false); knopf(null); text('');
  const los = () => {
    if (alt) {
      const el = blatt('<h1>Rauswurf</h1><p>Deine letzte Runde ist noch nicht fertig.</p><div class="knoepfe"><button class="gross" data-k="w">Weiterspielen</button><button class="gross leise" data-k="n">Neue Partie</button><button class="gross leise" data-k="h">Zur Spielauswahl</button></div>');
      klick(el, 'w', () => starte(alt)); klick(el, 'n', () => einstellen()); klick(el, 'h', () => Bande.home());
    } else if (Bande.players) neuePartie(wahlLesen());
    else einstellen();
  };
  if (localStorage.getItem('rauswurf.gelesen')) los(); else anleitung(los);

  window.Rauswurf = { get s() { return s; }, get ziele() { return tippziele; }, get wartet() { return !!antwort; }, starte };   // für die Tests
})();
