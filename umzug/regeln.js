/* Sofa so gut: Physik und Regeln, ohne Oberfläche (läuft auch in Node).
   Alles von oben gesehen, die Karte ist 360 × 450 groß: oben die Wohnung, unten der Umzugswagen.
   Möbel sind starre Körper ohne Schwung. Wer dran ist, zieht an einem Griff, der Rest ergibt sich:
   In winzigen Schritten wird der Griff bewegt, dann werden Überschneidungen weggeschoben. Bleibt eine übrig, gilt der Schritt nicht. */
(() => {
  const B = 360, H = 450, WAND = 8, LADE_OBEN = 361, LADE_UNTEN = 446;
  const rect = (w, h, x = 0, y = 0) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  const rund = (r, n = 10) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const ecken = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const lang = (w, h) => [...ecken(w, h), [0, -h / 2], [0, h / 2]];

  /* teile: konvexe Vielecke. griffe: wo man anpacken kann. puste: wie weit man in einem Zug kommt. heikel: jede Schramme kostet das Dreifache */
  const MOEBEL = {
    kiste: { name: 'Umzugskiste', der: 'die Kiste', teile: [rect(28, 28)], griffe: ecken(28, 28), puste: 230 },
    sessel: { name: 'Ohrensessel', der: 'den Sessel', teile: [rect(42, 40)], griffe: ecken(42, 40), puste: 190 },
    tisch: { name: 'Runder Tisch', der: 'den Tisch', teile: [rund(23)], griffe: [[0, -23], [23, 0], [0, 23], [-23, 0]], puste: 200 },
    palme: { name: 'Yuccapalme', der: 'die Palme', teile: [rund(17)], griffe: [[0, -17], [17, 0], [0, 17], [-17, 0]], puste: 220 },
    matratze: { name: 'Matratze', der: 'die Matratze', teile: [rect(74, 44)], griffe: lang(74, 44), puste: 190 },
    sofa: { name: 'Sofa', der: 'das Sofa', teile: [rect(88, 38)], griffe: lang(88, 38), puste: 165 },
    bett: { name: 'Doppelbett', der: 'das Bett', teile: [rect(80, 54)], griffe: lang(80, 54), puste: 155 },
    regal: { name: 'Bücherregal', der: 'das Regal', teile: [rect(72, 24)], griffe: lang(72, 24), puste: 180 },
    waschi: { name: 'Waschmaschine', der: 'die Waschmaschine', teile: [rect(34, 34)], griffe: ecken(34, 34), puste: 120 },
    wanne: { name: 'Badewanne', der: 'die Wanne', teile: [[[-38, -11], [-30, -18], [30, -18], [38, -11], [38, 11], [30, 18], [-30, 18], [-38, 11]]], griffe: lang(72, 34), puste: 140 },
    eckbank: { name: 'Omas Eckbank', der: 'die Eckbank', teile: [rect(80, 24, 0, -19), rect(24, 40, -28, 13)], griffe: [[-40, -31], [40, -31], [40, -7], [-16, 33], [-40, 33], [0, -31]], puste: 165 },
    giraffe: { name: 'Plüschgiraffe', der: 'die Giraffe', teile: [rect(42, 32, -28, 0), rect(52, 13, 19, -7), rect(16, 22, 50, -4)], griffe: [[-49, -16], [-49, 16], [-8, 16], [16, -13], [58, -15], [58, 7]], puste: 200 },
    aqua: { name: 'Aquarium', der: 'das Aquarium', teile: [rect(58, 28)], griffe: lang(58, 28), puste: 150, heikel: true },
    fluegel: { name: 'Konzertflügel', der: 'den Flügel', teile: [[[-31, -29], [3, -29], [12, -20], [18, -4], [31, 7], [31, 29], [-31, 29]]], griffe: [[-31, -29], [3, -29], [31, 7], [31, 29], [0, 29], [-31, 29]], puste: 120 },
    kanu: { name: 'Kanu', der: 'das Kanu', teile: [[[-58, 0], [-36, -11], [36, -11], [58, 0], [36, 11], [-36, 11]]], griffe: [[-54, 0], [54, 0], [-20, -11], [20, -11], [20, 11], [-20, 11]], puste: 200 },
  };
  for (const m of Object.values(MOEBEL)) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, r = 0;
    m.teile.flat().forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); r = Math.max(r, Math.hypot(x, y)); });
    m.w = x1 - x0; m.h = y1 - y0; m.r = r; m.im = 1; m.ii = 12 / (0.85 * (m.w * m.w + m.h * m.h));
  }

  const PREIS = { schramme: 10, heikel: 30, vase: 40, kater: 15 };
  const STUFEN = {
    leicht: { name: 'Gemütlich', text: 'Viel Zeit bis zum Feierabend.', zuege: 1.4 },
    normal: { name: 'Zackig', text: 'So ist es gedacht.', zuege: 1 },
    schwer: { name: 'Im Stress', text: 'Der Wagen muss um vier zurück sein.', zuege: 0.7 },
  };
  const WERK = {
    decke: { name: 'Decke', text: 'In diesem Zug gibt es keine Schrammen.' },
    rolle: { name: 'Rollbrett', text: 'In diesem Zug kommt ihr doppelt so weit.' },
    zurueck: { name: 'Nochmal!', text: 'Der letzte Zug ist nie passiert.' },
  };

  /* waende: Mittellinien, 8 dick. boden: Zimmer. lade: [links, rechts] der Ladefläche. stuecke: [art, x, y, Grad, dann ein Platz im Wagen: x, y, Grad],
     in einer Reihenfolge, die sicher geht (nur für den Test). flott: übrige Züge für den dritten Stern. */
  const AUSSEN = (a, b) => [[10, 10, 350, 10], [10, 10, 10, 330], [350, 10, 350, 330], [10, 330, a, 330], [b, 330, 350, 330]];
  const WOHNUNGEN = [
    { id: 'bude', name: 'Die erste Bude', text: 'Alles raus und in den Wagen. Mehr als eine Matratze ist es eh nicht.', zuege: 20, kaution: 200,
      boden: [[10, 10, 340, 160, 'diele'], [10, 170, 340, 160, 'fliese']], waende: [...AUSSEN(146, 214), [10, 170, 146, 170], [214, 170, 350, 170]], lade: [105, 255],
      stuecke: [['kiste', 280, 250, 20, 240, 431, 270], ['kiste', 250, 60, 8, 120, 431, 90], ['kiste', 300, 110, -12, 197, 431, 180], ['matratze', 80, 70, 0, 143, 385, 180], ['sessel', 80, 255, 90, 233, 383, 180]] },
    { id: 'eck', name: 'Sofa ums Eck', text: 'Das Sofa kam da rein. Irgendwie. Also muss es auch wieder raus.', neu: ['halten'], zuege: 25, kaution: 200,
      boden: [[90, 10, 260, 170, 'diele'], [90, 180, 260, 150, 'teppich'], [10, 10, 80, 320, 'fliese']], waende: [...AUSSEN(20, 82), [90, 10, 90, 62], [90, 134, 90, 218], [90, 290, 90, 330], [90, 180, 350, 180]], lade: [18, 182],
      stuecke: [['sofa', 220, 50, 0, 137, 426, 0], ['tisch', 180, 120, 0, 68, 422, 180], ['regal', 300, 130, 90, 31, 401, 270], ['sessel', 220, 270, 0, 114, 383, 0]] },
    { id: 'porzellan', name: 'Omas Porzellan', text: 'Oma zieht um. Ihre Vasen holt sie selber. Heil, hat sie gesagt.', neu: ['vase'], zuege: 30, kaution: 300,
      boden: [[10, 10, 170, 132, 'teppich'], [180, 10, 170, 132, 'diele'], [10, 142, 340, 76, 'fliese'], [10, 218, 190, 112, 'rosa'], [200, 218, 150, 112, 'fliese']],
      waende: [...AUSSEN(230, 306), [180, 10, 180, 142], [10, 142, 54, 142], [134, 142, 232, 142], [300, 142, 350, 142], [10, 218, 236, 218], [308, 218, 350, 218], [200, 218, 200, 240], [200, 306, 200, 330]], lade: [148, 346],
      vasen: [[24, 156], [60, 206], [336, 156], [186, 317], [213, 317], [337, 317], [337, 232], [194, 128]],
      stuecke: [['sofa', 262, 45, 0, 276, 426, 0], ['bett', 90, 60, 0, 189, 392, 0], ['sessel', 100, 275, 0, 253, 383, 0], ['kiste', 320, 100, 15, 291, 377, 90], ['kiste', 40, 290, 0, 322, 377, 180]] },
    { id: 'nass', name: 'Frisch gewischt', text: 'Die Hausmeisterin war gerade da. Und sie steht noch hinter der Tür.', neu: ['nass'], zuege: 28, kaution: 220,
      boden: [[10, 10, 120, 166, 'diele'], [130, 10, 220, 90, 'rosa'], [130, 100, 220, 230, 'fliese'], [10, 176, 120, 154, 'teppich']],
      waende: [...AUSSEN(206, 274), [130, 10, 130, 108], [130, 100, 220, 100], [290, 100, 350, 100], [130, 176, 130, 206], [130, 274, 130, 330], [10, 176, 130, 176]], lade: [140, 336],
      nass: [[140, 112, 200, 200]],
      stuecke: [['regal', 250, 35, 0, 287, 433, 0], ['wanne', 60, 290, 0, 179, 427, 180], ['matratze', 50, 60, 90, 298, 385, 0], ['waschi', 320, 70, 0, 158, 380, 180], ['kiste', 45, 200, 0, 234, 377, 270]] },
    { id: 'kater', name: 'Kater Karlo', text: 'Karlo zieht nicht um. Karlo hat das so entschieden.', neu: ['kater'], zuege: 28, kaution: 220,
      boden: [[10, 10, 180, 150, 'teppich'], [190, 10, 160, 200, 'diele'], [10, 160, 180, 170, 'fliese'], [190, 210, 160, 120, 'fliese']],
      waende: [...AUSSEN(64, 132), [190, 10, 190, 160], [10, 160, 60, 160], [128, 160, 190, 160], [190, 160, 190, 226], [190, 294, 190, 330], [190, 210, 234, 210], [302, 210, 350, 210]], lade: [18, 216],
      kater: [[95, 160], [98, 330], [190, 260], [268, 210], [98, 245], [300, 270]],
      stuecke: [['sofa', 80, 40, 0, 88, 426, 0], ['bett', 260, 60, 0, 175, 418, 180], ['sessel', 60, 110, 0, 111, 383, 0], ['palme', 300, 150, 0, 70, 379, 270]] },
    { id: 'eckbank', name: 'Omas Eckbank', text: 'Omas Eckbank ist da nie hineingetragen worden. Das Haus wurde drumherum gebaut.', neu: ['eckbank'], zuege: 26, kaution: 240,
      boden: [[10, 10, 200, 140, 'diele'], [210, 10, 140, 200, 'fliese'], [10, 150, 200, 180, 'teppich'], [210, 210, 140, 120, 'fliese']],
      waende: [...AUSSEN(246, 318), [210, 10, 210, 46], [210, 122, 210, 206], [210, 282, 210, 330], [10, 150, 210, 150]], lade: [150, 346],
      vasen: [[336, 24], [224, 160]],
      stuecke: [['kiste', 170, 110, 10, 261, 426, 90], ['regal', 100, 170, 0, 333, 401, 90], ['eckbank', 80, 70, 0, 191, 398, 180], ['kiste', 170, 215, 0, 261, 393, 90], ['sessel', 90, 270, 0, 298, 384, 270]] },
    { id: 'altbau', name: 'Schiefer Altbau', text: 'Charmanter Altbau. Man sagt auch: Legt keine Murmel auf den Boden.', neu: ['gefaelle'], zuege: 30, kaution: 260,
      boden: [[10, 10, 130, 150, 'teppich'], [140, 10, 210, 150, 'diele'], [10, 160, 340, 80, 'diele'], [10, 240, 170, 90, 'rosa'], [180, 240, 170, 90, 'fliese']],
      waende: [...AUSSEN(226, 302), [140, 10, 140, 160], [10, 160, 34, 160], [114, 160, 210, 160], [278, 160, 350, 160], [10, 240, 226, 240], [302, 240, 350, 240], [180, 240, 180, 254], [180, 318, 180, 330]], lade: [146, 346],
      gefaelle: [{ x: 14, y: 164, w: 332, h: 72, dx: -20, dy: 0 }],
      stuecke: [['palme', 170, 130, 0, 329, 425, 180], ['waschi', 60, 290, 0, 293, 425, 90], ['kiste', 320, 120, 10, 244, 422, 90], ['bett', 75, 55, 90, 187, 392, 180], ['sofa', 250, 40, 0, 274, 382, 180]] },
    { id: 'nachbar', name: 'Herr Grantl', text: 'Herr Grantl von nebenan macht die Tür zu. Dann auf. Dann zu. Es zieht nämlich.', neu: ['tuer'], zuege: 28, kaution: 240,
      boden: [[10, 10, 340, 120, 'diele'], [10, 130, 150, 200, 'rosa'], [160, 130, 190, 200, 'fliese']],
      waende: [...AUSSEN(196, 264), [10, 130, 192, 130], [264, 130, 350, 130], [160, 130, 160, 206], [160, 278, 160, 330]], lade: [126, 342],
      tueren: [{ x: 228, y: 130, w: 64, h: 6, auf: 3, zu: 2 }], vasen: [[336, 316], [336, 146]],
      stuecke: [['kanu', 180, 100, 0, 224, 434, 180], ['wanne', 80, 290, 0, 145, 405, 90], ['kiste', 60, 180, 10, 327, 430, 270], ['tisch', 300, 60, 0, 209, 386, 180], ['giraffe', 90, 40, 0, 283, 379, 0]] },
    { id: 'aqua', name: 'Achtung, Fische!', text: 'Im Aquarium wohnt Günther. Günther wird schnell schlecht.', neu: ['aqua'], zuege: 30, kaution: 320,
      boden: [[10, 10, 120, 180, 'fliese'], [130, 10, 220, 110, 'teppich'], [130, 120, 220, 70, 'diele'], [10, 190, 210, 140, 'diele'], [220, 190, 130, 140, 'rosa']],
      waende: [...AUSSEN(86, 154), [130, 10, 130, 120], [130, 120, 226, 120], [294, 120, 350, 120], [130, 186, 130, 190], [10, 190, 32, 190], [100, 190, 350, 190], [220, 190, 220, 226], [220, 294, 220, 330]], lade: [18, 216],
      nass: [[134, 124, 212, 62]], kater: [[66, 190], [120, 330], [260, 120], [220, 260], [120, 260]],
      stuecke: [['kiste', 50, 60, 10, 140, 431, 90], ['bett', 290, 290, 0, 59, 418, 180], ['aqua', 300, 60, 90, 186, 422, 180], ['sofa', 200, 45, 0, 171, 382, 180]] },
    { id: 'villa', name: 'Villa Protz', text: 'Ein Flügel, eine Giraffe und kein Aufzug. Herzlichen Glückwunsch.', neu: ['fluegel'], zuege: 30, kaution: 300,
      boden: [[10, 10, 200, 130, 'rosa'], [210, 10, 140, 130, 'teppich'], [10, 140, 340, 84, 'marmor'], [10, 224, 130, 106, 'diele'], [140, 224, 210, 106, 'marmor']],
      waende: [...AUSSEN(192, 280), [210, 10, 210, 140], [10, 140, 66, 140], [152, 140, 246, 140], [318, 140, 350, 140], [10, 224, 192, 224], [280, 224, 350, 224], [140, 224, 140, 246], [140, 314, 140, 330]], lade: [118, 346],
      vasen: [[24, 210], [336, 210], [154, 316], [336, 316], [180, 212]], kater: [[110, 140], [236, 224], [236, 330], [140, 280], [282, 140], [300, 276]],
      stuecke: [['palme', 40, 290, 0, 246, 429, 270], ['sofa', 280, 110, 0, 163, 426, 180], ['fluegel', 110, 60, 0, 311, 398, 180], ['giraffe', 280, 40, 0, 177, 379, 180]] },
  ];

  /* ---------- Geometrie ---------- */
  const formen = new Map();
  /** Teile und Griffe einer Art, gespiegelt für gespiegelte Wohnungen */
  function form(art, sp = 1) {
    const k = art + sp; if (!formen.has(k)) { const m = MOEBEL[art], f = (p) => p.map(([x, y]) => [x * sp, y]); formen.set(k, { teile: m.teile.map((t) => (sp < 0 ? f(t).reverse() : t)), griffe: f(m.griffe) }); }
    return formen.get(k);
  }
  function kasten(p) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1]; } return { p, a, b, c, d }; }
  function welt(k) { const s = Math.sin(k.a), c = Math.cos(k.a); return form(k.art, k.sp).teile.map((t) => kasten(t.map(([x, y]) => [k.x + x * c - y * s, k.y + x * s + y * c]))); }
  const punkt = (k, [x, y]) => { const s = Math.sin(k.a), c = Math.cos(k.a); return [k.x + x * c - y * s, k.y + x * s + y * c]; };
  const griff = (k, h) => punkt(k, form(k.art, k.sp).griffe[h]);
  function drin(p, x, y) { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < -0.01) return false; } return true; }
  /** Überschneidung zweier konvexer Vielecke: Richtung (schiebt A weg von Q), Tiefe, Berührpunkt. Sonst null */
  function schnitt(A, Q) {
    if (A.a > Q.c || Q.a > A.c || A.b > Q.d || Q.b > A.d) return null;
    let tief = 1e9, nx = 0, ny = 0;
    for (let s = 0; s < 2; s++) {
      const P = s ? Q.p : A.p;
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length]; let x = v[1] - u[1], y = u[0] - v[0]; const l = Math.hypot(x, y); x /= l; y /= l;
        let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
        for (const q of A.p) { const d = q[0] * x + q[1] * y; if (d < a0) a0 = d; if (d > a1) a1 = d; }
        for (const q of Q.p) { const d = q[0] * x + q[1] * y; if (d < b0) b0 = d; if (d > b1) b1 = d; }
        const e = b1 - a0, f = a1 - b0; if (e <= 0 || f <= 0) return null;
        if (e < tief) { tief = e; nx = x; ny = y; } if (f < tief) { tief = f; nx = -x; ny = -y; }
      }
    }
    let x = 0, y = 0, n = 0;
    for (const q of A.p) if (drin(Q.p, q[0], q[1])) { x += q[0]; y += q[1]; n++; }
    for (const q of Q.p) if (drin(A.p, q[0], q[1])) { x += q[0]; y += q[1]; n++; }
    if (!n) { x = (Math.max(A.a, Q.a) + Math.min(A.c, Q.c)) / 2; y = (Math.max(A.b, Q.b) + Math.min(A.d, Q.d)) / 2; n = 1; }
    return { nx, ny, tief, x: x / n, y: y / n };
  }

  /** Alles, was fest steht. hart: macht Schrammen */
  function festes(W) {
    const F = W.waende.map(([a, b, c, d]) => ({ ...kasten(rect(c - a + WAND, d - b + WAND, (a + c) / 2, (b + d) / 2)), hart: true })), w = (a, b, c, d) => F.push({ ...kasten(rect(c - a, d - b, (a + c) / 2, (b + d) / 2)), hart: false });
    const [l, r] = W.lade; w(l - 40, LADE_OBEN, l, H + 20); w(r, LADE_OBEN, r + 40, H + 20); w(l - 40, LADE_UNTEN, r + 40, H + 40);
    w(-40, 326, 4, H); w(B - 4, 326, B + 40, H); w(-40, LADE_OBEN, l - 30, H); w(r + 30, LADE_OBEN, B + 40, H);
    return F;
  }
  const cache = new Map();
  /** Die Wohnung eines Spielstands samt festen Teilen; wird nicht mitgespeichert */
  function karte(S) {
    const k = S.id + (S.sp ? 's' : ''); if (cache.has(k)) return cache.get(k);
    let W = WOHNUNGEN.find((w) => w.id === S.id); if (S.sp) W = spiegel(W); W = { ...W, fest: festes(W), nass: W.nass || [], gefaelle: W.gefaelle || [], tueren: (W.tueren || []).map((t) => ({ ...t, ...{ form: { ...kasten(rect(t.w, t.h, t.x, t.y)), hart: false } } })), kater: W.kater || null };
    cache.set(k, W); return W;
  }
  function spiegel(W) {
    const x = (v) => B - v, q = (r) => [B - r[0] - r[2], ...r.slice(1)];
    return { ...W, boden: W.boden.map(q), waende: W.waende.map(([a, b, c, d]) => [x(c), b, x(a), d]), lade: [x(W.lade[1]), x(W.lade[0])], vasen: (W.vasen || []).map((v) => [x(v[0]), v[1]]), nass: (W.nass || []).map(q), kater: W.kater && W.kater.map((v) => [x(v[0]), v[1]]),
      gefaelle: (W.gefaelle || []).map((g) => ({ ...g, x: B - g.x - g.w, dx: -g.dx })), tueren: (W.tueren || []).map((t) => ({ ...t, x: x(t.x) })), stuecke: W.stuecke.map(([a, u, v, g, u2, v2, g2]) => [a, x(u), v, -g, x(u2), v2, -g2]) };
  }

  /* ---------- Ein winziger Schritt ---------- */
  const MAXTIEF = 0.7;
  /** Zieht Stück k so, dass sein Griff (Ortsvektor) bei (tx, ty) landet. anker: [Griff, x, y], bleibt dort. Gibt null zurück, wenn es klemmt, sonst die Berührungen */
  function schub(S, W, k, g, tx, ty, anker) {
    const st = S.stuecke, alt = st.map((q) => [q.x, q.y, q.a]), polys = st.map(() => null), P = (i) => polys[i] || (polys[i] = welt(st[i])), dabei = new Set([k]), o = st[k], M = MOEBEL[o.art];
    const zupf = (q, m, loc, x, y) => { /* Punkt loc des Körpers genau nach (x, y) bringen, mit so wenig Bewegung wie möglich */
      const s = Math.sin(q.a), c = Math.cos(q.a), rx = loc[0] * c - loc[1] * s, ry = loc[0] * s + loc[1] * c, dx = x - q.x - rx, dy = y - q.y - ry;
      const a = m.im + m.ii * ry * ry, b = -m.ii * rx * ry, d = m.im + m.ii * rx * rx, det = a * d - b * b, lx = (d * dx - b * dy) / det, ly = (a * dy - b * dx) / det;
      q.x += m.im * lx; q.y += m.im * ly; q.a += m.ii * (rx * ly - ry * lx);
    };
    const tueren = W.tueren.filter((_, i) => S.tueren[i].zu).map((t) => t.form), fest = tueren.length ? W.fest.concat(tueren) : W.fest;
    let wand = null, stoss = false;
    const weg = (i, c, anteil) => { const q = st[i], m = MOEBEL[q.art], rx = c.x - q.x, ry = c.y - q.y, rn = rx * c.ny - ry * c.nx, w = m.im + m.ii * rn * rn, l = (c.tief * anteil) / w; q.x += m.im * l * c.nx; q.y += m.im * l * c.ny; q.a += m.ii * rn * l; polys[i] = null; };
    for (let it = 0; it < 9; it++) {
      let ruhig = it > 0;
      if (it < 6) { if (anker) zupf(o, M, anker[0], anker[1], anker[2]); if (g) zupf(o, M, g, tx, ty); if (anker) zupf(o, M, anker[0], anker[1], anker[2]); polys[k] = null; }
      for (const i of dabei) {
        const R = MOEBEL[st[i].art].r;
        for (const f of fest) { const q = st[i]; if (f.a > q.x + R || f.c < q.x - R || f.b > q.y + R || f.d < q.y - R) continue; for (let t = 0; t < P(i).length; t++) { const c = schnitt(P(i)[t], f); if (c && c.tief > 0.01) { if (c.tief > 0.05) ruhig = false; if (i === k && f.hart) wand = [c.x, c.y, c.nx, c.ny]; weg(i, c, 1); } } }
        for (let j = 0; j < st.length; j++) {
          if (j === i || Math.hypot(st[i].x - st[j].x, st[i].y - st[j].y) > R + MOEBEL[st[j].art].r) continue;
          for (let t = 0; t < P(i).length; t++) for (let u = 0; u < P(j).length; u++) { const c = schnitt(P(i)[t], P(j)[u]); if (!c || c.tief < 0.01) continue; if (c.tief > 0.05) ruhig = false; dabei.add(j); stoss = true; const v = i === k ? 0.35 : 0.5; weg(i, c, v); weg(j, { ...c, nx: -c.nx, ny: -c.ny }, 1 - v); }
        }
      }
      if (ruhig && it >= 5) break;
    }
    /* Prüfen: Steckt noch etwas ineinander oder hat sich der Anker gelöst, war der Schritt nicht möglich */
    let ok = true;
    if (anker) { const [x, y] = punkt(o, anker[0]); if (Math.hypot(x - anker[1], y - anker[2]) > 1.6) ok = false; }
    for (const i of dabei) { if (!ok) break;
      for (const T of P(i)) { for (const f of fest) { const c = schnitt(T, f); if (c && c.tief > MAXTIEF) { ok = false; break; } } if (!ok) break;
        for (let j = 0; j < st.length && ok; j++) if (j !== i) for (const U of P(j)) { const c = schnitt(T, U); if (c && c.tief > MAXTIEF) { ok = false; break; } } if (!ok) break; } }
    if (!ok) { st.forEach((q, i) => { [q.x, q.y, q.a] = alt[i]; }); return null; }
    return { wand, stoss, dabei };
  }

  /* ---------- Spiel ---------- */
  /** opt: leute 1 bis 6, stufe, sp (gespiegelt), kaution (für die Saison), faktor (weniger Züge) */
  function neu(id, opt = {}) {
    const S = { id, sp: !!opt.sp, leute: opt.leute || 2, stufe: opt.stufe || 'normal' }, W = karte(S); S.figuren = Math.max(2, S.leute);
    const mal = STUFEN[S.stufe].zuege * (S.figuren < 3 ? 1.1 : 1) * (opt.faktor || 1);
    Object.assign(S, { stuecke: W.stuecke.map(([art, x, y, g]) => ({ art, x, y, a: (g * Math.PI) / 180, sp: S.sp ? -1 : 1, reib: 0 })), vasen: (W.vasen || []).map(([x, y]) => ({ x, y, heil: true })), narben: [], tueren: W.tueren.map((t) => ({ zu: false, uhr: t.auf })),
      kaution: opt.kaution || W.kaution, kautionMax: opt.kaution || W.kaution, zuege: Math.round(W.zuege * mal), zug: 0, dran: 0, haende: [], werk: { decke: 1, rolle: 1, zurueck: 1 }, griff: null, kater: null, vorher: null, ende: null });
    S.zuegeMax = S.zuege; if (W.kater) S.kater = { i: 0, ziel: 1, x: W.kater[0][0], y: W.kater[0][1], auf: -1 };
    return S;
  }
  /** Wer steht mit am Stück? Es bleiben immer nur die letzten zwei stehen */
  const helfer = (S, k) => S.haende.filter((h) => h.k === k && h.wer !== S.dran);
  const besetzt = (S, k, h) => S.haende.find((q) => q.k === k && q.h === h && q.wer !== S.dran);
  /** Anpacken. Bis zum ersten Zentimeter kann man es sich noch anders überlegen */
  function packe(S, k, h) {
    if (S.ende || besetzt(S, k, h) || (S.griff && S.griff.weg > 0 && (S.griff.k !== k || S.griff.h !== h))) return false;
    if (S.griff && S.griff.k === k && S.griff.h === h) return true;
    const w = S.griff ? S.griff.werk : {}; S.griff = { k, h, weg: 0, atem: 0, max: 0, anker: -1, werk: w, start: null, ri: [0, 0] }; pusten(S); return true;
  }
  function pusten(S) { const G = S.griff, m = MOEBEL[S.stuecke[G.k].art]; G.max = Math.round(m.puste * (1 + 0.3 * helfer(S, G.k).length) * (G.werk.rolle ? 2 : 1) * (S.kater && S.kater.auf === G.k ? 0.5 : 1)); G.atem = G.max; }
  function halte(S, wer) { const G = S.griff; if (!G) return; G.anker = G.anker === wer ? -1 : wer; G.ort = null; }
  /** Werkzeug für diesen Zug: Decke oder Rollbrett. Zurück ist eine eigene Sache */
  function werkzeug(S, w) { const G = S.griff; if (!G || !S.werk[w] || G.weg > 0) return false; S.werk[w]--; G.werk[w] = true; if (w === 'rolle') pusten(S); return true; }
  function zurueck(S) { if (!S.vorher || !S.werk.zurueck) return null; const V = JSON.parse(S.vorher); V.werk = { ...S.werk, zurueck: 0 }; V.vorher = null; V.griff = null; return V; }

  const SCHRITT = 1.5, REIBMAX = 42;
  /** Zieht den gepackten Griff Richtung (tx, ty), höchstens so weit wie `weit`. Gibt Ereignisse zurück */
  function zieh(S, tx, ty, weit) {
    const G = S.griff, E = []; if (!G || S.ende) return E; const W = karte(S), o = S.stuecke[G.k], loc = form(o.art, o.sp).griffe[G.h];
    if (!G.weg && !G.start) { G.start = 1; S.vorher = JSON.stringify({ ...S, vorher: null, griff: null }); }
    let anker = null; if (G.anker >= 0) { const f = S.haende.find((q) => q.wer === G.anker && q.k === G.k); if (f) { const l = form(o.art, o.sp).griffe[f.h]; if (!G.ort) G.ort = punkt(o, l); anker = [l, G.ort[0], G.ort[1]]; } }
    G.klemmt = false;
    while (weit > 0.05 && G.atem > 0) {
      const p = punkt(o, loc), dx = tx - p[0], dy = ty - p[1], d = Math.hypot(dx, dy); if (d < 0.6) break; const s = Math.min(SCHRITT, d, weit);
      const c = schub(S, W, G.k, loc, p[0] + (dx / d) * s, p[1] + (dy / d) * s, anker); if (!c) { G.klemmt = true; break; }
      const n = punkt(o, loc), w = Math.hypot(n[0] - p[0], n[1] - p[1]); weit -= Math.max(w, 0.3); if (w < 0.04) { G.klemmt = true; break; }
      const kost = w * (c.stoss ? 1.5 : 1); G.atem = Math.max(0, G.atem - kost); G.weg += w; G.ri = [G.ri[0] * 0.9 + (n[0] - p[0]) * 0.1, G.ri[1] * 0.9 + (n[1] - p[1]) * 0.1];
      folgen(S, W, G.k, c, w, E, G.werk.decke); if (S.kaution <= 0) { S.kaution = 0; S.ende = 'kaution'; break; }
    }
    return E;
  }
  /** Was ein Schritt anrichtet: Schrammen, Scherben, Katzenjammer */
  function folgen(S, W, k, c, w, E, decke) {
    const o = S.stuecke[k];
    if (c.wand && !decke) { o.reib += w; if (o.reib > REIBMAX) { o.reib = 4; const heikel = MOEBEL[o.art].heikel, p = heikel ? PREIS.heikel : PREIS.schramme; S.kaution -= p; S.narben.push({ x: c.wand[0], y: c.wand[1], w: Math.abs(c.wand[2]) > 0.7 ? 1 : 0 }); E.push({ t: 'schramme', x: c.wand[0], y: c.wand[1], p, k, heikel: !!heikel }); } } else o.reib = Math.max(0, o.reib - w * 0.6);
    for (const i of c.dabei) {
      const q = S.stuecke[i], T = welt(q), trifft = (x, y, r) => { const F = kasten(rund(r, 8).map((v) => [v[0] + x, v[1] + y])); return T.some((t) => schnitt(t, F)); };
      S.vasen.forEach((v) => { if (v.heil && trifft(v.x, v.y, 7)) { v.heil = false; S.kaution -= PREIS.vase; E.push({ t: 'vase', x: v.x, y: v.y, p: PREIS.vase }); } });
      const K = S.kater; if (K && K.auf < 0 && !K.weg && trifft(K.x, K.y, 10)) { S.kaution -= PREIS.kater; E.push({ t: 'miau', x: K.x, y: K.y, p: PREIS.kater }); K.weg = true; }
    }
  }
  /** Ganz im Wagen? Ein bisschen darf auf die Rampe ragen, die Klappe drückt es hinein */
  const drinnen = (S, k) => { const W = karte(S); return welt(S.stuecke[k]).every((t) => t.a > W.lade[0] - 1 && t.c < W.lade[1] + 1 && t.b > LADE_OBEN - 6 && t.d < LADE_UNTEN + 1); };
  const im = (r, x, y) => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3];
  /** Ein Stück rutscht als Ganzes, bis es ansteht */
  function rutsch(S, W, k, dx, dy, E, zone) { const o = S.stuecke[k], l = Math.hypot(dx, dy); let g = 0; while (g < l) { if (!im(zone, o.x, o.y)) break; const x = o.x, y = o.y, c = schub(S, W, k, [0, 0], o.x + dx / l, o.y + dy / l, null); if (!c) break; const w = Math.hypot(o.x - x, o.y - y); if (w < 0.2) break; g += 1; folgen(S, W, k, c, w, E, false); } return g; }

  /** Zug beenden (ohne Griff: abwarten): Rutschen, Gefälle, Tür, Kater, dann ist der Nächste dran. Die Ereignisse tragen das Bild davor (vor) und danach (nach) */
  function fertig(S) {
    const G = S.griff, E = [], W = karte(S), bild = () => S.stuecke.map((q) => [q.x, q.y, q.a]);
    const phase = (t, f, mehr = {}) => { const vor = bild(), neben = [], r = f(neben); if (r) E.push({ t, vor, nach: bild(), neben, ...mehr }); };
    if (!S.ende) {
      const o = G && S.stuecke[G.k], ri = G ? Math.hypot(...G.ri) : 0, z = G && W.nass.find((r) => im(r, o.x, o.y)); if (z && ri > 0.2 && G.weg > 15) phase('glitsch', (n) => rutsch(S, W, G.k, (G.ri[0] / ri) * 34, (G.ri[1] / ri) * 34, n, z) > 2, { k: G.k });
      for (const g of W.gefaelle) phase('gefaelle', (n) => { let m = 0; const r = [g.x, g.y, g.w, g.h]; S.stuecke.map((q, i) => i).filter((i) => im(r, S.stuecke[i].x, S.stuecke[i].y)).sort((a, b) => (S.stuecke[b].x - S.stuecke[a].x) * g.dx + (S.stuecke[b].y - S.stuecke[a].y) * g.dy).forEach((i) => { m = Math.max(m, rutsch(S, W, i, g.dx, g.dy, n, r)); }); return m > 2; });
    }
    S.haende = S.haende.filter((h) => h.wer !== S.dran); if (G) S.haende.push({ wer: S.dran, k: G.k, h: G.h }); while (S.haende.length > Math.min(2, S.figuren - 1)) S.haende.shift();
    S.griff = null; S.zug++; S.zuege--;
    if (S.kaution <= 0) { S.kaution = 0; S.ende = 'kaution'; }
    if (!S.ende && S.stuecke.every((_, k) => drinnen(S, k))) S.ende = 'geschafft'; else if (!S.ende && S.zuege <= 0) S.ende = 'feierabend';
    if (!S.ende) {
      W.tueren.forEach((t, i) => { const z = S.tueren[i]; if (--z.uhr > 0) return; if (z.zu) { z.zu = false; z.uhr = t.auf; E.push({ t: 'tuer', i, zu: false }); } else if (S.stuecke.some((q) => welt(q).some((p) => schnitt(p, t.form)))) { z.uhr = 1; E.push({ t: 'tuer', i, klemmt: true }); } else { z.zu = true; z.uhr = t.zu; E.push({ t: 'tuer', i, zu: true }); } });
      const K = S.kater; if (K) { const v = [K.x, K.y]; K.i = K.ziel; K.ziel = (K.ziel + 1 + (S.zug % 3 === 0 ? 1 : 0)) % W.kater.length; [K.x, K.y] = W.kater[K.i]; K.weg = false; K.auf = S.stuecke.findIndex((q) => welt(q).some((p) => schnitt(p, kasten(rund(11, 8).map((r) => [r[0] + K.x, r[1] + K.y]))))); if (K.auf >= 0) { const q = S.stuecke[K.auf]; K.x = q.x; K.y = q.y; } E.push({ t: 'kater', von: v, auf: K.auf }); }
    }
    S.dran = (S.dran + 1) % S.figuren; return E;
  }
  function sterne(S) { if (S.ende !== 'geschafft') return 0; return 1 + (S.kaution >= S.kautionMax * 0.7) + (S.zuege >= S.zuegeMax * 0.3); }

  /** Umzugssaison: die nächste Wohnung. Nie zweimal dieselbe hintereinander, oft gespiegelt, die Zeit wird knapper */
  function saison(nr, letzte, zufall = Math.random) { const l = WOHNUNGEN.filter((w, i) => w.id !== letzte && (nr > 3 || i < 6)); return { id: l[Math.floor(zufall() * l.length)].id, sp: zufall() < 0.5, faktor: Math.max(0.75, 1.1 - nr * 0.04) }; }

  const Regeln = { B, H, WAND, LADE_OBEN, LADE_UNTEN, MOEBEL, WOHNUNGEN, STUFEN, WERK, PREIS, neu, karte, packe, halte, werkzeug, zurueck, zieh, fertig, helfer, besetzt, griff, punkt, form, welt, schnitt, kasten, drinnen, sterne, saison };
  if (typeof module !== 'undefined') module.exports = Regeln; else window.Regeln = Regeln;
})();
