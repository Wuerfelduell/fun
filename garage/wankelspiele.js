/* Handspiele für den Wankelmotor im RX-8.
   Prüfungen: nadelzucken und dreikammern (Kompression), kammerpuff (von Hand drehen), laufbahnblick (Endoskop), kerzenlesen, blitzkabel, dosierohm, duesenvakuum. Sie lesen ihre Werte aus Wankel.werte(j).
   Arbeiten: durchblasen (abgesoffener Motor), bremstritte (Geberscheibe anlernen), kabelplatz (L und T), dichtleisten, phase (Läufer ins feste Zahnrad), neunuhr (Marke vor dem Lösen der großen Schraube).
   laengsspiel ist beides: mit o.pid nur messen, sonst dazu den passenden Distanzring aussuchen.
   Welches Teil am RX-8 welches Spiel bekommt, steht am Ende in WANKELPLAN. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, grundbild } = Griff, { box, disc, ring, P, L, hose, rays } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, GUSS, LOCH, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, ALU = 'url(#mAlu)', MESSING = '#c9a24a', KOHLE = '#1b1f21';
  const W = Wankel, { KENN, stellung, umriss, kammer, ort, laeufer, tempo, roh } = W, ende = (f, t) => schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const GRUND = '#4d5654', KAMMER = ['#8fb8c9', '#e6c25a', '#a3c48f'], LAEUFER = ['vorn', 'hinten'];
  const unten = (h) => { $('#wu').innerHTML = h; }, feld = '<div id="wu" style="display:contents"></div>';

  // ---------- Ein Läufer im Gehäuse, von vorn gesehen ----------
  /** bild einmal zeichnen, dann mit stell(w) drehen. Jede Kammer behält ihre Farbe, so sieht man, wie sie rundherum wandert. */
  function schnitt(id, x, y, s) {
    const bild = `${P(umriss(x, y, s, 15), GUSS)}${P(umriss(x, y, s, 2), '#eef2f3')}${KAMMER.map((f, k) => `<path id="${id}k${k}" fill="${f}"/>`).join('')}<g id="${id}l">${laeufer(s)}${disc(0, 0, 36 * s, STAHL)}</g>${disc(x, y, 21 * s, '#dfe5e7')}${disc(x, y, 7 * s, '#59646a', 1)}`;
    return { bild, stell: (w) => { const [mx, my] = ort(stellung(w).m, x, y, s); at(`#${id}l`, { transform: `translate(${mx} ${my}) rotate(${f1(w)})` }); KAMMER.forEach((_, k) => at(`#${id}k${k}`, { d: kammer(k, w, x, y, s) })); } };
  }
  /** Bei dieser Stellung ist eine Kammer vor den Kerzen am engsten. rest = Grad dorthin (-60 bis 60), dran = welche Kammer */
  const rest = (w) => { const r = (((w - 30) % 120) + 120) % 120; return r > 60 ? r - 120 : r; }, dran = (w) => ((Math.round((30 - w) / 120) % 3) + 3) % 3, runden = (w) => Math.floor((w - 30) / 120);

  // ---------- Kompression mit dem gewöhnlichen Tester: die Nadel in Zeitlupe ----------
  function nadelzucken(o) {
    const d = W.werte(o.j), n = tempo(d), X = 72, Y = 122, S = .53, GX = 220, GY = 92, GR = 66, grad = (p) => -130 + p / 12 * 260, m = schnitt('nz', X, Y, S);
    let l = 0, w = 45 + rnd(0, 30), an = false, zu = false, heiss = 0, zahl = 0, f = 0, druck = 0;
    const svg = rahmen('nadelzucken', { neu: 1, ...o, text: 'Der Schlauch steckt im Loch einer Kerze, sein Ventil bleibt offen. Lass den Anlasser drehen und schau auf die Nadel: Jede Kammer ist ein Ausschlag. Hier läuft es in Zeitlupe.' },
      `${grundbild(GRUND)}${tx(X, 34, '', 19, HELL, 'middle', 'id="nt"')}${m.bild}${hose(`M${X + 55} ${Y + 8}Q160 ${Y + 8} 172 178Q184 206 ${GX} 204V${GY + GR}`, 8, '#22282b')}${disc(GX, GY, GR + 5, '#30383c')}${disc(GX, GY, GR, '#f1f2ee')}${wieder(13, (p) => `<g transform="rotate(${f1(grad(p))} ${GX} ${GY})">${L(`M${GX} ${GY - GR + 3}v${p % 3 ? 7 : 12}`, O, p % 3 ? 1.4 : 2.4)}</g>`)}${[0, 3, 6, 9, 12].map((p) => { const a = grad(p) / 57.3; return tx(GX + Math.sin(a) * (GR - 24), GY - Math.cos(a) * (GR - 24) + 5, p, 15); }).join('')}${tx(GX, GY + 46, 'bar', 14, '#59646a')}<path id="nn" d="M${GX - 2} ${GY + 12}L${GX - 1} ${GY - GR + 14}h2L${GX + 2} ${GY + 12}Z" fill="${ROT}" stroke="${O}" stroke-width=".8"/>${disc(GX, GY, 7, '#30383c')}
      ${KAMMER.map((c, k) => `<circle id="np${k}" cx="${116 + k * 22}" cy="205" r="7" fill="${c}" stroke="${O}" stroke-width="1.6"/>`).join('')}`,
      `${reihe(taste('Anlasser<small>halten, höchstens 10 Sekunden</small>', 'ga'))}${wahl([['0', 'Alle gleich'], ['1', 'Eine schwach'], ['2', 'Zwei schwach']])}`);
    zeig('nt', LAEUFER[0]); m.stell(w);
    halten($('#ga'), () => { an = !zu; }, () => { an = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; const war = runden(w); heiss = enge(heiss + (an ? dt / 10 : -dt / 4), 0, 1);
      if (heiss >= 1) { zu = true; an = false; f++; falsch('Zehn Sekunden am Stück sind genug, sonst verglüht der Anlasser. Kurz abkühlen lassen.'); } if (zu && heiss < .4) { zu = false; sag('Er ist wieder kühl genug.'); }
      if (an) { w += dt * 150 * n / 250; if (Math.random() < dt * 9) Ton.surr(); m.stell(w); } druck = enge(druck + (an ? dt * 6 : -dt * 3), 0, 1); if (runden(w) !== war) zahl++;
      const k = dran(w), p = roh(d.komp[l][k], n) * Math.exp(-((rest(w) / 17) ** 2)) * druck; at('#nn', { transform: `rotate(${f1(grad(p))} ${GX} ${GY})` }); KAMMER.forEach((_, i) => at(`#np${i}`, { r: i === k && druck > .5 && Math.abs(rest(w)) < 30 ? 10 : 6 })); return true;
    });
    waehlt((q) => {
      if (zahl < 3) return falsch(zahl ? 'Lass ihn weiterdrehen, bis alle drei Kammern vorbei sind.' : 'Dreh erst den Motor.');
      const k = d.komp[l], schwach = k.filter((x) => x < Math.max(...k) - 1.5).length; if (+q !== schwach) { f++; return falsch('Das passt nicht zur Nadel. Schau auf drei Ausschläge hintereinander.'); }
      if (l) return ende(f, 'Beide Läufer sind notiert.'); l = 1; zahl = 0; Ton.klack(); zeig('nt', LAEUFER[1]); sag('Vorn ist notiert. Der Schlauch steckt jetzt im hinteren Läufer.', 'gut');
    });
  }

  // ---------- Kompression mit dem Tester für Wankelmotoren: drei Werte, dann die Grenze für diese Drehzahl ----------
  function dreikammern(o) {
    const d = W.werte(o.j), n = tempo(d), MIN = 6.8, NEU = 8.3, werte = d.komp.flat().map((x) => roh(x, n)), BAR = 14.4, Y0 = 194, y = (p) => Y0 - p * BAR, bx = (i) => 26 + i * 30 + (i > 2 ? 20 : 0), dx = (u) => 60 + (u - 150) * 1.4;
    let l = 0, t = 0, an = false, da = false, zu = false, heiss = 0, f = 0, stufe = 0, u = 250, zieht = false; const rot = new Set();
    const svg = rahmen('dreikammern', { neu: 1, ...o, text: 'Dieser Tester hält alle drei Kammern auseinander und zählt die Drehzahl mit. Lass den Anlasser drehen, bis die Werte stehen, dann los.' },
      `${grundbild(GRUND)}<g id="dk"></g>`, feld);
    const geraet = () => {
      const w = da ? werte.slice(l * 3, l * 3 + 3).map((x) => komma(x, 1)) : ['–', '–', '–'], blinkt = an && !da ? Math.floor(t * 4) % 3 : -1;
      $('#dk').innerHTML = `${hose('M150 190V240', 9, '#22282b')}${box(40, 22, 220, 172, 14, '#2f3a40')}${box(56, 40, 188, 92, 5, '#c7d3a2')}${tx(150, 60, LAEUFER[l], 17, '#33402a')}${w.map((q, i) => tx(88 + i * 62, 96, q, 34, i === blinkt ? '#8b9a6a' : '#1c2618')).join('')}${tx(150, 122, `${an || da ? n : '–'} U/min · ${komma(Math.min(t, 10), 0)} s`, 18, '#33402a')}${[0, 1, 2].map((i) => disc(88 + i * 62, 158, 12, KAMMER[i])).join('')}${tx(88, 163, '1', 15, O)}${tx(150, 163, '2', 15, O)}${tx(212, 163, '3', 15, O)}`;
    };
    const kurve = () => {
      const linie = (p, farbe, name) => `${L(`M20 ${f1(y(roh(p, u)))}H286`, farbe, 2.6)}${tx(286, y(roh(p, u)) - 4, name, 14, farbe, 'end')}`;
      $('#dk').innerHTML = `${L(`M60 24H270`, '#1f2a26', 7)}${wieder(4, (i) => L(`M${dx(150 + i * 50)} 17v14`, '#9aa8a2', 1.6))}${disc(dx(u), 24, 11, GELB)}${tx(8, 30, `${Math.round(u)}`, 20, HELL, 'start')}${L(`M16 ${Y0}H288`, HELL, 1.6)}${werte.map((p, i) => `${box(bx(i), f1(y(p)), 25, f1(Y0 - y(p)), 2, rot.has(i) ? ROT : '#8fb8c9')}${tx(bx(i) + 12.5, Y0 - 10, komma(p, 1), 15, rot.has(i) ? '#fff' : O)}`).join('')}${tx(bx(1) + 12.5, 212, 'vorn', 16, HELL)}${tx(bx(4) + 12.5, 212, 'hinten', 16, HELL)}${linie(NEU, '#9cd0a6', 'neu')}${linie(MIN, '#ff8a78', 'Minimum')}`;
    };
    const starter = () => { unten(reihe(taste('Anlasser<small>halten, höchstens 10 Sekunden</small>', 'ga'))); halten($('#ga'), () => { an = !zu; }, () => { an = false; if (stufe || !da) { if (!da && t > .3) sag('Zu kurz. Er braucht fünf Sekunden, bis die Werte stehen.'); t = 0; return; } if (!l) { l = 1; da = false; t = 0; sag('Vorn gespeichert. Der Fühler steckt jetzt im hinteren Läufer.', 'gut'); return; } auswerten(); }); };
    function auswerten() {
      stufe = 1; Ton.klack(); sag('Der Druck hängt von der Drehzahl ab. Schieb den gelben Knopf auf die Drehzahl, bei der du gemessen hast. Dann tipp jede Kammer an, die unter der roten Linie bleibt.'); unten(reihe(taste('Fertig')));
      kurve(); $('#gk').onclick = () => {
        if (vorbei()) return; if (Math.abs(u - n) > 5) return falsch(`Die Linie gilt jetzt für ${Math.round(u)} U/min. Gemessen hast du bei ${n}.`);
        const falschda = werte.some((p, i) => Math.abs(p - roh(MIN, n)) > .12 && rot.has(i) !== p < roh(MIN, n)); if (falschda) { f++; return falsch('Vergleich noch einmal jede Säule mit der roten Linie.'); }
        ende(f, rot.size ? 'Unter der Linie dichtet eine Kammer zu schlecht. Warum, sagt das Gerät nicht.' : 'Alle sechs liegen über der Linie.');
      };
    }
    finger(svg, { ab: ([x, yy]) => { if (vorbei() || !stufe) return; if (yy < 46) { zieht = true; u = enge(150 + (x - 60) / 1.4, 150, 300); kurve(); return; } const i = werte.findIndex((p, k) => x > bx(k) - 3 && x < bx(k) + 28); if (i < 0) return; if (rot.has(i)) rot.delete(i); else rot.add(i); Ton.klick(); kurve(); }, zug: ([x]) => { if (!zieht || vorbei()) return; u = enge(150 + (x - 60) / 1.4, 150, 300); kurve(); }, auf: () => { zieht = false; } });
    starter(); geraet();
    takt(svg, (dt) => {
      if (vorbei() || stufe) return !vorbei() && !stufe; heiss = enge(heiss + (an ? dt / 10 : -dt / 4), 0, 1); if (heiss >= 1) { zu = true; an = false; t = 0; f++; falsch('Zehn Sekunden am Stück sind genug, sonst verglüht der Anlasser. Kurz abkühlen lassen.'); } if (zu && heiss < .4) { zu = false; sag('Er ist wieder kühl genug.'); }
      if (an) { t += dt * 1.5; if (Math.random() < dt * 9) Ton.surr(); if (t >= 5 && !da) { da = true; Ton.pling(); sag('Die Werte stehen. Loslassen.', 'gut'); } } geraet(); return true;
    });
  }

  // ---------- Kerze heraus, von Hand drehen: Jede Kammer bläst einmal aus dem Loch ----------
  function kammerpuff(o) {
    const d = W.werte(o.j), X = 92, Y = 118, S = .6, LX = X + 63, LY = Y + 8, m = schnitt('kp', X, Y, S), stufen = (x) => (x > 8.3 * .8 ? 2 : x > 8.3 * .6 ? 1 : 0), STARK = [.1, .5, 1];
    let l = 0, k = 0, w = 45 + rnd(0, 25), halt = false, stoss = 0, wie = 0, fahne = 0, f = 0;
    const svg = rahmen('kammerpuff', { neu: 1, ...o, text: 'Der Schlüssel sitzt auf der Welle, vor dem Kerzenloch hängt ein Streifen Papier. Mal Kreise. Immer wenn eine Kammer vorbeikommt, bläst sie ihn weg.' },
      `${grundbild(GRUND)}${tx(X, 26, '', 19, HELL, 'middle', 'id="kt"')}${m.bild}${box(LX - 6, LY - 7, 14, 14, 2, LOCH)}<g id="kw"></g><path id="kf" fill="none" stroke="#f8f9f4" stroke-width="13"/>${L('M206 44H262', '#8b969b', 5)}`, wahl([['2', 'Kräftig'], ['1', 'Matt'], ['0', 'Kaum']]));
    const mal = () => {
      const a = fahne * 1.35, FX = 232, FY = 46, R = 84; at('#kf', { d: `M${FX} ${FY}Q${f1(FX + Math.sin(a * .4) * R * .5)} ${f1(FY + Math.cos(a * .4) * R * .5)} ${f1(FX + Math.sin(a) * R * .72)} ${f1(FY + Math.cos(a) * R)}` });
      $('#kw').innerHTML = stoss > 0 ? wieder(7, (i) => { const z = 1 - stoss, q = STARK[wie]; return `<circle cx="${f1(LX + 14 + (z * 90 + i * 9) * (.25 + q * .75))}" cy="${f1(LY + Math.sin(i * 2.4) * (4 + z * 16) * q)}" r="${f1((3 + i * 1.1 + z * 7) * (.35 + q * .65))}" fill="#e8eef0" opacity="${f1(stoss * .75)}"/>`; }) : '';
    };
    const blas = () => { wie = stufen(d.komp[l][dran(w)]); stoss = 1; halt = true; [() => Ton.wisch(), () => Ton.pfff(), () => { Ton.pfff(); Ton.blubb(); }][wie](); brumm([5, 15, 30][wie]); };
    zeig('kt', LAEUFER[0]); m.stell(w); mal();
    takt(svg, (dt) => { if (vorbei()) return false; if (stoss > 0) stoss = Math.max(0, stoss - dt * 1.5); fahne += (STARK[wie] * (stoss > .25 ? 1 : 0) - fahne) * Math.min(1, dt * 9); mal(); return true; });
    const kr = kreisen((g) => { if (halt || g < 0) return; const war = runden(w); w += g * .45; if (Math.random() < .08) Ton.raste(); if (runden(w) !== war) { w = 30 + runden(w) * 120 + .1; blas(); sag('Und? Wie weit ist der Streifen geflogen?'); } m.stell(w); });
    finger(svg, { ab: kr.ab, zug: (p) => { if (!vorbei()) kr.zug(p); } });
    waehlt((q) => {
      if (!halt) return falsch('Dreh erst weiter, bis die nächste Kammer bläst.'); if (+q !== wie) { f++; blas(); return falsch('Schau noch einmal auf den Papierstreifen.'); }
      halt = false; k++; Ton.klick(); if (k === 6) return ende(f, 'Alle sechs Kammern sind notiert.'); if (k === 3) { l = 1; zeig('kt', LAEUFER[1]); return sag('Vorn ist notiert. Jetzt das Loch am hinteren Läufer.', 'gut'); } sag(`Notiert. Noch ${3 - (k % 3)} an diesem Läufer.`, 'gut');
    });
  }

  // ---------- Endoskop durch das Kerzenloch: Laufbahn und jede Ecke vom Läufer ----------
  function laufbahnblick(o) {
    const d = W.werte(o.j), X = 150, Y = 112, R = 94, klemmt = !!Kurbel.klemmt(o.j), RAUM = 260, sicht = () => d.sicht[l] || 'gut';
    let l = 0, w = rnd(-90, 60), ecken = 0, f = 0;
    const svg = rahmen('laufbahnblick', { neu: 1, ...o, text: 'Das Endoskop steckt im Loch der Kerze. Oben liegt die Laufbahn, unten zieht der Läufer vorbei. Mal Kreise, bis du alle drei Ecken gesehen hast.' },
      `${grundbild('#1d2325')}<clipPath id="lbk"><circle cx="${X}" cy="${Y}" r="${R}"/></clipPath>${disc(X, Y, R + 7, '#2f383c')}<g clip-path="url(#lbk)"><rect x="${X - R}" y="${Y - R}" width="${R * 2}" height="${R * 2}" fill="#aeb9bd"/><g id="lb"></g><g id="ll"></g><circle cx="${X}" cy="${Y}" r="${R}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="26"/><circle cx="${X}" cy="${Y - 30}" r="34" fill="#fff" opacity=".1"/></g>${tx(26, 28, '', 19, HELL, 'start', 'id="lt"')}`,
      `${wahl([['gut', 'Glatt und ganz'], ['trocken', 'Matt, feine Striche']])}${wahl([['riefen', 'Riefen'], ['rost', 'Rost'], ['wasser', 'Tropfen']])}`);
    const bahn = () => {
      const s = sicht(), H = Y + 22; $('#lb').innerHTML = `<rect x="${X - R}" y="${Y - R}" width="${R * 2}" height="${R + 22}" fill="${s === 'trocken' ? '#b7bcbb' : s === 'rost' ? '#b9a48e' : '#dde5e8'}"/>${wieder(16, (i) => L(`M${X - R} ${Y - R + 6 + i * 7}h${R * 2}`, '#fff', 1, s === 'trocken' ? .12 : .5))}${s === 'gut' ? L(`M${X - 60} ${Y - 58}q60 -14 120 0`, '#fff', 7, .8) : ''}`
        + (s === 'trocken' ? wieder(13, (i) => L(`M${X - R + (i * 37) % 60} ${Y - 74 + i * 7.3}h${60 + (i * 53) % 110}`, '#59646a', 1.3, .75)) : s === 'riefen' ? [[-52, 5], [-14, 7]].map(([a, b]) => L(`M${X - R} ${Y + a}q${R} ${b} ${R * 2} 0`, '#23292c', b) + L(`M${X - R} ${Y + a + b * .7}q${R} ${b} ${R * 2} 0`, '#fff', 1.4, .7)).join('') : s === 'rost' ? wieder(15, (i) => `<ellipse cx="${X - 78 + (i * 61) % 160}" cy="${Y - 70 + (i * 37) % 84}" rx="${7 + (i * 5) % 13}" ry="${5 + (i * 3) % 8}" fill="${['#8a4b26', '#a5673c', '#6e3b1e'][i % 3]}" opacity=".85"/>`) : s === 'wasser' ? wieder(11, (i) => { const a = X - 74 + (i * 47) % 150, b = Y - 66 + (i * 29) % 74, r = 4 + (i * 3) % 6; return `<path d="M${a} ${b - r * 1.7}q${r * 1.3} ${r * 1.6} 0 ${r * 2.6}q${-r * 1.3} ${-r} 0 ${-r * 2.6}Z" fill="#e59aa6" stroke="#b65f70" stroke-width="1"/><circle cx="${a - 1}" cy="${b}" r="1.3" fill="#fff"/>`; }) : '')
        + L(`M${X - R} ${H}h${R * 2}`, '#000', 5, .35);
    };
    /* Der Läufer rollt von rechts nach links vorbei: zwischen zwei Ecken seine Flanke mit der Mulde, an jeder Ecke die Leiste */
    const rolle = () => {
      const s = sicht(), H = Y + 22; let t = `<path d="M${X - R} ${H + 8}H${X + R}V${Y + R}H${X - R}Z" fill="#3a3632"/>`;
      for (let i = -1; i < 3; i++) { const a = X + i * RAUM - (((w % 120) + 120) % 120) / 120 * RAUM + RAUM / 2, nr = (((Math.floor(w / 120) + i) % 3) + 3) % 3, bruch = s === 'riefen' && !nr; const flanke = `M${f1(a - RAUM / 2)} ${H + 34}Q${f1(a - 40)} ${H + 22} ${f1(a - 13)} ${H + 7}H${f1(a + 13)}Q${f1(a + 40)} ${H + 22} ${f1(a + RAUM / 2)} ${H + 34}`; t += `<path d="${flanke}V${Y + R}H${f1(a - RAUM / 2 - 1)}Z" fill="#575f61"/>${L(flanke, O, 1.4)}<path d="M${f1(a - RAUM / 2 - 46)} ${H + 48}q46 -14 92 0q-46 26 -92 0Z" fill="#26211d"/>${bruch ? P(`M${f1(a - 5)} ${H + 30}V${H + 6}l4 7l3 -10l4 12V${H + 30}Z`, '#cfd8db', 1.2) : box(f1(a - 5), H - 3, 10, 34, 1, s === 'rost' && !nr ? '#a5673c' : '#eef2f3')}`; }
      $('#ll').innerHTML = t;
    };
    const neu = () => { zeig('lt', LAEUFER[l]); bahn(); rolle(); }; neu();
    let hinweis = false; const kr = kreisen((g) => { if (klemmt) { if (!hinweis) { hinweis = true; Ton.klack(); sag('Die Welle rührt sich nicht. Du siehst nur dieses eine Stück.'); } return; } const war = Math.floor((w + 60) / 120); w += g * .42; if (Math.floor((w + 60) / 120) > war) { ecken++; Ton.tack(.3); } if (Math.random() < .05) Ton.raste(); rolle(); });
    finger(svg, { ab: kr.ab, zug: (p) => { if (!vorbei()) kr.zug(p); } });
    waehlt((q) => {
      if (!klemmt && ecken < 3) return falsch(ecken ? `Erst ${ecken === 1 ? 'eine Ecke' : 'zwei Ecken'} gesehen. Dreh weiter.` : 'Dreh den Motor, sonst siehst du nur einen Bruchteil.'); if (q !== sicht()) { f++; return falsch('Schau noch einmal genau auf die Laufbahn und auf die Leisten.'); }
      if (l) return ende(f, 'Beide Läufer sind angeschaut.'); l = 1; ecken = 0; w = rnd(-90, 60); hinweis = false; neu(); Ton.klack(); sag('Vorn ist notiert. Das Endoskop steckt jetzt hinten.', 'gut');
    });
  }

  // ---------- Vier Kerzen lesen ----------
  const LESEN = { gut: ['Rehbraun', 'So sieht eine Kerze aus, die sauber und heiß genug verbrennt.'], nass: ['Nass', 'Nass und schwarz riecht nach Benzin: Da hat nichts gezündet.'], oel: ['Ölig', 'Schwarz und glänzend, und es zieht Fäden. Das ist Öl.'], russ: ['Verrußt', 'Stumpf und schwarz lässt sich mit dem Finger wegwischen: Ruß.'], heiss: ['Weiß', 'Kreidig weiß mit kleinen Bläschen heißt: zu heiß, zu wenig Benzin.'], sauber: ['Gewaschen', 'Alles glänzt, auch das Metall. Das macht Wasserdampf.'], rund: ['Abgebrannt', 'Die Kanten sind rund, und der Spalt ist weit: Sie ist alt.'] };
  function kerzenbild(x, art, abstand, name) {
    const NASE = { gut: '#b98a5e', nass: '#2c241e', oel: '#17130f', russ: '#2a2725', heiss: '#fdfcf5', sauber: '#f2f5f3', rund: '#ad8053' }[art], METALL = { nass: '#3a3530', oel: '#25201b', russ: '#33302d', heiss: '#c3cbe0', sauber: '#f2f6f7', gut: '#a9a095', rund: '#a39b90' }[art], g = abstand * 8, r = art === 'rund' ? 3.4 : .5, T0 = 70;
    const tropfen = (l, f) => l.map(([a, b, q]) => `<circle cx="${x + a}" cy="${b}" r="${q}" fill="${f}"/><circle cx="${x + a - q * .3}" cy="${b - q * .3}" r="${q * .3}" fill="#fff"/>`).join('');
    return `${box(x - 20, 100, 40, 52, 2, STAHL)}${wieder(7, (i) => L(`M${x - 20} ${105 + i * 7}h40`, '#59646a', 1.6))}<path d="M${x - 15} 101V96H${x + 15}V101Z" fill="${METALL}" stroke="${O}" stroke-width="1.4"/>
      <path d="M${x + 11} 98V${f1(T0 - g - 2)}Q${x + 11} ${f1(T0 - g - 7)} ${x + 6} ${f1(T0 - g - 7)}H${x - 8}V${f1(T0 - g)}H${x + 4}V98Z" fill="${METALL}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/><rect x="${x - 7}" y="${T0}" width="5" height="16" rx="${r}" fill="${METALL}" stroke="${O}" stroke-width="1.1"/><path d="M${x - 12} 98L${x - 9} 80Q${x - 4.5} 76 ${x} 80L${x + 2} 98Z" fill="${NASE}" stroke="${O}" stroke-width="1.4"/>
      ${art === 'nass' ? tropfen([[-13, 108, 3], [9, 118, 2.6], [-3, 133, 3.2], [13, 98, 2.4]], '#c9b98a') : art === 'oel' ? `<path d="M${x - 16} 97q4 14 7 3q4 20 9 4q5 10 14 -5Z" fill="#17130f"/>${L(`M${x - 6} 84v9`, '#fff', 1.6, .8)}${tropfen([[-9, 110, 3], [6, 124, 2.4]], '#4a3418')}` : art === 'russ' ? wieder(10, (i) => `<circle cx="${f1(x - 13 + (i * 11) % 27)}" cy="${f1(82 + (i * 7) % 28)}" r="1.5" fill="#0d0c0b"/>`) : art === 'heiss' ? wieder(6, (i) => `<circle cx="${f1(x - 9 + (i * 3.7) % 8)}" cy="${f1(82 + (i * 5) % 14)}" r="1.3" fill="#c9b27a"/>`) : art === 'sauber' ? `${L(`M${x + 15} 78l5 -5M${x - 17} 88l-5 -5M${x + 17} 92h7`, '#fff', 2)}${tropfen([[-14, 112, 2.6], [10, 128, 2.8]], '#cfe6ee')}` : ''}
      ${P(`M${x - 25} 152H${x + 25}V170H${x - 25}Z`, '#c6ced1')}${L(`M${x - 9} 153v16M${x + 9} 153v16`, '#8b969b', 1.4)}${box(x - 13, 170, 26, 60, 3, '#f4f5f1')}<g transform="translate(${x + 5} 196) rotate(-90)">${tx(0, 0, name, 14, '#2f5d8a')}</g>`;
  }
  function kerzenlesen(o) {
    const d = W.werte(o.j), art = (i) => d.aussehen[i] || (d.kerze[i] > 1.55 ? 'rund' : 'gut'), XS = [42, 114, 186, 258], schild = (i) => ((i % 2 === 0) !== (d.fremd === i + 1) ? 'RE7C-L' : 'RE9B-T'), fertig = [0, 0, 0, 0]; let akt = 0, stufe = 0, f = 0;
    const svg = rahmen('kerzenlesen', { neu: 1, ...o, text: 'Alle vier liegen der Reihe nach vor dir. Schau dir bei jeder die Spitze an und sag, was du siehst.' },
      `${grundbild('#59625f')}${XS.map((x, i) => `<g data-k="${i}">${kerzenbild(x, art(i), d.kerze[i], schild(i))}</g>${tx(x, 30, KENN[i], 20, HELL)}`).join('')}<rect id="kr" y="8" width="66" height="218" rx="8" fill="none" stroke="${GELB}" stroke-width="3.5"/><g id="kh"></g>`, feld);
    const zeichne = () => { at('#kr', { x: XS[akt] - 33, opacity: stufe ? 0 : 1 }); $('#kh').innerHTML = fertig.map((q, i) => (q ? disc(XS[i] + 24, 24, 8, GRUEN) + L(`M${XS[i] + 20} 24l3 4l6 -8`, O, 2.4) : '')).join(''); };
    const fragen = () => { unten(wahl(['gut', 'sauber', 'rund'].map((q) => [q, LESEN[q][0]])) + wahl(['nass', 'oel', 'russ', 'heiss'].map((q) => [q, LESEN[q][0]]))); waehlt((q) => {
      if (q !== art(akt)) { f++; return falsch(`${LESEN[q][1]} Hier ist es anders.`); } fertig[akt] = 1; Ton.klick(); sag(LESEN[q][1], 'gut'); if (fertig.every(Boolean)) { stufe = 1; zeichne(); unten(reihe(taste('Jede ist die richtige'))); $('#gk').onclick = () => { if (vorbei()) return; if (d.fremd) { f++; return falsch('Lies noch einmal, was auf dem Porzellan steht.'); } ende(f, 'Gelesen und notiert.'); }; setTimeout(() => { if (!vorbei()) sag('Unten gehört die mit dem L hinein, oben die mit dem T. Steckte irgendwo die falsche? Dann tipp sie an.'); }, 900); return; }
      akt = fertig.findIndex((x) => !x); zeichne();
    }); };
    finger(svg, { ab: ([x]) => { if (vorbei()) return; const i = enge(Math.floor((x - 6) / 72), 0, 3); if (stufe) { if (d.fremd === i + 1) return ende(f, `Auf ${KENN[i]} steckte eine ${schild(i)}.`); f++; return falsch(`${KENN[i]} ist eine ${schild(i)}. Die gehört dorthin.`); } akt = i; Ton.tack(.4); zeichne(); } });
    fragen(); zeichne();
  }

  // ---------- Zündlichtpistole der Reihe nach an alle vier Kabel ----------
  function blitzkabel(o) {
    const d = W.werte(o.j), XS = [44, 98, 152, 206], da = d.blitz.map(() => ({ l: 0, h: 0 })), krank = d.blitz.findIndex((q) => q < 1) + 1; let n = -1, gas = false, u = 850, t = 0, blitz = 0, spur = [], f = 0;
    const svg = rahmen('blitzkabel', { neu: 1, ...o, text: 'Tipp auf ein Zündkabel, dann sitzt die Klemme dort. Unten läuft ein Streifen mit: Jeder Strich ist ein Funke. Prüf jedes Kabel im Leerlauf und mit Gas.' },
      `${grundbild(GRUND)}${box(18, 8, 214, 44, 6, '#59646a')}${XS.map((x, i) => `${L(`M${x} 48Q${x - 6 + i * 4} 90 ${x} 134`, O, 11)}${L(`M${x} 48Q${x - 6 + i * 4} 90 ${x} 134`, '#5a666b', 7.5)}${box(x - 17, 12, 34, 34, 5, NACHT)}${tx(x, 35, KENN[i], 18, '#fff')}${disc(x, 142, 14, '#7c878b')}${disc(x, 142, 9, KOHLE)}`).join('')}<path id="bs" d="M250 116L214 62H286Z" fill="#fff3b0" opacity="0"/>${P('M236 116H266L262 150Q262 158 270 170L280 196H256L246 170H238Z', '#c23a2d')}${box(234, 108, 34, 12, 4, '#30383c')}<g id="bk"></g>${box(8, 170, 214, 42, 4, NACHT)}<g id="bt"></g>${box(238, 12, 56, 28, 5, NACHT)}${tx(266, 33, '', 20, '#d6efbd', 'middle', 'id="bu"')}${tx(266, 54, 'U/min', 13, HELL)}`,
      `${reihe(taste('Gas geben<small>halten</small>', 'ga'))}${wahl([['1', KENN[0]], ['2', KENN[1]], ['3', KENN[2]], ['4', KENN[3]], ['0', 'Alle gut']])}`);
    halten($('#ga'), () => { gas = true; }, () => { gas = false; });
    const klemme = () => { $('#bk').innerHTML = n < 0 ? '' : `${L(`M${XS[n]} 96Q${(XS[n] + 250) / 2} 160 250 150`, O, 5)}${L(`M${XS[n]} 96Q${(XS[n] + 250) / 2} 160 250 150`, ROT, 2.8)}${box(XS[n] - 14, 84, 28, 22, 5, GELB)}`; };
    finger(svg, { ab: ([x, y]) => { if (vorbei() || y > 162) return; const i = XS.findIndex((q) => Math.abs(q - x) < 27); if (i < 0 || i === n) return; n = i; spur = []; t = 0; Ton.klack(); klemme(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; u += ((gas ? 4000 : 850) - u) * Math.min(1, dt * 2.6); zeig('bu', String(Math.round(u / 50) * 50)); blitz = Math.max(0, blitz - dt * 5); const hoch = u > 3400;
      if (n >= 0) { if (u < 1300) da[n].l += dt; if (hoch) da[n].h += dt; t -= dt; if (t <= 0) { t = hoch ? .34 : .56; const q = d.blitz[n], ja = q === 1 || (q > 0 && !(u > 2500 && Math.random() < .45)); spur.push([222, ja]); if (ja) { blitz = 1; Ton.tack(.35); } } }
      spur = spur.map(([x, ja]) => [x - dt * 62, ja]).filter(([x]) => x > 12); at('#bs', { opacity: f1(blitz * .85) }); $('#bt').innerHTML = `${L('M12 204H218', '#59646a', 1.4)}${spur.map(([x, ja]) => (ja ? L(`M${f1(x)} 204V178`, GELB, 3) : `<circle cx="${f1(x)}" cy="198" r="3" fill="none" stroke="${ROT}" stroke-width="1.8"/>`)).join('')}`; return true;
    });
    waehlt((q) => {
      const offen = da.findIndex((x) => x.l < .7), ohne = da.findIndex((x) => x.h < .7); if (offen >= 0) return falsch(`An ${KENN[offen]} warst du im Leerlauf noch nicht lang genug.`); if (ohne >= 0) return falsch(`An ${KENN[ohne]} fehlt noch die Probe mit Gas.`);
      if (+q !== krank) { f++; return falsch(+q ? `An ${KENN[+q - 1]} kommt jeder Funke.` : 'Auf einem Streifen fehlt etwas. Schau noch einmal.'); } ende(f, krank ? `${KENN[krank - 1]} ist die Ausnahme.` : 'Vier Kabel, jeder Funke da.');
    });
  }

  // ---------- Dosierölpumpe am Stecker durchmessen ----------
  function dosierohm(o) {
    const d = W.werte(o.j), PIN = [['1', 176, 74], ['2', 222, 74], ['3', 268, 74], ['4', 176, 128], ['M', 222, 128], ['S', 268, 128]], wert = (k) => (k === 'S' ? d.schalter : d.wicklung[+k - 1]), da = {}; let an = '', t = 0, f = 0;
    const svg = rahmen('dosierohm', { neu: 1, ...o, text: 'Die schwarze Spitze steckt schon im gemeinsamen Anschluss M. Tipp nacheinander die anderen an: vier Wicklungen, dazu S, der Schalter für die Stellung.' },
      `${grundbild(GRUND)}${box(148, 26, 148, 128, 14, NACHT)}${box(156, 34, 132, 112, 8, '#39434a')}${PIN.map(([k, x, y]) => `${box(x - 15, y - 15, 30, 30, 4, KOHLE)}${box(x - 4, y - 8, 8, 16, 1, '#d9b23c')}${tx(x, y - 20, k, 16, HELL)}`).join('')}${box(8, 28, 116, 176, 12, GELB)}${box(18, 40, 96, 48, 5, '#c7d3a2')}${tx(66, 73, '– – –', 28, '#1c2618', 'middle', 'id="dm"')}${disc(66, 138, 28, '#30383c')}${L('M66 138V116', '#fff', 4)}${tx(66, 190, 'Ω', 20, O)}<g id="ds"></g><g id="dl"></g>`, reihe(taste('Notieren', 'gk', 'hell')));
    const spitze = (x, y, farbe, von) => `${L(`M${x} ${y}L${x + 7} ${y + 28}`, '#eef2f3', 4)}${L(`M${x + 7} ${y + 28}L${x + 18} ${y + 70}`, O, 14)}${L(`M${x + 7} ${y + 28}L${x + 18} ${y + 70}`, farbe, 10)}${L(`M${x + 18} ${y + 70}Q${x} 240 ${von} 200`, farbe, 3.4)}`;
    const mal = () => { const [, x, y] = PIN.find(([k]) => k === an) || []; $('#ds').innerHTML = `${spitze(222, 128, '#14181a', 50)}${x ? spitze(x, y, '#c23a2d', 82) : ''}`; $('#dl').innerHTML = PIN.filter(([k]) => da[k] !== undefined).map(([, a, b]) => disc(a + 12, b - 13, 6, GRUEN)).join(''); };
    mal(); finger(svg, { ab: ([x, y]) => { if (vorbei()) return; const p = PIN.find(([k, a, b]) => k !== 'M' && Math.hypot(a - x, b - 4 - y) < 27); if (!p || p[0] === an) return; an = p[0]; t = .55; Ton.tack(.5); zeig('dm', '– – –'); mal(); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (t <= 0) return true; t -= dt; if (t > 0) { if (Math.random() < dt * 16) zeig('dm', komma(rnd(5, 60), 1)); return true; } const v = wert(an); da[an] = v; brumm(12); Ton.klick(); zeig('dm', v === Infinity ? 'OL' : komma(v, an === 'S' ? 0 : 1)); mal();
      const alle = Object.keys(da).length === 5; sag(v === Infinity ? 'OL: Der Draht ist innen gerissen, da kommt kein Strom durch.' : an === 'S' ? `Schalter ${v} Ω.` : `Wicklung ${an}: ${komma(v, 1)} Ω.`, v === Infinity ? '' : 'gut'); $('#gk').classList.toggle('hell', !alle); $('#gk').classList.toggle('gelb', alle); return true; });
    $('#gk').onclick = () => { if (vorbei()) return; const fehlt = PIN.map(([k]) => k).filter((k) => k !== 'M' && da[k] === undefined); if (fehlt.length) { f++; return falsch(`Noch nicht gemessen: ${Spiel.aufzaehlen(fehlt)}.`); } ende(0, 'Alle fünf notiert.'); };
  }

  // ---------- Öldüsen: durchblasen, umdrehen, Unterdruck halten ----------
  function duesenvakuum(o) {
    const d = W.werte(o.j), NAME = ['vorn 1', 'vorn 2', 'hinten 1', 'hinten 2'], XS = [142, 184, 226, 268], da = [], GX = 62, GY = 82, GR = 50, grad = (v) => -120 + v * 240, SOLL = .67; let n = -1, v = 0, an = false, uhr = 0, luft = 0, f = 0;
    const svg = rahmen('duesenvakuum', { neu: 1, ...o, text: 'Tipp eine Öldüse an. Zuerst bläst du in Flussrichtung hindurch, dann kommt sie andersherum an die Handpumpe. Pump bis zur grünen Marke und schau eine Minute zu.' },
      `${grundbild(GRUND)}${disc(GX, GY, GR + 5, '#30383c')}${disc(GX, GY, GR, '#f1f2ee')}${wieder(11, (i) => `<g transform="rotate(${grad(i / 10)} ${GX} ${GY})">${L(`M${GX} ${GY - GR + 3}v${i % 5 ? 6 : 11}`, O, i % 5 ? 1.2 : 2.2)}</g>`)}<g transform="rotate(${f1(grad(SOLL))} ${GX} ${GY})">${L(`M${GX} ${GY - GR + 1}v12`, '#2f9e55', 5)}</g>${tx(GX, GY + 32, 'bar', 13, '#59646a')}<path id="dn" d="M${GX - 2} ${GY + 9}L${GX - 1} ${GY - GR + 12}h2L${GX + 2} ${GY + 9}Z" fill="${ROT}" stroke="${O}" stroke-width=".8"/>${disc(GX, GY, 6, '#30383c')}
      ${box(50, 134, 24, 52, 5, '#30383c')}<g id="dg">${P('M74 146H112L108 160H74Z', '#c23a2d')}</g>${tx(GX, 208, '', 18, HELL, 'middle', 'id="du"')}
      ${XS.map((x, i) => `<g data-d="${i}">${box(x - 7, 92, 14, 44, 2, MESSING)}${P(`M${x - 15} 74H${x + 15}V92H${x - 15}Z`, STAHL)}${box(x - 5, 58, 10, 16, 2, MESSING)}${P(`M${x - 7} 136H${x + 7}L${x + 2} 150H${x - 2}Z`, '#a5853a')}</g>${tx(x, 176, i < 2 ? 'vorn' : 'hinten', 14, HELL)}${tx(x, 192, i % 2 + 1, 14, HELL)}`).join('')}<g id="dr"></g><g id="dx"></g>`, `${reihe(taste('Pumpen<small>halten</small>', 'gp'), taste('Notieren', 'gk', 'hell'))}`);
    halten($('#gp'), () => { an = true; }, () => { an = false; });
    const mal = () => {
      at('#dn', { transform: `rotate(${f1(grad(v))} ${GX} ${GY})` }); at('#dg', { transform: `rotate(${an && n >= 0 ? f1(-9 + Math.sin(performance.now() / 70) * 9) : 0} 74 150)` });
      $('#dr').innerHTML = `${n < 0 ? '' : `<rect x="${XS[n] - 20}" y="50" width="40" height="148" rx="7" fill="none" stroke="${GELB}" stroke-width="3"/>`}${da.map((q, i) => (q === undefined ? '' : disc(XS[i] + 14, 58, 7, GRUEN))).join('')}`;
      $('#dx').innerHTML = luft > 0 && n >= 0 ? `${L(`M${XS[n]} 26V52`, '#bfe0ec', 5, luft)}${d.oelduese[n] === Infinity ? L(`M${XS[n] - 9} 54h18`, ROT, 4) : L(`M${XS[n]} 154v26M${XS[n] - 7} 170l7 11l7 -11`, '#bfe0ec', 4, luft)}` : '';
    }; mal();
    finger(svg, { ab: ([x, y]) => { if (vorbei() || uhr > 0 || y < 44 || y > 200) return; const i = XS.findIndex((q) => Math.abs(q - x) < 21); if (i < 0) return; n = i; v = 0; luft = 1.2; zeig('du', ''); if (d.oelduese[i] === Infinity) { Ton.tack(.4); sag('In Flussrichtung geht nichts hindurch. Jetzt noch andersherum an die Pumpe.'); } else { Ton.pfff(); sag('In Flussrichtung geht die Luft durch. Jetzt andersherum an die Pumpe.'); } } });
    takt(svg, (dt) => {
      if (vorbei()) return false; luft = Math.max(0, luft - dt);
      if (n >= 0 && !uhr) { if (an) { v = Math.min(SOLL, v + dt * .62); if (Math.random() < dt * 7) Ton.wisch(); if (v >= SOLL) { uhr = .001; Ton.klick(); sag('Jetzt läuft die Minute.'); } } else if (v > 0) v = Math.max(0, v - dt * .25); }
      else if (uhr) { uhr = Math.min(60, uhr + dt * 26); const q = d.oelduese[n] === Infinity ? 0 : d.oelduese[n] / 1000; v = SOLL - q * uhr / 60; zeig('du', `${Math.floor(uhr)} s`); if (uhr >= 60) { uhr = 0; da[n] = d.oelduese[n]; v = 0; Ton.pling(); zeig('du', d.oelduese[n] === Infinity ? 'dicht' : `−${d.oelduese[n]} mbar`); sag(d.oelduese[n] === Infinity ? 'Kein Verlust. Aber sie lässt ja in gar keine Richtung etwas durch.' : `${NAME[n]}: In einer Minute ${d.oelduese[n]} mbar verloren.`, d.oelduese[n] < 27 ? 'gut' : ''); const alle = [0, 1, 2, 3].every((i) => da[i] !== undefined); $('#gk').classList.toggle('hell', !alle); $('#gk').classList.toggle('gelb', alle); } }
      mal(); return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; const fehlt = NAME.filter((_, i) => da[i] === undefined); if (fehlt.length) { f++; return falsch(`Es fehlt noch: ${Spiel.aufzaehlen(fehlt)}.`); } ende(0, 'Alle vier notiert.'); };
  }

  // ---------- Längsspiel der Exzenterwelle. Beim Einbau bestimmt es der Distanzring ----------
  function laengsspiel(o) {
    const pr = !!o.pid, RING = { A: 7.985, B: 8.005, C: 8.025, D: 8.045, E: 8.065 }, ziel = Math.floor(rnd(0, 5)), grund = rnd(.058, .07), UX = 226, UY = 84; let wahlring = 'ABCDE'[ziel + (ziel < 2 || (ziel < 3 && Math.random() < .5) ? 2 : -2)], v = 0, lo = 1, hi = 0, wert = null, f = 0;
    const spiel = () => (pr ? W.werte(o.j).endspiel : Math.max(.004, grund + RING[wahlring] - RING['ABCDE'[ziel]]));
    const svg = rahmen('laengsspiel', { titel: 'Längsspiel einstellen', neu: pr ? 1 : 0, ...o, text: pr ? 'Die Uhr sitzt an der Riemenscheibe. Schieb sie mit dem Finger bis zum Anschlag nach links und bis zum Anschlag nach rechts, dann lies ab.' : 'Zwischen den beiden Nadellagern liegt der Distanzring, den gibt es in fünf Dicken. Die Riemenscheibe ist zur Probe aufgesteckt. Schieb die Welle bis zu beiden Anschlägen: Richtig sind 0,04 bis 0,09 mm.' },
      `${grundbild(GRUND)}${P('M-40 26H60V200H-40Z', GUSS)}${wieder(4, (i) => L(`M-40 ${54 + i * 40}H52`, O, 1.4, .25))}<g id="ew"></g>${Griff.messuhr(UX, UY, 50, 'eu')}${tx(UX, 166, '', 25, HELL, 'middle', 'id="em"')}${tx(UX, 192, '', 16, '#c5d0ca', 'middle', 'id="es"')}`,
      `${pr ? '' : wahl(Object.keys(RING).map((k) => [k, k]))}${reihe(taste(pr ? 'Ablesen' : 'Ring übernehmen'))}`);
    const mal = () => {
      const x = 66 + v * spiel() * 130;
      $('#ew').innerHTML = `${box(-20, 96, f1(x + 40), 36, 2, '#8b969b')}<g transform="translate(${f1(x)} 0)">${box(-6, 82, 5, 64, 1, '#d9b23c')}${box(0, 86, 14, 56, 1, pr ? '#aab4b8' : '#e6c25a')}${pr ? '' : tx(7, 119, wahlring, 15, O)}${box(15, 82, 5, 64, 1, '#d9b23c')}${box(20, 54, 10, 120, 2, STAHL)}${wieder(9, (i) => L(`M25 ${59 + i * 13.6}h7`, O, 2))}${P('M30 40H62V188H30Z', '#454e52')}${wieder(5, (i) => L(`M${35 + i * 5.6} 41V187`, '#15191b', 2))}${box(62, 100, 14, 28, 3, '#c6ced1')}</g>${L(`M${f1(x + 60)} 58H${UX - 50}`, '#c6ced1', 4)}`;
      Griff.uhrzeiger('eu', UX, UY, v * spiel()); zeig('em', wert === null ? '? mm' : `${komma(wert)} mm`, wert !== null && wert >= .04 && wert <= .091 ? GRUEN : HELL); zeig('es', pr ? '' : `Ring ${wahlring}: ${komma(RING[wahlring], 3)} mm`);
      document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { b.className = `knopf ${b.dataset.r === wahlring ? 'gelb' : 'hell'}`; });
    }; mal();
    finger(svg, { ab: () => { lo = v; hi = v; }, zug: (p, d) => { if (vorbei()) return; const alt = v; v = enge(v + d[0] / 46, 0, 1); if (v !== alt && (v === 0 || v === 1)) { Ton.tack(.8); brumm(12); } lo = Math.min(lo, v); hi = Math.max(hi, v); if (wert === null && lo === 0 && hi === 1) { wert = spiel(); sag('Von Anschlag zu Anschlag gemessen.', 'gut'); } mal(); } });
    waehlt((q) => { if (q === wahlring) return; wahlring = q; wert = null; v = 0; Ton.klick(); mal(); sag('Eingelegt. Jetzt noch einmal messen.'); });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (wert === null) return falsch('Du hast noch nicht von Anschlag zu Anschlag geschoben.'); if (pr) return ende(0, `${komma(wert)} mm.`);
      if (wert < .038) { f++; return falsch('Zu wenig Spiel. Heiß dehnt sich die Welle, dann laufen die Nadellager ohne Luft und verglühen.'); } if (wert > .092) { f++; return falsch('Zu viel Spiel. Die Welle wandert bei jedem Kuppeln, und die Läufer streifen an den Seitenteilen.'); }
      ende(f, `Mit Ring ${wahlring} bleiben ${komma(wert)} mm.`);
    };
  }

  // ---------- Abgesoffen: ohne Kerzen durchdrehen, danach ein paar Tropfen Öl ----------
  /** Die Kerzenseite von zwei Gehäusen: oben T, unten L */
  const FLANKE = [[88, 70], [88, 138], [212, 70], [212, 138]].map(([x, y], i) => [x, y, ['T1', 'L1', 'T2', 'L2'][i]]);
  const kerzenseite = () => `${grundbild(GRUND)}${box(-30, 26, 78, 160, 3, GUSS)}${box(48, 26, 80, 160, 3, ALU)}${box(128, 26, 44, 160, 3, GUSS)}${box(172, 26, 80, 160, 3, ALU)}${box(252, 26, 78, 160, 3, GUSS)}${[48, 172].map((x) => wieder(4, (i) => L(`M${x + 5} ${44 + i * 40}h70`, '#8b969b', 2.4))).join('')}${FLANKE.map(([x, y, n]) => `${disc(x, y, 21, '#7c878b')}${disc(x, y, 15, LOCH)}${tx(x - 29, y - 12, n[0], 17, '#2b3134')}`).join('')}${tx(88, 20, 'vorn', 17, HELL)}${tx(212, 20, 'hinten', 17, HELL)}`;
  function durchblasen(o) {
    let benzin = 1, heiss = 0, an = false, zu = false, stufe = 0, dreht = 0, f = 0; const oel = FLANKE.map(() => 0);
    const svg = rahmen('durchblasen', { titel: 'Motor trocken blasen', ...o, text: 'Alle vier Kerzen sind heraus, die Einspritzung ist abgesteckt. Lass den Anlasser drehen, bis kein Nebel mehr kommt. Nie länger als zehn Sekunden am Stück.' },
      `${kerzenseite()}<g id="dn"></g><g id="do"></g>${box(8, 198, 284, 14, 7, '#24312b')}<rect id="dh" x="10" y="200" width="0" height="10" rx="5" fill="${GRUEN}"/>${tx(150, 211, 'Hitze im Anlasser', 13, '#fff')}`, feld);
    const starter = () => { unten(reihe(taste('Anlasser<small>halten</small>', 'ga'))); halten($('#ga'), () => { an = !zu; }, () => { an = false; }); };
    starter();
    finger(svg, { ab: ([x, y]) => { if (vorbei() || stufe !== 1) return; const i = FLANKE.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 30); if (i < 0) return; if (oel[i] > 1) { f++; return falsch('Genug! Zu viel Öl verrußt die neuen Kerzen.'); } oel[i]++; Ton.blubb(); $('#do').innerHTML = FLANKE.map(([a, b], k) => (oel[k] ? `<ellipse cx="${a}" cy="${b + 6}" rx="${6 + oel[k] * 2}" ry="4" fill="#c98a1b"/>` : '')).join(''); if (oel.every(Boolean)) { stufe = 2; sag('In jedem Loch ein paar Tropfen. Noch einmal kurz drehen, damit sich der Film verteilt.', 'gut'); starter(); } } });
    takt(svg, (dt) => {
      if (vorbei()) return false; heiss = enge(heiss + (an ? dt / 9 : -dt / 5), 0, 1); at('#dh', { width: f1(heiss * 280), fill: heiss > .75 ? ROT : heiss > .5 ? GELB : GRUEN });
      if (heiss >= 1) { zu = true; an = false; f++; falsch('Zu lang! Der Anlasser ist kochend heiß. Er braucht eine Pause.'); } if (zu && heiss < .35) { zu = false; sag('Er ist wieder kühl genug.'); }
      if (an) { if (Math.random() < dt * 9) Ton.surr(); if (!stufe) { benzin = Math.max(0, benzin - dt / 8); if (Math.random() < dt * 6) Ton.pfff(); if (!benzin) { stufe = 1; an = false; unten(''); Ton.pling(); sag('Nur noch Luft. Tipp jetzt jedes Loch einmal an, dann kommen ein paar Tropfen Öl hinein. Sie dichten die Leisten für den ersten Start.', 'gut'); } } else if (stufe === 2) { dreht += dt; if (dreht > 1.2) return ende(f, 'Trocken und geölt. Jetzt hat er wieder Druck.'), false; } }
      $('#dn').innerHTML = an && !stufe ? FLANKE.map(([x, y], k) => wieder(7, (i) => { const z = (performance.now() / 420 + i / 7 + k * .3) % 1; return `<circle cx="${f1(x + (z - .1) * 46 + Math.sin(i * 9) * z * 14)}" cy="${f1(y - z * 26 + Math.cos(i * 7) * z * 18)}" r="${f1(4 + z * 12)}" fill="#dfe6df" opacity="${f1((1 - z) * .7 * Math.min(1, benzin * 1.6))}"/>`; })).join('') : ''; return true;
    });
  }

  // ---------- Geberscheibe anlernen: zwanzigmal bremsen in acht Sekunden ----------
  function bremstritte(o) {
    let n = 0, t = 0, tief = 0, f = 0, nadel = 0, fertig = false;
    const svg = rahmen('bremstritte', { titel: 'Geberscheibe anlernen', ...o, text: 'Schalt die Zündung ein. Danach hast du acht Sekunden, um zwanzigmal auf die Bremse zu treten. Dann vergisst das Steuergerät die alte Scheibe und lernt die neue.' },
      `${grundbild('#3a4442')}${disc(74, 92, 60, '#23292c')}${disc(74, 92, 54, '#101416')}${wieder(10, (i) => { const a = (-130 + i * 26) / 57.3, s = Math.sin(a), c = Math.cos(a); return L(`M${f1(74 + s * 50)} ${f1(92 - c * 50)}L${f1(74 + s * 42)} ${f1(92 - c * 42)}`, i > 8 ? ROT : '#fff', 2.4); })}${tx(74, 128, 'U/min', 13, '#9aa8a2')}<path id="bn" d="M72 100L73 50h2L76 100Z" fill="${GELB}"/>${disc(74, 92, 8, '#30383c')}${tx(74, 190, '', 34, HELL, 'middle', 'id="bz"')}${tx(74, 210, '', 16, HELL, 'middle', 'id="bs"')}
      <path d="M150 -10H330V230H150Z" fill="#2b3331"/><g id="bp">${L('M216 -10L224 92', '#59646a', 14)}${box(184, 86, 84, 62, 10, KOHLE)}${wieder(4, (i) => L(`M194 ${98 + i * 13}h64`, '#59646a', 4))}</g>`, reihe(taste('Zündung ein')));
    const mal = () => { at('#bp', { transform: `translate(0 ${f1(tief * 22)})` }); at('#bn', { transform: `rotate(${f1(-130 + nadel * 234)} 74 92)` }); zeig('bz', String(n)); zeig('bs', t > 0 ? `${komma(t, 1)} s` : 'von 20'); }; mal();
    $('#gk').onclick = () => { if (vorbei() || t > 0 || fertig) return; n = 0; t = 8; Ton.klick(); sag('Los! Tipp auf das Pedal.'); };
    finger(svg, { ab: ([x]) => { if (vorbei() || x < 150 || fertig) return; tief = 1; Ton.tack(.5); if (t <= 0) return sag('Die Zündung ist noch aus.'); n++; brumm(8); if (n >= 20) { fertig = true; t = 0; Ton.pling(); sag('Die Nadel vom Drehzahlmesser schwenkt einmal durch.', 'gut'); } } });
    takt(svg, (dt) => { if (vorbei()) return false; tief = Math.max(0, tief - dt * 7); if (t > 0) { t = Math.max(0, t - dt); if (!t) { f++; falsch(`Nur ${n}-mal. Die acht Sekunden sind um. Zündung aus und noch einmal.`); n = 0; } } if (fertig) { nadel += dt * 1.6; mal(); if (nadel >= 1) return nadel = 0, mal(), ende(f, 'Angelernt. Beim ersten Fahren prägt es sich die neue Scheibe ein.'), false; return true; } mal(); return true; });
  }

  // ---------- Zündkabel: jedes an seinen Platz ----------
  function kabelplatz(o) {
    const steckt = !!o.steckt, krank = steckt ? W.werte(o.j).kabel * 2 - 2 : -2, ort = [1, 0, 3, 2], LAGER = [[34, 202], [112, 202], [188, 202], [266, 202]], WEG = ['C88 170 98 196 98 244', 'C36 78 38 160 58 244', 'C212 170 202 196 202 244', 'C264 78 262 160 242 244']; // ort[Kabel] = Loch
    const wo = [0, 1, 2, 3].map((i) => (!steckt ? -1 : i === krank ? ort[i + 1] : i === krank + 1 ? ort[i - 1] : ort[i])), platz = steckt ? [0, 1, 2, 3] : [0, 1, 2, 3].sort(() => Math.random() - .5); let akt = -1, p = null, f = 0;
    const svg = rahmen('kabelplatz', { titel: 'Zündkabel anstecken', ...o, text: 'Jedes Kabel kommt von seiner Spule, der Name steht auf dem Stecker. L und T sind neben den Löchern ins Gehäuse geprägt. Zieh jeden Stecker mit dem Finger an seinen Platz.' }, `${kerzenseite()}${box(-40, 190, 380, 44, 0, '#39413f')}<g id="ks"></g>`, reihe(taste('Fertig')));
    const sitz = (i) => (i === akt && p ? p : wo[i] < 0 ? LAGER[platz[i]] : FLANKE[wo[i]]);
    const mal = () => { $('#ks').innerHTML = [0, 1, 2, 3].filter((i) => wo[i] >= 0 && i !== akt).map((i) => { const d = `M${FLANKE[wo[i]].slice(0, 2).join(' ')}${WEG[ort.indexOf(wo[i])]}`; return L(d, O, 7) + L(d, '#5a666b', 4.4); }).join('') + [0, 1, 2, 3].sort((a, b) => (a === akt) - (b === akt)).map((i) => { const [x, y] = sitz(i), fest = wo[i] >= 0 && i !== akt; return `${disc(x, y, fest ? 18 : 17, KOHLE)}${ring(x, y, 13, 1.6, '#59646a')}${tx(x, y + 6, KENN[i], 17, '#fff')}`; }).join(''); }; mal();
    finger(svg, { ab: (q) => { if (vorbei()) return; let b = 28; akt = -1; [0, 1, 2, 3].forEach((i) => { const [x, y] = sitz(i), a = Math.hypot(x - q[0], y - q[1]); if (a < b) { b = a; akt = i; } }); if (akt >= 0) { p = [q[0], q[1]]; Ton.plopp(); mal(); } }, zug: (q) => { if (akt < 0 || vorbei()) return; p = [q[0], q[1] - 14]; mal(); }, auf: () => {
      if (akt < 0 || vorbei()) return; const i = FLANKE.findIndex(([x, y]) => Math.hypot(x - p[0], y - p[1]) < 30), vorher = wo[akt]; if (i >= 0) { const drin = wo.indexOf(i); if (drin >= 0 && drin !== akt) wo[drin] = vorher; wo[akt] = i; Ton.klick(); brumm(15); } else wo[akt] = -1; akt = -1; p = null; mal();
    } });
    $('#gk').onclick = () => { if (vorbei()) return; if (wo.includes(-1)) return falsch('Es liegt noch ein Kabel daneben.'); if (wo.some((q, i) => q !== ort[i])) { f++; return falsch('So bekommt eine Kerze den Funken der anderen. Vergleich jeden Stecker mit dem Buchstaben neben dem Loch.'); } ende(f, 'L steckt unten, T steckt oben, an beiden Läufern.'); };
  }

  // ---------- Dichtleisten: kurze Feder drücken, lange Feder darunterschieben, bis sie einrastet ----------
  function dichtleisten(o) {
    let ecke = 0, weit = 0, druck = 0, zieht = false, f = 0, federt = 0, fertig = false; const X0 = 46, X1 = 254, Y0 = 84, ZIEL = 1;
    const svg = rahmen('dichtleisten', { titel: 'Dichtleisten einsetzen', ...o, text: 'Schnitt der Länge nach durch die Nut. Die Leiste und die kurze Feder liegen schon drin. Drück beide mit der Taste hinunter und schieb dann mit dem Finger die lange Feder von rechts darunter, bis sie einrastet.' },
      `${grundbild('#4d5654')}<g id="dl"></g>${tx(150, 30, '', 18, HELL, 'middle', 'id="de"')}`, reihe(taste('Hinunterdrücken')));
    const mal = () => {
      const t = druck * 15 + (fertig ? Math.sin(federt * 9) * 6 * Math.max(0, 1 - federt) : 0) - weit * 4, y = Y0 + t, end = X1 + 50 - weit * 204, h = 12 - druck * 6;
      $('#dl').innerHTML = `<path d="M-40 ${Y0 + 26}H${X0 - 6}V${Y0 + 90}H${X1 + 6}V${Y0 + 26}H340V240H-40Z" fill="${GUSS}" stroke="${O}" stroke-width="1.6"/><rect x="${X0 - 6}" y="${Y0 + 26}" width="${X1 - X0 + 12}" height="64" fill="#2a2f32"/>
        <path d="M${X0} ${Y0 + 88}Q${X0 + 40} ${f1(Y0 + 88 - h * 2.2)} ${X0 + 84} ${Y0 + 88}" fill="none" stroke="${O}" stroke-width="5.4"/><path d="M${X0} ${Y0 + 88}Q${X0 + 40} ${f1(Y0 + 88 - h * 2.2)} ${X0 + 84} ${Y0 + 88}" fill="none" stroke="#d9b45a" stroke-width="3"/>
        <g transform="translate(0 ${f1(y)})">${P(`M${X0} 6Q${X0} 0 ${X0 + 6} 0H${X1}V44H${X0 + 34}V60H${X0 + 22}V44H${X0}Z`, '#dfe5e7')}${L(`M${X1 - 34} 0L${X1} 44`, O, 1.6)}${L(`M${X0 + 8} 6H${X1 - 40}`, '#fff', 2.4, .8)}</g>
        <path d="M${f1(end)} ${Y0 + 84}q26 -${f1(9 + h * .7)} 52 0t52 0t52 0t52 0" fill="none" stroke="${O}" stroke-width="5.4"/><path d="M${f1(end)} ${Y0 + 84}q26 -${f1(9 + h * .7)} 52 0t52 0t52 0t52 0" fill="none" stroke="#c6ced1" stroke-width="3"/>${fertig || weit > .02 ? '' : `<path class="nz" d="M296 ${Y0 + 112}H262M272 ${Y0 + 104}l-11 8l11 8" fill="none" stroke="${GELB}" stroke-width="4"/>`}`;
      zeig('de', `Ecke ${ecke + 1} von 3`);
    }; mal();
    $('#gk').onclick = () => { if (vorbei() || fertig) return; druck = 1; Ton.klack(); sag('Jetzt die lange Feder hinein, bevor es dich wieder hinaufdrückt!'); };
    finger(svg, { ab: ([x, y]) => { zieht = x > X1 + 50 - weit * 204 - 34 && y > Y0 + 40; }, zug: (p, d) => { if (!zieht || vorbei() || fertig) return; if (d[0] < 0 && druck < .35) { zieht = false; Ton.nein(); return sag('Die kurze Feder steht im Weg. Erst wieder hinunterdrücken.', 'rot'); } weit = enge(weit - d[0] / 200, 0, ZIEL); if (weit >= ZIEL) { fertig = true; federt = 0; zieht = false; Ton.klick(); brumm(25); sag('Klick. Losgelassen federt die Leiste von selbst heraus.', 'gut'); } mal(); }, auf: () => { zieht = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (fertig) { druck = Math.max(0, druck - dt * 3); federt += dt; if (federt > 1.05) { if (ecke === 2) return mal(), ende(f, 'Alle drei federn. Mit Vaseline bleiben sie in ihrer Nut, bis das Gehäuse darübersitzt.'), false; ecke++; weit = 0; fertig = false; sag('Die nächste Ecke, genauso.'); } mal(); return true; }
      if (druck > 0) { druck = Math.max(0, druck - dt * .42); mal(); } return true;
    });
  }

  // ---------- Läufer einsetzen: Sein Zahnkranz muss im richtigen Zahn auf das feste Zahnrad ----------
  function phase(o) {
    const X = 150, Y = 122, S = .72, ZAHN = 360 / 51; let w = rnd(24, 96), h = 1, senkt = 0, f = 0;
    const svg = rahmen('phase', { titel: 'Läufer einsetzen', ...o, text: 'Von oben gesehen. Der Läufer sitzt nicht mittig, sondern ein Stück nach oben versetzt, zum gelben Pfeil. Mal Kreise, bis eine Spitze genau dorthin zeigt, und lass ihn dann hinunter.' },
      `${grundbild('#4d5654')}${P(umriss(X, Y, S, 13), GUSS)}${P(umriss(X, Y, S, 1), '#3a4246')}${W.festrad(X, Y, S)}<path d="M${X} 6l-8 13h16Z" fill="${GELB}" stroke="${O}" stroke-width="1.6"/><g id="pl"><g id="pr">${laeufer(S)}</g></g>`, reihe(taste('Hinunterlassen')));
    const mal = () => { at('#pl', { transform: `translate(${X} ${f1(Y - W.E * S - h * 5)}) scale(${f1(1 + h * .05)})`, opacity: h > .2 ? .9 : 1 }); at('#pr', { transform: `rotate(${f1(w)})` }); }; mal();
    const daneben = () => { const q = ((w % 120) + 180) % 120 - 60; return q; }, k = kreisen((d) => { if (senkt) return; w += d * .32; if (Math.random() < .07) Ton.knarz(); mal(); });
    finger(svg, { ab: k.ab, zug: (p) => { if (!vorbei()) k.zug(p); } }); $('#gk').onclick = () => { if (!vorbei() && !senkt) senkt = 1; };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!senkt) return true; h += (senkt > 0 ? -1 : 1) * dt * 2.6; const q = daneben(), passt = Math.abs(q) < 3.6;
      if (senkt > 0 && h <= (passt ? 0 : .45)) { h = passt ? 0 : .45; if (passt) { w -= q; Ton.klong(); brumm(30); mal(); return ende(f, 'Er greift und liegt satt auf. Alle drei Spitzen haben gleich viel Luft.'), false; } senkt = -1; f++; const r = Math.abs(q % ZAHN), neben = Math.min(r, ZAHN - r) < 1.8; falsch(neben ? 'Die Zähne greifen, aber falsch: Eine Spitze stößt am Gehäuse an, sobald man dreht. Weiter zum Pfeil.' : 'Zahn auf Zahn, er geht nicht hinunter.'); }
      if (senkt < 0 && h >= 1) { h = 1; senkt = 0; } mal(); return true;
    });
  }

  // ---------- Bevor die große Schraube herauskommt: Marke auf neun Uhr ----------
  function neunuhr(o) {
    let w = rnd(70, 290), f = 0, gesagt = false; // Winkel der Marke, 0 heißt neun Uhr
    const svg = rahmen('neunuhr', { titel: 'Marke auf neun Uhr', ...o, text: 'Die große Schraube ist gelockert, aber noch drin. Mal Kreise, bis die rote Marke der Geberscheibe genau links steht. Nur so bleiben dahinter Drucklager und Distanzring auf ihrem Sitz.' },
      `${grundbild('#4d5654')}${P('M46 -10H254V230H46Z', ALU)}${disc(150, 112, 92, '#7c878b')}<g id="nu"><g transform="translate(150 112) scale(1.75)">${W.geberbild()}</g></g>${P('M40 104H54V120H40L30 112Z', GELB)}${tx(20, 96, '9', 22, HELL)}${disc(150, 112, 26, '#c6ced1')}${P('M138 91H162L174 112L162 133H138L126 112Z', '#8b969b')}`, reihe(taste('Schraube herausdrehen')));
    const mal = () => at('#nu', { transform: `rotate(${f1(w)} 150 112)` }), k = kreisen((d) => { if (d < 0) { if (!gesagt && d < -2) { gesagt = true; sag('Nur rechts herum, so wie er läuft.'); } return; } w = (w + d * .55) % 360; if (Math.random() < .07) Ton.raste(); mal(); }); mal();
    finger(svg, { ab: k.ab, zug: (p) => { if (!vorbei()) k.zug(p); } });
    $('#gk').onclick = () => { if (vorbei()) return; const q = w > 180 ? w - 360 : w; if (Math.abs(q) <= 6) return ende(f, 'Genau links. Dahinter bleibt alles auf seinem Sitz.'); f++; falsch(q < 0 ? 'Die Marke steht noch nicht links. So rutscht das Drucklager von der Welle, sobald die Schraube herauskommt.' : 'Die Marke ist schon vorbei. Dreh noch einmal herum.'); };
  }

  Object.assign(Griff, { nadelzucken, dreikammern, kammerpuff, laufbahnblick, kerzenlesen, blitzkabel, dosierohm, duesenvakuum, laengsspiel, durchblasen, bremstritte, kabelplatz, dichtleisten, phase, neunuhr });

  // ---------- Welches Teil bekommt welches Spiel ----------
  const { eintreiben } = GRIFFTEILE, RUSS = ['#2b211a', '#3d2c1e', '#1d1814'], SCHLAMM = ['#1d1814', '#3a2a18', '#54402a'], rund = (x, y, r) => `M${x} ${y - r}A${r} ${r} 0 1 1 ${x - .1} ${y - r}Z`, z = (v) => Math.round(v * 10) / 10;
  const wisch = (feld, n, farbe, titel, text, gut, mehr) => ['wisch', { feld, n, farbe, titel, text, gut, ...mehr }], passen = (punkte, titel, text, gut, mehr) => ['passen', { punkte, titel, text, gut, ...mehr }], naht = (stil, pfad, titel, text, gut, mehr) => ['naht', { stil, pfad, titel, text, gut, ...mehr }];
  /** Eine Linie in Millimetern um die Wellenmitte, umgerechnet ins Bild der Stirnseite */
  const vorn = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => W.wo([+a, +b]).join(' ')), stift = [2, 8].map((i) => W.punkt(W.SPANN[i], 8));
  /** Die drei Nuten der Seitenleisten in einem Zug, auf der Werkbank rund um die Mitte des Läufers */
  const nuten = (() => { const p = (g) => [z(170 + 115.4 * Math.cos(g / 57.296)), z(262 + 115.4 * Math.sin(g / 57.296))].join(' '); return [-90, 30, 150].map((g, i) => `${i ? 'L' : 'M'}${p(g + 5)}A241 241 0 0 1 ${p(g + 115)}`).join(''); })(), ecken = [-90, 30, 150].map((g) => [z(170 + 115 * Math.cos(g / 57.296)), z(262 + 115 * Math.sin(g / 57.296))]);
  /** Rotoren der Ölpumpe auf der Werkbank: innen vier Zähne, außen fünf Taschen */
  const rotoren = () => { const welle = (n, r, h, x, w) => `M${Array.from({ length: 120 }, (_, i) => { const a = i * 3 / 57.296, q = r + h * Math.cos(n * a + w); return `${z(150 + x + q * Math.cos(a))} ${z(110 + q * Math.sin(a))}`; }).join('L')}Z`; return `${grundbild('#5a6a62')}${disc(150, 110, 96, ALU)}${disc(150, 110, 80, '#59646a')}${disc(150, 110, 78, STAHL)}${P(welle(5, 52, 9, 0, Math.PI), LOCH)}${P(welle(4, 43, 9, -8, 0), '#dfe5e7')}${disc(142, 110, 13, '#8b969b')}`; };
  const presse = (rein) => ['druck', { bild: 'presse', stueck: 'buchse', rein, titel: rein ? 'Neue Büchse einpressen' : 'Läuferlager auspressen', text: rein ? 'Die kleine Nase muss vor ihrer Kerbe im Läufer stehen. Drück die Büchse gerade hinein, bis sie bündig ist.' : 'Leg den Läufer mit der Seite vom Zahnkranz nach unten auf die Presse. Drück langsam, sonst reißt die Bohrung auf.', fest: 'Zu fest! Schief angesetzt frisst sie sich in den Läufer.', gut: rein ? 'Bündig, und das Ölloch steht frei.' : 'Heraus, und die Bohrung ist glatt geblieben.' }];
  const falle = (x, y) => ({ tun: [wisch([x, y, 26, 0, .8], 24, ['#6b5a3c', '#8a4b26', '#4a4038'], 'Schloss reinigen', 'Altes Fett, Staub und Rost kleben die Falle fest. Wisch alles heraus.', 'Sauber. Die Falle bewegt sich schon.'), naht('oel', `M${x - 16} ${y}H${x + 16}`, 'Falle fetten', 'Ein dünner Streifen Fett genügt. Zu viel sammelt nur wieder Staub.', 'Sie schnappt zu und springt frei zurück.', { vb: `${x - 75} ${y - 55} 150 110` })] });
  const seilzug = (pfad, welches) => ({ statt: naht('draht', pfad, 'Seil verlegen', `Führ das Seil vom Öffner bis zum ${welches} Schloss, am Blech entlang und ohne Knick. In einem engen Bogen reibt es sich wieder durch.`, 'Eingehängt. Beide Schlösser gehen im selben Moment auf.') });

  window.WANKELPLAN = {
    // Zündung und Luft
    'motor.loecher': { tun: ['durchblasen', {}] }, 'motor.zkabel': { statt: ['kabelplatz', {}], tun: ['kabelplatz', { steckt: 1 }] },
    'motor.kwsensor': { tun: wisch([44, 336, 19], 20, ['#3b3f42', '#5a4a3c', '#23282b'], 'Eisenstaub abwischen', 'In der Spitze steckt ein Magnet, darum hängt der Staub so fest. Wisch ihn rundherum ab.', 'Blank. Jetzt sieht er wieder jeden Zahn.') },
    'motor.ssv': { tun: wisch([138, 148, 92, 0, .14], 32, RUSS, 'Klappen und Welle reinigen', 'Der Ruß klebt die Welle in ihren Lagern fest. Wisch sie von einem Ende bis zum anderen sauber.', 'Sie dreht sich wieder mit einem Finger.') },
    'motor.drossel': { tun: wisch([157, 88, 22], 32, RUSS, 'Drosselklappe reinigen', 'Der Ölkohlerand hält die Klappe einen Hauch offen. Wisch alles weg, danach wird sie neu angelernt.', 'Blitzblank. Die Klappe schließt wieder satt.') },
    'motor.saugrohr': { tun: wisch([157, 82, 106, 0, .13], 36, ['#54402a', '#7f6a52', '#2b211a'], 'Alte Dichtung abkratzen', 'Sechs Kanäle münden in diesen Flansch. Er muss rundum blank sein, dann hält die neue Dichtung.', 'Blank. Die neue Dichtung liegt in ihrer Nut.') },
    'motor.lmm': { tun: wisch([109, 366, 22], 26, ['#5f5546', '#7a705e'], 'Hitzdraht spülen', 'Sprüh von allen Seiten auf den Draht, aber komm nie in den roten Kreis. Der Draht ist dünner als ein Haar.', 'Sauber, ohne ihn zu berühren.', { tabu: 34 }) },
    'motor.luftfilter': { vor: wisch([44, 369, 42, 0, .5], 26, ['#8a7a5a', '#6b5a3c', '#4a5a34'], 'Filterkasten auswischen', 'Laub und Sand liegen noch im Kasten. Was hier bleibt, saugt der Motor an.', 'Sauber. Der neue Filter liegt rundum an.', { ohne: 1 }) },
    // Öl und Abgas
    'oel.wanne': { tun: wisch([158, 247, 92, 0, .96], 56, [...SCHLAMM, '#6f7a80'], 'Wanne und Dichtfläche säubern', 'Unten liegt der Schlamm, am Rand klebt die alte Dichtmasse. Beides muss restlos weg, denn eine Dichtung gibt es hier nicht.', 'Der Rand ist blank, und das Sieb ist frei.'),
      statt: [naht('dicht', 'M150 160H236Q246 160 246 170V322Q246 332 236 332H82Q72 332 72 322V170Q72 160 82 160H144', 'Dichtmasse auftragen', 'Zieh eine Raupe von 3 bis 6 mm, innen an den Schraubenlöchern vorbei. Sie ist hier die ganze Dichtung. Beginn am gelben Punkt.', 'Rundherum gleich dick. Jetzt hast du fünf Minuten, bis die Wanne sitzen muss.'), passen([[62, 150], [256, 342]], 'Ölwanne ansetzen', 'Gerade hinaufführen und ruhig halten, bis die Löcher fluchten. Wer schiebt, verschmiert die Dichtmasse.', 'Sitzt. Kein Schieben, kein Schmieren.', { leicht: 1 })] },
    'oel.flansch': { tun: wisch([214, 70, 28, 12], 26, ['#1b1f21', ...SCHLAMM], 'Filterflansch reinigen', 'Wisch die Dichtfläche rundherum ab und fühl mit dem Finger nach, ob noch etwas klebt.', 'Blankes Metall, kein Gummi mehr.') },
    'oel.filter': { vor: naht('oel', rund(214, 70, 27), 'Dichtung vom neuen Filter einölen', 'Mit dem Finger frisches Öl auf den Gummiring streichen, rundherum. Trocken verdreht er sich beim Anziehen und reißt.', 'Rundherum benetzt. Angezogen wird er nur handfest und ein Stück weiter.', { vb: '114 0 200 140' }) },
    'abgas.flex': { raus: [naht('stahl', 'M79 252V291', 'Vorn durchtrennen', 'Führ die Trennscheibe gerade von oben nach unten.', 'Gerader Schnitt.', { vb: '20 196 180 150', schnell: 'Langsamer, die Scheibe klemmt!', duenn: 'Schräg geschnitten. Das macht das Schweißen schwerer.' }), naht('stahl', 'M148 252V291', 'Hinten durchtrennen', 'Und jetzt hinten, genauso gerade.', 'Raus damit.', { vb: '60 196 180 150', schnell: 'Langsamer, die Scheibe klemmt!', duenn: 'Schräg geschnitten.' })], nach: ['schweiss', { titel: 'Flexrohr einschweißen' }] },
    'abgas.schild': { tun: passen([[42, 138], [122, 142], [46, 230], [126, 230]], 'Blech festhalten', 'Halt es ruhig, bis alle vier Löcher über den Gewinden stehen. Unter jede Schraube kommt eine breite Scheibe, denn der Rand vom Loch ist weggerostet.', 'Es klappert nichts mehr.') },
    // Vorn am Motor
    'riemen.daempfer': { raus: ['neunuhr', {}] },
    'wstirn.geberrad': { tun: ['bremstritte', {}] }, 'wstirn.simmer': { statt: eintreiben }, 'wstirn.distanz': { nach: (j, c, neu) => (neu ? ['laengsspiel', {}] : null) },
    'wstirn.dosier': { statt: passen([[78, -20], [122, 16]].map(W.wo), 'Dosierölpumpe ansetzen', 'Hinten schaut ein flacher Zapfen heraus. Er muss in den Schlitz der Antriebswelle rutschen. Drück nicht, dreh ein wenig.', 'Der Zapfen greift, und sie liegt flach an.'), tun: wisch([305, 275, 17], 18, ['#5f9a7a', '#8fb79a', '#3f6f57'], 'Kontakte reinigen', 'Grüne Krusten auf den Stiften, darunter steht Wasser. Wisch, bis das Metall glänzt.', 'Alle Stifte glänzen, und die Dichtung sitzt rundum.') },
    'wstirn.leitung': { statt: ['folge', { titel: 'Dosierölleitungen anschließen', text: 'Vier Leitungen, acht Hohlschrauben, und an jeder liegt oben und unten ein dünner Ring. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Voll Öl und dicht. Die Dichtleisten bekommen ab der ersten Umdrehung, was sie brauchen.', stelle: [60, 0],
      schritte: ['Leitungen nach Läufer und Platz beschriften', 'Mit einer Spritze voll Öl füllen', 'Neue Dichtringe auf jede Hohlschraube', 'Alle acht von Hand ansetzen', 'Mit Gefühl festziehen, sie sind hohl'], nein: ['', 'Beschrifte sie zuerst. Voll Öl sieht eine aus wie die andere.', 'Zuerst das Öl. Die Pumpe fördert nur Tropfen, sie braucht lang, bis eine leere Leitung voll ist.', 'Ohne neue Ringe schwitzt es hier in einer Woche wieder.', 'Erst alle ansetzen, dann festziehen. Sonst passt die letzte nicht mehr.'] }] },
    'wstirn.deckel': { vor: naht('dicht', vorn('M-20 -52Q34 -51 50 -28L93 -21Q99 -20 99 -14L99 44Q99 51 91 53L67 60L67 121L-83 121L-83 56Q-83 45 -72 38Q-62 30 -62 8Q-61 -45 -28 -51'), 'Stirndeckel abdichten', 'Eine dünne Raupe rundherum, an den Schraubenlöchern innen vorbei. In fünf Minuten muss er sitzen. Beginn am gelben Punkt.', 'Lückenlos.', { ohne: 1 }) },
    'wstirn.kette': { statt: passen([[0, 0], [-50, 82]].map(W.wo), 'Kette mit beiden Rädern auflegen', 'Die Räder stecken schon in der Kette. Schieb alles zusammen gerade auf die Welle und auf den Zapfen der Pumpe.', 'Beide Räder sitzen, und die Kette liegt gerade.') },
    'wstirn.pumpe': { vor: naht('oel', rund(150, 110, 60), 'Rotoren einölen', 'Trocken saugt die Pumpe beim ersten Start nichts an. Streich beide Rotoren rundherum mit frischem Öl ein.', 'Der Film dichtet die Spalte. So baut sie sofort Druck auf.', { bild: rotoren, vb: '0 0 300 220' }) },
    'kupplung.schwung': { raus: ['druck', { bild: 'abzieher', titel: 'Schwungrad vom Kegel ziehen', text: 'Die Mutter ist herunten, aber der Kegel klemmt. Spann den Abzieher an und dreh die Spindel mit Gefühl.', fest: 'Zu fest! So reißen die Gewinde im Schwungrad aus.', taste: 'Spindel drehen', gut: 'Es springt mit einem Knall vom Kegel.' }] },
    // Motor auf dem Ständer
    'wankel.laeufer1': { statt: ['phase', {}] }, 'wankel.laeufer2': { statt: passen([W.ort(stellung(W.DREH[2]).m, ...W.G, -1).map(z)], 'Läufer auf den Exzenter setzen', 'Die Büchse im Läufer ist geölt. Halt ihn gerade und ruhig, sonst verkantet er auf dem Exzenter und zerkratzt sie.', 'Er gleitet hinunter und dreht sich mit einem Finger.', { ruhig: 1 }) },
    'wankel.welle': { statt: passen([W.G.slice(0, 2)], 'Exzenterwelle einsetzen', 'Sie ist schwer und muss von oben durch das vordere Lager. Halt sie genau senkrecht, denn die Lagerschale ist weich.', 'Sie steht. Der vordere Exzenter sitzt im Läufer.', { ruhig: 1 }) },
    'wankel.lauf1': { statt: passen(stift, 'Laufbahn aufsetzen', 'Zwei Passhülsen geben die Lage vor. Führ das Gehäuse gerade über den Läufer, ohne an seinen Spitzen zu streifen.', 'Es liegt rundum auf, und kein Ring ist eingeklemmt.') },
    'wankel.lauf2': { statt: passen(stift, 'Laufbahn aufsetzen', 'Wieder zwei Passhülsen. Achte auf die Gummiringe: Einer, der aus seiner Nut schaut, ist beim Anziehen abgequetscht.', 'Es liegt rundum auf.') },
    'wankel.mitte': { vor: wisch([...W.G.slice(0, 2), 92, 46, 1.2], 44, ['#6f7a80', '#54402a', '#8a7a62'], 'Flächen säubern', 'Reste von Gummi und Kalk halten die Fuge offen. Wisch die ganze Fläche ab.', 'Blank. Unter dem Lineal ist kein Licht zu sehen.', { ohne: 1 }), statt: passen(stift, 'Mittelteil auflegen', 'Dafür braucht man vier Hände: Jemand hebt die Welle drei Zentimeter an, und du fädelst das Mittelteil über den hinteren Exzenter.', 'Es ist über den Exzenter gerutscht und liegt auf.') },
    'wankel.hinten': { statt: passen([W.G.slice(0, 2), stift[0]], 'Hinteres Seitenteil auflegen', 'Das feste Zahnrad sitzt schon darin. Es muss in den Zahnkranz vom Läufer greifen, und keine Dichtleiste darf unter die Kante kommen.', 'Die Zähne greifen, und es liegt satt auf.', { ruhig: 1 }) },
    'wankel.ringe': { statt: naht('riemen', W.rand(5), 'Gummiringe einlegen', 'Zwei an jeder Fuge, mit etwas Vaseline, nie mit Öl oder Fett: Davon quellen sie auf. Drück den Ring rundherum in seine Nut und verdreh ihn nicht.', 'Er liegt überall in seiner Nut.') },
    // Läufer auf der Werkbank
    'laeufer.lager': { raus: presse(), statt: presse(1) }, 'laeufer.leisten': { statt: ['dichtleisten', {}] },
    'laeufer.oelringe': { statt: ['gleich', { bild: 'ring', tasten: ['Links drücken', 'Rechts drücken'], titel: 'Ölringe eindrücken', text: 'Darunter liegt die Wellenfeder, die Farbe zeigt nach oben. Drück abwechselnd links und rechts, damit der Ring gerade in seine Nut gleitet und das Gummi nicht einreißt.', gut: 'Er sitzt gerade und federt rundherum zurück.' }] },
    'laeufer.seiten': { tun: wisch([170, 262, 120, 88], 48, ['#1b1f21', '#2b211a', '#3a3632'], 'Nuten auskratzen', 'Die Ölkohle ist hart wie Stein. Kratz sie aus allen drei Nuten, sonst klemmt auch die neue Leiste.', 'Blank bis zum Grund.'), statt: naht('oel', nuten, 'Seitenleisten einlegen', 'Streich Vaseline in die Nuten, dann bleiben Leisten und Federn beim Umdrehen liegen. Alle drei in einem Zug, Beginn am gelben Punkt.', 'Drei Leisten, und jede federt.') },
    'laeufer.ecken': { statt: passen(ecken, 'Eckdichtungen einsetzen', 'Feder hinein, Bolzen darauf. Sein Schlitz muss genau in der Flucht der Nut stehen, sonst geht die Dichtleiste nicht hinein.', 'Alle drei Schlitze stehen in der Flucht.', { leicht: 1 }) },
    // Kühlung und hintere Tür
    'fluegel.schlosso': falle(262, 82), 'fluegel.schlossu': falle(268, 348), 'fluegel.zugo': seilzug('M269 198Q246 170 262 96', 'oberen'), 'fluegel.zugu': seilzug('M269 226Q240 270 268 338', 'unteren'),
    'fluegel.gurt': { statt: ['folge', { titel: 'Gurtrolle einbauen', text: 'In der Rolle steckt eine kleine Sprengladung, die den Gurt beim Unfall strafft. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Er rollt sauber auf und sperrt, wenn man ruckartig zieht.',
      schritte: ['Zündung aus, Batterie abklemmen, warten', 'Rolle gerade ansetzen und festschrauben', 'Stecker vom Gurtstraffer einrasten', 'Batterie anklemmen', 'Gurt langsam ausziehen, dann ruckartig prüfen'], nein: ['', 'Mit Strom auf der Leitung greift hier niemand hin.', 'Erst muss die Rolle fest sitzen.', 'Der Stecker gehört an die stromlose Leitung.', 'Noch hängt die Rolle nicht ganz am Auto.'] }] },
  };
})();
