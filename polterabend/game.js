/* Polterabend: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, X = window.Texte, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const warte = (ms) => new Promise((f) => setTimeout(f, ms * (window.TEMPO || 1))), eins = (a) => a[Math.floor(Math.random() * a.length)];
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('polterabend.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('polterabend.' + k) : localStorage.setItem('polterabend.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = Object.assign({ sterne: {}, nacht: {}, stufe: 'normal', leute: 2, crew: [0, 1, 2, 3, 4, 5], album: {}, ton: true, fluch: true }, lies('buch', {}));
  const sichern = () => merk('buch', buch);
  Ton.setze(buch.ton);
  let leute = Bande.players || buch.leute, S = null, wahl = null, feld = -1, laeuft = false, stand = 0, meldung = '', zeigt = -1;
  const anzahl = () => Math.max(2, leute), crew = () => buch.crew.slice(0, anzahl()), wer = (i) => R.LEUTE[S.leute[i].id], geist = (i) => R.GEISTER[S.geister[i].art];
  const stern = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'an' : ''}">${B.zeichen('stern')}</i>`).join('')}</span>`;
  const portrait = (art) => B.klein(B.geist(art)), ding = (a) => B.klein(B.geraet(a), '-17 -17 34 34'), koenn = (a) => B.klein(B.tat(a), '-17 -17 34 34');
  const kopf = (sitz, id) => B.finger(sitz, id).replace('viewBox="0 0 100 240"', 'viewBox="-10 -44 120 142"');

  /* ---------- Hauptquartier ---------- */
  function haupt() {
    S = null; stand++; zu(); const n = anzahl(), offen = R.HAEUSER.findIndex((h) => !buch.sterne[h.id]), bis = offen < 0 ? 99 : offen, lauf = lies('lauf', null);
    document.title = 'Polterabend';
    const zeile = (h, i) => { const st = buch.sterne[h.id] || 0, sperre = i > bis, art = h.geister[0] === 'schnarch' && i ? 'husch' : h.geister[0];
      return `<button class="zeile ${sperre ? 'zu' : ''} ${i === bis && !lauf ? 'neu' : ''}" data-t="haus" data-k="${i}" ${sperre ? 'disabled' : ''}><span class="rahmen" style="--b:${B.BODEN[h.plan[0][0]][0]}">${portrait(art)}</span><span><b>${h.name}</b><small>${sperre ? 'Kommt, wenn das Haus davor geschafft ist.' : h.text}</small></span>${sperre ? '' : st ? stern(st) : ''}</button>`; };
    app.innerHTML = `<div class="haupt"><header><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('heim')}</button><h1>Polterabend</h1><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${B.zeichen(buch.ton ? 'an' : 'aus')}</button><button class="rund frage" data-t="regeln" aria-label="Regeln und Geisteralbum">?</button></header>
      <p class="vor">Um Mitternacht ist Hochzeit. Vorher müssen die Geister weg, und das geht nur gemeinsam.</p>
      ${Bande.players ? '' : `<div class="zahl" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}
      <div class="trupp n${n}">${crew().map((id, i) => { const l = R.LEUTE[id]; return `<button data-t="crew" data-k="${i}" style="--c:${FARBE[i]}" aria-label="${l.name}, ${l.beruf}. ${l.text} Antippen wechselt."><span class="figur">${B.finger(i, id)}</span><span class="wort"><b>${l.name}</b><small>${n < 5 ? l.text : l.tat}</small></span></button>`; }).join('')}</div>
      <p class="tippen">${leute === 1 ? 'Allein führst du beide. ' : ''}Antippen wechselt die Figur.</p>
      <section class="karte">${lauf ? `<button class="zeile neu" data-t="weiter"><span class="rahmen" style="--b:#8b3852">${portrait(lauf.geister[0].art)}</span><span><b>Weiterspielen</b><small>${lauf.name}, ${lauf.allein ? 'allein' : ZU[lauf.leute.length]}</small></span></button>` : ''}
      ${R.HAEUSER.map(zeile).join('')}
      <button class="zeile" data-t="nacht"><span class="rahmen" style="--b:#2b1145">${portrait('fress')}</span><span><b>Spuknacht</b><small>Haus um Haus, und es wird immer voller. Rekord ${ZU[leute]}: ${buch.nacht[leute] || 0}</small></span></button></section></div>`;
  }

  /* ---------- Blätter ---------- */
  let nachZu = null;
  function zeig(html, art = '', danach = null) { blatt.innerHTML = `<div class="${art}">${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; nachZu = danach; }
  function zu() { blatt.hidden = true; const f = nachZu; nachZu = null; if (f) f(); }
  const punkt = (z, t) => `<div class="punkt">${z}<p>${t}</p></div>`;
  function neues(h) {
    return (h.neu || []).map((k) => { const [a, id] = k.split(':'); return a === 'g' ? punkt(`<span class="rahmen">${portrait(id)}</span>`, `<b>${R.GEISTER[id].name}</b> ${R.GEISTER[id].text}`) : punkt(`<span class="platte">${ding(id)}</span>`, `<b>${R.GERAETE[id].name}</b> ${R.GERAETE[id].text}`); }).join('');
  }
  let vor = null;
  function briefing(h, nr) {
    vor = { h, nr }; const z = {}; h.geister.forEach((a) => { z[a] = (z[a] || 0) + 1; });
    zeig(`<h2>${h.name}</h2><p>${h.text}</p><div class="wer">${Object.entries(z).map(([a, n]) => `<span><span class="rahmen">${portrait(a)}</span>${n > 1 ? `<b>${n}×</b>` : ''}</span>`).join('')}</div>
      ${h.id === 'schuppen' ? punkt(`<span class="platte">${ding('kalt')}</span>`, 'Die Geister sitzen unsichtbar in den Möbeln. Stellt Geräte auf, die verraten, wie viele in der Nähe sind.') + punkt(`<span class="platte">${ding('sauger')}</span>`, 'Wisst ihr, wo einer sitzt? Dann saugen! Ist das Möbel leer, kostet das einen Nerv.') : neues(h) || punkt(`<span class="platte">${ding('sauger')}</span>`, `${h.geister.length} Geister, ${Math.round(h.zeit * R.STUFEN[buch.stufe].zeit)} Züge bis Mitternacht.`)}
      <div class="stufen" role="group" aria-label="Schwierigkeit">${Object.entries(R.STUFEN).map(([id, s]) => `<button data-t="stufe" data-k="${id}" aria-pressed="${id === buch.stufe}">${s.name}</button>`).join('')}</div><p class="klein">${R.STUFEN[buch.stufe].text}</p>
      ${leute > 1 ? `<button class="schalter" data-t="fluch" aria-pressed="${buch.fluch}"><i></i><span><b>Flüche</b><small>Wer einen Geist erschreckt, muss bis zum nächsten Zug etwas Dummes tun. ${buch.fluch ? '' : 'Aus: kostet stattdessen einen Nerv.'}</small></span></button>` : ''}
      <button class="gross" data-t="los">Reingehen</button><button class="leise" data-t="zu">Zurück</button>`);
  }
  function regeln(danach = null) {
    zeig(`<h2>So geht’s</h2>
      ${punkt(`<span class="rahmen">${portrait('scheu')}</span>`, '<b>Fangt alle Geister</b> vor Mitternacht. Sie sitzen unsichtbar in den Möbeln, höchstens einer pro Möbel.')}
      ${punkt(`<span class="platte">${ding('kalt')}</span>`, '<b>Reihum, ein Gerät pro Zug.</b> Es bleibt stehen und zählt immer weiter. Rührt sich ein Geist, ändern sich die Zahlen: Das verrät, wohin er ist.')}
      ${punkt(`<span class="platte">${ding('sauger')}</span>`, '<b>Saugen</b> geht in jedem Zug statt einem Gerät. Ist das Möbel leer, verliert ihr einen Nerv.')}
      ${punkt(`<span class="rahmen">${portrait('husch')}</span>`, '<b>Danach spukt ein Geist.</b> Oben steht die Reihenfolge, der eingekreiste ist als Nächster dran. Antippen zeigt, was er tut.')}
      ${punkt(`<span class="platte">${koenn('oma')}</span>`, '<b>Jede Figur kann etwas Besonderes,</b> einmal pro Haus und zusätzlich zum Zug.')}
      ${punkt(`<span class="platte">${ding('zettel')}</span>`, '<b>Zettel:</b> Felder antippen und ? oder × dranschreiben. Dunkle Felder sind sicher leer.')}
      ${punkt(`<span class="rahmen">${portrait('graf')}</span>`, '<b>Buh!</b> Wer ein Gerät genau auf einen Geist stellt, sieht ihn zwar, wird aber verflucht. Beim nächsten Zug entscheiden die anderen, ob du durchgehalten hast.')}
      <h2>Geisteralbum</h2><div class="album">${Object.entries(R.GEISTER).map(([a, g]) => { const n = buch.album[a] || 0; return `<div class="${n ? '' : 'fehlt'}"><span class="rahmen">${portrait(a)}</span><p><b>${g.name}</b><small>${n ? `${g.text} Gefangen: ${n}` : 'Noch nie gefangen.'}</small></p></div>`; }).join('')}</div>
      <button class="gross" data-t="zu">Alles klar</button>`, 'lang', danach);
  }

  /* ---------- Spiel: Aufbau ---------- */
  function start(h, nr) { zu(); S = R.neu(h, crew(), { stufe: buch.stufe, fluch: buch.fluch && leute > 1 }); S.allein = leute === 1; S.nr = nr; S.gefangen = []; merk('lauf', S); betrete(); }
  function betrete() {
    stand++; laeuft = false; wahl = null; feld = -1; meldung = `${S.geister.filter((g) => g.p >= 0).length} Geister sind noch im Haus.`; document.title = S.name;
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="menue" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div id="reihe"></div><div id="brett"><svg id="haus" role="group" aria-label="${S.name}"></svg></div><section id="pult"></section></div>`;
    zeichne(); beginn();
  }
  const XY = (c) => [(c % S.W) * 60 + 30, Math.floor(c / S.W) * 60 + 32];
  function kopfzeile() {
    $('#leute').innerHTML = S.leute.map((l, i) => `<button class="kopf ${i === S.dran ? 'an' : ''}" data-t="person" data-k="${i}" style="--c:${FARBE[i]}" aria-label="${R.LEUTE[l.id].name}${i === S.dran ? ', ist dran' : ''}${l.fluch ? ', verflucht' : ''}">${kopf(i, l.id)}${l.fluch ? `<i class="verflucht">${B.klein(B.geist('husch'))}</i>` : ''}</button>`).join('');
    const nx = S.zug % S.reihe.length;
    $('#reihe').innerHTML = `<div class="schlange n${S.reihe.length}">${S.reihe.map((i, k) => (i < 0 || S.geister[i].p < 0 ? `<span class="ruhig ${k === nx ? 'next' : ''}" aria-label="${i < 0 ? 'Ruhe' : 'gefangen'}">${i < 0 ? '' : portrait(S.geister[i].art)}</span>` : `<button class="${k === nx ? 'next' : ''}" data-t="wesen" data-k="${i}" aria-label="${geist(i).name}${k === nx ? ', spukt als Nächster' : ''}">${portrait(S.geister[i].art)}${S.geister[i].art === 'graf' ? `<i>${S.geister[i].leben}</i>` : ''}</button>`)).join('')}</div>
      <div class="stand"><span class="nerven ${S.nerven < 3 ? 'knapp' : ''}" aria-label="${S.nerven} Nerven">${B.zeichen('nerv')}<b>${S.nerven}</b></span><span class="zeit ${S.zuege < 5 ? 'knapp' : ''}" aria-label="${S.zuege} Züge bis Mitternacht"><svg viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10" fill="#fff" stroke="currentColor" stroke-width="2.500"/><path d="M0 0V-7" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" transform="rotate(${-Math.min(330, S.zuege * 15)})"/><path d="M0 0V-7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><b>${S.zuege}</b></span></div>`;
  }
  /** Die Umrisslinie einer Feldmenge */
  const umriss = (felder) => { const s = new Set(felder); let d = ''; s.forEach((c) => { const x = c % S.W, y = Math.floor(c / S.W), a = x * 60, b = y * 60; if (!s.has(c - S.W)) d += `M${a} ${b}h60`; if (!s.has(c + S.W)) d += `M${a} ${b + 60}h60`; if (!x || !s.has(c - 1)) d += `M${a} ${b}v60`; if (x === S.W - 1 || !s.has(c + 1)) d += `M${a + 60} ${b}v60`; }); return d; };
  function haus() {
    const leer = R.leer(S), w = S.W * 60, h = S.H * 60, art = wahl && wahl.art, plan = art && feld >= 0 ? (art === 'dackel' ? [feld] : art === 'sauger' || art === 'zettel' || art === 'putz' ? [feld] : R.flaeche(S, art, feld)) : zeigt >= 0 ? R.flaeche(S, S.geraete.find((g) => g.c === zeigt).art, zeigt) : [];
    let s = `<defs>${B.muster}</defs><rect x="-7" y="-7" width="${w + 14}" height="${h + 14}" rx="8" fill="#2b1145"/>`;
    S.raum.forEach((r, c) => { s += `<rect x="${(c % S.W) * 60}" y="${Math.floor(c / S.W) * 60}" width="60.500" height="60.500" fill="url(#b${S.zeichen[c]})"/>`; });
    let duenn = ''; S.raum.forEach((r, c) => { const x = (c % S.W) * 60, y = Math.floor(c / S.W) * 60; if ((c + 1) % S.W && S.raum[c + 1] === r) duenn += `M${x + 60} ${y + 9}v42`; if (S.raum[c + S.W] === r) duenn += `M${x + 9} ${y + 60}h42`; }); s += B.L(duenn, '#ffffff2e', 2);
    let wand = ''; new Set(S.raum).forEach((r) => { wand += umriss(S.raum.map((q, c) => (q === r ? c : -1)).filter((c) => c >= 0)); });
    leer.forEach((c) => { s += `<rect x="${(c % S.W) * 60}" y="${Math.floor(c / S.W) * 60}" width="60.500" height="60.500" fill="#1a0b2b" opacity=".6"/>`; });
    S.salz.forEach((c) => { const [x, y] = XY(c); s += B.G(`translate(${x} ${y})`, [[-24, 22], [-16, 25], [-7, 23], [3, 25], [12, 22], [21, 25], [-20, 17], [17, 17], [25, 18], [-26, -20], [25, -22], [-22, -26], [18, -27]].map((p) => B.C(p[0], p[1], 2.300, '#fff')).join('')); });
    s += B.L(wand, '#f4e3c1', 6);
    S.raum.forEach((r, c) => {
      const [x, y] = XY(c), g = S.geraete.find((q) => q.c === c), n = S.notiz[c], m = S.moebel[c];
      s += `<g transform="translate(${x} ${y})" class="feld" data-t="feld" data-k="${c}" role="button" tabindex="0" aria-label="${X.MOEBEL[m]}, Zeile ${Math.floor(c / S.W) + 1}, Spalte ${c % S.W + 1}${g ? `, ${R.GERAETE[g.art].name}${g.wert !== null ? ' zeigt ' + g.wert : ''}` : leer.has(c) ? ', leer' : ''}"><rect x="-30" y="-32" width="60" height="60" fill="#0000"/>
        <g opacity="${g ? 0.3 : leer.has(c) ? 0.42 : 1}">${B.E(0, 25, 22, 3.500, '#0003')}<g transform="scale(.880)">${B.moebel(m)}</g></g>${R.NASS.includes(m) && !g ? B.tropfen(-22, -20, 0.85) : ''}
        ${g ? `<g class="geraet" data-g="${c}">${B.R(-26, -22, 52, 42, '#fff', 10)}${g.wert === null ? B.G('scale(1.150)', B.geraet(g.art)) : B.G(g.art === 'dackel' ? 'translate(-12 1) scale(.720)' : 'translate(-12 0) scale(.860)', B.geraet(g.art)) + `<text x="13" y="8.500" text-anchor="middle" class="wert">${g.wert}</text>`}${g.vor !== null && g.vor !== undefined ? `<g transform="translate(17 -24)">${B.R(-17, -9, 32, 18, '#ffd400', 9)}<text x="-1" y="4.800" text-anchor="middle" class="vor">${g.vor}→${g.wert}</text></g>` : ''}</g>` : ''}
        ${n && !g ? `<g transform="translate(18 -18)">${B.C(0, 0, 11, n === 1 ? '#ffd400' : '#fff')}<text y="6" text-anchor="middle" class="notiz">${n === 1 ? '?' : '×'}</text></g>` : ''}</g>`;
    });
    /* Wo ein Geist zuletzt war, und in welchem Zimmer einer steckt */
    Object.entries(S.spur).forEach(([i, p]) => { const [x, y] = XY(p); if (!S.geraete.some((g) => g.c === p)) s += `<g transform="translate(${x} ${y}) scale(.700)" opacity=".5" class="nurbild">${B.geist(S.geister[i].art)}</g>`; });
    S.wissen.forEach((v, k) => { const c = S.raum.map((r, j) => (r === v.raum ? j : -1)).filter((j) => j >= 0), [x, y] = XY(c[Math.min(k, c.length - 1)]); s += `<path class="ahnung nurbild" d="${umriss(c)}"/><g transform="translate(${x - 17} ${y - 18})" class="nurbild">${B.C(0, 0, 13, '#c9b6ff')}<g transform="translate(0 1) scale(.360)">${B.geist(S.geister[v.i].art)}</g></g>`; });
    if (plan.length) s += `<path class="plan nurbild" d="${umriss(plan)}"/>`;
    if (feld >= 0) { const [x, y] = XY(feld); s += `<rect class="ziel nurbild" x="${x - 27}" y="${y - 29}" width="54" height="54" rx="9"/>`; }
    S.geister.forEach((g, i) => { if (g.p < 0 || !(g.zu || S.ende)) return; const [x, y] = XY(g.p); s += `<g transform="translate(${x} ${y - 3})" class="nurbild"><g class="geist ${g.fest ? 'steckt' : ''}" data-i="${i}"><g transform="scale(.950)">${B.geist(g.art)}</g></g></g>`; });
    s += '<g id="fx" class="nurbild"></g>';
    const svg = $('#haus'); svg.setAttribute('viewBox', `-8 -10 ${w + 16} ${h + 18}`); svg.innerHTML = s;
  }
  const TAETIG = { sauger: ['Hier saugen', 'Welches Möbel?'], licht: ['Leuchten', 'Wohin leuchten?'], doppel: ['Beide saugen', 'Welche zwei?'], tee: ['Austrinken', ''], salz: ['Streuen', 'Wohin streuen?'], rohr: ['Alle drei saugen', 'Welche drei?'], putz: ['Mitnehmen', 'Welches Gerät?'] };
  function pult() {
    const l = S.leute[S.dran], p = wer(S.dran), el = $('#pult'); if (!el) return; el.style.setProperty('--c', FARBE[S.dran]); el.style.setProperty('--auf', AUF[S.dran]);
    if (laeuft) { el.innerHTML = `<p class="text laut" role="status">${meldung}</p>`; el.className = 'still'; return; }
    el.className = ''; const a = wahl && wahl.art, gef = S.geister.some((g) => g.fest && g.p >= 0), D = a && (R.GERAETE[a] || (a === 'sauger' ? { name: 'Sauger', text: gef ? 'Der Dicke steckt fest. Sofort nachsaugen!' : 'Fängt den Geist, der dort sitzt. Leer kostet einen Nerv.' } : a === 'zettel' ? { name: 'Zettel', text: 'Feld antippen: einmal für ?, zweimal für ×, dreimal für nichts.' } : { name: p.tat, text: p.text }));
    let text = a ? `<b>${D.name}</b> ${D.text}` : `<b>${p.name}</b> ist dran. ${gef ? 'Schnell nachsaugen, sonst reißt er sich los!' : S.extra ? 'Zwei Aktionen in diesem Zug!' : meldung}`;
    if (zeigt >= 0 && !a) { const g = S.geraete.find((q) => q.c === zeigt); text = `<b>${R.GERAETE[g.art].name}</b> ${g.art === 'dackel' ? (g.wert ? `Der nächste Geist ist ${g.wert} ${g.wert === 1 ? 'Schritt' : 'Schritte'} weit weg.` : 'Keine Geister mehr.') : g.wert === null ? R.GERAETE[g.art].text : `${g.wert === 1 ? 'Ein Geist sitzt' : (g.wert || 'Keine') + ' Geister sitzen'} im umrandeten Bereich.`}`; }
    const kn = (t, k, bild, name, an, mehr = '') => `<button class="ding ${mehr}" data-t="${t}" data-k="${k}" aria-pressed="${an}" aria-label="${name}">${bild}</button>`;
    const ohne = a && (a === 'tee' || (wahl.t === 'tat' && !['rohr', 'putz', 'seher'].includes(a))), fertig = a && a !== 'zettel' && (ohne || feld >= 0), [ja, frag] = TAETIG[a] || (R.GERAETE[a] ? ['Aufstellen', 'Wohin damit?'] : ['Los', '']);
    let unten;
    if (a === 'seher') unten = `<div class="aussuchen">${S.geister.map((g, i) => (g.p >= 0 ? `<button data-t="sehen" data-k="${i}" aria-label="${geist(i).name}">${portrait(g.art)}</button>` : '')).join('')}</div>`;
    else unten = `<button class="gross" data-t="tu" ${fertig ? '' : 'disabled'}>${!a ? 'Such dir etwas aus' : a === 'zettel' ? 'Tipp Felder an' : fertig ? ja : frag}</button>`;
    el.innerHTML = `<p class="text">${text}</p><div class="dinge">${kn('nimm', 'sauger', ding('sauger'), 'Sauger', a === 'sauger')}${l.hand.map((g, k) => kn('nimm', k, ding(g), R.GERAETE[g].name, !!wahl && wahl.k === k)).join('')}<span class="luecke"></span>${l.tat ? kn('nimm', 'tat', koenn(p.id), `${p.tat}, einmal pro Haus`, !!wahl && wahl.t === 'tat', 'einmal') : ''}${kn('nimm', 'zettel', ding('zettel'), 'Zettel', a === 'zettel', 'blass')}</div>${unten}`;
  }
  function zeichne() { kopfzeile(); haus(); pult(); }

  /* ---------- Spiel: Ablauf ---------- */
  function beginn() {
    const l = S.leute[S.dran], p = wer(S.dran); wahl = null; feld = -1; zeigt = -1; laeuft = false; zeichne();
    if (l.fluch) zeig(`<div class="rahmen riesig">${portrait('graf')}</div><h2>${p.name}, durchgehalten?</h2><p class="fluch">${X.FLUECHE[l.fluch.nr % X.FLUECHE.length]}</p><p>Das entscheiden die anderen. Wenn nicht, kostet es einen Nerv.</p><button class="gross" data-t="urteil" data-k="1">Ja, tapfer!</button><button class="gross zwei" data-t="urteil" data-k="0">Nein, erwischt</button>`, 'mitte ernst');
  }
  const sag = (t) => { meldung = t; pult(); };
  const fx = (c, inhalt) => { const [x, y] = XY(c), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${x} ${y})`); g.innerHTML = inhalt; const e = $('#fx'); if (e) e.append(g); return g.firstElementChild; };
  const beweg = (el, k, ms, o = {}) => (el && el.animate ? el.animate(k, { duration: ms * (window.TEMPO || 1), easing: 'ease-out', fill: 'forwards', ...o }) : null);
  const wort = (c, t, f = '#fff') => { const e = fx(c, `<g><text text-anchor="middle" y="4" class="ruf" fill="${f}">${t}</text></g>`); beweg(e, [{ transform: 'translateY(8px) scale(.5)', opacity: 0 }, { transform: 'translateY(-6px) scale(1.1)', opacity: 1, offset: 0.25 }, { transform: 'translateY(-16px) scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translateY(-30px)', opacity: 0 }], 1300); };
  const ring = (c, f = '#fff') => { const e = fx(c, `<circle r="24" fill="none" stroke="${f}" stroke-width="5"/>`); beweg(e, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], 600); };
  const flacker = () => beweg($('#haus'), [{ filter: 'brightness(1)' }, { filter: 'brightness(.45)' }, { filter: 'brightness(.95)' }, { filter: 'brightness(.4)' }, { filter: 'brightness(1)' }], 700, { fill: 'none' });
  const huepf = () => S.geraete.forEach((g) => { if (g.vor !== null && g.vor !== undefined) { beweg($(`[data-g="${g.c}"]`), [{ transform: 'scale(1)' }, { transform: 'scale(1.3) rotate(-7deg)' }, { transform: 'scale(.95) rotate(4deg)' }, { transform: 'scale(1)' }], 550, { fill: 'none' }); } });
  const im = (raum) => R.ZIMMER[S.zeichen[S.raum.indexOf(raum)]].im;

  /** Spielt Ereignisse der Reihe nach vor. Die Regeln sind da schon weiter, gezeichnet wird vorher und nachher. */
  async function erzaehl(E) {
    const st = stand, weg = () => st !== stand;
    for (const e of E) {
      if (weg()) return false; const n = e.i !== undefined ? geist(e.i).name : '', art = e.i !== undefined ? S.geister[e.i].art : '';
      if (e.t === 'saug') { Ton.spiel('saug'); sag('Schlüüürf …'); e.felder.forEach((c) => { const w = fx(c, `<g>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0-25Q13-18 6-6" transform="rotate(${a})" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>`); beweg(w, [{ transform: 'scale(1.2) rotate(0)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'scale(.3) rotate(540deg)', opacity: 0 }], 750); }); await warte(700); }
      else if (e.t === 'fang') { Ton.spiel('plopp'); const g = fx(e.p, `<g><g>${B.geist(art)}</g></g>`), a = $(`.geist[data-i="${e.i}"]`); if (a) a.remove(); beweg(g, [{ transform: 'scale(1.3)' }, { transform: 'scale(1.5,1.2) rotate(-12deg)', offset: 0.35 }, { transform: 'scale(.9,1.6) rotate(20deg)', offset: 0.6 }, { transform: 'scale(.05) rotate(500deg)', opacity: 0 }], 950, { easing: 'ease-in' }); ring(e.p, '#ffd400'); S.gefangen.push(art); buch.album[art] = (buch.album[art] || 0) + 1; sichern(); sag(`<b>${n} ist im Sauger!</b> „${eins(X.GEFANGEN[art])}“`); await warte(1900); if (weg()) return false; haus(); }
      else if (e.t === 'fest') { Ton.spiel('boing'); haus(); beweg($(`.geist[data-i="${e.i}"]`), [{ transform: 'scale(1)' }, { transform: 'scale(1.4,.7)' }, { transform: 'scale(.8,1.3)' }, { transform: 'scale(1)' }], 700); sag(`<b>${n} steckt fest!</b> Der Nächste muss sofort nachsaugen.`); await warte(1900); }
      else if (e.t === 'treffer') { Ton.spiel('buh'); haus(); wort(e.p, 'Autsch!'); sag(`<b>Erwischt!</b> ${n} fährt aus der Haut und in ein anderes Zimmer. Noch ${e.leben}-mal.`); await warte(2200); }
      else if (e.t === 'leer') { Ton.spiel('nix'); wort(e.felder[0], 'Nix!'); sag(`Kein Geist. ${eins(X.LEER)}`); await warte(1300); if (weg()) return false; haus(); }
      else if (e.t === 'nerv' && e.n < 0) { kopfzeile(); beweg($('.nerven'), [{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }], 500); if (navigator.vibrate) navigator.vibrate(80); await warte(400); }
      else if (e.t === 'flucht') { haus(); Ton.spiel('huh'); flacker(); sag(`<b>Es raschelt!</b> ${n} ist erschrocken und ein Feld weitergeflohen.`); await warte(1900); }
      else if (e.t === 'steht') { Ton.spiel({ kalt: 'kalt', glocke: 'glocke', dackel: 'dackel', kaese: 'kaese' }[e.art]); wahl = null; feld = -1; haus(); beweg($(`[data-g="${e.c}"]`), [{ transform: 'translateY(-26px) scale(1.3)', opacity: 0 }, { transform: 'scale(1.1,.9)', opacity: 1, offset: 0.6 }, { transform: 'none' }], 450, { fill: 'none' }); sag(e.wert == null ? '<b>Riecht herrlich.</b> Wer kommt da wohl?' : e.art === 'dackel' ? `<b>Wuff!</b> Der nächste Geist ist ${e.wert} ${e.wert === 1 ? 'Schritt' : 'Schritte'} weit weg.` : `Zeigt <b>${e.wert}</b>. ${e.wert === 0 ? 'Dort ist niemand.' : e.wert === 1 ? 'Einer ist da.' : 'Da sind mehrere!'}`); await warte(1300); }
      else if (e.t === 'buh') { wahl = null; feld = -1; haus(); Ton.spiel('buh'); if (navigator.vibrate) navigator.vibrate([60, 40, 160]); const d = document.createElement('div'); d.className = 'schreck'; d.innerHTML = `${portrait(art)}<b>BUH!</b>`; app.append(d); sag(`<b>${n}</b> saß genau hier! ${e.art === 'dackel' ? 'Der Dackel ist heimgelaufen.' : 'Das Gerät ist hin.'}`); await warte(1500); d.remove(); await warte(500); }
      else if (e.t === 'fluch') { const l = S.leute[e.wer]; kopfzeile(); await new Promise((f) => zeig(`<div class="rahmen riesig">${portrait('graf')}</div><h2>${wer(e.wer).name}, du bist verflucht!</h2><p class="fluch">${X.FLUECHE[l.fluch.nr % X.FLUECHE.length]}</p><p>Das gilt, bis du wieder dran bist.</p><button class="gross" data-t="zu">Oje</button>`, 'mitte ernst', f)); }
      else if (e.t === 'licht') { Ton.spiel('licht'); e.felder.forEach((c) => { const g = fx(c, '<rect x="-30" y="-32" width="60" height="60" fill="#fff3a0"/>'); beweg(g, [{ opacity: 0 }, { opacity: 0.85, offset: 0.15 }, { opacity: 0.6, offset: 0.7 }, { opacity: 0 }], 1000); }); await warte(500); haus(); }
      else if (e.t === 'sehen') { ring(e.p, '#ffd400'); sag(`<b>Da ist ${n}!</b> Blinzelt ins Licht.`); await warte(1300); }
      else if (e.t === 'dunkel') { sag('Niemand da. Nur Möbel.'); await warte(1100); }
      else if (e.t === 'salz') { Ton.spiel('salz'); haus(); sag('Da kommt kein Geist mehr drüber.'); await warte(1100); }
      else if (e.t === 'tee' || e.t === 'oma') { Ton.spiel('tee'); kopfzeile(); beweg($('.nerven'), [{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }], 600); sag(e.t === 'tee' ? 'Ahhh. Gleich viel ruhiger.' : 'Mit vollem Mund kann man nicht schreien.'); await warte(1200); }
      else if (e.t === 'vision') { Ton.spiel('vision'); haus(); sag(`<b>${n}</b> steckt ${im(e.raum)}.`); await warte(1500); }
      else if (e.t === 'stopp') { Ton.spiel('pfiff'); flacker(); sag('<b>Stopp!</b> Drei Züge lang rührt sich keiner.'); await warte(1300); }
      else if (e.t === 'extra') { Ton.spiel('vision'); await warte(200); }
      /* Der Spuk nach dem Zug */
      else if (e.t === 'spuk') { flacker(); const x = $(`#reihe [data-t=wesen][data-k="${e.i}"]`); beweg(x, [{ transform: 'none' }, { transform: 'translateY(-7px) scale(1.25)' }, { transform: 'none' }], 600, { fill: 'none' }); Ton.spiel(e.raum != null ? 'rums' : art === 'flummi' && !e.bleibt ? 'boing' : e.bleibt && art === 'schnarch' ? '' : 'huh'); if (e.bleibt && !S.ende) sag(art === 'schnarch' ? `<b>${n}</b> schnarcht weiter.` : art === 'dick' ? `<b>${n}</b> ${S.geister[e.i].fest ? 'zappelt im Rohr.' : 'macht Pause.'}` : art === 'scheu' ? `<b>${n}</b> zittert leise.` : `<b>${n}</b> kommt nicht vom Fleck.`); else sag(e.raum != null ? `<b>RUMS!</b> ${n} ist jetzt ${im(e.raum)}.` : `<b>${n}</b> ${{ husch: 'huscht ein Feld weiter.', nass: 'taucht woanders auf.', flummi: 'hüpft zwei Felder weit.' }[art] || 'geht ein Feld weiter.'}`); await warte(550); if (weg()) return false; haus(); huepf(); await warte(e.bleibt ? 500 : 900); }
      else if (e.t === 'fress') { Ton.spiel('mampf'); beweg($(`[data-g="${e.c}"]`), [{ transform: 'none' }, { transform: 'rotate(-12deg) scale(1.1)' }, { transform: 'rotate(14deg) scale(.8)' }, { transform: 'scale(0)' }], 700); sag(`<b>${n}</b> frisst ${{ dackel: 'dem Dackel das Halsband weg. Der Dackel geht.', kalt: 'das Thermometer.', glocke: 'das Glöckchen.', kaese: 'den Käse. Und den Teller.' }[e.art]} Er sitzt direkt daneben!`); await warte(1900); if (weg()) return false; haus(); }
      else if (e.t === 'kaese') { Ton.spiel('mampf'); haus(); ring(e.c, '#ffd400'); huepf(); sag(`<b>${n}</b> kann dem Käse nicht widerstehen!`); await warte(1700); }
      else if (e.t === 'los') { Ton.spiel('boing'); haus(); sag(`<b>${n} hat sich losgerissen!</b> Er steckt noch im selben Zimmer.`); await warte(1800); }
      else if (e.t === 'starr') { sag('Die Geister stehen stramm.'); await warte(800); }
      else if (e.t === 'ruhe') { sag(eins(X.RUHE)); await warte(900); }
    }
    return !weg();
  }

  /** Was sich gerade verändert hat, für den nächsten Menschen */
  function rueckblick(E) {
    const n = S.geraete.filter((g) => g.vor !== null && g.vor !== undefined).length, e = E.find((x) => ['spuk', 'fress', 'kaese', 'los'].includes(x.t) && !x.bleibt);
    if (!e) return 'Kein Geist hat sich bewegt.'; const g = geist(e.i).name;
    if (e.t === 'fress') return 'Nimmersatt sitzt neben dem Platz, wo das Gerät war.'; if (e.t === 'kaese') return `${g} sitzt am Käse!`;
    return `${g} hat sich bewegt. ${e.raum != null ? `Er ist ${im(e.raum)}.` : n ? 'Schaut auf die gelben Schilder.' : 'Keine Anzeige hat sich geändert.'}`;
  }
  async function tu() {
    if (laeuft || !wahl) return; const st = stand, a = wahl; laeuft = true; zeigt = -1; let E;
    if (a.t === 'tat') { const x = a.art === 'seher' ? a.x : feld; E = R.koennen(S, x); }
    else { E = R.zug(S, a.art === 'sauger' ? { t: 'saug', c: feld } : { t: 'geraet', k: a.k, c: feld < 0 ? 0 : feld }); }
    wahl = null; feld = -1; document.querySelectorAll('.ziel, .plan').forEach((z) => z.remove()); // gespeichert wird erst nach dem Spuk, sonst gäbe es beim Neuladen einen Zug doppelt
    if (!(await erzaehl(E))) return;
    if (S.ende) return ende();
    if (a.t === 'tat') { laeuft = false; wahl = null; meldung = a.art === 'putz' ? 'Das Gerät ist wieder in der Hand.' : 'Jetzt noch der normale Zug.'; merk('lauf', S); return zeichne(); }
    E = R.weiter(S); merk('lauf', S); if (E.some((e) => e.t === 'nochmal')) { laeuft = false; meldung = 'Noch eine Aktion.'; return zeichne(); }
    /* Während des Spuks bleibt das Pult in der Farbe von eben */
    if (!(await erzaehl(E))) return; if (st !== stand) return;
    if (S.ende) return ende();
    meldung = rueckblick(E); beginn();
  }
  async function ende() {
    const st = stand, sieg = S.ende === 'sieg'; merk('lauf', null); laeuft = true; Ton.spiel(sieg ? 'sieg' : 'aus'); kopfzeile(); haus();
    let st3 = R.sterne(S), neuRek = false; const nacht = S.haus === 'nacht';
    if (sieg) { if (nacht) { neuRek = S.nr + 1 > (buch.nacht[leute] || 0); if (neuRek) buch.nacht[leute] = S.nr + 1; } else buch.sterne[S.haus] = Math.max(buch.sterne[S.haus] || 0, st3); sichern(); if (!nacht || neuRek) for (let i = 0; i < leute; i++) Bande.win(i); sag('<b>Das Haus ist geisterfrei!</b>'); }
    else { sag('Und hier waren sie:'); document.querySelectorAll('.geist').forEach((g, i) => beweg(g, [{ transform: 'scale(0)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 500, { delay: i * 120 * (window.TEMPO || 1), fill: 'backwards' })); }
    await warte(sieg ? 1500 : 2800); if (st !== stand) return;
    const i = R.HAEUSER.findIndex((h) => h.id === S.haus), [titel, text] = sieg ? [X.GERETTET[S.haus], ''] : X.AUS[S.ende];
    zeig(`${sieg && !nacht ? `<div class="gewonnen">${stern(st3)}</div>` : ''}<h2>${titel}</h2>${text ? `<p>${text}</p>` : ''}
      ${S.gefangen.length ? `<div class="wer">${S.gefangen.map((a) => `<span class="glas">${portrait(a)}</span>`).join('')}</div>` : ''}
      ${sieg && !nacht && st3 < 3 ? `<p class="klein">Stern zwei: höchstens ein Nerv verloren${S.nerven >= S.maxNerven - 1 ? ' ✓' : ''}. Stern drei: mehr als ${Math.floor(S.zeit * 0.2)} Züge übrig${S.zuege > S.zeit * 0.2 ? ' ✓' : ''}.</p>` : ''}${nacht ? `<p>${sieg ? S.nr + 1 : S.nr} ${(sieg ? S.nr + 1 : S.nr) === 1 ? 'Haus' : 'Häuser'} geschafft. Rekord ${ZU[leute]}: ${buch.nacht[leute] || 0}</p>` : ''}
      ${sieg ? (nacht ? `<button class="gross" data-t="nacht" data-k="${S.nr + 1}">Nächstes Haus</button>` : i < R.HAEUSER.length - 1 ? `<button class="gross" data-t="haus" data-k="${i + 1}">Nächstes Haus</button>` : '<button class="gross" data-t="nacht">Zur Spuknacht</button>') : ''}
      ${nacht && sieg ? '' : `<button class="gross ${sieg ? 'zwei' : ''}" data-t="nochmal">Noch einmal</button>`}<button class="leise" data-t="haupt">Alle Häuser</button>`, 'mitte');
  }

  /* ---------- Bedienung ---------- */
  function menue() { zeig(`<h2>${S.name}</h2><button class="gross" data-t="zu">Weiterspielen</button><button class="gross zwei" data-t="regeln2">Regeln und Album</button><button class="gross zwei" data-t="ton2">Ton ${buch.ton ? 'aus' : 'an'}</button><button class="gross zwei" data-t="haupt">Haus verlassen</button><button class="leise" data-t="heim">Zurück zur Spielauswahl</button>`, 'mitte'); }
  function person(i) {
    const l = S.leute[i], p = wer(i);
    zeig(`<div class="figur gross1" style="--c:${FARBE[i]}">${kopf(i, l.id)}</div><h2>${p.name}</h2>${l.fluch ? `<p class="fluch">${X.FLUECHE[l.fluch.nr % X.FLUECHE.length]}</p>` : ''}
      ${l.hand.map((a) => punkt(`<span class="platte">${ding(a)}</span>`, `<b>${R.GERAETE[a].name}</b> ${R.GERAETE[a].text}`)).join('')}
      <div class="${l.tat ? '' : 'weg'}">${punkt(`<span class="platte">${koenn(p.id)}</span>`, `<b>${p.tat}</b> ${l.tat ? p.text : 'Schon verbraucht.'}`)}</div><button class="gross" data-t="zu">Gut</button>`);
  }
  const nimmFeld = (c) => {
    if (laeuft) return; const a = wahl && wahl.art, g = S.geraete.find((q) => q.c === c);
    if (a === 'zettel') { if (g) return; S.notiz[c] = ((S.notiz[c] || 0) + 1) % 3; Ton.spiel('klick'); merk('lauf', S); return haus(); }
    if (!a) { zeigt = g && zeigt !== c ? c : -1; feld = -1; Ton.spiel('klick'); haus(); if (!g) { const w = S.geister.find((q) => q.zu && q.p === c); meldung = w ? `${R.GEISTER[w.art].name} sitzt hier. Saugen!` : `${X.MOEBEL[S.moebel[c]]}${R.NASS.includes(S.moebel[c]) ? ', nass' : ''}. Nimm zuerst unten ein Gerät.`; } return pult(); }
    if (a === 'tee' || (wahl.t === 'tat' && !['rohr', 'putz'].includes(a))) return;
    if (a === 'putz' ? !g : g) { Ton.spiel('nix'); meldung = ''; return; }
    if (feld === c) return tu(); feld = c; Ton.spiel('klick'); haus(); pult();
  };
  const TUN = {
    heim: () => Bande.home(), haupt: () => { nachZu = null; haupt(); }, zu, regeln: () => regeln(), regeln2: () => { const f = nachZu; nachZu = null; regeln(f); }, menue: () => { if (!blatt.hidden) return; menue(); },
    ton: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); haupt(); Ton.spiel('klick'); }, ton2: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); menue(); },
    leute: (k) => { leute = buch.leute = Number(k); sichern(); haupt(); },
    crew: (k) => { k = Number(k); const n = anzahl(), j = n < 6 ? n : (k + 1) % 6, c = buch.crew; if (n < 6) { const [x] = c.splice(n, 1); c.push(c[k]); c[k] = x; } else [c[k], c[j]] = [c[j], c[k]]; sichern(); Ton.spiel('klick'); const y = $('.haupt').scrollTop; haupt(); $('.haupt').scrollTop = y; },
    haus: (k) => { nachZu = null; if (S) haupt(); briefing(R.HAEUSER[k], 0); }, nacht: (k) => { nachZu = null; const nr = Number(k) || 0; if (S) haupt(); briefing(R.nacht(nr), nr); }, los: () => start(vor.h, vor.nr), weiter: () => { const l = lies('lauf', null); if (!l) return haupt(); S = l; leute = S.allein ? 1 : S.leute.length; if (S.ende) { merk('lauf', null); return haupt(); } betrete(); },
    nochmal: () => { const h = S.haus === 'nacht' ? R.nacht(0) : R.HAEUSER.find((x) => x.id === S.haus); start(h, 0); },
    stufe: (k) => { buch.stufe = k; sichern(); briefing(vor.h, vor.nr); }, fluch: () => { buch.fluch = !buch.fluch; sichern(); briefing(vor.h, vor.nr); },
    person: (k) => { if (!laeuft) person(Number(k)); }, wesen: (k) => { const g = geist(k); if (!laeuft) zeig(`<div class="rahmen riesig">${portrait(S.geister[k].art)}</div><h2>${g.name}</h2><p>${g.text}</p><button class="gross" data-t="zu">Gut</button>`, 'mitte'); },
    nimm: (k) => { if (laeuft) return; Ton.spiel('klick'); zeigt = -1; const l = S.leute[S.dran], neu = k === 'sauger' || k === 'zettel' ? { t: k, art: k } : k === 'tat' ? { t: 'tat', art: wer(S.dran).id } : { t: 'geraet', k: Number(k), art: l.hand[k] }; if (wahl && wahl.art === neu.art && wahl.k === neu.k) wahl = null; else wahl = neu; if (neu.art === 'putz' && !S.geraete.length) { wahl = null; meldung = 'Es steht noch kein Gerät im Haus.'; } if (!wahl || ['zettel', 'putz', 'tee', 'seher'].includes(wahl.art) || wahl.t === 'tat') feld = -1; haus(); pult(); },
    feld: (k) => nimmFeld(Number(k)), tu: () => tu(), sehen: (k) => { if (!wahl) return; wahl.x = Number(k); tu(); },
    urteil: async (k) => { zu(); const E = R.fluchVorbei(S, k === '1'); merk('lauf', S); if (k === '1') { meldung = 'Fluch überstanden!'; Ton.spiel('plopp'); return zeichne(); } laeuft = true; if (!(await erzaehl(E))) return; if (S.ende) return ende(); laeuft = false; meldung = 'Das hat einen Nerv gekostet.'; zeichne(); },
  };
  const druck = (e) => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); if (TUN[b.dataset.t]) TUN[b.dataset.t](b.dataset.k); };
  document.addEventListener('click', druck);
  document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[data-t]')) { e.preventDefault(); druck(e); } if (e.key === 'Escape' && !blatt.hidden && blatt.querySelector('[data-t=zu]')) zu(); });
  blatt.addEventListener('click', (e) => { if (e.target === blatt && blatt.querySelector('[data-t=zu]')) zu(); });
  window.Probe = { get S() { return S; }, set S(s) { S = s; betrete(); }, get laeuft() { return laeuft; } };
  haupt();
})();
