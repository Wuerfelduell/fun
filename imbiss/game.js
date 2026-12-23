/* Ablauf und Oberfläche von Extrawurst. Die Regeln stehen in regeln.js, die Bilder in bilder.js. */
(() => {
  const R = window.Regeln, B = window.Bilder, app = document.querySelector('#app'), blatt = document.querySelector('#blatt');
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const NAME = Bande.names, HELL = [2, 4, 5], aus = (l) => l[Math.floor(Math.random() * l.length)];
  const farbe = (i) => `--c:${Bande.colors[i]};--s:${HELL.includes(i) ? B.INK : '#fff'}`;
  const TEMPO = window.TESTLAUF || 1; // Tests lassen die Uhr schneller laufen

  /* ---------- Gespeichertes ---------- */
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const merke = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher eben nicht */ } };
  const stand = Object.assign({ sterne: {}, rekord: {}, zeug: [], leute: 2, ton: true }, lies('imbiss.stand', {}));
  const sichere = () => merke('imbiss.stand', stand);
  Ton.setze(stand.ton);
  const verdient = () => Object.values(stand.sterne).reduce((a, b) => a + b, 0), frei = () => verdient() - R.ZEUG.filter((z) => stand.zeug.includes(z.id)).reduce((a, z) => a + z.preis, 0);
  const offen = (o) => o === 0 || (stand.sterne[R.ORTE[o - 1].id] || 0) > 0;

  let s = null, schritt = 'start', pause = false, leute = Bande.players || stand.leute, letzte = 0, sperre = 0, meldungBis = 0, rat = null, gezeigt = new Set();

  const finger = (i, k = '') => `<span class="finger ${k}"><span class="hut">${B.mütze}</span>${window.finger(i)}</span>`;
  const sterne = (n) => `<span class="sterne" role="img" aria-label="${n} von 3 Sternen">${[0, 1, 2].map((i) => B.stern(i < n)).join('')}</span>`;

  /* ---------- Start ---------- */
  function start() {
    schritt = 'start'; s = null; zu(); const lauf = lies('imbiss.lauf', null);
    app.className = 'start';
    app.innerHTML = `<div class="kopfzeile"><button class="rund" data-a="heim" aria-label="Zurück zur Spielauswahl">${B.Z.zurück}</button><h1>Extrawurst</h1><button class="rund frage" data-a="regeln" aria-label="Wie geht das?">?</button></div>
      <div class="wer" role="group" aria-label="Wie viele stehen in der Bude?">${NAME.map((n, i) => `<button data-a="leute" data-i="${i + 1}" class="${i < leute ? 'da' : ''}" aria-pressed="${i + 1 === leute}" aria-label="${i + 1} ${i ? 'Leute' : 'Person'}">${finger(i)}</button>`).join('')}</div>
      <p class="kurz">${leute === 1 ? 'Du stehst allein in der Bude.' : `Ihr seid zu ${['', '', 'zweit', 'dritt', 'viert', 'fünft', 'sechst'][leute]} in einer Bude.`} Wo sperrt ihr auf?`.replace('sperrt ihr', leute === 1 ? 'sperrst du' : 'sperrt ihr') + `</p>
      <div class="orte">${R.ORTE.map((o, i) => { const r = stand.rekord[`${o.id}-${leute}`]; return offen(i)
        ? `<button class="ort" data-a="ort" data-i="${i}">${B.hinten(o.id)}<span><b>${o.name}</b>${sterne(stand.sterne[o.id] || 0)}<small>${r ? `Rekord ${r} €` : 'Neu'}</small></span></button>`
        : `<div class="ort zu">${B.hinten(o.id)}<span><b>${o.name}</b><small>Erst einen Stern bei „${R.ORTE[i - 1].name}“ holen</small></span></div>`; }).join('')}</div>
      <div class="unten">${lauf ? `<button class="gross" data-a="weiterspielen">Weiterspielen</button>` : ''}<button class="gross hell" data-a="zeug">Ausrüstung <span class="nw">${frei()} ${B.stern(1)}</span></button></div>`;
  }

  /* ---------- Blätter ---------- */
  const auf = (h) => { blatt.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; blatt.hidden = false; };
  const zu = () => { blatt.hidden = true; blatt.innerHTML = ''; };
  function regeln() {
    auf(`<h2>So geht’s</h2><ul>
      <li>${B.ding('w')}<p>Würste, Pommes und Limo brauchen ein bisschen. <b>Tipp sie herunter, wenn der Balken grün ist</b>, sonst verkohlen sie.</p></li>
      <li>${B.ding('s')}<p>Alles andere landet mit einem Tipp auf dem Tablett. Tipp darauf, um es wegzuwerfen.</p></li>
      <li>${B.gast('gast', 'froh', 2636)}<p>Liegt genau die Bestellung auf dem Tablett, <b>tipp auf den Gast</b>. Wer zu lange wartet, geht und kostet ein Herz.</p></li>
      <li>${B.klecks('t')}<p>Flecken wischst du mit dem Finger weg. Feuer, Tauben und Stromausfälle tippst du weg.</p></li>
      <li>${B.mütze}<p>Ist die Schicht um, geht das Handy weiter. <b>Der Nächste erbt alles, wie es ist.</b> Ihr verdient zusammen und verliert zusammen.</p></li></ul>
      <button class="gross" data-a="zu">Alles klar</button>`);
  }
  function zeugBlatt() {
    auf(`<h2>Ausrüstung</h2><p>Bleibt für immer. Bezahlt wird mit Sternen, ihr habt <b class="nw">${frei()} ${B.stern(1)}</b> übrig.</p><ul class="zeug">${R.ZEUG.map((z) => { const hat = stand.zeug.includes(z.id); return `<li><p><b>${z.name}</b><br>${z.text}</p>${hat ? '<span class="hat">Habt ihr</span>' : `<button data-a="kauf" data-i="${z.id}" ${frei() < z.preis ? 'disabled' : ''} aria-label="${z.name} für ${z.preis} Sterne">${z.preis} ${B.stern(1)}</button>`}</li>`; }).join('')}</ul><button class="gross" data-a="zu">Fertig</button>`);
  }
  function pausenBlatt() {
    pause = true;
    auf(`<h2>Kurz zugesperrt</h2><p>Die Würste halten auch still.</p><button class="gross" data-a="weiter">Weiter</button><button class="gross hell" data-a="ton">Ton: ${Ton.an ? 'an' : 'aus'}</button><button class="gross hell" data-a="aufgeben">Abend abbrechen</button><button class="gross hell" data-a="heim">Zur Spielauswahl</button>`);
  }

  /* ---------- Die Bude ---------- */
  function baue() {
    const o = R.ORTE[s.ort]; gezeigt = new Set(); app.className = 'bude'; app.innerHTML = `
      <header><button class="rund" data-a="pause" aria-label="Pause">${B.Z.pause}</button><div id="kassa"><b></b><i><u></u>${s.ziele.map((z) => `<em style="left:${100 * z / s.ziele[2]}%"></em>`).join('')}</i></div><div id="ruf"></div></header>
      <div id="uhr"><i></i><b></b><span></span></div>
      <div id="fenster"><div class="aussicht">${B.hinten(o.id)}</div><div class="markise"></div>
        ${[0, 1, 2].map((i) => `<div class="stehplatz" id="g${i}"></div>`).join('')}<div id="rennt"></div></div>
      <div id="theke"><div id="tablett"></div><button id="kuebel" data-a="kuebel" aria-label="Ganzes Tablett in den Kübel">${B.eimer}</button><div id="taube"></div></div>
      <div id="herd"><div class="grill">${[0, 1, 2, 3].map((i) => `<button data-a="herd" data-h="grill" data-i="${i}"></button>`).join('')}</div>
        ${o.zutaten.includes('p') ? `<div class="fritt">${[0, 1].map((i) => `<button data-a="herd" data-h="fritt" data-i="${i}"></button>`).join('')}</div>` : ''}
        <div class="zapf"><button data-a="herd" data-h="zapf" data-i="0"></button></div></div>
      <div id="zutaten"></div><div id="flecken"></div><div id="dunkel" hidden></div><div id="meldung" aria-live="polite"></div><div id="luft"></div><div id="laden"></div>`;
    alt = {};
  }
  let alt = {};
  /** Schreibt nur dann ins Dokument, wenn sich etwas geändert hat. */
  const setz = (sel, schlüssel, html) => { if (alt[sel] === schlüssel) return false; alt[sel] = schlüssel; $(sel).innerHTML = html(); return true; };

  function blase(g) {
    if (g.art === 'geist') return '<b class="nix">nichts</b>';
    if (g.art === 'alien') return `${B.ding('w')}<small>alles, nur kein</small><span class="ohne">${B.ding([...'tmgz'].find((x) => !g.will.includes(x)) || 't')}</span>`;
    return g.will.slice(0, g.sagt).map((d, i) => B.ding(d, g.neu === i ? 'neu' : '')).join('') + (g.sagt < g.will.length ? '<b class="nix">…</b>' : '');
  }
  function zeichne() {
    if (!s || !$('#fenster')) return;
    const n = R.sterne(s);
    if (setz('#kassa b', s.geld + '|' + n, () => (n < 3 ? `${s.geld} <small>von ${s.ziele[n]} €</small>` : `${s.geld} € <small>läuft!</small>`))) { $('#kassa u').style.width = Math.min(100, 100 * s.geld / s.ziele[2]) + '%'; $$('#kassa em').forEach((e, i) => e.classList.toggle('da', i < n)); }
    setz('#ruf', s.ruf, () => { $('#ruf').setAttribute('aria-label', `${s.ruf} Herzen`); return Array.from({ length: s.ruf0 }, (_, i) => B.herz(i < s.ruf)).join(''); });
    $('#uhr i').style.transform = `scaleX(${Math.min(1, s.rest / (s.dauer + (s.extra === 'dauer' ? 8 : 0)))})`; $('#uhr').classList.toggle('knapp', s.rest < 5 && s.phase === 'schicht');
    setz('#uhr b', s.dran, () => { $('#uhr').style.cssText = farbe(s.dran); return s.leute > 1 ? NAME[s.dran] : 'Du'; }); setz('#uhr span', Math.ceil(s.rest), () => Math.ceil(s.rest));
    s.gaeste.forEach((g, i) => {
      const e = $('#g' + i); if (!g) { if (alt['g' + i]) { alt['g' + i] = 0; e.querySelector('button')?.remove(); alt['#g' + i] = 0; } return; }
      const p = g.geduld / g.voll, l = p > 0.55 ? 'froh' : p > 0.27 ? 'naja' : 'sauer', gut = R.passt(g, s.tablett);
      if (alt['g' + i] !== g.id) { alt['g' + i] = g.id; e.querySelector('button')?.remove(); e.insertAdjacentHTML('afterbegin', `<button data-a="gast" data-i="${i}"><span class="blase"><span class="will"></span><i><u></u></i></span><span class="figur ${g.art}"></span></button>`); alt[`#g${i} .will`] = alt[`#g${i} .figur`] = null; }
      setz(`#g${i} .figur`, l, () => B.gast(g.art, l, g.form));
      setz(`#g${i} .will`, g.will.join('') + g.sagt, () => { e.firstChild.setAttribute('aria-label', `${R.GAST[g.art].name || 'Gast'} will ${g.will.slice(0, g.sagt).map((d) => R.DING[d].name).join(', ') || 'nichts'}`); return blase(g); });
      const u = $('.blase u', e); u.style.transform = `scaleX(${p})`; e.firstChild.className = `${l} ${gut ? 'passt' : ''}`;
    });
    setz('#tablett', s.tablett.join(''), () => s.tablett.map((d, i) => `<button data-a="tablett" data-i="${i}" aria-label="${R.DING[d].name} wegwerfen">${B.ding(d)}</button>`).join('') || '<span>Tablett</span>');
    for (const h of ['grill', 'fritt', 'zapf']) $$(`[data-h=${h}]`).forEach((e, i) => {
      const x = s[h][i], [gar, weg] = R.zeiten(s, h), st = x ? R.stufe(s, h, x) : 'leer', p = x ? Math.min(1, x.t / gar) : 0, q = x ? Math.max(0, Math.min(1, (x.t - gar) / (weg - gar))) : 0;
      const k = st + (x && x.brand ? x.brand : '') + Math.round(p * 8) + Math.round(q * 8), id = h + i;
      if (alt[id] !== k) { alt[id] = k; e.innerHTML = !x ? (h === 'zapf' ? B.glas(0) : '') : x.brand ? B.flamme : h === 'zapf' ? B.glas(p) : B.brät(h, p, q); if (x && !x.brand) e.insertAdjacentHTML('beforeend', '<i><u></u></i>'); e.className = st; e.setAttribute('aria-label', { grill: 'Grillplatz', fritt: 'Fritteuse', zapf: 'Zapfhahn' }[h] + ': ' + { leer: 'leer', roh: 'noch nicht fertig', gar: 'fertig', kohle: 'verkohlt', brand: 'brennt' }[st]); }
      const u = $('u', e); if (u) u.style.transform = `scaleX(${st === 'roh' ? p : 1 - q})`; e.classList.toggle('eng', st === 'gar' && q > 0.6 && h !== 'zapf');
    });
    setz('#zutaten', s.ordnung.join(''), () => { const oben = s.ordnung.filter((z) => 'wps'.includes(z)), unten = s.ordnung.filter((z) => !'wps'.includes(z)), k = (z) => `<button data-a="zutat" data-i="${z}">${B.ding(z)}<b>${R.DING[z].name}</b></button>`; return `<div>${oben.map(k).join('')}</div><div>${unten.map(k).join('')}</div>`; });
    setz('#flecken', s.flecken.map((f) => f.id).join(), () => s.flecken.map((f) => `<div class="fleck" data-id="${f.id}" style="left:${f.x * 100}%;top:${f.y * 100}%"><span style="rotate:${f.dreh}deg">${B.klecks(f.farbe)}</span></div>`).join(''));
    s.flecken.forEach((f) => { $(`[data-id="${f.id}"]`).style.opacity = 0.25 + 0.75 * f.rest; });
    setz('#taube', s.taube ? 'x' : '', () => (s.taube ? `<button data-a="taube" aria-label="Taube verscheuchen">${B.taube}</button>` : ''));
    setz('#rennt', s.flucht ? 'x' : '', () => (s.flucht ? `<button data-a="flucht" aria-label="Wurst fangen">${B.läufer}</button>` : ''));
    if (s.flucht) { const t = s.flucht.t / s.flucht.dauer; $('#rennt').style.transform = `translate(${Math.sin(t * 9.4) * 38 * (1 - t * 0.2)}cqw,${-Math.abs(Math.sin(t * 26)) * 26}px)`; }
    if (setz('#dunkel', s.dunkel, () => (s.dunkel ? `<button data-a="sicherung">${B.Z.blitz}<b>Sicherung</b><small>noch ${s.dunkel} mal</small></button>` : ''))) $('#dunkel').hidden = !s.dunkel;
    app.classList.toggle('heiß', s.hitze > 0); app.classList.toggle('schwebend', s.schweben > 0);
    if (rat && !$('.rat')) zeigeRat(true);
  }

  /* ---------- Was die Bude sagt ---------- */
  function melde(text, dauer = 2.4, k = '') { const e = $('#meldung'); if (!e) return; e.innerHTML = `<span class="${k}">${text}</span>`; meldungBis = dauer; }
  function flieg(i, text, k = '') { const e = $('#g' + i), l = $('#luft'); if (!e || !l) return; const r = e.getBoundingClientRect(), a = app.getBoundingClientRect(); l.insertAdjacentHTML('beforeend', `<b class="${k}" style="left:${r.left - a.left + r.width / 2}px;top:${r.top - a.top + r.height * 0.45}px">${text}</b>`); const x = l.lastChild; setTimeout(() => x.remove(), 1300); }
  const SATZ = {
    falsch: ['Das hab ich nicht bestellt!', 'Soll das ein Witz sein?', 'Meine Katze kocht besser.', 'Und wo ist der Rest?', 'Das ist Kunst, oder?'],
    leer: ['Das Tablett ist noch leer.', 'Luft hab ich selber.'],
    weg: ['Dann ess ich eben daheim!', 'Ich schreib eine Bewertung!', 'Ich geh zum Kebab!', 'Ihr hört von meiner Mutter!'],
    gut: ['Mahlzeit!', 'Mmmh!', 'Ein Traum!', 'Endlich!', 'Schmatz!'],
  };
  const PANNE = { klecks: 'Die Soßenflasche ist geplatzt! Wisch die Flecken weg.', taube: 'Eine Taube! Sie frisst vom Tablett, tipp sie weg.', strom: 'Stromausfall! Hau auf die Sicherung.', flucht: 'Eine Wurst haut ab! Fang sie.', umraeumen: 'Wer hat hier umgeräumt?', hitze: 'Der Grill dreht durch! Alles gart viel schneller.', schweben: 'Schwerkraft weg! Die Zutaten schweben.' };
  const BEI = {
    kommt: ({ art }) => { Ton.spiel('glocke'); const r = R.GAST[art].regel; if (r && !gezeigt.has(art)) { gezeigt.add(art); melde(r, 5, 'lang'); } },
    auflegen: ({ art }) => Ton.spiel(art === 'zapf' ? 'plopp' : 'zisch'), herdvoll: ({ art }) => { melde(art === 'grill' ? 'Der Grill ist voll.' : 'Die Fritteuse ist voll.', 1.2); Ton.spiel('klick'); },
    drauf: () => Ton.spiel('plopp'), voll: () => { melde('Mehr geht nicht aufs Tablett.', 1.4); Ton.spiel('klick'); }, gar: () => Ton.spiel('gar'), kohle: () => Ton.spiel('kohle'),
    nochroh: () => { melde('Das braucht noch ein bisschen.', 1.1); Ton.spiel('klick'); },
    feuer: () => { melde('Es brennt! Tipp das Feuer aus.', 2.4, 'rot'); Ton.spiel('feuer'); app.animate(BEBEN, 350); }, puste: () => Ton.spiel('puste'), geloescht: () => { Ton.spiel('puste'); melde('Gelöscht. Die Wurst hat es nicht geschafft.', 1.8); },
    ueber: () => { Ton.spiel('klecks'); melde('Die Limo ist übergelaufen!', 1.8); }, muell: () => Ton.spiel('müll'), sauber: () => Ton.spiel('plopp'),
    wende: ({ i }) => { flieg(i, 'Ach nein, doch lieber …', 'sagt'); Ton.spiel('falsch'); }, oma: () => Ton.spiel('klick'), redetnoch: ({ i }) => flieg(i, 'Moment, Kinderl!', 'sagt'),
    sing: ({ i }) => { flieg(i, 'Laaaaa!', 'sagt'); Ton.spiel('sing'); $('#fenster').animate(BEBEN, 900); $('#zutaten').animate(BEBEN, 900); },
    weg: ({ i, art }) => { flieg(i, art === 'geist' ? 'Nicht einmal nichts!' : aus(SATZ.weg), 'sagt'); Ton.spiel('weg'); }, ruf: () => { $('#ruf').animate([{ scale: 1.5 }, { scale: 1 }], 400); },
    geklaut: ({ d }) => { melde(`Die Taube hat ${R.DING[d].name} gefressen!`, 1.8); Ton.spiel('gurr'); }, taubeweg: () => melde('Die Taube fand nichts Gutes und geht.', 1.6), gurr: () => { Ton.spiel('gurr'); $('#taube').animate(BEBEN, 250); }, verscheucht: () => { Ton.spiel('puste'); melde('Taube weg.', 1); },
    entkommen: () => melde('Die Wurst ist jetzt frei. Alles Gute ihr.', 2), klick: () => { Ton.spiel('klick'); $('#dunkel button').animate(BEBEN, 200); }, licht: () => Ton.spiel('licht'), gefangen: ({ geld }) => { melde(`Gefangen! ${geld} € Finderlohn.`, 1.5); Ton.spiel('kassa'); },
    panne: ({ p }) => { melde(PANNE[p], 2.8, 'rot'); Ton.spiel({ klecks: 'klecks', taube: 'gurr', strom: 'strom' }[p] || 'panne'); if (p === 'umraeumen') $('#zutaten').animate(BEBEN, 600); },
    falsch: ({ i, art }) => { flieg(i, art === 'geist' ? 'Zu viel! Ich will nichts!' : aus(SATZ.falsch), 'sagt'); Ton.spiel('falsch'); $('#g' + i).animate(BEBEN, 350); }, leer: ({ i }) => flieg(i, aus(SATZ.leer), 'sagt'),
    bedient: ({ i, geld, bericht }) => { flieg(i, `+${geld} €`, 'geld'); Ton.spiel('kassa'); melde(bericht === 'dreck' ? 'Der Prüfer hat Dreck gesehen. Ein Herz weg!' : bericht ? 'Der Prüfer findet nichts. Er wirkt enttäuscht.' : aus(SATZ.gut), bericht ? 2.6 : 1, bericht === 'dreck' ? 'rot' : ''); },
    schichtende: () => uebergabe(), ende: () => ende(),
  };
  const BEBEN = [0, -7, 6, -5, 4, -2, 0].map((x) => ({ transform: `translate(${x}px,${-x / 2}px)` }));
  function ereignisse() { while (s && s.ev.length) { const e = s.ev.shift(); BEI[e.t]?.(e); } }

  /* ---------- Tipps in der allerersten Schicht ---------- */
  const RATTEXT = { w: 'Leg eine Wurst auf den Grill.', herd: 'Fertig! Herunter damit.', zapf: 'Zapf eine Limo.', glas: 'Voll! Nimm das Glas.', zutat: 'Das fehlt noch auf dem Tablett.', gast: 'Passt genau! Tipp auf den Gast.', tablett: 'Das will gerade keiner. Weg damit.', fleck: 'Wisch den Fleck mit dem Finger weg.', warte: 'Kurz warten, bis der Balken grün ist.' };
  function zeigeRat(nur) {
    if (!nur) rat = R.rat(s) || ['warte'];
    $$('.rat').forEach((e) => e.classList.remove('rat'));
    const [a, b, c] = rat, z = { zutat: `[data-a=zutat][data-i="${b}"]`, herd: `[data-h="${b}"][data-i="${c}"]`, gast: `#g${b} button`, tablett: `[data-a=tablett][data-i="${b}"]`, fleck: `[data-id="${b}"]` }[a], e = z && $(z);
    if (e) e.classList.add('rat');
    const t = RATTEXT[a === 'zutat' && b === 'w' ? 'w' : a === 'herd' && b === 'zapf' ? (s.zapf[0] ? 'glas' : 'zapf') : a];
    if (!nur && meldungBis < 0.3 && t && (a !== 'warte' || s.gaeste.some(Boolean))) melde(t, 0.6);
  }

  /* ---------- Schichtwechsel ---------- */
  const mal = (n, ein, viele) => (n === 1 ? ein : `${['', '', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben'][n] || n} ${viele}`);
  function erbe() {
    const l = [], herd = [...s.grill, ...s.fritt], brand = herd.filter((x) => x && x.brand).length, kohle = s.grill.filter((x) => x && R.stufe(s, 'grill', x) === 'kohle').length, sauer = s.gaeste.filter((g) => g && g.geduld < g.voll * 0.4).length;
    const dazu = (bild, text) => l.push([bild, text]);
    if (brand) dazu(B.flamme, mal(brand, 'Ein kleines Feuer', 'Feuer')); if (s.dunkel) dazu(B.Z.blitz, 'Einen Stromausfall'); if (sauer) dazu(gesicht((g) => g.geduld < g.voll * 0.4, 'sauer'), mal(sauer, 'Einen stinksauren Gast', 'stinksaure Gäste')); if (s.taube) dazu(B.taube, 'Eine hungrige Taube');
    if (s.flecken.length) dazu(B.klecks(s.flecken[0].farbe), mal(s.flecken.length, 'Einen Fleck', 'Flecken')); if (kohle) dazu(B.ding('k'), mal(kohle, 'Eine verkohlte Wurst', 'verkohlte Würste')); if (s.flucht) dazu(B.läufer, 'Eine flüchtige Wurst');
    if (s.tablett.length) dazu(B.ding(s.tablett[0]), `Ein Tablett mit ${s.tablett.slice(0, 2).map((d) => R.DING[d].name).join(' und ')}${s.tablett.length > 2 ? ' und mehr' : ''}`);
    const ok = s.gaeste.filter(Boolean).length - sauer; if (l.length < 4 && ok) dazu(gesicht((g) => g.geduld >= g.voll * 0.4, 'naja'), mal(ok, 'Einen wartenden Gast', 'wartende Gäste'));
    return l.length ? l.slice(0, 4) : [[B.stern(1), 'Eine blitzsaubere Bude. Verdächtig.']];
  }
  function gesicht(f, laune) { const g = s.gaeste.find((x) => x && f(x)); return B.gast(g.art, laune, g.form); }
  function uebergabe() {
    schritt = 'uebergabe'; rat = null; $$('.rat').forEach((e) => e.classList.remove('rat')); merke('imbiss.lauf', { ...s, ev: [] }); sperre = performance.now() + 900 * Math.min(1, 1 / TEMPO);
    const o = R.ORTE[s.ort], i = s.dran, vor = (i + s.leute - 1) % s.leute, erst = !s.schicht, allein = s.leute === 1;
    const neuDa = Object.keys(o.gaeste).filter((a) => R.GAST[a].regel && !R.ORTE.slice(0, s.ort).some((x) => x.gaeste[a]));
    const e = $('#laden'); e.style.cssText = farbe(i); e.className = 'zu';
    e.innerHTML = `<div class="oben">${finger(i)}<div><h2>${erst ? (allein ? 'Du sperrst auf' : `${NAME[i]} sperrt auf`) : allein ? 'Nächste Schicht' : `Handy an ${NAME[i]}`}</h2><p>${erst ? `${o.name}. ${o.text}` : `Schicht ${s.schicht + 1} von ${s.schichten}`}</p></div></div>
      <div class="erbe">${erst ? `<h3>${neuDa.length ? 'Neue Kundschaft' : 'Heute'}</h3>${neuDa.slice(0, 3).map((a) => `<p class="neu">${B.gast(a, 'froh')}<span>${R.GAST[a].regel}</span></p>`).join('')}<p class="ziel">${s.schichten} Schichten. ${B.stern(1)} ab ${s.ziele[0]} €, alle drei ab ${s.ziele[2]}&nbsp;€.</p>`
        : `<h3>${allein ? 'Du erbst von dir selbst' : `Du erbst von ${NAME[vor]}`}</h3><ul>${erbe().map(([b, x]) => `<li><span>${b}</span>${x}</li>`).join('')}</ul>`}</div>
      <h3>Such dir was aus, dann geht’s los:</h3>
      <div class="wahl">${s.wahl.map((x) => `<button data-a="los" data-i="${x}"><b>${R.EXTRA[x].name}</b><span>${R.EXTRA[x].text}</span></button>`).join('')}</div>`;
    Ton.spiel('laden');
  }
  function los(x) {
    if (performance.now() < sperre || schritt !== 'uebergabe') return;
    if (x === 'charme' || x === 'vorrat' || x === 'putz') alt.x = 0;
    R.beginne(s, x); schritt = 'schicht'; letzte = 0; $('#laden').className = 'auf'; $('#meldung').innerHTML = ''; Ton.spiel('licht');
  }

  /* ---------- Feierabend ---------- */
  const TITEL = [
    ['brand', 'Pyrotechnik', (n) => `${n}-mal Feuer in der Schicht`], ['geld', 'Kassenschlager', (n) => `${n} € verdient`], ['gefangen', 'Wurstfänger', (n) => `${n} Würste gefangen`],
    ['tauben', 'Taubenschreck', (n) => `${n} Tauben verjagt`], ['verloren', 'Gästeverschrecker', (n) => `${n} Gäste vergrault`], ['falsch', 'Kreative Küche', (n) => `${n}-mal das Falsche serviert`],
    ['geloescht', 'Freiwillige Feuerwehr', (n) => `${n} Feuer gelöscht`], ['gewischt', 'Putzperle', (n) => `${n} Flecken gewischt`], ['muell', 'Kübelfreund', (n) => `${n} Sachen weggeworfen`], ['verkohlt', 'Köhlerei', (n) => `${n} Sachen verkohlt`], ['bedient', 'Fließband', (n) => `${n} Gäste bedient`],
  ];
  const EINE = { Würste: 'eine Wurst', Tauben: 'eine Taube', Gäste: 'einen Gast', Flecken: 'einen Fleck', Sachen: 'eine Sache', Feuer: 'ein Feuer' };
  const einzahl = (t) => t.replace(/^1 (\S+)/, (m, w) => EINE[w] || m).replace(/^1-mal/, 'einmal');
  function titel() {
    const r = s.stat.map(() => null), rest = TITEL.map((t) => ({ t, max: Math.max(...s.stat.map((x) => x[t[0]])) })).filter((x) => x.max > 0);
    for (const { t, max } of rest) { const i = s.stat.findIndex((x, j) => !r[j] && x[t[0]] === max); if (i >= 0) r[i] = [t[1], einzahl(t[2](max))]; }
    return r.map((x, i) => x || ['War auch dabei', einzahl(`${s.stat[i].bedient} Gäste bedient`)]);
  }
  function ende() {
    schritt = 'ende'; rat = null; merke('imbiss.lauf', null);
    const o = R.ORTE[s.ort], n = R.sterne(s), k = `${o.id}-${s.leute}`, neu = s.geld > (stand.rekord[k] || 0) && s.ruf > 0, vorher = stand.sterne[o.id] || 0, T = titel(), mehr = Math.max(0, n - vorher), auf1 = !vorher && n && R.ORTE[s.ort + 1];
    if (neu) stand.rekord[k] = s.geld; if (n > vorher) stand.sterne[o.id] = n; sichere();
    Ton.spiel('weg'); setTimeout(() => {
      if (schritt !== 'ende') return; Ton.spiel(n ? 'sieg' : 'pleite'); app.className = 'feierabend'; const weiter = offen(s.ort + 1) && R.ORTE[s.ort + 1];
      app.innerHTML = `<h1>${s.ruf <= 0 ? 'Zugesperrt!' : n === 3 ? 'Bude des Jahres!' : n ? 'Feierabend!' : 'Fast!'}</h1><div class="große">${sterne(n)}</div>
        <p class="kurz">${s.ruf <= 0 ? `Euer Ruf ist dahin, nach ${s.geld} €.`.replace('Euer', s.leute === 1 ? 'Dein' : 'Euer') : `${s.geld} € in der Kassa.${neu ? ' Rekord!' : ''} ${n < 3 ? `Der ${['erste', 'zweite', 'dritte'][n]} Stern kommt bei ${s.ziele[n]} €.` : ''}`}</p>
        ${auf1 ? `<p class="frei">Neuer Ort offen: <b>${auf1.name}</b></p>` : mehr ? `<p class="frei"><b>${mehr} ${mehr > 1 ? 'neue Sterne' : 'neuer Stern'}</b> für die Ausrüstung</p>` : ''}
        <ol class="leute ${s.leute > 4 ? 'viele' : ''}">${T.map((t, i) => `<li style="${farbe(i)}">${finger(i)}<div><small>${s.leute > 1 ? NAME[i] : 'Du'}</small><b>${t[0]}</b><span>${t[1]}</span></div></li>`).join('')}</ol>
        <div class="unten">${weiter ? `<button class="gross" data-a="ort" data-i="${s.ort + 1}">Weiter: ${weiter.name}</button>` : ''}<button class="gross ${weiter ? 'hell' : ''}" data-a="ort" data-i="${s.ort}">Nochmal</button><button class="gross hell" data-a="start">Alle Orte</button></div>`;
    }, 700 / TEMPO);
  }

  /* ---------- Bedienung ---------- */
  function spiele(o) { zu(); pause = false; s = R.neu(o, leute, stand.zeug); baue(); zeichne(); uebergabe(); }
  function tu(a, d) {
    if (a === 'heim') return Bande.home(); if (a === 'start') return start(); if (a === 'regeln') return regeln(); if (a === 'zu') { zu(); if (schritt === 'start') start(); return; }
    if (a === 'leute') { leute = stand.leute = +d.i; sichere(); return start(); }
    if (a === 'ort') return spiele(+d.i);
    if (a === 'zeug') return zeugBlatt(); if (a === 'kauf') { const z = R.ZEUG.find((x) => x.id === d.i); if (frei() >= z.preis && !stand.zeug.includes(z.id)) { stand.zeug.push(z.id); sichere(); Ton.spiel('kassa'); } return zeugBlatt(); }
    if (a === 'pause') { if (schritt !== 'ende') pausenBlatt(); return; } if (a === 'weiter') { zu(); pause = false; letzte = 0; return; }
    if (a === 'ton') { stand.ton = !stand.ton; Ton.setze(stand.ton); sichere(); return pausenBlatt(); } if (a === 'aufgeben') { merke('imbiss.lauf', null); pause = false; return start(); }
    if (a === 'weiterspielen') { s = lies('imbiss.lauf', null); if (!s) return start(); leute = s.leute; pause = false; baue(); zeichne(); return uebergabe(); }
    if (a === 'los') return los(d.i);
    if (schritt !== 'schicht' || pause) return;
    if (a === 'herd') R.tipp(s, 'herd', d.h, +d.i); else if (a === 'zutat') R.tipp(s, 'zutat', d.i); else R.tipp(s, a, +d.i);
    ereignisse(); zeichne();
  }
  // In der Bude zählt schon das Berühren, auf den anderen Seiten der fertige Tipp.
  const SOFORT = ['herd', 'zutat', 'gast', 'tablett', 'kuebel', 'taube', 'sicherung', 'flucht'];
  let wischt = null;
  addEventListener('pointerdown', (e) => {
    Ton.wecke(); wischt = { x: e.clientX, y: e.clientY };
    const b = e.target.closest('[data-a]'); if (b && SOFORT.includes(b.dataset.a)) { e.preventDefault(); b.classList.remove('druck'); void b.offsetWidth; b.classList.add('druck'); tu(b.dataset.a, b.dataset); }
    const f = e.target.closest('.fleck'); if (f) wische(+f.dataset.id, 0.12);
  });
  addEventListener('pointermove', (e) => {
    if (!wischt || schritt !== 'schicht' || pause || !s.flecken.length) return;
    const weg = Math.hypot(e.clientX - wischt.x, e.clientY - wischt.y); wischt = { x: e.clientX, y: e.clientY };
    $$('.fleck').forEach((f) => { const r = f.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width * 0.62) wische(+f.dataset.id, weg / (r.width * 2.2)); });
  });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { wischt = null; });
  function wische(id, n) { if (schritt !== 'schicht' || pause) return; R.tipp(s, 'fleck', id, n); ereignisse(); zeichne(); }
  addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && (!SOFORT.includes(b.dataset.a) || e.detail === 0)) tu(b.dataset.a, b.dataset); });
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && schritt === 'schicht') pause ? tu('weiter') : tu('pause'); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && schritt === 'schicht' && !pause) pausenBlatt(); });
  let vonApp = false; Bande.onPause((an) => { if (an) { vonApp = !pause; pause = true; } else if (vonApp) { vonApp = false; pause = false; letzte = 0; } });

  let ratUhr = 0, sek = 0;
  function bild(z) {
    requestAnimationFrame(bild); if (!s || pause || schritt !== 'schicht') { letzte = 0; return; }
    const dt = letzte ? Math.min(0.1, (z - letzte) / 1000) : 0; letzte = z;
    let t = dt * TEMPO; while (t > 0 && s && schritt === 'schicht') { R.takt(s, Math.min(t, 0.05)); t -= 0.05; ereignisse(); }
    if (schritt !== 'schicht') { zeichne(); return; }
    if ((meldungBis -= dt) <= 0 && $('#meldung')?.firstChild) $('#meldung').innerHTML = '';
    const r = Math.ceil(s.rest); if (r !== sek) { sek = r; if (r <= 5 && r > 0) Ton.spiel('tick'); }
    if (s.ort === 0 && !stand.sterne.bahnhof && s.schicht < 2) { if ((ratUhr -= dt) <= 0) { ratUhr = 0.35; zeigeRat(); } } else rat = null;
    zeichne();
  }
  requestAnimationFrame(bild);
  window.Spiel = { get s() { return s; }, get schritt() { return schritt; }, get pause() { return pause; } };
  start(); if (!verdient() && !lies('imbiss.kennt', 0)) { merke('imbiss.kennt', 1); regeln(); }
})();
