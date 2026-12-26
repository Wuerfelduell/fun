/* Karosserie: das ganze Auto als Bild, oben von der Seite, darunter von oben. Antippen führt zum Blechteil.
   Türen, Kotflügel, Stoßstangen, Seitenteil und Schweller gehören zu den Baugruppen „Blech vorn“ und „Blech hinten“ (karosserie.js), dorthin zoomt das Bild.
   Haube, Dach und Klappe sieht man nur von oben. Sie bilden die Baugruppe karo, haben keine Detailansicht und werden gleich hier ausgebaut. */
(() => {
  const { path, mix, f } = CarArt, A = Aufsicht, O = '#23282b', eng = (x, a, b) => Math.max(a, Math.min(b, x));
  const weg = (j, k) => !!j && j.raus.includes(k), FREI = /\.(kotflh?|stossh?|tritt)$/, frei = (c, k) => !!c.kotfluegel && FREI.test(k), zustand = (j, c, key) => (j && window.Lack && Lack.anders(key, j) ? Lack.bild(key, j, c) : null);

  // ---------- Haube, Dach und Klappe als Teile ----------
  /* Bleche aus Aluminium. Nachgelesen bei Prius, MX-5, C-Klasse (nur die Kotflügel) und Mustang, die Quellen stehen in der README. */
  const ALU = { prius: ['karo.haube', 'karo.klappe'], mx5: ['karo.haube'], rx8: ['karo.haube'], mustang: ['karo.haube'], w204: ['karov.kotfl'] , s211: ['karo.haube', 'karov.kotfl', 'karo.klappe']};
  const alu = (key, c) => (ALU[c.id] || []).includes(key);
  const haube = (c) => (c.boden ? 'Serviceklappen vorn' : c.heckmotor ? 'Kofferdeckel vorn' : c.id === 'model3' ? 'Fronthaube' : 'Motorhaube');
  let uid = 0;
  /** Ein Blech so, wie es am Lackplatz liegt, für die Werkbank */
  const platte = (id) => (c, j) => {
    const p = A.form(c, id), x = p.map((q) => q[0]), y = p.map((q) => q[1]), b = [Math.min(...x), Math.min(...y), Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)], z = zustand(j, c, `karo.${id}`), u = `p${++uid}`, col = z ? z.farbe : (j && j.farbe) || c.farben[0];
    return `<g data-bb="${b.map((q) => q.toFixed(1)).join(' ')}"><defs><linearGradient id="${u}" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="${mix(col, '#ffffff', z && z.matt ? .08 : .3)}"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="${mix(col, '#0c1014', .28)}"/></linearGradient><clipPath id="${u}c"><path d="${Karo.form(c, id).feld}" clip-rule="evenodd"/></clipPath></defs><path d="${Karo.form(c, id).feld}" fill="url(#${u})" fill-rule="evenodd" stroke="${mix(col, '#0c1014', .5)}" stroke-width="1.4"/><g clip-path="url(#${u}c)">${(z && z.auf) || ''}</g>${Karo.beiwerk(c, id, j)}</g>`;
  };
  /** Das Rolldach der Ente, ausgebreitet: Tuch mit den Bügeln darunter */
  const rolltuch = (c) => { const p = A.form(c, 'dach'), x = p.map((q) => q[0]), y = p.map((q) => q[1]), [x0, x1, y0, y1] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; return `<g data-bb="${[x0, y0, x1 - x0, y1 - y0].map((q) => q.toFixed(1)).join(' ')}"><path d="${Karo.form(c, 'dach').feld}" fill="${c.roof}" fill-rule="evenodd" stroke="${O}" stroke-width="1.4"/>${[.25, .5, .75].map((t) => `<path d="M${f(x0 + (x1 - x0) * t)} ${f(y0 + 4)}V${f(y1 - 4)}" stroke="#fff" stroke-width="2" opacity=".14"/>`).join('')}</g>`; };
  SCENES.karo = {
    name: 'Haube, Dach & Klappe', wenn: () => true, karo: 1, bild: 'blech', bg: () => '',
    teile: [
      { id: 'dach', name: 'Dach', bleibt: 1, lack: 'stahl', d: platte('dach'), wenn: (c) => Karo.lackierbar('karo.dach', c), hinweis: 'Es ist mit den Säulen verschweißt. Lackiert wird es am Auto.' },
      { id: 'tuch', name: 'Rolldach', bleibt: 1, wenn: (c) => !!c.rolldach, d: rolltuch, hinweis: 'Eine Plane aus Kunstleder über ein paar Bügeln. Vorn halten sie zwei Haken an der Scheibe, an den Seiten klemmt sie auf der Regenrinne. Zum Öffnen rollt man sie von vorn nach hinten ein.',
        tun: { id: 'aufziehen', label: 'Neues Rolldach aufziehen und spannen', min: 60, kosten: 118, danach: 'Das neue Tuch liegt glatt auf den Bügeln, und vorn schließen beide Haken ohne Kraft.' } },
      { id: 'haube', name: 'Motorhaube', nenn: haube, d: platte('haube'), min: 25, preis: 235, fit: 'bau', lack: 'stahl', hinweis: 'Zwei Scharniere mit je zwei Schrauben in Langlöchern. So lassen sich die Spalte einstellen.' },
      { id: 'klappe', name: 'Heckklappe', nenn: A.artKlappe, d: platte('klappe'), min: 30, preis: 265, fit: 'bau', lack: 'stahl', hinweis: 'Zwei Scharniere mit Langlöchern halten sie. Schloss und Kabel bleiben daran.', tun: { id: 'ablauf', label: 'Falz reinigen & wachsen', min: 22, stoff: 'wachs', danach: 'Die Löcher im Falz sind offen, innen liegt ein Film aus Wachs.' } },
    ],
  };

  // ---------- Das Bild ----------
  const HOCH = 326;
  /** Maßstab, linker Rand, Boden der Seitenansicht und Mitte der Ansicht von oben */
  const merk = {};
  function lage(c) {
    if (merk[c.id]) return merk[c.id];
    const w = A.OBEN[c.id].w, s = Math.min(334 / (c.L + 3), 280 / (c.H + 2 * w + 32)), luft = (HOCH - 46 - s * (c.H + 2 * w + 32)) / 3, boden = 9 + luft + c.H * s;
    return (merk[c.id] = { s, x0: (340 - c.L * s) / 2, boden, mitte: boden + 31 + luft + (w + 16) * s });
  }
  const doppelt = (p) => A.d(p) + A.d(p.map(([x, y]) => [x, -y]));
  /** Alles zum Antippen. teile: [Teil, Schild, Fläche von der Seite, Fläche von oben, Platz fürs Schild im Bild]. extra: [Kennung, von der Seite, von oben], Dinge ohne eigenes Teil hier.
      zonen gibt es für die Karte: [Baugruppe, Schild, Fläche, Platz, Teil] */
  const plaene = {};
  function plan(c) {
    if (plaene[c.id]) return plaene[c.id];
    const G = lage(c), m = Karo.masse(c), g = A.geo(c), o = g.o, F = A.felder(c), von = (x, y) => [G.x0 + x * G.s, G.boden + y * G.s], oben = (x, y = 0) => [G.x0 + x * G.s, G.mitte + y * G.s], unter = (x) => [G.x0 + x * G.s, G.boden + 15];
    const h = Math.max(m.b + 3, m.gl(m.dl)), teile = [], extra = [], kreis = (x, r) => `M${x - r} ${-c.R}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, feld = (p) => (p ? doppelt(p) : ''), eck = (p, r = 2) => path(p.map((q) => [q[0], q[1], r]));
    if (!c.jeep) {
      const x1 = Math.min(m.d1, m.xr - m.a), los = !!c.kotfluegel, brust = -(m.sl + m.b) / 2 - (los ? 11 : 1), mitte = (m.xf + m.xr) / 2;
      teile.push(['karoh.schweller', 'Schweller', `M${m.xf + m.a} ${-m.sl - (los ? 12 : 4)}H${m.xs}V${4 - m.hub}H${m.xf + m.a}Z`, '', los ? von(mitte, -m.sl - 18) : unter(mitte)]);
      if (los && !c.ente) teile.push(['karoh.tritt', 'Trittbrett', `M${m.xf + 46} -35.500H${m.xr - 46}V-14H${m.xf + 46}Z`, feld(F.tritt), unter(mitte)]);
      teile.push(['karov.stoss', 'Stoßstange', m.stoss, feld(F.stoss), unter(m.xA / 2)], ['karoh.stossh', 'Stoßstange', m.stossh, feld(F.stossh), unter((m.xB + m.E) / 2)]);
      if (c.zelle) teile.splice(-2, 2, ['karov.stoss', 'Front', m.stoss, feld(F.stoss), von((m.lv.x1 + m.d0) / 2 - 2, -(m.R + m.a + m.b) / 2 + 1)], ['karoh.stossh', 'Heck', m.stossh, feld(F.stossh), von((m.xr - m.a + m.lh.x0) / 2 + 2, -(m.R + m.a + h) / 2 - 2)]);
      if (m.kotfl) teile.push(['karov.kotfl', 'Kotflügel', m.kotfl, feld(F.kotfl), von((m.lv.x1 + m.d0) / 2 - 2, -(m.R + m.a + m.b) / 2 + 1)]);
      teile.push(['karov.tuer', 'Tür', m.tuer, feld(F.tuer), von((Math.max(m.d0, m.xf + m.a) + x1) / 2, brust)]);
      if (m.tuerh) teile.push(['karoh.tuerh', 'Tür', m.tuerh, feld(F.tuerh), von((m.d1 + Math.min(m.dl, m.xr - m.a + 8)) / 2, brust)]);
      if (m.seite) teile.push(['karoh.seite', c.pritsche ? 'Bordwand' : 'Seitenteil', m.seite, feld(F.seite), los ? von(m.xr - 8, -m.R - m.a - 40) : von((Math.max(m.ds, m.xr - m.a) + m.lh.x0) / 2 + 2, -(m.R + m.a + h) / 2 - 2)]);
      if (los) teile.push(['karoh.kotflh', 'Kotflügel', m.kotflh, feld(F.kotflh), von(m.xr + 8, -m.R - m.a - 9)]);
      const griff = (i) => { const x = c.slide && i === 2 ? c.doors[1] + 7 : c.doors[i] - 21; return `M${x - 5} ${-m.b + 1}h24v20h-24Z`; };
      teile.push(['karov.spiegel', '', `M${m.d0 + 6} ${-m.b - 30}h36v32h-36Z`, doppelt([[m.d0 + 5, g.w - 6], [m.d0 + 34, g.w - 6], [m.d0 + 34, g.w + 19], [m.d0 + 5, g.w + 19]])], ['karov.griff', '', griff(1), ''], ...(m.n > 2 ? [['karoh.griffh', '', griff(2), '']] : []));
    } else extra.push(['jkotfl', `M${m.xf - m.a - 14} ${-m.R - m.a - 16}H${m.d0}V-24H${m.xf + m.a}A${m.a} ${m.a} 0 0 0 ${m.xf - m.a} ${-m.R}H${m.xf - m.a - 14}Z`, doppelt([[20, 48], [118, 62], [118, 86], [20, 86]])], ['jtuer', `M${m.d0} ${-m.b}V-34H${m.dl}V${-m.b}Z`, doppelt([[m.d0, 64], [m.dl, 64], [m.dl, 78], [m.d0, 78]])], ['jwanne', `M${m.dl} ${-m.b}V-34H${m.xr - m.a}V${-m.R}A${m.a} ${m.a} 0 0 1 ${m.xr + m.a} ${-m.R}H354V${-m.b}Z`, doppelt([[m.dl, 64], [354, 64], [354, 78], [m.dl, 78]])], ['jreserve', `M354 -128H392V-52H354Z`, 'M358 -40H392V40H358Z'], ['jstoss', 'M-2 -64H22V-36H-2Z', 'M-3 -64H11V64H-3Z']);
    // Haube, Dach und Klappe: von der Seite nur ein Streifen, darum steht das Schild oben
    teile.push(['karo.haube', 'Haube', m.keil, A.d(g.haube), oben((o.haube[0] + o.haube[3]) / 2)]);
    if (Karo.lackierbar('karo.dach', c)) teile.push(['karo.dach', 'Dach', m.sdach, A.d(g.dach), oben((o.dach[0] + o.dach[3]) / 2)]); else if (c.rolldach) teile.push(['karo.tuch', 'Rolldach', m.sdach, A.d(g.dach), oben((o.dach[0] + o.dach[3]) / 2)]); else extra.push([c.soft ? 'verdeck' : 'glasdach', m.sdach, A.d(g.dach)]);
    teile.push(['karo.klappe', c.jeep || c.reserve || c.fracht ? 'Hecktür' : c.pritsche ? 'Ladeklappe' : o.loch ? 'Klappe' : 'Deckel', m.sklappe, A.d(g.klappe), oben((o.klappe[0] + o.klappe[3]) / 2)]);
    extra.push(['scheiben', path(c.glass), doppelt(g.seit)], ...(o.loch || c.soft ? [] : [['heck', '', A.d(g.fenster)]]), ['licht', c.round ? kreis(0, 0) : eck(c.front), doppelt(o.lv.map(([x, y]) => [x, y]))], ['rueck', eck(c.rear), doppelt(o.lh.map(([x, y]) => [x, y]))], ['radv', kreis(m.xf, c.R), ''], ['radh', kreis(m.xr, c.R), '']);
    if (c.round) { const [x, y, r] = c.round, q = extra.find((e) => e[0] === 'licht'); q[1] = `M${f(x - r * .8)} ${-y}a${f(r * .8)} ${r} 0 1 0 ${f(r * 1.6)} 0a${f(r * .8)} ${r} 0 1 0 ${f(-r * 1.6)} 0Z`; }
    // Die Frontscheibe führt zu Scheibe & Wischer. Bei kurzen Hauben rückt ihr Schild zur Seite, sonst läge es auf dem der Haube.
    const mitteS = (o.scheibe[1] + o.scheibe[4]) / 2, knapp = teile.some((t) => /haube|dach/.test(t[0]) && Math.abs(t[4][0] - oben(mitteS)[0]) < 56), scheibe = [A.d(g.scheibe), oben(mitteS, knapp ? g.w * .55 : 0)];
    if (c.reserve) { const [x, y, r] = c.reserve; extra.push(['reserve', `M${x - 4} ${-y - r - 2}H${c.L + 4}V${-y + r + 2}H${x - 4}Z`, `M${x} -34H${c.L + 6}V34H${x}Z`]); }
    if (c.pritsche) extra.push(['bettfuge', `M${c.pritsche - 4} ${-m.b - 6}h8V${-m.sl}h-8Z`, `M${c.pritsche - 4} ${4 - g.w}h8V${g.w - 4}h-8Z`], ['bett', '', `M${c.pritsche + 4} ${14 - g.w}H${o.klappe[0] - 2}V${g.w - 14}H${c.pritsche + 4}Z`]);
    if (c.rails) extra.push(['reling', `M${c.rails[0]} ${-c.H - 6}H${c.rails[1]}V${-c.H + 6}H${c.rails[0]}Z`, [1, -1].map((q) => `M${c.rails[0]} ${q * (o.dach[2] - 1) - 5}H${c.rails[1]}v10H${c.rails[0]}Z`).join('')]);
    return (plaene[c.id] = { teile, extra, scheibe, zonen: teile.filter((t) => t[1]).map(([k, t, , , p]) => [k.split('.')[0], t, '', p, k]) });
  }
  /** Raum an der Wand für die Seitenansicht, darunter der Hallenboden von oben */
  function malen(c, j) {
    const G = lage(c), g = A.geo(c), y = G.boden, st = `scale(${G.s.toFixed(4)})`, w = (g.w + 22) * G.s;
    return `<path d="M-700 -700H1040V${f(y)}H-700Z" fill="#e3e7dc"/><path d="M-700 ${f(y - 20)}H1040V${f(y)}H-700Z" fill="#cfd8ca"/><path d="M-700 ${f(y)}H1040V1100H-700Z" fill="#b4b9b3"/><path d="M-700 ${f(y)}H1040" stroke="#46604a" stroke-width="1.600"/>
<path d="M-700 ${f(G.mitte - w)}H1040M-700 ${f(G.mitte + w)}H1040" stroke="#e9ecdf" stroke-width="2.600" opacity=".8"/>
<g transform="translate(${f(G.x0)} ${f(y)}) ${st}"><ellipse cx="${c.L / 2}" cy="1" rx="${c.L * .52}" ry="5" fill="#23282b" opacity=".25"/>${CarArt.draw(c.id, Karo.auto(j))}</g>
<g transform="translate(${f(G.x0)} ${f(G.mitte)}) ${st}"><path d="${A.d(g.umriss)}" transform="translate(4 6)" fill="#23282b" opacity=".26"/>${A.oben(c, j)}</g>`;
  }

  // ---------- Texte ----------
  const SAGT = {
    scheiben: (c) => c.ente ? ['Seitenscheiben', 'Kurbeln gibt es keine. Vorn klappt man die untere Hälfte nach außen hoch, hinten sind die Scheiben fest.'] : ['Seitenscheiben', 'Sie laufen in den Türen auf und ab. Motor, Seil und Schalter dazu gehören zu Tür & Fenster.'],
    heck: (c) => c.ente ? ['Heckscheibe', 'Sie steckt in einem Gummi. Heizdrähte hat sie keine.'] : ['Heckscheibe', 'Sie ist eingeklebt. Die feinen Linien darin sind Heizdrähte.'],
    licht: () => ['Scheinwerfer', 'Er wird bei Batterie & Licht ausgebaut.'],
    rueck: () => ['Rückleuchte', 'Sie hat ihre eigene Baugruppe, zusammen mit dem Schloss der Klappe.'],
    radv: () => ['Vorderrad', 'Es kommt bei Rad & Bremse vorn herunter.'],
    radh: () => ['Hinterrad', 'Beim Bremsen drückt das Gewicht nach vorn, darum sind die Bremsen hinten kleiner.'],
    reling: () => ['Dachreling', 'Sie ist unter dem Dachhimmel verschraubt und trägt den Dachträger.'],
    verdeck: (c) => ['Verdeck', c.id === 'mx5' ? 'Stoff über einem Gestänge, zwei Haken halten es an der Frontscheibe. Lack gibt es hier keinen.' : 'Stoff über einem Bügel aus Stahl. Mit ein paar Druckknöpfen und Reißverschlüssen ist er herunter. Lack gibt es hier keinen.'],
    glasdach: () => ['Glasdach', 'Zwei große, dunkel getönte Scheiben. Lack gibt es hier nur am Rahmen.'],
    motorraum: (c) => (c.boden ? ['Unter den Serviceklappen', 'Hier liegt kein Motor. Man kommt nur an Kühlwasser, Bremsflüssigkeit und Wischwasser.'] : c.heckmotor || c.id === 'model3' ? ['Kofferraum vorn', 'Hier liegt kein Motor.'] : c.sprit === 'E' ? ['Motorraum', 'Von oben kommst du an Ladegerät, Leistungselektronik und 12-Volt-Batterie. Zerlegt wird er unter „Zerlegen“.'] : ['Motorraum', 'Von oben kommst du an Zündung, Batterie und Kühler. Zerlegt wird er unter „Zerlegen“.']),
    kofferraum: (c) => (c.boden ? ['Kofferraum', 'Unter dem Teppich liegt ein Deckel, und darunter der Motor. Zerlegt wird er unter „Zerlegen“.'] : c.heckmotor ? ['Motorraum', `Beim ${c.id === 'p911' ? '911' : 'Käfer'} liegt der Motor hinter der Hinterachse. Zerlegt wird er unter „Zerlegen“.`] : ['Kofferraum', 'Ohne Klappe regnet es hinein, und fahren darf er so nicht.']),
    reserve: () => ['Reserverad', 'Es hängt an der Hecktür und ist schwer. Darum schlagen deren Scharniere mit den Jahren aus.'],
    bettfuge: () => ['Fuge', 'Kabine und Ladefläche sitzen getrennt auf dem Rahmen. Der verwindet sich im Gelände, darum braucht es dazwischen Luft.'],
    bett: () => ['Ladefläche', 'Eine Wanne aus Stahl, innen mit Kunststoff ausgelegt. Sie ist für sich auf den Rahmen geschraubt und kann ohne die Kabine herunter.'],
    jkotfl: () => ['Kotflügel vorn', 'Beim Wrangler ist er einfach außen angeschraubt. Der schwarze Rand aus Kunststoff hält Steine auf.'],
    jtuer: () => ['Tür', 'Sie hängt an zwei offenen Scharnieren und lässt sich nach oben herausheben. Viele fahren im Sommer ohne.'],
    jwanne: () => ['Karosseriewanne', 'Ein einziges großes Blechteil. Es ist auf einen Leiterrahmen geschraubt, der alle Kräfte trägt.'],
    jreserve: () => ['Reserverad', 'Es hängt an der Hecktür und ist schwer. Darum schlagen deren Scharniere mit den Jahren aus.'],
    jstoss: () => ['Stoßstange', 'Ein Profil aus Stahl, direkt am Rahmen verschraubt. Lackiert wird es nur schwarz.'],
  };
  const sagt = (id, c) => (SAGT[id] ? SAGT[id](c) : null);
  /** Ein Satz über dieses Auto */
  function hinweis(c) {
    const l = (ALU[c.id] || []).map((k) => ({ 'karo.haube': 'die Haube', 'karo.klappe': 'die Heckklappe', 'karov.kotfl': 'die vorderen Kotflügel' })[k]);
    if (l.length) { const t = l.join(' und '); return `${t[0].toUpperCase() + t.slice(1)} ${l.length > 1 || /vorderen/.test(t) ? 'sind' : 'ist'} hier aus Aluminium.`; }
    if (c.ente) return 'Alle vier Kotflügel sind hier nur angeschraubt, und das Dach ist ein Tuch zum Aufrollen. Das ganze Haus steht auf einem eigenen Rahmen.';
    if (c.kotfluegel) return 'Alle vier Kotflügel sind hier nur angeschraubt. Die Stoßstangen sind aus verchromtem Stahl und bleiben ohne Lack.';
    return c.rahmen ? `Die Karosserie steht hier auf einem eigenen Rahmen.${c.bumper === 'chrom' ? ' Die Stoßstangen sind aus verchromtem Stahl und bleiben ohne Lack.' : ''}` : c.bretter ? 'Stoßstangen und Planken an den Türen sind hier aus Kunststoff in einem eigenen Farbton. Unter den Planken sammelt sich gern Dreck.' : c.bumper ? 'Die Stoßstangen sind hier aus schwarzem oder grauem Kunststoff und bleiben ohne Lack.' : c.soft ? 'Das Dach ist hier aus Stoff.' : 'Haube und Klappe sind geschraubt, Dach und Seitenteil geschweißt.';
  }
  const kurz = (c) => (c.jeep ? 'Karosserie auf Leiterrahmen' : `${{ 2: 'Zwei', 3: 'Vier' }[c.doors.length]} Türen, ${c.soft ? 'Stoffverdeck' : A.artKlappe(c) === 'Motordeckel' ? 'Kofferdeckel' : A.artKlappe(c)}`);

  // ---------- Bedienung ----------
  const zettel = ([x, y], t, an) => { const b = t.length * 6.3 + 14; x = eng(x, b / 2 + 2, 338 - b / 2); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect class="${an ? 'an' : ''}" x="${(-b / 2).toFixed(1)}" y="-11" width="${b.toFixed(1)}" height="22" rx="11"/><text y="4.800" text-anchor="middle">${t}</text></g>`; };
  /** Das ganze Bild. wahl = ausgewähltes Teil, modus = Teil, an dem gerade geschraubt wird: { key, typ } */
  function bild(j, c, gr, info, wahl, modus) {
    const G = lage(c), p = plan(c), u = `a${++uid}`, t = (y) => `transform="translate(${f(G.x0)} ${f(y)}) scale(${G.s.toFixed(4)})"`, mk = modus && modus.key, eigen = (k) => k.startsWith('karo.'), fehlt = (k) => weg(j, k) && !(mk === k && modus.typ === 'rein');
    const tat = (k) => (eigen(k) ? 'data-a="teil"' : 'data-a="blech"'), sicht = mk && !weg(j, mk) ? { ...j, raus: [...j.raus, mk] } : j; // das Blech in der Hand fliegt gleich, darunter liegt schon das Loch
    const feld = (k, d, klipp) => (d && !mk && !(eigen(k) && fehlt(k)) ? `<path class="flaeche ${wahl === k ? 'gewaehlt' : ''}" d="${d}" ${klipp} ${tat(k)} data-k="${k}"/>` : '');
    const neben = (id, d, klipp = '') => (d && !mk ? `<path class="flaeche neben ${info === id ? 'an' : ''}" d="${d}" ${klipp} data-a="erklaer" data-id="${id}" role="button" aria-label="${sagt(id, c)[0]}"/>` : '');
    const loch = (n) => { const q = p.teile.filter(([k]) => fehlt(k) && eigen(k)); return q.map((e) => neben(e[0] === 'karo.haube' ? 'motorraum' : 'kofferraum', e[n], n === 2 ? `clip-path="url(#${u})"` : '')).join(''); };
    const hand = mk && eigen(mk) ? `<g class="t" data-k="${mk}">${A.teil(c, mk.slice(5), j, zustand(j, c, mk))}</g>` : '';
    return `<svg viewBox="0 0 340 ${HOCH}" class="raum blech"><defs><clipPath id="${u}"><path d="${path(c.body)}"/></clipPath></defs>${malen(c, sicht)}
<g ${t(G.boden)}>${loch(2)}${p.teile.filter(([k]) => !/spiegel|griff/.test(k)).map(([k, , d]) => feld(k, d, /schweller/.test(k) || frei(c, k) ? '' : `clip-path="url(#${u})"`)).join('')}${p.extra.map(([id, d]) => neben(id, d, /reling|reserve|jstoss|jkotfl|rad/.test(id) ? '' : `clip-path="url(#${u})"`)).join('')}${p.teile.filter(([k]) => /spiegel|griff/.test(k)).map(([k, , d]) => feld(k, d, '')).join('')}</g>
<g ${t(G.mitte)}>${loch(3)}${p.teile.map(([k, , , d]) => feld(k, d, '')).join('')}${p.extra.map(([id, , d]) => neben(id, d)).join('')}${mk ? '' : `<path class="flaeche" d="${p.scheibe[0]}" data-a="grp" data-id="glas" role="button" aria-label="Scheibe &amp; Wischer"/>`}${hand}</g>
${p.teile.filter((q) => q[1]).map(([k, n, , , q]) => `<g class="stelle ${weg(j, k) ? 'offen' : ''}" ${tat(k)} data-k="${k}" role="button" tabindex="0" aria-label="${S(k, j)}">${zettel(q, n, wahl === k)}</g>`).join('')}${mk ? '' : `<g class="stelle" data-a="grp" data-id="glas" role="button" tabindex="0" aria-label="Scheibe &amp; Wischer">${zettel(p.scheibe[1], 'Scheibe')}</g>`}</svg>`;
  }
  const S = (k, j) => Spiel.teilname(k, j);
  /** Für den Knopf in der Leiste: das Auto von der Seite, die Bleche der Baugruppe s gelb */
  function klein(j, c, s) {
    const u = `a${++uid}`, l = plan(c).teile.filter(([k, t]) => t && k.startsWith(`${s}.`)), gelb = (q, klipp) => (q.length ? `<path d="${q.map((z) => z[2]).join('')}" fill="#f2b632" fill-opacity=".8" stroke="${O}" stroke-width="5" ${klipp}/>` : '');
    return `<svg viewBox="-8 ${-c.H - 4} ${c.L + 16} ${c.H + 12}"><defs><clipPath id="${u}"><path d="${path(c.body)}"/></clipPath></defs>${CarArt.draw(c.id, Karo.auto(j))}${gelb(l.filter(([k]) => !frei(c, k)), `clip-path="url(#${u})"`)}${gelb(l.filter(([k]) => frei(c, k)), '')}</svg>`;
  }
  /** Wo im Bild sitzt dieses Teil oder diese Baugruppe? In Prozent, für den Zoom */
  const mitte = (c, s, k) => { const p = plan(c), z = s === 'glas' ? [0, 0, 0, p.scheibe[1]] : p.zonen.find((q) => q[4] === k) || p.zonen.find((q) => q[0] === s); return z && [Math.round(z[3][0] / 3.4), Math.round(z[3][1] / HOCH * 100)]; };
  window.Aussen = { plan, malen, name: () => 'Karosserie', kurz, hinweis, sagt, bild, klein, mitte, alu, HOCH };
})();
