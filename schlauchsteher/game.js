/* Schlauchsteher: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'];
  const rolle = (id) => R.ROLLEN.find((r) => r.id === id), warte = (ms) => new Promise((f) => setTimeout(f, ms * (window.TEMPO || 1)));
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('schlauchsteher.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('schlauchsteher.' + k) : localStorage.setItem('schlauchsteher.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = lies('buch', { sterne: {}, nacht: {}, stufe: 'normal', kiste: 'jause', rollen: R.ROLLEN.map((r) => r.id), leute: 2, ton: true, gelesen: false });
  Ton.setze(buch.ton);
  const sichern = () => merk('buch', buch), sterne = () => Object.values(buch.sterne).reduce((a, b) => a + b, 0);
  let leute = Bande.players || buch.leute, S = null, alt = [], wahl = [], fest = null, modus = '', laeuft = false, el = {}, text = '', stand = 0;
  /** Allein führt man zwei Leute, sonst jeder einen. */
  const figuren = () => Math.max(2, leute);

  /* ---------- Wache ---------- */
  function wache() {
    S = null; stand++; blatt.hidden = true; const n = figuren(), offen = R.EINSAETZE.findIndex((E) => !buch.sterne[E.id]), bis = offen < 0 ? 99 : offen + 1, lauf = lies('lauf', null);
    const st = (id) => `<span class="sterne">${[1, 2, 3].map((k) => B.zeichen('stern', k <= (buch.sterne[id] || 0) ? 'class="an"' : '')).join('')}</span>`;
    app.innerHTML = `<div class="wache"><div class="kopf"><div class="zeile"><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('pfeil')}</button><span class="platz"></span><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${tonbild()}</button><button class="rund" data-t="regeln" aria-label="Regeln" style="font:400 28px/1 'Passion One'">?</button></div>
      <h1>Schlauchsteher</h1><p style="font-weight:600">Alle zusammen gegen das Feuer.</p>
      ${Bande.players ? '' : `<div class="zahl" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}</div>
      <div class="team ${n < 3 ? 'zwei' : ''}">${buch.rollen.slice(0, n).map((id, i) => `<button data-t="rolle" data-k="${i}" style="--c:${FARBE[i]}">${B.ganz(id, FARBE[i])}<span><b>${rolle(id).name}</b><small>${n < 3 ? rolle(id).text : rolle(id).kurz}</small></span></button>`).join('')}</div>
      <p class="hinweis">${leute === 1 ? 'Allein führst du beide. ' : ''}Antippen wechselt die Figur.</p>
      <div class="liste">${lauf ? `<button class="einsatz neu" data-t="weiter">${hausbild(lauf.E)}<span><b>Weiterspielen</b><small>${lauf.E.name}, ${lauf.fig.length === 2 && lauf.allein ? 'allein' : 'zu ' + ['', '', 'zweit', 'dritt', 'viert', 'fünft', 'sechst'][lauf.fig.length]}</small></span></button>` : ''}
      ${R.EINSAETZE.map((E, i) => { const zu = i > bis; return `<button class="einsatz ${zu ? 'zu' : ''} ${i === offen && !lauf ? 'neu' : ''}" data-t="einsatz" data-k="${i}" ${zu ? 'disabled' : ''}>${hausbild(E)}<span><b>${i + 1}. ${E.name}</b><small>${zu ? 'Kommt, wenn die davor geschafft sind.' : E.text}</small></span>${zu ? '' : st(E.id)}</button>`; }).join('')}
      <button class="einsatz nacht" data-t="nacht">${hausbild(R.nacht(6, 5))}<span><b>Nachtschicht</b><small>Zufällige Häuser, jedes heißer als das davor. Wie weit kommt ihr?</small></span><span class="rekord">${buch.nacht[leute] || 0}<br><small>Rekord</small></span></button></div></div>`;
  }
  const tonbild = () => `<svg viewBox="0 0 24 24" aria-hidden="true">${B.P('M3 9h4l6-5v16l-6-5H3z', '#fff')}${buch.ton ? B.L('M16 9q2 3 0 6M19 6q4 6 0 12', '#fff', 2.4) : B.L('M16 9l5 6M21 9l-5 6', '#fff', 2.4)}</svg>`;
  function hausbild(E) {
    const F = E.plan.length, C = E.plan[0].length, b = 11, h = 9.5, x0 = 32 - C * b / 2, y0 = 56 - F * h; let s = '';
    for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) { const k = E.plan[f][c]; if (k === '.') continue; const x = x0 + c * b, y = y0 + f * h, an = E.feuer.some((q) => q[0] === c && q[1] === F - 1 - f); s += B.B(x - 0.3, y - 0.3, b + 0.6, h + 0.6, E.wand) + B.B(x + 2.3, y + 2, b - 4.6, h - 3.6, an ? '#ff8a2e' : '#24365f'); }
    return `<svg viewBox="0 0 64 60" aria-hidden="true">${B.B(0, 56, 64, 4, '#39415a')}${B.P(`M${x0 - 3} ${y0}L${x0 + 5} ${y0 - 8}H${x0 + C * b - 5}L${x0 + C * b + 3} ${y0}Z`, '#a33b3a')}${s}</svg>`;
  }

  /* ---------- Blätter ---------- */
  function zeig(html) { blatt.innerHTML = `<div>${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  const oben = (h, p = '') => `<div class="oben"><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div><div class="streif"></div>`;
  const punkt = (z, t) => `<div class="punkt">${z}<span>${t}</span></div>`;
  const NEUES = {
    gas: ['gas', 'Die Gasflasche explodiert, sobald ihr Zimmer im Vollbrand steht.'], aquarium: ['aquarium', 'Im Vollbrand platzt das Aquarium und löscht rundherum mit.'],
    feuerwerk: ['feuerwerk', 'Feuerwerk zündet im Vollbrand Zimmer im ganzen Haus an.'], wind: ['', 'Der Wind treibt das Feuer nach rechts.'], zu: ['', 'Verschlossene Türen gehen nur mit einem Griff auf.'],
  };
  let vor = null;
  function briefing(E) {
    vor = E; const n = R.KISTE.filter((k) => sterne() >= k.ab), k = n.find((x) => x.id === buch.kiste) || n[0]; buch.kiste = k.id;
    const ziel = E.ziel === 'loeschen' ? 'Löscht jedes Feuer im Haus.' : E.ziel === 'halten' ? `Haltet ${E.dauer} Züge durch, dann ist die Verstärkung da.` : `Bringt alle ${E.leute.length} Leute heraus oder löscht das Feuer ganz.`;
    const grenze = `Verloren ist es ab ${E.ruinen} ausgebrannten Zimmern${E.leute.length ? ` oder wenn ${E.spital ? `mehr als ${E.spital === 1 ? 'einer' : 'zwei'}` : 'jemand'} ins Spital muss` : ''}.`;
    const extra = E.neu ? [E.neu] : E.nacht ? [/G/.test(E.plan) && 'gas', /F/.test(E.plan) && 'feuerwerk', /A/.test(E.plan) && 'aquarium', E.zu.length && 'zu'].filter(Boolean) : [];
    const eigen = [...new Set(E.leute.map((l) => l[0]))].filter((t) => R.LEUTE[t].text);
    const wind = E.wind ? punkt(B.zeichen('zurueck', E.wind > 0 ? 'style="transform:scaleX(-1)"' : ''), `Der Wind treibt das Feuer nach ${E.wind > 0 ? 'rechts' : 'links'}.`) : '';
    zeig(oben(E.name, `${E.ort}. ${E.text}`) + `<div class="innen"><div class="punkte2">${punkt(B.zeichen(E.ziel === 'loeschen' ? 'wasser' : E.ziel === 'halten' ? 'flamme' : 'griff'), `<b>${ziel}</b> ${grenze}`)}
      ${extra.filter((x) => x !== 'wind').map((x) => punkt(x === 'zu' ? B.zeichen('auf') : `<svg viewBox="0 0 100 84">${B.raum(NEUES[x][0])}</svg>`, NEUES[x][1])).join('')}${wind}${eigen.map((t) => punkt(B.bewohnerbild(t), `${R.LEUTE[t].name} ${R.LEUTE[t].text}.`)).join('')}</div>
      <div><p class="titelchen">Wie heiß soll es sein?</p><div class="stufen">${Object.entries(R.STUFEN).map(([id, s]) => `<button data-t="stufe" data-k="${id}" aria-pressed="${id === buch.stufe}">${s.name}</button>`).join('')}</div></div>
      <div><p class="titelchen">Was kommt in die Kiste?</p><div class="stufen">${R.KISTE.map((x) => `<button data-t="packe" data-k="${x.id}" aria-pressed="${x.id === buch.kiste}" ${sterne() < x.ab ? 'disabled' : ''}>${x.name === 'Hubschrauber' ? 'Heli' : x.name}${sterne() < x.ab ? `<br>ab ${x.ab} ★` : ''}</button>`).join('')}</div><small>${k.text} Einmal je Einsatz.</small></div>
      <button class="gross los" data-t="los">Ausrücken</button><button class="gross leise" data-t="zu">Zurück</button></div>`);
  }
  function regeln() {
    zeig(oben('So geht’s') + `<div class="innen"><div class="punkte2">
      ${punkt(B.zeichen('schritt'), '<b>Reihum würfelt ihr</b> und tippt dann im Haus an, was ihr tun wollt. Ein Schritt bringt euch ins nächste Zimmer. Hinauf geht es nur über Treppe und Drehleiter.')}
      ${punkt(B.zeichen('wasser'), '<b>Wasser</b> macht das Feuer im eigenen oder einem Zimmer daneben kleiner. Nasse Zimmer halten den nächsten Angriff aus.')}
      ${punkt(B.zeichen('griff'), '<b>Griff</b> hebt jemanden hoch oder öffnet Türen. An Kollegen daneben gebt ihr Leute gratis weiter.')}
      ${punkt(B.zeichen('sprung'), '<b>Springen:</b> Einer steht oben beim Bewohner, ein Kollege unten auf der Straße in derselben Spalte. Mehr Leute unten fangen besser.')}
      ${punkt(B.zeichen('flamme'), '<b>Jede Flamme</b> auf den Würfeln füttert das Feuer. Nochmal würfeln dürft ihr zweimal, aber Flammen bleiben liegen.')}
      ${punkt(`<svg viewBox="-13 -13 26 26">${warnung()}</svg>`, '<b>Das Rufzeichen</b> zeigt, wo das Feuer nach diesem Zug sicher zuschlägt.')}
      ${punkt('<span style="font:400 22px/1 \'Passion One\';white-space:nowrap">2 = 1</span>', 'Zwei gleiche Würfel ersetzen jeden anderen. Einen übrigen Würfel bekommt der Nächste.')}
      ${punkt(`<svg viewBox="0 0 100 84">${B.ruine()}</svg>`, 'Trifft es ein Zimmer im Vollbrand noch einmal, brennt es aus und steckt die Nachbarn an.')}</div>
      <button class="gross los" data-t="gelesen">Alles klar</button></div>`);
  }
  const menue = () => zeig(oben('Pause', S.E.name) + `<div class="innen"><button class="gross los" data-t="zu">Weiter</button><button class="gross leise" data-t="regeln">Regeln</button><button class="gross leise" data-t="ton2">Ton ist ${buch.ton ? 'an' : 'aus'}</button><button class="gross leise" data-t="neustart">Einsatz neu starten</button><button class="gross leise" data-t="wache">Zur Wache</button><button class="gross leise" data-t="heim">Zur Spielauswahl</button></div>`);
  function schluss() {
    const e = S.ende, n = R.zahl(S), E = S.E, next = R.EINSAETZE[R.EINSAETZE.findIndex((x) => x.id === E.id) + 1];
    const was = e.sieg ? [E.leute.length ? (n.spital ? `${n.raus} von ${E.leute.length} Leuten sind draußen.` : `Alle ${E.leute.length} Leute sind draußen.`) : 'Das Feuer ist aus.', n.ruinen ? `${n.ruinen} Zimmer ${n.ruinen === 1 ? 'ist' : 'sind'} ausgebrannt.` : 'Kein Zimmer ist ausgebrannt.'].join(' ')
      : e.grund === 'spital' ? 'Zu viele mussten ins Spital. Holt zuerst die mit wenig Puste.' : 'Das Haus ist nicht mehr zu halten. Löscht zuerst dort, wo das Rufzeichen steht.';
    zeig(oben(e.sieg ? 'Einsatz geschafft!' : 'Abrücken!', was) + `<div class="innen">${e.sieg ? `<div class="gewonnen">${[1, 2, 3].map((k) => B.zeichen('stern', k <= e.sterne ? 'class="an"' : '')).join('')}</div>` : ''}<div class="gruppe">${S.fig.map((f, i) => B.ganz(f.rolle, FARBE[i])).join('')}</div>
      ${E.nacht ? `<p style="text-align:center;font-weight:600">${e.sieg ? `${E.nacht} ${E.nacht === 1 ? 'Einsatz' : 'Einsätze'} geschafft.` : `Nachtschicht vorbei nach ${E.nacht - 1} ${E.nacht === 2 ? 'Einsatz' : 'Einsätzen'}.`} Rekord: ${buch.nacht[leute] || 0}</p>` : e.sieg && e.sterne < 3 ? `<p style="font-size:14px;text-align:center">Drei Sterne gibt es, wenn niemand ins Spital muss und höchstens ein Zimmer ausbrennt.</p>` : ''}
      ${e.sieg ? (E.nacht ? '<button class="gross los" data-t="naechste">Nächster Einsatz</button>' : next ? '<button class="gross los" data-t="naechster">Nächster Einsatz</button>' : '') : `<button class="gross los" data-t="${E.nacht ? 'nacht' : 'neustart'}">Nochmal</button>`}<button class="gross leise" data-t="wache">Zur Wache</button></div>`);
  }

  /* ---------- Einsatz ---------- */
  function los(E) {
    S = R.neu(E, buch.rollen.slice(0, figuren()), { stufe: buch.stufe, kiste: buch.kiste }); S.allein = leute === 1; aufbau(); Ton.spiel('alarm'); sag(anfang()); merk('lauf', S); sichern();
  }
  function aufbau() {
    stand++; alt = []; wahl = []; fest = null; modus = ''; laeuft = false; blatt.hidden = true; const m = B.mass(S);
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="menue" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div id="lage"></div>
      <div id="brett"><svg viewBox="0 0 ${m.w} ${m.h}" preserveAspectRatio="xMidYMax meet"><g id="alles"><g>${B.haus(S)}</g><g id="z"></g><g>${B.waende(S)}</g><g id="wagen"></g><g id="wes"></g><g id="chips"></g><g id="luft"></g><g id="tipp"></g></g></svg></div>
      <div id="tafel"><div id="ansage" role="status"></div><div id="wuerfel"></div><div id="knopf"></div></div></div>`;
    el = { z: $('#z'), wes: $('#wes'), chips: $('#chips'), tipp: $('#tipp'), wagen: $('#wagen'), luft: $('#luft') };
    el.z.innerHTML = S.zimmer.map((z, p) => { if (!z) return ''; const o = B.ort(S, p); return `<g transform="translate(${o.x} ${o.y})" clip-path="inset(0)"><g id="r${p}"></g><g id="n${p}"></g><g id="f${p}"></g><g id="d${p}"></g></g>`; }).join('');
    el.wes.innerHTML = S.leute.map((b) => `<g class="wesen" id="b${b.id}"><g class="hops">${B.BEW[b.typ]()}</g><g class="puste"></g></g>`).join('') + S.fig.map((f, i) => `<g class="wesen" id="m${i}"><ellipse class="ring" rx="17" ry="5" cy="1"/><g class="hops">${B.FIG[f.rolle](FARBE[i])}</g></g>`).join('');
    el.tipp.innerHTML = S.zimmer.map((z, p) => { if (!z && p >= S.C) return ''; const o = B.ort(S, p); return `<rect class="tipp" data-t="ort" data-k="${p}" x="${o.x}" y="${o.y + (p < S.C ? 4 : 0)}" width="100" height="${p < S.C ? 62 : 84}"/>`; }).join('');
    el.cache = {}; mal();
  }
  const setz = (id, wert, html) => { if (el.cache[id] === wert) return false; const neu = id in el.cache; el.cache[id] = wert; const g = document.getElementById(id); g.innerHTML = html(); if (neu) { g.classList.remove('auf'); void g.getBoundingClientRect(); g.classList.add('auf'); } return true; };
  const warnung = () => `${B.P('M0-12L12 10H-12Z', '#ffe14d', 'stroke="#2b1145" stroke-width="2.500" stroke-linejoin="round"')}${B.L('M0-4V3', '#2b1145', 3)}${B.K(0, 7, 1.8, '#2b1145')}`;
  const wer = (i) => rolle(S.fig[i].rolle).name, blei = (i) => ({ c: FARBE[i], auf: AUF[i] });
  const anfang = () => { const g = S.gabe.length; return `${wer(S.dran)} ist dran${S.allein ? '' : ' (' + Bande.names[S.dran] + ')'}.${g ? ` ${g > 1 ? 'Zwei Würfel sind' : 'Ein Würfel ist'} schon da.` : S.zug === 1 ? ' Das Feuer wartet nicht.' : ''}`; };
  const sag = (t) => { text = t; const a = $('#ansage'); if (a) a.textContent = t; };

  function plaetze() {
    const o = {}, dazu = (p, id, i) => (o[p] = o[p] || []).push([id, i]);
    S.leute.forEach((b) => { if (b.wo === 'drin' && b.trag < 0) dazu(b.p, 'b' + b.id); }); S.fig.forEach((f, i) => dazu(f.p, 'm' + i));
    const pos = {}; Object.entries(o).forEach(([p, l]) => {
      p = +p; const q = B.ort(S, p), n = l.length, str = p < S.C, s = n > 4 ? 0.76 : n > 3 ? 0.88 : 1, d = Math.min(30, 74 / Math.max(1, n - 1)), mx = q.x + (str && p === S.leiter ? 54 : 52);
      l.forEach(([id], i) => { pos[id] = [mx + (i - (n - 1) / 2) * d, q.y + (str ? 56 - (n > 3 && i % 2 ? 7 : 0) : 79 - (n > 3 && i % 2 ? 5 : 0)), s]; });
    }); return pos;
  }
  function mal() {
    const n = R.zahl(S), F = blei(S.dran), st = $('.spiel').style; st.setProperty('--c', F.c); st.setProperty('--auf', F.auf);
    st.setProperty('--glut', Math.min(0.62, S.zimmer.reduce((a, z) => a + (z ? z.feuer : 0), 0) * 0.045));
    $('#leute').innerHTML = S.fig.map((f, i) => `<button class="wer ${i === S.dran ? 'dran' : ''}" style="--c:${FARBE[i]}" data-t="wer" data-k="${i}" aria-label="${rolle(f.rolle).name}">${B.kopfbild(f.rolle, FARBE[i])}</button>`).join('');
    $('#lage').innerHTML = `<div>${S.leute.map((b) => `<span class="kopfchen ${b.wo}" role="img" aria-label="${R.LEUTE[b.typ].name}: ${{ drin: 'im Haus', raus: 'gerettet', spital: 'im Spital' }[b.wo]}">${B.bewohnerbild(b.typ)}${b.wo === 'drin' ? '' : `<i><svg viewBox="0 0 24 24">${b.wo === 'raus' ? B.L('M5 12l5 6L20 6', '#fff', 4) : B.L('M12 4v16M4 12h16', '#f23d3d', 6)}</svg></i>`}</span>`).join('') || 'Alles löschen'}</div>
      ${S.E.ziel === 'halten' ? `<div>Noch ${n.rest} Züge</div>` : S.E.wind ? `<div>Wind ${S.E.wind > 0 ? '→' : '←'}</div>` : ''}<div role="img" aria-label="${n.ruinen} von ${S.E.ruinen} Zimmern ausgebrannt">Haus&nbsp;${Array.from({ length: S.E.ruinen }, (_, i) => `<i class="stein ${i >= S.E.ruinen - n.ruinen ? 'weg' : ''}"></i>`).join('')}</div>`;
    S.zimmer.forEach((z, p) => {
      if (!z) return; setz('r' + p, z.ruine ? 'ruine' : z.art, () => (z.ruine ? B.ruine() : B.raum(z.art))); setz('n' + p, z.nass, () => (z.nass ? B.nass() : ''));
      setz('f' + p, z.feuer, () => B.feuer(z.feuer)); setz('d' + p, z.zu, () => (z.zu ? B.tuer() : ''));
    });
    if (el.cache.leiter !== S.leiter) { el.cache.leiter = S.leiter; const o = B.ort(S, S.leiter); el.wagen.innerHTML = B.wagen(S) + `<g transform="translate(${o.x + 4} ${o.y + 10}) scale(.92)">${B.auto()}</g>`; }
    const pos = plaetze();
    S.fig.forEach((f, i) => { const [x, y, s] = pos['m' + i], g = $('#m' + i); g.style.transform = `translate(${x}px, ${y}px) scale(${s})`; g.classList.toggle('dran', i === S.dran && !laeuft); g.querySelector('.ring').style.display = i === S.dran ? '' : 'none'; });
    S.leute.forEach((b) => {
      const g = $('#b' + b.id); if (b.wo !== 'drin') { if (!b.zeigt) g.style.display = 'none'; return; } g.style.display = '';
      if (b.trag >= 0) { const [x, y, s] = pos['m' + b.trag]; g.style.transform = `translate(${x + 13 * s}px, ${y - 20 * s}px) scale(${0.72 * s}) rotate(18deg)`; g.querySelector('.puste').innerHTML = ''; el.wes.append(g); }
      else { const [x, y, s] = pos['b' + b.id], max = R.LEUTE[b.typ].puste, h = { katze: -40, kind: -43, saenger: -57 }[b.typ] || -53; g.style.transform = `translate(${x}px, ${y}px) scale(${s})`; g.querySelector('.puste').innerHTML = Array.from({ length: max }, (_, i) => B.K((i - (max - 1) / 2) * 7.5, h, 3.2, i < b.puste ? '#5fe0ff' : '#2b114566', 'stroke="#2b1145" stroke-width="1.200"')).join(''); }
    });
    if (laeuft) { el.chips.innerHTML = ''; knoepfe(); return; }
    /* Was geht wo: Zeichen in den Zimmern */
    let c = ''; const zug = R.zuege(S), je = {}; zug.forEach((a) => (je[a.p] = je[a.p] || []).push(a));
    S.ziele.forEach((p) => { if (S.zimmer[p] && !S.zimmer[p].ruine) { const o = B.ort(S, p); c += `<g transform="translate(${o.x + 84} ${o.y + 17})"><g class="ziel">${warnung()}</g></g>`; } });
    if (modus === 'kiste') R.kisteZiele(S).forEach((k) => { const o = B.ort(S, S.kiste === 'heli' ? S.leute[k].p : k); c += `<rect class="wahl fest" x="${o.x + 4}" y="${o.y + 4}" width="92" height="76" rx="6"/>`; });
    else if (!modus) Object.entries(je).forEach(([p, l]) => {
      p = +p; const o = B.ort(S, p), str = p < S.C, arten = [...new Map(l.map((a) => [a.t, a])).values()];
      if (fest === p) c += `<rect class="wahl fest" x="${o.x + 4}" y="${o.y + (str ? 6 : 4)}" width="92" height="${str ? 56 : 76}" rx="6"/>`;
      arten.forEach((a, i) => { const x = o.x + 15 + i * 23, y = o.y + (str ? 17 : 16); c += `<g transform="translate(${x} ${y})" opacity="${a.w.length > a.n ? 0.8 : 1}">${B.K(0, 0, 11.5, '#fff', 'stroke="#2b1145" stroke-width="1.600"')}<g transform="translate(-8 -8) scale(.67)">${B.ZEICHEN[ZEI[a.t]]}</g></g>`; });
    });
    el.chips.innerHTML = c; knoepfe();
  }
  const ZEI = { geh: 'schritt', spritz: 'wasser', nimm: 'griff', auf: 'auf', spring: 'sprung', gib: 'gib', ab: 'ab', leiter: 'leiter' };
  function was(a) {
    const n = a.b === undefined ? '' : R.LEUTE[S.leute[a.b].typ].name.split(' ').pop();
    return { geh: 'Hingehen', spritz: S.zimmer[a.p] && S.zimmer[a.p].feuer ? 'Löschen' : 'Nass machen', nimm: `${n} holen`, auf: 'Tür auf', spring: `${n} springt: ${a.chance} %`, gib: a.an === undefined ? '' : `An ${wer(a.an).split(/[- ]/).pop()}`, ab: 'Absetzen', leiter: 'Leiter hierher' }[a.t];
  }
  function knoepfe() {
    const w = $('#wuerfel'), k = $('#knopf'), roll = el.roll || []; el.roll = null;
    w.innerHTML = S.geworfen ? S.w.map((x, i) => `<button class="w ${x.weg ? 'weg' : ''} ${x.s === 'flamme' ? 'f' : ''} ${x.geschenkt ? 'gabe' : ''} ${wahl.includes(i) ? 'an' : ''} ${roll.includes(i) ? 'roll' : ''}" style="animation-delay:${roll.indexOf(i) * 40}ms" data-t="w" data-k="${i}" aria-label="${{ schritt: 'Schritt', wasser: 'Wasser', griff: 'Griff', flamme: 'Flamme' }[x.s]}" ${x.weg || x.s === 'flamme' || laeuft ? 'disabled' : ''}>${B.zeichen(x.s)}</button>`).join('')
      : S.gabe.map((s) => `<span class="w gabe">${B.zeichen(s)}</span>`).join('') + '<span class="w leer"></span>'.repeat(R.WUERFEL);
    if (laeuft || S.ende) { k.innerHTML = ''; return; }
    const z = `<button class="klein" data-t="undo" aria-label="Letzte Aktion zurück" ${alt.length ? '' : 'disabled'}>${B.zeichen('zurueck')}</button>`, x = `<button class="klein" data-t="abbruch" aria-label="Abbrechen">${B.zeichen('x')}</button>`;
    const kiste = S.kiste && (S.kiste !== 'jause' || S.geworfen) && R.kisteZiele(S).length ? `<button class="klein" data-t="kiste" aria-label="Kiste: ${R.KISTE.find((q) => q.id === S.kiste).name}">${B.zeichen('kiste')}</button>` : '';
    if (modus === 'kiste') k.innerHTML = x + (S.kiste === 'jause' || S.kiste === 'megafon' ? `<button class="gross" data-t="kisteja">${R.KISTE.find((q) => q.id === S.kiste).name} benutzen</button>` : '');
    else if (modus === 'gabe') k.innerHTML = x + `<button class="gross" data-t="gabefertig">${wahl.length ? 'Weitergeben' : 'Nichts weitergeben'}</button>`;
    else if (!S.geworfen) k.innerHTML = kiste + '<button class="gross" data-t="wirf">Würfeln</button>';
    else if (fest !== null) k.innerHTML = x + optionen().map((a, i) => `<button class="gross wahlk" data-t="tu" data-k="${i}"><span>${a.w.length ? a.w.map((q) => B.zeichen(S.w[q].s)).join('') : B.zeichen(ZEI[a.t])}</span>${was(a)}</button>`).join('');
    else { const frei = R.frei(S).length, n = wahl.length || frei; k.innerHTML = z + kiste + `<button class="gross leise noch" data-t="nochmal" ${S.nochmal && frei ? '' : 'disabled'}><span>${wahl.length ? n : 'Alle'} nochmal<span class="punkte" style="justify-content:center;margin-top:4px">${[0, 1].map((i) => `<i class="${i < S.nochmal ? '' : 'weg'}"></i>`).join('')}</span></span></button><button class="gross" data-t="fertig">Fertig</button>`; }
  }
  const optionen = () => R.zuege(S).filter((a) => a.p === fest);

  /* ---------- Vorgänge zeigen ---------- */
  const mitte = (p) => { const o = B.ort(S, p); return [o.x + 50, o.y + (p < S.C ? 30 : 48)]; };
  const NS = 'http://www.w3.org/2000/svg';
  function teilchen(n, html, bilder, ms) { for (let i = 0; i < n; i++) { const g = document.createElementNS(NS, 'g'); g.innerHTML = html(i); el.luft.append(g); g.animate(bilder(i), { duration: ms(i)[0], delay: ms(i)[1], fill: 'both', easing: 'ease-out' }).onfinish = () => g.remove(); } }
  function strahl(i, p) {
    const f = S.fig[i], a = mitte(f.p), b = mitte(p), nah = f.p === p, r = () => Math.random() - 0.5;
    teilchen(26, (k) => B.K(0, 0, 3 + (k % 3) * 1.4, k % 3 ? '#39b9e0' : '#d8f5ff'), () => { const x = b[0] + r() * 70, y = b[1] + r() * 44; return [{ transform: `translate(${a[0]}px,${a[1]}px) scale(.5)`, opacity: 1 }, { transform: `translate(${(a[0] + x) / 2}px,${(a[1] + y) / 2 - (nah ? 6 : 22)}px)`, opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(1.500)`, opacity: 0 }]; }, (k) => [360, k * 13]);
  }
  const knall = (p, farben) => { const m = mitte(p); teilchen(22, (k) => B.K(0, 0, 3 + (k % 4) * 2, farben[k % farben.length]), (k) => { const w = k * 0.7, d = 40 + (k % 5) * 22; return [{ transform: `translate(${m[0]}px,${m[1]}px)`, opacity: 1 }, { transform: `translate(${m[0] + Math.cos(w) * d}px,${m[1] + Math.sin(w) * d}px) scale(.3)`, opacity: 0 }]; }, () => [620, 0]); };
  const ruck = () => { const a = $('#alles'); a.classList.remove('wackel'); void a.getBoundingClientRect(); a.classList.add('wackel'); };
  const name = (b) => R.LEUTE[S.leute[b].typ].name;
  const RAUM = { treppe: 'Treppenhaus', kueche: 'Küche', bad: 'Bad', schlaf: 'Schlafzimmer', wohn: 'Wohnzimmer', kinder: 'Kinderzimmer', buero: 'Büro', lager: 'Lager', musik: 'Musikzimmer', gas: 'Gasküche', feuerwerk: 'Feuerwerkslager', aquarium: 'Aquarium', leer: 'Aquarium' };

  /** Zeigt Vorgänge der Reihe nach. vorher ist der Spielstand davor: daraus wächst das Bild Schritt für Schritt. */
  async function zeige(ev, vorher, fertig) {
    const jetzt = stand, danach = S; laeuft = true; S = vorher; const neu = () => jetzt === stand;
    for (const e of ev) {
      const z = e.p === undefined ? null : S.zimmer[e.p], b = e.b === undefined ? null : S.leute[e.b]; let ms = 0;
      if (e.e === 'geh') { S.fig[e.i].p = e.p; S.leute.forEach((x) => { if (x.trag === e.i) x.p = e.p; }); Ton.spiel('schritt'); ms = 230; }
      else if (e.e === 'spritz') { strahl(e.i, e.p); Ton.spiel('wasser'); await warte(360); if (!neu()) return; z.feuer = e.feuer; z.nass = !e.feuer; if (!e.feuer) Ton.spiel('zisch'); ms = 160; }
      else if (e.e === 'auf') { z.zu = false; Ton.spiel('griff'); ms = 200; }
      else if (e.e === 'nimm') { b.trag = S.dran; Ton.spiel('griff'); ms = 260; } else if (e.e === 'ab') { b.trag = -1; Ton.spiel('griff'); ms = 260; }
      else if (e.e === 'gib') { b.trag = e.an; b.p = S.fig[e.an].p; Ton.spiel('griff'); ms = 330; } else if (e.e === 'leiter') { S.leiter = e.p; Ton.spiel('griff'); ms = 250; }
      else if (e.e === 'spring') {
        sag(`${name(e.b)} springt …`); mal(); const g = $('#b' + e.b), u = mitte(e.p % S.C), o = mitte(e.p); g.querySelector('.puste').innerHTML = ''; Ton.spiel('sprung');
        g.animate([{ transform: `translate(${o[0]}px,${o[1] + 20}px)` }, { transform: `translate(${o[0]}px,${o[1] - 26}px) rotate(20deg)`, offset: 0.22 }, { transform: `translate(${u[0]}px,${u[1] + 8}px) rotate(${e.gut ? 360 : 200}deg)`, offset: 0.72, easing: 'ease-out' }, { transform: e.gut ? `translate(${u[0] + 12}px,${u[1] - 26}px) rotate(360deg)` : `translate(${u[0] + 34}px,${u[1] + 20}px) rotate(265deg)` }], { duration: 950 * (window.TEMPO || 1), easing: 'ease-in' });
        await warte(930); if (!neu()) return; b.p = e.p % S.C;
      } else if (e.e === 'raus') { b.wo = 'raus'; b.trag = -1; Ton.spiel('gerettet'); knall(b.p, ['#8df0b0', '#fff', '#ffe14d']); sag(`${name(e.b)} ist in Sicherheit!`); ms = 480; }
      else if (e.e === 'spital') { b.wo = 'spital'; b.trag = -1; Ton.spiel('autsch'); sag(`${name(e.b)} muss ins Spital.`); ms = 900; }
      else if (e.e === 'kiste') { if (e.k === 'schaum') { S.zimmer[e.ziel].feuer = 0; S.zimmer[e.ziel].nass = true; knall(e.ziel, ['#fff', '#d8f5ff']); Ton.spiel('zisch'); ms = 500; } if (e.k === 'megafon') { S.leute.forEach((x) => { x.puste = R.LEUTE[x.typ].puste; }); sag('„Fenster auf und durchatmen!“'); Ton.spiel('alarm'); ms = 700; } }
      else if (e.e === 'gabe') { sag(`${e.w.length > 1 ? 'Zwei Würfel gehen' : 'Ein Würfel geht'} an ${wer((S.dran + 1) % S.fig.length)}.`); S.gabe = []; ms = 420; }
      else if (e.e === 'feuer') { z.feuer = e.feuer; Ton.spiel('feuer'); sag(e.feuer === 1 ? `Es brennt jetzt auch hier: ${RAUM[z.art]}.` : e.feuer === 2 ? `Das Feuer wächst: ${RAUM[z.art]}.` : `Vollbrand: ${RAUM[z.art]}!`); if (e.feuer === 3) ruck(); ms = 620; }
      else if (e.e === 'zisch') { z.nass = false; Ton.spiel('zisch'); knall(e.p, ['#d8f5ff', '#fff']); sag('Zisch! Das nasse Zimmer hält.'); ms = 620; }
      else if (e.e === 'ruine') { z.ruine = true; z.feuer = 0; z.nass = z.zu = false; Ton.spiel(e.wie === 'feuerwerk' ? 'rakete' : 'ruine'); knall(e.p, e.wie === 'feuerwerk' ? ['#ff7ac8', '#ffe14d', '#7deaf0', '#fff'] : ['#ff6a1f', '#ffb52e', '#1c1626']); ruck(); sag(e.wie === 'gas' ? 'Die Gasflasche fliegt in die Luft!' : e.wie === 'feuerwerk' ? 'Prosit Neujahr! Raketen im ganzen Haus.' : `Ausgebrannt: ${RAUM[z.art]}. Es springt über!`); ms = 900; }
      else if (e.e === 'aquarium') { z.art = 'leer'; z.feuer = 0; R.neben(S, e.p).forEach((q) => { const y = S.zimmer[q]; if (!y.ruine) { y.feuer = Math.max(0, y.feuer - 2); y.nass = !y.feuer; } }); Ton.spiel('wasser'); knall(e.p, ['#39b9e0', '#d8f5ff', '#ff8a3c']); ruck(); sag('Das Aquarium platzt und löscht mit!'); ms = 1000; }
      else if (e.e === 'hinaus') { S.leute.forEach((x) => { if (x.trag === e.i) x.trag = -1; }); S.fig[e.i].p = e.p; Ton.spiel('autsch'); sag(`${wer(e.i)} muss raus, zu heiß!`); ms = 700; }
      else if (e.e === 'lauf') { b.p = e.p; Ton.spiel('schritt'); sag(`${name(e.b)} flitzt davon.`); ms = 480; }
      else if (e.e === 'puste') { b.puste = e.puste; sag(e.puste ? `${name(e.b)} hustet. Noch ${e.puste} Puste.` : `${name(e.b)} bekommt keine Luft mehr.`); ms = 520; }
      mal(); if (ms) await warte(ms); if (!neu()) return;
    }
    S = danach; laeuft = false; if (fertig) fertig(); mal(); if (S.ende) ende();
  }
  function ende() {
    merk('lauf', null); const e = S.ende, E = S.E; laeuft = true; $('#knopf').innerHTML = '';
    if (e.sieg) {
      if (E.nacht) buch.nacht[leute] = Math.max(buch.nacht[leute] || 0, E.nacht); else buch.sterne[E.id] = Math.max(buch.sterne[E.id] || 0, e.sterne);
      for (let i = 0; i < leute; i++) Bande.win(i); sag('Geschafft!');
    } else sag('Alle raus hier!');
    sichern(); Ton.spiel(e.sieg ? 'sieg' : 'aus'); const j = stand; warte(1100).then(() => { if (j === stand) schluss(); });
  }
  const kopie = () => JSON.parse(JSON.stringify(S));
  function tu(a) {
    const vor2 = kopie(); if (a.t === 'spring') alt = []; else alt.push(vor2); fest = null; wahl = [];
    const v = kopie(), ev = R.mach(S, a); v.w = S.w; if (!S.ende) merk('lauf', S); zeige(ev, v, () => sag(rat()));
  }
  function rat() {
    if (S.ende) return text; const z = R.zuege(S), f = R.frei(S).length, l = R.last(S, S.dran);
    if (!f) return S.w.some((x) => x.s === 'flamme') ? 'Alle Würfel sind weg. Danach ist das Feuer dran.' : 'Alle Würfel sind weg. Bereit?';
    if (l) return `${R.LEUTE[S.leute[l.id].typ].name} ist auf dem Arm. Ab auf die Straße!`;
    if (z.some((a) => a.t === 'nimm')) return 'Hier wartet jemand. Tipp das Zimmer an.';
    return z.length ? (S.nochmal ? 'Tipp ein Zimmer an. Würfel antippen heißt: nochmal würfeln.' : 'Tipp ein Zimmer an. Nochmal würfeln geht nicht mehr.') : S.nochmal ? 'Hier geht gerade nichts. Nochmal würfeln?' : 'Hier geht nichts mehr.';
  }
  function geworfen(ev) {
    alt = []; wahl = []; fest = null; el.roll = ev.filter((e) => e.e === 'wurf').flatMap((e) => e.w); Ton.spiel('wurf'); merk('lauf', S);
    const n = S.w.filter((x) => x.s === 'flamme').length; sag(n > 2 ? `${n} Flammen! Das wird heiß.` : rat()); mal();
  }
  function beenden(l) {
    modus = ''; wahl = []; alt = []; fest = null; const v = kopie(), ev = R.fertig(S, l); v.ziele = []; v.w.forEach((x) => { x.weg = x.weg || x.s !== 'flamme'; }); if (!S.ende) merk('lauf', S); const naechst = S;
    zeige(ev, v, () => { if (!naechst.ende) sag(anfang()); });
  }

  /* ---------- Eingaben ---------- */
  const TU = {
    heim() { Bande.home(); }, ton() { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); wache(); }, ton2() { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); menue(); },
    regeln, zu() { blatt.hidden = true; }, gelesen() { buch.gelesen = true; sichern(); blatt.hidden = true; if (vor && !S) briefing(vor); }, menue, wache,
    leute(k) { leute = buch.leute = +k; sichern(); wache(); },
    rolle(k) { const i = +k, n = figuren(), r = buch.rollen, y = $('.wache').scrollTop; if (n < 6) { r.push(...r.splice(i, 1)); const x = r.splice(n - 1, 1)[0]; r.splice(i, 0, x); } else { const j = (i + 1) % 6; [r[i], r[j]] = [r[j], r[i]]; } Ton.spiel('klick'); sichern(); wache(); $('.wache').scrollTop = y; },
    einsatz(k) { const E = R.EINSAETZE[k]; vor = E; if (!buch.gelesen) regeln(); else briefing(E); }, nacht() { const E = R.nacht(1, (Math.random() * 1e9) | 0); vor = E; S = null; if (!buch.gelesen) regeln(); else briefing(E); },
    stufe(k) { buch.stufe = k; briefing(vor); }, packe(k) { buch.kiste = k; briefing(vor); }, los() { los(vor); },
    weiter() { const l = lies('lauf', null); if (!l) return wache(); S = l; leute = l.allein ? 1 : l.fig.length; aufbau(); sag(S.geworfen ? rat() : anfang()); mal(); },
    neustart() { const E = S.E; buch.stufe = S.stufe; los(E); }, naechster() { const E = R.EINSAETZE[R.EINSAETZE.findIndex((x) => x.id === S.E.id) + 1]; wache(); briefing(E); }, naechste() { los(R.nacht(S.E.nacht + 1, (Math.random() * 1e9) | 0)); },
    wer(k) { const f = S.fig[k], r = rolle(f.rolle); if (!laeuft) sag(`${r.name}${S.allein ? '' : ` (${Bande.names[k]})`}: ${r.text}`); },
    wirf() { geworfen(R.wirf(S, [])); }, nochmal() { geworfen(R.wirf(S, wahl.length ? wahl : R.frei(S))); },
    w(k) { k = +k; const max = modus === 'gabe' ? (S.fig[S.dran].rolle === 'chef' ? 2 : 1) : 9; wahl = wahl.includes(k) ? wahl.filter((x) => x !== k) : [...wahl, k].slice(-max); fest = null; Ton.spiel('klick'); mal(); },
    undo() { S = alt.pop(); fest = null; wahl = []; merk('lauf', S); sag(rat()); mal(); }, abbruch() { fest = null; modus = ''; wahl = []; sag(S.geworfen ? rat() : anfang()); mal(); },
    fertig() { if (!R.frei(S).length) return beenden([]); modus = 'gabe'; wahl = []; fest = null; sag(`${S.fig[S.dran].rolle === 'chef' ? 'Welche zwei Würfel bekommt' : 'Welchen Würfel bekommt'} ${wer((S.dran + 1) % S.fig.length)}?`); mal(); }, gabefertig() { beenden(wahl); },
    kiste() { modus = 'kiste'; fest = null; const k = R.KISTE.find((q) => q.id === S.kiste); sag(`${k.name}: ${k.text}`); mal(); }, kisteja() { kisteAuf(0); },
    tu(k) { tu(optionen()[k]); },
    ort(k) {
      const p = +k; if (laeuft || S.ende || modus === 'gabe') return; if (modus === 'kiste') { const z = R.kisteZiele(S), x = S.kiste === 'heli' ? z.find((b) => S.leute[b].p === p) : z.find((q) => q === p); if (x !== undefined && S.kiste !== 'jause' && S.kiste !== 'megafon') kisteAuf(x); return; }
      if (!S.geworfen) return sag('Zuerst würfeln!'); const l = R.zuege(S).filter((a) => a.p === p);
      if (!l.length) { fest = null; sag(warum(p)); return mal(); }
      if (l.length === 1 && l[0].t !== 'spring' && l[0].w.length <= l[0].n) return tu(l[0]);
      fest = p; wahl = []; sag(l.some((a) => a.w.length > a.n) ? 'Was tun? Zwei gleiche Würfel zählen als einer.' : 'Was willst du hier tun?'); mal();
    },
  };
  function kisteAuf(x) { modus = ''; alt = []; fest = null; wahl = []; const v = kopie(), k = S.kiste, ev = R.kiste(S, x); v.kiste = null; v.w = S.w; if (!S.ende) merk('lauf', S); if (k === 'jause') return geworfen(ev); zeige(ev, v, () => { if (!S.ende) sag(S.geworfen ? rat() : anfang()); }); }
  function warum(p) {
    const z = S.zimmer[p], f = S.fig[S.dran]; if (z && z.ruine) return 'Hier ist alles ausgebrannt, da kommt keiner mehr durch.';
    if (z && z.feuer === 3 && f.rolle !== 'rauch' && R.wege(S, f.p).includes(p)) return 'Vollbrand! Hinein geht es erst, wenn das Feuer kleiner ist.';
    if (z && z.zu && R.wege(S, f.p).includes(p)) return 'Die Tür ist zu. Dafür braucht es einen Griff.';
    return R.wege(S, f.p).includes(p) || p === f.p ? 'Dafür fehlt der passende Würfel.' : 'Das ist zu weit weg.';
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); TU[b.dataset.t](b.dataset.k); });
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, TU, buch, starte(E, n) { leute = n; los(E); } };
  wache();
})();
