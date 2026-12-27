/* Handspiele: Anlasser dreht, Motor läuft nicht.
   Prüfungen: startohr (zuhören), startuhr (Drehzahl am Tester), strombild (Strom beim Starten), signalbild (Kurbel- und Nockensignal), klemmenmess (Klemme 15), kerzentuch (Kerze abtupfen), spraystoss (Starthilfespray),
   nockenschau (durch den Öldeckel), otlineal (OT und Arretierung), fuehlervergleich (Temperaturen), tacholampen (Zündung ein), schluesseltausch (zweiter Schlüssel), ringohm (Lesespule), dieselglas (Diesel im Glas),
   spulenreihe (Spulen einzeln anstecken), mittelfunken (Funke an der Zündspule), schlauchweg (Schlauch der Abstelldose). Sie lesen ihre Werte aus Start.werte(j).
   Arbeiten: gebertausch (Temperaturgeber), knopfdruck (Crash-Schalter), chiplernen (Schlüssel anlernen), schaltschlitz (Zündanlassschalter).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, halten, finger, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, grundbild } = Griff, { box, disc, ring, P, L, gear } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, S = Start, GRUND = '#3a4346', KUNST = '#30373a', MATT = '#aebab2', SCHIRM = '#141b1d', BLAU = '#5b9bd0', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)';
  const ende = (f, t) => schluss(Math.min(3, f), t), nah = (p, x, y, r) => Math.hypot(p[0] - x, p[1] - y) < r, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), zufall = (l) => l[Math.floor(Math.random() * l.length)];
  /** Alles, was die Spiele über diesen Motor wissen müssen */
  const lage = (o) => { const d = S.werte(o.j), w = S.druck(d, o.c); return { d, c: o.c, geht: S.laeuft(o.j), s: S.schnitt(d, o.c), U: S.drehzahl(d, o.c), w, leer: Math.max(...w) > .5 ? w.map((x, i) => (x < .3 ? i + 1 : 0)).filter(Boolean) : [] }; };

  // ---------- Zündschloss und Anlasser ----------
  /** Zündschloss im Bild. Solange der Finger darauf liegt, steht der Schlüssel auf Start, sonst auf Zündung. Mit elv am Auto steckt er in einem Schlitz und wird hineingedrückt statt gedreht. */
  function schloss(x, y, c, aus = false) {
    let w = aus ? -48 : 0; const tief = c.elv;
    const mal = () => { $('#zs').innerHTML = tief ? `<g transform="translate(0 ${f1(-w * .375)})">${box(x - 13, y - 20, 26, 44, 7, '#23292c')}${box(x - 8, y + 11, 16, 7, 3, '#8d979b')}</g>${box(x - 37, y - 37, 74, 28, 8, '#4a5458')}${box(x - 17, y - 14, 34, 5, 2, '#14191b')}${tx(x, y - 44, w > 24 ? 'Start' : w < -24 ? 'Aus' : 'Zündung', 14, HELL)}` : `<g transform="rotate(${f1(w)} ${x} ${y})">${box(x - 8, y - 29, 16, 58, 7, '#23292c')}${disc(x, y - 19, 4, '#59646a', 1)}${L(`M${x - 3} ${y - 6}V${y + 21}`, '#59646a', 2)}</g>`; };
    return {
      bild: tief ? '<g id="zs"></g>' : `${disc(x, y, 37, '#4a5458')}${disc(x, y, 31, '#6b777b', 1.400)}${[-48, 0, 48].map((g) => `<g transform="rotate(${g} ${x} ${y})">${L(`M${x} ${y - 36}V${y - 32}`, HELL, 2.400)}</g>`).join('')}${tx(x + 9, y - 42, 'Zündung', 13, MATT, 'end')}${tx(x + 19, y - 40, 'Start', 13, MATT, 'start')}<g id="zs"></g>`, mal,
      trifft: (p) => nah(p, x, y, 42), stell(dt, wohin) { const z = { aus: -48, ein: 0, start: 48 }[wohin]; if (Math.abs(z - w) < .3) return; w += (z - w) * Math.min(1, dt * 16); mal(); },
    };
  }
  /** Der Anlasser dreht den Motor durch. Jeder Zylinder, der verdichtet, ist ein Stampfer, so laut wie seine Verdichtung. Verdichtet keiner, surrt er. Zurück kommt, wie laut es gerade ist. */
  function anlasser({ d, c, s, U }) {
    const folge = c.wankel ? [1, 1, 1, 1] : [...Motorbau.B(c).folge].map((n) => S.druck(d, c)[n - 1]), zeit = 60 / U * 2 / folge.length * 1.6; let t = zeit * .6, i = 0;
    return (dt) => {
      t += dt; if (s < .15) { if (t > .07) { t = 0; Ton.pfeif(205, .09, .02); } return .3; }
      if (t < zeit) return 0; t -= zeit; const laut = folge[i++ % folge.length]; if (laut > .05) Ton.pfeif(70 + laut * 16, .13, .015 + laut * .05); else Ton.pfeif(190, .1, .012); return laut;
    };
  }
  const brummen = () => Ton.pfeif(56, .08, .045);
  /** Laufband, auf dem man sieht, was man hört */
  function streifen(id, x, y, b) { const n = Math.floor(b / 5), l = Array(n).fill(0); return { bild: `${box(x, y - 20, b, 40, 6, '#182022')}<g id="${id}"></g>`, dazu(h) { l.shift(); l.push(h); $(`#${id}`).innerHTML = l.map((v, i) => `<rect x="${x + 2 + i * 5}" y="${f1(y - 1 - v * 15)}" width="3" height="${f1(2 + v * 30)}" rx="1.500" fill="${v > .72 ? GELB : '#8fa39a'}"/>`).join(''); } }; }
  const ZULANG = 'Länger als zehn Sekunden am Stück hält das kein Anlasser aus. Lass ihn auskühlen.';

  // ---------- Prüfung: dem Anlasser zuhören ----------
  function startohr(o) {
    const l = lage(o), { d, s, geht } = l, art = geht ? 'geht' : d.kurz ? 'kurz' : s < .15 ? 'surrt' : l.leer.length ? 'humpelt' : s < .7 ? 'matt' : 'kraft', dreht = anlasser(l), B = streifen('ss', 20, 192, 260), Z = schloss(58, 96, o.c);
    let an = false, lief = 0, laeuft = 0, zusammen = 0, am = 0, f = 0, tick = 0, laut = 0, hall = 0, w = 0, ritzel = 0, gewarnt = false, sperre = false;
    const svg = rahmen('startohr', { neu: 1, ...o, text: 'Leg den Finger auf den Schlüssel und halt ihn fest. Hör dem Anlasser zu, auf dem Streifen siehst du, was man hört.' },
      `${grundbild(GRUND)}<g id="sr">${gear(236, 90, 58, 46, STAHL, .3)}${wieder(6, (i) => `<g transform="rotate(${i * 60} 236 90)">${disc(236, 54, 7, '#59646a', 1.200)}</g>`)}</g><g id="sz">${gear(168, 90, 11, 10, '#c9d0d2', .3)}</g>${box(104, 66, 54, 48, 8, KUNST)}${box(108, 48, 40, 20, 7, '#59646a')}${L('M112 76H150M112 104H150', '#59646a', 2)}${tx(131, 94, 'Anlasser', 13, HELL)}${Z.bild}${tx(20, 166, 'Was man hört', 13, MATT, 'start')}${B.bild}`,
      `${wahl([['kraft', 'Stampft kräftig'], ['matt', 'Stampft matt']])}${wahl([['humpelt', 'Humpelt'], ['surrt', 'Surrt glatt durch']])}${wahl([['kurz', 'Läuft 2 Sekunden'], ['geht', 'Läuft']])}`); Z.mal();
    finger(svg, { ab: (p) => { if (vorbei() || !Z.trifft(p)) return; an = true; am = 0; sperre = laeuft > 0; }, auf: () => { if (an && am > .6 && d.k15 < 8 && !laeuft) { Ton.plopp(); Ton.hieb(); brumm(25); hall = .98; B.dazu(.98); B.dazu(.6); sag('Da war etwas, genau beim Loslassen.', 'gut'); } an = false; sperre = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; Z.stell(dt, an ? 'start' : 'ein'); const kurbelt = an && !sperre && !laeuft; ritzel += ((kurbelt ? 9 : 0) - ritzel) * Math.min(1, dt * 20); hall = Math.max(0, hall - dt * 5);
      if (kurbelt) {
        am += dt; zusammen += dt; const x = dreht(dt); if (x) hall = Math.max(hall, x); laut = Math.max(laut, x); w += dt * (s < .15 ? 420 : 300 - hall * 210);
        if (geht && am > 1.1) { laeuft = 99; lief = 1; sag('Er läuft.', 'gut'); } else if (d.kurz && am > .7) { laeuft = 2; lief = 1; }
        if (am > 9.5) { sperre = true; f++; Ton.nein(); sag(ZULANG, 'rot'); } if (art === 'surrt' && zusammen > 4 && !gewarnt) { gewarnt = true; f++; Ton.nein(); sag('Hör auf! Wenn nichts verdichtet, kann jede weitere Umdrehung etwas kaputt machen.', 'rot'); }
      } else if (laeuft) { laeuft -= dt; w += dt * 900; laut = .5 + Math.random() * .3; if (laeuft <= 0) { laeuft = 0; sperre = an; sag('Aus. Er ist einfach gestorben.'); } }
      tick += dt; if (tick > .055) { tick = 0; if (laeuft) brummen(); B.dazu(kurbelt || laeuft ? Math.max(.1, laut) : 0); laut = 0; }
      at('#sr', { transform: `rotate(${f1(w % 360)} 236 90)` }); at('#sz', { transform: `translate(${f1(ritzel - 9)} 0) rotate(${f1(kurbelt ? -w * 5 % 360 : 0)} 168 90)` }); return true;
    });
    waehlt((q) => { if (!lief && zusammen < 1.5) return falsch('Halt den Schlüssel ein bisschen länger, dann hörst du mehr.'); if (q !== art) { f++; return falsch('Hör noch einmal hin. Der Streifen zeigt jeden Takt.'); }
      ende(f, { kraft: d.k15 < 8 ? 'Kräftig und gleichmäßig. Und beim Loslassen ein Huster.' : 'Kräftig und gleichmäßig, ein Takt wie der andere.', matt: 'Gleichmäßig, aber schwach. Und zwar jeder Takt.', humpelt: 'Zwischen den Takten fehlen welche.', surrt: 'Kein Takt, kein Widerstand. Da drückt kein Kolben gegen etwas.', kurz: 'Zwei Sekunden läuft er, dann ist es still.', geht: 'Ein paar Takte, und er ist da.' }[art]); });
  }

  // ---------- Prüfung: Drehzahl am Tester ----------
  function startuhr(o) {
    const l = lage(o), { d, geht, U } = l, art = d.k15 < 8 || d.tot ? 'weg' : !d.signal ? 'null' : geht ? 'geht' : d.kurz ? 'kurz' : U > 270 ? 'schnell' : 'gut', dreht = anlasser(l), Z = schloss(50, 128, o.c), Y = (u) => 146 - Math.min(400, u) * .19, bahn = [];
    let an = false, am = 0, lang = 0, u = 0, f = 0, tick = 0, laeuft = 0, lief = 0, sperre = false;
    const svg = rahmen('startuhr', { neu: 1, ...o, text: 'Leg den Finger auf den Schlüssel und halt ihn drei Sekunden. Lies am Tester ab, wie schnell sich der Motor dabei dreht.' },
      `${grundbild(GRUND)}${L('M190 188Q196 214 150 226', NACHT, 7)}${box(98, 12, 194, 178, 14, '#c98a2b')}${box(108, 22, 174, 138, 6, SCHIRM)}${tx(118, 42, 'Motordrehzahl', 15, MATT, 'start')}<rect x="142" y="${f1(Y(250))}" width="132" height="${f1(Y(200) - Y(250))}" fill="${GRUEN}" opacity=".4"/>${[0, 200, 400].map((v) => L(`M142 ${f1(Y(v))}H274`, '#33413f', 1) + tx(137, f1(Y(v) + 4), v, 12, MATT, 'end')).join('')}<path id="ub" fill="none" stroke="${GELB}" stroke-width="3" stroke-linejoin="round"/>${tx(272, 62, '0', 22, HELL, 'end', 'id="uz"')}${tx(195, 180, 'Tester', 14, '#4a3212')}${Z.bild}`,
      `${wahl([['null', '0'], ['gut', '200–250'], ['schnell', 'Über 270']])}${wahl([['weg', 'Kein Kontakt'], ['kurz', 'Stirbt ab'], ['geht', 'Läuft']])}`); Z.mal();
    finger(svg, { ab: (p) => { if (vorbei() || !Z.trifft(p)) return; an = true; am = 0; sperre = laeuft > 0; }, auf: () => { an = false; sperre = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; Z.stell(dt, an ? 'start' : 'ein'); const kurbelt = an && !sperre && !laeuft; let soll = 0;
      if (kurbelt) { am += dt; lang = Math.max(lang, am); dreht(dt); soll = d.signal ? U : 0; if (geht && am > 1.2) { laeuft = 99; lief = 1; } else if (d.kurz && am > .7) { laeuft = 2; lief = 1; } if (am > 9.5) { sperre = true; f++; Ton.nein(); sag(ZULANG, 'rot'); } } else if (laeuft) { laeuft -= dt; soll = 940; if (laeuft <= 0) { laeuft = 0; sperre = an; } }
      u += (soll - u) * Math.min(1, dt * 7); tick += dt; if (tick > .07) { tick = 0; if (laeuft) brummen(); const zeigt = d.tot || (art === 'weg' && an) ? null : Math.max(0, u + (u > 40 ? Math.random() * 12 - 6 : 0)); bahn.push(zeigt); if (bahn.length > 53) bahn.shift(); let auf = false; at('#ub', { d: bahn.map((v, i) => { if (v === null) { auf = false; return ''; } const q = `${auf ? 'L' : 'M'}${f1(142 + i * 2.5)} ${f1(Y(v))}`; auf = true; return q; }).join('') || 'M0 0' }); zeig('uz', zeigt === null ? 'keine Verbindung' : zeigt < 20 ? '0' : Math.round(zeigt / 2) * 2, zeigt === null ? ROT : HELL); at('#uz', { 'font-size': zeigt === null ? 15 : 22 }); }
      return true;
    });
    waehlt((q) => { if (!lief && lang < 2) return falsch('Halt ihn länger. Die Zahl braucht einen Augenblick, bis sie stimmt.'); if (q !== art) { f++; return falsch('Schau noch einmal auf die Zahl, solange der Anlasser dreht.'); }
      ende(f, { null: 'Der Anlasser dreht, und das Steuergerät merkt nichts davon.', gut: 'Er sieht den Motor drehen, so schnell, wie es gehört.', schnell: 'Viel schneller als sonst. Da bremst zu wenig.', weg: d.tot ? 'Mit Anlasser und ohne: Das Motorsteuergerät antwortet nicht.' : 'Sobald der Anlasser dreht, ist die Verbindung weg.', kurz: 'Er kommt, und nach zwei Sekunden fällt die Zahl auf 0.', geht: 'Er springt an und läuft.' }[art]); });
  }

  // ---------- Prüfung: Strom beim Starten ----------
  function strombild(o) {
    const l = lage(o), { c, w, s } = l, folge = [...Motorbau.B(c).folge].map(Number), n = folge.length, N = n < 4 ? n * 2 : n === 4 ? 8 : n + 2, T = 256 / N, x0 = 22, k0 = 1 + Math.floor(Math.random() * (n - 1)), wer = (i) => folge[(i + k0) % n], mx = x0 + T * (n - k0 + .5), art = s < .15 ? 'keine' : l.leer.length ? 'fehlt' : s < .7 ? 'flach' : 'gleich', dreht = anlasser(l);
    const hoehe = (x) => 126 - 7 - Array.from({ length: N + 2 }, (_, i) => i - 1).reduce((a, i) => a + w[wer((i + n) % n) - 1] * 58 * Math.exp(-(((x - x0 - T * (i + .5)) / (T * .3)) ** 2)), 0) - Math.sin(x * .9) * 1.2;
    let an = false, bis = x0, v = T * (n - k0) * -.45 + T * 1.2, f = 0, passt = false; const fehlt = new Set();
    const svg = rahmen('strombild', { neu: 1, ...o, text: 'Halt „Starten“, bis die Kurve steht. Dann zieh den Zettel mit der Zündfolge so darunter, dass die 1 beim gelben Zeichen steht, und tipp auf jeden Berg, der fehlt.' },
      `${grundbild(GRUND)}${box(10, 10, 280, 128, 8, SCHIRM)}${wieder(6, (i) => L(`M${x0 + i * 51.2} 18V130`, '#26302f', 1))}${L('M22 61H278', GRUEN, 1.600).replace('/>', ' stroke-dasharray="5 5"/>')}${tx(276, 30, 'so hoch ist gesund', 13, GRUEN, 'end')}<path id="sk" fill="none" stroke="${GELB}" stroke-width="2.800" stroke-linejoin="round"/><g id="sm"></g>
        <clipPath id="sc"><rect x="12" y="150" width="276" height="40"/></clipPath>${box(10, 150, 280, 40, 4, '#ffe9a6')}<g id="sl" clip-path="url(#sc)"></g>${tx(150, 210, 'Zündfolge, zum Ziehen', 13, MATT)}`,
      `${reihe(taste('Starten<small>halten</small>'))}${wahl([['gleich', 'Alle gleich hoch'], ['flach', 'Alle gleich flach']])}${wahl([['keine', 'Keine Berge'], ['fehlt', 'Angetippte fehlen']])}`);
    const kurve = () => { let q = `M${x0} ${f1(hoehe(x0))}`; for (let x = x0 + 2; x <= bis; x += 2) q += `L${f1(x)} ${f1(hoehe(x))}`; at('#sk', { d: q }); };
    const zettel = () => { const r = n * T; v = ((v % r) + r) % r; const m = enge(T * .42, 7, 15); $('#sl').innerHTML = wieder(N + 2 * n + 2, (i) => { const k = i - n - 1, x = x0 + T * (k + .5) + v, z = folge[((k % n) + n) % n], weg = passt && fehlt.has(z); return x < 14 || x > 286 ? '' : `${weg ? disc(x, 170, m, ROT, 1.400) : ring(x, 170, m, 1.400, '#b3a05c')}${tx(x, 176, z, m > 10 ? 17 : 14, weg ? '#fff' : NACHT)}`; });
      $('#sm').innerHTML = bis < 270 ? '' : `<path d="M${f1(mx - 7)} 146l7 -11l7 11z" fill="${GELB}" stroke="${O}"/>${passt ? wieder(N, (i) => (fehlt.has(wer(i)) ? L(`M${f1(x0 + T * (i + .5) - 6)} 78l12 12m0 -12l-12 12`, ROT, 3.500) : '')) : ''}`; };
    kurve(); zettel(); halten($('#gk'), (dt) => { if (vorbei() || bis >= 278) return; an = true; dreht(dt); bis = Math.min(278, bis + dt * 118); kurve(); if (bis >= 278) { Ton.klick(); zettel(); sag('Die Kurve steht. Vergleich die Höhe mit der grünen Linie.', 'gut'); } }, () => { an = false; });
    let zieht = false, weit = 0; const rest = () => { const r = n * T, x = ((x0 + T * .5 + v - mx) % r + r) % r; return x > r / 2 ? x - r : x; };
    finger(svg, { ab: (p) => { weit = 0; zieht = !vorbei() && p[1] > 142; }, zug: (p, q) => { weit += Math.hypot(...q); if (!zieht || passt) return; v += q[0]; zettel(); }, auf: (p) => {
      if (vorbei()) return; if (zieht && !passt && weit > 5) { if (bis < 270) return; if (Math.abs(rest()) < Math.max(5, T * .3)) { v -= rest(); passt = true; Ton.raste(); brumm(15); sag('Die 1 steht richtig. Jetzt weißt du, welcher Berg zu welchem Zylinder gehört.', 'gut'); } zettel(); return; }
      if (weit < 8 && p[1] < 195 && bis >= 278) { if (!passt) return sag('Zuerst die 1 auf das gelbe Zeichen. Sonst weißt du nicht, wer hier fehlt.'); const i = Math.floor((p[0] - x0) / T); if (i < 0 || i >= N) return; const z = wer(i); if (fehlt.has(z)) fehlt.delete(z); else fehlt.add(z); Ton.klick(); zettel(); } } });
    waehlt((q) => { if (bis < 278) return falsch('Halt zuerst „Starten“, bis die Kurve ganz da ist.'); if (q === 'fehlt' && !passt) return falsch('Leg den Zettel richtig darunter und tipp auf die Berge, die fehlen.'); if (q !== art) { f++; return falsch(q === 'gleich' ? 'Vergleich die Berge mit der grünen Linie.' : 'Schau noch einmal auf die Kurve.'); }
      if (art === 'fehlt' && (fehlt.size !== l.leer.length || l.leer.some((z) => !fehlt.has(z)))) { f++; return falsch(fehlt.size ? 'Das sind nicht genau die, die fehlen.' : 'Tipp zuerst auf die Berge, die fehlen.'); }
      ende(f, { gleich: 'Ein Berg wie der andere. Alle verdichten.', flach: 'Alle gleich, aber alle zu flach.', keine: 'Eine Linie wie auf dem Meer. Hier verdichtet nichts.', fehlt: `Gefunden: ${l.leer.length > 1 ? 'Zylinder' : 'Der Zylinder'} ${Spiel.aufzaehlen(l.leer)}.` }[art]); });
  }

  // ---------- Prüfung: Kurbel- und Nockensignal ----------
  function signalbild(o) {
    const l = lage(o), { d } = l, art = d.k15 < 8 || d.tot ? 'beide' : !d.signal ? 'oben' : !d.nocke ? 'unten' : d.spaet ? 'spaet' : 'gut', dreht = anlasser(l), R = 128, phase = 30 + Math.random() * 40, NW = [[10, 58], [92, 112], [140, 188], [222, 242]];
    const kw = (y, h, p) => { let q = `M-300 ${y}`; for (let i = -3; i < 5; i++) for (let z = 0; z < 14; z++) { const x = p + i * R + z * 8; q += `H${f1(x)}V${y - h}H${f1(x + 4)}V${y}`; } return `${q}H600`; };
    const nw = (y, h, p) => { let q = `M-300 ${y}`; for (let i = -2; i < 3; i++) NW.forEach(([a, b]) => { q += `H${f1(p + i * 2 * R + a)}V${y - h}H${f1(p + i * 2 * R + b)}V${y}`; }); return `${q}H600`; };
    const flachKW = art === 'beide' || art === 'oben', flachNW = art === 'beide' || art === 'unten'; let v = phase + zufall([-1, 1]) * (26 + Math.random() * 22), bis = 0, f = 0, passt = false;
    const svg = rahmen('signalbild', { neu: 1, ...o, titel: 'Kurbel- und Nockensignal', text: 'Halt „Starten“, bis beide Linien da sind. Dann zieh das blaue Muster aus dem Handbuch so, dass oben die Lücken passen.' },
      `${grundbild(GRUND)}${box(10, 10, 280, 196, 8, SCHIRM)}<clipPath id="sg"><rect x="14" y="14" width="272" height="188"/></clipPath><clipPath id="sh"><rect id="sw" x="14" y="14" width="0" height="188"/></clipPath>${tx(20, 32, 'Kurbelwelle', 14, MATT, 'start')}${tx(20, 126, 'Nockenwelle', 14, MATT, 'start')}
        <g clip-path="url(#sg)"><g id="sb"><path d="${kw(100, 52, 0)}" fill="${BLAU}" opacity=".55"/><path d="${nw(190, 46, 0)}" fill="${BLAU}" opacity=".55"/></g></g>
        <g clip-path="url(#sh)"><path d="${flachKW ? 'M0 98H300' : kw(100, 46, phase)}" fill="none" stroke="${GELB}" stroke-width="2.400"/><path d="${flachNW ? 'M0 188H300' : nw(190, 40, phase + d.spaet / 360 * R)}" fill="none" stroke="${GELB}" stroke-width="2.800"/></g>`,
      `${reihe(taste('Starten<small>halten</small>'))}${wahl([['gut', 'Beide passen'], ['spaet', 'Verschoben']])}${wahl([['oben', 'Oben tot'], ['unten', 'Unten tot'], ['beide', 'Beide tot']])}`);
    const mal = () => at('#sb', { transform: `translate(${f1(v)} 0)`, opacity: bis ? 1 : .35 }); mal();
    halten($('#gk'), (dt) => { if (vorbei() || bis >= 272) return; dreht(dt); bis = Math.min(272, bis + dt * 130); at('#sw', { width: f1(bis) }); mal(); if (bis >= 272) { Ton.klick(); sag(flachKW ? 'Fertig aufgezeichnet.' : 'Fertig aufgezeichnet. Jetzt das blaue Muster auf die Lücke oben ziehen.', 'gut'); } }, () => {});
    finger(svg, { zug: (p, q) => { if (vorbei() || passt) return; v = enge(v + q[0], phase - 58, phase + 58); mal(); }, auf: () => { if (vorbei() || passt || bis < 272 || flachKW) return; if (Math.abs(v - phase) < 4.5) { v = phase; passt = true; Ton.raste(); brumm(15); mal(); sag('Oben liegen die Lücken aufeinander. Und unten?', 'gut'); } } });
    waehlt((q) => { if (bis < 272) return falsch('Zuerst aufzeichnen: „Starten“ halten.'); if (!flachKW && !passt) return falsch('Leg zuerst die Lücken oben genau aufeinander. Vorher kann man unten nichts vergleichen.'); if (q !== art) { f++; return falsch('Vergleich noch einmal, Linie für Linie.'); }
      ende(f, { gut: 'Oben und unten liegt alles aufeinander.', spaet: `Unten kommt alles zu spät, um ${d.spaet} Grad.`, oben: 'Von der Kurbelwelle kommt nichts.', unten: 'Von der Nockenwelle kommt nichts.', beide: 'Zwei Linien, und beide sind tot.' }[art]); });
  }

  // ---------- Prüfung: Klemme 15 ----------
  function klemmenmess(o) {
    const l = lage(o), { d } = l, art = d.schluss ? 'nie' : d.k15 < 8 ? 'weg' : 'da', dreht = anlasser(l), Z = schloss(232, 160, o.c), ROLLE = zufall([['Masse', 'Klemme 15', 'Signal'], ['Klemme 15', 'Signal', 'Masse'], ['Signal', 'Masse', 'Klemme 15']]), PX = [48, 86, 124], soll = ROLLE.indexOf('Klemme 15'), zeit = { ein: 0, start: 0 };
    let an = false, sp = [86, 176], halt = false, pin = -1, u = 0, f = 0, am = 0, sperre = false;
    const wert = () => (pin < 0 ? 0 : pin === soll ? (d.schluss ? 0 : an && !sperre ? d.k15 : 12.4) : ROLLE[pin] === 'Signal' ? (an && !sperre ? .2 + Math.random() * 1.4 : .1) : 0);
    const svg = rahmen('klemmenmess', { neu: 1, ...o, text: 'Zieh die rote Messspitze an die Klemme 15. Lies ab, was mit Zündung ein da ist, und dann, was beim Starten bleibt.' },
      `${grundbild(GRUND)}${box(14, 10, 148, 66, 4, '#ffe9a6')}${tx(22, 28, 'Laut Plan', 13, '#6d5a1e', 'start')}${ROLLE.map((r, i) => tx(22 + (i > 1 ? 66 : 0), i > 1 ? 28 : 47 + i * 18, `${i + 1} ${r}`, 15, NACHT, 'start')).join('')}${box(24, 88, 124, 50, 8, KUNST)}${PX.map((x, i) => box(x - 11, 98, 22, 30, 3, '#161b1d') + box(x - 5, 104, 10, 18, 1.5, '#c9a24a') + tx(x, 154, i + 1, 14, HELL)).join('')}
        ${box(178, 12, 110, 82, 10, '#c98a2b')}${box(186, 20, 94, 42, 5, '#cfdcc9')}${tx(272, 51, '0,0 V', 25, NACHT, 'end', 'id="kv"')}${tx(233, 82, 'Voltmeter', 14, '#4a3212')}${L('M196 94Q150 118 160 160', O, 4)}${Z.bild}<g id="kp"></g>`,
      `${wahl([['da', 'Beim Starten noch genug da']])}${wahl([['weg', 'Beim Starten weg'], ['nie', 'Gar nie da']])}`); Z.mal();
    const mal = () => { $('#kp').innerHTML = `${L(`M${f1(sp[0])} ${f1(sp[1] + 26)}Q${f1(sp[0] + 6)} 214 196 226`, O, 6)}${L(`M${f1(sp[0])} ${f1(sp[1] + 26)}Q${f1(sp[0] + 6)} 214 196 226`, ROT, 3.500)}${L(`M${f1(sp[0])} ${f1(sp[1])}V${f1(sp[1] + 8)}`, '#dfe5e7', 3)}${box(sp[0] - 6, sp[1] + 7, 12, 26, 4, ROT)}`; }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; if (Z.trifft(p)) { an = true; am = 0; sperre = false; } else halt = nah(p, sp[0], sp[1] + 16, 44); }, zug: (p, q) => { if (!halt) return; sp = [enge(sp[0] + q[0], 10, 180), enge(sp[1] + q[1], 96, 182)]; pin = -1; mal(); }, auf: () => { an = false; if (!halt) return; halt = false; const i = PX.findIndex((x) => nah(sp, x, 112, 17)); if (i >= 0) { pin = i; sp = [PX[i], 112]; Ton.klick(); mal(); if (i !== soll) sag(`Das ist Nummer ${i + 1}. Schau auf den Zettel, was dort hängt.`); else sag('Klemme 15. Mit Zündung ein steht die Zahl schon da.', 'gut'); } } });
    takt(svg, (dt) => { if (vorbei()) return false; Z.stell(dt, an ? 'start' : 'ein'); if (an && !sperre) { dreht(dt); am += dt; if (am > 9.5) { sperre = true; f++; Ton.nein(); sag(ZULANG, 'rot'); } } u += (wert() - u) * Math.min(1, dt * 9); zeig('kv', `${komma(Math.max(0, u), 1)} V`); if (pin === soll) zeit[an ? 'start' : 'ein'] += dt; return true; });
    waehlt((q) => { if (pin !== soll) return falsch(pin < 0 ? 'Die Messspitze hängt noch nirgends.' : 'Du misst an der falschen Klemme. Der Zettel sagt, welche Nummer es ist.'); if (zeit.start < .8) return falsch('Und beim Starten? Leg den Finger auf den Schlüssel und halt ihn.'); if (zeit.ein < .6) return falsch('Lass den Schlüssel los und lies ab, was mit Zündung ein da ist.'); if (q !== art) { f++; return falsch('Lies beide Werte noch einmal ab.'); }
      ende(f, { da: `12,4 V, und beim Starten noch immer ${komma(d.k15, 1)} V.`, weg: 'Kaum dreht der Anlasser, ist der Strom für alles andere weg.', nie: 'Hier kommt nie etwas an.' }[art]); });
  }

  // ---------- Prüfung: Kerze abtupfen ----------
  function kerzentuch(o) {
    const { d } = lage(o), art = d.kerze || 'braun', NASS = { nass: 1, tropf: 2 }[art] || 0, FARBE = { braun: '#a5683c', trocken: '#d9d6cc', nass: '#5a5148', tropf: '#3d3833' }[art]; let y = 62, x = 150, halt = false, t = 0, f = 0, fleck = 0, war = false, tropfen = [], tick = 0;
    const svg = rahmen('kerzentuch', { neu: 1, ...o, text: 'Zieh die Kerze mit dem Finger auf das Tuch, halt sie kurz darauf und heb sie wieder ab.' },
      `${grundbild(GRUND)}<path d="M-40 226V120H340V226Z" fill="#8a6a45"/>${L('M-40 120H340', '#5f4a30', 3)}${P('M4 224L50 132H250L296 224Z', '#f3f1ea')}${[146, 166, 192].map((y, i) => L(`M${43 - i * 11.5} ${y}H${257 + i * 11.5}`, '#d98a7e', 3 + i * 1.500, .55)).join('')}${[-3, -2, -1, 0, 1, 2, 3].map((i) => L(`M${150 + i * 28} 133L${150 + i * 41} 223`, '#d98a7e', 4, .5)).join('')}<g id="kf"></g><g id="kk"></g>`, `${wahl([['trocken', 'Kein Fleck, hell'], ['braun', 'Kein Fleck, braun']])}${wahl([['nass', 'Kleiner Fleck'], ['tropf', 'Tropfnass']])}`);
    const mal = () => {
      $('#kf').innerHTML = fleck > 1 ? `<ellipse cx="156" cy="178" rx="${f1(fleck)}" ry="${f1(fleck * .55)}" fill="#c9b98d" opacity=".9"/><ellipse cx="156" cy="178" rx="${f1(fleck * .62)}" ry="${f1(fleck * .34)}" fill="#b09a63" opacity=".8"/>` : war ? `<ellipse cx="156" cy="178" rx="5" ry="2.500" fill="${art === 'braun' ? '#cbb39b' : '#d8d5cb'}"/>` : '';
      $('#kk').innerHTML = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(8)">${box(-7, -62, 14, 14, 3, '#c9cfd1')}${box(-12, -50, 24, 34, 6, '#f1f0ea')}${L('M-8 -40H8M-8 -33H8M-8 -26H8', '#c7c4b8', 1.600)}${box(-19, -18, 38, 16, 3, STAHL)}${L('M-7 -18V-2M7 -18V-2', '#7f8a8e', 1.200)}${box(-13, -2, 26, 34, 2, '#b7bfc1')}${wieder(6, (i) => L(`M-13 ${3 + i * 5}L13 ${1 + i * 5}`, '#7f8a8e', 1.600))}${box(-6, 32, 12, 9, 2, FARBE)}${L('M0 41V45', '#8d979b', 3)}${L('M10 32V49H0', '#9aa4a7', 4)}${NASS ? `<path d="M-10 6q3 8 0 14M8 14q4 7 1 12" stroke="#fff" stroke-width="2" opacity=".75" fill="none" stroke-linecap="round"/>` : ''}${NASS > 1 ? disc(1, 50, 3.4, '#cdb877', 1) : ''}</g>${tropfen.map(([a, b]) => `<ellipse cx="${f1(a)}" cy="${f1(b)}" rx="2.600" ry="4" fill="#cdb877" stroke="${O}" stroke-width=".8"/>`).join('')}`;
    }; mal();
    finger(svg, { ab: (p) => { halt = !vorbei() && nah(p, x, y, 62); }, zug: (p, q) => { if (!halt || vorbei()) return; x = enge(x + q[0], 60, 240); y = enge(y + q[1], 62, 128); mal(); }, auf: () => { halt = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; let neu = false; const drauf = y > 116;
      if (drauf) { t += dt; if (NASS) { fleck = Math.min(NASS > 1 ? 44 : 17, fleck + dt * (NASS > 1 ? 42 : 17)); neu = true; } if (!war && t > .7) { war = true; Ton.wisch(); brumm(10); sag('Heb sie wieder ab und schau dir Tuch und Kerze an.', 'gut'); neu = true; } }
      if (NASS > 1 && !drauf) { tick += dt; if (tick > .55) { tick = 0; tropfen.push([x - 6, y + 52]); } } if (tropfen.length) { tropfen = tropfen.map(([a, b]) => [a, b + dt * 150]).filter(([, b]) => { if (b > 176) { Ton.plopp(); return false; } return true; }); neu = true; }
      if (neu) mal(); return true;
    });
    waehlt((q) => { if (!war) return falsch('Tupf sie zuerst auf das Tuch und bleib einen Augenblick darauf.'); if (y > 108) return falsch('Heb sie ab, sonst siehst du den Fleck nicht.'); if (q !== art) { f++; return falsch('Schau auf das Tuch und auf die Spitze der Kerze.'); }
      ende(f, { trocken: 'Kein Fleck, kein Geruch. Hier ist nie Benzin angekommen.', braun: 'Rehbraun und trocken. So schaut eine gesunde Kerze aus.', nass: 'Ein kleiner Fleck, und es riecht nach Benzin.', tropf: 'Das Tuch saugt sich voll. Hier war viel zu viel Benzin.' }[art]); });
  }

  /** Zwei Zeilen mit dem Ergebnis von zwei Startversuchen, zum Vergleichen */
  const versuche = (x, y, id, [a, b]) => `${box(x, y, 172, 50, 6, SCHIRM)}${tx(x + 8, y + 20, a, 14, MATT, 'start')}${tx(x + 8, y + 40, b, 14, MATT, 'start')}${tx(x + 164, y + 20, '?', 15, HELL, 'end', `id="${id}1"`)}${tx(x + 164, y + 40, '?', 15, HELL, 'end', `id="${id}2"`)}`;
  /** Ein Startversuch. wie: 'geht' er läuft, 'kurz' zwei Sekunden, 'nichts'. fertig(Text) kommt, sobald man es weiß. */
  function versuch(l, wie, fertig) {
    const dreht = anlasser(l); let t = 0, aus = false, tick = 0;
    return (dt) => { if (aus) return 0; t += dt; const los = wie === 'nichts' ? 9 : .9; if (t < los) { dreht(dt); if (wie === 'nichts' && t > 2) { aus = true; fertig('kein Huster'); } return 1; }
      tick += dt; if (tick > .06) { tick = 0; brummen(); } if (t > los + (wie === 'kurz' ? 2 : 1.3)) { aus = true; fertig(wie === 'kurz' ? 'läuft 2 s' : 'läuft'); } return 2; };
  }

  // ---------- Prüfung: Starthilfespray ----------
  function spraystoss(o) {
    const l = lage(o), { d, geht } = l, art = !geht && d.spray ? 'besser' : 'gleich', Z = schloss(48, 164, o.c); let an = false, spruehen = false, menge = 0, f = 0, versucht = null, erg = ['', ''], teil = 0, tick = 0, neb = [], r = 0;
    const svg = rahmen('spraystoss', { neu: 1, ...o, text: 'Zuerst ohne Spray: Leg den Finger auf den Schlüssel und halt ihn. Danach drück kurz auf die Dose, bis der Balken grün ist, und starte noch einmal.' },
      `${grundbild(GRUND)}${versuche(8, 10, 'sv', ['Ohne Spray', 'Mit Spray'])}${disc(212, 100, 40, ALU)}${disc(212, 100, 32, '#1b2023')}<g transform="rotate(-24 212 100)">${box(182, 97, 60, 6, 3, '#c9a24a')}</g>${tx(212, 156, 'Ansaugung', 13, MATT)}${tx(150, 180, 'Menge', 13, MATT)}${box(112, 186, 78, 14, 7, '#1f2729')}<rect x="136" y="186" width="26" height="14" fill="${GRUEN}"/><rect id="sm" x="112" y="189" width="0" height="8" fill="${GELB}"/>
        <g id="sn"></g><g>${box(252, 126, 38, 90, 6, '#3d5f7d')}${box(252, 150, 38, 30, 0, '#e3e7dc')}${tx(271, 163, 'START', 11, NACHT)}${tx(271, 175, 'HILFE', 11, NACHT)}${box(258, 114, 26, 14, 3, '#d8dcd6')}${box(262, 100, 18, 14, 4, ROT)}${L('M262 107L240 102', O, 5)}${L('M262 107L240 102', '#dfe5e7', 2.600)}</g>${Z.bild}`, wahl([['besser', 'Nur mit Spray'], ['gleich', 'Beide Male gleich']])); Z.mal();
    const start = () => { if (teil > 1 || versucht) return; if (teil === 1 && !erg[1] && menge < 24) return; const i = teil, mit = i === 1; versucht = versuch(l, geht ? 'geht' : d.kurz || (mit && d.spray) ? 'kurz' : 'nichts', (t) => { erg[i] = t; versucht = null; teil = i + 1; zeig(`sv${i + 1}`, t, t === 'läuft' ? GRUEN : GELB); Ton.klick(); an = false; sag(i ? 'Beide Versuche stehen da. Hat das Spray etwas geändert?' : 'Und jetzt ein kurzer Stoß aus der Dose.', 'gut'); }); };
    finger(svg, { ab: (p) => { if (vorbei()) return; if (Z.trifft(p)) { an = true; if (teil === 1 && menge < 24) { an = false; return sag('Zuerst sprühen, dann starten.'); } start(); } else if (nah(p, 271, 118, 32) || (p[0] > 246 && p[1] > 90)) { if (teil === 0) return sag('Zuerst ohne Spray. Sonst weißt du später nicht, was es gebracht hat.'); if (teil === 1 && !versucht) spruehen = true; } }, auf: () => { an = false; spruehen = false; if (versucht) versucht = null; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; Z.stell(dt, an ? 'start' : 'ein'); if (versucht && an) versucht(dt);
      if (spruehen) { menge += dt * 46; tick += dt; if (tick > .05) { tick = 0; Ton.pfff(); neb.push([238, 102, Math.random() * 2 - 1, 0]); } if (menge > 66) { spruehen = false; menge = 0; f++; Ton.schlag(); brumm(60); r = 1; sag('Viel zu viel. Es knallt in der Ansaugung. Ein kurzer Stoß genügt.', 'rot'); } }
      if (r > 0) r = Math.max(0, r - dt * 2.2); at('#sm', { width: f1(enge(menge, 0, 78)) }); neb = neb.map(([x, y, q, a]) => [x - dt * 90, y + q * dt * 30, q, a + dt]).filter(([, , , a]) => a < .5);
      $('#sn').innerHTML = neb.map(([x, y, , a]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(3 + a * 16)}" fill="#e8eef0" opacity="${f1(.5 - a)}"/>`).join('') + (r ? `<circle cx="212" cy="100" r="${f1(20 + (1 - r) * 30)}" fill="#f2a03a" opacity="${f1(r)}"/>` : ''); return true;
    });
    waehlt((q) => { if (teil < 2) return falsch(teil ? 'Jetzt noch einmal, mit Spray.' : 'Starte zuerst einmal ohne Spray.'); if (q !== art) { f++; return falsch('Vergleich die beiden Zeilen.'); } ende(f, art === 'besser' ? 'Mit Spray läuft er, bis es verbrannt ist. Zünden kann er also.' : geht ? 'Er springt an, mit und ohne.' : 'Das Spray ändert nichts.'); });
  }

  // ---------- Prüfung: durch den Öldeckel ----------
  function nockenschau(o) {
    const l = lage(o), { d } = l, art = d.nocke ? 'dreht' : 'steht', dreht = anlasser(l), Z = schloss(50, 158, o.c); let an = false, w = 20 + Math.random() * 100, k = 0, zusammen = 0, f = 0, spritz = [], warn = false;
    const svg = rahmen('nockenschau', { neu: 1, ...o, text: 'Der Öldeckel ist herunten. Leg den Finger auf den Schlüssel, halt ihn kurz und schau durch die Öffnung auf den Nocken.' },
      `${grundbild('#59656a')}${P('M96 -10H320V152H112Q96 152 96 136Z', '#747f82', 2)}${L('M108 12H312M108 136H312', '#8d979a', 2)}${disc(186, 74, 64, ALU)}${disc(186, 74, 54, '#191d1f')}<clipPath id="no"><circle cx="186" cy="74" r="53"/></clipPath><g clip-path="url(#no)" id="nn"></g>${ring(186, 74, 59, 3, '#5d686b')}${disc(252, 184, 27, '#2a2f32')}<g id="nk"></g>${tx(214, 214, 'Kurbelwelle', 13, HELL, 'end')}<g id="ns"></g>${Z.bild}`, wahl([['dreht', 'Dreht sich mit'], ['steht', 'Rührt sich nicht']])); Z.mal();
    const mal = () => { const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180), hoch = 19 + 17 * Math.max(0, c) ** 1.4, tief = 19 + 17 * Math.max(0, -c) ** 1.4;
      $('#nn').innerHTML = `${box(120, 62, 132, 24, 3, '#9aa5a8')}${L('M122 68H250', '#e8eeef', 2, .6)}${box(164, 74 - hoch, 44, hoch + tief, 7, STAHL)}${s > -.2 ? L(`M168 ${f1(74 - c * 21)}H204`, '#eef3f3', 3.500, .75) : ''}${L(`M168 ${f1(74 + c * 12)}H204`, '#6b767a', 1.600, .7)}${box(140, 50, 12, 48, 3, '#c9a24a')}`;
      $('#nk').innerHTML = `<g transform="rotate(${f1(k % 360)} 252 184)">${wieder(5, (i) => `<g transform="rotate(${i * 72} 252 184)">${disc(252, 169, 5, '#59656a', 1)}</g>`)}${L('M252 184V160', GELB, 4)}</g>`; }; mal();
    finger(svg, { ab: (p) => { if (!vorbei() && Z.trifft(p)) an = true; }, auf: () => { an = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; Z.stell(dt, an ? 'start' : 'ein'); if (an) { dreht(dt); zusammen += dt; k += dt * l.U * .9; if (d.nocke) w += dt * l.U * .45; if (zusammen > 1.8 && !warn) { warn = true; sag('Genug gesehen? Was macht der Nocken?', 'gut'); }
      if (d.nocke && zusammen > 4.5 && !spritz.length) { f++; Ton.plopp(); spritz = wieder(9, () => `<ellipse cx="${f1(rnd(110, 290))}" cy="${f1(rnd(10, 190))}" rx="${f1(rnd(3, 8))}" ry="${f1(rnd(3, 6))}" fill="#a0702a" stroke="${O}" stroke-width=".8"/>`); $('#ns').innerHTML = spritz; sag('Länger spritzt nur Öl heraus. Du hast es ja schon gesehen.', 'rot'); } mal(); } return true; });
    waehlt((q) => { if (zusammen < 1.2) return falsch('Starte zuerst und schau ein, zwei Sekunden hinein.'); if (q !== art) { f++; return falsch('Schau auf den Nocken und auf den gelben Strich an der Kurbelwelle.'); } ende(f, art === 'dreht' ? 'Der Nocken dreht sich mit, halb so schnell wie die Kurbelwelle.' : 'Unten dreht es sich, oben steht alles still.'); });
  }

  // ---------- Prüfung: OT und Arretierung ----------
  function otlineal(o) {
    const { d } = lage(o), art = d.spaet ? 'nicht' : 'passt'; let w = -(48 + Math.random() * 30), by = 44, halt = false, f = 0, probiert = false, drin = false, dreht = false, war = 0;
    const NX = [186, 252], NY = 128, schlitz = () => (w - d.spaet) / 2;
    const svg = rahmen('otlineal', { neu: 1, ...o, text: 'Mal Kreise auf der Kurbelwelle, bis der Zeiger auf 0 steht. Dann ist Kolben 1 ganz oben. Danach zieh die Arretierung auf die beiden Nockenwellen herunter.' },
      `${grundbild(GRUND)}${disc(66, 62, 46, '#f4f3ec')}${ring(66, 62, 46, 5, '#59646a')}${wieder(20, (i) => `<g transform="rotate(${i * 18} 66 62)">${L(`M66 21V${i % 5 ? 26 : 30}`, NACHT, i % 5 ? 1.400 : 2.600)}</g>`)}${tx(66, 44, '0', 15, NACHT)}${tx(66, 90, 'Kolben 1', 13, '#59646a')}<g id="oz"></g>${disc(66, 164, 38, '#2a2f32')}<g id="ok"></g>${tx(118, 210, 'Kurbelwelle', 13, MATT, 'start')}${box(148, 92, 146, 74, 8, ALU)}${tx(220, 186, 'Nockenwellen', 13, MATT)}<g id="on"></g><g id="ob"></g>`, wahl([['passt', 'Fällt hinein'], ['nicht', 'Geht nicht hinein']]));
    const mal = () => { const h = 45 * (1 - Math.cos(w * Math.PI / 180));
      $('#oz').innerHTML = `<g transform="rotate(${f1(-h * 300)} 66 62)">${L('M66 74V26', ROT, 2.800)}</g>${disc(66, 62, 4.500, NACHT)}`;
      $('#ok').innerHTML = `<g transform="rotate(${f1(w)} 66 164)">${wieder(6, (i) => `<g transform="rotate(${i * 60} 66 164)">${disc(66, 139, 4.500, '#59646a', 1)}</g>`)}${P('M66 128l-6 -10h12z', GELB, 1)}</g><path d="M66 126l-5 -9h10z" fill="${ROT}" stroke="${O}" transform="translate(0 -4)"/>${P('M54 157l12 -7l12 7v14l-12 7l-12 -7z', STAHL)}`;
      $('#on').innerHTML = NX.map((x) => `${disc(x, NY, 25, STAHL)}${disc(x, NY, 17, '#aab4b7', 1.200)}<g transform="rotate(${f1(schlitz())} ${x} ${NY})"><rect x="${x - 25}" y="${NY - 3.500}" width="50" height="7" fill="#23282b"/></g>`).join('');
      $('#ob').innerHTML = `<g transform="translate(0 ${f1(by)})">${box(150, -20, 138, 15, 4, '#c23a2d')}${NX.map((x) => box(x - 24, -7, 48, drin ? 5 : 8, 1.5, '#dfe5e7')).join('')}${tx(219, -9, 'Arretierung', 12, '#fff')}</g>`; }; mal();
    const K = kreisen((g) => { if (vorbei()) return; if (drin) { return sag('Die Arretierung steckt. Zieh sie erst wieder heraus.'); } w = enge(w + g * .32, -100, 100); if (Math.floor(w / 6) !== war) { war = Math.floor(w / 6); Ton.raste(); } mal(); });
    finger(svg, { ab: (p) => { if (vorbei()) return; halt = p[0] > 138 && Math.abs(p[1] - by + 12) < 34; dreht = !halt && nah(p, 66, 164, 60); if (dreht) K.ab(p); }, zug: (p, q) => { if (dreht) K.zug(p); else if (halt) { by = enge(by + q[1], 40, 128); if (drin && by < 112) drin = false; if (!drin && by > 108) { if (Math.abs(schlitz()) < 1.7) { by = 128; if (!drin) { drin = true; Ton.klack(); brumm(20); } } else { by = 108; } } mal(); } }, auf: () => {
      if (halt && by >= 106) { const oben = Math.abs(w) < 2.6; if (oben) probiert = true; if (!drin) { Ton.tack(); sag(oben ? 'Kolben 1 steht oben, und sie liegt nur auf.' : 'Sie liegt nur auf. Steht der Kolben denn schon ganz oben?'); } else sag(oben ? 'Sie sitzt in beiden Wellen.' : 'Sie sitzt. Aber wo steht der Kolben?', oben ? 'gut' : ''); } halt = dreht = false; } });
    waehlt((q) => { if (!probiert) return falsch(Math.abs(w) < 2.6 ? 'Zieh die Arretierung ganz herunter.' : 'Der Zeiger muss auf 0 stehen, erst dann gilt es.'); if (q !== art) { f++; return falsch('Kolben 1 ganz oben, und dann noch einmal probieren.'); } ende(f, art === 'passt' ? 'Kolben oben, und sie fällt von selbst hinein.' : `Der Kolben steht oben, und die Schlitze stehen ${Math.round(d.spaet / 2)} Grad schief.`); });
  }

  // ---------- Prüfung: Temperaturen vergleichen ----------
  function fuehlervergleich(o) {
    const { d } = lage(o), L0 = d.luft ?? S.LUFT, w = d.wasser ?? L0 + 1, luegt = !d.tot && Math.abs(w - L0) > 6, G = (v) => `${v < 0 ? '−' : ''}${Math.abs(v)} °C`; let da = 0, f = 0, t = 0;
    const REIHE = [['wasser', 'Kühlwasser', G(w)], ['luft', 'Ansaugluft', G(L0)], ['aussen', 'Außenluft', G(L0)], ['volt', 'Bordspannung', '12,5 V'], ['gas', 'Gaspedal', '0 %']].map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, [k, n, v]]) => [k, n, d.tot ? '– – –' : v]);
    const svg = rahmen('fuehlervergleich', { neu: 1, ...o, text: 'Das Auto ist die ganze Nacht gestanden, nur die Zündung ist ein. Tipp auf die Zeile, die nicht stimmen kann.' },
      `${grundbild(GRUND)}${box(20, 8, 260, 206, 14, '#c98a2b')}${box(32, 20, 236, 182, 6, SCHIRM)}<g id="fz"></g>`, wahl([['passt', 'Alle Werte passen'], ['leer', 'Es kommt keiner']]));
    const mal = () => { $('#fz').innerHTML = REIHE.map(([, n, v], i) => `<rect x="36" y="${24 + i * 35}" width="228" height="32" rx="5" fill="${i % 2 ? '#1c2629' : '#202c30'}"/>${tx(46, 46 + i * 35, n, 16, MATT, 'start')}${tx(256, 46 + i * 35, i < da ? v : '…', 18, HELL, 'end')}`).join(''); }; mal();
    takt(svg, (dt) => { if (vorbei()) return false; t += dt; if (da < REIHE.length && t > .35) { t = 0; da++; Ton.raste(); mal(); } return true; });
    finger(svg, { auf: (p) => { if (vorbei()) return; const i = Math.floor((p[1] - 24) / 35); if (p[0] < 32 || p[0] > 268 || i < 0 || i >= REIHE.length) return; if (da < REIHE.length) return sag('Wart, bis alle Zeilen da sind.'); if (d.tot) { f++; return falsch('Da steht nichts, was man vergleichen könnte.'); } if (luegt && REIHE[i][0] === 'wasser') return ende(f, `${G(w)}? Die Luft hat ${G(L0)}. Einer der beiden lügt.`); f++; falsch(/volt|gas/.test(REIHE[i][0]) ? 'Das passt, wenn der Motor steht.' : 'Vergleich ihn mit den anderen Temperaturen.'); } });
    waehlt((q) => { if (da < REIHE.length) return falsch('Wart, bis alle Zeilen da sind.'); if ((q === 'leer') !== !!d.tot) { f++; return falsch(d.tot ? 'Hinter keinem einzigen Namen steht eine Zahl.' : 'Doch, hinter jeder Zeile steht etwas.'); } if (d.tot) return ende(f, 'Der Tester ist angesteckt, aber das Motorsteuergerät antwortet nicht.'); if (luegt) { f++; return falsch('Nach einer Nacht im Stehen ist alles gleich warm. Wirklich alles?'); } ende(f, 'Alles gleich warm, so gehört es nach einer Nacht.'); });
  }

  // ---------- Prüfung: Lampen bei Zündung ein ----------
  const LAMPE = {
    akku: (c) => `${L('M-13 -7H13V9H-13ZM-8 -7V-11M8 -7V-11', c, 2.600)}${L('M-9 1H-3M3 1H9M6 -2V4', c, 2.200)}`,
    oel: (c) => `${L('M-15 -3L-9 -6V6H7L15 -5L6 -1V-5H-9', c, 2.600)}${L('M14 4V7', c, 2.800)}`,
    motor: (c) => L('M-13 -4H-8V-8H2V-5H7L10 -2H13V7H9L6 9H-6L-9 5H-13Z', c, 2.600),
    key: (c) => `${ring(-8, 0, 6, 2.800, c)}${L('M-2 0H14M9 0V6M14 0V5', c, 2.800)}`,
    abs: (c) => `${ring(0, 0, 13, 2.400, c)}${tx(0, 5, 'ABS', 12, c)}`,
    bremse: (c) => `${ring(0, 0, 11, 2.400, c)}${tx(0, 7, '!', 19, c)}${L('M-14 -9Q-19 0 -14 9M14 -9Q19 0 14 9', c, 2.400)}`,
  };
  function tacholampen(o) {
    const { d } = lage(o), art = d.lampe ? 'key' : 'passt', X = { akku: [32, 152, ROT], oel: [80, 152, ROT], motor: [128, 152, GELB], bremse: [176, 152, ROT], abs: [80, 194, GELB], key: [128, 194, d.lampe ? ROT : GELB] }, Z = schloss(252, 172, o.c, true); let an = false, t = 0, f = 0;
    const uhr = (x, n, z) => `${disc(x, 72, 50, '#14191b')}${ring(x, 72, 50, 3, '#6b777b')}${wieder(9, (i) => `<g transform="rotate(${-120 + i * 30} ${x} 72)">${L(`M${x} 28V36`, HELL, 2)}</g>`)}<g transform="rotate(-120 ${x} 72)">${L(`M${x} 80V36`, ROT, 3)}</g>${disc(x, 72, 5, '#59646a')}${tx(x, 104, n, 12, MATT)}`;
    const svg = rahmen('tacholampen', { neu: 1, ...o, text: 'Tipp auf den Schlüssel, dann ist die Zündung ein. Schau den Lampen ein paar Sekunden zu. Tut eine nicht, was sie soll, tipp darauf.' },
      `${grundbild('#23292c')}${uhr(74, 'km/h')}${uhr(188, 'U/min')}<g id="tl"></g>${Z.bild}`, wahl([['passt', 'Alle tun, was sie sollen']])); Z.mal();
    const mal = () => { $('#tl').innerHTML = Object.entries(X).map(([k, [x, y, c]]) => { const hell = an && (/akku|oel|motor|bremse/.test(k) || (k === 'abs' ? t < 1.7 : d.lampe ? t < .9 || t % .6 < .32 : t < 2.4)); return `<g transform="translate(${x} ${y})">${hell ? `<circle r="19" fill="${c}" opacity=".22"/>` : ''}${LAMPE[k](hell ? c : '#3b454a')}</g>`; }).join(''); }; mal();
    finger(svg, { auf: (p) => { if (vorbei()) return; if (Z.trifft(p) && !an) { an = true; t = 0; Ton.klick(); return; } if (!an) return sag('Zuerst die Zündung ein.'); const k = Object.keys(X).find((q) => nah(p, X[q][0], X[q][1], 18)); if (!k) return; if (t < 3.4) return sag('Schau noch ein bisschen zu. Manche gehen erst nach ein paar Sekunden aus.'); if (k === art) return ende(f, 'Der kleine Schlüssel hört nicht auf zu blinken.'); f++; falsch({ akku: 'Die leuchtet immer, solange der Motor steht. Es wird ja noch kein Strom gemacht.', oel: 'Die leuchtet immer, solange der Motor steht. Es gibt ja noch keinen Öldruck.', motor: 'Die geht erst aus, wenn der Motor läuft.', bremse: 'Die Handbremse ist angezogen, darum leuchtet sie.', abs: 'Die geht nach kurzer Zeit aus, so soll es sein.', key: 'Der geht nach zwei Sekunden aus, so soll es sein.' }[k]); } });
    takt(svg, (dt) => { if (vorbei()) return false; Z.stell(dt, an ? 'ein' : 'aus'); if (an) { t += dt; if (d.lampe && t > .9 && Math.floor(t / .6) !== Math.floor((t - dt) / .6)) Ton.raste(); mal(); } return true; });
    waehlt(() => { if (!an || t < 3.4) return falsch(an ? 'Schau noch ein bisschen zu.' : 'Tipp zuerst auf den Schlüssel.'); if (art === 'key') { f++; return falsch('Eine davon blinkt noch immer.'); } ende(f, 'Batterie und Öldruck bleiben an, bis der Motor läuft. Der Rest ist ausgegangen.'); });
  }

  // ---------- Prüfung: am Schlüssel wackeln ----------
  /* Zündung ein, Motor steht. Der Anhänger zieht am Schlüssel. Bei einem Wackelkontakt werden alle Lampen zugleich finster, sobald man ihn nach unten drückt. */
  function schluesselwackel(o) {
    const { d } = lage(o), art = d.wackel ? 'finster' : 'ruhig', SX = 78, SY = 100, LAMPEN = [['akku', 180, 76, ROT], ['oel', 246, 76, ROT], ['motor', 180, 132, GELB], ['bremse', 246, 132, ROT]], WEGE = { oben: [0, -1], rechts: [1, 0], unten: [0, 1], links: [-1, 0] }, da = {}; let x = 0, y = 0, zieht = false, f = 0, hell = true, sah = 0;
    const svg = rahmen('schluesselwackel', { neu: 1, ...o, text: 'Die Zündung ist ein. Drück den Schlüssel mit dem Finger nach oben, unten, links und rechts und schau dabei auf die Lampen.' },
      `${grundbild('#23292c')}${box(146, 42, 134, 124, 14, '#14191b')}<g id="wl"></g>${disc(SX, SY, 50, '#4a5458')}${disc(SX, SY, 40, '#6b777b', 1.400)}<g id="wd"></g><g id="wk"></g>`, `${wahl([['ruhig', 'Alle leuchten ruhig']])}${wahl([['finster', 'Alle finster'], ['eine', 'Nur eine aus']])}`);
    const mal = () => {
      $('#wl').innerHTML = LAMPEN.map(([k, lx, ly, c]) => `<g transform="translate(${lx} ${ly})">${hell ? `<circle r="21" fill="${c}" opacity=".22"/>` : ''}${LAMPE[k](hell ? c : '#3b454a')}</g>`).join('');
      $('#wd').innerHTML = Object.entries(WEGE).map(([k, [a, b]]) => disc(SX + a * 45, SY + b * 45, 4, da[k] ? GRUEN : '#8d979b', 1)).join('');
      const px = SX + x, py = SY + y; $('#wk').innerHTML = `${L(`M${SX} ${SY}L${f1(px)} ${f1(py)}`, O, 13)}${L(`M${SX} ${SY}L${f1(px + .01)} ${f1(py)}`, '#c6ced1', 9)}<g transform="translate(${f1(px)} ${f1(py)})">${box(-11, -24, 22, 44, 8, '#23292c')}${disc(0, 13, 4, '#59646a', 1)}${ring(0, 23, 9, 2, '#aeb8bc')}<g transform="rotate(${f1(-x * .8)} 0 30)">${L('M0 32V46', '#aeb8bc', 2.500)}${P('M0 44l18 14l-7 24h-22l-7 -24z', '#5b9bd0')}${disc(-5, 62, 2.500, NACHT, 0)}${disc(5, 62, 2.500, NACHT, 0)}${L('M-6 70q6 6 12 0', NACHT, 2)}</g></g>`;
    }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; zieht = nah(p, SX + x, SY + y, 40); if (!zieht) sag('Fass den Schlüssel an.'); }, zug: (p, q) => { if (!zieht) return; const nx = x + q[0], ny = y + q[1], l = Math.hypot(nx, ny), k = l > 24 ? 24 / l : 1; x = nx * k; y = ny * k; }, auf: () => { zieht = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!zieht) { const z = Math.min(1, dt * 14); x -= x * z; y -= y * z; }
      Object.entries(WEGE).forEach(([k, [a, b]]) => { if (!da[k] && x * a + y * b > 17) { da[k] = 1; Ton.raste(); } });
      const war = hell; hell = !(d.wackel && y > 13); if (war !== hell) { Ton.tack(.06); if (!hell) sah++; }
      mal(); return true;
    });
    waehlt((q) => { const fehlt = Object.keys(WEGE).filter((k) => !da[k]); if (fehlt.length) return falsch(`Nach ${Spiel.aufzaehlen(fehlt)} hast du noch nicht gedrückt.`); if (q !== art) { f++; return falsch('Schau noch einmal hin, während du drückst.'); } ende(f, d.wackel ? 'Nach unten gedrückt, sind alle vier zugleich weg.' : 'Sie leuchten ruhig, egal wohin du drückst.'); });
  }

  // ---------- Prüfung: zweiter Schlüssel ----------
  function schluesseltausch(o) {
    const l = lage(o), { d, geht } = l, art = !geht && d.key2 ? 'besser' : 'gleich', SX = 96, SY = 138, K = [{ x: SX, y: SY, c: '#23292c', n: '1' }, { x: 250, y: 168, c: '#3d5f7d', n: '2' }]; let im = 0, erg = ['', ''], w = 0, an = false, zieht = null, versucht = null, f = 0, weit = 0;
    const svg = rahmen('schluesseltausch', { neu: 1, ...o, text: 'Halt den Finger auf den Schlüssel 1, dann dreht der Anlasser. Danach zieh ihn heraus, leg ihn weit weg und probier den Schlüssel 2.' },
      `${grundbild(GRUND)}${versuche(120, 10, 'kv', ['Schlüssel 1', 'Schlüssel 2'])}${box(188, 118, 104, 96, 8, '#8a6a45')}${tx(240, 208, 'Ablage', 13, '#e9d9bd')}${disc(SX, SY, 48, '#2a3033')}${ring(SX, SY, 43, 6, '#b5763c')}${disc(SX, SY, 36, '#4a5458')}${disc(SX, SY, 30, '#6b777b', 1.400)}${box(SX - 3, SY - 14, 6, 28, 2, '#1b2023')}${tx(SX, 208, 'Spule rund ums Schloss', 13, MATT)}<g id="kk"></g>`, wahl([['besser', 'Nur Nummer 2'], ['gleich', 'Kein Unterschied']]));
    const mal = () => { $('#kk').innerHTML = K.map((k, i) => `<g transform="translate(${f1(k.x)} ${f1(k.y)}) rotate(${f1(im === i ? w : 90)})">${im === i ? '' : `${box(-3, 18, 6, 34, 1, STAHL)}${L('M3 34h4M3 42h3', '#9aa4a7', 3)}`}${box(-10, -26, 20, 48, 9, k.c)}${disc(0, -17, 4, '#8d979b', 1)}<g transform="translate(0 2) rotate(${f1(im === i ? -w : -90)})">${tx(0, 6, k.n, 17, '#fff')}</g></g>`).join(''); }; mal();
    const start = () => { const i = im, ander = K[1 - i], stoert = i === 1 && Math.hypot(ander.x - SX, ander.y - SY) < 112; if (erg[i]) return; if (stoert) { f++; Ton.nein(); an = false; return sag('Nummer 1 liegt noch gleich neben dem Schloss. Die Spule liest dann beide und kennt sich nicht aus. Leg ihn weiter weg.', 'rot'); }
      versucht = versuch(l, geht || (i === 1 && d.key2) ? 'geht' : d.kurz ? 'kurz' : 'nichts', (t) => { erg[i] = t; versucht = null; an = false; zeig(`kv${i + 1}`, t, t === 'läuft' ? GRUEN : GELB); Ton.klick(); sag(erg[0] && erg[1] ? 'Beide probiert. Was sagst du?' : 'Jetzt mit dem anderen. Zieh den ersten heraus.', 'gut'); }); };
    finger(svg, { ab: (p) => { if (vorbei()) return; weit = 0; zieht = [1, 0].find((i) => nah(p, K[i].x, K[i].y, im === i ? 40 : 46)); if (zieht === undefined) zieht = null; if (zieht === im && im !== null) { an = true; start(); } }, zug: (p, q) => { if (zieht === null || vorbei()) return; weit += Math.hypot(...q); if (weit < 14) return; const k = K[zieht]; if (im === zieht) { if (!erg[zieht]) return; im = null; w = 0; Ton.klick(); } an = false; k.x = enge(k.x + q[0], 20, 280); k.y = enge(k.y + q[1], 60, 196); mal(); }, auf: () => { an = false; versucht = null; if (zieht === null) return; const k = K[zieht]; if (im === null && nah([k.x, k.y], SX, SY, 34)) { im = zieht; k.x = SX; k.y = SY; Ton.raste(); mal(); sag(`Nummer ${k.n} steckt. Finger darauf und halten.`); } zieht = null; } });
    takt(svg, (dt) => { if (vorbei()) return false; const z = an && im !== null ? 48 : 0; if (Math.abs(z - w) > .4) { w += (z - w) * Math.min(1, dt * 16); mal(); } if (versucht && an) versucht(dt); return true; });
    waehlt((q) => { if (!erg[0] || !erg[1]) return falsch('Probier beide Schlüssel, einen nach dem anderen.'); if (q !== art) { f++; return falsch('Vergleich die beiden Zeilen.'); } ende(f, art === 'besser' ? 'Mit Nummer 2 läuft er. Am Auto kann es also nicht liegen.' : geht ? 'Er springt mit beiden an.' : 'Mit beiden dasselbe. Zwei Schlüssel gehen selten am selben Tag kaputt.'); });
  }

  // ---------- Prüfung: Lesespule durchmessen ----------
  function ringohm(o) {
    const { d } = lage(o), art = d.spule ? 'da' : 'offen', PLATZ = zufall([[1, 2, 0], [2, 0, 1], [1, 0, 2], [2, 1, 0]]), X = [54, 150, 246], [ziel] = PLATZ, FARBE = ['#b5763c', '#5b9bd0', '#6fa05c'], OBEN = [['Ring am Schloss', 54], ['Hupe', 150], ['Blinker', 246]], S0 = { rot: [30, 184], schwarz: [270, 184] }, sp = { rot: [...S0.rot], schwarz: [...S0.schwarz] }, an = { rot: -1, schwarz: -1 };
    let halt = null, f = 0, piep = 0; const PIN = X.flatMap((x, i) => [[x - 10, 150, i], [x + 10, 150, i]]);
    const draht = (i) => { const a = OBEN[i][1], b = X[PLATZ[i]], h = 84 + i * 7, q = [-3, 3].map((k) => `M${a + k} 52C${a + k} ${h + 22} ${b + k * 2} ${h - 14} ${b + k * 3} 128`); return q.map((x) => L(x, O, 5)).join('') + q.map((x) => L(x, FARBE[0], 3)).join(''); };
    const svg = rahmen('ringohm', { neu: 1, ...o, text: 'Drei Stecker hängen unter dem Lenkrad. Verfolg die Drähte vom Ring bis zu seinem Stecker und steck dort beide Messspitzen an.' },
      `${grundbild(GRUND)}${disc(54, 32, 27, '#4a5458')}${ring(54, 32, 21, 7, '#b5763c')}${ring(54, 32, 21, 1, '#6b4a2e')}${disc(150, 32, 21, KUNST)}${ring(150, 32, 13, 2, '#6b777b')}${box(222, 18, 50, 24, 6, KUNST)}${L('M268 30L288 22', KUNST, 7)}${[1, 2, 0].map(draht).join('')}${tx(86, 14, 'Ring am Schloss', 13, HELL, 'start')}${tx(178, 28, 'Hupe', 13, HELL, 'start')}${tx(247, 12, 'Blinker', 13, HELL)}
        ${X.map((x) => box(x - 24, 126, 48, 38, 6, '#23292c')).join('')}${PIN.map(([x, y]) => box(x - 6, y - 7, 12, 14, 2, '#c9a24a')).join('')}${box(98, 184, 104, 30, 7, '#c98a2b')}${box(106, 188, 88, 22, 4, '#cfdcc9')}${tx(150, 205, 'OL', 18, NACHT, 'middle', 'id="rv"')}<g id="rs"></g>`, wahl([['da', 'Durchgang'], ['offen', 'Unendlich']]));
    const mal = () => { $('#rs').innerHTML = ['rot', 'schwarz'].map((k) => { const [x, y] = sp[k], c = k === 'rot' ? ROT : '#3b454a', w = k === 'rot' ? -1 : 1; const weg = `M${f1(x + w * 10)} ${f1(y + 30)}C${f1(x + w * 14)} 224 ${150 + w * 80} 224 ${150 + w * 53} 201`; return `${L(weg, O, 5)}${L(weg, c, 3)}<g transform="translate(${f1(x)} ${f1(y)}) rotate(${w * -18})">${L('M0 0V9', '#dfe5e7', 3)}${box(-5, 8, 10, 24, 4, c)}</g>`; }).join(''); }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; halt = ['rot', 'schwarz'].map((k) => [k, Math.hypot(p[0] - sp[k][0], p[1] - sp[k][1] - 14)]).sort((a, b) => a[1] - b[1]).filter(([, a]) => a < 42).map(([k]) => k)[0] || null; if (halt) an[halt] = -1; }, zug: (p, q) => { if (!halt) return; sp[halt] = [enge(sp[halt][0] + q[0], 8, 292), enge(sp[halt][1] + q[1], 110, 188)]; mal(); }, auf: () => { if (!halt) return; const k = halt, i = PIN.findIndex(([x, y], n) => nah(sp[k], x, y, 12) && an[k === 'rot' ? 'schwarz' : 'rot'] !== n); halt = null; if (i >= 0) { an[k] = i; sp[k] = [PIN[i][0], PIN[i][1]]; Ton.klick(); } mal(); } });
    const paar = () => (an.rot >= 0 && an.schwarz >= 0 && PIN[an.rot][2] === PIN[an.schwarz][2] ? PIN[an.rot][2] : -1);
    takt(svg, (dt) => { if (vorbei()) return false; const p = paar(), t = p < 0 ? 'OL' : p === ziel ? (d.spule ? 'piep' : 'OL') : p === PLATZ[1] ? '1,4 Ω' : '220 Ω'; zeig('rv', t); piep += dt; if (t === 'piep' && piep > .16) { piep = 0; Ton.pfeif(1900, .12, .02); } return true; });
    waehlt((q) => { const p = paar(); if (p < 0) return falsch('Beide Messspitzen müssen am selben Stecker sitzen, jede an einem Stift.'); if (p !== ziel) { f++; return falsch(`Dieser Stecker geht zu etwas anderem: ${p === PLATZ[1] ? 'zur Hupe' : 'zum Blinker'}. Verfolg die Drähte vom Ring.`); } if (q !== art) { f++; return falsch('OL heißt: Kein Strom kommt durch. Piepst es, ist der Draht ganz.'); } ende(f, art === 'da' ? 'Es piepst, der Draht ist ganz.' : 'Unendlich. Der Draht ist irgendwo ab.'); });
  }

  // ---------- Prüfung: Diesel im Glas ----------
  function dieselglas(o) {
    const { d } = lage(o), art = d.glas, trueb = art !== 'klar', FARBE = trueb ? '#e6ddb4' : '#e8c04a'; let gx = 100, gy = 156, voll = 0, auf = 0, halt = false, zeit = 0, f = 0, tick = 0, ueber = false, gesehen = false, lang = 0; const FLOCKEN = Array.from({ length: 26 }, () => [rnd(-16, 16), rnd(0, 1), rnd(1.4, 3.2)]);
    const svg = rahmen('dieselglas', { neu: 1, ...o, text: 'Halt „Aufdrehen“, bis das Glas bis zum grünen Strich voll ist. Dann zieh es vor das helle Fenster und schau hindurch.' },
      `${grundbild(GRUND)}${box(196, 8, 96, 132, 6, '#f6f3df')}${box(202, 14, 40, 120, 2, '#dfeef5')}${box(246, 14, 40, 120, 2, '#dfeef5')}${tx(244, 158, 'Fenster', 13, MATT)}${box(60, -20, 80, 84, 10, KUNST)}${L('M72 0V54', '#59646a', 4)}${tx(108, 34, 'Dieselfilter', 13, HELL)}${box(88, 62, 24, 14, 3, '#c9a24a')}<g id="dh"></g><path id="ds" d="M100 76V80" stroke="${FARBE}" stroke-width="0" stroke-linecap="round"/><g id="dg"></g>${L('M20 212H180', '#59646a', 5)}`, `${reihe(taste('Aufdrehen<small>halten</small>'))}${wahl([['klar', 'Klar'], ['flocken', 'Milchig'], ['wasser', 'Wasser']])}`);
    const mal = () => { const h = voll * 58, setz = enge(zeit / 3, 0, 1);
      $('#dg').innerHTML = `<g transform="translate(${f1(gx)} ${f1(gy)})"><path d="M-23 -14H23L20 50H-20Z" fill="#dfeaee" opacity=".28"/>${voll ? `<path d="M${f1(-20 - voll * 2.7)} ${f1(49 - h)}H${f1(20 + voll * 2.7)}L19.500 49H-19.500Z" fill="${FARBE}" opacity="${trueb ? .96 : .8}"/>${trueb ? FLOCKEN.map(([a, b, r]) => { const y = 48 - (b * (1 - setz) + b * .16 * setz) * h; return y > 49 - h ? `<circle cx="${f1(a)}" cy="${f1(y)}" r="${r.toFixed(1)}" fill="#fffdf0" opacity=".9"/>` : ''; }).join('') : L(`M-14 ${f1(54 - h)}V44`, '#fff6cf', 3, .7)}` : ''}<path d="M-23 -14L-20 50H20L23 -14" fill="none" stroke="#5d747d" stroke-width="4.500" stroke-linejoin="round"/><path d="M-23 -14L-20 50H20L23 -14" fill="none" stroke="#e8f1f4" stroke-width="2.200" stroke-linejoin="round"/>${L('M-22 4H-10', GRUEN, 3.500)}${L('M22 4H10', GRUEN, 3.500)}</g>`; }; mal();
    halten($('#gk'), () => { if (!vorbei() && !gesehen && nah([gx, gy], 100, 156, 12)) auf = 1; }, () => { auf = 0; at('#ds', { 'stroke-width': 0 }); if (voll > .7 && !ueber) sag('Genug im Glas. Zieh es jetzt vor das Fenster.', 'gut'); });
    finger(svg, { ab: (p) => { halt = !vorbei() && nah(p, gx, gy + 18, 52); if (halt && voll < .62) { halt = false; sag('Da ist noch zu wenig drin. Bis zum grünen Strich.'); } }, zug: (p, q) => { if (!halt) return; gx = enge(gx + q[0], 30, 262); gy = enge(gy + q[1], 40, 156); mal(); }, auf: () => { halt = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; if (auf) { const v = trueb ? .15 : .34; at('#ds', { d: `M100 76V${f1(gy + 48 - voll * 58)}`, 'stroke-width': trueb ? 3 : 7 }); voll = Math.min(1.02, voll + dt * v); tick += dt; if (tick > .13) { tick = 0; Ton.blubb(); } if (voll > .97 && !ueber) { ueber = true; f++; Ton.nein(); sag('Übergelaufen. Diesel am Boden ist rutschig wie Eis.', 'rot'); } mal(); }
      if (gx > 200 && gy < 104) { zeit += dt; lang += dt; mal(); if (lang > 1 && !gesehen) { gesehen = true; sag('Gegen das Licht siehst du es gut. Was ist im Glas?', 'gut'); } } return true; });
    waehlt((q) => { if (!gesehen) return falsch(voll < .62 ? 'Füll zuerst das Glas bis zum grünen Strich.' : 'Zieh das Glas vor das Fenster und wart einen Augenblick.'); if (q !== art) { f++; return falsch(q === 'wasser' ? 'Wasser läge glatt und durchsichtig am Boden. Schau genauer.' : 'Schau dir an, wie das Licht durchkommt und was sich unten absetzt.'); } ende(f, art === 'klar' ? 'Klar und gelb. So gehört Diesel.' : 'Milchig, und unten sammeln sich weiße Flocken.'); });
  }

  // ---------- Prüfung: Spulen einzeln anstecken ----------
  function spulenreihe(o) {
    const { d } = lage(o), c = o.c, n = c.zyl, zwei = n > 5, je = zwei ? n / 2 : n, X = (i) => (zwei ? 150 : 150) + ((zwei ? Math.floor(i / 2) : i) - (je - 1) / 2) * enge(256 / je, 40, 62), Y = (i) => (zwei && i % 2 ? 176 : zwei ? 104 : 132), zu = new Set(), kaputt = d.schluss || 0; let warte = [], durch = 0, f = 0, blitz = 0, zuletzt = 0, sicher = 1;
    const reihen = Motorbau.B(c).zuend === 'einzel' && zwei, nummer = (i) => (reihen ? (i % 2 ? je + Math.floor(i / 2) + 1 : Math.floor(i / 2) + 1) : i + 1);
    const svg = rahmen('spulenreihe', { neu: 1, ...o, text: 'Alle Stecker sind ab, eine neue Sicherung steckt, die Zündung ist ein. Tipp auf eine Spule, dann steckt sie. Wart nach jeder kurz und schau auf die Sicherung.' },
      `${grundbild(GRUND)}${box(14, 8, 272, 54, 8, '#23292c')}${tx(100, 41, 'Sicherung der Zündung', 15, MATT, 'start')}${box(14, 74, 272, 140, 14, '#59656a')}${L('M26 84H274M26 204H274', '#6f7b80', 2)}<g id="qs"></g><g id="qr"></g>`, `${wahl([['haelt', 'Alle stecken, sie hält']])}`);
    const mal = () => {
      $('#qs').innerHTML = `${box(34, 14, 48, 32, 5, '#3f7fc4')}${L('M44 46V56M72 46V56', '#c9cfd1', 7)}${durch ? `${L('M46 34Q50 24 55 25M61 25Q66 24 70 34', '#e8f1f8', 3.500)}${disc(58, 25, 4.500, '#1b1d1e', 0)}` : L('M46 34Q58 18 70 34', '#e8f1f8', 3.500)}${tx(58, 44, '15', 11, '#fff')}${blitz > 0 ? `<circle cx="58" cy="26" r="${f1(12 + (1 - blitz) * 22)}" fill="${GELB}" opacity="${f1(blitz * .8)}"/>` : ''}`;
      $('#qr').innerHTML = Array.from({ length: n }, (_, i) => { const x = X(i), y = Y(i), z = nummer(i), s = zu.has(z), h = zwei ? .8 : 1; return `<g transform="translate(${f1(x)} ${y}) scale(${h})">${box(-15, -10, 30, 40, 5, KUNST)}${box(-7, 30, 14, 14, 2, '#23292c')}${tx(0, 20, z, 18, HELL)}<g transform="translate(0 ${s ? 0 : -13})">${L('M0 -22Q0 -34 9 -40', '#6b4a2e', 4)}${box(-9, -24, 18, 14, 3, s ? '#8d9aa3' : '#c9cfd1')}</g></g>`; }).join('');
    }; mal();
    finger(svg, { auf: (p) => {
      if (vorbei()) return; const i = Array.from({ length: n }, (_, q) => q).find((q) => Math.abs(p[0] - X(q)) < 23 && Math.abs(p[1] - Y(q) - 4) < 38); if (i === undefined) return; const z = nummer(i);
      if (durch) { if (z === kaputt) return ende(f, `Spule ${z} hat einen Kurzschluss. Die anderen sind gesund.`); f++; return falsch('Die hat schon vorher gesteckt, und da hat die Sicherung noch gehalten.'); }
      if (zu.has(z)) return; zu.add(z); Ton.klack(); brumm(12); warte.push([z, .8]); if (warte.length > 1 && warte.some(([q]) => q === kaputt)) warte.forEach((w) => { w[2] = 1; }); mal();
    } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (blitz > 0) { blitz -= dt * 2; mal(); } if (durch || !warte.length) return true; warte.forEach((w) => { w[1] -= dt; });
      const reif = warte.filter((w) => w[1] <= 0); if (!reif.length) return true; const boese = reif.find(([z]) => z === kaputt); zuletzt = reif[reif.length - 1][0];
      if (boese) { Ton.brzz(); brumm(60); blitz = 1; if (boese[2]) { f++; zu.clear(); warte = []; sicher++; sag('Durchgebrannt. Aber du hast zu schnell gesteckt, jetzt weißt du nicht, welche es war. Noch einmal, mit einer neuen Sicherung.', 'rot'); mal(); return true; } durch = 1; warte = []; sag('Durchgebrannt! Tipp auf die Spule, die schuld ist.', 'gut'); mal(); return true; }
      warte = warte.filter((w) => w[1] > 0); Ton.raste(); if (zu.size === n && !warte.length) sag('Alle stecken. Und die Sicherung?', 'gut'); else sag(`Spule ${zuletzt} steckt, die Sicherung hält.`); return true;
    });
    waehlt(() => { if (durch) return falsch('Sie ist doch durchgebrannt.'); if (zu.size < n || warte.length) return falsch('Steck zuerst alle an, eine nach der anderen.'); ende(f, 'Alle stecken, und die Sicherung hält.'); });
  }

  // ---------- Prüfung: Funke an der Zündspule ----------
  function mittelfunken(o) {
    const l = lage(o), { d } = l, art = d.mitte === 0 ? 'nichts' : 'stark', dreht = anlasser(l), Z = schloss(240, 164, o.c), K0 = [92, 62], T = [206, 66]; let kabel = [...K0], klemme = [150, 196], halt = '', steckt = false, masse = false, an = false, gesehen = 0, f = 0, funke = 0, tick = 0, hand = false;
    const svg = rahmen('mittelfunken', { neu: 1, ...o, text: 'Zieh das mittlere Kabel aus der Verteilerkappe und steck es an den Tester. Die schwarze Klemme kommt an blankes Metall. Erst dann starten.' },
      `${grundbild(GRUND)}${L('M92 78Q60 150 60 230', '#b5763c', 0)}${P('M52 86H132V130Q92 144 52 130Z', '#5a3a2c')}${[60, 76, 108, 124].map((x) => box(x - 6, 72, 12, 18, 3, '#3a251c')).join('')}${box(85, 64, 14, 26, 3, '#3a251c')}${tx(92, 118, 'Verteiler', 13, '#e6cdb8')}${P('M8 158H112V214H8Z', ALU)}${box(16, 166, 34, 40, 4, '#7a3630')}${tx(33, 190, 'Lack', 12, '#eecfc9')}${tx(80, 190, 'blank', 13, NACHT)}
        ${box(188, 50, 98, 44, 10, '#dfe5df')}${box(214, 58, 56, 26, 5, '#101516')}${L('M218 71H232M252 71H266', '#c9cfd1', 5)}<g id="mf"></g>${tx(244, 44, 'Funkentester', 13, MATT)}<g id="mk"></g>${Z.bild}`, wahl([['stark', 'Kräftig und blau'], ['nichts', 'Kein Funke']])); Z.mal();
    const mal = () => { const [x, y] = kabel, [a, b] = klemme; $('#mk').innerHTML = `${L(`M${f1(x)} ${f1(y - 12)}C${f1(x + 10)} ${f1(y - 60)} 20 ${f1(y - 50)} 14 -20`, O, 10)}${L(`M${f1(x)} ${f1(y - 12)}C${f1(x + 10)} ${f1(y - 60)} 20 ${f1(y - 50)} 14 -20`, '#3d5f7d', 7)}${box(x - 7, y - 15, 14, 24, 4, '#23292c')}${L(`M200 92C200 140 ${f1(a + 20)} 130 ${f1(a)} ${f1(b - 8)}`, O, 5)}${L(`M200 92C200 140 ${f1(a + 20)} 130 ${f1(a)} ${f1(b - 8)}`, '#3b454a', 3)}<g transform="translate(${f1(a)} ${f1(b)})">${P('M-9 -10H9L5 14H1L0 2L-1 14H-5Z', '#23292c')}</g>`; }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; if (Z.trifft(p)) { if (!steckt) return sag('Das Kabel steckt noch nicht am Tester.'); an = true; hand = !masse; return; } halt = !steckt && nah(p, kabel[0], kabel[1], 34) ? 'kabel' : nah(p, klemme[0], klemme[1], 38) ? 'klemme' : ''; }, zug: (p, q) => { if (!halt) return; const z = halt === 'kabel' ? kabel : klemme; z[0] = enge(z[0] + q[0], 14, 286); z[1] = enge(z[1] + q[1], 40, 206); mal(); }, auf: () => {
      an = false; if (halt === 'kabel' && nah(kabel, T[0] - 12, T[1], 34)) { kabel = [T[0] - 10, T[1]]; steckt = true; Ton.klick(); sag('Das Kabel steckt am Tester. Und die Masse?'); } if (halt === 'klemme') { const [a, b] = klemme; masse = a > 52 && a < 114 && b > 152; if (masse) { Ton.klack(); sag('Sie greift auf blankem Metall.', 'gut'); } else if (a < 52 && b > 156) sag('Auf Lack kommt kein Strom durch.'); } halt = ''; mal(); } });
    takt(svg, (dt) => { if (vorbei()) return false; Z.stell(dt, an ? 'start' : 'ein'); funke = Math.max(0, funke - dt * 9); if (an) { dreht(dt); tick += dt; if (hand && d.mitte !== 0 && tick > .3) { an = false; f++; Ton.brzz(); brumm(120); sag('Autsch! Ohne Masse springt der Funke auf deine Hand über.', 'rot'); } else if (tick > .2) { tick = 0; if (masse) gesehen += .2; if (d.mitte !== 0 && masse) { funke = 1; Ton.tack(.8); } if (gesehen > 1 && gesehen < 1.21) sag('Und? Springt einer über?', 'gut'); } }
      $('#mf').innerHTML = funke > .1 ? `<path d="M232 71l5 -${f1(rnd(3, 8))}l5 ${f1(rnd(6, 13))}l5 -${f1(rnd(5, 9))}l5 2" stroke="#8fc4ff" stroke-width="3.500" fill="none"/><circle cx="242" cy="71" r="15" fill="#6fb0ff" opacity="${f1(funke * .4)}"/>` : ''; return true; });
    waehlt((q) => { if (!steckt) return falsch('Zieh zuerst das Kabel an den Tester.'); if (!masse) return falsch('Die Klemme hängt noch nicht an blankem Metall. So kann kein Funke kommen.'); if (gesehen < .9) return falsch('Halt den Schlüssel auf Start und schau in das Fenster.'); if (q !== art) { f++; return falsch('Schau noch einmal in das kleine Fenster, während der Anlasser dreht.'); } ende(f, art === 'stark' ? 'Blau und kräftig. Die Spule liefert.' : 'Aus der Spule kommt nichts.'); });
  }

  // ---------- Prüfung: Schlauch von der Abstelldose ----------
  function schlauchweg(o) {
    const l = lage(o), { d, geht } = l, art = d.stopp ? 'laeuft' : 'gleich', Z = schloss(54, 160, o.c); let los = 0, dx = 0, dy = 0, halt = false, ab = false, an = false, versucht = null, erg = '', f = 0, riss = 0;
    const svg = rahmen('schlauchweg', { neu: 1, ...o, text: 'Nimm den Schlauch mit dem Finger und wackle ihn links und rechts, während du leicht nach oben ziehst. Wer nur reißt, zerreißt ihn. Danach starten.' },
      `${grundbild(GRUND)}${P('M178 226V176H270V226Z', ALU)}${tx(224, 206, 'Einspritzpumpe', 13, NACHT)}${disc(224, 142, 34, '#8d979a')}${disc(224, 142, 24, '#aab4b7', 1.200)}${box(218, 98, 12, 18, 3, '#c9a24a')}${tx(174, 146, 'Abstelldose', 13, MATT, 'end')}<g id="ws"></g>${box(8, 10, 128, 50, 6, SCHIRM)}${tx(16, 30, 'Ohne Schlauch', 13, MATT, 'start')}${tx(128, 50, '?', 17, HELL, 'end', 'id="wr"')}${Z.bild}`, wahl([['laeuft', 'Jetzt läuft er'], ['gleich', 'Kein Unterschied']])); Z.mal();
    const mal = () => { const y = 100 + dy - los * 20; $('#ws').innerHTML = `${L(`M${f1(224 + dx)} ${f1(y)}C${f1(224 + dx * .6)} ${f1(y - 46)} 260 40 268 -20`, O, 14)}${L(`M${f1(224 + dx)} ${f1(y)}C${f1(224 + dx * .6)} ${f1(y - 46)} 260 40 268 -20`, '#2a2f32', 10)}${L(`M${f1(224 + dx)} ${f1(y - 14)}V${f1(y + 4)}`, '#4a5458', 13)}`; }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; if (Z.trifft(p)) { if (!ab) return sag('Zuerst den Schlauch ab.'); if (erg) return; an = true; versucht = versuch(l, d.stopp || geht ? 'geht' : d.kurz ? 'kurz' : 'nichts', (t) => { erg = t; versucht = null; an = false; zeig('wr', t === 'läuft' ? 'läuft weiter' : t, t === 'läuft' ? GRUEN : GELB); Ton.klick(); sag('Und? Hat sich etwas geändert?', 'gut'); }); return; } halt = !ab && nah(p, 224, 84, 48); }, zug: (p, q) => { if (!halt || ab || vorbei()) return; dx = enge(dx + q[0] * .5, -13, 13); los = Math.min(1, los + Math.abs(q[0]) * .0042); riss += Math.max(0, -q[1]) * .9 - Math.abs(q[0]) * .5; riss = Math.max(0, riss); if (riss > 46) { riss = 0; f++; Ton.nein(); sag('Vorsicht, er dehnt sich schon. Wackeln, nicht reißen.', 'rot'); } if (Math.random() < .12) Ton.knarz(); if (los >= 1) { ab = true; halt = false; dy = -14; dx = 16; Ton.plopp(); brumm(20); sag('Er ist ab. Jetzt starten.', 'gut'); } mal(); }, auf: () => { halt = false; an = false; versucht = null; if (!ab) { dx = 0; mal(); } } });
    takt(svg, (dt) => { if (vorbei()) return false; Z.stell(dt, an ? 'start' : 'ein'); if (versucht && an) versucht(dt); return true; });
    waehlt((q) => { if (!erg) return falsch(ab ? 'Halt den Schlüssel auf Start.' : 'Zuerst den Schlauch ab, dann starten.'); if (q !== art) { f++; return falsch(geht ? 'Er ist auch vorher schon gelaufen.' : 'Vergleich mit vorher.'); } ende(f, art === 'laeuft' ? 'Ohne Schlauch läuft er weiter. Jemand hat ihn dauernd abgestellt.' : geht ? 'Er läuft, mit Schlauch und ohne.' : 'Es ändert sich nichts.'); });
  }

  // ---------- Arbeit: Temperaturgeber ----------
  /** Den Geber wechseln, ohne das Wasser abzulassen. Solange das Loch offen ist, rinnt es heraus. hinein: Der neue kommt, der Stopfen geht. */
  function gebertausch(o) {
    const TEIL = { stecker: { an: [214, 104], ab: [254, 40], r: 34 }, klammer: { an: [160, 88], ab: [196, 28], r: 30 }, geber: { an: [176, 104], ab: [226, 180], r: 34 }, stopfen: { an: [158, 104], ab: [92, 186], r: 32 } };
    const FOLGE = o.hinein ? [['stopfen', 'ab'], ['geber', 'an'], ['klammer', 'an'], ['stecker', 'an']] : [['stecker', 'ab'], ['klammer', 'ab'], ['geber', 'ab'], ['stopfen', 'an']], start = Object.fromEntries(FOLGE.map(([k, w]) => [k, w === 'ab' ? 'an' : 'ab']));
    const P0 = Object.fromEntries(Object.entries(TEIL).map(([k, t]) => [k, [...t[start[k]]]])), sitzt = Object.fromEntries(Object.keys(TEIL).map((k) => [k, start[k] === 'an'])); let i = 0, zieht = null, weg = 0, f = 0, tick = 0, gemeldet = 0, strahl = 0;
    const NAME = { stecker: 'der Stecker', klammer: 'die Klammer', geber: 'der Geber', stopfen: 'der Stopfen' };
    const svg = rahmen('gebertausch', { titel: o.hinein ? 'Geber einsetzen' : 'Geber ziehen', text: o.hinein ? 'Stopfen heraus, den neuen Geber gleich hinein, dann die Klammer und der Stecker. Zieh alles mit dem Finger, und beeil dich, solange es rinnt.' : 'Stecker ab, Klammer nach oben, Geber heraus und gleich den Stopfen hinein. Zieh alles mit dem Finger, und beeil dich, solange es rinnt.', ...o },
      `${grundbild(GRUND)}${P('M-40 62H104L128 82H150V126H128L104 150H-40Z', ALU)}${L('M-30 72H100', '#fff', 3, .5)}${box(138, 80, 14, 48, 3, '#aab4b8')}${tx(44, 112, 'Kühlwasser', 15, '#4a5458')}<g id="gw"></g><g id="gb"></g>${box(12, 168, 56, 40, 5, '#1f2729')}${tx(40, 186, 'verloren', 11, MATT)}${tx(40, 202, '0,0 l', 15, HELL, 'middle', 'id="gl"')}`);
    const BILD = {
      stecker: (x, y) => `${L(`M${x + 14} ${y}Q${x + 44} ${y} 300 ${y - 26}`, O, 8)}${L(`M${x + 14} ${y}Q${x + 44} ${y} 300 ${y - 26}`, '#3b454a', 5)}${box(x - 15, y - 14, 32, 28, 5, NACHT)}${box(x - 8, y - 20, 18, 7, 2, GELB)}`,
      klammer: (x, y) => L(`M${x - 9} ${y + 32}V${y - 8}Q${x} ${y - 18} ${x + 9} ${y - 8}V${y + 32}`, O, 7) + L(`M${x - 9} ${y + 32}V${y - 8}Q${x} ${y - 18} ${x + 9} ${y - 8}V${y + 32}`, '#c9cfd1', 4),
      geber: (x, y) => `${box(x - 34, y - 9, 24, 18, 3, '#c9a24a')}${L(`M${x - 28} ${y - 9}V${y + 9}M${x - 21} ${y - 9}V${y + 9}`, '#8a6a2b', 1.600)}${box(x - 12, y - 16, 30, 32, 5, '#2f5d8a')}${L(`M${x - 4} ${y - 8}V${y + 8}M${x + 4} ${y - 8}V${y + 8}`, '#8fb2cf', 2)}`,
      stopfen: (x, y) => P(`M${x - 16} ${y - 8}L${x + 8} ${y - 13}V${y + 13}L${x - 16} ${y + 8}Z`, ROT) + box(x + 8, y - 16, 8, 32, 3, '#8f2a1f'),
    };
    const mal = () => { $('#gb').innerHTML = ['geber', 'stopfen', 'stecker', 'klammer'].map((k) => BILD[k](...P0[k].map((v) => Math.round(v * 10) / 10))).join(''); }; mal();
    const offen = () => !sitzt.geber && !sitzt.stopfen;
    finger(svg, { ab: (p) => { if (vorbei() || !FOLGE[i]) return; const nahe = Object.keys(TEIL).map((k) => [k, Math.hypot(p[0] - P0[k][0], p[1] - P0[k][1])]).filter(([k, a]) => a < TEIL[k].r).sort((a, b) => a[1] - b[1]).map(([k]) => k); zieht = nahe.includes(FOLGE[i][0]) ? FOLGE[i][0] : null; if (!zieht && nahe.length && (!sitzt[nahe[0]] || FOLGE.some(([k], n) => n > i && k === nahe[0]))) sag(`Zuerst kommt ${NAME[FOLGE[i][0]]}.`); }, zug: (p, q) => {
      if (!zieht || vorbei()) return; const z = P0[zieht], [k, wohin] = FOLGE[i], [ax, ay] = TEIL[k].an; z[0] = enge(z[0] + q[0], 40, 282); z[1] = enge(z[1] + q[1], 24, 200);
      if (wohin === 'ab' && Math.hypot(z[0] - ax, z[1] - ay) > 38) { sitzt[k] = false; P0[k] = [...TEIL[k].ab]; Ton.klick(); brumm(15); weiter(); } else if (wohin === 'an' && nah(z, ax, ay, 15)) { sitzt[k] = true; P0[k] = [...TEIL[k].an]; Ton.klack(); brumm(18); weiter(); } mal(); }, auf: () => { zieht = null; } });
    const weiter = () => { zieht = null; i++; if (!offen()) $('#gw').innerHTML = ''; if (FOLGE[i]) return; const v = weg > 1 ? 2 : weg > .5 ? 1 : 0; ende(f + v, v ? `Fertig, aber ${komma(weg, 1)} Liter sind am Boden.` : o.hinein ? 'Er sitzt, und kaum etwas ist verloren gegangen.' : 'Heraußen, und das Loch ist dicht.'); };
    takt(svg, (dt) => { if (vorbei()) return false; if (offen()) { weg += dt * .16; strahl += dt; tick += dt; if (tick > .1) { tick = 0; Ton.blubb(); } zeig('gl', `${komma(weg, 1)} l`, weg > .5 ? ROT : HELL); if (weg > .5 && !gemeldet) { gemeldet = 1; sag('Schneller, da rinnt es heraus!', 'rot'); } const q = Math.sin(strahl * 23) * 2; $('#gw').innerHTML = L(`M148 104Q${f1(196 + q)} 104 ${f1(214 + q)} 236`, '#e59cc0', 13, .85) + L(`M148 101Q${f1(190 + q)} 101 ${f1(208 + q)} 236`, '#f7d3e4', 4, .9); } else if (strahl) { strahl = 0; $('#gw').innerHTML = ''; } return true; });
  }

  // ---------- Arbeit: Crash-Schalter ----------
  function knopfdruck(o) {
    const ORT = [[262, 52], [204, 66], [132, 66], [48, 46]], gut = ORT.map(() => 0); let q = [150, 100], an = false, f = 0, tief = 0, drueckt = false, gewarnt = false, fertig = false;
    const svg = rahmen('knopfdruck', { titel: 'Crash-Schalter', text: 'Leuchte zuerst mit dem Finger die ganze Benzinleitung ab, vom Tank bis zum Motor. Ist alles trocken, drück den roten Knopf hinein, bis er einrastet.', ...o },
      `${grundbild('#23292c')}${P('M8 34Q8 18 40 18H250Q292 18 292 34V80H8Z', '#3b454a')}${box(224, 34, 62, 34, 10, '#59646a')}${tx(255, 56, 'Tank', 14, HELL)}${box(16, 28, 54, 40, 6, '#59646a')}${tx(43, 53, 'Motor', 14, HELL)}${L('M224 60H212Q204 66 196 66H92Q80 66 70 56', O, 7)}${L('M224 60H212Q204 66 196 66H92Q80 66 70 56', '#c9a24a', 4)}<path d="M-40 100H340" stroke="#59646a" stroke-width="3"/><g id="kl"></g><g id="km"></g><g id="kd"></g>`);
    const mal = () => {
      $('#kl').innerHTML = an ? `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="30" fill="#fff6cf" opacity=".32"/><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="17" fill="#fff6cf" opacity=".35"/>` : '';
      $('#km').innerHTML = ORT.map(([x, y], i) => (gut[i] >= 1 ? `<g transform="translate(${x} ${y + 30})">${disc(0, 0, 9, GRUEN, 1.400)}${L('M-4 0L-1 3L4 -3', '#fff', 2.400)}</g>` : `<circle cx="${x}" cy="${y + 30}" r="9" fill="none" stroke="#59646a" stroke-width="1.800" stroke-dasharray="4 4"/>`)).join('');
      $('#kd').innerHTML = `${box(132, 126 + tief * 16, 36, 40 - tief * 16, 7, ROT)}${L(`M140 ${f1(132 + tief * 16)}H160`, '#fff', 3, .5)}${box(86, 160, 128, 52, 8, '#d3d8d4')}${tx(150, 192, 'Crash-Schalter', 15, NACHT)}`;
    }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; if (p[1] > 114 && Math.abs(p[0] - 150) < 70) { if (gut.some((v) => v < 1)) { if (!gewarnt) f++; gewarnt = true; Ton.nein(); return sag('Halt! Zuerst schauen, ob irgendwo Benzin tropft. Sonst pumpst du es auf den Boden.', 'rot'); } drueckt = true; return; } an = true; q = p; mal(); }, zug: (p) => { if (an) { q = p; mal(); } }, auf: () => { an = false; drueckt = false; if (!vorbei()) mal(); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (an) ORT.forEach(([x, y], i) => { if (gut[i] < 1 && nah(q, x, y, 34)) { gut[i] = Math.min(1, gut[i] + dt * 2.4); if (gut[i] >= 1) { Ton.raste(); brumm(8); if (gut.every((v) => v >= 1)) sag('Überall trocken. Jetzt der Knopf.', 'gut'); mal(); } } });
      if (drueckt) { tief = Math.min(1, tief + dt * 1.6); mal(); if (tief >= 1 && !fertig) { fertig = true; Ton.klack(); brumm(30); ende(f, 'Eingerastet, und unter dem Auto ist alles trocken.'); } } else if (tief > 0 && !fertig) { tief = Math.max(0, tief - dt * 4); mal(); } return true; });
  }

  // ---------- Arbeit: Schlüssel anlernen ----------
  function chiplernen(o) {
    const SX = 74, SY = 134, K = [{ x: 188, y: 178, c: '#23292c', da: 0 }, { x: 246, y: 178, c: '#3d5f7d', da: 0 }]; let im = null, w = 0, zieht = null, rest = 12, f = 0, lampe = 0;
    const svg = rahmen('chiplernen', { titel: 'Schlüssel anlernen', text: 'Alle Schlüssel müssen dabei sein. Wer fehlt, wird vergessen. Steck einen ins Schloss, wart, bis der Tester ihn gelesen hat, und dann gleich den nächsten.', ...o },
      `${grundbild(GRUND)}${box(130, 8, 162, 112, 12, '#c98a2b')}${box(140, 18, 142, 84, 6, SCHIRM)}<g id="ct"></g>${disc(SX, SY, 48, '#2a3033')}${ring(SX, SY, 43, 6, '#b5763c')}${disc(SX, SY, 36, '#4a5458')}${disc(SX, SY, 30, '#6b777b', 1.400)}${box(SX - 3, SY - 14, 6, 28, 2, '#1b2023')}<g id="cl"></g>${box(150, 136, 140, 78, 8, '#8a6a45')}<g id="ck"></g>`);
    const mal = () => {
      const n = K.filter((k) => k.da >= 1).length, k = im === null ? null : K[im];
      $('#ct').innerHTML = `${tx(150, 38, `Angelernt: ${n} von 2`, 15, HELL, 'start')}${tx(150, 60, k && k.da < 1 ? 'Lese den Chip …' : n > 1 ? 'Fertig' : k ? 'Gelesen. Nächster!' : 'Schlüssel einstecken', 14, MATT, 'start')}${box(150, 70, 122, 10, 4, '#26302f')}<rect x="150" y="70" width="${f1(122 * (k ? Math.min(1, k.da) : 0))}" height="10" rx="4" fill="${GRUEN}"/>${tx(272, 97, n && n < 2 ? `noch ${Math.ceil(rest)} s` : '', 13, rest < 4 ? '#ff8d7e' : MATT, 'end')}`;
      $('#cl').innerHTML = `<g transform="translate(74 42)">${LAMPE.key(k && k.da < 1 && lampe % .5 < .28 ? ROT : '#59646a')}</g>`;
      $('#ck').innerHTML = K.map((q, i) => `<g transform="translate(${f1(q.x)} ${f1(q.y)}) rotate(${im === i ? f1(w) : 0})">${im === i ? '' : `${box(-3, 14, 6, 20, 1, STAHL)}`}${box(-11, -26, 22, 42, 9, q.c)}${disc(0, -17, 4, '#8d979b', 1)}${q.da >= 1 ? L('M-5 2L-1 6L6 -3', '#8fe0a0', 3.200) : ''}</g>`).join('');
    }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; const i = [0, 1].find((n) => nah(p, K[n].x, K[n].y, 40)); zieht = i === undefined ? null : i; }, zug: (p, q) => { if (zieht === null || vorbei()) return; const k = K[zieht]; if (im === zieht) { if (Math.hypot(...q) < 1.5) return; if (k.da < 1) return; im = null; w = 0; Ton.klick(); } if (im !== null && im !== zieht) return; k.x = enge(k.x + q[0], 20, 282); k.y = enge(k.y + q[1], 60, 196); mal(); }, auf: () => { if (zieht === null) return; const k = K[zieht]; if (im === null && nah([k.x, k.y], SX, SY, 34)) { if (k.da >= 1) { k.x = 188 + zieht * 58; k.y = 178; sag('Den kennt er schon.'); } else { im = zieht; k.x = SX; k.y = SY; Ton.raste(); } mal(); } zieht = null; } });
    takt(svg, (dt) => { if (vorbei()) return false; const k = im === null ? null : K[im]; w += ((k ? 48 : 0) - w) * Math.min(1, dt * 12); lampe += dt; if (k && k.da < 1) { k.da += dt * .55; if (k.da >= 1) { Ton.pling(); brumm(15); rest = 12; if (K.every((q) => q.da >= 1)) { mal(); ende(f, 'Beide sind gelesen, und die Lampe ist aus.'); return false; } sag('Der erste ist drin. Zieh ihn heraus, dann der zweite.', 'gut'); } }
      const n = K.filter((q) => q.da >= 1).length; if (n === 1 && !(k && k.da < 1)) { rest -= dt; if (rest <= 0) { rest = 12; f++; K.forEach((q, i) => { q.da = 0; if (im === i) { q.x = 188 + i * 58; q.y = 178; } }); im = null; Ton.nein(); sag('Zu langsam, der Tester hat abgebrochen. Noch einmal von vorn.', 'rot'); } } mal(); return true; });
  }

  // ---------- Arbeit: Zündanlassschalter ----------
  function schaltschlitz(o) {
    const A = 25 + Math.random() * 40, X1 = 78, X2 = 214, Y = 96; let w = A + 70 + Math.random() * 40, war = 0, f = 0, da = 0, drin = false;
    const svg = rahmen('schaltschlitz', { titel: 'Schalter aufstecken', text: 'Am Schloss steht eine flache Zunge heraus, im Schalter sitzt der passende Schlitz. Mal Kreise auf dem weißen Teil, bis der Schlitz genau so steht wie die Zunge. Dann aufstecken.', ...o },
      `${grundbild(GRUND)}${disc(X1, Y, 58, ALU)}${disc(X1, Y, 40, '#8d979b', 1.600)}<g transform="rotate(${f1(A)} ${X1} ${Y})">${box(X1 - 28, Y - 6, 56, 12, 2, STAHL)}${L(`M${X1 - 24} ${Y - 3}H${X1 + 24}`, '#fff', 2, .7)}</g>${tx(X1, 176, 'Schloss von hinten', 13, MATT)}<g id="ss2"></g>${tx(X2, 176, 'Schalter', 13, MATT)}${L('M140 96h12m-5 -6l7 6l-7 6', GELB, 3)}`, reihe(taste('Aufstecken')));
    const mal = () => { $('#ss2').innerHTML = `<g transform="translate(${f1(-da * (X2 - X1))} 0)">${box(X2 - 58, Y - 58, 116, 116, 14, '#30373a')}${disc(X2, Y, 42, '#f1f0ea')}<g transform="rotate(${f1(w)} ${X2} ${Y})">${box(X2 - 30, Y - 8, 60, 16, 2, '#23282b')}${disc(X2 + 36, Y, 3, '#b9b5a8', .8)}</g>${[[-46, -46], [46, 46]].map(([a, b]) => disc(X2 + a, Y + b, 6, '#c9cfd1', 1.200)).join('')}</g>`; }; mal();
    const schief = () => { const x = (((w - A) % 180) + 180) % 180; return Math.min(x, 180 - x); };
    const K = kreisen((g) => { if (vorbei() || drin) return; w += g * .8; if (Math.floor(w / 8) !== war) { war = Math.floor(w / 8); Ton.raste(); } mal(); });
    finger(svg, { ab: (p) => K.ab(p), zug: (p) => K.zug(p) });
    $('#gk').onclick = () => { if (vorbei() || drin) return; if (schief() > 7) { f++; Ton.nein(); brumm(40); return sag('Er steht an. Die Zunge trifft den Schlitz nicht. Mit Gewalt bricht das weiße Teil.', 'rot'); } drin = true; };
    takt(svg, (dt) => { if (vorbei()) return false; if (drin && da < 1) { da = Math.min(1, da + dt * 2.6); mal(); if (da >= 1) { Ton.klack(); brumm(20); ende(f, 'Er sitzt, und der Schlüssel dreht ihn mit.'); } } return true; });
  }

  Object.assign(Griff, { startohr, startuhr, strombild, signalbild, klemmenmess, kerzentuch, spraystoss, nockenschau, otlineal, fuehlervergleich, tacholampen, schluesselwackel, schluesseltausch, ringohm, dieselglas, spulenreihe, mittelfunken, schlauchweg, gebertausch, knopfdruck, chiplernen, schaltschlitz });
  Object.assign(GRIFFPLAN, {
    'kuehl.geber': { raus: ['gebertausch', {}], statt: ['gebertausch', { hinein: 1 }] }, 'sich.schluessel': { tun: ['chiplernen', {}] }, 'sich.zschalter': { statt: ['schaltschlitz', {}] },
    'sich.lesespule': { statt: ['passen', { punkte: [[231, 334], [231, 372]], titel: 'Ring aufstecken', text: 'Schieb den Ring gerade über das Schloss, bis beide Haken greifen. Der Draht darin ist so dünn wie ein Haar.', gut: 'Beide Haken sind eingerastet.' }] },
    'sich.crash': { tun: ['knopfdruck', {}] }, 'strom.crash': { tun: ['knopfdruck', {}] },
  });
})();
