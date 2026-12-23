/* Ablauf, Finger, Menüs. Speicher: platzangst.buch (Sterne, Einstellungen), platzangst.partie1 und platzangst.partien (laufende Partie allein und zu mehrt) */
(() => {
  const R = Regeln, B = Bild, app = document.querySelector('#app'), blatt = document.querySelector('#blatt');
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('platzangst.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { if (v) localStorage.setItem('platzangst.' + k, JSON.stringify(v)); else localStorage.removeItem('platzangst.' + k); } catch (e) { /* ohne Speicher eben nicht */ } };
  const buch = { sterne: {}, ton: true, lenken: true, gelesen: false, kunde: 'keiler', bots: 2, staerke: 'geselle', ...lies('buch', {}) };
  const tempo = () => window.TEMPO || 1;
  const warte = async (ms) => { await new Promise((f) => setTimeout(f, ms * tempo())); while (angehalten) await new Promise((f) => setTimeout(f, 80)); };
  const BOTNAMEN = ['Fips', 'Rosi', 'Toni', 'Vroni', 'Sepp', 'Gitti'];
  const ZEICHEN = window.Zeichen = {
    zurueck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg>',
    ton: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 8.500q3 3.500 0 7M18.800 5.800q5 6.200 0 12.400"/></svg>',
    stumm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></svg>',
    stern: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 1.800l3.100 6.600 7.200.9-5.300 5 1.400 7.100L12 17.900l-6.400 3.500L7 14.300l-5.300-5 7.200-.9z"/></svg>',
    nadel: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 22L24 9M9 26L25 14"/><path d="M7 22a2.700 2.700 0 1 0 2 4"/><path d="M22 7q5-3 7 1t-3 7z" fill="currentColor"/></svg>',
    trenner: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 27l9-9" stroke-width="6.500"/><path d="M14 18L27 5M17.500 14.500q1 5 6 3.500"/><circle cx="24" cy="18" r="1.600" fill="currentColor"/></svg>',
  };

  let S = null, anz = null, wahl = {}, laeuft = false, lauf = 0, angehalten = false, menschen = Bande.players || buch.menschen || 2, F = null, sicht = null;
  const teilchen = [], zahlen = [];
  const K = () => R.KUNDEN[S.kunde], ablage = () => (S.menschen > 1 ? 'partien' : 'partie1');
  const allein = () => S.leute.length === 1, wer = (i) => S.leute[i], er = () => (K().er === 'sie' ? 'sie' : 'er'), Er = () => (K().er === 'sie' ? 'Sie' : 'Er');
  Ton.setze(buch.ton);
  const leinwand = (w, h, attr = '') => `<canvas width="${w * 2}" height="${h * 2}" ${attr}></canvas>`;
  const sterne = (n, kl = 'sterne') => `<span class="${kl}" aria-label="${n} von 3 Sternen">${[0, 1, 2].map((i) => `<span class="${i < n ? 'an' : ''}" style="animation-delay:${0.25 + i * 0.25}s">${ZEICHEN.stern}</span>`).join('')}</span>`;
  const auf2 = (c) => { const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, c.width, c.height); return x; };

  /* ---------- Eingang ---------- */
  const heute = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function eingang() {
    lauf++; laeuft = false; S = null; anz = null; blatt.hidden = true; Ton.maschine(0);
    const n = menschen; if (R.KUNDEN[buch.kunde].bis < n) buch.kunde = 'keiler';
    const k = R.KUNDEN[buch.kunde], alt = lies(n > 1 ? 'partien' : 'partie1', null), passt = alt && (n === 1 || alt.menschen === n);
    const maxBots = Math.min(3, k.bis - n), bots = n === 1 ? Math.min(maxBots, Math.max(1, buch.bots)) : Math.min(maxBots, buch.botsMit || 0), T = Auftraege.desTages(heute(), R.KUNDEN), L = Auftraege.AUFTRAEGE, frei = L.findIndex((a) => !buch.sterne[a.nr]);
    app.innerHTML = `<div class="eingang">
      <div class="zeile"><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${ZEICHEN.zurueck}</button><span></span><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${buch.ton ? ZEICHEN.ton : ZEICHEN.stumm}</button><button class="rund" data-t="hilfe" aria-label="So geht’s"><b>?</b></button></div>
      <div class="titel"><h1>Platzangst</h1><svg viewBox="0 0 330 22" preserveAspectRatio="none"><path d="M2 12Q165 2 328 12Q165 ${22} 2 12z" fill="#fff9ee"/><path d="${Array.from({ length: 24 }, (_, i) => `M${12 + i * 13.3} 4l4 15`).join('')}" stroke="#ff6b57" stroke-width="3.500" stroke-linecap="round"/></svg></div>
      <p class="unter">Alle nähen am selben Anzug. Der Kunde isst weiter. Wessen Naht platzt?</p>
      ${passt ? `<button class="gross" data-t="weiter">Weiternähen bei ${R.KUNDEN[alt.kunde].name}</button>` : ''}
      ${Bande.players ? '' : `<p class="frage">Wie viele Leute?</p><div class="wahl">${[1, 2, 3, 4, 5, 6].map((i) => `<button data-t="leute" data-k="${i}" aria-pressed="${i === n}">${i}</button>`).join('')}</div>`}
      <canvas class="vorschau"></canvas>
      <p class="werist"><b>${k.name}</b>${k.art}, ${k.naehte.length} Nähte</p>
      <div class="kundenwahl">${Object.values(R.KUNDEN).map((q) => `<button data-t="kunde" data-k="${q.id}" aria-label="${q.name}" aria-pressed="${q.id === k.id}" ${q.bis < n ? 'disabled style="opacity:.3"' : ''}>${leinwand(50, 50, `data-kopf="${q.id}"`)}</button>`).join('')}</div>
      <button class="gross" data-t="fest" data-k="${bots}">Zu Tisch</button>
      <p class="klein">Jeder für sich. Die wertvollsten Nähte gewinnen.</p>
      ${maxBots > 0 ? `<p class="frage">Computer dazu</p><div class="wahl">${Array.from({ length: maxBots + 1 }, (_, i) => i).filter((i) => n > 1 || i).map((i) => `<button data-t="bots" data-k="${i}" aria-pressed="${i === bots}">${i || 'Keine'}</button>`).join('')}</div>` : ''}
      ${bots ? `<div class="wahl">${[['lehrling', 'Lehrling'], ['geselle', 'Geselle'], ['meister', 'Meister']].map(([a, b]) => `<button data-t="staerke" data-k="${a}" aria-pressed="${a === buch.staerke}">${b}</button>`).join('')}</div>` : ''}
      <div class="teiler"><h2>Aufträge</h2><p>${n > 1 ? 'Alle gemeinsam: Möglichst viele Nähte müssen das Essen überstehen.' : 'Möglichst viele Nähte müssen das Essen überstehen.'}</p></div>
      <div class="liste">
        ${zeile(T, buch.tag === heute() ? buch.tagSterne : 0, 'tag', false, `${R.KUNDEN[T.kunde].name}, ${T.zuege} Speisen`)}
        ${L.map((a, i) => zeile(a, buch.sterne[a.nr] || 0, i, frei >= 0 && i > frei, `${R.KUNDEN[a.kunde].name}, ${a.zuege} Speisen`, i === frei)).join('')}
      </div>
      <div class="teiler"><h2>Nähmaschine</h2><p>Lenkst du nicht gern, näht sie von selbst. Dann gelingt jede Naht mittelmäßig.</p></div>
      <div class="wahl"><button data-t="lenken" data-k="1" aria-pressed="${buch.lenken}">Ich lenke</button><button data-t="lenken" data-k="" aria-pressed="${!buch.lenken}">Näht von selbst</button></div>
    </div>`;
    app.querySelectorAll('[data-kopf]').forEach((c) => { const x = auf2(c), w = c.width / 2; x.translate(w / 2, w * 0.9); B.kopf(x, c.dataset.kopf, {}, w / 118); });
    buch.menschen = n;
  }
  const zeile = (a, n, i, zu, text, neu) => `<button class="auftrag ${neu ? 'neu' : ''}" data-t="auftrag" data-k="${i}" ${zu ? 'disabled' : ''}>${leinwand(54, 54, `data-kopf="${a.kunde}"`)}<span><b>${typeof i === 'number' ? i + 1 + '. ' : ''}${a.name}</b><small>${text}</small></span>${sterne(n)}</button>`;

  function vorschau(t) {
    const c = app.querySelector('.vorschau'); if (!c) return;
    const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const x = c.getContext('2d'), k = R.KUNDEN[buch.kunde], s = Math.min(w / B.WELT.w, h / (B.WELT.h + 6)), p = (Math.sin(t * 0.9) + 1) * 1.6;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.translate(w / 2, -B.WELT.y * s); x.scale(s, s);
    B.kunde(x, k, { voll: k.teile.map((q) => (q.zone === 'bauch' ? p * 1.3 : p)), naehte: k.naehte.map((_, i) => ({ wer: i % 6, haelt: 8, garn: 'garn', lagen: 1 })), zug: () => Math.round(p * 2.2), platz: (i) => i, t, podest: true, m: { mut: p > 2.6 ? 'angst' : 'ruhig', offen: 0, blick: [Math.sin(t * 0.7), 0.3], zwinker: t % 3.4 < 0.12 } });
  }

  /* ---------- Blätter ---------- */
  function zeigBlatt(html) { blatt.innerHTML = `<div>${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  function hilfe(danach) {
    zeigBlatt(`<h2>So geht’s</h2>
      <div class="punkt">${leinwand(74, 62, 'data-h="0"')}<p><b>Nähen:</b> Tippe eine offene Naht an und wähle ein Garn. Die Zahl auf dem Garn sagt, wie viel es hält.</p></div>
      <div class="punkt">${leinwand(74, 62, 'data-h="1"')}<p><b>Servieren:</b> Dann bekommt der Kunde eine Speise. Dort, wo sie hinrutscht, zieht es an allen Nähten rundherum.</p></div>
      <div class="punkt">${leinwand(74, 62, 'data-h="2"')}<p><b>Die Zahl auf der Naht</b> ist, was sie noch aushält. Bei 0 reicht ein Bissen, und sie platzt. Der Druck geht dann auf die Nachbarn.</p></div>
      <div class="punkt">${leinwand(74, 62, 'data-h="3"')}<p><b>Punkte:</b> Jede Naht zählt am Ende so viel, wie an ihr zieht. Bringst du eine fremde zum Platzen, gibt der Knopf ${R.KNOPF}.</p></div>
      <div class="punkt">${leinwand(74, 62, 'data-h="4"')}<p><b>Zum Schluss singt der Kunde.</b> Da zieht es überall um 2 mehr, bei den hohen Tönen an manchen Stellen noch stärker.</p></div>
      <button class="gross" data-t="zu">Verstanden</button>`);
    blatt.querySelectorAll('[data-h]').forEach((c) => {
      const x = auf2(c), h = +c.dataset.h; x.translate(37, 31);
      const naht = (haelt, zug, wer) => { const k = R.KUNDEN.hamster; x.save(); x.scale(1.05, 1.05); x.translate(0, -202); x.beginPath(); x.rect(-37, 170, 74, 64); x.clip(); const Z = { voll: k.teile.map(() => 1), naehte: k.naehte.map((n, i) => (k.teile[n.a].zone === 'huefte' && k.teile[n.b].zone === 'huefte' && haelt ? { wer, haelt, garn: 'garn', lagen: 1 } : null)), zug: () => zug, platz: (i) => i, t: 1 }; const G = B.kunde(x, k, Z); B.marken(x, k, G, { ...Z, offen: haelt ? null : () => true }); x.restore(); };
      if (h === 0) { B.rolle(x, 'garn', B.FARBEN[0], 0, 0); B.schrift(x, '5', 25, -17, 22, '#fff'); }
      if (h === 1) B.speise(x, { name: '', zone: 'bauch' }, 0, 0, 1.25);
      if (h === 2) naht(4, 4, 1);
      if (h === 3) { knopf(x, 0, 0, 20, B.FARBEN[3], 0.3); }
      if (h === 4) { x.translate(0, 26); B.kopf(x, 'diva', { mut: 'singt', offen: 1 }, 0.58); }
    });
    nachBlatt = danach || null;
  }
  let nachBlatt = null;
  function auftragBlatt(a) {
    const k = R.KUNDEN[a.kunde], eig = [];
    if (a.geheftet) eig.push('Der Lehrling hat schon ein paar Nähte geheftet, grau und nicht sehr fest.');
    if (a.fruehstueck) eig.push('Der Kunde hat ausgiebig gefrühstückt.');
    if (a.hunger) eig.push(a.hunger > 0.35 ? 'Die Portionen sind riesig.' : 'Manche Portionen sind größer als sonst.');
    if (a.kasten) eig.push('Im Nähkasten: nur ' + Object.keys(a.kasten).map((g) => R.GARNE[g].name).join(' und ').replace(' und ', Object.keys(a.kasten).length > 2 ? ', ' : ' und ') + '.');
    zeigBlatt(`<h2>${a.name}</h2><p class="brief">${k.name} bestellt: ${k.art}. ${a.zuege} Speisen, dann die Arie.${eig.length ? ' ' + eig.join(' ') : ''}</p>
      <div class="ziele">${a.ziel.map((z, i) => `<p>${sterne(i + 1)} ${z} Nähte halten</p>`).join('')}</div>
      <button class="gross" data-t="los" data-k="${a.nr}">Maß nehmen</button><button class="gross leise" data-t="zu">Zurück</button>`);
  }
  const alleAuftraege = (k) => (k === 'tag' ? Auftraege.desTages(heute(), R.KUNDEN) : Auftraege.AUFTRAEGE[+k]);

  /* ---------- Partie ---------- */
  function beginne(o) {
    const n = menschen, leute = Array.from({ length: n }, (_, i) => ({ name: Bande.names[i], platz: i }));
    for (let i = 0; i < (o.bots || 0); i++) leute.push({ name: BOTNAMEN[n + i - 1], platz: n + i, bot: buch.staerke });
    S = R.neu({ saat: Math.floor(Math.random() * 1e6) + 1, ...o, leute }); S.menschen = n; S.name = o.name; S.tag = o.tag;
    speichere(); tisch();
  }
  const speichere = () => merk(ablage(), S);
  function tisch() {
    lauf++; laeuft = false; blatt.hidden = true; wahl = { naht: -1, garn: -1, gericht: -1, werkzeug: '' }; teilchen.length = zahlen.length = 0;
    anz = { voll: S.voll.map((v) => v), soll: S.voll.slice(), naehte: S.naehte.slice(), auf: {}, ruck: null, mut: '', offen: 0, blick: [0, 0.2], flug: null, licht: 0 };
    app.innerHTML = '<div class="spiel"><div class="leiste"></div><div class="programm"></div><div class="buehne"><canvas id="kunde"></canvas></div><div class="tisch"></div></div>';
    male(); ansage(lauf);
  }
  async function ansage(l) {
    if (S.leute.length > 1) { schild(`<b>${wer(S.dran).name}</b>`, 'wer', 850); Ton.spiel('dran'); }
    if (wer(S.dran).bot) { laeuft = true; male(); await warte(750); if (l === lauf) botSpielt(l); }
  }
  let schildUhr = 0;
  function schild(html, kl, ms) { const b = app.querySelector('.buehne'); if (!b) return; b.querySelectorAll('.schild').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'schild ' + kl; d.innerHTML = html; b.append(d); clearTimeout(schildUhr); if (ms) schildUhr = setTimeout(() => d.remove(), ms * tempo()); }

  const farben = (el, i) => { const p = wer(i).platz; el.style.setProperty('--c', B.FARBEN[p]); el.style.setProperty('--a', p > 1 && p !== 3 ? B.TINTE : p === 3 ? '#06281a' : p === 0 ? '#23040a' : '#fff'); };
  function sage() {
    const w = wahl, l = wer(S.dran), x = w.naht >= 0 ? S.naehte[w.naht] : null, zug = w.naht >= 0 ? R.zug(S, w.naht) : 0;
    if (S.ende) return 'Jetzt hilft nur noch Daumendrücken.';
    if (l.bot) return `${l.name} überlegt.`;
    if (w.werkzeug === 'nadel') return `Sicherheitsnadel, einmal im Spiel: Eine ${S.art === 'fest' ? 'eigene ' : ''}Naht hält um ${R.NADEL} mehr. ${w.naht < 0 ? 'Welche?' : ''}`;
    if (w.werkzeug === 'trenner') return `Nahttrenner, einmal im Spiel: Eine fremde Naht hält um ${R.TRENNER} weniger. ${w.naht < 0 ? 'Welche?' : ''}`;
    if (x && w.garn >= 0) { const nein = R.warumNicht(S, w.naht, l.garne[w.garn]); return nein || `Doppelt genäht hält besser: ${x.haelt} und ${R.GARNE[l.garne[w.garn]].haelt} dazu.`; }
    if (x) return `${R.GARNE[x.garn].name} von ${x.wer < 0 ? 'unserem Lehrling' : wer(x.wer).name}. Es zieht mit ${zug}, sie hält ${x.haelt}.${x.garn === 'gold' ? ' Zählt doppelt.' : ''}`;
    if (w.naht >= 0) { const nein = w.garn >= 0 && R.warumNicht(S, w.naht, l.garne[w.garn]); return nein || `Hier ist noch offen. Es zieht mit ${zug}${w.garn >= 0 ? `, ${R.GARNE[l.garne[w.garn]].name} hält ${R.GARNE[l.garne[w.garn]].haelt}` : ''}.`; }
    if (w.gericht >= 0) { const d = S.tisch[w.gericht]; return `${d.name}: ${wo(d)} ${d.wohin[0][1] > 0 ? '+' : '−'}${Math.abs(d.wohin[0][1])}.${S.genaeht || w.garn >= 0 ? '' : ' Genäht hast du noch nicht.'}`; }
    if (w.garn >= 0) { const g = R.GARNE[l.garne[w.garn]]; return `${g.name}, hält ${g.haelt}. ${g.text}`; }
    if (S.genaeht) return 'Naht sitzt. Was soll es zu essen geben?';
    return S.zug < S.menschen * 2 ? 'Erst eine Naht und ein Garn wählen, dann eine Speise.' : S.leute.length > 1 ? `${l.name} ist dran.` : 'Du bist dran.';
  }
  function wo(d) { const t = d.wohin.map((q) => K().teile[q[0]]), n = R.EREIGNISSE[d.zone][1]; if (t.length > 1 || !t[0].seite) return n + (t.length > 1 && t.length < K().teile.filter((q) => q.zone === d.zone).length ? ' außen' : t.length === 1 && K().teile.filter((q) => q.zone === d.zone).length > 1 ? ' Mitte' : ''); return n + (t[0].seite > 0 ? ' rechts' : ' links'); }

  function male() {
    const l = wer(S.dran), frei = !laeuft && !l.bot && !S.ende, viel = S.leute.length > 1 && S.art === 'fest', w = wahl, ti = app.querySelector('.tisch'), le = app.querySelector('.leiste'); if (!ti) return;
    farben(ti, S.dran); if (S.ende) { ti.style.setProperty('--c', '#dde3f1'); ti.style.setProperty('--a', B.NACHT); }
    le.innerHTML = `<button class="rund" data-t="raus" aria-label="Zum Menü">${ZEICHEN.zurueck}</button>` + (viel ? S.leute.map((x, i) => `<div class="kopf ${i === S.dran && !S.ende ? 'dran' : ''}" data-i="${i}"><i>${x.name}</i><span>${leinwand(20, 20, `data-z="${x.platz}"`)}<b>${R.punkte(S, i)}</b></span></div>`).join('') : `<div class="titelzeile"><div><b>${S.name}</b><small>${S.leute.length > 1 ? 'Dran: ' + l.name : K().name}</small></div><div><b>${R.haelt(S)} halten</b><small>Ziel ${S.ziel.join(', ')}</small></div></div>`);
    le.querySelectorAll('.kopf').forEach((k) => farben(k, +k.dataset.i));
    le.querySelectorAll('[data-z]').forEach((c) => { const x = auf2(c), p = +c.dataset.z; B.zeichen(x, p, 10, 10, 6.6); x.fillStyle = B.FARBEN[p]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); });
    const runde = Math.floor(Math.min(S.zug, S.zuege - 1) / S.jeRunde), z = S.programm[runde];
    app.querySelector('.programm').innerHTML = `<span>${viel ? `Runde ${runde + 1} von ${Math.ceil(S.zuege / S.jeRunde)}` : `Speise ${Math.min(S.zug + 1, S.zuege)} von ${S.zuege}`}</span><span>${S.ende ? 'Arie' : z ? `${viel ? 'Danach' : `Nach Speise ${(runde + 1) * S.jeRunde}`} ${R.EREIGNISSE[z][0].replace(/^(\S+)/, `$1 ${er()}`)}: ${R.EREIGNISSE[z][1]} +1` : `Danach singt ${er()}: überall +1 oder mehr`}</span>`;
    const garne = l.garne.map((g, i) => `<button data-t="garn" data-k="${i}" aria-pressed="${w.garn === i}" ${frei && !S.genaeht ? '' : 'disabled'}>${leinwand(54, 38, `data-g="${g}"`)}<em>${R.GARNE[g].haelt}</em>${R.GARNE[g].name}</button>`).join('');
    const wz = (k, name, hat) => `<button data-t="werkzeug" data-k="${k}" aria-pressed="${w.werkzeug === k}" class="${hat ? '' : 'weg'}" ${frei && hat ? '' : 'disabled'}>${ZEICHEN[k]}${name}</button>`;
    const speisen = S.tisch.map((d, i) => `<button data-t="gericht" data-k="${i}" aria-pressed="${w.gericht === i}" ${frei ? '' : 'disabled'} aria-label="${d.name}, ${wo(d)} ${d.wohin[0][1]}"><div>${leinwand(46, 37, `data-s="${i}"`)}<em>${d.wohin[0][1] > 0 ? '+' : '−'}${Math.abs(d.wohin[0][1])}</em></div>${d.name}</button>`).join('');
    const x = w.naht >= 0 ? S.naehte[w.naht] : null;
    let knopfText = S.genaeht ? 'Genäht' : 'Nähen', kann = w.naht >= 0 && w.garn >= 0 && !R.warumNicht(S, w.naht, l.garne[w.garn]);
    if (w.werkzeug === 'nadel') { knopfText = 'Feststecken'; kann = x && (S.art !== 'fest' || x.wer === S.dran); }
    if (w.werkzeug === 'trenner') { knopfText = 'Auftrennen'; kann = x && x.wer !== S.dran; }
    ti.innerHTML = `<p class="sage" aria-live="polite">${sage()}</p><div class="reihe garne" ${S.art === 'fest' ? '' : 'style="grid-template-columns:1fr 1fr 1fr .9fr"'}>${garne}${wz('nadel', 'Nadel', l.nadel)}${S.art === 'fest' ? wz('trenner', 'Trenner', l.trenner) : ''}</div><div class="reihe speisen">${speisen}</div><div class="tun"><button data-t="naehen" ${frei && kann ? '' : 'disabled'}>${knopfText}</button><button data-t="servieren" ${frei && w.gericht >= 0 ? '' : 'disabled'}>Servieren</button></div>`;
    ti.querySelectorAll('[data-g]').forEach((c) => B.rolle(auf2(c), c.dataset.g, B.FARBEN[l.platz], 46, 38));
    ti.querySelectorAll('[data-s]').forEach((c) => B.mini(auf2(c), K(), S.tisch[+c.dataset.s].wohin, 46, 37));
  }

  /* ---------- Züge ---------- */
  async function naehe() {
    const l = wer(S.dran), i = wahl.naht, g = wahl.garn, garn = l.garne[g], n = K().naehte[i], tr = B.TRACHT[S.kunde], meinLauf = lauf;
    let erg = { guete: 'geht', linie: null };
    laeuft = true; male();
    if (buch.lenken) {
      erg = await Maschine.starte({ garn, haelt: R.GARNE[garn].haelt + (S.naehte[i] ? S.naehte[i].haelt : 0), farbe: B.FARBEN[l.platz], stoff: [tr[K().teile[n.a].zone][0], heller(tr[K().teile[n.b].zone][0])] });
      if (meinLauf !== lauf) return;
      if (!erg) { laeuft = false; male(); return; }
    } else Ton.spiel('naht');
    R.naehen(S, i, g, erg.guete, erg.linie); nachNaht(i);
    laeuft = false; wahl.naht = wahl.garn = -1; speichere(); male();
  }
  function heller(f) { const n = parseInt(f.slice(1), 16), q = (v) => Math.round(v + (255 - v) * 0.16); return `rgb(${q(n >> 16)},${q((n >> 8) & 255)},${q(n & 255)})`; }
  function nachNaht(i) { anz.naehte = S.naehte.slice(); anz.auf[i] = 1; anz.zieht = i; }
  async function werkzeug(k, i, meinLauf) {
    laeuft = true;
    if (k === 'nadel') { R.nadel(S, i); Ton.spiel('nadel'); zahl(i, '+' + R.NADEL, '#fff'); anz.naehte = S.naehte.slice(); }
    else { const L = R.trennen(S, i); Ton.spiel('nadel'); zahl(i, '−' + R.TRENNER, '#fff'); await platzen(L, meinLauf); }
    if (meinLauf !== lauf) return;
    anz.naehte = S.naehte.slice(); wahl.werkzeug = ''; wahl.naht = -1; laeuft = false; if (!wer(S.dran).bot) speichere(); male();
  }
  function nahtMitte(i) { return F ? F.naehte[i].bei(0.5) : [0, 100, 0, 1]; }
  function zahl(i, text, farbe) { const p = nahtMitte(i); zahlen.push({ x: p[0], y: p[1] - 14, t: 0, text, farbe }); }

  async function platzen(L, l) {
    for (const s of L) {
      anz.mut = 'platzt'; anz.wackel = s.naht; Ton.spiel('dehn'); await warte(330); if (l !== lauf) return;
      const p = nahtMitte(s.naht), farbe = s.war.wer < 0 ? '#c9cfdd' : B.FARBEN[wer(s.war.wer).platz];
      anz.naehte[s.naht] = null; anz.auf[s.naht] = 1.6; anz.wackel = -1; anz.soll = s.voll.slice(); anz.stoss = 1; Ton.spiel('platz'); if (navigator.vibrate) navigator.vibrate(40);
      for (let k = 0; k < 11; k++) { const w = Math.random() * 7, v = 60 + Math.random() * 190; teilchen.push({ art: 'faden', x: p[0], y: p[1], vx: Math.cos(w) * v, vy: Math.sin(w) * v - 90, w, vw: (Math.random() - 0.5) * 14, t: 0, farbe, g: 520, r: 6 + Math.random() * 7 }); }
      teilchen.push({ art: 'knopf', x: p[0], y: p[1], vx: (p[0] > 0 ? 1 : -1) * (90 + Math.random() * 150), vy: -330 - Math.random() * 120, w: 0, vw: 13, t: 0, farbe, g: 640, r: 8 });
      if (s.knopf) { zahl(s.naht, '+' + R.KNOPF, B.FARBEN[wer(S.ende ? 0 : S.dran).platz]); setTimeout(() => Ton.spiel('knopf'), 260 * tempo()); }
      await warte(620); if (l !== lauf) return;
    }
    if (L.length) { anz.mut = ''; anz.auf = {}; }
  }

  async function serviere(g, l) {
    laeuft = true; const d = S.tisch[g], btn = app.querySelector(`[data-t=gericht][data-k="${g}"]`), cv = app.querySelector('#kunde').getBoundingClientRect(), b = btn && btn.getBoundingClientRect();
    wahl.naht = wahl.garn = wahl.gericht = -1; wahl.werkzeug = '';
    const start = b && sicht ? [(b.left + b.width / 2 - cv.left - sicht.x) / sicht.s, (b.top - cv.top - sicht.y) / sicht.s] : [0, 280];
    anz.flug = { d, von: start, t: 0 }; anz.offen = 1; anz.blick = [0, 1]; app.querySelectorAll('.tisch button').forEach((x) => { x.disabled = true; });
    await warte(430); if (l !== lauf) return;
    anz.flug = null; anz.offen = 0; anz.backe = 1; Ton.spiel('schluck');
    anz.klumpen = { t: 0, ziel: d.wohin.map((q) => q[0]) };
    await warte(480); if (l !== lauf) return;
    const erg = R.servieren(S, g); anz.backe = 0; anz.klumpen = null; anz.soll = erg.voll; if (d.wohin[0][1] > 0) Ton.spiel('dehn');
    for (const [t, n] of d.wohin) if (F) zahlen.push({ x: F.mitte[t][0], y: F.mitte[t][1], t: 0, text: (n > 0 ? '+' : '−') + Math.abs(n), farbe: '#fff' });
    await warte(420); if (l !== lauf) return;
    await platzen(erg.schritte, l); if (l !== lauf) return;
    const da = R.weiter(S); wahl.gericht = -1;
    if (da && da.art === 'ereignis') {
      S.dran = (S.dran + S.leute.length - 1) % S.leute.length; male(); S.dran = (S.dran + 1) % S.leute.length;
      schild(`<b>${Er()} ${R.EREIGNISSE[da.zone][0]}</b>${R.EREIGNISSE[da.zone][1]} kurz +1`, '', 1150); await warte(420); if (l !== lauf) return;
      await druecken((t) => (t.zone === da.zone ? 1 : 0), da.schritte, l, 'ruck'); if (l !== lauf) return;
    }
    if (da && da.art === 'arie') return arie(da, l);
    anz.soll = S.voll.slice(); anz.naehte = S.naehte.slice(); laeuft = false; speichere(); male(); ansage(l);
  }
  async function druecken(f, schritte, l, klang) { anz.ruck = K().teile.map(f); Ton.spiel(klang); await warte(380); await platzen(schritte, l); if (l !== lauf) return; await warte(140); anz.ruck = null; }

  async function arie(da, l) {
    merk(ablage(), null); male(); anz.licht = 1;
    schild(`<b>Und jetzt die Arie</b>${K().name} holt Luft`, '', 1700); await warte(1900); if (l !== lauf) return;
    for (let k = 0; k < 3; k++) {
      const T = da.toene[k]; anz.mut = 'singt'; anz.offen = 0.6 + k * 0.2;
      schild(`<b>${['Ein tiefer Ton', 'Ein hoher Ton', 'Das hohe C'][k]}</b>${T.zone ? `Überall +1, ${R.EREIGNISSE[T.zone][1]} +2` : 'Überall +1'}`, '', 1500);
      anz.ruck = K().teile.map((t) => (t.zone === T.zone ? 2 : 1)); Ton.spiel('arie' + k); await warte(1150); if (l !== lauf) return;
      await platzen(T.schritte, l); if (l !== lauf) return;
      anz.ruck = null; anz.offen = 0; anz.mut = ''; await warte(380); if (l !== lauf) return;
    }
    anz.licht = 0; laeuft = false; male(); await warte(300); if (l === lauf) ende();
  }

  function ende() {
    const R0 = R.rang(S);
    if (S.art === 'auftrag') {
      const n = R.sterne(S), h = R.haelt(S);
      if (S.nr === 'tag') { if (buch.tag !== S.tag || (buch.tagSterne || 0) < n) { buch.tag = S.tag; buch.tagSterne = n; } } else buch.sterne[S.nr] = Math.max(n, buch.sterne[S.nr] || 0);
      merk('buch', buch); Ton.spiel(n ? 'sieg' : 'schade');
      const naechster = S.nr !== 'tag' && n && Auftraege.AUFTRAEGE[S.nr + 1];
      zeigBlatt(`<h2 class="ausgang">${n === 3 ? 'Sitzt wie angegossen' : n ? 'Auftrag erledigt' : 'Alles aufgeplatzt'}</h2>${sterne(n, 'stempel')}<p class="brief">${h} Nähte haben gehalten, ${S.geplatzt} sind geplatzt.${n < 3 ? ` Für ${n ? 'den nächsten' : 'einen'} Stern braucht es ${S.ziel[n]}.` : ''}</p>
        ${naechster ? `<button class="gross" data-t="auftrag" data-k="${naechster.nr}">Nächster Auftrag</button>` : ''}<button class="gross ${naechster ? 'leise' : ''}" data-t="los" data-k="${S.nr}">Noch einmal</button><button class="gross leise" data-t="raus">Zum Menü</button>`);
      return;
    }
    const erste = R0.filter((x) => x.platz === 1), ich = erste.filter((x) => !wer(x.i).bot); if (S.leute.length > 1) ich.forEach((x) => Bande.win(wer(x.i).platz)); Ton.spiel(ich.length ? 'sieg' : 'schade');
    zeigBlatt(`<h2 class="ausgang">${erste.length > 1 ? erste.map((x) => wer(x.i).name).join(' und ') + ' gleichauf' : wer(erste[0].i).name + ' gewinnt'}</h2>
      ${R0.map((x) => { const l = wer(x.i), n = S.naehte.filter((q) => q && q.wer === x.i).length, t = R.trinkgeld(S, x.i), kn = l.knoepfe * R.KNOPF, na = x.p - t - kn; return `<div class="stand ${x.platz === 1 ? 'erster' : ''}">${leinwand(34, 34, `data-z="${l.platz}"`)}<div><b>${l.name}</b><small>${n === 1 ? '1 Naht' : n + ' Nähte'} ${na}${kn ? `, Knöpfe ${kn}` : ''}${t ? `, Trinkgeld ${t}` : ''}</small></div><b>${x.p}</b></div>`; }).join('')}
      <button class="gross" data-t="nochmal">Noch einmal</button><button class="gross leise" data-t="raus">Zum Menü</button>`);
    blatt.querySelectorAll('[data-z]').forEach((c) => { const x = auf2(c), p = +c.dataset.z; B.zeichen(x, p, 17, 17, 12); x.fillStyle = B.FARBEN[p]; x.fill(); x.strokeStyle = B.TINTE; x.lineWidth = 2; x.stroke(); });
  }

  async function botSpielt(l) {
    const z = R.botZug(S, Math.random), bot = wer(S.dran);
    if (z.naht >= 0) { wahl.naht = z.naht; wahl.garn = z.garn; await warte(480); if (l !== lauf) return; const krumm = { sauber: 0.1, geht: 0.4, krumm: 1 }[z.guete]; R.naehen(S, z.naht, z.garn, z.guete, Array.from({ length: 12 }, () => (Math.random() * 2 - 1) * krumm)); Ton.spiel(z.guete === 'krumm' ? 'krumm' : 'naht'); nachNaht(z.naht); wahl.naht = wahl.garn = -1; male(); app.querySelector('.sage').textContent = `${bot.name} näht ${{ sauber: 'sauber', geht: 'ganz ordentlich', krumm: 'krumm' }[z.guete]}.`; await warte(620); if (l !== lauf) return; }
    for (const k of ['nadel', 'trenner']) if (z[k] >= 0) { app.querySelector('.sage').textContent = `${bot.name} nimmt ${k === 'nadel' ? 'die Sicherheitsnadel' : 'den Nahttrenner'}.`; wahl.naht = z[k]; await warte(450); if (l !== lauf) return; await werkzeug(k, z[k], l); if (l !== lauf) return; laeuft = true; await warte(300); if (l !== lauf) return; }
    wahl.gericht = z.gericht; male(); app.querySelector('.sage').textContent = `${bot.name} serviert ${S.tisch[z.gericht].name}.`; await warte(560); if (l !== lauf) return;
    serviere(z.gericht, l);
  }

  /* ---------- Bild ---------- */
  function knopf(c, x, y, r, farbe, w) { c.save(); c.translate(x, y); c.rotate(w); B.kreis(c, 0, 0, r + 1.6, B.TINTE); B.kreis(c, 0, 0, r, farbe); B.kreis(c, 0, 0, r * 0.68, 'rgba(255,255,255,.35)'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.kreis(c, a * r * 0.26, b * r * 0.26, r * 0.14, B.TINTE); c.restore(); }
  let davor = 0;
  function bild(ms) {
    requestAnimationFrame(bild); const t = ms / 1000, dt = Math.min(0.05, t - davor); davor = t;
    if (angehalten || document.hidden) return;
    if (!S) { vorschau(t); return; }
    const cv = app.querySelector('#kunde'); if (!cv || !anz || !document.querySelector('#maschine').hidden) return;
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2.5, devicePixelRatio || 1); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const s = Math.min(w / B.WELT.w, h / B.WELT.h), x = w / 2, y = (h - B.WELT.h * s) / 2 - B.WELT.y * s; sicht = { s, x, y };
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    const f = 1 - Math.exp(-dt * 9 / tempo()), A = anz; A.voll = A.voll.map((v, i) => v + (A.soll[i] - v) * f); A.stoss = Math.max(0, (A.stoss || 0) - dt * 4);
    for (const i in A.auf) if (A.naehte[i] && A.zieht !== A.wackel) A.auf[i] = Math.max(0, A.auf[i] - dt * 3.5);
    if (A.licht) { const g = c.createRadialGradient(x, h * 0.5, w * 0.2, x, h * 0.5, w * 0.75); g.addColorStop(0, 'rgba(255,240,190,.32)'); g.addColorStop(0.6, 'rgba(10,14,30,.35)'); g.addColorStop(1, 'rgba(10,14,30,.8)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    c.translate(x + Math.sin(t * 70) * A.stoss * 5, y); c.scale(s, s);
    const l = wer(S.dran), garn = wahl.garn >= 0 ? l.garne[wahl.garn] : '', N = K().naehte, zug = (i) => A.soll[N[i].a] + A.soll[N[i].b] + (A.ruck && !(A.naehte[i] && A.naehte[i].garn === 'gummi') ? A.ruck[N[i].a] + A.ruck[N[i].b] : 0);
    const knapp = A.naehte.some((n, i) => n && n.haelt - zug(i) <= 0);
    const Z = { voll: A.voll, naehte: A.naehte, zug, platz: (i) => wer(i).platz, ruck: A.ruck, auf: A.auf, t, podest: true, wahl: wahl.naht >= 0 ? wahl.naht : A.wackel >= 0 ? A.wackel : -1, plus: wahl.gericht >= 0 && !A.flug && !A.klumpen ? S.tisch[wahl.gericht].wohin : null, m: { mut: A.mut || (knapp ? 'angst' : 'ruhig'), offen: A.offen, blick: A.flug ? [0, 1] : [Math.sin(t * 0.6) * 0.8, 0.35], backe: A.backe || 0, zwinker: t % 4.1 < 0.12 }, offen: !laeuft && !l.bot && !S.genaeht && !S.ende && !wahl.werkzeug ? (i) => !garn || !R.warumNicht(S, i, garn) : () => false };
    F = B.kunde(c, K(), Z);
    if (A.klumpen) { A.klumpen.t += dt / 0.48 / tempo(); const q = Math.min(1, A.klumpen.t); for (const z of A.klumpen.ziel) { const m = F.mitte[z], kx = m[0] * q * q, ky = -6 + (m[1] + 6) * q; B.kreis(c, kx, ky, 15 * (1 - q * 0.3), 'rgba(255,255,255,.35)'); } }
    B.marken(c, K(), F, Z);
    if (A.flug) { A.flug.t += dt / 0.43 / tempo(); const q = Math.min(1, A.flug.t), v = A.flug.von, zx = 0, zy = -26; B.speise(c, A.flug.d, v[0] + (zx - v[0]) * q, v[1] + (zy - v[1]) * q - Math.sin(q * Math.PI) * 60, 1.7 - q * 0.9); }
    for (let i = teilchen.length - 1; i >= 0; i--) { const p = teilchen[i]; p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.w += p.vw * dt; if (p.t > 1.6) { teilchen.splice(i, 1); continue; } if (p.art === 'knopf') knopf(c, p.x, p.y, p.r * (1 + Math.min(1, p.t) * 0.5), p.farbe, p.w); else { c.strokeStyle = p.farbe; c.lineWidth = 3; c.lineCap = 'round'; c.globalAlpha = Math.max(0, 1 - p.t / 1.1); c.beginPath(); c.moveTo(p.x - Math.cos(p.w) * p.r, p.y - Math.sin(p.w) * p.r); c.quadraticCurveTo(p.x + 4, p.y - 5, p.x + Math.cos(p.w) * p.r, p.y + Math.sin(p.w) * p.r); c.stroke(); c.globalAlpha = 1; } }
    for (let i = zahlen.length - 1; i >= 0; i--) { const p = zahlen[i]; p.t += dt; if (p.t > 1.1) { zahlen.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (1.1 - p.t) * 4); B.schrift(c, p.text, p.x, p.y - p.t * 34, 32, p.farbe, B.TINTE, 7); c.globalAlpha = 1; }
  }

  /* ---------- Finger ---------- */
  app.addEventListener('pointerdown', (e) => {
    Ton.wecke();
    if (e.target.id !== 'kunde' || !S || laeuft || wer(S.dran).bot || S.ende || !F) return;
    const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left - sicht.x) / sicht.s, y = (e.clientY - r.top - sicht.y) / sicht.s; let best = -1, bw = 34;
    F.naehte.forEach((n, i) => { for (const q of [0.25, 0.5, 0.75]) { const p = n.bei(q), a = Math.hypot(p[0] - x, p[1] - y) + (q === 0.5 ? 0 : 7); if (a < bw) { bw = a; best = i; } } });
    if (best >= 0 || wahl.naht >= 0) { wahl.naht = wahl.naht === best ? -1 : best; if (best >= 0 && !wahl.werkzeug) wahl.gericht = -1; Ton.spiel('klick'); male(); }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; const t = b.dataset.t, k = b.dataset.k; Ton.wecke(); Ton.spiel('klick');
    const bleib = () => { merk('buch', buch); const y = app.querySelector('.eingang').scrollTop; eingang(); app.querySelector('.eingang').scrollTop = y; };
    const los = (f) => { if (buch.gelesen) f(); else hilfe(() => { buch.gelesen = true; merk('buch', buch); f(); }); };
    if (t === 'heim') Bande.home();
    else if (t === 'raus') eingang();
    else if (t === 'ton') { buch.ton = !buch.ton; Ton.setze(buch.ton); bleib(); }
    else if (t === 'hilfe') hilfe();
    else if (t === 'zu') { blatt.hidden = true; const f = nachBlatt; nachBlatt = null; if (f) f(); }
    else if (t === 'leute') { menschen = +k; bleib(); }
    else if (t === 'kunde') { buch.kunde = k; bleib(); }
    else if (t === 'bots') { if (menschen > 1) buch.botsMit = +k; else buch.bots = +k; bleib(); }
    else if (t === 'staerke') { buch.staerke = k; bleib(); }
    else if (t === 'lenken') { buch.lenken = !!k; bleib(); }
    else if (t === 'weiter') { S = lies(menschen > 1 ? 'partien' : 'partie1', null); tisch(); }
    else if (t === 'fest') { const bots = +k; merk('buch', buch); los(() => beginne({ kunde: buch.kunde, bots })); }
    else if (t === 'nochmal') { const bots = S.leute.length - S.menschen; beginne({ kunde: S.kunde, bots }); }
    else if (t === 'auftrag') auftragBlatt(alleAuftraege(k));
    else if (t === 'los') { const a = alleAuftraege(k); los(() => beginne({ ...a, art: 'auftrag' })); }
    else if (laeuft || !S || wer(S.dran).bot) return;
    else if (t === 'garn') { wahl.garn = wahl.garn === +k ? -1 : +k; wahl.werkzeug = ''; wahl.gericht = -1; male(); }
    else if (t === 'werkzeug') { wahl.werkzeug = wahl.werkzeug === k ? '' : k; wahl.garn = wahl.gericht = wahl.naht = -1; male(); }
    else if (t === 'gericht') { wahl.gericht = wahl.gericht === +k ? -1 : +k; wahl.naht = -1; wahl.werkzeug = ''; male(); }
    else if (t === 'naehen') { if (wahl.werkzeug) werkzeug(wahl.werkzeug, wahl.naht, lauf); else naehe(); }
    else if (t === 'servieren') serviere(wahl.gericht, lauf);
  });
  addEventListener('contextmenu', (e) => e.preventDefault());
  Bande.onPause((an) => { angehalten = an; Maschine.halte(an); if (an) Ton.maschine(0); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Ton.maschine(0); });
  /* Für test/browser.js */
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, get wahl() { return wahl; }, ort(i) { const r = app.querySelector('#kunde').getBoundingClientRect(), p = F.naehte[i].bei(0.5); return [r.left + sicht.x + p[0] * sicht.s, r.top + sicht.y + p[1] * sicht.s]; } };
  document.fonts.load('800 15px Sofia').then(eingang, eingang); requestAnimationFrame(bild);
})();
