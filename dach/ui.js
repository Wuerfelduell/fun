/* Oberfläche des Betriebs: Baustelle, Schadenssuche, Aufträge, Werkzeug, Handbuch, Startseite. */
(() => {
  const { MANGEL, WERK, STUFEN, TYP, BUCH } = Daten;
  const { TUN, FALL, WARUM, hier } = Faelle;
  const { Ton, zahl, misch } = Hand;
  const $ = (q) => document.querySelector(q), alle = (q, f) => document.querySelectorAll(q).forEach(f);
  const eur = (x) => `${x < 0 ? '−' : ''}${Math.abs(Math.round(x)).toLocaleString('de-DE')} €`, uhr = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  const std = (h) => (h ? (h < 1 ? `${Math.round(h * 60)} min` : `${zahl(h, h % 1 ? (h * 2) % 1 ? 2 : 1 : 0)} h`) : '');
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  Object.assign(window.Zeichen, {
    zurueck: ic('<path d="M14.500 5L7.500 12l7 7"/>'), bau: ic('<path d="M3 12l9-7 9 7M6 11v9h12v-9"/>'), auftrag: ic('<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>'), werk: ic('<path d="M4 7l5-3 11 3v4l-7-1-7 11-3-2 6-10z"/>'), buch: ic('<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>'), menue: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    sonne: ic('<circle cx="12" cy="12" r="4.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'), regen: ic('<path d="M7 14a4 4 0 0 1 0-8 5 5 0 0 1 9.500 1A3.500 3.500 0 0 1 17 14zM8 17l-1 4M12 17l-1 4M16 17l-1 4"/>'), wolke: ic('<path d="M7 17a4 4 0 0 1 0-8 5 5 0 0 1 9.500 1A3.500 3.500 0 0 1 17 17z"/>'),
  });
  const Z = window.Zeichen, G = () => Firma.G;
  let seite = 'bau', lauf = 0, ort = 'aussen', geraet = 'sehen', wahl = null, text = '', nass = null, nt = 0, mt = 0;

  // ---------- Meldungen und Fenster ----------
  function sag(t, rot) { const m = $('#meldung'); m.textContent = t; m.className = rot ? 'an rot' : 'an'; clearTimeout(mt); mt = setTimeout(() => { m.className = ''; }, 3800); if (rot) Ton.nein(); }
  function fenster(html, knoepfe) { const m = $('#modal'); $('#meldung').className = ''; m.hidden = false; m.innerHTML = `<div class="fenster"><div class="inhalt">${html}</div><div class="reihe">${knoepfe.map(([t, , k]) => `<button class="knopf ${k || 'hell'}">${t}</button>`).join('')}</div></div>`; m.querySelectorAll('.reihe > button').forEach((b, i) => { b.onclick = () => { m.hidden = true; m.innerHTML = ''; if (knoepfe[i][1]) knoepfe[i][1](); }; }); }
  /** Hat es in ein offenes Dach geregnet, erfährt man es sofort. */
  function nachricht(ids, dann) { const l = G().jobs.filter((S) => ids && ids.includes(S.id)); if (!l.length) return dann && dann(); Ton.krach(); fenster(`<h2>Es hat hineingeregnet</h2>${l.map((S) => `<p><b>${S.n}</b> bei ${S.kunde}: Das Dach war offen und nicht zugedeckt. Jedes Mal kostet das bei der Übergabe bis zu ${eur(MANGEL.nassdach.k)}.</p>`).join('')}`, [['Verflixt', dann, 'haupt']]); }

  // ---------- Kopf, Wetter, Menü ----------
  const sym = (p) => (p >= 60 ? Z.regen : p >= 25 ? Z.wolke : Z.sonne);
  function kopf() {
    $('#kopf').hidden = $('#nav').hidden = false; const w = Firma.heute(), r = Firma.regnet();
    $('#kopf').innerHTML = `<div><b>Tag ${G().tag}, ${uhr(G().uhr)}</b><small>${r ? 'Regen' : 'trocken'}, ${w.temp} °C, Wind ${w.wind}</small></div><div class="geld"><b class="${G().geld < 0 ? 'minus' : ''}">${eur(G().geld)}</b><small>Ruf ${G().ruf}</small></div><button class="menue" aria-label="Menü">${Z.menue}</button>`; $('#kopf .menue').onclick = menue;
    $('#nav').innerHTML = [['bau', 'Baustelle'], ['auftrag', 'Aufträge'], ['werk', 'Werkzeug'], ['buch', 'Handbuch']].map(([i, n]) => `<button data-s="${i}" class="${seite === i ? 'an' : ''}">${Z[i]}${n}</button>`).join(''); alle('#nav button', (b) => { b.onclick = () => { Ton.raste(); seite = b.dataset.s; mal(); }; });
  }
  function wetterleiste() { const t = Firma.teil(), zelle = (n, p, an) => `<span class="${an ? 'jetzt' : ''}">${n}${sym(p)}<b>${p} %</b></span>`, h = Firma.vorhersage(0), m = Firma.vorhersage(1); return `<button class="wetter" id="wetter" aria-label="Wettervorhersage">${t === 0 ? zelle('Vormittag', h[0], 1) : ''}${zelle('Nachmittag', h[1], t === 1)}${zelle('Nacht', h[2])}${zelle('Morgen', Math.max(m[0], m[1]))}</button>`; }
  function wetterfenster() { const N = ['Vormittag', 'Nachmittag', 'Nacht']; fenster(`<h2>Regenwahrscheinlichkeit</h2><table><tr><th></th>${N.map((n) => `<th>${n}</th>`).join('')}<th>Wind</th></tr>${[0, 1, 2, 3].map((i) => `<tr><td>${i ? i === 1 ? 'Morgen' : `Tag ${G().tag + i}` : 'Heute'}</td>${Firma.vorhersage(i).map((p, k) => `<td>${i === 0 && k < Firma.teil() ? 'vorbei' : `${p} %`}</td>`).join('')}<td>${i < 2 ? `${G().wetter[i].wind} km/h` : 'offen'}</td></tr>`).join('')}</table><p class="leise">Ab ${Firma.STURM} km/h geht niemand aufs Dach. Für übermorgen und danach ist die Vorhersage ungenauer.</p>`, [['Gut', null, 'haupt']]); }
  function menue() { fenster('<h2>Pause</h2>', [[G().stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { G().stumm = !G().stumm; Firma.sichern(); }], ['Zur Startseite', start], ['Zur Spielauswahl', () => Bande.home()], ['Betrieb neu beginnen', () => fenster('<h2>Wirklich neu beginnen?</h2><p>Geld, Ruf und alle Baustellen sind dann weg.</p>', [['Neu beginnen', () => { Firma.neu(); seite = 'auftrag'; mal(); }, 'rot'], ['Doch nicht']]), 'rot'], ['Weiter', null, 'haupt']]); }

  // ---------- Bilder in Bewegung ----------
  function laufbild(cv, f) { const nr = ++lauf, t0 = performance.now(); let alt = 0; const b = (t) => { if (nr !== lauf || !cv.isConnected) return; requestAnimationFrame(b); if (document.hidden || t - alt < 32 || !$('#spiel').hidden) return; alt = t; const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); f(c, w, h, (t - t0) / 1000); }; requestAnimationFrame(b); }

  // ---------- Baustelle ----------
  const reiter = (S) => (G().jobs.length > 1 ? `<div class="stellen">${G().jobs.map((x, i) => `<button data-b="${i}" class="${x === S ? 'an' : ''}">${x.n}</button>`).join('')}</div>` : '');
  function reiterAn() { alle('#buehne [data-b]', (x) => { x.onclick = () => { G().offen = Number(x.dataset.b); wahl = null; text = ''; nass = null; Firma.sichern(); mal(); }; }); const w = $('#wetter'); if (w) w.onclick = wetterfenster; }
  function baustelle() {
    const S = Firma.S; if (!S) { $('#buehne').innerHTML = `${wetterleiste()}<div class="seite leer"><h2>Keine Baustelle offen</h2><p>Such dir einen Auftrag aus.</p><button class="knopf haupt" id="hin">Aufträge ansehen</button></div>`; reiterAn(); $('#hin').onclick = () => { seite = 'auftrag'; mal(); }; return; }
    if (S.art === 'fall') return suche(S);
    const B = Firma.arb(S), tag = Firma.bautag(S), n = Object.keys(S.a).filter((i) => !B[i].art).length;
    // Feste, aber gemischte Reihenfolge: Die Ladefläche verrät nicht, was zuerst kommt
    if (!S.lade) S.lade = misch(Object.keys(B));
    $('#buehne').innerHTML = `${reiter(S)}${wetterleiste()}<div class="bild"><canvas id="bank"></canvas><div class="schild"><b>${S.n}</b><small>${S.kunde}, ${eur(S.preis)}</small></div><div class="frist${tag > S.frist ? ' spaet' : ''}">Tag ${tag} von ${S.frist}</div>${S.offen ? `<div class="offen ${S.plane ? 'zu' : ''}">${S.plane ? 'Plane drüber' : 'Dach ist offen'}</div>` : ''}</div><div class="lade">${S.lade.map((id) => `<button class="wz ${S.a[id] ? 'gut' : ''}" data-w="${id}">${Z[B[id].z]}<span>${B[id].n}</span></button>`).join('')}</div><div class="fuss"><button class="knopf hell" id="zettel">Zettel (${n})</button>${S.offen && !S.plane && !(B.plane && !S.a.plane) ? '<button class="knopf blau" id="decke">Zudecken</button>' : ''}<button class="knopf hell" id="warten">Warten</button><button class="knopf haupt" id="fertig">Übergeben</button></div>`;
    reiterAn(); alle('#buehne [data-w]', (x) => { x.onclick = () => { Ton.raste(); arbeite(S, x.dataset.w); }; }); $('#zettel').onclick = () => zettel(S); $('#warten').onclick = warten; $('#fertig').onclick = () => uebergabe(S); if ($('#decke')) $('#decke').onclick = () => zudecken(S);
    laufbild($('#bank'), (c, w, h, t) => Bilder.baustelle(c, w, h, S, Firma.heute(), Firma.regnet(), t));
  }
  function zudecken(S) { Hand.start('plane', { titel: 'Plane übers Dach', wind: 0.75 + Firma.heute().wind / 160 }, (r) => { if (!r) return mal(); const n = Firma.zudecken(S, r); mal(); nachricht(n, () => sag(S.plane ? 'Die Plane sitzt. Heute Nacht kann es regnen.' : 'Die Plane ist nicht fest genug. Der Wind zieht sie weg.', !S.plane)); }); }
  function warten() {
    const off = G().jobs.filter((S) => S.offen && !S.plane && S.art === 'bau'), t = Firma.teil();
    fenster(`<h2>Warten</h2>${off.length ? `<p class="befund">Offen und nicht zugedeckt: ${off.map((S) => S.n).join(', ')}.</p>` : ''}`, [...(t === 0 ? [['Bis Mittag', () => weiter(Firma.abwarten())]] : []), ['Bis morgen früh', () => weiter(Firma.feierabend())], ['Weiterarbeiten', null, 'haupt']]);
  }
  function weiter(n) { Firma.sichern(); mal(); nachricht(n, () => sag(`Tag ${G().tag}, ${uhr(G().uhr)}. ${Firma.regnet() ? 'Es regnet.' : 'Es ist trocken.'}`)); }
  function fehltWerk(id, dann) { const M = WERK[id]; Ton.nein(); fenster(`<h2>${M.n}</h2><p>Hast du nicht: ${M.z}.</p><p>In der Kasse sind ${eur(G().geld)}.</p>`, [[`Für diesen Auftrag leihen, ${eur(Firma.leihpreis(id))}`, () => { Firma.leihen(id); mal(); dann(); }, 'haupt'], [`Kaufen, ${eur(M.p)}`, () => { const f = Firma.kaufen(id); if (f) return sag(f, 1); Ton.kasse(); mal(); dann(); }], ['Abbrechen']]); }
  function arbeite(S, id) {
    const B = Firma.arb(S), A = B[id]; if (S.a[id] && !A.art) return zettel(S, id); const weg = Firma.imWeg(S, id); if (weg) return sag(weg, 1); if (A.wz && !Firma.hat(A.wz)) return fehltWerk(A.wz, () => arbeite(S, id));
    const fertig = (r) => {
      if (!r) return mal(); const tag = G().tag, e = Firma.erledigt(S, id, r), k = Firma.kontrolle(S); Firma.sichern(); mal();
      const zu = () => { if (k) return fenster(`<h2>Das Arbeitsinspektorat ist da</h2><p>Jemand steht ungesichert am Dach. Das kostet ${eur(k)} Strafe.</p>`, [['Zahlen', null, 'haupt']]); if (!e.bef && G().tag > tag) sag(`Inzwischen ist Tag ${G().tag}.`); else if (A.satz) sag(A.satz); };
      nachricht(e.nass, () => { if (e.bef) return fenster(`<h2>${A.n}</h2>${e.bef.length ? e.bef.map((m) => `<p class="befund"><b>${MANGEL[m.id].t}</b> ${m.wert || ''}<br><small>bei: ${B[m.von].n}</small></p>`).join('') : '<p>Dabei fällt nichts auf.</p>'}`, [['Gut', zu, 'haupt']]); zu(); });
    };
    if (A.art) return fertig({});
    if (A.wahl) return fenster(`<h2>${A.n}</h2><p>${A.kopf(S)}</p>`, [...A.wahl(S).map(([o, t, z, h, e, m]) => [`${t}<small>${z}</small>`, () => { Ton.klong(); fertig({ wahl: o, h, eur: e, werte: [['Gewählt', t]], m: m.map((q) => ({ id: q })) }); }]), ['Abbrechen']]);
    if (!A.spiel) return fenster(`<h2>${A.n}</h2><p>${A.satz}</p><p>${[std(A.h), A.eur ? eur(A.eur) : ''].filter(Boolean).join(', ')}</p>${A.auf ? '<p class="leise">Danach ist das Dach offen.</p>' : ''}`, [['Anfangen', () => { Ton.krach(); fertig({}); }, 'haupt'], ['Abbrechen']]);
    Hand.start(A.spiel, { titel: A.n, ...A.p(S, Firma.heute()) }, fertig);
  }
  function zettel(S, nur) {
    const B = Firma.arb(S), l = Object.keys(S.a).filter((id) => !nur || id === nur);
    fenster(`<h2>${nur ? B[nur].n : 'Arbeitszettel'}</h2>${l.length ? l.map((id) => { const x = S.a[id], A = B[id]; return `<div class="arbeit getan"><b>${A.n}</b><span class="haken">${A.art ? x.bef ? `${x.bef} ${x.bef === 1 ? 'Befund' : 'Befunde'}` : 'ohne Befund' : 'fertig'}</span>${x.werte.length ? `<div class="werte">${x.werte.map(([n, v]) => `${n}: <b>${v}</b>`).join('<br>')}</div>` : ''}${x.m.filter((m) => m.gef).map((m) => `<p class="befund"><b>${MANGEL[m.id].t}</b> ${m.wert || ''}</p>`).join('')}${A.art || (id === 'ab' || id === 'auf') ? '' : `<button class="klein" data-r="${id}">Noch einmal machen</button>`}</div>`; }).join('') : '<p>Bisher ist nichts gemacht.</p>'}`, [...(nur ? [] : [['Auftrag abgeben', () => abgeben(S), 'rot']]), ['Zurück', null, 'haupt']]);
    alle('#modal [data-r]', (b) => { b.onclick = () => nochmal(S, b.dataset.r); });
  }
  function nochmal(S, id) { const B = Firma.arb(S), l = Firma.haengtDran(S, id), p = Firma.rueckbauPreis(S, l), rest = l.slice(1); fenster(`<h2>${B[id].n}</h2><p>${rest.length ? `Dafür muss auch noch einmal gemacht werden: ${rest.map((i) => B[i].n).join(', ')}.` : 'Das kommt weg, dann fängst du damit neu an.'}</p><p>${std(p.h)}, ${eur(p.eur)} für neues Material</p>`, [['Neu machen', () => { const n = Firma.rueckbau(S, id); mal(); nachricht(n); }, 'rot'], ['So lassen']]); }
  function abgeben(S) { fenster(`<h2>${S.n} abgeben?</h2><p>${S.anzahlung ? `Die Anzahlung von ${eur(S.anzahlung)} geht zurück. ` : ''}Der Ruf leidet darunter.</p>`, [['Abgeben', () => { Firma.aufgeben(S); wahl = null; text = ''; mal(); }, 'rot'], ['Weitermachen', null, 'haupt']]); }

  // ---------- Schadenssuche ----------
  const meter = (x) => zahl((x + 0.5) * 0.8), stelle = (h, x, y) => (h.art === 'flach' ? `${meter(x)} m von der Westwand, ${zahl((y + 0.5) * 0.8)} m von der Südwand` : `${meter(x)} m vom Westgiebel, ${y === 4 ? 'an der Mittelpfette' : y === 0 ? 'unten an der Außenwand' : `${zahl((y + 0.5) * 0.6)} m über der Traufe`}`);
  function suche(S) {
    const h = S.haus, flach = h.art === 'flach', da = S.min > S.zeit, inn = ort === 'innen', ger = inn ? (flach ? [['sehen', 'Ansehen']] : [['sehen', 'Ansehen'], ['feuchte', 'Feuchte messen']]) : [['sehen', 'Ansehen'], ...(flach ? [['feuchte', 'Feuchte']] : []), ['schlauch', flach ? 'Fluten' : 'Schlauch']];
    if (!ger.some(([g]) => g === geraet)) geraet = 'sehen';
    $('#buehne').innerHTML = `${reiter(S)}<div class="umschalt"><button data-o="aussen" class="${inn ? '' : 'an'}">${flach ? 'Am Dach' : 'Von außen'}</button><button data-o="innen" class="${inn ? 'an' : ''}">${flach ? 'Darunter' : 'Dachboden'}</button><span class="${da ? 'spaet' : ''}">${S.min} von ${S.zeit} min</span></div><div class="bild tipp"><canvas id="bank"></canvas></div><div class="geraete">${ger.map(([g, n]) => `<button data-g="${g}" class="${g === geraet ? 'an' : ''}">${n}</button>`).join('')}</div><div class="befundtext"><p>${text || `„${FALL[S.fall].klage}“`}</p></div><div class="fuss"><button class="knopf hell" id="kunde">Kunde fragen</button><button class="knopf ${wahl ? 'gelb' : 'hell'}" id="tun">Hier arbeiten</button><button class="knopf haupt" id="fertig">Abschließen</button></div>`;
    reiterAn(); alle('[data-o]', (b) => { b.onclick = () => { ort = b.dataset.o; wahl = null; Ton.raste(); mal(); }; }); alle('[data-g]', (b) => { b.onclick = () => { geraet = b.dataset.g; Ton.raste(); alle('[data-g]', (x) => x.classList.toggle('an', x === b)); }; });
    const cv = $('#bank'); laufbild(cv, (c, w, hh, t) => { const s = w / 360; c.scale(s, s); Bilder[ort](c, hh / s, S, { wahl, wasser: nass, wt: nass ? (performance.now() - nt) / 1000 : 9 }, t); });
    cv.onclick = (ev) => { const r = cv.getBoundingClientRect(), s = r.width / 360, R = Bilder.raster(h, r.height / s, ort), [x, y] = R.zu((ev.clientX - r.left) / s, (ev.clientY - r.top) / s); if (x < 0 || x >= 12 || y > 8 || (y < 0 && (inn || flach))) return; pruefe(S, x, Math.max(-1, y)); };
    $('#kunde').onclick = () => kunde(S); $('#tun').onclick = () => werken(S); $('#fertig').onclick = () => abschluss(S);
  }
  const wo = () => $('.befundtext');
  function setz(t) { text = t; if (wo()) wo().innerHTML = `<p>${t}</p>`; const b = $('#tun'); if (b) b.className = `knopf ${wahl ? 'gelb' : 'hell'}`; kopf(); const s = $('.umschalt span'); if (s) { s.textContent = `${Firma.S.min} von ${Firma.S.zeit} min`; s.className = Firma.S.min > Firma.S.zeit ? 'spaet' : ''; } }
  function pruefe(S, x, y) {
    const h = S.haus, k = `${x},${y}`; if (ort === 'aussen' && Firma.heute().wind >= Firma.STURM) return sag(`Wind mit ${Firma.heute().wind} km/h. Heute geht niemand aufs Dach.`, 1); wahl = [x, y, ort]; Ton.raste(); let n = [];
    if (y < 0) { n = Firma.dauer(S, 5); const d = h.D.find((q) => ['kupfer', 'rinnevoll'].includes(q.id) && !q.fest); setz(d ? Leck.DEFEKT[d.id].sicht : 'Dachrinne: sauber, Wasser läuft ab.'); if (d) S.fund.push(d.id); } else if (geraet === 'feuchte') {
      if (h.art === 'flach' && !Firma.hat('messer', S)) return fehltWerk('messer', () => pruefe(S, x, y)); const v = Leck.feuchte(h, x, y); S.mess[k] = v; n = Firma.dauer(S, 3); setz(h.art === 'flach' ? `Zeiger auf <b>${v}</b> von 100. ${stelle(h, x, y)}.` : `Holzfeuchte <b>${zahl(v)} %</b>. ${stelle(h, x, y)}.`); Ton.ton(500 + v * 14, 0.12, 'sine', 0.06);
    } else if (geraet === 'schlauch') {
      if (h.art === 'flach') { const r = Leck.wasser({ ...h, D: h.D.filter((d) => Math.abs(d.x - x) <= 2 && Math.abs(d.y - y) <= 2) }, { regen: 3 }); n = Firma.dauer(S, 60); nass = r; nt = performance.now(); Ton.rausch(1200, 0.04); setTimeout(() => Ton.rausch(0), 1500); setz(`Ein Feld von vier mal vier Metern ist abgedämmt und geflutet. Nach einer Stunde: ${r.tropf.length ? '<b>Unten tropft es.</b>' : 'Unten bleibt es trocken.'}`); } else {
        const r = Firma.schlauch(S, x, y); nass = r; nt = performance.now(); Ton.rausch(1200, 0.04); setTimeout(() => Ton.rausch(0), 1500); const tr = r.tropf; setz(`Eine Viertelstunde Wasser ab hier. ${tr.length ? `<b>Der Lehrling ruft: Es tropft!</b> ${[...new Set(tr.map(([a, b]) => stelle(h, a, b)))].join(' und ')}.` : 'Der Lehrling ruft: Alles trocken.'}`); }
    } else { const d = h.D.find((q) => q.x === x && q.y === y), r = Leck.sehen(h, x, y, ort); if (r.fund && d) S.fund.push(d.id); S.seh[`${ort}${k}`] = 1; n = Firma.dauer(S, 5); setz(r.t); }
    Firma.sichern(); nachricht(n);
  }
  const WETTER = { immer: 'Bei jedem Regen, auch beim leichten.', stark: 'Nur wenn es wie aus Kübeln schüttet.', wind: (h) => `Nur wenn der Wind den Regen aus ${h.wetter === 'West' ? 'Westen' : 'Osten'} hertreibt.`, stau: 'Wenn Schnee liegt und die Sonne herauskommt.', frost: 'Wenn es draußen friert, ganz ohne Regen.' };
  function kunde(S) {
    const h = S.haus, D = h.D.filter((d) => !d.harmlos), art = (d) => { const w = Leck.wann(h, d); return w.frost ? 'frost' : w.stau ? 'stau' : w.wind ? 'wind' : w.regen >= 3 ? 'stark' : 'immer'; };
    const wann = [...new Set(D.map(art))].map((a) => (typeof WETTER[a] === 'function' ? WETTER[a](h) : WETTER[a])), fl = D.map((d) => Leck.innen(h, d).tropf).filter(Boolean), fern = h.D.filter((d) => Leck.DEFEKT[d.id].boden && !d.fest);
    fenster(`<h2>${S.kunde}</h2><p>„${FALL[S.fall].klage}“</p><h3>Wann tropft es?</h3><p>„${wann.join(' Und dann noch: ')}“</p><h3>Wo tropft es?</h3><p>„${[...new Set(fl.map(([x, y]) => stelle(h, x, y)))].map((t) => t[0].toUpperCase() + t.slice(1)).join('. Und ') || 'Eigentlich überall ein bisschen'}. Ich habe nachgemessen.“</p><p class="leise">Dachneigung ${h.art === 'flach' ? '2°' : `${h.neigung}°`}, ${h.art === 'flach' ? 'Bitumenbahnen auf Dämmung' : `${h.deck === 'schiefer' ? 'Schiefer' : 'Tonziegel'}, ${h.ud ? 'mit Unterdach' : 'ohne Unterdach'}`}.</p>`, [['Vom Garten aus hinaufschauen<small>5 min</small>', () => { Firma.dauer(S, 5); setz(fern.length ? `Mit dem Fernglas: ${fern.map((d) => (d.id === 'rutsch' ? `Ein Ziegel hängt schief, etwa ${meter(d.x)} m vom Westgiebel.` : 'Aus der Rinne wächst Grünzeug.')).join(' ')}` : 'Mit dem Fernglas ist nichts Auffälliges zu sehen.'); }], ['Drohne aufsteigen lassen<small>10 min</small>', () => drohne(S)], ['Zurück', null, 'haupt']]);
  }
  function drohne(S) { if (!Firma.hat('drohne', S)) return fehltWerk('drohne', () => drohne(S)); if (Firma.heute().wind > 38) return sag('Zu viel Wind für die Drohne.', 1); Firma.dauer(S, 10); const h = S.haus, d = h.D.filter((q) => !q.fest && Leck.DEFEKT[q.id].sicht && q.id !== 'ziegelriss'), ech = d.map((q) => [q.x, q.y]), l = misch([...ech, ...[0, 1].map(() => [Hand.ri(0, 11), Hand.ri(1, 7)])]).slice(0, ech.length + 2); setz(`Auf den Bildern fallen Stellen auf: ${l.map(([x, y]) => stelle(h, x, y)).join('; ')}. Ob es Moos ist oder ein Loch, sieht man erst oben.`); }
  function werken(S) {
    if (!wahl) return sag('Tipp zuerst eine Stelle an.', 1); if (wahl[2] === 'aussen' && Firma.heute().wind >= Firma.STURM) return sag('Zu viel Wind, heute geht niemand aufs Dach.', 1); const h = S.haus, [x, y, o] = wahl, l = hier(h, x, y, o), name = (id) => (h.deck === 'schiefer' && TUN[id].schiefer) || TUN[id].n;
    fenster(`<h2>Was machst du hier?</h2><p class="leise">${y < 0 ? 'Dachrinne' : stelle(h, x, y)}</p>`, [...l.map((id) => [`${name(id)}<small>${std(TUN[id].min / 60)}${TUN[id].eur ? `, ${eur(TUN[id].eur)}` : ''}</small>`, () => { const T = TUN[id], f = (r) => { if (!r) return mal(); Firma.reparieren(S, id, x, y, o, r); nass = null; text = `${name(id)}: erledigt. Ob es das war, sagt der Schlauch oder der nächste Regen.`; Firma.sichern(); mal(); }; if (T.spiel) Hand.start(T.spiel, { titel: name(id), ...T.p }, f); else { Ton.klopf(); f({ m: [] }); } }]), ['Doch nicht', null, 'haupt']]);
  }
  function abschluss(S) { fenster('<h2>Schaden behoben?</h2><p>Du packst zusammen. Ob es dicht ist, zeigt sich beim nächsten passenden Wetter.</p>', [['Abschließen', () => ende(S), 'haupt'], ['Auftrag abgeben', () => abgeben(S)], ['Noch nicht']]); }

  // ---------- Übergabe ----------
  const mangelListe = (l) => l.map((m) => `<div class="mangel"><b>${MANGEL[m.id].t}</b>${m.wert ? `<em>${m.wert}</em>` : ''}<p>${MANGEL[m.id].w}</p></div>`).join('');
  function uebergabe(S) {
    const o = Firma.fehlt(S), B = Firma.arb(S); if (o.length) return fenster(`<h2>Noch nicht fertig</h2><p>Daran fehlt noch etwas:</p><ul>${o.map((i) => `<li>${B[i].n}</li>`).sort().join('')}</ul>`, [['Zurück', null, 'haupt']]);
    const u = Firma.urteil(S); if (!u.m.length) return ende(S);
    fenster(`<h2>${S.kunde} schaut genau hin</h2><p>${u.m.length === 1 ? 'Etwas fällt auf oder zeigt sich nach dem ersten Winter:' : 'Einiges fällt auf oder zeigt sich nach dem ersten Winter:'}</p>${mangelListe(u.m)}`, [[`Mit ${eur(u.abzug)} Abzug übergeben`, () => ende(S), 'haupt'], ['Selbst nachbessern', () => { Object.values(S.a).forEach((e) => e.m.forEach((m) => { m.gef = true; })); Firma.sichern(); mal(); zettel(S); }]]);
  }
  function ende(S) {
    const fall = S.art === 'fall', D = fall ? S.haus.D.filter((d) => !d.harmlos) : [], weg = D.map((d) => { const w = Leck.innen(S.haus, d); return w.tropf && !Leck.DEFEKT[d.id].flaeche && !Leck.DEFEKT[d.id].trocken ? Math.hypot((w.tropf[0] - d.x) * 0.8, (w.tropf[1] - d.y) * (S.haus.art === 'flach' ? 0.8 : 0.6)) : 0; }), u = Firma.uebergeben(S);
    const z = [[fall && !u.geloest ? 'Teilweise bezahlt' : 'Auftrag', u.lohn], ...(u.bonus ? [[fall ? 'Schnell gefunden' : 'Ohne Mängel, Trinkgeld', u.bonus]] : []), ...(u.abzug ? [['Nachbesserung', -u.abzug]] : []), ...(u.spaet ? [[fall ? 'Unbezahlte Suchzeit' : `${u.verzug} ${u.verzug === 1 ? 'Tag' : 'Tage'} zu spät`, -u.spaet]] : []), ['Material und Leihgeräte', -S.kosten], ...(u.steuer ? [['Steuer und Versicherung', -u.steuer]] : [])];
    if (fall ? u.geloest : u.summe > 0) Ton.fertig(); else Ton.nein(); seite = G().jobs.length ? 'bau' : 'auftrag'; wahl = null; text = ''; nass = null; mal();
    fenster(`${fall ? '' : '<canvas class="schluss"></canvas>'}<h2>${fall ? (u.geloest ? 'Dicht!' : u.gefunden ? 'Ein Teil ist dicht, der Rest tropft weiter' : 'Beim nächsten Wetter tropft es wieder') : u.m.length ? 'Übergeben, mit Mängeln' : 'Saubere Arbeit'}</h2><p class="sterne" aria-label="${u.sterne} von 5 Sternen">${'★'.repeat(u.sterne)}<i>${'★'.repeat(5 - u.sterne)}</i></p>${D.map((d, i) => `<p>${d.fest ? '' : '<b>Nicht gefunden:</b> '}${WARUM[d.id]}${weg[i] > 0.9 ? ` Zwischen Loch und Tropfstelle lagen ${zahl(weg[i])} m.` : ''}</p>`).join('')}${fall && u.unnoetig.length ? '<p class="leise">Die teure Erneuerung hätte es dafür nicht gebraucht, das spricht sich herum.</p>' : ''}${mangelListe(u.m)}<table>${z.map(([n, v]) => `<tr><td>${n}</td><td>${eur(v)}</td></tr>`).join('')}<tr class="summe"><td>${u.summe - S.kosten >= 0 ? 'Gewinn' : 'Verlust'}</td><td>${eur(u.summe - S.kosten)}</td></tr></table><p>Ruf ${u.ruf >= 0 ? '+' : '−'}${Math.abs(u.ruf)}${u.auf ? `. Du bist jetzt: ${STUFEN[Firma.stufe()][1]}.` : ''}</p>`, [['Weiter', null, 'haupt']]);
    if (!fall) klein($('.schluss'), S);
  }
  function klein(cv, S) { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; const c = cv.getContext('2d'); if (S.art === 'fall') { const s = cv.width / 360 * (S.haus.art === 'flach' ? 1 : 1); c.scale(s, s); Bilder.aussen(c, cv.height / s, { ...S, mess: {} }, {}, 0); } else Bilder.baustelle(c, cv.width, cv.height, S, null, false, 2); }

  // ---------- Aufträge, Werkzeug, Handbuch ----------
  function auftraege() {
    const voll = G().jobs.length >= Firma.plaetze(), n = STUFEN[Firma.stufe() + 1];
    $('#buehne').innerHTML = `${wetterleiste()}<div class="seite"><h2>Aufträge</h2><p class="leise">${G().jobs.length} von ${Firma.plaetze()} ${Firma.plaetze() === 1 ? 'Baustelle' : 'Baustellen'} belegt.${voll ? ' Erst muss etwas fertig werden.' : ''}</p>${G().angebote.map((a, i) => `<div class="auftrag"><canvas data-m="${i}"></canvas><div><i class="${a.art}">${a.art === 'fall' ? 'Undicht' : 'Bauen'}</i><b>${a.n}</b><p>${a.art === 'fall' ? `„${FALL[a.fall].klage}“` : TYP[a.typ].z}</p><small>${a.kunde}. ${eur(a.preis)}, ${a.art === 'fall' ? `bezahlt sind ${zahl(a.zeit / 60)} Stunden` : `${a.frist} Tage`}</small></div><button class="knopf haupt" data-i="${i}" ${voll ? 'disabled' : ''}>Annehmen</button></div>`).join('')}<button class="knopf hell" id="morgen">Bis morgen warten, neue Angebote</button>${n ? `<p class="leise">Ab Ruf ${n[0]}: ${n[1]}. Dann kommen schwierigere Dächer${n[2] > Firma.plaetze() ? ' und eine Baustelle mehr' : ''}.</p>` : ''}${G().akte.length ? `<details><summary>Bisherige Dächer (${G().akte.length})</summary><table>${[...G().akte].reverse().slice(0, 20).map((x) => `<tr><td>${x.n}<small>${x.kunde}, ${x.sterne} ★</small></td><td>${eur(x.gewinn)}</td></tr>`).join('')}</table></details>` : ''}</div>`;
    reiterAn(); alle('#buehne [data-m]', (c) => klein(c, G().angebote[c.dataset.m])); alle('#buehne [data-i]', (b) => { b.onclick = () => { Firma.annehmen(Number(b.dataset.i)); Ton.klong(); seite = 'bau'; ort = 'aussen'; wahl = null; text = ''; nass = null; mal(); const S = Firma.S; if (S.anzahlung) sag(`${eur(S.anzahlung)} Anzahlung sind da.`); }; });
    $('#morgen').onclick = () => { const x = Firma.feierabend(); Firma.angebote(); weiter(x); };
  }
  function werkzeug() { $('#buehne').innerHTML = `<div class="seite"><h2>Werkzeug</h2><p class="leise">Hammer, Schnur, Maßband, Trennschneider und Holzfeuchtemesser liegen im Bus. Der Rest lässt sich auch pro Auftrag leihen.</p>${Object.entries(WERK).map(([id, w]) => `<div class="geraet"><div><b>${w.n}</b><small>${w.z}</small></div>${G().wz[id] ? '<span class="haken">im Bus</span>' : `<button class="knopf ${G().geld >= w.p ? 'haupt' : 'hell'}" data-k="${id}">${eur(w.p)}</button>`}</div>`).join('')}</div>`; alle('#buehne [data-k]', (b) => { b.onclick = () => { const f = Firma.kaufen(b.dataset.k); if (f) return sag(f, 1); Ton.kasse(); mal(); }; }); }
  function buch() { $('#buehne').innerHTML = `<div class="seite"><h2>Handbuch</h2>${BUCH.map(([t, h]) => `<details><summary>${t}</summary>${h}</details>`).join('')}</div>`; }
  function mal() { lauf++; kopf(); ({ bau: baustelle, auftrag: auftraege, werk: werkzeug, buch })[seite](); }

  function start() {
    lauf++; $('#kopf').hidden = $('#nav').hidden = true; $('#modal').hidden = true;
    $('#buehne').innerHTML = '<div class="start"><canvas id="titelbild"></canvas><h1>Dachschaden</h1><p>Decken, schweißen, falzen und das Loch finden, durch das es tropft.</p><button class="knopf haupt" id="allein">Betrieb<small>Allein: Aufträge, Wetter, undichte Dächer</small></button><button class="knopf gelb" id="sturm">Sturmnacht<small>1 bis 6 Leute halten gemeinsam ein Dach dicht</small></button><button class="knopf blau" id="wett">Dachgleiche<small>2 bis 6 Leute, Handgriffe um die Wette</small></button><button class="knopf hell" id="heim">Zur Spielauswahl</button></div>';
    $('#allein').onclick = () => { seite = Firma.S ? 'bau' : 'auftrag'; mal(); }; $('#sturm').onclick = () => Sturm.start(); $('#wett').onclick = () => Wette.start(); $('#heim').onclick = () => Bande.home(); laufbild($('#titelbild'), Bilder.kopf);
  }
  window.UI = { mal, start, fenster, sag, eur, laufbild, zeig: (s) => { seite = s; mal(); }, get lage() { return { ort, geraet, wahl, text, seite }; } };
  Firma.laden();
  Bande.onPause((p) => { if (p) Ton.rausch(0); });
})();
