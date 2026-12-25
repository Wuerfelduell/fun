/* Handspiele für den Motor mit Zahnrädern (raeder.js, raederfaelle.js).
   Prüfungen: mitlauf (mit der Lampe schauen, was sich dreht), pumpenblick (Wasserpumpe unter Druck), knister (Öltropfen auf heißem Blech), rissfarbe (Zylinderkopf mit Farbe prüfen).
   Arbeiten: linksgewinde (Schraube vom Freilauf), kurbelhalter (Halter in die drei Löcher der Kurbelwelle), rohrbruecke (Loch aus dem Rohr schneiden, Schlauch dazwischen).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, halten, finger, kreisen, rahmen, vorbei, schluss, tx, taste, at, grundbild, balken, fort } = Griff, { box, disc, ring, P, L, rays } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, LOCH, rnd, f1, zeig, wahl, waehlt, falsch } = Griff.helfer, ALU = 'url(#mAlu)', GUSS = 'url(#mGuss)', GRUND = '#4d5654', GUMMI = '#262b2e', ROSA = '#e08fb4';
  const ende = (f, t) => schluss(Math.min(3, f), t), nah = (p, x, y, r) => Math.hypot(p[0] - x, p[1] - y) < r, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  // ---------- Prüfung: Was dreht sich mit? ----------
  function mitlauf(o) {
    const steht = Raeder.werte(o.j).gummi, art = steht || 'gut', ZIEL = { lima: [90, 92, 44, 88], klima: [214, 138, 36, 76] }, da = { lima: 0, klima: 0 }; let p = [150, 60], an = false, t = 0, f = 0;
    const fluegel = (r, n, farbe) => wieder(n, (i) => `<path transform="rotate(${i * 360 / n})" d="M-3 ${-r * .3}L-6 ${-r * .86}H7L4 ${-r * .3}Z" fill="${farbe}" stroke="${O}" stroke-width="1.400"/>`), wisch = (r) => `${ring(0, 0, r * .78, r * .16, '#8f9a9e')}${ring(0, 0, r * .56, r * .2, '#aab4b8')}${ring(0, 0, r * .36, r * .12, '#8f9a9e')}`;
    const lima = `${disc(0, 0, 44, ALU)}${disc(0, 0, 35, NACHT)}<g id="ml">${steht === 'lima' ? fluegel(38, 11, '#aab4b8') : wisch(38)}</g>${disc(0, 0, 9, STAHL)}`, klima = `${box(-40, -38, 80, 76, 14, ALU)}${disc(0, 0, 28, NACHT)}<g id="mk">${steht === 'klima' ? fluegel(26, 3, '#aab4b8') : wisch(26)}</g>${disc(0, 0, 7, STAHL)}`;
    const bild = `<rect x="-40" width="440" height="400" fill="#5d686c"/>${P('M-40 40H22L40 220H-40Z', '#7c878b')}${P('M130 -10H340V60H262L240 84H150Z', '#8b969b')}${L('M-40 196H340', '#3f484c', 26)}<g transform="translate(90 92)">${lima}</g><g transform="translate(214 138)">${klima}</g>${L('M40 206L128 178', O, 15)}${L('M40 206L128 178', '#9aa5aa', 11)}`;
    const svg = rahmen('mitlauf', { neu: 1, ...o, text: 'Der Motor läuft. Leuchte in den Spalt zwischen Kühler und Motor und bleib auf jedem Teil, bis du es klar erkennst.' },
      `<defs><radialGradient id="mlg"><stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="mlm"><rect x="-40" y="-40" width="440" height="440" fill="#1e1e1e"/><circle id="mlk" r="52" fill="url(#mlg)"/></mask></defs><rect x="-40" width="440" height="400" fill="#0d1112"/><g mask="url(#mlm)"><g id="mw">${bild}</g></g>${tx(90, 158, 'Lichtmaschine', 14, HELL)}${tx(214, 196, 'Kompressor', 14, HELL)}<path id="hl" d="M46 164H134" stroke="${GELB}" stroke-width="3" stroke-dasharray="0 200"/><path id="hk" d="M176 202H252" stroke="${GELB}" stroke-width="3" stroke-dasharray="0 200"/>`,
      `${wahl([['lima', 'Lima steht'], ['klima', 'Kompressor steht']])}${wahl([['gut', 'Beide drehen mit']])}`);
    const lampe = () => at('#mlk', { cx: f1(p[0]), cy: f1(p[1] - 26), opacity: an ? 1 : .35 }); lampe();
    finger(svg, { ab: (q) => { an = !vorbei(); p = q; lampe(); }, zug: (q) => { p = q; lampe(); }, auf: () => { an = false; lampe(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; if (Math.random() < dt * 9) Ton.tack(.12); at('#mw', { transform: `translate(${f1(Math.sin(t * 61) * 1.1)} ${f1(Math.cos(t * 53) * .9)})` });
      if (steht !== 'lima') at('#ml', { transform: `rotate(${f1(t * 1400 % 360)})` }); if (steht !== 'klima') at('#mk', { transform: `rotate(${f1(t * 1100 % 360)})` });
      for (const [k, [x, y, r, lang]] of Object.entries(ZIEL)) if (an && da[k] < 1 && nah([p[0], p[1] - 26], x, y, r)) { da[k] = Math.min(1, da[k] + dt * 1.1); at(k === 'lima' ? '#hl' : '#hk', { 'stroke-dasharray': `${f1(da[k] * lang)} 200` }); if (da[k] === 1) Ton.raste(); }
      return true;
    });
    waehlt((r) => {
      if (vorbei()) return; if (da.lima < 1 || da.klima < 1) return falsch('Du hast noch nicht beide angeleuchtet.');
      if (r === art) return ende(f, { lima: 'Das Lüfterrad der Lichtmaschine rührt sich nicht. Sie wird gar nicht angetrieben.', klima: 'Die Nabe vom Kompressor rührt sich nicht. Er wird gar nicht angetrieben.', gut: 'Beide drehen so schnell, dass die Flügel verschwimmen.' }[art]);
      f++; falsch('Schau genau: Wo siehst du einzelne Flügel, und wo verschwimmt alles?');
    });
  }

  // ---------- Prüfung: Wasserpumpe unter Druck ----------
  function pumpenblick(o) {
    const leck = !!Raeder.werte(o.j).leck, X = 112, Y = 116; let bar = 0, zeit = 0, f = 0, warn = 0, tropfen = [], naechster = .5;
    const svg = rahmen('pumpenblick', { neu: 1, ...o, text: 'Halt „Pumpen“, bis die Nadel zwischen 1,2 und 1,5 bar steht. Dann schau hinter das Zahnrad.' },
      `${grundbild(GRUND)}${box(18, 24, 190, 184, 26, ALU)}${disc(X, Y, 80, '#39434a')}${disc(X, Y, 62, '#aab4b8')}${ring(X, Y, 50, 2, 'rgba(0,0,0,.25)')}${rays(X, Y, 3, () => `${`<circle cy="-54" r="6" fill="#dfe5e7" stroke="${O}" stroke-width="1.500"/>`}`)}${L(`M${X - 50} ${Y + 40}q14 14 34 20M${X + 20} ${Y - 58}q22 6 34 20`, '#7a5a24', 7, .6)}${disc(X, Y, 25, '#59646a')}${ring(X, Y, 21, 4, GUMMI)}${disc(X, Y, 15, STAHL)}<g id="tr"></g><g id="uh"></g>`, taste('Pumpen'));
    const uhr = () => { const w = -130 + Math.min(2, bar) * 130; $('#uh').innerHTML = `${disc(254, 86, 38, HELL)}${L(`M${f1(254 + 30 * Math.sin((-130 + 1.2 * 130) / 57.3))} ${f1(86 - 30 * Math.cos((-130 + 1.2 * 130) / 57.3))}A30 30 0 0 1 ${f1(254 + 30 * Math.sin((-130 + 1.5 * 130) / 57.3))} ${f1(86 - 30 * Math.cos((-130 + 1.5 * 130) / 57.3))}`, GRUEN, 6)}<g transform="rotate(${f1(w)} 254 86)">${L('M254 92V60', ROT, 3.400)}</g>${disc(254, 86, 4, NACHT, 0)}${tx(254, 112, `${bar.toFixed(1).replace('.', ',')} bar`, 14, O)}`; };
    const mal = () => { uhr(); $('#tr').innerHTML = tropfen.map((q) => `<path d="M${f1(q.x)} ${f1(q.y - q.r * 1.7)}q${f1(q.r)} ${f1(q.r * 1.3)} ${f1(q.r)} ${f1(q.r * 1.9)}a${f1(q.r)} ${f1(q.r)} 0 0 1 ${f1(-2 * q.r)} 0q0 ${f1(-q.r * .6)} ${f1(q.r)} ${f1(-q.r * 1.9)}z" fill="${ROSA}" stroke="#8a4d66" stroke-width="1"/>`).join(''); }; mal();
    // Neben der Taste steht die Antwort, darum erst nach dem Pumpen zeigen
    $('#gk').insertAdjacentHTML('afterend', wahl([['nass', 'Es kommt Wasser'], ['gut', 'Alles trocken']])); let halt = false;
    halten($('#gk'), () => { halt = !vorbei(); }, () => { halt = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false;
      if (halt) { bar += dt * .55; if (bar > 1.7) { bar = 1.1; halt = false; f++; Ton.brzz(); falsch('Zu viel! So reißt der Kühler. Du lässt wieder Druck ab.'); } else if (Math.random() < dt * 6) Ton.pfeif(300 + bar * 200, .05, .04); } else bar = Math.max(0, bar - dt * (leck ? .05 : .004));
      if (bar > 1.15) { zeit += dt; if (leck && (naechster -= dt) < 0) { naechster = .75; tropfen.push({ x: X + rnd(-15, 15), y: Y + 17, r: 2, v: 0 }); Ton.tack(.25); } }
      tropfen = tropfen.map((q) => (q.r < 5.5 ? { ...q, r: q.r + dt * 7 } : { ...q, v: q.v + dt * 120, y: q.y + q.v * dt })).filter((q) => q.y < 206); mal(); return true;
    });
    waehlt((r) => {
      if (vorbei()) return; if (zeit < 2.2) { if (warn++) f++; return falsch(bar < 1.15 ? 'Ohne Druck zeigt sich nichts. Pump zuerst auf 1,2 bis 1,5 bar.' : 'Gib dem Wasser ein paar Sekunden Zeit.'); }
      if ((r === 'nass') === leck) return ende(f, leck ? 'Bei jedem Druck perlt es rosa an der Welle heraus. Der Dichtring ist hinüber.' : 'Kein Tropfen, auch nach einer Weile. Hier kommt nichts durch.');
      f++; falsch(leck ? 'Schau auf die Welle in der Mitte. Was perlt da?' : 'Was da braun glänzt, ist Motoröl. Das gehört dorthin.');
    });
  }

  // ---------- Prüfung: Öltropfen auf heißem Blech ----------
  function knister(o) {
    const nass = !!PROBEN.knister.mess(o.j), X = 150, Y = 150; let grad = 24, heizt = false, t = 0, gesehen = 0, f = 0, funken = [], flecken = [], rauch = [];
    const svg = rahmen('knister', { neu: 1, ...o, text: 'Heiz das Blech auf 120 bis 170 Grad. Dann tipp darauf, dort fällt ein Tropfen Öl hin.' },
      `${grundbild('#3f484c')}<ellipse cx="150" cy="${Y + 12}" rx="122" ry="44" fill="#1d2427"/><ellipse id="bl" cx="150" cy="${Y}" rx="122" ry="44" fill="#8b969b" stroke="${O}" stroke-width="2.500"/><ellipse cx="150" cy="${Y - 3}" rx="106" ry="35" fill="none" stroke="#fff" stroke-width="1.500" opacity=".25"/><g id="kf"></g><g id="kr"></g><g id="ks"></g>${box(196, 30, 88, 34, 7, '#182022')}<text id="kg" x="240" y="54" text-anchor="middle" font-size="20" font-family="Barlow Condensed" font-weight="600" fill="${HELL}"></text>${tx(24, 52, 'Heißluft', 14, '#c6ced1', 'start')}<g id="kh" opacity=".25">${wieder(3, (i) => L(`M${40 + i * 22} 66q8 14 0 26t0 26`, '#ee8a3c', 4))}</g>`, taste('Heizen'));
    $('#gk').insertAdjacentHTML('afterend', wahl([['nass', 'Es knistert'], ['gut', 'Raucht nur']]));
    const mal = () => {
      at('#bl', { fill: grad > 200 ? '#a98a7a' : '#8b969b' }); zeig('kg', `${Math.round(grad)} °C`, grad > 170 ? ROT : grad >= 120 ? GRUEN : HELL); at('#kh', { opacity: heizt ? .9 : .25 });
      $('#kf').innerHTML = flecken.map((q) => `<ellipse cx="${f1(q.x)}" cy="${f1(q.y)}" rx="${f1(q.r)}" ry="${f1(q.r * .4)}" fill="${nass ? '#8a6a3c' : '#5a3a14'}" opacity="${f1(Math.max(.25, 1 - q.t / 5))}"/>${q.heiss && nass && q.t < 2.2 ? wieder(5, (i) => `<circle cx="${f1(q.x + Math.sin(i * 2.1 + q.t * 9) * q.r * .7)}" cy="${f1(q.y + Math.cos(i * 1.7 + q.t * 7) * q.r * .25)}" r="${f1(1.4 + (i + q.t * 6) % 2)}" fill="#f1e4c4" stroke="#6b4a1a" stroke-width=".800"/>`) : ''}`).join('');
      $('#kr').innerHTML = rauch.map((q) => `<circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="${f1(4 + q.t * 9)}" fill="#dfe5e7" opacity="${f1(Math.max(0, .34 - q.t * .2))}"/>`).join(''); $('#ks').innerHTML = funken.map((q) => `<circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="2.200" fill="#d9b26a" stroke="#6b4a1a" stroke-width=".800"/>`).join('');
    }; mal();
    halten($('#gk'), () => { heizt = !vorbei(); }, () => { heizt = false; });
    finger(svg, { ab: (q) => { if (vorbei() || Math.hypot((q[0] - 150) / 116, (q[1] - Y) / 42) > 1) return; const heiss = grad >= 108; flecken.push({ x: q[0], y: q[1], r: 9, t: 0, heiss, da: 0 }); if (flecken.length > 4) flecken.shift(); Ton.blubb(); if (!heiss) falsch('Der Tropfen liegt nur da. Das Blech ist zu kalt, Wasser verdampft erst über 100 Grad.'); }, zug() {}, auf() {} });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; grad = heizt ? Math.min(260, grad + dt * 62) : Math.max(24, grad - dt * 7);
      flecken.forEach((q) => { q.t += dt; q.r = Math.min(17, q.r + dt * 8); if (!q.heiss || q.t > 2.4) return; q.da += dt; if (q.da > .5) gesehen = Math.max(gesehen, 1); if (Math.random() < dt * 5) rauch.push({ x: q.x + rnd(-8, 8), y: q.y - 4, t: 0 }); if (nass && Math.random() < dt * 16) { Ton.tack(.5 + Math.random() * .4); funken.push({ x: q.x, y: q.y, vx: rnd(-60, 60), vy: rnd(-130, -50) }); } });
      funken = funken.map((q) => ({ ...q, x: q.x + q.vx * dt, y: q.y + q.vy * dt, vy: q.vy + 380 * dt })).filter((q) => q.y < Y + 40); rauch = rauch.map((q) => ({ ...q, y: q.y - dt * 26, t: q.t + dt })).filter((q) => q.t < 1.7); mal(); return true;
    });
    waehlt((r) => {
      if (vorbei()) return; if (!gesehen) return falsch('Noch lag kein Tropfen auf einem heißen Blech.');
      if ((r === 'nass') === nass) return ende(f, nass ? 'Es spritzt wie Speck in der Pfanne. Da ist Wasser im Öl.' : 'Ein wenig Rauch, sonst Ruhe. Im Öl ist kein Wasser.');
      f++; falsch(nass ? 'Schau und hör noch einmal hin, während der Tropfen frisch ist.' : 'Rauch ist normal, das ist nur heißes Öl. Hat etwas gespritzt?');
    });
  }

  // ---------- Prüfung: Risse mit Farbe suchen ----------
  function rissfarbe(o) {
    const riss = !!PROBEN.rissfarbe.mess(o.j), X = 150, Y = 122, W = 116, H = 78, N = []; for (let y = Y - H + 13; y < Y + H; y += 21) for (let x = X - W + 13; x < X + W; x += 21) if (Math.hypot((x - X) / W, (y - Y) / H) < 1) N.push({ x, y, s: 0 });
    // Schritte: 0 rot sprühen, 1 warten, 2 abwischen, 3 weiß sprühen, 4 schauen
    let schritt = 0, f = 0, blut = 0, warn = 0, grund = ''; const FARBE = ['#c23a2d', '', '#d7c3bd', '#f4f5f0'], LINIE = 'M122 116l6 2l1 6l6 1l2 6l6 3';
    const svg = rahmen('rissfarbe', { neu: 1, ...o, text: 'Fahr mit dem Finger über die ganze Fläche und sprüh sie rot ein.' },
      `${grundbild(GRUND)}${box(12, 26, 276, 190, 10, ALU)}<defs><clipPath id="rc"><ellipse cx="${X}" cy="${Y}" rx="${W}" ry="${H}"/></clipPath></defs><ellipse cx="${X}" cy="${Y}" rx="${W}" ry="${H}" fill="#aab4b8" stroke="${O}" stroke-width="2.500"/><g clip-path="url(#rc)" id="rf"></g>${disc(90, 106, 35, '#7c878b')}${ring(90, 106, 30, 3, 'rgba(0,0,0,.3)')}${disc(90, 106, 6, '#59646a')}${disc(209, 106, 38, '#8f9a9e')}${ring(209, 106, 33, 3, 'rgba(0,0,0,.3)')}${disc(209, 106, 6, '#59646a')}${disc(151, 138, 9, LOCH)}${disc(151, 178, 5, LOCH)}<g id="rl"></g>${balken}`,
      `<div class="gangwahl" id="rw" style="visibility:hidden"></div>`);
    const mal = () => { $('#rf').innerHTML = (grund ? `<rect x="20" y="30" width="260" height="184" fill="${grund}"/>` : '') + N.map((q) => (q.s ? `<circle cx="${q.x}" cy="${q.y}" r="16.500" fill="${FARBE[q.s - 1]}"/>` : '')).join(''); $('#rl').innerHTML = blut ? L(LINIE, '#e26a58', 3 + blut * 5, f1(blut * .3)) + L(LINIE, '#c23a2d', 1.4 + blut * 2.2, f1(blut)) : ''; };
    const stufe = (n) => {
      schritt = n; grund = FARBE[{ 1: 0, 2: 0, 3: 2, 4: 3 }[n]]; fort(0); mal(); $('#gt').className = 'gt leise'; $('#gt').textContent = ['', 'Die Farbe kriecht jetzt in jeden Spalt. Gib ihr zehn Minuten.', 'Wisch die Farbe rundherum wieder ab. Was in einem Riss steckt, bleibt drin.', 'Jetzt der weiße Entwickler, dünn über alles.', 'Schau genau hin: Zieht irgendwo rote Farbe durch das Weiß?'][n];
      const w = $('#rw'); if (n === 1) { w.style.visibility = ''; w.innerHTML = '<button class="knopf gelb" id="rz">Zehn Minuten warten</button>'; $('#rz').onclick = () => { if (!vorbei()) { Ton.pling(); w.style.visibility = 'hidden'; stufe(2); } }; }
      if (n === 4) { w.style.visibility = ''; w.innerHTML = '<button class="knopf hell" data-r="riss">Da ist ein Riss</button><button class="knopf hell" data-r="gut">Alles bleibt weiß</button>'; w.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => antwort(b.dataset.r); }); }
    };
    let schaut = 0; const antwort = (r) => { if (vorbei()) return; if (schaut < 1.8) return falsch('Lass dem Entwickler noch einen Moment.'); if ((r === 'riss') === riss) return ende(f, riss ? 'Eine feine rote Linie vom Ventilsitz zur Düse. Der Kopf ist gerissen.' : 'Schneeweiß. Dieser Kopf ist heil.'); f++; falsch(riss ? 'Schau zwischen das linke Ventil und die Düse.' : 'Das Weiß ist überall sauber. Wo siehst du Rot?'); };
    const strich = (q) => { if (vorbei() || schritt === 1 || schritt === 4) return; const ziel = { 0: 1, 2: 3, 3: 4 }[schritt], neu = N.filter((c) => c.s !== ziel && nah(q, c.x, c.y, 21)); if (!neu.length) return; neu.forEach((c) => { c.s = ziel; }); if (Math.random() < .5) (schritt === 2 ? Ton.wisch : Ton.pfff)(); mal(); const rest = N.filter((c) => c.s !== ziel).length; fort(1 - rest / N.length); if (rest <= 2) { N.forEach((c) => { c.s = ziel; }); mal(); Ton.raste(); stufe(schritt === 0 ? 1 : schritt + 1); } };
    finger(svg, { ab: (q) => { if (schritt === 1 && !vorbei() && !warn++) falsch('Zuerst warten. Zu früh abgewischt, findet die Farbe den Riss nicht.'); strich(q); }, zug: strich, auf() {} }); mal();
    takt(svg, (dt) => { if (vorbei()) return false; if (schritt === 4) { schaut += dt; if (riss && blut < 1) { blut = Math.min(1, blut + dt * .55); mal(); } } return true; });
  }

  // ---------- Arbeit: Freilauf mit Linksgewinde ----------
  function linksgewinde(o) {
    const X = 128, Y = 118, rein = !!o.rein; let w = 0, nm = rein ? 0 : 80, weg = 0, f = 0, falschrum = 0, gesagt = 0;
    const svg = rahmen('linksgewinde', { titel: rein ? 'Freilauf anziehen' : 'Freilauf lösen', text: rein ? 'Mal Kreise um die Schraube. Es ist ein Linksgewinde, 80 Nm. Dann „Fertig“.' : 'Mal Kreise um die Schraube, bis sie sich löst. Es ist ein Linksgewinde.', ...o },
      `${grundbild(GRUND)}${Raeder.kupplung(X, Y, 84)}<g id="lg"></g>${box(222, 82, 66, 60, 8, '#182022')}<text id="ln" x="255" y="110" text-anchor="middle" font-size="24" font-family="Barlow Condensed" font-weight="600" fill="${HELL}"></text>${tx(255, 130, 'Nm', 14, '#8f9a9e')}${balken}`, rein ? taste('Fertig') : '');
    const mal = () => { $('#lg').innerHTML = `<g transform="rotate(${f1(w)} ${X} ${Y})">${L(`M${X} ${Y}V${Y - 74}`, O, 15)}${L(`M${X} ${Y}V${Y - 74}`, '#aab4b8', 11)}${disc(X, Y, 17, STAHL)}${disc(X, Y, 8, '#59646a')}${disc(X, Y - 74, 8, GELB)}</g>`; zeig('ln', String(Math.round(nm)), rein && nm >= 74 && nm <= 86 ? GRUEN : nm > 92 ? ROT : HELL); fort(rein ? nm / 80 : weg / 300); }; mal();
    // Rechts herum (Grad nimmt zu) löst, links herum zieht an
    const k = kreisen((d) => {
      if (vorbei()) return; w += d;
      if (rein) { if (d < 0) { nm = Math.min(130, nm - d * (nm < 40 ? .16 : .09)); if (Math.random() < .1) Ton.raste(); if (nm > 104) { f++; nm = 60; Ton.knarz(); falsch('Viel zu fest. Du löst sie noch einmal und beginnst von vorn.'); } } else { nm = Math.max(0, nm - d * .3); falschrum += d; if (falschrum > 120 && !gesagt++) falsch('So herum geht sie wieder auf. Linksgewinde!'); } }
      else if (d > 0) { weg += d; nm = Math.max(0, 80 - weg * .4); if (Math.random() < .1) Ton.raste(); if (weg >= 300) ende(f, 'Lose. Rechts herum aufgedreht, wie es sich für ein Linksgewinde gehört.'); }
      else { nm = Math.min(120, nm - d * .14); falschrum -= d; if (falschrum > 140) { falschrum = 0; f++; Ton.knarz(); falsch('Sie wird immer fester! Bei einem Linksgewinde ist alles umgekehrt.'); } }
      mal();
    });
    finger(svg, { ab: k.ab, zug: k.zug, auf() {} });
    if (rein) $('#gk').onclick = () => { if (vorbei()) return; if (nm < 70) return falsch('Noch zu locker. Links herum zieht sie an.'); ende(f + (nm > 90 ? 1 : 0), nm > 90 ? 'Etwas fester als nötig, aber sie hält.' : 'Fest mit 80 Nm. Der Freilauf dreht nur noch in eine Richtung.'); };
  }

  // ---------- Arbeit: Halter an die Kurbelwelle ----------
  function kurbelhalter(o) {
    const X = 150, Y = 122, SOLL = [0, 104, 226], start = (Math.random() < .5 ? -1 : 1) * rnd(70, 150); let w = start, f = 0;
    const ort = (a, r) => [f1(X + r * Math.sin(a / 57.3)), f1(Y - r * Math.cos(a / 57.3))];
    const svg = rahmen('kurbelhalter', { titel: 'Kurbelwelle festhalten', text: 'Der Halter hat drei Stifte und passt nur in einer Stellung. Dreh ihn im Kreis, bis alle drei vor den Löchern stehen.', ...o },
      `${grundbild(GRUND)}${disc(X, Y, 86, '#8f9a9e')}${disc(X, Y, 74, STAHL)}${SOLL.map((a) => disc(...ort(a, 46), 11, LOCH)).join('')}${disc(X, Y, 15, LOCH)}<g id="kh"></g>`, taste('Hineinstecken'));
    const mal = () => { $('#kh').innerHTML = `<g transform="rotate(${f1(w)} ${X} ${Y})" opacity=".92">${L(`M${X} ${Y}V${Y + 100}`, O, 24)}${L(`M${X} ${Y}V${Y + 100}`, '#3d5f7d', 19)}${ring(X, Y, 46, 17, O)}${ring(X, Y, 46, 13, '#4f7596')}${SOLL.map((a) => disc(...ort(a, 46), 8.5, GELB)).join('')}</g>`; }; mal();
    const k = kreisen((d) => { if (vorbei()) return; w += d; if (Math.random() < .06) Ton.raste(); mal(); }); finger(svg, { ab: k.ab, zug: k.zug, auf() {} });
    $('#gk').onclick = () => { if (vorbei()) return; const ab = Math.abs(((w % 360) + 540) % 360 - 180); if (ab < 6) { w = Math.round(w / 360) * 360; mal(); Ton.klack(); return ende(f, 'Eingerastet. Jetzt dreht sich die Welle nicht mehr mit.'); } f++; falsch(ab < 20 ? 'Fast. Ein Stift steht noch am Rand vom Loch.' : 'So passt höchstens ein Stift. Dreh weiter.'); };
  }

  // ---------- Arbeit: Loch im Rohr herausschneiden, Schlauch dazwischen ----------
  function rohrbruecke(o) {
    const a = rnd(96, 122), b = a + rnd(48, 72), Y = 118, x = [a + 14, b - 14]; let phase = 0, wer = -1, zug = 0, halt = false, fest = [0, 0], f = 0, zittern = 0;
    const svg = rahmen('rohrbruecke', { titel: 'Loch herausschneiden', text: 'Schieb beide Messer nach außen, bis sie im blanken Rohr stehen. Lass so viel gutes Rohr stehen, wie geht.', ...o }, `${grundbild('#4a5459')}${L('M-40 40H340M-40 196H340', '#39434a', 12)}<g id="rb"></g>`, taste('Schneiden'));
    const rohr = (p, q) => box(p, Y - 13, q - p, 26, 3, ALU) + L(`M${f1(p + 2)} ${Y - 7}H${f1(q - 2)}`, '#fff', 3, .5), frass = `<g id="rk" data-a="${f1(a)}" data-b="${f1(b)}">${wieder(9, (i) => `<circle cx="${f1(a + (b - a) * (i + .5) / 9)}" cy="${Y + [-7, 5, -2, 8, -9, 3, -4, 9, -6][i]}" r="${[6, 7, 9, 7, 8, 9, 8, 6, 6][i]}" fill="#eef1ee" stroke="#b9c1bd" stroke-width="1"/>`)}${disc((a + b) / 2, Y - 1, 3, LOCH, 1)}</g>`;
    const messer = (i) => `<g transform="translate(${f1(x[i])} 0)">${P(`M-2 ${Y - 34}H2L.8 ${Y + 26}H-.8Z`, '#dfe5e7')}${box(-13, Y - 74, 26, 42, 8, ROT)}${wer === i ? ring(0, Y - 53, 24, 3, GELB) : ''}</g>`, schelle = (q, z, dran) => `${box(q - 6, Y - 20 + z * 2, 12, 40 - z * 4, 3, z ? '#c6ced1' : '#8b969b')}${box(q - 8, Y - 31 + z * 2, 16, 13, 3, STAHL)}${dran ? ring(q, Y - 25, 14, 3, GELB) : ''}`;
    const mal = () => {
      const [p, q] = x; $('#rb').innerHTML = phase === 0 ? `${rohr(-40, 340)}${frass}${messer(0)}${messer(1)}`
        : `${rohr(-40, p)}${rohr(q, 340)}${box(p - 26, Y - 17, q - p + 52, 34, 9, GUMMI)}${L(`M${f1(p - 20)} ${Y - 10}H${f1(q + 20)}`, '#fff', 2.500, .22)}${schelle(p - 13, fest[0] || (phase === 1 ? zug : 0), phase === 1)}${schelle(q + 13, fest[1] || (phase === 2 ? zug : 0), phase === 2)}${box(60, 30, 180, 16, 8, NACHT)}<rect x="${60 + 180 * .62}" y="32" width="${180 * .2}" height="12" rx="5" fill="${GRUEN}"/><rect id="rz" x="${f1(58 + 180 * zug)}" y="25" width="5" height="26" rx="2" fill="${GELB}" stroke="${O}" stroke-width="1.500"/>`;
    }; mal();
    finger(svg, { ab: (q) => { if (vorbei() || phase) return; wer = Math.abs(q[0] - x[0]) < Math.abs(q[0] - x[1]) ? 0 : 1; if (Math.abs(q[0] - x[wer]) > 44) wer = -1; mal(); }, zug: (q) => { if (wer < 0 || phase) return; x[wer] = Math.max(26, Math.min(274, q[0])); if (wer ? x[1] < x[0] + 24 : x[0] > x[1] - 24) x[wer] = wer ? x[0] + 24 : x[1] - 24; if (Math.random() < .12) Ton.tack(.15); mal(); }, auf: () => { wer = -1; if (!phase) mal(); } });
    $('#gk').onclick = () => {
      if (vorbei() || phase) return; const drin = x[0] > a - 7 || x[1] < b + 7, weit = a - x[0] > 46 || x[1] - b > 46;
      if (drin) { f++; Ton.nein(); return falsch('Ein Messer steht noch im weißen Fraß. Dort wird der Schlauch nie dicht.'); } if (weit) { f++; Ton.nein(); return falsch('So viel gutes Rohr wegschneiden? Dann wird der Schlauch viel zu lang.'); }
      phase = 1; Ton.schlag(); $('#gk').textContent = 'Schelle anziehen'; $('#gt').className = 'gt leise'; $('#gt').textContent = 'Der Schlauch steckt schon auf beiden Enden. Halt die Taste und lass im grünen Feld los. Zu fest schneidet die Schelle ein.'; mal();
    };
    halten($('#gk'), () => { halt = phase > 0 && !vorbei(); }, () => {
      if (!halt) return; halt = false; if (vorbei()) return; if (zug < .62) { zug = Math.max(0, zug - .02); return falsch('Noch locker. Da drückt das Wasser durch.'); }
      if (zug > .82) { f++; zug = .3; Ton.knarz(); brumm(60); mal(); return falsch('Zu fest! Die Schelle schneidet in den Gummi. Etwas aufdrehen und noch einmal.'); }
      fest[phase - 1] = zug; Ton.klack(); brumm(25); if (phase === 2) { mal(); return ende(f, 'Beide Schellen sitzen. Das hält so lang wie der Rest vom Rohr.'); } phase = 2; zug = 0; mal(); $('#gt').className = 'gt leise'; $('#gt').textContent = 'Jetzt die zweite Schelle.';
    });
    takt(svg, (dt) => { if (vorbei()) return false; if (halt) { zittern += dt; zug = Math.min(1, zug + dt * (.62 - zug * .3)); if (zittern > .09) { zittern = 0; Ton.raste(); } mal(); } return true; });
  }

  Object.assign(Griff, { mitlauf, pumpenblick, knister, rissfarbe, linksgewinde, kurbelhalter, rohrbruecke });

  const kupplung = { raus: ['linksgewinde', {}], nach: ['linksgewinde', { rein: 1 }] }, altplan = GRIFFPLAN['riemen.lima'];
  Object.assign(GRIFFPLAN, {
    'riemen.freilauf': (alt => ({ ...alt, raus: (j, c, neu) => (Raeder.ist(c) ? kupplung.raus : lies(alt, 'raus', j, c, neu)), nach: (j, c, neu) => (Raeder.ist(c) ? kupplung.nach : lies(alt, 'nach', j, c, neu)) }))(GRIFFPLAN['riemen.freilauf']),
    'riemen.kupp2': kupplung,
    'riemen.lima': { ...altplan, vor: (j, c, neu) => (Raeder.ist(c) ? ['folge', { titel: 'Lichtmaschine einsetzen', text: 'Lichtmaschine und Halter sind ein Stück. Die Gummikupplung verzeiht keine schiefe Flucht. Tipp die Schritte in der richtigen Reihenfolge an.', vb: '0 0 300 128', stelle: [70, 64], gut: 'Sie sitzt gerade in der Kupplung und dreht leicht.', bild: () => `${grundbild(GRUND)}${Raeder.kupplung(70, 64, 46)}${disc(206, 64, 46, ALU)}${disc(206, 64, 32, NACHT)}${box(124, 56, 40, 16, 3, STAHL)}`,
      schritte: ['Vielzahn in die Gummikupplung schieben', 'Halter am Motorblock anschrauben', 'Welle ein paar Mal drehen, bis sie mittig sitzt', 'Lichtmaschine am Halter festziehen', 'Pluskabel und Stecker anschließen'],
      nein: ['Sie steckt schon in der Kupplung.', 'Der Halter ist noch lose. Zuerst muss die Welle in der Kupplung stecken.', 'Mittig setzt sie sich erst, wenn der Halter am Block fest ist.', 'Ziehst du sie jetzt fest, steht sie schief, und die Kupplung reißt bald wieder.', 'Kabel erst, wenn alles fest ist. Vorher kommst du daneben nicht mehr hin.'] }] : lies(altplan, 'vor', j, c, neu)) },
    'riemen.front': { raus: ['folge', { titel: 'Front in Servicestellung', text: 'Kühler und Lüfter kommen in einem Stück nach vorn. Tipp die Schritte in der richtigen Reihenfolge an.', vb: '0 0 300 128', stelle: [212, 64], gut: 'Zehn Zentimeter mehr Platz, und kein Tropfen Kühlwasser verloren.', bild: () => `${grundbild(GRUND)}${L('M96 44H262M96 98H262', O, 8)}${L('M96 44H262M96 98H262', '#c6ced1', 4.5)}${box(-14, 28, 118, 84, 9, ALU)}${tx(48, 76, 'Motor', 17, O)}${box(150, 30, 15, 82, 4, NACHT)}${box(168, 24, 24, 92, 5, '#8b969b')}${wieder(9, (i) => L(`M173 ${32 + i * 9.5}h14`, '#59646a', 2.4))}${P('M196 20h12q26 6 26 44t-26 46h-12z', '#aeb4b6')}${L('M200 44h28M200 60h33', '#434e53', 5)}${L('M248 70h36m-11 -9l11 9l-11 9', GELB, 5)}`,
      schritte: ['Grill und Stoßstange abnehmen', 'Seilzug der Haube aushängen', 'Zwei lange Führungsstangen einschrauben', 'Schrauben vom Schlossträger lösen', 'Front gerade nach vorn ziehen'],
      nein: ['Die Stoßstange ist schon ab.', 'Zum Seilzug kommst du erst ohne Stoßstange.', 'Zuerst den Seilzug, sonst reißt er beim Ziehen.', 'Ohne Führungsstangen fällt dir die ganze Front auf die Füße.', 'Sie ist noch angeschraubt.'] }] },
    'raeder.wrad': { raus: [['kurbelhalter', {}], ['druck', { bild: 'abzieher', titel: 'Zahnrad abziehen', text: 'Setz den Abzieher in die zwei Löcher vom Rad und dreh die Spindel mit Gefühl. Es sitzt auf einem Kegel und kommt mit einem Ruck.', fest: 'Zu fest! Ein Arm rutscht ab und streift die Zähne.', taste: 'Spindel drehen', gut: 'Mit einem Ruck ist es lose. Die Zähne sind heil.' }]], vor: ['kurbelhalter', {}] },
    'raeder.wapu': { vor: ['naht', { stil: 'oel', pfad: 'M150 38A76 76 0 1 1 149.900 38Z', vb: '0 0 300 220', bild: () => `${grundbild(GRUND)}${rays(150, 114, 3, () => `<circle cy="-84" r="15" fill="${ALU}" stroke="${O}" stroke-width="2"/><circle cy="-84" r="5" fill="${LOCH}"/>`)}${disc(150, 114, 84, ALU)}${ring(150, 114, 76, 9, GUMMI)}${ring(150, 114, 56, 8, GUMMI)}${disc(150, 114, 47, '#aab4b8')}${rays(150, 114, 7, () => P('M-4 -14Q-14 -28 -4 -43H7Q0 -28 6 -14Z', '#7c878b', 1.4))}${disc(150, 114, 14, STAHL)}`, titel: 'O-Ringe benetzen', text: 'Zieh einmal rund um die Pumpe. Benetzt wird mit Kühlwasser, nicht mit Fett, sonst quillt der Gummi.', gut: 'Beide Ringe sind nass und rutschen ohne Falte hinein.' }] },
    'raeder.deckel': { vor: ['naht', { stil: 'dicht', pfad: Raeder.zug(Raeder.rand(11)), titel: 'Dichtmasse auftragen', text: 'Ein dünner Faden, ohne Lücke, einmal rundherum. Zu viel davon löst sich innen ab und verstopft das Ölsieb.', gut: 'Ein schmaler, geschlossener Faden.' }] },
    'kuehl.unterrohr': { tun: ['rohrbruecke', {}] },
  });
  function lies(plan, phase, j, c, neu) { const p = plan && plan[phase]; return typeof p === 'function' ? p(j, c, neu) : p; }
})();
