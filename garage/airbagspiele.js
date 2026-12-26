/* Handspiele für Airbags und Gurte.
   Prüfungen: lampenwache (Selbsttest der Lampe), sitzfahrt (Sitz verschieben), sitzlampe (unter den Sitz leuchten), hupenkreis (Lenkrad durchdrehen und hupen), pruefohm (Prüfwiderstand),
   mattendruck (Sitzmatte), schlossklick (Gurtschloss), gurtzug (Gurt). Sie lesen ihre Werte aus Airbag.werte(j).
   Arbeiten: airbagruhe (warten und richtig ablegen), federmitte (Wickelfeder in die Mitte), gelbstecker (Stecker mit zweiter Sicherung), pfeilvorn (Steuergerät richtig herum).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, grundbild } = Griff, { box, disc, ring, P, L } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, A = Airbag, Z = A.ZUEND, KUNST = '#30373a', GRUND = '#4d5654', AUS = '#46524f', AN = '#ff9a3c';
  const ende = (f, t) => schluss(Math.min(3, f), t), misch = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), nah = (p, x, y, r) => Math.hypot(p[0] - x, p[1] - y) < r;
  const ader = (d, w = 4) => L(d, O, w + 2.400) + L(d, Z, w);
  /** Kleines Fenster im Tacho mit der Airbag-Lampe */
  const lampe = (x, y, an, s = 1.5) => `<g>${box(x - 24, y - 21, 48, 42, 8, '#182022')}${an ? `<circle cx="${x}" cy="${y}" r="20" fill="${AN}" opacity=".22"/>` : ''}${A.zeichen(x, y, s, an ? AN : AUS)}</g>`;

  // ---------- Prüfung: Lampen beim Einschalten ----------
  const strich = (d, f) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* [Farbe, Zeichen, wann sie von selbst ausgeht]. Öl, Ladung und Motor leuchten, bis der Motor läuft. */
  const LAMPEN = {
    oel: ['#ff5a4a', (f) => strich('M-13 1H5L13 -5M-13 1V8H4L9 -2M-6 1V-4M-9 -4H-3', f) + `<circle cx="14" cy="3" r="2.200" fill="${f}"/>`, 99], strom: ['#ff5a4a', (f) => strich('M-13 -5H13V9H-13ZM-8 -5V-9M8 -5V-9M-9 2H-4M4 2H9M6.500 -.500V4.500', f), 99],
    motor: [AN, (f) => strich('M-12 -1V8M-12 3H-8V-3H-3V-6H6V-2H10V8H5V10H-4L-8 6M-2 -10H5M1.500 -10V-6M13 0V7', f), 99], abs: [AN, (f) => ring(0, 0, 12, 2, f) + tx(0, 4, 'ABS', 11, f), 2.1],
    bremse: ['#ff5a4a', (f) => ring(0, 0, 9, 2, f) + strich('M-13 -8Q-17 0 -13 8M13 -8Q17 0 13 8M0 -5V1M0 5V5.200', f), 3.2], airbag: [AN, (f) => A.zeichen(0, 0, 1.5, f), 5],
  };
  function lampenwache(o) {
    const art = A.werte(o.j).lampe, platz = misch(Object.keys(LAMPEN)); let t = -1, motor = 0, f = 0, warm = false;
    const svg = rahmen('lampenwache', { neu: 1, ...o, text: 'Schalte die Zündung ein und lass das Zeichen mit dem Ball nicht aus den Augen. Nach ein paar Sekunden startest du den Motor.' },
      `${grundbild('#2c3532')}<path d="M22 196V96Q26 24 150 20Q274 24 278 96V196Z" fill="#14191b" stroke="${O}" stroke-width="2"/><g id="lw"></g>${tx(150, 49, '', 20, HELL, 'middle', 'id="lz"')}`,
      `${reihe(taste('Zündung an'))}${wahl([['geht', 'Von selbst aus'], ['bleibt', 'Bleibt an']])}${wahl([['kommt', 'Kommt wieder'], ['falsch', 'Mit Motor aus']])}`);
    const leuchtet = (k) => { if (t < 0) return false; if (k !== 'airbag') return LAMPEN[k][2] > 90 ? !motor : t < LAMPEN[k][2]; return { geht: t < 5, bleibt: true, kommt: t < 5 || t > 7.2, falsch: !motor }[art]; };
    const mal = () => { $('#lw').innerHTML = platz.map((k, i) => { const x = 76 + (i % 3) * 74, y = 92 + (i > 2) * 62, an = leuchtet(k), farbe = an ? LAMPEN[k][0] : AUS; return `<g transform="translate(${x} ${y})">${box(-31, -24, 62, 48, 8, '#1d2427')}${an ? `<circle r="21" fill="${farbe}" opacity=".18"/>` : ''}${LAMPEN[k][1](farbe)}</g>`; }).join(''); }; mal();
    $('#gk').onclick = () => { if (vorbei()) return; if (t < 0) { t = 0; Ton.klick(); at('#gk', { disabled: '' }); mal(); } else if (warm && !motor) { motor = t; Ton.akku(); setTimeout(Ton.surr, 300); at('#gk', { disabled: '' }); mal(); } };
    takt(svg, (dt) => { if (vorbei()) return false; if (t < 0) return true; const vor = platz.map(leuchtet).join(); t += dt * 1.3; zeig('lz', motor ? 'Motor läuft' : `${Math.floor(t)} s`); if (t > 8.5 && !warm) { warm = true; $('#gk').removeAttribute('disabled'); $('#gk').textContent = 'Motor starten'; } if (platz.map(leuchtet).join() !== vor) { Ton.tack(.3); mal(); } return true; });
    waehlt((q) => { if (!motor || t < motor + .8) return falsch(t < 0 ? 'Zuerst die Zündung einschalten.' : 'Schau bis zum Schluss zu, auch noch beim Starten.'); if (q !== art) { f++; return falsch('Das war sie nicht. Es geht nur um die Lampe mit dem Ball vor dem Bauch.'); }
      ende(f, { geht: 'Fünf Sekunden, dann aus. So gehört es.', bleibt: 'Sie hat etwas zu melden.', kommt: 'Der Selbsttest war gut, dann hat sie doch etwas gefunden.', falsch: 'Zusammen mit der Öllampe. Das ist kein Selbsttest.' }[art]); });
  }

  // ---------- Prüfung: Sitz verschieben ----------
  const SITZ = (y = 0) => P(`M-50 ${y}Q-56 -30 -36 -34H24Q38 -34 40 -20V${y}Z`, '#5b5249') + P(`M18 -30Q24 -98 38 -112Q50 -118 60 -110Q66 -100 60 -80L50 ${y}H26Z`, '#4d463f') + box(36, -138, 32, 24, 8, '#4d463f');
  function sitzfahrt(o) {
    const d = A.werte(o.j), da = new Set(), WEG = 92; let x = WEG, an = false, f = 0, zeit = 0, hell = false;
    const svg = rahmen('sitzfahrt', { neu: 1, ...o, text: 'Zieh den Sitz mit dem Finger ganz nach vorn und wieder ganz zurück. Schau dabei auf die Lampe.' },
      `${grundbild(GRUND)}<rect x="-40" y="196" width="380" height="60" fill="#3a3632"/><path d="M-40 60Q10 62 26 86V118H-40Z" fill="#33403a"/>${ring(48, 104, 30, 8, '#262c2f')}<g id="sl"></g>${box(64, 184, 216, 8, 3, '#8b969b')}<g id="sk"></g><g id="ss"></g>${tx(64, 214, 'vorn', 15, HELL, 'start')}${tx(280, 214, 'hinten', 15, HELL, 'end')}`,
      wahl([['gleich', 'Ändert nichts'], ['anders', 'Lampe ändert sich']]));
    const mal = () => { $('#ss').innerHTML = `<g transform="translate(${f1(126 + x)} 170)">${L('M-34 0V16M30 0V16', O, 8)}${L('M-34 0V16M30 0V16', '#8b969b', 5)}${SITZ()}${box(-52, 2, 16, 6, 3, ROT)}</g>`; $('#sk').innerHTML = ader(`M40 196Q${f1(70 + x * .2)} ${f1(206 - x * .16)} ${f1(120 + x)} 178`, 3); $('#sl').innerHTML = lampe(46, 40, hell); };
    const soll = () => { const p = x / WEG; if (!d.sitz) return d.lampe !== 'geht'; return p < .3 ? true : p > .62 ? false : Math.random() < .5; }; hell = soll(); da.add(12); mal();
    finger(svg, { ab: (p) => { an = !vorbei() && p[1] > 24; }, zug: (p, w) => { if (!an || vorbei()) return; const a = Math.round(x / WEG * 12); x = enge(x + w[0], 0, WEG); const b = Math.round(x / WEG * 12); for (let q = Math.min(a, b); q <= Math.max(a, b); q++) da.add(q); if (a !== b) Ton.raste(); mal(); }, auf: () => { an = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; zeit += dt; if (zeit > .09) { zeit = 0; const n = soll(); if (n !== hell) { hell = n; if (d.sitz) Ton.tack(.2); mal(); } } return true; });
    waehlt((q) => { if (da.size < 13) return falsch('Zuerst den ganzen Weg, von hinten bis ganz nach vorn.'); if ((q === 'anders') !== !!d.sitz) { f++; return falsch('Schau noch einmal auf die Lampe, während der Sitz fährt.'); } ende(f, d.sitz ? 'Die Lampe reagiert auf den Sitz.' : 'Der Lampe ist es egal, wo der Sitz steht.'); });
  }

  // ---------- Prüfung: unter den Sitz leuchten ----------
  function sitzlampe(o) {
    const u = A.werte(o.j).unterm, orte = misch([[88, 96], [150, 74], [214, 102]]), [st, , ka] = orte, licht = { st: 0, ka: 0 }; let p = [150, 206], an = false, f = 0, bereit = false;
    const kram = [[54, 160, disc(0, 0, 8, '#c9a24a', 1.2) + disc(14, 5, 6, '#b9bfc1', 1.2)], [238, 158, P('M-5 -9Q0 -14 5 -9V-3L9 1L5 3V9H1V4H-1V9H-5V3L-9 1L-5 -3Z', '#c23a2d', 1)], [150, 150, `<g transform="rotate(24)">${box(-26, -3, 46, 6, 2, '#3d5f7d')}<path d="M20 -3L28 0L20 3Z" fill="#dfe5e7"/></g>`]];
    const stecker = u === 'offen' ? `${ader('M-46 -10Q-30 -14 -22 -4', 3)}${box(-24, -11, 24, 20, 4, '#e8b91c')}<g transform="rotate(12) translate(7 -1)">${box(0, -10, 24, 19, 3, Z)}${L('M-4 -5H0M-4 0H0M-4 5H0', '#b98a3a', 2)}${box(4, -16, 12, 5, 2, ROT)}</g>` : `${ader('M-46 -10Q-30 -14 -22 -4', 3)}${box(-24, -11, 24, 20, 4, '#e8b91c')}${box(0, -10, 24, 19, 3, Z)}${box(-6, -15, 12, 5, 2, ROT)}`;
    const kabel = u === 'geklemmt' ? `${box(-34, 2, 68, 8, 3, '#8b969b')}${ader('M-36 -14Q-14 -12 -6 6Q8 14 34 -10', 4)}${L('M-10 2l5 -6M-5 6l6 -5M0 9l5 -6', '#d98a4a', 2)}` : `${box(-34, 12, 68, 8, 3, '#8b969b')}${ader('M-36 -14Q-16 6 6 -4Q20 -12 34 -8', 4)}${box(-6, -8, 10, 12, 3, '#262c2f')}`;
    const svg = rahmen('sitzlampe', { neu: 1, ...o, text: 'Es ist finster da unten. Führ die Taschenlampe mit dem Finger und schau dir den gelben Stecker und das gelbe Kabel genau an.' },
      `<defs><radialGradient id="sg"><stop offset="0" stop-color="#000"/><stop offset=".62" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="sm"><rect x="-40" y="-20" width="380" height="280" fill="#fff"/><circle id="sc" r="56" fill="url(#sg)"/></mask></defs>${grundbild('#5b534a')}<path d="M-40 -20H340V40Q150 58 -40 40Z" fill="#3b352f"/>${L('M10 44Q40 60 70 46T130 50T190 46T250 50T300 44', '#8b969b', 3)}${kram.map(([x, y, q]) => `<g transform="translate(${x} ${y})">${q}</g>`).join('')}<g transform="translate(${st[0]} ${st[1]})">${stecker}</g><g transform="translate(${ka[0]} ${ka[1]})">${kabel}</g><rect x="-40" y="-20" width="380" height="280" fill="#0a0d0e" opacity=".93" mask="url(#sm)" pointer-events="none"/>`,
      wahl([['', 'Alles gut'], ['offen', 'Stecker offen'], ['geklemmt', 'Kabel klemmt']]));
    const mal = () => at('#sc', { cx: f1(p[0]), cy: f1(p[1] - 34) }); mal(); // der Lichtkegel steht über dem Finger, sonst sieht man ihn nicht
    finger(svg, { ab: (q) => { an = !vorbei(); p = q; mal(); }, zug: (q) => { if (an) { p = q; mal(); } }, auf: () => { an = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; const q = [p[0], p[1] - 34]; if (nah(q, ...st, 34)) licht.st += dt; if (nah(q, ...ka, 34)) licht.ka += dt; if (!bereit && licht.st > .7 && licht.ka > .7) { bereit = true; Ton.klick(); sag('Stecker und Kabel hast du gesehen. Was sagst du?', 'gut'); } return true; });
    waehlt((q) => { if (!bereit) return falsch(licht.st < .7 ? 'Den gelben Stecker hast du dir noch nicht angeschaut.' : 'Das gelbe Kabel hast du dir noch nicht angeschaut.'); if (q !== u) { f++; return falsch('Leucht noch einmal hin. Der Stecker hat zwei Hälften, das Kabel gehört in seine Halterung.'); }
      ende(f, { '': 'Stecker zu, Kabel frei. Die Münzen darfst du dem Kunden geben.', offen: 'Er steht einen halben Zentimeter offen.', geklemmt: 'Die Schiene hat das Kabel erwischt.' }[u]); });
  }

  // ---------- Prüfung: Lenkrad ganz durchdrehen und hupen ----------
  function hupenkreis(o) {
    const art = A.werte(o.j).hupe, X = 112, Y = 106, MAX = 540, ZONE = { links: [-MAX, -430], mitte: [-120, 120], rechts: [430, MAX] }, da = {}; let w = 0, f = 0, ton = 0, still = false, dreht = false, raste = 0;
    const kr = kreisen((g) => { const war = w; w = enge(w + g * 1.6, -MAX, MAX); raste += Math.abs(w - war); if (raste > 60) { raste = 0; Ton.wisch(); } if (Math.abs(w) === MAX && Math.abs(war) < MAX) { Ton.klack(); brumm(25); } mal(); });
    const svg = rahmen('hupenkreis', { neu: 1, ...o, text: 'Dreh das Lenkrad im Kreis bis zu beiden Anschlägen. Tipp in der Mitte auf die Hupe: einmal links, einmal geradeaus, einmal rechts.' },
      `${grundbild('#3c4744')}<g id="hr"></g><g id="hw"></g>${Object.keys(ZONE).map((k, i) => `${box(206, 28 + i * 46, 84, 38, 8, '#24312b')}${tx(216, 53 + i * 46, k, 16, HELL, 'start')}<g id="z${k}"></g>`).join('')}${box(40, 194, 220, 10, 5, '#24312b')}<circle id="hp" cy="199" r="8" fill="${GELB}" stroke="${O}"/>`,
      wahl([['', 'Hupt immer'], ['halb', 'Nicht überall'], ['stumm', 'Hupt nie']]));
    const mal = () => { $('#hr').innerHTML = `<g transform="translate(${X} ${Y}) rotate(${f1(w)})">${A.lenkrad(0, 0, 70)}${P('M-26 -16Q0 -26 26 -16L22 16Q0 26 -22 16Z', '#3a4246')}<path d="M-12 -3H-5L7 -10V10L-5 3H-12Z" fill="#aeb9bd"/></g>`; at('#hp', { cx: f1(150 + w / MAX * 102) }); }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; if (nah(p, X, Y, 26)) { dreht = false; hupen(); } else { dreht = true; kr.ab(p); } }, zug: (p) => { if (dreht && !vorbei()) kr.zug(p); } });
    function hupen() {
      still = art === 'stumm' || (art === 'halb' && w < -250); ton = .5; if (still) Ton.tack(.3); else Ton.pfeif(420, .4, .05); const k = Object.keys(ZONE).find((q) => w >= ZONE[q][0] && w <= ZONE[q][1]);
      if (!k) return sag('Hier zwischendrin zählt es nicht. Dreh bis zum Anschlag.'); da[k] = still ? 'still' : 'laut'; $(`#z${k}`).innerHTML = still ? `<path d="M266 ${40 + Object.keys(ZONE).indexOf(k) * 46}l14 14m0 -14l-14 14" stroke="#ff7a68" stroke-width="4" stroke-linecap="round"/>` : `<path d="M265 ${48 + Object.keys(ZONE).indexOf(k) * 46}l6 7l11 -14" fill="none" stroke="#7fdc9a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    takt(svg, (dt) => { if (vorbei()) return false; if (ton > 0) { ton -= dt; $('#hw').innerHTML = still || ton <= 0 ? '' : [34, 46, 58].map((r) => `<circle cx="${X}" cy="${Y}" r="${f1(r + (1 - ton * 2) * 12)}" fill="none" stroke="${GELB}" stroke-width="3" opacity="${f1(ton)}"/>`).join(''); } return true; });
    waehlt((q) => { const fehlt = Object.keys(ZONE).filter((k) => !da[k]); if (fehlt.length) return falsch({ links: 'Am linken Anschlag hast du noch nicht gehupt.', mitte: 'Geradeaus hast du noch nicht gehupt.', rechts: 'Am rechten Anschlag hast du noch nicht gehupt.' }[fehlt[0]]); if (q !== art) { f++; return falsch('Schau auf die drei Felder rechts im Bild.'); } ende(f, { '': 'Von Anschlag bis Anschlag Verbindung.', halb: 'Links reißt die Verbindung ab.', stumm: 'Kein Kontakt, in keiner Stellung.' }[art]); });
  }

  // ---------- Prüfung: Prüfwiderstand statt Airbag ----------
  const wider = (f1_, f2) => `${L('M-24 0H24', '#aab4b8', 3)}${box(-14, -8, 28, 16, 6, '#d8c49a')}${box(-9, -8, 4, 16, 0, f1_, 'stroke="none"')}${box(-1, -8, 4, 16, 0, f2, 'stroke="none"')}`;
  const DINGE = { messer: ['Messgerät', () => box(-15, -20, 30, 38, 5, GELB) + box(-10, -15, 20, 11, 2, '#b9c7a8') + disc(0, 7, 6, NACHT, 1)], draht: ['0 Ohm', () => L('M-22 8Q0 -26 22 8', O, 7) + L('M-22 8Q0 -26 22 8', '#d98a4a', 4)], zwei: ['2 Ohm', () => wider('#c23a2d', '#c9a24a')], tausend: ['2000 Ohm', () => wider('#c23a2d', '#23282b')] };
  function pruefohm(o) {
    const d = A.werte(o.j), weg = d.kreis > 99, l = misch(Object.keys(DINGE)), heim = (k) => [44 + l.indexOf(k) * 71, 176]; let hand = null, p = [0, 0], drin = false, t = 0, f = 0, liest = false;
    const svg = rahmen('pruefohm', { neu: 1, ...o, text: 'Die Batterie ist ab, gewartet hast du auch, und der Airbag liegt auf der Werkbank. Womit prüfst du jetzt den Weg bis ins Lenkrad? Zieh es auf den gelben Stecker.' },
      `${grundbild(GRUND)}${ring(88, 78, 66, 12, '#262c2f')}${box(28, 70, 34, 18, 4, KUNST)}${box(114, 70, 34, 18, 4, KUNST)}${disc(88, 78, 32, '#2b3134')}${ader('M88 58Q104 66 92 80', 3.5)}<g id="pz">${box(74, 78, 30, 20, 4, Z)}${L('M80 88h18', '#8a6a10', 2)}</g>${box(176, 26, 112, 84, 10, '#2f4f6b')}${box(184, 34, 96, 58, 4, '#14251f')}${tx(232, 54, 'Airbag Fahrer', 13, '#8fae9c')}${tx(232, 80, '', 17, '#dfe9e4', 'middle', 'id="pd"')}${box(6, 146, 288, 70, 8, '#8a6f4d')}<g id="pt"></g>`,
      wahl([['gut', 'Weg in Ordnung'], ['weg', 'Unterbrochen']]));
    const mal = () => { $('#pt').innerHTML = l.map((k) => { const [hx, hy] = heim(k), [x, y] = hand === k ? p : [hx, hy]; return drin && k === 'zwei' ? `<g transform="translate(89 112)">${DINGE[k][1]()}</g>${L('M66 112Q66 98 80 96M112 112Q112 98 98 96', '#aab4b8', 2.500)}` : `<g transform="translate(${f1(x)} ${f1(y - 6)})">${DINGE[k][1]()}</g>${tx(hx, 208, DINGE[k][0], 13, '#fff7e4')}`; }).join(''); }; mal();
    finger(svg, { ab: (q) => { if (vorbei() || drin) return; hand = l.find((k) => nah(q, ...heim(k), 32)) || null; p = q; if (hand) { Ton.klick(); mal(); } }, zug: (q) => { if (!hand) return; p = q; mal(); }, auf: (q) => {
      if (!hand) return; const k = hand; hand = null; if (nah(q, 89, 88, 40)) {
        if (k === 'zwei') { drin = true; Ton.klack(); brumm(20); sag('Eingesteckt, Batterie wieder dran. Der Tester misst.'); } else { f++; falsch({ messer: 'Finger weg! Ein Messgerät schickt selbst Strom hinaus. So etwas gewöhnt man sich an einer Airbag-Leitung gar nicht erst an.', draht: 'Mit 0 Ohm meldet der Tester nur einen Kurzschluss. Gesucht ist etwas, das sich wie ein gesunder Airbag anfühlt.', tausend: 'Viel zu viel. Ein gesunder Airbag hat rund 2 Ohm.' }[k]); }
      } mal();
    } });
    takt(svg, (dt) => { if (vorbei()) return false; if (!drin || liest) return true; t += dt; zeig('pd', '. '.repeat(1 + Math.floor(t * 3) % 3)); if (t > 1.6) { liest = true; Ton.pling(); zeig('pd', weg ? 'unterbrochen' : `${komma(d.kreis, 1)} Ohm`); } return true; });
    waehlt((q) => { if (!liest) return falsch(drin ? 'Der Tester misst noch.' : 'Steck zuerst etwas statt dem Airbag ein.'); if ((q === 'weg') !== weg) { f++; return falsch('Normal sind 1,7 bis 4,5 Ohm. Lies noch einmal ab.'); } ende(f, weg ? 'Auch ohne Airbag unterbrochen. Der Fehler liegt davor.' : 'Der Weg bis hierher stimmt.'); });
  }

  // ---------- Prüfung: Sitzmatte ----------
  function mattendruck(o) {
    const d = A.werte(o.j), tot = d.matte > 6000, FLECK = [[100, 58], [100, 112], [100, 164]], da = [0, 0, 0]; let p = null, wert = d.matte, f = 0;
    const svg = rahmen('mattendruck', { neu: 1, ...o, text: 'Das Messgerät hängt am Stecker der Matte. Halt den Finger vorn, in der Mitte und hinten je kurz auf den Sitz und schau, was sich tut.' },
      `${grundbild(GRUND)}${P('M22 34Q22 20 38 20H162Q178 20 178 34V186Q178 204 160 204H40Q22 204 22 186Z', '#5b5249')}${P('M42 40H158V186H42Z', '#cfd6cf')}${[58, 86, 114, 142].map((x) => L(`M${x} 46V180`, '#b5892a', 2)).join('')}${[58, 112, 164].map((y) => L(`M48 ${y}H152`, '#b5892a', 2)).join('')}${tot ? L('M92 104L108 120', O, 2) : ''}${FLECK.map((q, i) => `<circle id="mf${i}" cx="${q[0]}" cy="${q[1]}" r="20" fill="none" stroke="${GELB}" stroke-width="3" stroke-dasharray="6 5"/>`).join('')}<g id="mh"></g>${box(196, 34, 90, 148, 12, GELB)}${box(206, 46, 70, 42, 4, '#b9c7a8')}${tx(241, 76, '', 22, O, 'middle', 'id="mz"')}${disc(241, 132, 25, NACHT)}${L('M241 132L228 116', HELL, 4)}${ader('M178 190H214V182', 3)}`,
      wahl([['gut', 'Passt'], ['weg', 'Unterbrochen']]));
    finger(svg, { ab: (q) => { if (!vorbei()) p = q; }, zug: (q) => { if (p) p = q; }, auf: () => { p = null; $('#mh').innerHTML = ''; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; const auf = p && p[0] > 30 && p[0] < 170 && p[1] > 26 && p[1] < 200, i = auf ? FLECK.findIndex((q) => Math.abs(p[1] - q[1]) < 27) : -1; if (i >= 0) { const war = da[i]; da[i] += dt; if (war < .55 && da[i] >= .55) { Ton.klick(); at(`#mf${i}`, { stroke: GRUEN, 'stroke-dasharray': 'none' }); } }
      wert += ((auf ? d.matte * .34 : d.matte) - wert) * Math.min(1, dt * 5); zeig('mz', tot ? 'OL' : `${Math.round(wert / 5) * 5} Ω`); if (auf) $('#mh').innerHTML = `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="26" fill="#1b2023" opacity=".28"/>`; return true;
    });
    waehlt((q) => { if (da.some((x) => x < .55)) return falsch('Drück zuerst an allen drei Stellen.'); if ((q === 'weg') !== tot) { f++; return falsch(tot ? 'OL heißt: unendlich viel Widerstand.' : 'Leer sollen es 350 bis 1200 Ohm sein.'); } ende(f, tot ? 'Hier geht nichts mehr durch, egal wo man drückt.' : 'Sie merkt jeden Druck.'); });
  }

  // ---------- Prüfung: Gurtschloss ----------
  function schlossklick(o) {
    const klebt = !!A.werte(o.j).schloss, OBEN = 44, DRIN = 112; let y = OBEN, drin = false, an = false, n = 0, f = 0, leuchtet = true, spring = false, klemmt = false;
    const svg = rahmen('schlossklick', { neu: 1, ...o, text: 'Zieh die Zunge hinunter ins Schloss. Dann tipp auf den roten Knopf. Dreimal, und horch dabei.' },
      `${grundbild('#4a443d')}<g id="kz"></g>${box(112, 118, 76, 104, 10, KUNST)}${box(124, 112, 52, 10, 3, '#14181a')}<g id="kk"></g><g id="kl"></g>${tx(52, 196, '', 17, HELL, 'middle', 'id="kn"')}`, wahl([['gut', 'Rastet sauber'], ['klebt', 'Klebt']]));
    const mal = () => {
      $('#kz').innerHTML = `${L(`M150 ${f1(y - 34)}Q170 ${f1(y - 70)} 300 -10`, '#1b2023', 24)}${L(`M150 ${f1(y - 34)}Q170 ${f1(y - 70)} 300 -10`, '#59636a', 19)}${box(122, y - 34, 56, 22, 6, KUNST)}${P(`M132 ${f1(y - 14)}H168V${f1(y + 22)}Q168 ${f1(y + 30)} 160 ${f1(y + 30)}H140Q132 ${f1(y + 30)} 132 ${f1(y + 22)}Z`, STAHL)}${box(142, y - 2, 16, 12, 3, '#4a443d')}`;
      $('#kk').innerHTML = box(126, 128, 48, 24, 5, ROT) + (klebt ? P('M124 156Q136 150 146 158T172 154L170 172Q150 164 128 174Z', '#5a3a1e', 0) : '') + tx(150, 145, 'PRESS', 12, '#ffe9e4');
      $('#kl').innerHTML = `${box(24, 30, 56, 50, 9, '#182022')}<g transform="translate(52 55)" fill="none" stroke="${leuchtet ? '#ff5a4a' : AUS}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"><circle cx="0" cy="-12" r="4.500"/><path d="M-8 14V2Q-8 -4 0 -4T8 2V14M-7 -2L8 12"/></g>`; zeig('kn', `${n} von 3`);
    }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; if (drin && !klemmt && nah(p, 150, 140, 34)) return loesen(); an = Math.abs(p[0] - 150) < 60 && p[1] < y + 44; }, zug: (p, w) => {
      if (!an || vorbei()) return; if (klemmt) { y = Math.max(OBEN, y + Math.min(0, w[1]) * .4); if (y < 78) { klemmt = drin = false; an = false; leuchtet = true; Ton.knarz(); spring = true; } return mal(); }
      if (drin) return; y = enge(y + w[1], OBEN, DRIN); if (y >= DRIN - 1) { drin = true; an = false; n = Math.min(3, n + 1); if (klebt && n !== 2) { Ton.knarz(); leuchtet = true; } else { Ton.klick(); Ton.klack(); brumm(20); leuchtet = false; } } mal();
    }, auf: () => { an = false; if (!drin) spring = true; } });
    function loesen() { if (klebt) { klemmt = true; Ton.tack(.4); sag('Der Knopf ist gedrückt, aber sie kommt nicht. Zieh sie heraus.'); } else { drin = false; spring = true; leuchtet = true; Ton.plopp(); } mal(); }
    takt(svg, (dt) => { if (vorbei()) return false; if (spring && !an && !drin) { y = Math.max(OBEN, y - dt * 260); if (y <= OBEN) spring = false; mal(); } return true; });
    waehlt((q) => { if (n < 3) return falsch('Dreimal hinein und wieder heraus, vorher sagt das wenig.'); if ((q === 'klebt') !== klebt) { f++; return falsch(klebt ? 'Bei wie vielen Versuchen hat es geklickt?' : 'Sie ist jedes Mal eingerastet und von selbst herausgesprungen.'); } ende(f, klebt ? 'Kein klares Klicken, und die Zunge klebt fest.' : 'Drei klare Klicks, und die Lampe folgt.'); });
  }

  // ---------- Prüfung: Gurt langsam und ruckartig ----------
  function gurtzug(o) {
    const steht = !!A.werte(o.j).gurt, ZIEL = 126; let e = 0, an = false, sperrt = false, langsam = false, ruck = false, zug = 0, f = 0, probiert = 0, w = 0;
    const svg = rahmen('gurtzug', { neu: 1, ...o, text: 'Nimm die Zunge und zieh den Gurt langsam nach links bis zum gelben Strich. Lass ihn zurückrollen, und dann zieh einmal mit einem Ruck.' },
      `${grundbild(GRUND)}${P('M232 -20H300V240H240Z', '#48534f')}${L('M92 26V196', GELB, 3)}<g id="gb"></g>${box(222, 156, 60, 58, 7, 'url(#mGuss)')}${steht ? P('M214 150Q236 138 250 152T286 150L282 170Q250 158 220 172Z', '#14181a', 0, 'opacity=".75"') : ''}<g id="gd"></g>${box(238, 34, 32, 18, 6, KUNST)}${tx(92, 214, 'bis hierher', 14, GELB)}`, wahl([['gut', 'Rollt und sperrt'], ['steht', 'Steht fest']]));
    const mal = () => { const x = 222 - e, y = 70 + e * .22; $('#gb').innerHTML = `${L('M256 160V46', O, 17)}${L('M256 160V46', '#59636a', 13)}${L(`M252 44L${f1(x + 14)} ${f1(y)}`, O, 17)}${L(`M252 44L${f1(x + 14)} ${f1(y)}`, '#59636a', 13)}<g transform="translate(${f1(x)} ${f1(y)}) rotate(-14)">${box(-6, -13, 26, 26, 6, KUNST)}${P('M-6 -9H-28Q-34 -9 -34 -3V3Q-34 9 -28 9H-6Z', STAHL)}${box(-24, -4, 10, 8, 2, '#4a443d')}</g>`; $('#gd').innerHTML = `<g transform="rotate(${f1(-e * 4)} 252 186)">${disc(252, 186, 18, '#8d979b')}${L('M252 172V200M238 186H266', '#59646a', 3)}</g>${sperrt ? `<circle cx="252" cy="186" r="24" fill="none" stroke="${ROT}" stroke-width="4"/>` : ''}`; }; mal();
    finger(svg, { ab: (p) => { an = !vorbei() && nah(p, 206 - e, 70 + e * .22, 46); w = 0; }, zug: (p, d) => { if (an && !vorbei()) zug += -d[0]; }, auf: () => { if (an && steht && w > 24) { probiert++; Ton.knarz(); brumm(30); langsam = probiert > 0; ruck = probiert > 1; sag(probiert > 1 ? 'Auch mit einem Ruck: Er rührt sich nicht.' : 'Er gibt keinen Zentimeter nach. Versuch es noch einmal, mit einem Ruck.'); } an = false; if (sperrt) sperrt = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; const v = zug / Math.max(dt, .001);
      if (an && zug) { w += Math.abs(zug); if (steht) e = Math.min(3, Math.max(0, w / 20)); else if (!sperrt) { if (v > 620 && e > 8) { sperrt = true; Ton.klack(); brumm(40); if (langsam) { ruck = true; sag('Gesperrt, sofort. So hält er dich fest.', 'gut'); } else sag('Das war schon ein Ruck, und er hat gesperrt. Jetzt noch einmal langsam.'); ruck = true; } else { e = enge(e + zug, 0, 150); if (Math.random() < .2) Ton.raste(); if (e >= ZIEL && !langsam) { langsam = true; Ton.klick(); sag(ruck ? 'Rollt leicht ab. Was sagst du?' : 'Rollt leicht ab. Lass los, und dann mit einem Ruck.', 'gut'); } } } mal(); }
      zug = 0; if (!an && e > 0) { e = Math.max(0, e - dt * 190); if (Math.random() < dt * 14) Ton.raste(); mal(); } return true;
    });
    waehlt((q) => { if (!langsam || !ruck) return falsch(langsam ? 'Jetzt fehlt noch der Ruck.' : 'Zieh ihn zuerst langsam bis zum Strich.'); if ((q === 'steht') !== steht) { f++; return falsch(steht ? 'Hat er sich denn bewegt?' : 'Er ist gelaufen und hat beim Ruck gesperrt.'); } ende(f, steht ? 'Da rollt nichts mehr. Und der Ruß unten hat einen Grund.' : 'Läuft leicht und hält, wenn es darauf ankommt.'); });
  }

  // ---------- Airbag abnehmen: warten und richtig ablegen ----------
  function airbagruhe(o) {
    let s = 0, t = 0, oben = false, p = [150, 60], an = false, f = 0, weit = 0;
    const svg = rahmen('airbagruhe', { titel: 'Airbag abnehmen', text: 'Die Batterie ist ab, aber das Steuergerät hat eigene Kondensatoren. Warte, bis die Uhr eine Minute voll hat. Hier geht das schneller als in echt.', ...o }, `${grundbild('#5a625e')}<g id="ab"></g>`, reihe(taste('Airbag abnehmen')));
    const modul = (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})${oben ? '' : ' rotate(180)'}">${P('M-44 6Q-40 -26 0 -28Q40 -26 44 6Z', '#3a4246')}${tx(0, -6, 'AIRBAG', 13, '#aeb9bd')}${P('M-36 6H36L30 26H-30Z', 'url(#mAlu)')}${box(-10, 24, 20, 9, 3, Z)}</g>`;
    const mal = () => {
      if (!s) { const w = t / 60 * 360; $('#ab').innerHTML = `${A.lenkrad(84, 106, 66)}${P('M56 90Q84 78 112 90L107 124Q84 134 61 124Z', '#3a4246')}${tx(84, 113, 'AIRBAG', 13, '#aeb9bd')}${disc(222, 104, 54, '#30383c')}${disc(222, 104, 47, '#f1f2ee')}${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 222 104)">${L('M222 62v7', O, 2.400)}</g>`).join('')}<path d="M222 104V66" stroke="${ROT}" stroke-width="4" stroke-linecap="round" transform="rotate(${f1(w)} 222 104)"/>${disc(222, 104, 5, O)}${tx(222, 182, `${Math.floor(t)} s`, 19, HELL)}`; return; }
      $('#ab').innerHTML = `${box(-40, 158, 380, 14, 0, '#8a6f4d')}<rect x="-40" y="172" width="380" height="80" fill="#6d5539"/>${box(24, 122, 44, 36, 4, '#3d5f7d')}${tx(46, 146, 'Schrauben', 9, '#dfe9f0')}<rect x="100" y="150" width="104" height="8" fill="${GELB}" opacity=".8" class="nz"/><g transform="translate(262 130)">${box(-24, -14, 40, 22, 6, '#c23a2d')}${box(-6, 6, 13, 24, 4, NACHT)}${box(-38, -9, 16, 12, 2, STAHL)}<path d="M-44 -8q-8 -3 -14 0m14 6q-8 -3 -14 0" stroke="#ffb36a" stroke-width="2.500" fill="none"/></g>${modul(...p)}`;
    }; mal();
    $('#gk').onclick = () => { if (vorbei()) return; if (!s) { if (t < 60) { f++; return falsch('Noch nicht. In den Kondensatoren steckt noch genug Strom für eine Zündung.'); } s = 1; Ton.klack(); $('#gk').textContent = 'Umdrehen'; mal(); return sag('Abgesteckt. Leg ihn auf das gelbe Feld, aber überleg dir, wie herum. Trag ihn dabei nie vor dem Bauch.'); } oben = !oben; Ton.wisch(); mal(); };
    finger(svg, { ab: (q) => { an = !vorbei() && s === 1 && nah(q, ...p, 54); weit = 0; }, zug: (q, d) => { if (!an) return; p = [enge(p[0] + d[0], 30, 270), enge(p[1] + d[1], 34, 128)]; weit += Math.abs(d[0]) + Math.abs(d[1]); mal(); }, auf: () => {
      if (!an || vorbei()) return; an = false; if (weit < 6 || p[1] < 104) return; if (p[0] > 204) { f++; p = [150, 60]; mal(); return falsch('Neben das Heißluftgerät? Heißer als 85 Grad darf er nie werden.'); } if (p[0] < 98) { f++; p = [150, 60]; mal(); return falsch('Nicht zu den Schrauben. Rundherum muss es frei sein, und auf ihm liegt nie etwas.'); }
      p = [152, oben ? 125 : 130]; mal(); if (!oben) { f++; setTimeout(() => { if (!vorbei()) { p = [150, 60]; mal(); } }, 500); return falsch('So herum wäre er ein Geschoss. Geht er los, muss der Sack nach oben weg, also das Polster nach oben.'); } ende(f, 'Polster nach oben, nichts darauf und nichts daneben.');
    } });
    takt(svg, (dt) => { if (vorbei()) return false; if (!s && t < 60) { const a = Math.floor(t); t = Math.min(60, t + dt * 13); if (Math.floor(t) !== a && Math.floor(t) % 5 === 0) Ton.tack(.2); mal(); if (t >= 60) sag('Eine Minute. Jetzt ist kein Strom mehr da.', 'gut'); } return true; });
  }

  // ---------- Wickelfeder in die Mitte ----------
  function federmitte(o) {
    const ganz = 5 + Math.floor(Math.random() * 3), H = ganz / 2, X = 116, Y = 108; let q = (Math.random() < .5 ? -1 : 1) * rnd(.6, H - .4), seit = null, zuviel = 0, f = 0, war = 0; // q = Umdrehungen neben der Mitte, seit = beim letzten Anschlag
    const kr = kreisen((g) => { if (vorbei()) return; const alt = q, d = g / 360 * 2.2; q = enge(q + d, -H, H); if (Math.abs(q) === H) { zuviel += Math.abs(d); if (Math.abs(alt) < H) { Ton.klack(); brumm(30); seit = Math.sign(q); sag('Anschlag. Zähl von hier die Umdrehungen bis zum anderen Anschlag.'); } else if (zuviel > .9) { zuviel = 0; f++; Ton.knarz(); falsch('Nicht mit Gewalt! Am Anschlag reißt das Band.'); } } else zuviel = 0; war += Math.abs(q - alt); if (war > .25) { war = 0; Ton.wisch(); } mal(); });
    const svg = rahmen('federmitte', { titel: 'Wickelfeder in die Mitte drehen', text: 'Dreh sie mit dem Finger sanft bis zum Anschlag. Dann zähl die Umdrehungen bis zum anderen Anschlag, und dreh genau die Hälfte zurück.', ...o },
      `${grundbild(GRUND)}<g id="fb"></g>${box(216, 58, 78, 96, 9, '#24312b')}${tx(255, 80, 'seit dem', 13, '#8fa39a')}${tx(255, 95, 'Anschlag', 13, '#8fa39a')}${tx(255, 126, '–', 26, HELL, 'middle', 'id="fz"')}${tx(255, 144, 'Drehungen', 12, '#8fa39a')}`, reihe(taste('So einbauen')));
    const mal = () => {
      const n = 3 + (q + H) * .7, a0 = q * 6.283, band = Array.from({ length: 150 }, (_, i) => { const u = i / 149, a = a0 + u * n * 6.283, r = 30 + u * 46; return `${i ? 'L' : 'M'}${f1(X + Math.cos(a) * r)} ${f1(Y + Math.sin(a) * r)}`; }).join('');
      $('#fb').innerHTML = `${disc(X, Y, 92, KUNST)}${disc(X, Y, 80, '#1d2427')}<path d="${band}" fill="none" stroke="${Z}" stroke-width="3"/><g transform="rotate(${f1(q * 360)} ${X} ${Y})">${disc(X, Y, 29, '#59656a')}${disc(X, Y, 13, '#1d2427')}${P(`M${X} ${Y - 28}l-7 11h14z`, GELB, 1.2)}</g>${P(`M${X} ${Y - 78}l-8 -13h16z`, GELB, 1.2)}${box(X - 16, Y + 84, 32, 14, 3, Z)}`;
      zeig('fz', seit === null ? '–' : komma(Math.abs(q - seit * H), 1));
    }; mal();
    finger(svg, { ab: kr.ab, zug: kr.zug });
    $('#gk').onclick = () => { if (vorbei()) return; if (Math.abs(q) > .17) { f++; return falsch(seit === null ? 'Woher weißt du, dass das die Mitte ist? Dreh zuerst bis zum Anschlag.' : 'Das ist nicht die Mitte. Auf einer Seite wäre das Band zu früh zu Ende, und beim ersten Einparken reißt es.'); } ende(f, `Von Anschlag zu Anschlag ${ganz} Umdrehungen, also ${komma(H, 1)} zurück. Nach beiden Seiten gleich viel Luft.`); };
  }

  // ---------- Gelber Stecker mit zweiter Sicherung ----------
  function gelbstecker(o) {
    const putzt = !!o.putzen, dreck = putzt ? [1, 1, 1] : [0, 0, 0]; let s = putzt ? 0 : 1, x = 86, riegel = 0, an = '', f = 0, ruck = 0;
    const TEXT = ['Zuerst die Kontakte: Wisch mit dem Finger darüber, bis sie glänzen.', 'Schieb die rechte Hälfte hinein, bis es klickt.', 'Es hat geklickt. Jetzt drück die rote zweite Sicherung hinunter.', 'Und jetzt die Probe: Zieh kräftig an der rechten Hälfte.'];
    const svg = rahmen('gelbstecker', { titel: 'Gelben Stecker einrasten', ...o, text: o.text ? `${o.text} ${TEXT[s]}` : TEXT[s] }, `${grundbild(GRUND)}<g id="yb"></g>`, '');
    const mal = () => {
      $('#yb').innerHTML = `${ader('M-40 118H60', 9)}${ader(`M${f1(214 + x)} 118H340`, 9)}${[0, 1, 2].map((i) => `${box(132, 92 + i * 18, 46, 8, 2, '#d8b45a')}${dreck[i] > 0 ? `<rect x="134" y="${92 + i * 18}" width="42" height="8" fill="#6b7f78" opacity="${f1(dreck[i])}"/>` : ''}`).join('')}${box(52, 78, 88, 78, 8, '#e8b91c')}${box(62, 88, 40, 58, 4, '#c9971a')}
        ${P(`M${f1(128 + x)} 82H${f1(210 + x)}Q${f1(218 + x)} 82 ${f1(218 + x)} 90V144Q${f1(218 + x)} 152 ${f1(210 + x)} 152H${f1(128 + x)}Z`, Z, 2, `opacity="${x > 60 && s < 1 ? 1 : .96}"`)}${box(146 + x, 96, 44, 42, 4, '#d9a81e')}<g transform="translate(${f1(150 + x)} ${f1(46 + riegel * 22)})">${box(-20, 0, 40, 34, 5, ROT)}${L('M-10 10H10M-10 17H10', '#ffd9d2', 2.500)}</g>${s === 2 ? `<path d="M150 14v20m-7 -8l7 9l7 -9" fill="none" stroke="${GELB}" stroke-width="4" class="nz"/>` : ''}${s === 3 ? `<path d="M236 60h30m-8 -7l9 7l-9 7" fill="none" stroke="${GELB}" stroke-width="4" class="nz"/>` : ''}`;
    }; mal();
    const weiter = () => { s++; sag(TEXT[s], 'gut'); mal(); };
    finger(svg, { ab: (p) => { if (vorbei()) return; if (nah(p, 150 + x, 62 + riegel * 22, 30)) { an = 'riegel'; if (s < 2) { f++; falsch('Die zweite Sicherung geht nur zu, wenn der Stecker ganz drin ist. Genau dafür gibt es sie.'); an = ''; } } else an = s === 0 ? 'putz' : 'zug'; ruck = 0; }, zug: (p, d) => {
      if (vorbei() || !an) return; if (an === 'putz') { if (p[0] > 120 && p[0] < 190 && p[1] > 80 && p[1] < 150) { const i = enge(Math.round((p[1] - 96) / 18), 0, 2); dreck[i] = Math.max(0, dreck[i] - Math.abs(d[0]) / 130); if (Math.random() < .2) Ton.wisch(); mal(); if (dreck.every((q) => q < .06)) { an = ''; dreck.fill(0); Ton.sauber(); weiter(); } } return; }
      if (an === 'riegel' && s === 2) { riegel = enge(riegel + d[1] / 26, 0, 1); mal(); if (riegel >= 1) { an = ''; Ton.klack(); brumm(20); weiter(); } return; }
      if (an === 'zug' && s === 1) { const eng = x < 16 ? .5 : 1; x = enge(x + d[0] * eng, 0, 92); mal(); if (x <= 0) { an = ''; Ton.klick(); Ton.klack(); brumm(30); weiter(); } return; }
      if (an === 'zug' && s === 3) { ruck += Math.max(0, d[0]); x = Math.min(2.5, ruck / 14); mal(); if (ruck > 34) { x = 0; mal(); an = ''; ende(f, 'Er hält. Jetzt kommt er nicht mehr von allein heraus.'); } }
    }, auf: () => { an = ''; if (s === 3) { x = 0; mal(); } if (s === 2 && riegel < 1) { riegel = 0; mal(); } } });
  }

  // ---------- Steuergerät richtig herum aufsetzen ----------
  function pfeilvorn(o) {
    const vorn = Math.floor(Math.random() * 4); let w = (vorn + 1 + Math.floor(Math.random() * 3)) % 4, f = 0, dreh = w * 90;
    const auto = `<g transform="translate(64 106) rotate(${vorn * 90})">${P('M-24 52V-28Q-24 -52 0 -54Q24 -52 24 -28V52Q24 58 18 58H-18Q-24 58 -24 52Z', o.j.farbe || '#7f8c88')}${P('M-18 -14Q0 -24 18 -14L15 2H-15Z', '#24343c', 1.2)}${P('M-15 40H15L17 50H-17Z', '#24343c', 1.2)}${P('M-20 -40l7 -7M20 -40l-7 -7', 'none', 3)}</g>`;
    const svg = rahmen('pfeilvorn', { titel: 'Steuergerät aufsetzen', text: 'Links siehst du dein Auto von oben. Das Steuergerät misst selbst, wie stark es bremst, also muss es richtig herum sitzen. Tipp darauf, um es zu drehen.', ...o }, `${grundbild(GRUND)}${box(8, 34, 112, 144, 10, '#3b4843')}${auto}${box(142, 26, 146, 160, 8, '#454e4b')}${[[160, 44], [270, 44], [160, 168], [270, 168]].map(([x, y]) => disc(x, y, 5, '#1d2427', 1)).join('')}<g id="vg"></g>`, reihe(taste('Festschrauben')));
    const mal = () => { $('#vg').innerHTML = `<g transform="translate(215 106) rotate(${dreh})">${box(-46, -46, 92, 92, 6, 'url(#mAlu)')}${P('M0 -34L18 -10H8V26H-8V-10H-18Z', '#59656a', 1.4)}${box(-26, 38, 52, 14, 3, Z)}</g>`; }; mal();
    finger(svg, { ab: (p) => { if (vorbei() || !nah(p, 215, 106, 66)) return; w = (w + 1) % 4; dreh += 90; Ton.raste(); mal(); } });
    $('#gk').onclick = () => { if (vorbei()) return; if (w !== vorn) { f++; return falsch('So würde es einen Aufprall von vorn für einen von der Seite halten. Der Pfeil zeigt immer zur Autospitze.'); } ende(f, 'Der Pfeil zeigt nach vorn, und es sitzt fest auf blankem Blech.'); };
  }

  Object.assign(Griff, { lampenwache, sitzfahrt, sitzlampe, hupenkreis, pruefohm, mattendruck, schlossklick, gurtzug, airbagruhe, federmitte, gelbstecker, pfeilvorn });

  // ---------- Welches Teil bekommt welches Spiel ----------
  const stecker = (titel, text) => ['gelbstecker', { titel, text }];
  Object.assign(GRIFFPLAN, {
    'airbag.geraet': { vor: ['pfeilvorn', {}], nach: stecker('Stecker vom Steuergerät'), tun: ['folge', { stelle: [40, 190], vb: '0 0 300 128', titel: 'Fehlerspeicher löschen', text: 'Gelöscht ist gelöscht. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Der Speicher ist leer, und du weißt trotzdem noch, was drinstand.', schritte: ['Zündung ein, Tester anstecken', 'Fehler lesen und aufschreiben', 'Fehler löschen', 'Zündung aus und wieder ein, Lampe beobachten'],
      nein: ['', 'Der Tester hat noch keine Verbindung.', 'Halt! Was du jetzt nicht aufschreibst, weiß gleich niemand mehr.', 'Es ist noch nichts gelöscht.'] }] },
    'airbag.kissen': { raus: ['airbagruhe', {}], vor: stecker('Airbag anstecken') },
    'airbag.feder': { vor: ['federmitte', {}] },
    'airbag.sensor': { nach: stecker('Crashsensor anstecken') },
    'airbag.straffer': { nach: stecker('Gurtstraffer anstecken') },
    'airbag.schloss': { tun: ['wisch', { feld: [206, 232, 32, 40], farbe: ['#5a3a1e', '#7a4f28', '#3f2814'], titel: 'Gurtschloss spülen', text: 'Warmes Wasser und eine Zahnbürste, sonst nichts. Schrubb, bis der braune Zucker weg ist.', gut: 'Sauber. Es klickt wieder hell.' }] },
    'airbag.stecker': { tun: ['gelbstecker', { putzen: 1, titel: 'Stecker unter dem Sitz' }] },
    'airbag.kabel': { tun: ['kabel', { n: 2, titel: 'Ader unter dem Sitz verbinden', gut: 'Verpresst, verschrumpft und wieder verdrillt. Der Strang sitzt in seiner Halterung.' }] },
    'airbag.matte': { raus: ['folge', { stelle: [150, 250], vb: '0 0 300 128', titel: 'Sitzmatte ausbauen', text: 'Sie liegt unter dem Bezug. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Die Matte ist heraus, der Schaum ist heil geblieben.', schritte: ['Sitz losschrauben und kippen', 'Stecker unter dem Sitz trennen', 'Bezug ausklipsen und hochrollen', 'Matte vom Schaumstoff lösen'], nein: ['', 'So kommst du an den Stecker nicht heran.', 'Erst den Stecker, sonst reißt du beim Rollen am Kabel.', 'Der Bezug ist noch drüber.'] }],
      vor: ['folge', { stelle: [150, 250], vb: '0 0 300 128', titel: 'Sitzmatte einlegen', text: 'Eine Falte, und sie meldet für immer Unsinn. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Glatt, gerade und angeschlossen.', schritte: ['Schaumstoff absaugen', 'Matte glatt auflegen, ohne Falte', 'Bezug darüberziehen und einklipsen', 'Stecker verbinden, Sitz festschrauben'], nein: ['', 'Unter der Matte liegen noch Brösel. Jeder drückt wie ein Mensch.', 'Die Matte muss zuerst liegen.', 'Der Bezug gehört noch drauf.'] }] },
  });
})();
