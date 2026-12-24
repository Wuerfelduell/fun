/* Stutzig: die Figuren. Jede liegt auf einem Feld von 100 × 110 Zellen, y nach unten, und steht auf dem Stamm
   (Spalten 48 bis 52, ab Zeile 66). Formen werden der Reihe nach dazugemalt, "-" davor schneidet wieder weg.
   e: Ellipse x, y, rx, ry, Drehung in Grad · k: Keule von x, y, r nach x, y, r · p: Vieleck x, y, x, y … */
((welt) => {
  const FIGUREN = {
    huhn: { name: 'Huhn', ein: 'ein Huhn', form: [['e', 46, 70, 33, 27, -10], ['p', 6, 34, 26, 46, 34, 70, 14, 74], ['k', 62, 62, 17, 70, 38, 13], ['e', 72, 32, 14, 13], ['e', 63, 19, 5.5, 6], ['e', 72, 15, 6, 7], ['e', 81, 20, 5, 6], ['p', 83, 27, 95, 34, 83, 41], ['p', 36, 88, 62, 88, 68, 110, 32, 110]] },
    schwan: { name: 'Schwan', ein: 'ein Schwan', form: [['e', 56, 80, 36, 23], ['p', 80, 66, 96, 44, 92, 86], ['k', 28, 80, 13, 20, 52, 8.5], ['k', 20, 52, 8.5, 32, 28, 8], ['e', 29, 23, 12, 10], ['p', 20, 17, 5, 27, 20, 31], ['p', 34, 94, 74, 94, 70, 110, 36, 110]] },
    ente: { name: 'Ente', ein: 'eine Ente', form: [['e', 46, 80, 38, 25], ['e', 62, 38, 22, 21], ['k', 58, 56, 17, 54, 72, 20], ['p', 81, 32, 96, 38, 95, 47, 80, 49], ['p', 5, 50, 30, 64, 14, 90], ['p', 30, 98, 64, 98, 66, 110, 28, 110]] },
    katze: { name: 'Katze', ein: 'eine Katze', form: [['k', 48, 88, 27, 48, 62, 19], ['e', 48, 40, 25, 20], ['p', 24, 38, 24, 9, 45, 24], ['p', 72, 38, 72, 9, 51, 24], ['k', 74, 101, 7, 90, 86, 6.5], ['k', 90, 86, 6.5, 85, 64, 6], ['p', 21, 90, 76, 90, 80, 110, 18, 110]] },
    hase: { name: 'Hase', ein: 'ein Hase', form: [['k', 50, 88, 28, 50, 70, 20], ['e', 50, 52, 21, 18], ['k', 41, 40, 8, 33, 14, 7.5], ['k', 59, 40, 8, 69, 17, 7.5], ['e', 81, 92, 10, 10], ['p', 22, 90, 78, 90, 80, 110, 20, 110]] },
    elefant: { name: 'Elefant', ein: 'ein Elefant', form: [['e', 60, 62, 34, 27], ['e', 32, 48, 22, 22], ['k', 16, 54, 9, 12, 82, 6.5], ['k', 12, 82, 6.5, 20, 92, 5.5], ['p', 36, 74, 57, 74, 57, 110, 36, 110], ['p', 70, 68, 94, 66, 90, 110, 70, 110]] },
    schnecke: { name: 'Schnecke', ein: 'eine Schnecke', form: [['e', 61, 62, 32, 31], ['k', 16, 98, 10, 88, 102, 7], ['k', 17, 96, 10, 14, 66, 7.5], ['k', 11, 62, 4, 6, 42, 4], ['k', 17, 62, 4, 23, 42, 4], ['p', 24, 84, 90, 84, 92, 98, 20, 98], ['p', 12, 96, 92, 100, 95, 110, 8, 110]] },
    wal: { name: 'Wal', ein: 'ein Wal', form: [['e', 46, 78, 40, 27], ['k', 78, 74, 14, 86, 48, 7], ['e', 76, 40, 13, 7.5, 28], ['e', 90, 38, 7.5, 12, 24], ['k', 34, 56, 5.5, 34, 30, 5], ['e', 24, 25, 14, 7.5, -20], ['e', 44, 25, 14, 7.5, 20], ['p', 26, 98, 68, 98, 64, 110, 30, 110]] },
    eule: { name: 'Eule', ein: 'eine Eule', form: [['e', 50, 64, 30, 42], ['p', 22, 44, 17, 10, 48, 26], ['p', 78, 44, 83, 10, 52, 26], ['e', 20, 74, 9, 23, 8], ['e', 80, 74, 9, 23, -8], ['p', 32, 96, 68, 96, 74, 110, 26, 110]] },
    kaktus: { name: 'Kaktus', ein: 'ein Kaktus', form: [['k', 50, 110, 17, 50, 26, 16], ['k', 40, 80, 9, 19, 80, 9], ['k', 19, 80, 9, 19, 48, 9.5], ['k', 60, 66, 9, 82, 66, 9], ['k', 82, 66, 9, 82, 34, 9.5]] },
    pilz: { name: 'Pilz', ein: 'ein Pilz', form: [['e', 50, 54, 43, 42], ['-p', 0, 60, 100, 60, 100, 110, 0, 110], ['k', 50, 62, 15, 50, 96, 20], ['p', 30, 96, 70, 96, 73, 110, 27, 110]] },
    kanne: { name: 'Gießkanne', ein: 'eine Gießkanne', form: [['e', 66, 44, 26, 26], ['-e', 66, 44, 15, 15], ['p', 38, 98, 38, 76, 20, 38, 9, 44], ['p', 3, 38, 20, 24, 28, 38, 9, 54], ['p', 36, 54, 84, 54, 88, 110, 32, 110]] },
    teekanne: { name: 'Teekanne', ein: 'eine Teekanne', form: [['e', 80, 70, 16, 22], ['-e', 81, 70, 7.5, 12.5], ['e', 48, 76, 31, 28], ['e', 48, 46, 18, 9], ['e', 48, 33, 7, 7], ['k', 24, 84, 11, 9, 50, 5.5], ['p', 32, 98, 64, 98, 68, 110, 28, 110]] },
    herz: { name: 'Herz', ein: 'ein Herz', form: [['e', 29, 40, 23, 24], ['e', 71, 40, 23, 24], ['p', 9, 52, 38, 34, 62, 34, 91, 52, 56, 104, 44, 104], ['p', 38, 98, 62, 98, 66, 110, 34, 110]] },
    zwerg: { name: 'Zwerg', ein: 'ein Zwerg', form: [['p', 62, 5, 28, 50, 74, 50], ['e', 50, 56, 23, 17], ['e', 50, 86, 30, 22], ['e', 20, 82, 9, 15, 15], ['e', 80, 82, 9, 15, -15], ['p', 24, 92, 76, 92, 80, 110, 20, 110]] },
    krug: { name: 'Bierkrug', ein: 'ein Bierkrug', form: [['e', 72, 70, 22, 26], ['-e', 73, 70, 11, 14], ['e', 24, 34, 13, 12], ['e', 42, 25, 16, 15], ['e', 61, 33, 14, 12], ['p', 17, 36, 69, 36, 71, 110, 15, 110]] },
    dino: { name: 'Dino', ein: 'ein Dino', form: [['e', 44, 74, 31, 21], ['k', 62, 72, 14, 77, 34, 8.5], ['e', 81, 26, 14, 9.5], ['k', 24, 76, 13, 7, 100, 5], ['p', 20, 80, 37, 80, 37, 110, 20, 110], ['p', 46, 80, 67, 80, 66, 110, 46, 110]] },
    krone: { name: 'Krone', ein: 'eine Krone', form: [['p', 11, 32, 31, 60, 50, 24, 69, 60, 89, 32, 84, 100, 16, 100], ['e', 12, 30, 7, 7], ['e', 50, 20, 8.5, 8.5], ['e', 88, 30, 7, 7], ['p', 14, 90, 86, 90, 86, 110, 14, 110]] },
  };
  const W = 100, H = 110;

  /* Liegt die Mitte der Zelle in der Form? */
  function drin(f, x, y) {
    const [art, ...a] = f, t = art.replace('-', '');
    if (t === 'e') { const w = ((a[4] || 0) * Math.PI) / 180, dx = x - a[0], dy = y - a[1], u = dx * Math.cos(w) + dy * Math.sin(w), v = dy * Math.cos(w) - dx * Math.sin(w); return (u / a[2]) ** 2 + (v / a[3]) ** 2 <= 1; }
    if (t === 'k') { const dx = a[3] - a[0], dy = a[4] - a[1], s = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * s, y - a[1] - dy * s) <= a[2] + (a[5] - a[2]) * s; }
    let r = false;
    for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) if (a[i + 1] > y !== a[j + 1] > y && x < ((a[j] - a[i]) * (y - a[i + 1])) / (a[j + 1] - a[i + 1]) + a[i]) r = !r;
    return r;
  }
  const fertig = {};
  /** Die Figur als Feld aus 0 und 1, auf Wunsch gespiegelt. */
  function raster(id, spiegel) {
    const k = id + (spiegel ? '<' : '');
    if (fertig[k]) return fertig[k];
    const r = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = spiegel ? W - x - 0.5 : x + 0.5;
      let an = 0;
      for (const f of FIGUREN[id].form) if (drin(f, px, y + 0.5)) an = f[0][0] === '-' ? 0 : 1;
      if (x >= 48 && x < 52 && y >= 66) an = 1;
      r[y * W + x] = an;
    }
    return (fertig[k] = r);
  }
  /** Umrisse eines Feldes als Listen von [x, y], leicht geglättet. */
  function umriss(feld, glatt = 1) {
    let a = new Float32Array((W + 2) * (H + 2));
    const B = W + 2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) a[(y + 1) * B + x + 1] = feld[y * W + x] ? 1 : 0;
    for (let g = 0; g < glatt; g++) {
      const b = a.slice();
      for (let y = 1; y <= H; y++) for (let x = 1; x <= W; x++) { const i = y * B + x; b[i] = (a[i] * 4 + (a[i - 1] + a[i + 1] + a[i - B] + a[i + B]) * 2 + a[i - B - 1] + a[i - B + 1] + a[i + B - 1] + a[i + B + 1]) / 16; }
      a = b;
    }
    /* Marschierende Quadrate: jede Kante bekommt eine Nummer, Strecken werden zu Ringen verbunden. */
    const weiter = new Map(), S = 0.5, t = (p, q) => (S - p) / (q - p);
    const strecke = (p, q) => weiter.set(p, q), ort = new Map();
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
      const i = y * B + x, p = a[i], q = a[i + 1], r = a[i + B + 1], s = a[i + B], f = (p > S ? 8 : 0) | (q > S ? 4 : 0) | (r > S ? 2 : 0) | (s > S ? 1 : 0);
      if (!f || f === 15) continue;
      const o = i * 2, u = (i + B) * 2, l = i * 2 + 1, re = (i + 1) * 2 + 1;
      const O = () => (ort.set(o, [x - 0.5 + t(p, q), y - 0.5]), o), U = () => (ort.set(u, [x - 0.5 + t(s, r), y + 0.5]), u), L = () => (ort.set(l, [x - 0.5, y - 0.5 + t(p, s)]), l), R = () => (ort.set(re, [x + 0.5, y - 0.5 + t(q, r)]), re);
      /* innen liegt immer rechts der Laufrichtung */
      switch (f) {
        case 1: strecke(U(), L()); break; case 2: strecke(R(), U()); break; case 3: strecke(R(), L()); break; case 4: strecke(O(), R()); break;
        case 5: strecke(O(), L()); strecke(U(), R()); break; case 6: strecke(O(), U()); break; case 7: strecke(O(), L()); break; case 8: strecke(L(), O()); break;
        case 9: strecke(U(), O()); break; case 10: strecke(L(), U()); strecke(R(), O()); break; case 11: strecke(R(), O()); break; case 12: strecke(L(), R()); break; case 13: strecke(U(), R()); break; case 14: strecke(L(), U()); break;
      }
    }
    const ringe = [];
    while (weiter.size) { const [start] = weiter.keys(), ring = []; let k = start; while (weiter.has(k)) { const n = weiter.get(k); weiter.delete(k); ring.push(ort.get(k)); k = n; } if (ring.length > 5) ringe.push(ring); }
    return ringe;
  }
  const F = { FIGUREN, W, H, raster, umriss };
  if (typeof module !== 'undefined') module.exports = F; else welt.Figuren = F;
})(this);
