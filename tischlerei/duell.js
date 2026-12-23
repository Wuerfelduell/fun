/* Duell reihum: Jeder baut denselben Hocker oder dieselbe Bank, Handgriff für Handgriff, ein Handy für alle.
   Danach die Belastungsprobe: reihum Säcke drauflegen oder aufhören. Wie viel das Stück hält, kommt aus der Güte der Arbeit und bleibt geheim. */
(() => {
  const { Ton, ruck, rnd, ri, misch, enge } = Hand;
  const $ = (q) => document.querySelector(q);
  const alle = (q, f) => document.querySelectorAll(q).forEach(f);

  /** Gemeinheiten: vor dem Zug des Nächsten hingelegt. */
  const GEMEIN = {
    stumpf: ['Stumpfes Eisen', 'Die Klinge schneidet kaum noch.', { scharf: 0.12 }],
    wackel: ['Wackelige Bank', 'Alles schaukelt.', { wackel: true }],
    hast: ['Kunde an der Tür', 'Nur 25 Sekunden Zeit.', { hast: 25 }],
  };
  const H = 'buche';
  const linien = () => [{ oben: -36, unten: -36, weg: -1 }, { oben: 36, unten: 36, weg: 1 }];
  const SCHRITT = {
    zapfen: { n: 'Zapfen sägen', spiel: 'saege', gew: 1, p: () => ({ art: H, was: 'Die Wangen am Zapfen absägen.', kurz: true, schnitte: linien() }) },
    loch: { n: 'Zapfenloch stemmen', spiel: 'stemmen', gew: 1.2, p: () => ({ art: H, zapfen: 30, dicke: 45, was: 'Das Bein ist 45 mm dick.' }) },
    hobel: { n: 'Sitzfläche hobeln', spiel: 'hobel', gew: 0.8, p: () => ({ art: H, was: 'Die Sitzfläche wird eben.', hohl: Math.random() < 0.5 }) },
    duebel: { n: 'Dübellöcher bohren', spiel: 'bohren', gew: 1, p: () => ({ art: H, n: 2, tiefe: 14, dicke: 20, was: 'Dübel stecken 12 mm tief, dazu 2 mm Luft.' }) },
    leim: { n: 'Leim angeben', spiel: 'leim', gew: 1.1, p: () => ({ art: H, gut: ['d2', 'd3', 'd4'], sorte: 'd2', sek: 24, felder: [{ n: 'Zapfen', x: 20, y: 30, w: 120, h: 98, leim: true }, { n: 'Lochwände', x: 180, y: 30, w: 120, h: 98, leim: true }, { n: 'Sichtfläche', x: 20, y: 185, w: 280, h: 84, leim: false }] }) },
    press: { n: 'Gestell pressen', spiel: 'zwingen', gew: 1.2, p: () => ({ art: H, b: 340, h: 420 }) },
  };
  const LAUF = { hocker: ['zapfen', 'loch', 'leim', 'press'], bank: ['hobel', 'zapfen', 'loch', 'duebel', 'leim', 'press'] };
  // Zu fünft und zu sechst kürzer, damit niemand ewig wartet: weniger Handgriffe, ein Brett statt zwei, schwerere Säcke
  const LAUF_VIELE = { hocker: ['zapfen', 'loch', 'press'], bank: ['hobel', 'zapfen', 'loch', 'press'] };
  const viele = (n) => n > 4;
  const lauf = () => (viele(D.s.length) ? LAUF_VIELE : LAUF)[D.was];
  // Weiße Schrift braucht dunkle Töne, auf Pink und Türkis steht dunkle Schrift
  const FARBE = ['#c42b2b', '#2359c9', '#8a6500', '#0c7a48', '#ff7ac8', '#7deaf0'], SCHRIFT = ['#fff', '#fff', '#fff', '#fff', '#2b1145', '#2b1145'];
  const SCHLECHT = ['riss', 'ast', 'krumm', 'feucht', 'splint'];
  let D = null;

  const buehne = (html) => { $('#kopf').hidden = $('#nav').hidden = true; $('#buehne').innerHTML = `<div class="duell">${html}</div>`; };
  const punkt = (s) => `<span class="wer" style="background:${s.farbe};color:${s.schrift}">${s.name}</span>`;

  function start(n = Bande.players > 1 ? Bande.players : 0) {
    $('#modal').hidden = true;
    let leute = n || 2, was = 'hocker';
    const mal = () => {
      buehne(`<h2>Duell in der Werkstatt</h2><p>Alle bauen dasselbe Stück, reihum an einem Handy. Am Ende kommt es unter die Säcke: Wer am meisten draufpackt, ohne dass es kracht, gewinnt.</p><h3>Wie viele Leute?</h3><div class="reihe3">${[2, 3, 4, 5, 6].map((k) => `<button class="knopf ${k === leute ? 'gelb' : 'hell'}" data-n="${k}">${k}</button>`).join('')}</div><h3>Was wird gebaut?</h3><button class="wahl ${was === 'hocker' ? 'an' : ''}" data-w="hocker"><b>Hocker</b><small>${viele(leute) ? 'drei' : 'vier'} Handgriffe je Person</small></button><button class="wahl ${was === 'bank' ? 'an' : ''}" data-w="bank"><b>Sitzbank</b><small>${viele(leute) ? 'vier' : 'sechs'} Handgriffe je Person</small></button><button class="knopf haupt" id="los">Los</button><button class="knopf hell" id="zurueck">Zurück</button>`);
      alle('[data-n]', (b) => { b.onclick = () => { leute = Number(b.dataset.n); Ton.raste(); mal(); }; });
      alle('[data-w]', (b) => { b.onclick = () => { was = b.dataset.w; Ton.raste(); mal(); }; });
      $('#los').onclick = () => neu(leute, was);
      $('#zurueck').onclick = () => UI.start();
    };
    mal();
  }
  function neu(n, was) {
    D = { was, erst: ri(0, n - 1), s: Array(n).fill(0).map((_, i) => ({ i, name: Bande.names[i], farbe: FARBE[i], schrift: SCHRIFT[i], holz: [], g: [], gemein: Object.keys(GEMEIN), drauf: [], last: 0 })) };
    // Je Person zwei Bretter (viele Leute: eines), dazu ein Rest. Etwa die Hälfte hat einen Haken.
    const k = viele(n) ? n + 2 : n * 2 + 1, f = misch(SCHLECHT).slice(0, viele(n) ? 4 : n + 1);
    D.stapel = misch(Array(k).fill(0).map((_, i) => Hand.neuesBrett(misch(['eiche', 'kiefer', 'buche'])[0], f[i] || null, 8)));
    D.zug = viele(n) ? reihe(0) : [...reihe(0), ...reihe(0).reverse()];
    holzwahl();
  }
  const reihe = (runde) => D.s.map((_, i) => (D.erst + runde + i) % D.s.length);

  // ---------- Holz ziehen ----------
  function holzwahl() {
    if (!D.zug.length) return runde(0);
    const s = D.s[D.zug[0]];
    buehne(`<div class="dran">${punkt(s)}<b>nimmt ein Brett</b></div><p>Gutes Holz trägt mehr. Reihum, ${viele(D.s.length) ? 'jeder ein Brett' : 'jeder zwei Bretter'}. Einmal darfst du ein Brett nachmessen, bevor du nimmst.</p><canvas id="stapel"></canvas><div class="reihe3"><button class="knopf hell" id="messen" ${s.mess ? 'disabled' : ''}>Feuchte messen</button></div>`);
    const cv = $('#stapel'), hh = 50; cv.style.height = `${D.stapel.length * hh}px`;
    let mess = false;
    const mal = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; const c = cv.getContext('2d'); c.scale(d, d); D.stapel.forEach((b, i) => { Hand.brettbild(c, b, 4, i * hh + 3, r.width - 8, hh - 9); if (b.fehl === 'krumm') { c.fillStyle = '#e6ece0'; c.beginPath(); c.moveTo(4, i * hh + 2); c.quadraticCurveTo(r.width / 2, i * hh + 14, r.width - 4, i * hh + 2); c.fill(); } if (b.gem) { c.fillStyle = '#17332c'; c.fillRect(r.width - 84, i * hh + 11, 70, 26); Hand.zeichen.text(c, `${Hand.zahl(b.feuchte)} %`, r.width - 49, i * hh + 25, 15, '#f2c230', 'center', 1); } }); };
    mal();
    $('#messen').onclick = () => { mess = true; $('#messen').classList.add('gelb'); };
    cv.onclick = (ev) => { const r = cv.getBoundingClientRect(), i = Math.floor((ev.clientY - r.top) / hh), b = D.stapel[i]; if (!b) return; if (mess) { mess = false; b.gem = true; s.mess = true; Ton.klick(); $('#messen').disabled = true; $('#messen').classList.remove('gelb'); mal(); return; } s.holz.push(D.stapel.splice(i, 1)[0]); D.zug.shift(); Ton.klopf(); ruck(15); holzwahl(); };
  }

  // ---------- Arbeiten reihum ----------
  function runde(r) {
    const l = lauf();
    if (r >= l.length) return probe();
    D.runde = r;
    D.zug = reihe(r);
    naechster();
  }
  function naechster() {
    if (!D.zug.length) return zwischenstand();
    const s = D.s[D.zug[0]], A = SCHRITT[lauf()[D.runde]], x = s.trifft ? GEMEIN[s.trifft] : null;
    buehne(`<div class="uebergabe" style="--f:${s.farbe};--s:${s.schrift}"><p>Handy an</p><h1>${s.name}</h1><h2>${A.n}</h2><p>Handgriff ${D.runde + 1} von ${lauf().length}</p>${x ? `<div class="zettel"><b>Gemeinheit von ${s.von}: ${x[0]}</b><br>${x[1]}</div>` : ''}<button class="knopf haupt" id="los">Anfangen</button></div>`);
    if (x) Ton.nein();
    $('#los').onclick = () => Hand.start(A.spiel, { titel: A.n, fest: true, wer: s, ...A.p(), ...(x ? x[2] : {}) }, (r) => { s.trifft = null; s.g.push(r.g); D.zug.shift(); danach(s, r); });
  }
  const wort = (g) => (g > 0.93 ? 'Meisterlich' : g > 0.8 ? 'Sauber gearbeitet' : g > 0.6 ? 'Geht durch' : g > 0.35 ? 'Naja' : 'Au weh');
  function danach(s, r) {
    const ziel = D.zug.length ? D.s[D.zug[0]] : null, kann = ziel && !ziel.trifft && s.gemein.length;
    buehne(`<div class="dran">${punkt(s)}<b>${wort(r.g)}</b></div>${r.werte.map(([n, v]) => `<p class="werte">${n}: <b>${v}</b></p>`).join('')}${r.m.length ? r.m.map((m) => `<div class="mangel"><b>${Daten.MANGEL[m.id].t}</b>${m.wert ? `<em>${m.wert}</em>` : ''}<p>${Daten.MANGEL[m.id].w}</p></div>`).join('') : ''}${kann ? `<h3>Gemeinheit für ${ziel.name}?</h3><p class="leise">Jede geht nur einmal im Spiel.</p>${s.gemein.map((g) => `<button class="wahl" data-g="${g}"><b>${GEMEIN[g][0]}</b><small>${GEMEIN[g][1]}</small></button>`).join('')}` : ''}<button class="knopf haupt" id="weiter">${kann ? 'Fair bleiben' : 'Weiter'}</button>`);
    alle('[data-g]', (b) => { b.onclick = () => { ziel.trifft = b.dataset.g; ziel.von = s.name; s.gemein.splice(s.gemein.indexOf(b.dataset.g), 1); Ton.klick(); naechster(); }; });
    $('#weiter').onclick = naechster;
  }
  function zwischenstand() {
    const letzte = D.runde + 1 >= lauf().length;
    buehne(`<h2>${SCHRITT[lauf()[D.runde]].n}: fertig</h2><table>${D.s.map((s) => `<tr><td>${punkt(s)}</td><td>${wort(s.g[s.g.length - 1])}</td></tr>`).join('')}</table><p>${letzte ? 'Der Leim ist trocken. Jetzt kommen die Säcke.' : `Als Nächstes: ${SCHRITT[lauf()[D.runde + 1]].n}.`}</p><button class="knopf haupt" id="weiter">Weiter</button>`);
    $('#weiter').onclick = () => runde(D.runde + 1);
  }

  // ---------- Belastungsprobe ----------
  /** Tragkraft in kg aus Güte und Holz, dazu etwas Zufall. */
  function kraft(s) {
    const l = lauf(); let sum = 0, gew = 0;
    s.g.forEach((g, i) => { const w = SCHRITT[l[i]].gew; sum += g * w; gew += w; });
    // Ein Möbel bricht an seiner schwächsten Verbindung, die zählt deshalb extra
    const guete = 0.65 * sum / gew + 0.35 * Math.min(...s.g);
    const schlecht = s.holz.filter((b) => b.fehl).length;
    return Math.round((130 + 370 * guete ** 1.3 - schlecht * (viele(D.s.length) ? 80 : 45)) * rnd(0.92, 1.08));
  }
  function probe() {
    D.s.forEach((s) => { s.kraft = kraft(s); s.aus = ''; });
    D.am = D.erst;
    zug();
  }
  const staende = () => D.s.map((x) => `<span>${punkt(x)} ${x.last} kg${x.aus === 'bruch' ? '<i><u>, </u>gebrochen</i>' : x.aus ? '<i><u>, </u>fertig</i>' : ''}</span>`).join('');
  function zug() {
    if (D.s.every((s) => s.aus)) return sieger();
    while (D.s[D.am].aus) D.am = (D.am + 1) % D.s.length;
    const s = D.s[D.am], anteil = s.last / s.kraft;
    const klang = !s.last ? 'Noch steht es leer da.' : anteil > 0.9 ? 'Ein Span springt ab. Es ächzt.' : anteil > 0.75 ? 'Es knarzt deutlich.' : anteil > 0.55 ? 'Ein leises Knacken.' : 'Es steht wie angewachsen.';
    buehne(`<div class="dran">${punkt(s)}<b>${s.last} kg liegen drauf</b></div><canvas id="last" class="${viele(D.s.length) ? 'flach' : ''}"></canvas><p class="klang">${klang}</p><div class="reihe3">${(viele(D.s.length) ? [40, 80, 120] : [20, 50, 100]).map((k) => `<button class="knopf hell" data-kg="${k}">${k} kg</button>`).join('')}</div><button class="knopf haupt" id="halt" ${s.last ? '' : 'disabled'}>Aufhören, ${s.last} kg gelten</button><div class="stand ${viele(D.s.length) ? 'viele' : ''}">${staende()}</div>`);
    bild(s, 0);
    if (anteil > 0.55) Ton.ton(90 + anteil * 60, 0.35, 'sawtooth', 0.05, 0, 60);
    alle('[data-kg]', (b) => { b.onclick = () => legen(s, Number(b.dataset.kg)); });
    $('#halt').onclick = () => { s.aus = 'halt'; Ton.kasse(); weiter(); };
  }
  const weiter = () => { D.am = (D.am + 1) % D.s.length; zug(); };
  function legen(s, kg) {
    alle('.duell button', (b) => { b.disabled = true; });
    s.drauf.push(kg); s.last += kg;
    Ton.dumpf(); ruck(30);
    const kaputt = s.last > s.kraft, t0 = performance.now(), cv = $('#last');
    if (kaputt) { s.aus = 'bruch'; setTimeout(() => { Ton.krach(); ruck([80, 40, 200]); }, 380); }
    const film = (t) => { if (!cv.isConnected) return; const u = (t - t0) / 1000; bild(s, kaputt ? enge((u - 0.38) * 2.4, 0, 1) : 0, enge(u * 4, 0, 1)); if (u < (kaputt ? 1.1 : 0.4)) requestAnimationFrame(film); };
    requestAnimationFrame(film);
    setTimeout(() => { if (!cv.isConnected) return; if (!kaputt) return weiter(); $('.dran b').textContent = `Gebrochen bei ${s.last} kg`; $('.stand').innerHTML = staende(); $('.klang').innerHTML = `<b>Krach!</b> Bei ${s.last} kg war Schluss. Gehalten hätte es ${s.kraft} kg. Für ${s.name} zählt die Hälfte davon.`; const h = $('#halt'); h.disabled = false; h.textContent = 'Weiter'; h.onclick = weiter; }, kaputt ? 1200 : 480);
  }
  function modell() {
    if (D.was === 'hocker') return Bilder.MODELL.hocker(() => true).map((b) => ({ art: H, ...b }));
    const q = (x, y, z, w, d, h, f, saat) => ({ art: H, x, y, z, w, d, h, f, saat });
    return [q(4, 24, 0, 5, 5, 40, 'z', 1), q(81, 24, 0, 5, 5, 40, 'z', 2), q(9, 25, 33, 72, 2.4, 7, 'x', 3), q(4, 5, 33, 3, 19, 7, 'y', 4), q(83, 5, 33, 3, 19, 7, 'y', 5), q(4, 0, 0, 5, 5, 40, 'z', 6), q(81, 0, 0, 5, 5, 40, 'z', 7), q(9, 1, 33, 72, 2.4, 7, 'x', 8), q(0, -2, 40, 90, 33, 3.4, 'x', 9)];
  }
  function bild(s, bruch, fall = 1) {
    const cv = $('#last'); if (!cv) return; const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d'); c.drawImage(Bilder.werkstatt(w, h), 0, 0);
    const m = modell(), breit = D.was === 'hocker' ? 40 : 94, S = Math.min(w * 0.5 / breit, h * 0.4 / 50) * (D.was === 'bank' ? 1.35 : 1), tief = bruch * 26;
    // Beim Bruch klappen die Beine auseinander, der Sitz fällt
    const l = m.map((b, i) => (bruch ? { ...b, x: b.x + (b.x > breit / 2 - 6 ? 1 : -1) * bruch * (b.f === 'z' ? 15 : 4), z: b.z > 20 ? b.z - tief * (b.z / 42) : b.z, h: b.f === 'z' ? b.h * (1 - bruch * 0.72) : b.h } : b));
    const g = Holz.grenzen(m, 0), X = (w - (g.x1 - g.x0) * S) / 2 - g.x0 * S, Y = h * 0.86;
    c.save(); c.translate(X, Y); c.translate(0, 0);
    Holz.moebel(c, l, { x: g.x0 * S - (bruch ? 400 : 0), y: -h, w: (g.x1 - g.x0) * S + (bruch ? 800 : 0), h, max: S });
    const top = -(D.was === 'hocker' ? 44.8 : 43.4) * S + tief * S, mx = (D.was === 'hocker' ? 22 : 52) * S; let y = top - (D.was === 'hocker' ? 4 : 5) * S;
    s.drauf.forEach((kg, i) => { const letzter = i === s.drauf.length - 1, b = (kg >= 100 ? 34 : kg >= 50 ? 27 : 20) * S * 0.9, hh = (kg >= 100 ? 13 : kg >= 50 ? 10 : 7) * S * enge(6.5 / s.drauf.length, 0.35, 1), yy = y - (letzter ? (1 - fall) * h * 0.3 : 0), sx = mx + Math.sin(i * 2.3) * 2.4 * S + bruch * (i % 2 ? 1 : -1) * 9 * S; c.fillStyle = ['#cbb68e', '#bfa87c', '#d6c4a0'][i % 3]; c.beginPath(); c.roundRect(sx - b / 2, yy - hh, b, hh, hh * 0.42); c.fill(); c.strokeStyle = 'rgba(70,50,20,.5)'; c.lineWidth = d; c.stroke(); Hand.zeichen.text(c, String(kg), sx, yy - hh / 2 + d, Math.max(11 * d, hh * 0.62), '#4a3514', 'center', 1); y -= hh * 0.94; });
    c.restore();
  }
  function sieger() {
    const wert = (s) => (s.aus === 'bruch' ? Math.round(s.kraft / 2) : s.last), l = [...D.s].sort((a, b) => wert(b) - wert(a)), best = wert(l[0]), gew = l.filter((s) => wert(s) === best);
    gew.forEach((s) => Bande.win(s.i));
    Ton.fertig();
    buehne(`<canvas id="ferkel"></canvas><h1>${gew.map((s) => s.name).join(' und ')} ${gew.length > 1 ? 'gewinnen' : 'gewinnt'}</h1><table><tr><th></th><th>gelegt</th><th>hätte gehalten</th><th>zählt</th></tr>${l.map((s) => `<tr><td>${punkt(s)}</td><td>${s.last} kg${s.aus === 'bruch' ? ', gebrochen' : ''}</td><td>${s.kraft} kg</td><td><b>${wert(s)}</b></td></tr>`).join('')}</table>${l.filter((s) => s.holz.some((b) => b.fehl)).map((s) => `<p class="leise">${s.name} hatte ${s.holz.filter((b) => b.fehl).map((b) => ({ feucht: 'ein zu feuchtes Brett', riss: 'ein Brett mit Riss', ast: 'ein Brett mit losem Ast', krumm: 'ein krummes Brett', splint: 'ein Brett mit Splint' })[b.fehl]).join(' und ')}, das kostet Tragkraft.</p>`).join('')}<button class="knopf haupt" id="nochmal">Revanche</button><button class="knopf hell" id="andere">Anderes Stück oder andere Zahl</button><button class="knopf hell" id="heim">Zur Spielauswahl</button>`);
    const cv = $('#ferkel'), r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; UI.ferkel(cv.getContext('2d'), cv.width / 2, cv.height * 0.97, cv.height / 205);
    const n = D.s.length, was = D.was;
    $('#nochmal').onclick = () => neu(n, was);
    $('#andere').onclick = () => start(n);
    $('#heim').onclick = () => Bande.home();
  }
  window.Duell = { start, get D() { return D; } };
})();
