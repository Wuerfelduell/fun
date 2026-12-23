/* Handgriffe an Horn, Schraubstock, Lochplatte und Schleifbock, dazu Stahlwahl mit Funkenprobe. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, zahl, misch } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, staub } = Hand.zeichen;
  const { STAHL, glut, anlass, glutname, weich } = Stahl;
  const { amboss, hammerbild } = Hand.feuer;
  const warm = (st) => STAHL[st].schm[1] - 40;

  // ---------- Stahl aussuchen ----------
  /** Funkenbild: wenig Kohlenstoff gibt lange glatte Strahlen, viel Kohlenstoff kurze mit dichten Büscheln gleich an der Scheibe. */
  function funkenbild(c, x, y, kohle, t, k = 1) {
    const n = 26, u = enge((kohle - 0.1) / 0.85, 0, 1);
    for (let i = 0; i < n; i++) {
      const ph = (t * 2.6 + i * 0.37) % 1, a = -0.24 + (i * 0.618 % 1) * 0.5, L = (225 - 95 * u) * (0.62 + 0.38 * ((i * 0.41) % 1)) * k, r0 = ph * L * 0.25, r1 = L * Math.min(1, 0.35 + ph);
      const P = (r) => [x + Math.cos(a) * r, y + Math.sin(a) * r + r * r * 0.0006];
      linie(c, [P(r0), P((r0 + r1) / 2), P(r1)], u > 0.7 ? '#f0a050' : '#ffe6a6', 1.5);
      const gabeln = Math.round(u * 5 + (i % 3 === 0 ? 1 : 0) - (u < 0.1 && i % 3 ? 1 : 0));
      for (let g = 0; g < gabeln; g++) { const q = P(r1 * (1 - (g / (gabeln + 0.5)) * (0.1 + u * 0.8))), w = a + (g % 2 ? 0.6 : -0.6), l = 6 + u * 7; for (const d of u > 0.45 ? [-0.5, 0, 0.5] : [0]) linie(c, [q, [q[0] + Math.cos(w + d) * l, q[1] + Math.sin(w + d) * l]], '#fff3cf', 1.2); }
    }
  }
  /** p: { gut: [Stahlsorten], form, preis } */
  SPIELE.stahl = (p, api) => {
    const X = FORMEN[p.form], q = X.roh[0] * X.roh[1], V = Eisen.zielvolumen(X.ziel), soll = V * 1.05 / q, gut = p.gut[0];
    const weit = Object.keys(STAHL).filter((k) => !p.gut.includes(k)), l = misch([gut, ...misch(weit).slice(0, 3)]);
    let i = -1, an = 0;
    const st = () => l[i];
    const frage = () => {
      const r5 = (x) => Math.max(10, Math.round(x / 5) * 5), o = [...new Set([r5(soll * 0.72), r5(soll), r5(soll * 1.45)])];
      api.frage(`<b>Wie lang schneidest du ab?</b><br>Das fertige Teil hat ${zahl(V / 1000, 1)} cm³. Die Stange ist ${zahl(X.roh[0], X.roh[0] % 1 ? 1 : 0)} × ${X.roh[1]} mm dick. Beim Schmieden geht ein wenig als Zunder verloren.`, [{ id: 'l', name: 'Länge', opt: o.map((x) => [x, `${x} mm`]) }], (a) => {
        const len = Number(a.l), m = []; let g = p.gut.includes(st()) ? 1 : 0.3;
        if (len > soll * 1.2) { m.push({ id: 'verschnitt', wert: `${len} mm, gebraucht hätte es ${Math.round(soll)} mm` }); g -= 0.15; }
        api.fertig({ werte: [['Abgeschnitten', `${len} mm`]], m, g, st: st(), zugabe: 1.05 * Math.min(1.12, len / soll) });
      }, 'Absägen');
    };
    api.info('Alte Stangen ohne Aufschrift. Halt sie an den Schleifstein und lies die Funken.');
    const knoepfe = () => api.knoepfe([['Diese nehmen', () => { if (i < 0) { api.info('Tipp zuerst eine Stange an.'); Ton.nein(); return; } frage(); }, 'haupt']]);
    knoepfe();
    return {
      stand: () => ({ l, y: l.map((_, k) => api.H - 34 - (l.length - 1 - k) * 52) }), schluss: () => { if (i < 0) i = 0; api.fertig({ st: st(), g: p.gut.includes(st()) ? 1 : 0.3, zugabe: 1.05 }); },
      ab(q2) { const k = l.length - 1 - Math.round((api.H - 34 - q2[1]) / 52); if (l[k]) { i = k; an = 2.6; Ton.rausch(1500, 0.05); } },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#242b4a'); const my = Math.min(120, (H - 230) / 2 + 10);
        if (an > 0) { an -= dt; if (an <= 0) Ton.rausch(0); }
        if (i >= 0) funkenbild(c, 96, my, STAHL[st()].c, an > 0 ? t : 0.2, 1);
        kreis(c, 44, my, 46, '#8b8fa3'); kreis(c, 44, my, 38, '#a3a7ba'); kreis(c, 44, my, 9, '#4a5070'); for (let k = 0; k < 7; k++) { const a = (an > 0 ? t * 14 : 0) + k * 0.9; kreis(c, 44 + Math.cos(a) * 27, my + Math.sin(a) * 27, 2.5, '#8b8fa3'); }
        l.forEach((_, k) => { const y = H - 34 - (l.length - 1 - k) * 52; kasten(c, 16, y - 17, 328, 38, 'rgba(0,0,0,.25)', 3); kasten(c, 14, y - 20, 332, 36, k === i ? '#8f98b5' : '#6a7391', 3); kasten(c, 14, y - 20, 332, 8, k === i ? '#c3cae0' : '#8a93b0', 3); for (let r = 0; r < 7; r++) kasten(c, 30 + (r * 47 + k * 19) % 300, y - 8 + (r * 5) % 16, 13, 4, '#8a5a48', 2); if (k === i) { c.strokeStyle = F.lime; c.lineWidth = 3; c.strokeRect(14, y - 20, 332, 36); } text(c, `Stange ${k + 1}`, 180, y + 1, 15, k === i ? F.dunkel : F.hell, 'center', 1); });
      },
    };
  };

  // ---------- Biegen ----------
  /** Kurve aus Winkeln. Jede Scheibe ist L/n lang. */
  function kurve(a, L, x0 = 0, y0 = 0, w0 = 0) { const ds = L / a.length, l = [[x0, y0]]; let w = w0, x = x0, y = y0; for (const q of a) { w += q / 2; x += Math.cos(w) * ds; y += Math.sin(w) * ds; w += q / 2; l.push([x, y]); } return l; }
  /** boegen: [[ab mm, Länge mm, Winkel in Grad]], positiv biegt nach unten. */
  function winkel(boegen, L, n = 72) { const a = Array(n).fill(0); boegen.forEach(([v, l, g]) => { const i0 = Math.round(v / L * n), i1 = Math.max(i0 + 1, Math.round((v + l) / L * n)); for (let i = i0; i < Math.min(n, i1); i++) a[i] += g / 57.296 / (i1 - i0); }); return a; }
  Hand.kurve = kurve; Hand.winkel = winkel;
  /** p: { st, L, dick, boegen } Finger auf eine Stelle, dann in die Richtung ziehen, in die sich das Eisen biegen soll. */
  SPIELE.biegen = (p, api) => {
    const n = 72, ziel = winkel(p.boegen, p.L, n), a = Array(n).fill(0), ZP = kurve(ziel, p.L);
    let T = warm(p.st), hitzen = 1, k = -1, box = null, riss = 0, ofen = 0, aus = false, summe = 0; const fl = staub();
    const lage = (H) => { const l = [...ZP, ...kurve(a, p.L)], b = [Math.min(...l.map((q) => q[0])), Math.min(...l.map((q) => q[1])), Math.max(...l.map((q) => q[0])), Math.max(...l.map((q) => q[1]))]; box = box ? box.map((v, i) => v + (b[i] - v) * 0.08) : b; const s = Math.min(280 / (box[2] - box[0] + 10), (H - 150) / (box[3] - box[1] + 10), 2.4); return { s, x: 190 - (box[0] + box[2]) / 2 * s, y: H * 0.53 - (box[1] + box[3]) / 2 * s }; };
    let G = lage(500);
    const abstand = () => { const l = kurve(a, p.L); return l.reduce((s, q, i) => s + Math.hypot(q[0] - ZP[i][0], q[1] - ZP[i][1]), 0) / l.length / p.L; };
    const enddreh = () => a.reduce((s, q) => s + q, 0) - ziel.reduce((s, q) => s + q, 0);
    const schluss = () => {
      // Kleine Haken am Ende verschieben im Mittel wenig, darum zählt auch der Winkel am Ende
      if (aus) return; aus = true; const d = abstand(), w = Math.abs(enddreh()) * 57.3, g = enge(1.12 - d / 0.075 - Math.max(0, w - 8) / 90, 0, 1), m = [];
      if (g < 0.6) m.push({ id: 'bogen', wert: w > 30 ? `das Ende steht ${Math.round(w)}° falsch` : `im Mittel ${Math.round(d * p.L)} mm neben der Zeichnung` });
      if (riss > 0.8) m.push({ id: 'kaltbogen', wert: 'zu kalt gebogen' });
      api.fertig({ werte: [['Bogen', `im Mittel ${Math.round(d * p.L)} mm daneben`], ['Hitzen', hitzen]], m, g: enge(g - Math.min(0.3, riss * 0.2), 0, 1), bogen: a.map((q) => Math.round(q * 1000) / 1000) });
    };
    api.info('Leg den Finger auf die Stelle, die am Horn anliegen soll, und zieh in die Richtung, in die sich das Eisen biegen soll.');
    api.knoepfe([['Ins Feuer', () => { ofen = 0.9; hitzen++; Ton.rausch(420, 0.09); setTimeout(() => Ton.rausch(0), 800); }], ['Fertig', schluss, 'haupt']]);
    return {
      stand: () => { const l = kurve(a, p.L), r = a.map((q, i) => ziel[i] - q); return { T, d: abstand() + Math.abs(enddreh()) * 0.03, n, pt: l.map((q) => [G.x + q[0] * G.s, G.y + q[1] * G.s]), rest: r, G }; }, schluss,
      ab(q) { const l = kurve(a, p.L); let b = 1e9; k = -1; l.forEach((z, i) => { const d = Math.hypot(G.x + z[0] * G.s - q[0], G.y + z[1] * G.s - q[1]); if (d < b && d < 46) { b = d; k = Math.min(n - 1, i); } }); if (k >= 0) Ton.klong(); },
      zug(q, d) {
        if (k < 0 || ofen > 0 || aus) return; let w = 0; for (let i = 0; i < k; i++) w += a[i];
        const quer = -Math.sin(w) * d[0] + Math.cos(w) * d[1], we = weich(T), b = enge(quer, -8, 8) * 0.0135 * enge(we * 1.6, 0, 1), sig = Math.max(1.6, 8 / (p.L / n));
        let ges = 0; const g = []; for (let i = Math.max(0, k - 9); i < Math.min(n, k + 10); i++) { const v = Math.exp(-(((i - k) / sig) ** 2)); g.push([i, v]); ges += v; }
        const mx = p.L / n / (p.dick * 0.75); g.forEach(([i, v]) => { a[i] = enge(a[i] + b * v / ges, -mx, mx); });
        if (T < STAHL[p.st].schm[0] - 90) riss += Math.abs(quer) * 0.004 * (0.2 + STAHL[p.st].c);
        summe += Math.abs(b); if (summe > 0.16) { summe = 0; Ton.schlag(T, 0.6); ruck(12); const l = kurve(a, p.L)[k]; fl.neu(G.x + l[0] * G.s, G.y + l[1] * G.s, 4, '#ffb14a', 1); }
      },
      auf() { k = -1; },
      zeichne(c, dt, t, H) {
        if (ofen > 0) { ofen -= dt; T += (warm(p.st) - T) * dt * 6; } else T -= dt * (T / 1100) ** 4 * 230 / p.dick + dt * 0.8;
        T = Math.max(20, T); G = lage(H);
        kasten(c, -900, 0, 2200, H, '#343c62'); kasten(c, -900, H - 60, 2200, 80, '#2b3354');
        const l = kurve(a, p.L).map((q) => [G.x + q[0] * G.s, G.y + q[1] * G.s]), z = ZP.map((q) => [G.x + q[0] * G.s, G.y + q[1] * G.s]), b = Math.max(7, p.dick * G.s);
        if (k >= 0) { const q = l[k]; let w = 0; for (let i = 0; i < k; i++) w += a[i]; c.save(); c.translate(q[0], q[1]); c.rotate(w); kreis(c, 0, b / 2 + 17, 17, '#7d86a6'); kreis(c, -4, b / 2 + 13, 9, '#a4adca'); c.restore(); }
        linie(c, [[l[0][0] - 80, l[0][1] + 7], [l[0][0] + 6, l[0][1] + b / 2 + 3]], '#4b526a', 8); linie(c, [[l[0][0] - 80, l[0][1] - 7], [l[0][0] + 6, l[0][1] - b / 2 - 3]], '#3c4256', 8);
        if (T > 640) { c.save(); linie(c, l, `rgba(255,120,40,${enge((T - 600) / 2400, 0, 0.2)})`, b + 22); c.restore(); }
        linie(c, l, 'rgba(15,16,36,.6)', b + 3); linie(c, l, glut(T), b); linie(c, l.map((q) => [q[0], q[1] - b * 0.22]), 'rgba(255,255,255,.22)', b * 0.25);
        linie(c, z, 'rgba(16,18,40,.7)', 4); linie(c, z, F.kreide, 2, [7, 6]); fl.mal(c, dt);
        kasten(c, 10, 10, 128, 27, F.dunkel, 4); kasten(c, 16, 16, 15, 15, glut(T), 3); text(c, glutname(T), 38, 24.5, 14, F.hell);
      },
    };
  };

  // ---------- Drehen (tordieren) ----------
  /** p: { st, umdr, dick } */
  SPIELE.drehen = (p, api) => {
    const n = 44, x0 = 60, dx = 5, M = [300, 0], tw = Array(n).fill(0); let T, letzter = null, nass = false, hitzen = 0, aus = false, riss = 0, sum = 0; const fl = staub();
    const heiss = () => { hitzen++; const m = rnd(0.3, 0.7) * n, h = warm(p.st); T = Array.from({ length: n }, (_, i) => h - 130 * Math.min(1, Math.abs(i - m) / 17) + rnd(-8, 8)); };
    heiss();
    const drall = () => tw.reduce((a, b) => a + b, 0) / 6.2832;
    const gleich = () => { const l = tw.slice(3, n - 3), m = l.reduce((a, b) => a + b, 0) / l.length || 1e-6; return Math.sqrt(l.reduce((a, q) => a + (q - m) ** 2, 0) / l.length) / Math.abs(m); };
    const knoepfe = () => api.knoepfe([['Gießkanne', () => { nass = !nass; Ton.raste(); knoepfe(); }, nass ? 'an' : 'hell'], ['Ins Feuer', () => { heiss(); Ton.zisch(); }], ['Fertig', schluss, 'haupt']]);
    const schluss = () => {
      if (aus) return; aus = true; const u = Math.abs(drall()), v = Math.min(3, gleich()), m = [];
      if (Math.abs(u - p.umdr) > 0.35) m.push({ id: 'dreh_zahl', wert: `${zahl(u)} statt ${zahl(p.umdr)} Umdrehungen` });
      if (v > 0.42) m.push({ id: 'dreh_ungleich', wert: 'an der heißesten Stelle viel enger' });
      if (riss > 0.8) m.push({ id: 'kaltbogen', wert: 'zu kalt gedreht' });
      api.fertig({ werte: [['Gedreht', `${zahl(u)} Umdrehungen`]], m, g: enge(1.15 - Math.abs(u - p.umdr) * 0.8 - Math.max(0, v - 0.15) * 0.9, 0, 1), drall: tw.map((q) => Math.round(q * 1000) / 1000) });
    };
    api.info(`Dreh am Windeisen im Kreis, ${zahl(p.umdr, p.umdr % 1 ? 1 : 0)} volle Umdrehungen. Das Heißeste dreht sich zuerst. Mit der Gießkanne kühlst du einzelne Stellen.`); knoepfe();
    const guss = (q) => { const i = Math.floor((q[0] - x0) / dx); if (i < 0 || i >= n) return; for (let j = i - 3; j <= i + 3; j++) if (T[j]) T[j] -= 16; fl.neu(q[0], api.H * 0.36, 2, '#dfe9f2', 0.8); };
    return {
      stand: () => ({ M, T: [...T], tw: [...tw], u: drall(), v: gleich(), x0, dx, y: api.H * 0.36 }), schluss,
      ab(q) { if (nass) { guss(q); Ton.zisch(); } letzter = null; },
      zug(q) {
        if (nass) { guss(q); return; } const w = Math.atan2(q[1] - M[1], q[0] - M[0]); if (letzter === null) { letzter = w; return; } let d = w - letzter; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; letzter = w; if (Math.abs(d) > 1) return;
        const we = T.map((x) => weich(x) ** 1.7), g = we.reduce((a, b) => a + b, 0), Tm = Math.max(...T); if (Tm < 660) { if (Math.random() < 0.1) Ton.nein(); return; }
        we.forEach((v, i) => { tw[i] += d * v / g; }); if (Tm < STAHL[p.st].schm[0] - 80) riss += Math.abs(d) * 0.2; sum += Math.abs(d); if (sum > 0.8) { sum = 0; Ton.ton(rnd(90, 130), 0.12, 'sawtooth', 0.03); ruck(8); }
      },
      zeichne(c, dt, t, H) {
        M[0] = 180; M[1] = H * 0.72; const y = H * 0.36, r = Math.min(20, p.dick * 1.3);
        for (let i = 0; i < n; i++) { T[i] -= dt * (T[i] / 1100) ** 4 * 170 / p.dick * 1.3; } const A = [...T]; for (let i = 0; i < n; i++) T[i] = Math.max(20, T[i] + dt * 1.1 * ((A[i - 1] ?? A[i]) + (A[i + 1] ?? A[i]) - 2 * A[i]));
        kasten(c, -900, 0, 2200, H, '#343c62'); kasten(c, -900, H * 0.5, 2200, H, '#2b3354');
        kasten(c, -10, y - 50, 70, 100, '#59618a', 4); kasten(c, 44, y - 58, 18, 116, '#7d86a6', 3);
        let w = 0; for (let i = 0; i < n; i++) { const w1 = w + tw[i], a = [], b = []; for (let k = 0; k < 4; k++) { a.push(Math.sin(w + k * 1.5708 + 0.785) * r); b.push(Math.sin(w1 + k * 1.5708 + 0.785) * r); } const x = x0 + i * dx, h = Math.max(...a.map(Math.abs)), h1 = Math.max(...b.map(Math.abs)); c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + dx + 0.4, y - h1); c.lineTo(x + dx + 0.4, y + h1); c.lineTo(x, y + h); c.closePath(); c.fillStyle = glut(T[i]); c.fill(); for (let k = 0; k < 4; k++) if (Math.cos((w + w1) / 2 + k * 1.5708 + 0.785) > 0) linie(c, [[x, y + a[k]], [x + dx, y + b[k]]], 'rgba(40,10,20,.55)', 2.2); w = w1; }
        kasten(c, x0 + n * dx, y - 9, 60, 18, '#5b6486', 3); kasten(c, x0 + n * dx + 10, y - 34, 14, 68, '#7d86a6', 4);
        c.save(); c.translate(M[0], M[1]); kreis(c, 0, 0, 76, '#222946'); c.rotate(w); kasten(c, -92, -8, 184, 16, '#7d86a6', 7); kasten(c, -92, -8, 36, 16, F.holz, 7); kasten(c, 56, -8, 36, 16, F.holz, 7); kasten(c, -13, -13, 26, 26, '#5b6486', 3); kasten(c, -7, -7, 14, 14, glut(T[n - 1]), 1); c.restore();
        text(c, zahl(Math.abs(drall()), 1), 350, 24, 24, F.lime, 'right', 1); text(c, 'Umdrehungen', 350, 45, 14, F.leise, 'right'); kasten(c, 10, 10, 128, 27, F.dunkel, 4); const tm = Math.max(...T); kasten(c, 16, 16, 15, 15, glut(tm), 3); text(c, glutname(tm), 38, 24.5, 14, F.hell); fl.mal(c, dt);
      },
    };
  };

  // ---------- Lochen ----------
  /** p: { st, n: Zahl der Löcher, breit: mm quer, dick } */
  SPIELE.lochen = (p, api) => {
    let i = 0, seite = 0, T = warm(p.st), D = 60, tief = 0, laden = -1, hub = 34, aus = false, unten = false, hin = 0, auf0 = null; const fl = staub(), erg = [], B = 150, bL = 320;
    const s = B / p.breit, zx = 180, zy = () => api.H * 0.36; let pos = [90, 0], X = null, neben = 0;
    const knoepfe = () => api.knoepfe([['Dorn kühlen', () => { D = 40; Ton.zisch(); }], ['Umdrehen', () => { seite ^= 1; Ton.klong(); info(); }], ['Ins Feuer', () => { T = warm(p.st); hin++; Ton.zisch(); info(); }], [i < p.n - 1 ? 'Nächstes Loch' : 'Fertig', () => { if (tief < 1) { api.info('Das Loch ist noch nicht durch.'); Ton.nein(); return; } weiter(); }, 'haupt']]);
    const info = () => api.info(seite ? 'Rückseite. Der dunkle Fleck zeigt, wo der Dorn von vorn gekommen ist: Dort sitzt es am dichtesten.' : `Loch ${i + 1} von ${p.n}. Setz den Dorn auf die Kreidemarke und schlag. Er selbst wird dabei heiß und weich.`);
    const weiter = () => { erg.push({ neben, grat: unten }); i++; if (i >= p.n) { schluss(); return; } tief = 0; seite = 0; unten = false; X = null; neben = 0; pos = [90, 0]; knoepfe(); info(); };
    const schluss = () => {
      if (aus) return; aus = true; while (erg.length < p.n) erg.push({ neben: 5, grat: true }); const nb = Math.max(...erg.map((e) => e.neben)), gr = erg.filter((e) => e.grat).length, m = [];
      if (nb > p.breit * 0.11) m.push({ id: 'loch_mitte', wert: `${zahl(nb)} mm neben der Mitte` }); if (gr) m.push({ id: 'grat', wert: p.n > 1 ? `${gr} von ${p.n} Löchern` : 'auf der Rückseite' });
      api.fertig({ werte: [['Größte Abweichung', `${zahl(nb)} mm`]], m, g: enge(1.1 - nb / p.breit * 2.6 - gr / p.n * 0.3, 0, 1), loecher: p.n });
    };
    const hau = (k) => {
      hub = 0; const we = enge(weich(T) * 1.5, 0, 1), dw = D > 560 ? 0.25 : 1; Ton.schlag(tief > 0.7 && !seite ? 300 : T, 0.8); ruck(20); D += 110 * enge(T / 1000, 0, 1); if (tief >= 1) return;
      const ab = Math.hypot(pos[0] - zx, pos[1]) / s; if (Math.hypot(pos[0] - zx, pos[1]) > 90) return;
      if (!X) X = [pos[0], pos[1]]; else if (Math.hypot(pos[0] - X[0], pos[1] - X[1]) > 26) neben += 0.4; neben = Math.max(neben, Math.hypot(X[0] - zx, X[1]) / s, seite ? ab : 0);
      if (seite && tief < 0.45) { tief = Math.min(0.72, tief + 0.16 * k * we * dw); return; }
      tief += (seite ? 0.24 : tief > 0.7 ? 0.09 : 0.24) * k * we * dw; if (tief >= 1) { tief = 1; if (!seite) unten = true; Ton.klick(); Ton.klopf(); api.info(unten ? 'Durch. Hinten ist das Eisen ausgerissen.' : 'Der Butzen fällt heraus, das Loch ist sauber durch.'); } fl.neu(pos[0], zy() + pos[1], 5, '#ffb14a', 1);
    };
    knoepfe(); info();
    return {
      stand: () => ({ i, seite, T, D, tief, ziel: [zx, zy() + 0], griff: 84, X }), schluss,
      ab(q) { auf0 = q; laden = 0; }, zug(q, d) { pos = [enge(pos[0] + d[0], 20, 340), enge(pos[1] + d[1], -90, 90)]; if (Math.hypot(q[0] - auf0[0], q[1] - auf0[1]) > 9) laden = -1; }, auf() { if (laden >= 0) hau(0.35 + 0.65 * enge(laden / 0.4, 0, 1)); laden = -1; },
      zeichne(c, dt, t, H) {
        T = Math.max(20, T - dt * (T / 1100) ** 4 * 190 / p.dick); D = Math.max(20, D - dt * 6); if (laden >= 0) laden += dt; hub += ((laden >= 0 ? 60 : 34) - hub) * Math.min(1, dt * 10); const y = zy(), voll = y + pos[1];
        kasten(c, -900, 0, 2200, H, '#343c62'); kasten(c, -900, y - B / 2 - 34, 2200, B + 80, '#59618a'); kasten(c, -900, y - B / 2 - 34, 2200, 6, '#7d86a6');
        kasten(c, 180 - bL / 2, y - B / 2 + 5, bL + 300, B, 'rgba(0,0,0,.3)', 4); kasten(c, 180 - bL / 2, y - B / 2, bL + 300, B, glut(T), 5); kasten(c, 180 - bL / 2, y - B / 2, bL + 300, 7, 'rgba(255,255,255,.25)', 4);
        const r = 15; if (tief < 1 && !seite) { linie(c, [[zx - 13, y], [zx + 13, y]], F.kreide, 2.5); linie(c, [[zx, y - 13], [zx, y + 13]], F.kreide, 2.5); }
        if (X && tief > 0) { if (tief >= 1) { kreis(c, X[0], y + X[1], r, '#161a30'); if (unten && seite) { c.strokeStyle = glut(T * 0.8); c.lineWidth = 5; c.beginPath(); for (let k = 0; k <= 14; k++) c.lineTo(X[0] + Math.cos(k * 0.449) * (r + 3 + (k % 2) * 6), y + X[1] + Math.sin(k * 0.449) * (r + 3 + (k % 2) * 6)); c.stroke(); } } else if (!seite) { kreis(c, X[0], y + X[1], r, glut(T * 0.7)); c.beginPath(); c.arc(X[0], y + X[1], r, 3.3, 6); c.strokeStyle = 'rgba(20,8,20,.6)'; c.lineWidth = 2 + tief * 5; c.stroke(); } else { c.globalAlpha = enge(tief * 1.1, 0, 0.8); kreis(c, X[0], y + X[1], r, glut(T * 0.72)); c.globalAlpha = 1; } }
        const mush = D > 560; linie(c, [[pos[0], voll], [pos[0] + 26, voll + 44], [pos[0] + 62, voll + 104]], '#1b2036', mush ? 25 : 21); linie(c, [[pos[0], voll], [pos[0] + 62, voll + 104]], '#7d86a6', 16); linie(c, [[pos[0], voll], [pos[0] + 14, voll + 24]], D > 300 ? glut(D + 180) : '#a4adca', mush ? 24 : 15); hammerbild(c, pos[0] + 62, voll + 104, 'bahn', hub - 20);
        kasten(c, 10, 10, 128, 27, F.dunkel, 4); kasten(c, 16, 16, 15, 15, glut(T), 3); text(c, glutname(T), 38, 24.5, 14, F.hell); text(c, seite ? 'Rückseite' : 'Vorderseite', 350, 24, 16, F.lime, 'right', 1); if (mush) text(c, 'Der Dorn staucht sich', 350, 45, 14, F.rot, 'right'); fl.mal(c, dt);
      },
    };
  };

  // ---------- Nieten ----------
  /** p: { was, beweglich } Ringsum schlagen, bis der Kopf rund ist. */
  SPIELE.nieten = (p, api) => {
    const N = 8, h = Array(N).fill(0); let mitte = 0, T = 1080, hub = 40, hx = [180, 200], n = 0, aus = false, fest = 0; const fl = staub(), R = 62, M = () => [180, api.H * 0.5];
    const schluss = () => { if (aus) return; aus = true; const mi = h.reduce((a, b) => a + b, 0) / N, sp = Math.max(...h) - Math.min(...h), m = []; if (mi < 0.7) m.push({ id: 'niet_locker', wert: `Kopf zu ${Math.round(mi * 100)} % geformt` }); if (sp > 0.45) m.push({ id: 'niet_kopf', wert: 'eine Seite steht hoch' }); if (p.beweglich && fest > 1) m.push({ id: 'niet_fest', wert: 'lässt sich kaum bewegen' }); api.fertig({ werte: [['Nietkopf', `${Math.round(mi * 100)} % geformt`], ['Schläge', n]], m, g: enge(mi * 1.15 - sp * 0.6 - (p.beweglich ? enge(fest - 1, 0, 1) * 0.5 : 0), 0, 1) }); };
    api.info(`${p.was || 'Der Niet steckt glühend im Loch.'} Schlag ringsum auf den Rand, damit der Kopf gleichmäßig rund wird.${p.beweglich ? ' Das Gelenk muss sich danach noch bewegen.' : ''}`); api.knoepfe([['Fertig', schluss, 'haupt']]);
    return {
      stand: () => ({ M: M(), R, h: [...h], T, fest }), schluss,
      ab(q) { const [x, y] = M(), d = Math.hypot(q[0] - x, q[1] - y), a = (Math.atan2(q[1] - y, q[0] - x) + 6.2832) % 6.2832, w = enge(weich(T) * 1.7, 0, 1); hx = q; hub = 0; n++; Ton.schlag(T, 0.7); ruck(14); if (d > R + 40) return; fl.neu(q[0], q[1], 5, '#ffb14a', 1.2); if (d < R * 0.35) { mitte += w; for (let i = 0; i < N; i++) h[i] = Math.min(1.2, h[i] + 0.05 * w); fest += 0.13 * w; } else { const f = a / 6.2832 * N; for (let i = 0; i < N; i++) { let e = Math.abs(f - i); e = Math.min(e, N - e); h[i] = Math.min(1.2, h[i] + 0.3 * w * Math.exp(-(e ** 2) * 0.9)); } } const mi = h.reduce((u, v) => u + v, 0) / N; if (mi > 1) fest += 0.22 * w; },
      zeichne(c, dt, t, H) {
        T = Math.max(20, T - dt * (T / 1100) ** 4 * 34); hub += (46 - hub) * Math.min(1, dt * 11); const [x, y] = M(); kasten(c, -900, 0, 2200, H, '#343c62'); c.save(); c.translate(x, y); c.rotate(-0.35); kasten(c, -260, -46, 520, 92, '#59618a', 20); c.rotate(0.8); kasten(c, -260, -46, 520, 92, '#6c759b', 20); kasten(c, -260, -46, 520, 8, '#8a93b8', 6); c.restore();
        c.beginPath(); for (let i = 0; i <= 48; i++) { const f = i / 48 * N, a = i / 48 * 6.2832, i0 = Math.floor(f) % N, v = h[i0] + (h[(i0 + 1) % N] - h[i0]) * (f % 1), r = 34 + Math.min(1.1, v) * (R - 34); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = glut(T); c.fill(); c.strokeStyle = 'rgba(20,8,20,.5)'; c.lineWidth = 3; c.stroke();
        for (let i = 0; i < N; i++) { const a = i / N * 6.2832, r = 20 + h[i] * 14; kreis(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, 9, `rgba(255,240,190,${0.3 - h[i] * 0.14})`); } c.beginPath(); c.arc(x, y, R, 0, 7); c.setLineDash([6, 6]); c.strokeStyle = F.kreide; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
        hammerbild(c, hx[0], hx[1], 'bahn', hub); fl.mal(c, dt); kasten(c, 10, 10, 128, 27, F.dunkel, 4); kasten(c, 16, 16, 15, 15, glut(T), 3); text(c, glutname(T), 38, 24.5, 14, F.hell);
      },
    };
  };

  // ---------- Schleifen ----------
  /** p: { winkel: [von, bis], Tan: Anlasstemperatur, was, band: Bandschleifer } */
  SPIELE.schleifen = (p, api) => {
    const N = 32, ab = Array(N).fill(0), T = Array(N).fill(20), M = Array(N).fill(20), grenz = (p.Tan || 230) + 25; let w = 45, an = false, fx = 180, aus = false; const fl = staub();
    const knoepfe = () => api.knoepfe([['Flacher', () => { w = Math.max(10, w - 5); Ton.raste(); knoepfe(); }], [`${w}°`, () => {}, 'anzeige'], ['Steiler', () => { w = Math.min(90, w + 5); Ton.raste(); knoepfe(); }], ['Eintauchen', () => { T.fill(20); Ton.zisch(); }], ['Fertig', schluss, 'haupt']]);
    const schluss = () => {
      if (aus) return; aus = true; Ton.rausch(0); const mi = ab.reduce((a, b) => a + b, 0) / N, wenig = ab.filter((q) => q < 0.7).length / N, viel = ab.filter((q) => q > 1.7).length / N, heiss = M.filter((q) => q > grenz).length / N, m = [], dw = w < p.winkel[0] ? p.winkel[0] - w : w > p.winkel[1] ? w - p.winkel[1] : 0;
      if (dw) m.push({ id: 'winkel', wert: `${w}°, richtig wären ${p.winkel[0]} bis ${p.winkel[1]}°` }); if (wenig > 0.2) m.push({ id: 'stumpf', wert: `${Math.round(wenig * 100)} % der Schneide ohne Schliff` }); if (viel > 0.2) m.push({ id: 'hohl', wert: 'an einer Stelle zu viel weggenommen' }); if (heiss > 0.12) m.push({ id: 'ausgeglueht', wert: `${Math.round(Math.max(...M))} °C, angelassen war bei ${Math.round(p.Tan || 230)} °C` });
      api.fertig({ werte: [['Keilwinkel', `${w}°`], ['Schliff', `${Math.round(enge(1 - wenig, 0, 1) * 100)} % der Schneide`]], m, g: enge(1.05 - dw / 35 - wenig * 0.9 - viel * 0.5 - heiss * 0.8, 0, 1), scharf: enge(1 - wenig - dw / 40, 0, 1), heiss });
    };
    api.info(`${p.was || 'Die Schneide ist noch rund.'} Stell den Keilwinkel ein und führ sie gleichmäßig über den Stein. Wo du stehen bleibst, wird sie heiß.`); knoepfe();
    return {
      stand: () => ({ ab: [...ab], T: [...T], w, soll: p.winkel, x: [40, 320], y: api.H * 0.55, grenz }), schluss,
      ab(q) { an = true; fx = q[0]; Ton.rausch(1700, 0.06); }, zug(q) { fx = q[0]; }, auf() { an = false; Ton.rausch(0); },
      zeichne(c, dt, t, H) {
        const y = H * 0.47, dx = 280 / N, u = (fx - 40) / dx; if (an && !aus) for (let i = 0; i < N; i++) { const k = Math.exp(-(((i + 0.5 - u) / 3.4) ** 2)); ab[i] += k * dt * (p.band ? 1.5 : 1); T[i] += k * dt * (p.band ? 130 : 190); } for (let i = 0; i < N; i++) { T[i] += ((T[i - 1] ?? T[i]) + (T[i + 1] ?? T[i]) - 2 * T[i]) * dt * 4 - (T[i] - 20) * dt * 0.16; M[i] = Math.max(M[i], T[i]); }
        kasten(c, -900, 0, 2200, H, '#343c62'); kreis(c, 180, y + 176, 160, '#8b8fa3'); kreis(c, 180, y + 176, 148, '#a3a7ba'); for (let k = 0; k < 16; k++) { const a = k * 0.393 + (an ? t * 9 : 0); kreis(c, 180 + Math.cos(a) * 128, y + 176 + Math.sin(a) * 128, 4, '#8b8fa3'); }
        // Die Klinge wandert mit dem Finger über den Stein
        const vx = 180 - fx, X = (i) => 40 + i * dx + vx; c.save(); if (!an) c.translate(0, -16); kasten(c, 40 + vx, y - 70, 280, 56, '#8d95ab', 3); kasten(c, 40 + vx, y - 70, 280, 7, '#c0c7da', 3); kasten(c, -200 + vx, y - 60, 242, 34, F.holz, 6); for (let i = 0; i < N; i++) { c.fillStyle = M[i] > 200 ? anlass(M[i]) : '#aeb6c8'; c.fillRect(X(i), y - 16, dx + 0.5, 15); const b = enge(ab[i], 0, 1); c.fillStyle = `rgba(255,255,255,${b * 0.85})`; c.fillRect(X(i), y - 1 - 10 * b, dx + 0.5, 10 * b + 1); if (ab[i] > 1.7) { c.fillStyle = '#343c62'; c.fillRect(X(i), y - 4, dx + 0.5, 5); } } c.restore();
        if (an) for (let k = 0; k < 2; k++) fl.neu(180, y, 1, '#ffe6a6', 2); fl.mal(c, dt);
        // Keil im Querschnitt
        const kx = 306, ky = 74, r = 44, h = w / 2 / 57.296; kasten(c, 256, 8, 96, 84, F.dunkel, 5); flaeche(c, [[kx, ky], [kx - Math.sin(h) * r / Math.max(0.5, Math.cos(h)), ky - r], [kx + Math.sin(h) * r / Math.max(0.5, Math.cos(h)), ky - r]].map(([a, b]) => [enge(a, 262, 346), b]), '#aeb6c8'); text(c, 'Keilwinkel', 304, 20, 12.5, F.leise, 'center');
      },
    };
  };
})();
