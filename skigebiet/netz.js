/* Lifte, Pisten und die Leute darauf. Verbindungen ergeben sich allein aus der Lage:
   was näher als NAH beieinander liegt, hängt zusammen. */
const Netz = (() => {
  const B = Berg, NAH = 95, BREIT = 40, SCHRITT = 20, SEG = 3;   // SEG: Stützpunkte je Schneeabschnitt (60 m)

  /* pph Personen je Stunde, v Fahrt in m/s, wind Grenze in km/h, steil größte mittlere Steigung,
     kost Grundpreis und Preis je Meter Länge, tag Betriebskosten, alt Verschleiß je Tag in Prozent */
  const TYP = {
    teller: { name: 'Tellerlift', art: 'schlepp', pph: 720, v: 2.6, max: 750, steil: .5, wind: 90, grund: 14000, meter: 36, tag: 220, alt: 3.2, platz: 1, abstand: 20, komfort: 0 },
    schlepp: { name: 'Bügellift', art: 'schlepp', pph: 1200, v: 3, max: 1500, steil: .52, wind: 85, grund: 26000, meter: 62, tag: 380, alt: 3.4, platz: 2, abstand: 24, komfort: 0 },
    vierer: { name: '4er-Sessellift', art: 'sessel', pph: 2200, v: 2.4, max: 2100, steil: .9, wind: 60, grund: 60000, meter: 115, tag: 850, alt: 3.6, platz: 4, abstand: 42, komfort: 2 },
    sechser: { name: '6er-Sesselbahn mit Haube', art: 'sessel', pph: 3000, v: 5, max: 2900, steil: 1, wind: 65, grund: 190000, meter: 200, tag: 1500, alt: 4, platz: 6, abstand: 62, komfort: 5, kuppel: true },
    gondel: { name: '10er-Gondelbahn', art: 'gondel', pph: 3400, v: 6, max: 4200, steil: 1.1, wind: 70, grund: 320000, meter: 240, tag: 2200, alt: 4, platz: 10, abstand: 90, komfort: 7, kuppel: true },
  };
  const FARBE = { blau: { hex: '#1668c7', name: 'blau', st: 0 }, rot: { hex: '#d3222a', name: 'rot', st: 1 }, schwarz: { hex: '#1b1d22', name: 'schwarz', st: 2 } };

  const weg = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const imDorf = (p) => p.y < B.DORF + 60;

  // --- Pisten vermessen -----------------------------------------------------------------------------
  /** Gezeichnete Punkte in gleichmäßige, geglättete Stützpunkte verwandeln und das Gelände anpassen. */
  function vermesse(roh, rand = {}) {
    let p = roh.map((q) => ({ x: B.klemm(q.x, 20, B.W - 20), y: B.klemm(q.y, 20, B.D - 60) }));
    if (rand.a) p[0] = { ...rand.a };
    if (rand.b) p.push({ ...rand.b });
    const gleich = (p) => {
      const r = [p[0]]; let rest = SCHRITT;
      for (let i = 1; i < p.length; i++) {
        let a = p[i - 1]; let d = weg(a, p[i]);
        while (d >= rest) { const t = rest / d; a = { x: a.x + (p[i].x - a.x) * t, y: a.y + (p[i].y - a.y) * t }; r.push(a); d = weg(a, p[i]); rest = SCHRITT; }
        rest -= d;
      }
      if (r.length > 1 && weg(r[r.length - 1], p[p.length - 1]) < SCHRITT * .5) r.pop();
      r.push(p[p.length - 1]);
      return r;
    };
    if (p.length < 2) return null;
    p = gleich(p);
    for (let k = 0; k < 6; k++) p = p.map((q, i) => i && i < p.length - 1 ? { x: (p[i - 1].x + q.x * 2 + p[i + 1].x) / 4, y: (p[i - 1].y + q.y * 2 + p[i + 1].y) / 4 } : q);
    p = gleich(p);
    const n = p.length; if (n < 5) return null;
    const boden = p.map((q) => B.hoehe(q.x, q.y));
    // Geländekorrektur: von oben gesehen nie bergauf, danach geglättet
    let h = boden.slice(), aufwaerts = 0, tief = h[0];
    for (let i = 1; i < n; i++) { if (h[i] > tief) aufwaerts = Math.max(aufwaerts, h[i] - tief); tief = Math.min(tief, h[i]); }
    const von = boden.slice(), bis = boden.slice();
    for (let i = 1; i < n; i++) von[i] = Math.min(von[i], von[i - 1]);
    for (let i = n - 2; i >= 0; i--) bis[i] = Math.max(bis[i], bis[i + 1]);
    h = h.map((_, i) => (von[i] + bis[i]) / 2);
    for (let k = 0; k < 4; k++) h = h.map((q, i) => i && i < n - 1 ? (h[i - 1] + q * 2 + h[i + 1]) / 4 : q);
    let laenge = 0, erde = 0, wald = 0, fels = 0; const gef = [];
    for (let i = 1; i < n; i++) {
      const d = weg(p[i - 1], p[i]); laenge += d; gef.push((h[i - 1] - h[i]) / d);
      erde += Math.abs(h[i] - boden[i]) * d; if (B.waldAn(p[i].x, p[i].y)) wald += d; if (B.neigung(p[i].x, p[i].y) > .75) fels += d;
    }
    const mittel = gef.map((_, i) => { let s = 0, c = 0; for (let k = Math.max(0, i - 2); k <= Math.min(gef.length - 1, i + 2); k++) { s += gef[k]; c++; } return s / c; });
    const steil = mittel.slice().sort((a, b) => a - b)[Math.floor((mittel.length - 1) * .88)];
    const farbe = steil <= .255 ? 'blau' : steil <= .405 ? 'rot' : 'schwarz';
    // Lawinengefährdet: über der Waldgrenze liegt bergwärts ein Hang zwischen 30 und 45 Grad (58 bis 100 %)
    let law = 0;
    for (const q of p) for (const d of [40, 110, 180]) if (q.y + d < B.D - 30 && B.hoehe(q.x, q.y + d) > 1720 && !B.waldAn(q.x, q.y + d)) { const g = B.neigung(q.x, q.y + d); if (g > .56 && g < 1.05) { law++; break; } }
    const kosten = Math.round((3000 + laenge * 13 + erde * 9 + wald * 14 + fels * 45) / 100) * 100;
    return { p, h, gef: mittel, laenge, hm: h[0] - h[n - 1], steil, farbe, lawine: law / n, aufwaerts, erde, wald, fels, kosten };
  }

  const nummer = { blau: ['Hasenhügel', 'Familienabfahrt', 'Sonnenhang', 'Kuhalm', 'Schneiderspur', 'Zirbenweg', 'Bummelzug', 'Milchkannenweg', 'Morgenrunde'], rot: ['Gamssprung', 'Waldschneise', 'Schusterschuss', 'Muldenritt', 'Jagersteig', 'Hüttenrennen', 'Dachsbau', 'Kreuzschwung'], schwarz: ['Höllentobel', 'Direttissima', 'Kaiserschuss', 'Kniebrecher', 'Teufelsrinne', 'Nordwand'] };
  function neuePiste(m, S) {
    const nr = S.pisten.reduce((a, p) => Math.max(a, p.nr), 0) + 1, frei = nummer[m.farbe].filter((n) => !S.pisten.some((p) => p.name === n));
    const r = (v) => Math.round(v * 10) / 10;
    return richte({ id: 'p' + S.lauf++, nr, name: frei[0] || 'Piste ' + nr, pts: m.p.map((q, i) => [r(q.x), r(q.y), r(m.h[i])]), farbe: m.farbe, steil: m.steil, laenge: Math.round(m.laenge), hm: Math.round(m.hm), lawine: m.lawine, offen: false, kanonen: 0, seg: null, plan: { walze: 'abend', schnei: false, mix: 1 } }, S);
  }
  /** Abgeleitete Größen, die nicht gespeichert werden. */
  function richte(p, S) {
    const P = p.pts.map(([x, y, h]) => ({ x, y, h })), s = [0];
    for (let i = 1; i < P.length; i++) s.push(s[i - 1] + weg(P[i - 1], P[i]));
    const g = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = weg(a, b) || 1; return { nx: -(b.y - a.y) / d, ny: (b.x - a.x) / d, gef: (a.h - b.h) / d }; });
    const n = Math.ceil((P.length - 1) / SEG);
    if (!p.seg) p.seg = Array.from({ length: n }, (_, i) => ({ t: Betrieb.naturBei(P[Math.min(P.length - 1, i * SEG + 1)].h, S), q: .35, e: 0 }));
    Object.defineProperty(p, 'r', { value: { P, s, g, L: s[s.length - 1], hs: p.seg.map((_, i) => P[Math.min(P.length - 1, i * SEG + 1)].h), unfall: null, voll: 0, ab: [], ende: [], dorf: false }, writable: true, configurable: true, enumerable: false });
    return p;
  }
  function stelle(p, s, quer = 0) {
    const r = p.r; let i = B.klemm(s / SCHRITT | 0, 0, r.P.length - 2);
    while (i > 0 && r.s[i] > s) i--; while (i < r.P.length - 2 && r.s[i + 1] < s) i++;
    const a = r.P[i], b = r.P[i + 1], t = B.klemm((s - r.s[i]) / (r.s[i + 1] - r.s[i]), 0, 1), g = r.g[i], k = r.g[i + 1];
    return { x: a.x + (b.x - a.x) * t + B.mix(g.nx, k.nx, t) * quer, y: a.y + (b.y - a.y) * t + B.mix(g.ny, k.ny, t) * quer, h: a.h + (b.h - a.h) * t, i, gef: g.gef };
  }
  const segAn = (p, s) => p.seg[B.klemm(s / (SCHRITT * SEG) | 0, 0, p.seg.length - 1)];
  function naechster(p, q) {                         // nächste Stelle der Piste zu einem Punkt
    let best = { d: 1e9, s: 0 };
    p.r.P.forEach((a, i) => { const d = weg(a, q); if (d < best.d) best = { d, s: p.r.s[i] }; });
    return best;
  }

  // --- Lifte -----------------------------------------------------------------------------------------
  function liftMass(typ, a, b) {
    const T = TYP[typ], ha = B.hoehe(a.x, a.y), hb = B.hoehe(b.x, b.y), quer = weg(a, b), hm = hb - ha, laenge = Math.hypot(quer, hm);
    let wald = 0, max = 0; const n = Math.max(2, Math.round(quer / 20)); let vor = ha;
    for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n, h = B.hoehe(x, y); if (B.waldAn(x, y)) wald += quer / n; max = Math.max(max, (h - vor) / (quer / n)); vor = h; }
    const kosten = Math.round((T.grund + laenge * T.meter + wald * 12) / 1000) * 1000;
    let nein = null;
    if (hm < 25) nein = 'Die Bergstation muss höher liegen als die Talstation.';
    else if (laenge < 150) nein = 'Zu kurz, mindestens 150 m.';
    else if (laenge > T.max) nein = `Zu lang: ein ${T.name} schafft höchstens ${T.max} m.`;
    else if (hm / quer > T.steil || (T.art === 'schlepp' && max > .8)) nein = T.art === 'schlepp' ? 'Zu steil für einen Schlepplift, die Leute fallen aus der Spur.' : 'Zu steil für diese Bahn.';
    return { ha, hb, quer, hm, laenge, wald, kosten, nein, zeit: laenge / T.v, stuetzen: Math.max(2, Math.round(laenge / (T.art === 'schlepp' ? 95 : 130))) };
  }
  const liftnamen = ['Hasenlift', 'Almbahn', 'Kaiserbahn', 'Zirbenlift', 'Gamsbahn', 'Sonnenlift', 'Jochbahn', 'Gratlift', 'Adlerbahn', 'Firnlift', 'Dachsteigbahn', 'Murmelbahn', 'Kogelbahn', 'Wildererlift'];
  function neuerLift(typ, a, b, S, zusatz = {}) {
    const name = liftnamen.find((n) => !S.lifte.some((l) => l.name === n)) || 'Lift ' + (S.lifte.length + 1), m = liftMass(typ, a, b);
    return richteLift({ id: 'l' + S.lauf++, typ, name, a: { x: Math.round(a.x), y: Math.round(a.y) }, b: { x: Math.round(b.x), y: Math.round(b.y) }, wert: m.kosten, zustand: 100, offen: true, ...zusatz });
  }
  function richteLift(l) {
    const T = TYP[l.typ], m = liftMass(l.typ, l.a, l.b), n = m.stuetzen, H = T.art === 'schlepp' ? 11 : T.art === 'gondel' ? 21 : 17, st = [];
    for (let i = 0; i <= n + 1; i++) { const t = i / (n + 1), x = l.a.x + (l.b.x - l.a.x) * t, y = l.a.y + (l.b.y - l.a.y) * t; st.push({ x, y, t, h: B.hoehe(x, y), auf: i && i <= n ? H : H * .55 }); }
    // Seil darf nirgends in den Boden: zu niedrige Stützen werden höher
    for (let k = 0; k < 3; k++) for (let i = 1; i < st.length; i++) for (let u = .25; u < 1; u += .25) { const a = st[i - 1], b = st[i], h = B.hoehe(B.mix(a.x, b.x, u), B.mix(a.y, b.y, u)), s = B.mix(a.h + a.auf, b.h + b.auf, u); if (s < h + 6) { const d = h + 6 - s; if (i > 1) a.auf += d; if (i < st.length - 1) b.auf += d; } }
    Object.defineProperty(l, 'r', { value: { T, ...m, st, warte: [], lauf: 0, takt: 0, steht: null, nutzen: [0, 0, 0], oben: { lifte: [], pisten: [] }, leer: 0, befoerdert: 0 }, writable: true, configurable: true, enumerable: false });
    return l;
  }
  function seil(l, t) {                              // Punkt am Seil mit etwas Durchhang
    const st = l.r.st, n = st.length - 1, i = B.klemm(t * n | 0, 0, n - 1), u = t * n - i, a = st[i], b = st[i + 1];
    return { x: B.mix(a.x, b.x, u), y: B.mix(a.y, b.y, u), h: B.mix(a.h + a.auf, b.h + b.auf, u) - (l.r.T.art === 'schlepp' ? 2 : 6) * u * (1 - u) };
  }

  // --- Verbindungen --------------------------------------------------------------------------------------
  function vernetze(S) {
    for (const p of S.pisten) {
      const r = p.r, E = r.P[r.P.length - 1]; r.ab = []; r.ende = []; r.dorf = imDorf(E);
      for (const l of S.lifte) {
        const n = naechster(p, l.a);
        if (n.d < NAH) (n.s > r.L - 50 ? r.ende : r.ab).push({ s: n.s, lift: l });
        else if (r.dorf && imDorf(l.a)) r.ende.push({ lift: l });
      }
      for (const q of S.pisten) if (q !== p) {
        const a = naechster(p, q.r.P[0]);              // q zweigt von p ab
        if (a.d < NAH * .6 && a.s > 60 && a.s < r.L - 60) r.ab.push({ s: a.s, piste: q, ein: 0 });
        const e = naechster(q, E);                     // p mündet in q
        if (e.d < NAH * .75 && e.s < q.r.L - 60) r.ende.push({ piste: q, ein: e.s });
      }
      r.ab.sort((a, b) => a.s - b.s);
    }
    for (const l of S.lifte) {
      const o = l.r.oben = { lifte: [], pisten: [] };
      for (const m of S.lifte) if (m !== l && weg(m.a, l.b) < NAH) o.lifte.push(m);
      for (const p of S.pisten) { const a = weg(p.r.P[0], l.b), n = naechster(p, l.b); if (a < NAH) o.pisten.push({ piste: p, ein: 0 }); else if (n.d < NAH * .75 && n.s < p.r.L - 80) o.pisten.push({ piste: p, ein: n.s }); }
    }
    for (const h of S.huetten) h.r = { x: h.x, y: h.y };
    // zurück ins Dorf: rückwärts durchs Netz
    for (const p of S.pisten) p.r.heim = p.r.dorf;
    for (let k = 0; k < 12; k++) for (const p of S.pisten) if (!p.r.heim) p.r.heim = p.r.ende.some((e) => e.piste ? e.piste.r.heim : e.lift.r.oben.pisten.some((o) => o.piste.r.heim));
  }
  /** Alles, wohin man vom Dorf aus mit offenen Liften und Pisten kommt. */
  function erreichbar(S) {
    const da = new Set(), offen = S.lifte.filter((l) => l.offen && imDorf(l.a));
    const nimm = (o) => { const x = o.lift || o.piste || o; if (x.offen && !da.has(x) && !offen.includes(x)) offen.push(x); };
    while (offen.length) { const x = offen.pop(); da.add(x); if (x.typ) { x.r.oben.pisten.forEach(nimm); x.r.oben.lifte.forEach(nimm); } else { x.r.ab.forEach(nimm); x.r.ende.forEach(nimm); } }
    return da;
  }
  /** Wo eine neue Piste beginnen oder enden, ein Lift stehen darf. */
  function fang(q, zweck, S) {
    let best = null;
    const nimm = (d, o) => { if (d < NAH && (!best || d < best.d)) best = { d, ...o }; };
    if (zweck === 'start') for (const l of S.lifte) nimm(weg(l.b, q) * .7, { x: l.b.x, y: l.b.y, was: l.name });
    if (zweck === 'ende') for (const l of S.lifte) nimm(weg(l.a, q) * .7, { x: l.a.x, y: l.a.y, was: l.name });
    if (zweck === 'tal') for (const l of S.lifte) nimm(weg(l.b, q), { x: q.x, y: q.y, was: l.name });
    for (const p of S.pisten) { const n = naechster(p, q), s = stelle(p, n.s); if (zweck === 'tal') nimm(n.d, { x: q.x, y: q.y, was: 'Piste ' + p.nr }); else nimm(n.d + 12, { x: s.x, y: s.y, was: 'Piste ' + p.nr }); }
    if (!best && imDorf(q) && zweck !== 'start') best = { d: 0, x: q.x, y: q.y, was: 'Dorf' };
    return best;
  }

  // --- Leute --------------------------------------------------------------------------------------------
  let leute = [], je = 1;                            // je: so viele Gäste steckt hinter einer Figur
  const KOENNEN = [[1, .1, .01], [.5, 1, .22], [.16, .8, 1]];
  const JACKEN = ['#e5383b', '#2b6cff', '#ffb703', '#7a3cff', '#0aa678', '#ff6b9e', '#f77f00', '#15aabf'];
  const zeigt = (p, S) => p.offen && !p.r.unfall?.sperrt;
  function reiz(p, k, S, a) {
    if (!zeigt(p, S)) return 0;
    const q = p.r.guete ?? .7, voll = B.klemm(1.25 - p.r.voll * 1.6, .25, 1);
    return KOENNEN[k][FARBE[p.farbe].st] * (.25 + .75 * q) * voll * (a && a.war[p.id] ? 1 / (1 + a.war[p.id] * .5) : 1.3);
  }
  const faehrt = (l) => l.offen && !l.r.steht;
  function nutzen(S) {
    for (const p of S.pisten) { let q = 0; for (const s of p.seg) q += B.klemm(s.q, 0, 1) * (1 - s.e * .7) * (s.t < 12 ? .3 : 1); p.r.guete = q / p.seg.length; }
    const zahl = new Map(); for (const a of leute) if (a.piste) zahl.set(a.piste, (zahl.get(a.piste) || 0) + je);
    for (const p of S.pisten) p.r.voll = (zahl.get(p) || 0) / (p.r.L * .16);
    for (const l of S.lifte) for (let k = 0; k < 3; k++) l.r.nutzen[k] = Math.max(0, ...l.r.oben.pisten.map((o) => reiz(o.piste, k, S)));
    for (const l of S.lifte) for (let k = 0; k < 3; k++) for (const m of l.r.oben.lifte) if (faehrt(m)) l.r.nutzen[k] = Math.max(l.r.nutzen[k], m.r.nutzen[k] * .85);
  }
  const schlange = (l) => (l.r.warte.length * je) / (l.r.T.pph * l.r.tempo / 60);   // Minuten
  function losen(liste) { let s = 0; for (const o of liste) s += o.g; if (s <= 0) return null; let z = Math.random() * s; for (const o of liste) if ((z -= o.g) <= 0) return o; return liste[liste.length - 1]; }

  function waehle(a, S, liste) {                      // liste: [{lift}|{piste,ein}]
    const w = [];
    for (const o of liste) {
      if (o.lift) { if (faehrt(o.lift) && o.lift.r.nutzen[a.k] > 0) w.push({ ...o, g: o.lift.r.nutzen[a.k] * (1 + o.lift.r.T.komfort * .06) / (1 + Math.pow(schlange(o.lift) / 5, 1.6)) }); }
      else if (zeigt(o.piste, S)) w.push({ ...o, g: reiz(o.piste, a.k, S, a) + .001 });
    }
    return losen(w);
  }
  function anstellen(a, l) { a.zust = 'warte'; a.lift = l; a.piste = null; a.seit = 0; l.r.warte.push(a); }
  function aufPiste(a, p, s) {
    a.zust = 'piste'; a.piste = p; a.lift = null; a.s = s; a.nab = p.r.ab.findIndex((o) => o.s > s + 20); a.q = (Math.random() - .5) * 26; a.ph = Math.random() * 6;
    a.war[p.id] = (a.war[p.id] || 0) + 1; a.fahrten++;
  }
  /** Laune ändern. grund sammelt, was die Leute am Abend erzählen. */
  let stimmen = {};
  const froh = (a, d, grund) => { a.laune = B.klemm(a.laune + d, 0, 100); if (grund) stimmen[grund] = (stimmen[grund] || 0) + d * je; };
  function neuerGast(S) {
    const z = Math.random(), a = { k: z < .45 ? 0 : z < .85 ? 1 : 2, laune: 62, war: {}, fahrten: 0, seit: 0, zust: 'dorf', jacke: JACKEN[Math.random() * JACKEN.length | 0], anf: Math.random(), tempo: .85 + Math.random() * .35, heim: 14.2 * 60 + Math.random() * 130, hunger: 11.5 * 60 + Math.random() * 120 };
    if (S.skischule && a.k === 0) a.laune += 6;
    leute.push(a); return a;
  }
  function heim(a, S) { a.zust = 'weg'; if (a.fahrten) froh(a, B.klemm((a.fahrten - 3) * 4, -12, 14)); else a.laune = Math.min(a.laune, 12); S.heute.fertig += je; S.heute.laune += a.laune * je; }

  /** dt: Fahrsekunden, min: Uhrzeit in Minuten, dmin: vergangene Minuten */
  function schritt(S, dt, min, dmin, melde) {
    const M = Betrieb.wetterJetzt(S);
    for (const l of S.lifte) {
      const r = l.r, T = r.T; r.tempo = faehrt(l) ? (l.langsam ? .7 : 1) : 0;
      if (!r.tempo) continue;
      r.lauf += T.v * r.tempo * dt; r.takt += T.pph / 3600 * r.tempo * dt / je;
      while (r.takt >= 1) { r.takt--; const a = r.warte.shift(); if (!a) { r.takt = 0; break; } a.zust = 'lift'; a.t = 0; a.sitz = Math.random(); r.befoerdert += je; S.heute.fahrten += je; S.heute.warte += je * a.seit / 60; if (a.seit > 480) froh(a, -Math.min(32, (a.seit - 480) / 42), 'schlange'); else froh(a, 1.5); }
    }
    for (const a of leute) {
      if (a.zust === 'warte') {
        a.seit += dt; if (!faehrt(a.lift)) froh(a, -dt * .02, 'steht');
        if (a.seit > (faehrt(a.lift) ? 1500 : 500) || !a.lift.offen) {       // Geduld zu Ende
          a.lift.r.warte.splice(a.lift.r.warte.indexOf(a), 1); froh(a, -10);
          const o = imDorf(a.lift.a) ? waehle(a, S, S.lifte.filter((l) => l !== a.lift && imDorf(l.a)).map((lift) => ({ lift }))) : null;
          if (o) anstellen(a, o.lift); else heim(a, S);
        }
      } else if (a.zust === 'lift') {
        const l = a.lift, r = l.r;
        if (!r.tempo) { froh(a, -dt * (r.steht?.art === 'panne' ? .035 : .02), 'steht'); continue; }
        a.t += r.T.v * r.tempo * dt / r.laenge;
        if (M.temp < -8 && r.T.art !== 'gondel') froh(a, -dt * (r.T.komfort > 4 ? .002 : .008), 'kalt');
        if (a.t >= 1) {
          froh(a, r.T.komfort * .35, r.T.komfort > 4 ? 'bequem' : null);
          if (min > a.heim) { const h = r.oben.pisten.filter((o) => o.piste.r.heim && zeigt(o.piste, S)), o = waehle(a, S, h); if (o) aufPiste(a, o.piste, o.ein); else heim(a, S); continue; }
          const o = waehle(a, S, [...r.oben.pisten, ...r.oben.lifte.map((lift) => ({ lift }))]);
          if (!o) { S.heute.gestrandet += je; froh(a, -30, 'weiter'); heim(a, S); } else if (o.lift) anstellen(a, o.lift); else aufPiste(a, o.piste, o.ein);
        }
      } else if (a.zust === 'piste') {
        const p = a.piste, r = p.r, g = segAn(p, a.s), gef = r.g[B.klemm(a.s / SCHRITT | 0, 0, r.g.length - 1)].gef;
        const v = (5 + a.k * 2.6 + B.klemm(gef, 0, .6) * 9) * a.tempo * (.55 + .45 * g.q) * (r.unfall && Math.abs(r.unfall.s - a.s) < 80 ? .4 : 1);
        a.s += v * dt; a.ph += v * dt * .045;
        g.t -= je * v * dt * 3e-5 * (1 + gef) * (g.w ? 1.6 : 1); g.q = Math.max(0, g.q - je * v * dt * 3.6e-6 * (g.w ? 1.7 : 1));
        // Unfälle: schlechte Piste, Gedränge und zu schwere Pisten
        const wild = (1 + (1 - g.q) * 3 + g.e * 5 + (g.t < 10 ? 4 : 0) + Math.max(0, r.voll - .5) * 4) * (FARBE[p.farbe].st > a.k ? 4 : 1);
        if (!r.unfall && Math.random() < wild * Math.sqrt(je) * v * dt * 6e-8) melde('unfall', { p, s: a.s });
        while (a.nab >= 0 && a.nab < r.ab.length && r.ab[a.nab].s <= a.s) {
          const o = r.ab[a.nab++];
          if (o.lift) { if (min < a.heim && faehrt(o.lift) && Math.random() < .5 * B.klemm(o.lift.r.nutzen[a.k] / (.2 + reiz(p, a.k, S)), 0, 1)) { fertig(a, p, S); anstellen(a, o.lift); break; } }
          else if (reiz(o.piste, a.k, S, a) > .1 && Math.random() < .45 && (min < a.heim || o.piste.r.heim)) { fertig(a, p, S); aufPiste(a, o.piste, o.ein); break; }
        }
        if (a.piste === p && a.s >= r.L) {
          fertig(a, p, S);
          if (min > a.heim) { const o = r.ende.filter((o) => o.piste && o.piste.r.heim && zeigt(o.piste, S)); if (r.dorf || !o.length) heim(a, S); else aufPiste(a, o[0].piste, o[0].ein); continue; }
          let liste = r.ende; if (r.dorf) liste = [...liste, ...S.lifte.filter((l) => imDorf(l.a) && !liste.some((o) => o.lift === l)).map((lift) => ({ lift }))];
          const o = waehle(a, S, liste);
          if (!o) { if (liste.some((o) => o.lift && o.lift.offen && o.lift.r.steht)) { const l = liste.find((o) => o.lift && o.lift.offen && o.lift.r.steht).lift; anstellen(a, l); } else { if (!r.dorf) { S.heute.gestrandet += je; froh(a, -30, 'weiter'); } heim(a, S); } }
          else if (o.lift) anstellen(a, o.lift); else aufPiste(a, o.piste, o.ein);
        }
      }
    }
    leute = leute.filter((a) => a.zust !== 'weg');
  }
  function fertig(a, p, S) {
    const st = FARBE[p.farbe].st, q = p.r.guete;
    froh(a, (q - .42) * 10, q > .8 ? 'gewalzt' : q < .42 ? 'buckel' : null);
    froh(a, a.war[p.id] === 1 ? 4 : a.war[p.id] > 4 ? -2.5 : 0, a.war[p.id] > 4 ? 'fad' : a.war[p.id] === 1 && a.fahrten > 2 ? 'neu' : null);
    froh(a, st > a.k ? (S.skischule && !a.k ? -3 : -7) : st === a.k ? 2 : 0, st > a.k ? 'schwer' : null);
    if (p.r.voll > .6) froh(a, (.6 - p.r.voll) * 8, 'voll');
    const m = min5(S); if (m > a.hunger && !a.satt) { for (const h of S.huetten) if (h.piste === p.id) { a.satt = true; const e = 7 + Math.random() * 9; S.heute.huette += je * e; froh(a, 7, 'huette'); break; } }
  }
  const min5 = (S) => S.zeit;

  return {
    TYP, FARBE, NAH, BREIT, SCHRITT, SEG, vermesse, neuePiste, richte, stelle, segAn, naechster, liftMass, neuerLift, richteLift, seil, vernetze, erreichbar, fang, imDorf, weg,
    schritt, nutzen, waehle, neuerGast, anstellen, heim, schlange, faehrt,
    get leute() { return leute; }, set leute(v) { leute = v; }, get stimmen() { return stimmen; }, set stimmen(v) { stimmen = v; }, get je() { return je; }, set je(v) { je = v; },
  };
})();
