/* Ablauf und Oberfläche. Die Regeln stehen in regeln.js, hier wird nur gezeigt und getippt. */
(() => {
  const R = window.Regeln, { K, D } = R, B = window.Bilder, KB = window.Kartenbild, ST = K.STAEDTE, E = R.euro;
  const $ = (q, w = document) => w.querySelector(q), app = $('#app'), blatt = $('#blatt'), ruf = $('#ruf');
  const FARBEN = window.Bande.colors, NAMEN = window.Bande.names, DUNKEL = ['#fff', '#fff', '#2b1145', '#fff', '#2b1145', '#2b1145'];
  const BOTNAMEN = ['Huber', 'Brummi', 'Rasant'], STUFEN = { 1: 'gemütlich', 2: 'tüchtig', 3: 'ausgefuchst' };
  const TEMPO = window.TESTLAUF || 1, warte = (ms) => new Promise((r) => setTimeout(r, ms * TEMPO));
  let s = null, wahl = null, lauf = 0, seite = null, schnell = false, tab = 'flotte', filter = { sort: 'nah', nur: true }, setup = null, antwortAuf = null, seitenwahl = null;
  const lies = (k) => { try { return JSON.parse(localStorage.getItem('sattelfest.' + k)); } catch (e) { return null; } }, schreib = (k, v) => { try { if (v === null) localStorage.removeItem('sattelfest.' + k); else localStorage.setItem('sattelfest.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher */ } };
  const opt = Object.assign({ ton: true, gelesen: false }, lies('optionen')); Ton.setze(opt.ton);
  const platz = () => s.art === 'solo' ? 'firma' : 'match', sichern = () => { if (s) schreib(platz(), s.phase === 'ende' ? null : s); };
  const laden = (k) => { const x = lies(k); if (x && x.tage === null) x.tage = Infinity; return x; };
  const menschen = () => s.spieler.filter((p) => !p.bot).length, ich = () => R.spieler(s), solo = () => s.art === 'solo';
  const lkw = () => ich().lkw.find((l) => l.id === wahl) || ich().lkw[0];

  // ---- Schreibweisen ----
  const uhr = (t) => { t = Math.round(t * 12) / 12; return `${Math.floor(t) % 24}:${String(Math.round((t % 1) * 60)).padStart(2, '0')}`; };
  const wann = (tag, t) => { const n = tag + Math.floor(t / 24); return `${R.wochentag(n)} ${uhr(t)}`; };
  const dauer = (h) => { const m = Math.max(5, Math.round(h * 12) * 5); return m < 60 ? `${m} Minuten` : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} Stunden`; };
  const frist = (j) => { const w = Math.floor(j.bis.tag / 5) - Math.floor(s.tag / 5); return `bis ${j.bis.tag === s.tag ? 'heute' : R.wochentag(j.bis.tag)} ${j.bis.h} Uhr${w === 1 ? ' nächste Woche' : ''}`; };
  const chance = (p) => `${Math.max(1, Math.round(p * 100))} %`, zahl = (n, k = 0) => n.toFixed(k).replace('.', ','), tonnen = (n) => zahl(n, 1) + ' t';
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ICON = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>', hoch: '<path d="M12 19V5M6 11l6-6 6 6"/>', menue: '<path d="M4 7h16M4 12h16M4 17h16"/>', karte: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  };
  const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const PFEIL = '<svg class="pfeil" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 38V26q0-5 4-9l9-9h-9V2h19v19h-6v-9l-8 9q-3 3-3 7v10z" fill="currentColor"/></svg>';
  const knopf = (a, t, k = '', mehr = '') => `<button class="k ${k}" data-a="${a}" ${mehr}>${t}</button>`;
  function sage(t, art = '') { ruf.innerHTML = `<div class="${art}">${t}</div>`; clearTimeout(sage.t); sage.t = setTimeout(() => { ruf.innerHTML = ''; }, 2400); }

  // ---- Start ----
  function start() {
    lauf++; s = null; blatt.hidden = true; seite = null; document.body.style.removeProperty('--p'); const n = window.Bande.players, firma = laden('firma'), m = laden('match'); Ton.brumm(false);
    const passtM = m && (!n || m.spieler.filter((p) => !p.bot).length === n);
    app.className = 'start'; app.innerHTML = `<div class="bild">${B.titel()}</div><h1>Sattelfest</h1><div class="wahlen">
      ${passtM ? knopf('weiterMatch', `Weiterspielen <small>${m.spieler.length} Speditionen, ${m.phase === 'ende' ? '' : `Tag ${m.tag + 1} von ${m.tage}`}</small>`, 'schild') : ''}
      ${!n || n === 1 ? knopf('firma', firma ? `Eigene Firma <small>Woche ${Math.floor(firma.tag / 5) + 1}, ${E(firma.spieler[0].geld)}</small>` : 'Eigene Firma <small>allein, so lange du magst</small>', 'schild') : ''}
      ${!n || n === 1 ? knopf('setup', 'Gegen den Computer', 'papier', 'data-n="1"') : knopf('setup', passtM ? 'Neue Partie' : 'Gegeneinander', passtM ? 'papier' : 'schild', `data-n="${n}"`)}
      ${!n ? knopf('setup', 'Gegeneinander', 'papier', 'data-n="2"') : ''}</div><div class="unten"><button data-a="regeln">So geht's</button><button data-a="heim">Andere Spiele</button></div>`;
  }
  function baueSetup(n) {
    const alt = lies('setup') || {}; setup = { n, bots: n === 1 ? 2 : 0, stufe: alt.stufe || 2, tage: n > 3 ? 5 : 10, heim: R.HEIME.slice(0, 6) }; zeigSetup();
  }
  function zeigSetup() {
    const u = setup, g = u.n + u.bots, max = Math.min(3, 6 - u.n); app.className = 'setup'; document.body.style.removeProperty('--p');
    app.innerHTML = `<header><button class="rund" data-a="start" aria-label="Zurück">${icon('x')}</button><h1>Wer fährt mit?</h1></header><div class="sitze">${Array.from({ length: g }, (_, i) => { const bot = i >= u.n, f = FARBEN[i]; return `<div class="sitz" style="--c:${f};--auf:${DUNKEL[i]}"><b>${bot ? BOTNAMEN[i - u.n] : NAMEN[i]}</b><button data-a="heimat" data-i="${i}">Hof in ${ST[u.heim[i]].name}</button></div>`; }).join('')}</div>
      ${u.n > 1 && !window.Bande.players ? zeile('Leute', [2, 3, 4, 5, 6].map((k) => ['leute', k, k, u.n === k])) : ''}
      ${max ? zeile('Computer dazu', Array.from({ length: max + 1 }, (_, k) => k).filter((k) => u.n + k > 1).map((k) => ['bots', k, k, u.bots === k])) : ''}
      ${u.bots ? zeile('Sie fahren', [1, 2, 3].map((k) => ['stufe', k, STUFEN[k], u.stufe === k])) : ''}
      ${zeile('Dauer', [[5, '1 Woche'], [10, '2 Wochen'], [20, '4 Wochen']].map(([k, t]) => ['tage', k, t, u.tage === k]))}
      <p class="leise">Jede Spedition beginnt mit zwei Lkw und 4.000 €. Wer am Schluss am meisten Geld hat, gewinnt.</p>${knopf('los', `Los geht's${PFEIL}`, 'schild gross')}`;
  }
  const zeile = (t, l) => `<div class="zeile"><span>${t}</span><div class="wahl">${l.map(([a, v, n, an]) => `<button data-a="${a}" data-v="${v}" class="${an ? 'an' : ''}" aria-pressed="${!!an}">${n}</button>`).join('')}</div></div>`;
  function neuePartie() {
    const u = setup, leute = Array.from({ length: u.n + u.bots }, (_, i) => ({ name: i < u.n ? NAMEN[i] : BOTNAMEN[i - u.n], farbe: FARBEN[i], dunkel: DUNKEL[i], platz: i, heim: u.heim[i], bot: i < u.n ? 0 : u.stufe }));
    schreib('setup', { stufe: u.stufe }); s = R.neu({ art: 'match', tage: u.tage, spieler: leute }); spiele(true);
  }
  function neueFirma(heim) { s = R.neu({ art: 'solo', spieler: [{ name: 'Du', farbe: FARBEN[0], dunkel: '#fff', platz: 0, heim }] }); spiele(true); }

  // ---- Spielbild ----
  function spiele(neu) {
    lauf++; seite = null; blatt.hidden = true; wahl = null; app.className = 'spiel';
    app.innerHTML = '<div class="leiste"></div><div class="feld"><div class="kartenhalter"></div><div class="tafel"></div><button class="rund ganz" data-a="ganz" aria-label="Ganze Karte zeigen">' + icon('karte') + '</button><div class="banner"></div></div><div class="pult"></div>';
    KB.baue($('.kartenhalter'), stadtTipp); KB.ganz(0); sichern();
    if (neu && !opt.gelesen) { opt.gelesen = true; schreib('optionen', opt); weiterMit(); zeigRegeln(); } else weiterMit();
  }
  /* Zeigt, was der Spielstand gerade verlangt */
  function weiterMit(gleich) {
    if (!s) return; sichern(); const p = s.phase === 'ende' || s.phase === 'woche' ? null : ich(); farbe(s.phase === 'ausschreibung' ? s.spieler[R.bieter(s)] || s.spieler[0] : p || s.spieler[0]); leiste(); tafel();
    if (s.phase === 'ausschreibung') return auktion();
    if (s.phase === 'plan') { if (p.bot) return botZug(p); if (!gleich) { wahl = (p.lkw.find((l) => !l.halte.length) || p.lkw[0]).id; if (menschen() > 1) banner(p); schau(); } return plan(); }
    if (s.phase === 'fahrt') return p.bot ? botZug(p, true) : fahrt();
    if (s.phase === 'woche') return woche();
    if (s.phase === 'ende') return ende();
  }
  const farbe = (p) => { document.body.style.setProperty('--p', p.farbe); document.body.style.setProperty('--auf', p.dunkel); };
  function banner(p) { const b = $('.banner'); b.innerHTML = `<b style="background:${p.farbe};color:${p.dunkel}">${p.name} ist dran</b>`; const t = lauf; setTimeout(() => { if (t === lauf) b.innerHTML = ''; }, 1500); }
  function leiste() {
    const L = $('.leiste'); if (!L) return; const dran = s.phase === 'plan' || s.phase === 'fahrt' ? ich() : s.phase === 'ausschreibung' ? s.spieler[R.bieter(s)] : null;
    L.classList.toggle('voll', s.spieler.length > 4); L.innerHTML = `<button class="rund" data-a="menue" aria-label="Menü">${icon('menue')}</button>` + (solo() ? `<div class="konto"><b class="${s.spieler[0].geld < 0 ? 'minus' : ''}">${E(s.spieler[0].geld)}</b><small>${s.spieler[0].lkw.length} von ${R.maxLkw(s, s.spieler[0])} Lkw</small></div>` : s.spieler.map((p) => `<div class="chip${p === dran ? ' dran' : ''}" style="--c:${p.farbe};--auf:${p.dunkel}"><i>${p.name}</i><b>${zahl(p.geld / 1000, 1)}<small> T€</small></b></div>`).join(''));
  }
  function tafel() { const n = R.aktiveNews(s), w = Math.floor((s.phase === 'woche' ? s.tag - 1 : s.tag) / 5) + 1; const t = $('.tafel'); if (t) t.innerHTML = `<b>${s.phase === 'woche' || s.phase === 'ende' ? 'Wochenende' : R.wochentag(s.tag)}</b><span>${solo() ? `Woche ${w}` : `Tag ${Math.min(s.tag + 1, s.tage)} von ${s.tage}`}</span><span class="diesel">Diesel ${zahl(s.diesel, 2)} €</span>${n.text ? `<em>${n.text}</em>` : ''}`; }

  /* Strecke der ganzen Tour als Abschnitte */
  function weg(l) {
    const o = [], voll = new Set(l.fracht.filter((f) => f.auf).map((f) => f.j.id)); let pos = l.pos;
    for (const h of l.halte) { const z = R.haltOrt(l, h); while (pos.ort !== z) { const w = K.weiter(pos, z); o.push({ e: w.e.i, von: w.von, a: w.ab, b: w.e.km, leer: !voll.size }); pos = { ort: w.nach }; } if (h.a === 'lade') voll.add(h.j); if (h.a === 'liefer') voll.delete(h.j); } return o;
  }
  function kartenstand(aktiv) {
    const p = ich(), l = aktiv || lkw(), badges = {}; const heim = {}; for (const q of s.spieler) heim[q.heim] = q.farbe;
    if (s.phase === 'plan' && !p.bot) for (const j of [...s.markt, ...p.buch]) { const b = badges[j.von] = badges[j.von] || { n: 0, gut: false }; b.n++; if (!R.hindernis(l, j)) b.gut = true; }
    KB.orte(badges, p.bot ? [] : l.halte.map((h) => R.haltOrt(l, h)), heim); KB.strecke(p.bot && !aktiv ? [] : weg(l), p.farbe);
    KB.lkws(s.spieler.flatMap((q) => q.lkw.map((x, i) => ({ id: x.id, pos: x.pos, farbe: q.farbe, dunkel: q.dunkel, eigen: q === p, wahl: x === l && q === p, voll: x.fracht.some((f) => f.auf), z: q === p && q.lkw.length > 1 ? i + 1 : '' }))));
  }
  function schau(ms) { const l = lkw(), pk = [KB.punkt(l.pos), ...l.halte.map((h) => KB.XY[R.haltOrt(l, h)])]; KB.zeig(pk, 290, ms); }

  // ---- Planen ----
  function plan() {
    const p = ich(), l = lkw(), v = R.vorschau(s, l), F = D.FAHRER[l.fahrer]; wahl = l.id; kartenstand();
    const tabs = p.lkw.map((x, i) => `<button class="tab${x === l ? ' an' : ''}" data-a="lkw" data-id="${x.id}" aria-label="Lkw ${i + 1}, ${D.FAHRER[x.fahrer].name}">${B.kopf(x.fahrer, p.farbe)}<span><b>${D.FAHRER[x.fahrer].name}</b><small>${x.halte.length ? `${x.halte.length} Halt${x.halte.length > 1 ? 'e' : ''}` : 'steht'}</small></span>${x.halte.length ? '' : '<i class="punkt"></i>'}</button>`).join('');
    const fuhr = p.lkw.filter((x) => x.halte.length).length, voll = R.lastProbe(l), schwer = R.ueberladen(l), da = v.halte;
    const halte = l.halte.map((h, i) => {
      const z = da[i], f = l.fracht.find((x) => x.j.id === h.j), spaet = h.a === 'liefer' && z && R.spaetTage(f.j, z.tag, z.t), geb = f && !f.auf ? R.stornoPreis(s, l, h.j) : null, was = h.a === 'lade' ? `lädt ${R.ware(f.j).name}` : h.a === 'liefer' ? spaet ? `<b class="rot">zu spät, −${Math.round((1 - R.nachlass(spaet)) * 100)} %</b>` : `bringt ${R.ware(f.j).name}` : h.a === 'werk' ? `Werkstatt, ${E(R.werkPreis(p, l, h.o))}` : 'hinfahren';
      return `<li class="${h.a}"><time>${z ? wann(z.tag, z.t) : 'später'}</time><span><b>${ST[R.haltOrt(l, h)].name}</b><small>${was}</small></span>${i ? `<button data-a="hoch" data-i="${i}" aria-label="Halt nach vorn">${icon('hoch')}</button>` : ''}${h.a === 'liefer' ? '' : `<button data-a="weg" data-i="${i}" aria-label="Halt streichen${geb ? `, kostet ${E(geb)}` : ''}">${icon('x')}</button>`}</li>`;
    }).join('');
    const ort = K.ortName(l.pos), buch = p.buch.length ? `<b class="marke">${p.buch.length} gewonnen</b>` : '';
    $('.pult').innerHTML = `<div class="tabs">${tabs}<button class="tab buero" data-a="buero">Büro</button></div>
      <div class="planung"><div class="scheibe">${B.tacho(v.heute.segs.length ? v.heute : null, Infinity, v.heute.segs.length ? [zahl(v.heute.fahr, 1), 'Std. Lenkzeit'] : '')}</div>${halte ? `<ol class="halte">${halte}</ol>` : `<div class="steht"><p>${F.name} steht ${l.pos.ort ? 'in ' : 'auf der '}<b>${ort}</b>.</p><p>Such an der Börse oder auf der Karte eine Fracht.</p></div>`}</div>
      <div class="knoepfe">${knopf('boerse', `Börse <small>${s.markt.length} Frachten</small>${buch}`, 'papier')}<button class="k laderaum${schwer ? ' rot' : ''}" data-a="laderaum" aria-label="Laderaum${schwer ? ', falsch beladen' : ''}">${B.zug({ typ: l.typ, farbe: p.farbe, auflieger: l.auflieger, da: (voll.reduce((a, x) => x.da.length > a.da.length ? x : a, voll[0])).da })}${schwer ? '<b>Achsen!</b>' : ''}</button>${knopf('abfahrt', `Abfahrt${PFEIL}${fuhr < p.lkw.length ? `<small>${fuhr} von ${p.lkw.length} fahren</small>` : ''}`, 'schild')}</div>`;
    const ol = $('.halte'); if (ol && plan.neu) { ol.scrollTop = 9999; } plan.neu = false; leiste();
  }
  /* Was wäre, wenn der gewählte Lkw diese Fracht nimmt? */
  function probe(l, j) {
    const grund = R.hindernis(l, j); if (grund) return { grund }; const c = R.klon(l), vor = R.vorschau(s, l), f = { j, p: 0, auf: false }; c.fracht.push(f); c.halte.push({ a: 'lade', j: j.id }, { a: 'liefer', j: j.id }); let ok = false;
    for (; f.p + j.r <= R.REIHEN; f.p++) if (R.passt(c)) { ok = true; break; } if (!ok) return { grund: 'Kein Platz mehr' };
    const v = R.vorschau(s, c), z = v.halte[v.halte.length - 1], pos = vor.ende; return { an: z, spaet: z ? R.spaetTage(j, z.tag, z.t) : 1, leer: K.rest(pos, j.von, 'km'), nachEnde: z && z.tag >= s.tage };
  }
  function brief(l, j, x) {
    const p = ich(), w = R.ware(j), k = D.KUNDEN[w.k], buch = p.buch.includes(j), e = R.wert(s, p, l, j), haus = R.hausspedition(s, p, w.k);
    return `<article class="brief${x.grund ? ' geht-nicht' : ''}${buch ? ' gewonnen' : ''}" style="--k:${k.farbe}"><div class="kopfz"><b>${k.name}${haus ? ' ★' : ''}</b><span>${frist(j)}${j.express ? ' <em>Express</em>' : ''}</span></div><div class="bildw">${B.ware(j.ware, j.r)}</div><div class="inhalt"><h3>${ST[j.von].name} <i>nach</i> ${ST[j.nach].name}</h3><p>${w.name}, ${j.r === R.REIHEN ? 'ganzer Lkw' : j.r + ' von 11 Reihen'}, <span class="${j.t > 25.5 ? 'rot' : ''}">${tonnen(j.t)}</span></p><p>${j.km} km${x.grund ? '' : `, vorher ${x.leer < 1 ? 'keine Anfahrt' : Math.round(x.leer) + ' km Anfahrt'}`}</p>${x.grund ? `<p class="rot">${x.grund}</p>` : `<p>Ankunft ${x.an ? wann(x.an.tag, x.an.t) : '?'}${x.nachEnde ? ' <b class="rot">nach Spielende</b>' : x.spaet ? ' <b class="rot">zu spät</b>' : ''}</p>`}</div><button class="nehmen" data-a="nimm" data-id="${j.id}" ${x.grund ? 'disabled' : ''}><b>${E(e)}</b><small>${zahl(e / j.km, 2)} €/km</small></button></article>`;
  }
  function boerse(ort) {
    const l = lkw(), p = ich(); seite = { art: 'boerse', ort }; let liste = [...p.buch, ...s.markt].filter((j) => !ort || j.von === ort).map((j) => ({ j, x: probe(l, j) })); const alle = liste.length; if (filter.nur && !ort) liste = liste.filter(({ x, j }) => !x.grund || p.buch.includes(j));
    const nah = (a) => a.x.grund ? 9e6 : a.x.leer, pr = (a) => (a.x.grund ? -9 : 0) + R.wert(s, p, l, a.j) / (a.j.km + (a.x.leer || 0)); liste.sort((a, b) => (p.buch.includes(b.j) - p.buch.includes(a.j)) || (filter.sort === 'nah' ? nah(a) - nah(b) : pr(b) - pr(a)));
    const morgen = p.ausbau.dispo && !ort ? s.morgen : [];
    let kopf = `<h2>${ort ? ST[ort].name : 'Frachtenbörse'}</h2>`, extra = '';
    if (ort) {
      const hier = s.spieler.flatMap((q) => q.lkw.filter((x) => x.pos.ort === ort && q !== p).map((x) => ({ q, x })));
      extra = `<div class="stadt">${l.pos.ort === ort && !l.halte.length ? '' : knopf('hin', 'Leer hinfahren', 'blass', `data-o="${ort}"`)}${l.zustand < 97 ? knopf('werk', `Werkstatt <small>${E(R.werkPreis(p, l, ort))}, 2 Stunden</small>`, 'blass', `data-o="${ort}"`) : ''}</div>${ST[ort].aus < 0.7 ? '<p class="leise">Hier wird wenig verladen. Wer herkommt, fährt oft leer heim.</p>' : ST[ort].aus > 1.35 ? '<p class="leise">Hier wird viel verladen, Rückfracht findet sich fast immer.</p>' : ''}${hier.map(({ q, x }) => gegnerLkw(q, x)).join('')}`;
    } else extra = `<div class="sortier"><div class="wahl">${[['nah', 'Nächste zuerst'], ['geld', 'Bestes Geld']].map(([k, t]) => `<button data-a="sort" data-v="${k}" class="${filter.sort === k ? 'an' : ''}">${t}</button>`).join('')}</div><button class="haken${filter.nur ? ' an' : ''}" data-a="nur" aria-pressed="${filter.nur}"><i></i>nur passende</button></div>`;
    oeffne(`${kopf}<p class="fuer">${B.kopf(l.fahrer, p.farbe)}<span>Für <b>${D.FAHRER[l.fahrer].name}</b> mit ${D.AUFLIEGER[l.auflieger].name}, ${Math.round(R.lastProbe(l).slice(-1)[0].achsen.ladung) ? 'noch teilweise beladen' : `frei ab ${ortFrei(l)}`}</span></p>${extra}<div class="briefe">${liste.map(({ j, x }) => brief(l, j, x)).join('') || `<p class="leise">${ort ? 'Hier gibt es gerade keine Fracht.' : `Nichts Passendes dabei. ${alle} Frachten brauchen einen anderen Lkw.`}</p>`}</div>${morgen.length ? `<h3 class="zwischen">Kommt morgen herein</h3><div class="briefe morgen">${morgen.map((j) => `<p><b>${ST[j.von].name} nach ${ST[j.nach].name}</b> ${R.ware(j).name}, ${tonnen(j.t)}, ${E(j.preis)}</p>`).join('')}</div>` : ''}`);
  }
  const ortFrei = (l) => { const v = R.vorschau(s, l); return `${v.ende.ort ? ST[v.ende.ort].name : K.ortName(v.ende)}${l.halte.length ? ', ' + wann(v.tag, v.t) : ''}`; };
  function gegnerLkw(q, x) { const f = x.fracht.filter((y) => y.auf), p = ich(); return `<div class="fremd" style="--c:${q.farbe}">${B.zug({ typ: x.typ, farbe: q.farbe, auflieger: x.auflieger, da: f })}<p><b>${q.name}</b>: ${D.FAHRER[x.fahrer].name}, ${f.length ? tonnen(f.reduce((a, y) => a + y.j.t, 0)) + ' geladen' : 'leer'}</p>${p.anzeige === s.tag ? '' : knopf('anzeige', 'Anzeigen <small>200 €, sichere Kontrolle</small>', 'blass', `data-id="${x.id}"`)}</div>`; }
  function stadtTipp(ort) { if (!s || s.phase !== 'plan' || ich().bot || seite) return; Ton.spiel('tick'); boerse(ort); }

  // ---- Laderaum ----
  function laderaum(i) {
    const l = lkw(), p = ich(), z = R.lastProbe(l); if (i === undefined) { i = z.findIndex((x) => x.da.length && x.achsen.zu.length); if (i < 0) i = z.reduce((a, x, k) => x.da.length > z[a].da.length ? k : a, 0); } i = Math.min(i, z.length - 1); seite = { art: 'laderaum', i };
    const x = z[i], a = x.achsen, starr = l.auflieger === 'tank' || l.auflieger === 'tief';
    oeffne(`<h2>Laderaum</h2><div class="stationen">${z.map((y, k) => `<button data-a="station" data-i="${k}" class="${k === i ? 'an' : ''}${y.da.length && y.achsen.zu.length ? ' rot' : ''}">${k ? `<b>${ST[R.haltOrt(l, y.halt)].name}</b><small>${{ lade: 'geladen', liefer: 'geliefert', fahr: 'da', werk: 'Werkstatt' }[y.halt.a]}</small>` : '<b>Jetzt</b><small>&nbsp;</small>'}</button>`).join('')}</div>
      <div class="buehne">${B.zug({ typ: l.typ, farbe: p.farbe, auflieger: l.auflieger, da: x.da, ziehbar: (f) => !f.auf && !starr })}</div><div class="waagen">${waagen(a, starr, x.da.length)}</div>
      <p class="leise">${!x.da.length ? 'Hier ist die Ladefläche leer.' : starr ? 'Der sitzt, wo er sitzt. Nur das Gesamtgewicht zählt.' : x.da.some((f) => !f.auf) ? 'Zieh die Fracht nach vorn oder hinten. Was schon geladen ist, bleibt stehen.' : 'Alles schon geladen, da lässt sich nichts mehr verschieben.'}${l.auflieger === 'kuehl' && x.da.length > 1 ? ' Der Kühler wird von hinten entladen: Was im Weg steht, kostet je eine halbe Stunde.' : ''}</p>`);
    if (!starr) ziehen(l, i);
  }
  function waagen(a, starr, da) {
    const w = (n, wert, max, zu) => `<div class="waage${da && a.zu.includes(zu) ? ' rot' : ''}"><span>${n}</span><b>${tonnen(Math.max(0, wert))}</b><small>von ${zahl(max, max % 1 ? 1 : 0)} t</small><i><u style="width:${Math.max(0, Math.min(100, wert / max / 1.2 * 100))}%"></u></i></div>`;
    return (starr ? '' : w('Achsen hinten', a.achsen, 24, 'achsen') + w('Antriebsachse', a.antrieb, 11.5, 'antrieb')) + w('Gesamt', a.gesamt, a.max, 'gesamt') + (da && a.zu.length ? `<p class="rot">${a.zu.map((z) => R.LAST_TEXT[z]).join(', ')}. Wer so kontrolliert wird, zahlt.</p>` : '');
  }
  function ziehen(l, i) {
    const svg = $('.buehne svg'); for (const g of svg.querySelectorAll('.zieh')) g.addEventListener('pointerdown', (e) => {
      const f = l.fracht.find((x) => x.j.id === +g.dataset.j), x0 = e.clientX, p0 = f.p, m = svg.getBoundingClientRect().width / 342; let gut = p0; svg.setPointerCapture(e.pointerId); g.classList.add('fasst');
      const zieh = (ev) => { const w = Math.max(0, Math.min(R.REIHEN - f.j.r, p0 - (ev.clientX - x0) / m / B.REIHE)); g.setAttribute('transform', `translate(${B.STIRN - (w + f.j.r) * B.REIHE} 77)`); f.p = Math.round(w); const ok = R.passt(l); g.classList.toggle('nein', !ok); if (ok && f.p !== gut) { gut = f.p; Ton.spiel('tick'); } if (ok) $('.waagen').innerHTML = waagen(R.lastProbe(l)[i].achsen, false, 1); };
      const los = () => { svg.removeEventListener('pointermove', zieh); f.p = gut; Ton.spiel('weg'); sichern(); laderaum(i); plan(); }; svg.addEventListener('pointermove', zieh); svg.addEventListener('pointerup', los, { once: true }); svg.addEventListener('pointercancel', los, { once: true });
    });
  }

  // ---- Büro ----
  function buero(t = tab) {
    tab = t; seite = { art: 'buero' }; const p = ich(), voll = p.lkw.length >= R.maxLkw(s, p); let h = '';
    if (t === 'flotte') h = p.lkw.map((l) => { const F = D.FAHRER[l.fahrer], daheim = l.pos.ort === p.heim && R.frei(l); return `<section class="wagen">${B.zug({ typ: l.typ, farbe: p.farbe, auflieger: l.auflieger, da: l.fracht.filter((f) => f.auf) })}<div class="fz">${B.kopf(l.fahrer, p.farbe)}<p><b>${F.name}</b> ${F.text}</p></div><div class="zust"><span>Zustand</span><i><u class="${l.zustand < 50 ? 'rot' : ''}" style="width:${l.zustand}%"></u></i><b>${Math.round(l.zustand)} %</b></div><p class="leise">${D.LKW[l.typ].name}, ${E(D.LKW[l.typ].woche + F.lohn + D.AUFLIEGER[l.auflieger].woche)} pro Woche mit Fahrer. ${l.laune < 2 && F.kann !== 'genuegsam' ? `<b class="rot">Will am Wochenende heim nach ${ST[p.heim].name}.</b>` : ''}</p>${daheim ? `<div class="wahl vier">${Object.entries(D.AUFLIEGER).map(([k, a]) => `<button data-a="sattel" data-id="${l.id}" data-v="${k}" class="${l.auflieger === k ? 'an' : ''}">${a.name}<small>${a.woche ? '+' + a.woche + ' €' : 'gratis'}</small></button>`).join('')}</div><p class="leise">${D.AUFLIEGER[l.auflieger].text}</p>${p.lkw.length > 1 ? `<button class="link" data-a="zurueck" data-id="${l.id}">Lkw zurückgeben</button>` : ''}` : `<p class="leise">Auflieger tauschen geht leer am Hof in ${ST[p.heim].name}.</p>`}</section>`; }).join('');
    if (t === 'mieten') {
      const weg_ = R.vergeben(s), fahrer = Object.keys(D.FAHRER).filter((x) => !weg_.has(x)); if (!fahrer.includes(seitenwahl)) seitenwahl = fahrer[0];
      h = `<p class="leise">${voll ? `Am Hof ist nur Platz für ${R.maxLkw(s, p)} Lkw.` : 'Such dir einen Fahrer aus, dann den Lkw dazu. Der erste Wochensatz ist sofort fällig, der Lohn am Wochenende.'}</p><div class="fahrer">${fahrer.map((f) => `<button data-a="fahrer" data-v="${f}" class="${f === seitenwahl ? 'an' : ''}">${B.kopf(f, p.farbe)}<b>${D.FAHRER[f].name}</b><small>${D.FAHRER[f].lohn} €</small></button>`).join('')}</div>${seitenwahl ? `<p class="spruch"><b>${D.FAHRER[seitenwahl].name}:</b> ${D.FAHRER[seitenwahl].text}</p>` : ''}${Object.entries(D.LKW).map(([k, x]) => `<section class="wagen miet">${B.zug({ typ: k, farbe: p.farbe, auflieger: 'plane' })}<div><b>${x.name}</b><p>${x.text}</p></div>${knopf('miete', `${E(x.woche)}<small>pro Woche</small>`, 'papier', `data-v="${k}" ${voll || p.geld < x.woche ? 'disabled' : ''}`)}</section>`).join('')}`;
    }
    if (t === 'ausbau') h = Object.entries(D.AUSBAU).filter(([, a]) => !a.nurSolo || solo()).map(([k, a]) => { const e = R.ausbauPreis(p, k); return `<section class="ausbau"><div><b>${a.name}</b><p>${a.text}</p></div>${e === undefined ? '<span class="hat">gebaut</span>' : knopf('bau', E(e), 'papier', `data-v="${k}" ${p.geld < e ? 'disabled' : ''}`)}</section>`; }).join('') + (p.ausbau.tank ? `<section class="hoftank"><b>Hoftank: ${Math.round(p.tank)} von ${R.TANK_MAX} Litern</b><i class="balken"><u style="width:${p.tank / R.TANK_MAX * 100}%"></u></i>${kurve(s.dieselLauf)}<div class="stadt">${[1000, 5000].map((n) => knopf('tanke', `${n === 1000 ? '1000 Liter' : 'Volltanken'} <small>${E(Math.min(n, R.TANK_MAX - p.tank) * s.diesel)}</small>`, 'papier', `data-v="${n}" ${p.tank >= R.TANK_MAX - 1 ? 'disabled' : ''}`)).join('')}</div></section>` : '');
    if (t === 'konto') {
      const g = R.grenzwert(s); h = `<h3>Diese Woche</h3>${konto(p.woche)}<p class="leise">Am Wochenende gehen Löhne, Leasing und ${E(R.BUERO)} fürs Büro weg: zusammen ${E(p.lkw.reduce((a, l) => a + D.FAHRER[l.fahrer].lohn + D.LKW[l.typ].woche + D.AUFLIEGER[l.auflieger].woche, R.BUERO))}.</p><h3>Stammkunden</h3><p class="leise">Ab ${g} pünktlichen Lieferungen${solo() ? '' : ' und mehr als alle anderen'} bist du Hausspedition und bekommst 12 % mehr.</p>${Object.entries(D.KUNDEN).map(([k, x]) => `<div class="kunde" style="--k:${x.farbe}"><b>${x.name}</b><span>${s.spieler.map((q) => `<i style="background:${q.farbe};color:${q.dunkel}" class="${R.hausspedition(s, q, k) ? 'haus' : ''}">${q.treue[k] || 0}${R.hausspedition(s, q, k) ? ' ★' : ''}</i>`).join('')}</span></div>`).join('')}${solo() ? `<h3>Ziele</h3>${D.ZIELE.map((z) => `<div class="ziel${p.ziele.includes(z.id) ? ' fertig' : ''}"><i></i><span>${z.text}</span><b>${E(z.lohn)}</b></div>`).join('')}` : ''}`;
    }
    oeffne(`<h2>Büro <small>${E(p.geld)}</small></h2><div class="wahl vier reiter">${[['flotte', 'Fuhrpark'], ['mieten', 'Mieten'], ['ausbau', 'Ausbau'], ['konto', 'Konto']].map(([k, n]) => `<button data-a="reiter" data-v="${k}" class="${k === t ? 'an' : ''}">${n}</button>`).join('')}</div>${h}`);
  }
  const POSTEN = [['fracht', 'Fracht'], ['extra', 'Sonstiges'], ['diesel', 'Diesel und Strom'], ['maut', 'Maut'], ['lohn', 'Löhne'], ['leasing', 'Leasing'], ['reparatur', 'Reparaturen'], ['strafe', 'Strafen'], ['spesen', 'Nächte auswärts'], ['ausbau', 'Ausbau'], ['buero', 'Büro'], ['zinsen', 'Zinsen']];
  const konto = (w) => { const l = POSTEN.filter(([k]) => w[k]); const max = Math.max(1, ...l.map(([k]) => Math.abs(w[k]))); return `<div class="posten">${l.map(([k, n]) => `<span>${n}</span><i><u class="${w[k] < 0 ? 'minus' : ''}" style="width:${Math.abs(w[k]) / max * 100}%"></u></i><b>${E(w[k])}</b>`).join('') || '<span>Noch nichts gebucht</span>'}</div>${w.km ? `<p class="leise">${Math.round(w.km)} km gefahren, davon ${Math.round((w.leer || 0) / w.km * 100)} % leer.</p>` : ''}`; };
  function kurve(l) { const a = Math.min(...l) - 0.03, b = Math.max(...l) + 0.03, n = Math.max(1, l.length - 1), p = l.map((v, i) => `${(6 + i / n * 262).toFixed(0)} ${(52 - (v - a) / (b - a) * 44).toFixed(0)}`); return `<svg class="kurve" viewBox="0 0 320 60" role="img" aria-label="Dieselpreis der letzten Tage"><path d="M${p.join('L')}" fill="none" stroke="#d8321f" stroke-width="3" stroke-linejoin="round"/><circle cx="${p[p.length - 1].split(' ')[0]}" cy="${p[p.length - 1].split(' ')[1]}" r="4.500" fill="#d8321f"/><text x="316" y="${Math.max(16, Math.min(56, +p[p.length - 1].split(' ')[1] + 5))}" text-anchor="end">${zahl(l[l.length - 1], 2)}</text></svg>`; }

  // ---- Blatt ----
  function oeffne(html, fest) { const neu = blatt.hidden, alt = $('.seite', blatt), oben = alt && !neu ? alt.scrollTop : 0; blatt.hidden = false; blatt.innerHTML = `<div class="seite${neu ? ' auf' : ''}" role="dialog" aria-modal="true">${fest ? '' : `<button class="rund zu" data-a="zu" aria-label="Schließen">${icon('x')}</button>`}${html}</div>`; $('.seite', blatt).scrollTop = oeffne.halt ? oben : 0; oeffne.halt = false; }
  function schliesse() { blatt.hidden = true; blatt.innerHTML = ''; seite = null; }
  function zeigRegeln() {
    seite = { art: 'regeln' }; const j = (w, r, p) => ({ j: { id: 1, ware: w, r }, p });
    oeffne(`<h2>So geht's</h2><div class="regel"><div>${B.ware('coil')}</div><p><b>Fracht holen.</b> Tipp eine Stadt an oder öffne die Börse. Die Zahl an einer Stadt sagt, wie viele Frachten dort warten.</p></div>
      <div class="regel"><div>${B.tacho({ segs: [{ art: 'fahrt', von: 6, bis: 10.5 }, { art: 'pause', von: 10.5, bis: 11.25 }, { art: 'fahrt', von: 11.25, bis: 15.75 }, { art: 'fahrt', von: 15.75, bis: 17 }] })}</div><p><b>Auf die Uhr schauen.</b> Am Tag sind 9 Stunden Lenkzeit erlaubt, zweimal pro Woche 10. Rot ist verboten: Es geht, aber wehe, es kommt eine Kontrolle.</p></div>
      <div class="regel"><div>${B.zug({ typ: 'pferd', farbe: FARBEN[1], auflieger: 'plane', da: [j('coil', 3, 4), j('zwerge', 3, 0)] })}</div><p><b>Richtig laden.</b> Mehrere Frachten passen auf einen Lkw. Schweres gehört in die Mitte, sonst sind die Achsen überladen.</p></div>
      <div class="regel"><div class="leerbild"><i></i><i></i></div><p><b>Nicht leer fahren.</b> Gestrichelt heißt: leer unterwegs, kostet nur. Gut bezahlte Ziele haben oft keine Rückfracht.</p></div>
      <p>Dann <b>Abfahrt</b>. Jeder Zug ist ein Tag. Vor manchen Tagen wird ein großer Auftrag versteigert: Wer am billigsten fährt, bekommt ihn.</p>${knopf('zu', 'Alles klar', 'schild')}`);
  }
  function menue() { seite = { art: 'menue' }; oeffne(`<h2>Sattelfest</h2>${knopf('regeln', "So geht's", 'papier')}${knopf('ton', `Ton ist ${opt.ton ? 'an' : 'aus'}`, 'papier')}${knopf('start', 'Zum Start <small>der Stand bleibt gespeichert</small>', 'papier')}${solo() ? knopf('neuefirma', 'Firma aufgeben, neu anfangen', 'papier') : ''}${knopf('heim', 'Andere Spiele', 'papier')}`); }
  function hofwahl() { seite = { art: 'hof' }; oeffne(`<h2>Wo steht dein Hof?</h2><p class="leise">Dort parkst du, dort ist die Werkstatt billiger, und dorthin wollen deine Fahrer am Wochenende.</p><div class="hoefe">${R.HEIME.map((h) => knopf('hof', ST[h].name, 'papier', `data-v="${h}"`)).join('')}</div>`); }

  // ---- Fahren ----
  async function fahrt() {
    const p = ich(), t = lauf; schnell = false; farbe(p);
    for (;;) {
      const l = R.lkwDran(s); if (t !== lauf) return; if (!l) break; wahl = l.id;
      if (l.frage) { fahrtbild(l, l.heute); await frage(l); if (t !== lauf) return; continue; }
      const h = l.heute, ab = h.segs.length; kartenstand(l); if (!ab) { schauFahrt(l); await warte(250); if (t !== lauf) return; }
      const log = R.fahreWeiter(s, l); sichern(); const neu = h.segs.slice(ab); if (neu.length) { fahrtbild(l, h, neu[0].von); await zeigFahrt([{ l, h, segs: neu, log }], t, 210); if (t !== lauf) return; } leiste();
    }
    if (t === lauf) feierabend();
  }
  function schauFahrt(l) { const w = weg(l), pk = [KB.punkt(l.pos)]; let km = 0; for (const x of w) { km += x.b - x.a; pk.push(KB.XY[ST[K.STRASSEN[x.e].a] && x.von === K.STRASSEN[x.e].a ? K.STRASSEN[x.e].b : K.STRASSEN[x.e].a]); if (km > 620) break; } KB.zeig(pk, 260); }
  function fahrtbild(l, h, bis = Infinity) {
    const p = ich(), da = l.fracht.filter((f) => f.auf);
    $('.pult').innerHTML = `<div class="fahrt" data-a="schnell"><div class="scheibe">${B.tacho(h, bis)}</div><div class="lauf"><div class="fz">${B.kopf(l.fahrer, p.farbe)}<p><b>${D.FAHRER[l.fahrer].name}</b><small class="wo"></small></p></div><div class="zugbild">${B.zug({ typ: l.typ, farbe: p.farbe, auflieger: l.auflieger, da })}</div><div class="log"></div></div></div>`;
  }
  /* Spielt Abschnitte ab. faehrt: mehrere Lkw zugleich (Computer) oder einer (Mensch) */
  function zeigFahrt(faehrt, t, proStunde) {
    return new Promise((fertig) => {
      const a = Math.min(...faehrt.flatMap((f) => f.segs.map((g) => g.von))), b = Math.max(...faehrt.flatMap((f) => f.segs.map((g) => g.bis))); let u = a, vor = performance.now(), bild = 0, brummt = false; const rest = faehrt.map((f) => f.log.filter((x) => x.t !== undefined).slice());
      const schritt = (jetzt) => {
        if (t !== lauf) { Ton.brumm(false); return fertig(); } const d = Math.min(60, jetzt - vor); vor = jetzt; u = Math.min(b, u + d / (proStunde * TEMPO) * (schnell ? 5 : 1)); let rollt = false;
        faehrt.forEach((f, i) => {
          const g = f.segs.find((x) => u >= x.von && u < x.bis) || (u >= b ? f.segs[f.segs.length - 1] : null); const letzt = [...f.segs].reverse().find((x) => x.art === 'fahrt' && x.von <= u);
          if (letzt) { const an = Math.min(1, (u - letzt.von) / (letzt.bis - letzt.von)), km = letzt.a + (letzt.b - letzt.a) * an, e = K.STRASSEN[letzt.e]; KB.rueck(f.l.id, { e: letzt.e, von: letzt.von_, nach: letzt.von_ === e.a ? e.b : e.a, km }); }
          if (g && g.art === 'fahrt') rollt = true;
          if (faehrt.length === 1 && g && !ich().bot) { const w = $('.wo'); if (w) w.textContent = `${uhr(u)}, ${g.art === 'fahrt' ? `${K.STRASSEN[g.e].name} Richtung ${ST[g.von_ === K.STRASSEN[g.e].a ? K.STRASSEN[g.e].b : K.STRASSEN[g.e].a].name}` : g.art === 'pause' ? 'Pause' : g.art === 'arbeit' ? 'an der Rampe' : g.art === 'werk' ? 'Werkstatt' : 'steht'}`; const z = $('.zugbild'); if (z) z.classList.toggle('rollt', g.art === 'fahrt'); if (jetzt - bild > 55) { bild = jetzt; const x = $('.fahrt .scheibe'); if (x) x.innerHTML = B.tacho(f.h, u); } }
          while (rest[i].length && rest[i][0].t <= u + 0.02) melde(rest[i].shift(), f);
        });
        if (rollt !== brummt) { brummt = rollt; Ton.brumm(rollt); } if (u < b) requestAnimationFrame(schritt); else { Ton.brumm(false); const x = $('.fahrt .scheibe'); if (x && faehrt.length === 1) x.innerHTML = B.tacho(faehrt[0].h, u); rest.forEach((l, i) => l.forEach((x_) => melde(x_, faehrt[i]))); setTimeout(fertig, 260 * TEMPO); }
      };
      requestAnimationFrame(schritt);
    });
  }
  function melde(x, f) {
    const log = $('.log'), p = R.besitzer(s, f.l) || ich(); if (x.art === 'da') return; const j = x.j;
    const t = x.art === 'lade' ? `${R.ware(j).name} geladen` : x.art === 'liefer' ? `${R.ware(j).name} in ${ST[j.nach].name}${x.spaet ? ' <b class="rot">zu spät</b>' : ''}` : x.art === 'werk' ? 'Frisch aus der Werkstatt' : x.text;
    if (log) log.insertAdjacentHTML('afterbegin', `<p><span>${t}</span>${x.euro ? `<b>${E(x.euro)}</b>` : ''}</p>`);
    if (x.art === 'lade') Ton.spiel('laden'); if (x.art === 'liefer') { Ton.spiel(x.spaet ? 'schlecht' : 'geld'); fliege(j.nach, x.euro, p.farbe, p.dunkel); if (x.haus && !p.bot) sage(`Hausspedition bei ${D.KUNDEN[x.haus].name}: 12 % mehr`, 'gut'); }
    const z = $('.zugbild'); if (z && !p.bot && (x.art === 'lade' || x.art === 'liefer')) { const da = f.zeig = f.zeig || f.l.fracht.filter((y) => y.auf && !f.log.some((q) => q.art === 'lade' && q.j.id === y.j.id)).concat([]); if (x.art === 'lade') { const y = f.l.fracht.find((q) => q.j.id === j.id); if (y) da.push(y); } else { const i = da.findIndex((q) => q.j.id === j.id); if (i >= 0) da.splice(i, 1); } z.innerHTML = B.zug({ typ: f.l.typ, farbe: p.farbe, auflieger: f.l.auflieger, da }); }
  }
  function fliege(ort, euro, f, auf) { const [x, y] = KB.schirm(KB.XY[ort]), e = document.createElement('div'); e.className = 'fliegt'; e.textContent = '+' + E(euro); e.style.cssText = `left:${Math.max(46, Math.min(innerWidth - 60, x))}px;top:${Math.max(40, y)}px;background:${f};color:${auf}`; $('.feld').append(e); setTimeout(() => e.remove(), 1500 * TEMPO + 60); }
  function frage(l) {
    const f = l.frage, p = ich(), F = D.FAHRER[l.fahrer]; Ton.spiel(f.art === 'meldung' && f.schlecht ? (f.titel.startsWith('Kontr') ? 'polizei' : 'schlecht') : 'frage'); kartenstand(l); let titel = f.titel, text = f.text, wahlen;
    if (f.art === 'meldung') wahlen = [[0, 'Na gut', '']];
    else if (f.art === 'ereignis') wahlen = f.wahl.map((w, i) => [i, w[0], w[1]]);
    else {
      const ort = ST[R.haltOrt(l, l.halte[0])].name; titel = f.ueber ? `${9 + f.ueber} Stunden am Steuer` : 'Lenkzeit ist um'; text = f.arbeit ? `Für heute ist Schluss. ${F.name} steht schon an der Rampe in ${ort}, es fehlt nur noch das Laden.` : `Bis ${ort} fehlen noch ${dauer(f.rest)}.`;
      if (f.arbeit) titel = 'Schichtende'; wahlen = [['schlafen', 'Schlafen gehen', 'morgen in der Früh weiter']]; if (f.zehner) wahlen.push(['zehner', 'Eine Stunde anhängen', `erlaubt, geht diese Woche noch ${l.zehner}-mal`]); else wahlen.push(['schwarz', 'Schwarz weiterfahren', `1 Stunde mehr. Kontrolle ${chance(f.kontrolle)}, Unfall ${chance(f.schlaf)}`]);
    }
    return new Promise((fertig) => {
      $('.pult').innerHTML = `<div class="frage"><div class="fz">${B.kopf(l.fahrer, p.farbe)}<div><h2>${titel}</h2><p>${text}</p></div></div><div class="antworten">${wahlen.map(([v, t, u]) => knopf('antwort', `${t}${u ? `<small>${u}</small>` : ''}`, v === 'schwarz' ? 'gefahr' : 'papier', `data-v="${v}"`)).join('')}</div></div>`;
      antwortAuf = async (v) => {
        antwortAuf = null; const vorher = p.geld, r = R.antworte(s, l, f.art === 'feierabend' ? v : +v); sichern(); leiste(); if (!r) return fertig(); const d = p.geld - vorher; Ton.spiel(r.schlecht ? 'schlecht' : 'geld');
        $('.pult').innerHTML = `<div class="frage"><div class="fz">${B.kopf(l.fahrer, p.farbe)}<div><h2>${r.titel}</h2><p>${r.text}</p></div></div>${d ? `<p class="summe ${d < 0 ? 'rot' : ''}">${d > 0 ? '+' : ''}${E(d)}</p>` : ''}<div class="antworten">${knopf('antwort', 'Weiter', 'papier')}</div></div>`; antwortAuf = () => { antwortAuf = null; fertig(); };
      };
    });
  }
  function feierabend() {
    const p = ich(), next = s.dran < s.reihe.length - 1 ? s.spieler[s.reihe[s.dran + 1]] : null, d = p.tagGeld || 0; kartenstand(); schau(); leiste();
    $('.pult').innerHTML = `<div class="abend"><h2>Feierabend</h2><p class="summe ${d < 0 ? 'rot' : ''}">${d > 0 ? '+' : ''}${E(d)}</p><div class="liste">${p.lkw.map((l) => `<p>${B.kopf(l.fahrer, p.farbe)}<span><b>${D.FAHRER[l.fahrer].name}</b> ${l.pos.ort ? 'in ' : ''}${K.ortName(l.pos)}</span><b>${l.halte.length ? `noch ${l.halte.length} Halt${l.halte.length > 1 ? 'e' : ''}` : 'frei'}</b></p>`).join('')}</div>${knopf('tagaus', next ? `Weiter mit ${next.name}` : s.tag % 5 === 4 ? 'Ins Wochenende' : 'Nächster Tag', 'schild gross')}</div>`;
    if (s.neueZiele) { sage(`Ziel erreicht: ${D.ZIELE.find((z) => z.id === s.neueZiele[0]).text}`, 'gut'); s.neueZiele = undefined; }
  }
  async function botZug(p, mitten) {
    const t = lauf; schnell = false; $('.pult').innerHTML = `<div class="fahrt bot" data-a="schnell"><h2>${p.name} fährt</h2><div class="log"></div><small>Tippen spult vor</small></div>`;
    if (!mitten) { window.Bot.plane(s, p); R.losfahren(s); } const vorher = p.lkw.map((l) => ({ l, pos: l.pos })); kartenstand(); const faehrt = [];
    for (let l; (l = R.lkwDran(s));) { let x = faehrt.find((f) => f.l === l); if (!x) faehrt.push(x = { l, h: l.heute, log: [], pos: l.pos }); if (l.frage) R.antworte(s, l, window.Bot.antwort(s, l)); else x.log.push(...R.fahreWeiter(s, l)); }
    sichern(); for (const f of faehrt) f.segs = f.h.segs; const mit = faehrt.filter((f) => f.segs.length); KB.zeig(p.lkw.flatMap((l, i) => [KB.punkt(l.pos), KB.punkt(vorher[i].pos)]), 330); await warte(350); if (t !== lauf) return;
    if (mit.length) await zeigFahrt(mit, t, 120); leiste(); await warte(schnell ? 100 : 500); if (t !== lauf) return; R.weiter(s); weiterMit();
  }

  // ---- Ausschreibung ----
  function auktion() {
    const a = s.aus, j = a.j, t = lauf, w = R.ware(j), bieter = a.fertig ? null : R.bieter(s), name = (i) => i < 0 ? s.gegner[-1 - i] : s.spieler[i], q = bieter === null ? (a.hoch !== null ? name(a.hoch) : s.spieler[0]) : name(bieter); document.body.style.setProperty('--p', q.farbe); document.body.style.setProperty('--auf', q.dunkel || '#fff');
    KB.orte({}, [j.von, j.nach], {}); KB.strecke(K.abschnitte(j.von, j.nach).map((x) => ({ e: x.e.i, von: x.von, a: 0, b: x.e.km })), '#0b4a9e'); KB.lkws(s.spieler.flatMap((p) => p.lkw.map((l) => ({ id: l.id, pos: l.pos, farbe: p.farbe, dunkel: p.dunkel, eigen: 1, voll: l.fracht.some((f) => f.auf) })))); if (a.gezeigt !== lauf) { a.gezeigt = lauf; KB.zeig([KB.XY[j.von], KB.XY[j.nach]], 330); }
    const alle = solo() ? [0, -1, -2] : s.reihe.slice().sort((x, y) => x - y), mensch = bieter !== null && bieter >= 0 && !s.spieler[bieter].bot;
    let unten = ''; if (a.fertig) unten = `<p class="zuschlag">${a.hoch === null ? 'Keiner wollte. Der Auftrag geht an die Börse.' : `${solo() && a.hoch === 0 ? 'Du fährst' : `${name(a.hoch).name} fährt`} für ${E(a.j.preis)}.`}</p>${knopf('ausEnde', 'An die Arbeit', 'schild')}`;
    else if (mensch) unten = `<div class="gebote">${knopf('biete', 'Raus', 'papier', 'data-v="0"')}${knopf('biete', `<b>${E(R.gebot(s, 1))}</b>${a.hoch === null ? '<small>so übernehmen</small>' : '<small>unterbieten</small>'}`, 'papier', 'data-v="1"')}${knopf('biete', `<b>${E(R.gebot(s, 2))}</b><small>Kampfpreis</small>`, 'papier', 'data-v="2"')}</div>`; else unten = `<p class="zuschlag">${q.name} überlegt …</p>`;
    $('.pult').innerHTML = `<div class="auktion"><header><h2>Wer fährt billiger?</h2><div class="led">${E(a.preis)}</div></header><div class="los"><div class="bildw">${B.ware(j.ware, j.r)}</div><p><b>${ST[j.von].name} nach ${ST[j.nach].name}</b>, ${j.km} km<br>${w.name}, ${j.r} Reihen, ${tonnen(j.t)}<br>${frist(j)}</p></div><div class="runde">${alle.map((i) => { const p = name(i), dabei = a.drin.includes(i); return `<i class="${dabei ? '' : 'raus'}${i === bieter ? ' dran' : ''}${i === a.hoch ? ' hoch' : ''}" style="--c:${p.farbe};--auf:${p.dunkel || '#fff'}">${p.name}</i>`; }).join('')}</div>${unten}</div>`; leiste();
    if (!a.fertig && !mensch) setTimeout(() => { if (t !== lauf || !s || s.phase !== 'ausschreibung' || s.aus !== a || a.fertig) return; geboten(bieter < 0 ? R.gegnerGebot(s) : window.Bot.bieten(s)); }, (seite ? 1200 : 750) * TEMPO);
  }
  function geboten(v) { R.biete(s, v); Ton.spiel(s.aus.fertig ? 'hammer' : v ? 'gebot' : 'weg'); sichern(); auktion(); }

  // ---- Wochenende und Schluss ----
  function woche() {
    const rang = R.rangliste(s); $('.pult').innerHTML = `<div class="abend"><h2>Wochenende</h2><p>Lkw stehen, Büro rechnet.</p>${knopf('wocheZeigen', 'Abrechnung', 'schild gross')}</div>`; KB.orte({}, [], {}); KB.strecke([], '#000'); KB.ganz(); seite = { art: 'woche' };
    if (solo()) { const p = s.spieler[0], w = p.wochen[p.wochen.length - 1], n = Math.floor(s.tag / 5); oeffne(`<h2>Abrechnung Woche ${n}</h2><p class="summe ${w.gewinn < 0 ? 'rot' : ''}">${w.gewinn > 0 ? '+' : ''}${E(w.gewinn)}</p>${konto(w)}${p.wochen.length > 1 ? wochenbalken(p.wochen) : ''}${w.heim.map((f) => `<p class="spruch">${D.FAHRER[f].name} war zu lange nicht daheim. 400 € Trostgeld.</p>`).join('')}${s.neueZiele ? s.neueZiele.map((z) => `<p class="spruch gut">Ziel erreicht: ${D.ZIELE.find((x) => x.id === z).text}</p>`).join('') : ''}<p>Am Konto: <b class="${p.geld < 0 ? 'rot' : ''}">${E(p.geld)}</b>${p.geld < 0 ? `. Bei ${E(R.DISPO_MINUS)} sperrt die Bank zu.` : ''}</p>${knopf('montag', s.pleite ? 'Schlüssel abgeben' : 'Auf in den Montag', 'schild gross')}`, true); s.neueZiele = undefined; } else {
      oeffne(`<h2>${s.letzteWoche ? 'Letzte Abrechnung' : 'Abrechnung'}</h2><p class="leise">Löhne, Leasing und Büro sind bezahlt.${s.letzteWoche ? ' Was noch unterwegs ist, zählt nach gefahrener Strecke.' : ''}</p>${rang.map(({ p }, i) => { const w = p.wochen[p.wochen.length - 1]; return `<section class="rang" style="--c:${p.farbe};--auf:${p.dunkel}"><b class="nr">${i + 1}</b><div><b>${p.name}</b><small>Woche ${w.gewinn > 0 ? '+' : ''}${E(w.gewinn)}, ${w.km ? Math.round((w.leer || 0) / w.km * 100) : 0} % leer${w.strafe ? `, Strafen ${E(-w.strafe)}` : ''}</small></div><b>${E(p.geld)}</b></section>`; }).join('')}${knopf('montag', s.letzteWoche ? 'Zum Ergebnis' : 'Auf in den Montag', 'schild gross')}`, true); }
  }
  function wochenbalken(l) { l = l.slice(-10); const m = Math.max(1, ...l.map((w) => Math.abs(w.gewinn))); return `<svg class="kurve" viewBox="0 0 320 90" role="img" aria-label="Gewinn der letzten Wochen"><path d="M0 60h320" stroke="#16233a55"/>${l.map((w, i) => { const h = Math.abs(w.gewinn) / m * (w.gewinn < 0 ? 26 : 54); return `<rect x="${i * 32 + 3}" y="${w.gewinn < 0 ? 60 : 60 - h}" width="26" height="${Math.max(1, h)}" rx="3" fill="${w.gewinn < 0 ? '#d8321f' : i === l.length - 1 ? '#0b4a9e' : '#8fa9cc'}"/>`; }).join('')}</svg>`; }
  function ende() {
    schliesse(); schreib(platz(), null); const r = R.rangliste(s), w = r[0].p; app.className = 'ende'; farbe(w);
    if (solo()) { const p = s.spieler[0]; app.innerHTML = `<h1>Pleite</h1><div class="siegzug pleite">${B.zug({ typ: 'rost', farbe: '#7b8794', auflieger: 'plane' })}</div><p>Nach ${Math.floor(s.tag / 5)} Wochen nimmt die Bank die Schlüssel. ${p.stat.geliefert} Lieferungen, ${Math.round(p.stat.km)} Kilometer, ${p.ziele.length} von ${D.ZIELE.length} Zielen.</p>${knopf('neuefirma', 'Neue Firma', 'schild gross')}${knopf('start', 'Zum Start', 'papier')}`; Ton.spiel('schlecht'); return; }
    if (!w.bot) window.Bande.win(w.platz); Ton.spiel('sieg'); const best = (f, min) => { const l = s.spieler.map((p) => [f(p), p]).sort((a, b) => b[0] - a[0]); return l[0][0] > min && l[0][0] > (l[1] ? l[1][0] : -1) ? l[0][1] : null; };
    const titel = new Map(), gib = (p, t) => { if (p && !titel.has(p)) titel.set(p, t); }; gib(best((p) => p.stat.schwarz, 1), 'Nachteule'); gib(best((p) => p.stat.erwischt, 1), 'Polizeibekannt'); gib(best((p) => p.stat.leer / (p.stat.km || 1), 0.25), 'Luftfrächter'); gib(best((p) => p.stat.pannen, 1), 'Pannenstreifen-Mieter'); gib(best((p) => p.stat.puenktlich, 2), 'Pünktlichster'); gib(best((p) => p.stat.km, 500), 'Kilometerfresser');
    app.innerHTML = `<h1>${w.name} gewinnt</h1><div class="siegzug">${B.zug({ typ: 'chrom', farbe: w.farbe, auflieger: 'plane', da: [{ j: { id: 1, ware: 'bier', r: 4 }, p: 0 }, { j: { id: 2, ware: 'zwerge', r: 3 }, p: 4 }, { j: { id: 3, ware: 'feuer', r: 3 }, p: 7 }] })}</div><div class="raenge">${r.map(({ p }, i) => `<section class="rang" style="--c:${p.farbe};--auf:${p.dunkel}"><b class="nr">${i + 1}</b><div><b>${p.name}${titel.has(p) ? ` <em>${titel.get(p)}</em>` : ''}</b><small>${p.stat.geliefert} Lieferungen, ${Math.round(p.stat.leer / (p.stat.km || 1) * 100)} % leer</small></div><b>${E(p.geld)}</b></section>`).join('')}</div>${knopf('nochmal', 'Noch eine Partie', 'schild gross')}<div class="unten"><button data-a="start">Zum Start</button><button data-a="heim">Andere Spiele</button></div>`;
  }

  // ---- Tippen ----
  const nach = (f) => { if (f) { Ton.spiel('nein'); sage(f, 'rot'); return false; } Ton.spiel('nimm'); sichern(); return true; };
  const TU = {
    start, heim: () => { sichern(); window.Bande.home(); }, regeln: zeigRegeln, menue, zu: () => { schliesse(); if (s && s.phase === 'plan' && !ich().bot) plan(); },
    setup: (d) => baueSetup(+d.n), leute: (d) => baueSetup(+d.v), bots: (d) => { setup.bots = +d.v; zeigSetup(); }, stufe: (d) => { setup.stufe = +d.v; zeigSetup(); }, tage: (d) => { setup.tage = +d.v; zeigSetup(); },
    heimat: (d) => { const i = +d.i, g = setup.n + setup.bots, frei = R.HEIME.filter((h) => !setup.heim.slice(0, g).includes(h) || h === setup.heim[i]), h = frei[(frei.indexOf(setup.heim[i]) + 1) % frei.length], alt = setup.heim[i], k = setup.heim.indexOf(h); setup.heim[i] = h; if (k >= 0 && k !== i) setup.heim[k] = alt; zeigSetup(); },
    los: neuePartie, nochmal: () => { if (!setup) { const m = menschen(); baueSetup(m); } else zeigSetup(); }, weiterMatch: () => { s = laden('match'); if (s) spiele(); }, firma: () => { const x = laden('firma'); if (x) { s = x; spiele(); } else hofwahl(); }, hof: (d) => neueFirma(d.v),
    neuefirma: (d, e) => { if (s && s.phase !== 'ende' && !e.dataset.sicher) { e.dataset.sicher = 1; e.textContent = 'Wirklich? Nochmal tippen'; return; } schreib('firma', null); start(); hofwahl(); },
    ton: () => { opt.ton = !opt.ton; Ton.setze(opt.ton); schreib('optionen', opt); menue(); }, ganz: () => { TU.ganz.an = !TU.ganz.an; if (TU.ganz.an || s.phase !== 'plan') KB.ganz(); else schau(); },
    lkw: (d) => { wahl = +d.id; Ton.spiel('tick'); plan(); schau(); }, boerse: () => boerse(), buero: () => buero(), laderaum: () => laderaum(), station: (d) => laderaum(+d.i), reiter: (d) => buero(d.v),
    sort: (d) => { filter.sort = d.v; boerse(); }, nur: () => { filter.nur = !filter.nur; boerse(); },
    nimm: (d) => { const l = lkw(); if (!nach(R.nimm(s, l, +d.id))) return; schliesse(); plan.neu = true; plan(); schau(); const a = R.ueberladen(l); if (a) sage('Achsen überladen, schau in den Laderaum', 'rot'); },
    hin: (d) => { lkw().halte.push({ a: 'fahr', o: d.o }); nach(null); schliesse(); plan.neu = true; plan(); schau(); }, werk: (d) => { const l = lkw(); if (l.halte.some((h) => h.a === 'werk')) return nach('Schon eingeplant'); l.halte.push({ a: 'werk', o: d.o }); nach(null); schliesse(); plan.neu = true; plan(); schau(); },
    anzeige: (d) => { const l = s.spieler.flatMap((p) => p.lkw).find((x) => x.id === +d.id); if (nach(R.zeigeAn(s, ich(), l))) { sage('Die Polizei bedankt sich für den Hinweis.'); schliesse(); leiste(); } },
    hoch: (d) => { if (R.schiebe(lkw(), +d.i)) { Ton.spiel('tick'); sichern(); plan(); schau(); } else nach('Geht nicht: erst laden, dann liefern, und Platz muss sein'); },
    weg: (d, e) => { const l = lkw(), h = l.halte[+d.i]; if (h.j === undefined) l.halte.splice(+d.i, 1); else { const g = R.stornoPreis(s, l, h.j); if (g === null) return nach('Schon geladen'); if (g && !e.dataset.sicher) { e.dataset.sicher = 1; Ton.spiel('nein'); sage(`Absagen kostet ${E(g)}. Nochmal tippen.`, 'rot'); return; } R.storno(s, l, h.j); } Ton.spiel('weg'); sichern(); plan(); schau(); },
    sattel: (d) => { const p = ich(); nach(R.sattleUm(s, p, p.lkw.find((l) => l.id === +d.id), d.v)); oeffne.halt = true; buero(); }, zurueck: (d, e) => { if (!e.dataset.sicher) { e.dataset.sicher = 1; e.textContent = 'Wirklich zurückgeben? Nochmal tippen'; return; } const p = ich(); nach(R.gibZurueck(s, p, p.lkw.find((l) => l.id === +d.id))); wahl = p.lkw[0].id; buero(); },
    fahrer: (d) => { seitenwahl = d.v; Ton.spiel('tick'); oeffne.halt = true; buero(); }, miete: (d) => { const p = ich(); if (nach(R.miete(s, p, d.v, seitenwahl))) { wahl = p.lkw[p.lkw.length - 1].id; sage(`${D.FAHRER[seitenwahl].name} steht in ${ST[p.heim].name} bereit`, 'gut'); schliesse(); plan(); schau(); } }, bau: (d) => { nach(R.baueAus(s, ich(), d.v)); oeffne.halt = true; buero(); leiste(); }, tanke: (d) => { nach(R.tanke(s, ich(), +d.v)); oeffne.halt = true; buero(); leiste(); },
    abfahrt: () => { const p = ich(); if (!p.lkw.some((l) => l.halte.length) && !TU.abfahrt.sicher) { TU.abfahrt.sicher = 1; Ton.spiel('nein'); sage('Heute fährt keiner. Nochmal tippen, wenn das so sein soll.', 'rot'); return; } TU.abfahrt.sicher = 0; Ton.spiel('hupe'); R.losfahren(s); sichern(); KB.orte({}, [], {}); fahrt(); },
    schnell: () => { schnell = true; }, antwort: (d) => antwortAuf && antwortAuf(d.v), tagaus: () => { R.weiter(s); weiterMit(); }, biete: (d) => geboten(+d.v), ausEnde: () => { const a = s.aus; s.phase = 'plan'; s.aus = undefined; if (a.hoch !== null && a.hoch >= 0 && !s.spieler[a.hoch].bot) sage('Der Auftrag liegt oben in der Börse.', 'gut'); weiterMit(); },
    wocheZeigen: woche, montag: () => { schliesse(); R.montag(s); weiterMit(); },
  };
  document.addEventListener('click', (e) => { Ton.wecke(); ruf.innerHTML = ''; if (e.target === blatt && seite && !['woche'].includes(seite.art)) return TU.zu(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; TU[b.dataset.a](b.dataset, b); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { sichern(); Ton.brumm(false); } });
  window.Bande.onPause((an) => { if (an) { sichern(); Ton.brumm(false); } });
  window.Spiel = { get s() { return s; }, get wahl() { return lkw(); } };
  start();
})();
