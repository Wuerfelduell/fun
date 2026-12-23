/* Schieflage: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, X = window.Texte, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const warte = (ms) => new Promise((f) => setTimeout(f, ms * (window.TEMPO || 1))), eins = (a) => a[Math.floor(Math.random() * a.length)], gross = (s) => s[0].toUpperCase() + s.slice(1);
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('schieflage.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('schieflage.' + k) : localStorage.setItem('schieflage.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = lies('buch', { sterne: {}, rekord: {}, stufe: 'normal', leute: 2, crew: [0, 1, 2, 3, 4, 5], ton: true, gelesen: false });
  Ton.setze(buch.ton);
  const sichern = () => merk('buch', buch);
  let leute = Bande.players || buch.leute, S = null, T = [], zurueck = [], laeuft = false, stand = 0, el = {}, vor = null, wahl = null;
  /** Allein führt man zwei, sonst jeder eine Figur. */
  const figuren = () => Math.max(2, leute), crew = () => buch.crew.slice(0, figuren());
  const wer = (i) => R.CREW[S.fig[i].id], name = (i) => `<b>${wer(i).name}</b>`, tier = (i) => B.figur(wer(i).id, FARBE[i]);
  const SX = 40, SY = 24, KX = 58, KY = 26, zx = (x) => KX + x * SX, zy = (y) => KY + y * SY;

  /* ---------- Hafen: Crew und Fahrten ---------- */
  /** Der Grund einer Karte als Hintergrundbild. */
  function profil(K) {
    const b = K.boden.map((v, x) => `${x} ${v - 0.35}`), d = K.decke.map((v, x) => `${x} ${v - 0.4}`);
    return `<svg viewBox="0 -.6 ${K.L} 7.4" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7.500L${b.join('L')}V7.500Z" fill="#0a3049"/>${K.decke.some((v) => v) ? `<path d="M0-1L${d.join('L')}V-1Z" fill="${K.eis ? '#dff3ff' : '#0a3049'}" opacity="${K.eis ? 0.45 : 1}"/>` : ''}</svg>`;
  }
  const sternreihe = (n) => `<span class="sterne" role="img" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => B.zeichen('stern', k <= n ? 'class="an"' : '')).join('')}</span>`;
  const tonbild = () => `<svg viewBox="0 0 24 24" aria-hidden="true">${B.P('M3 9h4l6-5v16l-6-5H3z', 'currentColor')}${buch.ton ? B.L('M16 9q2 3 0 6M19 6q4 6 0 12', 'currentColor', 2.4) : B.L('M16 9l5 6M21 9l-5 6', 'currentColor', 2.4)}</svg>`;
  function hafen() {
    S = null; stand++; laeuft = false; blatt.hidden = true; const n = figuren(), offen = R.FAHRTEN.findIndex((f) => !buch.sterne[f.id]), bis = offen < 0 ? 99 : offen + 1, lauf = lies('lauf', null);
    app.innerHTML = `<div class="hafen"><header><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('pfeil')}</button><h1>Schieflage</h1><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${tonbild()}</button><button class="rund frage" data-t="regeln" aria-label="Regeln">?</button></header>
      <section class="mannschaft"><p>Das Ruder fehlt. Also lenkt ihr mit eurem Gewicht.</p>
      ${Bande.players ? '' : `<div class="wieviele" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}
      <div class="kojen n${n}">${crew().map((id, i) => { const c = R.CREW[id]; return `<button data-t="crew" data-k="${i}" style="--c:${FARBE[i]}" aria-label="${c.name}, ${c.art}, ${c.kurz}"><span class="bullauge">${B.allein(B.figur(c.id, FARBE[i]))}</span><b>${c.name}</b><small>${n < 3 ? c.text : c.kurz}</small></button>`; }).join('')}</div>
      <p class="tippen">${leute === 1 ? 'Allein führst du beide. ' : ''}${n < 6 ? 'Antippen wechselt das Tier.' : ''}</p></section>
      <section class="karten">${lauf ? `<button class="karte neu" data-t="weiter">${profil(lauf.K)}<span><b>Weiterfahren</b><small>${lauf.f.name}, ${lauf.allein ? 'allein' : ZU[lauf.fig.length]}</small></span></button>` : ''}
      ${R.FAHRTEN.map((f, i) => `<button class="karte ${i === offen && !lauf ? 'neu' : ''}" data-t="fahrt" data-k="${i}" ${i > bis ? 'disabled' : ''}>${profil(R.karte(f))}<span><b>${f.name}</b><small>${i > bis ? 'Erst die Fahrten davor schaffen.' : f.text}</small></span>${buch.sterne[f.id] ? sternreihe(buch.sterne[f.id]) : ''}</button>`).join('')}
      <button class="karte" data-t="grosse">${profil(R.karte(R.etappe(5, 77)))}<span><b>Große Fahrt</b><small>Etappe um Etappe, dazwischen in die Werft. Rekord ${ZU[leute]}: ${buch.rekord[leute] || 0}</small></span></button></section></div>`;
  }

  /* ---------- Blätter ---------- */
  function zeig(html) { blatt.innerHTML = `<div>${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  const punkt = (z, t) => `<div class="punkt">${z}<span>${t}</span></div>`, ding = (w, d = { dy: 1 }) => `<svg viewBox="-20 -20 40 40" aria-hidden="true">${B.DING[w](d)}</svg>`;
  const NEU = {
    qualle: () => punkt(ding('qualle'), '<b>Quallen</b> kribbeln. Wer danach dran ist, hat einen Handgriff weniger.'),
    mine: () => punkt(ding('mine'), '<b>Minen</b> reißen zwei Löcher. Vom Bug aus schießt ihr sie mit Gurken weg, wenn sie auf eurer Höhe liegen.') + punkt(ding('fass'), '<b>Fässer</b> bringen eine Gurke und eine Pressluft.'),
    klavier: () => punkt(B.allein(B.klavier(), '-22 -36 44 40'), '<b>Das Klavier</b> wiegt so viel wie zwei. Wird es richtig steil, rollt es los. Schieben geht auch.'),
    tang: () => punkt(ding('tang'), '<b>Tang</b> wickelt sich um die Schraube. Dann steht das Boot, bis ihn jemand in der Maschine abschneidet.'),
    eis: () => punkt(`<svg viewBox="0 0 40 40" aria-hidden="true">${B.P('M0 0H40V18L30 13 22 24 12 14 0 20Z', '#dff3ff')}</svg>`, '<b>Eis</b> liegt auf dem Wasser. Es gibt keine frische Luft von oben, und anstoßen tut weh.'),
    wal: () => punkt(`<svg viewBox="-24 -20 48 40" aria-hidden="true">${B.DING.wal()}</svg>`, '<b>Wale</b> schwimmen in jedem Zug eine Reihe weiter. Der Pfeil zeigt, wohin.'),
    strom: () => punkt(ding('strom'), '<b>Strudel</b> tragen euch noch eine Reihe weiter, in Richtung der Pfeile.'),
    tief: () => punkt(B.zeichen('riss'), '<b>Tiefsee:</b> In den zwei untersten Reihen knackt in jedem Zug eine Wand.'),
  };
  function briefing(f) {
    vor = f; const p = f.dinge.perle, n = figuren();
    zeig(`<div class="oben">${profil(R.karte(f))}<h2>${f.name}</h2><p>${f.text}</p></div><div class="innen"><div class="punkte">${NEU[f.neu] ? NEU[f.neu]() : ''}
      ${punkt(B.zeichen('stern', 'style="color:#e39a00"'), `Sterne gibt es fürs Ankommen, für alle ${p} Perlen und für höchstens zwei Wasser an Bord.`)}</div>
      <div><p class="titelchen">Wie rau ist die See?</p><div class="stufen">${Object.entries(R.STUFEN).map(([id, s]) => `<button data-t="stufe" data-k="${id}" aria-pressed="${id === buch.stufe}">${s.name}</button>`).join('')}</div><small>${R.STUFEN[buch.stufe].text}</small></div>
      <div class="knoepfe"><button class="gross" data-t="los">Leinen los</button><button class="gross leise" data-t="zu">Zurück</button></div></div>`);
  }
  function regeln() {
    zeig(`<div class="oben flach"><h2>So geht’s</h2></div><div class="innen"><div class="punkte">
      ${punkt(`<svg viewBox="-22 -22 44 44" aria-hidden="true"><g transform="rotate(24)">${B.boot()}</g></svg>`, '<b>Gelenkt wird mit Gewicht.</b> Stehen mehr vorn, sinkt das Boot. Stehen mehr hinten, steigt es.')}
      ${punkt(B.zeichen('hand', `style="color:${FARBE[0]}"`), '<b>Reihum</b> hat jeder drei Handgriffe. Einen Raum weiterlaufen kostet einen, jede Arbeit auch.')}
      ${punkt(`<svg viewBox="-20 -20 40 40" aria-hidden="true">${B.L('M-18-8Q0-8 12 6', '#1a86a3', 3, 'stroke-dasharray="1 6"')}${B.K(12, 7, 7, '#0000', 'stroke="#1a86a3" stroke-width="3"')}</svg>`, '<b>Danach fährt das Boot</b> eine Spalte weiter. Der Ring auf der Karte zeigt, wo ihr landet. Ist er rot, kracht es.')}
      ${punkt(B.zeichen('tropfen'), '<b>Aus jedem Loch</b> kommt in jedem Zug ein Wasser. Es läuft bergab und zieht das Boot noch schiefer. Schöpfen geht überall, die Pumpe im Heck schafft gleich drei.')}
      ${punkt(`<svg viewBox="-10 -40 40 46" aria-hidden="true">${B.riss(2)}</svg>`, '<b>Risse</b> werden zu Löchern, wenn ihre Zahl abgelaufen ist. Steht dann jemand im Raum, hält die Wand.')}
      ${punkt(B.zeichen('luft'), '<b>Verloren</b> ist es, wenn das Boot voll Wasser ist oder die Luft ausgeht. Auftauchen bringt frische Luft.')}</div>
      <button class="gross" data-t="gelesen">Alles klar</button></div>`);
  }
  const menue = () => zeig(`<div class="oben">${profil(S.K)}<h2>Pause</h2><p>${S.f.name}</p></div><div class="innen"><div class="knoepfe"><button class="gross" data-t="zu">Weiter</button><button class="gross leise" data-t="regeln">Regeln</button><button class="gross leise" data-t="ton2">Ton ist ${buch.ton ? 'an' : 'aus'}</button><button class="gross leise" data-t="neustart">Noch einmal von vorn</button><button class="gross leise" data-t="hafen">In den Hafen</button><button class="gross leise" data-t="heim">Zur Spielauswahl</button></div></div>`);

  /** Orden: jeder bekommt den Titel, bei dem er am weitesten vor den anderen liegt. */
  function orden() {
    const frei = X.orden.slice(), aus = Array(S.fig.length).fill(null), voll = [];
    for (const o of frei) S.log.forEach((l, i) => { const n = l[o[0]] || 0, rest = Math.max(0, ...S.log.filter((_, k) => k !== i).map((q) => q[o[0]] || 0)); if (n) voll.push({ i, o, n, w: (n - rest) * (o[0] === 'geh' ? 0.3 : 1) + (n === Math.max(n, rest) ? 0.5 : -9) }); });
    voll.sort((a, b) => b.w - a.w); const weg = new Set(); for (const v of voll) if (!aus[v.i] && !weg.has(v.o)) { aus[v.i] = v; weg.add(v.o); }
    return `<div class="orden">${S.fig.map((f, i) => { const v = aus[i]; return `<div style="--c:${FARBE[i]}">${B.allein(tier(i), '-27 -52 54 60')}<span><b>${wer(i).name}: ${v ? v.o[1] : X.nichts[0]}</b><small>${v ? gross(v.o[2](v.n)) : gross(X.nichts[1])}</small></span></div>`; }).join('')}</div>`;
  }
  function logbuch() {
    const e = S.ende, f = S.f, i = R.FAHRTEN.findIndex((q) => q.id === f.id), naechste = i >= 0 ? R.FAHRTEN[i + 1] : null, g = f.etappe;
    const krit = e.sieg && !g ? `<ul class="krit"><li class="an">${B.zeichen('stern')}Angekommen</li><li class="${e.alle ? 'an' : ''}">${B.zeichen('stern')}${S.perlen} von ${f.dinge.perle} Perlen</li><li class="${e.trocken ? 'an' : ''}">${B.zeichen('stern')}${R.nass(S)} Wasser an Bord</li></ul>` : '';
    let knopf; if (g && e.sieg) { const w = Object.keys(R.UMBAUTEN).sort(() => Math.random() - 0.5).slice(0, 3); knopf = `<p class="titelchen">Die Werft baut etwas ein. Was darf es sein?</p>${w.map((k) => `<button class="umbau" data-t="umbau" data-k="${k}"><b>${R.UMBAUTEN[k].name}</b><small>${R.UMBAUTEN[k].text}</small></button>`).join('')}`; }
    else knopf = `${e.sieg && naechste ? '<button class="gross" data-t="naechste">Nächste Fahrt</button>' : ''}<button class="gross ${e.sieg && naechste ? 'leise' : ''}" data-t="neustart">${g ? 'Neue große Fahrt' : 'Noch einmal'}</button>`;
    zeig(`<div class="oben">${profil(S.K)}<h2>${e.sieg ? (g ? `Etappe ${g} geschafft` : 'Angekommen!') : e.grund === 'luft' ? 'Luft aus' : 'Gesunken'}</h2><p>${eins(X.ende[e.sieg ? 'sieg' : e.grund])}</p></div><div class="innen">
      ${krit}${g && !e.sieg ? `<p><b>${g - 1} ${g === 2 ? 'Etappe' : 'Etappen'} geschafft.</b> Rekord ${ZU[spieler()]}: ${buch.rekord[spieler()] || 0}</p>` : ''}${g && e.sieg ? '' : orden()}<div class="knoepfe">${knopf}<button class="gross leise" data-t="hafen">In den Hafen</button></div></div>`);
  }

  /* ---------- Aufbau ---------- */
  function los(f, umbau) { S = R.neu(f, crew(), { stufe: buch.stufe, umbau }); S.allein = leute === 1; S.log = S.fig.map(() => ({})); S.heil = [0, 0, 0, 0, 0]; aufbau(); sag(anfang()); merk('lauf', S); sichern(); }
  /** Weiche Linie durch die Kanten der Zellen, damit Felsen nicht wie Treppen aussehen. */
  function kante(werte, v) { let d = `M${zx(-4)} ${v}V${zy(werte[0]) - 11}`; werte.forEach((w, x) => { const y = zy(w) - 11; d += `L${zx(x) - 15} ${y + (x * 7 % 3)}Q${zx(x)} ${y - (v < 0 ? -2 : 2)} ${zx(x) + 15} ${y + (x * 5 % 3)}`; }); return d + `L${zx(werte.length + 9)} ${zy(werte[werte.length - 1]) - 11}V${v}Z`; }
  function aufbau() {
    stand++; zurueck = []; laeuft = false; wahl = null; blatt.hidden = true; const K = S.K, n = K.L, H = 7 * SY + 14; let punkte = '';
    for (let x = 0; x <= n; x++) for (let y = K.decke[x]; y < K.boden[x]; y++) punkte += B.K(zx(x), zy(y), 1.3, '#fff', 'opacity=".28"');
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="menue" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div id="lage"></div>
      <div id="see" class="sofort"><svg viewBox="0 0 360 ${H}" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><defs><linearGradient id="tief" x2="0" y2="1"><stop offset="0" stop-color="#48c4d8"/><stop offset=".6" stop-color="#1579a0"/><stop offset="1" stop-color="#0a3a5e"/></linearGradient></defs>
        <rect y="-60" width="2000" height="90" fill="#ffd9a0"/><rect y="${KY - 1}" width="2000" height="400" fill="url(#tief)"/>
        <g id="welt"><path d="M${zx(-4)} ${KY - 1}${'q5-4 10 0t10 0'.repeat(n * 2 + 26)}V${KY + 5}H${zx(-4)}Z" fill="#48c4d8"/>${B.B(zx(-4), zy(5) - 12, (n + 14) * SX, 70, '#04203c', 0, 'opacity=".35"')}<path d="${kante(K.boden, 260)}" fill="#16324a"/><path d="${kante(K.boden.map((v) => v + 0.35), 260)}" fill="#0f2438"/>${K.decke.some((v) => v) ? `<path d="${kante(K.decke, -40)}" fill="${K.eis ? '#e6f6ff' : '#16324a'}"/>` : ''}${punkte}
        <g transform="translate(${zx(n)} ${zy(Math.max(...[...Array(K.boden[n]).keys()])) + 13})">${B.B(-SX / 2, -((K.boden[n] - K.decke[n]) * SY), SX, (K.boden[n] - K.decke[n]) * SY, '#ffe14d', 0, 'opacity=".22"')}${B.hafen()}</g><g id="dinge"></g><g id="kurs"></g><g id="sub"><g id="subdreh"><g class="wippt">${B.boot()}</g></g></g></g></svg></div>
      <div id="stelle" class="sofort"><svg viewBox="-190 -100 380 172" role="group" aria-label="Das Boot von der Seite">${[[-150, 0], [-60, 1.7], [40, 3.1], [120, 0.9], [170, 2.4]].map(([x, t]) => `<g transform="translate(${x} 60)"><g class="blubb" style="animation-delay:-${t}s">${B.K(0, 0, 4, '#fff')}${B.K(7, 9, 2.5, '#fff')}</g></g>`).join('')}
        <g id="rumpf">${B.rumpf()}${[0, 1, 2, 3, 4].map(B.raum).join('')}<g id="schaden"></g><g id="kisten"></g><g id="crew"></g><defs>${[0, 1, 2, 3, 4].map((p) => `<clipPath id="cr${p}"><rect x="${B.raumX(p) - B.RB / 2}" y="${B.OBEN}" width="${B.RB}" height="${B.RH}"/></clipPath>`).join('')}</defs>${[0, 1, 2, 3, 4].map((p) => `<g clip-path="url(#cr${p})"><g transform="translate(${B.raumX(p)} ${B.BODEN})"><g class="wasser" id="w${p}"><rect x="-70" y="2" width="140" height="90" fill="#2fb2e4" opacity=".72"/></g></g></g>`).join('')}${B.schotten()}<g id="vorn"></g><g id="tipps"></g></g></svg><div id="ruf" hidden></div></div>
      <div id="tafel"><svg id="waage" viewBox="0 0 340 30" preserveAspectRatio="xMidYMid meet" role="img"></svg><div id="ansage" aria-live="polite"></div><div id="taten"></div><div id="knopf"></div></div></div>`;
    el = Object.fromEntries(['leute', 'lage', 'see', 'welt', 'dinge', 'kurs', 'sub', 'subdreh', 'stelle', 'rumpf', 'schaden', 'kisten', 'crew', 'vorn', 'tipps', 'ruf', 'tafel', 'waage', 'ansage', 'taten', 'knopf'].map((k) => [k, document.getElementById(k)]));
    el.crew.innerHTML = S.fig.map((_, i) => `<g class="wesen" id="f${i}"><g class="tier">${tier(i)}</g></g>`).join(''); el.kisten.innerHTML = S.kisten.map((_, i) => `<g class="kiste" id="k${i}">${B.klavier()}</g>`).join('');
    el.dinge.innerHTML = S.K.dinge.map((d) => `<g class="ding" id="d${d.nr}"></g>`).join(''); waagebau(); mal(); void el.see.offsetWidth; el.see.classList.remove('sofort'); el.stelle.classList.remove('sofort');
  }
  /** Die Waage: ein Strich ist eine Figur, die einen Raum weitergeht. */
  function waagebau() {
    const x = (m) => 170 + m * 23, feld = (a, b, c) => B.B(x(a - 0.5), 13, (b - a + 1) * 23, 11, c), o = '#ffffff';
    el.waage.innerHTML = `<rect x="6" y="11" width="328" height="15" rx="7.500" fill="${B.T}"/>${feld(-1, 1, '#8fe3a8')}${feld(2, 3, '#ffe08a')}${feld(-3, -2, '#ffe08a')}${feld(4, 5, '#ff9f5a')}${feld(-5, -4, '#ff9f5a')}${feld(6, 6, '#f23d3d')}${feld(-6, -6, '#f23d3d')}${[-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((m) => B.K(x(m), 18.500, 1.500, B.T)).join('')}<text x="12" y="8" fill="currentColor">steigt</text><text x="170" y="8" fill="currentColor" text-anchor="middle">gerade</text><text x="328" y="8" fill="currentColor" text-anchor="end">sinkt</text><g class="zeiger">${B.K(170, 18.500, 9, o, `stroke="${B.T}" stroke-width="3"`)}<text x="170" y="22.300" text-anchor="middle" fill="${B.T}" id="wz"></text></g>`;
  }

  /* ---------- Zeichnen ---------- */
  const winkel = () => { const m = R.moment(S); return Math.abs(m) >= 6 ? Math.sign(m) * 17 : R.neigung(S) * 6.5 + m * 0.35; };
  /** Wo Figur i in ihrem Raum steht. */
  function platz(i) { const p = S.fig[i].p, da = S.fig.map((f, k) => k).filter((k) => S.fig[k].p === p), n = da.length, eng = S.kisten.includes(p) ? 1 : 0; return [B.raumX(p) + (n > 1 ? (da.indexOf(i) - (n - 1) / 2) * Math.min(24, 42 / (n - 1)) : eng ? 12 : 0), B.BODEN - 5 + (n > 3 ? (da.indexOf(i) % 2) * 3 : 0)]; }
  const stelleFigur = (i) => { const [x, y] = platz(i); document.getElementById('f' + i).setAttribute('style', `transform:translate(${x.toFixed(1)}px,${y}px)`); };
  function malBoot() {
    const a = winkel(); el.rumpf.style.transform = `rotate(${a.toFixed(1)}deg)`; S.fig.forEach((_, i) => { stelleFigur(i); document.getElementById('f' + i).classList.toggle('dran', i === S.dran && !laeuft && !S.ende); });
    S.kisten.forEach((p, i) => { document.getElementById('k' + i).style.transform = `translate(${B.raumX(p) - (S.fig.some((f) => f.p === p) ? 7 : 0)}px,${B.BODEN - 6}px)`; });
    S.wasser.forEach((w, p) => { const g = document.getElementById('w' + p); g.style.transform = `rotate(${(-a).toFixed(1)}deg)`; const r = g.firstChild; r.style.y = (w ? -5 - w * 8 : 12) + 'px'; });
    let s = '', v = ''; for (let p = 0; p < 5; p++) { const x = B.raumX(p); for (let i = 0; i < S.heil[p]; i++) s += `<g transform="translate(${x} 0)">${B.flicken(i)}</g>`; for (let i = 0; i < S.lecks[p]; i++) v += `<g transform="translate(${x} 0)">${B.leck(i)}</g>`; if (S.risse[p]) v += `<g transform="translate(${x} 0)">${B.riss(S.risse[p])}</g>`; }
    el.schaden.innerHTML = s; el.vorn.innerHTML = v;
    /* Vorräte an den Geräten */
    const vorrat = (p, y, n) => `<g transform="translate(${B.raumX(p) + 22} ${y})">${B.B(-8, -8, 16, 16, B.T, 5)}<text y="4.300" class="zahl" fill="#fff" style="font-size:11.500px">${n}</text></g>`; el.vorn.insertAdjacentHTML('beforeend', vorrat(2, 18, S.tank) + vorrat(4, 33, S.gurken));
    el.stelle.classList.toggle('steht', S.stopp || S.tang); el.stelle.style.setProperty('--tiefe', ['#1c86a0', '#157590', '#10647f', '#0c546f', '#09455f', '#07364e', '#05283e'][S.y]);
    const m = R.moment(S); el.waage.querySelector('.zeiger').style.transform = `translateX(${Math.max(-6, Math.min(6, m)) * 23}px)`; $('#wz').textContent = Math.abs(m); el.waage.setAttribute('aria-label', m ? `${Math.abs(m)} zu schwer ${m > 0 ? 'vorn' : 'hinten'}` : 'Im Gleichgewicht');
  }
  function malSee() {
    el.welt.style.transform = `translateX(${-Math.max(0, S.x - 0) * SX}px)`; el.sub.style.transform = `translate(${zx(S.x)}px,${zy(S.y)}px)`; el.subdreh.setAttribute('transform', `rotate(${(winkel() * 1.4).toFixed(1)})`);
    const da = new Set(S.K.dinge.map((d) => d.nr)); el.dinge.querySelectorAll('.ding').forEach((g) => { g.style.display = da.has(+g.id.slice(1)) ? '' : 'none'; });
    for (const d of S.K.dinge) { const g = document.getElementById('d' + d.nr); g.style.transform = `translate(${zx(d.x)}px,${zy(d.y)}px)`; if (!g.innerHTML || d.w === 'wal') { const dy = d.w === 'wal' ? (d.y + d.dy > d.b || d.y + d.dy < d.a ? -d.dy : d.dy) : 0; g.innerHTML = B.DING[d.w](d) + (dy ? `<g transform="translate(-15 ${dy * 9}) scale(1 ${dy})">${B.L('M-4-2l4 5 4-5', '#ffe14d', 3)}</g>` : ''); } }
  }
  function malKurs() {
    if (laeuft || S.ende) { el.kurs.innerHTML = ''; return null; }
    const V = R.vorschau(S), c = V.schlecht ? '#ff5a4a' : '#fff', x = zx(S.x), y = zy(S.y), a = zx(V.x), b = zy(V.y); let s = '';
    if (V.x !== S.x) s = B.L(`M${x + 16} ${y}C${x + 26} ${y} ${a - 26} ${b} ${a - 14} ${b}`, c, 3, 'stroke-dasharray="0.1 6"'); else s = `<g transform="translate(${x} ${y - 21})">${B.B(-23, -8, 46, 15, B.T, 7)}<text y="3.500" text-anchor="middle" fill="#fff" style="font:700 10.500px Rubik">bleibt</text></g>`;
    if (V.x !== S.x) s += `<g transform="translate(${a} ${b})"><g class="puls">${B.K(0, 0, 13, V.schlecht ? '#ff5a4a55' : '#ffffff22', `stroke="${c}" stroke-width="3"`)}</g>${V.schlecht ? `<g transform="translate(13 -12)">${B.K(0, 0, 7, '#ff5a4a')}<text y="4" class="zahl" fill="#fff" style="font-size:11px">!</text></g>` : ''}</g>`;
    el.kurs.innerHTML = s; return V;
  }
  const NAME = { flick: 'Flicken', riss: 'Kleben', pump: 'Pumpen', trink: 'Trinken', eimer: 'Schöpfen', brems: 'Bremsen', hoch: 'Rauf', tief: 'Runter', suppe: 'Suppe', schuss: 'Gurke!', schneid: 'Tang ab', scheuch: 'Scheuch' };
  function mal() {
    const n = S.fig.length, i = S.dran, f = S.fig[i]; T = laeuft ? [] : R.taten(S); app.style.setProperty('--c', FARBE[i]); app.style.setProperty('--auf', AUF[i]);
    el.leute.innerHTML = S.fig.map((_, k) => `<div class="wer ${k === i ? 'dran' : ''}" style="--c:${FARBE[k]}" aria-label="${wer(k).name}${k === i ? ', ist dran' : ''}">${B.allein(tier(k), '-20 -50 40 46')}</div>`).join('');
    const w = R.nass(S), rest = S.K.L - S.x; el.lage.innerHTML = `<span class="${S.luft <= rest + 1 ? 'eng' : ''}" aria-label="Luft für ${S.luft} Züge, noch ${rest} bis zum Ziel">${B.zeichen('luft')}${S.luft}</span><span aria-label="Noch ${rest} bis zum Ziel">${B.zeichen('flagge')}${rest}</span><span class="pegel ${w > S.voll - 4 ? 'eng' : ''}" role="img" aria-label="${w} von ${S.voll} Wasser an Bord">${B.zeichen('tropfen')}${[...Array(S.voll)].map((_, k) => `<i class="${k < w ? 'voll' : ''}"></i>`).join('')}</span><span class="perlen" role="img" aria-label="${S.perlen} von ${S.f.dinge.perle} Perlen">${[...Array(S.f.dinge.perle)].map((_, k) => B.zeichen('perle', k < S.perlen ? '' : 'class="weg"')).join('')}</span>`;
    malBoot(); malSee(); const V = malKurs();
    const wege = T.filter((a) => a.t === 'geh'); el.tipps.innerHTML = [0, 1, 2, 3, 4].map((p) => { const a = wege.find((q) => q.p === p); return (a ? `<g class="preis" transform="translate(${B.raumX(p)} 50)">${B.K(0, 0, 9.500, '#fff')}<text y="4.200" fill="${B.T}">${a.kosten}</text></g>` : '') + `<rect class="tipp" data-t="raum" data-k="${p}" role="button" aria-label="${R.RAEUME[p].name}${a ? `, kostet ${a.kosten}` : ''}" x="${B.raumX(p) - 31}" y="-46" width="62" height="118"/>`; }).join('');
    /* Knöpfe */
    const tun = T.map((a, k) => ({ ...a, k })).filter((a) => a.t !== 'geh'), ruf = tun.filter((a) => a.t === 'scheuch'), da = tun.filter((a) => a.t !== 'scheuch'); let s;
    const knopf = (k, z, t, art = '', x = '') => `<button class="tat ${art}" data-t="${x || 'tat'}" data-k="${k}">${z}${t}</button>`;
    if (wahl !== null && ruf.length) s = wahl === -1 ? knopf(-2, B.zeichen('zurueck'), 'Zurück', '', 'wahl') + [...new Set(ruf.map((a) => a.i))].map((q) => knopf(q, B.allein(tier(q)), '', 'tier', 'wahl')).join('') : knopf(-1, B.zeichen('zurueck'), 'Zurück', '', 'wahl') + ruf.filter((a) => a.i === wahl).map((a) => knopf(a.k, B.zeichen(a.z < a.p ? 'links' : 'rechts'), R.RAEUME[a.z].name)).join('');
    else { wahl = null; s = da.map((a) => a.t === 'schieb' ? knopf(a.k, B.zeichen(a.z < a.p ? 'links' : 'rechts'), 'Klavier') : knopf(a.k, B.zeichen(a.t), a.p !== f.p && (a.t === 'flick' || a.t === 'riss') ? (a.p < f.p ? 'links' : 'rechts') : NAME[a.t])).join('') + (ruf.length ? knopf(-1, B.zeichen('scheuch'), NAME.scheuch, '', 'wahl') : ''); }
    el.taten.innerHTML = s || `<span class="leer">${S.hand ? 'Hier ist gerade nichts zu tun. Tippt einen Raum an.' : 'Keine Handgriffe mehr.'}</span>`;
    const voll = Math.max(S.hand, R.HAND), kracht = V && (V.schlecht || V.kopf); el.knopf.innerHTML = `<button class="klein" data-t="undo" aria-label="Rückgängig" ${zurueck.length ? '' : 'disabled'}>${B.zeichen('zurueck')}</button><div class="haende" role="img" aria-label="${S.hand} Handgriffe übrig"><span>${[...Array(Math.min(5, voll))].map((_, k) => B.zeichen('hand', k < S.hand ? '' : 'class="weg"')).join('')}</span>${S.hand === 1 ? 'Handgriff' : 'Handgriffe'}</div><button class="gross ${kracht ? 'warn' : ''}" data-t="fahr">${kracht ? 'Trotzdem los' : 'Volle Fahrt'}</button>`;
    for (const k of ['taten', 'knopf']) el[k].classList.toggle('ruht', laeuft || !!S.ende);
  }
  const sag = (t) => { el.ansage.innerHTML = t; };
  function ruf(t) { el.ruf.textContent = t; el.ruf.hidden = false; el.ruf.classList.remove('auf'); void el.ruf.offsetWidth; el.ruf.classList.add('auf'); }
  function ruettel() { el.stelle.classList.remove('ruettel'); void el.stelle.offsetWidth; el.stelle.classList.add('ruettel'); }

  /** Was am Zuganfang wichtig ist, das Dringendste zuerst. */
  function anfang() {
    const V = R.vorschau(S), i = S.dran, wen = name(i), r = V.E.find((e) => e.t === 'rumms'), d = V.E.find((e) => e.t === 'ding' && ['mine', 'wal', 'qualle', 'tang'].includes(e.w)), p = S.risse.findIndex((n, q) => n === 1 && !S.fig.some((f) => f.p === q)), l = S.lecks.findIndex((n) => n > 0), rest = S.K.L - S.x;
    if (!S.hand && (V.schlecht || V.kopf)) return 'Festhalten, gleich rumpelt es! Oder macht etwas rückgängig.';
    if (S.tang) return `${wen}: Tang in der Schraube! Er muss in der Maschine ab, sonst steht das Boot.`;
    if (r) return `${wen}: So kracht ihr an ${r.oben ? 'die Decke. Mehr Gewicht nach vorn, dann sinkt der Bug.' : 'den Grund. Mehr Gewicht nach hinten, dann steigt der Bug.'}`;
    if (d) return `${wen}: Da vorn ist ${{ mine: 'eine Mine', wal: 'ein Wal', qualle: 'eine Qualle', tang: 'Tang' }[d.w]}. Weicht aus${S.gurken && d.w !== 'tang' ? ' oder holt die Gurkenkanone' : ''}!`;
    if (V.kopf) return `${wen}: Das Boot kippt gleich ganz um! Schnell Gewicht nach ${V.n > 0 ? 'hinten' : 'vorn'}.`;
    if (p >= 0) return `${wen}: Der Riss ${R.RAEUME[p].im} geht gleich auf. Kleben oder dagegenlehnen!`;
    if (l >= 0) return `${wen}: ${gross(R.RAEUME[l].im)} kommt Wasser herein. Flicken!`;
    if (S.luft <= rest + 1) return `${wen}: Die Luft wird knapp. Nicht mehr bremsen${S.K.eis ? '' : ', oder auftauchen'}.`;
    if (R.nass(S) > 3) return `${wen}: Viel Wasser an Bord. Bug hoch, dann läuft es ins Heck zur Pumpe.`;
    if (S.hand > R.HAND) return `${wen} hatte Suppe und schafft ${S.hand} Handgriffe.`; if (S.hand < R.HAND) return `${wen} ist noch wackelig und schafft nur ${S.hand} ${S.hand === 1 ? 'Handgriff' : 'Handgriffe'}.`;
    if (!S.zug) return `${wen} fängt an. Tippt einen Raum an und schaut, wohin der Ring auf der Karte wandert.`;
    return `${wen} ist dran. ${S.K.dinge.some((q) => q.w === 'perle' && q.x > S.x && q.x < S.x + 4) ? 'Da vorn liegt eine Perle!' : 'Gerade ist alles ruhig. Schaut voraus.'}`;
  }

  /* ---------- Zug ---------- */
  const zaehl = (i, k, n = 1) => { S.log[i][k] = (S.log[i][k] || 0) + n; };
  function tat(a) {
    zurueck.push(JSON.stringify(S)); wahl = null; el.ruf.hidden = true; const i = S.dran, E = R.tu(S, a), wen = name(i); let t = '';
    if (a.t === 'geh') { zaehl(i, 'geh', Math.abs(a.p - E.von)); Ton.spiel(a.kosten ? 'lauf' : 'rutsch', Math.abs(a.p - E.von)); t = E.zu ? `${wen} hat im Vorbeigehen einen Riss zugezwickt.` : ''; }
    else if (a.t === 'flick' || a.t === 'riss') { zaehl(i, 'flick'); S.heil[a.p]++; Ton.spiel('flick'); t = a.t === 'flick' ? 'Ein Pflaster drauf, das hält. Ganz bestimmt.' : 'Zugeklebt, bevor es richtig losgeht.'; }
    else if (a.t === 'pump' || a.t === 'trink' || a.t === 'eimer') { zaehl(i, 'wasser', E.n); Ton.spiel(a.t === 'eimer' ? 'schwapp' : a.t); t = a.t === 'eimer' ? 'Ein Eimer weniger. Mit der Pumpe im Heck geht es schneller.' : a.t === 'pump' ? `${E.n} Wasser hinausgepumpt.` : `${wen} schlürft ${E.n} Wasser weg. Schmeckt salzig.`; }
    else if (a.t === 'brems') { zaehl(i, 'brems'); Ton.spiel('brems'); t = 'Bremse gezogen: Das Boot bleibt diesen Zug stehen, verbraucht aber Luft.'; }
    else if (a.t === 'hoch' || a.t === 'tief') { zaehl(i, 'tank'); Ton.spiel('zisch'); t = S.schub ? `Pfffft! Das Boot fährt diesmal eine Reihe ${S.schub < 0 ? 'höher' : 'tiefer'}.` : 'Pressluft wieder zurückgenommen.'; }
    else if (a.t === 'suppe') { zaehl(i, 'suppe'); Ton.spiel('suppe'); t = `Heiße Suppe für ${name((i + 1) % S.fig.length)}: ${S.wuerze > 1 ? 'zwei Handgriffe' : 'einen Handgriff'} mehr.`; }
    else if (a.t === 'schuss') { zaehl(i, 'schuss'); Ton.spiel('schuss'); t = X.schuss[E.ding.w]; ruettel(); }
    else if (a.t === 'schneid') { zaehl(i, 'flick'); Ton.spiel('schneid'); t = 'Schraube frei! Der Tang riecht nach Salat.'; }
    else if (a.t === 'schieb') { zaehl(i, 'schieb'); Ton.spiel('schieb'); t = 'Das Klavier steht woanders. Verstimmt ist es sowieso.'; }
    else if (a.t === 'scheuch') { zaehl(i, 'scheuch'); Ton.spiel('kreisch'); t = `Kraah! ${name(a.i)} flüchtet ${['ins Heck', 'in die Maschine', 'in die Zentrale', 'in die Kombüse', 'in den Bug'][a.z]}.`; }
    mal(); const V = R.vorschau(S); sag(t || (V.schlecht || V.kopf ? anfang() : `So ${S.stopp ? 'bleibt ihr stehen' : { '-2': 'steigt ihr zwei Reihen', '-1': 'steigt ihr eine Reihe', 0: 'fahrt ihr geradeaus', 1: 'sinkt ihr eine Reihe', 2: 'sinkt ihr zwei Reihen' }[V.n]}.${V.E.some((e) => e.w === 'perle') ? ' Und holt eine Perle!' : ''}`));
  }
  async function fahr() {
    const s = stand; laeuft = true; zurueck = []; wahl = null; el.ruf.hidden = true; mal();
    const E = R.fahre(S); /* Der neue Stand gilt schon, gezeigt wird er nach und nach */
    el.crew.querySelectorAll('.dran').forEach((g) => g.classList.remove('dran'));
    for (const e of E) { await spiele(e); if (s !== stand) return; }
    el.ruf.hidden = true; laeuft = false; if (S.ende) { schluss(); return; } mal(); sag(anfang()); merk('lauf', S);
  }
  const purzel = () => S.fig.forEach((_, i) => { const g = document.getElementById('f' + i); g.classList.remove('purzelt'); void g.getBoundingClientRect(); g.classList.add('purzelt'); setTimeout(() => g.classList.remove('purzelt'), 900); });
  async function spiele(e) {
    const p = e.p, im = p >= 0 && R.RAEUME[p] ? R.RAEUME[p].im : '';
    switch (e.t) {
      case 'steht': sag(e.tang ? 'Die Schraube steckt im Tang. Das Boot steht.' : 'Das Boot wartet.'); return warte(700);
      case 'fahrt': Ton.spiel('fahrt'); el.welt.style.transform = `translateX(${-S.x * SX}px)`; el.sub.style.transform = `translate(${zx(S.x)}px,${zy(e.y)}px)`; el.subdreh.setAttribute('transform', `rotate(${e.n * 14})`); for (const d of S.K.dinge) if (d.w === 'wal') document.getElementById('d' + d.nr).style.transform = `translate(${zx(d.x)}px,${zy(d.y)}px)`; sag({ '-2': 'Steil nach oben!', '-1': 'Bug hoch, es geht hinauf.', 0: 'Geradeaus.', 1: 'Bug runter, es geht hinab.', 2: 'Steil nach unten!' }[e.n]); return warte(950);
      case 'rumms': Ton.spiel('rumms'); ruf(eins(X.rumms)); ruettel(); purzel(); sag(`Angestoßen! ${gross(im)} ist jetzt ein Loch.`); return warte(1000);
      case 'ding': { const g = document.getElementById('d' + e.ding.nr); if (e.w !== 'strom' && g) g.style.display = 'none';
        if (e.w === 'perle') { Ton.spiel('perle'); ruf('Perle!'); sag('Eine Perle! Die kommt zu den Socken.'); } else if (e.w === 'luft') { Ton.spiel('luft'); ruf('Frische Luft!'); sag(`Eine Luftblase: ${R.LUFTBLASE} Züge mehr Luft.`); } else if (e.w === 'fass') { Ton.spiel('perle'); ruf('Ein Fass!'); sag('Im Fass: eine Gurke und eine Pressluft.'); }
        else if (e.w === 'qualle') { Ton.spiel('brizzel'); ruf('Brizzel!'); ruettel(); sag('Eine Qualle! Beim Nächsten kribbelt es noch.'); } else if (e.w === 'tang') { Ton.spiel('schwapp'); ruf('Tang!'); sag('Tang in der Schraube. Jemand muss ihn in der Maschine abschneiden.'); } else if (e.w === 'mine') { Ton.spiel('bumm'); ruf(eins(X.mine)); ruettel(); purzel(); sag('Die Mine hat zwei Löcher gerissen, im Bug und in der Kombüse.'); } else if (e.w === 'wal') { Ton.spiel('wal'); ruf(eins(X.wal)); ruettel(); purzel(); sag('Der Wal hat zwei Löcher gedrückt, in der Zentrale und in der Maschine.'); } else { Ton.spiel('schwapp'); return; } return warte(1150); }
      case 'strom': el.sub.style.transform = `translate(${zx(S.x)}px,${zy(e.y)}px)`; ruf('Strudel!'); sag(`Der Strudel zieht das Boot eine Reihe ${e.y > e.von ? 'tiefer' : 'höher'}.`); return warte(950);
      case 'frischluft': Ton.spiel('luft'); sag('Aufgetaucht. Einmal kräftig durchatmen!'); return warte(700);
      case 'kopfstand': Ton.spiel('kipp'); el.rumpf.style.transform = `rotate(${e.n * 12}deg)`; ruf(eins(X.kopf)); purzel(); sag('Zu viel Gewicht auf einer Seite. Der Nächste muss sich erst aufrappeln.'); return warte(1500);
      case 'gehalten': { const i = S.fig.findIndex((f) => f.p === p); zaehl(i, 'halt'); Ton.spiel('klick'); sag(`${name(i)} ${eins(X.gehalten)}`); return warte(1200); }
      case 'leck': Ton.spiel('plitsch'); el.vorn.insertAdjacentHTML('beforeend', `<g transform="translate(${B.raumX(p)} 0)">${B.leck(S.lecks[p] - 1)}</g>`); return warte(350);
      case 'wasser': Ton.spiel('plitsch'); malBoot(); return warte(450);
      case 'fliesst': Ton.spiel('schwapp'); malBoot(); return warte(500);
      case 'rollt': Ton.spiel('rollt'); malBoot(); ruf('Das Klavier!'); return warte(900);
      case 'riss': Ton.spiel('knack'); malBoot(); sag(e.warum === 'tief' ? `Die Tiefsee drückt. ${gross(im)} knackt es.` : `Knacks! ${gross(im)} ist ein Riss.`); return warte(750);
    }
  }
  const spieler = () => (S.allein ? 1 : S.fig.length);
  function schluss() {
    merk('lauf', null); mal(); const e = S.ende, f = S.f, n = spieler(), s = stand;
    if (e.sieg) { if (f.etappe) buch.rekord[n] = Math.max(buch.rekord[n] || 0, f.etappe); else buch.sterne[f.id] = Math.max(buch.sterne[f.id] || 0, e.sterne); sichern(); if (!f.etappe) S.fig.slice(0, n).forEach((_, i) => Bande.win(i)); }
    Ton.spiel(e.sieg ? 'sieg' : 'aus'); ruf(e.sieg ? 'Land in Sicht!' : e.grund === 'luft' ? 'Keine Luft mehr!' : 'Blubb.'); sag(e.sieg ? 'Geschafft, alle an Land!' : 'Alle Mann von Bord!'); warte(1500).then(() => { if (s === stand) logbuch(); });
  }

  /* ---------- Tippen ---------- */
  const TUT = {
    heim: () => Bande.home(), ton: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); hafen(); }, ton2: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); menue(); },
    regeln, gelesen: () => { buch.gelesen = true; sichern(); if (vor && !S) briefing(vor); else blatt.hidden = true; }, zu: () => { blatt.hidden = true; vor = null; },
    leute: (k) => { leute = buch.leute = k; sichern(); hafen(); },
    crew: (k) => { const n = figuren(), c = buch.crew; if (n > 5) return; const x = c[k]; c[k] = c[n]; c.splice(n, 1); c.push(x); sichern(); hafen(); },
    fahrt: (k) => { vor = R.FAHRTEN[k]; buch.gelesen ? briefing(vor) : regeln(); }, grosse: () => { vor = R.etappe(1); vor.text = 'Etappe um Etappe wird es enger.'; buch.gelesen ? briefing(vor) : regeln(); },
    stufe: (k) => { buch.stufe = k; sichern(); briefing(vor); }, los: () => { const f = vor; vor = null; los(f); },
    umbau: (k) => { const u = { ...S.umbau }; u[k] = (u[k] || 0) + 1; const f = R.etappe(S.f.etappe + 1), ids = S.fig.map((q) => q.id); S = R.neu(f, ids, { stufe: S.stufe, umbau: u }); S.allein = leute === 1; S.log = ids.map(() => ({})); S.heil = [0, 0, 0, 0, 0]; aufbau(); sag(anfang()); merk('lauf', S); },
    weiter: () => { S = lies('lauf', null); if (!S) return hafen(); aufbau(); sag(anfang()); }, menue, neustart: () => los(S.f.etappe ? R.etappe(1) : S.f), hafen: () => { vor = null; hafen(); },
    naechste: () => { const i = R.FAHRTEN.findIndex((f) => f.id === S.f.id) + 1; hafen(); briefing(R.FAHRTEN[i]); },
    raum: (p) => { const f = S.fig[S.dran], a = T.find((q) => q.t === 'geh' && q.p === p); if (a) return tat(a); sag(p === f.p ? `${name(S.dran)}: ${wer(S.dran).text}` : S.hand ? 'So weit reicht es in diesem Zug nicht.' : 'Keine Handgriffe mehr. Volle Fahrt!'); },
    tat: (k) => tat(T[k]), wahl: (k) => { wahl = k === -2 ? null : k; mal(); if (k === -1) sag('Wen soll das Geschrei treffen?'); },
    undo: () => { const z = zurueck.pop(); if (!z) return; S = JSON.parse(z); wahl = null; mal(); sag(anfang()); }, fahr,
  };
  const IMMER = ['menue', 'zu', 'regeln', 'gelesen', 'heim', 'ton', 'ton2', 'neustart', 'hafen'];
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); const t = b.dataset.t; if (laeuft && !IMMER.includes(t)) return; if (S && S.ende && blatt.hidden && !IMMER.includes(t)) return;
    if (b.tagName === 'BUTTON' && t !== 'tat' && t !== 'fahr') Ton.spiel('klick'); const k = b.dataset.k; TUT[t](k === undefined ? undefined : isNaN(k) ? k : +k);
  });
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, get T() { return T; } };
  hafen();
})();
