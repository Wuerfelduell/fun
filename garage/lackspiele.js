/* Handspiele für Karosserie und Lack. Sie laufen direkt auf der Lackbühne (lackbuehne.js): Jedes Spiel verändert die Fläche, die dort liegt,
   und lässt sie so zurück. Jede Zelle kennt ihre Lackdicke, ihren Schliff oder ihre Höhe.
   Patzer wie in handspiele.js: 0 = sauber, 1 = geht noch, ab 2 = Pfusch. */
(() => {
  const { enge, brumm, takt, halten, finger, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, drehe } = Griff, { mix } = CarArt, { disc, P, L } = Zeichne, B = Buehne, { W, Z, hex } = B, buehne = B.st;
  const $ = (q) => document.querySelector(q), O = '#23282b', rnd = (a, b) => a + Math.random() * (b - a), komma = (x, n = 1) => x.toFixed(n).replace('.', ',');
  const korn = (i) => { const h = Math.sin(i * 127.1) * 43758.5453; return h - Math.floor(h); };
  const setz = (a, q, g) => { a[0] = q[0]; a[1] = q[1]; a[2] = q[2]; a[3] = g; }, blend = (a, q, t) => { a[0] += (q[0] - a[0]) * t; a[1] += (q[1] - a[1]) * t; a[2] += (q[2] - a[2]) * t; };
  const TROCKEN = hex('#8e9492'), GRAU = hex('#d6dad6');

  // ---------- Werkzeuge als fertige Bilder ----------
  const WB = {}, umriss = `stroke="${O}" stroke-width="1.6" stroke-linejoin="round"`;
  const lauf = (id, f) => `<linearGradient id="${id}">${f.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const DEF = `<defs>${lauf('s', [[0, '#7f898e'], [.32, '#f5f8f8'], [.6, '#c2cacd'], [1, '#77828a']])}${lauf('g', [[0, '#3a5140'], [.38, '#8aa684'], [1, '#3c5442']])}${lauf('d', [[0, '#23292c'], [.35, '#5b666b'], [1, '#2a3033']])}<radialGradient id="k" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#626d72"/><stop offset="1" stop-color="#2b3235"/></radialGradient><radialGradient id="p" cx=".4" cy=".36" r=".75"><stop offset="0" stop-color="#ffd877"/><stop offset="1" stop-color="#d9940f"/></radialGradient></defs>`;
  const BILD = {
    pistole: [100, 172, 42, 8, (f) => `<path d="M3 112q3 30 34 48" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M3 112q3 30 34 48" fill="none" stroke="#4d575b" stroke-width="6"/><path d="M-12 40q-10 14 -5 34l5 -2q-3 -16 3 -28z" fill="url(#s)" ${umriss}/><path d="M-9 54h18l4 58q-13 7 -25 0z" fill="url(#g)" ${umriss}/><path d="M-7 74h16M-8 82h18M-9 90h20M-10 98h21" stroke="${O}" stroke-opacity=".32" stroke-width="2"/><path d="M8 25h12v8H8z" fill="url(#s)" ${umriss}/><circle cx="33" cy="29" r="17.500" fill="#f2f5f1" ${umriss}/><circle cx="33" cy="29" r="13.500" fill="${f}" stroke="${O}" stroke-opacity=".35" stroke-width="1"/><path d="M23 25q4 -9 13 -7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/><circle cx="33" cy="29" r="3.500" fill="#f2f5f1" ${umriss}/><path d="M-8 9h16l4 13v32q-12 7 -24 0V22z" fill="url(#s)" ${umriss}/><path d="M-6.500 49h13v11h-13z" fill="url(#d)" ${umriss}/><path d="M-3 50v9M0 50v9M3 50v9" stroke="#8b969b" stroke-width="1"/><path d="M-10 0h20v10h-20z" fill="#e0b545" ${umriss}/><path d="M-13 -5l6 2v7h-6zM13 -5l-6 2v7h6z" fill="#f0cf74" ${umriss}/>`],
    klotz: [80, 56, 40, 28, () => `<rect x="-34" y="-17" width="68" height="37" rx="4" fill="#a97b45" ${umriss}/><path d="M-32 16h64" stroke="#7d5427" stroke-width="3"/><rect x="-34" y="-20" width="68" height="34" rx="7" fill="#e2ad4b" ${umriss}/><path d="M-26 -12h52M-26 -3h52M-26 6h52" stroke="#a8782a" stroke-width="1.600" opacity=".55"/><path d="M-27 -15h40" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".5"/>`],
    exzenter: [92, 150, 46, 42, () => `<path d="M4 26q2 44 22 82" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M4 26q2 44 22 82" fill="none" stroke="#5d686d" stroke-width="11"/><path d="M4 26q2 44 22 82" fill="none" stroke="#39434a" stroke-width="11" stroke-dasharray="2.500 4"/><circle r="36" fill="#b7936a" ${umriss}/><circle r="33.500" fill="none" stroke="#8b6b46" stroke-width="1.200"/><circle r="26" fill="url(#k)" ${umriss}/><path d="M-13 10h26l3 34q-16 8 -32 0z" fill="url(#k)" ${umriss}/><circle r="15" fill="url(#p)" ${umriss}/><path d="M-8 -5a9.500 9.500 0 0 1 9 -4.500" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round" opacity=".7"/><path d="M-6 26h12v10h-12z" fill="#c23a2d" ${umriss}/>`],
    polier: [96, 160, 48, 44, () => `<path d="M-10 30h20l4 66q-14 9 -28 0z" fill="url(#k)" ${umriss}/><path d="M-9 56h20M-10 64h22M-11 72h24" stroke="#8b969b" stroke-opacity=".5" stroke-width="2"/><path d="M0 96q2 20 24 34" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><circle r="38" fill="url(#p)" ${umriss}/><circle r="33" fill="none" stroke="#b9780a" stroke-width="1.300" stroke-dasharray="5 5" opacity=".8"/><circle r="20" fill="url(#k)" ${umriss}/><path d="M-12 -6a14 14 0 0 1 13 -8" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round" opacity=".5"/><circle r="5" fill="#d3dadc" ${umriss}/>`],
    tuch: [96, 88, 48, 44, () => `<path d="M-40 -8q6 -26 34 -26q36 -4 44 16q8 22 -8 38q-22 18 -48 12q-28 -8 -22 -40z" fill="#eef3f4" ${umriss}/><path d="M-33 -4q16 -14 34 -4t34 -4M-30 14q20 -10 36 2t26 0M-12 -30q6 14 -4 28" stroke="#9db0b6" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-36 -8q5 -20 30 -22" stroke="#4f86b8" stroke-width="2" fill="none" stroke-dasharray="4 4"/>`],
    knete: [72, 56, 36, 28, () => `<path d="M-28 -2q0 -18 22 -17q30 -5 34 13q4 20 -20 23q-36 6 -36 -19z" fill="#4f86b8" ${umriss}/><path d="M-19 -5q8 -9 20 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/><path d="M-10 8q12 6 24 -2" stroke="#2f5f8b" stroke-width="2" fill="none"/>`],
    spatel: [80, 96, 40, 14, () => `<path d="M-30 -8h60l-6 24h-48z" fill="url(#s)" ${umriss}/><path d="M-30 -9q14 -7 30 -2t30 -1v5h-60z" fill="#cdbf96" stroke="#8d8159" stroke-width="1.200"/><path d="M-12 16h24l2 14q3 26 -4 44q-10 5 -20 0q-7 -18 -4 -44z" fill="#b5803f" ${umriss}/><path d="M-7 24v42" stroke="#f0c88c" stroke-width="2.600" stroke-linecap="round" opacity=".7"/>`],
    hebel: [60, 120, 30, 10, () => `<path d="M0 6L0 44" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M0 6L0 44" stroke="#c3cbce" stroke-width="7.600" stroke-linecap="round"/><circle cy="4" r="7" fill="#f2b632" ${umriss}/><path d="M-9 44h18l2 52q-11 7 -22 0z" fill="url(#g)" ${umriss}/><path d="M-7 58h15M-8 68h17M-8 78h18" stroke="${O}" stroke-opacity=".32" stroke-width="2"/>`],
    hammer: [84, 124, 42, 12, () => `<path d="M-5 8h10l3 92q-8 6 -16 0z" fill="#b98a52" ${umriss}/><path d="M-2 20v66" stroke="#f0c88c" stroke-width="2.400" opacity=".7"/><rect x="-30" y="-7" width="60" height="20" rx="5" fill="url(#s)" ${umriss}/><path d="M-24 -2h34" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".6"/>`],
  };
  function werkzeug(name, farbe = '') {
    const s = name + farbe; if (WB[s]) return WB[s]; const [b, h, x, y, f] = BILD[name], k = B.leinwand(b * 3, h * 3), i = new Image();
    i.onload = () => k.getContext('2d').drawImage(i, 0, 0, b * 3, h * 3); i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${b * 3}" height="${h * 3}" viewBox="${-x} ${-y} ${b} ${h}">${DEF}${f(farbe)}</svg>`)}`; return (WB[s] = { k, b, h, x, y });
  }
  const stell = (x, w, px, py, q = 1) => x.drawImage(w.k, px - w.x * q, py - w.y * q, w.b * q, w.h * q);
  /** Weicher Tupfer in einer Farbe, für Nebel und Staub */
  const TUPF = {}; function tupfer(f) { if (TUPF[f]) return TUPF[f]; const k = B.leinwand(64, 64), x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32), [r, gr, b] = hex(f); g.addColorStop(0, `rgba(${r},${gr},${b},1)`); g.addColorStop(.45, `rgba(${r},${gr},${b},.45)`); g.addColorStop(1, `rgba(${r},${gr},${b},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (TUPF[f] = k); }
  const tupf = (x, k, px, py, rx, ry, a) => { x.globalAlpha = a; x.drawImage(k, px - rx, py - ry, rx * 2, ry * 2); };
  const start = (el) => { const x = el.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round'; return x; };

  // ---------- Spritzen: ruhige Bahnen, ablüften, nächster Gang ----------
  const SPRITZ = {
    fueller: { titel: 'Füller spritzen', soll: 90, farbe: '#a7aca8', text: 'Ruhige Bahnen, jede halb über der vorigen. Vor der Kante anfangen, hinter der Kante loslassen.' },
    basis: { titel: 'Basislack spritzen', soll: 17, text: 'Dünne, gleichmäßige Bahnen, jede halb über der vorigen. Nass glänzt er, abgelüftet ist er matt.' },
    klar: { titel: 'Klarlack spritzen', soll: 48, text: 'Erst ein dünner Haftgang, ablüften, dann satt. Achte auf die Röhren im Lack: Scharf heißt nass. Zu nass, und er läuft.' },
    beilack: { titel: 'Beilackieren', soll: 17, text: 'Lass den Farbton im Nachbarteil auslaufen: am Spalt decken, dann mit kurzen Zügen nach innen immer weniger. Die rote Linie ist die Grenze.' },
  };
  const DUESE = 66; // so weit sitzt der Strahl über dem Finger
  function spritzen(o, fertig) {
    const A = SPRITZ[o.art], { T, F, H } = B, { N, nx, ny, drin, n } = T, vor = B.merke(), u = new Float32Array(N), w = new Float32Array(N), satt = new Float32Array(N), ruhe = new Float32Array(N), ff = o.farbe || A.farbe, fa = hex(ff), klar = o.art === 'klar', fue = o.art === 'fueller', bei = o.art === 'beilack', mt = !!o.metall && o.art === 'basis', seite = o.seite || 'links';
    const tr = fue ? fa : fa.map((q, i) => q + (TROCKEN[i] - q) * .15), gt = fue ? .06 : mt || (bei && o.metall) ? .16 : .06, deck = fue ? 4 : 3.4, rate = 4.2 * (o.rate || 1), nebelfarbe = klar ? '#ffffff' : ff;
    let erg = null, an = false, fp = null, lp = null, gang = 1, phase = 0, nasen = [], nass = 0, nebel = false, wolke = [], beruehrt = false, nass0 = 0, kocher = false, mahn = 0, mitte = 0, tz = 0;
    const fest = () => { Ton.rausch(0); if (!klar) w.fill(0); B.bereich(); B.male(malen, vor); B.bild(); };
    const el = rahmen(`spritz_${o.art}`, { titel: A.titel, text: A.text, ...o, leinwand: [W, H], ab: () => { Ton.rausch(0); B.zurueck(vor); o.ab(); }, fertig: (f) => { fest(); fertig(f, erg || { um: A.soll, nasen: 0 }); } }, '', reihe(taste('Ablüften<small>6 min</small>', 'gluft', 'hell'), taste('Fertig', 'gk'))), x = start(el), gun = werkzeug('pistole', nebelfarbe), tu = tupfer(nebelfarbe);
    if (o.maske) buehne.spray = fa.map((q) => q / 255); if (klar) buehne.spray = hex('#ddd6bd').map((q) => q / 255);
    // Zielmenge je Zelle: beim Beilackieren läuft sie vom Spalt weg aus. Oben und unten folgt der Spalt der Kante des Teils
    const steht = /oben|unten/.test(seite), kante = new Float32Array(nx).fill(-1); if (bei && steht) for (let i = 0; i < N; i++) { const a = i % nx, y = i / nx | 0; if (drin[i] && (kante[a] < 0 || seite === 'unten')) kante[a] = y; }
    const ax = (i) => { if (steht) return Math.abs((i / nx | 0) - kante[i % nx]) * Z / ((T.y1 - T.y0) * T.s); const q = ((i % nx) * Z - (T.tx + T.x0 * T.s)) / ((T.x1 - T.x0) * T.s); return seite === 'links' ? q : 1 - q; };
    const werte = () => { let a = 0, b = 0, d = 0, k = 0, z = 0, dk = 0, h = 0; for (let i = 0; i < N; i++) if (drin[i]) { if (bei) { if (ax(i) < .18) { z++; if (u[i] < .55) d++; } else if (ax(i) > .62) { k++; if (u[i] > .22) dk++; } } else { a += u[i]; b += u[i] * u[i]; z++; if (u[i] < .58) d++; if (u[i] > 1.75) dk++; if (satt[i] < .27) h++; } } if (bei) return { duenn: d / z, zuviel: dk / k, mittel: 1, streu: 0, haut: 0 }; const m = a / z; return { mittel: m, streu: m ? Math.sqrt(Math.max(0, b / z - m * m)) / m : 0, duenn: d / z, dick: dk / z, haut: h / z }; };
    // So sieht jede Zelle aus: nass spiegelt sie, trocken ist sie matt, zu trocken gespritzt bleibt eine Orangenhaut
    const malen = klar ? (i, a) => { const d = u[i]; if (!d) return; const q = 1 - Math.exp(-d * 3.1); blend(a, fa, q); a[3] += (.97 - a[3]) * q; a[5] = .04 + q * enge(1 - satt[i] * 2.4, 0, 1) * .85; }
      : (i, a) => { const d = u[i]; if (!d) return; const q = 1 - Math.exp(-d * deck), v = Math.min(1, w[i] * 2.1); for (let z = 0; z < 3; z++) a[z] += (tr[z] + (fa[z] - tr[z]) * v - a[z]) * q; a[3] += (gt + (.88 - gt) * v - a[3]) * q; a[5] = v > .02 ? (1 - v) * .8 * q : a[5] * (1 - q) - .22 * q; if (mt && mitte > .2) a[4] = enge((d - mitte) * -.2, -.12, .12) * (1 - ruhe[i] * .8) * q; };
    const gx = new Float32Array(nx);
    const spruehen = (px, py, t) => {
      const sx = nebel ? 22 : 11.5, sy = nebel ? 44 : 31, r = rate * t * (nebel ? .15 : 1), x0 = Math.max(0, Math.floor((px - sx * 2.7) / Z)), x1 = Math.min(nx - 1, Math.ceil((px + sx * 2.7) / Z)), y0 = Math.max(0, Math.floor((py - sy * 2.7) / Z)), y1 = Math.min(ny - 1, Math.ceil((py + sy * 2.7) / Z)); let mx = 0; if (x1 < x0 || y1 < y0) return;
      for (let a = x0; a <= x1; a++) { const d = (a + .5) * Z - px; gx[a] = Math.exp(-d * d / (2 * sx * sx)); }
      for (let y = y0; y <= y1; y++) { const dy = (y + .5) * Z - py, gy = r * Math.exp(-dy * dy / (2 * sy * sy)); for (let a = x0, i = y * nx + x0; a <= x1; a++, i++) {
        const g = gy * gx[a]; if (g < .0004) continue; u[i] += g; if (!drin[i]) { if (o.maske) F.un[i] = 255 * (1 - Math.exp(-u[i] * 2.6)); continue; } if (o.maske) F.un[i] = 255 * (1 - Math.exp(-u[i] * 2.6));
        w[i] += g; if (w[i] > satt[i]) satt[i] = w[i]; if (nebel) ruhe[i] = Math.min(1, ruhe[i] + g * 9); if (w[i] > mx) mx = w[i];
        if (w[i] > 1.12 && nasen.length < 9 && !nasen.some((q) => Math.abs(q.x - a * Z) < 19 && Math.abs(q.y - y * Z) < 52)) { nasen.push({ x: a * Z, y: y * Z, l: 0, m: rnd(20, 46), b: rnd(3, 4.4) }); Ton.nein(); brumm(60); sag('Läufer! Zu lang auf einer Stelle, jetzt rinnt es. Schneller ziehen, zwischendurch ablüften.', 'rot'); }
      } }
      if (mx > 0) beruehrt = true; nass = Math.max(nass * .9, mx); buehne.unNeu = !!o.maske; B.bereich(x0, y0, x1, y1);
    };
    finger(el, { ab: (p) => { if (vorbei() || phase) return; fp = p; lp = p.slice(); an = true; Ton.rausch(5200, .045); }, zug: (p) => { fp = p; }, auf: () => { an = false; Ton.rausch(0); } });
    // Der Strahl reicht etwas weiter als der Finger, damit man am Schirmrand über die Kante hinauskommt
    const strahl = (p) => [W / 2 + (p[0] - W / 2) * 1.12, p[1] - DUESE], mittelNass = () => { let q = 0; for (let i = 0; i < N; i++) if (drin[i]) q += w[i]; return q / n; }, mittelRuhe = () => { let a = 0; for (let i = 0; i < N; i++) if (drin[i]) a += ruhe[i]; return a / n; };
    $('#gluft').onclick = () => { if (phase || vorbei()) return; if (!beruehrt) return sag('Da ist noch nichts, was ablüften könnte.'); phase = 1; an = false; Ton.rausch(0); nass0 = mittelNass(); if (klar && nass0 > .95) kocher = true; sag('Die Lösemittel verdunsten …'); };
    $('#gk').onclick = () => {
      if (vorbei() || phase) return; const v = werte();
      if (v.duenn > (bei ? .15 : .1) && mahn < 2) { mahn++; Ton.nein(); return sag(klar ? `Auf ${Math.round(v.duenn * 100)} % der Fläche ist kaum Klarlack. Die matten Stellen brauchen noch einen Gang.` : `Auf ${Math.round(v.duenn * 100)} % der Fläche scheint es noch durch. Da muss noch ein Gang drauf.`, 'rot'); }
      if (klar && mittelNass() > .95) kocher = true; an = false; Ton.rausch(0);
      const wolken = mt && v.streu * (1 - .75 * mittelRuhe()) > .3, duenn = v.duenn > .1, dick = v.dick > .12 || v.mittel > 1.6, haut = klar && v.haut > .3;
      erg = { um: Math.round(v.mittel * A.soll), nasen: nasen.length, wo: nasen.map((q) => [...T.cm(q.x, q.y).map((z) => Math.round(z * 10) / 10), Math.round(q.m / T.s * 10) / 10]), duenn, dick, wolken, kocher, haut, zuviel: v.zuviel > .12 }; const f = Math.min(3, nasen.length + (duenn ? 1 : 0) + (dick ? 1 : 0) + (wolken ? 1 : 0) + (kocher ? 1 : 0) + (haut ? 1 : 0) + (erg.zuviel ? 1 : 0));
      schluss(f, bei ? (erg.zuviel ? 'Der Übergang ist zu hart, man sieht ihn von der Seite.' : f ? '' : 'Der Übergang ist unsichtbar.') : f ? `${erg.um} µm im Schnitt. ${nasen.length ? `${nasen.length === 1 ? 'Ein Läufer' : `${nasen.length} Läufer`} drin. ` : ''}${wolken ? 'Wolkig: Metallic braucht am Ende einen Nebelgang. ' : ''}${haut ? 'Orangenhaut: Der letzte Gang war zu trocken, er konnte nicht verlaufen. ' : ''}${kocher ? 'Zu nass aufgetragen, die Lösemittel kochen durch. ' : ''}${dick ? 'Zu dick. ' : ''}${duenn ? 'Stellenweise zu dünn.' : ''}` : `${erg.um} µm, überall gleich. Wie aus der Fabrik.`); if (klar && f < 2) B.blitzen();
    };
    // Metallic: nach zwei Gängen gibt es den Nebelgang
    const nebeltaste = () => { if (!mt || $('#gnebel') || gang < 3) return; $('#gluft').insertAdjacentHTML('afterend', taste('Nebelgang<small>1 bar</small>', 'gnebel', 'hell')); $('#gnebel').onclick = () => { nebel = !nebel; $('#gnebel').classList.toggle('gelb', nebel); $('#gnebel').classList.toggle('hell', !nebel); sag(nebel ? 'Weniger Druck, mehr Abstand: ein feiner Nebel über alles. Der legt die Metallplättchen gleichmäßig.' : 'Wieder normaler Druck.'); marke(); }; };
    const marke = () => o.platz.marke(nebel ? 'Nebelgang' : `Gang ${gang}`); marke();
    takt(el, (dt) => {
      B.flott(dt); const zu = vorbei();
      if (an && fp && !phase && !zu) { const p = strahl(fp), a = lp ? strahl(lp) : p, k = Math.max(1, Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 6)); for (let i = 1; i <= k; i++) spruehen(a[0] + (p[0] - a[0]) * i / k, a[1] + (p[1] - a[1]) * i / k, dt / k); lp = fp.slice(); for (let i = 0; i < 2; i++) { const q = Math.random() * 6.283, e = nebel ? 1.6 : 1; wolke.push({ x: p[0] + Math.cos(q) * 10 * e, y: p[1] + Math.sin(q) * 34 * e, vx: Math.cos(q) * rnd(16, 60), vy: Math.sin(q) * rnd(10, 46) - 12, t: 0, d: rnd(.3, .75), r: rnd(9, 19) }); } } else nass *= .92;
      if (phase) { let q = 0; for (let i = 0; i < N; i++) if (w[i] > 0) { w[i] = Math.max(0, w[i] - dt * (nass0 * .6 + .34)); if (drin[i]) q = Math.max(q, w[i]); } B.bereich(); if (q <= .01) { phase = 0; gang++; Ton.klick(); nebeltaste(); marke(); sag(klar ? 'Klebrig, aber es fädelt nicht mehr.' : 'Matt abgelüftet.', 'gut'); if (o.zeit) o.zeit(6); } } else if (zu && !klar) { for (let i = 0; i < N; i++) if (w[i] > 0) w[i] = Math.max(0, w[i] - dt * 2.4); B.bereich(); }
      nasen.forEach((q) => { q.l = Math.min(q.m, q.l + dt * 11); }); buehne.nasen = nasen.map((q) => [q.x, q.y, Math.max(1, q.l), q.b]);
      if ((tz += dt) > .35) { tz = 0; const v = werte(); mitte = v.mittel; o.platz.fort(1 - v.duenn); if (!bei) o.platz.lage(o.art, v.mittel * A.soll, v.mittel, ff); }
      B.male(malen, vor); B.zeichne(); x.clearRect(0, 0, W, H);
      if (bei) { // die Grenze: weiter darf keine Farbe
        x.strokeStyle = '#c23a2d'; x.lineWidth = 2; x.setLineDash([6, 7]); x.beginPath();
        if (steht) { const h = (T.y1 - T.y0) * T.s * .62 * (seite === 'oben' ? 1 : -1); for (let a = 0, an2 = 0; a < nx; a++) if (kante[a] >= 0) { x[an2 ? 'lineTo' : 'moveTo'](a * Z, kante[a] * Z + h); an2 = 1; } } else { const g = T.tx + (seite === 'links' ? T.x0 + (T.x1 - T.x0) * .62 : T.x1 - (T.x1 - T.x0) * .62) * T.s; x.moveTo(g, 30); x.lineTo(g, H - 50); }
        x.stroke(); x.setLineDash([]); }
      wolke = wolke.filter((q) => (q.t += dt) < q.d); wolke.forEach((q) => { q.x += q.vx * dt; q.y += q.vy * dt; const k = q.t / q.d; tupf(x, tu, q.x, q.y, q.r * (1 + k * 1.5), q.r * (1 + k * 1.5), (klar ? .07 : .12) * (1 - k)); }); x.globalAlpha = 1;
      if (fp && !zu) { const [a, b] = strahl(fp); if (an) kegel(x, a, b, tu, nebel, klar); if (!phase) ring(x, a, b, nass, nebel); stell(x, gun, a + rnd(-.4, .4) * an, b + 38 + (an ? 1.5 : 0)); }
      return true;
    });
    el.probe = { u, w, T, werte, nasen };
  }
  /** Sprühkegel von der Düse bis zum Blech */
  function kegel(x, a, b, tu, nebel, klar) {
    const q = nebel ? 1.35 : 1, k = klar ? .5 : .8, f = .9 + Math.random() * .1; tupf(x, tu, a, b, 23 * q, 58 * q, .42 * k * f); tupf(x, tu, a, b, 11 * q, 34 * q, .4 * k * f); for (let i = 1; i < 6; i++) { const t = i / 6; tupf(x, tu, a, b + 36 - t * 20, 5 + t * 13 * q, 8 + t * 16, .24 * k * (1.1 - t * .5) * f); } x.globalAlpha = 1;
  }
  /** Der Ring zeigt, wie nass es unter der Düse ist */
  function ring(x, a, b, nass, nebel) {
    const rx = nebel ? 30 : 18, ry = nebel ? 56 : 42; x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.55)'; x.setLineDash([3, 6]); x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.stroke(); x.setLineDash([]); if (nass <= .05) return;
    x.lineWidth = 4.5; x.strokeStyle = nass > .95 ? '#c23a2d' : nass > .72 ? '#f2b632' : '#57b36a'; x.beginPath(); x.ellipse(a, b, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * enge(nass / 1.1, 0, 1)); x.stroke();
  }

  // ---------- Reiben: schleifen, entfetten, kneten, polieren, Spachtel ziehen ----------
  /** o: { spiel, titel, text, fleck: {x, y, r} in cm oder nichts, start(i, x, y, q) → 0..1, pixel(i, m, v, a, zone, nach: läuft am Ende auf 0), geraet, kraft, r, grenze, hitze, topf, gut, nimmt: reibt den Schaden weg, film: nass gewischt, staub: Farbe, ende(m) } */
  function reiben(o, fertig) {
    const { T, F, H } = B, { N, nx, ny, drin, rand } = T, vor = B.merke(), m = new Float32Array(N), v = new Float32Array(N), nf = o.film ? new Float32Array(N) : null, fl = o.fleck ? { p: T.ort(o.fleck.x, o.fleck.y), r: o.fleck.r * T.s } : null, zone = new Uint8Array(N); let k = 0, erg = null, fp = null, an = false, hitze = 0, brand = [], w = 0, zeit = 0, tempo = 0, mahn = 0, f = 0, fb = null, wolke = [], tz = 1, nach = 1, s = { rest: 1, durch: 0 };
    for (let i = 0; i < N; i++) if (drin[i]) { const a = (i % nx + .5) * Z, b = (Math.floor(i / nx) + .5) * Z, q = fl ? Math.hypot(a - fl.p[0], b - fl.p[1]) / fl.r : 0; m[i] = q < 1 ? o.start(i, a, b, q) : 0; if (m[i] > .02) { zone[i] = 1; k++; } }
    B.bereich(); // die ganze Fläche einmal so zeigen, wie sie vor der Arbeit aussieht
    const R = o.r || 30, kraft = o.kraft || 1 / 34, grenze = o.grenze || 1e9, lim = o.lim || [.05, .16], leise = ['tuch', 'knete', 'spatel'].includes(o.geraet), masch = ['exzenter', 'polier'].includes(o.geraet);
    const malen = (i, a) => { const q = v[i] * (rand[i] ? 1.9 : 1); o.pixel(i, m[i], q > grenze ? -1 : v[i], a, zone[i], nach); if (nf && nf[i] > 0) { const t = nf[i]; a[3] += (.86 - a[3]) * t; a[4] -= .07 * t; a[5] += (.12 - a[5]) * t; } };
    const rein = () => erg && erg.rest <= lim[0]; // geschafft: die letzten Reste verschwinden von selbst
    const fest = () => { Ton.rausch(0); if (nf) nf.fill(0); if (rein()) m.fill(0); nach = 0; B.bereich(); B.male(malen, vor); if (o.ende) o.ende(m); B.bild(); };
    const el = rahmen(o.spiel, { ...o, leinwand: [W, H], ab: () => { Ton.rausch(0); B.zurueck(vor); o.ab(); }, fertig: (q) => { fest(); fertig(q, erg || { durch: 0, rest: 0 }); } }, '', reihe(taste(o.taste || 'Reicht so', 'gk', 'hell'))), x = start(el), bild = werkzeug(o.geraet), staub = tupfer(o.staub || '#e6e2d6');
    const stand = () => { let a = 0, d = 0, n = 0; for (let i = 0; i < N; i++) if (drin[i]) { if (zone[i]) a += m[i]; n++; if (v[i] * (rand[i] ? 1.9 : 1) > grenze) d++; } return { rest: a / Math.max(1, k), durch: d / n }; };
    const zu = () => {
      if (vorbei()) return; s = stand(); if (s.rest > lim[1] && mahn < 1) { mahn++; Ton.nein(); return sag(o.fehlt || `Da fehlt noch etwas: ${Math.round(s.rest * 100)} % sind noch übrig.`, 'rot'); }
      an = false; Ton.rausch(0); const q = f + brand.length + (s.rest > lim[1] ? 2 : s.rest > lim[0] ? 1 : 0) + (s.durch > .035 ? 2 : s.durch > .008 ? 1 : 0); erg = { durch: s.durch, rest: s.rest, brand: brand.length };
      schluss(Math.min(3, q), s.durch > .008 ? o.durchText || 'An den Kanten durchgeschliffen. Dort schaut die Schicht darunter heraus.' : brand.length ? 'Verbrannt! Zu lang auf einer Stelle poliert.' : s.rest > lim[0] ? o.restText || 'Nicht ganz fertig geworden.' : q ? '' : o.gut); if (o.geraet === 'polier' && q < 2) B.blitzen();
    };
    $('#gk').onclick = zu;
    const reib = (px, py, d) => {
      const c0 = Math.max(0, Math.floor((px - R) / Z)), c1 = Math.min(nx - 1, Math.ceil((px + R) / Z)), z0 = Math.max(0, Math.floor((py - R) / Z)), z1 = Math.min(ny - 1, Math.ceil((py + R) / Z)); if (c1 < c0 || z1 < z0) return;
      for (let y = z0; y <= z1; y++) for (let a = c0; a <= c1; a++) { const i = y * nx + a; if (!drin[i]) continue; const q = Math.hypot((a + .5) * Z - px, (y + .5) * Z - py) / R; if (q > 1) continue; const g = d * (1 - q * q * .7); v[i] += g; if (zone[i]) m[i] = Math.max(0, m[i] - g * kraft * (o.kante && rand[i] ? 1.4 : 1)); if (o.nimmt) { const e = i * 4 + 3; F.ge[e] = Math.max(0, F.ge[e] - g * kraft * 1.6); } if (nf) nf[i] = Math.min(1, nf[i] + g * .12); }
      B.bereich(c0, z0, c1, z1); if (nf) fb = fb ? [Math.min(fb[0], c0), Math.min(fb[1], z0), Math.max(fb[2], c1), Math.max(fb[3], z1)] : [c0, z0, c1, z1]; if (o.reibt) o.reibt(px, py, d, R);
    };
    finger(el, {
      ab: (p) => { if (vorbei()) return; fp = p; an = true; if (!leise) Ton.rausch(o.geraet === 'klotz' ? 2600 : 1100, .001); reib(p[0], p[1], 3); },
      zug: (p, d) => { if (vorbei() || !an) return; const l = Math.hypot(...d), z = Math.max(1, Math.ceil(l / 9)); if (o.topf && zeit > o.topf) { fp = p; return; } for (let i = 1; i <= z; i++) reib(fp[0] + (p[0] - fp[0]) * i / z, fp[1] + (p[1] - fp[1]) * i / z, l / z); fp = p; w += l; tempo += l; if (w > 24) { w = 0; if (leise) Ton.wisch(); else if (wolke.length < 26) { const q = Math.random() * 6.283; wolke.push({ x: p[0] + Math.cos(q) * R, y: p[1] + Math.sin(q) * R, vx: Math.cos(q) * rnd(10, 40), vy: Math.sin(q) * rnd(6, 26) + 14, t: 0, d: rnd(.35, .8), r: rnd(5, 12) }); } } },
      auf: () => { an = false; Ton.rausch(0); },
    });
    takt(el, (dt) => {
      B.flott(dt); const aus = vorbei(), sp = tempo / Math.max(dt, .001); tempo = 0; zeit += an || o.topf ? dt : 0;
      if (an && !aus && !leise) Ton.rausch(o.geraet === 'klotz' ? 2600 : o.geraet === 'polier' ? 420 : 1100, o.geraet === 'klotz' ? enge(sp / 9000, 0, .05) : .035);
      if (o.hitze && !aus) { hitze = enge(hitze + (an ? (sp < 70 ? .62 : -.35) : -.5) * dt, 0, 1); if (hitze >= 1) { hitze = .3; brand.push(fp.slice()); Ton.nein(); brumm(80); sag('Zu heiß! Die Maschine muss immer in Bewegung bleiben.', 'rot'); } }
      if (o.topf && zeit > o.topf && !aus && !f) { f = 1; Ton.nein(); sag('Der Härter hat angezogen. Jetzt reißt der Spachtel nur noch Krümel.', 'rot'); mahn = 1; }
      if (fb) { let da = 0; for (let y = fb[1]; y <= fb[3]; y++) for (let a = fb[0], i = y * nx + a; a <= fb[2]; a++, i++) if (nf[i] > 0) { nf[i] = nf[i] - dt * .9 > 0 ? nf[i] - dt * .9 : 0; da++; } B.bereich(...fb); if (!da) fb = null; }
      if (aus && (nach > 0 || rein())) { nach = Math.max(0, nach - dt * 2); if (rein()) for (let i = 0; i < N; i++) if (m[i] > 0) m[i] = Math.max(0, m[i] - dt * 2.4); B.bereich(); }
      B.male(malen, vor); B.zeichne(); x.clearRect(0, 0, W, H);
      if ((tz += dt) > .12) { tz = 0; s = stand(); buehne.deckung = o.nimmt ? enge(s.rest * 2, 0, 1) : 1; o.platz.fort(1 - s.rest, o.topf && zeit > o.topf * .7); if (o.topf) o.platz.marke(`Topfzeit ${Math.max(0, Math.ceil((o.topf - zeit) * 5 / o.topf))} min`); if (!aus && s.rest < (o.auto || .018) && (!an || s.rest < (o.auto || .018) / 2)) zu(); }
      brand.forEach((q) => { x.fillStyle = 'rgba(60,40,30,.4)'; x.beginPath(); x.ellipse(q[0], q[1], 15, 10, .4, 0, 7); x.fill(); });
      if (fl && !aus) { x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 3.4; x.setLineDash([5, 7]); x.beginPath(); x.arc(fl.p[0], fl.p[1], fl.r + 3, 0, 7); x.stroke(); x.strokeStyle = '#d99a1c'; x.lineWidth = 2; x.stroke(); x.setLineDash([]); }
      wolke = wolke.filter((q) => (q.t += dt) < q.d); wolke.forEach((q) => { q.x += q.vx * dt; q.y += q.vy * dt; const z = q.t / q.d; tupf(x, staub, q.x, q.y, q.r * (1 + z), q.r * (1 + z), .3 * (1 - z)); }); x.globalAlpha = 1;
      if (fp && !aus) { const z = an && masch ? rnd(-1.1, 1.1) : 0; stell(x, bild, fp[0] + z, fp[1] + z, R / ({ klotz: 34, exzenter: 36, polier: 38, tuch: 40, knete: 29, spatel: 30 }[o.geraet])); if (o.hitze && hitze > .05) { x.strokeStyle = hitze > .66 ? '#c23a2d' : '#f2b632'; x.lineWidth = 5; x.beginPath(); x.arc(fp[0], fp[1], R + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hitze); x.stroke(); } }
      return true;
    });
    el.probe = { m, v, T, stand, fl, zone };
  }

  /** Schleifen. art: grob (bis aufs Blech), form (Spachtel), fein (Kontrollschwarz auf Füller), matt (Lack anschleifen), finish (Staub und Läufer) */
  function schleifen(o, fertig) {
    const ex = Spiel.hat('exzenter'), ger = o.art === 'finish' || !ex ? 'klotz' : 'exzenter', r = ger === 'exzenter' ? 36 : 31, stark = ger === 'exzenter' ? 1.5 : 1.05, basis = { ...o, geraet: ger, r, spiel: `schleif_${o.art}` }, durch = hex(o.durch || '#c4cacc');
    if (o.art === 'grob') {
      const S = o.schichten.map(hex), E = S.length - 1; return reiben({ ...basis, titel: `Schleifen mit ${o.korn}`, text: o.text || 'Kreis über der Stelle, bis blankes Blech glänzt. Außen sollen die alten Schichten sanft auslaufen.', kraft: stark / 135, auto: .03, lim: [.07, .2], staub: S[1] ? o.schichten[1] : undefined, start: (i, a, b, q) => (q < .6 ? 1 : 0), pixel: (i, m, v, a, z) => {
        const w = enge(Math.max(z ? 1 - m : 0, Math.abs(v) * stark / 135 * .98), 0, 1), t = w * E + (w > .02 ? korn(i) * .16 : 0); if (t < .12) { a[3] *= 1 - t * 4; return; } const k = Math.min(E, Math.floor(t)), e = enge((t - k - .72) / .28, 0, 1); setz(a, S[k], k === E && o.blank ? .4 : .05); if (k < E && e > 0) { blend(a, S[k + 1], e); if (k + 1 === E && o.blank) a[3] = .05 + e * .35; } a[4] = (korn(i + 7) - .5) * .05; a[5] = -.9; }, gut: 'Blank bis auf den Grund, die Ränder laufen weich aus.', fehlt: 'In der Mitte sitzt noch alter Lack.' }, fertig);
    }
    if (o.art === 'form') { const sp = hex('#cdbf96'), sw = [34, 36, 38]; return reiben({ ...basis, titel: `Spachtel schleifen, ${o.korn}`, staub: '#cdbf96', text: 'Das schwarze Pulver zeigt, wo es noch hoch oder rau ist. Schleif, bis alles Schwarze weg ist, aber nicht tiefer.', kraft: stark / 56, start: (i, a, b, q) => (q < .82 ? .55 + korn(i) * .45 : 0), pixel: (i, m, v, a, z) => { if (!z) { if (v > 0) { a[3] += (.06 - a[3]) * enge(v / 30, 0, 1); a[5] = -.4; } return; } setz(a, sp, .04); blend(a, sw, enge(m * (.35 + korn(i + 3) * .65), 0, .85)); a[5] = m * .5 - .4; }, gut: 'Mit der flachen Hand ist nichts mehr zu spüren.', fehlt: 'Da ist noch Schwarz in den Tälern.' }, fertig); }
    const kante = ger === 'exzenter' ? 380 : 440;
    if (o.art === 'fein') { const sw = [30, 33, 35]; return reiben({ ...basis, fleck: null, titel: `Füller schleifen, ${o.korn}`, staub: '#c9cdc9', text: 'Das Kontrollschwarz muss überall verschwinden. An den Kanten nur einmal leicht drüber, dort ist die Schicht am dünnsten.', kraft: stark / 36, auto: .03, grenze: kante, kante: 1, start: (i) => .5 + korn(i) * .5, pixel: (i, m, v, a) => { if (v < 0) return setz(a, durch, .3); blend(a, sw, enge(m * (.25 + korn(i + 3) * .75), 0, .8)); a[3] = .06 + (1 - m) * .06; a[5] = -.3; }, gut: 'Glatt wie eine Eierschale. Kein Schwarz mehr.', fehlt: 'Wo es schwarz ist, war das Papier noch nicht.' }, fertig); }
    if (o.art === 'matt') return reiben({ ...basis, fleck: null, titel: `Anschleifen, ${o.korn}`, text: 'Auf Glanz hält nichts. Schleif, bis die ganze Fläche gleichmäßig matt ist. Vorsicht an den Kanten.', kraft: stark / 32, auto: .03, grenze: kante, kante: 1, start: () => 1, pixel: (i, m, v, a) => { if (v < 0) return setz(a, durch, .2); const t = 1 - enge(m, 0, 1); blend(a, GRAU, t * .2); a[3] += (.06 - a[3]) * t; a[5] += (-.55 - a[5]) * t; }, gut: 'Gleichmäßig matt.', fehlt: 'Da glänzt es noch.' }, fertig);
    // finish: nur die Staubpickel und Läufer, die am Teil zu sehen sind
    const N0 = buehne.nasen.map((q) => [...q]), um = N0.map(() => []);
    return reiben({ ...basis, fleck: null, r: 24, titel: 'Staub und Läufer herausschleifen', staub: '#f4f8f8', text: 'P2000, viel Wasser, nur auf den Pickeln. Alles andere bleibt in Ruhe, der Klarlack ist dünner als ein Haar.', kraft: 1 / 58, grenze: 340, start: (i, a, b) => { const k = N0.findIndex(([x, y, l, q]) => Math.hypot(a - x, b - enge(b, y, y + l)) < Math.abs(q) + 4.5); if (k >= 0) um[k].push(i); return k >= 0 ? 1 : 0; },
      pixel: (i, m, v, a) => { if (v < 0) return setz(a, durch, .1); const q = enge(v / 40, 0, 1); blend(a, GRAU, q * .2); a[3] -= q * .78; a[5] = a[5] * (1 - q) - q * .3; }, reibt: () => { const p = $('#gs').probe; if (!p) return; buehne.nasen = N0.map(([x, y, l, q], k) => { let s = 0; for (const i of um[k]) s += p.m[i]; return [x, y, l, q * (.02 + .98 * Math.sqrt(s / Math.max(1, um[k].length)))]; }); }, ende: () => { buehne.nasen = []; }, gut: 'Alles plan.', durchText: 'Durch den Klarlack geschliffen.', fehlt: 'Da stehen noch Pickel.' }, fertig);
  }
  const fett = (i) => .4 + .6 * Math.abs(Math.sin((i % 170) * .06 + 1.3) * Math.cos(i / 170 * .09) + .3 * Math.sin((i % 170) * .19 + i / 170 * .13));
  const entfetten = (o, fertig) => reiben({ spiel: 'entfetten', titel: 'Entfetten', text: 'Mit dem nassen Tuch auftragen und gleich mit dem trockenen abnehmen. Ein Fingerabdruck reicht für einen Krater im Lack.', geraet: 'tuch', r: 42, kraft: 1 / 22, auto: .03, lim: [.08, .22], film: 1, start: () => 1, pixel: (i, m, v, a) => { a[4] = m * .11 * fett(i); if (o.ton && m < 1) blend(a, hex(o.ton), (1 - m) * .3); }, gut: 'Fettfrei.', fehlt: 'Da sind noch Schlieren.', ...o, fleck: null }, fertig);
  const kneten = (o, fertig) => reiben({ spiel: 'kneten', titel: 'Kneten', text: 'Gleitmittel drauf und die Knete ohne Druck über den Lack schieben. Sie zieht heraus, was festsitzt.', geraet: 'knete', r: 31, kraft: 1 / 40, auto: .02, film: 1, nimmt: 1, start: () => 1, pixel: (i, m, v, a) => { if (!o.eisen && korn(i) > .93 && m > .1) blend(a, [120, 126, 122], m * .8); a[3] += (.95 - a[3]) * (1 - m); }, gut: 'Glatt wie Glas, der Plastiktütentest besteht.', fehlt: 'Es fühlt sich noch rau an.', ...o, fleck: null }, fertig);
  /** Poliert wird, wo es stumpf ist. Glänzt noch alles, geht es nur um den Kratzer. */
  const polieren = (o, fertig) => { const col = hex(o.farbe), paste = [238, 234, 224], px = B.F.px, { N, drin, n } = B.T, stumpf = new Uint8Array(N); let k = 0; for (let i = 0; i < N; i++) if (drin[i] && px[i * 4 + 3] < 225) { stumpf[i] = 1; k++; } const flaeche = o.kreide || k > n * .012; reiben({ spiel: 'polieren', titel: 'Polieren', text: 'Mit dem Schwamm in Bewegung bleiben, Bahn für Bahn. Wer stehen bleibt, verbrennt den Klarlack.', geraet: 'polier', r: 38, kraft: 1 / 72, hitze: 1, auto: .03, lim: [.07, .2], staub: '#f3efe4', start: (i) => (!flaeche || o.kreide || stumpf[i] ? .75 + korn(i) * .25 : 0), pixel: (i, m, v, a, z, nach) => { const t = z ? 1 - enge(m, 0, 1) : enge(v / 60, 0, 1); blend(a, col, t); a[3] += (.97 - a[3]) * t; a[5] += (.03 - a[5]) * t; if (v > 0) blend(a, paste, Math.exp(-v / 24) * Math.min(1, v / 6) * .6 * nach); }, gut: 'Spiegelt. Du siehst dich selbst grinsen.', fehlt: 'Da ist es noch stumpf.', ...o, fleck: flaeche || !o.fleck ? null : { ...o.fleck, r: o.fleck.r * 1.7 } }, fertig); };
  /** Spachtel: erst Härter dosieren, dann ziehen */
  function spachteln(o, fertig) {
    haerter({ ...o }, (f1, zuviel) => { const sp = hex('#cdbf96'); reiben({ spiel: 'spachteln', titel: 'Spachtel ziehen', text: 'Fest über die Stelle ziehen, bis das Tal voll ist. Er bindet in fünf Minuten ab, also zügig.', geraet: 'spatel', r: 28, kraft: 1 / 52, topf: 15, auto: .02, lim: [.06, .2], start: (i, a, b, q) => (q < .8 ? 1 - q * .3 : 0), pixel: (i, m, v, a, z) => { if (!z) { if (v > 0) { const t = enge(v / 160, 0, .35) * (korn(i) > .3 ? 1 : .3); blend(a, sp, t); a[3] *= 1 - t; } return; } const t = enge((1 - m) * 1.35, 0, 1); blend(a, sp, t); a[3] += (.05 - a[3]) * t; a[4] = (korn(i >> 2) - .5) * .07 * t; a[5] = t * .55; a[6] = m; }, gut: 'Voll, dünn und ohne Luftblasen.', fehlt: 'Das Tal ist noch nicht voll.', restText: 'Da bleiben Löcher. Die sieht man später im Glanz.', ende: (m) => { const F = B.F; for (let i = 0; i < m.length; i++) F.h[i] *= m[i]; B.steigung(); }, ...o }, (f2, e) => fertig(Math.min(3, f1 + f2), { ...e, haerter: zuviel })); });
  }
  const flach = '<rect x="-90" y="-170" width="480" height="580" fill="#dfe4da"/>';
  function haerter(o, weiter) {
    let v = 0, an = false; const X = (p) => 40 + p / 5 * 220;
    rahmen('haerter', { ...o, titel: 'Härter zugeben', text: 'Zwei Prozent, das ist ein Strang so lang wie die Spachtelkugel breit ist. Zu wenig bleibt weich, zu viel blutet gelb durch den Lack.', fertig: (f) => weiter(f, v > 3.1) }, flach + P('M52 150q-10 -46 46 -58t104 10q50 22 26 58t-92 26t-84 -36z', '#cdbf96') + L('M96 118q40 -16 92 0', '#fff', 5, .4) + '<path id="hs" d="M84 132h0" stroke="#c23a2d" stroke-width="9" stroke-linecap="round"/>' + `<rect x="40" y="26" width="220" height="16" rx="8" fill="#24312b"/><rect x="${X(1.6)}" y="26" width="${X(2.5) - X(1.6)}" height="16" fill="#57b36a"/><path id="hz" d="M0 20v28" stroke="#f2b632" stroke-width="5" stroke-linecap="round"/>` + [0, 1, 2, 3, 4, 5].map((i) => tx(X(i), 62, `${i} %`, 14)).join(''), reihe(taste('Halten: Tube drücken')));
    const mal = () => { drehe('#hz', `translate(${X(Math.min(5, v))} 0)`); at('#hs', { d: `M84 132q20 -14 ${Math.min(140, v * 44).toFixed(1)} -4` }); }; mal();
    halten([$('#gk'), $('#gs')], (dt) => { if (vorbei()) return; an = true; v += dt * 1.25; mal(); if (Math.random() < dt * 9) Ton.blubb(); }, () => { if (vorbei() || !an || v < .5) return; const ok = v >= 1.6 && v <= 2.5; schluss(ok ? 0 : v < 1.2 || v > 3.1 ? 2 : 1, ok ? 'Einfarbig durchkneten, keine Schlieren. Fertig.' : v < 1.6 ? `${komma(v)} %. Der bleibt lang weich.` : `${komma(v)} %. Zu viel, das Peroxid kann später durchschlagen.`); });
  }

  // ---------- Ausbeulen: am Spiegelbild arbeiten ----------
  /** Beule in die Höhenkarte drücken: weiche Mulde mit leicht aufgeworfenem Rand, bei scharf mit Knick */
  const mulde = (T, fleck) => enge(fleck.r * T.s * .62, 22, 40);
  function gauss(T, h, px, py, a, s) { const r = s * 3, { nx, ny } = T, y0 = Math.max(0, Math.floor((py - r) / Z)), y1 = Math.min(ny - 1, Math.ceil((py + r) / Z)), x0 = Math.max(0, Math.floor((px - r) / Z)), x1 = Math.min(nx - 1, Math.ceil((px + r) / Z)); for (let y = y0; y <= y1; y++) for (let q = x0; q <= x1; q++) { const dx = (q + .5) * Z - px, dy = (y + .5) * Z - py; h[y * nx + q] += a * Math.exp(-(dx * dx + dy * dy) / (2 * s * s)); } return [x0, y0, x1, y1]; }
  function delle(fleck, tief, scharf) {
    const { T, F } = B, h = F.h, [cx, cy] = T.ort(fleck.x, fleck.y), R = mulde(T, fleck); gauss(T, h, cx, cy, -tief, R); for (let i = 0; i < 10; i++) gauss(T, h, cx + Math.cos(i * .628) * R * 2, cy + Math.sin(i * .628) * R * 1.8, tief * .1, R * .42);
    if (scharf) for (let i = -5; i <= 5; i++) gauss(T, h, cx + i * R * .2, cy + i * R * .05 - 2, -tief * .16, R * .16); B.steigung();
  }
  function beule(o, fertig) {
    const { T, F, H } = B, { N, drin } = T, vor = B.merke(), h = F.h, [cx, cy] = T.ort(o.fleck.x, o.fleck.y), D = o.tief, R = mulde(T, o.fleck), HEB = 58; let erg = null, innen = true, fp = null, an = false, kr = 0, schl = 0, dehn = 0, blitz = 0, tz = 1, M = [D, 0];
    const mass = () => { let a = 0, b = 0; for (let i = 0; i < N; i++) if (drin[i]) { if (h[i] < a) a = h[i]; if (h[i] > b) b = h[i]; } return [-a, b]; }; M = mass(); if (M[0] < D * .6) { delle(o.fleck, D); M = mass(); }
    const ende = () => { buehne.streif = 0; B.bild(); }, el = rahmen('beule', { titel: 'Ausbeulen', text: 'Lies die Spiegelung: Wo sich die Streifen biegen, ist das Blech krumm. Von innen drücken hebt, von außen klopfen senkt. Fang am Rand der Beule an.', ...o, leinwand: [W, H], ab: () => { ende(); B.zurueck(vor); o.ab(); }, fertig: (f) => { ende(); fertig(f, erg || { rest: .5 }); } }, '', reihe(taste('Von innen drücken', 'gi'), taste('Von außen klopfen', 'ga', 'hell'), taste('Passt so', 'gk', 'hell'))), x = start(el), hebel = werkzeug('hebel'), hammer = werkzeug('hammer');
    const druck = (px, py, a, s) => { B.steigung(...gauss(T, h, px, py, a, s)); M = mass(); }, wahl = (q) => { innen = q; $('#gi').className = `knopf ${q ? 'gelb' : 'hell'} breit`; $('#ga').className = `knopf ${q ? 'hell' : 'gelb'} breit`; }; $('#gi').onclick = () => wahl(true); $('#ga').onclick = () => wahl(false);
    finger(el, { ab: (p) => { if (vorbei()) return; fp = p; an = true; kr = 0; }, zug: (p) => { fp = p; }, auf: () => {
      if (!an || vorbei()) return; an = false; if (kr < .12) return; const [px, py] = [fp[0], fp[1] - HEB], t0 = M[0], mitte = Math.hypot(px - cx, py - cy) < R * .55; let a = kr * (innen ? 1.7 : -1.1); schl++;
      if (innen && mitte && t0 > D * .72) { a *= .5; dehn++; sag('Halt, von außen nach innen! Aus der Mitte heraus dehnst du das Blech, dann ploppt es wie ein Knackfrosch.', 'rot'); Ton.nein(); }
      druck(px, py, a, innen ? R * .82 : R * .5); blitz = .18; Ton.tack(.4 + kr * .7); brumm(12 + kr * 25); kr = 0; const [t, b] = M; if (b > .9 && innen) sag('Jetzt steht es an einer Stelle heraus. Klopf es von außen zurück.'); else if (Math.max(t, b) < .28) sag('Die Streifen laufen gerade. Das sieht keiner mehr.', 'gut'); } });
    $('#gk').onclick = () => { if (vorbei()) return; const [t, b] = M, r = Math.max(t, b); if (r >= .35 && r > D * .8) return sag('Da hast du noch gar nichts geschafft.', 'rot'); if (schl > 26) dehn++; erg = { rest: Math.round(r * 10) / 10 }; const f = (r < .35 ? 0 : r < 1 ? 1 : 2) + (dehn > 1 ? 1 : 0); schluss(Math.min(3, f), r < .35 ? (dehn > 1 ? 'Glatt, aber das Blech ist gedehnt.' : 'Zurückgeholt.') : `${komma(r)} mm sind noch krumm.`); };
    takt(el, (dt) => {
      B.flott(dt); if (an) kr = Math.min(1, kr + dt * 1.15); blitz -= dt; const ziel = vorbei() ? 0 : 1; buehne.streif += (ziel - buehne.streif) * Math.min(1, dt * 7); B.zeichne(); x.clearRect(0, 0, W, H);
      if (fp && !vorbei()) { const a = fp[0], b = fp[1] - HEB, stoss = blitz > 0 ? -blitz * 30 : 0; x.fillStyle = innen ? 'rgba(242,182,50,.28)' : 'rgba(194,58,45,.24)'; x.beginPath(); x.arc(a, b, 11 + kr * 14, 0, 7); x.fill(); x.strokeStyle = O; x.lineWidth = 5; x.stroke(); x.strokeStyle = innen ? '#f2b632' : '#e0503f'; x.lineWidth = 3; x.stroke(); stell(x, innen ? hebel : hammer, a, b + 16 + (an ? kr * 7 : 0) + stoss); }
      if ((tz += dt) > .12) { tz = 0; o.platz.marke(`Tal ${komma(M[0])} mm, Berg ${komma(M[1])} mm`); o.platz.fort(1 - Math.max(...M) / D); } return true;
    });
    el.probe = { h, T, mass, cx, cy, R, wahl, HEB };
  }

  // ---------- Pistole füllen: Düse und Mischverhältnis ----------
  const TOPF = {
    fueller: { duese: 2, warum: 'Füller ist dick wie Sahne, der braucht 1,8 mm.', teile: [['Füller', '#a7aca8', 4], ['Härter', '#e8dfae', 1], ['Verdünnung', '#dcecf0', 1]], v: '4 : 1 : 1' },
    basis: { duese: 0, warum: 'Basislack ist dünn und braucht feine Tröpfchen, also 1,3 mm.', teile: [['Basislack', null, 2], ['Verdünnung', '#dcecf0', 1]], v: '2 : 1' },
    klar: { duese: 0, warum: 'Klarlack zerstäubt fein mit 1,3 mm.', teile: [['Klarlack', '#efe9cf', 2], ['Härter', '#e8dfae', 1]], v: '2 : 1' },
  };
  function mischen(o, fertig) {
    const A = TOPF[o.art], D = ['1,3', '1,6', '1,8'], sum = A.teile.reduce((a, t) => a + t[2], 0), h = [], Y = (q) => 196 - q * 158; let i = 0, v = 0, f = 0, d = -1, rate = 1;
    rahmen('mischen_lack', { ...o, titel: 'Pistole vorbereiten', text: `Welche Düse nimmst du für ${{ fueller: 'den Füller', basis: 'den Basislack', klar: 'den Klarlack' }[o.art]}?`, fertig: (q) => fertig(q, rate) }, flach + '<g id="mb"></g>' + P('M84 28L98 206H202L216 28', 'none') + '<g id="ms"></g>' + L('M232 60l30 -22', O, 2, .3) + `<g id="md" transform="translate(262 96)">${disc(0, 0, 25, 'url(#mStahl)') + disc(0, 0, 16, '#59646a')}<circle id="mdl" r="3" fill="#f2b632"/></g>`, reihe(...D.map((q, k) => taste(`${q} mm`, `gd${k}`, 'hell'))));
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
    rahmen('farbton', { titel: 'Farbton suchen', text: 'Ein Code hat oft mehrere Nuancen. Halt ein Kärtchen ans Blech: Verschwindet die Kante dazwischen, stimmt der Ton. Aber trau dem Werkstattlicht nicht.', ...o, fertig: (f) => fertig(f, { ton: e }) }, `<rect id="fw" x="-90" y="-170" width="480" height="580"/><rect id="fb" x="-90" y="-170" width="480" height="274"/><g id="fh"></g>${V.map((q, i) => `<g data-fk="${i}" transform="translate(${10 + (i % 3) * 96} ${116 + Math.floor(i / 3) * 52})"><rect width="88" height="44" rx="4" fill="#fff"/><rect x="4" y="4" width="80" height="36" rx="2" class="fk"/></g>`).join('')}`, reihe(taste('Tageslicht', 'gt1', 'hell'), taste('Den mischen')));
    const glitz = o.metall ? Array.from({ length: 90 }, () => `<circle cx="${rnd(0, 300).toFixed(0)}" cy="${rnd(0, 104).toFixed(0)}" r=".8" fill="#fff" opacity=".5"/>`).join('') : '';
    const mal = () => { at('#fw', { fill: tag ? '#eef1f3' : '#e9d9ae' }); at('#fb', { fill: zeig(c0) }); document.querySelectorAll('.fk').forEach((q, i) => q.setAttribute('fill', zeig(sp(V[i].d), V[i].t))); $('#fh').innerHTML = (wahl < 0 ? tx(150, 58, 'Tipp ein Kärtchen an', 19, c0[0] + c0[1] + c0[2] > 380 ? '#1f2a26' : '#fff') : `<rect x="90" y="18" width="120" height="68" fill="${zeig(sp(V[wahl].d), V[wahl].t)}"/>`) + glitz; document.querySelectorAll('[data-fk]').forEach((q, i) => q.firstChild.setAttribute('stroke', i === wahl ? '#f2b632' : 'none')); document.querySelectorAll('[data-fk]').forEach((q) => q.firstChild.setAttribute('stroke-width', 4)); }; mal();
    document.querySelectorAll('[data-fk]').forEach((q) => { q.style.cursor = 'pointer'; q.addEventListener('pointerdown', () => { if (vorbei()) return; wahl = +q.dataset.fk; Ton.klick(); mal(); }); });
    $('#gt1').onclick = () => { if (tag) { tag = false; $('#gt1').textContent = 'Tageslicht'; return mal(); } const los = () => { tag = true; $('#gt1').textContent = 'Werkstattlicht'; sag('Jetzt siehst du die Farbe, wie sie draußen aussieht.'); mal(); }; if (o.tageslicht) o.tageslicht(los); else los(); };
    $('#gk').onclick = () => { if (wahl < 0) return sag('Halt zuerst ein Kärtchen ans Blech.'); e = V[wahl].u; schluss(e ? 2 : 0, e ? (V[wahl].t && !tag ? 'Im Werkstattlicht sah er gleich aus. Draußen wird man es sehen.' : 'Knapp daneben ist beim Lack voll daneben.') : 'Treffer. Die Kante ist weg, bei jedem Licht.'); };
    $('#gs').probe = { V, richtig: V.findIndex((q) => !q.u) };
  }

  // ---------- Spaltmaß: Teil ausrichten, dann erst festziehen ----------
  function spalt(o, fertig) {
    let [x, y] = o.start || [rnd(-46, -24) * (Math.random() < .5 ? -1 : 1), rnd(18, 40) * (Math.random() < .5 ? -1 : 1)], h = 0; const col = o.farbe || o.j.farbe, d = mix(col, '#0c1014', .18), q = 9, soll = o.soll || 3.5, naben = o.namen || ['zur Haube', 'zur Tür'];
    const svg = rahmen('spalt', { titel: 'Spaltmaß einstellen', text: `Richte das Teil aus, bis beide Spalte ${komma(soll)} mm breit sind. Dann halten, bis die Schrauben greifen.`, ...o, fertig }, `<rect width="300" height="220" fill="#15191b"/><path d="M-10 -10H310V58Q160 46 -10 62Z" fill="${d}"/><path d="M212 ${64}H310V230H212Z" fill="${d}"/><g id="sm"><path d="M-60 62Q100 49 212 58V240H-60Z" fill="${col}" transform="translate(0 0)"/><path d="M-60 76Q100 63 212 72" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/></g><g id="s1"></g><g id="s2"></g>` + Griff.balken);
    const zahl2 = (id, a, b, v, t) => { const ok = Math.abs(v - soll) < .45; $(id).innerHTML = `<rect x="${a - 47}" y="${b - 19}" width="94" height="38" rx="6" fill="${ok ? '#2f7a4a' : '#24312b'}"/>${tx(a, b - 3, t, 13, '#dfe6da')}${tx(a, b + 14, `${komma(Math.max(0, v))} mm`, 17, '#fff')}`; };
    finger(svg, { zug: (p, e) => { x += e[0] * .55; y += e[1] * .55; } });
    takt(svg, (dt, t) => { if (vorbei()) return false; const a = x + Math.sin(t * 2.3) * 2.2, b = y + Math.cos(t * 1.7) * 2.2, v1 = soll + b / q, v2 = soll - a / q, ok = Math.abs(v1 - soll) < .45 && Math.abs(v2 - soll) < .45; drehe('#sm', `translate(${a - soll * q + 0} ${b + soll * q - 2})`); zahl2('#s1', 92, 130, v1, naben[0]); zahl2('#s2', 252, 176, v2, naben[1]); h = enge(h + (ok ? dt : -dt * .7), 0, 1); Griff.fort(h); if (h < 1) return true; Ton.klack(); brumm(30); schluss(0, o.gut || 'Links wie rechts gleich. So sieht ein gerades Auto aus.'); return false; });
  }

  // ---------- Abkleben: Band am Rand entlang ----------
  function kleben(o, fertig) {
    const { T, H } = B, liste = Karo.masken(o.c, o.id, o.j); let i = 0, f = 0;
    const px = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => T.ort(+a, +b).map((q) => q.toFixed(1)).join(' '));
    const weiter = () => {
      if (i >= liste.length) return fertig(f, {}); const q = liste[i]; i++; o.platz.marke(`${i} von ${liste.length}`);
      Griff.naht({ ...o, stil: 'band', vb: `0 0 ${W} ${H}`, pfad: px(q.pfad), titel: `Abkleben: ${q.name}`, text: q.text || 'Führ das Band genau an der Kante entlang. Beginn am gelben Punkt.', gut: 'Kante sitzt, fest angedrückt.', bild: () => '', ab: () => { o.anbau(0); o.ab(); }, fertig: (p) => { f = Math.max(f, p); o.anbau(i); weiter(); } });
    };
    weiter();
  }

  window.LackSpiel = { W, lage: B.lage, delle, mulde, gauss, werkzeug, stell, haerter, spritzen, schleifen, entfetten, kneten, polieren, spachteln, beule, mischen, farbton, kleben, spalt };
  Object.assign(Griff, { spalt: (o) => spalt(o, o.fertig) });
})();
