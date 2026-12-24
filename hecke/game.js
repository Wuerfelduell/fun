/* Stutzig: Ablauf, Finger und Menüs. */
(() => {
  const R = window.Regeln, B = window.Bild, { FIGUREN, raster } = window.Figuren, { AUFTRAEGE, heute, ziel } = window.Auftraege, { W, H, GERAETE } = R;
  const app = document.querySelector('#app'), blatt = document.querySelector('#blatt'), $ = (s) => document.querySelector(s);
  const T = () => window.TEMPO ?? 1, warte = (ms) => new Promise((f) => setTimeout(f, ms * T()));
  const DUNKEL = [0, 0, 1, 1, 1, 1], schrift = (i) => (DUNKEL[i] ? '#14331f' : '#fff');
  const merke = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const hol = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const buch = { sterne: {}, gelesen: false, ton: true, bots: null, stufe: 'geselle', leute: 2, ...(() => { try { return JSON.parse(hol('stutzig.buch')) || {}; } catch (e) { return {}; } })() };
  const sichere = () => merke('stutzig.buch', buch);
  Ton.setze(buch.ton);
  const NAMEN = { lehrling: 'Lehrling', geselle: 'Geselle', meister: 'Meister' }, BOTNAMEN = ['Rechen-Resi', 'Moos-Max', 'Laub-Lisl'];
  const gross = (t) => t[0].toUpperCase() + t.slice(1), figur = (f) => FIGUREN[f.id];

  let S = null, lauf = 0, menschen = Bande.players || buch.leute;
  /* Was gerade auf der Bühne liegt */
  let werkzeug = 'schere', blick = 0, steckt = -1, plan = null, laeuft = false, fotos = [], O = {}, gemalt = null;
  const ich = () => S.leute[S.dran], schluessel = (n) => (n === 1 ? 'stutzig.partie1' : 'stutzig.partien'), menschenIn = (P) => P.leute.filter((l) => !l.bot).length;
  const speichere = () => merke(schluessel(menschenIn(S)), S.ende ? null : R.packe(S));

  /* ---------- Eingang ---------- */
  let geladen = null;
  function eingang() {
    lauf++; S = null; plan = null; laeuft = false; blatt.hidden = true; geladen = null;
    try { const t = hol(schluessel(menschen)); if (t) { geladen = R.lade(t); if (menschenIn(geladen) !== menschen) geladen = null; } } catch (e) { merke(schluessel(menschen), null); }
    if (buch.bots == null || (menschen === 1 && buch.bots < 1) || buch.bots + menschen > 4) buch.bots = menschen === 1 ? 2 : 0;
    const maxBots = Math.max(0, 4 - menschen), offen = Object.keys(buch.sterne).filter((k) => k >= 0).length, tag = heute(R, window.Figuren);
    const wahl = (t, l, an) => `<div class="wahl">${l.map(([k, n]) => `<button data-t="${t}" data-k="${k}" aria-pressed="${k === an}">${n}</button>`).join('')}</div>`;
    const sterne = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((i) => B.ICON.stern.replace('<svg', `<svg class="${i <= n ? 'an' : ''}"`)).join('')}</span>`;
    const zeile = (A, i, t, zu, neu, st) => `<button class="auftrag ${zu ? 'zu' : neu ? 'neu' : ''}" data-t="${t}" data-k="${i}" ${zu ? 'disabled' : ''}><span class="figs">${A.figs.map(([id, sp]) => B.zeichen({ id, sp })).join('')}</span><span><b>${A.name}</b><small>${zu ? 'Kommt, wenn du weiter bist.' : A.text}</small></span>${zu ? '' : sterne(st)}</button>`;
    app.innerHTML = `<div class="eingang"><div class="oben"><button class="rund" data-t="heim" aria-label="Zurück zur Auswahl">${B.ICON.zurueck}</button><i></i><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'ein'}">${tonbild()}</button><button class="rund" data-t="hilfe" aria-label="So geht es"><b>?</b></button></div>
      <canvas class="held"></canvas><h1 aria-label="Stutzig"><canvas class="name"></canvas></h1>
      <p class="unter">Eine Hecke, drei Kunden, viele Scheren. Wird es ${menschen % 2 ? 'ein Huhn oder ein Bierkrug' : 'ein Schwan oder eine Teekanne'}?</p>
      ${geladen ? `<div class="block"><h2>Schere liegt noch da</h2><p>${geladen.art === 'streit' ? `Heckenstreit, Garten ${geladen.garten} von ${geladen.gaerten}` : 'Auftrag: ' + auftragVon(geladen).name}</p><button class="gross" data-t="weiter">Weiterschneiden</button></div>` : ''}
      <div class="block"><h2>Heckenstreit</h2><p>Alle schneiden an derselben Hecke. Wer sein Fähnchen früh auf die richtige Figur steckt, kassiert.</p>
        ${Bande.players ? '' : `<p class="frage">Wie viele seid ihr?</p>${wahl('leute', [1, 2, 3, 4, 5, 6].map((n) => [n, n]), menschen)}`}
        ${maxBots ? `<p class="frage">Computer dazu</p>${wahl('bots', Array.from({ length: maxBots + 1 }, (_, i) => [i, i || 'keiner']).slice(menschen === 1 ? 1 : 0), buch.bots)}` : ''}
        ${maxBots && buch.bots ? `<p class="frage">Wie gut?</p>${wahl('stufe', Object.entries(NAMEN), buch.stufe)}` : ''}
        <button class="gross" data-t="streit">Losschneiden</button></div>
      <div class="liste"><h2>Aufträge</h2><p>${menschen === 1 ? 'Ein Kunde, ein Wunsch, wenige Schnitte.' : 'Alle gemeinsam: Ihr schneidet reihum für denselben Kunden.'}</p>
        ${zeile(tag, 'tag', 'tag', false, false, buch.sterne[tag.nr] || 0)}
        ${AUFTRAEGE.map((A, i) => zeile(A, i, 'auftrag', i > offen + 1, buch.sterne[i] == null && i <= offen + 1 && i === AUFTRAEGE.findIndex((_, k) => buch.sterne[k] == null), buch.sterne[i] || 0)).join('')}</div></div>`;
    heldenbild(); document.fonts.load('40px Chango').then(() => { const k = $('.name'); if (k) B.titel(k, 'Stutzig'); });
  }
  const tonbild = () => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>${buch.ton ? '<path d="M15.500 9a4.500 4.500 0 010 6M18.500 6.500a8 8 0 010 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;
  const auftragVon = (P) => (typeof P.nr === 'string' ? P.tag : AUFTRAEGE[P.nr]);
  /* Eine fertige Hecke mit Gesicht begrüßt einen, jeden Tag eine andere */
  function heldenbild() {
    const k = $('.held'); if (!k) return; const d = Math.min(3, devicePixelRatio || 1), b = k.clientWidth, h = k.clientHeight, f = Math.min(2.05, (h - 40) / 122), ids = Object.keys(FIGUREN), id = ids[Math.floor(Date.now() / 864e5) % ids.length];
    k.width = b * d; k.height = h * d; const c = k.getContext('2d'); c.scale(d, d); const ox = b / 2 - 50 * f, oy = h - 34 - 121 * f; B.garten(c, b, h, ox, oy, f);
    const g = B.hecke({ h: raster(id, false), jung: new Uint8Array(W * H) }, f * d); c.translate(ox, oy); c.scale(f, f); c.drawImage(g.k, -g.rand, -g.rand, W + g.rand * 2, H + g.rand * 2); B.GESICHT[id](c);
  }

  /* ---------- Partie ---------- */
  function starte(P) { lauf++; S = P; fotos = []; blatt.hidden = true; plan = null; O = {}; baue(); zug(true); }
  function streit() {
    const leute = Array.from({ length: menschen }, (_, i) => ({ name: Bande.names[i], platz: i })); for (let i = 0; i < buch.bots && leute.length < 4; i++) leute.push({ name: BOTNAMEN[i].split('-')[1], platz: leute.length, bot: buch.stufe });
    const los = () => starte(R.neu({ art: 'streit', saat: (Math.random() * 2 ** 32) >>> 0, leute })); if (buch.gelesen) los(); else hilfe(los);
  }
  function auftrag(A, nr) {
    const leute = Array.from({ length: menschen }, (_, i) => ({ name: Bande.names[i], platz: i })), P = R.neu({ art: 'auftrag', saat: A.saat || 1 + nr, leute, ...A, nr }); if (typeof nr === 'string') P.tag = { name: A.name, text: A.text, ziel: A.ziel, figs: A.figs };
    const extra = [A.ziege ? 'Alle ' + A.ziege + ' Züge frisst eine Ziege mit.' : '', A.nester ? 'Wo Vögel brüten, darf keine Schere hin.' : '', A.wuchs === 0 ? '' : A.wuchs >= 0.8 ? 'Die Hecke wächst hier wie verrückt nach.' : '', A.laenge < 48 ? 'Die Schere ist kurz.' : ''].filter(Boolean).join(' ');
    blatt.hidden = false; blatt.innerHTML = `<div><h2>${A.name}</h2><p>„${A.text}“</p><div class="album">${P.figs.map((f) => `<figure>${B.zeichen(f)}${figur(f).name}</figure>`).join('')}</div><p class="punkt"><svg viewBox="0 0 24 24"><use/></svg><span></span></p><button class="gross" data-t="los">Los</button><button class="gross leise" data-t="zu">Doch nicht</button></div>`;
    blatt.querySelector('.punkt').outerHTML = `<p style="margin-top:12px"><b>${A.zuege} Züge${menschen > 1 ? ' für alle zusammen, ihr schneidet reihum' : ''}.</b> ${extra}</p>`; blatt.los = () => starte(P);
  }
  const auftragsziel = () => (typeof S.nr === 'string' ? S.tag.ziel : ziel(S.nr)), sterneFuer = (p) => auftragsziel().filter((z) => p >= z).length;

  /* ---------- Bühne ---------- */
  let finger = null, hinten, vorn, c, f = 3, ox = 0, oy = 0, d = 1;
  function baue() {
    app.innerHTML = `<div class="spiel ${S.leute.length > 4 ? 'sechs' : ''}"><div class="leiste"></div><div class="buehne"><canvas></canvas><canvas id="hecke"></canvas></div><div class="tisch"></div></div>`;
    [hinten, vorn] = document.querySelectorAll('.buehne canvas'); c = vorn.getContext('2d'); const b = $('.buehne'); b.addEventListener('pointerdown', runter); b.addEventListener('pointermove', ziehe); for (const e of ['pointerup', 'pointercancel']) b.addEventListener(e, hoch);
    for (const e of ['touchstart', 'touchmove']) b.addEventListener(e, (x) => x.cancelable && x.preventDefault(), { passive: false });
    kopf(); tisch(); messen(); new ResizeObserver(() => { if (vorn.isConnected) messen(); }).observe(b);
  }
  function messen() {
    const b = $('.buehne'); if (!b) return; const w = b.clientWidth, h = b.clientHeight, quer = getComputedStyle($('.spiel')).display === 'grid', oben = quer ? 6 : 58; if (!w || !h) return;
    d = Math.min(3, devicePixelRatio || 1); f = Math.min((w - 8) / 100, (h - oben - 6) / 124); ox = (w - 100 * f) / 2; oy = oben + (h - oben - 6 - 124 * f) * 0.7;
    if (hinten.width !== Math.round(w * d) || hinten.height !== Math.round(h * d)) { hinten.width = vorn.width = Math.round(w * d); hinten.height = vorn.height = Math.round(h * d); } const g = hinten.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); B.garten(g, w, h, ox, oy, f); gemalt = null; male();
  }
  const heckenbild = () => (gemalt = gemalt || B.hecke(S, f * d, O.gesicht ? null : R.holz(S)));
  /* Die Spitze sitzt 46 Punkte über dem Finger, damit man sie sieht. Unten am Rand schrumpft der Abstand, sonst käme man nicht bis zum Boden. */
  const ABSTAND = 46, UNTEN = 100, REST = 4, hoehe = () => vorn.clientHeight;
  const abstand = (y) => ABSTAND - (ABSTAND - REST) * Math.max(0, Math.min(1, (y - hoehe() + UNTEN) / UNTEN));
  const fingerBei = (y) => { const k = hoehe() - UNTEN; return y + ABSTAND <= k ? y + ABSTAND : k + (y + ABSTAND - k) / (1 + (ABSTAND - REST) / UNTEN); };
  function male() {
    if (!S || !c) return; const g = heckenbild(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, vorn.width, vorn.height); c.setTransform(d * f, 0, 0, d * f, d * ox, d * oy);
    c.drawImage(g.k, -g.rand, -g.rand, W + g.rand * 2, H + g.rand * 2);
    for (const n of S.nester) { c.save(); c.setLineDash([3, 2.4]); c.strokeStyle = '#fff'; c.lineWidth = 1; c.fillStyle = 'rgba(255, 184, 28, .28)'; c.beginPath(); c.arc(n.x, n.y, GERAETE.nest.r, 0, 7); c.fill(); c.stroke(); c.restore(); c.save(); c.translate(n.x, n.y); B.nest(c); c.restore(); }
    if (!O.gesicht) (S.art === 'streit' ? [blick] : S.figs.map((_, i) => i)).forEach((i, k) => { const p = new Path2D(B.form(S.figs[i])); c.lineJoin = 'round'; c.setLineDash([]); c.strokeStyle = 'rgba(20, 51, 31, .55)'; c.lineWidth = 6.5 / f; c.stroke(p); c.strokeStyle = k ? '#ffc93d' : '#fff'; c.lineWidth = 3 / f; c.setLineDash([3, 1.6]); c.stroke(p); c.setLineDash([]); });
    if (O.weg) { c.lineCap = c.lineJoin = 'round'; c.beginPath(); O.weg.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (O.weg.length === 1) c.lineTo(O.weg[0][0] + 0.01, O.weg[0][1]); c.lineWidth = (O.breit || R.BREITE) * 2; c.strokeStyle = '#ffe9cf'; c.stroke(); }
    if (O.rot) { c.fillStyle = 'rgba(255, 96, 64, .84)'; c.fill(O.rot, 'evenodd'); c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke(O.rot); }
    if (O.neu) { c.fillStyle = 'rgba(185, 232, 106, .8)'; c.fill(O.neu, 'evenodd'); }
    if (O.kreis) { c.setLineDash([]); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.arc(O.kreis.x, O.kreis.y, O.kreis.r, 0, 7); c.stroke(); }
    for (const s of O.stuecke || []) { c.save(); c.translate(s.x + s.dx, s.y + s.dy); c.rotate(s.w); c.globalAlpha = s.alpha; c.drawImage(s.k, -s.ax, -s.ay, s.b, s.h); c.restore(); }
    if (O.geist) { c.save(); c.translate(O.geist.x, O.geist.y); B.nest(c); c.restore(); }
    if (O.ziege) { c.save(); c.translate(O.ziege.x + (O.ziege.seite ? 1 : -1) * (O.ziege.weg || 0), O.ziege.y); c.scale((O.ziege.seite ? 1 : -1) * 1.05, 1.05); B.ziege(c, O.ziege.kau || 0); c.restore(); }
    if (O.schere) { c.save(); c.translate(O.schere.x, O.schere.y); if (O.schere.art === 'saege') B.saege(c); else B.schere(c, Math.max(9, abstand(fingerBei(oy + O.schere.y * f)) / f), O.schere.auf); c.restore(); }
    if (O.gesicht) { const { fig, z } = O.gesicht; c.save(); c.translate(50, 60); c.scale(z * (fig.sp ? -1 : 1), z); c.translate(-50, -60); B.GESICHT[fig.id](c); c.restore(); }
  }
  /* Läuft dauer Millisekunden und ruft fn(0 bis 1) */
  function spule(dauer, fn) { return new Promise((fertig) => { const t0 = performance.now(), D = Math.max(1, dauer * T()), mein = lauf; const bild = (t) => { if (mein !== lauf) return fertig(); const p = Math.max(0, Math.min(1, (t - t0) / D)); fn(p); male(); if (p < 1) requestAnimationFrame(bild); else fertig(); }; requestAnimationFrame(bild); }); }

  /* ---------- Tisch ---------- */
  const farbe = () => { const p = ich().platz, w = $('.spiel').style; w.setProperty('--c', Bande.colors[p]); w.setProperty('--a', schrift(p)); };
  function kopf() {
    farbe(); const zu = `<button class="rund" data-t="pause" aria-label="Pause">${B.ICON.zurueck}</button>`;
    if (S.art === 'streit') $('.leiste').innerHTML = zu + S.leute.map((l, i) => `<div class="kopf ${i === S.dran && !S.fertig ? 'dran' : ''}"><i>${l.name}</i><span>${B.marke(l.platz)}<b>${l.punkte}</b></span></div>`).join('');
    else $('.leiste').innerHTML = `${zu}<div class="titelzeile"><div><b>${auftragVon(S).name}</b><small>${S.leute.length > 1 ? 'Ihr schneidet gemeinsam' : S.wild ? 'Achtung, Ziege' : 'Auftrag'}</small></div><div><b>${S.zuege - S.zug}</b><small> ${S.zuege - S.zug === 1 ? 'Zug' : 'Züge'}</small></div></div>`;
  }
  const JA = { schere: 'Schnipp', giessen: 'Gießen', schablone: 'Ausschneiden', saege: 'Brumm', ziege: 'Mahlzeit', nest: 'Hier brüten' };
  const SAGT = { schere: 'Zieh die Schere durchs Laub. Luft kostet nichts.', giessen: 'Tipp hin, wo es dicht zuwachsen soll.', schablone: 'Tipp hin, wo genau an der Linie geschnitten wird.', saege: 'Zieh einen geraden Schnitt quer durch.', ziege: 'Tipp unten an den Rand. Höher kommt sie nicht.', nest: 'Tipp hin: Hier schneidet eine Runde lang keiner.' };
  function tisch() {
    const t = $('.tisch'); if (!t) return; const n = R.zaehle(S), p = S.figs.map((_, i) => R.prozent(S, i, n)), fahne = S.phase === 'fahne', bot = !!ich().bot, streitet = S.art === 'streit';
    const karten = S.figs.map((g, i) => `<button class="karte" data-t="kunde" data-k="${i}" aria-pressed="${streitet && i === (fahne && !bot ? steckt : blick)}" ${fahne && !R.darfFahne(S, i) ? 'disabled' : ''} aria-label="${figur(g).name}, ${p[i]} Prozent">${B.zeichen(g)}<span><i>${figur(g).name}</i><b>${p[i]}${p[i] < 100 ? ' ' : ''}%</b></span>${streitet ? `<span class="plaetze">${S.leute.map((_, k) => (S.fahnen[i][k] != null ? `<span>${B.marke(S.leute[S.fahnen[i][k]].platz)}</span>` : `<span class="frei ${k === S.fahnen[i].length ? 'jetzt' : ''}">${R.wert(S, k)}</span>`)).join('')}</span>` : ''}</button>`).join('');
    const m = streitet ? 0 : R.mittel(S), z = streitet ? [] : auftragsziel(), oben = streitet ? 100 : Math.min(100, z[2] * 1.25);
    const kunde = streitet ? '' : `<div class="karte kunde"><p>${S.figs.length > 1 ? `Beide im Schnitt: ${m} %` : S.leute.length > 1 ? 'Zusammen bis zum Stern' : 'Bis zum nächsten Stern'}</p><div class="skala"><i style="width:${Math.min(100, (m / oben) * 100)}%"></i>${z.map((x) => B.ICON.stern.replace('<svg', `<svg class="${m >= x ? 'an' : ''}" style="left:${(x / oben) * 100}%"`)).join('')}</div></div>`;
    const K = R.kiste(S), geraete = ['schere', 'giessen', ...Object.keys(GERAETE).filter((k) => !GERAETE[k].immer && k in K)];
    const zeug = `<div class="zeug">${geraete.map((k) => `<button data-t="zeug" data-k="${k}" class="${K[k] === 0 ? 'weg' : ''}" ${K[k] === 0 || bot || laeuft ? 'disabled' : ''} aria-pressed="${k === werkzeug}">${B.ICON[k]}${k === 'schere' ? 'Schere' : GERAETE[k].name}${K[k] > 1 ? `<em>${K[k]}×</em>` : ''}</button>`).join('')}</div>`;
    const wer = ich().name, viele = S.leute.length > 1;
    let sage, tun, rechts = streitet ? `<span class="rd">Garten ${S.garten}/${S.gaerten}<br>Runde ${Math.min(R.runde(S), S.runden)}/${S.runden}</span>` : '';
    if (bot) { sage = laeuft === 'denkt' ? `${wer} überlegt.` : `${wer} schneidet.`; tun = `<div class="tun eine"><button disabled>${wer} ist dran</button></div>`; }
    else if (fahne) { sage = `<b>${wer}</b>: Was wird es am Ende? Steck ein Fähnchen dazu.`; const muss = S.runden - R.runde(S) < ich().fahnen; tun = `<div class="tun ${muss ? 'eine' : ''}">${muss ? '' : '<button data-t="spaeter">Warten</button>'}<button class="ja" data-t="stecken" ${steckt < 0 || laeuft ? 'disabled' : ''}>${steckt < 0 ? 'Such dir eine Figur aus' : `Einstecken für ${R.wert(S, S.fahnen[steckt].length) ?? ''}`}</button></div>`; }
    else {
      const weg = plan ? plan.w && plan.w.faellt.length : 0; sage = laeuft ? `${wer} schneidet.` : plan ? (finger != null ? 'Loslassen, dann kannst du noch überlegen.' : plan.w ? (weg > 40 ? 'Das Rote fällt ab.' : plan.w.nest ? 'Danach schneidest du noch.' : 'Passt das so?') : plan.fehler) : `${viele ? `<b>${wer}</b>: ` : ''}${SAGT[werkzeug]}`;
      if (plan && plan.rest != null) rechts = `<span class="klinge" role="img" aria-label="Schere noch ${Math.round(plan.rest * 100)} Prozent"><i style="transform:scaleX(${plan.rest})"></i></span>`;
      tun = `<div class="tun"><button data-t="${plan ? 'nochmal' : 'aussetzen'}" ${laeuft ? 'disabled' : ''}>${plan ? 'Nochmal' : 'Aussetzen'}</button><button class="ja" data-t="ja" ${plan && plan.w && !laeuft ? '' : 'disabled'}>${JA[werkzeug]}</button></div>`;
    }
    t.innerHTML = `<div class="sage"><span>${sage}</span>${rechts}</div><div class="karten ${fahne ? 'stecken' : ''} ${streitet ? '' : S.figs.length > 1 ? 'zwei' : 'eins'}">${karten}${kunde}</div>${zeug}${tun}`;
  }
  const schild = (text) => { const s = document.createElement('div'); s.className = 'schild'; s.style.animationDuration = 1.2 * Math.max(0.05, T()) + 's'; s.innerHTML = text; $('.buehne').append(s); setTimeout(() => s.remove(), 1200 * T()); };

  /* ---------- Zug ---------- */
  /* Auf welche Linie schaut man zuerst? Auf die, bei der das eigene Fähnchen am meisten wert ist. */
  function besterBlick() { if (S.art !== 'streit') return 0; let b = -1, w = -1; S.fahnen.forEach((l, i) => { const k = l.indexOf(S.dran); if (k >= 0 && R.wert(S, k) > w) { w = R.wert(S, k); b = i; } }); return b >= 0 ? b : blick; }
  async function zug(neu) {
    const mein = lauf; plan = null; steckt = -1; O = {}; werkzeug = 'schere'; if (S.fertig) return garten(); if (!S.phase) S.phase = 'schnitt';
    if (S.phase === 'schnitt') blick = besterBlick(); speichere(); laeuft = !!ich().bot && 'denkt'; kopf(); tisch(); male();
    if (neu && S.art === 'streit' && S.zug === 0) { laeuft = laeuft || true; tisch(); schild(`Garten ${S.garten}`); await warte(1200); if (mein !== lauf) return; laeuft = !!ich().bot && 'denkt'; tisch(); }
    if (ich().bot) return botzug(mein);
    if (S.leute.length > 1 && S.phase === 'schnitt') { schild(`${ich().name} ist dran`); Ton.spiel('dran'); }
  }
  async function botzug(mein) {
    await warte(650); if (mein !== lauf) return;
    if (S.phase === 'schnitt') {
      const z = R.botZug(S); laeuft = true;
      if (z.nest) { const w = R.wirkung(S, z.nest); if (w) { werkzeug = 'nest'; await fuehreAus(z.nest, w, mein); if (mein !== lauf) return; } }
      if (z.t) { const w = R.wirkung(S, z.t); if (w) { werkzeug = z.t.k; if (z.t.fig != null) blick = z.t.fig; tisch(); male(); await fuehreAus(z.t, w, mein); if (mein !== lauf) return; } }
      S.phase = 'fahne'; tisch(); await warte(350); if (mein !== lauf) return;
    }
    const g = R.botFahne(S); if (g >= 0) { R.stecke(S, g); Ton.spiel('fahne'); tisch(); await warte(600); if (mein !== lauf) return; }
    naechster();
  }
  /** Zeigt eine Wirkung und trägt sie ein. */
  async function fuehreAus(t, w, mein) {
    const alt = heckenbild(); O = {}; laeuft = true;
    if (t.k === 'schere' || t.k === 'saege') {
      const weg = t.weg, l = [0]; for (let i = 1; i < weg.length; i++) l.push(l[i - 1] + Math.hypot(weg[i][0] - weg[i - 1][0], weg[i][1] - weg[i - 1][1])); const ganz = l[l.length - 1]; let takt = 0; if (t.k === 'saege') Ton.spiel('saege');
      await spule(Math.min(1000, 260 + ganz * 9), (p) => { let i = 0; while (i < l.length - 1 && l[i + 1] <= p * ganz) i++; O.weg = weg.slice(0, i + 1); O.breit = t.k === 'saege' ? GERAETE.saege.b : R.BREITE; O.schere = { x: weg[i][0], y: weg[i][1], art: t.k, auf: Math.abs(Math.sin(p * 14)) }; if (t.k === 'schere' && Math.floor(p * 4.4) > takt) { takt = Math.floor(p * 4.4); Ton.spiel('schnipp'); } });
    } else if (t.k === 'ziege') {
      const seite = t.x > 50; Ton.spiel('ziege'); O.ziege = { x: t.x, y: t.y, seite, weg: 70 }; await spule(420, (p) => (O.ziege.weg = 70 * (1 - p) ** 2)); if (mein !== lauf) return;
      await spule(640, (p) => { O.ziege.kau = Math.abs(Math.sin(p * 10)); });
    } else if (t.k === 'schablone') { O.kreis = { x: t.x, y: t.y, r: GERAETE.schablone.r }; Ton.spiel('schnipp'); await spule(300, () => {}); Ton.spiel('schnipp'); }
    else if (t.k === 'giessen') { Ton.spiel('giessen'); O.neu = B.flaeche(w.dazu); await spule(380, () => {}); }
    else Ton.spiel('nest');
    if (mein !== lauf) return; const ziege = O.ziege; R.wende(S, t, w); gemalt = null; O = { ziege }; tisch(); await falle(w.faellt, alt, mein); if (mein !== lauf) return; if (ziege) await spule(260, (p) => { O.ziege = { ...ziege, weg: 80 * p * p }; }); O = {}; male();
  }
  async function falle(liste, alt, mein) {
    if (!liste.length) return; const l = B.stuecke(liste, alt, f * d).map((s, i) => ({ ...s, dreh: ((s.x > 50 ? 1 : -1) * (0.35 + (i % 3) * 0.25) * 40) / (20 + s.b), dx: 0, dy: 0, w: 0, alpha: 1 })); Ton.spiel('faellt'); O.stuecke = l;
    await spule(720, (p) => { for (const s of l) { const unten = 116 - s.y, y = p * p * 150; s.dy = Math.min(y, unten); s.dx = Math.sign(s.x - 50) * p * 9; s.w = s.dreh * p * p; s.alpha = p > 0.75 ? (1 - p) * 4 : 1; } }); if (mein === lauf) O.stuecke = null;
  }
  async function naechster() {
    const mein = lauf; laeuft = true; S.phase = 'schnitt'; const alt = heckenbild(), e = R.weiter(S); gemalt = null; O = {}; plan = null; kopf(); tisch(); male();
    if (e.aus.length && e.faellt.length > 8) { await falle(e.faellt, alt, mein); if (mein !== lauf) return; }
    if (e.dazu.length > 20) { Ton.spiel('wuchs'); await warte(320); if (mein !== lauf) return; }
    if (e.frisst) { const z = e.frisst; Ton.spiel('ziege'); O.ziege = { x: z.x, y: z.y, seite: z.seite, weg: 0 }; await spule(900, (p) => { O.ziege.weg = 60 * Math.max(0, Math.abs(p - 0.5) * 2 - 0.5); O.ziege.kau = Math.abs(Math.sin(p * 16)); }); if (mein !== lauf) return; O = {}; await falle(z.faellt, alt, mein); if (mein !== lauf) return; }
    zug();
  }

  /* ---------- Garten fertig ---------- */
  async function garten() {
    const mein = lauf, streitet = S.art === 'streit', e = streitet ? R.abrechnen(S) : null, n = R.zaehle(S), p = S.figs.map((_, i) => R.prozent(S, i, n)), k = streitet ? e.fig : p.indexOf(Math.max(...p)), g = S.figs[k]; laeuft = true; plan = null; S.nester = [];
    speichere(); kopf(); farbe(); $('.tisch').innerHTML = '<div class="sage"><span>Der Kunde geht einmal rundherum und legt den Kopf schief.</span></div>'; $('.spiel').style.setProperty('--c', '#1f6b41'); $('.spiel').style.setProperty('--a', '#fff'); gemalt = null;
    O = { gesicht: { fig: g, z: 0 } }; male(); messen(); Ton.spiel('trommel'); await warte(1000); if (mein !== lauf) return; Ton.spiel('tusch');
    const u = document.createElement('div'); u.className = 'urteil'; u.innerHTML = `<b>${p[k] < 25 ? 'Das soll ' + figur(g).ein + ' sein?' : gross(figur(g).ein) + '!'}<small>${p[k]} % Ähnlichkeit</small></b>`; $('.buehne').append(u);
    await spule(520, (q) => { O.gesicht.z = q < 1 ? 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2 : 1; }); if (mein !== lauf) return;
    fotos.push({ bild: foto(), text: `${figur(g).name}, ${p[k]} %` });
    if (streitet) {
      const l = S.leute.map((x, i) => ({ i, x })).sort((a, b) => e.plus[b.i] - e.plus[a.i]);
      $('.tisch').innerHTML = `<div class="zahlt">${l.map(({ i, x }) => { const r = S.fahnen[k].indexOf(i); return `<p>${B.marke(x.platz)}<span>${x.name}</span><small>${r >= 0 ? `${r + 1}. Fähnchen: ${R.wert(S, r)} × ${p[k] / 10 % 1 ? (p[k] / 10).toFixed(1).replace('.', ',') : p[k] / 10}` : 'kein Fähnchen'}${e.trink[i] ? ` + ${e.trink[i]} Trinkgeld` : ''}</small><b>+${e.plus[i]}</b></p>`; }).join('')}</div><div class="tun eine"><button class="ja" data-t="${S.ende ? 'schluss' : 'garten'}">${S.ende ? 'Wer hat gewonnen?' : 'Nächster Garten'}</button></div>`;
    } else {
      const m = R.mittel(S), s = sterneFuer(m), key = S.nr; if (buch.sterne[key] == null || s > buch.sterne[key]) { if (s || buch.sterne[key] != null) buch.sterne[key] = s; sichere(); } const naechste = typeof key === 'number' && AUFTRAEGE[key + 1] && s;
      if (S.leute.length === 1 && s === 3) Bande.win(0);
      $('.tisch').innerHTML = `<div class="preis">${[0, 1, 2].map((i) => B.ICON.stern.replace('<svg', `<svg class="${i < s ? 'an' : ''}" style="animation-delay:${i * 0.18}s"`)).join('')}</div><p class="sprung">${['„Das ist eine Hecke. Nur halt kaputt.“ Für einen Stern fehlt noch etwas.', '„Wenn man die Augen zukneift, geht es.“', '„Das lass ich mir gefallen!“', '„Die Nachbarn werden platzen vor Neid!“'][s]}${S.figs.length > 1 ? ` Im Schnitt ${m} %.` : ''}</p><div class="tun"><button data-t="nochmals">Nochmal</button><button class="ja" data-t="${naechste ? 'naechster' : 'raus'}">${naechste ? 'Nächster Auftrag' : 'Zur Liste'}</button></div>`; Ton.spiel(s ? 'sieg' : 'schade');
    } laeuft = false; messen();
  }
  function foto() { const k = B.leinwand(260, 300), g = k.getContext('2d'), F = 2.3, x = 15, y = 12; B.garten(g, 260, 300, x, y, F); const h = heckenbild(); g.translate(x, y); g.scale(F, F); g.drawImage(h.k, -h.rand, -h.rand, W + h.rand * 2, H + h.rand * 2); const q = O.gesicht.fig; if (q.sp) { g.translate(100, 0); g.scale(-1, 1); } B.GESICHT[q.id](g); try { return k.toDataURL('image/jpeg', 0.85); } catch (e) { return ''; } }
  function schluss() {
    const r = R.rang(S), beste = r.filter((x) => x.p === r[0].p), namen = beste.map((x) => S.leute[x.i].name); for (const x of beste) if (!S.leute[x.i].bot) Bande.win(S.leute[x.i].platz); Ton.spiel(beste.some((x) => !S.leute[x.i].bot) ? 'sieg' : 'schade');
    const album = fotos.length === S.album.length ? fotos.map((x) => `<figure><img src="${x.bild}" alt="">${x.text}</figure>`) : S.album.map((g) => `<figure>${B.zeichen(g)}${figur(g).name}, ${g.p} %</figure>`);
    blatt.hidden = false; blatt.innerHTML = `<div><h2 class="ausgang">${namen.length > 1 ? namen.slice(0, -1).join(', ') + ' und ' + namen[namen.length - 1] + ' gewinnen' : namen[0] + ' gewinnt'}</h2><div class="rang">${r.map((x) => { const l = S.leute[x.i]; return `<p class="${x.p === r[0].p ? 'erster' : ''}">${B.marke(l.platz)}<span>${l.name}${l.bot ? ` <small>${NAMEN[l.bot]}</small>` : ''}<br><small>${l.gaerten.join(' + ')}</small></span><b>${l.punkte}</b></p>`; }).join('')}</div><div class="album">${album.join('')}</div><button class="gross" data-t="streit">Nochmal</button><button class="gross leise" data-t="raus">Zum Eingang</button></div>`;
  }

  /* ---------- Finger ---------- */
  const amTun = () => S && !laeuft && S.phase === 'schnitt' && !ich().bot && !S.fertig;
  const zelle = (e) => { const r = vorn.getBoundingClientRect(); return [(e.clientX - r.left - ox) / f, (e.clientY - r.top - (e.pointerType === 'mouse' ? 0 : abstand(e.clientY - r.top)) - oy) / f]; };
  function runter(e) { if (finger != null || !amTun()) return; finger = e.pointerId; try { e.currentTarget.setPointerCapture(finger); } catch (x) { /* egal */ } Ton.wecke(); plan = { punkte: [zelle(e)] }; plane(); }
  function ziehe(e) {
    if (e.pointerId !== finger || !plan) return; const p = zelle(e), l = plan.punkte[plan.punkte.length - 1];
    if (werkzeug === 'schere') { if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 1.1) return; plan.punkte.push(p); } else if (werkzeug === 'saege') plan.punkte = [plan.punkte[0], p]; else plan.punkte = [p]; plane();
  }
  function hoch(e) { if (e.pointerId !== finger) return; finger = null; if (!plan) return; if (plan.w || plan.fehler) { O.schere = null; if (!plan.w && werkzeug === 'schere') { plan = null; O = {}; } } male(); tisch(); }
  /* Rechnet und malt, was der Fingerweg bewirken würde */
  function plane() {
    const p = plan.punkte, [x, y] = p[p.length - 1]; let t = null; O = {}; plan.fehler = '';
    if (werkzeug === 'schere') { const L = S.art === 'streit' ? R.LAENGE : S.laenge, m = R.messe(S.h, p, L, R.BREITE); plan.rest = m.rest / L; t = { k: 'schere', weg: m.weg }; const s = m.weg[m.weg.length - 1]; O.weg = m.weg; O.schere = { x: s[0], y: s[1], auf: 0.6, art: 'schere' }; plan.fehler = 'Da ist nichts zu schneiden.'; }
    else if (werkzeug === 'saege') { const [a, b] = [p[0], p[p.length - 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); O.schere = { x, y, art: 'saege' }; if (l > 5) { const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, m = R.messe(S.h, [[a[0] - ux * 150, a[1] - uy * 150], [b[0] + ux * 150, b[1] + uy * 150]], GERAETE.saege.laenge, GERAETE.saege.b); t = { k: 'saege', weg: m.weg }; O.weg = m.weg; O.breit = GERAETE.saege.b; } plan.fehler = 'Zieh ein Stück, dann sägt sie gerade durch.'; }
    else if (werkzeug === 'ziege') { const z = R.ziegenplatz(S, x, y); if (z) { t = { k: 'ziege', x: z[0], y: z[1] }; O.ziege = { x: z[0], y: z[1], seite: z[0] > 50 }; } plan.fehler = 'Hier findet sie nichts.'; }
    else { t = { k: werkzeug, x: Math.max(0, Math.min(W, x)), y: Math.max(0, Math.min(H, y)), fig: blick }; if (werkzeug === 'nest') O.geist = t; O.kreis = { ...t, r: GERAETE[werkzeug].r }; plan.fehler = { giessen: 'Hier wächst nichts an. Bleib nah am Laub.', schablone: 'Hier passt schon alles.', nest: 'Das Nest braucht Laub und Abstand zu anderen.' }[werkzeug]; }
    plan.t = t; plan.w = t && R.wirkung(S, t); if (plan.w) { const w = plan.w, rot = werkzeug === 'schablone' || werkzeug === 'ziege' ? [...w.weg, ...w.faellt] : w.faellt; if (rot.length > 3) O.rot = B.flaeche(rot); if (w.dazu.length) O.neu = B.flaeche(w.dazu); } male(); const k = $('.klinge i'); if (k && plan.rest != null) k.style.transform = `scaleX(${plan.rest})`; else if (plan.punkte.length < 3 || werkzeug !== 'schere') tisch();
  }
  async function ja() {
    if (!amTun() || !plan || !plan.w) return; const mein = lauf, { t, w } = plan; plan = null; laeuft = true; tisch(); await fuehreAus(t, w, mein); if (mein !== lauf) return; laeuft = false;
    if (GERAETE[t.k] && GERAETE[t.k].frei) { werkzeug = 'schere'; speichere(); tisch(); male(); return; } nachSchnitt();
  }
  function nachSchnitt() { if (S.art === 'streit' && R.darfFahne(S)) { S.phase = 'fahne'; steckt = -1; speichere(); tisch(); male(); } else naechster(); }

  /* ---------- Blätter ---------- */
  function hilfe(danach) {
    const P = (icon, text) => `<div class="punkt">${icon}<span>${text}</span></div>`;
    blatt.hidden = false; blatt.innerHTML = `<div><h2>So geht’s</h2>
      ${P(B.ICON.schere, '<b>Schneiden.</b> Zieh die Schere durchs Laub. Die Spitze sitzt über deinem Finger. Was nicht mehr am Stamm hängt, fällt ab.')}
      ${P(B.zeichen({ id: 'huhn' }), '<b>Drei Kunden.</b> Jeder will eine andere Figur. Tipp auf eine Karte, dann siehst du ihre Linie. Ganz innen ist altes Holz, da kommt keiner durch.')}
      ${P(B.ICON.fahne, '<b>Fähnchen.</b> Du hast für jede Figur eines, und nach jedem Schnitt darfst du eines einstecken. Wer früher steckt, bekommt den höheren Wert.')}
      ${P(B.ICON.stern, '<b>Zahltag.</b> Am Ende zählt nur die Figur, der die Hecke am ähnlichsten sieht: Wert mal Ähnlichkeit. Bei 70 % ist ein Zehner 70 Punkte wert.')}
      ${P(B.ICON.giessen, '<b>Nachwachsen.</b> Nach jeder Runde treibt die Hecke aus. Gießen geht immer, die anderen Geräte nur einmal je Garten.')}
      <button class="gross" data-t="gelesen">Verstanden</button></div>`; blatt.los = danach || null;
  }
  function pause() { if (!S) return; blatt.hidden = false; blatt.innerHTML = `<div><h2>Pause</h2><p>Der Spielstand bleibt gespeichert.</p><button class="gross" data-t="zu">Weiterschneiden</button><button class="gross leise" data-t="hilfe">So geht’s</button><button class="gross leise" data-t="ton2">Ton ${buch.ton ? 'ausschalten' : 'einschalten'}</button><button class="gross leise" data-t="raus">Zum Eingang</button></div>`; }

  const TUT = {
    heim: () => Bande.home(), hilfe: () => hilfe(), raus: () => eingang(), pause, zu: () => { blatt.hidden = true; },
    ton: (k, b) => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichere(); b.innerHTML = tonbild(); }, ton2: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichere(); pause(); },
    leute: (k) => { menschen = buch.leute = +k; buch.bots = null; sichere(); neuUnten(); }, bots: (k) => { buch.bots = +k; sichere(); neuUnten(); }, stufe: (k) => { buch.stufe = k; sichere(); neuUnten(); },
    streit, auftrag: (k) => auftrag(AUFTRAEGE[k], +k), tag: () => { const A = heute(R, window.Figuren); auftrag(A, A.nr); }, los: () => blatt.los && blatt.los(),
    weiter: () => { if (geladen) { const P = geladen; starte(P); } }, gelesen: () => { buch.gelesen = true; sichere(); blatt.hidden = true; if (blatt.los) blatt.los(); },
    kunde: (k) => { if (S.phase === 'fahne' && !ich().bot) { if (!laeuft) { steckt = blick = +k; Ton.spiel('klick'); male(); tisch(); } return; } if (S.art !== 'streit' || ich().bot) return; blick = +k; if (plan && werkzeug === 'schablone') { plane(); O.schere = null; } male(); tisch(); },
    stecken: () => { if (laeuft || S.phase !== 'fahne' || !R.stecke(S, steckt)) return; laeuft = true; steckt = -1; Ton.spiel('fahne'); tisch(); const m = lauf; warte(420).then(() => m === lauf && naechster()); },
    zeug: (k) => { if (!amTun()) return; werkzeug = k; plan = null; O = {}; male(); tisch(); }, nochmal: () => { plan = null; O = {}; male(); tisch(); }, ja, aussetzen: () => { if (amTun()) nachSchnitt(); }, spaeter: () => { if (!laeuft) naechster(); },
    garten: () => { document.querySelector('.urteil')?.remove(); R.pflanze(S); S.fertig = false; S.phase = 'schnitt'; gemalt = null; kopf(); tisch(); messen(); zug(true); }, schluss,
    nochmals: () => (typeof S.nr === 'string' ? TUT.tag() : auftrag(AUFTRAEGE[S.nr], S.nr)), naechster: () => auftrag(AUFTRAEGE[S.nr + 1], S.nr + 1),
  };
  /* Auswahl geändert: neu zeichnen, ohne nach oben zu springen */
  function neuUnten() { const y = $('.eingang').scrollTop; eingang(); $('.eingang').scrollTop = y; }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); if (!['ja', 'kunde', 'stecken'].includes(b.dataset.t)) Ton.spiel('klick'); TUT[b.dataset.t](b.dataset.k, b); });
  addEventListener('resize', () => { if (!S && $('.eingang')) neuUnten(); });
  Bande.onPause(() => {});
  /* Für die Tests */
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, get plan() { return plan; }, get werkzeug() { return werkzeug; }, get blick() { return blick; }, finger: (x, y) => { const r = vorn.getBoundingClientRect(); return [r.left + ox + x * f, r.top + fingerBei(oy + y * f)]; } };
  eingang();
})();
