/* Oberfläche: Werkstatt, Auftrag, Shop, Ausbau, Buch. */
(() => {
  const $ = (q) => document.querySelector(q), S = Spiel, esc = Halle.esc;
  const eur = (n) => `${Math.round(n).toLocaleString('de-DE')} €`;
  const st = { seite: 'halle', job: null, tab: 'auftrag', grp: null, wahl: null, modus: null, shop: 'teile', shopJob: null, suche: '', offen: null, buch: 'fehler', buchwort: '', klappen: {}, bau: 'werkzeug', px: 0, merk: {} };
  const IC = {
    halle: '<path d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10"/>', kunden: '<path d="M4 16v-3l3-1 2-4h6l3 4 2 1v3M4 16h16M7 16v2M17 16v2"/>', shop: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>', bau: '<path d="M14 6a4 4 0 0 0 5 5l-9 9-4-4 9-9M15 3l3 3"/>', buch: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>', menue: '<path d="M4 7h16M4 12h16M4 17h16"/>', zu: '<path d="M15 5l-7 7 7 7"/>',
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  const G = () => S.G, J = () => G().jobs[st.job];
  const horstSagt = (t, art = '') => `<div class="coach ${art}">${HORST}<span>${t}</span></div>`;
  const HORST = '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#5f7a5c"/><path d="M8 44q2-13 14-13t14 13z" fill="#3d5f7d"/><circle cx="22" cy="20" r="10" fill="#e8b991"/><path d="M11 17q1-10 11-10t11 10z" fill="#c23a2d"/><path d="M10 17h20" stroke="#8f281f" stroke-width="3"/><path d="M15 24q7-4 14 0-7 5-14 0z" fill="#cfcfc8"/><circle cx="18.500" cy="19.500" r="1.300"/><circle cx="25.500" cy="19.500" r="1.300"/></svg>';

  // ---------- Rahmen ----------
  function meld(t, art = '') { const m = $('#meldungen'), d = document.createElement('div'); [...m.children].filter((x) => x.textContent === t).forEach((x) => x.remove()); d.textContent = t; d.className = art; m.append(d); while (m.children.length > 3) m.firstChild.remove(); setTimeout(() => d.remove(), 2600 + t.length * 28); if (art === 'warn') Ton.nein(); }
  S.onMeld(meld);
  function modal(html, o = {}) {
    const m = $('#modal'); m.hidden = false; m.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">${html}${o.fest ? '' : '<button class="knopf hell" data-a="modalzu">Schließen</button>'}</div>`;
    m.onclick = o.fest ? null : (e) => { if (e.target === m) { zu(); } };
  }
  function zu() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
  const frage = (html, tasten) => { modal(html + `<div class="reihe fuss">${tasten.map((t, i) => `<button class="knopf breit ${t[2] || ''}" data-f="${i}">${t[0]}</button>`).join('')}</div>`, { fest: true }); document.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { zu(); const f = tasten[+b.dataset.f][1]; if (f) f(); }; }); };

  function kopf() {
    const g = G(), s = S.stufe(), a = STUFEN[s], b = STUFEN[s + 1], pr = b ? (g.xp - a.xp) / (b.xp - a.xp) : 1;
    $('#kopf').innerHTML = `<div><span class="uhr">${S.tagname(g.tag)} ${S.uhr(g.zeit)}</span><small>Tag ${g.tag}</small></div><div class="rang"><small><b>${a.name}</b> ★ ${zahl(Math.round(S.ruf() * 10) / 10)}</small><div class="xp"><i style="width:${pr * 100}%"></i></div></div><div class="geld"><b class="${g.geld < 0 ? 'minus' : ''}">${eur(g.geld)}</b></div><button class="menue" data-a="menue" aria-label="Menü">${ic('menue')}</button>`;
  }
  function nav() {
    const g = G(), da = g.bestell.filter((b) => b.da).length;
    $('#nav').innerHTML = [['halle', 'Werkstatt'], ['kunden', 'Am Tor', g.anfragen.length], ['shop', 'Shop', da], ['bau', 'Ausbau'], ['buch', 'Handbuch']].map(([id, t, n]) => `<button data-a="seite" data-id="${id}" class="${st.seite === id ? 'an' : ''}">${ic(id)}${t}${n ? `<i>${n}</i>` : ''}</button>`).join('');
  }
  function alles() { kopf(); nav(); ({ halle: halle, kunden, shop: () => shop(), bau, buch })[st.seite](); if (st.job && !J()) blattZu(); if (st.job) blatt(); }
  function seite(id) { st.seite = id; blattZu(); alles(); $('#buehne').scrollTop = 0; }

  // ---------- Werkstatt ----------
  const stand = (j) => { const g = G(); if (j.helfer) return `${LEUTE[j.helfer.id].name} schraubt bis ${S.tagname(j.helfer.tag)} ${S.uhr(j.helfer.zeit)}`; if (j.probe) return 'Fertig, kann übergeben werden'; const w = g.bestell.filter((b) => b.job === j.id); if (w.some((b) => b.da)) return 'Teile sind da'; if (w.length) { const t = Math.min(...w.map((b) => b.tag)); return `Wartet auf Teile, ${t === g.tag ? 'heute' : t - g.tag === 1 ? 'morgen' : `noch ${t - g.tag} Tage`}`; } return j.raus.length ? `${j.raus.length} ${j.raus.length === 1 ? 'Teil' : 'Teile'} draußen, ${S.steht(j) ? 'rollt nicht' : 'rollt'}` : Object.keys(j.tests).length ? 'Diagnose läuft' : 'Noch nicht angefasst'; };
  const mini = (j) => `<svg viewBox="${CarArt.ausschnitt(CARS[j.car])}">${CarArt.draw(j.car, Karo.auto(j))}</svg>`;
  const frist = (j) => { const d = j.frist - G().tag; return `<div class="frist ${d <= 0 ? 'eng' : ''}">${d < 0 ? `${-d} T zu spät` : d === 0 ? 'heute' : `${d} ${d === 1 ? 'Tag' : 'Tage'}`}<small>${d < 0 ? '' : 'Zeit noch'}</small></div>`; };
  function halle() {
    const g = G(), alt = $('.halle'); if (alt) st.px = alt.scrollLeft;
    const jobs = Object.values(g.jobs), co = coach(), n = S.naechstes(), spaet = g.zeit >= S.ZU;
    $('#buehne').innerHTML = `<div class="halle"><div class="bucht draussen">${Halle.hof()}</div>${g.plaetze.map((p, i) => `<div class="bucht">${Halle.bucht(i)}</div>`).join('')}</div>
<div class="punkte"><button data-a="hin" data-i="0">Hof</button>${g.plaetze.map((p, i) => `<button data-a="hin" data-i="${i + 1}">Platz ${i + 1}</button>`).join('')}</div>
<div class="tafel">${co ? horstSagt(co) : ''}${jobs.map((j) => `<button class="karte auftrag" data-a="auftrag" data-id="${j.id}">${mini(j)}<span><b>${CARS[j.car].marke} ${CARS[j.car].name}</b><small>${S.kurz(j)}. ${stand(j)}.</small></span>${frist(j)}</button>`).join('') || (co ? '' : `<p class="leise">Kein Auto in der Werkstatt. ${g.anfragen.length ? 'Am Tor wartet jemand.' : 'Morgen kommt wieder jemand.'}</p>`)}
<div class="reihe">${n && !spaet ? `<button class="knopf hell breit" data-a="warten">Kaffee bis ${S.uhr(n)}<small>dann ist die Lieferung oder ein Auto fertig</small></button>` : ''}<button class="knopf ${spaet ? 'gelb' : 'hell'} breit" data-a="feierabend">Feierabend<small>Kosten heute ${eur(S.miete() + S.loehne())}</small></button></div></div>`;
    const h = $('.halle'); h.scrollLeft = st.px || (st.px === 0 && !st.war ? h.clientWidth : 0); if (!st.war) { h.scrollLeft = h.clientWidth; st.war = 1; }
    const mark = () => { const w = h.children[0].clientWidth, i = Math.min(g.plaetze.length, Math.round(h.scrollLeft / w)); document.querySelectorAll('.punkte button').forEach((b, k) => b.classList.toggle('an', k === i)); };
    h.onscroll = mark; mark();
  }
  /** Meister Horst begleitet den ersten Auftrag, in der Werkstatt und im Auftragsblatt. Dort weiß er auch, was gerade offen ist. */
  function coach(blatt) {
    const g = G(), erster = (x) => x.car === 'golf7' && x.fehler === 'belag_auf', j = Object.values(g.jobs).find(erster);
    if (!g.einfuehrung) return !blatt && g.fertig === 1 && !Object.keys(g.jobs).length ? `Gut gemacht!${g.anfragen.length ? ' Am Tor steht schon der Nächste.' : ''} Ab jetzt sage ich nur noch etwas, wenn du anrufst. Im Auftrag findest du „Horst anrufen“.` : '';
    if (!j) return g.anfragen.some(erster) ? 'Servus, ich bin Horst, Meister in Pension. Am Tor steht dein erster Kunde. Geh auf <b>Am Tor</b> und nimm den Golf an.' : '';
    if (blatt && st.job !== j.id) return ''; // im Blatt eines anderen Autos hat er nichts zu melden
    const b = g.bestell.filter((x) => x.job === j.id), belag = b.find((x) => x.key === 'rad.belag'), drin = !!j.neu['rad.belag'], tor = 'Tipp auf den Golf. ', schraubt = blatt && st.tab === 'zerlegen', im = (tab, t) => (blatt && st.tab === tab ? '' : t);
    if (belag && !belag.da && !drin) return blatt ? 'Bestellt. Geh zurück in die Werkstatt: Kaffee trinken, bis geliefert wird, oder Feierabend machen.' : 'Bestellt. Trink Kaffee, bis geliefert wird, oder mach Feierabend.';
    const t = drin ? (j.probe ? `Er bremst wieder leise. Gib ihn ${im('abschluss', 'unter <b>Abschluss</b> ')}zurück und kassier.` : j.raus.length ? `Neue Beläge sitzen. Jetzt ${j.raus.includes('rad.sattel') ? 'den Sattel und ' : ''}das Rad wieder dran. Welche Radschraube zuerst kommt, suchst du aus: immer über Kreuz.` : im('abschluss', 'Alles dran? Dann mach unter <b>Abschluss</b> die Probefahrt.') || 'Alles dran? Dann fahr eine Runde um den Block.')
      : belag ? (belag.geprueft ? `Die passen nicht. Schick sie zurück und vergleich ${im('shop', 'im <b>Shop</b> ')}noch einmal, was dabeisteht.` : 'Die Beläge sind da. Sattel ab, alte Beläge raus, neue rein. Den Kolben dabei langsam zurückdrücken.')
        : b.length ? `Das ist nicht, was hier fehlt. ${im('shop', 'Im <b>Shop</b> ') ? 'Im <b>Shop</b> unter Bestellungen' : 'Unter <b>Bestellungen</b>'} kannst du es heute noch stornieren.`
          : j.tests.belag && j.tests.dicke ? `Scheibe ist gut, also nur Beläge. Such sie ${im('shop', 'im <b>Shop</b> ')}und vergleich die Angaben mit dem Auto. Nicht alles, was billig ist, passt.`
            : j.tests.belag ? 'Beläge am Ende. Aber halt: Miss auch die Scheibe! Neue Beläge auf eine zu dünne Scheibe sind Murks.'
              : j.raus.includes('rad.rad') ? `Rad ist unten. Miss jetzt ${im('pruefen', 'unter <b>Prüfen</b> ')}die Beläge. Den Messschieber kannst du dir leihen, kaufen musst du nicht alles sofort.`
                : !schraubt ? 'Von außen sieht man bei Bremsen wenig. Nimm unter <b>Zerlegen</b> vorn ein Rad ab.' : st.grp ? 'Tipp aufs Rad, dann auf Ausbauen. Mit dem Finger Kreise malen: Links herum löst.' : 'Die Bremse sitzt hinter dem Rad. Tipp am Auto auf <b>Vorderachse</b>.';
    return blatt ? t : tor + t;
  }

  // ---------- Am Tor ----------
  /** Was der Kunde selbst erzählt, ein Satz je Fehler. Was ihm nicht aufgefallen ist, sagt er auch nicht. */
  const erzaehlt = (a) => S.probleme(a).filter(S.genannt).map((v, i) => esc(i ? `${Mehrere.einleitung(a, i)} ${v.sagt}` : v.sagt)).join('<br>');
  function kunden() {
    const g = G();
    $('#buehne').innerHTML = `<div class="seite"><h2>Am Tor</h2>${g.anfragen.map((a) => { const c = CARS[a.car]; return `<div class="karte" style="display:grid;gap:10px"><svg viewBox="-10 ${-c.H - 8} ${Math.max(520, c.L + 20)} ${c.H + 16}" style="max-height:150px">${CarArt.draw(a.car, Karo.auto(a, { platt: S.probleme(a).some((v) => v.klage === 'platten') ? 'v' : null }))}</svg><div style="display:flex;justify-content:space-between;gap:10px"><div><h3>${c.marke} ${c.name}</h3><span class="leise">${a.jahr}, ${a.km.toLocaleString('de-DE')} km, ${a.kunde}</span></div><span class="leise" style="text-align:right">${a.gratis ? '<b style="color:var(--rot)">Reklamation</b>' : c.herkunft === 'us' ? 'US-Teile<br>dauern lang' : c.herkunft === 'jp' ? 'Teile aus Japan' : ''}</span></div><div class="zettel">„${erzaehlt(a)}“</div><div class="reihe"><button class="knopf breit" data-a="annehmen" data-id="${a.id}">Annehmen</button><button class="knopf hell" data-a="ablehnen" data-id="${a.id}">Wegschicken</button></div></div>`; }).join('') || '<p class="leise">Gerade niemand da. Neue Kundschaft kommt morgens und manchmal unter Tags.</p>'}</div>`;
  }

  // ---------- Auftrag ----------
  /** Jedes Auto merkt sich Reiter und Baugruppe, damit man nach einem Wechsel dort weitermacht */
  const merk = (id = st.job) => (st.merk[id] = st.merk[id] || { tab: 'auftrag', grp: null, ort: {}, wo: {} });
  /** Zerlegen und Karosserie sind dieselbe Seite mit anderen Baugruppen. Egal, von wo man zu einer Baugruppe kommt, ihr Reiter geht mit. */
  const SCHRAUBT = /^(zerlegen|karosserie)$/;
  function reiter() { if (!SCHRAUBT.test(st.tab)) return; if (!st.grp && st.tab === 'karosserie') st.grp = 'blech'; if (st.grp) st.tab = Karte.ortVon(st.grp, CARS[J().car]) === 'blech' ? 'karosserie' : 'zerlegen'; merk().wo[st.tab] = st.grp; }
  function auftrag(id) { st.job = +id; if (!J()) return; const m = merk(); st.tab = m.tab; st.grp = m.grp; st.wahl = null; st.modus = null; blatt(); }
  function blattZu() { $('#blatt').hidden = true; $('#blatt').innerHTML = ''; st.job = null; st.modus = null; st.wahl = null; st.tab = 'auftrag'; st.grp = null; }
  function blatt() {
    reiter(); const rollt = () => $('#blatt .seite,#blatt .autokarte'), j = J(), c = CARS[j.car], b = $('#blatt'), alt = rollt(), sy = alt ? alt.scrollTop : 0, ansicht = `${st.job} ${st.tab} ${st.tab === 'zerlegen' && !!st.grp}`, war = b.dataset.tab === ansicht; b.hidden = false; b.dataset.tab = ansicht; Object.assign(merk(), { tab: st.tab, grp: st.grp });
    const pl = S.platzVon(j), fertigbar = !S.fehltZum('fahren', j).length && Object.keys(j.tests).length;
    b.innerHTML = `<div class="blattkopf">${SCHRAUBT.test(st.tab) || st.tab === 'shop' ? '<div style="height:54px"></div>' : `<svg class="gross" data-a="amauto" viewBox="-20 ${-c.H * 1.66} ${c.L + 40} ${c.H * 1.66 + 12}">${CarArt.draw(j.car, Karo.auto(j))}</svg>`}<button class="zu" data-a="blattzu" aria-label="Zurück">${ic('zu')}</button><div class="titel"><div><h2>${c.marke} ${c.name}</h2><small>${S.bekannte(j).length > 1 ? `${S.bekannte(j).length} Probleme` : KLAGEN[j.klage].kurz}, ${pl < 0 ? 'steht am Hof' : `Platz ${pl + 1}`}</small></div><div class="zahl" style="text-align:right">${S.uhr(G().zeit)}<small>${eur(G().geld)}</small></div></div></div>
<div class="reiter fest">${[['auftrag', 'Auftrag'], ['pruefen', 'Prüfen'], ['zerlegen', 'Zerlegen'], ['karosserie', 'Karosserie'], ['shop', 'Shop', G().bestell.some((x) => x.job === j.id && x.da)], ['abschluss', 'Abschluss', fertigbar && !j.probe && Object.keys(j.done).length]].map(([id, t, punkt]) => `<button data-a="tab" data-id="${id}" class="${st.tab === id ? 'an' : ''} ${punkt ? 'punkt' : ''}">${t}</button>`).join('')}</div>${({ auftrag: tAuftrag, pruefen: tPruefen, zerlegen: tZerlegen, karosserie: tZerlegen, shop: () => '<div class="laden"></div>', abschluss: tAbschluss })[st.tab](j, c)}`;
    if (st.tab === 'shop') shop($('#blatt .laden'), true);
    document.querySelectorAll('.ablage svg').forEach((v) => { const e = v.querySelector('[data-bb]'), q = e ? (([x, y, width, height]) => ({ x, y, width, height }))(e.dataset.bb.split(' ').map(Number)) : v.getBBox(), r = Math.max(q.width, q.height) * .08; if (q.width) v.setAttribute('viewBox', `${q.x - r} ${q.y - r} ${q.width + 2 * r} ${q.height + 2 * r}`); });
    const neu = rollt(), co = neu && coach(true); if (co) neu.insertAdjacentHTML('afterbegin', horstSagt(co, 'klein')); if (neu && war) neu.scrollTop = sy;
  }
  function schein(j, c) {
    const p = (l, v) => `<dt>${l}</dt><dd>${v}</dd>`, gem = Object.entries(j.massBekannt).filter(([, v]) => v);
    return `<div class="karte"><h3 style="margin-bottom:8px">Fahrzeugschein</h3><dl class="schein">${p('Baujahr', `${String(j.bau).padStart(2, '0')}/${j.jahr}`)}${p('Kilometer', j.km.toLocaleString('de-DE'))}${p('Fahrgestellnummer', `…${j.fin}`)}${p(c.sprit === 'E' ? 'Antriebskennung' : 'Motorkennbuchstabe', S.codes[c.id][j.code])}${p('Motor', `${c.motor}, ${c.ps} PS`)}${p('Getriebe', c.getriebe)}${Buch.getriebeoel(c) ? p('Getriebeöl', Buch.getriebeoel(c)) : ''}${EAntrieb.daten(c).map(([a, b]) => p(a, b)).join('')}${c.oel ? p('Motoröl', `${zahl(c.oel)} l, ${c.oelspez}`) : ''}${p('Radschrauben', `${c.rad} Nm`)}${Buch.bremsen(c).map(([a, b]) => p(a, b)).join('')}${gem.map(([k]) => { const key = Object.keys(SCENES).map((s) => SCENES[s].teile.find((t) => t.id === k) && `${s}.${k}`).find(Boolean), q = S.passung(key, j); return p(`Gemessen: ${S.teilname(key, j).replace(/ \(.*\)$/, '')}`, q.txt[q.richtig]); }).join('')}</dl></div>`;
  }
  /** Alle Plätze, auf die dieses Auto kann: freie direkt, belegte im Tausch */
  function rangieren(j) {
    const g = G(), pl = S.platzVon(j), fest = S.steht(j);
    const taste = (tat, t, klein, geht = true) => `<button class="knopf hell breit" ${tat} ${geht && !fest ? '' : 'disabled'}>${t}<small>${klein}</small></button>`;
    const tausch = (id, wo) => { const x = g.jobs[id], h = S.steht(x); return taste(`data-a="platztausch" data-id="${id}"`, `Tauschen mit ${CARS[x.car].name}`, h || `${wo}, ${S.parkzeit(j, x)} min${S.wirdGeschoben(j) || S.wirdGeschoben(x) ? ', schieben' : ''}`, !h); }, dauert = `${S.parkzeit(j)} min${S.wirdGeschoben(j) ? ', wird geschoben' : ''}`;
    const l = [];
    if (pl >= 0 && g.hofJobs.length < g.hof) l.push(taste('data-a="schieben" data-z="hof"', 'Auf den Hof stellen', dauert));
    g.plaetze.forEach((p, i) => { if (i !== pl) l.push(p.job ? tausch(p.job, `steht auf Platz ${i + 1}`) : taste(`data-a="schieben" data-z="${i}"`, `Auf Platz ${i + 1}`, `${BUEHNEN[p.buehne].name}, ${dauert}`)); });
    if (pl >= 0) g.hofJobs.forEach((id) => l.push(tausch(id, 'steht am Hof')));
    return l.length ? `${pl < 0 ? '<b>In die Werkstatt holen</b>' : ''}${fest ? `<p class="leise">Das Auto ${fest}.</p>` : ''}<div class="reihe" ${pl < 0 ? 'style="margin-top:8px"' : ''}>${l.join('')}</div>` : '';
  }
  const nebenbei = (m, j) => `<b>Nebenbei aufgefallen:</b> ${esc(m.sagt)}<br><b>${j.kunde} am Telefon:</b> „${m.antwort}“`;
  /** Ist gerade etwas aufgefallen, von dem der Kunde nichts gesagt hat? */
  function vorzeigen(j) { const l = S.aufgefallen(j); if (l.length) { S.save(); frage(l.map((m) => `<h2>${KLAGEN[m.klage].kurz}</h2><p>${nebenbei(m, j)}</p>`).join(''), [['Notiert', () => alles()]]); } }
  function tAuftrag(j, c) {
    const g = G(), pl = S.platzVon(j), h = S.horstWar(j), wart = g.bestell.filter((b) => b.job === j.id), wege = rangieren(j);
    return `<div class="seite"><div class="zettel"><b>${j.kunde}:</b> „${erzaehlt(j)}“</div>${(j.mehr || []).filter((m) => m.bekannt).map((m) => `<div class="zettel">${nebenbei(m, j)}</div>`).join('')}${pl < 0 && wege ? `<p>Das Auto steht am Hof. Zum Arbeiten muss es auf einen Platz.</p><div class="karte">${wege}</div>` : ''}
<div class="karte"><div style="display:flex;justify-content:space-between"><b>${stand(j)}</b>${frist(j)}</div>${wart.map((b) => `<p class="leise">${b.name.split(' (')[0]}: ${b.da ? 'da' : `kommt ${S.tagname(b.tag)}, Tag ${b.tag}`}</p>`).join('')}</div>
${pl < 0 && j.probe ? '' : `<details><summary>${pl < 0 ? 'Zurückgeben' : j.probe ? 'Umparken' : 'Umparken oder zurückgeben'}</summary>${pl < 0 ? '' : wege}${j.probe ? '' : '<div class="reihe"><button class="knopf hell breit" data-a="abbrechen">Auto zurückgeben<small>wenn du es nicht schaffst</small></button></div>'}</details>`}${schein(j, c)}
<div class="karte ware"><b>Horst anrufen</b><span class="leise">${['Gibt dir einen Denkanstoß.', 'Sagt dir, worauf du schauen sollst.', 'Verrät dir, was er tauschen würde.', 'Hat schon alles gesagt.'][Math.min(3, h)]}</span><div class="reihe"><button class="knopf hell" data-a="horst" ${h > 2 ? 'disabled' : ''}>${[12, 25, 45, 0][Math.min(3, h)]} €</button></div></div>
${S.bekannte(j).map((v) => `<details><summary>Werkstattbuch: ${KLAGEN[v.klage].kurz}</summary><p>${KLAGEN[v.klage].buch}</p></details>`).join('')}</div>`;
  }
  /** Hinein braucht manches Teil ein anderes Werkzeug als heraus: abziehen, aber warm aufschieben. Leer heißt, dass es dafür keines braucht. */
  const amAuto = (v, c = CARS[J().car]) => (typeof v === 'function' ? v(c) : v), // manches Feld am Teil hängt vom Auto ab. Im Shop ist oft keines offen, dort kommt es als c mit
    zumEinbau = (p) => { const rein = amAuto(p.toolrein); return rein === undefined ? amAuto(p.tool) : rein; };
  const wzInfo = (id) => (id ? `<span class="wz ${S.hat(id) ? '' : 'fehlt'}">${TOOLS[id].name}${S.hat(id) ? '' : ' fehlt'}</span>` : '');
  function tPruefen(j, c) {
    const P = S.bekannte(j), da = new Set();
    const karte = (id, v) => { const p = PROBEN[id], r = j.tests[id], h = S.hindernis(id, j); return `<div class="probe"><span class="n">${S.text(p.name, v)}</span><button class="knopf ${r ? 'hell' : ''}" data-a="pruefe" data-id="${id}" ${h ? 'disabled' : ''}>${r ? 'Nochmal' : `${p.min} min`}</button><span>${wzInfo(p.tool)}</span>${h && !r ? `<span class="s">${h}</span>` : ''}${r ? `<span class="w">${esc(r.t)}</span>${r.d && p.blatt ? `<div class="messblatt">${p.blatt(r.d, c, j)}</div>` : `<span class="s">Normal wäre: ${S.text(p.soll, v)}</span>`}` : ''}</div>`; };
    // Bei mehreren Fehlern nach Beschwerde sortiert. Eine Prüfung, die zu beiden gehört, steht nur einmal da. Was gerade nicht geht, rutscht nach unten.
    const gruppe = (v) => { const l = S.probenVon(v.klage, c), schon = l.filter((id) => da.has(id)), neu = l.filter((id) => !da.has(id)); neu.forEach((id) => da.add(id)); const zu = neu.filter((id) => !j.tests[id] && S.hindernis(id, j)); return `${P.length > 1 ? `<h3>${KLAGEN[v.klage].kurz}</h3>` : ''}${[...neu.filter((id) => !zu.includes(id)), ...zu].map((id) => karte(id, v)).join('')}${schon.length ? `<p class="leise">Steht schon weiter oben: ${S.aufzaehlen(schon.map((id) => S.text(PROBEN[id].name, v)))}.</p>` : ''}`; };
    return `<div class="seite"><p class="leise">Jede Prüfung kostet Zeit. Überleg, was sie ausschließt, bevor du loslegst.</p>${G().einfuehrung ? '' : karte('rundgang', j)}${P.map(gruppe).join('')}</div>`;
  }

  // ---------- Zerlegen ----------
  /** Baugruppen an diesem Auto. Was in einem ausgebauten Teil steckt, gibt es erst, wenn es auf der Werkbank liegt (offen). Manche kommen nur in einem ganzen Bild vor (bild). */
  const gruppen = (j) => Object.keys(SCENES).filter((s) => !SCENES[s].bild && SCENES[s].wenn(CARS[j.car]) && (!SCENES[s].offen || SCENES[s].offen(j)));
  function tZerlegen(j, c) {
    const gr = gruppen(j), raum = Karte.GANZ[st.grp]; if (!raum && !gr.includes(st.grp)) st.grp = null;
    if (S.platzVon(j) < 0) return `<div class="seite"><p>Das Auto steht am Hof. Zum Schrauben muss es auf einen Arbeitsplatz.</p><div class="karte">${rangieren(j)}</div></div>`;
    if (j.helfer) return `<div class="seite"><p>${stand(j)}. Kümmere dich inzwischen um ein anderes Auto.</p></div>`;
    const bank = `<div class="ablage">${j.raus.length ? bankteile(j).map((k) => { const p = teil(k), f = S.sippe(k), an = f ? S.sippe(st.wahl || '') === f && j.raus.includes(st.wahl) && inHand(st.wahl) === k : st.wahl === k; return `<button data-a="ablage" data-k="${k}" class="${an ? 'an' : ''} ${(f ? j.neu[k] : S.vorrat(k, j).length) ? 'neu' : ''}" aria-label="${f ? S.stueckname(k, j) : S.teilname(k, j)}"><svg viewBox="0 0 360 400">${p.d(c, f ? { ...j, raus: [...j.raus, k] } : j)}</svg></button>`; }).join('') : '<span class="leise">Ausgebaute Teile landen hier auf der Werkbank.</span>'}</div>`;
    if (!st.grp) return Karte.ganz(j, c, gr, j.raus.length ? bank : '');
    const sc = SCENES[st.grp], auf = st.auf || [], werk = `class="werk ${auf[0] || ''}" style="${auf[0] ? `--ox:${auf[1]}%;--oy:${auf[2]}%;` : ''}${sc && sc.karo ? `background:${Karo.grundfarbe(c, st.grp === 'karov')}` : ''}"`; st.auf = null;
    if (raum) return `<div class="zerlegen">${st.grp === 'blech' ? '' : Karte.leiste(j, c, gr, st.grp)}<div ${werk}>${raum.bild(j, c, gr, st.info, st.wahl, st.modus)}</div>${bank}<div class="teilpanel">${panel(j)}</div></div>`;
    const ts = teile(st.grp, c, j), m = st.modus;
    const mal = ts.map((p) => { const k = `${st.grp}.${p.id}`, w = j.raus.includes(k) && !(m && m.typ === 'rein' && m.key === k); return `${schicht(st.grp, p.id, c, j)}${Fest.flaechen(st.grp, c, j, p.id, st.info)}<g class="t ${w ? 'weg' : ''} ${st.wahl === k ? `wahl ${S.sippe(k) ? 'ziel' : ''}` : ''} ${st.eben === k ? 'rein' : ''}" data-a="teil" data-k="${k}" ${w ? '' : `role="button" aria-label="${S.teilname(k, j)}"`}>${p.d(c, j)}</g>`; }).join('');
    st.eben = null;
    return `<div class="zerlegen">${Karte.leiste(j, c, gr, st.grp, merk().her)}
<div ${werk}><svg viewBox="0 0 360 400">${sc.bg(c, j)}${Fest.flaechen(st.grp, c, j, '', st.info)}${mal}</svg></div>
${bank}
<div class="teilpanel">${panel(j)}</div></div>`;
  }
  /** Was auf der Werkbank liegt. Gleiche Teile heißen nach dem Platz, von dem sie kommen. */
  const bankteile = (j) => { const n = {}; return j.raus.map((k) => { const f = S.sippe(k); if (!f) return k; n[f] = (n[f] || 0) + 1; return S.lose(f, j)[n[f] - 1]; }); };
  /** Welches der gleichen Teile hält man gerade in der Hand? */
  const inHand = (k) => { const f = S.sippe(k); return !f ? k : S.lose(f, J()).includes(st.hand) && S.gleich(st.hand, k, J()) ? st.hand : S.handteil(k, J()); };
  /** Einfüllen geht erst, wenn unten wieder alles zu ist */
  const einfuellen = (a, j, text = `${LN[a]} einfüllen`) => `<button class="knopf" data-a="fuellen" data-id="${a}" ${j.raus.some((k) => amAuto(teil(k).nass) === a) ? 'disabled' : ''}>${text}</button>`;
  /** Baugruppen, die im ganzen Bild keinen eigenen Platz haben: Der Kurbeltrieb steckt mitten im Motor */
  function tiefer(j) { const l = Karte.orte(CARS[j.car]).filter(([o]) => Karte.HEIM[o] === st.grp).flatMap((q) => q[2]).filter((s) => gruppen(j).includes(s) && !SCENES[s].bank); return l.length ? `<div class="reihe tiefer">${l.map((s) => `<button class="knopf hell" data-a="grp" data-id="${s}">${amAuto(SCENES[s].name)}</button>`).join('')}</div>` : ''; }
  function panel(j) {
    const m = st.modus, k = st.wahl;
    if (m) { setTimeout(hilfe, 0); return `<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><h3>${S.teilname(m.key, j)}</h3><span class="wz" id="rest"></span></div><p id="mhilf"></p><div class="reihe"><button class="knopf hell" data-a="modusweg">Abbrechen</button></div>`; }
    const routine = j.raus.length > 1 && !S.lackOffen(j) && (G().tools.includes('akkudreh') || (G().tools.includes('dreh') && G().tools.includes('akku'))), hf = j.raus.length ? S.helferFuer(j) : [];
    const zus = `<div class="reihe">${routine ? `<button class="knopf hell breit" data-a="routine">Alles einbauen<small>Routine, ${zahl(Math.round(S.reinDauer(j) / 6) / 10)} Std.</small></button>` : ''}${hf.map((h) => `<button class="knopf hell breit" data-a="helfer" data-id="${h}">${LEUTE[h].name} baut zusammen</button>`).join('')}</div>`.replace('<div class="reihe"></div>', '');
    const raum = Karte.GANZ[st.grp];
    if (raum && !(k && SCENES[k.split('.')[0]].bild === st.grp)) { const c = CARS[j.car], i = st.info && raum.sagt(st.info, c); return i ? `<h3>${i[0]}</h3><p>${i[1]}</p>${st.info === 'oelstutzen' && j.leer.oel ? `<div class="reihe">${einfuellen('oel', j)}</div>` : ''}${zus}` : `<p class="leise">${raum.hinweis(c)} Tipp an, was du zerlegen oder dir genauer ansehen willst.</p>${tiefer(j)}${zus}`; }
    const sz = SCENES[st.grp], kn = sz && sz.knopf && sz.knopf(j), extra = kn ? `<button class="knopf hell klein" data-a="${kn[0]}"${kn[2] ? ` data-id="${kn[2]}"` : ''}>${kn[1]}</button>` : ''; // gehört zur ganzen Baugruppe, steht darum oben neben dem Namen
    const fest = !k && st.info && Fest.sagt(st.info, CARS[j.car]); if (fest) return `<div class="titelzeile"><h3>${fest[0]}</h3>${extra}</div><p>${fest[1]}</p>${zus}`;
    if (!k) { const co = coach(true); return co ? horstSagt(co, 'klein') : `<div class="titelzeile"><p class="leise">Tipp ein Teil an, um es auszubauen oder genauer anzusehen.</p>${extra}</div>${zus}`; }
    const lackt = Karo.lackierbar(k, CARS[j.car]), offen = lackt && Lack.roh(k, j);
    const p = teil(k), raus = j.raus.includes(k), sp = S.sperre(k, j), dv = raus ? S.davor(k, j) : [], tauschbar = raus && p.gruppen && !sp.length && S.vorrat(k, j).length && !S.davor(k, j, true).length, // ein ganzes neues Getriebe geht auch hinein, wenn das alte zerlegt daliegt
      f = S.sippe(k), stk = !f ? k : raus ? inHand(k) : S.stueck(k, j), hinten = raus && /^(rad|hachse)\.rad$/.test(k) ? S.hintermRad(j, k) : [], nm = S.nm(k, j), vor = S.vorrat(k, j), plaetze = f ? Zylinder.anzahl(f, CARS[j.car]) : 0;
    const hinweis = typeof p.hinweis === 'function' ? p.hinweis(CARS[j.car]) : p.hinweis; // manche Teile haben nur bei einzelnen Autos einen
    const info = `<div class="titelzeile"><h3>${f && raus ? S.stueckname(stk, j) : S.teilname(k, j)}</h3>${nm ? `<span class="wz zahl">${zahl(nm)} Nm${S.winkel(k, j) ? S.winkel(k, j).map((w) => ` + ${w}°`).join('') : ''}</span>` : ''}${extra}</div>${stk !== k && !raus ? `<p>Hier sitzt jetzt: ${S.stueckname(stk, j)}.</p>` : ''}${j.blick[stk] ? `<p>${esc(j.blick[stk])}</p>` : ''}${f && raus ? `<div class="plaetze${plaetze > 6 ? ' viele' : ''}"><span class="leise">${/modul/.test(f) || CARS[j.car].wankel ? 'Auf Platz' : 'Auf Zylinder'}</span>${Zylinder.bis(plaetze).filter((i) => S.gleich(f + i, k, j)).map((i) => `<button data-a="ziel" data-k="${f}${i}" class="${k === f + i ? 'an' : ''}" ${j.raus.includes(f + i) ? '' : 'disabled'}>${CARS[j.car].wankel ? Wankel.platz(f + i).split(' ').pop() : i}</button>`).join('')}</div>` : ''}${hinweis ? `<p class="leise">${hinweis}</p>` : ''}${wzInfo(raus ? zumEinbau(p) : amAuto(p.tool))}`;
    const ta = S.arbeit(k, j), tun = ta && (raus || !ta.lose) ? `<button class="knopf hell" data-a="tun" data-k="${k}">${ta.label}<small>${ta.min} min</small></button>` : '', frei = ta && (ta.immer || ta.id === 'einstellen'); // die Spur stellt man am stehenden Auto ein, da stört das Rad nur beim Ausbauen
    const bleibt = typeof p.bleibt === 'function' ? p.bleibt(CARS[j.car], j) : p.bleibt; // den Zündverteiler lässt der Golf stecken, beim Käfer geht das Gehäuse erst ohne ihn auf
    const platz = !lackt ? '' : raus ? `<button class="knopf gelb ${tun ? 'breit' : 'ganz'}" data-a="lackplatz" data-k="${k}">${tun ? 'Lackplatz' : 'Zum Lackplatz'}<small>${offen ? 'noch nicht fertig' : tun ? 'ausbeulen, spritzen' : 'ausbeulen, schleifen, spritzen'}</small></button>` : `<button class="knopf hell ${bleibt ? 'breit' : ''}" data-a="lackplatz" data-k="${k}">Lackplatz<small>${offen ? 'nicht fertig' : p.bleibt ? 'ausbeulen, schleifen, spritzen' : 'am Auto'}</small></button>`;
    if (sp.length && !raus) return `${info}<p>${frei ? 'Zum Ausbauen ist noch im Weg' : 'Da kommst du noch nicht hin. Im Weg'}: <b>${S.nenne(sp, j)}</b>.</p>${platz || frei ? `<div class="reihe">${frei ? tun : ''}${platz}</div>` : ''}`;
    const alle = [`<button class="knopf hell" data-a="ansehen" data-k="${k}">Ansehen</button>`];
    if (platz && !raus) alle.push(platz); // die kurzen Knöpfe zuerst, dann passen sie in eine Zeile
    if (tun) alle.push(tun);
    if (bleibt) return `${info}<div class="reihe">${alle.join('')}</div>${zus}`;
    if (!raus) alle.unshift(`<button class="knopf breit" data-a="ausbauen" data-k="${k}">${p.worte ? p.worte[0] : 'Ausbauen'}<small>${S.dauer(k, j)} min</small></button>`);
    else {
      if (p.gruppen || p.bank) { const bank = [...(p.gruppen || []), p.bank].find((s) => gruppen(j).includes(s)); if (bank) alle.unshift(`<button class="knopf hell breit" data-a="grp" data-id="${bank}">Zerlegen<small>zur Werkbank</small></button>`); }
      if ((sp.length || dv.length) && !tauschbar) return `${info}<p>${sp.length ? 'Zum Einbauen ist im Weg' : 'Vorher muss wieder rein'}: <b>${S.nenne(sp.length ? sp : dv, j)}</b>.</p><div class="reihe">${alle.join('')}</div>`;
      vor.forEach((b) => alle.unshift(`<button class="knopf gelb breit" data-a="einbauen" data-k="${k}" data-b="${b.id}">${lackt ? 'Neuteil auspacken' : 'Neues einbauen'}<small>${{ oe: 'Original', marke: 'Marken-Nachbau', billig: 'Billigteil' }[b.art]}</small></button>`));
      if (p.kreis) alle.unshift(`<button class="knopf gelb breit" data-a="sicherung" data-k="${k}">Neue Sicherung</button>`);
      if (!dv.length) alle.unshift(`<button class="knopf ${vor.length || offen || p.kreis ? 'hell' : ''} breit" data-a="einbauen" data-k="${k}">${p.kreis ? 'Wieder stecken' : f ? 'Einbauen' : p.worte ? p.worte[1] : vor.length && !j.neu[k] && !lackt ? 'Altes einbauen' : 'Wieder einbauen'}</button>`);
    }
    return `${info}${hinten.length ? `<p class="leise">Dahinter fehlt noch: ${S.nenne(hinten, j)}. ${hinten.every(S.egal) ? 'Fahren kann er auch so.' : 'Zum Schieben reicht das, fahren darf er so nicht.'}</p>` : ''}<div class="reihe">${alle.join('')}${raus ? platz : ''}</div>${zus}`;
  }

  /** Lauter gleiche Teile, ein neues: Welches alte wegkommt, kann nur entscheiden, wer den Fehler gesucht hat. */
  function welches(j, weiter) {
    const [f, b] = S.unklar(j), l = S.lose(f, j).filter((s) => S.gleich(s, b.key, j)), n = S.gattung(b.key, j), wo = (s) => (CARS[j.car].wankel ? Wankel.platz(s) : s.slice(-1));
    frage(`<h2>${n}</h2><p>Ein neues Teil liegt bereit. Welches alte ersetzt es?</p>`, [...l.map((s) => [`Das ${j.neu[s] ? 'andere neue' : `von ${wo(s)}`}`, () => { S.ersetze(s, j, b); weiter(); }, 'hell']), ['Zurück', null, 'hell']]);
  }
  /** Werkzeug sicherstellen, sonst kaufen oder leihen. ab() wird bei „Zurück“ gerufen. */
  function mitWerkzeug(id, fn, ab = () => {}) {
    if (!id || S.hat(id)) return fn();
    const t = TOOLS[id], g = G(), mal = (g.leihzahl = g.leihzahl || {})[id] || 0;
    frage(`<h2>${t.name}</h2><p>Das fehlt dir. ${t.text}</p>${mal > 1 ? `<p class="leise">Schon ${mal}-mal geliehen, zusammen ${eur(mal * t.leih)}.</p>` : ''}`, [[`Für heute leihen<small>${eur(t.leih)}</small>`, () => { if (g.geld < t.leih - 1500) { meld('Kein Geld mehr.', 'warn'); return ab(); } g.geld -= t.leih; g.leih[id] = g.tag; g.leihzahl[id] = mal + 1; S.save(); Ton.kasse(); fn(); kopf(); }, 'hell'], [`Kaufen<small>${eur(t.preis)}</small>`, () => { if (g.geld < t.preis) { meld('Dafür reicht das Geld noch nicht.', 'warn'); return ab(); } g.geld -= t.preis; g.tools.push(id); S.save(); Ton.kasse(); fn(); kopf(); }], ['Zurück', ab, 'hell']]);
  }
  /** Verbrauchsmittel nehmen, sonst nachkaufen. */
  function mitStoff(id, fn, ab = () => {}) {
    if (!id || S.nimmStoff(id, 1)) return fn();
    const t = STOFFE[id];
    frage(`<h2>${t.name} fehlt</h2><p>${t.text}</p>`, [[`${t.gebinde > 1 ? `${t.gebinde} ${t.ein}` : { Tuben: 'Eine Tube', Kartuschen: 'Eine Kartusche', 'Stück': 'Ein Stück' }[t.ein] || 'Eine Flasche'} kaufen<small>${eur(t.preis)}</small>`, () => { if (!S.kaufStoff(id)) { meld('Kein Geld mehr.', 'warn'); return ab(); } S.nimmStoff(id, 1); Ton.kasse(); fn(); kopf(); }], ['Zurück', ab, 'hell']]);
  }
  const wach = () => { if (G().zeit >= S.ZU) { meld('Es ist nach 18 Uhr. Mach Feierabend.', 'warn'); return false; } return true; };
  const abbruch = () => { st.modus = null; blatt(); };

  /** Spielt die Handspiele eines Teils der Reihe nach und zählt die Patzer. */
  function spielen(k, liste, weiter, ab = abbruch) {
    const j = J(); let i = 0, f = 0;
    const los = () => {
      if (i >= liste.length) return weiter(f); const [name, o] = liste[i++];
      const start = () => Griff[name]({ key: k, j, c: CARS[j.car], ...o, fertig: (p) => { f += p; los(); }, ab });
      mitWerkzeug(o.tool, () => mitStoff(o.stoff, start, ab), ab);
    };
    los();
  }
  /** Bewertung: null = kein Handspiel. Sauber spart 15 % Zeit, Pfusch kostet zehn Minuten und Sterne. */
  function note(k, f, j) {
    if (f === null) return 1;
    if (f >= 2) { if (!j.mangel.includes(k)) j.mangel.push(k); S.arbeite(10, j); return 1; }
    if (!f) { j.sauber = (j.sauber || 0) + 1; return .85; } return 1;
  }
  /** Reihenfolge der Schrauben: über Kreuz, von innen nach außen, Minuspol zuerst. Gibt einen Einwand zurück oder ''. */
  function regel(p, pk, rein) {
    const n = pk.length, ab = (a, b) => Math.min((a - b + n) % n, (b - a + n) % n), rest = (da) => pk.map((_, x) => x).filter((x) => !da.includes(x));
    if (amAuto(p.folge)) return (i, da) => (i === (rein ? Math.max(...rest(da)) : Math.min(...rest(da))) ? '' : rein ? 'Plus zuerst anklemmen, Minus zuletzt.' : 'Minus zuerst ab! Rutscht der Schlüssel am Plus ab, gibt es sonst einen Kurzschluss über die Karosserie.');
    if (amAuto(p.kreuz) && rein && n >= 4) return (i, da) => { const l = da[da.length - 1]; return l !== undefined && da.length < n - 1 && ab(i, l) <= 1 && rest(da).some((x) => ab(x, l) > 1) ? 'Über Kreuz! Nachbarschrauben ziehen das Teil schief.' : ''; };
    if (amAuto(p.innen)) { const mx = pk.reduce((a, q) => a + q[0], 0) / n, my = pk.reduce((a, q) => a + q[1], 0) / n, r = pk.map((q) => Math.round(Math.hypot(q[0] - mx, q[1] - my) / 50)); return (i, da) => (r[i] === (rein ? Math.min : Math.max)(...rest(da).map((x) => r[x])) ? '' : rein ? 'Von der Mitte nach außen, sonst wölbt sich der Kopf.' : 'Von außen nach innen lösen, sonst verzieht sich der Kopf.'); }
    return null;
  }
  const bild = () => $('.werk svg'), teilEl = (k) => document.querySelector(`.werk [data-k="${k}"]`);
  const restText = (n) => { const e = $('#rest'); if (e) e.textContent = n ? `Noch ${n} ${n === 1 ? 'Schraube' : 'Schrauben'}.` : ''; };

  function ausbauen(k) {
    const j = J(), p = teil(k); if (!wach()) return;
    mitWerkzeug(amAuto(p.tool), () => {
      const pk = S.schrauben(k, j), liste = HAND(k, 'raus', j), art = Griff.werkzeug(S.nm(k, j), /\.rad$/.test(k));
      st.modus = { key: k, typ: 'raus', art: pk.length ? art : 'zug' }; st.wahl = k; blatt();
      const danach = () => (liste.length ? spielen(k, liste, (f) => rausFertig(k, f)) : rausFertig(k, null));
      if (!pk.length) return liste.length ? danach() : Griff.ziehen({ svg: bild(), el: teilEl(k) }, () => rausFertig(k, null, true));
      Griff.schrauben({ svg: bild(), punkte: pk, art, dir: -1, darf: regel(p, pk, false), rost: S.rostet(k, j) ? Math.floor(Math.random() * pk.length) : -1, fest: (weiter) => rost(k, weiter), rest: restText, sag: (t) => meld(t, 'warn') }, danach);
    });
  }
  /** Festgerostete Schraube */
  function rost(k, weiter) {
    const j = J(), g = G(), sp = g.stoff.rost || 0; j.rostfrei = [...(j.rostfrei || []), k];
    const t = [[`Rostlöser${sp ? `<small>10 min, noch ${sp}</small>` : `<small>10 min, kaufen ${STOFFE.rost.preis} €</small>`}`, () => { if (!sp) S.kaufStoff('rost'); S.nimmStoff('rost', 1); S.arbeite(10, j); meld('Zischt, knackt, dreht sich.', 'gut'); kopf(); weiter(); }],
      ['Losbrechen<small>mit Gefühl</small>', () => Griff.losbrechen({ key: k, j, c: CARS[j.car], ab: () => rost(k, weiter), fertig: (f) => { if (f > 1) { S.arbeite(45, j); g.geld -= 12; j.kosten += 12; kopf(); } weiter(); } }), 'hell']];
    if (S.hat('induktion')) t.unshift(['Induktion<small>3 min, glüht</small>', () => { S.arbeite(3, j); Ton.akku(); kopf(); weiter(); }, 'gelb']);
    frage(`<h2>Festgerostet</h2><p>Eine Schraube an „${S.teilname(k, j)}“ rührt sich nicht. ${2026 - j.jahr} Winter hinterlassen Spuren.</p>`, t);
  }
  function rausFertig(k, f, gezogen) {
    const j = J(), min = S.dauer(k, j) * note(k, f, j); st.modus = null; if (!S.arbeite(min, j)) return blatt();
    if (!S.egal(k)) j.probe = false; const el = gezogen ? null : teilEl(k); if (el) { el.classList.add('flug'); Ton.klong(); }
    setTimeout(() => { S.raus(k, j); st.wahl = k; st.hand = S.sippe(k) ? S.lose(S.sippe(k), j).slice(-1)[0] : null; alles(); }, el ? 380 : 60);
  }

  function einbauen(k, bid) {
    const j = J(), p = teil(k), b = bid ? G().bestell.find((x) => x.id === +bid) : null; if (!wach()) return;
    if (b && !b.passt) {
      const f = S.passung(k, j); b.geprueft = true; if (f.grup) j.massBekannt[f.grup] = true; S.arbeite(8, j); Ton.nein(); blatt();
      return frage(`<h2>Passt nicht</h2><p>${f.zeigt === undefined ? `Das Teil ist für die andere Ausführung. Dein Auto braucht: <b>${f.txt[f.richtig]}</b> (${f.art}).` : `Bestellt hast du: <b>${f.txt[b.v]}</b>. Das ist die falsche Größe. ${f.zeigt ? `Dein Auto: ${f.zeigt}.` : 'Welche hineingehört, hast du noch nicht gemessen.'}`}</p><p class="leise">${b.art === 'billig' ? 'Der Billigshop nimmt nichts zurück.' : `Rückgabe bringt ${eur(b.preis * .8)}.`}</p>`, [[b.art === 'billig' ? 'In den Müll' : 'Zurückschicken', () => { S.zurueck(b); alles(); }], ['Behalten', null, 'hell']]);
    }
    if (Karo.lackierbar(k, CARS[j.car])) {
      if (b) { S.tausch(k, j, b); S.arbeite(5, j); Ton.klong(); alles(); meld('Ausgepackt. Neue Teile kommen grundiert, also ab an den Lackplatz.', 'gut'); return Lack.oeffnen(k); }
      if (Lack.nass(k, j)) return meld('Der Lack ist noch weich. Beim Einbauen hast du überall Fingerabdrücke drin.', 'warn');
    }
    const pk = S.schrauben(k, j), art = Griff.werkzeug(S.nm(k, j), /\.rad$/.test(k)), statt = HAND(k, 'statt', j, b), vor = HAND(k, 'vor', j, b);
    const dm = S.hat('akkudreh') && S.nm(k, j); // der Akku-Drehmomentschlüssel dreht ein und zieht gleich fest
    const drehen = (f) => {
      if (!pk.length) return anziehen(k, b, f); st.modus.art = dm ? 'akkudreh' : art; hilfe();
      Griff.schrauben({ svg: bild(), punkte: pk, art: st.modus.art, wert: () => G().dm, dir: 1, darf: regel(p, pk, true), rest: restText, sag: (t) => meld(t, 'warn') }, (w) => (dm ? Griff.akkuUrteil({ name: S.teilname(k, j), soll: dm, werte: w }, () => drehen(f), (u) => anziehen(k, b, f, u)) : anziehen(k, b, f)));
    };
    const setzen = (f) => (statt.length ? spielen(k, statt, (q) => { const e = teilEl(k); if (e) e.classList.remove('schweb'); drehen((f || 0) + q); }) : Griff.legen({ svg: bild(), el: teilEl(k) }, () => drehen(f)));
    const los = () => { st.modus = { key: k, typ: 'rein', art: 'legen', b }; st.wahl = k; blatt(); if (vor.length || statt.length) teilEl(k).classList.add('schweb'); if (!vor.length) return setzen(null); spielen(k, vor, (f) => { teilEl(k).classList.remove('schweb'); setzen(f); }); };
    const sauber = () => mitStoff(/rad\.(belag|scheibe)|kopf\.(kopf|dichtung)|kupplung\.(scheibe|schwung)/.test(k) ? 'reiniger' : null, los);
    mitWerkzeug(zumEinbau(p), sauber);
  }
  function anziehen(k, b, f, akku) {
    const j = J(), nm = S.nm(k, j), p = teil(k), nach = HAND(k, 'nach', j, b);
    const schluss = (u, q) => {
      st.modus = null; if (!S.arbeite(S.reinZeit(k, j) * note(k, q, j), j)) return blatt();
      S.rein(k, j, b, S.sippe(k) ? inHand(k) : undefined); if (u) { j.fest[k] = u === 'fest' ? 'gut' : u; if (u === 'fest') j.mangel.push(k); } st.wahl = null; if (!S.egal(k)) j.probe = false; S.save(); Ton.klick(); alles();
    };
    if (!b && S.drehtDurch(k, j)) { Ton.knarz(); return frage(`<h2>Sie wird nicht fest</h2><p>${S.teilname(k, j)}: Sie dreht und dreht, und der Widerstand wird nicht mehr.</p>`, [['Wieder herausdrehen', abbruch], ['Handfest drinlassen', () => schluss(null, f), 'hell']]); }
    const fertig = (u) => (nach.length ? spielen(k, nach, (q) => schluss(u, (f || 0) + q), () => schluss(u, 2)) : schluss(u, f));
    if (akku && (akku !== 'gut' || !S.winkel(k, j))) return fertig(akku);
    if (nm) Griff.moment({ name: S.teilname(k, j), soll: nm, winkel: S.winkel(k, j), schluessel: S.hat('dreh'), auto: S.hat('akkudreh'), ab: akku ? 1 : 0 }, fertig); else fertig();
  }
  /** Text unter dem Bild, während geschraubt wird */
  function hilfe() {
    const m = st.modus, e = $('#mhilf'); if (!m || !e) return; const h = Griff.HILFE[m.art], p = teil(m.key), r = m.typ === 'rein', folge = amAuto(p.folge), kreuz = amAuto(p.kreuz), innen = amAuto(p.innen);
    if (m.art === 'akkudreh' && !$('#dm')) { e.insertAdjacentHTML('afterend', '<div class="dm" id="dm"></div>'); Griff.stellrad($('#dm')); }
    e.textContent = m.art === 'akkudreh' ? `Vorgabe ${zahl(S.nm(m.key, J()))} Nm. Wert einstellen, ${h[0]}: ${h[2]}.${kreuz ? ' Immer über Kreuz.' : innen ? ' Von der Mitte nach außen.' : ''}` : m.art === 'zug' ? 'Zieh das Teil mit dem Finger aus dem Bild.' : m.art === 'legen' ? 'Schieb das Teil an seinen Platz.' : `${h[0]}: ${h[r ? 2 : 1]}.${folge ? ' Welcher Pol zuerst?' : kreuz && r ? ' Such dir die Schrauben selbst aus, immer über Kreuz.' : innen ? (r ? ' Von der Mitte nach außen.' : ' Von außen nach innen.') : ''}`;
  }

  // ---------- Abschluss ----------
  const LN = { oel: 'Motoröl', atf: 'Getriebeöl', kuehl: 'Kühlmittel', klima: 'Kältemittel', getr: 'Schaltgetriebeöl', achs: 'Achsöl', eoel: 'Öl der Untersetzung', voel: 'Öl vom Verteilergetriebe', servo: 'Öl der Lenkhilfe' };
  function tAbschluss(j) {
    const leer = Object.keys(j.leer), P = S.bekannte(j), lack = P.some(S.istLack), nurLack = P.every(S.istLack), zu = lack ? j.raus : S.fehltZum('fahren', j), weich = Scheibe.klebt(j), ok = !zu.length && !leer.length && !weich, normal = S.erklaerbar(j);
    return `<div class="seite">${j.raus.length ? `<div class="karte"><b>Noch auf der Werkbank</b><p class="leise">${j.raus.map((k) => S.teilname(k, j)).join(', ')}.${zu.length ? '' : ' Fahren geht auch so. Zur Übergabe muss alles wieder dran sein.'}</p></div>` : ''}${leer.map((a) => `<div class="karte ware"><b>${LN[a]} fehlt</b><span class="leise">Ist beim Zerlegen ausgelaufen oder abgesaugt.</span><div class="reihe">${einfuellen(a, j, 'Einfüllen')}</div></div>`).join('')}
${Object.entries(j.fuell).map(([a, x]) => `<div class="karte ware"><b>${LN[a]}</b><span class="leise">${STOFFE[x.stoff].name}, ${a === 'klima' ? `${Math.round(x.menge * 1000)} g` : `${zahl(Math.round(x.menge * 10) / 10)} l`}</span><div class="reihe"><button class="knopf hell" data-a="ablassen" data-id="${a}">Wechseln</button></div></div>`).join('')}
${j.hintenAuf ? `<div class="karte ware"><b>Hinterachse ist verstellt</b><span class="leise">Dort war etwas lose. Die Hinterräder geben vor, wohin das Auto fährt, und vorn misst man gegen diese Richtung.</span><div class="reihe"><button class="knopf" data-a="hspur" ${S.fehltZum('stehen', j).length ? 'disabled' : ''}>Einstellen</button></div></div>` : ''}${j.spurAuf ? `<div class="karte ware"><b>Spur ist verstellt</b><span class="leise">Nach Arbeiten an der Achse gehört das Auto vermessen, sonst radieren die Reifen.</span><div class="reihe"><button class="knopf" data-a="spur" ${S.fehltZum('stehen', j).length ? 'disabled' : ''}>Einstellen</button></div></div>` : ''}
${weich ? `<div class="karte ware"><b>Scheibenkleber ist noch weich</b><span class="leise">Fahren darf das Auto ab ${Scheibe.bis(j)}.</span></div>` : ''}${j.nivAuf ? `<div class="karte ware"><b>Luftfederung ist nicht eingemessen</b><span class="leise">Sie weiß noch nicht, wie hoch das Heck stehen soll. Links und rechts muss es gleich sein.</span><div class="reihe"><button class="knopf" data-a="niveau" ${S.fehltZum('nivlast', j).length ? 'disabled' : ''}>Einmessen</button></div></div>` : ''}${j.lernAuf ? `<div class="karte ware"><b>Kupplung und Gänge sind nicht angelernt</b><span class="leise">Am Getriebe war etwas offen. Das Steuergerät weiß noch nicht, wo die Kupplung greift und wo die Gänge sitzen.</span><div class="reihe"><button class="knopf" data-a="ganglernen" ${S.fehltZum(CARS[j.car].dsg ? 'dsglernen' : 'ganglernen', j).length || leer.length ? 'disabled' : ''}>Anlernen</button></div></div>` : ''}${j.kamAuf ? `<div class="karte ware"><b>Frontkamera ist nicht eingemessen</b><span class="leise">Sie war abgebaut oder schaut durch eine andere Scheibe. Bis sie wieder weiß, wo geradeaus ist, bleiben die Assistenten aus.</span><div class="reihe"><button class="knopf" data-a="kamera" ${weich || j.raus.includes('glas.kamera') || j.raus.includes('glas.frontscheibe') || S.fehltZum('stehen', j).length ? 'disabled' : ''}>Einmessen</button></div></div>` : ''}<div class="karte"><h3>${nurLack ? 'Endkontrolle' : 'Probefahrt'}</h3><p class="leise" style="margin:4px 0 10px">${nurLack ? 'Auto vors Tor, Lampe flach über den Lack. Hier siehst du, was der Kunde gleich sehen wird.' : `20 Minuten um den Block${lack ? ', danach die Lampe flach über den Lack' : ''}. Hier zeigt sich, ${P.length > 1 ? 'was schon weg ist und was noch nicht' : 'ob du die Ursache erwischt hast'}.`}</p>${j.fahrt ? `<p class="probe" style="display:block;margin-bottom:10px">${esc(j.fahrt)}</p>` : ''}<button class="knopf breit ${j.probe ? 'hell' : ''}" data-a="fahrt" ${ok ? '' : 'disabled'}>${nurLack ? 'Genau hinschauen' : j.probe ? 'Noch einmal fahren' : 'Losfahren'}</button></div>
${normal === null || j.probe ? '' : `<div class="karte"><h3>Nichts kaputt?</h3><p class="leise" style="margin:4px 0 10px">Manches klingt schlimm und gehört trotzdem so. Dann musst du es dem Kunden erklären können.</p><button class="knopf breit hell" data-a="normal" ${normal ? 'disabled' : ''}>Dem Kunden erklären</button>${normal ? `<p class="leise" style="margin:8px 0 0">${normal}</p>` : ''}</div>`}
${j.probe && !j.raus.length ? '<button class="knopf gelb" data-a="uebergabe">Auto übergeben und kassieren</button>' : j.offen && !j.raus.length && !leer.length ? `<button class="knopf hell" data-a="teilweise">So übergeben<small>${S.aufzaehlen(j.offen.map((k) => `„${KLAGEN[k].kurz}“`))} bleibt offen</small></button>` : ''}<div class="karte"><b>Bisher</b><p class="leise">${zahl(Math.round(j.min / 6) / 10)} ${Math.round(j.min / 6) === 10 ? 'Stunde' : 'Stunden'} gearbeitet, ${eur(j.kosten)} für Teile ausgegeben. Bezahlt werden nur Teile, die nötig waren.</p></div></div>`;
  }
  function uebergabe() {
    const j = J(), c = CARS[j.car], lackt = S.bekannte(j).every(S.istLack), schief = j.schief, r = S.uebergabe(j); Ton.fertig(); setTimeout(Ton.kasse, 500);
    const lob = r.gesund ? (schief ? 'Hm. Na, wenn Sie das sagen.' : r.spaet ? 'Und dafür hat das so lang gedauert? Na, Hauptsache, es fehlt ihm nichts.' : 'Da fällt mir ein Stein vom Herzen. Und danke, dass Sie mir nichts verkauft haben!') : r.offen.length ? 'Na, immerhin. Mit dem Rest gehe ich woandershin.' : r.makel.length ? `Hm. ${r.makel[0]}. Das sehe ich schon.` : r.sterne >= 5 && lackt ? 'Wo war das gleich noch mal? Ich finde es nicht mehr!' : r.fund && r.sterne >= 4 ? 'Danke! Und gut, dass Ihnen das andere auch noch aufgefallen ist.' : r.sterne >= 5 ? 'Danke, der läuft ja besser als vorher!' : r.sterne >= 4 ? 'Passt, danke. Bis zum nächsten Mal.' : r.sterne >= 3 ? 'Na ja. Hat ganz schön gedauert.' : 'Beim nächsten Mal gehe ich woandershin.';
    blattZu(); st.seite = 'halle'; alles();
    frage(`<h2>${c.marke} ${c.name} ${r.offen.length ? 'fährt vom Hof' : 'ist fertig'}</h2><div class="sterne" aria-label="${r.sterne} von 5 Sternen">${'★'.repeat(Math.floor(r.sterne))}${r.sterne % 1 ? '½' : ''}<span style="opacity:.25">${'★'.repeat(5 - Math.ceil(r.sterne))}</span></div><p>${j.kunde}: „${lob}“</p><div class="posten">${r.zeilen.map((z) => `<span>${z[0]}</span><b>${eur(z[1])}</b>`).join('')}<span class="sum">Summe</span><b class="sum">${eur(r.summe)}</b></div>${r.at ? '<p class="leise">Ein ganzes neues Getriebe hilft natürlich auch. Der Kunde zahlt aber nur, was die Reparatur gekostet hätte.</p>' : ''}${r.extra.length ? `<p class="leise">Selbst bezahlt, weil unnötig: ${r.extra.map((k) => (S.sippe(k) ? S.gattung(k, j) : S.teilname(k, j))).join(', ')}.</p>` : ''}${r.stark ? '<p class="leise">Im Kasten steckt eine Sicherung, die stärker ist, als der Plan erlaubt. Beim nächsten Kurzschluss brennt das Kabel statt der Sicherung.</p>' : ''}${r.umsonst ? '<p class="leise">Das Lackmaterial zahlst du selbst. Hier wäre es ohne neue Farbe gegangen.</p>' : ''}${r.vermerkt.length ? `<p class="leise">Auf der Rechnung vermerkt, aber nicht gemacht: ${S.aufzaehlen(r.vermerkt.map((k) => `„${k}“`))}.</p>` : ''}${r.lehre.map((l) => `<div class="lehre"><h3>${r.lehre.length > 1 || !r.ganz ? l.kurz : 'Was dahintersteckte'}</h3><p>${l.text}</p></div>`).join('')}${r.halb ? '<p>Der Kunde ist zufrieden. Du hast trotzdem ein komisches Gefühl.</p>' : ''}${r.stufe ? `<p><b>Du bist jetzt ${r.stufe.name}!</b> Schwierigere Fälle kommen, und du verlangst ${r.stufe.satz} € pro Stunde.</p>` : ''}`, [['Weiter', () => alles()], ...zumTor().map(([t, f]) => [t, f, 'hell'])]);
  }

  // ---------- Shop ----------
  const MITTEL = [['Motoröl', ['oel']], ['Getriebe- und Achsöl', ['atf', 'getr', 'achs', 'eoel']], ['Kühlung & Klima', ['kuehl', 'wasser', 'klima']], ['Werkstatt', ['dose']], ['Lackieren', ['lack']]];
  const ware = ([id, s]) => `<div class="karte ware"><b>${s.name}</b><span class="leise">${s.text} Im Regal: ${zahl(G().stoff[id] || 0)} ${s.ein}.</span><div class="reihe"><button class="knopf hell" data-a="stoff" data-id="${id}">${s.gebinde} ${s.ein}<small>${s.preis} €</small></button></div></div>`;
  /** Der Shop läuft als eigene Seite und als Reiter im Auftrag. fest = im Auftrag, das Auto steht schon fest */
  function shop(b = $('#buehne'), fest = false) {
    const g = G(), jobs = Object.values(g.jobs); if (fest) st.shopJob = st.job;
    const kopfz = `<div class="reiter ${fest ? 'klein' : ''}">${[['teile', 'Autoteile'], ['stoffe', 'Öl & Mittel'], ['lager', 'Bestellungen']].map(([id, t]) => `<button data-a="shoptab" data-id="${id}" class="${st.shop === id ? 'an' : ''} ${id === 'lager' && g.bestell.some((x) => x.da) ? 'punkt' : ''}">${t}</button>`).join('')}</div>`;
    if (st.shop === 'stoffe') { b.innerHTML = `${kopfz}<div class="seite"><p class="leise">Was ins Auto gehört, steht im Fahrzeugschein. Falsches Öl merkt man erst später.</p>${MITTEL.map(([t, l]) => `<h3>${t}</h3>${Object.entries(STOFFE).filter(([, s]) => l.includes(s.art)).map(ware).join('')}`).join('')}</div>`; return; }
    if (st.shop === 'lager') { b.innerHTML = `${kopfz}<div class="seite">${g.bestell.map((x) => `<div class="karte ware"><b>${x.name}</b><span class="leise">${x.shop}. ${x.da ? '<span class="hat">Liegt bereit.</span>' : `Kommt ${S.tagname(x.tag)}, Tag ${x.tag}${x.tag === g.tag ? ` um ${S.uhr(x.zeit)}` : ''}.`}</span><div class="reihe">${x.da ? `<button class="knopf hell" data-a="retour" data-id="${x.id}">${x.art === 'billig' ? 'Wegwerfen' : `Zurück ${eur(x.preis * .8)}`}</button>` : S.stornierbar(x) ? `<button class="knopf hell" data-a="storno" data-id="${x.id}">Stornieren ${eur(x.preis + (x.versand || 0))}</button>` : ''}</div></div>`).join('') || '<p class="leise">Nichts bestellt.</p>'}</div>`; return; }
    if (!jobs.length) { b.innerHTML = `${kopfz}<div class="seite"><p class="leise">Ohne Auto in der Werkstatt weiß der Shop nicht, was passen soll. Nimm zuerst einen Auftrag an.</p></div>`; return; }
    if (!g.jobs[st.shopJob]) st.shopJob = jobs[0].id; const j = g.jobs[st.shopJob], c = CARS[j.car];
    b.innerHTML = `${kopfz}<div class="seite">${fest ? '' : `<label class="voll"><span class="leise">Teile für</span><select id="shopjob">${jobs.map((x) => `<option value="${x.id}" ${x.id === j.id ? 'selected' : ''}>${CARS[x.car].marke} ${CARS[x.car].name}</option>`).join('')}</select></label>`}<div class="suche voll"><input id="suche" type="search" placeholder="Was brauchst du?" value="${esc(st.suche)}" autocomplete="off" enterkeyhint="search"></div><div id="treffer" class="voll" style="display:grid;gap:10px"></div></div>`;
    if (!fest) $('#shopjob').onchange = (e) => { st.shopJob = +e.target.value; st.offen = null; shop(); };
    $('#suche').oninput = (e) => { st.suche = e.target.value; st.offen = null; treffer(j, c); };
    treffer(j, c);
  }
  const norm = Buch.norm;
  /** Wie gut passt ein Name zum Suchwort? Am Anfang oder Ende eines Wortes zählt mehr als mittendrin, sonst käme bei „Belag“ zuerst das Getriebelager. */
  const treffsicher = (name, q) => { const n = norm(name), w = q.split(/\s+/).join('|'); return new RegExp(`(^| )(${w})|(${w})(e|en|n|er|s)?( |$)`).test(n) ? 2 : new RegExp(w).test(n) ? 1 : 0; };
  const AUCH = {
    'strom.kappe': 'lampendeckel scheinwerferdeckel verschlusskappe scheinwerferkappe', 'strom.belueft': 'entlueftung lueftungswinkel scheinwerferbelueftung', 'luft.umluft': 'umluftmotor klappenmotor lueftungsklappe', 'tuerin.dichtung': 'tuergummi dichtgummi',
    'kette.roehrchen': 'oelleitung oelrohr leitung spanner', 'rad.stellmutter': 'achsmutter radlagermutter kronenmutter radmutter',
    'vtg.kette': 'steuerkette antriebskette allradkette', 'vtg.planet': 'untersetzung reduktion', 'vtg.muffe': 'schaltmuffe sperre allrad', 'vtg.gabel': 'untersetzung schaltklaue', 'vtg.sgabel': 'schaltklaue sperre allrad', 'vtg.pads': 'gleitschuhe kunststoff', 'vtg.lager': 'kugellager', 'vtg.diff': 'zentraldifferential ausgleichsgetriebe', 'vtg.oring': 'dichtring', 'vtg.pumpe': 'getriebeoelpumpe', 'vtg.schalter': 'kontrollampe geber', 'vtg.stecker': 'kabel steckverbinder',
    'vtg.geber': 'tachogeber tachoantrieb sensor speedometer', 'vtg.rasten': 'rastkugel rastfeder arretierung', 'vtg.vring': 'simmerring wellendichtring', 'vtg.hring': 'simmerring wellendichtring', 'vtg.hebel': 'schalthebel sperrhebel', 'strang.vhalter': 'gummilager aufhaengung', 'strang.gummik': 'hardyscheibe gelenkscheibe gummigelenk',
    'schiebe.unten': 'laufrolle rollenschlitten tuerrolle schiebetuer', 'schiebe.mitte': 'laufrolle rollenschlitten tuerrolle schiebetuer', 'schiebe.oben': 'laufrolle tuerrolle schiebetuer', 'schiebe.schiene': 'fuehrungsschiene schiebetuer zahnstange', 'schiebe.mschiene': 'fuehrungsschiene schiebetuer', 'schiebe.falle': 'tuerschloss drehfalle zuziehhilfe schiebetuer', 'schiebe.schloss': 'tuerschloss fernbetaetigung stellmotor zentralverriegelung schiebetuer',
    'schiebe.seil': 'bowdenzug seilzug schiebetuer', 'schiebe.aseil': 'bowdenzug seilzug schiebetuer', 'schiebe.hseil': 'bowdenzug seilzug schiebetuer', 'schiebe.aussen': 'aussengriff schiebetuer', 'schiebe.innen': 'innengriff schiebetuer', 'schiebe.dicht': 'tuergummi tuerdichtung', 'schiebe.buegel': 'schliesskeil schiebetuer', 'schiebe.zapfen': 'zentrierzapfen schiebetuer', 'schiebe.kontakt': 'tuerkontakt schiebetuer', 'schiebe.strang': 'kabelbaum kabelsatz schiebetuer',
    'schiebe.geraet': 'tuersteuergeraet modul schiebetuer', 'schiebe.motor': 'tuermotor stellmotor schiebetuer', 'schiebe.welle': 'antriebswelle schiebetuer', 'schiebe.tank': 'tankdeckel tankklappe riegel schiebetuer', 'schiebe.haken': 'fanghaken feststeller schiebetuer',
    'kopf.vakuum': 'vakuumpumpe bremskraftverstaerker servopumpe bremse', 'kopf.vvt': 'magnetventil steuerventil nockenwellensteller phasensteller vvt oelsteuerventil', 'oel.magnet': 'magnetventil oeldruckregler oeldruckventil oeldruck',
    'oel.sechskant': 'sechskant antriebswelle oelpumpenwelle steckwelle', 'oel.ausgleich': 'ausgleichswellenmodul ausgleichswelle oelpumpe', 'lenkung.elv': 'elv lenkradschloss lenkschloss lenkradsperre wegfahrsperre zuendschloss',
    'kupplung.mecha': 'steuergeraet dsg ventilblock schieberkasten getriebesteuergeraet', 'kupplung.n215': 'magnetventil dsg ventil mechatronik', 'kupplung.n216': 'magnetventil dsg ventil mechatronik', 'kupplung.dgeber': 'temperaturgeber temperatursensor drehzahlsensor fuehler dsg g182', 'kupplung.mdeckel': 'dsg dichtung getriebedeckel mechatronikdeckel', 'kupplung.dkuehler': 'oelkuehler getriebeoelkuehler waermetauscher dsg', 'kupplung.dfilter': 'getriebeoelfilter getriebefilter dsg filter', 'kupplung.wseil': 'schaltseil bowdenzug seilzug waehlhebel', 'kupplung.dstecker': 'kabelbaum steckverbinder dsg mechatronik', 'dkupp.dkupplung': 'kupplungspaket lamellen lamellenkupplung dsg kupplung', 'dkupp.kringe': 'dichtringe ringe kolbenring dsg', 'dkupp.pwelle': 'oelpumpenwelle antriebswelle steckwelle dsg', 'dkupp.dring': 'sicherungsring seegerring dsg', 'dkupp.ddeckel': 'dichtdeckel getriebedeckel dsg', 'schalt.wlager': 'getriebelager kugellager waelzlager dsg', 'sich.dsg': 'getriebe',
    'motor.nwventil': 'phasensteller nockenwellensteller ventil variator', 'kupplung.schaltplatte': 'schalthebel schaltbuchsen umlenkhebel schaltung',
    'servo.druck': 'servoleitung druckschlauch hochdruckleitung servolenkung', 'servo.rueck': 'servoleitung ruecklaufleitung oelkuehler servolenkung', 'servo.saug': 'servoschlauch schlauch servolenkung', 'servo.behaelter': 'servobehaelter ausgleichsbehaelter vorratsbehaelter servooel servolenkung', 'servo.rohre': 'servoleitung stahlrohre servolenkung', 'servo.ringe': 'teflonringe dichtsatz reparatursatz lenkventil servolenkung', 'servo.epumpe': 'servopumpe hydraulikpumpe ehps servolenkung',
    'servo.emotor': 'servomotor eps servolenkung', 'servo.geraet': 'steuergeraet eps modul servolenkung', 'servo.moment': 'torque sensor lenkmomentsensor eps servolenkung', 'servo.strom': 'kabelsatz batteriekabel 80a sicherung servolenkung',
    'rad.radlager': 'radlager wellendichtring',     'hachse.stabfeder': 'drehstab torsionsstab federstab hinterachse', 'hachse.achszapfen': 'schwingenzapfen lagerzapfen achsrohr hinterachse', 'motor.agr': 'agr egr abgasrueckfuehrung abgasrueckfuehrungsventil', 'kupplung.rfschalter': 'rueckfahrlichtschalter rueckfahrschalter rueckwaertsgang', 'kupplung.pfanne': 'kugelpfanne schaltgestaenge schaltstange kugelkopf',
    'glas.wpumpe': 'scheibenwaschpumpe wischwasserpumpe spritzwasser waschanlage', 'sich.zschalter': 'zuendschloss zuendschalter lenkschloss', 'sich.puffer': 'anschlag gummi stopfen bremslichtschalter pedalpuffer',
    'abgas.endtopf': 'auspuff endschalldaempfer auspufftopf', 'kupplung.stange': 'druckstift kugelstange', 'kupplung.schaltmotor': 'stellmotor elektromotor', 'kupplung.gpos': 'gangsensor gangpositionsgeber winkelsensor positionssensor', 'kupplung.drehz': 'drehzahlsensor', 'wellen.ritz1': 'zahnrad', 'wellen.ritz2': 'zahnrad', 'wellen.syng': 'schiebemuffe schaltmuffe synchron', 'motor.tle': 'kurbelgehaeuseentlueftung rueckschlagventil tle', 'motor.ukerze1': 'zuendkerze', 'motor.ukerze2': 'zuendkerze', 'motor.ukerze3': 'zuendkerze', 'motor.ukabel': 'zuendleitung kerzenstecker', 'kopf.entl': 'kurbelgehaeuseentlueftung kanal', 'abgas.wdose': 'druckdose wastegate membrandose stelldose', 'abgas.wasser': 'kuehlwasserrohr turbo', 'abgas.schild': 'hitzeschild waermeblech hitzeschutzblech', 'lade.schacht': 'luftfuehrung luftkanal', 'lade.luefter': 'ventilator geblaese', 'lade.tik': 'ansaugschlauch tik', 'lade.taktv': 'magnetventil ladedruckventil n75 umschaltventil', 'lade.tschlauch': 'unterdruckschlauch steuerschlauch', 'lade.druckrohr': 'ladeluftrohr ladeluftschlauch', 'hachse.absring': 'zahnkranz impulsring polrad sensorring', 'rad.absring': 'impulsring polrad sensorring zahnring', 'rad.abs': 'raddrehzahlsensor drehzahlfuehler radsensor impulsgeber', 'rad.abskabel': 'leitungssatz sensorkabel leitung stecker radhaus',
    'hydr.absblock': 'hydraulikblock hydroaggregat hydraulikeinheit esp pumpe', 'hydr.absstg': 'esp abs rechner modul', 'airbag.winkel': 'lenkradsensor drehwinkelsensor esp', 'karoh.prall': 'pralltraeger stossstangentraeger',
    'laden.dose': 'ladebuchse ladeanschluss ladeport typ2 inlet', 'laden.sperre': 'stellmotor ladeverriegelung aktuator', 'laden.kabel': 'typ2 ladeleitung mode 3', 'laden.filter': 'entstoerfilter emv varistor', 'laden.lader': 'onboard charger obc bordlader wandler dcdc', 'laden.klappe': 'ladedeckel tankklappe', 'eantr.motor': 'elektromotor antrieb austauschmotor e-maschine', 'eantr.umr': 'inverter wechselrichter leistungselektronik wandler dcdc', 'eantr.adicht': 'wellendichtring dichtring', 'eantr.oelpumpe': 'getriebeoelpumpe', 'eantr.phasen': 'phasenkabel stromschiene', 'eantr.halter': 'motorlager hydrolager silentblock', 'eantr.pumpe': 'wasserpumpe umwaelzpumpe zusatzwasserpumpe', 'eantr.awelle': 'gelenkwelle halbwelle', 'emotor.rlager': 'rotorlager kugellager motorlager', 'emotor.rotor': 'rotor anker', 'emotor.rdicht': 'wellendichtring simmerring rotor', 'emotor.kohlen': 'kohlebuersten schleifkohlen buersten', 'emotor.lage': 'resolver drehgeber rotorlagegeber positionssensor', 'emotor.zwelle': 'getriebe zahnrad vorgelege lager', 'emotor.ediff': 'ausgleichsgetriebe tellerrad', 'hv.vorlade': 'widerstand precharge', 'hv.schuetz': 'relais hauptrelais schuetz', 'kuehl.komp': 'klimakompressor klima', 'luft.ptc': 'zuheizer heizelement heizung', 'luft.ikond': 'waermepumpe heizung waermetauscher', 'bremsh.scheibe': 'bremsscheibe hinterachse', 'bremsh.belag': 'bremsbelag bremskloetze bremsklotz hinterachse', 'bremsh.sattel': 'bremszange handbremssattel', 'bremsh.traeger': 'bremssatteltraeger halter', 'bremsh.fuehrung': 'gleitbolzen fuehrungshuelse manschette silikonfett reparatursatz', 'bremsh.seil': 'handbremsseil feststellbremse bowdenzug', 'bremsh.backen': 'handbremsbacken feststellbremse bremsbacken', 'bremsh.federn': 'federsatz handbremsbacken nachsteller zubehoer', 'bremsh.blech': 'spritzblech abdeckblech ankerblech', 'bremsh.stifte': 'haltestift kreuzfeder zubehoersatz', 'bremsh.motor': 'epb parkbremse feststellbremse aktuator', 'bremsh.kabel': 'epb parkbremse kabelsatz leitung reparatursatz', 'sich.pschalter': 'parkbremse epb taster knopf', 'sich.pgeraet': 'epb parkbremse steuergeraet', 'bremst.trommel': 'bremstrommel trommelbremse', 'bremst.backen': 'bremsbacken trommelbeläge handbremse bremsschuhe', 'bremst.zylinder': 'radzylinder radbremszylinder', 'bremst.steller': 'nachsteller sternrad exzenter', 'bremst.seil': 'handbremsseil feststellbremse bowdenzug', 'oel.lager': 'lagerschale pleuellager', 'block.hschalen': 'lagerschale kurbelwellenlager axiallager anlaufscheibe drucklager', 'block.welle': 'kurbelwelle', 'pleuel.stange': 'pleuelstange buchse', 'pleuel.kolben': 'kolbensatz uebermass', 'pleuel.ringe': 'oelabstreifring kolbenring', 'pleuel.bolzen': 'seegerring', 'heben.motor': 'austauschmotor at-motor rumpfmotor', 'heben.lager': 'hydrolager motorhalter gummilager', 'block.duesen': 'oelspritzduese kolbenbodenkuehlung', 'kopf.schaft': 'schaftabdichtung ventildichtung', 'oel.pumpe': 'zahnradpumpe', 'fahrwerk.spur': 'lenkung spurstange kugelkopf', 'fahrwerk.oben': 'dreieckslenker lenker', 'fahrwerk.querlenker': 'traggelenk dreieckslenker lenker', 'fahrwerk.zugstrebe': 'lenker fuehrungslenker schubstrebe', 'fahrwerk.federbein': 'stossdaempfer daempfer feder', 'fahrwerk.drehstab': 'feder torsionsstab', 'fahrwerk.koppel': 'pendelstuetze stabilisator', 'fahrwerk.stabilager': 'stabigummi stabilisatorlager gummilager', 'abgas.khalter': 'kruemmerhalter halteblech auspuffhalter', 'hachse.unterlage': 'federgummi federteller federunterlage gummi', 'fahrwerk.antrieb': 'gelenkwelle manschette',
    'lenkung.axial': 'spurstange', 'lenkung.getriebe': 'zahnstange', 'lenkung.balg': 'manschette lenkmanschette', 'lenkung.gelenk': 'lenksaeule', 'lenkung.schub': 'lenkstange', 'lenkung.stange': 'lenkschubstange mittelstange spurstange', 'lenkung.zwischen': 'umlenkhebel lenkhebel buchse gummilager', 'hachse.zug': 'lenker schubstrebe', 'hachse.daempfer': 'federbein daempfer', 'hachse.feder': 'schraubenfeder', 'hachse.lager': 'gummilager silentblock schwingenlager nadellager', 'hachse.balken': 'verbundlenker', 'hachse.spurlenker': 'querlenker exzenter', 'hachse.federlenker': 'querlenker', 'hachse.laengs': 'laengsstrebe', 'hachse.zapfen': 'achsstummel', 'hachse.herz': 'briden buegel', 'hachse.panhard': 'querstab',
    'lade.llk': 'llk intercooler kuehler', 'lade.rohr': 'druckrohr dichtring o ring turborohr', 'lade.fuehler': 'ladedrucksensor drucksensor druckgeber map sensor', 'lade.agrkuehler': 'agr kuehler abgaskuehler abgasrueckfuehrung', 'lade.kuehldose': 'agr bypassklappe membrandose vakuumdose druckdose', 'lade.agr': 'agr abgasrueckfuehrungsventil', 'lade.agrventil': 'agr n18 magnetventil unterdruckventil', 'lade.speicher': 'vakuumspeicher vakuumbehaelter', 'lade.wandler': 'n75 magnetventil ladedruckventil taktventil unterdruckventil', 'lade.dose': 'druckdose wastegate membrandose vakuumdose stelldose', 'lade.schlaeuche': 'vakuumschlauch vakuumschlaeuche silikonschlauch', 'lade.steller': 'stellmotor turbosteller aktuator', 'lade.klappenmotor': 'drallklappenmotor saugrohrklappe aktuator', 'abgas.turbo': 'abgasturbolader', 'abgas.ladeschlauch': 'druckschlauch turboschlauch', 'abgas.dsensor': 'differenzdrucksensor dpf drucksensor', 'abgas.dschlauch': 'differenzdrucksensor dpf', 'raeder.wapu': 'kuehlmittelpumpe', 'raeder.wrad': 'pumpenrad stirnrad', 'raeder.wdeckel': 'verschlussdeckel', 'riemen.kupp2': 'freilauf generatorkupplung', 'riemen.stuetze': 'motorlager pendelstuetze', 'kuehl.unterrohr': 'kuehlwasserleitung standheizung zuheizer',
    'hydro.regler': 'conjoncteur hydraulikregler', 'hydro.speicher': 'druckspeicher speicherkugel federkugel stickstoffkugel', 'hydro.kugelv1': 'druckspeicher stickstoffkugel stossdaempfer daempfer feder', 'hydro.kugelv2': 'druckspeicher stickstoffkugel stossdaempfer daempfer feder', 'hydro.kugelh1': 'druckspeicher stickstoffkugel stossdaempfer daempfer feder', 'hydro.kugelh2': 'druckspeicher stickstoffkugel stossdaempfer daempfer feder', 'hydro.senkkugel': 'druckspeicher federkugel stickstoffkugel', 'hydro.senk': 'absenksperre sperrventil anti sink', 'hydro.korrv': 'hoehenregler hoehenventil niveauregulierung', 'hydro.korrh': 'hoehenregler hoehenventil niveauregulierung', 'hydro.gestaenge': 'gestaenge pendelstange koppelstange kugelpfanne', 'hydro.behaelter': 'ausgleichsbehaelter hydraulikbehaelter oelbehaelter', 'hydro.sieb': 'filter lhm oelfilter', 'hydro.saug': 'ansaugschlauch lhm', 'hydro.ruecklauf': 'leckoelschlauch gummimanschette lhm', 'hydro.rohr': 'hydraulikleitung hochdruckleitung stahlleitung lhm', 'hydro.zurpumpe': 'hydraulikleitung hochdruckleitung lhm',
    'strang.welle': 'gelenkwelle antriebswelle propeller', 'strang.vwelle': 'gelenkwelle antriebswelle', 'strang.zwelle': 'gelenkwelle kardan', 'strang.scheibe': 'hardyscheibe gummischeibe kupplungsscheibe', 'strang.scheibeh': 'hardyscheibe gummischeibe', 'strang.mittellager': 'zwischenlager kardanlager gummilager', 'strang.kreuz': 'kardangelenk nadellager', 'strang.hwelle': 'gelenkwelle halbwelle achswelle manschette', 'strang.ring': 'wellendichtring dichtring', 'strang.ritzelring': 'wellendichtring dichtring triebling', 'strang.aring': 'wellendichtring dichtring', 'strang.diff': 'hinterachsgetriebe hinterachsdifferential achsantrieb', 'strang.dlager': 'silentblock buchse', 'strang.visko': 'viscokupplung zentraldifferential', 'strang.vtg': 'transfer untersetzung', 'strang.vgest': 'buchse schaltstange', 'strang.vstell': 'transfer aktuator', 'strang.uventil': 'solenoid', 'strang.uschlauch': 'vakuumschlauch', 'strang.nabe': 'freilauf vakuumnabe',
    'glas.frontscheibe': 'frontscheibe autoglas', 'glas.blaetter': 'scheibenwischer wischergummi', 'glas.arme': 'scheibenwischer', 'glas.gestaenge': 'scheibenwischer', 'glas.wmotor': 'scheibenwischer', 'glas.sensor': 'lichtsensor', 'glas.kamera': 'spurassistent assistent', 'glas.leiste': 'zierleiste scheibendichtung', 'glas.gummi': 'scheibendichtung', 'glas.windlauf': 'wasserkasten windlauf', 'motor.entl': 'kurbelgehaeuseentlueftung oelabscheider heizung', 'strom.baum': 'kabelstrang leitungssatz', 'motor.zkabel': 'zuendleitung kerzenstecker', 'motor.zspule': 'zuendmodul zuendtrafo zuendleiste', 'motor.vkappe': 'zuendverteiler', 'motor.vlaeufer': 'verteilerlaeufer zuendverteiler', 'motor.vflansch': 'vergaserfuss ansaugflansch', 'motor.saugrohr': 'ansaugbruecke ansaugkruemmer', 'motor.map': 'map sensor druckgeber ladedrucksensor', 'motor.gluehgeraet': 'gluehrelais vorgluehrelais', 'motor.vpumpe': 'vakuumpumpe', 'motor.abstell': 'stoppventil absteller unterdruckdose abschaltdose', 'motor.foerder': 'dieselpumpe vorfoerderpumpe', 'motor.leckoel': 'ruecklaufschlauch dieselschlauch rueckleitung', 'sich.zuendventil': 'zuendanlassschalter magnetventil vakuum', 'motor.nwring': 'o ring nockenwellensensor', 'kopf.stoessel': 'hydrostoessel hydros schlepphebel', 'kopf.vanos': 'nockenwellenverstellung nockenwellenversteller', 'motor.disa': 'disa ansaugklappe drallklappe saugrohrklappe', 'motor.kge': 'kurbelgehaeuseentlueftung oelabscheider zyklonabscheider kge membran', 'motor.mds': 'mds zylinderabschaltung magnetventil', 'kopf.tandem': 'kraftstoffpumpe vakuumpumpe unterdruckpumpe dieselpumpe', 'kopf.pdkabel': 'kabelstrang kabelsatz', ...Object.fromEntries([1, 2, 3, 4].map((n) => [`kopf.pd${n}`, 'pd element pde einspritzduese injektor einspritzelement'])), 'kopf.kipp': 'schlepphebel', 'karo.haube': 'motorhaube kuehlerhaube kofferdeckel', 'karo.klappe': 'heckklappe kofferdeckel kofferraumdeckel hecktuer motordeckel', 'rad.belag': 'bremsklotz bremsbelag', 'rad.scheibe': 'bremse', 'strom.birne': 'birne lampe licht', 'riemen.lima': 'generator', 'kupplung.scheibe': 'kupplungsscheibe druckplatte', 'kupplung.getriebe': 'austauschgetriebe', 'kupplung.ausruecker': 'ausruecklager zentralausruecker', 'kupplung.nehmer': 'kupplungsseil nehmerzylinder leitung', 'kupplung.simmerg': 'wellendichtring dichtring simmerring', 'kupplung.kwring': 'kurbelwellendichtring simmerring', 'kupplung.welle': 'gelenkwelle achswelle gelenkwelle', 'kupplung.glager': 'motorlager gummilager', 'kupplung.seil': 'schaltseil schaltgestaenge buchse', 'schalt.schaltw': 'rastfeder arretierung', 'schalt.diff': 'tellerrad achsantrieb', 'schalt.gang5': 'zahnrad', 'wellen.syn12': 'synchronring schiebemuffe', 'wellen.syn34': 'synchronring schiebemuffe', 'wellen.rad1': 'zahnrad', 'wellen.rad2': 'zahnrad', 'wellen.rad3': 'zahnrad', 'wellen.rad4': 'zahnrad', 'wellen.fest34': 'zahnrad', ...Object.fromEntries(Object.keys(Automat.PAKET).map((id) => [`${Automat.wo(id)}.${id}`, 'kupplungslamellen kupplungspaket reiblamellen getriebe'])), 'trommel.dicht': 'getriebe dichtring kolbendichtung simmerring', 'atrieb.wandler': 'getriebe ueberbrueckungskupplung', 'atrieb.pumpe': 'getriebe', 'atrieb.anlauf': 'getriebe druckscheibe bronze', 'atrieb.planv': 'getriebe zahnrad', 'atrieb.planh': 'getriebe zahnrad', 'atrieb.transfer': 'getriebe zahnrad', 'atrieb.diff': 'getriebe tellerrad achsantrieb', 'automatik.ausbau': 'austauschgetriebe', 'automatik.flex': 'getriebe flexplate', 'automatik.filter': 'getriebeoel getriebefilter', 'automatik.schieber': 'getriebe ventilkasten', 'automatik.magnet': 'getriebe solenoid', 'automatik.platte': 'getriebe elektrikplatte', 'automatik.stecker': 'getriebe o ring', 'automatik.trs': 'getriebe waehlhebel anlasssperre', 'automatik.welle': 'gelenkwelle', 'automatik.glager': 'motorlager gummilager', 'automatik.leitung': 'getriebe schlauch', 'motor.lmm': 'lmm', 'kopf.dichtung': 'zkd', 'riemen.riemen': 'rippenriemen', 'riemen.riemen2': 'rippenriemen servo', 'riemen.spanner': 'spannrolle feder', 'riemen.umlenk': 'umlenkrolle spannrolle rolle', 'riemen.daempfer': 'schwingungsdaempfer kurbelscheibe', 'riemen.freilauf': 'freilaufriemenscheibe lichtmaschine', 'riemen.servo': 'servopumpe lenkhilfepumpe hochdruckpumpe', 'riemen.wapu': 'kuehlmittelpumpe', 'zahn.wapu': 'kuehlmittelpumpe', 'kuehl.wapu': 'kuehlmittelpumpe', 'zahn.zspanner': 'zahnriemen rolle', 'zahn.nwring': 'dichtring', 'zahn.zwrad': 'zahnrad', 'zahn.nockenrad': 'zahnrad', 'zahn.nockenrad2': 'zahnrad variator phasensteller nockenwellenrad', 'kette.versteller': 'nockenwellenverstellung kettenrad', 'kette.schienen': 'spannschiene fuehrung', 'abgas.kat': 'auspuff dpf russpartikelfilter katalysator', 'abgas.flex': 'auspuff', 'reifen.reifen': 'rad', 'hv.luefter': 'luefter', 'karov.kotfl': 'kotfluegel', 'karov.stoss': 'stossfaenger bumper stossstange', 'karoh.stossh': 'stossfaenger bumper heck stossstange', 'karov.schale': 'innenkotfluegel radlauf', 'leucht.glas': 'ruecklicht heckleuchte licht', 'leucht.lampe1': 'birne gluehlampe licht', 'leucht.lampe2': 'birne gluehlampe licht rueckfahrlicht', 'leucht.lampe3': 'birne gluehlampe licht', 'leucht.lampe4': 'birne gluehlampe licht', 'leucht.kennz': 'birne soffitte nummerntafel licht', 'leucht.tuelle': 'kabelbaum', 'leucht.kabel': 'kabelbaum', 'leucht.schloss': 'kofferraum mikroschalter', 'tuerin.heber': 'scheibenheber seilzug', 'tuerin.motor': 'fensterheber fensterhebermotor', 'tuerin.schalter': 'fensterheber taste', 'tuerin.schloss': 'zentralverriegelung stellmotor mikroschalter', 'tuerin.laut': 'boxen musik sicke', 'tuerin.kabel': 'kabelbaum kabelbruch tuelle', 'tuerin.folie': 'dampfsperre tuerfolie', 'tuerin.fuehr': 'scheibenfuehrung gummi dichtung', 'tuerin.glas': 'seitenscheibe fensterscheibe', 'strom.blinkv': 'birne gluehlampe licht', 'strom.haupt': 'hauptsicherung streifensicherung', 'sich.rblink': 'blinkgeber', 'sich.hebel': 'blinkerschalter kombischalter', 'sich.bschalter': 'bremslicht pedal', 'karov.tuer': 'autotuer', 'karov.spiegel': 'aussenspiegel', 'oel.lager': 'lagerschalen pleuel kurbelwelle', 'oel.waerme': 'oelkuehler waermetauscher', 'oel.ablass': 'dichtring schraube', 'hydr.hbz': 'geberzylinder bremse', 'hydr.bkv': 'bremse servo bremsverstaerker', 'hydr.schlauch': 'bremsleitung', 'hydr.uleitung': 'vakuumschlauch bremse', 'luft.pollen': 'innenraumfilter mikrofilter klimafilter', 'luft.geblaese': 'luefter innenraum heizung', 'luft.widerstand': 'geblaeseregler geblaesewiderstand', 'luft.heizer': 'waermetauscher heizung', 'luft.hschlauch': 'kuehlwasserschlauch wasserschlauch heizung', 'luft.mischer': 'aktuator klappenmotor heizung klima', 'luft.mischzug': 'bowdenzug heizungszug heizung', 'luft.klappe': 'mischklappe heizung', 'luft.hventil': 'duoventil magnetventil wasserventil heizung', 'luft.umwaelz': 'umwaelzpumpe zusatzpumpe heizung', 'luft.zuheizer': 'ptc heizelement heizung', 'kuehl.silikat': 'kuehlwasserbehaelter expansionsgefaess', 'motor.tank': 'kraftstofftank kraftstoffbehaelter', 'motor.tdeckel': 'tankverschluss einfuelldeckel', 'motor.hahn': 'kraftstoffhahn benzinfilter sieb reserve', 'motor.bschlauch': 'kraftstoffschlauch benzinleitung', 'kopf.fuss': 'fussdichtung', 'kopf.kolben1': 'kolbensatz uebermass', 'kopf.kolben2': 'kolbensatz uebermass', 'kopf.ringe': 'kolbenring', 'kopf.zyl1': 'laufbuchse zylinderlaufbahn', 'kopf.zyl2': 'laufbuchse zylinderlaufbahn', 'block.hlager': 'kurbelwellenlager kugellager rollenlager', 'block.schieber': 'steuerscheibe einlassschieber', 'block.laby': 'labyrinthdichtung', 'wellen.freilauf': 'klemmrollen freilaufring', 'geblaese.wdr': 'kurbelwellendichtring simmerring', 'geblaese.kasten': 'luefterkasten luftfuehrung', 'geblaese.rad': 'luefter ventilator geblaese', 'geblaese.riemen': 'lichtmaschinenriemen luefterriemen', 'geblaese.lima': 'generator', 'geblaese.bleche': 'luftleitblech', 'heizung.hklappe': 'heizungszug bowdenzug heizung', 'heizung.waerme': 'waermetauscher blechmantel heizung', 'heizung.hdaempfer': 'schalldaempfer heizung', 'heizung.wschlauch': 'heizungsschlauch luftschlauch heizung', 'zvert.platte': 'zuendgehaeuse zuendung', 'zvert.nocken': 'fliehkraftregler fliehgewicht zuendung', 'zvert.kond1': 'zuendkondensator', 'zvert.kond2': 'zuendkondensator', 'zvert.kontakt1': 'zuendkontakt kontaktsatz', 'zvert.kontakt2': 'zuendkontakt kontaktsatz', 'zvert.schiene': 'zuendung leitung', 'vergas.starter': 'choke kaltstart', 'vergas.klappe': 'gasklappe', 'vergas.sduese': 'choke duese', 'vergas.wanne': 'schwimmergehaeuse vergaserdichtung', 'abgas.vtopf': 'auspufftopf vortopf', 'rad.steller': 'nachsteller', 'fahrwerk.feder': 'blattfeder federpaket', 'fahrwerk.schwenk': 'achsschenkel schwenkbolzen', 'fahrwerk.gabel': 'radtraeger silentblock' };
  function treffer(j, c) {
    const t = $('#treffer'), q = norm(st.suche).trim();
    if (st.offen) {
      const k = st.offen, f = S.passung(k, j), zeigt = f.zeigt !== undefined ? f.zeigt : f.art === 'Motorkennbuchstabe' ? S.codes[c.id][j.code] : f.art === 'Fahrgestellnummer' ? `…${j.fin}` : f.art === 'Baumonat' ? `${String(j.bau).padStart(2, '0')}/${j.jahr}` : f.bekannt ? f.txt[f.richtig] : null;
      t.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3>${S.sippe(k) ? S.gattung(k, j) : S.teilname(k, j)}</h3><button class="knopf hell" data-a="angebotzu">Andere Teile</button></div><div class="karte"><span class="leise">Dein Auto${f.zeigt === undefined ? `, ${f.art}` : ''}:</span> <b>${zeigt || 'noch nicht gemessen'}</b>${zeigt || f.zeigt !== undefined ? '' : `<div class="reihe" style="margin-top:8px"><button class="knopf hell" data-a="messen" data-k="${k}">Am Auto nachmessen<small>5 min</small></button></div>`}</div>${S.angebote(k, j).map((o) => `<div class="angebot"><span class="marke">${o.shop}</span><span class="p">${eur(o.preis)}</span><span class="leise">${o.text}${o.lob ? `<br>★ 3,1 ${o.lob}` : ''}</span><span class="leise" style="text-align:right">${o.tage ? `${o.tage} ${o.tage === 1 ? 'Tag' : 'Tage'}` : 'heute,<br>2 Std.'}</span><div class="reihe"><button class="knopf breit" data-a="bestellen" data-k="${k}" data-o="${o.id}">Bestellen</button>${S.sippe(k) ? `<button class="knopf hell" data-a="bestellen" data-n="${Zylinder.anzahl(k, c)}" data-k="${k}" data-o="${o.id}">Alle ${Zylinder.wort(Zylinder.anzahl(k, c))}<small>${eur(o.preis * Zylinder.anzahl(k, c))}</small></button>` : ''}${o.express ? `<button class="knopf hell" data-a="bestellen" data-x="1" data-k="${k}" data-o="${o.id}">Express, ${o.express.tage} ${o.express.tage === 1 ? 'Tag' : 'Tage'}<small>+ ${eur(o.express.preis)}</small></button>` : ''}</div></div>`).join('')}`; return;
    }
    if (q.length < 2) { t.innerHTML = '<p class="leise">Gib einen Teilenamen ein, zum Beispiel „Brems“, „Riemen“ oder „Sensor“.</p>'; return; }
    const l = []; Object.keys(SCENES).filter((s) => SCENES[s].wenn(c)).forEach((s) => teile(s, c, j).forEach((p) => { const k = `${s}.${p.id}`; if (amAuto(p.preis, c) && k === S.suchname(k, j) && q.split(/\s+/).every((w) => norm(`${S.teilname(k, j)} ${AUCH[k] || ''} ${amAuto(SCENES[s].name, c)}`).includes(w))) l.push(k); }));
    l.sort((a, b) => treffsicher(S.teilname(b, j), q) - treffsicher(S.teilname(a, j), q));
    t.innerHTML = l.map((k) => `<button class="karte" data-a="angebot" data-k="${k}" style="display:flex;justify-content:space-between;gap:10px"><b>${S.sippe(k) ? S.gattung(k, j) : S.teilname(k, j)}</b><span class="leise">${amAuto(SCENES[k.split('.')[0]].name, c)}</span></button>`).join('') + Object.entries(STOFFE).filter(([, s]) => q.split(/\s+/).every((w) => norm(s.name).includes(w))).map(ware).join('') || '<p class="leise">Nichts gefunden. Versuch es kürzer.</p>';
  }

  // ---------- Ausbau ----------
  function bau() {
    const g = G(), kopfz = `<div class="reiter">${[['werkzeug', 'Werkzeug'], ['garage', 'Garage'], ['leute', 'Leute']].map(([id, t]) => `<button data-a="bautab" data-id="${id}" class="${st.bau === id ? 'an' : ''}">${t}</button>`).join('')}</div>`;
    let h = '';
    if (st.bau === 'werkzeug') {
      const alle = Object.entries(TOOLS).sort((x, y) => x[1].preis - y[1].preis), hat = (id) => g.tools.includes(id), mal = (id) => (g.leihzahl || {})[id] || 0, oft = alle.filter(([id]) => !hat(id) && mal(id)).sort((x, y) => mal(y[0]) - mal(x[0]));
      const ware = ([id, t]) => `<div class="karte ware"><b>${t.name}</b><span class="leise">${t.text}${hat(id) || !t.leih ? '' : `<small>Leihen ${eur(t.leih)} am Tag${mal(id) ? `, schon ${mal(id)}-mal` : ''}</small>`}</span><div class="reihe">${hat(id) ? '<span class="hat">Hast du</span>' : `<button class="knopf ${g.geld >= t.preis ? '' : 'hell'}" data-a="kauf" data-id="${id}" ${g.geld >= t.preis ? '' : 'disabled'}>${eur(t.preis)}</button>`}</div></div>`;
      h = `${oft.length ? Buch.gruppe(st.klappen, 'r oft', 'Schon einmal geliehen', oft.length, oft.map(ware).join(''), true) : ''}${[['Hand', 'Handwerkzeug'], ['Messen', 'Messen und Hören'], ['Diagnose', 'Diagnose'], ['Heben', 'Heben und Tragen'], ['Akku', 'Akku und Induktion'], ['Abzieher', 'Abzieher'], ['Pressen', 'Pressen'], ['Spezial', 'Spezialwerkzeug'], ['Lack', 'Karosserie und Lack'], ['Maschine', 'Maschinen']].map(([a, t]) => { const l = alle.filter((x) => x[1].art === a); return Buch.gruppe(st.klappen, `r ${a}`, t, `${l.filter(([id]) => hat(id)).length} von ${l.length}`, l.map(ware).join(''), a === 'Hand' && !oft.length); }).join('')}`;
    }
    else if (st.bau === 'garage') {
      const zp = PLATZ[g.plaetze.length], zh = HOF[g.hof], kn = (a, id, p) => `<button class="knopf ${g.geld >= p ? '' : 'hell'}" data-a="${a}" data-id="${id}" ${g.geld >= p ? '' : 'disabled'}>${eur(p)}</button>`;
      h = `<h3>Hebebühnen</h3>${g.plaetze.map((p, i) => { const b = BUEHNEN[p.buehne], n = BUEHNEN[p.buehne + 1]; return `<div class="karte ware"><b>Platz ${i + 1}: ${b.name}</b><span class="leise">${n ? `Nächste Stufe: ${n.name}. ${n.text}` : b.text}</span><div class="reihe">${n ? kn('buehne', i, n.preis - b.preis * .5) : '<span class="hat">Voll ausgebaut</span>'}</div></div>`; }).join('')}<h3>Mehr Platz</h3>${zp ? `<div class="karte ware"><b>Arbeitsplatz ${g.plaetze.length + 1}</b><span class="leise">Anbau mit eigenem Tor. Ein zerlegtes Auto blockiert dann nicht mehr alles. Mehr Miete.</span><div class="reihe">${kn('platz', '', zp)}</div></div>` : '<p class="leise">Vier Arbeitsplätze, mehr gibt das Grundstück nicht her.</p>'}${zh ? `<div class="karte ware"><b>Stellplatz ${g.hof + 1} am Hof</b><span class="leise">Für Autos, die auf Teile warten und noch rollen.</span><div class="reihe">${kn('hof', '', zh)}</div></div>` : ''}<h3>Gemütlich machen</h3>${Object.entries(DEKO).map(([id, d]) => `<div class="karte ware"><b>${d.name}</b><span class="leise">${d.text}</span><div class="reihe">${g.deko.includes(id) ? '<span class="hat">Hast du</span>' : kn('deko', id, d.preis)}</div></div>`).join('')}`;
    } else h = `<p class="leise">Wer bei dir arbeitet, baut zerlegte Autos fertig zusammen, während du am nächsten schraubst. Bezahlt wird jeden Tag.</p>${Object.entries(LEUTE).map(([id, l]) => `<div class="karte ware"><b>${l.name}, ${l.rolle}</b><span class="leise">${l.text} ${eur(l.lohn)} am Tag.</span><div class="reihe">${g.leute.includes(id) ? `<button class="knopf hell" data-a="kuendigen" data-id="${id}">Verabschieden</button>` : S.lvl() < l.lvl ? `<span class="leise">ab ${STUFEN[l.lvl - 1].name}</span>` : `<button class="knopf" data-a="einstellen" data-id="${id}">Einstellen</button>`}</div></div>`).join('')}`;
    const alt = $('#buehne .seite'), y = alt && st.bauAlt === st.bau ? alt.scrollTop : 0; st.bauAlt = st.bau; $('#buehne').innerHTML = `${kopfz}<div class="seite">${h}</div>`; $('#buehne .seite').scrollTop = y;
  }

  // ---------- Handbuch ----------
  function buch() {
    $('#buehne').innerHTML = Buch.seite(st.buch, st.buchwort, st.klappen);
    $('#buchwort').oninput = (e) => { st.buchwort = e.target.value; $('#buchliste').innerHTML = Buch.liste(st.buch, st.buchwort, st.klappen); };
  }

  /** Vollbild. In der Spiele-App gehört es dem äußeren Fenster und dessen Einstellung gilt. Allein erlaubt der Browser es nur
      nach einem Fingertipp, darum merkt sich das Spiel den Wunsch und holt das Vollbild beim nächsten Öffnen mit dem ersten Tipp zurück. */
  const Voll = (() => {
    const app = Bande.inApp, d = app ? parent.document : document;
    const lies = () => { try { return localStorage.getItem('schrauberbude.voll') === '1'; } catch (e) { return false; } };
    const merk = (an) => { try { localStorage.setItem(app ? 'bande.full' : 'schrauberbude.voll', app ? String(an) : an ? '1' : '0'); } catch (e) { /* dann eben nur für jetzt */ } };
    const rein = () => d.documentElement.requestFullscreen({ navigationUI: 'hide' });
    d.addEventListener('fullscreenchange', () => { if ($('#menue')) menue(); });
    if (!app && lies() && d.fullscreenEnabled) document.addEventListener('click', () => { if (!d.fullscreenElement) rein().catch(() => {}); }, { once: true, capture: true });
    return { get geht() { return !!d.fullscreenEnabled; }, get an() { return !!d.fullscreenElement; }, um() { const an = !d.fullscreenElement; merk(an); (an ? rein() : d.exitFullscreen()).catch(() => meld('Das Vollbild ist hier gesperrt.', 'warn')); } };
  })();
  function menue() {
    const g = G();
    const schalter = (a, t, an) => `<button class="schalter" data-a="${a}" role="switch" aria-checked="${an}"><span>${t}</span><i></i></button>`;
    modal(`<h2 id="menue">Einstellungen</h2><label><span class="leise">Name auf dem Schild</span><input id="gname" maxlength="22" value="${esc(g.name)}"></label>${Voll.geht ? schalter('voll', 'Vollbild', Voll.an) : '<p class="leise">Dein Browser kann kein Vollbild. Leg das Spiel über das Browsermenü auf den Startbildschirm, dann läuft es ohne Adresszeile.</p>'}${schalter('ton', 'Ton', !g.stumm)}<button class="schalter" data-a="staende"><span>Spielstände</span><b class="leise">${S.staende().findIndex((x) => x.offen) + 1} von 3</b></button><button class="knopf hell" data-a="heim">Andere Spiele</button><p class="leise">${g.fertig} ${g.fertig === 1 ? 'Auto' : 'Autos'} repariert, ${g.gelernt.length} Fehler gelernt. Es wird laufend gespeichert.</p>`);
    $('#gname').onchange = (e) => { g.name = e.target.value.trim() || 'Meine Garage'; S.save(); alles(); };
  }
  /** Drei Garagen nebeneinander. Gewechselt wird ohne Neuladen, sonst wäre das Vollbild weg. */
  const lage = (s) => `${s.titel}, Tag ${s.tag}, ${eur(s.geld)}<br>${s.fertig} ${s.fertig === 1 ? 'Auto' : 'Autos'} repariert${s.autos ? `, ${s.autos} in Arbeit` : ''}`;
  function staende() {
    modal(`<h2>Spielstände</h2>${S.staende().map((s) => `<div class="karte ware ${s.offen ? 'offen' : ''}"><b>${s.n}. ${s.leer ? 'Leer' : esc(s.name)}</b><span class="leise">${s.leer ? 'Platz für eine neue Garage.' : lage(s)}</span><div class="reihe">${s.offen ? '<b class="hat">läuft gerade</b>' : `<button class="knopf ${s.leer ? 'hell' : ''}" data-a="stand" data-id="${s.n}">${s.leer ? 'Neu anfangen' : 'Spielen'}</button>`}${s.leer ? '' : `<button class="knopf hell" data-a="standweg" data-id="${s.n}">${s.offen ? 'Von vorn' : 'Löschen'}</button>`}</div></div>`).join('')}<p class="leise">Jede Garage läuft für sich. Gespeichert wird laufend.</p>`);
  }
  /** Nach einem Wechsel darf nichts vom alten Stand auf dem Schirm hängen */
  function frisch() { Object.assign(st, { seite: 'halle', shop: 'teile', shopJob: null, suche: '', offen: null, px: 0, war: 0, merk: {}, nach: null }); blattZu(); zu(); alles(); }
  /** Wartet jemand und ist Platz, geht es mit einem Tipp dorthin */
  const zumTor = () => (G().anfragen.length && (S.frei() >= 0 || G().hofJobs.length < G().hof) ? [['Zum Tor', () => seite('kunden'), Object.keys(G().jobs).length ? 'hell' : '']] : []);
  function feierabend() {
    const b = S.feierabend(), g = G(), anruf = (g.anrufe || []).filter((x) => x.tag <= g.tag), da = g.bestell.filter((x) => x.da), eilig = Object.values(g.jobs).filter((j) => j.frist <= g.tag); st.modus = null; alles();
    frage(`<h2>${S.tagname(g.tag)}, Tag ${g.tag}</h2><div class="posten"><span>Miete und Strom gestern</span><b>−${eur(b.miete)}</b>${b.loehne ? `<span>Löhne</span><b>−${eur(b.loehne)}</b>` : ''}</div><p>${g.anfragen.length ? `${g.anfragen.length === 1 ? 'Ein Kunde wartet' : `${g.anfragen.length} Kunden warten`} am Tor.` : 'Am Tor ist es ruhig.'}${da.length ? ` Im Regal: ${da.map((x) => x.name).join(', ')}.` : ''}</p>${eilig.length ? `<p><b>Heute fällig:</b> ${eilig.map((j) => CARS[j.car].name).join(', ')}</p>` : ''}${g.geld < 0 ? '<p>Du bist im Minus. Bis −1500 € spielt die Bank mit.</p>' : ''}${anruf.map((x) => `<div class="lehre"><h3>Der Kollege ruft an: ${x.auto}</h3><p>„Den hast du mir überlassen. Gefunden!“ ${x.text}</p></div>`).join('')}`, Object.keys(g.jobs).length || !zumTor().length ? [['An die Arbeit', () => alles()], ...zumTor()] : [...zumTor(), ['In die Werkstatt', () => alles(), 'hell']]);
    if (anruf.length) { g.anrufe = g.anrufe.filter((x) => x.tag > g.tag); S.save(); }
  }

  // ---------- Bedienung ----------
  /** Vorn liegt der offene Auftrag, sonst die Seite */
  const vorn = (q) => $(st.job ? `#blatt ${q}` : `#buehne ${q}`), neuShop = () => (st.job ? shop($('#blatt .laden'), true) : shop());
  const kaufe = (preis, fn) => { const g = G(); if (g.geld < preis) return meld('Dafür reicht das Geld noch nicht.', 'warn'); g.geld -= preis; fn(g); S.save(); Ton.kasse(); alles(); };
  const A = {
    seite: (d) => seite(d.id), hin: (d) => { const h = $('.halle'); h.scrollTo({ left: h.children[+d.i].offsetLeft - h.offsetLeft, behavior: 'smooth' }); }, menue, modalzu: zu, blattzu: () => { blattZu(); alles(); },
    auftrag: (d) => auftrag(d.id), tab: (d) => { if (d.id === 'shop' && st.tab !== 'shop') { st.shop = 'teile'; st.offen = null; st.suche = ''; } else if (SCHRAUBT.test(d.id)) st.grp = d.id === st.tab ? null : merk().wo[d.id] || null; st.tab = d.id; st.modus = null; st.wahl = null; blatt(); }, warten: () => { S.weiter(S.naechstes() - G().zeit); alles(); }, feierabend,
    annehmen: (d) => { const j = S.annehmen(+d.id); if (j) { Ton.klong(); st.seite = 'halle'; st.px = null; const p = S.platzVon(j); alles(); const h = $('.halle'); h.scrollLeft = h.children[p + 1].offsetLeft - h.offsetLeft; auftrag(j.id); } },
    ablehnen: (d) => { S.ablehnen(+d.id); alles(); },
    schieben: (d) => { if (S.schieben(J(), d.z === 'hof' ? 'hof' : +d.z)) { Ton.klong(); alles(); } },
    platztausch: (d) => { const j = J(), x = G().jobs[+d.id]; if (S.platztausch(j, x)) { Ton.klong(); const p = S.platzVon(j); meld(`Getauscht. ${CARS[j.car].name} steht jetzt ${p < 0 ? 'am Hof' : `auf Platz ${p + 1}`}.`, 'gut'); st.px = null; alles(); } },
    horst: () => { const h = S.horst(J()); alles(); modal(horstSagt(h.text)); },
    abbrechen: () => {
      const j = J(); if (j.helfer) return meld(`${LEUTE[j.helfer.id].name} schraubt gerade daran. Lass das Auto erst fertig bauen.`, 'warn');
      const c = CARS[j.car], r = S.rueckgabe(j), z = [['Bewertung', `<span aria-label="${r.sterne} von 5 Sternen">${'★'.repeat(r.sterne)}<span style="opacity:.25">${'★'.repeat(5 - r.sterne)}</span></span>`]];
      if (r.kosten) z.push([S.steht(j) ? 'Autotransporter, weil es nicht rollt' : 'Abschleppwagen, weil es so nicht fährt', `−${eur(r.kosten)}`]); if (r.rest) z.push(['Bestellte Teile zurück', `+${eur(r.rest)}`]);
      frage(`<h2>${c.name} zurückgeben?</h2><p>${j.kunde} bekommt das Auto unrepariert zurück. Bezahlt wird nichts${Object.keys(j.neu).length ? ', auch nicht die Neuteile, die schon drin sind' : ''}.</p><div class="posten">${z.map((x) => `<span>${x[0]}</span><b>${x[1]}</b>`).join('')}</div>${r.sterne < 2 && !j.gratis ? '<p class="leise">Baust du es vorher wieder ganz zusammen, fährt es selbst vom Hof und du bekommst einen Stern mehr.</p>' : ''}`, [['Zurückgeben', () => { S.abbrechen(j); blattZu(); st.seite = 'halle'; Ton.nein(); alles(); meld(`${c.name} ist weg. ${j.kunde} ist sauer.`); }, 'rot'], ['Weitermachen', null, 'hell']]);
    },
    pruefe: (d) => {
      const j = J(), p = PROBEN[d.id]; if (!wach()) return;
      const messen = (o = {}) => { if (S.arbeite(p.min + (o.extra || 0), j)) { S.pruefe(d.id, j, o.erg, o.gesehen); Ton.klick(); } alles(); vorzeigen(j); };
      mitWerkzeug(p.tool, () => mitStoff(p.stoff, () => { if (!p.spiel) return messen(); const o = { j, c: CARS[j.car], pid: d.id, titel: S.text(p.name, j), ab() {}, fertig: () => messen(o) }; Griff[p.spiel](o); }));
    },
    plan: () => { const j = J(); modal(`<h2>Belegungsplan</h2><p class="leise">Klebt innen im Deckel. Klemme 30 hat immer Strom, Klemme 15 nur bei Zündung.</p>${Elektrik.planliste(CARS[j.car], j)}`); },
    /** Neue Sicherung: Die Stärke sucht der Spieler aus, und eine falsche hat Folgen */
    sicherung: (d) => {
      const j = J(), c = CARS[j.car], id = teil(d.k).kreis; if (!wach()) return;
      mitStoff('sicher', () => { const o = { j, c, name: S.teilname(d.k, j), soll: Elektrik.platz(c, id).a, ab() {}, fertig: (f) => {
        const w = Elektrik.stecken(id, j, o.ampere || o.soll); S.arbeite(w ? 3 : 1, j); if (f > 1 && !w) j.mangel.push(d.k);
        if (w === 'zuklein') { Ton.brzz(); meld(`Pitsch! ${Elektrik.zahl1(o.ampere)} Ampere sind zu wenig, sie ist sofort durch.`, 'warn'); } else { Ton.klick(); st.wahl = null; j.probe = false; } S.save(); alles();
      } }; Griff.sortiment(o); });
    },
    grp: (d) => {
      // aus einem ganzen Bild hinein- und wieder herauszoomen: Mitte ist die Stelle, an der die Baugruppe sitzt. d.k = dieses Teil ist dann gleich ausgewählt
      const c = CARS[J().car], von = st.grp, da = Karte.GANZ[von], hin = Karte.GANZ[d.id];
      const p = hin ? hin.mitte(c, von, st.wahl) : da && da.mitte(c, d.id, d.k); st.auf = p ? [hin ? 'heraus' : 'hinein', ...p] : null;
      st.grp = d.id; st.info = null; if (hin) merk().her = d.id; else merk().ort[Karte.ortVon(d.id, c)] = d.id; st.wahl = d.k || null; st.modus = null; blatt();
    }, blech: (d) => { if (!st.modus) A.grp({ id: d.k.split('.')[0], k: d.k }); }, erklaer: (d) => { if (st.modus) return; st.info = st.info === d.id ? null : d.id; st.wahl = null; blatt(); }, karte: () => { st.grp = null; st.wahl = null; st.modus = null; blatt(); }, amauto: () => { st.tab = 'zerlegen'; A.karte(); },
    ort: (d) => { if (Karte.GANZ[d.id]) return A.grp(d); const da = gruppen(J()), o = Karte.orte(CARS[J().car]).find((x) => x[0] === d.id), l = merk().ort[d.id]; A.grp({ id: !o ? d.id : l && da.includes(l) ? l : o[2].find((x) => da.includes(x)) }); },
    teil: (d) => { if (st.modus) return; st.wahl = d.k; st.info = null; blatt(); }, schau: (d) => { if (st.modus) return; J().schau = +d.n; S.save(); st.info = null; blatt(); }, ablage: (d) => { if (st.modus) return; const f = S.sippe(d.k), r = J().raus; st.hand = f ? d.k : null; st.wahl = f && !r.includes(d.k) ? r.find((k) => S.sippe(k) === f && S.gleich(k, d.k, J())) : d.k; const s = d.k.split('.')[0]; st.info = null; st.grp = SCENES[s].bild || s; blatt(); }, ziel: (d) => { st.hand = inHand(st.wahl); st.wahl = d.k; blatt(); },
    modusweg: abbruch, ausbauen: (d) => ausbauen(d.k), einbauen: (d) => einbauen(d.k, d.b),
    ansehen: (d) => { const j = J(); if (!S.arbeite(3, j)) return; const l = S.sippe(d.k) && j.raus.includes(d.k) ? inHand(d.k) : '', t = S.ansehen(d.k, j, l); if (!j.blick[l || S.stueck(d.k, j) || d.k]) meld(t); alles(); vorzeigen(j); },
    tun: (d) => {
      const j = J(), t = S.arbeit(d.k, j), liste = HAND(d.k, 'tun', j), fehlt = t.muss ? [...S.fehltZum(t.muss, j), ...S.trocken(t.muss, j)] : []; if (!wach()) return;
      if (fehlt.length) return meld(`Dafür fehlt noch: ${S.nenne(fehlt, j)}.`, 'warn');
      const heil = t.id === 'blech' ? Lack.blechNein(d.k, j) : t.id === 'glasfaser' && Lack.harzNein(d.k, j); if (heil) return meld(heil, 'warn');
      if (t.id === 'kalib' && Scheibe.klebt(j)) return meld(`Der Scheibenkleber gibt noch nach, und mit ihm die Kamera. Er hält ab ${Scheibe.bis(j)}.`, 'warn');
      if (t.id === 'einstellen' && S.fehltZum('stehen', j).length) return meld(`Zum Vermessen muss das Auto auf den Rädern stehen. Es fehlt: ${S.nenne(S.fehltZum('stehen', j), j)}.`, 'warn');
      const ende = (f) => { if (S.arbeite(t.min * note(d.k, f, j), j)) { const r = S.tun(d.k, j, S.sippe(d.k) && j.raus.includes(d.k) ? inHand(d.k) : undefined) || { text: `${t.label}: erledigt.`, art: 'gut' }; Ton.klick(); meld(r.text, r.art); } alles(); };
      mitWerkzeug(t.tool, () => mitStoff(t.stoff || (t.id === 'reinigen' ? 'reiniger' : null), () => (liste.length ? spielen(d.k, liste, ende, () => {}) : ende(null))));
    },
    routine: () => { const j = J(); if (!wach() || S.lackOffen(j)) return; if (S.unklar(j)) return welches(j, A.routine); const m = S.reinDauer(j), fehlt = j.raus.map((k) => zumEinbau(teil(k))).find((x) => x && !S.hat(x)); if (fehlt) return mitWerkzeug(fehlt, () => A.routine()); S.arbeite(m, j); S.alleEin(j); st.wahl = null; Ton.schlag(); alles(); },
    helfer: (d) => { const j = J(); if (S.unklar(j)) return welches(j, () => A.helfer(d)); S.helfen(j, d.id); meld(`${LEUTE[d.id].name}: „Mach ich.“`, 'gut'); alles(); },
    fuellen: (d) => {
      const j = J(), T = { viel: 'Zu viel drin. Das schäumt oder drückt heraus.', wenig: 'Das ist zu wenig.', duenn: 'Zu wenig Frostschutz.', dick: 'Zu viel Konzentrat.' };
      mitWerkzeug(d.id === 'klima' ? 'klima' : null, () => Griff.fuellen({ art: d.id, car: CARS[j.car] }, (s, m, fehl, hart) => { S.fuellen(d.id, j, { stoff: s, menge: m, fehl, hart: !!hart }); if (fehl) meld(T[fehl], 'warn'); S.arbeite(12, j); S.save(); alles(); }));
    },
    spur: () => { st.grp = 'fahrwerk'; A.tun({ k: 'fahrwerk.spur' }); }, hspur: () => { st.grp = 'hachse'; A.tun({ k: CARS[J().car].luftkuehl ? 'hachse.laengs' : 'hachse.spurlenker' }); }, kamera: () => { st.grp = 'glas'; A.tun({ k: 'glas.kamera' }); }, niveau: () => { st.grp = 'niveau'; A.tun({ k: 'niveau.geraet' }); }, ganglernen: () => { st.grp = 'kupplung'; A.tun({ k: CARS[J().car].dsg ? 'kupplung.dlern' : 'kupplung.geraet' }); },
    ablassen: (d) => { const j = J(); S.ablassen(d.id, j); j.probe = false; S.arbeite(10, j); S.save(); alles(); },
    fahrt: () => { const j = J(); const P = S.bekannte(j); if (!S.arbeite(P.every(S.istLack) ? 10 : P.some(S.istLack) ? 25 : 20, j)) return; const r = S.probefahrt(j); j.fahrt = r.text; if (r.ok) Ton.fertig(); else Ton.nein(); if (r.lose) { st.nach = r.lose; const k = r.lose, p = teil(k); alles(); return Griff.moment({ name: S.teilname(k, j), soll: S.nm(k, j), winkel: S.winkel(k, j), schluessel: S.hat('dreh'), auto: S.hat('akkudreh') }, (u) => { j.fest[k] = u === 'fest' ? 'gut' : u; j.fahrt = 'Nachgezogen. Fahr noch einmal.'; S.save(); alles(); }); } S.save(); alles(); vorzeigen(j); },
    uebergabe,
    normal: () => {
      const j = J(), c = CARS[j.car]; if (!S.arbeite(10, j)) return;
      Griff.erklaeren({ j, c, titel: 'Dem Kunden erklären', saetze: S.erklaerungen(j), ab: () => alles(), fertig: (f) => {
        const r = S.erklaeren(j, !f); if (!r) return uebergabe(); Ton.kasse(); blattZu(); st.seite = 'halle'; alles();
        frage(`<h2>${c.marke} ${c.name} fährt vom Hof</h2><div class="sterne" aria-label="${r.sterne} von 5 Sternen">${'★'.repeat(r.sterne)}<span style="opacity:.25">${'★'.repeat(5 - r.sterne)}</span></div><p>${j.kunde}: „Na gut, wenn Sie das sagen.“</p><div class="posten"><span>Diagnose</span><b>${eur(r.summe)}</b></div><p>Du hast ein komisches Gefühl.</p>`, [['Weiter', () => alles()], ...zumTor().map(([t, f]) => [t, f, 'hell'])]);
      } });
    },
    teilweise: () => { const j = J(), n = j.offen.length; frage(`<h2>So übergeben?</h2><p>${S.aufzaehlen(j.offen.map((k) => `„${KLAGEN[k].kurz}“`))} ${n > 1 ? 'bleiben' : 'bleibt'} offen. Bezahlt wird nur, was erledigt ist, und mehr als drei Sterne gibt es dafür nicht.</p>`, [['Übergeben', uebergabe], ['Weitersuchen', null, 'hell']]); },
    shoptab: (d) => { st.shop = d.id; neuShop(); }, angebot: (d) => { st.offen = d.k; const j = G().jobs[st.shopJob]; treffer(j, CARS[j.car]); vorn('.seite').scrollTop = 0; }, angebotzu: () => { st.offen = null; neuShop(); },
    messen: (d) => { const j = G().jobs[st.shopJob]; if (S.arbeite(5, j)) { S.messen(d.k, j); alles(); } },
    bestellen: (d) => { const j = G().jobs[st.shopJob], o = S.angebote(d.k, j).find((x) => x.id === +d.o), b = S.bestellen(d.k, j, o, !!d.x, +(d.n || 1)); if (b) { Ton.kasse(); meld(`Bestellt. Kommt ${b.tag === G().tag ? `heute um ${S.uhr(b.zeit)}` : `${S.tagname(b.tag)}, Tag ${b.tag}`}.`, 'gut'); st.offen = null; st.suche = ''; alles(); } },
    stoff: (d) => { if (S.kaufStoff(d.id)) { Ton.kasse(); const y = vorn('.seite').scrollTop; alles(); vorn('.seite').scrollTop = y; } }, retour: (d) => { S.zurueck(G().bestell.find((x) => x.id === +d.id)); alles(); }, storno: (d) => { const b = G().bestell.find((x) => x.id === +d.id); if (b && S.storno(b)) { Ton.kasse(); meld('Storniert, das Geld ist wieder da.', 'gut'); } alles(); },
    bautab: (d) => { st.bau = d.id; bau(); }, buchtab: (d) => { st.buch = d.id; st.buchwort = ''; buch(); },
    kauf: (d) => kaufe(TOOLS[d.id].preis, (g) => g.tools.push(d.id)), deko: (d) => kaufe(DEKO[d.id].preis, (g) => g.deko.push(d.id)), platz: () => kaufe(PLATZ[G().plaetze.length], (g) => g.plaetze.push({ buehne: 0, job: null })), hof: () => kaufe(HOF[G().hof], (g) => { g.hof++; }),
    buehne: (d) => { const p = G().plaetze[+d.id]; kaufe(BUEHNEN[p.buehne + 1].preis - BUEHNEN[p.buehne].preis * .5, () => { p.buehne++; }); },
    einstellen: (d) => { G().leute.push(d.id); S.save(); meld(`${LEUTE[d.id].name} fängt sofort an.`, 'gut'); alles(); }, kuendigen: (d) => { if (Object.values(G().jobs).some((j) => j.helfer && j.helfer.id === d.id)) return meld('Erst das Auto fertig bauen lassen.', 'warn'); G().leute = G().leute.filter((x) => x !== d.id); S.save(); alles(); },
    voll: () => Voll.um(), ton: () => { G().stumm = !G().stumm; S.save(); menue(); }, heim: () => Bande.home(), staende, stand: (d) => { S.oeffne(+d.id); frisch(); meld(`„${G().name}“ ist offen.`, 'gut'); },
    standweg: (d) => { const s = S.staende()[d.id - 1]; frage(`<h2>${s.offen ? 'Von vorn anfangen?' : 'Spielstand löschen?'}</h2><p>„${esc(s.name)}“, ${lage(s)}. Das ist dann weg.</p>`, [[s.offen ? 'Von vorn' : 'Löschen', () => { if (s.offen) { const stumm = G().stumm; S.neu(s.name); G().stumm = stumm; S.save(); frisch(); } else { S.loesche(s.n); staende(); } }, 'rot'], ['Behalten', staende, 'hell']]); },
  };
  /** Was der Finger im Bild gemeint hat: Knapp neben einem schmalen Teil zählt es als getroffen, solange direkt unter dem Finger kein anderes Teil liegt. Bei kleinen Erklärflächen ist der Rand dafür schmäler. */
  function gemeint(e) {
    const el = e.target.closest('[data-a]'); if (!e.isTrusted || st.modus || !e.target.closest('.werk') || (el && el.dataset.a !== 'erklaer')) return el;
    const breite = (x) => { const b = x.getBoundingClientRect(); return Math.min(b.width, b.height); };
    for (const r of el && breite(el) < 40 ? [5] : [5, 9, 13]) for (let i = 0; i < 8; i++) {
      const q = document.elementFromPoint(e.clientX + r * Math.cos(i * Math.PI / 4), e.clientY + r * Math.sin(i * Math.PI / 4)), t = q && q.closest('.werk .t[data-a="teil"]'); if (t && breite(t) < 20) return t;
    }
    return el;
  }
  document.addEventListener('click', (e) => { const el = gemeint(e); if (!el || el.disabled) return; const f = A[el.dataset.a]; if (f) f(el.dataset, el); });
  document.addEventListener('toggle', (e) => { const g = e.target.dataset && e.target.dataset.g; if (g) st.klappen[g] = e.target.open; }, true); // Gruppen in Handbuch und Werkzeugregal bleiben, wie man sie verlässt
  document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('g[data-a]')) { e.preventDefault(); e.target.closest('g[data-a]').dispatchEvent(new MouseEvent('click', { bubbles: true })); } if (e.key === 'Escape' && $('#modal').hidden === false && $('#modal [data-a=modalzu]')) zu(); });

  Object.assign(A, Lack.A);
  window.UI = { modal, zu, kopf, alles, st, A, ic, HORST, wach, frage, mitWerkzeug, mitStoff, meld };
  document.body.insertAdjacentHTML('afterbegin', DEFS);
  if (!S.load()) S.neu();
  alles();
  const tor = $('#tor'); if (tor) { tor.classList.add('offen'); setTimeout(() => tor.remove(), 300); }
  // Alle Dateien auf dem Handy vorhalten (sw.js). Nur online, beim Basteln soll immer zählen, was auf der Platte liegt.
  if (navigator.serviceWorker && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js'); navigator.serviceWorker.ready.then((r) => r.active.postMessage([...document.querySelectorAll('script[src],link[rel=stylesheet]')].map((x) => x.src || x.href))).catch(() => { /* geht auch ohne */ });
  }
})();
