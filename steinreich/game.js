/* Steinreich: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, B = window.Bild, X = window.Texte, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const tempo = () => (window.TEMPO || 1) * (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.5 : 1), warte = (ms) => new Promise((f) => setTimeout(f, ms * tempo())), eins = (a) => a[Math.floor(Math.random() * a.length)];
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('steinreich.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('steinreich.' + k) : localStorage.setItem('steinreich.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = { sterne: {}, regal: {}, reise: {}, stufe: 'normal', leute: 2, crew: [0, 1, 2, 3, 4, 5], ton: true, gelesen: false, ...lies('buch', {}) };
  Ton.setze(buch.ton); const sichern = () => merk('buch', buch);
  let leute = Bande.players || buch.leute, S = null, T = null, laeuft = false, stand = 0, zurueck = [], modus = null, wahl = null, V = {}, W = {}, P = null, el = {}, griff = null;
  /** Allein führt man zwei, sonst jeder eine Figur. */
  const figuren = () => Math.max(2, leute), crew = () => buch.crew.slice(0, figuren()), name = (i) => R.LEUTE[S.fig[i].id].name;
  const sternreihe = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'an' : ''}">${B.zeichen('stern')}</i>`).join('')}</span>`;
  const bild = (s, vb = '-20 -20 40 40') => B.bild(s, vb), feldbild = (t, mehr = '') => bild(B.platte({ id: 2, m: 3, o: 15, art: null, ...t }) + mehr, '0 0 60 60'), steht = (id, i, z) => `<g transform="translate(30 50)">${B.figur(id, FARBE[i], z)}</g>`;
  const rolle = (x = 30, y = 30, s = 0.9) => `<g transform="translate(${x} ${y}) scale(${s})">${B.kugel()}</g>`;
  const MOTIV = {
    schieb: () => feldbild({ o: 10 }, B.L('M12 30h36M20 21l-9 9 9 9M40 21l9 9-9 9', '#d8402f', 5)), kugel: () => feldbild({ o: 5 }, rolle(30, 28, 1.1)), loch: () => feldbild({ art: 'loch' }), kroete: () => feldbild({ art: 'kroete' }), gang: () => feldbild({ art: 'gang' }), zu: () => feldbild({ o: 0, art: 'zu' }, `<g transform="translate(30 31)">${B.SCHATZ[0]()}</g>`),
    affe: () => feldbild({ o: 10 }, `<g transform="translate(30 50) scale(1.250)">${B.affe(false, 0)}</g>`), zwei: () => feldbild({}, rolle(19, 36, 0.75) + rolle(42, 24, 0.75)), riss: () => feldbild({ riss: 1 }), goetze: () => feldbild({ o: 11 }, `<g transform="translate(29 32) scale(1.300)">${B.goetze()}</g>`), reise: () => bild(B.Q(0, 0, 60, 60, 0, '#2fa58a') + `<g transform="translate(30 24) scale(.600)">${B.bus()}</g>`, '0 0 60 60'),
  };

  /* ---------- Reisekatalog ---------- */
  function katalog() {
    S = null; stand++; laeuft = false; blatt.hidden = true; const n = figuren(), offen = R.TEMPEL.findIndex((t) => !buch.sterne[t.id]), bis = offen < 0 ? 99 : offen + 1, lauf = lies('lauf', null);
    const karte = (id, name, unten, x, art = '', marke = '') => `<button class="reise ${art}" ${x}>${MOTIV[id]()}<span><b>${name}</b>${unten}</span>${marke}</button>`;
    app.innerHTML = `<div class="katalog"><header><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('zurueck')}</button><h1>Steinreich</h1><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${B.zeichen(buch.ton ? 'ton' : 'stumm')}</button><button class="rund frage" data-t="regeln" aria-label="Regeln">?</button></header>
      <p class="vor">Zusammen Tempel plündern, bevor der Reisebus abfährt.</p>
      ${Bande.players ? '' : `<div class="zahl" role="group" aria-label="Wie viele spielen mit?">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}" aria-label="${k} ${k === 1 ? 'Person' : 'Leute'}">${k}</button>`).join('')}</div>`}
      <div class="gruppe n${n}">${crew().map((id, i) => `<button data-t="crew" data-k="${i}" style="--c:${FARBE[i]}" aria-label="${R.LEUTE[id].name}: ${R.LEUTE[id].text}${n < 6 ? ' Antippen wechselt.' : ''}">${bild(B.figur(id, FARBE[i]), '-26 -57 52 61')}<b>${R.LEUTE[id].name}</b><small>${n < 3 ? R.LEUTE[id].text : R.LEUTE[id].kurz}</small></button>`).join('')}</div>
      <p class="tippen">${leute === 1 ? 'Allein führst du beide. ' : ''}${n < 6 ? 'Antippen wechselt die Figur.' : ''}</p>
      <div class="reisen">${lauf ? karte(lauf.T.neu || 'reise', lauf.T.name, `<small>Weiterspielen, ${ZU[lauf.leute]}</small>`, 'data-t="weiter"', 'neu') : ''}
      ${R.TEMPEL.map((t, i) => { const g = buch.sterne[t.id]; return karte(t.neu, t.name, i > bis ? '<small>Kommt, wenn die davor geschafft sind.</small>' : g ? sternreihe(g) : `<small>${t.text}</small>`, `data-t="tempel" data-k="${i}" ${i > bis ? 'disabled' : ''}`, i > bis ? 'zu' : i === offen && !lauf ? 'neu' : '', i > bis ? '' : `<span class="marke ${buch.regal[t.id] ? '' : 'leer'}" title="${t.souvenir}">${bild(B.MITBRINGSEL[t.id](), '-16 -16 32 32')}</span>`); }).join('')}
      ${karte('reise', 'Rundreise', `<small>Tempel um Tempel, die Restzeit fährt mit. Rekord ${ZU[leute]}: ${buch.reise[leute] || 0}</small>`, 'data-t="reise"')}</div></div>`;
  }

  /* ---------- Blätter ---------- */
  function zeig(html, art = '') { blatt.innerHTML = `<div class="${art}">${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  const punkt = (z, t) => `<div class="punkt">${z}<span>${t}</span></div>`;
  const NEU = {
    schieb: '<b>Verschiebt den Tempel:</b> Wischt über eine Reihe oder Spalte. Was hinten hinausfällt, kommt vorn wieder herein, samt Leuten.',
    kugel: '<b>Die Kugel</b> rollt nach jedem Zug zwei Felder, die rote Spur zeigt wohin. Wen sie erwischt, der ist platt: Er lässt alles fallen, und ihr verliert einen Zug. Dafür geht er in seinem nächsten Zug durch Mauern.',
    loch: '<b>Löcher</b> versperren den Weg, auch der Kugel. Lockt sie hinein: Das Loch ist gestopft, und die nächste Kugel braucht eine Weile.',
    kroete: '<b>Kröten</b> pusten jeden auf, der drauftritt. Das kostet einen Zug, aber ein Ballon schwebt über Löcher, und die Kugel rollt unter ihm durch. Hält bis zum Ende des nächsten Zugs.',
    gang: '<b>Zwei Rutschen</b> hängen zusammen: In einem Schritt geht es von der einen zur anderen.',
    zu: '<b>Zugemauert:</b> In die Kammer kommt nur, wer platt ist. Also stellt sich jemand der Kugel in den Weg. Kevin angelt einfach hinein.',
    affe: '<b>Der Affe</b> läuft zum nächsten Schatz und klaut ihn, auch aus der Hand. Stellt euch auf sein Feld und kitzelt ihn, dann lässt er los.',
    zwei: '<b>Zwei Kugeln.</b> Sie weichen einander aus.', riss: '<b>Platten mit Rissen</b> stürzen nach ein paar Zügen ein. Solange etwas darauf liegt oder steht, halten sie.',
    goetze: '<b>Der goldene Dackel</b> ist schwer: Wer ihn trägt, zahlt jeden Schritt doppelt. Und sobald ihn jemand nimmt, rollt die Kugel drei Felder. Werfen hilft.',
  };
  function briefing(t) {
    T = t; const n = figuren(), extra = ['loch', 'kroete', 'gang', 'zu', 'affe', 'riss'].filter((k) => t[k] && t.reise);
    zeig(`<h2>${t.name}</h2>${t.reise ? '' : `<p>${t.text}</p>`}${punkt(bild(B.SCHATZ[0]()), `<b>${t.soll + (n > 4 && !t.reise ? 1 : 0)} Schätze</b> müssen unten zur Tür hinaus in den Bus.`)}${t.neu ? punkt(MOTIV[t.neu](), NEU[t.neu]) : ''}${extra.map((k) => punkt(MOTIV[k](), NEU[k])).join('')}
      ${t.souvenir ? punkt(bild(B.ding({ art: 'souvenir' }, t.id)), `<b>${t.souvenir}</b> fürs Regal: gibt einen Extra-Stern, wenn ihr das Mitbringsel vor dem letzten Schatz hinausbringt.`) : ''}
      ${t.reise && t.reise > 1 ? '' : `<div class="stufen" role="group" aria-label="Wie eilig hat es der Bus?">${Object.entries(R.STUFEN).map(([id, s]) => `<button data-t="stufe" data-k="${id}" aria-pressed="${id === buch.stufe}">${s.name}</button>`).join('')}</div><p class="klein">${R.STUFEN[buch.stufe].text}</p>`}
      <button class="gross" data-t="los">Hinein</button><button class="leise" data-t="zu">Zurück</button>`);
  }
  function regeln() {
    zeig(`<h2>So geht’s</h2>${punkt(bild(`<g transform="translate(0 8) scale(.400)">${B.bus()}</g>`), '<b>Alle zusammen:</b> Bringt die Schätze unten zur Tür hinaus, bevor der Bus fährt. Jeder Zug kostet Zeit.')}
      ${punkt(MOTIV.schieb(), '<b>Einmal schieben:</b> Wer dran ist, wischt über eine Reihe oder Spalte. Vor, nach oder zwischen den Schritten.')}
      ${punkt(feldbild({ o: 10 }, steht(0, 0)), '<b>Vier Schritte gehen:</b> Tippt auf ein markiertes Feld. Schätze hebt ihr von selbst auf, jeder trägt einen.')}
      ${punkt(feldbild({ o: 10 }, `<g transform="translate(30 30) scale(1.700)">${B.zeichen('wurf').replace('<svg', '<svg x="-12" y="-12" width="24" height="24"')}</g>`), '<b>Werfen</b> kostet einen Schritt und geht, so weit der Gang gerade und frei ist: zu Leuten oder gleich in den Bus.')}
      ${punkt(MOTIV.kugel(), NEU.kugel)}
      ${punkt(bild(B.zeichen('undo').replace('<svg', '<svg x="-15" y="-15" width="30" height="30"')), 'Verschoben? Bis ihr auf <b>Fertig</b> tippt, lässt sich alles zurücknehmen.')}
      <button class="gross" data-t="weg">Verstanden</button>`);
  }
  function pause() { zeig(`<h2>${T.name}</h2><button class="gross" data-t="weg">Weiterspielen</button><button class="gross zwei" data-t="regeln">Regeln</button>${T.reise ? '' : '<button class="gross zwei" data-t="nochmal">Tempel neu starten</button>'}<button class="gross zwei" data-t="ton">Ton ${buch.ton ? 'aus' : 'an'}</button><button class="leise" data-t="katalog">Zur Übersicht</button>`); }

  /* ---------- Tempel zeichnen ---------- */
  const ort = (p) => [(p % 6) * 60, Math.floor(p / 6) * 60], TUER = () => [S.tor * 60 + 30, 384];
  const STEH = [[[0, 0]], [[-13, 0], [13, 0]], [[-15, 2], [15, 2], [0, -9]], [[-14, 4], [14, 4], [-14, -11], [14, -11]], [[-17, 4], [0, 4], [17, 4], [-10, -11], [10, -11]], [[-17, 4], [0, 4], [17, 4], [-17, -11], [0, -11], [17, -11]]];
  /** Alles Bewegliche mit Ort, Größe und Bild */
  function wesen(Z) {
    const w = {}, auf = {}; Z.fig.forEach((f, i) => (auf[f.p] = auf[f.p] || []).push(i));
    Z.fig.forEach((f, i) => { const g = auf[f.p], [x, y] = ort(f.p), [a, b] = STEH[g.length - 1][g.indexOf(i)]; w['f' + i] = { p: f.p, x: x + 30 + a, y: y + 49 + b, s: g.length > 1 ? 0.82 : 0.96, z: y + 49 + b, h: B.figur(f.id, FARBE[i], f.z), k: f.id + (f.z || '') }; });
    for (const k of Z.kugeln) { const [x, y] = ort(k.p); w['k' + k.id] = { p: k.p, x: x + 30, y: y + 29, s: 1, z: y + 47, h: B.kugel(), k: 'k', rund: 1 }; }
    if (Z.affe) { const [x, y] = ort(Z.affe.p), g = auf[Z.affe.p]; w.a = { p: Z.affe.p, x: x + 30 + (g ? 16 : 0), y: y + 49 - (g ? 12 : 0), s: 1, z: y + 40, h: B.affe(Z.affe.last !== null, Z.affe.ruh), k: 'a' + (Z.affe.last !== null) + (Z.affe.ruh > 0) }; }
    const liegt = {};
    for (const d of Z.dinge) {
      const e = { h: B.ding(d, Z.tempel), k: 'd', s: 1.15 }; w['d' + d.id] = e; const i = Z.fig.findIndex((f) => f.last.includes(d.id));
      if (d.p >= 0) { const [x, y] = ort(d.p), n = (liegt[d.p] = (liegt[d.p] || 0) + 1) - 1, voll = auf[d.p] || Z.kugeln.some((k) => k.p === d.p) || (Z.affe && Z.affe.p === d.p); Object.assign(e, { p: d.p, x: x + (voll ? 46 : 30) - n * 17, y: y + (voll ? 14 : 31) + n * 3, z: y + (voll ? 60 : 1) }); if (voll) e.s = 0.8; }
      else if (i >= 0) { const f = Z.fig[i], g = w['f' + i], n = f.last.indexOf(d.id), m = f.last.length; Object.assign(e, { p: f.p, x: g.x + (n - (m - 1) / 2) * 17, y: g.y - (f.z === 'platt' ? 26 : f.z === 'ballon' ? 58 : 55) * g.s, z: g.z + 0.5, s: 0.88 }); }
      else if (Z.affe && Z.affe.last === d.id) Object.assign(e, { p: Z.affe.p, x: w.a.x, y: w.a.y - 41, z: w.a.z + 0.5, s: 0.88 });
      else Object.assign(e, { p: -1, x: Z.tor * 60 + 30, y: 384, z: 999, s: 0 });
    }
    return w;
  }
  const NS = 'http://www.w3.org/2000/svg', neuG = (id, wo) => { const g = document.createElementNS(NS, 'g'); g.id = id; wo.append(g); return g; };
  const versatz = (p) => { if (!griff || !griff.fest || p < 0) return [0, 0]; const { achse, k, px } = griff; return achse ? (p % 6 === k ? [0, px] : [0, 0]) : Math.floor(p / 6) === k ? [px, 0] : [0, 0]; };
  function stelle(w) { for (const k in w) { const e = w[k], g = el[k]; if (!g) continue; const [a, b] = versatz(e.p); g.setAttribute('transform', `translate(${(e.x + a).toFixed(1)} ${(e.y + b).toFixed(1)}) ${e.rund && e.dreh ? `rotate(${e.dreh.toFixed(0)})` : ''} scale(${e.s.toFixed(3)})`); } }
  function stellePlatten(Z) { Z.platten.forEach((t, p) => { const g = el['t' + t.id], [x, y] = ort(p), [a, b] = versatz(p); g.setAttribute('transform', `translate(${x + a} ${y + b})`); }); }
  /** Bringt die Bühne genau auf den Stand Z */
  function stimme(Z) {
    Z.platten.forEach((t) => { const g = el['t' + t.id] || (el['t' + t.id] = neuG('t' + t.id, $('#platten'))), k = t.o + (t.art || '') + t.riss + (t.voll || 0); if (g.k !== k) { g.k = k; g.innerHTML = B.platte(t); } }); stellePlatten(Z);
    const w = wesen(Z); for (const k in w) { const g = el[k] || (el[k] = neuG(k, $('#wesen'))); if (g.k !== w[k].k) { g.k = w[k].k; g.innerHTML = w[k].h; } }
    for (const k in el) if (!(k in w) && k[0] !== 't') { el[k].remove(); delete el[k]; }
    stelle(w); Object.keys(w).sort((a, b) => w[a].z - w[b].z).forEach((k) => $('#wesen').append(el[k])); V = w;
    const mk = (Z.warten || 0) + '-' + Z.maul; if ($('#maul').k !== mk) { $('#maul').k = mk; $('#maul').innerHTML = `<g transform="translate(${Z.maul * 60 + 30} -30)">${Z.sollKugeln ? B.maul(false) : ''}${Z.warten ? B.C(0, 12, 11, '#fff') + `<text x="0" y="19" text-anchor="middle" fill="#2b1145">${Z.warten}</text>` : ''}</g>`; }
  }
  function lauf(ms, fn) { const marke = stand; return new Promise((f) => { const d = ms * tempo(); if (d < 8) { fn(1); f(); return; } const t0 = performance.now(); const b = (t) => { if (marke !== stand) { f(); return; } const x = Math.min(1, Math.max(0, (t - t0) / d)); fn(x); x < 1 ? requestAnimationFrame(b) : f(); }; requestAnimationFrame(b); }); }
  const weich = (x) => x * x * (3 - 2 * x);
  /** Gleitet von der Bühne, wie sie ist, zum Stand Z. bogen: wer dabei durch die Luft fliegt */
  async function gleite(Z, ms, bogen = {}, gerade) {
    const a = V, b = wesen(Z), m = {}; for (const k in a) m[k] = { ...a[k] }; for (const k in m) if (el[k] && b[k] && el[k].k !== b[k].k && k[0] !== 'd') { el[k].k = b[k].k; el[k].innerHTML = b[k].h; }
    await lauf(ms, (x) => { const y = gerade ? x : weich(x); for (const k in m) { const p = a[k], q = b[k]; if (!q) { m[k].s = p.s * (1 - x); continue; } m[k].x = p.x + (q.x - p.x) * y; m[k].y = p.y + (q.y - p.y) * y - (bogen[k] || 0) * 4 * x * (1 - x); m[k].s = q.s === 0 ? p.s * (x < 0.85 ? 1 : (1 - x) / 0.15) : p.s + (q.s - p.s) * y; if (q.rund) m[k].dreh = 360 * x * (q.x < p.x ? -1 : p.x === q.x && p.y === q.y ? 0 : 1); } stelle(m); });
    stimme(Z);
  }
  function ruf(x, y, t, ms = 950) { if (!t || !$('#fx')) return; const g = document.createElementNS(NS, 'text'); g.setAttribute('class', 'ruf'); g.setAttribute('text-anchor', 'middle'); g.textContent = t; $('#fx').append(g); const b = Math.min(180, t.length * 5 + 6); x = Math.max(b, Math.min(360 - b, x)); y = Math.max(8, y); lauf(ms, (k) => { g.setAttribute('x', x); g.setAttribute('y', y - 12 * Math.min(1, k * 4)); g.setAttribute('opacity', k > 0.8 ? (1 - k) * 5 : 1); }).then(() => g.remove()); }
  const ruft = (i, was) => { const f = V['f' + i]; ruf(f.x, f.y - 50, eins(X[was])); };
  function staub(x, y, farbe = '#ffe9bd', n = 8) { const g = document.createElementNS(NS, 'g'); $('#fx').append(g); g.innerHTML = B.C(0, 0, 5, farbe).repeat(n); lauf(420, (k) => [...g.children].forEach((c, i) => c.setAttribute('transform', `translate(${x + Math.cos(i * 6.28 / n) * 34 * k} ${y + Math.sin(i * 6.28 / n) * 24 * k}) scale(${1 - k})`))).then(() => g.remove()); }
  function wackel() { lauf(300, (k) => { const t = $('#tempel'); if (t) t.style.transform = k < 1 ? `translate(${Math.sin(k * 30) * 5 * (1 - k)}px, ${Math.cos(k * 24) * 3 * (1 - k)}px)` : ''; }); }

  /* ---------- Ereignisse abspielen ---------- */
  async function spiel(liste) {
    const marke = stand;
    for (const e of liste) {
      if (marke !== stand) return; const Z = e.S;
      switch (e.t) {
        case 'schieb': {
          if (!griff) greif(e.achse, e.k); const von = griff.px, bis = 60 * e.d; Ton.spiel('schieb');
          await lauf(60 + 200 * Math.abs(bis - von) / 60, (x) => { griff.px = von + (bis - von) * weich(x); stelle(V); stellePlatten(griff.S); }); if (marke !== stand) return; lass(); stimme(Z); break; }
        case 'schritt': if (e.rutsch) { Ton.spiel('rutsch'); const g = V['f' + e.i]; staub(g.x, g.y - 20, '#c9a4ff'); } else Ton.spiel('schritt'); await gleite(Z, e.rutsch ? 260 : 150, { ['f' + e.i]: e.rutsch ? 0 : 7 }); break;
        case 'nimm': Ton.spiel('nimm'); ruft(e.i, 'nimm'); await gleite(Z, 200, { ['d' + e.id]: 10 }); break;
        case 'wurf': Ton.spiel('wurf'); ruft(S0dran(e), 'wurf'); if (e.i >= 0) await gleite(Z, 420, { ['d' + e.id]: 46 }); break;
        case 'raus': Ton.spiel('raus'); await gleite(Z, 420, { ['d' + e.id]: 40 }); ruf(...TUER(), eins(X.raus)); staub(...TUER(), '#ffcf33', 10); uhr(Z); break;
        case 'wach': Ton.spiel('wach'); wackel(); meld('Der Dackel ist wach! Die Kugel rollt jetzt drei Felder.'); await warte(1500); break;
        case 'kitzel': Ton.spiel('affe'); ruft(e.i, 'kitzel'); await gleite(Z, 220, { a: 14 }); break;
        case 'ballon': Ton.spiel('ballon'); stimme(Z); ruft(e.i, 'ballon'); uhr(Z); meld(`${name(e.i)} ist aufgepustet! ${leute > 1 ? 'Bitte nur noch mit dicken Backen reden.' : 'Das kostet einen Zug.'}`); await warte(1300); break;
        case 'roll': Ton.spiel('roll'); await gleite(Z, 230, {}, true); break;
        case 'platt': { Ton.spiel('platt'); stimme(Z); wackel(); const f = V['f' + e.i]; staub(f.x, f.y - 8, '#fff', 10); ruft(e.i, 'platt'); uhr(Z); meld(e.weich ? `${name(e.i)} ist platt, aber weich gefallen.` : `${name(e.i)} ist platt! Das kostet einen Zug.`); await warte(1100); break; }
        case 'affeplatt': Ton.spiel('platt'); stimme(Z); staub(V.a.x, V.a.y - 10); await warte(300); break;
        case 'versenkt': { Ton.spiel('versenkt'); await gleite(Z, 420); const [x, y] = ort(e.p); staub(x + 30, y + 30, '#a9a0b5', 10); ruf(x + 30, y + 20, eins(X.versenkt)); await warte(500); break; }
        case 'spuck': { Ton.spiel('spuck'); stimme(Z); const k = Z.kugeln[Z.kugeln.length - 1], q = V['k' + k.id], y = q.y; ruf(q.x, 6, eins(X.spuck)); await lauf(320, (x) => { q.y = -18 + (y + 18) * x; q.s = 0.4 + 0.6 * x; stelle({ ['k' + k.id]: q }); }); wackel(); stimme(Z); break; }
        case 'affe': Ton.spiel('schritt'); await gleite(Z, 190, { a: 12 }); break;
        case 'geklaut': Ton.spiel('affe'); await gleite(Z, 220, { ['d' + e.id]: 12 }); ruf(V.a.x, V.a.y - 52, eins(X.geklaut)); await warte(450); break;
        case 'plumps': Ton.spiel('plumps'); stimme(Z); ruft(e.i, 'plumps'); uhr(Z); meld(`${name(e.i)} plumpst ins Loch und klettert heraus. Das kostet einen Zug.`); await warte(1100); break;
        case 'normal': Ton.spiel('plopp'); stimme(Z); staub(V['f' + e.i].x, V['f' + e.i].y - 20, '#fff', 6); await warte(180); break;
        case 'spreng': Ton.spiel('einsturz'); wackel(); stimme(Z); staub(V['f' + e.i].x, V['f' + e.i].y - 20, '#b8683f', 12); await warte(400); break;
        case 'einsturz': { Ton.spiel('einsturz'); wackel(); stimme(Z); const [x, y] = ort(e.p); staub(x + 30, y + 30, '#b8683f', 12); await warte(420); break; }
        case 'knacks': Ton.spiel('knacks'); stimme(Z); await warte(120); break;
        default: stimme(Z);
      }
    }
  }
  const S0dran = (e) => e.S.dran;
  /* Eine Reihe in die Hand nehmen: Doppelgänger zeigen, was auf der anderen Seite hereinkommt */
  function greif(achse, k) {
    griff = { achse, k, px: 0, fest: true, S: griff && griff.S ? griff.S : S }; const d = achse ? 'y' : 'x', kopie = (id, wo) => { for (const v of [-360, 360]) { const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#' + id); u.setAttribute(d, v); u.setAttribute('class', 'doppel'); wo.append(u); } };
    for (const p of R.linie(achse, k)) kopie('t' + S.platten[p].id, $('#platten')); for (const n in V) if (V[n].p >= 0 && (achse ? V[n].p % 6 === k : Math.floor(V[n].p / 6) === k)) kopie(n, $('#wesen')); $('#wesen').setAttribute('clip-path', `url(#${achse ? 'hoch' : 'quer'})`); $('#marken').innerHTML = $('#spuren').innerHTML = '';
  }
  function lass() { griff = null; document.querySelectorAll('.doppel').forEach((u) => u.remove()); const w = $('#wesen'); if (w) w.removeAttribute('clip-path'); }

  /* ---------- Rundherum ---------- */
  function meld(t) { const p = $('#pult'); p.className = 'still'; p.innerHTML = `<p class="text" role="status">${t}</p>`; }
  function uhr(Z) {
    const u = $('#uhr'); u.className = Z.zeit <= 5 ? 'knapp' : ''; const x = Math.min(100, Z.zeit / Math.max(Z.voll, Z.zeit) * 100), da = Z.geholt.filter((id) => R.ding(Z, id).art !== 'souvenir').length;
    u.innerHTML = `<b>${Z.zeit === 1 ? 'Letzter Zug' : `Noch ${Z.zeit} Züge`}</b><span class="strecke"><i style="width:${x}%"></i><svg viewBox="-50 -8 100 44" style="left:${Math.max(6, x)}%" aria-hidden="true">${B.bus()}</svg></span><span class="beute" aria-label="${da} von ${Z.soll} Schätzen im Bus">${bild(B.SCHATZ[0](), '-13 -13 26 26')}<b>${da}/${Z.soll}</b></span>`;
  }
  function leiste() { $('#leute').innerHTML = S.fig.map((f, i) => `<span class="wer ${i === S.dran ? 'an' : ''}" style="--c:${FARBE[i]}" aria-label="${name(i)}${i === S.dran ? ', am Zug' : ''}">${B.kopf(f.id, FARBE[i], f.z)}</span>`).join(''); }
  function hinweis() {
    const f = S.fig[S.dran], ich = R.LEUTE[f.id], viele = leute > 1, opfer = P.platt.map(name);
    if (modus === 'schieb') return wahl === null ? 'Tippt auf ein Feld. Seine Reihe oder Spalte wird verschoben.' : 'In welche Richtung?';
    if (modus === 'wurf') return 'Wohin damit?'; if (modus === 'angel') return 'Was angelt Kevin?';
    if (opfer.length) return `<b>Achtung:</b> Nach diesem Zug rollt die Kugel über ${opfer.join(' und ')}. Absicht?`;
    if (S.zeit === 1) return '<b>Letzter Zug!</b> Jetzt oder nie.';
    if (T.id === 'schieb' && S.zug < 2 && S.schub) return '<b>Wischt über eine Reihe</b> und bahnt einen Weg zum Schatz. Ihr dürft auch erst gehen.';
    if (f.z === 'platt') return `<b>Platt:</b> ${ich.name} geht diesen Zug durch Mauern.${viele ? ' Und spricht nur ganz dünn.' : ''}`;
    if (f.z === 'ballon') return `<b>Aufgepustet:</b> ${ich.name} schwebt über Löcher, ${f.zr ? 'auch noch im nächsten Zug' : 'aber nur noch in diesem Zug'}.`;
    if (P.loch.length) return 'Gleich fällt die Kugel ins Loch. Schön liegen lassen!';
    if (R.schwer(S, f)) return '<b>Schwerer Dackel:</b> Jeder Schritt zählt doppelt. Werfen kostet nur einen.';
    if (f.last.length && R.wurfziele(S).includes(-1)) return '<b>Freie Bahn zum Bus!</b> Werft den Schatz hinaus.';
    if (S.schritte && S.schub) return ich.text; if (S.schritte) return `Noch ${S.schritte === 1 ? 'ein Schritt' : S.schritte + ' Schritte'}.`; return S.schub ? 'Schieben geht noch.' : 'Alles erledigt.';
  }
  const SPUR = (w, farbe, mitte = 30) => { const q = w.map((p) => ort(p).map((v) => v + mitte)), [x, y] = q[q.length - 1], [a, b] = q[q.length - 2] || [x, y], r = Math.atan2(y - b, x - a) * 180 / Math.PI, d = 'M' + q.map((v) => v.join(' ')).join('L'); return q.length < 2 ? '' : `<path class="spur" d="${d}" stroke="#fff" stroke-width="9"/><path class="spur" d="${d}" stroke="${farbe}" stroke-width="5" stroke-dasharray="1 9"/><path d="M-9-10L9 0-9 10z" transform="translate(${x} ${y}) rotate(${r})" fill="${farbe}" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/>`; };
  function marken() {
    W = R.wege(S); P = R.vorschau(S); let m = '';
    if (modus === 'schieb') { if (wahl !== null) m = `<rect class="wahl" y="${Math.floor(wahl / 6) * 60}" width="360" height="60"/><rect class="wahl" x="${wahl % 6 * 60}" width="60" height="360"/><rect class="wahl kern" x="${wahl % 6 * 60 + 2}" y="${Math.floor(wahl / 6) * 60 + 2}" width="56" height="56" rx="6"/>`; }
    else if (!modus) for (const q in W) { const [x, y] = ort(+q); m += `<rect class="geht" x="${x + 6}" y="${y + 6}" width="48" height="48" rx="9"/>`; }
    if (!modus) { const [x, y] = ort(S.fig[S.dran].p); m += `<ellipse cx="${x + 30}" cy="${y + 48}" rx="25" ry="9" fill="none" stroke="#fff" stroke-width="3.500"/>`; }
    $('#marken').innerHTML = m; $('#spuren').innerHTML = (P.affe.length > 1 ? SPUR(P.affe, '#7a4a2c', 33) : '') + P.kugeln.map((w) => SPUR(w, '#d8402f')).join('') + P.platt.map((i) => { const f = V['f' + i]; return `<circle class="gefahr" cx="${f.x + 15}" cy="${f.y - 44}" r="10"/><text class="ausruf" x="${f.x + 15}" y="${f.y - 37}" text-anchor="middle">!</text>`; }).join('');
    document.querySelectorAll('.feld').forEach((r, p) => r.setAttribute('aria-label', `Reihe ${Math.floor(p / 6) + 1}, Spalte ${p % 6 + 1}${p in W ? ', erreichbar' : ''}`));
  }
  const knopf = (t, z, text, x = '') => `<button class="knopf ${text ? '' : 'schmal'}" data-t="${t}" ${x}>${B.zeichen(z)}${text || ''}</button>`;
  function pult() {
    const p = $('#pult'), f = S.fig[S.dran], i = S.dran, c = R.schubPreis(S), max = Math.max(S.schritte, 4 + (f.id === 0) + (S.plus.schuhe || 0)); p.className = ''; p.style.setProperty('--c', FARBE[i]); p.style.setProperty('--auf', AUF[i]); $('#tempel').style.setProperty('--c', FARBE[i]);
    let k; const zurueckKnopf = knopf('ab', 'undo', '', 'aria-label="Abbrechen"');
    if (modus === 'schieb') k = zurueckKnopf + (wahl === null ? '' : [['links', 0, -1, 'nach links'], ['rechts', 0, 1, 'nach rechts'], ['hoch', 1, -1, 'nach oben'], ['runter', 1, 1, 'nach unten']].map(([z, a, d, n]) => `<button class="knopf pfeil" data-t="pfeil" data-a="${a}" data-d="${d}" aria-label="${n}">${B.zeichen(z)}</button>`).join(''));
    else if (modus === 'wurf') k = zurueckKnopf + R.wurfziele(S).map((j) => (j < 0 ? `<button class="knopf gesicht" data-t="wurf" data-k="-1" style="--f:#ffcf33" aria-label="In den Bus">${bild(B.bus(), '-50 -8 100 44')}</button>` : `<button class="knopf gesicht" data-t="wurf" data-k="${j}" style="--f:${FARBE[j]}" aria-label="Zu ${name(j)}">${B.kopf(S.fig[j].id, FARBE[j], S.fig[j].z)}</button>`)).join('');
    else if (modus === 'angel') k = zurueckKnopf + R.angelbar(S).map((id) => `<button class="knopf gesicht" data-t="angel" data-k="${id}" style="--f:#ffcf33" aria-label="Schatz angeln">${bild(B.ding(R.ding(S, id), S.tempel), '-15 -15 30 30')}</button>`).join('');
    else k = knopf('schieb', 'schub', 'Schieben', c < 0 ? 'disabled' : '') + (f.last.length ? knopf('wurf', 'wurf', 'Werfen', R.wurfziele(S).length ? '' : 'disabled') : '') + (R.angelbar(S).length ? knopf('angel', 'angel', 'Angeln') : '') + knopf('undo', 'undo', '', `aria-label="Zurücknehmen" ${zurueck.length ? '' : 'disabled'}`) + `<button class="gross ${!S.schritte && c < 0 ? 'los' : ''}" data-t="fertig">Fertig</button>`;
    p.innerHTML = `<div><div class="kopfzeile"><b>${R.LEUTE[f.id].name}</b><span class="fuesse" aria-label="${S.schritte} Schritte übrig">${Array.from({ length: max }, (_, n) => `<span class="${n < S.schritte ? '' : 'weg'}">${B.zeichen('fuss')}</span>`).join('')}</span></div><p class="text">${hinweis()}</p></div><div class="knoepfe">${k}</div>`;
  }
  function zeige() { leiste(); uhr(S); stimme(S); marken(); pult(); }

  /* ---------- Ablauf ---------- */
  function buehne() {
    stand++; laeuft = false; el = {}; zurueck = []; modus = wahl = griff = null; blatt.hidden = true; const [x] = TUER();
    app.innerHTML = `<div class="spiel"><header><button class="rund" data-t="pause" aria-label="Menü">${B.zeichen('menue')}</button><div id="leute"></div></header><div id="uhr"></div>
      <div id="brett"><svg id="tempel" viewBox="-4 -34 368 440"><defs><clipPath id="quer"><rect y="-80" width="360" height="560"/></clipPath><clipPath id="hoch"><rect x="-40" width="440" height="360"/></clipPath><clipPath id="ganz"><rect width="360" height="360"/></clipPath></defs>
      <g id="maul"></g><rect x="-4" y="-4" width="368" height="368" rx="9" fill="#5e3318"/><g id="bus"><g transform="translate(${x < 100 ? x + 12 : x > 260 ? x - 12 : x} 373)">${B.bus()}</g></g><path d="M${x - 17} 358h34v9h-34z" fill="${B.WEG}"/><path d="M${x - 17} 368h34l-17 12z" fill="#ffcf33" stroke="#2b1145" stroke-width="2.500" stroke-linejoin="round" class="nurbild"/>
      <g clip-path="url(#ganz)"><g id="platten"></g></g><g id="marken" class="nurbild"></g><g id="wesen" class="nurbild"></g><g id="spuren" class="nurbild"></g><g id="fx" class="nurbild"></g><g>${Array.from({ length: 36 }, (_, p) => `<rect class="feld" role="button" tabindex="0" data-t="feld" data-k="${p}" x="${ort(p)[0]}" y="${ort(p)[1]}" width="60" height="60"/>`).join('')}</g></svg></div><div id="pult"></div></div>`;
    zeige();
  }
  function starte(t, plus = {}, zeit = null) { T = t; S = R.neu(t, crew(), buch.stufe, plus, zeit); speichern(); buehne(); if (!buch.gelesen) { buch.gelesen = true; sichern(); regeln(); } }
  const speichern = () => merk('lauf', S && !S.ende ? { S, T, leute, crew: buch.crew } : null);
  /** Ein Handgriff des Spielers: rechnen, zeigen, wieder freigeben */
  async function tu(fn, ohneZurueck) {
    if (laeuft || !S || S.ende) return; laeuft = true; modus = wahl = null; const alt = R.klon(S), marke = stand; if (!griff) $('#marken').innerHTML = $('#spuren').innerHTML = ''; $('#pult').querySelectorAll('button').forEach((b) => { b.disabled = true; });
    const e = R.mitschrift(() => fn(S)); if (e.length) { ohneZurueck ? (zurueck = []) : zurueck.push(alt); } if (ohneZurueck || S.ende) speichern(); await spiel(e); if (marke !== stand) return; if (griff) lass(); laeuft = false; if (S.ende) { leiste(); uhr(S); stimme(S); await schluss(); } else zeige();
  }
  async function schluss() {
    laeuft = true; const marke = stand, sieg = S.ende === 'sieg'; let rek = false, neuFund = false; const st = R.sterne(S), hatS = S.geholt.some((id) => R.ding(S, id).art === 'souvenir');
    if (sieg) { if (T.reise) { rek = T.reise > (buch.reise[leute] || 0); if (rek) buch.reise[leute] = T.reise; } else { buch.sterne[T.id] = Math.max(buch.sterne[T.id] || 0, st); if (hatS && !buch.regal[T.id]) { buch.regal[T.id] = 1; neuFund = true; } } sichern(); if (!T.reise || rek) for (let i = 0; i < leute; i++) Bande.win(i); }
    meld(sieg ? 'Alles im Bus! Schnell einsteigen!' : 'Der Bus fährt ab. Ohne euch.'); Ton.spiel('hupe'); await warte(700); Ton.spiel(sieg ? 'sieg' : 'aus'); const b = $('#bus'); await lauf(1100, (x) => b.setAttribute('transform', `translate(${520 * x * x} 0)`)); if (marke !== stand) return; laeuft = false;
    const reihe = `<svg class="bild" viewBox="${-26 * S.fig.length - 4} -58 ${52 * S.fig.length + 8} 64" aria-hidden="true">${S.fig.map((f, i) => `<g transform="translate(${(i - (S.fig.length - 1) / 2) * 52} 0)">${B.figur(f.id, FARBE[i], sieg ? null : 'traurig')}</g>`).join('')}</svg>`;
    if (!sieg) { zeig(`<h2>Bus verpasst</h2>${reihe}<p>${eins(X.aus)}</p>${T.reise ? `<p><b>Rundreise vorbei.</b> Geschaffte Tempel: ${T.reise - 1}</p>` : `<p>${S.geholt.filter((id) => R.ding(S, id).art !== 'souvenir').length} von ${S.soll} Schätzen waren schon drin.</p>`}<button class="gross" data-t="${T.reise ? 'reise' : 'nochmal'}">Noch einmal</button><button class="leise" data-t="katalog">Zur Übersicht</button>`, 'mitte ende'); return; }
    const funde = `<div class="fund">${S.geholt.map((id) => bild(B.ding(R.ding(S, id), S.tempel), '-15 -15 30 30')).join('')}</div>`;
    if (T.reise) { const plus = S.plus, a = R.angebot(plus, T.same + S.zug); merk('lauf', { zwischen: true, S, T, leute, crew: buch.crew }); zeig(`<h2>${T.reise === 1 ? 'Ein Tempel' : T.reise + ' Tempel'} geschafft</h2>${rek ? `<p><b>Neuer Rekord ${ZU[leute]}!</b></p>` : ''}<p>${S.zeit === 0 ? 'Keine Restzeit' : S.zeit === 1 ? 'Ein Zug Restzeit' : Math.min(R.REST, S.zeit) + ' Züge Restzeit'} im Gepäck${S.zeit > R.REST ? ', mehr passt nicht hinein' : ''}. Was kauft ihr am Kiosk?</p>${a.map((k) => `<button class="angebot" data-t="kauf" data-k="${k}">${bild(B.PLUS[k](), '-16 -16 32 32')}<span><b>${R.PLUS[k].name}</b><small>${R.PLUS[k].text}</small></span></button>`).join('')}<button class="leise" data-t="katalog">Später weiter</button>`, 'mitte ende'); return; }
    const i = R.TEMPEL.findIndex((t) => t.id === T.id), fehlt = [S.zeit < R.PUFFER ? `mit mindestens ${R.PUFFER} Zügen Rest fertig sein` : '', hatS ? '' : `das Mitbringsel (${T.souvenir}) mitnehmen`].filter(Boolean);
    zeig(`<h2>Steinreich!</h2>${sternreihe(st)}${reihe}${funde}<p>${neuFund ? `<b>${T.souvenir}</b> steht jetzt im Regal. ` : ''}${eins(X.sieg)}</p>${fehlt.length ? `<p class="klein">Für mehr Sterne: ${fehlt.join(' und ')}.</p>` : ''}${i < 9 ? '<button class="gross" data-t="naechster">Nächster Tempel</button>' : '<button class="gross" data-t="reise">Auf zur Rundreise</button>'}<button class="gross zwei" data-t="nochmal">Noch einmal</button><button class="leise" data-t="katalog">Zur Übersicht</button>`, 'mitte ende');
  }
  function feld(p) {
    if (laeuft || !S || S.ende) return; if (modus === 'schieb') { wahl = p; marken(); pult(); return; }
    if (modus === 'wurf') { const j = R.wurfziele(S).find((i) => i >= 0 && S.fig[i].p === p); if (j !== undefined) { tu((s) => R.wirf(s, j)); return; } modus = null; marken(); pult(); }
    if (p in W) { const w = W[p]; tu((s) => R.geh(s, w)); } else if (p !== S.fig[S.dran].p) Ton.spiel('nein');
  }
  let gezogen = false;
  const TUN = {
    heim: () => Bande.home(), ton: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); Ton.wecke(); S ? pause() : katalog(); }, regeln, weg: () => { blatt.hidden = true; }, zu: () => { blatt.hidden = true; }, pause: () => { if (!laeuft) pause(); }, katalog: () => { leute = Bande.players || buch.leute; katalog(); },
    leute: (k) => { leute = buch.leute = +k; sichern(); katalog(); }, crew: (k) => { const n = figuren(), rest = buch.crew.splice(n); if (rest.length) { const neu = rest.shift(); rest.push(buch.crew[k]); buch.crew[k] = neu; } buch.crew.push(...rest); sichern(); const y = $('.katalog').scrollTop; katalog(); $('.katalog').scrollTop = y; },
    tempel: (k) => briefing(R.TEMPEL[k]), reise: () => briefing(R.reise(0, 1 + Math.floor(Math.random() * 1e6))), stufe: (k) => { buch.stufe = k; sichern(); briefing(T); }, los: () => { if (T.reise) T.basis = T.same; starte(T, {}, T.reise ? R.reisezeit(T, figuren(), buch.stufe) : null); }, nochmal: () => starte(T), naechster: () => { katalog(); briefing(R.TEMPEL[R.TEMPEL.findIndex((t) => t.id === T.id) + 1]); },
    weiter: () => { const l = lies('lauf', null); if (!l) { katalog(); return; } leute = l.leute; buch.crew = l.crew; T = l.T; S = l.S; buehne(); if (l.zwischen) { S.ende = 'sieg'; schluss(); } },
    kauf: (k) => { const plus = { ...S.plus }, n = T.reise; plus[k] = (plus[k] || 0) + 1; const t = R.reise(n, T.basis); t.basis = T.basis; starte(t, plus, Math.min(R.REST, S.zeit) + R.reisezeit(t, figuren(), buch.stufe) + (k === 'kaffee' ? 5 : 0)); briefing(t); blatt.querySelector('[data-t=los]').dataset.t = 'weg'; blatt.querySelector('[data-t=zu]').remove(); },
    feld: (k) => { if (!gezogen) feld(+k); }, ab: () => { modus = wahl = null; marken(); pult(); }, schieb: () => { modus = 'schieb'; wahl = null; marken(); pult(); }, pfeil: (k, d) => { const p = wahl, a = +d.a; tu((s) => R.schieb(s, a, a ? p % 6 : Math.floor(p / 6), +d.d)); },
    wurf: (k) => { if (k !== undefined) { tu((s) => R.wirf(s, +k)); return; } const z = R.wurfziele(S); if (z.length === 1) tu((s) => R.wirf(s, z[0])); else { modus = 'wurf'; marken(); pult(); } }, angel: (k) => { const z = R.angelbar(S); if (k !== undefined || z.length === 1) tu((s) => R.angel(s, k === undefined ? z[0] : +k)); else { modus = 'angel'; marken(); pult(); } },
    undo: () => { if (laeuft || !zurueck.length) return; S = zurueck.pop(); modus = wahl = null; zeige(); }, fertig: () => tu((s) => R.ende(s), true).then(() => { if (S && !S.ende) Ton.spiel('dran'); }),
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; Ton.wecke(); if (laeuft && !['pause', 'weg', 'katalog'].includes(b.dataset.t)) return; if (b.dataset.t !== 'feld') Ton.spiel('klick'); TUN[b.dataset.t](b.dataset.k, b.dataset); });
  document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('feld')) { e.preventDefault(); gezogen = false; feld(+e.target.dataset.k); } });

  /* Wischen: ab zehn Einheiten greift die Reihe oder Spalte unter dem Finger */
  let start = null; const punktAuf = (e) => { const m = $('#tempel').getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  document.addEventListener('pointerdown', (e) => { gezogen = false; start = null; if (!S || S.ende || laeuft || !blatt.hidden || !e.isPrimary || !e.target.closest('#tempel')) return; const [x, y] = punktAuf(e); if (x < 0 || y < 0 || x >= 360 || y >= 360) return; start = [x, y]; });
  document.addEventListener('pointermove', (e) => {
    if (!start || laeuft || !S) return; const [x, y] = punktAuf(e), dx = x - start[0], dy = y - start[1];
    if (!griff) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return; gezogen = true; if (R.schubPreis(S) < 0) { start = null; Ton.spiel('nein'); const t = $('#pult .text'); if (t) t.innerHTML = `<b>${R.LEUTE[S.fig[S.dran].id].name} hat schon geschoben.</b> Einmal pro Zug.`; return; } const a = Math.abs(dy) > Math.abs(dx) ? 1 : 0; greif(a, Math.floor((a ? start[0] : start[1]) / 60)); }
    griff.px = Math.max(-60, Math.min(60, griff.achse ? dy : dx)); stelle(V); stellePlatten(S);
  });
  const los = (ab) => async () => { if (!start) return; start = null; if (!griff || laeuft) return; const { achse, k, px } = griff; if (!ab && Math.abs(px) > 22) { tu((s) => { griff.S = R.klon(s); R.schieb(s, achse, k, Math.sign(px)); }); return; } laeuft = true; await lauf(120, (x) => { griff.px = px * (1 - x); stelle(V); stellePlatten(S); }); lass(); laeuft = false; if (S) zeige(); };
  document.addEventListener('pointerup', los(false)); document.addEventListener('pointercancel', los(true));

  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; } };
  katalog();
})();
