/* Eselsrücken, die Bedienung: Menü, Abfahrtstafel, Tippen, Ablauf einer Schicht. */
(() => {
  'use strict';
  const { C, name } = Esel, $ = (s) => document.querySelector(s), START = 6 * 60, KEY = 'eselsruecken.v1';
  const el = (t, k, h) => { const e = document.createElement(t); if (k) e.className = k; if (h !== undefined) e.innerHTML = h; return e; };
  let stand = { sterne: [], rekord: 0 }; try { stand = { ...stand, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* ohne Speicher */ }
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) { /* egal */ } };
  let g = null, nr = 0, pause = true, ui = { t: 0 }, bildAlt = '', letzteSaat = -1;

  const STERN = '<path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/>';
  const sterne = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((i) => `<svg viewBox="0 0 24 24" class="${i <= n ? 'an' : ''}">${STERN}</svg>`).join('')}</span>`;
  const LOK = '<svg viewBox="0 0 17 15"><path d="M0 11V6h9V2h7v9z"/><path d="M11 4h3v3h-3z" fill="#222c3a"/><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/></svg>';
  const zeit = (s) => { const m = START + Math.floor(s / C.MINUTE); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
  const chip = (n) => `<i class="chip ${n[0]}" style="font-style:normal">${n}</i>`;

  /* ---------- Blätter ---------- */
  function blatt(inhalt, ueber) { pause = true; Ton.bremse(false); const b = $('#blatt'); b.className = ueber ? 'ueber' : ''; b.replaceChildren(inhalt); b.hidden = false; b.scrollTop = 0; }
  const zu = () => { $('#blatt').hidden = true; pause = false; };
  const knopf = (text, tu, k = '') => { const b = el('button', 'knopf ' + k, text); b.onclick = () => { Ton.an(); Ton.spiel('tipp'); tu(); }; return b; };
  function zettel(titel, teile, knoepfe) { const w = el('div'), z = el('div', 'zettel'); z.append(el('h2', '', titel), ...teile, ...knoepfe); w.append(z); blatt(w, true); }
  const regeln = (a) => el('ul', 'regeln', a.map((r) => `<li>${r}</li>`).join(''));

  function menue() {
    g = null; const w = el('div', 'dunkel'), t = el('div', 'titel', '<img src="../spiele/art/eselsruecken.svg" alt=""><div><h1>Esels&shy;rücken</h1></div>'), l = el('div', 'liste');
    const dran = stand.sterne.findIndex((s) => !s), naechste = dran < 0 ? stand.sterne.length : dran;
    Plan.SCHICHTEN.forEach((s, i) => { const b = el('button', 'schicht' + (i === naechste ? ' dran' : ''), `<b>${i + 1}</b><span>${s.name}</span>${stand.sterne[i] ? sterne(stand.sterne[i]) : ''}`); b.disabled = i > naechste; b.onclick = () => { Ton.an(); beginne(i); }; l.append(b); });
    const d = el('button', 'schicht', `<b>∞</b><span>Dauerdienst</span>${stand.rekord ? `Rekord: ${stand.rekord}` : naechste < 4 ? 'nach Schicht 4' : ''}`); d.disabled = naechste < 4; d.onclick = () => { Ton.an(); beginne(-1); }; l.append(d);
    w.append(t, el('p', 'unter', 'Stell die Weichen, bau die Züge zusammen und bring sie pünktlich raus.'), l, knopf('Zur Spielauswahl', () => Bande.home(), 'zwei')); blatt(w);
  }
  function beginne(i, saat) {
    nr = i; const s = Plan.SCHICHTEN[i]; if (saat === undefined) do saat = Math.floor(Math.random() * 40); while (saat === letzteSaat); letzteSaat = saat;
    const p = i < 0 ? Plan.dauer(Date.now() % 1e6) : Plan.schicht(i, 100 * i + saat); g = Esel.spiel(p); ui = { t: 0, zug: null, wahl: null }; bildAlt = ''; Bild.neu(); $('#toast').hidden = true; $('#tafel').scrollLeft = 0; zu(); Bild.groesse($('#bild')); zeige(); Bild.male(g, ui);
    if (i < 0) zettel('Dauerdienst', [regeln(['Es kommen immer neue Züge, und der Takt wird enger.', 'Bei 30 Minuten Verspätung kippt der Fahrplan.'])], [knopf('Los', los)]);
    else zettel(`${i + 1}. ${s.name}`, [regeln(s.neu || ['Keine neue Vorschrift. Dafür mehr Wagen.'])], [knopf('Schicht beginnen', los)]);
  }
  const los = () => { zu(); g.hole(); zeige(); };
  function pausiere() {
    if (!g || pause) return;
    zettel('Pause', [], [knopf('Weiter', zu), knopf('Vorschriften', vorschrift, 'zwei'), knopf('Schicht neu anfangen', () => beginne(nr), 'zwei'), knopf(Ton.stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { Ton.um(); zu(); pausiere(); }, 'zwei'), knopf('Andere Schicht', menue, 'zwei'), knopf('Zur Spielauswahl', () => Bande.home(), 'zwei')]);
  }
  function vorschrift() {
    const bis = Math.max(nr < 0 ? 9 : nr, stand.sterne.length), a = Plan.SCHICHTEN.slice(0, bis + 1).flatMap((s) => s.neu || []); zettel('Vorschriften', [regeln(a)], [knopf('Zurück', () => { zu(); pausiere(); })]);
  }
  function ende() {
    const v = g.verspaetung(), raus = g.zuege.filter((z) => z.weg).length, n = g.sterne(), wert = [`<div><b>${raus}</b>${raus === 1 ? 'Zug' : 'Züge'} raus</div>`, `<div><b>${v}</b>Min. Verspätung</div>`, `<div><b>${g.schaden}</b>Bruch</div>`].join('');
    const neu = () => beginne(nr), plan = (t) => knopf(t, menue, 'zwei');
    if (g.plan.dauer) { const re = raus > stand.rekord; if (re) { stand.rekord = raus; sichern(); } zettel(re ? 'Neuer Rekord' : 'Der Fahrplan ist gekippt', [el('div', 'werte', wert)], [knopf('Nochmal', neu), plan('Alle Schichten')]); if (re) Ton.spiel('gut'); return; }
    if (!n) { Ton.spiel('esel'); zettel('Der Fahrplan ist gekippt', [el('p', '', `Mehr als ${g.plan.grenze} Minuten Verspätung sind zusammengekommen.`), el('div', 'werte', wert)], [knopf('Nochmal', neu), plan('Alle Schichten')]); return; }
    stand.sterne[nr] = Math.max(stand.sterne[nr] || 0, n); sichern(); Ton.spiel('gut'); if (n === 3) Bande.win(0);
    const mehr = nr + 1 < Plan.SCHICHTEN.length, grund = n === 3 ? 'Alles pünktlich und heil angekommen.' : 'Drei Sterne gibt es für höchstens 2 Minuten Verspätung ohne Bruch.';
    zettel('Schicht geschafft', [el('div', 'gross', sterne(n)), el('p', '', grund), el('div', 'werte', wert)], [mehr ? knopf('Nächste Schicht', () => beginne(nr + 1)) : knopf('Dauerdienst', () => beginne(-1)), knopf('Nochmal', neu, 'zwei'), plan('Alle Schichten')]);
  }
  let toastUhr = 0;
  function toast(text, boese) { const t = $('#toast'); t.textContent = text; t.className = boese ? 'boese' : ''; t.hidden = false; toastUhr = 2 + text.length * 0.045; }
  $('#toast').onclick = () => { $('#toast').hidden = true; };

  /* ---------- Anzeige ---------- */
  function zeige() {
    if (!g) return; const v = g.verspaetung(), B = g.berg, wart = g.wartend(), offen = g.zuege.filter((z) => !z.weg);
    if (ui.wahl && (!['bereit', 'leer'].includes(B.zustand) || ui.wahl.set.some((c) => !g.frei.includes(c)))) ui.wahl = null;
    if (ui.zug && ui.zug.weg) ui.zug = null;
    const sicht = g.plan.dauer ? offen.slice(0, 6) : g.zuege.slice().sort((a, b) => !!a.weg - !!b.weg || a.at - b.at);
    const teile = [zeit(g.t), v, sicht.map((z) => [z.id, z.weg ? 1 : 0, g.spaet(z), z.strafe, ui.zug === z]).join(';'), wart.map((e) => e.cars.length).join(), B.zustand, B.druck, B.cars.length > 0, g.stufe, ui.wahl ? ui.wahl.set.length + '/' + ui.wahl.luft : '', g.rollt()].join('|');
    if (teile === bildAlt) return; bildAlt = teile;
    $('#uhr').textContent = zeit(g.t); $('#balken i').style.transform = `scaleX(${Math.min(1, v / g.plan.grenze)})`; $('#balken span').textContent = `Verspätung ${v} von ${g.plan.grenze} min`;
    $('#tafel').replaceChildren(...sicht.map((z) => {
      const s = g.spaet(z) + z.strafe, b = el('button', `zug${z.weg ? ' weg' : ''}${ui.zug === z ? ' an' : ''}`, `<span class="z">${zeit(z.at)}${s ? `<em>+${s}</em>` : ''}</span><span class="reihe">${LOK}${z.soll.map(chip).join('')}</span>`);
      b.disabled = !!z.weg; b.dataset.zug = z.id; b.onclick = () => { Ton.an(); Ton.spiel('tipp'); ui.zug = ui.zug === z ? null : z; zeige(); }; return b;
    }));
    const next = g.ein.find((e) => !e.drin);
    $('#signal').innerHTML = wart.length ? `Vor dem Signal: <span class="reihe">${wart[0].cars.map((c) => chip(name(c))).join('')}</span>${wart.length > 1 ? `und ${wart.length - 1} mehr` : ''}` : next ? `Nächster Güterzug um ${zeit(next.at)}` : 'Kein Güterzug mehr zu erwarten';
    const pult = $('#pult'), h = el('button'); h.id = 'haupt';
    if (ui.wahl) {
      const n = ui.wahl.set.length; h.innerHTML = `${n} Wagen hochziehen`; h.onclick = () => zieh(ui.wahl.c); const nb = el('button', '', ui.wahl.luft ? 'Lücke zuschieben' : 'Abbrechen'); nb.id = 'neben'; nb.onclick = () => { if (ui.wahl.luft) zieh(null); else { ui.wahl = null; zeige(); } }; pult.replaceChildren(h, nb); return;
    }
    if (B.zustand === 'bereit' && B.cars.length) { h.textContent = B.druck ? 'Halt' : 'Abdrücken'; h.className = B.druck ? 'halt' : ''; h.onclick = () => { Ton.an(); g.druecke(!B.druck); zeige(); }; } else if (g.kannHolen()) { h.textContent = 'Güterzug holen'; h.onclick = () => { Ton.an(); g.hole(); zeige(); }; } else { h.disabled = true; h.textContent = { weg: 'Güterzug kommt', kommt: 'Güterzug kommt', runter: 'Berglok fährt', rauf: 'Berglok zieht' }[B.zustand] || 'Berg ist leer'; }
    pult.replaceChildren(h);
    if (!g.auto) { const s = el('div', 'stufen'); C.STUFEN.forEach((q, i) => { const b = el('button', 'stufe' + (g.stufe === i ? ' an' : ''), `${q}<small>km/h</small>`); b.setAttribute('aria-label', `Bremse auf ${q} km/h`); b.onpointerdown = (e) => { e.preventDefault(); Ton.an(); Ton.spiel('tipp'); g.stufe = i; zeige(); }; s.append(b); }); pult.append(s); }
  }
  function zieh(c) { const w = ui.wahl; const grund = g.ziehe(w.i, c); ui.wahl = null; if (grund) toast(grund); zeige(); }

  /* ---------- Tippen ---------- */
  function waehle(c) {
    if (g.rollt() && c.v) return; let e = c.weg[c.weg.length - 1]; while (e.weiche) e = e.weiche.kids[e.weiche.stell]; const i = e.blatt, r = g.gleis[i].includes(c) ? g.gleis[i] : [c];
    if (ui.wahl && ui.wahl.c === c) { ui.wahl = null; return; }
    const set = [...r.slice(r.indexOf(c)), ...g.frei.filter((o) => !g.gleis.some((q) => q.includes(o)) && o !== c && o.s < c.s && !o.v)], ende = g.yard.wege[i].ende;
    ui.wahl = { i, c, set, luft: r.some((o, k) => o.s < ende - k * C.P - 1) || !g.gleis[i].includes(c) }; Ton.spiel('tipp');
  }
  function fahre(i) {
    if (!g.gleis[i].length && !g.abfahrt[i]) return; const r = g.fahre(i, ui.zug); ui.wahl = null; if (r.ok) { ui.zug = null; const s = g.spaet(r.zug); toast(s ? `Zug ${r.zug.nr} fährt mit ${s} min Verspätung.` : `Zug ${r.zug.nr} fährt pünktlich.`); return; }
    if (r.grund) toast(r.grund); else zettel('Der Wagenmeister hält den Zug an', [el('p', '', `Zug ${r.zug.nr} um ${zeit(r.zug.at)}: ${r.fehler}`), el('p', '', 'Die Prüfung kostet 2 Minuten.')], [knopf('Verstanden', zu)]);
  }
  $('#bild').addEventListener('pointerdown', (e) => {
    if (!g || pause) return; Ton.an(); const b = $('#bild').getBoundingClientRect(), [px, py] = Bild.welt(e.clientX - b.left, e.clientY - b.top);
    const nah = (q, d) => Math.hypot(q[0] - px, q[1] - py) < d;
    if (py > 545) { let i = 0; g.yard.xs.forEach((q, k) => { if (Math.abs(q - px) < Math.abs(g.yard.xs[i] - px)) i = k; }); if (Math.abs(g.yard.xs[i] - px) < 30) fahre(i); zeige(); return; }
    const w = g.yard.weichen.filter((q) => nah([q.x, q.y], 27)).sort((a, c) => Math.hypot(a.x - px, a.y - py) - Math.hypot(c.x - px, c.y - py))[0];
    const steht = g.frei.filter((c) => !c.v).map((c) => [c, Bild.lage(g, c.weg, c.s)[0]]).map(([c, p]) => [c, Math.abs(p[0] - px) < 27 ? Math.hypot((p[0] - px) * 0.4, p[1] - py) : 99]).sort((a, c) => a[1] - c[1])[0];
    if (w && !(steht && steht[1] < 14 && g.besetzt(w))) { ui.wahl = null; g.stelle(w); } else if (steht && steht[1] < 20) waehle(steht[0]); else ui.wahl = null; zeige();
  });
  $('#btnPause').onclick = pausiere;

  /* ---------- Takt ---------- */
  function ereignisse() {
    for (const o of g.ereignis.splice(0)) {
      Ton.spiel(o.art, o);
      if (o.art === 'stoss') { Bild.stoss(g, o, ui.t); if (o.boese) { Bild.esel('schreck'); toast(o.sacht ? 'Vorsichtswagen zu hart gestoßen. Das gibt Bruch.' : 'Zu hart aufgestoßen. Das gibt Bruch.', true); } } else if (o.art === 'besetzt') ui.blitz = { w: o.w, t: ui.t }; else if (o.art === 'abfahrt') Bild.esel('froh'); else if (o.art === 'falsch') Bild.esel('schreck'); else if (o.art === 'stau') toast('Unterhalb vom Berg steht ein Wagen im Weg.');
    }
  }
  let rest = 0;
  function takt(dt, still) {
    if (!g || pause) return; ui.t += dt; rest += dt; while (rest >= 1 / 60) { g.schritt(1 / 60); rest -= 1 / 60; }
    Bild.takt(dt); if ((toastUhr -= dt) < 0) $('#toast').hidden = true; ereignisse(); const b = g.inBremse(); Ton.bremse(!!(b && b.bremst)); if (still) return; zeige(); Bild.male(g, ui); if (g.aus) ende();
  }
  let vorher = 0; const lauf = (t) => { const dt = Math.min(0.1, (t - vorher) / 1000); vorher = t; takt(dt); requestAnimationFrame(lauf); };
  new ResizeObserver(() => { Bild.groesse($('#bild')); if (g) Bild.male(g, ui); }).observe($('#bild'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausiere(); Ton.ruhe(document.hidden); });
  Bande.onPause((an) => { if (an) pausiere(); });
  window.EselTest = { get g() { return g; }, get ui() { return ui; }, get pause() { return pause; }, takt, beginne, stand };
  document.fonts.load('800 13px Barlow').then(() => { Bild.neu(); if (g) Bild.male(g, ui); }); document.fonts.load('600 13px Barlow');
  menue(); requestAnimationFrame(lauf);
})();
