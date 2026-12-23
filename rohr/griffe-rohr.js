/* Handgriffe am Rohr: löten, pressen, einhanfen, verlegen, Fußbodenheizung legen, Gefälle, abdrücken. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, wahl, misch, zahl, dreher } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, verlauf, anzeige, staub, uhr, kacheln, rohr, mutter } = Hand.zeichen;
  const KUPFER = ['#eeb48a', '#c97f4e', '#8a4f2c'];

  // ---------- Weichlöten: Naht gleichmäßig wärmen, dann Lot ----------
  SPIELE.loeten = (p, api) => {
    const N = p.n || 2, Z = 11, stellen = Array.from({ length: N }, () => ({ T: Array(Z).fill(20), lot: Array(Z).fill(0), schwarz: Array(Z).fill(0), klump: 0 }));
    let an = 0, flamme = null, lot = false, tropf = [];
    const X = (i) => 105 + i * 15, Y = () => api.H * 0.46, traege = stellen.map(() => Array.from({ length: Z }, () => rnd(0.75, 1.25)));
    api.info('Naht mit der Flamme rundum wärmen, das Flussmittel zeigt die Hitze. Dann die Flamme weg und Lot halten.');
    const kn = () => api.knoepfe([['Lot anhalten', 0, '', (a) => { lot = a; }], [an < N - 1 ? 'Nächste Naht' : 'Fertig', () => {
      if (an < N - 1) { an++; kn(); return; }
      const m = [], lueck = stellen.reduce((s, x) => s + x.lot.filter((v) => v < 0.6).length, 0), schw = stellen.reduce((s, x) => s + x.schwarz.filter((v) => v > 0.99).length, 0), kl = stellen.reduce((s, x) => s + x.klump, 0);
      if (lueck) m.push({ id: 'lotluecke', wert: `${Math.round(lueck / N / Z * 100)} % der Naht ohne Lot` });
      if (schw > 1) m.push({ id: 'verbrannt', wert: `${Math.round(schw / N / Z * 100)} % der Naht` });
      api.fertig({ werte: [['Naht gefüllt', `${Math.round(100 - lueck / N / Z * 100)} %`]], m, guete: 100 - lueck * 100 / N / Z * 1.3 - schw * 5 / N - Math.min(25, kl * 6) });
    }, 'blau']]);
    kn();
    return {
      stand: () => ({ an, N, T: stellen[an].T, lot: stellen[an].lot, schwarz: stellen[an].schwarz, naht: [X(0), X(Z - 1), Y()] }),
      ab: (q) => { flamme = q; Ton.rausch(700, 0.05); }, zug: (q) => { flamme = q; }, auf: () => { flamme = null; Ton.rausch(0); },
      zeichne(c, dt, t, H) {
        const s = stellen[an], y = Y(), sp = flamme && [flamme[0], flamme[1] - 62];
        for (let i = 0; i < Z; i++) {
          const d = sp ? Math.hypot(sp[0] - X(i), (sp[1] - y) * 0.8) : 999, zu = 330 * Math.exp(-d * d / 900) * traege[an][i], nach = ((s.T[i - 1] ?? s.T[i]) + (s.T[i + 1] ?? s.T[i])) / 2;
          s.T[i] += (zu - (s.T[i] - 20) * 0.11 + (nach - s.T[i]) * 1.5) * dt;
          if (s.T[i] > 345 && s.lot[i] < 0.6) s.schwarz[i] = Math.min(1, s.schwarz[i] + dt * 1.1);
        }
        if (lot) {
          const gut = s.T.map((T, i) => T > 225 && s.schwarz[i] < 1);
          if (gut.some(Boolean)) { gut.forEach((g, i) => { if (g) s.lot[i] = Math.min(1, s.lot[i] + dt * 0.95 * (s.T[i] < 330 ? 1 : 0.4)); }); if (Math.random() < dt * 5) Ton.ton(900, 0.03, 'sine', 0.02); } else { s.kalt = (s.kalt || 0) + dt; if (s.kalt > 0.5) { s.kalt = 0; s.klump++; tropf.push([rnd(110, 250), y + 8, rnd(3, 5)]); Ton.raste(); } }
        }
        kacheln(c, H, 60); kasten(c, 40, 20, 280, H - 110, '#8f9996', 4); for (let i = 0; i < 9; i++) kasten(c, 40, 20 + i * (H - 110) / 9, 280, 1, '#7d8885');
        rohr(c, 114, y, 132, H - 110 - y + 20, KUPFER); rohr(c, 100, 20, 160, y - 20, ['#f1bd96', '#cf8655', '#8f5530']); kasten(c, 100, y - 14, 160, 14, verlauf(c, 100, 0, 260, 0, '#f6cbaa', '#d58f60', '#9a5c36'), 3);
        // Naht: Flussmittel und Lot
        for (let i = 0; i < Z; i++) {
          const T = s.T[i], fl = s.schwarz[i] > 0.05 ? `rgba(${40 - s.schwarz[i] * 20},${30 - s.schwarz[i] * 18},24,${0.35 + s.schwarz[i] * 0.6})` : T < 120 ? '#f2efe2' : T < 200 ? '#eadfae' : T < 300 ? '#c9a154' : '#9a6a2c';
          kasten(c, X(i) - 7.5, y - 3, 15.4, 9, fl); if (T > 205 && T < 300 && s.schwarz[i] < 0.3) kasten(c, X(i) - 5, y - 1.5, 6, 2, '#fff6d2');
          if (s.lot[i] > 0.02) { c.globalAlpha = Math.min(1, s.lot[i] * 1.5); kasten(c, X(i) - 7.8, y - 4, 16, 9, '#dfe6ea', 3); kasten(c, X(i) - 6, y - 3, 9, 2, '#fff'); c.globalAlpha = 1; }
          if (T > 380) { c.globalAlpha = enge((T - 380) / 160, 0, 0.6); kasten(c, X(i) - 8, y - 22, 16, 60, '#ff5a2a'); c.globalAlpha = 1; }
        }
        tropf = tropf.filter((k) => { k[1] += dt * 60; kreis(c, k[0], k[1], k[2], '#c9d3d8'); return k[1] < H; });
        if (lot) { linie(c, [[350, y - 90], [300, y - 30], [262, y]], '#e6edf0', 5); }
        if (sp) { const [a, b] = flamme, fk = 1 + Math.sin(t * 40) * 0.06; flaeche(c, [[a - 9, b - 14], [a - 13 * fk, b - 40], [a, b - 84 * fk], [a + 13 * fk, b - 40], [a + 9, b - 14]], 'rgba(90,170,255,.55)'); flaeche(c, [[a - 4, b - 14], [a - 6, b - 32], [a, b - 58], [a + 6, b - 32], [a + 4, b - 14]], '#eaf6ff'); kasten(c, a - 10, b - 16, 20, 30, F.messing, 4); kasten(c, a - 6, b + 12, 12, 160, '#4b5a5e', 4); kasten(c, a - 24, b + 90, 48, 200, '#d0482f', 12); }
        for (let i = 0; i < N; i++) kreis(c, 180 + (i - (N - 1) / 2) * 22, 34, i === an ? 7 : 5, i === an ? F.kreppe : '#dfe7e4');
      },
    };
  };

  // ---------- Pressen: schneiden, entgraten, einstecken, Zange ansetzen ----------
  SPIELE.pressen = (p, api) => {
    const N = p.n || 3, SOLL = 21, S = 3.2, WULST = 176;
    const j = Array.from({ length: N }, () => ({ schnitt: 0, eng: 0, oval: 0, grat: 1, tief: 0, zange: ri(0, 1) ? 230 : 118, press: 0, schief: 0 }));
    let an = 0, wz = 'schnitt', druck = false, dreh = 0; const e = () => 150 + j[an].tief * S, Y = () => api.H * 0.47, d = dreher(() => [e() + (wz === 'schnitt' ? 0 : 20), Y()]);
    const text0 = { schnitt: 'Rohrabschneider im Kreis drehen. „Nachstellen“ drückt das Rad tiefer ins Kupfer.', grat: 'Mit dem Entgrater im Kreis drehen.', steck: 'Rohr nach rechts in den Fitting schieben.', zange: 'Zange seitlich ziehen, dann pressen, bis sie von selbst aufgeht.' };
    const ab = () => j[an].schnitt >= 1;
    const geh = (w) => () => {
      if (!ab() && w !== 'schnitt') { api.info('Das Rohr ist noch nicht durch.'); Ton.nein(); return; }
      if (w === 'grat' && j[an].tief > 1) { api.info('Das Rohr steckt schon im Fitting.'); return; }
      wz = w; api.info(text0[w]); kn();
    };
    const kn = () => api.knoepfe([
      wz === 'schnitt' && !ab() ? ['Nachstellen', () => { const x = j[an]; x.eng += 0.34; if (x.eng > 0.72) { x.oval += x.eng - 0.6; Ton.krach(); ruck(40); } else Ton.raste(); }] : ['Entgraten', geh('grat'), wz === 'grat' ? 'an' : ''],
      ['Stecken', geh('steck'), wz === 'steck' ? 'an' : ''],
      wz === 'zange' ? ['Pressen', 0, 'an', (a) => { if (a && j[an].tief < 1) { api.info('Es steckt noch kein Rohr drin.'); Ton.nein(); return; } druck = a; Ton.rausch(a && j[an].press < 1 ? 170 : 0, 0.1); }] : ['Zange', geh('zange')],
      [an < N - 1 ? 'Nächste' : 'Fertig', () => {
        if (!ab()) { api.info('Das Rohr ist noch nicht durch.'); Ton.nein(); return; }
        if (an < N - 1) { an++; wz = 'schnitt'; api.info(text0.schnitt); kn(); return; }
        const m = [], z = (f) => j.filter(f).length, u = z((x) => x.press < 1), t = z((x) => x.tief < SOLL - 2), g = z((x) => x.grat > 0.25), o = z((x) => x.oval > 0.2), sch = z((x) => x.schief);
        if (u) m.push({ id: 'ungepresst', wert: `${u} von ${N} Verbindungen` }); if (t) m.push({ id: 'einsteck', wert: `${t} von ${N}, die kürzeste ${zahl(Math.min(...j.map((x) => x.tief)), 0)} statt ${SOLL} mm` });
        if (sch) m.push({ id: 'schief', wert: `${sch} von ${N} Pressungen` }); if (g) m.push({ id: 'rohrgrat', wert: `${g} von ${N} Rohren` }); if (o) m.push({ id: 'oval', wert: `${o} von ${N} Rohren` });
        api.fertig({ werte: [['Verbindungen', String(N)]], m, guete: 100 - (u * 60 + t * 45 + sch * 45 + g * 25 + o * 25) / N });
      }, 'blau']]);
    kn(); api.info(`${p.was || 'Kupferrohr 22 mm'}, ${N} Verbindungen. ${text0.schnitt}`);
    return {
      stand: () => ({ j, an, wz, N, SOLL, S, WULST, ende: [e(), Y()] }), ab: (q) => { d.ab(q); }, auf: () => { if (!druck) Ton.rausch(0); },
      zug: (q, v) => {
        const x = j[an], w = Math.abs(d.zug(q));
        if (wz === 'schnitt' && !ab()) { dreh += w; if (x.eng > 0.05) { x.schnitt = Math.min(1, x.schnitt + w * x.eng * 0.045); x.eng = Math.max(0, x.eng - w * 0.05); Ton.rausch(2200, 0.02); if (x.schnitt >= 1) { Ton.klong(); Ton.rausch(0); wz = 'grat'; api.info('Durch. Am Rohrende steht noch der Grat.'); kn(); } } else Ton.rausch(0); }
        else if (wz === 'grat') { dreh += w; x.grat = Math.max(0, x.grat - w / 12); Ton.rausch(x.grat > 0 && w ? 3200 : 0, 0.03); }
        else if (wz === 'steck' && x.press < 1) { const a = x.tief; x.tief = enge(x.tief + v[0] / S * 0.6, 0, SOLL); if (a < SOLL && x.tief >= SOLL) { Ton.klong(); ruck(20); } }
        else if (wz === 'zange' && !druck && x.press < 1) x.zange = enge(x.zange + v[0] * 0.7, 90, 300);
      },
      zeichne(c, dt, t, H) {
        const x = j[an], y = Y(), k = e(); if (druck && x.press < 1) { x.press += dt * 0.75; if (x.press >= 1) { x.schief = Math.abs(x.zange - WULST) > 7 ? 1 : 0; Ton.klick(); ruck(60); Ton.rausch(0); } }
        kacheln(c, H); for (let i = 0; i < N; i++) { kreis(c, 180 + (i - (N - 1) / 2) * 34, 28, 13, i === an ? F.blau : i < an ? '#5b8f86' : '#a8bdb6'); text(c, String(i + 1), 180 + (i - (N - 1) / 2) * 34, 29, 14, '#fff', 'center', 1); }
        rohr(c, -900, y - 34, 900 + k, 68, KUPFER); if (!ab()) { rohr(c, k, y - 34, 60, 68, KUPFER); kasten(c, k - 1, y - 34, 2.5, 68 , `rgba(60,25,8,${0.2 + x.schnitt * 0.8})`); }
        if (ab()) kasten(c, k - SOLL * S - 1.2, y - 34, 2.4, 68, '#123');
        if (ab() && x.grat > 0.02) for (let i = 0; i < 12; i++) { const v = y - 32 + i * 5.8; linie(c, [[k, v], [k + 3 + ((i * 7) % 5) * x.grat * 2.4, v + ((i % 3) - 1) * 4]], '#ffd9ba', 2 * x.grat + 0.4); }
        if (ab()) {
          const pr = Math.min(1, x.press) * 6; c.globalAlpha = wz === 'schnitt' ? 0.3 : 0.88; kasten(c, 150, y - 40, 900, 80, verlauf(c, 0, y - 40, 0, y + 40, '#f3c09a', '#cf8655', '#91542f'), 3); c.globalAlpha = 1;
          kasten(c, WULST - 13, y - 48 + (x.schief ? 0 : pr), 26, 96 - (x.schief ? 0 : pr * 2), verlauf(c, 0, y - 48, 0, y + 48, '#f8cca8', '#d18a5a', '#8b4f2b'), 11);
          if (x.press >= 1) kasten(c, x.zange - 3, y - 42, 6, 84, '#7b4526', 2);
        }
        if (wz === 'schnitt' && !ab()) { c.save(); c.translate(k, y); c.rotate(dreh); kasten(c, -9, 40, 18, 74, '#48626a', 6); kasten(c, -14, 108, 28, 26, F.rot, 7); kasten(c, -17, -58, 34, 16, '#48626a', 5); c.restore(); kreis(c, k, y, 46, 'rgba(72,98,106,.16)'); text(c, x.eng > 0.05 ? '' : 'Rad greift nicht', k, y + 160 > H - 80 ? H - 90 : y + 160, 14, '#33524f', 'center'); }
        if (wz === 'grat' && ab() && x.tief < 1) { c.save(); c.translate(k + 24, y); c.rotate(dreh); for (let i = 0; i < 6; i++) { c.rotate(1.0472); kasten(c, 13, -5, 17, 10, F.blau, 4); } kreis(c, 0, 0, 22, F.blau); kreis(c, 0, 0, 12, '#e8f1f4'); c.restore(); }
        if (wz === 'zange') { const o = 26 - Math.min(1, x.press) * 26, a = x.zange; for (const v of [-1, 1]) { flaeche(c, [[a - 26, y + v * (52 + o)], [a + 26, y + v * (52 + o)], [a + 11, y + v * (36 + o * 0.9)], [a - 11, y + v * (36 + o * 0.9)]], '#33464b'); } kasten(c, a - 19, y + 52 + o, 38, 60, '#4b6268', 6); kasten(c, a - 24, y + 108 + o, 48, 150, F.rot, 12); }
        anzeige(c, H - 56, [['Steckt', `${zahl(x.tief, 0)} mm`], ['Rohrende', !ab() ? 'noch ganz' : x.grat > 0.25 ? 'scharfkantig' : 'glatt']]);
      },
    };
  };

  // ---------- Einhanfen ----------
  SPIELE.hanf = (p, api) => {
    let phase = 0, hanf = 0, falsch = 0, paste = false, dreh = 0, w = rnd(0.6, 5.2), zurueck = 0, max = 0; const ziel = Math.PI / 2; let kr = 0;
    const mitte = () => [180, api.H * 0.43], d = dreher(mitte), innen = w;
    api.info('Blick aufs Gewinde von vorn. Hanf mit dem Finger rundum auflegen.');
    const kn = () => api.knoepfe(phase ? [['Fertig', () => {
      const ab = Math.abs(((w - ziel) % 6.2832 + 9.4248) % 6.2832 - 3.1416), gang = max / 6.2832, m = [], halt = gang + hanf * 0.12;
      if (falsch > hanf * 0.35) m.push({ id: 'hanfrichtung', wert: '' }); else if (hanf < 5) m.push({ id: 'hanfwenig', wert: `${zahl(hanf, 1)} Lagen` }); else if (hanf > 10.5) m.push({ id: 'hanfviel', wert: `${zahl(hanf, 1)} Lagen` });
      if (!paste) m.push({ id: 'keinepaste', wert: '' }); if (zurueck > 0.6) m.push({ id: 'zurueck', wert: `${Math.round(zurueck * 57)}° zurückgedreht` }); if (gang < 4) m.push({ id: 'locker', wert: `nur ${zahl(gang)} Umdrehungen` }); if (ab > 0.12) m.push({ id: 'krumm', wert: `${Math.round(ab * 57)}° aus dem Lot` });
      api.fertig({ werte: [['Umdrehungen', zahl(gang)], ['Abweichung', `${Math.round(ab * 57)}°`]], m, halt, guete: 100 - Math.max(0, ab * 57 - 2) * 2.5 - (falsch > hanf * 0.35 ? 45 : 0) - (hanf < 5 ? (5 - hanf) * 12 : hanf > 10.5 ? (hanf - 10.5) * 8 : 0) - (paste ? 0 : 15) - Math.min(35, zurueck * 25) - Math.max(0, 4 - gang) * 20 });
    }, 'blau']] : [['Hanf herunter', () => { hanf = 0; falsch = 0; paste = false; Ton.raste(); }], ['Paste', () => { if (!hanf) { api.info('Auf blankes Gewinde hält sie nicht.'); Ton.nein(); return; } paste = true; Ton.klopf(); }], [`${p.was || 'Hahn'} aufschrauben`, () => { phase = 1; kn(); api.info(`Rechtsherum festdrehen. Am Ende muss ${p.was2 || 'der Auslauf'} senkrecht nach unten zeigen.`); }, 'blau']]);
    kn();
    return {
      stand: () => ({ phase, hanf, falsch, paste, w, ziel, max, zurueck, mitte: mitte() }), ab: (q) => d.ab(q),
      zug: (q) => {
        const v = d.zug(q); if (!phase) { hanf += Math.abs(v) / 6.2832; if (v < 0) falsch += -v / 6.2832; dreh += v; Ton.rausch(v ? 5200 : 0, 0.008); return; }
        const g = max / 6.2832, fest = enge((g - 3.5) / 2.8 + (hanf > 10.5 ? 0.25 : 0), 0, 0.85), e = v * (1 - fest); if (e < 0) { zurueck += -e; } w += e; dreh += e; const a = w - innen; if (a > max) max = a;
        kr += Math.abs(e); if (kr > 0.5) { kr = 0; if (fest > 0.2) { Ton.ton(140 + fest * 60, 0.05, 'sawtooth', 0.03); ruck(6); } else Ton.raste(); }
      }, auf: () => Ton.rausch(0),
      zeichne(c, dt, t, H) {
        const [x, y] = mitte(); kacheln(c, H);
        if (!phase) {
          kreis(c, x, y, 88, '#6f7c7e'); kreis(c, x, y, 78, F.messing); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x, y, 76 - i * 6, 0, 7); c.strokeStyle = i % 2 ? '#8d671d' : '#f0cd74'; c.lineWidth = 2; c.stroke(); } kreis(c, x, y, 46, '#1d3336');
          for (let i = 0; i < Math.min(hanf, 16) * 26; i++) { const a = i * 0.2417, r = 60 + (i * 7919 % 100) / 100 * (8 + hanf * 1.5); c.beginPath(); c.arc(x, y, r, a, a + 0.5); c.strokeStyle = i % 3 ? '#d9bf87' : '#b99a5e'; c.lineWidth = 1.7; c.stroke(); }
          if (paste) { c.beginPath(); c.arc(x, y, 68, 0, 7); c.strokeStyle = 'rgba(245,245,235,.55)'; c.lineWidth = 18; c.stroke(); }
          c.beginPath(); c.arc(x, y, 112, -2.2, -0.9); c.strokeStyle = '#7f9992'; c.lineWidth = 3; c.stroke(); text(c, 'Muffe wird später rechtsherum aufgeschraubt', x, y + 116, 13.5, '#33524f', 'center');
        } else {
          kreis(c, x, y, 62, '#6f7c7e'); c.save(); c.translate(x, y); c.rotate(w); kasten(c, 0, -25, 122, 50, verlauf(c, 0, -25, 0, 25, '#fff', F.chrom, '#7f8e93'), 10); kasten(c, 104, -31, 24, 62, verlauf(c, 0, -31, 0, 31, '#fff', F.chrom, '#6f7e83'), 6); kreis(c, 0, 0, 50, F.chrom); kreis(c, 0, 0, 38, '#eef4f5'); kasten(c, -9, -46, 18, 92, F.kalt, 8); c.restore();
          linie(c, [[x, y + 136], [x, y + 160]], '#7f9992', 2, [4, 5]);
          if (hanf > 10.5) for (let i = 0; i < 14; i++) linie(c, [[x + Math.cos(i) * 52, y + Math.sin(i) * 52], [x + Math.cos(i + 0.1) * 70, y + Math.sin(i + 0.1) * 70]], '#d9bf87', 2);
        }
        anzeige(c, H - 56, phase ? [['Umdrehungen', zahl(max / 6.2832)], ['Geht', max / 6.2832 < 3.5 ? 'leicht' : max / 6.2832 < 5.4 ? 'streng' : 'sehr streng']] : [['Hanf', hanf < 0.3 ? 'keiner' : hanf < 5 ? 'dünn' : hanf < 10.5 ? 'satt' : 'dicker Wulst'], ['Paste', paste ? 'drauf' : 'keine']]);
      },
    };
  };

  // ---------- Rohre verlegen: drei Netze im Raster der Vorwand ----------
  // Anschlüsse: [Spalte, Reihe, Netz]. steig: Steigstränge. wand: gesperrte Felder.
  const PLAENE = [
    { par: 47, steig: { k: [0, 4], w: [0, 2], a: [0, 10] }, ziel: [[2, 3, 'w', 'Waschtisch'], [3, 3, 'k'], [2, 6, 'a'], [5, 4, 'k', 'WC'], [5, 8, 'a'], [7, 3, 'w', 'Dusche'], [8, 3, 'k'], [8, 9, 'a']], wand: [[4, 0], [4, 1], [6, 6], [6, 7]] },
    { par: 49, steig: { k: [0, 2], w: [0, 4], a: [0, 10] }, ziel: [[2, 8, 'a', 'WC'], [2, 5, 'k'], [4, 3, 'w', 'Waschtisch'], [5, 3, 'k'], [5, 6, 'a'], [7, 4, 'w', 'Dusche'], [8, 4, 'k'], [8, 9, 'a']], wand: [[3, 5], [3, 6], [6, 0], [6, 1]] },
    { par: 47, steig: { k: [8, 1], w: [8, 3], a: [8, 10] }, ziel: [[1, 3, 'w', 'Dusche'], [2, 3, 'k'], [1, 9, 'a'], [4, 4, 'k', 'WC'], [4, 8, 'a'], [6, 4, 'w', 'Waschtisch'], [7, 4, 'k'], [6, 7, 'a']], wand: [[3, 1], [3, 5], [5, 5], [5, 6]] },
  ];
  SPIELE.verlegen = (p, api) => {
    const P = PLAENE[p.plan ?? ri(0, PLAENE.length - 1)], B = 9, R = 11, NF = { k: F.kalt, w: F.warm, a: F.ab }, NN = { k: 'Kalt', w: 'Warm', a: 'Abfluss' };
    let netz = { k: new Set(), w: new Set(), a: new Set() }, wer = null, letzt = null, strich = [], radier = false;
    const g = () => Math.min(38, (api.H - 66) / R), X = (x) => 180 + (x - (B - 1) / 2) * g(), Y = (y) => 8 + (y + 0.5) * g(), id = (a, b) => (a[0] + a[1] * B < b[0] + b[1] * B ? `${a}|${b}` : `${b}|${a}`), auf = (e) => e.split('|').map((q) => q.split(',').map(Number));
    const zu = (q) => P.wand.some(([a, b]) => a === q[0] && b === q[1]), gleich = (a, b) => a[0] === b[0] && a[1] === b[1], ends = (n) => [P.steig[n], ...P.ziel.filter((z) => z[2] === n)];
    const drin = (n, q) => gleich(P.steig[n], q) || P.ziel.some((z) => z[2] === n && gleich(z, q)) || [...netz[n]].some((e) => auf(e).some((a) => gleich(a, q)));
    const feld = (q) => [Math.round((q[0] - 180) / g() + (B - 1) / 2), Math.round((q[1] - 8) / g() - 0.5)];
    const nb = (n, q) => [...netz[n]].map(auf).filter(([a, b]) => gleich(a, q) || gleich(b, q)).map(([a, b]) => (gleich(a, q) ? b : a));
    /** Zählt Rohrstücke, Bögen und Kreuzungen, sucht Fehler. */
    const pruef = () => {
      const r = { laenge: 0, bogen: 0, kreuz: 0, offen: [], hoch: 0, tot: 0 };
      for (const n of 'kwa') {
        const weg = new Map([[String(P.steig[n]), 0]]), l = [P.steig[n]]; r.laenge += netz[n].size;
        for (let i = 0; i < l.length; i++) for (const q of nb(n, l[i])) if (!weg.has(String(q))) { weg.set(String(q), 1); if (n === 'a' && q[1] > l[i][1]) r.hoch++; l.push(q); }
        P.ziel.forEach((z) => { if (z[2] === n && !weg.has(`${z[0]},${z[1]}`)) r.offen.push(z); });
        const punkte = new Set([...netz[n]].flatMap((e) => auf(e).map(String)));
        punkte.forEach((s) => { const q = s.split(',').map(Number), v = nb(n, q); if (v.length === 2 && v[0][0] !== v[1][0] && v[0][1] !== v[1][1]) r.bogen++; if (v.length > 2) r.bogen++; if (v.length === 1 && !ends(n).some((z) => gleich(z, q))) r.tot++; for (const o of 'kwa') if (o > n && drin(o, q)) r.kreuz++; });
      }
      return r;
    };
    const kosten = (r) => r.laenge + r.bogen * 0.8 + r.kreuz * 3;
    api.info('Von den Steigsträngen am Rand zu jedem Anschluss ziehen. Rohre dürfen sich verzweigen. Zurückziehen löscht.');
    const kn = () => api.knoepfe([['Zurück', () => { const s = strich.pop(); if (s) { netz[s[0]].delete(s[1]); Ton.raste(); } }], [radier ? 'Radierer an' : 'Radierer', () => { radier = !radier; kn(); }, radier ? 'an' : ''], ['So bauen', () => {
      const r = pruef(); if (r.offen.length) { api.info(`${NN[r.offen[0][2]]} fehlt noch an ${r.offen.length === 1 ? 'einem Anschluss' : `${r.offen.length} Anschlüssen`}.`); Ton.nein(); return; }
      const m = [], k = kosten(r); if (r.hoch) m.push({ id: 'bergauf', wert: `${r.hoch} Stück` }); if (r.tot) m.push({ id: 'totstueck', wert: `${r.tot} blinde Enden` }); if (r.kreuz > 3) m.push({ id: 'kreuzung', wert: `${r.kreuz} Kreuzungen` });
      api.fertig({ werte: [['Rohr', `${zahl(r.laenge * 0.25)} m`], ['Bögen und Abzweige', String(r.bogen)], ['Kreuzungen', String(r.kreuz)]], m, extra: Math.max(0, Math.round((k - P.par) * 4)), guete: 100 - Math.max(0, k - P.par) * 1.6 - r.hoch * 15 - r.tot * 8 });
    }, 'blau']]); kn();
    const setz = (n, a, b) => {
      const e = id(a, b); if (netz[n].has(e)) return; for (const o of 'kwa') if (o !== n && netz[o].has(e)) { api.info('Da liegt schon ein anderes Rohr.'); return false; }
      for (const o of 'kwa') if (o !== n && ends(o).some((z) => gleich(z, b))) return false; if (zu(b)) return false; netz[n].add(e); strich.push([n, e]); Ton.klopf(); return true;
    };
    return {
      stand: () => ({ P, r: pruef(), kosten: kosten(pruef()), ort: (q) => [X(q[0]), Y(q[1])] }), setz, 
      ab: (q) => { const f = feld(q); letzt = f; if (radier) { for (const n of 'kwa') nb(n, f).forEach((o) => netz[n].delete(id(f, o))); Ton.raste(); wer = null; return; } const l = [...'kwa'].filter((n) => drin(n, f)); wer = l.find((n) => ends(n).some((z) => gleich(z, f))) || l[l.length - 1] || null; },
      zug: (q) => {
        if (!wer) return; let f = feld(q); f = [enge(f[0], 0, B - 1), enge(f[1], 0, R - 1)];
        for (let i = 0; i < 12 && !gleich(f, letzt); i++) {
          const dx = f[0] - letzt[0], dy = f[1] - letzt[1], n = Math.abs(dx) >= Math.abs(dy) && dx ? [letzt[0] + Math.sign(dx), letzt[1]] : [letzt[0], letzt[1] + Math.sign(dy)], s = strich[strich.length - 1];
          if (s && s[0] === wer && s[1] === id(letzt, n)) { netz[wer].delete(s[1]); strich.pop(); letzt = n; Ton.raste(); continue; }
          if (setz(wer, letzt, n) === false) return; letzt = n;
        }
      }, auf: () => { wer = null; },
      zeichne(c, dt, t, H) {
        const s = g(); kasten(c, -900, 0, 2200, H, '#b9c2be'); kasten(c, X(0) - s / 2, Y(0) - s / 2, B * s, R * s, '#e7dcc6'); for (let i = 0; i <= B; i++) linie(c, [[X(i) - s / 2, Y(0) - s / 2], [X(i) - s / 2, Y(R) - s / 2]], '#d5c7ab', 1); for (let i = 0; i <= R; i++) linie(c, [[X(0) - s / 2, Y(i) - s / 2], [X(B) - s / 2, Y(i) - s / 2]], '#d5c7ab', 1);
        P.wand.forEach((q) => { kasten(c, X(q[0]) - s / 2, Y(q[1]) - s / 2, s, s, F.stahl); linie(c, [[X(q[0]) - s / 2, Y(q[1]) - s / 2], [X(q[0]) + s / 2, Y(q[1]) + s / 2]], F.stahlD, 2); });
        for (const n of 'akw') { netz[n].forEach((e) => linie(c, auf(e).map((q) => [X(q[0]), Y(q[1])]), '#fff', (n === 'a' ? 0.42 : 0.26) * s + 4)); netz[n].forEach((e) => linie(c, auf(e).map((q) => [X(q[0]), Y(q[1])]), NF[n], (n === 'a' ? 0.42 : 0.26) * s)); }
        for (const n of 'kwa') { const q = P.steig[n]; kasten(c, X(q[0]) - s * 0.42, Y(q[1]) - s * 0.42, s * 0.84, s * 0.84, NF[n], 5); text(c, n === 'a' ? '▼' : n === 'k' ? 'K' : 'W', X(q[0]), Y(q[1]) + 1, 15, '#fff', 'center', 1); }
        P.ziel.forEach((z) => { kreis(c, X(z[0]), Y(z[1]), s * 0.33, '#fff'); kreis(c, X(z[0]), Y(z[1]), s * 0.24, NF[z[2]]); });
        P.ziel.filter((z) => z[3]).forEach((z) => { c.font = '700 13px Archivo'; const tx = enge(X(z[0]) + (z[3] === 'WC' ? 0 : s * 0.5), 42, 318), ty = Y(z[1]) - s * 0.7; c.globalAlpha = 0.8; kasten(c, tx - c.measureText(z[3]).width / 2 - 5, ty - 8, c.measureText(z[3]).width + 10, 16, '#fff', 4); c.globalAlpha = 1; text(c, z[3], tx, ty, 13, '#5b4a2c', 'center', 1); });
        const r = pruef(); anzeige(c, H - 50, [['Rohr', `${zahl(r.laenge * 0.25)} m`], ['Bögen', String(r.bogen)], ['Kreuzungen', String(r.kreuz)]]);
      },
    };
  };

  // ---------- Fußbodenheizung: ein Rohr, jede Stelle warm ----------
  SPIELE.fbh = (p, api) => {
    const G = 5, N = G * 2, raus = new Set(), gk = (x, y) => x + y * G; let versuch = 0;
    const heil = () => { const l = [], s = new Set(); for (let i = 0; i < G * G; i++) if (!raus.has(i)) { l.push(i); s.add(i); break; } for (let i = 0; i < l.length; i++) { const x = l[i] % G, y = Math.floor(l[i] / G); [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].forEach(([a, b]) => { const k = gk(a, b); if (a >= 0 && b >= 0 && a < G && b < G && !raus.has(k) && !s.has(k)) { s.add(k); l.push(k); } }); } return l.length === G * G - raus.size; };
    const vx = 2; while (raus.size < (p.weg || 4) && versuch++ < 80) { const k = ri(0, G * G - 1); if (k === gk(vx, G - 1) || raus.has(k)) continue; raus.add(k); if (!heil()) raus.delete(k); }
    const frei = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !raus.has(gk(x >> 1, y >> 1)), A = [vx * 2, N - 1], E = [vx * 2 + 1, N - 1], ges = (G * G - raus.size) * 4;
    let weg = [A], zieht = false; const g = () => Math.min(34, (api.H - 96) / N), X = (x) => 180 + (x - (N - 1) / 2) * g(), Y = (y) => 10 + (y + 0.5) * g(), da = (q) => weg.findIndex((w) => w[0] === q[0] && w[1] === q[1]);
    api.info('Vom roten Anschluss aus ein einziges Rohr durch den Raum und zurück zum blauen legen. Zurückziehen nimmt es wieder auf.');
    api.knoepfe([['Alles aufrollen', () => { weg = [A]; Ton.raste(); }], ['Fertig verlegt', () => {
      const e = weg[weg.length - 1]; if (e[0] !== E[0] || e[1] !== E[1]) { api.info('Das Rohr endet noch nicht am Rücklauf.'); Ton.nein(); return; }
      const d = weg.length / ges; api.fertig({ werte: [['Rohr', `${Math.round(weg.length * 1.05)} m`], ['Fläche belegt', `${Math.round(d * 100)} %`]], m: d < 0.93 ? [{ id: 'kaltstelle', wert: `${Math.round((1 - d) * 100)} % der Fläche ohne Rohr` }] : [], guete: 100 - (1 - d) * 210 });
    }, 'blau']]);
    const geh = (q) => {
      const [lx, ly] = weg[weg.length - 1]; if (Math.abs(q[0] - lx) + Math.abs(q[1] - ly) !== 1) return false; const i = da(q); if (i >= 0) { if (i === weg.length - 2) { weg.pop(); Ton.raste(); return true; } return false; }
      if (!frei(...q) || (lx === E[0] && ly === E[1])) return false; weg.push(q); Ton.ton(300 + weg.length * 5, 0.03, 'triangle', 0.05); if (q[0] === E[0] && q[1] === E[1]) Ton.klong(); return true;
    };
    const feld = (q) => [Math.round((q[0] - 180) / g() + (N - 1) / 2), Math.round((q[1] - 10) / g() - 0.5)];
    return {
      stand: () => ({ weg, A, E, N, ges, frei, ort: (q) => [X(q[0]), Y(q[1])], raus: [...raus], G }), geh,
      ab: (q) => { const i = da(feld(q)); zieht = i >= 0; if (i >= 0 && i < weg.length - 1) { weg.length = i + 1; Ton.raste(); } }, auf: () => { zieht = false; },
      zug: (q) => { if (!zieht) return; const f = feld(q); for (let i = 0; i < 12; i++) { const [x, y] = weg[weg.length - 1], dx = f[0] - x, dy = f[1] - y; if (!dx && !dy) return; const a = [x + Math.sign(dx), y], b = [x, y + Math.sign(dy)], l = Math.abs(dx) >= Math.abs(dy) ? [a, b] : [b, a]; if (!l.some((n) => (n[0] !== x || n[1] !== y) && geh(n))) return; } },
      zeichne(c, dt, t, H) {
        const s = g(); kasten(c, -900, 0, 2200, H, '#a7b2ae'); kasten(c, X(0) - s / 2 - 7, Y(0) - s / 2 - 7, N * s + 14, N * s + 14, '#6d7c79'); kasten(c, X(0) - s / 2, Y(0) - s / 2, N * s, N * s, '#dfe6df');
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (frei(x, y)) kreis(c, X(x) + s / 2 - 1, Y(y) + s / 2 - 1, 1.6, '#b4c1b9');
        [...raus].forEach((k, nr) => { const x = (k % G) * 2, y = Math.floor(k / G) * 2; kasten(c, X(x) - s / 2 + 2, Y(y) - s / 2 + 2, s * 2 - 4, s * 2 - 4, '#f7faf8', 7); kasten(c, X(x) - s / 2 + 8, Y(y) - s / 2 + 8, s * 2 - 16, s * 2 - 16, '#cddbd6', 5); text(c, ['Wanne', 'Kasten', 'Ofen', 'WC'][nr % 4], X(x) + s / 2, Y(y) + s / 2, 13, '#48605b', 'center'); });
        const n = weg.length; for (let i = 1; i < n; i++) { const f = i / ges; linie(c, [weg[i - 1], weg[i]].map((q) => [X(q[0]), Y(q[1])]), `rgb(${216 - f * 165},${69 + f * 65},${47 + f * 160})`, s * 0.36); }
        kasten(c, X(A[0]) - s * 0.42, Y(N - 1) + s * 0.1, s * 0.84, s * 0.9, F.warm, 4); kasten(c, X(E[0]) - s * 0.42, Y(N - 1) + s * 0.1, s * 0.84, s * 0.9, F.kalt, 4); const e = weg[n - 1]; kreis(c, X(e[0]), Y(e[1]), s * 0.3 + Math.sin(t * 5) * 1.5, '#fff'); kreis(c, X(e[0]), Y(e[1]), s * 0.19, F.warm);
        anzeige(c, H - 54, [['Verlegt', `${Math.round(n * 1.05)} m`], ['Fläche', `${Math.round(n / ges * 100)} %`]]);
      },
    };
  };

  // ---------- Abfluss im Gefälle ----------
  SPIELE.gefaelle = (p, api) => {
    const N = 5, L = 0.6, k = Array.from({ length: N }, (_, i) => (i === N - 1 ? 0 : rnd(-6, 30))); let an = -1, feld = -1, fluss = -1, proben = 0;
    const X = (i) => 30 + i * 71, Y = (h) => api.H - 170 - h * 1.7, g = (i) => (k[i] - k[i + 1]) / 10 / L; // Prozent
    api.info(`${p.was || 'Abfluss DN 50'}: Schellen auf und ab ziehen. Zwischen zwei Schellen tippen legt die Wasserwaage auf.`);
    api.knoepfe([['Wasser durchlassen', () => { fluss = 0; proben++; Ton.rausch(500, 0.05); }], ['Schellen fest', () => {
      const l = [0, 1, 2, 3].map(g), mi = Math.min(...l), ma = Math.max(...l), m = []; if (mi < -0.05) m.push({ id: 'sack', wert: `${zahl(-mi)} % Gegengefälle` }); else if (mi < 0.95) m.push({ id: 'flach', wert: `${zahl(mi)} %, nötig mindestens 1 %` }); if (ma > 5.05) m.push({ id: 'steil', wert: `${zahl(ma)} %, höchstens 5 %` });
      api.fertig({ werte: [['Gefälle', `${zahl(mi)} bis ${zahl(ma)} %`]], m, guete: 100 - Math.max(0, 1 - mi) * 45 - Math.max(0, ma - 5) * 12 - Math.max(0, ma - mi - 1.5) * 6 });
    }, 'blau']]);
    return {
      stand: () => ({ X: k.map((_, i) => X(i)), Y: k.map(Y), g: [0, 1, 2, 3].map(g), k }),
      ab: (q) => { an = -1; k.forEach((h, i) => { if (i < N - 1 && Math.abs(q[0] - X(i)) < 22) an = i; }); if (an < 0) { const s = Math.floor((q[0] - X(0)) / 71); if (s >= 0 && s < N - 1) { feld = s; Ton.klopf(); } } }, auf: () => { an = -1; },
      zug: (q, d) => { if (an < 0) return; const a = Math.round(k[an]); k[an] = enge(k[an] - d[1] * 0.32, -30, 140); if (a !== Math.round(k[an])) Ton.raste(); },
      zeichne(c, dt, t, H) {
        kacheln(c, H, 48); kasten(c, -900, H - 118, 2200, 118, '#8f9996'); const pt = k.map((h, i) => [X(i), Y(h)]);
        rohr(c, 300, 0, 40, H, ['#c9d1d4', '#9aa6ab', '#6c7a80']); k.forEach((h, i) => { if (i < N - 1) { linie(c, [[X(i), 40], [X(i), Y(h) - 10]], F.stahlD, 3); kasten(c, X(i) - 12, 34, 24, 8, F.stahl, 2); } });
        linie(c, pt, '#77868b', 26); linie(c, pt.map(([x, y]) => [x, y - 5]), '#b9c4c8', 7);
        if (fluss >= 0) { fluss += dt * 1.5; const bis = Math.min(4, fluss); for (let i = 0; i < 4; i++) { if (i > bis) break; const e = Math.min(1, bis - i), a = pt[i], b = pt[i + 1]; linie(c, [[a[0], a[1] + 5], [a[0] + (b[0] - a[0]) * e, a[1] + 5 + (b[1] - a[1]) * e]], '#4fa8e6', 7); } const rueck = [0, 1, 2, 3].filter((i) => g(i) < 0.4); if (fluss > 4) { rueck.forEach((i) => kasten(c, X(i) + 12, (pt[i][1] + pt[i + 1][1]) / 2 - 2, 47, 9, '#2f78b4', 4)); } if (fluss > 6.5) { fluss = -1; Ton.rausch(0); api.info(rueck.length ? 'Irgendwo bleibt Wasser stehen.' : 'Läuft durch.'); } }
        k.forEach((h, i) => { if (i < N - 1) { if (i === an) kreis(c, X(i), Y(h), 27, 'rgba(46,143,216,.35)'); kasten(c, X(i) - 6, Y(h) - 18, 12, 36, F.zink, 3); } });
        if (feld >= 0) { const a = pt[feld], b = pt[feld + 1]; c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 24); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); kasten(c, -27, -10, 54, 14, F.kreppe, 3); kasten(c, -9, -8, 18, 9, '#c5e86c', 4); kreis(c, enge(-g(feld) * 2.4, -7, 7), -3.5, 3, '#f7ffd8'); c.restore(); }
        anzeige(c, H - 58, feld >= 0 ? [['Feld', `${feld + 1} von 4`], ['Gefälle', `${zahl(g(feld))} %`]] : [['Wasserwaage', 'liegt noch im Kasten']]);
      },
    };
  };

  // ---------- Abdrücken: pumpen, warten, undichte Stelle suchen ----------
  SPIELE.abdruecken = (p, api) => {
    // Trinkwasser: 11 bar, 10 Minuten. Fußbodenheizung (EN 1264-4): 4 bis 6 bar, ablesen nach 30, 60 und 90 Minuten.
    const fb = p.soll === 6, W = fb ? 30 : 10, NOETIG = fb ? 90 : 10, wort = fb ? 'Dreißig' : 'Zehn', [VON, BIS] = fb ? [3.95, 6.1] : [(p.soll || 11) - 0.3, (p.soll || 11) + 1.6];
    const Q = [[60, 70], [150, 70], [240, 70], [300, 130], [240, 190], [150, 190], [60, 190], [60, 130]], leck = new Set(misch([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, p.leck ?? ri(0, 2)));
    let druck = 0, hebel = 0, zeit = 0, gestartet = 0, angesehen = {}, min = 0, laeuft = 0, start = 0; const maxd = { v: 0 };
    api.info(`${p.was || 'Trinkwasserleitung, fertig verpresst'}. Hebel auf und ab pumpen. Verbindungen kann man antippen.`);
    const kn = () => api.knoepfe([['Ablassen', 0, '', (a) => { gestartet = a ? 2 : gestartet === 2 ? 0 : gestartet; }], [`${wort} Minuten warten`, () => { if (druck < 0.5) { api.info('Es ist noch kein Druck drauf.'); Ton.nein(); return; } laeuft = 1.6; start = druck; }], ['Protokoll schreiben', () => {
      const m = [], soll = fb ? '4 bis 6' : p.soll || 11; if (min < NOETIG || !maxd.v) m.push({ id: 'nichtgewartet', wert: min ? `nur ${min} Minuten` : 'nicht gewartet' }); if (maxd.v && (maxd.v < VON || maxd.v > BIS)) m.push({ id: 'pruefdruck', wert: `${zahl(maxd.v)} bar statt ${soll} bar` }); if (leck.size) m.push({ id: 'undicht', wert: `${leck.size} ${leck.size === 1 ? 'Verbindung' : 'Verbindungen'}` });
      api.fertig({ werte: [['Prüfdruck', `${zahl(maxd.v || druck)} bar`], ['Gewartet', `${min} min`]], m, std: min, guete: 100 - m.length * 30 - Math.max(0, min - NOETIG - 20) * 0.4 - Object.keys(angesehen).length * 1 });
    }, 'blau']]); kn();
    const hy = () => api.H - 150;
    return {
      stand: () => ({ leck: [...leck], druck, hy: hy(), Q, min, hebel }), zug: (q, d) => { if (q[1] < 230 || laeuft > 0) return; const a = hebel; hebel = enge(hebel + d[1] / 90, 0, 1); if (hebel > a && gestartet !== 2) { druck += (hebel - a) * 0.95 * (druck < 1 ? 0.6 : 1); if (hebel === 1) { Ton.klopf(); ruck(8); } } },
      ab: (q) => { const i = Q.findIndex((o) => Math.hypot(q[0] - o[0], q[1] - o[1]) < 26); if (i < 0) return; if (angesehen[i] === 'nass') { leck.delete(i); angesehen[i] = 'neu'; druck = Math.max(0, druck - 6); min = 0; maxd.v = 0; Ton.klick(); ruck(50); api.info('Nachgepresst. Dabei ist Druck verloren gegangen.'); return; } min += 1; angesehen[i] = leck.has(i) && druck > 4 ? 'nass' : 'trocken'; Ton.raste(); api.info(angesehen[i] === 'nass' ? 'Hier steht ein Tropfen. Noch einmal tippen presst nach.' : 'Hier ist es trocken.'); },
      zeichne(c, dt, t, H) {
        if (gestartet === 2) druck = Math.max(0, druck - dt * 5); if (druck > 15) { druck = 9; Ton.krach(); ruck(120); api.info('Das Sicherheitsventil der Pumpe hat abgeblasen.'); }
        if (laeuft > 0) { laeuft -= dt; druck = Math.max(0, druck - dt / 1.6 * leck.size * 0.55 * (druck / 11)); if (laeuft <= 0) { min += W; if (!maxd.v || start > maxd.v || leck.size === 0) maxd.v = start; api.info(`${wort} Minuten sind um.`); Ton.hell(); } }
        kacheln(c, H); linie(c, [...Q, Q[0]], '#8a4f2c', 17); linie(c, [...Q, Q[0]].map(([x, y]) => [x - 2, y - 3]), '#e7a676', 6); linie(c, [[150, 190], [150, 240]], '#8a4f2c', 14);
        Q.forEach(([x, y], i) => { kasten(c, x - 15, y - 15, 30, 30, verlauf(c, 0, y - 15, 0, y + 15, '#f8cca8', '#cf8655', '#8b4f2b'), 7); if (angesehen[i] === 'nass') { kreis(c, x + 4, y + 17 + Math.sin(t * 3) * 2, 5, '#4fa8e6'); } if (angesehen[i]) kreis(c, x + 13, y - 13, 6, angesehen[i] === 'nass' ? F.rot : F.gut); });
        uhr(c, 105, H - 150 > 300 ? 312 : H - 110, 54, druck, 16); text(c, `${zahl(druck)} bar`, 105, (H - 150 > 300 ? 312 : H - 110) + 74, 17, '#123', 'center', 1);
        const py = H - 40; kasten(c, 190, py - 60, 130, 60, F.rot, 8); kasten(c, 240, py - 92, 26, 34, '#33464b', 4); const w = -0.55 + hebel * 0.75; c.save(); c.translate(252, py - 88); c.rotate(w); kasten(c, -112, -7, 124, 14, '#33464b', 6); kasten(c, -122, -10, 40, 20, F.kreppe, 8); c.restore();
        if (laeuft > 0) { kasten(c, 110, 108, 140, 44, F.nacht, 8); text(c, `${Math.round((1 - laeuft / 1.6) * W)} min`, 180, 131, 20, F.hell, 'center', 1); }
      },
    };
  };
})();
