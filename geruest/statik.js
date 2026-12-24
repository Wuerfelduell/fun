/* Statik des Gerüsts: ebenes Stabwerk aus Stielen, Belägen, Geländern, Diagonalen und Ankern.
   Gerechnet wird mit echter Steifigkeitsmatrix und Knicken nach Theorie zweiter Ordnung. Läuft auch in Node.

   Knoten (s, r): Stielachse s, halbes Stockwerk r. Gerade r sind die Gerüstlagen, ungerade die Stielmitten.
   Teil: { id, t, x, e, [d], [kurz], [wer] }
     S Stiel in Achse x, Stockwerk e (kurz: nur der Geländerpfosten ganz oben)
     B Belag in Feld x auf Lage e          G Geländer in Feld x über Lage e
     D Diagonale in Feld x, Stockwerk e, d = 1 steigt nach rechts, d = -1 nach links
     A Anker an Achse x auf Lage e
   Last: { x, e, kg } steht mitten im Feld x auf Lage e. Alle Kräfte in kN, Längen in m. */
const Statik = (() => {
  const L = 2.5, H = 2, BREIT = 16;
  const GEWICHT = { S: 0.3, B: 0.5, G: 0.1, D: 0.12, A: 0 };
  /* Steifigkeiten sind fürs Spiel gesetzt: weich genug, dass man das Biegen sieht. */
  const EI = { S: 3.6, B: 1.5, G: 0.12 }, EA = { S: 5000, B: 900, G: 260, D: 420 };
  const FUSS = { v: 5000, h: 900, dreh: 0.9 }, ANKER = { h: 700, v: 0.4 }, REISST = { A: 7, D: 9, G: 6, B: 12 };
  const key = (s, r) => r * BREIT + s;

  /** Stabenden eines Teils als Liste von [Knoten, Knoten] */
  function staebe(p) {
    switch (p.t) {
      case 'S': { const r = p.e * 2; return p.kurz ? [[key(p.x, r), key(p.x, r + 1)]] : [[key(p.x, r), key(p.x, r + 1)], [key(p.x, r + 1), key(p.x, r + 2)]]; }
      case 'B': return [[key(p.x, p.e * 2), key(p.x + 1, p.e * 2)]];
      case 'G': return [[key(p.x, p.e * 2 + 1), key(p.x + 1, p.e * 2 + 1)]];
      case 'D': return p.d > 0 ? [[key(p.x, p.e * 2), key(p.x + 1, p.e * 2 + 2)]] : [[key(p.x + 1, p.e * 2), key(p.x, p.e * 2 + 2)]];
      default: return [];
    }
  }
  const ort = (k) => [(k % BREIT) * L, Math.floor(k / BREIT) * H / 2];

  /** Teile, die an keinem Stiel mehr hängen, und alles ohne Verbindung zum Boden */
  function lose(teile) {
    const weg = new Set();
    for (;;) {
      const an = new Set(), nach = new Map(), da = teile.filter((p) => !weg.has(p));
      for (const p of da) if (p.t === 'S') for (const [a, b] of staebe(p)) { an.add(a); an.add(b); }
      let neu = 0;
      for (const p of da) {
        if (p.t === 'S') continue;
        const enden = p.t === 'A' ? [key(p.x, p.e * 2)] : staebe(p)[0];
        if (enden.some((k) => !an.has(k))) { weg.add(p); neu++; }
      }
      if (neu) continue;
      for (const p of da) for (const [a, b] of staebe(p)) { (nach.get(a) || nach.set(a, []).get(a)).push(b); (nach.get(b) || nach.set(b, []).get(b)).push(a); }
      const fest = new Set(), q = [];
      for (const p of da) if (p.t === 'S' && p.e === 0) q.push(key(p.x, 0));
      while (q.length) { const k = q.pop(); if (fest.has(k)) continue; fest.add(k); for (const n of nach.get(k) || []) q.push(n); }
      for (const p of da) { const s = staebe(p); if (s.length && !fest.has(s[0][0])) { weg.add(p); neu++; } }
      if (!neu) return [...weg];
    }
  }

  /** Bandmatrix-Zerlegung L·D·Lt, zählt negative Pivots. A.erst merkt sich je Zeile die erste besetzte Spalte. */
  function zerlege(A, n, b) {
    const w = b + 1, erst = A.erst = new Int32Array(n); let neg = 0;
    for (let i = 0; i < n; i++) {
      let e = Math.max(0, i - b); const z = i * w - i + b; while (e < i && A[z + e] === 0) e++; erst[i] = e;
      for (let j = e; j < i; j++) { const y = j * w - j + b; let s = A[z + j]; for (let k = Math.max(e, erst[j]); k < j; k++) s -= A[z + k] * A[y + k]; A[z + j] = s; }
      let d = A[z + i];
      for (let j = e; j < i; j++) { const v = A[z + j]; if (v) { const l = v / A[j * w + b]; d -= l * v; A[z + j] = l; } }
      if (d < 1e-7) { neg++; if (d > -1e-7) d = -1e-7; }
      A[z + i] = d;
    }
    return neg;
  }
  function loese(A, n, b, f) {
    const w = b + 1, x = Float64Array.from(f), erst = A.erst;
    for (let i = 0; i < n; i++) { const z = i * w - i + b; let s = x[i]; for (let k = erst[i]; k < i; k++) s -= A[z + k] * x[k]; x[i] = s; }
    for (let i = 0; i < n; i++) x[i] /= A[i * w + b];
    for (let i = n - 1; i >= 0; i--) { const z = i * w - i + b, v = x[i]; for (let k = erst[i]; k < i; k++) x[k] -= A[z + k] * v; }
    return x;
  }

  /** Rechnet ein Gerüst durch, in dem nichts lose ist.
      ok, lam (Sicherheit gegen Knicken, 1 = Einsturz), u (Knoten → [x, y, Drehung]), kraft (Teil → kN, Zug positiv), modus */
  function rechne(teile, lasten, wind = 0) {
    const nr = new Map(), kn = [];
    const alle = new Set();
    for (const p of teile) for (const [a, b] of staebe(p)) { alle.add(a); alle.add(b); }
    for (const k of [...alle].sort((a, b) => a - b)) { nr.set(k, kn.length); kn.push(k); }
    const n = kn.length * 3; if (!n) return { ok: true, lam: 99, u: new Map(), kraft: new Map(), modus: null };
    const st = [];
    let b = 5;
    for (const p of teile) for (const [ka, kb] of staebe(p)) {
      const a = nr.get(ka), c = nr.get(kb), [xa, ya] = ort(ka), [xb, yb] = ort(kb), l = Math.hypot(xb - xa, yb - ya);
      st.push({ p, a, c, l, cs: (xb - xa) / l, sn: (yb - ya) / l, ei: EI[p.t] || 0, ea: EA[p.t], n: 0 });
      b = Math.max(b, Math.abs(a - c) * 3 + 2);
    }
    const w = b + 1, f = new Float64Array(n);
    const gib = (k, v) => { const i = nr.get(k); if (i !== undefined) f[i * 3 + 1] -= v; };
    for (const s of st) { const g = GEWICHT[s.p.t] * (s.p.t === 'S' ? 0.5 : 1) / 2; f[s.a * 3 + 1] -= g; f[s.c * 3 + 1] -= g; if (wind && s.p.t === 'S') { f[s.a * 3] += wind / 4; f[s.c * 3] += wind / 4; } }
    for (const q of lasten) { gib(key(q.x, q.e * 2), q.kn / 2); gib(key(q.x + 1, q.e * 2), q.kn / 2); }
    const add = (A, i, j, v) => { if (i >= j) A[i * w + j - i + b] += v; else A[j * w + i - j + b] += v; };
    /** Setzt einen Stab ein: a längs, c/d/g/h quer und auf Biegung, gleich in globale Richtungen gedreht */
    function stab(A, s, a, c, d, g, h) {
      const { cs, sn } = s, i = s.a * 3, j = s.c * 3, xx = a * cs * cs + c * sn * sn, xy = (a - c) * cs * sn, yy = a * sn * sn + c * cs * cs, x = -d * sn, y = d * cs;
      add(A, i, i, xx); add(A, i + 1, i, xy); add(A, i + 1, i + 1, yy); add(A, i + 2, i, x); add(A, i + 2, i + 1, y); add(A, i + 2, i + 2, g);
      add(A, j, j, xx); add(A, j + 1, j, xy); add(A, j + 1, j + 1, yy); add(A, j + 2, j, -x); add(A, j + 2, j + 1, -y); add(A, j + 2, j + 2, g);
      add(A, j, i, -xx); add(A, j, i + 1, -xy); add(A, j + 1, i, -xy); add(A, j + 1, i + 1, -yy); add(A, j, i + 2, -x); add(A, j + 1, i + 2, -y);
      add(A, j + 2, i, x); add(A, j + 2, i + 1, y); add(A, j + 2, i + 2, h);
    }
    const elast = (A, s) => { const l = s.l, e = s.ei; stab(A, s, s.ea / l, 12 * e / (l * l * l), 6 * e / (l * l), 4 * e / l, 2 * e / l); };
    const geo = (A, s) => { const N = s.n, l = s.l; if (s.ei) stab(A, s, 0, 1.2 * N / l, N / 10, 2 * N * l / 15, -N * l / 30); else stab(A, s, 0, N / l, 0, 0, 0); };
    const K0 = new Float64Array(n * w);
    for (const s of st) elast(K0, s);
    for (let i = 0; i < kn.length; i++) K0[(i * 3 + 2) * w + b] += 1e-3;
    const anker = teile.filter((p) => p.t === 'A').map((p) => ({ p, i: nr.get(key(p.x, p.e * 2)) * 3 }));
    for (const a of anker) { K0[a.i * w + b] += ANKER.h; K0[(a.i + 1) * w + b] += ANKER.v; }
    const fuss = kn.map((k, i) => (k < BREIT ? { i: i * 3, auf: true } : null)).filter(Boolean);
    let K, F, u = null, neg = 0;
    const kraefte = () => { for (const s of st) { const du = (u[s.c * 3] - u[s.a * 3]) * s.cs + (u[s.c * 3 + 1] - u[s.a * 3 + 1]) * s.sn; s.n = s.ea / s.l * du; } };
    for (let r = 0; r < 5; r++) { /* Füße drücken nur, sie ziehen nicht */
      K = K0.slice();
      for (const q of fuss) if (q.auf) { K[q.i * w + b] += FUSS.h; K[(q.i + 1) * w + b] += FUSS.v; K[(q.i + 2) * w + b] += FUSS.dreh; }
      F = K.slice(); neg = zerlege(F, n, b); u = loese(F, n, b, f);
      if (neg) break;
      let um = 0; for (const q of fuss) { const auf = u[q.i + 1] <= (q.auf ? 1e-9 : 0); if (auf !== q.auf) { q.auf = auf; um++; } }
      if (!um) break;
    }
    const als = (x) => new Map(kn.map((k, i) => [k, [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]]]));
    const groesster = (x) => { let m = 0; for (let i = 0; i < kn.length; i++) m = Math.max(m, Math.hypot(x[i * 3], x[i * 3 + 1])); return m; };
    if (neg) return { ok: false, lam: 0, u: new Map(), kraft: new Map(), modus: als(u) };
    kraefte();
    const kraft = new Map(); for (const s of st) { const v = kraft.get(s.p); if (v === undefined || Math.abs(s.n) > Math.abs(v)) kraft.set(s.p, s.n); }
    for (const a of anker) kraft.set(a.p, -ANKER.h * u[a.i]);
    /* Knicklast: größter Eigenwert von K⁻¹·(−Kg) */
    const G = new Float64Array(n * w); for (const s of st) if (s.n) geo(G, s);
    const malG = (x) => { const y = new Float64Array(n); for (let i = 0; i < n; i++) for (let k = Math.max(0, i - b); k <= i; k++) { const v = G[i * w + k - i + b]; if (v) { y[i] -= v * x[k]; if (k < i) y[k] -= v * x[i]; } } return y; };
    let x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = i % 3 === 0 ? 1 + 0.3 * Math.sin(i * 1.7) : 0.05 * Math.cos(i);
    let mu = 0;
    for (let r = 0; r < 9; r++) { const y = loese(F, n, b, malG(x)), m = Math.sqrt(y.reduce((s, v) => s + v * v, 0)) || 1e-12, vor = x.reduce((s, v) => s + v * v, 0) ** 0.5; mu = m / vor; for (let i = 0; i < n; i++) x[i] = y[i] / m; }
    const M = K.slice(); for (let i = 0; i < M.length; i++) M[i] += G[i];
    const neg2 = zerlege(M, n, b), lam = Math.min(99, 1 / Math.max(mu, 1e-6));
    if (neg2) return { ok: false, lam: Math.min(lam, 0.99), u: als(u), kraft, modus: als(x) };
    u = loese(M, n, b, f);
    if (groesster(u) > 0.62) return { ok: false, lam: 1, u: als(u), kraft, modus: als(u) };
    const riss = [...kraft].filter(([p, k]) => REISST[p.t] && (p.t === 'A' || p.t === 'D' ? Math.abs(k) : k) > REISST[p.t]).map(([p]) => p);
    return { ok: !riss.length, lam: Math.max(lam, 1.001), u: als(u), kraft, modus: null, riss };
  }

  /** Lässt fallen, was nicht hält, bis der Rest steht. Ergebnis: { teile, lasten, fall: [[Teil…]…], stuerzt: [Last…], erg } */
  function setze(teile, lasten, wind = 0) {
    const fall = [], stuerzt = []; let erg;
    for (let runde = 0; runde < 40; runde++) {
      let weg = lose(teile);
      if (!weg.length) {
        erg = rechne(teile, lasten, wind);
        if (erg.ok) break;
        if (erg.riss) weg = erg.riss;
        else {
          let m = 0; for (const [, v] of erg.modus) m = Math.max(m, Math.hypot(v[0], v[1]));
          const an = (k) => { const v = erg.modus.get(k); return v ? Math.hypot(v[0], v[1]) / m : 0; };
          for (const g of [0.3, 0.6, 0.95]) { weg = teile.filter((p) => staebe(p).some(([a, c]) => (an(a) + an(c)) / 2 > g)); if (weg.length) break; }
          if (!weg.length) weg = teile.slice();
        }
      }
      const s = new Set(weg); teile = teile.filter((p) => !s.has(p)); if (erg && erg.modus) weg.modus = erg.modus; erg = null; fall.push(weg);
      lasten = lasten.filter((q) => { if (teile.some((p) => p.t === 'B' && p.x === q.x && p.e === q.e)) return true; stuerzt.push(q); return false; });
    }
    return { teile, lasten, fall, stuerzt, erg };
  }
  return { L, H, BREIT, GEWICHT, key, ort, staebe, lose, rechne, setze };
})();
if (typeof module !== 'undefined') module.exports = { Statik };
