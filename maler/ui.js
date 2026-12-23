/* Oberfläche des Betriebs: Start, Baustelle, Aufträge, Laden, Handbuch. */
(() => {
  const $ = (s) => document.querySelector(s), { GERAET, BUCH } = Daten, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let seite = 'stelle', gruppe = 'pruefen', licht = 0, uhr = 0;
  const G = () => Firma.G, euro = (x) => `${x < 0 ? '−' : ''}${Math.abs(Math.round(x)).toLocaleString('de-AT')} €`;
  const sterne = (n) => { let s = ''; for (let i = 1; i <= 5; i++) s += i <= n ? '★' : i - 0.5 <= n ? '⯪' : '<i>★</i>'; return s.replace('⯪', '<svg viewBox="0 0 24 24" style="display:inline;width:.86em;height:.86em;vertical-align:-.04em"><path d="M12 1l3.2 7.3 8 .7-6 5.3 1.800 7.800L12 18l-7 4.100 1.800-7.800-6-5.300 8-.7z" fill="#aebfd3"/><path d="M12 1v17l-7 4.100 1.800-7.800-6-5.300 8-.7z" fill="#a86a00"/></svg>'); };
  function meldung(t) { const m = $('#meldung'); m.textContent = t; m.className = 'an'; clearTimeout(uhr); uhr = setTimeout(() => { m.className = ''; }, Math.max(2600, t.length * 62)); }
  function fenster(html, knoepfe) {
    const m = $('#modal'); m.hidden = false; $('#meldung').className = '';
    m.innerHTML = `<div class="fenster" role="dialog"><div class="inhalt">${html}</div><div class="reihe">${knoepfe.map(([t, , k]) => `<button class="knopf ${k || ''}">${t}</button>`).join('')}</div></div>`;
    [...m.querySelectorAll('.reihe .knopf')].forEach((b, i) => { b.onclick = () => { m.hidden = true; m.innerHTML = ''; if (knoepfe[i][1]) knoepfe[i][1](); }; });
    return m;
  }
  const leer = () => { Bild.halt(); $('#kopf').hidden = $('#nav').hidden = true; $('#buehne').innerHTML = ''; return $('#buehne'); };

  // ---------- Start ----------
  function start() {
    const b = leer(), da = Firma.laden();
    b.innerHTML = `<div class="start"><canvas></canvas><h1>Tapetenwechsel</h1><p>Wände retten, Farben mischen, tapezieren.</p>
      <button class="knopf blau" id="los">${da ? 'Weiter im Betrieb' : 'Malerbetrieb aufmachen'}</button><button class="knopf gelb" id="mehr">Reihum an einem Handy</button>
      <div class="wahl2">${da ? '<button class="knopf" id="neu">Neu anfangen</button>' : ''}<button class="knopf" id="heim" ${da ? '' : 'style="grid-column:1/-1"'}>Andere Spiele</button></div></div>`;
    Bild.start(b.querySelector('canvas'));
    $('#los').onclick = () => { if (!da) Firma.neu(); seite = G().jobs.length ? 'stelle' : 'liste'; zeige(); };
    $('#mehr').onclick = () => mehr(0);
    $('#heim').onclick = () => Bande.home();
    if (da) $('#neu').onclick = () => fenster('<h2>Betrieb wirklich neu anfangen?</h2><p>Geld, Geräte und Baustellen sind dann weg.</p>', [['Ja, von vorne', () => { Firma.neu(); seite = 'liste'; zeige(); }, 'rot'], ['Nein', null]]);
  }
  function mehr(n) {
    const b = leer();
    b.innerHTML = `<div class="start"><canvas></canvas><h1>Zu ${n > 1 ? ['zweit', 'dritt', 'viert', 'fünft', 'sechst'][n - 2] : 'mehrt'}</h1>
      ${n ? '' : '<p>Wie viele seid ihr?</p>'}<div class="zahl6">${[1, 2, 3, 4, 5, 6].map((i) => `<button class="knopf ${i === n ? 'an' : ''}">${i}</button>`).join('')}</div>
      <div class="wahl2"><button class="karte" id="a" ${n ? '' : 'disabled style="opacity:.5"'}><span class="feld" style="--f:#f23d3d"><canvas></canvas></span><span class="schrift"><b>Wandstreit</b><small>${n === 1 ? 'Gegen den Computer.' : 'Gegeneinander.'} Eine Wand, jeder will sie in seiner Farbe.</small></span></button>
      <button class="karte" id="k" ${n ? '' : 'disabled style="opacity:.5"'}><span class="feld" style="--f:#12b76a"><canvas></canvas></span><span class="schrift"><b>Ein Kübel für alle</b><small>Gemeinsam. Jeder hat nur seine Pasten, zusammen trefft ihr den Ton.</small></span></button></div>
      <button class="knopf" id="allein">Allein im Malerbetrieb</button><button class="knopf" id="heim">Andere Spiele</button></div>`;
    Bild.start(b.querySelector('canvas'));
    [...b.querySelectorAll('.zahl6 .knopf')].forEach((k, i) => { k.onclick = () => mehr(i + 1); });
    const [c1, c2] = b.querySelectorAll('.wahl2 canvas'), { kasten, kreis } = Hand.zeichen;
    Bild.auf(c1, 160, (c, W, H) => { Bande.colors.forEach((f, i) => { c.save(); c.translate(i * 28 + 4, 0); c.rotate((i % 2 ? 1 : -1) * 0.12); kasten(c, 0, (i * 23) % 40 - 20, 30, H * 0.9, f, 3); c.restore(); }); });
    Bild.auf(c2, 160, (c, W, H) => { kasten(c, 0, 0, W, H, '#dfe8f3'); kreis(c, 80, H * 0.52, 34, '#c3ccd8'); kreis(c, 80, H * 0.52, 30, Farbe.css(Farbe.TON.veltliner.rgb)); [['#ffd21f', 22, 24], ['#1d55b8', 138, 22], ['#a63a26', 24, 66], ['#fff', 136, 64]].forEach(([f, x, y]) => { kreis(c, x, y, 11, f); kreis(c, x + (80 - x) * 0.35, y + (H * 0.52 - y) * 0.35, 4, f); }); });
    if (n) { $('#a').onclick = () => { Bild.halt(); Streit.neu(n); }; $('#k').onclick = () => { Bild.halt(); Kuebel.neu(n); }; }
    $('#allein').onclick = start; $('#heim').onclick = () => Bande.home();
  }

  // ---------- Rahmen ----------
  const job = () => G().jobs.find((j) => j.nr === G().offen) || G().jobs[0];
  function zeige() {
    Bild.halt(); $('#meldung').className = '';
    const k = $('#kopf'), n = $('#nav'), g = G();
    k.hidden = n.hidden = false;
    k.innerHTML = `<div><b>Tag ${g.tag}, ${Firma.uhr(g.stunde)}</b><small>${g.fertig} ${g.fertig === 1 ? 'Auftrag' : 'Aufträge'} erledigt</small></div><div class="geld"><b class="${g.geld < 0 ? 'minus' : ''}">${euro(g.geld)}</b><small>${g.sterne.length ? `Ruf ${Hand.zahl(Firma.ruf())} von 5` : 'noch kein Ruf'}</small></div><button class="menue" aria-label="Menü">${Zeichen.menue}</button>`;
    k.querySelector('.menue').onclick = menue;
    n.innerHTML = [['stelle', 'Baustelle', 'haus'], ['liste', 'Aufträge', 'zettel'], ['laden', 'Laden', 'laden'], ['buch', 'Handbuch', 'buch']].map(([i, t, z]) => `<button data-s="${i}" class="${seite === i ? 'an' : ''}">${Zeichen[z]}${t}</button>`).join('');
    n.querySelectorAll('button').forEach((b) => { b.onclick = () => { seite = b.dataset.s; zeige(); }; });
    ({ stelle, liste, laden, buch })[seite]();
  }
  function menue() {
    fenster('<h2>Pause</h2>', [['Feierabend, morgen um acht weiter', abend, 'blau'], [G().stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { G().stumm = !G().stumm; Hand.stumm = G().stumm; Firma.speichern(); }], ['Startbild', start], ['Andere Spiele', () => Bande.home()], ['Weiter', null, 'gelb']]);
  }
  function abend() { Firma.feierabend(); zeige(); meldung(`Tag ${G().tag}. Miete und Bus haben 45 € gekostet.`); }

  // ---------- Baustelle ----------
  function stelle() {
    const b = $('#buehne'), j = job();
    if (!j) { b.innerHTML = '<div class="seite"><h2>Gerade keine Baustelle</h2><p>Bei den Aufträgen wartet schon jemand.</p><button class="knopf blau">Aufträge ansehen</button></div>'; b.querySelector('.knopf').onclick = () => { seite = 'liste'; zeige(); }; return; }
    G().offen = j.nr;
    const sicht = [], rest = j.frist - G().tag;
    if (Firma.nass(j)) sicht.push('noch nass'); if (Object.keys(j.band).length) sicht.push('abgeklebt'); if (j.boden) sicht.push('Boden abgedeckt'); if (j.stuecke) sicht.push(`${j.stuecke.length} Bahnen zugeschnitten`);
    if (j.k[1] || j.k[2]) sicht.push(`Farbe: ${[1, 2].filter((i) => j.k[i]).map((i) => `${Hand.zahl(j.k[i].liter)} l`).join(' und ')}`);
    const gr = [['pruefen', 'Prüfen'], ['vorbereiten', 'Vorbereiten'], ['farbe', j.o.ziel[0].art === 'lack' ? 'Lack' : 'Farbe'], ['tapete', 'Tapete'], ['fertig', 'Abschluss']].filter(([i]) => (i === 'tapete' ? Firma.Z(j, 'tapete') : i === 'farbe' ? !Firma.Z(j, 'tapete') : true));
    if (!gr.some(([i]) => i === gruppe)) gruppe = 'pruefen';
    b.innerHTML = `${G().jobs.length > 1 ? `<div class="stellen">${G().jobs.map((q) => `<button data-j="${q.nr}" class="${q === j ? 'an' : ''}">${esc(q.o.titel)}</button>`).join('')}</div>` : ''}
      <div class="bild"><canvas></canvas><button class="lampe ${licht ? 'an' : ''}">Seitenlicht</button></div>
      <button class="wunsch"><span class="muster"><canvas width="48" height="48" style="width:48px;height:48px"></canvas></span><p><b>${esc(j.o.wer)}</b><br>${rest < 0 ? `${-rest} ${rest === -1 ? 'Tag' : 'Tage'} zu spät` : rest === 0 ? 'Heute fertig sein' : `Noch ${rest} ${rest === 1 ? 'Tag' : 'Tage'}`}${sicht.length ? ', ' + sicht.join(', ') : ''}</p></button>
      <div class="gruppen">${gr.map(([i, t]) => `<button data-g="${i}" class="${gruppe === i ? 'an' : ''}">${t}</button>`).join('')}</div><div class="arbeiten"></div>`;
    b.querySelectorAll('[data-j]').forEach((q) => { q.onclick = () => { G().offen = +q.dataset.j; zeige(); }; });
    b.querySelectorAll('[data-g]').forEach((q) => { q.onclick = () => { gruppe = q.dataset.g; stelle(); }; });
    const cv = b.querySelector('.bild canvas'); Bild.zimmer(cv, j, { licht }); Bild.muster(b.querySelector('.muster canvas'), j.o.ziel);
    b.querySelector('.lampe').onclick = () => { licht = licht ? 0 : 1; b.querySelector('.lampe').classList.toggle('an', !!licht); Bild.zimmer(cv, j, { licht }); };
    b.querySelector('.wunsch').onclick = () => fenster(`<h2>${esc(j.o.titel)}</h2><p>${esc(j.o.wer)}: „${esc(j.o.wunsch)}“</p><p>${ziele(j.o)}</p><p>Lohn ${euro(j.o.preis)}, fertig bis Tag ${j.frist}. Material bisher ${euro(j.kosten)}.</p>`, [['Zurück zur Arbeit', null, 'blau'], ['Auftrag abgeben, ohne Lohn', () => fenster('<h2>Wirklich aufgeben?</h2><p>Das Material zahlst du selbst, und der Ruf leidet.</p>', [['Aufgeben', () => { const g = G(); g.geld -= j.kosten; g.sterne.push(0.5); g.jobs = g.jobs.filter((q) => q !== j); g.offen = null; Firma.speichern(); zeige(); }, 'rot'], ['Weitermachen', null]])]]);
    const a = b.querySelector('.arbeiten'); let html = '';
    for (const id in Firma.ARBEIT) { const A = Firma.ARBEIT[id]; if (A.gruppe !== gruppe || (A.nur && !A.nur(j))) continue; const f = id === 'misch1' || id === 'streich1' || id === 'lack1' ? (j.k[1] ? j.k[1].rgb : null) : id === 'misch2' || id === 'streich2' || id === 'walze' ? (j.k[2] ? j.k[2].rgb : null) : Farbe.TON[A.ton] && Farbe.TON[A.ton].rgb; html += `<button class="karte arbeit" data-a="${id}"><span class="feld" style="--f:${f ? Farbe.css(f) : '#fff'}"></span><span class="schrift"><b>${A.name}</b><small>${A.h < 1 ? `${Math.round(A.h * 60)} Minuten` : `${Hand.zahl(A.h, A.h % 1 ? 1 : 0)} ${A.h === 1 ? 'Stunde' : 'Stunden'}`}${A.geld ? `, ${A.geld} €` : ''}</small></span></button>`; }
    if (gruppe === 'fertig') html += `<button class="knopf" data-p="2">2 Stunden warten</button><button class="knopf" data-p="abend">Feierabend</button><button class="knopf blau" style="grid-column:1/-1" id="ueber">Dem Kunden übergeben</button>`;
    const log = j.log.filter((l) => (Firma.ARBEIT[Object.keys(Firma.ARBEIT).find((i) => Firma.ARBEIT[i].name === l[3])] || {}).gruppe === gruppe || gruppe === 'fertig').slice(gruppe === 'fertig' ? -14 : -6).reverse();
    if (log.length) html += `<div class="zettel">${log.map((l) => `<b>${l[3]}, Tag ${l[0]}, ${l[1]}</b>${esc(l[2])}`).join('<br>')}</div>`;
    a.innerHTML = html;
    a.querySelectorAll('[data-a]').forEach((q) => { q.onclick = () => { const im = Firma.tu(j, q.dataset.a, { frage, handgriff: Hand.start }, (n) => { zeige(); if (n && A0(q.dataset.a).gruppe !== 'pruefen') meldung(n); }); if (im) { meldung(im); Hand.Ton.nein(); } }; });
    a.querySelectorAll('[data-p]').forEach((q) => { q.onclick = () => { if (q.dataset.p === 'abend') abend(); else if (Firma.pause(2)) { zeige(); meldung(`Jetzt ist es ${Firma.uhr(G().stunde)}.`); } else meldung('Danach wäre es zu spät. Mach Feierabend.'); }; });
    const u = $('#ueber'); if (u) u.onclick = () => fenster(`<h2>${esc(j.o.titel)} übergeben?</h2><p>Danach kannst du nichts mehr ausbessern.</p>`, [['Übergeben', () => uebergabe(j), 'blau'], ['Noch nicht', null]]);
  }
  const A0 = (id) => Firma.ARBEIT[id];
  function frage(titel, gruppen, cb) {
    const box = $('#spiel'), a = {};
    box.hidden = false;
    box.innerHTML = `<div class="spielkopf"><button class="zurueck" aria-label="Zurück">${Zeichen.zurueck}</button><h2>${titel}</h2></div><div class="vorwahl">${gruppen.map((g) => `<fieldset><legend>${g.name}</legend>${g.opt.map(([w, t, z]) => `<button class="wahl" data-g="${g.id}" data-w="${w}"><b>${t}</b>${z ? `<small>${z}</small>` : ''}</button>`).join('')}</fieldset>`).join('')}<button class="knopf blau ganz" disabled>Los</button></div>`;
    const zu = () => { box.hidden = true; box.innerHTML = ''; }, los = box.querySelector('.knopf');
    box.querySelector('.zurueck').onclick = zu;
    box.querySelectorAll('.wahl').forEach((b) => { b.onclick = () => { a[b.dataset.g] = b.dataset.w; box.querySelectorAll(`[data-g="${b.dataset.g}"]`).forEach((x) => x.classList.toggle('an', x === b)); los.disabled = gruppen.some((g) => !(g.id in a)); }; });
    los.onclick = () => { zu(); cb(a); };
  }
  function ziele(o) { return o.ziel.map((z) => (z.art === 'farbe' ? `Wand in ${Farbe.TON[z.ton].name}` : z.art === 'lack' ? `Lack in ${Farbe.TON[z.ton].name}` : z.art === 'streifen' ? `Streifen in ${Farbe.TON[z.ton].name}, ${z.cm.map(([a, b]) => `${a} bis ${b} cm`).join(' und ')}` : z.art === 'walze' ? `Muster „${Muster.WALZE[z.muster].name}“ in ${Farbe.TON[z.ton].name}` : `Tapete „${Muster.TAPETE[z.muster].name}“, ${z.sorte === 'vlies' ? 'Vlies' : 'Papier'}, ${Muster.TAPETE[z.muster].r ? `Rapport ${Muster.TAPETE[z.muster].r} cm, ` : ''}${Muster.TAPETE[z.muster].ansatz}`)).join('. ') + '.'; }
  function uebergabe(j) {
    const bild = document.createElement('canvas'), alt = $('.bild canvas'); bild.width = alt.width; bild.height = alt.height; j.fleckZu = false; /* was durchschlägt, ist jetzt wieder zu sehen */ Bild.zimmer(alt, j, { licht: 1 }); bild.getContext('2d').drawImage(alt, 0, 0);
    const wer = j.o.wer, e = Firma.uebergabe(j);
    const m = fenster(`<div class="sterne">${sterne(e.sterne)}</div><h2>${e.sterne === 5 ? 'Makellos' : e.sterne >= 4 ? 'Schöne Arbeit' : e.sterne >= 3 ? 'Geht in Ordnung' : e.sterne >= 2 ? 'Da war man enttäuscht' : 'Das war nichts'}</h2><p>${esc(wer)}, drei Wochen später im Seitenlicht:</p><div class="b"></div>
      ${e.l.length ? e.l.map((q) => `<div class="mangel"><b>${q.titel}</b>${q.text}</div>`).join('') : '<div class="mangel gut"><b>Kein einziger Fehler</b>Auch nicht mit der Taschenlampe.</div>'}
      <table><tr><td>Lohn</td><td>${euro(e.lohn)}</td></tr>${e.trink ? `<tr><td>Trinkgeld</td><td>${euro(e.trink)}</td></tr>` : ''}${e.abzug ? `<tr><td>${e.spaet} ${e.spaet === 1 ? 'Tag' : 'Tage'} zu spät</td><td>${euro(-e.abzug)}</td></tr>` : ''}<tr><td>Material</td><td>${euro(-e.kosten)}</td></tr><tr class="summe"><td>Bleibt</td><td>${euro(e.plus)}</td></tr></table>`, [['Weiter', () => { seite = G().jobs.length ? 'stelle' : 'liste'; zeige(); }, 'blau']]);
    bild.className = 'schluss'; bild.style.height = 'auto'; m.querySelector('.b').append(bild);
    (e.sterne >= 3 ? Hand.Ton.fertig : Hand.Ton.dumpf)();
  }

  // ---------- Listen ----------
  function liste() {
    const b = $('#buehne'), g = G();
    b.innerHTML = `<div class="seite"><h2>Anfragen</h2>${g.angebote.length ? g.angebote.map((o) => `<div class="karte auftrag"><span class="feld"><canvas></canvas></span><span class="schrift"><b>${esc(o.titel)}</b><small>${esc(o.wer)}</small><p>„${esc(o.wunsch)}“</p><span class="zahlen"><b>${euro(o.preis)}</b><span>${o.tage} Tage Zeit</span></span></span><button class="knopf blau" data-o="${o.id}">Annehmen</button></div>`).join('') : '<p>Heute ruft niemand mehr an. Mach zuerst fertig, was offen ist.</p>'}</div>`;
    b.querySelectorAll('.feld canvas').forEach((c, i) => Bild.vorschau(c, g.angebote[i]));
    b.querySelectorAll('[data-o]').forEach((q) => { q.onclick = () => { const f = Firma.annehmen(q.dataset.o); if (f) { meldung(f); return; } seite = 'stelle'; gruppe = 'pruefen'; licht = 0; zeige(); }; });
  }
  function laden() {
    const b = $('#buehne'), g = G();
    b.innerHTML = `<div class="seite"><h2>Farbenhandlung</h2>${Object.entries(GERAET).map(([i, q]) => `<div class="karte ware"><span class="feld" style="--f:${Farbe.css(Farbe.TON[q.ton].rgb)};min-height:26px"></span><span class="schrift"><b>${q.name}</b><b>${g.geraete[i] ? 'gekauft' : euro(q.preis)}</b><small>${q.text}</small></span>${g.geraete[i] ? '' : `<button class="knopf blau" data-k="${i}">Kaufen</button>`}</div>`).join('')}</div>`;
    b.querySelectorAll('[data-k]').forEach((q) => { q.onclick = () => { const f = Firma.kaufen(q.dataset.k); if (f) { meldung(f); return; } Hand.Ton.kasse(); const s = b.querySelector('.seite').scrollTop; zeige(); $('.seite').scrollTop = s; }; });
  }
  function buch() { $('#buehne').innerHTML = `<div class="seite"><h2>Handbuch</h2>${BUCH.map(([t, x]) => `<details><summary>${t}</summary><p>${x}</p></details>`).join('')}</div>`; }

  addEventListener('resize', () => { const c = $('.bild canvas'); if (c && Firma.G && job()) Bild.zimmer(c, job(), { licht }); });
  window.UI = { start, mehr, fenster, meldung, zeige, leer, esc };
})();
