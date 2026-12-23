/* Oberfläche: Baustelle, Aufträge, Werkzeug, Tabellenbuch. */
(() => {
  const { MANGEL, WERKZEUG, ARBEIT, GRUPPE, TYP, STUFEN, BUCH } = Daten, { PRUEFUNG, MASSNAHME, FALL } = Faelle, { Ton, zahl } = Hand;
  const $ = (q) => document.querySelector(q), eur = (x) => `${x < 0 ? '−' : ''}${Math.abs(Math.round(x)).toLocaleString('de-DE')} €`, uhr = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`, std = (h) => (h ? `${zahl(h, h % 1 ? 1 : 0)} h` : '');
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  window.Zeichen = { zurueck: ic('<path d="M14.500 5L7.500 12l7 7"/>'), bau: ic('<path d="M4 20V9h16v11M4 13h16M8 9V5h8v4"/>'), auftrag: ic('<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>'), werk: ic('<path d="M14 6a4.500 4.500 0 0 0 5.500 5.500L10 21l-4-4 9.500-9.500M14 6l3-3"/>'), buch: ic('<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>'), menue: ic('<path d="M4 7h16M4 12h16M4 17h16"/>') };
  let seite = 'bau', gruppe = null, letzteBaustelle = null;
  const G = () => Bau.G;

  let mt = 0; function sag(t, rot) { const e = $('#meldung'); e.textContent = t; e.className = rot ? 'an rot' : 'an'; clearTimeout(mt); mt = setTimeout(() => { e.className = ''; }, 3800); if (rot) Ton.nein(); }
  function fenster(html, knoepfe) { const m = $('#modal'); m.hidden = false; m.innerHTML = `<div class="fenster">${html}<div class="reihe">${knoepfe.map(([t, , k], i) => `<button class="knopf ${k || 'hell'}" data-i="${i}">${t}</button>`).join('')}</div></div>`; m.querySelectorAll('.reihe > button[data-i]').forEach((b) => { b.onclick = () => { m.hidden = true; m.innerHTML = ''; const f = knoepfe[b.dataset.i][1]; if (f) f(); }; }); m.firstElementChild.scrollTop = 0; }
  const wetterText = (w) => `${w.temp} °C, Wind ${w.wind} m/s${w.regen ? ', Regen' : ''}`;

  const vorschau = () => `<table class="wetter"><tr><th>Tag</th><th></th><th>Wind</th><th>Temp.</th></tr>${G().wetter.map((w, i) => `<tr><td>${i ? G().tag + i : 'heute'}</td><td>${w.regen ? 'Regen' : 'trocken'}</td><td class="${w.wind > 9 ? 'fehlt' : ''}">${w.wind} m/s</td><td class="${w.temp < 5 ? 'fehlt' : ''}">${w.temp} °C</td></tr>`).join('')}</table>`;

  function kopf() {
    const S = G().bau; $('#kopf').innerHTML = `<button class="uhr" aria-label="Wetter der nächsten Tage"><b>Tag ${G().tag}, ${uhr(G().uhr)}</b><small>${wetterText(G().wetter[0])}</small></button><div class="geld"><b class="${G().geld < 0 ? 'minus' : ''}">${eur(G().geld)}</b><small>${STUFEN[Bau.stufe()][1]}</small></div><button class="menue" aria-label="Menü">${Zeichen.menue}</button>`;
    $('#kopf .uhr').onclick = () => fenster(`<h2>Wetter</h2>${vorschau()}<p class="leise">Über 9 m/s hebt kein Kran. MAG braucht unter 2 m/s oder ein Zelt, Vergussmörtel mindestens 5 °C.</p>`, [['Gut', null, 'gelb']]);
    $('#kopf .menue').onclick = menue; void S;
    $('#nav').innerHTML = [['bau', 'Baustelle', Zeichen.bau], ['auftrag', 'Aufträge', Zeichen.auftrag], ['werk', 'Betrieb', Zeichen.werk], ['buch', 'Tabellenbuch', Zeichen.buch]].map(([i, n, z]) => `<button data-s="${i}" class="${seite === i ? 'an' : ''}">${z}${n}</button>`).join('');
    $('#nav').querySelectorAll('button').forEach((b) => { b.onclick = () => { seite = b.dataset.s; mal(); }; });
  }
  function menue() {
    const voll = !!document.fullscreenElement;
    fenster(`<h2>Richtfest</h2><p>${G().akte.length} Aufträge erledigt, Ruf ${G().ruf}.</p>`, [['Weiter', null, 'gelb'], [G().stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { G().stumm = !G().stumm; Bau.sichern(); }], ...(Bande.inApp ? [] : [[voll ? 'Vollbild beenden' : 'Vollbild', () => { const r = document.documentElement; if (voll) document.exitFullscreen(); else if (r.requestFullscreen) r.requestFullscreen().catch(() => {}); }]]), ['Zur Spielauswahl', () => Bande.home()], ['Neu anfangen', () => fenster('<h2>Wirklich neu anfangen?</h2><p>Geld, Ruf und die laufende Baustelle sind dann weg.</p>', [['Alles löschen', () => { Bau.neu(); gruppe = null; seite = 'auftrag'; mal(); }, 'rot'], ['Lieber nicht']])]]);
  }

  // ---------- Baustelle ----------
  function baustelle() {
    const S = G().bau; if (!S) { $('#buehne').innerHTML = '<div class="seite leer"><h2>Gerade keine Baustelle</h2><p>Such dir einen Auftrag aus.</p><button class="knopf gelb" id="hin">Aufträge ansehen</button></div>'; $('#hin').onclick = () => { seite = 'auftrag'; mal(); }; return; }
    const fall = S.art === 'fall', gr = fall ? ['kran', 'schiene', 'stoss', 'kbt', 'stuetzen'] : Object.keys(GRUPPE).filter((g) => Bau.arbeiten(S).some((a) => ARBEIT[a].g === g)); if (!gr.includes(gruppe)) gruppe = gr[0];
    const w = Bau.luft(S), alt = letzteBaustelle === S ? $('#buehne .arbeiten') && $('#buehne .arbeiten').scrollTop : 0, altCh = $('#buehne .gruppen') && $('#buehne .gruppen').scrollLeft;
    $('#buehne').innerHTML = `<div class="bild">${Welt.bild(S, w, gruppe)}<div class="schild"><b>${S.n}</b><small>${S.firma}, ${S.ort}</small></div><div class="frist${(S.tage || 0) + 1 > S.frist ? ' spaet' : ''}">Tag ${(S.tage || 0) + 1} von ${S.frist}</div></div><div class="gruppen">${gr.map((g) => `<button data-g="${g}" class="${g === gruppe ? 'an' : ''}">${fall && g === 'kran' ? 'Kran' : GRUPPE[g]}</button>`).join('')}</div><div class="arbeiten">${fall ? fallListe(S) : bauListe(S)}</div><div class="fuss"><button class="knopf hell" id="abend">Feierabend</button><button class="knopf gelb" id="abnahme">${fall ? 'Kran freigeben' : 'Zur Abnahme'}</button></div>`;
    letzteBaustelle = S; if (alt) $('#buehne .arbeiten').scrollTop = alt; if (altCh) $('#buehne .gruppen').scrollLeft = altCh;
    const wahl = (g) => { if (!gr.includes(g) || g === gruppe) return; gruppe = g; Ton.raste(); letzteBaustelle = null; baustelle(); const b = $(`.gruppen [data-g="${g}"]`); if (b) b.scrollIntoView({ block: 'nearest', inline: 'center' }); };
    $('#buehne').querySelectorAll('[data-g]').forEach((e) => { e.onclick = () => wahl(e.dataset.g); });
    $('#buehne').querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => (fall ? tatFall(S, b.dataset.a) : arbeite(S, b.dataset.a)); }); $('#buehne').querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => zurueckbauen(S, b.dataset.r); }); $('#buehne').querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { const f = Bau.fehltWz(PRUEFUNG[b.dataset.p]); if (f.length) return werkzeugFehlt(f[0], baustelle); Bau.messen(S, b.dataset.p); Ton.klick(); mal(); }; });
    $('#abend').onclick = () => { Bau.feierabend(); mal(); sag(S.drin ? `Tag ${G().tag}` : `Tag ${G().tag}: ${wetterText(G().wetter[0])}`); }; $('#abnahme').onclick = () => abnahme(S);
  }
  const wzText = (A) => { const f = Bau.fehltWz(A); return f.length ? `<span class="fehlt">braucht ${f.map((x) => WERKZEUG[x].n).join(', ')}</span>` : ''; };
  function bauListe(S) {
    return Bau.arbeiten(S).filter((id) => ARBEIT[id].g === gruppe).map((id) => {
      const A = ARBEIT[id], e = S.a[id]; if (e && e.alt) return ''; const bek = e ? e.m.filter((m) => m.gef) : [], kern = [std(Bau.stunden(A)), A.eur ? eur(A.eur) : ''].filter(Boolean).join(', ');
      if (!e) return `<button class="arbeit" data-a="${id}"><b>${A.n}</b><small>${kern}${kern && wzText(A) ? ', ' : ''}${wzText(A)}</small></button>`;
      const w = e.liste ? `<div class="mass">${e.liste.map(([n, v]) => `<span>${n}<b>${v}</b></span>`).join('')}</div>` : e.werte.length ? `<div class="werte">${e.werte.map(([n, v]) => `${n}: <b>${v}</b>`).join('<br>')}</div>` : '';
      return `<div class="arbeit getan"><b>${A.n}</b><span class="haken">${A.art ? (e.bef ? e.bef === 1 ? 'ein Befund' : `${e.bef} Befunde` : 'ohne Befund') : 'erledigt'}</span>${w}${bek.map((m) => `<p class="befund"><b>${MANGEL[m.id].t}</b> ${m.wert || ''}</p>`).join('')}${A.liste || A.weg ? '' : A.art || A.wieder ? `<button class="klein" data-a="${id}">${id === 'klemmen' ? 'Klemmen lösen oder nachstellen' : 'Noch einmal'}</button>` : `<button class="klein" data-r="${id}">Zurückbauen</button>`}</div>`;
    }).join('') || '<p class="leise">Hier steht schon alles.</p>';
  }
  function werkzeugFehlt(id, dann) {
    const W = WERKZEUG[id], l = Bau.leihpreis(id); Ton.nein();
    fenster(`<h2>${W.n} fehlt</h2><p>${W.z}</p><p>Du hast ${eur(G().geld)}.</p>`, [[`Für diese Baustelle leihen, ${eur(l)}`, () => { Bau.leihen(id); mal(); if (dann) dann(); }, 'gelb'], [`Kaufen, ${eur(W.p)}`, () => { const f = Bau.kaufen(id); if (f) sag(f, 1); else Ton.kasse(); mal(); if (!f && dann) dann(); }], ['Abbrechen']]);
  }
  function arbeite(S, id) {
    const A = ARBEIT[id], weg = Bau.imWeg(S, id); if (weg) return sag(weg, 1); const f = Bau.fehltWz(A); if (f.length) return werkzeugFehlt(f[0], () => arbeite(S, id));
    const fertig = (erg, selbst) => {
      if (!erg) return mal(); if (selbst && A.spiel) Bau.gemacht(A.spiel, !(erg.m || []).length); if (id === 'klemmen' && !Bau.klemmenZu(S)) { mal(); return sag('Alle Klemmen sind offen. Die Lage der Schiene bleibt gespeichert.'); } const tag = G().tag, bef = Bau.erledigt(S, id, erg); if (erg.liste) S.a[id].liste = erg.liste; Bau.sichern(); mal();
      if (bef) return fenster(`<h2>${A.n}</h2>${bef.length ? bef.map((m) => `<p class="befund"><b>${MANGEL[m.id].t}</b> ${m.wert || ''}<br><small>bei: ${ARBEIT[m.von].n}</small></p>`).join('') : '<p>Kein Befund.</p>'}${erg.blind ? `<p>${erg.blind} Stelle${erg.blind > 1 ? 'n' : ''} umsonst ausgeschliffen, ${eur(80 * erg.blind)}.</p>` : ''}`, [['Gut', null, 'gelb']]);
      if (erg.um) sag('Eine einwandfreie Lieferung ging zurück. Das kostet nur Zeit.'); else if (G().tag > tag && !S.drin) sag(`Tag ${G().tag}: ${wetterText(G().wetter[0])}`);
    };
    if (A.liste) return fertig({ liste: A.liste(S), werte: [], m: [] });
    if (A.wahl) return fenster(`<h2>${A.n}</h2>${A.kopf ? A.kopf(S) : ''}`, [...A.wahl.map(([o, t, z, h, e]) => [`${t}<small>${z}</small>`, () => fertig({ werte: [['Gewählt', t]], m: A.wertung(o, S, Bau.luft(S)), std: h, opt: o, extra: e || 0 })]), ['Abbrechen']]);
    if (!A.spiel) return fertig({ werte: [], m: [] });
    const los = () => Hand.start(A.spiel, Bau.param(S, id), (e) => fertig(e, true)), wer = Bau.vertreter(A.spiel); if (!wer || (A.spiel === 'giessen' && Bau.luft(S).temp < 5)) return los();
    const L = Daten.LEUTE[wer]; fenster(`<h2>${A.n}</h2>`, [['Selbst machen', los, 'gelb'], [`${L.n.split(',')[0]} machen lassen<small>gleiche Zeit, prüfen musst du</small>`, () => fertig(Bau.machenLassen(S, id, wer))], ['Abbrechen']]);
  }
  function zurueckbauen(S, id) {
    const l = Bau.haengtDran(S, id), p = Bau.rueckbauPreis(l); fenster(`<h2>Zurückbauen</h2><p>Das muss dafür alles wieder ab: ${l.map((i) => ARBEIT[i].n).join(', ')}.</p><p>${std(p.h)}, ${eur(p.eur)}</p>`, [['Zurückbauen', () => { Bau.rueckbau(S, id); mal(); }, 'rot'], ['Lassen']]);
  }

  // ---------- Störung ----------
  function fallListe(S) {
    const pr = Object.entries(PRUEFUNG).filter(([, p]) => p.g === gruppe), ma = Object.entries(MASSNAHME).filter(([, p]) => p.g === gruppe);
    return `<div class="zettel">„${FALL[S.fall].klage}“</div><h3>Prüfen</h3>${pr.map(([id, p]) => (S.b[id] !== undefined ? `<div class="arbeit getan"><b>${p.n}</b><div class="werte">${S.b[id]}</div></div>` : `<button class="arbeit" data-p="${id}"><b>${p.n}</b><small>${std(p.h)}${wzText(p) ? `, ${wzText(p)}` : ''}</small></button>`)).join('')}<h3>Reparieren</h3>${ma.map(([id, m]) => (S.taten.includes(id) ? `<div class="arbeit getan"><b>${m.n}</b><span class="haken">erledigt</span></div>` : `<button class="arbeit" data-a="${id}"><b>${m.n}</b><small>${std(m.h)}, ${eur(m.eur)}${wzText(m) ? `, ${wzText(m)}` : ''}</small></button>`)).join('')}`;
  }
  function tatFall(S, id) {
    const M = MASSNAHME[id], f = Bau.fehltWz(M); if (f.length) return werkzeugFehlt(f[0], () => tatFall(S, id));
    const m = [], v = {}, w = Bau.luft(S), sp = M.spiele || [], schritt = (i) => { if (i >= sp.length) { Bau.getan(S, id, m); mal(); return sag(`${M.n}: fertig.`); } Hand.start(sp[i][0], { wind: 0, regen: false, luft: w.temp, ...sp[i][1](v), titel: M.n }, (erg) => { if (!erg) return mal(); m.push(...erg.m); Bau.gemacht(sp[i][0], !erg.m.length); Object.assign(v, erg); if (erg.extra) Bau.zahl(-erg.extra); schritt(i + 1); }); };
    fenster(`<h2>${M.n}</h2><p>${std(M.h)}, ${eur(M.eur)}</p>`, [['Machen', () => schritt(0), 'gelb'], ['Abbrechen']]);
  }

  // ---------- Abnahme ----------
  function abnahme(S) {
    if (S.art === 'fall') { if (!S.taten.length) return sag('Bisher ist nichts repariert.', 1); return fenster('<h2>Kran wieder freigeben?</h2><p>Danach fährt er wieder unter Last. Ob es hält, zeigt sich in den nächsten Wochen.</p>', [['Freigeben', () => ende(S), 'gelb'], ['Noch nicht']]); }
    const o = Bau.offen(S); if (o.length) return fenster(`<h2>Noch nicht fertig</h2><p>Im Vertrag stehen außerdem:</p><ul>${o.map((i) => `<li>${ARBEIT[i].n}</li>`).sort().join('')}</ul>`, [['Zurück', null, 'gelb']]);
    const u = Bau.urteil(S); if (!u.m.length || S.zurueck) return ende(S);
    fenster(`<h2>Die Prüferin findet ${u.m.length === 1 ? 'einen Mangel' : `${u.m.length} Mängel`}</h2>${mangelListe(u.m)}`, [[`Mit ${eur(u.abzug)} Abzug übergeben`, () => ende(S), 'gelb'], ['Selbst nachbessern', () => { Bau.nachbessern(); mal(); }]]);
  }
  const mangelListe = (l) => l.map((m) => `<div class="mangel"><b>${MANGEL[m.id].t}</b><span>${eur(-MANGEL[m.id].k)}</span>${m.wert ? `<em>${m.wert}</em>` : ''}<p>${MANGEL[m.id].w}</p></div>`).join('');
  function ende(S) {
    const fall = S.art === 'fall', u = Bau.uebergeben(), z = [['Auftrag', u.lohn], ...(u.bonus ? [['Ohne Mängel, Bonus', u.bonus]] : []), ...(u.abzug ? [['Nachbesserung', -u.abzug]] : []), ...(u.spaet ? [['Vertragsstrafe Verzug', -u.spaet]] : []), ['Ausgaben unterwegs', -S.kosten]]; S.fertig = true; if (u.summe > 0 && (!fall || u.geloest)) Ton.fertig(); else Ton.nein(); gruppe = null; seite = 'auftrag'; mal();
    fenster(`${fall ? '' : `<div class="schluss">${Welt.bild(S, { wind: 3, regen: false, temp: 15 }, null)}</div>`}<h2>${fall ? (u.geloest ? 'Störung behoben' : u.teil ? 'Nach fünf Wochen ist der Fehler wieder da' : 'Der Kran macht dieselben Probleme') : u.m.length ? 'Übergeben, mit Mängeln' : 'Richtfest! Alles im Maß.'}</h2>${fall ? `<p>${FALL[S.fall].warum}</p>${u.unnoetig.length ? `<p class="leise">Nicht nötig gewesen: ${u.unnoetig.map((t) => MASSNAHME[t].n).join(', ')}.</p>` : ''}` : ''}${mangelListe(u.m)}<table class="rechnung">${z.map(([n, v]) => `<tr><td>${n}</td><td>${eur(v)}</td></tr>`).join('')}<tr class="summe"><td>${u.summe - S.kosten >= 0 ? 'Gewinn' : 'Verlust'}</td><td>${eur(u.summe - S.kosten)}</td></tr></table><p>Ruf ${u.ruf >= 0 ? '+' : '−'}${Math.abs(u.ruf)}${u.auf ? `. Du bist jetzt: ${STUFEN[Bau.stufe()][1]}` : ''}</p>`, [['Weiter', null, 'gelb']]);
  }

  // ---------- Aufträge, Werkzeug, Buch ----------
  function auftraege() {
    const S = G().bau, st = Bau.stufe(), n = STUFEN[st + 1];
    $('#buehne').innerHTML = `<div class="seite"><h2>Aufträge</h2>${S ? `<p class="leise">Erst die laufende Baustelle fertig machen: ${S.n}, ${S.firma}.</p>` : ''}${G().angebote.map((a, i) => { const f = a.art === 'fall', ex = a.exc === 3 && !Bau.hat('exc3'); return `<div class="auftrag"><div class="mini">${Welt.bild({ ...a, fertig: true, a: f ? a.a : Object.fromEntries(Bau.arbeiten(a).concat(TYP[a.typ].fertig || []).map((x) => [x, { alt: !!a.a[x], m: [], werte: [] }])) }, { wind: 2, regen: false }, null)}</div><div><b>${a.n}</b><small>${a.firma}, ${a.ort}</small><p>${f ? `„${FALL[a.fall].klage}“` : TYP[a.typ].z}</p><small>${eur(a.preis)}, ${a.frist} Tage, EXC${a.exc}</small></div><button class="knopf gelb" data-i="${i}" ${S || ex ? 'disabled' : ''}>${ex ? 'EXC3-Zertifikat fehlt' : 'Annehmen'}</button></div>`; }).join('')}${S ? '' : '<button class="knopf hell" id="morgen">Morgen neue Angebote ansehen</button>'}${n ? `<p class="leise">Ab Ruf ${n[0]} bist du ${n[1]}, dann kommen größere Aufträge. Jetzt: ${G().ruf}.</p>` : ''}${G().akte.length ? `<h3>Erledigt</h3><table class="rechnung">${G().akte.slice(-8).reverse().map((a) => `<tr><td>${a.n}, ${a.firma}</td><td>${eur(a.gewinn)}</td></tr>`).join('')}</table>` : ''}</div>`;
    $('#buehne').querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { Bau.annehmen(Number(b.dataset.i)); Ton.klong(); gruppe = null; seite = 'bau'; mal(); }; }); const m = $('#morgen'); if (m) m.onclick = () => { Bau.feierabend(); Bau.angebote(); Bau.sichern(); mal(); };
  }
  const bleib = () => { const t = $('.seite').scrollTop; mal(); $('.seite').scrollTop = t; };
  function ueben(i) {
    const [name, , typ, id] = Daten.UEBEN[i]; Hand.start(name, Bau.uebung(typ, id), (e) => { if (!e) return; Bau.gemacht(name, !e.m.length); Bau.merkFehler(e.m); Bau.sichern(); bleib(); fenster(`<h2>${e.m.length ? 'Das würde beanstandet' : 'Sauber gemacht'}</h2>${e.werte.length ? `<div class="werte">${e.werte.map(([n, v]) => `${n}: <b>${v}</b>`).join('<br>')}</div>` : ''}${e.m.map((m) => `<div class="mangel"><b>${MANGEL[m.id].t}</b>${m.wert ? `<em>${m.wert}</em>` : ''}<p>${MANGEL[m.id].w}</p></div>`).join('')}`, [['Noch einmal', () => ueben(i), 'gelb'], ['Zurück']]); });
  }
  function werkzeug() {
    const S = G().bau; $('#buehne').innerHTML = `<div class="seite"><h2>Betrieb</h2><h3>Leute</h3><p class="leise">Wer eine Arbeit dreimal selbst sauber geschafft hat, kann sie abgeben. Der Lohn läuft nur an Baustellentagen.</p>${Object.entries(Daten.LEUTE).map(([k, l]) => { const an = (G().leute || {})[k], n = Object.keys(l.kann), g = n.filter((x) => Bau.koennen(x).gut >= Bau.GEUEBT).length; return `<div class="geraet"><div><b>${l.n}</b><small>${l.z}<br>${eur(l.lohn)} am Tag, übernimmt derzeit ${g} von ${n.length} Arbeiten</small></div><button class="knopf ${an ? 'hell' : 'gelb'}" data-l="${k}">${an ? 'Entlassen' : 'Einstellen'}</button></div>`; }).join('')}<h3>Übungsplatz</h3><p class="leise">Kostet nichts und zählt fürs Können. Danach siehst du sofort, was falsch war.</p><div class="uebung">${Daten.UEBEN.map(([n, t], i) => { const q = Bau.koennen(n); return `<button class="arbeit" data-u="${i}"><b>${t}</b><small>${q.gut} von ${q.n} sauber</small></button>`; }).join('')}</div><h3>Werkzeug</h3>${Object.entries(WERKZEUG).map(([id, w]) => { const hab = G().wz[id], leih = S && S.leih && S.leih[id]; return `<div class="geraet"><div><b>${w.n}</b><small>${w.z}</small></div>${hab ? '<span class="haken">vorhanden</span>' : `<button class="knopf ${G().geld >= w.p ? 'gelb' : 'hell'}" data-k="${id}">${eur(w.p)}</button>`}${leih && !hab ? '<small>für diese Baustelle geliehen</small>' : ''}</div>`; }).join('')}<p class="leise">Was fehlt, kannst du auf der Baustelle auch leihen.</p></div>`;
    $('#buehne').querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { Bau.einstellen(b.dataset.l, !(G().leute || {})[b.dataset.l]); Ton.klick(); bleib(); }; });
    $('#buehne').querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => ueben(Number(b.dataset.u)); });
    $('#buehne').querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const f = Bau.kaufen(b.dataset.k); if (f) return sag(f, 1); Ton.kasse(); mal(); }; });
  }
  function buch() { $('#buehne').innerHTML = `<div class="seite buch"><h2>Tabellenbuch</h2>${(() => { const l = Object.entries(G().fehler || {}).sort((a, b) => b[1] - a[1]); return l.length ? `<details class="eigene"><summary>Deine Fehler bisher (${l.length})</summary>${l.map(([id, n]) => `<p><b>${MANGEL[id].t}</b>, ${n === 1 ? 'einmal' : `${n}-mal`}<br>${MANGEL[id].w}</p>`).join('')}</details>` : ''; })()}${BUCH.map(([t, h]) => `<details><summary>${t}</summary>${h}</details>`).join('')}</div>`; }

  function mal() { kopf(); ({ bau: baustelle, auftrag: auftraege, werk: werkzeug, buch })[seite](); }
  Bau.laden(); if (!G().bau) seite = 'auftrag'; mal();
  Bande.onPause((p) => { if (p) Ton.rausch(0); });
  window.UI = { mal };
})();
