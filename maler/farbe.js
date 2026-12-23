/* Farben mischen wie im echten Kübel: Pigmente schlucken Licht (Kubelka-Munk, drei Kanäle statt des ganzen Spektrums).
   Deshalb wird Gelb mit Blau hier wirklich Grün und nicht Grau. Läuft auch in Node. */
(() => {
  // k: was ein Spritzer in Rot, Grün und Blau schluckt
  const PASTE = {
    gelb: { name: 'Gelb', k: [0.001, 0.03, 0.5], zeig: '#ffd21f' },
    ocker: { name: 'Ocker', k: [0.06, 0.2, 0.62], zeig: '#c98a2b' },
    rot: { name: 'Oxidrot', k: [0.07, 0.6, 0.72], zeig: '#a63a26' },
    pink: { name: 'Magenta', k: [0.012, 0.55, 0.1], zeig: '#d6287f' },
    blau: { name: 'Blau', k: [0.72, 0.24, 0.035], zeig: '#1d55b8' },
    schwarz: { name: 'Schwarz', k: [0.5, 0.5, 0.48], zeig: '#26262b' },
  };
  const WEISS = [0.004, 0.0045, 0.006];
  const lin2s = (r) => (r <= 0.0031308 ? 12.92 * r : 1.055 * r ** (1 / 2.4) - 0.055);
  const s2lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  /** rezept: { paste: Spritzer }, weiss: Teile Weiß (1 = ein Kübel). nass macht dunkler und satter. Ergebnis [r,g,b] 0 bis 255. */
  function misch(rezept, weiss = 1, nass = false) {
    return [0, 1, 2].map((i) => {
      let k = WEISS[i];
      for (const p in rezept) k += PASTE[p].k[i] * rezept[p] / weiss;
      if (nass) k = k * 1.45 + 0.006;
      return Math.round(255 * lin2s(1 + k - Math.sqrt(k * k + 2 * k)));
    });
  }
  function lab([r, g, b]) {
    const [R, G, B] = [r, g, b].map((v) => s2lin(v / 255)), f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.9505), y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.089);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  /** Farbabstand Delta E (CIE 1976): unter 2 sieht es fast niemand, ab 5 jeder. */
  const abstand = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  const css = (c, a = 1) => (a === 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`);
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const mitte = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  /** Dunkle oder helle Schrift auf dieser Farbe. */
  const schrift = (c) => (lab(c)[0] > 58 ? '#1c2540' : '#ffffff');

  // Farbtöne des Fächers. deck: Deckkraft, reines Gelb und Rot decken schlechter als alles mit Weiß oder Schwarz
  const TON = {
    marille: { name: 'Marille', r: { gelb: 2, rot: 1 } },
    vanille: { name: 'Vanillekipferl', r: { ocker: 1 } },
    dotter: { name: 'Eidotter', r: { gelb: 9, ocker: 1 }, deck: 0.62 },
    veltliner: { name: 'Veltliner', r: { gelb: 3, blau: 1 } },
    kernoel: { name: 'Kernöl', r: { ocker: 5, blau: 5, schwarz: 6 } },
    donau: { name: 'Donaublau', r: { blau: 4, schwarz: 1 } },
    himmel: { name: 'Neusiedler Himmel', r: { blau: 1 } },
    zwetschke: { name: 'Zwetschke', r: { pink: 5, blau: 4, schwarz: 2 } },
    himbeer: { name: 'Himbeerkracherl', r: { pink: 5, rot: 1 }, deck: 0.7 },
    maroni: { name: 'Maroni', r: { rot: 5, ocker: 4, schwarz: 3 } },
    ziegel: { name: 'Wienerberger', r: { rot: 4, ocker: 3 } },
    salbei: { name: 'Salbei', r: { gelb: 1, ocker: 1, blau: 1, schwarz: 1 } },
    taube: { name: 'Stadttaube', r: { schwarz: 1, blau: 1 } },
    flieder: { name: 'Flieder', r: { pink: 1, blau: 1 } },
    mitternacht: { name: 'Sperrstunde', r: { blau: 9, schwarz: 6, pink: 1 } },
    weiss: { name: 'Altweiß', r: {} },
  };
  for (const t in TON) { TON[t].rgb = misch(TON[t].r); TON[t].deck = TON[t].deck || 1; }

  const F = { PASTE, TON, misch, lab, abstand, css, hex, mitte, schrift };
  if (typeof module !== 'undefined') module.exports = F; else window.Farbe = F;
})();
