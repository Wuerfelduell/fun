/* Handspiele für Karosserie und Lack. Das Bauteil liegt als Raster auf einer Leinwand: Jede Zelle kennt ihre Lackdicke,
   ihren Schliff oder ihre Höhe. Patzer wie in handspiele.js: 0 = sauber, 1 = geht noch, ab 2 = Pfusch. */
(() => {
  const { enge, brumm, takt, halten, finger, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, drehe } = Griff, { mix } = CarArt, { box, disc, P, L } = Zeichne;
  const $ = (q) => document.querySelector(q), W = 340, O = '#23282b', rnd = (a, b) => a + Math.random() * (b - a), hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), komma = (x, n = 1) => x.toFixed(n).replace('.', ',');
  /** Lichtverlauf wie am ganzen Auto: q = 0 Dach, 1 Boden. Positiv heller, negativ dunkler */
  const licht = (q) => (q < .36 ? .28 - q / .36 * .18 : q < .5 ? .1 - (q - .36) / .14 * .1 : q < .74 ? -(q - .5) / .24 * .12 : -.12 - (q - .74) / .26 * .22);

  // ---------- Bauteil als Raster ----------
  const flaeche = (c, id) => [new Path2D(CarArt.path(c.body)), new Path2D(Karo.masse(c)[id])], merk = {};
  function abtasten(c, id, w, h, a, e, g) {
    const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d', { willReadFrequently: true }); x.setTransform(a, 0, 0, a, e, g);
    flaeche(c, id).forEach((p) => x.clip(p)); x.fillRect(-50, -400, 900, 500); return x.getImageData(0, 0, w, h).data;
  }
  /** Wohin das Bauteil auf einem Feld W x H kommt: { s, tx, ty } und seine Maße in cm */
  function lage(c, id, H, unten = 44) {
    const k = `${c.id}.${id}`;
    if (!merk[k]) { const d = abtasten(c, id, 560, 230, 1, 30, 215), b = [999, -999, 999, -999]; for (let i = 0; i < 560 * 230; i++) if (d[i * 4 + 3] > 120) { const X = i % 560 - 30, Y = Math.floor(i / 560) - 215; b[0] = Math.min(b[0], X); b[1] = Math.max(b[1], X + 1); b[2] = Math.min(b[2], Y); b[3] = Math.max(b[3], Y + 1); } merk[k] = b; }
    const [x0, x1, y0, y1] = merk[k], s = Math.min((W - 44) / (x1 - x0), (H - 34 - unten) / (y1 - y0));
    return { s, tx: W / 2 - s * (x0 + x1) / 2, ty: 26 + (H - 34 - unten) / 2 - s * (y0 + y1) / 2, x0, x1, y0, y1 };
  }
  function tafel(c, id, H, Z = 3) {
    const l = lage(c, id, H), { s, tx: ox, ty: oy } = l, nx = Math.ceil(W / Z), ny = Math.ceil(H / Z), N = nx * ny, d = abtasten(c, id, nx, ny, s / Z, ox / Z, oy / Z), drin = new Uint8Array(N), rand = new Uint8Array(N), quelle = new Int32Array(N).fill(-1); let n = 0;
    for (let i = 0; i < N; i++) if (d[i * 4 + 3] > 120) { drin[i] = 1; quelle[i] = i; n++; }
    const um = [1, -1, nx, -nx, nx + 1, nx - 1, -nx + 1, -nx - 1];
    for (let t = 1; t < 4; t++) for (let i = nx; i < N - nx; i++) if (drin[i] && !rand[i] && um.some((q) => (t === 1 ? !drin[i + q] : rand[i + q] === t - 1))) rand[i] = t;
    for (let t = 0; t < 2; t++) { const neu = []; for (let i = nx + 1; i < N - nx - 1; i++) if (quelle[i] < 0) { const q = um.find((z) => quelle[i + z] >= 0); if (q) neu.push([i, quelle[i + q]]); } neu.forEach(([i, q]) => { quelle[i] = q; }); }
    const hell = new Float32Array(ny), glz = new Float32Array(ny); for (let y = 0; y < ny; y++) { const q = 1 + ((y + .5) * Z - oy) / s / c.H; hell[y] = licht(enge(q, 0, 1)); glz[y] = Math.exp(-(((q - .33) / .035) ** 2)) * .5 + Math.exp(-(((q - .47) / .012) ** 2)) * .35 + .05; }
    const k = document.createElement('canvas'); k.width = nx; k.height = ny; const kx = k.getContext('2d'), img = kx.createImageData(nx, ny), px = img.data, aus = [0, 0, 0, 0, 0];
    const [P1, P2] = flaeche(c, id);
    const klipp = (x) => { x.save(); x.translate(ox, oy); x.scale(s, s); x.clip(P1); x.clip(P2); x.scale(1 / s, 1 / s); x.translate(-ox, -oy); };
    /** farbe(i, aus) schreibt [r, g, b, Glanz 0..1, Zusatzlicht] */
    function mal(x, farbe) {
      for (let y = 0, i = 0; y < ny; y++) for (let a = 0; a < nx; a++, i++) {
        const q = quelle[i]; if (q < 0) continue; aus[4] = 0; farbe(q, aus); const v = hell[y] * (.45 + aus[3] * .55) + aus[4], g = aus[3] * glz[y] * 230;
        for (let z = 0; z < 3; z++) px[i * 4 + z] = (v > 0 ? aus[z] + (255 - aus[z]) * v : aus[z] + (14 - aus[z]) * -v) + g; px[i * 4 + 3] = 255;
      }
      kx.putImageData(img, 0, 0); klipp(x); x.imageSmoothingEnabled = true; x.drawImage(k, 0, 0, nx * Z, ny * Z);
      x.translate(ox, oy); x.scale(s, s); x.strokeStyle = 'rgba(255,255,255,.32)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(0, 9 - c.belt); x.quadraticCurveTo(c.L / 2, -c.belt - 1, c.L, 7 - c.belt); x.stroke(); x.fillStyle = 'rgba(12,16,20,.06)'; x.beginPath(); x.moveTo(0, 11 - c.belt); x.quadraticCurveTo(c.L / 2, 1 - c.belt, c.L, 9 - c.belt); x.lineTo(c.L, 26 - c.belt); x.lineTo(0, 26 - c.belt); x.fill(); x.restore();
      x.save(); x.translate(ox, oy); x.scale(s, s); x.clip(P1); x.lineWidth = 2 / s; x.strokeStyle = 'rgba(12,16,20,.55)'; x.stroke(P2); x.restore(); x.save(); x.translate(ox, oy); x.scale(s, s); x.clip(P2); x.lineWidth = 2 / s; x.strokeStyle = 'rgba(12,16,20,.55)'; x.stroke(P1); x.restore();
    }
    return { ...l, nx, ny, N, Z, n, drin, rand, mal, klipp, um, ort: (X, Y) => [ox + X * s, oy + Y * s] };
  }
  /** Lackierkabine mit Bock, als fertiges Bild */
  function kabine(l, H) {
    const k = document.createElement('canvas'); k.width = W * 2; k.height = H * 2; const x = k.getContext('2d'); x.scale(2, 2); const b = H - 34;
    x.fillStyle = '#e4e8e1'; x.fillRect(0, 0, W, H); x.fillStyle = '#fbfcf4'; for (let i = 0; i < 3; i++) x.fillRect(18 + i * 108, 6, 88, 7); x.strokeStyle = '#d2d8cf'; x.lineWidth = 1.5; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(i * 68, 20); x.lineTo(i * 68, b); x.stroke(); }
    x.fillStyle = '#a9b0a9'; x.fillRect(0, b, W, H - b); x.strokeStyle = '#969d96'; for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo(i * 15, b + 5); x.lineTo(i * 15 - 5, H - 4); x.stroke(); }
    const [a, , , u] = [l.tx + l.x0 * l.s, 0, 0, l.ty + l.y1 * l.s], e = l.tx + l.x1 * l.s, m = l.ty + (l.y0 + l.y1) / 2 * l.s;
    x.strokeStyle = '#c98a12'; x.lineCap = 'round'; x.lineWidth = 7; [a + (e - a) * .22, a + (e - a) * .78].forEach((q) => { x.beginPath(); x.moveTo(q, m); x.lineTo(q, b + 8); x.moveTo(q - 15, b + 10); x.lineTo(q + 15, b + 10); x.stroke(); }); x.beginPath(); x.moveTo(a + (e - a) * .1, m); x.lineTo(e - (e - a) * .1, m); x.stroke();
    x.fillStyle = 'rgba(20,28,24,.16)'; x.beginPath(); x.ellipse(W / 2, Math.min(b + 14, u + 40), (e - a) * .46, 7, 0, 0, 7); x.fill(); return k;
  }
  /** Abgeklebte Stellen: Papier und Band in cm-Koordinaten */
  function papier(x, T, c, id) {
    x.save(); x.translate(T.tx, T.ty); x.scale(T.s, T.s);
    Karo.masken(c, id).forEach((q) => { if (q.papier) { x.fillStyle = '#cdb68a'; x.fill(new Path2D(q.papier)); x.strokeStyle = 'rgba(60,45,20,.25)'; x.lineWidth = .6; x.stroke(new Path2D(q.papier)); } x.strokeStyle = '#e3c25c'; x.lineJoin = 'round'; x.lineWidth = 3.4; x.stroke(new Path2D(q.pfad)); });
    x.restore();
  }
  /** Kratzer, Rost und Risse als eigenes Blatt über der Fläche. weg() radiert sie unter dem Werkzeug aus. */
  function schadenblatt(T, svg, H) {
    const k = document.createElement('canvas'), b = new Image(); k.width = W * 2; k.height = H * 2; const x = k.getContext('2d'); x.scale(2, 2);
    b.onload = () => { T.klipp(x); x.drawImage(b, 0, 0, W, H); x.restore(); };
    b.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}"><g transform="translate(${T.tx} ${T.ty}) scale(${T.s})">${svg}</g></svg>`)}`;
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); [[0, 1], [.35, .75], [.6, .35], [1, 0]].forEach(([a, q]) => g.addColorStop(a, `rgba(0,0,0,${q})`));
    return { k, weg(px, py, rx, ry, q) { x.save(); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = enge(q, 0, 1); x.translate(px, py); x.scale(rx, ry); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); } };
  }
  const leiste = (x, q, farbe = '#f2b632') => { x.fillStyle = 'rgba(36,49,43,.35)'; x.fillRect(10, 17, W - 20, 5); x.fillStyle = farbe; x.fillRect(10, 17, (W - 20) * enge(q, 0, 1), 5); };

  // ---------- Spritzen: ruhige Bahnen, ablüften, nächster Gang ----------
  const SPRITZ = {
    fueller: { titel: 'Füller spritzen', soll: 90, farbe: '#a7aca8', text: 'Zieh ruhige Bahnen, jede halb über der vorigen. Die Pistole sitzt über deinem Finger. Vor der Kante anfangen, hinter der Kante loslassen.' },
    basis: { titel: 'Basislack spritzen', soll: 17, text: 'Dünne, gleichmäßige Bahnen, jede halb über der vorigen. Zwischen den Gängen ablüften, bis alles matt ist.' },
    klar: { titel: 'Klarlack spritzen', soll: 48, text: 'Erst ein dünner Haftgang, ablüften, dann satt und gleichmäßig. Zu langsam, und der Lack läuft davon.' },
    beilack: { titel: 'Beilackieren', soll: 17, text: 'Lass den Farbton im Nachbarteil auslaufen: am Spalt decken, dann mit kurzen Zügen nach innen immer weniger. Die gestrichelte Linie ist die Grenze.' },
  };
  function spritzen(o, fertig) {
    const A = SPRITZ[o.art], H = 330, T = tafel(o.c, o.id, H), { N, Z, nx, ny, drin, n } = T, u = new Float32Array(N), w = new Float32Array(N), ruhe = new Float32Array(N), un = hex(o.unter), fa = hex(o.farbe || A.farbe), mt = !!o.metall && o.art === 'basis', bei = o.art === 'beilack', links = o.seite !== 'rechts';
    let erg = null, an = false, fp = null, lp = null, gang = 1, phase = 0, nasen = [], warn = 0, satt = 0, nebel = false, tropf = [], beruehrt = false, nass0 = 0, kocher = false, mahn = 0;
    const el = rahmen(`spritz_${o.art}`, { titel: A.titel, text: A.text, ...o, leinwand: [W, H], ab: () => { Ton.rausch(0); o.ab(); }, fertig: (f) => fertig(f, erg || { um: A.soll, nasen: 0 }) }, '', reihe(taste('Ablüften<small>6 min</small>', 'gluft', 'hell'), taste('Fertig', 'gk'))), x = el.getContext('2d'), rate = 3.7 * (o.rate || 1);
    const bg = kabine(T, H), alt = o.schaden ? schadenblatt(T, o.schaden, H) : null, pap = document.createElement('canvas'); pap.width = W * 2; pap.height = H * 2; if (o.maske) { const q = pap.getContext('2d'); q.scale(2, 2); papier(q, T, o.c, o.id); }
    // Zielmenge je Zelle: beim Beilackieren läuft sie zur Mitte hin aus
    const ax = (i) => { const q = ((i % nx) * Z - (T.tx + T.x0 * T.s)) / ((T.x1 - T.x0) * T.s); return links ? q : 1 - q; }, ziel = (i) => (bei ? enge(1.25 - ax(i) * 2.9, 0, 1) : 1);
    const werte = () => { let a = 0, b = 0, d = 0, k = 0, z = 0, dk = 0; for (let i = 0; i < N; i++) if (drin[i]) { const s = ziel(i); if (bei) { if (ax(i) < .18) { z++; if (u[i] < .55) d++; } else if (ax(i) > .62) { k++; if (u[i] > .22) dk++; } } else { a += u[i]; b += u[i] * u[i]; z++; if (u[i] < .58 * s) d++; if (u[i] > 1.75) dk++; } } if (bei) return { duenn: d / z, zuviel: dk / k, mittel: 1, streu: 0 }; const m = a / z; return { mittel: m, streu: m ? Math.sqrt(Math.max(0, b / z - m * m)) / m : 0, duenn: d / z, dick: dk / z }; };
    const spruehen = (px, py, t) => {
      const sx = nebel ? 20 : 10, sy = nebel ? 32 : 23, r = rate * t * (nebel ? .16 : 1), x0 = Math.max(0, Math.floor((px - sx * 2.6) / Z)), x1 = Math.min(nx - 1, Math.ceil((px + sx * 2.6) / Z)), y0 = Math.max(0, Math.floor((py - sy * 2.6) / Z)), y1 = Math.min(ny - 1, Math.ceil((py + sy * 2.6) / Z)); let mx = 0;
      for (let y = y0; y <= y1; y++) for (let a = x0; a <= x1; a++) {
        const i = y * nx + a; if (!drin[i]) continue; const dx = (a + .5) * Z - px, dy = (y + .5) * Z - py, g = r * Math.exp(-dx * dx / (2 * sx * sx) - dy * dy / (2 * sy * sy)); if (g < .0004) continue;
        u[i] += g; w[i] += g; beruehrt = true; if (nebel) ruhe[i] = Math.min(1, ruhe[i] + g * 9); if (w[i] > mx) mx = w[i];
        if (w[i] > 1.12 && nasen.length < 9 && !nasen.some((q) => Math.abs(q.x - a * Z) < 17 && Math.abs(q.y - y * Z) < 46)) { nasen.push({ x: a * Z, y: y * Z, l: 0, m: rnd(18, 40), b: rnd(2.2, 3.6) }); Ton.nein(); brumm(60); sag('Läufer! Zu lang auf einer Stelle, jetzt rinnt es. Schneller ziehen, zwischendurch ablüften.', 'rot'); }
      }
      satt = Math.max(satt * .9, mx); if (alt && o.art !== 'klar') alt.weg(px, py, sx * 2.3, sy * 2.3, 1 - Math.exp(-r * 4));
    };
    finger(el, { ab: (p) => { if (vorbei() || phase) return; fp = p; lp = p.slice(); an = true; Ton.rausch(5200, .045); }, zug: (p) => { fp = p; }, auf: () => { an = false; Ton.rausch(0); } });
    $('#gluft').onclick = () => { if (phase || vorbei()) return; if (!beruehrt) return sag('Da ist noch nichts, was ablüften könnte.'); phase = 1; an = false; Ton.rausch(0); let q = 0; for (let i = 0; i < N; i++) if (drin[i]) q += w[i]; nass0 = q / n; if (o.art === 'klar' && nass0 > .82) kocher = true; sag('Die Lösemittel verdunsten …'); };
    const ende = () => {
      const v = werte(); if (vorbei() || phase) return;
      if (v.duenn > (bei ? .15 : .1) && mahn < 2) { mahn++; Ton.nein(); return sag(o.art === 'klar' ? `Auf ${Math.round(v.duenn * 100)} % der Fläche ist kaum Klarlack. Die matten Stellen brauchen noch einen Gang.` : `Auf ${Math.round(v.duenn * 100)} % der Fläche scheint es noch durch. Da muss noch ein Gang drauf.`, 'rot'); }
      let q = 0; for (let i = 0; i < N; i++) if (drin[i]) q += w[i]; if (o.art === 'klar' && q / n > .82) kocher = true;
      const wolken = mt && v.streu * (1 - .75 * ruheMittel()) > .3, duenn = v.duenn > .1, dick = v.dick > .12 || v.mittel > 1.6; Ton.rausch(0);
      erg = { um: Math.round(v.mittel * A.soll), nasen: nasen.length, duenn, dick, wolken, kocher, zuviel: v.zuviel > .12 }; const f = Math.min(3, nasen.length + (duenn ? 1 : 0) + (dick ? 1 : 0) + (wolken ? 1 : 0) + (kocher ? 1 : 0) + (erg.zuviel ? 1 : 0));
      schluss(f, bei ? (erg.zuviel ? 'Der Übergang ist zu hart, man sieht ihn von der Seite.' : f ? '' : 'Der Übergang ist unsichtbar.') : f ? `${erg.um} µm im Schnitt. ${nasen.length ? `${nasen.length === 1 ? 'Ein Läufer' : `${nasen.length} Läufer`} drin. ` : ''}${wolken ? 'Wolkig: Metallic braucht am Ende einen Nebelgang. ' : ''}${kocher ? 'Zu nass aufgetragen, die Lösemittel kochen durch. ' : ''}${dick ? 'Zu dick.' : ''}${duenn ? 'Stellenweise zu dünn.' : ''}` : `${erg.um} µm, überall gleich. Wie aus der Fabrik.`);
    };
    const ruheMittel = () => { let a = 0; for (let i = 0; i < N; i++) if (drin[i]) a += ruhe[i]; return a / n; };
    $('#gk').onclick = ende;
    // Metallic: nach zwei Gängen gibt es den Nebelgang
    const nebeltaste = () => { if (!mt || $('#gnebel') || gang < 3) return; $('#gluft').insertAdjacentHTML('afterend', taste('Nebelgang<small>1 bar</small>', 'gnebel', 'hell')); $('#gnebel').onclick = () => { nebel = !nebel; $('#gnebel').classList.toggle('gelb', nebel); $('#gnebel').classList.toggle('hell', !nebel); sag(nebel ? 'Weniger Druck, mehr Abstand: ein feiner Nebel über alles. Der legt die Metallplättchen gleichmäßig.' : 'Wieder normaler Druck.'); }; };
    let mitte = 0, tz = 0;
    const klar = o.art === 'klar', dumpf = hex(mix(o.unter, '#8e9492', .22));
    takt(el, (dt) => {
      if (vorbei() && !an) { /* letztes Bild stehen lassen */ }
      if (an && fp && !phase) { const p = [fp[0], fp[1] - 62], a = lp ? [lp[0], lp[1] - 62] : p, st = Math.max(1, Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 5)); for (let i = 1; i <= st; i++) spruehen(a[0] + (p[0] - a[0]) * i / st, a[1] + (p[1] - a[1]) * i / st, dt / st); lp = fp.slice(); if (Math.random() < dt * 40) tropf.push({ x: p[0] + rnd(-20, 20), y: p[1] + rnd(-34, 34), t: .35 }); } else satt *= .92;
      if (phase) { let q = 0; for (let i = 0; i < N; i++) if (w[i] > 0) { w[i] = Math.max(0, w[i] - dt * (nass0 * .55 + .28)); q = Math.max(q, w[i]); } if (q <= .01) { phase = 0; gang++; Ton.klick(); nebeltaste(); sag(o.art === 'klar' ? 'Klebrig, aber es fädelt nicht mehr.' : 'Matt abgelüftet.', 'gut'); if (o.zeit) o.zeit(6); } }
      nasen.forEach((q) => { q.l = Math.min(q.m, q.l + dt * 9); });
      if ((tz += dt) > .4) { tz = 0; mitte = werte().mittel; }
      x.drawImage(bg, 0, 0, W, H);
      T.mal(x, (i, a) => {
        const d = u[i], nq = Math.min(1, w[i] * 1.8);
        if (klar) { const q = 1 - Math.exp(-d * 3.1); a[0] = dumpf[0] + (fa[0] - dumpf[0]) * q; a[1] = dumpf[1] + (fa[1] - dumpf[1]) * q; a[2] = dumpf[2] + (fa[2] - dumpf[2]) * q; a[3] = q * .95; } else {
          const q = 1 - Math.exp(-d * (o.art === 'fueller' ? 4.2 : 3.6)); a[0] = un[0] + (fa[0] - un[0]) * q; a[1] = un[1] + (fa[1] - un[1]) * q; a[2] = un[2] + (fa[2] - un[2]) * q; a[3] = bei ? .5 : nq * .7;
          if (mt && mitte > .2) a[4] = enge((d - mitte) * -.22, -.12, .12) * (1 - ruhe[i] * .8) * q;
        }
      });
      if (alt) x.drawImage(alt.k, 0, 0, W, H); if (o.maske) x.drawImage(pap, 0, 0, W, H);
      if (bei) { const g = T.tx + (links ? T.x0 + (T.x1 - T.x0) * .62 : T.x1 - (T.x1 - T.x0) * .62) * T.s; x.strokeStyle = '#c23a2d'; x.lineWidth = 2; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(g, 30); x.lineTo(g, H - 46); x.stroke(); x.setLineDash([]); }
      nasen.forEach((q) => { if (q.l < 2) return; x.fillStyle = klar ? 'rgba(255,255,255,.35)' : 'rgba(10,14,16,.24)'; x.beginPath(); x.moveTo(q.x - q.b * .5, q.y); x.quadraticCurveTo(q.x - q.b * .6, q.y + q.l * .7, q.x - q.b, q.y + q.l); x.arc(q.x, q.y + q.l, q.b, Math.PI, 0, true); x.quadraticCurveTo(q.x + q.b * .6, q.y + q.l * .7, q.x + q.b * .5, q.y); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(q.x - 1, q.y + q.l - 1, 1, 0, 7); x.fill(); });
      tropf = tropf.filter((q) => (q.t -= dt) > 0);
      if (fp && !vorbei()) { const [a, b] = [fp[0], fp[1] - 62]; if (an) { const g = x.createRadialGradient(a, b, 2, a, b, 40), [r1, g1, b1] = klar ? [255, 255, 255] : fa; g.addColorStop(0, `rgba(${r1},${g1},${b1},.55)`); g.addColorStop(1, `rgba(${r1},${g1},${b1},0)`); x.fillStyle = g; x.save(); x.translate(a, b); x.scale(.55, 1.1); x.translate(-a, -b); x.beginPath(); x.arc(a, b, 40, 0, 7); x.fill(); x.restore(); x.fillStyle = `rgba(${r1},${g1},${b1},.8)`; tropf.forEach((q) => x.fillRect(q.x, q.y, 1.6, 1.6)); }
        pistole(x, a, b, satt, an); }
      const v = tz === 0 ? werte() : null; if (v) el.dataset.duenn = v.duenn.toFixed(3); leiste(x, 1 - (el.dataset.duenn === undefined ? 1 : +el.dataset.duenn)); x.fillStyle = '#24312b'; x.font = "600 15px 'Barlow Condensed'"; x.fillText(nebel ? 'Nebelgang' : `Gang ${gang}`, 11, 36);
      return true;
    });
    el.probe = { u, w, T, werte, nasen };
  }
  /** Spritzpistole von hinten. Der Ring zeigt, wie nass es unter der Düse ist. */
  function pistole(x, a, b, satt, an) {
    x.save(); x.translate(a, b); x.lineWidth = 4; x.strokeStyle = 'rgba(35,40,43,.35)'; x.beginPath(); x.ellipse(0, 0, 13, 32, 0, 0, 7); x.stroke(); if (satt > .05) { x.strokeStyle = satt > .95 ? '#c23a2d' : satt > .72 ? '#f2b632' : '#57b36a'; x.beginPath(); x.ellipse(0, 0, 13, 32, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * enge(satt / 1.1, 0, 1)); x.stroke(); }
    x.translate(0, 45); x.lineWidth = 1.6; x.strokeStyle = O; x.fillStyle = '#c23a2d'; x.beginPath(); x.moveTo(-7, 14); x.lineTo(7, 14); x.lineTo(9, 58); x.lineTo(-9, 58); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#c5cccf'; x.beginPath(); x.arc(0, 6, 13, 0, 7); x.fill(); x.stroke(); x.fillStyle = an ? '#f2b632' : '#59646a'; x.beginPath(); x.arc(0, 6, 5, 0, 7); x.fill(); x.strokeStyle = '#33393d'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 60); x.quadraticCurveTo(3, 90, 30, 120); x.stroke(); x.restore();
  }

  // ---------- Reiben: schleifen, entfetten, kneten, polieren, Spachtel ziehen ----------
  /** o: { spiel, titel, text, id, fleck: {x, y, r} in cm oder nichts, start(i, x, y) → 0..1, pixel(i, m, v, aus), geraet, kraft, r, grenze, hitze, topf, gut, schaden: svg, nimmt } */
  function reiben(o, fertig) {
    const H = 300, T = tafel(o.c, o.id, H), { N, Z, nx, ny, drin, rand } = T, m = new Float32Array(N), v = new Float32Array(N), fl = o.fleck ? { p: T.ort(o.fleck.x, o.fleck.y), r: o.fleck.r * T.s } : null, zone = new Uint8Array(N); let k = 0, erg = null, fp = null, an = false, hitze = 0, brand = [], w = 0, zeit = 0, tempo = 0, mahn = 0, uhr = 0, f = 0;
    for (let i = 0; i < N; i++) if (drin[i]) { const a = (i % nx + .5) * Z, b = (Math.floor(i / nx) + .5) * Z, q = fl ? Math.hypot(a - fl.p[0], b - fl.p[1]) / fl.r : 0; m[i] = q < 1 ? o.start(i, a, b, q) : 0; if (m[i] > .02) { zone[i] = 1; k++; } }
    const el = rahmen(o.spiel, { ...o, leinwand: [W, H], ab: () => { Ton.rausch(0); o.ab(); }, fertig: (q) => fertig(q, erg || { durch: 0, rest: 0 }) }, '', reihe(taste(o.taste || 'Reicht so', 'gk', 'hell'))), x = el.getContext('2d'), bg = kabine(T, H), alt = o.schaden ? schadenblatt(T, o.schaden, H) : null, R = o.r || 27, kraft = o.kraft || 1 / 34, grenze = o.grenze || 1e9;
    const stand = () => { let a = 0, d = 0, s = 0; for (let i = 0; i < N; i++) if (drin[i]) { if (zone[i]) a += m[i]; s++; if (v[i] * (rand[i] ? 1.9 : 1) > grenze) d++; } return { rest: a / Math.max(1, k), durch: d / s }; };
    const zu = () => {
      const s = stand(); if (vorbei()) return; const lim = o.lim || [.05, .16]; if (s.rest > lim[1] && mahn < 1) { mahn++; Ton.nein(); return sag(o.fehlt || `Da fehlt noch etwas: ${Math.round(s.rest * 100)} % sind noch übrig.`, 'rot'); }
      Ton.rausch(0); const q = f + brand.length + (s.rest > lim[1] ? 2 : s.rest > lim[0] ? 1 : 0) + (s.durch > .035 ? 2 : s.durch > .008 ? 1 : 0); erg = { durch: s.durch, rest: s.rest, brand: brand.length };
      schluss(Math.min(3, q), s.durch > .008 ? o.durchText || 'An den Kanten durchgeschliffen. Dort schaut die Schicht darunter heraus.' : brand.length ? 'Verbrannt! Zu lang auf einer Stelle poliert.' : s.rest > lim[0] ? o.restText || 'Nicht ganz fertig geworden.' : q ? '' : o.gut);
    };
    $('#gk').onclick = zu;
    const reib = (px, py, d) => {
      const c0 = Math.max(0, Math.floor((px - R) / Z)), c1 = Math.min(nx - 1, Math.ceil((px + R) / Z)), z0 = Math.max(0, Math.floor((py - R) / Z)), z1 = Math.min(ny - 1, Math.ceil((py + R) / Z));
      for (let y = z0; y <= z1; y++) for (let a = c0; a <= c1; a++) { const i = y * nx + a; if (!drin[i]) continue; const q = Math.hypot((a + .5) * Z - px, (y + .5) * Z - py) / R; if (q > 1) continue; const g = d * (1 - q * q * .7); v[i] += g; if (zone[i]) m[i] = Math.max(0, m[i] - g * kraft * (o.kante && rand[i] ? 1.4 : 1)); }
      if (alt && o.nimmt) alt.weg(px, py, R * 1.2, R * 1.2, d * kraft * 3);
    };
    finger(el, {
      ab: (p) => { fp = p; an = true; if (o.geraet !== 'tuch' && o.geraet !== 'knete' && o.geraet !== 'spatel') Ton.rausch(o.geraet === 'klotz' ? 2600 : 1100, .001); reib(p[0], p[1], 3); },
      zug: (p, d) => { if (vorbei()) return; const l = Math.hypot(...d), st = Math.max(1, Math.ceil(l / 8)); if (o.topf && zeit > o.topf) return; for (let i = 1; i <= st; i++) reib(fp[0] + (p[0] - fp[0]) * i / st, fp[1] + (p[1] - fp[1]) * i / st, l / st); fp = p; w += l; tempo += l; if (w > 24) { w = 0; if (['tuch', 'knete', 'spatel'].includes(o.geraet)) Ton.wisch(); } },
      auf: () => { an = false; Ton.rausch(0); },
    });
    takt(el, (dt) => {
      if (vorbei()) { Ton.rausch(0); } const sp = tempo / Math.max(dt, .001); tempo = 0; zeit += an || o.topf ? dt : 0;
      if (an && !vorbei() && ['klotz', 'exzenter', 'polier'].includes(o.geraet)) Ton.rausch(o.geraet === 'klotz' ? 2600 : o.geraet === 'polier' ? 420 : 1100, o.geraet === 'klotz' ? enge(sp / 9000, 0, .05) : .035);
      if (o.hitze && !vorbei()) { hitze = enge(hitze + (an ? (sp < 70 ? .62 : -.35) : -.5) * dt, 0, 1); if (hitze >= 1) { hitze = .3; brand.push(fp.slice()); Ton.nein(); brumm(80); sag('Zu heiß! Die Maschine muss immer in Bewegung bleiben.', 'rot'); } }
      if (o.topf && zeit > o.topf && !vorbei() && !f) { f = 1; Ton.nein(); sag('Der Härter hat angezogen. Jetzt reißt der Spachtel nur noch Krümel.', 'rot'); mahn = 1; }
      x.drawImage(bg, 0, 0, W, H); T.mal(x, (i, a) => { const q = v[i] * (rand[i] ? 1.9 : 1); o.pixel(i, m[i], q > grenze ? -1 : v[i], a, zone[i]); });
      const s = stand(); if (alt) { x.globalAlpha = o.nimmt ? enge(s.rest * 3 - .1, 0, 1) : 1; x.drawImage(alt.k, 0, 0, W, H); x.globalAlpha = 1; }
      if (o.maske) papier(x, T, o.c, o.id); if (o.dazu) o.dazu(x, T, m, v);
      brand.forEach((q) => { x.fillStyle = 'rgba(60,40,30,.4)'; x.beginPath(); x.ellipse(q[0], q[1], 13, 9, .4, 0, 7); x.fill(); });
      if (fl && !vorbei()) { x.strokeStyle = 'rgba(242,182,50,.9)'; x.lineWidth = 2; x.setLineDash([5, 6]); x.beginPath(); x.arc(fl.p[0], fl.p[1], fl.r + 3, 0, 7); x.stroke(); x.setLineDash([]); }
      if (fp && !vorbei()) geraet(x, o.geraet, fp, R, an, o.hitze ? hitze : 0);
      leiste(x, 1 - s.rest, o.topf && zeit > o.topf * .7 ? '#c23a2d' : undefined); if (o.topf) { x.fillStyle = '#24312b'; x.font = "600 15px 'Barlow Condensed'"; x.fillText(`Topfzeit ${Math.max(0, Math.ceil((o.topf - zeit) * 5 / o.topf))} min`, 11, 36); }
      if (s.rest < (o.auto || .018) && !vorbei() && !an) zu(); if (s.rest < (o.auto || .018) / 2 && !vorbei()) { an = false; zu(); } return true;
    });
    el.probe = { m, v, T, stand, fl, zone };
  }
  function geraet(x, art, p, R, an, hitze) {
    x.save(); x.translate(p[0], p[1]); x.lineWidth = 1.6; x.strokeStyle = O; const wackel = an && (art === 'exzenter' || art === 'polier') ? rnd(-1.2, 1.2) : 0; x.translate(wackel, wackel);
    if (art === 'klotz') { x.fillStyle = '#d9a441'; x.beginPath(); x.roundRect(-R, -R * .55, R * 2, R * 1.1, 6); x.fill(); x.stroke(); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(-R + 3, R * .3, R * 2 - 6, 4); } else if (art === 'tuch') { x.fillStyle = '#f4f6f2'; x.beginPath(); x.moveTo(-R, -6); x.quadraticCurveTo(-R * .5, -R, 4, -R * .8); x.quadraticCurveTo(R, -R * .7, R * .9, 4); x.quadraticCurveTo(R * .8, R * .9, 0, R * .8); x.quadraticCurveTo(-R * .9, R * .7, -R, -6); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-R * .5, -4); x.quadraticCurveTo(0, 6, R * .5, -8); x.stroke(); } else if (art === 'knete') { x.fillStyle = '#4f86b8'; x.beginPath(); x.ellipse(0, 0, R * .8, R * .6, .2, 0, 7); x.fill(); x.stroke(); } else if (art === 'spatel') { x.fillStyle = '#c5cccf'; x.beginPath(); x.roundRect(-R, -8, R * 2, 15, 2); x.fill(); x.stroke(); x.fillStyle = '#b98a52'; x.beginPath(); x.roundRect(-13, 7, 26, 40, 6); x.fill(); x.stroke(); } else {
      const pol = art === 'polier'; x.fillStyle = pol ? '#f2b632' : '#3a4145'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); x.stroke(); x.fillStyle = pol ? '#3a4145' : '#c23a2d'; x.beginPath(); x.arc(0, 0, R * .58, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.roundRect(-9, R * .4, 18, 52, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(-R * .18, -R * .18, R * .2, 0, 7); x.fill();
      if (hitze > .05) { x.strokeStyle = hitze > .66 ? '#c23a2d' : '#f2b632'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, R + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hitze); x.stroke(); } }
    x.restore();
  }
  const setz = (a, q, g) => { a[0] = q[0]; a[1] = q[1]; a[2] = q[2]; a[3] = g; }, blend = (a, p, q, t, g) => { a[0] = p[0] + (q[0] - p[0]) * t; a[1] = p[1] + (q[1] - p[1]) * t; a[2] = p[2] + (q[2] - p[2]) * t; a[3] = g; };
  const korn = (i) => { const h = Math.sin(i * 127.1) * 43758.5453; return h - Math.floor(h); };

  /** Schleifen. art: grob (bis aufs Blech), form (Spachtel), fein (Kontrollschwarz auf Füller), matt (Lack anschleifen), finish (Staub und Läufer) */
  function schleifen(o, fertig) {
    const ex = Spiel.hat('exzenter'), ger = o.art === 'finish' || !ex ? 'klotz' : 'exzenter', r = ger === 'exzenter' ? 32 : 26, stark = ger === 'exzenter' ? 1.45 : 1, col = hex(o.farbe), basis = { ...o, geraet: ger, r, spiel: `schleif_${o.art}` };
    if (o.art === 'grob') {
      const S = o.schichten.map(hex); return reiben({ ...basis, titel: `Schleifen mit ${o.korn}`, text: o.text || 'Kreis über der Stelle, bis blankes Blech glänzt. Außen sollen die alten Schichten sanft auslaufen.', kraft: stark / 150, auto: .03, lim: [.07, .2], start: (i, a, b, q) => (q < .6 ? 1 : 0), pixel: (i, m, v, a, z) => { const w = enge(Math.max(z ? 1 - m : 0, Math.abs(v) * stark / 150 * .98), 0, 1), t = w * (S.length - 1) + (w > .02 ? korn(i) * .16 : 0), k = Math.min(S.length - 1, Math.floor(t)); if (t < .12) setz(a, col, .85); else { setz(a, S[k], k === S.length - 1 ? .35 : .05); a[4] = (korn(i + 7) - .5) * .06; } }, gut: 'Blank bis auf den Grund, die Ränder laufen weich aus.', fehlt: 'In der Mitte sitzt noch alter Lack.' }, fertig);
    }
    if (o.art === 'form') { const sp = hex('#cdbf96'), ring = hex(o.rundum); return reiben({ ...basis, titel: `Spachtel schleifen, ${o.korn}`, text: 'Das schwarze Pulver zeigt, wo es noch hoch oder rau ist. Schleif, bis alles Schwarze weg ist, aber nicht tiefer.', kraft: stark / 62, start: (i, a, b, q) => (q < .82 ? .55 + korn(i) * .45 : 0), pixel: (i, m, v, a, z) => { if (!z) return setz(a, ring, .1); const s = m * (.35 + korn(i + 3) * .65); blend(a, sp, [34, 36, 38], enge(s, 0, .85), .04); }, gut: 'Mit der flachen Hand ist nichts mehr zu spüren.', fehlt: 'Da ist noch Schwarz in den Tälern.' }, fertig); }
    if (o.art === 'fein') return reiben({ ...basis, fleck: null, titel: `Füller schleifen, ${o.korn}`, text: 'Das Kontrollschwarz muss überall verschwinden. An den Kanten nur einmal leicht drüber, dort ist die Schicht am dünnsten.', kraft: stark / 40, grenze: ger === 'exzenter' ? 320 : 380, kante: 1, start: (i) => .5 + korn(i) * .5, pixel: (i, m, v, a) => { if (v < 0) return setz(a, [196, 202, 204], .3); const s = m * (.25 + korn(i + 3) * .75); blend(a, col, [30, 33, 35], enge(s, 0, .8), .12); }, gut: 'Glatt wie eine Eierschale. Kein Schwarz mehr.', fehlt: 'Wo es schwarz ist, war das Papier noch nicht.' }, fertig);
    if (o.art === 'matt') { const mt = hex(CarArt.mix(o.farbe, '#d6dad6', .2)); return reiben({ ...basis, fleck: null, titel: `Anschleifen, ${o.korn}`, text: 'Auf Glanz hält nichts. Schleif, bis die ganze Fläche gleichmäßig matt ist. Vorsicht an den Kanten.', kraft: stark / 34, grenze: ger === 'exzenter' ? 320 : 380, kante: 1, start: () => 1, pixel: (i, m, v, a) => { if (v < 0) return setz(a, [188, 194, 192], .2); blend(a, mt, col, enge(m, 0, 1), enge(m, 0, 1) * .9); }, gut: 'Gleichmäßig matt.', fehlt: 'Da glänzt es noch.' }, fertig); }
    const D = Array.from({ length: o.punkte || 5 }, () => [Math.random(), Math.random()]); // finish: einzelne Staubpickel und Läufer
    return reiben({ ...basis, fleck: null, r: 21, titel: 'Staub und Läufer herausschleifen', text: 'P2000, viel Wasser, nur auf den Pickeln. Alles andere bleibt in Ruhe, der Klarlack ist dünner als ein Haar.', kraft: 1 / 60, grenze: 330, start: (i, a, b) => { const T = o.T || (o.T = lage(o.c, o.id, 300)); return D.some(([p, q]) => Math.hypot(a - (T.tx + (T.x0 + (T.x1 - T.x0) * (.2 + p * .6)) * T.s), b - (T.ty + (T.y0 + (T.y1 - T.y0) * (.28 + q * .44)) * T.s)) < 6.5) ? 1 : 0; }, pixel: (i, m, v, a, z) => { if (v < 0) return setz(a, [205, 208, 204], .1); const q = enge(v / 40, 0, 1); blend(a, col, [220, 224, 222], q * .2, .95 - q * .75); if (z && m > .05) a[4] = m * .5; }, gut: 'Alles plan.', durchText: 'Durch den Klarlack geschliffen.', fehlt: 'Da stehen noch Pickel.' }, fertig);
  }
  const entfetten = (o, fertig) => { const col = hex(o.farbe); reiben({ spiel: 'entfetten', titel: 'Entfetten', text: 'Mit dem nassen Tuch auftragen und gleich mit dem trockenen abnehmen. Ein Fingerabdruck reicht für einen Krater im Lack.', geraet: 'tuch', r: 34, kraft: 1 / 34, auto: .03, lim: [.08, .22], start: (i, a, b) => .55 + .45 * Math.abs(Math.sin(a * .07 + b * .05)), pixel: (i, m, v, a) => { setz(a, col, o.glanz); a[4] = m * .16 * (.5 + korn(i) * .5); if (v > 0 && m < .3) a[4] = -.03; }, gut: 'Fettfrei.', fehlt: 'Da sind noch Schlieren.', ...o, fleck: null }, fertig); };
  const kneten = (o, fertig) => { const col = hex(o.farbe); reiben({ spiel: 'kneten', titel: 'Kneten', text: 'Gleitmittel drauf und die Knete ohne Druck über den Lack schieben. Sie zieht heraus, was festsitzt.', geraet: 'knete', r: 27, kraft: 1 / 46, auto: .02, start: (i) => (korn(i) > .93 ? 1 : 0), pixel: (i, m, v, a, z) => { if (z && m > .1) blend(a, col, o.eisen ? [178, 92, 34] : [120, 126, 122], m * .9, .5); else setz(a, col, .85); }, gut: 'Glatt wie Glas, der Plastiktütentest besteht.', fehlt: 'Es fühlt sich noch rau an.', ...o, fleck: null }, fertig); };
  const polieren = (o, fertig) => { const col = hex(o.farbe), st = hex(CarArt.mix(o.farbe, '#e6e4e0', o.kreide ? .5 : .3)); reiben({ spiel: 'polieren', titel: 'Polieren', text: 'Mit dem Schwamm in Bewegung bleiben, Bahn für Bahn. Wer stehen bleibt, verbrennt den Klarlack.', geraet: 'polier', r: 34, kraft: 1 / 88, hitze: 1, auto: .03, lim: [.07, .2], start: (i) => .75 + korn(i) * .25, pixel: (i, m, v, a) => { blend(a, col, st, enge(m, 0, 1), 1 - m * .85); }, gut: 'Spiegelt. Du siehst dich selbst grinsen.', fehlt: 'Da ist es noch stumpf.', ...o, fleck: o.kreide || !o.fleck ? null : { ...o.fleck, r: o.fleck.r * 1.7 } }, fertig); };
  /** Spachtel: erst Härter dosieren, dann ziehen */
  function spachteln(o, fertig) {
    haerter({ ...o }, (f1, zuviel) => { const sp = hex('#cdbf96'), ring = hex(o.rundum), bl = hex(o.grund || '#a9b2b6'); reiben({ spiel: 'spachteln', titel: 'Spachtel ziehen', text: 'Fest über die Stelle ziehen, bis das Tal voll ist. Er bindet in fünf Minuten ab, also zügig.', geraet: 'spatel', r: 25, kraft: 1 / 58, topf: 15, auto: .02, lim: [.06, .2], start: (i, a, b, q) => (q < .8 ? 1 - q * .3 : 0), pixel: (i, m, v, a, z) => { if (!z) return setz(a, ring, .1); blend(a, sp, bl, enge(m, 0, 1), .06); a[4] = -m * .22; }, gut: 'Voll, dünn und ohne Luftblasen.', fehlt: 'Das Tal ist noch nicht voll.', restText: 'Da bleiben Löcher. Die sieht man später im Glanz.', ...o }, (f2, e) => fertig(Math.min(3, f1 + f2), { ...e, haerter: zuviel })); });
  }
  function haerter(o, weiter) {
    let v = 0, an = false; const X = (p) => 40 + p / 5 * 220;
    rahmen('haerter', { ...o, titel: 'Härter zugeben', text: 'Zwei Prozent, das ist ein Strang so lang wie die Spachtelkugel breit ist. Zu wenig bleibt weich, zu viel blutet gelb durch den Lack.', fertig: (f) => weiter(f, v > 3.1) }, Griff.grundbild('#dfe4da') + P('M52 150q-10 -46 46 -58t104 10q50 22 26 58t-92 26t-84 -36z', '#cdbf96') + L('M96 118q40 -16 92 0', '#fff', 5, .4) + '<path id="hs" d="M84 132h0" stroke="#c23a2d" stroke-width="9" stroke-linecap="round"/>' + `<rect x="40" y="26" width="220" height="16" rx="8" fill="#24312b"/><rect x="${X(1.6)}" y="26" width="${X(2.5) - X(1.6)}" height="16" fill="#57b36a"/><path id="hz" d="M0 20v28" stroke="#f2b632" stroke-width="5" stroke-linecap="round"/>` + [0, 1, 2, 3, 4, 5].map((i) => tx(X(i), 62, `${i} %`, 14)).join(''), reihe(taste('Halten: Tube drücken')));
    const mal = () => { drehe('#hz', `translate(${X(Math.min(5, v))} 0)`); at('#hs', { d: `M84 132q20 -14 ${Math.min(140, v * 44).toFixed(1)} -4` }); }; mal();
    halten([$('#gk'), $('#gs')], (dt) => { if (vorbei()) return; an = true; v += dt * 1.25; mal(); if (Math.random() < dt * 9) Ton.blubb(); }, () => { if (vorbei() || !an || v < .5) return; const ok = v >= 1.6 && v <= 2.5; schluss(ok ? 0 : v < 1.2 || v > 3.1 ? 2 : 1, ok ? 'Einfarbig durchkneten, keine Schlieren. Fertig.' : v < 1.6 ? `${komma(v)} %. Der bleibt lang weich.` : `${komma(v)} %. Zu viel, das Peroxid kann später durchschlagen.`); });
  }

  // ---------- Ausbeulen: am Spiegelbild arbeiten ----------
  function beule(o, fertig) {
    const H = 300, Z = 2, T = tafel(o.c, o.id, H, Z), { N, nx, ny, drin } = T, h = new Float32Array(N), [cx, cy] = T.ort(o.fleck.x, o.fleck.y), col = hex(o.farbe), D = o.tief, R = enge(o.fleck.r * T.s * .62, 20, 34); let erg = null, innen = true, fp = null, an = false, kr = 0, schl = 0, dehn = 0, blitz = 0;
    const gauss = (px, py, a, s) => { const r = s * 3; for (let y = Math.max(0, Math.floor((py - r) / Z)); y <= Math.min(ny - 1, Math.ceil((py + r) / Z)); y++) for (let q = Math.max(0, Math.floor((px - r) / Z)); q <= Math.min(nx - 1, Math.ceil((px + r) / Z)); q++) { const dx = (q + .5) * Z - px, dy = (y + .5) * Z - py; h[y * nx + q] += a * Math.exp(-(dx * dx + dy * dy) / (2 * s * s)); } };
    gauss(cx, cy, -D, R); for (let i = 0; i < 10; i++) gauss(cx + Math.cos(i * .628) * R * 2, cy + Math.sin(i * .628) * R * 1.8, D * .1, R * .42);
    const el = rahmen('beule', { titel: 'Ausbeulen', text: 'Lies die Spiegelung: Wo sich die Streifen biegen, ist das Blech krumm. Von innen drücken hebt, von außen klopfen senkt. Fang am Rand der Beule an.', ...o, leinwand: [W, H], fertig: (f) => fertig(f, erg || { rest: .5 }) }, '', reihe(taste('Von innen drücken', 'gi'), taste('Von außen klopfen', 'ga', 'hell'), taste('Passt so', 'gk', 'hell'))), x = el.getContext('2d'), bg = kabine(T, H);
    const mass = () => { let a = 0, b = 0; for (let i = 0; i < N; i++) if (drin[i]) { if (h[i] < a) a = h[i]; if (h[i] > b) b = h[i]; } return [-a, b]; };
    const wahl = (q) => { innen = q; $('#gi').className = `knopf ${q ? 'gelb' : 'hell'} breit`; $('#ga').className = `knopf ${q ? 'hell' : 'gelb'} breit`; }; $('#gi').onclick = () => wahl(true); $('#ga').onclick = () => wahl(false);
    finger(el, { ab: (p) => { if (vorbei()) return; fp = p; an = true; kr = 0; }, zug: (p) => { fp = p; }, auf: () => {
      if (!an || vorbei()) return; an = false; if (kr < .12) return; const [px, py] = [fp[0], fp[1] - 56], [t0] = mass(), mitte = Math.hypot(px - cx, py - cy) < R * .55; let a = kr * (innen ? 1.7 : -1.1); schl++;
      if (innen && mitte && t0 > D * .72) { a *= .5; dehn++; sag('Halt, von außen nach innen! Aus der Mitte heraus dehnst du das Blech, dann ploppt es wie ein Knackfrosch.', 'rot'); Ton.nein(); }
      gauss(px, py, a, innen ? R * .82 : R * .5); blitz = .15; Ton.tack(.4 + kr * .7); brumm(12 + kr * 25); kr = 0; const [t, b] = mass(); if (b > .9 && innen) sag('Jetzt steht es an einer Stelle heraus. Klopf es von außen zurück.'); else if (Math.max(t, b) < .28) sag('Die Streifen laufen gerade. Das sieht keiner mehr.', 'gut'); } });
    $('#gk').onclick = () => { if (vorbei()) return; const [t, b] = mass(), r = Math.max(t, b); if (r > D * .8) return sag('Da hast du noch gar nichts geschafft.', 'rot'); if (schl > 26) dehn++; erg = { rest: Math.round(r * 10) / 10 }; const f = (r < .32 ? 0 : r < 1 ? 1 : 2) + (dehn > 1 ? 1 : 0); schluss(Math.min(3, f), r < .32 ? (dehn > 1 ? 'Glatt, aber das Blech ist gedehnt.' : 'Zurückgeholt. Der Lack ist heil geblieben.') : `${komma(r)} mm sind noch krumm.`); };
    takt(el, (dt) => {
      if (an) kr = Math.min(1, kr + dt * 1.15); blitz -= dt; x.drawImage(bg, 0, 0, W, H);
      T.mal(x, (i, a) => { const g = i > nx && i < N - nx ? (h[i + nx] - h[i - nx]) / (2 * Z) : 0, y = Math.floor(i / nx) * Z, q = Math.sin((y + g * 118) * .36), s = enge((q - .35) * 2.6, 0, 1); setz(a, col, .35); a[4] = s * .42 - g * .85; });
      if (fp && !vorbei()) { const [a, b] = [fp[0], fp[1] - 56]; x.strokeStyle = innen ? '#f2b632' : '#c23a2d'; x.lineWidth = 3; x.beginPath(); x.arc(a, b, 11 + kr * 13, 0, 7); x.stroke(); x.beginPath(); x.moveTo(a - 5, b); x.lineTo(a + 5, b); x.moveTo(a, b - 5); x.lineTo(a, b + 5); x.stroke(); x.lineCap = 'round'; x.strokeStyle = innen ? '#59646a' : '#b98a52'; x.lineWidth = 7; x.beginPath(); x.moveTo(a, b + 26); x.lineTo(a, b + 70); x.stroke(); if (!innen) { x.fillStyle = '#8b9499'; x.strokeStyle = O; x.lineWidth = 1.6; x.beginPath(); x.roundRect(a - 15, b + 14, 30, 13, 3); x.fill(); x.stroke(); } }
      const [t, b] = mass(); x.fillStyle = '#24312b'; x.font = "600 16px 'Barlow Condensed'"; x.fillText(`Tal ${komma(t)} mm`, 11, 34); x.textAlign = 'right'; x.fillText(`Berg ${komma(b)} mm`, W - 11, 34); x.textAlign = 'left'; leiste(x, 1 - Math.max(t, b) / D); return true;
    });
    el.probe = { h, T, mass, cx, cy, R, wahl };
  }

  // ---------- Pistole füllen: Düse und Mischverhältnis ----------
  const TOPF = {
    fueller: { duese: 2, warum: 'Füller ist dick wie Sahne, der braucht 1,8 mm.', teile: [['Füller', '#a7aca8', 4], ['Härter', '#e8dfae', 1], ['Verdünnung', '#dcecf0', 1]], v: '4 : 1 : 1' },
    basis: { duese: 0, warum: 'Basislack ist dünn und braucht feine Tröpfchen, also 1,3 mm.', teile: [['Basislack', null, 2], ['Verdünnung', '#dcecf0', 1]], v: '2 : 1' },
    klar: { duese: 0, warum: 'Klarlack zerstäubt fein mit 1,3 mm.', teile: [['Klarlack', '#efe9cf', 2], ['Härter', '#e8dfae', 1]], v: '2 : 1' },
  };
  function mischen(o, fertig) {
    const A = TOPF[o.art], D = ['1,3', '1,6', '1,8'], sum = A.teile.reduce((a, t) => a + t[2], 0), h = [], Y = (q) => 196 - q * 158; let i = 0, v = 0, f = 0, d = -1, rate = 1;
    rahmen('mischen_lack', { ...o, titel: 'Pistole vorbereiten', text: `Welche Düse nimmst du für ${{ fueller: 'den Füller', basis: 'den Basislack', klar: 'den Klarlack' }[o.art]}?`, fertig: (q) => fertig(q, rate) }, Griff.grundbild('#dfe4da') + '<g id="mb"></g>' + P('M84 28L98 206H202L216 28', 'none') + '<g id="ms"></g>' + L('M232 60l30 -22', O, 2, .3) + `<g id="md" transform="translate(262 96)">${disc(0, 0, 25, 'url(#mStahl)') + disc(0, 0, 16, '#59646a')}<circle id="mdl" r="3" fill="#f2b632"/></g>`, reihe(...D.map((q, k) => taste(`${q} mm`, `gd${k}`, 'hell'))));
    const seiten = (y) => { const t = (y - 28) / 178; return [84 + 14 * t, 216 - 14 * t]; };
    const mal = () => { let q = 0, s = ''; [...h, i < A.teile.length && d >= 0 ? [A.teile[i][1] || o.farbe, v] : null].filter(Boolean).forEach(([c, m]) => { const y0 = Y(q), y1 = Y(q + m), [a, b] = seiten(y0), [e, g] = seiten(y1); s += `<path d="M${a} ${y0}L${e} ${y1}H${g}L${b} ${y0}Z" fill="${c}" stroke="rgba(0,0,0,.2)"/>`; q += m; }); $('#mb').innerHTML = s;
      let z = 0; $('#ms').innerHTML = d < 0 ? '' : A.teile.map((t, k) => { z += t[2] / sum; const y = Y(z), an = k === i; return `<path d="M${an ? 78 : 88} ${y}H${an ? 222 : 212}" stroke="${an ? '#c23a2d' : '#5b6862'}" stroke-width="${an ? 3 : 1.5}"/>${tx(74, y + 5, t[0], 14, an ? '#c23a2d' : '#5b6862', 'end')}`; }).join(''); };
    D.forEach((q, k) => { $(`#gd${k}`).onclick = () => { if (d >= 0 || vorbei()) return; d = k; const ok = k === A.duese || (o.art === 'fueller' && k === 1); at('#mdl', { r: [4, 6, 8][k] }); if (!ok) { f++; rate = k > A.duese ? 1.55 : .6; Ton.nein(); } else Ton.klick(); $(`#gd0`).closest('.reihe').innerHTML = taste('Halten zum Eingießen'); giess(); sag(`${ok ? '' : `${k > A.duese ? 'Zu groß, das wird viel auf einmal. ' : 'Zu fein, da spuckt die Pistole. '}`}${A.warum} Jetzt mischen, ${A.v}: ${A.teile[0][0]} bis zum roten Strich.`, ok ? '' : 'rot'); mal(); }; });
    const giess = () => halten([$('#gk')], (dt) => { if (vorbei()) return; v += dt * .27; if (Math.random() < dt * 8) Ton.blubb(); mal(); }, () => {
      if (vorbei() || v < .02) return; let z = 0; for (let k = 0; k <= i; k++) z += A.teile[k][2] / sum; const da = h.reduce((a, q) => a + q[1], 0) + v, ab = da - z; if (ab < -.035) return sag(`Noch etwas ${A.teile[i][0]}, bis zum Strich.`); if (ab > .035) { f++; sag(`Zu viel ${A.teile[i][0]}. ${A.teile[i][0] === 'Härter' ? 'Der Lack wird spröde.' : 'Das Verhältnis stimmt nicht mehr.'}`, 'rot'); Ton.nein(); } else Ton.klick();
      h.push([A.teile[i][1] || o.farbe, v]); v = 0; i++; if (i >= A.teile.length) { mal(); return schluss(Math.min(3, f), f ? '' : 'Gemischt, gesiebt, eingefüllt.'); } if (ab <= .035) sag(`Jetzt ${A.teile[i][0]} bis zum nächsten Strich.`); mal(); });
    mal();
  }

  // ---------- Farbton: Kärtchen ans Blech halten ----------
  function farbton(o, fertig) {
    const c0 = hex(o.farbe), sp = (d) => c0.map((q, i) => enge(q + d[i], 0, 255)), k = o.metall ? .8 : 1, hell = c0[0] + c0[1] + c0[2] > 640 ? -1 : 1;
    // zwei Kärtchen täuschen im Werkstattlicht, eines stimmt, drei sind sichtbar daneben
    const V = [[[0, 0, 0], 0, 0], [[-3, 2, 17 * hell], 1, 2], [[7 * hell, 7 * hell, -17], 1, 2], [[17 * hell, 15 * hell, 14 * hell], 0, 2], [[-15, -16, -15], 0, 2], [[14 * hell, -7, -5], 0, 2]].map(([d, t, u]) => ({ d: d.map((q) => q * k), t, u })).sort(() => Math.random() - .5);
    let tag = false, wahl = -1, e = 2; const warm = (r, d, t) => { const q = t ? c0 : r; return [q[0] * .98 + 8, q[1] * .9 + 4, q[2] * .7]; }, zeig = (q, t) => { const r = tag ? q : warm(q, 0, t); return `rgb(${r.map((z) => Math.round(enge(z, 0, 255))).join(',')})`; };
    rahmen('farbton', { titel: 'Farbton suchen', text: 'Ein Code hat oft mehrere Nuancen. Halt ein Kärtchen ans Blech: Verschwindet die Kante dazwischen, stimmt der Ton. Aber trau dem Werkstattlicht nicht.', ...o, fertig: (f) => fertig(f, { ton: e }) }, `<rect id="fw" width="300" height="220"/><rect id="fb" x="0" y="0" width="300" height="104"/><g id="fh"></g>${V.map((q, i) => `<g data-fk="${i}" transform="translate(${10 + (i % 3) * 96} ${116 + Math.floor(i / 3) * 52})"><rect width="88" height="44" rx="4" fill="#fff"/><rect x="4" y="4" width="80" height="36" rx="2" class="fk"/></g>`).join('')}`, reihe(taste('Tageslicht', 'gt1', 'hell'), taste('Den mischen')));
    const glitz = o.metall ? Array.from({ length: 90 }, () => `<circle cx="${rnd(0, 300).toFixed(0)}" cy="${rnd(0, 104).toFixed(0)}" r=".8" fill="#fff" opacity=".5"/>`).join('') : '';
    const mal = () => { at('#fw', { fill: tag ? '#eef1f3' : '#e9d9ae' }); at('#fb', { fill: zeig(c0) }); document.querySelectorAll('.fk').forEach((q, i) => q.setAttribute('fill', zeig(sp(V[i].d), V[i].t))); $('#fh').innerHTML = (wahl < 0 ? tx(150, 58, 'Tipp ein Kärtchen an', 19, c0[0] + c0[1] + c0[2] > 380 ? '#1f2a26' : '#fff') : `<rect x="90" y="18" width="120" height="68" fill="${zeig(sp(V[wahl].d), V[wahl].t)}"/>`) + glitz; document.querySelectorAll('[data-fk]').forEach((q, i) => q.firstChild.setAttribute('stroke', i === wahl ? '#f2b632' : 'none')); document.querySelectorAll('[data-fk]').forEach((q) => q.firstChild.setAttribute('stroke-width', 4)); }; mal();
    document.querySelectorAll('[data-fk]').forEach((q) => { q.style.cursor = 'pointer'; q.addEventListener('pointerdown', () => { if (vorbei()) return; wahl = +q.dataset.fk; Ton.klick(); mal(); }); });
    $('#gt1').onclick = () => { if (tag) { tag = false; $('#gt1').textContent = 'Tageslicht'; return mal(); } const los = () => { tag = true; $('#gt1').textContent = 'Werkstattlicht'; sag('Jetzt siehst du die Farbe, wie sie draußen aussieht.'); mal(); }; if (o.tageslicht) o.tageslicht(los); else los(); };
    $('#gk').onclick = () => { if (wahl < 0) return sag('Halt zuerst ein Kärtchen ans Blech.'); e = V[wahl].u; schluss(e ? 2 : 0, e ? (V[wahl].t && !tag ? 'Im Werkstattlicht sah er gleich aus. Draußen wird man es sehen.' : 'Knapp daneben ist beim Lack voll daneben.') : 'Treffer. Die Kante ist weg, bei jedem Licht.'); };
    $('#gs').probe = { V, richtig: V.findIndex((q) => !q.u) };
  }

  // ---------- Spaltmaß: Teil ausrichten, dann erst festziehen ----------
  function spalt(o, fertig) {
    let x = rnd(-46, -24) * (Math.random() < .5 ? -1 : 1), y = rnd(18, 40) * (Math.random() < .5 ? -1 : 1), h = 0; const col = o.farbe || o.j.farbe, d = mix(col, '#0c1014', .18), q = 9, soll = o.soll || 3.5, naben = o.namen || ['zur Haube', 'zur Tür'];
    const svg = rahmen('spalt', { titel: 'Spaltmaß einstellen', text: `Richte das Teil aus, bis beide Spalte ${komma(soll)} mm breit sind. Dann halten, bis die Schrauben greifen.`, ...o, fertig }, `<rect width="300" height="220" fill="#15191b"/><path d="M-10 -10H310V58Q160 46 -10 62Z" fill="${d}"/><path d="M212 ${64}H310V230H212Z" fill="${d}"/><g id="sm"><path d="M-60 62Q100 49 212 58V240H-60Z" fill="${col}" transform="translate(0 0)"/><path d="M-60 76Q100 63 212 72" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/></g><g id="s1"></g><g id="s2"></g>` + Griff.balken);
    const zahl2 = (id, a, b, v, t) => { const ok = Math.abs(v - soll) < .45; $(id).innerHTML = `<rect x="${a - 47}" y="${b - 19}" width="94" height="38" rx="6" fill="${ok ? '#2f7a4a' : '#24312b'}"/>${tx(a, b - 3, t, 13, '#dfe6da')}${tx(a, b + 14, `${komma(Math.max(0, v))} mm`, 17, '#fff')}`; };
    finger(svg, { zug: (p, e) => { x += e[0] * .55; y += e[1] * .55; } });
    takt(svg, (dt, t) => { if (vorbei()) return false; const a = x + Math.sin(t * 2.3) * 2.2, b = y + Math.cos(t * 1.7) * 2.2, v1 = soll + b / q, v2 = soll - a / q, ok = Math.abs(v1 - soll) < .45 && Math.abs(v2 - soll) < .45; drehe('#sm', `translate(${a - soll * q + 0} ${b + soll * q - 2})`); zahl2('#s1', 92, 130, v1, naben[0]); zahl2('#s2', 252, 176, v2, naben[1]); h = enge(h + (ok ? dt : -dt * .7), 0, 1); Griff.fort(h); if (h < 1) return true; Ton.klack(); brumm(30); schluss(0, o.gut || 'Links wie rechts gleich. So sieht ein gerades Auto aus.'); return false; });
  }

  // ---------- Abkleben: Band am Rand entlang ----------
  function kleben(o, fertig) {
    const H = 300, l = lage(o.c, o.id, H), liste = Karo.masken(o.c, o.id, o.j); let i = 0, f = 0;
    const px = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${(l.tx + a * l.s).toFixed(1)} ${(l.ty + b * l.s).toFixed(1)}`);
    const weiter = () => {
      if (i >= liste.length) return fertig(f, {}); const q = liste[i], vor = liste.slice(0, i); i++;
      Griff.naht({ ...o, stil: 'band', vb: `0 0 ${W} ${H - 30}`, pfad: px(q.pfad), titel: `Abkleben: ${q.name}`, text: q.text || 'Führ das Band genau an der Kante entlang. Beginn am gelben Punkt.', gut: 'Kante sitzt, fest angedrückt.', bild: () => `<rect width="${W}" height="${H}" fill="#e4e8e1"/><g transform="translate(${l.tx} ${l.ty}) scale(${l.s})">${q.dazu || ''}${Karo.blech(o.c, o.id, o.z, o.z.auf)}${vor.map((z) => `${z.papier ? `<path d="${z.papier}" fill="#cdb68a"/>` : ''}<path d="${z.pfad}" fill="none" stroke="#e3c25c" stroke-width="3.4"/>`).join('')}</g>`, ab: o.ab, fertig: (p) => { f = Math.max(f, p); weiter(); } });
    };
    weiter();
  }

  window.LackSpiel = { W, lage, tafel, licht, spritzen, schleifen, entfetten, kneten, polieren, spachteln, beule, mischen, farbton, kleben, spalt };
  Object.assign(Griff, { spalt: (o) => spalt(o, o.fertig) });
})();
