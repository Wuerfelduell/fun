/* Handgriffe rund um die Deckung: Leiter, Klangprobe, Lattung, Schnurschlag, Unterdach, Ziegelkette, Biberschwanz, Trennschnitt, First, Sturmklammern. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, wahl, zahl } = Hand;
  const { F, text, kasten, pfad, linie, kreis, flaeche, verlauf, anzeige, staub } = Hand.zeichen;

  // ---------- gemeinsame Hintergründe ----------
  const himmel = (c, H) => { kasten(c, -200, 0, 760, H, verlauf(c, 0, 0, 0, H, F.himmelD, '#d5e8ef')); };
  function schalung(c, H, y0 = 0) {
    kasten(c, -200, y0, 760, H - y0, '#cfa56c');
    for (let y = y0, i = 0; y < H; y += 34, i++) { kasten(c, -200, y, 760, 32, i % 2 ? '#d6ae76' : '#cba068'); linie(c, [[-200, y + 12], [80 + (i * 97) % 220, y + 14], [560, y + 11]], 'rgba(120,76,30,.18)', 1.5); }
  }
  function sparren(c, H) { kasten(c, -200, 0, 760, H, '#3c3a3c'); for (let i = -3; i < 9; i++) { kasten(c, i * 72 - 4, 0, 26, H, '#c1935a'); kasten(c, i * 72 + 16, 0, 6, H, '#9b7140'); } }
  /** Ein Falzziegel von oben, x/y ist die linke obere Ecke. */
  function ziegel(c, x, y, b, h, f = F.ziegel, riss) {
    c.save();
    c.beginPath(); c.roundRect(x, y, b, h, 3); c.fillStyle = f; c.fill(); c.clip();
    kasten(c, x + b * 0.12, y, b * 0.16, h, 'rgba(255,205,170,.28)'); kasten(c, x + b * 0.44, y, b * 0.13, h, 'rgba(70,16,0,.26)'); kasten(c, x + b * 0.6, y, b * 0.16, h, 'rgba(255,205,170,.22)'); kasten(c, x + b * 0.9, y, b * 0.1, h, 'rgba(70,16,0,.3)');
    kasten(c, x, y + h - 5, b, 5, 'rgba(60,14,0,.35)');
    c.restore();
    if (riss) linie(c, riss.map(([a, d]) => [x + a * b, y + d * h]), '#3a1207', 1.6);
  }
  /** Biberschwanz: unten rund. */
  function biber(c, x, y, b, h, f = F.ziegel) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + b, y); c.lineTo(x + b, y + h - b * 0.3); c.quadraticCurveTo(x + b * 0.5, y + h + b * 0.18, x, y + h - b * 0.3); c.closePath();
    c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(60,14,0,.45)'; c.lineWidth = 1.5; c.stroke();
    kasten(c, x + b * 0.2, y + 4, 2, h * 0.7, 'rgba(255,220,190,.16)'); kasten(c, x + b * 0.62, y + 4, 2, h * 0.62, 'rgba(60,14,0,.16)');
  }
  function wolke(c, x, y, s = 1) { c.fillStyle = 'rgba(255,255,255,.8)'; [[0, 0, 22], [24, -9, 26], [52, 0, 20]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, 7); c.fill(); }); kasten(c, x - 6 * s, y, 66 * s, 20 * s, 'rgba(255,255,255,.8)', 8 * s); }
  function hand(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); kasten(c, -15, 4, 30, 34, '#38618c', 5); kasten(c, -17, -12, 34, 24, '#f2b84b', 9); [-13, -4.500, 4, 12].forEach((a) => kasten(c, a - 3.500, -23, 7.500, 18, '#f2b84b', 3.500)); c.restore(); }
  Hand.bild = { himmel, schalung, sparren, ziegel, biber, wolke, hand };

  // ---------- Leiter stellen ----------
  /** p: { hoch: Traufhöhe in m } */
  SPIELE.leiter = (p, api) => {
    const hoch = p.hoch || rnd(3.2, 5.2), WX = 292;
    let fuss = wahl([rnd(0.35, 0.6), rnd(2.2, 2.8)]), lang = hoch * rnd(0.9, 1.02), nimm = '', da = false;
    const S = () => Math.min((api.H - 150) / (hoch + 1.7), 62), Y0 = () => api.H - 58, kopf = () => { const h = Math.sqrt(Math.max(0.01, lang ** 2 - fuss ** 2)); return h; };
    api.info('Unten am Fuß ziehen, oben an der Spitze ausziehen. Die Wand hat jeden Meter einen Strich.');
    const schluss = () => {
      const m = [], h = kopf(), v = Math.min(h, hoch) / fuss, ueber = h - hoch;
      const w = `${zahl(Math.min(h, hoch))} m hoch, Fuß ${zahl(fuss, 2)} m von der Wand`;
      if (v > 4.25) m.push({ id: 'leitersteil', wert: w }); if (v < 2.85) m.push({ id: 'leiterflach', wert: w }); if (ueber < 0.95) m.push({ id: 'leiterkurz', wert: `${ueber < 0 ? 'reicht nicht bis zur Traufe' : `${zahl(ueber, 2)} m über der Traufe`}` });
      api.fertig({ werte: [['Leiter', `${zahl(v)} zu 1, ${zahl(Math.max(0, ueber), 2)} m Überstand`]], m, g: enge(1 - Math.max(0, v - 4, 3 - v) * 0.5 - Math.max(0, 1 - ueber) * 0.6, 0, 1) });
    };
    api.knoepfe([['Leiter festbinden', schluss, 'haupt']]);
    return {
      stand: () => ({ hoch, fuss, lang, S: S(), Y0: Y0(), WX, spitze: [WX - fuss * S() + fuss * S() * Math.min(1, kopf() / hoch) * 1, Y0() - kopf() * S()] }), schluss,
      ab(q) { nimm = q[1] > Y0() - 70 ? 'fuss' : 'spitze'; da = true; }, auf() { nimm = ''; da = false; },
      zug(q, d) { if (nimm === 'fuss') fuss = enge(fuss - d[0] / S(), 0.25, 4); if (nimm === 'spitze') lang = enge(lang - d[1] / S(), 2, hoch + 2.4); if (lang < fuss + 1) lang = fuss + 1; if (Math.random() < 0.12) Ton.raste(); },
      zeichne(c, dt, t, H) {
        himmel(c, H); wolke(c, 40 + Math.sin(t * 0.2) * 12, 60); const s = S(), y0 = Y0(), yT = y0 - hoch * s;
        kasten(c, -200, y0, 760, 80, '#6f9457'); kasten(c, -200, y0, 760, 5, '#8bb06d');
        kasten(c, WX, yT, 200, hoch * s, '#f0e4cc'); for (let i = 1; i < hoch; i++) { linie(c, [[WX, y0 - i * s], [WX + 16, y0 - i * s]], '#8a7a5c', 2); text(c, `${i} m`, WX + 20, y0 - i * s, 13, '#5d503a'); }
        flaeche(c, [[WX - 26, yT + 8], [WX + 160, yT - 118], [WX + 160, yT + 8]], F.ziegel); for (let i = 0; i < 7; i++) linie(c, [[WX - 26 + i * 25, yT + 6 - i * 17], [WX + 160, yT + 6 - i * 17]], 'rgba(70,16,0,.3)', 2);
        c.beginPath(); c.arc(WX - 24, yT + 8, 11, 0, Math.PI); c.fillStyle = F.zinkD; c.fill();
        const h = kopf(), fx = WX - 14 - fuss * s, r = Math.min(1, 1), tx = h >= hoch ? fx + (WX - 14 - fx) * (h / hoch) : WX - 14, ty = y0 - h * s, dx = tx - fx, dy = ty - y0, L = Math.hypot(dx, dy), nx = -dy / L * 8 * r, ny = dx / L * 8;
        linie(c, [[fx - nx, y0 - ny], [tx - nx, ty - ny]], '#d8dde0', 4); linie(c, [[fx + nx, y0 + ny], [tx + nx, ty + ny]], '#d8dde0', 4);
        for (let i = 1; i < L / 15; i++) { const k = i * 15 / L; linie(c, [[fx + dx * k - nx, y0 + dy * k - ny], [fx + dx * k + nx, y0 + dy * k + ny]], '#9aa7ae', 3); }
        [[fx, y0], [tx, ty]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 19, 0, 7); c.strokeStyle = F.gelb; c.lineWidth = 3; c.stroke(); });
        anzeige(c, H - 48, [['Fuß bis Wand', `${zahl(fuss, 2)} m`], ['Traufe', `${zahl(hoch, 2)} m`], ['Leiterlänge', `${zahl(lang, 1)} m`]]);
        if (da) hand(c, nimm === 'fuss' ? fx : tx, (nimm === 'fuss' ? y0 : ty) + 8, 0.7);
      },
    };
  };

  // ---------- Klangprobe ----------
  /** p: { n } Ziegel abklopfen und sortieren */
  SPIELE.klang = (p, api) => {
    const N = p.n || 10;
    // hell = klingt gut; sicht: sichtbarer Schaden; moos ist harmlos
    const bau = () => { const r = Math.random(); if (r < 0.3) return { gut: 0, art: 'haar' }; if (r < 0.42) return { gut: 0, art: 'riss' }; if (r < 0.6) return { gut: 1, art: 'moos' }; return { gut: 1, art: 'sauber' }; };
    const l = Array(N).fill(0).map(bau);
    if (!l.some((x) => x.art === 'haar')) l[ri(1, N - 1)] = { gut: 0, art: 'haar' };
    l.forEach((x) => { x.f = wahl(['#c75a35', '#bb5130', '#cf6640', '#a94a2d']); x.r = [[rnd(0.2, 0.4), 0], [rnd(0.3, 0.6), 0.4], [rnd(0.4, 0.8), 0.72]]; });
    let i = 0, x = 0, geklopft = 0, welle = 0, fliegt = 0, falsch = 0, schade = 0, zieht = false, weg = 0;
    api.info('Kurz antippen und hinhören: Ein heiler Ziegel klingt hell und schwingt lang nach. Nach rechts wischen heißt aufs Dach, nach links in den Schutt.');
    const schluss = () => { for (; i < N; i++) if (l[i].gut) schade++; else falsch++; ende(); };
    const ende = () => { const m = []; if (falsch) m.push({ id: 'ziegelriss', wert: `${falsch} von ${N} Ziegeln` }); if (schade > 1) m.push({ id: 'verschwendet', wert: `${schade} heile Ziegel im Schutt` }); api.fertig({ werte: [['Sortiert', `${N - falsch - schade} von ${N} richtig`]], m, g: enge(1 - falsch * 0.2 - schade * 0.1, 0, 1) }); };
    const leg = (r) => { if (fliegt || i >= N) return; const z = l[i]; if (r > 0 && !z.gut) falsch++; if (r < 0 && z.gut) schade++; fliegt = r; weg = 0; (r > 0 ? Ton.klopf : Ton.krach)(); };
    const klopf = () => { const z = l[i]; geklopft++; welle = z.gut ? 1 : 0.45; if (z.gut) { Ton.ton(1480, 0.5, 'sine', 0.12, 0, 1440); Ton.ton(2960, 0.22, 'sine', 0.04); } else { Ton.ton(z.art === 'riss' ? 330 : 520, 0.09, 'square', 0.05, 0, 260); Ton.ton(700, 0.05, 'triangle', 0.07); } ruck(8); };
    api.knoepfe([['In den Schutt', () => leg(-1), 'rot'], ['Aufs Dach', () => leg(1), 'haupt']]);
    return {
      stand: () => ({ i, N, gut: i < N && !!l[i].gut, fliegt }), schluss,
      ab() { zieht = false; }, zug(q, d) { if (fliegt) return; x += d[0]; if (Math.abs(x) > 8) zieht = true; }, auf() { if (!zieht) { if (!fliegt && i < N) klopf(); } else if (Math.abs(x) > 70) leg(Math.sign(x)); else x = 0; },
      zeichne(c, dt, t, H) {
        himmel(c, H); schalung(c, H, H * 0.72); kasten(c, 0, H * 0.72 - 8, 360, 10, '#a87a45');
        kasten(c, -6, H * 0.8, 92, 70, '#5c6670', 6); text(c, 'Schutt', 40, H * 0.8 + 36, 15, '#fff', 'center', 1); for (let k = 0; k < 4; k++) ziegel(c, 268 + k * 3, H * 0.8 + 50 - k * 12, 84, 10); text(c, 'aufs Dach', 312, H * 0.8 + 76, 14, F.dunkel, 'center', 1);
        if (fliegt) { weg += dt * 900; x += fliegt * dt * 900; if (weg > 330) { fliegt = 0; x = 0; geklopft = 0; welle = 0; i++; if (i >= N) { ende(); return; } } }
        welle = Math.max(0, welle - dt * (i < N && l[i].gut ? 0.75 : 5));
        if (i < N) {
          const z = l[i], zit = welle * Math.sin(t * 90) * 2.5, X = 180 + x, Y = H * 0.36 + zit; c.save(); c.translate(X, Y); c.rotate(x * 0.0012);
          ziegel(c, -74, -110, 148, 220, z.f, z.art === 'riss' ? z.r : null);
          if (z.art === 'moos') [[-50, -80, 16], [40, 60, 20], [-30, 85, 13], [55, -40, 10]].forEach(([a, b, r]) => { kreis(c, a, b, r, '#6d8a3c'); kreis(c, a + 6, b - 5, r * 0.6, '#87a551'); });
          c.restore();
          if (welle > 0) for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(X, Y, 96 + k * 26 + (1 - welle) * 30, -0.6, 0.6); c.arc(X, Y, 96 + k * 26 + (1 - welle) * 30, Math.PI - 0.6, Math.PI + 0.6); c.save(); c.strokeStyle = `rgba(255,255,255,${welle * (0.9 - k * 0.2)})`; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, 96 + k * 26, -0.55, 0.55); c.stroke(); c.beginPath(); c.arc(X, Y, 96 + k * 26, Math.PI - 0.55, Math.PI + 0.55); c.stroke(); c.restore(); }
        }
        text(c, `Ziegel ${Math.min(i + 1, N)} von ${N}`, 180, 22, 16, F.nacht, 'center', 1);
      },
    };
  };

  // ---------- Latten einteilen ----------
  /** p: { strecke cm, biber: Neigung } sonst Falzziegel mit gestoßen/gezogen */
  SPIELE.latten = (p, api) => {
    const eng = rnd(33.2, 34), weit = eng + rnd(1.2, 1.8), bib = p.biber;
    const TAB = [[23, 14.5], [30, 15], [35, 16], [40, 16.5], [45, 17]], bmax = bib ? TAB.filter(([g]) => bib >= g).pop()[1] : 0;
    const sucht = () => { for (let k = 0; k < 400; k++) { const s = rnd(520, 760), o = bib ? bmax : weit, u = bib ? bmax - 1.6 : eng, n = Math.ceil(s / o); if (s / n <= o - 0.04 && s / n >= u + 0.04) return Math.round(s); } return 680; };
    const strecke = p.strecke || sucht();
    let zug = 0.5, n = bib ? 36 : 16, phase = bib ? 1 : 0, letzt = -1; const gemessen = [0, 0];
    const maxe = () => { const L = 10 * (eng + (weit - eng) * zug); return L; };
    const kn = () => (phase ? api.knoepfe([['−', () => { n = Math.max(8, n - 1); Ton.raste(); kn(); }, 'hell'], [`${n} Reihen`, () => { }, 'anzeige'], ['+', () => { n = Math.min(60, n + 1); Ton.raste(); kn(); }, 'hell'], ['Anzeichnen', schluss, 'haupt']]) : api.knoepfe([['Weiter zur Einteilung', () => { phase = 1; info(); kn(); }, 'haupt']]));
    const info = () => api.info(phase ? (bib ? `Biberschwanz in Doppeldeckung, ${bib}° Neigung. Die Strecke muss ohne Rest aufgehen.` : 'Die Strecke von der ersten bis zur letzten Latte muss ohne Rest aufgehen. Wie viele Reihen werden das?') : 'Zehn Ziegel liegen im Falz. Schieb sie ganz zusammen und zieh sie ganz auseinander. Merk dir beide Maße.');
    const schluss = () => {
      const w = strecke / n, m = [], o = bib ? bmax : weit, u = bib ? bmax - 2.4 : eng, wt = `${zahl(w, 2)} cm Lattenabstand, möglich ${zahl(u)} bis ${zahl(o)} cm`;
      if (w > o + 0.02) m.push({ id: 'lattweit', wert: wt }); if (w < u - 0.02) m.push({ id: bib ? 'lattviel' : 'latteng', wert: wt });
      api.fertig({ werte: [['Lattung', `${n} Reihen zu ${zahl(w, 2)} cm`]], m, lattweite: w, g: enge(1 - Math.max(0, w - o, u - w) * 0.45, 0, 1) });
    };
    info(); kn();
    return {
      stand: () => ({ eng, weit, strecke, n, phase, zug, bmax }), schluss,
      zug(q, d) { if (phase) return; zug = enge(zug + d[0] / 130, 0, 1); if (zug === 0) gemessen[0] = 1; if (zug === 1) gemessen[1] = 1; if (zug !== letzt && (zug === 0 || zug === 1)) { Ton.klopf(); ruck(10); } letzt = zug; },
      zeichne(c, dt, t, H) {
        schalung(c, H);
        if (!phase) {
          const L = maxe(), k = 330 / (10 * weit + 12), b = L / 10 * k, y = H * 0.3; for (let i = 9; i >= 0; i--) { c.save(); c.translate(14 + (i + 1) * b, y); c.rotate(Math.PI / 2); ziegel(c, 0, 0, 96, b + 9, i % 2 ? '#c75a35' : '#bd5432'); c.restore(); }
          kasten(c, 14, y + 118, 336, 26, F.gelb, 3); for (let i = 0; i <= 35; i++) linie(c, [[14 + i * 10 * k, y + 118], [14 + i * 10 * k, y + 118 + (i % 5 ? 7 : 13)]], F.dunkel, i % 5 ? 1 : 2);
          linie(c, [[14 + L * k, y + 92], [14 + L * k, y + 152]], F.rot, 2.5); kasten(c, enge(14 + L * k - 52, 8, 248), y + 154, 104, 34, F.nacht, 6); text(c, `${zahl(L)} cm`, enge(14 + L * k, 60, 300), y + 172, 18, F.gelb, 'center', 1);
          text(c, zug === 0 ? 'ganz zusammengeschoben' : zug === 1 ? 'ganz auseinandergezogen' : 'mit dem Finger schieben', 180, y - 26, 16, F.dunkel, 'center', 1);
        } else {
          const y0 = 30, y1 = H - 150, w = strecke / n, k = (y1 - y0) / strecke; kasten(c, 40, y0 - 12, 26, y1 - y0 + 24, '#b98549'); kasten(c, 290, y0 - 12, 26, y1 - y0 + 24, '#b98549');
          for (let i = 0; i <= n; i++) kasten(c, 24, y1 - i * w * k - 2, 310, Math.min(5, w * k * 0.6), '#7d5526'); linie(c, [[14, y0], [14, y1]], F.nacht, 2); linie(c, [[8, y0], [20, y0]], F.nacht, 2); linie(c, [[8, y1], [20, y1]], F.nacht, 2);
          kasten(c, 96, y1 + 14, 200, 26, F.nacht, 6); text(c, `Strecke ${strecke} cm`, 196, y1 + 28, 16, F.hell, 'center', 1);
          kasten(c, 10, y1 + 48, 340, 94, '#fff7dc', 4);
          if (bib) { text(c, 'Datenblatt: höchster Lattenabstand', 22, y1 + 66, 14, F.dunkel, 'left', 1); TAB.forEach(([g, m], i) => { text(c, `ab ${g}°`, 24 + i * 66, y1 + 92, 14, F.dunkel); text(c, `${zahl(m)} cm`, 24 + i * 66, y1 + 114, 14, F.dunkel, 'left', 1); }); }
          else { text(c, 'Deine Notiz, 10 Ziegel:', 22, y1 + 66, 14, F.dunkel, 'left', 1); text(c, `zusammengeschoben: ${gemessen[0] ? `${zahl(eng * 10)} cm` : 'nicht gemessen'}`, 22, y1 + 90, 15, F.dunkel); text(c, `auseinandergezogen: ${gemessen[1] ? `${zahl(weit * 10)} cm` : 'nicht gemessen'}`, 22, y1 + 114, 15, F.dunkel); }
        }
      },
    };
  };

  // ---------- Schnurschlag ----------
  SPIELE.schnur = (p, api) => {
    const N = 3, erg = []; let i = 0, Z, e, zieh = null, spann = 0, quer = 0, nimm = -1, blitz = 0, alt = [];
    const Y = (k) => api.H - 90 - k * 92;
    const neu = () => { Z = [rnd(-15, 15), rnd(-15, 15)]; e = [rnd(22, 40), rnd(-40, -22)]; api.info('Die gelben Enden auf die roten Maßstriche schieben. Dann in der Mitte die Schnur gerade nach oben ziehen und loslassen.'); };
    const schluss = () => { const f = Math.max(0, ...erg.map((x) => x.f)), q = Math.max(0, ...erg.map((x) => x.q)), m = []; if (erg.length < N || f > 4 || q > 16) m.push({ id: 'schnurschief', wert: erg.length < N ? 'Linien fehlen' : f > 4 ? `${zahl(f)} mm neben dem Maß` : 'Linie verwischt' }); api.fertig({ werte: [['Schnurschlag', `höchstens ${zahl(f)} mm daneben`]], m, g: enge(1 - f * 0.05 - Math.max(0, q - 8) * 0.03 - (N - erg.length) * 0.3, 0, 1) }); };
    neu(); api.knoepfe([]);
    const ort = (s) => [s ? 330 : 30, Y(i) + e[s]];
    return {
      stand: () => ({ i, Z, e, Y: Y(i), ort: [ort(0), ort(1)] }), schluss,
      ab(q) { nimm = [0, 1].find((s) => Math.hypot(q[0] - ort(s)[0], q[1] - ort(s)[1]) < 46) ?? -1; if (nimm < 0 && q[0] > 70 && q[0] < 290) zieh = [...q]; },
      zug(q, d) { if (nimm >= 0) { e[nimm] = enge(e[nimm] + d[1] * 0.55, -44, 44); if (Math.random() < 0.15) Ton.raste(); } else if (zieh) { spann = enge(zieh[1] - q[1], 0, 90); quer = q[0] - zieh[0]; } },
      auf() {
        nimm = -1; if (!zieh) return; zieh = null; if (spann < 26) { spann = 0; api.info('Zu wenig Zug, da bleibt kaum Kreide liegen.'); return; }
        const f = Math.max(...[0, 1].map((s) => Math.abs(e[s] - Z[s]))) * 0.5; erg.push({ f, q: Math.abs(quer) }); alt.push({ y: Y(i), e: [...e], Z: [...Z], q: Math.abs(quer) }); Ton.ton(140, 0.25, 'sawtooth', 0.08, 0, 90); ruck(20); blitz = 1; spann = 0; i++; if (i >= N) { i = N - 1; setTimeout(schluss, 450); nimm = -2; return; } neu();
      },
      zeichne(c, dt, t, H) {
        sparren(c, H); blitz = Math.max(0, blitz - dt * 4);
        alt.forEach((a) => { linie(c, [[30, a.y + a.e[0]], [330, a.y + a.e[1]]], a.q > 16 ? 'rgba(74,163,255,.45)' : F.kreide, a.q > 16 ? 7 : 2.5); [0, 1].forEach((s) => linie(c, [[s ? 312 : 22, a.y + a.Z[s]], [s ? 338 : 48, a.y + a.Z[s]]], F.rot, 2)); });
        if (alt.length < N) { [0, 1].forEach((s) => linie(c, [[s ? 306 : 12, Y(i) + Z[s]], [s ? 348 : 54, Y(i) + Z[s]]], F.rot, 3)); const a = ort(0), b = ort(1), mx = 180 + enge(quer, -60, 60) * (zieh ? 1 : 0); linie(c, [a, [mx, (a[1] + b[1]) / 2 - spann], b], '#e9f3ff', 3); linie(c, [a, [mx, (a[1] + b[1]) / 2 - spann], b], F.kreide, 1.5); [a, b].forEach((q) => { kreis(c, q[0], q[1], 13, F.gelb); kreis(c, q[0], q[1], 4, F.nacht); }); if (zieh) hand(c, mx, (a[1] + b[1]) / 2 - spann + 14, 0.8); }
        if (blitz) kasten(c, 0, 0, 360, H, `rgba(120,190,255,${blitz * 0.18})`);
        text(c, `Linie ${Math.min(alt.length + 1, N)} von ${N}`, 180, 20, 16, F.hell, 'center', 1);
      },
    };
  };

  // ---------- Unterdachbahn ausrollen ----------
  SPIELE.folie = (p, api) => {
    const N = 3, BR = 118; let start = '', i = 0, x = 0, dreh = 0, y = 0, treib = rnd(-1, 1), bahn = [], spur = [], falten = 0, da = null, tempo = 0;
    // Auf der Bahn ist die Überdeckungslinie aufgedruckt: 10 cm vom Rand, 1 cm = 2.6 Einheiten
    const Q = 2.6, Y0 = (k) => (start === 'unten' ? api.H - 24 - BR - k * (BR - 30) : 20 + k * (BR - 30));
    const schluss = () => {
      const m = [], w = bahn.flatMap((b, k) => (k ? b.spur : [])), min = w.length ? Math.min(...w) : 0; if (start === 'oben') m.push({ id: 'folieverkehrt' }); if (bahn.length < N || min < 9) m.push({ id: 'folieknapp', wert: `an der engsten Stelle ${zahl(Math.max(0, min))} cm` }); if (falten > 5) m.push({ id: 'folienfalte', wert: `${Math.round(falten)} Falten` });
      api.fertig({ werte: [['Überdeckung', `mindestens ${zahl(Math.max(0, min))} cm`]], m, g: enge(1 - (start === 'oben' ? 0.5 : 0) - Math.max(0, 10 - min) * 0.09 - Math.max(0, falten - 2) * 0.03, 0, 1) });
    };
    api.frage('<b>Unterdachbahn</b><br>Die Sparren liegen frei, die Rolle ist oben.', [{ id: 's', name: 'Wo beginnt die erste Bahn?', opt: [['unten', 'An der Traufe, dann nach oben'], ['oben', 'Am First, dann nach unten']] }], (a) => { start = a.s; api.info('Die Rolle am Griff nach rechts ziehen und dabei lenken. Die nächste Bahn muss die gedruckte Linie der alten erreichen. Zu schnell gibt Falten.'); });
    return {
      stand: () => ({ i, x, y, Y: start ? Y0(i) : 0, BR, start, treib, spur }), schluss, ab(q) { da = q; }, auf() { da = null; Ton.rausch(0); },
      zug(q, d) {
        if (!start || i >= N) return; da = q; if (d[0] > 0) { const v = Math.min(d[0], 14); x += v; tempo = tempo * 0.8 + d[0] * 0.2; if (d[0] > 11) falten += 0.12; y += treib * v * 0.045; if (Math.random() < v * 0.006) treib = rnd(-1.1, 1.1); Ton.rausch(900, 0.03); } y = enge(y + d[1] * 0.5, -40, 40);
        const ueb = i ? 30 / Q + (start === 'unten' ? y - (bahn[i - 1].y[Math.min(bahn[i - 1].y.length - 1, Math.floor(x / 10))] || 0) : (bahn[i - 1].y[Math.min(bahn[i - 1].y.length - 1, Math.floor(x / 10))] || 0) - y) / Q : 99;
        while (spur.length <= x / 10) spur.push({ y, u: ueb });
        if (x >= 352) { bahn.push({ y: spur.map((s) => s.y), spur: spur.map((s) => s.u) }); Ton.klopf(); Ton.rausch(0); i++; x = 0; y = 0; spur = []; da = null; if (i >= N) setTimeout(schluss, 350); }
      },
      zeichne(c, dt, t, H) {
        sparren(c, H); if (!start) return; if (!da) Ton.rausch(0);
        const zieh = (l, k, bis) => { const yb = Y0(k), o = [], u = []; for (let a = 0; a * 10 <= bis && a < l.length; a++) { o.push([a * 10, yb + l[a]]); u.unshift([a * 10, yb + l[a] + BR]); } if (o.length < 2) return; flaeche(c, [...o, ...u], k % 2 ? '#7d93a3' : '#8ba1b0'); const r = start === 'unten' ? 10 * Q : BR - 10 * Q; linie(c, o.map(([a, b]) => [a, b + r]), '#f4f7f9', 1.5, [9, 6]); linie(c, o, 'rgba(20,30,40,.4)', 1.5); linie(c, u, 'rgba(20,30,40,.5)', 2); };
        bahn.forEach((b, k) => zieh(b.y, k, 400)); if (i < N) { zieh(spur.map((s) => s.y), i, x); const yb = Y0(i) + y; kasten(c, x - 4, yb - 3, 30, BR + 6, verlauf(c, x - 4, 0, x + 26, 0, '#b9c9d3', '#6e8493', '#4e626f'), 6); kreis(c, x + 11, yb + BR / 2, 14, F.gelb); text(c, '→', x + 11, yb + BR / 2, 18, F.nacht, 'center', 1); }
        text(c, `Bahn ${Math.min(i + 1, N)} von ${N}`, 340, 16, 15, F.hell, 'right', 1);
      },
    };
  };

  // ---------- Ziegelkette ----------
  SPIELE.kette = (p, api) => {
    const N = p.n || 12; let h = [180, 300], l = [], raus = 0, next = 0.8, gut = 0, bruch = 0, st = staub(), stapel = 0, laeuft = true;
    api.info('Unten wirft dein Kollege die Ziegel herauf. Fang sie am höchsten Punkt, dort stehen sie fast still. Im Flug gegriffen gibt es Scherben.'); api.knoepfe([]);
    const schluss = () => { laeuft = false; const v = N - gut, m = []; if (v > N * 0.3) m.push({ id: 'scherben', wert: `${v} von ${N} Ziegeln kaputt` }); api.fertig({ werte: [['Gefangen', `${gut} von ${N}`]], m, g: gut / N }); };
    return {
      stand: () => ({ h, l: l.map((z) => ({ x: z.x, y: z.y, vy: z.vy })), gut, bruch }), schluss,
      ab(q) { h = q; }, zug(q) { h = q; },
      zeichne(c, dt, t, H) {
        himmel(c, H); wolke(c, 220, 70, 0.8); for (let i = 0; i < 5; i++) kasten(c, i * 84 - 20, 0, 12, H, 'rgba(120,90,50,.55)'); kasten(c, -200, H - 44, 760, 50, '#6f9457');
        const kx = 180 + Math.sin(raus * 2.4) * 90; kreis(c, kx, H - 74, 13, F.haut); c.beginPath(); c.arc(kx, H - 77, 14, Math.PI, 0); c.fillStyle = F.gelb; c.fill(); kasten(c, kx - 15, H - 61, 30, 34, '#38618c', 6);
        next -= dt; if (laeuft && next < 0 && raus < N) { const hoch = rnd(0.5, 0.78) * H, vy = -Math.sqrt(2 * 430 * hoch), T = -vy / 430, zx = enge(kx + rnd(-120, 120), 40, 320); l.push({ x: kx, y: H - 90, vx: (zx - kx) / T, vy, a: 0, da: rnd(-2, 2) }); raus++; next = Math.max(0.75, 1.5 - raus * 0.06); Ton.ton(300, 0.12, 'triangle', 0.05, 0, 520); }
        for (let i = l.length - 1; i >= 0; i--) { const z = l[i]; z.vy += 430 * dt; z.x += z.vx * dt; z.y += z.vy * dt; z.a += z.da * dt; if (Math.hypot(z.x - h[0], z.y - h[1]) < 44) { l.splice(i, 1); if (Math.abs(z.vy) < 175) { gut++; stapel++; Ton.klopf(); ruck(12); } else { bruch++; st.neu(z.x, z.y, 12, F.ziegel); Ton.krach(); } continue; } if (z.y > H - 40) { l.splice(i, 1); bruch++; st.neu(z.x, H - 44, 12, F.ziegel); Ton.krach(); continue; } c.save(); c.translate(z.x, z.y); c.rotate(z.a); c.scale(1.12, 1.12); if (Math.abs(z.vy) < 175) { c.shadowColor = '#fff'; c.shadowBlur = 16; } ziegel(c, -19, -26, 38, 52); c.restore(); }
        for (let i = 0; i < stapel; i++) ziegel(c, 306, H - 60 - i * 9, 46, 9, i % 2 ? '#c75a35' : '#b04c2b'); st.mal(c, dt); hand(c, h[0] - 17, h[1] + 8, 0.95); hand(c, h[0] + 19, h[1] + 8, 0.95); text(c, `${gut} gefangen, ${N - raus} kommen noch`, 180, 20, 16, F.nacht, 'center', 1);
        if (laeuft && raus >= N && !l.length) schluss();
      },
    };
  };

  // ---------- Biberschwanz im halben Verband ----------
  /** p: { schiefer } gleiche Regel, Stoßfuge 3 bis 6 mm statt 2 bis 5 */
  SPIELE.biber = (p, api) => {
    const S = p.schiefer, von = S ? 3 : 2, bis = S ? 6 : 5, N = 7, B0 = 180, k = 0.4, f = S ? ['#5b6975', '#4d5a66', '#66747f'] : ['#c75a35', '#bb5130', '#cf6640'];
    let l = [], halb = null, x = 330, frei = 300, erg = [], greif = false, fein = false;
    const unten = []; { let a = 0; for (let i = 0; i < 6; i++) { const b = B0 + rnd(-3, 3); unten.push([a, b]); a += b + 3.5; } }
    const breite = () => B0 + rnd(-3, 3); let b = 0;
    const rechts = () => (l.length ? l[l.length - 1].x + l[l.length - 1].b : 0);
    const X = (mm) => 10 + (mm) * k * 1.0;
    const nimm = () => { b = halb === null ? 0 : (l.length === 0 && halb ? B0 / 2 : breite()); frei = 760; };
    const legen = () => { if (halb === null) return; const fug = frei - rechts(); if (l.length && fug > 40) { api.info('Der Stein hängt noch nicht neben dem letzten.'); Ton.nein(); return; } l.push({ x: frei, b, fug: l.length ? fug : 4 }); Ton.klopf(); ruck(10); if (rechts() > 5 * B0 - 100 || l.length >= N - 1) return schluss(); nimm(); };
    const schluss = () => {
      const fu = l.slice(1).map((z) => z.fug), eng = fu.filter((q) => q < von - 0.3).length, weit = fu.filter((q) => q > bis + 0.6).length, m = [];
      // Fuge über Fuge: jede Stoßfuge muss mindestens ein Viertel Stein neben der unteren liegen
      const nah = l.slice(1).filter((z) => unten.some(([a]) => Math.abs(z.x - a) < B0 * 0.22)).length;
      if (nah) m.push({ id: 'kreuzfuge', wert: `${nah} Fugen übereinander` }); if (eng) m.push({ id: 'fugeeng', wert: `${eng} Fugen unter ${von} mm` }); if (weit) m.push({ id: 'fugeweit', wert: `${weit} Fugen über ${bis} mm` });
      api.fertig({ werte: [['Fugen', fu.length ? `${zahl(Math.min(...fu))} bis ${zahl(Math.max(...fu))} mm` : 'keine']], m, g: enge(1 - (nah ? 0.5 : 0) - (eng + weit) * 0.13 - (l.length < 4 ? 0.5 : 0), 0, 1) });
    };
    api.frage(`<b>${S ? 'Schiefer, Rechteck-Doppeldeckung' : 'Biberschwanz, Doppeldeckung'}</b><br>Die untere Reihe hat links mit einem ganzen Stein begonnen.`, [{ id: 'h', name: 'Die neue Reihe beginnt mit', opt: [['1', 'einem halben Stein'], ['0', 'einem ganzen Stein']] }], (a) => { halb = a.h === '1'; nimm(); api.info(`Den Stein nach links schieben, bis die Fuge passt: ${von} bis ${bis} mm. Neben dem Nachbarn geht es fein. Dann festklopfen.`); api.knoepfe([['Festklopfen', legen, 'haupt']]); });
    return {
      stand: () => ({ frei, rechts: rechts(), n: l.length, halb, X0: X(frei), k }), schluss,
      ab() { greif = true; }, auf() { greif = false; },
      zug(q, d) { if (halb === null) return; const a = frei - rechts(); fein = l.length && a < 22; frei += d[0] * (fein ? 0.13 : 2.5); if (!l.length) frei = Math.max(0, frei); else frei = Math.max(rechts() + (fein || a < 60 ? 0 : 0), frei); frei = Math.min(frei, 800); if (l.length && frei - rechts() < 0.05 && Math.random() < 0.2) Ton.raste(); },
      zeichne(c, dt, t, H) {
        schalung(c, H); const h = 128, yU = H * 0.44, yO = H * 0.44 - 62; for (let y = 20; y < H; y += 62) kasten(c, -10, y, 380, 12, '#a87a45');
        unten.forEach(([a, w], i) => biber(c, X(a), yU, w * k, h, f[i % 3])); l.forEach((z, i) => biber(c, X(z.x), yO, z.b * k, h, f[(i + 1) % 3]));
        if (halb !== null) { c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 12; c.shadowOffsetY = 6; biber(c, X(frei), yO - 8, b * k, h, f[l.length % 3]); c.restore(); if (greif) hand(c, X(frei) + b * k / 2, yO + h, 0.8); }
        // Lupe auf die Fuge
        const LY = H - 82; kasten(c, 60, LY - 46, 240, 116, F.nacht, 12); if (l.length && halb !== null) { const fug = frei - rechts(), px = enge(fug * 9, 0, 104); kasten(c, 70, LY - 36, 60, 68, f[(l.length) % 3], 3); kasten(c, 130 + px, LY - 36, Math.max(0, 160 - px), 68, f[l.length % 3], 3); text(c, fug > 40 ? 'noch weit weg' : `Fuge ${zahl(fug)} mm`, 180, LY + 52, 18, F.gelb, 'center', 1); } else text(c, 'Erster Stein: ganz links anlegen', 180, LY + 8, 15, F.hell, 'center');
      },
    };
  };

  // ---------- Ziegel schneiden ----------
  SPIELE.flex = (p, api) => {
    const N = p.n || 2; let i = 0, l, weg = [], ab = [], an = false, sperr = false, st = staub(), nass = false, hitze = 0, erg = [], schnell = 0;
    const neu = () => { const a = rnd(90, 150), b = rnd(210, 275); l = i % 2 ? [[a, 60], [b, api.H - 120]] : [[b, 60], [a, api.H - 120]]; weg = []; sperr = true; };
    const xz = (y) => l[0][0] + (l[1][0] - l[0][0]) * (y - l[0][1]) / (l[1][1] - l[0][1]);
    const schluss = () => { const alle = erg.concat(weg.length ? [Math.max(...weg.map((q) => Math.abs(q[2])))] : []), f = alle.length >= N ? Math.max(...alle) * 0.4 : 99, m = []; if (f > 4) m.push({ id: 'schnittschief', wert: f > 50 ? 'nicht fertig' : `bis ${zahl(f)} mm neben der Linie` }); if (schnell > 6) m.push({ id: 'ziegelausbruch', wert: 'Kante ausgebrochen' }); if (!nass) m.push({ id: 'staub' }); Ton.rausch(0); api.fertig({ werte: [['Schnitt', f > 50 ? 'nicht fertig' : `höchstens ${zahl(f)} mm daneben`]], m, g: enge(1.05 - Math.min(f, 20) * 0.05 - (schnell > 6 ? 0.2 : 0) - (nass ? 0 : 0.1), 0, 1) }); };
    const kn = () => api.knoepfe([[nass ? 'Wasser läuft' : 'Wasser aufdrehen', () => { nass = !nass; Ton.klick(); kn(); }, nass ? 'an' : 'hell']]);
    api.info('Der Trennschneider folgt dem Finger. Von oben nach unten auf der Linie bleiben, nicht drängen. Danach neu ansetzen.'); kn(); neu();
    return {
      stand: () => ({ i, l, N, y: weg.length ? weg[weg.length - 1][1] : l[0][1] }), schluss,
      ab(q) { if (Math.abs(q[0] - xz(q[1])) > 60) return; an = true; sperr = false; Ton.rausch(2600, 0.05); }, auf() { an = false; Ton.rausch(0); },
      zug(q, d) {
        if (!an || sperr) return; const y = weg.length ? weg[weg.length - 1][1] : l[0][1]; if (q[1] <= y || q[1] > y + 60) return; const v = Math.min(q[1] - y, 6); if (q[1] - y > 5) schnell += 0.12; const ny = y + v; weg.push([q[0], ny, q[0] - xz(ny)]); st.neu(q[0], ny, nass ? 1 : 2, nass ? '#b9cdd8' : '#d99a7c', 0.8);
        if (ny >= l[1][1] - 2) { erg.push(Math.max(...weg.map((w) => Math.abs(w[2])))); ab.push(1); Ton.rausch(0); Ton.klopf(); an = false; i++; if (i >= N) { weg = []; schluss(); return; } neu(); }
      },
      zeichne(c, dt, t, H) {
        schalung(c, H); ziegel(c, 66, 44, 230, H - 148, i % 2 ? '#bb5130' : F.ziegel); if (nass) kasten(c, 66, 44, 230, H - 148, 'rgba(20,30,60,.14)');
        linie(c, l, F.kreide, 3); if (weg.length) linie(c, [[l[0][0], 44], ...weg], '#2a0d05', 5); st.mal(c, dt);
        const q = weg.length ? weg[weg.length - 1] : l[0]; c.save(); c.translate(q[0], q[1] - 6); c.rotate(an ? t * 40 : 0); kreis(c, 0, 0, 30, 'rgba(195,205,212,.85)'); for (let k = 0; k < 8; k++) { c.rotate(Math.PI / 4); kasten(c, 23, -2, 8, 4, '#66757f'); } c.restore(); kasten(c, q[0] - 8, q[1] - 72, 46, 62, F.gelb, 8); kasten(c, q[0] - 2, q[1] - 64, 34, 22, F.nacht, 5);
        text(c, `Ziegel ${Math.min(i + 1, N)} von ${N}`, 180, 22, 16, F.dunkel, 'center', 1);
      },
    };
  };

  // ---------- First setzen ----------
  SPIELE.first = (p, api) => {
    const wind = p.wind || wahl(['links', 'rechts']), N = 5, YS = 120; let seite = '', start = '', b = Array(4).fill(0).map(() => rnd(-22, 22)), phase = 0, l = [], x = 0, greif = -1;
    const X = (i) => 48 + i * 88, B = 82, UE = 18;
    const kn = () => (phase ? api.knoepfe([['Klammer setzen', legen, 'haupt']]) : api.knoepfe([['Firstlatte sitzt', () => { phase = 1; x = 0; kn(); api.info('Firststein auf den vorigen schieben, bis er die gelbe Marke deckt. Dann die Klammer setzen.'); }, 'haupt']]));
    const legen = () => { l.push(x); Ton.klopf(); Ton.klick(); ruck(12); x = 0; if (l.length >= N) schluss(); };
    const schluss = () => {
      const f = Math.max(...b.map(Math.abs)) * 0.5, u = l.map((v) => v - 60), knapp = u.filter((v) => v < -5).length, m = []; const gegen = start === wind;
      if (gegen) m.push({ id: 'firstwind', wert: `Wind meist von ${wind}, offene Seite auch` }); if (f > 5) m.push({ id: 'firstkrumm', wert: `bis ${zahl(f)} mm neben der Schnur` }); if (knapp || l.length < N) m.push({ id: 'firstknapp', wert: `${knapp || N - l.length} Steine zu wenig überdeckt` });
      api.fertig({ werte: [['First', `höchstens ${zahl(f)} mm neben der Schnur`]], m, g: enge(1.05 - f * 0.05 - (gegen ? 0.4 : 0) - knapp * 0.12 - (l.length < N ? 0.4 : 0), 0, 1) });
    };
    api.frage(`<b>Trockenfirst</b><br>Das schlechte Wetter kommt hier von ${wind}.`, [{ id: 's', name: 'Wo legst du den ersten Firststein?', opt: [['links', 'Am linken Giebel, dann nach rechts'], ['rechts', 'Am rechten Giebel, dann nach links']] }], (a) => { start = a.s; seite = a.s === 'links' ? 'rechts' : 'links'; api.info('Die Halter der Firstlatte hinauf- oder hinunterziehen, bis die Latte genau an der Schnur liegt.'); kn(); });
    return {
      stand: () => ({ b, phase, x, wind, X: [0, 1, 2, 3].map(X), YS, n: l.length }), schluss,
      ab(q) { if (!phase) greif = b.reduce((g, _, i) => (Math.abs(q[0] - X(i)) < Math.abs(q[0] - X(g)) ? i : g), 0); }, auf() { greif = -1; },
      zug(q, d) { if (!phase && greif >= 0) { b[greif] = enge(b[greif] + d[1] * 0.3, -30, 30); if (Math.random() < 0.1) Ton.raste(); } else if (phase) x = enge(x + (seite === 'rechts' ? -d[0] : d[0]) * 0.5, 0, 74); },
      zeichne(c, dt, t, H) {
        himmel(c, H); wolke(c, 60 + (t * 8 * (wind === 'links' ? 1 : -1)) % 200, 50, 0.8); for (let r = 0; r < 9; r++) for (let k = -1; k < 8; k++) ziegel(c, k * 52 + (r % 2) * 0, YS + 74 + r * 46, 51, 52, (r + k) % 3 ? F.ziegel : '#bb5130');
        kasten(c, -20, YS + 60, 400, 16, '#7d5526');
        if (!phase) { b.forEach((v, i) => { kasten(c, X(i) - 4, YS + 30, 8, 60, F.zinkD); kreis(c, X(i), YS + v + 66, 15, greif === i ? F.hell : F.gelb); }); linie(c, [[-10, YS + b[0] + 16], ...b.map((v, i) => [X(i), YS + v + 16]), [370, YS + b[3] + 16]], F.holz, 26); linie(c, [[-10, YS], [370, YS]], F.rot, 2.5); text(c, 'Richtschnur', 180, YS - 14, 14, F.nacht, 'center', 1); if (greif >= 0) { kasten(c, 130, YS + 104, 100, 32, F.nacht, 7); text(c, `${zahl(Math.abs(b[greif]) * 0.5)} mm ${b[greif] < 0 ? 'zu hoch' : 'zu tief'}`, 180, YS + 121, 14, F.gelb, 'center', 1); } } else {
          const sp = seite === 'rechts', geh = (k) => (sp ? k : 360 - k); const stein = (pos, f) => { const a = geh(pos), e = sp ? a : a - B; c.beginPath(); c.roundRect(e, YS - 26, B, 62, 14); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(60,14,0,.5)'; c.lineWidth = 2; c.stroke(); kasten(c, sp ? e + B - 24 : e + 21, YS - 24, 3, 58, F.gelb); };
          let pos = 0; const orte = l.map((v, i) => { pos = i ? pos + B - UE - (v - 60) : 60 - v; return pos; }); orte.forEach((o, i) => stein(o, i % 2 ? '#b04c2b' : '#c75a35')); if (l.length < N) stein(l.length ? pos + B - UE + 60 - x : 60 - x, '#d9714b'); }
        flaeche(c, wind === 'links' ? [[14, 22], [40, 10], [40, 34]] : [[346, 22], [320, 10], [320, 34]], F.hell); text(c, `Wetterseite ${wind}`, wind === 'links' ? 48 : 312, 22, 14, F.nacht, wind === 'links' ? 'left' : 'right', 1);
      },
    };
  };

  // ---------- Sturmklammern ----------
  SPIELE.klammern = (p, api) => {
    const NX = 8, NY = 9, jede = p.jede || wahl([2, 3]), kam = { x: ri(3, 4), y: ri(3, 5) }, an = {}; let modus = null;
    const pflicht = (x, y) => x === 0 || x === NX - 1 || y === 0 || y === NY - 1 || (Math.abs(x - kam.x) <= 1 && Math.abs(y - kam.y) <= 1), KA = (x, y) => x === kam.x && y === kam.y;
    const schluss = () => {
      let rand = 0, feld = 0, soll = 0; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { if (KA(x, y)) continue; if (pflicht(x, y)) { if (!an[`${x},${y}`]) rand++; } else soll++; if (!pflicht(x, y) && an[`${x},${y}`]) feld++; }
      // In der Fläche zählt jede Reihe: höchstens jede-1 Ziegel hintereinander ohne Klammer
      let luecke = 0; for (let y = 1; y < NY - 1; y++) { let r = 0; for (let x = 1; x < NX - 1; x++) { if (KA(x, y) || an[`${x},${y}`]) r = 0; else if (++r >= jede) { luecke++; r = 0; } } }
      const zuviel = feld - Math.ceil(soll / jede) - 4, m = []; if (rand) m.push({ id: 'klammerrand', wert: `${rand} Ziegel an Rand, First, Traufe oder Kamin frei` }); if (luecke > 1) m.push({ id: 'klammerfeld', wert: `${luecke} Lücken in der Fläche` });
      api.fertig({ werte: [['Klammern', `${Object.values(an).filter(Boolean).length} gesetzt${zuviel > 6 ? ', deutlich mehr als nötig' : ''}`]], m, g: enge(1 - rand * 0.05 - luecke * 0.06 - Math.max(0, zuviel) * 0.015, 0, 1) });
    };
    api.info(`Aus der Windsogberechnung: Ränder und Durchdringungen jeder Ziegel, in der Fläche jeder ${jede === 2 ? 'zweite' : 'dritte'}. Antippen oder drüberwischen.`); api.knoepfe([['Fertig geklammert', schluss, 'haupt']]);
    const G = () => { const b = 340 / NX, h = Math.min(50, (api.H - 40) / NY); return { b, h, x: 10, y: 28 }; }, tu = (q, neu) => { const g = G(), x = Math.floor((q[0] - g.x) / g.b), y = Math.floor((q[1] - g.y) / g.h); if (x < 0 || y < 0 || x >= NX || y >= NY || KA(x, y)) return; const k = `${x},${y}`; if (neu) modus = !an[k]; if (!!an[k] !== modus) { an[k] = modus; if (modus) Ton.klick(); else Ton.raste(); } };
    return {
      stand: () => ({ ...G(), NX, NY, jede, kam, an }), schluss, ab(q) { tu(q, true); }, zug(q) { tu(q); },
      zeichne(c, dt, t, H) { kasten(c, -200, 0, 760, H, F.himmel); const g = G(); kasten(c, 4, 10, 352, 20, '#8e3a1d', 8); for (let y = NY - 1; y >= 0; y--) for (let x = 0; x < NX; x++) { const X = g.x + x * g.b, Y = g.y + y * g.h; if (KA(x, y)) { kasten(c, X, Y, g.b, g.h, '#8d6a5c', 2); kasten(c, X + 9, Y + 9, g.b - 18, g.h - 18, F.nacht, 3); continue; } ziegel(c, X, Y, g.b - 1, g.h + 3, (x * 7 + y * 3) % 5 ? F.ziegel : '#bb5130'); if (an[`${x},${y}`]) { linie(c, [[X + 7, Y + g.h - 10], [X + 7, Y + g.h - 24], [X + 22, Y + g.h - 24]], F.nacht, 6); linie(c, [[X + 7, Y + g.h - 10], [X + 7, Y + g.h - 24], [X + 22, Y + g.h - 24]], '#eef5f8', 3.5); } } },
    };
  };
})();
