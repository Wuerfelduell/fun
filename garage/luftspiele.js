/* Handspiele für Luftfederung und elektrische Bremse.
   Prüfungen: schaumsuche (Seifenwasser), hebekurve (Höhensensor), speicherdruck (zehn Tritte), pedalkurven (zwei Wegsensoren). Sie lesen ihre Werte aus Niveau.werte(j) und Sbc.werte(j).
   Arbeiten: luftlassen und luftfuellen (Anlage leer machen und wieder füllen), balgdreh (Luftfeder gerade ausrichten), hoehestell (Höhe einmessen), rohrschnitt (Kunststoffleitung), testerluft (Bremse mit dem Tester entlüften).
   Welches Teil welches Spiel bekommt, steht am Ende in LUFTPLAN. */
(() => {
  const { enge, brumm, takt, finger, halten, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, grundbild } = Griff, { box, disc, ring, P, L, hose } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, ALU = 'url(#mAlu)', MESSING = '#c9a24a', GRUND = '#4d5654';
  const N = Niveau, ende = (f, t) => schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  /** Zeiger-Messuhr für Druck: Mitte x, y, Radius r, Skala bis max mit Strichen alle schritt */
  const uhr = (id, x, y, r, max, schritt, einheit = 'bar') => { const grad = (p) => -130 + enge(p / max, 0, 1.03) * 260, n = Math.round(max / schritt);
    return { bild: `${disc(x, y, r + 5, '#30383c')}${disc(x, y, r, '#f1f2ee')}${wieder(n + 1, (i) => `<g transform="rotate(${f1(grad(i * schritt))} ${x} ${y})">${L(`M${x} ${y - r + 3}v${i % 2 ? 6 : 11}`, O, i % 2 ? 1.4 : 2.4)}</g>`)}${wieder(n + 1, (i) => { if (i % 2) return ''; const a = grad(i * schritt) / 57.3; return tx(f1(x + Math.sin(a) * (r - 23)), f1(y - Math.cos(a) * (r - 23) + 5), i * schritt, 14); })}${tx(x, y + r * .62, einheit, 13, '#59646a')}<path id="${id}" d="M${x - 2.4} ${y + 11}L${x - 1} ${y - r + 13}h2L${x + 2.4} ${y + 11}Z" fill="${ROT}" stroke="${O}" stroke-width=".8"/>${disc(x, y, 6, '#30383c')}`,
      stell: (p) => at(`#${id}`, { transform: `rotate(${f1(grad(p))} ${x} ${y})` }), grad }; };
  /** Heck vom Kombi, von hinten gesehen. l und r = Pixel, um die es links und rechts tiefer steht */
  const HECK = (j) => `${P('M-62 -70Q-58 -84 -44 -84H44Q58 -84 62 -70L70 -30V12H-70V-30Z', j.farbe || '#8e2f3b')}${P('M-48 -74H48L54 -40H-54Z', '#24343c')}${box(-68, -28, 18, 24, 4, '#c23a2d')}${box(50, -28, 18, 24, 4, '#c23a2d')}${box(-22, -22, 44, 12, 2, '#f1f2ee')}${box(-72, 6, 144, 12, 5, '#2b3134')}`;
  const heck = (j, x, y, l, r) => `<g transform="translate(${f1(x)} ${f1(y + (l + r) / 2)}) rotate(${f1(Math.atan2(r - l, 124) * 57.3)})">${HECK(j)}</g>`, raeder = (x, y) => [-1, 1].map((s) => box(x + s * 52 - 12, y - 2, 24, 40, 6, '#1c2022')).join('');

  // ---------- Prüfung: Seifenwasser ----------
  const ORTE = { balgl: [56, 172, 30], balgr: [244, 172, 30], ventil: [150, 92, 32], leitungl: [92, 118, 20], leitungr: [208, 118, 20], ablass: [212, 38, 24] };
  const LOCH = { balg: ['balgl', 40, 176], ventil: ['ventil', 133, 106], leitung: ['leitungl', 92, 122], ablass: ['ablass', 224, 56] };
  function schaumsuche(o) {
    const loch = LOCH[N.werte(o.j).blasen], nass = {}, blasen = []; let f = 0, n = 0, mx = 0, my = 0, spritzt = 0, fertig = false;
    const svg = rahmen('schaumsuche', { neu: 1, ...o, text: 'Zieh die Flasche mit dem Finger über alles, wo Luft ist. Wo es undicht ist, wächst nach einer Weile Schaum.' },
      `${grundbild(GRUND)}${box(92, 22, 74, 30, 9, '#30373a')}${box(98, 28, 62, 18, 4, '#14181a')}${wieder(8, (i) => disc(105 + i * 7, 37, 3.4, '#f0f2ec', .8))}${box(166, 24, 40, 28, 6, '#3d4a50')}${box(206, 30, 16, 16, 3, ALU)}${L('M224 50v8M216 50v6', '#9fb0b5', 2)}${N.rohr('M150 52V80')}${N.rohr('M134 104V118H56V134')}${N.rohr('M166 104V118H244V134')}${box(86, 111, 12, 14, 2, '#8d979b')}${box(202, 111, 12, 14, 2, '#8d979b')}${box(118, 82, 64, 22, 4, ALU)}${box(124, 62, 20, 22, 3, '#3d4a50')}${box(156, 62, 20, 22, 3, '#3d4a50')}
      <g transform="translate(56 206)">${N.balg(66, { breit: 22 })}</g><g transform="translate(244 206)">${N.balg(66, { breit: 22 })}</g><g id="wn" pointer-events="none"></g><g id="wb" pointer-events="none"></g><g id="wf" pointer-events="none" opacity="0">${box(-9, -6, 18, 34, 5, '#8fc7de')}${box(-6, -18, 12, 14, 3, '#f1f2ee')}${L('M-6 -14H-16', O, 4)}<path d="M-18 -14L-40 -26M-18 -14L-42 -14M-18 -14L-40 -2" stroke="#dff1f8" stroke-width="2.400" stroke-dasharray="3 4"/></g>`,
      reihe(taste('Nirgends Schaum', 'gk', 'hell')));
    const mal = () => { $('#wn').innerHTML = Object.keys(nass).map((k) => { const [x, y, r] = ORTE[k]; return `<circle cx="${x}" cy="${y}" r="${f1(r * Math.min(1, nass[k]))}" fill="#bfe3f0" opacity=".26"/>`; }).join(''); };
    const auf = (p) => {
      mx = p[0]; my = p[1]; at('#wf', { transform: `translate(${f1(mx + 34)} ${f1(my + 10)})`, opacity: 1 }); if (spritzt++ % 7 === 0) Ton.pfff();
      for (const k in ORTE) { const [x, y, r] = ORTE[k]; if (Math.hypot(mx - x, my - y) < r) nass[k] = (nass[k] || 0) + .08; } mal();
      if (!fertig && Object.keys(ORTE).every((k) => nass[k] >= 1)) { fertig = true; sag('Alles ist nass. Schau kurz zu, dann tipp auf den Schaum oder auf den Knopf.', 'gut'); }
    };
    finger(svg, { ab: (p) => { if (vorbei()) return; if (fertig && loch && Math.hypot(p[0] - loch[1], p[1] - loch[2]) < 24 && blasen.length > 5) return ende(f, 'Gefunden. Genau dort geht die Luft verloren.'); if (fertig && blasen.length > 5) { const k = Object.keys(ORTE).find((q) => Math.hypot(p[0] - ORTE[q][0], p[1] - ORTE[q][1]) < ORTE[q][2]); if (k) { f++; falsch('Hier ist es nur nass. Schaum hat Blasen, die größer werden.'); } } auf(p); }, zug: (p) => { if (!vorbei()) auf(p); }, auf: () => at('#wf', { opacity: 0 }) });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!loch || (nass[loch[0]] || 0) < 1) return true; n += dt * 5; if (blasen.length < 16 && n > blasen.length) { blasen.push([loch[1] + rnd(-11, 11), loch[2] + rnd(-8, 8), 0, rnd(3, 6.5)]); Ton.blubb(); }
      blasen.forEach((b) => { b[2] = Math.min(b[3], b[2] + dt * 3); }); $('#wb').innerHTML = blasen.map((b) => `<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${f1(b[2])}" fill="#fff" fill-opacity=".9" stroke="#7fa6b5" stroke-width="1"/>`).join(''); return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (!fertig) return falsch('Noch nicht alles eingesprüht. Luftfedern, Leitungen, Ventile und das Ablassventil.'); if (loch) { f++; return falsch(blasen.length > 5 ? 'Schau genau hin. An einer Stelle wächst Schaum.' : 'Lass dem Wasser noch einen Moment Zeit.'); } ende(f, 'Überall glatt. Hier geht keine Luft nach draußen.'); };
  }

  // ---------- Prüfung: Höhensensor beim Anheben ----------
  function hebekurve(o) {
    const d = N.werte(o.j), SX = 160, SY = 24, SW = 126, SH = 132, X = (h) => SX + 12 + h * (SW - 24), Y = (v) => SY + SH - 12 - v / 5 * (SH - 28), sprung = wieder(24, () => `${rnd(1.2, 4.4).toFixed(2)} `).trim().split(' ').map(Number), da = new Set(); let h = .25, an = false, f = 0;
    const volt = (x) => (d.fuehlt === 'starr' ? 3.9 : d.fuehlt === 'springt' ? sprung[Math.round(x * 23)] : 1.7 + x * 2.3);
    const svg = rahmen('hebekurve', { neu: 1, ...o, text: 'Der Heber steht unter der Achse. Zieh das Heck langsam ganz hinauf und wieder hinunter. Der Tester zeichnet mit.' },
      `${grundbild('#dfe5dd')}<rect x="-40" y="196" width="380" height="60" fill="#8d9691"/>${raeder(72, 158)}<g id="hh"></g>${box(64, 170, 16, 26, 2, '#59656a')}<g id="hs"></g>${box(SX - 6, SY - 10, SW + 12, SH + 44, 10, '#2f4f6b')}${box(SX, SY - 2, SW, SH + 2, 4, '#14251f')}${[0, 2.5, 5].map((v) => `${L(`M${X(0)} ${f1(Y(v))}H${X(1)}`, '#5f7a6c', .8, .7)}${tx(X(0) + 2, f1(Y(v) - 3), v ? `${komma(v, 1)} V` : '0 V', 11, '#8fae9c', 'start')}`).join('')}<path id="hl" fill="none" stroke="${GELB}" stroke-width="2.600" stroke-linejoin="round"/><circle id="hp" r="5" fill="${GELB}" stroke="${O}"/>${tx(SX + SW / 2, SY + SH + 22, '', 20, '#dfe9e4', 'middle', 'id="hz"')}`,
      wahl([['gut', 'Geht mit'], ['starr', 'Steht still'], ['springt', 'Springt']]));
    const mal = () => {
      $('#hh').innerHTML = heck(o.j, 72, 134, -h * 40, -h * 40); $('#hs').innerHTML = box(66, f1(152 - h * 40), 12, f1(24 + h * 40), 2, STAHL) + box(54, f1(146 - h * 40), 36, 8, 2, '#c23a2d');
      const l = [...da].sort((a, b) => a - b); at('#hl', { d: l.map((i, k) => `${k && i - l[k - 1] === 1 ? 'L' : 'M'}${f1(X(i / 23))} ${f1(Y(volt(i / 23)))}`).join('') || 'M0 0' }); at('#hp', { cx: f1(X(h)), cy: f1(Y(volt(h))) }); $('#hz').textContent = `${komma(volt(h), 1)} V`;
    };
    da.add(Math.round(h * 23)); mal();
    finger(svg, { ab: () => { an = !vorbei(); }, zug: (p, w) => { if (!an || vorbei()) return; const a = Math.round(h * 23); h = enge(h - w[1] / 110, 0, 1); const b = Math.round(h * 23); for (let q = Math.min(a, b); q <= Math.max(a, b); q++) da.add(q); if (a !== b) { if (Math.random() < .5) Ton.raste(); if (d.fuehlt === 'springt') brumm(15); } mal(); }, auf: () => { an = false; } });
    waehlt((q) => { if (da.size < 21) return falsch('Fahr zuerst den ganzen Weg ab, ganz hinauf und ganz hinunter.'); if (q !== (d.fuehlt === 'gut' ? 'gut' : d.fuehlt)) { f++; return falsch('Schau noch einmal auf die Linie.'); } ende(f, { gut: 'Er folgt der Höhe ohne Sprung.', starr: 'Das Heck bewegt sich, der Wert nicht.', springt: 'So einem Wert kann kein Steuergerät glauben.' }[q]); });
  }

  // ---------- Prüfung: Speicher der elektrischen Bremse ----------
  function speicherdruck(o) {
    const d = Sbc.werte(o.j), tot = d.speicher < 20, U = uhr('sn', 92, 112, 78, 200, 20), urteil = d.fuellt > 10 ? 'lahm' : tot || d.nach < 100 ? 'leer' : 'gut'; let n = 0, p = d.speicher, ziel = p, pumpt = false, t = 0, f = 0, tritt = 0, voll = false;
    const svg = rahmen('speicherdruck', { neu: 1, ...o, text: 'Tritt zehnmal kräftig auf die Bremse und schau auf den Druck im Speicher. Danach läuft die Pumpe, und die Uhr zählt mit. Hier geht das dreimal so schnell wie in echt.' },
      `${grundbild(GRUND)}${U.bild}<g id="sp"></g>${box(196, 24, 90, 62, 8, '#182628')}${tx(241, 50, '0 Tritte', 18, '#dfe9e4', 'middle', 'id="st"')}${tx(241, 74, '', 18, GELB, 'middle', 'id="sz"')}`,
      `${reihe(taste('Treten', 'gp'))}${wahl([['gut', 'Passt'], ['leer', 'Hält nicht'], ['lahm', 'Füllt lahm']])}`);
    const mal = () => { U.stell(p); $('#sp').innerHTML = `${L('M214 96L226 112', O, 9)}<path d="M222 108Q${250 + tritt * 6} ${128 + tritt * 14} 252 ${160 + tritt * 26}" stroke="${O}" stroke-width="13" fill="none"/><path d="M222 108Q${250 + tritt * 6} ${128 + tritt * 14} 252 ${160 + tritt * 26}" stroke="#5d686c" stroke-width="9" fill="none"/>${box(236, 154 + tritt * 26, 40, 13, 4, '#2a2f32')}`; }; mal();
    const nach = (k) => d.speicher - (d.speicher - d.nach) * (k / 10) ** .7;
    $('#gp').onclick = () => { if (vorbei() || pumpt || n >= 10) return; n++; tritt = 1; Ton.pfff(); ziel = nach(n); zeig('st', `${n} ${n === 1 ? 'Tritt' : 'Tritte'}`); if (n === 10) { setTimeout(() => { pumpt = true; if (tot) sag('Die Nadel rührt sich nicht. Es läuft auch keine Pumpe an.'); }, 450); } };
    takt(svg, (dt) => {
      if (vorbei()) return false; tritt = Math.max(0, tritt - dt * 4); if (!pumpt) p += (ziel - p) * Math.min(1, dt * 9); else if (!voll) { if (tot) voll = true; else { t += dt * 3; p = d.nach + (d.speicher - d.nach) * Math.min(1, t / d.fuellt); if (Math.random() < dt * 12) Ton.surr(); zeig('sz', `${Math.min(d.fuellt, Math.round(t))} s`); if (t >= d.fuellt) { voll = true; Ton.klack(); sag(`Bei ${d.speicher} bar schaltet die Pumpe ab. Was sagst du?`); } } } mal(); return true;
    });
    waehlt((q) => { if (!voll) return falsch(n < 10 ? 'Zuerst zehnmal treten.' : 'Warte, bis die Pumpe abschaltet.'); if (q !== urteil) { f++; return falsch('Vergleich mit dem Sollwert: über 100 bar nach zehn Tritten, voll nach höchstens zehn Sekunden.'); } ende(f, { gut: 'Genug Vorrat, und schnell wieder voll.', leer: tot ? 'Kein Druck, keine Pumpe.' : 'Schnell voll und schnell leer. Es passt kaum etwas hinein.', lahm: 'Er wird voll, aber viel zu langsam.' }[q]); });
  }

  // ---------- Prüfung: beide Wegsensoren am Pedal ----------
  function pedalkurven(o) {
    const springt = Sbc.werte(o.j).pedal === 'springt', X = (w) => 128 + w * 150, Y = (v) => 150 - v * 110, zwei = (w) => (springt && w > .42 && w < .54 ? 0 : w * .52); let w = 0, bis = 0, an = false, f = 0, schnell = false, tempo = 0; const punkte = [[0, 0]];
    const svg = rahmen('pedalkurven', { neu: 1, ...o, text: 'Zieh das Pedal mit dem Finger langsam bis zum Boden. Der Tester zeichnet beide Sensoren auf.' },
      `${grundbild('#6d6659')}<path d="M-40 206H104L92 240H-40Z" fill="#3b332d"/><g id="pp"></g>${box(112, 14, 180, 160, 10, '#2f4f6b')}${box(120, 24, 164, 134, 4, '#14251f')}${L(`M${X(0)} ${Y(0)}H${X(1)}M${X(0)} ${Y(0)}V${Y(1)}`, '#5f7a6c', 1)}<path id="k1" fill="none" stroke="${GELB}" stroke-width="2.800" stroke-linejoin="round"/><path id="k2" fill="none" stroke="#6fc3dc" stroke-width="2.800" stroke-linejoin="round"/>${tx(204, 198, 'Weg am Pedal', 15, HELL)}`,
      wahl([['gut', 'Passen zusammen'], ['springt', 'Eine setzt aus']]));
    const mal = () => {
      $('#pp').innerHTML = `${box(30, 14, 60, 20, 5, '#59656a')}<g transform="rotate(${f1(w * 20)} 62 26)">${L('M62 26Q86 96 72 168', O, 15)}${L('M62 26Q86 96 72 168', '#8b969b', 11)}${box(52, 162, 46, 16, 4, NACHT)}${L('M58 166v8M66 166v8M74 166v8M82 166v8M90 166v8', '#59656a', 2)}</g>${disc(62, 26, 8, STAHL)}`;
      at('#k1', { d: punkte.map(([a], i) => `${i ? 'L' : 'M'}${f1(X(a))} ${f1(Y(a * .96))}`).join('') }); at('#k2', { d: punkte.map(([a], i) => `${i ? 'L' : 'M'}${f1(X(a))} ${f1(Y(zwei(a)))}`).join('') });
    }; mal();
    finger(svg, { ab: () => { an = !vorbei(); }, zug: (p, e) => { if (!an || vorbei()) return; const neu = enge(w + e[1] / 130, 0, 1); tempo += Math.max(0, neu - w); w = neu; while (bis < w - .012) { bis += .02; punkte.push([Math.min(1, bis)]); } if (bis > .97 && !schnell) schnell = true; mal(); }, auf: () => { an = false; if (bis < .97) { w = 0; mal(); } } });
    takt(svg, (dt) => { if (vorbei()) return false; if (tempo > 2.4 * dt + .09 && bis < .97) { punkte.length = 1; bis = 0; w = 0; an = false; f++; falsch('Zu hastig getreten, der Schreiber kommt nicht mit. Noch einmal langsam.'); mal(); } tempo = 0; return true; });
    waehlt((q) => { if (bis < .97) return falsch('Tritt zuerst einmal ganz durch.'); if ((q === 'springt') !== springt) { f++; return falsch('Schau auf die blaue Linie, von links nach rechts.'); } ende(f, springt ? 'Mitten auf dem Weg fällt ein Sensor kurz aus.' : 'Beide erzählen dieselbe Geschichte.'); });
  }

  // ---------- Luft ablassen: Das Magnetventil wird dabei heiß ----------
  function luftlassen(o) {
    const p = { l: 8.2, r: 8.2 }, U = { l: uhr('ll', 74, 70, 50, 10, 1), r: uhr('lr', 226, 70, 50, 10, 1) }, an = { l: false, r: false }; let heiss = 0, zu = false, f = 0;
    const svg = rahmen('luftlassen', { titel: 'Luft ablassen', text: 'Der Tester öffnet das Ablassventil. Halt links und rechts abwechselnd gedrückt, bis beide Uhren auf null stehen. Das Ventil wird dabei heiß, also gönn ihm Pausen.', ...o },
      `${grundbild(GRUND)}${U.l.bild}${U.r.bild}${tx(74, 14, 'links', 15, HELL)}${tx(226, 14, 'rechts', 15, HELL)}<g id="lb"></g><rect x="136" y="26" width="28" height="112" rx="6" fill="#1b2023" stroke="${O}"/><rect id="lh" x="140" width="20" rx="3"/>${tx(150, 156, 'Ventil', 14, HELL)}`,
      reihe(taste('Links<small>halten</small>', 'gl', 'hell'), taste('Rechts<small>halten</small>', 'gr', 'hell')));
    ['l', 'r'].forEach((k) => halten($(`#g${k}`), () => { an[k] = !zu; }, () => { an[k] = false; }));
    const mal = () => { U.l.stell(p.l); U.r.stell(p.r); at('#lh', { y: f1(134 - heiss * 104), height: f1(heiss * 104), fill: heiss > .8 ? ROT : heiss > .5 ? GELB : GRUEN }); $('#lb').innerHTML = [['l', 74], ['r', 226]].map(([k, x]) => `<g transform="translate(${x} 214)">${N.balg(72, { breit: 24, schlaff: 1 - p[k] / 8.2 })}</g>`).join(''); }; mal();
    takt(svg, (dt) => {
      if (vorbei()) return false; const offen = ['l', 'r'].filter((k) => an[k] && !zu && p[k] > 0); heiss = enge(heiss + (offen.length ? dt / 2.6 : -dt / 1.5), 0, 1);
      if (heiss >= 1) { zu = true; f++; falsch('Zu lang am Stück. Der Tester macht zu, damit die Spule nicht durchbrennt.'); } if (zu && heiss < .3) { zu = false; sag('Das Ventil ist wieder kühl.'); }
      offen.forEach((k) => { p[k] = Math.max(0, p[k] - dt * (offen.length > 1 ? 1.7 : 3)); if (Math.random() < dt * 14) Ton.pfff(); }); mal(); if (!p.l && !p.r) ende(f, 'Beide Seiten auf null. Jetzt darf eine Leitung auf.'); return true;
    });
  }

  // ---------- Luft auffüllen: in drei Schritten, dazwischen den Lenker auf Fahrhöhe heben ----------
  function luftfuellen(o) {
    const U = uhr('ln', 214, 78, 62, 6, .5), ZIEL = [[.5, .35, .75], null, [2, 1.7, 2.4], [5, 4.5, 5.5]]; let p = 0, hub = 0, s = 0, an = false, raus = false, f = 0, zieht = false, knick = 0;
    const svg = rahmen('luftfuellen', { titel: 'Luft auffüllen', text: 'Zuerst nur ein wenig Luft: Halt „Füllen“ und lass beim gelben Strich los.', ...o },
      `${grundbild(GRUND)}${box(20, 12, 108, 12, 4, '#38424a')}<g id="lf"></g><g id="lw"></g>${U.bild}<g id="lm"></g>${tx(214, 164, '', 22, HELL, 'middle', 'id="lz"')}`,
      reihe(taste('Füllen<small>halten</small>', 'gf'), taste('Ablassen<small>halten</small>', 'gx', 'hell')));
    halten($('#gf'), () => { an = s !== 1; }, () => { an = false; pruef(); }); halten($('#gx'), () => { raus = true; }, () => { raus = false; });
    const unten = () => 194 - hub * 44, mal = () => {
      const y = unten(); $('#lf').innerHTML = `${L(`M20 ${f1(y + 10)}L74 ${f1(y + 4)}L128 ${f1(y + 6)}`, O, 13)}${L(`M20 ${f1(y + 10)}L74 ${f1(y + 4)}L128 ${f1(y + 6)}`, '#8b969b', 9)}<g transform="translate(74 ${f1(y)})${knick ? ` skewX(${knick})` : ''}">${N.balg(y - 32, { breit: 30, schlaff: enge(1 - p / 1.2, 0, 1) })}</g>`;
      $('#lw').innerHTML = s === 1 ? `${L('M8 160H140', GELB, 3)}${tx(8, 155, 'Fahrhöhe', 14, GELB, 'start')}<circle cx="74" cy="${f1(y + 8)}" r="16" fill="${GELB}" opacity=".6" class="nz"/>` : ''; U.stell(p); zeig('lz', `${komma(p, 1)} bar`);
      const z = ZIEL[s]; $('#lm').innerHTML = z ? `<g transform="rotate(${f1(U.grad(z[0]))} 214 78)"><path d="M214 10l-7 -12h14z" fill="${GELB}" stroke="${O}"/></g>` : '';
    }; mal();
    function pruef() {
      const z = ZIEL[s]; if (vorbei() || !z || p < z[1]) return;
      if (p > z[2]) { f++; if (!s) { knick = 9; p = 0; falsch('Zu viel auf einmal. Der leere Balg springt schief heraus. Luft raus und noch einmal.'); setTimeout(() => { knick = 0; if (!vorbei()) mal(); }, 700); } else falsch('Zu viel. Lass ein wenig ab, bis der Zeiger beim gelben Strich steht.'); mal(); return; }
      if (!s) { s = 1; Ton.klack(); sag('Der Balg steht. Jetzt zieh den Lenker mit dem Heber hinauf, bis er auf Fahrhöhe ist.', 'gut'); } else if (s === 2) { s = 3; Ton.klack(); sag('Gerade und ohne Falte. Jetzt festziehen und auf 5 bar füllen.', 'gut'); } else ende(f, 'Prall, gerade und dicht. Das Auto darf wieder auf seine Räder.'); mal();
    }
    finger(svg, { ab: ([x, y]) => { zieht = !vorbei() && s === 1 && x < 150 && Math.abs(y - unten()) < 46; }, zug: (q, w) => { if (!zieht || vorbei()) return; hub = enge(hub - w[1] / 44, 0, 1.25); if (Math.random() < .2) Ton.raste(); mal(); }, auf: () => { if (!zieht || vorbei()) return; zieht = false; if (Math.abs(hub - 1) < .09) { hub = 1; s = 2; Ton.klick(); sag('Fahrhöhe. Füll weiter bis 2 bar und schau, ob der Balg gerade bleibt.', 'gut'); } else sag(hub < 1 ? 'Noch zu tief. Bis zur gelben Linie.' : 'Zu hoch, der Balg wird gestaucht.'); mal(); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (an) { p = Math.min(6, p + dt * [.62, 0, .9, 1.7][s]); if (Math.random() < dt * 10) Ton.surr(); mal(); } if (raus && p > 0) { p = Math.max(0, p - dt * 1.2); if (Math.random() < dt * 12) Ton.pfff(); mal(); if (s > 1) { const z = ZIEL[s]; if (p <= z[0] && p >= z[1]) { raus = false; pruef(); } } } return true; });
  }

  // ---------- Luftfeder ausrichten ----------
  function balgdreh(o) {
    let w = (Math.random() < .5 ? -1 : 1) * rnd(32, 60), an = false, f = 0, ruhig = 0; const wirr = () => Math.abs(w);
    const svg = rahmen('balgdreh', { titel: 'Luftfeder gerade ausrichten', text: 'Oben ist sie fest, unten lässt sie sich noch drehen. Zieh sie nach links oder rechts, bis die Linien im Gummi senkrecht laufen und die Marken übereinander stehen.', ...o },
      `${grundbild(GRUND)}${box(66, 8, 168, 14, 4, '#38424a')}<g id="bb"></g><rect x="92" y="198" width="116" height="12" rx="4" fill="#8b969b" stroke="${O}"/>`, reihe(taste('So festschrauben')));
    const mal = () => {
      const u = w / 57.3; let s = P('M96 32H204V60Q212 110 204 150Q200 170 178 170H122Q100 170 96 150Q88 110 96 60Z', '#2b3134') + P('M118 170H182L176 200H124Z', '#8b969b');
      s += wieder(7, (i) => { const a = (i - 3) / 3.4, b = a + u; const x0 = 150 + 52 * Math.sin(a), x1 = 150 + 50 * Math.sin(b); return Math.cos(b) > 0 ? `<path d="M${f1(x0)} 40Q${f1((x0 + x1) / 2)} 96 ${f1(x1)} 160" fill="none" stroke="#6b767a" stroke-width="2.400"/>` : ''; });
      if (wirr() > 9) s += `<path d="M${w > 0 ? 100 : 200} ${f1(112 - wirr() / 6)}Q150 ${f1(100 + wirr() / 3)} ${w > 0 ? 200 : 100} ${f1(120 + wirr() / 6)}" fill="none" stroke="#0f1314" stroke-width="${f1(2 + wirr() / 14)}"/>`;
      s += box(90, 22, 120, 12, 3, STAHL) + P('M150 38l-7 -9h14z', GELB, 1.2); const mx = 150 + 26 * Math.sin(u); s += P(`M${f1(mx)} 176l-7 12h14z`, Math.cos(u) > 0 ? GELB : '#8a7a4a', 1.2); $('#bb').innerHTML = s;
    }; mal();
    finger(svg, { ab: () => { an = !vorbei(); }, zug: (p, d) => { if (!an || vorbei()) return; const war = w; w = enge(w + d[0] * .55, -75, 75); if (Math.abs(w) < 3 && Math.abs(war) >= 3) { Ton.klick(); brumm(12); } else if (Math.random() < .12) Ton.knarz(); mal(); }, auf: () => { an = false; } });
    $('#gk').onclick = () => { if (vorbei()) return; if (wirr() > 5) { f++; ruhig++; return falsch(ruhig > 1 ? 'Die Marke unten muss genau unter der Marke oben stehen.' : 'Noch verdreht. An der Falte reißt der Gummi in ein paar Wochen.'); } ende(f, 'Keine Falte, keine Verdrehung.'); };
  }

  // ---------- Höhe einmessen ----------
  function hoehestell(o) {
    const start = () => (Math.random() < .5 ? -1 : 1) * rnd(14, 34), h = { l: start(), r: start() }, v = { l: 0, r: 0 }, druck = {}; let f = 0, warn = 0;
    const svg = rahmen('hoehestell', { titel: 'Höhe neu einmessen', text: 'Stell links und rechts auf null. Die Luft strömt nach dem Loslassen noch kurz weiter, also tipp lieber öfter. Dann speichern.', ...o },
      `${grundbild('#dfe5dd')}<rect x="-40" y="150" width="380" height="110" fill="#8d9691"/>${raeder(150, 112)}<g id="eh"></g>${L('M20 60H66M234 60H280', GRUEN, 4)}${box(18, 164, 122, 44, 8, '#182628')}${box(160, 164, 122, 44, 8, '#182628')}${tx(79, 193, '', 21, '#dfe9e4', 'middle', 'id="el"')}${tx(221, 193, '', 21, '#dfe9e4', 'middle', 'id="er"')}`,
      `<div class="gangwahl">${[['lh', 'Links ▲'], ['lt', 'Links ▼'], ['rh', 'Rechts ▲'], ['rt', 'Rechts ▼']].map(([k, t]) => `<button class="knopf hell" id="e${k}">${t}</button>`).join('')}</div>${reihe(taste('Höhe speichern'))}`);
    [['lh', 'l', 1], ['lt', 'l', -1], ['rh', 'r', 1], ['rt', 'r', -1]].forEach(([k, s, r]) => halten($(`#e${k}`), () => { druck[s] = r; }, () => { druck[s] = 0; }));
    const mm = (x) => { const q = Math.round(x); return `${q > 0 ? '+' : q < 0 ? '−' : '±'}${Math.abs(q)} mm`; }, mal = () => { $('#eh').innerHTML = heck(o.j, 150, 88, -h.l * .6, -h.r * .6) + [['l', 74], ['r', 226]].map(([k, x]) => `<path d="M${x - 8} ${f1(60 - h[k] * .6)}h16" stroke="${Math.abs(h[k]) <= 5 ? GRUEN : ROT}" stroke-width="5"/>`).join(''); zeig('el', mm(h.l)); zeig('er', mm(h.r)); }; mal();
    takt(svg, (dt) => { if (vorbei()) return false; ['l', 'r'].forEach((s) => { v[s] += ((druck[s] || 0) * 17 - v[s]) * Math.min(1, dt * 3.2); h[s] = enge(h[s] + v[s] * dt, -50, 50); if (druck[s] && Math.random() < dt * 9) (druck[s] > 0 ? Ton.surr : Ton.pfff)(); }); mal(); return true; });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (Math.abs(v.l) > 1.5 || Math.abs(v.r) > 1.5) return falsch('Er bewegt sich noch. Warte, bis er still steht.'); const m = Math.max(Math.abs(h.l), Math.abs(h.r));
      if (m > 5) { f++; warn++; return falsch(warn > 1 ? 'Höchstens 5 Millimeter neben null, auf beiden Seiten.' : 'So merkt er sich die schiefe Höhe. Beide Seiten müssen auf null.'); } ende(f, 'Gespeichert. Links und rechts gleich hoch.');
    };
  }

  // ---------- Kunststoffleitung gerade schneiden und einschieben ----------
  function rohrschnitt(o) {
    let w = (Math.random() < .5 ? -1 : 1) * rnd(20, 38), s = 0, an = false, f = 0, x = 0, warn = 0;
    const svg = rahmen('rohrschnitt', { titel: 'Leitung gerade schneiden', text: 'Zieh das Messer am Griff, bis die Klinge genau quer zur Leitung steht. Dann schneiden.', ...o }, `${grundbild('#8a6f4d')}<g id="rb"></g>`, reihe(taste('Schneiden')));
    const mal = () => {
      if (!s) { $('#rb').innerHTML = `${box(-40, 95, 200, 30, 4, '#4f9dc4')}${L('M-40 102H160', '#fff', 3, .45)}${P('M160 95L172 90L166 104L174 112L164 118L168 125H160Z', '#3a7ea3')}<g transform="translate(120 110) rotate(${f1(w)})">${P('M-3 -46H3L1.500 46H-1.500Z', '#dfe5e7')}${box(-9, -92, 18, 48, 6, '#c23a2d')}</g>${L('M120 58V162', GELB, 1.600, .8)}`; return; }
      const tief = x >= 74; $('#rb').innerHTML = `${box(196, 76, 80, 68, 8, ALU)}${box(196, 92, 60, 36, 3, '#59656a')}${box(188, 84, 14, 52, 3, MESSING)}${box(-40, 95, 166 + x, 30, 4, '#4f9dc4')}${L(`M-40 102H${126 + x}`, '#fff', 3, .45)}${L(`M${66 + x} 92V128`, GELB, 5)}${x > 62 ? `<path d="M196 92h60v36h-60z" fill="#59656a" opacity=".55"/>` : ''}${tief ? '' : `<circle cx="${60 + x}" cy="110" r="20" fill="${GELB}" opacity=".5" class="nz"/>`}`;
    }; mal();
    finger(svg, { ab: () => { an = !vorbei(); }, zug: (p, d) => { if (!an || vorbei()) return; if (!s) w = enge(w + d[0] * .5, -50, 50); else { const war = x; x = enge(x + d[0] * (x > 58 ? .45 : 1), 0, 76); if (war < 74 && x >= 74) { an = false; Ton.klack(); brumm(30); mal(); return ende(f, 'Gerade geschnitten und bis zum Anschlag drin.'); } if (war < 62 && x >= 62) { Ton.knarz(); sag('Noch nicht. Sie muss am Dichtring vorbei, bis die gelbe Marke am Anschluss steht.'); } } mal(); }, auf: () => { an = false; } });
    $('#gk').onclick = () => { if (vorbei() || s) return; if (Math.abs(w) > 4) { f++; warn++; return falsch(warn > 1 ? 'Die Klinge muss genau auf der gelben Linie liegen.' : 'So wird der Schnitt schräg, und der Dichtring hat auf einer Seite nichts zu greifen.'); } s = 1; Ton.klick(); $('#gk').hidden = true; sag('Sauberer Schnitt. Jetzt schieb die Leitung in den Anschluss.', 'gut'); mal(); };
  }

  // ---------- Elektrische Bremse entlüften ----------
  function testerluft(o) {
    const RAD = [['hr', 'Hinten rechts'], ['hl', 'Hinten links'], ['vr', 'Vorn rechts'], ['vl', 'Vorn links']], krank = Sbc.werte(o.j).luft, SAFT = o.saft || '#e0c04a', menge = RAD.map(([k]) => (k === krank ? 3.4 : rnd(1.1, 1.9))); let i = 0, luft = menge[0], auf = false, klar = 0, voll = 1, f = 0; const b = [];
    const svg = rahmen('testerluft', { titel: 'Bremse mit dem Tester entlüften', text: 'Der Tester öffnet die Ventile, das Druckgerät am Behälter schiebt frische Flüssigkeit nach. Halt den Nippel offen, bis keine Blasen mehr kommen, und mach ihn dann gleich zu.', neu: 1, ...o },
      `${grundbild(GRUND)}${o.ohneTester ? `${L('M204 8Q200 34 222 44', O, 11)}${L('M204 8Q200 34 222 44', '#8d979b', 7)}${box(210, 40, 34, 13, 4, NACHT)}${L('M244 52L288 74', O, 11)}${L('M244 52L288 74', '#c9a26b', 7)}${P('M262 78h38v14h-38z', '#59646a')}` : `${box(186, 10, 108, 56, 9, '#2f4f6b')}${box(193, 17, 94, 42, 4, '#183326')}${tx(240, 33, 'Ventile offen:', 13, '#dfe6e8')}${tx(240, 52, '', 16, '#8fe3ad', 'middle', 'id="tr"')}`}${box(20, 14, 74, 74, 9, '#eef0e6')}<rect id="tv" x="25" width="64" fill="${SAFT}"/>${box(40, 4, 34, 14, 4, '#c23a2d')}${tx(57, 104, 'Behälter', 14, HELL)}${P('M118 118h62q18 0 18 18v44q0 18 -18 18h-62z', '#59656a')}${disc(150, 158, 24, '#aab2b5')}<g id="tn"></g>${L('M212 132Q252 134 236 172T234 190', '#dcebf0', 9, .9)}<path id="ts" d="M212 132Q252 134 236 172T234 190" fill="none" stroke="${SAFT}" stroke-width="6" opacity="0"/>${P('M212 168h46v44h-46z', 'rgba(255,255,255,.6)')}<rect id="tg" x="214" width="42" fill="${SAFT}" opacity=".85"/><g id="tb"></g>${tx(108, 212, '', 16, HELL, 'middle', 'id="tw"')}`,
      reihe(taste('Nippel offen<small>halten</small>', 'gn'), taste('Nachfüllen', 'gv', 'hell')));
    const naechstes = () => { zeig('tr', RAD[i][1]); zeig('tw', `${RAD[i][1]}, Rad ${i + 1} von 4`); luft = menge[i]; klar = 0; }; naechstes();
    $('#gv').onclick = () => { if (vorbei() || auf) return; voll = 1; Ton.blubb(); };
    halten($('#gn'), () => { if (voll > 0) auf = true; }, () => {
      if (!auf || vorbei()) return; auf = false; Ton.klack(); if (luft > .05) return sag('Zu früh zugemacht, da kommen noch Blasen. Noch einmal öffnen.', 'rot'), f++;
      if (klar > 2.6) { f++; falsch('Das war lang. Frische Flüssigkeit läuft jetzt nur noch in die Flasche.'); } else sag(`${RAD[i][1]} ist sauber.`, 'gut'); if (++i > 3) { i = 3; return ende(f, o.gut || 'Alle vier Räder ohne Blasen, und das Pedal hat dafür niemand gebraucht.'); } naechstes();
    });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (auf) { voll = Math.max(0, voll - dt / 7); if (voll <= 0) { auf = false; luft = Math.min(4, luft + 1.4); f++; falsch('Behälter leer! Jetzt saugt er neue Luft an. Nachfüllen und noch einmal.'); } if (luft > 0) { luft = Math.max(0, luft - dt); if (Math.random() < dt * 11) { b.push([rnd(222, 250), 206]); Ton.blubb(); } } else klar += dt; }
      b.forEach((q) => { q[1] -= dt * 34; }); while (b.length && b[0][1] < 178) b.shift();
      $('#tn').innerHTML = `<g transform="rotate(${auf ? -28 : 0} 204 132)">${box(196, 124, 18, 14, 3, auf ? '#57b36a' : MESSING)}${L('M204 128L190 96', O, 8)}${L('M204 128L190 96', '#aab4b8', 5)}</g>`; at('#ts', { opacity: auf ? 1 : 0 }); at('#tv', { y: f1(84 - voll * 58), height: f1(voll * 58) }); const g = 10 + i * 6; at('#tg', { y: 210 - g, height: g }); $('#tb').innerHTML = b.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.600" fill="#fff" stroke="#8f9a9e"/>`).join(''); return true;
    });
  }

  Object.assign(Griff, { schaumsuche, hebekurve, speicherdruck, pedalkurven, luftlassen, luftfuellen, balgdreh, hoehestell, rohrschnitt, testerluft });

  // ---------- Welches Teil bekommt welches Spiel ----------
  const luftweg = (text) => ['testerluft', text ? { text } : {}], GRUENSPAN = ['#4f8f7a', '#7fae8c', '#b9a05a'], ROST = ['#8a4a22', '#a7612c', '#6d3a1c'];
  window.LUFTPLAN = {
    'niveau.druck': { raus: ['luftlassen', {}], nach: ['luftfuellen', {}] },
    'niveau.geraet': { tun: ['hoehestell', {}] },
    'niveau.leitung': { tun: ['rohrschnitt', {}], vor: (j, c, neu) => (neu ? ['rohrschnitt', {}] : null) },
    'niveau.sensor': { tun: ['wisch', { feld: [214, 300, 54, 40], farbe: GRUENSPAN, titel: 'Stecker reinigen', text: 'Kontaktspray hinein, dann mit der kleinen Bürste, bis kein Grün mehr zu sehen ist. Zum Schluss ein wenig Fett an die Dichtung.', gut: 'Blank und trocken.' }] },
    'niveau.kompr': { tun: ['kabel', { n: 3, titel: 'Ader am Stecker erneuern', gut: 'Neues Stück Kabel, gut verpresst und dicht verschrumpft.' }] },
    'hachse.feder': { vor: ['balgdreh', {}], tun: ['balgdreh', {}] },
    'sbc.druck': {
      raus: ['folge', { stelle: [60, 272], vb: '0 0 300 128', titel: 'Bremse abschalten', text: 'Solange sie eingeschaltet ist, kann sie jederzeit von selbst zudrücken. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Kein Druck mehr, und niemand schaltet sie aus Versehen ein.', schritte: ['Tester anstecken, Zündung ein', 'Im Menü „Bremse abschalten“ wählen', 'Warten, bis der Speicher 0 bar zeigt', 'Zettel aufs Lenkrad: Bremse aus!'],
        nein: ['', 'Der Tester steckt noch nicht.', 'Noch hat niemand abgeschaltet, der Druck bleibt also.', 'Erst wenn wirklich kein Druck mehr da ist.'] }],
      nach: ['folge', { stelle: [60, 272], vb: '0 0 300 128', titel: 'Bremse einschalten', text: 'Gleich drückt sie mit voller Kraft auf jeden Kolben. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Es hat kurz gesurrt, der Speicher ist voll, und das Pedal fühlt sich an wie immer.', schritte: ['Schauen, ob an allen Rädern Sättel und Beläge sitzen', 'Allen sagen: Finger weg von den Bremsen!', 'Im Menü „Bremse einschalten“ wählen', 'Pedal treten, bis im Display nichts mehr steht'],
        nein: ['', 'Zuerst selbst hinschauen. Ein Kolben ohne Belag schießt heraus.', 'Noch hat jemand die Hand am Sattel.', 'Noch ist sie aus, das Pedal geht nur ins Leere.'] }] },
    'sbc.leitung': { nach: luftweg('In den Leitungen steht jetzt Luft. Der Tester öffnet die Ventile Rad für Rad. Halt den Nippel offen, bis keine Blasen mehr kommen, und mach ihn dann gleich zu.') },
    'sbc.masse': { tun: ['wisch', { feld: [296, 238, 48, 40], farbe: ROST, titel: 'Massepunkt blank machen', text: 'Schrubb den Rost weg, bis blankes Blech glänzt, unter dem Kabelschuh und rundherum.', gut: 'Blank bis aufs Blech.' }] },
    'sbc.stecker': { tun: ['wisch', { feld: [180, 56, 66, 36], farbe: GRUENSPAN, titel: 'Stecker trocknen und reinigen', text: 'Zuerst das Wasser ausblasen, dann die grünen Kontakte sauber machen.', gut: 'Trocken, blank und neu gefettet.' }] },
    'hydr.hbz': { nach: luftweg() }, 'hydr.schlauch': { nach: luftweg() }, 'rad.sattel': { nach: (j, c, neu) => (neu ? luftweg() : null) },
    'hydr.behaelter': { tun: [luftweg('Alte Flüssigkeit absaugen, frische hinein, Druckgerät drauf. Dann öffnet der Tester Rad für Rad die Ventile. Halt den Nippel offen, bis keine Blasen mehr kommen, und mach ihn gleich zu.')] },
  };
})();
