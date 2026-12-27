/* Schaltgetriebe: am Auto (kupplung), offen auf der Werkbank (schalt) und seine beiden Wellen in den Böcken (wellen).
   Drei Bauarten:
     QUER    zwei Wellen, darunter das Differential (Frontantrieb, Motor quer)
     ACHS    dieselben Wellen, aber der Achsantrieb sitzt gleich hinter der Kupplung und dreht quer dazu (Audi mit Längsmotor, Subaru, Porsche)
     LAENGS  Haupt- und Vorgelegewelle, hinten geht die Kardanwelle ab (Heckantrieb). Sie selbst gehört zum Antriebsstrang (strang.js).
     GRUPPE  drei Radpaare, zweimal verwendet, dahinter zwei Ritzel und eine Gruppenmuffe (Smart, Feld softip). Zwei Elektromotoren kuppeln und schalten, gezeichnet in smart.js.
   Jedes Stück einer Welle steht als [Art, x, Breite, Halbmesser, …, Kennung] in der Tabelle. Mit Kennung lässt es sich einzeln abziehen.
   offen(j) sagt, ab wann es eine Baugruppe gibt: Auf der Werkbank liegt nur, was ausgebaut ist.
   Aufbau und Reihenfolge sind vereinfacht nach öffentlich beschriebenen Getrieben dieser Art gezeichnet. */
(() => {
  const { box, disc, ring, P, L, rays, vf, gear, hose, circle, grund } = Zeichne, O = '#23282b', DUNKEL = '#2a2f32', S = SCENES;
  const f1 = (x) => (Math.round(x * 10) / 10).toString(), ist = (j, k) => !!j && j.raus.includes(k), drin = (j) => !ist(j, 'kupplung.getriebe');
  const verlauf = (id, f) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${f.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  window.DEFS = window.DEFS.replace('</defs>', `${verlauf('gStahl', [[0, '#4b565c'], [.14, '#a4b0b5'], [.34, '#f1f5f6'], [.6, '#b0bbc0'], [.87, '#6d787f'], [1, '#414b50']])}${verlauf('gDunk', [[0, '#262d30'], [.16, '#66727a'], [.35, '#b7c1c6'], [.6, '#717d84'], [1, '#262d30']])}${verlauf('gMess', [[0, '#7b581b'], [.16, '#d8ab4a'], [.35, '#ffe49a'], [.6, '#cf9c39'], [1, '#6f4e16']])}${verlauf('gHolz', [[0, '#c69a63'], [1, '#a87b46']])}</defs>`);

  // ---------- Stücke von der Seite: x links, y Achse, w Breite, r Halbmesser ----------
  const lauf = (x, y, w, r, f = 'url(#gStahl)', rx = 1.5) => `<rect x="${f1(x)}" y="${f1(y - r)}" width="${f1(w)}" height="${f1(2 * r)}" rx="${rx}" fill="${f}" stroke="${O}" stroke-width="1.400"/>`;
  /** Linien rund um einen Zylinder: am Rand liegen sie dichter. s = Schräge der Zähne, dreh = Drehung in Zähnen */
  const rund = (x, y, w, r, n, s = 0, farbe = O, b = 1.1, o = .6, dreh = 0) => { let d = ''; for (let i = 0; i < n; i++) { const a = (((i + .5 + dreh) % n + n) % n / n - .5) * 3.05, q = Math.cos(a); d += `M${f1(x + 1)} ${f1(y + Math.sin(a) * r - s * q)}l${f1(w - 2)} ${f1(2 * s * q)}`; } return L(d, farbe, b, o); };
  const zaehne = (r) => Math.max(6, Math.round(r / 2.7));
  const rad = (x, y, w, r, s = 3, dreh = 0) => lauf(x, y, w, r) + rund(x, y, w, r, zaehne(r), s, O, 1.1, .6, dreh) + L(`M${f1(x + 2.4)} ${f1(y - r + 2)}V${f1(y + r - 2)}M${f1(x + w - 2.4)} ${f1(y - r + 2)}V${f1(y + r - 2)}`, '#fff', 1, .45);
  const klaue = (x, y, w, r) => lauf(x, y, w, r, 'url(#gDunk)', .8) + rund(x, y, w, r, Math.round(r / 2), 0, '#eef3f4', 1, .55);
  const messing = (x, y, w, r) => lauf(x, y, w, r, 'url(#gMess)', .8) + rund(x, y, w, r, Math.round(r / 2), 0, '#5b400f', 1, .5);
  /** Synchroneinheit: Messingring, Schiebemuffe mit Nut für die Gabel, Messingring. rz = die Muffe trägt die Zähne vom Rückwärtsgang */
  const syn = (x, y, w, r, rz) => { const b = w * .16, m = x + b, q = w - 2 * b; return messing(x, y, b, r * .86) + messing(x + w - b, y, b, r * .86) + lauf(m, y, q, r * .9, 'url(#gDunk)') + (rz ? rad(m, y, q * .62, r, 0) + lauf(m + q * .8, y, q * .2, r) : lauf(m, y, q * .3, r) + lauf(m + q * .7, y, q * .3, r) + rund(m, y, q * .3, r, 9, 0, O, 1, .3) + rund(m + q * .7, y, q * .3, r, 9, 0, O, 1, .3)); };
  /** Wälzlager, aufgeschnitten: Außenring, Rollen, Innenring */
  const lager = (x, y, w, r, ri) => { const a = Math.max(3.4, r * .16), h = r - a - ri - 3; return lauf(x + .8, y, w - 1.6, r - 1, '#1d2326') + [-1, 1].map((v) => { const o = v < 0 ? y - r + a : y + ri + 3; return `<rect x="${f1(x + w * .18)}" y="${f1(o + .6)}" width="${f1(w * .64)}" height="${f1(h - 1.2)}" rx="2.500" fill="url(#gStahl)" stroke="${O}" stroke-width="1"/>`; }).join('') + `<rect x="${f1(x)}" y="${f1(y - r)}" width="${f1(w)}" height="${f1(a)}" rx="1.500" fill="#dfe6e8" stroke="${O}" stroke-width="1.200"/><rect x="${f1(x)}" y="${f1(y + r - a)}" width="${f1(w)}" height="${f1(a)}" rx="1.500" fill="#8f9ba0" stroke="${O}" stroke-width="1.200"/>` + lauf(x, y, w, ri + 3); };
  const keil = (x, y, w, r) => lauf(x, y, w, r) + rund(x, y, w, r, 6, 0, O, 1.2, .55);
  /** Kegelritzel: Es treibt das Tellerrad im rechten Winkel an */
  const kegel = (x, y, w, r) => `<path d="M${f1(x)} ${f1(y - r * .5)}L${f1(x + w)} ${f1(y - r)}V${f1(y + r)}L${f1(x)} ${f1(y + r * .5)}Z" fill="url(#gStahl)" stroke="${O}" stroke-width="1.400"/>` + L([-.7, -.35, 0, .35, .7].map((q) => `M${f1(x + 1)} ${f1(y + q * r * .5 + 2)}L${f1(x + w - 1)} ${f1(y + q * r - 3)}`).join(''), O, 1.1, .6);
  const tx = (x, y, t, g = 15, f = '#5b6862', an = 'middle') => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="${g}" font-family="Barlow Condensed" font-weight="600" fill="${f}">${t}</text>`;
  const bank = (y = 376, wand = '#dbe1d8') => `<rect width="360" height="400" fill="${wand}"/><rect x="-60" y="${y}" width="480" height="${440 - y}" fill="url(#gHolz)"/><path d="M-60 ${y}H420" stroke="#6b4a22" stroke-width="2.500"/><path d="M0 ${y + 11}q90 -5 180 1t180 -2" stroke="#8a6231" stroke-width="1.200" fill="none" opacity=".6"/>`;

  // ---------- Bauarten ----------
  const QUER = {
    ein: [['welle', 14, 326, 8], ['keil', 14, 40, 9.5], ['lager', 82, 13, 22, 9], ['rad', 112, 20, 24], ['rad', 141, 16, 21, 0], ['rad', 166, 20, 34], ['keil', 302, 36, 9.5],
      ['rad', 196, 20, 42, 3, 'r', 'rad3'], ['syn', 221, 26, 36, 0, '', 'syn34'], ['rad', 252, 20, 48, 3, 'l', 'rad4'], ['lager', 278, 14, 30, 12, '', 'elager']],
    aus: [['welle', 80, 250, 11], ['lager', 82, 13, 25, 12], ['rad', 98, 12, 19], ['keil', 302, 26, 11],
      ['rad', 112, 20, 66, -3, 'r', 'rad1'], ['syn', 137, 24, 54, 1, '', 'syn12'], ['rad', 166, 20, 56, -3, 'l', 'rad2'], ['fest', 196, 76, 48, 42, '', 'fest34'], ['lager', 278, 14, 30, 13, '', 'alager']],
    gabel: [[234, 0, 36], [149, 1, 54]],
  };
  const ACHS = {
    ein: [['welle', -62, 402, 8], ['keil', -62, 40, 9.5], ...QUER.ein.slice(2)],
    aus: [['kegel', 50, 31, 21], ...QUER.aus.filter((e) => e[1] !== 98)],
    gabel: QUER.gabel,
  };
  const LAENGS = {
    ein: [['welle', 14, 110, 8], ['welle', 118, 228, 11], ['keil', 14, 40, 9.5], ['lager', 82, 13, 26, 9], ['rad', 102, 20, 28], ['klaue', 122, 4, 22], ['keil', 302, 42, 11],
      ['syn', 129, 25, 36, 0, '', 'syn34'], ['rad', 159, 20, 42, 3, 'l', 'rad3'], ['rad', 186, 20, 56, 3, 'r', 'rad2'], ['syn', 211, 25, 52, 0, '', 'syn12'], ['rad', 241, 20, 66, 3, 'l', 'rad1'], ['lager', 276, 16, 32, 13, '', 'elager']],
    aus: [['welle', 80, 256, 10], ['lager', 82, 13, 24, 11], ['rad', 102, 20, 62, -3], ['rad', 159, 20, 48, -3], ['rad', 186, 20, 34, -3], ['rad', 241, 20, 24, -3], ['keil', 302, 30, 10], ['lager', 276, 16, 28, 12, '', 'alager']],
    gabel: [[141, 0, 36], [223, 0, 52]],
  };
  const GRUPPE = {
    ein: [['welle', 14, 240, 8], ['keil', 14, 40, 9.5], ['lager', 82, 13, 22, 9], ['rad', 100, 18, 24], ['rad', 145, 18, 35], ['rad', 169, 14, 19, 0], ['rad', 191, 18, 45], ['lager', 216, 14, 28, 9, '', 'elager']],
    aus: [['welle', 80, 232, 11], ['lager', 82, 13, 25, 12],
      ['rad', 100, 18, 66, -3, 'r', 'rad1'], ['syn', 122, 19, 52, 0, '', 'syn12'], ['rad', 145, 18, 55, -3, 'l', 'rad2'], ['syn', 167, 20, 44, 1, '', 'syn34'], ['rad', 191, 18, 45, -3, 'l', 'rad3'],
      ['rad', 218, 16, 22, -3, 'r', 'ritz1'], ['syn', 238, 18, 30, 0, '', 'syng'], ['rad', 260, 16, 34, -3, 'l', 'ritz2'], ['lager', 282, 14, 28, 12, '', 'alager']],
    gabel: [[131, 1, 52], [177, 1, 44], [247, 1, 30]],
  };
  const laengs = (c) => !!c.heck && !c.heckmotor, achs = (c) => /^(a4|p911|kaefer|forester|ente)$/.test(c.id), stange = (c) => /^(golf2|forester|p206|astra|civic|clio|ka)$/.test(c.id) || laengs(c), bau = (c) => (c.softip ? GRUPPE : laengs(c) ? LAENGS : achs(c) ? ACHS : QUER), E = 138, A = 228;
  const sechs = (c) => c.getriebe[0] === '6', schaltet = (c) => /-Gang$/.test(c.getriebe) && c.sprit !== 'E';
  /* Beim BMW ist der fünfte Gang der direkte. Darum sitzen dort 5 und 6 vorn und 3 und 4 hinten im Anbau. */
  const direkt5 = (c) => laengs(c) && /BMW/.test(c.marke) && c.id !== 'e30', vorn = (c) => (!direkt5(c) ? '3./4. Gang' : sechs(c) ? '5./6. Gang' : '4./5. Gang'), hinten = (c) => (sechs(c) ? (direkt5(c) ? '3./4. Gang' : '5./6. Gang') : direkt5(c) ? '3. Gang' : '5. Gang'), dritt = (c) => (!direkt5(c) ? '3. Gang' : sechs(c) ? '6. Gang' : '4. Gang');
  /** Ein Stück zeichnen. v = [Maßstab, Versatz x, Achse y], dreh = Drehung in Zähnen */
  function stueck([t, x0, w0, r0, q, kl], [m, dx, y], dreh = 0) {
    const x = x0 * m + dx, w = w0 * m, r = r0 * m, k = 4 * m;
    if (t === 'welle') return lauf(x, y, w, r); if (t === 'keil') return keil(x, y, w, r); if (t === 'klaue') return klaue(x, y, w, r); if (t === 'lager') return lager(x, y, w, r, q * m); if (t === 'syn') return syn(x, y, w, r, q); if (t === 'kegel') return kegel(x, y, w, r);
    if (t === 'fest') return rad(x, y, 20 * m, r, -3 * m, dreh) + lauf(x + 20 * m, y, 36 * m, 15 * m) + rad(x + 56 * m, y, 20 * m, q * m, -3 * m, dreh * q / r0);
    return (kl === 'l' ? klaue(x - k, y, k, r * .74) : '') + rad(x, y, w, r, (q === undefined ? 3 : q) * m, dreh) + (kl === 'r' ? klaue(x + w, y, k, r * .74) : '');
  }
  const welle = (liste, v, nur) => liste.filter((e) => nur !== 'fest' || !e[6]).map((e) => stueck(e, v)).join('');
  const eintrag = (c, id) => { const b = bau(c), w = b.ein.some((e) => e[6] === id) ? 'ein' : 'aus'; return [w, b[w].find((z) => z[6] === id)]; };
  const wo = (c, id) => (eintrag(c, id)[0] === 'ein' ? 'schalt.ewelle' : 'schalt.awelle');

  // ---------- Bild auf der Werkbank ----------
  /* Beim Achsantrieb hinter der Kupplung rückt alles andere nach rechts, beim Heckantrieb braucht hinten die Verlängerung Platz. Beides wird dafür kleiner gezeichnet. */
  const AB = (c) => (achs(c) ? [60, 36, .83] : laengs(c) ? [4, 46, .88] : null), punkte = (l) => (c) => l.map((p) => punkt(c, p));
  const gr = (c, s) => { const v = AB(c); return v ? `<g transform="translate(${v[0]} ${v[1]}) scale(${v[2]})">${s}</g>` : s; }, punkt = (c, [x, y]) => { const v = AB(c); return v ? [v[0] + x * v[2], v[1] + y * v[2]] : [x, y]; };
  const DIFF = [86, 242]; // Mitte vom Tellerrad beim ACHS-Getriebe
  /** Vorderer Teil: Kupplungsglocke, aufgeschnitten, und die Wand mit den Lagersitzen */
  const trichter = () => P('M14 34L86 58V350L14 376Z', '#454f53') + P('M8 28H24L92 52V72L24 50H8Z') + P('M8 382H24L92 356V334L24 360H8Z') + L('M34 41v13M56 49v13M34 357v13M56 349v13', O, 1.4, .45);
  const glocke = (c) => (achs(c)
    ? P('M12 34H34V378H12Z', '#454f53') + P('M6 26H40V44L30 40H6Z') + P('M6 386H40V368L30 372H6Z') + P('M40 60H128V340H40Z', '#454f53') + P('M34 50H134V66H34Z') + P('M34 334H134V350H34Z') + P('M34 50h10v300h-10z')
    : gr(c, trichter()))
    + gr(c, P('M80 52h14v304h-14z') + disc(87, 66, 3.5, '#3a4145') + disc(87, 342, 3.5, '#3a4145') + box(78, E - 26, 18, 52, 3, '#6f7a80') + box(78, A - 29, 18, 58, 3, '#6f7a80'));
  /** Tellerrad mit Korb. Quer liegt es unter den Wellen und zeigt die Kante, beim ACHS-Getriebe sieht man es von vorn */
  const tellerrad = (c) => (achs(c)
    ? gear(DIFF[0], DIFF[1], 40, 34, 'url(#mStahl)', .62) + disc(DIFF[0], DIFF[1], 23, 'url(#mGuss)') + rays(DIFF[0], DIFF[1], 8, () => '<circle cy="-28" r="2.800" fill="#30373b"/>') + disc(DIFF[0], DIFF[1], 9, '#3a4145')
    : lauf(60, 300, 34, 13) + keil(60, 300, 14, 12) + lauf(152, 300, 26, 13) + lauf(114, 300, 36, 32, 'url(#gDunk)', 5) + rad(97, 300, 17, 53, 4) + [-22, 0, 22].map((d) => disc(120, 300 + d, 3.6, '#c9d1d4', 1)).join(''));
  const gabel = (c) => { const g = bau(c).gabel, zwei = g[1][1]; return lauf(96, 84, 194, 4) + (zwei ? lauf(96, 326, 104, 4) : lauf(96, 74, 194, 4)) + g.map(([x, unten, r], i) => { const a = unten ? A : E, y = unten ? 326 : i && !zwei ? 74 : 84, v = unten ? -1 : 1, z = a - v * (r - 5); return P(`M${x - 13} ${y - 8 * v}h26v${17 * v}l-6 ${10 * v}V${z}q8 ${26 * v} 1 ${r * .8 * v}h-12q-9 ${-14 * v} -2 ${-r * .8 * v}V${y + 19 * v}l-7 ${-10 * v}z`, '#b9884a') + L(`M${x - 6} ${y}h12`, '#5b3d14', 2.4, .6); }).join(''); };
  const gehaeuse = (c) => (achs(c) ? P('M34 50H136V350H34Z') + vf(44, 58, 84, 26, 5) + disc(...DIFF, 52, '#c2cacd') + rays(...DIFF, 8, () => '<circle cy="-44" r="3.600" fill="#59646a"/>') + disc(...DIFF, 26, '#6f7a80') + disc(...DIFF, 15, '#30373b') : '')
    + gr(c, P(!laengs(c) ? 'M94 56H284L300 70V292L286 306H206V348Q200 356 190 356H94Z' : 'M94 56H284L300 70V292L286 306H94Z') + (laengs(c) || achs(c) ? '' : disc(134, 302, 34, '#aab4b8') + L('M110 330H188', O, 1.3, .35) + lauf(204, 300, 15, 24, 'url(#gStahl)', 3)) + vf(112, 74, 172, 40, 8) + L('M108 126H290M108 238H290', O, 1.3, .35) + L('M112 128H288', '#fff', 2, .4) + `<g opacity=".55">${tx(200, 192, c.getriebe.toUpperCase(), 34, '#59656a')}</g>`);
  const schaltdom = () => lauf(197, 40, 14, 38, 'url(#gDunk)') + P('M170 52h68q5 0 5 5v11h-78v-11q0 -5 5 -5z') + P('M198 6h13l44 8q7 3 4 10l-6 2l-48 -8h-7z', '#59656a') + disc(254, 19, 5, '#c9a24a') + disc(226, 47, 7, 'url(#mStahl)');
  /** Radsatz im Anbau hinten. Mit sechs Gängen sind es zwei Paare und die Synchroneinheit dazwischen. */
  const anbau = (c) => (sechs(c) ? rad(303, E, 11, 52) + klaue(314, E, 3, 34) + syn(317, E, 14, 33) + klaue(331, E, 3, 34) + rad(334, E, 10, 57) + lauf(344, E, 3, 13, '#dfe6e8') + rad(303, A, 11, 38, -3) + lauf(314, A, 20, 16) + rad(334, A, 10, 33, -3)
    : rad(304, E, 17, 54) + klaue(321, E, 4, 36) + syn(327, E, 16, 34) + lauf(343, E, 4, 13, '#dfe6e8') + rad(304, A, 17, 36, -3) + lauf(321, A, 4, 15, '#dfe6e8'));
  const deckel = (c, j) => (c.schnellgang ? Schnellgang.zwischen(j) : laengs(c) ? P('M298 70H336Q352 74 357 100L366 112H392V164H366L357 178V246Q352 286 322 292H298Z') + L('M318 80v202M340 84v190M368 122h22M368 154h22', O, 1.3, .35) + L('M348 96q5 4 5 14v124', '#fff', 2.2, .4) + lauf(391, E, 9, 22, 'url(#gDunk)', 2)
    : P('M298 74h14q40 2 42 26v170q-2 22 -42 24h-14z') + L('M316 80v208', O, 1.3, .4) + L('M330 96q14 4 14 14v150q0 8 -12 14', '#fff', 2.4, .45));

  /** Eine Synchroneinheit, auseinandergezogen: Ring, Nabe mit Sperrstücken, Schiebemuffe, Ring */
  const synbild = () => bank(106) + [
    [32, 38, 'Ring', messing(22, 104, 20, 62)],
    [116, 112, 'Nabe', lauf(96, 104, 40, 50, 'url(#gStahl)') + rund(96, 104, 40, 50, 15, 0, O, 1.2, .55) + lauf(104, 104, 24, 20, 'url(#gDunk)') + [-34, 0, 34].map((d) => box(103, 97 + d, 26, 13, 3, '#c9d1d4')).join('')],
    [208, 190, 'Schiebemuffe', lauf(182, 104, 52, 66, 'url(#gDunk)') + lauf(182, 104, 16, 74) + lauf(218, 104, 16, 74) + rund(182, 104, 16, 74, 13, 0, O, 1.1, .4) + rund(218, 104, 16, 74, 13, 0, O, 1.1, .4)],
    [272, 262, 'Ring', messing(262, 104, 20, 62)],
  ].map(([m, x, t, bild]) => `<g transform="translate(${x} 60) scale(.58) translate(${-m} -104)">${bild}</g>${tx(x, 121, t, 15, '#24312b')}`).join('');

  // ---------- Bild am Auto: dasselbe Getriebe von außen, kleiner ----------
  const AM = (c) => (laengs(c) ? [88, 60, .62] : [90, 62, .67]), am = (c, x, y) => { const [a, b, m] = AM(c); return [a + x * m, b + y * m]; };
  const glockrand = () => box(6, 26, 11, 360, 3) + [50, 128, 284, 362].map((y) => disc(11.5, y, 4.5, '#59646a')).join('');
  const mantel = (c) => (achs(c) ? P('M10 30L40 46V354L10 380Z') + glockrand() : gr(c, P('M10 30L92 54V354L10 380Z') + vf(24, 70, 62, 270, 4) + glockrand()));
  const aussen = (c, j) => { const [a, b, m] = AM(c); return `<g transform="translate(${a} ${b}) scale(${m})">${mantel(c)}${gr(c, schaltdom())}${gehaeuse(c)}${gr(c, deckel(c, j))}</g>`; };
  /** Wo die Antriebs- oder Kardanwelle ans Getriebe geht */
  const flansch = (c) => (achs(c) ? am(c, ...DIFF) : laengs(c) ? am(c, ...punkt(c, [400, E])) : c.softip ? am(c, 304, 306) : am(c, 219, 300));
  const seilzug = (c) => /^(golf2|kaefer|twingo|clio|p206|jimny|xantia|trabant|ente|v240)$/.test(c.id), selbst = (c) => /^(twingo|clio|p206|xantia)$/.test(c.id), // selbst: Das Seil stellt sich selbst nach
    zentral = (c) => /^(corsa|ka|astra|zafira|focus|v70|mustang|duster|sprinter)$/.test(c.id), ZMS = (c) => /^(golf7|zafira|sprinter|focus|alfa147|a4|e90|octavia|superb|p911|t5|golf4|e46|duster|passat)$/.test(c.id);
  /* Ist das Getriebe weg, zeigt eine Lupe unten rechts die Stelle, an der die Welle hineingeht */
  const LUPE = [300, 322];
  const lupe = (c) => `<circle cx="${LUPE[0]}" cy="${LUPE[1]}" r="56" fill="#aab4b8" stroke="${O}" stroke-width="2.500"/>` + rays(...LUPE, 6, () => '<path d="M0 -36V-52" stroke="#6f7a80" stroke-width="5"/>') + disc(...LUPE, 31, 'url(#mGuss)') + disc(...LUPE, 25, '#1f2427') + tx(LUPE[0], 393, laengs(c) ? 'Getriebeausgang' : 'Getriebe, Wellenseite', 15, '#e3e7dc');

  const antrieb = {
    quer: (c) => { const [x, y] = flansch(c); return box(-6, y + 58, 84, 11, 4, 'url(#mStahl)') + P(`M70 ${y + 50}l24 -4v34l-24 -4z`, DUNKEL) + box(x, y - 18, 26, 36, 6, '#4b5558') + P(`M${x + 26} ${y - 16}l30 9v14l-30 9z`, DUNKEL) + vf(x + 28, y - 11, 24, 22, 4) + box(x + 55, y - 7, 100, 14, 4, 'url(#mStahl)'); },
    achs: (c) => { const [x, y] = flansch(c); return disc(x, y, 27, '#4b5558') + rays(x, y, 6, () => '<circle cy="-20" r="3.600" fill="#c9d1d4" stroke="#23282b"/>') + disc(x, y, 13, DUNKEL) + disc(x, y, 7, 'url(#mStahl)'); },
    laengs: (c) => { const [x, y] = flansch(c); return box(x, y - 20, 8, 40, 3, 'url(#mStahl)') + box(x + 8, y - 17, 9, 34, 4, DUNKEL) + box(x + 17, y - 20, 8, 40, 3, 'url(#mStahl)') + box(x + 25, y - 12, 60, 24, 5, 'url(#mGuss)'); },
  };
  const art = (c) => (laengs(c) ? 'laengs' : achs(c) ? 'achs' : 'quer');
  const hebelort = (c) => am(c, ...punkt(c, [254, 19]));
  /** Schaltstange, die mit einer Pfanne aus Kunststoff auf der Kugel am Hebel sitzt */
  const kugelstange = (x, y, a, b) => L(`M${x} ${y}L${x + a} ${y + b}`, O, 8.5) + L(`M${x} ${y}L${x + a} ${y + b}`, '#b9c2c5', 5.5) + disc(x, y, 9, DUNKEL) + disc(x, y, 3.8, '#dfe5e7', 1);
  /** Die obere Stange ist von ihrer Kugel gesprungen und hängt herunter */
  const pfanneAb = (j) => !!j && !!Spiel.leidet(j, 'schaltkugel') && !['kupplung.pfanne', 'kupplung.seil', 'c:kupplung.pfanne'].some((k) => j.done.includes(k));
  const pfannenort = (c, j) => { const [x, y] = hebelort(c); return pfanneAb(j) ? [x + 24, y + 36] : [x, y]; };
  const kugelstangen = (c, j) => { const [x, y] = hebelort(c), [a, b] = pfannenort(c, j); return (pfanneAb(j) ? disc(x, y, 5, 'url(#mStahl)') : '') + kugelstange(a, b, x + 92 - a, y - 30 - b) + kugelstange(x - 12, y + 12, 104, 2); };
  /** Schalter vom Rückfahrlicht: hinten im Gehäuse, über dem Ölstand */
  const rfort = (c) => (laengs(c) ? [266, 213] : [305, 178]);
  S.kupplung = {
    name: 'Getriebe & Kupplung', lift: 1, wenn: schaltet,
    bg: (c, j) => grund('#59625f') + P('M-10 62H84Q96 62 96 74V300L82 318H-10Z', Motorbau.B(c).guss ? 'url(#mGuss)' : 'url(#mAlu)') + P('M-10 318H78L70 352H-10Z') + L('M-10 96H96M-10 284H96', O, 1.3, .35) + (drin(j) ? '' : disc(110, 190, 20, '#33393c') + lupe(c)) + (laengs(c) && !ist(j, Strang.anschluss(c)) ? antrieb.laengs(c) : ''),
    teile: [
      { id: 'kwring', name: 'Kurbelwellen-Dichtring hinten', d: (c, j) => (drin(j) ? '' : disc(118, 190, 30, DUNKEL) + disc(118, 190, 18, 'url(#mStahl)')), need: ['kupplung.schwung'], min: 25, preis: 16, fit: 'code', toolrein: 'eintreiber' },
      { id: 'schwung', name: 'Schwungrad', nenn: (c) => (ZMS(c) ? 'Zweimassenschwungrad' : 'Schwungrad'), d: (c, j) => (drin(j) ? '' : gear(136, 190, 88, 60, 'url(#mGuss)', .2) + ring(136, 190, 60, 2, '#30373a') + rays(136, 190, 6, () => '<circle cy="-24" r="4" fill="#23282b"/>')), need: ['kupplung.scheibe'], bolts: circle(136, 190, 26, 6), nm: 60, winkel: [90], kreuz: 1, min: 30, preis: 290, fit: 'code', toolrein: 'dreh' },
      { id: 'scheibe', name: 'Kupplungssatz', d: (c, j) => (drin(j) ? '' : disc(150, 190, 72, '#8a6a50') + rays(150, 190, 16, () => '<path d="M0 -70v26" stroke="#4d3a2b" stroke-width="2"/>') + disc(150, 190, 40, 'url(#mStahl)') + rays(150, 190, 4, () => '<rect x="-6" y="-34" width="12" height="14" rx="3" fill="#4f7fa8" stroke="#23282b"/>') + disc(150, 190, 11, '#3a4145')), need: ['kupplung.druck'], min: 15, preis: 165, fit: 'code', tool: 'getr' },
      { id: 'druck', name: 'Druckplatte', d: (c, j) => (drin(j) ? '' : disc(166, 190, 78, 'url(#mGuss)') + disc(166, 190, 56, '#aeb7ba') + rays(166, 190, 18, () => '<path d="M0 -54L0 -20" stroke="#4b5357" stroke-width="3"/>') + disc(166, 190, 16, '#33393c')), need: ['kupplung.getriebe'], bolts: circle(166, 190, 69, 6), nm: 22, kreuz: 1, min: 20, preis: 0 },
      { id: 'ausruecker', name: 'Ausrücklager', nenn: (c) => (zentral(c) ? 'Zentralausrücker' : 'Ausrücklager'), d: (c, j) => (drin(j) ? '' : (zentral(c) ? L('M222 190Q262 176 262 132', DUNKEL, 6) + disc(262, 130, 6, '#c9a24a') : '') + disc(222, 190, 22, 'url(#mStahl)') + disc(222, 190, 11, DUNKEL)), need: ['kupplung.getriebe'], bolts: [[222, 172], [222, 208]], nm: 12, min: 12, preis: 44, fit: 'code' },
      { id: 'getriebe', name: 'Schaltgetriebe', d: aussen, need: (c) => ['kupplung.anlasser', 'kupplung.welle', Strang.anschluss(c), 'kupplung.seil', 'kupplung.nehmer', 'kupplung.glager'], bolts: (c) => [50, 128, 284, 362].map((y) => am(c, ...(laengs(c) ? punkt(c, [11.5, y]) : [11.5, y]))), nm: 60, min: 120, preis: 780, fit: 'code', tool: 'getr', gruppen: ['dkupp', 'schalt', 'wellen'], ohneOel: 'getr', hinweis: 'Ausgebaut kommt es auf die Werkbank. Dort lässt es sich bis zum letzten Zahnrad zerlegen.' },
      { id: 'simmerg', name: 'Simmerring am Getriebeausgang', nenn: (c) => (c.schnellgang ? 'Simmerring hinten am Schnellgang' : laengs(c) ? 'Simmerring am Getriebeausgang' : 'Simmerring der Antriebswelle'), sitzt: (c) => (c.schnellgang ? 'strang.od' : ''), d: (c, j) => { if (c.schnellgang && j && ist(j, 'strang.od')) return ''; if (!drin(j)) return disc(...LUPE, 25, DUNKEL) + ring(...LUPE, 20, 2, '#8d979b') + ring(...LUPE, 15, 1.5, '#59646a') + disc(...LUPE, 11, '#1a1e20'); const [x, y] = flansch(c); return achs(c) ? disc(x, y, 19, DUNKEL) + ring(x, y, 14, 2, '#8d979b') + disc(x, y, 9, '#1a1e20') : `<ellipse cx="${x}" cy="${y}" rx="8" ry="18" fill="${DUNKEL}" stroke="${O}" stroke-width="1.600"/><ellipse cx="${x + 1.5}" cy="${y}" rx="5" ry="12" fill="#1a1e20" stroke="#8d979b" stroke-width="2"/>`; }, need: (c) => (laengs(c) ? [Strang.anschluss(c), 'strang.scheibe'] : ['kupplung.welle']), min: 20, preis: 12, fit: 'mm', lager: 1, toolrein: 'eintreiber', nass: 'getr' },
      { id: 'ablassg', name: 'Ablassschraube am Getriebe', d: (c, j) => { const [x, y] = drin(j) ? am(c, ...punkt(c, [258, laengs(c) ? 272 : 252])) : [LUPE[0] + 34, LUPE[1] + 34]; return disc(x, y, 9, 'url(#mStahl)') + P(`M${x - 4.5} ${y - 2.6}L${x} ${y - 5.2}L${x + 4.5} ${y - 2.6}V${y + 2.6}L${x} ${y + 5.2}L${x - 4.5} ${y + 2.6}Z`, '#30373b', 1); }, bolts: (c, j) => [drin(j) ? am(c, ...punkt(c, [258, laengs(c) ? 272 : 252])) : [LUPE[0] + 34, LUPE[1] + 34]], nm: 30, min: 10, preis: 0, nass: 'getr' },
      { id: 'glager', name: 'Getriebelager', d: (c) => { if (laengs(c)) { const [x, y] = am(c, ...punkt(c, [244, 308])); return P(`M${x - 22} ${y - 4}h44l8 16h-60z`, '#59646a') + box(x - 15, y + 12, 30, 15, 4, DUNKEL) + box(x - 70, y + 27, 150, 13, 4, '#4b5558'); } const [x, y] = am(c, ...punkt(c, [286, 70])); return P(`M${x - 14} ${y - 4}l12 -14h28l10 16l-4 14h-34z`, '#59646a') + disc(x + 34, y - 6, 19, 'url(#mGuss)') + disc(x + 34, y - 6, 13, DUNKEL) + disc(x + 34, y - 6, 5, 'url(#mStahl)'); }, bolts: (c) => { if (laengs(c)) { const [x, y] = am(c, ...punkt(c, [244, 308])); return [[x - 58, y + 33], [x + 68, y + 33]]; } const [x, y] = am(c, ...punkt(c, [286, 70])); return [[x - 4, y + 2], [x + 14, y - 10]]; }, nm: 60, winkel: [90], min: 20, preis: 62, fit: 'fin', hinweis: 'Es trägt das Getriebe mit. Vorher den Motor abstützen.' },
      { id: 'nehmer', name: 'Nehmerzylinder', nenn: (c) => (seilzug(c) ? 'Kupplungsseil' : zentral(c) ? 'Leitung zum Zentralausrücker' : 'Nehmerzylinder der Kupplung'), d: (c) => { const [x, y] = am(c, laengs(c) ? 58 : 62, laengs(c) ? 292 : achs(c) ? 330 : 284); return seilzug(c) ? L(`M${x - 6} ${y + 26}L${x + 6} ${y - 14}`, O, 9) + L(`M${x - 6} ${y + 26}L${x + 6} ${y - 14}`, '#8d979b', 5.5) + hose(`M${x - 6} ${y + 24}Q${x + 40} ${y + 56} 214 ${y + 36}T268 398`, 4, '#1f2426') + box(x + 14, y + 25, 16, 11, 3, '#c9a24a') : zentral(c) ? hose(`M${x - 2} ${y - 60}Q${x + 30} ${y - 92} ${x + 52} ${y - 200}`, 5, '#1f2426') + box(x - 13, y - 66, 24, 14, 4, '#c9a24a') : box(x - 14, y - 9, 40, 19, 6, 'url(#mAlu)') + P(`M${x - 14} ${y - 6}l-13 3v7l13 3z`, DUNKEL) + hose(`M${x + 26} ${y}Q${x + 52} ${y + 4} ${x + 50} ${y + 38}T${x + 74} 398`, 4.5, '#1f2426') + disc(x + 14, y - 13, 3.5, '#c9a24a'); }, bolts: (c) => { const [x, y] = am(c, laengs(c) ? 58 : 62, laengs(c) ? 292 : achs(c) ? 330 : 284); return seilzug(c) || zentral(c) ? [] : [[x - 6, y], [x + 18, y]]; }, nm: 20, min: 12, preis: 48, fit: 'fin', tun: { id: 'seil', label: 'Seil nachstellen', min: 10, wenn: (c) => seilzug(c) && !selbst(c), danach: (c) => `Nachgestellt. Am Pedal sind es wieder rund ${c.zweitakt ? 15 : 20} mm Leerweg.` } },
      { id: 'seil', name: 'Schaltseile', nenn: (c) => (stange(c) ? 'Schaltgestänge' : 'Schaltseile'), d: (c, j) => { const [x, y] = hebelort(c); return c.id === 'p206' ? kugelstangen(c, j) : /^(golf2|astra|clio|ka)$/.test(c.id) ? L(`M${x} ${y}L${x + 46} ${y - 20}L${x + 110} ${y - 34}`, O, 9) + L(`M${x} ${y}L${x + 46} ${y - 20}L${x + 110} ${y - 34}`, 'url(#mAlu)', 6) + disc(x + 46, y - 20, 6, '#c9a24a') + disc(x, y, 7, DUNKEL) : laengs(c) || c.id === 'forester' ? L(`M${x} ${y}L${x + 88} ${y - 8}`, O, 9) + L(`M${x} ${y}L${x + 88} ${y - 8}`, '#b9c2c5', 6) + disc(x, y, 7.5, DUNKEL) : hose(`M${x} ${y}Q${x + 44} ${y - 8} ${x + 60} ${y - 40}T${x + 108} ${y - 62}`, 4.5, '#1f2426') + hose(`M${x - 12} ${y + 12}Q${x + 50} ${y + 8} ${x + 68} ${y - 26}T${x + 108} ${y - 48}`, 4.5, '#1f2426') + box(x + 15, y - 9, 15, 26, 4, '#59646a') + disc(x, y, 7.5, DUNKEL) + disc(x - 12, y + 12, 6.5, DUNKEL); }, min: 15, preis: 76, fit: 'fin' },
      { id: 'pfanne', name: 'Kugelpfanne der Schaltstange', wenn: (c) => c.id === 'p206', d: (c, j) => { if (j && ist(j, 'kupplung.seil')) return ''; const [x, y] = pfannenort(c, j); return disc(x, y, 10, '#e9e7df') + disc(x, y, 4.2, pfanneAb(j) ? '#1b2124' : 'url(#mStahl)', 1.2); }, min: 8, preis: 6, fit: 'fin', lager: 1, norm: 1, hinweis: 'Eine Schale aus Kunststoff am Ende der Stange. Sie schnappt über die Kugel am Hebel vom Getriebe, eine Schraube gibt es nicht.', tun: { id: 'aufdruecken', label: 'Wieder auf die Kugel drücken', min: 4, danach: 'Klack. Sie sitzt, wackelt aber ein wenig.' } },
      { id: 'rfschalter', name: 'Schalter vom Rückfahrlicht', wenn: (c) => !c.softip && !schlicht(c) && Elektrik.schalter(c).includes('rueck'), d: (c, j) => { if (!drin(j)) return ''; const [x, y] = rfort(c); return hose(laengs(c) ? `M${x + 20} ${y}Q330 ${y + 4} 368 ${y + 26}` : `M${x + 20} ${y}Q346 ${y} 368 ${y - 24}`, 4, '#1f2426') + box(x - 9, y - 9, 18, 18, 3, '#c9a24a') + box(x + 8, y - 6, 14, 12, 3, DUNKEL); }, bolts: (c) => [rfort(c)], nm: 25, min: 12, preis: 18, fit: 'code', lager: 1, hinweis: 'Ist der Rückwärtsgang drin, drückt innen eine Schaltstange auf seinen Stift, und das Licht geht an. Er sitzt über dem Ölstand, es rinnt also nichts heraus.' },
      { id: 'welle', name: 'Antriebswellen', wenn: (c) => !laengs(c), d: (c) => antrieb[art(c)](c), need: ['rad.rad'], bolts: (c) => { const [x, y] = flansch(c); return achs(c) ? [0, 1, 2].map((i) => [x + Math.sin(i * 2.094) * 20, y - Math.cos(i * 2.094) * 20]) : [[x + 13, y - 11], [x + 13, y + 11]]; }, nm: 70, min: 30, preis: 145, fit: 'fin' },
      { id: 'anlasser', name: 'Anlasser', d: () => box(104, 40, 100, 44, 16, '#3a4246') + box(116, 22, 66, 22, 9, 'url(#mStahl)') + disc(104, 62, 14, 'url(#mGuss)'), bolts: [[116, 74], [194, 74]], nm: 45, min: 30, preis: 135, fit: 'code' },
    ],
  };

  S.schalt = {
    name: 'Getriebe auf der Werkbank', bank: 1, wenn: schaltet, offen: (j) => ist(j, 'kupplung.getriebe'),
    bg: (c) => bank() + glocke(c),
    teile: [
      { id: 'dlager', name: 'Differentiallager', nenn: (c) => (achs(c) ? 'Lager vom Achsantrieb' : 'Differentiallager'), wenn: (c) => !laengs(c), d: (c, j) => (achs(c) ? disc(...DIFF, 21, '#dfe6e8') + disc(...DIFF, 17, '#1d2326') + rays(...DIFF, 10, () => '<circle cy="-13.500" r="3" fill="#e4e9ea" stroke="#23282b"/>') + disc(...DIFF, 10, '#8f9ba0') : lager(81, 300, 13, 27, 13) + (ist(j, 'schalt.diff') ? lager(128, 349, 13, 27, 13) : lager(150, 300, 13, 27, 13))), need: ['schalt.diff'], min: 30, preis: 68, fit: 'mm', tool: 'abzieher' },
      { id: 'diff', name: 'Differential', nenn: (c) => (achs(c) ? 'Tellerrad mit Differential' : 'Differential'), wenn: (c) => !laengs(c), d: tellerrad, need: ['schalt.awelle'], min: 15, preis: 420, fit: 'fin', tun: { id: 'nieten', label: 'Nieten ausbohren, Tellerrad verschrauben', min: 95, kosten: 38, lose: 1, wenn: (c) => c.id === 'golf2', danach: 'Das Tellerrad hängt jetzt an hochfesten Schrauben statt an Nieten.' } },
      { id: 'awelle', name: 'Abtriebswelle', nenn: (c) => (laengs(c) ? 'Vorgelegewelle' : 'Abtriebswelle'), d: (c) => gr(c, welle(bau(c).aus, [1, 0, A])), need: ['schalt.ewelle'], min: 15, preis: 265, fit: 'code' },
      { id: 'ewelle', name: 'Eingangswelle', nenn: (c) => (laengs(c) ? 'Hauptwelle' : 'Eingangswelle'), d: (c) => gr(c, welle(bau(c).ein, [1, 0, E])), need: ['schalt.gabel', 'schalt.rueck'], min: 15, preis: 245, fit: 'code' },
      { id: 'rueck', name: 'Rücklaufrad', d: (c) => { const x = laengs(c) ? 268 : 134; return gr(c, lauf(x - 14, 181, 56, 5) + rad(x, 181, 22, 17, 0)); }, need: ['schalt.gehaeuse'], bolts: (c) => [punkt(c, [laengs(c) ? 304 : 170, 181])], nm: 25, min: 12, preis: 66, fit: 'code' },
      { id: 'gabel', name: 'Schaltgabeln', d: (c) => gr(c, gabel(c)), need: ['schalt.gehaeuse'], bolts: punkte([[106, 84], [282, 84]]), nm: 18, min: 20, preis: 88, fit: 'code' },
      { id: 'schaltw', name: 'Schaltwelle mit Rastierung', d: (c) => gr(c, schaltdom()), need: ['kupplung.getriebe'], bolts: punkte([[178, 60], [232, 60]]), nm: 25, min: 18, preis: 96, fit: 'code', tun: { id: 'feder', label: 'Neue Rastfeder und Kugel einsetzen', min: 15, kosten: 6, lose: 1, danach: 'Die Kugel rastet wieder hörbar ein.' } },
      { id: 'gehaeuse', name: 'Getriebegehäuse', d: gehaeuse, need: ['schalt.gang5', 'schalt.schaltw'], bolts: (c) => [[106, 68], [160, 66], [226, 66], [290, 90], [290, 262], [230, 298], [104, 150], [104, 252]].map((p) => punkt(c, p)), nm: 25, min: 35, preis: 340, fit: 'code' },
      { id: 'gang5', name: 'Radsatz 5. Gang', wenn: (c) => c.getriebe[0] !== '4', nenn: (c) => `${sechs(c) ? 'Radsätze' : 'Radsatz'} ${hinten(c)}`, d: (c) => gr(c, anbau(c)), need: ['schalt.deckel'], min: 30, preis: 178, fit: 'code', tool: 'abzieher', toolrein: 'platte' },
      { id: 'deckel', name: 'Getriebedeckel', nenn: (c) => (c.schnellgang ? 'Zwischengehäuse' : laengs(c) ? 'Getriebeverlängerung' : 'Getriebedeckel'), d: (c, j) => gr(c, deckel(c, j)), need: (c) => ['kupplung.getriebe', ...(c.schnellgang ? ['strang.od'] : [])], bolts: (c) => (c.schnellgang ? [[305, 84], [319, 84], [312, 182], [305, 280], [319, 280]] : [[305, 84], [340, laengs(c) ? 118 : 100], [345, 158], [laengs(c) ? 322 : 341, 256], [305, 284]]).map((p) => punkt(c, p)), nm: (c) => (c.schnellgang ? 42 : 22), min: 18, preis: 0, nass: 'getr' },
    ],
  };

  // ---------- Die Wellen allein, größer. Das linke Ende läuft aus dem Bild ----------
  const GROSS = (c) => (laengs(c) ? { ein: [1.42, -132, 112], aus: [1.42, -132, 296] } : { ein: [1.42, -132, 96], aus: [1.42, -132, 284] });
  const einzeln = (c, id) => { const [w, e] = eintrag(c, id); return e ? stueck(e, GROSS(c)[w]) : ''; };
  /* Was muss auf der Welle vorher herunter? Immer vom Lager her. */
  const KETTE = { rad4: 'elager', syn34: 'rad4', rad3: 'syn34', fest34: 'alager', rad2: 'fest34', syn12: 'rad2', rad1: 'syn12' }, KETTE_L = { rad3: 'syn34', rad1: 'elager', syn12: 'rad1', rad2: 'syn12' };
  const stufe = (id) => ({ id, d: (c, j) => (ist(j, wo(c, id)) ? einzeln(c, id) : ''), need: (c) => { const v = (laengs(c) ? KETTE_L : KETTE)[id]; return [wo(c, id), ...(v ? [`wellen.${v}`] : [])]; } });
  const bock = (x, y, h) => P(`M${x - 22} ${y + h}l8 ${-h}h7l7 12l7 -12h7l8 ${h}z`, '#4b6e8c');
  S.wellen = {
    name: 'Getriebewellen', bank: 1, wenn: schaltet, offen: (j) => ist(j, 'schalt.ewelle'),
    bg: (c, j) => { const g = GROSS(c), b = bau(c), eine = (w, k) => (ist(j, k) ? bock(18, g[w][2] + 10, 40) + bock(!c.softip ? 338 : w === 'ein' ? 214 : 304, g[w][2] + 10, 40) + welle(b[w], g[w], 'fest') : ''); return `<rect width="360" height="400" fill="#dbe1d8"/>${[g.ein[2] + 50, g.aus[2] + 50].map((y, i) => (i && !ist(j, 'schalt.awelle') ? '' : `<rect y="${y}" width="360" height="${i ? 80 : 9}" fill="url(#gHolz)"/><path d="M0 ${y}H360" stroke="#6b4a22" stroke-width="2"/>`)).join('')}${eine('ein', 'schalt.ewelle')}${eine('aus', 'schalt.awelle')}`; },
    teile: [
      { ...stufe('rad3'), name: 'Losrad 3. Gang', nenn: (c) => `Losrad ${dritt(c)}`, min: 12, preis: 142, fit: 'code' },
      { ...stufe('syn34'), name: 'Synchroneinheit 3./4. Gang', nenn: (c) => `Synchroneinheit ${vorn(c)}`, min: 20, preis: 118, fit: 'code', tool: 'seeger' },
      { ...stufe('rad4'), name: 'Losrad 4. Gang', wenn: (c) => !laengs(c), min: 12, preis: 148, fit: 'code' },
      { ...stufe('elager'), name: 'Lager der Eingangswelle', nenn: (c) => (laengs(c) ? 'Lager der Hauptwelle' : 'Lager der Eingangswelle'), min: 25, preis: 58, fit: 'mm', tool: 'abzieher', toolrein: 'platte' },
      { ...stufe('rad1'), name: 'Losrad 1. Gang', min: 12, preis: 155, fit: 'code' },
      { ...stufe('syn12'), name: 'Synchroneinheit 1./2. Gang', min: 20, preis: 126, fit: 'code', tool: 'seeger' },
      { ...stufe('rad2'), name: 'Losrad 2. Gang', min: 12, preis: 149, fit: 'code' },
      { ...stufe('fest34'), name: 'Festräder 3./4. Gang', wenn: (c) => !laengs(c), min: 25, preis: 168, fit: 'code', tool: 'presse' },
      { ...stufe('alager'), name: 'Lager der Abtriebswelle', nenn: (c) => (laengs(c) ? 'Lager der Vorgelegewelle' : 'Lager der Abtriebswelle'), min: 25, preis: 64, fit: 'mm', tool: 'abzieher', toolrein: 'platte' },
    ],
  };
  window.Getriebe = { laengs, stange, achs, schaltet, sechs, direkt5, seilzug, selbst, zentral, ZMS, bau, stueck, eintrag, GROSS, lauf, rad, rund, zaehne, klaue, messing, syn, synbild, lager, keil, bank, bock, tx, flansch, am, punkt, hebelort, LUPE, DIFF, E, A, vorn, hinten, dritt };
})();
