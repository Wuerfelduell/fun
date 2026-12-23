/* Gänsemarsch: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, X = window.Texte, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, NAME = Bande.names, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const eins = (a) => a[Math.floor(Math.random() * a.length)], gross = (t) => t[0].toUpperCase() + t.slice(1);
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('gaensemarsch.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('gaensemarsch.' + k) : localStorage.setItem('gaensemarsch.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = Object.assign({ sterne: {}, schicht: {}, stufe: 'normal', leute: 2, ton: true, kann: false, rollen: [0, 1, 2, 3, 4, 5] }, lies('buch', {})), sichern = () => merk('buch', buch);
  Ton.setze(buch.ton);
  let leute = Bande.players || buch.leute, S = null, laeuft = false, stand = 0, meldung = '', tausch = -1, alt = [], anz = 0, eile = false, angehalten = false;
  const anzahl = () => Math.max(2, leute), ausbruch = (id) => R.AUSBRUECHE.find((a) => a.id === id), T = (k) => R.TIERE[S.tiere[k].art];
  const stern = (n) => `<span class="sterne" role="img" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'an' : ''}">${B.zeichen('stern')}</i>`).join('')}</span>`;
  const tempo = () => (window.TEMPO || 1) * (eile ? 0.35 : 1);
  /** Warten, das beim Anhalten der App stehen bleibt */
  const warte = (ms) => lauf(ms, () => {});
  const lauf = (ms, f) => new Promise((ok) => { let t = 0, vor = performance.now(); const st = stand, s = () => { if (st !== stand) return ok(); const j = performance.now(); if (!angehalten) t += (j - vor) / (ms * tempo()); vor = j; f(Math.min(1, t)); if (t < 1) requestAnimationFrame(s); else ok(); }; s(); });

  /* ---------- Kassa ---------- */
  function kassa() {
    S = null; stand++; zu(); document.title = 'Gänsemarsch'; const offen = R.AUSBRUECHE.findIndex((a) => !buch.sterne[a.id]), bis = offen < 0 ? 99 : offen, spiel = lies('lauf', null), n = anzahl();
    const karte = (a, i) => { const sperre = i > bis; return `<button class="karte ${sperre ? 'zu' : ''} ${i === bis && !spiel ? 'neu' : ''}" data-t="ausbruch" data-k="${a.id}" ${sperre ? 'disabled' : ''}><span class="abriss">${[...new Set(a.tiere)].slice(0, 4).map((t) => B.tierbild(t)).join('')}</span><span class="was"><b>${a.name}</b><small>${sperre ? 'Erst den Ausbruch davor beenden.' : a.text}</small>${buch.sterne[a.id] ? stern(buch.sterne[a.id]) : ''}</span></button>`; };
    app.innerHTML = `<div class="kassa"><header><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('heim')}</button><h1>Gänsemarsch</h1><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${B.zeichen(buch.ton ? 'an' : 'aus')}</button><button class="rund frage" data-t="regeln" aria-label="Regeln">?</button></header>
      <svg class="parade" viewBox="0 0 360 118" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[['f', 318], ['gans', 268], ['elefant', 214], ['pinguin', 160], ['loewe', 108], ['maus', 60], ['kroko', 14]].map(([a, x]) => `<g transform="translate(${x} 106) scale(1.24)"><g class="geht">${a === 'f' ? B.figur(0, 0, false) : B.tier(a)}</g></g>`).join('')}</svg>
      <div class="innen"><p class="vor">Die Tiere sind los! Holt sie zusammen heim, schön hintereinander. Aber nicht jeder verträgt sich mit seinem Hintermann.</p>
      ${Bande.players ? '' : `<div class="zahl" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}
      <div class="team n${n}">${Array.from({ length: n }, (_, i) => { const r = R.ROLLEN[buch.rollen[i]]; return `<button data-t="rolle" data-k="${i}" aria-label="${NAME[i]}: ${r.name}. ${r.text} Antippen zum Tauschen.">${B.kopf(i)}<b>${B.sache(r.id)}${r.name}</b><small>${r.text}</small></button>`; }).join('')}</div><p class="tippen">${leute === 1 ? 'Allein führst du beide. ' : ''}Tippt auf jemanden, wenn er etwas anderes können soll.</p>
      <div class="karten">${spiel ? `<button class="karte neu" data-t="weiter"><span class="abriss">${B.zeichen('tatze')}</span><span class="was"><b>Weiterspielen</b><small>${spiel.schicht ? `Überstunden, Schicht ${spiel.schicht}` : ausbruch(spiel.id).name}, ${ZU[spiel.leute]}</small></span></button>` : ''}${R.AUSBRUECHE.map(karte).join('')}
      <button class="karte" data-t="schicht"><span class="abriss">${B.zeichen('uhr')}</span><span class="was"><b>Überstunden</b><small>Ein Ausbruch nach dem anderen, jedes Mal größer. Rekord ${ZU[leute]}: ${buch.schicht[leute] || 0}</small></span></button></div></div></div>`;
  }

  /* ---------- Blätter ---------- */
  function zeig(html, art = '') { blatt.innerHTML = `<div class="${art}">${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  function zu() { blatt.hidden = true; blatt.innerHTML = ''; }
  const bild = (k) => (k.startsWith('t:') ? B.tierbild(k.slice(2)) : k === 'tor' ? B.torbild(1) : B.zeichen(k)), zeile = (z, t) => `<div class="punktzeile"><span class="platte">${z}</span><p>${t}</p></div>`;
  const neues = (l) => l.map((k) => { const [b, n, t] = X.NEU[k]; return zeile(bild(b), `<b>${n}.</b> ${t}`); }).join('');
  const SO = [['fuss', '<b>Lauf hin und tipp das Tier an.</b> Ein Feld kostet einen Schritt, Einfangen auch. Dann läuft es dir im Gänsemarsch nach.'], ['pfeil', '<b>Tauscht untereinander.</b> Steht ihr nebeneinander, tipp auf den anderen: So wandert das letzte Tier in die andere Reihe.'], ['krone', '<b>Zu viel Chaos, und der Bürgermeister sperrt zu.</b> Unfug und Zoff kosten je einen Punkt.']];
  function regeln(imSpiel) {
    zeig(`<h2>So geht’s</h2>${SO.map(([k, t]) => zeile(B.zeichen(k), t)).join('')}${neues(['ziel', 'zoff'])}<h2>Wer ist wer?</h2>${Object.keys(R.TIERE).map((a) => zeile(B.tierbild(a), `<b>${R.TIERE[a].name}.</b> ${R.TIERE[a].text}`)).join('')}<h2>Was sonst noch passiert</h2>${neues(['bahn', 'tore', 'nacht', 'schluessel'])}<button class="gross" data-t="zu">Alles klar</button>`);
  }
  let vor = null;
  function briefing(id) {
    const a = ausbruch(id); vor = id; const l = a.tiere.concat(a.mehr.slice(0, Math.floor((anzahl() - 2) / 2)));
    zeig(`<h2>${a.name}</h2><p>${a.text}</p><div class="meute" role="img" aria-label="Ausgebrochen: ${l.map((t) => R.TIERE[t].name).join(', ')}">${l.map((t) => B.tierbild(t)).join('')}</div>${id === 'probe' && !buch.kann ? zeile(B.zeichen('fuss'), SO[0][1]) : ''}${neues(a.neu)}
      <div class="stufen" role="group" aria-label="Schwierigkeit">${Object.entries(R.STUFEN).map(([k, s]) => `<button data-t="stufe" data-k="${k}" aria-pressed="${k === buch.stufe}">${s.name}</button>`).join('')}</div><p class="klein">${R.STUFEN[buch.stufe].text}</p>
      <button class="gross" data-t="los">Tiere suchen</button><button class="leise" data-t="zu">Zurück</button>`);
  }

  /* ---------- Stadt ---------- */
  const F = 50, mitte = (c) => [(c % R.B) * F + 25, Math.floor(c / R.B) * F + 45];
  const ort = {}; /* gezeichnete Lage: f0 = Figur, t3 = Tier -> {x, y, hoch, gr, blick} */
  function start(id, opt = {}) { zu(); S = R.neu(id, { leute, stufe: buch.stufe, rollen: buch.rollen, ...opt }); S.schicht = opt.schicht || 0; merk('lauf', S); betrete(); }
  function schichtStart(nr = 1, chaos = 0, letzte = null) { const w = R.schicht(nr, anzahl(), letzte); start(w.id, { arten: w.arten, chaos, schicht: nr }); }
  function betrete() {
    stand++; laeuft = false; tausch = -1; alt = []; anz = S.chaos; eile = false; meldung = S.zug ? '' : eins(X.LOS); document.title = ausbruch(S.id).name; Object.keys(ort).forEach((k) => delete ort[k]);
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="menue" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div class="stand"></div><div id="feld"><svg id="stadt" viewBox="-10 -24 370 478" role="application" aria-label="Stadtplan"><defs><radialGradient id="schein"><stop offset="0" stop-color="#000"/><stop offset=".6" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="licht" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1200" height="1300"><rect x="-400" y="-400" width="1200" height="1300" fill="#fff"/><g id="lampen"></g></mask></defs><g id="grund">${grund()}</g>${S.nacht ? '<rect x="-400" y="-400" width="1200" height="1300" fill="#1c1546" opacity=".8" mask="url(#licht)"/>' : ''}<g id="spuren"></g><g id="marken"></g><g id="wesen"></g><g id="drauf"></g></svg></div><section id="pult"></section></div>`;
    $('#stadt').addEventListener('click', tipp); hin(ziele()); alles(); banner();
  }
  function grund() {
    let s = B.Q(-400, -400, 1200, 1300, '#bfe08f') + B.Q(-3, -3, 356, 456, '#f1e2c0', 10), h = 0; const da = new Set(S.tiere.map((t) => R.TIERE[t.art].ziel).concat(S.schluessel ? S.schluessel.vorrat.map((a) => R.TIERE[a].ziel) : []));
    const je = (f) => S.karte.forEach((z, y) => [...z].forEach((c, x) => { const g = f(c, x, y); if (g) s += B.G(`translate(${x * F} ${y * F})`, g); }));
    je((c, x, y) => ((x + y) % 2 && !'~='.includes(c) ? B.Q(0, 0, F, F, '#ead8b0') : '')); if (S.bahn) s += B.G(`translate(0 ${S.bahn.reihe * F})`, B.gleis());
    je((c, x, y) => (c === '~' || c === '=' ? B.wasser(x + y) + (c === '=' ? B.bruecke() : '') : '')); s += B.gitter(-1, 353, 442);
    je((c, x, y) => (c === '#' ? B.haus(x * 3 + y * 2, h++) : c === 'T' ? B.busch(x + y) : c === 'Z' ? B.tor(0) : c === 'R' ? B.tor(1) : da.has(c) ? B.ZIEL[c]() : '')); return s;
  }
  /** Wo alle laut Spielstand stehen */
  function ziele() {
    const Z = {}, tor = {}; S.leutchen.forEach((L, i) => {
      const [x, y] = mitte(L.c); if (R.tor(S, L.c)) { const n = tor[L.c] = (tor[L.c] || 0) + 1, z = S.leutchen.filter((q) => q.c === L.c).length; Z['f' + i] = { x: x + (z > 1 ? ((n - 1) / (z - 1) - 0.5) * Math.min(38, z * 13) : 0), y: y - (n % 2) * 5 }; } else Z['f' + i] = { x, y };
      const voll = {}; L.reihe.forEach((k, n) => { const c = L.spur[n + 1], [a, b] = mitte(c), m = voll[c] = (voll[c] || 0) + 1, mehr = m > 1 || R.tor(S, c); Z['t' + k] = { x: a + (mehr ? (m % 2 ? -1 : 1) * 7 * m : 0) + (i % 3 - 1) * 2, y: b - (mehr ? 6 : 0) - (i % 2) * 2 }; });
    });
    S.tiere.forEach((t) => { if (t.wo === 'frei') { const [x, y] = mitte(t.c); Z['t' + t.i] = { x, y }; } }); return Z;
  }
  function hin(Z) { for (const k in Z) ort[k] = Object.assign({ hoch: 0, gr: 1, blick: k[0] === 't' && ort[k] ? ort[k].blick : 1 }, ort[k], Z[k]); Object.keys(ort).forEach((k) => { if (!Z[k]) delete ort[k]; }); wesen(); }
  const huelle = {}; /* fertige Bilder der Tiere, damit nicht jedes Einzelbild neu gebaut wird */
  function wesen() {
    const g = $('#wesen'); if (!g) return; const da = new Set();
    Object.entries(ort).sort((a, b) => a[1].y - b[1].y || (a[0] < b[0] ? 1 : -1)).forEach(([k, o]) => {
      const i = +k.slice(1), auge = k[0] === 't' && !R.sichtbar(S, i), art = k[0] === 'f' ? 'f' : auge ? 'auge' : S.tiere[i].art; let e = huelle[k];
      if (!e || e.parentNode !== g || e.dataset.a !== art) { if (e) e.remove(); e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.dataset.a = art; e.innerHTML = k[0] === 'f' ? B.figur(i, R.ROLLEN[S.leutchen[i].rolle].id) : auge ? B.dunkel() : `<ellipse rx="15" ry="4" fill="#2b114526"/><g class="k">${B.tier(art)}${S.tiere[i].schluessel ? `<svg x="-26" y="-34" width="22" height="22" viewBox="0 0 32 32">${B.zeichen('schluessel')}</svg>` : ''}</g>`; huelle[k] = e; }
      e.setAttribute('transform', `translate(${o.x.toFixed(1)} ${(o.y - o.hoch).toFixed(1)}) scale(${(o.gr * (k[0] === 't' && !auge ? o.blick : 1)).toFixed(2)} ${o.gr.toFixed(2)})`); g.append(e); da.add(e);
    });
    [...g.children].forEach((e) => { if (!da.has(e)) e.remove(); });
    let s = ''; S.leutchen.forEach((L, i) => { if (!L.reihe.length || !ort['f' + i]) return; const p = ['f' + i, ...L.reihe.map((k) => 't' + k)].map((k) => ort[k]).filter(Boolean), d = 'M' + p.map((o) => `${o.x.toFixed(1)} ${(o.y - 2).toFixed(1)}`).join('L'); s += B.L(d, B.T, 13, 'opacity=".22"') + B.L(d, FARBE[i], 8); }); $('#spuren').innerHTML = s;
    if (S.nacht) $('#lampen').innerHTML = S.leutchen.map((L, i) => ['f' + i, ...L.reihe.map((k) => 't' + k)].map((k) => ort[k]).filter(Boolean).map((o) => `<circle cx="${o.x}" cy="${o.y - 18}" r="125" fill="url(#schein)"/>`).join('')).join('');
  }
  /** Mehrere Wesen gleichzeitig entlang von Punkten bewegen. wege: {t3: [[x,y], ...]} ohne den Startpunkt */
  async function bewege(wege, ms, hoch = 5) {
    const W = Object.entries(wege).filter(([k]) => ort[k]).map(([k, p]) => [ort[k], [[ort[k].x, ort[k].y], ...p]]);
    await lauf(ms, (t) => { W.forEach(([o, p]) => { const n = p.length - 1, u = Math.min(n - 1e-6, t * n), i = Math.floor(u), v = u - i, a = p[i], b = p[i + 1]; if (Math.abs(b[0] - a[0]) > 2) o.blick = b[0] > a[0] ? 1 : -1; o.x = a[0] + (b[0] - a[0]) * v; o.y = a[1] + (b[1] - a[1]) * v; o.hoch = t < 1 && Math.hypot(b[0] - a[0], b[1] - a[1]) > 3 ? Math.sin(v * Math.PI) * hoch : 0; }); wesen(); });
  }
  const gleite = (ms = 200) => { const Z = ziele(), w = {}; for (const k in Z) if (ort[k] && Math.hypot(ort[k].x - Z[k].x, ort[k].y - Z[k].y) > 1) w[k] = [[Z[k].x, Z[k].y]]; return (Object.keys(w).length ? bewege(w, ms) : Promise.resolve()).then(() => S && hin(ziele())); };
  function ruf(x, y, t, f = '#fff') { const g = $('#drauf'); if (!g) return; const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.setAttribute('transform', `translate(${Math.min(300, Math.max(50, x))} ${Math.max(8, y)})`); e.innerHTML = `<text class="ruf" style="fill:${f}">${t}</text>`; g.append(e); setTimeout(() => e.remove(), 1300); }

  /* ---------- Anzeigen ---------- */
  function alles() { kopfzeile(); marken(); pult(); }
  function kopfzeile() {
    $('#leute').innerHTML = S.leutchen.map((L, i) => `<span class="wer ${i === S.dran ? 'dran' : ''}" style="--c:${FARBE[i]}" role="img" aria-label="${NAME[i]}${i === S.dran ? ', ist dran' : ''}, ${L.reihe.length} Tiere">${B.kopf(i)}${L.reihe.length ? `<em>${L.reihe.length}</em>` : ''}</span>`).join('');
    const da = S.tiere.filter((t) => t.wo === 'zoo').length, eng = anz >= S.max * 0.7, K = S.schluessel, kl = K && K.vorrat.length && S.tiere.find((t) => t.schluessel).wo === 'frei';
    $('.stand').innerHTML = `<span class="chaos ${eng ? 'eng' : ''}" role="img" aria-label="Chaos ${anz} von ${S.max}">${B.zeichen('krone')}<u><i style="width:${Math.min(100, (anz / S.max) * 100)}%"></i></u>${anz}/${S.max}</span>${S.bahn ? `<span class="${S.bahn.in < 2 ? 'bald' : ''}" aria-label="Straßenbahn in ${S.bahn.in} Zügen">${B.zeichen('bahn')}${S.bahn.in}</span>` : ''}${kl ? `<span class="${K.in < 2 ? 'bald' : ''}" aria-label="Nächstes Gehege offen in ${K.in} Zügen">${B.zeichen('schluessel')}${K.in}</span>` : ''}<span aria-label="${da} von ${S.tiere.length} Tieren im Zoo">${B.zeichen('tatze')}${da}/${S.tiere.length}</span>`;
  }
  function marken() {
    const g = $('#marken'), d = $('#drauf'); if (!g) return; if (laeuft || S.ende) { g.innerHTML = ''; d.innerHTML = ''; return; } let s = '', o = ''; const W = tausch < 0 ? R.wege(S) : {}, ich = S.leutchen[S.dran], zeichen = (k, x, y, gr, kl = '') => `<svg class="${kl}" x="${x - gr / 2}" y="${y - gr / 2}" width="${gr}" height="${gr}" color="${B.T}">${B.zeichen(k)}</svg>`;
    /* wer als Nächstes läuft */
    R.naechste(S).forEach((k) => {
      const p = R.plan(S, k), von = ort['t' + k], kopf = von.y - (S.tiere[k].art === 'maus' || S.tiere[k].art === 'kroete' ? 38 : 50); if (!R.sichtbar(S, k)) return;
      if (p.art === 'geht') { const [x, y] = mitte(p.weg[p.weg.length - 1]), pts = [[von.x, von.y - 12], ...p.weg.map((c) => { const [a, b] = mitte(c); return [a, b - 12]; })]; s += B.L('M' + pts.map((q) => q.join(' ')).join('L'), B.T, 3.2, 'stroke-dasharray="1 7"') + B.K(x, y - 12, 12.500, '#fff', 'opacity=".85"') + zeichen('tatze', x, y - 13, 19); }
      else if (p.art === 'unfug') o += B.K(von.x + 14, kopf + 5, 12, '#fff') + zeichen('krone', von.x + 14, kopf + 5, 21, 'puls');
      else if (p.art === 'nach') { const Q = S.leutchen[p.wer], m = ort[Q.reihe.length ? 't' + Q.reihe[Q.reihe.length - 1] : 'f' + p.wer]; s += B.L(`M${von.x} ${von.y - 12}L${m.x} ${m.y - 12}`, FARBE[p.wer], 4, 'stroke-dasharray="1 8"'); o += B.K(von.x + 14, kopf + 5, 11, FARBE[p.wer], `stroke="${B.T}" stroke-width="2"`) + zeichen('pfeil', von.x + 14, kopf + 5, 16); }
      else o += B.K(von.x + 14, kopf + 6, 9, '#fff') + `<text x="${von.x + 14}" y="${kopf + 11}" text-anchor="middle" font-size="15" fill="${B.T}">${p.art === 'ruht' ? 'z' : '…'}</text>`;
    });
    Object.keys(W).forEach((c) => { const [x, y] = mitte(+c); if (!R.tor(S, +c)) s += `<circle class="punkt" cx="${x}" cy="${y - 10}" r="6.500"/>`; else s += `<g transform="translate(${x} ${y - 20})"><g class="puls">${B.K(0, 0, 13, '#fff', `stroke="${B.T}" stroke-width="2"`)}${zeichen('pfeil', 0, 0, 18)}</g></g>`; });
    const letzte = ich.reihe.length ? S.tiere[ich.reihe[ich.reihe.length - 1]].art : null, tee = R.ROLLEN[ich.rolle].id === 'tee' && ich.reihe.length === 1;
    if (tausch < 0) S.tiere.forEach((t) => { if (t.wo !== 'frei') return; const w = R.fangbar(S, t.i), q = ort['t' + t.i]; if (w && w !== 'helfer') return; const zoff = letzte && !tee && R.sichtbar(S, t.i) && R.streit(letzte, t.art) >= 0;
      s += `<g class="${w ? '' : 'puls'}"><ellipse class="ring2" cx="${q.x}" cy="${q.y - 3}" rx="22" ry="9.500"/><ellipse class="ring" cx="${q.x}" cy="${q.y - 3}" rx="22" ry="9.500" style="stroke:${w ? '#c9b8d8' : FARBE[S.dran]}"/></g>`; if (w) o += B.Q(q.x - 24, q.y - 10, 48, 17, '#fff', 8) + `<text x="${q.x}" y="${q.y + 3}" text-anchor="middle" font-size="14" fill="${B.T}">zu zweit</text>`; else if (zoff) o += zeichen('blitz', q.x - 17, q.y - 34, 22); });
    if (tausch < 0 && S.rest > 0) R.partner(S).forEach((j) => { if (!ich.reihe.length && !S.leutchen[j].reihe.length) return; if (R.tor(S, ich.c) && R.tor(S, S.leutchen[j].c)) return; const q = ort['f' + j]; o += `<g transform="translate(${q.x - 15} ${q.y - 12})"><g class="puls">${B.K(0, 0, 11, '#fff', `stroke="${B.T}" stroke-width="2"`)}${zeichen('kehrt', 0, 0, 16)}</g></g>`; });
    S.leutchen.forEach((L, i) => R.krach(S, i).forEach(([k]) => { const a = ort['t' + L.reihe[k]], b = ort['t' + L.reihe[k + 1]]; o += zeichen('blitz', (a.x + b.x) / 2, (a.y + b.y) / 2 - 24, 27, 'puls'); }));
    const m = ort['f' + S.dran]; o += `<path class="puls" d="M${m.x - 8} ${m.y - 72}h16l-8 10z" fill="${FARBE[S.dran]}" stroke="${B.T}" stroke-width="2.500" stroke-linejoin="round"/>`; g.innerHTML = s; d.innerHTML = o;
  }
  const strecke = (i, rest) => { const L = S.leutchen[i], kr = R.krach(S, i).map((p) => p[0] + 1); return `<div class="zug" role="img" aria-label="Reihe von ${NAME[i]}: ${L.reihe.map((k) => T(k).name).join(', ') || 'leer'}">${B.kopf(i)}${L.reihe.map((k, n) => `<span class="t">${B.tierbild(S.tiere[k].art)}${kr.includes(n) ? `<span class="bl">${B.zeichen('blitz')}</span>` : ''}</span>`).join('')}${L.reihe.length ? '' : `<p>${rest === undefined ? 'hat niemanden dabei' : 'Noch läuft dir keiner nach.'}</p>`}${rest === undefined ? '' : `<span class="rest">${rest}${B.zeichen('fuss')}</span>`}</div>`; };
  function hinweis() {
    const i = S.dran, L = S.leutchen[i], kr = R.krach(S, i); if (kr.length) { const [a] = kr[0]; return `<b>${T(L.reihe[a]).name} und ${T(L.reihe[a + 1]).name}? Das gibt Zoff!</b> ${S.rest ? 'Tauschen, freilassen oder ab ins Tor.' : 'Lass das letzte Tier frei.'}`; }
    if (meldung) return meldung; const f = S.tiere.filter((t) => t.wo === 'frei' && !R.fangbar(S, t.i));
    if (!buch.kann && S.rest) { if (f.length) return R.sichtbar(S, f[0].i) ? `<b>${gross(T(f[0].i).der)} steht neben dir.</b> Tipp drauf, dann läuft es dir nach.`.replace(/ es dir/, / der /.test(' ' + T(f[0].i).der + ' ') ? ' er dir' : / die /.test(' ' + T(f[0].i).der + ' ') ? ' sie dir' : ' es dir') : '<b>Da ist wer!</b> Tipp drauf.'; if (L.reihe.length) return '<b>Hol noch jemanden</b> oder bring deine Reihe zum Zootor.'; return '<b>Tipp auf einen weißen Punkt.</b> Geh so nah hin, dass du neben einem Tier stehst.'; }
    if (S.bahn && S.bahn.in === 1) return '<b>Achtung, Straßenbahn!</b> Nach diesem Zug kommt sie.'; return S.rest ? `<b>${NAME[i]} ist dran.</b> ${f.length ? `${gross(T(f[0].i).der)} ist gleich neben dir.` : 'Wen holst du?'}` : '<b>Keine Schritte mehr.</b> Passt alles?';
  }
  function pult() {
    const el = $('#pult'); if (!el) return; const i = S.dran, L = S.leutchen[i]; el.style.setProperty('--c', FARBE[i]); el.style.setProperty('--auf', AUF[i]);
    if (tausch >= 0 && !laeuft) { const Q = S.leutchen[tausch]; el.innerHTML = `${strecke(i, S.rest)}${strecke(tausch)}<div class="reihe"><button class="gross matt" data-t="gib" ${S.rest && L.reihe.length && Q.reihe.length < R.LANG ? '' : 'disabled'}>Abgeben</button><button class="gross matt" data-t="nimm" ${S.rest && Q.reihe.length && L.reihe.length < R.LANG ? '' : 'disabled'}>Nehmen</button><button class="gross" data-t="tauschzu">Passt</button></div>`; return; }
    const kr = !laeuft && R.krach(S, i).length, aus = laeuft ? 'disabled' : '';
    el.innerHTML = `<p class="text" role="status"><span>${laeuft ? meldung : hinweis()}</span></p>${strecke(i, laeuft ? 0 : S.rest)}<div class="reihe"><button class="ding" data-t="zurueck" aria-label="Letzten Schritt zurücknehmen" ${laeuft || !alt.length ? 'disabled' : ''}>${B.zeichen('zurueck')}</button><button class="ding" data-t="lass" aria-label="Letztes Tier freilassen" ${laeuft || !L.reihe.length ? 'disabled' : ''}>${B.zeichen('lass')}</button>${R.ROLLEN[L.rolle].id === 'kehrt' ? `<button class="ding" data-t="kehrt" aria-label="Reihe umdrehen" ${laeuft || S.gedreht || L.reihe.length < 2 ? 'disabled' : ''}>${B.zeichen('kehrt')}</button>` : ''}<button class="gross ${kr ? 'zoff' : ''}" data-t="fertig" ${aus}>${kr ? 'Zoff riskieren' : 'Fertig'}</button></div>`;
  }
  const sag = (t) => { meldung = t; pult(); };
  function banner() { const f = $('#feld'); if (!f) return; const a = $('#banner'); if (a) a.remove(); f.insertAdjacentHTML('beforeend', `<div id="banner" style="--c:${FARBE[S.dran]};--auf:${AUF[S.dran]}">${B.kopf(S.dran)}<span>${NAME[S.dran]} ist dran</span></div>`); const b = $('#banner'); setTimeout(() => b.remove(), 1050 * (window.TEMPO || 1)); Ton.spiel('dran'); }

  /* ---------- Antippen ---------- */
  function tipp(e) {
    Ton.wecke(); if (laeuft) { eile = true; return; } if (S.ende) return; const v = $('#stadt'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(v.getScreenCTM().inverse()), W = R.wege(S); let best = null, d = 34;
    const nimm = (x, y, w, art, k) => { const q = Math.hypot(p.x - x, p.y - y) * w; if (q < d) { d = q; best = [art, k]; } };
    if (tausch < 0) Object.keys(W).forEach((c) => { const [x, y] = mitte(+c); nimm(x, y - 16, 1, 'geh', +c); });
    S.tiere.forEach((t) => { if (t.wo === 'frei') { const o = ort['t' + t.i]; nimm(o.x, o.y - 18, R.fangbar(S, t.i) ? 1.05 : 0.8, 'tier', t.i); } });
    const nah = R.partner(S); S.leutchen.forEach((L, j) => { if (j === S.dran) return; ['f' + j, ...L.reihe.map((k) => 't' + k)].forEach((k) => nimm(ort[k].x, ort[k].y - 20, nah.includes(j) && !(R.tor(S, L.c) && W[L.c]) ? 0.9 : 1.15, 'leut', j)); }); /* die eigene Reihe nur, wenn sonst nichts an der Stelle ist */ if (d > 14) { S.leutchen[S.dran].reihe.forEach((k) => nimm(ort['t' + k].x, ort['t' + k].y - 18, 1.25, 'mein', k)); nimm(ort['f' + S.dran].x, ort['f' + S.dran].y - 20, 1.15, 'ich', S.dran); }
    if (!best) { if (tausch >= 0) { tausch = -1; alles(); } return; } const [art, k] = best;
    if (art === 'geh') return gehe(k); if (art === 'tier') { tausch = -1; return tier(k); }
    if (art === 'leut') { if (k === tausch) return; const L = S.leutchen[S.dran], Q = S.leutchen[k]; Ton.spiel('klick'); tausch = -1; if (!nah.includes(k)) meldung = `<b>${NAME[k]}, ${R.ROLLEN[Q.rolle].name}.</b> Zum Tauschen musst du daneben stehen.`; else if (!L.reihe.length && !Q.reihe.length) meldung = `<b>${NAME[k]}</b> hat auch niemanden dabei.`; else tausch = k; return alles(); }
    Ton.spiel('klick'); tausch = -1; if (art === 'mein') { meldung = `<b>${T(k).name}.</b> ${T(k).text}`; } else { const r = R.ROLLEN[S.leutchen[k].rolle]; meldung = `<b>${NAME[k]}, ${r.name}.</b> ${r.text}`; } alles();
  }
  const vorher = () => { alt.push(R.kopie(S)); alt[alt.length - 1].schicht = S.schicht; };
  async function gehe(c) {
    const st = stand; vorher(); const i = S.dran, L = S.leutchen[i], reihe = L.reihe.slice(), spur = L.spur.slice(), E = R.geh(S, c); if (!E) { alt.pop(); return; } laeuft = true; meldung = ''; marken(); pult();
    const folge = E.weg.slice().reverse().concat(spur), n = E.weg.length, wege = { ['f' + i]: E.weg.map(mitte) }; reihe.forEach((k, j) => { wege['t' + k] = E.weg.map((_, s) => mitte(folge[n - s + j])); }); wege['f' + i] = E.weg.map((q) => mitte(q)); /* jedes Tier rückt auf das Feld, das vor ihm frei wird */
    const takte = setInterval(() => Ton.spiel('tapp'), 150 * tempo()); await bewege(wege, 150 * n); clearInterval(takte); if (st !== stand) return;
    if (E.heim.length) { Ton.spiel('heim'); const [x, y] = mitte(L.c); ruf(x, y - 58, E.heim.length > 1 ? `${E.heim.length} daheim!` : eins(X.HEIM), '#ffd23d'); await bewege(Object.fromEntries(E.heim.map((k) => ['t' + k, [[x, y - 4]]])), 220); await lauf(200, (t) => { E.heim.forEach((k) => { if (ort['t' + k]) ort['t' + k].gr = Math.max(0.01, 1 - t); }); wesen(); }); if (st !== stand) return; }
    await gleite(160); if (st !== stand) return; laeuft = false; if (!S.ende) merk('lauf', S); alles(); if (S.ende) ende();
  }
  async function tier(k) {
    const w = R.fangbar(S, k), t = T(k), sicht = R.sichtbar(S, k);
    if (w) { Ton.spiel(w === 'weit' ? 'klick' : 'nein'); meldung = !sicht ? '<b>Zwei Augen im Dunkeln.</b> Geh näher hin, dann siehst du, wer das ist.' : w === 'weit' ? `<b>${t.name}.</b> ${t.text}` : w === 'helfer' ? '<b>Allein bewegst du ihn nicht.</b> Es muss noch jemand höchstens zwei Felder neben ihm stehen.' : w === 'voll' ? '<b>Deine Reihe ist voll.</b> Mehr als fünf laufen dir nicht nach.' : '<b>Keine Schritte mehr.</b> Einfangen kostet auch einen.'; return alles(); }
    const st = stand; vorher(); R.fang(S, k); laeuft = true; meldung = ''; Ton.spiel(S.tiere[k].art === 'gans' ? 'schnatter' : S.tiere[k].art === 'affe' ? 'affe' : 'fang'); marken(); pult(); await gleite(260); if (st !== stand) return; laeuft = false; if (!buch.kann && S.zug > 3) { buch.kann = true; sichern(); } merk('lauf', S); alles();
  }
  async function tu(f, klang) { const st = stand; if (laeuft) return; vorher(); if (!f()) { alt.pop(); return; } laeuft = true; meldung = ''; Ton.spiel(klang); if (tausch < 0) marken(); await gleite(260); if (st !== stand) return; laeuft = false; merk('lauf', S); alles(); }

  /* ---------- Zug zu Ende ---------- */
  async function fertig() {
    if (laeuft || S.ende) return; const st = stand, weg = () => st !== stand, wer = S.dran; laeuft = true; tausch = -1; eile = false; alt = []; meldung = ''; marken(); const E = R.fertig(S), naechster = S.dran, rest = S.rest; if (S.ende) merk('lauf', null); else merk('lauf', S);
    S.dran = wer; pult(); const mehr = (n) => { anz += n || 0; kopfzeile(); }, stelle = (k) => { const o = ort['t' + k]; return o ? [o.x, o.y] : [175, 200]; };
    for (const e of E) {
      if (e.t === 'zoff') { const [x, y] = stelle(e.wen), n = e.weg.length - 1; Ton.spiel('zoff'); ruf(x, y - 40, 'Zoff!', '#ffd23d'); mehr(1); sag(`<b>${gross(R.TIERE[S.tiere[e.wen].art].der)} haut ab${n ? (n > 1 ? ` und ${n} andere mit` : ' und einer mit') : ''}!</b> ${eins(X.ZOFF[[e.a, e.b].includes('maus') ? 'maus' : e.a === 'stinker' ? 'stinker' : 'raub'])}`); await flieh(e.weg); await warte(900); }
      else if (e.t === 'draengelt') { const L = S.leutchen[e.wer], n = L.reihe.indexOf(e.i), b = n >= 0 && L.reihe[n + 1]; if (n >= 0 && b !== undefined) { Ton.spiel('affe'); sag(eins(X.AFFE)); await bewege({ ['t' + e.i]: [stelle(b)], ['t' + b]: [stelle(e.i)] }, 380, 12); await warte(350); } }
      else if (e.t === 'bahn') { Ton.spiel('bahn'); mehr(e.plus); sag(`<b>${eins(X.BAHN)}</b>${e.plus ? ' Reihe gerissen!' : ''}`); await strassenbahn(e); await warte(e.plus ? 700 : 150); }
      else if (e.t === 'schluessel') { const [x, y] = mitte(e.von); ort['t' + e.i] = { x, y, hoch: 0, gr: 1, blick: 1 }; Ton.spiel('schluessel'); sag(`<b>Klick!</b> Der Affe hat ${R.TIERE[S.tiere[e.i].art].der.replace(/^der /, 'den ')} herausgelassen.`); await bewege({ ['t' + e.i]: [mitte(e.nach)] }, 500); await warte(900); }
      else await laufTier(e, mehr, stelle);
      if (weg()) return;
    }
    await gleite(); if (weg()) return; anz = S.chaos; if (S.ende) { kopfzeile(); return ende(); }
    S.dran = naechster; S.rest = rest; meldung = ''; laeuft = false; if (S.max - S.chaos <= 2) meldung = '<b>Der Bürgermeister hat schon den Schlüssel in der Hand!</b> Viel darf nicht mehr passieren.'; alles(); banner();
  }
  const flieh = (l, ms = 420) => bewege(Object.fromEntries(l.map((f) => ['t' + f.i, [mitte(f.nach)]])), ms, 16);
  async function laufTier(e, mehr, stelle) {
    const t = S.tiere[e.i], sicht = R.sichtbar(S, e.i);
    if (e.art === 'geht') await bewege({ ['t' + e.i]: e.weg.map(mitte) }, t.art === 'affe' ? 420 : 260 * e.weg.length, t.art === 'affe' ? 40 : 7);
    else if (e.art === 'unfug') { const [x, y] = stelle(e.i), o = ort['t' + e.i]; Ton.spiel('unfug'); mehr(e.plus); ruf(x, y - 44, `+${e.plus} Chaos`, '#ff9a6b'); sag(`<b>${gross(R.TIERE[t.art].der)}</b> ${eins(X.UNFUG[t.art])}`); await lauf(420, (p) => { o.x = x + Math.sin(p * 25) * 4 * (1 - p); o.hoch = Math.abs(Math.sin(p * 9)) * 9 * (1 - p); wesen(); }); await warte(850); }
    else if (e.art === 'nach') { Ton.spiel('schnatter'); sag(`<b>${eins(X.GANS)}</b>`); const L = S.leutchen[e.wer], n = L.reihe.indexOf(e.i); if (n >= 0) await bewege({ ['t' + e.i]: [mitte(L.spur[n + 1])] }, 420); await warte(550); }
    else if (sicht && e.art === 'ruht') { const [x, y] = stelle(e.i); ruf(x, y - 34, 'gähn'); await warte(250); }
  }
  async function strassenbahn(e) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), y = S.bahn.reihe * F + 2; g.innerHTML = B.tram(); $('#drauf').append(g); let weg = false; const w = Object.fromEntries(e.spruenge.map((s) => ['f' + s.wer, [mitte(s.nach)]])); e.risse.forEach((r) => { w['t' + r.i] = [mitte(r.nach)]; });
    if (Object.keys(w).length) weg = bewege(w, 420, 18); await lauf(1150, (t) => g.setAttribute('transform', `translate(${-190 + t * 580} ${y})`)); g.remove(); await weg;
  }
  async function ende() {
    const st = stand, n = R.sterne(S), ok = S.ende === 'geschafft'; laeuft = true; merk('lauf', null); meldung = ok ? '<b>Alle wieder daheim!</b> Tor zu. Diesmal wirklich.' : '<b>Jetzt reicht’s!</b> Der Bürgermeister sperrt den Zoo zu.'; marken(); pult(); Ton.spiel(ok ? 'sieg' : 'aus'); buch.kann = true;
    if (ok) for (let p = 0; p < S.leute; p++) Bande.win(p); await warte(1400); if (st !== stand) return; const a = ausbruch(S.id), i = R.AUSBRUECHE.indexOf(a), nx = R.AUSBRUECHE[i + 1], unfug = Object.entries(S.unfug).sort((p, q) => q[1] - p[1])[0], daheim = S.tiere.filter((t) => t.wo === 'zoo').length;
    const blattl = `<div class="zeitung"><small><span>Das Stadtblatt</span><span>${ok ? 'Morgenausgabe' : 'Sonderausgabe'}</span></small><p>${eins(X.URTEIL[n])}</p><div class="bildl">${(ok ? S.tiere : S.tiere.filter((t) => t.wo !== 'zoo')).slice(0, 6).map((t) => B.tierbild(t.art)).join('')}</div></div>`, zahlen = `<p>${ok ? `Chaos: <b>${S.chaos} von ${S.max}</b>` : `Daheim: <b>${daheim} von ${S.tiere.length}</b> Tieren`}${unfug ? `. Am schlimmsten war ${R.TIERE[unfug[0]].der}.` : '.'}</p>`;
    if (S.schicht) { const g = S.schicht - (ok ? 0 : 1), rekord = g > (buch.schicht[S.leute] || 0); if (rekord) buch.schicht[S.leute] = g; sichern();
      return zeig(ok ? `<h2>Schicht ${S.schicht} geschafft</h2>${blattl}<p>Chaos: <b>${S.chaos} von ${S.max}</b>. Bis zum nächsten Ausbruch beruhigt sich die Stadt um 4.</p><button class="gross" data-t="naechste">Nächste Schicht</button><button class="leise" data-t="kassa">Feierabend</button>` : `<h2>Zoo zu</h2>${blattl}<p>${g === 1 ? 'Eine Schicht' : g + ' Schichten'} geschafft. ${rekord ? '<b>Neuer Rekord!</b>' : `Euer Rekord: ${buch.schicht[S.leute] || 0}.`}</p><button class="gross" data-t="schicht">Neue Überstunden</button><button class="leise" data-t="kassa">Zur Auswahl</button>`, 'mitte'); }
    if (n > (buch.sterne[S.id] || 0)) buch.sterne[S.id] = n; sichern();
    zeig(`${ok ? stern(n) : ''}<h2>${ok ? 'Alle daheim!' : 'Zoo zu'}</h2>${blattl}${zahlen}${ok && n < 3 ? `<p class="klein">Drei Sterne gibt es bis ${Math.floor(S.max * 0.35)} Chaos.</p>` : ''}${ok && nx ? `<button class="gross" data-t="ausbruch" data-k="${nx.id}">Weiter: ${nx.name}</button>` : ''}<button class="gross ${ok && nx ? 'zwei' : ''}" data-t="nochmal">Nochmal</button><button class="leise" data-t="kassa">Zur Auswahl</button>`, 'mitte');
  }

  /* ---------- Knöpfe ---------- */
  function menue() { zeig(`<h2>${S.schicht ? `Überstunden, Schicht ${S.schicht}` : ausbruch(S.id).name}</h2><button class="gross" data-t="zu">Weiterspielen</button><button class="gross zwei" data-t="regeln">So geht’s</button><button class="gross zwei" data-t="tonspiel">Ton ${buch.ton ? 'aus' : 'an'}</button>${S.schicht ? '' : '<button class="gross zwei" data-t="nochmal">Von vorn</button>'}<button class="leise" data-t="kassa">Zur Auswahl</button>`); }
  const schalte = () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); }, bleib = (f) => { const y = $('.kassa').scrollTop; f(); $('.kassa').scrollTop = y; };
  const TUT = {
    heim: () => Bande.home(), kassa, zu, ton: () => { schalte(); bleib(kassa); }, tonspiel: () => { schalte(); menue(); }, regeln: () => regeln(), ausbruch: (k) => { if (S) { kassa(); } briefing(k); }, stufe: (k) => { buch.stufe = k; sichern(); const y = blatt.scrollTop; briefing(vor); blatt.scrollTop = y; }, los: () => start(vor), nochmal: () => start(S.id),
    leute: (k) => { leute = +k; buch.leute = leute; sichern(); bleib(kassa); }, rolle: (k) => { const n = anzahl(), i = +k, r = buch.rollen; let q = (r[i] + 1) % 6; const j = r.indexOf(q); [r[i], r[j]] = [r[j], r[i]]; sichern(); bleib(kassa); },
    weiter: () => { S = lies('lauf', null); if (!S || !ausbruch(S.id)) { merk('lauf', null); return kassa(); } leute = Bande.players || S.leute; zu(); betrete(); }, schicht: () => schichtStart(), naechste: () => schichtStart(S.schicht + 1, Math.max(0, S.chaos - 4), S.id), menue,
    fertig, gib: () => tu(() => R.gib(S, tausch), 'tausch'), nimm: () => tu(() => R.nimm(S, tausch), 'tausch'), tauschzu: () => { tausch = -1; alles(); }, lass: () => tu(() => R.lass(S), 'zurueck'), kehrt: () => tu(() => R.kehrt(S), 'tausch'),
    zurueck: async () => { if (laeuft || !alt.length) return; const st = stand; S = alt.pop(); laeuft = true; meldung = ''; Ton.spiel('zurueck'); const Z = ziele(); for (const k in Z) if (!ort[k]) ort[k] = { ...Z[k], hoch: 0, gr: 1, blick: 1 }; marken(); pult(); await gleite(200); if (st !== stand) return; laeuft = false; merk('lauf', S); alles(); },
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); if (!['fertig', 'gib', 'nimm', 'lass', 'kehrt', 'zurueck'].includes(b.dataset.t)) Ton.spiel('klick'); TUT[b.dataset.t](b.dataset.k); });
  addEventListener('contextmenu', (e) => e.preventDefault()); Bande.onPause((p) => { angehalten = p; });
  /* für den Test: wo etwas auf dem Schirm liegt */
  const schirm = (x, y) => { const p = new DOMPoint(x, y).matrixTransform($('#stadt').getScreenCTM()); return [p.x, p.y]; };
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, feld: (c) => { const [x, y] = mitte(c); return schirm(x, y - 16); }, wesen: (k) => schirm(ort[k].x, ort[k].y - 18) };
  document.fonts.load('22px Ranchers').catch(() => {}).then(kassa);
})();
