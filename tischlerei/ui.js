/* Oberfläche der Werkstatt: Hobelbank mit Werkzeugwand, Aufträge, Maschinen, Handbuch, Startseite. */
(() => {
  const { MANGEL, WAND, KLINGE, MASCHINE, TYP, STUFEN, BUCH } = Daten;
  const { PRUEFUNG, MASSNAHME, FALL, GRUPPEN } = Faelle;
  const { Ton, zahl } = Hand;
  const $ = (q) => document.querySelector(q);
  const alle = (q, f) => document.querySelectorAll(q).forEach(f);
  const eur = (x) => `${x < 0 ? '−' : ''}${Math.abs(Math.round(x)).toLocaleString('de-DE')} €`;
  const uhr = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  const std = (h) => (h ? (h < 1 ? `${Math.round(h * 60)} min` : `${zahl(h, h % 1 ? 1 : 0)} h`) : '');
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  window.Zeichen = {
    zurueck: ic('<path d="M14.500 5L7.500 12l7 7"/>'),
    bank: ic('<path d="M3 9h18v4H3zM6 13v7M18 13v7M6 17h12"/>'),
    auftrag: ic('<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>'),
    masch: ic('<circle cx="12" cy="12" r="6"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/>'),
    buch: ic('<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>'),
    menue: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  };
  const G = () => Bude.G;
  let seite = 'bank', gruppe = 'raum', e = null, stand = null, lauf = 0;

  // ---------- Meldungen und Fenster ----------
  let mt = 0;
  function sag(t, rot) {
    const m = $('#meldung');
    m.textContent = t;
    m.className = rot ? 'an rot' : 'an';
    clearTimeout(mt);
    mt = setTimeout(() => { m.className = ''; }, 3800);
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
    $('#kopf').hidden = $('#nav').hidden = false;
    $('#kopf').innerHTML = `<div><b>Tag ${G().tag}, ${uhr(G().uhr)}</b><small>${STUFEN[Bude.stufe()][1]}</small></div><div class="geld"><b class="${G().geld < 0 ? 'minus' : ''}">${eur(G().geld)}</b><small>Ruf ${G().ruf}</small></div><button class="menue" aria-label="Menü">${Zeichen.menue}</button>`;
    $('#kopf .menue').onclick = menue;
    $('#nav').innerHTML = [['bank', 'Hobelbank'], ['auftrag', 'Aufträge'], ['masch', 'Maschinen'], ['buch', 'Handbuch']].map(([i, n]) => `<button data-s="${i}" class="${seite === i ? 'an' : ''}">${Zeichen[i]}${n}</button>`).join('');
    alle('#nav button', (b) => { b.onclick = () => { seite = b.dataset.s; mal(); }; });
  }
  function menue() {
    const voll = !!document.fullscreenElement, S = Bude.S;
    fenster(`<h2>Spanferkel</h2><p>${G().akte.length} Aufträge erledigt.</p>`, [
      ['Weiter', null, 'haupt'],
      [G().stumm ? 'Ton einschalten' : 'Ton ausschalten', () => { G().stumm = !G().stumm; Bude.sichern(); }],
      ...(Bande.inApp ? [] : [[voll ? 'Vollbild beenden' : 'Vollbild', () => { const r = document.documentElement; if (voll) document.exitFullscreen(); else if (r.requestFullscreen) r.requestFullscreen().catch(() => {}); }]]),
      ...(S ? [[`„${S.n}“ abgeben`, () => fenster(`<h2>Auftrag abgeben?</h2><p>${S.kunde} muss jemand anderen suchen. ${S.anzahlung ? `Die Anzahlung von ${eur(S.anzahlung)} geht zurück, dein` : 'Dein'} Ruf sinkt um 8.</p>`, [['Abgeben', () => { Bude.aufgeben(S); mal(); }, 'rot'], ['Weitermachen']])]] : []),
      ['Zum Duell', () => Duell.start()],
      ['Zur Spielauswahl', () => Bande.home()],
      ['Neu anfangen', () => fenster('<h2>Wirklich neu anfangen?</h2><p>Geld, Ruf, Maschinen und alle Stücke sind dann weg.</p>', [['Alles löschen', () => { Bude.neu(); seite = 'auftrag'; mal(); }, 'rot'], ['Lieber nicht']])],
    ]);
  }

  // ---------- Bild auf der Hobelbank ----------
  function bild() {
    const cv = $('#bank'), S = Bude.S;
    if (!cv || !S) return;
    const nr = ++lauf, ziel = Bilder.modell(S, S.art === 'fall').e;
    if (stand !== S.id) { stand = S.id; e = ziel; }
    let t0 = performance.now();
    const malen = (t) => {
      if (nr !== lauf || !cv.isConnected) return;
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
      if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      e += (ziel - e) * Math.min(1, Math.max(0, t - t0) / 140);
      t0 = t;
      const c = cv.getContext('2d');
      c.drawImage(Bilder.werkstatt(w, h), 0, 0);
      const schief = (Object.values(S.a).flatMap((x) => x.m).find((m) => m.id === 'schief')) ? 0.045 : 0;
      c.save();
      c.shadowColor = 'transparent';
      c.fillStyle = 'rgba(40,20,6,.28)'; c.beginPath(); c.ellipse(w / 2, h * 0.875, w * 0.4, h * 0.05, 0, 0, 7); c.fill();
      Bilder.moebelbild(c, S, { x: w * 0.07, y: h * 0.2, w: w * 0.86, h: h * 0.68, e, alles: S.art === 'fall', schraeg: schief, max: h / 70 });
      c.restore();
      if (Math.abs(ziel - e) > 0.004) requestAnimationFrame(malen); else if (e !== ziel) { e = ziel; requestAnimationFrame(malen); }
    };
    malen(t0);
  }
  addEventListener('resize', () => bild());

  // ---------- Hobelbank ----------
  function hobelbank() {
    const S = Bude.S, b = $('#buehne');
    if (!S) {
      b.innerHTML = '<div class="seite leer"><h2>Die Hobelbank ist leer</h2><p>Such dir einen Auftrag aus.</p><button class="knopf haupt" id="hin">Aufträge ansehen</button></div>';
      $('#hin').onclick = () => { seite = 'auftrag'; mal(); };
      return;
    }
    const fall = S.art === 'fall', tag = Bude.bautag(S), n = fall ? S.taten.length : Object.keys(S.a).filter((i) => !Bude.arb(S)[i].art).length;
    const alt = $('.arbeiten') ? $('.arbeiten').scrollTop : 0;
    b.innerHTML = `${G().stuecke.length > 1 ? `<div class="stellen">${G().stuecke.map((x, i) => `<button data-b="${i}" class="${x === S ? 'an' : ''}">${x.n}</button>`).join('')}</div>` : ''}<div class="bild"><canvas id="bank"></canvas><div class="schild"><b>${S.n}</b><small>${S.kunde}, ${Holz.ARTEN[S.holz].n}</small></div><div class="frist${tag > S.frist ? ' spaet' : ''}">Tag ${tag} von ${S.frist}</div></div>${fall ? `<div class="gruppen">${Object.entries(GRUPPEN).map(([g, t]) => `<button data-g="${g}" class="${g === gruppe ? 'an' : ''}">${t}</button>`).join('')}</div><div class="arbeiten">${fallListe(S)}</div>` : `<div class="wand">${wandBild(S)}</div>`}<div class="fuss">${fall ? '' : `<button class="knopf hell" id="zettel">Arbeitszettel (${n})</button>`}<button class="knopf hell" id="warten">Warten</button><button class="knopf haupt" id="fertig">${fall ? 'Abschließen' : 'Übergeben'}</button></div>`;
    if ($('.arbeiten')) $('.arbeiten').scrollTop = alt;
    alle('#buehne [data-b]', (x) => { x.onclick = () => { G().offen = Number(x.dataset.b); Bude.sichern(); mal(); }; });
    alle('#buehne [data-g]', (x) => { x.onclick = () => { gruppe = x.dataset.g; Ton.raste(); $('.arbeiten').scrollTop = 0; mal(); }; });
    alle('#buehne [data-w]', (x) => { x.onclick = () => greif(S, x.dataset.w); });
    alle('#buehne [data-p]', (x) => { x.onclick = () => { Bude.messen(S, x.dataset.p); Ton.klick(); mal(); }; });
    alle('#buehne [data-a]', (x) => { x.onclick = () => reparieren(S, x.dataset.a); });
    if (!fall) $('#zettel').onclick = () => arbeitszettel(S);
    $('#warten').onclick = warten;
    $('#fertig').onclick = () => uebergabe(S);
    bild();
  }
  /** Die Werkzeugwand sagt nicht, was als Nächstes kommt. Sie zeigt nur, was da hängt und wie scharf es ist. */
  function wandBild(S) {
    return Object.entries(WAND).map(([id, n]) => {
      const s = KLINGE[id] ? G().scharf[id] : null;
      return `<button class="wz" data-w="${id}">${Bilder.WERKZEUG[id]}<span>${n}</span>${s === null ? '' : `<i class="schneide" aria-label="Schärfe ${Math.round(s * 100)} Prozent"><em style="width:${Math.round(s * 100)}%" class="${s < 0.4 ? 'stumpf' : ''}"></em></i>`}</button>`;
    }).join('');
  }
  function warten() {
    fenster('<h2>Warten</h2><p>Leim und Lack trocknen auch über Nacht.</p>', [['Eine Stunde', () => { Bude.zeit(1); Bude.sichern(); mal(); sag(`Es ist ${uhr(G().uhr)}.`); }], ['Bis morgen früh', () => { Bude.warten(1); mal(); sag(`Guten Morgen, Tag ${G().tag}.`); }], ['Weiterarbeiten', null, 'haupt']]);
  }
  function greif(S, w) {
    Ton.raste();
    if (w === 'stein') return schaerfen();
    const B = Bude.arb(S), l = Object.keys(B).filter((id) => B[id].w === w);
    if (!l.length) return sag(`${WAND[w]}: Bei diesem Stück gibt es damit nichts zu tun.`);
    if (l.length === 1) return arbeite(S, l[0]);
    fenster(`<h2>${WAND[w]}</h2>`, [...l.map((id) => [`${B[id].n}<small>${zusatz(S, id)}</small>`, () => arbeite(S, id)]), ['Zurückhängen']]);
  }
  const zusatz = (S, id) => { const A = Bude.arb(S)[id]; return S.a[id] ? (Bude.trocken(S, id) > 0 ? 'gemacht, trocknet noch' : 'schon gemacht') : [std(A.h), A.eur ? eur(A.eur) : '', A.braucht && !Bude.hat(A.braucht) ? `braucht ${MASCHINE[A.braucht].n}` : ''].filter(Boolean).join(', '); };
  function schaerfen() {
    const s = G().scharf, wort = (v) => (v > 0.8 ? 'schneidet Papier' : v > 0.5 ? 'geht noch' : v > 0.3 ? 'hakt' : 'stumpf');
    fenster('<h2>Schärfen</h2>', [
      ...['hobel', 'eisen'].map((k) => [`${KLINGE[k][0]}<small>${wort(s[k])}</small>`, () => Hand.start('schaerf', { titel: `${KLINGE[k][0]} schärfen`, was: KLINGE[k][0], winkel: KLINGE[k][1] }, (r) => { if (r) { Bude.schleifen(k, r.scharf); sag(`${KLINGE[k][0]}: ${wort(r.scharf)}.`); } mal(); })]),
      [`Handsäge zum Schärfdienst, 18 €<small>${wort(s.saege)}</small>`, () => { Bude.schleifen('saege', 1, 18); mal(); sag('Die Säge ist wieder scharf.'); }],
      ['Zurück'],
    ]);
  }

  function maschineFehlt(id, dann) {
    const M = MASCHINE[id];
    Ton.nein();
    fenster(`<h2>${M.n} fehlt</h2><p>${M.z}</p><p>Du hast ${eur(G().geld)}.</p>`, [
      [`Für diesen Auftrag leihen, ${eur(Bude.leihpreis(id))}`, () => { Bude.leihen(id); mal(); dann(); }, 'haupt'],
      [`Kaufen, ${eur(M.p)}`, () => { const f = Bude.kaufen(id); if (f) return sag(f, 1); Ton.kasse(); mal(); dann(); }],
      ['Abbrechen'],
    ]);
  }
  function arbeite(S, id) {
    const A = Bude.arb(S)[id];
    if (S.a[id] && !A.art) return arbeitszettel(S, id);
    const weg = Bude.imWeg(S, id);
    if (weg) return sag(weg, 1);
    if (A.braucht && !Bude.hat(A.braucht)) return maschineFehlt(A.braucht, () => arbeite(S, id));
    const fertig = (r, X = A, klinge = A.klinge) => {
      if (!r) return mal();
      const tag = G().tag;
      Bude.stumpfer(klinge);
      const bef = Bude.erledigt(S, id, { ...r, h: X.h });
      mal();
      if (bef) return fenster(`<h2>${A.n}</h2>${bef.length ? bef.map((m) => `<p class="befund"><b>${MANGEL[m.id].t}</b> ${m.wert || ''}<br><small>bei: ${Bude.arb(S)[m.von].n}</small></p>`).join('') : '<p>Dabei fällt nichts auf.</p>'}`, [['Gut', null, 'haupt']]);
      if (G().tag > tag) sag(`Inzwischen ist Tag ${G().tag}.`);
    };
    if (A.art) return fertig({});
    if (A.wahl) {
      return fenster(`<h2>${A.n}</h2><p>${typeof A.kopf === 'function' ? A.kopf(S) : A.kopf}</p>`, [...A.wahl.map(([o, t, z]) => [`${t}<small>${z}</small>`, () => { Ton.klong(); fertig({ werte: [['Gewählt', t]], m: A.urteil(o, S) }); }]), ['Abbrechen']]);
    }
    const hand = () => Hand.start(A.spiel, { titel: A.n, scharf: A.klinge ? G().scharf[A.klinge] : 1, ...A.p(S) }, (r) => fertig(r));
    const M = A.masch;
    if (!M || !Bude.G.wz[M.id]) return hand();
    fenster(`<h2>${A.n}</h2>`, [
      [`${MASCHINE[M.id].n}<small>${std(Math.min(M.h, A.h))}</small>`, () => (M.wahl ? hobelmaschine((r) => fertig(r, { h: Math.max(0.5, A.h * 0.25) }, null)) : Hand.start(M.spiel, { titel: A.n, ...M.p(S) }, (r) => fertig(r, { h: Math.max(0.25, A.h * 0.4) }, null))), 'haupt'],
      [`Von Hand<small>${std(A.h)}</small>`, hand], ['Abbrechen'],
    ]);
  }
  /** Die Hobelmaschine nimmt Arbeit ab, aber nicht das Denken: Faser und Spandicke wählt man selbst. */
  function hobelmaschine(fertig) {
    const re = Math.random() < 0.5, faser = `<svg viewBox="0 0 300 70" class="faserbild"><path d="M0 8h300v54H0z" fill="#e0b98a"/>${Array(16).fill(0).map((_, i) => `<path d="M${i * 24 - 50} ${re ? 62 : 8}l110 ${re ? -54 : 54}" stroke="#9c6636" stroke-width="2.500"/>`).join('')}<path d="M0 0h300v8H0zM0 62h300v8H0z" fill="#fff"/></svg>`;
    const los = (rechts) => fertig({ werte: [['Gehobelt', 'mit der Maschine, eben']], m: [...(rechts !== re ? [{ id: 'ausriss', wert: 'falsch herum eingeschoben' }] : [])] });
    fenster(`<h2>Hobelmaschine</h2><p>Das Brett von der Seite. Die Messerwelle sitzt unten und dreht dem Brett entgegen. Du kannst dir das vorstellen wie einen Hobel, der von einem Ende zum anderen über das Brett läuft.</p>${faser}`, [['Hobel läuft von links nach rechts', () => los(true)], ['Hobel läuft von rechts nach links', () => los(false)]]);
  }

  function arbeitszettel(S, nur) {
    const B = Bude.arb(S), l = Object.keys(S.a).filter((id) => !nur || id === nur);
    const zeile = (id) => { const x = S.a[id], A = B[id], gef = x.m.filter((m) => m.gef), tr = Bude.trocken(S, id); return `<div class="arbeit getan"><b>${A.n}</b><span class="haken">${A.art ? (x.bef ? `${x.bef} ${x.bef === 1 ? 'Befund' : 'Befunde'}` : 'ohne Befund') : tr > 0 ? `trocknet ${Math.ceil(tr)} h` : 'fertig'}</span>${x.werte.length ? `<div class="werte">${x.werte.map(([n, v]) => `${n}: <b>${v}</b>`).join('<br>')}</div>` : ''}${gef.map((m) => `<p class="befund"><b>${MANGEL[m.id].t}</b> ${m.wert || ''}</p>`).join('')}${A.art ? '' : `<button class="klein" data-r="${id}">Noch einmal machen</button>`}</div>`; };
    fenster(`<h2>${nur ? B[nur].n : 'Arbeitszettel'}</h2>${l.length ? l.map(zeile).join('') : '<p>Bisher ist nichts gemacht.</p>'}`, [['Zurück', null, 'haupt']]);
    alle('#modal [data-r]', (b) => { b.onclick = () => nochmal(S, b.dataset.r); });
  }
  function nochmal(S, id) {
    const B = Bude.arb(S), l = Bude.haengtDran(S, id), p = Bude.rueckbauPreis(S, l), rest = l.slice(1);
    fenster(`<h2>${B[id].n}</h2><p>${rest.length ? `Dafür muss auch noch einmal gemacht werden: ${rest.map((i) => B[i].n).join(', ')}.` : 'Das kommt weg, dann fängst du damit neu an.'}</p><p>${std(p.h)}, ${eur(p.eur)} für neues Material</p>`, [['Neu machen', () => { Bude.rueckbau(S, id); mal(); }, 'rot'], ['So lassen']]);
  }

  // ---------- Reparatur ----------
  function fallListe(S) {
    const pr = Object.entries(PRUEFUNG).filter(([, x]) => x.g === gruppe), ma = Object.entries(MASSNAHME).filter(([, x]) => x.g === gruppe);
    return `<div class="zettel">„${FALL[S.fall].klage}“</div><h3>Prüfen</h3>${pr.map(([id, x]) => (S.b[id] !== undefined ? `<div class="arbeit getan"><b>${x.n}</b><div class="werte"><b>${S.b[id]}</b></div></div>` : `<button class="arbeit frei" data-p="${id}"><b>${x.n}</b><small>${x.tage ? `${x.tage} Tage` : std(x.h)}</small></button>`)).join('')}<h3>Beheben</h3>${ma.map(([id, x]) => `<button class="arbeit" data-a="${id}"><b>${x.n}</b><small>${S.taten.includes(id) ? 'schon gemacht, geht auch noch einmal' : [std(x.h), x.eur ? eur(x.eur) : ''].filter(Boolean).join(', ')}</small></button>`).join('')}`;
  }
  function reparieren(S, id) {
    const M = MASSNAHME[id], fertig = (r) => { if (!r) return mal(); Bude.stumpfer(M.klinge); Bude.getan(S, id, r); mal(); sag('Erledigt.'); };
    fenster(`<h2>${M.n}</h2><p>${std(M.h)}${M.eur ? `, ${eur(M.eur)}` : ''}</p>`, [['Machen', () => (M.spiel ? Hand.start(M.spiel, { titel: M.n, scharf: M.klinge ? G().scharf[M.klinge] : 1, ...M.p }, fertig) : fertig({ m: [] })), 'haupt'], ['Abbrechen']]);
  }

  // ---------- Übergabe ----------
  const mangelListe = (l) => l.map((m) => `<div class="mangel"><b>${MANGEL[m.id].t}</b><span>${eur(-MANGEL[m.id].k)}</span>${m.wert ? `<em>${m.wert}</em>` : ''}<p>${MANGEL[m.id].w}</p></div>`).join('');
  function uebergabe(S) {
    if (S.art === 'fall') {
      if (!S.taten.length) return sag('Bisher ist nichts gemacht.', 1);
      return fenster('<h2>Reparatur abschließen?</h2><p>Ob es das war, zeigt sich in den nächsten Wochen.</p>', [['Abschließen', () => ende(S), 'haupt'], ['Noch nicht']]);
    }
    const o = Bude.offen(S), B = Bude.arb(S);
    if (o.length) return fenster(`<h2>Noch nicht fertig</h2><p>Daran fehlt noch etwas:</p><ul>${o.map((i) => `<li>${B[i].n}</li>`).sort().join('')}</ul>`, [['Zurück', null, 'haupt']]);
    if (Bude.nass(S)) return sag(`${B[Bude.nass(S)].n}: Das ist noch nicht trocken.`, 1);
    const u = Bude.urteil(S);
    if (!u.m.length) return ende(S);
    fenster(`<h2>${S.kunde} schaut genau hin</h2><p>${u.m.length === 1 ? 'Etwas fällt auf oder zeigt sich nach dem ersten Winter:' : 'Einiges fällt auf oder zeigt sich nach dem ersten Winter:'}</p>${mangelListe(u.m)}`, [[`Mit ${eur(u.abzug)} Abzug übergeben`, () => ende(S), 'haupt'], ['Selbst nachbessern', () => { Bude.nachbessern(S); mal(); arbeitszettel(S); }]]);
  }
  function ende(S) {
    const fall = S.art === 'fall', u = Bude.uebergeben(S);
    const z = [[fall && !u.geloest ? 'Auftrag, nicht bezahlt' : 'Auftrag', u.lohn], ...(u.bonus ? [['Ohne Mängel, Trinkgeld', u.bonus]] : []), ...(u.abzug ? [['Nachbesserung', -u.abzug]] : []), ...(u.spaet ? [[`${u.verzug} ${u.verzug === 1 ? 'Tag' : 'Tage'} zu spät`, -u.spaet]] : []), ['Material und Leihgeräte', -S.kosten]];
    if (fall ? u.geloest : u.summe > 0) Ton.fertig(); else Ton.nein();
    seite = G().stuecke.length ? 'bank' : 'auftrag';
    mal();
    const titel = fall ? (u.geloest ? 'Problem gelöst' : !u.reihe ? 'Richtig, aber in der falschen Reihenfolge' : u.teil ? 'Nach ein paar Wochen ist es wieder da' : 'Daran hat es nicht gelegen') : u.m.length ? 'Übergeben, mit Mängeln' : 'Ein Meisterstück';
    fenster(`${fall ? '' : '<canvas class="schluss"></canvas>'}<h2>${titel}</h2>${fall ? `<p>${FALL[S.fall].warum}</p>${u.unnoetig.length ? `<p class="leise">Nicht nötig gewesen: ${[...new Set(u.unnoetig)].map((t) => MASSNAHME[t].n).join(', ')}.</p>` : ''}` : ''}${mangelListe(u.m)}<table>${z.map(([n, v]) => `<tr><td>${n}</td><td>${eur(v)}</td></tr>`).join('')}<tr class="summe"><td>${u.summe - S.kosten >= 0 ? 'Gewinn' : 'Verlust'}</td><td>${eur(u.summe - S.kosten)}</td></tr></table><p>Ruf ${u.ruf >= 0 ? '+' : '−'}${Math.abs(u.ruf)}${u.auf ? `. Du bist jetzt: ${STUFEN[Bude.stufe()][1]}.` : ''}</p>`, [['Weiter', null, 'haupt']]);
    if (!fall) klein($('.schluss'), S);
  }
  /** Kleines Bild eines fertigen Möbels. */
  function klein(cv, S) {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
    cv.width = r.width * d; cv.height = r.height * d;
    Bilder.moebelbild(cv.getContext('2d'), S, { x: cv.width * 0.07, y: cv.height * 0.08, w: cv.width * 0.86, h: cv.height * 0.84, alles: true });
  }

  // ---------- Aufträge, Maschinen, Handbuch ----------
  function auftraege() {
    const voll = Bude.voll(), n = STUFEN[Bude.stufe() + 1];
    $('#buehne').innerHTML = `<div class="seite"><h2>Aufträge</h2><p class="leise">${G().stuecke.length} von ${Bude.baenke()} ${Bude.baenke() === 1 ? 'Hobelbank' : 'Hobelbänken'} belegt.${voll ? ' Erst muss ein Stück fertig werden.' : ''}</p>${G().angebote.map((a, i) => `<div class="auftrag"><canvas data-m="${i}"></canvas><div><i class="${a.art}">${a.art === 'fall' ? 'Reparatur' : 'Neu bauen'}</i><b>${a.n}</b><small>${a.kunde}, ${Holz.ARTEN[a.holz].n}</small><p>${a.art === 'fall' ? `„${FALL[a.fall].klage}“` : TYP[a.typ].z}</p><small>${eur(a.preis)}, ${a.frist} Tage</small></div><button class="knopf haupt" data-i="${i}" ${voll ? 'disabled' : ''}>Annehmen</button></div>`).join('')}<button class="knopf hell" id="morgen">Morgen neue Angebote ansehen</button>${n ? `<p class="leise">Ab Ruf ${n[0]} wirst du ${n[1]}. Dann kommen schwierigere Stücke${n[2] > Bude.baenke() ? ' und eine Hobelbank mehr' : ''}.</p>` : ''}${G().akte.length ? `<h3>Erledigt</h3><table>${G().akte.slice(-8).reverse().map((a) => `<tr><td>${a.n}, ${a.kunde}${a.auf ? ' (abgegeben)' : ''}</td><td>${eur(a.gewinn)}</td></tr>`).join('')}</table>` : ''}</div>`;
    alle('#buehne [data-m]', (c) => klein(c, G().angebote[c.dataset.m]));
    alle('#buehne [data-i]', (b) => { b.onclick = () => { Bude.annehmen(Number(b.dataset.i)); Ton.klong(); seite = 'bank'; gruppe = 'raum'; mal(); const S = Bude.S; if (S.anzahlung) sag(`${eur(S.anzahlung)} Anzahlung sind da.`); }; });
    $('#morgen').onclick = () => { Bude.warten(1); Bude.angebote(); Bude.sichern(); mal(); };
  }
  function maschinen() {
    $('#buehne').innerHTML = `<div class="seite"><h2>Maschinen</h2><p class="leise">Säge, Hobel, Stemmeisen, Bohrmaschine und Zwingen hast du. Alles Weitere spart Zeit, will aber auch richtig bedient werden.</p>${Object.entries(MASCHINE).map(([id, w]) => `<div class="geraet"><div><b>${w.n}</b><small>${w.z}</small></div>${G().wz[id] ? '<span class="haken">steht da</span>' : `<button class="knopf ${G().geld >= w.p ? 'haupt' : 'hell'}" data-k="${id}">${eur(w.p)}</button>`}</div>`).join('')}</div>`;
    alle('#buehne [data-k]', (b) => { b.onclick = () => { const f = Bude.kaufen(b.dataset.k); if (f) return sag(f, 1); Ton.kasse(); mal(); }; });
  }
  function buch() { $('#buehne').innerHTML = `<div class="seite"><h2>Handbuch</h2>${BUCH.map(([t, h]) => `<details><summary>${t}</summary>${h}</details>`).join('')}</div>`; }
  function mal() { lauf++; kopf(); ({ bank: hobelbank, auftrag: auftraege, masch: maschinen, buch })[seite](); }

  // ---------- Startseite ----------
  function start() {
    lauf++;
    $('#kopf').hidden = $('#nav').hidden = true;
    $('#buehne').innerHTML = `<div class="start"><canvas id="titelbild"></canvas><h1>Spanferkel</h1><p>Die Tischlerei, in der Späne fliegen.</p><button class="knopf haupt" id="allein">Werkstatt<small>Allein: Möbel bauen, reparieren, Meister werden</small></button><button class="knopf gelb" id="duell">Duell<small>2 bis 4 Leute, reihum an einem Handy</small></button><button class="knopf hell" id="heim">Zur Spielauswahl</button></div>`;
    $('#allein').onclick = () => { seite = Bude.S ? 'bank' : 'auftrag'; mal(); };
    $('#duell').onclick = () => Duell.start();
    $('#heim').onclick = () => Bande.home();
    const cv = $('#titelbild'), malen = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width || !cv.isConnected) return; const w = cv.width = Math.round(r.width * d), h = cv.height = Math.round(r.height * d), c = cv.getContext('2d'); c.drawImage(Bilder.werkstatt(w, h), 0, 0); Bilder.moebelbild(c, { typ: 'hocker', holz: 'eiche', a: { oel: { m: [] } } }, { x: w * 0.08, y: h * 0.3, w: w * 0.4, h: h * 0.57, alles: true }); ferkel(c, w * 0.66, h * 0.88, Math.min(h / 330, w / 290)); };
    malen();
    document.fonts.ready.then(malen);
    new ResizeObserver(malen).observe(cv);
  }
  /** Das Ferkel mit Bleistift hinterm Ohr. (x, y) ist der Boden zwischen den Füßen. */
  function ferkel(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const o = (X, Y, a, b, f, w = 0) => { c.beginPath(); c.ellipse(X, Y, a, b, w, 0, 7); c.fillStyle = f; c.fill(); };
    const P = '#f3a6a0', Pd = '#e08a86', T = '#2b1145';
    [[-34, 0], [30, 0]].forEach(([a]) => { c.fillStyle = Pd; c.beginPath(); c.roundRect(a - 12, -30, 26, 32, 6); c.fill(); });
    o(0, -70, 62, 54, P); c.fillStyle = '#2d5f8f'; c.beginPath(); c.moveTo(-44, -82); c.lineTo(44, -82); c.lineTo(52, -40); c.quadraticCurveTo(0, -4, -52, -40); c.fill(); c.fillStyle = '#24507a'; c.beginPath(); c.roundRect(-22, -64, 44, 26, 5); c.fill();
    o(-34, -158, 17, 25, Pd, -0.6); o(36, -158, 17, 25, Pd, 0.6); o(0, -126, 52, 45, P);
    c.save(); c.translate(44, -166); c.rotate(-0.42); c.scale(0.8, 0.8); c.fillStyle = Y2; c.fillRect(-46, -5, 78, 10); c.fillStyle = '#f3d9ab'; c.beginPath(); c.moveTo(-46, -5); c.lineTo(-60, 0); c.lineTo(-46, 5); c.fill(); c.fillStyle = '#c9452c'; c.fillRect(26, -5, 10, 10); c.restore();
    o(0, -112, 23, 16, Pd); o(-8, -112, 4, 6, T); o(8, -112, 4, 6, T); o(-20, -138, 5.5, 5.5, T); o(20, -138, 5.5, 5.5, T);
    c.strokeStyle = T; c.lineWidth = 4.500; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -90); c.quadraticCurveTo(2, -80, 17, -92); c.stroke();
    // Arm mit Hobelspan
    c.strokeStyle = P; c.lineWidth = 20; c.beginPath(); c.moveTo(52, -78); c.quadraticCurveTo(82, -84, 84, -112); c.stroke(); c.strokeStyle = '#f5deb0'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 40; i++) { const w = i * 0.32, r = 16 - i * 0.3; c.lineTo(88 + Math.cos(w) * r + i * 0.7, -128 + Math.sin(w) * r - i * 0.6); } c.stroke();
    c.restore();
  }
  const Y2 = '#f2c230';

  window.UI = { mal, start, fenster, sag, eur, ferkel, mangelListe };
  Bude.laden();
  Bande.onPause((p) => { if (p) Ton.rausch(0); });
})();
