/* Oberfläche: Startbild, Werkstatt mit Stationen, Aufträge, Geräte, Handbuch. */
(() => {
  const { MANGEL, PRUEFEN, STATION, GERAET, STUFEN, STUECK, BUCH } = Daten, { FALL } = Faelle, { Ton } = Hand, { ZEICHEN } = Bilder;
  const $ = (q) => document.querySelector(q), alle = (q, f) => document.querySelectorAll(q).forEach(f), G = () => Betrieb.G;
  const eur = (x) => `${x < 0 ? '−' : ''}${Math.abs(Math.round(x)).toLocaleString('de-DE')} €`, uhr = () => `${Math.floor(G().uhr)}:${String(Math.floor((G().uhr % 1) * 60 / 5) * 5).padStart(2, '0')}`;
  const std = (h) => (h < 1 ? `${Math.round(h * 60)} min` : `${Hand.zahl(h, h % 1 ? 1 : 0)} h`);
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  window.Zeichen = { zurueck: ic('<path d="M14.500 5L7.500 12l7 7"/>'), menue: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'), werk: ic('<path d="M2 8h7V6h12v5c-3 0-5 1-6 3v2h3v3H8v-3h3v-2c0-2-2-3-4-3s-4-1-5-3z"/>'), auftrag: ic('<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>'), geraet: ic('<path d="M4 4l5 5M3 8l5-5 4 4-5 5zM11 11l9 9"/>'), buch: ic('<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>') };
  let seite = 'werk', wer = 0;
  const J = () => G().jobs[wer] || null;

  let mt = 0;
  function sag(t, rot) { const m = $('#meldung'); m.innerHTML = t; m.className = rot ? 'an rot' : 'an'; clearTimeout(mt); mt = setTimeout(() => { m.className = ''; }, 3600); if (rot) Ton.nein(); }
  function fenster(html, knoepfe) {
    const m = $('#modal'); $('#meldung').className = ''; m.hidden = false; m.innerHTML = `<div class="fenster" role="dialog" aria-modal="true"><div class="inhalt">${html}</div><div class="reihe">${knoepfe.map(([t, , k]) => `<button class="knopf ${k || ''}">${t}</button>`).join('')}</div></div>`;
    m.querySelectorAll('.reihe > button').forEach((b, i) => { b.onclick = () => { m.hidden = true; m.innerHTML = ''; if (knoepfe[i][1]) knoepfe[i][1](); }; });
  }
  const zu = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; };
  const stern = (n) => `<span class="sterne" aria-label="${n} von 5 Sternen">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
  const mangelListe = (l, geld) => l.map((m) => `<div class="mangel"><b>${MANGEL[m.id].t}</b>${geld ? `<span>−${MANGEL[m.id].k} %</span>` : ''}${m.wert ? `<em>${m.wert}</em>` : ''}<p>${m.w || MANGEL[m.id].w}</p></div>`).join('');

  // ---------- Startbild ----------
  function start() {
    $('#kopf').hidden = $('#nav').hidden = true; zu();
    $('#buehne').innerHTML = `<div class="start"><div class="titel"><div class="glut"></div>${Bilder.wurm()}<h1>Glüh&shy;würmchen</h1></div><div class="wahlen"><button class="knopf haupt" id="solo">${G().akte.length || G().jobs.length ? 'Weiter in der Schmiede' : 'Eigene Schmiede'}<small>allein, mit Kunden und Ruf</small></button><button class="knopf" id="gegen">Klingenprobe<small>2 bis 6 Leute gegeneinander, reihum</small></button><button class="knopf" id="team">Ein Eisen für alle<small>2 bis 6 Leute zusammen, jeder hat einen anderen Hammer</small></button><button class="knopf leise" id="heim">Zur Spielauswahl</button></div></div>`;
    $('#solo').onclick = werkstatt; $('#gegen').onclick = () => Runde.start('gegen'); $('#team').onclick = () => Runde.start('team'); $('#heim').onclick = () => Bande.home();
  }
  function werkstatt() { seite = G().jobs.length ? 'werk' : 'auftrag'; mal(); if (!G().akte.length && !G().jobs.length) fenster(`<h2>Deine erste Schmiede</h2><p>Such dir einen Auftrag aus. An den Stationen arbeitest du mit der Hand: heiß machen, hämmern, biegen, lochen.</p><p>Niemand sagt dir, was als Nächstes kommt. Auf der Tafel steht mit Kreide, wie das Stück werden soll. Fehler merkst du beim Prüfen, oder der Kunde merkt sie.</p>`, [['Los', null, 'haupt']]); }

  // ---------- Rahmen ----------
  function kopf() {
    $('#kopf').hidden = $('#nav').hidden = false; $('#kopf').innerHTML = `<div><b>Tag ${G().tag}, ${uhr()}</b><small>${STUFEN[Betrieb.stufe()][1]}</small></div><div class="geld"><b class="${G().geld < 0 ? 'minus' : ''}">${eur(G().geld)}</b><small>Ruf ${G().ruf}</small></div><button class="menue" aria-label="Menü">${Zeichen.menue}</button>`; $('#kopf .menue').onclick = menue;
    $('#nav').innerHTML = [['werk', 'Werkstatt'], ['auftrag', 'Aufträge'], ['geraet', 'Geräte'], ['buch', 'Handbuch']].map(([i, n]) => `<button data-s="${i}" class="${seite === i ? 'an' : ''}">${Zeichen[i]}${n}</button>`).join(''); alle('#nav button', (b) => { b.onclick = () => { seite = b.dataset.s; Ton.raste(); mal(); }; });
  }
  function menue() {
    const j = J(); fenster('<h2>Glühwürmchen</h2>', [['Weiter', null, 'haupt'], [G().stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { G().stumm = !G().stumm; Betrieb.sichern(); }], ...(Bande.inApp ? [] : [[document.fullscreenElement ? 'Vollbild beenden' : 'Vollbild', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }]]), ...(j ? [['Auftrag zurückgeben', () => fenster(`<h2>Auftrag zurückgeben?</h2><p>${j.kunde} geht zu einem anderen Schmied. Du bekommst nichts, und dein Ruf sinkt um 4.</p>`, [['Zurückgeben', () => { Betrieb.abgeben(j); wer = 0; mal(); }, 'rot'], ['Behalten']])]] : []), ['Zum Startbild', start], ['Zur Spielauswahl', () => Bande.home()], ['Neu anfangen', () => fenster('<h2>Wirklich neu anfangen?</h2><p>Geld, Ruf, Geräte und Aufträge sind dann weg.</p>', [['Alles löschen', () => { Betrieb.neu(); wer = 0; seite = 'auftrag'; mal(); }, 'rot'], ['Lieber nicht']])]]);
  }
  function mal() { if (wer >= G().jobs.length) wer = 0; kopf(); ({ werk: malWerk, auftrag: malAuftrag, geraet: malGeraet, buch: malBuch })[seite](); }

  // ---------- Werkstatt ----------
  const jobname = (j) => (j.typ ? STUECK[j.typ].n : FALL[j.fall].n);
  function reiter() { return G().jobs.length > 1 ? `<div class="stellen">${G().jobs.map((j, i) => `<button data-w="${i}" class="${i === wer ? 'an' : ''}">${jobname(j)}</button>`).join('')}</div>` : ''; }
  const reiterAn = () => alle('[data-w]', (b) => { b.onclick = () => { wer = Number(b.dataset.w); Ton.raste(); mal(); }; });
  function malWerk() {
    const j = J();
    if (!j) { $('#buehne').innerHTML = `<div class="seite leer">${Bilder.wurm('klein')}<h2>Das Feuer ist an, die Werkbank ist leer.</h2><button class="knopf haupt" id="hol">Aufträge anschauen</button></div>`; $('#hol').onclick = () => { seite = 'auftrag'; mal(); }; return; }
    if (j.fall) return malFall(j);
    const T = STUECK[j.typ], rest = j.bis - G().tag;
    $('#buehne').innerHTML = `${reiter()}<div class="bild"><canvas></canvas><div class="schild"><b>${T.n}</b><small>${j.kunde}</small></div><div class="frist ${rest < 0 ? 'spaet' : ''}">${rest < 0 ? `${-rest} ${rest === -1 ? 'Tag' : 'Tage'} zu spät` : rest === 0 ? 'heute fällig' : `noch ${rest} ${rest === 1 ? 'Tag' : 'Tage'}`}</div></div><div class="wand">${Object.entries(STATION).map(([k, n]) => `<button class="stat" data-k="${k}">${ZEICHEN[k]}<span>${n}</span></button>`).join('')}</div><div class="fuss"><button class="knopf" id="zettel">Auftragszettel</button><button class="knopf haupt" id="gib">Übergeben</button></div>`;
    reiterAn(); const cv = $('.bild canvas'), zeichne = () => cv.isConnected && Bilder.auftrag(cv, j); zeichne(); document.fonts.ready.then(zeichne); requestAnimationFrame(zeichne);
    alle('[data-k]', (b) => { b.onclick = () => { Ton.raste(); station(j, b.dataset.k); }; }); $('#zettel').onclick = () => zettel(j); $('#gib').onclick = () => gib(j);
  }
  function werte(f) { return f.werte.map(([n, v]) => `${n}: ${v}`).join('<br>'); }
  function station(j, k) {
    if (k === 'pruef') return pruefen(j);
    const A = Object.entries(STUECK[j.typ].arb).filter(([, a]) => a.st === k);
    if (!A.length) return fenster(`<h2>${STATION[k]}</h2><p>Für dieses Stück gibt es hier nichts zu tun.</p>`, [['Zurück', null, 'haupt']]);
    fenster(`<h2>${STATION[k]}</h2>${A.map(([id, a]) => { const f = j.fertig[id], w = Betrieb.imWeg(j, id); return `<div class="arbeit ${f ? 'getan' : ''}"><b>${a.n}</b>${f ? `<small>${f.wahl ? a.wahl.opt.find((o) => o[0] === f.wahl)[1] : werte(f)}</small><button class="knopf" data-nochmal="${id}">Noch einmal machen</button>` : w ? `<small>${w}</small>` : `<small>etwa ${std(Betrieb.dauer(j, id))}</small><button class="knopf haupt" data-los="${id}">Anfangen</button>`}</div>`; }).join('')}`, [['Zurück']]);
    alle('[data-los]', (b) => { b.onclick = () => { zu(); los(j, b.dataset.los); }; });
    alle('[data-nochmal]', (b) => { b.onclick = () => { const id = b.dataset.nochmal, l = Betrieb.folgen(j, id), n = l.filter((x) => x !== id).map((x) => STUECK[j.typ].arb[x].n); const w = () => { Betrieb.nochmal(j, id); mal(); los(j, id); }; if (!n.length) { zu(); return w(); } fenster(`<h2>Noch einmal von hier?</h2><p>Das baut darauf auf und ist dann auch hinfällig: ${n.join(', ')}.</p>`, [['Neu machen', w, 'rot'], ['Lieber nicht']]); }; });
  }
  function los(j, id) {
    const a = STUECK[j.typ].arb[id];
    const fertig = (r) => { if (!r) { mal(); return; } const nacht = Betrieb.ergebnis(j, id, r); mal(); sag(`${a.n}: fertig.${nacht ? ' Feierabend, morgen geht es weiter.' : ''}`); };
    if (a.wahl) { fenster(`<h2>${a.n}</h2><p>${a.wahl.frage}</p>${a.wahl.opt.map((o) => `<button class="wahl" data-o="${o[0]}"><b>${o[1]}</b><small>${o[2]}</small></button>`).join('')}`, [['Zurück']]); alle('[data-o]', (b) => { b.onclick = () => { zu(); fertig({ wahl: b.dataset.o }); }; }); return; }
    Hand.start(a.spiel, Betrieb.param(j, id), fertig);
  }
  function zettel(j) {
    const T = STUECK[j.typ], X = T.arb[Object.keys(T.arb).find((k) => T.arb[k].form)], da = Object.entries(j.fertig).sort((a, b) => a[1].nr - b[1].nr);
    fenster(`<h2>${T.n} für ${j.kunde}</h2><p>„${T.text}“</p><table><tr><td>Lohn</td><td>${eur(j.preis)}</td></tr><tr><td>Fällig</td><td>Tag ${j.bis}</td></tr><tr><td>Stahl</td><td>${T.stahl.map((s) => Stahl.STAHL[s].n).join(' oder ')}</td></tr>${T.soll ? `<tr><td>Härte</td><td>${T.soll[0]} bis ${T.soll[1]} HRC</td></tr>` : ''}${X ? `<tr><td>Stange</td><td>${FORMEN[X.form].roh.map((q) => String(q).replace('.', ',')).join(' × ')} mm</td></tr>` : ''}</table>${da.length ? `<h3>Schon gemacht</h3>${da.map(([k, f]) => `<p class="getanzeile"><b>${T.arb[k].n}</b><small>${f.wahl ? T.arb[k].wahl.opt.find((o) => o[0] === f.wahl)[1] : werte(f)}</small></p>`).join('')}` : ''}`, [['Zurück', null, 'haupt']]);
  }
  function pruefen(j) {
    fenster(`<h2>Prüfen</h2>${Object.entries(PRUEFEN).map(([k, P]) => { const p = j.proben.find((q) => q.wie === k), fehlt = P.geraet && !Betrieb.hat(P.geraet); return `<button class="wahl" data-p="${k}" ${fehlt || p ? 'disabled' : ''}><b>${P.n}</b><small>${fehlt ? 'Dafür fehlt das Gerät.' : `${P.t}, ${std(P.h)}`}</small></button>${p ? `<div class="probe">${p.zusatz ? `<p>${p.zusatz}</p>` : ''}${p.l.length ? mangelListe(p.l) : '<p>Nichts Auffälliges.</p>'}</div>` : ''}`; }).join('')}`, [['Zurück', mal, 'haupt']]);
    alle('[data-p]', (b) => { b.onclick = () => { const r = Betrieb.pruefen(j, b.dataset.p); if (b.dataset.p === 'klang') Ton.schlag(r.l.length ? 900 : 60, 1.2); else Ton.klick(); pruefen(j); }; });
  }
  function gib(j) {
    const T = STUECK[j.typ], offen = Object.keys(T.arb).filter((k) => !j.fertig[k]).length;
    if (!j.fertig.stahl) return sag('Es gibt noch nichts zu übergeben.', 1);
    fenster(`<h2>${T.n} übergeben?</h2><p>${j.kunde} schaut sich das Stück genau an.${offen > 2 ? ' So roh, wie es ist, wird das nichts.' : ''}</p>`, [['Übergeben', () => {
      const r = Betrieb.uebergeben(j); wer = 0; if (r.sterne > 3) Ton.kasse(); else Ton.krach(); if (r.sterne === 5) Ton.fertig(); mal();
      fenster(`<canvas class="schluss"></canvas><h2>${j.kunde} ${['', 'lässt es liegen', 'ist verärgert', 'nimmt es', 'ist zufrieden', 'ist begeistert'][r.sterne]}</h2>${stern(r.sterne)}<table><tr><td>Lohn</td><td>${eur(r.lohn)} von ${eur(j.preis)}</td></tr>${r.trink ? `<tr><td>Trinkgeld</td><td>${eur(r.trink)}</td></tr>` : ''}${r.spaet ? `<tr><td>Zu spät</td><td>${r.spaet} ${r.spaet === 1 ? 'Tag' : 'Tage'}</td></tr>` : ''}<tr><td>Ruf</td><td>${r.ruf > 0 ? '+' : ''}${String(r.ruf).replace('-', '−')}</td></tr></table>${r.auf ? `<p class="auf"><b>Du bist jetzt ${STUFEN[Betrieb.stufe()][1]}.</b> Es kommen schwierigere Aufträge.</p>` : ''}${r.l.length ? mangelListe(r.l, 1) : '<p>Kein einziger Mangel.</p>'}`, [['Weiter', () => { seite = G().jobs.length ? 'werk' : 'auftrag'; mal(); }, 'haupt']]); Bilder.auftrag($('.schluss'), j, 'ist');
    }, 'haupt'], ['Noch nicht']]);
  }

  // ---------- Reklamationen ----------
  function malFall(j) {
    const F = FALL[j.fall];
    $('#buehne').innerHTML = `${reiter()}<div class="seite"><canvas class="schluss"></canvas><h2>${F.n}</h2><p class="klage">„${F.klage}“<small>${j.kunde}</small></p>${F.t.map((t, i) => (j.log.includes(i) ? `<div class="befund"><small>${t[0]}</small><b>${t[2]()}</b></div>` : `<button class="wahl" data-t="${i}"><b>${t[0]}</b><small>${std(t[1])}</small></button>`)).join('')}<button class="knopf haupt" id="urteil">Ursache nennen</button></div>`;
    reiterAn(); Bilder.auftrag($('.schluss'), { was: F.was }, 'fertig'); alle('[data-t]', (b) => { b.onclick = () => { const y = $('.seite').scrollTop; Betrieb.probe(j, Number(b.dataset.t)); Ton.klick(); mal(); $('.seite').scrollTop = y; }; });
    $('#urteil').onclick = () => { fenster(`<h2>Woran ist es gelegen?</h2><p>Du hast nur einen Versuch.</p>${Betrieb.mischung(j).map((u, i) => `<button class="wahl" data-u="${i}"><b>${u}</b></button>`).join('')}`, [['Noch weiter untersuchen']]); alle('[data-u]', (b) => { b.onclick = () => { const ok = j.ur[b.dataset.u] === F.ur[0], r = Betrieb.urteil(j, ok); wer = 0; if (ok) { Ton.kasse(); Ton.fertig(); } else Ton.krach(); mal(); fenster(`<h2>${ok ? 'Genau das war es' : 'Das war es nicht'}</h2>${ok ? '' : `<p>Richtig: <b>${F.ur[0]}</b></p>`}<p>${F.warum}</p><table><tr><td>Lohn</td><td>${eur(r.lohn)}</td></tr><tr><td>Ruf</td><td>${r.ruf > 0 ? '+' : '−'}${Math.abs(r.ruf)}</td></tr></table>${r.auf ? `<p class="auf"><b>Du bist jetzt ${STUFEN[Betrieb.stufe()][1]}.</b></p>` : ''}`, [['Weiter', () => { seite = G().jobs.length ? 'werk' : 'auftrag'; mal(); }, 'haupt']]); }; }); };
  }

  // ---------- Listen ----------
  function malAuftrag() {
    const s = Betrieb.stufe(), n = STUFEN[s + 1];
    $('#buehne').innerHTML = `<div class="seite"><h2>Wer steht vor der Tür?</h2>${G().angebote.map((a) => { const T = a.typ && STUECK[a.typ], F = a.fall && FALL[a.fall]; return `<div class="auftrag"><canvas data-c="${a.id}"></canvas><div>${F ? '<i class="fall">Reklamation</i>' : ''}<b>${T ? T.n : F.n}</b><small>${a.kunde}</small><p>${T ? T.text : F.klage}</p><p class="preis"><b>${eur(a.preis)}</b>${T ? `, ${a.tage} Tage Zeit` : ', wenn du die Ursache findest'}</p></div><button class="knopf haupt" data-a="${a.id}">Annehmen</button></div>`; }).join('')}<button class="knopf" id="tag">Feierabend machen</button><p class="leise">${n ? `Ab Ruf ${n[0]} bist du ${n[1]}. ` : ''}Miete und Kohle kosten ${eur(40)} am Tag. Auf der Werkbank ist Platz für drei Aufträge.</p></div>`;
    G().angebote.forEach((a) => { const cv = $(`[data-c="${a.id}"]`); Bilder.auftrag(cv, a.typ ? a : { was: FALL[a.fall].was }, 'fertig'); });
    alle('[data-a]', (b) => { b.onclick = () => { const f = Betrieb.annehmen(Number(b.dataset.a)); if (f) return sag(f, 1); Ton.klick(); wer = G().jobs.length - 1; seite = 'werk'; mal(); }; });
    $('#tag').onclick = () => { Betrieb.zeit(18.01 - G().uhr); mal(); sag('Guten Morgen. Das Feuer brennt schon.'); };
  }
  function malGeraet() {
    $('#buehne').innerHTML = `<div class="seite"><h2>Geräte</h2>${Object.entries(GERAET).map(([k, g]) => `<div class="geraet"><b>${g.n}</b><span>${Betrieb.hat(k) ? 'gehört dir' : eur(g.p)}</span><p>${g.t}</p>${Betrieb.hat(k) ? '' : `<button class="knopf" data-g="${k}">Kaufen</button>`}</div>`).join('')}${G().akte.length ? `<h3>Zuletzt übergeben</h3><table>${G().akte.slice(-12).reverse().map((a) => `<tr><td>${a.typ ? STUECK[a.typ].n : FALL[a.fall].n}<small>${a.kunde}, Tag ${a.tag}</small></td><td>${stern(a.sterne)}<br>${eur(a.lohn)}</td></tr>`).join('')}</table>` : ''}</div>`;
    alle('[data-g]', (b) => { b.onclick = () => { const f = Betrieb.kaufen(b.dataset.g); if (f) return sag(f, 1); Ton.kasse(); mal(); }; });
  }
  function malBuch() { $('#buehne').innerHTML = `<div class="seite"><h2>Handbuch</h2>${BUCH.map(([n, t]) => `<details><summary>${n}</summary>${t()}</details>`).join('')}<h3>Üben</h3><p class="leise">Ohne Kunden, ohne Zeit, ohne Folgen.</p><div class="ueben">${Object.entries(UEBEN).map(([k, u]) => `<button class="knopf" data-ue="${k}">${u[0]}</button>`).join('')}</div></div>`; alle('[data-ue]', (b) => { b.onclick = () => { const u = UEBEN[b.dataset.ue]; Hand.start(u[1], { titel: u[0], ...u[2] }, (r) => { if (r) fenster(`<h2>${r.g > 0.92 ? 'Meisterlich' : r.g > 0.75 ? 'Sauber' : r.g > 0.5 ? 'Geht durch' : 'Das wird noch'}</h2><p>${r.werte.map(([n, v]) => `${n}: ${v}`).join('<br>')}</p>${mangelListe(r.m)}`, [['Noch einmal', () => b.onclick(), 'haupt'], ['Zurück']]); }); }; }); }
  const UEBEN = { schmieden: ['Schmieden', 'schmieden', { form: 'meissel' }], biegen: ['Biegen', 'biegen', { st: 's235', L: 240, dick: 12, boegen: [[8, 88, -195], [140, 92, 200]] }], drehen: ['Drehen', 'drehen', { st: 's235', umdr: 2, dick: 12 }], lochen: ['Lochen', 'lochen', { st: 's235', n: 2, breit: 24, dick: 8 }], schweissen: ['Feuerschweißen', 'schweissen', { st: 's235' }], haerten: ['Härten', 'haerten', { st: 'c75', form: 'messer', art: 'klinge' }], anlassen: ['Anlassen', 'anlassen', { st: 'c75', art: 'klinge', soll: [57, 60] }], schleifen: ['Schleifen', 'schleifen', { winkel: [25, 35], Tan: 230 }] };

  addEventListener('resize', () => { const cv = $('.bild canvas'); if (cv && J()) Bilder.auftrag(cv, J()); });
  window.UI = { start, werkstatt, fenster, zu, sag, mal, mangelListe };
})();
