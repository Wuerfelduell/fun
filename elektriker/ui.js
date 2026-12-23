/* Seiten, Fenster und Einstieg. */
(() => {
  const $ = (q) => document.querySelector(q);
  const G = () => Firma.G;
  const euro = (x) => `${Math.round(x).toLocaleString('de-AT')} €`;
  window.Zeichen = { zurueck: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>' };
  const NAV = { auftrag: ['Aufträge', 'M6 4h12v16H6zM9 9h6M9 13h6'], werkzeug: ['Werkzeug', 'M14 7a4 4 0 0 0 5 5l-9 9-4-4 9-9M14 7l3-3M19 12l2-3'], handbuch: ['Handbuch', 'M4 5h7a2 2 0 0 1 1 1v13a2 2 0 0 0-1-1H4zM20 5h-7a2 2 0 0 0-1 1v13a2 2 0 0 1 1-1h7z'], betrieb: ['Betrieb', 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6'] };
  const sterne = (n) => `<span class="sterne" aria-label="${n} von 5 Sternen">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
  let seite = 'auftrag';

  /** Fenster von unten. knoepfe: [[Text, Funktion, Klasse]], zu: mit Tipp daneben schließen. */
  function frage(html, knoepfe, zu, art = '') {
    const m = $('#modal');
    $('#meldung').className = '';
    m.hidden = false;
    m.innerHTML = `<div class="fenster ${art}" role="dialog"><div class="inhalt">${html}</div><div class="reihe">${knoepfe.map(([t, , k]) => `<button class="knopf ${k || ''}">${t}</button>`).join('')}</div></div>`;
    [...m.querySelectorAll('.reihe .knopf')].forEach((b, i) => { b.onclick = () => { m.hidden = true; m.innerHTML = ''; knoepfe[i][1](); }; });
    m.onclick = (e) => { if (zu && e.target === m) { m.hidden = true; m.innerHTML = ''; } };
  }

  // ---------- Titel ----------
  function start() {
    document.body.className = 'titel';
    $('#nav').hidden = true;
    $('#kopf').innerHTML = '';
    const n = Bande.players;
    $('#buehne').className = 'start';
    $('#buehne').innerHTML = `<h1 aria-label="Wackelkontakt"><span>Wackel</span><span class="los">k</span><span>ontakt</span></h1><svg class="kabel" viewBox="0 0 360 70" aria-hidden="true"><path d="M-10 30C60 70 110 8 176 34" fill="none" stroke="#7d4a28" stroke-width="9" stroke-linecap="round"/><path d="M176 34l14 3" stroke="#d98a55" stroke-width="5" stroke-linecap="round"/><path d="M214 40l14 0" stroke="#d98a55" stroke-width="5" stroke-linecap="round"/><path d="M228 40C290 40 300 6 370 26" fill="none" stroke="#7d4a28" stroke-width="9" stroke-linecap="round"/><path class="funke" d="M190 36l8-8-1 9 9-6-3 9 11 1" fill="none" stroke="#ffd76a" stroke-width="3" stroke-linejoin="round"/></svg>
      <div class="arten"><button data-a="firma"><b>Eigener Betrieb</b><small>${G().akte.length || G().job ? `${Firma.STUFEN[Firma.stufe()][1]}, ${euro(G().geld)}, weiterspielen` : 'Allein. Störungen suchen, Anlagen verdrahten, Werkzeug kaufen.'}</small></button>
      <button data-a="reihum"><b>Reihum</b><small>${n > 1 ? n : '2 bis 6'} Leute, ein Fehler. Jeder hat ein paar Minuten, dann ist der Nächste dran.</small></button>
      <button data-a="sabotage"><b>Sabotage</b><small>${n > 1 ? n : '2 bis 6'} Leute. Einer baut heimlich einen Fehler ein, der Nächste muss ihn finden.</small></button></div>
      <div class="unterzeile"><button data-a="hb">Handbuch</button><button data-a="ton">Ton ${Firma.stumm() ? 'einschalten' : 'ausschalten'}</button><button data-a="weg">Andere Spiele</button></div><p class="warnung">Nur ein Spiel. Echte Elektroarbeiten gehören in die Hände einer Fachkraft.</p>`;
    $('#buehne').querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => los(b.dataset.a); });
  }
  function los(a) {
    if (a === 'firma') { document.body.className = ''; if (G().job) arbeite(); else zeig('auftrag'); return; }
    if (a === 'weg') { Bande.home(); return; }
    if (a === 'hb') { document.body.className = ''; $('#nav').hidden = true; $('#kopf').innerHTML = `<button class="zurueck" aria-label="Zurück">${Zeichen.zurueck}</button><b>Handbuch</b>`; $('#kopf .zurueck').onclick = start; $('#buehne').className = 'seite'; $('#buehne').innerHTML = Handbuch.html(); return; }
    if (a === 'ton') { try { localStorage.setItem('wackelkontakt.stumm', Firma.stumm() ? '0' : '1'); } catch (e) { /* kein Speicher */ } start(); return; }
    const go = (n) => { document.body.className = ''; Duell.start(a, n); };
    if (Bande.players > 1) { go(Bande.players); return; }
    frage('<h2>Wie viele seid ihr?</h2>', [2, 3, 4, 5, 6].map((n) => [String(n), () => go(n)]), 1, 'drei');
  }

  // ---------- Betrieb ----------
  function kopf() {
    const st = Firma.stufe(), n = Firma.STUFEN[st + 1];
    $('#kopf').innerHTML = `<button class="zurueck" aria-label="Zum Anfang">${Zeichen.zurueck}</button><div><b>${Firma.STUFEN[st][1]}</b><small>${n ? `Ruf ${G().ruf} von ${n[0]} bis ${n[1]}` : `Ruf ${G().ruf}`}</small></div><b class="geld${G().geld < 0 ? ' minus' : ''}">${euro(G().geld)}</b>`;
    $('#kopf .zurueck').onclick = start;
  }
  function nav() {
    $('#nav').hidden = false;
    $('#nav').innerHTML = Object.entries(NAV).map(([k, [n, d]]) => `<button data-s="${k}"${k === seite ? ' class="an"' : ''}><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${n}</button>`).join('');
    $('#nav').querySelectorAll('button').forEach((b) => { b.onclick = () => zeig(b.dataset.s); });
  }
  function zeig(s) {
    seite = s;
    $('#meldung').className = '';
    kopf(); nav();
    const b = $('#buehne');
    b.className = 'seite';
    b.scrollTop = 0;
    if (s === 'auftrag') {
      b.innerHTML = `${G().job ? `<button class="auftrag laeuft" data-w="1"><i>läuft</i><b>${Firma.daten(G().job).n}</b><p>Zurück zur Baustelle in ${G().job.wo}</p></button>` : ''}${G().angebote.map((id) => { const z = id === 'zufall', D = z ? null : Faelle.FALL[id] || Faelle.NEU[id]; return z ? `<article class="auftrag"><i>Überraschung</i><b>Notruf am Abend</b><p>„Kommen Sie bitte schnell, irgendwas stimmt nicht.“ Niemand weiß vorher, was es ist.</p><button class="knopf" data-i="zufall">Hinfahren</button></article>` : `<article class="auftrag${D.neu ? ' neu' : ''}"><i>${D.neu ? 'Neubau' : 'Störung'}</i><em>${euro(D.preis)}, ${D.min} min</em><b>${D.n}</b><p>„${D.klage}“</p><button class="knopf" data-i="${id}">Annehmen</button></article>`; }).join('')}`;
      b.querySelectorAll('[data-i]').forEach((x) => { x.onclick = () => { if (G().job) { frage('<h2>Zuerst den laufenden Auftrag</h2><p>Zwei Baustellen gleichzeitig schafft ein Einmannbetrieb nicht.</p>', [['Zur Baustelle', arbeite, 'blau'], ['Hier bleiben', () => {}]], 1); return; } Firma.annehmen(x.dataset.i); arbeite(); }; });
      const w = b.querySelector('[data-w]');
      if (w) w.onclick = arbeite;
    }
    if (s === 'werkzeug') {
      b.innerHTML = `<p class="leise">Im Koffer: Phasenprüfer, Spannungsprüfer, Multimeter, Schraubendreher, Kabelmesser. Damit lässt sich jeder Fehler finden, nur langsamer.</p>${Object.entries(Firma.WERKZEUG).map(([id, w]) => `<div class="geraet"><b>${w.n}</b>${G().wz[id] ? '<span class="haken">im Koffer</span>' : `<button class="knopf" data-k="${id}"${G().geld < w.p ? ' disabled' : ''}>${euro(w.p)}</button>`}<small>${w.t}</small></div>`).join('')}`;
      b.querySelectorAll('[data-k]').forEach((x) => { x.onclick = () => { if (Firma.kaufen(x.dataset.k)) { Hand.Ton.kasse(); zeig('werkzeug'); } }; });
    }
    if (s === 'handbuch') b.innerHTML = Handbuch.html();
    if (s === 'betrieb') {
      b.innerHTML = `<h2>Erledigt</h2>${G().akte.length ? `<table>${G().akte.slice().reverse().map((x) => `<tr><td>${x.n}<small>${x.wer}</small></td><td>${x.s ? sterne(x.s) : 'aufgegeben'}</td></tr>`).join('')}</table>` : '<p class="leise">Noch nichts. Der erste Auftrag wartet.</p>'}<button class="knopf" data-n>Betrieb neu gründen</button>`;
      b.querySelector('[data-n]').onclick = () => frage('<h2>Wirklich von vorne?</h2><p>Geld, Werkzeug und Ruf sind dann weg.</p>', [['Behalten', () => {}, 'blau'], ['Neu gründen', () => { Firma.neu(); zeig('auftrag'); }, 'rot']], 1);
    }
  }

  // ---------- Auf der Baustelle ----------
  const zettel = (S) => { const D = Firma.daten(S); return `<b>${S.wer}, ${S.wo}</b><p>„${D.klage}“</p><small>${Anlagen[S.anl].n}, ${D.min} Minuten eingeplant. Tippe oben auf einen Kasten, um ihn zu öffnen.</small>`; };
  function arbeite() {
    const S = G().job, D = Firma.daten(S), uhr = () => { const m = 480 + Math.round(S.zeit); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
    Stelle.auf(S, {
      wz: G().wz, schloss: !D.neu, zettel: zettel(S),
      kopf: () => `<button class="zurueck" aria-label="Menü">${Zeichen.zurueck}</button><div><b>${D.n}</b><small>${uhr()} Uhr, ${Math.round(S.zeit)} von ${D.min} min</small></div><button class="knopf an" id="ueb">Übergeben</button>`,
      kopfTat: () => { $('#kopf .zurueck').onclick = menue; $('#ueb').onclick = abnahme; },
      nachTat: () => Firma.sichern(),
    });
    Firma.sichern();
  }
  function menue() {
    const S = G().job, D = Firma.daten(S);
    frage(`<h2>${D.n}</h2><p class="klage">„${D.klage}“</p>${S.material ? `<p>Material bisher ${euro(S.material)}</p>` : ''}`, [['Weiterarbeiten', () => {}, 'blau'], ['Im Handbuch nachschlagen', () => frage(`<h2>Handbuch</h2>${Handbuch.html()}`, [['Zurück zur Arbeit', () => {}, 'blau']], 1)], ['Werkstatt', () => { Stelle.zu(); zeig('auftrag'); }], ['Auftrag zurückgeben', () => frage('<h2>Auftrag zurückgeben?</h2><p>Das kostet Ruf, und das Material zahlst du selbst.</p>', [['Weitermachen', () => {}, 'blau'], ['Zurückgeben', () => { const w = D.warum; Stelle.zu(); Firma.aufgeben(); zeig('auftrag'); if (w) frage(`<h2>Das wäre es gewesen</h2><p>${w}</p>`, [['Gut zu wissen', () => {}, 'blau']]); }, 'rot']], 1)]], 1);
  }
  const mangel = (m) => { const l = new Map(); m.forEach((x) => l.set(x.id, [...(l.get(x.id) || []), x])); return [...l].map(([id, x]) => `<div class="mangel"><b>${Pruefung.MANGEL[id][0]}</b>${x.slice(0, 4).map((y) => `<em>${y.ort}${y.wert ? `: ${y.wert}` : ''}</em>`).join('')}<p>${Pruefung.MANGEL[id][1]}</p></div>`).join(''); };
  function abnahme() {
    const S = G().job, D = Firma.daten(S);
    frage(`<h2>Anlage übergeben?</h2><p>${D.neu ? 'Der Prüfer' : 'Der Kunde'} schaltet dann alles durch, und es wird nachgemessen.</p>`, [['Ja, fertig', () => {
      const u = Firma.urteil(S);
      if (u.m.length) {
        Hand.Ton.nein();
        frage(`<h2>${u.m.length} ${u.m.length === 1 ? 'Mangel' : 'Mängel'} gefunden</h2>${mangel(u.m)}`, [['Nachbessern', () => { S.nach = 1; Firma.sichern(); }, 'blau'], [`So abgeben, für ${euro(u.lohn)}`, () => schluss(S, u)]]);
        return;
      }
      schluss(S, u);
    }, 'blau'], ['Noch nicht', () => {}]], 1);
  }
  function schluss(S, u) {
    Stelle.zu();
    const auf = Firma.abschluss(S, u);
    if (u.m.length) Hand.Ton.kasse(); else Hand.Ton.fertig();
    zeig('auftrag');
    frage(`<h2>${u.D.n}</h2>${sterne(u.sterne)}${u.abzug.length ? `<ul>${u.abzug.map(([t]) => `<li>${t}</li>`).join('')}</ul>` : `<p>${u.n} Prüfungen, alle bestanden.</p>`}${u.D.warum ? `<div class="zettel"><b>Was es war</b><p>${u.D.warum}</p></div>` : ''}<table><tr><td>Lohn</td><td>${euro(u.lohn)}</td></tr>${u.bonus ? `<tr><td>Trinkgeld</td><td>${euro(u.bonus)}</td></tr>` : ''}${u.material ? `<tr><td>Material</td><td>−${euro(u.material)}</td></tr>` : ''}</table>${auf ? `<p class="auf">Du bist jetzt ${Firma.STUFEN[Firma.stufe()][1]}.</p>` : ''}`, [['Weiter', () => {}, 'blau']]);
  }

  window.UI = { frage, start, zeig };
  Firma.laden();
  start();
})();
