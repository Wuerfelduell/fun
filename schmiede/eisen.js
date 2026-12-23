/* Das Eisen als Rechenmodell: eine Reihe Scheiben mit Länge, Dicke (h), Breite (b) in mm und Temperatur.
   Beim Hämmern bleibt das Volumen gleich. Was der Hammer niederdrückt, geht in die Länge oder in die Breite, je nach Hammerform.
   Abkühlen und Aufheizen folgen der Wärmestrahlung, darum wird Dünnes schneller heiß und schneller kalt. */
(() => {
  const S = typeof module !== 'undefined' ? require('./stahl.js') : window.Stahl;
  const { STAHL, enge, weich } = S;
  const N = 56, SB = 5.67e-8 * 0.8, RHOC = 5.1e6, K4 = (T) => (T + 273) ** 4;

  /** Hämmer. r: Rundung der Finne, breit: halbe Auflage in mm, a: Anteil, der in die Länge geht. */
  const HAMMER = {
    bahn: { n: 'Bahn', breit: 16, r: 0, a: 0.5 },
    quer: { n: 'Finne quer', breit: 9, r: 9, a: 0.9 },
    laengs: { n: 'Finne längs', breit: 18, r: 0, a: 0.1 },
    stauch: { n: 'Stauchen' },
  };
  const neu = (st, l, h, b, T = 20) => ({ st, s: Array.from({ length: N }, () => ({ l: l / N, h, b, T })), riss: 0, burn: 0, schlag: 0, hitzen: 0, voll: l * h * b });
  const laenge = (P) => P.s.reduce((a, q) => a + q.l, 0);
  const mittelT = (P) => P.s.reduce((a, q) => a + q.T, 0) / N;

  /** Ein Schlag bei x mm mit Kraft 0 bis 1. dreh: das Eisen liegt hochkant. Liefert, wie tief er ging. */
  function schlag(P, x, kraft, ham, dreh, energie = 620) {
    const H = HAMMER[ham], v = dreh ? 'b' : 'h', q = dreh ? 'h' : 'b', kalt = STAHL[P.st].schm[0];
    P.schlag++;
    let E = energie * kraft, tief = 0;
    if (ham === 'stauch') {
      const w = P.s.map((s) => weich(s.T) ** 1.4 / (s.h * s.b)), ges = P.s.reduce((a, s, i) => a + s.l * s.h * s.b * w[i], 0) || 1;
      P.s.forEach((s, i) => { const eps = Math.min(0.12, E * 0.8 * w[i] * weich(s.T) / ges); const f = (1 - eps) ** -0.5; s.l *= 1 - eps; s.h *= f; s.b *= f; tief += s.l * eps; });
      risse(P, P.s.filter((s) => weich(s.T) > 0.3), kraft, kalt, tief);
      return tief;
    }
    let p = 0;
    const l = [];
    for (const s of P.s) { const m = p + s.l / 2, d = Math.abs(m - x); p += s.l; if (d <= H.breit) l.push({ s, o: H.r ? d * d / (2 * H.r) : 0, v0: s[v] }); }
    if (!l.length) return 0;
    // Die Hammerbahn sinkt, bis die Kraft verbraucht ist. Zuerst trifft sie die höchste Stelle.
    let Y = Math.max(...l.map((k) => k.s[v] - k.o));
    const oben = Y;
    while (E > 0 && oben - Y < 5) {
      Y -= 0.05;
      for (const k of l) {
        const z = Y + k.o, s = k.s, d = s[v] - z;
        if (d <= 0) continue;
        const eps = d / s[v];
        // Dünnes klebt kalt zwischen Hammer und Amboss und wehrt sich mehr
        E -= eps * s.l * s.h * s.b / Math.max(0.015, weich(s.T)) * (1 + 5 / s[v]);
        s[v] = z;
        s.l *= (1 - eps) ** -H.a;
        s[q] *= (1 - eps) ** -(1 - H.a);
      }
    }
    tief = oben - Y;
    l.forEach((k) => { if (k.s[v] < k.v0) k.s.T -= 22 / Math.max(3, k.s[v]) * 2; });
    risse(P, l.map((k) => k.s), kraft, kalt, tief);
    return tief;
  }
  function risse(P, l, kraft, kalt, tief) {
    if (!l.length) return;
    const T = l.reduce((a, s) => a + s.T, 0) / l.length;
    if (T < kalt - 60 && kraft > 0.45) P.riss += kraft * enge((kalt - 60 - T) / 160, 0, 1) * (0.1 + STAHL[P.st].c * 0.35);
  }
  /** Zeit an der Luft. */
  function kuehlen(P, dt, k = 0.8) {
    for (const s of P.s) s.T -= k * dt * (SB * (K4(s.T) - K4(20)) + 12 * (s.T - 20)) * 2000 * (s.h + s.b) / (s.h * s.b) / RHOC;
    leiten(P, dt);
  }
  function leiten(P, dt) {
    const l = P.s.map((s) => s.T);
    P.s.forEach((s, i) => { const f = 7 * dt / (s.l * s.l + 2), a = l[i - 1] ?? l[i], b = l[i + 1] ?? l[i]; s.T += enge(f, 0, 0.3) * (a + b - 2 * l[i]); });
  }
  /** Zeit im Feuer. feuer(x) liefert die Feuertemperatur an der Stelle x mm. Zehnmal so schnell wie in Wirklichkeit. */
  function heizen(P, dt, feuer, tempo = 10) {
    let p = 0, funken = 0;
    const B = STAHL[P.st].brenn;
    for (const s of P.s) {
      const F = feuer(p + s.l / 2), d = tempo * dt * (SB * (K4(F) - K4(s.T)) + 25 * (F - s.T)) * 2000 * (s.h + s.b) / (s.h * s.b) / RHOC;
      p += s.l;
      s.T = F > s.T ? Math.min(F, s.T + d) : Math.max(F, s.T + d / 6);
      if (s.T > B) { funken++; s.h *= 1 - 0.012 * dt; s.b *= 1 - 0.012 * dt; }
    }
    if (funken) P.burn += dt * Math.min(1, funken / 6);
    leiten(P, dt);
    return funken;
  }

  /** Zielform: Stützstellen [x, h, b]. */
  const zielbei = (Z, x) => S.zwischen(Z.map((q) => [q[0], [q[1], q[2]]]), x);
  const zielvolumen = (Z) => { let v = 0; const L = Z[Z.length - 1][0]; for (let i = 0; i < 200; i++) { const [h, b] = zielbei(Z, (i + 0.5) * L / 200); v += h * b * L / 200; } return v; };
  /** Dicke und Breite an der Stelle x, null jenseits des Endes. */
  function bei(P, x) { let p = 0; for (const s of P.s) { p += s.l; if (x <= p) return [s.h, s.b]; } return null; }
  /** Vergleich mit der Zielform, bei fokus [von, bis] zählt dieser Bereich allein. g ist die Güte 0 bis 1. dh und db sind mittlere Abweichungen in mm mit Vorzeichen. */
  function vergleich(P, Z, fokus) {
    const L = Z[Z.length - 1][0], n = 60;
    let e = 0, dh = 0, db = 0, m = 0, schlimm = 0;
    for (let i = 0; i < n; i++) {
      const x = fokus ? fokus[0] + (i + 0.5) * (fokus[1] - fokus[0]) / n : (i + 0.5) * L / n, [zh, zb] = zielbei(Z, x), q = bei(P, x);
      if (!q) { e += 6; continue; }
      m++;
      dh += q[0] - zh; db += q[1] - zb;
      const k = Math.abs(q[0] - zh) / (0.7 + 0.1 * zh) + 0.7 * Math.abs(q[1] - zb) / (1 + 0.08 * zb);
      e += k; schlimm = Math.max(schlimm, k);
    }
    e /= n;
    const l = laenge(P);
    return { e, g: enge(1.2 - 0.34 * e, 0, 1), dh: dh / Math.max(1, m), db: db / Math.max(1, m), kurz: Math.max(0, L - l), lang: Math.max(0, l - L), schlimm };
  }
  /** Form als kurze Liste für den Spielstand. */
  const form = (P, L) => Array.from({ length: 40 }, (_, i) => { const q = bei(P, (i + 0.5) * L / 40); return q ? [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10] : [0, 0]; });

  const Eisen = { N, HAMMER, neu, laenge, mittelT, schlag, kuehlen, heizen, zielbei, zielvolumen, bei, vergleich, form };
  if (typeof module !== 'undefined') module.exports = Eisen; else window.Eisen = Eisen;
})();
