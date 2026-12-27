/* Achsen und Lenkung als Bild: Vorderachse (SCENES.fahrwerk), Hinterachse (SCENES.hachse) und Lenkung (SCENES.lenkung), je Bauart anders.

   Gezeichnet wird räumlich aus Gelenkpunkten. Ein Punkt [u, v, w] steht in Zentimetern und zählt immer von der Mitte des Rads aus:
   u = nach innen zur Mitte vom Auto, v = nach vorn, w = nach oben. Man schaut von hinten in Fahrtrichtung auf das linke Rad, links ist also links.
   Was weiter vorn liegt, rückt im Bild nach rechts oben (Kavalierprojektion). So sieht man Lenker, Federn und Räder in einem Bild. */
(() => {
  const { box, disc, ring, P, L, rays } = Zeichne, { mix } = CarArt, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', GUMMI = '#23292c', BLECH = '#47545a', FEDER = '#3b8a87';
  const z = (x) => +x.toFixed(1), weg = (j, k) => !!j && j.raus.includes(k);

  // ---------- Projektion ----------
  const K = 4, A = .42, B = .24, X0 = 92, Y0 = 254;
  /** Bildpunkt zu [u, v, w] */
  const p = ([u, v, w]) => [z(X0 + K * (u + A * v)), z(Y0 - K * (w + B * v))];
  const s = (q) => p(q).join(' '), plus = (a, b) => a.map((x, i) => x + b[i]), zwischen = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  /** Fläche längs zum Auto, zum Beispiel Rad und Bremsscheibe. Innen gelten v nach rechts und w nach oben in Zentimetern. */
  const laengs = (u, svg) => `<g transform="matrix(${z(K * A)} ${-K * B} 0 ${-K} ${z(X0 + K * u)} ${Y0})">${svg}</g>`;
  const kreis = (u, r, f, sw = 1.6, v = 0, w = 0) => laengs(u, `<circle cx="${v}" cy="${w}" r="${r}" fill="${f}" stroke="${O}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/>`);
  /** Liegende Fläche in der Höhe w: Ecken [u, v], mit weichen Ecken und dick Zentimeter stark */
  function platte(l, w, dick, f, dunkel) {
    const q = l.map(([u, v]) => p([u, v, w])), n = q.length, d = (dy) => q.map((a, i) => { const b = q[(i + 1) % n], v = q[(i + n - 1) % n], t = (x, y, r) => { const h = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1, k = Math.min(r, h / 2) / h; return `${z(x[0] + (y[0] - x[0]) * k)} ${z(x[1] + (y[1] - x[1]) * k + dy)}`; }; return `${i ? 'L' : 'M'}${t(a, v, 7)}Q${a[0]} ${z(a[1] + dy)} ${t(a, b, 7)}`; }).join('') + 'Z';
    return P(d(dick * K), dunkel || '#2b3438') + P(d(0), f);
  }
  /** Rundes Rohr oder Stange zwischen zwei Punkten, d Bildpunkte dick. m = Punkt dazwischen, zu dem es sich hinbiegt */
  function stab(a, b, d, f = '#9aa5a9', glanz = .45, m) {
    const [x1, y1] = p(a), [x2, y2] = p(b), h = Math.hypot(x2 - x1, y2 - y1) || 1, o = (x1 <= x2 ? -1 : 1) * d * .24, nx = z(-(y2 - y1) / h * o * -1), ny = z((x2 - x1) / h * o), q = m && p(m), weg2 = (i, k) => `M${z(x1 + i)} ${z(y1 + k)}${q ? `Q${z(q[0] + i)} ${z(q[1] + k)} ` : 'L'}${z(x2 + i)} ${z(y2 + k)}`, t = weg2(0, 0);
    return L(t, O, d + 3) + L(t, f, d) + (glanz ? L(weg2(nx, ny), '#fff', Math.max(1, d * .16), glanz) : '') + tipp(t, Math.max(24, d + 8));
  }
  /** Unsichtbar breite Linie: Dünne Stangen trifft man mit dem Finger sonst schlecht */
  const tipp = (d, w = 24) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="${w}" stroke-linecap="round" pointer-events="stroke"/>`;
  /** Gummilager, dessen Schraube nach vorn zeigt: man sieht es von hinten als Ring */
  const buchse = (q, r = 11, tief = 5) => { const [x, y] = p(q), [a, b] = p(plus(q, [0, tief, 0])); return L(`M${a} ${b}L${x} ${y}`, O, 2 * r + 3) + L(`M${a} ${b}L${x} ${y}`, '#59656a', 2 * r) + disc(x, y, r, STAHL) + disc(x, y, r * .76, GUMMI, 1) + disc(x, y, r * .4, '#c3cbce', 1.2); };
  /** Gummilager mit senkrechter Schraube */
  const buchsehoch = (q, r = 15) => { const [x, y] = p(q); return `<ellipse cx="${x}" cy="${y + 7}" rx="${r}" ry="${z(r * .5)}" fill="#3a4448" stroke="${O}" stroke-width="1.600"/><path d="M${x - r} ${y}v7M${x + r} ${y}v7" stroke="${O}" stroke-width="1.600"/><rect x="${x - r}" y="${y}" width="${2 * r}" height="7" fill="#3a4448"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${z(r * .5)}" fill="#8e999d" stroke="${O}" stroke-width="1.600"/><ellipse cx="${x}" cy="${y}" rx="${z(r * .72)}" ry="${z(r * .35)}" fill="${GUMMI}"/><ellipse cx="${x}" cy="${y}" rx="${z(r * .32)}" ry="${z(r * .17)}" fill="#c3cbce" stroke="${O}" stroke-width="1"/>`; };
  /** Kugelgelenk mit Manschette. hoch = 1: Der Zapfen zeigt nach oben */
  const kugel = (q, hoch = 1, r = 9) => { const [x, y] = p(q), h = hoch * 1; return P(`M${x - r} ${y}h${2 * r}l${-r * .55} ${-h * 11}h${-r * .9}Z`, GUMMI) + L(`M${x - r * .7} ${y - h * 4}h${r * 1.4}`, '#4a555a', 1.4) + box(x - 3, h > 0 ? y - 19 : y + 11, 6, 9, 1.5, STAHL) + disc(x, z(y + h * 2), r, '#59656a') + disc(x, z(y + h * 2), r * .45, '#8e999d', 1); };
  /** Sechskant */
  const mutter = (x, y, r = 5) => P(`M${Array.from({ length: 6 }, (_, i) => `${z(x + r * Math.cos(i * 1.0472))} ${z(y + r * Math.sin(i * 1.0472))}`).join('L')}Z`, '#d5dbdd', 1.2);

  // ---------- Rad und Bremse ----------
  const RB = 10; // halbe Breite vom Reifen
  /** Punkt am Rand eines Kreises mit Radius r in der Ebene u */
  const rand = (u, r, t) => [z(X0 + K * (u + A * r * Math.cos(t))), z(Y0 - K * r * (Math.sin(t) + B * Math.cos(t)))];
  const bogen = (u, r, t0, t1, n = 24) => Array.from({ length: n + 1 }, (_, i) => rand(u, r, t0 + (t1 - t0) * i / n).join(' ')).join('L');
  function rad(c) {
    const R = c.R, t = Math.atan(1 / B), r = R * .66, L0 = bogen(-RB, R, t, t + Math.PI), innen = bogen(RB, R, t + Math.PI, t + 2 * Math.PI);
    let h = P(`M${L0}L${innen}Z`, '#2b3134', 2);
    [-6, -1.500, 3].forEach((u) => { h += L(`M${bogen(u, R, t + .1, t + Math.PI - .1)}`, '#14181a', 3); });
    Array.from({ length: 15 }, (_, i) => t + .2 + i * (Math.PI - .4) / 14).forEach((a) => { h += L(`M${rand(-9, R, a).join(' ')}L${rand(-6.800, R, a + .02).join(' ')}M${rand(4, R, a).join(' ')}L${rand(7, R, a - .02).join(' ')}`, '#14181a', 1.8); });
    return h + kreis(RB, R - .6, '#2f363a', 1.6) + kreis(RB, R * .87, 'none', .8) + kreis(RB, r, '#7b878c') + kreis(RB - 1.500, r * .93, '#3a4448', 1.2);
  }
  const scheibe = (r = 14.500) => kreis(1, r, '#8c979c') + kreis(3, r, 'url(#mScheibe)') + kreis(3, r * .62, '#717d82', 1.2) + kreis(6, r * .5, GUSS);
  const sattel = (r = 14.500) => { const q = (u, v, w) => s([u, v, w]); return P(`M${q(-1, -r + 5, 5.500)}L${q(8, -r + 5, 5.500)}L${q(8, -r - 1, -5)}L${q(-1, -r - 1, -5)}Z`, '#59646a') + P(`M${q(4, -r + 6, 6)}L${q(10, -r + 6, 6)}Q${q(12.500, -r + 3, 1)} ${q(10, -r - 1, -5.500)}L${q(4, -r - 1, -5.500)}Z`, ALU); };

  // ---------- Karosserie ----------
  const hellwert = (h) => [1, 3, 5].reduce((a, i, k) => a + parseInt(h.slice(i, i + 2), 16) * [.3, .59, .11][k], 0) / 255;
  /** Wagenfarbe, um d abgedunkelt. Dunkle Lacke werden zuerst heller, sonst verschwinden im Radhaus alle Kanten. */
  const lack = (j, c, d = .3) => { const f = (j && j.farbe) || c.farben[0], h = hellwert(f); return mix(h < .34 ? mix(f, '#aab6bd', .52 - h) : f, '#20272a', d); };
  /** Weg um eine liegende Fläche in der Höhe w, um eine Fläche längs zum Auto und um einen Kreis in der Ebene u */
  const flach = (l, w) => `M${l.map(([u, v]) => s([u, v, w])).join('L')}Z`, laengsweg = (u, l) => `M${l.map(([v, w]) => s([u, v, w])).join('L')}Z`, kreisweg = (u, r) => `M${bogen(u, r, 0, 6.2832)}Z`;
  /** Kasten längs zum Auto, vorn bei V durchgeschnitten: Oberseite, Innenseite, Schnitt und Hohlraum */
  const kasten = ([l, r, u, o], V) => [flach([[l, V], [l, 90], [r, 90], [r, V]], o), laengsweg(r, [[V, o], [90, o], [90, u], [V, u]]), `M${s([l, V, o])}L${s([r, V, o])}L${s([r, V, u])}L${s([l, V, u])}Z`, `M${s([l + 1.300, V, o - 1.300])}L${s([r - 1.300, V, o - 1.300])}L${s([r - 1.300, V, u + 1.300])}L${s([l + 1.300, V, u + 1.300])}Z`];
  const malkasten = (k, hell, f) => P(k[0], hell) + P(k[1], f) + P(k[2], hell) + P(k[3], '#1b2124', 1.2);
  /** Umrisse vom Radhaus vorn. dom = Punkt, an dem das Federbein oben anliegt, holm = Unter- und Oberkante vom Längsträger */
  function radhausform(c, dom, [u, o] = [11, 22]) {
    const [dx, dy] = p(dom), y0 = z(dy - 7), W = p([34, 0, 16]), R = c.R + 6, V = -16, aus = bogen(-12, R, 1.72, -.32), [ax, ay] = rand(-12, R, 1.72);
    return { aus, nische: `M${aus}L${W[0] + 26} ${z(W[1] + 74)}Q${W[0] + 40} ${z(W[1] + 74)} ${W[0] + 40} ${z(W[1] + 60)}V-6H70Q32 2 30 44Z`, wand: `M${dx + 30} -6H366V${z(p([40, 60, o])[1])}L${W[0] + 14} ${z(p([35, V, o - 4])[1])}L${dx + 43} ${y0 + 9}Q${dx + 40} ${y0} ${dx + 30} ${y0}Z`, dom: `M${dx - 46} -6L${dx - 41} ${y0 + 6}Q${dx - 40} ${y0} ${dx - 32} ${y0}H${dx + 30}V-6Z`, traeger: kasten([35, 45, u, o], V),
      schnitt: `M${ax} ${ay}L30 44Q32 2 70 -4M${dx - 46} -4L${dx - 41} ${y0 + 6}Q${dx - 40} ${y0} ${dx - 32} ${y0}H${dx + 30}Q${dx + 40} ${y0} ${dx + 43} ${y0 + 9}L${z(W[0] + 6)} ${z(p([35, V, o - 2])[1])}` };
  }
  /** Das Radhaus im Schnitt: Kotflügel, Federbeindom, innere Wand und Längsträger in Wagenfarbe */
  function radhaus(c, j, dom, holm) {
    const f = lack(j, c, .34), hell = lack(j, c, .1), q = radhausform(c, dom, holm);
    return P(q.nische, '#39434a', 0) + L(`M${q.aus}`, O, 6) + L(`M${q.aus}`, f, 3.500) + P(q.wand, f) + P(q.dom, rahmen(c) ? '#4b575c' : lack(j, c, .62)) + malkasten(q.traeger, ...(rahmen(c) ? RAHMEN : [hell, f])) + L(q.schnitt, O, 9) + L(q.schnitt, hell, 6);
  }

  // ---------- Radträger ----------
  /** Innenseite vom Radlagergehäuse. sl = 1: Der Lenkhebel zeigt nach vorn, -1 nach hinten. oben = Höhe, bis zu der es hinaufreicht */
  function traeger(sl, { oben = 14, f = GUSS, hebel = 14, unten = -12, hw = -4 } = {}) {
    const d = `M-4 ${oben}H4L5 6Q8 3 7 -3L4 ${unten + 2}Q0 ${unten - 2} -4 ${unten + 2}L-7 -3Q-8 3 -5 6Z`, arm = `M${sl * 3} 2L${sl * (hebel + 1)} ${hw + 2}Q${sl * (hebel + 4)} ${hw} ${sl * (hebel + 1)} ${hw - 2.500}L${sl * 3} -6Z`, w = 'vector-effect="non-scaling-stroke" stroke-linejoin="round"';
    const form = (u, a) => laengs(u, `<path d="${arm}" fill="${a}" stroke="${O}" stroke-width="1.600" ${w}/><path d="${d}" fill="${a}" stroke="${O}" stroke-width="1.600" ${w}/>`);
    return form(6.500, '#4c575c') + form(9, f) + kreis(9, 5.600, '#7d898e') + kreis(9, 4.200, '#3a4448', 1.2);
  }

  // ---------- Feder und Dämpfer ----------
  /** Eigene Achse von a nach b: innen zählt y nach oben von 0 bis zur Länge, die der Funktion mitgegeben wird */
  const achse = (a, b, fn) => { const [x1, y1] = p(a), [x2, y2] = p(b); return `<g transform="translate(${x1} ${y1}) rotate(${z(Math.atan2(x2 - x1, y1 - y2) * 57.3)})">${fn(z(Math.hypot(x2 - x1, y2 - y1)))}</g>`; };
  /** Schraubenfeder von y0 bis y1 (nach oben negativ), Halbmesser r, n Windungen. teil: 'h' = hintere Hälften, 'v' = vordere */
  function feder(y0, y1, r, n, teil, d = 7.500, f = FEDER) {
    const h = (y0 - y1) / n, e = r * .26; let t = '';
    for (let i = 0; i < n; i++) { const y = y0 - i * h; t += teil === 'v' ? `M${-r} ${z(y)}Q${z(-r * .5)} ${z(y + e * 1.5)} 0 ${z(y + e * .9 - h * .22)}T${r} ${z(y - h * .5)}` : i < n ? `M${r} ${z(y - h * .5)}Q${z(r * .5)} ${z(y - h * .5 - e * 1.6)} 0 ${z(y - h * .72 - e * .8)}T${-r} ${z(y - h)}` : ''; }
    return L(t, O, d + 3) + L(t, teil === 'v' ? f : mix(f, '#14191b', .45), d) + (teil === 'v' ? L(t, '#fff', 1.4, .35) : '');
  }
  const teller = (y, r, f = '#2f383c', h = 6) => `<ellipse cx="0" cy="${y + h}" rx="${r}" ry="${z(r * .24)}" fill="#1e2427" stroke="${O}" stroke-width="1.600"/><ellipse cx="0" cy="${y}" rx="${r}" ry="${z(r * .24)}" fill="${f}" stroke="${O}" stroke-width="1.600"/>`;
  /** McPherson-Federbein: unten im Radträger geklemmt oder verschraubt, oben mit dem Stützlager im Dom */
  const federbein = (a, b, { schrauben = 1, r = 27, n = 5 } = {}) => achse(a, b, (h) => { const t = -h * .5, o = -h + 12; return box(-10, t - 6, 20, -t + 16, 4, '#2f383c') + L(`M-5 ${t}V4`, '#fff', 2, .25) + (schrauben ? P('M-13 -34H13V2H-13Z', '#4b575c') : box(-13, -26, 26, 24, 4, '#4b575c')) + feder(t - 3, o + 4, r, n, 'h') + teller(t, r + 3) + box(-3, o, 6, t - o - 4, 1, '#e4e9ea') + `<path d="M-8 ${z(o + 6)}h16l-2 26h-12z" fill="#1e2427" stroke="${O}" stroke-width="1.400"/>` + feder(t - 3, o + 4, r, n, 'v') + teller(o - 4, r + 2, '#3a4448', 7) + `<path d="M-22 ${z(o - 6)}Q-20 ${z(o - 18)} -9 ${z(o - 19)}H9Q20 ${z(o - 18)} 22 ${z(o - 6)}Z" fill="#59656a" stroke="${O}" stroke-width="1.600"/>` + box(-4, o - 27, 8, 9, 2, STAHL); });

  // ---------- Vorderachse: Gelenkpunkte je Bauart ----------
  /* art: bein (Federbein und ein Dreieckslenker), zwei (Federbein und zwei Stäbe unten), doppel (Lenker oben und unten), starr
     f = Werkstoff der Lenker: blech, alu, guss. sl = 1: Lenkgetriebe vor der Achse, -1 dahinter (wie im Unterboden)
     oben: [Höhe, Abstand der Lager nach hinten und vorn, 'zwei' = zwei einzelne Stäbe]. streb = zweiter Stab unten: 1 nach vorn, -1 nach hinten
     kugel = Starrachse mit geschlossener Achskugel: Das Rad schwenkt um Zapfen mit Kegelrollenlagern, und je Seite hält ein einziger langer Längslenker die Achse
     gabel = Das Federbein endet unten in einer Gabel, zwischen ihren Zinken läuft die Antriebswelle durch
     feder = Die Feder steht extra auf dem Querlenker, das Federbein ist nur ein Dämpfer. klemme = Der Stabilisator ist ohne Koppelstange am Querlenker festgeklemmt
     hydro = Zylinder mit Öl statt Feder und Stoßdämpfer, obendrauf eine Kugel mit Stickstoff (hydro.js)
     blatt = Eine Blattfeder aus Glasfaser liegt quer unter dem Wagen und drückt mit ihren Enden auf die Querlenker, das Federbein ist nur ein Dämpfer
     kegel = Radlager aus zwei Kegelrollenlagern, ihr Spiel stellt man mit der Nabenmutter ein. splint = Die Mutter hält ein Splint, sonst ein verstemmter Bund
     umlauf = Kugelumlauflenkung: links das Lenkgetriebe mit seinem Hebel, rechts ein zweiter, der mitschwenkt, dazwischen die Lenkstange. An jedem Hebel hängt eine Spurstange */
  const VORN = {
    kaefer: { art: 'kurbel', f: 'guss' },
    golf2: { art: 'bein', f: 'blech' }, golf7: { art: 'bein', f: 'blech' }, corsa: { art: 'bein', f: 'blech' }, fabia: { art: 'bein', f: 'blech' }, fiat500: { art: 'bein', f: 'blech' }, twingo: { art: 'bein', f: 'blech' }, focus: { art: 'bein', f: 'blech' }, octavia: { art: 'bein', f: 'blech' }, superb: { art: 'bein', f: 'blech' }, passat: { art: 'bein', f: 'alu' },
    v70: { art: 'bein', f: 'alu' }, mini: { art: 'bein', f: 'guss' }, prius: { art: 'bein', f: 'blech' }, ptcruiser: { art: 'bein', f: 'guss' }, voyager: { art: 'bein', f: 'guss' }, mustang: { art: 'bein', f: 'blech' },
    e90: { art: 'zwei', f: 'alu', streb: 1 }, w204: { art: 'zwei', f: 'alu', streb: 1 }, p911: { art: 'zwei', f: 'alu', streb: -1 },
    a4: { art: 'doppel', f: 'alu', oben: [29, 13, 13, 'zwei'], streb: -1, lh: -9 }, c300: { art: 'doppel', f: 'guss', oben: [30, 12, 12], streb: 1 }, model3: { art: 'doppel', f: 'alu', oben: [32, 12, 12], streb: 1 }, mx5: { art: 'doppel', f: 'blech', oben: [13, 11, 11], holm: [20, 30] }, t4: { art: 'doppel', f: 'blech', oben: [14, 12, 12], stab: 1, holm: [22, 32] }, xantia: { art: 'bein', f: 'blech', hydro: 1 }, p206: { art: 'bein', f: 'blech' }, niva: { art: 'doppel', f: 'blech', oben: [14, 12, 12], holm: [20, 30], umlauf: 1, nm: 120, kegel: 1 }, berlingo: { art: 'bein', f: 'blech' }, astra: { art: 'bein', f: 'blech' }, alfa147: { art: 'doppel', f: 'guss', oben: [30, 12, 12], gabel: 1 }, civic: { art: 'doppel', f: 'blech', oben: [30, 12, 12], gabel: 1 }, e30: { art: 'bein', f: 'guss', nm: 83 }, ka: { art: 'bein', f: 'blech' }, yaris: { art: 'bein', f: 'blech' }, wj: { art: 'starr', f: 'blech', lh: 7 }, puchg: { art: 'starr', f: 'blech', lh: 7, kugel: 1, kegel: 1, klemm: 1 }, panda: { art: 'bein', f: 'blech' }, zafira: { art: 'bein', f: 'blech' }, clio: { art: 'bein', f: 'blech' }, sprinter: { art: 'bein', f: 'blech', blatt: 1, kegel: 1, klemm: 1 }, v240: { art: 'bein', f: 'blech', kegel: 1, splint: 1 }, t5: { art: 'bein', f: 'blech' },
    wrangler: { art: 'starr', f: 'blech', lh: 7 },
    golf4: { art: 'bein', f: 'blech' }, smart: { art: 'bein', f: 'blech' }, e46: { art: 'bein', f: 'alu' }, jimny: { art: 'starr', f: 'blech', lh: 7, kugel: 1 }, ram: { art: 'doppel', f: 'guss', oben: [30, 13, 13], holm: [9, 23] },
    w124: { art: 'bein', f: 'blech', feder: 1, klemme: 1, umlauf: 1, nm: 120 }, s211: { art: 'doppel', f: 'alu', oben: [30, 12, 12], streb: 1 }, duster: { art: 'bein', f: 'blech' }, forester: { art: 'bein', f: 'blech', nm: 100 }, zoe: { art: 'bein', f: 'blech' }, rx8: { art: 'doppel', f: 'alu', oben: [14, 12, 12], holm: [20, 30], nm: 127 }, trabant: { art: 'quer', f: 'blech' }, ente: { art: 'schwinge', f: 'blech' },
  };
  const FARBE = { blech: BLECH, alu: '#b9c2c7', guss: '#737e83' }, V = (c) => VORN[c.id], sl = (c) => (Boden.BODEN[c.id].lenkung || V(c).art === 'starr' ? 1 : -1), vorn = (c) => !c.heck || !!c.allrad;
  const ist = (...a) => (c) => a.includes(V(c).art), rahmen = (c) => !!Boden.BODEN[c.id].rahmen, RAHMEN = ['#5b676c', '#39434a'], extra = (c) => !!V(c).feder, umlauf = (c) => !!V(c).umlauf;
  /** Punkte der Lenkung an der Achse: Kugelkopf, Kontermutter, Axialgelenk */
  const LENK = (c) => { const q = sl(c), h = V(c).lh || -4; return { kopf: [12, q * 14, h], mutter: [22, q * 15, h + .6], innen: [42, q * 17, h + 2] }; };
  const KUGEL = [9, 0, -13], DOM = (c) => (V(c).art === 'doppel' ? [24, 0, V(c).oben[0] > 20 ? 54 : 48] : [19, -3, 54]);

  // ---------- Starre Vorderachse: Wrangler und Jimny ----------
  const ACHSROHR = '#525f65', RAIL = [31, 41, 35, 46];
  /** Achsgabel: Oben und unten sitzen in ihr die Traggelenke */
  const GABEL = `M${[[13, 5], [11.500, 12], [7.500, 12.500], [7.500, 8.500], [9.500, 6], [9.500, -7], [7.500, -10], [7.500, -13.500], [11.500, -13], [13, -5]].map(([u, w]) => s([u, 0, w])).join('L')}Z`;
  /** Radhaus, Leiterrahmen und das Achsrohr mit dem Differential. Der Kotflügel vom Jeep ist flach, nach vorn und hinten ist sein Radhaus offen. */
  function starrbild(c, j) {
    const f = lack(j, c, .3), hell = lack(j, c, .08), [dx, dy] = p([57, 0, 0]);
    return (c.jeep ? P('M150 -6H366V96L300 118H176L150 60Z', f) + P('M-6 34H176Q190 34 190 48V60H-6Z', hell) + P('M-6 56H186Q180 74 160 74H-6Z', '#2b3236') : radkasten(heckform(c, 45), c, j)) + malkasten(kasten(RAIL, -20), ...RAHMEN)
      + P(`M${s([34, 0, 7])}h${4 * K}v18h${-4 * K}Z`, ACHSROHR) + stab([12, 0, 0], [92, 0, 0], 30, ACHSROHR, .25) + `<ellipse cx="${dx}" cy="${dy}" rx="46" ry="50" fill="${ACHSROHR}" stroke="${O}" stroke-width="1.600"/>` + rays(dx, dy, 10, () => `<circle cy="-41" r="3.400" fill="#aab3b7" stroke="${O}"/>`) + P(`M${dx - 26} ${dy - 8}Q${dx - 34} ${dy + 26} ${dx - 40} ${dy + 34}h34Q${dx + 6} ${dy + 24} ${dx + 18} ${dy - 4}Z`, '#5f6c72') + disc(dx - 22, dy + 34, 19, '#8a959a') + disc(dx - 22, dy + 34, 9, '#4b575c', 1.2)
      + (V(c).kugel ? '' : P(GABEL, '#69757b'));
  }
  /** Achskugel vom Jimny: Das Ende der Achse ist eine hohle Kugel voll Fett, darin läuft das Gelenk der Antriebswelle. Der Achsschenkel greift wie eine Schale darum. */
  const achskugel = () => { const [x, y] = p([14, 0, 0]); return kreis(10.500, 8.800, '#69757b') + disc(x, y, 27, '#aeb8bc') + `<path d="M${x - 17} ${y - 13}Q${x - 6} ${y - 24} ${x + 9} ${y - 20}" fill="none" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>` + stab([19.500, 0, 0], [30, 0, 0], 30, ACHSROHR, .25); };
  /** Dichtring: ein Blechring mit acht Schrauben, dahinter ein Filz und ein Gummi, die auf der Kugel schleifen */
  const kugelring = () => laengs(11.500, `<path fill-rule="evenodd" d="M-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM-6.600 0a6.600 6.600 0 1 0 13.200 0a6.600 6.600 0 1 0 -13.200 0Z" fill="#8a959a" stroke="${O}" stroke-width="1.600" vector-effect="non-scaling-stroke"/><circle r="6.500" fill="none" stroke="${GUMMI}" stroke-width=".9"/>`) + Array.from({ length: 8 }, (_, i) => { const [x, y] = p([11.500, 7.800 * Math.cos(i * .7854), 7.800 * Math.sin(i * .7854)]); return disc(x, y, 2.300, '#d5dbdd', .9); }).join('');
  /** Längslenker: von der Achse nach hinten zum Rahmen. Man schaut ihnen fast auf das Ende. */
  const nachhinten = (a, b, d) => { const [x, y] = p(a), [x2, y2] = p(b); return stab(a, b, d, '#4b575c', .35) + box(x - 12, y - 7, 24, 14, 5, '#59656a') + disc(x2, y2, d * .7, '#59656a') + disc(x2, y2, d * .32, '#c3cbce', 1); };
  const LANG = { u: [[25, -3, -6], [30, -52, 1]], o: [[37, -2, 8], [39, -44, 11]] };
  /** Der eine Längslenker vom Jimny fasst die Achse an zwei Stellen, davor und dahinter. So kann sie nicht kippen und braucht oben keinen zweiten. */
  const ARM = [[27, 11, -6], [28, -10, -6], [32, -56, 1]], langarm = () => { const [x, y] = p(ARM[2]); return stab(ARM[0], ARM[2], 19, '#4b575c', .35) + ARM.slice(0, 2).map((q) => { const [a, b] = p(q); return box(a - 13, b - 8, 26, 16, 5, '#59656a') + mutter(a, b, 5); }).join('') + disc(x, y, 14, '#59656a') + disc(x, y, 6, '#c3cbce', 1); };

  // ---------- Vorderachse: Teile ----------
  const oben = (c) => V(c).oben, starr = (c) => V(c).art === 'starr', drin = (j, k) => !weg(j, k), stiel = (q) => plus(q, [0, 0, 5]);
  /** Dreieckslenker aus Blech: eine gepresste Platte mit Loch */
  const blechlenker = (l, w, loch) => platte(l, w, 1.700, BLECH) + (loch ? (([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="4.500" fill="#1b2124" stroke="${O}" stroke-width="1.200"/>`)(p([...loch, w])) : '');
  /** Unterer Lenker je Bauart */
  function unten(c) {
    const f = FARBE[V(c).f], K0 = KUGEL; if (starr(c)) return V(c).kugel ? langarm() : nachhinten(...LANG.u, 15);
    if (extra(c)) return blechlenker([[47, 22], [42, 24], [20, 7], [9, 6], [6, 0], [9, -6], [20, -9], [42, -31], [47, -30], [46, -20], [37, -8], [37, 4]], -10, null) + (([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="27" ry="8.500" fill="#2f383c" stroke="${O}" stroke-width="1.600"/><ellipse cx="${x}" cy="${y}" rx="11" ry="3.600" fill="#1b2124" stroke="${O}" stroke-width="1"/>`)(p([27, -2, -9.500])) + exzenter([45, 20, -10], 20, 10) + exzenter([45, -27, -10], -20, 11) + kugel(K0);
    if (V(c).art === 'bein') {
      const v = [44, 1, -10], h = [41, -31, -9];
      return (V(c).f === 'blech' ? blechlenker([[45, 6], [43, -2], [31, -8], [40, -25], [45, -33], [38, -37], [22, -14], [10, -5], [6, 0], [9, 5], [24, 4], [39, 8]], -10, [23, -4]) : stab(K0, h, 17, f, .4, [27, -12, -11]) + stab(plus(K0, [3, 0, .5]), v, 16, f, .4) + stab(K0, plus(K0, [5, -1, .2]), 22, f, 0)) + buchse(v) + buchsehoch(h) + kugel(K0);
    }
    if (V(c).art === 'zwei') return stab([44, -4, -10], plus(K0, [1, -2, 0]), 15, f) + buchse([45, -4, -10], 12) + kugel(plus(K0, [1, -2, 0]));
    if (c.id === 'a4') return stab([45, 6, -10], plus(K0, [1, 3, 0]), 16, f) + buchse([46, 6, -10], 11) + kugel(plus(K0, [1, 3, 0]));
    if (V(c).streb) return stab([45, -5, -10], plus(K0, [1, -2, 0]), 17, f) + buchse([46, -5, -10], 12) + kugel(plus(K0, [1, -2, 0]));
    return blechlenker([[46, 16], [42, 9], [20, 4], [42, -10], [46, -17], [40, -20], [10, -5], [6, 0], [10, 5], [40, 19]], -11, [20, 0]) + buchse([45, 13, -11], 10) + buchse([45, -16, -11], 10) + kugel(K0);
  }
  /** Zweiter Stab unten: Zugstrebe nach vorn oder Führungslenker nach hinten, mit großem Hydrolager */
  function strebe(c) {
    const q = V(c).streb, f = FARBE[V(c).f], a = plus(KUGEL, [2, q * 5, .6]), b = q > 0 ? [43, 35, -9] : [42, -33, -9];
    return stab(a, b, 13, f, .45, q > 0 ? [18, 30, -10] : [18, -26, -11]) + (q > 0 ? buchsehoch(b, 17) : buchsehoch(b, 17)) + kugel(a, 1, 8);
  }
  /** Oberer Lenker: Dreieck oder zwei einzelne Stäbe */
  function oberer(c) {
    if (starr(c)) return nachhinten(...LANG.o, 12); const [w, v, zwei] = oben(c), f = FARBE[V(c).f], k = [10, 0, w], h = [34, -v, w + 1], n = [34, v, w + 1];
    return zwei ? stab(plus(k, [0, 2.500, 0]), n, 11, f) + buchse(n, 9) + stab(plus(k, [0, -2.500, 0]), h, 11, f) + buchse(h, 9) + box(p(k)[0] - 9, p(k)[1] - 9, 18, 17, 4, '#aab3b7') : stab(k, n, 12, f) + buchse(n, 9) + stab(k, h, 12, f) + buchse(h, 9) + kugel(k, -1, 8);
  }
  /** Federbein für Achsen mit zwei Lenkerebenen: steht auf dem unteren Lenker. T4 hat nur den Dämpfer, die Feder ist dort ein Drehstab. */
  const duenn = (a, b, d = 15, f = '#2f383c') => achse(a, b, (h) => box(-d / 2, -h * .52, d, h * .52 - 4, 4, f) + L(`M${-d * .22} ${z(-h * .48)}V-10`, '#fff', 1.8, .3) + box(-2.500, -h + 12, 5, h * .48 - 10, 1, '#e4e9ea') + box(-d / 2 - 1.500, -h + 14, d + 3, h * .26, 3, '#4b575c') + disc(0, 0, 8.500, '#59656a') + disc(0, 0, 3.500, '#c3cbce', 1) + box(-14, z(-h + 4), 28, 11, 4, '#59656a') + box(-3.500, z(-h - 5), 7, 10, 2, STAHL));
  /** Mercedes: Die Feder steht zwischen Querlenker und Karosserie, das Dämpferbein daneben führt nur das Rad */
  const federextra = (c) => achse([27, -2, -9.500], [28, -2, 25.500], (h) => feder(-3, -h + 3, 25, 6, 'h', 8) + box(-7, -h, 14, 24, 4, '#1e2427') + feder(-3, -h + 3, 25, 6, 'v', 8)) + duenn([10.500, 0, 4], DOM(c), 20);
  /** Napf der Karosserie, in dem die Feder oben steckt */
  const federteller = (c, j) => (([x, y]) => P(`M${x - 34} ${y - 8}Q${x - 34} ${y - 20} ${x - 20} ${y - 20}H${x + 48}V${y + 6}H${x + 30}Q${x + 30} ${y + 14} ${x} ${y + 14}T${x - 30} ${y + 4}Z`, lack(j, c, .5)) + `<ellipse cx="${x}" cy="${y + 4}" rx="29" ry="8" fill="#1e2427" stroke="${O}" stroke-width="1.600"/>`)(p([28, -2, 26]));
  /** Sprinter: Die Blattfeder aus Glasfaser reicht von Rad zu Rad. In der Mitte klemmen sie zwei Platten am Achsträger fest, außen liegt sie mit einem Gummi auf dem Querlenker. */
  const querblatt = () => { const [x, y] = p([22, 0, -6]), [kx, ky] = p([62, 0, -5]); return box(x - 13, y - 2, 26, 15, 4, GUMMI) + platte([[17, -5], [17, 5], [96, 6], [96, -6]], -5.500, 2.300, '#46544a') + L(`M${s([20, 3, -5.500])}L${s([95, 4, -5.500])}M${s([20, 0, -5.500])}L${s([95, 0, -5.500])}`, '#7f9182', 1.300, .7) + box(kx - 17, ky - 16, 34, 30, 3, '#8a959a') + mutter(kx - 9, ky - 7, 4.500) + mutter(kx + 9, ky - 7, 4.500) + mutter(kx - 9, ky + 6, 4.500) + mutter(kx + 9, ky + 6, 4.500); };
  const fuss = (c) => (c.id === 'a4' ? [20, 4, -10] : V(c).streb ? [21, -4, -9] : [21, 0, -9]);
  /** Federzylinder vorn: außen glatt, unten im Radträger geklemmt. Die Kugel obendrauf gehört zur Baugruppe hydro. */
  const hydrobein = (a, b, j) => achse(a, b, (h) => box(-13, z(-h + 22), 26, z(h - 60), 5, '#8d979b') + L(`M-7 ${z(-h + 30)}V-44`, '#fff', 2.400, .4) + box(-15, z(-h * .5), 30, 9, 3, '#59656a') + Array.from({ length: 4 }, (_, i) => box(-12, -44 + i * 5, 24, 6, 3, '#23292c')).join('') + P('M-13 -28H13V4H-13Z', '#4b575c') + box(-8, z(-h + 8), 16, 16, 3, STAHL) + (weg(j, 'hydro.kugelv1') ? Hydro.loch(0, z(-h)) : Hydro.kugel(0, z(-h - 12), 23, Hydro.bar(j, 'kugelv1'))));
  /** Federbein mit Gabel: Die hintere Zinke geht vor der Welle vorbei, die vordere dahinter, dort sieht man nur ihre Enden. */
  const gabelbein = (c) => { const zinke = (v, a, b) => stab([21, v, a], [21, v, b], 11, '#59656a', .3), [x, y] = p([21, 0, 12]); return zinke(5, 11, 3.500) + zinke(5, -2.500, -8) + federbein([21, 0, 12], DOM(c), { schrauben: 0, r: 25, n: 5 }) + P(`M${x - 17} ${y + 9}Q${x - 17} ${y - 7} ${x - 5} ${y - 9}H${x + 8}Q${x + 17} ${y - 8} ${x + 15} ${y + 2}Z`, '#59656a') + zinke(-5, 10, -8) + mutter(...p([21, -7, -8]), 5); };
  const bein = (c, j) => (V(c).hydro ? hydrobein([10.500, 0, 4], DOM(c), j) : starr(c) ? achse([34, 0, 6.500], [35, 2, 34], (h) => feder(-4, -h + 4, 27, 6, 'h') + box(-9, -h * .3, 18, h * .3, 4, '#1e2427') + box(-8, -h, 16, h * .26, 4, '#1e2427') + feder(-4, -h + 4, 27, 6, 'v')) + duenn([22, -9, -3], [26, -7, 42]) : extra(c) ? federextra(c) : V(c).blatt ? box(p([10.500, 0, 4])[0] - 15, p([10.500, 0, 4])[1] - 26, 30, 30, 4, '#4b575c') + duenn([10.500, 0, 4], DOM(c), 24) : V(c).art !== 'doppel' ? federbein([10.500, 0, 4], DOM(c)) : V(c).stab ? duenn(fuss(c), DOM(c), 17) : V(c).gabel ? gabelbein(c) : federbein(fuss(c), DOM(c), { schrauben: 0, r: 25, n: 6 }));
  /** Koppelstange: vom Stabilisator hinauf ans Federbein, bei Doppellenkern an den unteren Lenker */
  const KOP = (c) => (starr(c) ? [[44, 8, 4], [44, 12, 27]] : V(c).art === 'doppel' ? [[31, -8, -10.500], [34, -13, 4]] : [[15, -5, 23], [20, -7, -5]]);
  const koppel = (c) => { const [a, b] = KOP(c); return stab(a, b, 7, '#5b676c') + [a, b].map((q) => { const [x, y] = p(q); return disc(x, y, 9, GUMMI) + disc(x, y, 3.600, '#c3cbce', 1); }).join(''); };
  /** Das Ende vom Stabilisator, dort abgeschnitten, wo auch der Längsträger durchgeschnitten ist */
  const STAB = (c) => (V(c).klemme ? [[19, 6, -7.500], [31, 34, -4]] : [KOP(c)[1], starr(c) ? [70, 14, 28] : V(c).art === 'doppel' ? [50, -16, 5] : [27, -18, -4]]);
  const stabi = (c) => { const [u, e] = STAB(c); return stab(u, e, 10, '#4b575c', .3) + (([x, y]) => disc(x, y, 6, '#aab3b7'))(p(e)) + (V(c).klemme ? (([x, y]) => box(x - 14, y - 8, 28, 15, 5, '#59656a') + disc(x - 9, y - 1, 3, '#c3cbce', 1) + disc(x + 9, y - 1, 3, '#c3cbce', 1))(p(u)) : ''); };
  /** Antriebswelle mit zwei Gelenken und ihren Manschetten */
  function welle(c) {
    const falten = (a, b, r1, r2, n = 4) => { const [x1, y1] = p(a), [x2, y2] = p(b); let u = '', o = ''; for (let i = 0; i <= n; i++) { const q = i / n, r = r1 + (r2 - r1) * q, x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q; u += `${i ? 'L' : 'M'}${z(x)} ${z(y - r)}`; o = `L${z(x)} ${z(y + r)}${o}`; if (i < n) { const m = (i + .5) / n, rm = (r1 + (r2 - r1) * m) * .72; u += `L${z(x1 + (x2 - x1) * m)} ${z(y1 + (y2 - y1) * m - rm)}`; o = `L${z(x1 + (x2 - x1) * m)} ${z(y1 + (y2 - y1) * m + rm)}${o}`; } } return P(`${u}${o}Z`, GUMMI); };
    const [x, y] = p([13, 0, 0]), [xi, yi] = p([54, 2, 2]);
    return stab([22, 0, .5], [47, 2, 1.800], 11, '#8d989d') + falten([17, 0, 0], [25, 0, .6], 15, 7) + P(`M${x} ${y - 19}H${x + 14}Q${x + 20} ${y - 18} ${x + 20} ${y}T${x + 14} ${y + 19}H${x}Z`, '#8a959a') + falten([50, 2, 1.900], [42, 2, 1.500], 15, 7) + P(`M${xi} ${yi - 20}H${xi - 14}Q${xi - 20} ${yi - 19} ${xi - 20} ${yi}T${xi - 14} ${yi + 20}H${xi}Z`, '#8a959a') + box(xi, yi - 23, 9, 46, 2, '#717d82');
  }
  /** Spurstangenkopf mit Kontermutter */
  function kopf(c) { const q = LENK(c), [x, y] = p(q.mutter); return stab(plus(q.kopf, [1, 0, 0]), zwischen(q.kopf, q.mutter, .92), 13, '#4a555a', .3) + kugel(q.kopf, 1, 9) + box(x - 5, y - 9, 9, 18, 2, '#c9a24a'); }
  const spurstange = (c, j) => (weg(j, 'lenkung.axial') ? '' : (({ mutter: a, innen: b }) => stab(plus(a, [-3, 0, 0]), b, 8, '#aab4b8'))(LENK(c)));
  /** Kugelumlauflenkung: Vom Lenkgetriebe geht ein Hebel herunter, an ihm hängen außen die Spurstange und innen die Lenkstange */
  function gestaenge(c, j) {
    const { innen: q } = LENK(c), f = plus(q, [11, 0, 0]), [x, y] = p(plus(q, [6, 0, 20])), da = !weg(j, 'lenkung.getriebe');
    return (weg(j, 'lenkung.stange') ? '' : stab(f, [92, q[1], q[2] - 1], 11, '#8d989d')) + (da ? box(x - 17, y - 24, 66, 46, 8, '#7d898e') + disc(x, y - 1, 15, '#69757b') + rays(x, y - 1, 4, () => `<circle cy="-11" r="2.400" fill="#c3cbce" stroke="${O}"/>`) + stab(plus(q, [6, 0, 14]), plus(q, [6, 0, 1]), 14, '#5b676c', .3) + stab(plus(q, [-1, 0, 0]), plus(f, [1, 0, 0]), 17, '#5b676c', .3) : '') + (da && !weg(j, 'lenkung.stange') ? kugel(f, 1, 8) : '') + (weg(j, 'lenkung.axial') ? '' : kugel(q, 1, 8));
  }
  /** Lenkgetriebe mit Faltenbalg, soweit es hier zu sehen ist */
  function zahnstange(c, j) {
    if (umlauf(c)) return gestaenge(c, j); if (weg(j, 'lenkung.getriebe')) return ''; const { innen: q } = LENK(c), a = p(plus(q, [-1, 0, 0])), b = p(plus(q, [11, 0, .4])), n = 6, balg = Array.from({ length: n }, (_, i) => { const x = a[0] + (b[0] - a[0]) * (i + .5) / n, y = a[1] + (b[1] - a[1]) * (i + .5) / n, r = 8 + i * 1.500; return `<ellipse cx="${z(x)}" cy="${z(y)}" rx="5" ry="${r}" fill="#2b3236" stroke="${O}" stroke-width="1.300"/>`; }).join('');
    return stab(plus(q, [10, 0, .4]), [90, q[1], .5], 21, '#b7c0c4') + (weg(j, 'lenkung.balg') ? stab(q, plus(q, [11, 0, .4]), 9, '#dfe5e7') + disc(...p(q), 9, '#7d898e') : balg);
  }
  const GETRIEBE = `M${s([54, 14, 12])}Q${s([57, 14, 15])} ${s([62, 14, 16])}L372 ${p([80, 14, 16])[1]}V${p([80, 0, -8])[1]}H${p([57, 0, -8])[0]}Q${s([53, 0, -8])} ${s([53, 0, -4])}Z`, TRAEGER = [[38, 20], [82, 20], [82, -21], [38, -21], [35, -14], [35, 13]];
  /** Achskörper vorn. Am Zafira kann man ihn ausbauen (werktag.js), ein neuer ist heller */
  const achstraeger = (j) => (weg(j, 'fahrwerk.traeger') ? '' : platte(TRAEGER, -9.500, 3.200, j && j.neu && j.neu['fahrwerk.traeger'] ? '#93a0a5' : '#69757b') + (([x, y]) => `<ellipse cx="${x + 34}" cy="${y}" rx="24" ry="8" fill="#39434a" stroke="${O}" stroke-width="1.200"/>`)(p([52, 0, -9.500])));
  function hinten(c, j) {
    const s1 = sl(c) > 0, lenk = zahnstange(c, j) + (s1 ? spurstange(c, j) : ''), hoch = V(c).art === 'doppel' && oben(c)[0] > 20, h = { oben: hoch ? oben(c)[0] - 2 : V(c).art === 'doppel' ? 12 : 14, f: V(c).f === 'alu' ? '#b4bdc1' : GUSS, hw: V(c).lh || -4 };
    if (starr(c)) return Zeichne.grund() + spurstange(c, j) + starrbild(c, j) + rest(c, j, { oben: 8, unten: -9, hw: 7, f: GUSS }) + (V(c).kugel ? achskugel() : '') + stabi(c);
    return Zeichne.grund() + radhaus(c, j, DOM(c), V(c).holm) + (extra(c) ? federteller(c, j) : '') + (vorn(c) ? P(GETRIEBE, '#a9b2b6') : '') + (s1 ? lenk : '') + achstraeger(j) + (s1 ? '' : lenk) + rest(c, j, h) + stabi(c);
  }
  /** Rad, Bremse und Radträger, soweit noch da */
  const rest = (c, j, h) => (weg(j, 'rad.rad') ? '' : rad(c)) + (weg(j, 'rad.scheibe') ? '' : scheibe()) + (weg(j, 'rad.sattel') ? '' : sattel()) + traeger(sl(c), h);
  const punkte = (...l) => l.map((q) => (q.length > 2 ? p(q) : q)), um = (q, dx, dy) => { const [x, y] = p(q); return [z(x + dx), z(y + dy)]; };

  /* Einstellen geht nur am Boden stehend und mit den Messköpfen an den Rädern. verstellt: Dieser Winkel stimmt nicht mehr, sobald das Teil ab war, verstelltNeu: sobald ein neues drin ist. */
  const MESSEN = { tool: 'achs', muss: 'stehen', immer: 1, danach: 'Eingestellt und festgezogen.' }, vornlos = (c) => (starr(c) ? '' : 'ev');
  const F = {
    name: 'Vorderachse', lift: 1, wenn: () => 1, bg: hinten,
    ebene: { vor: 'spur', d: (c, j) => (sl(c) < 0 ? spurstange(c, j) : '') },
    ordnung: (l, c) => (sl(c) > 0 ? [...l.filter((x) => x.id === 'spur'), ...l.filter((x) => x.id !== 'spur')] : l), // was vorn liegt, wird zuerst gezeichnet
    teile: [
      { id: 'oben', name: 'Querlenker oben', nenn: (c) => (starr(c) ? 'Längslenker oben' : 'Querlenker oben'), wenn: (c) => !!oben(c) || (starr(c) && !V(c).kugel), d: oberer, need: ['rad.rad'], bolts: (c) => { if (starr(c)) return LANG.o.map(p); const [w, v] = oben(c); return punkte([34, v, w + 1], [34, -v, w + 1], [10, 0, w]); }, nm: 60, min: 45, preis: 68, fit: 'bau', lager: 1, tool: 'hammer', toolrein: '', verstellt: vornlos },
      { id: 'antrieb', name: 'Antriebswelle', d: welle, need: ['rad.rad', 'fahrwerk.spur'], bolts: () => [p([10, 0, 0])], nm: 250, min: 45, preis: 140, fit: 'mm', tool: 'abzieher', toolrein: '', wenn: vorn },
      { id: 'zugstrebe', name: 'Zugstrebe', nenn: (c) => ({ a4: 'Führungslenker unten', p911: 'Längsstrebe', model3: 'Strebe unten vorn' }[c.id] || 'Zugstrebe'), wenn: (c) => !!V(c).streb, d: strebe, need: ['rad.rad'], bolts: (c) => punkte(V(c).streb > 0 ? [43, 35, -9] : [42, -33, -9], plus(KUGEL, [2, V(c).streb * 5, 4])), nm: 100, min: 35, preis: 82, fit: 'bau', lager: 1, tool: 'hammer', toolrein: '', verstellt: vornlos },
      { id: 'querlenker', name: 'Querlenker', nenn: (c) => (V(c).kugel ? 'Längslenker' : starr(c) ? 'Längslenker unten' : c.id === 'a4' ? 'Traglenker unten' : V(c).art === 'doppel' ? 'Querlenker unten' : 'Querlenker'), d: unten, need: (c) => ['rad.rad', ...(extra(c) ? ['fahrwerk.federbein'] : [])], bolts: (c) => (V(c).kugel ? ARM.map(p) : extra(c) ? [p([45, 20, -10]), p([45, -27, -10]), um(KUGEL, 0, -14)] : starr(c) ? LANG.u.map(p) : V(c).art === 'bein' ? [p([44, 1, -10]), p([41, -31, -9]), um(KUGEL, 0, -14)] : V(c).streb ? [p([46, -4, -10]), um(KUGEL, 4, -14)] : [p([45, 13, -11]), p([45, -16, -11]), um(KUGEL, 0, -14)]), nm: (c) => V(c).nm || 90, min: 40, preis: 74, fit: 'bau', lager: 1, tool: 'hammer', toolrein: '', verstellt: vornlos, hinweis: 'Gummilager erst festziehen, wenn das Auto wieder auf den Rädern steht. Sonst sind sie dauernd verdreht und reißen.',
        tun: { ...MESSEN, id: 'sturz', label: (c) => (starr(c) ? 'Nachlauf einstellen' : 'Sturz und Nachlauf einstellen'), min: 40, wenn: (c) => (starr(c) ? !!wie(c, 'nl') : /^(nut|exz)$/.test(wie(c, 'sv'))) } },
      { id: 'federbein', name: 'Federbein mit Domlager', nenn: (c) => (starr(c) ? 'Feder und Stoßdämpfer' : extra(c) ? 'Feder und Dämpferbein' : V(c).blatt ? 'Dämpferbein mit Domlager' : V(c).stab ? 'Stoßdämpfer' : 'Federbein mit Domlager'), d: bein, need: ['rad.rad', 'fahrwerk.koppel'], bolts: (c) => (starr(c) ? [p([26, -7, 44]), p([22, -9, -3])] : V(c).art === 'doppel' ? [um(DOM(c), 0, -16), p(fuss(c))] : [um(DOM(c), -16, -14), um(DOM(c), 16, -14), um([10.500, 0, 12], -4, 0), um([10.500, 0, 6], -4, 0)]), nm: 85, min: 50, preis: 125, fit: 'fin', tool: (c) => (V(c).blatt ? undefined : 'feder'), verstellt: (c) => (V(c).stab ? '' : vornlos(c)),
        tun: { ...MESSEN, id: 'sturz', label: 'Sturz vorn einstellen', min: 30, wenn: (c) => /^(bein|dom)$/.test(wie(c, 'sv')) } },
      { id: 'blatt', name: 'Querblattfeder', wenn: (c) => !!V(c).blatt, d: querblatt, need: ['rad.rad', 'fahrwerk.federbein', 'fahrwerk.querlenker'], bolts: () => { const [x, y] = p([62, 0, -5]); return [[x - 9, y - 7], [x + 9, y - 7], [x - 9, y + 6], [x + 9, y + 6]]; }, nm: 130, min: 120, preis: 420, fit: 'fin', stellt: ['c:fahrwerk.blatt'], hinweis: 'Eine einzige Blattfeder aus Glasfaser und Harz federt beide Vorderräder. Ihre Klemmplatten zieht man erst fest, wenn das Gewicht vom Wagen auf den Rädern steht. Die Plättchen darunter sind links und rechts verschieden hoch und gehören genau dorthin zurück.' },
      { id: 'drehstab', name: 'Drehstab', wenn: (c) => !!V(c).stab, d: () => stab([34, -13, 15], [34, -42, 13], 15, '#5b676c') + (([x, y]) => disc(x, y, 10, '#aab3b7') + rays(x, y, 14, () => `<path d="M0 -10v3" stroke="${O}" stroke-width="1.400"/>`) + disc(x, y, 5, '#7d898e', 1))(p([34, -42, 13])), need: ['rad.rad'], bolts: () => [p([34, -42, 13])], nm: 45, min: 60, preis: 210, fit: 'bau' },
      { id: 'traggelenk', name: 'Traggelenke (Satz)', nenn: (c) => (V(c).kugel ? 'Achsschenkellager (Satz)' : 'Traggelenke (Satz)'), wenn: starr, d: (c) => [[9, 0, 10], [9, 0, -11.500]].map((q) => { const [x, y] = p(q); return V(c).kugel ? box(x - 15, y - 6, 30, 11, 3, '#aab3b7') + mutter(x - 9, y, 3.600) + mutter(x + 9, y, 3.600) : disc(x, y, 9.500, '#59656a') + disc(x, y, 5, '#c3cbce', 1.2) + mutter(x, y, 3.600); }).join(''), need: ['rad.rad', 'fahrwerk.spur'], bolts: () => [p([9, 0, 10]), p([9, 0, -11.500])], nm: (c) => (V(c).kugel ? 25 : 100), min: 80, preis: 96, fit: 'mm', lager: 1, tool: 'presse' },
      { id: 'kugelring', name: 'Dichtring der Achskugel', wenn: (c) => !!V(c).kugel, d: kugelring, need: ['rad.rad'], bolts: () => [[-7.800, 0], [0, 7.800], [7.800, 0], [0, -7.800]].map(([v, w]) => p([11.500, v, w])), nm: 10, min: 45, preis: 34, fit: 'mm', lager: 1 },
      { id: 'koppel', name: 'Koppelstange', wenn: (c) => !V(c).klemme, d: koppel, need: ['rad.rad'], bolts: (c) => KOP(c).map(p), nm: 65, min: 15, preis: 22, fit: 'mm', lager: 1 },
      { id: 'spur', name: 'Spurstangenkopf', d: kopf, need: ['rad.rad'], bolts: (c) => [um(LENK(c).kopf, 0, -15)], nm: 50, min: 25, preis: 24, fit: 'mm', lager: 1, tool: 'gelenk', toolrein: '', verstelltNeu: 'ev', tun: { id: 'einstellen', label: 'Spur einstellen', min: 40, tool: 'achs' } },
    ],
  };

  // ---------- Hinterachse: Gelenkpunkte je Bauart ----------
  /* Die Bauart selbst steht in unterboden.js (BODEN.hinten): verbund, mehr, doppel, starr, blatt, schraeg, laengs.
     hydro = liegender Zylinder mit Kugel statt Feder und Dämpfer, drehstab = Stäbe quer neben dem Achsrohr statt Schraubenfedern (drehachse.js)
     laengs: schwert = flacher Längslenker zur Karosserie, strebe = Stab zum Achsträger, trapez = breiter unterer Lenker ohne Längslenker,
             stell = Stab zur Karosserie, der vorn mit einer Exzenterscheibe die Spur stellt. Er steht dann als spurlenker in der Liste, und laengs ist der hintere Querlenker
     zug = fünfter Lenker je Rad: eine zweite Strebe oben nach vorn, oben und unten heißen die Lenker dann anders
     zwei = nur zwei Querlenker, beide unten: Oben hält das Federbein den Radträger wie an der Vorderachse
     trommel = hinten Trommelbremse, bein = die Feder sitzt um den Dämpfer herum
     gerade = Längslenker an einem Rahmen aus Stahlrohr, beide Lager liegen quer hintereinander, und einstellen lässt sich nichts (Bauart schraeg)
     traeger = Schräglenker an einem eigenen Querträger, der mit zwei Gummitonnen an der Karosserie hängt. Hinterradantrieb, einstellen lässt sich nichts (Bauart schraeg)
     dreieck = Starrachse ohne Panhardstab: Oben hält ein Lenker in Form eines A, seine Spitze sitzt mit einem Kugelgelenk auf dem Differential. In der Liste steht er als panhard
     nmb = Schrauben von Blattfeder und Federbügel, wenn sie anders sind als üblich
     bock = kein Spurlenker: Die Spur stellt man am Lagerbock vom Längslenker ein, er sitzt mit Langlöchern an der Karosserie (steht als wie.eh in vermessung.js) */
  const HINTEN = { kaefer: { trommel: 1 }, ente: { trommel: 1 }, golf2: { trommel: 1, bein: 1 }, corsa: { trommel: 1 }, fabia: { trommel: 1 }, fiat500: { trommel: 1 }, twingo: { trommel: 1 }, xantia: { hydro: 1 }, p206: { trommel: 1, drehstab: 1 }, astra: {}, berlingo: {}, alfa147: { bein: 1, laengs: 'stell', zwei: 1 }, civic: { bein: 1, laengs: 'schwert' }, e30: { traeger: 1 }, ka: { trommel: 1, bein: 1 }, yaris: { trommel: 1 }, wj: { dreieck: 1 }, puchg: { trommel: 1 }, panda: { gerade: 1 }, zafira: {}, clio: { trommel: 1 }, sprinter: { nmb: [95, 170] }, v240: {}, passat: { laengs: 'schwert' }, superb: { laengs: 'schwert' }, voyager: { trommel: 1 }, wrangler: { trommel: 1 }, golf7: { laengs: 'schwert' }, focus: { laengs: 'schwert' }, v70: { laengs: 'schwert' }, mini: { laengs: 'schwert' }, a4: { laengs: 'trapez' }, e90: { laengs: 'strebe' }, w204: { laengs: 'strebe' }, c300: { laengs: 'strebe' }, p911: { laengs: 'strebe', bein: 1 }, model3: { laengs: 'strebe' }, mx5: { bein: 1 }, e46: { laengs: 'schwert' }, jimny: { trommel: 1 }, niva: { trommel: 1 }, w124: { laengs: 'strebe', zug: 1 }, s211: { laengs: 'strebe', luft: 1 }, duster: { trommel: 1 }, forester: { trommel: 1, bein: 1, laengs: 'schwert', zwei: 1 }, zoe: { trommel: 1 }, rx8: { laengs: 'strebe', bein: 1, zug: 1 }, trabant: { trommel: 1 }, smart: { trommel: 1 } };
  const HB = (c) => Boden.BODEN[c.id].hinten, HD = (c) => HINTEN[c.id] || {}, hat = (...a) => (c) => a.includes(HB(c)), wie = (c, k) => Achse.soll(c).wie[k], mehr = hat('mehr'), starrh = hat('starr'), gerade = (c) => !!HD(c).gerade, traegt = (c) => !!HD(c).traeger, blattan = (c) => hat('blatt')(c) && Boden.kardan(c);
  const AF = (c) => (/a4|e90|w204|s211|p911|model3|mx5/.test(c.id) && !hat('doppel')(c) ? FARBE.alu : FARBE.blech);
  /** Umrisse vom Radhaus hinten: Radkasten, Seitenteil mit Kofferraumboden und Längsträger. unten = so weit reicht das Blech hinunter */
  function heckform(c, unten = rahmen(c) ? 34 : 31) {
    if (c.jeep) return { wand: 'M118 -6H366V110H146L118 70Z', schirm: 'M-6 34H130Q142 34 142 48V60H-6Z', falte: 'M-6 56H138Q132 74 112 74H-6Z', traeger: kasten([28, 38, 24, 35], -20) };
    const R = c.R + 5, V = -16, by = p([40, V, unten])[1], bx = p([30, V, 31])[0], aus = bogen(-12, R, 1.72, -.32), [ax, ay] = rand(-12, R, 1.72);
    return { aus, bx, by, nische: `M${aus}L${bx + 22} ${Y0 + 6}Q${bx + 36} ${Y0 + 6} ${bx + 36} ${Y0 - 8}V${Math.max(by, 60)}L${bx} 56Q${bx - 4} 26 ${bx - 34} 24H74Q34 26 30 52Z`, wand: `M30 52Q34 26 74 24H${bx - 34}Q${bx - 4} 26 ${bx} 56L${bx + 4} ${by}H366V-6H30Z`, schnitt: `M${ax} ${ay}L30 52Q34 26 74 24H${bx - 34}Q${bx - 4} 26 ${bx} 56L${bx + 4} ${by}H366`, traeger: rahmen(c) ? kasten([28, 38, 24, 35], -20) : kasten([37, 46, 20, 30], V) };
  }
  /** Geschlossenes Radhaus in Wagenfarbe, davor steht träger = der Längsträger */
  function radkasten(q, c, j, traeger = '') {
    const hell = lack(j, c, .1), f = lack(j, c, .38);
    return P(q.nische, '#39434a', 0) + L(`M${q.aus}`, O, 6) + L(`M${q.aus}`, f, 3.500) + P(q.wand, f) + L(`M${q.bx + 30} ${q.by - 16}H366M${q.bx + 40} ${q.by - 34}H366`, lack(j, c, .55), 3) + traeger + L(q.schnitt, O, 9) + L(q.schnitt, hell, 6);
  }
  function heck(c, j) {
    const q = heckform(c);
    if (c.jeep) return P(q.wand, lack(j, c, .3)) + P(q.schirm, lack(j, c, .08)) + P(q.falte, '#2b3236') + malkasten(q.traeger, ...RAHMEN);
    return radkasten(q, c, j, malkasten(q.traeger, ...(rahmen(c) ? RAHMEN : [lack(j, c, .1), lack(j, c, .38)])));
  }
  /** Bremse hinten: Scheibe mit Sattel oder Trommel */
  /** Trommelbremse, von der Autoseite gesehen: vorn das Ankerblech, dahinter die Trommel. Ohne Trommel schauen links die Backen hervor. */
  const topf = () => kreis(-1, 11.500, '#69757b') + kreis(4, 11.500, '#7d898e') + kreis(5, 10, '#59656a', 1.2) + kreis(6, 5, GUSS);
  const backen = () => kreis(-1, 9.700, '#5d3f25') + kreis(.8, 9.700, '#9a6b41') + kreis(1.200, 9.200, '#7d898e') + kreis(4, 10, '#59656a', 1.2) + kreis(5, 4.500, GUSS) + [[-6.500, 4], [6.500, 4], [-6.500, -4], [6.500, -4]].map(([v, w]) => mutter(...p([4.500, v, w]), 3)).join('');
  const hbremse = (c, j) => (HD(c).trommel ? (weg(j, 'bremst.trommel') ? backen() : topf()) : (weg(j, 'bremsh.scheibe') ? kreis(6, 6, GUSS) : scheibe(13.500)) + (weg(j, 'bremsh.sattel') ? '' : sattel(13.500)));
  const htraeger = (c, f = GUSS) => { const w = 'vector-effect="non-scaling-stroke" stroke-linejoin="round"', d = 'M-9 -10L-11 -4L-7 4L-3 13H4L7 4L10 -3L9 -10L3 -8Z', g = (u, a) => laengs(u, `<path d="${d}" fill="${a}" stroke="${O}" stroke-width="1.600" ${w}/>`); return g(6.500, '#4c575c') + g(9, f) + kreis(9, 5.400, '#7d898e') + kreis(9, 3.800, '#3a4448', 1.2); };
  /** Exzenterschraube: Die Scheibe sitzt außer der Mitte, dreht man sie, wandert der Lenker. */
  const exzenter = (q, a = -40, r = 12) => { const [x, y] = p(q); return disc(x, y, r + 3, '#dfe5e7', 1.2) + `<g transform="translate(${x} ${y})">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${-r - 2.500}v3.500" stroke="${O}" stroke-width="1.100" transform="rotate(${(i - 4) * 16})"/>`).join('')}<g transform="rotate(${a})"><circle cx="0" cy="2" r="${r - 2}" fill="#e2b33a" stroke="${O}" stroke-width="1.400"/><path d="M0 ${-r + 5}V${-r + 1}" stroke="${O}" stroke-width="2.400"/></g></g>` + mutter(x, y, 5.500); };

  // ---------- Hinterachse: Teile ----------
  const FEDER_H = (c) => (hat('verbund', 'dedion')(c) ? [25, 9, 1] : hat('schraeg')(c) ? [25, 9, 1] : starrh(c) ? [31, 2, 4] : HD(c).laengs === 'trapez' ? [28, 3, -5] : [30, -10, -6]), HOCH = (c) => (rahmen(c) ? 24 : 30);
  const DAEMPF = (c) => (HD(c).bein ? (hat('verbund')(c) ? [[14, -4, 1], [18, -2, 47]] : HD(c).zwei ? [[12, -1, 6], [18, -3, 49]] : [[20, -8, -7], [22, -6, 47]]) : starrh(c) ? [[19, -9, -4], [23, -7, rahmen(c) ? 30 : 42]] : hat('blatt')(c) ? [[27, -9, -6], [30, -8, 28]] : [[13, -12, -5], [17, -10, 45]]);
  const hfeder = (c, j) => { const q = FEDER_H(c); if (HD(c).luft) return achse(q, [q[0] + .5, q[1], HOCH(c) - 1], (h) => `<g transform="translate(0 -5)">${Niveau.balg(z(h - 7), { schlaff: weg(j, 'niveau.druck') ? 1 : 0, riss: Niveau.werte(j).blasen === 'balg', breit: 26 })}</g>`); return achse(q, [q[0] + .5, q[1], HOCH(c) - 1], (h) => teller(-1, 27) + feder(-5, -h + 5, 24, rahmen(c) ? 5 : 6, 'h') + box(-7, z(-h), 14, 26, 4, '#1e2427') + feder(-5, -h + 5, 24, rahmen(c) ? 5 : 6, 'v') + teller(z(-h), 25, '#3a4448', 4)); };
  /** Federzylinder hinten: Er liegt fast waagrecht und drückt vorn auf die Schwinge, am anderen Ende sitzt die Kugel. */
  const ZYL = [[32, 36, 8], [32, -4, 8]];
  const hydrozyl = (j) => achse(...ZYL, (h) => box(-4, -16, 8, 18, 2, '#e4e9ea') + Array.from({ length: 4 }, (_, i) => box(-10, -34 + i * 5, 20, 6, 3, '#23292c')).join('') + box(-13, z(-h), 26, z(h - 32), 5, '#8d979b') + L(`M-7 ${z(-h + 6)}V-38`, '#fff', 2.400, .4) + disc(0, 0, 6, '#59656a')) + (([x, y]) => (weg(j, 'hydro.kugelh1') ? Hydro.loch(x - 6, y + 4) : Hydro.kugel(x - 14, y + 9, 23, Hydro.bar(j, 'kugelh1'))))(p(ZYL[1]));
  const hdaempfer = (c, j) => { if (HD(c).hydro) return hydrozyl(j); const [a, b] = DAEMPF(c); return HD(c).bein ? achse(a, b, (h) => { const m = -h * .46, o = -h + 8; return box(-8, m, 16, -m - 5, 4, '#2f383c') + feder(m - 2, o + 4, 22, 5, 'h') + teller(m, 25) + box(-2.500, o, 5, m - o, 1, '#e4e9ea') + feder(m - 2, o + 4, 22, 5, 'v') + teller(o - 2, 23, '#3a4448', 6) + disc(0, 0, 8.500, '#59656a') + disc(0, 0, 3.500, '#c3cbce', 1) + box(-3.500, z(o - 13), 7, 10, 2, STAHL); }) : duenn(a, b, 15); };
  /** Vorderes Lager von Verbundlenker, Längslenker und Schräglenker, mit seinem Bock an der Karosserie */
  const LAGER = (c) => (hat('laengs')(c) ? [[21, 43, 3]] : gerade(c) ? [[17, 40, 2], [46, 40, 2]] : hat('schraeg')(c) ? [[16, 40, 2], [46, 26, 1]] : hat('verbund')(c) ? [[25, 46, 3]] : hat('dedion')(c) ? [[45, 38, 4]] : HD(c).laengs === 'schwert' ? [[15, 54, 5]] : starrh(c) ? [[26, 50, -1]] : []);
  const bockweg = (q) => { const [x, y] = p(q); return `M${x - 19} ${z(y - 40)}H${x + 17}L${x + 15} ${z(y + 10)}Q${x} ${z(y + 20)} ${x - 15} ${z(y + 10)}Z`; }, bock = (q) => { const [x, y] = p(q); return P(bockweg(q), '#59656a') + mutter(x - 10, z(y - 30), 4.500) + mutter(x + 9, z(y - 30), 4.500); };
  /** Lagerbock mit Langlöchern: Verschiebt man ihn, schwenkt der Längslenker und mit ihm das Rad */
  const langbock = (q) => { const [x, y] = p(q); return P(bockweg(q), '#8a959a') + [[-10, -30], [9, -30], [0, -17]].map(([a, b]) => box(x + a - 9, z(y + b - 4), 18, 8, 4, '#2b3236') + mutter(x + a, z(y + b), 4.500)).join(''); }, bocklos = (c) => wie(c, 'eh') === 'bock';
  /** Gezogene Schwinge: ein Arm aus Guss, der vorn quer im Achsrohr gelagert ist. Der kurze Hebel oben drückt auf den Federzylinder. */
  const schwinge = () => platte([[8, -9], [8, 8], [13, 36], [13, 50], [29, 50], [29, 37], [22, 10], [18, -8]], 0, 3, '#69757b') + (([x, y]) => P(`M${x - 16} ${y - 2}L${x - 4} ${y - 34}Q${x + 6} ${y - 44} ${x + 16} ${y - 34}L${x + 22} ${y + 6}Z`, '#59656a'))(p([28, 36, 2]));
  const rollenlager = (c) => (([x, y]) => disc(x, y, 17, '#c3cbce') + disc(x, y, 13, '#3a4448', 1.200) + rays(x, y, 10, () => `<circle cy="-10" r="3" fill="#dfe5e7" stroke="${O}" stroke-width=".9"/>`) + disc(x, y, 6.500, '#8a959a', 1.200))(p(LAGER(c)[0]));
  const gummilager = (c) => (hat('laengs')(c) ? rollenlager(c) : LAGER(c).map((q) => buchse(q, 13, 7)).join(''));
  const quer = (a, b, h, f) => { const [x1, y1] = p(a), [x2, y2] = p(b); return P(`M${x1} ${z(y1 - h)}L${x2} ${z(y2 - h)}V${z(y2 + h)}L${x1} ${z(y1 + h)}Z`, f) + L(`M${x1 + 6} ${z(y1 - h * .3)}L${x2} ${z(y2 - h * .3)}`, '#1e2427', 2, .7) + L(`M${x1 + 6} ${z(y1 - h * .72)}L${x2} ${z(y2 - h * .72)}`, '#fff', 1.6, .22); };
  /** Verbundlenker: zwei Längsarme, dazwischen ein Träger, der sich verdrehen darf */
  const verbund = () => quer([20, 22, 1], [92, 22, 1], 15, '#3a4448') + stab([10, 0, -3], [25, 45, 2.500], 21, BLECH, .3, [21, 14, -3]) + P(`M${s([8.500, -6, 3])}L${s([12, -6, 3])}L${s([14, 6, 2])}L${s([14, 6, -7])}L${s([12, -6, -8])}L${s([8.500, -6, -8])}Z`, BLECH);
  /** De-Dion-Rohr: Von der Nabe läuft es nach vorn, dann in einem Bogen quer hinüber zum anderen Rad. Aufgehängt ist es nur vorn in der Mitte. */
  const dedion = () => { const d = `M${s([9, -2, 0])}L${s([14, 12, .5])}Q${s([20, 36, 3])} ${s([34, 37, 3.500])}L${s([95, 38, 4])}`; return L(d, O, 27) + L(d, '#3a4448', 23.500) + L(d, '#fff', 3, .16) + P(`M${s([8.500, -7, 3])}L${s([13, -7, 3])}L${s([15, 7, 2.500])}L${s([15, 7, -6])}L${s([13, -7, -7])}L${s([8.500, -7, -7])}Z`, BLECH); };
  const STREBE = [[13, -9, -6], [47, -13, -3]], zugstreben = () => stab(...STREBE, 13, '#69757b', .3) + STREBE.map((q) => buchse(q, 10, 6)).join('');
  /** Antriebswelle zum Hinterrad mit ihrer Manschette, dahinter der Ring für das ABS */
  const hinterwelle = () => stab([10, 1, 0], [92, 0, 1], 13, '#8d979b', .4) + [0, 1, 2, 3].map((i) => stab([14 + i * 2, 1, 0], [15.600 + i * 2, 1, 0], 30 - i * 3.500, '#262c2f', .12)).join('');
  /** Panda 4x4: Rahmen aus Stahlrohr. Vorn läuft er quer durch, an ihm hängen die Längslenker, hinten trägt er das Differential. */
  const rohrrahmen = (loch) => stab([64, 40, 8], [64, -26, 6], 19, '#4b575c', .3) + stab([64, -26, 6], [96, -26, 6], 19, '#4b575c', .3) + stab([7, 41, 8], [96, 41, 8], 21, '#4b575c', .3) + (loch ? (([x, y]) => P(`M${x - 17} ${y - 5}q7 -7 15 -4q10 -4 17 3q3 8 -6 9q-9 5 -17 2q-10 -1 -9 -10Z`, '#7a4522', 1) + P(`M${x - 8} ${y - 1}q6 -5 13 -1q3 5 -4 6q-9 1 -9 -5Z`, '#14191b', 1))(p([30, 41, 8])) : '') + LAGER({ id: 'panda' }).map(bock).join('');
  /** BMW E30: ein Querträger aus Blech. An ihm hängen die Schräglenker und vorn das Differential, in jedem Ende steckt eine Gummitonne. */
  const TONNE = [28, 44, 7];
  const quertraeger = () => LAGER({ id: 'e30' }).map((q) => P(bockweg(q), '#59656a')).join('') + quer([9, 44, 7], [96, 44, 7], 12, '#4b575c') + (([x, y]) => box(x - 21, y - 21, 42, 42, 6, '#59656a') + L(`M${x - 14} ${y - 15}V${y + 15}`, '#fff', 3, .2) + `<ellipse cx="${x}" cy="${y - 21}" rx="21" ry="6" fill="#1b2124" stroke="${O}" stroke-width="1.600"/>`)(p(TONNE));
  const gummitonne = () => (([x, y]) => `<ellipse cx="${x}" cy="${y - 22}" rx="19" ry="6.500" fill="${GUMMI}" stroke="${O}" stroke-width="1.600"/><ellipse cx="${x}" cy="${y - 24}" rx="8" ry="3" fill="#c3cbce" stroke="${O}" stroke-width="1.200"/>` + box(x - 17, y + 18, 34, 8, 3, GUMMI) + box(x - 13, y + 25, 26, 6, 2, '#8a959a'))(p(TONNE));
  /** Antriebswelle mit ihren zwei Manschetten, rechts das Differential */
  const halbwelle = () => stab([12, 0, 0], [66, 0, 1], 11, '#8d989d', .4) + [0, 1, 2].map((i) => stab([15 + i * 2, 0, 0], [16.600 + i * 2, 0, 0], 25 - i * 4, '#262c2f', .12)).join('') + [0, 1, 2].map((i) => stab([54 + i * 2, 0, .8], [55.600 + i * 2, 0, .8], 17 + i * 4, '#262c2f', .12)).join('') + (([x, y]) => box(x - 30, y - 22, 44, 44, 7, '#8a959a') + box(x - 34, y - 14, 8, 28, 2, '#aab3b7'))(p([66, 0, 1]));
  const schraeglenker = (c) => gerade(c) ? platte([[8, -9], [8, 8], [10, 38], [15, 44], [48, 44], [52, 37], [46, 30], [30, 9], [20, -8]], -1, 2.500, BLECH) + (([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="8" fill="#1b2124" stroke="${O}" stroke-width="1.200"/>`)(p([26, 27, -1])) : platte([[8, -9], [8, 8], [12, 38], [20, 43], [45, 30], [49, 21], [30, 6], [20, -8]], -1, 2.500, BLECH) + (([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="20" ry="7" fill="#1b2124" stroke="${O}" stroke-width="1.200"/>`)(p([30, 21, -1]));
  const achsrohr = (c) => { const [dx, dy] = p([75, 0, 0]), b = hat('blatt')(c) && !blattan(c); return stab([10, 0, b ? 1 : 0], [95, 0, b ? 1 : 0], b ? 22 : 30, '#4b575c', .28) + (b ? '' : P(`M${dx - 50} ${dy}Q${dx - 34} ${dy - 50} ${dx + 20} ${dy - 52}V${dy + 52}Q${dx - 34} ${dy + 50} ${dx - 50} ${dy}Z`, '#59656a') + `<path d="M${dx - 34} ${dy - 20}Q${dx - 20} ${dy - 38} ${dx + 6} ${dy - 40}M${dx - 34} ${dy + 20}Q${dx - 20} ${dy + 38} ${dx + 6} ${dy + 40}" fill="none" stroke="#7d898e" stroke-width="3"/>`); };
  /** Blattfeder: liegt längs, die Achse ist in der Mitte darauf geklemmt */
  function blattfeder() {
    const lage = (v0, v1, w, d) => { const n = 14; return Array.from({ length: n + 1 }, (_, i) => { const v = v0 + (v1 - v0) * i / n; return s([21, v, w - 11 + (v / 62) ** 2 * 15]); }).join('L'); }, blatt = (v0, v1, w, f) => L(`M${lage(v0, v1, w)}`, O, 9) + L(`M${lage(v0, v1, w)}`, f, 6), auge = (v, w) => { const [x, y] = p([21, v, w]); return disc(x, y, 9.500, '#59656a') + disc(x, y, 6, GUMMI, 1) + disc(x, y, 2.800, '#c3cbce', 1); };
    return blatt(-24, 24, -3.600, '#4b575c') + blatt(-42, 42, -1.800, '#5b676c') + blatt(-62, 62, 0, '#69757b') + auge(62, 5) + auge(-62, 5) + tipp(`M${lage(-62, 62, -1.500)}`, 30);
  }
  const klemme = () => { const [x, y] = p([21, 0, -15.500]); return box(x - 21, y - 2, 42, 9, 2, '#8a959a') + [-14, 14].map((d) => L(`M${x + d} ${y - 2}V${y - 46}`, O, 6) + L(`M${x + d} ${y - 2}V${y - 46}`, '#aab3b7', 3.500) + mutter(x + d, y + 11, 4.500)).join('') + disc(x, y + 9, 6, '#c9a24a') + disc(x, y + 9, 2.600, '#7a5c1c', 1); };
  const hstab = (a, b, d, f, m) => stab(a, b, d, f, .4, m) + buchse(a, d * .68, 3);
  const STELL = [[10, 9, -5], [40, 40, -2]], QUER = [[10, -9, -10], [49, -12, -8]], stellt = (c) => HD(c).laengs === 'stell';
  const LENKER = (c) => { const t = HD(c).laengs === 'trapez'; if (HD(c).zwei) return { oben: [], spur: stellt(c) ? STELL : QUER, unten: [[10, 9, -10], [49, 11, -8]] }; return { oben: [[10, 2, 15], [46, 3, 14]], spur: t ? [[10, -13, -4], [46, -15, -3]] : [[10, 9, -8], [48, 11, -7]], unten: [[10, -9, -10], [50, -12, -9]] }; };
  function hunten(c) {
    if (hat('doppel')(c)) return blechlenker([[47, 16], [42, 10], [20, 6], [42, -11], [47, -18], [41, -21], [10, -7], [6, 0], [10, 7], [41, 20]], -10, [21, 0]) + (wie(c, 'sh') === 'exz' ? exzenter([46, 14, -10]) : buchse([46, 14, -10], 10)) + kugel([9, 0, -11.500]);
    if (HD(c).laengs === 'trapez') return platte([[8, -8], [8, 8], [48, 14], [52, 10], [52, -11], [47, -14]], -9, 2.200, FARBE.alu) + (([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="6" fill="#4b575c" stroke="${O}" stroke-width="1.200"/>`)(p([19, 0, -9])) + exzenter([50, -11, -9], 30);
    const [a, b] = LENKER(c).unten; return stab(a, b, HD(c).zwei ? 13 : 21, AF(c), .35) + (([x, y]) => `<ellipse cx="${x}" cy="${y - 5}" rx="30" ry="9" fill="${mix(AF(c), '#14191b', .3)}" stroke="${O}" stroke-width="1.600"/>`)(p([FEDER_H(c)[0], -10, -9.500])).repeat(HD(c).bein ? 0 : 1) + buchse(a, 10, 3) + (wie(c, 'sh') === 'exz' ? exzenter(b, 25) : buchse(b, 11, 3));
  }
  const spurlenker = (c) => { if (bocklos(c)) return langbock(LAGER(c)[0]); if (hat('doppel')(c)) return exzenter([46, -17, -10], 40); if (hat('schraeg')(c)) return exzenter(LAGER(c)[1], 30); const [a, b] = LENKER(c).spur; return stab(a, b, HD(c).zwei ? 14 : 11, AF(c)) + buchse(a, 8, 3) + (wie(c, 'eh') === 'exz' ? exzenter(b) : buchse(b, 9, 3)); };
  const hoben = (c) => { if (hat('doppel')(c)) return stab([10, 0, 13], [36, 10, 14], 12, BLECH) + buchse([36, 10, 14], 9) + stab([10, 0, 13], [36, -9, 14], 12, BLECH) + buchse([36, -9, 14], 9) + kugel([10, 0, 13], -1, 8); const [a, b] = LENKER(c).oben; return stab(a, b, 13, AF(c)) + buchse(a, 9, 3) + buchse(b, 9, 3); };
  const hlaengs = (c) => { if (stellt(c)) return stab(...QUER, 13, AF(c), .35) + buchse(QUER[0], 10, 3) + buchse(QUER[1], 11, 3); if (starrh(c)) return stab([22, 3, -7], [26, 49, -1], 15, '#4b575c') + (([x, y]) => box(x - 12, y - 8, 24, 16, 5, '#59656a'))(p([22, 3, -7])); if (HD(c).laengs === 'strebe') { const a = [10, 7, -3], b = [43, 36, -1]; return stab(a, b, 12, AF(c)) + buchse(a, 8, 3) + buchse(b, 10); } return stab([9.500, 5, 0], [15, 53, 5], 22, BLECH, .3) + (([x, y]) => mutter(x, y - 5, 4.500) + mutter(x, y + 6, 4.500))(p([9.500, 6, 0])); };
  const ZUG = [[10, 8, 12], [44, 30, 16]], zugstrebe = (c) => stab(...ZUG, 12, AF(c)) + buchse(ZUG[0], 8, 3) + buchse(ZUG[1], 10);
  const SPITZE = [62, 0, 13], ARMAUGE = [32, 46, 12], dreieck = (c) => !!HD(c).dreieck;
  const panhard = (c) => (dreieck(c) ? stab(SPITZE, [117, 46, 12], 14, '#5b676c') + (([x, y]) => P(`M${x - 22} ${y + 26}L${x - 13} ${y + 6}H${x + 14}L${x + 24} ${y + 26}Z`, '#59656a'))(p(SPITZE)) + stab(ARMAUGE, SPITZE, 14, '#69757b', .35) + buchse(ARMAUGE, 10, 3) + kugel(SPITZE, 1, 10)
    : stab([25, -11, 11], [96, -13, 16], 12, '#69757b') + buchse([25, -11, 11], 11, 4));
  /** Achszapfen: An ihm sitzt das Rad. Zwischen ihn und die Achse passt eine Keilscheibe. */
  const zapfen = (c, j) => laengs(7.500, `<path d="M-7 -8L-7 6L7 6L7 -8Z" fill="#8a959a" stroke="${O}" stroke-width="1.600" vector-effect="non-scaling-stroke"/>`) + (j && j.done.includes('c:hachse.zapfen') ? laengs(8.200, `<path d="M-7 -8L-7 6L7 6L7 -8Z" fill="#e2b33a" stroke="${O}" stroke-width="1.600" vector-effect="non-scaling-stroke"/>`) : '') + kreis(8.600, 4.600, STAHL) + [[-5, 4], [5, 4], [-5, -6], [5, -6]].map(([v, w]) => { const [x, y] = p([8.600, v, w]); return mutter(x, y, 4); }).join('');
  function hintenbild(c, j) {
    const m = mehr(c) || hat('doppel')(c), b = LAGER(c);
    return Zeichne.grund() + heck(c, j) + (HD(c).drehstab ? '' : hat('laengs')(c) ? stab([10, 43, 3], [96, 43, 3], 40, '#4b575c', .3) + (([x, y]) => disc(x, y, 9, STAHL))(p([21, 43, 3])) : bocklos(c) || gerade(c) || traegt(c) ? '' : b.map(bock).join('')) + (m ? platte([[44, 20], [92, 20], [92, -18], [46, -18]], -4, 5, '#69757b') + P(`M${s([44, 4, -5])}L${s([44, 4, 17])}H${p([52, 4, 17])[0]}L${s([56, 4, -5])}Z`, '#5b676c') : '') + ((m || gerade(c)) && Boden.kardan(c) ? stab([12, 0, 0], [66, 0, 1], 11, '#8d989d') + (([x, y]) => box(x - 34, y - 17, 34, 34, 6, '#8a959a'))(p([66, 0, 1])) : '');
  }
  /** Was innen am Rad sitzt und mit ihm nicht herunterkommt: Achsrohr, Bremse, Radträger */
  /** Ausgebaut liegt die Antriebswelle unten quer im Bild. Auf dem Bund bei LIEGT sitzt der ABS-Ring */
  const LIEGT = [226, 350];
  const wellenteil = () => { const [x, y] = LIEGT;
    return box(x + 60, y - 6, 80, 12, 2, STAHL) + [0, 1, 2, 3].map((i) => box(x + 32 + i * 9, y - 20 + i * 3.500, 11, 40 - i * 7, 4, '#262c2f')).join('')
      + box(x - 64, y - 6, 38, 12, 2, STAHL) + L([0, 1, 2, 3, 4].map((i) => `M${x - 61 + i * 4} ${y - 5}l-1.500 10`).join(''), '#6b777c', 1.200) + box(x - 30, y - 9, 16, 18, 2, STAHL) + L(`M${x - 28} ${y - 3}h12M${x - 28} ${y + 3}h12`, '#6b777c', 1.200)
      + P(`M${x - 16} ${y - 13}Q${x - 10} ${y - 22} ${x} ${y - 22}H${x + 34}V${y + 22}H${x}Q${x - 10} ${y + 22} ${x - 16} ${y + 13}Z`, GUSS) + box(x + 4, y - 23, 18, 46, 1, STAHL); };
  const nabe = (c, j) => (starrh(c) || hat('blatt')(c) ? achsrohr(c) : '') + (!hat('dedion')(c) ? '' : weg(j, 'kupplung.welle') ? wellenteil() : hinterwelle()) + hbremse(c, j) + (hat('mehr', 'doppel')(c) ? htraeger(c, AF(c) === FARBE.alu ? '#b4bdc1' : GUSS) : '');
  const hintenlos = (c) => (hat('mehr', 'doppel')(c) ? 'eh' : '');
  /** Ein durchgerosteter Rohrrahmen zeigt sein Loch erst, wenn man genau hinschaut */
  const rostet = (j) => !!j && !j.done.includes('hachse.rahmen') && Spiel.offene(j).some((v) => (FEHLER[v.fehler].achse || {}).bild === 'rahmen');
  const NABE = { vor: (c) => ({ verbund: 'balken', dedion: 'balken', schraeg: 'balken', laengs: 'balken', starr: 'laengs', blatt: 'blatt', doppel: 'oben' }[HB(c)] || (HD(c).laengs === 'trapez' ? 'oben' : 'laengs')), d: nabe };
  const H = {
    name: 'Hinterachse', lift: 1, wenn: () => 1, bg: hintenbild, knopf: (j) => (Niveau.hat(CARS[j.car]) ? ['grp', 'Zur Bremse hinten', 'bremsh'] : null),
    ebene: { ...NABE, dann: { vor: (c) => (traegt(c) ? 'lager' : ''), d: halbwelle } },
    ordnung: (l, c) => (hat('doppel')(c) || HD(c).laengs === 'trapez' ? [...l.filter((x) => x.id !== 'spurlenker' && x.id !== 'feder' && x.id !== 'daempfer'), ...l.filter((x) => x.id === 'spurlenker'), ...l.filter((x) => x.id === 'feder' || x.id === 'daempfer')] : HD(c).zwei ? [...l.filter((x) => !/^(spurlenker|daempfer)$/.test(x.id)), ...l.filter((x) => /^(spurlenker|daempfer)$/.test(x.id))] : bocklos(c) ? [...l.filter((x) => x.id === 'spurlenker'), ...l.filter((x) => x.id !== 'spurlenker')] : l),
    teile: [
      { id: 'rad', name: 'Hinterrad', d: (c) => rad(c), bolts: (c) => Zeichne.circle(...p([RB, 0, 0]), 24, c.bolzen), nm: (c) => c.rad, kreuz: 1, min: 12, preis: 0 },
      { id: 'laengs', name: 'Längslenker', nenn: (c) => (starrh(c) ? 'Längslenker unten' : stellt(c) ? 'Querlenker hinten' : HD(c).zug ? 'Schubstrebe' : HD(c).laengs === 'strebe' ? 'Längsstrebe' : 'Längslenker'), wenn: (c) => starrh(c) || (mehr(c) && HD(c).laengs !== 'trapez'), d: hlaengs, need: ['hachse.rad'], bolts: (c) => punkte(...(starrh(c) ? [[22, 3, -7], [26, 49, -1]] : stellt(c) ? QUER : HD(c).laengs === 'strebe' ? [[10, 7, -3], [43, 36, -1]] : [[9.500, 6, 1.250], [9.500, 6, -1.500]])), nm: 90, min: 45, preis: 88, fit: 'bau', lager: 1, verstellt: hintenlos },
      { id: 'rahmen', name: 'Rohrrahmen hinten', nenn: (c) => (traegt(c) ? 'Hinterachsträger' : 'Rohrrahmen hinten'), wenn: (c) => gerade(c) || traegt(c), d: (c, j) => (traegt(c) ? quertraeger() : rohrrahmen(rostet(j))), need: ['hachse.rad', 'hachse.balken', 'hachse.tonne', 'strang.diff'], bolts: (c) => (traegt(c) ? [[56, 44, 7], [84, 44, 7]] : [[14, 41, 8], [54, 41, 8], [64, -20, 6]]).map(p), nm: (c) => (traegt(c) ? 24 : 95), min: 200, preis: (c) => (traegt(c) ? 480 : 1650), fit: 'fin', hinweis: (c) => (traegt(c) ? 'Ein Querträger aus Blech. Er trägt die Schräglenker und vorn das Differential, und nur zwei Gummitonnen verbinden ihn mit der Karosserie.' : 'Ein Rahmen aus Stahlrohr, an vier Stellen an die Karosserie geschraubt. In ihm hängen die Längslenker und das Differential. Durch kleine Löcher läuft Wasser hinein und bleibt.') },
      { id: 'tonne', name: 'Gummitonnen vom Hinterachsträger (Paar)', wenn: traegt, d: gummitonne, need: ['hachse.rad', 'hachse.feder'], bolts: () => [(([x, y]) => [x, y + 29])(p(TONNE))], nm: 140, min: 130, preis: 86, fit: 'bau', lager: 1, tool: 'presse', hinweis: 'Zwei dicke Gummilager, eingepresst in die Enden vom Träger. An ihnen hängt die ganze Hinterachse. Zum Wechseln wird der Träger ein Stück abgesenkt, darum müssen vorher die Federn heraus.' },
      { id: 'balken', name: 'Hinterachskörper', nenn: (c) => (hat('laengs')(c) ? 'Schwinge hinten' : gerade(c) ? 'Längslenker' : hat('schraeg')(c) ? 'Schräglenker' : hat('dedion')(c) ? 'De-Dion-Rohr' : 'Hinterachskörper'), wenn: hat('verbund', 'schraeg', 'laengs', 'dedion'), d: (c) => (hat('laengs')(c) ? schwinge() : hat('schraeg')(c) ? schraeglenker(c) : hat('dedion')(c) ? dedion() : verbund()), need: ['hachse.rad', 'hachse.zapfen', 'hachse.feder', 'hachse.daempfer', 'hachse.spurlenker', 'hachse.strebe'], bolts: (c) => (hat('schraeg')(c) && !gerade(c) && !traegt(c) ? [p(LAGER(c)[0])] : LAGER(c).map(p)), nm: (c) => (hat('laengs')(c) ? 130 : 80), min: 140, preis: (c) => (hat('laengs')(c) ? 340 : hat('schraeg')(c) ? 290 : 460), fit: 'fin' },
      { id: 'lager', name: 'Achslager (Paar)', nenn: (c) => (hat('laengs')(c) ? 'Rollenlager der Schwinge (Satz)' : mehr(c) || gerade(c) ? 'Lager vom Längslenker (Paar)' : traegt(c) ? 'Lager vom Schräglenker (Paar)' : hat('dedion')(c) ? 'Mittelgelenk der Hinterachse' : 'Achslager (Paar)'), wenn: (c) => !starrh(c) && LAGER(c).length > 0, d: gummilager, need: (c) => (hat('laengs')(c) ? ['hachse.rad', 'hachse.balken'] : ['hachse.rad']), bolts: (c) => [p(LAGER(c)[0])], nm: 90, min: 70, preis: 48, fit: 'bau', lager: 1, tool: 'presse', hinweis: (c) => (hat('laengs')(c) ? 'Zwei Rollenlager, auf denen die ganze Schwinge pendelt. Scheiben stellen ihr Spiel ein: Zu lose klappert es, zu stramm laufen sie heiß.' : 'Es darf erst festgezogen werden, wenn die Federn eingedrückt sind, sonst steht der Gummi dauernd unter Spannung.') },
      { id: 'strebe', name: 'Zugstreben (Paar)', wenn: hat('dedion'), d: zugstreben, need: ['hachse.rad'], bolts: () => STREBE.map(p), nm: 75, min: 35, preis: 84, fit: 'bau', lager: 1, hinweis: 'Vor dem Lösen das Achsrohr abstützen. Die Schrauben erst festziehen, wenn die Federn eingedrückt sind.' },
      { id: 'zug', name: 'Zugstrebe', wenn: (c) => !!HD(c).zug, d: zugstrebe, need: ['hachse.rad'], bolts: () => ZUG.map(p), nm: 70, min: 35, preis: 46, fit: 'bau', lager: 1, verstellt: hintenlos },
      { id: 'oben', name: 'Querlenker oben', nenn: (c) => (HD(c).zug ? 'Sturzstrebe' : 'Querlenker oben'), wenn: (c) => hat('mehr', 'doppel')(c) && !HD(c).zwei, d: hoben, need: ['hachse.rad'], bolts: (c) => (hat('doppel')(c) ? punkte([36, 10, 14], [36, -9, 14], [10, 0, 13]) : LENKER(c).oben.map(p)), nm: 80, min: 40, preis: 64, fit: 'bau', lager: 1, verstellt: hintenlos },
      { id: 'spurlenker', name: 'Spurlenker', nenn: (c) => (bocklos(c) ? 'Lagerbock vom Längslenker' : stellt(c) ? 'Längsstrebe mit Exzenter' : HD(c).zwei ? 'Querlenker mit Exzenter' : mehr(c) ? 'Spurlenker' : 'Exzenterschraube'), wenn: (c) => hat('mehr', 'doppel', 'schraeg')(c) && !gerade(c) && !traegt(c), d: spurlenker, need: ['hachse.rad'], bolts: (c) => (bocklos(c) ? (([x, y]) => [[x - 10, y - 30], [x + 9, y - 30], [x, y - 17]])(p(LAGER(c)[0])) : hat('doppel')(c) ? [p([46, -17, -10])] : hat('schraeg')(c) ? [p(LAGER(c)[1])] : LENKER(c).spur.map(p)), nm: 75, min: 25, preis: (c) => (mehr(c) ? 58 : 16), fit: 'mm', lager: 1, verstellt: 'eh',
        tun: { ...MESSEN, id: 'hspur', label: 'Spur hinten einstellen', min: 35, wenn: (c) => /exz|bock/.test(wie(c, 'eh')) } },
      { id: 'federlenker', name: 'Federlenker', nenn: (c) => (HD(c).zwei ? 'Querlenker vorne' : hat('doppel')(c) || HD(c).bein ? 'Querlenker unten' : HD(c).laengs === 'trapez' ? 'Trapezlenker' : 'Federlenker'), wenn: hat('mehr', 'doppel'), d: hunten, need: (c) => ['hachse.rad', 'hachse.feder', ...(hat('doppel')(c) ? ['hachse.spurlenker', 'hachse.daempfer'] : [])], bolts: (c) => (hat('doppel')(c) ? punkte([46, 14, -10], [9, 0, -11.500]) : HD(c).laengs === 'trapez' ? punkte([50, -11, -9], [9, 0, -9]) : LENKER(c).unten.map(p)), nm: 100, min: 45, preis: 96, fit: 'bau', lager: 1, verstellt: hintenlos,
        tun: { ...MESSEN, id: 'hsturz', label: 'Sturz hinten einstellen', min: 30, wenn: (c) => wie(c, 'sh') === 'exz' } },
      { id: 'zapfen', name: 'Achszapfen', nenn: (c) => (hat('dedion')(c) ? 'Radnabe hinten mit Lager' : 'Achszapfen'), wenn: hat('verbund', 'dedion'), d: zapfen, need: ['hachse.rad', 'bremst.trommel', 'bremsh.scheibe'], bolts: () => [[-5, 4], [5, 4], [-5, -6], [5, -6]].map(([v, w]) => p([8.600, v, w])), nm: 95, min: 35, preis: 78, fit: 'mm', tun: { id: 'keil', label: 'Keilscheibe beilegen', min: 25, lose: 1, danach: 'Dahinter liegt jetzt eine Keilscheibe.', wenn: (c) => wie(c, 'eh') === 'keil' } },
      { id: 'blatt', name: 'Blattfedern (Paar)', wenn: hat('blatt'), d: blattfeder, need: ['hachse.rad', 'hachse.herz', 'hachse.daempfer'], bolts: () => punkte([21, 62, 5], [21, -62, 5]), nm: (c) => (HD(c).nmb || [110])[0], min: 90, preis: 240, fit: 'fin' },
      { id: 'herz', name: 'Federbügel mit Herzbolzen', wenn: hat('blatt'), d: klemme, need: ['hachse.rad'], bolts: () => { const [x, y] = p([21, 0, -15.500]); return [[x - 14, y + 11], [x + 14, y + 11]]; }, nm: (c) => (HD(c).nmb || [0, 90])[1], min: 40, preis: 18, fit: 'mm', lager: 1 },
      { id: 'panhard', name: 'Panhardstab hinten', nenn: (c) => (dreieck(c) ? 'Dreieckslenker oben' : 'Panhardstab hinten'), wenn: starrh, d: panhard, bolts: (c) => [p(dreieck(c) ? SPITZE : [25, -11, 11])], nm: (c) => (dreieck(c) ? 142 : 130), min: (c) => (dreieck(c) ? 60 : 35), preis: (c) => (dreieck(c) ? 165 : 110), fit: 'mm', lager: 1,
        hinweis: (c) => (dreieck(c) ? 'Er sieht aus wie ein A. Die Spitze sitzt mit einem Kugelgelenk mitten auf dem Differential, die zwei Arme gehen nach vorn zum Rahmen. Damit hält er die Achse zur Seite und verhindert, dass sie sich beim Gasgeben verdreht. Einen Panhardstab braucht sie nicht.' : '') },
      { id: 'feder', name: 'Federn hinten (Paar)', nenn: (c) => (HD(c).luft ? 'Luftfedern hinten (Paar)' : 'Federn hinten (Paar)'), wenn: (c) => !HD(c).bein && !HD(c).hydro && !HD(c).drehstab && !hat('blatt')(c), d: hfeder, need: (c) => ['hachse.rad', ...(HD(c).luft ? ['niveau.druck'] : []), ...(mehr(c) ? [] : ['hachse.daempfer'])], bolts: (c) => (HD(c).luft ? [um(FEDER_H(c), 0, 4)] : []), nm: (c) => (HD(c).luft ? 150 : 0), min: 45, preis: (c) => (HD(c).luft ? 340 : 96), fit: 'fin', tool: (c) => (HD(c).luft ? undefined : 'feder'),
        eingebaut: (j) => { if (HD(CARS[j.car]).luft) Niveau.fremd(j); }, hinweis: (c) => (HD(c).luft ? 'Statt Stahl trägt hier Luft. Die Schraube unten wird erst festgezogen, wenn das Rad so hoch steht wie beim Fahren.' : ''), tun: { id: 'balgrecht', label: 'Luftfeder gerade ausrichten', min: 30, tool: 'obd2', wenn: (c) => !!HD(c).luft, offen: ['hachse.rad', 'niveau.druck'], danach: 'Der Balg steht gerade und hat keine Falte mehr.' } },
      { id: 'daempfer', name: 'Stoßdämpfer hinten (Paar)', nenn: (c) => (HD(c).hydro ? 'Federzylinder hinten (Paar)' : HD(c).bein ? 'Federbeine hinten (Paar)' : 'Stoßdämpfer hinten (Paar)'), d: hdaempfer, need: ['hachse.rad'], bolts: (c) => { if (HD(c).hydro) return [p([32, 14, 8])]; const [u, o] = DAEMPF(c); return [p(u), um(o, 0, 2)]; }, nm: 70, min: 40, preis: (c) => (HD(c).bein ? 190 : 104), fit: 'fin' },
    ],
  };

  // ---------- Lenkung: vom Lenkrad bis zu den Rädern ----------
  /* Flach gezeichnet und nicht maßstäblich, so groß, dass man alles trifft. Blick in Fahrtrichtung wie der Fahrer, links ist links.
     Hilfe: Pumpe am Riemen = hydraulisch (steht in triebe.js), epumpe = hydraulisch, aber die Pumpe hat ihren eigenen Elektromotor, saeule = Elektromotor an der Lenksäule, zahn = Elektromotor am Lenkgetriebe, ohne = keine */
  const HILFE = { golf2: 'ohne', kaefer: 'ohne', trabant: 'ohne', ente: 'ohne', twingo: 'saeule', corsa: 'saeule', fiat500: 'saeule', prius: 'saeule', zoe: 'saeule', smart: 'saeule', golf7: 'zahn', focus: 'zahn', octavia: 'zahn', superb: 'zahn', passat: 'zahn', mini: 'zahn', rx8: 'zahn', model3: 'zahn', duster: 'epumpe', fabia: 'epumpe', astra: 'epumpe' , berlingo: 'epumpe', panda: 'saeule', zafira: 'epumpe'}, hilfe = (c) => (Triebe.MOTOR[c.id] && Triebe.hat('riemen', 'servo')(c) ? 'pumpe' : HILFE[c.id] || 'pumpe'), jeepl = (c) => !!c.starr;
  const LR = [104, 92, 62], strich = (d, w, f, g = .4) => L(d, O, w + 3) + L(d, f, w) + (g ? L(d, '#fff', Math.max(1, w * .16), g) : '');
  /** Reifen von hinten, halb aus dem Bild */
  const reifen = (x, y, h) => box(x, y, 44, h, 12, '#2b3134') + [11, 22, 33].map((d) => L(`M${x + d} ${y + 8}V${y + h - 8}`, '#14181a', 2.6)).join('') + Array.from({ length: 8 }, (_, i) => L(`M${x + 3} ${z(y + 14 + i * (h - 26) / 7)}l6 3M${x + 35} ${z(y + 14 + i * (h - 26) / 7)}l6 -3`, '#14181a', 1.8)).join('');
  const rundweg = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const lenkradbild = (c) => { const [x, y, r] = LR, alt = c.jahr[0] < 1995, sp = alt ? [[-1, 0], [1, 0]] : [[-1, .1], [1, .1], [0, 1]]; return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${O}" stroke-width="17"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#353e42" stroke-width="14"/><path d="M${x - r + 2} ${y - 22}A${r} ${r} 0 0 1 ${x + 8} ${y - r}" fill="none" stroke="#fff" stroke-width="2.400" opacity=".28" stroke-linecap="round"/>` + sp.map(([a, b]) => strich(`M${x + a * 20} ${y + b * 16}L${z(x + a * (r - 6))} ${z(y + b * (r - 7))}`, 15, '#454f54', .16)).join('') + (alt ? box(x - 38, y - 18, 76, 38, 10, '#3a4448') : P(`M${x - 31} ${y - 22}Q${x} ${y - 32} ${x + 31} ${y - 22}Q${x + 35} ${y + 2} ${x + 20} ${y + 24}Q${x} ${y + 32} ${x - 20} ${y + 24}Q${x - 35} ${y + 2} ${x - 31} ${y - 22}Z`, '#3f494e')) + disc(x, y - 1, 9.500, '#8e999d') + disc(x, y - 1, 5, '#59656a', 1); };
  /* So viele runde Uhren sitzen hinter dem Lenkrad, sonst zwei. Beim W124 sind es drei: Tank und Öldruck, Tacho, Uhr. Der Zoe hat dort einen Bildschirm. Bei Twingo, Prius und Mini steht die Geschwindigkeit in der Mitte, beim Model 3 nur am Bildschirm. */
  const UHREN = { model3: 0, zoe: 0, prius: 0, twingo: 0, mini: 1, fiat500: 1, kaefer: 1, trabant: 1, ente: 1, w124: 3, rx8: 3 }, uhren = (c) => (c.id in UHREN ? UHREN[c.id] : 2), MITTE = { twingo: 'M152 26h50v15h-50Z', prius: 'M146 24h64v17h-64Z', mini: rundweg(196, 60, 25) }, ANZEIGE = { zoe: 'M58 38h92v27h-92Z' }; // ANZEIGE: ein Bildschirm hinter dem Lenkrad statt der Uhren
  const ablage = (c) => !!(c.zweitakt || c.ente); // ein Radio kostete Aufpreis, darum haben die meisten nur eine Ablage
  const radio = (c) => c.jahr[0] < 2008 || c.id === 'duster'; // die anderen haben schon einen Bildschirm
  /** Armaturenbrett, Lenksäule und Spritzwand */
  function cockpit(c, j) {
    const [x, y] = LR, f = lack(j, c, .2), uhr = (a) => disc(x + a, y - 34, 19, '#1b2124') + ring(x + a, y - 34, 14.500, 1.600, '#8e999d') + L(`M${x + a} ${y - 34}l${a < 0 ? -7 : 8} -8`, '#e2643c', 2);
    return '<rect width="360" height="190" fill="#59656a"/>' + P('M-6 26Q60 6 180 14T366 22V120Q300 134 230 128L200 150H-6Z', '#3f494e') + P(`M${x - 62} ${y - 44}Q${x} ${y - 82} ${x + 62} ${y - 44}V${y + 10}H${x - 62}Z`, '#2b3236') + [[], [0], [-25, 25], [-40, 0, 40]][uhren(c)].map(uhr).join('') + (ANZEIGE[c.id] ? P(ANZEIGE[c.id], '#1b2124') + L('M68 47h30M68 56h18', '#7fc4d9', 4, .85) + L('M112 52h26', '#8fd08a', 9, .8) : '') + (MITTE[c.id] ? P(MITTE[c.id], '#1b2124') + (c.id === 'mini' ? ring(196, 60, 19, 1.600, '#8e999d') + L('M196 60l-9 -11', '#e2643c', 2) : L('M160 33h26M194 33h4', '#7fc49a', 5, .8)) : '') + (ablage(c) ? P('M222 46H334V84H222Z', '#15191b') + P('M222 78H334V90H222Z', '#4a4238') + L('M228 81H328', '#fff', 1.6, .25) + L('M246 76l34 -8M262 77l28 1', '#8a7a5c', 5) : radio(c) ? box(228, 50, 98, 32, 4, '#1b2124', box(247, 56, 60, 11, 2, '#4d6b5a') + [250, 262, 274, 286, 298].map((x) => box(x, 71, 8, 6, 1, '#59656a')).join('') + disc(238, 66, 5, '#8e999d', 1) + disc(317, 66, 5, '#8e999d', 1)) : box(228, 40, 98, 50, 6, '#1b2124') + L('M240 54H292M240 66H276M240 78H284', '#5b7f8a', 3, .8))
      + strich(`M${x} ${y + 4}L${x + 22} 176`, 26, '#4b575c', .2) + `<path d="M-6 178H366V194H-6Z" fill="${f}" stroke="${O}" stroke-width="1.600"/>` + (hilfe(c) === 'saeule' ? box(x + 30, y + 40, 48, 32, 8, '#69757b', L(`M${x + 38} ${y + 44}v24M${x + 46} ${y + 44}v24M${x + 54} ${y + 44}v24`, O, 1.2, .5)) : '') + box(x + 8, 170, 30, 30, 5, '#2b3236');
  }
  const [KX, KY] = [133, 216], RY = 300, HY = 262; // Kreuzgelenk, Zahnstange, Lenkung der Starrachse
  /** Kreuzgelenk: zwei Gabeln, dazwischen ein Kreuz mit vier Nadellagern */
  const kreuzgelenk = (c) => { const [ex, ey] = jeepl(c) ? [108, HY - 24] : umlauf(c) ? [118, HY - 34] : [150, RY - 32]; return strich(`M${KX + 3} ${KY + 12}L${ex} ${ey}`, 11, '#8d989d') + P(`M${KX - 13} ${KY + 14}L${KX - 15} ${KY - 4}H${KX - 6}L${KX - 3} ${KY + 6}H${KX + 5}L${KX + 8} ${KY - 4}H${KX + 17}L${KX + 15} ${KY + 14}L${KX + 8} ${KY + 24}H${KX - 4}Z`, '#69757b') + P(`M${KX - 6} ${KY - 26}H${KX + 6}L${KX + 9} ${KY - 14}L${KX + 7} ${KY + 4}H${KX - 5}L${KX - 9} ${KY - 14}Z`, '#8d989d') + disc(KX + 1, KY, 5.500, '#c3cbce') + disc(KX - 11, KY + 1, 4, '#c3cbce') + disc(KX + 13, KY + 1, 4, '#c3cbce') + tipp(`M${KX} ${KY - 14}L${ex} ${ey}`, 34); };
  const balg = (x, s) => Array.from({ length: 6 }, (_, i) => `<ellipse cx="${x + s * (i * 5.400)}" cy="${RY}" rx="5" ry="${z(9 + i * 1.300)}" fill="#2b3236" stroke="${O}" stroke-width="1.300"/>`).join('');
  /** Zahnstangenlenkung: Gehäuse, Ritzelturm und Hilfe */
  function gehaeuse(c) {
    const h = hilfe(c), r = (d) => L(d, O, 7) + L(d, '#aab3b7', 4.200);
    return strich(`M108 ${RY}H252`, 25, '#a4adb2', .5) + P(`M136 ${RY - 40}H164L168 ${RY - 12}L160 ${RY + 14}H140L132 ${RY - 12}Z`, '#b9c2c7') + disc(150, RY - 40, 7, STAHL) + disc(150, RY + 16, 8, '#8d989d') + mutter(150, RY + 16, 5)
      + (h === 'zahn' ? strich(`M186 ${RY + 25}H236`, 30, '#69757b', .3) + box(176, RY + 8, 12, 36, 4, '#8d989d') + box(232, RY + 14, 16, 20, 3, '#2b3236') : /pumpe/.test(h) ? r(`M166 ${RY - 22}H196Q204 ${RY - 22} 204 ${RY - 14}V${RY - 10}`) + r(`M166 ${RY - 30}H226Q234 ${RY - 30} 234 ${RY - 22}V${RY - 10}`) + box(196, RY - 13, 16, 8, 2, '#8d989d') + box(226, RY - 13, 16, 8, 2, '#8d989d') : '') + [120, 240].map((x) => box(x - 7, RY + 9, 14, 15, 3, '#8d989d') + mutter(x, RY + 20, 4.500)).join('');
  }
  const stangen = () => [[-1, 78], [1, 282]].map(([s, x]) => strich(`M${x} ${RY}L${x + s * 26} ${RY + 9}`, 8, '#aab4b8') + disc(x, RY, 9, '#7d898e') + tipp(`M${x} ${RY}L${x + s * 26} ${RY + 9}`, 28)).join('');
  const koepfe = (c, j) => [[-1, 78], [1, 282]].map(([s, x]) => (weg(j, 'fahrwerk.spur') ? '' : strich(`M${x + s * 30} ${RY + 10}L${x + s * 46} ${RY + 14}`, 11, '#4a555a', .3) + disc(x + s * 47, RY + 14, 9, '#59656a') + disc(x + s * 47, RY + 14, 4, '#8e999d', 1)) + box(x + s * 27 - 4, RY + 1, 8, 17, 2, '#c9a24a')).join('');
  const traegerbild = () => P(`M66 340Q66 330 78 330H128L140 338H220L232 330H282Q294 330 294 340V372Q294 382 282 382H232L220 374H140L128 382H78Q66 382 66 372Z`, '#69757b') + P('M152 346H208V366H152Z', '#39434a', 1.200) + [[82, 344], [278, 344], [82, 369], [278, 369]].map(([x, y]) => disc(x, y, 9.500, '#4b575c') + mutter(x, y, 6)).join('');
  /** Kugelumlauflenkung und Gestänge vor der Starrachse */
  const lenkkasten = () => P(`M80 ${HY - 22}H128Q136 ${HY - 22} 136 ${HY - 12}V${HY + 14}Q136 ${HY + 24} 126 ${HY + 24}H84Q74 ${HY + 24} 74 ${HY + 14}V${HY - 14}Z`, '#7d898e') + disc(94, HY + 1, 15, '#69757b') + rays(94, HY + 1, 4, () => `<circle cy="-11" r="2.400" fill="#c3cbce" stroke="${O}"/>`) + mutter(94, HY + 1, 5) + strich(`M94 ${HY + 20}V${HY + 44}`, 13, '#5b676c', .3) + disc(94, HY + 46, 8, '#59656a');
  // Kugelumlauflenkung mit Lenkstange: L1 und L2 = Mitte der beiden Hebel, außen daran die Spurstange, innen die Lenkstange
  const L1 = 92, L2 = 268, hebelfuss = (x) => box(x - 21, RY - 9, 42, 18, 9, '#5b676c'), auge = (x, y) => disc(x, y, 8.500, GUMMI) + disc(x, y, 4, '#8e999d', 1);
  const umlaufkasten = () => ((d) => L(d, O, 7) + L(d, '#aab3b7', 4.200))(`M136 ${HY - 26}H150Q158 ${HY - 26} 158 ${HY - 34}V192`) + ((d) => L(d, O, 7) + L(d, '#aab3b7', 4.200))(`M136 ${HY - 14}H162Q170 ${HY - 14} 170 ${HY - 22}V192`) + `<g transform="translate(${L1 - 94} -12)">${lenkkasten()}</g>` + hebelfuss(L1);
  const zwischenhebel = () => box(L2 - 16, HY - 26, 34, 26, 5, '#69757b') + mutter(L2 + 10, HY - 18, 4.500) + mutter(L2 + 10, HY - 7, 4.500) + strich(`M${L2} ${HY + 12}V${RY - 6}`, 14, '#5b676c', .3) + hebelfuss(L2);
  const hebellager = () => box(L2 - 7, HY - 38, 14, 12, 2, STAHL) + box(L2 - 10, HY, 20, 11, 3, GUMMI) + box(L2 - 12, HY + 9, 24, 5, 2, '#8d989d');
  const lenkstange = () => { const w = `M${L1 + 14} ${RY}Q${L1 + 30} ${RY + 6} ${L1 + 46} ${RY + 6}H${L2 - 46}Q${L2 - 30} ${RY + 6} ${L2 - 14} ${RY}`; return strich(w, 10, '#8d989d') + auge(L1 + 14, RY) + auge(L2 - 14, RY) + tipp(w, 24); };
  const querdaempfer = () => L(`M134 ${RY + 6}V${RY + 24}`, O, 7) + strich(`M142 ${RY + 25}H194`, 15, '#59656a', .3) + strich(`M194 ${RY + 25}H230`, 6, '#e4e9ea') + disc(134, RY + 25, 8, '#69757b') + disc(236, RY + 25, 8, '#69757b') + tipp(`M134 ${RY + 26}H236`, 22);
  const schubstange = () => strich(`M94 ${HY + 46}L306 ${HY + 66}`, 10, '#8d989d') + box(236, HY + 50, 34, 18, 5, '#69757b', L(`M242 ${HY + 52}v14M264 ${HY + 52}v14`, O, 1.4)) + disc(94, HY + 46, 8, GUMMI) + disc(306, HY + 66, 9, GUMMI) + disc(306, HY + 66, 4, '#8e999d', 1) + tipp(`M94 ${HY + 46}L306 ${HY + 66}`, 26);
  const jeepspur = () => strich(`M52 ${HY + 76}L214 ${HY + 60}`, 9, '#aab4b8') + tipp(`M60 ${HY + 75}L206 ${HY + 61}`, 20) + disc(214, HY + 59, 7.500, GUMMI);
  const lenkdaempfer = () => strich(`M112 ${HY + 96}H176`, 16, '#c9a24a', .3) + strich(`M176 ${HY + 96}H222`, 6, '#e4e9ea') + disc(108, HY + 96, 8, '#59656a') + disc(226, HY + 96, 8, '#59656a') + tipp(`M108 ${HY + 96}H226`, 26);
  const jpanhard = () => strich(`M70 ${HY - 30}L166 ${HY - 32}Q190 ${HY - 30} 214 ${HY - 14}L292 ${HY + 34}`, 13, '#5b676c', .35) + disc(70, HY - 30, 10, '#59656a') + disc(70, HY - 30, 4.500, '#c3cbce', 1) + disc(292, HY + 34, 11, '#59656a') + disc(292, HY + 34, 5, '#c3cbce', 1) + tipp(`M160 ${HY - 32}L292 ${HY + 34}`, 28);
  function lenkbild(c, j) {
    const y = c.starr ? 262 : 252, links = weg(j, 'rad.rad') ? box(16, y + 34, 9, 78, 4, 'url(#mScheibe)') : reifen(-14, y, 136); let h = '<rect width="360" height="400" fill="#c9cfca"/>' + cockpit(c, j) + P('M-6 194H366V236H-6Z', '#8d989d', 0) + L('M-6 236H366', O, 1.6);
    if (c.starr) return h + box(56, 194, 22, 66, 3, '#39434a') + box(282, 194, 22, 66, 3, '#39434a') + strich('M34 376H326', 26, '#59656a', .22) + disc(122, 376, 33, '#59656a') + ring(122, 376, 25, 2, '#7d898e') + links + reifen(330, y, 136) + [[30, 1], [330, -1]].map(([x, s]) => P(`M${x} ${y + 40}h${s * 14}l${s * 8} ${30}v26l${-s * 8} 12h${-s * 14}Z`, '#737e83')).join('') + P(`M284 ${HY + 24}h18v88h-18Z`, '#4b575c') + (weg(j, 'fahrwerk.spur') ? '' : disc(52, HY + 76, 9, '#59656a') + disc(52, HY + 76, 4, '#8e999d', 1)) + P(`M100 ${HY + 88}h16v22h-16Z`, '#4b575c');
    if (umlauf(c)) h += box(56, 194, 22, 74, 3, lack(j, c, .45)) + box(282, 194, 22, 74, 3, lack(j, c, .45)) + zwischenhebel();
    return h + links + reifen(330, y, 136) + [[30, 1], [330, -1]].map(([x, s]) => P(`M${x} ${y + 36}h${s * 10}l${s * 8} 14v36l${-s * 8} 14h${-s * 10}Z`, '#737e83')).join('') + koepfe(c, j);
  }
  const zahn = (c) => !c.starr, stangig = (c) => zahn(c) && !umlauf(c), kugellenk = (c) => !stangig(c);
  const W = {
    name: 'Lenkung', lift: 1, wenn: () => 1, bg: lenkbild,
    teile: [
      { id: 'traeger', name: 'Achsträger', nenn: (c) => (rahmen(c) || umlauf(c) ? 'Querträger vorn' : 'Achsträger'), wenn: zahn, bleibt: 1, d: traegerbild, tun: { ...MESSEN, id: 'sturz', label: 'Achsträger ausrichten', min: 50, wenn: (c) => wie(c, 'sv') === 'traeger', danach: 'Ausgerichtet und festgezogen.' } },
      { id: 'axial', name: 'Spurstangen mit Axialgelenk (Paar)', nenn: (c) => (c.starr ? 'Spurstange' : umlauf(c) ? 'Spurstangen (Paar)' : 'Spurstangen mit Axialgelenk (Paar)'), d: (c) => (c.starr ? jeepspur() : stangen()), need: (c) => (c.starr ? ['fahrwerk.spur'] : ['rad.rad', 'fahrwerk.spur', ...(umlauf(c) ? [] : ['lenkung.balg'])]), bolts: (c) => (c.starr ? [[214, HY + 59]] : [[78, RY], [282, RY]]), nm: (c) => (c.starr ? 75 : umlauf(c) ? 35 : 100), min: 35, preis: (c) => (c.starr ? 88 : 46), fit: 'mm', lager: 1, verstelltNeu: 'ev' },
      { id: 'zwischen', name: 'Lager vom Lenkzwischenhebel', wenn: umlauf, d: hebellager, bolts: [[L2, HY - 33]], nm: 100, min: 45, preis: 19, fit: 'mm', lager: 1, tool: 'eintreiber' },
      { id: 'getriebe', name: 'Lenkgetriebe', d: (c) => (c.starr ? lenkkasten() : umlauf(c) ? umlaufkasten() : gehaeuse(c)), need: (c) => [c.starr ? 'lenkung.schub' : 'lenkung.axial', ...(umlauf(c) ? ['lenkung.stange'] : []), 'lenkung.gelenk'], bolts: (c) => (c.starr ? [[82, HY - 14], [128, HY - 14], [106, HY + 17]] : umlauf(c) ? [[80, HY - 26], [126, HY - 26], [104, HY + 5]] : [[120, RY + 20], [240, RY + 20]]), nm: (c) => (c.starr ? 95 : 70), min: 150, preis: 360, fit: 'fin', verstelltNeu: (c) => (c.starr ? '' : 'ev'),
        tun: { id: 'druckstueck', label: (c) => (kugellenk(c) ? 'Spiel im Lenkgetriebe einstellen' : 'Druckstück einstellen'), min: 25, immer: 1, danach: 'Eingestellt und gekontert.' } },
      { id: 'balg', name: 'Faltenbälge (Paar)', wenn: stangig, d: () => balg(80, 1) + balg(280, -1), need: ['rad.rad', 'fahrwerk.spur'], min: 20, preis: 22, fit: 'mm', lager: 1 },
      { id: 'panhard', name: 'Panhardstab vorn', wenn: jeepl, d: jpanhard, bolts: [[70, HY - 30], [292, HY + 34]], nm: 100, min: 35, preis: 98, fit: 'mm' },
      { id: 'schub', name: 'Schubstange', wenn: jeepl, d: schubstange, bolts: [[94, HY + 46], [306, HY + 66]], nm: 75, min: 30, preis: 86, fit: 'mm', tool: 'gelenk', toolrein: '', stellt: ['c:lenkung.schub'], eingebaut: (j) => Achse.setz(j, 'lenk', Achse.ideal(j, 'lenk')), tun: { id: 'lenkmitte', label: 'Lenkrad gerade stellen', min: 20, muss: 'stehen', immer: 1, danach: 'Eingestellt, die Klemmen sind fest.' } },
      { id: 'stange', name: 'Lenkstange', wenn: umlauf, d: lenkstange, need: ['lenkung.daempfer'], bolts: [[L1 + 14, RY], [L2 - 14, RY]], nm: 35, min: 30, preis: 72, fit: 'mm', lager: 1, tool: 'gelenk', toolrein: '' },
      { id: 'daempfer', name: 'Lenkungsdämpfer', wenn: (c) => jeepl(c) || umlauf(c), d: (c) => (umlauf(c) ? querdaempfer() : lenkdaempfer()), bolts: (c) => (umlauf(c) ? [[134, RY + 25], [236, RY + 25]] : [[108, HY + 96], [226, HY + 96]]), nm: (c) => (umlauf(c) ? 40 : 60), min: 15, preis: 44, fit: 'mm', lager: 1 },
      { id: 'gelenk', name: 'Kreuzgelenk der Lenksäule', d: kreuzgelenk, bolts: (c) => [[KX + 1, KY - 20], c.starr ? [111, HY - 27] : umlauf(c) ? [122, HY - 38] : [147, RY - 37]], nm: 30, min: 50, preis: 76, fit: 'bau' },
      { id: 'lenkrad', name: 'Lenkrad', d: lenkradbild, need: ['airbag.kissen'], nm: 50, min: 15, preis: 0, tun: { id: 'zahn', label: 'Auf der Verzahnung versetzen', min: 10, lose: 1, danach: 'Es sitzt jetzt anders auf der Verzahnung als vorher.' } },
    ],
  };

  // ---------- Was am Auto bleibt: [Name, Text, Fläche, Angaben] für fest.js ----------
  const da = (k) => (c, j) => !weg(j, k), linie = (a, b) => `M${s(a)}L${s(b)}`, viereck = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, und = (...f) => (c, j) => f.every((g) => g(c, j)), nicht = (f) => (c) => !f(c);
  const radweg = (c) => { const t = Math.atan(1 / B); return `M${bogen(-RB, c.R, t, t + Math.PI)}L${bogen(RB, c.R, t + Math.PI, t + 2 * Math.PI)}Z${kreisweg(RB, c.R)}`; };
  /** Umriss vom Bremssattel, gleich herum wie kreisweg, damit sich beide zu einer Fläche verbinden */
  const sattelweg = (r) => { const q = (u, v, w) => s([u, v, w]); return `M${q(-1, -r + 5, 5.500)}L${q(-1, -r - 1, -5)}L${q(8, -r - 1, -5)}L${q(8, -r + 5, 5.500)}ZM${q(4, -r + 6, 6)}L${q(4, -r - 1, -5.500)}L${q(10, -r - 1, -5.500)}Q${q(12.500, -r + 3, 1)} ${q(10, -r + 6, 6)}Z`; };
  /** Eine Platte samt ihrer Kante, w = oben, dick = Höhe der Kante */
  const dickweg = (l, w, dick) => [0, 1, 2, 3].map((i) => flach(l, w - dick * i / 3)).join('');
  const HOLM = 'Ein Kasten aus dickem Blech, hier durchgeschnitten gezeichnet.', innereWelle = 'Sie bringt die Kraft vom Differential zum Rad. Bei diesem Auto treiben die Hinterräder an.';
  const fvorn = (c) => radhausform(c, DOM(c), V(c).holm), rvorn = (c) => (starr(c) ? heckform(c, 45) : fvorn(c)), LEITER = 'Zwei Längsträger aus Stahl mit Querstreben. Die Karosserie sitzt nur darauf.', achsteil = (c) => (([x, y]) => `M${s([12, 0, 0])}V${y - 19}H${x - 44}Q${x - 34} ${y - 48} ${x} ${y - 50}H366V${y + 52}H${x}Q${x - 30} ${y + 52} ${x - 40} ${y + 19}H${p([12, 0, 0])[0]}Z`)(p([57, 0, 0]));
  const FEST = {
    fahrwerk: [
      ['Radhaus', 'Die Innenseite vom Kotflügel. Davor sitzt eine Schale aus Kunststoff, sie hält Steine und Salz vom Blech fern.', (c) => rvorn(c).nische, { wenn: nicht((c) => !!c.jeep) }],
      ['Vorderwagen', 'Blech der Karosserie. Hier ist es aufgeschnitten gezeichnet, damit man hineinsieht.', (c) => rvorn(c).wand, { wenn: nicht((c) => !!c.jeep) }],
      [(c) => (rahmen(c) ? 'Federturm am Rahmen' : extra(c) ? 'Dom vom Dämpferbein' : 'Federbeindom'), (c) => (extra(c) ? 'Hier hängt oben nur der Dämpfer. Das Gewicht vom Auto trägt die Feder daneben, sie stützt sich weiter innen ab.' : rahmen(c) ? 'Er ist an den Leiterrahmen geschweißt, und das Federbein stützt sich oben an ihm ab. Geführt wird das Rad von den beiden Lenkern.' : V(c).art === 'doppel' ? 'Hier stützt sich das Federbein gegen die Karosserie. Geführt wird das Rad bei dieser Achse von den Lenkern.' : 'Hier stützt sich das Federbein gegen die Karosserie. Das Blech ist doppelt, denn auf dieser Stelle steht vorn das Auto.'), (c) => fvorn(c).dom, { wenn: nicht(starr) }],
      [(c) => (rahmen(c) ? 'Leiterrahmen' : 'Längsträger'), (c) => (rahmen(c) ? LEITER : c.heckmotor ? `${HOLM} Bei einem Aufprall faltet er sich zusammen und schluckt die Wucht.` : `${HOLM} Er trägt den Motor und faltet sich bei einem Aufprall zusammen.`), (c) => fvorn(c).traeger.slice(0, 3).join(''), { voll: 1, wenn: nicht(starr) }],
      ['Federnapf', 'In ihm steckt das obere Ende der Feder. Von hier geht die Last in den Längsträger.', () => (([x, y]) => `M${x - 34} ${y - 20}H${x + 48}V${y + 6}L${x + 26} ${y + 14}H${x - 26}L${x - 34} ${y + 4}Z`)(p([28, -2, 26])), { wenn: extra }],
      ['Getriebe', 'Aus ihm kommt die Antriebswelle.', () => GETRIEBE, { wenn: vorn }],
      ['Kotflügel', 'Beim Jeep sitzt er frei neben der Haube. Darunter ist viel Platz, damit die Achse einfedern kann.', 'M-6 34H176Q190 34 190 48V60L160 74H-6ZM150 -6H366V96L300 118H176L150 60Z', { voll: 1, wenn: (c) => !!c.jeep }],
      ['Leiterrahmen', LEITER, () => kasten(RAIL, -20).slice(0, 3).join(''), { voll: 1, wenn: starr }],
      ['Starrachse', 'Ein Rohr von Rad zu Rad, in der Mitte sitzt das Differential. Federt ein Rad ein, kippt das andere mit.', (c) => achsteil(c) + rundweg(298, 288, 20), { voll: 1, wenn: starr }],
      ['Achsgabel', 'Sie ist mit dem Achsrohr verschweißt. Oben und unten sitzen in ihr die Traggelenke, um die das Rad schwenkt.', () => GABEL, { wenn: und(starr, (c) => !V(c).kugel) }],
      ['Achskugel', 'Das Ende der Achse ist eine hohle Kugel. Darin läuft das Gelenk der Antriebswelle in Fett, und außen schwenkt der Achsschenkel um sie herum. Wo der Ring undicht wird, kommt Fett heraus und Wasser hinein.', () => rundweg(...p([14, 0, 0]), 27), { wenn: (c) => !!V(c).kugel }],
      [(c) => (rahmen(c) || umlauf(c) ? 'Querträger vorn' : 'Achsträger'), (c) => (umlauf(c) ? 'Er trägt den Motor. Die Querlenker sitzen bei diesem Auto gleich daneben an der Karosserie, jeder mit zwei Exzenterschrauben.' : rahmen(c) ? 'Er verbindet vorn die beiden Rahmenträger. Die unteren Lenker und das Lenkgetriebe sind an ihm festgeschraubt.' : `Ein eigener Rahmen ${c.heckmotor ? 'quer unter dem Vorderwagen' : 'unter dem Motor'}. Lenker und Lenkgetriebe sind an ihm festgeschraubt. Mehr davon sieht man bei der Lenkung.`), () => dickweg(TRAEGER, -9.500, 3.200), { voll: 1, wenn: nicht(starr) }],
      ['Lenkgetriebe', 'Es schiebt die Spurstangen nach links und rechts. Zerlegt wird es bei der Lenkung.', (c) => { const q = LENK(c).innen; return linie(q, [90, q[1], .5]); }, { strich: 26, wenn: und((c) => !starr(c) && !umlauf(c), da('lenkung.getriebe')) }],
      ['Lenkgetriebe', 'Innen laufen Kugeln in einer Schnecke. Es schwenkt den Hebel unten und mit ihm beide Spurstangen. Zerlegt wird es bei der Lenkung.', (c) => { const q = LENK(c).innen, [x, y] = p(plus(q, [6, 0, 20])); return viereck(x - 19, y - 26, 70, 50); }, { wenn: und(umlauf, da('lenkung.getriebe')) }],
      ['Lenkstange', 'Sie verbindet den Hebel am Lenkgetriebe mit dem auf der rechten Seite. So schwenken beide Räder gemeinsam. Mehr davon sieht man bei der Lenkung.', (c) => { const q = LENK(c).innen; return linie(plus(q, [14, 0, 0]), [90, q[1], q[2] - 1]); }, { strich: 26, wenn: und(umlauf, da('lenkung.stange')) }],
      ['Spurstange', 'Eine Stange mit Gewinde. Dreht man sie, wird sie länger oder kürzer, und das Rad schwenkt. Die gelbe Mutter sichert das Maß.', (c) => linie(LENK(c).mutter, LENK(c).innen), { strich: 26, wenn: da('lenkung.axial'), vor: (c) => (sl(c) < 0 ? 'spur' : '') }],
      ['Vorderrad', 'Es kommt bei Rad & Bremse herunter.', radweg, { voll: 1, wenn: da('rad.rad') }],
      ['Bremsscheibe', 'Sie gehört zu Rad & Bremse.', () => kreisweg(1, 14.500) + kreisweg(3, 15.500), { voll: 1, wenn: und(da('rad.scheibe'), (c, j) => weg(j, 'rad.rad')) }],
      ['Bremssattel', 'Er drückt die Beläge gegen die Scheibe. Auch er gehört zu Rad & Bremse.', () => sattelweg(14.500), { voll: 1, wenn: und(da('rad.sattel'), (c, j) => weg(j, 'rad.rad')) }],
      ['Achsschenkel', (c) => `In ihm steckt das Radlager. Beim Lenken schwenkt er um ${V(c).art === 'doppel' ? 'zwei Kugelgelenke, oben und unten' : V(c).kugel ? 'zwei Zapfen, die oben und unten in Kegelrollenlagern stecken' : starr(c) ? 'die beiden Traggelenke' : 'das Traggelenk unten und das Stützlager oben am Federbein'}.`, (c) => { const o = V(c).art === 'doppel' && oben(c)[0] > 20 ? oben(c)[0] - 2 : 14, q = sl(c); return laengsweg(9, [[-4, o], [4, o], [8, 4], [8, -5], [4, -12], [-4, -12], [-8, -5], [-8, 4]]) + laengsweg(9, [[q * 3, 2], [q * 17, -2], [q * 17, -7], [q * 3, -6]]); }, { voll: 1 }],
      ['Stabilisator', (c) => `Eine Drehstange quer unter dem Auto, hier abgeschnitten gezeichnet. Ihr Mittelstück liegt unten im Bild. Sie verbindet links und rechts, damit sich das Auto in der Kurve weniger neigt.${V(c).klemme ? ' Bei diesem Auto ist sie ohne Koppelstange direkt am Querlenker festgeklemmt.' : ''}`, (c) => `${linie(...STAB(c))}M200 352H328`, { strich: 24 }],
    ],
    hachse: [
      ['Radhaus hinten', 'Die Innenseite vom Seitenteil. Steine und Salz schlagen hier dauernd dagegen, darum rostet es an der Kante zuerst.', (c) => heckform(c).nische || '', { wenn: (c) => !c.jeep }],
      [(c) => (c.pritsche ? 'Ladefläche' : 'Kofferraumboden'), (c) => (c.pritsche ? 'Der Aufbau ist nur auf den Rahmen geschraubt, hier ist er aufgeschnitten gezeichnet.' : 'Blech der Karosserie, hier aufgeschnitten gezeichnet.'), (c) => heckform(c).wand],
      ['Kotflügel hinten', 'Er ist mit der Karosserie verschraubt und deckt nur das Rad ab.', 'M-6 34H130Q142 34 142 48V60L112 74H-6Z', { wenn: (c) => !!c.jeep }],
      ['Längsträger hinten', (c) => (rahmen(c) ? 'Der Leiterrahmen läuft bis ganz nach hinten. An ihm hängt die Achse.' : `${HOLM} An ihm hängt die Hinterachse.`), (c) => heckform(c).traeger.slice(0, 3).join(''), { voll: 1 }],
      ['Lagerbock', 'Er ist an die Karosserie geschraubt. In ihm sitzt das Gummilager.', (c) => LAGER(c).map(bockweg).join(''), { voll: 1, wenn: (c) => LAGER(c).length > 0 && !bocklos(c) && !hat('laengs')(c) && !gerade(c) && !traegt(c) }],
      ['Achsträger hinten', 'Ein eigener Rahmen, an dem alle Lenker hängen. Er sitzt in vier Gummilagern an der Karosserie.', () => `${dickweg([[44, 20], [92, 20], [92, -18], [46, -18]], -4, 5)}M${s([44, 4, -5])}L${s([44, 4, 17])}H${p([52, 4, 17])[0]}L${s([56, 4, -5])}Z`, { voll: 1, wenn: hat('mehr', 'doppel') }],
      ['Antriebswelle hinten', innereWelle, () => linie([12, 0, 0], [66, 0, 1]), { strich: 30, vor: (c) => (traegt(c) ? 'lager' : ''), wenn: (c) => (hat('mehr', 'doppel')(c) || gerade(c) || traegt(c)) && Boden.kardan(c) }],
      ['Differential', 'Es hängt in der Mitte am Hinterachsträger und teilt die Kraft auf beide Räder auf. Ausgebaut wird es beim Antriebsstrang.', 'M322 224H366V276H322Z', { vor: 'lager', wenn: (c) => traegt(c) }],
      ['Hinterachse', 'Ein Rohr von Rad zu Rad, ohne Antrieb. Bügel klemmen es an die Blattfedern.', () => linie([10, 0, 1], [95, 0, 1]), { strich: 32, wenn: (c) => hat('blatt')(c) && !blattan(c), vor: NABE.vor }],
      ['Hinterachse', 'Ein Rohr von Rad zu Rad, in der Mitte sitzt das Differential. Spur und Sturz sind damit ab Werk fest.', () => (([x, y]) => `M${s([10, 0, 0])}V${y - 19}H${x - 46}Q${x - 34} ${y - 50} ${x + 20} ${y - 52}V${y + 52}Q${x - 34} ${y + 52} ${x - 46} ${y + 19}H${p([10, 0, 0])[0]}Z`)(p([75, 0, 0])), { wenn: (c) => starrh(c) || blattan(c), vor: NABE.vor, voll: 1 }],
      ['Bremse hinten', (c) => (HD(c).trommel ? 'Eine Trommelbremse. Innen drücken zwei Backen nach außen, auch wenn man die Handbremse zieht. Zerlegt wird sie bei der Trommelbremse.' : 'Hinten bremst eine kleinere Scheibe. Beim Bremsen wandert das Gewicht nach vorn, darum hat sie weniger zu tun. Zerlegt wird sie bei der Bremse hinten.'), (c) => kreisweg(4, 14) + (HD(c).trommel ? kreisweg(-1, 12.500) : kreisweg(1, 14) + sattelweg(13.500)), { voll: 1, vor: NABE.vor }],
      ['Radträger', 'An ihm sind alle Lenker festgeschraubt, und in ihm steckt das Radlager.', () => laengsweg(9, [[-9, -10], [-11, -4], [-7, 4], [-3, 13], [4, 13], [7, 4], [10, -3], [9, -10], [3, -8]]), { wenn: hat('mehr', 'doppel'), vor: NABE.vor }],
    ],
    lenkung: [
      ['Armaturenbrett', 'Dahinter hängt die Lenksäule an einem Rohr quer durchs Auto.', 'M-6 26Q60 6 180 14T366 22V120Q300 134 230 128L200 150H-6Z'],
      [(c) => (ANZEIGE[c.id] ? 'Digitaler Tacho' : ['Lenkradverkleidung', 'Rundinstrument', 'Tacho und Drehzahlmesser', 'Drei Rundinstrumente'][uhren(c)]), (c) => (ANZEIGE[c.id] ? 'Ein Bildschirm hinter dem Lenkrad: links das Tempo, daneben die Leistung und was noch in der Batterie ist.' : uhren(c) > 2 ? 'Links Tank, Temperatur und Öldruck, in der Mitte der Tacho, rechts die Uhr.' : uhren(c) ? 'Es sitzt so hoch, dass man durch das Lenkrad daraufschaut.' : 'Dahinter steckt bei diesem Auto kein Tacho. Die Geschwindigkeit steht in der Mitte.'), viereck(LR[0] - 62, LR[1] - 66, 124, 76)],
      ['Tacho in der Mitte', 'So sieht ihn auch, wer daneben sitzt.', (c) => MITTE[c.id], { wenn: (c) => !!MITTE[c.id] }],
      [(c) => (ablage(c) ? 'Ablage' : radio(c) ? 'Radio' : 'Bildschirm'), 'Hat mit der Lenkung nichts zu tun.', viereck(228, 40, 98, 50)],
      ['Lenksäule', 'Sie bringt die Drehung vom Lenkrad nach unten. Bei einem Aufprall schiebt sie sich zusammen.', `M${LR[0]} ${LR[1]}L${LR[0] + 22} 176`, { strich: 34 }],
      ['Elektromotor der Lenkhilfe', 'Er sitzt gleich an der Lenksäule und dreht mit. Wie stark, sagt ihm ein Sensor in der Säule.', viereck(LR[0] + 30, LR[1] + 40, 48, 32), { wenn: (c) => hilfe(c) === 'saeule' }],
      ['Spritzwand', 'Sie trennt den Innenraum vom Motorraum. Die Lenksäule geht durch ein abgedichtetes Loch.', viereck(-6, 170, 372, 66)],
      ['Elektromotor der Lenkhilfe', 'Er schiebt die Zahnstange direkt an. Bei langsamer Fahrt hilft er viel, bei schneller wenig.', viereck(170, RY + 8, 80, 38), { wenn: (c) => hilfe(c) === 'zahn' }],
      ['Leitungen der Lenkhilfe', (c) => `In ihnen fließt Hydrauliköl. ${hilfe(c) === 'epumpe' ? 'Die Pumpe dafür hat hier einen eigenen Elektromotor und hängt nicht am Riemen.' : 'Es kommt von der Pumpe am Riemen.'} Je nach Lenkrichtung drückt es die Zahnstange nach links oder rechts.`, `M166 ${RY - 22}H196Q204 ${RY - 22} 204 ${RY - 10}M166 ${RY - 30}H226Q234 ${RY - 30} 234 ${RY - 10}`, { strich: 14, wenn: (c) => stangig(c) && /pumpe/.test(hilfe(c)) }],
      ['Längsträger', 'Ein Kasten aus dickem Blech. Links ist das Lenkgetriebe daran festgeschraubt, rechts der Halter vom Lenkzwischenhebel.', viereck(56, 194, 22, 74) + viereck(282, 194, 22, 74), { wenn: umlauf }],
      ['Lenkzwischenhebel', 'Er schwenkt rechts genauso wie der Hebel am Lenkgetriebe links, damit die Lenkstange beide Räder gleich weit bewegt. Oben dreht er sich in zwei Gummilagern.', `${viereck(L2 - 16, HY - 26, 34, 26)}${viereck(L2 - 22, HY + 12, 44, RY - HY - 2)}`, { voll: 1, wenn: umlauf }],
      ['Leiterrahmen', 'Am linken Längsträger sitzt das Lenkgetriebe.', viereck(56, 194, 22, 66) + viereck(282, 194, 22, 66), { wenn: jeepl }],
      ['Starrachse', 'Sie verbindet beide Räder und hängt vorn nur an den Längslenkern und dem Panhardstab.', `M34 362H88A33 33 0 0 1 156 362H326V390H156A33 33 0 0 1 88 390H34Z${viereck(284, HY + 24, 18, 88)}${viereck(100, HY + 88, 16, 22)}`, { voll: 1, wenn: jeepl }],
      ['Vorderrad', 'Es kommt bei Rad & Bremse herunter.', (c) => viereck(-14, c.starr ? 262 : 252, 44, 136), { wenn: da('rad.rad') }],
      ['Rechtes Vorderrad', 'Gearbeitet wird links, rechts geht alles genauso.', (c) => viereck(330, c.starr ? 262 : 252, 44, 136)],
      ['Achsschenkel', 'An seinem Hebel zieht die Spurstange, und er schwenkt mit dem Rad.', (c) => { const y = c.starr ? 302 : 288; return `M30 ${y}h14l8 14v42l-8 14H30ZM330 ${y}h-14l-8 14v42l8 14h14Z`; }],
      ['Spurstangenkopf', 'Ein Kugelgelenk am Ende der Spurstange. Es wird bei der Vorderachse gewechselt.', `M48 ${RY + 10}L32 ${RY + 14}M312 ${RY + 10}L328 ${RY + 14}`, { strich: 26, wenn: und(zahn, da('fahrwerk.spur')) }],
      ['Spurstangenkopf', 'Ein Kugelgelenk am Ende der Spurstange. Es wird bei der Vorderachse gewechselt.', rundweg(52, HY + 76, 14), { wenn: und(jeepl, da('fahrwerk.spur')) }],
    ],
  };

  Object.assign(SCENES, { fahrwerk: F, lenkung: W, hachse: H });
  window.Achsen = { TRAEGER, LIEGT, topf, backen, reifen, strich, LR, FEST, HINTEN, HB, HD, LAGER, FEDER_H, rahmen, hilfe, umlauf, kugellenk, sl, LENK, KUGEL, DOM, flach, laengsweg, kreisweg, VORN, K, p, s, plus, zwischen, laengs, kreis, platte, stab, buchse, buchsehoch, kugel, mutter, rad, scheibe, sattel, radhaus, lack, bogen, rand, traeger, achse, feder, teller, federbein, O, ALU, STAHL, GUSS, GUMMI, BLECH, FEDER, z, weg, X0, Y0, A, B };
})();
