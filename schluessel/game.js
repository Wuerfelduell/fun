/* Ablauf und Oberfläche von Schlüsselreiz */
(() => {
  const $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt'), R = Regeln;
  const TEMPO = window.TEMPO || 1, FARBEN = Bande.colors, NAMEN = Bande.names, HELL = ['#fff', '#fff', '#2b1f3a', '#2b1f3a', '#2b1f3a', '#2b1f3a'];
  const STRICH = 74; // so weit muss der Finger für eine Stufe reiben
  const lies = (k, x) => { try { return JSON.parse(localStorage.getItem(k)) || x; } catch (e) { return x; } }, merke = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* dann eben nicht */ } };
  const buch = { ton: true, hilfe: true, gelesen: false, sterne: {}, tage: {}, bots: {}, stufe: 'geselle', ...lies('schluesselreiz.buch', {}) }; const sichere = () => merke('schluesselreiz.buch', buch);
  const PARTIE = 'schluesselreiz.partie';
  let leute = Bande.players || buch.leute || 2, S = null, kerbe = -1, frage = null, laeuft = false, lauf = 0, pause = false, sage = '', weg = 0, sperreBis = 0;
  Ton.setze(buch.ton); addEventListener('pointerdown', Ton.wecke, true); Bande.onPause((p) => { pause = p; });

  const warte = async (ms) => { const l = lauf; await new Promise((r) => setTimeout(r, ms * TEMPO)); while (pause) await new Promise((r) => setTimeout(r, 120)); if (l !== lauf) throw 'abgebrochen'; };
  const start = (f) => { laeuft = true; const l = lauf; f().catch((e) => { if (e !== 'abgebrochen') throw e; }).finally(() => { if (l === lauf) laeuft = false; }); };
  const kunde = () => Kunden.finde(S.kunde), wer = () => S.leute[S.dran], sichern = () => merke(PARTIE, S);
  const mensch = () => !wer().bot;
  const knopf = (t, text, { k = '', art = '', aus = false } = {}) => `<button data-t="${t}" data-k="${k}" class="${art}"${aus ? ' disabled' : ''}>${text}</button>`;
  const marke = (platz, bot) => `<svg viewBox="0 0 30 24" aria-hidden="true">${bot ? '<path d="M8 8h5v6H8zM17 8h5v6h-5z" fill="currentColor"/><path d="M10 19h10" stroke="currentColor" stroke-width="2.600"/>' : '<circle cx="10" cy="10" r="2.800" fill="currentColor"/><circle cx="20" cy="10" r="2.800" fill="currentColor"/><path d="M9 16q6 6 12 0" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>'}</svg>`;
  const stil = (p) => `--f:${FARBEN[p]};--s:${HELL[p]}`;
  const sterne = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'voll' : ''}"></i>`).join('')}</span>`;
  const mehrzahl = (n, a, b) => `${n} ${n === 1 ? a : b}`;

  /* ---------- Menü ---------- */
  function menue() {
    lauf++; laeuft = false; S = null; document.body.className = 'im-menue'; blatt.hidden = true; const alt = lies(PARTIE, null), h = Auftraege.heute(), offen = Object.keys(buch.sterne).length;
    const bmax = Math.min(3, 6 - leute), bots = Math.max(leute === 1 ? 1 : 0, Math.min(bmax, buch.bots[leute] ?? (leute === 1 ? 2 : 0)));
    app.innerHTML = `<div class="menue"><header><button data-t="heim" class="rund" aria-label="Zurück zur Spielauswahl">‹</button><h1>Schlüssel&shy;reiz</h1><button data-t="regeln" class="rund" aria-label="So geht’s">?</button></header>
      ${Bild.titelbild()}<p class="lead">Alle feilen am selben Schlüssel. Wegfeilen geht immer. Dranfeilen nie.</p>
      ${alt ? `<div class="karte weiter">${knopf('weiter', 'Weiterspielen', { art: 'haupt' })}<span>${alt.art === 'wett' ? `Wettfeilen, Kunde ${alt.runde + 1} von ${alt.kunden.length}` : `Notdienst, ${Kunden.finde(alt.kunde).name}`}</span></div>` : ''}
      <div class="karte wieviele"><span>Leute am Handy</span><div class="wahl">${[1, 2, 3, 4, 5, 6].map((n) => knopf('leute', n, { k: n, art: n === leute ? 'an' : '' })).join('')}</div></div>
      <section class="karte"><h2>Wettfeilen</h2><p>Jeder für sich. Wer die Kerbe trifft, kassiert.</p>
        ${bmax ? `<div class="zeile"><span>Computer dazu</span><div class="wahl">${[0, 1, 2, 3].filter((n) => n <= bmax && (leute > 1 || n)).map((n) => knopf('bots', n, { k: n, art: n === bots ? 'an' : '' })).join('')}</div></div>` : ''}
        ${bots ? `<div class="zeile"><span>Sie spielen wie</span><div class="wahl wort">${[['lehrling', 'Lehrling'], ['geselle', 'Geselle'], ['meister', 'Meister']].map(([k, t]) => knopf('stufe', t, { k, art: buch.stufe === k ? 'an' : '' })).join('')}</div></div>` : ''}
        ${knopf('wett', 'Losfeilen', { art: 'haupt' })}</section>
      <section class="karte"><h2>Notdienst</h2><p>${leute === 1 ? 'Allein' : 'Alle zusammen'} gegen die Ungeduld der Kunden.</p>
        <button data-t="auftrag" data-k="tag" class="tag"><span class="kopfbild">${Bild.kopf(h.auftrag.kunde, 0)}</span><span><b>Auftrag des Tages</b>${Kunden.finde(h.auftrag.kunde).name}</span>${sterne(buch.tage[h.nr] || 0)}</button>
        <div class="brett">${Auftraege.LISTE.map((a, i) => { const zu = i > offen + 1; return `<button data-t="auftrag" data-k="${i}" class="haken" ${zu ? 'disabled' : ''} aria-label="Auftrag ${i + 1}: ${Kunden.finde(a.kunde).name}"><b>${i + 1}</b><span class="kopfbild">${Bild.kopf(a.kunde, zu ? 1 : 0)}</span>${sterne(buch.sterne[i] || 0)}</button>`; }).join('')}</div></section>
      <section class="karte"><h2>Einstellungen</h2>
        <button data-t="schalter" data-k="ton" class="schalter${buch.ton ? ' an' : ''}" aria-pressed="${buch.ton}"><span>Ton</span><i></i></button>
        <button data-t="schalter" data-k="hilfe" class="schalter${buch.hilfe ? ' an' : ''}" aria-pressed="${buch.hilfe}"><span>Merkpunkte: zeigen, welche Stufen nach den Proben noch gehen</span><i></i></button></section></div>`;
    app._bots = bots;
  }
  const spieler = (bots = 0) => Array.from({ length: leute + bots }, (_, i) => ({ platz: i, name: NAMEN[i], bot: i >= leute }));
  const saat = () => Math.floor(Math.random() * 2 ** 31);
  function neuesWett(bots, vorher) {
    const n = leute + bots, runden = n >= 5 ? 3 : 4, ids = Kunden.LISTE.map((k) => k.id), l = []; if (!buch.gespielt) l.push('tropf');
    while (l.length < runden) { const k = ids[Math.floor(Math.random() * ids.length)]; if (!l.includes(k) && (!vorher || !vorher.includes(k) || Math.random() < 0.15)) l.push(k); }
    buch.gespielt = true; sichere(); S = R.partie(spieler(bots), l, saat()); beginne();
  }
  function neuerDienst(k) {
    const tag = k === 'tag' ? Auftraege.heute() : null, a = tag ? tag.auftrag : Auftraege.LISTE[k];
    S = R.dienst(spieler(), a, tag ? tag.saat : saat()); S.nr = tag ? 'tag' : +k; S.tag = tag ? tag.nr : 0; S.ziel = a.ziel; beginne();
  }
  function beginne() { lauf++; laeuft = false; blatt.hidden = true; kerbe = -1; frage = null; sage = ''; document.body.className = 'im-spiel'; sichern(); if (!buch.gelesen) { zeichne(); regeln(); } else ankunft(); }
  function ankunft() { zeichne(); if (S.ende || S.offen) return schluss(); Ton.spiel('dran'); if (!mensch()) start(botZug); }

  /* ---------- Spielbild ---------- */
  const laune = () => { if (S.art === 'wett') return Math.min(3, 1 + Math.floor(S.gummis * 0.7 + S.zuege / 12)); const r = S.versuche / S.von; return r > 0.7 ? 0 : r > 0.45 ? 1 : r > 0.2 ? 2 : 3; };
  const werkText = { hoer: ['Hörrohr', 'Verrät, ob an der gewählten Kerbe noch höchstens 2 Stufen fehlen oder mehr.'], kaffee: ['Kaffee', 'Nach dieser Probe bist du gleich noch einmal dran.'], gold: ['Goldfeile', 'Trifft diese Probe, zählt sie doppelt.'], zinn: ['Lötzinn', 'Macht aus einem Kaugummi wieder eine saubere Kerbe.'] };
  const wText = (w) => (w === 'kaffee' && S.art === 'dienst' ? 'Der Kunde trinkt Kaffee: Die nächste Probe kostet keine Geduld.' : werkText[w][1]);
  function ansage() {
    if (sage) return sage; const w = wer(), ich = S.leute.length > 1 ? `<b>${w.name}</b>: ` : '';
    if (frage) return `<b>${werkText[frage][0]}</b>: ${frage === 'hoer' && kerbe < 0 ? 'Erst eine Kerbe antippen, dann horchen.' : wText(frage)}`;
    if (S.arbeit) { const p = R.wert(S, kerbe, S.feil[kerbe] - S.arbeit.von); return ich + (S.art === 'wett' ? `Ein Klick bringt jetzt <b>${p}</b>, zu tief kostet ${R.STRAFE}.` : S.feil[kerbe] >= R.T ? 'Tiefer geht es nicht.' : 'Noch eine Stufe, oder probieren?'); }
    if (kerbe >= 0) return ich + `Auf Kerbe ${kerbe + 1} hin und her reiben.`;
    return ich + 'Such dir eine Kerbe aus.';
  }
  function zeichne() {
    const k = kunde(), w = wer(), regel = k.regel && !(k.nurWett && S.art === 'dienst') ? k.regel : '', kasten = R.kasten(S), ruhig = !laeuft && mensch(), viele = S.leute.length;
    const titel = S.art === 'wett' ? `Kunde ${S.runde + 1} von ${S.kunden.length}` : S.nr === 'tag' ? 'Auftrag des Tages' : `Auftrag ${S.nr + 1}`;
    app.innerHTML = `<div class="spiel" style="${stil(w.platz)}"><div class="links"><header class="kopf"><button data-t="pause" class="rund" aria-label="Menü">☰</button><b>${titel}</b><button data-t="regeln" class="rund" aria-label="So geht’s">?</button></header>
      ${viele > 1 || S.art === 'wett' ? `<div class="leiste n${viele}">${S.leute.map((l, i) => `<div class="tag-p${i === S.dran ? ' dran' : ''}" style="${stil(l.platz)}" data-p="${i}">${marke(l.platz, l.bot)}<b>${S.art === 'wett' ? l.punkte : l.klicks}</b><small>${l.name}</small></div>`).join('')}</div>` : ''}
      <div class="buehne">${Bild.szene(S.kunde, { laune: laune() })}<div class="blase${S.hinweise.length > 3 ? ' viel' : ''}"><b>${k.name}</b><ul>${S.hinweise.map((h) => `<li>${R.hinweisText(h)}</li>`).join('')}</ul>${S.hinweise.length ? '' : `<p>${k.spruch}</p>`}${regel ? `<p class="regel">${regel}</p>` : S.hinweise.length < 3 ? `<p class="spruch">„${k.spruch}“</p>` : ''}</div>
      ${S.art === 'dienst' ? `<div class="geduld"><span>Geduld <b>${S.versuche}</b></span><span class="kau">${Array.from({ length: R.GUMMI + 1 }, (_, i) => `<i class="${i < S.gummis ? 'weg' : ''}"></i>`).join('')}</span></div>` : ''}</div></div>
      <div class="rechts"><div class="bank"><span class="norm${S.norm === 2 ? '' : ' anders'}">Nachbarn: höchstens <b>${S.norm}</b> ${S.norm === 1 ? 'Stufe' : 'Stufen'} Unterschied</span>${Bild.schluessel(S, { kerbe, farben: S.leute.map((l) => FARBEN[l.platz]), hilfe: buch.hilfe ? R.moeglich(S) : null })}<div class="ruf" aria-live="polite"></div></div>
      <div class="tun"><p class="sage">${ansage()}</p><div class="knoepfe">${frage ? knopf('lass', 'Doch nicht') + knopf('nimm', 'Einsetzen', { art: 'haupt', aus: !ruhig || !R.kannWerk(S, frage, frage === 'hoer' ? kerbe : -1) || (frage === 'hoer' && kerbe < 0) })
        : (S.art === 'wett' ? R.WERK : R.WERK_DIENST.filter((x) => kasten[x] || S.werkVon?.[x])).map((x) => `<button data-t="werk" data-k="${x}" class="werk${(x === 'kaffee' && S.kaffee) || (x === 'gold' && S.goldfeile) ? ' aktiv' : ''}" aria-label="${werkText[x][0]}, ${kasten[x]} übrig" ${ruhig && R.kannWerk(S, x) && !(x === 'hoer' && S.arbeit) ? '' : 'disabled'}>${Bild.werkbild(x)}${kasten[x] > 1 ? `<em>${kasten[x]}</em>` : ''}</button>`).join('')
        + knopf('feile', 'Feilen', { aus: !ruhig || kerbe < 0 || S.feil[kerbe] >= R.T }) + knopf('probe', 'Probieren', { art: 'haupt', aus: !ruhig || !S.arbeit })}</div></div></div></div>`;
  }
  function ruf(text, art) { const r = $('.ruf'); if (!r) return; r.className = 'ruf zeig ' + art; r.textContent = text; }

  /* ---------- Feilen und Probieren ---------- */
  const ort = (i) => { const s = $('.schluessel'), m = s.getScreenCTM(), p = new DOMPoint(Bild.mass(S.n).x(i), Bild.OBEN + S.feil[i] * Bild.STUFE).matrixTransform(m); return [p.x, p.y]; };
  function spaene(i, n = 9) {
    const [x, y] = ort(i); for (let j = 0; j < n; j++) { const s = document.createElement('i'); s.className = 'span'; s.style.cssText = `left:${x}px;top:${y}px;background:${S.rost.includes(i) ? '#8a4522' : j % 2 ? '#c98f22' : '#ffd766'}`; document.body.append(s); const w = (Math.random() - 0.5) * 90; s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${w / 2}px,-${15 + Math.random() * 25}px) rotate(200deg)`, opacity: 1, offset: 0.35 }, { transform: `translate(${w}px,${60 + Math.random() * 50}px) rotate(600deg)`, opacity: 0 }], { duration: 650, easing: 'ease-in' }).onfinish = () => s.remove(); }
  }
  function feilbild(i, versatz) { const f = $('#feile'); if (!f || i < 0) return; const { x } = Bild.mass(S.n); f.setAttribute('visibility', 'visible'); f.setAttribute('transform', `translate(${x(i)} ${Bild.OBEN + S.feil[i] * Bild.STUFE + versatz}) rotate(12)`); }
  function stufe(i) {
    const n = R.feile(S, i); if (!n) return 0; kerbe = i; sage = ''; Ton.spiel(n > 1 ? 'broesel' : 'stufe'); if (navigator.vibrate) try { navigator.vibrate(n > 1 ? 40 : 12); } catch (e) { /* egal */ }
    sichern(); zeichne(); spaene(i, 8 * n); if (n > 1) ruf('Bröselt!', 'schlecht'); return n;
  }
  async function probiere() {
    const i = S.arbeit.i, vorher = S.dran, e = R.probiere(S), w = S.leute[vorher]; sichern(); frage = null;
    const b = $('.bart'); $('#feile')?.setAttribute('visibility', 'hidden'); for (const x of app.querySelectorAll('.tun button')) x.disabled = true;
    Ton.spiel('rein'); const hoch = b.animate([{ transform: 'none' }, { transform: 'translateY(-19px)' }], { duration: 260 * TEMPO, fill: 'forwards', easing: 'ease-in' }); await warte(320);
    const f = app.querySelector(`.fenster[data-i="${i}"]`); f.animate([0, -3, 3, -3, 3, 0].map((x) => ({ transform: `translate(${x}px,${e.art === 'flach' ? -2 : 0}px)` })), { duration: 300 * TEMPO }); await warte(e.art === 'flach' ? 60 : 260);
    Ton.spiel(e.art); if (e.art !== 'flach') { kerbe = -1; } const wett = S.art === 'wett';
    ruf(e.art === 'klick' ? (wett ? `Klick! +${e.punkte}` : 'Klick!') : e.art === 'tief' ? (wett ? `Zu tief! −${R.STRAFE}` : 'Zu tief!') : 'Klemmt noch', e.art === 'klick' ? 'gut' : e.art === 'tief' ? 'schlecht' : 'mittel');
    if (e.art !== 'flach') { // Fenster auf: Der Stift zeigt sich
      const neu = document.createElement('div'); neu.innerHTML = Bild.schluessel(S, { farben: S.leute.map((l) => FARBEN[l.platz]) }); const g = neu.querySelector(`.fenster[data-i="${i}"]`); f.innerHTML = g.innerHTML; f.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${e.art === 'klick' ? -7 : 5}px)` }, { transform: 'none' }], { duration: 320 * TEMPO });
    }
    await warte(wer().bot && w.bot ? 750 : 950); hoch.cancel();
    if (S.offen || S.ende) { kerbe = -1; return S.offen ? oeffne() : (zeichne(), schluss()); }
    kerbe = -1; sage = e.nochmal ? `<b>${w.name}</b> hatte Kaffee und darf gleich noch einmal.` : ''; if (S.katze >= 0 && S.katze === i) Ton.spiel('miau'); else if (S.dran !== vorher) Ton.spiel('dran');
    laeuft = false; zeichne(); if (!mensch()) { laeuft = true; zeichne(); await botZug(); }
  }
  async function oeffne() {
    zeichne(); sage = ''; ruf('Tür auf!', 'gut'); $('.bart').animate([{ transform: 'translateY(-19px)' }, { transform: 'translateY(-19px) scaleY(.2)' }, { transform: 'translateY(-19px)' }], { duration: 700 * TEMPO }); await warte(450);
    Ton.spiel('tuer'); const alt = $('.szene'), h = document.createElement('div'); h.innerHTML = Bild.szene(S.kunde, { laune: 0, auf: 1 }); alt.replaceWith(h.firstChild); await warte(1300); schluss();
  }
  async function botZug() {
    for (;;) {
      if (S.ende || S.offen || mensch()) return; const w = wer(); sage = `<b>${w.name}</b> überlegt …`; zeichne(); await warte(600);
      let z = R.botZug(S, buch.stufe); kerbe = z.i;
      if (z.hoer) { setzEin('hoer', z.i); zeichne(); ruf(sage.includes('höchstens') ? 'Nah dran' : 'Noch weit', 'mittel'); await warte(1500); z = R.botZug(S, buch.stufe); kerbe = z.i; }
      for (const q of ['gold', 'kaffee']) if (z[q]) { setzEin(q); zeichne(); await warte(900); }
      sage = `<b>${w.name}</b> feilt an Kerbe ${z.i + 1}.`; zeichne(); await warte(350);
      while (S.feil[z.i] < z.d) { for (const v of [-6, 8, -4, 6]) { feilbild(z.i, v); await warte(60); } const t = sage; stufe(z.i); sage = t; $('.sage').innerHTML = t; feilbild(z.i, 0); await warte(200); }
      await warte(250); return probiere();
    }
  }
  function setzEin(w, i = -1) { const wn = wer().name, e = R.werk(S, w, i); if (!e) return; Ton.spiel(w); sichern(); sage = w === 'hoer' ? `Kerbe ${i + 1}: Da fehlen noch <b>${e.nah ? 'höchstens 2 Stufen' : 'mindestens 3 Stufen'}</b>.` : w === 'kaffee' ? (S.art === 'dienst' ? 'Der Kunde schlürft. Die nächste Probe ist gratis.' : `<b>${wn}</b> kippt einen Kaffee und kommt danach noch einmal dran.`) : w === 'gold' ? `<b>${wn}</b> nimmt die Goldfeile: Ein Klick zählt doppelt.` : 'Sauber verlötet. Der Kaugummi ist weg.'; }

  /* Finger auf dem Schlüssel: antippen wählt, reiben feilt */
  let halt = null;
  const kerbeBei = (ev) => { const s = $('.schluessel'); if (!s) return -1; const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(s.getScreenCTM().inverse()), { p: b } = Bild.mass(S.n), i = Math.floor((p.x - 58) / b); return p.y > 4 && p.y < 240 && i >= 0 && i < S.n ? i : -1; };
  app.addEventListener('pointerdown', (ev) => {
    if (!S || laeuft || S.ende || S.offen || !mensch() || !ev.target.closest('.bank')) return; const i = kerbeBei(ev); if (i < 0) return;
    const z = R.sperre(S, i);
    if (z) { sage = z === 'arbeit' ? `Du feilst gerade an Kerbe ${S.arbeit.i + 1}. Erst probieren.` : z === 'eis' ? 'Zugefroren. Erst muss eine Kerbe daneben sitzen.' : z === 'katze' ? 'Da liegt Minka. Sie steht erst auf, wenn woanders gefeilt wird.' : 'Die Kerbe ist fertig.'; if (z === 'katze') Ton.spiel('miau'); else Ton.spiel('tipp'); $('.sage').innerHTML = sage; sage = ''; if (z !== 'arbeit') return; }
    else if (i !== kerbe) { kerbe = i; sage = ''; Ton.spiel('tipp'); zeichne(); }
    halt = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, i: z === 'arbeit' ? -1 : i }; weg = 0; if (halt.i >= 0) feilbild(i, 0);
  });
  addEventListener('pointermove', (ev) => {
    if (!halt || ev.pointerId !== halt.id || laeuft || !S || halt.i < 0) return; const dx = ev.clientX - halt.x, dy = ev.clientY - halt.y, d = Math.hypot(dx, dy); halt.x = ev.clientX; halt.y = ev.clientY; if (frage) return;
    halt.v = Math.max(-16, Math.min(16, (halt.v || 0) + dy + dx * 0.6)); feilbild(halt.i, halt.v); if (performance.now() < sperreBis) return; const alt = weg; weg += d; if (Math.floor(alt / 25) !== Math.floor(weg / 25)) Ton.spiel('ritsch');
    if (weg >= STRICH) { weg = 0; sperreBis = performance.now() + 330 * TEMPO; if (stufe(halt.i)) feilbild(halt.i, halt.v); }
  });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (ev) => { if (halt && ev.pointerId === halt.id) { halt = null; $('#feile')?.setAttribute('visibility', 'hidden'); } });

  /* ---------- Blätter ---------- */
  const zeige = (h, art = '') => { blatt.innerHTML = `<div class="zettel ${art}" role="dialog" aria-modal="true">${h}</div>`; blatt.hidden = false; };
  function regeln() {
    const kurz = S && !buch.gelesen; // beim ersten Mal nur das Nötigste
    zeige(`<h2>So geht’s</h2><ol class="anleitung"><li><b>Kerbe wählen und feilen.</b> Halt den Finger auf eine Kerbe und reib. Jede Stufe rastet ein. Zurück geht es nicht.</li><li><b>Probieren.</b> „Klemmt noch“ heißt: Es muss noch tiefer. „Klick“ heißt: genau richtig. Zu tief wird mit Kaugummi gestopft.</li>
      <li><b>Mitdenken.</b> Der Kunde erinnert sich an ein paar Dinge. Und Nachbarkerben sind nie zu verschieden. Die Punkte zeigen, welche Stufen nach den Proben noch gehen. Was der Kunde sagt, rechnen sie nicht mit.</li></ol>
      ${kurz && S.art !== 'wett' ? '' : `<h3>Wettfeilen</h3><p>Ein Klick bringt 1 Punkt für jede Stufe, die du in diesem Zug gefeilt hast, und das Trinkgeld über der Kerbe. Bei „Klemmt noch“ kommt 1 Trinkgeld dazu. Zu tief kostet ${R.STRAFE}. Die letzte Kerbe bringt ${R.TUER} extra.</p>`}
      ${kurz && S.art === 'wett' ? '' : `<h3>Notdienst</h3><p>Jede Probe kostet Geduld. Zwei Kaugummis hält der Schlüssel aus, beim dritten bricht er ab.</p>`}
      ${kurz ? '' : `<h3>Werkzeug</h3><ul class="werkliste"><li>${Bild.werkbild('hoer')}<span><b>Hörrohr:</b> Fehlen an dieser Kerbe noch höchstens 2 Stufen oder mehr?</span></li><li>${Bild.werkbild('kaffee')}<span><b>Kaffee:</b> gleich noch ein Zug. Im Notdienst: eine Probe gratis.</span></li><li>${Bild.werkbild('gold')}<span><b>Goldfeile:</b> Ein Klick zählt doppelt.</span></li><li>${Bild.werkbild('zinn')}<span><b>Lötzinn:</b> entfernt einen Kaugummi.</span></li></ul>
      <p>Beim Wettfeilen hat jeder jedes Werkzeug einmal für die ganze Partie.</p>`}${knopf('gelesen', 'Verstanden', { art: 'haupt' })}`, 'hilfe');
  }
  function pausenblatt() { zeige(`<h2>Pause</h2>${knopf('zu', 'Weiterspielen', { art: 'haupt' })}${knopf('raus', 'Zum Menü')}${knopf('heim', 'Andere Spiele')}<button data-t="schalter" data-k="ton" class="schalter${buch.ton ? ' an' : ''}" aria-pressed="${buch.ton}"><span>Ton</span><i></i></button><p class="klein">Der Stand bleibt gespeichert.</p>`); }
  const tabelle = () => { const m = [...S.leute].sort((a, b) => b.punkte - a.punkte); return `<ol class="rang">${m.map((l) => `<li style="${stil(l.platz)}"><span class="fleck">${marke(l.platz, l.bot)}</span><span>${l.name}<small>${mehrzahl(l.klicks, 'Klick', 'Klicks')}${l.gummis ? `, ${mehrzahl(l.gummis, 'Kaugummi', 'Kaugummis')}` : ''}</small></span><b>${l.punkte}</b></li>`).join('')}</ol>`; };
  function schluss() {
    lauf++; laeuft = false; const k = kunde(), bild = (auf) => `<div class="gag">${Bild.szene(S.kunde, { laune: auf ? 0 : 3, auf, kopf: 'z', seite: 'xMid' })}</div>`;
    if (S.art === 'wett') {
      const letzter = S.runde + 1 >= S.kunden.length;
      if (!letzter) return zeige(`${bild(1)}<p class="pointe">${k.auf}</p>${tabelle()}${knopf('naechster', 'Nächster Kunde', { art: 'haupt' })}`, 'ergebnis');
      if (!S.gewertet) { S.gewertet = true; const m = Math.max(...S.leute.map((l) => l.punkte)); for (const l of S.leute) if (l.punkte === m && !l.bot) Bande.win(l.platz); }
      merke(PARTIE, null); const m = Math.max(...S.leute.map((l) => l.punkte)), s = S.leute.filter((l) => l.punkte === m); Ton.spiel(s.some((l) => !l.bot) ? 'sieg' : 'schade');
      return zeige(`${bild(1)}<p class="pointe">${k.auf}</p><h2 class="ausgang">${s.length > 1 ? s.map((l) => l.name).join(' und ') + ' teilen sich den Sieg' : s[0].name + ' gewinnt'}</h2>${tabelle()}${knopf('nochmal', 'Noch eine Partie', { art: 'haupt' })}${knopf('raus', 'Zum Menü')}`, 'ergebnis');
    }
    merke(PARTIE, null); const n = R.sterne(S, S.ziel); if (n) { if (S.nr === 'tag') buch.tage = { [S.tag]: Math.max(n, buch.tage[S.tag] || 0) }; else buch.sterne[S.nr] = Math.max(n, buch.sterne[S.nr] || 0); sichere(); }
    Ton.spiel(n ? 'sieg' : 'schade'); const mehr = S.nr !== 'tag' && n && S.nr + 1 < Auftraege.LISTE.length;
    zeige(`${bild(n ? 1 : 0)}<h2 class="ausgang">${n ? 'Tür auf!' : S.grund === 'bruch' ? 'Schlüssel abgebrochen' : 'Geduld am Ende'}</h2><p class="pointe">${n ? k.auf : k.zu}</p>${sterne(n)}<ul class="ziele"><li class="${n ? 'ja' : ''}">Tür geöffnet</li><li class="${n && !S.gummis ? 'ja' : ''}">Kein Kaugummi im Schlüssel</li><li class="${n && S.versuche >= S.ziel ? 'ja' : ''}">Mindestens ${S.ziel} Geduld übrig${n ? ` (du: ${S.versuche})` : ''}</li></ul>${mehr ? knopf('auftrag', 'Nächster Auftrag', { k: S.nr + 1, art: 'haupt' }) : ''}${knopf('auftrag', 'Noch einmal', { k: S.nr, art: mehr ? '' : 'haupt' })}${knopf('raus', 'Zum Menü')}`, 'ergebnis');
  }

  /* ---------- Knöpfe ---------- */
  const TUN = {
    heim: () => Bande.home(), regeln, leute: (k) => { leute = +k; buch.leute = leute; sichere(); neuMenue(); }, bots: (k) => { buch.bots[leute] = +k; sichere(); neuMenue(); }, stufe: (k) => { buch.stufe = k; sichere(); neuMenue(); },
    schalter: (k) => { buch[k] = !buch[k]; sichere(); Ton.setze(buch.ton); if (S) pausenblatt(); else neuMenue(); },
    wett: () => neuesWett(app._bots), auftrag: (k) => { if (k !== 'tag') k = +k; neuerDienst(k); },
    weiter: () => { S = lies(PARTIE, null); if (!S) return menue(); leute = S.leute.filter((l) => !l.bot).length; beginneWieder(); },
    pause: pausenblatt, zu: () => { blatt.hidden = true; }, raus: menue,
    gelesen: () => { const neu = !buch.gelesen; buch.gelesen = true; sichere(); blatt.hidden = true; if (S && neu) ankunft(); },
    naechster: () => { R.weiter(S); sichern(); beginneWieder(); }, nochmal: () => neuesWett(S.leute.filter((l) => l.bot).length, S.kunden),
    feile: () => { if (laeuft || kerbe < 0 || R.sperre(S, kerbe)) return; stufe(kerbe); }, probe: () => { if (!laeuft && S.arbeit) start(probiere); },
    werk: (k) => { if (laeuft) return; frage = k; sage = ''; zeichne(); }, lass: () => { frage = null; zeichne(); },
    nimm: () => { if (laeuft || !frage) return; const w = frage; if (w === 'hoer' && kerbe < 0) return; frage = null; setzEin(w, w === 'hoer' ? kerbe : -1); zeichne(); if (w !== 'hoer') sage = ''; },
  };
  function neuMenue() { const y = app.scrollTop; menue(); app.scrollTop = y; }
  function beginneWieder() { lauf++; laeuft = false; blatt.hidden = true; frage = null; sage = ''; kerbe = S.arbeit ? S.arbeit.i : -1; document.body.className = 'im-spiel'; ankunft(); }
  document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-t]'); if (!b || b.disabled) return; if (!['feile', 'probe'].includes(b.dataset.t)) Ton.spiel('tipp'); TUN[b.dataset.t](b.dataset.k); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, get kerbe() { return kerbe; }, ort };
  menue();
})();
