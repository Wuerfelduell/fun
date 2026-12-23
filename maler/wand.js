/* Die Wand als Raster: 174 × 150 Zellen zu je 2 cm. Jede Zelle hat ihre Farbe, ihre Höhe (Loch, Spachtelbuckel, Farbnase)
   und beim Streichen einen nassen Film. Alles, was man später sieht, kommt daher: Deckung, Ansätze, Läufer.
   Gezeichnet wird eine Zelle als 2 Einheiten. Läuft ohne Bild auch in Node. */
(() => {
  const B = 174, H = 150, N = B * H;
  const enge = (x, a, b) => (x < a ? a : x > b ? b : x);
  const Farbe = typeof module !== 'undefined' ? require('./farbe.js') : window.Farbe;
  // Körnung des Putzes, immer gleich
  const korn = new Float32Array(N);
  { let s = 7; for (let i = 0; i < N; i++) { s = (s * 16807) % 2147483647; korn[i] = (s / 2147483647 - 0.5) * 2; } }

  function neu(farbe) {
    const w = { rgb: new Uint8Array(N * 3), hoch: new Int8Array(N), frisch: new Uint8Array(N) };
    fuelle(w, farbe);
    return w;
  }
  function fuelle(w, f) { for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) w.rgb[i * 3 + k] = f[k]; }

  /** masken: Rechtecke [x, y, b, h] in Zellen, dort ist keine Wand. */
  function maske(rechtecke) {
    const m = new Uint8Array(N);
    rechtecke.forEach(([x, y, b, h], n) => { for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) m.fill(n + 1, j * B + Math.max(0, x), j * B + Math.min(B, x + b)); });
    return m;
  }

  // ---------- Schäden ----------
  function loch(w, x, y, r, tief) {
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = Math.hypot(i, j), a = x + i, b = y + j;
      if (d > r + 0.4 || a < 0 || b < 0 || a >= B || b >= H) continue;
      const c = b * B + a;
      w.hoch[c] = -Math.round(tief * (d < r - 0.6 ? 1 : 0.55));
      for (let k = 0; k < 3; k++) w.rgb[c * 3 + k] = Math.round(w.rgb[c * 3 + k] * 0.42 + 40);
    }
  }
  function riss(w, x, y, lang, rnd = Math.random) {
    let a = x, r = rnd() * 0.8 - 0.4;
    for (let n = 0; n < lang; n++) {
      const b = y + n;
      if (b >= H - 2) break;
      r = enge(r + (rnd() - 0.5) * 0.7, -1, 1);
      a = enge(a + r, 2, B - 4);
      for (let i = 0; i < 2; i++) {
        const c = b * B + Math.round(a) + i;
        w.hoch[c] = -22;
        for (let k = 0; k < 3; k++) w.rgb[c * 3 + k] = Math.round(w.rgb[c * 3 + k] * 0.4 + 30);
      }
    }
  }

  // ---------- Streichen ----------
  /** Ein Anstrich. p: { w, m (Maske), f: Farbe trocken, nass: Farbe nass, deck: Deckkraft, offen: Sekunden bis die Kante anzieht,
      grenz: ab dieser Schichtdicke läuft es, zone: Uint8Array der erlaubten Zellen oder null, leck(c): wie undicht das Band dort ist } */
  function anstrich(p) {
    const a = { p, dick: new Float32Array(N), alt: new Float32Array(N), ansatz: new Uint8Array(N), nasen: [], laeufer: 0, zeit: 0, takt: 0, weg: 0, voll: 0 };
    return a;
  }
  /** Werkzeug über die Wand ziehen. x, y in Zellen (Mitte), hb, hh halbe Maße, last 0 bis 1,5, quer: Rolle rutscht nur. Gibt die abgegebene Menge zurück. */
  function auftrag(a, x, y, hb, hh, last, quer = false) {
    const { p, dick, alt } = a, x0 = Math.max(0, Math.round(x - hb)), x1 = Math.min(B, Math.round(x + hb)), y0 = Math.max(0, Math.round(y - hh)), y1 = Math.min(H, Math.round(y + hh));
    const ziel = 128 * Math.sqrt(Math.max(0, last));
    let ab = 0;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      const c = j * B + i;
      if (p.m[c] || (p.zone && !p.zone[c])) continue;
      const rand = last > 1 && (i < x0 + 2 || i > x1 - 3) ? 1.18 : 1, z = ziel * rand * (0.94 + korn[c] * 0.09), t = dick[c];
      if (t > 18 && a.zeit - alt[c] > p.offen && z > t * 0.35) a.ansatz[c] = 1;
      const d = (z - t) * (z > t ? (quer ? 0.12 : 0.34) : 0.2);
      dick[c] = t + d;
      ab += d;
      if (t < 18 || a.zeit - alt[c] < p.offen) alt[c] = a.zeit;
    }
    // Wer einen Läufer rechtzeitig sieht, rollt ihn aus
    for (let n = a.nasen.length - 1; n >= 0; n--) {
      const s = a.nasen[n];
      if (s.x >= x0 && s.x < x1 && s.y >= y0 - 2 && s.y0 < y1 && a.zeit - s.t < 9) a.nasen.splice(n, 1);
    }
    a.voll += Math.max(0, ab);
    return ab;
  }
  /** Zeit vergeht: Zu dicke Stellen laufen herunter. */
  function laufen(a, dt) {
    a.zeit += dt;
    a.takt += dt;
    const { p, dick, alt } = a;
    if (a.takt > 0.25) {
      a.takt = 0;
      for (let n = 0; n < 900 && a.nasen.length < 16; n++) {
        const c = Math.floor(Math.random() * N), x = c % B;
        if (dick[c] < p.grenz || a.zeit - alt[c] < 1.3 || a.nasen.some((s) => Math.abs(s.x - x) < 5)) continue;
        a.nasen.push({ x, y0: Math.floor(c / B), y: Math.floor(c / B), ende: Math.floor(c / B) + 9 + Math.random() * 20, t: a.zeit });
        for (let i = -6; i <= 6; i++) if (x + i >= 0 && x + i < B) dick[c + i] *= 0.86;
      }
    }
    for (const s of a.nasen) if (s.y < Math.min(H - 1, s.ende)) s.y += dt * 7;
  }
  /** Trocknen: Aus dem nassen Film wird Farbe auf der Wand. */
  function trocknen(a) {
    const { p, dick } = a, w = p.w, neuF = p.f;
    for (const s of a.nasen) for (let y = Math.round(s.y0); y <= s.y; y++) {
      const c = y * B + s.x;
      if (p.m[c]) continue;
      w.hoch[c] = Math.min(60, w.hoch[c] + (y > s.y - 3 ? 15 : 9));
      dick[c] = Math.max(dick[c], 100);
    }
    let summe = 0, n = 0;
    for (let c = 0; c < N; c++) {
      if (p.m[c]) continue;
      if (!p.zone || p.zone[c]) { summe += a.ansatz[c]; n++; }
      if (dick[c] < 1) continue;
      const o = decke(dick[c], p.deck), an = a.ansatz[c] ? 0.955 : 1;
      for (let k = 0; k < 3; k++) w.rgb[c * 3 + k] = Math.round((w.rgb[c * 3 + k] * (1 - o) + neuF[k] * o) * an);
      w.frisch[c] = 1;
    }
    a.laeufer = a.nasen.length;
    return { laeufer: a.nasen.length, ansatz: n ? summe / n : 0 };
  }
  const decke = (t, deck) => 1 - Math.exp(-t * deck / 42);

  // ---------- Spachteln und Schleifen ----------
  /** Spachtel über die Stelle ziehen: Tiefes wird gefüllt, ein Grat bleibt stehen. */
  function spachtel(w, sp, x, y, hb, hh, m) {
    let was = 0;
    for (let j = Math.max(0, Math.round(y - hh)); j < Math.min(H, Math.round(y + hh)); j++) for (let i = Math.max(0, Math.round(x - hb)); i < Math.min(B, Math.round(x + hb)); i++) {
      const c = j * B + i, h = w.hoch[c];
      if (m[c]) continue;
      if (h < 1) {
        const n = Math.min(4, h + Math.max(3, Math.ceil(-h * 0.45)));
        if (h < -1) { sp.fuell[c] = Math.min(255, sp.fuell[c] + n - h); was++; }
        if (h < -1 || sp.fuell[c]) w.hoch[c] = n;
        else if (h > -2) w.hoch[c] = 3;
        const s = 226 + korn[c] * 5;
        w.rgb[c * 3] = s; w.rgb[c * 3 + 1] = s - 2; w.rgb[c * 3 + 2] = s - 8;
        w.frisch[c] = 2;
      } else if (w.frisch[c] === 2 && h > 3) w.hoch[c] = h - 1;
    }
    return was;
  }
  /** Spachtelmasse schwindet beim Trocknen, in tiefen Löchern sieht man das. */
  function schwinden(w, sp) { for (let c = 0; c < N; c++) if (sp.fuell[c] > 14) w.hoch[c] -= Math.round(sp.fuell[c] * 0.2); }
  function schleif(w, x, y, hb, hh, m, kraft = 1) {
    let was = 0;
    for (let j = Math.max(0, Math.round(y - hh)); j < Math.min(H, Math.round(y + hh)); j++) for (let i = Math.max(0, Math.round(x - hb)); i < Math.min(B, Math.round(x + hb)); i++) {
      const c = j * B + i;
      if (m[c]) continue;
      if (w.hoch[c] > 0) { w.hoch[c] = Math.max(0, w.hoch[c] - (Math.random() < 0.5 * kraft ? 1 : 0) - (kraft > 1 ? 1 : 0)); was++; }
    }
    return was;
  }

  // ---------- Prüfen ----------
  function pruefe(w, m, ziel, zone) {
    let n = 0, durch = 0, loecher = 0, hoecker = 0;
    for (let c = 0; c < N; c++) {
      if (m[c]) continue;
      if (w.hoch[c] < -5) loecher++;
      if (w.hoch[c] > 6) hoecker++;
      if (zone && !zone[c]) continue;
      n++;
      if (ziel && (c % 3 === 0)) {
        const f = [w.rgb[c * 3], w.rgb[c * 3 + 1], w.rgb[c * 3 + 2]];
        if (Math.abs(f[0] - ziel[0]) + Math.abs(f[1] - ziel[1]) + Math.abs(f[2] - ziel[2]) > 16) durch += 3;
      }
    }
    return { durch: n ? durch / n : 0, loecher, hoecker };
  }

  // ---------- Bild ----------
  let blatt = null, bctx = null, bild = null;
  /** Wand nach (x, y, b, h) zeichnen. o: { a: laufender Anstrich, licht: 0 bis 1 Streiflicht, m, fleck(c): Faktor } */
  function mal(ctx, w, x, y, b, h, o = {}) {
    if (!blatt) { blatt = document.createElement('canvas'); blatt.width = B; blatt.height = H; bctx = blatt.getContext('2d'); bild = bctx.createImageData(B, H); }
    const d = bild.data, a = o.a, li = 0.35 + (o.licht || 0) * 2.6, nass = a && a.p.nass, fl = o.schmutz;
    for (let c = 0, q = 0, r = 0; c < N; c++, q += 4, r += 3) {
      const xx = c % B, hh = w.hoch, g = ((xx < B - 1 ? hh[c + 1] : hh[c]) - (xx ? hh[c - 1] : hh[c])) * li + korn[c] * (1.4 + (o.licht || 0) * 2.2);
      let R = w.rgb[r], G = w.rgb[r + 1], Bl = w.rgb[r + 2], zu = 0;
      if (fl && fl[c]) { const z = fl[c] / 255, sf = o.schmutzfarbe; R += (sf[0] - R) * z; G += (sf[1] - G) * z; Bl += (sf[2] - Bl) * z; }
      if (a && a.dick[c] > 1) {
        const t = a.dick[c], ok = decke(t, a.p.deck), al = a.zeit - a.alt[c], tr = enge(al / (a.p.offen * 1.6), 0, 1), f = a.p.f;
        R += (nass[0] + (f[0] - nass[0]) * tr - R) * ok; G += (nass[1] + (f[1] - nass[1]) * tr - G) * ok; Bl += (nass[2] + (f[2] - nass[2]) * tr - Bl) * ok;
        if (t > a.p.grenz * 0.86) zu = 16;
        if (a.ansatz[c]) zu -= 9;
      }
      zu += g;
      d[q] = R + zu; d[q + 1] = G + zu; d[q + 2] = Bl + zu; d[q + 3] = o.m && o.m[c] ? 0 : 255;
    }
    bctx.putImageData(bild, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(blatt, x, y, b, h);
    if (a) for (const s of a.nasen) {
      const k = b / B, X = x + (s.x + 0.5) * k, Y = y + s.y * k;
      ctx.strokeStyle = Farbe.css(nass, 0.9); ctx.lineCap = 'round'; ctx.lineWidth = 1.6 * k;
      ctx.beginPath(); ctx.moveTo(X, y + s.y0 * k); ctx.lineTo(X, Y); ctx.stroke();
      ctx.fillStyle = Farbe.css(nass); ctx.beginPath(); ctx.arc(X, Y, 1.9 * k, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(X - 0.6 * k, Y - 0.5 * k, 0.6 * k, 0, 7); ctx.fill();
    }
  }

  // ---------- Speichern ----------
  const pack = (u) => { let s = ''; const v = new Uint8Array(u.buffer, u.byteOffset, u.byteLength); for (let i = 0; i < v.length; i += 8192) s += String.fromCharCode(...v.subarray(i, i + 8192)); return btoa(s); };
  const auf = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const packe = (w) => ({ rgb: pack(w.rgb), hoch: pack(w.hoch), frisch: pack(w.frisch) });
  const entpacke = (s) => ({ rgb: auf(s.rgb), hoch: new Int8Array(auf(s.hoch).buffer), frisch: auf(s.frisch) });

  const W = { B, H, N, korn, neu, fuelle, maske, loch, riss, anstrich, auftrag, laufen, trocknen, decke, spachtel, schwinden, schleif, pruefe, mal, packe, entpacke };
  if (typeof module !== 'undefined') module.exports = W; else window.Wand = W;
})();
