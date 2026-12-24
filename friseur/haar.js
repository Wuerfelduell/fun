/* Der Kopf und seine Haare: reine Rechnung, läuft auch in Node.
   Kopfkoordinaten: Mitte des Gesichts ist 0/0, y zeigt nach unten, der Kopf ist 100 breit und 124 hoch.
   Eine Strähne hat eine feste Mittellinie (pts) und eine Haarlänge s. Nass hängt sie in voller Länge da,
   trocken zieht sie sich um den Anteil k zusammen (Locken!). Der Wunschschnitt gilt immer trocken. */
(function (raus) {
  const RX = 50, RY = 62, SCHRITT = 3, SPANN = 60;

  function zufall(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* Halbe Umrisse werden gespiegelt, damit man nur eine Seite zeichnen muss. */
  const spiegel = (r) => r.concat(r.filter((p) => p[0] !== 0).map((p) => [-p[0], p[1]]).reverse());
  const kreis = (cx, cy, rx, ry, n = 40) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * 6.2832), cy + ry * Math.sin(i / n * 6.2832)]);

  /* Wunschformen fürs Kopfhaar. Gerade Kanten sind Absicht: Die Schere schneidet gerade. */
  const FORM = {
    spitzen: () => spiegel([[0, -152], [90, -146], [158, -95], [166, 0], [150, 128], [30, 128]]),
    bob: () => spiegel([[0, -150], [90, -144], [156, -95], [160, 0], [146, 54], [30, 54]]),
    lang: () => spiegel([[0, -150], [90, -144], [158, -95], [164, 0], [150, 92], [30, 92]]),
    pilz: () => spiegel([[0, -150], [92, -144], [156, -92], [152, -4], [40, -4]]),
    kurz: () => spiegel([[0, -90], [38, -84], [66, -58], [76, -20], [72, 14], [40, 18]]),
    irokese: () => spiegel([[0, -168], [19, -166], [20, -66], [46, -44], [60, -14], [58, 16], [40, 18]]),
    vokuhila: () => spiegel([[0, -92], [40, -86], [68, -56], [78, -18], [100, 40], [104, 138], [34, 138]]),
    schief: () => [[-30, 136], [-148, 136], [-162, -20], [-150, -100], [-86, -146], [0, -152], [86, -146], [150, -100], [160, -20], [146, 10], [30, 44]],
    kugel: () => kreis(0, -14, 98, 98),
    grosskugel: () => kreis(0, -12, 116, 114),
    herz: () => spiegel([[0, -78], [28, -122], [66, -130], [102, -100], [104, -52], [78, 4], [50, 40], [30, 58]]),
    wuerfel: () => spiegel([[0, -116], [92, -116], [92, 48], [40, 48]]),
    stern: () => spiegel([[0, -158], [30, -90], [128, -84], [76, -28], [112, 58], [40, 30]]),
    katze: () => spiegel([[0, -84], [30, -90], [66, -146], [88, -66], [84, -10], [72, 24], [40, 26]]),
    zacken: () => spiegel([[0, -150], [90, -144], [156, -95], [160, 0], [150, 36], [126, 88], [102, 36], [78, 88], [56, 36], [30, 60]]),
    dreieck: () => spiegel([[0, -132], [62, -52], [128, 56], [40, 56]]),
  };
  /* Stirnfransen: bis zu welcher Höhe y sie an der Stelle x reichen sollen */
  const PONY = { gerade: () => -18, mini: () => -33, schraeg: (x) => -20 + x * 0.4, bogen: (x) => -34 + x * x * 0.022, spitz: (x) => -4 - Math.abs(x) * 0.85 };
  const BART = {
    gerade: () => spiegel([[0, 20], [46, 0], [64, 40], [64, 96], [0, 96]]),
    kurz: () => spiegel([[0, 20], [46, 0], [62, 30], [50, 66], [22, 80], [0, 80]]),
    spitz: () => spiegel([[0, 20], [46, 0], [58, 34], [40, 84], [0, 150]]),
    gabel: () => spiegel([[0, 20], [46, 0], [62, 40], [48, 150], [0, 78]]),
    ziege: () => spiegel([[0, 20], [20, 40], [21, 134], [0, 134]]),
    herz: () => spiegel([[0, 20], [46, 0], [66, 48], [62, 78], [0, 146]]),
  };
  const innen = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

  /* Mittellinie: Start in Richtung a, biegt sich mit Radius r bis zur Richtung ziel. */
  function linie(x, y, a, ziel, r, laenge) {
    const pts = [[x, y]]; let d = ziel - a; const st = SCHRITT / r;
    for (let l = 0; l < laenge; l += SCHRITT) { if (Math.abs(d) > st) { a += Math.sign(d) * st; d = ziel - a; } else a = ziel; x += Math.cos(a) * SCHRITT; y += Math.sin(a) * SCHRITT; pts.push([x, y]); }
    return pts;
  }

  function kopf(kunde, seed) {
    const z = zufall(seed || 1), st = [], welle = [z() * 6, z() * 6];
    const unruhe = (t) => 0.09 * Math.sin(t * 5 + welle[0]) + 0.06 * Math.sin(t * 11 + welle[1]);
    const dazu = (art, t, x, y, a, ziel, r, h) => {
      let k = h.k * (1 + unruhe(t) + (z() - 0.5) * 0.08);
      for (const w of h.wirbel || []) if (Math.abs(t - w[0]) < w[1]) k = w[2];
      k = Math.max(0.01, Math.min(0.62, k));
      const s = h.len * (0.94 + z() * 0.12), pts = linie(x, y, a, ziel, r, h.len * 1.5);
      st.push({ i: st.length, art, t, k, s, s0: s, pts, log: [], ph: z() * 6.28, ton: z(), b: h.b || 11 });
    };
    const h = kunde.haar, b = kunde.bartHaar, p = kunde.ponyHaar;
    if (h) for (let i = 0, n = h.n || 64; i < n; i++) {
      const t = i / (n - 1), th = Math.PI * (1.07 - 1.14 * t), x = Math.cos(th) * RX * 0.97, y = -Math.sin(th) * RY * 0.97;
      const teil = (h.scheitel || 0) * RX, seite = x < teil ? -1 : 1, norm = Math.atan2(y / (RY * RY), x / (RX * RX));
      if (h.steif) { dazu('kopf', t, x, y, norm, norm, 999, h); continue; }
      const oben = Math.max(0, Math.sin(th)), r = (9 + (h.weit || 62) * Math.pow(oben, 1.5) * (0.62 + 0.42 * z())) * (seite * x < 0 ? 1.15 : 1);
      const splay = (0.03 + 0.1 * oben) * seite;
      let a = norm; if (seite > 0) { dazu('kopf', t, x, y, a + 0.35 * oben, Math.PI / 2 - splay, r, h); }
      else { if (a > 0) a -= 6.2832; dazu('kopf', t, x, y, a - 0.35 * oben, -1.5 * Math.PI - splay, r, h); }
    }
    if (p) for (let i = 0, n = p.n || 15; i < n; i++) { const t = i / (n - 1), x = -35 + 70 * t; dazu('pony', t, x, -47 + x * x * 0.012, Math.PI / 2 - (t - 0.5) * 0.9, Math.PI / 2 - (t - 0.5) * 0.12, 90, Object.assign({ b: 9 }, p)); }
    if (b) for (let i = 0, n = b.n || 26; i < n; i++) { const t = i / (n - 1), th = Math.PI * (0.93 - 0.86 * t), x = Math.cos(th) * RX * 0.95, y = Math.sin(th) * RY * 0.97; dazu('bart', t, x, y, Math.PI / 2 - (t - 0.5) * 1.5, Math.PI / 2 - (t - 0.5) * 0.22, 60, Object.assign({ b: 10 }, b)); }
    const formen = { kopf: h && FORM[kunde.form](), bart: b && BART[kunde.bart](), pony: p && PONY[kunde.pony] };
    for (const s of st) { s.ziel = zielLaenge(s, formen); s.offen = s.s * (1 - s.k) > s.ziel + tol(s)[1]; }
    return { kunde, st, formen, w: 1, wund: [] };
  }
  /* Wie lang soll die Strähne trocken sein, entlang ihrer Mittellinie gemessen? */
  function zielLaenge(s, formen) {
    let ende = null;
    if (s.art === 'pony') { for (let i = 1; i < s.pts.length; i++) if (s.pts[i][1] > formen.pony(s.pts[i][0])) { ende = i; break; } } else {
      const f = formen[s.art]; let drin = false;
      for (let i = 0; i < s.pts.length; i++) { const p = s.pts[i]; if (innen(f, p[0], p[1])) drin = true; else if (drin || i > 5) { ende = i; break; } }
    }
    const da = s.s0 * (1 - s.k); return ende === null ? da : Math.min(da, Math.max(8, (ende - 0.5) * SCHRITT));
  }
  /* erlaubte Abweichung in beide Richtungen: lange Haare verzeihen etwas mehr */
  const tol = (s) => [-(6 + 0.05 * s.ziel), 8 + 0.06 * s.ziel];
  const sichtbar = (s, w) => s.s * (1 - s.k * (1 - w));
  const trocken = (s) => s.s * (1 - s.k);
  /* 'sitzt', 'kurz' oder 'lang', immer trocken beurteilt */
  function urteil(s, laenge) { const d = (laenge === undefined ? s.s : laenge) * (1 - s.k) - s.ziel, t = tol(s); return d < t[0] ? 'kurz' : d > t[1] ? 'lang' : 'sitzt'; }

  function trifft(p, q, a, b) {
    const rx = q[0] - p[0], ry = q[1] - p[1], sx = b[0] - a[0], sy = b[1] - a[1], n = rx * sy - ry * sx; if (Math.abs(n) < 1e-9) return -1;
    const t = ((a[0] - p[0]) * sy - (a[1] - p[1]) * sx) / n, u = ((a[0] - p[0]) * ry - (a[1] - p[1]) * rx) / n; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : -1;
  }
  const abstand = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };

  /* Was ein Schnitt von a nach b träfe: [{s, neu}], neu ist die verbleibende Haarlänge. */
  function vorschau(k, a, b) {
    const out = [], x0 = Math.min(a[0], b[0]) - 4, x1 = Math.max(a[0], b[0]) + 4, y0 = Math.min(a[1], b[1]) - 4, y1 = Math.max(a[1], b[1]) + 4;
    for (const s of k.st) {
      const e = sichtbar(s, k.w), n = Math.min(s.pts.length - 1, Math.ceil(e / SCHRITT));
      for (let i = 0; i < n; i++) {
        const p = s.pts[i]; if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1) continue;
        const t = trifft(p, s.pts[i + 1], a, b); if (t < 0) continue;
        const l = (i + t) * SCHRITT; if (l < e - 0.5) out.push({ s, neu: Math.max(1, l) / (1 - s.k * (1 - k.w)) }); break;
      }
    }
    return out;
  }
  /* Die Maschine fährt über die Kopfhaut und kürzt alles unter ihr auf die Länge des Aufsatzes. */
  const MASCHINE = [9, 22, 38], BREIT = 15;
  function maschine(k, a, b, aufsatz) { return k.st.filter((s) => abstand(s.pts[0][0], s.pts[0][1], a, b) < BREIT && s.s > aufsatz + 1).map((s) => ({ s, neu: aufsatz })); }
  function anwenden(liste, wer) { const weg = []; for (const { s, neu } of liste) { weg.push({ s, von: neu, bis: s.s }); s.log.push([wer, s.s, neu]); s.s = neu; } return weg; }
  function waechst(k, a, b, plus) { const l = k.st.filter((s) => { const n = Math.min(s.pts.length, Math.ceil(sichtbar(s, k.w) / SCHRITT) + 3); for (let i = 0; i < n; i++) if (abstand(s.pts[i][0], s.pts[i][1], a, b) < 13) return true; return false; }); for (const s of l) { s.s = Math.min(s.s + plus, s.pts.length * SCHRITT - 4); s.log.push([-1, 0, s.s]); } return l; }

  /* Ohren und Nase gehören nicht unter die Schere. */
  const HEIKEL = [['Ohr', -55, 4, 9], ['Ohr', 55, 4, 9], ['Nase', 0, 10, 10]];
  const autsch = (a, b) => HEIKEL.filter((h) => abstand(h[1], h[2], a, b) < h[3]);

  /* Wem gehört die Strähne? Dem, der sie zuletzt geschnitten hat. Zu kurz geht auf den, unter dessen Schere sie zu kurz wurde. */
  function besitzer(s) {
    const u = urteil(s); if (!s.log.length || u === 'lang') return { u, wer: -1 };
    if (u === 'sitzt') { const l = s.log[s.log.length - 1]; return { u, wer: l[0] }; }
    let wer = -1; for (let i = s.log.length - 1; i >= 0; i--) { const l = s.log[i]; if (l[0] < 0) break; if (urteil(s, l[2]) === 'kurz') wer = l[0]; }
    return { u, wer };
  }
  /* Wie gut ist die ganze Frisur, 0 bis 100? */
  function guete(k) {
    let soll = 0, ist = 0;
    for (const s of k.st) { const u = urteil(s), d = trocken(s) - s.ziel, t = tol(s), da = u === 'sitzt' ? 1 : u === 'kurz' ? -0.1 - Math.min(0.5, (t[0] - d) / 50) : Math.max(0, 0.7 - (d - t[1]) / 45);
      if (s.offen) { soll++; ist += da; } else if (u === 'kurz') ist -= 0.6; }
    return Math.max(0, Math.round(100 * ist / Math.max(1, soll)));
  }
  raus.Haar = { RX, RY, SCHRITT, SPANN, MASCHINE, BREIT, HEIKEL, zufall, kopf, vorschau, maschine, anwenden, waechst, autsch, besitzer, guete, urteil, tol, sichtbar, trocken, innen, abstand };
})(typeof window === 'undefined' ? module.exports : window);
