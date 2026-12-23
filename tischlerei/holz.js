/* Holz: gerechnete Maserung je Holzart und ein kleiner Quaderzeichner für Möbel.
   Holz.brett(c, x, y, w, h, art, saat, senkrecht) malt eine Holzfläche.
   Holz.moebel(c, quader, o) malt Quader in Kavalierperspektive: x nach rechts, y nach hinten, z nach oben, in cm. steig hebt das rechte Ende an, für Treppenwangen. */
(() => {
  const ARTEN = {
    //        hell             dunkel          Ringabstand, Kraft, Faser
    eiche: { h: [212, 174, 122], d: [150, 106, 62], r: 9, k: 0.7, f: 0.34, n: 'Eiche', hart: true },
    buche: { h: [226, 186, 148], d: [198, 146, 106], r: 13, k: 0.38, f: 0.16, n: 'Buche', hart: true },
    kiefer: { h: [242, 208, 146], d: [205, 134, 68], r: 11, k: 0.75, f: 0.1, n: 'Kiefer', hart: false },
    fichte: { h: [243, 219, 172], d: [214, 166, 104], r: 9, k: 0.6, f: 0.1, n: 'Fichte', hart: false },
    nuss: { h: [142, 97, 68], d: [78, 48, 33], r: 14, k: 0.7, f: 0.26, n: 'Nussbaum', hart: true },
    ahorn: { h: [242, 226, 198], d: [218, 190, 150], r: 15, k: 0.35, f: 0.08, n: 'Ahorn', hart: true },
  };
  const B = 320, T = 150;
  const speicher = {};
  const streu = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const glatt = (x, s) => { const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t); return streu(i + s * 57) * (1 - u) + streu(i + 1 + s * 57) * u; };

  /** Eine Maserungskachel. aeste: [[x, y, r, lose]] in Kachelpunkten. */
  function kachel(art, saat, senk, stirn, aeste = []) {
    const key = `${art}|${saat}|${senk ? 1 : 0}|${stirn ? 1 : 0}|${aeste.join()}`;
    if (speicher[key]) return speicher[key];
    const A = ARTEN[art], cv = document.createElement('canvas'), w = senk ? T : B, h = senk ? B : T;
    cv.width = w;
    cv.height = h;
    const c = cv.getContext('2d'), im = c.createImageData(w, h), p = im.data;
    const my = T * (0.25 + 0.5 * streu(saat + 3)), schr = (streu(saat + 5) - 0.5) * 0.12, spitz = 6 + 16 * streu(saat + 9);
    for (let y = 0; y < T; y++) for (let x = 0; x < B; x++) {
      let ring;
      if (stirn) ring = Math.hypot((x - B / 2) * 0.9, y + 60 + 40 * streu(saat)) / A.r;
      else {
        const wel = (glatt(x / 70, saat) - 0.5) * 26 + (glatt(x / 23, saat + 1) - 0.5) * 5;
        let q = y - my + x * schr + wel, st = 0;
        for (const [ax, ay, ar] of aeste) { const e = Math.exp(-(((x - ax) / (ar * 3)) ** 2 + ((y - ay) / (ar * 1.7)) ** 2)); q += (y < ay ? -1 : 1) * e * ar * 1.3; st += e; }
        ring = Math.sqrt(q * q * 0.9 + (spitz + x * 0.13) ** 2) / A.r * 1.5 + st;
      }
      const z = ring - Math.floor(ring), dunkel = z ** 2.4 * A.k * (0.6 + 0.4 * glatt(ring, saat + 4));
      const faser = stirn ? (streu(x * 3.1 + y * 91.7) - 0.5) * A.f * 1.2 : (glatt(x / 13 + y * 37.7, saat + 7) - 0.5) * A.f + (streu(Math.floor(x / 9) * 7.3 + y * 131.3 + saat) > 0.955 ? A.f * 0.7 : 0);
      let m = Math.max(0, Math.min(1, dunkel + faser * 0.8 + 0.05 + (stirn ? 0.22 : 0)));
      let lose = 0;
      for (const [ax, ay, ar, l] of aeste) { const e = Math.hypot((x - ax) / 1.25, y - ay); if (e < ar) { m = 0.75 + 0.35 * Math.sin(e * 1.3); if (l && e > ar - 3) lose = 1; } }
      const i = (senk ? (x * w + (w - 1 - y)) : (y * w + x)) * 4;
      for (let k = 0; k < 3; k++) p[i + k] = lose ? 28 : A.h[k] + (A.d[k] - A.h[k]) * m;
      p[i + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    return (speicher[key] = cv);
  }

  /** Holzfläche. mass: Kachelpunkte je Zeichenpunkt. */
  function brett(c, x, y, w, h, art, saat = 1, senk = false, o = {}) {
    if (w <= 0 || h <= 0) return;
    const k = kachel(art, saat, senk, o.stirn, o.aeste), m = o.mass || 1, sw = Math.min(k.width, w * m), sh = Math.min(k.height, h * m);
    const ox = o.fest ? 0 : (k.width - sw) * streu(saat + 21), oy = o.fest ? 0 : (k.height - sh) * streu(saat + 22);
    c.drawImage(k, ox, oy, sw, sh, x, y, w, h);
  }

  // ---------- Quader ----------
  const KX = 0.42, KY = 0.3;
  const pr = (x, y, z) => [x + y * KX, -z - y * KY];
  /** Eine Seite: Ursprung o, u und v sind Kanten in Bildpunkten, lu und lv ihre Längen in cm. */
  function seite(c, o, u, v, lu, lv, q, faserU, stirn, schatten, s, oel) {
    c.save();
    c.transform(u[0] / lu, u[1] / lu, v[0] / lv, v[1] / lv, o[0], o[1]);
    if (ARTEN[q.art]) {
      brett(c, 0, 0, lu, lv, q.art, q.saat || 1, !faserU, { stirn, mass: s });
      if (oel) { c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(214,150,84,${0.34 * oel})`; c.fillRect(0, 0, lu, lv); c.globalCompositeOperation = 'source-over'; }
    } else { c.fillStyle = q.art; c.fillRect(0, 0, lu, lv); }
    if (schatten) { c.fillStyle = `rgba(38,20,8,${schatten})`; c.fillRect(0, 0, lu, lv); }
    c.restore();
  }
  function rahmen(c, p, f, b) { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.strokeStyle = f; c.lineWidth = b; c.stroke(); }
  /** q: { x, y, z, w, d, h, f: 'x'|'y'|'z' (Faserrichtung), art, saat, ex: [dx, dy, dz], geist }; e: wie weit alles auseinandergezogen ist. */
  function quader(c, q, s, e, oel) {
    const X = q.x + (q.ex ? q.ex[0] * e : 0), Y = q.y + (q.ex ? q.ex[1] * e : 0), Z = q.z + (q.ex ? q.ex[2] * e : 0), P = (x, y, z) => { const a = pr(x, y, z); return [a[0] * s, a[1] * s]; };
    const { w, d, h } = q, k = q.steig || 0, a = P(X, Y, Z + h), b = P(X + w, Y, Z + h + k), g = P(X + w, Y, Z + k), l = P(X, Y, Z), a2 = P(X, Y + d, Z + h), b2 = P(X + w, Y + d, Z + h + k), g2 = P(X + w, Y + d, Z + k);
    const vek = (p, r) => [r[0] - p[0], r[1] - p[1]];
    if (q.geist) { [[a, b, g, l], [a, b, b2, a2], [b, b2, g2, g]].forEach((p) => rahmen(c, p, 'rgba(243,245,234,.75)', 1.4)); return; }
    c.globalAlpha = q.klar || 1;
    const f = q.f || 'x', m = Math.max(1.6, 3.4 - s * 0.35) * (q.fein || 1);
    seite(c, a, vek(a, b), vek(a, l), w, h, q, f === 'x', f === 'y', 0.05, m, oel);
    seite(c, a2, vek(a2, b2), vek(a2, a), w, d, q, f === 'x', f === 'z', 0, m, oel);
    seite(c, b, vek(b, b2), vek(b, g), d, h, q, f === 'y', f === 'x', 0.24, m, oel);
    c.globalAlpha = 1;
    [[a, b, g, l], [a, b, b2, a2], [b, b2, g2, g]].forEach((p) => rahmen(c, p, 'rgba(52,28,12,.42)', 0.9));
  }
  function grenzen(l, e) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    l.forEach((q) => [0, 1].forEach((i) => [0, 1].forEach((k) => [0, 1].forEach((n) => {
      const E = q.ex || [0, 0, 0], [x, y] = pr(q.x + E[0] * e + i * q.w, q.y + E[1] * e + k * q.d, q.z + E[2] * e + n * q.h + i * (q.steig || 0));
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }))));
    return { x0, x1, y0, y1 };
  }
  /** o: { x, y, w, h, e, oel, fuss }: in dieses Feld einpassen, unten aufstehen lassen. Gibt den Maßstab zurück. */
  function moebel(c, l, o) {
    if (!l.length) return 1;
    const e = o.e || 0, g = grenzen(l, o.eMax === undefined ? e : o.eMax), jetzt = grenzen(l, e), s = Math.min(o.w / (g.x1 - g.x0), o.h / (g.y1 - g.y0), o.max || 99);
    c.save();
    c.translate(o.x + (o.w - (g.x1 - g.x0) * s) / 2 - g.x0 * s, o.y + o.h - jetzt.y1 * s);
    if (o.schraeg) c.transform(1, 0, -o.schraeg, 1, 0, 0);
    l.forEach((q) => quader(c, q, s, e, q.oel === false ? 0 : o.oel || 0));
    c.restore();
    return s;
  }
  window.Holz = { ARTEN, brett, moebel, grenzen, streu };
})();
