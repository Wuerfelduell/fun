/* Handspiele fürs Elektroauto: Laden, Antrieb und Hochvolt.
   Prüfungen:  wallboxtest (der Prüfer spielt der Wallbox ein Auto vor), typ2klingeln (jede Ader im Ladekabel), stromzange (Ladestrom je Phase), steckerwaerme (Wärmebild vom Stecker),
               signalschleife (die offene Stelle einkreisen), vorladung (Einschalten mitschreiben, dann ablesen), geberkurve (Läufer drehen, Geber vergleichen),
               antriebsohr (Stethoskop, vorwärts und rückwärts), isozweig (jeden Zweig mit der richtigen Spannung messen).
   Handgriffe: spannungsfrei (zweipolig messen, davor und danach den Prüfer prüfen), notzug (rote Schlaufe, dann der Stecker), hvstecker (Sicherung, Bügel in zwei Stufen, Stecker),
               rotorzug (Läufer in der Mitte halten), nullwinkel (Läufer an drei Spulen einrasten lassen).
   Was krank ist, steht beim Fehler unter ev, siehe eantriebfaelle.js. EAntrieb.werte liefert dazu die gesunden Werte. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, fort, balken, at, drehe, grundbild, kraft, zeigKraft } = Griff, { box, disc, ring, P, L, rays } = Zeichne, { W, STIFTE, werte, ampere, SCHLEIFE, ISO, hochvolt, warndreieck } = EAntrieb;
  const $ = (q) => document.querySelector(q), O = '#23282b', GELB = '#f2b632', GRUEN = '#57d076', ROT = '#ff5a47', NACHT = '#1b2224', LACK = '#3a4246', HELL = '#dfe5e7', ORANGE = '#ee7a1c', TIEF = '#d9640c', RT = '#c23a2d', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', KUPFER = 'url(#mKup)', GUSS = 'url(#mGuss)';
  const rnd = (a, b) => a + Math.random() * (b - a), f1 = (x) => x.toFixed(1), komma = (v, n = 1) => v.toFixed(n).replace('.', ','), nah = (p, q, r) => Math.hypot(p[0] - q[0], p[1] - q[1]) < r, WINKEL = 57.2958;
  /** Anzeige vom Messgerät. Der Text darin hat die id. */
  const lcd = (x, y, w, h, id, g = 24) => box(x, y, w, h, 6, '#cfe0b8') + tx(x + w / 2, y + h / 2 + g * .35, '', g, '#24312b', 'middle', `id="${id}"`);
  const zeig = (id, t) => { const e = $(`#${id}`); if (e && e.textContent !== t) e.textContent = t; };
  /** Reihe von Auswahltasten unter dem Bild: [[id, Text], …] */
  const wahl = (l) => `<div class="gangwahl">${l.map(([k, t]) => `<button class="knopf hell" data-r="${k}">${t}</button>`).join('')}</div>`;
  const waehlt = (fn) => document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { b.onclick = () => { if (!vorbei()) fn(b.dataset.r); }; });
  const faerbe = (an, fertig = {}) => document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { b.className = `knopf ${b.dataset.r === an ? 'gelb' : 'hell'}${fertig[b.dataset.r] ? ' leise' : ''}`; });
  /** Die Taste „Notieren“ geht erst, wenn nichts mehr fehlt. fehlt() liefert den Einwand oder nichts. */
  const notieren = (fehlt) => { $('#gk').onclick = () => { if (vorbei()) return; const t = fehlt(); if (t) { Ton.nein(); return sag(t, 'rot'); } schluss(0, 'Notiert.'); }; };
  const bereit = (ok) => { const e = $('#gk'); if (e) e.classList.toggle('hell', !ok); }, NOTIZ = () => taste('Notieren', 'gk', 'hell');
  /** Prüfspitze mit Kabel, die Spitze sitzt im Nullpunkt */
  const spitze = (id, f, x, y, z = 1) => `<g id="${id}" transform="translate(${x} ${y})" pointer-events="none">${L(`M${28 * z} 54Q${38 * z} 96 ${22 * z} 130`, O, 6)}${L(`M${28 * z} 54Q${38 * z} 96 ${22 * z} 130`, f, 3.6)}${L(`M0 0L${11 * z} 21`, '#eef2f3', 4)}${L(`M${11 * z} 21L${28 * z} 54`, O, 14)}${L(`M${11 * z} 21L${28 * z} 54`, f, 10.5)}</g>`;

  // ---------- Typ-2-Stecker von vorn ----------
  const KONTAKT = { l1: 'L1', l2: 'L2', l3: 'L3', n: 'N', pe: 'PE', cp: 'CP', pp: 'PP' };
  /** Wo ein Kontakt liegt. s = Maßstab, sp -1 = gespiegelt, weil man von der anderen Seite schaut */
  const platz = (x, y, s, sp) => (k) => [x + STIFTE[k][0] * s * sp, y + STIFTE[k][1] * s];
  const stirn = (x, y, s, sp, loch = []) => `<g transform="translate(${x} ${y}) scale(${s * sp} ${s})">${P('M-34 -38H34A51 51 0 1 1 -34 -38Z', '#30373a')}${P('M-28 -32H28A43 43 0 1 1 -28 -32Z', '#20272a', 1.2)}${Object.entries(STIFTE).map(([k, [a, b, r]]) => disc(a, b, r + 2.6, '#0f1416', 1) + (loch.includes(k) ? '' : disc(a, b, r, '#dfe6e8', 1))).join('')}</g>`;

  // ---------- Prüfung: der Wallbox ein Auto vorspielen ----------
  function wallboxtest(o) {
    const d = werte(o.j), stumm = d.netz[0] < 50, V = { a: 12, b: 9, c: 6 }, DREH = { a: -52, b: 0, c: 52 }, X = { l1: 38, l2: 94, l3: 150, n: 206, pe: 262 }, Y = 142, PH = ['l1', 'l2', 'l3'], sig = {}, wert = {}; let art = 'a', t = 0, an = false, ort = '', lang = 0, klemmen = false;
    const svg = rahmen('wallboxtest', { neu: 1, text: 'Der Prüfer spielt der Wallbox ein Auto vor. Schalt ihn durch und schau auf das Signal. Danach halt die rote Spitze in jede Buchse.', ...o },
      `${grundbild('#aebbb4')}${box(6, 6, 288, 208, 14, LACK)}${tx(64, 27, 'Signal', 15, HELL)}${lcd(18, 33, 92, 34, 'ws')}${tx(172, 27, 'Messwert', 15, HELL)}${lcd(120, 33, 104, 34, 'wv')}${[['A', 238, 45], ['B', 261, 24], ['C', 284, 45]].map(([s, x, y]) => tx(x, y, s, 14, HELL)).join('')}${disc(261, 50, 17, '#59646a')}<g id="wd">${L('M261 50V37', GELB, 5)}</g>`
      + PH.map((k) => `<circle id="wl${k}" cx="${X[k]}" cy="86" r="7" fill="#59646a" stroke="${O}" stroke-width="1.500"/>`).join('') + Object.entries(X).map(([k, x]) => tx(x, 114, KONTAKT[k], 17, HELL) + disc(x, Y, 17, '#23282b') + disc(x, Y, 11, STAHL) + disc(x, Y, 6.5, '#0f1416', 1) + tx(x, 182, '', 18, '#fff', 'middle', `id="wn${k}"`)).join('')
      + tx(94, 205, 'Buchsen am Prüfer', 14, '#aebbb4', 'middle', 'id="wu"') + spitze('wb', '#15181a', X.n, Y, -.2) + spitze('wr', RT, 284, 172, .4), `${wahl([['a', 'Kein Auto'], ['b', 'Auto steckt'], ['c', 'Will Strom']])}${reihe(NOTIZ())}`);
    const alle = () => ['a', 'b', 'c'].every((k) => sig[k]), offen = () => [...PH, 'pe'].filter((k) => wert[k] === undefined), stell = () => { at('#wd', { transform: `rotate(${DREH[art]} 261 50)` }); faerbe(art, sig); bereit(alle() && !offen().length); };
    waehlt((k) => { if (k === art) return; art = k; t = 0; Ton.klick(); stell(); }); stell(); zeig('wnn', '0');
    const zu = (p) => { const k = Object.keys(X).find((q) => nah([X[q], Y], p, 27)) || ''; if (k !== ort) { ort = k; lang = 0; if (k) Ton.tack(.4); } at('#wr', { transform: `translate(${k ? `${X[k]} ${Y}` : `${f1(p[0])} ${f1(p[1])}`})` }); };
    finger(svg, { ab: zu, zug: zu, auf: () => { ort = ''; at('#wr', { transform: 'translate(284 172)' }); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; const ein = !stumm && art === 'c' && t > .6;
      if (ein !== an) { an = ein; Ton.klack(); if (an) { brumm(25); sag('Klack. Die Wallbox hat den Strom eingeschaltet.', 'gut'); } }
      zeig('ws', t < .25 ? '…' : `${stumm ? 0 : V[art]} V`); PH.forEach((k, i) => at(`#wl${k}`, { fill: an && d.netz[i] > 50 ? GRUEN : '#59646a' }));
      if (t > .5 && !sig[art]) { sig[art] = 1; stell(); if (stumm && alle()) { klemmen = true; zeig('wu', 'Klemmen in der Wallbox'); sag('Kein Signal, egal was du vorspielst. Der Deckel ist ab: Miss jetzt an den Klemmen in der Wallbox.'); } }
      const i = PH.indexOf(ort), da = ort === 'pe' ? d.erde : i >= 0 && (an || klemmen) ? d.netz[i] : 0; if (!ort) { zeig('wv', '– – –'); return true; }
      lang += dt; zeig('wv', lang < .2 ? '…' : ort === 'pe' ? `${da} Ω` : `${da} V`); if (lang < .55 || lang > 50) return true; lang = 99;
      if (ort === 'n') sag('N ist der Bezugspunkt. Dort steckt schon die schwarze Spitze.'); else if (i >= 0 && !an && !klemmen) sag('0 V. Solange kein Auto Strom will, ist der Stecker tot. Das schützt jeden, der hineingreift.');
      else if (wert[ort] === undefined) { wert[ort] = da; zeig(`wn${ort}`, ort === 'pe' ? `${da} Ω` : `${da} V`); Ton.pling(); brumm(12); sag(ort === 'pe' ? `Erdung ${da} Ω.` : `${KONTAKT[ort]} gegen N: ${da} V.`); stell(); }
      return true;
    });
    notieren(() => (!alle() ? 'Schalt den Prüfer erst durch alle drei Stellungen.' : offen().length ? `Noch nicht gemessen: ${Spiel.aufzaehlen(offen().map((k) => KONTAKT[k]))}.` : ''));
  }

  // ---------- Prüfung: jede Ader im Ladekabel ----------
  function typ2klingeln(o) {
    const offen = werte(o.j).adern, fehlt = offen.filter((k) => k !== 'cp'), bruch = offen.includes('cp'), S = 1.24, YM = 104, links = platz(74, YM, S, 1), rechts = platz(226, YM, S, -1), alle = Object.keys(KONTAKT), da = {}; let a = '', b = '';
    const svg = rahmen('typ2klingeln', { neu: 1, text: 'Tipp links eine Ader an und rechts dieselbe Ader. Piepst es, ist sie ganz. Beide Stecker siehst du von vorn, darum ist der rechte ein Spiegelbild.', ...o },
      `${grundbild('#4d5654')}${tx(74, 24, 'Stecker zum Auto', 16, '#fff')}${tx(226, 24, 'Stecker zur Wallbox', 16, '#fff')}${stirn(74, YM, S, 1, fehlt)}${stirn(226, YM, S, -1, fehlt)}<g id="tm"></g>${box(84, 180, 132, 34, 8, NACHT)}${tx(150, 203, '', 19, '#cfe0b8', 'middle', 'id="tv"')}`, `${reihe(taste('Kabel biegen', 'gb', 'hell'), taste('Kein Durchgang', 'go', 'hell'))}${reihe(NOTIZ())}`);
    const mal = () => {
      const zeichen = (q, k, f) => { const [x, y] = q(k), r = STIFTE[k][2] * S; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r + 1.5)}" fill="${f}" stroke="${O}" stroke-width="1.200"/>`; };
      const wort = (q, k, f = O) => { const [x, y] = q(k); return /cp|pp/.test(k) ? tx(x, y - 11, KONTAKT[k], 13, '#fff') : tx(x, y + 5, KONTAKT[k], 14, f); };
      const eck = (q, k, f) => { if (!k) return ''; const [x, y] = q(k); return ring(x, y, STIFTE[k][2] * S + 5, 3.5, f); };
      $('#tm').innerHTML = alle.map((k) => (da[k] && !fehlt.includes(k) ? zeichen(links, k, da[k] === 'gut' ? GRUEN : ROT) + (k === 'pp' ? '' : zeichen(rechts, k, da[k] === 'gut' ? GRUEN : ROT) + wort(rechts, k)) : '') + wort(links, k, fehlt.includes(k) ? '#fff' : O)).join('') + eck(links, a, RT) + (a === 'pp' ? eck(links, 'pe', '#fff') : eck(rechts, b, '#fff'));
      bereit(alle.every((k) => da[k]));
    };
    const pruef = () => {
      const gleich = a === b && !(a === 'cp' && bruch); zeig('tv', gleich ? 'Piiiep' : 'still'); if (!gleich) { Ton.tack(.3); return sag('Kein Ton. Zwischen diesen beiden ist keine Verbindung.'); }
      Ton.pfeif(1800, .28, .03); brumm(15); da[a] = 'gut'; sag(`${KONTAKT[a]} hat Durchgang.`, 'gut'); mal();
    };
    finger(svg, { ab: (p) => {
      if (vorbei()) return; const L0 = alle.find((k) => nah(links(k), p, 15)), R0 = alle.find((k) => nah(rechts(k), p, 15)); if (!L0 && !R0) return; const k = L0 || R0; Ton.klick();
      if (L0) { a = k; b = ''; zeig('tv', '…'); }
      if (fehlt.includes(k)) { if (L0) da[k] = 'loch'; mal(); zeig('tv', 'leer'); return sag('Da ist nur ein Loch. In diesem Stecker fehlt der Kontakt.', 'rot'); }
      if (L0 && k === 'pp') { da.pp = 'gut'; mal(); zeig('tv', '220 Ω'); return sag('PP läuft nicht durchs Kabel. In jedem Stecker sitzt ein Widerstand zum Schutzleiter: 220 Ω, das heißt 32 A.'); }
      if (L0) { mal(); return sag(`${KONTAKT[k]} gewählt. Jetzt dieselbe Ader am anderen Stecker.`); } if (!a) return sag('Wähl zuerst links eine Ader.'); if (a === 'pp' || fehlt.includes(a)) return sag('Wähl links eine andere Ader.'); b = k; mal(); pruef(); } });
    $('#gb').onclick = () => { if (vorbei()) return; if (!a || !b) return sag('Setz zuerst beide Spitzen an.'); if (a === 'cp' && b === 'cp' && bruch) { Ton.pfeif(1800, .07, .03); zeig('tv', 'Piep …'); return sag('Es piepst ganz kurz, und schon ist es wieder still.', 'rot'); } Ton.wisch(); sag(a === b ? 'Es piepst weiter, ganz ohne Aussetzer.' : 'Da ändert sich nichts. Still bleibt still.'); };
    $('#go').onclick = () => { if (vorbei()) return; if (!a || !b) return sag('Setz zuerst beide Spitzen an.'); if (a === 'cp' && b === 'cp' && bruch) { da.cp = 'offen'; Ton.klack(); mal(); return sag('Aufgeschrieben: CP ist unterbrochen.'); } Ton.nein(); sag(da[a] ? 'Diese Ader hat doch gerade gepiepst.' : 'Bist du sicher, dass das drüben dieselbe Ader ist?', 'rot'); };
    mal(); zeig('tv', '…'); notieren(() => { const r = alle.filter((k) => !da[k]); return r.length ? `Noch nicht geprüft: ${Spiel.aufzaehlen(r.map((k) => KONTAKT[k]))}.` : ''; });
  }

  // ---------- Prüfung: Stromzange an jede Phase ----------
  function stromzange(o) {
    const { a, nach } = ampere(o.j), aus = !a.some((x) => x), F = { l1: '#8a4b26', l2: '#15181a', l3: '#9aa4a8', n: '#2f6fa8', pe: '#3f9a4f' }, K = Object.keys(F), mess = [null, null, null]; let spaet = null, uhr = 0, x = 60, y = 172, lang = 0, ziel = '', t = 0;
    /** Links liegen die Adern dicht beisammen, rechts vor den Klemmen sind sie aufgefächert */
    const hoehe = (i, px) => { const q = enge((px - 14) / 72, 0, 1), s = q * q * (3 - 2 * q); return 108 + (i - 2) * (7 + 29 * s); };
    const linie = (i) => Array.from({ length: 25 }, (_, q) => { const px = -8 + q * 8.4; return `${q ? 'L' : 'M'}${f1(px)} ${f1(hoehe(i, px))}`; }).join('');
    const svg = rahmen('stromzange', { neu: 1, text: 'Zieh die Zange um eine einzelne Ader und halt sie kurz ruhig. Um mehrere gelegt zeigt sie Unsinn, weil sich die Ströme gegenseitig aufheben.', ...o },
      `${grundbild('#c9cfc2')}${box(-30, 78, 44, 60, 10, '#343d41')}${K.map((k, i) => L(linie(i), O, 11) + L(linie(i), F[k], 8) + (k === 'pe' ? `<path d="${linie(i)}" fill="none" stroke="#ffe23a" stroke-width="3" stroke-dasharray="10 9"/>` : '')).join('')}${box(186, 18, 20, 180, 4, '#59646a')}${K.map((k, i) => disc(196, hoehe(i, 190), 7, STAHL, 1.2) + tx(168, hoehe(i, 190) - 8, KONTAKT[k], 15, O)).join('')}<g id="zz">${ring(0, 0, 22, 9, O)}${ring(0, 0, 22, 6, RT)}${L('M0 -27V-17', O, 3)}${box(-11, 24, 22, 52, 7, RT)}${box(-7, 42, 14, 10, 2, '#cfe0b8')}</g>`
      + `${box(212, -20, 100, 460, 0, LACK)}${lcd(218, 14, 76, 38, 'za', 25)}${tx(256, 72, 'Ampere', 14, '#aebbb4')}${['L1', 'L2', 'L3'].map((s, i) => tx(222, 102 + i * 25, s, 18, HELL, 'start') + tx(290, 102 + i * 25, '…', 18, '#fff', 'end', `id="zm${i}"`)).join('')}${tx(256, 182, '10 min später', 14, '#aebbb4')}${tx(256, 204, '…', 19, '#fff', 'middle', 'id="zs"')}`, `${reihe(taste('Zehn Minuten warten', 'gz', 'hell'), NOTIZ())}`);
    const strom = (k) => { const w = spaet === null || !nach ? a : nach, z = (i) => [w[i] * Math.cos(i * 2.0944), -w[i] * Math.sin(i * 2.0944)], s = [0, 1, 2].map(z); return k === 'pe' ? [0, 0] : k === 'n' ? [-(s[0][0] + s[1][0] + s[2][0]), -(s[0][1] + s[1][1] + s[2][1])] : z(K.indexOf(k)); };
    const drin = () => K.filter((k, i) => Math.abs(hoehe(i, x) - y) < 19), stell = () => { at('#zz', { transform: `translate(${f1(x)} ${f1(y)})` }); }, fertig = () => mess.every((q) => q !== null) && (aus || spaet > -1);
    finger(svg, { zug: (p, d) => { if (vorbei() || uhr > 0) return; x = enge(x + d[0], 22, 176); y = enge(y + d[1], 34, 190); if (Math.hypot(...d) > 1.2) lang = 0; stell(); } }); stell();
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; if (uhr > 0) { uhr -= dt; zeig('za', '…'); if (uhr <= 0) { spaet = -1; Ton.pling(); sag('Zehn Minuten sind um. Miss eine der Phasen noch einmal.'); } return true; }
      const l = drin(), s = l.map(strom).reduce((q, v) => [q[0] + v[0], q[1] + v[1]], [0, 0]), v = Math.hypot(...s), k = l.join(); zeig('za', l.length ? komma(v < .4 ? 0 : v + Math.sin(t * 7) * .06) : '0,0'); if (k !== ziel) { ziel = k; lang = 0; if (l.length === 1) Ton.tack(.3); }
      lang += dt; if (lang < .6 || lang > 50 || !l.length) return true; lang = 99; const i = K.indexOf(k);
      if (l.length > 1) sag(`${l.length === 5 ? 'Das ganze Kabel' : `${l.length} Adern auf einmal`}: Da hebt sich Strom gegeneinander auf. Nimm nur eine.`); else if (i > 2) sag(k === 'n' ? 'N führt nur, was die drei Phasen nicht untereinander ausgleichen.' : 'Der Schutzleiter führt im Betrieb keinen Strom. Gut so.');
      else if (spaet === null) { if (mess[i] === null) { mess[i] = a[i]; zeig(`zm${i}`, `${a[i]} A`); Ton.pling(); brumm(12); sag(`${KONTAKT[k]}: ${a[i]} A.`); if (aus && fertig()) sag('Überall null. Es fließt gar nichts.', 'rot'); } }
      else if (spaet < 0) { if (!a[i]) sag('Dort war auch vorher nichts. Nimm eine Phase, die Strom führt.'); else { spaet = nach ? nach[i] : a[i]; zeig('zs', `${KONTAKT[k]} ${spaet} A`); Ton.pling(); sag(nach ? `Nur noch ${spaet} A.` : `Noch immer ${spaet} A.`, nach ? 'rot' : 'gut'); } }
      bereit(fertig()); return true;
    });
    $('#gz').onclick = () => { if (vorbei() || uhr > 0) return; if (mess.includes(null)) { Ton.nein(); return sag('Miss zuerst alle drei Phasen einzeln.', 'rot'); } if (aus) return sag('Da fließt nichts. Warten ändert daran auch nichts.'); if (spaet !== null) return sag('Die zehn Minuten sind schon um.'); uhr = 1.1; Ton.surr(); sag('Die Zeit vergeht …'); };
    notieren(() => { const r = ['L1', 'L2', 'L3'].filter((_, i) => mess[i] === null); return r.length ? `Noch nicht gemessen: ${Spiel.aufzaehlen(r)}.` : !fertig() ? 'Und nach zehn Minuten? Erst dann ist alles warm.' : ''; });
  }

  // ---------- Prüfung: Wärmebild vom Stecker ----------
  function steckerwaerme(o) {
    const w = werte(o.j).waerme, heiss = w ? w[0].toLowerCase() : '', T = { l1: 41, l2: 40, l3: 42, n: 41, pe: 32, ...(w ? { [heiss]: w[1] } : {}) }, K = Object.keys(T), S = 1.7, MX = 104, MY = 112, ort = platz(MX, MY, S, -1), da = {}; let x = 104, y = 34, lang = 0, bei = '';
    const weit = (k) => (k === heiss ? 34 : 20), grad = (px, py) => 26 + Math.max(...K.map((k) => { const [a, b] = ort(k); return (T[k] - 26) * Math.exp(-(((px - a) ** 2 + (py - b) ** 2) / weit(k) ** 2)); }));
    const FARBE = [[26, 36, 26, 99], [40, 170, 40, 124], [62, 238, 104, 44], [96, 255, 246, 200]], farbe = (g) => { const i = enge(FARBE.findIndex((q) => q[0] > g), 1, 3), A = FARBE[i - 1], B = FARBE[i], q = enge((g - A[0]) / (B[0] - A[0]), 0, 1); return `rgb(${[1, 2, 3].map((n) => Math.round(A[n] + (B[n] - A[n]) * q)).join()})`; };
    const verlauf = (k) => `<radialGradient id="hg${k}">${[0, .35, .6, 1].map((q) => `<stop offset="${q}" stop-color="${farbe(26 + (T[k] - 26) * Math.exp(-((q * 1.8) ** 2)))}" stop-opacity="${q === 1 ? 0 : 1}"/>`).join('')}</radialGradient>`;
    const svg = rahmen('steckerwaerme', { neu: 1, text: 'Der Stecker kommt gerade aus dem Auto. Zieh die Wärmebildkamera über alle fünf dicken Kontakte und halt auf jedem kurz still.', ...o },
      `${grundbild('#4d5654')}<defs><clipPath id="hc"><circle id="hl" r="36"/></clipPath>${K.map(verlauf).join('')}</defs>${stirn(MX, MY, S, -1)}<g clip-path="url(#hc)"><rect x="-40" y="-40" width="300" height="320" fill="${farbe(26)}"/>${[...K].sort((q, r) => T[q] - T[r]).map((k) => { const [a, b] = ort(k); return `<circle cx="${f1(a)}" cy="${f1(b)}" r="${weit(k) * 1.8}" fill="url(#hg${k})"/>`; }).join('')}</g><g id="hz">${ring(0, 0, 36, 7, O)}${ring(0, 0, 36, 4, GELB)}${L('M-9 0H-3M3 0H9M0 -9V-3M0 3V9', '#fff', 2.4)}</g>`
      + `${box(212, -20, 100, 460, 0, LACK)}${lcd(218, 14, 76, 38, 'hv', 24)}${K.map((k, i) => tx(222, 84 + i * 27, KONTAKT[k], 18, HELL, 'start') + tx(290, 84 + i * 27, '…', 18, '#fff', 'end', `id="hm${k}"`)).join('')}`, reihe(NOTIZ()));
    const stell = () => { at('#hz', { transform: `translate(${f1(x)} ${f1(y)})` }); at('#hl', { cx: f1(x), cy: f1(y) }); };
    finger(svg, { zug: (p, d) => { if (vorbei()) return; x = enge(x + d[0], 16, 196); y = enge(y + d[1], 22, 200); stell(); } }); stell();
    takt(svg, (dt) => {
      if (vorbei()) return false; zeig('hv', `${Math.round(grad(x, y))} °C`); const k = K.find((q) => nah(ort(q), [x, y], 11)) || ''; if (k !== bei) { bei = k; lang = 0; } if (!k) return true; lang += dt; if (lang < .45 || da[k]) return true;
      da[k] = 1; zeig(`hm${k}`, `${T[k]} °C`); at(`#hm${k}`, { fill: T[k] > 60 ? ROT : '#fff' }); Ton.pling(); brumm(T[k] > 60 ? 50 : 10); if (T[k] > 60) sag(`${KONTAKT[k]}: ${T[k]} °C! Den greift niemand an.`, 'rot'); else sag(k === 'pe' ? 'Der Schutzleiter führt keinen Strom, darum bleibt er kühl.' : `${KONTAKT[k]}: ${T[k]} °C, handwarm.`); bereit(K.every((q) => da[q])); return true;
    });
    notieren(() => { const r = K.filter((k) => !da[k]); return r.length ? `Noch nicht gemessen: ${Spiel.aufzaehlen(r.map((k) => KONTAKT[k]))}.` : ''; });
  }

  // ---------- Prüfung: die Signalschleife einkreisen ----------
  function signalschleife(o) {
    const S = SCHLEIFE(o.c), n = S.length, wo = S.findIndex(([k]) => k === werte(o.j).schleife), X0 = 64, DX = 214 / n, kx = (i) => X0 + (i + .5) * DX, px = (i) => X0 + (i + 1) * DX, Y = 78, mess = []; let bei = -1, lang = 0;
    const svg = rahmen('signalschleife', { neu: 1, text: 'Die rote Spitze steckt am Anfang der Schleife. Halt die schwarze auf einen Messpunkt. Wo es offen ist, tipp auf den schuldigen Stecker.', ...o },
      `${grundbild('#4d5654')}${L(`M44 ${Y}H278V176H44`, O, 7)}${L(`M44 ${Y}H278V176H44`, '#d9a0c0', 4)}${box(8, 52, 46, 146, 8, LACK)}${tx(31, 122, 'Bat-', 15, HELL)}${tx(31, 138, 'terie', 15, HELL)}${S.map(([, name], i) => box(kx(i) - 17, Y - 17, 34, 34, 5, TIEF) + box(kx(i) - 11, Y - 11, 22, 22, 3, ORANGE) + tx(kx(i), i % 2 ? Y + 36 : Y - 27, name, 15, '#fff')).join('')}${S.map((_, i) => `<circle id="sp${i}" cx="${f1(px(i))}" cy="${Y}" r="8.500" fill="#fdfcf4" stroke="${O}" stroke-width="2"/>`).join('')}${lcd(112, 128, 104, 36, 'sv')}${spitze('sr', RT, X0, Y, -.3)}${spitze('sb', '#15181a', 236, 150, .4)}`, reihe(taste('Überall Durchgang', 'gk', 'hell')));
    const zu = (p) => { const i = S.findIndex((_, q) => nah([px(q), Y], p, 21)); if (i !== bei) { bei = i; lang = 0; if (i >= 0) Ton.tack(.4); } at('#sb', { transform: `translate(${i >= 0 ? `${f1(px(i))} ${Y}` : `${f1(p[0])} ${f1(p[1])}`})` }); };
    finger(svg, { ab: (p) => {
      if (vorbei()) return; const k = S.findIndex((_, q) => Math.abs(kx(q) - p[0]) < 17 && Math.abs(p[1] - Y) < 26 && !nah([px(q), Y], p, 13)); zu(p); if (k < 0) return;
      // Beschuldigt wird erst, wenn davor noch Durchgang ist und dahinter keiner mehr
      const davor = k === 0 || mess[k - 1] === 'gut', danach = mess[k] === 'offen'; if (davor && danach) return schluss(0, `Offen im Stecker am ${S[k][1]}.`); Ton.nein(); sag(mess[k] === 'gut' ? 'Hinter diesem Stecker hattest du noch Durchgang.' : 'Das weißt du noch nicht. Miss den Punkt davor und den Punkt dahinter.', 'rot'); }, zug: (p) => { if (!vorbei()) zu(p); }, auf: () => { bei = -1; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (bei < 0) { zeig('sv', '– – –'); return true; } lang += dt; if (lang < .2) { zeig('sv', '…'); return true; } const auf = wo >= 0 && bei >= wo; zeig('sv', auf ? 'offen' : `${komma((bei + 1) * 2.4 / n)} Ω`); if (lang < .5 || mess[bei]) return true;
      mess[bei] = auf ? 'offen' : 'gut'; at(`#sp${bei}`, { fill: auf ? ROT : GRUEN }); if (auf) { Ton.tack(.5); sag('Offen. Bis hierher kommt nichts mehr durch.', 'rot'); } else { Ton.pling(); sag('Bis hierher ist die Schleife ganz.', 'gut'); } bereit(mess[n - 1] === 'gut'); return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (mess[n - 1] === 'gut') return schluss(0, 'Einmal rundherum Durchgang.'); Ton.nein(); sag(mess.includes('offen') ? 'Es ist aber nicht überall Durchgang. In welchem Stecker reißt es ab?' : 'Dafür musst du bis ganz ans Ende der Schleife messen.', 'rot'); };
  }

  // ---------- Prüfung: Einschalten mitschreiben ----------
  function vorladung(o) {
    const hv = W(o.c).hv, art = werte(o.j).start || 'gut', T = 1.1, X = (t) => 42 + t / T * 246, U = (v) => 146 - v / hv * 96, B = (v) => 208 - (v - 6) / 8 * 42;
    const stufen = { gut: [[.1, 'Minusschütz zu'], [.18, 'Vorladeschütz zu'], [.52, 'Plusschütz zu']], nie: [], vorlade: [[.1, 'Minusschütz zu'], [.18, 'Vorladeschütz zu'], [.98, 'alles wieder auf']], sprung: [[.1, 'Minusschütz zu'], [.36, 'alles wieder auf']], faellt: [[.1, 'Minusschütz zu'], [.15, 'es flattert'], [.2, 'es flattert'], [.27, 'alles wieder auf']] }[art];
    const u = (t) => ({ gut: t < .18 ? 0 : t < .52 ? hv * (1 - Math.exp((.18 - t) / .06)) : hv, nie: 0, vorlade: t < .18 || t > .98 ? 0 : 8 * (1 - Math.exp((.18 - t) / .08)), sprung: t < .1 ? 0 : t < .36 ? hv : hv * Math.exp((.36 - t) / .16), faellt: 0 })[art];
    const zwoelf = (t) => (art === 'faellt' ? (t < .08 ? 11.2 : t < .27 ? 8.1 + Math.abs(Math.sin(t * 60)) * .7 : 10.6) : 12.5 - stufen.filter(([q]) => q < t).length * .12);
    let zeit = -1, tc = -1, lo = 9, hi = -1, naechst = 0; const weg = (fn, bis) => Array.from({ length: Math.max(2, Math.ceil(bis / .005)) }, (_, i) => { const t = Math.min(bis, i * .005); return `${i ? 'L' : 'M'}${f1(X(t))} ${f1(fn(t))}`; }).join('');
    const svg = rahmen('vorladung', { neu: 1, text: 'Schalt ein und schau zu, wie die Spannung kommt. Danach fahr mit dem Finger die ganze Kurve ab und lies mit.', ...o },
      `${grundbild(NACHT)}${[0, .25, .5, .75, 1].map((q) => L(`M42 ${f1(U(hv * q))}H288`, '#59646a', 1, .7)).join('')}${tx(38, U(hv) + 5, `${hv}`, 14, '#ffd98a', 'end')}${tx(38, U(0) + 4, '0', 14, '#ffd98a', 'end')}${tx(38, 192, '12 V', 14, '#8fc3ff', 'end')}${L('M42 166H288M42 210H288', '#59646a', 1, .7)}${[0, .5, 1].map((t) => tx(X(t), 162, `${komma(t)} s`, 13, '#aebbb4', t ? 'middle' : 'start')).join('')}<path id="vu" fill="none" stroke="${GELB}" stroke-width="3.500" stroke-linejoin="round"/><path id="vb" fill="none" stroke="#8fc3ff" stroke-width="3" stroke-linejoin="round"/><g id="vk"></g><path id="vc" d="M0 44V210" stroke="#fff" stroke-width="2.500" opacity="0"/>${box(42, 8, 246, 28, 6, LACK)}${tx(165, 28, '', 17, '#fff', 'middle', 'id="vt"')}`, reihe(taste('Einschalten', 'ge'), NOTIZ()));
    zeig('vt', 'Bereit zum Mitschreiben');
    finger(svg, { ab: (p) => fahr(p), zug: (p) => fahr(p) });
    function fahr(p) {
      if (vorbei() || zeit < T) return; const vor = tc; tc = enge((p[0] - 42) / 246 * T, 0, T); lo = Math.min(lo, tc); hi = Math.max(hi, tc); at('#vc', { opacity: 1, transform: `translate(${f1(X(tc))} 0)` }); zeig('vt', `${komma(tc, 2)} s:  ${Math.round(u(tc))} V,  Bordnetz ${komma(zwoelf(tc))} V`);
      if (vor >= 0) { const s = stufen.find(([q]) => (vor - q) * (tc - q) <= 0 && vor !== tc); if (s) { Ton.klack(); sag(`Bei ${komma(s[0], 2)} s: ${s[1]}.`); } } bereit(lo < .06 && hi > T - .06);
    }
    takt(svg, (dt) => {
      if (vorbei()) return false; if (zeit < 0 || zeit >= T) return true; zeit = Math.min(T, zeit + dt / 3); at('#vu', { d: weg((t) => U(u(t)), zeit) }); at('#vb', { d: weg((t) => B(zwoelf(t)), zeit) });
      while (stufen[naechst] && stufen[naechst][0] <= zeit) { const [q] = stufen[naechst++]; Ton.klack(); brumm(20); $('#vk').insertAdjacentHTML('beforeend', `<path d="M${f1(X(q))} 150l-5 -9h10z" fill="#fff"/>`); }
      zeig('vt', `${komma(zeit, 2)} s`); if (zeit >= T) { Ton.pling(); sag('Aufgezeichnet. Fahr jetzt mit dem Finger von links nach rechts über die Kurve.'); $('#ge').classList.add('hell'); $('#ge').classList.remove('gelb'); } return true;
    });
    $('#ge').onclick = () => { if (vorbei() || (zeit >= 0 && zeit < T)) return; zeit = 0; naechst = 0; tc = -1; $('#vk').innerHTML = ''; at('#vc', { opacity: 0 }); Ton.klick(); sag('Zeitlupe läuft …'); };
    notieren(() => (zeit < T ? 'Schalt zuerst ein und schreib mit.' : lo >= .06 || hi <= T - .06 ? 'Du hast noch nicht die ganze Kurve abgelesen.' : ''));
  }

  // ---------- Prüfung: zählt der Lagegeber mit? ----------
  function geberkurve(o) {
    const k = werte(o.j), g = k.geber !== .2 ? k.geber : o.j.lageAuf ? 'neu' : .2, tot = g === 'tot', neu = g === 'neu', neben = tot ? 0 : neu ? 118 : g, LX = 84, GX = 220, CY = 116, polig = W(o.c).kohlen; let w = 24, um = 0;
    const svg = rahmen('geberkurve', { neu: 1, text: 'Der Motor ist stromlos. Mal Kreise, das dreht den Läufer. Rechts siehst du, was der Geber dem Umrichter meldet. Eine ganze Umdrehung brauchst du.', ...o },
      `${grundbild('#aebbb4')}${tx(LX, 26, 'Läufer', 18)}${tx(GX, 26, 'Anzeige vom Geber', 18)}${disc(LX, CY, 74, ALU)}${rays(LX, CY, 24, () => '<path d="M0 -72V-58" stroke="#c06f34" stroke-width="7"/>')}${disc(LX, CY, 56, NACHT)}<g id="gl">${disc(LX, CY, 50, polig ? GUSS : STAHL)}${rays(LX, CY, 4, () => (polig ? '<path d="M-13 -20V-44Q0 -50 13 -44V-20" fill="none" stroke="#c06f34" stroke-width="6"/>' : '<path d="M-20 -32L-4 -24M20 -32L4 -24" stroke="#3d5f7d" stroke-width="7" stroke-linecap="round"/>'))}${disc(LX, CY, 13, STAHL)}${L(`M${LX} ${CY - 15}V${CY - 48}`, RT, 6)}</g>`
      + `${disc(GX, CY, 62, '#fdfcf4', 2.5)}${rays(GX, CY, 12, () => '<path d="M0 -60V-52" stroke="#23282b" stroke-width="2"/>')}${tx(GX, CY - 38, '0°', 14)}<g id="gn">${L(`M${GX} ${CY}V${CY - 34}`, RT, 4, .55)}</g><g id="gb2">${L(`M${GX} ${CY + 12}V${CY - 46}`, '#2f6fa8', 5)}</g>${disc(GX, CY, 7, O)}${box(24, 194, 252, 24, 7, NACHT)}${tx(150, 212, '', 17, '#fff', 'middle', 'id="gu"')}`, reihe(NOTIZ()));
    const mal = () => { drehe('#gl', `rotate(${f1(w)} ${LX} ${CY})`); drehe('#gn', `rotate(${f1(w)} ${GX} ${CY})`); drehe('#gb2', `rotate(${f1(tot ? 207 : w + neben)} ${GX} ${CY})`); zeig('gu', um < 40 ? 'Rot: der Läufer. Blau: der Geber.' : tot ? 'Der Geber rührt sich nicht.' : neu ? 'Nullpunkt nicht angelernt.' : `Unterschied ${komma(neben)}°`); };
    const kr = kreisen((d) => { if (vorbei()) return; w = (w + d + 360) % 360; const vor = um; um += Math.abs(d); if (Math.floor(um / 30) !== Math.floor(vor / 30)) Ton.raste(); if (vor < 360 && um >= 360) { Ton.klack(); brumm(20); bereit(true); sag(tot ? 'Eine ganze Umdrehung, und die Anzeige steht wie angenagelt.' : 'Eine ganze Umdrehung. Der Geber hat mitgezählt.', tot ? 'rot' : ''); } mal(); });
    finger(svg, kr); mal(); notieren(() => (um < 360 ? 'Erst eine ganze Umdrehung, sonst übersiehst du eine tote Stelle.' : ''));
  }

  // ---------- Prüfung: Antrieb auf der Bühne abhorchen ----------
  function antriebsohr(o) {
    const wo = werte(o.j).ohr || '', ORTE = { motor: [82, 118, 'Motor'], getriebe: [176, 118, 'Untersetzung'], nabe: [264, 118, 'Radnabe'] }, K = Object.keys(ORTE), RICHT = { v: 'Vorwärts', r: 'Rückwärts' }, mess = { v: {}, r: {} };
    const LAUT = { motor: { v: [.92, .38, .14], r: [.2, .14, .08] }, getriebe: { v: [.36, .9, .24], r: [.32, .86, .22] }, '': { v: [.12, .14, .08], r: [.12, .13, .08] } }[wo]; let richt = 'v', p = [128, 192], bei = '', lang = 0, t = 0, dreht = 0;
    const svg = rahmen('antriebsohr', { neu: 1, text: 'Das Auto läuft auf der Bühne. Halt das Stethoskop an Motor, Untersetzung und Radnabe, zuerst vorwärts, dann rückwärts. Wo ist es am lautesten?', ...o },
      `${grundbild('#4d5654')}${box(10, 12, 280, 26, 8, NACHT)}${tx(20, 30, 'Geräusch', 16, HELL, 'start')}<rect x="88" y="20" width="192" height="10" rx="5" fill="#3a4246"/><rect id="lp" x="88" y="20" width="0" height="10" rx="5" fill="${GELB}"/>${box(22, 74, 116, 88, 16, 'url(#gStahl)')}${Array.from({ length: 7 }, (_, i) => L(`M${38 + i * 14} 76V160`, O, 1.4, .35)).join('')}${P('M138 66H206Q216 66 216 78V162Q216 174 204 174H150Q138 174 138 162Z', ALU)}${disc(176, 118, 26, '#b5bec2', 1.2)}${box(214, 111, 40, 14, 3, STAHL)}${disc(264, 118, 30, GUSS)}<g id="on">${rays(264, 118, 5, () => disc(0, -17, 4, STAHL, 1))}</g>${disc(264, 118, 8, STAHL)}`
      + K.map((k) => { const [x, , s] = ORTE[k]; return tx(x, 58, s, 16, '#fff') + ['v', 'r'].map((r, i) => `<rect x="${x - 14 + i * 16}" y="${180}" width="12" height="28" rx="2" fill="${NACHT}"/><rect id="ob${k}${r}" x="${x - 14 + i * 16}" y="208" width="12" height="0" rx="2" fill="${GELB}"/>`).join(''); }).join('') + `<g id="ok">${L('M0 0Q30 40 8 110', O, 8)}${L('M0 0Q30 40 8 110', '#8d979b', 5)}${disc(0, 0, 14, STAHL)}${disc(0, 0, 8, HELL, 1.2)}</g>`, `${wahl(Object.entries(RICHT))}${reihe(NOTIZ())}`);
    const voll = (r) => K.every((k) => mess[r][k] !== undefined), stell = () => { faerbe(richt, { v: voll('v'), r: voll('r') }); bereit(voll('v') && voll('r')); };
    waehlt((r) => { if (r === richt) return; richt = r; lang = 0; Ton.klick(); stell(); }); stell(); const zu = (q) => { p = q; bei = K.find((k) => nah(ORTE[k], q, 32)) || ''; lang = 0; at('#ok', { transform: `translate(${f1(p[0])} ${f1(p[1])})` }); }; zu(p); bei = '';
    finger(svg, { ab: zu, zug: (q) => { const vor = bei, l = lang; zu(q); if (bei === vor) lang = l; }, auf: () => { bei = ''; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; dreht += dt * (richt === 'v' ? 260 : -260); drehe('#on', `rotate(${f1(dreht % 360)} 264 118)`); const i = K.indexOf(bei), s = i < 0 ? 0 : LAUT[richt][i]; at('#lp', { width: (enge(s + Math.sin(t * 31) * .05 * s, 0, 1) * 192).toFixed(0), fill: s > .55 ? ROT : s > .28 ? GELB : GRUEN }); if (i < 0) return true;
      if (s > .28 && t % .12 < dt) Ton.knarz(); lang += dt; if (lang < .6 || mess[richt][bei] !== undefined) return true; mess[richt][bei] = s; at(`#ob${bei}${richt}`, { y: f1(208 - s * 28), height: f1(s * 28), fill: s > .55 ? ROT : s > .28 ? GELB : GRUEN }); Ton.klick(); brumm(s > .55 ? 40 : 8);
      sag(`${ORTE[bei][2]}, ${RICHT[richt].toLowerCase()}: ${s > .55 ? 'Es mahlt laut' : s > .28 ? 'Man hört es dumpf mahlen' : 'Nur ein leises Singen'}.`, s > .55 ? 'rot' : ''); stell(); return true;
    });
    notieren(() => { const r = ['v', 'r'].flatMap((q) => K.filter((k) => mess[q][k] === undefined).map((k) => `${ORTE[k][2]} ${RICHT[q].toLowerCase()}`)); return r.length ? `Noch nicht gehört: ${Spiel.aufzaehlen(r)}.` : ''; });
  }

  // ---------- Prüfung: Isolierung Zweig für Zweig ----------
  function isozweig(o) {
    const I = ISO(o.c), iso = werte(o.j).iso, n = I.length, B = 288 / n, KURZ = { komp: 'Klima' }, schwach = (k) => /komp|heizer/.test(k), wert = {}; let i = 0, volt = '500', hielt = 0, rest = 0, zu = false, f = 0;
    const svg = rahmen('isozweig', { neu: 1, text: 'Wähl einen Zweig und die Prüfspannung und halt die Taste, bis die Zahl steht. Klimakompressor und Heizer vertragen nur 250 V, alles andere bekommt 500.', ...o },
      `${grundbild('#aebbb4')}${I.map(([k, s], q) => `${box(6 + q * B, 8, B - 5, 32, 7, NACHT)}${tx(6 + (q + .5) * B - 2.5, 30, KURZ[k] || s, n > 4 ? 14 : 16, HELL, 'middle', `id="ir${q}"`)}`).join('')}${box(54, 52, 192, 112, 14, '#d8a526')}${box(62, 60, 176, 96, 9, LACK)}${lcd(76, 70, 148, 42, 'iv', 29)}${tx(76, 138, 'Prüfspannung', 15, HELL, 'start')}${tx(200, 138, '0 V', 17, '#fff', 'end', 'id="iu"')}<circle id="il" cx="216" cy="133" r="7" fill="#59646a" stroke="${O}" stroke-width="1.500"/>${L('M96 164Q92 190 60 194', O, 7)}${L('M96 164Q92 190 60 194', RT, 4)}${L('M204 164Q208 190 240 194', O, 7)}${L('M204 164Q208 190 240 194', '#59646a', 4)}${box(20, 182, 42, 26, 5, TIEF)}${tx(41, 200, 'HV', 16, '#fff')}${box(238, 182, 50, 26, 4, ALU)}${tx(263, 200, 'Masse', 15)}${tx(150, 202, '', 18, O, 'middle', 'id="in"')}`, `${wahl([['250', '250 V'], ['500', '500 V']])}${reihe(taste('Halten: messen', 'gm'), NOTIZ())}`);
    const zahl = (x) => (x < 1 ? komma(x, 2) : String(Math.round(x))), stell = () => { faerbe(volt); I.forEach(([k], q) => at(`#ir${q}`, { fill: q === i ? GELB : wert[k] !== undefined ? GRUEN : HELL })); zeig('in', `${I[i][1]}${wert[I[i][0]] !== undefined ? `: ${zahl(wert[I[i][0]])} MΩ` : ''}`); bereit(I.every(([k]) => wert[k] !== undefined)); };
    waehlt((r) => { if (r === volt || hielt) return; volt = r; Ton.klick(); stell(); }); finger(svg, { ab: (p) => { if (vorbei() || hielt || rest > 0 || p[1] > 48) return; const q = enge(Math.floor((p[0] - 6) / B), 0, n - 1); if (q !== i) { i = q; zu = false; Ton.klick(); stell(); } } }); stell();
    halten($('#gm'), (dt) => {
      if (vorbei() || zu) return; if (rest > 0 && !hielt) return sag('Warte. Auf der Leitung steht noch die Prüfspannung.'); const [k, s] = I[i], ok = schwach(k) === (volt === '250');
      if (schwach(k) && volt === '500') { zu = true; f = 2; Ton.nein(); brumm(70); return sag(`Halt! ${s} verträgt nur 250 V. Mit 500 V prüfst du die Isolierung kaputt.`, 'rot'); }
      const vor = hielt; hielt += dt; rest = 1; zeig('iu', `${Math.round(volt * Math.min(1, hielt / .2))} V`); at('#il', { fill: ROT }); zeig('iv', hielt < .2 ? '…' : `${zahl(iso[k] * (1 - .8 * Math.exp((.2 - hielt) / .2)))} MΩ`); if (Math.floor(hielt * 8) !== Math.floor(vor * 8)) Ton.tack(.15); if (hielt < 1.1 || vor >= 1.1) return;
      if (!ok) return sag(`Mit 250 V zeigt sich ein Schaden hier nicht sicher. ${s} bekommt 500.`); wert[k] = iso[k]; zeig('iv', `${zahl(iso[k])} MΩ`); Ton.pling(); brumm(iso[k] < 1 ? 45 : 10); sag(`${s}: ${zahl(iso[k])} MΩ. Loslassen, dann entlädt sich die Leitung.`, iso[k] < 1 ? 'rot' : 'gut'); stell();
    }, () => { zu = false; if (hielt && hielt < 1.1 && !vorbei()) sag('Zu kurz. Halt, bis die Zahl nicht mehr steigt.'); hielt = 0; });
    takt(svg, (dt) => { if (vorbei()) return false; if (!hielt && rest > 0) { rest -= dt * 2.4; zeig('iu', `${Math.max(0, Math.round(volt * rest ** 2 * (rest > 0)))} V`); if (rest <= 0) at('#il', { fill: '#59646a' }); } else if (!hielt) zeig('iv', wert[I[i][0]] !== undefined ? `${zahl(wert[I[i][0]])} MΩ` : '– – –'); return true; });
    $('#gk').onclick = () => { if (vorbei()) return; const r = I.filter(([k]) => wert[k] === undefined).map(([, s]) => s); if (r.length) { Ton.nein(); return sag(`Noch nicht gemessen: ${Spiel.aufzaehlen(r)}.`, 'rot'); } schluss(f, f ? 'Notiert. Mit der falschen Spannung wäre das teuer geworden.' : 'Notiert.'); };
  }

  // ---------- Handgriff: zweipolig auf Spannungsfreiheit messen ----------
  function spannungsfrei(o) {
    const K = { bp: [40, 168], bm: [92, 168], hp: [178, 100], hm: [234, 100], ms: [246, 184] }, WORT = { 'bm-bp': 'Testbatterie', 'hp-ms': 'Plus gegen Masse', 'hm-ms': 'Minus gegen Masse', 'hm-hp': 'Plus gegen Minus' }, da = {}; let a = '', b = '', lang = 0, rest = rnd(30, 48), f = 0, stand = 0, q = [70, 96];
    const svg = rahmen('spannungsfrei', { titel: 'Zweipolig messen', text: 'Zieh den Finger von einem Kontakt zum anderen und halt, bis die Zahl steht. Zuerst an die Testbatterie: Geht dein Prüfer überhaupt?', ...o },
      `${grundbild('#4d5654')}${balken}${lcd(14, 26, 112, 42, 'fv', 27)}${box(152, 58, 108, 84, 14, TIEF)}${box(160, 66, 92, 68, 11, NACHT)}${disc(178, 100, 14, KUPFER)}${disc(234, 100, 14, KUPFER)}${tx(178, 107, '+', 22, '#fff')}${tx(234, 107, '−', 22, '#fff')}${warndreieck(206, 40, 1.1)}${box(214, 168, 72, 38, 4, ALU)}${disc(246, 184, 10, STAHL)}${tx(206, 192, 'Masse', 16, HELL, 'end')}${box(12, 176, 108, 38, 6, '#2a2f32')}${[[40, '+', RT], [92, '−', '#3a4246']].map(([x, s, c]) => box(x - 11, 160, 22, 18, 3, c) + tx(x, 174, s, 17, '#fff')).join('')}${tx(66, 203, 'Testbatterie', 15, HELL)}<g id="fd" pointer-events="none"></g>`, '');
    const paar = () => [a, b].sort().join('-'), fertig = () => Object.keys(da).length + (stand === 2 ? 1 : 0);
    const mal = () => { const A = a ? K[a] : null, Z = b ? K[b] : q; $('#fd').innerHTML = A ? [[A, RT, 50], [Z, '#15181a', 90]].map(([p, c, x]) => L(`M${x} 68Q${x} 104 ${f1(p[0])} ${f1(p[1])}`, O, 7) + L(`M${x} 68Q${x} 104 ${f1(p[0])} ${f1(p[1])}`, c === RT ? RT : '#59646a', 4) + disc(f1(p[0]), f1(p[1]), 6, '#eef2f3', 1.5)).join('') : ''; };
    const wo = (p) => Object.keys(K).find((k) => nah(K[k], p, 23)) || '';
    finger(svg, { ab: (p) => { if (vorbei()) return; a = wo(p); b = ''; q = p; lang = 0; if (a) Ton.klick(); mal(); }, zug: (p) => { if (vorbei() || !a) return; q = p; const k = wo(p), n = k && k !== a ? k : ''; if (n !== b) { b = n; lang = 0; if (b) Ton.klick(); } mal(); }, auf: () => { if (a && b && lang > 0 && lang < 50) sag('Halt länger, bis die Zahl steht.'); a = b = ''; mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; const k = a && b ? paar() : ''; if (!k) { zeig('fv', '– – –'); return true; } if (!WORT[k]) { zeig('fv', '0,0 V'); return true; } const quelle = k === 'bm-bp';
      if (!quelle && !stand) { if (lang < 50) { lang = 99; f = Math.max(f, 1); Ton.nein(); sag('Wer sagt dir, dass der Prüfer geht? Zuerst an die Testbatterie.', 'rot'); } zeig('fv', '? ? ?'); return true; }
      lang += dt; if (k === 'hm-hp') rest *= Math.exp(-dt / .9); zeig('fv', lang < .15 ? '…' : quelle ? '12,6 V' : k === 'hm-hp' ? `${komma(rest)} V` : `${komma(k === 'hp-ms' ? 1.2 : .8)} V`);
      if (lang < .7 || lang > 50 || (k === 'hm-hp' && rest > 9.5)) { if (k === 'hm-hp' && lang > .3 && lang < 50 && !da[k]) sag('Da steht noch ein Rest in den Kondensatoren. Halt drauf, bis er unter 10 V ist.'); return true; } lang = 99;
      if (quelle) { if (!stand) { stand = 1; Ton.pling(); sag('Er geht. Jetzt jeden Pol gegen Masse, dann beide gegeneinander.', 'gut'); } else if (Object.keys(da).length === 3) { stand = 2; fort(1); Ton.pling(); return schluss(f, f ? '' : 'Der Prüfer geht noch, also war die Null echt. Jetzt darfst du anfassen.'); } else sag('Der Prüfer geht. Die drei Messungen am Stecker fehlen noch.'); }
      else if (!da[k]) { da[k] = 1; Ton.pling(); brumm(12); sag(Object.keys(da).length === 3 ? 'Alles tot. Zur Sicherheit noch einmal an die Testbatterie.' : `${WORT[k]}: keine Spannung.`, 'gut'); }
      fort((stand > 0 ? .2 : 0) + Object.keys(da).length * .2); return true;
    });
  }

  // ---------- Handgriff: Notentriegelung und Stecker ----------
  function notzug(o) {
    const M = .56, B = .12, SX = 84; let s = 0, y = 0, hielt = 0, uhr = 0, x = 0, schief = 0, f = 0, an = '', warn = 0;
    const svg = rahmen('notzug', { titel: 'Notentriegelung ziehen', text: 'Der Stift hält den Stecker fest. Zieh die rote Schlaufe nach unten und halt die Kraft im grünen Bereich, bis er oben ist.', ...o },
      `${grundbild('#39434a')}<rect x="146" y="-20" width="260" height="460" fill="#cfdbd6"/>${box(140, -20, 14, 260, 2, '#7d8b84')}${box(154, 74, 22, 96, 3, NACHT)}<g id="ns"></g>${kraft(14)}${balken}`);
    const mal = () => {
      const h = s ? 26 : y * .16, st = `translate(${f1(x)} 0) rotate(${f1(schief)} 176 122)`; // der Stift wird über einen Zug nach oben gezogen
      $('#ns').innerHTML = `<g transform="${st}">${P('M168 88H226Q240 88 248 98L306 168L286 196L238 156H168Z', '#465157')}${box(160, 96, 26, 52, 4, '#30373a')}${box(196, 82, 16, 12, 2, NACHT)}${L('M238 108L284 164', '#fff', 3, .25)}${tx(212, 128, 'TYP 2', 15, HELL)}</g>${box(199, 52 - h, 10, 40, 2, STAHL)}${box(188, 30, 32, 24, 4, LACK)}${L(`M204 ${f1(52 - h)}V34H${SX}V${f1(66 + y)}`, O, 6)}${L(`M204 ${f1(52 - h)}V34H${SX}V${f1(66 + y)}`, HELL, 3)}${disc(SX, 34, 8, LACK)}${disc(204, 34, 6, LACK)}<g transform="translate(${SX} ${f1(66 + y)})"><rect x="-14" y="0" width="28" height="46" rx="14" fill="none" stroke="${O}" stroke-width="12"/><rect x="-14" y="0" width="28" height="46" rx="14" fill="none" stroke="${RT}" stroke-width="8"/></g>`; zeigKraft(y / 90, M, B);
    };
    finger(svg, { ab: (p) => { an = p[0] < 142 ? 'zug' : 'stecker'; if (!vorbei() && !s && an === 'stecker') sag('Der sitzt bombenfest. Reißen hilft nicht, zuerst muss der Stift hinauf.'); }, auf: () => { an = ''; },
      zug: (p, d) => {
        if (vorbei()) return; if (!s) { if (an !== 'zug') return; y = enge(y + d[1], 0, 90); if (y > 80 && !warn) { warn = 1; f++; Ton.nein(); brumm(50); sag('Zu fest! Die Schlaufe ist nur eine dünne Schnur, die reißt.', 'rot'); y = 20; an = ''; } } else if (an === 'stecker') {
          schief = enge(schief + d[1] * .34, -16, 16); if (Math.abs(schief) > 9) { if (!warn) { warn = 1; f++; Ton.knarz(); brumm(30); sag('Gerade ziehen! So verkantet er in der Dose.', 'rot'); } } else { warn = 0; x = Math.max(0, x + d[0]); if (Math.random() < .1) Ton.knarz(); } } mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (s) { uhr -= dt; fort(uhr / 5); schief *= an === 'stecker' ? 1 : 1 - dt * 6; if (x > 62) { Ton.plopp(); brumm(40); schluss(Math.min(3, f), f ? '' : 'Heraus, ohne Gewalt.'); return false; } if (uhr <= 0) { s = 0; y = hielt = x = schief = 0; f++; warn = 0; Ton.klack(); sag('Zu langsam, der Stift ist wieder zugeschnappt. Noch einmal.', 'rot'); } mal(); return true; }
      if (an !== 'zug') { y = Math.max(0, y - dt * 160); if (!y) warn = 0; } const ok = Math.abs(y / 90 - M) < B; hielt = enge(hielt + (ok ? dt : -dt), 0, 1.2); fort(hielt / 1.2); if (hielt >= 1.2) { s = 1; uhr = 5; warn = 0; Ton.klack(); brumm(40); sag('Klack, der Stift ist oben. Jetzt den Stecker gerade nach rechts heraus!', 'gut'); } mal(); return true;
    });
    mal();
  }

  // ---------- Handgriff: Hochvoltstecker mit Bügel ----------
  function hvstecker(o) {
    const rein = !!o.rein, PX = 104, PY = 132; let hoch = rein ? (o.halb ? 7 : 48) : 0, w = rein ? (o.halb ? 36 : 90) : 0, vor = rein ? 24 : 0, s = 0, pause = 0, f = 0, warn = 0, griff = -1, ziel = w;
    const svg = rahmen('hvstecker', { titel: rein ? 'Hochvoltstecker verriegeln' : 'Hochvoltstecker abziehen', text: rein ? 'Drück den Stecker gerade hinunter. Dann leg den Bügel in einem Zug um und schieb die rote Sicherung nach links vor.' : 'Zieh die rote Sicherung nach rechts heraus. Dann stell den Bügel auf, er hat zwei Stufen. Zuletzt den Stecker nach oben.', ...o },
      `${grundbild('#4d5654')}${box(66, 164, 150, 60, 6, ALU)}${box(84, 152, 112, 18, 3, NACHT)}<g id="kg">${hochvolt('M104 100Q60 92 48 -10', 13)}${hochvolt('M128 100Q96 74 92 -10', 13)}${box(74, 98, 134, 58, 8, TIEF)}${box(86, 108, 110, 38, 6, ORANGE)}${warndreieck(176, 127, 1)}</g><g id="kb"></g>`);
    const mal = () => { at('#kg', { transform: `translate(0 ${f1(-hoch)})` }); $('#kb').innerHTML = `<g transform="translate(0 ${f1(-hoch)}) rotate(${f1(-w)} ${PX} ${PY})">${L(`M${PX} ${PY}H232`, O, 19)}${L(`M${PX} ${PY}H232`, HELL, 14)}${box(222, PY - 17, 20, 34, 5, HELL)}${disc(PX, PY, 10, STAHL)}${disc(PX, PY, 4, O, 1)}${box(182 + vor, PY - 8, 26, 16, 3, RT)}${L(`M${189 + vor} ${PY - 4}v8M${195 + vor} ${PY - 4}v8M${201 + vor} ${PY - 4}v8`, '#fff', 1.6, .6)}</g>`; };
    const winkel = (p) => enge(Math.atan2(PY - hoch - p[1], p[0] - PX) * WINKEL, 0, 90), fertig = (t) => { mal(); schluss(Math.min(3, f), f ? '' : t); };
    // Jede Stufe braucht einen neuen Griff, sonst reißt derselbe Zug gleich das nächste Teil mit
    const stufe = (n) => { s = n; griff = -1; ziel = w; };
    finger(svg, { ab: () => { griff = s; ziel = w; }, auf: () => {
      const war = griff; griff = -1; if (vorbei() || !rein || war !== 1 || ziel <= 6 || w > 84 || (o.halb && w > 34 && w < 38)) return; f++; Ton.nein(); sag('Auf halbem Weg losgelassen, der Bügel springt zurück. In einem Zug!', 'rot'); w = ziel = 90; mal(); },
      zug: (p, d) => {
        if (vorbei() || griff !== s) return; const q = rein ? 2 - s : s; // q: 0 Sicherung, 1 Bügel, 2 Stecker
        if (q === 1) { if (Math.hypot(p[0] - PX, p[1] - PY + hoch) > 26) ziel = rein ? Math.min(ziel, winkel(p)) : Math.max(ziel, winkel(p)); return; }
        if (q === 0) {
          if (p[0] < 150 || Math.abs(p[1] - PY) > 46) { if (!warn && !rein) { warn = 1; sag('Der Bügel rührt sich nicht. Die rote Sicherung hält ihn.'); } return; } vor = enge(vor + d[0], 0, 24);
          if (!rein && vor >= 24) { stufe(1); Ton.klick(); sag('Sicherung heraus. Jetzt den Bügel aufstellen.'); } if (rein && vor <= 0) { Ton.klick(); return fertig('Klick, klick. Verriegelt und gesichert.'); }
        } else {
          hoch = enge(hoch - d[1], 0, 48); if (Math.abs(d[0]) > 9 && !warn) { warn = 1; f++; Ton.nein(); sag('Nicht seitlich wackeln, das verbiegt die Kontakte.', 'rot'); }
          if (!rein && hoch >= 46) { Ton.plopp(); return fertig('Ab. Die offenen Seiten gleich abdecken.'); } if (rein && hoch <= .5) { hoch = 0; stufe(1); Ton.klack(); brumm(20); sag('Er sitzt unten. Jetzt den Bügel in einem Zug umlegen.', 'gut'); }
        }
        mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (pause && pause < .9) { pause += dt; if (pause >= .9) { Ton.pling(); sag('Jetzt weiter bis ganz auf.', 'gut'); } } const alt = w, grenze = rein || pause >= .9 ? 90 : 45; if ((rein ? 2 - s : s) !== 1 || ziel === w) return true;
      w = enge(ziel, Math.max(0, w - 420 * dt), Math.min(grenze, w + 260 * dt)); if (w !== alt) mal();
      if (!rein && alt < 45 && w >= 45) { pause = .01; Ton.klick(); brumm(25); sag('Klick, erste Stufe. Der kleine Signalkontakt ist offen, die Batterie schaltet ab. Kurz warten.'); }
      if (!rein && w >= 87) { w = 90; stufe(2); mal(); Ton.klack(); sag('Der Bügel steht. Jetzt den Stecker gerade nach oben.', 'gut'); } if (rein && w <= 3) { w = 0; stufe(2); mal(); Ton.klack(); brumm(30); sag('Klack, der Bügel sitzt. Jetzt die rote Sicherung nach links vorschieben.', 'gut'); }
      return true;
    });
    mal();
  }

  // ---------- Handgriff: Läufer aus dem Ständer ziehen ----------
  function rotorzug(o) {
    const rein = !!o.rein, magnet = !W(o.c).kohlen, CX = 104, CY = 122, LUFT = 13; let x = rnd(-3, 3), y = rnd(-3, 3), p = 0, f = 0, an = false, knall = 0; const zieht = magnet ? 1.9 : .7;
    const svg = rahmen('rotorzug', { titel: rein ? 'Läufer einführen' : 'Läufer herausziehen', text: magnet ? `Die Magnete wollen ihn an den Ständer reißen. Halt den Finger drauf und schieb dagegen, damit er in der Mitte bleibt, während er langsam ${rein ? 'hinein' : 'heraus'}gleitet.` : `Halt den Finger drauf und führ ihn in der Mitte. Er darf die Wicklungen nirgends berühren, während er langsam ${rein ? 'hinein' : 'heraus'}gleitet.`, ...o },
      `${grundbild('#4d5654')}${balken}${disc(CX, CY, 90, ALU)}${rays(CX, CY, 30, () => '<path d="M0 -84V-64" stroke="#c06f34" stroke-width="7.500"/>')}${ring(CX, CY, 62, 3, O)}${disc(CX, CY, 60, NACHT)}<g id="rr">${disc(CX, CY, 47, magnet ? STAHL : GUSS)}${rays(CX, CY, magnet ? 6 : 4, () => (magnet ? '<path d="M-14 -36L-3 -28M14 -36L3 -28" stroke="#3d5f7d" stroke-width="6" stroke-linecap="round"/>' : '<path d="M-12 -18V-40Q0 -46 12 -40V-18" fill="none" stroke="#c06f34" stroke-width="6"/>'))}${disc(CX, CY, 14, HELL)}${disc(CX, CY, 5, O, 1)}</g>${box(214, 30, 74, 184, 8, NACHT)}<g id="rs">${box(236, 74, 30, 70, 3, magnet ? STAHL : GUSS)}${box(247, 50, 8, 118, 2, STAHL)}</g>${box(222, 134, 12, 72, 3, ALU)}${box(268, 134, 12, 72, 3, ALU)}`);
    const mal = () => { at('#rr', { transform: `translate(${f1(x)} ${f1(y)})` }); at('#rs', { transform: `translate(${f1(x * .4)} ${f1((rein ? p : 1 - p) * 62)})` }); };
    finger(svg, { ab: () => { an = true; }, zug: (q, d) => { x += d[0] * .8; y += d[1] * .8; }, auf: () => { an = false; } }); mal();
    takt(svg, (dt, t) => {
      if (vorbei()) return false; knall -= dt; const r = Math.hypot(x, y); if (an || p > 0) { x += (x * zieht + Math.sin(t * 2.3) * 9 + Math.sin(t * 4.1) * 5) * dt; y += (y * zieht + Math.cos(t * 1.9) * 9) * dt; }
      if (Math.hypot(x, y) > LUFT) { if (knall <= 0) { f++; knall = 1; Ton.klong(); brumm(70); sag(magnet ? 'Klonk! Die Magnete haben ihn an den Ständer gerissen. Finger weg, neu zentrieren.' : 'Klonk! Er ist an den Wicklungen angestoßen.', 'rot'); p = Math.max(0, p - .12); } x *= .25; y *= .25; }
      if (an && r < 8) { p += dt / 4; if (Math.random() < dt * 3) Ton.wisch(); } fort(p); mal(); if (p < 1) return true; Ton.klack(); schluss(Math.min(3, f), f ? '' : rein ? 'Drin, ohne ein einziges Mal anzustoßen.' : 'Heraus, ohne ein einziges Mal anzustoßen.'); return false;
    });
  }

  // ---------- Handgriff: Lagegeber anlernen ----------
  function nullwinkel(o) {
    const CX = 108, CY = 118, SP = [0, 120, 240]; let i = 0, w = rnd(150, 210), hielt = 0, zuletzt = 9, wert = null;
    const svg = rahmen('nullwinkel', { titel: 'Lagegeber anlernen', text: 'Der Tester legt Strom auf eine Spule nach der anderen. Mal Kreise und dreh den Läufer dorthin. In der Nähe zieht ihn die Spule von selbst fest. Dann halt still.', ...o },
      `${grundbild('#4d5654')}${balken}${disc(CX, CY, 92, ALU)}${disc(CX, CY, 60, NACHT)}${SP.map((g, q) => `<g transform="rotate(${g} ${CX} ${CY})"><rect id="ns${q}" x="${CX - 19}" y="${CY - 88}" width="38" height="24" rx="6" fill="#8a5a36" stroke="${O}" stroke-width="1.600"/>${[-12, -4, 4, 12].map((q2) => L(`M${CX + q2} ${CY - 86}v20`, '#3a2414', 1.4, .6)).join('')}</g>`).join('')}<g id="nr">${disc(CX, CY, 50, STAHL)}${P(`M${CX - 17} ${CY - 46}Q${CX} ${CY - 54} ${CX + 17} ${CY - 46}L${CX + 9} ${CY - 18}H${CX - 9}Z`, RT)}${P(`M${CX - 17} ${CY + 46}Q${CX} ${CY + 54} ${CX + 17} ${CY + 46}L${CX + 9} ${CY + 18}H${CX - 9}Z`, '#2f6fa8')}${disc(CX, CY, 12, HELL)}${tx(CX, CY - 28, 'N', 16, '#fff')}${tx(CX, CY + 40, 'S', 16, '#fff')}</g>${tx(251, 48, '', 17, '#fff', 'middle', 'id="nt"')}${lcd(212, 60, 78, 36, 'nv', 23)}${tx(251, 116, 'meldet der Geber', 13, '#aebbb4')}${[0, 1, 2].map((q) => tx(251, 146 + q * 24, '', 17, GRUEN, 'middle', `id="nm${q}"`)).join('')}`);
    const wohin = () => ((SP[i] - w + 540) % 360) - 180, lampen = () => SP.forEach((_, q) => at(`#ns${q}`, { fill: q === i ? '#ffb04a' : '#8a5a36' }));
    finger(svg, kreisen((d) => { if (vorbei()) return; w = (w + d + 360) % 360; zuletzt = 0; if (Math.random() < .12) Ton.raste(); })); lampen();
    takt(svg, (dt) => {
      if (vorbei()) return false; const d = wohin(); zuletzt += dt; if (Math.abs(d) < 30) w = (w + Math.sign(d) * Math.min(Math.abs(d), dt * 130) + 360) % 360; const da = Math.abs(d) < 2 && zuletzt > .12; if (da && !hielt) { Ton.klack(); brumm(20); } hielt = da ? hielt + dt : 0; drehe('#nr', `rotate(${f1(w)} ${CX} ${CY})`); zeig('nv', `${Math.round((w + 73) % 360)}°`); zeig('nt', `Spule ${i + 1} von 3`); fort((i + Math.min(1, hielt / .8)) / 3);
      if (hielt < .8) return true; wert = Math.round((SP[i] + 73) % 360); zeig(`nm${i}`, `Spule ${i + 1}: ${wert}°`); Ton.pling(); hielt = 0; i++; if (i > 2) { i = 2; schluss(0, 'Drei Werte, immer 120 Grad auseinander. Jetzt weiß er, wo der Läufer steht.'); return false; } sag('Gespeichert. Die nächste Spule zieht.', 'gut'); lampen(); return true;
    });
  }

  /** Nabe von vorn mit ihrer Verzahnung, dahinein gehört die Antriebswelle */
  EAntrieb.nabenbild = () => `${grundbild('#aebbb4')}${disc(150, 110, 100, GUSS)}${rays(150, 110, 5, () => disc(0, -80, 8, '#59646a', 1.2))}${disc(150, 110, 62, STAHL)}${disc(150, 110, 48, '#59646a')}${rays(150, 110, 24, () => '<path d="M-3.500 -49L-2.500 -38H2.500L3.500 -49Z" fill="#c5ccd0" stroke="#23282b" stroke-width="1"/>')}${disc(150, 110, 37, NACHT)}`;
  /** Antriebswelle mit dem Gleithammer aus der Untersetzung ziehen: links das Gehäuse, rechts die Welle, das Gewicht schlägt nach außen */
  Griff.PRESSEN.wellenzug = {
    bild: () => `${grundbild('#aebbb4')}<g id="pp">${box(40, 101, 66, 18, 3, STAHL)}${L('M52 102v16M60 102v16M68 102v16', O, 1.2, .5)}${box(100, 84, 58, 52, 8, '#4b5558')}${P('M158 88L196 98V122L158 132Z', NACHT)}${L('M168 92v36M179 95v30', '#56636a', 1.6)}${box(196, 103, 130, 14, 3, STAHL)}${P('M104 74H122V146H104Z', '#3d5f7d')}${box(116, 142, 170, 9, 3, STAHL)}</g><g id="ph">${box(196, 130, 46, 34, 7, '#59646a')}${L('M208 134v26M230 134v26', '#c5ccd0', 2, .5)}</g>${P('M-20 40H70L92 62V158L70 184H-20Z', ALU)}${box(84, 82, 14, 56, 4, NACHT)}${L('M0 60H60M0 80H60M0 140H60M0 160H60', O, 1.4, .3)}`,
    mal: (p, v) => { drehe('#pp', `translate(${f1(p * 44)} 0)`); drehe('#ph', `translate(${f1(p * 44 + v * 34)} 0)`); },
  };

  Object.assign(Griff, { wallboxtest, typ2klingeln, stromzange, steckerwaerme, signalschleife, vorladung, geberkurve, antriebsohr, isozweig, spannungsfrei, notzug, hvstecker, rotorzug, nullwinkel });
})();
