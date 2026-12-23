/* Handgriffe Technik: Leitung in der Wand führen, Steckdose anklemmen, Abwasser mit Gefälle, Rohre verpressen. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, zahl, misch } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, verlauf, anzeige, staub } = Hand.zeichen;

  // ---------- Leitungsweg: Installationszonen ----------
  SPIELE.schlitzen = (p, api) => {
    const B = 320, HO = 250, K = 344 / B, dose = [150, 220], ziel = [280, 30], tuer = [40, 126, 205], rohr = { x: ri(38, 44) * 5, bis: 110 };
    let weg = [dose], fertig = false; const st = staub(), m = [], X = (v) => 8 + v * K, Y = (h) => 20 + (HO - h) * K;
    api.info(`Von der Abzweigdose oben zur neuen Steckdose rechts unten. Tippen setzt den nächsten Eckpunkt.${p.gesucht ? '' : ' Was in der Wand steckt, weiß keiner.'}`);
    const treff = (a, b) => { if (a[0] === b[0]) return Math.abs(a[0] - rohr.x) < 3 && Math.min(a[1], b[1]) < rohr.bis; const t = (rohr.x - a[0]) / (b[0] - a[0]); return t >= 0 && t <= 1 && a[1] + (b[1] - a[1]) * t < rohr.bis; };
    const zoneH = (h) => (h >= 15 && h <= 45) || (h >= HO - 45 && h <= HO - 15);
    const zoneV = (x) => [[10, 30], [B - 30, B - 10], [tuer[1] + 10, tuer[1] + 30], [tuer[0] - 30, tuer[0] - 10]].some(([a, b]) => x >= a && x <= b);
    api.knoepfe([['Eckpunkt weg', () => { if (weg.length > 1) weg.pop(); fertig = false; Ton.raste(); }], ['Schlitz fräsen', () => {
      if (!fertig) { api.info('Der Weg reicht noch nicht bis zur Steckdose.'); Ton.nein(); return; }
      let schraeg = 0, ausser = 0, hit = 0;
      for (let i = 1; i < weg.length; i++) { const a = weg[i - 1], b = weg[i]; if (treff(a, b)) hit = 1; if (a[0] !== b[0] && a[1] !== b[1]) schraeg++; else if (a[1] === b[1]) { if (!zoneH(a[1])) ausser++; } else if (i !== weg.length - 1 && i !== 1 && !zoneV(a[0])) ausser++; }
      if (schraeg) m.push({ id: 'schraeg', wert: `${schraeg} Stück schräg verlegt` }); if (ausser) m.push({ id: 'zone', wert: `${ausser} Stück außerhalb` }); if (hit) { m.push({ id: 'rohrtreffer', wert: 'alte Wasserleitung angefräst' }); Ton.krach(); }
      const l = weg.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - weg[i][0], b[1] - weg[i][1]), 0) / 100; api.fertig({ werte: [['Leitungsweg', `${zahl(l)} m`]], m, extra: hit ? 380 : 0, std: hit ? 3 : 0, meldung: hit ? 'Wasser spritzt aus der Wand. Haupthahn zu, Installateur holen: 380 €.' : '' });
    }, 'blau']]);
    return {
      stand: () => ({ weg, dose, ziel, rohr, punkt: (a) => [X(a[0]), Y(a[1])] }),
      ab: (q) => { let a = [Math.round((q[0] - 8) / K / 5) * 5, Math.round((HO - (q[1] - 20) / K) / 5) * 5]; if (fertig || a[0] < 0 || a[0] > B || a[1] < 0 || a[1] > HO) return; if (Math.hypot(a[0] - ziel[0], a[1] - ziel[1]) <= 11) { a = [...ziel]; fertig = true; } const l = weg[weg.length - 1]; if (!fertig) { if (Math.abs(a[0] - l[0]) <= 7 && Math.abs(a[1] - l[1]) > 12) a[0] = l[0]; if (Math.abs(a[1] - l[1]) <= 7 && Math.abs(a[0] - l[0]) > 12) a[1] = l[1]; if (Math.abs(a[0] - ziel[0]) <= 6) a[0] = ziel[0]; } if (a[0] === l[0] && a[1] === l[1]) return; if (a[0] > tuer[0] && a[0] < tuer[1] && a[1] < tuer[2]) { api.info('Da ist die Tür.'); return; } weg.push(a); Ton.klopf(); st.neu(X(a[0]), Y(a[1]), 6, '#d6cdb8'); },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, F.betonD); kasten(c, 8, 20, 344, HO * K, F.putz); kasten(c, -900, 20 + HO * K, 2200, 14, F.holzD);
        kasten(c, X(tuer[0]) - 5, Y(tuer[2]) - 5, (tuer[1] - tuer[0]) * K + 10, tuer[2] * K + 5, '#b98d57'); kasten(c, X(tuer[0]), Y(tuer[2]), (tuer[1] - tuer[0]) * K, tuer[2] * K, '#e6cfa4'); kreis(c, X(tuer[1]) - 10, Y(100), 4, '#6a6159');
        if (p.gesucht) { c.globalAlpha = 0.55; linie(c, [[X(rohr.x), Y(0)], [X(rohr.x), Y(rohr.bis)]], F.blau, 9); c.globalAlpha = 1; text(c, 'Rohr geortet', X(rohr.x), Y(rohr.bis) - 12, 12.5, '#174a7d', 'center', 1); }
        linie(c, weg.map(([a, b]) => [X(a), Y(b)]), '#8a8070', 11); linie(c, weg.map(([a, b]) => [X(a), Y(b)]), '#f1efe9', 4); weg.forEach(([a, b]) => kreis(c, X(a), Y(b), 4.5, F.rot));
        kreis(c, X(dose[0]), Y(dose[1]), 12, '#5a5662'); kreis(c, X(dose[0]), Y(dose[1]), 8, '#d5d2da'); kasten(c, X(ziel[0]) - 13, Y(ziel[1]) - 13, 26, 26, '#fff', 4); kreis(c, X(ziel[0]), Y(ziel[1]), 9, '#d9dce2'); kreis(c, X(ziel[0]) - 3.5, Y(ziel[1]), 1.6, '#333'); kreis(c, X(ziel[0]) + 3.5, Y(ziel[1]), 1.6, '#333');
        const l = weg[weg.length - 1]; if (H - 20 - HO * K > 70) anzeige(c, Math.min(H - 54, 20 + HO * K + 24), [['über dem Boden', `${l[1]} cm`], ['unter der Decke', `${HO - l[1]} cm`], ['von links', `${l[0]} cm`]]); st.mal(c, dt);
      },
    };
  };

  // ---------- Steckdose: messen, freischalten, sichern, anklemmen ----------
  const FARBE = { neu: { L: ['#7a4a2b', 'braun'], N: ['#2f7fd0', 'blau'], PE: ['#5faa3c', 'grün-gelb'] }, alt: { L: ['#1d1b20', 'schwarz'], N: ['#9a9aa2', 'grau'], PE: ['#c8372b', 'rot'] } };
  SPIELE.klemmen = (p, api) => {
    const rollen = misch(['L', 'N', 'PE']), farb = FARBE[p.alt ? 'alt' : 'neu'], tausch = p.wirr ? misch(['L', 'N', 'PE']) : ['L', 'N', 'PE'], optik = rollen.map((r) => farb[tausch[['L', 'N', 'PE'].indexOf(r)]]), an = [1, 1, 1], mein = ri(0, 2);
    let modus = 'V', sonde = [], schild = false, term = [-1, -1, -1], zieh = null, schlag = 0, blitz = 0, offen = 0, kontrolle = false, wieder = 0;
    api.info(p.alt ? 'Alte Leitung, drei Adern. Den Farben traut hier niemand. Zwei Punkte antippen misst dazwischen.' : 'Drei Adern in der Dose. Zwei Punkte antippen misst dazwischen, Adern auf die Klemmen ziehen.');
    const TN = ['L', 'PE', 'N'], wx = (i) => 92 + i * 88, orte = () => ({ sich: [0, 1, 2].map((i) => [58 + i * 58, 44]), schloss: [262, 44], ader: [0, 1, 2].map((i) => [wx(i), api.H * 0.52]), schiene: [326, api.H * 0.52], klemm: [0, 1, 2].map((i) => [wx(i), api.H - 118]) });
    const kn = () => api.knoepfe([[modus === 'V' ? 'Misst Volt' : 'Misst Ohm', () => { modus = modus === 'V' ? 'O' : 'V'; Ton.klick(); kn(); }], ['Abklemmen', () => { term = [-1, -1, -1]; sonde = []; Ton.raste(); }], ['Zumachen', () => { if (term.includes(-1)) { api.info('An der Steckdose ist noch eine Klemme leer.'); Ton.nein(); return; } const m = []; if (rollen[term[1]] !== 'PE') m.push({ id: 'pefalsch', wert: `am Schutzkontakt liegt ${rollen[term[1]] === 'L' ? 'der Außenleiter' : 'der Neutralleiter'}` }); if (schlag) m.push({ id: 'unterspannung', wert: schlag > 1 ? `${schlag} Mal` : '' }); if (!schild) m.push({ id: 'ungesichert', wert: '' }); if (!kontrolle) m.push({ id: 'nichtgeprueft', wert: '' }); api.fertig({ werte: [['Geschaltet', schild ? 'mit Schloss und Schild' : 'ohne Sicherung'], ['Klemmen', 'belegt']], m }); }, 'blau']]);
    kn();
    const lesen = () => { if (sonde.length < 2) return '– – –'; const r = sonde.map((i) => (i === 3 ? 'E' : rollen[i])).sort().join(), strom = an[mein]; if (modus === 'V') return !strom ? '0 V' : { 'L,N': '231 V', 'L,PE': '229 V', 'E,L': '230 V', 'N,PE': '1 V', 'E,N': '1 V', 'E,PE': '0 V' }[r]; if (strom && r.includes('L')) return 'Sperre'; return r === 'E,PE' ? '0,3 Ω' : '> 20 MΩ'; };
    const nah = (q, l, d = 30) => { let k = -1; l.forEach((o, i) => { const e = Math.hypot(q[0] - o[0], q[1] - o[1]); if (e < d) { d = e; k = i; } }); return k; };
    return {
      stand: () => ({ rollen, optik: optik.map((o) => o[1]), an, mein, schild, term, orte: orte(), lesen: lesen(), modus }),
      ab: (q) => {
        const o = orte(), s = nah(q, o.sich, 28); if (s >= 0) { if (schild && !an[s]) { api.info('Da hängt dein Schloss.'); return; } an[s] = an[s] ? 0 : 1; sonde = [...sonde]; Ton.klick(); offen = 0; return; }
        if (nah(q, [o.schloss], 32) === 0) { if (an.every(Boolean)) { api.info('Es ist noch alles eingeschaltet.'); Ton.nein(); return; } schild = !schild; Ton.klong(); return; }
        const a = nah(q, [...o.ader, o.schiene], 34); if (a < 0) return; zieh = { i: a, q, w: 0 };
      },
      zug: (q, d) => { if (zieh) { zieh.q = q; zieh.w += Math.hypot(...d); } },
      auf: (q) => {
        if (!zieh) return; const z = zieh; zieh = null; if (z.w < 14) { sonde = sonde.length > 1 ? [z.i] : sonde.includes(z.i) ? [] : [...sonde, z.i]; Ton.raste(); if (sonde.length === 2 && modus === 'V' && !an[mein] && sonde.some((i) => rollen[i] === 'L')) kontrolle = true; return; }
        if (z.i > 2) return; const k = nah(q, orte().klemm, 42); if (k < 0) return; if (an[mein]) { schlag++; blitz = 0.5; an[mein] = 0; Ton.krach(); ruck(300); api.info('<b>Stromschlag.</b> Der Schutzschalter hat ausgelöst. Der Kreis war noch unter Spannung.'); return; }
        term = term.map((v) => (v === z.i ? -1 : v)); term[k] = z.i; Ton.klick(); ruck(15);
      },
      zeichne(c, dt, t, H) {
        const o = orte(); if (!an[mein] && !schild) { offen += dt; if (offen > 16 && !wieder) { wieder = 1; an[mein] = 1; Ton.klick(); api.info('Unten im Keller klackt es. Jemand wollte Licht haben.'); } }
        kasten(c, -900, 0, 2200, H, '#d8d3c6'); kasten(c, 14, 8, 332, 76, '#eef0f2', 6); kasten(c, 28, 18, 180, 56, '#c4c9cf', 3);
        o.sich.forEach(([x, y], i) => { kasten(c, x - 22, y - 24, 44, 48, '#fff', 3); kasten(c, x - 8, y - 14 + (an[i] ? 0 : 14), 16, 14, an[i] ? F.blau : '#3b3a42', 3); text(c, `FI/LS ${i + 1}`, x, y + 20, 11, '#4a4854', 'center', 1); });
        const [sx, sy] = o.schloss; if (schild) { kasten(c, sx - 40, sy - 23, 92, 46, F.kreppe, 4); text(c, 'Nicht', sx + 6, sy - 8, 14, '#7a2413', 'center', 1); text(c, 'schalten', sx + 6, sy + 9, 14, '#7a2413', 'center', 1); } else { c.setLineDash([5, 4]); c.strokeStyle = '#7d7a87'; c.lineWidth = 1.6; c.strokeRect(sx - 40, sy - 23, 92, 46); c.setLineDash([]); text(c, 'Schloss', sx + 6, sy - 8, 13, '#55525f', 'center'); text(c, 'und Schild', sx + 6, sy + 8, 13, '#55525f', 'center'); }
        // Messgerät
        const my = 96; kasten(c, 90, my, 180, 58, '#e8b72a', 10); kasten(c, 102, my + 9, 156, 40, '#cfd8c0', 5); text(c, lesen(), 250, my + 30, 25, '#22281c', 'right', 1); text(c, modus === 'V' ? 'V~' : 'Ω', 110, my + 30, 15, '#4b5340', 'left', 1);
        // Dose und Adern
        const ay = o.ader[0][1]; kreis(c, 180, my + 98, 30, '#4b4854'); optik.forEach((f, i) => { const k = term.indexOf(i), e = zieh && zieh.i === i && zieh.w > 14 ? zieh.q : k >= 0 ? [o.klemm[k][0], o.klemm[k][1] - 14] : o.ader[i]; c.beginPath(); c.moveTo(172 + i * 8, my + 98); c.bezierCurveTo(172 + i * 8, my + 150, e[0], e[1] - 50, e[0], e[1] - 9); c.strokeStyle = f[0]; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); if (f[1] === 'grün-gelb') { c.setLineDash([7, 9]); c.strokeStyle = '#f0dc4a'; c.stroke(); c.setLineDash([]); } linie(c, [[e[0], e[1] - 8], [e[0], e[1] + 7]], F.kupfer, 4.5); if (k < 0) text(c, f[1], e[0], e[1] + 21, 12.5, '#3b3a42', 'center'); });
        kasten(c, 312, ay - 38, 28, 76, F.kupfer, 3); [-22, 0, 22].forEach((d) => kreis(c, 326, ay + d, 5, '#7d4623')); text(c, 'Erdungs-', 326, ay + 50, 11.5, '#3b3a42', 'center'); text(c, 'schiene', 326, ay + 63, 11.5, '#3b3a42', 'center');
        sonde.forEach((i, k) => { const [x, y] = i === 3 ? o.schiene : term.includes(i) ? [o.klemm[term.indexOf(i)][0], o.klemm[term.indexOf(i)][1] - 14] : o.ader[i], f = k ? '#1d1b20' : '#c8372b'; linie(c, [[k ? 250 : 110, my + 56], [x + (k ? 12 : -12), y - 26], [x, y]], f, 3); kreis(c, x, y, 6, f); });
        // Steckdose von hinten
        const ky = o.klemm[0][1]; kasten(c, 48, ky - 20, 264, 108, '#fbfbfb', 12); kreis(c, 180, ky + 42, 34, '#e4e6ea'); kreis(c, 168, ky + 42, 4, '#333'); kreis(c, 192, ky + 42, 4, '#333'); kasten(c, 176, ky + 9, 8, 7, F.kupfer); kasten(c, 176, ky + 69, 8, 7, F.kupfer); o.klemm.forEach(([x, y], i) => { kasten(c, x - 21, y - 15, 42, 28, '#c5cad1', 4); kreis(c, x, y - 1, 8, term[i] >= 0 ? '#6f7780' : '#2f2e36'); text(c, i === 1 ? '⏚' : TN[i], x + (i === 1 ? 32 : i ? 0 : 0), y + (i === 1 ? 0 : 27), 15, '#3b3a42', 'center', 1); });
        if (blitz > 0) { blitz -= dt; c.globalAlpha = Math.min(1, blitz * 2); kasten(c, -900, 0, 2200, H, '#fffbe0'); c.globalAlpha = 1; }
      },
    };
  };

  // ---------- Abwasser: Schellen auf Gefälle ----------
  SPIELE.gefaelle = (p, api) => {
    const N = 5, L = 0.8, k = Array.from({ length: N }, (_, i) => (i === N - 1 ? 0 : rnd(-4, 26))), KY = 1.55; let an = -1, seg = -1;
    const X = (i) => 34 + i * 73, Y = (h) => api.H - 150 - h * KY, g = (i) => (k[i] - k[i + 1]) / 10 / L; // cm je Meter
    const MI = p.min || 1, MA = p.max || 5, ID = p.ids || ['sack', 'gefaelle', 'steil'];
    api.info(`${p.was}, 3,20 m. Rechts geht es in den ${p.ziel || 'Fallstrang'}. Schellen ziehen, zwischen zwei Schellen tippen legt die Wasserwaage auf.`);
    api.knoepfe([['Schellen fest, fertig', () => { const l = [0, 1, 2, 3].map(g), mi = Math.min(...l), ma = Math.max(...l), m = []; if (mi < -0.02) m.push({ id: ID[0], wert: `${zahl(-mi)} cm je Meter Gegengefälle` }); else if (mi < MI - 0.05) m.push({ id: ID[1], wert: `${zahl(mi)} cm je Meter, nötig mindestens ${zahl(MI, MI % 1 ? 1 : 0)} cm` }); if (ma > MA + 0.05) m.push({ id: ID[2], wert: `${zahl(ma)} cm je Meter, höchstens ${MA} cm` }); api.fertig({ werte: [['Gefälle', `${zahl(mi)} bis ${zahl(ma)} cm/m`]], m }); }, 'blau']]);
    return {
      stand: () => ({ k, X: k.map((_, i) => X(i)), Y: k.map(Y), g: [0, 1, 2, 3].map(g), KY }), ab: (q) => { an = -1; k.forEach((h, i) => { if (i < N - 1 && Math.abs(q[0] - X(i)) < 24) an = i; }); if (an < 0) { const s = Math.floor((q[0] - X(0)) / 73); if (s >= 0 && s < N - 1) { seg = s; Ton.klong(); } } }, auf: () => { an = -1; }, zug: (q, d) => { if (an < 0) return; const a = Math.round(k[an]); k[an] = enge(k[an] - d[1] * 0.35, -30, 150); if (Math.round(k[an]) !== a) Ton.raste(); },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#d5cfc1'); for (let y = 0; y < H / 28; y++) for (let x = -1; x < 7; x++) kasten(c, x * 64 + (y % 2) * 32, y * 28, 62, 26, '#cbbfa9', 1); kasten(c, -900, H - 96, 2200, 96, F.betonD);
        kasten(c, 312, 0, 34, H, verlauf(c, 312, 0, 346, 0, '#b8bec5', '#8e979f')); kasten(c, 306, Y(0) - 22, 46, 44, '#7e878f', 5);
        k.forEach((h, i) => { if (i === N - 1) return; const x = X(i), y = Y(h); linie(c, [[x, 60], [x, y - 10]], F.stahlD, 3); kasten(c, x - 12, 54, 24, 8, F.stahl, 2); });
        const pt = k.map((h, i) => [X(i), Y(h)]); linie(c, pt, '#79828a', 24); linie(c, pt.map(([x, y]) => [x, y - 4]), '#a8b0b7', 8);
        k.forEach((h, i) => { if (i === N - 1) return; const x = X(i), y = Y(h); if (i === an) kreis(c, x, y, 26, 'rgba(61,143,224,.35)'); kasten(c, x - 6, y - 17, 12, 34, F.zink, 3); });
        const s = seg >= 0 ? seg : 0; if (seg >= 0) { const [a, b] = [pt[s], pt[s + 1]]; c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 22); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); kasten(c, -27, -10, 54, 14, F.kreppe, 3); kasten(c, -9, -8, 18, 9, '#c5e86c', 4); kreis(c, enge(-g(s) * 2.4, -7, 7), -3.5, 3, '#f7ffd8'); c.restore(); }
        anzeige(c, H - 60, seg >= 0 ? [['Feld', `${s + 1} von 4`], ['Gefälle', `${zahl(g(s))} cm je m`]] : [['Wasserwaage', 'liegt noch im Kasten']]);
      },
    };
  };

  // ---------- Verpressen: entgraten, einstecken, pressen ----------
  SPIELE.pressen = (p, api) => {
    const N = 4, SOLL = 21, j = Array.from({ length: N }, () => ({ grat: 1, tief: 0, press: 0 })); let an = 0, wz = 'grat', druck = false, w0 = null, dreh = 0;
    const kn = () => api.knoepfe([['Entgraten', () => { if (j[an].tief > 1) { api.info('Das Rohr steckt schon im Fitting.'); return; } wz = 'grat'; api.info('Mit dem Entgrater am Rohrende im Kreis drehen.'); kn(); }, wz === 'grat' ? 'an' : ''], ['Einstecken', () => { wz = 'steck'; api.info(`Rohr in den Fitting schieben. Der Strich sitzt bei ${SOLL} mm.`); kn(); }, wz === 'steck' ? 'an' : ''], ['Pressen', 0, '', (a) => { if (a && j[an].tief < 1) { api.info('Es steckt noch kein Rohr drin.'); Ton.nein(); return; } druck = a; if (a && j[an].press < 1) Ton.rausch(180, 0.1); else Ton.rausch(0); }], [an < N - 1 ? 'Nächste' : 'Fertig', () => { if (an < N - 1) { an++; wz = 'grat'; kn(); return; } const m = [], u = j.filter((x) => x.press < 1).length, t = j.filter((x) => x.tief < SOLL - 2).length, g = j.filter((x) => x.grat > 0.25).length; if (u) m.push({ id: 'ungepresst', wert: `${u} von ${N} Verbindungen` }); if (t) m.push({ id: 'einsteck', wert: `${t} von ${N} Rohren, das kürzeste ${zahl(Math.min(...j.map((x) => x.tief)), 0)} mm` }); if (g) m.push({ id: 'rohrgrat', wert: `${g} von ${N} Rohren` }); api.fertig({ werte: [['Verbindungen', String(N)]], m }); }, 'blau']]);
    kn(); api.info(`${p.was || 'Kupferrohr 22 mm'}, vier Verbindungen. Am Rohrende steht noch der Sägegrat.`);
    const Y = () => api.H * 0.5, S = 3.4, ende = () => 150 + j[an].tief * S;
    return {
      stand: () => ({ j, an, wz, ende: [ende(), Y()], SOLL, S }), auf: () => { w0 = null; Ton.rausch(0); },
      ab: (q) => { if (q[1] < 44) { const i = Math.floor((q[0] - 100) / 40); if (i >= 0 && i < N) { an = i; wz = j[an].tief > 1 ? 'steck' : 'grat'; kn(); Ton.raste(); } } },
      zug: (q, d) => { const x = j[an]; if (wz === 'grat') { const w = Math.atan2(q[1] - Y(), q[0] - ende()); if (w0 !== null) { let e = w - w0; if (e > 3.14) e -= 6.283; if (e < -3.14) e += 6.283; dreh += e; x.grat = Math.max(0, x.grat - Math.abs(e) / 13); if (x.grat > 0) Ton.rausch(3200, 0.03); else Ton.rausch(0); } w0 = w; } else if (x.press < 1) { const a = x.tief; x.tief = enge(x.tief + d[0] / S * 0.55, 0, SOLL + 1); if (a < SOLL + 1 && x.tief >= SOLL + 1) { Ton.klong(); ruck(20); } } },
      zeichne(c, dt, t, H) {
        const x = j[an], y = Y(); if (druck && x.press < 1) { x.press += dt * 0.8; if (x.press >= 1) { Ton.klick(); ruck(60); Ton.rausch(0); } }
        kasten(c, -900, 0, 2200, H, '#cdd5da'); for (let i = 0; i < N; i++) { kasten(c, 102 + i * 40, 12, 34, 26, i === an ? F.blau : '#9ba5ad', 6); text(c, String(i + 1), 119 + i * 40, 26, 15, '#fff', 'center', 1); }
        const ku = verlauf(c, 0, y - 36, 0, y + 36, '#e7a676', '#c97f4e', '#8f5530'), e = ende(); kasten(c, -900, y - 36, 900 + e, 72, ku); kasten(c, e - SOLL * S - 1.2, y - 36, 2.4, 72, '#1f1d24');
        if (x.grat > 0.02) for (let i = 0; i < 12; i++) { const v = y - 34 + i * 6.2; linie(c, [[e, v], [e + 3 + ((i * 7) % 5) * x.grat * 2.4, v + ((i % 3) - 1) * 4]], '#f3c8a4', 2 * x.grat + 0.4); }
        // Fitting, davor durchscheinend
        c.globalAlpha = 0.86; const pr = Math.min(1, x.press) * 5; kasten(c, 150, y - 42, 210, 84, verlauf(c, 0, y - 42, 0, y + 42, '#efb488', '#cf8655', '#9a5c36'), 3); c.globalAlpha = 1; kasten(c, 158, y - 50 + pr, 24, 100 - pr * 2, verlauf(c, 0, y - 50, 0, y + 50, '#f3bd94', '#d18a5a', '#94572f'), 10); if (x.press >= 1) { kasten(c, 186, y - 38, 14, 76, '#a96a41', 2); linie(c, [[170, y - 45], [170, y + 45]], '#7b4526', 2); }
        if (druck) { const o = 40 - Math.min(1, x.press) * 26; flaeche(c, [[146, y - 58 - o], [206, y - 58 - o], [206, y - 40 - o * 0.6], [146, y - 40 - o * 0.6]], '#44414d'); flaeche(c, [[146, y + 58 + o], [206, y + 58 + o], [206, y + 40 + o * 0.6], [146, y + 40 + o * 0.6]], '#44414d'); kasten(c, 164, y + 58 + o, 26, 90, F.rot, 8); }
        if (wz === 'grat' && !druck && x.tief < 1) { c.save(); c.translate(e + 26, y); c.rotate(dreh); for (let i = 0; i < 6; i++) { c.rotate(1.0472); kasten(c, 12, -5, 18, 10, F.blau, 4); } kreis(c, 0, 0, 21, F.blau); kreis(c, 0, 0, 12, '#dfe6ec'); c.restore(); }
        anzeige(c, H - 60, [['Steckt', `${zahl(x.tief, 0)} mm`], ['Rohrende', x.grat > 0.25 ? 'scharfkantig' : 'glatt']]);
      },
    };
  };
})();
