/* Der Ton auf der Scheibe. Ohne Bildschirm, läuft auch in Node. Maße in cm.
   Ein Topf ist ein Stapel aus N Ringen. Jeder Ring behält seinen Ton (v), also gilt immer:
   höher oder weiter gezogen heißt dünner. Zu dünn für das, was darüber liegt, heißt: er sackt zusammen. */
(() => {
  const N = 40, ZWEIPI = Math.PI * 2;
  const Z = {
    griff: 0.95,       // so viele cm Weg hat eine nasse Hand
    min: 0.26,         // dünner reißt die Wand
    halt: 1700,        // Tragkraft: Last / (halt * Festigkeit * Wand²) = Not
    schraeg: 0.9,      // schräge Wände tragen schlechter
    hebel: 0.7,        // Last, die weit außen oder innen hängt, zählt mehr
    schlank: 0.075,    // hohe Türme auf dünnem Hals knicken
    rMin: 1.1, rMax: 15, hMax: 44,
  };

  function neu(ton = 380, r = 5, h = 7) {
    const t = { n: N, r: [], h: [], v: [], fest: 1 };
    for (let i = 0; i < N; i++) { t.r.push(r + 0.5 * (1 - i / N) ** 3); t.h.push(h / N); t.v.push(ton / N * (1.12 - 0.24 * i / N)); }
    return t;
  }
  const kopie = (t) => ({ n: t.n, r: t.r.slice(), h: t.h.slice(), v: t.v.slice(), fest: t.fest });
  const wand = (t, i) => t.v[i] / (ZWEIPI * t.r[i] * t.h[i]);
  const hoehe = (t) => { let s = 0; for (let i = 0; i < N; i++) s += t.h[i]; return s; };
  const aussen = (t, i) => t.r[i] + wand(t, i) / 2;
  const innen = (t, i) => Math.max(0.2, t.r[i] - wand(t, i) / 2);

  /** Wie sehr der Topf in Not ist: 0 steht wie ein Fels, ab 1 sackt er am Ring `wo` zusammen. */
  function not(t) {
    let last = 0, mo = 0, H = 0, max = 0, wo = 0;
    for (let i = N - 1; i >= 0; i--) {
      const w = wand(t, i), r = t.r[i];
      // mo = Summe v_j * |r_j - r_i|, schrittweise über den Überhang zum nächsten Ring angenähert
      if (i < N - 1) mo = Math.max(0, mo * 0.985 + last * Math.abs(t.r[i + 1] - r));
      last += t.v[i]; H += t.h[i];
      const dr = i < N - 1 ? (t.r[i + 1] - r) / ((t.h[i] + t.h[i + 1]) / 2) : 0;
      const L = last * (1 + Z.schraeg * dr * dr) + Z.hebel * mo + last * Z.schlank * (H / r) ** 2;
      let q = L / (Z.halt * t.fest * w * w);
      if (w < Z.min * 1.25) q = Math.max(q, (Z.min / w) ** 2);
      if (q > max) { max = q; wo = i; }
    }
    return { q: max, wo };
  }

  /** Welcher Ring liegt auf Höhe y? */
  function ring(t, y) { let s = 0; for (let i = 0; i < N; i++) { s += t.h[i]; if (y <= s) return i; } return N - 1; }

  /** Die Wand am Ring k um (dr, dz) verschieben. Der Ton ringsum geht weich mit. */
  function zieh(t, k, dr, dz) {
    const z = []; let s = 0;
    for (let i = 0; i < N; i++) { z.push(s + t.h[i] / 2); s += t.h[i]; }
    if (dr) {
      const b = Math.max(1.9, s * 0.17);
      for (let i = 0; i < N; i++) {
        const boden = Math.min(1, 0.25 + z[i] / 2.4), d = (z[i] - z[k]) / b;
        t.r[i] = Math.min(Z.rMax, Math.max(Z.rMin, t.r[i] + dr * boden * Math.exp(-d * d)));
      }
    }
    if (dz) {
      const b = Math.max(1.6, s * 0.3); let g = 0; const w = [];
      for (let i = 0; i < N; i++) { const d = (z[i] - z[k]) / (i > k ? b * 0.5 : b); w[i] = Math.exp(-d * d); if (i <= k) g += t.h[i] * w[i]; }
      if (s > Z.hMax && dz > 0) dz = 0;
      const e = Math.max(-0.25, Math.min(0.25, dz / Math.max(0.3, g)));
      for (let i = 0; i < N; i++) {
        const f = Math.exp(e * w[i]);
        if (f < 1 && wand(t, i) > 2.2) continue;       // dicker als ein Batzen wird die Wand nicht
        t.h[i] *= f;
      }
    }
    // Finger glätten
    for (let i = Math.max(1, k - 8); i < Math.min(N - 1, k + 9); i++) t.r[i] += ((t.r[i - 1] + t.r[i + 1]) / 2 - t.r[i]) * 0.06;
  }

  /** Ringe wieder gleich hoch teilen, der Ton bleibt gleich viel. */
  function ordne(t) {
    const H = hoehe(t), r = [], v = Array(N).fill(0), d = H / N; let i = 0, u = 0;
    const mitte = []; let s = 0; for (let j = 0; j < N; j++) { mitte.push(s + t.h[j] / 2); s += t.h[j]; }
    let j = 0;
    for (let a = 0; a < N; a++) { const y = (a + 0.5) * d; while (j < N - 1 && mitte[j + 1] < y) j++; const n = Math.min(N - 1, j + 1), f = n === j ? 0 : Math.max(-0.5, Math.min(1, (y - mitte[j]) / (mitte[n] - mitte[j]))); r.push(t.r[j] + (t.r[n] - t.r[j]) * f); }
    for (let a = 0; a < N; a++) { let rest = d; while (rest > 1e-9 && i < N) { const g = Math.min(rest, t.h[i] - u); v[a] += t.v[i] * g / t.h[i]; rest -= g; u += g; if (u >= t.h[i] - 1e-9) { i++; u = 0; } } }
    const alt = t.v.reduce((a, b) => a + b, 0), nun = v.reduce((a, b) => a + b, 0);
    t.r = r; t.h = Array(N).fill(d); t.v = v.map((x) => x * alt / nun);
  }

  /** Messwerte für die Kundschaft */
  const mass = {
    hoehe: (t) => hoehe(t),
    breite: (t) => { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, aussen(t, i)); return 2 * m; },
    inhalt: (t) => { let s = 0; for (let i = 0; i < N; i++) s += Math.PI * innen(t, i) ** 2 * t.h[i]; return s / 1000; },
    bauch: (t) => Math.max(0, mass.breite(t) - 2 * aussen(t, N - 1)),
    taille: (t) => { // schmalste Stelle gegen das Dickste darüber und darunter
      const a = []; for (let i = 0; i < N; i++) a.push(aussen(t, i));
      const auf = a.slice(); for (let i = N - 2; i >= 0; i--) auf[i] = Math.max(auf[i], auf[i + 1]);
      let ab = 0, m = 0; for (let i = 0; i < N; i++) { ab = Math.max(ab, a[i]); m = Math.max(m, Math.min(ab, auf[i]) - a[i]); }
      return 2 * m;
    },
    mund: (t) => 2 * innen(t, N - 1),
  };

  /** Umriss als Liste von m Außenradien gleichmäßig über die Höhe */
  function umriss(t, m = 30) { const H = hoehe(t), u = []; for (let a = 0; a < m; a++) u.push(aussen(t, ring(t, (a + 0.5) * H / m))); return { h: H, r: u }; }
  const radius = (u, y) => { if (y < 0 || y > u.h) return 0; const f = y / u.h * u.r.length - 0.5, a = Math.max(0, Math.min(u.r.length - 1, Math.floor(f))), b = Math.min(u.r.length - 1, a + 1); return u.r[a] + (u.r[b] - u.r[a]) * Math.max(0, Math.min(1, f - a)); };
  /** Wie gut decken sich zwei Umrisse? Gemeinsame Fläche durch gesamte Fläche, 0 bis 100. */
  function deckung(a, b) { const H = Math.max(a.h, b.h); let g = 0, s = 0; for (let i = 0; i < 80; i++) { const y = (i + 0.5) * H / 80, p = radius(a, y), q = radius(b, y); g += Math.min(p, q); s += Math.max(p, q); } return 100 * g / s; }

  function zufall(s) { let a = (s * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  const Topf = { N, Z, neu, kopie, wand, hoehe, aussen, innen, not, ring, zieh, ordne, mass, umriss, radius, deckung, zufall };
  if (typeof module !== 'undefined') module.exports = { Topf }; else window.Topf = Topf;
})();
