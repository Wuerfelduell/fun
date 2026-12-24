/* Ablauf und Oberfläche von Kriechspur. */
(() => {
  const R = window.Regeln, F = window.Figuren, B = window.Bahn, T = window.Ton, Bande = window.Bande, C = Bande.colors;
  const $ = (q) => document.querySelector(q), app = $('#app'), blatt = $('#blatt');
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('kriechspur.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('kriechspur.' + k) : localStorage.setItem('kriechspur.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const opt = { stark: 1, rennen: 3, schnell: false, ton: true, kennt: false, ...lies('optionen', {}) }, sichere = () => merk('optionen', opt);
  T.setze(opt.ton);

  let s = null, modus = null, wartet = false, lauf = 0, eil = 1, pause = false, alt = null, satz = '', plaetze = [];
  const auf = (p) => (p === 2 || p === 4 || p === 5 ? '#1f2a16' : '#fff'), farbe = (p) => `--c:${C[p.platz]};--auf:${auf(p.platz)}`;
  const zahl = (q) => String(q).replace('.', ','), S = (i) => R.SCHNECKEN[s.b.s[i].id], jetzt = () => s.p[s.dran];
  const KR = '<svg class="kr" viewBox="0 0 20 20" aria-label="Kröten"><circle cx="10" cy="10" r="9.500" fill="#f2b81f"/><path d="M4 14q-1-6 3-7h6q4 1 3 7z" fill="#5f8a2a"/><circle cx="7" cy="7" r="2.300" fill="#5f8a2a"/><circle cx="13" cy="7" r="2.300" fill="#5f8a2a"/><circle cx="7" cy="7" r="1" fill="#fff"/><circle cx="13" cy="7" r="1" fill="#fff"/></svg>';
  const POKAL = '<svg class="zei" viewBox="0 0 20 20"><path d="M5 2h10v5q0 5-5 5T5 7zM2 3h3v2H4q0 3 2 4-4-1-4-6zM18 3h-3v2h1q0 3-2 4 4-1 4-6zM9 11h2v4h3v3H6v-3h3z" fill="#d79a00"/></svg>';
  const LATERNE = '<svg class="zei" viewBox="0 0 20 20"><path d="M7 4q3-4 6 0" fill="none" stroke="#1f2a16" stroke-width="1.600"/><path d="M5 4h10v2H5zM5 16h10v2.500H5z" fill="#1f2a16"/><path d="M6 6h8l1 10H5z" fill="#e0302a"/><path d="M10 8q3 4 0 6-3-2 0-6z" fill="#ffe14d"/></svg>';
  const ZEICHEN = { sieg: POKAL, last: LATERNE };
  const HEIM = '<svg viewBox="0 0 24 24" width="24"><path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z" fill="currentColor"/></svg>', MENUE = '<svg viewBox="0 0 24 24" width="24"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

  /* ---------- Zeit ---------- */
  const tempo = () => (window.TESTLAUF || 1) * (opt.schnell ? 0.55 : 1) * eil;
  const warte = (ms) => new Promise((ok) => { let rest = ms, t0 = performance.now(); (function tick() { const t = performance.now(); if (!pause) rest -= (t - t0) / tempo(); t0 = t; if (rest <= 0) ok(); else setTimeout(tick, 15); })(); });

  /* ---------- Startseite ---------- */
  function belege() {
    const n = Bande.players || opt.leute || 1, bots = n === 1 ? 2 : n === 2 ? 1 : 0;
    plaetze = C.map((_, i) => (i < n ? 'mensch' : i < n + bots ? 'bot' : 'frei'));
  }
  function start() {
    s = null; modus = null; wartet = false; blatt.hidden = true; lauf++; const stand = lies('stand', null);
    app.innerHTML = `<main class="start"><header><button class="rund" data-a="heim" aria-label="Zur Spieleauswahl">${HEIM}</button><button class="rund frage" data-a="regeln" aria-label="So geht's">?</button></header>
      <h1>Kriechspur</h1><p class="vor">Schneckenrennen mit Wetten. Und mit Salat, Salz und Bier, falls die Falsche vorne ist.</p>
      <canvas class="bahn demo"></canvas>
      <div class="plaetze">${C.map((_, i) => `<button data-a="platz" data-i="${i}"></button>`).join('')}</div>
      <p class="tippen">Antippen: Mensch, Bot oder frei</p>
      <div class="wahl"><span>Rennen</span>${[2, 3, 5].map((n) => `<button data-a="rennen" data-i="${n}">${n}</button>`).join('')}</div>
      <div class="wahl"><span>Bots</span>${['zahm', 'schlau', 'gerissen'].map((n, i) => `<button data-a="stark" data-i="${i}">${n}</button>`).join('')}</div>
      <div class="los">${stand ? '<button class="gross zweit" data-a="weiterspielen">Weiterspielen</button>' : ''}<button class="gross" data-a="los">An den Start</button></div></main>`;
    zeigPlaetze(); demo();
  }
  function zeigPlaetze() {
    app.querySelectorAll('[data-a=platz]').forEach((e, i) => { e.className = plaetze[i]; e.style.cssText = `--c:${C[i]};--auf:${auf(i)}`; e.innerHTML = F.bildKaefer(i, C[i]) + `<b>${Bande.names[i]}</b><small>${{ mensch: 'Mensch', bot: 'Bot', frei: 'frei' }[plaetze[i]]}</small>`; });
    app.querySelectorAll('[data-a=rennen]').forEach((e) => e.setAttribute('aria-pressed', +e.dataset.i === opt.rennen)); app.querySelectorAll('[data-a=stark]').forEach((e) => e.setAttribute('aria-pressed', +e.dataset.i === opt.stark));
    const n = plaetze.filter((x) => x !== 'frei').length, m = plaetze.includes('mensch'); $('[data-a=los]').disabled = n < 2 || !m;
  }
  /* Auf der Startseite läuft ein Rennen zum Zuschauen. */
  async function demo() {
    const ich = lauf; B.haenge($('.demo'));
    while (ich === lauf) {
      const d = R.neu([{ name: '', platz: 0 }], {}), o = { z: d.z }; B.A.spur = []; B.A.hell = -1; B.A.froh = -1; for (const x of ['salat', 'bier', 'salz']) { const l = Math.floor(R.zufall(o) * 5), c = 2 + Math.floor(R.zufall(o) * 9); if (R.frei(d.b, l, c)) d.b.d[R.nr(l, c)] = x; }
      B.setze(d.b, 'normal');
      for (let aus = false; !aus && ich === lauf;) { const i = R.wahl(o, d.b.k), ev = []; d.b.k.splice(d.b.k.indexOf(i), 1); if (!d.b.k.length) d.b.k = [0, 1, 2, 3, 4]; aus = R.kriech(d.b, i, R.wahl(o, R.SCHNECKEN[d.b.s[i].id].wurf), ev); await zeig(ev, ich, true); if (ich === lauf) B.setze(d.b); await warte(250); }
      await warte(1500);
    }
  }

  /* ---------- Spielbildschirm ---------- */
  function spielfeld() {
    blatt.hidden = true; lauf++;
    app.innerHTML = `<main class="spiel n${s.p.length}"><header><button class="rund" data-a="heim" aria-label="Zur Spieleauswahl">${HEIM}</button><div class="titel"><b>Rennen ${s.rennen} von ${s.von}</b><small>${R.WETTER[s.wetter].name}</small></div><button class="rund" data-a="menue" aria-label="Menü">${MENUE}</button></header>
      <div id="tribuene"></div><div id="ansage"><span>${F.bildKroete()}</span><p></p></div><canvas class="bahn" aria-label="Rennbahn"></canvas><section id="pult"></section></main>`;
    B.haenge($('.bahn')); B.A.spur = []; B.A.froh = -1; B.setze(s.b, s.wetter); tribuene();
  }
  function tribuene(laune = {}) {
    $('#tribuene').innerHTML = s.p.map((p, i) => `<button data-a="leute" data-i="${i}" class="${i === s.dran && s.phase === 'zug' ? 'dran' : ''}" style="${farbe(p)}" aria-label="${p.name}, ${p.geld} Kröten">${F.bildKaefer(p.platz, C[p.platz], laune[i] || 0)}<span><b>${p.geld}</b></span><small>${p.name}</small></button>`).join('');
  }
  const sage = (t) => { satz = t; const p = $('#ansage p'); if (p) p.textContent = t; };
  const punkte = (art, i) => s.wetten.filter((w) => w.art === art && w.i === i).map((w) => `<i style="background:${C[s.p[w.p].platz]}"></i>`).join('');
  function tafel(an) {
    const knopf = (art, i) => { const q = s.quoten[art][i], v = alt && alt[art][i], r = v && q && q !== v ? (q < v ? 'runter' : 'hoch') : ''; return `<button class="quote ${r}" data-a="quote" data-art="${art}" data-i="${i}" ${an && q ? '' : 'disabled'} aria-label="${S(i).name} ${art === 'sieg' ? 'gewinnt' : 'wird Letzte'}, Quote ${zahl(q)}">${ZEICHEN[art]}<b>${q ? zahl(q) : 'zu'}</b><span>${punkte(art, i)}</span></button>`; };
    return `<div class="tafel">${s.b.s.map((x, i) => `<div><button class="kopf ${s.b.k.includes(i) ? '' : 'war'}" data-a="schnecke" data-i="${i}" ${an ? '' : 'disabled'} aria-label="${S(i).name}">${F.bildSchnecke(x.id)}<small>${S(i).kurz}</small></button>${knopf('sieg', i)}${knopf('last', i)}</div>`).join('')}</div>`;
  }
  const portraits = (gut) => `<div class="koepfe">${s.b.s.map((x, i) => `<button data-a="wer" data-i="${i}" aria-pressed="${modus.i === i}" ${gut(i) ? '' : 'disabled'}>${F.bildSchnecke(x.id)}<small>${S(i).kurz}</small></button>`).join('')}</div>`;
  const zurueck = '<button class="zurueck" data-a="zurueck">Zurück</button>';

  function pult() {
    const el = $('#pult'); if (!el || !s) return; const p = jetzt(), an = wartet && !p.bot, m = an ? modus : null; el.style.cssText = farbe(p); el.className = m ? 'auf' : '';
    B.A.marke = null; B.A.wege = null; if (an) B.A.hell = m && m.i >= 0 && m.a !== 'wette' ? m.i : m && m.a === 'wette' ? m.i : -1;
    if (!m) {
      el.innerHTML = `<div class="kopfzeile"><b>${p.name} ist dran</b><span>${an ? 'Setzen, etwas hinlegen oder rufen' : p.bot ? 'überlegt' : ''}</span></div>${tafel(an)}
        <div class="hand">${p.hand.map((d) => `<button data-a="ding" data-d="${d}" ${an ? '' : 'disabled'}>${F.bildDing(d)}<small>${R.DINGE[d].name}</small></button>`).join('')}<button class="rufen" data-a="rufen" ${an ? '' : 'disabled'}><svg viewBox="0 0 40 30" width="36" height="27"><path d="M4 11h8L28 3v24L12 19H4zM12 19l3 9h5l-3-8z" fill="#fff"/><path d="M32 10q4 5 0 10M36 6q7 9 0 18" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/></svg><small>Rufen</small></button></div>`;
      return;
    }
    if (m.a === 'wette') {
      const q = s.quoten[m.art][m.i], st = [...(p.gutschein ? [['g', R.GUTSCHEIN]] : []), ...[20, 50].filter((x) => x < p.geld).map((x) => [x, x]), ...(p.geld ? [[p.geld, p.geld]] : [])];
      el.innerHTML = `<div class="was">${F.bildSchnecke(s.b.s[m.i].id)}<div><b>${S(m.i).name} ${m.art === 'sieg' ? 'gewinnt' : 'wird Letzte'}</b><p>Quote ${zahl(q)}. ${S(m.i).kann}</p></div></div>
        <div class="einsatz e${st.length}">${st.map(([k, x]) => `<button data-a="setz" data-i="${k}"><small>${k === 'g' ? 'Gutschein' : x === p.geld ? 'Alles' : 'Setzen'}</small><b>${x}${KR}</b><span>bringt ${R.gewinn({ satz: x, quote: q })}</span></button>`).join('')}</div>${st.length ? '' : '<p class="leer">Du bist blank. Leg etwas hin oder ruf eine Schnecke.</p>'}${zurueck}`;
    } else if (m.a === 'ruf') {
      const x = m.i >= 0 ? s.b.s[m.i] : null; if (x) B.A.wege = [weg(s.b, m.i)];
      const kann = x && s.b.k.includes(m.i);
      el.innerHTML = `${portraits(() => true)}<p class="sag">${x ? `<b>${S(m.i).name}.</b> ${S(m.i).kann}${kann ? '' : ' Ist diese Runde schon gekrochen.'}` : `Wen rufst du? Die Schnecke kriecht sofort${p.hand.length < R.HAND_MAX ? ', und du bekommst ein neues Ding' : ''}.`}</p><div class="zwei">${zurueck}<button class="gross" data-a="mach" ${kann ? '' : 'disabled'}>${x ? S(m.i).kurz : 'Schnecke'} rufen</button></div>`;
    } else {
      const D = R.DINGE[m.d], art = D.ziel; let z = zugAus(m), ok = !!z && R.erlaubt(s, z);
      const kopf = `<div class="was">${F.bildDing(m.d)}<div><b>${D.name}</b><p>${D.text}</p></div></div>`;
      if (art === 'feld' || art === 'flaeche') {
        if (m.l !== undefined) { const f = []; if (m.d === 'seife') for (let c = m.c; c < Math.min(R.ZIEL, m.c + 3); c++) f.push([m.l, c]); else if (m.d === 'kanne') { for (let l = m.l - 1; l <= m.l + 1; l++) for (let c = m.c - 1; c <= m.c + 1; c++) if (l >= 0 && l < R.BAHNEN && c >= 0 && c < R.ZIEL) f.push([l, c]); } else f.push([m.l, m.c]); B.A.marke = { felder: f, ok, d: m.d, mitte: [m.l, m.c] }; }
        el.innerHTML = `${kopf}<p class="sag">${m.l === undefined ? 'Tipp auf ein Feld im Beet.' : ok ? 'Die Punkte zeigen, wohin die Schnecken dann kriechen.' : 'Da geht es nicht. Such ein freies Feld.'}</p><div class="zwei">${zurueck}<button class="gross" data-a="mach" ${ok ? '' : 'disabled'}>${m.d === 'kanne' ? 'Gießen' : 'Hinlegen'}</button></div>`;
      } else if (art === 'schnecke') el.innerHTML = `${kopf}${portraits((i) => R.erlaubt(s, { a: 'ding', d: m.d, i }))}<div class="zwei">${zurueck}<button class="gross" data-a="mach" ${ok ? '' : 'disabled'}>${m.d === 'chili' ? 'Füttern' : 'Vorsingen'}</button></div>`;
      else { const r = (x) => m.i >= 0 && R.erlaubt(s, { a: 'ding', d: m.d, i: m.i, r: x }); el.innerHTML = `${kopf}${portraits((i) => [1, -1].some((x) => R.erlaubt(s, { a: 'ding', d: m.d, i, r: x })))}<div class="zwei">${zurueck}<button class="gross" data-a="stups" data-i="-1" ${r(-1) ? '' : 'disabled'}>Hoch</button><button class="gross" data-a="stups" data-i="1" ${r(1) ? '' : 'disabled'}>Runter</button></div>`; }
      if (ok) { const k = R.kopie(s.b); R.lege(k, z); B.A.wege = k.s.map((_, i) => weg(k, i)).filter((w) => w.length > 1); }
    }
  }
  const weg = (b, i) => [[b.s[i].l, b.s[i].c], ...R.weg(b, i, Math.max(...R.SCHNECKEN[b.s[i].id].wurf))];
  const zugAus = (m) => (m.a === 'ruf' ? { a: 'ruf', i: m.i } : ['feld', 'flaeche'].includes(R.DINGE[m.d].ziel) ? (m.l === undefined ? null : { a: 'ding', d: m.d, l: m.l, c: m.c }) : m.i >= 0 ? { a: 'ding', d: m.d, i: m.i } : null);

  /* ---------- Vorführen, was passiert ist ---------- */
  async function zeig(ev, ich, stumm) {
    const V = B.A.b, ton = (n) => { if (!stumm) T.spiel(n); }, sag = (t) => { if (!stumm) sage(t); }, da = () => ich === lauf; let rutscht = false, n = 0; const kurz = (i) => R.SCHNECKEN[V.s[i].id].kurz, teile = [];
    for (const e of ev) {
      if (!da()) return; const p = e.i >= 0 && B.A.pos[e.i];
      if (e.e === 'wette') { const w = s.wetten[e.w]; ton('muenze'); tribuene({ [e.p]: 1 }); sag(`${s.p[e.p].name} setzt ${w.satz}${w.gratis ? ' vom Gutschein' : ''} darauf, dass ${R.SCHNECKEN[s.b.s[w.i].id].name} ${w.art === 'sieg' ? 'gewinnt' : 'Letzte wird'}.`); B.A.hell = w.i; await warte(1300); } else if (e.e === 'ding') {
        const z = e.z, D = R.DINGE[z.d], wen = z.i >= 0 ? kurz(z.i) : ''; sag(`${s.p[e.p].name}: ${{ chili: `Chili für ${wen}!`, lied: `ein Schlaflied für ${wen}.`, stups: `ein Stups für ${wen}.`, kanne: 'einmal durchspülen, bitte.' }[z.d] || D.name + ' ins Beet.'}`);
        if (z.i >= 0) B.A.hell = z.i; else B.A.marke = { felder: [], ok: true, d: z.d, mitte: [z.l, z.c] }; await warte(z.i >= 0 ? 350 : 500); if (!da()) return; B.A.marke = null;
        R.lege(V, z); ton(z.d === 'kanne' ? 'wasser' : z.d === 'chili' ? 'chili' : z.d === 'lied' ? 'schlaf' : 'leg'); if (z.d === 'kanne') B.spritz(z.l, z.c, ['#58c4ec', '#c9f0ff'], 22);
        if (z.d === 'stups') await B.rueck(z.i, V.s[z.i].l, V.s[z.i].c, 0.3 * tempo(), 'rempel'); await warte(750);
      } else if (e.e === 'ruf') { ton('ruf'); sag(`${s.p[e.p].name} ruft: ${R.SCHNECKEN[V.s[e.i].id].name}, zieh an!${e.neu ? ` Dafür gibt es: ${R.DINGE[e.neu].name}.` : ''}`); B.A.hell = e.i; await warte(1100); } else if (e.e === 'los') { V.t++; B.A.hell = e.i; if (!stumm) { sag(`${kurz(e.i)} hat eine ${e.w} gezogen.`); B.ruf(p.l, p.c, String(e.w), '#ffe14d'); await warte(550); } } else if (e.e === 'schritt') {
        const x = V.s[e.i]; V.n[R.nr(x.l, x.c)] = V.t + V.h; B.A.spur = B.A.spur.filter((q) => q.l !== x.l || q.c !== x.c); if (!e.zurueck) B.A.spur.push({ l: x.l, c: x.c, nl: e.l }); x.l = e.l; x.c = e.c; n++;
        ton(rutscht ? 'rutsch' : 'kriech'); await B.rueck(e.i, e.l, e.c, (rutscht ? 0.24 : 0.36) * tempo(), e.zurueck ? 'zurueck' : rutscht ? 'rutsch' : 'kriech'); if (e.zurueck && !teile.includes('rückwärts')) teile.push('rückwärts');
      } else if (e.e === 'rutsch') { rutscht = true; B.ruf(p.l, p.c, `Rutsch +${e.n}`, '#c9ffd8'); teile.push('rutscht'); } else if (e.e === 'rempel') { const x = V.s[e.j]; V.n[R.nr(x.l, x.c)] = V.t + V.h; x.l = e.l; ton('rempel'); B.ruf(e.l, e.c, 'Hey!', '#ff9b8c'); teile.push(`rempelt ${kurz(e.j)} weg`); await B.rueck(e.j, e.l, e.c, 0.22 * tempo(), 'rempel'); } else if (e.e === 'salat' || e.e === 'bier') {
        const x = V.s[e.i]; V.d[R.nr(e.l, e.c)] = 0; ton(e.e); if (e.e === 'bier') { if (x.id === 'didi') x.chili = 1; else x.wirr = 1; } B.spritz(e.l, e.c, e.e === 'salat' ? ['#8ed24a', '#5fae2e'] : ['#ffd05a', '#fffdf4']); B.ruf(e.l, e.c, e.e === 'salat' ? 'Mampf' : 'Hicks', e.e === 'salat' ? '#c6ee84' : '#ffd05a'); teile.push(e.e === 'salat' ? 'frisst Salat' : 'trinkt Bier'); await warte(550);
      } else if (e.e === 'salzweg') { V.d[R.nr(e.l, e.c)] = 0; ton('salzweg'); B.spritz(e.l, e.c, ['#fff', '#dfe6ee']); teile.push('schleimt sich durchs Salz'); await warte(450); } else if (e.e === 'stau') { ton('stau'); B.ruf(p.l, p.c, 'Stau!', '#ff9b8c'); teile.push('steht im Stau'); await warte(450); } else if (e.e === 'schlaf') { ton('schlaf'); B.ruf(p.l, p.c, 'Chrrr', '#c9b6ff'); teile.push('verschläft'); await warte(850); } else if (e.e === 'wirr') { ton('wirr'); B.ruf(p.l, p.c, 'Hicks', '#ffd05a'); await warte(500); } else if (e.e === 'chili') { ton('chili'); B.ruf(p.l, p.c, 'Doppelt!', '#ff9b5a'); teile.push('mit doppeltem Tempo'); await warte(400); } else if (e.e === 'oma') { B.ruf(p.l, p.c, 'Oma +1', '#ffb3cc'); await warte(300); } else if (e.e === 'ziel') { B.A.froh = e.i; B.A.hell = -1; B.konfetti(); ton('ziel'); sag(`${R.SCHNECKEN[V.s[e.i].id].name} ist im Ziel!`); await warte(1900); return; }
    }
    const L = ev.find((e) => e.e === 'los'); if (L) sag(`${kurz(L.i)} kriecht ${n === 1 ? '1 Feld' : n + ' Felder'}${teile.length ? ': ' + [...new Set(teile)].slice(-2).join(', ') : ''}.`); await warte(300);
  }

  /* ---------- Ablauf ---------- */
  async function spiele(z) {
    if (!wartet) return; wartet = false; modus = null; eil = 1; const ich = lauf, vor = s.quoten; B.A.wege = null; B.A.marke = null;
    const ev = R.mach(s, z), wer = s.dran; merk('stand', s); alt = null;
    // Während der Vorführung bleibt das Pult beim Alten: kurz so tun, als wäre der Nächste noch nicht dran.
    const pt = $('#pult'); pt.classList.remove('auf'); pt.classList.add('still'); await zeig(ev, ich); if (ich !== lauf) return; pt.classList.remove('still');
    B.A.hell = -1; B.setze(s.b); eil = 1; if (s.phase === 'zug') { alt = vor; s.dran = wer; dran(); } else abrechnung();
  }
  async function dran() {
    const ich = lauf, p = jetzt(); modus = null; tribuene(); wartet = true; pult(); if (!p.bot) return;
    wartet = false; await warte(500); if (ich !== lauf || s.dran !== s.p.indexOf(p)) return; const z = window.Bot.zug(s); wartet = true; spiele(z);
  }
  function rennstart() {
    alt = null; modus = null; spielfeld(); sage('Quak! Die Wetten sind offen.'); pult(); const w = R.WETTER[s.wetter];
    zeigBlatt(`<h2>Rennen ${s.rennen}: ${w.name}</h2><p>${w.text}</p><div class="starter">${s.b.s.map((x, i) => `<div>${F.bildSchnecke(x.id)}<p><b>${S(i).name}</b><br>${S(i).kann}</p></div>`).join('')}</div><button class="gross" data-a="startschuss">Wetten auf!</button>`);
  }
  function abrechnung() {
    const i1 = s.b.s.findIndex((x) => x.c >= R.ZIEL), m = R.letzte(s.b), hinten = s.b.s.map((x, i) => (x.c === m ? i : -1)).filter((i) => i >= 0), k = s.p.map((p) => p.verlauf[s.rennen - 1]), l = {}; k.forEach((x, i) => { l[i] = Math.sign(x); }); tribuene(l);
    if (!s.p.some((p, i) => !p.bot && k[i] > 0)) T.spiel('verloren'); else T.spiel('muenze');
    zeigBlatt(`<div class="sieger">${F.bildSchnecke(s.b.s[i1].id, { froh: true })}<h2>${S(i1).name} gewinnt!</h2></div><p class="hinten">${LATERNE} Rote Laterne: ${hinten.map((i) => S(i).kurz).join(' und ')}</p>
      <div class="zettel">${s.p.map((p, i) => `<div style="${farbe(p)}">${F.bildKaefer(p.platz, C[p.platz], l[i])}<div><b>${p.name}</b><span class="plus ${k[i] > 0 ? 'ja' : k[i] < 0 ? 'nein' : ''}">${k[i] > 0 ? '+' : ''}${k[i]}</span><span class="geld">${p.geld}${KR}</span><p>${s.wetten.filter((w) => w.p === i).map((w) => `<i class="${w.ok ? 'ok' : 'weg'}">${ZEICHEN[w.art]}${S(w.i).kurz} ${w.ok ? '+' + R.gewinn(w) : w.gratis ? 'Gutschein' : '−' + w.satz}</i>`).join('') || 'Nichts gesetzt.'}</p></div></div>`).join('')}</div>
      <button class="gross" data-a="weiter">${s.phase === 'ende' ? 'Zur Siegerehrung' : 'Nächstes Rennen'}</button>`);
  }
  function ende() {
    const r = R.rang(s), vorn = r.filter((x) => x.platz === 1); if (!s.gemeldet) { s.gemeldet = true; for (const x of vorn) if (!s.p[x.i].bot) Bande.win(s.p[x.i].platz); } merk('stand', null);
    T.spiel(vorn.some((x) => !s.p[x.i].bot) ? 'sieg' : 'verloren'); B.konfetti();
    zeigBlatt(`<div class="ende"><div class="podest">${vorn.map((x) => F.bildKaefer(s.p[x.i].platz, C[s.p[x.i].platz], 1)).join('')}</div><h2>${vorn.map((x) => s.p[x.i].name).join(' und ')} ${vorn.length > 1 ? 'teilen sich den Sieg' : 'gewinnt'}</h2>
      <div class="rang">${r.map((x) => `<div style="${farbe(s.p[x.i])}"><b>${x.platz}.</b>${F.bildKaefer(s.p[x.i].platz, C[s.p[x.i].platz], x.platz === 1 ? 1 : 0)}<span>${s.p[x.i].name}</span><strong>${x.geld}${KR}</strong></div>`).join('')}</div>
      <button class="gross" data-a="nochmal">Nochmal</button><div class="zwei"><button class="zurueck" data-a="start">Andere Runde</button><button class="zurueck" data-a="heim">Zur Auswahl</button></div></div>`);
  }
  const zeigBlatt = (h) => { blatt.innerHTML = `<div role="dialog">${h}</div>`; blatt.hidden = false; blatt.scrollTop = 0; };
  function regeln(knopf = 'Alles klar', a = 'zu') {
    zeigBlatt(`<h2>So geht's</h2><p>Wer nach ${opt.rennen} Rennen die meisten Kröten ${KR} hat, gewinnt. Reihum macht jeder <b>eine</b> Sache, danach kriecht eine Schnecke.</p>
      <div class="punkt"><span>${POKAL}${LATERNE}</span><p><b>Setzen.</b> Tipp auf eine Quote: ${POKAL} die Schnecke gewinnt, ${LATERNE} sie ist am Ende Letzte. Quote 4 heißt, aus 20 werden 80. In jedem Rennen hast du einen Gutschein über 20.</p></div>
      <div class="punkt"><span>${F.bildDing('salat')}</span><p><b>Hinlegen.</b> Salat und Bier locken an, Salz versperrt den Weg. Schnecken kriechen am liebsten zum Futter, dann über Schleim, sonst geradeaus.</p></div>
      <div class="punkt"><span>${F.bildSchnecke('hilde')}</span><p><b>Rufen.</b> Du bestimmst, wer jetzt kriecht, und bekommst ein neues Ding. Sonst entscheidet das Los. In jeder Runde kommt jede Schnecke einmal dran, blasse waren schon.</p></div>
      <div class="punkt"><span class="schleimig"></span><p><b>Schleim.</b> Jede Schnecke hinterlässt ihre Kriechspur. Wer hineinkriecht, rutscht einmal ein Feld weiter.</p></div>
      <button class="gross" data-a="${a}">${knopf}</button>`);
  }
  function menue() { zeigBlatt(`<h2>Pause</h2><button class="gross" data-a="zu">Weiter</button><button class="zeile" data-a="regelnmenue">So geht's</button><button class="zeile" data-a="ton">Ton: ${opt.ton ? 'an' : 'aus'}</button><button class="zeile" data-a="tempo">Tempo: ${opt.schnell ? 'schnell' : 'gemütlich'}</button><button class="zeile" data-a="start">Partie verlassen (bleibt gespeichert)</button><button class="zeile" data-a="heim">Zur Spieleauswahl</button>`); }
  function leute() {
    zeigBlatt(`<h2>Wer hat was gesetzt?</h2><div class="zettel">${s.p.map((p, i) => `<div style="${farbe(p)}">${F.bildKaefer(p.platz, C[p.platz])}<div><b>${p.name}</b><span class="geld">${p.geld}${KR}</span><p>${s.wetten.filter((w) => w.p === i).map((w) => `<i>${ZEICHEN[w.art]}${S(w.i).kurz} ${w.satz} × ${zahl(w.quote)}</i>`).join('') || 'Noch nichts.'}</p><p class="dinge">${p.hand.map((d) => F.bildDing(d)).join('')}${p.gutschein ? '<em>Gutschein 20</em>' : ''}</p></div></div>`).join('')}</div><button class="gross" data-a="zu">Weiter</button>`);
  }
  function losgehts() {
    const l = plaetze.map((x, i) => ({ name: Bande.names[i], platz: i, bot: x === 'bot', frei: x === 'frei' })).filter((x) => !x.frei); opt.leute = plaetze.filter((x) => x === 'mensch').length; sichere();
    s = R.neu(l, { stark: opt.stark, rennen: opt.rennen }); merk('stand', s); T.spiel('start'); rennstart();
  }

  const TAT = {
    heim: () => Bande.home(), regeln: () => regeln(), regelnmenue: () => regeln(), zu: () => { blatt.hidden = true; }, menue, leute, start,
    platz: (e) => { const i = +e.dataset.i; plaetze[i] = { mensch: 'bot', bot: 'frei', frei: 'mensch' }[plaetze[i]]; zeigPlaetze(); }, rennen: (e) => { opt.rennen = +e.dataset.i; sichere(); zeigPlaetze(); }, stark: (e) => { opt.stark = +e.dataset.i; sichere(); zeigPlaetze(); },
    ton: () => { opt.ton = !opt.ton; T.setze(opt.ton); sichere(); menue(); }, tempo: () => { opt.schnell = !opt.schnell; sichere(); menue(); },
    los: () => { if (opt.kennt) losgehts(); else regeln('Verstanden', 'gelesen'); }, gelesen: () => { opt.kennt = true; sichere(); losgehts(); }, nochmal: losgehts,
    weiterspielen: () => { s = lies('stand', null); if (!s) return start(); if (s.phase === 'zug' && !s.zug && !s.wetten.length) return rennstart(); alt = null; spielfeld(); pult(); if (s.phase === 'zug') { sage('Quak! Weiter geht es.'); dran(); } else abrechnung(); },
    startschuss: () => { blatt.hidden = true; T.spiel('start'); dran(); }, weiter: () => { if (s.phase === 'ende') return ende(); R.weiter(s); merk('stand', s); rennstart(); },
    quote: (e) => { modus = { a: 'wette', art: e.dataset.art, i: +e.dataset.i }; pult(); }, setz: (e) => { const k = e.dataset.i; spiele({ a: 'wette', art: modus.art, i: modus.i, ...(k === 'g' ? { gratis: true } : { satz: +k }) }); },
    schnecke: (e) => { modus = { a: 'ruf', i: +e.dataset.i }; pult(); }, rufen: () => { modus = { a: 'ruf', i: -1 }; pult(); }, ding: (e) => { modus = { a: 'ding', d: e.dataset.d, i: -1 }; pult(); }, wer: (e) => { modus.i = +e.dataset.i; pult(); }, zurueck: () => { modus = null; pult(); },
    mach: () => { const z = zugAus(modus); if (z && R.erlaubt(s, z)) spiele(z); }, stups: (e) => { const z = { a: 'ding', d: 'stups', i: modus.i, r: +e.dataset.i }; if (R.erlaubt(s, z)) spiele(z); },
  };
  document.addEventListener('click', (e) => { const k = e.target.closest('[data-a]'); if (!k || k.disabled) return; T.wecke(); T.spiel('klick'); TAT[k.dataset.a](k); });
  /* Auf der Bahn: Feld wählen (auch ziehen), Schnecke antippen oder die Vorführung beschleunigen */
  let zieht = false;
  function bahnTipp(e) {
    if (!s || !e.target.classList.contains('bahn')) return; if (!wartet) { if (e.type === 'pointerdown') eil = 0.25; return; } if (jetzt().bot) return;
    const { l, c } = B.feld(e), art = modus && modus.a === 'ding' && R.DINGE[modus.d].ziel;
    if (art === 'feld' || art === 'flaeche') { if (modus.l !== l || modus.c !== c) { modus.l = l; modus.c = c; pult(); } zieht = true; return; }
    if (e.type !== 'pointerdown') return; let i = -1, nah = 1.6; s.b.s.forEach((x, j) => { const d = Math.abs(x.c - c) + Math.abs(x.l - l) * 1.2; if (d < nah) { nah = d; i = j; } }); if (i < 0) return;
    if (!modus) modus = { a: 'ruf', i }; else if (modus.a === 'ruf' || art === 'schnecke' || art === 'stups') modus.i = i; pult();
  }
  document.addEventListener('pointerdown', bahnTipp); document.addEventListener('pointermove', (e) => { if (zieht) bahnTipp(e); }); for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { zieht = false; });
  Bande.onPause((x) => { pause = x; });
  window.Spiel = { get s() { return s; }, get wartet() { return wartet && !!s && s.phase === 'zug' && !jetzt().bot && blatt.hidden; }, get modus() { return modus; } };
  belege(); start(); document.fonts.load('20px "Spicy Rice"');
})();
