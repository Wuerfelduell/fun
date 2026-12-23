/* Reihum an einem Handy, 2 bis 6 Leute.
   Klingenprobe (gegeneinander): Jeder schmiedet, härtet, lässt an und schleift dieselbe Klinge. Dann wird reihum daran erprobt, was sie aushält.
   Ein Eisen für alle (zusammen): Ein Stück wandert glühend von Hand zu Hand. Jeder hat nur seinen Hammer, dazu ist die Kohle knapp. */
(() => {
  const { Ton, ruck, ri, misch, enge, zahl } = Hand, { HAMMER } = Eisen;
  const $ = (q) => document.querySelector(q), alle = (q, f) => document.querySelectorAll(q).forEach(f);
  let D = null, uhr = 0;
  const DUNKEL = [2, 4, 5];
  const leute = (n) => Array.from({ length: n }, (_, i) => ({ i, name: Bande.names[i], farbe: Bande.colors[i], schrift: DUNKEL.includes(i) ? '#2b1145' : '#fff', dunkel: DUNKEL.includes(i) }));
  const stil = (s) => `background:${s.farbe};color:${s.schrift}`, schild = (s) => `<span class="wer" style="${stil(s)}">${s.name}</span>`;
  function buehne(html, kl = '') { clearInterval(uhr); $('#kopf').hidden = $('#nav').hidden = true; UI.zu(); $('#buehne').innerHTML = `<div class="runde ${kl}">${html}</div>`; }
  const leiste = (wert) => `<div class="leiste n${D.s.length}">${D.s.map((s) => `<div class="${s === D.dran ? 'dran' : ''} ${s.aus ? 'aus' : ''}" style="--f:${s.farbe}"><b>${s.name}</b><span>${wert(s)}</span></div>`).join('')}</div>`;
  const wort = (g) => (g > 0.93 ? 'Meisterlich' : g > 0.8 ? 'Sauber gearbeitet' : g > 0.6 ? 'Geht durch' : g > 0.35 ? 'Naja' : 'Au weh');
  const raus = () => UI.fenster('<h2>Runde beenden?</h2><p>Der Spielstand dieser Runde geht verloren.</p>', [['Weiterspielen', null, 'haupt'], ['Zum Startbild', UI.start], ['Zur Spielauswahl', () => Bande.home()]]);
  const ende = '<button class="endeknopf" id="raus">Beenden</button>', endeAn = () => { if ($('#raus')) $('#raus').onclick = raus; };

  function start(art) {
    let n = Bande.players > 1 ? Bande.players : 2, a = art || 'gegen';
    const mal = () => {
      buehne(`<h2>Reihum am Amboss</h2><button class="wahl ${a === 'gegen' ? 'an' : ''}" data-a="gegen"><b>Klingenprobe, gegeneinander</b><small>Jeder macht seine eigene Klinge. Dann probiert ihr reihum, was sie durchschneidet. Wer zu viel wagt, bricht sie ab.</small></button><button class="wahl ${a === 'team' ? 'an' : ''}" data-a="team"><b>Ein Eisen für alle, zusammen</b><small>Ein glühendes Stück wandert im Kreis. Jeder hat nur seinen Hammer und sechs Schläge. Redet miteinander, die Kohle ist knapp.</small></button><h3>Wie viele Leute?</h3><div class="zahlen">${[2, 3, 4, 5, 6].map((k) => `<button class="knopf ${k === n ? 'an' : ''}" data-n="${k}">${k}</button>`).join('')}</div><button class="knopf haupt" id="los">Los</button><button class="knopf leise" id="zurueck">Zurück</button>`);
      alle('[data-a]', (b) => { b.onclick = () => { a = b.dataset.a; Ton.raste(); mal(); }; }); alle('[data-n]', (b) => { b.onclick = () => { n = Number(b.dataset.n); Ton.raste(); mal(); }; }); $('#los').onclick = () => (a === 'team' ? team(n) : gegen(n)); $('#zurueck').onclick = UI.start;
    };
    mal();
  }

  // ---------- Klingenprobe ----------
  const SCHRITT = {
    schmieden: { n: 'Klinge schmieden', t: 'Orange glühend liegt sie schon auf dem Amboss.', hast: 45, p: () => ({ form: 'klinge', st: 'c75', ort: 'amboss', warm: 1080 }) },
    haerten: { n: 'Klinge härten', t: 'C75 härtet bei 790 bis 830 °C in Öl. Bis 769 °C haftet der Magnet.', hast: 45, p: () => ({ form: 'klinge', st: 'c75', art: 'klinge' }) },
    anlassen: { n: 'Klinge anlassen', t: 'Strohgelb an der ganzen Schneide ist richtig. Danach sofort ins Wasser.', hast: 45, p: (s) => ({ st: 'c75', art: 'klinge', soll: [57, 60], hart: s.hart, voll: s.voll }) },
    schleifen: { n: 'Klinge schleifen', t: 'Der Keilwinkel soll 25 bis 35 Grad haben.', hast: 30, p: (s) => ({ winkel: [25, 35], Tan: s.Tan || 225 }) },
  };
  const STREICH = { wackel: ['Wackelstock', 'Der Amboss steht heute schief und schaukelt.', { wackel: true }], eile: ['Der Kunde drängt', 'Ein Drittel weniger Zeit.', { eile: 1 }] };
  /** [Name, Punkte, nötige Schärfe, nötige Zähigkeit] */
  const DING = [['Karotte', 1, 0.15, 0.05], ['Salami', 2, 0.35, 0.12], ['Hanfseil', 3, 0.58, 0.2], ['Besenstiel', 4, 0.5, 0.42], ['Rindsknochen', 6, 0.56, 0.6], ['Eisennagel', 8, 0.6, 0.78], ['Kettenglied', 11, 0.7, 1], ['Amboss', 18, 0.92, 1.3]];

  function gegen(n) {
    D = { art: 'gegen', s: leute(n), erst: ri(0, n - 1), lauf: n > 4 ? ['schmieden', 'haerten', 'anlassen'] : Object.keys(SCHRITT), r: 0, dran: null };
    D.s.forEach((s) => { s.g = {}; s.pkt = 0; s.streich = Object.keys(STREICH); s.schaden = 0; s.aus = ''; }); reihe();
  }
  const folge = (r) => D.s.map((_, i) => D.s[(D.erst + r + i) % D.s.length]);
  function reihe() { if (D.r >= D.lauf.length) return probeStart(); D.zug = folge(D.r); naechster(); }
  function naechster() {
    if (!D.zug.length) { D.r++; return reihe(); }
    const s = D.dran = D.zug[0], k = D.lauf[D.r], A = SCHRITT[k], x = s.trifft && STREICH[s.trifft];
    buehne(`${ende}<div class="uebergabe"><p>Handy an</p><h1 style="${stil(s)}">${s.name}</h1><h2>${A.n}</h2><p>${A.t}</p>${x ? `<div class="zettel"><b>${x[0]}, mit Gruß von ${s.von}</b><br>${x[1]}</div>` : ''}<button class="knopf haupt" id="los">Anfangen</button><p class="leise">Handgriff ${D.r + 1} von ${D.lauf.length}</p></div>`); endeAn(); if (x) Ton.nein();
    $('#los').onclick = () => { const o = x ? x[2] : {}; Hand.start(A.p ? k : k, { titel: A.n, fest: true, wer: s, ...A.p(s), ...(o.wackel ? { wackel: true } : {}), hast: Math.round(A.hast * (o.eile ? 0.67 : 1)) }, (r) => { s.trifft = null; s.g[k] = r.g; if (r.hart) { s.hart = r.hart; s.voll = r.voll; } if (r.Tan) s.Tan = r.Tan; D.zug.shift(); danach(s, k, r); }); };
  }
  function danach(s, k, r) {
    const ziel = D.zug[0], kann = ziel && !ziel.trifft && s.streich.length;
    buehne(`<div class="kopfzeile">${schild(s)}<b>${wort(r.g)}</b></div><p>${r.werte.map(([n, v]) => `${n}: <b>${v}</b>`).join('<br>')}</p>${UI.mangelListe(r.m)}${kann ? `<h3>Kleine Bosheit für ${ziel.name}?</h3><p class="leise">Jede geht nur einmal in der ganzen Partie.</p>${s.streich.map((g) => `<button class="wahl" data-g="${g}"><b>${STREICH[g][0]}</b><small>${STREICH[g][1]}</small></button>`).join('')}` : ''}<button class="knopf haupt" id="weiter">${kann ? 'Nein, weiter' : 'Weiter'}</button>`);
    alle('[data-g]', (b) => { b.onclick = () => { ziel.trifft = b.dataset.g; ziel.von = s.name; s.streich = s.streich.filter((x) => x !== b.dataset.g); naechster(); }; }); $('#weiter').onclick = naechster;
  }
  function probeStart() {
    const n = D.s.length; D.s.forEach((s) => { const g = s.g; s.scharf = enge(0.5 * (g.schleifen ?? 0.45 + g.schmieden * 0.5) + 0.5 * g.schmieden, 0.1, 1); s.zaeh = enge(0.5 * g.haerten + 0.5 * g.anlassen, 0.1, 1); });
    const zahlen = [n, n, n, n, Math.ceil(n * 0.7), Math.ceil(n * 0.6), Math.ceil(n / 3), 1]; D.dinge = DING.map((d, i) => ({ n: d[0], p: d[1], s: d[2], z: d[3], da: zahlen[i], i })); D.am = D.erst; D.zuege = 0;
    buehne(`<h2>Die Klingenprobe</h2><p>Reihum sucht sich jeder etwas zum Durchschlagen aus. Schwere Brocken bringen mehr Punkte, und von allem ist nur begrenzt viel da.</p><p>Geht es schief, hat die Klinge eine Scharte. Beim zweiten Mal bricht sie, und die Hälfte der Punkte ist weg. Du darfst jederzeit aufhören.</p><table><tr><th></th><th>schneidet</th><th>hält</th></tr>${D.s.map((s) => `<tr><td>${schild(s)}</td><td>${balken(s.scharf)}</td><td>${balken(s.zaeh)}</td></tr>`).join('')}</table><button class="knopf haupt" id="weiter">Zur Probe</button>`); $('#weiter').onclick = zug;
  }
  const balken = (v) => `<i class="balken"><i style="width:${Math.round(enge(v, 0, 1) * 100)}%"></i></i>`;
  /** Es zählt die schwächere Seite: wie weit die Klinge über dem liegt, was der Brocken verlangt. */
  const chance = (s, d) => enge(0.55 + 1.1 * Math.min(s.scharf - d.s, s.zaeh - d.z), 0.04, 0.97);
  const mut = (p) => (p > 0.9 ? 'sicher' : p > 0.72 ? 'gut möglich' : p > 0.5 ? 'riskant' : p > 0.25 ? 'verwegen' : 'Wahnsinn');
  function zug() {
    const da = D.dinge.filter((d) => d.da > 0); if (D.s.every((s) => s.aus) || !da.length) return sieger(); while (D.s[D.am].aus) D.am = (D.am + 1) % D.s.length; const s = D.dran = D.s[D.am];
    buehne(`${leiste((x) => x.pkt)}<div class="kopfzeile">${schild(s)}<b>Was schlägst du durch?</b></div><div class="werteklinge"><span>schneidet ${balken(s.scharf)}</span><span>hält ${balken(s.zaeh)}</span></div>${s.schaden ? '<p class="warn">Die Klinge hat schon eine Scharte. Noch ein Fehler, und sie bricht.</p>' : ''}<div class="dinge">${da.map((d) => `<button data-d="${d.i}"><svg viewBox="0 0 60 44" aria-hidden="true">${DINGBILD[d.i]}</svg><b>${d.n}</b><small>${mut(chance(s, d))}</small><em>${d.p}</em><i>${d.da} übrig</i></button>`).join('')}</div><button class="knopf haupt" id="halt" ${s.pkt ? '' : 'disabled'}>Aufhören mit ${s.pkt} ${s.pkt === 1 ? 'Punkt' : 'Punkten'}</button>${ende}`); endeAn();
    alle('[data-d]', (b) => { b.onclick = () => schlag(s, D.dinge[b.dataset.d]); }); $('#halt').onclick = () => { s.aus = 'fertig'; Ton.kasse(); D.am = (D.am + 1) % D.s.length; zug(); };
  }
  function schlag(s, d) {
    const ok = Math.random() < chance(s, d); d.da--; Ton.klopf();
    buehne(`${leiste((x) => x.pkt)}<div class="hieb"><svg viewBox="-60 -80 180 170" aria-hidden="true"><g transform="translate(0 20)"><g class="${ok ? 'links' : ''}"><svg x="-30" y="0" width="60" height="44" viewBox="0 0 30 44" preserveAspectRatio="xMinYMin slice">${DINGBILD[d.i]}</svg></g><g class="${ok ? 'rechts' : ''}"><svg x="30" y="0" width="60" height="44" viewBox="30 0 30 44" preserveAspectRatio="xMinYMin slice">${DINGBILD[d.i]}</svg></g></g><g class="klinge ${ok ? '' : 'prallt'}"><path d="M-46-52h92q14 4 20 20h-112z" fill="#c9d1e2"/><path d="M-46-37h108l4 5h-112z" fill="#fff"/><path d="M-92-51h46v15h-46z" fill="#7a4e33"/></g></svg></div><div id="urteil" class="urteil"></div>`);
    setTimeout(() => { if (!$('#urteil')) return; if (ok) { s.pkt += d.p; s.scharf = Math.max(0.05, s.scharf - 0.04 - d.s * 0.07); s.zaeh = Math.max(0.05, s.zaeh - d.z * 0.14); Ton.klong(); ruck(40); } else { s.schaden++; Ton.krach(); ruck([80, 40, 160]); if (s.schaden > 1) { s.aus = 'bruch'; s.verlor = Math.ceil(s.pkt / 2); s.pkt -= s.verlor; } else { s.scharf = Math.max(0.05, s.scharf - 0.15); s.zaeh = Math.max(0.05, s.zaeh - 0.12); } }
      $('.leiste').outerHTML = leiste((x) => x.pkt); $('#urteil').innerHTML = `<h2>${ok ? `Durch! ${d.p} ${d.p === 1 ? 'Punkt' : 'Punkte'} für ${s.name}` : s.schaden > 1 ? `${s.name}: Klinge gebrochen` : 'Eine Scharte'}</h2><p>${ok ? 'Die Schneide ist jetzt ein wenig stumpfer.' : s.schaden > 1 ? `${s.verlor} Punkte sind weg, es bleiben ${s.pkt}.` : `${d.n} war stärker. Die Klinge schneidet und hält jetzt schlechter.`}</p><button class="knopf haupt" id="weiter">Weiter</button>`; $('#weiter').onclick = () => { D.am = (D.am + 1) % D.s.length; zug(); }; }, 620);
  }
  function sieger() {
    const l = [...D.s].sort((a, b) => b.pkt - a.pkt), gew = l.filter((s) => s.pkt === l[0].pkt && s.pkt > 0); D.dran = null; gew.forEach((s) => Bande.win(s.i)); Ton.fertig();
    buehne(`<div class="ende">${Bilder.wurm()}</div><h1>${gew.length ? `${gew.map((s) => s.name).join(' und ')} ${gew.length > 1 ? 'gewinnen' : 'gewinnt'}` : 'Niemand gewinnt'}</h1><table>${l.map((s) => `<tr><td>${schild(s)}</td><td>${s.aus === 'bruch' ? 'Klinge gebrochen' : s.schaden ? 'mit Scharte' : 'Klinge heil'}</td><td><b>${s.pkt}</b></td></tr>`).join('')}</table><button class="knopf haupt" id="noch">Revanche</button><button class="knopf" id="andere">Andere Runde</button><button class="knopf leise" id="heim">Zur Spielauswahl</button>`); schluss(() => gegen(D.s.length));
  }
  function schluss(noch) { $('#noch').onclick = noch; $('#andere').onclick = () => start(D.art); $('#heim').onclick = () => Bande.home(); }

  // ---------- Ein Eisen für alle ----------
  const REIHE = [['spitze', 0.72, 2], ['meissel', 0.74, 3], ['knauf', 0.86, 3], ['klinge', 0.62, 4], ['beil', 0.62, 4], ['band', 0.62, 5]];
  const KUERZEL = { bahn: 'glättet und drückt', quer: 'streckt in die Länge', laengs: 'treibt in die Breite', stauch: 'macht kurz und dick' };
  function team(n) { D = { art: 'team', s: leute(n), am: ri(0, n - 1), nr: 0, kunden: 2, liste: n > 4 ? REIHE.slice(0, 5) : REIHE, erg: [], dran: null }; auftrag(); }
  function hammerVerteilen() { const n = D.s.length, l = misch(['bahn', 'quer', 'laengs', 'stauch']); D.s.forEach((s) => { s.ham = []; }); if (n < 4) l.forEach((h, i) => D.s[i % n].ham.push(h)); else { while (l.length < n) l.push(['bahn', 'quer'][l.length - 4]); misch(l).forEach((h, i) => { D.s[i].ham = [h]; }); } }
  const wartet = (h) => h.map((x) => HAMMER[x].n).join(' und ');
  function auftrag() {
    const [f, soll, kohle] = D.liste[D.nr], X = FORMEN[f]; hammerVerteilen(); D.P = Eisen.neu(X.st, Eisen.zielvolumen(X.ziel) * 1.06 / X.roh[0] / X.roh[1], X.roh[0], X.roh[1]); D.kohle = { n: kohle }; D.soll = soll; D.erst = true; D.dran = null;
    buehne(`${ende}<p class="leise">Auftrag ${D.nr + 1} von ${D.liste.length}</p><h1>${X.n}</h1><canvas id="plan"></canvas><p>Mindestens <b>${Math.round(soll * 100)} %</b> der Form müssen stimmen. Einheizen könnt ihr nach dem Anfang noch <b>${kohle} Mal</b>.</p><div class="hammer">${D.s.map((s) => `<div>${schild(s)}<b>${wartet(s.ham)}</b><small>${s.ham.map((h) => KUERZEL[h]).join(', ')}</small></div>`).join('')}</div><p>${D.kunden === 2 ? 'Zwei verpatzte Aufträge verzeihen euch die Kunden, beim dritten ist Schluss.' : D.kunden ? 'Einmal dürft ihr noch patzen.' : 'Jetzt darf nichts mehr schiefgehen.'}</p><button class="knopf haupt" id="weiter">An die Arbeit</button>`); endeAn(); plan(); $('#weiter').onclick = uebergabe;
  }
  function plan(live) {
    const cv = $('#plan'); if (!cv) return; const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; const c = cv.getContext('2d'), X = FORMEN[D.liste[D.nr][0]], L = Math.max(X.ziel[X.ziel.length - 1][0], Eisen.laenge(D.P)), s = (cv.width - 40 * d) / L; Bilder.tafel(c, cv.width, cv.height);
    ['b', 'h'].forEach((v, i) => { const max = Math.max(X.roh[v === 'b' ? 1 : 0], ...X.ziel.map((q) => q[v === 'b' ? 2 : 1])), sv = Math.min(s * 2.2, cv.height * 0.32 / max), o = { x: 20 * d, y: cv.height * (i ? 0.78 : 0.3), s, sv, v, mitte: true }; Hand.feuer.eisen(c, D.P, o); Hand.feuer.kreide(c, X.ziel, o); Hand.zeichen.text(c, i ? 'Dicke' : 'Breite', 10 * d, cv.height * (i ? 0.56 : 0.08), 12 * d, '#aeb5d6'); });
  }
  function uebergabe() {
    const s = D.dran = D.s[D.am], v = Eisen.vergleich(D.P, FORMEN[D.liste[D.nr][0]].ziel, FORMEN[D.liste[D.nr][0]].fokus);
    buehne(`${ende}<div class="uebergabe"><p>${D.erst ? 'Es beginnt' : 'Schnell, weiter an'}</p><h1 style="${stil(s)}">${s.name}</h1><h2>${wartet(s.ham)}</h2><canvas id="plan"></canvas><p>Form ${Math.round(v.g * 100)} % von ${Math.round(D.soll * 100)} %. <span id="grad"></span></p><button class="knopf haupt" id="los">Übernehmen</button><p class="leise">Danach: ${D.s[(D.am + 1) % D.s.length].name} mit ${wartet(D.s[(D.am + 1) % D.s.length].ham)}</p></div>`); endeAn(); plan(); let t0 = performance.now();
    const grad = () => { const T = Math.max(...D.P.s.map((q) => q.T)); if ($('#grad')) $('#grad').innerHTML = `Das Eisen ist <b>${Stahl.glutname(T)}</b>.`; }; grad();
    // Während das Handy wandert, kühlt das Eisen ab, aber höchstens acht Sekunden lang
    let rest = 8; uhr = setInterval(() => { const t = performance.now(), dt = Math.min(0.5, (t - t0) / 1000, rest); t0 = t; if (dt <= 0 || D.erst || $('#modal').childElementCount) return; rest -= dt; Eisen.kuehlen(D.P, dt * 0.6); grad(); plan(); }, 300);
    $('#los').onclick = () => { clearInterval(uhr); const erst = D.erst; D.erst = false; Hand.start('schmieden', { titel: '', fest: true, wer: s, form: D.liste[D.nr][0], P: D.P, hammer: s.ham, schlaege: 6, kohle: D.kohle, ort: erst ? 'feuer' : 'amboss', abgeben: true, pyro: false, auto: false }, (r) => { D.P = r.P; if (r.wie === 'liefern') return liefern(r); D.am = (D.am + 1) % D.s.length; uebergabe(); }); };
  }
  function liefern(r) {
    const ok = r.g >= D.soll; if (!ok) D.kunden--; D.erg.push({ f: D.liste[D.nr][0], g: r.g, ok }); D.am = (D.am + 1) % D.s.length; const aus = D.kunden < 0, letzter = D.nr + 1 >= D.liste.length; if (ok) { Ton.kasse(); Ton.fertig(); } else Ton.krach();
    buehne(`<h1>${ok ? 'Angenommen' : 'Abgelehnt'}</h1><canvas id="plan"></canvas><p>Die Form stimmt zu <b>${Math.round(r.g * 100)} %</b>, verlangt waren ${Math.round(D.soll * 100)} %.</p>${UI.mangelListe(r.m)}${ok ? '' : `<p>${aus ? 'Das war ein Patzer zu viel.' : D.kunden ? 'Einmal dürft ihr noch patzen.' : 'Ab jetzt darf nichts mehr schiefgehen.'}</p>`}<button class="knopf haupt" id="weiter">Weiter</button>`); plan(); $('#weiter').onclick = () => { if (aus || letzter) return fertig(!aus); D.nr++; auftrag(); };
  }
  function fertig(gut) {
    const m = D.erg.reduce((a, e) => a + e.g, 0) / D.erg.length; D.dran = null; if (gut) { D.s.forEach((s) => Bande.win(s.i)); Ton.fertig(); }
    buehne(`<div class="ende">${Bilder.wurm()}</div><h1>${gut ? 'Alle zusammen geschafft' : 'Das Feuer ist aus'}</h1><p>${gut ? (m > 0.85 ? 'Eine Truppe wie aus einem Guss.' : 'Die Kunden sind bedient. Beim nächsten Mal wird es noch genauer.') : 'Den Kunden ist die Geduld ausgegangen.'} Im Schnitt haben ${Math.round(m * 100)} % der Form gestimmt.</p><table>${D.erg.map((e) => `<tr><td>${FORMEN[e.f].n}</td><td>${e.ok ? 'angenommen' : 'abgelehnt'}</td><td><b>${Math.round(e.g * 100)} %</b></td></tr>`).join('')}</table><button class="knopf haupt" id="noch">Noch einmal</button><button class="knopf" id="andere">Andere Runde</button><button class="knopf leise" id="heim">Zur Spielauswahl</button>`); schluss(() => team(D.s.length));
  }
  const DINGBILD = [
    '<path d="M4 22q26-15 42-6 6 4 0 12-18 8-42-6z" fill="#ff8a3c"/><path d="M48 18q8-8 10-3M49 22h10M48 26q8 7 9 3" stroke="#6cc26a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M18 18l3 5M30 15l2 5M27 25l3 4" stroke="#d9692a" stroke-width="2"/>',
    '<rect x="4" y="12" width="52" height="20" rx="10" fill="#a83a3f"/><g fill="#f0c9c0"><circle cx="16" cy="19" r="2"/><circle cx="26" cy="26" r="2"/><circle cx="37" cy="18" r="2"/><circle cx="46" cy="25" r="2"/><circle cx="30" cy="16" r="1.500"/></g>',
    '<path d="M2 15h56v14H2z" fill="#cfae74"/><path d="M6 29l8-14M16 29l8-14M26 29l8-14M36 29l8-14M46 29l8-14" stroke="#9a7a45" stroke-width="3"/>',
    '<rect x="2" y="15" width="56" height="13" rx="2" fill="#c98f58"/><path d="M4 20h30M20 24h34" stroke="#9c6636" stroke-width="2"/>',
    '<path d="M12 16h36v12H12z" fill="#efe6d2"/><g fill="#efe6d2"><circle cx="10" cy="15" r="7"/><circle cx="10" cy="29" r="7"/><circle cx="50" cy="15" r="7"/><circle cx="50" cy="29" r="7"/></g><path d="M16 19h26" stroke="#d3c6a8" stroke-width="2"/>',
    '<path d="M8 18h42l8 4-8 4H8z" fill="#9aa4c0"/><path d="M3 12h6v20H3z" fill="#bcc5dc"/>',
    '<rect x="6" y="11" width="48" height="22" rx="11" fill="none" stroke="#8a94b4" stroke-width="8"/>',
    '<path d="M3 12h14V9h38v9c-8 0-13 2-15 6v5h8v8H16v-8h8v-5c-1-4-5-5-10-5S4 17 3 12z" fill="#77829f"/>',
  ];
  window.Runde = { start, get D() { return D; } };
})();
