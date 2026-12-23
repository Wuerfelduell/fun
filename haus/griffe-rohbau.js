/* Handgriffe Rohbau: baggern, betonieren, mauern, abbrechen, Sparren anreißen, Dach decken, Dämmplatten kleben. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, zahl } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, verlauf, anzeige, libelle, staub } = Hand.zeichen;

  // ---------- Baggern: Sohle auf Tiefe, Leitung nicht treffen ----------
  SPIELE.baggern = (p, api) => {
    const N = 86, B = 344 / N, M = 172, oben = 92; // M: Einheiten je Meter
    const t = new Float32Array(N), lx = p.leitung.x, lt = p.leitung.t;
    let hand = false, schaufel = null, treffer = 0, extra = 0;
    const st = staub();
    const kn = () => api.knoepfe([
      [hand ? 'Mit dem Bagger' : 'Von Hand graben', () => { hand = !hand; Ton.klick(); kn(); }],
      ['Fertig', () => {
        const mitte = [...t].slice(6, N - 6), min = Math.min(...mitte), max = Math.max(...mitte), m = [];
        if (min < 0.2) { api.info('Da ist noch gar keine Grube.'); Ton.nein(); return; }
        if (min < 0.8) m.push({ id: 'frost', wert: `an der flachsten Stelle ${zahl(min * 100, 0)} cm tief` });
        if (max - min > 0.07) m.push({ id: 'sohle', wert: `${zahl((max - min) * 100, 0)} cm Höhenunterschied` });
        if (treffer) m.push({ id: 'gasleitung', wert: `${p.leitung.n} angerissen` });
        api.fertig({ werte: [['Sohle', `−${zahl(min * 100, 0)} bis −${zahl(max * 100, 0)} cm`]], m, extra, std: treffer ? 4 : 0 });
      }, 'blau'],
    ]);
    kn();
    api.info(`Plan: Gründungssohle −0,85 m, Baugrube 2,0 m breit. ${p.leitung.n} ${zahl(lx, 2)} m von links, etwa ${zahl(lt, 2)} m tief.`);
    const grab = (q) => {
      const r = hand ? 13 : 30, tief = (q[1] - oben) / M;
      let weg = 0;
      for (let i = 0; i < N; i++) {
        const d = Math.abs(8 + (i + 0.5) * B - q[0]);
        if (d > r) continue;
        const ziel = tief + (hand ? 0.05 : 0.09) * Math.sqrt(1 - (d / r) ** 2);
        if (ziel > t[i]) { const n = Math.min(t[i] + (hand ? 0.012 : 0.045), ziel, 1.25); weg += n - t[i]; t[i] = n; }
      }
      if (weg > 0.01) { st.neu(q[0], q[1], hand ? 1 : 3, '#8a6748'); Ton.rausch(hand ? 900 : 130, hand ? 0.03 : 0.12); }
      const k = Math.abs(8 + lx * M - q[0]);
      if (!hand && !treffer && k < r && t[Math.floor(lx * M / B)] > lt - 0.03) {
        treffer = 1;
        extra = 900;
        Ton.krach();
        ruck(200);
        api.info(`<b>${p.leitung.n} getroffen.</b> Der Versorger kommt, sichert ab und stellt 900 € in Rechnung.`);
      }
    };
    return {
      stand: () => ({ t, oben, M, lx, hand, treffer }),
      ab: (q) => { schaufel = q; grab(q); },
      zug: (q) => { schaufel = q; grab(q); },
      auf: () => { schaufel = null; Ton.rausch(0); },
      zeichne(c, dt, zt, H) {
        kasten(c, -900, 0, 2200, oben, F.himmel);
        kasten(c, -900, oben, 2200, H, F.erde);
        for (let i = 0; i < 60; i++) kreis(c, (i * 97) % 360, oben + 24 + (i * 61) % (H - oben), 2 + i % 4, i % 2 ? F.erdeD : '#8c6b4b');
        kasten(c, -900, oben - 6, 2200, 10, '#7fa65a');
        // offene Grube
        const rand = [[8, oben - 7]];
        for (let i = 0; i < N; i++) rand.push([8 + (i + 0.5) * B, oben + t[i] * M - (t[i] ? 0 : 7)]);
        rand.push([352, oben - 7]);
        flaeche(c, rand, verlauf(c, 0, oben, 0, oben + M, '#a8c3d3', '#6b7682'));
        for (let k = 0; k <= 6; k++) { linie(c, [[8, oben + k * 0.2 * M], [16, oben + k * 0.2 * M]], '#fff', 1.5); if (k) text(c, `−${zahl(k * 0.2, 1)}`, 20, oben + k * 0.2 * M, 12.5, '#fff'); }
        const X = 8 + lx * M, frei = t[Math.floor(lx * M / B)] > lt - 0.06;
        if (frei) { kreis(c, X, oben + lt * M, 8, p.leitung.f); kreis(c, X, oben + lt * M, 4, '#3b3a20'); if (treffer && Math.sin(zt * 20) > 0) st.neu(X, oben + lt * M, 2, '#fff7c2', 1.6); }
        // Bagger oder Schaufel
        const q = schaufel || [180, oben - 30];
        if (hand) { linie(c, [[q[0] + 34, q[1] - 92], [q[0] + 2, q[1] - 10]], F.holz, 6); flaeche(c, [[q[0] - 11, q[1] - 16], [q[0] + 12, q[1] - 14], [q[0] + 8, q[1] + 10], [q[0] - 3, q[1] + 14]], F.zink); } else {
          const ex = (q[0] + 300) / 2, ey = Math.min(q[1] - 74, 34);
          kasten(c, 292, 44, 60, 30, F.kreppe, 6); kasten(c, 318, 16, 30, 32, F.kreppe, 5); kasten(c, 322, 21, 21, 18, '#cfe6f3', 3); kasten(c, 284, 74, 74, 14, '#33313a', 7);
          linie(c, [[304, 52], [ex, ey], [q[0], q[1] - 16]], '#c99c1e', 11); linie(c, [[304, 52], [ex, ey], [q[0], q[1] - 16]], F.kreppe, 7);
          flaeche(c, [[q[0] - 28, q[1] - 20], [q[0] + 26, q[1] - 20], [q[0] + 18, q[1] + 6], [q[0] - 14, q[1] + 13], [q[0] - 28, q[1] + 2]], '#4b4854');
        }
        st.mal(c, dt);
      },
    };
  };

  // ---------- Betonieren: Abstandhalter wählen, dann verdichten ----------
  SPIELE.betonieren = (p, api) => {
    const N = 48, luft = new Float32Array(N).fill(1), zuviel = new Float32Array(N), m = [], werte = [];
    let ph = 'wahl', flasche = null, blasen = [];
    api.frage(`<b>${p.was}</b><br>Unten Erdreich mit Sauberkeitsschicht, Expositionsklasse XC2. Beton C25/30, Konsistenz F3.`, [
      { id: 'a', name: 'Abstandhalter unter der Bewehrung', opt: [['20', '20 mm'], ['35', '35 mm'], ['60', '60 mm']] },
      { id: 'w', name: 'Der Fahrmischer kommt, der Beton ist zäh', opt: [['so', 'So einbauen wie bestellt'], ['wasser', 'Zwei Eimer Wasser in die Trommel', 'läuft dann besser']] },
    ], (a) => {
      if (a.a === '20') m.push({ id: 'deckung', wert: '20 mm statt 35 mm' });
      if (a.a === '60') m.push({ id: 'deckungviel', wert: '60 mm statt 35 mm' });
      if (a.w === 'wasser') m.push({ id: 'verwaessert', wert: 'Wasser auf der Baustelle zugegeben' });
      werte.push(['Betondeckung', `${a.a} mm`]);
      ph = 'ruettel';
      api.info('Finger auf den Beton: Die Rüttelflasche taucht ein, solange du hältst.');
      api.knoepfe([['Abziehen, fertig', () => {
        const nest = luft.filter((v) => v > 0.3).length, ent = zuviel.filter((v) => v > 1).length;
        if (nest) m.push({ id: 'kiesnest', wert: `auf ${Math.round(nest / N * 100)} % der Länge nicht verdichtet` });
        if (ent > 3) m.push({ id: 'entmischt', wert: `auf ${Math.round(ent / N * 100)} % der Länge` });
        api.fertig({ werte, m });
      }, 'blau']]);
    });
    const oben = 150;
    return {
      stand: () => ({ ph, luft, zuviel }),
      ab: (q) => { if (ph === 'ruettel') { flasche = q; Ton.rausch(240, 0.12); } },
      zug: (q) => { if (flasche) flasche = q; },
      auf: () => { flasche = null; Ton.rausch(0); },
      zeichne(c, dt, t, H) {
        const u = H - 60;
        kasten(c, -900, 0, 2200, H, F.himmel);
        kasten(c, -900, oben + 30, 2200, H, F.erde);
        kasten(c, 0, u, 360, 14, '#c2c4c2');
        if (flasche) for (let i = 0; i < N; i++) {
          const d = Math.abs(8 + (i + 0.5) * 344 / N - flasche[0]);
          if (d > 44) continue;
          const k = 1 - d / 60;
          if (luft[i] > 0.02) { luft[i] = Math.max(0, luft[i] - dt * k * 0.95); if (Math.random() < luft[i] * 0.3) blasen.push([8 + i * 344 / N, rnd(oben + 20, u - 8), rnd(1.5, 4.5)]); } else zuviel[i] += dt * k * 0.42;
        }
        const satz = (i) => oben + (1 - luft[i]) * 10;
        const r = [[8, u]];
        for (let i = 0; i < N; i++) r.push([8 + (i + 0.5) * 344 / N, satz(i) + (luft[i] > 0.3 ? Math.sin(i * 2.3) * 3 : 0)]);
        r.push([352, u]);
        flaeche(c, r, F.beton);
        for (let i = 0; i < N; i++) { const x = 8 + i * 344 / N; for (let k = 0; k < 7; k++) { const y = oben + 22 + ((i * 37 + k * 53) % 97) / 97 * (u - oben - 34); if (luft[i] > 0.12) kreis(c, x + (k * 3) % 7, y, 1 + luft[i] * 2.6, '#6d7172'); else kreis(c, x + (k * 3) % 7, zuviel[i] > 1 ? Math.max(y, u - 34 + (y % 26)) : y, 2.2, '#c9cbc9'); } if (zuviel[i] > 0.7) kasten(c, x, satz(i), 8, 14 * Math.min(1, zuviel[i] - 0.6), '#d7dcdf'); }
        [u - 26, oben + 34].forEach((y) => { linie(c, [[8, y], [352, y]], '#7b4a33', 4); for (let k = 0; k < 12; k++) kreis(c, 24 + k * 29, y - 5, 3.6, '#8d5941'); });
        blasen = blasen.filter((b) => { b[1] -= 90 * dt; c.beginPath(); c.arc(b[0], b[1], b[2], 0, 7); c.strokeStyle = '#eef1f1'; c.lineWidth = 1.2; c.stroke(); return b[1] > oben + 4; });
        kasten(c, 0, oben - 12, 9, u - oben + 26, F.holzD); kasten(c, 351, oben - 12, 9, u - oben + 26, F.holzD);
        if (flasche) { const z = Math.sin(t * 90) * 1.2, y = enge(flasche[1], oben + 60, u - 24); linie(c, [[flasche[0] + 60, -10], [flasche[0] + 14, 60], [flasche[0] + z, y - 56]], '#2a2830', 7); kasten(c, flasche[0] - 6 + z, y - 58, 12, 60, F.zink, 6); }
        text(c, p.was, 180, 30, 15, '#23303a', 'center', 1);
      },
    };
  };

  // ---------- Mauern: ersten Stein zuschneiden, dann Stein für Stein in die Waage ----------
  SPIELE.mauern = (p, api) => {
    const L = 37.3, HO = 24.9, K = 2.25, m = [], werte = [], X0 = 12;
    let ph = p.erste ? 'wahl' : 'saege', schnitt = 34, reihe = [], an = 0, hammer = 0, hx = 180;
    const unten = () => { const l = []; for (let x = 0; x < 150; x += L) l.push([x, Math.min(L, 150 - x)]); return l; };
    const steine = () => { const l = [[0, schnitt]]; for (let x = schnitt; x < 149; x += L) l.push([x, Math.min(L, 150 - x)]); return l; };
    const u = () => Math.min(...steine().slice(1).map(([x]) => Math.min(...unten().slice(1).map(([y]) => Math.abs(x - y)))));
    const sag = () => api.info(`Planziegel 37,3 × 24,9 cm. Zieh die Säge, bis der erste Stein der neuen Schicht passt.`);
    const saegen = () => { ph = 'saege'; sag(); api.knoepfe([['Zusägen', () => {
      const ue = u();
      werte.push(['Überbindung', `${zahl(ue)} cm`]);
      if (ue < 0.4 * HO) m.push({ id: 'bindung', wert: `${zahl(ue)} cm, nötig ${zahl(0.4 * HO)} cm` });
      reihe = steine().map(() => ({ l: rnd(2.5, 6), r: rnd(2.5, 6) }));
      ph = 'setzen';
      Ton.rausch(2400, 0.1); setTimeout(() => Ton.rausch(0), 350);
      api.info('Tipp links oder rechts auf den Stein, der Gummihammer drückt ihn tiefer. Sollhöhe ist die Schnur.');
      kn();
    }, 'blau']]); };
    const kn = () => api.knoepfe([
      ['Stein neu setzen', () => { const s = reihe[an]; s.l = rnd(3, 5.5); s.r = rnd(3, 5.5); Ton.dumpf(); }],
      [an < reihe.length - 1 ? 'Nächster Stein' : 'Fertig', () => {
        if (an < reihe.length - 1) { an++; Ton.klong(); kn(); return; }
        const schief = reihe.filter((s) => Math.abs(s.l) > 1.5 || Math.abs(s.r) > 1.5).length;
        if (schief) m.push({ id: 'steinschief', wert: `${schief} von ${reihe.length} Steinen, bis ${zahl(Math.max(...reihe.map((s) => Math.max(Math.abs(s.l), Math.abs(s.r)))))} mm` });
        api.fertig({ werte, m });
      }, 'blau'],
    ]);
    if (p.erste) api.frage('<b>Erste Schicht auf der Bodenplatte</b>', [{ id: 's', name: 'Was kommt unter die erste Steinreihe?', opt: [['moertel', 'Nur Ausgleichsmörtel'], ['bahn', 'Mauersperrbahn aus Bitumen, dann Ausgleichsmörtel'], ['folie', 'Dünne PE-Folie von der Rolle']] }], (a) => {
      werte.push(['Unter der ersten Schicht', { moertel: 'Mörtel', bahn: 'Mauersperrbahn', folie: 'PE-Folie' }[a.s]]);
      if (a.s !== 'bahn') m.push({ id: 'sperre', wert: a.s === 'folie' ? 'nur dünne Folie' : 'keine Sperrbahn' });
      saegen();
    }); else saegen();
    const y0 = () => api.H - 150;
    return {
      stand: () => ({ ph, schnitt, u: u(), reihe, an, orte: steine().map(([x, b]) => [X0 + x * K, y0() - HO * K, b * K]) }),
      ab: (q) => {
        if (ph !== 'setzen') return;
        const [x, b] = steine()[an], s = reihe[an], re = q[0] > X0 + (x + b / 2) * K;
        s[re ? 'r' : 'l'] -= 0.9; s[re ? 'l' : 'r'] -= 0.12;
        hammer = 0.16; hx = X0 + (x + b * (re ? 0.8 : 0.2)) * K; Ton.klopf(); ruck(20);
      },
      zug: (q, d) => { if (ph === 'saege') schnitt = enge(schnitt + d[0] / K * 0.6, 6, L); },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, F.himmel); kasten(c, -900, H - 40, 2200, 40, F.betonD);
        const Y = y0(), h = HO * K, stein = (x, y, b, f = F.ziegel) => { kasten(c, x + 0.7, y, b - 1.4, h - 1.5, f); for (let k = 0; k < 5; k++) kasten(c, x + 0.7, y + 7 + k * (h - 10) / 4.6, b - 1.4, 2, 'rgba(120,45,20,.28)'); };
        kasten(c, -900, Y + 2 * h, 2200, 4, '#33313a');
        unten().forEach(([x, b]) => stein(X0 + x * K, Y, b * K));
        kasten(c, X0, Y + h, 150 * K, Math.max(0, H - 40 - Y - h), F.ziegelD);
        steine().forEach(([x, b], i) => {
          const bx = X0 + x * K, by = Y - h;
          if (ph === 'setzen' && i <= an) { const s = reihe[i]; c.save(); c.translate(bx, by - (s.l + s.r) * 0.9); c.rotate(Math.atan2((s.l - s.r) * 1.8, b * K)); stein(0, 0, b * K, i === an ? F.ziegelH : F.ziegel); c.restore(); } else { c.globalAlpha = 0.35; stein(bx, by, b * K); c.globalAlpha = 1; }
        });
        if (ph === 'setzen') {
          linie(c, [[-900, Y - h - 1], [1300, Y - h - 1]], F.blau, 1.6);
          const s = reihe[an], [x, b] = steine()[an], mx = X0 + (x + b / 2) * K;
          libelle(c, enge(mx, 60, 300), Y - h - 46, 104, s.r - s.l, 5);
          if (hammer > 0) { hammer -= dt; kasten(c, hx - 11, Y - h - 34, 22, 26, '#2c2a33', 5); linie(c, [[hx, Y - h - 26], [hx + 44, Y - h - 66]], F.holz, 6); }
          anzeige(c, 14, [['Stein', `${an + 1} von ${reihe.length}`], ['links zur Schnur', Hand.mm(s.l)], ['rechts', Hand.mm(s.r)]]);
        } else {
          const x = X0 + schnitt * K; linie(c, [[x, Y - h - 26], [x, Y - 2]], '#fff', 2, [5, 4]); kreis(c, x, Y - h - 34, 15, F.zink); kreis(c, x, Y - h - 34, 4, '#444');
          anzeige(c, 14, [['Erster Stein', `${zahl(schnitt)} cm`], ['Steinlänge', '37,3 cm'], ['Steinhöhe', '24,9 cm']]);
        }
      },
    };
  };

  // ---------- Abbrechen: Öffnung von oben nach unten ausbrechen ----------
  SPIELE.abbrechen = (p, api) => {
    const SP = 9, ZE = 9, da = [], st = staub(), L = 2, R = 6, O = 2; // Öffnung Spalten 2 bis 6, ab Reihe 2
    let sturz = 0, zuviel = 0, kabel = 0, erschuettert = 0;
    for (let z = 0; z < ZE; z++) da.push(Array(SP).fill(2));
    const kz = ri(4, 6), innen = (s, z) => s >= L && s <= R && z >= O;
    const mass = () => ({ b: 344 / SP, h: (api.H - 96) / ZE, y: 60 });
    api.info('Jeder Hieb lockert einen Stein. Die Öffnung ist angezeichnet.');
    api.knoepfe([['Fertig', () => {
      let rest = 0;
      for (let z = O; z < ZE; z++) for (let s = L; s <= R; s++) if (da[z][s]) rest++;
      if (rest) { api.info(`In der Öffnung stehen noch ${rest} Steine.`); Ton.nein(); return; }
      const m = [];
      if (sturz) m.push({ id: 'nachbruch', wert: `${sturz} Steine von selbst gekommen` });
      if (zuviel) m.push({ id: 'zuweit', wert: `${zuviel} Steine neben der Öffnung` });
      if (kabel) m.push({ id: 'kabelhin', wert: 'Leitung in der Wand durchtrennt' });
      api.fertig({ werte: [['Öffnung', '1,20 × 2,10 m']], m, extra: kabel * 220 });
    }, 'blau']]);
    const fall = () => { // Steine, unter denen drei Felder breit nichts mehr ist, kommen nach
      for (let z = ZE - 2; z >= 0; z--) for (let s = 0; s < SP; s++) if (da[z][s] && innen(s, z) && !da[z + 1][s] && (s === 0 || !da[z + 1][s - 1]) && (s === SP - 1 || !da[z + 1][s + 1])) { da[z][s] = 0; sturz++; const q = mass(); st.neu(8 + (s + 0.5) * q.b, q.y + z * q.h, 14, F.ziegelD, 1.6); Ton.krach(); ruck(90); }
    };
    return {
      stand: () => ({ da, L, R, O, ZE, mass: mass(), kz }),
      ab: (q) => {
        const g = mass(), s = Math.floor((q[0] - 8) / g.b), z = Math.floor((q[1] - g.y) / g.h);
        if (s < 0 || s >= SP || z < 0 || z >= ZE || !da[z][s]) return;
        da[z][s]--; erschuettert = 0.12; Ton.klopf(); ruck(25); st.neu(q[0], q[1], da[z][s] ? 5 : 12, F.ziegelH);
        if (!da[z][s]) { Ton.krach(); if (!innen(s, z)) zuviel++; if (z === kz && !kabel && s === 4 && !p.kabelfrei) { kabel = 1; Ton.nein(); api.info('<b>Da lief eine Leitung.</b> Der Automat fliegt raus, der Elektriker flickt sie für 220 €.'); } fall(); }
      },
      zeichne(c, dt, t, H) {
        const g = mass(); erschuettert -= dt;
        kasten(c, -900, 0, 2200, H, '#d3dde4'); kasten(c, -900, H - 36, 2200, 36, F.holzD);
        kasten(c, 40, 90, 280, H - 126, '#bcd0dc'); kasten(c, 190, 130, 80, 90, '#e9f5fb'); // Zimmer dahinter
        if (p.kabelfrei) linie(c, [[8 + 4.5 * g.b, g.y], [8 + 4.5 * g.b, g.y + (kz + 1) * g.h]], '#8c8a94', 3, [2, 6]); else linie(c, [[8 + 4.5 * g.b, g.y], [8 + 4.5 * g.b, g.y + (kz + (kabel ? 0.3 : 1)) * g.h]], '#e8e4da', 5);
        const wx = erschuettert > 0 ? rnd(-1.5, 1.5) : 0;
        for (let z = 0; z < ZE; z++) for (let s = 0; s < SP; s++) { if (!da[z][s]) continue; const x = 8 + s * g.b + wx, y = g.y + z * g.h; kasten(c, x, y, g.b + 0.5, g.h + 0.5, F.moertel); kasten(c, x + 1.5, y + 1.5, g.b - 3, g.h - 3, (s + z) % 3 ? F.ziegel : F.ziegelH, 2); if (da[z][s] === 1) linie(c, [[x + 6, y + 4], [x + g.b * 0.5, y + g.h * 0.45], [x + g.b * 0.35, y + g.h - 5]], '#4d2010', 1.6); }
        const x0 = 8 + L * g.b, x1 = 8 + (R + 1) * g.b, y0 = g.y + O * g.h;
        kasten(c, x0 - 12, y0 - 15, x1 - x0 + 24, 14, F.zink); kasten(c, x0 - 12, y0 - 10, x1 - x0 + 24, 4, F.stahl);
        linie(c, [[x0, H - 36], [x0, y0], [x1, y0], [x1, H - 36]], F.blau, 2.5, [8, 6]);
        kasten(c, -900, g.y - 14, 2200, 14, F.betonD); st.mal(c, dt);
      },
    };
  };

  // ---------- Sparren anreißen: Schnittwinkel und Kerve ----------
  SPIELE.sparren = (p, api) => {
    const h = p.hoehe, M = 5; let w = 12, k = 1, an = 0;
    api.info(`Dachneigung ${p.neigung}°, Sparren ${p.breite} × ${h} cm. Lotschnitt am First und Kerve für die Fußpfette anreißen.`);
    api.knoepfe([['Zusägen', () => {
      const m = [], dw = w - p.neigung;
      if (Math.abs(dw) > 0.7) m.push({ id: 'lotschnitt', wert: `${zahl(w)}° statt ${p.neigung}°` });
      if (k > h / 4 + 0.05) m.push({ id: 'kervetief', wert: `${zahl(k)} cm bei ${h} cm Sparrenhöhe, Faustregel höchstens ${zahl(h / 4)} cm` });
      if (k < 2.5) m.push({ id: 'kerveflach', wert: `${zahl(k)} cm tief` });
      Ton.rausch(1500, 0.12);
      api.fertig({ werte: [['Schnittwinkel', `${zahl(w)}°`], ['Kerve', `${zahl(k)} cm`]], m });
    }, 'blau']]);
    const Y1 = () => 130, Y2 = () => api.H - 130;
    return {
      stand: () => ({ w, k, y1: Y1(), y2: Y2(), neigung: p.neigung, h }),
      ab: (q) => { an = q[1] < (Y1() + Y2()) / 2 ? 1 : 2; },
      zug: (q, d) => { if (an === 1) w = enge(w + d[0] * 0.13, 0, 60); else k = enge(k + d[1] * 0.045, 0, h * 0.6); },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#cfd6da'); kasten(c, -900, H / 2 - 4, 2200, 8, '#aab3b9');
        const bal = (y, b) => { kasten(c, 20, y, b, h * M, F.holz); for (let i = 1; i < 6; i++) linie(c, [[20, y + i * h * M / 6], [20 + b * 0.5, y + i * h * M / 6 + Math.sin(i) * 3], [20 + b, y + i * h * M / 6]], 'rgba(140,95,40,.35)', 1); kasten(c, 20, y, b, 4, F.holzH); };
        const y1 = Y1() - h * M / 2, hh = h * M; bal(y1, 340);
        const dx = Math.tan(w * Math.PI / 180) * hh, x = 230; flaeche(c, [[x + dx / 2, y1 - 1], [400, y1 - 1], [400, y1 + hh + 1], [x - dx / 2, y1 + hh + 1]], 'rgba(207,214,218,.82)'); linie(c, [[x + dx / 2 + dx * 0.12, y1 - hh * 0.12], [x - dx / 2 - dx * 0.12, y1 + hh * 1.12]], F.rot, 2.5);
        linie(c, [[x, y1 - 14], [x, y1 + hh + 14]], '#4b5560', 1.2, [4, 4]); text(c, 'First', 36, y1 - 15, 14, '#23303a', 'left', 1); text(c, `${zahl(w)}°`, 338, y1 - 15, 21, '#23303a', 'right', 1); text(c, '0° ist rechtwinklig zum Holz', 180, y1 + hh + 24, 12.5, '#46525c', 'center');
        // Kerve: Lotriss und Waagriss unter der Dachneigung
        const y2 = Y2() - hh / 2, a = p.neigung * Math.PI / 180, kt = k * M, sx = 170; bal(y2, 340);
        const P = [[sx, y2 + hh], [sx + kt * Math.tan(a), y2 + hh - kt], [sx + kt * Math.tan(a) + kt / Math.tan(a), y2 + hh]];
        flaeche(c, P, '#cfd6da'); linie(c, P, F.rot, 2.5); text(c, 'Fußpfette', 36, y2 - 15, 14, '#23303a', 'left', 1); text(c, `${zahl(k)} cm tief`, 338, y2 - 15, 21, '#23303a', 'right', 1);
        linie(c, [[330, y2 + hh], [330, y2 + hh - kt]], F.blau, 3); text(c, `${h} cm`, 26, y2 + hh / 2, 13, '#5a3d14', 'left', 1);
      },
    };
  };

  // ---------- Dach decken: Lattweite einteilen, dann Reihe für Reihe ----------
  SPIELE.decken = (p, api) => {
    const D = p.strecke, [mi, ma] = p.decklaenge, m = [], SP = 6, RE = 6; let ph = 'latten', lw = 30, liegt = [], riss = {}, neu = 0;
    api.info(`Strecke von der untersten bis zur obersten Latte: ${zahl(D, 1)} cm. Ziegel laut Datenblatt: Lattweite ${zahl(mi)} bis ${zahl(ma)} cm.`);
    const kn = () => api.knoepfe([['−0,1', () => { lw = enge(lw - 0.1, 25, 42); kn(); Ton.raste(); }], [`${zahl(lw)} cm`, () => {}, 'anzeige'], ['+0,1', () => { lw = enge(lw + 0.1, 25, 42); kn(); Ton.raste(); }], ['Annageln', () => {
      const n = Math.round(D / lw), rest = Math.abs(D / n - lw) * n;
      if (rest > 2.5) m.push({ id: 'lattrest', wert: `die oberste Reihe geht um ${zahl(rest, 0)} cm nicht auf` });
      if (lw < mi - 0.05 || lw > ma + 0.05) m.push({ id: 'lattweite', wert: `${zahl(lw)} cm, erlaubt ${zahl(mi)} bis ${zahl(ma)} cm` });
      ph = 'ziegel'; liegt = Array.from({ length: RE }, () => Array(SP).fill(0));
      while (Object.keys(riss).length < 3) riss[`${ri(0, RE - 1)}.${ri(0, SP - 1)}`] = 1;
      Ton.klopf(); api.info('Mit dem Finger über die Latten ziehen. Ein liegender Ziegel lässt sich durch Antippen tauschen.');
      api.knoepfe([['Fertig', () => { const f = liegt.flat().filter((v) => !v).length, r = Object.keys(riss).length; if (f) { api.info(`Es fehlen noch ${f} Ziegel.`); Ton.nein(); return; } if (r) m.push({ id: 'ziegelriss', wert: `${r} gerissene Ziegel verlegt` }); api.fertig({ werte: [['Lattweite', `${zahl(lw)} cm`]], m, extra: neu * 3 }); }, 'blau']]);
    }, 'blau']]);
    kn();
    const g = () => ({ x: 12, b: 336 / SP, y: 76, h: (api.H - 120) / RE });
    const lege = (q) => { const k = g(), s = Math.floor((q[0] - k.x) / k.b), z = RE - 1 - Math.floor((q[1] - k.y) / k.h); if (s < 0 || s >= SP || z < 0 || z >= RE || liegt[z][s]) return false; if (z && !liegt[z - 1][s]) { api.info('Die obere Reihe liegt auf der unteren. Da fehlt noch eine.'); return false; } liegt[z][s] = 1; Ton.ton(700 + ri(0, 90), 0.06, 'triangle', 0.09, 0, 420); return true; };
    let neuGelegt = false;
    return {
      stand: () => ({ ph, lw, D, mi, ma, liegt, riss, g: g(), RE, SP }),
      ab: (q) => { if (ph !== 'ziegel') return; neuGelegt = lege(q); if (neuGelegt) return; const k = g(), s = Math.floor((q[0] - k.x) / k.b), z = RE - 1 - Math.floor((q[1] - k.y) / k.h); if (liegt[z] && liegt[z][s]) { delete riss[`${z}.${s}`]; neu++; Ton.klong(); } },
      zug: (q) => { if (ph === 'ziegel') lege(q); },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, F.himmel);
        if (ph === 'latten') { // Seitenansicht der Strecke
          const K = (H - 96) / D, u = H - 34; kasten(c, 120, 40, 120, H - 60, '#8fa3ae'); [128, 176, 224].forEach((x) => kasten(c, x - 5, 40, 10, H - 60, F.holzD));
          const n = Math.floor(D / lw + 0.02); for (let i = 0; i <= n; i++) { const y = u - i * lw * K; kasten(c, 96, y - 4, 168, 8, F.holzH); }
          linie(c, [[70, u], [290, u]], F.rot, 2); linie(c, [[70, u - D * K], [290, u - D * K]], F.rot, 2); text(c, 'oberste Latte', 356, u - D * K - 12, 13, '#23303a', 'right'); text(c, 'Traufe', 356, u - 12, 13, '#23303a', 'right');
          const rest = D - n * lw; linie(c, [[58, u - n * lw * K], [58, u - D * K]], F.blau, 4); text(c, `${zahl(rest)} cm`, 50, u - (n * lw + rest / 2) * K, 14, '#174a7d', 'right', 1); text(c, `${n} Felder`, 50, u - 40, 14, '#23303a', 'right', 1); return;
        }
        const k = g(); kasten(c, 0, 40, 360, H - 60, '#8fa3ae'); for (let z = 0; z <= RE; z++) kasten(c, 0, k.y + z * k.h - 5, 360, 8, F.holzH);
        for (let z = 0; z < RE; z++) for (let s = 0; s < SP; s++) if (liegt[z][s]) { const x = k.x + s * k.b, y = k.y + (RE - 1 - z) * k.h - 8; kasten(c, x, y, k.b - 1, k.h + 12, verlauf(c, x, 0, x + k.b, 0, '#8e3b22', '#c9653f', '#d97b52', '#9d4728'), 7); kasten(c, x, y + k.h + 7, k.b - 1, 5, 'rgba(60,15,5,.55)', 3); kasten(c, x + 3, y + 1, k.b - 7, 2.5, 'rgba(255,190,160,.35)', 1); if (riss[`${z}.${s}`]) linie(c, [[x + k.b * 0.25, y + 12], [x + k.b * 0.5, y + k.h * 0.45], [x + k.b * 0.38, y + k.h * 0.6], [x + k.b * 0.66, y + k.h]], '#3f130a', 1.5); }
        kasten(c, 0, H - 26, 360, 12, F.zink, 6);
      },
    };
  };

  // ---------- Dämmplatte: Dicke wählen, Kleber auftragen ----------
  SPIELE.kleben = (p, api) => {
    const W = 32, Z = 24, d = new Float32Array(W * Z), m = [], werte = []; let ph = 'wahl';
    const soll = p.lambda * (1 / 0.24 - 1 / p.u), dicken = [80, 100, 120, 140, 160];
    api.frage(`<b>Außenwand dämmen</b><br>Wand heute: U = ${zahl(p.u, 2)} W/(m²K). Nach dem Gesetz darf sie danach höchstens 0,24 haben. Die Platten haben λ = ${zahl(p.lambda, 3)} W/(mK).`, [{ id: 'd', name: 'Plattendicke bestellen', opt: dicken.map((x) => [x, `${x} mm`, `${zahl(9 + x * 0.09, 0)} € je m²`]) }], (a) => {
      const x = Number(a.d), u = 1 / (1 / p.u + x / 1000 / p.lambda); werte.push(['Dämmdicke', `${x} mm`], ['U-Wert neu', `${zahl(u, 2)} W/(m²K)`]); if (x / 1000 < soll - 0.0005) m.push({ id: 'uwert', wert: `${zahl(u, 2)} W/(m²K), erlaubt 0,24` });
      ph = 'kleber'; api.info('Plattenrückseite, 100 × 50 cm. Zieh den Klebemörtel mit dem Finger auf.');
      api.knoepfe([['Abkratzen', () => { d.fill(0); Ton.dumpf(); }], ['Andrücken', () => {
        const an = d.filter((v) => v > 0.4).length / d.length; if (an < 0.08) { api.info('Ohne Kleber hält sie nicht.'); Ton.nein(); return; }
        let ring = 0, um = 0; for (let x = 0; x < W; x++) [0, 1].forEach((s) => { um++; if ([0, 1, 2, 3].some((k) => d[(s ? Z - 1 - k : k) * W + x] > 0.4)) ring++; }); for (let y = 0; y < Z; y++) [0, 1].forEach((s) => { um++; if ([0, 1, 2, 3].some((k) => d[y * W + (s ? W - 1 - k : k)] > 0.4)) ring++; });
        werte.push(['Klebefläche', `${Math.round(an * 100)} %`]); if (an < 0.4) m.push({ id: 'klebearm', wert: `${Math.round(an * 100)} %, nötig 40 %` }); if (ring / um < 0.93) m.push({ id: 'kamin', wert: `der Rand ist nur zu ${Math.round(ring / um * 100)} % geschlossen` }); api.fertig({ werte, m });
      }, 'blau']]);
    });
    const g = () => { const h = Math.min(api.H - 90, 330); return { x: 14, y: (api.H - h) / 2, b: 332, h }; };
    const auf = (q) => { if (ph !== 'kleber') return; const k = g(), x = (q[0] - k.x) / k.b * W, y = (q[1] - k.y) / k.h * Z; for (let j = 0; j < Z; j++) for (let i = 0; i < W; i++) { const e = Math.hypot(i + 0.5 - x, j + 0.5 - y); if (e < 2.1) d[j * W + i] = Math.min(1, d[j * W + i] + 0.4); } Ton.rausch(500, 0.03); };
    return {
      stand: () => ({ ph, d, W, Z, g: g(), soll }), ab: auf, zug: auf, auf: () => Ton.rausch(0),
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#aeb6bc'); const k = g(); kasten(c, k.x + 5, k.y + 7, k.b, k.h, 'rgba(0,0,0,.2)', 3); kasten(c, k.x, k.y, k.b, k.h, '#eef0f0', 3);
        for (let i = 0; i < 90; i++) kreis(c, k.x + 6 + (i * 71) % (k.b - 12), k.y + 6 + (i * 43) % (k.h - 12), 2, '#dde1e3');
        const bw = k.b / W, bh = k.h / Z; for (let j = 0; j < Z; j++) for (let i = 0; i < W; i++) { const v = d[j * W + i]; if (v > 0.1) kreis(c, k.x + (i + 0.5) * bw, k.y + (j + 0.5) * bh + 1.5, bw * 0.78 * v, '#77706a'); } for (let j = 0; j < Z; j++) for (let i = 0; i < W; i++) { const v = d[j * W + i]; if (v > 0.1) kreis(c, k.x + (i + 0.5) * bw, k.y + (j + 0.5) * bh, bw * 0.66 * v, (i + j) % 2 ? '#a19a91' : '#aaa39a'); }
      },
    };
  };
})();
