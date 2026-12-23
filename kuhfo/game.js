/* Kuhfo: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, X = window.Texte, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, NAME = Bande.names, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const eins = (a) => a[Math.floor(Math.random() * a.length)];
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('kuhfo.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('kuhfo.' + k) : localStorage.setItem('kuhfo.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = Object.assign({ kuehe: {}, dauer: {}, stufe: 'normal', leute: 2, ton: true, kann: false, rollen: [0, 1, 2, 3, 4, 5] }, lies('buch', {})), sichern = () => merk('buch', buch);
  Ton.setze(buch.ton);
  /* wahl: {n: Karte in der Hand, w: was sie tut, c: angetipptes Feld}. w fehlt, wenn die Karte nur noch zuzustecken ist */
  let leute = Bande.players || buch.leute, S = null, laeuft = false, stand = 0, meldung = '', wahl = null, alt = [], eile = false, angehalten = false;
  const anzahl = () => Math.max(2, leute), nacht = (id) => R.NAECHTE.find((n) => n.id === id), farben = (id) => { const [f, h] = B.FARBEN[id] || B.FARBEN.schiff; return `style="--f:${f};--h:${h}"`; };
  const titel = (s) => (s.nr_nacht ? `Dauernacht, ${s.nr_nacht}. Nacht` : nacht(s.id).name), wie = (o) => (o.art === 'kuh' ? X.KUEHE[o.wer] : o.art === 'heu' ? 'Heuballen' : R.WESEN[o.art].name);
  const herde = (da) => `<span class="herde" role="img" aria-label="${da.filter(Boolean).length} von 3 Kühen">${[0, 1, 2].map((w) => B.kuhkopf(w, da[w])).join('')}</span>`, ersten = (n) => [0, 1, 2].map((w) => w < n), noch = () => [0, 1, 2].map((w) => R.kuehe(S).some((k) => k.wer === w));
  const tempo = () => (window.TEMPO || 1) * (eile ? 0.4 : 1);
  /** Eine Bewegung über ms Millisekunden. Steht still, solange die App angehalten ist */
  const lauf = (ms, f) => new Promise((ok) => { let t = 0, vor = performance.now(); const st = stand, s = () => { if (st !== stand) return ok(); const j = performance.now(); if (!angehalten) t += (j - vor) / (ms * tempo()); vor = j; f(Math.min(1, t)); if (t < 1) requestAnimationFrame(s); else ok(); }; s(); }), warte = (ms) => lauf(ms, () => {});

  /* ---------- Autokino ---------- */
  function kino() {
    S = null; stand++; laeuft = false; zu(); document.title = 'Kuhfo'; const offen = R.NAECHTE.findIndex((a) => !buch.kuehe[a.id]), bis = offen < 0 ? 99 : offen, spiel = lies('lauf', null), n = anzahl();
    const plakat = (a, i) => { const sperre = i > bis, k = buch.kuehe[a.id]; return `<button class="plakat ${sperre ? 'zu' : ''} ${i === bis && !spiel ? 'neu' : ''}" ${farben(a.id)} data-t="nacht" data-k="${a.id}" ${sperre ? 'disabled' : ''}>${B.plakat(a.id)}<span class="titel"><b>${a.name}</b></span>${k ? herde(ersten(k)) : ''}${sperre ? '<span class="bald">Demnächst</span>' : ''}</button>`; };
    app.innerHTML = `<div class="kino"><header><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('heim')}</button><i></i><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${B.zeichen(buch.ton ? 'an' : 'aus')}</button><button class="rund frage" data-t="regeln" aria-label="Regeln">?</button></header>
      <svg class="leinwand" viewBox="0 0 360 196" role="img" aria-label="Kuhfo">${B.Q(14, 0, 332, 150, '#fff3d9', 3)}${B.Q(21, 7, 318, 136, '#2c2470', 2)}${[[40, 24], [80, 58], [120, 20], [205, 22], [322, 30], [310, 92], [44, 92]].map(([x, y]) => B.K(x, y, 1.8, '#fff')).join('')}
      <path d="M21 143V122q70-14 160-4t158-2v27z" fill="#1d5a4c"/><path d="M247 56h42l24 82h-90z" fill="#e9ff6b" opacity=".45"/>${B.G('translate(268 54) scale(1.500)', B.ufo())}${B.G('translate(266 122)', `<g class="schwebt">${B.kuh(0)}</g>`)}${B.G('translate(222 139) scale(.62)', B.ALIEN.gruen())}
      <text x="34" y="88" font-size="64" fill="#a5e23c" transform="rotate(-4 34 88)">Kuhfo</text><text x="38" y="108" font-size="14.500" fill="#fff3d9" transform="rotate(-4 34 88)">Sie wollen nur die Kühe</text>
      ${B.Q(60, 150, 9, 46, '#5c5290')}${B.Q(291, 150, 9, 46, '#5c5290')}${[[20, '#c93b52'], [135, '#3f8fc4'], [250, '#d98f12']].map(([x, f]) => B.G(`translate(${x} 160)`, B.P('M12 14Q16 0 28 0H58Q70 0 76 14Z', f) + B.P('M18 14q3-9 10-9h13v9zM45 5h12q8 0 12 9H45z', '#141036') + B.Q(0, 13, 90, 16, f, 7) + B.K(20, 29, 8, '#0f0b2a') + B.K(70, 29, 8, '#0f0b2a') + B.Q(0, 18, 5, 5, '#ff5a4a', 2) + B.Q(85, 18, 5, 5, '#ff5a4a', 2))).join('')}</svg>
      <div class="innen"><p class="vor">Außerirdische landen auf eurem Hof. Verteidigt eure drei Kühe zusammen, bis der Hahn kräht.</p>
      ${Bande.players ? '' : `<div class="zahl" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}
      <div class="team n${n}">${Array.from({ length: n }, (_, i) => { const r = R.ROLLEN[buch.rollen[i]]; return `<button style="--h:${['#ff8a80', '#8fb4ff', '#ffd23d', '#5fe0a0', '#ff9fd8', '#7deaf0'][i]}" data-t="rolle" data-k="${i}" aria-label="${NAME[i]}: ${r.name}. ${r.text} Antippen zum Tauschen.">${B.kopf(i)}<b>${r.name}</b><small>${r.text}</small></button>`; }).join('')}</div><p class="tippen">${leute === 1 ? 'Allein führst du beide. ' : ''}Tippt auf jemanden, wenn er etwas anderes können soll.</p>
      ${spiel ? `<button class="breit neu" data-t="weiter">${B.portrait('gruen')}<span><b>Weiterspielen</b><small>${titel(spiel)}, ${ZU[spiel.leute]}</small></span></button>` : ''}
      <div class="plakate">${R.NAECHTE.map(plakat).join('')}</div>
      <button class="breit" data-t="dauer">${B.portrait('ufo')}<span><b>Dauernacht</b><small>Eine Nacht nach der anderen, jedes Mal mehr UFOs. Rekord ${ZU[leute]}: ${buch.dauer[leute] || 0}</small></span></button></div></div>`;
  }

  /* ---------- Blätter ---------- */
  function zeig(html, art = '') { blatt.innerHTML = `<div class="${art}">${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  function zu() { blatt.hidden = true; blatt.innerHTML = ''; }
  const zeile = (z, t, k = '') => `<div class="punktzeile"><span class="platte ${k}">${z}</span><p>${t}</p></div>`;
  const kartenzeile = (k) => zeile(B.karte(k), `<b>${R.KARTE[k].name}.</b> ${R.KARTE[k].text}`, 'k'), wesenzeile = (w) => zeile(B.portrait(w), `<b>${R.WESEN[w].name}.</b> ${R.WESEN[w].text}`);
  const neues = (l) => l.map((k) => { if (k.startsWith('k:')) return kartenzeile(k.slice(2)); if (k.startsWith('w:')) return wesenzeile(k.slice(2)); const [b, n, t] = X.NEU[k]; return zeile(b.includes(':') ? B.portrait(b.slice(2)) : B.zeichen(b), `<b>${n}.</b> ${t}`); }).join('');
  const SO = () => zeile(B.zeichen('karten'), '<b>Spielt zwei Karten pro Zug.</b> Karte antippen, dann antippen, wen es trifft, dann die Richtung. Alles lässt sich zurücknehmen, bis ihr auf „Fertig“ tippt.') + zeile(B.zeichen('ufo'), '<b>Danach sind die Außerirdischen dran.</b> Sie beamen, landen und laufen. Was sie vorhaben, seht ihr vorher.');
  function regeln() {
    zeig(`<h2>So geht’s</h2>${SO()}${zeile(B.zeichen('hahn'), '<b>Haltet durch, bis der Hahn kräht,</b> oder verjagt alle. Verloren ist, wenn keine Kuh mehr da ist.')}${zeile(B.zeichen('steck'), '<b>Zustecken.</b> Einmal pro Zug könnt ihr eine Karte dem Nächsten geben. Kostet nichts, ihr zieht nach.')}${neues(['strahl', 'beule', 'mist', 'kreis', 'schiff'])}<h2>Karten</h2>${Object.keys(R.KARTE).map(kartenzeile).join('')}<h2>Wer da landet</h2>${Object.keys(R.WESEN).map(wesenzeile).join('')}<button class="gross" data-t="zu">Alles klar</button>`);
  }
  let vor = null;
  function briefing(id) {
    const a = nacht(id); vor = id;
    zeig(`<div class="kopfplakat" ${farben(id)}>${B.plakat(id)}<div><h2>${a.name}</h2><p>${a.text}</p></div></div>${id === 'milch' && !buch.kann ? SO() : ''}${neues(a.neu)}
      <div class="stufen" role="group" aria-label="Schwierigkeit">${Object.entries(R.STUFEN).map(([k, s]) => `<button data-t="stufe" data-k="${k}" aria-pressed="${k === buch.stufe}">${s.name}</button>`).join('')}</div><p class="klein">${R.STUFEN[buch.stufe].text}</p>
      <button class="gross" data-t="los">Film ab</button><button class="leise" data-t="zu">Zurück</button>`);
  }
  const kartenText = (k) => (R.rolle(S) === 'kraft' ? { gabel: 'Schiebt eines drei Felder weit.', schlauch: 'Schwemmt eine Reihe oder Spalte zwei Felder weiter.', boeller: 'Alle daneben fliegen zwei Felder weg.' }[k] : 0) || R.KARTE[k].text;
  function leut(i) { const r = R.ROLLEN[S.rollen[i]]; zeig(`<h2>${NAME[i]}</h2><p><b>${r.name}.</b> ${r.text}</p>${[...new Set(S.hand[i])].map((k) => { const n = S.hand[i].filter((q) => q === k).length; return zeile(B.karte(k), `<b>${n > 1 ? n + '-mal ' : ''}${R.KARTE[k].name}.</b> ${R.KARTE[k].text}`, 'k'); }).join('')}<button class="gross" data-t="zu">Zurück</button>`); }

  /* ---------- Hof ---------- */
  const F = 60, mitte = (c) => [(c % R.B) * F + 30, Math.floor(c / R.B) * F + 51];
  const V = {}; /* was gerade zu sehen ist: Nummer -> {art, wer, hp, x, y, hoch, gr, dreh} */
  function start(id, o = {}) { zu(); S = R.neu(id, { leute, stufe: buch.stufe, rollen: buch.rollen, ...o }); if (o.nr) S.nr_nacht = o.nr; merk('lauf', S); betrete(); }
  function dauerStart(nr = 1, kuehe = 3) { start('dauer', { nacht: R.dauernacht(nr, anzahl()), nr, kuehe }); }
  function betrete() {
    stand++; laeuft = false; wahl = null; alt = []; eile = false; meldung = S.zug ? '' : eins(X.LOS); document.title = titel(S); Object.keys(V).forEach((k) => delete V[k]);
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="menue" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div class="stand"></div><div id="feld"><svg id="hof" viewBox="-14 -30 388 462" role="application" aria-label="Hof"><g>${grund()}</g><g id="marken"></g><g id="wesen"></g><g id="drauf"></g><g id="rufe"></g></svg></div><section id="pult"></section></div>`;
    const h = $('#hof'); h.addEventListener('pointerdown', druck); h.addEventListener('pointerup', los); abgleich(); alles(); banner();
  }
  function grund() {
    let s = B.Q(-600, -600, 1600, 1700, '#1d4a4a') + B.Q(-6, -6, 372, 432, '#8a5a34', 5) + B.Q(0, 0, 360, 420, '#2f7257');
    for (let c = 0; c < R.B * R.H; c++) { const x = c % R.B, y = (c / R.B) | 0; if ((x + y) % 2) s += B.Q(x * F, y * F, F, F, '#35805f'); if ((c * 7) % 5 === 1) s += B.L(`M${x * F + 14} ${y * F + 40}l2-6M${x * F + 19} ${y * F + 40}l1-7M${x * F + 24} ${y * F + 40}l3-5`, '#4fa277', 2); }
    for (let x = 0; x <= 360; x += 60) s += B.Q(x - 4, -13, 8, 14, '#c98f5a', 2) + B.Q(x - 4, 416, 8, 14, '#c98f5a', 2); for (let y = 60; y < 420; y += 60) s += B.Q(-10, y - 7, 8, 14, '#c98f5a', 2) + B.Q(362, y - 7, 8, 14, '#c98f5a', 2);
    [...S.hof].forEach((z, c) => { if (B.HOF[z]) s += B.G(`translate(${(c % R.B) * F} ${((c / R.B) | 0) * F})`, B.HOF[z]()); }); return s;
  }
  function abgleich() { const da = new Set(); S.dinge.forEach((o) => { const [x, y] = mitte(o.c); da.add(String(o.i)); V[o.i] = { art: o.art, wer: o.wer, hp: o.hp, x, y, hoch: 0, gr: 1, dreh: 0 }; }); Object.keys(V).forEach((k) => { if (!da.has(k)) delete V[k]; }); wesen(); }
  const huelle = {};
  function wesen() {
    const g = $('#wesen'); if (!g) return; const liste = Object.entries(V).sort((a, b) => a[1].y - b[1].y || a[0] - b[0]), da = [];
    liste.forEach(([k, o]) => {
      const art = [o.art, o.wer, o.hp].join(); let e = huelle[k];
      if (!e || e.parentNode !== g || e.dataset.a !== art) { if (e) e.remove(); e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.dataset.a = art; e.innerHTML = `<ellipse rx="21" ry="5" cy="-1" fill="#0d2b2e" opacity=".4"/><g class="k">${B.ding(o)}</g>${o.hp ? `<g class="p">${Array.from({ length: o.hp }, (_, i) => B.K((i - (o.hp - 1) / 2) * 11, 3, 4.800, '#fff', `stroke="${B.T}" stroke-width="2"`)).join('')}</g>` : ''}`; huelle[k] = e; }
      e.setAttribute('transform', `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})`); e.children[1].setAttribute('transform', `translate(0 ${(-o.hoch).toFixed(1)}) rotate(${o.dreh.toFixed(1)} 0 -22) scale(${o.gr.toFixed(3)})`); e.children[0].setAttribute('opacity', Math.max(0, 0.4 - o.hoch / 200)); if (e.children[2]) e.children[2].style.display = o.hoch > 12 || o.gr < 0.9 ? 'none' : ''; da.push(e);
    });
    [...g.children].forEach((e) => { if (!da.includes(e)) e.remove(); }); da.forEach((e, i) => { if (g.children[i] !== e) g.insertBefore(e, g.children[i] || null); });
  }
  function ruf(x, y, t, f = '#fff') { setz(`<g transform="translate(${Math.min(310, Math.max(50, x))} ${Math.max(6, y)})"><text class="ruf" style="fill:${f}">${t}</text></g>`, 1200); }
  /** Ein Bild für kurze Zeit über den Hof legen */
  function setz(html, ms) { const g = $('#rufe'); if (!g) return null; const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = html; g.append(e); if (ms) setTimeout(() => e.remove(), ms * (window.TEMPO || 1)); return e; }
  const svg = (k, x, y, n, kl = '', f = B.T) => `<svg class="${kl}" x="${x - n / 2}" y="${y - n / 2}" width="${n}" height="${n}" color="${f}" viewBox="0 0 32 32">${B.Z[k]}</svg>`;

  /* ---------- Anzeigen ---------- */
  function alles() { kopfzeile(); marken(); pult(); }
  function kopfzeile() {
    $('#leute').innerHTML = S.hand.map((_, i) => `<button class="wer ${i === S.dran ? 'dran' : ''}" style="--c:${FARBE[i]}" data-t="leut" data-k="${i}" aria-label="${NAME[i]}${i === S.dran ? ', ist dran' : ''}. Karten ansehen">${B.kopf(i)}</button>`).join('');
    const rest = S.dauer - S.zug, u = S.landung.length + [...S.wellen.slice(S.zug + 2).join('')].length; $('.stand').innerHTML = `${herde(noch())}${S.schiff ? `<span aria-label="Mutterschiff ${S.schiff.voll} von ${S.schiff.max} voll">${B.portrait('schiff')}${S.schiff.voll}/${S.schiff.max}</span>` : ''}<span aria-label="Noch ${u} UFOs">${B.zeichen('ufo')}noch ${u}</span><span class="${rest < 3 ? 'bald' : ''}" aria-label="Der Hahn kräht in ${rest} Zügen">${B.zeichen('hahn')}in ${rest} ${rest === 1 ? 'Zug' : 'Zügen'}</span>`;
  }
  const PFEIL = 'M-13-11L15 0-13 11-6 0Z', kasten = (c, f, m = '', r = 6) => { const x = (c % R.B) * F, y = Math.floor(c / R.B) * F; return `<rect x="${x + 3}" y="${y + 3}" width="54" height="54" rx="${r}" fill="${f}" ${m}/>`; };
  function marken() {
    const g = $('#marken'), d = $('#drauf'); if (!g) return; let s = '', o = ''; if (laeuft || S.ende) { g.innerHTML = d.innerHTML = ''; return; }
    if (S.schiff && S.schiff.zone) { const c = S.schiff.zone[0], x = (c % R.B) * F, y = Math.floor(c / R.B) * F; s += `<rect class="atmet" x="${x + 3}" y="${y + 3}" width="114" height="114" rx="12" fill="#e9ff6b" fill-opacity=".45" stroke="#e9ff6b" stroke-width="5" stroke-dasharray="10 8"/>`; }
    S.landung.forEach((l) => { const [x, y] = mitte(l.c); s += B.O(x, y - 4, 24, 8, '#0d2b2e', 'opacity=".55"') + `<path d="M${x - 11} ${y - 40}h22l13 36h-48z" fill="#cfe8ff" opacity=".35"/>` + B.G(`translate(${x} ${y - 4}) scale(.5)`, `<g opacity=".8">${B.ding({ art: l.art, hp: 2 })}</g>`); o += B.G(`translate(${x} ${y - 38}) scale(.72)`, `<g class="puls">${B.ufo()}</g>`); });
    const weg = R.gefahr(S);
    R.aliens(S).forEach((q) => { if (q.d < 0) return; const t = R.strahl(S, q), c = t.felder[t.felder.length - 1], [x, y] = mitte(q.c); if (c === undefined) return; const [a, b] = mitte(c), h = q.d % 2 ? 1 : 0, p = h ? `M${x} ${y - 25}L${a} ${b - 44}V${b - 2}L${x} ${y - 17}Z` : `M${x - 5} ${y - 22}L${a - 22} ${b - 20}H${a + 22}L${x + 5} ${y - 22}Z`; s += kasten(c, '#e9ff6b', 'opacity=".55"') + `<path class="atmet" d="${p}" fill="#e9ff6b"/>`; o += `<path class="flirrt" d="M${x} ${y - 20}L${a} ${b - 20}" stroke="#e9ff6b" stroke-width="3.500" stroke-dasharray="4 12" stroke-linecap="round" fill="none"/>`; });
    if (wahl && wahl.w) {
      const Z = R.ziele(S, wahl.w), dann = R.dann(wahl.w), f = FARBE[S.dran], rand = `stroke="#fff" stroke-width="4"`;
      if (wahl.c === undefined) { const flaeche = !['ding', 'alien', 'kuh'].includes((R.KARTE[wahl.w] || {}).ziel || 'ding'); Z.forEach((c) => { s += flaeche ? `<g opacity=".85">${B.K(...mitte(c).map((v, i) => v - i * 21), 7, '#fff', `stroke="${B.T}" stroke-width="2.500"`)}</g>` : kasten(c, '#ffffff33', rand); }); }
      else { const [x, y] = [(wahl.c % R.B) * F + 30, Math.floor(wahl.c / R.B) * F + 30];
        if (wahl.w === 'schlauch') R.linie(wahl.c, 1).concat(R.linie(wahl.c, 0)).forEach((c) => { s += kasten(c, '#3aa0ff66'); });
        s += kasten(wahl.c, '#ffffff44', rand); if (dann === 'richtung') [0, 1, 2, 3].forEach((q) => { const a = x + [0, 1, 0, -1][q] * 50, b = y + [-1, 0, 1, 0][q] * 50; o += `<g transform="translate(${Math.min(366, Math.max(-6, a))} ${Math.min(424, Math.max(-8, b))}) rotate(${q * 90 - 90})"><g class="puls">${B.K(0, 0, 21, f, `stroke="#fff" stroke-width="3.500"`)}<path d="${PFEIL}" fill="${AUF[S.dran]}"/></g></g>`; });
        else R.zweite(S, wahl.w, wahl.c).forEach((c) => { o += `<g class="puls">${B.K((c % R.B) * F + 30, Math.floor(c / R.B) * F + 30, 12, f, 'stroke="#fff" stroke-width="3.500"')}</g>`; }); }
    }
    weg.forEach((i) => { const q = R.ding(S, i), [x, y] = mitte(q.c), k = q.art === 'kuh'; if (wahl && wahl.c !== undefined && !k) return; o += `<g transform="translate(${x + 21} ${y - 42})"><g class="puls">${B.K(0, 0, 12, k ? '#e8332f' : '#a5e23c', `stroke="#fff" stroke-width="3"`)}<text y="6.500" text-anchor="middle" font-size="19" fill="${k ? '#fff' : B.T}">!</text></g></g>`; }); g.innerHTML = s; d.innerHTML = o;
  }
  function hinweis() {
    if (wahl && wahl.n === undefined) return wahl.c === undefined ? '<b>Kuh locken.</b> Welche Kuh geht ein Feld?' : '<b>Wohin</b> soll sie gehen?';
    if (wahl && wahl.w) { const w = wahl.w, k = R.KARTE[w], da = R.dann(w); if (!R.ziele(S, w).length) return `<b>${k ? k.name : 'Tritt'}.</b> Dafür ist gerade niemand da.`; if (wahl.c === undefined) return `<b>${k ? k.name : 'Tritt'}.</b> ${k ? kartenText(w) : 'Schiebt eines ein Feld weit.'} ${k && k.ziel === 'feld' ? 'Welches Feld?' : k && k.ziel === 'frei' ? 'Wohin damit?' : k && k.ziel === 'kuh' ? 'Welche?' : 'Wen?'}`; return da === 'richtung' ? (w === 'most' ? '<b>Wohin soll er beamen?</b> Tippt auf einen Pfeil.' : '<b>In welche Richtung?</b> Pfeil antippen oder gleich wischen.') : '<b>Wohin?</b> Tippt auf einen Punkt.'; }
    const g = R.gefahr(S).map((i) => R.ding(S, i)).filter((o) => o.art === 'kuh'), rest = S.limit - S.gespielt, warn = g.length ? `<b>${g.length > 1 ? `${g.length} Kühe sind` : `${wie(g[0])} ist`} in Gefahr!</b>` : '';
    if (meldung) return meldung; if (!buch.kann && !S.gespielt) return `${warn || `<b>${NAME[S.dran]} ist dran.</b>`} Tippt unten auf eine Karte.`; if (!rest) return `${warn || '<b>Sieht gut aus.</b>'} ${g.length ? 'Nehmt zurück oder opfert sie.' : 'Tippt auf „Fertig“, dann sind die anderen dran.'}`;
    return `${warn || `<b>${NAME[S.dran]} ist dran.</b>`} Noch ${rest === 1 ? 'eine Karte' : rest + ' Karten'}.`;
  }
  function pult() {
    const el = $('#pult'); if (!el) return; const i = S.dran, r = R.rolle(S), aus = laeuft ? 'disabled' : '', voll = S.gespielt >= S.limit, kuhweg = !laeuft && R.gefahr(S).some((k) => R.ding(S, k).art === 'kuh'); el.style.setProperty('--c', FARBE[i]); el.style.setProperty('--auf', AUF[i]);
    const SONDER = { kuh: ['Eine Kuh ein Feld locken', S.gelockt], tritt: ['Karte als Tritt spielen', voll], tausch: ['Karte gegen eine neue tauschen', S.getauscht], nacht: ['Diesen Zug vier Karten spielen', S.eule[i]] }[r];
    el.innerHTML = `<p class="text" role="status"><span>${laeuft ? meldung : hinweis()}</span></p><div class="hand ${voll ? 'zu' : ''} ${S.hand[i].length > 4 ? 'eng' : ''}">${S.hand[i].map((k, n) => `<button data-t="karte" data-k="${n}" aria-pressed="${!!wahl && wahl.n === n}" aria-label="${R.KARTE[k].name}. ${R.KARTE[k].text}" ${aus}>${B.karte(k)}<b>${R.KARTE[k].name}</b></button>`).join('')}</div>
      <div class="reihe"><button class="knopf" data-t="zurueck" aria-label="Zurücknehmen" ${laeuft || !alt.length ? 'disabled' : ''}>${B.zeichen('zurueck')}</button><button class="knopf gib" data-t="stecke" aria-label="Karte ${NAME[R.naechster(S)]} zustecken" ${laeuft || S.gesteckt ? 'disabled' : ''}>${B.zeichen('steck')}${B.kopf(R.naechster(S))}</button>${SONDER ? `<button class="knopf ${wahl && (wahl.w === 'tritt' || wahl.w === 'locken') ? 'an' : ''}" data-t="sonder" aria-label="${SONDER[0]}" ${laeuft || SONDER[1] ? 'disabled' : ''}>${B.zeichen(r)}</button>` : ''}<button class="gross ${kuhweg ? 'eile' : ''}" data-t="fertig" ${aus}>${kuhweg ? 'Kuh opfern' : 'Fertig'}</button></div>`;
  }
  const sag = (t) => { meldung = t; pult(); }, spruch = (k, o) => eins(X.MELDUNG[k]).replace('$', o ? `<b>${wie(o)}</b>` : '');
  function banner() { const f = $('#feld'); if (!f) return; const a = $('#banner'); if (a) a.remove(); f.insertAdjacentHTML('beforeend', `<div id="banner" style="--c:${FARBE[S.dran]};--auf:${AUF[S.dran]}">${B.kopf(S.dran)}<span>${NAME[S.dran]} ist dran</span></div>`); const b = $('#banner'); setTimeout(() => b.remove(), 1050 * (window.TEMPO || 1)); Ton.spiel('dran'); }

  /* ---------- Tippen und Wischen ---------- */
  const punkt = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform($('#hof').getScreenCTM().inverse()), zelle = (p) => { const x = Math.floor(p.x / F), y = Math.floor(p.y / F); return x < 0 || y < 0 || x >= R.B || y >= R.H ? -1 : y * R.B + x; }, richtung = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
  let von = null;
  function druck(e) { Ton.wecke(); if (laeuft) { eile = true; return; } von = { p: punkt(e), id: e.pointerId }; try { $('#hof').setPointerCapture(e.pointerId); } catch (f) { /* geht auch ohne */ } }
  function los(e) {
    if (!von || laeuft || !S || S.ende) { von = null; return; } const p = punkt(e), a = von.p, dx = p.x - a.x, dy = p.y - a.y; von = null; const weit = Math.hypot(dx, dy) > 24, c = zelle(a);
    if (weit && wahl && wahl.w && R.dann(wahl.w) === 'richtung' && (R.ziele(S, wahl.w).includes(c) || wahl.c !== undefined)) { if (R.ziele(S, wahl.w).includes(c)) wahl.c = c; return tu({ c: wahl.c, d: richtung(dx, dy) }); }
    tipp(c, a);
  }
  function tipp(c, p) {
    const o = c >= 0 ? R.auf(S, c) : null; if (wahl && !wahl.w) wahl = null;
    if (wahl && wahl.c !== undefined) {
      const da = R.dann(wahl.w), nah = Math.hypot(p.x - (wahl.c % R.B) * F - 30, p.y - Math.floor(wahl.c / R.B) * F - 30) < 17; /* am Rand ragen die Pfeile ins eigene Feld */
      if (c === wahl.c && (da !== 'richtung' || nah)) { delete wahl.c; Ton.spiel('klick'); return alles(); }
      if (da === 'richtung') { const x = p.x - (wahl.c % R.B) * F - 30, y = p.y - Math.floor(wahl.c / R.B) * F - 30; if (Math.hypot(x, y) < 92 || !R.ziele(S, wahl.w).includes(c)) return tu({ c: wahl.c, d: richtung(x, y) }); wahl.c = c; Ton.spiel('klick'); return alles(); }
      if (R.zweite(S, wahl.w, wahl.c).includes(c)) return tu({ c: wahl.c, z: c }); delete wahl.c; if (!R.ziele(S, wahl.w).includes(c)) return alles();
    }
    if (wahl && R.ziele(S, wahl.w).includes(c)) { Ton.spiel('klick'); if (!R.dann(wahl.w)) return tu({ c }); wahl.c = c; return alles(); }
    if (c < 0) { wahl = null; return alles(); } const l = S.landung.find((q) => q.c === c), z = S.hof[c]; if (wahl && !o && !l) { Ton.spiel('nein'); return; }
    Ton.spiel('klick'); wahl = null; meldung = o ? (o.art === 'kuh' ? `<b>${wie(o)}.</b> Kaut, steht im Weg und will hierbleiben.` : o.art === 'heu' ? '<b>Heuballen.</b> Hält einen Strahl auf, dann ist er weg.' : `<b>${R.WESEN[o.art].name}.</b> ${R.WESEN[o.art].text}`) : l ? `<b>Hier landet gleich: ${R.WESEN[l.art].name}.</b> Steht da schon wer, dreht das UFO um.` : z === 'M' ? '<b>Der Misthaufen.</b> Wer hineinrutscht, fliegt sofort heim.' : z === 'O' ? '<b>Kornkreis.</b> Hier hinein, beim anderen heraus.' : ''; alles();
  }
  async function tu(z) {
    const st = stand, davor = R.kopie(S), w = wahl; let E; if (w.n === undefined) E = R.locke(S, z.c, z.z); else E = R.spiele(S, w.n, { ...z, tritt: w.w === 'tritt' }); if (!E) { Ton.spiel('nein'); return; }
    alt.push(davor); wahl = null; laeuft = true; eile = false; meldung = ''; marken(); pult(); await zeige(E); if (st !== stand) return; abgleich(); laeuft = false; if (S.ende) return ende(); merk('lauf', S); alles(); if (S.gespielt >= S.limit || S.zug > 1) kannEs();
  }
  const kannEs = () => { if (!buch.kann && S.zug > 1) { buch.kann = true; sichern(); } };

  /* ---------- Zeigen, was passiert ---------- */
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  const funke = (x, y) => setz(`<g transform="translate(${x} ${y})"><g class="funke"><svg x="-22" y="-22" width="44" height="44" viewBox="0 0 32 32">${B.Z.stoss}</svg></g></g>`, 400);
  async function geht(e) { const o = V[e.i]; if (!o) return; const p = [[o.x, o.y], ...e.weg.map(mitte)], n = p.length - 1, hoch = o.art === 'huepf' ? 20 : 6; await lauf(170 * n, (t) => { const u = Math.min(n - 1e-6, t * n), i = Math.floor(u), v = u - i; o.x = p[i][0] + (p[i + 1][0] - p[i][0]) * v; o.y = p[i][1] + (p[i + 1][1] - p[i][1]) * v; o.hoch = t < 1 ? Math.abs(Math.sin(v * Math.PI)) * hoch : 0; wesen(); }); }
  async function vorspiel(e) { /* die Karte selbst */
    const [x, y] = mitte(e.c), d = e.d; Ton.spiel(e.k); const flieg = async (html, a, b, ms, dreh = 0) => { const q = setz(html); if (!q) return; await lauf(ms, (t) => q.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t} ${a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * (dreh ? 40 : 0)}) rotate(${dreh * t})`)); q.remove(); };
    const bild = (k, n) => `<svg x="${-n / 2}" y="${-n / 2}" width="${n}" height="${n}" viewBox="0 0 48 48">${B.SPIEL[k]()}</svg>`;
    if (e.k === 'rudi') { const von_ = [x - DX[d] * 260, y - 22 - DY[d] * 260]; await flieg(bild('rudi', 58), von_, [x - DX[d] * 34, y - 22 - DY[d] * 34], 380); }
    else if (e.k === 'stiefel') { await flieg(bild('stiefel', 40), [180, 450], [x, y - 24], 300, 400); funke(x, y - 24); }
    else if (e.k === 'schlauch') { const q = setz(`<path d="${d % 2 ? `M${d === 1 ? -10 : 370} ${y - 20}H${d === 1 ? 370 : -10}` : `M${x} ${d === 2 ? -10 : 430}V${d === 2 ? 430 : -10}`}" stroke="#7cc4ff" stroke-width="26" stroke-linecap="round" fill="none" opacity=".8" stroke-dasharray="460" stroke-dashoffset="460"/>`), p = q.firstChild; await lauf(300, (t) => p.setAttribute('stroke-dashoffset', 460 * (1 - t))); setTimeout(() => q.remove(), 200); }
    else if (e.k === 'boeller') { const q = setz(B.G(`translate(${x} ${y - 21})`, bild('boeller', 38))); await warte(260); q.remove(); setz(`<g transform="translate(${x} ${y - 21})"><g class="funke"><svg x="-60" y="-60" width="120" height="120" viewBox="0 0 32 32">${B.Z.stoss}</svg></g></g>`, 400); }
    else if (e.k === 'gabel' || e.k === 'tritt') await flieg(B.G(`rotate(${e.k === 'gabel' ? d * 90 + 45 - 90 + 90 : 0})`, bild(e.k, 42)), [x - DX[d] * 66, y - 22 - DY[d] * 66], [x - DX[d] * 30, y - 22 - DY[d] * 30], 150);
    else if (e.k === 'most') await flieg(bild('most', 38), [180, 450], [x, y - 24], 320, 360);
    else if (e.k === 'kran') { /* der Haken kommt mit „hebt“ */ } else await warte(80);
  }
  const ABGANG = {
    async mist(o) { Ton.spiel('mist'); await lauf(320, (t) => { o.gr = 1 - t * 0.9; o.dreh = t * 200; wesen(); }); }, async platz(o) { funke(o.x, o.y - 16); await lauf(140, (t) => { o.gr = 1 - t * 0.95; wesen(); }); },
    async heim(o) { Ton.spiel('heim'); const q = setz(B.G('scale(1.100)', B.ufo())); await lauf(620, (t) => { o.hoch = t * t * 420; o.dreh = Math.sin(t * 22) * 14; q.setAttribute('transform', `translate(${o.x} ${o.y - o.hoch + 2})`); wesen(); }); q.remove(); },
    async strahl(o) { await lauf(420, (t) => { o.hoch = t * 130; o.dreh = t * 330; o.gr = 1 - t * 0.95; wesen(); }); }, async zufrieden(o) { await lauf(420, (t) => { o.hoch = t * t * 420; wesen(); }); }, async sog(o) { await lauf(520, (t) => { o.hoch = t * t * 380; o.dreh = t * 200; o.gr = 1 - t * 0.5; wesen(); }); },
  };
  async function zeige(E) {
    const st = stand; for (let n = 0; n < E.length; n++) {
      if (st !== stand) return; const e = E[n], o = V[e.i];
      if (e.t === 'karte') await vorspiel(e);
      else if (e.t === 'geht') { const l = [e]; while (E[n + 1] && ['geht', 'zielt'].includes(E[n + 1].t)) { n++; if (E[n].t === 'geht') l.push(E[n]); } if (o && o.art === 'kuh') Ton.spiel('glocke'); await Promise.all(l.map(geht)); }
      else if (e.t === 'schub' && o) { const a = [o.x, o.y], b = mitte(e.nach), w = Math.hypot(b[0] - a[0], b[1] - a[1]) / F; if (w > 0) { Ton.spiel('schub'); await lauf(70 + 75 * w, (t) => { o.x = a[0] + (b[0] - a[0]) * t; o.y = a[1] + (b[1] - a[1]) * t; o.dreh = DX[e.d] * 9; wesen(); }); }
        if (e.stoss) { Ton.spiel('stoss'); funke(b[0] + DX[e.d] * 28, b[1] - 22 + DY[e.d] * 28); await lauf(150, (t) => { const s = Math.sin(t * Math.PI) * 13; o.x = b[0] + DX[e.d] * s; o.y = b[1] + DY[e.d] * s; o.dreh = DX[e.d] * 9 * (1 - t); wesen(); }); } o.dreh = 0; }
      else if (e.t === 'beule' && o) { o.hp = Math.max(1, e.hp); wesen(); if (e.hp > 0) { Ton.spiel('aua'); ruf(o.x, o.y - 52, 'Aua!'); await lauf(120, (t) => { o.gr = 1 - Math.sin(t * Math.PI) * 0.18; wesen(); }); } }
      else if (e.t === 'raus' && o) { const kuh = e.art === 'kuh'; ruf(o.x, o.y - 50, kuh ? 'Muuuh!' : eins(X.WEG[e.wie]), kuh ? '#ff8a80' : '#e9ff6b'); if (kuh) Ton.spiel('muh'); if (kuh || e.art === 'kostuem' && e.wie === 'strahl') meldung = spruch(kuh ? 'kuh' : 'kostuem', o); else if (e.art !== 'heu' && X.MELDUNG[e.wie] && !/ist weg|Milchstraße|befördert/.test(meldung)) meldung = spruch(e.wie, o); pult(); await ABGANG[e.wie](o); delete V[e.i]; wesen(); kopfzeile(); }
      else if (e.t === 'muh' && o) { Ton.spiel('muh'); ruf(o.x, o.y - 50, 'Muh!'); meldung = spruch('muh'); } else if (e.t === 'enttarnt' && o) { o.art = 'gruen'; wesen(); sag(spruch('enttarnt')); }
      else if (e.t === 'teilt' && o) { Ton.spiel('teilt'); o.hp = 1; const [x, y] = mitte(e.c), q = V[e.neu] = { art: 'blobb', hp: 1, x: o.x, y: o.y, hoch: 0, gr: 1, dreh: 0 }, a = [o.x, o.y]; meldung = spruch('teilt'); await lauf(240, (t) => { q.x = a[0] + (x - a[0]) * t; q.y = a[1] + (y - a[1]) * t; q.hoch = Math.sin(t * Math.PI) * 22; wesen(); }); }
      else if (e.t === 'kreis' && o) { Ton.spiel('kreis'); meldung = spruch('kreis'); await lauf(200, (t) => { o.gr = 1 - t * 0.95; o.dreh = t * 360; wesen(); }); [o.x, o.y] = mitte(e.nach); await lauf(200, (t) => { o.gr = 0.05 + t * 0.95; o.dreh = (1 - t) * 360; wesen(); }); }
      else if (e.t === 'hebt' && o) { const a = [o.x, o.y], b = mitte(e.nach), q = setz(B.L('M0-500V0', '#e8edf8', 3) + B.L('M0 0q7 4 4 10t-10 3', '#e8edf8', 4)); await lauf(520, (t) => { const h = Math.sin(t * Math.PI) * 46; o.x = a[0] + (b[0] - a[0]) * t; o.y = a[1] + (b[1] - a[1]) * t; o.hoch = h; q.setAttribute('transform', `translate(${o.x} ${o.y - h - 58})`); wesen(); }); q.remove(); o.hoch = 0; }
      else if (e.t === 'heu') { const h = R.ding(S, e.i), [x, y] = mitte(h.c), q = V[e.i] = { art: 'heu', x, y, hoch: 0, gr: 1, dreh: 0 }; await lauf(220, (t) => { q.hoch = (1 - t) * (1 - t) * 160; wesen(); }); }
      else if (e.t === 'most' && o) { ruf(o.x, o.y - 52, 'Hicks!', '#ffd23d'); await lauf(260, (t) => { o.dreh = Math.sin(t * Math.PI * 4) * 16; wesen(); }); o.dreh = 0; }
      else if (e.t === 'strahl' && o) { const c = e.felder[e.felder.length - 1]; if (c === undefined) continue; Ton.spiel('strahl'); const [a, b] = mitte(c); setz(`<g class="puls"><path d="M${o.x} ${o.y - 20}L${a} ${b - 20}" stroke="#e9ff6b" stroke-width="30" stroke-linecap="round" opacity=".55"/><path d="M${o.x} ${o.y - 20}L${a} ${b - 20}" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>`, 460); if (e.trifft < 0) meldung = spruch('leer'); pult(); await warte(e.trifft < 0 ? 380 : 260); }
      else if (e.t === 'sog') { const [x, y] = mitte(e.zone[0]); Ton.spiel('sog'); const q = setz(`<path d="M-26-60h52l40 150H-66z" fill="#e9ff6b" opacity=".5"/>${B.G('translate(0 -60) scale(.9)', B.schiff())}`); await lauf(380, (t) => q.setAttribute('transform', `translate(${x + 30} ${(y - 30) * t - 150 * (1 - t)})`)); let k = n; while (E[k + 1] && (E[k + 1].wie === 'sog' || E[k + 1].t === 'voll')) k++; const l = E.slice(n + 1, k + 1).filter((r) => r.t === 'raus'); if (l.length) { l.forEach((r) => { const p = V[r.i]; ruf(p.x, p.y - 40, r.art === 'kuh' ? 'Muuuh!' : eins(X.WEG.sog), r.art === 'kuh' ? '#ff8a80' : '#e9ff6b'); }); if (l.some((r) => r.art === 'kuh')) { Ton.spiel('muh'); meldung = spruch('kuh', V[l.find((r) => r.art === 'kuh').i]); } else if (l.some((r) => r.art !== 'heu')) meldung = spruch('sog'); pult(); await Promise.all(l.map((r) => ABGANG.sog(V[r.i]))); l.forEach((r) => delete V[r.i]); kopfzeile(); } n = k; if (st !== stand) return; if (S.ende !== 'geplatzt') await lauf(300, (t) => q.setAttribute('transform', `translate(${x + 30} ${(y - 30) * (1 - t) - 200 * t})`)); else for (let j = 0; j < 5; j++) { funke(x - 40 + j * 35, y - 90 + (j % 2) * 40); Ton.spiel('boeller'); await warte(170); } q.remove(); }
      else if (e.t === 'landet') { const l = [e]; while (E[n + 1] && E[n + 1].t === 'landet') l.push(E[++n]); Ton.spiel('landet'); l.forEach((r) => { const [x, y] = mitte(r.c); r.u = setz(B.ufo()); r.p = V[r.i] = { art: r.art, hp: R.WESEN[r.art].nerven, x, y, hoch: 0, gr: 0.02, dreh: 0 }; }); await lauf(460, (t) => { l.forEach((r) => { const u = Math.sin(Math.min(1, t * 1.05) * Math.PI); r.u.setAttribute('transform', `translate(${r.p.x} ${r.p.y - 60 - (1 - u) * 260})`); r.p.gr = Math.max(0.02, Math.min(1, t * 2.4 - 0.9)); }); wesen(); }); l.forEach((r) => r.u.remove()); }
      else if (e.t === 'besetzt') { const [x, y] = mitte(e.c), q = setz(B.ufo()); await lauf(300, (t) => q.setAttribute('transform', `translate(${x} ${y - 40 - (1 - t) * 260})`)); Ton.spiel('stoss'); funke(x, y - 46); ruf(x, y - 70, 'Bonk!', '#ffd23d'); sag(spruch('besetzt')); await lauf(340, (t) => q.setAttribute('transform', `translate(${x + t * 200} ${y - 40 - t * 300}) rotate(${t * 40})`)); q.remove(); }
    }
  }
  async function fertig() {
    if (laeuft || S.ende) return; const st = stand, wer = S.dran; laeuft = true; eile = false; wahl = null; alt = []; meldung = ''; marken(); const E = R.fertig(S), N = R.kopie(S); if (S.ende) merk('lauf', null); else merk('lauf', S);
    S.dran = wer; S.hand[wer] = []; pult(); meldung = spruch('fertig'); pult(); await zeige(E); if (st !== stand) return; S = N; abgleich(); kannEs(); if (S.ende) return ende(); await warte(450); if (st !== stand) return; laeuft = false; if (!/weg|Milchstraße|befördert|Gespräch|Kostüm/.test(meldung)) meldung = ''; alles(); banner();
  }
  async function ende() {
    const st = stand, ok = R.geschafft(S), k = R.sterne(S); laeuft = true; merk('lauf', null); marken(); kopfzeile(); meldung = { verjagt: '<b>Alle verjagt!</b> Kein einziges UFO mehr am Himmel.', morgen: '<b>Kikeriki!</b> Der Hahn kräht, die UFOs müssen heim.', geplatzt: '<b>Zu viel gegessen!</b> Das Mutterschiff ist geplatzt.', kuhlos: '<b>Die Wiese ist leer.</b> Alle Kühe sind im All.' }[S.ende]; pult(); Ton.spiel(ok ? (S.ende === 'morgen' ? 'hahn' : 'sieg') : 'aus');
    if (ok) for (let p = 0; p < S.leute; p++) Bande.win(p); await warte(1500); if (st !== stand) return; const [zitat, blattl] = eins(X.KRITIK[k]), i = R.NAECHTE.findIndex((n) => n.id === S.id), nx = R.NAECHTE[i + 1];
    const kopf = `<div class="kritik" ${farben(S.id)}>${herde(noch())}<blockquote>„${zitat}“</blockquote><cite>${blattl}</cite></div>`, zahl = `<p>${S.weg === 1 ? 'Ein Außerirdischer' : `${S.weg} Außerirdische`} verjagt.</p>`;
    if (S.nr_nacht) { const g = S.nr_nacht - (ok ? 0 : 1), rekord = g > (buch.dauer[S.leute] || 0); if (rekord) buch.dauer[S.leute] = g; sichern();
      return zeig(ok ? `${kopf}<h2>Nacht ${S.nr_nacht} überstanden</h2>${zahl}<p class="klein">${k < 3 ? 'Eine Kuh kommt über Nacht zurück.' : 'Alle Kühe sind fit für die nächste Nacht.'}</p><button class="gross" data-t="naechste">Nächste Nacht</button><button class="leise" data-t="kino">Schlafen gehen</button>` : `${kopf}<h2>Aus und Muh</h2><p>${g === 1 ? 'Eine Nacht' : g + ' Nächte'} überstanden. ${rekord ? '<b>Neuer Rekord!</b>' : `Euer Rekord: ${buch.dauer[S.leute] || 0}.`}</p><button class="gross" data-t="dauer">Neue Dauernacht</button><button class="leise" data-t="kino">Zur Auswahl</button>`, 'mitte'); }
    if (k > (buch.kuehe[S.id] || 0)) buch.kuehe[S.id] = k; sichern();
    zeig(`${kopf}<h2>${ok ? (k === 3 ? 'Alle Kühe gerettet!' : k === 2 ? 'Zwei Kühe gerettet' : 'Eine Kuh gerettet') : 'Aus und Muh'}</h2>${zahl}${ok && nx ? `<button class="gross" data-t="nacht" data-k="${nx.id}">Weiter: ${nx.name}</button>` : ''}<button class="gross ${ok && nx ? 'zwei' : ''}" data-t="nochmal">Nochmal</button><button class="leise" data-t="kino">Zur Auswahl</button>`, 'mitte');
  }

  /* ---------- Knöpfe ---------- */
  function menue() { zeig(`<h2>${titel(S)}</h2><button class="gross" data-t="zu">Weiterspielen</button><button class="gross zwei" data-t="regeln">So geht’s</button><button class="gross zwei" data-t="tonspiel">Ton ${buch.ton ? 'aus' : 'an'}</button>${S.nr_nacht ? '' : '<button class="gross zwei" data-t="nochmal">Von vorn</button>'}<button class="leise" data-t="kino">Zur Auswahl</button>`); }
  const schalte = () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); }, bleib = (f) => { const y = $('.kino').scrollTop; f(); $('.kino').scrollTop = y; };
  const TUT = {
    heim: () => Bande.home(), kino, zu, menue, regeln, ton: () => { schalte(); bleib(kino); }, tonspiel: () => { schalte(); menue(); }, nacht: (k) => { if (S) kino(); briefing(k); }, stufe: (k) => { buch.stufe = k; sichern(); const y = blatt.scrollTop; briefing(vor); blatt.scrollTop = y; }, los: () => start(vor), nochmal: () => start(S.id), dauer: () => dauerStart(), naechste: () => dauerStart(S.nr_nacht + 1, Math.min(3, R.kuehe(S).length + 1)), leut: (k) => { if (!laeuft) leut(+k); },
    leute: (k) => { leute = +k; buch.leute = leute; sichern(); bleib(kino); }, rolle: (k) => { const i = +k, r = buch.rollen, q = (r[i] + 1) % 6, j = r.indexOf(q); [r[i], r[j]] = [r[j], r[i]]; sichern(); bleib(kino); },
    weiter: () => { S = lies('lauf', null); if (!S || !S.hand || (!S.nr_nacht && !nacht(S.id))) { merk('lauf', null); return kino(); } if (!Bande.players) leute = S.leute; zu(); betrete(); },
    karte: (k) => {
      const n = +k, weg = wahl && wahl.n === n, voll = S.gespielt >= S.limit; Ton.spiel('karte'); meldung = ''; wahl = weg || (voll && S.gesteckt) ? null : { n, w: voll ? '' : S.hand[S.dran][n] };
      if (voll && !weg) meldung = S.gesteckt ? '<b>Genug gespielt.</b> Tippt auf „Fertig“.' : `<b>Genug gespielt.</b> Aber zustecken geht noch: ${NAME[R.naechster(S)]} freut sich.`; alles();
    },
    stecke: () => { const n = wahl ? wahl.n : -1; if (!(n >= 0)) { meldung = `<b>Zustecken.</b> Erst eine Karte antippen, dann hier: ${NAME[R.naechster(S)]} bekommt sie.`; Ton.spiel('klick'); return pult(); } const davor = R.kopie(S), k = S.hand[S.dran][n]; wahl = null; if (!R.stecke(S, n)) { Ton.spiel('nein'); meldung = `<b>${NAME[R.naechster(S)]}</b> hat schon beide Hände voll.`; return alles(); } alt.push(davor); Ton.spiel('karte'); meldung = `<b>${NAME[R.naechster(S)]}</b> bekommt: ${R.KARTE[k].name}.`; merk('lauf', S); alles(); },
    sonder: () => {
      const r = R.rolle(S), sag_ = (t) => { meldung = t; Ton.spiel('klick'); alles(); };
      if (r === 'kuh') { wahl = wahl && wahl.w === 'locken' ? null : { w: 'locken' }; return sag_(''); }
      if (r === 'tritt') { if (!wahl || wahl.n === undefined) return sag_('<b>Tritt.</b> Erst eine Karte antippen, dann hier. Sie wird zum Tritt: ein Feld schieben.'); wahl = { n: wahl.n, w: wahl.w === 'tritt' ? S.hand[S.dran][wahl.n] : 'tritt' }; return sag_(''); }
      if (r === 'tausch') { const n = wahl ? wahl.n : -1; if (!(n >= 0)) return sag_('<b>Tauschen.</b> Erst eine Karte antippen, dann hier. Zurücknehmen geht danach nicht.'); if (R.tausche(S, n)) { alt = []; wahl = null; merk('lauf', S); return sag_(`Neu auf der Hand: <b>${R.KARTE[S.hand[S.dran][S.hand[S.dran].length - 1]].name}.</b>`); } return; }
      if (r === 'nacht') { alt.push(R.kopie(S)); R.wach(S); merk('lauf', S); wahl = null; return sag_('<b>Hellwach!</b> Diesen Zug darfst du vier Karten spielen.'); }
    },
    zurueck: () => { if (laeuft || !alt.length) return; S = alt.pop(); wahl = null; meldung = ''; Ton.spiel('zurueck'); abgleich(); merk('lauf', S); alles(); }, fertig,
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); if (!['fertig', 'karte', 'stecke', 'sonder', 'zurueck'].includes(b.dataset.t)) Ton.spiel('klick'); TUT[b.dataset.t](b.dataset.k); });
  addEventListener('contextmenu', (e) => e.preventDefault()); Bande.onPause((p) => { angehalten = p; });
  /* für den Test */
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, get wahl() { return wahl; }, feld: (c, dx = 0, dy = 0) => { const p = new DOMPoint((c % R.B) * F + 30 + dx * 46, Math.floor(c / R.B) * F + 30 + dy * 46).matrixTransform($('#hof').getScreenCTM()); return [p.x, p.y]; } };
  document.fonts.load('22px Knewave').catch(() => {}).then(kino);
})();
