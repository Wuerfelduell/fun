/* Handspiele zu Start-Stopp (startstopp.js).
   Prüfungen: ampelstopp (zur Ampel fahren), sperrliste (Bedingungen am Tester), batterieetikett (Aufkleber gegen Speicher), sensorzange (Zange gegen Sensor),
              schalterblick (Haubenkontakt oder Kupplung drücken), aussenfuehler (Thermometer gegen Tacho), bremshalt (Unterdruck nach dem Abstellen).
   Arbeit:    bmslernen (neue Batterie anmelden), umklemmen (Massekabel an die Karosserie).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, balken, fort, grundbild } = Griff, { box, disc, ring, P, L } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, STAHL, NACHT, f1, wahl, waehlt, falsch } = Griff.helfer, { werte, NASS, vergleich, komma } = Startstopp;
  const GRUND = '#4d5654', MATT = '#9fb3a6', HELL = '#dfe8e2', LED = '#8fd0a8', PAPIER = '#f8f9f4', TINTE = '#1f2a26';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), PLATZ_UNTEN = '<div id="la" style="display:contents"></div>', minus = (n) => String(n).replace('-', '−');
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c));
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`);
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(q); return falsch(tipp); } Ton.klack(); weiter(); }); };
  /** Bildschirm vom Tester oder vom Bordcomputer */
  const schirm = (x, y, b, h) => box(x, y, b, h, 9, '#3a4347', 1.6) + `<rect x="${x + 7}" y="${y + 7}" width="${b - 14}" height="${h - 14}" rx="4" fill="${NACHT}"/>`;

  // ---------- Zur Ampel rollen, anhalten, auskuppeln: Geht der Motor aus? ----------
  /** A im Kreispfeil, das Zeichen für Start-Stopp */
  const zeichen = (x, y, k, col, strich) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"><path d="M9.500 -8.500A13 13 0 1 0 13 1"/><path d="M4 -10.500L10.500 -8L11.500 -15" stroke-linejoin="round"/><path d="M-5.500 7L0 -7.500L5.500 7M-3.500 2.500H3.500" stroke-linejoin="round"/>${strich ? `<path d="M-15 13L15 -13" stroke="${NACHT}" stroke-width="7"/><path d="M-15 13L15 -13"/>` : ''}</g>`;
  function ampelstopp(o) {
    const d = werte(o.j), c = o.c, K = 128 / c.L, LINIE = 66; let x = 320, v = 92, f = 0, phase = 0, zeit = 0, u = 1700, bremst = false, gewarnt = 0;
    const svg = rahmen('ampelstopp', { neu: 1, ...o, text: 'Halt die Bremse, bis das Auto vor der weißen Linie steht. Danach Gang heraus und Kupplung los.' },
      `${grundbild('#b9c9cf')}<path d="M-40 92Q30 66 90 84T210 76T340 88V122H-40Z" fill="#8fa58a"/>${box(150, 44, 62, 72, 0, '#d8d2c2', 1.2)}${box(212, 58, 50, 58, 0, '#c9bba6', 1.2)}${wieder(6, (i) => `<rect x="${158 + (i % 3) * 18}" y="${54 + Math.floor(i / 3) * 24}" width="11" height="14" fill="#7d8f97"/>`)}${wieder(4, (i) => `<rect x="${220 + (i % 2) * 20}" y="${68 + Math.floor(i / 2) * 22}" width="12" height="13" fill="#7d8f97"/>`)}
<rect x="-40" y="116" width="380" height="34" fill="#5c6462"/><path d="M-40 116H340" stroke="#e3e7dc" stroke-width="3"/><path d="M${LINIE - 9} 122H${LINIE - 2}L${LINIE - 10} 146H${LINIE - 19}Z" fill="#fff"/><path d="M30 118V52" stroke="${O}" stroke-width="6"/>${box(19, 20, 22, 48, 6, '#23282b', 1.6)}<circle id="ar" cx="30" cy="30" r="6.500" fill="#e2453a"/><circle cx="30" cy="44" r="6.500" fill="#4a4a2c"/><circle cx="30" cy="58" r="6.500" fill="#2c4a34"/><g id="aa">${CarArt.draw(c.id, Karo.auto(o.j))}</g>
<rect x="-40" y="150" width="380" height="80" fill="#1c2427"/>${disc(84, 214, 58, NACHT, 2.4)}${wieder(7, (i) => { const a = Math.PI * (1 - i / 6); return `<path d="M${f1(84 + Math.cos(a) * 50)} ${f1(214 - Math.sin(a) * 50)}L${f1(84 + Math.cos(a) * 43)} ${f1(214 - Math.sin(a) * 43)}" stroke="${i > 4 ? ROT : HELL}" stroke-width="2.400"/>${tx(f1(84 + Math.cos(a) * 34), f1(218 - Math.sin(a) * 34), String(i), 11, MATT)}`; })}<path id="an" d="M84 214V170" stroke="${ROT}" stroke-width="3.400" stroke-linecap="round"/>${disc(84, 214, 6, '#39474b', 1)}<g id="az"></g>${tx(218, 208, '', 13, MATT, 'middle', 'id="at"')}${balken}`, `<div id="la" style="display:contents">${reihe(taste('Bremsen'))}</div>`);
    const auto = $('#aa'); auto.style.transition = 'none';
    const mal = () => { auto.setAttribute('transform', `translate(${f1(x)} 137) scale(${f1(K * 1000) / 1000})`); $('#an').setAttribute('transform', `rotate(${f1(-90 + u / 6000 * 180)} 84 214)`); }; mal();
    const anzeige = (col, strich, t) => { $('#az').innerHTML = col ? zeichen(218, 178, 1.25, col, strich) : ''; $('#at').textContent = t; };
    const knopf = (t, fn) => { $('#la').innerHTML = reihe(taste(t)); $('#gk').onclick = () => { if (vorbei()) return; Ton.klack(); fn(); }; };
    const steht = () => { phase = 1; bremst = false; v = 0; fort(.35); sag('Er steht. Jetzt den Gang heraus.', 'gut'); knopf('Gang heraus', () => { fort(.5); sag('Leerlauf. Und jetzt die Kupplung loslassen, der Fuß bleibt auf der Bremse.'); knopf('Kupplung los', () => { phase = 2; zeit = 0; $('#la').innerHTML = ''; sag('Schau auf den Drehzahlmesser.'); }); }); };
    halten($('#gk'), () => { if (phase === 0) bremst = true; }, () => { bremst = false; });
    let aus = false, an = false;
    takt(svg, (dt) => {
      if (vorbei()) return false;
      if (phase === 0) {
        v = bremst ? Math.max(0, v - 74 * dt) : v > 26 ? v - 5 * dt : Math.min(26, v + 30 * dt); x -= v * dt; u += ((v > 26 ? 900 + v * 9 : 820) - u) * Math.min(1, dt * 4); anzeige('', 0, `${Math.round(v * .5)} km/h`);
        if (x < LINIE - 14) { f++; Ton.nein(); x = 320; v = 92; bremst = false; sag('Über die Linie gerollt. Noch einmal, und diesmal früher bremsen.', 'rot'); }
        else if (v <= 0) { if (x > LINIE + 44) { if (!gewarnt) { gewarnt = 1; sag('Da passt noch ein Auto dazwischen. Lass kurz los, dann rollt er näher hin.'); } } else steht(); }
      } else if (phase === 1) u += (820 - u) * Math.min(1, dt * 4);
      else if (phase === 2) {
        zeit += dt; const soll = d.ampel === 'laeuft' || zeit < .5 || (d.ampel === 'kurz' && zeit > 4.5) ? (d.ampel === 'kurz' && zeit > 4.5 && zeit < 5.3 ? 1250 : 820) : 0; u += (soll - u) * Math.min(1, dt * 5);
        if (!soll && !aus) { aus = true; Ton.plopp(); anzeige('#58b368', 0, 'Motor aus'); } if (aus && soll && !an) { an = true; Ton.schlag(); brumm(40); anzeige(GELB, 1, 'Motor läuft'); } if (d.ampel === 'laeuft' && zeit > .8 && !an) { an = true; anzeige(GELB, 1, 'Motor läuft'); }
        fort(.5 + Math.min(.4, zeit / 18)); if (zeit > 7.2) { phase = 3; frag('Sieben Sekunden sind um. Was hat der Motor gemacht?', 3, [['stopp', 'Ging aus'], ['laeuft', 'Lief weiter'], ['kurz', 'Aus, dann von selbst an']], d.ampel, 'Das war etwas anderes. Der Drehzahlmesser sagt es: Bei null steht der Motor.', () => fertig(o, f), () => { f++; }); }
      }
      mal(); return true;
    });
  }

  // ---------- Der Tester zeigt alle Bedingungen. Welche ist nicht erfüllt? ----------
  function sperrliste(o) {
    const d = werte(o.j), g = d.grund, benzin = o.c.sprit !== 'D'; let da = 0, uhr = 0, f = 0, frei = false;
    const Z = [['batt', 'Batterieladung', `${g === 'batt' ? d.soc : 84} %`, 'über 70 %'], ['haube', 'Motorhaube', g === 'haube' ? 'offen' : 'zu', 'zu'], ['kuppl', 'Kupplung', g === 'kuppl' ? 'getreten' : 'frei', 'frei'], ['aussen', 'Außenluft', `${minus(d.aussen[0])} °C`, '−3 bis 38 °C'], ['wasser', 'Kühlwasser', g === 'wasser' ? '62 °C' : '88 °C', 'über 65 °C'], ['brems', 'Unterdruck', g === 'brems' ? '0,08 bar' : '0,70 bar', 'über 0,50 bar'], ['klima', 'Klimaanlage', g === 'klima' ? 'volle Kraft' : 'halbe Kraft', 'nicht voll'], benzin ? ['tuer', 'Fahrertür', 'zu', 'zu'] : ['filter', 'Rußfilter', g === 'filter' ? 'brennt frei' : 'ruht', 'ruht']];
    const Y = (i) => 62 + i * 19;
    const svg = rahmen('sperrliste', { neu: 1, ...o, text: 'Der Tester fragt alle Bedingungen ab. Tipp die Zeile an, die nicht erfüllt ist.' },
      `${grundbild(GRUND)}${schirm(8, 18, 284, 196)}${tx(22, 41, 'Darf der Motor ausgehen?', 13, MATT, 'start')}${tx(192, 41, 'Ist', 13, MATT, 'end')}${tx(280, 41, 'Nötig', 13, MATT, 'end')}<path d="M20 47H280" stroke="#39474b" stroke-width="1.500"/><g id="sz"></g>${balken}`, `<div id="la" style="display:contents">${reihe(taste('Alles ist erfüllt', 'gk', 'hell'))}</div>`);
    const mal = (rot = -1) => { $('#sz').innerHTML = Z.slice(0, da).map(([, n, ist, soll], i) => `${i === rot ? `<rect x="16" y="${Y(i) - 14}" width="268" height="18" rx="3" fill="#7a3a2c"/>` : i % 2 ? '' : `<rect x="16" y="${Y(i) - 14}" width="268" height="18" rx="3" fill="#1b2528"/>`}${tx(22, Y(i), n, 13.5, HELL, 'start')}${tx(192, Y(i), ist, 13.5, '#fff', 'end')}${tx(280, Y(i), soll, 12.5, MATT, 'end')}`).join(''); };
    const passt = (k) => { if (vorbei() || !frei) return; if (k === g) { mal(Z.findIndex((z) => z[0] === g)); Ton.klack(); return fertig(o, f); } f++; Ton.nein(); if (!k) return sag('Eine Zeile passt nicht. Vergleich in jeder das Ist mit dem, was nötig ist.', 'rot'); const z = Z.find((q) => q[0] === k); sag(`${z[1]}: ${z[2]}, nötig ist ${z[3]}. Das passt.`, 'rot'); };
    finger(svg, { ab: (p) => { const i = Math.round((p[1] - 57) / 19); if (i >= 0 && i < da) passt(Z[i][0]); } }); $('#gk').onclick = () => passt('');
    takt(svg, (dt) => { if (vorbei()) return false; if (da < Z.length) { uhr += dt; if (uhr > .32) { uhr = 0; da++; Ton.tack(.15); mal(); fort(da / Z.length * .9); if (da === Z.length) frei = true; } } return true; });
  }

  // ---------- Aufkleber sauber wischen und mit dem Speicher vergleichen ----------
  const stopfen = (x, y, n, w) => wieder(n, (i) => disc(x + i * w, y, 6, '#59646a', 1.2) + `<path d="M${x + i * w - 4} ${y}h8" stroke="${O}" stroke-width="1.6"/>`);
  /** Batterie von vorn mit Aufkleber. typ = was darauf steht, alter = wann sie eingebaut wurde */
  const batterie = (x, y, typ, alter) => { const nass = typ === NASS, [art, ah] = [nass ? 'NASS' : 'AGM', typ.match(/\d+ Ah/)[0]]; return box(x, y, 150, 128, 7, '#262c2f', 2.4) + box(x, y, 150, 22, 7, '#3a4246', 1.6) + box(x + 14, y - 12, 18, 13, 3, STAHL, 1.4) + box(x + 118, y - 12, 18, 13, 3, STAHL, 1.4) + tx(x + 23, y + 17, '−', 17, '#9fb3bd') + tx(x + 127, y + 17, '+', 17, '#d5695e') + (nass ? stopfen(x + 45, y + 11, 5, 15) : '') + box(x + 9, y + 30, 132, 90, 4, nass ? '#e9e2cf' : '#d9e6ea', 1.4) + box(x + 9, y + 30, 132, 25, 4, nass ? '#a33428' : '#2a5f82', 0) + tx(x + 75, y + 49, nass ? 'Starterbatterie' : 'Start-Stop', 15, '#fff') + tx(x + 18, y + 77, art, 21, TINTE, 'start') + tx(x + 133, y + 77, ah, 19, TINTE, 'end') + `<g transform="rotate(-2 ${x + 75} ${y + 98})">${box(x + 17, y + 87, 116, 27, 2, '#ffe9a6', 1)}${tx(x + 75, y + 98, 'eingebaut', 9.5, '#7a6a3a')}${tx(x + 75, y + 110, alter, 13, '#2a4f8a')}</g>`; };
  function batterieetikett(o) {
    const d = werte(o.j), DRECK = Array.from({ length: 15 }, (_, i) => [26 + (i % 5) * 29 + (i % 2) * 5, 104 + Math.floor(i / 5) * 27, 20 + (i * 7) % 6, 1]); let f = 0, gefragt = false;
    const svg = rahmen('batterieetikett', { neu: 1, ...o, text: 'Wisch den Aufkleber mit dem Finger sauber. Dann vergleich ihn mit dem, was der Tester aus dem Auto liest.' },
      `${grundbild(GRUND)}${batterie(10, 62, d.etikett[0], d.etikett[1])}<g id="bd"></g>${schirm(172, 44, 120, 154)}${tx(232, 70, 'Im Auto', 13, MATT)}${tx(232, 86, 'gespeichert', 13, MATT)}${tx(232, 116, d.auto[0].split(' ')[0].replace('Nassbatterie', 'NASS'), 20, '#fff')}${tx(232, 138, d.auto[0].match(/\d+ Ah/)[0], 17, '#fff')}${tx(232, 164, 'eingebaut', 12, MATT)}${tx(232, 183, d.auto[1], 14.5, '#fff')}${balken}`, PLATZ_UNTEN);
    const mal = () => { $('#bd').innerHTML = DRECK.map(([x, y, r, a], i) => (a > .02 ? `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" fill="${['#4a4034', '#5b4e3d', '#3d362c'][i % 3]}" opacity="${f1(a * 9.6) / 10}"/>` : '')).join(''); }; mal();
    const wisch = (p, w) => { if (vorbei() || gefragt) return; DRECK.forEach((q) => { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < q[2] + 9) q[3] = Math.max(0, q[3] - w * .03); }); mal(); const rest = DRECK.reduce((s, q) => s + q[3], 0) / DRECK.length; fort((1 - rest) * .8); if (Math.random() < .1) Ton.wisch(); if (rest < .08) { gefragt = true; DRECK.forEach((q) => { q[3] = 0; }); mal(); frag('Sauber. Was stimmt zwischen Aufkleber und Auto nicht überein?', 2, [['gleich', 'Alles stimmt'], ['typ', 'Nur der Typ'], ['alter', 'Nur das Alter'], ['beides', 'Typ und Alter']], vergleich(d), 'Lies noch einmal beide Seiten: zuerst den Typ, dann das Alter.', () => fertig(o, f), () => { f++; }); } };
    finger(svg, { ab: (p) => wisch(p, 6), zug: (p, q) => wisch(p, Math.hypot(q[0], q[1])) });
  }

  // ---------- Zange um jedes Kabel, das vom Minuspol weggeht ----------
  function sensorzange(o) {
    const [dick, sensor, neben] = werte(o.j).strom, da = new Set(); let H = [250, 132], an = '', weit = 0, f = 0;
    const WEGE = { dick: [[168, 120], [190, 128], [206, 144], [216, 164], [222, 184], [224, 200]], daten: [[112, 92], [110, 74], [104, 58], [96, 40]], neben: neben ? [[50, 126], [34, 118], [22, 102], [16, 84], [14, 64], [10, 46]] : [] }, zug = (l) => `M${l.map((q) => q.join(' ')).join('L')}`;
    const svg = rahmen('sensorzange', { neu: 1, ...o, text: 'Licht und Gebläse laufen, der Motor ist aus. Leg die Zange um jedes Kabel, das vom Minuspol weggeht.' },
      `${grundbild(GRUND)}${box(12, 142, 172, 90, 7, '#262c2f', 2.4)}${tx(148, 190, '−', 30, '#9fb3bd')}${neben ? `<path d="M66 130Q22 128 16 84T8 14" fill="none" stroke="${O}" stroke-width="10"/><path d="M66 130Q22 128 16 84T8 14" fill="none" stroke="#3d5f7d" stroke-width="6.500"/>` : ''}<path d="M112 100Q112 66 92 20" fill="none" stroke="${O}" stroke-width="5"/><path d="M112 100Q112 66 92 20" fill="none" stroke="#4a5458" stroke-width="2.600"/><path d="M150 118Q220 118 224 212" fill="none" stroke="${O}" stroke-width="17"/><path d="M150 118Q220 118 224 212" fill="none" stroke="#b5763c" stroke-width="12"/>${disc(224, 212, 13, STAHL, 2)}${disc(74, 134, 19, STAHL, 2.4)}${disc(74, 134, 9, '#c9d0cb', 1.4)}${neben ? ring(66, 130, 11, 5, '#d9a93c') : ''}${box(84, 100, 74, 40, 7, '#2b3236', 2.4)}${box(94, 110, 44, 16, 3, '#c9d0cb', 1)}${tx(116, 122, 'Sensor', 11.5, TINTE)}${disc(150, 118, 7, STAHL, 1.4)}
${schirm(172, 18, 120, 74)}${tx(184, 42, 'Zange', 12.5, MATT, 'start')}${tx(282, 43, '–', 18, '#fff', 'end', 'id="zv"')}${tx(184, 74, 'Sensor', 12.5, MATT, 'start')}${tx(282, 75, `${komma(sensor)} A`, 18, LED, 'end')}<g id="zm"></g><g id="zh"><path d="M0 16V56" stroke="${O}" stroke-width="17" stroke-linecap="round"/><path d="M0 18V54" stroke="${GELB}" stroke-width="12" stroke-linecap="round"/><path d="M-5 -15A16 16 0 1 0 5 -15" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M-5 -15A16 16 0 1 0 5 -15" fill="none" stroke="#e2453a" stroke-width="5.500" stroke-linecap="round"/></g>${balken}`, `<div id="la" style="display:contents">${reihe(taste('Alle Kabel gemessen', 'gk', 'hell'))}</div>`);
    const mal = () => { $('#zh').setAttribute('transform', `translate(${f1(H[0])} ${f1(H[1])})`); }; mal();
    const wo = () => { let gut = '', nah = 15; Object.entries(WEGE).forEach(([k, l]) => l.forEach(([x, y]) => { const w = Math.hypot(x - H[0], y - H[1]); if (w < nah) { nah = w; gut = k; } })); return gut; };
    const WERT = { dick, daten: 0, neben }, MARKE = { dick: [238, 186], daten: [98, 46], neben: [40, 62] };
    const zieh = (p) => { if (vorbei() || !$('#gk')) return; H = [enge(p[0], 4, 292), enge(p[1] - 26, 22, 206)]; mal(); const k = wo(); if (k !== an) { an = k; weit = 0; } }; finger(svg, { ab: zieh, zug: zieh });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!da.has('dick')) return sag('Beim dicken Kabel fängt man an. Dort geht fast der ganze Strom durch.', 'rot'); if (neben && !da.has('neben')) { f++; Ton.nein(); return sag('Vom Minuspol geht noch etwas weg, das du nicht gemessen hast.', 'rot'); }
      Ton.klick(); frag('Was sagt der Vergleich von Zange und Sensor?', 3, [['gleich', 'Beide gleich'], ['luegt', 'Sensor falsch'], ['neben', 'Strom läuft daneben']], neben ? 'neben' : dick === sensor ? 'gleich' : 'luegt', 'Schau auf die Zahlen: am dicken Kabel, am Sensor und an allem, was sonst noch vom Pol weggeht.', () => fertig(o, f), () => { f++; });
    };
    takt(svg, (dt) => {
      if (vorbei()) return false; weit += dt; const zv = $('#zv'); if (!an) { zv.textContent = '0,0 A'; return true; } const w = WERT[an], z = w * Math.min(1, weit * 2.4); zv.textContent = `${komma(z + (z ? (Math.random() - .5) * .1 * (weit < .6) : 0))} A`;
      if (weit > .6 && !da.has(an)) { da.add(an); Ton.pling(); const [x, y] = MARKE[an]; $('#zm').insertAdjacentHTML('beforeend', `${box(x, y - 11, 46, 20, 5, '#2f6a49', 1.2)}${tx(x + 23, y + 4, `${komma(w)} A`, 12.5, '#fff')}`); fort(.3 * da.size); if (an === 'daten') sag('Das dünne ist nur die Datenleitung vom Sensor. Dort fließt so gut wie nichts.'); } return true;
    });
  }

  // ---------- Drücken und zuschauen, ob die Anzeige folgt ----------
  function schalterblick(o) {
    const d = werte(o.j), haube = o.pid === 'sshaube', fest = (haube ? d.haube : d.kuppl) === 'fest', [frei, zu] = haube ? ['offen', 'zu'] : ['frei', 'getreten']; let an = false, q = 0, f = 0, mal2 = 0, lang = 0, war = false, gefragt = false;
    const bild = haube
      ? `${box(40, 150, 220, 60, 10, '#7d888b', 2.4)}${box(112, 128, 76, 36, 6, '#2b3236', 2)}<g id="sb">${box(136, 78, 28, 60, 5, '#dfe5e2', 2)}<path d="M136 90h28" stroke="#b9c3c7" stroke-width="3"/></g>${box(112, 134, 76, 34, 6, '#30373a', 2)}${tx(150, 156, 'Haube', 12.5, MATT)}<path d="M188 152H236Q256 152 256 128V84" fill="none" stroke="${O}" stroke-width="6"/><path d="M188 152H236Q256 152 256 128V84" fill="none" stroke="#4a5458" stroke-width="3"/>`
      : `${box(196, 84, 64, 26, 4, '#30373a', 2)}${box(150, 96, 40, 22, 4, '#e9e7df', 1.8)}${box(190, 102, 14, 10, 2, '#c9ced1', 1.2)}<path d="M150 107H112Q92 107 92 88" fill="none" stroke="${O}" stroke-width="5"/><g id="sb"><path d="M224 96Q232 146 196 178" fill="none" stroke="${O}" stroke-width="17" stroke-linecap="round"/><path d="M224 96Q232 146 196 178" fill="none" stroke="#66747b" stroke-width="11" stroke-linecap="round"/><g transform="translate(190 182) rotate(48)">${box(-13, -22, 26, 44, 5, '#1f2426', 2)}${wieder(4, (i) => `<path d="M-9 ${-14 + i * 9}h18" stroke="#4a5458" stroke-width="2.400"/>`)}</g></g>${disc(224, 97, 6, STAHL, 1.4)}`;
    const svg = rahmen('schalterblick', { neu: 1, ...o, text: haube ? 'Drück mit dem Finger auf den hellen Stift und lass wieder los. Schau dabei auf den Tester.' : 'Drück mit dem Finger auf das Pedal und lass wieder los. Schau dabei auf den Tester.' }, `${grundbild(GRUND)}${schirm(56, 18, 188, 52)}${tx(72, 50, haube ? 'Motorhaube' : 'Kupplung', 14, MATT, 'start')}${tx(230, 51, '', 20, LED, 'end', 'id="sv"')}${bild}${balken}`, PLATZ_UNTEN);
    const mal = () => { $('#sb').setAttribute('transform', haube ? `translate(0 ${f1(q * 26)})` : `rotate(${f1(q * 16)} 224 96)`); $('#sv').textContent = fest ? (haube ? 'offen' : 'getreten') : q > .6 ? zu : frei; }; mal();
    finger(svg, { ab: (p) => { if (vorbei() || gefragt) return; if (haube ? Math.abs(p[0] - 150) < 42 && p[1] > 62 && p[1] < 150 : Math.hypot(p[0] - 192, p[1] - 176) < 52 || Math.hypot(p[0] - 224, p[1] - 132) < 34) an = true; }, auf: () => { an = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; q = enge(q + (an ? 6 : -6) * dt, 0, 1); lang += dt; const jetzt = q > .6; if (jetzt !== war) { war = jetzt; lang = 0; Ton.klick(); brumm(12); if (jetzt) { mal2++; fort(Math.min(.8, mal2 * .35)); } }
      mal(); if (!gefragt && mal2 >= 2 && !an && q === 0 && lang > .5) { gefragt = true; const [zuerst, dann] = haube ? ['offen', 'zu'] : ['getreten', 'frei']; frag('Zweimal gedrückt, zweimal losgelassen. Was hat die Anzeige gemacht?', 3, [['folgt', haube ? 'Folgt dem Finger' : 'Folgt dem Pedal'], ['fest', `Immer „${zuerst}“`], ['anders', `Immer „${dann}“`]], fest ? 'fest' : 'folgt', 'Das stimmt nicht. Beim nächsten Mal genau hinschauen, während du drückst.', () => fertig(o, f), () => { f++; }); } return true;
    });
  }

  // ---------- Thermometer dorthin halten, wo der Fühler sitzt ----------
  function aussenfuehler(o) {
    const [tacho, echt] = werte(o.j).aussen, c = o.c, K = 200 / c.L, X = 34, Y = 196; let H = [262, 66], t = echt + 7, ort = 'sonne', f = 0, ruhig = 0, liest = false;
    const ZONE = { fuehler: [X + 4, Y - 26, 26], haube: [X + 48, Y - 74, 34], auspuff: [X + 192, Y - 16, 26] }, WAERME = { fuehler: 0, haube: 24, auspuff: 19, sonne: 7 };
    const svg = rahmen('aussenfuehler', { neu: 1, ...o, text: 'Der Fühler steckt vorn hinter der Stoßstange. Halt das Thermometer genau dort in den Schatten, bis es ruhig steht.' },
      `${grundbild(echt < 0 ? '#c3d3dc' : '#bcd3dc')}${disc(284, 40, 17, '#ffd96b', 0)}<rect x="-40" y="${Y - 8}" width="380" height="50" fill="${echt < 0 ? '#e6ecee' : '#7d8784'}"/><g transform="translate(${X} ${Y}) scale(${f1(K * 1000) / 1000})">${CarArt.draw(c.id, Karo.auto(o.j))}</g>${schirm(14, 18, 128, 46)}${tx(28, 47, 'Tacho', 13, MATT, 'start')}${tx(130, 48, `${minus(tacho)} °C`, 19, '#fff', 'end')}<g id="th">${box(-9, -60, 18, 60, 8, PAPIER, 1.8)}<rect id="ts" x="-2.500" y="-40" width="5" height="34" fill="${ROT}"/>${disc(0, 0, 11, ROT, 1.8)}${box(-26, -92, 52, 26, 6, '#2b3236', 1.6)}${tx(0, -74, '', 14, '#fff', 'middle', 'id="tv"')}</g>${balken}`, `<div id="la" style="display:contents">${reihe(taste('Ablesen'))}</div>`);
    const mal = () => { $('#th').setAttribute('transform', `translate(${f1(H[0])} ${f1(H[1])})`); const h = enge((t + 12) / 70 * 46, 4, 48); $('#ts').setAttribute('y', f1(-6 - h)); $('#ts').setAttribute('height', f1(h)); $('#tv').textContent = `${minus(Math.round(t))} °C`; };
    H = [262, 128]; mal();
    const zieh = (p) => { if (vorbei() || liest) return; H = [enge(p[0], 26, 276), enge(p[1], 108, 206)]; ort = Object.keys(ZONE).find((k) => Math.hypot(H[0] - ZONE[k][0], H[1] - ZONE[k][1]) < ZONE[k][2]) || 'sonne'; ruhig = 0; }; finger(svg, { ab: zieh, zug: zieh });
    $('#gk').onclick = () => {
      if (vorbei() || liest) return; if (ort !== 'fuehler') { f++; Ton.nein(); return sag({ haube: 'Dort misst du die warme Motorhaube, nicht die Luft am Fühler.', auspuff: 'Dort kommt der Auspuff heraus. Das ist nicht die Luft am Fühler.', sonne: 'Hier scheint die Sonne darauf. Der Fühler sitzt vorn unten im Schatten.' }[ort], 'rot'); }
      if (Math.abs(t - echt) > .6) { f++; return sag('Es bewegt sich noch. Ein Thermometer braucht seine Zeit.', 'rot'); }
      liest = true; Ton.klick(); fort(.8); frag('Passt das zu dem, was im Tacho steht?', 2, [['ja', 'Ja, fast gleich'], ['nein', 'Nein, weit daneben']], Math.abs(tacho - echt) <= 3 ? 'ja' : 'nein', 'Vergleich die beiden Zahlen, und achte auf das Vorzeichen.', () => fertig(o, f), () => { f++; });
    };
    takt(svg, (dt) => { if (vorbei()) return false; ruhig += dt; const ziel = echt + WAERME[ort]; t += (ziel - t) * Math.min(1, dt * 1.5); if (Math.abs(ziel - t) < .3) t = ziel; if (!liest) fort(ort === 'fuehler' ? enge(1 - Math.abs(t - echt) / 20, 0, 1) * .6 : 0); mal(); return true; });
  }

  // ---------- Motor aus: Bleibt der Unterdruck stehen? ----------
  function bremshalt(o) {
    const haelt = werte(o.j).haelt; let zeit = -1, v = .72, f = 0, gefragt = false;
    const w = (x) => -130 + x * 260, svg = rahmen('bremshalt', { neu: 1, ...o, text: 'Die Uhr hängt an der Leitung zum Bremskraftverstärker. Stell den Motor ab und lass das Pedal in Ruhe.' },
      `${grundbild(GRUND)}${disc(112, 116, 86, '#e9ece4', 4)}${wieder(11, (i) => `<g transform="rotate(${w(i / 10)} 112 116)"><path d="M112 40v${i % 2 ? 8 : 13}" stroke="${O}" stroke-width="2.400"/></g>`)}${[0, .2, .4, .6, .8, 1].map((x) => { const a = (w(x) - 90) * Math.PI / 180; return tx(f1(112 + Math.cos(a) * 52), f1(121 + Math.sin(a) * 52), komma(x), 12, TINTE); }).join('')}${tx(112, 162, 'bar unter Luft', 11, '#5d6b62')}<path id="bn" d="M112 126V50" stroke="${ROT}" stroke-width="4" stroke-linecap="round"/>${disc(112, 116, 8, '#39474b', 1.4)}${schirm(210, 40, 82, 60)}${tx(251, 62, 'Motor', 12, MATT)}${tx(251, 84, 'läuft', 17, LED, 'middle', 'id="bm"')}${schirm(210, 116, 82, 60)}${tx(251, 138, 'Zeit', 12, MATT)}${tx(251, 160, '0:00', 17, '#fff', 'middle', 'id="bz"')}${balken}`, `<div id="la" style="display:contents">${reihe(taste('Motor abstellen'))}</div>`);
    const mal = (z = 0) => { $('#bn').setAttribute('transform', `rotate(${f1(w(v) + (zeit < 0 ? Math.sin(z * 9) * .8 : 0))} 112 116)`); }; mal();
    $('#gk').onclick = () => { if (vorbei() || zeit >= 0) return; zeit = 0; Ton.klack(); $('#la').innerHTML = ''; $('#bm').textContent = 'aus'; sag('Der Motor steht. Schau auf den Zeiger. Ab der sechsten Sekunde läuft die Uhr im Zeitraffer.'); };
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (zeit >= 0 && zeit < 300) { zeit = Math.min(300, zeit + dt * (zeit < 6 ? 1 : 80)); v = haelt ? .72 - .04 * zeit / 300 : Math.max(.03, .72 * Math.exp(-zeit / 1.5)); if (!haelt && zeit < 5 && Math.random() < dt * 9) Ton.pfff(.1); $('#bz').textContent = `${Math.floor(zeit / 60)}:${String(Math.floor(zeit % 60)).padStart(2, '0')}`; fort(zeit / 300 * .85); }
      if (zeit >= 300 && !gefragt) { gefragt = true; frag('Fünf Minuten sind um. Was hat der Zeiger gemacht?', 3, [['haelt', 'Er blieb fast stehen'], ['langsam', 'Er sank in Minuten'], ['faellt', 'Er fiel sofort']], haelt ? 'haelt' : 'faellt', 'Das war es nicht. Denk an die ersten Sekunden nach dem Abstellen.', () => fertig(o, f), () => { f++; }); }
      mal(z); return true;
    });
  }

  // ---------- Neue Batterie anmelden: Typ, Größe und Alter vom Aufkleber ----------
  function bmslernen(o) {
    const d = werte(o.j), [typ, alter] = d.etikett, art = typ === NASS ? 'NASS' : 'AGM', ah = typ.match(/\d+/)[0], neu = alter !== d.auto[1]; let f = 0, k = 0; const kurz = (x) => (x === NASS ? 'Nass' : 'AGM'), W = [kurz(d.auto[0]), d.auto[0].match(/\d+ Ah/)[0], d.auto[1]];
    rahmen('bmslernen', { neu: 1, titel: 'Batterie anlernen', ...o, text: '' }, `${grundbild(GRUND)}${batterie(10, 62, typ, alter)}${schirm(172, 34, 120, 166)}${tx(232, 60, 'Batterie im Auto', 12.5, MATT)}<g id="bw"></g>${balken}`, PLATZ_UNTEN);
    const FELD = ['Typ', 'Größe', 'Eingebaut'], mal = () => { $('#bw').innerHTML = FELD.map((n, i) => `${i === k ? `<rect x="180" y="${72 + i * 40}" width="104" height="36" rx="4" fill="#24343a"/>` : ''}${tx(186, 87 + i * 40, n, 11.5, MATT, 'start')}${tx(278, 102 + i * 40, W[i], i === 2 ? 14 : 17, i < k ? '#fff' : '#6f8078', 'end')}`).join(''); };
    const FRAGE = [['Welcher Typ steht auf der Batterie?', 3, [['AGM', 'AGM'], ['EFB', 'EFB'], ['NASS', 'Nass']], art, 'Lies den Aufkleber. Ein falscher Typ wird falsch geladen: AGM verträgt mehr Spannung als eine nasse.'], ['Wie viele Amperestunden hat sie?', 4, [['60', '60'], ['70', '70'], ['80', '80'], ['95', '95']], ah, 'Auf dem Aufkleber steht die Zahl vor „Ah“.'], ['Ist es eine andere Batterie als die, die das Auto kennt?', 2, [['neu', 'Ja, eine neue'], ['alt', 'Nein, dieselbe']], neu ? 'neu' : 'alt', neu ? 'Schau auf den Zettel mit dem Datum. Die alte ist längst weg, und das Auto rechnet noch mit ihr.' : 'Sie ist nicht getauscht worden. Meldest du sie als neu, rechnet das Auto mit einer jungen, und die ist sie nicht.']];
    const weiter = () => { mal(); if (k > 2) { Ton.fertig(); return ende(f, neu ? 'Gespeichert. Das Auto lädt sie ab jetzt wie eine neue.' : 'Gespeichert. Das Auto fängt mit dem Zählen neu an.'); } const [t, n, l, soll, tipp] = FRAGE[k]; frag(t, n, l, soll, tipp, () => { W[k] = [kurz(typ), `${ah} Ah`, neu ? alter : W[2]][k]; k++; fort(k / 3); weiter(); }, () => { f++; }); }; weiter();
  }

  // ---------- Das Zusatzkabel vom Minuspol weg an die Karosserie ----------
  function umklemmen(o) {
    const ZIEL = { gut: [258, 182], lack: [34, 184], plus: [197, 102], sensor: [126, 84] }; let phase = 0, w = 0, H = [70, 104], f = 0, zieht = false, zu = 0;
    const SAGT = { lack: 'Unter der Schraube ist Lack, und durch Lack kommt kein Strom.', plus: 'Halt, das ist der Pluspol! Masse an Plus ist ein Kurzschluss.', sensor: 'Der Sensor ist kein Anschluss. An sein Gehäuse gehört nichts.' };
    const svg = rahmen('umklemmen', { neu: 1, titel: 'Massekabel umklemmen', ...o, text: 'Dreh zuerst die Mutter am Minuspol auf: mit dem Finger links herum im Kreis.' },
      `${grundbild('#7f8b88')}<path d="M-40 168H340V230H-40Z" fill="#6b8f6a"/><path d="M-40 168H340" stroke="${O}" stroke-width="2.400"/>${box(48, 106, 184, 78, 7, '#262c2f', 2.4)}${tx(96, 142, '−', 24, '#9fb3bd')}${tx(197, 142, '+', 24, '#d5695e')}<path d="M152 80Q262 58 258 176" fill="none" stroke="${O}" stroke-width="13"/><path d="M152 80Q262 58 258 176" fill="none" stroke="#b5763c" stroke-width="9"/>${box(184, 92, 26, 18, 4, '#c23a2d', 1.8)}${disc(258, 182, 21, '#dfe5e2', 1.6)}${disc(258, 182, 11, STAHL, 2)}${tx(258, 216, 'blankes Blech', 11, '#fff')}${disc(34, 184, 11, '#5f7a5c', 2)}<path d="M29 184h10" stroke="${O}" stroke-width="2"/>${tx(38, 216, 'unter Lack', 11, '#fff')}${disc(70, 104, 16, STAHL, 2)}${box(92, 70, 66, 30, 5, '#2b3236', 2)}${tx(125, 90, 'Sensor', 12, HELL)}<g id="uk"></g><g id="um"></g>${balken}`, PLATZ_UNTEN);
    const mal = () => { const [x, y] = H; $('#uk').innerHTML = `<path d="M-10 60Q20 ${f1(40 + y * .2)} ${f1(x)} ${f1(y)}" fill="none" stroke="${O}" stroke-width="10"/><path d="M-10 60Q20 ${f1(40 + y * .2)} ${f1(x)} ${f1(y)}" fill="none" stroke="#3d5f7d" stroke-width="6.500"/>${ring(x, y, 13, 6, '#d9a93c')}`; $('#um').innerHTML = phase === 0 ? `<g transform="translate(70 104) rotate(${f1(w)})">${P('M0 -10L8.700 -5V5L0 10L-8.700 5V-5Z', '#e6ebe8', 1.8)}<path d="M0 0H34" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M0 0H34" stroke="${GELB}" stroke-width="5" stroke-linecap="round"/></g>` : ''; }; mal();
    const K = kreisen((g) => { if (vorbei() || phase) return; w = enge(w + g, -720, 0); if (Math.random() < .12) Ton.raste(); fort(-w / 720 * .4); if (w <= -720) { phase = 1; Ton.klong(); brumm(30); sag('Lose. Zieh das Kabel jetzt an eine Stelle, von der aus der Strom durch den Sensor muss.', 'gut'); } mal(); });
    finger(svg, { ab: (p) => { if (phase === 0) return K.ab(p); if (phase === 1 && Math.hypot(p[0] - H[0], p[1] - H[1]) < 40) zieht = true; }, zug: (p) => { if (phase === 0) return K.zug(p); if (phase === 1 && zieht) { H = [enge(p[0], 4, 292), enge(p[1], 24, 208)]; mal(); } }, auf: () => {
      if (phase !== 1 || !zieht || vorbei()) return; zieht = false; const k = Object.keys(ZIEL).find((q) => Math.hypot(H[0] - ZIEL[q][0], H[1] - ZIEL[q][1]) < 26);
      if (k === 'gut') { H = ZIEL.gut.slice(); phase = 2; mal(); fort(.8); Ton.klack(); sag('Dort liegt es auf blankem Blech. Und jetzt fest, damit nichts wackelt.', 'gut'); $('#la').innerHTML = reihe(taste('Mutter festziehen')); $('#gk').onclick = () => { if (vorbei() || zu) return; zu = 1; Ton.akku(); fort(1); ende(f, 'Fest. Alles, was zum Minuspol will, muss jetzt am Zähler vorbei.'); }; return; }
      if (k) { f++; k === 'plus' ? Ton.brzz() : Ton.nein(); brumm(60); sag(SAGT[k], 'rot'); H = [90, 134]; mal(); }
    } });
  }

  Object.assign(Griff, { ampelstopp, sperrliste, batterieetikett, sensorzange, schalterblick, aussenfuehler, bremshalt, bmslernen, umklemmen });

  // ---------- Welches Teil welches Spiel bekommt ----------
  const pins = () => `${grundbild('#7d888b')}${box(66, 52, 168, 116, 16, '#2b3236', 3)}${box(82, 68, 136, 84, 10, '#1a2023', 2)}${[112, 150, 188].map((x) => box(x - 9, 84, 18, 52, 3, '#d9a93c', 1.8)).join('')}`;
  Object.assign(GRIFFPLAN, {
    'strom.bms': { tun: ['bmslernen', {}] }, 'strom.zusatz': { tun: ['umklemmen', {}] },
    'strom.hkontakt': { tun: ['wisch', { feld: [150, 110, 62, 0, .62], n: 34, farbe: ['#7fc0a0', '#5f9f86', '#a9d3c0'], bild: pins, titel: 'Stifte im Stecker reinigen', text: 'Der grüne Belag ist gerostetes Kupfer. Bürste ihn weg, bis die drei Stifte wieder glänzen.', gut: 'Blank und trocken. Ein wenig Fett darauf, dann bleibt das Wasser draußen.' }] },
    'hydr.kschalter': { statt: ['druck', { bild: 'clip', rein: 1, titel: 'Schalter einrasten', text: 'Halt das Pedal ganz oben und drück den Schalter in seine Klammer. Sein Stift stellt sich dabei von selbst auf die richtige Länge.', fest: 'Zu fest! Der Stift ist aus Kunststoff.', gut: 'Er sitzt, und der Stift berührt gerade das Pedal.' }] },
    'kuehl.afuehler': { statt: ['druck', { bild: 'clip', rein: 1, titel: 'Fühler einclipsen', text: 'Er gehört in den Halter hinter der Stoßstange, frei im Fahrtwind. Drück ihn hinein, bis er klickt.', fest: 'Zu fest! Der Halter ist nur aus Kunststoff.', gut: 'Er sitzt, und an seine Rippen kommt Luft.' }] },
  });
})();
