/* Oberfläche: Baustellen, Aufträge, Werkzeug, Handbuch. */
(() => {
  const { MANGEL, WERKZEUG, ARBEIT, GRUPPE, TYP, STUFEN, BUCH, LEUTE, AUSBAU } = Daten;
  const { PRUEFUNG, MASSNAHME, FALL } = Faelle;
  const { Ton, zahl, misch } = Hand;
  const $ = (q) => document.querySelector(q);
  const alle = (q, f) => document.querySelectorAll(q).forEach(f);
  const eur = (x) => `${x < 0 ? '−' : ''}${Math.abs(Math.round(x)).toLocaleString('de-DE')} €`;
  const uhr = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  const std = (h) => (h ? `${zahl(h, h % 1 ? 1 : 0)} h` : '');
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  window.Zeichen = {
    zurueck: ic('<path d="M14.500 5L7.500 12l7 7"/>'),
    bau: ic('<path d="M3 11l9-7 9 7M6 9.500V20h12V9.500M10 20v-6h4v6"/>'),
    auftrag: ic('<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>'),
    werk: ic('<path d="M4 4h11v5H4zM15 6.500h4v5h-8v3M9.500 14.500h3V21h-3z"/>'),
    buch: ic('<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>'),
    menue: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  };
  const G = () => Bau.G;
  let seite = 'bau', gruppe = null, gemalt = null;

  // ---------- Meldungen und Fenster ----------
  let mt = 0;
  function sag(t, rot) {
    const e = $('#meldung');
    e.textContent = t;
    e.className = rot ? 'an rot' : 'an';
    clearTimeout(mt);
    mt = setTimeout(() => { e.className = ''; }, 3800);
    if (rot) Ton.nein();
  }
  function fenster(html, knoepfe) {
    const m = $('#modal');
    $('#meldung').className = '';
    m.hidden = false;
    m.innerHTML = `<div class="fenster"><div class="inhalt">${html}</div><div class="reihe">${knoepfe.map(([t, , k]) => `<button class="knopf ${k || 'hell'}">${t}</button>`).join('')}</div></div>`;
    m.querySelectorAll('.reihe > button').forEach((b, i) => { b.onclick = () => { m.hidden = true; m.innerHTML = ''; if (knoepfe[i][1]) knoepfe[i][1](); }; });
  }

  // ---------- Kopf und Menü ----------
  function kopf() {
    $('#kopf').innerHTML = `<div><b>Tag ${G().tag}, ${uhr(G().uhr)}</b><small>${STUFEN[Bau.stufe()][1]}</small></div><div class="geld"><b class="${G().geld < 0 ? 'minus' : ''}">${eur(G().geld)}</b><small>Ruf ${G().ruf}</small></div><button class="menue" aria-label="Menü">${Zeichen.menue}</button>`;
    $('#kopf .menue').onclick = menue;
    $('#nav').innerHTML = [['bau', 'Baustellen'], ['auftrag', 'Aufträge'], ['werk', 'Betrieb'], ['buch', 'Handbuch']].map(([i, n]) => `<button data-s="${i}" class="${seite === i ? 'an' : ''}">${Zeichen[i]}${n}</button>`).join('');
    alle('#nav button', (b) => { b.onclick = () => { seite = b.dataset.s; mal(); }; });
  }
  function menue() {
    const voll = !!document.fullscreenElement, S = Bau.S;
    fenster(`<h2>Bruchbude</h2><p>${G().akte.length} Aufträge erledigt.</p>`, [
      ['Weiter', null, 'blau'],
      [G().stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { G().stumm = !G().stumm; Bau.sichern(); }],
      ...(Bande.inApp ? [] : [[voll ? 'Vollbild beenden' : 'Vollbild', () => { const r = document.documentElement; if (voll) document.exitFullscreen(); else if (r.requestFullscreen) r.requestFullscreen().catch(() => {}); }]]),
      ...(S ? [[`„${S.n}“ abgeben`, () => fenster(`<h2>Auftrag abgeben?</h2><p>${S.kunde} muss jemand anderen suchen. ${S.anzahlung ? `Die Anzahlung von ${eur(S.anzahlung)} geht zurück, dein` : 'Dein'} Ruf sinkt um 8.</p>`, [['Abgeben', () => { Bau.aufgeben(S); gruppe = null; mal(); }, 'rot'], ['Weitermachen']])]] : []),
      ['Zur Spielauswahl', () => Bande.home()],
      ['Neu anfangen', () => fenster('<h2>Wirklich neu anfangen?</h2><p>Geld, Ruf, Werkzeug und alle Baustellen sind dann weg.</p>', [['Alles löschen', () => { Bau.neu(); gruppe = null; seite = 'auftrag'; mal(); }, 'rot'], ['Lieber nicht']])],
    ]);
  }

  // ---------- Baustelle ----------
  const FALLGRUPPEN = ['luft', 'wasser', 'netz', 'heizung', 'bau'];
  function baustelle() {
    const S = Bau.S, b = $('#buehne');
    if (!S) {
      b.innerHTML = '<div class="seite leer"><h2>Gerade keine Baustelle</h2><p>Such dir einen Auftrag aus.</p><button class="knopf blau" id="hin">Aufträge ansehen</button></div>';
      $('#hin').onclick = () => { seite = 'auftrag'; mal(); };
      return;
    }
    const fall = S.art === 'fall', gr = fall ? FALLGRUPPEN : Object.keys(TYP[S.typ].g);
    if (!gr.includes(gruppe)) gruppe = gr[0];
    const alt = gemalt === S && $('.arbeiten') ? $('.arbeiten').scrollTop : 0, quer = $('.gruppen') ? $('.gruppen').scrollLeft : 0, tag = Bau.bautag(S);
    b.innerHTML = `${G().baustellen.length > 1 ? `<div class="stellen">${G().baustellen.map((x, i) => `<button data-b="${i}" class="${x === S ? 'an' : ''}">${x.n}</button>`).join('')}</div>` : ''}<div class="bild">${Welt.bild(S, gruppe)}<div class="schild"><b>${S.n}</b><small>${S.kunde}, ${S.ort}${S.jahr ? `, Baujahr ${S.jahr}` : ''}</small></div><div class="frist${tag > S.frist ? ' spaet' : ''}">Tag ${tag} von ${S.frist}</div></div><div class="gruppen">${gr.map((g) => `<button data-g="${g}" class="${g === gruppe ? 'an' : ''}">${GRUPPE[g]}${!fall && Bau.gruppeFertig(S, g) ? '<i class="ok" aria-label="erledigt"></i>' : ''}</button>`).join('')}</div><div class="arbeiten">${fall ? fallListe(S) : bauListe(S)}</div><div class="fuss"><button class="knopf hell" id="abend">Feierabend</button><button class="knopf hell" id="woche">Woche warten</button><button class="knopf blau" id="abnahme">${fall ? 'Fall abschließen' : 'Abnahme'}</button></div>`;
    gemalt = S;
    $('.arbeiten').scrollTop = alt;
    $('.gruppen').scrollLeft = quer;
    const wahl = (g) => {
      if (!gr.includes(g) || g === gruppe) return;
      gruppe = g;
      gemalt = null;
      Ton.raste();
      baustelle();
      $(`.gruppen [data-g="${g}"]`).scrollIntoView({ block: 'nearest', inline: 'center' });
    };
    alle('#buehne [data-g]', (e) => { e.onclick = () => wahl(e.dataset.g); });
    alle('#buehne [data-b]', (e) => { e.onclick = () => { G().offen = Number(e.dataset.b); gruppe = null; Bau.sichern(); mal(); }; });
    alle('#buehne [data-a]', (e) => { e.onclick = () => (fall ? reparieren(S, e.dataset.a) : arbeite(S, e.dataset.a)); });
    alle('#buehne [data-r]', (e) => { e.onclick = () => nochmal(S, e.dataset.r); });
    alle('#buehne [data-p]', (e) => { e.onclick = () => messen(S, e.dataset.p); });
    $('#abend').onclick = () => { Bau.warten(1); if (!mal()) sag(`Guten Morgen, Tag ${G().tag}.`); };
    $('#woche').onclick = () => { const n = Bau.warten(7, true); if (!mal()) sag(n < 7 ? `Tag ${G().tag}.` : `Eine Woche später, Tag ${G().tag}.`); };
    $('#abnahme').onclick = () => abnahme(S);
  }
  const wzText = (A) => { const f = Bau.fehltWz(A); return f.length ? `<span class="fehlt">braucht ${f.map((x) => WERKZEUG[x].n).join(', ')}</span>` : ''; };
  const komma = (l) => l.filter(Boolean).join(', ');

  const fertigUm = (t) => `fertig am Tag ${Math.floor(t / 10 + 0.001)} um ${uhr(7 + (t % 10))}`;
  function bauListe(S) {
    return TYP[S.typ].g[gruppe].map((id) => {
      const A = ARBEIT[id], e = S.a[id], pflicht = TYP[S.typ].plan.includes(id);
      const lf = (S.lauf || {})[id];
      if (lf) return `<div class="arbeit getan"><b>${A.n}</b><span class="haken">${LEUTE[lf.wer].n} ist dran</span><div class="werte">${fertigUm(lf.ende)}</div></div>`;
      if (!e) return `<button class="arbeit${pflicht ? '' : ' frei'}" data-a="${id}"><b>${A.n}</b><small>${komma([std(Bau.h(id)), A.eur ? eur(Bau.mat(id)) : '', pflicht ? '' : 'steht nicht im Vertrag', wzText(A)])}</small></button>`;
      const gef = e.m.filter((m) => m.gef), werte = id === 'probe' ? [['Labor', A.mess(S)]] : e.werte, seit = G().tag - e.tag;
      const stand = A.art ? (e.bef ? (e.bef === 1 ? 'ein Befund' : `${e.bef} Befunde`) : 'ohne Befund') : A.liefer && !Bau.da(S, id) ? `kommt am Tag ${e.tag + A.liefer}` : seit ? `vor ${seit === 1 ? 'einem Tag' : `${seit} Tagen`}` : 'heute';
      const knopf = A.einmal || (A.mess && !A.oft) ? '' : A.art || A.oft ? `<button class="klein" data-a="${id}">Noch einmal prüfen</button>` : `<button class="klein" data-r="${id}">Noch einmal machen</button>`;
      return `<div class="arbeit getan"><b>${A.n}</b><span class="haken">${stand}</span>${werte.length ? `<div class="werte">${werte.map(([n, v]) => `${n}: <b>${v}</b>`).join('<br>')}</div>` : ''}${gef.map((m) => `<p class="befund"><b>${MANGEL[m.id].t}</b> ${m.wert || ''}</p>`).join('')}${knopf}</div>`;
    }).join('');
  }
  function werkzeugFehlt(id, dann) {
    const W = WERKZEUG[id];
    Ton.nein();
    fenster(`<h2>${W.n} fehlt</h2><p>${W.z}</p><p>Du hast ${eur(G().geld)}.</p>`, [
      [`Für diese Baustelle leihen, ${eur(Bau.leihpreis(id))}`, () => { Bau.leihen(id); mal(); dann(); }, 'blau'],
      [`Kaufen, ${eur(W.p)}`, () => { const f = Bau.kaufen(id); if (f) return sag(f, 1); Ton.kasse(); mal(); dann(); }],
      ['Abbrechen'],
    ]);
  }
  function arbeite(S, id) {
    const A = ARBEIT[id], weg = Bau.imWeg(S, id);
    if (weg) return sag(weg, 1);
    const f = Bau.fehltWz(A);
    if (f.length) return werkzeugFehlt(f[0], () => arbeite(S, id));
    const fertig = (erg) => {
      if (!erg) return mal();
      const tag = G().tag, bef = Bau.erledigt(S, id, erg);
      mal();
      if (bef) return fenster(`<h2>${A.n}</h2>${bef.length ? bef.map((m) => `<p class="befund"><b>${MANGEL[m.id].t}</b> ${m.wert || ''}<br><small>bei: ${ARBEIT[m.von].n}</small></p>`).join('') : '<p>Kein Befund.</p>'}`, [['Gut', null, 'blau']]);
      if (erg.meldung) return sag(erg.meldung, 1);
      if (G().tag > tag) sag(`Inzwischen ist Tag ${G().tag}.`);
    };
    if (A.asbest && Bau.asbestBekannt(S)) return fenster('<h2>Der Belag enthält Asbest</h2><p>Eine Fachfirma kommt mit Schleuse und Unterdruck. Das dauert zwei Tage. Die Kosten übernimmt der Kunde als Nachtrag.</p>', [
      ['Fachfirma holen', () => fertig({ werte: [['Ausgebaut', 'von der Fachfirma']], m: [], fachfirma: true, std: 16, extra: -Bau.mat(id) }), 'blau'],
      ['Selbst herausreißen', () => Hand.start(A.spiel, { titel: A.n, ...A.p(S) }, fertig)],
      ['Abbrechen'],
    ]);
    if (A.wahl) {
      const l0 = typeof A.wahl === 'function' ? A.wahl(S) : A.wahl, l = /^\d/.test(l0[0][1]) ? l0 : misch(l0);
      return fenster(`<h2>${A.n}</h2>${A.kopf ? `<p>${A.kopf(S)}</p>` : ''}`, [...l.map(([o, t, z, h, e]) => [`${t}<small>${z}</small>`, () => fertig({ werte: [['Gewählt', t]], m: A.urteil(o), std: h, opt: o, extra: e || 0 })]), ['Abbrechen']]);
    }
    if (!A.spiel) return fertig({ werte: [], m: [] });
    const selbst = () => Hand.start(A.spiel, { titel: A.n, ...A.p(S) }, fertig), wer = Bau.kannWer(id);
    if (!wer.length) return selbst();
    fenster(`<h2>${A.n}</h2><p>Wer macht das?</p>`, [['Ich selbst', selbst, 'blau'], ...wer.map((w) => [`${LEUTE[w].n}<small>${LEUTE[w].b}, ${std(Bau.dauer(w, id))}</small>`, () => { Bau.schicken(S, id, w); Ton.klong(); mal(); }]), ['Abbrechen']]);
  }
  function nochmal(S, id) {
    const l = Bau.haengtDran(S, id), p = Bau.rueckbauPreis(l), fest = Bau.fest(l), rest = l.slice(1);
    const st = Bau.stoert(S, l);
    if (st) return sag(st, 1);
    if (fest) return sag(`Das geht nicht mehr: ${ARBEIT[fest].n} ist schon passiert.`, 1);
    fenster(`<h2>${ARBEIT[id].n}</h2><p>${rest.length ? `Dafür muss auch wieder weg: ${rest.map((i) => ARBEIT[i].n).join(', ')}.` : 'Das Alte kommt weg, dann fängst du neu an.'}</p><p>${std(p.h)}, ${eur(p.eur)}</p>`, [['Zurückbauen', () => { Bau.rueckbau(S, id); mal(); }, 'rot'], ['So lassen']]);
  }

  // ---------- Störung ----------
  function fallListe(S) {
    const pr = Object.entries(PRUEFUNG).filter(([, x]) => x.g === gruppe), ma = Object.entries(MASSNAHME).filter(([, x]) => x.g === gruppe);
    return `<div class="zettel">„${FALL[S.fall].klage}“</div><h3>Prüfen</h3>${pr.map(([id, x]) => (S.b[id] !== undefined ? `<div class="arbeit getan"><b>${x.n}</b><div class="werte"><b>${S.b[id]}</b></div></div>` : `<button class="arbeit frei" data-p="${id}"><b>${x.n}</b><small>${komma([x.tage ? `${x.tage} Tage` : std(x.h), wzText(x)])}</small></button>`)).join('')}<h3>Beheben</h3>${ma.map(([id, x]) => (S.taten.includes(id) ? `<div class="arbeit getan"><b>${x.n}</b><span class="haken">erledigt</span></div>` : `<button class="arbeit" data-a="${id}"><b>${x.n}</b><small>${komma([std(x.h), eur(x.eur), wzText(x)])}</small></button>`)).join('')}`;
  }
  function messen(S, id) {
    const f = Bau.fehltWz(PRUEFUNG[id]);
    if (f.length) return werkzeugFehlt(f[0], () => messen(S, id));
    Bau.messen(S, id);
    Ton.klick();
    mal();
  }
  function reparieren(S, id) {
    const M = MASSNAHME[id], f = Bau.fehltWz(M);
    if (f.length) return werkzeugFehlt(f[0], () => reparieren(S, id));
    const fertig = (erg) => { if (!erg) return mal(); if (M.mangel) erg.m.push({ id: M.mangel, wert: M.n }); Bau.getan(S, id, erg); mal(); sag('Erledigt.'); };
    fenster(`<h2>${M.n}</h2><p>${std(M.h)}, ${eur(M.eur)}</p>`, [['Machen', () => (M.spiel ? Hand.start(M.spiel, { titel: M.n, ...M.p }, fertig) : fertig({ m: [] })), 'blau'], ['Abbrechen']]);
  }

  // ---------- Abnahme ----------
  const mangelListe = (l) => l.map((m) => `<div class="mangel"><b>${MANGEL[m.id].t}</b><span>${eur(-MANGEL[m.id].k)}</span>${m.wert ? `<em>${m.wert}</em>` : ''}<p>${MANGEL[m.id].w}</p></div>`).join('');
  function abnahme(S) {
    if (S.art === 'fall') {
      if (!S.taten.length) return sag('Bisher ist nichts behoben.', 1);
      return fenster('<h2>Fall abschließen?</h2><p>Ob es das war, zeigt sich in den nächsten Wochen.</p>', [['Abschließen', () => ende(S), 'blau'], ['Noch nicht']]);
    }
    const lf = Object.entries(S.lauf || {})[0];
    if (lf) return sag(`${LEUTE[lf[1].wer].n} arbeitet hier noch: ${ARBEIT[lf[0]].n}.`, 1);
    const o = Bau.offen(S);
    if (o.length) return fenster(`<h2>Noch nicht fertig</h2><p>Im Vertrag stehen außerdem:</p><ul>${o.map((i) => `<li>${ARBEIT[i].n}</li>`).sort().join('')}</ul>`, [['Zurück', null, 'blau']]);
    const u = Bau.urteil(S);
    if (!u.m.length || S.zurueck) return ende(S);
    fenster(`<h2>Die Gutachterin findet ${u.m.length === 1 ? 'einen Mangel' : `${u.m.length} Mängel`}</h2>${mangelListe(u.m)}`, [[`Mit ${eur(u.abzug)} Abzug übergeben`, () => ende(S), 'blau'], ['Selbst nachbessern', () => { Bau.nachbessern(S); mal(); }]]);
  }
  function ende(S) {
    const fall = S.art === 'fall', u = Bau.uebergeben(S);
    const z = [[fall && !u.geloest ? 'Auftrag, nicht bezahlt' : 'Auftrag', u.lohn], ...(u.bonus ? [['Ohne Mängel, Bonus', u.bonus]] : []), ...(u.abzug ? [['Nachbesserung', -u.abzug]] : []), ...(u.spaet ? [[`${u.verzug} Tage Verzug`, -u.spaet]] : []), ['Material und Leihgeräte', -S.kosten], ...(u.abgabe ? [['Steuern und Versicherung', -u.abgabe]] : [])];
    const gut = fall ? u.geloest : !u.m.length;
    if (gut || (!fall && u.summe > 0)) Ton.fertig(); else Ton.nein();
    gruppe = null;
    seite = G().baustellen.length ? 'bau' : 'auftrag';
    mal();
    const titel = fall ? (u.geloest ? 'Problem gelöst' : u.teil ? 'Nach ein paar Wochen ist es wieder da' : 'Daran hat es nicht gelegen') : u.m.length ? 'Übergeben, mit Mängeln' : 'Alles sauber gebaut';
    fenster(`${fall ? '' : `<div class="schluss">${Welt.bild(S, null)}</div>`}<h2>${titel}</h2>${fall ? `<p>${FALL[S.fall].warum}</p>${u.unnoetig.length ? `<p class="leise">Nicht nötig gewesen: ${u.unnoetig.map((t) => MASSNAHME[t].n).join(', ')}.</p>` : ''}` : ''}${mangelListe(u.m)}<table>${z.map(([n, v]) => `<tr><td>${n}</td><td>${eur(v)}</td></tr>`).join('')}<tr class="summe"><td>${u.summe - S.kosten >= 0 ? 'Gewinn' : 'Verlust'}</td><td>${eur(u.summe - S.kosten - u.abgabe)}</td></tr></table><p>Ruf ${u.ruf >= 0 ? '+' : '−'}${Math.abs(u.ruf)}${u.auf ? `. Du bist jetzt ${STUFEN[Bau.stufe()][1]}.` : ''}</p>`, [['Weiter', null, 'blau']]);
  }

  // ---------- Aufträge, Werkzeug, Handbuch ----------
  function auftraege() {
    const voll = Bau.voll(), n = STUFEN[Bau.stufe() + 1];
    const fertigbild = (S) => Welt.bild(S.art === 'fall' ? S : TYP[S.typ].art === 'Neubau' ? { ...S, a: Object.fromEntries(TYP[S.typ].plan.map((x) => [x, { m: [], werte: [] }])) } : S, null);
    $('#buehne').innerHTML = `<div class="seite"><h2>Aufträge</h2><p class="leise">${G().baustellen.length} von ${Bau.plaetze()} Baustellen laufen.${voll ? ' Erst muss eine fertig werden.' : ' Während eine trocknet, kannst du auf der anderen weitermachen.'}</p>${G().angebote.map((a, i) => { const f = a.art === 'fall'; return `<div class="auftrag"><div class="mini">${fertigbild(a)}</div><div><i>${f ? 'Störung' : TYP[a.typ].art}</i><b>${a.n}</b><small>${a.kunde}, ${a.ort}${a.jahr ? `, Baujahr ${a.jahr}` : ''}</small><p>${f ? `„${FALL[a.fall].klage}“` : TYP[a.typ].z}</p><small>${eur(a.preis)}, ${a.frist} Tage</small></div><button class="knopf blau" data-i="${i}" ${voll ? 'disabled' : ''}>Annehmen</button></div>`; }).join('')}<button class="knopf hell" id="morgen">Morgen neue Angebote ansehen</button>${n ? `<p class="leise">Ab Ruf ${n[0]} heißt du ${n[1]}. Dann kommen größere Aufträge.</p>` : ''}${G().akte.length ? `<h3>Erledigt</h3><table>${G().akte.slice(-8).reverse().map((a) => `<tr><td>${a.n}, ${a.kunde}${a.auf ? ' (abgegeben)' : ''}</td><td>${eur(a.gewinn)}</td></tr>`).join('')}</table>` : ''}</div>`;
    alle('#buehne [data-i]', (b) => { b.onclick = () => { Bau.annehmen(Number(b.dataset.i)); Ton.klong(); gruppe = null; seite = 'bau'; mal(); const S = Bau.S; if (S.anzahlung) sag(`${eur(S.anzahlung)} Anzahlung sind da.`); }; });
    $('#morgen').onclick = () => { Bau.warten(1); Bau.angebote(); Bau.sichern(); mal(); };
  }
  function werkzeug() {
    const da = Object.keys(G().leute), frei = Bau.maxLeute() - da.length;
    const person = ([w, L]) => { const e = Bau.einsatz(w), ist = !!G().leute[w]; return `<div class="geraet"><div><b>${L.n}, ${L.b}</b><small>${L.z}</small><small>${eur(L.lohn)} am Tag${ist ? `, ${G().leute[w].n} ${G().leute[w].n === 1 ? 'Arbeit' : 'Arbeiten'} erledigt` : ''}</small>${e ? `<small><b>${ARBEIT[e.id].n}</b>, ${e.S.n}, ${fertigUm(e.ende)}</small>` : ''}</div>${ist ? `<button class="knopf hell" data-weg="${w}">Entlassen</button>` : `<button class="knopf ${frei > 0 ? 'blau' : 'hell'}" data-ein="${w}">Einstellen</button>`}</div>`; };
    const leute = `<h2>Leute</h2><p class="leise">${da.length} von ${Bau.maxLeute()} Stellen besetzt. Sie arbeiten weiter, während du woanders bist. Der Lohn läuft jeden Tag, und Fehler machen sie auch.</p>${Object.entries(LEUTE).map(person).join('')}`;
    const ausbau = `<h2>Ausbau</h2><p class="leise">Einmal bezahlen, gilt für immer.</p>${Object.entries(AUSBAU).map(([id, w]) => `<div class="geraet"><div><b>${w.n}</b><small>${w.z}</small></div>${G().ausbau[id] ? '<span class="haken">vorhanden</span>' : `<button class="knopf ${G().geld >= w.p ? 'blau' : 'hell'}" data-ab="${id}">${eur(w.p)}</button>`}</div>`).join('')}`;
    $('#buehne').innerHTML = `<div class="seite">${leute}${ausbau}<h2>Werkzeug</h2><p class="leise">Kelle, Hammer, Säge, Rolle, Wasserwaage und Messgerät hast du. Den Rest kannst du auf der Baustelle auch leihen.</p>${Object.entries(WERKZEUG).map(([id, w]) => `<div class="geraet"><div><b>${w.n}</b><small>${w.z}</small></div>${G().wz[id] ? '<span class="haken">vorhanden</span>' : `<button class="knopf ${G().geld >= w.p ? 'blau' : 'hell'}" data-k="${id}">${eur(w.p)}</button>`}</div>`).join('')}</div>`;
    alle('#buehne [data-ab]', (b) => { b.onclick = () => { const f = Bau.ausbauen(b.dataset.ab); if (f) return sag(f, 1); Ton.kasse(); mal(); }; });
    alle('#buehne [data-k]', (b) => { b.onclick = () => { const f = Bau.kaufen(b.dataset.k); if (f) return sag(f, 1); Ton.kasse(); mal(); }; });
  }
  function betrieb() {
    werkzeug();
    alle('#buehne [data-ein]', (b) => { b.onclick = () => { const f = Bau.einstellen(b.dataset.ein); if (f) return sag(f, 1); Ton.klong(); mal(); }; });
    alle('#buehne [data-weg]', (b) => { b.onclick = () => { const f = Bau.entlassen(b.dataset.weg); if (f) return sag(f, 1); mal(); }; });
  }
  function buch() {
    $('#buehne').innerHTML = `<div class="seite"><h2>Handbuch</h2>${BUCH.map(([t, h]) => `<details><summary>${t}</summary>${h}</details>`).join('')}</div>`;
  }

  function mal() { kopf(); ({ bau: baustelle, auftrag: auftraege, werk: betrieb, buch })[seite](); const p = G().post; if (p.length) { sag(p.length > 2 ? `${p.length} Neuigkeiten, zuletzt: ${p[p.length - 1]}` : p.join(' ')); G().post = []; Bau.sichern(); } return p.length; }
  Bau.laden();
  if (!Bau.S) seite = 'auftrag';
  mal();
  Bande.onPause((p) => { if (p) Ton.rausch(0); });
  window.UI = { mal };
})();
