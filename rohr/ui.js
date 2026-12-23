/* Oberfläche: Start, Betrieb (Auftrag, Angebote, Bus, Handbuch) und Reihum. */
(() => {
  const { MANGEL, WERKZEUG, STUFEN, BAU, BUCH } = Daten;
  const { TEIL, TUN, FALL } = Faelle;
  const { Ton } = Hand;
  const $ = (q) => document.querySelector(q), alle = (q, f) => document.querySelectorAll(q).forEach(f);
  const eur = (x) => `${x < 0 ? '−' : ''}${Math.abs(Math.round(x)).toLocaleString('de-DE')} €`;
  const dauer = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
  const komma = (l) => l.filter(Boolean).join(', ');
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  window.Zeichen = {
    zurueck: ic('<path d="M14.500 5L7.500 12l7 7"/>'), menue: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    job: ic('<path d="M14.700 6.300a4 4 0 0 0-5.200 5.200L3.500 17.500l3 3 6-6a4 4 0 0 0 5.200-5.200l-2.700 2.700-2.500-.5-.5-2.500z"/>'), auftrag: ic('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z"/>'),
    bus: ic('<path d="M3 6h11v11H3zM14 10h4l3 3v4h-7zM7 19.500a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600zM17.500 19.500a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600z"/>'), buch: ic('<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>'),
  };
  const stern = (n) => `<span class="sterne" aria-label="${n} von 5 Sternen">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
  const G = () => Firma.G, J = () => Firma.G.job;
  let modus = 'start', seite = 'job', sel = null;

  let mt = 0;
  function sag(t, rot) { const e = $('#meldung'); e.innerHTML = t; e.className = rot ? 'an rot' : 'an'; clearTimeout(mt); mt = setTimeout(() => { e.className = ''; }, 3800); if (rot) Ton.nein(); }
  function fenster(html, knoepfe) {
    const m = $('#modal'); $('#meldung').className = ''; m.hidden = false;
    m.innerHTML = `<div class="fenster" role="dialog" aria-modal="true"><div class="inhalt">${html}</div><div class="reihe">${knoepfe.map(([t, , k]) => `<button class="knopf ${k || ''}">${t}</button>`).join('')}</div></div>`;
    m.querySelectorAll('.reihe > button').forEach((b, i) => { b.onclick = () => { m.hidden = true; m.innerHTML = ''; if (knoepfe[i][1]) knoepfe[i][1](); }; });
  }
  const mangelListe = (l) => l.map((m) => `<div class="mangel"><b>${MANGEL[m.id].t}</b><span>${eur(-MANGEL[m.id].k)}</span>${m.wert ? `<em>${m.wert}</em>` : ''}<p>${MANGEL[m.id].w}</p></div>`).join('');

  // ---------- Start ----------
  function start() {
    const D = Reihum.laden(); $('#kopf').innerHTML = ''; $('#nav').innerHTML = '';
    $('#buehne').innerHTML = `<div class="start"><div class="titelbild">${Bilder.anlage(Anlage.heizung.neu(), null)}</div><div class="startfuss"><h1>Rohrkrepierer</h1><p>Wasser, Wärme und was davon übrig bleibt.</p><button class="knopf blau" id="solo">${G().akte.length || G().job ? 'Im Betrieb weiterarbeiten' : 'Eigener Betrieb'}<small>allein, mit Bus, Kunden und Ruf</small></button><button class="knopf" id="duell">Reihum<small>zu zweit bis zu sechst, ein Handy</small></button>${D ? '<button class="knopf" id="weiter">Angefangene Runde fortsetzen</button>' : ''}<button class="knopf leicht" id="heim">Zur Spielauswahl</button></div></div>`;
    $('#solo').onclick = betrieb; $('#duell').onclick = () => rundeWaehlen(2); $('#heim').onclick = () => Bande.home(); if (D) $('#weiter').onclick = () => { modus = 'reihum'; reihum(); };
  }
  function betrieb() { modus = 'solo'; seite = J() ? 'job' : 'auftrag'; sel = null; mal(); }

  // ---------- Kopf, Menü ----------
  function kopf() {
    const j = J(); $('#kopf').innerHTML = `<div><b>${j ? (j.min > j.zeit ? `<span class="minus">${dauer(j.min)}</span>` : dauer(j.min)) : STUFEN[Firma.stufe()][1]}</b><small>${j ? `bezahlt sind ${dauer(j.zeit)}` : `Ruf ${G().ruf}`}</small></div><div class="geld"><b class="${G().geld < 0 ? 'minus' : ''}">${eur(G().geld)}</b><small>${j ? `Ruf ${G().ruf}` : `${G().akte.length} erledigt`}</small></div><button class="menue" aria-label="Menü">${Zeichen.menue}</button>`; $('#kopf .menue').onclick = menue;
    $('#nav').innerHTML = [['job', 'Baustelle'], ['auftrag', 'Anrufe'], ['bus', 'Bus'], ['buch', 'Handbuch']].map(([i, n]) => `<button data-s="${i}" class="${seite === i ? 'an' : ''}">${Zeichen[i]}${n}</button>`).join(''); alle('#nav button', (b) => { b.onclick = () => { seite = b.dataset.s; mal(); }; });
  }
  const vollbild = () => (Bande.inApp ? [] : [[document.fullscreenElement ? 'Vollbild beenden' : 'Vollbild', () => { const r = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (r.requestFullscreen) r.requestFullscreen().catch(() => {}); }]]);
  function menue() {
    const j = J(); fenster('<h2>Rohrkrepierer</h2>', [['Weiter', null, 'blau'], [G().stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { G().stumm = !G().stumm; Firma.sichern(); }], ...vollbild(),
      ...(j ? [['Auftrag abgeben', () => fenster(`<h2>Auftrag abgeben?</h2><p>${j.kunde} muss jemand anderen rufen. Du bekommst kein Geld, und dein Ruf sinkt um 6.</p>`, [['Abgeben', () => { Firma.abschliessen(true); sel = null; seite = 'auftrag'; mal(); }, 'rot'], ['Weitermachen']])]] : []),
      ['Zum Startbild', () => { modus = 'start'; mal(); }], ['Zur Spielauswahl', () => Bande.home()], ['Neu anfangen', () => fenster('<h2>Wirklich neu anfangen?</h2><p>Geld, Ruf, Bus und Werkzeug sind dann weg.</p>', [['Alles löschen', () => { Firma.neu(); betrieb(); }, 'rot'], ['Lieber nicht']])]]);
  }

  // ---------- Störung: Bild und Zettel zum angetippten Teil ----------
  /** haus: { s, log, mess(M, name), stell(), tun(id), sperre, raten, zeile } */
  function haus(H) {
    const A = Anlage.von(H.s), t = sel && A.teile[sel], log = (id) => H.log.find((l) => l.id === id);
    const alt = $('.zettelblatt') && $('.zettelblatt').dataset.t === String(sel) ? $('.zettelblatt').scrollTop : 0;
    const wz = (M) => (M.wz && H.wz && !Firma.hat(M.wz) ? `, braucht ${WERKZEUG[M.wz].n}` : '');
    $('#buehne').innerHTML = `${H.oben || ''}<div class="bild">${Bilder.anlage(H.s, sel)}</div><div class="zettelblatt" data-t="${sel}">${t ? `<h2>${t.n}</h2><p class="leise">${t.t}</p>${(t.stell || []).length ? `<div class="stell">${t.stell.map((x, i) => `<button class="knopf" data-st="${i}">${x.n(H.s)}</button>`).join('')}</div>` : ''}${t.mess.map((M, i) => { const l = log(M.id); return `<button class="mess${l ? ' da' : ''}" data-m="${i}" ${H.sperre ? 'disabled' : ''}><b>${M.n}</b>${l ? `<strong>${l.w}</strong>` : ''}<small>${l ? H.wann(l) : dauer(M.min)}${wz(M)}</small></button>`; }).join('')}${t.tun.filter((x) => !H.raten || !TUN[x].immer).map((x) => { const T = TUN[x], weg = H.weg && H.weg.includes(x); return `<button class="tun" data-u="${x}" ${H.sperre || weg ? 'disabled' : ''}><b>${T.n}</b><small>${weg ? 'war es nicht' : komma([dauer(T.min), T.teil ? `${TEIL[T.teil].n} ${eur(TEIL[T.teil].p)}` : '', T.teil && !H.raten ? (G().bus[T.teil] ? 'im Bus' : 'nicht im Bus') : ''])}</small></button>`; }).join('')}` : H.leer}</div><div class="fuss">${H.fuss.map(([n, , k], i) => `<button class="knopf ${k || ''}" data-f="${i}">${n}</button>`).join('')}</div>`;
    $('.zettelblatt').scrollTop = alt;
    alle('.teil', (g) => { const id = g.dataset.t; g.setAttribute('aria-label', A.teile[id].n); const los = () => { sel = sel === id ? null : id; Ton.raste(); H.neu(); }; g.onclick = los; g.onkeydown = (e) => { if (e.key === 'Enter') los(); }; });
    alle('[data-st]', (b) => { b.onclick = () => { if (H.sperre) return; t.stell[b.dataset.st].f(H.s); Ton.klick(); H.stell(); H.neu(); }; });
    alle('[data-m]', (b) => { b.onclick = () => H.mess(t.mess[b.dataset.m], t.n); }); alle('[data-u]', (b) => { b.onclick = () => H.tun(b.dataset.u); }); alle('[data-f]', (b) => { b.onclick = H.fuss[b.dataset.f][1]; });
  }
  const notizen = (log, wann) => fenster(`<h2>Notizen</h2>${log.length ? log.slice().reverse().map((l) => `<div class="notiz"><small>${l.teil}, ${wann(l)}</small>${l.n}<b>${l.w}</b></div>`).join('') : '<p>Noch nichts gemessen.</p>'}`, [['Zurück', null, 'blau']]);
  function werkzeugFehlt(w, dann) { const W = WERKZEUG[w]; Ton.nein(); fenster(`<h2>${W.n} fehlt</h2><p>${W.z}</p><p>Du hast ${eur(G().geld)}.</p>`, [[`Für heute leihen, ${eur(Firma.leihpreis(w))}`, () => { Firma.leihen(w); mal(); dann(); }, 'blau'], [`Kaufen, ${eur(W.p)}`, () => { const f = Firma.kaufen(w); if (f) return sag(f, 1); Ton.kasse(); mal(); dann(); }], ['Abbrechen']]); }
  const spielStart = (T, s, fertig) => Hand.start(T.spiel, { titel: T.n, ...(T.p || {}), ...(T.start ? T.start(s) : {}) }, fertig);

  function stoerung() {
    const j = J(), wann = (l) => { const d = j.min - l.min; return d ? `vor ${dauer(d)}` : 'gerade eben'; };
    const warten = (m) => () => { Firma.zeit(m); Firma.sichern(); mal(); };
    haus({
      s: j.s, log: j.log, wz: 1, wann, neu: mal, stell: () => { Firma.zeit(1); Firma.sichern(); },
      oben: '', leer: `<div class="klage"><b>${j.kunde}, ${j.ort}</b>„${j.text}“</div><p class="leise">Tipp auf ein Teil im Haus.</p>${j.taten.length ? `<p>Erledigt: ${j.taten.map(([t]) => TUN[t].n).join(', ')}.</p>` : ''}`,
      mess: (M, n) => { if (M.wz && !Firma.hat(M.wz)) return werkzeugFehlt(M.wz, () => { Firma.messen(M, n); mal(); }); Firma.messen(M, n); Ton.klick(); mal(); },
      tun: (id) => {
        const T = TUN[id], los = () => { const f = (erg) => { if (erg) { Firma.getan(id, erg); sag('Erledigt. Alle Messwerte gehören neu genommen.'); } mal(); }; if (T.spiel) spielStart(T, j.s, f); else f({ m: [] }); };
        if (T.spiel === 'pressen' && !Firma.hat('presse')) return werkzeugFehlt('presse', () => Firma.G.job && frage());
        frage();
        function frage() {
          const fehlt = T.teil && !G().bus[T.teil], X = T.teil && TEIL[T.teil];
          fenster(`<h2>${T.n}</h2><p>${komma([dauer(T.min), X ? `${X.n} um ${eur(X.p)}` : ''])}</p>${fehlt ? `<p>${X.gross ? 'Der Großhändler liefert in zwei Stunden.' : 'Das ist nicht im Bus. Zum Großhändler und zurück sind es 50 Minuten.'}</p>` : ''}`, [[fehlt ? (X.gross ? 'Liefern lassen und machen' : 'Holen und machen') : 'Machen', () => { if (fehlt) Firma.fahren(T.teil); los(); }, 'blau'], ['Doch nicht']]);
        }
      },
      fuss: [['Warten', () => fenster('<h2>Warten</h2><p>Die Anlage läuft inzwischen weiter, so wie sie gerade eingestellt ist.</p>', [['15 Minuten', warten(15), 'blau'], ['2 Stunden', warten(120)], ['Zurück']])], ['Notizen', () => notizen(j.log, wann)], ['Abschließen', () => { if (!j.taten.length) return sag('Bisher ist nichts gemacht.', 1); fenster('<h2>Auftrag abschließen?</h2><p>Der Kunde meldet sich, wenn es das nicht war.</p>', [['Abschließen', ende, 'blau'], ['Noch nicht']]); }, 'blau']],
    });
  }

  // ---------- Einbau ----------
  function einbau() {
    const j = J(), B = BAU[j.id], alt = $('.zettelblatt') ? $('.zettelblatt').scrollTop : 0, ord = Object.keys(B.a).sort((a, b) => B.a[a].n.localeCompare(B.a[b].n, 'de')), offen = ord.filter((k) => !j.a[k]), da = ord.filter((k) => j.a[k]).sort((a, b) => j.a[b].nr - j.a[a].nr);
    $('#buehne').innerHTML = `<div class="bild flach">${Bilder.bau(j.id, j.a)}</div><div class="zettelblatt"><div class="klage"><b>${j.n}, ${j.kunde}</b>${j.text}</div>${offen.map((k) => { const A = B.a[k]; return `<button class="mess" data-a="${k}"><b>${A.n}</b><small>${komma([dauer(A.min), A.eur ? eur(A.eur) : '', ...(A.wz || []).filter((w) => !Firma.hat(w)).map((w) => `braucht ${WERKZEUG[w].n}`)])}</small></button>`; }).join('')}${da.length ? '<h3>Erledigt</h3>' : ''}${da.map((k) => { const e = j.a[k], w = e.opt !== undefined ? (typeof B.a[k].wahl === 'function' ? B.a[k].wahl(j) : B.a[k].wahl).find((x) => x[0] === e.opt) : null; return `<div class="getan"><b>${B.a[k].n}</b>${w ? `<span>${w[1]}</span>` : e.werte.map(([n, v]) => `<span>${n}: ${v}</span>`).join('')}${e.m.filter((m) => m.gef).map((m) => `<em>${MANGEL[m.id].t}</em>`).join('')}<button class="klein" data-r="${k}">Noch einmal machen</button></div>`; }).join('')}</div><div class="fuss"><button class="knopf" id="rund">Rundgang</button><button class="knopf blau" id="ab">Übergeben</button></div>`;
    $('.zettelblatt').scrollTop = alt; alle('[data-a]', (b) => { b.onclick = () => arbeite(b.dataset.a); });
    alle('[data-r]', (b) => { b.onclick = () => { const k = b.dataset.r, l = Firma.haengtDran(k).slice(1); fenster(`<h2>${B.a[k].n}</h2><p>${l.length ? `Dafür muss auch wieder weg: ${l.map((x) => B.a[x].n).join(', ')}.` : 'Das Gemachte kommt weg, dann fängst du neu an.'}</p>`, [['Zurückbauen', () => { Firma.rueckbau(k); mal(); }, 'rot'], ['So lassen']]); }; });
    $('#rund').onclick = () => { if (!da.length) return sag('Bisher ist nichts gemacht.', 1); const n = Firma.rundgang(); mal(); sag(n ? `${n === 1 ? 'Eine Sache fällt' : `${n} Sachen fallen`} auf.` : 'Mit freiem Auge fällt nichts auf.'); };
    $('#ab').onclick = () => { const o = Firma.offen(); if (o.length) return fenster(`<h2>Noch nicht fertig</h2><p>Im Vertrag stehen außerdem:</p><ul>${o.map((k) => `<li>${B.a[k].n}</li>`).sort().join('')}</ul>`, [['Zurück', null, 'blau']]); fenster('<h2>Übergeben?</h2><p>Dann kommt die Abnahme.</p>', [['Übergeben', ende, 'blau'], ['Noch nicht']]); };
  }
  function arbeite(k) {
    const j = J(), A = BAU[j.id].a[k], weg = Firma.imWeg(k); if (weg) return sag(weg, 1); const f = (A.wz || []).find((w) => !Firma.hat(w)); if (f) return werkzeugFehlt(f, () => arbeite(k)); const fertig = (erg) => { if (erg) { Firma.erledigt(k, erg); Ton.klong(); } mal(); };
    if (A.wahl) { const l = typeof A.wahl === 'function' ? A.wahl(j) : A.wahl; return fenster(`<h2>${A.n}</h2>`, [...l.map(([v, t, z]) => [`${t}${z ? `<small>${z}</small>` : ''}`, () => fertig({ opt: v })]), ['Abbrechen', null, 'leicht']]); }
    if (A.spiel) return Hand.start(A.spiel, { titel: A.n, ...(A.p ? A.p(j) : {}) }, fertig); fertig({});
  }

  function ende() {
    const j = J(), fall = j.art === 'fall', bild = fall ? '' : `<div class="schluss">${Bilder.bau(j.id, j.a)}</div>`, u = Firma.abschliessen(); if (u.geloest && u.sterne > 2) Ton.fertig(); else Ton.nein(); sel = null; seite = 'auftrag'; mal();
    const F = FALL[j.id]; fenster(`${bild}<h2>${fall ? (u.geloest ? 'Störung behoben' : 'Drei Tage später ruft der Kunde wieder an') : u.m.length ? 'Übergeben, mit Mängeln' : 'Ohne Mangel übergeben'}</h2>${stern(u.sterne)}${fall ? `<p>${u.geloest ? '' : `<b>Es war: ${F.loes.map((x) => TUN[x].n).join(' oder ')}.</b> `}${F.warum}</p>` : ''}${u.unnoetig.length ? `<p class="leise">Nicht nötig gewesen: ${u.unnoetig.map((x) => TUN[x].n).join(', ')}.</p>` : ''}${mangelListe(u.m)}<table><tr><td>${u.geloest ? 'Rechnung' : 'Rechnung, nicht bezahlt'}</td><td>${eur(u.lohn)}</td></tr>${u.abzug ? `<tr><td>Abzug</td><td>${eur(-u.abzug)}</td></tr>` : ''}<tr><td>Material und Leihgeräte</td><td>${eur(-j.kosten)}</td></tr><tr class="summe"><td>${u.gewinn < 0 ? 'Verlust' : 'Gewinn'}</td><td>${eur(u.gewinn)}</td></tr></table><p>${dauer(j.min)} gebraucht, ${dauer(j.zeit)} bezahlt. Ruf ${u.ruf < 0 ? '−' : '+'}${Math.abs(u.ruf)}.${u.auf ? ` <b>Du bist jetzt ${STUFEN[Firma.stufe()][1]}.</b>` : ''}</p>`, [['Weiter', null, 'blau']]);
  }

  // ---------- Anrufe, Bus, Handbuch ----------
  function anrufe() {
    const n = STUFEN[Firma.stufe() + 1], SY = { heizung: 'Heizung', wasser: 'Wasser', abfluss: 'Abfluss' };
    $('#buehne').innerHTML = `<div class="seite"><h2>Anrufe</h2><p class="leise">${J() ? 'Erst muss die Baustelle fertig werden.' : 'Hör zu, pack den Bus, dann fahr los.'}</p>${G().angebote.map((a, i) => { const s = a.art === 'fall' ? FALL[a.id].sys : 'bau'; return `<article class="auftrag ${s}"><i>${SY[s] || 'Einbau'}</i><b>${a.n}</b><p>${a.art === 'fall' ? `„${a.text}“` : a.text}</p><small>${a.kunde}, ${a.ort}</small><footer><span>${eur(a.preis)}, ${dauer(a.zeit)}</span><button class="knopf blau" data-i="${i}" ${J() ? 'disabled' : ''}>Hinfahren</button></footer></article>`; }).join('')}<button class="knopf" id="andere" ${J() ? 'disabled' : ''}>Auf andere Anrufe warten</button>${n ? `<p class="leise">Ab Ruf ${n[0]} heißt du ${n[1]}. Dann wird es kniffliger.</p>` : ''}${G().akte.length ? `<h3>Erledigt</h3><table>${G().akte.slice(-8).reverse().map((a) => `<tr><td>${a.n}, ${a.kunde}${a.auf ? ' (abgegeben)' : ''}</td><td>${eur(a.gewinn)}</td></tr>`).join('')}</table>` : ''}</div>`;
    alle('[data-i]', (b) => { b.onclick = () => { Firma.annehmen(Number(b.dataset.i)); Ton.klong(); sel = null; seite = 'job'; mal(); }; }); $('#andere').onclick = () => { Firma.angebote(); Firma.sichern(); mal(); };
  }
  function bus() {
    const unterwegs = !!J(), alt = $('.seite') ? $('.seite').scrollTop : 0, voll = Firma.beladen(), pl = Firma.platz(), l = Object.entries(G().bus).flatMap(([t, n]) => Array(n).fill(t));
    $('#buehne').innerHTML = `<div class="seite"><h2>Bus</h2><p class="leise">${unterwegs ? 'Unterwegs lässt sich nur verwenden, was drin ist. Fehlt etwas, holst du es bei der Arbeit.' : `${voll} von ${pl} Plätzen belegt. Rohre, Hanf und Dichtungen sind immer dabei.`}</p><div class="regal">${Array.from({ length: pl }, (_, i) => (l[i] ? `<button data-weg="${l[i]}" ${unterwegs ? 'disabled' : ''}>${TEIL[l[i]].n}</button>` : '<span></span>')).join('')}</div>${unterwegs ? '' : `<p class="leise">Antippen gibt es zum Einkaufspreis zurück.</p><h3>Großhändler</h3>${Object.entries(TEIL).filter(([, t]) => !t.gross).map(([id, t]) => `<div class="ware"><b>${t.n}</b><button class="knopf" data-ein="${id}">${eur(t.p)}</button></div>`).join('')}`}<h3>Werkzeug</h3>${Object.entries(WERKZEUG).map(([id, w]) => `<div class="ware"><div><b>${w.n}</b><small>${w.z}</small></div>${G().wz[id] ? '<span class="hat">vorhanden</span>' : `<button class="knopf" data-wz="${id}">${eur(w.p)}</button>`}</div>`).join('')}</div>`;
    $('.seite').scrollTop = alt; const mach = (f) => (b) => { b.onclick = () => { const e = f(b.dataset); if (e) return sag(e, 1); Ton.klopf(); mal(); }; }; alle('[data-weg]', mach((d) => Firma.ausladen(d.weg))); alle('[data-ein]', mach((d) => Firma.einladen(d.ein))); alle('[data-wz]', mach((d) => Firma.kaufen(d.wz)));
  }
  function buch() { $('#buehne').innerHTML = `<div class="seite"><h2>Handbuch</h2>${BUCH.map(([t, h]) => `<details><summary>${t}</summary>${h}</details>`).join('')}</div>`; }
  function baustelle() { if (!J()) { $('#buehne').innerHTML = '<div class="seite"><h2>Gerade keine Baustelle</h2><p>Das Telefon läutet schon.</p><button class="knopf blau" id="hin">Anrufe ansehen</button></div>'; $('#hin').onclick = () => { seite = 'auftrag'; mal(); }; return; } if (J().art === 'fall') stoerung(); else einbau(); }

  // ================= Reihum =================
  const F = Bande.colors, N = Bande.names, dunkel = ['#c22a2a', '#1f52cc', '#8a6500', '#0a7a4c', '#a82f7b', '#0b7079'];
  const D = () => Reihum.D, P = () => Reihum.P;
  const punkte = () => `<div class="punkte${D().n > 4 ? ' viele' : ''}">${D().punkte.map((p, i) => `<span class="${i === D().dran ? 'dran' : ''}" style="--f:${F[i]}">${N[i]} <b>${p}</b></span>`).join('')}</div>`;
  function reihumKopf(t) { $('#nav').innerHTML = ''; $('#kopf').innerHTML = `<div><b>${t}</b><small>Runde ${D().i + 1} von ${D().plan.length}</small></div><button class="menue rechts" aria-label="Menü">${Zeichen.menue}</button>`; $('#kopf .menue').onclick = () => fenster('<h2>Reihum</h2>', [['Weiter', null, 'blau'], [G().stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { G().stumm = !G().stumm; Firma.sichern(); }], ...vollbild(), ['Zum Startbild', () => { modus = 'start'; mal(); }], ['Zur Spielauswahl', () => Bande.home()]]); }
  function rundeWaehlen(n) {
    modus = 'wahl'; const viele = () => n > 4, vor = () => (viele() ? 2 : 3); let haeuser = vor(); $('#kopf').innerHTML = ''; $('#nav').innerHTML = '';
    const z = () => { $('#buehne').innerHTML = `<div class="seite wahlseite"><h2>Reihum</h2><p>Alle suchen im selben Haus. Wer dran ist, misst einmal oder sagt, was repariert gehört. Richtig gibt den Topf, falsch kostet einen Punkt. Aber jede Messung sehen auch die anderen, und der Topf wird mit jeder Runde kleiner.</p><p>Dazwischen macht jeder den gleichen Handgriff. Die beste Arbeit bekommt drei Punkte${viele() ? ', die zweite zwei, die dritte einen' : ''}.</p><h3>Wie viele?</h3><div class="stell leute">${[2, 3, 4, 5, 6].map((x) => `<button class="knopf ${x === n ? 'blau' : ''}" data-n="${x}">${x}</button>`).join('')}</div><h3>Wie viele Häuser?</h3><div class="stell">${(viele() ? [1, 2, 3] : [1, 3, 5]).map((x) => `<button class="knopf ${x === haeuser ? 'blau' : ''}" data-h="${x}">${x}</button>`).join('')}</div><button class="knopf blau" id="los">Los</button><button class="knopf leicht" id="zur">Zurück</button></div>`; alle('[data-n]', (b) => { b.onclick = () => { const war = viele(); n = Number(b.dataset.n); if (viele() !== war) haeuser = vor(); z(); }; }); alle('[data-h]', (b) => { b.onclick = () => { haeuser = Number(b.dataset.h); z(); }; }); $('#los').onclick = () => { Reihum.neu(n, haeuser); modus = 'reihum'; sel = null; mal(); }; $('#zur').onclick = () => { modus = 'start'; mal(); }; }; z();
  }
  const uebergabe = (titel, text, los) => { $('#meldung').className = ''; $('#buehne').innerHTML = `<div class="uebergabe" style="--f:${F[D().dran]};--d:${dunkel[D().dran]}">${punkte()}<div><h1>${N[D().dran]}</h1><p>${titel}</p>${text}</div><button class="knopf" id="los">Los</button></div>`; $('#los').onclick = los; };
  const weiter = () => { if (Reihum.naechste()) { sel = null; mal(); return; } schluss(); };
  function schluss() {
    const m = Math.max(...D().punkte), s = D().punkte.map((x, i) => (x === m ? i : -1)).filter((i) => i >= 0); s.forEach((i) => Bande.win(i)); Ton.fertig(); const pk = [...D().punkte], n = D().n; Reihum.ende(); modus = 'ende'; $('#kopf').innerHTML = '';
    $('#buehne').innerHTML = `<div class="uebergabe" style="--f:${F[s[0]]};--d:${dunkel[s[0]]}"><div><h1>${s.map((i) => N[i]).join(' und ')}</h1><p>${s.length > 1 ? 'teilen sich den Meisterbrief.' : 'bekommt den Meisterbrief.'}</p><ol>${pk.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).map(([x, i]) => `<li><span>${N[i]}</span><b>${x}</b></li>`).join('')}</ol></div><button class="knopf" id="noch">Noch eine Runde</button><button class="knopf leicht" id="heim">Zum Startbild</button></div>`; $('#noch').onclick = () => rundeWaehlen(n); $('#heim').onclick = () => { modus = 'start'; mal(); };
  }
  function reihum() {
    const p = P(), d = D().dran;
    if (p.art === 'stueck') {
      const [n, par] = Reihum.STUECK[p.id]; reihumKopf(n);
      if (p.schritt === 'fertig') { $('#buehne').innerHTML = `<div class="seite">${punkte()}<h2>${n}</h2>${p.erg.map((g, i) => [g, i]).sort((a, b) => b[0] - a[0]).map(([g, i]) => `<div class="ergebnis" style="--f:${F[i]}"><b>${N[i]}</b><div><i style="width:${Math.max(3, g)}%"></i></div><span>${g} %</span><strong>+${p.plus[i]}</strong></div>`).join('')}<button class="knopf blau" id="wei">Weiter</button></div>`; $('#wei').onclick = weiter; return; }
      return uebergabe(n, '<p class="klein2">Alle bekommen genau die gleiche Aufgabe. Die sauberste Arbeit gewinnt.</p>', () => Hand.start(p.id, { titel: `${N[d]}: ${n}`, ...par, saat: p.saat }, (erg) => { if (!erg) return mal(); const schlecht = erg.m.map((m) => MANGEL[m.id].t); fenster(`<h2>${N[d]}: ${erg.guete} %</h2><p>${schlecht.length ? `${schlecht.join(', ')}.` : 'Nichts zu bemängeln.'}</p>`, [['Weitergeben', () => { Reihum.stueck(erg.guete); mal(); }, 'blau']]); }));
    }
    const f = FALL[p.id]; reihumKopf(f.n);
    if (p.schritt === 'uebergabe') return uebergabe(p.zug ? `${p.log.length} ${p.log.length === 1 ? 'Messung liegt' : 'Messungen liegen'} vor.` : 'fängt an.', `<blockquote>„${f.klage}“</blockquote><p class="klein2">Im Topf sind ${Reihum.topf()} Punkte.</p>`, () => { p.schritt = 'dran'; Reihum.sichern(); mal(); });
    if (p.schritt === 'geloest' || p.schritt === 'fertig') {
      const T = TUN[p.loesung], b = p.schritt === 'geloest' && T.spiel; $('#buehne').innerHTML = `<div class="seite">${punkte()}<h2>${N[p.sieger]} hat es gefunden</h2><p><b>${T.n}.</b> Dafür gibt es ${p.bekommt} Punkte${p.bonus ? ` und ${p.bonus} für saubere Arbeit` : ''}.</p><p>${f.warum}</p>${b ? '<button class="knopf blau" id="bon">Selbst reparieren<small>bis zu zwei Punkte extra</small></button>' : ''}<button class="knopf ${b ? '' : 'blau'}" id="wei">${b ? 'Auslassen' : 'Weiter'}</button></div>`; $('#wei').onclick = weiter; if (b) $('#bon').onclick = () => spielStart(T, p.s, (erg) => { if (!erg) return mal(); const x = Reihum.bonus(erg.guete); mal(); sag(`${erg.guete} % saubere Arbeit, ${x === 1 ? 'ein Punkt' : `${x || 'keine'} Punkte`} extra.`); }); return;
    }
    const zu = p.schritt === 'gemessen', wann = (l) => `von ${N[l.wer]}`;
    haus({
      s: p.s, log: p.log, raten: 1, weg: p.weg, sperre: zu, wann, neu: mal, stell: () => Reihum.sichern(), oben: `<div class="dran" style="--f:${F[d]};--d:${dunkel[d]}"><b>${N[d]} ist dran</b><span>Topf ${Reihum.topf()}</span></div>`,
      leer: `<div class="klage">„${f.klage}“</div><p class="leise">${zu ? 'Zug verbraucht.' : 'Tipp auf ein Teil. Hähne und Schalter sind gratis, eine Messung oder eine Reparatur beendet den Zug.'}</p>`,
      mess: (M, n) => { Reihum.messen(M, n); Ton.klick(); mal(); },
      tun: (id) => fenster(`<h2>${TUN[id].n}?</h2><p>Stimmt es, bekommst du ${Reihum.topf()} Punkte. Stimmt es nicht, verlierst du einen.</p>`, [['Das ist es', () => { const r = Reihum.raten(id); if (r) { Ton.fertig(); mal(); } else { Ton.krach(); mal(); sag('Nein, daran liegt es nicht. Ein Punkt weg.', 1); } }, 'blau'], ['Doch nicht']]),
      fuss: zu ? [['Notizen', () => notizen(p.log, wann)], [`Weiter an ${N[(d + 1) % D().n]}`, () => { Reihum.weiter(); sel = null; mal(); }, 'blau']] : [['Notizen', () => notizen(p.log, wann)], ['15 Minuten warten', () => { Reihum.warten(15); mal(); sag('Eine Viertelstunde vergeht. Das war dein Zug.'); }]],
    });
  }

  function mal() { document.body.dataset.modus = modus; if (modus === 'start') return start(); if (modus === 'reihum') return reihum(); if (modus !== 'solo') return; kopf(); ({ job: baustelle, auftrag: anrufe, bus, buch })[seite](); }
  Firma.laden(); Bande.onPause((x) => { if (x) Ton.rausch(0); });
  if (Bande.players === 1) betrieb(); else if (Bande.players) { if (Reihum.laden() && Reihum.D.n === Bande.players) { modus = 'reihum'; mal(); } else rundeWaehlen(Bande.players); } else mal();
  window.UI = { mal };
})();
