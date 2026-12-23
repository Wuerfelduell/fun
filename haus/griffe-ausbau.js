/* Handgriffe Ausbau: Beläge raus, Estrich, Putz und Spachtel, streichen, abdichten, fliesen, Silikon, Trockenbau, Folie, Dielen, Fenster. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, zahl, mm } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, verlauf, anzeige, libelle, staub } = Hand.zeichen;

  // ---------- Alten Belag herausreißen ----------
  SPIELE.raus = (p, api) => {
    const W = 6, Z = 7, da = Array(W * Z).fill(3), st = staub(); let weg = 0, stiel = null;
    const g = () => ({ x: 12, y: 40, b: 336 / W, h: (api.H - 90) / Z });
    api.info(p.info || 'Mit dem Stemmeisen drunter und ziehen.'); api.knoepfe([['Rest liegen lassen, fertig', () => { const n = da.filter((v) => v > 0).length; if (n) { api.info(`Es sind noch ${n} Stücke fest.`); Ton.nein(); return; } api.fertig({ werte: [['Abgefahren', `${p.kg} kg Bauschutt`]] }); }, 'blau']]);
    const hau = (q, k) => { const o = g(), x = Math.floor((q[0] - o.x) / o.b), y = Math.floor((q[1] - o.y) / o.h), i = y * W + x; stiel = q; if (x < 0 || x >= W || y < 0 || y >= Z || da[i] <= 0) return; da[i] -= k; if (da[i] <= 0) { weg++; Ton.krach(); ruck(30); st.neu(q[0], q[1], 14, p.f[0]); } else if (Math.random() < 0.2) { Ton.klopf(); st.neu(q[0], q[1], 2, p.f[1]); } };
    return {
      stand: () => ({ da, W, Z, g: g() }), ab: (q) => hau(q, 1), zug: (q, d) => hau(q, Math.hypot(...d) * 0.045), auf: () => { stiel = null; },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#6f6a66'); const o = g(); kasten(c, o.x - 6, o.y - 6, 348, H - 78, F.beton);
        for (let i = 0; i < 40; i++) kasten(c, 20 + (i * 83) % 320, 46 + (i * 57) % (H - 110), 14, 5, 'rgba(70,65,58,.25)', 2);
        da.forEach((v, i) => { if (v <= 0) return; const x = o.x + (i % W) * o.b, y = o.y + Math.floor(i / W) * o.h; c.save(); c.translate(x + o.b / 2, y + o.h / 2); c.rotate((3 - v) * 0.035 * (i % 2 ? 1 : -1)); kasten(c, -o.b / 2 + 1, -o.h / 2 + 1, o.b - 2, o.h - 2, p.f[(i + Math.floor(i / W)) % 2], 1); if (v < 2.2) linie(c, [[-o.b * 0.3, -o.h * 0.4], [0, 0], [o.b * 0.2, o.h * 0.4]], 'rgba(0,0,0,.45)', 1.4); c.restore(); });
        st.mal(c, dt); if (stiel) { linie(c, [[stiel[0], stiel[1]], [stiel[0] + 46, stiel[1] - 74]], '#c0392b', 9); flaeche(c, [[stiel[0] - 8, stiel[1] + 6], [stiel[0] + 2, stiel[1] - 14], [stiel[0] + 12, stiel[1] - 6]], F.zink); }
      },
    };
  };

  // ---------- Estrich: Art wählen, dann abziehen ----------
  const ESTRICH = { ct: ['Zementestrich', 4.5], schnell: ['Schnellzementestrich', 4.5] };
  SPIELE.estrich = (p, api) => {
    const N = 58, h = new Float32Array(N), m = [], werte = []; let ph = 'wahl', latte = null, art = 'ct', rest = 0;
    for (let i = 0; i < N; i++) h[i] = 7 * Math.sin(i * 0.22 + rnd(0, 0.5)) + 5 * Math.sin(i * 0.61) + rnd(-2, 2) + 3;
    api.frage(`<b>${p.was}</b><br>Schwimmend auf Dämmung, 45 mm dick.`, [
      { id: 'a', name: 'Estrich', opt: [['ct', 'Zementestrich', `${p.preis} €`], ['schnell', 'Schnellzementestrich', `${p.preis * 3} €`]] },
      { id: 'r', name: 'Am Übergang zur Wand', opt: [['streifen', 'Randdämmstreifen stellen, Folie hochziehen'], ['wand', 'Bis an die Wand ziehen', 'gibt eine saubere Kante']] },
    ], (a) => { art = a.a; if (a.r === 'wand') m.push({ id: 'rand', wert: 'Estrich berührt die Wand' }); werte.push(['Estrich', ESTRICH[art][0]]); ph = 'zieh'; api.info('Zieh die Latte hin und her. Sie nimmt hohe Stellen mit und füllt Löcher.'); api.knoepfe([['Mörtel nachlegen', () => { rest += 22; Ton.dumpf(); }], ['Glätten, fertig', () => { const max = Math.max(...h), min = Math.min(...h), mit = h.reduce((x, y) => x + y, 0) / N; werte.push(['Höhenunterschied', `${zahl(max - min)} mm`]); if (max - min > 4) m.push({ id: 'uneben', wert: `${zahl(max - min)} mm auf 2 m, üblich sind höchstens 4 mm` }); if (mit < -5) m.push({ id: 'estrichduenn', wert: `im Mittel nur ${zahl(45 + mit, 0)} mm` }); api.fertig({ werte, m, art, extra: art === 'schnell' ? p.preis * 2 : 0 }); }, 'blau']]); });
    const B = 344 / N, L = 11;
    const zieh = (q, d) => {
      if (ph !== 'zieh') return; latte = q; const i0 = Math.round((q[0] - 8) / B - L / 2), l = []; for (let i = Math.max(0, i0); i < Math.min(N, i0 + L); i++) l.push(i); if (l.length < 4) return;
      const w = Math.min(1, Math.abs(d[0]) / 14), mit = l.reduce((s, i) => s + h[i], 0) / l.length, ziel = mit * 0.86; // die Latte liegt auf den Lehren auf, das zieht zur Sollhöhe
      l.forEach((i) => { const n = h[i] + (ziel - h[i]) * 0.34 * w; rest += h[i] - n; h[i] = n; if (rest < -30) { rest = -30; h[i] -= 0.05; } }); Ton.rausch(700, 0.03);
    };
    return {
      stand: () => ({ ph, h: [...h] }), ab: (q) => { latte = q; }, zug: zieh, auf: () => { latte = null; Ton.rausch(0); },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#dfe3e6'); const Y = H * 0.55; kasten(c, 0, Y - 130, 12, 330, F.putz); kasten(c, 348, Y - 130, 12, 330, F.putz);
        kasten(c, 0, Y + 95, 360, H, F.betonD); for (let i = 0; i < 9; i++) kasten(c, 8 + i * 38.6, Y + 55, 37, 40, i % 2 ? '#f3e9b8' : '#f7efc8'); linie(c, [[8, Y + 54], [352, Y + 54]], '#4a86c5', 2.5);
        const S = 3.2, p2 = [[8, Y + 54]]; for (let i = 0; i < N; i++) p2.push([8 + (i + 0.5) * B, Y - h[i] * S]); p2.push([352, Y + 54]); flaeche(c, p2, art === 'schnell' ? '#8f9698' : '#a3a29b'); for (let i = 0; i < 50; i++) kreis(c, 12 + (i * 59) % 336, Y + 10 + (i * 23) % 40, 1.8, '#c6c3b8');
        linie(c, [[8, Y], [352, Y]], F.blau, 1.2, [5, 5]);
        if (latte) { const x = enge(latte[0], 8 + L * B / 2, 352 - L * B / 2), i0 = enge(Math.round((x - 8) / B - L / 2), 0, N - L); let mx = -99; for (let i = i0; i < i0 + L; i++) mx = Math.max(mx, h[i]); kasten(c, x - L * B / 2, Y - mx * S - 15, L * B, 15, F.zink, 2); kasten(c, x - 12, Y - mx * S - 24, 24, 10, '#44414d', 4); }
        text(c, 'Wand', 20, Y - 114, 13, '#46525c'); text(c, 'Dämmung', 180, Y + 76, 13, '#7a6a20', 'center'); text(c, 'Betondecke', 180, Y + 124, 13, '#fff', 'center');
        const mx = Math.max(...h), mi = Math.min(...h); anzeige(c, 14, [['höchste Stelle', mm(mx)], ['tiefste Stelle', mm(mi)]]);
      },
    };
  };
  SPIELE.estrich.ART = ESTRICH;

  // ---------- Putz und Spachtel im Streiflicht ----------
  SPIELE.glaetten = (p, api) => {
    const W = 30, Z = 34, m = [], werte = []; let h = new Float32Array(W * Z), kelle = null, ph = p.frage ? 'wahl' : 'zieh';
    const bild = document.createElement('canvas'); bild.width = W; bild.height = Z; const bc = bild.getContext('2d'), id = bc.createImageData(W, Z);
    for (let k = 0; k < 16; k++) { const x = rnd(0, W), y = rnd(0, Z), r = rnd(2.5, 6), a = rnd(-3, 4) * (p.grob || 1); for (let j = 0; j < Z; j++) for (let i = 0; i < W; i++) h[j * W + i] += a * Math.exp(-((i - x) ** 2 + (j - y) ** 2) / r / r); }
    if (p.fugen) for (let j = 0; j < Z; j++) for (let i = 0; i < W; i++) if (Math.abs(i - 15) < 1.2 || (j === 12 && i < 15) || (j === 24 && i > 15)) h[j * W + i] -= 2.6;
    const g = () => ({ x: 8, y: 8, b: 344, h: api.H - 70 });
    const spann = () => { let mx = -99, mi = 99; for (let j = 2; j < Z - 2; j++) for (let i = 2; i < W - 2; i++) { const v = h[j * W + i]; mx = Math.max(mx, v); mi = Math.min(mi, v); } return mx - mi; };
    const los = () => { ph = 'zieh'; api.info('Zieh die Kelle über die Wand. Das Licht kommt von links und zeigt jede Beule.'); api.knoepfe([['Glatt genug, fertig', () => { const s = spann(); werte.push(['Größte Welle', `${zahl(s)} mm`]); if (s > p.tol) m.push({ id: 'wellig', wert: `${zahl(s)} mm, gewünscht höchstens ${zahl(p.tol)} mm` }); api.fertig({ werte, m }); }, 'blau']]); };
    if (p.frage) api.frage(p.frage.kopf, p.frage.gruppen, (a) => { m.push(...p.frage.urteil(a)); los(); }); else los();
    const zieh = (q, d) => { if (ph !== 'zieh') return; kelle = q; const o = g(), x = (q[0] - o.x) / o.b * W, y = (q[1] - o.y) / o.h * Z, bx = 5.2, by = 2.1, l = []; for (let j = Math.max(0, Math.ceil(y - by)); j <= Math.min(Z - 1, y + by); j++) for (let i = Math.max(0, Math.ceil(x - bx)); i <= Math.min(W - 1, x + bx); i++) l.push(j * W + i); if (l.length < 6) return; const w = Math.min(1, Math.hypot(...d) / 12), mit = l.reduce((s, i) => s + h[i], 0) / l.length * 0.9; l.forEach((i) => { h[i] += (mit - h[i]) * 0.3 * w; }); Ton.rausch(1500, 0.02); };
    const rgb = p.rgb || [226, 221, 208];
    return {
      stand: () => ({ ph, spann: spann(), g: g() }), ab: (q) => { kelle = q; }, zug: zieh, auf: () => { kelle = null; Ton.rausch(0); },
      zeichne(c, dt, t, H) {
        const o = g(); for (let j = 0; j < Z; j++) for (let i = 0; i < W; i++) { const k = j * W + i, dx = h[j * W + Math.min(W - 1, i + 1)] - h[j * W + Math.max(0, i - 1)], dy = h[Math.min(Z - 1, j + 1) * W + i] - h[Math.max(0, j - 1) * W + i], s = dx * 26 + dy * 10 - (i / W) * 16; for (let q = 0; q < 3; q++) id.data[k * 4 + q] = enge(rgb[q] + s, 20, 255); id.data[k * 4 + 3] = 255; }
        bc.putImageData(id, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(bild, o.x, o.y, o.b, o.h);
        kasten(c, 0, 8, 8, o.h, '#fff6d2'); kasten(c, -900, H - 62, 2200, 62, F.holzD); kasten(c, 8, H - 70, 344, 10, '#8e8a80');
        if (kelle) { kasten(c, kelle[0] - 60, kelle[1] - 13, 120, 26, F.zink, 3); kasten(c, kelle[0] - 60, kelle[1] + 9, 120, 3, F.stahl); kasten(c, kelle[0] - 34, kelle[1] - 7, 68, 12, F.holz, 6); }
      },
    };
  };

  // ---------- Rolle: streichen oder abdichten ----------
  SPIELE.rollen = (p, api) => {
    const dicht = p.dicht, W = 36, Z = 40, S = new Float32Array(W * Z), alt = new Float32Array(W * Z).fill(-99), an = new Uint8Array(W * Z), lagen = new Uint8Array(W * Z);
    const band = new Uint8Array(W), rohr = [[0.3, 0.3, 0], [0.62, 0.3, 0]]; let lage = 1, rolle = null, voll = 1, wz = 'rolle', zeit = 0, ph = 'wahl'; const m = [], werte = [];
    const farbe = p.farbe || ['#f4f3ee', '#d9c9a8'], g = () => ({ x: 8, y: 8, b: 344, h: api.H - 78 }), boden = 0.72;
    const kn = () => api.knoepfe(dicht ? [['Rolle', () => { wz = 'rolle'; kn(); }, wz === 'rolle' ? 'an' : ''], ['Band', () => { wz = 'band'; kn(); api.info('Mit dem Finger an der Ecke entlang drücken.'); }, wz === 'band' ? 'an' : ''], ['Manschette', () => { wz = 'man'; kn(); api.info('Auf das Rohr tippen.'); }, wz === 'man' ? 'an' : ''], ['Trocknen', trocknen], ['Fertig', schluss, 'blau']] : [['Farbe holen', () => { voll = 1; Ton.dumpf(); }], ['Trocknen', trocknen], ['Fertig', schluss, 'blau']]);
    function trocknen() { for (let i = 0; i < S.length; i++) { if (S[i] > 0.55) lagen[i] = Math.min(3, lagen[i] + 1); S[i] = 0; alt[i] = -99; } lage++; Ton.fertig(); api.info(dicht ? `Schicht ${lage}.` : `Anstrich ${lage}.`); }
    function schluss() {
      trocknen(); lage--; const fl = lagen.length, zu = lagen.filter((v) => v >= (dicht ? 2 : 1)).length / fl; werte.push([dicht ? 'Zwei Schichten' : 'Gedeckt', `${Math.round(zu * 100)} %`]);
      if (zu < 0.03) { api.info('Da ist noch nichts gemacht.'); Ton.nein(); werte.length = 0; return; }
      if (dicht) { if (zu < 0.96) m.push({ id: 'schicht', wert: `auf ${Math.max(1, Math.round((1 - zu) * 100))} % der Fläche fehlt eine Schicht` }); const b = band.filter(Boolean).length / W; if (b < 0.95) m.push({ id: 'band', wert: b ? `Ecke nur zu ${Math.round(b * 100)} % überbrückt` : 'kein Dichtband in der Ecke' }); const r = rohr.filter((q) => !q[2]).length; if (r) m.push({ id: 'manschette', wert: `${r} Rohr${r > 1 ? 'e' : ''} ohne Manschette` }); } else { if (zu < 0.97) m.push({ id: 'fleckig', wert: `${Math.max(1, Math.round((1 - zu) * 100))} % der Fläche scheinen durch` }); const a = an.filter(Boolean).length / fl; if (a > 0.05) m.push({ id: 'ansatz', wert: `auf ${Math.round(a * 100)} % der Fläche` }); }
      api.fertig({ werte, m, lagen: lage });
    }
    const los = () => { ph = 'roll'; kn(); api.info(dicht ? 'Dusche: Wand und Boden. Die Dichtmasse wird aufgerollt.' : `${p.was || 'Wand'}: Rollen, bevor die Kante antrocknet.`); };
    if (p.frage) api.frage(p.frage.kopf, p.frage.gruppen, (a) => { m.push(...p.frage.urteil(a)); los(); }); else los();
    const roll = (q) => {
      if (ph !== 'roll') return; const von = rolle || q, weg = Math.ceil(Math.hypot(q[0] - von[0], q[1] - von[1]) / 14); for (let i = 1; i < weg; i++) streich([von[0] + (q[0] - von[0]) * i / weg, von[1] + (q[1] - von[1]) * i / weg]); streich(q);
    };
    const streich = (q) => {
      rolle = q; const o = g(), x = (q[0] - o.x) / o.b * W, y = (q[1] - o.y) / o.h * Z;
      if (wz === 'band') { const e = (o.y + o.h * boden); if (Math.abs(q[1] - e) < 26) for (let i = Math.max(0, Math.floor(x - 1.5)); i <= Math.min(W - 1, x + 1.5); i++) band[i] = 1; return; } if (wz === 'man') return;
      let n = 0; for (let j = Math.max(0, Math.floor(y - 2.6)); j <= Math.min(Z - 1, y + 2.6); j++) for (let i = Math.max(0, Math.floor(x - 4.5)); i <= Math.min(W - 1, x + 4.5); i++) { const k = j * W + i; if (S[k] > 0.5 && zeit - alt[k] > 11 && alt[k] > 0 && !dicht) an[k] = 1; const v = Math.min(1, S[k] + 0.7 * (dicht ? 1 : Math.min(1, voll * 2.2))); if (v > S[k] + 0.02) { n += v - S[k]; if (S[k] <= 0.5) alt[k] = zeit; S[k] = v; } } if (!dicht) voll = Math.max(0, voll - n * 0.0014); if (n) Ton.rausch(1100, 0.025);
    };
    return {
      stand: () => ({ ph, S, lagen, band, rohr, W, Z, g: g(), boden, voll, wz, ansatz: an.reduce((s, v) => s + v, 0) }), zug: roll, auf: () => { rolle = null; Ton.rausch(0); },
      ab: (q) => { if (wz === 'man' && dicht && ph === 'roll') { const o = g(); rohr.forEach((r) => { if (Math.hypot(q[0] - o.x - r[0] * o.b, q[1] - o.y - r[1] * o.h) < 34) { r[2] = 1; Ton.klopf(); } }); return; } roll(q); },
      zeichne(c, dt, t, H) {
        zeit += dt; const o = g(), bw = o.b / W, bh = o.h / Z; kasten(c, -900, 0, 2200, H, dicht ? '#8d8a85' : F.holzD); kasten(c, o.x, o.y, o.b, o.h, dicht ? '#c5c2ba' : farbe[1]);
        if (!dicht) for (let i = 0; i < 26; i++) kasten(c, o.x + (i * 73) % 320, o.y + (i * 131) % (o.h - 20), 18, 12, 'rgba(120,95,50,.16)', 3); else kasten(c, o.x, o.y + o.h * boden, o.b, o.h * (1 - boden), '#a5a29a');
        const f1 = dicht ? ['#7fb4d9', '#3e7fb0'] : [farbe[0], farbe[0]]; for (let j = 0; j < Z; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (lagen[k]) { c.globalAlpha = dicht ? 0.9 : 1; kasten(c, o.x + i * bw, o.y + j * bh, bw + 0.6, bh + 0.6, lagen[k] > 1 ? f1[1] : f1[0]); } if (S[k] > 0) { c.globalAlpha = enge(S[k], 0, 1) * 0.95; kasten(c, o.x + i * bw, o.y + j * bh, bw + 0.6, bh + 0.6, dicht ? (lage > 1 ? '#4f92c4' : '#93c4e6') : zeit - alt[k] < 11 ? '#ffffff' : farbe[0]); } if (an[k]) { c.globalAlpha = 0.16; kasten(c, o.x + i * bw, o.y + j * bh, bw + 0.6, bh + 0.6, '#7d7a6b'); } } c.globalAlpha = 1;
        if (dicht) { const e = o.y + o.h * boden; linie(c, [[o.x, e], [o.x + o.b, e]], 'rgba(30,40,50,.5)', 2); for (let i = 0; i < W; i++) if (band[i]) kasten(c, o.x + i * bw, e - 13, bw + 0.6, 26, i % 2 ? '#e9edf0' : '#dfe5e9'); rohr.forEach((r) => { const x = o.x + r[0] * o.b, y = o.y + r[1] * o.h; if (r[2]) kasten(c, x - 27, y - 27, 54, 54, '#e4e9ec', 4); kreis(c, x, y, 13, F.kupfer); kreis(c, x, y, 8, '#4b2c18'); }); }
        else { kasten(c, 8, H - 60, 344, 10, '#f7f7f4'); text(c, 'Rolle', 16, H - 28, 13, '#fff'); kasten(c, 60, H - 34, 120, 12, 'rgba(0,0,0,.35)', 6); kasten(c, 60, H - 34, 120 * voll, 12, '#fff', 6); }
        if (rolle && wz === 'rolle') { kasten(c, rolle[0] - 43, rolle[1] - 13, 86, 26, dicht ? '#5a9fd0' : '#fff', 11); kasten(c, rolle[0] - 43, rolle[1] + 6, 86, 6, 'rgba(0,0,0,.15)', 4); linie(c, [[rolle[0] + 43, rolle[1]], [rolle[0] + 54, rolle[1]], [rolle[0] + 54, rolle[1] + 32], [rolle[0], rolle[1] + 36], [rolle[0], rolle[1] + 90]], F.stahlD, 4); }
      },
    };
  };

  // ---------- Fliesen: einteilen, dann satt andrücken ----------
  SPIELE.fliesen = (p, api) => {
    const w = p.fliese[0], hh = p.fliese[1], b = p.breite, soll = w >= 60 ? '10' : '8', m = [], werte = []; let ph = 'wahl', ver = 4, da = [], ring = null, druck = null, zahn = '8', rz = 3;
    const K = 336 / b, X0 = 12, spalten = () => { const l = []; for (let x = ver - w; x < b; x += w) { const a = Math.max(0, x), e = Math.min(b, x + w); if (e - a > 0.4) l.push([a, e - a]); } return l; }, RZ = () => enge(Math.floor((api.H - 110) / (hh * K)), 2, Math.max(3, Math.floor(20 / spalten().length))), g = () => ({ y: 58, h: Math.min(hh * K, (api.H - 80) / 2) });
    api.frage(`<b>Wand ${zahl(b, 0)} cm breit, Fliesen ${w} × ${hh} cm</b><br>Untergrund ist die Verbundabdichtung.`, [{ id: 'z', name: 'Zahnung der Kelle', opt: [['4', '4 mm'], ['8', '8 mm'], ['10', '10 mm']] }, { id: 'k', name: 'Kleber', opt: [['disp', 'Dispersionskleber aus dem Eimer', 'gebrauchsfertig, trocknet an der Luft'], ['c2', 'Flexkleber C2 zum Anrühren', 'bindet mit Wasser ab']] }], (a) => {
      zahn = a.z; if (a.k === 'disp') m.push({ id: 'kleber', wert: 'Dispersionskleber in der Dusche' }); werte.push(['Zahnung', `${zahn} mm`]); ph = 'teil'; api.info('Schieb das Raster, bis dir die Randstücke gefallen.');
      api.knoepfe([['So anfangen', () => { const l = spalten(), r = [l[0][1], l[l.length - 1][1]], k = Math.min(...r); werte.push(['Randstücke', `${zahl(r[0])} und ${zahl(r[1])} cm`]); if (k < w / 3) m.push({ id: 'streifen', wert: `${zahl(k)} cm schmal` }); da = []; rz = RZ(); for (let z = 0; z < rz; z++) l.forEach(([x, q]) => da.push({ x, b: q, z, an: 0, h: [] })); ph = 'leg'; Ton.klong(); api.info('Antippen setzt eine Fliese, noch einmal tippen klopft sie ab. Hohle Stellen fest andrücken.'); api.knoepfe([['Fertig', () => { const f = da.filter((q) => !q.an).length; if (f) { api.info(`Es fehlen noch ${f} Fliesen.`); Ton.nein(); return; } const hohl = da.filter((q) => q.h.some((s) => s.v > 0.3)).length; if (hohl) m.push({ id: 'hohl', wert: `${hohl} von ${da.length} Fliesen klingen hohl` }); if (Number(zahn) < Number(soll)) m.push({ id: 'zahnung', wert: `${zahn} mm bei ${w} × ${hh} cm` }); api.fertig({ werte, m }); }, 'blau']]); }, 'blau']]);
    });
    const finde = (q) => { const o = g(); return da.find((f) => q[0] > X0 + f.x * K && q[0] < X0 + (f.x + f.b) * K && q[1] > o.y + f.z * o.h && q[1] < o.y + (f.z + 1) * o.h); };
    return {
      stand: () => ({ ph, ver, w, b, sp: spalten(), da, orte: da.map((f) => [X0 + (f.x + f.b / 2) * K, g().y + (f.z + 0.5) * g().h, f.b * K, g().h]) }),
      ab: (q) => { if (ph !== 'leg') return; const f = finde(q), o = g(); if (!f) return; if (!f.an) { f.an = 1; for (let i = ri(zahn < soll ? 1 : 0, 2); i > 0; i--) f.h.push({ x: rnd(0.2, 0.8), y: rnd(0.2, 0.8), v: 1 }); Ton.dumpf(); return; } const fx = (q[0] - X0 - f.x * K) / (f.b * K), fy = (q[1] - o.y - f.z * o.h) / o.h, s = f.h.find((e) => e.v > 0.3 && Math.hypot((e.x - fx) * f.b * K, (e.y - fy) * o.h) < 38); ring = { x: q[0], y: q[1], t: 0, hohl: !!s }; if (s) { Ton.dumpf(); druck = { s, q }; } else Ton.hell(); },
      zug: (q, d) => { if (ph === 'teil') ver = ((ver + d[0] / K * 0.6) % w + w) % w || w; else if (druck) druck.q = q; }, auf: () => { druck = null; },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#c9cdd0'); if (ph !== 'leg') rz = RZ(); const o = g(); kasten(c, X0, o.y, 336, o.h * rz, '#4f92c4'); kasten(c, -900, o.y + o.h * rz, 2200, H, '#9b9892');
        const fl = (x, y, b2, h, f) => { kasten(c, x + 1, y + 1, b2 - 2, h - 2, f, 1.5); kasten(c, x + 1, y + 1, b2 - 2, 3, 'rgba(255,255,255,.6)', 1); };
        if (ph !== 'leg') { spalten().forEach(([x, q]) => { for (let z = 0; z < rz; z++) { c.globalAlpha = 0.72; fl(X0 + x * K, o.y + z * o.h, q * K, o.h, '#e8efe9'); c.globalAlpha = 1; } }); const l = spalten(); anzeige(c, 6, [['Rand links', `${zahl(l[0][1])} cm`], ['Rand rechts', `${zahl(l[l.length - 1][1])} cm`], ['Fliese', `${w} cm`]]); return; }
        if (druck && druck.s.v > 0) { druck.s.v = Math.max(0, druck.s.v - dt * 1.5); if (druck.s.v <= 0.3) { druck.s.v = 0; Ton.hell(); ruck(15); druck = null; } }
        da.forEach((f) => { const x = X0 + f.x * K, y = o.y + f.z * o.h; if (f.an) fl(x, y, f.b * K, o.h, '#edf3ee'); else for (let k = 1; k < o.h / 5; k++) linie(c, [[x + 3, y + k * 5], [x + f.b * K - 3, y + k * 5]], '#a7a197', 2); });
        if (druck) kreis(c, druck.q[0], druck.q[1], 24, 'rgba(61,143,224,.35)');
        if (ring) { ring.t += dt; c.beginPath(); c.arc(ring.x, ring.y, 8 + ring.t * 90, 0, 7); c.globalAlpha = Math.max(0, 1 - ring.t * 2.2); c.strokeStyle = ring.hohl ? '#a03a22' : '#2f8a58'; c.lineWidth = ring.hohl ? 7 : 2.5; c.stroke(); c.globalAlpha = 1; if (ring.t > 0.45) ring = null; }
        text(c, `${da.filter((f) => f.an).length} von ${da.length} gesetzt`, 180, 30, 15, '#26303a', 'center', 1);
      },
    };
  };

  // ---------- Silikon: gleichmäßig ziehen ----------
  SPIELE.silikon = (p, api) => {
    const N = 64, v = new Float32Array(N); let q0 = null, ph = 'wahl'; const m = [], werte = [];
    api.frage('<b>Fugen im Bad schließen</b><br>Die Fläche ist mit Zementmörtel verfugt. Offen sind noch die Ecken und der Übergang vom Boden zur Wand.', [{ id: 'f', name: 'Ecken und Bodenanschluss füllen mit', opt: [['grau', 'Fugenmörtel, wie die Fläche'], ['sili', 'Sanitärsilikon'], ['acryl', 'Acryl']] }], (a) => { werte.push(['Eckfugen', { grau: 'Fugenmörtel', sili: 'Silikon', acryl: 'Acryl' }[a.f]]); if (a.f !== 'sili') m.push({ id: 'eckfuge', wert: a.f === 'grau' ? 'starr verfugt' : 'Acryl im Nassbereich' }); ph = 'zieh'; api.info('In einem Zug die Ecke entlang. Zu schnell reißt die Raupe ab, zu langsam wird sie dick.'); api.knoepfe([['Herauskratzen', () => { v.fill(0); Ton.raste(); }], ['Abziehen, fertig', () => { const l = v.filter((x) => x < 0.35).length, d = v.filter((x) => x > 2.1).length; if (l > 1) m.push({ id: 'fugenloch', wert: `auf ${Math.round(l / N * 100)} % der Länge offen` }); if (d > N * 0.25) m.push({ id: 'wulstfuge', wert: `auf ${Math.round(d / N * 100)} % der Länge` }); api.fertig({ werte, m }); }, 'blau']]); });
    const X = (i) => 20 + i * 320 / (N - 1), Y = (i) => api.H * 0.5 + (i / (N - 1) - 0.5) * 60;
    return {
      stand: () => ({ ph, v, X: [...Array(N).keys()].map((i) => [X(i), Y(i)]) }), ab: (q) => { if (ph === 'zieh') { q0 = q; Ton.rausch(320, 0.03); } }, zug: (q) => { if (q0) q0 = q; }, auf: () => { q0 = null; Ton.rausch(0); },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#e4eae6'); flaeche(c, [[-900, Y(0) - 160], [1300, Y(N - 1) + 160], [1300, H + 900], [-900, H + 900]].map(([x, y], i) => (i < 2 ? [x, H / 2 + (x - 180) * 0.1875] : [x, y])), '#8f979c');
        for (let i = -3; i < 9; i++) { linie(c, [[i * 70, H / 2 + (i * 70 - 180) * 0.1875], [i * 70, -20]], '#c3cbc7', 2); linie(c, [[i * 70, H / 2 + (i * 70 - 180) * 0.1875], [i * 70 - 90, H + 40]], '#7a8287', 2); } for (let k = 1; k < 5; k++) { linie(c, [[-20, H / 2 - 37 - k * 62], [380, H / 2 + 37 - k * 62]], '#c3cbc7', 2); linie(c, [[-20, H / 2 - 37 + k * 74], [380, H / 2 + 37 + k * 74]], '#7a8287', 2); }
        linie(c, [[X(0), Y(0)], [X(N - 1), Y(N - 1)]], '#3a3f43', 5);
        if (q0) for (let i = 0; i < N; i++) { const e = Math.hypot(X(i) - q0[0], Y(i) - q0[1]); if (e < 15) v[i] = Math.min(3.4, v[i] + dt * 5.4 * (1 - e / 22)); }
        for (let i = 0; i < N; i++) if (v[i] > 0.1) kreis(c, X(i), Y(i), 2 + v[i] * 3.1, '#fbfdfc'); for (let i = 0; i < N; i++) if (v[i] > 0.1) kreis(c, X(i) - 1, Y(i) - 1.5, 0.6 + v[i] * 1.2, '#dfe6e4');
        if (q0) { flaeche(c, [[q0[0], q0[1]], [q0[0] + 12, q0[1] - 26], [q0[0] + 26, q0[1] - 18]], '#f4f4f4'); linie(c, [[q0[0] + 24, q0[1] - 28], [q0[0] + 78, q0[1] - 84]], F.blau, 22); }
      },
    };
  };

  // ---------- Ständerwand: Achsmaß ----------
  SPIELE.staender = (p, api) => {
    const K = 344 / 260, m = [], l = [rnd(30, 50), rnd(95, 115), rnd(150, 170), rnd(205, 225)].map((x) => Math.round(x * 2) / 2); let an = -1, ph = 'wahl';
    const X = (v) => 8 + v * K;
    api.frage(`<b>${p.was || 'Trennwand aus CW-Profilen'}</b>`, [{ id: 'u', name: 'Unter die UW-Schienen am Boden und an der Decke', opt: [['nix', 'Nichts, Metall auf Beton'], ['band', 'Trennwandband aufkleben']] }], (a) => { if (a.u === 'nix') m.push({ id: 'schallband', wert: 'Schienen ohne Dichtungsband' }); ph = 'stell'; api.info('Platten 125 cm breit, erste Platte ab der linken Wand. Schieb die Ständer.'); api.knoepfe([['Ständer fest, fertig', () => { const s = [...l].sort((x, y) => x - y), so = [62.5, 125, 187.5, 250], ab = s.map((x, i) => Math.abs(x - so[i])), g = Math.max(...ab); if (g > 1.25) m.push({ id: 'achsmass', wert: `bis ${zahl(g)} cm daneben` }); api.fertig({ werte: [['Ständer bei', s.map((x) => zahl(x)).join(' · ')]], m }); }, 'blau']]); });
    return {
      stand: () => ({ ph, l, X: l.map(X), K }), ab: (q) => { an = -1; let d = 26; l.forEach((v, i) => { const e = Math.abs(X(v) - q[0]); if (e < d) { d = e; an = i; } }); }, auf: () => { if (an >= 0) Ton.klong(); an = -1; }, zug: (q, d) => { if (an >= 0) { const alt = Math.round(l[an]); l[an] = enge(l[an] + d[0] / K * 0.7, 4, 258); if (Math.round(l[an]) !== alt) Ton.raste(); } },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#cfd8dd'); kasten(c, -900, H - 60, 2200, 60, F.beton); kasten(c, -900, 0, 2200, 52, F.betonD); kasten(c, 0, 40, 8, H - 90, F.putz);
        kasten(c, 8, 52, 344, 12, F.zink); kasten(c, 8, H - 72, 344, 12, F.zink);
        l.forEach((v, i) => { const x = X(v); kasten(c, x - 7, 60, 14, H - 128, verlauf(c, x - 7, 0, x + 7, 0, '#dfe6ea', '#9aa6af')); for (let k = 0; k < 5; k++) kasten(c, x - 3, 100 + k * (H - 200) / 5, 6, 20, '#7d8992', 3); if (i === an) { kasten(c, x - 34, 88, 68, 30, F.nacht, 7); text(c, zahl(Math.round(v * 2) / 2), x, 103, 17, '#fff', 'center', 1); } });
        kasten(c, 8, H - 46, 344, 26, F.kreppe, 3); for (let k = 0; k <= 26; k++) { linie(c, [[X(k * 10), H - 46], [X(k * 10), H - (k % 5 ? 38 : 32)]], '#3b3213', 1.3); if (!(k % 5)) text(c, String(k * 10), X(k * 10) + (k ? 0 : 3), H - 26, 11.5, '#3b3213', k ? 'center' : 'left', 1); }
      },
    };
  };

  // ---------- Beplanken: Schrauben setzen ----------
  SPIELE.schrauben = (p, api) => {
    const reihen = [6, 62.5, 119], s = []; let an = null; const X = (v) => 40 + v * 2.24, LG = p.decke ? 100 : 200, K = () => (api.H - 60) / LG, max = p.decke ? 17 : 25;
    api.info(`Gipskartonplatte ${p.decke ? 'an der Decke' : 'an der Wand'}, ${LG} cm Ausschnitt. Auf die Profile tippen und halten, bis der Kopf richtig sitzt.`);
    api.knoepfe([['Letzte raus', () => { s.pop(); Ton.raste(); }], ['Fertig', () => { let weit = 0; const m = []; reihen.forEach((_, r) => { const l = [0, ...s.filter((q) => q.r === r && q.t > 0.75).map((q) => q.y).sort((a, b) => a - b), LG]; for (let i = 1; i < l.length; i++) weit = Math.max(weit, l[i] - l[i - 1]); }); const tief = s.filter((q) => q.t > 1.45).length, hoch = s.filter((q) => q.t <= 0.75).length; if (!s.length) { api.info('Die Platte fällt dir entgegen.'); Ton.nein(); return; } if (weit > max + 3) m.push({ id: 'schraubweit', wert: `${zahl(weit, 0)} cm, erlaubt ${max} cm` }); if (tief > 1) m.push({ id: 'schraubtief', wert: `${tief} von ${s.length}` }); if (hoch > 1) m.push({ id: 'schraubhoch', wert: `${hoch} von ${s.length}` }); api.fertig({ werte: [['Schrauben', String(s.length)], ['Größter Abstand', `${zahl(weit, 0)} cm`]], m }); }, 'blau']]);
    return {
      stand: () => ({ s, X: reihen.map(X), K: K(), max, LG }), ab: (q) => { const y = (q[1] - 30) / K(); if (y < 0 || y > LG) return; let r = 0; reihen.forEach((v, i) => { if (Math.abs(X(v) - q[0]) < Math.abs(X(reihen[r]) - q[0])) r = i; }); if (Math.abs(X(reihen[r]) - q[0]) > 34) { api.info('Dahinter ist kein Profil.'); Ton.nein(); return; } an = s.find((e) => e.r === r && Math.abs(e.y - y) < 4.5) || null; if (!an) { an = { r, y, t: 0 }; s.push(an); } Ton.rausch(900, 0.07); }, auf: () => { an = null; Ton.rausch(0); },
      zeichne(c, dt, t, H) {
        if (an) { const a = an.t; an.t += dt * 1.9; if (a < 1 && an.t >= 1) { Ton.klick(); ruck(20); } }
        kasten(c, -900, 0, 2200, H, '#8a949b'); kasten(c, X(0), 30, 125 * 2.24, H - 60, F.gips); kasten(c, X(0), 30, 3, H - 60, '#cfccc2'); reihen.forEach((v) => linie(c, [[X(v), 34], [X(v), H - 34]], 'rgba(61,143,224,.4)', 1.5, [6, 7]));
        for (let k = 0; k <= LG / 25; k++) { linie(c, [[26, 30 + k * 25 * K()], [36, 30 + k * 25 * K()]], '#fff', 1.6); text(c, String(k * 25), 23, 30 + k * 25 * K(), 12, '#fff', 'right'); }
        s.forEach((q) => { const x = X(reihen[q.r]), y = 30 + q.y * K(); if (q.t > 1.45) { kreis(c, x, y, 7, '#9b978b'); kreis(c, x, y, 4, '#2d2c33'); } else if (q.t > 0.75) { kreis(c, x, y, 5.5, '#2d2c33'); linie(c, [[x - 2, y], [x + 2, y]], '#aaa', 1.4); } else { kasten(c, x + 1, y + 1, 10 * (1 - q.t), 6, 'rgba(0,0,0,.25)', 3); kreis(c, x - 2, y - 3, 6, '#3b3a42'); } });
        if (an) { const x = X(reihen[an.r]), y = 30 + an.y * K(); linie(c, [[x + 6, y - 6], [x + 34, y - 34]], F.stahlD, 6); linie(c, [[x + 34, y - 34], [x + 62, y - 62]], F.blau, 26); kasten(c, 8, y - 15, 58, 30, F.nacht, 7); text(c, `${zahl(an.y, 0)} cm`, 37, y, 15, '#fff', 'center', 1); }
      },
    };
  };

  // ---------- Dampfbremse: Bahnen und Durchdringungen verkleben ----------
  SPIELE.folie = (p, api) => {
    const N = 40, bahn = [0.3, 0.62].map(() => new Float32Array(N)), rand = [new Float32Array(N)], loch = [[0.42, 0.45, 0], [0.76, 0.2, 0]], m = [], werte = []; let ph = 'wahl', q0 = null;
    api.frage(`<b>Dachschräge, Zwischensparrendämmung</b><br>Sparrenabstand im Lichten ${p.feld} cm.`, [{ id: 'b', name: 'Mineralwolle zuschneiden auf', opt: [[p.feld - 2, `${p.feld - 2} cm`], [p.feld, `${p.feld} cm`], [p.feld + 1, `${p.feld + 1} cm`]] }, { id: 's', name: 'Die Dampfbremse kommt', opt: [['aussen', 'Zwischen Dachziegel und Dämmung'], ['innen', 'Auf die Raumseite der Dämmung']] }], (a) => { if (Number(a.b) <= p.feld) m.push({ id: 'daemmluecke', wert: `${a.b} cm in ${p.feld} cm` }); if (a.s === 'aussen') m.push({ id: 'folieaussen', wert: 'Dampfbremse auf der kalten Seite' }); ph = 'kleb'; api.info('Klebeband ziehen: mit dem Finger auf die Nähte drücken. Antippen setzt eine Manschette.'); api.knoepfe([['Fertig', () => { const off = [...bahn, ...rand].reduce((s, b) => s + b.filter((v) => v < 0.5).length, 0), l = loch.filter((x) => !x[2]).length; werte.push(['Verklebt', `${Math.round((1 - off / (N * 3)) * 100)} %`]); if (off > 3 || l) m.push({ id: 'leck', wert: [off > 3 ? `${zahl(off * 0.1)} m Naht offen` : '', l ? `${l} Durchdringung${l > 1 ? 'en' : ''} offen` : ''].filter(Boolean).join(', ') }); api.fertig({ werte, m }); }, 'blau']]); });
    const g = () => ({ y: 20, h: api.H - 100 });
    const druck = (q) => { if (ph !== 'kleb') return; q0 = q; const o = g(), i = Math.floor((q[0] - 8) / 344 * N); [...bahn.map((b, k) => [b, o.y + [0.3, 0.62][k] * o.h]), [rand[0], o.y + o.h]].forEach(([b, y]) => { if (Math.abs(q[1] - y) < 17) for (let k = Math.max(0, i - 1); k <= Math.min(N - 1, i + 1); k++) b[k] = Math.min(1, b[k] + 0.55); }); Ton.rausch(2600, 0.015); };
    return {
      stand: () => ({ ph, g: g(), nah: [0.3, 0.62, 1], loch }), zug: druck, auf: () => { q0 = null; Ton.rausch(0); },
      ab: (q) => { const o = g(); loch.forEach((l) => { if (ph === 'kleb' && Math.hypot(q[0] - 8 - l[0] * 344, q[1] - o.y - l[1] * o.h) < 26) { l[2] = 1; Ton.klopf(); } }); druck(q); },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, F.holzD); const o = g(); kasten(c, 8, o.y, 344, o.h, '#d9e6b9'); [0.16, 0.5, 0.84].forEach((x) => kasten(c, 8 + x * 344 - 9, o.y, 18, o.h, 'rgba(160,115,60,.25)')); for (let i = 0; i < 14; i++) text(c, 'innen', 30 + (i % 4) * 90, o.y + 26 + Math.floor(i / 4) * o.h / 3.6, 12, 'rgba(70,95,40,.4)');
        kasten(c, 0, o.y + o.h, 360, 80, F.putz); const zeig = (b, y) => { linie(c, [[8, y], [352, y]], '#7f9356', 2); for (let i = 0; i < N; i++) if (b[i] > 0) { c.globalAlpha = 0.4 + b[i] * 0.6; kasten(c, 8 + i * 344 / N, y - 9, 344 / N + 0.6, 18, F.blau); } c.globalAlpha = 1; };
        bahn.forEach((b, k) => zeig(b, o.y + [0.3, 0.62][k] * o.h)); zeig(rand[0], o.y + o.h); loch.forEach((l) => { const x = 8 + l[0] * 344, y = o.y + l[1] * o.h; if (l[2]) kasten(c, x - 22, y - 22, 44, 44, F.blau, 4); kreis(c, x, y, 11, '#26242b'); kreis(c, x, y, 7, '#dfe3e6'); });
        if (q0) { kreis(c, q0[0], q0[1] - 34, 25, F.blau); kreis(c, q0[0], q0[1] - 34, 14, '#e9d7b0'); linie(c, [[q0[0] - 22, q0[1] - 22], [q0[0], q0[1]]], F.blau, 10); }
      },
    };
  };

  // ---------- Dielen: Versatz und Dehnfuge ----------
  SPIELE.dielen = (p, api) => {
    const R = 5, L = p.diele, B = p.raum, m = [], werte = []; let r = 0, s = 60, reihen = [], fuge = 0, ph = 'wahl', verschnitt = 0; const K = 340 / B;
    api.frage(`<b>${p.was}</b><br>Raumlänge ${zahl(B / 100, 2)} m, Dielen ${zahl(L / 100, 2)} m lang.`, [{ id: 'f', name: 'Abstand zu allen Wänden', opt: [['0', 'Dicht an die Wand', 'keine Lücke unter der Leiste'], ['12', '10 bis 15 mm'], ['40', '4 cm']] }], (a) => { fuge = Number(a.f); werte.push(['Wandabstand', a.f === '12' ? '12 mm' : a.f === '0' ? 'keiner' : '40 mm']); if (!fuge) m.push({ id: 'dehnfuge', wert: 'Belag stößt an die Wand' }); if (fuge > 20) m.push({ id: 'fugebreit', wert: '4 cm, die Leiste deckt nur 2 cm' }); ph = 'leg'; kn(); });
    const teile = (x) => { const l = [x]; let rest = B - x; while (rest > 0.5) { l.push(Math.min(L, rest)); rest -= L; } return l; }, stoss = (x) => { const l = []; let y = 0; teile(x).slice(0, -1).forEach((v) => { y += v; l.push(y); }); return l; };
    const kn = () => { api.info(`Reihe ${r + 1} von ${R}: erste Diele zusägen, dann einklicken.`); api.knoepfe([['Einklicken', () => { const l = teile(s); reihen.push({ s, l }); verschnitt += L - l[l.length - 1]; Ton.klopf(); ruck(25); r++; if (r < R) { kn(); return; } let v = 999, k = 999; reihen.forEach((q, i) => { k = Math.min(k, ...q.l); if (i) stoss(q.s).forEach((a) => stoss(reihen[i - 1].s).forEach((b) => { v = Math.min(v, Math.abs(a - b)); })); }); werte.push(['Kleinster Versatz', `${zahl(v, 0)} cm`]); if (v < 40) m.push({ id: 'versatz', wert: `${zahl(v, 0)} cm, üblich mindestens 40 cm` }); if (k < 30) m.push({ id: 'stummel', wert: `${zahl(k, 0)} cm lang` }); api.fertig({ werte, m }); }, 'blau']]); };
    return {
      stand: () => ({ ph, r, s, B, L, K, reihen }), zug: (q, d) => { if (ph === 'leg') { const a = Math.round(s / 5); s = enge(s + d[0] / K * 0.7, 12, L); if (Math.round(s / 5) !== a) Ton.raste(); } },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, F.beton); const h = (H - 90) / R, d = (x, y, b, i, k) => { kasten(c, x + 0.6, y + 0.6, b - 1.2, h - 1.2, ['#c98f52', '#d39c60', '#be8347'][(i * 2 + k) % 3], 1); for (let q = 1; q < 4; q++) linie(c, [[x + 4, y + q * h / 4], [x + b * 0.5, y + q * h / 4 + ((i + q) % 3 - 1) * 2.5], [x + b - 4, y + q * h / 4]], 'rgba(90,50,15,.22)', 1); };
        kasten(c, 0, 0, 10, H, F.putz); kasten(c, 350, 0, 10, H, F.putz); reihen.forEach((q, i) => { let x = 10; q.l.forEach((b, k) => { d(x, 14 + i * h, b * K, i, k); x += b * K; }); });
        if (ph === 'leg' && r < R) { let x = 10; c.globalAlpha = 0.6; teile(s).forEach((b, k) => { d(x, 14 + r * h, b * K, r, k); x += b * K; }); c.globalAlpha = 1; const sx = 10 + s * K; linie(c, [[sx, 14 + r * h - 7], [sx, 14 + (r + 1) * h + 7]], F.rot, 2.5); kreis(c, sx, 14 + (r + 1) * h + 16, 12, F.zink); kreis(c, sx, 14 + (r + 1) * h + 16, 3, '#444'); }
        anzeige(c, H - 54, [['Erste Diele', `${zahl(s, 0)} cm`], ['Letzte Diele', `${zahl(teile(s).slice(-1)[0], 0)} cm`]]);
      },
    };
  };

  // ---------- Fenster: mit Keilen ausrichten, dann abdichten ----------
  SPIELE.fenster = (p, api) => {
    const k = [rnd(-4, 4), rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)], m = []; let an = -1; // Keile: unten links, unten rechts, Seite oben, Seite unten
    k[0] += 2.5; k[2] -= 2.5; const waage = () => k[1] - k[0], lot = () => k[2] - k[3]; api.info('Keile ziehen: Der Rahmen muss in Waage und Lot stehen, sonst schließt der Flügel nicht.');
    api.knoepfe([['Festschrauben', () => { const w = waage(), l = lot(); if (Math.abs(w) > 1.5 || Math.abs(l) > 1.5) m.push({ id: 'fensterschief', wert: `Waage ${mm(w)}, Lot ${mm(l)}` }); an = -2; api.frage('<b>Das Fenster sitzt.</b><br>Zwischen Rahmen und Mauer sind rundum 12 mm Luft.', [{ id: 's', name: 'Die Fuge füllen mit', opt: [['schaum', 'Montageschaum, Überstand abschneiden, fertig'], ['drei', 'Schaum oder Stopfwolle, innen und außen Dichtband']] }, { id: 'd', name: 'Wo soll die Fuge dichter gegen Wasserdampf sein?', opt: [['innen', 'Innen'], ['aussen', 'Außen'], ['gleich', 'Überall gleich']] }], (a) => { if (a.s === 'schaum') m.push({ id: 'nurschaum', wert: 'ohne Dichtbänder' }); else if (a.d !== 'innen') m.push({ id: 'dampfaussen', wert: a.d === 'aussen' ? 'dampfdichtes Band außen' : 'innen und außen gleich dicht' }); api.fertig({ werte: [['Waage', mm(w)], ['Lot', mm(l)]], m }); }, 'Fuge schließen'); }, 'blau']]);
    const orte = () => { const H = api.H; return [[92, H - 66], [268, H - 66], [312, 122], [312, H - 150]]; };
    return {
      stand: () => ({ k, orte: orte(), waage: waage(), lot: lot() }), ab: (q) => { an = -1; let d = 46; orte().forEach((o, i) => { const e = Math.hypot(q[0] - o[0], q[1] - o[1]); if (e < d) { d = e; an = i; } }); }, auf: () => { an = -1; }, zug: (q, d) => { if (an < 0) return; const v = an < 2 ? -d[1] : -d[0], a = Math.round(k[an] * 2); k[an] = enge(k[an] + v * 0.05, -9, 9); if (Math.round(k[an] * 2) !== a) Ton.raste(); },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, F.ziegel); for (let y = 0; y < H / 26; y++) for (let x = -1; x < 7; x++) { kasten(c, x * 62 + (y % 2) * 31, y * 26, 60, 24, (x + y) % 3 ? '#c9653f' : '#bf5c37', 1); } kasten(c, 34, 60, 292, H - 104, F.himmel); kasten(c, 34, H - 130, 292, 86, '#98bd78');
        c.save(); c.translate(180, H / 2 + 6 - (k[0] + k[1]) * 0.7); c.rotate(-waage() * 0.006); c.transform(1, 0, -lot() * 0.006, 1, 0, 0); const b = 244, h = H - 164; c.lineWidth = 15; c.strokeStyle = '#f7f8f8'; c.strokeRect(-b / 2 + 8, -h / 2 + 8, b - 16, h - 16); c.lineWidth = 8; c.strokeStyle = '#e4e8ea'; c.strokeRect(-b / 2 + 20, -h / 2 + 20, b - 40, h - 40); kasten(c, -b / 2 + 24, -h / 2 + 24, b - 48, h - 48, 'rgba(225,243,252,.45)'); flaeche(c, [[-60, -h / 2 + 24], [-10, -h / 2 + 24], [-60, h / 2 - 24], [-b / 2 + 24, h / 2 - 24], [-b / 2 + 24, h / 6]], 'rgba(255,255,255,.35)'); kasten(c, b / 2 - 26, -10, 8, 26, F.stahl, 3); c.restore();
        libelle(c, 180, 34, 130, waage(), 6); libelle(c, 20, H / 2, 130, lot(), 6, 1); orte().forEach(([x, y], i) => { if (i === an) kreis(c, x, y, 30, 'rgba(61,143,224,.4)'); c.save(); c.translate(x, y); if (i > 1) c.rotate(-Math.PI / 2); flaeche(c, [[-26, 10], [26, 10], [26, -2 - k[i]], [-26, 7]], F.holzH); flaeche(c, [[-26, 10], [26, 10], [26, 13], [-26, 13]], F.holzD); c.restore(); });
      },
    };
  };
})();
