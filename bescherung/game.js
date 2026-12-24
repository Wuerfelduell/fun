/* Schöne Bescherung: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, X = window.Texte, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, NAME = Bande.names, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const eins = (a) => a[Math.floor(Math.random() * a.length)];
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('bescherung.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('bescherung.' + k) : localStorage.setItem('bescherung.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = Object.assign({ sterne: {}, post: {}, stufe: 'normal', leute: 2, ton: true, kann: 0 }, lies('buch', {})), sichern = () => merk('buch', buch);
  Ton.setze(buch.ton);
  let leute = Bande.players || buch.leute, S = null, laeuft = false, stand = 0, meldung = '', streuen = false, alt = [], eile = false, angehalten = false, amZug = 0; /* amZug: wer angezeigt wird, während nach dem Zug noch etwas passiert */
  const stern = (n) => `<span class="sterne" role="img" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'an' : ''}">${B.zeichen('stern')}</i>`).join('')}</span>`;
  const tempo = () => (window.TEMPO || 1) * (eile ? 0.35 : 1);
  /** Ruft f mit 0 bis 1 auf, bis ms vergangen sind. Bleibt beim Anhalten der App stehen. */
  const lauf = (ms, f) => new Promise((ok) => { let t = 0, vor = performance.now(); const st = stand, s = () => { if (st !== stand) return ok(); const j = performance.now(); if (!angehalten) t += (j - vor) / (ms * tempo()); vor = j; f(Math.min(1, t)); if (t < 1) requestAnimationFrame(s); else ok(); }; s(); });
  const warte = (ms) => lauf(ms, () => {});

  /* ---------- Adventkalender ---------- */
  const besonders = (T) => (T.krampus ? 'krampus' : T.welpe ? 'welpe' : T.schwer ? 'schwer' : T.glas ? 'glas' : 'normal');
  const kalenderbild = (nr) => { const a = besonders(R.TUEREN[nr - 1]); return a === 'krampus' ? B.bild(B.krampus(), '-26 -62 52 66') : B.packbild(a, nr % 6); };
  function kalender() {
    S = null; stand++; zu(); document.title = 'Schöne Bescherung'; let hoch = 0; R.TUEREN.forEach((_, i) => { if (buch.sterne[i + 1]) hoch = i + 1; }); const naechste = R.TUEREN.findIndex((_, i) => !buch.sterne[i + 1]) + 1, spiel = lies('lauf', null);
    const tuer = (T, i) => { const nr = i + 1, da = buch.sterne[nr], offen = nr <= hoch + 3; return `<button class="tuer ${da ? 'da' : offen ? 'offen' : 'zu'} ${nr === naechste ? 'naechste' : ''}" data-t="tuer" data-k="${nr}" ${offen || da ? '' : 'disabled'} aria-label="Türchen ${nr}: ${T.name}${da ? `, ${da} Sterne` : offen ? '' : ', noch zu'}"><b>${nr}</b>${da ? kalenderbild(nr) + stern(da) : ''}</button>`; };
    app.innerHTML = `<div class="kalender"><header><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('heim')}</button><span></span><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${B.zeichen(buch.ton ? 'an' : 'aus')}</button><button class="rund frage" data-t="regeln" aria-label="Regeln">?</button></header>
      <h1>Schöne Bescherung</h1>${gasse()}
      <div class="innen"><p class="vor">Heiligabend, Eisregen, und das Christkind hat Gips. Bringt die Packerl zusammen heim, bevor der Sternspritzer ausgeht.</p>
      ${Bande.players ? '' : `<div class="zahl" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}
      ${spiel && spiel.packs ? `<button class="karte neu" data-t="weiter">${B.zeichen('schlitten')}<span><b>Weiterspielen</b><small>${spiel.post ? `Nachlieferung, Dorf ${spiel.post}` : `Türchen ${spiel.nr}, ${spiel.regel.name}`}, ${ZU[spiel.menschen]}</small></span></button>` : ''}
      <div class="tueren">${R.TUEREN.map(tuer).join('')}</div>
      <button class="karte" data-t="post">${B.packbild('normal', 1)}<span><b>Nachlieferung</b><small>Ein Dorf nach dem anderen, jedes voller als das vorige. Rekord ${ZU[leute]}: ${buch.post[leute] || 0} ${buch.post[leute] === 1 ? 'Dorf' : 'Dörfer'}</small></span></button></div></div>`;
  }
  function gasse() {
    const h = (n, x, s, seite = 2) => B.G(`translate(${x} ${116 - 47 * s}) scale(${s})`, B.haus(n, seite, n % 2 === 0)), n = Math.max(2, leute); let sterne = '';
    for (let i = 0; i < 22; i++) sterne += B.K((i * 83) % 400 - 20, (i * 37) % 70 + 2, i % 4 ? 1.100 : 1.900, '#ffffff', 'opacity=".75"');
    const zug = Array.from({ length: n }, (_, i) => B.G(`translate(${180 + (i - (n - 1) / 2) * 29} 119) rotate(${[-9, 7, -5, 10, -8, 6][i]})`, B.figur(i))).join('');
    return `<svg class="gasse" viewBox="0 0 360 124" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sterne}${B.P('M-200 124V96Q-60 82 60 94T240 92 560 96V124Z', '#7fa6cf')}${B.G('translate(-6 50) scale(1.4)', B.DEKO.tanne())}${h(1, 60, 1.25)}${h(3, 240, 1.25)}${B.G('translate(306 50) scale(1.4)', B.DEKO.schneemann())}${B.P('M-200 124V114Q60 107 180 113T560 112V124Z', '#cbe2f5')}${zug}</svg>`;
  }

  /* ---------- Blätter ---------- */
  function zeig(html, art = '') { blatt.innerHTML = `<div class="${art}">${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  function zu() { blatt.hidden = true; blatt.innerHTML = ''; }
  const NEUBILD = { matte: () => B.bild(B.matte(0, 2), '0 0 50 50'), kind: () => B.bild(B.kind(0), '-13 -14 26 26'), glas: () => B.packbild('glas', 2), schwer: () => B.packbild('schwer', 3), welpe: () => B.packbild('welpe', 4), onkel: () => B.bild(B.onkel(0), '-32 -60 58 64'), krampus: () => B.bild(B.krampus(), '-24 -62 50 66'), pflug: () => B.bild(B.pflug(), '-42 -54 92 62') };
  const zeile = (z, t) => `<div class="punktzeile"><span class="platte">${z}</span><p>${t}</p></div>`, neues = (l) => l.map((k) => { const [b, n, t] = X.NEU[k]; return zeile(NEUBILD[b] ? NEUBILD[b]() : B.zeichen(b), `<b>${n}.</b> ${t}`); }).join('');
  const GRUND = () => zeile(B.zeichen('tausch'), '<b>Vorsichtig statt schwungvoll.</b> Tippst du ein Packerl neben dir an, schiebst du es genau ein Feld. Geht es nicht weiter, purzelst du drüber und ihr tauscht den Platz. Auch mit einem Engerl neben dir kannst du tauschen.') + zeile(B.bild(B.G('translate(16 16)', funke(9)), '0 0 32 32'), '<b>Der Sternspritzer.</b> Jeder Zug kostet einen Funken, Missgeschicke auch. Ist er aus, läutet das Glöckerl. Dann muss alles daheim sein.');
  function regeln(imSpiel) { zeig(`<h2>So geht’s</h2><p>Ihr spielt alle zusammen, reihum mit je ${R.GRIFFE} Handgriffen.${leute === 1 ? ' Allein führst du zwei Engerl.' : ''}</p>${neues(['rutschen', 'schubsen'])}${GRUND()}${neues(['splitt', 'kind'])}<h2>Was noch dazukommt</h2>${neues(['glas', 'onkel', 'schwer', 'pflug', 'welpe', 'krampus'])}<button class="gross" data-t="zu">${imSpiel ? 'Weiter' : 'Alles klar'}</button>`); }
  let vor = 0;
  function briefing(nr) {
    const T = R.TUEREN[nr - 1]; vor = nr; zeig(`<h2>${nr}. ${T.name}</h2><p>${T.text}</p>${neues(T.neu || [])}
      <div class="stufen" role="group" aria-label="Schwierigkeit">${Object.entries(R.STUFEN).map(([k, s]) => `<button data-t="stufe" data-k="${k}" aria-pressed="${k === buch.stufe}">${s.name}</button>`).join('')}</div><p class="klein">${R.STUFEN[buch.stufe].text}</p>
      <button class="gross" data-t="los">Türchen aufmachen</button><button class="leise" data-t="zu">Zurück</button>`);
  }

  /* ---------- Dorf ---------- */
  const F = 50, ecke = (c) => [(c % R.B) * F, Math.floor(c / R.B) * F], mitte = (c) => { const [x, y] = ecke(c); return [x + 25, y + 41]; };
  const ort = {}; /* gezeichnete Lage: f0, p1, o0, k -> {x, y, hoch, dreh, gr} */
  function start(nr, opt = {}) { zu(); S = R.neu(nr, { leute, stufe: buch.stufe, ...opt }); S.post = opt.post || 0; S.gaben = {}; merk('lauf', S); betrete(); }
  function postStart(nr = 1, saat = Math.floor(Math.random() * 1e9), zeit = 0) { start(nr, { regel: R.nachlieferung(nr, saat), dorfSaat: saat + nr * 31, post: nr, zeit }); S.postSaat = saat; merk('lauf', S); }
  function betrete() {
    stand++; laeuft = false; streuen = false; alt = []; eile = false; meldung = S.zug ? '' : eins(X.LOS); document.title = S.regel.name; Object.keys(ort).forEach((k) => delete ort[k]);
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="menue" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div class="stand"></div><div id="feld"><svg id="dorf" viewBox="-13 -25 376 440" role="application" aria-label="Dorfplatz"><g>${grund()}</g><g id="unten"></g><g>${matten()}</g><g id="streu"></g><g id="marken"></g><g id="wesen"></g><g id="oben"></g><g id="drauf"></g></svg></div><section id="pult"></section></div>`;
    const v = $('#dorf'); v.addEventListener('pointerdown', (e) => { griff = [e.clientX, e.clientY]; }); v.addEventListener('pointerup', loslassen); v.addEventListener('pointercancel', () => { griff = null; }); hin(ziele()); alles(); banner();
  }
  function grund() {
    const breit = R.B * F, hoch = R.H * F; let s = B.Q(-600, -600, 1600, 1700, '#eef5fc') + wald() + B.P(`M-9 6Q-12-9 6-8 60-13 120-7T240-9 ${breit - 8}-8Q${breit + 11}-9 ${breit + 8} 8 ${breit + 12} 120 ${breit + 7} 210T${breit + 8} ${hoch - 8}Q${breit + 10} ${hoch + 9} ${breit - 8} ${hoch + 7} 240 ${hoch + 12} 130 ${hoch + 7}T8 ${hoch + 8}Q-11 ${hoch + 10}-8 ${hoch - 10}-13 280-7 190T-9 6Z`, '#9dc0e2') + B.Q(0, 0, breit, hoch, '#cbe2f5', 5);
    for (let c = 0; c < R.FELDER; c++) { const [x, y] = ecke(c); if ((c % R.B + Math.floor(c / R.B)) % 2) s += B.Q(x, y, F, F, '#bfd9f0'); if ((c * 7) % 5 === 0) s += B.L(`M${x + 12} ${y + 32}l14-14M${x + 24} ${y + 36}l9-9`, '#ffffff', 2.400, 'opacity=".75"'); }
    if (S.pflug) { const y = S.pflug.reihe * F; s += B.Q(-600, y + 3, 1600, 44, '#7f8db4') + B.L(`M-600 ${y + 25}H1000`, '#dfe8f7', 3, 'stroke-dasharray="16 14"') + B.L(`M-600 ${y + 3}H1000M-600 ${y + 47}H1000`, '#fff', 3); }
    return s;
  }
  const matten = () => S.haus.map((h, i) => { const [x, y] = ecke(R.matte(S, i)); return B.G(`translate(${x} ${y})`, B.matte(i, h.seite)); }).join('');
  /** Winterwald rund ums Dorf, zu sehen auf hohen und breiten Handys */
  function wald() {
    let s = ''; const huegel = (y, f) => B.P(`M-600 ${y}Q-420 ${y - 34}-240 ${y - 6}T100 ${y - 14} 440 ${y - 8} 1000 ${y}V1200H-600Z`, f), baum = (x, y, g) => B.G(`translate(${x - 25 * g} ${y - 46 * g}) scale(${g})`, B.DEKO.tanne());
    s += huegel(-150, '#dbe8f6') + huegel(-84, '#e4eef9'); [[-40, -92, .8], [22, -100, .62], [70, -88, .9], [128, -102, .6], [206, -94, .8], [262, -101, .6], [318, -88, .95], [372, -98, .7], [-6, -44, .95], [44, -46, .7], [300, -44, .75], [352, -40, 1]].forEach((b) => { s += baum(...b); });
    s += B.G('translate(148 -84) scale(.98)', B.DEKO.krippe()); [[-8, 484, 1], [46, 474, .7], [98, 492, .9], [252, 488, .95], [304, 473, .7], [354, 486, 1.05], [20, 548, 1.1], [88, 560, .9], [160, 552, 1.1], [232, 562, .9], [300, 550, 1.1], [366, 560, 1]].forEach((b) => { s += baum(...b); });
    s += B.G('translate(150 442)', B.DEKO.schneemann()); for (let y = 0; y < 5; y++) [[-70, .95], [-124, .8], [-180, 1], [420, .95], [474, .8], [530, 1]].forEach(([x, g], i) => { if (!S.pflug || Math.abs(y * 98 + (i % 3) * 22 - S.pflug.reihe * 50 - 40) > 44) s += baum(x, y * 98 + (i % 3) * 22, g); }); return s;
  }
  function ziele() { const Z = {}; S.leute.forEach((f, i) => { Z['f' + i] = mitte(f.c); }); S.packs.forEach((p) => { if (p.wo === 'eis') Z['p' + p.i] = mitte(p.c); }); S.onkel.forEach((o, i) => { Z['o' + i] = mitte(o.c); }); if (S.krampus) Z.k = mitte(S.krampus.c); return Z; }
  function hin(Z) { for (const k in Z) ort[k] = { x: Z[k][0], y: Z[k][1], hoch: 0, dreh: 0, gr: 1 }; Object.keys(ort).forEach((k) => { if (!Z[k]) delete ort[k]; }); wesen(); }
  const huelle = {}; /* fertige Bilder, damit nicht jedes Einzelbild neu gebaut wird */
  const NS = 'http://www.w3.org/2000/svg', froh = (h) => !S.packs.some((p) => p.haus === h && (p.wo !== 'da' || ort['p' + p.i]));
  const stauch = (s) => B.G('translate(25 47) scale(.98 .86) translate(-25 -47)', s);
  function wesen() {
    const g = $('#wesen'); if (!g) return; const l = Object.entries(ort).map(([k, o]) => [k, o, o.y]); S.haus.forEach((h, i) => { const [x, y] = ecke(h.c); l.push(['h' + i, { x, y, hoch: 0, dreh: 0, gr: 1 }, y + 42]); }); Object.keys(S.deko).forEach((c) => { const [x, y] = ecke(+c); l.push(['d' + c, { x, y, hoch: 0, dreh: 0, gr: 1 }, y + 42]); });
    const da = new Set(); l.sort((a, b) => a[2] - b[2]).forEach(([k, o]) => {
      const i = +k.slice(1), P = k[0] === 'p' ? S.packs[i] : null, art = P ? P.art + P.haus + (P.sprung ? 'x' : '') : k[0] === 'h' ? 'h' + S.haus[i].seite + froh(i) + 'n' + S.nr : k === 'k' ? 'k' + S.krampus.korb : k[0] === 'd' ? S.deko[i] : k;
      let e = huelle[k]; if (!e || e.parentNode !== g || e.dataset.a !== art) { if (e) e.remove(); e = document.createElementNS(NS, 'g'); e.dataset.a = art; const K = S.krampus; e.innerHTML = P ? B.packerl(P.art, P.haus, P.sprung) : k[0] === 'f' ? B.figur(i) : k[0] === 'o' ? B.onkel(i) : k === 'k' ? B.krampus(K.korb >= 0 ? B.G('translate(-13 -22) scale(.72)', B.packerl(S.packs[K.korb].art, S.packs[K.korb].haus)) : '') : k[0] === 'h' ? stauch(B.haus(i, S.haus[i].seite, froh(i))) : stauch(B.DEKO[S.deko[i]]()); huelle[k] = e; }
      e.setAttribute('transform', `translate(${o.x.toFixed(1)} ${(o.y - o.hoch).toFixed(1)})${o.dreh ? ` rotate(${o.dreh.toFixed(1)} 0 -14)` : ''}${o.gr !== 1 ? ` scale(${o.gr.toFixed(2)})` : ''}`); g.append(e); da.add(e);
    });
    [...g.children].forEach((e) => { if (!da.has(e)) e.remove(); });
  }
  function ruf(x, y, t, f = '#fff') { const g = $('#drauf'); if (!g) return; const e = document.createElementNS(NS, 'g'); e.setAttribute('transform', `translate(${Math.min(270, Math.max(80, x))} ${Math.max(10, y)})`); e.innerHTML = `<text class="ruf" style="fill:${f}">${t}</text>`; g.append(e); setTimeout(() => e.remove(), 1500); }
  /** Ein Wesen auf einen Punkt bewegen */
  const nach = (k, [x, y], ms, { hoch = 0, dreh = 0, glatt = false } = {}) => { const o = ort[k]; if (!o) return Promise.resolve(); const a = [o.x, o.y]; return lauf(ms, (t) => { const u = glatt ? t : 1 - (1 - t) ** 1.7; o.x = a[0] + (x - a[0]) * u; o.y = a[1] + (y - a[1]) * u; o.hoch = Math.sin(t * Math.PI) * hoch; o.dreh = Math.sin(t * Math.PI) * dreh; wesen(); }); };

  /* ---------- Was passiert ist, der Reihe nach zeigen ---------- */
  const familie = (h) => 'Familie ' + X.FAMILIE[h];
  function gabe(p) { const P = S.packs[p], art = P.sprung ? 'kaputt' : P.art, alle = X.GESCHENK[art], neu = alle.filter((t) => !Object.values(S.gaben).includes(t)), t = eins(neu.length ? neu : alle); S.gaben[p] = t; return t; }
  async function zeige(E) {
    for (const e of E) {
      const st = stand, o = ort[e.k], P = e.p === undefined || typeof e.p === 'string' ? null : S.packs[e.p];
      if (e.t === 'weg' && e.weg.length) { const person = e.k[0] !== 'p', n = e.weg.length; Ton.spiel(n > 1 || !person ? 'rutsch' : 'schritt'); await nach(e.k, mitte(e.weg[n - 1]), 130 + n * 62, { dreh: (e.r === 3 ? -1 : 1) * (person ? (n > 1 ? 24 : 7) : 5), hoch: person && n === 1 ? 5 : 0 }); if (e.ende === 'hart' && n > 1) { Ton.spiel('prall'); const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][e.r], [x, y] = mitte(e.weg[n - 1]); await lauf(110, (t) => { const q = Math.sin(t * Math.PI) * 5; if (o) { o.x = x + dx * q; o.y = y + dy * q; } wesen(); }); } }
      else if (e.t === 'schieb') { Ton.spiel('schritt'); await Promise.all([nach(e.k, mitte(e.a), 200), nach(e.p, mitte(e.b), 200)]); }
      else if (e.t === 'tausch') { Ton.spiel('tausch'); const [x, y] = mitte(e.a); ruf(x, y - 58, eins(X.PURZEL)); await Promise.all([nach(e.k, [x, y], 330, { hoch: 34, dreh: 180 }), nach(e.p, mitte(e.b), 330)]); }
      else if (e.t === 'platz') { Ton.spiel('tausch'); await Promise.all([nach(e.k, mitte(e.a), 260, { hoch: 16 }), nach(e.p, mitte(e.b), 260)]); }
      else if (e.t === 'da') {
        const k = 'p' + e.p, [x, y] = ecke(S.haus[e.haus].c), text = gabe(e.p); meldung = `<b>${familie(e.haus)} packt aus:</b> ${text}`; Ton.spiel('da'); const q = ort[k]; if (q) { const a = [q.x, q.y]; await lauf(260, (t) => { q.x = a[0] + (x + 25 - a[0]) * t; q.y = a[1] + (y + 40 - a[1]) * t; q.hoch = Math.sin(t * Math.PI) * 14; q.gr = 1 - t * 0.75; wesen(); }); delete ort[k]; }
        wesen(); ruf(x + 25, y - 6, e.fertig ? 'Alles da!' : 'Geliefert!', '#ffd84a'); if (P && P.art === 'welpe') Ton.spiel('wuff'); pult(); kopfzeile(); await warte(260);
      } else if (e.t === 'bruch') { Ton.spiel('bruch'); const q = ort['p' + e.p]; if (q) ruf(q.x, q.y - 44, `Klirr! −${R.STRAFE.bruch}`, '#ff9d8a'); wesen(); kopfzeile(); meldung = '<b>Klirr!</b> Mit Schwung gegen etwas Hartes, das mögen Kugeln nicht.'; await warte(420); }
      else if (e.t === 'autsch') { if (o) ruf(o.x, o.y - 58, e.k === 'k' ? 'Autsch!' : eins(X.AUTSCH)); Ton.spiel(e.k === 'k' ? 'ketten' : 'hicks'); await warte(120); }
      else if (e.t === 'fallen') { const [x, y] = mitte(e.c); ort['p' + e.p] = { x, y, hoch: 0, dreh: 0, gr: 1 }; await nach('p' + e.p, [x, y], 260, { hoch: 26 }); Ton.spiel('prall'); }
      else if (e.t === 'splitt') { Ton.spiel('splitt'); unten(); await warte(140); }
      else if (e.t === 'hopp') { await nach(e.k, mitte(e.c), 260, { hoch: 16, glatt: true }); Ton.spiel('schritt'); }
      else if (e.t === 'stapf') { Ton.spiel('ketten'); await nach(e.k, mitte(e.c), 260, { hoch: 5, dreh: 6, glatt: true }); }
      else if (e.t === 'geklaut') { Ton.spiel('ketten'); await nach('p' + e.p, [ort.k.x - 10, ort.k.y - 14], 260, { hoch: 22 }); delete ort['p' + e.p]; wesen(); ruf(ort.k.x, ort.k.y - 60, 'Meins!', '#ff9d8a'); meldung = `<b>Der Krampus hat ein Packerl eingesteckt.</b> Rutscht in ihn hinein!`; await warte(420); }
      else if (e.t === 'blick') {
        const g = $('#oben'), h = S.haus[e.haus], [x, y] = ecke(h.c), gesehen = e.wen >= 0; if (g) g.innerHTML = strahl(e.felder, e.r, 0.75) + kopfraus(h, e.r, e.haus); Ton.spiel(gesehen ? 'ertappt' : 'nase'); ruf(x + 25, y - 8, gesehen ? eins(X.ERTAPPT) : eins(X.UFF), gesehen ? '#ff9d8a' : '#fff'); if (gesehen) { meldung = `<b>${NAME[e.wen]} ist ertappt worden.</b> Das kostet ${R.STRAFE.gesehen} Funken.`; pult(); kopfzeile(); } await warte(gesehen ? 1000 : 420); if (st === stand && g) g.innerHTML = '';
      } else if (e.t === 'pflug') await pflug(e); else if (e.t === 'nase') Ton.spiel('nase');
      if (st !== stand) return false;
    }
    hin(ziele()); return true;
  }
  async function pflug(e) {
    const g = $('#oben'), y = e.reihe * F + 44, l = e.r === 1, von = l ? -80 : R.B * F + 80, bis = l ? R.B * F + 80 : -80; Ton.spiel('pflug'); const wen = Object.keys(e.mit).filter((k) => ort[k]).sort((a, b) => (l ? 1 : -1) * (ort[a].x - ort[b].x)), an = wen.map((k) => ort[k].x);
    await lauf(1000, (t) => { const x = von + (bis - von) * t; g.innerHTML = B.G(`translate(${x} ${y})${l ? '' : ' scale(-1 1)'}`, B.pflug()); wen.forEach((k, i) => { const z = mitte(e.mit[k])[0], s = x + (l ? 1 : -1) * (60 + (i) * 26), o = ort[k]; o.x = l ? Math.min(z, Math.max(an[i], s)) : Math.max(z, Math.min(an[i], s)); o.dreh = o.x !== an[i] && o.x !== z ? (l ? 14 : -14) : 0; }); wesen(); }); g.innerHTML = ''; unten();
  }

  /* ---------- Anzeigen ---------- */
  function funke(r = 8) { let s = ''; for (let i = 0; i < 10; i++) { const a = i * 0.628, b = r * (i % 2 ? 1.35 : 0.85); s += `M${(Math.cos(a) * 3).toFixed(1)} ${(Math.sin(a) * 3).toFixed(1)}L${(Math.cos(a) * b).toFixed(1)} ${(Math.sin(a) * b).toFixed(1)}`; } return `<g class="funken">${B.L(s, '#ffcf5a', 2.200)}${B.K(0, 0, r * 0.45, '#fff')}</g>`; }
  function alles() { amZug = S.dran; kopfzeile(); unten(); marken(); pult(); }
  function kopfzeile() {
    $('#leute').innerHTML = S.leute.map((_, i) => `<span class="wer ${i === amZug ? 'dran' : ''}" style="--c:${FARBE[i]}" role="img" aria-label="${NAME[i]}${i === amZug ? ', ist dran' : ''}">${B.kopf(i)}</span>`).join('');
    const w = 200, x = 10 + (w - 26) * Math.min(1, S.zeit / S.zeitMax), eng = S.zeit <= S.zeitMax * 0.25; $('.stand').innerHTML = `<svg class="spritzer" viewBox="0 0 ${w} 30" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Sternspritzer: noch ${S.zeit} Funken">${B.L(`M4 15H${w - 6}`, '#5d6aa8', 3)}${S.zeit ? B.L(`M4 15H${x}`, eng ? '#ff8a6b' : '#c9cfe6', 7) + B.G(`translate(${x + 3} 15)`, funke(10)) : ''}</svg><span class="${eng ? 'bald' : ''}">${S.zeit}</span>${S.pflug ? `<span class="${S.pflug.in < 2 ? 'bald' : ''}" aria-label="Schneepflug in ${S.pflug.in} Zügen">${NEUBILD.pflug()}${S.pflug.in}</span>` : ''}<span aria-label="${S.geliefert} von ${S.packs.length} Packerln geliefert">${B.zeichen('pack')}${S.geliefert}/${S.packs.length}</span>`;
  }
  const strahl = (felder, r, d = 0.42) => { if (!felder.length) return ''; const p = felder.map(ecke), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x + F, h = Math.max(...ys) - y + F; return B.Q(x + (r % 2 ? 0 : 7), y + (r % 2 ? 7 : 0), w - (r % 2 ? 0 : 14), h - (r % 2 ? 14 : 0), '#ffd84a', 4, `opacity="${d}"`); };
  const kopfraus = (h, r, n) => { const [x, y] = ecke(h.c), [a, b] = r === 1 ? [x + 47, y + 26] : r === 3 ? [x + 3, y + 26] : [x + 25, y + 37]; return B.G(`translate(${a} ${b})`, B.kind(n)); };
  /** Splitt, Blicke der Kinder, Weg des Schneepflugs */
  function unten() {
    const g = $('#unten'), o = $('#oben'); if (!g) return; let s = '', t = '', z = ''; S.splitt.forEach((c) => { const [x, y] = ecke(c); z += B.G(`translate(${x + 25} ${y + 27})`, B.splitt()); });
    $('#streu').innerHTML = z; if (S.ende) { g.innerHTML = o.innerHTML = ''; return; }
    S.kinder.forEach((q) => { const b = R.blick(S, q), h = S.haus[q.haus], [x, y] = ecke(h.c), eng = q.in === 1; s += strahl(b.felder, q.r, eng ? 0.7 : 0.4); t += kopfraus(h, q.r, q.haus) + B.G(`translate(${x + (q.r === 1 ? 57 : q.r === 3 ? -7 : 40)} ${y + (q.r === 2 ? 46 : 11)})`, `<g class="${eng ? 'puls' : ''}">${B.K(0, 0, 10, eng ? '#e8323c' : '#fff', `stroke="${B.T}" stroke-width="2"`)}<text y="5" text-anchor="middle" font-size="14" fill="${eng ? '#fff' : B.T}">${q.in}</text></g>`); });
    if (S.pflug) { const l = S.pflug.von === 3, y = S.pflug.reihe * F + 5, x = l ? 3 : R.B * F - 3, eng = S.pflug.in === 1; t += B.G(`translate(${x} ${y})`, `<g class="${eng ? 'puls' : ''}">${B.K(0, 0, 12, eng ? '#e8323c' : '#ff8a1f', `stroke="${B.T}" stroke-width="2"`)}<text y="5.500" text-anchor="middle" font-size="16" fill="#fff">${S.pflug.in}</text></g>`) + pfeil(x + (l ? 20 : -20), y, l ? 1 : 3, '#ff8a1f'); }
    g.innerHTML = s; o.innerHTML = t;
  }
  const pfeil = (x, y, r, f = '#fff') => B.G(`translate(${x} ${y}) rotate(${r * 90 - 90})`, B.P('M-5-7L6 0-5 7Z', f, `stroke="${B.T}" stroke-width="2" stroke-linejoin="round"`));
  /** Wohin geht es, wenn man jetzt wischt oder tippt? */
  function marken() {
    const g = $('#marken'), d = $('#drauf'); if (!g) return; if (laeuft || S.ende) { g.innerHTML = ''; d.innerHTML = ''; return; } const c = FARBE[S.dran], ich = ort['f' + S.dran]; let s = '', o = '';
    if (streuen) for (let f = 0; f < R.FELDER; f++) { if (R.frei(S, f) && !S.splitt.includes(f)) { const [x, y] = ecke(f); s += B.K(x + 25, y + 27, 7, '#fff', `stroke="${B.T}" stroke-width="2"`); } }
    else R.vorschau(S).forEach((v) => {
      const n = R.nachbar(S.leute[S.dran].c, v.r), [nx, ny] = mitte(n), wer = R.wer(S, n);
      if (v.E) {
        const e0 = v.E[0], ziel = mitte(v.ziel); if (e0.weg.length > 1) s += B.L(`M${ich.x} ${ich.y - 13}L${ziel[0]} ${ziel[1] - 13}`, c, 4, 'stroke-dasharray="1 9"'); if (e0.weg.length) s += B.K(ziel[0], ziel[1] - 13, 12, c, 'stroke="#fff" stroke-width="3"') + pfeil(ziel[0], ziel[1] - 13, v.r);
        v.E.slice(1).forEach((e) => { if (e.t !== 'weg' || e.k[0] !== 'p' || !e.weg.length) return; const q = ort[e.k], z = mitte(e.weg[e.weg.length - 1]), P = S.packs[+e.k.slice(1)]; s += B.L(`M${q.x} ${q.y - 13}L${z[0]} ${z[1] - 13}`, '#fff', 6) + B.L(`M${q.x} ${q.y - 13}L${z[0]} ${z[1] - 13}`, B.DUNKEL[P.haus], 3, 'stroke-dasharray="1 7"'); o += e.ende === 'tuer' ? B.G(`translate(${z[0]} ${z[1] - 15})`, `<circle class="puls" r="24" fill="none" stroke="#ffcf5a" stroke-width="5"/>`) : B.G(`translate(${z[0]} ${z[1]}) scale(.8)`, `<g opacity=".55">${B.packerl(P.art, P.haus)}</g>`); });
      }
      if (v.schritt >= 0 && !wer) s += B.K(nx, ny - 13, 6, '#fff', `stroke="${B.T}" stroke-width="2"`);
      if (wer && wer[0] === 'f') o += B.G(`translate(${nx} ${ny + 2})`, B.K(0, 0, 10, '#fff', `stroke="${B.T}" stroke-width="2"`) + `<svg x="-8" y="-8" width="16" height="16" color="${B.T}">${B.zeichen('tausch')}</svg>`);
    });
    S.onkel.forEach((q, i) => { if (q.r >= 0) o += um('o' + i, q.r, '#ffcf5a'); }); S.packs.forEach((p) => { if (p.art === 'welpe' && p.wo === 'eis' && p.r >= 0) o += um('p' + p.i, p.r, '#ffcf5a'); });
    if (S.krampus) { const K = S.krampus, q = ort.k; if (K.ruhe) o += `<text x="${q.x}" y="${q.y - 60}" text-anchor="middle" font-size="17" fill="#fff" stroke="${B.T}" stroke-width="4" paint-order="stroke">${'★'.repeat(K.ruhe)}</text>`; else { const z = R.krampusZiel(S); if (z && z.art === 'nimm') o += B.G(`translate(${ort['p' + z.p].x + 14} ${ort['p' + z.p].y - 34})`, `<g class="puls">${B.K(0, 0, 10, '#e8323c', `stroke="${B.T}" stroke-width="2"`)}<text y="6" text-anchor="middle" font-size="17" fill="#fff">!</text></g>`); else if (z && z.c !== K.c) o += um('k', R.RI.find((r) => R.nachbar(K.c, r) === z.c), '#ff9d8a'); } }
    s = `<g class="puls">${B.O(ich.x, ich.y - 2, 25, 11, '#fff')}${B.O(ich.x, ich.y - 2, 21, 8, c)}</g>` + s; g.innerHTML = s; d.innerHTML = o;
  }
  const um = (k, r, f) => { const q = ort[k], [dx, dy] = [[0, -50], [25, -18], [0, 9], [-25, -18]][r]; return pfeil(q.x + dx, q.y + dy, r, f); };
  function hinweis() {
    if (streuen) return '<b>Wohin mit dem Splitt?</b> Tipp auf ein freies Feld. Dort bleibt alles stehen.'; if (meldung) return meldung; const i = S.dran, V = R.vorschau(S), tor = V.find((v) => v.E && v.E.some((e) => e.t === 'da')), q = S.kinder.find((k) => k.in === 1 && R.blick(S, k).wen >= 0);
    if (q) { const w = R.blick(S, q).wen; return `<b>${w === i ? 'Du stehst' : NAME[w] + ' steht'} im Licht!</b> Nach diesem Zug schaut dort ein Kind heraus.`; }
    if (!S.rest) return '<b>Keine Handgriffe mehr.</b> Passt alles? Dann weitergeben.'; if (tor) return `<b>Der Weg ist frei!</b> Wisch ${['hinauf', 'nach rechts', 'hinunter', 'nach links'][tor.r]}, und das Packerl ist daheim.`;
    if (buch.kann < 3) return S.zug % 2 ? '<b>Tipp auf das Feld daneben</b> für einen kleinen Schritt. Wischen heißt rutschen.' : '<b>Wisch übers Eis.</b> Stell dich hinter ein Packerl und schubs es zur Matte mit seinem Zeichen.';
    if (S.pflug && S.pflug.in === 1) return '<b>Achtung, Schneepflug!</b> Nach diesem Zug räumt er die Straße.'; return `<b>${NAME[i]} ist dran.</b> ${S.zeit < S.zeitMax * 0.25 ? 'Der Sternspritzer ist fast aus!' : 'Sprecht euch ab!'}`;
  }
  function pult() {
    const el = $('#pult'); if (!el) return; const i = amZug, rest = i === S.dran && !(laeuft && !alt.length) ? S.rest : 0; el.style.setProperty('--c', FARBE[i]); el.style.setProperty('--auf', AUF[i]); const aus = laeuft ? 'disabled' : '';
    el.innerHTML = `<p class="text" role="status"><span>${laeuft ? meldung : hinweis()}</span></p><div class="reihe"><span class="griffe" role="img" aria-label="Noch ${rest} von ${R.GRIFFE} Handgriffen">${Array.from({ length: R.GRIFFE }, (_, k) => `<i class="${k < rest ? 'an' : ''}"></i>`).join('')}</span><button class="ding" data-t="zurueck" aria-label="Letzten Handgriff zurücknehmen" ${laeuft || !alt.length ? 'disabled' : ''}>${B.zeichen('zurueck')}</button>${S.regel.splitt === 0 ? '' : `<button class="ding breit" data-t="splitt" aria-pressed="${streuen}" aria-label="Splitt streuen, noch ${S.vorrat}" ${laeuft || !S.vorrat ? 'disabled' : ''}>${B.zeichen('splitt')}${S.vorrat}</button>`}<button class="gross ${!rest && !laeuft ? 'jetzt' : ''}" data-t="fertig" ${aus}>Fertig</button></div>`;
  }
  function banner() { const f = $('#feld'); if (!f) return; const a = $('#banner'); if (a) a.remove(); f.insertAdjacentHTML('beforeend', `<div id="banner" style="--c:${FARBE[S.dran]};--auf:${AUF[S.dran]}">${B.kopf(S.dran)}<span>${NAME[S.dran]} ist dran</span></div>`); const b = $('#banner'); setTimeout(() => b.remove(), 1000 * (window.TEMPO || 1)); Ton.spiel('dran'); }

  /* ---------- Wischen und Tippen ---------- */
  let griff = null;
  function loslassen(e) {
    Ton.wecke(); if (!griff) return; const dx = e.clientX - griff[0], dy = e.clientY - griff[1]; griff = null; if (laeuft) { eile = true; return; } if (S.ende) return;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) { if (streuen) return; return zug(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0, false); }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('#dorf').getScreenCTM().inverse()), x = Math.floor(p.x / F), y = Math.floor(p.y / F); if (x < 0 || y < 0 || x >= R.B || y >= R.H) return; tippe(y * R.B + x);
  }
  function tippe(c) {
    if (streuen) { if (R.frei(S, c) && !S.splitt.includes(c)) { streuen = false; return tu(() => R.streu(S, c)); } Ton.spiel('nein'); streuen = false; return alles(); }
    const ich = S.leute[S.dran].c, x = c % R.B - ich % R.B, y = Math.floor(c / R.B) - Math.floor(ich / R.B); if (c === ich) { meldung = `<b>${NAME[S.dran]} ist dran.</b> Wischen heißt rutschen, Tippen heißt ein Schritt.`; return pult(); }
    if (S.rest && (!x || !y)) { const r = x > 0 ? 1 : x < 0 ? 3 : y > 0 ? 2 : 0, v = R.vorschau(S).find((q) => q.r === r), nah = Math.abs(x + y) === 1; if (v) { if (nah) return zug(r, v.schritt >= 0 || !v.E); if (v.E) return zug(r, false); } }
    wasIst(c);
  }
  function wasIst(c) {
    const w = R.wer(S, c), h = S.haus.findIndex((q) => q.c === c), m = S.haus.findIndex((_, i) => R.matte(S, i) === c), satz = (k) => `<b>${X.NEU[k][1]}.</b> ${X.NEU[k][2]}`; Ton.spiel('klick');
    if (w && w[0] === 'p') { const P = S.packs[+w.slice(1)]; meldung = `<b>Für ${familie(P.haus)}.</b> ${{ normal: 'Schubs es über die Matte mit demselben Zeichen.', glas: 'Zerbrechlich! Nicht mit Schwung gegen etwas Hartes.', schwer: 'Schwer, rutscht höchstens zwei Felder.', welpe: 'Darin bellt es. Hüpft in Pfeilrichtung.' }[P.art]}`; }
    else if (w && w[0] === 'o') meldung = `<b>${w === 'o1' ? 'Ferdls Bruder' : 'Onkel Ferdl'}</b> schlittert nach jedem Zug in Pfeilrichtung und schiebt Packerl mit.`; else if (w === 'k') meldung = '<b>Der Krampus</b> steckt Packerl ein. Rutscht in ihn hinein, dann lässt er los.'; else if (w) meldung = `<b>${NAME[+w.slice(1)]}</b> hält alles auf, was dagegenrutscht.`;
    else if (h >= 0 || m >= 0) { const i = h >= 0 ? h : m, n = S.packs.filter((p) => p.haus === i && p.wo !== 'da').length; meldung = `<b>${familie(i)}</b> ${n ? `wartet noch auf ${n === 1 ? 'ein' : n} Packerl.` : 'hat schon alles und singt.'}`; } else if (!S.rest) meldung = '<b>Keine Handgriffe mehr.</b> Tipp auf „Fertig“.'; else meldung = ''; pult();
  }
  const zug = (r, kl) => { if (!S.rest) { Ton.spiel('nein'); meldung = '<b>Keine Handgriffe mehr.</b> Tipp auf „Fertig“.'; return pult(); } return tu(() => R.zieh(S, r, kl)); };
  async function tu(f) {
    const st = stand, vorher = R.kopie(S), E = f(); if (!E) { Ton.spiel('nein'); return; } alt.push(vorher); laeuft = true; meldung = ''; $('#marken').innerHTML = $('#drauf').innerHTML = ''; pult(); if (E.length > 1 && E[1].t === 'weg') Ton.spiel('schub');
    if (!(await zeige(E)) || st !== stand) return; laeuft = false; eile = false; if (S.ende) return ende(); merk('lauf', S); alles();
  }
  async function fertig() {
    const st = stand; streuen = false; laeuft = true; meldung = ''; alt = []; const E = R.fertig(S); buch.kann = Math.max(buch.kann, Math.min(3, S.zug)); sichern(); $('#marken').innerHTML = $('#drauf').innerHTML = ''; pult();
    if (!(await zeige(E)) || st !== stand) return; laeuft = false; eile = false; if (S.ende) return ende(); merk('lauf', S); alles(); banner();
  }
  async function ende() {
    const st = stand, da = S.ende === 'geschafft', n = R.sterne(S); merk('lauf', null); alles(); await warte(da ? 700 : 900); if (st !== stand) return; Ton.spiel(da ? 'sieg' : 'aus'); if (S.post) { const k = S.post - (da ? 0 : 1); buch.post[S.menschen] = Math.max(buch.post[S.menschen] || 0, k); } else if (da) buch.sterne[S.nr] = Math.max(buch.sterne[S.nr] || 0, n); sichern();
    const liste = S.packs.filter((p) => S.gaben[p.i]), gaben = liste.length ? `<ul class="gaben">${liste.map((p) => `<li>${B.packbild(p.art, p.haus)}<span><b>${familie(p.haus)}</b>${S.gaben[p.i]}</span></li>`).join('')}</ul>` : '', offen = S.packs.length - S.geliefert, r = Math.floor(S.zeit / 2);
    if (da) zeig(`<h2>${S.nr === 24 && !S.post ? 'Frohe Weihnachten!' : 'Das Glöckerl läutet!'}</h2>${S.post ? '' : stern(n)}<p>${S.nr === 24 && !S.post ? 'Alle 24 Türchen sind offen, das ganze Dorf singt, und Ferdl singt am lautesten.' : eins(X.DA)}</p>${gaben}${S.post ? `<p class="klein">Dorf ${S.post} geschafft. ${r} Funken nehmt ihr mit.</p><button class="gross" data-t="postweiter">Nächstes Dorf</button>` : S.nr < 24 ? `<button class="gross" data-t="tuer" data-k="${S.nr + 1}">Nächstes Türchen</button><button class="gross zwei" data-t="nochmal">Noch einmal</button>` : '<button class="gross" data-t="nochmal">Noch einmal</button>'}<button class="leise" data-t="kalender">Zum Kalender</button>`, 'mitte');
    else zeig(`<h2>Na, schöne Bescherung!</h2><p>${eins(X.AUS)}</p><p><b>${offen === 1 ? 'Ein Packerl liegt' : offen + ' Packerl liegen'} noch draußen.</b>${S.post ? ` Ihr habt ${S.post - 1} ${S.post === 2 ? 'Dorf' : 'Dörfer'} geschafft.` : ''}</p>${gaben}<button class="gross" data-t="${S.post ? 'post' : 'nochmal'}">Noch einmal</button><button class="leise" data-t="kalender">Zum Kalender</button>`, 'mitte');
  }

  /* ---------- Knöpfe ---------- */
  const KNOPF = {
    heim: () => Bande.home(), kalender, zu, regeln: () => regeln(!!S), ton: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); if (S) menue(); else kalender(); }, leute: (k) => { leute = buch.leute = +k; sichern(); const y = $('.kalender').scrollTop; kalender(); $('.kalender').scrollTop = y; },
    tuer: (k) => briefing(+k), stufe: (k) => { buch.stufe = k; sichern(); briefing(vor); }, los: () => start(vor), nochmal: () => start(S.nr), post: () => postStart(), postweiter: () => postStart(S.post + 1, S.postSaat, Math.floor(S.zeit / 2)),
    weiter: () => { S = lies('lauf', null); if (!S) return kalender(); leute = S.menschen; betrete(); }, menue, fertig: () => { if (!laeuft && !S.ende) fertig(); }, splitt: () => { streuen = !streuen; meldung = ''; Ton.spiel('klick'); alles(); },
    zurueck: () => { if (laeuft || !alt.length) return; S = alt.pop(); meldung = ''; streuen = false; Ton.spiel('zurueck'); merk('lauf', S); hin(ziele()); alles(); },
  };
  function menue() { zeig(`<h2>${S.post ? `Nachlieferung, Dorf ${S.post}` : `${S.nr}. ${S.regel.name}`}</h2><button class="gross" data-t="zu">Weiterspielen</button><button class="gross zwei" data-t="regeln">Regeln</button><button class="gross zwei" data-t="ton">Ton ist ${buch.ton ? 'an' : 'aus'}</button><button class="gross zwei" data-t="${S.post ? 'post' : 'nochmal'}">Neu anfangen</button><button class="gross zwei" data-t="kalender">Zum Kalender</button><button class="leise" data-t="heim">Zur Spielauswahl</button>`); }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); if (!['fertig', 'zurueck', 'splitt'].includes(b.dataset.t)) Ton.spiel('klick'); KNOPF[b.dataset.t](b.dataset.k); });
  document.addEventListener('keydown', (e) => { const r = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (r >= 0 && S && !S.ende && !laeuft && blatt.hidden) { e.preventDefault(); zug(r, e.shiftKey); } });
  Bande.onPause((p) => { angehalten = p; });
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, punkt(c) { const [x, y] = ecke(c), q = new DOMPoint(x + 25, y + 25).matrixTransform($('#dorf').getScreenCTM()); return [q.x, q.y]; } };
  kalender();
})();
