/* Handgriffe für Schiefer, Flachdach und Blech: Schiefer zurichten, nageln, Schweißbahn, Nahtprüfung, Schichten, Falz, Rinne, Löten, Plane, Handschlag. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, wahl, misch, zahl } = Hand;
  const { F, text, kasten, pfad, linie, kreis, flaeche, verlauf, anzeige, staub } = Hand.zeichen;
  const { himmel, schalung, ziegel, wolke, hand } = Hand.bild;

  // ---------- Schiefer zurichten ----------
  SPIELE.hauen = (p, api) => {
    const NX = 30, NY = 34, B = 8.6, X0 = 50, Y0 = 50, da = Array(NX * NY).fill(1); let st = staub(), bruch = 0, phase = 0, loch = [], hieb = 0, hp = [0, 0], zeig = 0;
    // Hiebkante: Bogen, links davon bleibt der Stein
    const kante = (y) => 172 + Math.sin((y - Y0) / (NY * B) * Math.PI) * 44 + (y - Y0) * 0.09, g = (x, y) => (x < 0 || y < 0 || x >= NX || y >= NY ? 0 : da[y * NX + x]);
    const LZ = [[82, 74], [120, 70], [150, 78]];
    const rest = () => { let zu = 0, tief = 0; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const px = X0 + (x + 0.5) * B, k = kante(Y0 + y * B); if (px > k + 10 && g(x, y)) zu++; if (px < k - 9 && !g(x, y)) tief++; } return { zu, tief }; };
    const schluss = () => { const r = rest(), gut = loch.filter((l) => l.ok).length, falsch = loch.length - gut, m = []; if (r.zu > 14 || r.tief > 10) m.push({ id: 'schieferform', wert: r.tief > 10 ? 'zu weit hineingehauen' : 'Rand steht noch vor' }); if (bruch) m.push({ id: 'schieferbruch', wert: `${bruch} Risse durch zu große Stücke` }); if (gut < 2 || falsch) m.push({ id: 'nagelloch', wert: falsch ? `${falsch} Löcher im sichtbaren Teil` : `nur ${gut} Löcher` }); api.fertig({ werte: [['Schiefer', bruch ? 'mit Riss' : 'heil'], ['Nagellöcher', String(gut)]], m, g: enge(1.03 - r.zu * 0.006 - r.tief * 0.008 - bruch * 0.22 - (gut < 2 ? 0.2 : 0) - falsch * 0.15, 0, 1) }); };
    const kn = () => api.knoepfe(phase ? [['Stein ist fertig', schluss, 'haupt']] : [['Weiter zu den Nagellöchern', () => { phase = 1; kn(); api.info('Jetzt zwei oder drei Nagellöcher schlagen. Sie müssen dort sitzen, wo später der nächste Stein darüberliegt.'); }, 'haupt']]);
    api.info('An der Kreidelinie entlang Stück für Stück abschlagen, vom Rand her und in kleinen Schritten. Wer mitten hinein haut, sprengt den Stein.'); kn();
    return {
      stand: () => ({ kante: Array.from({ length: 12 }, (_, i) => [kante(Y0 + i * 25), Y0 + i * 25]), LZ, phase, bruch, ...rest() }), schluss,
      ab(q) {
        hp = q; hieb = 1; Ton.ton(900, 0.06, 'square', 0.06, 0, 500); ruck(10);
        if (phase) { if (loch.length < 5 && g(Math.floor((q[0] - X0) / B), Math.floor((q[1] - Y0) / B))) loch.push({ x: q[0], y: q[1], ok: q[1] < Y0 + 100 && q[1] > Y0 + 8 && q[0] > X0 + 12 && q[0] < kante(q[1]) - 12 }); return; }
        const R = 19, cx = (q[0] - X0) / B, cy = (q[1] - Y0) / B; let weg = 0, frei = false; const l = [];
        for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) if (g(x, y)) { const e = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) * B; if (e < R) { l.push(y * NX + x); if (!g(x + 1, y) || !g(x, y + 1) || !g(x, y - 1) || !g(x - 1, y)) frei = true; } }
        if (!l.length) return; if (!frei) { bruch++; Ton.krach(); zeig = 1; return; }
        // alles rechts vom Hieb auf gleicher Höhe bricht mit weg
        for (let y = Math.max(0, Math.floor(cy - R / B * 0.7)); y <= Math.min(NY - 1, cy + R / B * 0.7); y++) for (let x = 0; x < NX; x++) if (g(x, y) && x + 0.5 > cx + 0.6) { l.push(y * NX + x); }
        new Set(l).forEach((i) => { if (da[i]) { const x = i % NX; if (x + 0.5 > cx - 0.7) { da[i] = 0; weg++; } } }); if (weg > 130) { bruch++; Ton.krach(); zeig = 1; } st.neu(q[0] + 10, q[1], 8, '#7a8894');
      },
      zeichne(c, dt, t, H) {
        kasten(c, -200, 0, 760, H, '#59483a'); kasten(c, -200, H - 60, 760, 60, '#46372b'); for (let y = 0; y < NY; y++) { let a = -1; for (let x = 0; x <= NX; x++) { if (g(x, y) && a < 0) a = x; if (!g(x, y) && a >= 0) { kasten(c, X0 + a * B, Y0 + y * B, (x - a) * B + 0.4, B + 0.4, y % 5 ? '#5b6975' : '#566470'); a = -1; } } }
        const l = []; for (let y = 0; y <= NY * B; y += 8) l.push([kante(Y0 + y), Y0 + y]); if (!phase) linie(c, l, '#f4f7f9', 2.5, [8, 6]); if (phase) { linie(c, [[X0, Y0 + 104], [kante(Y0 + 104), Y0 + 104]], 'rgba(255,255,255,.5)', 1.5, [5, 5]); text(c, 'ab hier bleibt der Stein sichtbar', X0 + 6, Y0 + 118, 12.5, '#dfe7ec'); }
        loch.forEach((o) => { kreis(c, o.x, o.y, 5, '#2b1d16'); }); for (let i = 0; i < bruch && i < 4; i++) linie(c, [[70 + i * 30, 110 + i * 40], [120 + i * 14, 180 + i * 30], [110 + i * 30, 260]], '#1d252c', 2.5); st.mal(c, dt); hieb = Math.max(0, hieb - dt * 5); if (hieb) { c.save(); c.translate(hp[0], hp[1]); c.rotate(-0.8 + (1 - hieb) * 0.8); kasten(c, -4, -8, 60, 9, F.zink, 2); kasten(c, 30, -4, 10, 74, '#8d4d25', 3); c.restore(); }
      },
    };
  };

  // ---------- Nageln ----------
  /** p: { auf: 'schiefer' | 'bahn' | 'brett' } */
  SPIELE.nageln = (p, api) => {
    const N = 6, auf = p.auf || 'schiefer', t0 = Array(N).fill(0).map(() => 0), tief = auf === 'schiefer' ? 1.05 : 1.12; let i = 0, hub = 0, haelt = false, schlag = 0;
    api.info(auf === 'schiefer' ? 'Gedrückt halten hebt den Hammer, loslassen schlägt zu. Der Kopf soll gerade aufliegen: Steht er vor, sticht er den Stein darüber durch. Zu fest, und der Schiefer springt.' : 'Gedrückt halten hebt den Hammer, loslassen schlägt zu. Der Kopf soll bündig aufliegen und die Bahn nicht durchstanzen.');
    const kn = () => api.knoepfe([['Nächster Nagel', () => { i++; Ton.raste(); if (i >= N) schluss(); else kn(); }, 'haupt']]);
    const schluss = () => { const zu = t0.filter((x) => x > tief).length, vor = t0.filter((x) => x < 0.93).length, m = []; if (zu) m.push({ id: auf === 'schiefer' ? 'nagelfest' : 'nageldurch', wert: `${zu} von ${N} Nägeln` }); if (vor) m.push({ id: 'nagelvor', wert: `${vor} von ${N} Nägeln` }); api.fertig({ werte: [['Nägel', `${N - zu - vor} von ${N} sitzen`]], m, g: enge((N - zu * 1.1 - vor) / N, 0, 1) }); };
    kn();
    return {
      stand: () => ({ i, t: t0, hub, N }), schluss, ab() { haelt = true; hub = 0; }, auf() { if (!haelt || i >= N) return; haelt = false; const k = hub; schlag = 1; hub = 0; if (k < 0.05) return; t0[i] = Math.min(1.4, t0[i] + k * 0.42 * (t0[i] > 0.7 ? 0.8 : 1)); (t0[i] > tief ? Ton.krach : t0[i] > 0.93 ? Ton.dumpf : Ton.klopf)(); ruck(10 + k * 25); },
      zeichne(c, dt, t, H) {
        const Y = H * 0.6, f = auf === 'schiefer' ? F.schiefer : F.bitumen; himmel(c, H); kasten(c, -200, Y, 760, H, F.holz); for (let k = 0; k < 9; k++) linie(c, [[-20, Y + 40 + k * 26], [380, Y + 34 + k * 27]], 'rgba(120,76,30,.25)', 2); kasten(c, -200, Y - 16, 760, 17, f); if (auf === 'schiefer') kasten(c, -200, Y - 16, 760, 3, '#7f8e9a');
        if (haelt) hub = Math.min(1, hub + dt * 1.15); schlag = Math.max(0, schlag - dt * 5);
        for (let k = 0; k < N; k++) { const x = 40 + k * 56, v = t0[k], y = Y - 16 - (1 - Math.min(v, 1)) * 74 + Math.max(0, v - 1) * 22; kasten(c, x - 2.5, y, 5, Y - y + 60, k === i ? '#e8eef1' : '#c3ccd1'); kasten(c, x - 11, y - 5, 22, 6, k === i ? F.gelb : '#d8dfe3', 2); if (v > tief) { linie(c, [[x - 26, Y - 2], [x - 6, Y - 14], [x + 22, Y - 3]], auf === 'schiefer' ? '#121a20' : '#e4502e', 2.5); } if (k < i) text(c, '·', x, Y + 40, 22, F.dunkel, 'center'); }
        if (i < N) { const x = 40 + i * 56, v = t0[i], y = Y - 22 - (1 - Math.min(v, 1)) * 74; c.save(); c.translate(x + 4, y - (haelt ? hub * 90 : schlag * 8)); kasten(c, -19, -34, 38, 34, F.zinkD, 5); kasten(c, 14, -25, 130, 13, '#9a5a2c', 5); c.restore(); kasten(c, 40, 26, 280, 20, F.nacht, 10); kasten(c, 44, 30, 272 * hub, 12, hub > 0.75 ? F.rot : F.gelb, 6); text(c, 'Schwung', 180, 60, 14, F.nacht, 'center', 1); }
      },
    };
  };

  // ---------- Schweißbahn ----------
  SPIELE.schweissen = (p, api) => {
    const N = 34, L = 1150, seg = Array(N).fill(null).map(() => ({ h: 0, u: 0, n: 0 })), kalt = p.temp !== undefined && p.temp < 5 ? 0.8 : 1; let y = 0, hz = 0.2, x = 10, drift = rnd(-1, 1), finger = null, boe = 0, bt = rnd(2, 4), v = 0, fertig = false, ziel = 0;
    // hz: Hitze am Bahnwickel. 0,45 bis 0,8 gibt einen schönen Wulst. x: Überdeckung in cm, 8 bis 12.
    const schluss = () => { fertig = true; Ton.rausch(0); const g = seg.filter((s) => s.n), k = N - g.length + g.filter((s) => s.h < 0.42).length, b = g.filter((s) => s.h > 0.86).length, ue = g.length ? Math.min(...g.map((s) => s.u)) : 0, m = []; if (k > 2) m.push({ id: 'nahtkalt', wert: `${Math.round(k / N * 100)} % der Naht ohne Wulst` }); if (b > 2) m.push({ id: 'verbrannt', wert: `${Math.round(b / N * 100)} % überhitzt` }); if (ue < 7.6) m.push({ id: 'ueberdeckung', wert: `an der engsten Stelle ${zahl(ue)} cm` }); api.fertig({ werte: [['Naht', `${Math.round((N - k - b) / N * 100)} % sauber verschweißt`], ['Überdeckung', `mindestens ${zahl(ue)} cm`]], m, g: enge(1.04 - (k + b) / N * 1.3 - Math.max(0, 8 - ue) * 0.12, 0, 1) }); };
    api.info('Den Wickel mit dem Finger langsam nach oben rollen. Vor ihm muss ein glänzender Wulst laufen. Rutscht er zur Seite, lenk nach: Die Naht braucht mindestens 8 cm.'); api.knoepfe([['Hier aufhören', schluss, 'hell']]);
    return {
      stand: () => ({ y, L, hz, x, drift, WY: api.H * 0.6 }), schluss, ab(q) { finger = q; Ton.rausch(500, 0.05); }, auf() { finger = null; v = 0; Ton.rausch(0); },
      zug(q, d) { finger = q; ziel = Math.max(0, ziel - d[1]); x = enge(x + d[0] * 0.05, 3, 16); },
      zeichne(c, dt, t, H) {
        if (!fertig) {
          const dy = Math.min(ziel, 190 * dt); if (finger) { bt -= dt; if (bt < 0) { boe = rnd(0.6, 1.2); bt = rnd(2.5, 5); } boe = Math.max(0, boe - dt); ziel -= dy; if (ziel > 40) ziel = 40; y += dy; v = v * 0.9 + dy / Math.max(dt, 0.001) * 0.1; hz = enge(hz + dt * (0.6 * kalt - v * 0.0088 - hz * 0.14 - (boe > 0 ? 0.3 : 0)), 0, 1.2); x = enge(x + drift * dy * 0.012, 3, 16); if (Math.random() < dt * 0.5) drift = rnd(-1, 1); } else hz = Math.max(0.1, hz - dt * 0.35);
          const s = seg[Math.min(N - 1, Math.floor(y / L * N))]; s.h = s.n ? Math.max(s.h, hz) : hz; s.u = s.n ? Math.min(s.u, x) : x; s.n++; if (y >= L) { schluss(); return; }
        }
        const WY = H * 0.6, zy = (k) => WY + (y - k); kasten(c, -200, 0, 760, H, '#3c4248'); for (let k = 0; k < 90; k++) { const a = (k * 73.3) % 360, b = ((k * 131.7 + y) % (H + 20)); kasten(c, a, b, 2.5, 2.5, 'rgba(255,255,255,.09)'); }
        kasten(c, -20, 0, 120, H, '#4d555c'); linie(c, [[100, 0], [100, H]], '#20252a', 3); text(c, 'erste Bahn', 40, 24, 13, '#cfd8de', 'center');
        // Fertige Naht von der Rolle abwärts
        for (let k = 0; k < N; k++) { const s = seg[k]; if (!s.n) continue; const a = zy(k * L / N), b = zy(Math.min(y, (k + 1) * L / N)), X = 100 - s.u * 6; if (a < WY - 4 || b > H) continue; kasten(c, X, b, 380, a - b + 1, '#2a2e33'); if (s.h > 0.42) kasten(c, X - 5 - s.h * 5, b, 6 + s.h * 5, a - b + 1, s.h > 0.86 ? '#7a3b1c' : '#0d0f11'); if (s.h > 0.42 && s.h <= 0.86) kasten(c, X - 4 - s.h * 4, b, 2, a - b + 1, 'rgba(255,255,255,.55)'); if (s.h > 0.86) kasten(c, X + 6, b, 60, a - b + 1, 'rgba(150,80,40,.35)'); }
        const X = 100 - x * 6, wl = enge((hz - 0.3) * 26, 0, 20); kasten(c, X - 4, WY - 40 - wl, 380, wl + 6, '#08090a', 6); if (wl > 3) kasten(c, X, WY - 38 - wl, 380, 3, `rgba(255,255,255,${enge(hz, 0, 0.8)})`, 2); if (hz > 0.86) for (let k = 0; k < 5; k++) kreis(c, X + 30 + k * 60 + Math.sin(t * 3 + k) * 8, WY - 70 - ((t * 60 + k * 30) % 60), 9, 'rgba(180,180,180,.3)');
        kasten(c, X, WY - 40, 380, 46, verlauf(c, 0, WY - 40, 0, WY + 6, '#565d63', '#2f3439', '#1b1e21'), 10); linie(c, [[X + 14, WY - 28], [360, WY - 28]], 'rgba(255,255,255,.12)', 2);
        if (finger) for (let k = 0; k < 7; k++) { const fx = X + 26 + k * 48, h = 34 + Math.sin(t * 31 + k * 2) * 8 - (boe > 0 ? 14 : 0), s = boe > 0 ? 24 : 0; flaeche(c, [[fx - 12, WY - 92], [fx + 12, WY - 92], [fx + s, WY - 92 + h + 20]], 'rgba(60,140,255,.75)'); flaeche(c, [[fx - 6, WY - 92], [fx + 6, WY - 92], [fx + s, WY - 92 + h]], '#ffe08a'); } kasten(c, X + 6, WY - 104, 330, 12, F.zink, 5);
        linie(c, [[52, 0], [52, H]], F.gelb, 1.5, [8, 8]); text(c, '8 cm', 48, H - 66, 13, F.gelb, 'right', 1); anzeige(c, H - 50, [['Strecke', `${zahl(y / L * 5)} von 5 m`], ['Überdeckung', `${zahl(x)} cm`], ['Wind', boe > 0 ? 'Böe!' : 'ruhig']]);
      },
    };
  };

  // ---------- Naht prüfen ----------
  SPIELE.naht = (p, api) => {
    const L = 1700, N = p.fehler === undefined ? ri(2, 4) : p.fehler, st = []; while (st.length < N) { const x = rnd(120, L - 80); if (st.every((s) => Math.abs(s.x - x) > 170)) st.push({ x, b: rnd(22, 34), da: 0 }); } let x = 30, tempo = 0, druck = false, mark = [], ein = 0;
    const in_ = () => st.find((s) => Math.abs(s.x - x) < s.b / 2);
    const schluss = () => { const o = st.filter((s) => !mark.some((k) => Math.abs(k - s.x) < 40)).length, zu = mark.filter((k) => !st.some((s) => Math.abs(k - s.x) < 40)).length, m = []; Ton.rausch(0); if (o) m.push({ id: 'nahtoffen', wert: `${o} offene ${o > 1 ? 'Stellen' : 'Stelle'} übersehen` }); api.fertig({ werte: [['Gefunden', `${N - o} von ${N} offenen Stellen`]], m, zu, g: enge(1 - o * 0.35 - zu * 0.12 - (x < L - 60 && o ? 0.2 : 0), 0, 1) }); };
    api.info('Den Haken an der Nahtkante langsam entlangziehen. Wo die Naht offen ist, rutscht er hinein. Schnelles Ziehen springt darüber. Stelle markieren, sie wird dann nachgeschweißt.');
    api.knoepfe([['Stelle markieren', () => { if (!mark.some((k) => Math.abs(k - x) < 30)) mark.push(x); Ton.klick(); }, 'gelb'], ['Naht geprüft', schluss, 'haupt']]);
    return {
      stand: () => ({ x, L, st, mark }), schluss, ab() { druck = true; }, auf() { druck = false; tempo = 0; Ton.rausch(0); },
      zug(q, d) { x = enge(x + d[0] * 0.8, 20, L); tempo = tempo * 0.7 + Math.abs(d[0]) * 0.3; Ton.rausch(1500, 0.02); },
      zeichne(c, dt, t, H) {
        const O = enge(x - 180, 0, L - 340), Y = H * 0.46; kasten(c, -200, 0, 760, H, '#42484e'); kasten(c, -200, Y, 760, H, '#565e65'); for (let k = 0; k < 160; k++) kasten(c, ((k * 97.3 - O) % 420 + 420) % 420 - 30, (k * 53.7) % H, 3, 3, k % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.18)');
        for (let k = 0; k < 46; k++) { const a = Math.floor(O / 10) * 10 + k * 10, h = 5 + Math.sin(a * 0.31) * 2 + Math.sin(a * 0.07) * 1.5; kasten(c, a - O, Y - 1, 10.5, h, '#101214'); } kasten(c, -200, Y, 760, 1.5, 'rgba(255,255,255,.3)');
        const s = in_(), tut = s && druck && tempo < 7; ein += ((tut ? 1 : 0) - ein) * Math.min(1, dt * 14); if (tut && !s.da) { s.da = 1; Ton.dumpf(); ruck(25); } if (!tut && st.some((k) => k.da)) st.forEach((k) => { if (Math.abs(k.x - x) > k.b) k.da = 0; }); tempo *= 0.94;
        mark.forEach((k) => { c.beginPath(); c.ellipse(k - O, Y + 4, 30, 22, 0, 0, 7); c.strokeStyle = F.gelb; c.lineWidth = 4; c.stroke(); }); const X = x - O, yy = Y + 6 - ein * 15; linie(c, [[X, yy], [X + 5, yy + 26], [X + 34, yy + 60]], '#e6edf1', 4); linie(c, [[X + 34, yy + 60], [X + 84, yy + 128]], F.rot, 15); hand(c, X + 74, yy + 120, 1);
        kasten(c, 20, H - 34, 320, 8, F.nacht, 4); kasten(c, 20 + 300 * x / L, H - 38, 20, 16, F.gelb, 5); mark.forEach((k) => kasten(c, 28 + 300 * k / L, H - 36, 4, 12, F.rot));
      },
    };
  };

  // ---------- Schichten in richtiger Reihenfolge ----------
  /** satz: teile { id: [Name, Farbe, Zeichnung] }, vor: [[früher, später]], falsch: was nicht hineingehört. bild 'stapel' oder 'dach'. */
  const SCHICHT = {
    kamin: { bild: 'dach', info: 'Wasser läuft von oben nach unten. Was zuletzt kommt, liegt obenauf.', teile: { brust: ['Brustblech unten', '#aebbc2'], seite: ['Seitenbleche', '#c3ced4'], nacken: ['Nackenblech oben', '#97a6ae'], kapp: ['Kappleiste mit Fuge', '#e4502e'], ziegel: ['Ziegel neben und über dem Kamin', F.ziegel] }, vor: [['brust', 'seite'], ['seite', 'nacken'], ['nacken', 'kapp'], ['seite', 'kapp'], ['brust', 'kapp'], ['nacken', 'ziegel'], ['seite', 'ziegel']], falsch: { silikon: ['Silikon rundum in die Ecke', '#f4f7f9'] } },
    fenster: { bild: 'dach', info: 'Das Fenster sitzt schon auf den Latten. Jetzt muss es dicht werden.', teile: { folie: ['Anschluss an das Unterdach', '#8ba1b0'], unten: ['Unterer Eindeckrahmen', '#6d5f55'], seite: ['Seitliche Rahmenbleche', '#83756a'], oben: ['Obere Rinne', '#5a4d44'], ziegel: ['Ziegel seitlich und oben', F.ziegel] }, vor: [['folie', 'unten'], ['unten', 'seite'], ['seite', 'oben'], ['oben', 'ziegel'], ['seite', 'ziegel']], falsch: { schaum: ['Bauschaum statt Blech', '#f0dca0'] } },
    kehle: { bild: 'dach', info: 'In der Kehle läuft das Wasser von zwei Dachflächen zusammen.', teile: { bahn: ['Zusätzliche Bahn in der Kehle', '#8ba1b0'], brett: ['Kehlbretter beidseitig', '#d6ae76'], unten: ['Kehlblech, unteres Stück', '#97a6ae'], oben: ['Kehlblech, oberes Stück', '#c3ced4'], ziegel: ['Geschnittene Ziegel', F.ziegel] }, vor: [['bahn', 'brett'], ['brett', 'unten'], ['bahn', 'unten'], ['unten', 'oben'], ['oben', 'ziegel'], ['unten', 'ziegel']], falsch: { nagel: ['Nägel mitten durchs Blech', '#2b1d16'] } },
    warmdach: { bild: 'stapel', info: 'Beheizter Raum darunter, Betondecke. Baue das Flachdach von unten nach oben auf.', teile: { grund: ['Voranstrich', '#22262a'], dampf: ['Dampfsperre', '#5a7f9c'], daemm: ['Gefälledämmung', '#f2d98a'], lage1: ['Erste Abdichtungslage', '#4a5158'], lage2: ['Beschieferte Oberlage', '#7a8894'] }, vor: [['grund', 'dampf'], ['dampf', 'daemm'], ['daemm', 'lage1'], ['lage1', 'lage2'], ['grund', 'daemm'], ['dampf', 'lage1']], falsch: { kies: ['Lose Dachlatten', '#dcb27c'] } },
    attika: { bild: 'stapel', info: 'Der Anschluss an die Attika, also an den gemauerten Rand. Reihenfolge vom Untergrund nach außen.', teile: { keil: ['Dämmkeil in die Ecke', '#f2d98a'], lage1: ['Erste Lage hochführen', '#4a5158'], lage2: ['Oberlage hochführen, 15 cm', '#7a8894'], schiene: ['Klemmschiene', '#c3ced4'], blech: ['Abdeckblech mit Gefälle', '#aebbc2'] }, vor: [['keil', 'lage1'], ['lage1', 'lage2'], ['lage2', 'schiene'], ['schiene', 'blech'], ['lage2', 'blech']], falsch: { putz: ['Putz als Abdichtung', '#e9dfc9'] } },
    gruen: { bild: 'stapel', info: 'Das Dach ist dicht. Baue die Begrünung von unten nach oben auf.', teile: { wurzel: ['Wurzelschutzbahn', '#2c3b34'], schutz: ['Schutzvlies', '#b9b3a6'], drain: ['Dränageplatte', '#6b7f8d'], filter: ['Filtervlies', '#e6e4dc'], substrat: ['Substrat', '#7d5b3c'], sedum: ['Sedum', '#6fa44d'] }, vor: [['wurzel', 'schutz'], ['schutz', 'drain'], ['drain', 'filter'], ['filter', 'substrat'], ['substrat', 'sedum'], ['drain', 'substrat']], falsch: { erde: ['Gartenerde aus dem Beet', '#4a3524'] } },
  };
  Hand.SCHICHT = SCHICHT;
  SPIELE.lagen = (p, api) => {
    const S = SCHICHT[p.satz], alle = { ...S.teile, ...S.falsch }, rest = misch(Object.keys(alle)), drin = []; let fall = 1;
    const fehler = () => { const a = S.vor.filter(([x, y]) => drin.includes(x) && drin.includes(y) && drin.indexOf(x) > drin.indexOf(y)), f = Object.keys(S.falsch).filter((k) => drin.includes(k)), o = Object.keys(S.teile).filter((k) => !drin.includes(k)); return { a, f, o }; };
    const schluss = () => { const { a, f, o } = fehler(), m = []; if (a.length) m.push({ id: 'reihenfolge', wert: `„${alle[a[0][1]][0]}“ liegt unter „${alle[a[0][0]][0]}“` }); if (f.length) m.push({ id: 'pfuschteil', wert: alle[f[0]][0] }); if (o.length) m.push({ id: 'schichtfehlt', wert: o.map((k) => alle[k][0]).join(', ') }); api.fertig({ werte: [['Eingebaut', `${drin.length} Teile`]], m, g: enge(1 - a.length * 0.3 - f.length * 0.4 - o.length * 0.35, 0, 1) }); };
    const kn = () => api.knoepfe([['Letztes Teil zurück', () => { if (!drin.length) return; rest.push(drin.pop()); Ton.raste(); }, 'hell'], ['So bleibt es', schluss, 'haupt']]);
    api.info(`${S.info} Teile unten antippen. Nicht alles gehört hinein.`); kn();
    const ZH = 40, Y1 = () => api.H - Math.ceil(Object.keys(alle).length / 2) * (ZH + 6) - 6, ort = (i) => [6 + (i % 2) * 176, Y1() + Math.floor(i / 2) * (ZH + 6), 172, ZH];
    return {
      stand: () => ({ rest: [...rest], drin: [...drin], orte: rest.map((_, i) => { const [x, y, b, h] = ort(i); return [x + b / 2, y + h / 2]; }), vor: S.vor, gut: Object.keys(S.teile) }), schluss,
      ab(q) { const i = rest.findIndex((_, k) => { const [x, y, b, h] = ort(k); return q[0] > x && q[0] < x + b && q[1] > y && q[1] < y + h; }); if (i < 0) return; drin.push(rest.splice(i, 1)[0]); fall = 0; Ton.klopf(); ruck(12); },
      zeichne(c, dt, t, H) {
        fall = Math.min(1, fall + dt * 4); const Y = Y1(), hh = Y - 10; c.save(); c.beginPath(); c.rect(-200, 0, 760, hh); c.clip(); himmel(c, hh);
        if (S.bild === 'stapel') {
          const g = Math.min(32, (hh - 70) / 7), y0 = hh - 26; kasten(c, -200, y0, 760, 40, '#9ba3a8'); for (let k = 0; k < 40; k++) kreis(c, (k * 47) % 370, y0 + 6 + (k * 13) % 22, 2, '#7d868c'); if (p.satz === 'attika') kasten(c, 270, 20, 100, hh, '#c9b9a2');
          drin.forEach((k, i) => { const f = alle[k][1], y = y0 - (i + 1) * g - (i === drin.length - 1 ? (1 - fall) * 60 : 0); if (p.satz === 'attika') { const o = i * 9; kasten(c, -20, y0 - 9 * (i + 1), 290 - o, 9, f); kasten(c, 261 - o, 60 + (5 - i) * 7, 9, y0 - 60 - (5 - i) * 7 - 9 * i, f); if (k === 'blech') kasten(c, 236, 14, 140, 12, f, 3); } else { kasten(c, -200, y, 760, g + 0.5, f); if (k === 'drain') for (let a = 0; a < 20; a++) kreis(c, a * 19 + 5, y + g / 2, g * 0.28, '#4d5f6c'); if (k === 'sedum') for (let a = 0; a < 46; a++) kreis(c, a * 8, y + 2 - Math.abs(Math.sin(a * 5)) * 7, 6, a % 5 ? '#6fa44d' : '#d98a9c'); if (k === 'substrat' || k === 'erde') for (let a = 0; a < 60; a++) kreis(c, (a * 37) % 366, y + 4 + (a * 11) % Math.max(4, g - 7), 2.4, 'rgba(255,230,200,.35)'); if (k === 'lage2') for (let a = 0; a < 90; a++) kasten(c, (a * 29) % 364, y + 2 + (a * 7) % Math.max(3, g - 5), 2, 2, 'rgba(255,255,255,.35)'); } });
        } else {
          for (let y = -10, r = 0; y < hh; y += 38, r++) { kasten(c, -200, y, 760, 38, '#8ba1b0'); kasten(c, -200, y + 6, 760, 9, F.holz); }
          const M = [180, hh * 0.52], w = 58, h = hh * 0.2, kh = p.satz === 'kehle';
          const teil = { brust: () => kasten(c, M[0] - w - 26, M[1] + h - 6, w * 2 + 52, 38, alle.brust[1], 3), nacken: () => kasten(c, M[0] - w - 26, M[1] - h - 34, w * 2 + 52, 42, alle.nacken[1], 3), kapp: () => { c.strokeStyle = alle.kapp[1]; c.lineWidth = 7; c.strokeRect(M[0] - w, M[1] - h, w * 2, h * 2); }, silikon: () => { c.strokeStyle = '#fff'; c.lineWidth = 11; c.strokeRect(M[0] - w - 4, M[1] - h - 4, w * 2 + 8, h * 2 + 8); }, folie: () => kasten(c, M[0] - w - 44, M[1] - h - 46, w * 2 + 88, h * 2 + 92, '#b7cad6', 4), schaum: () => { for (let a = 0; a < 26; a++) { const q = a / 26 * 6.283; kreis(c, M[0] + Math.cos(q) * (w + 14), M[1] + Math.sin(q) * (h + 14), 15, '#f0dca0'); } } };
          teil.unten = kh ? () => flaeche(c, [[130, hh], [230, hh], [230, hh * 0.45], [130, hh * 0.45]], alle.unten[1]) : () => kasten(c, M[0] - w - 26, M[1] + h - 4, w * 2 + 52, 34, alle.unten[1], 3); teil.oben = kh ? () => { flaeche(c, [[130, 0], [230, 0], [230, hh * 0.55], [130, hh * 0.55]], alle.oben[1]); linie(c, [[130, hh * 0.55], [230, hh * 0.55]], '#5b6b75', 3); } : () => kasten(c, M[0] - w - 26, M[1] - h - 32, w * 2 + 52, 38, alle.oben[1], 3); teil.bahn = () => kasten(c, 84, 0, 192, hh, '#6f8798'); teil.brett = () => { kasten(c, 108, 0, 70, hh, '#d6ae76'); kasten(c, 182, 0, 70, hh, '#cba068'); }; teil.nagel = () => { for (let y = 20; y < hh; y += 34) kreis(c, 180, y, 6, F.dunkel); };
          teil.seite = () => { kasten(c, M[0] - w - 26, M[1] - h, 28, h * 2, alle.seite[1], 2); kasten(c, M[0] + w - 2, M[1] - h, 28, h * 2, alle.seite[1], 2); };
          teil.ziegel = () => { for (let r = 0; r * 36 < hh; r++) for (let a = -1; a < 9; a++) { const x = a * 44 - 2, y = r * 36 - 6; if (kh ? Math.abs(x + 22 - 180) < 52 : (Math.abs(x + 22 - M[0]) < w + 36 && y + 40 > M[1] - h - 16 && y < M[1] + h + 34) || (Math.abs(x + 22 - M[0]) < w + 36 && y > M[1])) continue; ziegel(c, x, y, 43, 42, (r + a) % 3 ? F.ziegel : '#bb5130'); } };
          drin.forEach((k) => { c.save(); if (k === drin[drin.length - 1] && fall < 1) { c.globalAlpha = 0.4 + fall * 0.6; c.translate(0, -(1 - fall) * 26); } teil[k](); c.restore(); });
          if (p.satz === 'kamin') { kasten(c, M[0] - w + 3, M[1] - h + 3, w * 2 - 6, h * 2 - 6, '#a35b45'); for (let y = 0; y < h * 2 - 12; y += 13) linie(c, [[M[0] - w + 3, M[1] - h + 10 + y], [M[0] + w - 3, M[1] - h + 10 + y]], 'rgba(255,230,210,.4)', 1.5); kasten(c, M[0] - 22, M[1] - 18, 44, 36, F.nacht, 4); } if (p.satz === 'fenster') { kasten(c, M[0] - w, M[1] - h, w * 2, h * 2, '#4a3f38', 4); kasten(c, M[0] - w + 9, M[1] - h + 9, w * 2 - 18, h * 2 - 18, verlauf(c, 0, M[1] - h, 0, M[1] + h, '#8fc3dd', '#dcf0f8'), 2); }
          const pf = (t * 90) % 90; linie(c, [[334, 20 + pf], [334, 46 + pf]], '#2b6cff', 5); flaeche(c, [[325, 44 + pf], [343, 44 + pf], [334, 58 + pf]], '#2b6cff');
        }
        c.restore(); rest.forEach((k, i) => { const [x, y, b, h] = ort(i); kasten(c, x, y, b, h, '#e8eef2', 6); kasten(c, x + 5, y + 6, 14, h - 12, alle[k][1], 3); const w = alle[k][0].split(' '); let z = ['']; w.forEach((s) => { if ((z[z.length - 1] + s).length > 20) z.push(''); z[z.length - 1] += `${s} `; }); z.forEach((s, a) => text(c, s.trim(), x + 26, y + h / 2 + (a - (z.length - 1) / 2) * 15, 13.5, F.dunkel, 'left', 1)); });
      },
    };
  };

  // ---------- Doppelstehfalz ----------
  SPIELE.falz = (p, api) => {
    const N = 12, w = Array(N).fill(0), kalt = p.temp !== undefined && p.temp < 10; let warm = !kalt, zug = null, war = -1, knick = 0, schritt = {}, hand_ = null; const X = (i) => 24 + i * 28.4;
    // w: Biegung in Stufen zu 45 Grad, 0 bis 4 (4 = Doppelfalz zu). Vier Überfahrten.
    const schluss = () => { const off = w.filter((v) => v < 3.6).length, zu = w.filter((v) => v > 4.4).length, m = []; if (off) m.push({ id: 'falzoffen', wert: `${Math.round(off / N * 100)} % nicht ganz geschlossen` }); if (knick > 1) m.push({ id: 'falzriss', wert: `${knick} Knicke` }); if (!warm) m.push({ id: 'falzkalt', wert: `Blech hatte ${p.temp} °C` }); if (zu) m.push({ id: 'falzplatt', wert: 'Falz zusammengequetscht' }); api.fertig({ werte: [['Falz', off ? 'nicht überall zu' : 'geschlossen, 25 mm hoch']], m, g: enge(1 - off * 0.07 - Math.max(0, knick - 1) * 0.08 - (warm ? 0 : 0.35) - zu * 0.04, 0, 1) }); };
    const kn = () => api.knoepfe([...(kalt ? [[warm ? 'Blech ist warm' : 'Mit Heißluft anwärmen', () => { if (!warm) { warm = true; Ton.rausch(700); setTimeout(() => Ton.rausch(0), 900); kn(); } }, warm ? 'an' : 'hell']] : []), ['Falz ist zu', schluss, 'haupt']]);
    api.info(`Mit der Falzzange an der Naht entlangfahren. Jede Überfahrt biegt 45 Grad weiter, vier braucht der Doppelfalz. Immer die ganze Länge, sonst knickt das Blech.${kalt ? ` Das Blech hat ${p.temp} °C.` : ''}`); kn();
    return {
      stand: () => ({ w, X: w.map((_, i) => X(i)), Y: api.H * 0.62, warm }), schluss, ab(q) { zug = q; schritt = {}; war = -1; hand_ = q; }, auf() { zug = null; hand_ = null; },
      zug(q) { if (!zug) return; hand_ = q; const i = Math.floor((q[0] - 10) / 28.4); if (i < 0 || i >= N || schritt[i] || Math.abs(q[1] - api.H * 0.62) > 110) return; schritt[i] = 1; w[i] = Math.min(5, w[i] + 1); Ton.ton(260 + w[i] * 60, 0.05, 'square', 0.03); ruck(6); war = i; if ([i - 1, i + 1].some((k) => k >= 0 && k < N && w[i] - w[k] > 1.5)) { knick++; Ton.krach(); } },
      zeichne(c, dt, t, H) {
        const Y = H * 0.62; himmel(c, H); kasten(c, -200, Y - 70, 760, H, '#a5b3ba'); flaeche(c, [[-20, Y + 10], [380, Y + 10], [380, H], [-20, H]], '#b9c6cc'); for (let k = 0; k < 7; k++) linie(c, [[-20, Y + 40 + k * 34], [380, Y + 40 + k * 34]], 'rgba(255,255,255,.14)', 9);
        for (let i = 0; i < N; i++) { const v = w[i], h = [62, 58, 46, 46, 36, 26][Math.floor(v)], x = X(i) - 14; kasten(c, x, Y + 10 - h, 28.8, h, '#d3dce1'); if (v >= 1) kasten(c, x, Y + 10 - h, 28.8, [0, 8, 12, 16, 18, 14][v], v >= 3 ? '#8b9aa3' : '#9dabb3'); if (v >= 2) kasten(c, x, Y + 10 - h + [0, 0, 12, 16, 18, 14][v] - 2, 28.8, 3, '#5f707a'); linie(c, [[x, Y + 10], [x + 29, Y + 10]], '#6a7b85', 2); }
        for (let i = 1; i < N; i++) if (Math.abs(w[i] - w[i - 1]) > 1.5) linie(c, [[X(i) - 14, Y - 50], [X(i) - 14, Y + 8]], F.rot, 2.5);
        // Querschnitt oben
        kasten(c, 90, 20, 180, 132, F.nacht, 12); text(c, 'Querschnitt', 180, 36, 13, F.leise, 'center'); const v = Math.floor(Math.max(0, Math.min(...w))), y0 = 136, xm = 168; linie(c, [[106, y0], [xm, y0], [xm, y0 - 50]], '#dfe7eb', 4); linie(c, [[254, y0], [xm + 7, y0], [xm + 7, y0 - 62 + (v > 1 ? 10 : 0)], ...[[], [[xm - 10, y0 - 74]], [[xm - 14, y0 - 52]], [[xm - 14, y0 - 54], [xm - 14, y0 - 40]], [[xm - 8, y0 - 54], [xm - 8, y0 - 26]], [[xm - 6, y0 - 50], [xm - 6, y0 - 26]]][v]], F.gelb, 4);
        if (hand_) { const hx = enge(hand_[0], 14, 346); kasten(c, hx - 15, Y - 66, 30, 62, F.rot, 5); linie(c, [[hx - 7, Y - 64], [hx - 22, Y - 130]], F.nacht, 9); linie(c, [[hx + 7, Y - 64], [hx + 22, Y - 130]], F.nacht, 9); } if (!warm) text(c, `Blech ${p.temp} °C`, 180, H - 26, 16, '#1d4a8a', 'center', 1); else if (kalt) text(c, 'Blech handwarm', 180, H - 26, 16, '#a13315', 'center', 1);
      },
    };
  };

  // ---------- Rinne ins Gefälle hängen ----------
  SPIELE.rinne = (p, api) => {
    const N = 6, lang = p.lang || ri(8, 11), rechts = p.rechts === undefined ? Math.random() < 0.5 : p.rechts, h = Array(N).fill(0).map(() => rnd(-26, 26)), GX = (i) => 30 + i * 60, mm = 1.6; let g = -1, wasser = 0, probe = false;
    const Y = () => api.H * 0.42, geord = () => (rechts ? h : [...h].reverse()), schritt = lang / (N - 1);
    const pfuetze = () => { const o = geord(); let s = 0; for (let i = 0; i < N; i++) { const tief = Math.max(...o.slice(i)); /* größer = tiefer */ const sperr = Math.min(...o.slice(i)); s = Math.max(s, o[i] - sperr); void tief; } return s; };
    const gef = () => { const o = geord(); return (o[N - 1] - o[0]) / lang; };
    const schluss = () => { const pf = pfuetze(), v = gef(), m = []; if (pf > 3) m.push({ id: 'rinnepfuetze', wert: `${zahl(pf, 0)} mm Wasser bleiben stehen` }); if (v < 2.6) m.push({ id: 'rinneflach', wert: `${zahl(v)} mm Gefälle je Meter` }); else if (v > 6.5) m.push({ id: 'rinnesteil', wert: `${zahl(v)} mm je Meter` }); api.fertig({ werte: [['Gefälle', `${zahl(v)} mm je Meter`]], m, g: enge(1 - Math.max(0, pf - 1) * 0.08 - Math.max(0, 3 - v, v - 5) * 0.18, 0, 1) }); };
    const kn = () => api.knoepfe([['Wasser einlassen', () => { probe = true; wasser = 0; Ton.rausch(1300, 0.03); setTimeout(() => Ton.rausch(0), 1300); }, 'hell'], ['Haken festnageln', schluss, 'haupt']]);
    api.info(`Die Rinne ist ${lang} m lang, das Fallrohr sitzt ${rechts ? 'rechts' : 'links'}. Die Haken hinauf oder hinunter ziehen: 3 bis 5 mm Gefälle auf jeden Meter. Der Laser zeigt das Maß unter der Waagrechten.`); kn();
    return {
      stand: () => ({ h, X: h.map((_, i) => GX(i)), Y: Y(), mm, rechts, lang, N }), schluss, ab(q) { g = h.reduce((a, _, i) => (Math.abs(q[0] - GX(i)) < Math.abs(q[0] - GX(a)) ? i : a), 0); probe = false; }, auf() { g = -1; h.forEach((v, i) => { h[i] = Math.round(v); }); }, zug(q, d) { if (g < 0) return; const a = Math.round(h[g]); h[g] = enge(h[g] + d[1] * 0.32, -45, 60); if (Math.round(h[g]) !== a) Ton.raste(); },
      zeichne(c, dt, t, H) {
        const y = Y(); himmel(c, H); for (let r = 0; r < 6; r++) for (let k = -1; k < 8; k++) ziegel(c, k * 52, y - 40 - r * 38, 51, 44, (r + k) % 3 ? F.ziegel : '#bb5130'); kasten(c, -200, y - 6, 760, 90, '#d6ae76'); kasten(c, -200, y + 84, 760, H, '#efe3cc'); linie(c, [[-10, y + 6], [370, y + 6]], '#ff3b30', 1.5, [12, 5]);
        const P = h.map((v, i) => [GX(i), y + 28 + v * 0.75]); linie(c, [[6, P[0][1]], ...P, [354, P[N - 1][1]]], F.zinkD, 24); linie(c, [[6, P[0][1] - 4], ...P.map(([a, b]) => [a, b - 4]), [354, P[N - 1][1] - 4]], '#c9d4da', 13); const fx = rechts ? 344 : 16, fy = rechts ? P[N - 1][1] : P[0][1]; kasten(c, fx - 10, fy + 8, 20, H - fy, F.zink); kasten(c, fx - 10, fy + 8, 6, H - fy, '#d5dee3');
        if (probe) { wasser = Math.min(1, wasser + dt * 0.8); const o = geord(); for (let i = 0; i < N; i++) { const tief = o[i] - Math.min(...o.slice(i)), k = rechts ? i : N - 1 - i; const w = wasser < 1 ? 5 : enge(tief * 0.9, 0, 14); if (w > 1) kasten(c, GX(k) - 30, P[k][1] - 4 - w / 2, 60, w, 'rgba(43,108,255,.8)', 4); } }
        P.forEach(([a, b], i) => { linie(c, [[a, y - 2], [a, b + 12]], '#5f6f79', 6); kreis(c, a, b + 34, 15, g === i ? F.hell : F.gelb); text(c, '↕', a, b + 34, 17, F.nacht, 'center', 1); kasten(c, a - 24, H - 100 + (i % 2) * 34, 48, 27, F.nacht, 5); text(c, `${Math.round(h[i])} mm`, a, H - 86 + (i % 2) * 34, 13, F.gelb, 'center', 1); }); text(c, 'unter der Laserlinie', 180, H - 116, 13.5, F.dunkel, 'center', 1);
      },
    };
  };

  // ---------- Rinne löten ----------
  SPIELE.loeten = (p, api) => {
    const N = 16, z = Array(N).fill(0), X0 = 40, B = 17.5; let T = 60, im = false, fluss = false, was = 'kolben', q = null, nass = false, probe = '', pt = 0, verbr = 0, rauch = [];
    const kn = () => api.knoepfe([['Erhitzen', null, im ? 'an' : 'hell', (a) => { im = a; if (a) Ton.rausch(420, 0.04); else Ton.rausch(0); }], ['Prüfen', () => { probe = T < 215 ? 'Kein Rauch.' : T > 285 ? 'Dichter, beißender Rauch.' : 'Ein feiner Rauchfaden.'; pt = 2.4; Ton.ton(1800, 0.2, 'sawtooth', 0.02); }, 'hell'], ['Flussmittel', () => { fluss = true; Ton.klick(); kn(); }, fluss ? 'an' : 'hell'], [nass ? 'Abgewischt' : 'Abwischen', () => { nass = true; Ton.klick(); kn(); setTimeout(schluss, 350); }, 'haupt']]);
    const schluss = () => { const off = z.filter((v) => v < 0.7).length, m = []; Ton.rausch(0); if (off > 1) m.push({ id: 'lotluecke', wert: `${Math.round(off / N * 100)} % der Naht ohne Lot` }); if (!fluss) m.push({ id: 'flussmittel', wert: 'nicht aufgetragen' }); if (verbr > 0.5) m.push({ id: 'zinkloch', wert: 'Kolben war viel zu heiß' }); if (!nass) m.push({ id: 'flussrest' }); api.fertig({ werte: [['Lötnaht', `${Math.round((N - off) / N * 100)} % gefüllt`]], m, g: enge(1.03 - off / N * 1.1 - (fluss ? 0 : 0.3) - (verbr > 0.5 ? 0.35 : 0) - (nass ? 0 : 0.1), 0, 1) }); };
    api.info('Kolben erhitzen, am Salmiakstein prüfen, dann langsam an der Naht entlangziehen, bis das Lot hineinläuft. Er kühlt dabei aus. Zum Schluss nass abwischen.'); kn();
    const lauf = () => { if (!q || !fluss) return; const Y = api.H * 0.46; if (Math.abs(q[1] - Y) > 60) return; const i = Math.floor((q[0] - X0) / B); if (i < 0 || i >= N) return; [i - 1, i, i + 1].forEach((k) => { if (k >= 0 && k < N && T > 205) z[k] = Math.min(1, z[k] + (k === i ? 0.055 : 0.02) * enge((T - 195) / 45, 0, 1)); }); };
    return {
      stand: () => ({ T, z, X0, B, Y: api.H * 0.46, fluss, N }), schluss, ab(a) { q = a; }, zug(a) { q = a; }, auf() { q = null; },
      zeichne(c, dt, t, H) {
        const Y = H * 0.46; T = im ? Math.min(420, T + dt * 95) : Math.max(20, T - dt * (q && Math.abs(q[1] - Y) < 60 ? 11 : 4)); if (!im) lauf(); if (T > 330 && q && !im) verbr += dt;
        kasten(c, -200, 0, 760, H, '#8a6844'); for (let k = 0; k < 8; k++) linie(c, [[-20, k * 70 + 20], [380, k * 70 + 30]], 'rgba(60,35,15,.25)', 3); kasten(c, -200, Y - 90, 760, 95, verlauf(c, 0, Y - 90, 0, Y, '#c6d1d7', '#96a5ad')); kasten(c, -200, Y, 760, 95, verlauf(c, 0, Y, 0, Y + 95, '#a9b7be', '#7d8d96')); kasten(c, -200, Y - 3, 760, 5, '#4d5c65'); if (fluss) kasten(c, X0 - 6, Y - 12, N * B + 12, 26, 'rgba(255,240,170,.3)', 8);
        z.forEach((v, i) => { if (v > 0.05) kasten(c, X0 + i * B, Y - 9 * v, B + 0.8, 16 * v, v > 0.7 ? '#eef4f7' : '#c3ced4', 2); }); linie(c, [[X0, Y - 34], [X0 + N * B, Y - 34]], 'rgba(29,42,56,.5)', 1.5); text(c, 'Naht', 180, Y - 48, 14, F.nacht, 'center', 1);
        const [kx, ky] = q && !im ? q : im ? [270, H - 92] : [90, H - 90], gl = enge((T - 300) / 120, 0, 1); if (im) for (let k = 0; k < 5; k++) flaeche(c, [[250 + k * 10, H - 40], [262 + k * 10, H - 40], [256 + k * 10, H - 84 - Math.sin(t * 25 + k) * 12]], k % 2 ? '#5aa9ff' : '#cfe6ff'); kasten(c, 236, H - 42, 74, 30, F.rot, 6); c.save(); c.translate(kx, ky); c.rotate(-0.5); flaeche(c, [[-24, -8], [8, -20], [16, 8], [-20, 14]], `rgb(${Math.round(176 + gl * 70)},${Math.round(98 - gl * 20)},${Math.round(56 - gl * 20)})`); kasten(c, 8, -10, 60, 7, '#8d9aa2'); kasten(c, 62, -17, 54, 21, '#8d4d25', 8); c.restore();
        if (pt > 0) { pt -= dt; kasten(c, 40, 24, 280, 36, F.nacht, 8); text(c, probe, 180, 43, 16, F.hell, 'center', 1); const n = T < 215 ? 0 : T > 285 ? 9 : 2; for (let k = 0; k < n; k++) kreis(c, 40 + (k * 17) % 60, H - 60 - ((t * 60 + k * 31) % 90), n > 5 ? 11 : 4, 'rgba(240,240,240,.4)'); } kasten(c, 24, H - 44, 64, 28, '#e9eef0', 5); text(c, 'Salmiak', 56, H - 30, 13, F.dunkel, 'center', 1);
      },
    };
  };

  // ---------- Plane im Wind ----------
  SPIELE.plane = (p, api) => {
    const P = [[40, 70], [180, 58], [320, 70], [40, 200], [320, 200], [40, 330], [180, 342], [320, 330]].map(([x, y]) => ({ x, y: y * enge(api.H / 440, 0.9, 1.35), h: 0 })), kraft = p.wind || rnd(0.8, 1.1); let ph = rnd(0, 6), nass = 0, risse = 0, zeit = 0, aus = false;
    const w = (t) => enge((Math.sin(t * 1.35 + ph) * 0.55 + Math.sin(t * 0.61 + ph * 2) * 0.4 + 0.45) * kraft, 0, 1.2); let jetzt = 0;
    const schluss = () => { if (aus) return; aus = true; const o = P.filter((q) => q.h < 3).length, m = []; if (o) m.push({ id: 'planelose', wert: `${o} von 8 Punkten lose` }); if (nass > 45) m.push({ id: 'planenass', wert: `${Math.round(zeit)} Sekunden offen im Regen` }); api.fertig({ werte: [['Plane', o ? 'hält nicht überall' : `sitzt nach ${Math.round(zeit)} s`]], m, g: enge(1.1 - o * 0.12 - Math.max(0, zeit - 14) * 0.012 - risse * 0.07, 0, 1) }); };
    api.info('Jeden Punkt mit drei Schlägen annageln, aber nur, wenn der Wind kurz nachlässt. In der Böe reißt es dir den Nagel wieder heraus.'); api.knoepfe([['So lassen', schluss, 'hell']]);
    return {
      stand: () => ({ P, wind: jetzt }), schluss,
      ab(q) { const o = P.reduce((a, b) => (Math.hypot(b.x - q[0], b.y - q[1]) < Math.hypot(a.x - q[0], a.y - q[1]) ? b : a)); if (Math.hypot(o.x - q[0], o.y - q[1]) > 48 || o.h >= 3) return; if (jetzt > 0.62) { o.h = 0; risse++; Ton.ton(220, 0.3, 'sawtooth', 0.07, 0, 90); ruck(40); return; } o.h++; Ton.klopf(); ruck(10); if (P.every((x) => x.h >= 3)) setTimeout(schluss, 300); },
      zeichne(c, dt, t, H) {
        zeit += dt; nass += dt; jetzt = w(t); Ton.rausch(jetzt > 0.62 ? 500 : 260, 0.012 + jetzt * 0.03); kasten(c, -200, 0, 760, H, '#5a6b7a'); for (let r = 0; r * 40 < H; r++) for (let k = -1; k < 8; k++) ziegel(c, k * 52, r * 40 - 10, 51, 46, (r + k) % 3 ? '#a34a2c' : '#94412a'); kasten(c, 76, 110, 208, H * 0.46, '#1b1512', 4); for (let k = 0; k < 5; k++) kasten(c, 76, 122 + k * 44, 208, 10, '#9c7140');
        const off = (q) => (q.h >= 3 ? 0 : jetzt * 34), rand = [0, 1, 2, 4, 7, 6, 5, 3].map((i) => { const q = P[i], o = off(q); return [q.x + (q.x - 180) * 0.05 + Math.sin(t * 17 + i) * o * 0.35 + o * 0.4, q.y - o]; }); c.globalAlpha = 0.93; flaeche(c, rand, '#2f7fbf'); c.globalAlpha = 1; for (let k = 1; k < 4; k++) linie(c, [[rand[0][0] + 8, rand[0][1] + (rand[6][1] - rand[0][1]) * k / 4], [180 + Math.sin(t * 9 + k) * jetzt * 22, 60 + k * 74 + Math.sin(t * 13 + k) * jetzt * 14], [rand[2][0] - 8, rand[2][1] + (rand[4][1] - rand[2][1]) * k / 4]], 'rgba(255,255,255,.28)', 3);
        P.forEach((q) => { const o = off(q); kreis(c, q.x, q.y - o, 21, q.h >= 3 ? '#7ad08f' : F.gelb); for (let k = 0; k < 3; k++) kreis(c, q.x - 9 + k * 9, q.y - o, 3.4, k < q.h ? F.nacht : 'rgba(29,42,56,.25)'); }); for (let k = 0; k < 60; k++) { const x = ((k * 71 + t * 260 * (0.4 + jetzt)) % 420) - 30, y = (k * 47 + t * 620) % H; linie(c, [[x, y], [x - 6 - jetzt * 10, y - 17]], 'rgba(220,235,245,.4)', 1.5); }
        kasten(c, 70, 10, 220, 22, F.nacht, 11); kasten(c, 74, 14, 212 * enge(jetzt / 1.2, 0, 1), 14, jetzt > 0.62 ? F.rot : F.gut, 7); linie(c, [[74 + 212 * 0.52, 8], [74 + 212 * 0.52, 34]], '#fff', 2);
        if (zeit > 60) schluss();
      },
    };
  };

  // ---------- Kurzer Handschlag für die Sturmnacht ----------
  /** p: { wind: 0..1, was } drei Schläge, Zeiger pendelt mit der Böe */
  SPIELE.schlag = (p, api) => {
    const br = 0.17 - (p.wind || 0.3) * 0.075, tempo = 1.9 + (p.wind || 0.3) * 1.5; let n = 0, tr = 0, x = 0, blitz = 0, wo = rnd(-0.5, 0.5), letzt = '', f = 0, zu = false; const erg = [];
    const schluss = () => { const g = erg.reduce((a, b) => a + b, 0) / 3; api.fertig({ werte: [['Schläge', `${tr} von 3 getroffen`]], m: [], tr, g }); };
    api.info('Dreimal tippen, immer wenn der Hammer über dem Nagel steht.'); api.knoepfe([]);
    return {
      stand: () => ({ x, wo, br, n }), schluss,
      ab() { if (zu) return; const e = Math.abs(x - wo), g = e < br ? 1 : e < br * 1.9 ? 0.5 : 0; erg.push(g); if (g === 1) tr++; letzt = g === 1 ? 'Sitzt!' : g ? 'Knapp' : 'Daneben'; (g ? Ton.klopf : Ton.krach)(); ruck(g ? 15 : 45); blitz = 1; f = g; n++; if (n >= 3) { zu = true; setTimeout(schluss, 480); } else wo = rnd(-0.6, 0.6); },
      zeichne(c, dt, t, H) {
        x = Math.sin(t * tempo) * 0.7 + Math.sin(t * tempo * 1.73 + 1) * 0.3; blitz = Math.max(0, blitz - dt * 2.4); kasten(c, -200, 0, 760, H, '#2c3c4d'); for (let r = 0; r < 14; r++) for (let k = -1; k < 8; k++) ziegel(c, k * 52, H * 0.5 + r * 40, 51, 46, (r + k) % 3 ? '#8e4128' : '#7e3821'); for (let k = 0; k < 70; k++) { const a = ((k * 71 + t * 420) % 420) - 30, y = (k * 47 + t * 700) % H; linie(c, [[a, y], [a - 12, y - 16]], 'rgba(200,220,235,.35)', 1.5); }
        const nx = 180 + wo * 150, Y = H * 0.56; kasten(c, nx - br * 150, Y - 6, br * 300, 12, F.gut, 6); kasten(c, nx - 3, Y - 40 + n * 9, 6, 40, '#e8eef1'); kasten(c, nx - 13, Y - 45 + n * 9, 26, 7, F.gelb, 2); const hx = 180 + x * 150, hy = Y - 150 + (blitz > 0.6 ? (blitz - 0.6) * 230 : 0); kasten(c, hx - 24, hy, 48, 42, F.zink, 6); kasten(c, hx + 18, hy + 12, 120, 16, '#9a5a2c', 6); linie(c, [[hx, hy + 48], [hx, Y - 14]], 'rgba(255,255,255,.35)', 2, [5, 7]);
        for (let k = 0; k < 3; k++) kreis(c, 144 + k * 36, 40, 12, k < n ? (erg[k] === 1 ? F.gut : erg[k] ? F.gelb : F.rot) : '#50657a'); if (blitz > 0) text(c, letzt, 180, 84, 26, f === 1 ? F.gut : f ? F.gelb : '#ff8d73', 'center', 1);
      },
    };
  };
})();
