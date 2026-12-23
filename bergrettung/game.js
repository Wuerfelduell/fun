/* Durchhänger: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, X = window.Texte, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const tempo = () => (window.TEMPO === undefined ? 1 : window.TEMPO), warte = (ms) => new Promise((f) => setTimeout(f, ms * tempo())), eins = (a) => a[Math.floor(Math.random() * a.length)];
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('durchhaenger.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('durchhaenger.' + k) : localStorage.setItem('durchhaenger.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = lies('buch', { sterne: {}, rekord: {}, stufe: 'normal', leute: 2, team: [0, 1, 2, 3, 4, 5], ton: true, gelesen: false });
  Ton.setze(buch.ton);
  const sichern = () => merk('buch', buch);
  let leute = Bande.players || buch.leute, S = null, T = [], zurueck = [], laeuft = false, stand = 0, el = {}, vor = null, ausgang = {};
  /** Allein führt man zwei, sonst jeder eine Figur. */
  const figuren = () => Math.max(2, leute), team = () => buch.team.slice(0, figuren()), spieler = () => (S.allein ? 1 : S.fig.length);
  const wer = (i) => R.TEAM.find((c) => c.id === S.fig[i].id), name = (i) => `<b>${wer(i).name}</b>`, tier = (i) => B.figur(wer(i).id, FARBE[i]);

  /* ---------- Hütte: Team und Einsätze ---------- */
  const sternreihe = (n) => `<span class="sterne" role="img" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => B.zeichen('stern', k <= n ? 'class="an"' : '')).join('')}</span>`;
  const tonbild = () => `<svg viewBox="0 0 24 24" aria-hidden="true">${B.P('M3 9h4l6-5v16l-6-5H3z', 'currentColor')}${buch.ton ? B.L('M16 9q2 3 0 6M19 6q4 6 0 12', 'currentColor', 2.4) : B.L('M16 9l5 6M21 9l-5 6', 'currentColor', 2.4)}</svg>`;
  const gastbild = (g) => B.allein(B.gast(g), '-17 -40 36 42');
  const titel = () => `<svg class="titel" viewBox="0 0 360 96" role="img" aria-label="Durchhänger"><path d="M-10 22Q180 112 370 22" fill="none" stroke="#ffd23d" stroke-width="5"/><path id="bogen" d="M-10 17Q180 107 370 17" fill="none"/><text text-anchor="middle"><textPath href="#bogen" startOffset="50%">Durchhänger</textPath></text></svg>`;
  function schild(i, f, offen, bis, lauf) {
    const zu = i > bis; return `<button class="schild ${i === offen && !lauf ? 'neu' : ''}" data-t="einsatz" data-k="${i}" ${zu ? 'disabled' : ''}><span class="nr">${i + 1}</span><span class="was"><b>${f.name}</b><small>${zu ? 'Erst die Einsätze davor schaffen.' : f.text}</small>${buch.sterne[f.id] ? sternreihe(buch.sterne[f.id]) : ''}</span><span class="wen">${zu ? '' : f.gaeste.slice(0, 2).map((g) => gastbild(g[0])).join('')}</span></button>`;
  }
  function huette() {
    S = null; stand++; laeuft = false; blatt.hidden = true; const n = figuren(), offen = R.EINSAETZE.findIndex((f) => !buch.sterne[f.id]), bis = offen < 0 ? 99 : offen + 1, lauf = lies('lauf', null);
    app.innerHTML = `<div class="huette"><header><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('pfeil')}</button><i></i><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${tonbild()}</button><button class="rund frage" data-t="regeln" aria-label="Regeln">?</button></header>${titel()}
      <section class="truppe"><p>Ihr seid die Bergrettung. Ihr hängt alle am selben Seil.</p>
      ${Bande.players ? '' : `<div class="wieviele" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}
      <div class="seilschaft n${n}">${team().map((id, i) => { const c = R.TEAM[id]; return `<button data-t="team" data-k="${i}" style="--c:${FARBE[i]}" aria-label="${c.name}, ${c.art}, ${c.kurz}">${B.allein(B.figur(c.id, FARBE[i]), '-24 -52 48 54')}<b>${c.name}</b><small>${n < 3 ? c.text : c.kurz}</small></button>`; }).join('')}</div>
      <p class="tippen">${leute === 1 ? 'Allein führst du beide. ' : ''}Antippen ${n < 6 ? 'wechselt die Figur' : 'tauscht mit dem Nächsten'}.</p></section>
      <section class="einsaetze">${lauf ? `<button class="schild neu" data-t="weiter"><span class="nr">${B.zeichen('zurueck')}</span><span class="was"><b>Weiterklettern</b><small>${lauf.f.name}, ${lauf.allein ? 'allein' : ZU[lauf.fig.length]}</small></span><span class="wen">${lauf.gaeste.slice(0, 2).map((g) => gastbild(g.wer)).join('')}</span></button>` : ''}
      ${R.EINSAETZE.map((f, i) => schild(i, f, offen, bis, lauf)).join('')}
      <button class="schild" data-t="saison"><span class="nr">∞</span><span class="was"><b>Hochsaison</b><small>Einsatz um Einsatz, dazwischen neue Ausrüstung. Rekord ${ZU[leute]}: ${buch.rekord[leute] || 0}</small></span><span class="wen">${gastbild('jodler')}${gastbild('selfie')}</span></button></section></div>`;
  }

  /* ---------- Blätter ---------- */
  function zeig(html) { blatt.innerHTML = `<div>${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  const punkt = (z, t) => `<div class="punkt">${z}<span>${t}</span></div>`, kachel = (s) => `<svg viewBox="0 6 48 56" aria-hidden="true">${s}</svg>`, frei = (s, vb = '-22 -22 44 44') => `<svg viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  const NEU = {
    broesel: () => punkt(kachel(B.FELD['?']()), '<b>Bröselige Griffe</b> brechen bei jedem dritten ersten Tritt. Halten sie, sind sie ab dann fest. Am besten testet, wer gut gesichert ist.'),
    stein: () => punkt(frei(B.brocken()), '<b>Steine</b> kündigen sich an. Die Zahl sagt, nach wie vielen Zügen sie fallen. Sicher ist man auf einem Band, am Haken oder baumelnd am Seil.'),
    glatt: () => punkt(frei(B.zeichen('zurueck')), '<b>Glatte Wand:</b> Hier kann man nur am Seil hängen. Jemand über euch muss halten. Oder ihr schlagt einen Haken in die Wand.'),
    bock: () => punkt(frei(B.bock(), '-26 -46 48 48'), '<b>Der Steinbock</b> geht nach jedem Zug ein Feld weiter und schubst, wer dort steht. Nur ein Haken hält ihn auf.'),
    eis: () => punkt(kachel(B.FELD['*']()), '<b>Eisgriffe</b> halten niemanden am Seil. Wer am Zugende auf Eis steht, rutscht ein Feld hinunter.'),
    nebel: () => punkt(frei(B.wolke('#c9d3e6'), '-66 -34 132 52'), '<b>Nebel:</b> Ihr seht nur, was in eurer Nähe ist. Folgt den Rufen.'),
    lawine: () => punkt(frei(B.lawine(40), '-48 -34 96 44'), '<b>Lawinen</b> sind drei Felder breit und fegen auch über Bänder. Nur Haken und Seil helfen.'),
    wandler: () => '',
  };
  function briefing(f) {
    vor = f;
    zeig(`<div class="oben"><h2>${f.name}</h2><p>${f.text}</p></div><div class="innen"><div class="punkte">
      ${f.gaeste.map(([g]) => punkt(gastbild(g), `<b>${R.GAESTE[g].titel}.</b> ${R.GAESTE[g].text}`)).join('')}${NEU[f.neu] ? NEU[f.neu]() : ''}
      ${punkt(f.ziel === 'gipfel' ? frei(B.heli(), '-34 -56 92 60') : frei(B.auto(), '-44 -44 88 50'), f.ziel === 'gipfel' ? '<b>Bringt alle Gäste nach oben</b> zum Hubschrauber.' : `<b>Bringt alle Gäste ins Tal</b> zum Rettungswagen.${f.start === 'gipfel' ? ' Ihr startet diesmal ganz oben.' : ''}`)}
      ${f.nr ? '' : punkt(B.zeichen('stern', 'style="color:#e39a00"'), 'Sterne gibt es für alle Gäste, für höchstens ein verbrauchtes Pflaster und für die verlorene Jause.')}</div>
      <div><p class="titelchen">Wie ist das Wetter?</p><div class="stufen">${Object.entries(R.STUFEN).map(([id, s]) => `<button data-t="stufe" data-k="${id}" aria-pressed="${id === buch.stufe}">${s.name}</button>`).join('')}</div><small>${R.STUFEN[buch.stufe].text}</small></div>
      <div class="knoepfe"><button class="gross" data-t="los">Anseilen</button><button class="gross leise" data-t="zu">Zurück</button></div></div>`);
  }
  function regeln() {
    const paar = `<svg viewBox="-34 -62 68 100" aria-hidden="true">${B.L('M0-26Q-14-4 0 14', '#e0a100', 3)}<g transform="translate(0 -14) scale(.8)">${B.figur('bernd', FARBE[0])}</g><g transform="translate(0 34) rotate(-14) scale(.8)">${B.figur('gitti', FARBE[1])}</g></svg>`;
    zeig(`<div class="oben"><h2>So geht’s</h2></div><div class="innen"><div class="punkte">
      ${punkt(B.zeichen('kraft', `style="color:${FARBE[0]}"`), '<b>Reihum</b> hat jeder drei Kräfte. Ein Feld klettern kostet eine, jede Arbeit auch. Abseilen geht in einem Rutsch.')}
      ${punkt(paar, '<b>Das Seil</b> reicht von einem zum Nächsten drei Felder weit.')}
      ${punkt(kachel(B.FELD['=']('0', 0, [['=']])), '<b>Wer abrutscht,</b> wird von seinen Nachbarn am Seil gehalten. Ein Griff hält einen, ein Band drei. Der Ruck beim Sturz zählt eins mehr.')}
      ${punkt(B.zeichen('haken'), '<b>Ein Haken</b> hält alles. Man kann ihn auch über sich in die glatte Wand schlagen und daran hochklettern.')}
      ${punkt(B.zeichen('pflaster'), '<b>Hält keiner,</b> fallen alle. Das kostet Pflaster. Sind sie aus, ist der Einsatz vorbei.')}
      ${punkt(gastbild('heinz'), '<b>Gäste</b> nimmt man huckepack und reicht sie am Seil weiter, auch über drei Felder. Bildet eine Kette!')}
      ${punkt(B.zeichen('blitz'), '<b>Nach jedem Zug</b> rückt das Gewitter näher. Oben steht, wie viele Züge noch bleiben.')}</div>
      <button class="gross" data-t="gelesen">Alles klar</button></div>`);
  }
  const menue = () => zeig(`<div class="oben"><h2>Pause</h2><p>${S.f.name}</p></div><div class="innen"><div class="knoepfe"><button class="gross" data-t="zu">Weiter</button><button class="gross leise" data-t="regeln">Regeln</button><button class="gross leise" data-t="ton2">Ton ist ${buch.ton ? 'an' : 'aus'}</button><button class="gross leise" data-t="neustart">Noch einmal von vorn</button><button class="gross leise" data-t="huette">Zur Hütte</button><button class="gross leise" data-t="heim">Zur Spielauswahl</button></div></div>`);

  /** Orden: jeder bekommt den Titel, bei dem er am weitesten vor den anderen liegt. */
  function orden() {
    const aus = Array(S.fig.length).fill(null), voll = [], weg = new Set(), rest = X.nichts.slice().sort(() => Math.random() - 0.5);
    for (const o of X.orden) S.log.forEach((l, i) => { const n = l[o[0]] || 0, bester = Math.max(0, ...S.log.filter((_, k) => k !== i).map((q) => q[o[0]] || 0)); if (n) voll.push({ i, o, n, w: (n - bester) * (o[0] === 'geh' ? 0.2 : 1) + (n >= bester ? 0.5 : -9) }); });
    voll.sort((a, b) => b.w - a.w); for (const v of voll) if (!aus[v.i] && !weg.has(v.o)) { aus[v.i] = v; weg.add(v.o); }
    return `<div class="orden">${S.fig.map((f, i) => { const v = aus[i], leer = v ? null : rest.pop(), t = v ? v.o[2](v.n) : leer[1]; return `<div style="--c:${FARBE[i]}">${B.allein(tier(i), '-26 -54 52 58')}<span><b>${wer(i).name}: ${v ? v.o[1] : leer[0]}</b><small>${t[0].toUpperCase() + t.slice(1)}</small></span></div>`; }).join('')}</div>`;
  }
  function bericht() {
    const e = S.ende, f = S.f, i = R.EINSAETZE.findIndex((q) => q.id === f.id), naechster = i >= 0 ? R.EINSAETZE[i + 1] : null, g = f.nr;
    const krit = e.sieg && !g ? `<ul class="krit"><li class="an">${B.zeichen('stern')}Alle Gäste gerettet</li><li class="${e.heil ? 'an' : ''}">${B.zeichen('stern')}${S.verbraucht} Pflaster verbraucht${e.heil ? '' : ', höchstens 1 wäre gut'}</li><li class="${e.jause ? 'an' : ''}">${B.zeichen('stern')}Jause ${e.jause ? 'gefunden' : 'liegt noch am Berg'}</li></ul>` : '';
    let knopf; if (g && e.sieg) { const w = Object.keys(R.AUSRUESTUNG).sort(() => Math.random() - 0.5).slice(0, 3); knopf = `<p class="titelchen">Die Hütte spendiert etwas. Was darf es sein?</p>${w.map((k) => `<button class="extra" data-t="extra" data-k="${k}"><b>${R.AUSRUESTUNG[k].name}</b><small>${R.AUSRUESTUNG[k].text}</small></button>`).join('')}`; }
    else knopf = `${e.sieg && naechster ? '<button class="gross" data-t="naechster">Nächster Einsatz</button>' : ''}<button class="gross ${e.sieg && naechster ? 'leise' : ''}" data-t="neustart">${g ? 'Neue Hochsaison' : 'Noch einmal'}</button>`;
    zeig(`<div class="oben"><h2>${e.sieg ? (g ? `Einsatz ${g} geschafft` : 'Gerettet!') : e.grund === 'zeit' ? 'Gewitter!' : 'Pflaster aus'}</h2><p>${eins(X.ende[e.sieg ? (f.ziel === 'gipfel' ? 'heli' : 'sieg') : e.grund])}</p></div><div class="innen">
      ${krit}${g && !e.sieg ? `<p><b>${g - 1} ${g === 2 ? 'Einsatz' : 'Einsätze'} geschafft.</b> Rekord ${ZU[spieler()]}: ${buch.rekord[spieler()] || 0}</p>` : ''}${g && e.sieg ? '' : orden()}<div class="knoepfe">${knopf}<button class="gross leise" data-t="huette">Zur Hütte</button></div></div>`);
  }

  /* ---------- Berg aufbauen ---------- */
  const Q = 48, RAND = 12, cx = (x) => RAND + x * Q + 24, fuss = (y) => y * Q + 40;
  let hoehe = 400, kamera = 0, kameraZiel = 0, ort = [], bild = 0;
  function los(f, extra, ids) { S = R.neu(f, ids || team().map((k) => R.TEAM[k].id), { stufe: buch.stufe, extra }); S.allein = leute === 1; S.log = S.fig.map(() => ({})); aufbau(); sag(anfang()); merk('lauf', S); sichern(); }
  function wandbild() {
    let s = ''; for (let y = 0; y < S.H; y++) for (let x = 0; x < R.B; x++) s += `<g transform="translate(${RAND + x * Q} ${y * Q})">${B.flaeche(x, y)}</g>`;
    /* Rand links und rechts, Grat oben */
    const H = S.H * Q; return `${B.B(-60, 0, 73, H, '#8f7ca5')}${B.B(RAND + 7 * Q - 1, 0, 73, H, '#8f7ca5')}<path d="M-60 2V-10L20-22 60-8 110-30 150-14 200-34 250-12 300-26 350-6 420-16V2Z" fill="#9c89b1"/><path d="M85-19L110-30 128-22 118-14 106-19ZM178-25L200-34 226-23 212-18 200-25ZM282-21L300-26 322-17 304-17Z" fill="#fff"/>${s}`;
  }
  const griffe = () => { let s = ''; for (let y = 0; y < S.H; y++) for (let x = 0; x < R.B; x++) { const c = S.W[y][x]; if (y === S.H - 1) continue; s += `<g transform="translate(${RAND + x * Q} ${y * Q})">${B.FELD[c](x, y, S.W)}</g>`; } return s + S.nagel.map((k) => `<g transform="translate(${RAND + k.x * Q} ${k.y * Q})">${B.haken(S.W[k.y][k.x] === '.')}</g>`).join(''); };
  function aufbau() {
    stand++; zurueck = []; laeuft = false; blatt.hidden = true; const tal = (S.H - 1) * Q, unten = S.f.ziel === 'tal', oben = S.f.ziel === 'gipfel' || S.f.start === 'gipfel';
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="menue" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div id="lage"></div>
      <div id="berg"><svg id="bild" role="group" aria-label="Die Bergwand"><defs><pattern id="gefahr" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" fill="#f23d3d"/></pattern></defs>
        <g id="fern"><path d="M-80 260L20 90 70 150 150 30 230 160 290 80 440 270V900H-80Z" fill="#b7a5cf" opacity=".6"/><path d="M128 63L150 30 178 75 158 66 148 80Z" fill="#fff" opacity=".8"/></g>
        <g id="welt"><g>${wandbild()}</g>
          <g transform="translate(0 ${tal})"><path d="M-80 30C40 22 90 34 180 30S340 24 440 32V260H-80Z" fill="#7cc24c"/><path d="M-80 60C60 48 160 70 440 54V260H-80Z" fill="#69ad3d"/>${[24, 96, 262, 338].map((x, i) => `<g transform="translate(${x} ${52 + i % 2 * 8})">${B.L('M0 0v-5', '#4f8f2b', 1.6)}${B.K(0, -7, 2.600, i % 2 ? '#fff' : '#ffd23d')}</g>`).join('')}${unten ? `<g transform="translate(70 40)">${B.auto()}</g>` : ''}</g>
          ${oben ? '' : `<g transform="translate(250 -10) scale(.8)">${B.kreuz()}</g>`}${S.f.ziel === 'gipfel' ? `<g transform="translate(230 34)"><g class="schwebt"><g transform="translate(0 -34)">${B.heli()}</g></g></g>` : ''}
          <g id="griffe"></g><g id="bahn"></g><g id="dinge"></g><g id="seile"></g><g id="figuren"></g><g id="nebel"></g><g id="stein"></g><g id="marken"></g><g id="felder">${[...Array(S.H * R.B)].map((_, k) => { const x = k % R.B, y = Math.floor(k / R.B); return `<rect class="feld" data-t="feld" data-k="${k}" x="${RAND + x * Q}" y="${y * Q}" width="${Q}" height="${Q}" aria-hidden="true"/>`; }).join('')}</g></g></svg><div id="wetter"></div><div id="ruf" hidden></div></div>
      <div id="tafel"><div id="ansage" aria-live="polite"></div><div id="taten"></div><div id="knopf"></div></div></div>`;
    el = Object.fromEntries(['leute', 'lage', 'berg', 'bild', 'fern', 'welt', 'griffe', 'bahn', 'dinge', 'seile', 'figuren', 'nebel', 'stein', 'marken', 'wetter', 'ruf', 'tafel', 'ansage', 'taten', 'knopf'].map((k) => [k, document.getElementById(k)]));
    el.figuren.innerHTML = S.fig.map((_, i) => `<g class="figur" id="f${i}"><g class="dreh"><g class="ruht"><g class="huck" id="h${i}"></g><g class="tier">${tier(i)}</g></g></g></g>`).join('');
    ort = S.fig.map((_, i) => stelle(i)); mass(); mal(); kamera = kameraZiel = blick(); zeichne();
  }
  function mass() { if (!S || !el.berg) return; const r = el.berg.getBoundingClientRect(); if (!r.height) return; const m = Math.max(1, r.width / 360), k = Math.min(m, Math.max(1, r.height / (8 * Q))); hoehe = r.height / k; const w = r.width / k; el.bild.setAttribute('viewBox', `${(360 - w) / 2} 0 ${w} ${hoehe}`); kameraZiel = klemm(kameraZiel); kamera = klemm(kamera); zeichne(); }
  const klemm = (v) => { const a = -78, b = Math.max(a, S.H * Q + 34 - hoehe); return Math.max(a, Math.min(b, v)); };
  /** Kamera: die Figur, die dran ist, etwas unter der Mitte. */
  const blick = (y = S.fig[S.dran].y) => klemm(fuss(y) - hoehe * 0.6);

  /* ---------- Figuren und Seil bewegen ---------- */
  /** Wo Figur i stehen soll. Auf einem Band ist für alle Platz. */
  function stelle(i) { const p = S.fig[i], da = S.fig.map((_, k) => k).filter((k) => S.fig[k].x === p.x && S.fig[k].y === p.y), n = da.length, w = n > 1 ? (da.indexOf(i) - (n - 1) / 2) * Math.min(20, 66 / (n - 1)) : 0; return { x: Math.max(16, Math.min(344, cx(p.x) + w)), y: fuss(p.y) - (S.W[p.y][p.x] === '=' ? 4 : p.hang ? 0 : 6), hang: p.hang }; }
  let flug = [];
  /** Lässt Figur i nach x, y wandern. art: 'geh' weich, 'fall' beschleunigt mit Nachfedern. */
  function bewege(i, z, art, ms, spaet = 0) { flug = flug.filter((f) => f.i !== i); flug.push({ i, a: { ...ort[i] }, z, art, t0: performance.now() + spaet * tempo(), ms: Math.max(1, ms * tempo()) }); lauf(); }
  const alleHin = (ms = 260) => S.fig.forEach((_, i) => { const z = stelle(i); if (Math.abs(z.x - ort[i].x) + Math.abs(z.y - ort[i].y) > 0.5) bewege(i, z, 'geh', ms); else ort[i].hang = z.hang; });
  function lauf() { if (!bild) bild = requestAnimationFrame(schritt); }
  function schritt(t) {
    bild = 0; if (!S || !el.welt) return;
    flug = flug.filter((f) => { const u = Math.max(0, Math.min(1, (t - f.t0) / f.ms)); let e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); if (f.art === 'fall') { const k = u / 0.62; e = k < 1 ? k * k : 1 - Math.sin((k - 1) / 0.613 * Math.PI) * 0.1 * (1 - (u - 0.62) / 0.38); } ort[f.i] = { x: f.a.x + (f.z.x - f.a.x) * e, y: f.a.y + (f.z.y - f.a.y) * e - (f.art === 'geh' ? Math.sin(u * Math.PI) * 5 : 0), hang: u > 0.4 ? f.z.hang : f.a.hang, dreh: f.art === 'fall' && u < 0.62 ? u * 420 : 0 }; return u < 1; });
    kamera += (kameraZiel - kamera) * (tempo() < 0.5 ? 1 : 0.13); if (Math.abs(kameraZiel - kamera) < 0.3) kamera = kameraZiel;
    zeichne(); if (flug.length || kamera !== kameraZiel) lauf();
  }
  function zeichne() {
    if (!el.welt) return; el.welt.setAttribute('transform', `translate(0 ${(-kamera).toFixed(1)})`); el.fern.setAttribute('transform', `translate(0 ${(-kamera * 0.35 - 20).toFixed(1)})`);
    let s = ''; ort.forEach((p, i) => { const g = document.getElementById('f' + i); g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); g.classList.toggle('haengt', !!p.hang && !p.dreh); g.firstChild.setAttribute('transform', p.dreh ? `rotate(${p.dreh.toFixed(0)} 0 -18)` : '');
      if (i) { const q = ort[i - 1], dx = p.x - q.x, dy = p.y - q.y, d = Math.max(Math.abs(dx), Math.abs(dy)) / Q, durch = Math.max(0, 3 - d) * 11, d_ = `M${q.x.toFixed(1)} ${(q.y - 13).toFixed(1)}Q${((p.x + q.x) / 2).toFixed(1)} ${((p.y + q.y) / 2 - 13 + durch).toFixed(1)} ${p.x.toFixed(1)} ${(p.y - 13).toFixed(1)}`; s += `<path d="${d_}" stroke="#2b1145" stroke-width="5.500"/><path d="${d_}" stroke="#ffd23d" stroke-width="3"/><path d="${d_}" stroke="#f0502e" stroke-width="3" stroke-dasharray="4 9"/>`; } });
    el.seile.innerHTML = s;
  }

  /* ---------- Anzeigen ---------- */
  const sichtbar = (y) => !S.f.nebel || S.gesehen.includes(y);
  function malBerg() {
    el.griffe.innerHTML = griffe(); const G = S.gaeste.filter((g) => !g.da && g.bei < 0);
    el.dinge.innerHTML = (S.jause.da ? '' : `<g transform="translate(${cx(S.jause.x) + 11} ${fuss(S.jause.y) - 12}) scale(.9)"><g class="wippt">${B.jause()}</g></g>`)
      + G.map((g) => { const glatt = !R.griffig(S, g.x, g.y); return `<g class="gast" id="g${g.nr}" style="transform:translate(${cx(g.x) - (glatt ? 0 : 6)}px,${fuss(g.y) - (glatt ? 2 : 5)}px)"><g class="${glatt ? 'baumelt' : 'wippt'}">${glatt ? B.schirm() : ''}${B.gast(g.wer)}</g>${g.dx ? `<g transform="translate(0 -44) scale(${R.feld(S, g.x + g.dx, g.y) === '=' ? g.dx : -g.dx} 1)">${B.L('M-7 0H7M2-5l5 5-5 5', '#fff', 3)}</g>` : ''}</g>`; }).join('')
      + S.boecke.map((b, i) => { const d = R.feld(S, b.x + b.dx, b.y) === '=' ? b.dx : -b.dx; return `<g class="gast" id="b${i}" style="transform:translate(${cx(b.x)}px,${fuss(b.y) - 5}px)"><g transform="scale(${-d} 1)">${B.bock()}</g><g transform="translate(${d * 30} -14) scale(${d} 1)">${B.L('M-5 0H5M1-4l4 4-4 4', '#f23d3d', 3)}</g></g>`; }).join('');
    S.fig.forEach((_, i) => { const g = S.gaeste.find((q) => q.bei === i); document.getElementById('h' + i).innerHTML = g ? `<g transform="translate(13 -13) rotate(14) scale(.86)">${B.gast(g.wer)}</g>` : ''; });
    if (S.f.nebel) { let s = ''; for (let y = 0; y < S.H; y++) if (!sichtbar(y)) s += `<rect x="-60" y="${y * Q - 4}" width="480" height="${Q + 8}" fill="#d5dbea"/>` + [0, 1, 2, 3].map((k) => `<g transform="translate(${k * 110 + B.wuerfel(k, y, 3) * 40} ${y * Q + 26})">${B.wolke(k % 2 ? '#e6eaf4' : '#c9d1e4')}</g>`).join(''); for (const g of G) if (!sichtbar(g.y)) s += `<g transform="translate(${cx(g.x)} ${g.y * Q + 24})">${B.P('M-30-14H30Q36-14 36-8V6Q36 12 30 12H4L-4 20-6 12H-30Q-36 12-36 6V-8Q-36-14-30-14Z', '#fff')}<text y="4" class="ruft">Hallooo?</text></g>`; el.nebel.innerHTML = s; }
    malStein();
  }
  function malStein() {
    const st = S.stein; if (!st) { el.bahn.innerHTML = el.stein.innerHTML = ''; return; } const b = (2 * st.b + 1) * Q, x = RAND + (st.x - st.b) * Q, y = st.y0 * Q;
    el.bahn.innerHTML = `<rect x="${x + 4}" y="${y}" width="${b - 8}" height="${(st.y1 - st.y0) * Q + 40}" rx="10" fill="url(#gefahr)" opacity="${st.n < 2 ? 0.42 : 0.22}"/>`;
    el.stein.innerHTML = `<g transform="translate(${cx(st.x)} ${y + (st.b ? 4 : 0)})" id="ding"><g class="${st.n < 2 ? 'zittert' : ''}">${st.b ? B.lawine(b / 2) : B.brocken()}</g><g transform="translate(${st.b ? 40 : 17} -16)">${B.K(0, 0, 11, st.n < 2 ? '#f23d3d' : '#ffd23d', `stroke="${B.T}" stroke-width="2.500"`)}<text y="5" class="zahl" fill="${st.n < 2 ? '#fff' : B.T}">${st.n}</text></g></g>`;
  }
  /** Was passiert, wenn der bröselige Griff bricht: Hält das Seil, oder fallen alle? */
  function schlimm(a) { const N = R.klon(S), E = R.tu(N, a, false); return E.some((e) => e.t === 'weh') || (N.ende && !N.ende.sieg); }
  const NAME = { haken: 'Sichern', oben: 'Haken oben', raus: 'Mitnehmen' };
  function mal() {
    const i = S.dran, p = S.fig[i]; T = laeuft ? [] : R.taten(S); app.style.setProperty('--c', FARBE[i]); app.style.setProperty('--auf', AUF[i]);
    el.leute.innerHTML = S.fig.map((_, k) => `<div class="wer ${k === i ? 'dran' : ''}" style="--c:${FARBE[k]}" aria-label="${wer(k).name}${k === i ? ', ist dran' : ''}">${B.allein(tier(k), '-22 -52 44 44')}</div>`).join('');
    const teil = S.zeit / S.zeit0, eng = S.zeit <= S.fig.length + 1; el.lage.innerHTML = `<span class="uhr ${eng ? 'eng' : ''}" role="img" aria-label="Noch ${S.zeit} Züge bis zum Gewitter">${B.zeichen(teil > 0.4 ? 'sonne' : 'blitz')}<b>${S.zeit}</b><i><u style="width:${Math.max(0, teil * 100).toFixed(0)}%"></u></i></span><span class="${S.pflaster < 3 ? 'eng' : ''}" aria-label="${S.pflaster} Pflaster">${B.zeichen('pflaster')}${S.pflaster}</span><span aria-label="${S.haken} Haken">${B.zeichen('haken')}${S.haken}</span><span class="leute2">${S.jause.da ? B.zeichen('jause') : ''}${S.gaeste.map((g) => `<em class="${g.da ? 'da' : ''}" aria-label="${R.GAESTE[g.wer].name}${g.da ? ' ist gerettet' : ''}">${B.allein(B.gast(g.wer), '-13 -38 26 27')}${g.da ? B.zeichen('haekchen') : ''}</em>`).join('')}</span>`;
    el.berg.className = teil > 0.6 ? '' : teil > 0.28 ? 'abend' : 'sturm';
    malBerg(); if (!laeuft) alleHin(); S.fig.forEach((_, k) => document.getElementById('f' + k).classList.toggle('dran', k === i && !laeuft && !S.ende));
    /* Felder, die erreichbar sind */
    let s = ''; ausgang = {}; T.forEach((a, k) => { if (a.t !== 'geh') return; ausgang[a.y * R.B + a.x] = k; const x = cx(a.x), y = a.y * Q + 22, w = sichtbar(a.y) && R.feld(S, a.x, a.y) === '?' && !R.genagelt(S, a.x, a.y) && R.bruch(S, i) > 0, rot = w && schlimm(a), haengt = !R.griffig(S, a.x, a.y);
      s += `<g transform="translate(${x} ${y})" class="marke">${w ? `<rect x="-17" y="-11" width="34" height="22" rx="11" fill="${rot ? '#f23d3d' : '#ffd23d'}" stroke="${B.T}" stroke-width="2.500"/><text y="5" class="zahl" fill="${rot ? '#fff' : B.T}">${S.extra.sohle ? '1/6' : '1/3'}</text>` : a.ab ? `${B.K(0, 0, 11, '#fff', `stroke="${B.T}" stroke-width="2.500"`)}${B.L('M0-5V5M-4 1l4 4 4-4', B.T, 2.600)}` : haengt ? B.K(0, 0, 8, '#ffffff30', 'stroke="#fff" stroke-width="3"') : B.K(0, 0, 9, FARBE[i], 'stroke="#fff" stroke-width="3.500"')}</g>`; });
    /* Wer gerade hält: wie viel hängt dran */
    if (!laeuft) { const L = R.lasten(S); S.fig.forEach((q, k) => { if (q.hang || !L[k]) return; const h = R.halt(S, k), voll = L[k] >= h, z = stelle(k); s += `<g transform="translate(${Math.max(18, z.x - 22)} ${z.y - 40})"><rect x="-15" y="-9" width="30" height="18" rx="9" fill="${h >= 90 ? '#12b76a' : voll ? '#f0502e' : B.T}"/>${h >= 90 ? B.L('M-5 0l4 4 7-7', '#fff', 2.800) : `<text y="4.500" class="zahl klein" fill="#fff">${L[k]}/${h}</text>`}</g>`; }); }
    el.marken.innerHTML = laeuft || S.ende ? '' : s;
    /* Knöpfe */
    const knopf = (k, z, t) => `<button class="tat" data-t="tat" data-k="${k}">${z}<span>${t}</span></button>`; s = '';
    T.forEach((a, k) => { if (a.t === 'nimm') s += knopf(k, gastbild(S.gaeste[a.g].wer), 'Anseilen'); if (a.t === 'gib') s += knopf(k, `<i class="reich">${gastbild(S.gaeste[a.g].wer)}${B.allein(tier(a.i), '-20 -52 40 44')}</i>`, `an ${wer(a.i).name}`); if (a.t === 'zieh') s += knopf(k, `<i class="reich">${B.zeichen('zieh')}${B.allein(tier(a.i), '-20 -52 40 44')}</i>`, 'Hochziehen'); });
    T.forEach((a, k) => { if (a.t === 'haken' || a.t === 'raus') s += knopf(k, B.zeichen(a.oben ? 'oben' : a.t), NAME[a.oben ? 'oben' : a.t]); });
    el.taten.innerHTML = s || `<p class="leer">${S.hand > 0 ? 'Tippt ein Feld an.' : ''}</p>`;
    const voll = Math.max(S.hand, R.HAND); el.knopf.innerHTML = `<button class="klein" data-t="undo" aria-label="Rückgängig" ${zurueck.length ? '' : 'disabled'}>${B.zeichen('zurueck')}</button><div class="kraefte" role="img" aria-label="${S.hand} Kräfte übrig"><span>${[...Array(voll)].map((_, k) => B.zeichen('kraft', k < S.hand ? '' : 'class="weg"')).join('')}</span>${S.hand === 1 ? 'Kraft' : 'Kräfte'}</div><button class="gross" data-t="fertig">Fertig</button>`;
    for (const k of ['taten', 'knopf']) el[k].classList.toggle('pause', laeuft || !!S.ende);
  }
  const sag = (t) => { el.ansage.innerHTML = `<p>${t}</p>`; };
  let rufzeit = 0;
  function ruf(t) { el.ruf.textContent = t; el.ruf.hidden = false; el.ruf.classList.remove('auf'); void el.ruf.offsetWidth; el.ruf.classList.add('auf'); clearTimeout(rufzeit); const r = el.ruf; rufzeit = setTimeout(() => { if (!S || !S.ende) r.hidden = true; }, 1500); }
  function ruettel() { el.berg.classList.remove('ruettel'); void el.berg.offsetWidth; el.berg.classList.add('ruettel'); setTimeout(() => el.berg && el.berg.classList.remove('ruettel'), 500); }

  /** Was am Zuganfang wichtig ist, das Dringendste zuerst. */
  function anfang() {
    const i = S.dran, p = S.fig[i], wen = name(i), T = S.stein && S.stein.n < 2 ? R.getroffen(S) : [], G = S.gaeste.filter((g) => !g.da && g.bei < 0), mein = S.gaeste.find((g) => g.bei === i), traegt = S.gaeste.find((g) => g.bei >= 0), ziel = S.f.ziel === 'gipfel' ? 'nach oben zum Hubschrauber' : 'ins Tal zum Rettungswagen';
    const bock = S.boecke.find((b) => { const x = b.x + (R.feld(S, b.x + b.dx, b.y) === '=' ? b.dx : -b.dx); return S.fig.some((q) => !q.hang && q.x === x && q.y === b.y && !R.genagelt(S, x, b.y)); });
    if (T.length) return `${wen}: Gleich kracht ${S.stein.b ? 'die Lawine' : 'ein Stein'} auf ${T.includes(i) ? 'dich' : name(T[0])}. ${T.includes(i) ? 'Weg da oder sichern!' : S.fig[T[0]].y > p.y && Math.abs(T[0] - i) === 1 ? 'Hochziehen oder gut festhalten!' : 'Steh gut, vielleicht musst du halten!'}`;
    if (bock) return `${wen}: Der Steinbock nimmt Anlauf! Weg vom Band oder sichern.`;
    if (S.zeit <= S.fig.length + 1) return `${wen}: Es donnert schon! Nur noch ${S.zeit} ${S.zeit === 1 ? 'Zug' : 'Züge'}.`;
    if (p.hang) return `${wen} baumelt am Seil. ${R.griffig(S, p.x, p.y) ? 'Antippen, um sich festzuhalten.' : 'Klettern geht trotzdem.'}`;
    if (mein) return `${wen} trägt ${R.GAESTE[mein.wer].name}. ${S.hand > R.HAND ? 'Gugelhupf macht stark!' : S.hand < R.HAND ? 'Dauernd Selfies, das kostet Kraft.' : `Weiter ${ziel}, oder am Seil weiterreichen.`}`;
    if (!S.zug) return `${wen} fängt an. ${S.f.start === 'gipfel' ? 'Seilt euch ab und' : 'Klettert hinauf und'} holt ${G.map((g) => R.GAESTE[g.wer].name).join(' und ')}.`;
    if (S.stein && Math.abs(p.x - S.stein.x) <= S.stein.b && !R.boden(S, p.y)) return `${wen}: Da oben lockert sich etwas. Hier nicht stehen bleiben.`;
    if (G.length) return `${wen} ist dran. ${R.GAESTE[G[0].wer].name} wartet noch ${G[0].y < p.y ? 'weiter oben' : G[0].y > p.y ? 'weiter unten' : 'ganz nah'}.`;
    return traegt ? `${wen} ist dran. Bildet eine Kette, damit ${R.GAESTE[traegt.wer].name} schnell ${S.f.ziel === 'gipfel' ? 'hinauf' : 'hinunter'}kommt.` : `${wen} ist dran.`;
  }
  const GRUND = { rand: 'Da ist der Berg zu Ende.', voll: 'Der Griff ist besetzt. Dort ist nur Platz für einen.', bock: 'Dort steht der Steinbock. Er sieht das nicht ein.', seil: 'So weit reicht das Seil nicht. Zwischen zwei Leuten sind es höchstens drei Felder.', keiner: 'Zum Hängen muss jemand anderer festhalten.', glatt: 'Glatte Wand. Hängen geht nur unter jemandem, der hält.', schwer: 'Das wird zu schwer. Wer hält, braucht ein Band oder einen Haken.', weit: 'Das ist zu weit weg.' };

  /* ---------- Zug ---------- */
  const zaehl = (i, k, n = 1) => { S.log[i][k] = (S.log[i][k] || 0) + n; };
  async function tat(k) {
    const a = T[k]; if (!a) return; const s = stand, i = S.dran, wen = name(i), vorher = JSON.stringify(S), gast = a.g !== undefined ? R.GAESTE[S.gaeste[a.g].wer].name : ''; el.ruf.hidden = true;
    const E = R.tu(S, a); zurueck.push(vorher); if (E.some((e) => e.t === 'gut' || e.t === 'bricht')) zurueck = [];
    let t = '';
    if (a.t === 'geh') { zaehl(i, a.ab ? 'ab' : 'geh'); Ton.spiel(a.ab ? 'seil' : 'tritt'); if (S.fig[i].hang) t = `${wen} hängt am Seil.`; }
    else if (a.t === 'haken') { zaehl(i, 'haken'); Ton.spiel('haken'); t = a.oben ? 'Haken über dem Kopf. Daran kann man hochklettern.' : 'Haken sitzt. Der hält alles, auch den Steinbock.'; }
    else if (a.t === 'raus') { Ton.spiel('klick'); t = 'Haken wieder eingesteckt.'; } else if (a.t === 'zieh') { zaehl(i, 'zieh'); Ton.spiel('zieh'); t = `Hau ruck! ${name(a.i)} ist oben.`; }
    else if (a.t === 'nimm') { Ton.spiel('nimm'); t = `${gast} hängt jetzt an ${wen}. Weiter ${S.f.ziel === 'gipfel' ? 'nach oben' : 'ins Tal'}!`; } else if (a.t === 'gib') { zaehl(i, 'gib'); Ton.spiel('gib'); t = `Huiii! ${gast} saust am Seil zu ${name(a.i)}.`; }
    laeuft = true; const wohin = a.t === 'geh' ? i : a.i, faellt = E.some((e) => e.t === 'fall');
    /* Bricht der Griff, erst den Schritt zeigen, der Rest kommt in spiele() */
    if (faellt) { sperre(); bewege(wohin, { x: cx(a.x), y: fuss(a.y) - 6, hang: false }, 'geh', 260); kameraZiel = blick(a.y); } else { mal(); alleHin(); if (a.t === 'geh') kameraZiel = blick(); } lauf();
    if (a.t === 'gib') await fliegen(a.g, i, a.i); else await warte(a.t === 'geh' || a.t === 'zieh' ? 270 : 120); if (s !== stand) return;
    t = (await spiele(E, wohin)) || t; if (s !== stand) return;
    laeuft = false; if (S.ende) return schluss(); mal(); kameraZiel = blick(); lauf(); sag(t || (S.hand ? anfang() : `${wen} ist außer Atem. Fertig?`)); merk('lauf', S);
  }
  /** Der Gast saust am Seil entlang. */
  async function fliegen(g, von, zu) {
    if (tempo() < 0.5) return; const h = document.getElementById('h' + zu), a = ort[von], b = ort[zu], n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); h.style.visibility = 'hidden'; n.innerHTML = B.gast(S.gaeste[g].wer); el.figuren.appendChild(n); const t0 = performance.now();
    await new Promise((f) => { const w = (t) => { const u = Math.min(1, Math.max(0, (t - t0) / 460)), e = u * u * (3 - 2 * u); n.setAttribute('transform', `translate(${a.x + (b.x - a.x) * e} ${a.y + (b.y - a.y) * e + Math.sin(u * Math.PI) * 8}) rotate(${u * 360} 0 -16) scale(.86)`); u < 1 && n.isConnected ? requestAnimationFrame(w) : f(); }; requestAnimationFrame(w); });
    n.remove(); h.style.visibility = '';
  }
  const sperre = () => { el.marken.innerHTML = ''; el.figuren.querySelectorAll('.dran').forEach((g) => g.classList.remove('dran')); for (const k of ['taten', 'knopf']) el[k].classList.add('pause'); };
  async function fertig() {
    const s = stand, dran = S.dran; laeuft = true; zurueck = []; el.ruf.hidden = true; const alt = { stein: S.stein && { ...S.stein } }, E = R.fertig(S);
    sperre();
    await spiele(E, dran, alt); if (s !== stand) return; laeuft = false; if (S.ende) return schluss(); mal(); kameraZiel = blick(); lauf(); sag(anfang()); merk('lauf', S);
  }
  const zeigFall = (i, x, y, plumps) => { const r = S.W[y][x] === '='; bewege(i, { x: cx(x) + (r ? (i - (S.fig.length - 1) / 2) * 9 : 0), y: fuss(y) - (r ? 4 : 0), hang: !plumps }, 'fall', 620); };
  /** Zeigt der Reihe nach, was passiert ist. Liefert den Satz, der stehen bleiben soll. */
  async function spiele(E, wen, alt = {}) {
    const s = stand; let satz = '', tief = 0;
    for (let k = 0; k < E.length; k++) {
      const e = E[k]; if (s !== stand) return satz;
      if (e.t === 'fall') { /* alle, die zugleich fallen */
        const F = []; while (k < E.length && E[k].t === 'fall') F.push(E[k++]); k--; tief = Math.max(...F.map((f) => f.y)); Ton.spiel('fall'); for (const f of F) zeigFall(f.i, f.x, f.y, f.plumps); kameraZiel = blick(tief); lauf(); await warte(400); Ton.spiel(F.some((f) => f.plumps) ? 'plumps' : 'ruck'); if (F.some((f) => f.plumps)) ruettel(); await warte(340); continue;
      }
      switch (e.t) {
        case 'gut': zaehl(e.i, 'probe'); Ton.spiel('gut'); satz = eins(X.gut); break;
        case 'bricht': zaehl(e.i, 'probe'); zaehl(e.i, 'flug'); Ton.spiel('bricht'); el.griffe.innerHTML = griffe(); ruf(eins(X.bricht)); await warte(380); break;
        case 'reisst': zaehl(e.i, 'flug'); Ton.spiel('reisst'); ruf(`${wer(e.i).name} auch!`); await warte(360); break;
        case 'gehalten': for (const h of e.von) zaehl(h, 'halt'); if (e.wer.length && e.von.length) { ruf(eins(X.gehalten)); satz = `${e.von.map(name).join(' und ')} ${e.von.length > 1 ? 'halten' : 'hält'} ${e.wer.length > 1 ? 'alle, die gestürzt sind' : name(e.wer[0])}.`; await warte(850); } break;
        case 'weh': Ton.spiel('weh'); ruf(eins(X.alle)); satz = `Autsch! Das kostet ${e.n === 1 ? 'ein Pflaster' : `${e.n} Pflaster`}.`; sag(satz); await warte(1200); break;
        case 'da': zaehl(e.i, 'da'); Ton.spiel('da'); ruf(`${R.GAESTE[S.gaeste[e.g].wer].name} ist gerettet!`); satz = X.da[S.gaeste[e.g].wer]; sag(satz); malBerg(); await warte(1300); break;
        case 'jause': zaehl(e.i, 'jause'); Ton.spiel('jause'); ruf('Jause!'); satz = `${name(e.i)} hat die verlorene Jause gefunden. Noch warm!`; malBerg(); await warte(700); break;
        case 'rutsch': Ton.spiel('rutsch'); sag(`${name(e.i)} rutscht auf dem Eis.`); if (E[k + 1] && E[k + 1].t === 'geh') { const z = stelle(e.i); bewege(e.i, z, 'geh', 300); } await warte(500); break;
        case 'stein': case 'lawine': { const g = $('#ding'), st = e.st, u = e.t === 'stein'; Ton.spiel(e.t); kameraZiel = blick(Math.round((st.y0 + st.y1) / 2)); lauf(); el.bahn.innerHTML = ''; if (g) { const weg = (st.y1 - st.y0) * Q + (u ? 26 : 60); g.style.transition = `transform ${(u ? 0.55 : 0.9) * tempo()}s cubic-bezier(.5,0,.9,.6)`; g.removeAttribute('transform'); g.style.transform = `translate(${cx(st.x)}px,${st.y0 * Q}px)`; void g.getBoundingClientRect(); g.style.transform = `translate(${cx(st.x)}px,${st.y0 * Q + weg}px)${u ? ' rotate(500deg)' : ''}`; }
          await warte(u ? 560 : 900); ruettel(); if (g) g.style.opacity = 0; ruf(e.wer.length ? 'Rumms!' : e.resi ? 'Resi merkt nichts.' : 'Daneben!'); sag(e.wer.length ? `${e.wer.map(name).join(' und ')} ${e.wer.length > 1 ? 'verlieren' : 'verliert'} den Halt.` : 'Alle sind heil geblieben.'); await warte(550); break; }
        case 'bock': { const b = S.boecke[e.b], g = document.getElementById('b' + e.b); if (g) g.style.transform = `translate(${cx(b.x)}px,${fuss(b.y) - 5}px)`; if (e.wer && e.wer.length) { Ton.spiel('bock'); kameraZiel = blick(b.y); lauf(); ruf('Mäh!'); sag(`Der Steinbock schubst ${e.wer.map(name).join(' und ')} vom Band.`); await warte(750); } else if (e.prallt) { Ton.spiel('bock'); ruf('Der Haken hält!'); await warte(700); } break; }
        case 'wandelt': { const g = document.getElementById('g' + e.g), w = S.gaeste[e.g]; if (g) g.style.transform = `translate(${cx(w.x) - 6}px,${fuss(w.y) - 5}px)`; await warte(160); break; }
        case 'loest': Ton.spiel(S.gaeste.some((g) => g.wer === 'jodler' && !g.da) ? 'jodel' : 'loest'); malStein(); kameraZiel = blick(Math.min(e.st.y0 + 3, S.H - 1)); lauf(); sag(e.st.b ? 'Oben knirscht der Schnee.' : 'Oben lockert sich ein Stein.'); await warte(1000); break;
      }
    }
    return satz;
  }
  function schluss() {
    merk('lauf', null); mal(); const e = S.ende, f = S.f, n = spieler(), s = stand;
    if (e.sieg) { if (f.nr) buch.rekord[n] = Math.max(buch.rekord[n] || 0, f.nr); else buch.sterne[f.id] = Math.max(buch.sterne[f.id] || 0, e.sterne); sichern(); if (!f.nr) for (let i = 0; i < n; i++) Bande.win(i); }
    Ton.spiel(e.sieg ? 'sieg' : 'aus'); ruf(e.sieg ? 'Alle gerettet!' : e.grund === 'zeit' ? 'Donnerwetter!' : 'Aua!'); sag(e.sieg ? 'Geschafft. Ab in die Hütte!' : 'Einsatz abgebrochen.'); warte(1700).then(() => { if (s === stand) bericht(); });
  }

  /* ---------- Tippen und Schieben ---------- */
  const TUT = {
    heim: () => Bande.home(), ton: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); huette(); }, ton2: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); menue(); },
    regeln, gelesen: () => { buch.gelesen = true; sichern(); if (vor && !S) briefing(vor); else blatt.hidden = true; }, zu: () => { blatt.hidden = true; vor = null; }, menue, huette: () => { vor = null; huette(); },
    leute: (k) => { leute = buch.leute = k; sichern(); huette(); },
    team: (k) => { const n = figuren(), c = buch.team, x = c[k]; if (n > 5) { const j = (k + 1) % 6; c[k] = c[j]; c[j] = x; } else { c[k] = c[n]; c.splice(n, 1); c.push(x); } sichern(); const y = $('.huette').scrollTop; huette(); $('.huette').scrollTop = y; },
    einsatz: (k) => { vor = R.EINSAETZE[k]; buch.gelesen ? briefing(vor) : regeln(); }, saison: () => { vor = R.einsatz(1); buch.gelesen ? briefing(vor) : regeln(); }, stufe: (k) => { buch.stufe = k; sichern(); briefing(vor); }, los: () => { const f = vor; vor = null; los(f); },
    extra: (k) => { const u = { ...S.extra }, allein = S.allein; u[k] = (u[k] || 0) + 1; los(R.einsatz(S.f.nr + 1), u, S.fig.map((q) => q.id)); S.allein = allein; merk('lauf', S); },
    weiter: () => { S = lies('lauf', null); if (!S) return huette(); aufbau(); sag(anfang()); }, neustart: () => los(S.f.nr ? R.einsatz(1) : S.f), naechster: () => { const i = R.EINSAETZE.findIndex((f) => f.id === S.f.id) + 1; huette(); briefing(R.EINSAETZE[i]); },
    feld: (k) => { const x = k % R.B, y = Math.floor(k / R.B); if (ausgang[k] !== undefined) return tat(ausgang[k]); const p = S.fig[S.dran], g = S.gaeste.find((q) => !q.da && q.bei < 0 && q.x === x && q.y === y && sichtbar(y)), da = S.fig.findIndex((q) => q.x === x && q.y === y); if (x === p.x && y === p.y) return sag(`${name(S.dran)}: ${wer(S.dran).text}`); if (g) return sag(`<b>${R.GAESTE[g.wer].name}:</b> ${R.GAESTE[g.wer].text}`); if (da >= 0) return sag(`${name(da)}: ${wer(da).text}`); if (!S.hand) return sag('Keine Kraft mehr. Tippt auf Fertig.'); sag(GRUND[R.warum(S, x, y)] || GRUND.weit); },
    tat, undo: () => { const z = zurueck.pop(); if (!z) return; S = JSON.parse(z); flug = []; mal(); alleHin(); kameraZiel = blick(); lauf(); sag(anfang()); merk('lauf', S); }, fertig,
  };
  const IMMER = ['menue', 'zu', 'regeln', 'gelesen', 'heim', 'ton', 'ton2', 'neustart', 'huette'];
  let zug = null, geschoben = false;
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-t]'); if (!b || b.disabled) return; if (geschoben) { geschoben = false; return; } Ton.wecke(); const t = b.dataset.t; if (S && !IMMER.includes(t) && blatt.hidden && (laeuft || S.ende)) return;
    if (b.tagName === 'BUTTON' && t !== 'tat' && t !== 'fertig') Ton.spiel('klick'); const k = b.dataset.k; TUT[t](k === undefined ? undefined : isNaN(k) ? k : +k);
  });
  document.addEventListener('pointerdown', (ev) => { geschoben = false; zug = S && ev.target.closest('#berg') ? { y: ev.clientY, k: kamera, id: ev.pointerId } : null; });
  document.addEventListener('pointermove', (ev) => { if (!zug || ev.pointerId !== zug.id) return; const d = ev.clientY - zug.y; if (!geschoben && Math.abs(d) < 9) return; geschoben = true; const r = el.berg.getBoundingClientRect(); kamera = kameraZiel = klemm(zug.k - d * hoehe / r.height); zeichne(); });
  document.addEventListener('pointerup', () => { zug = null; }); document.addEventListener('pointercancel', () => { zug = null; geschoben = false; });
  document.addEventListener('wheel', (ev) => { if (S && blatt.hidden && ev.target.closest('#berg')) { kameraZiel = klemm(kameraZiel + ev.deltaY); lauf(); } }, { passive: true });
  addEventListener('resize', mass);
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, get T() { return T; } };
  huette();
})();
