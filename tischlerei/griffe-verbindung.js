/* Handgriffe Verbindungen: stemmen, Schwalbenschwänze anreißen, bohren, fräsen, leimen, zwingen. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, zahl } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, anzeige, staub } = Hand.zeichen;
  const { brett } = Holz;
  const bank = Hand.bank;

  // ---------- Zapfenloch stemmen ----------
  /** p: { art, tiefe: mm bis zum Grund, zapfen: Länge des Zapfens in mm, durch: Loch geht durch, dicke } Querschnitt, 8 Eisenbreiten lang */
  SPIELE.stemmen = (p, api) => {
    const N = 8, STUFE = 11, st = staub(), t = Array(N).fill(0), los = Array(N).fill(0), seiteB = Array(N).fill(0);
    let kante = 0, daneben = 0, platz = 0, schlag = 0, wo = 3, unten = false, start = null, wisch = null, ausriss = 0, heb = 0;
    const X0 = 60, B = 30, PX = () => Math.min(6, (api.H - 215) / p.dicke), Y0 = 175;
    const T = () => (unten ? seiteB : t);
    const knoepfe = () => api.knoepfe([...(p.durch ? [['Holz wenden', () => { los.fill(0); unten = !unten; Ton.dumpf(); }, 'hell']] : []), ['Probieren, ob der Zapfen passt', () => { const f = p.durch ? t.map((v, i) => v + seiteB[i] >= p.dicke - 0.5) : t.map((v) => v >= p.zapfen); const n = f.filter((v) => !v).length; api.info(n ? `Der Zapfen steht auf. Es sitzt noch an ${n} von ${N} Stellen Holz.` : 'Der Zapfen geht bis zur Brüstung hinein.'); if (n) Ton.dumpf(); else Ton.klong(); }], ['Fertig', schluss, 'haupt']]);
    const schluss = () => {
      const m = [], flach = p.durch ? t.filter((v, i) => v + seiteB[i] < p.dicke - 0.5).length : t.filter((v) => v < p.zapfen).length, zutief = !p.durch && Math.max(...t) > p.dicke - 5;
      if (flach) m.push({ id: 'lochflach', wert: p.durch ? `an ${flach} Stellen nicht durch` : `${zahl(Math.min(...t), 0)} mm tief, der Zapfen ist ${p.zapfen} mm lang` });
      if (zutief) m.push({ id: 'lochdurch', wert: `${zahl(Math.max(...t), 0)} mm bei ${p.dicke} mm Holz` });
      if (kante > 1) m.push({ id: 'kanteged', wert: `${kante} Mal an der Kante gehebelt` });
      if (daneben) m.push({ id: 'lochweit', wert: `${daneben} Mal neben dem Riss` });
      if (ausriss) m.push({ id: 'lochausriss', wert: 'von einer Seite durchgeschlagen' });
      api.fertig({ werte: [['Zapfenloch', p.durch ? 'durchgestemmt' : `${zahl(Math.min(...t), 0)} mm tief`]], m, g: enge(1 - flach * 0.12 - (zutief ? 0.4 : 0) - Math.max(0, kante - 1) * 0.1 - daneben * 0.15 - (ausriss ? 0.35 : 0), 0, 1) });
    };
    const hau = (q) => {
      const i = Math.floor((q[0] - X0) / B);
      schlag = 0.12; wo = i;
      if (i < 0 || i >= N) { if (i >= -2 && i < N + 2) { daneben++; Ton.krach(); ruck(40); } return; }
      const l = T(), tief = STUFE * (0.4 + 0.6 * api.scharf);
      const nach = Math.max(i ? l[i - 1] : 0, i < N - 1 ? l[i + 1] : 0), grund = p.dicke - (unten ? t : seiteB)[i];
      if (l[i] >= grund) { Ton.dumpf(); return; }
      if (los[i] >= 1.8 || l[i] - nach > STUFE * 1.3) { platz = 0.7; Ton.dumpf(); return; }
      los[i] += 1; l[i] = Math.min(grund, l[i] + tief);
      Ton.klopf(); Ton.ton(900, 0.05, 'square', 0.03); ruck(14);
      if (p.durch && l[i] >= p.dicke) ausriss++;
    };
    const hebeln = (q) => {
      const i = Math.floor((q[0] - X0) / B);
      heb = 0.25;
      if (los.some((v) => v > 0)) { if ((i <= 0 || i >= N - 1) && Math.max(...los) > 0) { kante++; Ton.krach(); } else Ton.ton(260, 0.12, 'sawtooth', 0.05, 0, 420); for (let k = 0; k < N; k++) if (los[k]) st.neu(X0 + k * B + 12, Y0 + T()[k] * PX() * 0.5, 7, '#e6c794', 1.2); los.fill(0); ruck(20); }
    };
    api.info(`${p.was} Tippen schlägt das Eisen ein. Sitzen die Späne fest, nach oben wischen und aushebeln.`);
    knoepfe();
    return {
      stand: () => ({ t, seiteB, los, X0, B, Y0, unten, dicke: p.dicke }), schluss,
      ab(q) { start = q; wisch = 0; }, zug(q, d) { wisch += Math.abs(d[1]) + Math.abs(d[0]); },
      auf(q) { if (!start) return; if (wisch < 14) hau(start); else if (start[1] - q[1] > 25) hebeln(start); start = null; },
      zeichne(c, dt, tt, H) {
        bank(c, H);
        const px = PX(), h = p.dicke * px, l = T(), g = unten ? t : seiteB;
        brett(c, 20, Y0, 320, h, p.art || 'buche', 7);
        for (let i = 0; i < N; i++) {
          const x = X0 + i * B;
          kasten(c, x, Y0, B + 0.5, l[i] * px, '#3a2412');
          if (g[i]) kasten(c, x, Y0 + h - g[i] * px, B + 0.5, g[i] * px, '#3a2412');
          if (los[i]) for (let k = 0; k < los[i] * 2; k++) flaeche(c, [[x + 2, Y0 + l[i] * px - k * 7], [x + B - 2, Y0 + l[i] * px - 6 - k * 7], [x + B - 4, Y0 + l[i] * px - 12 - k * 7], [x + 4, Y0 + l[i] * px - 7 - k * 7]], '#e3c08a');
        }
        linie(c, [[X0, Y0 - 8], [X0, Y0 + h]], '#1c1c22', 1.6); linie(c, [[X0 + N * B, Y0 - 8], [X0 + N * B, Y0 + h]], '#1c1c22', 1.6);
        if (p.durch) { linie(c, [[X0, Y0 + h / 2], [X0 + N * B, Y0 + h / 2]], 'rgba(28,28,34,.55)', 1.4, [6, 6]); }
        else { linie(c, [[30, Y0 + p.zapfen * px], [330, Y0 + p.zapfen * px]], '#b8321a', 1.6, [7, 6]); text(c, `Zapfen ${p.zapfen} mm`, 30, Y0 + p.zapfen * px + 13, 13, '#7d2411', 'left', 1); }
        const x = X0 + enge(wo, -2, N + 1) * B, ein = l[enge(wo, 0, N - 1)] * px;
        schlag = Math.max(0, schlag - dt); heb = Math.max(0, heb - dt); platz = Math.max(0, platz - dt);
        c.save(); c.translate(x + B / 2, Y0 + (wo >= 0 && wo < N ? ein : 0)); c.rotate(heb * 1.6);
        flaeche(c, [[-B / 2 + 2, 0], [B / 2 - 2, 0], [B / 2 - 2, -76], [-B / 2 + 2, -76]], F.stahl); flaeche(c, [[-B / 2 + 2, 0], [B / 2 - 2, 0], [B / 2 - 2, -12], [-B / 2 + 2, -12]], F.stahlD);
        kasten(c, -11, -150, 22, 76, F.griff, 7); kasten(c, -12, -156, 24, 9, F.stahlD, 3); c.restore();
        c.save(); c.translate(x + B / 2 + 64, Y0 + ein - 170); c.rotate(schlag > 0 ? -0.05 : 0.45); kasten(c, -84, -20, 44, 52, '#9b6636', 6); kasten(c, -42, -2, 90, 14, '#c79258', 5); c.restore();
        if (platz > 0) { kasten(c, 70, 22, 220, 34, F.rot, 7); text(c, 'Das Eisen klemmt fest', 180, 40, 16, '#fff', 'center', 1); }
        st.mal(c, dt);
        if (p.durch) text(c, unten ? 'Rückseite liegt oben' : 'Vorderseite liegt oben', 180, Y0 + h + 18, 14, F.hell, 'center');
      },
    };
  };

  // ---------- Schwalbenschwänze anreißen ----------
  SPIELE.zinken = (p, api) => {
    let neig = 3.4, wahl = false, zieh = false; const N = p.n || 4, weg = Array(N * 2 + 1).fill(false), Y0 = 74, L = 296, X0 = 32;
    const h = () => Math.min(170, api.H * 0.36), Z = 20, S = (L - Z * 0.9 * (N + 1)) / N;
    // Zinken (Abfall am Schwalbenbrett) an geraden Stellen, Schwalben an ungeraden
    const grenzen = () => { const l = [X0]; let x = X0; for (let i = 0; i < N * 2 + 1; i++) { x += i % 2 ? S : Z * 0.9; l.push(x); } return l; };
    const schluss = () => {
      const m = [], hart = p.hart, soll = hart ? 8 : 6;
      if (neig < soll - 1.2) m.push({ id: 'schwalbsteil', wert: `1:${zahl(neig)}, bei ${hart ? 'Hartholz' : 'Weichholz'} 1:${soll}` });
      if (neig > soll + 1.8) m.push({ id: 'schwalbflach', wert: `1:${zahl(neig)}, bei ${hart ? 'Hartholz' : 'Weichholz'} 1:${soll}` });
      const f = weg.filter((v, i) => v !== (i % 2 === 0)).length;
      if (f) m.push({ id: 'falschweg', wert: `${f} Felder falsch gezeichnet` });
      api.fertig({ werte: [['Schräge', `1:${zahl(neig)}`]], m, g: enge(1 - Math.min(0.5, Math.max(0, Math.abs(neig - soll) - 0.8) * 0.15) - f * 0.12, 0, 1), neig });
    };
    const zeige = () => { api.info(wahl ? 'Kreuze alles an, was am Schwalbenbrett weggesägt wird.' : `Stell die Schmiege für ${p.holz} ein: am gelben Griff ziehen.`); api.knoepfe(wahl ? [['Schräge ändern', () => { wahl = false; zeige(); }], ['Fertig', schluss, 'haupt']] : [['Schräge übernehmen', () => { wahl = true; Ton.klong(); zeige(); }, 'haupt']]); };
    zeige();
    return {
      stand: () => ({ neig, wahl, g: grenzen(), y: Y0 + h() / 2, setze: (v) => { neig = v; } }), schluss,
      ab(q) { zieh = true; if (wahl) { const g = grenzen(), i = g.findIndex((x, k) => k < g.length - 1 && q[0] >= x && q[0] < g[k + 1]); if (i >= 0 && q[1] > Y0 - 20 && q[1] < Y0 + h() + 30) { weg[i] = !weg[i]; Ton.raste(); } } },
      zug(q, d) { if (!wahl && zieh) { neig = enge(neig + d[0] * 0.05, 2, 15); Ton.raste(); } }, auf() { zieh = false; },
      zeichne(c, dt, t, H) {
        bank(c, H);
        const hh = h(), g = grenzen(), ab = hh / neig / 2;
        brett(c, X0, Y0, L, hh + 90, p.art || 'buche', 4, true);
        linie(c, [[X0, Y0 + hh], [X0 + L, Y0 + hh]], '#1c1c22', 1.6);
        // Am Schwalbenbrett werden die Schwalben zur Kante hin breiter
        const ob = (k) => (k === 0 || k === g.length - 1 ? 0 : (k % 2 ? -1 : 1) * ab);
        for (let i = 0; i < g.length - 1; i++) if (weg[i]) { const a = [g[i] + ob(i), Y0], b = [g[i + 1] + ob(i + 1), Y0], u = [g[i + 1] - ob(i + 1), Y0 + hh], v = [g[i] - ob(i), Y0 + hh]; flaeche(c, [a, b, u, v], 'rgba(28,28,40,.3)'); linie(c, [a, u], '#1c1c22', 2.4); linie(c, [b, v], '#1c1c22', 2.4); }
        c.save(); c.beginPath(); c.rect(X0, Y0, L, hh); c.clip();
        g.forEach((x, k) => { if (k && k < g.length - 1) linie(c, [[x + ob(k), Y0], [x - ob(k), Y0 + hh]], '#1c1c22', 2); });
        c.restore();
        // Schmiege
        const y = Y0 + hh + 112, r = Math.atan(1 / neig);
        if (!wahl) { kasten(c, 50, y + 88, 260, 20, F.dunkel, 4); c.save(); c.translate(180, y + 92); c.rotate(r); kasten(c, -7, -100, 14, 100, F.stahl, 3); c.restore(); const gx = 180 + Math.sin(r) * 96, gy = y + 92 - Math.cos(r) * 96; linie(c, [[180, y + 90], [180, y - 8]], 'rgba(255,255,255,.4)', 1.5, [4, 5]); kreis(c, gx, gy, 15, F.gelb); linie(c, [[gx - 6, gy], [gx + 6, gy]], '#4a3a00', 3); kasten(c, 24, y + 22, 92, 38, F.nacht, 7); text(c, `1:${zahl(neig)}`, 70, y + 42, 20, F.hell, 'center', 1); }
      },
    };
  };

  // ---------- Bohren ----------
  /** p: { art, n, tiefe, dicke, was, topf } Tiefen in mm */
  SPIELE.bohren = (p, api) => {
    let i = 0, phase = p.topf ? 0 : 1, rand = 12, kx = 0, ky = 0, vx = 0, vy = 0, fx = 0, fy = 0, an = false, t = 0, sum = 0, n = 0, laut = false, aus = false; const erg = [], st = staub();
    const PX = () => Math.min(5, (api.H * 0.4) / p.dicke), MX = 180, MY = () => 78;
    const sag = () => api.info(phase ? `${p.was} Finger auf die Dose halten, dann bohrt es. Halte die Blase in der Mitte und lass bei der richtigen Tiefe los. Loch ${i + 1} von ${p.n}.` : 'Zieh den Topf auf den richtigen Abstand zur Türkante.');
    const neu = () => { t = 0; kx = rnd(-0.5, 0.5); ky = rnd(-0.5, 0.5); vx = vy = 0; sum = n = 0; sag(); };
    const knoepfe = () => api.knoepfe(phase ? [['Tiefe messen', () => { api.info(`Das Loch ist ${zahl(t)} mm tief.`); }], [i < p.n - 1 ? 'Nächstes Loch' : 'Fertig', () => { if (t < 1) return Ton.nein(); erg.push({ t, s: n ? sum / n : 9 }); i++; if (i >= p.n) { i--; schluss(); } else { neu(); Ton.klong(); } knoepfe(); }, 'haupt']] : [['Körnen', () => { phase = 1; Ton.klopf(); neu(); knoepfe(); }, 'haupt']]);
    const schluss = () => {
      if (aus) return; aus = true;
      while (erg.length < p.n) erg.push({ t: t || p.tiefe * 0.4, s: n ? sum / n : 6 });
      const m = [], schief = Math.max(...erg.map((e) => e.s)), durch = erg.filter((e) => e.t >= p.dicke - 0.5).length, flach = erg.filter((e) => e.t < p.tiefe - 1.5).length, tief = erg.filter((e) => e.t > p.tiefe + (p.topf ? 2 : 6)).length;
      if (schief > 3.4) m.push({ id: 'bohrschief', wert: `im Mittel ${zahl(schief)}° aus dem Winkel` });
      if (durch) m.push({ id: 'durchbohrt', wert: `${durch} Mal` }); else if (tief && p.topf) m.push({ id: 'durchbohrt', wert: `${zahl(Math.max(...erg.map((e) => e.t)))} mm tief bei ${p.dicke} mm` });
      if (flach) m.push({ id: 'bohrflach', wert: `${zahl(Math.min(...erg.map((e) => e.t)))} mm statt ${p.tiefe} mm` });
      if (p.topf && (rand < 3 || rand > 6)) m.push({ id: 'topfab', wert: `${zahl(rand)} mm von der Kante` });
      const g = enge(1 - Math.max(0, schief - 1.5) * 0.12 - (durch + flach) / p.n * 0.7 - (p.topf && (rand < 3 || rand > 6) ? 0.3 : 0), 0, 1);
      api.fertig({ werte: [[p.topf ? 'Topfbohrung' : 'Bohrungen', `${p.n} × ${zahl(erg.reduce((s, e) => s + e.t, 0) / p.n)} mm tief`], ...(p.topf ? [['Abstand zur Kante', `${zahl(rand)} mm`]] : [])], m, g });
    };
    sag(); knoepfe();
    return {
      stand: () => ({ i, t, kx, ky, phase, rand, MX, MY: MY(), tiefe: p.tiefe, setze: (r) => { rand = r; } }), schluss,
      ab(q) { an = phase > 0; fx = q[0] - MX; fy = q[1] - MY(); },
      zug(q, d) { if (!phase) { rand = enge(rand - d[0] * 0.08, 0.5, 20); Ton.raste(); } else { fx = q[0] - MX; fy = q[1] - MY(); } },
      auf() { an = false; if (laut) { Ton.rausch(0); laut = false; } },
      zeichne(c, dt, tt, H) {
        const my = MY(), px = PX();
        if (an && t < p.dicke + 3) {
          // Die Maschine will kippen, die Hand hält dagegen
          vx += (kx * 0.9 + rnd(-9, 9)) * dt; vy += (ky * 0.9 + rnd(-9, 9)) * dt;
          vx -= enge(fx / 12, -5, 5) * dt * 2.2; vy -= enge(fy / 12, -5, 5) * dt * 2.2; vx *= 0.97; vy *= 0.97;
          kx = enge(kx + vx * dt * 3.2, -12, 12); ky = enge(ky + vy * dt * 3.2, -12, 12);
          t += dt * (p.topf ? 3.6 : 9) * (0.4 + 0.6 * api.scharf); sum += Math.hypot(kx, ky) * dt; n += dt;
          Ton.rausch(900 + t * 12, 0.05); laut = true; if (Math.random() < 0.4) st.neu(180, H * 0.5, 1, '#ecd0a0', 0.7);
        }
        bank(c, H);
        // Dosenlibelle
        kreis(c, MX, my, 66, F.nacht); kreis(c, MX, my, 58, '#c5e86c'); c.strokeStyle = '#3c4b18'; c.lineWidth = 2; c.beginPath(); c.arc(MX, my, 17, 0, 7); c.stroke(); c.beginPath(); c.arc(MX, my, 38, 0, 7); c.stroke();
        if (phase) kreis(c, MX + enge(kx * 4.6, -44, 44), my + enge(ky * 4.6, -44, 44), 12, '#f8ffe0'); else text(c, 'Ausschnitt der Tür', 180, my, 13, '#33401a', 'center', 1);
        const y = H * 0.5, w = p.topf ? 260 : 180, x0 = p.topf ? 34 : 180 - w / 2;
        brett(c, x0, y, w, p.dicke * px, p.art || 'buche', 8);
        const cx = p.topf ? x0 + w - (rand + 17.5) * px * 0.95 : 180, bw = p.topf ? 35 * px * 0.95 : 16;
        kasten(c, cx - bw / 2, y, bw, Math.min(p.dicke, t) * px, '#3a2412');
        if (p.topf) { text(c, 'Türkante', x0 + w + 6, y + 12, 13, F.hell); linie(c, [[cx + bw / 2, y - 12], [x0 + w, y - 12]], F.gelb, 2); text(c, `${zahl(rand)} mm`, x0 + w - 4, y - 25, 15, F.gelb, 'right', 1); }
        text(c, `Holz ${p.dicke} mm`, x0 + 6, y + p.dicke * px + 15, 13.5, F.hell);
        c.save(); c.translate(cx, y + t * px); c.rotate(kx * Math.PI / 180);
        if (p.topf) { kasten(c, -bw / 2, -9, bw, 9, F.stahlD); kasten(c, -5, -60, 10, 52, F.stahl); } else { kasten(c, -7, -95, 14, 95, F.stahl); for (let k = 0; k < 7; k++) linie(c, [[-7, -8 - k * 13 + (an ? (tt * 160) % 13 : 0)], [7, -14 - k * 13 + (an ? (tt * 160) % 13 : 0)]], F.stahlD, 2.5); }
        c.restore();
        // Meterstab neben dem Bohrer: Eintauchtiefe
        const sx = p.topf ? 10 : 290; kasten(c, sx, y, 26, p.dicke * px, F.gelb); for (let k = 0; k <= p.dicke; k++) kasten(c, sx, y + k * px, k % 10 === 0 ? 18 : k % 5 === 0 ? 13 : 7, 1, '#2a2010');
        kasten(c, sx - 3, y + Math.min(p.dicke, t) * px - 1.5, 32, 3, F.rot);
        st.mal(c, dt);
      },
    };
  };

  // ---------- Oberfräse ----------
  /** p: { art, tiefe: mm, was, breit } */
  SPIELE.fraese = (p, api) => {
    let zu = null, x = null, dir = 0, brand = 0, aus = 0, gleich = 0, bruch = false, t = 0, vs = 0, vm = 0, ruckt = 0, laut = 0; const N = 40, tief = Array(N).fill(0), st = staub();
    const Y = () => api.H * 0.46;
    const knoepfe = () => api.knoepfe([...[3, 6, 12].map((v) => [`+${v} mm`, () => { zu = Math.min(p.tiefe, Math.max(...tief, 0) === Math.min(...tief) ? tief[0] + v : (zu || 0)); Ton.klick(); knoepfe(); }, 'hell']), [`Anschlag ${zu ? zahl(zu, 0) : 0} mm`, () => {}, 'anzeige'], ['Fertig', schluss, 'haupt']]);
    const schluss = () => {
      const m = [], mi = Math.min(...tief);
      if (bruch) m.push({ id: 'fraesbruch', wert: 'mehr als 8 mm in einem Zug' });
      if (gleich > 0.35) m.push({ id: 'gleichlauf', wert: 'mit der Drehrichtung geschoben' });
      if (mi < p.tiefe - 0.6) m.push({ id: 'nutflach', wert: `${zahl(mi, 0)} mm statt ${p.tiefe} mm` });
      if (brand > 1) m.push({ id: 'brand', wert: 'zu langsam geschoben' });
      if (aus > 1) m.push({ id: 'ausrisskante', wert: 'zu schnell geschoben' });
      api.fertig({ werte: [['Gefräst', `${zahl(mi, 0)} mm tief`]], m, g: enge(mi / p.tiefe - m.length * 0.2, 0, 1) });
    };
    api.info(`${p.was} Zieltiefe ${p.tiefe} mm. Du stehst unten vor dem Werkstück und siehst von oben drauf.`); knoepfe();
    return {
      stand: () => ({ tief, zu, Y: Y() }), schluss,
      ab(q) { x = q[0]; dir = 0; }, auf() { x = null; Ton.rausch(0); knoepfe(); },
      zug(q, d) {
        if (x === null) return;
        const von = x; x = enge(q[0], 0, 360); vs += Math.abs(x - von);
        if (!zu) return;
        const a = Math.floor((Math.min(von, x) - 20) / 320 * N), b = Math.ceil((Math.max(von, x) - 20) / 320 * N); let weg = 0;
        for (let i = Math.max(0, a); i <= Math.min(N - 1, b); i++) if (tief[i] < zu) { weg = Math.max(weg, zu - tief[i]); tief[i] = zu; }
        if (weg) { laut = 0.12; if (weg > 8 && !bruch) { bruch = true; Ton.krach(); ruck([50, 40, 120]); api.info('<b>Der Fräser ist abgebrochen.</b> Du spannst einen neuen ein.'); } if (x < von) { gleich += Math.abs(x - von) / 320; ruckt = 0.25; ruck(20); } st.neu(x, Y(), 2, '#ecd0a0', 1.1); }
      },
      zeichne(c, dt, tt, H) {
        t += dt; vm += (vs / Math.max(dt, 0.008) - vm) * Math.min(1, dt * 6); vs = 0; laut -= dt; ruckt = Math.max(0, ruckt - dt);
        if (laut > 0) { if (vm < 40) brand += dt; if (vm > 520) aus += dt * 4; Ton.rausch(enge(2400 - vm * 2, 900, 2400), 0.05); } else if (x !== null) { if (zu && laut > -0.8 && vm < 25) brand += dt * 0.6; Ton.rausch(2600, 0.025); }
        bank(c, H);
        const y = Y(), b = p.breit || 12;
        brett(c, 20, y - 150, 320, 200, p.art || 'buche', 3);
        for (let i = 0; i < N; i++) if (tief[i]) kasten(c, 20 + i * 8, y - b / 2, 8.4, b, `rgba(48,26,10,${0.35 + 0.6 * tief[i] / p.tiefe})`);
        if (brand > 0.7) kasten(c, 20, y - b / 2 - 3, 320, 3, `rgba(40,18,4,${Math.min(0.8, brand * 0.5)})`);
        if (!Math.max(...tief)) linie(c, [[20, y - b / 2], [340, y - b / 2]], '#1c1c22', 1.3, [6, 5]), linie(c, [[20, y + b / 2], [340, y + b / 2]], '#1c1c22', 1.3, [6, 5]);
        const X = (x === null ? 50 : x) + (ruckt ? rnd(-5, 5) : 0);
        kasten(c, X - 62, y + 50, 124, 13, F.stahlD, 3); linie(c, [[X - 34, y + 50], [X - 34, y]], F.stahlD, 5); linie(c, [[X + 34, y + 50], [X + 34, y]], F.stahlD, 5);
        c.globalAlpha = 0.62; kreis(c, X, y, 46, '#30363a'); c.globalAlpha = 1; kreis(c, X, y, 21, '#1b2022'); kasten(c, X - 82, y - 9, 34, 18, F.griff, 9); kasten(c, X + 48, y - 9, 34, 18, F.griff, 9);
        c.save(); c.translate(X, y); c.rotate(x === null ? 0 : t * 30); kasten(c, -b / 2, -2.5, b, 5, '#eef'); c.restore();
        // Drehrichtung: von oben im Uhrzeigersinn
        c.beginPath(); c.arc(X, y, 34, -2.6, -0.5); c.strokeStyle = F.gelb; c.lineWidth = 3.5; c.stroke(); const w = -0.5, px = X + Math.cos(w) * 34, py = y + Math.sin(w) * 34; flaeche(c, [[px + 9, py - 1], [px - 5, py - 5], [px + 1, py + 10]], F.gelb);
        st.mal(c, dt);
        const yq = H - 74, k = 3; text(c, 'Querschnitt', 24, yq - 14, 13.5, F.hell); brett(c, 110, yq - 34, 140, 20 * k, p.art || 'buche', 3, false, { stirn: true }); const ti = Math.min(...tief); kasten(c, 180 - b, yq - 34, b * 2, ti * k, '#3a2412'); linie(c, [[104, yq - 34 + p.tiefe * k], [256, yq - 34 + p.tiefe * k]], F.rot, 1.6, [5, 4]);
        text(c, `${zahl(ti, 0)} mm`, 264, yq - 6, 15, F.hell, 'left', 1);
      },
    };
  };

  // ---------- Leimen ----------
  const LEIM = [['d2', 'Weißleim D2', 'für trockene Innenräume'], ['d3', 'Weißleim D3', 'verträgt kurz Wasser'], ['d4', 'Leim D4', 'für Fenster und draußen'], ['kontakt', 'Kontaktkleber', 'bleibt elastisch, hält sofort']];
  /** p: { gut: [Leime], felder: [{ n, x, y, w, h, leim }] in 320 × 300, sek: offene Zeit im Spiel } */
  SPIELE.leim = (p, api) => {
    let sorte = null, zeit = 0, da = null, gesamt = p.sek || 34; const Z = 14;
    const f = p.felder.map((q) => { const nx = Math.max(1, Math.round(q.w / Z)), ny = Math.max(1, Math.round(q.h / Z)); return { ...q, nx, ny, m: new Float32Array(nx * ny) }; });
    const oy = () => (api.H - 300) / 2 + 20;
    const schluss = () => {
      sorte = sorte || p.gut[0];
      const m = [], soll = f.filter((q) => q.leim), alle = soll.flatMap((q) => [...q.m]), duenn = alle.filter((v) => v < 0.45).length / alle.length, dick = alle.filter((v) => v > 2.1).length / alle.length, falsch = f.filter((q) => !q.leim && [...q.m].reduce((a, b) => a + b, 0) / q.m.length > 0.3);
      if (!p.gut.includes(sorte)) m.push({ id: 'leimsorte', wert: LEIM.find((l) => l[0] === sorte)[1] });
      if (duenn > 0.2) m.push({ id: 'leimmager', wert: `${Math.round(duenn * 100)} % der Fuge fast trocken` });
      if (dick > 0.3) m.push({ id: 'leimvoll', wert: `${Math.round(dick * 100)} % viel zu dick` });
      falsch.forEach((q) => m.push({ id: 'leimfalsch', wert: q.n }));
      if (zeit > gesamt) m.push({ id: 'offenzeit', wert: 'nach mehr als zehn Minuten zusammengesteckt' });
      api.fertig({ werte: [['Leim', LEIM.find((l) => l[0] === sorte)[1]], ['Offene Zeit', `${zahl(zeit / gesamt * 10, 0)} von 10 Minuten`]], m, g: enge(1 - duenn * 1.2 - dick * 0.4 - falsch.length * 0.3 - (p.gut.includes(sorte) ? 0 : 0.4) - (zeit > gesamt ? 0.3 : 0), 0, 1), sorte });
    };
    const los = () => { api.info('Streich ein, was eingestrichen gehört. Die offene Zeit läuft, sobald der erste Leim drauf ist.'); api.knoepfe([['Zusammenstecken', schluss, 'haupt']]); };
    if (p.sorte) { sorte = p.sorte; los(); } else api.frage(p.frage || '', [{ id: 's', name: 'Welcher Leim?', opt: LEIM }], (a) => { sorte = a.s; los(); });
    const streich = (q, k) => {
      const x = q[0] - 20, y = q[1] - oy(); let tr = false;
      f.forEach((e) => { for (let j = 0; j < e.ny; j++) for (let i = 0; i < e.nx; i++) { const d = Math.hypot(e.x + (i + 0.5) * e.w / e.nx - x, e.y + (j + 0.5) * e.h / e.ny - y); if (d < 19) { e.m[j * e.nx + i] += k * (1 - d / 26); tr = true; } } });
      if (tr && !zeit) zeit = 0.01;
    };
    return {
      stand: () => ({ f, oy: oy(), zeit }), schluss,
      ab(q) { if (!sorte) return; da = q; streich(q, 0.3); }, zug(q, d) { if (!sorte) return; da = q; streich(q, Math.min(0.5, Math.hypot(...d) * 0.034)); if (Math.random() < 0.1) Ton.ton(180, 0.04, 'sine', 0.03); }, auf() { da = null; },
      zeichne(c, dt, t, H) {
        if (zeit && sorte) zeit += dt;
        bank(c, H);
        const o = oy();
        f.forEach((e, n) => {
          const x = 20 + e.x, y = o + e.y;
          brett(c, x, y, e.w, e.h, p.art || 'buche', n + 1, e.h > e.w, { stirn: e.stirn });
          for (let j = 0; j < e.ny; j++) for (let i = 0; i < e.nx; i++) { const v = e.m[j * e.nx + i]; if (v > 0.05) { c.fillStyle = v > 2.1 ? '#fffef4' : `rgba(250,246,220,${Math.min(0.9, 0.18 + v * 0.42)})`; const g = v > 2.1 ? 1.5 : 0; c.fillRect(x + i * e.w / e.nx - g, y + j * e.h / e.ny - g, e.w / e.nx + 0.5 + g * 2, e.h / e.ny + 0.5 + g * 2); } }
          c.strokeStyle = 'rgba(45,24,8,.6)'; c.lineWidth = 1.3; c.strokeRect(x, y, e.w, e.h);
          if (e.n) text(c, e.n, x + e.w / 2, e.unten ? y + e.h + 11 : y - 10, 13.5, F.hell, 'center', 1);
        });
        if (da) { kasten(c, da[0] - 9, da[1] - 6, 18, 12, '#fdf9e6', 5); c.save(); c.translate(da[0], da[1]); c.rotate(0.5); kasten(c, -8, -78, 16, 74, F.griff, 5); c.restore(); }
        kasten(c, 20, 12, 320, 12, F.nacht, 6); kasten(c, 20, 12, 320 * enge(1 - zeit / gesamt, 0, 1), 12, zeit > gesamt * 0.75 ? F.rot : F.gelb, 6); text(c, 'offene Zeit', 20, 36, 13, F.hell);
      },
    };
  };

  // ---------- Zwingen ----------
  /** p: { b, h: Rahmenmaß in mm, flach: Flächenverleimung, was } */
  SPIELE.zwingen = (p, api) => {
    const flach = !!p.flach, N = flach ? 5 : 4, k = Array(N).fill(0), oben = Array(N).fill(true), v0 = (Math.random() < 0.5 ? -1 : 1) * rnd(4, 8);
    let zul = false, wer = null, gemessen = null, alt = false, w = 0;
    const PL = flach ? null : [[64, 0], [296, 0], [64, 1], [296, 1]];
    const skew = () => (flach ? oben.reduce((s, o, i) => s + (o ? 1 : -1) * k[i], 0) * 0.028 : v0 + (k[0] + k[3] - k[1] - k[2]) * 0.09);
    const knoepfe = () => api.knoepfe([[zul ? 'Zulagen liegen' : 'Zulagen unterlegen', () => { zul = !zul; Ton.klopf(); knoepfe(); }, zul ? 'an' : 'hell'], [flach ? 'Lineal quer auflegen' : 'Diagonalen messen', () => { gemessen = skew(); alt = false; Ton.raste(); }], ['Trocknen lassen', schluss, 'haupt']]);
    const schluss = () => {
      const m = [], s = Math.abs(skew()), lose = k.filter((v) => v < 38).length, fest = k.filter((v) => v > 88).length;
      if (s > (flach ? 0.8 : 1.6)) m.push(flach ? { id: 'hohl', wert: `${zahl(s)} mm hohl` } : { id: 'schief', wert: `${zahl(s)} mm Unterschied in den Diagonalen` });
      if (lose) m.push({ id: 'fuge', wert: `${lose} von ${N} Zwingen kaum angezogen` });
      if (fest > 1) m.push({ id: 'verhungert', wert: `${fest} Zwingen mit voller Kraft` });
      if (!zul) m.push({ id: 'druck', wert: 'ohne Zulagen gespannt' });
      api.fertig({ werte: [flach ? ['Fläche', `${zahl(s)} mm hohl`] : ['Diagonalen', `${zahl(s)} mm Unterschied`]], m, g: enge(1 - Math.max(0, s - (flach ? 0.4 : 0.8)) * 0.16 - lose * 0.2 - Math.max(0, fest - 1) * 0.12 - (zul ? 0 : 0.12), 0, 1), schief: skew() });
    };
    const orte = () => (flach ? Array(N).fill(0).map((_, i) => [50 + i * 65, api.H * 0.45]) : PL.map(([x, u]) => [x, api.H * 0.17 + u * api.H * 0.56]));
    api.info(flach ? `${p.was || ''} Tippe eine Zwinge an, dann wechselt sie zwischen oben und unten. Hoch und runter ziehen dreht zu und auf.` : `${p.was || ''} Zieh an den Griffen nach oben zum Anziehen, nach unten zum Lösen.`); knoepfe();
    return {
      stand: () => ({ k, oben, skew: skew(), orte: orte(), zul }), schluss,
      ab(q) { w = 0; wer = null; let n = 99; orte().forEach(([x, y], i) => { const d = Math.hypot(q[0] - x, (q[1] - y) * (flach ? 0.4 : 1)); if (d < n && d < 70) { n = d; wer = i; } }); },
      zug(q, d) { if (wer === null) return; w += Math.abs(d[1]) + Math.abs(d[0]); if (w < 7) return; const vor = Math.floor(k[wer] / 6); k[wer] = enge(k[wer] - d[1] * 0.42, 0, 100); if (Math.floor(k[wer] / 6) !== vor) Ton.ton(200 + k[wer] * 4, 0.04, 'triangle', 0.05); alt = true; },
      auf() { if (flach && wer !== null && w < 7) { oben[wer] = !oben[wer]; Ton.klopf(); alt = true; } wer = null; },
      zeichne(c, dt, t, H) {
        bank(c, H);
        const o = orte();
        if (flach) {
          const y = H * 0.45, bg = skew() * 4;
          // Fläche von der Stirnseite, stark übertrieben gewölbt
          for (let i = 0; i < 6; i++) { const x = 14 + i * 55.4, u = (i - 2.5) / 2.5, yy = y + bg * (1 - u * u) * -1; c.save(); c.translate(x + 27, yy); c.rotate(bg * u * 0.012); brett(c, -27.500, -19, 55, 38, p.art || 'buche', i + 1, false, { stirn: true }); c.strokeStyle = 'rgba(45,24,8,.6)'; c.lineWidth = 1.3; c.strokeRect(-27.500, -19, 55, 38); const s = Math.max(0, 40 - k[Math.min(4, i)]) * 0.07; if (i && s > 0.3) kasten(c, -27.500 - s / 2, -19, s, 38, '#1b0f06'); c.restore(); }
          if (zul) { kasten(c, 4, y - 26, 10, 52, '#8b5a30', 2); kasten(c, 347, y - 26, 10, 52, '#8b5a30', 2); }
          o.forEach(([x], i) => { const s = oben[i] ? -1 : 1, yy = y + s * (62 + i % 2 * 0); linie(c, [[x, y + s * 24], [x, yy + s * 20]], F.stahl, 9); kasten(c, x - 20, y + s * 30 - 8, 40, 15, i === wer ? F.gelb : '#33393c', 4); kasten(c, x - 10, yy + (s > 0 ? 8 : -58), 20, 50, F.griff, 8); text(c, `${Math.round(k[i])}`, x, yy + s * 76, 16, F.hell, 'center', 1); });
          text(c, 'oben', 340, H * 0.45 - 170, 13, F.leise, 'right'); text(c, 'unten', 340, H * 0.45 + 170, 13, F.leise, 'right');
        } else {
          const x0 = 64, x1 = 296, y0 = o[0][1], y1 = o[2][1], s = skew() * 1.5, b = 26, P = (x, y) => [x + s * (0.5 - (y - y0) / (y1 - y0)) * 2, y];
          c.save(); c.transform(1, 0, -s * 2 / (y1 - y0), 1, s + s * 2 / (y1 - y0) * y0, 0);
          const lk = (i) => Math.max(0, 42 - k[i]) * 0.16;
          brett(c, x0, y0, b, y1 - y0, p.art || 'buche', 1, true); brett(c, x1 - b, y0, b, y1 - y0, p.art || 'buche', 2, true);
          [[y0, 0, 1, 3], [y1 - b, 2, 3, 4]].forEach(([y, l, r, sa]) => { brett(c, x0 + b + lk(l), y, x1 - x0 - 2 * b - lk(l) - lk(r), b, p.art || 'buche', sa); if (k[l] > 45) for (let q = 0; q < 3; q++) kreis(c, x0 + b, y + 5 + q * 8, 1.6 + k[l] / 60, F.leim); if (k[r] > 45) for (let q = 0; q < 3; q++) kreis(c, x1 - b, y + 5 + q * 8, 1.6 + k[r] / 60, F.leim); });
          c.restore();
          if (gemessen !== null && !alt) { linie(c, [P(x0, y0), P(x1, y1)], F.gelb, 2.5); linie(c, [P(x1, y0), P(x0, y1)], F.blau, 2.5); }
          [0, 2].forEach((i) => { const y = o[i][1] + 13; linie(c, [[22, y - (i ? -26 : 26)], [338, y - (i ? -26 : 26)]], F.stahlD, 7); });
          o.forEach(([x, y], i) => { const l = i % 2 === 0, X = l ? 34 : 326, Y = y + 13; if (zul) kasten(c, l ? 52 : 296, Y - 15, 12, 30, '#8b5a30', 2); kasten(c, X - 9, Y - 34, 18, 60, '#33393c', 4); kasten(c, l ? X + 6 : X - 18, Y - 5, 12, 10, F.stahl); kasten(c, l ? X - 34 : X + 6, Y - 11, 28, 22, i === wer ? F.gelb : F.griff, 7); text(c, `${Math.round(k[i])}`, l ? 22 : 338, Y + 42, 16, F.hell, 'center', 1); });
        }
        if (gemessen !== null) { const e = (p.b && p.h) ? Math.hypot(p.b, p.h) : 0; kasten(c, 66, H * 0.36 + (flach ? 160 : 14), 228, 44, alt ? 'rgba(23,51,44,.6)' : F.nacht, 7); text(c, flach ? `${zahl(Math.abs(gemessen))} mm Luft ${gemessen > 0.05 ? 'unten' : gemessen < -0.05 ? 'oben' : ''}` : `${zahl(e + gemessen / 2, 0)} und ${zahl(e - gemessen / 2, 0)} mm`, 180, H * 0.36 + (flach ? 175 : 29), 17, alt ? F.leise : F.hell, 'center', 1); text(c, alt ? 'gilt nicht mehr, nachgezogen' : `Unterschied ${zahl(Math.abs(gemessen))} mm`, 180, H * 0.36 + (flach ? 193 : 47), 12.5, F.leise, 'center'); }
      },
    };
  };
})();
