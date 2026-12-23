/* Ablauf und Bedienung: reihum an vier Häusern, Gesellenprüfung allein. */
(function () {
  'use strict';
  const R = Regeln, B = Bild, $ = id => document.getElementById(id), INK = '#17151a', NAMEN = Bande.names, AUF = ['#fff', '#fff', INK, INK, INK, INK];
  const S = { modus: 'menue', phase: '', haeuser: [], sp: [], cur: -1, wahl: -1, besen: 'borste', gold: false, gang: null, lenker: null, staub: [], texte: [], uhr: [], t: 0, halt: false, tempo: 1, wolke: 0, beben: 0 };
  let P = { leute: -1, dauer: 'kurz', stufe: 'mittel', sterne: {}, hilfe: false, lauf: null }; try { Object.assign(P, JSON.parse(localStorage.getItem('schwarzarbeit.v1') || '{}')); } catch (e) { /* ohne Speicher */ }
  const merk = () => { try { localStorage.setItem('schwarzarbeit.v1', JSON.stringify(P)); } catch (e) { /* egal */ } };
  if (Bande.players) P.leute = Bande.players === 1 ? (P.leute < 0 ? P.leute : -1) : Bande.players;
  const nach = (ms, fn) => S.uhr.push({ ms, fn }), ich = () => S.sp[S.cur], vz = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  let sagT = null; function sag(t, ms = 1800) { $('sag').innerHTML = `<span>${t}</span>`; $('sag').classList.add('da'); clearTimeout(sagT); sagT = setTimeout(() => $('sag').classList.remove('da'), ms); }
  const zeig = id => { $('sag').classList.remove('da'); for (const s of document.querySelectorAll('.lage')) s.classList.toggle('da', s.id === id); }, offen = () => !!document.querySelector('.lage.da');
  const neuesHaus = () => { const F = R.rauchfang(Math.floor(Math.random() * 1e9)); while (S.haeuser.some(h => h && h.name === F.name)) F.name = R.rauchfang(Math.floor(Math.random() * 1e9)).name; F.neu = 1; return F; };
  const farbe = i => { document.body.style.setProperty('--wer', B.farben[i]); document.body.style.setProperty('--auf', AUF[i]); };
  function masse() { B.groesse(); B.oben = $('kopf').hidden ? 0 : $('kopf').offsetHeight; const u = $('unten'), quer = B.H < 480 && B.W > B.H; B.unten = u.hidden || quer ? 0 : u.offsetHeight; B.rechts = quer && !u.hidden ? u.offsetWidth : 0; const allein = S.modus === 'aufgabe', rand = parseFloat(getComputedStyle($('griff')).bottom) - 12 || 0; B.feld = (allein ? 178 : quer ? 118 : 132) + rand; B.fuss = rand; }

  // ---------- Partie ----------
  function start() {
    const bots = P.leute < 0 ? -P.leute : 0, n = bots ? bots + 1 : P.leute; S.modus = 'runde'; S.haeuser = []; for (let i = 0; i < 4; i++) S.haeuser.push(neuesHaus());
    S.sp = Array.from({ length: n }, (_, i) => ({ i, name: bots ? (i ? (bots > 1 ? 'Bot ' + NAMEN[i] : 'Bot') : 'Du') : NAMEN[i], bot: bots > 0 && i > 0, stufe: P.stufe, taler: 0, gold: true, ruß: 0, wolken: 0, sauber: 0, gekehrt: 0 }));
    S.zuege = R.RUNDEN[P.dauer][n] * n; S.zug = 0; S.cur = Math.floor(Math.random() * n); los();
  }
  function los() { zeig(null); $('kopf').hidden = false; S.uhr = []; S.gang = null; S.wolke = 0; zugStart(); }
  function fortsetzen() { const L = P.lauf; if (!L) return; Object.assign(S, JSON.parse(JSON.stringify(L)), { modus: 'runde' }); los(); }
  function sichern() { P.lauf = { haeuser: S.haeuser.map(({ ort, neu, ...F }) => ({ ...F, ruß: F.ruß.map(w => w.map(a => Math.round(a * 1000) / 1000)) })), sp: S.sp, zuege: S.zuege, zug: S.zug, cur: S.cur }; merk(); }
  function zugStart() {
    const p = ich(); S.phase = p.bot ? 'bot' : 'wahl'; S.wahl = -1; S.gold = false; S.gang = null; S.kam = null; $('unten').hidden = false; $('griff').hidden = true; farbe(p.i); sichern(); leiste(); unten(); masse(); Ton.dran(p.i);
    if (p.bot) nach(700, () => { const q = R.botZug(S.haeuser, p.stufe, { gold: p.gold, rest: Math.ceil((S.zuege - S.zug) / S.sp.length), letzter: S.zug === S.zuege - 1 }); if (!q) { S.wahl = -1; return zugEnde(); } S.wahl = q.i; S.besen = q.besen || 'borste'; S.gold = !!q.gold; unten(); nach(1100, () => q.tun === 'raum' ? raeumen() : kehren()); });
    else if (!S.haeuser.some(F => F.ofen > 0.5 || !F.sauber)) zugEnde();
  }
  const leiste = () => {
    const el = $('leiste'); if (S.modus !== 'runde') { el.className = ''; el.innerHTML = S.modus === 'aufgabe' ? `<span style="flex:1;padding-left:6px">Prüfung ${S.nr + 1}</span><span id="prozent" style="padding-right:8px"></span>` : ''; return; }
    el.className = S.sp.length > 3 ? 'viele' : ''; el.innerHTML = S.sp.map(p => `<div class="wer${p.i === S.cur ? ' dran' : ''}" style="--c:${B.farben[p.i]};--o:${AUF[p.i]}" aria-label="${p.name}: ${p.taler} Taler">${B.gesicht(p.i, p.ruß)}${p.taler < 0 ? '−' : ''}${Math.abs(p.taler)}</div>`).join('');
  };
  function unten() {
    const p = ich(), F = S.haeuser[S.wahl], u = $('unten'), noch = Math.ceil((S.zuege - S.zug) / S.sp.length), wer = p.name === 'Du' ? 'Du bist dran' : p.name + ' ist dran';
    if (!F) { u.innerHTML = `<div class="leer"><b>${wer}</b><span>${p.bot ? 'schaut sich um' : 'Tipp ein Haus an.'} ${noch === 1 ? 'Letzter Zug.' : `Noch ${noch} Züge.`}</span></div>`; return; }
    const r = R.rest(F), voll = F.ofen >= F.band[0], kehrbar = !F.sauber && r > 1, lohn = R.ofenLohn(F), aus = p.bot ? ' disabled' : '';
    u.innerHTML = `<div class="zeile"><div><b>${F.name}</b><span>${F.sauber ? 'Rauchfang sauber, nur der Ofen ist noch voll' : `${Math.round(r)} Schaufeln Ruß, ${voll ? 'Ofen übervoll' : `im Ofen ist sicher Platz für ${Math.floor(F.band[0] - F.ofen)}`}`}</span></div></div>
      <div class="werk"><button data-b="borste" role="radio" aria-checked="${S.besen === 'borste'}"${aus}>${B.BESEN.borste}Stroh&shy;besen</button><button data-b="stern" role="radio" aria-checked="${S.besen === 'stern'}"${aus}>${B.BESEN.stern}Stahl&shy;stern</button><button data-gold aria-pressed="${S.gold}"${p.gold && !p.bot ? '' : ' disabled'}>${B.KNOPF}${p.gold ? 'Doppelt' : 'Schon gedreht'}</button></div>
      <div class="tun"><button data-raum${F.ofen > 0.5 && !p.bot ? '' : ' disabled'}>Ausräumen<br>${F.ofen > 0.5 ? vz(lohn) + ' Taler' : 'leer'}</button><button class="haupt" data-kehr${kehrbar && !p.bot ? '' : ' disabled'}>Kehren</button></div>`;
  }
  $('unten').onclick = e => {
    const k = e.target.closest('button'); if (!k || k.disabled || S.phase !== 'wahl' || S.halt) return; const d = k.dataset; Ton.an();
    if (d.b) { S.besen = d.b; Ton.tipp(); unten(); } else if ('gold' in d) { S.gold = !S.gold; Ton.gold(); unten(); if (S.gold) sag('Kehrlohn zählt doppelt, eine Rußwolke auch', 2200); } else if ('raum' in d) raeumen(); else if ('kehr' in d) { const F = S.haeuser[S.wahl]; if (F.ofen >= F.band[0]) sag('Vorsicht, der Ofen ist schon im gelben Bereich', 2400); kehren(); }
  };
  function raeumen() {
    const p = ich(), F = S.haeuser[S.wahl], n = R.ofenLohn(F); S.phase = 'raum'; $('unten').querySelectorAll('button').forEach(b => b.disabled = true); S.raum = { F, von: F.ofen, a: 0 }; Ton.raum();
    nach(950, () => { F.ofen = 0; R.band(F); S.raum = null; p.taler += n; p.ruß = Math.min(3, p.ruß + (n > 4 ? 1 : 0)); leiste(); Ton.gut(); sag(`${p.name}: ${vz(n)} Taler aus dem Ofen`, 1500); nach(900, zugEnde); });
  }
  function kehren() {
    const p = ich(); S.phase = 'gang'; if (S.gold) p.gold = false; gangStart(new R.Gang(S.haeuser[S.wahl], S.besen)); if (p.bot) S.lenker = new R.Lenker(S.gang, p.stufe);
    if (S.gold) sag('Goldknopf gedreht: alles doppelt');
  }
  function gangStart(g) { S.gang = g; S.lenker = null; S.staub = []; S.texte = []; S.kam = null; S.wolke = 0; S.beben = 0; S.warn = false; $('unten').hidden = true; const mensch = S.modus === 'aufgabe' || !ich().bot; $('griff').hidden = !mensch; $('zieh').hidden = !mensch; $('griff').classList.toggle('allein', S.modus === 'aufgabe'); $('kRaum').hidden = $('kWechsel').hidden = S.modus !== 'aufgabe'; wechselBild(); masse(); }
  const wechselBild = () => { if (S.gang) $('wIcon').innerHTML = B.BESEN[S.gang.besen === 'stern' ? 'borste' : 'stern']; $('kWechsel').setAttribute('aria-label', 'Besen wechseln, kostet 2 Sekunden'); };
  function gangEnde() {
    const G = S.gang; S.phase = 'rechnung'; $('griff').hidden = $('zieh').hidden = true; if (S.modus === 'aufgabe') return nach(G.wolke ? 1500 : 500, aufgabeEnde);
    const p = ich(), e = G.ergebnis(S.gold); p.taler += e.summe; p.gekehrt += G.voll0 - R.rest(G.F); if (e.wolke) { p.wolken++; p.ruß = 3; } else p.ruß = Math.min(3, p.ruß + (G.lohn > 5 ? 1 : 0)); if (e.sauber) p.sauber++;
    nach(e.wolke ? 1700 : 350, () => {
      leiste(); if (e.sauber) Ton.sauber(); else if (e.summe > 0) Ton.gut(); else Ton.schief(); const z = [[e.wolke ? 'Rußwolke' : 'Gekehrt', e.lohn]]; if (S.gold) z[0][0] += ', doppelt'; for (const f of G.gefunden || []) z.push(['Fund: ' + f.was, f.wert]); if (e.nester) z.push(['Dohlennest gestreift', e.nester]); if (e.sauber) z.push(['Blitzsauber', e.sauber]);
      karte(e.wolke ? 'Puff!' : e.sauber ? 'Blitzsauber!' : e.summe >= 14 ? 'Fette Beute' : e.summe > 0 ? 'Fertig gekehrt' : 'Na ja', e.wolke ? `${G.F.name} steht schwarz im Wohnzimmer.` : '', z.map(([a, b]) => `<div class="posten"><span>${a}</span><b>${vz(b) || '0'}</b></div>`).join('') + `<div class="posten summe"><span>${p.name}</span><b>${vz(e.summe) || '0'} Taler</b></div>`, 'Weiter', zugEnde); $('kNeben').hidden = true;
      if (p.bot) nach(2300, () => { if ($('karte').classList.contains('da')) zugEnde(); });
    });
  }
  function karte(t, x, tafel, knopf, fn) { $('kTitel').textContent = t; $('kText').textContent = x; $('kText').hidden = !x; $('tafel').innerHTML = tafel; $('kWeiter').textContent = knopf; S.weiter = fn; $('kNeben').hidden = false; zeig('karte'); }
  function zugEnde() {
    if (S.modus !== 'runde') return; zeig(null); S.uhr = []; const F = S.haeuser[S.wahl]; if (F && F.sauber && F.ofen < 0.5) S.haeuser[S.wahl] = neuesHaus(); S.wolke = 0;
    if (++S.zug >= S.zuege) return schluss(); S.cur = (S.cur + 1) % S.sp.length; zugStart();
  }
  function schluss() {
    S.modus = 'ende'; S.gang = null; S.wahl = -1; P.lauf = null; merk(); $('kopf').hidden = $('unten').hidden = true; masse(); const l = [...S.sp].sort((a, b) => b.taler - a.taler), beste = l.filter(p => p.taler === l[0].taler), mensch = beste.filter(p => !p.bot); mensch.forEach(p => Bande.win(p.i)); mensch.length ? Ton.sieg() : Ton.schade(); let platz = 0;
    const info = p => p.wolken ? `${p.wolken} ${p.wolken === 1 ? 'Rußwolke' : 'Rußwolken'}` : p.sauber ? `${p.sauber}-mal blitzsauber` : `${Math.round(p.gekehrt)} Schaufeln`;
    karte(beste.length > 1 ? 'Gleichstand!' : beste[0].name === 'Du' ? 'Du bringst Glück' : `${beste[0].name} bringt Glück`, beste.length > 1 ? 'Den Glücksbringer müsst ihr euch teilen.' : 'Meiste Taler, schwärzeste Hände.', l.map((p, i) => { if (!i || p.taler < l[i - 1].taler) platz = i + 1; return `<div class="rang" style="--c:${B.farben[p.i]};--o:${AUF[p.i]}">${platz}.${B.gesicht(p.i, p.ruß)}<span>${p.name}<br><i>${info(p)}</i></span>${p.taler < 0 ? '−' : ''}${Math.abs(p.taler)}</div>`; }).join(''), 'Noch einmal', start);
  }

  // ---------- Gesellenprüfung ----------
  const STERN = '<svg viewBox="0 0 24 24"><path d="M12 1.500l3.200 6.900 7.500.900-5.500 5.100 1.500 7.400L12 18.100l-6.700 3.700 1.500-7.400L1.300 9.300l7.500-.900z"/></svg>', sterneBild = n => [0, 1, 2].map(i => `<span class="${i < n ? 'an' : ''}">${STERN}</span>`).join('');
  const summe = () => Object.values(P.sterne).reduce((a, b) => a + b, 0), frei = i => i < 3 || (P.sterne[i - 1] || 0) > 0 || (P.sterne[i - 2] || 0) > 0 || (P.sterne[i] || 0) > 0;
  function gitter() { $('gitter').innerHTML = R.AUFGABEN.map((_, i) => `<button data-nr="${i}"${frei(i) ? '' : ' disabled'} aria-label="Prüfung ${i + 1}, ${P.sterne[i] || 0} Sterne">${i + 1}<span class="st">${sterneBild(P.sterne[i] || 0)}</span></button>`).join(''); zeig('aufgaben'); }
  $('gitter').onclick = e => { const k = e.target.closest('button'); if (k && !k.disabled) { Ton.an(); Ton.tipp(); aufgabeStart(+k.dataset.nr); } };
  function aufgabeStart(i) { S.modus = 'aufgabe'; S.nr = i; S.phase = 'gang'; S.cur = 0; S.uhr = []; farbe(0); zeig(null); $('kopf').hidden = false; leiste(); gangStart(new R.Gang(R.aufgabe(i), 'borste', R.AUFGABEN[i].zeit)); }
  function aufgabeEnde() {
    const G = S.gang, n = R.sterne(G), p = Math.max(0, Math.round(R.anteil(G.F) * 100)), alt = P.sterne[S.nr] || 0; if (n > alt) { P.sterne[S.nr] = n; merk(); } n ? Ton.sauber() : Ton.schade();
    const letzte = S.nr === R.AUFGABEN.length - 1, weiter = n && !letzte, text = G.wolke ? 'Zu viel auf einmal. Räum den Ofen aus, bevor es gelb wird.' : `${p} Prozent sauber.` + (p >= 90 && G.nester ? ' Für den dritten Stern muss das Nest ganz bleiben.' : n < 1 ? ' Ab 60 gibt es den ersten Stern.' : n < 2 ? ' Ab 78 gibt es den zweiten Stern.' : n < 3 ? ' Ab 90 gibt es den dritten Stern.' : '');
    karte(G.wolke ? 'Puff!' : n === 3 ? 'Meisterlich' : n ? 'Bestanden' : 'Durchgefallen', text, `<div class="grossst">${sterneBild(n)}</div>${weiter ? '<button class="gross zweit" id="nochmal">Noch einmal</button>' : ''}`, weiter ? 'Nächster Rauchfang' : 'Noch einmal', () => aufgabeStart(weiter ? S.nr + 1 : S.nr)); if (weiter) $('nochmal').onclick = () => aufgabeStart(S.nr);
  }

  // ---------- Finger ----------
  const cv = $('bild'); let finger = null;
  const spielbar = () => S.phase === 'gang' && S.gang && !S.lenker && !S.halt && !offen();
  cv.onpointerdown = e => {
    Ton.an(); if (offen() || S.halt) return; if (spielbar()) { finger = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } return; }
    if (S.phase === 'wahl' && S.modus === 'runde') { const i = S.haeuser.findIndex((F, i) => { const { x, w } = B.haus(i); return e.clientX >= x && e.clientX < x + w; }); if (i >= 0 && e.clientY < B.H - B.unten) { S.wahl = i; const F = S.haeuser[i]; let g = 0, n = 0; for (const s of [0, 1]) F.ruß[s].forEach((a, k) => { n += a; if (F.glanz[s][k]) g += a; }); S.besen = g > n * 0.6 ? 'stern' : 'borste'; Ton.tipp(); unten(); } }
  };
  cv.onpointermove = e => { if (!finger || e.pointerId !== finger.id || !spielbar()) return; const k = 1.55 / B.s; S.gang.hand((e.clientX - finger.x) * k * 0.9, (e.clientY - finger.y) * k); finger.x = e.clientX; finger.y = e.clientY; $('zieh').hidden = true; };
  cv.onpointerup = cv.onpointercancel = e => { if (finger && e.pointerId === finger.id) finger = null; };
  for (const a of ['touchstart', 'touchmove']) cv.addEventListener(a, e => e.preventDefault(), { passive: false });
  $('kFertig').onclick = () => { if (!spielbar()) return; $('zieh').hidden = true; Ton.an(); Ton.tipp(); S.gang.aufhoeren(); };
  $('kRaum').onclick = () => { if (spielbar()) { Ton.an(); S.gang.leeren(); } }; $('kWechsel').onclick = () => { if (spielbar()) { Ton.an(); S.gang.wechseln(); wechselBild(); } };

  // ---------- Bild für Bild ----------
  const SAGT = ['Krah!', 'Frechheit!', 'He!'];
  function ereignisse(G) {
    for (const e of G.ereignisse.splice(0)) {
      const d = e.d, x = d ? R.wand(G.F, d.y, d.s) : G.x, y = d ? d.y : G.y;
      if (e.art === 'fund') { (G.gefunden = G.gefunden || []).push(d); S.texte.push({ x, y, t: `${d.was.replace(/^eine? /, '')} +${d.wert}`, a: 1.6 }); Ton.fund(); } else if (e.art === 'nest') { S.texte.push({ x, y, t: SAGT[Math.floor(Math.random() * 3)] + (S.modus === 'runde' ? ' −3' : ''), a: 1.6, f: '#ff8a73' }); Ton.nest(); for (let i = 0; i < 12; i++) S.staub.push({ x, y, u: (Math.random() - 0.5) * 160, v: -Math.random() * 120, a: 1.4, r: 2.5 + Math.random() * 2.5, f: i % 2 ? '#c89d58' : '#26272e' }); }
      else if (e.art === 'ziegel') { S.texte.push({ x, y, t: 'Ziegel los!', a: 1.4, f: '#ff9a6e' }); Ton.ziegel(); S.beben = 0.8; } else if (e.art === 'wolke') { S.wolke = 0.01; S.beben = 1.5; Ton.wolke(); try { navigator.vibrate && navigator.vibrate([60, 40, 160]); } catch (x) { /* egal */ } } else if (e.art === 'leer') { Ton.raum(); sag('Ofen leer', 900); } else if (e.art === 'zeit') { Ton.schief(); sag('Lunte abgebrannt', 1200); } else Ton.tipp();
    }
  }
  function schritt(dt) {
    S.t += dt; for (const u of [...S.uhr]) if ((u.ms -= dt * 1000) <= 0) { const i = S.uhr.indexOf(u); if (i >= 0) { S.uhr.splice(i, 1); u.fn(); } }
    for (const F of S.haeuser) if (F.neu > 0) F.neu = Math.max(0, F.neu - dt * 1.8); if (S.raum) { S.raum.a += dt; S.raum.F.ofen = S.raum.von * Math.max(0, 1 - Math.ceil(S.raum.a / 0.3) / 3); }
    const G = S.gang; S.beben = Math.max(0, S.beben - dt * 1.6); if (S.wolke) S.wolke = Math.min(1, S.wolke + dt * 0.85);
    if (G && S.phase === 'gang') {
      const v = G.F.ofen, n = S.lenker ? 2 : 1; for (let i = 0; i < n * 2 && !G.fertig; i++) { if (S.lenker) S.lenker.schritt(dt / 2); G.schritt(dt / 2); if (G.reibt > 0.002 && Math.random() < 0.35) { const s = G.x - R.an(G.F, G.F.mitte, G.y) > 0 ? 1 : 0; S.staub.push({ x: R.wand(G.F, G.y, s) + (s ? -8 : 8), y: G.y + (Math.random() - 0.5) * 24, u: (Math.random() - 0.5) * 30, v: -20 - Math.random() * 40, a: 0.9, r: 4 + Math.random() * 6 }); } }
      if (G.F.ofen > v) Ton.plumps(G.F.ofen - v); if (G.F.ofen >= G.F.band[0] && !S.warn && !G.fertig) { S.warn = true; Ton.warn(); S.beben = 0.5; } if (G.F.ofen < G.F.band[0]) S.warn = false; Ton.kratzen(G.zu ? 0 : Math.min(1, Math.abs(G.vy) / 500) * (G.reibt > 0 ? 0.34 : 0.05), G.hart); G.hart = false; ereignisse(G); if (S.modus === 'aufgabe') { const e = $('prozent'), t = Math.max(0, Math.round(R.anteil(G.F) * 100)) + ' % sauber'; if (e && e.textContent !== t) e.textContent = t; } if (G.fertig) { Ton.kratzen(0); gangEnde(); }
    }
    for (const q of S.staub) { q.x += q.u * dt; q.y += q.v * dt; q.a -= dt * 1.5; q.r += dt * 9 * (q.f ? 0 : 1); } S.staub = S.staub.filter(q => q.a > 0); for (const q of S.texte) q.a -= dt; S.texte = S.texte.filter(q => q.a > 0);
  }
  let alt = 0; function bild(z) { requestAnimationFrame(bild); const dt = Math.min(0.05, (z - alt) / 1000 || 0); alt = z; if (S.halt || document.hidden) return; for (let i = 0; i < S.tempo; i++) schritt(dt); if (S.gang) B.gang(S, S.t); else B.strasse(S, S.t); }

  // ---------- Menü ----------
  const LEUTE = [[-1, '1', 'gegen Bot'], [-3, '1', 'gegen 3 Bots'], [2, '2', 'Leute'], [3, '3', 'Leute'], [4, '4', 'Leute'], [5, '5', 'Leute'], [6, '6', 'Leute']];
  const knoepfe = (id, liste, wert, fn) => { $(id).innerHTML = liste.map(([k, a, b]) => `<button role="radio" data-n="${k}" aria-checked="${String(k) === String(wert)}">${b ? `<b>${a}</b>${b}` : a}</button>`).join(''); $(id).onclick = e => { const k = e.target.closest('button'); if (k) { Ton.an(); Ton.tipp(); fn(k.dataset.n); merk(); menueBild(); } }; };
  function menueBild() {
    const n = P.leute < 0 ? 1 - P.leute : P.leute, min = d => Math.max(2, Math.round(R.RUNDEN[d][n] * n * 0.42)); knoepfe('leute', LEUTE, P.leute, v => { P.leute = +v; }); knoepfe('dauer', [['kurz', `Vormittag, ${min('kurz')} Min.`], ['lang', `Ganzer Tag, ${min('lang')} Min.`]], P.dauer, v => { P.dauer = v; }); knoepfe('stufe', [['leicht', 'Lehrling'], ['mittel', 'Geselle'], ['schwer', 'Meister']], P.stufe, v => { P.stufe = v; });
    $('stufe').hidden = P.leute > 0; $('sterne').textContent = `${summe()} von ${R.AUFGABEN.length * 3} Sternen`; $('kLauf').hidden = !P.lauf;
  }
  function menue() { S.modus = 'menue'; S.phase = ''; S.uhr = []; S.gang = null; S.lenker = null; S.wahl = -1; S.cur = 0; S.wolke = 0; S.raum = null; S.halt = false; Ton.kratzen(0); $('kopf').hidden = $('unten').hidden = $('griff').hidden = $('zieh').hidden = true; S.haeuser = []; for (let i = 0; i < 4; i++) S.haeuser.push(Object.assign(neuesHaus(), { neu: 0 })); S.haeuser[1].sauber = S.haeuser[3].sauber = true; menueBild(); masse(); zeig('menue'); }
  function pause(an) { if (an) { if (S.modus !== 'runde' && S.modus !== 'aufgabe' || S.halt) return; S.halt = true; finger = null; S.vorher = document.querySelector('.lage.da'); $('kTon').textContent = Ton.stumm ? 'Ton an' : 'Ton aus'; Ton.kratzen(0); zeig('pause'); } else { S.halt = false; zeig(S.vorher ? S.vorher.id : null); } }
  $('kLos').onclick = () => { Ton.an(); if (!P.hilfe) { P.hilfe = true; merk(); S.nachHilfe = start; zeig('hilfe'); } else start(); }; $('kLauf').onclick = () => { Ton.an(); fortsetzen(); }; $('kAufgaben').onclick = () => { Ton.an(); gitter(); }; $('kZurueck').onclick = menue; $('kHilfe').onclick = () => { S.nachHilfe = null; zeig('hilfe'); }; $('kHilfeZu').onclick = () => S.nachHilfe ? S.nachHilfe() : zeig('menue');
  $('kWeiter').onclick = () => { Ton.an(); const f = S.weiter; S.weiter = null; if (f) f(); }; $('kAnders').onclick = $('kMenue').onclick = () => S.modus === 'aufgabe' ? (menue(), gitter()) : menue(); $('kPause').onclick = () => pause(true); $('kWeiterspielen').onclick = () => pause(false); $('kNeu').onclick = () => { S.halt = false; S.lenker = null; S.raum = null; S.modus === 'aufgabe' ? aufgabeStart(S.nr) : start(); }; $('kTon').onclick = () => { Ton.um(); $('kTon').textContent = Ton.stumm ? 'Ton an' : 'Ton aus'; };
  document.querySelectorAll('[data-heim]').forEach(k => k.onclick = () => Bande.home());
  Bande.onPause(an => { if (an) pause(true); Ton.ruhe(an); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); Ton.ruhe(document.hidden); }); addEventListener('resize', masse); addEventListener('keydown', e => { if (e.key === 'Escape') pause(!S.halt); });
  window.Spiel = S; menue(); requestAnimationFrame(bild);
})();
