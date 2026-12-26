/* Karosserie: Außenteile, die sich aus dem Umriss jedes Autos ergeben, und die Baugruppen „Karosserie vorn“ und „hinten“.
   Alle Flächen stehen wie in cars.js in Zentimetern, y nach oben negativ. Der Zustand des Lacks kommt aus lack.js.
   Haube, Dach und Klappe sieht man von oben, ihre Umrisse stehen in aufsicht.js. Sie gehören zur Baugruppe karo, die nur im ganzen Bild vorkommt (aussen.js).
   form(c, id) sagt, wie ein Teil am Lackplatz liegt. Beim Schweller ist das ein Stück von 92 cm vor dem Hinterrad, höher gezeichnet, als es ist.
   Geländewagen und Pick-up sitzen höher: m.sl ist die Unterkante der Türen, m.hub der Abstand zu einem gewöhnlichen Auto.
   Beim Käfer (Feld kotfluegel) stehen Kotflügel, Trittbretter und Stoßstangen frei vor der Karosserie. Ihre Umrisse kommen aus CarArt.anbauten, hier heißt das frei(c). */
(() => {
  const { mix, path, f, wheel, draw, verlauf, kanten, fuge, schwelle: unterkante, hub: hoeher, ende, stoss: blank, nebel, strahler, radlauf: kunststoff, planke, anbauten, anbau, spiegelfarbe, kiemen } = CarArt, { disc, ring, P, L, hose, rays } = Zeichne;
  const O = '#23282b', eng = (x, a, b) => Math.max(a, Math.min(b, x)), merk = {}, frei = (c) => !!c.kotfluegel, FREI = /^(kotflh?|stossh?|tritt)$/;

  /** Maße und Flächen eines Autos */
  function masse(c) {
    if (merk[c.id]) return merk[c.id];
    const xf = c.fo, xr = c.fo + c.wb, R = c.R, a = R + 4.5, b = c.belt, D = c.doors, d0 = D[0], d1 = D[1], n = D.length, dl = D[n - 1], sl = unterkante(c) + 9, hub = hoeher(c), E = ende(c), p = c.pritsche;
    const ecke = (p) => ({ x0: Math.min(...p.map((q) => q[0])), x1: Math.max(...p.map((q) => q[0])), y0: Math.min(...p.map((q) => q[1])), y1: Math.max(...p.map((q) => q[1])) });
    const lv = c.round ? { x0: c.round[0] - c.round[2] * .8, x1: c.round[0] + c.round[2] * .8, y0: c.round[1] - c.round[2], y1: c.round[1] + c.round[2] } : ecke(c.front), lh = ecke(c.rear);
    const spitz = c.round ? c.round[1] + c.round[2] * .7 : Math.max(...c.front.filter((q) => q[0] > lv.x1 - 3).map((q) => q[1]));
    const kv = c.bumper ? blank(c).hoch : eng(lv.y0 - 1, 50, 68), kh = c.bumper ? kv : eng(lh.y0 - 1, 50, 68);
    const auf = (xm, y, s) => { const h = y - R; return h >= a ? xm : h <= 0 ? xm + s * a : xm + s * Math.sqrt(a * a - h * h); };
    const xA = auf(xf, kv, -1), xB = p ? E - 28 : auf(xr, kh, 1);
    const tl = d0 < xf + a + 3, yT = tl ? R + Math.sqrt(Math.max(0, a * a - (d0 - xf) ** 2)) : sl;
    const g0 = c.glass[0], gn = c.glass[c.glass.length - 1], gl = (x) => eng(g0[1] + (gn[1] - g0[1]) * (x - g0[0]) / (gn[0] - g0[0]), b, c.H), ob = b + 3;
    const nah = xr - a < dl + 14, hin = nah ? `H${f(xr - a - 8)}L${f(xr - a - 4)} ${-sl - 5}Q${dl} ${-b + 34} ${dl} ` : `H${dl}V`;
    const q = fuge(c)[1], m = { xf, xr, R, a, b, d0, d1, dl, n, lv, lh, kv, kh, xA, xB, tl, yT, gl, spitz, sl, hub, E, ds: p || dl, xs: p ? p - 3 : xr - a, naht: fuge(c) };
    m.stoss = `M-8 0V${-kv}H${f(xA)}A${a} ${a} 0 0 0 ${xf - a} ${-R}V0Z`;
    m.kotfl = `M${f(lv.x1 - 2)} ${-kv}H${f(xA)}A${a} ${a} 0 0 1 ${tl ? `${d0} ${f(-yT)}` : `${xf + a} ${-R}V${-sl}H${d0}`}V${1 - b}Q${q[0]} ${-q[1]} ${f(lv.x1 - 2)} ${f(-spitz)}Z`;
    m.keil = `M-8 ${f(-lv.y1 - 1)}H${f(lv.x1 - 2)}L${f(lv.x1 - 2)} ${f(-spitz)}Q${q[0]} ${-q[1]} ${d0} ${1 - b}L${g0[0]} ${-g0[1] - 1}V${-c.H - 9}H-8Z`;
    const tuerO = (l, r) => `L${r} ${f(-Math.max(ob, gl(r)))}L${f(Math.max(l, g0[0]))} ${f(-Math.max(ob, gl(Math.max(l, g0[0]))))}`;
    m.tuer = `M${d0} ${-ob}V${tl ? `${f(-yT)}A${a} ${a} 0 0 1 ${xf + a} ${-R}V${-sl}` : -sl}${n === 2 ? hin + (-ob) : `H${d1}V${-ob}`}${tuerO(d0, d1)}Z`;
    if (n > 2) m.tuerh = `M${d1} ${-ob}V${-sl}${hin}${-ob}${tuerO(d1, dl)}Z`;
    m.seite = p ? `M${p + 2} ${-b - 6}V${-sl}H${xr - a}V${-R}A${a} ${a} 0 0 1 ${xr + a} ${-R}V${-sl + 7}H${xB}V${-kh}H${E + 8}V${-b - 6}Z`
      : `M${dl} ${-ob}${nah ? `Q${dl} ${-b + 34} ${f(xr - a - 4)} ${-sl - 5}L${f(xr - a - 8)} ${-sl}H${xr - a}V${-R}` : `V${-sl}H${xr - a}V${-R}`}A${a} ${a} 0 0 1 ${f(xB)} ${-kh}H${E + 8}V${f(-(c.soft ? b + 8 : c.roof ? c.glass[1][1] - 1 : c.H - 7))}${umFenster(c, dl, gl)}Z`;
    m.schweller = `M${xf + a} ${-sl}H${m.xs}V${-12 - hub}H${xf + a}Z`;
    // Von Dach und Klappe sieht man von der Seite nur einen schmalen Streifen
    const hoch = Math.max(...c.glass.map((q) => q[1])), dk = c.glass.filter((q, i) => i && q[1] >= hoch - 12), D2 = Aufsicht.OBEN[c.id], hk = c.body.filter((q) => q[0] >= D2.klappe[0] - 3 && q[0] > c.L / 2 && q[1] >= kh);
    m.sdach = `M${dk[0][0] - 6} ${-dk[0][1] - 1.5}${dk.map((q) => `L${q[0]} ${-q[1] - 2}`).join('')}V${-c.H - 9}H${dk[0][0] - 6}Z`;
    m.sklappe = `M${hk.map((q) => `${q[0] + 4} ${-q[1] - 4}`).join('L')}L${hk.slice().reverse().map((q, i) => `${q[0] - (i < hk.length - 1 && hk.length > 2 ? 7 : 3)} ${-q[1] + (i ? 5 : 0)}`).join('L')}Z`;
    m.stossh = `M${E + 8} 0V${-kh}H${f(xB)}${p ? '' : `A${a} ${a} 0 0 1 ${xr + a} ${-R}`}V0Z`;
    if (c.zelle) { // Front und Heck sind je eine einzige Verkleidung, und dazwischen liegt die Zelle frei
      m.stoss = `M-8 0V${-kv}H${f(lv.x1 - 2)}V${f(-spitz)}Q${q[0]} ${-q[1]} ${d0} ${1 - b}V${f(-yT)}A${a} ${a} 0 0 0 ${xf - a} ${-R}V0Z`;
      m.stossh = `M178 -104Q179 -84 182 -64L${f(Math.min(185, xr - a))} ${-sl}H${xr - a}V${-R}A${a} ${a} 0 0 1 ${xr + a} ${-R}V0H${E + 8}V-104Z`; m.kotfl = m.seite = '';
    }
    m.schalev = `M${xf - a} ${-17 - hub}V${-R}A${a} ${a} 0 0 1 ${xf + a} ${-R}V${-17 - hub}Z`; m.schaleh = m.schalev.replace(new RegExp(String(xf - a), 'g'), xr - a).replace(new RegExp(String(xf + a), 'g'), xr + a);
    // Fenster über der Tür, bis zur B-Säule
    const pf = (i) => { const p = c.pillars[i]; return p ? [p[0], p[1]] : [i ? dl : d1, i ? dl : d1]; };
    m.fenster = [d0, ...pf(0)]; m.fensterh = n > 2 ? [...pf(0), ...pf(1)] : null;
    if (frei(c)) { // Hinter den Kotflügeln läuft die Karosserie durch. Das Seitenteil hört an ihrem Keder auf, der Kofferdeckel vorn auch
      const h = (x) => f(xr + x), [A, B, Z] = m.naht; Object.assign(m, anbauten(c));
      m.keil = `M40 ${-c.H - 9}V-92L54 -92.500L64 -91.700L74 -89.800L${Z[0]} ${-Z[1]}Q${B[0]} ${-B[1]} ${A[0]} ${-A[1]}L${g0[0]} ${-g0[1] - 1}V${-c.H - 9}Z`;
      m.seite = `M${dl} ${-ob}V${-sl}H${h(-52)}V-35C${h(-46)} -40 ${h(-44)} -50 ${h(-40)} -62C${h(-28)} -92 ${h(14)} -98 ${h(40)} -84C${h(58)} -74 ${h(65)} -56 ${h(63)} -40H${E + 8}V${7 - c.H}H${dl}Z`;
    }
    return (merk[c.id] = m);
  }

  /** Das Seitenteil läuft um das hintere Seitenfenster herum: von der Dachkante an der C-Säule hinunter und unter dem Glas nach vorn zur Türfuge */
  function umFenster(c, dl, gl) {
    const g = c.glass, hoch = Math.max(...g.map((q) => q[1])), i = g.reduce((a, q, k) => (q[1] >= hoch - 8 ? k : a), 0), l = g[g.length - 1], x = Math.max(dl, g[i][0]); if (l[0] <= dl + 6) return `H${dl}`;
    const n = g[i + 1], y = x > g[i][0] ? g[i][1] + (n[1] - g[i][1]) * (x - g[i][0]) / (n[0] - g[i][0]) : g[i][1];
    return `H${f(x)}V${f(-y - 1)}${g.slice(i + 1, -1).map((q) => `L${q[0] + 1} ${-q[1]}`).join('')}L${l[0] + 1.5} ${-l[1] + 1.5}L${dl} ${f(-gl(dl) + 1.5)}`;
  }

  // ---------- Umriss eines Teils am Lackplatz ----------
  /** { klipp: Rand des Autos oder nichts, feld: Umriss, um: Umrechnung vom Lackplatz in die Seitenansicht }. Löcher zählen nach der Regel evenodd. */
  function form(c, id) {
    const m = masse(c);
    if (id === 'haube' || id === 'dach') return { klipp: '', feld: Aufsicht.d(Aufsicht.form(c, id)) };
    if (id === 'klappe') return { klipp: '', feld: Aufsicht.d(Aufsicht.form(c, id)) + Aufsicht.luecken(c).map((p) => Aufsicht.d(p)).join('') };
    if (id === 'schweller') { const [l, r] = schwelle(c); return { klipp: '', feld: `M${l} -44H${r}V-33Q${r} -24 ${r - 8} -23V-20H${r - 20}l-1.500 2.500h-3l-1.500 -2.500h-4l-1.500 2.500h-3l-1.500 -2.500H${l}Z`, um: `matrix(1 0 0 .375 0 ${-12.5 - m.hub})` }; }
    if (frei(c) && FREI.test(id)) return { klipp: '', feld: m[id] };
    return { klipp: path(c.body), feld: m[id] + (id === 'seite' && c.quarter ? path(c.quarter) : '') };
  }
  /** Das Stück Schweller, das man am Lackplatz sieht: [links, rechts] */
  const schwelle = (c) => { const r = Math.round(masse(c).xs); return [r - 92, r]; };

  /** Bildausschnitt: vorn oder hinten, Boden bei y = 356 */
  function sicht(c, vorn) {
    const m = masse(c), x0 = vorn ? -12 : (m.n > 2 ? m.d1 : m.dl - 70) - 6, x1 = vorn ? Math.min(m.d1 + 12, m.d0 + 160) : c.L + 12, s = Math.min(360 / (x1 - x0), 322 / (c.H + 6));
    const tx = -x0 * s + (360 - (x1 - x0) * s) / 2, ty = 214 + c.H * s / 2;
    return { s, tx, ty, t: `translate(${f(tx)} ${f(ty)}) scale(${s.toFixed(3)})`, p: (x, y) => [tx + x * s, ty - y * s] };
  }

  let uid = 0;
  /** Ein Außenteil in Wagenfarbe oder im Zustand z = {farbe, matt}. auf = Zeichnung darüber (Schaden) */
  function blech(c, id, z, auf = '') {
    if (frei(c) && FREI.test(id)) return anbau(c, id, { farbe: z.farbe, matt: z.matt, auf });
    const m = masse(c), u = `k${++uid}`, fuge = mix(z.farbe, '#0c1014', .5), fenster = id === 'seite' && c.quarter ? path(c.quarter) : '';
    return `<defs>${verlauf(c, z.farbe, u + 'v', z.matt)}<clipPath id="${u}b"><path d="${path(c.body)}"/></clipPath><clipPath id="${u}p"><path d="${m[id]}${fenster}" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#${u}b)"><g clip-path="url(#${u}p)"><rect x="-10" y="${-c.H - 5}" width="${c.L + 20}" height="${c.H + 10}" fill="url(#${u}v)"/>${kanten(c, z.farbe, z.matt)}${id === 'schweller' ? `<g transform="${form(c, id).um}">${auf}</g>` : auf}${c.radlauf ? kunststoff(c) : ''}</g><path d="${m[id]}" fill="none" stroke="${fuge}" stroke-width="1"/>${fenster ? `<path d="${fenster}" fill="none" stroke="${c.chrome ? '#d9dedf' : '#1d2226'}" stroke-width="1.6"/>` : ''}</g>`;
  }
  /** Loch, wo ein Teil fehlt: dunkler Rohbau */
  const loch = (c, id, innen) => { const u = `k${++uid}`; return `<defs><clipPath id="${u}b"><path d="${path(c.body)}"/></clipPath><clipPath id="${u}p"><path d="${masse(c)[id]}"/></clipPath></defs><g clip-path="url(#${u}b)"><g clip-path="url(#${u}p)"><rect x="-10" y="${-c.H - 5}" width="${c.L + 20}" height="${c.H + 10}" fill="#1d2225"/>${innen}</g></g>`; };
  const auto = (j) => (j && j.farbe) || '#8d9aa3', weg = (j, k) => !!j && j.raus.includes(k);
  /** Was beim Käfer hinter einem abgenommenen Kotflügel steht: die Seitenwand mit dem Falz für den Keder. Vorn sieht man die beiden Tragrohre der Achse, hinten die Federstrebe */
  function freiraum(c, id, col, j) {
    const { xf, xr, R } = masse(c), u = `k${++uid}`, d = anbauten(c, 1)[id], hinten = id === 'kotflh', x = hinten ? xr : xf, S = '#59646a', dunkel = mix(col, '#0c1014', .64), daempfer = (a, b) => `<path d="M${a} -66L${b} ${-R - 3}" stroke="${O}" stroke-width="6.500"/><path d="M${a} -66L${b} ${-R - 3}" stroke="${S}" stroke-width="4.600"/>`;
    const arm = (a) => `<path d="M${a} -31L${x} ${-R}" stroke="${O}" stroke-width="10"/><path d="M${a} -31L${x} ${-R}" stroke="${S}" stroke-width="7.400"/><circle cx="${a}" cy="-31" r="7" fill="#8d979b" stroke="${O}" stroke-width="1"/><circle cx="${a}" cy="-31" r="2.600" fill="#33393c"/>`;
    const innen = c.ente ? `<path d="${hinten ? `M${x - 41} -31Q${x - 36} -72 ${x + 4} -74T${x + 52} -36V-29H${x - 41}Z` : `M${x - 44} -31Q${x - 42} -76 ${x - 8} -79T${x + 46} -31Z`}" fill="${dunkel}"/>${arm(hinten ? x - 38 : x + 38)}` : hinten ? `<path d="M${x - 46} -31Q${x - 40} -70 ${x} -74T${x + 52} -44V-29H${x - 46}Z" fill="${dunkel}"/>${weg(j, 'hachse.daempfer') ? '' : daempfer(x + 16, x + 4)}<path d="M${x - 46} ${-R - 4}L${x} ${-R}" stroke="${O}" stroke-width="8"/><path d="M${x - 46} ${-R - 4}L${x} ${-R}" stroke="${S}" stroke-width="5.600"/>`
      : `<path d="M${x - 46} -31Q${x - 42} -72 ${x - 4} -76T${x + 38} -31Z" fill="${dunkel}"/><rect x="${x - 23}" y="-70" width="13" height="30" rx="2" fill="${mix(col, '#0c1014', .5)}"/>${weg(j, 'fahrwerk.federbein') ? '' : daempfer(x - 16, x - 3)}${[-39, -25].map((y) => `<path d="M${x - 16} ${y}L${x - 2} ${y + 1}" stroke="${S}" stroke-width="4"/><circle cx="${x - 16}" cy="${y}" r="5" fill="#8d979b" stroke="${O}" stroke-width="1"/><circle cx="${x - 16}" cy="${y}" r="2.200" fill="#33393c"/>`).join('')}`;
    return `<defs><clipPath id="${u}b"><path d="${path(c.body)}"/></clipPath><clipPath id="${u}p"><path d="${d}"/></clipPath></defs><g clip-path="url(#${u}b)"><g clip-path="url(#${u}p)"><path d="${d}" fill="${mix(col, '#0c1014', .42)}"/>${innen}<path d="${d}" fill="none" stroke="${mix(col, '#0c1014', .2)}" stroke-width="9"/>${bolzen(c, id).map(([a, b]) => `<circle cx="${a}" cy="${-b}" r="1.500" fill="#15181a"/>`).join('')}</g></g>`;
  }
  /** Schrauben der Käferkotflügel entlang am Keder, die unterste sitzt am Trittbrett */
  const KFBOLZEN = { kotfl: [[21, 53], [23, 70], [36, 82], [56, 88], [77, 85], [95, 73], [106, 58], [120, 32]], kotflh: [[272, 32], [287, 58], [298, 74], [316, 85], [337, 86], [356, 81], [370, 69], [374, 53]] };
  /** Bei der Ente sind es nur ein paar Schrauben je Kotflügel, [Abstand zur Radmitte, Höhe] */
  const EBOLZEN = { kotfl: [[-41, 50], [-31, 76], [2, 85], [35, 66], [51, 40]], kotflh: [[-36, 42], [-20, 70], [10, 78], [42, 63], [56, 41]] };
  const bolzen = (c, id) => (c.ente ? EBOLZEN[id].map(([a, b]) => [masse(c)[id === 'kotfl' ? 'xf' : 'xr'] + a, b]) : KFBOLZEN[id]);
  /** Schwarzer Spalt zwischen Rad und Kotflügel, solange der dran ist */
  const radloch = (c, x) => { const { a, R } = masse(c); return `<path d="M${x - a} -28V${-R}A${a} ${a} 0 0 1 ${x + a} ${-R}V-28Z" fill="#15181a"/>`; };
  /** Der linke Halter der Stoßstange vorn. Er geht durch einen Schlitz im Kotflügel nach innen */
  const halterbild = () => `<path d="M3 -49.500H31L40 -46V-41H33L28 -44H3Z" fill="#59646a" stroke="${O}" stroke-width=".9"/><circle cx="9" cy="-46.700" r="1.300" fill="#23282b"/>`;
  /** Welche Räder gerade ab sind, für CarArt.draw */
  const ohneRad = (j) => (weg(j, 'rad.rad') ? 'v' : '') + (weg(j, 'hachse.rad') ? 'h' : '') || null;
  const zustand = (key, j, c) => (window.Lack && j ? Lack.bild(key, j, c) : { farbe: auto(j), matt: false, auf: '' });
  const nabe = (R) => `<circle r="${R * .55}" fill="#8b9296"/><circle r="${R * .52}" fill="#a5adb1"/><circle r="${R * .22}" fill="#5a6266"/><circle r="4" fill="#33393c"/>`;
  const rad = (c, x, ab) => `<g transform="translate(${x} ${-c.R})">${ab ? nabe(c.R) : wheel(c.R, c.rim, false, c.bolzen)}</g>`;
  const grund = (c, S, y = 356) => `<rect width="360" height="400" fill="#dfe4da"/><path d="M0 ${f(S.ty - 6)}H360V400H0Z" fill="#a9b0a9"/><ellipse cx="180" cy="${f(S.ty + 1)}" rx="190" ry="9" fill="#23282b" opacity=".22"/>`;
  /** Ausschnitt eines Außenteils im Bild der Baugruppe, für die Werkbank */
  const kiste = (c, id, vorn) => { const S = sicht(c, vorn), l = window.LackSpiel ? LackSpiel.lage(c, id, 300) : { x0: 0, x1: 100, y0: -100, y1: 0 }, y = /tuer/.test(id) ? -c.H + 3 : l.y0, [a, b] = S.p(l.x0, -y); return `data-bb="${[a, b, (l.x1 - l.x0) * S.s, (l.y1 - y) * S.s].map((q) => q.toFixed(1)).join(' ')}"`; };
  const teilD = (id, vorn) => (c, j) => { const k = `${vorn ? 'karov' : 'karoh'}.${id}`, z = zustand(k, j, c); return `<g ${kiste(c, id, vorn)} transform="${sicht(c, vorn).t}">${blech(c, id, z, z.auf)}</g>`; };

  // ---------- Zeichnungen der kleineren Teile ----------
  const lampeV = (c) => { const L2 = (p, a, b) => `<path d="${path(p.map((q) => [q[0], q[1], 3]))}" fill="${a}" stroke="${b}" stroke-width=".9"/>`; return c.round ? `<ellipse cx="${c.round[0]}" cy="${-c.round[1]}" rx="${c.round[2] * .8}" ry="${c.round[2]}" fill="#eef4f4" stroke="#c5cccf" stroke-width="2"/><ellipse cx="${c.round[0] - 1}" cy="${-c.round[1]}" rx="${c.round[2] * .4}" ry="${c.round[2] * .55}" fill="#bccbd0"/>` : L2(c.front, '#e9f1f2', '#7d8a90') + `<path d="${path(c.front.map((q) => [q[0] * .6 + c.front[1][0] * .4, q[1] * .6 + c.front[2][1] * .4 - 3, 2]))}" fill="#b6c7cd"/>`; };
  const spiegel = (c, col) => `<path d="M${c.doors[0] + 14} ${-c.belt - 9}q-1 -12 9 -12h7q5 0 5 6v4q0 4 -5 4h-10z" fill="${spiegelfarbe(c, col)}" stroke="${mix(col, '#0c1014', .5)}" stroke-width=".8"/>`;
  const griffX = (c, i) => (c.slide && i === 2 ? c.doors[1] + 7 : c.doors[i] - 21);
  const ohneGriff = (c, i) => !!c.freestyle && i === 2; // sie hat ihren Griff innen an der Kante, man kommt erst mit offener Vordertür hin
  const griff = (c, i, col) => (ohneGriff(c, i) ? '' : `<rect x="${griffX(c, i)}" y="${-c.belt + 9}" width="14" height="3.600" rx="1.800" fill="${c.chrome ? '#e6eaeb' : mix(col, '#0c1014', .3)}" stroke="${mix(col, '#0c1014', .5)}" stroke-width=".5"/>`);
  /** Der Griff als eigenes Teil. Hängt die Tür mit Griff auf der Werkbank, gehört er zu ihr. Das unsichtbare Feld macht ihn mit dem Finger treffbar. */
  const griffteil = (c, j, i, tuer, id) => (weg(j, tuer) && !weg(j, id) ? '' : `<g transform="${sicht(c, i === 1 ? 1 : 0).t}"><rect x="${griffX(c, i) - 3}" y="${-c.belt + 4}" width="20" height="13" fill="#000" fill-opacity="0"/>${griff(c, i, auto(j))}</g>`);
  const griffloch = (c, i) => (ohneGriff(c, i) ? '' : `<rect x="${griffX(c, i) - 1}" y="${-c.belt + 8}" width="16" height="5.600" rx="2.800" fill="#1d2225"/>`);
  const schale = (c, x) => { const { a, R, hub } = masse(c), u = -Math.min(17 + hub, R); return `<path d="M${x - a} ${u}V${-R}A${a} ${a} 0 0 1 ${x + a} ${-R}V${u}H${x + a - 5}V${-R}A${a - 5} ${a - 5} 0 0 0 ${x - a + 5} ${-R}V${u}Z" fill="#3a4145"/><path d="M${x - a + 5} ${u}V${-R}A${a - 5} ${a - 5} 0 0 1 ${x + a - 5} ${-R}V${u}Z" fill="#23282b"/><path d="M${x - a + 9} ${-R}A${a - 9} ${a - 9} 0 0 1 ${x + a - 9} ${-R}" fill="none" stroke="#3a4145" stroke-width="1.200" stroke-dasharray="3 3"/>`; };
  const radhaus = (c, x, col) => { const { a, R, hub } = masse(c), d = mix(col, '#0c1014', .62), u = -Math.min(17 + hub, R); return `<path d="M${x - a} ${u}V${-R}A${a} ${a} 0 0 1 ${x + a} ${-R}V${u}Z" fill="${d}"/><path d="M${x - a * .6} ${-R - 4}q${a * .6} -${a * .5} ${a * 1.2} 0" fill="none" stroke="${mix(col, '#0c1014', .75)}" stroke-width="3"/><rect x="${x - 4}" y="${-R - a + 3}" width="8" height="${a - 4}" rx="2" fill="#c93a2e"/><path d="M${x - 6} ${-R - a + 8}h12M${x - 6} ${-R - a + 13}h12M${x - 6} ${-R - a + 18}h12" stroke="#23282b" stroke-width="1.600"/>`; };
  /** Hinter Stoßstange und Kotflügel */
  const front = (c, col) => { const m = masse(c), d = mix(col, '#0c1014', .55); return `<rect x="6" y="${-m.kv + 10}" width="${m.xA - 4}" height="11" rx="3" fill="#9aa3a6" stroke="${O}" stroke-width=".8"/><path d="M10 ${-m.kv + 15}h${m.xA - 14}" stroke="#fff" stroke-width="1" opacity=".4"/><rect x="14" y="${-m.kv + 21}" width="12" height="30" fill="#2f373b" stroke="${O}" stroke-width=".6"/><path d="M16 ${-m.kv + 24}h8M16 ${-m.kv + 28}h8M16 ${-m.kv + 32}h8M16 ${-m.kv + 36}h8M16 ${-m.kv + 40}h8" stroke="#6b7478" stroke-width=".8"/><path d="M${m.xf - m.a - 14} ${-20 - m.hub}h12v-16h-12z" fill="${d}"/>`; };
  const vorne = (c, col) => (c.zelle ? innenKotfl(c, col) : '') + front(c, col);
  const innenKotfl = (c, col) => { const m = masse(c), d = mix(col, '#0c1014', .5), e = mix(col, '#0c1014', .66); return `<path d="M-8 ${-m.kv - 4}H${m.d0}V${-m.b + 14}Q${m.naht[1][0]} ${-m.naht[1][1] + 10} ${m.lv.x1} ${-m.spitz + 6}H-8Z" fill="${d}"/><path d="M${m.xf - m.a - 4} ${-m.b + 24}H${m.d0 - 2}" stroke="${e}" stroke-width="4"/><circle cx="${m.xf}" cy="${-m.R - m.a + 6}" r="5" fill="#2a2f32"/><path d="M${m.d0 - 7} ${-m.sl}V${-m.b + 8}" stroke="${e}" stroke-width="7"/>`; };
  const innenTuer = (c, col, h) => { const m = masse(c), x0 = h ? m.d1 : m.d0, x1 = h ? m.dl : m.d1, d = mix(col, '#0c1014', .45); return `<rect x="${x0 + 14}" y="${-m.b - 6}" width="${x1 - x0 - 34}" height="${m.b - m.sl - 12}" rx="10" fill="#33393c"/><rect x="${x1 - 44}" y="${-m.b - 24}" width="20" height="${m.b - m.sl + 4}" rx="7" fill="#434b4f"/><path d="M${x0} ${-m.sl - 4}H${x1}" stroke="${d}" stroke-width="9"/><path d="M${x1 - 3} ${-m.sl}V${-c.H}" stroke="${d}" stroke-width="8"/><path d="M${x0 + 3} ${-m.sl}V${-m.b - 4}" stroke="${d}" stroke-width="8"/><rect x="${x1 - 6}" y="${-m.b + 14}" width="5" height="9" rx="1" fill="#c5cccf"/>`; };
  /** Türausschnitt samt Fenster */
  const tuerloch = (c, col, h) => { const m = masse(c), [a, u, o] = h ? [m.fensterh[0], m.fensterh[2], m.fensterh[3]] : [m.fenster[0], m.fenster[1], m.fenster[2]], v = `k${++uid}`; return loch(c, h ? 'tuerh' : 'tuer', innenTuer(c, col, h)) + `<clipPath id="${v}"><path d="${path(c.glass)}"/></clipPath><g clip-path="url(#${v})"><path d="M${a} 0H${u}V${-m.b - 4}L${o} ${-c.H}H${h ? m.fensterh[1] : a}Z" fill="#23292c"/><rect x="${(h ? m.dl : m.d1) - 44}" y="${-m.b - 24}" width="20" height="30" rx="7" fill="#434b4f"/></g>`; };
  const scheibe = (c, h) => { const m = masse(c), [a, u, o] = h ? [m.fensterh[0], m.fensterh[2], m.fensterh[3]] : [m.fenster[0], m.fenster[1], m.fenster[2]], v = `k${++uid}`; return `<clipPath id="${v}"><path d="${path(c.glass)}"/></clipPath><g clip-path="url(#${v})"><path d="M${a - 2} ${-m.b + 4}H${u}L${o} ${-c.H}H${h ? m.fensterh[1] : a - 2}Z" fill="#6d828a"/><path d="M${(a + u) / 2 - 14} ${-m.b}L${(a + u) / 2 + 12} ${-c.H}h12L${(a + u) / 2} ${-m.b}Z" fill="#fff" opacity=".16"/></g><path d="${path(c.glass)}" fill="none" stroke="${c.chrome ? '#d9dedf' : '#1d2226'}" stroke-width="1.600"/>`; };

  // ---------- Baugruppen ----------
  const geht = (c) => !c.jeep, lackiert = (c) => !c.bumper, pt = (vorn, fn) => (c) => { const S = sicht(c, vorn); return fn(masse(c), c).map(([x, y]) => S.p(x, y)); };
  const bogen = (x) => (m) => [-78, -40, 0, 40, 78].map((g) => [x(m) + Math.sin(g / 57.3) * (m.a - 2.5), m.R + Math.cos(g / 57.3) * (m.a - 2.5)]);
  const qk = (m, t) => { const [A, B, C2] = m.naht, u = 1 - t; return [u * u * A[0] + 2 * u * t * B[0] + t * t * C2[0], u * u * A[1] + 2 * u * t * B[1] + t * t * C2[1] - 2.5]; };

  SCENES.karov = {
    name: 'Karosserie vorn', wenn: geht, karo: 1,
    ordnung: (l, c) => (frei(c) ? ['halter', 'kotfl', 'stoss', 'tuer', 'spiegel', 'griff'].map((id) => l.find((t) => t.id === id)).filter(Boolean) : l),
    bg: (c, j) => { const S = sicht(c, 1), m = masse(c), col = auto(j), ab = weg(j, 'rad.rad'); if (frei(c)) return grund(c, S) + `<g transform="${S.t}">${draw(c.id, { farbe: col, ohneRad: ohneRad(j), ohne: [...ohne(j), 'spiegel', 'griff1', ...(c.ente && weg(j, 'karov.kotfl') ? [] : ['lv']), 'kv', 'sv'], auf: auflage(j, c, 'karov') })}${freiraum(c, 'kotfl', col, j)}${tuerloch(c, col)}${weg(j, 'karov.kotfl') ? '' : radloch(c, m.xf)}${rad(c, m.xf, ab)}</g>`; return grund(c, S) + `<g transform="${S.t}">${draw(c.id, { farbe: col, ohneRad: ohneRad(j), ohne: ['spiegel', 'griff1', ...(weg(j, 'strom.scheinwerfer') ? ['lv'] : [])], auf: auflage(j, c, 'karov') })}${loch(c, 'stoss', vorne(c, col))}${loch(c, 'kotfl', innenKotfl(c, col))}${tuerloch(c, col)}${radhaus(c, m.xf, col)}${rad(c, m.xf, ab)}</g>`; },
    teile: [
      { id: 'schale', name: 'Radhausschale vorn', d: (c, j) => `<g transform="${sicht(c, 1).t}">${schale(c, c.fo)}${rad(c, c.fo, weg(j, 'rad.rad'))}</g>`, need: ['rad.rad'], bolts: pt(1, bogen((m) => m.xf)), min: 12, preis: 42, fit: 'mm', lager: 1, hinweis: 'Dahinter sammelt sich Dreck. Bleibt er feucht, rostet der Kotflügel von innen.' },
      { id: 'halter', name: 'Stoßfängerhalter', nenn: (c) => (frei(c) ? 'Halter der Stoßstange' : 'Stoßfängerhalter'), d: (c) => { const m = masse(c), S = sicht(c, 1); if (frei(c)) return `<g transform="${S.t}">${halterbild()}</g>`; return `<g transform="${S.t}"><path d="M${f(m.xA - 12)} ${-m.kv + 2}h15l4 7h-7l-3 -3h-9z" fill="#2f373b" stroke="${O}" stroke-width=".8"/></g>`; }, need: ['karov.stoss'], bolts: pt(1, (m, c) => (frei(c) ? [[29, 47], [38, 43.5]] : [[m.xA - 8, m.kv - 4], [m.xA + 2, m.kv - 5]])), nm: (c) => (frei(c) ? 25 : 6), min: 10, preis: 24, fit: 'bau', lager: 1, hinweis: (c) => (frei(c) ? 'Ein Arm aus Stahl, der durch einen Schlitz im Kotflügel nach innen geht. Angeschraubt ist er im Radhaus.' : '') },
      { id: 'stoss', name: 'Stoßstange vorn', d: (c, j) => (frei(c) ? `<g ${kiste(c, 'stoss', 1)} transform="${sicht(c, 1).t}">${anbau(c, 'stoss')}</g>` : c.bumper ? `<g ${kiste(c, 'stoss', 1)} transform="${sicht(c, 1).t}">${blech(c, 'stoss', blank(c), nebel(c, .7))}</g>` : `<g ${kiste(c, 'stoss', 1)} transform="${sicht(c, 1).t}">${blech(c, 'stoss', zustand('karov.stoss', j, c), nebel(c, .45) + (zustand('karov.stoss', j, c).auf || ''))}</g>`), need: ['karov.schale'], nm: (c) => (frei(c) ? 20 : undefined), bolts: pt(1, (m, c) => frei(c) ? [[4.5, 46], [12, 46], [19.5, 46]] : [[Math.max(9, m.lv.x0 + 5), m.kv - 4], [m.xA - 9, m.kv - 4], [m.xf - m.a - 4, 36 + m.hub * .7], [m.xf - m.a - 7, 24 + m.hub], [16, 24 + m.hub]]), min: 22, preis: 165, fit: 'bau', lack: 'plast', hinweis: (c) => (frei(c) ? 'Verchromter Stahl ohne Lack, verschraubt mit zwei Haltern. In der Stange sitzen auch die Blinker.' : 'Fünf Schrauben und dazu Rastnasen. Erst alle Schrauben, dann seitlich ausclipsen.') },
      { id: 'kotfl', name: 'Kotflügel vorn', d: (c, j) => (frei(c) ? `<g ${kiste(c, 'kotfl', 1)} transform="${sicht(c, 1).t}">${blech(c, 'kotfl', zustand('karov.kotfl', j, c), zustand('karov.kotfl', j, c).auf)}${vorderlicht(c, j)}</g>` : teilD('kotfl', 1)(c, j)), need: (c) => ['karov.stoss', ...(frei(c) ? ['karov.halter'] : []), 'strom.scheinwerfer'], bolts: pt(1, (m, c) => frei(c) ? bolzen(c, 'kotfl') : [qk(m, .1), qk(m, .5), qk(m, .92), [m.d0 - 3, m.b - 16], [m.d0 - 3, (m.tl ? m.yT : m.sl) + 5], [m.lv.x1 + 3, m.kv + 4]]), nm: (c) => (frei(c) ? 15 : 9), min: 35, preis: 88, fit: 'bau', lack: 'stahl', hinweis: (c) => (frei(c) ? 'Rundherum an die Karosserie geschraubt, dazu eine Schraube am Trittbrett. Im Spalt steckt der Keder, ein Band aus Kunststoff. Ohne ihn reibt Blech auf Blech und rostet.' : '') },
      { id: 'tuer', name: 'Tür vorn', d: (c, j) => { const col = auto(j); return `<g ${kiste(c, 'tuer', 1)} transform="${sicht(c, 1).t}">${blech(c, 'tuer', zustand('karov.tuer', j, c), (zustand('karov.tuer', j, c).auf || '') + (weg(j, 'karov.griff') ? griffloch(c, 1) : ''))}${scheibe(c)}${weg(j, 'karov.tuer') && !weg(j, 'karov.griff') ? griff(c, 1, col) : ''}</g>`; }, bolts: pt(1, (m) => [[m.d0 + 4, m.b - 10], [m.d0 + 4, m.b - 18], [m.d0 + (m.tl ? 9 : 4), (m.tl ? m.yT : m.sl) + 14], [m.d0 + (m.tl ? 12 : 4), (m.tl ? m.yT : m.sl) + 6]]), nm: 28, min: 25, preis: 240, fit: 'bau', lack: 'stahl', tun: { id: 'ablauf', label: 'Wasserabläufe reinigen', min: 20 }, hinweis: (c) => (frei(c) ? 'Zwei Scharniere mit dicken Kreuzschlitzschrauben. Sie lockern sich erst nach einem Schlag auf den Schraubendreher.' : 'Erst Batterie und Stecker in der A-Säule ab, sonst meldet sich der Airbag. Wiegt gut 30 kg.') },
      { id: 'spiegel', name: 'Außenspiegel', d: (c, j) => (weg(j, 'karov.tuer') && !weg(j, 'karov.spiegel') ? '' : `<g transform="${sicht(c, 1).t}">${spiegel(c, auto(j))}</g>`), bolts: pt(1, (m) => [[m.d0 + 19, m.b + 5], [m.d0 + 27, m.b + 5]]), nm: 8, min: 10, preis: 74, fit: 'fin' },
      { id: 'griff', name: 'Türgriff vorn', d: (c, j) => griffteil(c, j, 1, 'karov.tuer', 'karov.griff'), bolts: pt(1, (m, c) => [[griffX(c, 1) + 12, m.b - 11]]), nm: 4, min: 8, preis: 26, fit: 'mm' },
    ],
  };
  /** Durchgerostetes heraustrennen und neues Blech einschweißen. Danach ist die Stelle blank, und der Lack fängt von vorn an */
  const blechen = (min, kosten) => ({ id: 'blech', label: 'Rost heraustrennen, Blech einschweißen', min, kosten, tool: 'schweiss', danach: 'Neues Blech eingeschweißt und verschliffen. Die Stelle ist blank bis aufs Metall.' });
  SCENES.karoh = {
    name: 'Karosserie hinten', wenn: geht, karo: 1,
    bg: (c, j) => { const S = sicht(c, 0), m = masse(c), col = auto(j); if (frei(c)) return grund(c, S) + `<g transform="${S.t}">${draw(c.id, { farbe: col, ohneRad: ohneRad(j), ohne: [...ohne(j), ...(c.ente ? [] : ['lh']), 'kh', 'sh', 'tritt'], auf: auflage(j, c, 'karoh') })}${freiraum(c, 'kotflh', col, j)}${weg(j, 'karoh.kotflh') ? '' : radloch(c, m.xr)}${rad(c, m.xr, weg(j, 'hachse.rad'))}</g>`; return grund(c, S) + `<g transform="${S.t}">${draw(c.id, { farbe: col, ohneRad: ohneRad(j), ohne: [...(m.n > 2 ? ['griff2'] : []), ...(weg(j, 'leucht.glas') ? ['lh'] : [])], auf: auflage(j, c, 'karoh') })}${m.n > 2 ? tuerloch(c, col, 1) : ''}${loch(c, 'stossh', heck(c))}</g>`; },
    teile: [
      { id: 'seite', name: 'Seitenteil', nenn: (c) => (c.pritsche ? 'Bordwand' : 'Seitenteil'), bleibt: 1, lack: 'stahl', d: (c, j) => fest(c, 'seite', j, 'M' + masse(c).seite.slice(1)), hinweis: (c) => (c.pritsche ? 'Die Außenwand der Ladefläche. Sie ist mit dem Boden der Wanne verschweißt. Lackiert wird sie am Auto.' : frei(c) ? 'Das Blech zwischen Tür und Motordeckel, mit Dach und Schweller verschweißt. Lackiert wird es am Auto.' : 'Der hintere Kotflügel. Er ist mit Dach und Schweller verschweißt. Lackiert wird er am Auto.'), tun: { ...blechen(195, 44), wenn: (c) => !frei(c) } },
      { id: 'schweller', name: 'Schweller', bleibt: 1, lack: 'stahl', need: ['karoh.tritt'], d: (c, j) => { const m = masse(c); return fest(c, 'schweller', j, frei(c) ? `M${m.xf + m.a} -41H${m.xs}V-14H${m.xf + m.a}Z` : `M${m.xf + m.a} ${-30 - m.hub}H${m.xs}V${-9 - m.hub}H${m.xf + m.a}Z`); }, hinweis: (c) => (frei(c) ? 'Beim Käfer ist er ein Heizkanal: Durch ihn strömt die warme Luft vom Motor nach vorn. Er trägt mit, und außen ist das Trittbrett daran verschraubt.' : 'Ein hohles Profil unter den Türen. Es trägt mit, und an der Kante setzt der Wagenheber an.'), tun: blechen(170, 36) },
      { id: 'tritt', name: 'Trittbrett', wenn: (c) => frei(c) && !c.ente, d: (c) => `<g transform="${sicht(c, 0).t}">${anbau(c, 'tritt')}</g>`, bolts: pt(0, () => [[170, 29], [198, 29], [226, 29], [254, 29]]), nm: 8, min: 12, preis: 58, fit: 'bau', lager: 1, hinweis: 'Vier Schrauben halten es von unten am Schweller. An den Enden hängt es an beiden Kotflügeln, dazwischen sitzt ein Gummi.' },
      { id: 'kotflh', name: 'Kotflügel hinten', wenn: frei, d: (c, j) => `<g ${kiste(c, 'kotflh', 0)} transform="${sicht(c, 0).t}">${blech(c, 'kotflh', zustand('karoh.kotflh', j, c), zustand('karoh.kotflh', j, c).auf)}${c.ente ? '' : hintereLampe(c, j)}</g>`, need: ['karoh.stossh', 'leucht.traeger'], bolts: pt(0, (m, c) => bolzen(c, 'kotflh')), nm: 15, min: 40, preis: 94, fit: 'bau', lack: 'stahl', hinweis: 'Angeschraubt wie der vordere, dazu eine Schraube am Trittbrett. Auch hier steckt im Spalt der Keder, sonst reibt Blech auf Blech.' },
      { id: 'stossh', name: 'Stoßstange hinten', nm: (c) => (frei(c) ? 20 : undefined), d: (c, j) => (frei(c) ? `<g ${kiste(c, 'stossh', 0)} transform="${sicht(c, 0).t}">${anbau(c, 'stossh')}</g>` : c.bumper ? `<g ${kiste(c, 'stossh', 0)} transform="${sicht(c, 0).t}">${blech(c, 'stossh', blank(c), strahler(c))}${rad(c, masse(c).xr)}</g>` : `<g ${kiste(c, 'stossh', 0)} transform="${sicht(c, 0).t}">${blech(c, 'stossh', zustand('karoh.stossh', j, c), strahler(c) + (zustand('karoh.stossh', j, c).auf || ''))}${rad(c, masse(c).xr)}</g>`), bolts: pt(0, (m, c) => (frei(c) ? [[c.L - 19.5, 46], [c.L - 12, 46], [c.L - 4.5, 46]] : c.pritsche ? [[m.xB + 4, m.kh - 5], [m.E - 7, m.kh - 5], [m.xB + 4, 48], [m.E - 14, 48]] : [[m.xB + 8, m.kh - 4], [m.E - 9, m.kh - 5], [m.xr + m.a + 5, 34 + m.hub * .7], [m.xr + m.a + 9, 23 + m.hub], [m.E - 16, 23 + m.hub]])), min: 22, preis: 172, fit: 'bau', lack: 'plast', hinweis: (c) => (frei(c) ? 'Verchromter Stahl ohne Lack. Ihre Halter gehen durch die Kotflügel nach innen und kommen mit herunter.' : 'Kabel für Parksensoren und Kennzeichenlicht nicht vergessen.') },
      { id: 'tuerh', name: 'Tür hinten', d: (c, j) => `<g ${kiste(c, 'tuerh', 0)} transform="${sicht(c, 0).t}">${blech(c, 'tuerh', zustand('karoh.tuerh', j, c), (zustand('karoh.tuerh', j, c).auf || '') + (weg(j, 'karoh.griffh') ? griffloch(c, 2) : ''))}${scheibe(c, 1)}${weg(j, 'karoh.tuerh') && !weg(j, 'karoh.griffh') ? griff(c, 2, auto(j)) : ''}</g>`, bolts: pt(0, (m, c) => (c.freestyle ? [[m.dl - 4, m.b - 10], [m.dl - 4, m.b - 18], [m.dl - 8, m.sl + 38], [m.dl - 8, m.sl + 30]] : [[m.d1 + 4, m.b - 10], [m.d1 + 4, m.b - 18], [m.d1 + 4, m.sl + 16], [m.d1 + 4, m.sl + 8]])), nm: 28, min: 25, preis: 230, fit: 'bau', lack: 'stahl', wenn: (c) => c.doors.length > 2, hinweis: (c) => (c.freestyle ? 'Sie hängt hinten an ihren Scharnieren und geht nach hinten auf. Eine Säule zwischen den Türen gibt es nicht: Zwei Schlösser halten sie oben am Dach und unten am Schweller. Der Gurt vom Vordersitz steckt auch in ihr.' : undefined) },
      { id: 'griffh', name: 'Türgriff hinten', d: (c, j) => griffteil(c, j, 2, 'karoh.tuerh', 'karoh.griffh'), bolts: pt(0, (m, c) => [[griffX(c, 2) + 12, m.b - 11]]), nm: 4, min: 8, preis: 26, fit: 'mm', wenn: (c) => c.doors.length > 2 && !c.freestyle },
    ],
  };

  const LACKTEILE = { 'karov.kotfl': 'kotfl', 'karov.tuer': 'tuer', 'karov.stoss': 'stoss', 'karoh.tuerh': 'tuerh', 'karoh.seite': 'seite', 'karoh.kotflh': 'kotflh', 'karoh.schweller': 'schweller', 'karoh.stossh': 'stossh', 'karo.haube': 'haube', 'karo.dach': 'dach', 'karo.klappe': 'klappe' };
  /** Verschweißte Teile bleiben am Auto. Man sieht sie nur, wenn ihr Lack nicht mehr der erste ist; antippen kann man sie immer. */
  const geschweisst = (key) => /\.(seite|schweller|dach)$/.test(key);
  function fest(c, id, j, flaeche) {
    const key = `karoh.${id}`, z = window.Lack && j && Lack.anders(key, j) ? zustand(key, j, c) : null, u = `k${++uid}`;
    return `<g transform="${sicht(c, 0).t}">${z ? blech(c, id, z, z.auf) + (id === 'seite' && !frei(c) ? hintereLampe(c, j) + tankklappe(c, z.farbe) : '') : ''}<clipPath id="${u}"><path d="${id === 'seite' ? path(c.body) : `M-20 ${-40 - masse(c).hub}H700V0H-20Z`}"/></clipPath><g clip-path="url(#${u})"><path d="${flaeche}" fill="#000" fill-opacity="0"/><path class="rahmen" d="${flaeche}"/></g></g>`;
  }
  const tankklappe = (c, col) => `<rect x="${c.fo + c.wb + c.R * .6}" y="${-c.belt + 8}" width="11" height="11" rx="2.500" fill="none" stroke="${mix(col, '#0c1014', .5)}" stroke-width=".8"/>`;
  const hintereLampe = (c, j) => { const ab = weg(j, 'leucht.glas'); return `<path d="${path(c.rear.map((q) => [q[0], q[1], 3]))}" fill="${ab ? '#1d2225' : '#b3231f'}" stroke="${ab ? '#1d2225' : '#6b1512'}" stroke-width=".8"/>`; };
  /** Der Scheinwerfer im Kotflügel vom Käfer, oder sein Loch */
  const vorderlicht = (c, j) => (weg(j, 'strom.scheinwerfer') ? `<ellipse cx="${c.round[0]}" cy="${-c.round[1]}" rx="${c.round[2] * .8}" ry="${c.round[2]}" fill="#1d2225"/>` : lampeV(c));
  const heck = (c) => { const m = masse(c); if (c.zelle) return `<path d="M186 -104H258V-76H186Z" fill="${mix(c.zelle, '#0c1014', .45)}"/><rect x="190" y="-56" width="54" height="24" rx="9" fill="#8f8a80" stroke="${O}" stroke-width=".9"/><path d="M196 -51h40" stroke="#fff" stroke-width="1.4" opacity=".35"/>`; return `<rect x="${m.xB}" y="${-m.kh + 10}" width="${m.E - m.xB - 6}" height="11" rx="3" fill="#9aa3a6" stroke="${O}" stroke-width=".8"/><path d="M${m.E - 26} ${-34 - m.hub * .8}h14v10h-14z" fill="#7a8286"/>`; };
  /** Bogen am Radlauf als Punktzug, Winkel in Grad ab oben */
  const radlauf = (c, von, bis, plus = 0, hinten = 0) => { const m = masse(c), x = hinten ? m.xr : m.xf, t = []; for (let g = von; g <= bis; g += 6) t.push([x + Math.sin(g / 57.3) * (m.a + plus), -m.R - Math.cos(g / 57.3) * (m.a + plus)]); return t; };
  /** Wo Rost eine Kante entlangläuft: am Radlauf, an der Vorderkante der Haube, unten an Klappe und Schweller. Sonst nichts. */
  function rostlinie(c, id, ort) {
    const m = masse(c); if (ort === 'bogen') return id === 'kotflh' ? radlauf(c, -14, 62, 4, 1) : frei(c) ? radlauf(c, -62, 14, 4) : id === 'seite' ? radlauf(c, -30, 46, 4, 1) : radlauf(c, m.tl ? -62 : 14, m.tl ? -8 : 68, 4);
    if (ort !== 'kante') return null; if (frei(c) && /kotfl/.test(id)) { const s = id === 'kotflh' ? 1 : -1, x = s > 0 ? m.xr : m.xf; return [[10, 88], [0, 86], [-9, 82.5], [-16, 77], [-22, 70.5], [-27, 63], [-31, 55]].map(([a, h]) => [x + s * a, -h]); } // am Keder entlang
    const q = fleck(c, id, ort), n = Array.from({ length: 11 }, (_, i) => (i - 5) / 5);
    return n.map((t) => [q.x + t * q.r * 1.9, q.y + (id === 'haube' ? t * t * 5 - 2 : 2)]);
  }
  const zug = (p, zu) => `M${p.map((q) => `${f(q[0])} ${f(q[1])}`).join('L')}${zu ? 'Z' : ''}`, kasten = (x, y, w, h) => zug([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + .5]]);
  /** Was vor dem Spritzen abgeklebt gehört: { name, pfad (Bandlinie), papier (Fläche dahinter) } */
  function masken(c, id, j) {
    const m = masse(c), tuer = (l, r, i, key) => {
      const g = c.glass[0][0], x = Math.max(l, g), A = [x, -Math.max(m.b + 3, m.gl(x))], B = [r, -Math.max(m.b + 3, m.gl(r))], gx = griffX(c, i), an = j && !weg(j, key), y = -m.b + 9;
      return [{ name: 'Fensterkante', pfad: zug([[l + 1, -m.b - 3], A, B]), papier: zug([[l - 2, -m.b - 3], A, B, [r, B[1] - 26], [x + 8, A[1] - 26]], 1), text: 'Zieh das Band an der Fensterdichtung entlang. Der Gummi darf keine Farbe abbekommen.' },
        ...(ohneGriff(c, i) ? [] : [{ name: an ? 'Türgriff' : 'Griffmulde', pfad: kasten(gx - 3, y - 3, 20, 10), papier: kasten(gx - 3, y - 3, 20, 10), text: an ? 'Den Griff hast du dran gelassen, also einmal rundherum. Ausgebaut gäbe es hier später keine Farbkante.' : 'Die Öffnung zukleben, sonst nebelt es in die Tür.' }]),
        ...(c.bretter ? [{ name: 'Planke', pfad: zug([[l + 1, -c.trim - .5], [r - 1, -c.trim - .5]]), papier: zug([[l - 2, -c.trim], [r + 2, -c.trim], [r + 2, -m.sl + 4], [l - 2, -m.sl + 4]], 1), text: 'Die Planke aus Kunststoff hat einen eigenen Farbton. Zieh das Band genau an ihrer Oberkante entlang.' }]
          : c.trim ? [{ name: 'Stoßleiste', pfad: zug([[l + 1, -c.trim + 3], [r - 1, -c.trim + 3]]), text: 'Die schwarze Leiste abdecken, einmal quer über die Tür.' }] : [])];
    };
    if (id === 'tuer') return tuer(m.d0, m.d1, 1, 'karov.griff'); if (id === 'tuerh') return tuer(m.d1, m.dl, 2, 'karoh.griffh');
    if (frei(c) && /kotfl/.test(id)) {
      const h = id === 'kotflh', [x, y, r] = h ? [374, -69, 11] : c.round; return [{ name: 'Radlaufkante', pfad: zug(radlauf(c, -78, 78, 1.6, h ? 1 : 0)), text: 'Der innere Falz bekommt später Hohlraumwachs, keine Farbe. Am Bogen entlang kleben.' },
        { name: h ? 'Loch der Rückleuchte' : 'Loch vom Scheinwerfer', pfad: kreis(x, h ? y : -y, r), papier: kreis(x, h ? y : -y, r), text: h ? 'Kleb das Loch zu, sonst nebelt es auf die Innenseite. Einmal rundherum.' : 'Hier sitzt später der Topf vom Scheinwerfer. Kleb das Loch zu, einmal rundherum.' }];
    }
    if (id === 'kotfl') return [{ name: 'Radlaufkante', pfad: zug(radlauf(c, -54, m.tl ? 60 : 84, 1.6)), text: 'Der innere Falz bekommt später Hohlraumwachs, keine Farbe. Am Bogen entlang kleben.' }, c.kiemen ? { name: 'Kiemen und Seitenblinker', pfad: kasten(m.xf + m.a + 2.500, -67, 14, 19), papier: kasten(m.xf + m.a + 2.500, -67, 14, 19), text: 'Durch die Kiemen strömt Luft aus dem Radhaus, darüber sitzt der Blinker. Beides zusammen zukleben, einmal rundherum.' }
      : { name: 'Blinkeröffnung', pfad: kasten(m.d0 - 20, -m.b + 13, 10, 6), papier: kasten(m.d0 - 20, -m.b + 13, 10, 6), text: 'Loch vom Seitenblinker zukleben, einmal rundherum.' }];
    if (OBEN[id]) return OBEN[id].masken(c, j);
    if (c.zelle) { // Stoßstange und Kotflügel sind hier ein Stück, das rund um das Rad und bis an die Leuchte reicht
      const h = id === 'stossh', L = h ? c.rear : c.front, x = L.map((q) => q[0]), y = L.map((q) => q[1]), [x0, x1, y0, y1] = [Math.min(...x) - 1.6, Math.max(...x) + 1.6, Math.min(...y), Math.max(...y)];
      return [{ name: 'Radlaufkante', pfad: zug(radlauf(c, h ? -78 : -76, h ? 74 : 25, 1.6, h ? 1 : 0)), text: 'Am Bogen entlang. Dahinter liegt später die Radhausschale an, dort gehört keine Farbe hin.' },
        { name: h ? 'Kante der Rückleuchte' : 'Kante vom Scheinwerfer', pfad: h ? zug([[x0, -y1 - 1], [x0, -y0 + 1]]) : zug([[x0 + 3, -m.kv - 1.4], [x1, -m.kv - 1.4], [x1, -y1 + 2]]), text: `Hier liegt später die Dichtung ${h ? 'der Rückleuchte' : 'vom Scheinwerfer'} an. Dicker Lack würde sie schief drücken.` }];
    }
    const u = -24 - m.hub;
    if (id === 'stoss') return [{ name: 'Nebelleuchte', pfad: kasten(4, u - 16, 18, 9), papier: kasten(4, u - 16, 18, 9), text: 'Die Öffnung der Nebelleuchte rundherum abkleben.' }, { name: 'Schwarze Unterkante', pfad: zug([[1, u], [m.xf - m.a - 1, u]]), papier: zug([[-8, u], [m.xf - m.a, u], [m.xf - m.a, 0], [-8, 0]], 1), text: 'Unten bleibt der Kunststoff schwarz. Zieh eine gerade Linie.' }];
    if (id === 'stossh') return [{ name: 'Rückstrahler', pfad: kasten(m.E - 22, u - 14, 17, 8), papier: kasten(m.E - 22, u - 14, 17, 8), text: 'Rund um den Rückstrahler kleben.' }, { name: 'Schwarze Unterkante', pfad: zug([[m.xr + m.a + 1, u], [m.E - 1, u]]), papier: zug([[m.xr + m.a, u], [m.E + 8, u], [m.E + 8, 0], [m.xr + m.a, 0]], 1), text: 'Unten bleibt der Kunststoff schwarz. Zieh eine gerade Linie.' }];
    return [];
  }
  /** Was am Außenteil nicht lackiert ist: Griff, Leisten, Öffnungen, schwarzer Kunststoff. Für den Lackplatz */
  function beiwerk(c, id, j) {
    const m = masse(c), u = `k${++uid}`, tuer = (l, r, i, key) => `${c.bretter ? `<defs><clipPath id="${u}t"><path d="${m[id]}"/></clipPath></defs><g clip-path="url(#${u}t)">${planke(c, l + .6, f(r - l - 1.2))}</g>` : c.trim ? `<rect x="${l + .6}" y="${-c.trim}" width="${f(r - l - 1.2)}" height="6" rx="1" fill="#2b2f32"/><path d="M${l + 2} ${f(-c.trim + 1.4)}H${f(r - 2)}" stroke="#6b757a" stroke-width=".7"/>` : ''}${weg(j, key) ? griffloch(c, i) : griff(c, i, auto(j))}`;
    const unten = (x0, x1) => `<defs><clipPath id="${u}b"><path d="${path(c.body)}"/></clipPath><clipPath id="${u}p"><path d="${m[id]}"/></clipPath></defs><g clip-path="url(#${u}b)"><g clip-path="url(#${u}p)"><rect x="${x0}" y="${-24 - m.hub}" width="${f(x1 - x0)}" height="${26 + m.hub}" fill="#2f3538"/><path d="M${x0} ${-23.4 - m.hub}H${f(x1)}" stroke="#5d686d" stroke-width=".8"/></g></g>`;
    if (id === 'tuer') return tuer(m.d0, m.d1, 1, 'karov.griff'); if (id === 'tuerh') return tuer(m.d1, m.dl, 2, 'karoh.griffh');
    // Löcher im Kotflügel vom Käfer: für Scheinwerfer oder Rückleuchte und für den Halter der Stoßstange
    if (frei(c) && id === 'kotfl') return `${j ? vorderlicht(c, j) : `<ellipse cx="${c.round[0]}" cy="${-c.round[1]}" rx="${c.round[2] * .8}" ry="${c.round[2]}" fill="#15191b"/>`}<rect x="13" y="-50" width="5" height="9" rx="1.500" fill="#15191b"/>`;
    if (id === 'kotflh') return `${j && !weg(j, 'leucht.glas') ? hintereLampe(c, j) : `<path d="${path(c.rear.map((q) => [q[0] - 2, q[1], 3]))}" fill="#15191b"/>`}<rect x="367" y="-50" width="5" height="9" rx="1.500" fill="#15191b"/>`;
    if (id === 'kotfl') return c.kiemen ? kiemen(c, auto(j)) : `<rect x="${m.d0 - 19}" y="${-m.b + 14}" width="8" height="4" rx="1.500" fill="#1d2225"/>`;
    if (OBEN[id]) return OBEN[id].beiwerk(c, j);
    if (c.zelle) return '';
    if (id === 'stoss') return `${unten(-10, m.xf)}<rect x="5.500" y="${-38.5 - m.hub}" width="15" height="6" rx="3" fill="#15191b"/>`;
    if (id === 'stossh') return `${unten(m.xr, m.E + 8)}<rect x="${m.E - 20.5}" y="${-36.5 - m.hub}" width="14" height="5" rx="1.500" fill="#b3231f"/><path d="M${m.E - 19} ${-35.3 - m.hub}h11" stroke="#f08a80" stroke-width=".7"/>`;
    return '';
  }
  /* Die übrigen Lackflächen: was abgeklebt gehört (masken), was darauf sitzt (beiwerk) und wo ein Schaden liegt (fleck).
     Haube: die Front ist unten, x quer. Dach: wie von oben, die Front ist links. Klappe: von hinten. Maße in cm, wie form(c, id) sie legt. */
  /** Hinten eine Tür statt einer Klappe */
  const tuerig = (c) => !!(c.jeep || c.reserve || c.fracht);
  const quer = (c, id, n = 13) => Array.from({ length: n }, (_, i) => -1 + 2 * i / (n - 1)), kreis = (x, y, r) => zug(Array.from({ length: 15 }, (_, i) => [x + Math.sin(i / 14 * 6.2) * r, y - Math.cos(i / 14 * 6.2) * r]));
  const glas = (d2, extra = '') => `<path d="${d2}" fill="#33424a" stroke="#15191b" stroke-width="1.600"/>${extra}`;
  const OBEN = {
    haube: {
      duesen: (c) => c.sprit !== 'E' && !Aufsicht.OBEN[c.id].klapp && !c.heckmotor,
      masken: (c) => { const A = Aufsicht, o = A.OBEN[c.id], w = o.w, y = -(A.hinten(o.haube, 26) - 6), rand = quer(c).map((t) => [w + t * (o.haube[5] - 7), -A.hinten(o.haube, t * o.haube[5]) + 2.6]); return [...(OBEN.haube.duesen(c) ? [{ name: 'Löcher der Waschdüsen', pfad: kasten(w - 32, y - 4, 12, 8), papier: kasten(w - 32, y - 4, 12, 8), text: 'Die Düsen sind ausgeclipst. Kleb das Loch zu, sonst nebelt es auf die Innenseite. Das zweite machst du genauso.' }] : []), { name: 'Hintere Haubenkante', pfad: zug(rand), text: 'Zieh das Band an der hinteren Kante entlang. Dahinter liegt die Innenseite, dort bleibt der alte Lack.' }]; },
      beiwerk: (c) => { const A = Aufsicht, o = A.OBEN[c.id]; return `${OBEN.haube.duesen(c) ? [-26, 26].map((y) => `<ellipse cx="${o.w + y}" cy="${f(-(A.hinten(o.haube, 26) - 6))}" rx="2.400" ry="1.400" fill="#15191b"/>`).join('') : ''}${o.schlitze ? o.schlitze[2].map((y) => `<rect x="${o.w - y - 1.2}" y="${-o.schlitze[0] - o.schlitze[1]}" width="2.400" height="${o.schlitze[1]}" rx="1.200" fill="#15191b"/>`).join('') : ''}`; },
      fleck: (c, ort) => { const o = Aufsicht.OBEN[c.id], l = o.haube[3] - o.haube[0]; return ort === 'kante' ? { x: o.w + 12, y: -o.haube[0] - 9, r: 12 } : { x: o.w + 14, y: -(o.haube[0] + l * .5), r: eng(l * .17, 11, 17) }; },
    },
    dach: {
      masken: (c) => {
        const A = Aufsicht, o = A.OBEN[c.id], w = o.w, q = o.dach, v = quer(c).map((t) => [A.vorn(q, t * q[2]) + 2.4, t * (q[2] - 7) - w]), h = quer(c).map((t) => [A.hinten(q, t * q[5]) - 2.4, t * (q[5] - 7) - w]), rinne = [[q[1] + 5, q[2] - 2 - w], [(q[1] + q[4]) / 2, (q[2] + q[5]) / 2 - 1 - w], [q[4] - 5, q[5] - 2 - w]];
        return [{ name: 'Frontscheibe', pfad: zug(v), papier: zug([...v, [q[0] - 14, q[2] - w], [q[0] - 14, -q[2] - w]], 1), text: 'Oben an der Frontscheibe entlang. Die Gummilippe hebst du mit einer Schnur an, dann läuft der Lack darunter.' }, { name: o.loch ? 'Heckklappe' : 'Heckscheibe', pfad: zug(h), papier: zug([...h, [q[3] + 14, q[5] - w], [q[3] + 14, -q[5] - w]], 1), text: o.loch ? 'Die Klappe ist zu. Kleb den Spalt zwischen Dach und Klappe ab.' : 'Hinten an der Heckscheibe entlang, bis in beide Ecken.' }, { name: 'Dachrinne', pfad: zug(rinne), papier: zug([...rinne, [q[4], q[5] + 14 - w], [q[1], q[2] + 14 - w]], 1), text: 'An der Fuge zu den Türen entlang. Die andere Seite machst du genauso.' },
          ...(o.ant && Math.abs(o.ant[2]) < 9 ? [{ name: 'Antennenfuß', pfad: kreis(o.ant[1], -w, 6), papier: kreis(o.ant[1], -w, 6), text: 'Einmal rund um den Fuß der Antenne.' }] : [])];
      },
      beiwerk: (c) => { const o = Aufsicht.OBEN[c.id], w = o.w, q = o.dach, r = (s) => `M${q[1] + 6} ${f(s * (q[2] - 2.5) - w)}Q${f((q[1] + q[4]) / 2)} ${f(s * ((q[2] + q[5]) / 2 - 1) - w)} ${q[4] - 6} ${f(s * (q[5] - 2.5) - w)}`; return `<path d="${r(1)}${r(-1)}" fill="none" stroke="${o.rinne ? '#15191b' : '#0c1014'}" stroke-width="${o.rinne ? 2.4 : .8}" opacity="${o.rinne ? 1 : .45}"/>${c.rails ? [1, -1].map((s) => `<path d="M${c.rails[0]} ${f(s * (q[2] - 1) - w)}H${c.rails[1]}" stroke="#50585c" stroke-width="3.400" stroke-linecap="round"/>`).join('') : ''}${o.ant && Math.abs(o.ant[2]) < 9 ? `<circle cx="${o.ant[1]}" cy="${-w}" r="3" fill="#15191b"/><path d="M${o.ant[1]} ${-w}h${o.ant[0] === 'f' ? 7 : 24}" stroke="#15191b" stroke-width="${o.ant[0] === 'f' ? 4 : 1.4}" stroke-linecap="round"/>` : ''}`; },
      fleck: (c) => { const o = Aufsicht.OBEN[c.id], q = o.dach; return { x: q[0] + (q[3] - q[0]) * .46, y: -o.w + 8, r: eng((q[3] - q[0]) * .1, 13, 18) }; },
    },
    klappe: {
      masken: (c) => {
        const A = Aufsicht, o = A.OBEN[c.id], w = o.w, h = o.hinten, u = h[h.length - 1], [gx, gy, gb] = OBEN.klappe.griff(c), griff = { name: c.id === 'p911' ? 'Lüftungsgitter' : 'Griffmulde', pfad: kasten(w + gx - gb / 2, -gy - 4, gb, 9), papier: kasten(w + gx - gb / 2, -gy - 4, gb, 9), text: c.id === 'p911' ? 'Das Gitter rundherum abkleben, darunter liegt der Motor.' : 'Griff und Kennzeichenlicht abkleben, einmal rundherum.' };
        if (o.pfosten) { const [a, b] = o.loch, eck = (s) => [[w + s * a[0], -a[1]], [w + s * o.pfosten, -a[1]], [w + s * o.pfosten, -b[1]], [w + s * b[0], -b[1]]], p = eck(-1); return [{ name: 'Fenster im Flügel', pfad: zug([...p, [p[0][0], p[0][1] + .5]]), papier: zug(p, 1) + zug(eck(1), 1), text: 'Einmal rund um das Fenster, genau am Gummi entlang. Das im anderen Flügel machst du genauso.' }, griff]; }
        if (o.loch) { const [a, b] = o.loch, p = [[w - a[0], -a[1]], [w + a[0], -a[1]], [w + b[0], -b[1]], [w - b[0], -b[1]]]; return [{ name: 'Heckscheibe', pfad: zug([...p, [p[0][0], p[0][1] + .5]]), papier: zug(p, 1), text: 'Einmal rund um die Scheibe, genau am Gummi entlang.' }, griff]; }
        return [{ name: 'Vordere Kante', pfad: zug([[w - h[0][0] + 6, -h[0][1] + 2.6], [w, -h[0][1] + 2.2], [w + h[0][0] - 6, -h[0][1] + 2.6]]), text: 'An der vorderen Kante entlang. Darunter läuft die Dichtung.' }, griff, ...(o.knick ? [{ name: 'Rückleuchten', pfad: zug([[w - u[0] + 1, -u[1] - 2], [w - u[0] - .5, -o.knick + 14]]), text: 'Die Kante zur Rückleuchte. Die andere Seite machst du genauso.' }] : [])];
      },
      /** Mitte, Höhe und Breite von Griffmulde oder Gitter */
      griff: (c) => { const o = Aufsicht.OBEN[c.id], h = o.hinten, u = h[h.length - 1][1]; return c.id === 'p911' ? [0, h[0][1] - 22, 68] : c.pritsche ? [0, h[0][1] - 14, 30] : o.pfosten ? [15, u + 54, 16] : [0, u + (o.loch ? 12 : 9), tuerig(c) ? 14 : 44]; },
      beiwerk: (c, j) => {
        const A = Aufsicht, o = A.OBEN[c.id], w = o.w, [gx, gy, gb] = OBEN.klappe.griff(c), p = A.luecken(c).map((q) => A.d(q)), u = o.loch && o.loch[1]; let s = '';
        if (c.id === 'p911') return `<rect x="${w - 34}" y="${-gy - 7}" width="68" height="15" rx="4" fill="#15191b"/>${[0, 1, 2, 3].map((i) => `<path d="M${w - 31} ${-gy - 4 + i * 3.2}h62" stroke="#4c5559" stroke-width="1"/>`).join('')}`;
        if (o.pfosten) { // zwei Flügel, außen die Scharniere, in der Mitte der Spalt
          const h = o.hinten, halb = (y) => { const i = Math.max(1, h.findIndex((q) => q[1] <= y)), [b0, y0] = h[i - 1], [b1, y1] = h[i]; return b0 + (b1 - b0) * (y0 - y) / (y0 - y1 || 1); }, ob = h[0][1], un = h[h.length - 1][1];
          s += glas(p.join(''), [-1, 1].map((q) => `<path d="M${w + q * 40 - 8} ${-u[1] - 4}L${w + q * 40 + 14} ${-o.loch[0][1] + 4}h9L${w + q * 40 + 4} ${-u[1] - 4}Z" fill="#fff" opacity=".1"/>`).join('')) + `<path d="M${w} ${-ob + 2}V${-un - 2}" stroke="#0c1014" stroke-width="2" opacity=".8"/><path d="M${w + 1.6} ${-ob + 2}V${-un - 2}" stroke="#fff" stroke-width=".8" opacity=".25"/>` + [un + 22, (un + ob) / 2, ob - 26].map((y) => [-1, 1].map((q) => `<rect x="${f(w + q * (halb(y) - 6) - 5)}" y="${f(-y - 5)}" width="10" height="10" rx="2" fill="#2b3135" stroke="#15191b" stroke-width=".8"/>`).join('')).join('');
        } else if (o.loch) s += glas(p.join(''), `<path d="M${w - 20} ${-u[1] - 4}L${w + 8} ${-o.loch[0][1] + 4}h9L${w - 6} ${-u[1] - 4}Z" fill="#fff" opacity=".1"/><path d="M${w + 2} ${-u[1] + 2}L${w - 26} ${-u[1] - 13}" stroke="#15191b" stroke-width="2" stroke-linecap="round"/><circle cx="${w + 2}" cy="${-u[1] + 2}" r="2.600" fill="#15191b"/>`) + `<rect x="${w - 13}" y="${f(-(o.hinten[0][1] + o.loch[0][1]) / 2 - 1)}" width="26" height="2.400" rx="1.200" fill="#8f1f1b"/>`;
        if (o.knick) s += `<path d="M${w - o.hinten[1][0] + 4} ${-o.knick - 1}H${w + o.hinten[1][0] - 4}" stroke="#fff" stroke-width=".9" opacity=".3"/><path d="M${w - o.hinten[1][0] + 4} ${-o.knick + .6}H${w + o.hinten[1][0] - 4}" stroke="#0c1014" stroke-width=".9" opacity=".3"/>`;
        return `${s}<rect x="${w + gx - gb / 2}" y="${-gy - 3.5}" width="${gb}" height="8" rx="3" fill="#15191b"/>${tuerig(c) || c.pritsche ? '' : `<path d="M${w - 12} ${-gy + 1.500}h6M${w + 6} ${-gy + 1.500}h6" stroke="#f4eec2" stroke-width="1.600" stroke-linecap="round"/>`}`;
      },
      fleck: (c, ort) => { const o = Aufsicht.OBEN[c.id], h = o.hinten, u = h[h.length - 1][1], ob = o.loch ? (o.loch2 || o.loch)[1][1] : h[0][1]; if (ort === 'kante') return { x: o.w - 37, y: -u - 7, r: 10 }; return o.loch ? { x: o.w + 30, y: -(u + (ob - u) * .56), r: eng((ob - u) * .3, 7, 12) } : { x: o.w + 16, y: -((o.knick || u + 20) + (ob - (o.knick || u + 20)) * .5), r: 14 }; },
    },
    seite: {
      masken: (c) => {
        const m = masse(c), g = c.glass, l = g[g.length - 1], s = [], nah = m.xr - m.a < m.ds + 14, saeul = { name: 'C-Säule', pfad: zug(saeule(c)), text: 'An der schmalsten Stelle der Säule hört der Klarlack auf. Zieh dort eine gerade Linie, der Übergang wird später auspoliert.' };
        if (c.quarter && c.quarter[0][0] > m.ds) { const q = c.quarter.map(([x, y]) => [x, -y]); s.push({ name: 'Seitenfenster', pfad: zug([...q, q[0]]), papier: zug(q, 1), text: 'Einmal rund um die Scheibe, genau am Gummi entlang.' }); }
        if (frei(c)) { return [...s, { name: 'Fuge am Kotflügel', pfad: zug([[m.xr - 48, -34], [m.xr - 43, -50], [m.xr - 36, -66], [m.xr - 24, -81], [m.xr - 6, -91], [m.xr + 14, -92], [m.xr + 34, -87]]), text: 'Am Keder entlang. Das Band aus Kunststoff darf keine Farbe abbekommen.' }, saeul]; }
        if (l[0] > m.ds + 6) { const x = Math.min(l[0] + 1.5, c.L), oben2 = g.slice(-3, -1).filter((q) => q[0] > Math.max(m.dl, l[0] - 40)); s.push({ name: 'Seitenfenster', pfad: zug([[m.dl + 1.5, -m.gl(m.dl) + 2.4], [x, -l[1] + 2.4], ...oben2.reverse().map((q) => [q[0] + 2.4, -q[1] - 1])]), text: 'Unter dem Seitenfenster entlang und an der C-Säule hinauf. Der Gummi darf keine Farbe abbekommen.' }); }
        s.push({ name: 'Radlaufkante', pfad: zug(radlauf(c, nah ? -52 : -72, 70, 1.6, 1)), text: 'Am Bogen entlang. Der Falz innen bekommt später Wachs, keine Farbe.' });
        const L2 = c.rear.map((q) => q[0]), H2 = c.rear.map((q) => q[1]), x0 = Math.min(...L2) - 1.6; if (c.pritsche) s.push({ name: 'Kante der Bordwand', pfad: zug([[c.pritsche + 6, -m.b + 2], [x0 - 4, -m.b + 2]]), text: 'Oben sitzt eine Leiste aus schwarzem Kunststoff. Zieh das Band genau darunter entlang.' }); else if (!c.soft) s.push(saeul);
        s.push({ name: 'Rückleuchte', pfad: zug([[x0, -Math.max(...H2) - 1], [x0, -Math.min(...H2) + 1]]), papier: zug([[x0, -Math.max(...H2) - 2], [m.E + 6, -Math.max(...H2) - 2], [m.E + 6, -Math.min(...H2) + 2], [x0, -Math.min(...H2) + 2]], 1), text: 'Die Kante der Rückleuchte. Ausgebaut gäbe es hier später keine Farbkante.' }); return s;
      },
      beiwerk: (c, j) => { if (frei(c)) return ''; const u = `k${++uid}`; return `${tankklappe(c, '#0c1014')}<clipPath id="${u}"><path d="${path(c.body)}"/></clipPath><g clip-path="url(#${u})">${hintereLampe(c, j)}</g>`; },
      fleck: (c, ort) => { const m = masse(c); if (ort === 'bogen') { const w = 20 / 57.3; return { x: m.xr + Math.sin(w) * (m.a + 7), y: -m.R - Math.cos(w) * (m.a + 7), r: 11 }; } if (ort === 'saeule') { const [a, b] = saeule(c); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 + 1, r: 7 }; } if (frei(c)) return { x: m.xr - 64, y: -84, r: 10 }; const o = m.R + m.a, y = (o + Math.max(m.b, o + 14)) / 2 + 1, r = eng((m.b - o) * .62, 8, 12); return { x: Math.max(m.ds + r - 1, m.xr - 8), y: -y, r }; }, // links neben der Tankklappe
    },
    schweller: {
      masken: (c) => { const [l, r] = schwelle(c); return [{ name: 'Türdichtung', pfad: zug([[l + 1, -42], [r - 1, -42]]), papier: kasten(l - 8, -62, r - l + 10, 20), text: 'Oben an der Tür entlang. Die Dichtung dahinter bleibt sauber.' }, { name: 'Unterboden', pfad: zug([[l + 1, -23], [r - 6, -23]]), text: 'Unten beginnt der Unterbodenschutz. Zieh eine gerade Linie, der Falz darunter bekommt sein eigenes Wachs.' }, { name: 'Ende der Reparatur', pfad: zug([[l + 2, -43], [l + 2, -21]]), text: 'Weiter vorn ist der Schweller gesund. Dort läuft der neue Lack aus.' }]; },
      beiwerk: (c) => { const [, r] = schwelle(c); return `<ellipse cx="${r - 46}" cy="-25" rx="2.600" ry="1.300" fill="#15191b"/><ellipse cx="${r - 72}" cy="-25" rx="2.600" ry="1.300" fill="#15191b"/>`; },
      fleck: (c) => { const [, r] = schwelle(c); return { x: r - 30, y: -32, r: 9 }; },
    },
  };
  /** Hinterkante eines Fensters auf der Höhe y */
  const hinterkante = (p, y) => Math.max(...p.map((a, i) => { const b = p[(i + 1) % p.length], t = (y - a[1]) / (b[1] - a[1]); return t >= 0 && t <= 1 ? a[0] + (b[0] - a[0]) * t : 0; }));
  /** Die Linie quer über die C-Säule, an der der Klarlack ausläuft. Ein eigenes Fenster hinter der Tür liegt noch davor */
  function saeule(c) { const m = masse(c), g = c.glass, y = m.b + (c.H - m.b) * .52, l = g.slice().reverse().find((q) => q[1] >= y - 14) || g[g.length - 1], x0 = Math.max(m.dl, l[0], c.quarter ? hinterkante(c.quarter, y) : 0) + 3, p = c.body.filter((q) => q[0] > c.L / 2), i = p.findIndex((q) => q[1] < y), a = p[Math.max(0, i - 1)], b = p[i], x1 = a[0] + (b[0] - a[0]) * (a[1] - y) / Math.max(1, a[1] - b[1]); return [[x0, -y + 2], [Math.max(x0 + 8, x1 - 1.5), -y - 2]]; }
  /** Höhe der Haubenfuge an der Stelle x */
  const naht = (m, x) => { let t = 0; while (t < 1 && qk(m, t)[0] > x) t += .02; return qk(m, t)[1] + 2.5; };
  /** Wo ein Schaden sitzt: Mittelpunkt und Radius in cm. ort: mitte, bogen (Radlauf), unten, ecke */
  function fleck(c, id, ort) {
    const m = masse(c), tx = (l, r) => (l + r) / 2 + 4; if (OBEN[id]) return OBEN[id].fleck(c, ort);
    if (frei(c) && /kotfl/.test(id)) { const s = id === 'kotflh' ? 1 : -1, x = s > 0 ? m.xr : m.xf; return ort === 'bogen' ? { x: f(x + s * 21), y: -m.R - 37, r: 11 } : ort === 'kante' ? { x: x - s * 23, y: -73, r: 10 } : { x: x + s * 16, y: -80, r: 10 }; }
    if (id === 'kotfl') { if (ort === 'bogen') { const w = (m.tl ? -38 : 42) / 57.3; return { x: m.xf + Math.sin(w) * (m.a + 6), y: -m.R - Math.cos(w) * (m.a + 6), r: 12 }; } const x = m.xf + (m.tl ? -8 : 4), t = m.R + Math.sqrt(m.a * m.a - (x - m.xf) ** 2), o = naht(m, x); return { x, y: -(t + o) / 2, r: eng((o - t) * .7, 9, 14) }; }
    if (id === 'tuer' || id === 'tuerh') { const l = id === 'tuer' ? m.d0 : m.d1, r = id === 'tuer' ? m.d1 : m.dl; return ort === 'unten' ? { x: tx(l, r) - 8, y: -m.sl - 9, r: 13 } : c.trim ? { x: tx(l, r), y: -(c.trim + m.b) / 2, r: eng((m.b - c.trim) / 2 - 2, 9, 17) } : { x: tx(l, r), y: -(m.sl + m.b) / 2 - 2, r: 17 }; }
    if (c.zelle) return id === 'stoss' ? { x: m.d0 - 8.5, y: -m.b + 20, r: 8 } : { x: m.xr, y: -m.R - m.a - 21, r: 12 }; // über dem Rad, davor und dahinter ist kein Platz
    return id === 'stoss' ? { x: eng(m.xf - m.a - 22, 12, 40), y: -m.kv + 12, r: 11 } : { x: Math.min(m.E - 12, m.xr + m.a + 20), y: -m.kh + 12, r: 11 };
  }
  /** Hat das Teil auf diesem Auto Lack? Stoffverdeck, Glasdach und schwarze Stoßstangen haben keinen. */
  /** Außenhaut vom Trabant: Baumwolle und Kunstharz, heiß gepresst. Rostet nicht, beult nicht, sondern reißt. Schweller und Stoßstange sind auch dort aus Stahl. */
  /** Außenteile aus Kunststoff: überall die Stoßstangen, beim Smart (Feld zelle) die ganze Haut. Aus Stahl ist dort nur der Rahmen, den man von außen als Schweller sieht. */
  const kunst = (key, c) => teil(key).lack === 'plast' || (!!(c && c.zelle) && key !== 'karoh.schweller');
  const duro = (key, c) => !!c.duro && /^(karov\.(kotfl|tuer)|karoh\.(seite|kotflh|tuerh)|karo\.(haube|dach|klappe))$/.test(key);
  function lackierbar(key, c) {
    const id = LACKTEILE[key]; if (!id) return false; if (id === 'dach') return !c.soft && !c.rolldach && !Aufsicht.OBEN[c.id].glas; if (id === 'haube' || id === 'klappe') return true;
    return !c.jeep && !(c.bumper && /stoss/.test(id)) && !!masse(c)[id];
  }
  /** Teile, die am ganzen Auto nicht gezeichnet werden, weil sie ausgebaut sind */
  const ohne = (j) => [['lv', 'strom.scheinwerfer'], ['spiegel', 'karov.spiegel'], ['spiegel', 'karov.tuer'], ['griff1', 'karov.griff'], ['griff1', 'karov.tuer'], ['griff2', 'karoh.griffh'], ['griff2', 'karoh.tuerh'], ['lh', 'leucht.glas'], ['kv', 'karov.kotfl'], ['kh', 'karoh.kotflh'], ['sv', 'karov.stoss'], ['sh', 'karoh.stossh'], ['tritt', 'karoh.tritt']].filter(([, k]) => weg(j, k)).map(([t]) => t);
  /** Ausgebaute und veränderte Außenteile über dem ganzen Auto. ausser = diese Baugruppe weglassen, weil sie ihre Teile selbst zeichnet */
  function auflage(j, c, ausser) {
    if (!j) return ''; const col = auto(j), m = masse(c);
    return Object.keys(LACKTEILE).filter((k) => !(ausser && k.startsWith(`${ausser}.`)) && (/^karo\./.test(k) ? lackierbar(k, c) : !c.jeep && m[LACKTEILE[k]])).map((k) => {
      const id = LACKTEILE[k], von = { haube: 'keil', dach: 'sdach', klappe: 'sklappe' }[id];
      if (von) { // Haube, Dach und Klappe sieht man von der Seite nur als Streifen, darum zählt hier nur die Farbe
        if (weg(j, k)) return loch(c, von, id === 'haube' && !c.jeep ? `<path d="M${m.lv.x1 + 6} ${-m.spitz}H${m.d0 - 12}V-300H${m.lv.x1 + 6}Z" fill="#3a4246"/>` : '') + (id === 'klappe' ? hintereLampe(c, j) : '');
        if (!window.Lack || !Lack.anders(k, j)) return ''; const z = Lack.bild(k, j, c); return blech(c, von, z, '') + (id === 'klappe' ? hintereLampe(c, j) : '');
      }
      if (frei(c) && FREI.test(id)) { // Kotflügel und Stoßstangen stehen vor dem Auto. Sind sie ab, sieht man die Seitenwand
        const vorn = id === 'kotfl', stange = vorn ? 'karov.stoss' : 'karoh.stossh'; if (id === 'stoss') return weg(j, k) && !weg(j, 'karov.halter') ? halterbild() : ''; if (weg(j, k)) return /kotfl/.test(id) ? freiraum(c, id, col) : '';
        if (!/kotfl/.test(id) || !window.Lack || !Lack.anders(k, j)) return ''; const z = Lack.bild(k, j, c); return blech(c, id, z, z.auf) + (vorn ? vorderlicht(c, j) : hintereLampe(c, j)) + (weg(j, stange) ? '' : anbau(c, vorn ? 'stoss' : 'stossh'));
      }
      if (weg(j, k)) return id === 'tuer' ? tuerloch(c, col) : id === 'tuerh' ? tuerloch(c, col, 1) : loch(c, id, id === 'kotfl' ? innenKotfl(c, col) : id === 'stoss' ? vorne(c, col) : heck(c));
      if (!window.Lack || !Lack.anders(k, j)) return ''; const z = Lack.bild(k, j, c);
      return blech(c, id, z, z.auf) + (id === 'seite' ? (frei(c) ? '' : hintereLampe(c, j) + tankklappe(c, z.farbe)) : id === 'schweller' && frei(c) && !c.ente && !weg(j, 'karoh.tritt') ? anbau(c, 'tritt') : id === 'tuer' && !weg(j, 'karov.griff') ? griff(c, 1, col) : id === 'tuerh' && !weg(j, 'karoh.griffh') ? griff(c, 2, col) : id === 'stoss' ? nebel(c) : id === 'stossh' ? strahler(c) : '');
    }).join('');
  }
  window.Karo = { kunst,
    grundfarbe: (c, vorn) => { const q = ((sicht(c, vorn).ty - 6) / 4).toFixed(1); return `linear-gradient(#dfe4da ${q}%,#a9b0a9 ${q}%)`; },
    masse, sicht, blech, form, schwelle, LACKTEILE, masken, fleck, saeule, keder: (c, id) => { const S = sicht(c, id === 'kotfl' ? 1 : 0); return KFBOLZEN[id].map(([x, y]) => [S.tx + x * S.s, S.ty - y * S.s]); }, griffmulde: (c) => OBEN.klappe.griff(c), rostlinie, auflage, beiwerk, lackierbar, duro, fest: geschweisst,
    /** Angaben für CarArt.draw zu einem Auftrag oder Kunden */
    auto: (j, extra) => ({ farbe: j.farbe, ohneRad: ohneRad(j), ohne: ohne(j), auf: auflage(j, CARS[j.car]), ...extra }),
  };
})();
