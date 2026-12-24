/* Ablauf, Finger und Menüs. Speicher: schiebung.v1 */
(() => {
  const $ = (s) => document.querySelector(s), Br = window.Brett, R = window.Regeln, Fig = window.Figuren, M = window.Malen, K = window.Klang;
  const kopf = $('#kopf'), tafel = $('#tafel'), raum = $('#raum'), bild = $('#bild'), blase = $('#blase'), karte = $('#karte'), unten = $('#unten'), blatt = $('#blatt'), c = bild.getContext('2d');
  const zahl = (x) => String(x).replace('-', '−').replace('.', ','), nuesse = (n) => (n === 1 ? '1 Nuss' : n + ' Nüsse'), wahl = (l) => l[Math.floor(Math.random() * l.length)];
  const NEU = { menschen: 1, bots: 2, staerke: 2, lang: true, ton: true, gesehen: false, partie: null };
  let S; try { S = { ...NEU, ...JSON.parse(localStorage.getItem('schiebung.v1') || '{}') }; } catch (e) { S = { ...NEU }; }
  const merke = () => { try { localStorage.setItem('schiebung.v1', JSON.stringify(S)); } catch (e) { /* ohne Speicher eben nicht */ } };
  K.aus = !S.ton;

  const G = { P: null, phase: 'menue', uhr: 0, probe: null, kugeln: [], blitz: new Map(), knall: new Map(), leer: new Set(), plus: [], flap: 0, frisch: 0, krah: 0, jubel: 0, los: false, bot: false, treffer: null, warte: [], lauf: 0, zug: null, tempo: 1 };
  const ich = () => G.P.leute[G.P.dran], mensch = () => !ich().bot;
  const nach = (s, f) => { const l = G.lauf; G.warte.push({ t: s, f: () => { if (l === G.lauf) f(); } }); };

  /* ---------- Maße ---------- */
  let m = 1, ox = 0, oy = 0;
  function masse() {
    const r = raum.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); if (!r.width) return;
    const b = Math.round(r.width * d), h = Math.round(r.height * d); if (bild.width !== b || bild.height !== h) { bild.width = b; bild.height = h; } m = Math.min(r.width / 376, r.height / (M.HOCH + 8)); ox = (r.width - 360 * m) / 2; oy = Math.max(0, (r.height - M.HOCH * m) / 2 - 2); G.d = d;
  }
  addEventListener('resize', masse); new ResizeObserver(masse).observe(raum);

  /* ---------- Elster spricht ---------- */
  let blasenUhr = 0;
  function sag(text, s = 2.2) {
    G.krah = 0.5; blase.textContent = text; const x = G.P.brett.rinne, links = x > 190;
    blase.style.top = Math.max(2, oy + 2) + 'px'; blase.style.left = blase.style.right = '';
    if (links) blase.style.right = raum.clientWidth - (ox + (x - 72) * m) + 'px'; else blase.style.left = ox + (x + 72) * m + 'px';
    blase.style.maxWidth = Math.max(110, (links ? x - 76 : 284 - x) * m + ox) + 'px'; blase.classList.add('an'); blasenUhr = s;
  }

  /* ---------- Kopf ---------- */
  function zeigeKopf(laune = {}) {
    const P = G.P; kopf.className = P.leute.length > 3 ? 'eng' : '';
    kopf.innerHTML = `<button class="menue" id="kM" aria-label="Menü"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>` + P.leute.map((l, i) => {
      const dran = i === P.dran && P.phase !== 'fertig' && P.phase !== 'fall', arm = l.nuesse < 5;
      return `<div class="platz ${dran ? 'dran' : ''}" aria-label="${l.name}: ${nuesse(l.nuesse)}">${Fig.gast(l.sitz, l.pfand, laune[i] || (dran ? 'schlau' : arm ? 'pleite' : 'normal'))}<b>${l.nuesse}</b></div>`;
    }).join('');
    $('#kM').onclick = menueBlatt;
    const L = R.LAUNEN[P.laune]; tafel.textContent = `Kugel ${P.nr + 1} von ${P.von}` + (L.name ? ` · ${L.name}` : '') + ` · ${Br.BRETTER[P.brett.art].name}`;
    const s = l => { const f = Fig.F[l.sitz]; document.documentElement.style.setProperty('--dran', f[0]); document.documentElement.style.setProperty('--aufdran', M.dunkleSchrift(l.sitz) ? '#2b1145' : '#fff'); }; s(ich());
  }
  function fuss(text, reihe, tun = {}) { unten.innerHTML = `<p>${text}</p><div class="reihe">${reihe}</div>`; for (const id in tun) { const e = $('#' + id); if (e) e.onclick = () => { K.spiel('tipp'); tun[id](); }; } }

  /* ---------- Partie ---------- */
  function neuePartie() {
    const l = []; for (let i = 0; i < S.menschen + S.bots; i++) l.push({ name: Fig.NAMEN[i], sitz: i, bot: i < S.menschen ? 0 : S.staerke });
    aufbau(); G.P = R.partie(l, S.lang, (Date.now() ^ (Math.random() * 1e9)) >>> 0); naechste();
  }
  function aufbau() { G.lauf++; G.warte = []; G.zug = null; G.kugeln = []; G.probe = null; G.plus = []; G.treffer = null; G.los = false; G.leer.clear(); G.blitz.clear(); G.knall.clear(); G.jubel = 0; G.bot = false; blase.classList.remove('an'); blatt.hidden = true; const s = $('#start'); if (s) s.remove(); }
  function sichern() { S.partie = JSON.parse(JSON.stringify(G.P)); merke(); }
  function naechste() {
    aufbau(); R.naechste(G.P); G.P.vorher = null; G.phase = 'karte'; zeigeKopf(); unten.innerHTML = '<p></p>'; masse();
    const P = G.P, L = R.LAUNEN[P.laune]; karte.innerHTML = `<span>Kugel ${P.nr + 1} von ${P.von}</span><h2>${L.name || 'Das Spiel beginnt'}</h2><p>${L.tut}</p><p><small>${P.leute[P.dran].name} fängt an.${P.nr ? ` ${P.leute[P.zuletzt].name} ist am ärmsten dran und darf zuletzt schrauben.` : ''}</small></p><button class="knopf haupt" id="cL">Los geht’s</button>`;
    karte.hidden = false; $('#cL').onclick = () => { K.spiel('tafel'); karte.hidden = true; G.flap = 0.7; weiter(); };
  }
  /* Schaut auf P.phase und macht dort weiter. Damit geht auch das Fortsetzen nach dem Schließen. */
  function weiter() {
    const P = G.P; G.probe = null; G.bot = !mensch(); karte.hidden = true;
    if (P.phase === 'setzen' && !R.gesetzt(P)) { const v = R.notfall(P); if (v >= 0) { K.spiel('pfand'); sag(v === 3 ? `Drei Nüsse vom Haus. Armes ${ich().name === 'Schwein' ? 'Schwein' : 'Vieh'}.` : `Pleite? Dann nehm ich ${R.PFAND[v]}!`, 3); } }
    sichern(); G.phase = P.phase; zeigeKopf();
    if (P.phase === 'setzen' || P.phase === 'schrauben') { if (G.bot) return botZug(); K.spiel('dran'); P.phase === 'setzen' ? fussSetzen() : fussSchrauben(); } else if (P.phase === 'elster') elsterZug(); else if (P.phase === 'fall') bereitZumFall(); else return naechste();
    masse();
  }

  function fussSetzen() {
    const P = G.P, g = R.gesetzt(P), l = ich(), li = R.limit(P);
    const text = g ? `${l.name}: ${g} von höchstens ${li} gesetzt. Der Streifen zeigt, was du bei einem Treffer bekommst.` : `${l.name}: Tipp unten auf die Fächer. Jeder Tipp setzt eine Nuss, höchstens ${li}.`;
    fuss(text, `<button class="knopf" id="kZ" ${g ? '' : 'disabled'}>Zurück<small>noch ${nuesse(l.nuesse)}</small></button>${R.darfPfand(P) ? `<button class="knopf" id="kP">Versetzen<small>${R.PFAND[l.pfand].slice(4)}: +${R.Z.pfand} Nüsse</small></button>` : ''}<button class="knopf haupt" id="kS" ${g ? '' : 'disabled'}>Gesetzt</button>`,
      { kZ() { R.zurueck(P); zeigeKopf(); fussSetzen(); }, kP() { const v = R.versetze(P); K.spiel('pfand'); sag(`Ich nehm ${R.PFAND[v]}. Am Ende kostet das ${R.Z.ausloesen}!`, 3); zeigeKopf(); fussSetzen(); }, kS() { R.gibSetzen(P); weiter(); } });
  }
  function setzeAuf(f) { if (R.setze(G.P, f)) { K.spiel('nuss', G.P.jetzt[f]); zeigeKopf(); fussSetzen(); } else if (R.gesetzt(G.P) >= R.limit(G.P)) sag('Tischlimit!', 1); else sag('Du hast nichts mehr!', 1.2); }

  function fussSchrauben() {
    const P = G.P, l = ich(), p = G.probe, T = p && Br.TEILE[p.t], gut = p && Br.passt(P.brett, p);
    const text = !p ? `${l.name}: Zieh ein Teil aufs Brett und kipp die Quoten zu dir.` + (P.schraub > 1 ? ' Du darfst zweimal.' : '') : !gut ? (p.t === 'rinne' ? 'Schieb den Einwurf nach links oder rechts.' : 'Hier ist kein Platz, zieh es ein Stück weiter.') : `${T.name}: ${T.tut}`;
    /* Die Karten bleiben stehen, solange der Zug dauert: Verschwindet ein Knopf unter dem Finger, reißt am Handy das Ziehen ab. */
    let stapel = unten.querySelector('.stapel');
    if (!stapel || G.karten !== l.hand.join()) {
      G.karten = l.hand.join(); fuss('', l.hand.map((t, i) => `<button class="werk" data-i="${i}"><canvas></canvas>${Br.TEILE[t].name}</button>`).join('') + '<div class="stapel"></div>');
      unten.querySelectorAll('.werk').forEach((e) => { const t = l.hand[e.dataset.i]; e.dataset.t = t; M.bildchen(e.firstChild, t, l.sitz); e.onpointerdown = (ev) => greifKarte(ev, t); });
      stapel = unten.querySelector('.stapel');
    }
    unten.querySelector('p').textContent = text; unten.querySelectorAll('.werk').forEach((e) => e.classList.toggle('an', !!p && p.t === e.dataset.t));
    stapel.innerHTML = p ? (T.dreh ? '<button class="knopf" id="kD">Drehen</button>' : '') + `<button class="knopf haupt" id="kF" ${gut ? '' : 'disabled'}>Fertig</button>` : '<button class="knopf" id="kA">Auslassen<small>neue Teile</small></button>';
    /* Direkt beim Loslassen, denn Chrome verschluckt den ersten Klick kurz nach einem schnellen Wisch. */
    const an = (id, f) => { const e = $(id); if (e) e.onclick = e.onpointerup = () => { if (e.disabled || e.fertig) return; e.fertig = true; K.spiel('tipp'); f(); }; }; an('#kD', drehen); an('#kA', () => schrauben(null)); an('#kF', () => schrauben(G.probe));
  }
  function drehen() { G.probe.w = -G.probe.w; fussSchrauben(); }
  function schrauben(p) {
    const P = G.P; G.probe = null;
    if (p) { K.spiel(p.t === 'zange' ? 'zange' : 'ratsche'); const alt = P.quote.slice(); R.schraube(P, p); kippt(alt); } else R.schraube(P, null);
    G.phase = 'pause'; zeigeKopf(); unten.innerHTML = '<p></p>'; nach(p ? 0.95 : 0.2, weiter);
  }
  function kippt(alt) { const P = G.P; G.flap = 0.55; G.frisch = 4; K.spiel('tafel'); const d = P.quote.map((q, i) => alt[i] / q); if (P.laune !== 'dunkel' && Math.max(...d) >= 2.4 && Math.random() < 0.7) nach(0.5, () => sag(wahl(['Schiebung!', 'Das hab ich gesehen!', 'Na so ein Zufall!', 'Frechheit!', 'Alles ganz legal.']), 1.6)); }

  /* ---------- Computer und Elster ---------- */
  function botZug() {
    const P = G.P, l = ich(); G.phase = 'denkt'; fuss(`${l.name} ${wahl(['zählt seine Nüsse …', 'rechnet mit den Zehen …', 'schaut ganz unschuldig …', 'peilt über den Daumen …'].map((x) => x.replace('seine', 'die')))}`, '');
    const nur = P.phase === 'schrauben', gen = R.plan(P, nur), t0 = G.uhr;
    G.zug = { gen, fertig(z) {
      nach(Math.max(0, 0.7 - (G.uhr - t0)), () => {
        const n = nur ? 0 : z.n; for (let i = 0; i < n; i++) nach(i * 0.11, () => { if (R.setze(P, z.f)) { K.spiel('nuss', i); zeigeKopf(); } });
        nach(n * 0.11 + 0.45, () => {
          if (!nur) { if (!R.gesetzt(P)) R.setze(P, z.f); R.gibSetzen(P); }
          if (z.teil) flieg(z.teil, () => schrauben(z.teil)); else schrauben(null);
        });
      });
    } };
  }
  function flieg(p, f) { const v = { ...p, x: 180, y: 92 }; G.probe = p.t === 'foehn' || p.t === 'rinne' ? { ...p } : v; G.flug = { von: [180, 92], p, t: 0, f }; }
  function elsterZug() { G.bot = true; const p = R.elsterTeil(G.P); document.documentElement.style.setProperty('--dran', '#2b1145'); document.documentElement.style.setProperty('--aufdran', '#fff'); fuss('Die Elster schraubt auch noch was dran.', ''); sag('Jetzt bin ich dran!', 2); K.spiel('elster'); nach(1, () => { if (!p) { R.elster(G.P, null); return weiter(); } flieg(p, () => { const alt = G.P.quote.slice(); K.spiel('ratsche'); R.elster(G.P, p); G.probe = null; kippt(alt); nach(1, weiter); }); }); }

  /* ---------- Fall ---------- */
  function bereitZumFall() { G.phase = 'bereit'; sag('Nichts geht mehr!', 60); fuss(G.P.laune === 'letzte' ? 'Letzte Kugel, alles zählt doppelt.' : 'Alles gesetzt, alles verschraubt.', `<button class="knopf haupt" id="kL">Kugel los!</button>`, { kL: los }); }
  function los() {
    const P = G.P, mo = Br.bau(P.brett, R.optionen(P)); G.modell = mo; G.phase = 'fall'; G.los = true; G.rest = 0; blasenUhr = 0.3;
    for (let i = 0; i < R.kugelzahl(P); i++) { const k = Br.kugel(mo, Math.random); k.t = G.uhr; k.spur = []; k.warte = i * 0.9; k.farbe = P.laune === 'gummi' ? '#ff9ed2' : i ? '#ffd23f' : '#e9edf5'; k.ruh = 0; G.kugeln.push(k); }
    fuss(P.leute.length > 3 ? 'Daumen drücken!' : 'Bitte, bitte, bitte …', ''); K.spiel('fach');
  }
  function melde(art, x, y, z) {
    K.spiel(art, y);
    if (art === 'nagel') G.blitz.set(x * 1000 + y, 1); else if (art === 'pilz') G.knall.set(z, 1); else if (art === 'ruettel') { G.wackel = 0.45; sag(wahl(['Steckt fest! Rütteln!', 'Na los, du faules Ding!']), 1.2); }
    else if (art === 'akku') { const i = G.P.brett.teile.findIndex((q) => q.x === x && q.y === y); if (i >= 0) G.leer.add(i); }
  }
  let topf = 0;
  function falle(dt) {
    /* Zeitlupe, wenn die Kugel knapp über den Fächern noch zwischen zweien schwankt */
    const k0 = G.kugeln[G.kugeln.length - 1], rand = k0.fach < 0 && k0.y > 312 ? Math.abs(((k0.x - Br.LINKS) / Br.FB) % 1 - 0.5) : 0, ziel = rand > 0.22 ? 0.38 : 0.92;
    G.tempo += (ziel - G.tempo) * Math.min(1, dt * 12); topf += dt * G.tempo;
    while (topf >= Br.DT) { topf -= Br.DT; for (const k of G.kugeln) { if (k.warte > 0) { k.warte -= Br.DT; k.t += Br.DT; continue; } Br.schritt(G.modell, k, Math.random, melde); if (k.fach >= 0) k.ruh += Br.DT; } }
    for (const k of G.kugeln) if (k.warte <= 0) { k.spur.push([k.x, k.y]); if (k.spur.length > 12) k.spur.shift(); }
    if (G.kugeln.every((k) => k.ruh > 0.55)) { G.phase = 'pause'; ergebnis(); }
  }
  function ergebnis() {
    const P = G.P, faecher = G.kugeln.map((k) => k.fach), plus = R.abrechnen(P, faecher), laune = {}, beste = Math.max(...plus);
    G.treffer = faecher; G.jubel = beste ? 1 : 0; let h = 0;
    plus.forEach((n, i) => { laune[i] = n ? 'froh' : 'pleite'; if (!n) return; const r = h++; nach(r * 0.2, () => G.plus.push({ x: Math.max(50, Math.min(310, Br.LINKS + (faecher[0] + 0.5) * Br.FB)), y: 330 - r * 37, t: 0, dunkel: M.dunkleSchrift(P.leute[i].sitz), text: '+' + n, farbe: Fig.F[P.leute[i].sitz][0] })); });
    sichern(); zeigeKopf(laune); G.phase = 'ergebnis'; G.uhrFertig = G.uhr; document.documentElement.style.setProperty('--dran', '#2b1145'); document.documentElement.style.setProperty('--aufdran', '#fff');
    if (beste) K.spiel('gewinn', beste); else K.spiel('nix');
    sag(beste >= 24 ? wahl(['Mir wird schlecht.', 'Das zahl ich in Raten!', 'Schiebung!']) : beste ? wahl(['Glück gehabt.', 'Bitte sehr, die Herrschaften.', 'Na gut. Hier.']) : wahl(['Alles meins!', 'Das Haus dankt!', 'Danke, sehr großzügig!']), 3);
    const g = plus.map((n, i) => [n, P.leute[i].name]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]);
    fuss(g.length ? g.map((x) => `${x[1]}\u00a0+${x[0]}`).join(', ') : 'Niemand hat was gewonnen.', `<button class="knopf haupt hell" id="kN">${R.vorbei(P) ? 'Kassensturz' : 'Nächste Kugel'}</button>`, { kN: () => (R.vorbei(P) ? ende() : naechste()) });
  }
  function ende() {
    const P = G.P, l = R.rangliste(P), s = l[0], gleich = l.filter((x) => x.wert === s.wert); S.partie = null; merke(); G.phase = 'ende'; K.spiel('ende');
    if (!G.gebucht) gleich.forEach((x) => { if (!x.l.bot) Bande.win(x.l.sitz); }); G.gebucht = true;
    const grund = (x) => x.l.pfand === 3 ? 'geht im Fass heim' : x.l.pfand ? `löst ${R.PFAND.slice(0, x.l.pfand).join(' und ')} aus, −${x.l.pfand * R.Z.ausloesen}` : x.l.best ? `bester Treffer: +${x.l.best}` : 'hat nie getroffen';
    zeige(`<h2>${gleich.length > 1 ? 'Unentschieden!' : `${s.l.name} knackt die Bank!`}</h2><div class="rang">${l.map((x) => `<div>${Fig.gast(x.l.sitz, x.l.pfand, x.wert === s.wert ? 'froh' : 'pleite')}<span>${x.l.name}<small>${grund(x)}</small></span><b>${zahl(x.wert)}</b></div>`).join('')}</div><button class="knopf haupt" id="b1">Noch ein Abend</button><button class="knopf" id="b2">Andere Runde</button><button class="knopf" id="b3">Zur Spieleauswahl</button>`, { b1() { G.gebucht = false; neuePartie(); }, b2() { G.gebucht = false; start(); }, b3: Bande.home });
  }

  /* ---------- Finger ---------- */
  const punkt = (e) => { const r = bild.getBoundingClientRect(); return [(e.clientX - r.left - ox) / m, (e.clientY - r.top - oy) / m]; };
  let griff = null;
  function setzProbe(x, y) { const p = G.probe, vor = Br.passt(G.P.brett, p); p.x = x; p.y = y; Br.klemme(G.P.brett, p); return vor !== Br.passt(G.P.brett, p); }
  function greifKarte(e, t) {
    e.preventDefault(); if (G.phase !== 'schrauben' || G.bot) return; K.spiel('tipp');
    if (!G.probe || G.probe.t !== t) {
      const b = G.P.brett, p = Br.klemme(b, { t, x: t === 'rinne' ? b.rinne + (b.rinne > 180 ? -40 : 40) : t === 'foehn' ? 20 : 180, y: 205, w: Br.stelle(t), wer: G.P.dran });
      for (let i = 0; i < 40 && !Br.passt(b, p); i++) { p.x = 60 + (i * 97) % 240; p.y = 130 + (i * 53) % 170; Br.klemme(b, p); } G.probe = p; fussSchrauben();
    }
    griff = { karte: true, id: e.pointerId, sx: e.clientX, sy: e.clientY, weit: false };
  }
  bild.addEventListener('pointerdown', (e) => {
    if (G.bot || griff) return; const [x, y] = punkt(e);
    if (G.phase === 'setzen') { if (y > 325 && y < M.HOCH + 14 && x > Br.LINKS - 8 && x < Br.RECHTS + 8) setzeAuf(Math.max(0, Math.min(6, Math.floor((x - Br.LINKS) / Br.FB)))); return; }
    if (G.phase === 'schrauben' && G.probe) griff = { id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: G.probe.x - x, dy: G.probe.y - y, weit: false, nah: Math.hypot(G.probe.x - x, G.probe.y - y) < 42 };
  });
  addEventListener('pointermove', (e) => {
    if (!griff || e.pointerId !== griff.id || !G.probe) return;
    if (!griff.weit && Math.hypot(e.clientX - griff.sx, e.clientY - griff.sy) < 7) return; griff.weit = true;
    const [x, y] = punkt(e); if (griff.karte ? setzProbe(x, y - 46) : setzProbe(x + griff.dx, y + griff.dy)) griff.neu = true;
  });
  const lass = (e) => { if (!griff || e.pointerId !== griff.id) return; const g = griff; griff = null; if (!G.probe || G.phase !== 'schrauben') return; if (!g.weit && !g.karte && g.nah && Br.TEILE[G.probe.t].dreh) { K.spiel('tipp'); drehen(); } else if (g.weit) fussSchrauben(); };
  addEventListener('pointerup', lass); addEventListener('pointercancel', lass);
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  /* ---------- Blätter und Start ---------- */
  function zeige(html, tun) { blatt.innerHTML = `<div class="seite">${html}</div>`; blatt.hidden = false; for (const id in tun) $('#' + id).onclick = () => { K.spiel('tipp'); tun[id](); }; }
  const zu = () => { blatt.hidden = true; };
  function regeln(zurueck) {
    zeige(`<h2>So geht Schiebung</h2><ul><li><b>Setzen:</b> Unten sind sieben Fächer mit Quoten. ×5 heißt: Fällt die Kugel dort hinein, bekommst du fünf Nüsse für jede gesetzte.</li><li><b>Deine Quote bleibt.</b> Was beim Setzen dasteht, gilt für dich bis zum Schluss, egal was danach passiert.</li><li><b>Schrauben:</b> Dann baust du ein Teil ans Brett. So fällt die Kugel öfter zu dir und seltener zu den anderen. Die Quoten rechnen sich danach neu aus.</li><li><b>Dann kommt der Nächste</b> und macht dasselbe gegen dich. Wer am ärmsten ist, darf zuletzt schrauben. Das ist der beste Platz.</li><li><b>Pleite?</b> Die Elster nimmt Hut, Fliege und Jacke für je ${R.Z.pfand} Nüsse. Am Ende kostet jedes Stück ${R.Z.ausloesen}.</li><li>Nach der letzten Kugel gewinnt, wer die meisten Nüsse hat. Echtes Geld gibt es hier nirgends.</li></ul><button class="knopf haupt" id="b1">Alles klar</button>`, { b1: zurueck });
  }
  function menueBlatt() { K.spiel('tipp'); zeige(`<h2>Pause</h2><button class="knopf haupt" id="b1">Weiterspielen</button><button class="knopf" id="b2">Regeln</button><button class="knopf" id="b3">Ton: ${S.ton ? 'an' : 'aus'}</button><button class="knopf" id="b4">Neuer Abend</button><button class="knopf" id="b5">Zur Spieleauswahl</button>`, { b1: zu, b2: () => regeln(menueBlatt), b3() { ton(); menueBlatt(); }, b4: start, b5: Bande.home }); }
  const ton = () => { S.ton = !S.ton; K.aus = !S.ton; merke(); };
  const leute = (n) => { S.menschen = n; S.lang = n < 4; S.bots = n === 1 ? 2 : 0; };
  function start() {
    aufbau(); G.phase = 'menue'; G.P = null; kopf.innerHTML = tafel.innerHTML = unten.innerHTML = ''; karte.hidden = true;
    if (Bande.players && Bande.players !== S.menschen) leute(Bande.players);
    const h = S.menschen; if (h === 1) S.bots = Math.max(1, Math.min(3, S.bots || 2)); else S.bots = Math.min(S.bots, 6 - h, 3);
    const d = document.createElement('div'); d.id = 'start'; const n = h + S.bots, knopf = (id, w, an, t) => `<button data-${id}="${w}" class="${an ? 'an' : ''}">${t}</button>`;
    const min = (lang) => Math.max(3, Math.round(R.kugeln(n, lang) * (h * R.LAEUFE(n) * 14 + S.bots * R.LAEUFE(n) * 4 + 14) / 60));
    d.innerHTML = `<div><div class="bande">${[0, 1, 2, 3, 4, 5].map((i) => Fig.gast(i, i === 4 ? 3 : i === 1 ? 1 : 0, ['schlau', 'normal', 'froh', 'schlau', 'pleite', 'normal'][i])).join('')}</div><h1>Schiebung!</h1><p class="unter">Eine Kugel, sieben Fächer, und jeder schraubt heimlich vor allen Leuten am Brett.</p>
      ${S.partie ? '<button class="knopf haupt" id="sW">Weiterspielen</button>' : ''}
      ${Bande.players ? '' : `<div class="wahl"><span>Wie viele Leute?</span><div>${[1, 2, 3, 4, 5, 6].map((x) => knopf('h', x, x === h, x)).join('')}</div></div>`}
      ${h < 6 ? `<div class="wahl"><span>Computer dazu</span><div>${[0, 1, 2, 3].filter((x) => (x || h > 1) && x + h <= 6).map((x) => knopf('b', x, x === S.bots, x || 'keine')).join('')}</div></div>` : ''}
      ${S.bots ? `<div class="wahl"><span>Wie gerissen?</span><div>${['', 'Neuling', 'Stammgast', 'Gauner'].map((t, x) => (x ? knopf('s', x, x === S.staerke, t) : '')).join('')}</div></div>` : ''}
      <div class="wahl"><span>Wie lang?</span><div>${[false, true].map((x) => knopf('l', x ? 1 : 0, x === S.lang, `${R.kugeln(n, x)} Kugeln<small>etwa ${min(x)} Minuten</small>`)).join('')}</div></div>
      <button class="knopf ${S.partie ? '' : 'haupt'}" id="sN">${S.partie ? 'Neuer Abend' : 'An den Tisch'}</button><div class="leise"><button id="sR">Regeln</button><button id="sT">Ton ${S.ton ? 'an' : 'aus'}</button><button id="sH">Spiele</button></div></div>`;
    document.body.append(d);
    d.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; K.spiel('tipp'); const x = b.dataset;
      if (x.h) leute(+x.h); else if (x.b) S.bots = +x.b; else if (x.s) S.staerke = +x.s; else if (x.l) S.lang = x.l === '1';
      else if (b.id === 'sW') { const P = S.partie; aufbau(); G.P = P; masse(); zeigeKopf(); return P.phase === 'fertig' ? (R.vorbei(P) ? ende() : naechste()) : weiter(); }
      else if (b.id === 'sN') { S.partie = null; if (!S.gesehen) { S.gesehen = true; merke(); return regeln(() => { zu(); neuePartie(); }); } return neuePartie(); }
      else if (b.id === 'sR') return regeln(zu); else if (b.id === 'sH') return Bande.home(); else if (b.id === 'sT') ton();
      merke(); start();
    };
  }

  /* ---------- Uhr ---------- */
  let zuletzt = 0, halt = false;
  Bande.onPause((an) => { halt = an; });
  function bildlauf(t) {
    requestAnimationFrame(bildlauf); const roh = Math.min(0.05, (t - zuletzt) / 1000 || 0); zuletzt = t;
    if (halt || !G.P) return; const pause = !blatt.hidden && G.phase !== 'ende'; let mal = window.Schiebung.mal; while (mal-- > 0 && !pause && G.P) takt(roh);
    if (!G.P) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, bild.width, bild.height); const w = G.wackel > 0 ? Math.sin(G.uhr * 70) * 6 * G.wackel : 0; c.setTransform(G.d * m, 0, 0, G.d * m, G.d * (ox + w), G.d * oy); M.brett(c, G);
  }
  function takt(dt) {
    G.uhr += dt; G.flap -= dt; G.frisch -= dt; G.krah -= dt; G.wackel = Math.max(0, (G.wackel || 0) - dt);
    if (blasenUhr > 0 && (blasenUhr -= dt) <= 0) blase.classList.remove('an');
    for (const x of [G.blitz, G.knall]) for (const [k, v] of x) { const n = v - dt * 5; if (n <= 0) x.delete(k); else x.set(k, n); }
    G.plus = G.plus.filter((p) => (p.t += dt) < 1.8);
    if (G.zug) { const t0 = performance.now(); while (performance.now() - t0 < 9) { const s = G.zug.gen.next(); if (s.done) { const z = G.zug; G.zug = null; z.fertig(s.value); break; } } }
    if (G.flug) { const f = G.flug; f.t += dt / 0.6; const u = Math.min(1, f.t), e = 1 - (1 - u) ** 3; if (G.probe && f.p.t !== 'foehn') { G.probe.x = f.von[0] + (f.p.x - f.von[0]) * e; if (f.p.t !== 'rinne') G.probe.y = f.von[1] + (f.p.y - f.von[1]) * e; } if (f.t > 1.35) { G.flug = null; f.f(); } }
    const w = G.warte; if (w.length) { G.warte = []; const jetzt = []; for (const x of w) { x.t -= dt; (x.t <= 0 ? jetzt : G.warte).push(x); } for (const x of jetzt) x.f(); }
    if (G.phase === 'fall') falle(dt);
  }
  window.Schiebung = { G, S, mal: 1, lage: () => ({ m, ox, oy }) };
  document.fonts.load('26px Limelight'); document.fonts.load('800 16px Hanken');
  masse(); start(); requestAnimationFrame(bildlauf);
})();
