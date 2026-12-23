/* Sofa so gut: Ablauf und Oberfläche. Die Regeln und die Physik stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, X = window.Texte, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, NAME = Bande.names, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const tempo = () => window.TEMPO || 1, warte = (ms) => new Promise((f) => setTimeout(f, ms * tempo())), eins = (a) => a[Math.floor(Math.random() * a.length)];
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('umzug.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('umzug.' + k) : localStorage.setItem('umzug.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = Object.assign({ sterne: {}, saison: {}, stufe: 'normal', leute: 2, ton: true, kann: false }, lies('buch', {})), sichern = () => merk('buch', buch);
  Ton.setze(buch.ton);
  let leute = Bande.players || buch.leute, S = null, W = null, laeuft = false, stand = 0, meldung = '', zug = null, angehalten = false;
  const wohnung = (id) => R.WOHNUNGEN.find((w) => w.id === id), anzahl = () => Math.max(2, leute);
  const stern = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'an' : ''}">${B.zeichen('stern')}</i>`).join('')}</span>`;

  /* ---------- Auftragsbuch ---------- */
  function haupt() {
    S = null; stand++; zu(); document.title = 'Sofa so gut'; const offen = R.WOHNUNGEN.findIndex((w) => !buch.sterne[w.id]), bis = offen < 0 ? 99 : offen, lauf = lies('lauf', null);
    const zeile = (w, i) => { const st = buch.sterne[w.id] || 0, sperre = i > bis; return `<button class="zeile ${sperre ? 'zu' : ''} ${i === bis && !lauf ? 'neu' : ''}" data-t="wohnung" data-k="${w.id}" ${sperre ? 'disabled' : ''}>${B.plan(w)}<span><b>${w.name}</b><small>${sperre ? 'Kommt nach dem Umzug davor.' : w.text}</small></span>${st ? stern(st) : ''}</button>`; };
    app.innerHTML = `<div class="haupt"><header><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('heim')}</button><h1>Sofa so gut</h1><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${B.zeichen(buch.ton ? 'an' : 'aus')}</button><button class="rund frage" data-t="regeln" aria-label="Regeln">?</button></header>
      <div class="buehne"><span class="f f1">${B.finger(0)}</span><span class="f f2">${B.finger(leute > 2 ? leute - 1 : 1)}</span><span class="sofa">${B.foto('sofa', 'angst', 300)}</span></div>
      <p class="vor">Zusammen schleppen, um Ecken fluchen, in den Wagen stapeln. Reihum zieht immer einer an einem Ende.</p>
      ${Bande.players ? '' : `<div class="zahl" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}
      <div class="liste">${lauf ? `<button class="zeile neu" data-t="weiter">${B.plan(wohnung(lauf.id))}<span><b>Weiterschleppen</b><small>${wohnung(lauf.id).name}, ${ZU[lauf.leute]}${lauf.saison ? `, Umzug ${lauf.saison} der Saison` : ''}</small></span></button>` : ''}
      ${R.WOHNUNGEN.map(zeile).join('')}
      <button class="zeile" data-t="saison"><span class="bildchen">${B.zeichen('laster')}</span><span><b>Umzugssaison</b><small>Ein Auftrag nach dem anderen, mit einer einzigen Kaution. Rekord ${ZU[leute]}: ${buch.saison[leute] || 0}</small></span></button></div></div>`;
  }

  /* ---------- Blätter ---------- */
  function zeig(html, art = '') { blatt.innerHTML = `<div class="${art}">${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  function zu() { blatt.hidden = true; }
  const bild = (k) => (k.startsWith('m:') ? B.foto(k.slice(2), 'angst', 56) : k === 'vase' ? B.ding((c) => B.vase(c, { x: 0, y: 4, heil: true }, 0)) : k === 'kater' ? B.ding((c) => B.kater(c, 0, 0, 0, true)) : k === 'nass' ? B.ding((c) => { c.fillStyle = '#a6d6f2'; c.fillRect(-22, -24, 44, 44); B.strich(c, 'M-15-9q7-7 15 0t15 0M-15 3q7-7 15 0t15 0', '#fff', 3); }) : k === 'gefaelle' ? B.ding((c) => B.strich(c, 'M6-12L-4-2 6 8M-4-12L-14-2-4 8M16-12L6-2 16 8', '#7a481f', 4)) : k === 'tuer' ? B.ding((c) => { B.kasten(c, -11, -18, 22, 36, 2, '#c4613a'); B.kasten(c, -7, -14, 14, 12, 1, '#a84c29'); B.kasten(c, -7, 2, 14, 12, 1, '#a84c29'); B.kreis(c, 7, 0, 2, '#ffd23d'); }) : B.zeichen(k));
  const punkt = (z, t, mehr = '') => `<div class="punkt"><span class="platte ${mehr}">${z}</span><p>${t}</p></div>`, neues = (w) => (w.neu || []).map((k) => { const [b, n, t] = X.NEU[k]; return punkt(bild(b), `<b>${n}.</b> ${t}`); }).join('');
  const SO = [['kopf', '<b>Pack einen weißen Punkt</b> und zieh. Dein Finger darf dabei irgendwo auf dem Bild sein. Das Möbel dreht sich dahin, wo du ziehst.'], ['hand', '<b>Einer zieht, der andere hält.</b> Die letzten zwei bleiben am Möbel stehen und helfen: So reicht deine Puste weiter. Hält jemand fest, dreht sich das Möbel um ihn.'], ['geld', '<b>Schrammen kosten Kaution.</b> Kurz anstoßen ist egal, an der Wand entlangschleifen nicht. Ist die Kaution weg, ist der Auftrag weg.'], ['laster', '<b>Alles muss ganz in den Wagen,</b> bevor die Züge aus sind. Drinnen darf es rumpeln.']];
  function werkpunkte() { return Object.entries(R.WERK).map(([k, w]) => punkt(B.zeichen(k), `<b>${w.name}.</b> ${w.text} Einmal pro Umzug.`)).join(''); }
  function regeln(imSpiel) { zeig(`<h2>So geht’s</h2>${SO.map(([k, t]) => (k === 'kopf' ? punkt(B.kopf(0), t, 'kopfbild') : punkt(B.zeichen(k), t))).join('')}${werkpunkte()}<h2>Was sonst noch schiefgeht</h2>${Object.keys(X.NEU).filter((k) => !['halten', 'eckbank'].includes(k)).map((k) => punkt(bild(X.NEU[k][0]), `<b>${X.NEU[k][1]}.</b> ${X.NEU[k][2]}`)).join('')}<button class="gross" data-t="${imSpiel ? 'zurueckspiel' : 'zu'}">Alles klar</button>`); }
  let vor = null;
  function briefing(id) {
    const w = wohnung(id); vor = id; zeig(`<h2>${w.name}</h2><p>${w.text}</p><div class="fracht">${w.stuecke.map((z) => B.foto(z[0], '', 92)).join('')}</div>${w.neu ? neues(w) : punkt(B.kopf(0), SO[0][1], 'kopfbild') + punkt(B.zeichen('laster'), SO[3][1])}
      <div class="stufen" role="group" aria-label="Schwierigkeit">${Object.entries(R.STUFEN).map(([k, s]) => `<button data-t="stufe" data-k="${k}" aria-pressed="${k === buch.stufe}">${s.name}</button>`).join('')}</div><p class="klein">${R.STUFEN[buch.stufe].text}</p>
      <button class="gross" data-t="los">Ärmel hoch</button><button class="leise" data-t="zu">Zurück</button>`);
  }

  /* ---------- Aufbau ---------- */
  function start(id, opt = {}) { zu(); S = R.neu(id, { leute, stufe: buch.stufe, ...opt }); S.saison = opt.saison || 0; merk('lauf', S); betrete(); }
  function saisonStart(nr = 1, kaution = 300, letzte = null) { const n = R.saison(nr, letzte); start(n.id, { sp: n.sp, faktor: n.faktor, kaution, saison: nr }); }
  let cv = null, cx = null, fest = null, mass = 1, ox = 0, oy = 0, dpr = 1;
  function betrete() {
    stand++; laeuft = false; zug = null; W = R.karte(S); fx.length = 0; lage = null; tuerlage = S.tueren.map((t) => (t.zu ? 1 : 0)); katze = null; fahrt = 0; meldung = S.zug ? '' : eins(X.LOS); document.title = wohnung(S.id).name;
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="menue" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div class="stand"></div><div id="feld"><canvas id="karte" role="img" aria-label="Grundriss: ${wohnung(S.id).name}"></canvas></div><section id="pult"></section></div>`;
    cv = $('#karte'); cx = cv.getContext('2d'); cv.addEventListener('pointerdown', runter); cv.addEventListener('pointermove', bewegt); cv.addEventListener('pointerup', hoch); cv.addEventListener('pointercancel', hoch); kopfzeile(); pult(); groesse(); banner(); schleife(stand);
  }
  function groesse() {
    if (!cv || !cv.isConnected) return; const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); mass = Math.min(w / 352, h / 449); ox = (w - 360 * mass) / 2; oy = (h - 449 * mass) / 2 - mass;
    fest = document.createElement('canvas'); fest.width = cv.width; fest.height = cv.height; const c = fest.getContext('2d'); c.setTransform(dpr * mass, 0, 0, dpr * mass, ox * dpr, oy * dpr); B.wohnung(c, W);
  }
  addEventListener('resize', groesse);
  function kopfzeile() {
    $('#leute').innerHTML = Array.from({ length: S.figuren }, (_, i) => `<span class="kopf ${i === S.dran ? 'an' : ''}" style="--c:${FARBE[i]}" role="img" aria-label="${NAME[i]}${i === S.dran ? ', ist dran' : ''}">${B.kopf(i)}</span>`).join('');
    const n = S.stuecke.filter((_, k) => R.drinnen(S, k)).length; $('.stand').innerHTML = `<span class="${S.kaution <= S.kautionMax * 0.3 ? 'knapp' : ''}" aria-label="${S.kaution} Euro Kaution">${B.zeichen('geld')}<b>${S.kaution} €</b></span><span aria-label="${n} von ${S.stuecke.length} im Wagen">${B.zeichen('laster')}<b>${n}/${S.stuecke.length}</b></span><span class="${S.zuege < 5 ? 'knapp' : ''}" aria-label="noch ${S.zuege} Züge">${B.zeichen('uhr')}<b>${S.zuege}</b></span>`;
  }
  function pult() {
    const el = $('#pult'); if (!el) return; const G = S.griff, i = S.dran; el.style.setProperty('--c', FARBE[i]); el.style.setProperty('--auf', AUF[i]);
    const alle = S.stuecke.every((_, k) => R.drinnen(S, k)), hf = G ? R.helfer(S, G.k) : [], m = G && R.MOEBEL[S.stuecke[G.k].art];
    const text = laeuft ? meldung : !G ? (!buch.kann && !S.zug ? '<span><b>Tipp auf einen weißen Punkt</b> am Möbel und zieh es Richtung Wagen.</span>' : `<span><b>${NAME[i]} ist dran.</b> ${meldung || 'Such dir einen weißen Punkt.'}</span>`) : alle ? '<span><b>Alles drin!</b> Klappe zu und weg.</span>' : meldung || `<span>Du hast <b>${m.der}</b>${hf.length ? `, ${hf.map((h) => NAME[h.wer]).join(' und ')} ${hf.length > 1 ? 'helfen' : 'hilft'}` : ''}. Zieh irgendwo auf dem Bild.</span>`;
    const kn = (k, aus) => `<button class="ding" data-t="werk" data-k="${k}" aria-pressed="${!!(G && G.werk[k])}" aria-label="${R.WERK[k].name}: ${R.WERK[k].text}" ${aus ? 'disabled' : ''}>${B.zeichen(k)}</button>`, spaet = !G || G.weg > 0;
    el.innerHTML = `<p class="text" role="status">${text}</p><div class="puste" aria-hidden="true"><i style="transform:scaleX(${G ? G.atem / G.max : laeuft ? 0 : 1})"></i></div><div class="reihe">${hf.length ? '' : kn('decke', laeuft || !S.werk.decke || spaet) + kn('rolle', laeuft || !S.werk.rolle || spaet) + kn('zurueck', laeuft || !S.werk.zurueck || !S.vorher)}${hf.map((h) => `<button class="haelt" data-t="halt" data-k="${h.wer}" aria-pressed="${G.anker === h.wer}">${B.kopf(h.wer)}<span>${G.anker === h.wer ? 'hält fest!' : 'hält fest?'}</span></button>`).join('')}${hf.length ? `<button class="ding" data-t="kiste" aria-label="Werkzeug">${B.zeichen(G.werk.decke ? 'decke' : G.werk.rolle ? 'rolle' : 'decke')}</button>` : ''}<button class="gross ${G && G.weg > 0 || alle ? '' : 'matt'}" data-t="fertig" ${laeuft ? 'disabled' : ''}>${alle ? 'Klappe zu' : G && G.weg > 0 ? 'Fertig' : 'Abwarten'}</button></div>`;
  }
  const sag = (t) => { meldung = t ? `<span>${t}</span>` : ''; pult(); };

  /* ---------- Finger auf der Leinwand ---------- */
  const ort = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / mass, (e.clientY - r.top - oy) / mass]; }, OBEN = 5;
  function treffer(x, y) {
    let best = null, d = Math.max(17, 25 / mass); S.stuecke.forEach((q, k) => R.form(q.art, q.sp).griffe.forEach((_, h) => { if (R.besetzt(S, k, h)) return; const [a, b] = R.griff(q, h), e = Math.hypot(a - x, b - OBEN - y); if (e < d) { d = e; best = { k, h }; } }));
    if (best) return best; const F = R.kasten([[x - 2, y + 2], [x + 2, y + 2], [x + 2, y + 6], [x - 2, y + 6]]), k = S.stuecke.findIndex((q) => R.welt(q).some((t) => R.schnitt(t, F))); if (k < 0) return null;
    d = 1e9; R.form(S.stuecke[k].art, S.stuecke[k].sp).griffe.forEach((_, h) => { if (R.besetzt(S, k, h)) return; const [a, b] = R.griff(S.stuecke[k], h), e = Math.hypot(a - x, b - OBEN - y); if (e < d) { d = e; best = { k, h }; } }); return best;
  }
  function runter(e) {
    Ton.wecke(); if (laeuft || !S || S.ende || zug || !blatt.hidden) return; const [x, y] = ort(e); let G = S.griff, tipp = null;
    if (G) { const h = R.helfer(S, G.k).find((q) => { const [a, b] = kopfort(q); return Math.hypot(a - x, b - y) < 15; }); if (h) tipp = h.wer; }
    if (tipp === null && !(G && G.weg > 0)) { const t = treffer(x, y); if (t && (!G || t.k !== G.k || t.h !== G.h)) { R.packe(S, t.k, t.h); Ton.spiel('pack'); meldung = ''; G = S.griff; pult(); } }
    if (!G) return; try { cv.setPointerCapture(e.pointerId); } catch (f) { /* künstliche Berührung */ } const [hx, hy] = R.griff(S.stuecke[G.k], G.h); zug = { id: e.pointerId, x0: x, y0: y, x, y, hx, hy, tipp, weit: false };
  }
  function bewegt(e) { if (!zug || e.pointerId !== zug.id) return; [zug.x, zug.y] = ort(e); if (Math.hypot(zug.x - zug.x0, zug.y - zug.y0) > 5) zug.weit = true; }
  function hoch(e) { if (!zug || e.pointerId !== zug.id) return; const z = zug; zug = null; if (z.tipp !== null && !z.weit) halt(z.tipp); else if (S.griff && !laeuft) { if (S.griff.weg > 0) meldung = ''; pult(); kopfzeile(); } }
  function halt(wer) { R.halte(S, wer); Ton.spiel('fest'); meldung = S.griff.anker >= 0 ? `<span><b>${NAME[wer]} hält fest.</b> Jetzt dreht sich alles um diese Stelle.</span>` : ''; pult(); }
  /** Ein Bild lang ziehen */
  let klemm = 0;
  function ziehen(dt) {
    const G = S.griff; if (!zug || !G || !zug.weit) return; const erst = !G.weg; let tx = zug.hx + zug.x - zug.x0, ty = zug.hy + zug.y - zug.y0; const o = S.stuecke[G.k], [px, py] = R.griff(o, G.h), l = Math.hypot(tx - px, ty - py);
    if (l > 46) { const f = 1 - 46 / l; zug.hx -= (tx - px) * f; zug.hy -= (ty - py) * f; tx -= (tx - px) * f; ty -= (ty - py) * f; } /* der Finger zieht das Gummiband nicht endlos lang */
    zug.tx = tx; zug.ty = ty; if (l < 0.7) return; const weg = G.weg, E = R.zieh(S, tx, ty, 340 * dt); if (G.weg > weg) Ton.schleif(); E.forEach(schaden);
    if (G.klemmt && l > 14 && performance.now() - klemm > 1100) { klemm = performance.now(); Ton.spiel('rumms'); ruf(px, py - 12, eins(X.KLEMMT), '#fff'); wackel = klemm; }
    const p = $('.puste i'); if (p) p.style.transform = `scaleX(${G.atem / G.max})`; if (erst && G.weg) { meldung = ''; pult(); if (!buch.kann) { buch.kann = true; sichern(); } }
    if (S.kaution <= 0 || G.atem <= 0) { zug = null; if (G.atem <= 0 && S.kaution > 0) ruf(px, py - 14, 'Puh!', '#fff'); fertig(); }
  }
  let wackel = 0; const aua = {};
  function schaden(e) {
    const minus = () => ruf(e.x, e.y - 14, `−${e.p} €`, '#ffd23d'); if (navigator.vibrate) navigator.vibrate(e.t === 'schramme' ? 40 : 90); wackel = performance.now();
    if (e.t === 'schramme') { Ton.spiel('kratz'); aua[e.k] = performance.now() + 900; staub(e.x, e.y, '#fff3dc'); minus(); meldung = `<span><b>${e.heikel ? 'Günther wird schlecht!' : 'Schramme!'}</b> ${e.heikel ? 'Er hat Wellengang gemeldet.' : eins(X.SCHRAMME)}</span>`; }
    else if (e.t === 'vase') { Ton.spiel('klirr'); staub(e.x, e.y, '#4a7fe0'); minus(); meldung = `<span><b>Klirr!</b> ${eins(X.VASE)}</span>`; } else { Ton.spiel('miau'); minus(); meldung = `<span><b>MIAUUU!</b> ${eins(X.KATER)}</span>`; }
    kopfzeile(); pult();
  }

  /* ---------- Zug zu Ende ---------- */
  let lage = null, tuerlage = [], katze = null, fahrt = 0; const weich = (t) => t * t * (3 - 2 * t);
  const lauf = (ms, f) => new Promise((ok) => { const t0 = performance.now(), d = ms * tempo(), st = stand, s = () => { if (st !== stand) return ok(); const t = Math.min(1, (performance.now() - t0) / d); f(t); if (t < 1) requestAnimationFrame(s); else ok(); }; s(); });
  async function fertig() {
    if (laeuft || !S || S.ende === 'geschafft') return; const st = stand, weg = () => st !== stand; zug = null; laeuft = true; const vorher = S.stuecke.map((_, k) => R.drinnen(S, k)), k = S.griff ? S.griff.k : -1, kat = S.kater && { x: S.kater.x, y: S.kater.y, auf: S.kater.auf };
    const E = R.fertig(S), erste = E.find((e) => e.vor); if (erste) lage = erste.vor; if (S.kater) katze = kat; if (!S.ende) merk('lauf', S); else merk('lauf', null);
    const wer = S.dran; S.dran = (wer + S.figuren - 1) % S.figuren; /* das Pult bleibt noch beim Alten */
    pult(); if (k >= 0 && !E.some((e) => e.t === 'gefaelle' || e.t === 'glitsch') && !S.ende && R.drinnen(S, k)) { Ton.spiel('drin'); }
    for (const e of E) {
      if (weg()) return;
      if (e.t === 'glitsch' || e.t === 'gefaelle') { Ton.spiel(e.t === 'glitsch' ? 'glitsch' : 'knarz'); sag(e.t === 'glitsch' ? '<b>Wuuuusch!</b> Frisch gewischt.' : '<b>Es rutscht!</b> Bergab geht es von selbst.'); await lauf(e.t === 'glitsch' ? 650 : 750, (t) => { const w = weich(t); lage = e.vor.map((v, i) => v.map((u, j) => u + (e.nach[i][j] - u) * w)); }); if (weg()) return; const naechste = E.slice(E.indexOf(e) + 1).find((n) => n.vor); lage = naechste ? naechste.vor : null; e.neben.forEach(schaden); if (e.neben.length) await warte(700); }
      else if (e.t === 'tuer') { if (e.klemmt) { sag('<b>Herr Grantl</b> kriegt die Tür nicht zu und schimpft.'); Ton.spiel('rumms'); await warte(1000); } else { sag(e.zu ? '<b>RUMMS!</b> Herr Grantl: „Es zieht!“' : '<b>Quieeetsch.</b> Herr Grantl lüftet wieder.'); Ton.spiel('tuer'); await lauf(420, (t) => { tuerlage[e.i] = e.zu ? weich(t) : 1 - weich(t); }); await warte(500); } }
      else if (e.t === 'kater') { if (e.auf >= 0) { Ton.spiel('miau'); sag(`<b>Karlo</b> hat es sich auf ${R.MOEBEL[S.stuecke[e.auf].art].der.replace(/^den /, 'dem ').replace(/^die /, 'der ').replace(/^das /, 'dem ')} bequem gemacht.`); } const [a, b] = e.von; await lauf(480, (t) => { katze = { x: a + (S.kater.x - a) * weich(t), y: b + (S.kater.y - b) * weich(t) - Math.sin(t * 3.14) * 16, auf: -1 }; }); katze = null; if (e.auf >= 0) await warte(700); }
    }
    if (weg()) return; S.dran = wer; lage = null; tuerlage = S.tueren.map((t) => (t.zu ? 1 : 0)); kopfzeile(); if (S.ende) return ende();
    if (!meldung || E.length) meldung = ''; if (S.zuege === 4) meldung = 'Nur noch vier Züge bis zum Feierabend!'; laeuft = false; pult(); banner();
  }
  async function ende() {
    const st = stand, n = R.sterne(S); laeuft = true; merk('lauf', null);
    if (S.ende === 'geschafft') { sag('<b>Klappe zu!</b> Und ab die Post.'); Ton.spiel('hup'); await warte(500); await lauf(1300, (t) => { fahrt = t * t * 150; }); } else { Ton.spiel('aus'); sag(S.ende === 'kaution' ? '<b>Die Kaution ist futsch.</b>' : '<b>Feierabend.</b> Es ist fünf.'); await warte(1500); }
    if (st !== stand) return; const ok = n > 0, w = wohnung(S.id), i = R.WOHNUNGEN.indexOf(w); if (ok) { Ton.spiel('sieg'); for (let p = 0; p < S.leute; p++) Bande.win(p); }
    if (S.saison) {
      const geschafft = S.saison - (ok ? 0 : 1), rekord = geschafft > (buch.saison[S.leute] || 0); if (rekord) { buch.saison[S.leute] = geschafft; sichern(); }
      return zeig(ok ? `<h2>Umzug ${S.saison} erledigt</h2><p class="urteil">${eins(X.URTEIL[n])}</p><p>Kaution: <b>${S.kaution} €</b>. Für den nächsten Auftrag gibt es 60 € dazu.</p><button class="gross" data-t="naechster">Nächster Auftrag</button><button class="leise" data-t="haupt">Schluss für heute</button>` : `<h2>Saison vorbei</h2><p class="urteil">${eins(X.URTEIL[S.ende])}</p><p>${geschafft === 1 ? 'Ein Umzug' : geschafft + ' Umzüge'} geschafft.${rekord ? ' <b>Neuer Rekord!</b>' : ` Euer Rekord: ${buch.saison[S.leute] || 0}.`}</p><button class="gross" data-t="saison">Neue Saison</button><button class="leise" data-t="haupt">Zur Auswahl</button>`, 'mitte');
    }
    if (n > (buch.sterne[S.id] || 0)) { buch.sterne[S.id] = n; sichern(); } const drin = S.stuecke.filter((_, k) => R.drinnen(S, k)).length, nx = R.WOHNUNGEN[i + 1], ziel = (an, t, v) => `<p class="${an ? 'an' : ''}">${B.zeichen('stern')}<span>${t}</span><b>${v}</b></p>`;
    zeig(`${stern(n)}<h2>${ok ? 'Alles drin!' : S.ende === 'kaution' ? 'Kaution futsch' : 'Feierabend'}</h2><p class="urteil">${eins(X.URTEIL[ok ? n : S.ende])}</p><div class="ziele">${ziel(ok, 'Alles im Wagen', `${drin}/${S.stuecke.length}`)}${ziel(ok && S.kaution >= S.kautionMax * 0.7, `Noch ${Math.ceil(S.kautionMax * 0.7)} € Kaution`, S.kaution + ' €')}${ziel(ok && S.zuege >= S.zuegeMax * 0.2, `Noch ${Math.ceil(S.zuegeMax * 0.3)} Züge übrig`, S.zuege)}</div>
      ${ok && nx ? `<button class="gross" data-t="wohnung" data-k="${nx.id}">Weiter: ${nx.name}</button>` : ''}<button class="gross ${ok ? 'zwei' : ''}" data-t="nochmal">Nochmal</button><button class="leise" data-t="haupt">Zur Auswahl</button>`, 'mitte');
  }

  /* ---------- Bild für Bild ---------- */
  const fx = [], ruf = (x, y, t, f) => fx.push({ a: 'ruf', x, y, t, f, t0: performance.now(), d: 1200 }), staub = (x, y, f) => { for (let i = 0; i < 9; i++) fx.push({ a: 'staub', x, y, f, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.7) * 60, r: 2 + Math.random() * 3, t0: performance.now(), d: 500 + Math.random() * 300 }); };
  function banner() { fx.push({ a: 'banner', i: S.dran, t0: performance.now(), d: 950 * tempo() }); }
  function kopfort(q) { const o = S.stuecke[q.k], [x, y] = R.griff(o, q.h), dx = x - o.x, dy = y - o.y, l = Math.hypot(dx, dy) || 1; return [x + (dx / l) * 7, y + (dy / l) * 7 - OBEN]; }
  function male(t) {
    const c = cx; c.setTransform(1, 0, 0, 1, 0, 0); if (fest) c.drawImage(fest, 0, 0); const wk = t - wackel < 260 ? Math.sin(t / 14) * 1.6 * (1 - (t - wackel) / 260) : 0; c.setTransform(dpr * mass, 0, 0, dpr * mass, (ox + wk) * dpr, oy * dpr);
    B.wagen(c, W, fahrt); S.narben.forEach((n) => B.narbe(c, n)); S.vasen.forEach((v) => { if (!v.heil) B.vase(c, v, t); }); const K = S.kater, G = S.griff;
    if (K && !S.ende) { const [x, y] = W.kater[K.ziel]; B.pfote(c, x, y); }
    const dinge = S.stuecke.map((q, k) => { const p = lage ? { ...q, x: lage[k][0], y: lage[k][1], a: lage[k][2] } : q, drin = R.drinnen(S, k); if (fahrt && drin) return { y: 900 + p.y, f: () => B.moebel(c, { ...p, y: p.y + fahrt }, { laune: 'zu', t }) }; const mein = G && G.k === k; let blick = [0.2, 0.5]; if (mein) { const [x, y] = R.griff(q, G.h), l = Math.hypot(x - q.x, y - q.y) || 1; blick = [(x - q.x) / l, (y - q.y) / l]; } return { y: p.y, f: () => B.moebel(c, p, { laune: aua[k] > t ? 'aua' : drin && !mein ? 'zu' : mein && zug && zug.weit ? 'angst' : '', blick, t }) }; });
    S.vasen.forEach((v) => { if (v.heil) dinge.push({ y: v.y, f: () => B.vase(c, v, t) }); }); W.tueren.forEach((d, i) => dinge.push({ y: d.y - (tuerlage[i] < 1 ? 30 : 0), f: () => B.tuer(c, d, S.tueren[i], tuerlage[i]) }));
    if (K) { const z = katze || { x: K.auf >= 0 ? S.stuecke[K.auf].x : K.x, y: K.auf >= 0 ? S.stuecke[K.auf].y - 6 : K.y, auf: K.auf }; if (!K.weg || katze) dinge.push({ y: z.auf >= 0 || katze ? 880 : z.y, f: () => B.kater(c, z.x, z.y, t, !!katze || z.auf < 0) }); }
    dinge.sort((a, b) => a.y - b.y).forEach((d) => d.f());
    /* Griffe */
    if (!laeuft && !S.ende && !(G && G.weg > 0)) S.stuecke.forEach((q, k) => { const drin = R.drinnen(S, k); R.form(q.art, q.sp).griffe.forEach((_, h) => { if (R.besetzt(S, k, h) || (G && G.k === k && G.h === h)) return; const [x, y] = R.griff(q, h), r = (drin ? 3.6 : 5) + (G ? 0 : Math.sin(t / 260) * 0.6); B.kreis(c, x, y - OBEN, r + 1.8, B.TINTE); B.kreis(c, x, y - OBEN, r, G && G.k !== k ? '#cfc6da' : '#fff'); }); });
    if (!S.ende || S.ende !== 'geschafft') S.haende.forEach((q) => { if (q.wer === S.dran && !laeuft) return; const [x, y] = kopfort(q); if (!lage) B.traeger(c, q.wer, x, y, 11, !!G && G.anker === q.wer); });
    if (G && !laeuft) { const [x, y] = kopfort(G), [hx, hy] = R.griff(S.stuecke[G.k], G.h); if (zug && zug.weit && zug.tx !== undefined) { c.setLineDash([1, 6]); B.strich(c, `M${hx} ${hy - OBEN}L${zug.tx} ${zug.ty - OBEN}`, FARBE[S.dran], 4); c.setLineDash([]); B.kreis(c, zug.tx, zug.ty - OBEN, 5, FARBE[S.dran]); } B.traeger(c, S.dran, x, y - (zug ? 0 : Math.abs(Math.sin(t / 240)) * 3), 14); }
    /* Beim allerersten Mal zeigt eine Hand, wie es geht */
    if (!buch.kann && !G && !laeuft && S.id === 'bude') { const p = (t % 1900) / 1900, q = S.stuecke[S.stuecke.length - 1], [x, y] = R.griff(q, 1), w = weich(Math.min(1, Math.max(0, (p - 0.2) / 0.6))); c.globalAlpha = p > 0.85 ? (1 - p) / 0.15 : 1; B.kreis(c, x + w * 62, y - OBEN + w * 30, 9, '#fff'); B.kreis(c, x + w * 62, y - OBEN + w * 30, 6, '#f23d3d'); c.globalAlpha = 1; }
    for (let i = fx.length - 1; i >= 0; i--) {
      const e = fx[i], p = (t - e.t0) / e.d; if (p >= 1) { fx.splice(i, 1); continue; } if (p < 0) continue;
      if (e.a === 'staub') { const s = (p * e.d) / 1000; c.globalAlpha = 1 - p; B.kreis(c, e.x + e.vx * s, e.y + e.vy * s + 60 * s * s, e.r, e.f); c.globalAlpha = 1; }
      else if (e.a === 'ruf') { c.save(); c.translate(Math.min(318, Math.max(42, e.x)), Math.max(24, e.y - p * 22)); const g = p < 0.15 ? p / 0.15 : 1; c.scale(g, g); c.globalAlpha = p > 0.75 ? (1 - p) * 4 : 1; c.font = '22px Schablone'; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = B.TINTE; c.strokeText(e.t, 0, 0); c.fillStyle = e.f; c.fillText(e.t, 0, 0); c.restore(); }
      else { const g = p < 0.2 ? weich(p / 0.2) : p > 0.75 ? 1 - weich((p - 0.75) / 0.25) : 1, w = 214; c.save(); c.translate(180 + (p < 0.5 ? -(1 - g) : 1 - g) * 330, 196); c.fillStyle = '#1a082e40'; c.fillRect(-w / 2, -22, w, 56); c.fillStyle = FARBE[e.i]; c.fillRect(-w / 2, -28, w, 56); B.traeger(c, e.i, -w / 2 + 33, 0, 22); c.fillStyle = AUF[e.i]; c.font = '25px Schablone'; c.textAlign = 'left'; c.fillText(`${NAME[e.i]} zieht`, -w / 2 + 66, 9); c.restore(); }
    }
  }
  function schleife(st) { let alt = performance.now(), n = 0; const s = (t0) => { if (st !== stand || !S) return; const t = performance.now(), dt = Math.min(0.05, (t - alt) / 1000); alt = t; n++; if (!angehalten) { if (!laeuft && zug) ziehen(dt); if (st === stand && (zug || laeuft || fx.length || n % 2)) male(t); } requestAnimationFrame(s); }; requestAnimationFrame(s); }

  /* ---------- Knöpfe ---------- */
  function menue() { zeig(`<h2>${wohnung(S.id).name}</h2>${S.saison ? `<p>Umzug ${S.saison} der Saison</p>` : ''}<button class="gross" data-t="zurueckspiel">Weiterschleppen</button><button class="gross zwei" data-t="regelnspiel">So geht’s</button><button class="gross zwei" data-t="tonspiel">Ton ${buch.ton ? 'aus' : 'an'}</button>${S.saison ? '' : '<button class="gross zwei" data-t="nochmal">Von vorn</button>'}<button class="leise" data-t="haupt">Zur Auswahl</button>`); }
  function kiste() { const G = S.griff, spaet = !G || G.weg > 0; zeig(`<h2>Werkzeug</h2>${Object.entries(R.WERK).map(([k, w]) => `<button class="punkt" data-t="werk" data-k="${k}" ${!S.werk[k] || (k === 'zurueck' ? !S.vorher : spaet) ? 'disabled style="opacity:.45"' : ''}><span class="platte">${B.zeichen(k)}</span><p><b>${w.name}.</b> ${w.text}${S.werk[k] ? (k !== 'zurueck' && spaet ? ' Nur vor dem ersten Zentimeter.' : '') : ' Schon verbraucht.'}</p></button>`).join('')}<button class="gross" data-t="zurueckspiel">Zurück</button>`); }
  function werk(k) {
    zu(); if (laeuft || !S) return; if (k === 'zurueck') { const V = R.zurueck(S); if (!V) return; const sai = S.saison; S = V; S.saison = sai; Ton.spiel('zurueck'); merk('lauf', S); zug = null; meldung = '<b>Das war nix.</b> Also das war nie.'; tuerlage = S.tueren.map((t) => (t.zu ? 1 : 0)); kopfzeile(); pult(); banner(); return; }
    if (R.werkzeug(S, k)) { Ton.spiel(k === 'decke' ? 'decke' : 'pack'); meldung = `<span><b>${R.WERK[k].name}!</b> ${R.WERK[k].text}</span>`; pult(); }
  }
  const TUT = {
    heim: () => Bande.home(), haupt, zu, ton: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); haupt(); }, tonspiel: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); menue(); }, regeln: () => regeln(false), regelnspiel: () => regeln(true),
    leute: (k) => { leute = +k; buch.leute = leute; sichern(); const y = $('.haupt').scrollTop; haupt(); $('.haupt').scrollTop = y; }, wohnung: briefing, stufe: (k) => { buch.stufe = k; sichern(); briefing(vor); }, los: () => start(vor), nochmal: () => start(S.id), weiter: () => { S = lies('lauf', null); if (!S || !wohnung(S.id)) { merk('lauf', null); return haupt(); } zu(); betrete(); },
    saison: () => saisonStart(), naechster: () => saisonStart(S.saison + 1, Math.min(450, S.kaution + 60), S.id), menue, zurueckspiel: zu, fertig, werk, kiste, halt: (k) => { if (!laeuft && S.griff) halt(+k); },
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); if (b.dataset.t !== 'fertig') Ton.spiel('klick'); TUT[b.dataset.t](b.dataset.k); });
  addEventListener('contextmenu', (e) => e.preventDefault()); Bande.onPause((p) => { angehalten = p; zug = null; });
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, ort: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + ox + x * mass, r.top + oy + y * mass]; }, kopfort };
  Promise.all([B.ladeKoepfe(), document.fonts.load('22px Schablone')]).catch(() => {}).then(haupt);
})();
