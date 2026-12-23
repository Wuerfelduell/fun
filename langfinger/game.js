/* Langfinger: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, X = window.Texte, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const warte = (ms) => new Promise((f) => setTimeout(f, ms * (window.TEMPO || 1))), eins = (a) => a[Math.floor(Math.random() * a.length)], gross = (s) => s[0].toUpperCase() + s.slice(1);
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('langfinger.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('langfinger.' + k) : localStorage.setItem('langfinger.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = lies('buch', { sterne: {}, serie: {}, stufe: 'normal', leute: 2, crew: [0, 1, 2, 3, 4, 5], beute: 0, ton: true, gelesen: false });
  Ton.setze(buch.ton);
  const sichern = () => merk('buch', buch);
  let leute = Bande.players || buch.leute, S = null, W = null, T = [], zurueck = [], laeuft = false, stand = 0, el = {}, safe = null, blase = 0;
  /** Allein führt man zwei, sonst jeder eine Figur. */
  const figuren = () => Math.max(2, leute), crew = () => buch.crew.slice(0, figuren());
  const NOTE = ['#bfe3c8', '#f4b9a4', '#a9cbee', '#f0cf7c', '#d0b8ea', '#9fdcd6', '#f3c39b', '#c9d4e2', '#f5a9bd', '#e6d9a0'];
  const PORTRAIT = { verein: B.ding('sack'), post: B.ding('jause'), kalb: B.ding('gold'), kroetenbach: B.ding('schluessel', 0.9), zoo: B.ding('papagei', 0.85), klo: B.ding('klo', 0.9), dackel: `<g transform="translate(-2 14) scale(.500)">${B.dackel()}</g>`, robo: `<g transform="translate(0 9) scale(.600)">${B.robo()}</g>`, laser: B.ding('kette'), kroesus: `<g transform="translate(-23 -21) scale(.460)">${B.tresor({ codes: [1, 1] })}</g>`, serie: `<g transform="translate(0 18) scale(.420)">${B.tarnung(3)}</g>` };

  /* Das feine Linienmuster der Geldscheine */
  const GUILLOCHE = (() => {
    let s = ''; for (const [k, a, b, n] of [[11, 58, 26, 8], [7, 24, 13, 6]]) for (let j = 0; j < n; j++) { let d = ''; for (let i = 0; i <= 330; i++) { const t = i / 330 * Math.PI * 2, r = a + b * Math.cos(k * t + j / n * Math.PI * 2); d += `${i ? 'L' : 'M'}${(r * 1.9 * Math.cos(t)).toFixed(1)} ${(r * 0.7 * Math.sin(t)).toFixed(1)}`; } s += d + 'Z'; }
    return `<svg class="muster" viewBox="-150 -40 300 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${s}" fill="none" stroke="currentColor" stroke-width=".500"/></svg>`;
  })();
  const sternreihe = (n) => `<span class="sterne">${[1, 2, 3].map((k) => B.zeichen('stern', k <= n ? 'class="an"' : '')).join('')}</span>`;
  const schein = (b, i, x, unten, mehr = '') => `<button class="schein ${mehr}" style="--n:${NOTE[i % 10]}" ${x}>${GUILLOCHE}<span class="wert">${b.schein}</span><span class="bild"><svg viewBox="-26 -26 52 52" aria-hidden="true">${PORTRAIT[b.id]}</svg></span><span class="wo"><b>${b.name}</b><small>${unten}</small></span></button>`;
  const knopfton = () => `<svg viewBox="0 0 24 24" aria-hidden="true">${B.P('M3 9h4l6-5v16l-6-5H3z', 'currentColor')}${buch.ton ? B.L('M16 9q2 3 0 6M19 6q4 6 0 12', 'currentColor', 2.4) : B.L('M16 9l5 6M21 9l-5 6', 'currentColor', 2.4)}</svg>`;

  /* ---------- Versteck: Bande und Banken ---------- */
  function versteck() {
    S = null; stand++; blatt.hidden = true; const n = figuren(), offen = R.BANKEN.findIndex((b) => !buch.sterne[b.id]), bis = offen < 0 ? 99 : offen + 1, lauf = lies('lauf', null);
    app.innerHTML = `<div class="versteck"><header><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('pfeil')}</button><h1>Langfinger</h1><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${knopfton()}</button><button class="rund frage" data-t="regeln" aria-label="Regeln">?</button></header>
      <section class="reihe"><p>Zusammen Banken ausräumen, ohne aufzufallen.</p>
      ${Bande.players ? '' : `<div class="zahl" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}
      <div class="aufstellung n${n}">${crew().map((id, i) => `<button data-t="crew" data-k="${i}" aria-label="${R.BANDE[id].name}, ${R.BANDE[id].als}. Antippen wechselt."><span class="paar">${B.allein(B.finger(id), '-34 -106 68 106')}${B.allein(B.tarnung(id), '-36 -100 72 106')}</span><b>${R.BANDE[id].name}</b><small>${n < 3 ? R.BANDE[id].text : R.BANDE[id].kurz}</small></button>`).join('')}</div>
      <p class="tippen">${leute === 1 ? 'Allein führst du beide. ' : ''}${n < 6 ? 'Antippen wechselt die Figur.' : ''}</p></section>
      <section class="scheine">${lauf ? schein(lauf.bank, lauf.farbe || 0, 'data-t="weiter"', `Weiterspielen, ${lauf.allein ? 'allein' : ZU[lauf.fig.length]}`, 'neu') : ''}
      ${R.BANKEN.map((b, i) => schein(b, i, `data-t="bank" data-k="${i}" ${i > bis ? 'disabled' : ''}`, i > bis ? 'Kommt, wenn die davor geschafft sind.' : buch.sterne[b.id] ? sternreihe(buch.sterne[b.id]) : b.text, i > bis ? 'zu' : i === offen && !lauf ? 'neu' : '')).join('')}
      ${schein({ id: 'serie', name: 'Einbruchserie', schein: '∞' }, 0, 'data-t="serie"', `Eine Bank nach der anderen, jede lässt weniger Zeit. Rekord ${ZU[leute]}: ${buch.serie[leute] || 0}`)}
      <p class="summe">${buch.beute ? `Bisher erbeutet: ${buch.beute.toLocaleString('de-AT')} Kröten` : ''}</p></section></div>`;
  }

  /* ---------- Blätter ---------- */
  function zeig(html, art = '') { blatt.innerHTML = `<div class="${art}">${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  const punkt = (z, t) => `<div class="punkt">${z}<span>${t}</span></div>`;
  const klein = (inhalt, vb = '-24 -24 48 48') => `<svg viewBox="${vb}" aria-hidden="true">${inhalt}</svg>`;
  const NEU = {
    kamera: () => punkt(klein(B.kamera(2), '-30 -88 60 92'), '<b>Kameras</b> schwenken nach jedem Rundgang. Wer untarnt im roten Licht steht, löst eine Glocke aus. Auf Tarnungen fallen sie immer herein.') + punkt(klein(B.ding('gold')), '<b>Gold ist schwer:</b> Wer es trägt, hat einen Schritt weniger.'),
    schluessel: () => punkt(klein(B.ding('schluessel')), '<b>Versperrte Türen:</b> Schleicht hinter die Wache mit dem Schlüssel und zieht ihn ihr vom Gürtel.'),
    papagei: () => punkt(klein(B.ding('papagei')), '<b>Der Papagei</b> kreischt am Ende jedes Zugs. Das lockt Wachen an.'),
    klo: () => punkt(klein(B.ding('klo')), '<b>Das goldene Klo</b> ist schwer, und damit kann sich niemand tarnen.'),
    dackel: () => punkt(klein(B.dackel(), '-40 -48 88 52'), '<b>Waldi</b> bellt, sobald er neben euch steht, auch bei der besten Tarnung. Dann kommen die Wachen.'),
    robo: () => punkt(klein(B.robo(), '-40 -36 80 44'), '<b>Der Saugroboter</b> schiebt euch ein Feld weiter. Die Tarnung bleibt dabei heil.'),
    laser: () => punkt(klein(B.platte(false), '10 10 80 80'), '<b>Laser</b> versperren Türen. Solange jemand auf einer Platte steht, sind alle aus.'),
  };
  let vor = null;
  function briefing(b, farbe) {
    vor = { b, farbe }; const n = figuren(), soll = b.soll[n < 4 ? 0 : n < 6 ? 1 : 2];
    zeig(`<div class="oben" style="--n:${NOTE[farbe % 10]}">${GUILLOCHE}<h2>${b.name}</h2><p>${b.text}</p></div><div class="innen"><div class="punkte">
      ${punkt(klein(B.ding('sack')), `<b>Bringt ${soll === 1 ? 'ein Beutestück' : soll + ' Beutestücke'} ins Auto</b>, und dann alle einsteigen.`)}${b.neu && NEU[b.neu] ? NEU[b.neu]() : ''}${b.serie ? '' : punkt(klein(B.ding('jause')), 'Wer einer Wache auch noch die Wurstsemmel klaut, holt einen Extra-Stern.')}</div>
      <div><p class="titelchen">Wie wach sind die Wachen?</p><div class="stufen">${Object.entries(R.STUFEN).map(([id, s]) => `<button data-t="stufe" data-k="${id}" aria-pressed="${id === buch.stufe}">${s.name}</button>`).join('')}</div><small>${R.STUFEN[buch.stufe].text}</small></div>
      <button class="gross los" data-t="los">Einbrechen</button><button class="gross leise" data-t="zu">Zurück</button></div>`);
  }
  function regeln() {
    zeig(`<div class="oben" style="--n:${NOTE[0]}">${GUILLOCHE}<h2>So geht’s</h2></div><div class="innen"><div class="punkte">
      ${punkt(B.zeichen('schritt'), '<b>Reihum</b> hat jeder vier Schritte. Tippt an, wohin ihr wollt, oder tippt gleich auf Tresor, Vitrine oder Kollegen.')}
      ${punkt(klein('<rect x="-22" y="-22" width="44" height="44" rx="6" fill="#ffe14d"/>'), '<b>Gelb</b> leuchtet gerade eine Wache hin. Dort könnt ihr nicht hin.')}
      ${punkt(klein(`<defs>${muster('mr')}</defs><rect x="-22" y="-22" width="44" height="44" rx="6" fill="#4f7f74"/><rect x="-22" y="-22" width="44" height="44" rx="6" fill="url(#mr)"/>`), '<b>Gestreift</b> wird es beim nächsten Rundgang hell. Wer dort untarnt steht, wird erwischt.')}
      ${punkt(B.allein(B.tarnung(3)), '<b>Tarnen</b> kostet einen Schritt. Der erste Blick macht eine Wache nur stutzig, beim zweiten fliegt ihr auf. Neben echter Deko von eurer Sorte fällt ihr nie auf.')}
      ${punkt(B.zeichen('tresor'), '<b>Tresor:</b> Zahl probieren, dann sagt er höher oder tiefer. Jeder Fehlversuch macht Lärm.')}
      ${punkt(B.zeichen('pfiff'), '<b>Pfeifen</b> lockt Wachen an. Gut, wenn man sie woanders haben will.')}
      ${punkt(B.zeichen('gib'), '<b>Beute weitergeben</b> kostet nichts, wenn ihr nebeneinander steht.')}
      ${punkt(B.zeichen('frei'), '<b>Erwischt?</b> Ab in die Besenkammer. Andere sperren von außen auf, oder ihr probiert die Büroklammern.')}
      ${punkt(B.zeichen('glocke'), '<b>Verloren</b> ist es, wenn alle Glocken läuten oder der Morgen kommt.')}</div>
      <button class="gross los" data-t="gelesen">Alles klar</button></div>`);
  }
  const menue = () => zeig(`<div class="oben" style="--n:${NOTE[(S.farbe || 0) % 10]}">${GUILLOCHE}<h2>Pause</h2><p>${S.bank.name}</p></div><div class="innen"><button class="gross los" data-t="zu">Weiter</button><button class="gross leise" data-t="regeln">Regeln</button><button class="gross leise" data-t="ton2">Ton ist ${buch.ton ? 'an' : 'aus'}</button><button class="gross leise" data-t="neustart">Noch einmal von vorn</button><button class="gross leise" data-t="versteck">Zum Versteck</button><button class="gross leise" data-t="heim">Zur Spielauswahl</button></div>`);

  /** Die Zeitung vom nächsten Morgen. */
  function zeitung() {
    const e = S.ende, Z = X.zeitung, b = S.bank, wer = S.fig.map((f) => R.BANDE[f.id]), a = wer.slice().sort(() => Math.random() - 0.5), viele = S.fig.length;
    const kopf = e.sieg ? eins([`${a[0].als} und ${a[1].als} räumen Bank aus`, `${a[0].als} auf der Flucht`, `Polizei sucht ${a[0].als}`, `${viele} Finger, keine Abdrücke`]) : e.grund === 'morgen' ? eins(['Einbrecher vergessen auf die Zeit', `${a[0].als} übersieht Sonnenaufgang`]) : eins([`${a[0].als} festgenommen`, 'Verdächtige Zimmerdeko verhaftet', `${a[0].als} war gar kein ${a[0].als.replace(/^.*?(pflanze|lampe)$/, 'Möbel').replace(/^Statue$/, 'Kunstwerk')}`]);
    const satz = []; if (e.sieg) { satz.push(`Seit heute Nacht fehl${S.geholt.length === 1 ? 't' : 'en'} bei „${b.name}“ ${liste(S.geholt.map((w) => R.BEUTE[w].name))}.`); if (S.jause) satz.push(Z.jause); const x = ['klo', 'papagei'].find((k) => S.geholt.includes(k)) || S.geholt[0]; satz.push(Z[x]); satz.push(S.blicke ? Z.blicke(S.blicke, a[0].der) : Z.still); } else { satz.push(Z[e.grund]); if (S.gefangen && e.grund === 'morgen') satz.push(Z.gefangen(S.gefangen)); }
    const naechste = R.BANKEN[R.BANKEN.findIndex((q) => q.id === b.id) + 1], m = R.leise(S.fig.length);
    const kriterien = b.serie || !e.sieg ? '' : `<ul class="krit"><li class="an">${B.zeichen('stern')}Beute im Auto</li><li class="${S.alarm <= m ? 'an' : ''}">${B.zeichen('stern')}Höchstens ${m === 1 ? 'eine Glocke' : 'zwei Glocken'}</li><li class="${S.jause ? 'an' : ''}">${B.zeichen('stern')}Wurstsemmel geklaut</li></ul>`;
    zeig(`<div class="zeitungskopf"><span>Der Morgenbote</span></div><h2>${kopf}</h2><div class="foto">${S.fig.map((f) => B.allein(e.sieg ? B.finger(f.id) : B.tarnung(f.id), '-36 -106 72 110')).join('')}</div><p>${satz.slice(0, 3).join(' ')}</p>${kriterien}
      ${b.serie ? `<p class="serie">${e.sieg ? `${b.serie} ${b.serie === 1 ? 'Bank' : 'Banken'} geschafft.` : `Serie vorbei nach ${b.serie - 1} ${b.serie === 2 ? 'Bank' : 'Banken'}.`} Rekord: ${buch.serie[spieler()] || 0}</p>` : ''}
      <div class="knoepfe">${b.serie ? `<button class="gross los" data-t="${e.sieg ? 'serienext' : 'serie'}">${e.sieg ? 'Nächste Bank' : 'Neue Serie'}</button>` : e.sieg && naechste ? '<button class="gross los" data-t="naechste">Nächste Bank</button>' : ''}${b.serie ? '' : `<button class="gross ${e.sieg && naechste ? 'leise' : 'los'}" data-t="neustart">Noch einmal</button>`}<button class="gross leise" data-t="versteck">Zum Versteck</button></div>`, 'zeitung');
  }
  const liste = (a) => (a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1]);

  /* ---------- Einbruch ---------- */
  function los(b, farbe) {
    S = R.neu(b, crew(), { stufe: buch.stufe, zeit: b.faktor || 1 }); S.farbe = farbe; S.allein = leute === 1; aufbau(); sag(anfang()); merk('lauf', S); sichern();
  }
  const muster = (id) => `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="20" fill="#ffe14d" opacity=".62"/></pattern>`;
  function aufbau() {
    stand++; zurueck = []; laeuft = false; safe = null; blatt.hidden = true; const w = S.w * 100, h = S.h * 100;
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="menue" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div id="lage"></div>
      <div id="brett"><svg viewBox="-16 -34 ${w + 32} ${h + 146}" preserveAspectRatio="xMidYMid meet"><defs>${muster('streif')}<clipPath id="fenster"><rect x="20" y="6" width="60" height="46" rx="3"/></clipPath></defs>
        <rect x="-3000" y="${h}" width="7000" height="3000" fill="#26364a"/><rect x="-3000" y="${h}" width="7000" height="20" fill="#7f8b99"/><g>${B.boden(S)}</g><g id="vor"></g><g id="licht"></g><g>${B.waende(S)}</g><g id="laser"></g><g id="moebel"></g><g id="punkte"></g><g id="auto" transform="translate(${w - 236} ${h + 12})">${B.auto()}</g><g id="wesen"></g><g id="chips"></g><g id="tipp"></g></svg><div id="blase" hidden></div></div>
      <div id="tafel"><div id="ansage" role="status"></div><div id="schritte"></div><div id="knopf"></div></div></div>`;
    for (const k of ['vor', 'licht', 'laser', 'moebel', 'punkte', 'wesen', 'chips', 'tipp', 'blase', 'brett']) el[k] = $('#' + k);
    el.wesen.innerHTML = S.wachen.map((_, i) => `<g class="wesen" id="w${i}"></g>`).join('') + S.fig.map((_, i) => `<g class="wesen" id="m${i}"></g>`).join(''); el.html = {};
    app.firstChild.classList.toggle('offen', S.schluessel); mal();
  }
  const html = (id, h) => { if (el.html[id] === h) return; el.html[id] = h; document.getElementById(id).innerHTML = h; };
  const ort = (p) => ({ x: p % S.w * 100 + 50, y: Math.floor(p / S.w) * 100 + 86 });
  function stelle(id, p, i = 0) {
    let o; if (p === S.N) { const n = S.fig.length; o = { x: 34 + i * Math.min(74, (S.w * 100 - 290) / Math.max(1, n - 1)), y: S.h * 100 + 98 }; } else o = ort(p);
    const g = document.getElementById(id); g.style.transform = `translate(${o.x}px,${o.y}px)`; g.dataset.y = o.y; return o;
  }
  const traegt = (f) => f.last.map((b, k) => `<g transform="translate(${k ? -20 : 20} -18) scale(${f.tarn ? 0.62 : 0.86})">${B.ding(b.was)}</g>`).join('');
  function figur(i) {
    const f = S.fig[i], dran = i === S.dran && !laeuft && !S.ende;
    html('m' + i, f.haft ? '' : `${dran ? `<ellipse class="ring" rx="33" ry="11" stroke="${FARBE[f.id]}"/>` : ''}<g class="${dran ? 'hops' : ''}">${f.tarn ? `<g class="tarn">${B.tarnung(f.id)}</g>` : B.schatten(24) + B.finger(f.id)}${traegt(f)}</g>${f.blicke ? `<g class="frage" transform="translate(26 -92)">${B.K(0, 0, 13, '#ffe14d')}<text y="8" text-anchor="middle">?</text></g>` : ''}`);
  }
  function wachbild(i) {
    const x = S.wachen[i], g = x.typ === 'H' ? B.dackel(x.dir === 3) : x.typ === 'R' ? B.robo() : B.wache(x.wer, x.dir);
    const hat = x.schluessel || x.jause ? `<g transform="translate(-21 -20) scale(.780)">${B.ding(x.schluessel ? 'schluessel' : 'jause')}</g>` : '', zwei = x.schluessel && x.jause ? `<g transform="translate(-24 -44) scale(.700)">${B.ding('jause')}</g>` : '';
    html('w' + i, (x.starr ? `<g transform="translate(40 -8) rotate(-82)">${g}</g><g transform="translate(-26 -38)">${B.sterne()}</g>` : g) + hat + zwei + (x.lauscht && !x.starr ? `<g class="frage" transform="translate(20 -98)">${B.K(0, 0, 13, '#fff')}<g transform="translate(-10 -10) scale(.830)" color="#2b1145">${B.zeichen('ohr', 'width="24" height="24"')}</g></g>` : ''));
  }
  function lichtmal() {
    el.licht.innerHTML = S.wachen.map((x, i) => (x.typ === 'W' && !x.starr ? B.strahl(S, x.p, x.dir, R.kegel(S, x.p, x.dir, R.STUFEN[S.stufe].sicht), '#ffe14d', 'k' + i) : '')).join('') + S.kameras.map((k, i) => B.strahl(S, k.p, k.dir, R.kegel(S, k.p, k.dir, 3), '#ff7a6a', 'q' + i)).join('');
  }
  function moebel() {
    let s = ''; const drin = S.fig.filter((f) => f.haft), orte = Object.fromEntries(S.orte.map((o) => [o.p, o])), kam = Object.fromEntries(S.kameras.map((k) => [k.p, k]));
    for (let p = 0; p < S.N; p++) {
      const c = S.feld[p], x = p % S.w * 100, y = Math.floor(p / S.w) * 100, g = (h, dx = 0, dy = 0) => { s += `<g transform="translate(${x + dx} ${y + dy})">${h}</g>`; };
      if (c === 'S' || c === 'V') g(B.tresor({ ...orte[p], gross: c === 'V' })); else if (c === 'B') g(B.vitrine(orte[p])); else if (c === 'T') g(B.tisch(p)); else if (c === 'd') g(B.tarnung(S.deko[p], false), 50, 86); else if (c === 'M') g(B.kamera(kam[p].dir), 50, 88);
      else if (c === 'P') g(B.platte(S.fig.some((f) => !f.haft && f.p === p)));
      else if (c === 'K') g(B.kammerl() + `<g clip-path="url(#fenster)">${drin.map((f, i) => `<g transform="translate(${50 + (i - (drin.length - 1) / 2) * 22} 84) scale(.740)">${B.finger(f.id)}</g>`).join('')}</g>` + B.gitter());
    }
    html('moebel', s); html('laser', R.laserAus(S) ? '' : B.laser(S));
  }
  /** Alles neu zeichnen, was sich geändert haben kann. */
  function mal() {
    const n = S.fig.length, f = S.fig[S.dran], frei = !laeuft && !S.ende;
    moebel(); lichtmal(); S.wachen.forEach((x, i) => { wachbild(i); stelle('w' + i, x.p); }); S.fig.forEach((g, i) => { figur(i); if (!g.haft) stelle('m' + i, g.p, i); });
    if (!laeuft) [...el.wesen.children].sort((a, b) => a.dataset.y - b.dataset.y).forEach((g, i) => { if (el.wesen.children[i] !== g) el.wesen.insertBefore(g, el.wesen.children[i]); });
    $('#leute').innerHTML = S.fig.map((g, i) => `<div class="wer ${i === S.dran ? 'dran' : ''}" style="--c:${FARBE[g.id]}" aria-label="${R.BANDE[g.id].name}${g.haft ? ', in der Besenkammer' : ''}">${g.tarn ? B.allein(B.tarnung(g.id), '-36 -98 72 74') : B.allein(B.finger(g.id), '-36 -104 72 74')}${g.haft ? '<i class="gitter"></i>' : ''}${g.last.length ? `<span>${klein(B.ding(g.last[0].was))}</span>` : ''}</div>`).join('');
    const min = Math.round(S.zug / S.zeit * 360), rest = S.zeit - S.zug;
    $('#lage').innerHTML = `<div class="soll" aria-label="${S.geholt.length} von ${S.soll} Beutestücken im Auto">${Array.from({ length: Math.max(S.soll, S.geholt.length) }, (_, i) => `<i class="${S.geholt[i] ? 'da' : ''}">${S.geholt[i] ? klein(B.ding(S.geholt[i])) : ''}</i>`).join('')}</div>
      <div class="nacht ${rest < 7 ? 'eng' : ''}" aria-label="Noch ${rest} Rundgänge bis zum Morgen"><b>${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}</b><span><u style="width:${Math.min(100, S.zug / S.zeit * 100)}%"></u></span>${B.zeichen('sonne')}</div>
      <div class="glocken" aria-label="${S.alarm} von ${S.glocken} Glocken läuten">${Array.from({ length: S.glocken }, (_, i) => B.zeichen('glocke', i < S.alarm ? 'class="an"' : '')).join('')}</div>`;
    const t = $('#tafel'); t.style.setProperty('--c', FARBE[f.id]); t.style.setProperty('--auf', AUF[f.id]);
    W = frei && R.darf(S) ? R.wege(S) : null; T = W ? R.taten(S, W) : [];
    /* Vorschau: was beim nächsten Rundgang hell wird und wo jemand entlanggeht */
    const V = frei ? R.vorschau(S) : null; el.V = V; let s = '';
    if (V) { V.seh.forEach((p) => { const o = ort(p); s += `<rect x="${o.x - 47}" y="${o.y - 83}" width="94" height="94" rx="10" fill="url(#streif)"/>`; });
      for (const x of S.wachen) if (x.weg.length && !x.starr) { let d = ''; let a = ort(x.p); d = `M${a.x} ${a.y - 14}`; for (const q of x.weg) { a = ort(q); d += `L${a.x} ${a.y - 14}`; } const v = ort(x.weg[x.weg.length - 2] ?? x.p), w = Math.atan2(a.y - v.y, a.x - v.x) * 180 / Math.PI; s += `<path d="${d}" class="weg"/><path d="M-12-13L8 0-12 13Z" fill="#fff" stroke="#2b1145" stroke-width="3" stroke-linejoin="round" transform="translate(${a.x} ${a.y - 14}) rotate(${w})"/>`; } }
    html('vor', s);
    let pu = '', ti = '', ch = '';
    if (frei) for (let p = 0; p < S.N; p++) { const o = ort(p); ti += `<rect class="tipp" data-t="info" data-k="${p}" x="${o.x - 50}" y="${o.y - 86}" width="100" height="100"/>`; }
    if (W) {
      for (let p = 0; p <= S.N; p++) if (W.D[p] > 0 && W.D[p] < 99 && R.frei(S, p)) {
        if (p === S.N) { ti += `<rect class="tipp" data-t="ort" data-k="${p}" x="-16" y="${S.h * 100}" width="${S.w * 100 + 32}" height="112"/>`; ch += `<g transform="translate(${S.w * 100 - 118} ${S.h * 100 + 2})"><g class="chip">${B.K(0, 0, 21, '#fff')}<g transform="translate(-14 -14) scale(1.160)" color="#2b1145">${B.zeichen('schritt', 'width="24" height="24"')}</g></g></g>`; continue; }
        const o = ort(p); pu += `<circle cx="${o.x}" cy="${o.y - 22}" r="12" fill="${FARBE[f.id]}" stroke="#fff" stroke-width="5"/>`; ti += `<rect class="tipp" data-t="ort" data-k="${p}" x="${o.x - 50}" y="${o.y - 86}" width="100" height="100"/>`;
      }
      T.forEach((a, k) => { const o = ort(a.z), z = { nimm: 'griff', knack: 'tresor', klau: 'griff', frei: 'frei', gib: 'gib', hol: 'gib' }[a.t], hoch = a.t === 'klau' || a.t === 'gib' || a.t === 'hol' ? -66 : -84;
        ch += `<g transform="translate(${o.x + 26} ${o.y + hoch})"><g class="chip">${B.K(0, 0, 23, '#fff')}<g transform="translate(-15 -15) scale(1.250)" color="#2b1145">${B.zeichen(z, 'width="24" height="24"')}</g></g></g>`; ti += `<rect class="tipp" data-t="tat" data-k="${k}" x="${o.x - 50}" y="${o.y - 90}" width="100" height="104"/>`; });
    }
    html('punkte', pu); html('chips', ch); html('tipp', ti);
    /* Tafel */
    const leer = 4 - S.schritte, geht = R.gehtlos(S);
    $('#schritte').innerHTML = f.haft ? '<span>Eine Büroklammer passt.</span>' : `<span class="pips" aria-label="Noch ${S.schritte} Schritte">${Array.from({ length: 4 }, (_, i) => B.zeichen('schritt', i >= 4 - leer ? 'class="weg"' : '')).join('')}</span><span>${geht ? 'Danach gehen die Wachen' : 'Danach machen die Wachen Pause'}</span>`;
    const knopf = $('#knopf'); if (!frei) { if (!knopf.innerHTML) knopf.innerHTML = ''; knopf.classList.add('ruht'); return; } knopf.classList.remove('ruht');
    if (f.haft) { knopf.innerHTML = Array.from({ length: f.haft }, (_, i) => `<button class="gross hell" data-t="klammer" aria-label="Büroklammer ${i + 1}" style="--w:${[-14, 9, 22][i]}deg">${B.zeichen('klammer')}</button>`).join(''); return; }
    const hell = V.seh.has(f.p) && !f.tarn && geht, tarn = R.tarnbar(S), imAuto = f.p === S.N;
    knopf.innerHTML = `<button class="klein" data-t="undo" aria-label="Zurücknehmen" ${zurueck.length ? '' : 'disabled'}>${B.zeichen('zurueck')}</button><button class="klein" data-t="pfeif" aria-label="${imAuto ? 'Hupen' : 'Pfeifen'}, lockt Wachen an" ${S.schritte < R.PREIS.pfeif ? 'disabled' : ''}>${B.zeichen('pfiff')}</button>
      ${f.tarn ? `<div class="getarnt">${B.allein(B.tarnung(f.id), '-36 -102 72 106')}<span>Getarnt</span></div>` : `<button class="gross hell ${hell && tarn ? 'rat' : ''}" data-t="tarn" ${tarn ? '' : 'disabled'}>${B.allein(B.tarnung(f.id), '-36 -102 72 106')}<span>Tarnen</span></button>`}
      <button class="gross ${hell ? 'warn' : ''}" data-t="fertig">${hell ? 'Trotzdem fertig' : 'Fertig'}</button>`;
  }

  function sag(t) { $('#ansage').innerHTML = t; }
  function anfang() {
    const f = S.fig[S.dran], b = R.BANDE[f.id], n = `<b>${b.name}</b> ist dran. `;
    if (f.haft) return `<b>${b.name}</b> sitzt in der Besenkammer. Welche Büroklammer sperrt auf?`;
    if (S.geholt.length >= S.soll) return n + (f.p === S.N ? '' : 'Beute ist genug im Auto. Nichts wie raus!');
    if (f.last.length) return n + `Bring ${R.BEUTE[f.last[0].was].wen} ins Auto.`;
    if (S.bank.id === 'verein' && S.takt < S.fig.length * 3) { const w = S.takt < S.fig.length ? 'Tipp ein Feld in der Bank an.' : S.takt < S.fig.length * 2 ? 'Gestreifte Felder werden gleich hell.' : 'Neben dem Tresor könnt ihr knacken.'; return n + w; }
    if (f.blicke) return n + `Ein Blick noch, dann fliegt ${b.der} auf.`.replace('Ein Blick', R.geduld(f) - f.blicke ? 'Zwei Blicke' : 'Ein Blick');
    return n + (f.p === S.N ? (S.takt < S.fig.length ? 'Raus aus dem Auto!' : 'Vom Auto aus könnt ihr hupen.') : f.tarn ? (R.passt(S, f) ? `Neben ${['dem echten Feuerlöscher', 'dem echten Wasserspender', 'der echten Lampe', 'der echten Pflanze', 'dem echten Sparschwein', 'der echten Statue'][f.id]} schöpft niemand Verdacht.` : 'Die Tarnung hält, solange du stillstehst.') : 'Wohin schleichst du?');
  }
  function sprich(p, text, ms = 1300) {
    if (p === S.N) p = S.N - 1; const o = ort(p), m = el.brett.querySelector('svg').getScreenCTM(), r = el.brett.getBoundingClientRect(), x = o.x * m.a + m.e - r.left, y = (o.y - 104) * m.d + m.f - r.top, b = el.blase;
    b.textContent = text; b.hidden = false; const w = b.offsetWidth, h = b.offsetHeight, l = Math.max(6, Math.min(r.width - w - 6, x - w / 2)), unten = y - h - 8 < 2;
    b.style.left = l + 'px'; b.style.top = (unten ? y + 104 * m.d + 12 : y - h - 8) + 'px'; b.style.setProperty('--x', Math.max(14, Math.min(w - 14, x - l)) + 'px'); b.className = unten ? 'unten' : ''; void b.offsetWidth; b.classList.add('auf');
    const n = ++blase; warte(ms).then(() => { if (n === blase) b.hidden = true; });
  }

  /* ---------- Eigene Schritte ---------- */
  const halt = () => { zurueck.push(JSON.stringify(S)); };
  async function geh(p) {
    const i = S.dran, vorher = S.geholt.length, a = R.gehe(S, p, W), s = stand; if (!a.length) return; laeuft = true; mal0(i);
    Ton.spiel('schleich', a.length); for (const q of a) { stelle('m' + i, q, i); await warte(150); if (s !== stand) return; }
    laeuft = false; if (S.geholt.length > vorher) { Ton.spiel('kasse'); sag(S.geholt.length >= S.soll ? 'Das reicht! Jetzt alle ins Auto.' : `Im Auto! Noch ${S.soll - S.geholt.length} ${S.soll - S.geholt.length === 1 ? 'Stück' : 'Stücke'}.`); }
  }
  /** Beim Losgehen: Tarnung fallen lassen, Marken ausblenden. */
  function mal0(i) { html('punkte', ''); html('chips', ''); html('vor', ''); figur(i); }
  async function tat(a) {
    const s = stand; if (a.t !== 'knack') halt(); else if (a.ort !== S.fig[S.dran].p) halt();
    if (a.ort !== S.fig[S.dran].p) { await geh(a.ort); if (s !== stand) return; }
    if (a.t === 'knack') { mal(); tresorblatt(a.z); return; }
    R.tu(S, a); mal(); const f = S.fig[S.dran];
    if (a.t === 'nimm') { const w = R.BEUTE[a.was]; Ton.spiel('nimm'); sag(`${gross(w.name)} gehört jetzt euch. ${w.text || ''}`); }
    if (a.t === 'klau') { Ton.spiel('nimm'); sag(a.was === 'schluessel' ? 'Schlüssel geklaut! Alle versperrten Türen gehen jetzt auf.' : 'Die Wurstsemmel ist weg. Und niemand hat’s gemerkt.'); app.firstChild.classList.toggle('offen', S.schluessel); }
    if (a.t === 'frei') { Ton.spiel('offen'); sag('Aufgesperrt! Raus aus der Besenkammer.'); }
    if (a.t === 'gib') { Ton.spiel('nimm'); sag(`${R.BANDE[S.fig[a.an].id].name} trägt jetzt ${R.BEUTE[S.fig[a.an].last.slice(-1)[0].was].wen}.`); }
    if (a.t === 'hol') { Ton.spiel('nimm'); sag(`Übernommen: ${R.BEUTE[f.last.slice(-1)[0].was].name}.`); }
  }

  /* ---------- Tresor ---------- */
  function tresorblatt(z, text = '') {
    safe = z; const o = S.orte.find((q) => q.p === z), c = o.codes[0], n = S.schritte, g = S.feld[z] === 'V', f = S.fig[S.dran], zahlen = Array.from({ length: R.ZAHLEN }, (_, i) => i + 1);
    zeig(`<p class="hor" role="status">${text || (c.von > 1 || c.bis < R.ZAHLEN ? `Irgendwo zwischen ${c.von} und ${c.bis}.` : g && o.codes.length === 2 ? 'Zwei Zahlen. Die erste?' : 'Welche Zahl ist es?')}</p><div class="scheibe ${g ? 'gold' : ''}"><div class="knauf" style="transform:rotate(${(o.dreh || 0) * 36}deg)"><i></i></div>
      ${zahlen.map((k) => { const w = k * Math.PI / 5; return `<button data-t="dreh" data-k="${k}" style="left:${50 + 39 * Math.sin(w)}%;top:${50 - 39 * Math.cos(w)}%" ${k < c.von || k > c.bis || !n ? 'disabled' : ''}>${k}</button>`; }).join('')}</div>
      <div class="unten"><span class="pips">${Array.from({ length: 4 }, (_, i) => B.zeichen('schritt', i >= n ? 'class="weg"' : '')).join('')}</span><span>${f.id === 2 ? 'Watt dreht lautlos.' : 'Fehlversuche hört man.'}</span></div><button class="gross leise" data-t="weg">Weg vom Tresor</button>`, 'tresor');
  }
  async function dreh(k) {
    const z = safe, s = stand, o = S.orte.find((q) => q.p === z); zurueck = []; laeuft = true; const a = R.drehe(S, z, k); let w = k - (o.dreh || 0) % 10; if (w > 5) w -= 10; if (w < -5) w += 10; o.dreh = (o.dreh || 0) + w;
    blatt.querySelector('.knauf').style.transform = `rotate(${o.dreh * 36}deg)`; Ton.spiel('dreh'); Ton.spiel(a.t === 'offen' || a.t === 'klick' ? 'offen' : 'falsch'); await warte(480); if (s !== stand) return; laeuft = !S.schritte && a.t !== 'offen';
    const hoert = a.laut > 0 ? ` ${a.laut === 1 ? 'Eine Wache hat' : a.laut + ' Wachen haben'} das gehört!` : '';
    if (a.t === 'offen') { blatt.hidden = true; safe = null; mal(); sag(`Offen! Drin: ${R.BEUTE[a.was].name}. ${S.schritte ? '' : 'Mitnehmen geht im nächsten Zug.'}`); return; }
    const t = a.t === 'klick' ? 'Klick! Die erste stimmt. Und die zweite?' : `<b>${a.t === 'hoeher' ? 'Höher!' : 'Tiefer!'}</b>${hoert}`;
    if (S.schritte) { tresorblatt(z, t); return; }
    blatt.querySelector('.hor').innerHTML = t; blatt.querySelectorAll('button').forEach((b) => { b.disabled = true; }); await warte(1100); if (s !== stand) return;
    laeuft = false; blatt.hidden = true; safe = null; mal(); sag(`${t} Mehr Schritte hast du nicht.`);
  }

  /* ---------- Rundgang ---------- */
  async function fertig() {
    const s = stand; laeuft = true; zurueck = []; el.blase.hidden = true; mal();
    for (const e of R.fertig(S)) { await spiele(e); if (s !== stand) return; }
    laeuft = false; if (S.ende) { schluss(); return; }
    mal(); sag(anfang()); merk('lauf', S); if (S.fig[S.dran].haft) Ton.spiel('klick');
  }
  async function spiele(e) {
    const i = e.i, k = e.x ? S.wachen.indexOf(e.x) : -1, p = e.x && e.x.p, f = S.fig[i], bw = () => { wachbild(k); lichtmal(); };
    if (e.t === 'geht') { bw(); stelle('w' + k, p); if (e.x.typ === 'W') Ton.spiel('tapp'); return warte(230); }
    if (e.t === 'blick') { bw(); figur(i); sprich(p, e.ok ? eins(X.passt) : eins(X.blick[f.id])); Ton.spiel('hm'); sag(e.ok ? `<b>${R.BANDE[f.id].name}</b> fällt hier überhaupt nicht auf.` : `<b>${R.BANDE[f.id].name}</b> hält still.`); return warte(1500); }
    if (e.t === 'stockt') { bw(); sprich(p, eins(X.stockt)); return warte(1100); }
    if (e.t === 'enttarnt') { bw(); sprich(p, eins(X.enttarnt)); Ton.spiel('hm'); return warte(1000); }
    if (e.t === 'erwischt') { bw(); if (!el.blase.hidden) el.blase.hidden = true; Ton.spiel('trill'); Ton.spiel('alarm'); sprich(p, 'Halt!', 900); mal(); ruettel(); sag(`<b>${R.BANDE[f.id].name}</b> ist erwischt und muss in die Besenkammer.${e.weg ? ' Die Beute kommt zurück an ihren Platz.' : ''}`); return warte(1500); }
    if (e.t === 'schaum') { bw(); figur(i); Ton.spiel('schaum'); sprich(p, X.schaum); sag('<b>Löschi</b> sprüht, die Wache rutscht aus. Das klappt nur einmal.'); return warte(1500); }
    if (e.t === 'wach') { bw(); return; }
    if (e.t === 'bellt') { Ton.spiel('wuff'); sprich(p, X.wuff); sag(`Waldi hat <b>${R.BANDE[f.id].name}</b> gerochen. Jetzt kommen die Wachen.`); return warte(1200); }
    if (e.t === 'schiebt') { bw(); stelle('w' + k, p); stelle('m' + i, f.p, i); Ton.spiel('schieb'); sprich(p, X.piep, 1000); return warte(700); }
    if (e.t === 'kamera') { moebel(); lichtmal(); return warte(140); }
    if (e.t === 'gefilmt') { Ton.spiel('blitz'); Ton.spiel('alarm'); mal(); ruettel(); sprich(f.p, X.blitz); sag(`Die Kamera hat <b>${R.BANDE[f.id].name}</b> gefilmt. Eine Glocke läutet.`); return warte(1300); }
    if (e.t === 'kreischt') { Ton.spiel('kreisch'); sprich(f.p, eins(X.kreisch)); return warte(1200); }
  }
  function ruettel() { const b = el.brett; b.classList.remove('ruettel'); void b.offsetWidth; b.classList.add('ruettel'); }
  const spieler = () => (S.allein ? 1 : S.fig.length);
  function schluss() {
    merk('lauf', null); mal(); const e = S.ende, b = S.bank;
    if (e.sieg) { buch.beute += S.geholt.reduce((a, w) => a + R.BEUTE[w].wert, 0); if (b.serie) buch.serie[spieler()] = Math.max(buch.serie[spieler()] || 0, b.serie); else buch.sterne[b.id] = Math.max(buch.sterne[b.id] || 0, e.sterne); sichern(); S.fig.slice(0, spieler()).forEach((f) => Bande.win(f.id)); }
    Ton.spiel(e.sieg ? 'sieg' : 'aus'); const s = stand; if (e.sieg) { $('#auto').classList.add('faehrt'); S.fig.forEach((_, i) => { document.getElementById('m' + i).style.opacity = 0; }); }
    sag(e.sieg ? 'Und weg sind sie!' : e.grund === 'morgen' ? 'Es wird hell. Zu spät!' : 'Alle Glocken läuten. Aus und vorbei!'); warte(e.sieg ? 1300 : 1100).then(() => { if (s === stand) zeitung(); });
  }

  /* ---------- Tippen ---------- */
  const TUT = {
    heim: () => Bande.home(), ton: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); versteck(); }, ton2: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); menue(); },
    regeln, gelesen: () => { buch.gelesen = true; sichern(); if (vor && !S) briefing(vor.b, vor.farbe); else blatt.hidden = true; }, zu: () => { blatt.hidden = true; vor = null; },
    leute: (k) => { leute = buch.leute = k; sichern(); versteck(); },
    crew: (k) => { const n = figuren(), c = buch.crew; if (n > 5) return; const x = c.splice(k, 1, c[n])[0]; c.splice(n, 1); c.push(x); sichern(); versteck(); },
    bank: (k) => { vor = { b: R.BANKEN[k], farbe: k }; buch.gelesen ? briefing(R.BANKEN[k], k) : regeln(); }, serie: () => { vor = { b: R.serie(1), farbe: 0 }; buch.gelesen ? briefing(vor.b, 0) : regeln(); }, serienext: () => { const n = S.bank.serie + 1; los(R.serie(n), n); },
    stufe: (k) => { buch.stufe = k; sichern(); briefing(vor.b, vor.farbe); }, los: () => { const v = vor; vor = null; los(v.b, v.farbe); },
    weiter: () => { S = lies('lauf', null); if (!S) return versteck(); aufbau(); sag(anfang()); }, menue, neustart: () => los(S.bank.serie ? R.serie(1) : S.bank, S.farbe), versteck: () => { vor = null; versteck(); },
    naechste: () => { const i = R.BANKEN.findIndex((b) => b.id === S.bank.id) + 1; versteck(); briefing(R.BANKEN[i], i); },
    ort: async (k) => { halt(); const s = stand; await geh(k); if (s !== stand) return; mal(); if (S.ende) { schluss(); return; } if (el.V && el.V.seh.has(k) && R.gehtlos(S) && !S.fig[S.dran].tarn) sag('Hier wird es gleich hell. Tarnen oder weiterschleichen!'); else if (k !== S.N && !S.schritte) sag('Keine Schritte mehr.'); },
    tat: (k) => tat(T[k]), dreh, weg: () => { blatt.hidden = true; safe = null; mal(); },
    undo: () => { const z = zurueck.pop(); if (!z) return; S = JSON.parse(z); app.firstChild.classList.toggle('offen', S.schluessel); mal(); sag(anfang()); },
    tarn: () => { halt(); R.tarne(S); Ton.spiel('tarn'); mal(); const f = S.fig[S.dran]; sag(R.passt(S, f) ? `${gross(R.BANDE[f.id].der)} neben einem echten Exemplar: Das fällt nie auf!` : `Ab jetzt bist du ${R.BANDE[f.id].der}. Nicht bewegen!`); },
    pfeif: () => { zurueck = []; const n = R.pfeife(S), auto = S.fig[S.dran].p === S.N; Ton.spiel('pfiff'); mal(); sag(n ? `${auto ? 'Tuut!' : 'Pfiff!'} ${n === 1 ? 'Eine Wache kommt' : n + ' Wachen kommen'} nachschauen.` : 'Das hat niemand gehört.'); const x = S.wachen.find((w) => w.lauscht); if (x) sprich(x.p, eins(X.lauscht), 1000); },
    klammer: async () => { const s = stand, f = S.fig[S.dran]; laeuft = true; const ok = R.klammer(S); Ton.spiel('dreh'); await warte(350); if (s !== stand) return; Ton.spiel(ok ? 'offen' : 'falsch'); if (ok) { laeuft = false; mal(); sag(`Klick! <b>${R.BANDE[f.id].name}</b> ist frei. Los, weg hier!`); return; } sag('Verbogen. Beim nächsten Mal bleibt eine weniger zur Wahl.'); await warte(1000); if (s === stand) fertig(); },
    fertig: () => { fertig(); },
    info: (p) => {
      const c = S.feld[p], x = S.wachen.find((w) => w.p === p), f = S.fig[S.dran];
      sag(x ? (x.typ === 'H' ? 'Waldi riecht jeden, der neben ihm steht.' : x.typ === 'R' ? 'Der Saugroboter schiebt euch weg, sonst tut er nichts.' : x.starr ? 'Der Boden ist noch rutschig. Diese Wache liegt.' : x.schluessel || x.jause ? 'Schleich hinter die Wache, dann kannst du ihr etwas vom Gürtel ziehen.' : 'Bleib aus dem Licht dieser Wache.')
        : c === 'd' ? `Echte Deko. ${S.deko[p] === f.id ? 'Getarnt daneben fällst du nie auf!' : `Hier fällt nur ${R.BANDE[S.deko[p]].der} nicht auf.`}` : c === 'K' ? 'Die Besenkammer. Wer erwischt wird, landet hier.' : c === 'M' ? 'Die Kamera. Wer getarnt ist, den übersieht sie.' : 'SV'.includes(c) ? (S.orte.find((o) => o.p === p).codes.length ? 'Ein Tresor. Zum Knacken musst du daneben stehen.' : 'Schon offen. Zum Nehmen musst du daneben stehen und die Hände frei haben.') : c === 'B' ? 'Eine Vitrine, ganz ohne Schloss. Stell dich daneben.'
        : p === f.p ? `${R.BANDE[f.id].name}: ${R.BANDE[f.id].text}` : R.licht(S).has(p) ? 'Da leuchtet gerade jemand hin.' : R.wer(S, p) >= 0 ? `Da steht schon ${R.BANDE[S.fig[R.wer(S, p)].id].name}.` : f.haft ? 'Erst einmal raus aus der Besenkammer.' : S.schritte ? 'So weit kommst du in diesem Zug nicht.' : 'Keine Schritte mehr.');
    },
  };
  const IMMER = ['menue', 'zu', 'regeln', 'gelesen', 'heim', 'ton', 'ton2', 'neustart', 'versteck'];
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); const t = b.dataset.t; if (laeuft && !IMMER.includes(t)) return;
    if (b.tagName === 'BUTTON' && !['tarn', 'pfeif', 'dreh'].includes(t)) Ton.spiel('klick'); const k = b.dataset.k; TUT[t](k === undefined ? undefined : isNaN(k) ? k : +k);
  });
  Bande.onPause(() => {});
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, get T() { return T; }, get W() { return W; } };
  versteck();
})();
