/* Ablauf und Bedienung */
const Stange = (() => {
  const R = Regeln, A = Auftraege, S = Statik, $ = (s) => document.querySelector(s), kopf = $('#kopf'), unten = $('#unten'), blatt = $('#blatt'), ruf = $('#ruf'), plane = $('#plane'), cv = $('#bild'), B = Buehne;
  const F = Bande.colors, NAME = Bande.names, DUNKEL = [0, 0, 1, 0, 1, 1], T = '#1f2a44', LAGER = 'stangenware.v1';
  const TEIL = { S: 'Stiel', P: 'Pfosten', B: 'Belag', G: 'Geländer', D: 'Strebe', A: 'Anker' }, art = (p) => (p.t === 'S' && p.kurz ? 'P' : p.t);
  let SP = { sterne: {}, aus: false, staerke: 1, leute: Bande.players || 1, partie: null }, G = null;
  try { SP = Object.assign(SP, JSON.parse(localStorage.getItem(LAGER) || '{}')); } catch (e) { /* neu anfangen */ }
  if (Bande.players) SP.leute = Bande.players; Ton.aus = SP.aus;
  const merke = () => { try { localStorage.setItem(LAGER, JSON.stringify(SP)); } catch (e) { /* dann eben nicht */ } };

  /* Zeichen je Platz, damit Farbe nicht allein steht */
  const Z = ['M12 21C3 14 2 9 5 6c3-2 6 0 7 2 1-2 4-4 7-2 3 3 2 8-7 15z', 'M12 2l3 7 7 .5-5.5 4.6L18.5 22 12 18l-6.5 4 2-7.9L2 9.500 9 9z', 'M3 19l-1-12 5.500 4L12 4l4.500 7L22 7l-1 12z', 'M4 20C3 9 9 3 21 3c0 12-6 18-14 15l-2 3z', 'M12 2c5 7 7 9 7 13a7 7 0 01-14 0c0-4 2-6 7-13z', 'M17 2a10 10 0 100 20 12 12 0 010-20z'];
  const zeichen = (i) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${Z[i]}"/></svg>`;
  const farbe = (i) => `--f:${F[i]};--t:${DUNKEL[i] ? '#2b1145' : '#fff'}`, stern = (an) => `<svg viewBox="0 0 24 24" class="${an ? 'an' : ''}" aria-hidden="true"><path d="${Z[1]}"/></svg>`, sterne = (n) => `<div class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => stern(k <= n)).join('')}</div>`;
  const BILD = {
    jause: '<path d="M3 11c0-5 4-7 9-7s9 2 9 7zM3 17h18c0 3-2 4-4 4H7c-2 0-4-1-4-4z"/><path d="M2 14c2-2 3 1 5 0s3-1 5 0 3 1 5 0 3-1 5 0" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    pfiff: '<path d="M2 8h12l7-3v5l-5 1a7 7 0 11-13 2z"/>', akkord: '<path d="M4 3l9 9-9 9zM12 3l9 9-9 9z"/>', halt: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>' };
  const bild = (n) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">${BILD[n]}</svg>`;
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`, wer = (i) => (G.P.bots[i] ? `Computer ${NAME[i]}` : NAME[i]);
  let rufZeit = 0; const rufe = (t, klein, ms = 1900) => { ruf.innerHTML = t + (klein ? `<small>${klein}</small>` : ''); ruf.classList.add('da'); clearTimeout(rufZeit); rufZeit = setTimeout(() => ruf.classList.remove('da'), ms); };
  const zu = () => { blatt.hidden = true; blatt.innerHTML = ''; }, auf = (h) => { blatt.innerHTML = `<div class="bogen">${h}</div>`; blatt.hidden = false; };
  const tipp = (s, f) => { const e = $(s); if (e) e.onclick = f; };
  const nummeriere = (l) => l.map((p, i) => ({ id: i, ...p }));

  /* ---------- Startbild ---------- */
  function menue() {
    B.ausWarten(); zu(); G = { art: 'menue' }; ruf.classList.remove('da'); kopf.innerHTML = ''; plane.hidden = false; unten.className = 'hell';
    const n = SP.leute, summe = Object.values(SP.sterne).reduce((a, b) => a + b, 0), P = SP.partie;
    unten.innerHTML = `<div class="wahl" role="group" aria-label="Wie viele spielen?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-n="${k}" class="${k === n ? 'an' : ''}" aria-pressed="${k === n}" aria-label="${plural(k, 'Person', 'Leute')}">${k}<i>${F.slice(0, k).map((f) => `<em style="background:${f}"></em>`).join('')}</i></button>`).join('')}</div>
      ${n === 1 ? `<div class="wahl text" role="group" aria-label="Wie gut sind die zwei Computer?">${['Lehrlinge', 'Gesellen', 'Meister'].map((t, k) => `<button data-s="${k}" class="${k === SP.staerke ? 'an' : ''}" aria-pressed="${k === SP.staerke}">${t}</button>`).join('')}</div>` : ''}
      <button class="gross orange" id="kAb">Abbauen${n === 1 ? ' gegen Computer' : ' gegeneinander'}</button>
      <div class="zeile" style="margin-top:8px">${P ? '<button class="neben" id="kWeiter">Weiterspielen<small>angefangene Partie</small></button>' : ''}<button class="neben" id="kBau">Aufbauen${n > 1 ? ' gemeinsam' : ''}<small>${summe} von ${A.LISTE.length * 3} Sternen</small></button></div>
      <div class="zeile"><button class="still" id="kHilfe">So geht’s</button><button class="still" id="kTon">Ton ${Ton.aus ? 'ist aus' : 'ist an'}</button><button class="still" id="kHeim">Spielauswahl</button></div>`;
    const g = R.gestell(R.BAUSTELLEN[0]); B.start({ art: 'zinshaus', hoch: R.BAUSTELLEN[0].hoch, boden: [0, 1, 2, 3, 4], teile: g.teile, lasten: g.lasten, laster: -20 }); B.ruhe(S.rechne(g.teile, g.lasten));
    unten.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { SP.leute = +b.dataset.n; merke(); menue(); }; });
    unten.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { SP.staerke = +b.dataset.s; merke(); menue(); }; });
    tipp('#kAb', () => { const k = SP.leute, pl = k === 1 ? 3 : k; SP.partie = R.partie({ plaetze: pl, bots: Array.from({ length: pl }, (_, i) => i >= k), staerke: SP.staerke }); baustelle(true); });
    tipp('#kWeiter', () => baustelle(false)); tipp('#kBau', liste); tipp('#kHilfe', () => hilfe()); tipp('#kHeim', () => Bande.home());
    tipp('#kTon', () => { SP.aus = Ton.aus = !Ton.aus; merke(); Ton.spiel('dran'); menue(); });
  }
  function hilfe() {
    const zeile = (t, p, x) => `<canvas data-t="${t}" data-p="${p}"></canvas><p>${x}</p>`;
    auf(`<h2>So geht’s</h2><p>Das Gerüst wird abgebaut. Oben arbeiten sie noch.</p><div class="regel">
      ${zeile('S', 3, '<b>Stiel, 3 Punkte.</b> Trägt alles, was darüber steht. Kurze Pfosten ganz oben bringen 1.')}
      ${zeile('B', 2, '<b>Belag, 2 Punkte.</b> Hält die Stiele zusammen. Wo wer draufsteht, bleibt er liegen.')}
      ${zeile('D', 2, '<b>Strebe, 2 Punkte.</b> Gegen das seitliche Umkippen.')}
      ${zeile('A', 2, '<b>Anker, 2 Punkte.</b> Hält das Gerüst an der Wand.')}
      ${zeile('G', 1, '<b>Geländer, 1 Punkt.</b> Hilft den Stielen auch ein wenig.')}</div>
      <p>Antippen klopft: Lose Teile klappern, belastete klemmen. Dann herausziehen. Danach passiert, was der Pfeil ansagt: Jemand geht weiter, der Kran liefert, oder es weht.</p>
      <p>Fällt danach ein Teil, kostet das dich 1 Punkt. Bei ${R.GROSS} Teilen oder einem Absturz ist die Baustelle vorbei und du zahlst ${R.EINSTURZ}, dazu ${R.ABSTURZ} für jeden, der mitfällt. Keine Sorge, Baustellenleute sind zäh.</p>
      <p>Jause, Pfiff und Akkord hat jeder einmal pro Partie: aussetzen, selbst jemanden weiterschicken, zwei Teile ziehen.</p>
      <p><b>Aufbauen</b> geht umgekehrt: mit möglichst wenig Material ein Gerüst stellen, das alle Leute und den Wind aushält. Die Biegung ist übertrieben gezeichnet, gerechnet wird sie wirklich.</p><button class="gross" id="kZu">Alles klar</button>`);
    blatt.querySelectorAll('canvas').forEach((c) => probe(c, c.dataset.t, 66, 50)); tipp('#kZu', zu);
  }
  function probe(cn, t, w, h) {
    cn.width = w * 2; cn.height = h * 2; const c = cn.getContext('2d'); c.scale(2, 2); const x = w / 2, y = h / 2, l = w / 2 - 6;
    if (t === 'S' || t === 'P') Malen.teil(c, 'S', t === 'P' ? [[x, h - 2], [x, h * 0.45]] : [[x, h - 2], [x, 2]]); else if (t === 'D') Malen.teil(c, 'D', [[x - l * 0.8, h - 4], [x + l * 0.8, 4]]); else if (t === 'A') Malen.teil(c, 'A', [[x, y]]); else Malen.teil(c, t, [[x - l, y], [x + l, y]]);
  }

  /* ---------- Abbauen ---------- */
  function baustelle(neu) {
    const P = SP.partie, bs = R.bs(P); B.ausWarten(); zu(); plane.hidden = true; G = { art: 'abbau', P, phase: 'zieh' };
    B.start({ art: bs.id, hoch: bs.hoch, boden: bs.hoch.map((_, i) => i).concat(bs.hoch.length).filter((x) => !(bs.ohne || []).some((o) => o[0] === x)), teile: P.teile, lasten: P.lasten, beute: [], raeumt: true });
    B.ruhe(S.rechne(P.teile, P.lasten)); if (P.fertig) { ergebnis(); return; }
    zug(); rufe(bs.name, `Baustelle ${P.haus + 1} von ${P.haeuser}`, 2300); if (neu) Ton.spiel('dran');
  }
  function leiste() {
    if (G.art === 'abbau') { const P = G.P; kopf.innerHTML = `<button class="halt" id="kHalt" aria-label="Menü">${bild('halt')}</button>` + P.punkte.map((p, i) => `<div class="platz ${i === P.dran && G.phase !== 'ergebnis' ? 'dran' : ''} ${P.plaetze > 4 ? 'sechs' : ''}" style="${farbe(i)}" aria-label="${wer(i)}: ${p}">${zeichen(i)}<span>${String(p).replace('-', '−')}</span></div>`).join(''); }
    else { const k = A.kosten(G.teile), a = G.a, st = A.sterne(a, k), g = st > 1 ? A.grenze(a, st) : 0; kopf.innerHTML = `<button class="halt" id="kHalt" aria-label="Menü">${bild('halt')}</button><div class="tafel"><b>${a.name}</b><div><div class="preis">Kosten ${k}</div><small>${g ? `${st} Sterne bis ${g}` : '1 Stern'}</small></div></div>`; }
    tipp('#kHalt', pause);
  }
  function faerbe(i) { unten.style.setProperty('--sp', i === null ? 'var(--tinte)' : F[i]); unten.style.setProperty('--spt', i !== null && DUNKEL[i] ? '#2b1145' : '#fff'); unten.className = i !== null && DUNKEL[i] ? 'dunkel' : ''; }
  const kraft = (p) => Math.abs((B.B.kraft && B.B.kraft.get(p)) || 0);
  const gefuehl = (p) => { const k = kraft(p); return k < 0.25 ? 'klappert' : k < 1 ? 'sitzt' : k < 2.4 ? 'spannt' : 'klemmt'; };
  function ansageText(P) {
    const a = P.ansage; if (a.art === 'wind') return `Danach weht es nach ${a.r > 0 ? 'rechts' : 'links'}`; if (a.art === 'kommt') return `Danach liefert der Kran: ${R.LEUTE[a.wer].name}`;
    if (a.art === 'geht') { const q = P.lasten.find((l) => l.id === a.id); if (!q) return ''; const n = R.LEUTE[q.wer].name; return `Danach ${a.e > q.e ? `steigt ${n} hinauf` : a.e < q.e ? `steigt ${n} hinunter` : `geht ${n} nach ${a.x > q.x ? 'rechts' : 'links'}`}`; } return 'Danach bleibt alles, wie es ist';
  }
  function zug() {
    const P = G.P, i = P.dran, bot = P.bots[i]; G.phase = bot ? 'denkt' : 'zieh'; G.sel = null; G.pfiff = false; Object.assign(B.B, { sel: null, zug: [0, 0], ansage: P.ansage, wahl: null, farbe: F[i], beute: P.beute[i], schreck: false });
    merke(); tafel(); if (bot) denke();
  }
  function tafel() {
    const P = G.P, i = P.dran, T0 = P.tricks[i], frei = G.phase === 'zieh', p = G.sel; faerbe(i); leiste();
    const text = G.pfiff ? 'Wer soll wohin? Kreis antippen' : p ? `${TEIL[art(p)]}, ${plural(R.wert(p), 'Punkt', 'Punkte')}, ${gefuehl(p)}` : P.doppelt ? 'Zwei Teile ziehen' : ansageText(P);
    unten.innerHTML = `<div class="sagt"><b>${wer(i)}</b><span>${text}</span></div><div class="zeile">
      <button class="trick" id="kJause" ${frei && T0.jause && !P.doppelt && !G.zweit ? '' : 'disabled'} aria-label="Jause: aussetzen">${bild('jause')}Jause</button>
      <button class="trick ${G.pfiff ? 'an' : ''}" id="kPfiff" ${frei && T0.pfiff ? '' : 'disabled'} aria-label="Pfiff: jemanden weiterschicken">${bild('pfiff')}Pfiff</button>
      <button class="trick ${P.doppelt ? 'an' : ''}" id="kAkkord" ${frei && T0.akkord && !G.zweit ? '' : 'disabled'} aria-label="Akkord: zwei Teile ziehen">${bild('akkord')}Akkord</button></div>
      <button class="gross" id="kZieh" ${frei && p ? '' : 'disabled'}>${bot() ? 'überlegt …' : G.phase === 'laeuft' ? 'Hält es?' : p ? 'Herausziehen' : 'Teil antippen'}</button>`;
    function bot() { return P.bots[i] && G.phase === 'denkt'; }
    tipp('#kZieh', () => ziehe(G.sel));
    tipp('#kJause', () => { R.jause(P); Ton.spiel('jause'); rufe('Jause!', `${NAME[i]} setzt aus`, 1200); zug(); });
    tipp('#kAkkord', () => { R.akkord(P); Ton.spiel('dran'); rufe('Akkord!', 'Erst zwei Teile, dann die Ansage', 1500); tafel(); });
    tipp('#kPfiff', () => { G.pfiff = !G.pfiff; G.sel = B.B.sel = null; B.B.wahl = G.pfiff ? P.lasten.flatMap((q) => R.wege(P, q).map((o) => ({ id: q.id, ...o }))).filter((o, k, l) => l.findIndex((z) => z.x === o.x && z.e === o.e) === k) : null; if (G.pfiff && !B.B.wahl.length) { G.pfiff = false; B.B.wahl = null; rufe('Da kann keiner weg'); } tafel(); });
  }
  function waehle(p, still) { G.sel = p; B.B.sel = p; B.B.zug = [0, 0]; if (p) { const k = kraft(p); B.klopf(p, k < 0.25 ? 9 : k < 1 ? 5 : k < 2.4 ? 2.6 : 1.2); if (!still) Ton.spiel('klopf', { t: p.t, k }); } }
  async function ziehe(p) {
    if (!p || (G.phase !== 'zieh' && G.phase !== 'denkt')) return;
    const P = G.P, i = P.dran, vorher = P.lasten.slice(), e = R.zieh(P, p.id); G.phase = 'laeuft'; B.B.sel = null; G.sel = null;
    if (e.aus || e.leer) P.fertig = e.aus ? 'aus' : 'leer'; merke();
    P.dranZeigen = i; const zeig = P.dran; P.dran = i; tafel(); P.dran = zeig; Ton.spiel('zug'); B.nimm(p);
    for (const s of e.schritte) {
      if (e.aus && s === e.schritte[e.schritte.length - 1]) B.B.ansage = null;
      if (s.art === 'zug') { await B.warte(120); await zeige(s.r); setTimeout(() => Ton.spiel('lade'), 0); await B.warte(e.nochmal ? 500 : 750); continue; }
      const a = s.a; B.B.ansage = null;
      if (a.art === 'wind') { Ton.spiel('wind'); B.B.wind = a.r; await B.warte(900); await zeige(s.r); await B.warte(350); B.B.wind = null; await B.warte(250); }
      else if (!s.r) { rufe(a.art === 'kommt' ? 'Kein Platz, Kran fährt weg' : 'Da fehlt ja was!', a.art === 'kommt' ? '' : 'Umgedreht', 1100); await B.warte(500); }
      else if (a.art === 'kommt') { Ton.spiel('kran'); await B.komm({ id: a.id, wer: a.wer, x: a.x, e: a.e }); await zeige(s.r); await B.warte(650); }
      else { if (vorher.some((q) => q.id === a.id)) { Ton.spiel(a.pfiff ? 'pfiff' : 'schritt'); await B.geh(a.id, a.x, a.e); } await zeige(s.r); await B.warte(650); }
    }
    if (e.aus) { leiste(); rufe('Eingestürzt!', `${wer(i)} zahlt ${e.strafe}`, 2400); await B.warte(2300); ergebnis(); return; }
    if (e.leer) { rufe('Abgeräumt!', 'Mehr ist nicht zu holen', 2000); await B.warte(1600); ergebnis(); return; }
    if (e.faellt) rufe(`${plural(e.faellt, 'Teil', 'Teile')} verloren`, `${wer(i)} zahlt ${e.strafe}`, 1500);
    G.zweit = e.nochmal; if (!e.nochmal && !P.bots[P.dran]) Ton.spiel('dran'); zug();
  }
  async function zeige(r) { if (r.fall.length) await B.stuerze(r); B.ruhe(r.erg || { u: new Map(), ok: true, lam: 9 }, r.teile); if (r.erg && r.erg.lam < 1.5) Ton.spiel('knarz', Math.min(2.5, 1.7 / r.erg.lam)); }
  async function denke() {
    const P = G.P, g = R.denkt(P, Math.random), G0 = G; let r; await B.warte(350);
    do { const t = performance.now(); do r = g.next(); while (!r.done && performance.now() - t < 9); if (!r.done) await new Promise((f) => setTimeout(f, 0)); if (G !== G0) return; } while (!r.done);
    const d = r.value; if (d.jause) { R.jause(P); Ton.spiel('jause'); rufe('Jause!', `${wer((P.dran + P.plaetze - 1) % P.plaetze)} setzt aus`, 1200); await B.warte(500); zug(); return; }
    if (d.akkord) { R.akkord(P); rufe('Akkord!', `${wer(P.dran)} zieht zwei Teile`, 1200); }
    waehle(P.teile.find((p) => p.id === d.id)); tafel(); await B.warte(650); ziehe(G.sel);
  }
  function ergebnis() {
    const P = G.P, letzte = P.haus + 1 >= P.haeuser, b = P.bilanz[P.haus] || {}, ord = P.punkte.map((_, i) => i).sort((x, y) => P.punkte[y] - P.punkte[x]); G.phase = 'ergebnis'; ruf.classList.remove('da'); leiste(); B.B.ansage = null;
    const best = P.punkte[ord[0]], sieger = ord.filter((i) => P.punkte[i] === best), fall = b.wer === null ? 'Das Gerüst ist abgeräumt, ohne Einsturz.' : `${wer(b.wer)} hat es umgelegt: ${plural(b.faellt, 'Teil', 'Teile')} am Boden${b.ab ? `, ${b.ab} von oben dazu` : ''}. Kostet ${b.strafe}.`;
    const titel = letzte ? (sieger.length > 1 ? `${sieger.map((i) => NAME[i]).join(' und ')} gewinnen` : `${wer(sieger[0])} gewinnt`) : b.wer === null ? 'Alles verladen' : 'Baustelle vorbei';
    auf(`<h2>${titel}</h2><p>${fall}</p><ul class="rang">${ord.map((i) => { const d = P.punkte[i] - P.vorher[i]; return `<li style="${farbe(i)}">${zeichen(i)}<span>${wer(i)}</span><small>${d < 0 ? '−' : '+'}${Math.abs(d)} hier</small><strong>${String(P.punkte[i]).replace('-', '−')}</strong></li>`; }).join('')}</ul>
      <button class="gross orange" id="kLos">${letzte ? 'Noch eine Partie' : `Weiter zu: ${R.BAUSTELLEN[P.folge[P.haus + 1]].name}`}</button>${letzte ? '<div class="zeile"><button class="still" id="kMenue">Anders spielen</button><button class="still" id="kHeim">Spielauswahl</button></div>' : ''}`);
    if (letzte) { if (SP.partie) { sieger.filter((i) => !P.bots[i]).forEach((i) => Bande.win(i)); Ton.spiel('ende'); } SP.partie = null; merke(); tipp('#kLos', () => { SP.partie = R.partie({ plaetze: P.plaetze, bots: P.bots, staerke: P.staerke }); baustelle(true); }); tipp('#kMenue', menue); tipp('#kHeim', () => Bande.home()); }
    else tipp('#kLos', () => { P.fertig = null; R.naechste(P); baustelle(true); });
  }

  /* ---------- Aufbauen ---------- */
  function liste() {
    const offen = Object.keys(SP.sterne).length + 3;
    auf(`<h2>Aufbauen</h2><p>${SP.leute > 1 ? 'Alle zusammen, reihum je drei Teile.' : 'Billig bauen, aber es muss halten.'}</p><div class="liste">${A.LISTE.map((a, i) => `<button data-i="${i}" ${i < offen ? '' : 'disabled'}>${i + 1}. ${a.name}${sterne(SP.sterne[i] || 0)}</button>`).join('')}</div><button class="gross unten" id="kZu">Zurück</button>`);
    tipp('#kZu', menue); blatt.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => auftrag(+b.dataset.i); });
  }
  function auftrag(i, teile) {
    const a = A.LISTE[i]; B.ausWarten(); zu(); plane.hidden = true; G = { art: 'bau', i, a, teile: teile || [], nr: 1000, zeug: 'S', phase: 'bau', dran: 0, rest: 3, n: SP.leute, von: {} };
    B.start({ art: Malen.ARTEN[(i * 5 + 1) % 6], hoch: a.hoch, boden: a.boden || a.hoch.map((_, k) => k).concat(a.hoch.length), teile: G.teile, lasten: [], soll: a.leute.map((_, k) => A.last(a, k)), bander: G.n > 1 ? {} : null });
    rufe(a.name, a.wind ? 'Muss alle tragen und den Wind aushalten' : 'Muss alle tragen', 2400); G.alle = nummeriere(A.plaetze(a)); baue();
  }
  /** nach jeder Änderung: neu rechnen und zeigen */
  function baue() {
    const l = new Set(S.lose(G.teile)), fest = G.teile.filter((p) => !l.has(p)), r = S.rechne(fest, []);
    B.B.lose = new Set([...l].map((p) => p.id)); B.ruhe(r.ok ? r : { u: new Map(), ok: true, lam: 1.05, kraft: r.kraft }, G.teile); if (!r.ok) B.B.lam = 1.05; geister(); bautafel();
  }
  const passt = (p) => art(p) === G.zeug;
  function geister() { const da = new Set(G.teile.map(A.platz)); B.B.geister = G.phase === 'bau' ? G.alle.filter((p) => passt(p) && !da.has(A.platz(p)) && (p.t !== 'D' || p.d > 0) && !(p.t === 'S' && p.kurz && G.zeug === 'S')) : null; }
  function bautafel() {
    const i = G.n > 1 ? G.dran : null; faerbe(i); leiste(); const frei = G.phase === 'bau', f = A.fehlt(G.a, G.teile), t = f.length ? `Alle brauchen Belag und Geländer` : 'Bereit zur Abnahme';
    unten.innerHTML = `<div class="sagt"><b>${G.n > 1 ? NAME[i] : 'Material'}</b><span>${G.n > 1 ? `noch ${plural(G.rest, 'Teil', 'Teile')}. ` : ''}${G.phase === 'bau' ? t : 'Abnahme läuft'}</span></div><div class="palette">${['S', 'P', 'B', 'G', 'D', 'A'].map((k) => `<button data-z="${k}" class="${k === G.zeug ? 'an' : ''}" ${frei ? '' : 'disabled'} aria-pressed="${k === G.zeug}"><canvas></canvas>${TEIL[k]}<small>${R.WERT[k]}</small></button>`).join('')}</div>
      <div class="zeile">${G.n > 1 ? `<button class="neben" id="kWeiter" ${frei ? '' : 'disabled'} style="flex:.7">Weitergeben</button>` : `<button class="neben" id="kLeer" ${frei && G.teile.length ? '' : 'disabled'} style="flex:.7">Alles weg</button>`}<button class="gross orange" id="kAbnahme" ${frei && !f.length ? '' : 'disabled'} style="flex:1;margin:0">Abnahme</button></div>`;
    unten.querySelectorAll('[data-z]').forEach((b) => { probe(b.querySelector('canvas'), b.dataset.z, 38, 26); b.onclick = () => { G.zeug = b.dataset.z; geister(); bautafel(); }; });
    tipp('#kWeiter', () => { weiter(); bautafel(); }); tipp('#kLeer', () => { G.teile = []; baue(); }); tipp('#kAbnahme', abnahme);
  }
  function weiter() { G.dran = (G.dran + 1) % G.n; G.rest = 3; Ton.spiel('dran'); }
  function bauTipp(x, y) {
    /* Diagonale: / , dann \ , dann weg. Alles andere: hin, dann weg. */
    const p = B.nahe(x, y, G.alle.filter((q) => passt(q) && q.d !== -1), 30)[0]; if (!p) return; const da = G.teile.find((q) => A.platz(q) === A.platz(p)); let neu = null;
    if (!da) neu = p; else if (da.t === 'D' && da.d > 0) neu = G.alle.find((q) => A.platz(q) === A.platz(p) && q.d < 0); else if (!!da.kurz !== !!p.kurz) neu = p;
    G.teile = G.teile.filter((q) => q !== da); if (neu) { neu = { ...neu, id: G.nr++ }; G.teile.push(neu); if (B.B.bander) B.B.bander[neu.id] = F[G.dran]; } Ton.spiel(neu ? 'setz' : 'zug');
    if (G.n > 1 && !da && --G.rest <= 0) weiter(); baue();
  }
  async function abnahme() {
    const plan = G.teile.slice(), a = G.a, e = A.abnahme(a, plan), G0 = G; G.phase = 'pruef'; B.B.geister = null; bautafel(); B.B.lose = null;
    for (const s of e.schritte) {
      if (s.art === 'steigt') { Ton.spiel(R.LEUTE[a.leute[s.i][0]].steht ? 'kran' : 'schritt'); await B.komm(A.last(a, s.i), !R.LEUTE[a.leute[s.i][0]].steht); }
      if (s.art === 'wind') { Ton.spiel('wind'); B.B.wind = s.r * (0.6 + a.wind); await B.warte(800); }
      await zeige(s.r); await B.warte(s.r.fall.length ? 1700 : 800); if (s.art === 'wind') { B.B.wind = null; await B.warte(250); }
      if (s.r.fall.length) { auf(`<h2>${s.art === 'wind' ? 'Umgeblasen' : s.art === 'steigt' ? 'Das war zu viel' : 'Steht nicht'}</h2><p>${s.art === 'wind' ? 'Seitlich fehlt etwas, das festhält.' : s.art === 'steigt' ? `Unter ${dativ(a.leute[s.i][0])} hat es nachgegeben.` : 'Da hing etwas in der Luft oder war allein zu wackelig.'}</p><button class="gross orange" id="kLos">Umbauen</button><div class="zeile"><button class="still" id="kListe">Andere Aufträge</button></div>`); tipp('#kLos', () => { zu(); B.leer(); B.B.lasten = []; Object.assign(G0, { phase: 'bau', teile: plan }); B.B.schreck = false; baue(); }); tipp('#kListe', () => { menue(); liste(); }); return; }
    }
    const k = A.kosten(plan), st = A.sterne(a, k), alt = SP.sterne[G.i] || 0; SP.sterne[G.i] = Math.max(alt, st); merke(); Ton.spiel('ende'); if (G.n > 1 && st > alt) for (let i = 0; i < G.n; i++) Bande.win(i);
    const naechst = G.i + 1 < A.LISTE.length;
    auf(`<h2 style="text-align:center">Hält!</h2>${sterne(st)}<p style="text-align:center">Kosten ${k}. ${k < a.gut ? 'Billiger, als wir es selbst geschafft haben.' : st === 3 ? 'Sparsamer geht es kaum.' : `Für ${st + 1} Sterne höchstens ${A.grenze(a, st + 1)}.`}</p>${naechst ? `<button class="gross orange" id="kLos">Nächster: ${A.LISTE[G.i + 1].name}</button>` : ''}<div class="zeile"><button class="neben" id="kNoch">Noch sparsamer</button><button class="neben" id="kListe">Alle Aufträge</button></div>`);
    tipp('#kLos', () => auftrag(G0.i + 1)); tipp('#kNoch', () => auftrag(G0.i, plan)); tipp('#kListe', () => { menue(); liste(); });
  }
  const dativ = (w) => R.LEUTE[w].name.replace(/^der /, 'dem ').replace(/^die /, 'der ').replace(/^das /, 'dem ');

  function pause() {
    B.pause(true); auf(`<h2>Pause</h2><p></p><button class="gross orange" id="kLos">Weiter</button><div class="zeile"><button class="neben" id="kHilfe">So geht’s</button><button class="neben" id="kTon">Ton ${Ton.aus ? 'ist aus' : 'ist an'}</button></div><div class="zeile"><button class="still" id="kMenue">Zum Menü</button><button class="still" id="kHeim">Spielauswahl</button></div>`);
    tipp('#kLos', () => { zu(); B.pause(false); }); tipp('#kHilfe', () => { hilfe(); tipp('#kZu', pause); }); tipp('#kTon', () => { SP.aus = Ton.aus = !Ton.aus; merke(); pause(); }); tipp('#kMenue', () => { B.pause(false); menue(); }); tipp('#kHeim', () => Bande.home());
  }
  Bande.onPause((p) => { if (blatt.hidden) B.pause(p); });

  /* ---------- Finger ---------- */
  let g = null; const ort = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  cv.addEventListener('pointerdown', (e) => {
    if (g || !G || !blatt.hidden) return; const [x, y] = ort(e);
    if (G.art === 'bau' && G.phase === 'bau') { bauTipp(x, y); return; }
    if (G.art !== 'abbau' || G.phase !== 'zieh') return; const P = G.P;
    if (G.pfiff) { const w = B.B.wahl.map((o) => { const f = B.feld(o.x, o.e); return [Math.hypot(f[0] - x, f[1] - 22 - y), o]; }).sort((a, b) => a[0] - b[0])[0]; if (w && w[0] < 40) { R.pfiff(P, w[1].id, w[1].x, w[1].e); Ton.spiel('pfiff'); G.pfiff = false; B.B.wahl = null; B.B.ansage = P.ansage; merke(); tafel(); } return; }
    const alle = B.nahe(x, y, P.teile), l = alle.filter((p) => !R.steht(P, p));
    if (alle[0] && alle[0] !== l[0] && (!G.sel || !l.includes(G.sel))) { rufe('Da steht wer drauf', '', 1000); if (!l.length) return; }
    if (!l.length) { waehle(null); tafel(); return; }
    /* Schon gewählt und wieder getroffen: ziehen. Nochmal tippen ohne Ziehen: nächstes Teil an dieser Stelle. */
    const war = G.sel && l.includes(G.sel); if (!war) { waehle(l[0]); tafel(); }
    try { cv.setPointerCapture(e.pointerId); } catch (f) { /* geht auch so */ } g = { id: e.pointerId, x, y, war, l, bewegt: false };
  });
  cv.addEventListener('pointermove', (e) => {
    if (!g || g.id !== e.pointerId || !G.sel) return; const [x, y] = ort(e), dx = x - g.x, dy = y - g.y, l = Math.hypot(dx, dy); if (l < 9 && !g.bewegt) return; g.bewegt = true;
    const k = Math.min(kraft(G.sel), 5), zaeh = 1 / (1 + k * 0.45); B.B.zug = [dx * zaeh, dy * zaeh]; if (l * zaeh > 44 || l > 130) { const p = G.sel; g = null; ziehe(p); }
  });
  const los = (e) => { if (!g || g.id !== e.pointerId) return; const q = g; g = null; B.B.zug = [0, 0]; if (!q.bewegt && q.war && G.phase === 'zieh') { waehle(q.l[(q.l.indexOf(G.sel) + 1) % q.l.length]); tafel(); } };
  cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
  menue();
  return { get G() { return G; }, SP, menue, auftrag, baue, waehle, tafel };
})();
