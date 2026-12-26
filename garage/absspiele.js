/* Handspiele rund um ABS und ESP. Werte kommen aus Abs.werte(j) in abs.js.
   Prüfungen: radsignal, raddrehvolt, kabelbiegen, absspalt, ringblick, polkarte, flankenlesen, pumpentest, lenkwinkel.
   Arbeit: lagerseite (welche Seite vom neuen Radlager zum Sensor schaut). Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, drehe, balken, fort, grundbild } = Griff, { box, disc, ring, P, L, hose, rays, fins, vf } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, GUSS, LOCH, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer;
  const ALU = 'url(#mAlu)', GUMMI = '#2a3033', SCHIRM = '#10211c', LCD = '#c5d3ae', MATT = '#9fb3a6', GRUND = '#4d5654', ROST = '#a4572c', RAD = Abs.RAD;
  const zufall = (n) => Math.floor(Math.random() * n), ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  /** Antworten in zwei Spalten. Eine einzelne am Schluss geht über die ganze Breite. */
  const paar = (l) => { const s = wahl(l).replace('gangwahl"', 'gangwahl" style="grid-template-columns:repeat(2,1fr);grid-auto-flow:row"'); return l.length % 2 ? s.replace(`data-r="${l[l.length - 1][0]}"`, `style="grid-column:1/-1" data-r="${l[l.length - 1][0]}"`) : s; };
  const mische = (l) => { const x = [...l]; for (let i = x.length - 1; i > 0; i--) { const k = zufall(i + 1); [x[i], x[k]] = [x[k], x[i]]; } return x; };
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(Abs.werte(o.j), o.c));
  const anzeige = (x, y, b, id, t = '0,00') => `${box(x, y, b, 38, 5, LCD)}${tx(x + b / 2, y + 27, t, 24, '#1f2a1c', 'middle', `id="${id}"`)}`;

  // ---------- Das Steuergerät antwortet nicht: reihum anklopfen ----------
  /** wer = das Steuergerät, das schweigt. Auch für lenkspiele.js */
  function ohneAntwort(o, name, wer = 'ABS', fort = () => fertig(o, 0)) {
    const GERAET = ['Motor', 'Airbag', 'Tacho', wer], Y = (i) => 52 + i * 42, da = [0, 0, 0, 0]; let an = -1, t = 0;
    const svg = rahmen(name, { neu: 1, ...o, text: `${wer === 'ABS' ? 'Vom ABS' : `Von der ${wer}`} kommt keine Antwort. Klopf bei allen Steuergeräten an, dann weißt du, ob es am Kabel vom Tester liegt.` },
      `${grundbild(GRUND)}${box(8, 24, 284, 188, 8, SCHIRM)}${GERAET.map((n, i) => `<rect id="gz${i}" x="16" y="${Y(i) - 18}" width="268" height="36" rx="6" fill="#1b3a30" stroke="#2c4a40"/>${tx(28, Y(i) + 6, n, 18, HELL, 'start')}${tx(272, Y(i) + 6, 'antippen', 16, MATT, 'end', `id="gt${i}"`)}`).join('')}`, '');
    takt(svg, (dt) => {
      if (vorbei()) return false; if (an < 0) return true; t += dt; const i = an; zeig(`gt${i}`, 'fragt ' + '.'.repeat(1 + (Math.floor(t * 5) % 3)), GELB); if (t < (i === 3 ? 1.6 : .7)) return true;
      da[i] = 1; an = -1; if (i === 3) { Ton.nein(); brumm(40); zeig(`gt${i}`, 'keine Antwort', '#ff9d8a'); sag('Nur eines schweigt.', 'rot'); } else { Ton.klick(); zeig(`gt${i}`, 'antwortet', '#9fe0b4'); }
      if (da.every(Boolean)) setTimeout(() => { if (!vorbei()) fort(); }, 500); return true;
    });
    finger(svg, { ab: (p) => { if (vorbei() || an >= 0) return; const i = [0, 1, 2, 3].find((k) => Math.abs(p[1] - Y(k)) < 21); if (i === undefined || da[i]) return; an = i; t = 0; Ton.raste(); } });
  }

  Griff.helfer.schweigt = ohneAntwort;

  // ---------- Alle vier Radsensoren beim Fahren mitlesen ----------
  const STRECKE = ['Gerade Straße', 'Schlaglöcher', 'Rechtskurve', 'Linkskurve', 'Licht und Gebläse an'];
  const LINIE = [['luecke', 'Ein Zahn fehlt'], ['matt', 'Zu schwach'], ['aus', 'Ganz tot'], ['schnell', 'Dreht schneller'], ['springt', 'Setzt kurz aus'], ['kurve', 'Zappelt'], ['alle', 'Alle vier weg']];
  function radsignal(o) {
    const { rad, ort, stumm } = Abs.werte(o.j); if (stumm) return ohneAntwort(o, 'radsignal');
    const WO = rad && rad !== 'alle' ? ort : -1, Y = (i) => 68 + i * 35, WELLE = 13, ZAHN = 11, gesehen = new Set(); let v = 0, s = 0, uhr = 0, weg = 0, lage = 0, f = 0, wahl1 = -1;
    const svg = rahmen('radsignal', { neu: 1, ...o, text: 'Halt „Gas“ und fahr die ganze Strecke: gerade, über Schlaglöcher, durch Kurven, dann mit Licht. Sieht eine Linie anders aus, tipp sie an.' },
      `${grundbild(GRUND)}${box(8, 22, 284, 192, 8, SCHIRM)}<clipPath id="rk"><rect x="92" y="48" width="196" height="146"/></clipPath>${tx(150, 42, STRECKE[0], 17, GELB, 'middle', 'id="ro"')}${RAD.map((n, i) => `<rect id="rf${i}" x="12" y="${Y(i) - 17}" width="276" height="34" rx="5" fill="#1b3a30" opacity="0"/>${tx(16, Y(i) + 5, n, 14.500, HELL, 'start')}<path id="r${i}" clip-path="url(#rk)" fill="none" stroke="${GELB}" stroke-width="2.200" stroke-linejoin="round"/>`).join('')}${tx(280, 209, '0 km/h', 15, HELL, 'end', 'id="rt"')}${tx(16, 209, 'Tempo', 14, MATT, 'start')}`,
      `${reihe(taste('Gas<small>halten</small>', 'gk'), taste('Alle vier gleich', 'gg', 'hell'))}<div id="ra" style="display:contents"></div>`);
    const hoch = (i) => { const q = Math.min(1, v / 14) * 11; if (rad === 'alle') return lage === 4 ? 0 : q; if (i !== WO) return q; return { aus: 0, matt: v < 20 ? 0 : q / 2, springt: lage === 1 && (uhr * 2.3) % 1 < .5 ? 0 : q, kurve: lage === 2 ? q * (.15 + .85 * Math.abs(Math.sin(uhr * 13))) : q }[rad] ?? q; };
    const mal = () => {
      RAD.forEach((_, i) => { const h = hoch(i), y0 = Y(i), b = i === WO && rad === 'schnell' ? WELLE * .72 : WELLE; let d = ''; for (let x = 90; x <= 292; x += 2) { const p = (x + s) / b, z = Math.floor(p + .25), fehlt = i === WO && rad === 'luecke' && ((z % ZAHN) + ZAHN) % ZAHN === 0; d += `${d ? 'L' : 'M'}${x} ${f1(y0 - (fehlt ? 0 : Math.sin(p * 6.2832) * h))}`; } at(`#r${i}`, { d }); at(`#rf${i}`, { opacity: wahl1 === i ? 1 : 0 }); });
      zeig('rt', `${Math.round(v)} km/h`); zeig('ro', STRECKE[lage]);
    }; mal();
    halten($('#gk'), (dt) => { if (vorbei()) return; v = Math.min(48, v + dt * 22); if (Math.random() < dt * 9) Ton.surr(); }, () => {});
    takt(svg, (dt) => { if (vorbei()) return false; uhr += dt; v = Math.max(0, v - dt * 6); s += v * dt * 3.4; if (v > 24) { weg += dt; lage = Math.floor(weg / 2.2) % 5; if (weg % 2.2 > 1.1) gesehen.add(lage); if (lage === 1 && Math.random() < dt * 3) { Ton.tack(.6); brumm(12); } } mal(); return true; });
    const genug = (n) => { if (gesehen.size < n) { falsch(n < 5 ? 'Fahr zuerst über 25 km/h, im Stand zeigt kein Sensor etwas.' : 'Fahr die ganze Strecke: Schlaglöcher, beide Kurven, dann mit Licht.'); return false; } return true; };
    $('#gg').onclick = () => { if (vorbei() || wahl1 >= 0 || !genug(5)) return; if (rad) { f++; return falsch('Schau noch einmal, Linie für Linie. Irgendwo auf der Strecke stimmt etwas nicht.'); } fertig(o, f); };
    finger(svg, { ab: (p) => {
      if (vorbei() || wahl1 >= 0) return; const i = [0, 1, 2, 3].find((k) => Math.abs(p[1] - Y(k)) < 17.500); if (i === undefined || !genug(1)) return; if (rad !== 'alle' && i !== WO) { f++; return falsch(`${RAD[i]} sieht aus wie die anderen.`); }
      wahl1 = i; Ton.klack(); sag(`${RAD[i]}. Und was ist damit?`, 'gut'); $('#ra').innerHTML = paar(mische([LINIE.find(([k]) => k === rad), ...mische(LINIE.filter(([k]) => k !== rad)).slice(0, 3)]));
      waehlt((q) => { if (q !== rad) { f++; return falsch('Gib noch einmal Gas und schau nur auf diese Linie, auch in den Kurven und auf den Schlaglöchern.'); } fertig(o, f); });
    } });
  }

  // ---------- Räder von Hand drehen, Wechselspannung am Sensor messen ----------
  function raddrehvolt(o) {
    const d = Abs.werte(o.j), teil = (i) => (i !== d.ort ? 1 : { aus: 0, matt: .3 }[d.rad] ?? 1), KURZ = ['VL', 'VR', 'HL', 'HR'], R = 76, mess = []; let i = 0, w = 0, v = 0, schub = 0, t = 0, f = 0;
    const svg = rahmen('raddrehvolt', { neu: 1, ...o, text: 'Mal mit dem Finger Kreise und dreh das Rad ungefähr einmal in der Sekunde. Schau dabei aufs Messgerät. Alle vier kommen dran.' },
      `${grundbild('#8b9591')}${disc(94, 112, R + 4, '#33393c')}<g id="vr">${`<g transform="translate(94 112) scale(${(R / o.c.R).toFixed(3)})">${CarArt.wheel(o.c.R, o.c.rim, false, o.c.bolzen)}</g>`}</g>${hose('M150 52Q180 30 196 60', 4, GUMMI)}${box(192, 30, 96, 116, 10, '#d9a62a')}${box(198, 36, 84, 104, 6, '#2f3639')}${anzeige(204, 44, 72, 'vt')}${tx(240, 104, 'Volt ~', 16, HELL)}${disc(240, 122, 9, '#59646a')}${tx(94, 116, KURZ[0], 22, '#fff', 'middle', 'id="vn" stroke="#23282b" stroke-width="5" paint-order="stroke"')}
        ${KURZ.map((n, k) => `<rect id="vf${k}" x="${12 + k * 70}" y="194" width="66" height="24" rx="5" fill="#f8f9f4" stroke="${O}"/>${tx(45 + k * 70, 211, n, 15, '#5c6a63', 'middle', `id="vz${k}"`)}`).join('')}${balken}`, '<div id="va" style="display:contents"></div>');
    const dreher = kreisen((g) => { schub += Math.abs(g); w += g; });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (i > 3) return true; v += ((dt ? schub / 360 / dt : 0) - v) * Math.min(1, dt * 5); schub = 0; at('#vr', { transform: `rotate(${f1(w)} 94 112)` });
      const x = .3 * teil(i) * Math.min(1.6, v) * (1 + (Math.random() - .5) * .08); zeig('vt', komma(x)); KURZ.forEach((_, k) => at(`#vf${k}`, { fill: k === i ? '#ffe9a6' : '#f8f9f4' }));
      if (v > .45) t += dt; fort((i + Math.min(1, t / 1.2)) / 4); if (Math.random() < dt * v * 9) Ton.wisch(); if (t < 1.2) return true;
      mess[i] = .3 * teil(i) + (teil(i) ? (zufall(3) - 1) * .01 : 0); zeig(`vz${i}`, `${KURZ[i]} ${komma(mess[i])}`, '#23282b'); Ton.klack(); t = 0; v = 0; i++; if (i < 4) { zeig('vn', KURZ[i]); sag(`${RAD[i - 1]} hat ${komma(mess[i - 1])} Volt. Jetzt ${RAD[i].toLowerCase()}.`, 'gut'); return true; }
      zeig('vt', '–'); sag('Vier Werte. Fällt einer aus der Reihe?', 'gut'); $('#va').innerHTML = paar([...RAD.map((n, k) => [String(k), n]), ['keins', 'Alle gleich']]);
      waehlt((q) => { const soll = teil(d.ort) === 1 ? 'keins' : String(d.ort); if (q !== soll) { f++; return falsch('Vergleich noch einmal die vier Zahlen unten.'); } fertig(o, f); }); return true;
    });
    finger(svg, { ab: dreher.ab, zug: dreher.zug });
  }

  // ---------- Kabel zum Radsensor biegen und dabei messen ----------
  function kabelbiegen(o) {
    const d = Abs.werte(o.j), akt = Abs.aktiv(o.c), GRIFF = [[70, 172], [114, 160], [156, 128], [204, 104], [246, 66]], weg = GRIFF.map(() => [0, 0]), geht = GRIFF.map(() => 0), tot = d.kabel === 'tot', krank = tot ? -1 : d.kabel ? 0 : d.stecker ? 4 : -1, GUT = tot ? '0,0 mA' : akt ? '7,0 mA' : '1,10 kΩ', FEHLT = d.kabel ? (akt ? '0,0 mA' : 'OL') : akt ? '2,1 mA' : '38,4 kΩ'; let g = -1, f = 0, zuck = 0, frage = false;
    const svg = rahmen('kabelbiegen', { neu: 1, ...o, text: 'Pack das Kabel an jeder gelben Stelle und bieg es hin und her. Lass dabei die Anzeige nicht aus den Augen.' },
      `${grundbild('#6f7a76')}${P('M-40 150H34L58 176L40 224H-40Z', GUSS)}${disc(12, 196, 9, '#59646a')}<g transform="translate(44 184) rotate(-24)">${box(-16, -9, 34, 18, 5, '#30383c')}${box(-28, -6, 14, 12, 2, STAHL)}</g>${P('M262 -4H344V112H288Z', '#8b9591')}
        <path id="ks" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path id="kk" fill="none" stroke="#3a4246" stroke-width="9" stroke-linecap="round"/><g id="kp">${box(-15, -13, 30, 26, 4, '#2a3034')}${L('M-7 -6V6M0 -6V6M7 -6V6', '#59646a', 2)}</g>${GRIFF.map(([x, y], i) => `<circle id="kg${i}" cx="${x}" cy="${y}" r="15" fill="none" stroke="${GELB}" stroke-width="4" class="puls"/>`).join('')}
        ${box(12, 26, 132, 78, 8, '#d9a62a')}${box(18, 32, 120, 66, 5, '#2f3639')}${anzeige(26, 38, 104, 'kt', GUT)}${tx(78, 92, akt ? 'Strom im Kabel' : 'Widerstand', 14, HELL)}`, '<div id="ka" style="display:contents"></div>');
    const ort = (i) => [GRIFF[i][0] + weg[i][0], GRIFF[i][1] + weg[i][1]];
    const mal = () => {
      const p = [[50, 182], ...GRIFF.map((_, i) => ort(i)), [286, 40]]; let s = `M${p[0]}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; s += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`; }
      at('#ks', { d: s }); at('#kk', { d: s }); const [x, y] = ort(4); at('#kp', { transform: `translate(${f1(x)} ${f1(y)}) rotate(-52)` }); GRIFF.forEach((_, i) => { const [a, b] = ort(i); at(`#kg${i}`, { cx: f1(a), cy: f1(b), stroke: geht[i] > 60 ? '#6fd08a' : GELB }); });
    }; mal();
    takt(svg, (dt) => {
      if (vorbei()) return false; if (g < 0) weg.forEach((w) => { w[0] *= Math.exp(-dt * 9); w[1] *= Math.exp(-dt * 9); }); mal();
      const los = krank >= 0 && Math.hypot(...weg[krank]) > 9; zuck -= dt; if (los && zuck < 0) { zuck = .06 + Math.random() * .16; const weg1 = Math.random() < .6; zeig('kt', weg1 ? FEHLT : GUT, weg1 ? '#a3261b' : '#1f2a1c'); if (weg1) { Ton.klick(); brumm(12); } } if (!los) zeig('kt', GUT, '#1f2a1c');
      if (!frage && geht.every((x) => x > 60) && g < 0) {
        frage = true; sag('Überall gebogen. Wo ist die Anzeige gesprungen?', 'gut'); $('#ka').innerHTML = paar([['sensor', 'Am Sensor'], ['mitte', 'In der Mitte'], ['stecker', 'Am Stecker'], ['nix', 'Nirgends']]);
        waehlt((q) => { const soll = krank === 0 ? 'sensor' : krank === 4 ? 'stecker' : 'nix'; if (q !== soll) { f++; return falsch('Bieg noch einmal jede Stelle und schau nur auf die Zahl.'); } fertig(o, f); });
      }
      return true;
    });
    finger(svg, { ab: (p) => { if (vorbei()) return; const l = GRIFF.map(([x, y], i) => [Math.hypot(p[0] - x, p[1] - y), i]).sort((a, b) => a[0] - b[0])[0]; if (l[0] < 28) { g = l[1]; Ton.raste(); } },
      zug: (p, q) => { if (g < 0) return; const w = weg[g]; w[0] += q[0]; w[1] += q[1]; const r = Math.hypot(...w); if (r > 26) { w[0] *= 26 / r; w[1] *= 26 / r; } geht[g] += Math.hypot(...q); }, auf: () => { g = -1; } });
  }

  // ---------- Spalt zwischen Sensor und Zahnkranz mit der Fühlerlehre messen ----------
  function absspalt(o) {
    const d = Abs.werte(o.j), BLATT = [.3, .5, .7, 1, 1.4, 1.9], K = 24, X0 = 118, W = d.spalt * K; let n = 0, y = -70, ziel = -70, b = 0, art = '', ruht = 0;
    const zaehne = wieder(4, (i) => { const u = 28 + i * 56; return `L${f1(X0 + W)} ${u + 8}V${u + 32}L${f1(X0 + W + 26)} ${u + 40}V${u + 56}`; }), filz = d.dreck ? wieder(46, () => { const x = X0 - 6 + Math.random() * (W + 12), u = 92 + Math.random() * 62; return `M${f1(x)} ${f1(u)}l${f1((Math.random() - .5) * 12)} ${f1((Math.random() - .5) * 12)}`; }) : '';
    const svg = rahmen('absspalt', { neu: 1, ...o, text: 'Schieb ein Blatt in den Spalt. Geht es leicht hinein, ist daneben noch Luft. Das richtige saugt sich ein wenig fest.' },
      `${grundbild('#7d8a86')}${P(`M344 -10H${f1(X0 + W + 26)}V28${zaehne}V240H344Z`, GUSS)}${tx(262, 128, 'Zahnkranz', 17, '#fff')}${box(-60, 78, 150, 92, 8, '#30383c')}${tx(34, 130, 'Sensor', 17, HELL)}${box(84, 92, X0 - 84, 64, 3, STAHL)}<path d="${filz}" stroke="#15191b" stroke-width="5" stroke-linecap="round" fill="none"/><g id="sb"></g>`,
      wahl(BLATT.map((x) => [String(x), komma(x, 1)])).replace('gangwahl"', 'gangwahl" style="grid-template-columns:repeat(3,1fr);grid-auto-flow:row"'));
    const mal = () => { $('#sb').innerHTML = b ? `<g transform="translate(${f1(art === 'gut' ? X0 + W / 2 : X0 + b * K / 2)} ${f1(y)})">${box(-b * K / 2, -120, Math.max(3, b * K), 190, 1, '#dfe5e7')}</g>` : ''; };
    takt(svg, (dt) => { if (vorbei()) return false; if (ruht > 0) { ruht -= dt; y = ziel + (art === 'dick' && ruht > 0 ? Math.sin(ruht * 60) * 1.500 : 0); mal(); return true; } if (b && Math.abs(y - ziel) > 1) { y += enge(ziel - y, -320 * dt, 320 * dt); mal(); if (Math.abs(y - ziel) <= 1) fallend(); } return true; });
    const fallend = () => {
      ruht = .5; if (art === 'dick') { Ton.tack(); brumm(20); if (d.dreck && b === BLATT[0]) { sag('Nicht einmal das dünnste geht hinein.', 'rot'); setTimeout(() => { if (!vorbei()) fertig(o, Math.max(0, n - 4)); }, 600); } else sag('Zu dick, es steht oben an.', 'rot'); return; }
      if (art === 'gut') { Ton.klack(); sag('Es saugt sich fest. Das ist der Spalt.', 'gut'); setTimeout(() => { if (!vorbei()) fertig(o, Math.max(0, n - 4)); }, 500); return; }
      Ton.wisch(); sag('Es fällt fast durch. Daneben ist noch Luft.', '');
    };
    waehlt((q) => { if (ruht > 0 || (b && Math.abs(y - ziel) > 1)) return; b = Number(q); n++; art = d.dreck || b > d.spalt + .01 ? 'dick' : Math.abs(b - d.spalt) < .01 ? 'gut' : 'duenn'; y = -20; ziel = art === 'dick' ? 21 : 92; Ton.wisch(); mal(); });
  }

  // ---------- Zahnkranz ableuchten ----------
  function ringblick(o) {
    const d = Abs.werte(o.j), M = [150, 214], R = 158, r = 128, Z = 44, riss = d.ring ? 100 + zufall(150) : 0, gesehen = new Set(); let w = 0, f = 0;
    const q = (a, x) => `${f1(Math.sin(a / 57.296) * x)} ${f1(-Math.cos(a / 57.296) * x)}`, S = 360 / Z, fehlt = Math.round(riss / S);
    const zaehne = wieder(Z, (i) => (riss && i === fehlt ? '' : `<path d="M${q(i * S - S * .34, r + 12)}L${q(i * S - S * .24, R)}L${q(i * S + S * .24, R)}L${q(i * S + S * .34, r + 12)}Z" fill="#b8c1c5" stroke="${O}" stroke-width="1.500"/>`));
    const spalt = riss ? `<path d="M${q(fehlt * S - 1.300, r - 2)}L${q(fehlt * S - 1.900, r + 15)}L${q(fehlt * S + 1.900, r + 15)}L${q(fehlt * S + 1.300, r - 2)}Z" fill="#15191b"/><path d="M${q(fehlt * S - 7, r + 2)}Q${q(fehlt * S - 3, r + 13)} ${q(fehlt * S - 2, r + 4)}M${q(fehlt * S + 7, r + 2)}Q${q(fehlt * S + 4, r + 13)} ${q(fehlt * S + 2, r + 4)}" stroke="${ROST}" stroke-width="7" fill="none" stroke-linecap="round"/>` : '';
    const svg = rahmen('ringblick', { neu: 1, ...o, text: 'Dreh das Rad mit dem Finger im Kreis und schau dir im Licht der Lampe jeden Zahn an. Siehst du eine kaputte Stelle, tipp sie an.' },
      `${grundbild('#262d30')}<g transform="translate(${M})"><g id="rr"><circle r="${r + 7}" fill="none" stroke="${O}" stroke-width="17"/><circle r="${r + 7}" fill="none" stroke="#a7b1b5" stroke-width="13.500"/>${zaehne}${spalt}<circle r="${r - 4}" fill="#59646a" stroke="${O}" stroke-width="2"/>${wieder(6, (i) => `<circle cx="${f1(Math.sin(i * 1.0472) * 92)}" cy="${f1(-Math.cos(i * 1.0472) * 92)}" r="13" fill="#3a4246" stroke="${O}" stroke-width="1.600"/>`)}</g></g>
        <path fill-rule="evenodd" d="M-60 -20H360V240H-60ZM150 118m-66 0a66 86 0 1 0 132 0a66 86 0 1 0 -132 0Z" fill="#0d1214" opacity=".78"/><ellipse cx="150" cy="118" rx="66" ry="86" fill="#fff3c4" opacity=".1"/>${balken}`, taste('Alle Zähne sind da', 'gk'));
    const da = () => ((((fehlt * S + w) % 360) + 540) % 360) - 180, dreher = kreisen((g) => { w += g * .8; });
    takt(svg, () => { if (vorbei()) return false; at('#rr', { transform: `rotate(${f1(w)})` }); gesehen.add(((Math.floor((-w + 15) / 30) % 12) + 12) % 12); fort(gesehen.size / 12); return true; });
    finger(svg, { ab: (p) => { dreher.ab(p); if (vorbei() || !riss || Math.abs(da()) > 24) return; const a = da() / 57.296, x = M[0] + Math.sin(a) * (r + 12), y = M[1] - Math.cos(a) * (r + 12); if (Math.hypot(p[0] - x, p[1] - y) < 26) { Ton.klack(); fertig(o, f); } }, zug: dreher.zug });
    $('#gk').onclick = () => { if (vorbei()) return; if (gesehen.size < 12) return falsch('Noch nicht. Dreh das Rad einmal ganz herum.'); if (riss) { f++; gesehen.clear(); return falsch('Schau noch einmal. An einer Stelle stimmt etwas nicht.'); } fertig(o, f); };
  }

  // ---------- Prüfkarte: macht Magnete sichtbar ----------
  const KARTE = '#3f9a72', STREIF = '#14513a';
  /** Dichtring mit Magneten um 0/0. pol 'verkehrt' = keine Magnete, 'fleck' = bei a Grad kleben Späne. id = Ausschnitt, der gerade unter der Karte liegt */
  /** Eisenspäne am Magnetring: Sie stellen sich auf wie ein kleiner Igel. */
  const igel = (r, R) => `<ellipse cy="${-(r + R) / 2}" rx="19" ry="${(R - r) / 2 - 2}" fill="#2a2420" opacity=".5"/>${wieder(30, (i) => {
    const x = (i % 10 - 4.5) * 3.4 + Math.random() * 2, y = -r - 5 - Math.random() * (R - r - 9), l = 5 + Math.random() * 5;
    return `<path d="M0 ${f1(l / 2)}Q${f1(Math.random() * 4 - 2)} 0 0 ${f1(-l / 2)}" fill="none" stroke="${['#8d979b', '#d5dadc', '#59646a', '#aab4b8'][i % 4]}" stroke-width="${i % 3 ? 1.300 : 1.900}" stroke-linecap="round" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(x * 2 + Math.random() * 60 - 30)})"/>`;
  })}`;
  const magnetring = (r, R, id, pol, a = 0) => `${disc(0, 0, R + 12, STAHL)}${disc(0, 0, R, '#5b4632')}${ring(0, 0, (r + R) / 2, 1.500, '#6f573f')}${disc(0, 0, r, '#23282b')}${disc(0, 0, r * .62, '#4c575c')}${pol === 'fleck' ? `<g transform="rotate(${a})">${igel(r, R)}</g>` : ''}`;
  const unterKarte = (r, R, pol, a = 0) => (pol === 'verkehrt' ? '' : `${wieder(40, (i) => { const g = i * 9, nah = Math.abs(((g - a + 540) % 360) - 180); return pol === 'fleck' && nah < 16 ? '' : `<path d="M0 ${-r - 1}V${-R + 1}" stroke="${STREIF}" stroke-width="3.600" transform="rotate(${g})"/>`; })}${pol === 'fleck' ? `<g transform="rotate(${a})"><ellipse cy="${-(r + R) / 2}" rx="17" ry="${(R - r) / 2}" fill="${STREIF}" opacity=".6"/></g>` : ''}`);
  function polkarte(o) {
    const d = Abs.werte(o.j), M = [150, 124], r = 50, R = 76, a = zufall(360), gesehen = new Set(); let f = 0, frage = false;
    const svg = rahmen('polkarte', { neu: 1, ...o, text: 'Zieh die grüne Karte langsam rund um die braune Dichtung. Wo Magnete sind, zeigt sie dunkle Streifen.' },
      `${grundbild('#8b9591')}<g transform="translate(${M})">${magnetring(r, R, 'k', d.pol, a)}</g><g id="pk" transform="translate(60 40)">${box(-31, -22, 62, 44, 5, KARTE)}</g><clipPath id="pc"><rect id="pr" x="31" y="20" width="58" height="40"/></clipPath><g clip-path="url(#pc)"><g transform="translate(${M})">${unterKarte(r, R, d.pol, a)}</g></g>${balken}`, '<div id="pa" style="display:contents"></div>');
    const hin = (p) => {
      if (vorbei()) return; const x = enge(p[0], 20, 280), y = enge(p[1] - 14, 30, 205); at('#pk', { transform: `translate(${f1(x)} ${f1(y)})` }); at('#pr', { x: f1(x - 29), y: f1(y - 20) }); const u = Math.hypot(x - M[0], y - M[1]); if (u < 40 || u > 96) return;
      const n = gesehen.size; gesehen.add(Math.floor(((Math.atan2(y - M[1], x - M[0]) * 57.296 + 360) % 360) / 30)); if (gesehen.size > n) Ton.raste(); fort(gesehen.size / 12);
      if (gesehen.size === 12 && !frage) {
        frage = true; sag('Einmal rundherum. Was hat die Karte gezeigt?', 'gut'); $('#pa').innerHTML = paar([['', 'Rundum gleich'], ['fleck', 'Eine verwischt'], ['verkehrt', 'Gar keine Streifen']]);
        waehlt((q) => { if (q !== d.pol) { f++; return falsch('Zieh die Karte noch einmal herum und schau genau hin.'); } fertig(o, f); });
      }
    };
    finger(svg, { ab: hin, zug: (p) => hin(p) });
  }

  // ---------- Neues Radlager: Welche Seite schaut zum Sensor? ----------
  function lagerseite(o) {
    const M = [[78, 112], [222, 112]], r = 34, R = 54, gut = zufall(2), gesehen = [new Set(), new Set()]; let f = 0, frage = false;
    const svg = rahmen('lagerseite', { ...o, titel: 'Radlager richtig herum', text: 'Das neue Lager hat zwei Seiten, und beide schauen fast gleich aus. Zieh die Prüfkarte um beide herum. Die Seite mit den Streifen muss nach innen, zum Sensor.' },
      `${grundbild('#a87d4c')}${L('M-40 60H340M-40 150H340', '#946c40', 2)}${M.map((m, i) => `<g transform="translate(${m})">${magnetring(r, R, `l${i}`, '')}</g>${tx(m[0], 200, i ? 'Seite B' : 'Seite A', 18, '#fff')}`).join('')}<g id="pk" transform="translate(150 40)">${box(-27, -19, 54, 38, 5, KARTE)}</g><clipPath id="pc"><rect id="pr" x="125" y="23" width="50" height="34"/></clipPath><g clip-path="url(#pc)"><g transform="translate(${M[gut]})">${unterKarte(r, R, '')}</g></g>`, '<div id="pa" style="display:contents"></div>');
    const hin = (p) => {
      if (vorbei()) return; const x = enge(p[0], 18, 282), y = enge(p[1] - 14, 26, 205); at('#pk', { transform: `translate(${f1(x)} ${f1(y)})` }); at('#pr', { x: f1(x - 25), y: f1(y - 17) });
      M.forEach((m, i) => { const u = Math.hypot(x - m[0], y - m[1]); if (u < 24 || u > 72) return; const n = gesehen[i].size; gesehen[i].add(Math.floor(((Math.atan2(y - m[1], x - m[0]) * 57.296 + 360) % 360) / 60)); if (gesehen[i].size > n) Ton.raste(); });
      if (!frage && gesehen.every((s) => s.size > 3)) { frage = true; sag('Beide Seiten gesehen. Welche kommt nach innen, zum Sensor?', 'gut'); $('#pa').innerHTML = paar([['0', 'Seite A'], ['1', 'Seite B']]); waehlt((q) => { if (Number(q) !== gut) { f++; return falsch('Dort war die Karte einfach nur grün. Der Sensor würde nichts sehen.'); } ende(f, 'Der Magnetring schaut zum Sensor.'); }); }
    };
    finger(svg, { ab: hin, zug: (p) => hin(p) });
  }

  // ---------- Reifengröße auf der Flanke lesen ----------
  function flankenlesen(o) {
    const d = Abs.werte(o.j), soll = [d.reifen ? o.c.reif[2] : o.c.reif[0], o.c.reif[0]], MITTE = [150, 262], R = 176; let nr = 0, w = 0, t = 0, f = 0, wo = 0;
    const svg = rahmen('flankenlesen', { neu: 1, ...o, text: 'Zieh den Reifen nach links oder rechts, bis die Größe oben unter dem gelben Pfeil steht. Zuerst vorn links, dann vorn rechts.' },
      `${grundbild('#7d8a86')}<g id="fr"></g>${P('M150 50L140 32H160Z', GELB)}${[0, 1].map((i) => `<rect x="${i ? 154 : 14}" y="186" width="132" height="30" rx="5" fill="#f8f9f4" stroke="${O}"/>${tx(i ? 220 : 80, 207, i ? 'vorn rechts' : 'vorn links', 16, '#5c6a63', 'middle', `id="fz${i}"`)}`).join('')}`, '<div id="fa" style="display:contents"></div>');
    const bau = () => {
      const l = mische(['DONAUFLEX', 'TUBELESS', `DOT ${10 + zufall(40)}${20 + zufall(5)}`, 'MADE IN EU']), von = 80 + zufall(200); wo = von; w = 0; t = 0;
      $('#fr').innerHTML = `<g transform="translate(${MITTE})"><g id="fd">${disc(0, 0, 226, '#23282a')}${ring(0, 0, 214, 2, '#3c4448')}${ring(0, 0, 150, 2, '#3c4448')}${disc(0, 0, 138, STAHL)}${disc(0, 0, 112, '#4a5458')}<path id="fp" d="M0 ${-R}A${R} ${R} 0 1 1 -.1 ${-R}Z" fill="none"/>${[[soll[nr], 27, '#e9edea'], ...l.map((x) => [x, 21, '#8d979b'])].map(([x, g, col], i) => `<g transform="rotate(${von + i * 72})"><text font-size="${g}" font-weight="700" fill="${col}" text-anchor="middle"><textPath href="#fp" startOffset="50%">${x}</textPath></text></g>`).join('')}</g></g>`;
      drehe('#fd', 0);
    };
    bau(); // Der Text beginnt in der Mitte vom Kreis, also unten: 180 Grad davon weg steht er oben
    const ab = () => ((((wo + 180 + w) % 360) + 540) % 360) - 180;
    takt(svg, (dt) => {
      if (vorbei()) return false; if (nr > 1) return true; at('#fd', { transform: `rotate(${f1(w)})` }); t = Math.abs(ab()) < 9 ? t + dt : 0; if (t < .45) return true;
      zeig(`fz${nr}`, soll[nr], '#23282b'); Ton.klack(); nr++; if (nr < 2) { sag('Vorn links gelesen. Jetzt der rechte.', 'gut'); bau(); return true; }
      sag('Passen die beiden zusammen?', 'gut'); $('#fa').innerHTML = paar([['ja', 'Beide gleich'], ['nein', 'Nicht gleich']]); waehlt((q) => { if ((q === 'nein') !== !!d.reifen) { f++; return falsch('Vergleich noch einmal Zahl für Zahl, auch die mittlere.'); } fertig(o, f); }); return true;
    });
    finger(svg, { zug: (p, q) => { if (vorbei() || nr > 1) return; w += q[0] * .42; if (Math.random() < .12) Ton.wisch(); } });
  }

  // ---------- Pumpe vom ABS laufen lassen ----------
  function pumpentest(o) {
    const d = Abs.werte(o.j); if (d.stumm) return ohneAntwort(o, 'pumpentest');
    const soll = d.pumpe === 'lahm' ? 'lahm' : d.pumpe ? (d.volt > 1 ? 'steckt' : 'tot') : 'gut', STIFT = [[116, 176], [146, 176]], sitzt = [0, 0], alt = Abs.von(o.c).alt; let w = 0, v = 0, u = 0, t = 0, am = 0, f = 0, frage = false, pling = false;
    const svg = rahmen('pumpentest', { neu: 1, ...o, text: 'Setz zuerst die beiden Messspitzen an: Tipp die Stifte im Stecker der Pumpe an. Danach lass sie kurz laufen.' },
      `${grundbild('#59646a')}${box(16, 40, 96, 84, 8, ALU)}${tx(64, 112, 'ABS', 17, '#33393c')}${[30, 52, 74, 96].map((x) => disc(x, 54, 6, '#59646a')).join('')}${box(108, 48, 62, 70, 12, STAHL)}${disc(139, 83, 25, '#23282b')}<g id="pw" transform="translate(139 83)">${disc(0, 0, 21, '#c07f3a')}${rays(0, 0, 6, () => '<path d="M0 -20V-7" stroke="#23282b" stroke-width="4"/>')}${disc(0, 0, 6, STAHL)}</g>
        ${L('M126 118V160M136 118V160', O, 5)}${box(98, 156, 66, 40, 6, '#2a3034')}${STIFT.map(([x, y], i) => `${disc(x, y, 9, '#c9a24a')}<circle id="ps${i}" cx="${x}" cy="${y}" r="14" fill="none" stroke="${GELB}" stroke-width="4" class="puls"/>`).join('')}
        <g id="p0" opacity="0">${hose('M116 176Q150 214 196 176', 5, '#1f2426')}${disc(116, 176, 5, '#1f2426')}</g><g id="p1" opacity="0">${hose('M146 176Q170 190 214 168', 5, '#a5342a')}${disc(146, 176, 5, '#a5342a')}</g>
        ${box(186, 34, 104, 142, 9, '#d9a62a')}${box(192, 40, 92, 82, 5, '#f8f9f4')}<path d="M204 100A38 38 0 0 1 272 100" fill="none" stroke="#23282b" stroke-width="2"/>${[0, 5, 10, 15].map((x) => { const a = (-62 + x / 15 * 124) / 57.296; return tx(f1(238 + Math.sin(a) * 45), f1(116 - Math.cos(a) * 45 + 4), x, 13, '#33393c'); }).join('')}<g id="pn" transform="rotate(-62 238 116)">${L('M238 116V76', ROT, 3)}</g>${disc(238, 116, 5, '#23282b')}${tx(238, 152, '0,0 V', 20, '#23282b', 'middle', 'id="pt"')}`,
      `${taste(`${alt ? 'Relais brücken' : 'Pumpe ansteuern'}<small>halten</small>`, 'gk')}<div id="pa" style="display:contents"></div>`);
    halten($('#gk'), (dt) => {
      if (vorbei()) return; if (!sitzt[0] || !sitzt[1]) { if (!t) { falsch('Zuerst beide Messspitzen ansetzen, sonst siehst du die Spannung nicht.'); t = .001; } return; } t += dt; am += dt;
      const zv = { gut: 1, lahm: .16, steckt: 0, tot: 0 }[soll]; v += (zv - v) * Math.min(1, dt * 3); u += (d.volt - u) * Math.min(1, dt * 9); if (soll === 'gut' && Math.random() < dt * 14) { Ton.surr(); brumm(8); } if (soll === 'lahm' && Math.random() < dt * 7) Ton.knarz();
      if (soll === 'tot' && d.wieder && !pling) { pling = true; Ton.pling(); brumm(60); sag('Pling! Im Motorraum ist etwas durchgebrannt.', 'rot'); } if (am > 4) { am = 0; f++; falsch('Nicht so lang, sonst wird sie heiß.'); }
      if (t > 1.3 && !frage) { frage = true; if (!pling) sag('Was macht sie?', 'gut'); $('#pa').innerHTML = paar([['gut', 'Surrt kräftig'], ['lahm', 'Dreht sich müde'], ['steckt', 'Steht mit Strom'], ['tot', 'Steht ohne Strom']]); waehlt((q) => { if (q !== soll) { f++; return falsch('Lass sie noch einmal laufen. Schau auf den Anker und auf den Zeiger.'); } fertig(o, f); }); }
    }, () => { am = 0; });
    let an = 0; $('#gk').addEventListener('pointerdown', () => { an = 1; }); ['pointerup', 'pointercancel'].forEach((e) => $('#gk').addEventListener(e, () => { an = 0; }));
    takt(svg, (dt) => { if (vorbei()) return false; if (!an) { v *= Math.exp(-dt * 3); u *= Math.exp(-dt * 12); } w += v * dt * 1500; at('#pw', { transform: `translate(139 83) rotate(${f1(w % 360)})` }); at('#pn', { transform: `rotate(${f1(-62 + Math.min(15, u) / 15 * 124)} 238 116)` }); zeig('pt', `${komma(u, 1)} V`); return true; });
    finger(svg, { ab: (p) => { if (vorbei()) return; STIFT.forEach(([x, y], i) => { if (!sitzt[i] && Math.hypot(p[0] - x, p[1] - y) < 16) { sitzt[i] = 1; at(`#p${i}`, { opacity: 1 }); at(`#ps${i}`, { opacity: 0 }); Ton.klick(); if (sitzt[0] && sitzt[1]) sag('Beide sitzen. Jetzt laufen lassen.', 'gut'); } }); } });
  }

  // ---------- Geradeaus fahren und den Lenkwinkel ablesen ----------
  function lenkwinkel(o) {
    const d = Abs.werte(o.j), DAUER = 3; let s = 6 * (zufall(2) ? 1 : -1), x = 0, t = 0, uhr = Math.random() * 9, f = 0, weg = 0, frage = false;
    const svg = rahmen('lenkwinkel', { neu: 1, ...o, text: 'Fahr geradeaus: Zieh das Lenkrad nach links oder rechts, bis das Auto in der Mitte bleibt. Dann lies den Winkel ab.' },
      `${grundbild('#6d8a5e')}${box(84, -10, 132, 150, 0, '#59646a')}<path id="ls" d="M150 -40V160" stroke="#f8f9f4" stroke-width="4" stroke-dasharray="18 16" fill="none"/>${L('M92 -10V140M208 -10V140', '#f8f9f4', 3)}<g id="la">${box(-17, -32, 34, 62, 11, o.j.farbe || '#b3372c')}${box(-13, -14, 26, 13, 4, '#2b3134')}${box(-12, 14, 24, 8, 3, '#2b3134')}</g>${box(-10, 140, 320, 90, 0, '#2b3134')}
        <g id="lw" transform="translate(150 186)">${`<circle r="37" fill="none" stroke="${O}" stroke-width="13"/><circle r="37" fill="none" stroke="#3a4246" stroke-width="10"/>`}${box(-34, -5, 68, 10, 4, '#59646a')}${box(-5, 0, 10, 35, 4, '#59646a')}${disc(0, 0, 13, '#3a4246')}${L('M0 -40V-33', GELB, 4)}</g>${box(208, 152, 84, 58, 7, '#1b2023')}${anzeige(214, 158, 72, 'lt', '0,0')}${tx(250, 207, 'Grad', 13, HELL)}${balken}`, '<div id="lb" style="display:contents"></div>');
    takt(svg, (dt) => {
      if (vorbei()) return false; if (frage) return true; uhr += dt; weg += dt * 90; const wind = Math.sin(uhr * .9) * 2.200 + Math.sin(uhr * 2.300) * 1.200; x += (s + wind) * dt * 7;
      if (Math.abs(x) > 44) { x = enge(x, -30, 30); s *= -.3; t = 0; f++; brumm(40); Ton.knarz(); sag('Zurück auf die Straße!', 'rot'); } t = Math.abs(x) < 20 && Math.abs(s) < 7 ? t + dt : Math.max(0, t - dt * .7); fort(t / DAUER);
      at('#la', { transform: `translate(${f1(150 + x)} 84) rotate(${f1(enge(s, -20, 20) * .6)})` }); at('#ls', { 'stroke-dashoffset': f1(-weg % 34) }); at('#lw', { transform: `translate(150 186) rotate(${f1(s * 2)})` }); zeig('lt', komma(s * .35 + d.winkel, 1)); if (t < DAUER) return true;
      frage = true; Ton.klack(); zeig('lt', komma(d.winkel, 1)); at('#lw', { transform: 'translate(150 186)' }); sag('Das Auto fährt gerade, das Lenkrad steht gerade. Was sagt der Sensor?', 'gut'); $('#lb').innerHTML = paar([['gut', 'Fast null Grad'], ['weg', 'Weit daneben']]);
      waehlt((q) => { if ((q === 'weg') !== Math.abs(d.winkel) > 3) { f++; return falsch('Lies noch einmal die Zahl rechts unten.'); } fertig(o, f); }); return true;
    });
    finger(svg, { zug: (p, q) => { if (!vorbei() && !frage) s = enge(s + q[0] * .5, -45, 45); } });
  }

  // ---------- Welches Teil welches Spiel bekommt ----------
  const passen = (punkte, titel, text, gut) => ['passen', { punkte, titel, text, gut }], wisch = (feld, n, farbe, titel, text, gut, bild) => ['wisch', { feld, n, farbe, titel, text, gut, ...(bild && { bild }) }];
  const folge = (stelle, titel, text, gut, schritte, nein) => ['folge', { stelle, vb: '0 0 300 128', titel, text, gut, schritte, nein }], GRUEN2 = ['#5f8f78', '#6fae8c', '#3f6e56'], BRAUN = ['#8a5a36', '#a5673c', '#6e3b1e'];
  const geber = () => `${grundbild('#aebbb4')}${box(-60, 62, 150, 96, 14, '#30383c')}${fins(-10, 76, 60, 68, 9)}${box(84, 72, 116, 76, 8, '#3a4246')}${L('M96 82h92', '#fff', 2.4, .2)}${box(196, 88, 34, 44, 5, STAHL)}${disc(213, 110, 13, '#6b767a')}${box(20, 158, 40, 60, 5, '#59646a')}${disc(40, 192, 11, LOCH)}`;
  const auflage = () => `${grundbild('#7d8a86')}${disc(150, 112, 96, GUSS)}${disc(150, 112, 30, '#15191b')}${disc(238, 112, 11, LOCH)}`, magnet = () => `${grundbild('#7d8a86')}${disc(150, 112, 96, GUSS)}${disc(150, 112, 52, '#15191b')}<g clip-path="url(#mz)">${disc(150, 232, 150, '#5b4632')}</g><clipPath id="mz"><circle cx="150" cy="112" r="51"/></clipPath>`;
  const stecker = () => `${grundbild('#6f7a76')}${hose('M-20 112H60', 16, GUMMI)}${box(54, 58, 190, 108, 14, '#2a3034')}${box(74, 76, 150, 72, 8, '#171c1f')}${[118, 180].map((x) => box(x - 16, 90, 32, 44, 4, '#c9a24a')).join('')}`;
  const kranzweg = { raus: ['druck', { bild: 'abzieher', titel: 'Alten Zahnkranz abziehen', text: 'Der Rost hat ihn gesprengt, darum sitzt er locker. Setz die Arme dahinter und dreh die Spindel mit Gefühl.', fest: 'Zu fest! Ein Arm rutscht ab und kratzt über den Sitz.', taste: 'Spindel drehen', gut: 'Er ist unten, und der Sitz ist blank.' }],
    statt: ['waermen', { lager: 1, was: 'Zahnkranz', text: 'Kalt geht er nicht über den Sitz. Halt die Heizplatte ein, bis 90 bis 110 °C erreicht sind. Sie heizt nach!' }] };
  const lager = GRIFFPLAN['rad.radlager'], einpressen = lager.vor;
  const auspressen = lager.raus, FLAECHE = ['#8a5a36', '#a5673c', '#6e3b1e'];
  lager.vor = (j, c) => (Abs.fest(c) ? null : Abs.von(c).presst ? [['lagerseite', {}], einpressen] : einpressen);
  // Nabe, Lager und Sensor in einem Stück: angeschraubt statt eingepresst
  lager.raus = (j, c) => (Abs.fest(c) ? ['hammer', { punkt: [180, 152], schlaege: 5, titel: 'Radnabe austreiben', text: 'Die drei Schrauben sind gelockert, aber der Rost hält sie noch fest. Klopf reihum auf die Schraubenköpfe, dann wandert sie heraus. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! So staucht es dir das Gewinde.', gut: 'Sie ist heraus, und der Stecker hängt frei.' }] : auspressen);
  lager.statt = (j, c) => (Abs.fest(c) ? passen([[171, 205], [180, 212]], 'Neue Radnabe ansetzen', 'Zuerst den Stecker aufstecken, dann die Nabe auf die Verzahnung der Antriebswelle schieben. Beides muss ohne Gewalt gehen.', 'Der Stecker sitzt, und die Nabe liegt satt am Achsschenkel.') : null);
  lager.nach = (j, c) => (Abs.fest(c) ? folge([70, 60], 'Achsmutter anziehen', 'Sie hält das ganze Radlager zusammen. Tipp die Schritte in der richtigen Reihenfolge an.', 'Das Lager hat genau so viel Vorspannung, wie es soll.', ['120 Nm: Alles setzt sich', 'Mutter wieder ganz lösen', '20 Nm anziehen', 'Noch 80 Grad weiterdrehen', 'Weiter bis zum nächsten Loch, Splint hinein'], ['', 'Zuerst muss sich alles einmal setzen.', 'Noch steht sie unter den 120 Nm. So wäre das Lager zu stramm.', 'Ohne festen Anfang stimmt der Winkel nicht.', 'Sie ist noch nicht fertig angezogen.']) : null);
  lager.tun = wisch([180, 212, 48, 16], 34, FLAECHE, 'Anlagefläche blank bürsten', 'Schrubb mit der Drahtbürste, bis alles blank ist. Schon 0,05 mm Rost lassen die Scheibe taumeln.', 'Blankes Metall, die Scheibe liegt plan an.');
  Object.assign(GRIFFPLAN, {
    'rad.abs': { tun: wisch([213, 110, 44], 30, ['#4a5054', '#6b7276', '#33383b'], 'Spitze sauber wischen', 'An der Spitze sammelt sich Bremsstaub. Wisch mit einem Lappen rundherum ab.', 'Blank. Jetzt sieht er wieder alles, was vorbeikommt.', geber) },
    'rad.abssitz': { tun: (j, c) => (Abs.kranz(c) ? wisch([150, 112, 78, 34], 34, BRAUN, 'Auflage blank schleifen', 'Schleif mit Vlies rund um das Loch, bis kein Rost mehr zu sehen ist. Der Sensor muss satt aufliegen.', 'Blankes Metall. Dazu ein Hauch Fett, damit es so bleibt.', auflage)
      : wisch([150, 112, 44], 20, ['#2a2420', '#3b332d', '#1f1a17'], 'Späne abtupfen', 'Klebeband mit der klebrigen Seite nach außen um den Finger, und tupf den Ring rundherum ab. Kein Magnet, der würde die Pole löschen.', 'Der Ring ist sauber, die Späne kleben am Band.', magnet)) },
    'rad.abskabel': { tun: wisch([149, 112, 66], 26, GRUEN2, 'Kontakte putzen', 'Sprüh Kontaktreiniger hinein und bürste das Grüne weg, bis beide Kontakte glänzen.', 'Beide glänzen. Ein wenig Fett hält das Wasser draußen.', stecker), statt: passen([[63, 36], [63, 54]], 'Stecker zusammenstecken', 'Führ beide Hälften gerade ineinander, bis die Nase einrastet.', 'Klick. Das Kabel liegt in seinen Haltern und streift nirgends.') },
    'rad.absring': kranzweg,
    'hydr.absblock': { statt: passen([[156, 262], [170, 262], [184, 262]], 'Bremsleitungen ansetzen', 'Sechs Leitungen, und jede hat ihren Platz. Dreh jede Verschraubung zuerst mit der Hand ein, das Gewinde im Block ist aus Alu.', 'Alle sechs greifen, keine ist vertauscht.'), nach: GRIFFTEILE.entlueften('Im neuen Block steht noch Luft, auch in der Pumpe. Druck aufbauen, Nippel öffnen, Nippel schließen, erst dann das Pedal loslassen. Zwischendurch lässt man die Pumpe kurz laufen.') },
    'hydr.absstg': { statt: passen([[198, 258], [214, 306]], 'Steuergerät aufsetzen', 'Seine Spulen müssen gerade über die Ventile gleiten. Halt es ruhig, bis es überall aufliegt.', 'Sitzt. Die Dichtung liegt rundherum an.'),
      tun: folge([30, 60], 'Steuergerät einschicken', 'Der Block mit den Leitungen bleibt im Auto, nur das Gerät geht zum Elektroniker.', 'Unterwegs, und die Ventile sind gegen Staub zugedeckt.', ['Batterie abklemmen, Stecker abziehen', 'Vier Schrauben lösen, Gerät gerade abheben', 'Offene Ventile am Block abdecken', 'Gut gepolstert einschicken'], ['', 'Noch ist Strom darauf.', 'Das Gerät sitzt noch davor.', 'Der Block steht noch offen da, und in der Werkstatt staubt es.']) },
    'hydr.absmasse': { tun: wisch([100, 318, 20], 22, ['#8a5a36', '#6f9a7a', '#a5673c'], 'Massepunkt blank machen', 'Rost und Grünspan leiten nicht. Schrubb Schraube und Öse, bis blankes Metall glänzt.', 'Blank. Jetzt bekommt die Pumpe ihren ganzen Strom.') },
    'airbag.winkel': { tun: folge([30, 60], 'Lenkwinkel neu einlernen', 'Der Tester sagt dem Steuergerät, wo geradeaus ist. Tipp die Schritte in der richtigen Reihenfolge an.', 'Null Komma null Grad. Die Lampe geht aus.', ['Auf ebenen Boden fahren, Räder gerade stellen', 'Tester anstecken, Zündung an', '„Nullpunkt lernen“ starten und nicht mehr am Lenkrad drehen', 'Speichern und den Fehler löschen', 'Kurz fahren und kontrollieren'], ['', 'Zuerst muss das Auto gerade stehen, sonst lernt er wieder etwas Falsches.', 'Der Tester hängt noch nicht am Auto.', 'Es ist noch nichts gelernt.', 'Noch ist nichts gespeichert.']) },
  });

  Object.assign(Griff, { radsignal, raddrehvolt, kabelbiegen, absspalt, ringblick, polkarte, lagerseite, flankenlesen, pumpentest, lenkwinkel });
})();
