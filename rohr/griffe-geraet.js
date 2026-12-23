/* Handgriffe an Geräten: tauschen, füllen, entlüften, Vordruck, Abgleich, Heizkurve, Siphon, Spirale, Kartusche, Spülkasten, WC. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, wahl, zahl, dreher } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, verlauf, anzeige, staub, uhr, kacheln, rohr, mutter } = Hand.zeichen;

  // ---------- Gerät zwischen zwei Verschraubungen tauschen ----------
  SPIELE.tausch = (p, api) => {
    const mu = [{ fest: 1, zug: 0, dicht: 'alt' }, { fest: 1, zug: 0, dicht: 'alt' }]; let gegen = false, alt = true, dran = true, dreck = p.sieb ? 1 : 0, pfeil = p.sieb ? 0 : ri(0, 1), an = -1, verdreht = 0, w = 0, rat = 0; const st = staub();
    const Y = () => api.H * 0.4, MX = [92, 268], was = p.was || 'Pumpe';
    api.info(`Muttern mit dem Schlüssel hin und her drehen: links aufmachen, rechts zu. Ohne Gegenhalten dreht sich das Rohr mit.`);
    let zu = false; const ab = () => mu.every((m) => m.fest <= 0), kn = () => api.knoepfe([[gegen ? 'Hält gegen' : 'Gegenhalten', () => { gegen = !gegen; Ton.klick(); kn(); }, gegen ? 'an' : ''], [zu ? 'Dreht zu' : 'Dreht auf', () => { zu = !zu; Ton.raste(); kn(); }], dran ? [p.sieb ? 'Sieb heraus' : 'Ausbauen', () => { if (!ab()) { api.info('Das hängt noch an den Muttern.'); Ton.nein(); return; } dran = false; Ton.klong(); kn(); api.info(p.sieb ? 'Sieb sauber reiben. Dichtungen antippen wechselt sie.' : 'Dichtungen antippen wechselt sie. Das neue Teil antippen dreht es um.'); }] : ['Einsetzen', () => { dran = true; alt = false; zu = true; Ton.klong(); kn(); }], ['Fertig', () => {
      if (!dran || alt && !p.sieb) { api.info(`${was} ist noch nicht getauscht.`); Ton.nein(); return; } if (p.sieb && alt) { api.info('Das Sieb war noch gar nicht heraus.'); Ton.nein(); return; }
      const m = [], z = mu.map((x) => x.zug), lo = z.filter((v) => v < 0.55).length, ue = z.filter((v) => v > 1.05).length, di = mu.filter((x) => x.dicht === 'alt').length;
      if (lo) m.push({ id: 'mutterlocker', wert: `${lo} von 2` }); if (ue) m.push({ id: 'ueberdreht', wert: `${ue} von 2` }); if (di) m.push({ id: 'dichtalt', wert: `${di} von 2` }); if (pfeil) m.push({ id: 'verkehrt', wert: '' }); if (verdreht > 0.6) m.push({ id: 'verdreht', wert: '' }); if (dreck > 0.25) m.push({ id: 'siebdreck', wert: `${Math.round(dreck * 100)} % noch zu` });
      api.fertig({ werte: [['Muttern', lo ? 'von Hand' : 'fest']], m, guete: 100 - lo * 25 - ue * 20 - di * 20 - pfeil * 50 - (verdreht > 0.6 ? 20 : 0) - dreck * 40 });
    }, 'blau']]); kn();
    return {
      stand: () => ({ mu, gegen, zu, dran, alt, pfeil, dreck, Y: Y(), MX, verdreht }),
      ab: (q) => {
        an = MX.findIndex((x) => Math.abs(q[0] - x) < 46 && Math.abs(q[1] - Y()) < 130); rat = 0; if (dran) return;
        const d = MX.findIndex((x) => Math.hypot(q[0] - x, q[1] - Y()) < 34); if (d >= 0) { mu[d].dicht = mu[d].dicht === 'alt' ? 'neu' : 'neu'; Ton.klopf(); an = -1; return; }
        if (!p.sieb && Math.hypot(q[0] - 180, q[1] - Y() - 150) < 62) { pfeil = pfeil ? 0 : 1; Ton.klong(); }
      }, auf: () => { an = -1; Ton.rausch(0); },
      zug: (q, d) => {
        if (!dran && p.sieb && Math.hypot(q[0] - 180, q[1] - Y() - 150) < 80) { dreck = Math.max(0, dreck - Math.hypot(...d) / 1900); st.neu(q[0], q[1], 1, '#6b4a2c'); Ton.rausch(1800, 0.02); return; }
        if (an < 0 || !dran) return; const v = d[1] / 60, m = mu[an]; w = enge(w + v, -0.7, 0.7); const zieh = v > 0; if (!zieh) { rat += -v; if (rat > 0.12) { rat = 0; Ton.raste(); } return; }
        if (!gegen) { verdreht += v * (zu ? enge(m.zug, 0, 1) : m.fest > 0.75 ? 1 : 0) * 0.8; }
        if (zu) { if (m.fest < 1) m.fest = Math.min(1, m.fest + v * 0.32); else { const a = m.zug; m.zug = Math.min(1.3, m.zug + v * 0.24 * (1 - m.zug * 0.45)); if (m.zug > 0.55) { Ton.ton(120 + m.zug * 90, 0.05, 'sawtooth', 0.04); ruck(8); } if (a <= 1.05 && m.zug > 1.05) { Ton.krach(); ruck(80); } } } else { m.zug = 0; m.fest = Math.max(0, m.fest - v * (m.fest > 0.75 ? 0.13 : 0.34)); }
      },
      zeichne(c, dt, t, H) {
        const y = Y(); kacheln(c, H, 52); c.save(); c.translate(0, 0); rohr(c, -900, y - 19, 966, 38, ['#eeb48a', '#c97f4e', '#8a4f2c']); rohr(c, 294, y - 19, 900, 38, ['#eeb48a', '#c97f4e', '#8a4f2c']);
        const teil = (x, yy, neu, um) => {
          c.save(); c.translate(x, yy); if (um) c.scale(-1, 1);
          if (p.sieb) { kasten(c, -66, -24, 132, 48, verlauf(c, 0, -24, 0, 24, '#f6dc8f', '#d9a83f', '#94691a'), 8); kasten(c, -30, 14, 60, 64, verlauf(c, -30, 0, 30, 0, '#94691a', '#f0cd74', '#a87a22'), 8); }
          else if (/gefäß/i.test(was)) { kasten(c, -66, -16, 132, 32, F.messing, 6); c.beginPath(); c.ellipse(0, 70, 74, 58, 0, 0, 7); c.fillStyle = verlauf(c, -70, 0, 70, 0, '#8f1f14', '#e2553c', '#8f1f14'); c.fill(); kasten(c, -74, 66, 148, 6, '#7c1a10'); }
          else if (/ventil|gruppe|klappe/i.test(was)) { kasten(c, -66, -22, 132, 44, verlauf(c, 0, -22, 0, 22, '#f6dc8f', '#d9a83f', '#94691a'), 7); kasten(c, -18, -66, 36, 50, F.messing, 5); kasten(c, -26, -84, 52, 24, F.rot, 7); }
          else if (/druckminderer/i.test(was)) { kasten(c, -66, -22, 132, 44, verlauf(c, 0, -22, 0, 22, '#f6dc8f', '#d9a83f', '#94691a'), 7); kasten(c, -28, -80, 56, 66, '#33464b', 8); kasten(c, -24, 18, 48, 54, 'rgba(190,220,230,.8)', 6); }
          else { kasten(c, -66, -26, 132, 52, verlauf(c, 0, -26, 0, 26, '#6f7c7e', '#4a5759'), 7); kreis(c, 0, 0, 58, neu ? '#17806f' : '#7a3b2d'); kreis(c, 0, 0, 44, neu ? '#1ea48e' : '#93503f'); kasten(c, -24, -12, 48, 24, '#0c2f33', 4); }
          linie(c, [[-22, 0], [20, 0]], '#fff', 4); flaeche(c, [[14, -9], [32, 0], [14, 9]], '#fff'); if (!neu) { c.globalAlpha = 0.45; for (let i = 0; i < 9; i++) kreis(c, -52 + i * 13, 8 + (i * 37 % 17), 4 + i % 3, '#dfe9e4'); c.globalAlpha = 1; } c.restore();
        };
        text(c, 'Fließrichtung', 40, y - 48, 13, '#33524f', 'center'); linie(c, [[10, y - 32], [62, y - 32]], '#33524f', 3); flaeche(c, [[60, y - 39], [74, y - 32], [60, y - 25]], '#33524f');
        if (dran) teil(180, y, !alt, alt ? 0 : pfeil); else if (p.sieb) { const sy = y + 150; kasten(c, 142, sy - 54, 76, 108, '#c9d1c9', 12); for (let i = 0; i < 7; i++) for (let k = 0; k < 10; k++) kreis(c, 151 + i * 10, sy - 45 + k * 10, 2.6, '#7b8a85'); c.globalAlpha = dreck; kasten(c, 142, sy - 54, 76, 108, '#5a3d22', 12); c.globalAlpha = 1; } else teil(180, y + 150, true, pfeil);
        MX.forEach((x, i) => { const m = mu[i]; if (dran || i === 9) { mutter(c, x + (m.fest < 0.02 ? (i ? 16 : -16) : 0), y, 38, 62, (m.fest * 9 + m.zug) * (i ? 1 : -1)); } else { kreis(c, x, y, 25, m.dicht === 'alt' ? '#8b7a5c' : '#2f9e78'); kreis(c, x, y, 13, F.kachel); if (m.dicht === 'alt') linie(c, [[x + 14, y - 16], [x + 22, y - 5]], '#4a3a20', 3); }
          if (gegen && dran) { c.save(); c.translate(x + (i ? 34 : -34), y); kasten(c, -9, -110, 18, 88, '#5d7278', 6); kasten(c, -17, -34, 34, 68, '#5d7278', 7); c.restore(); } });
        if (dran && an >= 0) { c.save(); c.translate(MX[an], y); c.rotate(w * 0.6); kasten(c, -11, 24, 22, 150, F.rot, 8); kasten(c, -23, -36, 46, 72, 'rgba(60,82,88,.55)', 9); c.restore(); }
        st.mal(c, dt); anzeige(c, H - 56, MX.map((_, i) => [i ? 'Rechte Mutter' : 'Linke Mutter', !dran ? (mu[i].dicht === 'alt' ? 'alte Dichtung' : 'neue Dichtung') : mu[i].fest <= 0 ? 'offen' : mu[i].fest < 1 ? 'läuft leicht' : mu[i].zug < 0.25 ? 'liegt an' : mu[i].zug < 0.55 ? 'zieht an' : mu[i].zug < 1.05 ? 'fest' : 'knirscht']));
      },
    };
  };

  // ---------- Anlage füllen ----------
  SPIELE.fuellen = (p, api) => {
    const [von, bis] = p.ziel || [1.3, 1.5], max = 4; let druck = p.start ?? 0.4, zeiger = druck, hahn = 0, schlauch = 0, ablass = false, auf = false, blasen = [], sv = 0, zieht = false;
    api.info(p.text || `Kalte Anlage, höchster Heizkörper 7 m über dem Manometer. Hebel nach unten öffnet den Füllhahn.`);
    const kn = () => api.knoepfe([['Schlauch entlüften', () => { schlauch = Math.min(1, schlauch + 0.5); Ton.rausch(1500, 0.05); setTimeout(() => Ton.rausch(0), 350); }], ['Ablassen', 0, '', (a) => { ablass = a; }], ['Hahn zu, fertig', () => { hahn = 0; const m = []; if (schlauch < 1) m.push({ id: 'schlauchluft', wert: '' }); if (druck < von - 0.03) m.push({ id: 'zuwenig', wert: `${zahl(druck, 2)} bar` }); if (druck > bis + 0.03) m.push({ id: 'zuviel', wert: `${zahl(druck, 2)} bar` }); const mi = (von + bis) / 2, e = Math.max(0, Math.abs(druck - mi) - (bis - von) / 2); api.fertig({ werte: [['Druck', `${zahl(druck, 1)} bar`]], druck, m, guete: 100 - e * 120 - (schlauch < 1 ? 20 : 0) - sv * 15 - Math.min(20, Math.abs(druck - mi) * 40) }); }, 'blau']]); kn();
    return {
      stand: () => ({ druck, zeiger, hahn, schlauch, von, bis }), ab: () => { zieht = true; }, auf: () => { zieht = false; }, zug: (q, d) => { hahn = enge(hahn + d[1] / 110, 0, 1); if (hahn > 0 && !schlauch && !auf) auf = true; },
      zeichne(c, dt, t, H) {
        if (hahn > 0.03) { druck += hahn * hahn * 0.42 * dt * enge((5 - druck) / 3, 0, 1); Ton.rausch(400 + hahn * 1500, hahn * 0.06); } else if (!ablass) Ton.rausch(0); if (ablass) { druck = Math.max(0, druck - dt * 0.35); Ton.rausch(700, 0.05); } if (druck > 3) { druck = 2.75; sv++; Ton.krach(); api.info('Das Sicherheitsventil hat abgeblasen.'); }
        zeiger += (druck - zeiger) * Math.min(1, dt * 0.95); // das Manometer hinkt nach
        kacheln(c, H, 56); uhr(c, 180, H * 0.27, Math.min(96, H * 0.22), zeiger, max, 'bar'); rohr(c, 162, H * 0.27 + Math.min(96, H * 0.22) + 4, 36, 60, ['#f6dc8f', '#d9a83f', '#94691a']);
        const y = H * 0.68; rohr(c, -900, y - 20, 2200, 40, ['#8fc4ec', F.kalt, '#174f80']); kasten(c, 140, y - 30, 80, 60, F.messing, 8); kreis(c, 180, y, 24, '#8f6a1e'); c.save(); c.translate(180, y); c.rotate(hahn * Math.PI / 2 - Math.PI / 2 + Math.PI / 2); kasten(c, -10, -12, 128, 24, F.rot, 8); c.restore();
        if (hahn > 0.03 && schlauch < 1 && Math.random() < dt * 14) blasen.push([rnd(-10, 130), y + rnd(-9, 9)]); blasen = blasen.filter((b) => { b[0] += dt * 190; kreis(c, b[0], b[1], 4, 'rgba(255,255,255,.75)'); return b[0] < 380; });
        anzeige(c, H - 56, [['Füllhahn', hahn < 0.03 ? 'zu' : `${Math.round(hahn * 100)} % offen`], ['Schlauch', schlauch < 1 ? 'Luft drin' : 'voll Wasser']]);
      },
    };
  };

  // ---------- Heizkörper entlüften ----------
  SPIELE.entlueften = (p, api) => {
    const luft0 = rnd(4, 8); let luft = luft0, auf = 0, becher = 0, druck = p.druck ?? 1.5, boden = 0; const tr = []; const mitte = () => [180, api.H * 0.36], d = dreher(mitte);
    api.info('Entlüftungsschlüssel drehen: linksherum auf, rechtsherum zu. Der Becher fasst einen Viertelliter.');
    api.knoepfe([['Becher ausleeren', () => { becher = 0; Ton.klong(); }], ['Fertig', () => { if (auf > 0.04) { api.info('Das Ventil ist noch offen.'); Ton.nein(); return; } const m = []; if (luft > 0.3) m.push({ id: 'restluft', wert: `etwa ${Math.round(luft / luft0 * 100)} % der Luft` }); if (boden > 0.03) m.push({ id: 'nassboden', wert: `${Math.round(boden * 250)} ml am Boden` }); api.fertig({ werte: [['Druck danach', `${zahl(druck)} bar`]], m, druck, guete: 100 - luft / luft0 * 70 - Math.min(40, boden * 60) - Math.max(0, becher + boden - 0.35) * 12 }); }, 'blau']]);
    return {
      stand: () => ({ luft, auf, becher, boden, mitte: mitte() }), ab: (q) => d.ab(q), zug: (q) => { auf = enge(auf - d.zug(q) / 5, 0, 1); },
      zeichne(c, dt, t, H) {
        const [x, y] = mitte(); let was = 0; if (auf > 0.04 && druck > 0.1) { const f = auf * druck; if (luft > 0) { luft = Math.max(0, luft - f * dt * 1.15); druck -= f * dt * 0.02; was = luft < luft0 * 0.35 && Math.sin(t * 23 + Math.sin(t * 7) * 3) > luft / luft0 * 2.2 ? 2 : 1; } else was = 3; if (was > 1) { const v = f * dt * (was === 3 ? 0.42 : 0.2); druck -= v * 0.25; if (becher < 1) becher += v; else boden += v; } } Ton.rausch(was === 1 ? 6500 : was === 2 ? 3000 : was === 3 ? 900 : 0, 0.05 * auf + 0.012);
        kasten(c, -900, 0, 2200, H, '#dfe5d8'); kasten(c, -900, H - 80, 2200, 80, '#b98d57'); kasten(c, -900, y - 62, 1094, H - y - 60, verlauf(c, 0, y - 62, 0, H - 120, '#fff', '#dbe2e2'), 14); for (let i = 0; i < 8; i++) kasten(c, -6 + i * 26, y + 40, 9, H - y - 190, '#cfd8d8', 4); kasten(c, 150, y - 26, 60, 52, F.chrom, 8);
        c.save(); c.translate(x, y); c.rotate(-auf * 5); kasten(c, -10, -10, 20, 20, F.messing, 3); kasten(c, -46, -10, 92, 20, F.kreppe, 9); kreis(c, 0, 0, 13, '#cda52f'); c.restore();
        const sx = 210; if (was === 1) for (let i = 0; i < 5; i++) { const u = (t * 3 + i / 5) % 1; linie(c, [[sx + u * 46, y + 14 + u * 10], [sx + 8 + u * 52, y + 15 + u * 12]], `rgba(120,150,150,${0.7 - u * 0.7})`, 2); } if (was > 1) { c.beginPath(); c.moveTo(sx, y + 16); c.quadraticCurveTo(sx + 34 + auf * 14, y + 20, sx + 42 + auf * 16, H - 170); c.strokeStyle = '#4fa8e6'; c.lineWidth = was === 3 ? 6 : 3 + Math.sin(t * 60) * 2; c.stroke(); }
        kasten(c, 226, H - 186, 74, 104, 'rgba(255,255,255,.55)', 6); const h = Math.min(1, becher) * 92; kasten(c, 230, H - 88 - h, 66, h, 'rgba(60,150,215,.75)', 4); if (boden > 0.02) { c.beginPath(); c.ellipse(262, H - 74, 30 + Math.min(110, boden * 90), 9, 0, 0, 7); c.fillStyle = 'rgba(60,150,215,.6)'; c.fill(); }
        anzeige(c, H - 54, [['Ventil', auf < 0.04 ? 'zu' : auf < 0.4 ? 'ein Spalt' : 'weit offen'], ['Anlagendruck', `${zahl(druck, 2)} bar`]]);
      },
    };
  };

  // ---------- Vordruck im Ausdehnungsgefäß ----------
  SPIELE.vordruck = (p, api) => {
    const hoehe = p.hoehe || ri(5, 12), ziel = hoehe / 10 + 0.3; let gas = p.gas ?? rnd(0, 0.4), leer = false, uhrw = 0, kolben = 0, an = 'pumpe', pruef = 0, anz = 0; const wasser = rnd(1.1, 1.5);
    api.info(`Höchster Heizkörper ${hoehe} m über dem Gefäß. Griff auf und ab pumpen. Zum Ablesen muss der Druckprüfer aufs Ventil.`);
    const kn = () => api.knoepfe([[leer ? 'Wasserseite leer' : 'Wasser ablassen', () => { leer = true; Ton.rausch(900, 0.05); setTimeout(() => Ton.rausch(0), 500); kn(); }, leer ? 'an' : ''], ['Luft ablassen', 0, '', (a) => { anz = a; Ton.rausch(a ? 6000 : 0, 0.05); }], ['Druck prüfen', () => { gas = Math.max(0, gas - 0.03); uhrw = leer ? gas : Math.max(gas, wasser); pruef = 3; Ton.klick(); }], ['Fertig', () => { const m = []; if (!leer) m.push({ id: 'gegendruck', wert: '' }); if (Math.abs(gas - ziel) > 0.12) m.push({ id: 'vordruckfalsch', wert: `${zahl(gas, 2)} bar bei ${hoehe} m Höhe` }); api.fertig({ werte: [['Vordruck', `${zahl(gas)} bar`]], m, vordruck: gas, guete: 100 - Math.max(0, Math.abs(gas - ziel) - 0.04) * 160 - (leer ? 0 : 30) }); }, 'blau']]); kn();
    return {
      stand: () => ({ gas, ziel, leer, hoehe, wasser }), zug: (q, d) => { const a = kolben; kolben = enge(kolben + d[1] / 110, 0, 1); if (kolben > a) { gas += (kolben - a) * 0.075; if (!leer && kolben === 1) Ton.dumpf(); else if (kolben === 1) Ton.klopf(); } },
      zeichne(c, dt, t, H) {
        if (anz) gas = Math.max(0, gas - dt * 0.3); if (pruef > 0) pruef -= dt; kacheln(c, H, 56); const y = H * 0.34; rohr(c, 88, -10, 24, y - 74, ['#eeb48a', '#c97f4e', '#8a4f2c']); c.beginPath(); c.ellipse(100, y, 82, 88, 0, 0, 7); c.fillStyle = verlauf(c, 18, 0, 182, 0, '#8f1f14', '#e2553c', '#8f1f14'); c.fill(); kasten(c, 18, y - 4, 164, 8, '#7c1a10');
        kasten(c, 90, y + 84, 20, 18, F.messing, 3); const z = pruef > 0; if (z) { linie(c, [[100, y + 104], [100, y + 150], [208, y + 60]], '#33464b', 7); } uhr(c, 262, y - 10, 62, z ? uhrw : 0, 2.5); text(c, z ? `${zahl(uhrw, 2)} bar` : 'Prüfer ab', 262, y + 70, 17, '#123', 'center', 1);
        const py = H - 70, h = kolben * 74; kasten(c, 212, py - 100, 34, 100, F.blau, 6); kasten(c, 224, py - 190 + h, 10, 96, F.chrom); kasten(c, 192, py - 200 + h, 74, 18, '#33464b', 9); kasten(c, 196, py - 4, 66, 10, '#33464b', 4); c.beginPath(); c.moveTo(212, py - 16); c.quadraticCurveTo(120, py, 100, y + 104); c.strokeStyle = z ? 'rgba(51,70,75,.25)' : '#33464b'; c.lineWidth = 7; c.stroke();
        anzeige(c, H - 54, [['Wasserseite', leer ? 'leer' : 'unter Druck'], ['Höhe', `${hoehe} m`]]);
      },
    };
  };

  // ---------- Hydraulischer Abgleich ----------
  SPIELE.abgleich = (p, api) => {
    const N = 4, nam = p.namen || ['Küche', 'Wohnen', 'Bad', 'Schlafen'], weit = [rnd(0.05, 0.1), rnd(0.3, 0.45), rnd(0.6, 0.9), rnd(1.3, 1.8)], ven = [1, 1, 1, 1], T = [45, 40, 35, 30]; let an = -1, zeit = 0;
    const soll = () => { const g = ven.map((v, i) => 1 / Math.sqrt(weit[i] + 0.05 / Math.max(0.03, v) ** 2)), G = g.reduce((a, b) => a + b, 0), Q = Math.sqrt(2.5 / (0.09 + 1 / G ** 2)) * 47; return g.map((x) => 20 + 35 * Math.exp(-40 / (Math.max(2, Q * x / G) * 1.163))); };
    { const s = soll(); for (let i = 0; i < N; i++) T[i] = s[i]; }
    api.info('Rücklaufventile drosseln, bis alle Heizkörper gleich warm zurücklaufen. Vorlauf 55 °C. Was du einem wegnimmst, bekommen die anderen.');
    api.knoepfe([['Fertig eingestellt', () => { const s = soll(), sp = Math.max(...s) - Math.min(...s), m = []; if (sp > 3) m.push({ id: 'unabgeglichen', wert: `${zahl(sp)} K zwischen wärmstem und kältestem Rücklauf` }); if (Math.max(...ven) < 0.7) m.push({ id: 'allegedrosselt', wert: `weitestes Ventil ${Math.round(Math.max(...ven) * 100)} % offen` }); api.fertig({ werte: [['Unterschied', `${zahl(sp)} K`]], m, ven: [...ven], guete: 104 - sp * 7 - Math.max(0, 0.7 - Math.max(...ven)) * 60 - Math.max(0, zeit - 90) * 0.1 }); }, 'blau']]);
    const B = () => (api.H - 80) / N;
    return {
      stand: () => ({ ven, T, soll: soll(), B: B() }), ab: (q) => { an = enge(Math.floor((q[1] - 8) / B()), 0, N - 1); }, auf: () => { an = -1; }, zug: (q, d) => { if (an < 0) return; const a = Math.round(ven[an] * 20); ven[an] = enge(ven[an] + d[0] / 230, 0.05, 1); if (a !== Math.round(ven[an] * 20)) Ton.raste(); },
      zeichne(c, dt, t, H) {
        zeit += dt; const s = soll(), b = B(); kasten(c, -900, 0, 2200, H, '#dfe5d8');
        for (let i = 0; i < N; i++) { T[i] += (s[i] - T[i]) * Math.min(1, dt * 0.8); const y = 8 + i * b, w = enge((T[i] - 25) / 25, 0, 1), f = `rgb(${70 + w * 160},${120 - w * 40},${190 - w * 140})`; kasten(c, 10, y + 4, 340, b - 8, '#f6f8f3', 8); const hh = Math.min(62, b - 26); kasten(c, 20, y + 12, 108, hh, '#fff', 6); for (let k = 0; k < 9; k++) kasten(c, 26 + k * 11.5, y + 17, 7, hh - 10, verlauf(c, 0, y + 17, 0, y + hh + 7, '#d8452f', f), 3); text(c, nam[i], 142, y + 22, 16, '#123', 'left', 1); text(c, `${zahl(T[i])} °C zurück`, 338, y + 22, 16, '#123', 'right', 1); const sy = y + Math.max(46, b * 0.62); kasten(c, 142, sy - 5, 196, 10, '#c9d3cb', 5); kasten(c, 142, sy - 5, 196 * ven[i], 10, F.messing, 5); kreis(c, 142 + 196 * ven[i], sy, 14, an === i ? F.blau : '#33464b'); text(c, `${Math.round(ven[i] * 100)} %`, 142 + 196 * ven[i] > 190 ? 142 + 196 * ven[i] - 24 : 142 + 196 * ven[i] + 24, sy - 1 + (b > 90 ? 22 : 18), 13, '#33524f', 'center'); }
      },
    };
  };

  // ---------- Heizkurve ----------
  SPIELE.kurve = (p, api) => {
    const fl = !!p.flach, nS = fl ? rnd(0.35, 0.5) : rnd(1.05, 1.35), pS = rnd(-1, 3), AUS = [-10, 0, 10]; let n = fl ? 1.2 : 0.7, niv = ri(-3, 4), woche = [], an = 0;
    const vl = (a, k, e) => 20 + e + k * (20 - a) * (1.12 - (20 - a) * 0.004), brauch = (a) => vl(a, nS, pS), raum = (a) => 20.5 + (vl(a, n, niv) - brauch(a)) / (brauch(a) - 20) * (20 - a) * 0.8;
    const test = () => { woche.push([n, niv, AUS.map(raum)]); woche = woche.slice(-3); anz++; Ton.hell(); }; let anz = -1; test();
    api.info(`${fl ? 'Wärmepumpe mit Fußbodenheizung' : 'Heizkörper'}. Neigung wirkt vor allem bei Kälte, Niveau verschiebt alles. Ziel sind 20 bis 21 °C bei jedem Wetter.`);
    api.knoepfe([['Eine Woche abwarten', () => test()], ['So lassen', () => { const r = AUS.map(raum), ab = Math.max(...r.map((x) => Math.abs(x - 20.5))), m = []; if (ab > 1) m.push({ id: 'kurvefalsch', wert: AUS.map((a, i) => `${a} °C: ${zahl(r[i])}`).join(', ') }); if (anz > 5) m.push({ id: 'langgesucht', wert: `${anz} Wochen` }); api.fertig({ werte: [['Neigung', zahl(n, 2)], ['Niveau', `${niv > 0 ? '+' : ''}${Math.round(niv)} K`]], m, guete: 105 - ab * 28 - anz * 5 }); }, 'blau']]);
    const gy = () => Math.min(230, api.H * 0.46), sy = (i) => gy() + 46 + i * 46;
    return {
      stand: () => ({ n, niv, nS, pS, sy: [sy(0), sy(1)], anz }), ab: (q) => { an = q[1] > sy(0) - 24 ? (q[1] < (sy(0) + sy(1)) / 2 ? 1 : 2) : 0; }, zug: (q, d) => { if (an === 1) { const a = Math.round(n * 20); n = enge(n + d[0] / 230 * 1.6, 0.2, 1.8); if (a !== Math.round(n * 20)) Ton.raste(); } if (an === 2) { const a = Math.round(niv); niv = enge(niv + d[0] / 230 * 20, -10, 10); if (a !== Math.round(niv)) Ton.raste(); } },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#eef3ee'); const h = gy(), X = (a) => 46 + (20 - a) / 30 * 296, Yv = (v) => h - (v - 20) / 60 * (h - 24); for (let v = 20; v <= 80; v += 10) { linie(c, [[46, Yv(v)], [342, Yv(v)]], '#cfdcd4', 1); text(c, `${v}°`, 38, Yv(v), 12, '#48605b', 'right'); } for (let a = 20; a >= -10; a -= 10) { linie(c, [[X(a), 20], [X(a), h]], '#cfdcd4', 1); text(c, `${a}°`, X(a), h + 13, 12, '#48605b', 'center'); } text(c, 'Vorlauf', 48, 12, 12.5, '#48605b'); text(c, 'außen', 342, h - 10, 12.5, '#48605b', 'right');
        linie(c, Array.from({ length: 31 }, (_, i) => [X(20 - i), enge(Yv(vl(20 - i, n, niv)), 18, h)]), F.warm, 4);
        [['Neigung', (n - 0.2) / 1.6, zahl(n, 2)], ['Niveau', (niv + 10) / 20, `${niv > 0 ? '+' : ''}${Math.round(niv)} K`]].forEach(([nm, f, w], i) => { const y = sy(i); text(c, nm, 14, y, 15, '#123', 'left', 1); text(c, w, 346, y, 15, '#123', 'right', 1); kasten(c, 88, y - 4, 196, 8, '#c9d3cb', 4); kreis(c, 88 + 196 * f, y, 14, '#33464b'); });
        const ty = sy(1) + 38; text(c, 'Raum bei', 14, ty, 13, '#48605b'); AUS.forEach((a, i) => text(c, `${a} °C`, 160 + i * 76, ty, 13, '#48605b', 'center')); woche.forEach((w, k) => { const y = ty + 24 + k * 25; if (y > H - 8) return; text(c, `${zahl(w[0], 2)} / ${Math.round(w[1])}`, 14, y, 14, '#48605b'); w[2].forEach((r, i) => text(c, `${zahl(r)}°`, 160 + i * 76, y, 16, Math.abs(r - 20.5) > 1 ? (r > 20.5 ? '#b8371f' : '#1f69a8') : '#12734f', 'center', 1)); });
      },
    };
  };

  // ---------- Siphon reinigen ----------
  SPIELE.siphon = (p, api) => {
    let kuebel = [290, 0], phase = 0, dreck = 1, ring = 0, nass = false, an = null, zu = [0, 0], auf = [1, 1], gez = 0; const st = staub(), Y = () => api.H * 0.36, MU = () => [[180, Y() - 20], [180, Y() + 66]];
    const ds = [0, 1].map((i) => dreher(() => MU()[i]));
    api.info('Überwurfmuttern mit der Hand drehen, linksherum auf. Der Kübel lässt sich verschieben.');
    const kn = () => api.knoepfe(phase === 1 ? [['Zusammenstecken', () => { phase = 2; Ton.klong(); kn(); api.info('Muttern rechtsherum handfest zudrehen.'); }, 'blau']] : phase === 2 ? [['Noch einmal öffnen', () => { phase = 1; zu = [0, 0]; Ton.raste(); kn(); api.info('Topf ausreiben, Keilring antippen dreht ihn um.'); }], ['Wasser laufen lassen', () => {
      const m = [], lo = zu.filter((z) => z < 0.6).length, ue = zu.filter((z) => z > 1.08).length; if (dreck > 0.2) m.push({ id: 'siphondreck', wert: `${Math.round(dreck * 100)} % noch drin` }); if (ring) m.push({ id: 'keilring', wert: '' }); if (lo) m.push({ id: 'siphonlocker', wert: `${lo} von 2 Muttern` }); if (ue) m.push({ id: 'plastikbruch', wert: `${ue} von 2 Muttern` }); if (nass) m.push({ id: 'nassboden', wert: 'der ganze Inhalt' });
      api.fertig({ werte: [['Topf', dreck > 0.2 ? 'halb sauber' : 'sauber']], m, guete: 100 - dreck * 45 - ring * 30 - lo * 20 - ue * 25 - (nass ? 20 : 0) });
    }, 'blau']] : []); kn();
    const oeffne = () => { if (Math.abs(kuebel[0] - 180) > 40) { nass = true; Ton.krach(); api.info('Der Inhalt ist auf dem Boden. Topf ausreiben, Keilring antippen dreht ihn um.'); } else api.info('Topf ausreiben, Keilring antippen dreht ihn um.'); phase = 1; ring = ri(0, 1); kn(); };
    return {
      stand: () => ({ phase, dreck, ring, nass, auf, zu, MU: MU(), kuebel, topf: [110, Y() + 150], ringort: [262, Y() + 40] }),
      ab: (q) => { an = null; if (q[1] > api.H - 150 && phase !== 1) { an = 'k'; return; } if (phase === 1) { if (Math.hypot(q[0] - 262, q[1] - Y() - 40) < 44) { ring = ring ? 0 : 1; Ton.klopf(); } return; } const i = q[1] < Y() + 24 ? 0 : 1; an = i; ds[i].ab(q); }, auf: () => { an = null; Ton.rausch(0); },
      zug: (q, d) => {
        if (an === 'k') { kuebel[0] = enge(kuebel[0] + d[0], 40, 320); return; } if (phase === 1) { if (Math.hypot(q[0] - 110, q[1] - Y() - 150) < 74) { dreck = Math.max(0, dreck - Math.hypot(...d) / 1700); st.neu(q[0], q[1], 1, '#4d4a33'); Ton.rausch(1200, 0.02); } return; }
        if (an === null) return; const w = ds[an].zug(q); if (phase === 0) { auf[an] = enge(auf[an] + w / 9, 0, 1); gez += Math.abs(w); if (gez > 0.6) { gez = 0; Ton.raste(); } if (auf[0] <= 0 && auf[1] <= 0) oeffne(); } else { const a = zu[an]; zu[an] = enge(a + w / 9 * (a > 0.6 ? 0.45 : 1), 0, 1.25); if (zu[an] > 0.6 && w > 0) { Ton.ton(150 + zu[an] * 80, 0.04, 'sawtooth', 0.025); } if (a <= 1.08 && zu[an] > 1.08) { Ton.krach(); ruck(90); } }
      },
      zeichne(c, dt, t, H) {
        const y = Y(); kacheln(c, H, 54); kasten(c, -900, H - 60, 2200, 60, '#9db3aa'); c.beginPath(); c.ellipse(180, -6, 150, y * 0.52, 0, 0, Math.PI); c.fillStyle = F.keramik; c.fill(); c.strokeStyle = '#cfdad4'; c.lineWidth = 2; c.stroke(); kasten(c, 160, y * 0.46, 40, y * 0.5 - 20, verlauf(c, 160, 0, 200, 0, '#dfe5e6', '#fff', '#b4bfc1')); rohr(c, 200, y + 4, 900, 30, ['#fff', '#d9e0e0', '#aab6b6']);
        const topf = (x, yy) => { kasten(c, x - 34, yy - 40, 68, 84, verlauf(c, x - 34, 0, x + 34, 0, '#c4cecf', '#fff', '#b4bfc1'), 14); };
        if (phase === 1) { topf(110, y + 150); kasten(c, 84, y + 114, 52, 66, '#6f7a78', 10); c.globalAlpha = dreck; kasten(c, 84, y + 114, 52, 66, '#3d3a26', 10); for (let i = 0; i < 12; i++) kreis(c, 90 + i * 37 % 42, y + 120 + i * 23 % 54, 6, '#5b5534'); c.globalAlpha = 1; c.save(); c.translate(262, y + 40); flaeche(c, ring ? [[-34, 14], [34, 14], [22, -14], [-22, -14]] : [[-22, 14], [22, 14], [34, -14], [-34, -14]], '#33464b'); c.restore(); linie(c, [[262, y + 66], [262, y + 92]], '#33524f', 3); flaeche(c, [[254, y + 90], [270, y + 90], [262, y + 102]], '#33524f'); text(c, 'zur Dichtfläche', 262, y + 118, 13, '#33524f', 'center'); }
        else { kasten(c, 146, y - 6, 68, 60, verlauf(c, 146, 0, 214, 0, '#c4cecf', '#fff', '#b4bfc1'), 6); topf(180, y + 108); MU().forEach(([x, yy], i) => { const w = phase ? zu[i] * 9 : auf[i] * 9; c.save(); mutter(c, x, yy, 86, 28, w, ['#fff', '#e3eaea', '#a9b5b6']); c.restore(); }); }
        const ky = H - 62; flaeche(c, [[kuebel[0] - 42, ky - 62], [kuebel[0] + 42, ky - 62], [kuebel[0] + 32, ky], [kuebel[0] - 32, ky]], F.blau); if (phase && !nass) kasten(c, kuebel[0] - 36, ky - 44, 72, 6, '#5a6a55'); if (nass) { c.beginPath(); c.ellipse(180, H - 52, 110, 12, 0, 0, 7); c.fillStyle = 'rgba(80,85,60,.65)'; c.fill(); }
        st.mal(c, dt); if (phase !== 1) anzeige(c, H - 54, [0, 1].map((i) => [i ? 'Untere Mutter' : 'Obere Mutter', phase ? (zu[i] < 0.2 ? 'lose' : zu[i] < 0.6 ? 'greift' : zu[i] < 1.08 ? 'handfest' : 'knackt') : auf[i] <= 0 ? 'offen' : 'sitzt']));
      },
    };
  };

  // ---------- Rohrreinigungsspirale ----------
  SPIELE.spirale = (p, api) => {
    const ort = rnd(4, 7.5), dick = rnd(0.5, 0.8), boegen = [1.2, 2.8, ort - 0.9]; let x = 0, tiefst = 0, dreh = 0, spann = 0, rest = 1, knick = 0, seit = 9, schub = false, spuel = 0; const M = () => [92, api.H * 0.56], d = dreher(M);
    api.info(`${p.was || 'Abflussrohr'}. Links kurbeln, rechts die Spirale nach unten schieben oder heraufziehen. Unter Spannung nicht schieben, sonst knickt sie.`);
    api.knoepfe([['Spülen', () => { if (x > 0.4) { api.info('Die Spirale steckt noch im Rohr.'); Ton.nein(); return; } spuel = 1.8; Ton.rausch(600, 0.06); }], ['Fertig', () => { if (x > 0.4) { api.info('Die Spirale steckt noch im Rohr.'); Ton.nein(); return; } const m = []; if (rest > 0.2) m.push({ id: 'nochzu', wert: `${Math.round(rest * 100)} % vom Querschnitt` }); if (knick) m.push({ id: 'knick', wert: `${knick} Mal` }); api.fertig({ werte: [['Verstopfung bei', tiefst > ort - 0.2 ? `${zahl(ort)} m` : 'nicht erreicht']], m, guete: 100 - rest * 80 - knick * 18 }); }, 'blau']]);
    let seite = null; const wand = () => (rest > 0.12 ? ort + dick * (1 - rest) : 12);
    return {
      stand: () => ({ x, ort, rest, spann, knick, M: M() }), ab: (q) => { seite = q[0] < 185 ? 'k' : 's'; if (seite === 'k') d.ab(q); }, auf: () => { seite = null; schub = false; Ton.rausch(0); },
      zug: (q, v) => {
        if (seite === 'k') { const w = d.zug(q); dreh += w; if (Math.abs(w) > 0.01) { seit = 0; spann = Math.max(0, spann - Math.abs(w) * 0.11); if (x > wand() - 0.12 && rest > 0) { rest = Math.max(0, rest - Math.abs(w) * 0.012); x = Math.min(wand(), x + Math.abs(w) * 0.008); Ton.rausch(260, 0.05); ruck(4); if (rest <= 0.02) { rest = 0; Ton.hell(); api.info('Durch. Die Spirale geht wieder leicht.'); } } } }
        if (seite === 's') { const w = v[1] / 46; if (w < 0) { x = Math.max(0, x + w * 1.4); spann = Math.max(0, spann + w * 0.2); } else { const bogen = boegen.some((b) => Math.abs(x - b) < 0.12), an = x + w >= wand(); if (an) { spann += w * 0.75; x = wand(); } else if (bogen && seit > 0.7) { spann += w * 0.9; x += w * 0.12; } else x = Math.min(11, x + w); tiefst = Math.max(tiefst, x); if (spann > 1) { knick++; spann = 0.2; x = Math.max(0, x - 0.5); Ton.krach(); ruck(150); api.info('Die Spirale hat sich verknotet.'); } } }
      },
      zeichne(c, dt, t, H) {
        seit += dt; if (spuel > 0) { spuel -= dt; if (spuel <= 0) { Ton.rausch(0); api.info(rest > 0.2 ? 'Das Wasser steht noch.' : 'Läuft ab wie am ersten Tag.'); } }
        kacheln(c, H, 56); const [mx, my] = M(), h = H - 78, Yp = (m) => 16 + m / 8.6 * (h - 16); kasten(c, 236, 0, 64, h + 14, '#77868b'); kasten(c, 243, 0, 50, h + 14, '#2b3a3d'); boegen.forEach((b) => { kasten(c, 228, Yp(b) - 9, 80, 18, '#5f6f74', 4); });
        if (rest > 0) { c.globalAlpha = 1; const a = Yp(ort), l = Yp(ort + dick) - a, br = 25 * rest; if (tiefst > ort - 0.6) { kasten(c, 243, a, br, l + 8, '#5b5534', 6); kasten(c, 293 - br, a, br, l + 8, '#4a452a', 6); } } if (spuel > 0) kasten(c, 243, 0, 50, rest > 0.2 ? Yp(ort) : h + 14, 'rgba(79,168,230,.6)');
        const e = Yp(x); for (let y = -4; y < e; y += 6) linie(c, [[262 + Math.sin(y * 0.09 + dreh) * spann * 9, y], [274 + Math.sin(y * 0.09 + dreh) * spann * 9, y + 4]], spann > 0.7 ? '#ff9b7c' : '#d9e2e4', 3); kreis(c, 268, e, 7, '#f2f6f6');
        kreis(c, mx, my, 72, F.rot); kreis(c, mx, my, 60, '#b8402b'); kreis(c, mx, my, 20, '#33464b'); const k = [mx + Math.cos(dreh) * 52, my + Math.sin(dreh) * 52]; linie(c, [[mx, my], k], '#33464b', 13); kreis(c, ...k, 17, F.kreppe); c.beginPath(); c.moveTo(mx + 60, my - 34); c.quadraticCurveTo(200, my - 160, 268, -6); c.strokeStyle = '#d9e2e4'; c.lineWidth = 6; c.stroke();
        kasten(c, 22, my + 92, 140, 14, '#c3d0ca', 7); kasten(c, 22, my + 92, 140 * Math.min(1, spann), 14, spann > 0.7 ? F.rot : spann > 0.4 ? F.kreppe : F.gut, 7); text(c, 'Spannung', 92, my + 120, 13.5, '#33524f', 'center'); anzeige(c, H - 54, [['Im Rohr', `${zahl(x)} m`], ['Gefühl', x > wand() - 0.1 ? 'weicher Widerstand' : boegen.some((b) => Math.abs(x - b) < 0.14) ? 'hartes Eck' : 'frei']]);
      },
    };
  };

  // ---------- Kartusche oder Rückflussverhinderer in der Armatur ----------
  SPIELE.kartusche = (p, api) => {
    const koerner = Array.from({ length: 6 }, () => [rnd(-34, 34), rnd(-34, 34), 1]); let eck = [1, 1], druck = true, ring = 1, drin = 'alt', w = rnd(0.7, 5.6), zug = 0, nass = 0, an = null, spritz = 0; const M = () => [180, api.H * 0.4], d = dreher(M), da = () => koerner.filter((k) => k[2]).length;
    api.info('Kappe und Hebel sind schon ab. Ring linksherum lösen, Kartusche nach oben ziehen. Eckventile unten antippen.');
    const ab = () => Math.abs(((w + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI);
    const kn = () => api.knoepfe([['Hebel kurz öffnen', () => { if (eck[0] || eck[1]) { api.info('Es rinnt normal in das Becken.'); } else { druck = false; api.info('Ein letzter Schluck, dann ist der Druck weg.'); } Ton.rausch(700, 0.04); setTimeout(() => Ton.rausch(0), 400); }], drin === 'raus' ? ['Neue einsetzen', () => { drin = 'neu'; ring = 0; Ton.klopf(); kn(); api.info('Kartusche drehen, bis die zwei Zapfen über den Löchern stehen, dann Ring rechtsherum zu.'); }] : ['Ring', () => { an = an === 'ring' ? null : 'ring'; kn(); }, an === 'ring' ? 'an' : ''], ['Fertig', () => {
      if (drin !== 'neu') { api.info('Die alte Kartusche ist noch drin.'); Ton.nein(); return; } if (ring < 0.3) { api.info('Der Ring ist noch lose.'); Ton.nein(); return; }
      const m = []; if (nass) m.push({ id: 'dusche', wert: '' }); if (ab() > 0.16) m.push({ id: 'zapfen', wert: `${Math.round(ab() * 57)}° daneben` }); if (da()) m.push({ id: 'korn', wert: `${da()} Kalkbrösel` }); if (ring > 1.08) m.push({ id: 'ringfest', wert: '' }); if (ring < 0.7) m.push({ id: 'ringlos', wert: '' });
      api.fertig({ werte: [['Sitz', da() ? 'nicht sauber' : 'sauber']], m, guete: 100 - (nass ? 35 : 0) - Math.min(35, ab() * 60) - da() * 6 - (ring > 1.08 || ring < 0.7 ? 20 : 0) });
    }, 'blau']]); kn(); const E = () => [[90, api.H - 96], [270, api.H - 96]];
    return {
      stand: () => ({ eck, druck, ring, drin, w, ab: ab(), koerner, nass, M: M(), E: E(), an }),
      ab: (q) => { const i = E().findIndex((e) => Math.hypot(q[0] - e[0], q[1] - e[1]) < 40); if (i >= 0) { eck[i] = eck[i] ? 0 : 1; Ton.klick(); if (eck[i]) druck = true; return; } d.ab(q); if (drin === 'raus') { const [x, y] = M(); koerner.forEach((k) => { if (k[2] && Math.hypot(q[0] - x - k[0], q[1] - y - k[1]) < 20) { k[2] = 0; Ton.raste(); } }); } },
      zug: (q, v) => {
        const a = d.zug(q), [x, y] = M(); if (drin === 'raus') { koerner.forEach((k) => { if (k[2] && Math.hypot(q[0] - x - k[0], q[1] - y - k[1]) < 14) { k[2] = 0; Ton.raste(); } }); return; }
        if (an === 'ring') { const o = ring; ring = enge(ring + a / 8 * (drin === 'neu' && ring > 0.7 ? 0.5 : 1), 0, 1.25); if (o <= 1.08 && ring > 1.08) { Ton.krach(); ruck(60); } else if (Math.abs(a) > 0.05) Ton.raste(); if (o > 0 && ring <= 0 && drin === 'alt') { an = null; kn(); api.info('Der Ring ist herunten.'); if (druck) { nass = 1; spritz = 1.6; druck = false; Ton.rausch(1400, 0.12); ruck(250); api.info('<b>Wasser bis zur Decke.</b> Da war noch Druck drauf.'); eck = [0, 0]; setTimeout(() => Ton.rausch(0), 1500); } } return; }
        if (drin === 'alt') { if (ring > 0) { return; } zug += Math.max(0, -v[1]); if (zug > 90) { drin = 'raus'; an = null; Ton.klong(); kn(); api.info('Im Sitz liegt Kalk. Brösel wegwischen.'); } } else if (drin === 'neu') w += a;
      },
      zeichne(c, dt, t, H) {
        const [x, y] = M(); kacheln(c, H, 60); kasten(c, x - 100, y - 30, 200, H, verlauf(c, x - 100, 0, x + 100, 0, '#8d9a9e', '#f4f8f8', '#7e8c90')); kreis(c, x, y, 100, '#7e8c90'); kreis(c, x, y, 96, F.chrom); kreis(c, x, y, 62, '#46575b'); kreis(c, x, y, 58, F.messingD); for (const s of [-1, 1]) kreis(c, x + s * 34, y, 7, '#1d3336'); kreis(c, x, y + 22, 11, '#1d3336'); kreis(c, x - 18, y - 18, 11, '#1d3336'); kreis(c, x + 18, y - 18, 11, '#1d3336'); koerner.forEach((k) => { if (k[2] && drin === 'raus') { kreis(c, x + k[0], y + k[1], 6, '#f3f0e2'); kreis(c, x + k[0] - 1.5, y + k[1] - 1.5, 2.5, '#fff'); } });
        if (drin !== 'raus') { c.save(); c.translate(x, y - (drin === 'alt' ? zug : 0)); c.rotate(drin === 'neu' ? w : 0); kreis(c, 0, 0, 54, drin === 'alt' ? '#b9ad8c' : '#f4f6f4'); kreis(c, 0, 0, 30, drin === 'alt' ? '#9b8f6e' : '#dfe6e4'); kasten(c, -7, -34, 14, 40, '#5d7278', 4); for (const s of [-1, 1]) kreis(c, s * 46, 0, 7, F.rot); c.restore(); if (drin === 'neu') for (const s of [-1, 1]) flaeche(c, [[x + s * 78, y - 6], [x + s * 78, y + 6], [x + s * 64, y]], F.rot); }
        if (drin === 'alt' || (drin === 'neu' && ring > 0)) { c.beginPath(); c.arc(x, y, 68, 0, 7); c.strokeStyle = F.messing; c.lineWidth = 16; c.stroke(); for (let i = 0; i < 6; i++) { const a = ring * 8 + i * 1.047; kreis(c, x + Math.cos(a) * 68, y + Math.sin(a) * 68, 4, '#8f6a1e'); } }
        E().forEach(([a, b], i) => { kasten(c, a - 26, b - 16, 52, 32, F.chrom, 8); c.save(); c.translate(a, b); c.rotate(eck[i] ? 0 : Math.PI / 2); kasten(c, -30, -7, 60, 14, i ? F.kalt : F.warm, 7); c.restore(); text(c, `${i ? 'Kalt' : 'Warm'} ${eck[i] ? 'offen' : 'zu'}`, a, b + 34, 14, '#123', 'center', 1); });
        if (spritz > 0) { spritz -= dt; for (let i = 0; i < 26; i++) { const u = (t * 2 + i / 26) % 1, a = -1.57 + (i % 9 - 4) * 0.09; kreis(c, x + Math.cos(a) * u * 330, y + Math.sin(a) * u * 330, 6 + u * 7, 'rgba(79,168,230,.7)'); } }
      },
    };
  };

  // ---------- Spülkasten: Wasserstand einstellen ----------
  SPIELE.kasten = (p, api) => {
    const strich = 0.7, ueber = 0.84; let schr = rnd(0.1, 0.95), stand = 0.1, fuellt = true, spuel = 0, proben = 0; const M = () => [286, 58], d = dreher(M); const soll = () => 0.42 + schr * 0.5;
    api.info('Neue Teile sind drin. Stellschraube am Schwimmer drehen, bis der Kasten nach dem Spülen genau am Strich aufhört.');
    api.knoepfe([['Spülen', () => { spuel = 1; proben++; Ton.rausch(500, 0.08); }], ['Deckel drauf', () => { const s = soll(), a = Math.abs(s - strich), m = []; if (s > ueber) m.push({ id: 'ueberlauf', wert: '' }); else if (a > 0.05) m.push({ id: 'spuelmenge', wert: `${zahl(s / strich * 6)} statt 6 Liter` }); api.fertig({ werte: [['Spülmenge', `${zahl(Math.min(s, ueber) / strich * 6)} l`]], m, guete: 100 - Math.max(0, a - 0.012) * 330 - Math.max(0, proben - 4) * 3 }); }, 'blau']]);
    return {
      stand: () => ({ schr, soll: soll(), stand, strich, M: M() }), ab: (q) => d.ab(q), zug: (q) => { const a = Math.round(schr * 24); schr = enge(schr + d.zug(q) / 22, 0, 1); if (a !== Math.round(schr * 24)) Ton.raste(); },
      zeichne(c, dt, t, H) {
        if (spuel > 0) { stand = Math.max(0.06, stand - dt * 1.1); if (stand <= 0.07) { spuel = 0; Ton.rausch(0); } } else { const s = Math.min(soll(), ueber); if (stand < s - 0.002) { stand += Math.min(s - stand, dt * 0.17); } else if (stand > s) stand = stand; }
        kacheln(c, H, 60); const o = 104, u = H - 86, h = u - o, y = (v) => u - v * h; kasten(c, 34, o - 10, 292, h + 20, '#f7faf8', 12); kasten(c, 44, o, 272, h, '#d5dedc', 8); kasten(c, 44, y(stand), 272, u - y(stand), 'rgba(70,160,220,.6)', 6); linie(c, [[48, y(strich)], [120, y(strich)]], F.rot, 3); text(c, '6 l', 134, y(strich), 14, F.rot, 'left', 1);
        kasten(c, 166, y(ueber), 26, u - y(ueber), '#b9c6c3', 5); kasten(c, 150, u - 34, 58, 34, F.rot, 8); if (soll() > ueber && stand > ueber - 0.01) { linie(c, [[170, y(ueber) + 6], [170, u]], '#4fa8e6', 5); }
        const sy = Math.min(y(stand), y(0.2)); kasten(c, 262, sy - 14, 46, 38, '#f2c14a', 7); linie(c, [[286, 90], [286, sy - 12]], '#5d7278', 5); const [mx, my] = M(); kreis(c, mx, my, 34, '#5d7278'); c.save(); c.translate(mx, my); c.rotate(schr * 22); for (let i = 0; i < 8; i++) { c.rotate(0.785); kasten(c, 24, -4, 12, 8, '#7e9399', 2); } kasten(c, -3, -28, 6, 24, '#fff', 3); c.restore(); if (stand < Math.min(soll(), ueber) - 0.01 && !spuel) linie(c, [[244, o + 4], [244, y(stand)]], '#4fa8e6', 5);
        anzeige(c, H - 54, [['Im Kasten', `${zahl(stand / strich * 6)} l`], ['Zulauf', spuel || stand < Math.min(soll(), ueber) - 0.004 ? 'läuft' : soll() > ueber ? 'rinnt leise weiter' : 'zu']]);
      },
    };
  };

  // ---------- Wand-WC anschrauben ----------
  SPIELE.wc = (p, api) => {
    const fest = rnd(1.02, 1.16), mu = [0, 0], hoch = { v: rnd(-14, 14) }; let phase = 0, bruch = false, an = -1, kr = 0, wob = 0; const Y = () => api.H * 0.5, MU = () => [[118, Y() - 24], [242, Y() - 24]], ds = [0, 1].map((i) => dreher(() => MU()[i]));
    api.info('Keramik auf die Bolzen heben, bis die Oberkante auf dem Strich liegt. Dann die Muttern.');
    const schief = () => (mu[0] - mu[1]) * 5, kn = () => api.knoepfe(phase ? [['Draufsetzen', () => { if (bruch) return; wob = 1; const l = Math.min(...mu); api.info(l < 0.6 ? 'Es wippt.' : 'Es rührt sich nicht.'); Ton.klopf(); }], ['Fertig', () => { const m = [], l = Math.min(...mu); if (bruch) m.push({ id: 'wcbruch', wert: '' }); else { if (l < 0.6) m.push({ id: 'wclocker', wert: '' }); if (Math.abs(schief()) > 0.8) m.push({ id: 'wcschief', wert: `${zahl(Math.abs(schief()))}°` }); } if (Math.abs(hoch.v) > 3.5) m.push({ id: 'wchoehe', wert: `${zahl(42 + hoch.v / 4)} cm statt 42 cm` }); api.fertig({ werte: [['Oberkante', `${zahl(42 + hoch.v / 4)} cm`]], m, guete: bruch ? 5 : 100 - Math.max(0, 0.75 - l) * 90 - Math.abs(schief()) * 14 - Math.max(0, Math.abs(hoch.v) - 1) * 3 }); }, 'blau']] : [['Hier anhalten', () => { phase = 1; Ton.klong(); kn(); api.info(`Muttern rechtsherum anziehen. ${p.matte === false ? 'Keine Matte dazwischen, die Keramik liegt hart an.' : 'Keramik verzeiht keinen Zorn.'}`); }, 'blau']]); kn(); const grenze = fest - (p.matte === false ? 0.1 : 0);
    return {
      stand: () => ({ phase, mu, hoch, bruch, grenze, MU: MU() }), ab: (q) => { if (phase) { an = q[0] < 180 ? 0 : 1; ds[an].ab(q); } }, auf: () => { an = -1; },
      zug: (q, d) => {
        if (!phase) { hoch.v = enge(hoch.v - d[1] * 0.3, -30, 30); return; } if (an < 0 || bruch) return; const w = ds[an].zug(q); mu[an] = enge(mu[an] + w / 11 * (1 - Math.min(0.72, mu[an] * 0.72)), 0, 1.4); kr += Math.abs(w); if (kr > 0.45) { kr = 0; if (mu[an] > 0.55) { Ton.ton(90 + mu[an] * 130, 0.07, 'sawtooth', 0.02 + mu[an] * 0.03); ruck(6 + mu[an] * 10); } else Ton.raste(); if (mu[an] > grenze - 0.13) Ton.ton(2600, 0.02, 'square', 0.05); }
        if (mu[an] > grenze || Math.abs(mu[0] - mu[1]) > 0.72) { bruch = true; Ton.krach(); ruck(400); api.info('<b>Krack.</b> Die Keramik hat einen Sprung.'); }
      },
      zeichne(c, dt, t, H) {
        const y = Y() - hoch.v * (phase ? 0.6 : 1) + 0; kacheln(c, H, 60); kasten(c, -900, H - 66, 2200, 66, '#9db3aa'); wob = Math.max(0, wob - dt); const sy = Y() - 86; linie(c, [[20, sy], [340, sy]], F.rot, 1.6, [6, 5]); text(c, '42 cm', 338, sy - 11, 13, F.rot, 'right', 1);
        c.save(); c.translate(180, y); c.rotate((phase ? schief() : 0) * Math.PI / 180 * 1.6 + (Math.min(...mu) < 0.6 ? Math.sin(t * 16) * wob * 0.05 : 0)); const g = verlauf(c, -110, 0, 110, 0, '#dce5e2', '#ffffff', '#cbd6d2'); c.beginPath(); c.moveTo(-112, -86); c.quadraticCurveTo(0, -100, 112, -86); c.bezierCurveTo(124, 0, 76, 96, 40, 112); c.lineTo(-40, 112); c.bezierCurveTo(-76, 96, -124, 0, -112, -86); c.fillStyle = g; c.fill(); c.beginPath(); c.ellipse(0, -74, 98, 18, 0, 0, 7); c.fillStyle = '#eef3f1'; c.fill(); c.beginPath(); c.ellipse(0, -72, 80, 12, 0, 0, 7); c.fillStyle = '#b6c7c4'; c.fill();
        [-62, 62].forEach((x, i) => { kreis(c, x, -24, 27, '#c3cfcb'); c.save(); c.translate(x, -24); c.rotate(mu[i] * 14); flaeche(c, Array.from({ length: 6 }, (_, k) => [Math.cos(k * 1.047) * 19, Math.sin(k * 1.047) * 19]), '#8fa0a5'); kreis(c, 0, 0, 9, '#5d7278'); kasten(c, 9, -2, 9, 4, '#fff'); c.restore(); }); if (bruch) linie(c, [[62, -24], [44, 6], [58, 30], [36, 60], [46, 96]], '#33464b', 2.5); c.restore();
        libelle(c, phase ? schief() : 0, y); if (phase) anzeige(c, H - 56, [0, 1].map((i) => [i ? 'Rechte Mutter' : 'Linke Mutter', bruch ? 'gesprungen' : mu[i] < 0.12 ? 'lose' : mu[i] < 0.4 ? 'liegt an' : mu[i] < 0.6 ? 'zieht' : mu[i] < grenze - 0.13 ? 'fest' : 'knirscht'])); else anzeige(c, H - 56, [['Oberkante', `${zahl(42 + hoch.v / 4)} cm`]]);
      },
    };
    function libelle(c, v, y) { Hand.zeichen.libelle(c, 180, y - 108, 120, v, 2.2); }
  };
})();
