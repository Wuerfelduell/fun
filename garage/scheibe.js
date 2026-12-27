/* Windschutzscheibe und Wischer: Blick von vorn auf die Scheibe, die Haube ist offen.
   Hier steht alles zusammen: Zeichnung (SCENES.glas), Prüfungen, Beschwerden, Fehler. Die Handspiele dazu stehen in scheibenspiele.js.
   Die Scheibe hat bei jedem Auto ihre eigene Form (FORM). Der Fahrer sitzt links, von vorn gesehen also rechts im Bild. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf } = Zeichne, { mix } = CarArt, O = '#23282b', CX = 180;
  const weg = (j, k) => !!j && !!j.raus && j.raus.includes(`glas.${k}`), farbe = (j) => (j && j.farbe) || '#8d9aa3';
  const krank = (j, f, k) => !!Spiel.leidet(j, f) && !(j.neu && j.neu[`glas.${k}`]) && !(j.done && j.done.includes(`c:glas.${k}`));

  // ---------- Was dieses Auto hat ----------
  /** Golf II, Käfer, Trabant, Ente und Niva haben die Scheibe noch in einem Gummi, alle anderen sind geklebt */
  const gummi = (c) => /golf2|kaefer|trabant|niva|ente|e30|puchg/.test(c.id);
  /** Regensensor hinter dem Spiegel, Frontkamera für den Spurassistenten. Tesla erkennt Regen mit der Kamera. */
  const sensor = (c) => /golf7|focus|a4|e90|w204|s211|octavia|superb|passat|mini|p911|e46/.test(c.id), kamera = (c) => /golf7|focus|octavia|superb|model3/.test(c.id);
  /** Hier hängt der Spiegel am Dachrahmen statt an der Scheibe */
  const spiegelDach = (c) => /golf2|kaefer|trabant|ente|t4|mx5|jimny|w124|v240|e30|puchg/.test(c.id);
  /** Tönung am oberen Rand, wie sie bei US-Autos üblich ist */
  const keil = (c) => c.herkunft === 'us', hinten = (c) => !!c.heckmotor || (c.sprit === 'E' && !!c.heck);

  // ---------- Maße ----------
  /* Halbe Breite unten und oben, Oberkante, Unterkante, Radius der Ecken, Wölbung. 2,3 Bildpunkte sind ein Zentimeter. */
  const FORM = {
    smart: [140, 120, 48, 222, 26, 12],
    golf2: [152, 131, 66, 212, 15, 5], kaefer: [124, 111, 108, 206, 24, 3], ente: [137, 130, 114, 200, 13, 1], trabant: [138, 125, 108, 209, 20, 4], golf7: [166, 133, 56, 222, 17, 9], corsa: [164, 124, 46, 224, 20, 10], fabia: [160, 130, 58, 220, 17, 8], fiat500: [150, 121, 58, 216, 24, 10], twingo: [158, 128, 52, 222, 20, 8], focus: [166, 129, 54, 222, 19, 10],
    a4: [166, 131, 64, 220, 17, 10], e90: [163, 129, 64, 218, 17, 9], w204: [164, 131, 62, 219, 17, 9], s211: [167, 134, 60, 220, 17, 9], octavia: [166, 135, 56, 222, 16, 9], superb: [167, 135, 57, 223, 18, 9], passat: [166, 134, 57, 222, 18, 9], v70: [164, 134, 58, 220, 15, 8], mini: [150, 131, 74, 206, 20, 8], mx5: [154, 131, 88, 206, 17, 8], xantia: [168, 132, 58, 220, 18, 9], p206: [160, 128, 50, 222, 19, 9], berlingo: [168, 148, 40, 230, 18, 9], yaris: [158, 126, 50, 222, 20, 10], wj: [165, 136, 60, 220, 16, 8], e30: [156, 131, 68, 214, 14, 6], ka: [158, 124, 50, 224, 20, 10], puchg: [150, 146, 84, 202, 5, 0], panda: [153, 128, 52, 220, 18, 8], zafira: [168, 140, 48, 226, 18, 10], clio: [160, 128, 52, 222, 19, 9], sprinter: [178, 160, 36, 236, 16, 7], astra: [164, 131, 56, 220, 17, 9], alfa147: [166, 130, 58, 220, 19, 10], civic: [162, 129, 64, 218, 17, 9], v240: [158, 134, 72, 214, 11, 6],
    p911: [160, 121, 70, 218, 24, 11], prius: [168, 126, 42, 228, 20, 12], ptcruiser: [152, 125, 64, 214, 20, 9], c300: [163, 132, 84, 212, 15, 7], voyager: [170, 140, 42, 230, 18, 10], mustang: [161, 129, 78, 214, 17, 8], wrangler: [147, 143, 76, 206, 9, 1],
    model3: [166, 120, 42, 228, 22, 13], t4: [168, 155, 40, 232, 17, 6], t5: [171, 152, 36, 234, 18, 8], golf4: [165, 132, 58, 221, 17, 9], e46: [163, 130, 68, 217, 16, 9], jimny: [147, 137, 74, 210, 11, 3], niva: [150, 135, 82, 206, 13, 3], ram: [171, 146, 60, 223, 16, 8], w124: [161, 134, 64, 218, 14, 6], duster: [165, 136, 56, 222, 16, 7], forester: [165, 138, 54, 222, 15, 8], rx8: [161, 127, 76, 214, 18, 9], zoe: [165, 126, 44, 226, 21, 11],
  };
  const f1 = (x) => x.toFixed(1);
  /** Umriss der Scheibe, d Punkte nach innen versetzt (negativ nach außen), unten d2. Er beginnt und endet unten in der Mitte. */
  function umriss(c, d = 0, d2 = d) {
    const [bw0, tw0, t0, b0, r0, w] = FORM[c.id], bw = bw0 - d, tw = tw0 - d, t = t0 + d, b = b0 - d2, r = Math.max(4, r0 - d * .7), ll = Math.hypot(bw - tw, b - t), ux = (bw - tw) / ll * r, uy = (b - t) / ll * r, m = (bw - r) / 2;
    return `M${CX} ${f1(b + w)}Q${f1(CX - m)} ${f1(b + w)} ${f1(CX - bw + r)} ${f1(b)}Q${f1(CX - bw)} ${f1(b)} ${f1(CX - bw + ux)} ${f1(b - uy)}L${f1(CX - tw - ux)} ${f1(t + uy)}Q${f1(CX - tw)} ${f1(t)} ${f1(CX - tw + r)} ${f1(t)}Q${CX} ${f1(t - 2 * w)} ${f1(CX + tw - r)} ${f1(t)}Q${f1(CX + tw)} ${f1(t)} ${f1(CX + tw + ux)} ${f1(t + uy)}L${f1(CX + bw - ux)} ${f1(b - uy)}Q${f1(CX + bw)} ${f1(b)} ${f1(CX + bw - r)} ${f1(b)}Q${f1(CX + m)} ${f1(b + w)} ${CX} ${f1(b + w)}Z`;
  }
  /** Linke und rechte Kante der Scheibe auf der Höhe y */
  const kante = (c, y) => { const [bw, tw, t, b] = FORM[c.id]; return tw + (bw - tw) * (y - t) / (b - t); };
  const lenkx = CX + 82; // Mitte vom Lenkrad, 36 cm neben der Mitte
  /** Unterkante der Scheibe an der Stelle x, mit ihrer Wölbung */
  const unten = (c, x) => { const [bw, , , b, , w] = FORM[c.id], q = (x - CX) / bw; return b + w * (1 - q * q); };
  /** Bildausschnitt für die Handspiele: die ganze Scheibe mit den Wischern darunter */
  const ausschnitt = (c) => { const [, , t, b] = FORM[c.id]; return `0 ${t - 32} 360 ${b - t + 98}`; };

  // ---------- Wischer ----------
  /* Länge der Blätter in Millimetern, Fahrerseite zuerst. */
  const BLATT = { smart: [600, 500], golf2: [450, 450], kaefer: [280, 280], ente: [280, 280], trabant: [280, 280], golf7: [650, 450], corsa: [650, 400], fabia: [530, 450], fiat500: [600, 350], twingo: [650], focus: [710, 710], a4: [600, 500], e90: [600, 475], w204: [600, 600], s211: [650, 650], octavia: [600, 475], superb: [650, 400], passat: [600, 475], v70: [600, 530], mini: [475, 450], mx5: [450, 450], xantia: [650, 400], p206: [650, 400], berlingo: [650, 400], astra: [550, 480], alfa147: [600, 450], civic: [530, 480], e30: [500, 500], ka: [480, 430], yaris: [510, 380], wj: [530, 530], puchg: [400, 400], panda: [580, 400], zafira: [700, 550], clio: [530, 530], sprinter: [610, 535], v240: [400, 400], p911: [530, 530], prius: [650, 400], ptcruiser: [530, 500], c300: [550, 550], voyager: [700, 700], mustang: [550, 500], wrangler: [330, 330], model3: [650, 475], t4: [530, 510], t5: [600, 600], golf4: [530, 475], e46: [550, 500], jimny: [450, 400], niva: [350, 350], ram: [560, 560], w124: [600], duster: [600, 500], forester: [550, 475], zoe: [600, 350], rx8: [550, 475] };
  /** Lage der Wischer in Ruhe: Drehpunkt, Mitte vom Blatt, halbe Länge, Neigung. seite = -1, wenn das Blatt nach links zeigt */
  function wischer(c) {
    const l = BLATT[c.id], [bw] = FORM[c.id], h = l.map((x) => x * .115), gegen = c.id === 'focus';
    const eins = (px, s, q, hoch) => { const bx = px + s * (h[q] * .98 + 8), by = unten(c, bx) - 17 - hoch; return { px, py: unten(c, px) + 27, bx, by, h: h[q], s, w: Math.atan2(unten(c, bx + 20) - unten(c, bx - 20), 40) * 57.3 + s * -2 }; };
    if (gegen) return [eins(CX + bw - 16, -1, 0, 11), eins(CX - bw + 16, 1, 1, 0)];
    if (l.length < 2) return [eins(CX + 58, -1, 0, 3)];
    if (c.id === 'wrangler') return [eins(CX + 98, -1, 0, 2), eins(CX - 24, -1, 1, 2)];
    return [eins(CX + bw - 34, -1, 0, 9), eins(CX - bw + h[1] * 2 + 34, -1, 1, 0)];
  }
  /** Wo stehen die Wischer? Winkel in Grad aus der Ruhelage hinauf, je Arm. */
  const STAND = { stangeab: [38, 0], parkkontakt: [52, 52], armlose: [0, 17], wellefest: [24, 24] };
  const stand = (j) => { const v = Spiel.leidet(j, Object.keys(STAND).join(' ')); return !v || (v.done && Spiel.geloest(v)) ? [0, 0] : STAND[v.fehler]; };

  // ---------- Hintergrund ----------
  /** Dachkante, Säulen und das Blech unter der Scheibe */
  const schale = (c) => { const [bw, tw, t, b, , w] = FORM[c.id]; return `M${CX - tw - 21} ${t + 26}Q${CX - tw - 15} ${t - 17} ${CX - tw + 12} ${t - 24 - w * .5}Q${CX} ${t - 26 - w * 2.4} ${CX + tw - 12} ${t - 24 - w * .5}Q${CX + tw + 15} ${t - 17} ${CX + tw + 21} ${t + 26}L${CX + bw + 23} ${b + 22}H${CX - bw - 23}Z`; };
  function hintergrund(c, j) {
    const f = farbe(j), d = mix(f, '#10161a', .22), dd = mix(f, '#0c1014', .5), h = mix(f, '#ffffff', .22), [bw, tw, t, b, , w] = FORM[c.id], dach = c.id === 'model3' ? '#1d2428' : c.soft ? '#2a2d2f' : c.roof || f;
    const innen = `<g clip-path="url(#gi${c.id})"><rect width="360" height="300" fill="#262d30"/><path d="M${CX - tw * .72} ${t + 34}Q${CX} ${t + 20} ${CX + tw * .72} ${t + 34}L${CX + tw * .8} ${t + 76}H${CX - tw * .8}Z" fill="#74868b"/><path d="M${CX - tw * .72} ${t + 34}Q${CX} ${t + 20} ${CX + tw * .72} ${t + 34}L${CX + tw * .8} ${t + 76}H${CX - tw * .8}Z" fill="#fff" opacity=".12"/>`
      + [-1, 1].map((s) => { const x = CX + s * 72; return `<path d="M${x - 40} ${b + 20}V${t + 92}Q${x - 38} ${t + 74} ${x - 22} ${t + 72}H${x + 22}Q${x + 38} ${t + 74} ${x + 40} ${t + 92}V${b + 20}Z" fill="#3b4448" stroke="#15191b" stroke-width="2"/><path d="M${x - 9} ${t + 74}v-12M${x + 9} ${t + 74}v-12" stroke="#8d979b" stroke-width="3"/><rect x="${x - 21}" y="${t + 38}" width="42" height="27" rx="10" fill="#434d52" stroke="#15191b" stroke-width="2"/>`; }).join('')
      + `<ellipse cx="${lenkx}" cy="${b - 40}" rx="36" ry="34" fill="none" stroke="#0f1315" stroke-width="9"/><ellipse cx="${lenkx}" cy="${b - 40}" rx="36" ry="34" fill="none" stroke="#39434a" stroke-width="5"/><path d="M${lenkx - 34} ${b - 42}H${lenkx + 34}" stroke="#2a3236" stroke-width="9"/>`
      + P(`M${CX - bw - 8} ${b + 24}V${b - 26}Q${CX - 60} ${b - 42} ${lenkx - 48} ${b - 38}Q${lenkx - 34} ${b - 58} ${lenkx} ${b - 58}T${lenkx + 48} ${b - 36}L${CX + bw + 8} ${b - 28}V${b + 24}Z`, '#30383c', 2) + `<path d="M${CX - bw + 30} ${b - 12}Q${CX - 30} ${b - 22} ${lenkx - 50} ${b - 20}" fill="none" stroke="#4a5559" stroke-width="4" stroke-linecap="round"/>` + '</g>';
    // Unter der Scheibe: Wasserkasten, Spritzwand, Motorraum
    const kasten = P(`M6 ${b + 8}Q180 ${b + w * 2 + 18} 354 ${b + 8}V318Q180 330 6 318Z`, dd) + `<path d="M16 ${b + 22}Q180 ${b + w * 2 + 32} 344 ${b + 22}" fill="none" stroke="#0b0e10" stroke-width="9" opacity=".45"/><path d="M18 306Q180 317 342 306" fill="none" stroke="${mix(dd, '#ffffff', .12)}" stroke-width="2"/>`;
    const raum = hinten(c) ? P('M-4 322Q180 336 364 322V404H-4Z', '#2b3134') + P('M34 344Q180 356 326 344L336 404H24Z', '#3b4448') + L('M52 362Q180 372 308 362M48 380Q180 390 312 380', '#2b3134', 2.4)
      : P('M-4 322Q180 336 364 322V404H-4Z', '#22292c') + L('M40 340Q180 352 320 340', '#39434a', 7) + P('M92 404V366Q92 354 106 354H254Q268 354 268 366V404Z', '#343d41') + L('M112 368H248', '#4d595e', 3) + hose('M52 404Q50 366 84 352', 9) + P('M286 404V360H330V404Z', '#dfe3da') + box(294, 350, 28, 12, 4, '#1f2426');
    const kotfl = (s) => { const x = (q) => (s < 0 ? q : 360 - q); return P(`M${x(-6)} ${b + 4}L${x(20)} ${b + 12}Q${x(26)} 300 ${x(24)} 330L${x(18)} 404H${x(-6)}Z`, f) + `<path d="M${x(17)} ${b + 18}Q${x(22)} 300 ${x(20)} 330L${x(14)} 404" fill="none" stroke="${h}" stroke-width="2.400" opacity=".7"/>` + box(s < 0 ? 24 : 318, 326, 18, 9, 2, 'url(#mStahl)'); };
    return `<defs><clipPath id="gi${c.id}"><path d="${umriss(c, -9)}"/></clipPath><linearGradient id="gd${c.id}" x2="0" y2="1"><stop stop-color="${mix(dach, '#ffffff', .24)}"/><stop offset=".22" stop-color="${dach}"/><stop offset=".3" stop-color="${f}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><rect width="360" height="400" fill="#5f7a5c"/><rect y="0" width="360" height="18" fill="#54704f"/><path d="M0 18H360" stroke="#46604a" stroke-width="3"/>
${P(schale(c), `url(#gd${c.id})`, 2)}${kasten}${raum}${kotfl(-1)}${kotfl(1)}${L('M20 320Q180 333 340 320', '#0d1113', 9)}${L('M22 318Q180 331 338 318', '#3a4448', 2)}
<path d="${umriss(c, -9)}" fill="#1d2326" stroke="${O}" stroke-width="1.800"/>${innen}`;
  }

  // ---------- Teile ----------
  /** Falz im Blech, auf dem die Scheibe klebt. Ist sie draußen, sieht man die alte Klebenaht und jeden Kratzer. */
  function rahmen(c, j) {
    const f = mix(farbe(j), '#10161a', .12), rost = krank(j, 'rostriss rostleck', 'rahmen'), frei = weg(j, 'frontscheibe'), [x, y, w] = punkt(c, stelle(c, j), 3);
    const band = `<path d="${umriss(c, -9)}${umriss(c, 6)}" fill-rule="evenodd" fill="${f}" stroke="${O}" stroke-width="1.400"/><path d="${umriss(c, -5)}" fill="none" stroke="${mix(f, '#ffffff', .3)}" stroke-width="1.200" opacity=".6"/>`;
    return band + (frei && !gummi(c) ? L(umriss(c, 4), '#14181a', 7) + L(umriss(c, 5), '#39434a', 1.4) : '') + (rost && frei ? rostfleck(x, y, w) : '') + kratzer(c, j);
  }
  const rostfleck = (x, y, w) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${w})"><path d="M-20 -9q8 -9 18 -5t17 1q9 5 3 12t-20 5t-20 0q-6 -7 2 -13z" fill="#8a4b26" stroke="#5a2c14" stroke-width="1.200"/><path d="M-12 -4q5 -5 11 -1t11 -1M-9 4q7 -3 15 1" stroke="#c9763c" stroke-width="2.400" fill="none"/></g>`;
  /** Punkt auf dem Rahmen: s von 0 bis 1 einmal herum, Start unten in der Mitte gegen den Uhrzeigersinn gesehen vom Auto */
  function punkt(c, s, d = 3) {
    const [bw0, tw0, t0, b0, , w] = FORM[c.id], bw = bw0 - d, tw = tw0 - d, t = t0 + d, b = b0 - d, e = Math.hypot(bw - tw, b - t), u = 2 * bw + 2 * tw + 2 * e; let q = ((s % 1) + 1) % 1 * u;
    if (q < bw) return [CX - q, unten(c, CX - q) - d, 180]; q -= bw;
    if (q < e) return [CX - bw + (bw - tw) * q / e, b - (b - t) * q / e, -90]; q -= e;
    if (q < 2 * tw) { const z = (q - tw) / tw; return [CX - tw + q, t - w * (1 - z * z), 0]; } q -= 2 * tw;
    if (q < e) return [CX + tw + (bw - tw) * q / e, t + (b - t) * q / e, 90]; q -= e;
    return [CX + bw - q, unten(c, CX + bw - q) - d, 180];
  }
  /** Wo am Rahmen der Fehler sitzt, als Ort für punkt(). Die Säule beim Fahrer ist im Bild rechts, oben liegt die Stelle bei jedem Auto woanders. */
  function stelle(c, j) {
    if (Spiel.leidet(j, 'rostriss')) return eck(c, .93); if (Spiel.leidet(j, 'klebleck rostleck')) return .72;
    const [bw, tw, t, b] = FORM[c.id], e = Math.hypot(bw - tw, b - t), u = 2 * (bw + tw + e); return (bw + e + 2 * tw * [.2, .5, .8][(j.fin || 0) % 3]) / u;
  }
  /** Ort unten links, q = Anteil der halben Unterkante */
  const eck = (c, q) => { const [bw, tw, t, b] = FORM[c.id]; return bw * q / (2 * (bw + tw + Math.hypot(bw - tw, b - t))); };
  /** Stück vom Rahmen um eine Stelle herum als Linie, lang = Bildpunkte nach jeder Seite */
  const stueck = (c, s, lang, d = -4) => { const [bw, tw, t, b] = FORM[c.id], u = 2 * (bw + tw + Math.hypot(bw - tw, b - t)), n = Math.ceil(lang / 6); return 'M' + Array.from({ length: 2 * n + 1 }, (_, i) => punkt(c, s + (i - n) / n * lang / u, d).slice(0, 2).map(f1).join(' ')).join('L'); };
  const kratzer = (c, j) => (weg(j, 'frontscheibe') && j.glas && j.glas.kratzer ? j.glas.kratzer.map(([s, z]) => { const [x, y, a] = punkt(c, s, -4); return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a})"><path d="M-9 1q6 -4 11 0t8 -1" fill="none" stroke="${z ? '#2b3034' : '#eef3f4'}" stroke-width="${z ? 7 : 3.4}" stroke-linecap="round"/></g>`; }).join('') : '');

  function frontscheibe(c, j) {
    const [, tw, t] = FORM[c.id], u = `gs${c.id}`, g = gummi(c), aug = sensor(c) || kamera(c);
    return `<clipPath id="${u}"><path d="${umriss(c, 1)}"/></clipPath><path d="${umriss(c, 0)}" fill="#c3dde0" fill-opacity=".3" stroke="${O}" stroke-width="1.600"/><g clip-path="url(#${u})">${keil(c) ? `<path d="M0 ${t - 20}H360V${t + 22}Q180 ${t + 6} 0 ${t + 22}Z" fill="#2f7f7c" opacity=".5"/>` : ''}<path d="M${CX - 96} 250L${CX - 14} ${t - 16}H${CX + 22}L${CX - 60} 250ZM${CX - 40} 250L${CX + 42} ${t - 16}H${CX + 52}L${CX - 30} 250Z" fill="#fff" opacity=".13"/></g>`
      + (g ? '' : `<path d="${umriss(c, 0)}${umriss(c, 8, 12)}" fill-rule="evenodd" fill="#14181a"/><path d="${umriss(c, 11, 15.5)}" fill="none" stroke="#14181a" stroke-width="2.800" stroke-dasharray=".1 5" stroke-linecap="round"/>`)
      + (aug ? P(`M${CX - 27} ${t - 5}V${t + 30}Q${CX - 27} ${t + 40} ${CX - 17} ${t + 40}H${CX + 17}Q${CX + 27} ${t + 40} ${CX + 27} ${t + 30}V${t - 5}Z`, '#14181a', 1) : '')
      + `<path d="M${CX - tw + 21} ${t + 22}h15v16h-15z" fill="#f4f6ef" stroke="${O}" stroke-width="1"/><circle cx="${CX - tw + 28.5}" cy="${t + 30}" r="4.600" fill="none" stroke="#3a7d50" stroke-width="2"/>`
      + (j && j.neu && j.neu['glas.frontscheibe'] ? '' : `<path d="M${CX - tw + 40} ${t + 20}h11v15h-11z" fill="#c8402c" stroke="${O}" stroke-width="1"/><path d="M${CX - tw + 42.5} ${t + 25}h6M${CX - tw + 42.5} ${t + 29}h6" stroke="#fff" stroke-width="1.600"/>`)
      + schadensbild(c, j);
  }

  // ---------- Schäden in der Scheibe ----------
  /** Wo der Schaden sitzt und wie groß er ist. Hängt an der Fahrgestellnummer, damit er bei jedem Auto anders liegt und trotzdem gleich bleibt. Maße in mm. */
  function schaden(j) {
    const v = Spiel.leidet(j, 'steingut steinfeld steinrand steinalt steininnen hitzeriss rostriss'); if (!v || (j.neu && j.neu['glas.frontscheibe'])) return null;
    const c = CARS[j.car], [bw, tw, t, b] = FORM[c.id], z = (n) => ((j.fin || 1) * (n * 2 + 7) % 97) / 97, h = b - t, id = v.fehler;
    const s = { id, geflickt: !!(j.done && j.done.includes('c:glas.frontscheibe')), krater: 3 + Math.round(z(1) * 2), breit: 14 + Math.round(z(2) * 9), n: 4 + Math.round(z(3) * 3), w: z(4) * 60 };
    if (id === 'steinfeld') Object.assign(s, { x: lenkx - 22 + z(5) * 40, y: t + h * (.34 + z(6) * .22) });
    else if (id === 'steinrand') { s.y = t + h * (.3 + z(5) * .3); s.x = CX - kante(c, s.y) + 15; s.lang = 18 + Math.round(z(7) * 14); } else if (id === 'hitzeriss') Object.assign(s, { x: CX - 60 + z(5) * 40, y: t + h * (.5 + z(6) * .2), lang: 46 + Math.round(z(7) * 24) }); else if (id === 'rostriss') Object.assign(s, { x: CX - bw * .93, y: unten(c, CX - bw * .93) - 3, spannung: 1, lang: 31 + Math.round(z(7) * 20) });
    else Object.assign(s, { x: CX - tw + 62 + z(5) * (tw - 40), y: t + h * (.36 + z(6) * .28) });
    s.rand = Math.round(Math.min(kante(c, s.y) - Math.abs(s.x - CX), b - s.y, s.y - t) / 2.3); s.lenk = Math.round(Math.abs(s.x - lenkx) / 2.3); return s;
  }
  /** Der Stern um den Krater, r = Länge der Strahlen in Bildpunkten */
  const stern = (s, r) => Array.from({ length: s.n }, (_, i) => { const a = (s.w + i * 360 / s.n + (i % 2) * 14) / 57.3, l = r * (.72 + ((i * 37) % 10) / 24); return `M0 0L${f1(Math.cos(a) * l * .5 + (i % 2 ? 1 : -1) * r * .05)} ${f1(Math.sin(a) * l * .5)}L${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}`; }).join('');
  const RISSE = {
    steinrand: () => 'M0 0L-13 5M0 0q14 -7 26 -3t24 -10', hitzeriss: () => 'M0 0q-26 -10 -46 2t-40 -7M0 0q26 14 52 6t46 14t40 2', rostriss: () => 'M0 0q8 -22 28 -40t44 -34t30 -40',
  };
  function schadensbild(c, j) {
    const s = schaden(j); if (!s) return ''; const riss = RISSE[s.id] ? RISSE[s.id]() : '', hell = s.geflickt ? .35 : .95, alt = s.id === 'steinalt';
    return `<g transform="translate(${f1(s.x)} ${f1(s.y)})">${riss ? `<path d="${riss}" fill="none" stroke="${O}" stroke-width="3" opacity=".5"/><path d="${riss}" fill="none" stroke="#f3fbfc" stroke-width="1.700"/>` : ''}${s.spannung ? '' : `<circle r="11" fill="#fff" opacity="${s.geflickt ? .05 : .2}"/><path d="${stern(s, 9.5)}" fill="none" stroke="${alt ? '#4a4030' : '#f6fcfd'}" stroke-width="1.700" opacity="${hell}" stroke-linecap="round"/><circle r="3.200" fill="${alt ? '#3a3226' : '#e9f3f4'}" stroke="${O}" stroke-width="1.200" opacity="${hell}"/>`}</g>`;
  }

  /** Klebenaht: im Spalt zwischen Glas und Blech zu sehen, sobald die Leiste ab ist */
  function kleber(c, j) {
    const auf = krank(j, 'klebleck rostleck windkleber', 'kleber'), d = umriss(c, -4.5), [x, y, w] = punkt(c, stelle(c, j), -4);
    return L(d, '#0f1315', 8) + L(d, '#2b3236', 1.6) + (auf ? `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${w})"><path d="M-13 -4q6 -3 13 0t13 0v8q-6 3 -13 0t-13 0z" fill="${mix(farbe(j), '#10161a', .12)}" stroke="#0b0d0e" stroke-width="1"/>${krank(j, 'rostleck', 'rahmen') ? '<path d="M-9 0q5 -4 10 0t9 -1" stroke="#a5572c" stroke-width="4" fill="none"/>' : ''}</g>` : '');
  }
  /** Leiste um die Scheibe, beim Golf II der Gummi mit seinem Zierkeder */
  const leiste = (c, j) => {
    const los = krank(j, 'windleiste', 'leiste') && !weg(j, 'leiste'), d = umriss(c, gummi(c) ? -3 : -4.5), [x0, y] = punkt(c, stelle(c, j), -5), x = x0 - 18;
    if (gummi(c)) return L(d, O, 4.6) + L(d, '#cfd6d8', 2.8);
    return L(d, '#0c0f10', 9.4) + L(d, '#262d30', 7) + L(d, '#4a5559', 1.4) + (los ? `<path d="M${f1(x - 6)} ${f1(y + 6)}Q${f1(x + 14)} ${f1(y - 16)} ${f1(x + 46)} ${f1(y - 10)}" fill="none" stroke="#0c0f10" stroke-width="8" stroke-linecap="round"/><path d="M${f1(x - 6)} ${f1(y + 6)}Q${f1(x + 14)} ${f1(y - 16)} ${f1(x + 46)} ${f1(y - 10)}" fill="none" stroke="#3a4448" stroke-width="5" stroke-linecap="round"/>` : '');
  };
  /** Der Gummi selbst bleibt am Rahmen, bis die Scheibe herauskommt */
  const gummiring = (c) => L(umriss(c, -2), '#0b0d0e', 17) + L(umriss(c, 3), '#2a3034', 2) + L(umriss(c, -7), '#2a3034', 2);
  const spiegel = (c) => { const [, , t] = FORM[c.id], y = t + (spiegelDach(c) ? 24 : 34); return `<path d="M${CX} ${spiegelDach(c) ? t - 12 : t + 14}V${y}" stroke="${O}" stroke-width="9"/><path d="M${CX} ${spiegelDach(c) ? t - 12 : t + 14}V${y}" stroke="#4a5559" stroke-width="6"/>` + box(CX - 12, spiegelDach(c) ? t - 18 : t + 6, 24, 12, 4, '#39434a') + box(CX - 35, y - 2, 70, 21, 9, '#1b2023') + `<path d="M${CX - 27} ${y + 4}h38" stroke="#4a5559" stroke-width="2.400" stroke-linecap="round"/>`; };
  const regensensor = (c, j) => { const [, , t] = FORM[c.id], x = kamera(c) ? CX - 13 : CX, y = t + 13; return disc(x, y, 10, '#2b3438') + disc(x, y, 7, krank(j, 'gelblase', 'sensor') ? '#8fb7c0' : '#5a3a4a', 1) + (krank(j, 'gelblase', 'sensor') ? '<g fill="#eef8fa" opacity=".9">' + [[-3, -2, 2.4], [2, 2, 1.7], [3, -3, 1.2]].map(([a, b, r]) => `<circle cx="${x + a}" cy="${y + b}" r="${r}"/>`).join('') + '</g>' : `<circle cx="${x - 2}" cy="${y - 2}" r="1.800" fill="#fff" opacity=".6"/>`); };
  const frontkamera = (c) => { const [, , t] = FORM[c.id], x = sensor(c) ? CX + 12 : CX, y = t + 14, n = c.id === 'model3' ? [-13, 0, 13] : [0]; return box(x + n[0] - 11, y - 10, n[n.length - 1] - n[0] + 22, 21, 4, '#39434a') + n.map((q) => disc(x + q, y, 6, '#0d1113') + disc(x + q, y, 3, '#2f5a78', 1) + `<circle cx="${x + q - 1.5}" cy="${y - 1.5}" r="1.200" fill="#cfe6ee"/>`).join(''); };

  /** Klares Fenster im schwarzen Rand, durch das die Kamera schaut. Von innen beschlägt es mit der Zeit. */
  const fenster = (c, j) => { const t = FORM[c.id][2], x = sensor(c) ? CX + 12 : CX, b = c.id === 'model3' ? 23 : 10, trueb = krank(j, 'kamtrueb', 'fenster'); return `<path d="M${x - b} ${t + 5}H${x + b}L${x + b + 2} ${t + 24}H${x - b - 2}Z" fill="${trueb ? '#c9cec9' : '#8fb3b8'}" fill-opacity="${trueb ? .85 : .75}" stroke="${O}" stroke-width="1.200"/>` + (trueb ? `<path d="M${x - b + 3} ${t + 11}q4 -3 8 0t8 0M${x - b + 1} ${t + 18}q5 -3 10 0t8 -1" fill="none" stroke="#f4f6ef" stroke-width="2.200" opacity=".8"/>` : `<path d="M${x - b + 3} ${t + 21}L${x - b + 9} ${t + 8}" stroke="#fff" stroke-width="2" opacity=".55"/>`); };

  /** Abdeckung vor der Scheibe mit dem Gitter, durch das die Lüftung ansaugt */
  function windlauf(c) {
    const b = FORM[c.id][3], w = FORM[c.id][5], o = (x) => f1(unten(c, x) + 5), W = wischer(c);
    return P(`M12 ${b + 8}Q96 ${b + w + 7} 180 ${b + w + 6}T348 ${b + 8}L352 ${b + 20}Q350 288 344 306Q180 319 16 306Q10 288 8 ${b + 20}Z`, '#2c3438') + `<path d="M18 ${b + 17}Q180 ${b + w * 2 + 16} 342 ${b + 17}" fill="none" stroke="#4a5559" stroke-width="2"/>`
      + Array.from({ length: 13 }, (_, i) => { const x = 40 + i * 9.5; return `<path d="M${x} ${b + 40}L${x - 4} 294" stroke="#0d1113" stroke-width="4" stroke-linecap="round"/>`; }).join('') + `<path d="M210 ${b + 48}Q270 ${b + 48} 326 ${b + 42}" fill="none" stroke="#3a4448" stroke-width="5" stroke-linecap="round"/><path d="M206 292Q270 294 330 288" fill="none" stroke="#3a4448" stroke-width="3" stroke-linecap="round"/>` + W.map((q) => disc(q.px, q.py, 13, '#1f2629')).join('') + `<path d="M12 ${o(12)}" fill="none"/>`;
  }
  const duese = (c, j) => { const b = FORM[c.id][3], links = Math.min(...wischer(c).map((q) => q.px)), x = c.id === 'twingo' ? CX - 10 : links > 170 && links < 210 ? links + 34 : CX + 18, y = b + 34; return box(x - 11, y - 6, 22, 12, 4, '#454f54') + disc(x - 4, y - 1, 2.2, '#0d1113', 1) + disc(x + 4, y - 1, 2.2, '#0d1113', 1) + (krank(j, 'duesezu', 'duese') ? `<path d="M${x - 8} ${y - 4}q4 -3 8 0t8 1" stroke="#e8ede6" stroke-width="3" fill="none"/>` : ''); };
  const wasserablauf = (c, j) => [38, 322].map((x, i) => { const y = 296, zu = krank(j, 'kastenzu', 'ablauf') && !i; return P(`M${x - 15} ${y - 6}H${x + 15}L${x + 8} ${y + 10}H${x - 8}Z`, '#15191b') + L(`M${x - 6} ${y}H${x + 6}M${x - 4} ${y + 5}H${x + 4}`, '#4a5559', 2) + (zu ? `<path d="M${x - 24} ${y - 2}q4 -18 24 -18t26 14q-6 12 -24 11t-26 -7z" fill="#5b4a2a" stroke="${O}" stroke-width="1.200"/><path d="M${x - 14} ${y - 12}q10 -8 16 2q-9 6 -16 -2zM${x} ${y - 6}q10 -9 18 0q-8 7 -18 0z" fill="#a5652a" stroke="${O}" stroke-width="1"/>` : ''); }).join('');
  function gestaenge(c, j) {
    const W = wischer(c), a = W[0], b = W[W.length - 1], y = a.py + 14, m = motorort(c), ab = krank(j, 'stangeab', 'gestaenge'), x1 = b === a ? CX - 70 : b.px, fest = krank(j, 'wellefest', 'gestaenge');
    const hebel = (q, i) => L(`M${q.px} ${q.py + 2}L${q.px - 10} ${q.py + 24}`, O, 9) + L(`M${q.px} ${q.py + 2}L${q.px - 10} ${q.py + 24}`, '#aab4b8', 6) + disc(q.px - 10, q.py + 24, 4.5, i === 0 && ab ? '#c23a2d' : '#e9e7df');
    const stange = (q, i) => { const d = i === 0 && ab ? `M${m[0] + 6} ${m[1] + 12}L${q.px - 46} ${q.py + 33}` : `M${m[0] + (i ? -6 : 6)} ${m[1] + 12}L${q.px - 10} ${q.py + 24}`; return L(d, O, 7) + L(d, '#8d979b', 4); };
    return L(`M${x1} ${y - 4}Q${(x1 + a.px) / 2} ${y + 6} ${a.px} ${y - 4}`, O, 13) + L(`M${x1} ${y - 4}Q${(x1 + a.px) / 2} ${y + 6} ${a.px} ${y - 4}`, 'url(#mStahl)', 9) + L(`M${x1} ${y - 4}Q${(x1 + a.px) / 2} ${y + 6} ${a.px} ${y - 4}`, '#8d979b', 8) + W.map(stange).join('') + W.map(hebel).join('')
      + W.map((q) => box(q.px - 14, q.py - 6, 28, 20, 5, 'url(#mAlu)') + disc(q.px, q.py, 7.5, fest ? '#8a4b26' : 'url(#mStahl)') + disc(q.px, q.py, 3.4, fest ? '#5a2c14' : '#59646a', 1)).join('');
  }
  /** Wo der Motor sitzt, [x, y, Maßstab]: rechts neben dem linken Drehpunkt, bei engem Abstand kleiner */
  function motorort(c) {
    const W = wischer(c), a = W[0]; if (c.id === 'focus') return [CX - 6, a.py + 6, 1]; if (W.length < 2) return [CX - 56, a.py + 8, 1];
    const b = W[1], d = a.px - b.px, s = Math.min(1, (d - 32) / 98); return [b.px + 16 + 62 * s + Math.max(0, d - 32 - 98 * s) / 2, a.py + 6, s];
  }
  const MOTOR = P('M-58 -8Q-62 -8 -62 -2V14Q-62 20 -56 20H-18V-8Z', 'url(#mStahl)') + L('M-50 -6V18', '#59646a', 2) + P('M-24 -12H16Q26 -12 26 -2V16Q26 24 16 24H-24Z', 'url(#mAlu)') + disc(0, 5, 9, 'url(#mStahl)') + disc(0, 5, 3.6, '#3a4448', 1) + box(18, 8, 18, 13, 3, '#1f2426');
  const wmotor = (c) => { const [x, y, s] = motorort(c); return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(3)})">${MOTOR}</g>`; };

  /** Hochgeschwenkt um den Drehpunkt. seite -1 dreht rechts herum hinauf, seite 1 links herum. */
  const dreh = (q, grad) => `rotate(${f1(-q.s * grad)} ${f1(q.px)} ${f1(q.py)})`, geschwenkt = (q, grad, d) => `<g transform="${dreh(q, grad)}">${d}</g>`;
  const arm = (q) => { const d = `M${f1(q.px)} ${f1(q.py)}Q${f1(q.px + q.s * 16)} ${f1(q.by + 5)} ${f1(q.bx)} ${f1(q.by - 2)}`; return L(d, O, 11) + L(d, '#262d30', 8) + L(d, '#59646a', 1.6); };
  const nabe = (q) => disc(q.px, q.py, 10, '#1b2023') + disc(q.px, q.py, 5, 'url(#mStahl)', 1.2);
  /** Enden vom Blatt in Ruhelage */
  const enden = (q) => { const a = q.w / 57.3, x = Math.cos(a) * q.h, y = Math.sin(a) * q.h; return [[q.bx - x, q.by - y], [q.bx + x, q.by + y]]; };
  const blatt = (q, alt) => { const [[x1, y1], [x2, y2]] = enden(q), d = `M${f1(x1)} ${f1(y1)}Q${f1(q.bx)} ${f1(q.by - 4)} ${f1(x2)} ${f1(y2)}`; return L(d, '#0b0d0e', 8.5) + L(d, '#2b3236', 5.4) + L(d, '#59646a', 1.2) + (alt ? L(`M${f1(q.bx + (x1 - q.bx) * .4)} ${f1(q.by + 2)}q${f1(-6 * q.s)} 10 ${f1(4 * q.s)} 17`, '#0b0d0e', 3) : '') + box(q.bx - 9, q.by - 7, 18, 9, 3, '#39434a'); };
  const arme = (c, j) => { const g = stand(j); return wischer(c).map((q, i) => geschwenkt(q, g[i], arm(q)) + nabe(q)).join(''); };
  const blaetter = (c, j) => { const g = stand(j), alt = krank(j, 'blattalt', 'blaetter'); return wischer(c).map((q, i) => geschwenkt(q, g[i], blatt(q, alt && !i))).join(''); };

  // ---------- Kleben und Einmessen ----------
  /* Am Auftrag merkt sich j.glas, wie sauber gearbeitet wurde: kratzer = [Ort am Rahmen 0 bis 1, grundiert?], luecke = Löcher in der Kleberaupe,
     schief = nicht mittig gesetzt, frisch = mit welchem Kleber gerade eingesetzt wird. j.kleb = bis dann ist der Kleber weich, j.kamAuf = Kamera nicht eingemessen. */
  const HART = { kleber: 240, kleberx: 60 };
  const glas = (j) => j.glas || (j.glas = { kratzer: [], luecke: 0, schief: 0 });
  /** Muss das Auto noch stehen bleiben, weil der Scheibenkleber weich ist? */
  function klebt(j) {
    const G = Spiel.G, b = j.kleb; if (!b) return false;
    if (G.tag > b.tag || (G.tag === b.tag && G.zeit >= b.zeit)) { j.kleb = null; return false; }
    return true;
  }
  const bis = (j) => { const G = Spiel.G, b = j.kleb; return `${b.tag === G.tag ? '' : `${Spiel.tagname(b.tag)} `}${Spiel.uhr(b.zeit)} Uhr`; };
  /** Wer an Scheibe oder Kamera war, muss sie neu einmessen */
  function dejustiert(j) { if (!kamera(CARS[j.car])) return; j.kamAuf = true; j.done = j.done.filter((x) => x !== 'c:glas.kamera'); }
  /** Die Scheibe sitzt wieder. Ohne Handspiel gilt sie als sauber geklebt. */
  function gesetzt(j) {
    if (gummi(CARS[j.car])) { delete j.glas; return; }
    const g = glas(j);
    if (!g.frisch) {
      if (!Spiel.nimmStoff('kleber', 1) && Spiel.kaufStoff('kleber')) Spiel.nimmStoff('kleber', 1);
      g.frisch = 'kleber'; g.luecke = 0; g.schief = 0; g.kratzer.forEach((k) => { k[1] = 1; });
    }
    j.kleb = Lack.inMin(HART[g.frisch]); delete g.frisch; dejustiert(j);
  }
  /** Was von einer hastig geklebten Scheibe später nachkommt: [Fehler, Satz vom Kunden, Tage] oder null */
  function folgen(j) {
    const g = j.glas, c = CARS[j.car]; if (!g || gummi(c) || !j.done.some((x) => x === 'glas.frontscheibe' || x === 'c:glas.kleber')) return null;
    if (g.luecke) return ['klebleck', 'Seit Sie mir die Scheibe gemacht haben, ist beim Fahrer der Teppich nass!', 5 + g.luecke];
    if (g.schief) return ['windkleber', 'Seit der neuen Scheibe pfeift es ab 100 wie ein Teekessel.', 6];
    if (g.kratzer.some((k) => !k[1]) && FEHLER.rostleck.nur(c)) return ['rostleck', 'Unter Ihrer Scheibe rostet es, und beim Regen rinnt es herein.', 16];
    return null;
  }

  // ---------- Baugruppe ----------
  const zweiArme = (c) => BLATT[c.id].length > 1, GLASWAHL = (c) => (c.id === 'model3' ? ['Mit Fenster für drei Kameras', 'Mit Fenster für eine Kamera'] : kamera(c) ? ['Mit Kamerahalter und Sensorfenster', 'Nur mit Sensorfenster'] : sensor(c) ? ['Mit Sensorfenster', 'Ohne Sensorfenster'] : keil(c) ? ['Mit getöntem Streifen oben', 'Ohne getönten Streifen'] : ['Wärmeschutzglas, grünlich', 'Klarglas']);
  SCENES.glas = {
    name: 'Scheibe & Wischer', wenn: () => 1, bg: hintergrund,
    teile: [
      { id: 'rahmen', name: 'Scheibenrahmen', bleibt: 1, d: rahmen, need: ['glas.frontscheibe', 'glas.gummi'], hinweis: 'Der Falz im Blech, auf dem die Scheibe sitzt. Jeder Kratzer im Lack rostet hier unter dem Kleber weiter.',
        tun: { id: 'rost', label: 'Rost wegschleifen & grundieren', min: 50, stoff: 'epoxid', wenn: (c, j) => krank(j, 'rostriss rostleck', 'rahmen'), danach: 'Blank geschliffen und zweimal grundiert. Grau, glatt und dicht.' } },
      { id: 'gummi', name: 'Scheibengummi', wenn: gummi, d: gummiring, need: ['glas.frontscheibe'], min: 5, preis: 58, fit: 'fin', hinweis: 'Er hält die Scheibe wie ein Reifen die Felge. Geklebt ist hier nichts.' },
      { id: 'frontscheibe', name: 'Windschutzscheibe', d: frontscheibe, need: (c) => (gummi(c) ? ['glas.arme', 'glas.leiste'] : ['glas.arme', 'glas.windlauf', 'glas.leiste', ...(spiegelDach(c) ? [] : ['glas.spiegel']), 'glas.sensor', 'glas.kamera']), tool: 'scheibe', min: 45, preis: (c) => (kamera(c) ? 390 : sensor(c) ? 280 : 210), art: 'Ausstattung', sorte: GLASWAHL,
        stellt: (c) => (gummi(c) ? [] : ['c:glas.kleber']), eingebaut: gesetzt, hinweis: 'Zwei Gläser mit einer Folie dazwischen.',
        tun: { id: 'harz', label: 'Steinschlag mit Harz füllen', min: 30, tool: 'harzset', stoff: 'harz', immer: 1, wenn: (c, j) => { const s = schaden(j); return !!s && !s.lang && !s.geflickt; }, danach: 'Vom Stern ist nur ein Schatten übrig.' } },
      { id: 'kleber', name: 'Klebenaht', bleibt: 1, wenn: (c, j) => !gummi(c) && !weg(j, 'frontscheibe'), d: kleber, need: ['glas.leiste'], hinweis: 'Sie hält die Scheibe und dichtet sie ab. Die Scheibe trägt einen Teil der Karosserie mit.',
        tun: { id: 'dichten', label: 'Auskratzen & nachkleben', min: 35, stoff: 'kleber', danach: 'Alles Lose ist heraus, frischer Kleber sitzt bündig.' } },
      { id: 'leiste', name: 'Scheibenleiste', nenn: (c) => (gummi(c) ? 'Zierkeder im Gummi' : 'Leiste um die Scheibe'), d: leiste, min: 6, preis: 26, fit: 'fin', lager: 1 },
      { id: 'fenster', name: 'Glas vor der Kamera', wenn: kamera, bleibt: 1, d: fenster, need: ['glas.kamera'], tun: { id: 'putzen', label: 'Innen putzen', min: 8, stoff: 'glasrein', danach: 'Klar wie Luft.' } },
      { id: 'sensor', name: 'Regensensor', wenn: sensor, d: regensensor, need: ['glas.spiegel'], min: 5, preis: 58, fit: 'fin', stellt: ['c:glas.sensor'], hinweis: 'Er schickt Licht schräg ins Glas. Auf trockenem Glas kommt alles zurück, bei Tropfen weniger.',
        tun: { id: 'gel', label: 'Neues Gelkissen einsetzen', min: 10, stoff: 'gel', danach: 'Das Gel liegt an, ohne eine einzige Blase.' } },
      { id: 'kamera', name: 'Frontkamera', wenn: kamera, d: frontkamera, need: ['glas.spiegel'], min: 8, preis: 390, fit: 'fin', eingebaut: dejustiert, hinweis: 'Sie liest Linien und Schilder. Schon ein halbes Grad daneben sind hundert Meter weiter vorn fast ein Meter.',
        tun: { id: 'kalib', label: 'Kamera einmessen', min: 45, immer: 1, tool: (c) => (c.id === 'model3' ? null : 'kalib'), muss: (c) => (c.id === 'model3' ? 'fahren' : 'stehen'), danach: 'Eingemessen. Die Linien liegen genau aufeinander.' } },
      { id: 'spiegel', name: 'Innenspiegel', d: spiegel, min: 3, preis: 46, fit: 'fin', hinweis: 'Er sitzt auf einem Fuß und lässt sich abdrehen.' },
      { id: 'ablauf', name: 'Wasserabläufe', bleibt: 1, d: wasserablauf, need: ['glas.windlauf'], hinweis: 'Zwei Löcher im Kasten unter der Scheibe. Alles, was auf die Scheibe regnet, geht hier durch.', tun: { id: 'frei', label: 'Ausräumen & durchspülen', min: 20, danach: 'Frei. Das Wasser läuft hinter beiden Vorderrädern heraus.' } },
      { id: 'gestaenge', name: 'Wischergestänge', d: gestaenge, need: ['glas.windlauf', 'glas.wmotor'], min: 14, preis: 92, fit: 'fin', bolts: (c) => wischer(c).map((q) => [q.px + 10, q.py + 8]), nm: 8, hinweis: 'Es macht aus der Drehung vom Motor das Hin und Her der Arme.', tun: { id: 'fetten', label: 'Wellen gängig machen & fetten', min: 40, lose: 1, stoff: 'rost', danach: 'Beide Wellen drehen sich mit zwei Fingern.' } },
      { id: 'wmotor', name: 'Wischermotor', d: wmotor, need: ['glas.windlauf'], min: 12, preis: 84, fit: 'fin', bolts: (c) => { const [x, y, s] = motorort(c); return [[x - 16 * s, y - 4 * s], [x + 18 * s, y - 4 * s], [x + 2 * s, y + 20 * s]]; }, nm: 8, hinweis: 'Ein Kontakt im Getriebe sagt ihm, wo unten ist. Dort bleibt er stehen.' },
      { id: 'windlauf', name: 'Abdeckung vor der Scheibe', d: windlauf, need: ['glas.arme'], min: 8, preis: 64, fit: 'fin', hinweis: 'Durch das Gitter holt sich die Lüftung ihre Luft. Darunter liegen Wischermotor und Wasserabläufe.' },
      { id: 'duese', name: 'Spritzdüse', bleibt: 1, wenn: (c, j) => !weg(j, 'windlauf'), d: duese, tun: { id: 'frei', label: 'Mit feiner Nadel durchstoßen', min: 5, danach: 'Frei. Beide Strahlen treffen die Mitte der Scheibe.' } },
      { id: 'arme', name: 'Wischerarme', nenn: (c) => (zweiArme(c) ? 'Wischerarme' : 'Wischerarm'), d: arme, bolts: (c) => wischer(c).map((q) => [q.px, q.py]), nm: 20, min: 6, preis: 44, fit: 'bau', stellt: ['c:glas.arme'], hinweis: 'Unter der Kappe sitzt eine Mutter, darunter eine feine Verzahnung.',
        tun: { id: 'richten', label: 'Stellung & Winkel einstellen', min: 15, danach: 'Die Arme liegen unten an, die Lippe steht senkrecht auf dem Glas.' } },
      { id: 'blaetter', name: 'Wischerblätter', nenn: (c) => (zweiArme(c) ? 'Wischerblätter' : 'Wischerblatt'), sitzt: 'glas.arme', d: (c, j) => (weg(j, 'arme') && !weg(j, 'blaetter') ? '' : blaetter(c, j)), min: 4, preis: 28, fit: 'mm', genau: 1, mass: (c) => { const l = BLATT[c.id], n = (d) => l.map((x) => `${x + d} mm`).join(' und '); return [n(0), n(l[0] > 600 ? -50 : 50)]; }, lager: 1, norm: 1,
        tun: { id: 'putzen', label: 'Lippen & Scheibe entfetten', min: 15, stoff: 'glasrein', danach: 'Das Wasser liegt jetzt als glatter Film auf dem Glas.' } },
    ],
  };

  // ---------- Prüfungen ----------
  /** Was die Schablone zeigt */
  function misst(j) {
    const s = schaden(j); if (!s) return 'In der Scheibe ist kein Schaden.';
    if (s.spannung) return `Der Riss ist ${s.lang} cm lang. Einen Einschlag findet die Schablone nicht.`;
    if (s.lang) return `Der Krater hat ${s.krater} mm und sitzt ${s.rand} cm vom Rand. Der Riss daraus ist ${s.lang} cm lang.`;
    return `Krater ${s.krater} mm, mit allen Strahlen ${s.breit} mm. Zum Rand sind es ${s.rand} cm, zur Mitte vom Lenkrad ${s.lenk} cm.${s.geflickt ? ' Der Schaden ist mit Harz gefüllt.' : ''}`;
  }
  const wisch = (c) => c.id !== 'model3';
  Object.assign(PROBEN, {
    schablone: { name: 'Schablone auf den Schaden legen', min: 3, spiel: 'schablone', soll: 'Harz darf hinein, wenn alles passt: Krater bis 5 mm, mit allen Strahlen kleiner als eine Zwei-Euro-Münze (25,75 mm), mindestens 10 cm weg vom Rand und nicht im Blickfeld. Das ist ein 29 cm breiter Streifen vor dem Lenkrad, also 14,5 cm links und rechts von dessen Mitte.', ok: 'In der Scheibe ist kein Schaden.' },
    nagel: { name: 'Innen mit dem Fingernagel darüberfahren', min: 2, soll: 'Innen ist die Scheibe glatt. Sie besteht aus zwei Gläsern mit einer Folie dazwischen, und Harz hilft nur, wenn bloß das äußere getroffen ist.', ok: 'Innen ist alles glatt.' },
    rissspur: { name: 'Mit Lupe und Kugelschreiber zum Anfang vom Schaden', min: 4, soll: 'Ein Stein hinterlässt einen Krater, in den die Spitze vom Kugelschreiber hineinfällt. Fehlt er, stand die Scheibe unter Spannung.', ok: 'Kein Krater, kein Riss.' },
    regenschlauch: { name: 'Mit dem Schlauch suchen, wo es hereinrinnt', min: 25, spiel: 'schlauch', soll: 'Immer unten anfangen und erst weiter hinauf, wenn es innen trocken bleibt. Drinnen sitzt jemand mit der Taschenlampe. Wer oben anfängt, macht alles nass und weiß nichts.', ok: 'Innen bleibt es überall trocken.' },
    kanne: { name: 'Eine Kanne Wasser vor die Scheibe gießen', min: 3, soll: 'Es läuft in den Kasten unter der Scheibe und sofort hinter beiden Vorderrädern wieder heraus.', ok: 'Es plätschert sofort hinter beiden Vorderrädern heraus.' },
    wischprobe: { name: 'Scheibe nass machen und wischen', min: 3, spiel: 'wischprobe', soll: 'Beide Arme laufen ruhig, drehen oben ohne Schlag um und bleiben unten liegen. Danach ist die Scheibe klar.', ok: 'Läuft ruhig auf und ab und bleibt unten liegen. Die Scheibe ist klar.' },
    armspiel: { name: 'Wischerarme von Hand bewegen', min: 2, soll: 'Kein Arm lässt sich drehen, denn hinter der Abdeckung verbindet ein Gestänge die Arme mit dem Motor.', ok: 'Sitzt fest. Man spürt den Motor dagegenhalten.' },
    lippenwinkel: { name: 'Stellung der Wischlippe anschauen', min: 4, soll: 'In Ruhe steht die Lippe senkrecht auf dem Glas. Nur dann kippt sie bei jedem Richtungswechsel um und wird gezogen, nie geschoben.', ok: 'Steht senkrecht auf dem Glas, die Kante ist scharf.' },
    wischstrom: { name: 'Strom am Wischermotor messen', min: 8, tool: 'multi', nur: wisch, soll: 'Auf nassem Glas 3 bis 8 A. Mehr als 10 A heißt, dass etwas schwer geht. Fließt nichts, obwohl Spannung ankommt, ist der Motor hin.', ok: '5 A, und 12,4 V kommen an.' },
    waschtest: { name: 'Scheibenwascher ziehen', min: 1, soll: 'Zwei kräftige Strahlen, etwa auf die Mitte der Scheibe.', ok: 'Beide Strahlen treffen die Mitte.' },
    regentest: { name: 'Wischer auf Automatik, dann Wasser auf den Sensor', min: 3, nur: sensor, soll: 'Er wischt, sobald vor dem Spiegel Tropfen liegen, und hört auf, wenn es trocken ist.', ok: 'Drei Tropfen, und er wischt.' },
    kamerabild: { name: 'Bild der Frontkamera im Tester', min: 6, tool: 'obd2', nur: kamera, soll: 'Scharf bis zum Rand, und die eingeblendeten Linien liegen genau auf denen der Straße.', ok: 'Scharf, und die Linien liegen genau auf der Straße.' },
    kamstrom: { name: 'Spannung am Stecker der Kamera', min: 5, tool: 'multi', nur: kamera, need: ['glas.spiegel'], soll: 'Mit Zündung ein die volle Bordspannung und eine gute Masse.', ok: '12,3 V, Masse in Ordnung.' },
    klebeband: { name: 'Fugen abkleben und noch einmal fahren', min: 45, spiel: 'klebeband', nur: (c) => !gummi(c), muss: 'fahren', soll: 'Jedes Stück Fuge bekommt für eine Fahrt sein Klebeband. Wird es still, sitzt die Stelle darunter.', ok: 'Auch ohne Klebeband hört man nur den Fahrtwind.' },
    seifen: { name: 'Seifenwasser außen, Druckluft innen', min: 12, nur: (c) => !gummi(c), need: ['glas.leiste'], soll: 'Rund um die Scheibe bleibt der Schaum liegen. Wo die Klebenaht ein Loch hat, wirft er Blasen.', ok: 'Der Schaum liegt still, keine einzige Blase.' },
  });

  // ---------- Klagen ----------
  Object.assign(KLAGEN, {
    scheibe: { lvl: 1, kurz: 'Sprung in der Scheibe', nur: () => 1, sagt: ['In der Windschutzscheibe ist ein Sprung.', 'Mir ist ein Stein auf die Scheibe geflogen.'], proben: ['schablone', 'nagel', 'rissspur'],
      buch: 'Eine Windschutzscheibe besteht aus zwei Gläsern, dazwischen klebt eine zähe Folie. Darum zerfällt sie nicht, und darum kann man das äußere Glas flicken, solange das innere heil ist. Harz geht aber nur bei kleinen Schäden, weit weg vom Rand und nicht vor den Augen des Fahrers. Alles andere heißt neue Scheibe. Beginnt ein Riss ohne Krater am Rand, muss man fragen, was dort gegen das Glas drückt.' },
    nassfuss: { lvl: 2, kurz: 'Wasser im Fußraum', nur: () => 1, sagt: ['Der Teppich ist nass. Die Fenster waren aber zu!', 'Innen riecht es wie im Keller, und im Fußraum schwappt es.'], proben: ['teppich', 'regenschlauch', 'kanne', 'klimatropf', 'abdruecken'],
      buch: 'Wasser rinnt innen oft einen Meter weit, bevor es tropft. Wo es nass ist, sagt also wenig, wann es nass wird, sagt viel. Nur nach Regen: Es kommt von außen. Nur an heißen Tagen mit Klima: Es ist Kondenswasser. Immer, und es klebt: Es ist Kühlmittel. Mit dem Schlauch sucht man von unten nach oben, eine Stelle nach der anderen.' },
    wischer: { lvl: 1, kurz: 'Wischer spinnt', nur: () => 1, sagt: ['Mit den Wischern stimmt etwas nicht.', 'Bei Regen sehe ich nichts mehr.'], proben: ['wischprobe', 'armspiel', 'lippenwinkel', 'waschtest', 'regentest', 'sicherungen', 'wischstrom'],
      buch: 'Der Motor dreht immer im Kreis, das Gestänge macht daraus ein Hin und Her. Hört man ihn und nichts rührt sich, ist die Verbindung lose. Hört man nichts, fehlt Strom, oder der Motor ist hin. Laufen die Arme und die Scheibe bleibt trotzdem trüb, liegt es an Blatt, Winkel oder Glas. Rattern in beide Richtungen kommt vom Blatt oder vom Glas, Rattern in nur eine vom Winkel.' },
    assistent: { lvl: 3, kurz: 'Assistent fällt aus', nur: kamera, sagt: ['Im Tacho steht, der Spurassistent ist nicht verfügbar.', 'Er liest keine Schilder mehr und warnt auch nicht.'], proben: ['obd', 'kamerabild', 'kamstrom'],
      buch: 'Hinter dem Spiegel schaut eine Kamera durch die Scheibe. Sie muss auf den Zehntelgrad wissen, wohin sie schaut, darum gehört sie nach jedem Tausch der Scheibe neu eingemessen. Das Glas vor ihr ist Teil der Optik: Ein Schleier oder ein Wassertropfen macht sie blind. Fehlercode löschen hilft nicht, sie merkt sofort wieder, dass etwas nicht stimmt.' },
    windlaut: { lvl: 2, kurz: 'Pfeift bei Tempo', nur: (c) => !gummi(c), sagt: ['Ab 100 pfeift es, dass ich das Radio nicht mehr höre.', 'Auf der Autobahn klingt er wie ein Teekessel.'], proben: ['probefahrt', 'klebeband', 'seifen'],
      buch: 'Pfeifen ist Luft, die über eine Kante oder durch ein Loch strömt. Hören kann man die Stelle fast nie, das Geräusch wandert am Dach entlang. Also macht man die Fugen Stück für Stück mit Klebeband glatt und fährt jedes Mal dieselbe Strecke. Wird es still, war es das letzte Stück. Ob darunter nur die Leiste absteht oder die Klebenaht ein Loch hat, zeigt Seifenwasser.' },
  });

  // ---------- Fehler ----------
  const alt = (c) => !gummi(c) && c.jahr[0] < 2004, klima = (c) => Kabine.klima(c), mitWisch = (c) => SCENES.sich.wenn(c) && !!Elektrik.platz(c, 'wisch');
  const GLATT = 'Innen ist alles glatt.', HEIL = { 'glas.kleber': 'Rundum dicht.', 'glas.leiste': 'Liegt überall an.' }, FREI = 'Beide Löcher sind frei.';
  /** Neue Scheibe nötig, Harz wäre der falsche Weg */
  const tauschen = { std: 2.6, fix: [['glas.frontscheibe']], half: ['c:glas.frontscheibe'] };
  Object.assign(FEHLER, {
    steingut: { c: 'scheibe', std: .6, key: 'schablone', name: 'Kleiner Steinschlag', sagt: ['Auf der Autobahn hat es geknallt, und jetzt ist da ein kleiner Stern. Muss die ganze Scheibe neu?', 'Ein Lkw hat mir einen Stein nachgeworfen. Der Stern ist kleiner als mein Daumennagel.'],
      b: { nagel: GLATT, rissspur: 'Ein kleiner Krater mit kurzen Strahlen. Die Bruchflächen glänzen, da ist noch kein Dreck drin.' }, t: { 'glas.frontscheibe': 'Ein Stern mit kurzen Strahlen, sauber und trocken.' }, fix: [['c:glas.frontscheibe']], tausch: 'glas.frontscheibe',
      warum: 'Klein, weit weg vom Rand, nicht im Blickfeld, nur das äußere Glas getroffen: Dann reicht Harz. Zuerst zieht eine Pumpe die Luft aus den Rissen, dann drückt sie Harz hinein, und UV-Licht macht es hart. Ein Schatten bleibt, aber die Spannung ist weg. Eine neue Scheibe hätte das Fünffache gekostet, und der Kleber vom Werk wäre auch zerschnitten.' },
    steinfeld: { c: 'scheibe', ...tauschen, key: 'schablone', name: 'Steinschlag im Blickfeld', sagt: ['Der Steinschlag sitzt genau vor meiner Nase. Harz hinein und fertig, oder?', 'So ein kleiner Punkt, das kann nicht viel kosten!'],
      b: { nagel: GLATT, rissspur: 'Ein kleiner Krater mit kurzen Strahlen, ganz sauber.' }, t: { 'glas.frontscheibe': 'Ein kleiner Stern, genau in der Höhe der Augen.' }, halfText: 'Das Harz hält. Aber wenn ihm in der Nacht jemand entgegenkommt, blitzt genau vor seinen Augen ein Fleck auf, und beim Pickerl ist er damit durchgefallen.',
      warum: 'Klein war der Schaden, nur saß er vor dem Fahrer. Harz macht das Glas wieder fest, aber nie ganz unsichtbar, und bei Gegenlicht blendet der Schatten. Darum ist im Streifen vor dem Lenkrad keine Reparatur erlaubt. Wer nur die Größe misst und nicht den Ort, macht hier die Arbeit zweimal.' },
    steinrand: { c: 'scheibe', ...tauschen, key: 'rissspur', name: 'Steinschlag am Rand, Riss läuft', sagt: ['Gestern war da nur ein Punkt am Rand. Heute in der Früh geht ein Strich quer hinein.', 'Der Riss wird jeden Tag ein Stück länger.'],
      b: { nagel: GLATT, rissspur: 'Er beginnt an einem Krater dicht am Rand und läuft nach innen.' }, t: { 'glas.frontscheibe': 'Der Riss kommt aus einem Krater am Rand.' }, halfText: 'Eine Woche hat das Harz den Riss gehalten. Dann ist er daneben weitergelaufen.',
      warum: 'Am Rand hält der Kleber das Glas fest, und dort zerrt bei jeder Bodenwelle die Karosserie daran. Ein Schaden in dieser Zone wandert fast immer weiter, auch mit Harz. Zehn Zentimeter Abstand sind darum das Mindeste. Und ein Riss über fünf Zentimeter lässt sich ohnehin nicht mehr füllen.' },
    steinalt: { c: 'scheibe', lvl: 2, ...tauschen, key: 'rissspur', name: 'Alter Steinschlag voller Dreck', sagt: ['Den Steinschlag hab ich seit dem Herbst. Jetzt will ich ihn endlich richten lassen.', 'Der Punkt in der Scheibe war den ganzen Winter da. Ich hab ihn nie abgeklebt, macht das was?'],
      b: { nagel: GLATT, rissspur: 'Der Krater ist braun, und in den Strahlen steht ein grauer Schleier. Da sitzt der Dreck vom ganzen Winter drin.' }, t: { 'glas.frontscheibe': 'Der Stern ist braun statt klar.' }, halfText: 'Das Harz klebt am Dreck statt am Glas. Nach zwei Frostnächten war der Riss einen halben Meter lang.',
      warum: 'Von der Größe und vom Ort her hätte alles gepasst. Harz verbindet aber nur sauberes, trockenes Glas. Nach Monaten sitzen Schmutz, Salz und Wasser in den Rissen, und das bekommt keine Pumpe mehr heraus. Ein Stück klares Klebeband gleich nach dem Einschlag hätte die Scheibe gerettet.' },
    steininnen: { c: 'scheibe', lvl: 2, ...tauschen, key: 'nagel', name: 'Auch das innere Glas getroffen', sagt: ['Das war ein ordentlicher Brocken! Der Fleck ist aber nicht groß.', 'Außen ist nur ein kleiner Stern. Innen liegen aber Glaskrümel am Armaturenbrett.'],
      b: { nagel: 'Der Nagel bleibt hängen. Genau hinter dem Stern hat auch das innere Glas einen Sprung.', rissspur: 'Ein sauberer Krater mit kurzen Strahlen.' }, t: { 'glas.frontscheibe': 'Hinter dem Stern ist auch das innere Glas gesprungen.' }, halfText: 'Außen ist Harz drin, innen ist die Scheibe noch immer offen. Beim Putzen hat sich der Kunde daran geschnitten.',
      warum: 'Außen sah es nach einer schnellen Reparatur aus. Erst der Fingernagel hat verraten, dass der Stein bis ins innere Glas durchgeschlagen hat. Dann hält nur noch die Folie dazwischen, und die Scheibe hat viel von ihrer Kraft verloren. Harz erreicht den inneren Sprung nicht.' },
    hitzeriss: { c: 'scheibe', lvl: 2, ...tauschen, key: 'rissspur', name: 'Alter Steinschlag in der Kälte aufgerissen', sagt: ['Alles war vereist. Heizung auf voll, und auf einmal macht es knack!', 'Ich hab nur die Scheibe enteist, und jetzt geht ein Riss quer durch.'],
      b: { nagel: GLATT, rissspur: 'Er beginnt in der Mitte an einem kleinen, alten Krater und läuft in beide Richtungen.' }, t: { 'glas.frontscheibe': 'Der Riss läuft in Wellen quer durch die Scheibe.' }, halfText: 'So viel Harz gibt es gar nicht. Der Riss ist noch in derselben Woche bis zum Rand gelaufen.',
      warum: 'Glas dehnt sich, wenn es warm wird. Innen blies heiße Luft, außen lag Eis, und an der Schwachstelle war es zu viel. Eine heile Scheibe hält das aus, eine mit Steinschlag hat oft nicht einmal ein Viertel ihrer Kraft. Der Krater war lange vor diesem Morgen da. Hätte ihn jemand gleich gefüllt, wäre nichts passiert.' },
    rostriss: { c: 'scheibe', lvl: 3, std: 3.4, key: 'rissspur', nur: alt, name: 'Rost unter der Scheibe', sagt: ['Die Scheibe ist erst voriges Jahr neu gekommen, und jetzt ist sie schon wieder gerissen. Einen Stein hab ich nie gehört!', 'Der Riss war einfach da. In der Garage, über Nacht!'],
      b: { nagel: GLATT, rissspur: 'Kein Krater, nirgends. Der Riss beginnt genau am Rand unten, und dort wirft der Lack Blasen.' }, t: { 'glas.frontscheibe': 'Der Riss beginnt genau an der Kante, ohne jeden Einschlag.', 'glas.rahmen': 'Unten im Falz blüht dicker Rost. Er hat die Scheibe ein Stück hochgedrückt.', 'glas.leiste': 'Unten darunter kommt brauner Dreck heraus.' }, fix: [['glas.frontscheibe', 'c:glas.rahmen']], half: ['glas.frontscheibe'], halfText: 'Neue Scheibe, und nach drei Monaten der nächste Riss. Er beginnt an derselben Stelle.',
      warum: 'Ein Riss ohne Krater, der am Rand beginnt, kommt von einer Spannung. Rost braucht viel mehr Platz als das Blech, aus dem er wird. Er drückte so lange von unten gegen das Glas, bis es brach. Darum war auch die letzte neue Scheibe wieder hin. Erst blank schleifen und grundieren, dann kleben.' },

    kastenzu: { c: 'nassfuss', std: .9, key: 'kanne', zone: 'kasten', name: 'Wasserabläufe voller Laub', sagt: ['Nach jedem starken Regen steht beim Beifahrer das Wasser. Bei Sonne ist alles trocken.', 'Seit er unter dem Nussbaum steht, ist der Teppich nass.'],
      b: { teppich: 'Klatschnass. Klares Wasser, es riecht nach Laub.', regenschlauch: 'Kaum läuft Wasser unter die Scheibe, tropft es innen aus der Lüftung.', kanne: 'Es läuft nicht ab. Der Kasten unter der Scheibe füllt sich wie eine Badewanne.' }, t: { 'glas.ablauf': 'Ein dicker Pfropfen aus Laub und Nadeln. Darunter steht noch Wasser.', 'glas.windlauf': 'Darunter liegt Laub von mehreren Jahren.', 'luft.pollen': 'Tropfnass.', 'glas.kleber': 'Rundum dicht.' }, fix: [['c:glas.ablauf']], half: ['luft.pollen'], halfText: 'Neuer Pollenfilter. Beim nächsten Regen war er wieder tropfnass und der Teppich auch.',
      warum: 'Alles Wasser von der Scheibe rinnt in einen Kasten darunter und durch zwei Löcher ins Freie. Waren sie zu, stieg es, bis es in die Ansaugung der Lüftung lief. Von dort kommt es genau im Fußraum vom Beifahrer an. Kaputt war gar nichts. Zweimal im Jahr das Laub herausholen, und es bleibt trocken.' },
    klebleck: { c: 'nassfuss', lvl: 3, std: 1.6, key: 'regenschlauch', zone: 'scheibe', nur: (c) => !gummi(c), name: 'Lücke in der Klebenaht', sagt: ['Im Herbst hab ich eine neue Scheibe bekommen. Seitdem ist beim Fahrer der Teppich nass.', 'An der Säule neben mir rinnt bei Regen ein Faden Wasser herunter.'],
      b: { teppich: 'Beim Fahrer nass. An der Säule neben der Scheibe läuft eine Spur herunter.', regenschlauch: 'Unten bleibt es trocken. Erst am Rand der Scheibe rinnt es innen die Säule herunter.' }, t: { 'glas.kleber': 'Oben in der Ecke fehlt ein fingerbreites Stück. Man sieht bis aufs Blech.', 'glas.ablauf': FREI, 'glas.leiste': 'Heil, aber darunter ist es nass.' }, fix: [['c:glas.kleber']], half: ['glas.leiste'], halfText: 'Neue Leiste. Schön ist sie, aber die Leiste dichtet nichts ab. Beim nächsten Regen war der Teppich wieder nass.',
      warum: 'Dicht macht nicht die Leiste, sondern der Kleber darunter. Beim letzten Tausch hatte jemand die Raupe abgesetzt und nicht sauber wieder angefangen. Durch so eine Lücke rinnt das Wasser an der Säule hinunter und taucht erst im Teppich auf. Darum gehört die Raupe in einem Zug rund um die Scheibe.' },
    gummileck: { c: 'nassfuss', std: 1.4, key: 'regenschlauch', zone: 'scheibe', nur: gummi, name: 'Scheibengummi verhärtet', sagt: ['Bei Regen rinnt es mir auf die Knie. Der Wagen ist halt schon alt.', 'Nach der Waschstraße muss ich immer den Boden auswischen.'],
      b: { teppich: 'Auf beiden Seiten nass, klares Wasser.', regenschlauch: 'Unten bleibt es trocken. Am Rand der Scheibe quillt es innen unter dem Gummi heraus.' }, t: { 'glas.gummi': 'Hart wie Holz und in den Ecken gerissen.', 'glas.leiste': 'Lässt sich herausziehen, der Gummi darunter ist spröde.', 'glas.ablauf': FREI }, fix: [['glas.gummi']], half: ['glas.frontscheibe'], halfText: 'Neue Scheibe im alten Gummi. Es rinnt genauso weiter.',
      warum: 'Bei so alten Autos ist die Scheibe nicht geklebt, sie steckt in einem Gummiring. Der ist nach Jahrzehnten hart und legt sich nicht mehr an. Dichtmasse von außen hält einen Sommer. Mit einem neuen Gummi und einer Schnur ist es in einer Stunde für die nächsten Jahrzehnte gut.' },
    rostleck: { c: 'nassfuss', lvl: 4, std: 3.2, key: 'regenschlauch', zone: 'scheibe', nur: alt, name: 'Rost unter der Klebenaht', sagt: ['Dreimal haben sie die Scheibe schon abgedichtet, und es rinnt noch immer herein.', 'Wenn es regnet, tropft braunes Wasser auf die Pedale.'],
      b: { teppich: 'Nass und bräunlich, es riecht nach Eisen.', regenschlauch: 'Unten bleibt es trocken. Am Rand der Scheibe kommt es innen herein, und es ist braun.' }, t: { 'glas.kleber': 'An einer Stelle hängt sie nur noch am Rost. Dahinter ist es nass.', 'glas.rahmen': 'Der Rost ist unter den Kleber gekrochen und hat ihn abgehoben.', 'glas.ablauf': FREI }, fix: [['c:glas.rahmen', 'c:glas.kleber']], half: ['c:glas.kleber'], halfText: 'Von außen nachgeklebt. Nach dem Winter hat sich der Kleber samt dem Rost gelöst, und es rinnt wieder.',
      warum: 'Kleber hält nur so gut wie das, worauf er klebt. Bei einem früheren Tausch hatte der Schneiddraht den Lack verkratzt, und niemand hat den Kratzer grundiert. Der Rost ist unter die Naht gekrochen und hat sie abgehoben. Braunes Wasser war der Hinweis. Hier hilft nur: Scheibe heraus, blank schleifen, grundieren, neu kleben.' },
    nassfolie: { c: 'nassfuss', std: 1.1, key: 'regenschlauch', zone: 'tuer', name: 'Folie in der Tür undicht', sagt: ['Der Teppich ist nur am Rand nass, gleich neben dem Einstieg.', 'Seit der neue Lautsprecher drin ist, ist es unter mir nass.'],
      b: { teppich: 'Nass ist nur der Rand neben dem Einstieg. Klares Wasser.', regenschlauch: 'Schon ganz unten: Läuft Wasser über die Tür, kommt es innen über die Einstiegsleiste.' }, t: { 'tuerin.folie': 'Unten hat jemand sie abgelöst und nicht wieder angeklebt.', 'glas.ablauf': FREI, ...HEIL }, fix: [['tuerin.folie'], ['c:tuerin.folie']], half: ['c:glas.kleber'], halfText: 'Die Scheibe ist jetzt doppelt dicht. Nass ist der Teppich trotzdem, gleich neben dem Einstieg.',
      warum: 'In jeder Tür rinnt Regen am Fenster vorbei nach innen und unten durch Löcher wieder hinaus. Eine Folie trennt diesen nassen Teil vom Innenraum. Löst jemand sie für einen Lautsprecher und klebt sie nicht wieder an, läuft das Wasser über den Einstieg in den Teppich. Mit dem Schlauch von unten her war es die erste Stelle.' },
    nassklima: { c: 'nassfuss', std: .9, key: 'klimatropf', zone: '', nur: klima, name: 'Kondenswasser läuft nach innen', sagt: ['Dabei hat es seit Wochen nicht geregnet!', 'Im Urlaub in Kroatien war der Boden nass. Bei 35 Grad!'],
      b: { teppich: 'Beim Beifahrer nass. Klares Wasser, riecht nach nichts.', regenschlauch: 'Bis hinauf zum Dach bleibt innen alles trocken.', klimatropf: 'Unter dem Auto bleibt es trocken. Drinnen tropft es hinter dem Handschuhfach.' }, t: { 'luft.ablauf': 'Voller Blätter und Schlamm. Da geht nichts durch.', 'glas.ablauf': FREI, 'luft.verdampfer': 'Steht unten im Wasser.', ...HEIL }, fix: [['c:luft.ablauf']], half: ['c:glas.ablauf'], halfText: 'Die Abläufe unter der Scheibe sind blitzsauber. Am nächsten heißen Tag war der Teppich wieder nass.',
      warum: 'Der Kunde hat es selbst gesagt: kein Regen. Dann bleibt nur Wasser, das im Auto entsteht. Die Klimaanlage holt an schwülen Tagen literweise Wasser aus der Luft, und das muss durch einen kleinen Schlauch nach draußen. Der war zu. Merken: Immer zuerst fragen, wann es nass wird.' },
    nassheiz: { c: 'nassfuss', lvl: 3, std: 4.5, key: 'teppich', zone: '', nur: (c) => c.sprit !== 'E', name: 'Wärmetauscher undicht', sagt: ['Der Teppich ist nass und klebt. Und Kühlwasser muss ich auch dauernd nachfüllen.', 'Seit der Teppich feucht ist, riecht es nach Zuckerl.'],
      b: { teppich: 'Feucht und klebrig, riecht süßlich.', regenschlauch: 'Bis hinauf zum Dach kommt innen nichts dazu.', abdruecken: 'Fällt in zehn Minuten auf 1,1 bar. Unter dem Auto ist alles trocken.' }, t: { 'luft.heizer': 'An einer Lötstelle grün verkrustet und nass.', 'luft.ablauf': 'Frei.', 'glas.ablauf': FREI, ...HEIL }, fix: [['luft.heizer']], half: ['c:luft.ablauf'], halfText: 'Der Teppich hat zwei Tage lang getrocknet. Dann hat er wieder geklebt.',
      warum: 'Regenwasser klebt nicht und riecht nicht süß. Das war Kühlmittel aus dem kleinen Kühler im Armaturenbrett, der die Heizung wärmt. Den Beweis hat das Abdrücken gebracht: Druck weg, und außen alles trocken. Der Weg dorthin dauert einen halben Tag, darum muss man vorher sicher sein.' },

    blattalt: { c: 'wischer', std: .3, key: 'lippenwinkel', name: 'Wischerblätter verschlissen', sagt: ['Vor meinen Augen bleibt immer ein nasser Streifen stehen.', 'Die Wischer schmieren und rattern. Die Blätter sind noch vom Vorbesitzer.'],
      b: { wischprobe: 'Er läuft ruhig, aber bei jedem Zug bleibt an derselben Stelle ein nasser Streifen.', lippenwinkel: 'Senkrecht, aber die Kante ist rund und eingerissen.' }, t: { 'glas.blaetter': 'Der Gummi ist hart, eine Ecke hängt in Fransen.' }, fix: [['glas.blaetter']], half: ['c:glas.blaetter'], halfText: 'Einen Tag lang war die Sicht klar. Dann war der Streifen wieder da.',
      warum: 'Ein Streifen, der immer an derselben Stelle bleibt, kommt vom Blatt: Dort fehlt ein Stück der Kante. Schmiert es dagegen auf der ganzen Breite, liegt etwas auf dem Glas. Sonne und Eis machen Gummi hart, nach einem Jahr ist er meist am Ende. Und auf die Länge achten, denn zu lange Blätter schlagen aneinander.' },
    wachsfilm: { c: 'wischer', std: .4, key: 'wischprobe', name: 'Wachs auf der Scheibe', sagt: ['Seit der Waschstraße rattern die Wischer. Neue Blätter hab ich schon drauf, hilft nichts!', 'In der Nacht zieht jeder Wischer einen Schleier über die ganze Scheibe.'],
      b: { wischprobe: 'Er rattert hinauf und hinunter und zieht einen Schleier über die ganze Breite. Das Wasser steht in Perlen.' }, t: { 'glas.blaetter': 'Fast neu, die Kante ist scharf. Auf dem Finger bleibt ein schmieriger Film.' }, fix: [['c:glas.blaetter']], half: ['glas.blaetter'], halfText: 'Noch ein Satz neue Blätter, und sie rattern genauso.',
      warum: 'Neue Blätter, und trotzdem rattert es: Dann ist es nicht das Blatt. Heißwachs aus der Waschstraße legt sich auch auf das Glas. Der Gummi klebt, reißt los und klebt wieder, das hört man als Rattern. In Perlen steht das Wasser nur auf Fett oder Wachs, auf sauberem Glas liegt es als glatter Film.' },
    armschief: { c: 'wischer', lvl: 2, std: .5, key: 'lippenwinkel', name: 'Wischerarm verbogen', sagt: ['Beim Hinaufwischen ist er leise, beim Hinunterwischen rattert er. Mit neuen Blättern genauso.', 'Seit ich im Winter die Wischer losgerissen habe, rattert es.'],
      b: { wischprobe: 'Hinauf gleitet er, hinunter rattert er. Zug für Zug gleich.', lippenwinkel: 'Die Lippe steht schief, gut zehn Grad daneben. Die Kante selbst ist scharf.' }, t: { 'glas.arme': 'Der lange Arm ist ein bisschen verdreht.', 'glas.blaetter': 'Fast neu, die Kante ist scharf.' }, fix: [['glas.arme'], ['c:glas.arme']], half: ['glas.blaetter'], halfText: 'Neue Blätter, gleiches Rattern. Und wieder nur beim Hinunterwischen.',
      warum: 'Rattert er nur in eine Richtung, stimmt der Winkel nicht. Die Lippe muss nachgezogen werden. Steht der Arm schief, wird sie in einer Richtung geschoben, stellt sich auf und springt über das Glas. Blätter kann man da wechseln, so viele man will. Meistens passiert es, wenn jemand die angefrorenen Wischer hochreißt.' },
    armlose: { c: 'wischer', std: .4, key: 'armspiel', nur: zweiArme, name: 'Mutter am Wischerarm locker', sagt: ['Einer schlägt dem anderen auf die Finger.', 'Der Beifahrerwischer steht auf einmal mitten in der Scheibe.'],
      b: { wischprobe: 'Einer läuft voraus, der andere kommt nach und bleibt zu hoch stehen. Oben schlagen sie aneinander.', armspiel: 'Einer lässt sich auf seiner Welle drehen. Die Mutter unter der Kappe ist locker.' }, t: { 'glas.arme': 'Die feine Verzahnung ist noch gut, nur die Mutter war lose.', 'glas.gestaenge': 'Alle Gelenke sitzen fest auf ihren Kugeln.', 'glas.blaetter': 'Beide haben die richtige Länge. An einer Spitze ist der Gummi vom Schlagen ausgefranst.' }, fix: [['c:glas.arme']], half: ['glas.blaetter'], halfText: 'Neue Blätter. Zwei Tage später schlagen sie wieder aneinander, und eine Spitze ist schon zerfranst.',
      warum: 'Der Arm steckt auf einem Kegel mit feinen Zähnen, und nur die Mutter presst ihn darauf. War sie zu locker, ist er bei Schnee weitergerutscht. Zuerst die Arme in die richtige Stellung, dann mit 20 Nm festziehen. Wer nur nach Gefühl anzieht, trifft oft zu wenig oder reißt das Gewinde ab.' },
    stangeab: { c: 'wischer', lvl: 2, std: 1.1, key: 'armspiel', name: 'Wischergestänge abgesprungen', sagt: ['Der Motor surrt, aber der Wischer auf meiner Seite rührt sich nicht!', 'Mitten im Gewitter ist der Wischer stehen geblieben.'],
      b: { wischprobe: 'Man hört den Motor laufen. Vor dem Fahrer bleibt der Arm stehen.', armspiel: 'Der vor dem Fahrer schwenkt frei hin und her, ohne jeden Widerstand.', wischstrom: '2 A. Der Motor läuft fast ohne Last.' }, t: { 'glas.gestaenge': 'Eine Pfanne ist ausgeschlagen und von ihrer Kugel gesprungen.', 'glas.wmotor': 'Dreht kräftig und bleibt unten stehen.', 'glas.arme': 'Die Mutter sitzt fest.' }, fix: [['glas.gestaenge']], half: ['glas.wmotor'], halfText: 'Neuer Motor. Er surrt schöner als der alte, und der Wischer steht.',
      warum: 'Der Motor war zu hören, also hatte er Strom und Kraft. Zwischen Motor und Arm liegt nur das Gestänge, und dessen Gelenke sind Kugeln in Pfannen aus Kunststoff. Eine war ausgeleiert und sprang ab. Wieder draufdrücken geht, hält aber nur bis zum nächsten nassen Schnee.' },
    wellefest: { c: 'wischer', lvl: 2, std: 1.4, key: 'wischstrom', nur: wisch, name: 'Wischerwelle festgerostet', sagt: ['Die Wischer werden immer langsamer. Bei wenig Regen bleiben sie fast stehen.', 'Im Winter ging es noch, jetzt kriechen sie über die Scheibe.'],
      b: { wischprobe: 'Er kriecht hinauf und bleibt fast stehen. Auch auf ganz nassem Glas.', armspiel: 'Sitzt fest. Sehr fest.', wischstrom: '12 A, und der Motor wird heiß.' }, t: { 'glas.gestaenge': 'Die Wellen der Arme sind rostig und lassen sich von Hand kaum drehen.', 'glas.wmotor': 'Ohne Gestänge dreht er flott. Er ist nur heiß.', 'glas.arme': 'Rost auf der Welle.' }, fix: [['c:glas.gestaenge'], ['glas.gestaenge']], half: ['glas.wmotor'], halfText: 'Der neue Motor hat zwei Wochen gekämpft. Jetzt kriecht er genauso und ist heiß.',
      warum: 'Langsam und zugleich viel Strom heißt: Der Motor will, aber etwas hält ihn fest. Ein müder Motor würde wenig Strom ziehen. Die Wellen laufen in engen Buchsen unter der Abdeckung, und dort steht im Winter Salzwasser. Ausbauen, gängig machen, fetten. Der alte Motor läuft dann wieder wie neu.' },
    parkkontakt: { c: 'wischer', lvl: 2, std: .9, key: 'wischprobe', nur: wisch, name: 'Parkkontakt im Wischermotor hin', sagt: ['Beim Ausschalten bleiben die Wischer genau dort stehen, wo sie gerade sind.', 'Zum Abstellen muss ich genau den richtigen Moment erwischen.'],
      b: { wischprobe: 'Er läuft flott. Schaltet man aus, bleibt er sofort stehen, irgendwo mitten in der Scheibe.', wischstrom: '5 A, und 12,4 V kommen an.' }, t: { 'glas.wmotor': 'Im Getriebedeckel ist die Kontaktbahn durchgebrannt.', 'glas.gestaenge': 'Alles fest, alles leicht.', 'glas.arme': 'Die Mutter sitzt fest.' }, fix: [['glas.wmotor']], half: ['c:glas.arme'], halfText: 'Die Arme sitzen jetzt perfekt. Beim Ausschalten bleiben sie trotzdem mitten in der Scheibe stehen.',
      warum: 'Nach dem Ausschalten bekommt der Motor über einen eigenen Kontakt noch so lange Strom, bis die Arme unten sind. War dieser Kontakt verbrannt, war sofort Schluss. Stünden die Arme immer an derselben falschen Stelle, wären sie verdreht aufgesteckt. Hier war es jedes Mal eine andere.' },
    wmotortot: { c: 'wischer', lvl: 2, std: .9, key: 'wischstrom', nur: wisch, name: 'Wischermotor tot', sagt: ['Es regnet, und kein Wischer rührt sich!', 'Gestern haben die Wischer noch gezuckt, heute geht gar nichts mehr.'],
      b: { wischprobe: 'Nichts rührt sich, und man hört auch nichts.', wischstrom: '12,4 V kommen an, aber es fließt kein Strom.' }, t: { 'glas.wmotor': 'Riecht verbrannt. Die Kohlen sind bis auf den Rest abgeschliffen.', 'glas.gestaenge': 'Lässt sich leicht bewegen.', 'glas.arme': 'Die Mutter sitzt fest.' }, fix: [['glas.wmotor']], half: ['glas.gestaenge'], halfText: 'Neues Gestänge, und es ist genauso still.',
      warum: 'Kommt Spannung an und fließt trotzdem kein Strom, ist der Motor innen unterbrochen, meist an den Kohlen. Hätte die Spannung gefehlt, wäre zuerst die Sicherung dran gewesen. Zwei Messungen am selben Stecker, und man weiß, auf welcher Seite man sucht.' },
    wischsich: { c: 'wischer', std: .3, key: 'sicherungen', durch: 'wisch', nur: mitWisch, name: 'Angefrorene Wischer, Sicherung durch', sagt: ['In der Früh waren sie angefroren. Ich hab trotzdem eingeschaltet, und seitdem geht nichts.', 'Unter einem Haufen Schnee hab ich die Wischer eingeschaltet. Es hat kurz gebrummt.'],
      b: { wischprobe: 'Nichts rührt sich, und man hört auch nichts.', wischstrom: 'Am Stecker kommen 0 V an.' }, t: { 'glas.wmotor': 'Dreht an der Batterie einwandfrei.', 'glas.gestaenge': 'Lässt sich leicht bewegen.' }, fix: [['sich.wisch']], half: ['glas.wmotor'], halfText: 'Neuer Motor, und er bekommt genauso keinen Strom.',
      warum: 'Ein Motor, der nicht drehen kann, zieht ein Vielfaches an Strom. Dafür ist die Sicherung da: Sie opfert sich, bevor der Motor verbrennt. Hier war sie nicht das Zeichen für einen Kurzschluss, sondern hat ihre Arbeit gemacht. Zuerst freikratzen, dann einschalten.' },
    gelblase: { c: 'wischer', lvl: 2, std: .4, key: 'regentest', nur: sensor, name: 'Luft unter dem Regensensor', sagt: ['Auf Automatik wischt er bei Sonne und bleibt bei Regen stehen.', 'Seit der neuen Scheibe wischt er, wann er will.'],
      b: { wischprobe: 'Von Hand eingeschaltet läuft er, wie er soll.', regentest: 'Tropfen auf dem Glas: nichts. Scheibe trocken: Er wischt.' }, t: { 'glas.sensor': 'Im Gelkissen zwischen Sensor und Glas stecken Luftblasen.', 'glas.wmotor': 'Dreht kräftig und bleibt unten stehen.' }, fix: [['c:glas.sensor']], half: ['glas.blaetter'], halfText: 'Neue Blätter. Auf Automatik wischen sie jetzt bei Sonne besonders schön.',
      warum: 'Der Sensor schickt Licht ins Glas und misst, wie viel zurückkommt. Jeder Tropfen lenkt etwas davon ab, und genau so sieht für ihn eine Luftblase im Gelkissen aus. Das Kissen lässt sich nicht zweimal verwenden. Beim Wechsel der Scheibe gehört ein neues hinein, und es muss ohne Blase anliegen.' },
    duesezu: { c: 'wischer', std: .2, key: 'waschtest', name: 'Spritzdüse verstopft', sagt: ['Wenn ich spritze, kommt nur ein Rinnsal. Und dann schmiert alles.', 'Der Scheibenwascher surrt, aber nass wird nur die Haube.'],
      b: { wischprobe: 'Auf nassem Glas ist nach einem Zug alles klar.', waschtest: 'Die Pumpe surrt. Aus der Düse kommt nur ein müder Tropfen.' }, t: { 'glas.duese': 'Zugesetzt mit Wachs und Kalk.', 'glas.blaetter': 'Die Kante ist scharf.' }, fix: [['c:glas.duese']], half: ['glas.blaetter'], halfText: 'Neue Blätter wischen auf trockenem Dreck auch nicht besser.',
      warum: 'Die Pumpe war zu hören, also lag es nicht am Strom. Das Loch in der Düse ist kaum dicker als eine Nadel, und Wachs aus der Waschstraße setzt es zu. Die Blätter waren unschuldig, trocken wischt jedes schlecht. Mit einer feinen Nadel ist es in fünf Minuten erledigt.' },

    kamblind: { c: 'assistent', std: 1.2, key: 'kamerabild', name: 'Kamera nach Scheibentausch nicht eingemessen', sagt: ['Seit mir ein Bekannter die Scheibe getauscht hat, steht im Tacho: Spurassistent nicht verfügbar.', 'Er lenkt auf einmal mitten in der Spur dagegen!'],
      b: { obd: 'Frontkamera: Grundeinstellung fehlt.', kamerabild: 'Scharf. Aber die eingeblendeten Linien liegen einen halben Meter neben denen der Straße.' }, t: { 'glas.kamera': 'Sauber und fest in ihrem Halter.', 'glas.fenster': 'Klar wie Luft.' }, fix: [['c:glas.kamera']],
      warum: 'Die Kamera sah gut, nur wusste sie nicht, wohin sie schaut. Jede Scheibe sitzt ein bisschen anders, und mit ihr der Halter. Darum bekommt sie nach dem Tausch eine Tafel mit bekanntem Muster in genauem Abstand vor die Nase und rechnet sich neu aus. Tesla macht das unterwegs, auf Straßen mit guten Linien.' },
    kamtrueb: { c: 'assistent', std: 1.4, key: 'kamerabild', name: 'Schleier vor der Kamera', sagt: ['Der Spurassistent geht nur bei bedecktem Himmel. Sobald die Sonne tief steht, ist er weg.', 'In der Früh sagt er: Kamera verschmutzt. Ich putze die Scheibe jeden Tag!'],
      b: { obd: 'Frontkamera: Sicht eingeschränkt.', kamerabild: 'Milchig, als läge Nebel davor. Außen ist die Scheibe an der Stelle sauber.' }, t: { 'glas.fenster': 'Innen liegt ein grauer Film auf dem Glas, genau vor der Linse.', 'glas.kamera': 'Die Linse ist sauber.' }, fix: [['c:glas.fenster']], half: ['glas.kamera'], halfText: 'Neue Kamera, gleicher Nebel.',
      warum: 'Der Kunde hatte recht, außen war alles sauber. Aus dem Kunststoff im Auto dampfen Stoffe aus, und die schlagen sich innen auf dem kalten Glas nieder, auch im engen Raum vor der Kamera. Dort kommt kein Putztuch hin. Kamera heraus, Glas reinigen, die Linse nie berühren, und danach neu einmessen.' },
    kamtot: { c: 'assistent', lvl: 4, std: 1.4, key: 'kamstrom', name: 'Frontkamera ausgefallen', sagt: ['Spurassistent, Notbremse, Schilder: alles auf einmal weg.', 'Seit gestern steht da, dass alle Assistenten aus sind. Dabei hat niemand etwas gemacht!'],
      b: { obd: 'Frontkamera: keine Antwort.', kamerabild: 'Schwarz. Der Tester bekommt keine Verbindung.' }, t: { 'glas.kamera': 'Von außen sieht man nichts. Sie bleibt kalt, obwohl Strom anliegt.', 'glas.fenster': 'Klar wie Luft.' }, fix: [['glas.kamera']], half: ['c:glas.fenster'], halfText: 'Das Glas ist sauber, das Bild bleibt schwarz.',
      warum: 'Keine Antwort kann zwei Gründe haben: kein Strom oder ein totes Steuergerät. Am Stecker lagen volle 12,3 Volt und eine gute Masse, also war es die Kamera. Eine neue muss zum Auto passen und danach eingemessen werden. Ohne diese Messung hätte man vielleicht ein Kabel gesucht, das gesund ist.' },

    windleiste: { c: 'windlaut', std: .5, key: 'klebeband', name: 'Leiste an der Scheibe steht ab', sagt: ['Ab 100 pfeift es, und wenn ein Lkw vorbeifährt, flattert etwas.', 'Seit der Waschstraße pfeift es oben an der Scheibe.'],
      b: { probefahrt: 'Ab 90 pfeift es, und bei Seitenwind flattert es dazu.', klebeband: 'Mit Band über der Leiste oben ist es still.', seifen: 'Der Schaum liegt still, keine einzige Blase.' }, t: { 'glas.leiste': 'Oben hat sie sich aus ihrer Nut gelöst und steht einen Finger breit ab.', 'glas.kleber': 'Rundum dicht.' }, fix: [['glas.leiste']], half: ['c:glas.kleber'], halfText: 'Die Naht ist jetzt doppelt dicht. Pfeifen tut es trotzdem.',
      warum: 'Mit dem Klebeband war die Stelle gefunden, aber noch nicht der Grund. Die Seifenprobe zeigte, dass der Kleber dicht ist. Also kam die Luft nicht durch, sie strich nur über eine Kante, die abstand. Leisten verlieren mit den Jahren ihre Spannung. Eine neue kostet wenig, zurückdrücken hält nur bis zur nächsten Autobahn.' },
    windkleber: { c: 'windlaut', lvl: 3, std: 1.4, key: 'seifen', name: 'Loch in der Klebenaht', sagt: ['Seit der neuen Scheibe pfeift es ab 100. Die Leiste haben sie schon zweimal getauscht.', 'Es pfeift, und bei Regen beschlägt genau dort oben die Scheibe.'],
      b: { probefahrt: 'Ab 90 pfeift es, hoch und gleichmäßig.', klebeband: 'Mit Band über der Fuge oben ist es still.', seifen: 'Oben wirft der Schaum Blasen, eine nach der anderen.' }, t: { 'glas.kleber': 'Oben ist in der Raupe ein Loch, so groß wie ein Kirschkern.', 'glas.leiste': 'Nagelneu, sie liegt überall an.' }, fix: [['c:glas.kleber']], half: ['glas.leiste'], halfText: 'Die dritte neue Leiste, und bei 100 pfeift es wieder.',
      warum: 'Zwei neue Leisten hatten nichts geändert, das hätte schon stutzig machen müssen. Die Seifenblasen zeigten, dass Luft durch die Naht geht. Bei Tempo saugt der Fahrtwind außen, und durch das kleine Loch pfeift die Luft von innen hinaus. Ist das Loch klein, reicht Nachkleben. Bei einem großen müsste die Scheibe heraus.' },
  });
  window.Scheibe = { mitWisch: (c) => SCENES.sich.wenn(c) && !!Elektrik.platz(c, 'wisch'), CX, FORM, ausschnitt, schale, umriss, punkt, stueck, stelle, unten, kante, wischer, arm, nabe, blatt, enden, dreh, schaden, misst, stern, RISSE, gummi, sensor, kamera, spiegelDach, lenkx, BLATT, stand, krank, motorort, MOTOR, klebt, bis, glas, folgen, HART };
})();
