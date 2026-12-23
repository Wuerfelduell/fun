/* Ablauf und Bedienung: Menü, Räderwerk reihum, Kundenuhren. Die Gangprobe steht in gangspiel.js. */
(function () {
  'use strict';
  const R = Regeln, B = Bild, $ = id => document.getElementById(id), INK = '#14232b', NAMEN = Bande.names, AUF = ['#fff', '#fff', INK, INK, INK, INK];
  const S = { modus: 'menue', phase: '', G: null, L: null, sp: [], cur: 0, zug: 0, teil: 'trieb', geist: null, th: 0, t: 0, uhr: [], halt: false, pfeile: false, tempo: 1 };
  const P = { leute: -1, stufe: 'mittel', uhren: 2, sterne: {}, hilfe: {}, lauf: null, gangBest: null }; try { Object.assign(P, JSON.parse(localStorage.getItem('unruhestifter.v1') || '{}')); } catch (e) { /* ohne Speicher */ }
  const merk = () => { try { localStorage.setItem('unruhestifter.v1', JSON.stringify(P)); } catch (e) { /* egal */ } };
  if (Bande.players) P.leute = Bande.players === 1 ? Math.min(-1, P.leute) : Bande.players;
  const nach = (ms, fn) => S.uhr.push({ ms, fn }), ich = () => S.sp[S.cur], vz = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n), zahl = n => (n < 0 ? '−' : '') + Math.abs(n), mz = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  let sagT = null; function sag(t, ms = 2200) { $('sag').innerHTML = `<span>${t}</span>`; $('sag').classList.add('da'); clearTimeout(sagT); sagT = setTimeout(() => $('sag').classList.remove('da'), ms / S.tempo); }
  const zeig = id => { $('sag').classList.remove('da'); for (const s of document.querySelectorAll('.lage')) s.classList.toggle('da', s.id === id); };
  const farbe = i => { document.body.style.setProperty('--wer', B.farben[i]); document.body.style.setProperty('--auf', AUF[i]); };
  const masse = () => { B.oben = $('kopf').hidden ? 0 : $('kopf').offsetHeight; const u = $('unten'), quer = innerHeight < 480 && innerWidth > innerHeight; B.unten = u.hidden || quer ? 0 : u.offsetHeight; B.rechts = u.hidden || !quer ? 0 : u.offsetWidth; B.groesse(); };
  const rechne = () => { S.L = R.lauf(S.G); };
  /** Mitspieler nach der Auswahl im Menü */
  const besetzung = () => { const bots = P.leute < 0 ? -P.leute : 0, n = bots ? bots + 1 : P.leute; return Array.from({ length: n }, (_, i) => ({ i, name: bots ? (i ? (bots > 1 ? 'Bot ' + NAMEN[i] : 'Bot') : 'Du') : NAMEN[i], bot: bots > 0 && i > 0, stufe: P.stufe, p: 0 })); };
  const istDran = p => p.name === 'Du' ? 'Du bist dran' : p.name + ' ist dran';
  function leiste(wert) { const el = $('leiste'); el.className = S.sp.length > 3 ? 'viele' : ''; el.innerHTML = S.sp.map(p => `<div class="wer${p.i === S.cur ? ' dran' : ''}" style="--c:${B.farben[p.i]};--o:${AUF[p.i]}" aria-label="${p.name}: ${p.p}">${B.zeichenSvg(p.i)}<span>${wert ? wert(p) : zahl(p.p)}</span></div>`).join(''); }

  // ---------- Räderwerk reihum ----------
  const KOMPS = [0, 5, 5, 6, 6, 7, 7];
  function start() { S.modus = 'runde'; S.sp = besetzung(); S.nr = 0; S.folge = Object.keys(R.WERKE).sort(() => Math.random() - 0.5); S.cur = Math.floor(Math.random() * S.sp.length); neueUhr(); }
  function neueUhr() { const n = S.sp.length; S.G = R.werk(S.folge[S.nr], KOMPS[n], Math.random); for (const p of S.sp) Object.assign(p, R.VORRAT); S.zug = 0; S.passt = 0; los(); sag(`${R.WERKE[S.G.art].name}: ${KOMPS[n]} Komplikationen`, 2600); }
  function los() { zeig(null); S.uhr = []; $('kopf').hidden = $('unten').hidden = false; B.flug = []; B.texte = []; zugStart(); }
  function zugStart() {
    const p = ich(); S.phase = p.bot ? 'bot' : 'wahl'; S.gesetzt = 0; S.geist = null; S.teil = 'trieb'; S.weg = S.klemmt = null; S.vor = null; farbe(p.i); rechne();
    P.lauf = { G: S.G, sp: S.sp, cur: S.cur, zug: S.zug, passt: S.passt, nr: S.nr, folge: S.folge, anzahl: S.anzahl }; merk(); leiste(); unten(); masse(); Ton.dran(p.i);
    if (p.bot) nach(700, botDenkt);
  }
  const grenze = () => S.zug ? R.HOECHST : 1;
  function rad() { const p = ich(); return p.rad > 0; }
  const typ = () => S.teil === 'rad' ? R.RAD : R.TRIEB;
  function stellen() { if (S.phase !== 'wahl' || S.teil === 'pinzette') return null; return R.stellen(S.G, typ(), S.L); }
  function unten() {
    const p = ich(), u = $('unten'), n = S.sp.length, noch = Math.ceil((R.RUNDEN[n] * n - S.zug) / n), aus = p.bot || S.phase !== 'wahl', g = S.geist, voll = S.gesetzt >= grenze();
    const text = S.phase === 'laeuft' ? '' : p.bot ? 'sucht einen Zapfen' : S.teil === 'pinzette' ? (g ? 'Alles, was keine Kraft mehr hat, fällt mit heraus.' : 'Tipp auf das Teil, das weg soll.') : g ? (S.gesetzt ? 'Jetzt brauchst du eine ruhige Hand.' : 'Zieh es zurecht oder setz es ein.') : S.gesetzt ? (voll ? (S.zug ? 'Mehr passt nicht in einen Zug.' : 'Der erste Zug hat nur ein Teil.') : 'Noch eins? Rutschst du ab, ist der ganze Zug weg.') : `Tipp auf einen Zapfen. ${noch === 1 ? 'Letzter Zug.' : `Noch ${noch} Züge.`}`;
    u.innerHTML = `<div class="zeile"><b>${istDran(p)}</b><span>${text}</span></div><div class="werk">${[['trieb', 'Trieb', '', R.TRIEB, 0], ['rad', 'Rad', p.rad, R.RAD, 0], ['rubin', 'Rubin', p.rubin, R.TRIEB, 1], ['pinzette', 'Pinzette', p.pinzette]].map(([k, name, zahl]) => `<button data-t="${k}" role="radio" aria-checked="${S.teil === k}"${aus || zahl === 0 || voll || (k === 'pinzette' && (S.gesetzt || !R.greifbar(S.G).length)) ? ' disabled' : ''}><i></i><span>${name}${zahl === '' ? '' : ' ×' + zahl}</span></button>`).join('')}</div>
      <div class="tun"><button data-lupe aria-pressed="${S.pfeile}" aria-label="Drehrichtungen zeigen"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg></button><button data-fertig${aus || (!S.gesetzt && g) ? ' disabled' : ''}>${S.gesetzt ? 'Fertig' : 'Passen'}</button><button class="haupt" data-setz${aus || !g ? ' disabled' : ''}>${S.teil === 'pinzette' ? 'Herausziehen' : 'Einsetzen'}</button></div>`;
    const b = u.querySelectorAll('.werk i'); b[0].append(B.knopfbild(R.TRIEB, p.i)); b[1].append(B.knopfbild(R.RAD, p.i)); b[2].append(B.knopfbild(R.TRIEB, p.i, 1)); b[3].innerHTML = '<svg class="pinz" viewBox="0 0 24 24"><path d="M12 22 6 3q-.5-1.5 1-1l5 12 5-12q1.5-.5 1 1z"/></svg>';
  }
  function einsetzen() {
    const g = S.geist; if (!g) return; if (S.teil === 'pinzette') return herausziehen(g.id);
    if (!S.gesetzt) return setzen(g); S.phase = 'hand'; unten(); handProbe(S.gesetzt, ok => ok ? setzen(g) : abgerutscht([g]));
  }
  function setzen(g) {
    const p = ich(); if (!S.vor) S.vor = { G: R.kopie(S.G), p: S.sp.map(q => q.p), rad: p.rad, rubin: p.rubin }; S.geist = null; S.phase = 'laeuft';
    const e = R.setzen(S.G, g.id, g.t, p.i, g.rubin);
    if (e.klemmt) {
      S.G.typ[g.id] = g.t; S.G.wer[g.id] = p.i; S.klemmt = [g.id, ...R.partner(S.G, g.id, g.t)]; p.p--; B.text(g.id, '−1', '#ff8d85'); Ton.klemmt(); sag('Klemmt! Es müsste links- und rechtsherum zugleich.', 2600); leiste(); unten();
      return nach(2000, () => { S.klemmt = null; B.wegfliegen(S.G, [g.id], true); S.G.typ[g.id] = R.LEER; S.G.wer[g.id] = -1; rechne(); nach(600, zugEnde); });
    }
    if (g.t === R.RAD) p.rad--; if (g.rubin) p.rubin--; S.gesetzt++; S.passt = 0; rechne(); Ton.sitzt(); if (navigator.vibrate) navigator.vibrate(12); unten();
    const zeigen = i => {
      if (i >= e.fertig.length) { S.weg = null; leiste(); if (p.bot) return nach(450, botWeiter); if (!R.offen(S.G).length || S.gesetzt >= grenze()) { S.phase = 'wahl'; unten(); return R.offen(S.G).length ? (S.phase = 'laeuft', nach(500, zugEnde)) : (S.phase = 'laeuft', nach(400, zugEnde)); } S.phase = 'wahl'; if (S.teil === 'rad' && !p.rad || S.teil === 'rubin' && !p.rubin) S.teil = 'trieb'; return unten(); }
      const f = e.fertig[i], k = f.komp; for (const j in f.punkte) S.sp[j].p += f.punkte[j];
      if (f.richtig) { S.weg = f.weg; S.wegT = 0; Ton.werk(k.art); sag(`${R.KOMP[k.art]} läuft! ${Object.entries(f.punkte).map(([j, n]) => `${S.sp[j].name} ${vz(n)}`).join(', ')}`, 2300); f.weg.forEach((id, n) => { if (S.G.wer[id] >= 0) B.text(id, '+' + (1 + S.G.rubin[id]), B.farben[S.G.wer[id]], 0.25 + n * 0.12); }); B.text(k.id, '+' + k.wert, B.farben[p.i], 0.9); } else { Ton.verkehrt(); sag(`${R.KOMP[k.art]} läuft verkehrt herum: 3 Punkte weg`, 2300); B.text(k.id, '−3', '#ff8d85'); }
      nach(1900, () => zeigen(i + 1));
    };
    nach(e.fertig.length ? 250 : 200, () => zeigen(0));
  }
  function abgerutscht(extra) {
    const p = ich(); S.phase = 'laeuft'; S.geist = null; const V = S.vor, weg = []; for (let i = 0; i < R.N; i++) if (S.G.wer[i] >= 0 && V.G.wer[i] < 0) weg.push(i);
    for (const g of extra) { S.G.typ[g.id] = g.t; S.G.wer[g.id] = p.i; S.G.rubin[g.id] = g.rubin; weg.push(g.id); } B.wegfliegen(S.G, weg); S.G = V.G; S.sp.forEach((q, i) => q.p = V.p[i]); p.rad = V.rad; p.rubin = V.rubin; S.vor = null; rechne(); leiste(); unten(); Ton.weg(); if (navigator.vibrate) navigator.vibrate([40, 40, 90]);
    sag(weg.length > 1 ? `Abgerutscht! ${weg.length} Teile liegen unterm Tisch.` : 'Abgerutscht!', 2300); nach(1900, zugEnde);
  }
  function herausziehen(id) {
    const p = ich(), vor = R.kopie(S.G), raus = R.ziehen(S.G, id); p.pinzette--; S.geist = null; S.phase = 'laeuft'; B.wegfliegen(vor, raus, true); S.passt = 0; rechne(); Ton.weg(); unten(); sag(raus.length > 1 ? `${raus.length} Teile fallen heraus` : 'Ein Teil weniger'); nach(1300, zugEnde);
  }
  function zugEnde() {
    S.weg = null; S.zug++; const n = S.sp.length, geht = R.stellen(S.G, R.TRIEB).length || S.sp.some(p => p.rad) && R.stellen(S.G, R.RAD).length;
    if (!R.offen(S.G).length || S.zug >= R.RUNDEN[n] * n || S.passt >= n || !geht) return uhrEnde(); S.cur = (S.cur + 1) % n; zugStart();
  }
  function botDenkt() {
    const p = ich(), q = R.botZug(S.G, p.i, S.sp, p.stufe, Math.random, grenze()); if (q.ziehen !== undefined) { S.geist = { id: q.ziehen, ziehen: 1 }; return nach(900, () => herausziehen(q.ziehen)); }
    if (!q.zug.length) { S.passt++; sag(`${p.name} passt`, 1300); return nach(900, zugEnde); } S.plan = q.zug; botWeiter();
  }
  function botWeiter() {
    const p = ich(), z = S.plan.shift(); if (!z) return nach(200, zugEnde); const g = { ...z, wer: p.i }; S.phase = 'bot'; S.geist = g; unten();
    nach(750, () => Math.random() < R.HAND[p.stufe][S.gesetzt] ? setzen(g) : abgerutscht([g]));
  }
  const rang = (wert, auf) => [...S.sp].sort((a, b) => (auf ? 1 : -1) * (wert(a) - wert(b)));
  const tafel = (wert, auf) => rang(wert, auf).map(p => `<div class="posten"><span class="punkt" style="--c:${B.farben[p.i]};--o:${AUF[p.i]}">${B.zeichenSvg(p.i)}</span><span>${p.name}</span><b>${zahl(wert(p))}</b></div>`).join('');
  function sieger(wert, auf) { const r = rang(wert, auf), top = r.filter(p => wert(p) === wert(r[0])); for (const p of top) if (!p.bot) Bande.win(p.i); return { top, titel: top.length > 1 ? 'Gleichstand!' : top[0].name === 'Du' ? 'Du gewinnst!' : top[0].name + ' gewinnt!' }; }
  function uhrEnde() {
    S.phase = 'ende'; S.nr++; const laeuft = S.G.komp.filter(k => k.status > 0).length, satz = `${R.WERKE[S.G.art].name}: ${laeuft} von ${S.G.komp.length} Komplikationen laufen richtig.`;
    if (S.nr < S.anzahl) { Ton.gut(); const r = rang(p => p.p); S.cur = r[r.length - 1].i; return karte(`Uhr ${S.nr} von ${S.anzahl} fertig`, satz + ` ${S.sp[S.cur].name === 'Du' ? 'Du beginnst' : S.sp[S.cur].name + ' beginnt'} die nächste.`, tafel(p => p.p), 'Nächste Uhr', neueUhr); }
    P.lauf = null; merk(); const s = sieger(p => p.p); S.modus = 'ende'; Ton.sieg(); karte(s.titel, satz, tafel(p => p.p), 'Noch einmal', start);
  }
  function karte(titel, text, html, knopf, fn, neben = true) { $('kTitel').textContent = titel; $('kText').innerHTML = text; $('tafel').innerHTML = html || ''; $('kWeiter').textContent = knopf; $('kWeiter').onclick = () => { Ton.an(); fn(); }; $('kNeben').hidden = !neben; zeig('karte'); }

  // ---------- Ruhige Hand: die Unruh schwingt, getippt wird im Grünen ----------
  let probe = null;
  function handProbe(i, fn) {
    const breit = R.ZONE[i] * 140 * Math.PI / 180, mitte = (Math.random() * 80 - 40) * Math.PI / 180; probe = { t: Math.random() * 2, dauer: 1.95 - i * 0.12, breit, mitte, fn, alt: 0, aus: null }; $('handText').textContent = `Teil Nummer ${i + 1}. Daneben, und alle Teile aus diesem Zug sind weg.`; zeig('hand'); const k = $('unruh'); k.width = k.offsetWidth * 3; k.height = k.offsetHeight * 3; Spiel.probe = probe;
  }
  const zeiger = p => Math.sin(p.t * Math.PI * 2 / p.dauer) * 70 * Math.PI / 180;
  $('hand').addEventListener('pointerdown', () => { const p = probe; if (!p || p.aus || p.alt < 0.35 || S.halt) return; p.aus = { ok: Math.abs(zeiger(p) - p.mitte) <= p.breit / 2 }; if (p.aus.ok) Ton.gut(); else Ton.schief(); nach(650, () => { zeig(null); probe = Spiel.probe = null; p.fn(p.aus.ok); }); });
  function handBild(dt) {
    const p = probe, k = $('unruh'), x = k.getContext('2d'); if (!p.aus) { p.t += dt; p.alt += dt; const h = Math.floor(p.t * 2 / p.dauer); if (h !== p.h) { p.h = h; Ton.tick(h % 2, 0.2); } }
    const W = k.width, r = Math.min(W * 0.46, k.height * 0.6); x.clearRect(0, 0, W, k.height); x.save(); x.translate(W / 2, k.height * 0.68); const o = -Math.PI / 2, a = zeiger(p);
    x.lineWidth = r * 0.17; x.strokeStyle = '#d7dfe0'; x.beginPath(); x.arc(0, 0, r, o - 1.3, o + 1.3); x.stroke(); x.strokeStyle = p.aus ? (p.aus.ok ? '#0fa968' : '#c9302c') : '#0fa968'; x.beginPath(); x.arc(0, 0, r, o + p.mitte - p.breit / 2, o + p.mitte + p.breit / 2); x.stroke();
    x.rotate(a); x.strokeStyle = '#d9a13b'; x.lineWidth = r * 0.075; x.beginPath(); x.arc(0, 0, r * 0.52, 0, 7); x.moveTo(-r * 0.52, 0); x.lineTo(r * 0.52, 0); x.stroke(); x.fillStyle = '#8a5f17'; for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * Math.PI / 6 + 0.26); x.fillRect(r * 0.55, -r * 0.02, r * 0.05, r * 0.04); x.restore(); }
    x.strokeStyle = '#2454b8'; x.lineWidth = r * 0.014; x.beginPath(); for (let i = 0; i < 150; i++) { const w = i * 0.16, q = r * (0.06 + i * 0.0022); x.lineTo(Math.cos(w) * q, Math.sin(w) * q); } x.stroke(); x.fillStyle = INK; x.beginPath(); x.moveTo(-r * 0.035, 0); x.lineTo(0, -r * 1.05); x.lineTo(r * 0.035, 0); x.fill(); x.fillStyle = '#d3225b'; x.beginPath(); x.arc(0, 0, r * 0.07, 0, 7); x.fill(); x.restore();
  }

  // ---------- Kundenuhren ----------
  function gitter() {
    let sum = 0; $('gitter').innerHTML = AUFGABEN.map((A, i) => { const s = P.sterne[i] || 0; sum += s; return `<button data-nr="${i}" aria-label="Uhr ${i + 1}, ${A.kunde}, ${s} Sterne"><b>${i + 1}</b><span>${[1, 2, 3].map(n => `<i class="${n <= s ? 'an' : ''}">★</i>`).join('')}</span></button>`; }).join(''); $('sterne').textContent = `Knobeln für einen allein, ${sum} von ${AUFGABEN.length * 3} Sternen`;
  }
  function aufgabe(nr) { S.modus = 'aufgabe'; S.nr = nr; S.A = AUFGABEN[nr]; S.G = R.auspacken(S.A); S.uhr = []; S.versuch = 0; S.phase = 'bau'; S.teil = 'trieb'; S.geist = S.weg = S.klemmt = S.falsch = null; B.flug = []; B.texte = []; farbe(0); $('kopf').hidden = $('unten').hidden = false; zeig(null); $('leiste').className = ''; $('leiste').innerHTML = `<div class="titel"><b>Uhr ${nr + 1}: ${S.A.kunde}</b><span>„${S.A.wort}“</span></div>`; S.L = { dir: new Int8Array(R.N) }; S.th = 0; bauUnten(); masse(); }
  const teile = () => S.G.wer.filter(w => w >= 0).length, raeder = () => S.G.typ.filter((t, i) => t === R.RAD && S.G.wer[i] >= 0).length;
  function bauUnten(text) {
    const A = S.A, u = $('unten'), r = A.rad - raeder(), n = teile(), aus = S.phase !== 'bau';
    u.innerHTML = `<div class="zeile"><b>${mz(n, 'Teil', 'Teile')}, drei Sterne bis ${A.ziel}</b><span>${text || 'Tippen setzt ein Teil, noch einmal tippen nimmt es weg.'}</span></div><div class="werk zweier"><button data-t="trieb" role="radio" aria-checked="${S.teil === 'trieb'}"${aus ? ' disabled' : ''}><i></i><span>Trieb</span></button><button data-t="rad" role="radio" aria-checked="${S.teil === 'rad'}"${aus || !A.rad ? ' disabled' : ''}><i></i><span>Rad ×${r}</span></button></div>
      <div class="tun"><button data-leer${aus || !n ? ' disabled' : ''}>Alles raus</button><button class="haupt" data-auf${n && !aus || S.phase === 'befund' ? '' : ' disabled'}>${S.phase === 'befund' ? 'Weiterbauen' : 'Aufziehen'}</button></div>`;
    const b = u.querySelectorAll('.werk i'); b[0].append(B.knopfbild(R.TRIEB, -1)); b[1].append(B.knopfbild(R.RAD, -1));
  }
  function bauTipp(x, y) {
    if (S.phase === 'befund') return zurueckbauen(); if (S.phase !== 'bau') return; const G = S.G;
    const da = R.P.map(p => p.id).filter(i => G.wer[i] >= 0), treff = da.find(i => { const o = B.ort(i); return Math.hypot(o.x - x, o.y - y) < R.RADIUS[G.typ[i]] * B.p; });
    if (treff !== undefined) { B.wegfliegen(G, [treff], true); G.typ[treff] = R.LEER; G.wer[treff] = -1; Ton.tipp(); return bauUnten(); }
    const id = B.naechster(x, y, R.P.map(p => p.id), 0.6); if (id < 0) return; if (S.teil === 'rad' && raeder() >= S.A.rad) return sag('Kein Rad mehr übrig');
    if (!R.platz(G, id, typ())) return sag(G.typ[id] === R.SCHRAUBE ? 'Da sitzt eine Schraube' : G.typ[id] === R.WEG ? 'Hier ist kein Zapfen' : 'Da ist kein Platz', 1300); G.typ[id] = typ(); G.wer[id] = 9; Ton.sitzt(); bauUnten();
  }
  function aufziehen() {
    S.phase = 'laeuft'; S.versuch++; bauUnten('Die Feder wird gespannt …'); Ton.aufziehen(); nach(800, () => {
      const e = R.pruefen(S.G), namen = l => l.map(k => R.KOMP[k.art]).join(', '); S.L = e.L;
      if (e.klemmt) { S.klemmt = e.klemmt; S.L = { dir: new Int8Array(R.N) }; Ton.klemmt(); S.phase = 'befund'; return bauUnten('Klemmt! Die zwei roten wollen gleich herum drehen, Nachbarn müssen aber gegeneinander.'); }
      nach(1500, () => { if (!e.gut) { Ton.verkehrt(); S.falsch = [...e.falsch, ...e.steht].map(k => k.id); S.phase = 'befund'; return bauUnten([e.falsch.length ? 'Verkehrt herum: ' + namen(e.falsch) + '.' : '', e.steht.length ? 'Steht still: ' + namen(e.steht) + '.' : ''].join(' ')); } geschafft(); });
    });
  }
  function zurueckbauen() { S.phase = 'bau'; S.klemmt = S.falsch = null; S.L = { dir: new Int8Array(R.N) }; S.th = 0; bauUnten(); }
  function geschafft() {
    const n = teile(), st = n <= S.A.ziel ? 3 : n <= S.A.ziel + 2 ? 2 : 1; P.sterne[S.nr] = Math.max(P.sterne[S.nr] || 0, st); merk(); S.G.komp.forEach((k, i) => nach(i * 750, () => { Ton.werk(k.art); B.text(k.id, R.KOMP[k.art], '#fff'); }));
    nach(S.G.komp.length * 750 + 700, () => { const letzte = S.nr === AUFGABEN.length - 1; karte('Sie läuft!', `${mz(n, 'Teil', 'Teile')}${S.versuch === 1 ? ', auf Anhieb richtig' : `, ${S.versuch} Mal aufgezogen`}. ${n < S.A.ziel ? 'So wenige hat nicht einmal der Meister gebraucht!' : st < 3 ? `Es geht auch mit ${S.A.ziel}.` : ''}`, `<div class="sterne">${[1, 2, 3].map(i => `<i class="${i <= st ? 'an' : ''}">★</i>`).join('')}</div>`, letzte ? 'Alle Uhren' : 'Nächste Uhr', () => letzte ? liste() : aufgabe(S.nr + 1)); if (st < 3) $('tafel').insertAdjacentHTML('beforeend', '<button class="klein" id="kNochmal">Diese noch einmal</button>'), $('kNochmal').onclick = () => aufgabe(S.nr); });
  }
  function liste() { S.modus = 'menue'; S.uhr = []; $('kopf').hidden = $('unten').hidden = true; gitter(); zeig('aufgaben'); }

  // ---------- Bedienung ----------
  $('unten').onclick = e => {
    const k = e.target.closest('button'); if (!k || k.disabled || S.halt) return; const d = k.dataset; Ton.an();
    if (S.modus === 'aufgabe') { if (d.t) { S.teil = d.t; Ton.tipp(); bauUnten(); } else if ('leer' in d) { B.wegfliegen(S.G, R.P.map(p => p.id).filter(i => S.G.wer[i] >= 0), true); S.G = R.auspacken(S.A); bauUnten(); } else if ('auf' in d) S.phase === 'befund' ? zurueckbauen() : aufziehen(); return; }
    if ('lupe' in d) { S.pfeile = !S.pfeile; Ton.tipp(); return unten(); } if (S.phase !== 'wahl') return;
    if (d.t) { S.teil = d.t; Ton.tipp(); const g = S.geist; S.geist = null; if (g && !g.ziehen && d.t !== 'pinzette' && R.stellen(S.G, typ(), S.L).includes(g.id)) S.geist = { id: g.id, t: typ(), rubin: d.t === 'rubin' ? 1 : 0, wer: S.cur }; unten(); }
    else if ('fertig' in d) { if (!S.gesetzt) S.passt++; S.phase = 'laeuft'; zugEnde(); } else if ('setz' in d) einsetzen();
  };
  let zieht = false; const can = $('bild');
  function zielen(x, y) {
    if (S.modus !== 'runde' || S.phase !== 'wahl' || S.halt || S.gesetzt >= grenze()) return; let g = null;
    if (S.teil === 'pinzette') { const id = B.naechster(x, y, R.greifbar(S.G), 1.2); if (id >= 0) g = { id, ziehen: 1 }; } else { const id = B.naechster(x, y, stellen(), 0.9); if (id >= 0) g = { id, t: typ(), rubin: S.teil === 'rubin' ? 1 : 0, wer: S.cur }; }
    if (g && (!S.geist || S.geist.id !== g.id)) { S.geist = g; Ton.tipp(); unten(); }
  }
  can.addEventListener('pointerdown', e => { Ton.an(); if (S.modus === 'aufgabe') return !S.halt && bauTipp(e.clientX, e.clientY); zieht = true; zielen(e.clientX, e.clientY); }); can.addEventListener('pointermove', e => { if (zieht) zielen(e.clientX, e.clientY); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { zieht = false; });
  for (const n of ['touchstart', 'touchmove']) can.addEventListener(n, e => e.preventDefault(), { passive: false });

  // ---------- Menü ----------
  function wahl(el, liste, wert, fn) { $(el).innerHTML = liste.map(([v, t]) => `<button role="radio" data-n="${v}" aria-checked="${v === wert}">${t}</button>`).join(''); $(el).onclick = e => { const k = e.target.closest('button'); if (k) { Ton.an(); Ton.tipp(); fn(liste.find(q => String(q[0]) === k.dataset.n)[0]); merk(); menueBild(); } }; }
  function menueBild() {
    wahl('leute', [[-1, '1 Bot'], [-2, '2 Bots'], [-3, '3 Bots'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], P.leute, v => { P.leute = v; }); wahl('stufe', [['leicht', 'Lehrling'], ['mittel', 'Geselle'], ['schwer', 'Meister']], P.stufe, v => { P.stufe = v; }); $('stufe').hidden = P.leute > 0;
    wahl('uhren', [[1, '1 Uhr'], [2, '2 Uhren'], [3, '3 Uhren']], P.uhren, v => { P.uhren = v; }); $('kLauf').hidden = !P.lauf; gitter();
  }
  function menue() { S.modus = 'menue'; S.uhr = []; probe = null; S.G = S.L = null; $('kopf').hidden = $('unten').hidden = true; if (window.Gangspiel) Gangspiel.aus(); menueBild(); zeig('menue'); }
  const HILFE = {
    runde: `<h2>So geht’s</h2><ul><li><b>Ein Uhrwerk für alle.</b> Das große Rad mit der blauen Feder treibt alles an. Setz reihum Teile so ein, dass sie etwas berühren, das sich schon dreht.</li><li><b>Trieb und Rad:</b> Das kleine heißt Trieb und greift in alles. Das große Rad greift nur in Triebe, spart aber Weg.</li><li><b>Nachbarn drehen sich gegeneinander.</b> Berührt dein Teil zwei, die verschieden herum laufen, klemmt es: 1 Punkt weg. Die Lupe zeigt alle Drehrichtungen.</li><li><b>Komplikationen</b> heißen bei Uhrmachern die Extras wie Mond oder Kuckuck. Der Pfeil darauf zeigt, wie herum sie laufen müssen: Dunkle rechtsherum, weiße linksherum. Wer sie anschließt, bekommt die Zahl darauf. Verkehrt herum kostet 3.</li><li><b>Kraftweg:</b> Jedes Teil auf dem Weg dorthin bringt seinem Besitzer 1 Punkt, ein Rubin 2.</li><li><b>Noch eins?</b> Du darfst bis zu fünf Teile setzen. Ab dem zweiten brauchst du eine ruhige Hand. Rutschst du ab, ist der ganze Zug weg.</li><li><b>Pinzette:</b> Einmal pro Uhr ziehst du ein Teil heraus, Rubine sitzen fest.</li></ul>`,
    gang: `<h2>Gangprobe</h2><ul><li><b>Jeder stellt eine Uhr ein,</b> die schlecht läuft. Wer am Ende am wenigsten danebenliegt, gewinnt.</li><li><b>Die Zeitwaage</b> hört das Ticken und druckt Punkte. Steigen die Linien, geht die Uhr vor. Zwei getrennte Linien heißen: Tick und Tack sind ungleich lang, das ist der Abfall.</li><li><b>Rücker</b> stellt den Gang. <b>Klötzchenträger</b> stellt den Abfall, schiebt aber den Rücker ein Stück mit.</li><li><b>Ziehen, loslassen, ablesen.</b> Die Hebel haften, bevor sie rutschen. Du hast 7 Griffe pro Uhr.</li><li><b>Die Lage zählt.</b> Manche Uhren gehen liegend anders als hängend. Gewertet wird beides.</li><li><b>Magnetisch?</b> Entmagnetisieren ist gratis, wenn es nötig war. Sonst kostet es einen Griff.</li></ul>`,
  };
  let nachHilfe = null; function hilfe(was, fn) { $('hilfeText').innerHTML = HILFE[was]; nachHilfe = fn; zeig('hilfe'); $('hilfe').scrollTop = 0; } const erst = (was, fn) => { if (P.hilfe[was]) return fn(); P.hilfe[was] = true; merk(); hilfe(was, fn); };
  $('kHilfeZu').onclick = () => { Ton.an(); const f = nachHilfe; nachHilfe = null; f(); };
  $('kHilfe').onclick = () => hilfe('runde', () => hilfe('gang', menue)); $('kLos').onclick = () => { Ton.an(); erst('runde', () => { S.anzahl = P.uhren; start(); }); }; $('kLauf').onclick = () => { Ton.an(); Object.assign(S, JSON.parse(JSON.stringify(P.lauf)), { modus: 'runde' }); los(); };
  $('kGang').onclick = () => { Ton.an(); erst('gang', () => Gangspiel.start()); }; $('kAufgaben').onclick = () => { Ton.an(); liste(); }; $('kZurueck').onclick = menue; $('gitter').onclick = e => { const k = e.target.closest('button'); if (k) { Ton.an(); aufgabe(Number(k.dataset.nr)); } }; $('kAnders').onclick = menue;
  for (const k of document.querySelectorAll('[data-heim]')) k.onclick = () => Bande.home();
  let vorher = null; const spielt = () => ['runde', 'aufgabe', 'gang'].includes(S.modus);
  function pause(an) { if (an === S.halt || (an && !spielt())) return; if (an) { const l = document.querySelector('.lage.da'); vorher = l && l.id; S.halt = true; $('kTon').textContent = Ton.stumm ? 'Ton an' : 'Ton aus'; $('kRegeln').hidden = S.modus === 'aufgabe'; zeig('pause'); } else { S.halt = false; zeig(vorher); } }
  $('kPause').onclick = () => pause(true); $('kWeiterspielen').onclick = () => pause(false); $('kMenue').onclick = () => { S.halt = false; menue(); }; $('kTon').onclick = () => { Ton.an(); Ton.um(); $('kTon').textContent = Ton.stumm ? 'Ton an' : 'Ton aus'; }; $('kRegeln').onclick = () => hilfe(S.modus === 'gang' ? 'gang' : 'runde', () => zeig('pause'));
  Bande.onPause(q => { Ton.ruhe(q); S.app = q; }); document.addEventListener('visibilitychange', () => { Ton.ruhe(document.hidden); });
  addEventListener('resize', () => { if (spielt()) masse(); else B.groesse(); if (S.modus === 'gang') Gangspiel.masse(); if (probe) { const k = $('unruh'); k.width = k.offsetWidth * 3; k.height = k.offsetHeight * 3; } });

  let alt = 0, takt = 0; function bild(jetzt) {
    requestAnimationFrame(bild); const dt = Math.min(0.05, (jetzt - alt) / 1000) * S.tempo; alt = jetzt; if (S.halt || S.app) return; S.t += dt;
    for (const u of S.uhr) u.ms -= dt * 1000; const reif = S.uhr.filter(u => u.ms <= 0); S.uhr = S.uhr.filter(u => u.ms > 0); for (const u of reif) u.fn(); if (probe) handBild(dt); if (S.modus === 'gang') return Gangspiel.bild(dt, jetzt);
    if (!S.G || !S.L || S.modus === 'menue') return; const steht = S.klemmt || (S.modus === 'aufgabe' && S.phase === 'bau'); if (!steht) { S.th += dt * 0.95 * (1 - 0.75 * Math.cos(S.t * Math.PI * 4)); const h = Math.floor(S.t * 2); if (h !== takt && !probe) { takt = h; if (S.modus === 'runde' && S.phase !== 'ende' || S.phase === 'befund') Ton.tick(h % 2, 0.05); } } S.wegT += dt;
    B.zeichne({ G: S.G, L: S.L, th: S.th, geist: S.geist, stellen: S.geist ? null : S.modus === 'runde' && S.gesetzt < grenze() ? stellen() : null, greifbar: S.modus === 'runde' && S.phase === 'wahl' && S.teil === 'pinzette' && !S.geist ? R.greifbar(S.G) : null, farbe: B.farben[S.cur], pfeile: S.pfeile && S.modus === 'runde' || S.phase === 'befund', weg: S.weg, wegT: S.wegT, klemmt: S.klemmt, falsch: S.falsch, raetsel: S.modus === 'aufgabe' }, dt, jetzt);
  }
  window.Spiel = Object.assign(S, { P, merk, zeig, sag, karte, farbe, besetzung, leiste, tafel, sieger, istDran, nach, menue, masse, zahl });
  menue(); B.groesse(); document.fonts.ready.then(() => requestAnimationFrame(bild));
})();
