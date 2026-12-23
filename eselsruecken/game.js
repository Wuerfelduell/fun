/* Eselsrücken, die Bedienung: Menü, Abfahrtstafel, Tippen, Ablauf einer Schicht. */
(() => {
  'use strict';
  const { C, name } = Esel, $ = (s) => document.querySelector(s), START = 6 * 60, KEY = 'eselsruecken.v1';
  const el = (t, k, h) => { const e = document.createElement(t); if (k) e.className = k; if (h !== undefined) e.innerHTML = h; return e; };
  let stand = { sterne: [], rekord: 0, punkte: [], tag: null, lauf: null }; try { stand = { ...stand, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* ohne Speicher */ }
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) { /* egal */ } };
  let g = null, nr = 0, pause = true, ui = { t: 0 }, bildAlt = '', letzteSaat = -1;
  // nr: 0 bis 14 Schicht, dazu DAUER, TAG, WETTE. auftrag: womit sich der Plan genau so wieder bauen lässt. protokoll: jeder Handgriff mit seinem Zeitschritt
  const DAUER = -1, TAG = -2, WETTE = -3, FASSUNG = 2; let auftrag = null, protokoll = [], wette = null;
  const heute = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }, tagText = (d) => `${d % 100}.${Math.floor(d / 100) % 100}.`;
  const planen = (a) => a.nr === DAUER ? Plan.dauer(a.saat) : a.nr === TAG ? Plan.tag(a.saat) : a.nr === WETTE ? (a.platz === undefined ? Plan.wette(a.saat, a.auto) : Plan.wetteKurz(a.saat, a.auto, a.platz)) : Plan.schicht(a.nr, a.saat);
  /** Jeder Handgriff läuft hier durch, damit eine unterbrochene Schicht nachgespielt werden kann. */
  const HAND = {
    stelle: (q, i) => q.stelle(q.yard.weichen[i]), stufe: (q, i) => { q.stufe = i; }, hole: (q) => q.hole(), druecke: (q, an) => q.druecke(an), setze: (q, k) => q.setze(k),
    ziehe: (q, i, id) => q.ziehe(i, id === null ? null : q.frei.find((c) => c.id === id)), fahre: (q, i, z) => q.fahre(i, z === null ? null : q.zuege[z]),
  };
  function hand(was, ...a) { protokoll.push([g.n, was, ...a]); return HAND[was](g, ...a); }
  function merke() { if (!g || nr === WETTE) return; stand.lauf = g.aus ? null : { f: FASSUNG, auftrag, n: g.n, protokoll }; sichern(); }

  const STERN = '<path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/>';
  const sterne = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((i) => `<svg viewBox="0 0 24 24" class="${i <= n ? 'an' : ''}">${STERN}</svg>`).join('')}</span>`;
  const LOK = '<svg viewBox="0 0 17 15"><path d="M0 11V6h9V2h7v9z"/><path d="M11 4h3v3h-3z" fill="#222c3a"/><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/></svg>';
  const zeit = (s) => { const m = START + Math.floor(s / C.MINUTE); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
  const chip = (n) => `<i class="chip ${n[0]}" style="font-style:normal">${n}</i>`;

  /* ---------- Blätter ---------- */
  function blatt(inhalt, ueber) { pause = true; Ton.bremse(false); const b = $('#blatt'); b.className = ueber ? 'ueber' : ''; b.replaceChildren(inhalt); b.hidden = false; b.scrollTop = 0; }
  const zu = () => { $('#blatt').hidden = true; pause = false; };
  const knopf = (text, tu, k = '') => { const b = el('button', 'knopf ' + k, text); b.onclick = () => { Ton.an(); Ton.spiel('tipp'); tu(); }; return b; };
  function zettel(titel, teile, knoepfe) { ui.spul = false; const w = el('div'), z = el('div', 'zettel'); z.append(el('h2', '', titel), ...teile, ...knoepfe); w.append(z); blatt(w, true); }
  const regeln = (a) => el('ul', 'regeln', a.map((r) => `<li>${r}</li>`).join(''));

  function menue() {
    g = null; wette = null; const w = el('div', 'dunkel'), t = el('div', 'titel', '<img src="../spiele/art/eselsruecken.svg" alt=""><h1>Esels&shy;rücken</h1>'), l = el('div', 'liste'), mehr = el('div', 'liste');
    const dran = Plan.SCHICHTEN.findIndex((_, i) => !stand.sterne[i]), naechste = dran < 0 ? Plan.SCHICHTEN.length : dran, weiter = stand.lauf && stand.lauf.f === FASSUNG;
    const zeile = (ziel, k, text, rechts, tu, zu, hell) => { const b = el('button', 'schicht' + (hell ? ' dran' : ''), `<b>${k}</b><span>${text}</span>${rechts}`); b.disabled = !!zu; b.onclick = () => { Ton.an(); tu(); }; ziel.append(b); };
    if (weiter) { const q = stand.lauf.auftrag.nr; zeile(mehr, '▶', 'Weiterspielen', q === DAUER ? 'Dauerdienst' : q === TAG ? 'Tagesdienst' : `Schicht ${q + 1}`, fortsetzen, false, true); }
    zeile(mehr, tagText(heute()), 'Tagesdienst', stand.tag && stand.tag.d === heute() ? `${stand.tag.p} Punkte` : naechste < 4 ? 'nach Schicht 4' : '', () => beginne(TAG), naechste < 4);
    zeile(mehr, '∞', 'Dauerdienst', stand.rekord ? `${stand.rekord} Züge` : naechste < 4 ? 'nach Schicht 4' : '', () => beginne(DAUER), naechste < 4);
    zeile(mehr, 'VS', 'Wettdienst', '2 bis 6 Leute', wettmenue);
    Plan.SCHICHTEN.forEach((s, i) => zeile(l, i + 1, s.name, `${stand.punkte[i] ? `<small>${stand.punkte[i]}</small>` : ''}${stand.sterne[i] ? sterne(stand.sterne[i]) : ''}`, () => beginne(i), i > naechste, !weiter && i === naechste));
    w.append(t, mehr, l, knopf('Zur Spielauswahl', () => Bande.home(), 'zwei')); blatt(w);
  }
  function aufbauen(a) {
    auftrag = a; nr = a.nr; protokoll = []; g = Esel.spiel(planen(a)); ui = { t: 0, zug: null, wahl: null }; bildAlt = ''; Bild.neu(); $('#toast').hidden = true; $('#tafel').scrollLeft = 0; zu(); Bild.groesse($('#bild')); zeige(); Bild.male(g, ui);
  }
  function beginne(i) {
    let saat = i === TAG ? heute() : Date.now() % 1e6; if (i >= 0) { do saat = Math.floor(Math.random() * 40); while (saat === letzteSaat); letzteSaat = saat; saat += 100 * i; }
    aufbauen({ nr: i, saat }); const p = g.plan;
    if (i === DAUER) zettel('Dauerdienst', [regeln(['Es kommen immer neue Züge, und der Takt wird enger. Später friert auch mal eine Weiche ein.', 'Bei 30 Minuten Verspätung kippt der Fahrplan.'])], [knopf('Los', los)]);
    else if (i === TAG) { const h = [p.eis && 'Frost: vereiste Weichen ein paarmal antippen.', p.wind && 'Gegenwind, sobald sich der Windsack füllt.', p.sperre && 'Ein Gleis ist gesperrt.', p.ein.some((e) => e.cars.some((c) => c.verbot)) && 'Wagen mit drei Dreiecken dürfen nicht rollen. Am Berg antippen, dann bringt die Berglok sie hinunter.', p.ein.some((e) => e.cars.some((c) => c.rid)) && 'Gefahrgut: zwischen Raute 1 und Raute 3 gehört ein Schutzwagen.', p.ein.some((e) => e.cars.some((c) => c.ohneBremse)) && 'Wagen ohne Bremse: Vom letzten und vorletzten muss einer bremsen.'].filter(Boolean); zettel(`Tagesdienst ${tagText(auftrag.saat)}`, [regeln(['Ein Fahrplan nur für heute. Morgen gibt es einen neuen.', ...h])], [knopf('Los', los)]); } else zettel(`${i + 1}. ${Plan.SCHICHTEN[i].name}`, [regeln(Plan.SCHICHTEN[i].neu || ['Keine neue Vorschrift. Dafür mehr Wagen.'])], [knopf('Schicht beginnen', los)]);
  }
  function fortsetzen() {
    const l = stand.lauf; aufbauen(l.auftrag); let k = 0;
    try { while (g.n < l.n && !g.aus) { while (k < l.protokoll.length && l.protokoll[k][0] === g.n) { const [, was, ...a] = l.protokoll[k++]; HAND[was](g, ...a); } g.schritt(1 / 60); } while (k < l.protokoll.length) { const [, was, ...a] = l.protokoll[k++]; HAND[was](g, ...a); } } catch (e) { stand.lauf = null; sichern(); menue(); return; }
    protokoll = l.protokoll; g.ereignis.length = 0; ui.t = g.t; bildAlt = ''; zeige(); Bild.male(g, ui); zettel('Willkommen zurück', [el('p', '', `Es ist ${zeit(g.t)}, alles steht noch so da.`)], [knopf('Weiter', zu)]);
  }

  /* ---------- Wettdienst: nacheinander derselbe Fahrplan ---------- */
  function wettmenue() {
    let n = Bande.players > 1 ? Bande.players : 2; const regel = el('ul', 'regeln'), wahl = el('div', 'wahl'), auf = () => { wahl.replaceChildren(...[2, 3, 4, 5, 6].map((k) => { const b = el('button', k === n ? 'an' : '', k); b.setAttribute('aria-label', `${k} Leute`); b.onclick = () => { Ton.an(); Ton.spiel('tipp'); n = k; auf(); }; return b; })); regel.innerHTML = `<li>${n > 4 ? 'Reihum fährt jeder zwei Züge. Die Wagen stehen bei jedem anders, sind aber gleich schwer zu sortieren. Zuschauen ist erlaubt.' : 'Reihum fährt jeder denselben kurzen Fahrplan. Die anderen schauen weg.'}</li><li>Jeder Zug bringt 100 Punkte und 3 extra je Minute vor Plan. Verspätung und Bruch kosten.</li>`; }; auf();
    const start = (auto) => { wette = { n, auto, saat: Math.floor(Math.random() * 1e5), p: [] }; dran(); };
    zettel('Wettdienst', [regel, wahl], [knopf('Automatische Bremse', () => start(true)), knopf('Handbremse', () => start(false), 'zwei'), knopf('Zurück', menue, 'zwei')]);
  }
  const farbig = (i) => `<i class="punkt" style="background:${Bande.colors[i]}"></i>`;
  const rang = (p) => el('div', 'rang', p.map((q, k) => [q, k]).sort((a, b) => b[0] - a[0]).map(([q, k]) => `<div>${farbig(k)}<span>${Bande.names[k]}</span><b>${q}</b></div>`).join(''));
  function dran() { const i = wette.p.length; aufbauen({ nr: WETTE, saat: wette.saat, auto: wette.auto, ...(wette.n > 4 ? { platz: i } : {}) }); zettel(`${farbig(i)}${Bande.names[i]} ist dran`, [el('p', '', i ? `Zu schlagen: ${Math.max(...wette.p)} Punkte.` : 'Gib das Handy weiter, sobald du fertig bist.'), ...(i > 1 ? [rang(wette.p)] : [])], [knopf('Los', los)]); }
  function wettende() {
    const i = wette.p.length, p = g.punkte(); wette.p.push(p); if (wette.p.length < wette.n) { zettel(`${farbig(i)}${p} Punkte`, [el('p', '', `Handy an ${Bande.names[i + 1]} geben.`)], [knopf('Weiter', dran)]); return; }
    const r = wette.p.map((q, k) => [q, k]).sort((a, b) => b[0] - a[0]), beste = r.filter((q) => q[0] === r[0][0]); beste.forEach((q) => Bande.win(q[1])); Ton.spiel('gut'); const w = wette;
    zettel(beste.length > 1 ? 'Unentschieden' : `${Bande.names[r[0][1]]} gewinnt`, [rang(wette.p)], [knopf('Revanche', () => { wette = { ...w, saat: Math.floor(Math.random() * 1e5), p: [] }; dran(); }), knopf('Alle Schichten', menue, 'zwei')]);
  }
  const los = () => { zu(); hand('hole'); zeige(); };
  function pausiere() {
    if (!g || pause) return; merke();
    zettel('Pause', [], [knopf('Weiter', zu), knopf('Vorschriften', vorschrift, 'zwei'), ...(nr === WETTE ? [] : [knopf('Neu anfangen', () => beginne(nr), 'zwei')]), knopf(Ton.stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { Ton.um(); zu(); pausiere(); }, 'zwei'), knopf('Andere Schicht', menue, 'zwei'), knopf('Zur Spielauswahl', () => Bande.home(), 'zwei')]);
  }
  function vorschrift() {
    const bis = Math.max(nr < 0 ? 12 : nr, stand.sterne.length), a = Plan.SCHICHTEN.slice(0, bis + 1).flatMap((s) => s.neu || []); zettel('Vorschriften', [regeln(a)], [knopf('Zurück', () => { zu(); pausiere(); })]);
  }
  function ende() {
    if (nr === WETTE) { wettende(); return; }
    merke(); const v = g.verspaetung(), raus = g.zuege.filter((z) => z.weg).length, n = g.sterne(), p = g.punkte(), wert = el('div', 'werte', [[raus, raus === 1 ? 'Zug raus' : 'Züge raus'], [v, 'Min. Verspätung'], [g.schaden, 'Bruch'], ...(nr === DAUER ? [] : [[p, 'Punkte']])].map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join(''));
    const neu = () => beginne(nr), plan = (t) => knopf(t, menue, 'zwei');
    if (nr === DAUER) { const re = raus > stand.rekord; if (re) { stand.rekord = raus; sichern(); } zettel(re ? 'Neuer Rekord' : 'Der Fahrplan ist gekippt', [wert], [knopf('Nochmal', neu), plan('Alle Schichten')]); if (re) Ton.spiel('gut'); return; }
    if (!n) { Ton.spiel('esel'); zettel('Der Fahrplan ist gekippt', [el('p', '', `${g.plan.grenze} Minuten Verspätung sind zusammengekommen.`), wert], [knopf('Nochmal', neu), plan('Alle Schichten')]); return; }
    Ton.spiel('gut'); if (n === 3) Bande.win(0);
    if (nr === TAG) { const alt = stand.tag && stand.tag.d === auftrag.saat ? stand.tag.p : 0; stand.tag = { d: auftrag.saat, p: Math.max(alt, p) }; sichern(); zettel(p > alt && alt ? 'Tagesrekord' : 'Tagesdienst geschafft', [el('div', 'gross', sterne(n)), wert, ...(alt ? [el('p', '', `Dein Bestwert heute: ${stand.tag.p} Punkte.`)] : [])], [knopf('Nochmal', neu), plan('Alle Schichten')]); return; }
    const alt = stand.punkte[nr] || 0; stand.sterne[nr] = Math.max(stand.sterne[nr] || 0, n); stand.punkte[nr] = Math.max(alt, p); sichern();
    const mehr = nr + 1 < Plan.SCHICHTEN.length, grund = n === 3 ? 'Alles pünktlich und heil angekommen.' : 'Drei Sterne gibt es für höchstens 2 Minuten Verspätung ohne Bruch.';
    zettel(alt && p > alt ? 'Neuer Bestwert' : 'Schicht geschafft', [el('div', 'gross', sterne(n)), el('p', '', grund), wert], [mehr ? knopf('Nächste Schicht', () => beginne(nr + 1)) : knopf('Tagesdienst', () => beginne(TAG)), knopf('Nochmal', neu, 'zwei'), plan('Alle Schichten')]);
  }
  let toastUhr = 0;
  function toast(text, boese) { const t = $('#toast'); t.textContent = text; t.className = boese ? 'boese' : ''; t.hidden = false; toastUhr = 2 + text.length * 0.045; }
  $('#toast').onclick = () => { $('#toast').hidden = true; };

  /* ---------- Anzeige ---------- */
  function zeige() {
    if (!g) return; const v = g.verspaetung(), B = g.berg, wart = g.wartend(), offen = g.zuege.filter((z) => !z.weg);
    if (ui.wahl && ui.wahl.set.some((c) => !(ui.wahl.berg ? B.cars : g.frei).includes(c))) ui.wahl = ui.vor = null;
    if (!ui.wahl) ui.vor = null; if (B.cars.length || g.kannHolen() || !g.ein.some((e) => !e.drin)) ui.spul = false;
    if (ui.zug && ui.zug.weg) ui.zug = null;
    const sicht = g.plan.dauer ? offen.slice(0, 6) : g.zuege.slice().sort((a, b) => !!a.weg - !!b.weg || a.at - b.at);
    const teile = [zeit(g.t), v, sicht.map((z) => [z.id, z.weg ? 1 : 0, g.spaet(z), z.strafe, ui.zug === z]).join(';'), wart.map((e) => e.cars.length).join(), B.zustand, B.druck, B.cars.length > 0, g.stufe, ui.wahl ? [ui.wahl.set.length, ui.wahl.luft, !!ui.wahl.berg, !!ui.vor] : '', ui.spul, g.rollt()].join('|');
    if (teile === bildAlt) return; bildAlt = teile;
    $('#uhr').textContent = zeit(g.t); $('#balken i').style.transform = `scaleX(${Math.min(1, v / g.plan.grenze)})`; $('#balken span').textContent = `Verspätung ${v} von ${g.plan.grenze} min`;
    $('#tafel').replaceChildren(...sicht.map((z) => {
      const s = g.spaet(z) + z.strafe, b = el('button', `zug${z.weg ? ' weg' : ''}${ui.zug === z ? ' an' : ''}`, `<span class="z">${zeit(z.at)}${s ? `<em>+${s}</em>` : ''}</span><span class="reihe">${LOK}${z.soll.map(chip).join('')}</span>`);
      b.disabled = !!z.weg; b.dataset.zug = z.id; b.onclick = () => { Ton.an(); Ton.spiel('tipp'); ui.zug = ui.zug === z ? null : z; zeige(); }; return b;
    }));
    const next = g.ein.find((e) => !e.drin);
    $('#signal').innerHTML = wart.length ? `Vor dem Signal: <span class="reihe">${wart[0].cars.map((c) => chip(name(c))).join('')}</span>${wart.length > 1 ? `und ${wart.length - 1} mehr` : ''}` : next ? `Nächster Güterzug um ${zeit(next.at)}` : 'Kein Güterzug mehr zu erwarten'; if (nr === WETTE && wette) { const i = wette.p.length, d = el('span', 'dran-ist', Bande.names[i]); d.style.background = Bande.colors[i]; d.style.color = [2, 4, 5].includes(i) ? '#2b1145' : '#fff'; $('#signal').append(d); }
    const pult = $('#pult'), h = el('button'); h.id = 'haupt';
    if (ui.wahl) {
      const n = ui.wahl.set.length, nb = el('button'); nb.id = 'neben';
      if (ui.vor) { h.textContent = 'Vorgemerkt'; h.disabled = true; } else if (ui.wahl.berg) { h.textContent = `${n} Wagen hinunterbringen`; h.onclick = () => auftragen(() => hand('setze', n)); } else { h.textContent = `${n} Wagen hochziehen`; h.onclick = () => auftragen(() => hand('ziehe', ui.wahl.i, ui.wahl.c.id)); }
      const zusch = !ui.vor && !ui.wahl.berg && ui.wahl.luft; nb.textContent = zusch ? 'Lücke zuschieben' : 'Abbrechen'; nb.onclick = () => { if (zusch) auftragen(() => hand('ziehe', ui.wahl.i, null)); else { ui.wahl = null; zeige(); } }; pult.replaceChildren(h, nb); return;
    }
    if (B.zustand === 'bereit' && B.cars.length) { h.textContent = B.druck ? 'Halt' : 'Abdrücken'; h.className = B.druck ? 'halt' : ''; h.onclick = () => { Ton.an(); hand('druecke', !B.druck); zeige(); }; } else if (g.kannHolen()) { h.textContent = 'Güterzug holen'; h.onclick = () => { Ton.an(); hand('hole'); zeige(); }; } else if (next && ['bereit', 'leer'].includes(B.zustand)) { h.textContent = ui.spul ? 'Zeit läuft schneller' : 'Zeit vorspulen'; h.className = 'spul'; h.onclick = () => { Ton.an(); ui.spul = !ui.spul; zeige(); }; } else { h.disabled = true; h.textContent = { weg: 'Güterzug kommt', kommt: 'Güterzug kommt', runter: 'Berglok fährt', rauf: 'Berglok zieht' }[B.zustand] || 'Berg ist leer'; }
    pult.replaceChildren(h);
    if (!g.auto) { const s = el('div', 'stufen'); C.STUFEN.forEach((q, i) => { const b = el('button', 'stufe' + (g.stufe === i ? ' an' : ''), `${q}<small>km/h</small>`); b.setAttribute('aria-label', `Bremse auf ${q} km/h`); b.onpointerdown = (e) => { e.preventDefault(); Ton.an(); Ton.spiel('tipp'); hand('stufe', i); zeige(); }; s.append(b); }); pult.append(s); }
  }
  /** Auftrag an die Berglok. Muss sie nur kurz warten, wird er vorgemerkt und gleich nachgeholt. */
  function auftragen(tu, leise) {
    const k = protokoll.length, grund = tu(); if (!grund) { ui.wahl = ui.vor = null; } else { protokoll.length = k; if (Object.values(g.WARTE).includes(grund)) ui.vor = tu; else { ui.wahl = ui.vor = null; toast(grund); } } if (!leise || !grund) zeige();
  }

  /* ---------- Tippen ---------- */
  function waehle(c) {
    ui.vor = null; let e = c.weg[c.weg.length - 1]; while (e.weiche) e = e.weiche.kids[e.weiche.stell]; const i = e.blatt, r = g.gleis[i].includes(c) ? g.gleis[i] : [c];
    if (ui.wahl && ui.wahl.c === c) { ui.wahl = null; return; }
    const set = [...r.slice(r.indexOf(c)), ...g.frei.filter((o) => !g.gleis.some((q) => q.includes(o)) && o !== c && o.s < c.s && !o.v)], ende = g.endeVon(i);
    ui.wahl = { i, c, set, luft: r.some((o, k) => o.s < ende - k * C.P - 1) || !g.gleis[i].includes(c) }; Ton.spiel('tipp');
  }
  function fahre(i) {
    if (!g.gleis[i].length && !g.abfahrt[i]) return; const r = hand('fahre', i, ui.zug ? ui.zug.id : null); ui.wahl = null; if (r.ok) { ui.zug = null; const s = g.spaet(r.zug); toast(s ? `Zug ${r.zug.nr} fährt mit ${s} min Verspätung.` : `Zug ${r.zug.nr} fährt pünktlich.`); return; }
    if (r.grund) toast(r.grund); else zettel('Der Wagenmeister hält den Zug an', [el('p', '', `Zug ${r.zug.nr} um ${zeit(r.zug.at)}: ${r.fehler}`), el('p', '', 'Die Prüfung kostet 2 Minuten.')], [knopf('Verstanden', zu)]);
  }
  $('#bild').addEventListener('pointerdown', (e) => {
    if (!g || pause) return; Ton.an(); const b = $('#bild').getBoundingClientRect(), [px, py] = Bild.welt(e.clientX - b.left, e.clientY - b.top);
    const nah = (q, d) => Math.hypot(q[0] - px, q[1] - py) < d;
    if (py > 545) { let i = 0; g.yard.xs.forEach((q, k) => { if (Math.abs(q - px) < Math.abs(g.yard.xs[i] - px)) i = k; }); if (Math.abs(g.yard.xs[i] - px) < 30) fahre(i); zeige(); return; }
    const w = g.yard.weichen.filter((q) => nah([q.x, q.y], 27)).sort((a, c) => Math.hypot(a.x - px, a.y - py) - Math.hypot(c.x - px, c.y - py))[0];
    const amBerg = g.berg.cars.map((c, i) => [i, Bild.lage(g, g.berg.weg, g.berg.f - i * C.P)[0]]).filter(([, q]) => nah(q, 19)).sort((a, c) => Math.hypot(a[1][0] - px, a[1][1] - py) - Math.hypot(c[1][0] - px, c[1][1] - py))[0];
    if (amBerg && g.berg.zustand === 'bereit') { const n = amBerg[0] + 1; if (g.berg.druck) hand('druecke', false); const c = g.berg.cars[n - 1]; ui.wahl = ui.wahl && ui.wahl.c === c ? null : { berg: true, c, set: g.berg.cars.slice(0, n) }; Ton.spiel('tipp'); zeige(); return; }
    const steht = g.frei.filter((c) => !c.v).map((c) => [c, Bild.lage(g, c.weg, c.s)[0]]).map(([c, p]) => [c, Math.abs(p[0] - px) < 27 ? Math.hypot((p[0] - px) * 0.4, p[1] - py) : 99]).sort((a, c) => a[1] - c[1])[0];
    if (w && !(steht && steht[1] < 14 && g.besetzt(w))) { if (ui.wahl && !ui.wahl.berg) ui.wahl = null; hand('stelle', w.nr); } else if (steht && steht[1] < 20) waehle(steht[0]); else ui.wahl = null; zeige();
  });
  $('#btnPause').onclick = pausiere;

  /* ---------- Takt ---------- */
  function ereignisse() {
    for (const o of g.ereignis.splice(0)) {
      if (!ui.spul || o.art !== 'klack') Ton.spiel(o.art, o); if (navigator.vibrate && !Ton.stumm && (o.boese || o.art === 'besetzt' || o.art === 'verboten')) try { navigator.vibrate(o.art === 'besetzt' ? 25 : [60, 40, 90]); } catch (e) { /* egal */ }
      if (o.art === 'stoss') { Bild.stoss(g, o, ui.t); if (o.boese) { Bild.esel('schreck'); toast(o.sacht ? 'Vorsichtswagen zu hart gestoßen. Das gibt Bruch.' : 'Zu hart aufgestoßen. Das gibt Bruch.', true); } } else if (o.art === 'besetzt') ui.blitz = { w: o.w, t: ui.t }; else if (o.art === 'verboten') { Bild.esel('schreck'); toast('Der Wagen durfte nicht ablaufen. Das zählt als Bruch.', true); } else if (o.art === 'eis') Bild.splitter(o.w, ui.t); else if (o.art === 'abfahrt') Bild.esel('froh'); else if (o.art === 'falsch') Bild.esel('schreck'); else if (o.art === 'stau') toast('Unterhalb vom Berg steht ein Wagen im Weg.');
    }
  }
  let rest = 0;
  function takt(dt, still) {
    if (!g || pause) return; ui.t += dt; rest += dt * (ui.spul ? 7 : 1); if (ui.vor) auftragen(ui.vor, true); while (rest >= 1 / 60) { g.schritt(1 / 60); rest -= 1 / 60; }
    Bild.takt(dt); if ((toastUhr -= dt) < 0) $('#toast').hidden = true; ereignisse(); const b = g.inBremse(); Ton.bremse(!!(b && b.bremst)); if (still) return; zeige(); Bild.male(g, ui); if (g.aus) ende();
  }
  let vorher = 0; const lauf = (t) => { const dt = Math.min(0.1, (t - vorher) / 1000); vorher = t; takt(dt); requestAnimationFrame(lauf); };
  new ResizeObserver(() => { Bild.groesse($('#bild')); if (g) Bild.male(g, ui); }).observe($('#bild'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pausiere(); merke(); } Ton.ruhe(document.hidden); });
  addEventListener('pagehide', merke);
  Bande.onPause((an) => { if (an) pausiere(); });
  window.EselTest = { get g() { return g; }, get ui() { return ui; }, get pause() { return pause; }, takt, stand, merke };
  document.fonts.load('800 13px Barlow').then(() => { Bild.neu(); if (g) Bild.male(g, ui); }); document.fonts.load('600 13px Barlow');
  menue(); if (Bande.players > 1) wettmenue(); requestAnimationFrame(lauf);
})();
