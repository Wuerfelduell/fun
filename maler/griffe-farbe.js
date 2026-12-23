/* Handgriffe mit Farbe und Spachtel. Alle arbeiten auf derselben Wand (wand.js), jeder Fehler bleibt dort sichtbar.
   Das Werkzeug sitzt ein Stück über dem Finger, damit man sieht, was man tut. */
(() => {
  const { SPIELE, Ton, enge, rnd, ruck, zeichen: { F, text, kasten, linie, kreis, flaeche, verlauf } } = Hand;
  const { B, H: WH, N } = Wand, { X, Y, K } = Szene, U = Y + WH * K, HOCH = 34;
  const zelle = (x, y) => [(x - X) / K, (y - Y) / K];
  const css = Farbe.css, tief = (H) => enge(H - 52, U + 26, U + 60); // darunter beginnt die Wanne

  function griff(c, x, y, lang, f) { linie(c, [[x, y], [x, y + 14], [x + 7, y + 20], [x + 7, y + 20 + lang]], '#7f8a9b', 3); linie(c, [[x + 7, y + 22 + lang * 0.4], [x + 7, y + 22 + lang]], f, 8); }
  function rolle(c, x, y, b, last, farbe, dreh) {
    griff(c, x, y + 5, 30, F.rot);
    c.save(); c.beginPath(); c.roundRect(x - b / 2, y - 9, b, 18, 5); c.clip();
    kasten(c, x - b / 2, y - 9, b, 18, F.rolle);
    c.globalAlpha = enge(last * 1.3, 0, 1); kasten(c, x - b / 2, y - 9, b, 18, farbe); c.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const yy = ((dreh / 5 + i * 4.4) % 22 + 22) % 22 - 11; kasten(c, x - b / 2, y + yy, b, 1.2, 'rgba(255,255,255,.22)'); }
    kasten(c, x - b / 2, y + 4, b, 5, 'rgba(20,25,50,.2)');
    c.restore();
    if (last > 1.12) for (let i = 0; i < 3; i++) kreis(c, x - b * 0.35 + i * b * 0.35, y + 11 + (i % 2) * 3, 2.6, farbe);
  }
  function pinsel(c, x, y, last, farbe) {
    linie(c, [[x + 3, y + 8], [x + 16, y + 46]], F.holzD, 7);
    c.save(); c.translate(x, y); c.rotate(-0.25);
    kasten(c, -6, 5, 12, 8, F.metall);
    flaeche(c, [[-6, 5], [6, 5], [4.5, -7], [-4.5, -7]], '#5b4a39');
    c.globalAlpha = enge(last * 1.4, 0, 1); flaeche(c, [[-5.6, 1], [5.6, 1], [4.5, -7.6], [-4.5, -7.6]], farbe); c.restore();
  }
  function wanne(c, H, farbe, voll, x = 180, b = 150) {
    const y = H - 46;
    flaeche(c, [[x - b / 2, y], [x + b / 2, y], [x + b / 2 - 9, H - 8], [x - b / 2 + 9, H - 8]], '#3a4256');
    const t = y + 6 + (1 - voll) * 24;
    if (voll > 0.02) flaeche(c, [[x - b / 2 + 5 + (t - y) * 0.2, t], [x + b / 2 - 5 - (t - y) * 0.2, t], [x + b / 2 - 12, H - 11], [x - b / 2 + 12, H - 11]], farbe);
    for (let i = 0; i < 5; i++) linie(c, [[x + b * 0.08 + i * 12, y + 5], [x + b * 0.05 + i * 11, H - 14]], 'rgba(255,255,255,.16)', 1.5);
  }

  /** Wand oder Möbel streichen.
      p: { w, szene, ton: { rgb, nass, deck }, lack, offen, liter, band: {}, boden, breit, zone, zonen, zonenband } */
  SPIELE.streichen = (p, api) => {
    const s = Szene.SZENE[p.szene], m = s.maske, bd = p.band || {}, L1 = 1740000, art = p.lack ? 'lack' : 'wand';
    const a = Wand.anstrich({ w: p.w, m, f: p.ton.rgb, nass: p.ton.nass, deck: p.ton.deck || 1, offen: p.offen || 30, grenz: p.lack ? 118 : 163, zone: p.zone || null });
    let wz = p.lack ? 'rolle' : 'pinsel', last = 0, da = null, dreh = 0, taucht = false, liter = p.liter, spritz = 0, licht = 0, fast = 0;
    const HB = { rolle: p.lack ? 11 : p.breit ? 22 : 15, pinsel: 4.6 }, HHB = { rolle: 3.6, pinsel: 3 }, FASS = { rolle: p.breit ? 820000 : 560000, pinsel: 240000 };
    const oben = new Uint8Array(B), unten = new Uint8Array(B), ueber = new Uint8Array(N), tropf = [];
    const knoepfe = () => api.knoepfe([
      ['Pinsel', () => { wz = 'pinsel'; last = 0; knoepfe(); }, wz === 'pinsel' ? 'an' : 'hell'], [p.lack ? 'Lackrolle' : 'Rolle', () => { wz = 'rolle'; last = 0; knoepfe(); }, wz === 'rolle' ? 'an' : 'hell'],
      ['Licht', () => { licht = licht ? 0 : 1; knoepfe(); }, licht ? 'an' : 'hell'], ['Fertig', schluss, 'blau']]);
    const tauch = () => { if (wz === 'pinsel') last = Math.min(1, last + 0.6); };
    api.info(p.lack ? 'Wanne halten lädt die Rolle. Lack dünn aufziehen, dicke Stellen glänzen und laufen.' : 'In der Wanne halten lädt das Werkzeug. Ränder mit dem Pinsel, Fläche mit der Rolle.');
    knoepfe();
    /** Farbe, die danebengeht: 1 Zelle Spielraum, Band hält 9 Zellen, schlecht angedrücktes Band lässt etwas durch. */
    const daneben = (arr, i, tief, andruck) => {
      if (tief <= 1.2 || last < 0.05) return;
      if (andruck !== undefined && tief < 9) { if (Math.random() < (1 - andruck) * 0.05) arr[i] = Math.max(arr[i], 2); return; }
      arr[i] = Math.max(arr[i], Math.min(12, Math.round(tief)));
    };
    const zieh = (q, d) => {
      if (taucht) return;
      const w = Math.hypot(...d), [x, y] = zelle(q[0], q[1] - HOCH), hb = HB[wz], hh = HHB[wz], quer = wz === 'rolle' && Math.abs(d[0]) > Math.abs(d[1]) * 1.6;
      dreh += d[1];
      fast = fast * 0.8 + w * 0.2;
      if (last <= 0.02) return;
      const ab = Wand.auftrag(a, x, y, hb, hh, last, quer);
      last = Math.max(0, last - ab / FASS[wz]);
      if (!s.moebel) for (let i = Math.max(0, Math.round(x - hb)); i < Math.min(B, x + hb); i++) {
        daneben(oben, i, hh - y, bd.decke);
        daneben(unten, i, y + hh - WH, bd.leiste);
      }
      if (!s.moebel) for (let j = Math.max(0, Math.round(y - hh + 1.4)); j < Math.min(WH, y + hh - 1.4); j++) for (let i = Math.max(0, Math.round(x - hb + 1.4)); i < Math.min(B, x + hb - 1.4); i++) {
        const c = j * B + i, k = m[c];
        if (!k) continue;
        const r = s.m[k - 1], tief = Math.min(i - r[0], r[0] + r[2] - i, j - r[1], r[1] + r[3] - j), bn = bd['m' + (k - 1)];
        if (bn !== undefined && tief < 6 ? Math.random() < (1 - bn) * 0.02 : tief >= 0) ueber[c] = 1;
      }
      // Hastiges Rollen spritzt
      if (wz === 'rolle' && fast > 11.5 && last > 0.35 && Math.random() < 0.3) { spritz++; tropf.push([q[0] + rnd(-60, 60), U + rnd(16, 48), rnd(1, 2.6)]); }
    };
    function schluss() {
      Wand.laufen(a, 2.5);
      const e = Wand.trocknen(a);
      let klecks = 0;
      for (let i = 0; i < B; i++) klecks += (oben[i] ? 1 : 0) + (unten[i] ? 1 : 0);
      let u = 0;
      for (let c = 0; c < N; c++) u += ueber[c];
      api.fertig({ ...e, klecks: Math.round(klecks + u / 5), spritz, liter: Math.max(0, liter), menge: a.voll / L1, geht: { oben, unten } });
    }
    return {
      a, schluss,
      get last() { return last; }, set last(v) { last = v; }, get liter() { return liter; }, wz: (n) => { wz = n; knoepfe(); },
      ab: (q) => { taucht = q[1] > tief(api.H); if (taucht && liter > 0) { Ton.schmatz(); tauch(); } da = q; if (!taucht) zieh(q, [0, 1]); },
      zug: (q, d) => { da = q; zieh(q, d); },
      auf: () => { da = null; taucht = false; },
      zeichne: (c, dt, t, H) => {
        Wand.laufen(a, dt);
        if (taucht && liter > 0) { const v = Math.min(dt * (wz === 'rolle' ? 1.15 : 1.4), (wz === 'rolle' ? 1.5 : 1.1) - last); last += v; liter -= v * FASS[wz] / L1; }
        Szene.rahmen(c, p.szene, H, { boden: p.boden });
        Wand.mal(c, p.w, X, Y, B * K, WH * K, { a, licht, schmutz: p.schmutz, schmutzfarbe: p.schmutzfarbe });
        if (s.moebel) Szene.malKommode(c, X, Y, B * K, WH * K);
        Szene.masken(c, p.szene);
        if (p.zonen) p.zonen.forEach((z) => malZonenband(c, z));
        Szene.band(c, p.szene, bd);
        const f = css(p.ton.nass);
        for (let i = 0; i < B; i++) { if (oben[i]) kasten(c, X + i * K, Y - oben[i] * K, K + 0.4, oben[i] * K, f); if (unten[i]) kasten(c, X + i * K, U, K + 0.4, Math.min(10, unten[i] * K), f); }
        for (let k = 0; k < N; k++) if (ueber[k]) kasten(c, X + (k % B) * K, Y + Math.floor(k / B) * K, K + 0.4, K + 0.4, f);
        tropf.forEach(([x, y, r]) => kreis(c, x, y, r, f));
        wanne(c, H, f, enge(liter / Math.max(p.liter, 0.1), 0, 1));
        if (liter <= 0) text(c, 'Kübel leer', 180, H - 26, 16, '#fff', 'center', 1);
        const q = da && !taucht ? [da[0], da[1] - HOCH] : taucht ? [180, H - 58] : [318, H - 60];
        (wz === 'rolle' ? rolle(c, q[0], q[1], HB.rolle * 2 * K, last, f, dreh) : pinsel(c, q[0], q[1], last, f));
        if (taucht) { kasten(c, 280, H - 40, 70, 10, 'rgba(255,255,255,.25)', 5); kasten(c, 280, H - 40, 70 * enge(last / 1.5, 0, 1), 10, last > 1.08 ? F.rot : F.gelb, 5); }
      },
    };
  };
  function malZonenband(c, z) {
    [[z.y0, z.k0, -2.4], [z.y1, z.k1, 2.4]].forEach(([y, k, d]) => { linie(c, [[X, Y + (y + d) * K], [X + B * K, Y + (y + d + k * B) * K]], F.krepp, 4.6 * K); linie(c, [[X, Y + (y + d) * K], [X + B * K, Y + (y + d + k * B) * K]], 'rgba(255,255,255,.18)', 2); });
  }

  /** Grundieren, waschen, einkleistern: alles gleichmäßig erreichen. p: { w, szene, art: 'drauf'|'weg', farbe: [r,g,b], schmutz: Uint8Array (bei weg), name } → anteil */
  SPIELE.wischen = (p, api) => {
    const m = Szene.SZENE[p.szene].maske, weg = p.art === 'weg', feld = weg ? p.schmutz : new Uint8Array(N);
    let rein = 1, da = null, taucht = false, n = 0, offen = 1, tk = 0;
    for (let c = 0; c < N; c++) if (!m[c]) n++;
    api.info(weg ? 'Mit kräftigen Zügen abwaschen. Ein schmutziger Schwamm verteilt nur, im Kübel auswaschen.' : `${p.name || 'Grundierung'} satt auftragen. In den Kübel tippen lädt den Quast nach.`);
    const schluss = () => { api.fertig({ anteil: 1 - offen, feld }); };
    const rechne = () => { let s = 0; for (let c = 0; c < N; c++) if (!m[c]) s += weg ? feld[c] / 255 : feld[c] < 120 ? 1 : 0; offen = s / n; };
    rechne();
    api.knoepfe([['Fertig', schluss, 'blau']]);
    const HB = 15, HHB = 7;
    return {
      schluss, get offen() { return offen; }, get rein() { return rein; },
      ab: (q) => { taucht = q[1] > tief(api.H); da = q; if (taucht) { rein = 1; Ton.platsch(); } },
      zug: (q, d) => {
        da = q;
        if (taucht || rein < 0.03) return;
        const [x, y] = zelle(q[0], q[1] - HOCH), w = Math.hypot(...d);
        for (let j = Math.max(0, Math.round(y - HHB)); j < Math.min(WH, y + HHB); j++) for (let i = Math.max(0, Math.round(x - HB)); i < Math.min(B, x + HB); i++) {
          const c = j * B + i;
          if (m[c]) continue;
          if (weg) { const v = Math.min(feld[c], Math.round(w * 9 * rein * (1 + Wand.korn[c] * 0.4))); feld[c] -= v; rein -= v / 1900000; } else if (feld[c] < 255) { const v = Math.min(255 - feld[c], Math.round(w * 16 * Math.sqrt(rein))); feld[c] += v; rein -= v / 2100000; }
        }
        rein = Math.max(0, rein);
      },
      auf: () => { da = null; taucht = false; },
      zeichne: (c, dt, t, H) => {
        if ((tk += dt) > 0.3) { tk = 0; rechne(); }
        Szene.rahmen(c, p.szene, H, { boden: p.boden });
        Wand.mal(c, p.w, X, Y, B * K, WH * K, { schmutz: weg ? feld : halb(feld), schmutzfarbe: p.farbe });
        if (p.szene === 'kommode') Szene.malKommode(c, X, Y, B * K, WH * K);
        Szene.masken(c, p.szene); Szene.band(c, p.szene, p.band);
        const kf = weg ? css(Farbe.mitte([150, 200, 225], p.farbe, 0.35).map(Math.round)) : css(p.farbe);
        wanne(c, H, kf, 0.9, 180, 120);
        const q = da && !taucht ? [da[0], da[1] - HOCH] : [318, H - 34];
        if (weg) { c.save(); c.translate(q[0], q[1]); kasten(c, -30, -14, 60, 28, '#ffd34d', 8); c.globalAlpha = 1 - rein; kasten(c, -30, -14, 60, 28, css(Farbe.mitte(p.farbe, [60, 50, 40], 0.5).map(Math.round)), 8); c.globalAlpha = 1; for (let i = 0; i < 7; i++) kreis(c, -22 + i * 7.5, (i % 3) * 7 - 7, 1.8, 'rgba(80,50,0,.3)'); c.restore(); } else {
          linie(c, [[q[0], q[1] + 8], [q[0] + 6, q[1] + 52]], F.holzD, 9); kasten(c, q[0] - 30, q[1], 60, 10, F.holz, 3); kasten(c, q[0] - 29, q[1] - 13, 58, 14, '#efe6cf', 2); c.globalAlpha = rein; kasten(c, q[0] - 29, q[1] - 13, 58, 9, css(p.farbe), 2); c.globalAlpha = 1;
        }
      },
    };
  };
  let hb = null;
  const halb = (f) => { hb = hb || new Uint8Array(N); for (let c = 0; c < N; c++) hb[c] = f[c] * 0.55; return hb; };

  /** Löcher und Risse füllen. p: { w, szene, sp: { fuell } } */
  SPIELE.spachteln = (p, api) => {
    const m = Szene.SZENE[p.szene].maske;
    let da = null, licht = 0, wi = 0;
    const knoepfe = () => api.knoepfe([['Licht', () => { licht = licht ? 0 : 1; knoepfe(); }, licht ? 'an' : 'hell'], ['Fertig', schluss, 'blau']]);
    function schluss() { Wand.schwinden(p.w, p.sp); api.fertig({}); }
    api.info('Spachtel über Löcher und Risse ziehen. Was überquillt, mit einem zweiten Zug abnehmen.');
    knoepfe();
    return {
      schluss, ab: (q) => { da = q; },
      zug: (q, d) => { da = q; wi = Math.atan2(d[1], d[0]); const [x, y] = zelle(q[0], q[1] - HOCH), l = Math.abs(d[0]) > Math.abs(d[1]); if (Wand.spachtel(p.w, p.sp, x, y, l ? 2.5 : 12, l ? 12 : 2.5, m)) Ton.raste(); },
      auf: () => { da = null; },
      zeichne: (c, dt, t, H) => {
        Szene.rahmen(c, p.szene, H, { boden: p.boden });
        Wand.mal(c, p.w, X, Y, B * K, WH * K, { licht, schmutz: p.schmutz, schmutzfarbe: p.schmutzfarbe });
        if (p.szene === 'kommode') Szene.malKommode(c, X, Y, B * K, WH * K);
        Szene.masken(c, p.szene); Szene.band(c, p.szene, p.band);
        kasten(c, 40, H - 40, 90, 30, '#3a4256', 5); kasten(c, 45, H - 46, 80, 18, '#eceae2', 8);
        const q = da ? [da[0], da[1] - HOCH] : [250, H - 34], l = Math.abs(Math.cos(wi)) > 0.7;
        c.save(); c.translate(...q); if (l) c.rotate(Math.PI / 2);
        kasten(c, -24, -4, 48, 8, '#eceae2', 3); flaeche(c, [[-24, 1], [24, 1], [9, 22], [-9, 22]], F.metall); kasten(c, -7, 20, 14, 30, F.rot, 5); c.restore();
      },
    };
  };

  /** Schleifen: Buckel, Läufer und Grate weg, glatte Flächen matt. p: { w, szene, maschine, matt: Uint8Array oder null } → matt: Anteil */
  SPIELE.schleifen = (p, api) => {
    const m = Szene.SZENE[p.szene].maske, st = Hand.zeichen.staub(), hbr = p.maschine ? 14 : 11, hho = p.maschine ? 14 : 7;
    let da = null, licht = p.lampe ? 1 : 0, wkl = 0, zuletzt = 0;
    const knoepfe = () => api.knoepfe([['Licht', () => { licht = licht ? 0 : 1; knoepfe(); }, licht ? 'an' : 'hell'], ['Fertig', schluss, 'blau']]);
    function schluss() { let s = 0, n = 0; if (p.matt) for (let c = 0; c < N; c++) if (!m[c]) { n++; if (p.matt[c] > 100) s++; } api.fertig({ matt: n ? s / n : 1 }); }
    api.info(p.matt ? 'Die ganze Fläche schleifen, bis nichts mehr glänzt. Licht von der Seite zeigt Buckel.' : 'Buckel und Grate abschleifen. Licht von der Seite zeigt sie.');
    knoepfe();
    return {
      schluss, ab: (q) => { da = q; },
      zug: (q, d) => {
        da = q; const w = Math.hypot(...d), [x, y] = zelle(q[0], q[1] - HOCH);
        const n = Wand.schleif(p.w, x, y, hbr, hho, m, p.maschine ? 2 : 1);
        if (p.matt) for (let j = Math.max(0, Math.round(y - hho)); j < Math.min(WH, y + hho); j++) for (let i = Math.max(0, Math.round(x - hbr)); i < Math.min(B, x + hbr); i++) { const c = j * B + i; p.matt[c] = Math.min(255, p.matt[c] + w * (p.maschine ? 14 : 8)); }
        if (Math.random() < 0.2 + n / 200) st.neu(q[0] + rnd(-16, 16), q[1] - HOCH + 8, 1, '#efece2', 0.5);
        Ton.rausch(p.maschine ? 900 : 2600, 0.035); zuletzt = 0; wkl += w;
      },
      auf: () => { da = null; Ton.rausch(0); },
      zeichne: (c, dt, t, H) => {
        if ((zuletzt += dt) > 0.12) Ton.rausch(0);
        Szene.rahmen(c, p.szene, H, { boden: p.boden });
        Wand.mal(c, p.w, X, Y, B * K, WH * K, { licht, schmutz: p.matt || p.schmutz, schmutzfarbe: p.matt ? [236, 232, 222] : p.schmutzfarbe });
        if (p.matt) { c.save(); c.globalAlpha = 0.25; for (let i = 0; i < 4; i++) flaeche(c, [[40 + i * 80, Y], [62 + i * 80, Y], [22 + i * 80, U], [i * 80, U]], '#fff'); c.restore(); }
        if (p.szene === 'kommode') Szene.malKommode(c, X, Y, B * K, WH * K);
        Szene.masken(c, p.szene); Szene.band(c, p.szene, p.band); st.mal(c, dt);
        const q = da ? [da[0], da[1] - HOCH] : [300, H - 34];
        if (p.maschine) { kreis(c, q[0], q[1], 28, '#c98a4b'); kreis(c, q[0], q[1], 22, '#2f7d5b'); kasten(c, q[0] - 8, q[1], 16, 46, '#26324f', 7); } else { kasten(c, q[0] - 22, q[1] - 14, 44, 28, '#b9713a', 3); kasten(c, q[0] - 20, q[1] - 11, 40, 20, F.holz, 4); }
      },
    };
  };

  /** Farbe mischen. p: { ziel: [r,g,b], messen, liter } → { rgb, nass, de, liter, rezept } */
  SPIELE.mischen = (p, api) => {
    const P = Object.keys(Farbe.PASTE), rez = {}, spr = [];
    let weiss = 1, probe = null, dreh = 0, farbe = Farbe.misch({}, 1, true), zeig = farbe, zahl = 0;
    P.forEach((k) => { rez[k] = 0; });
    api.info('Pasten antippen, jeder Tipp ist ein Spritzer. Nass sieht Farbe dunkler aus, der Föhn zeigt sie trocken.');
    const neu = () => { farbe = Farbe.misch(rez, weiss, true); };
    const dazu = (k) => { if (zahl > 60) return; zahl++; if (k === 'weiss') weiss += 0.2; else rez[k]++; spr.push({ f: k === 'weiss' ? '#ffffff' : Farbe.PASTE[k].zeig, t: 0, x: rnd(-26, 26), y: rnd(-14, 14) }); neu(); probe = null; Ton.platsch(); ruck(12); };
    const foehn = () => { probe = Farbe.misch(rez, weiss); Ton.rausch(1500, 0.05); setTimeout(() => Ton.rausch(0), 350); };
    const schluss = () => { const rgb = Farbe.misch(rez, weiss); api.fertig({ rgb, nass: farbe, de: Farbe.abstand(rgb, p.ziel), liter: p.liter * weiss, rezept: rez }); };
    api.knoepfe([['Neuer Kübel', () => { P.forEach((k) => { rez[k] = 0; }); weiss = 1; zahl = 0; probe = null; neu(); }, 'hell'], ['Föhnen', foehn, 'gelb'], ['Passt so', schluss, 'blau']]);
    const plaetze = (H) => [...P, 'weiss'].map((k, i) => ({ k, x: 28 + i * 50.7, y: H - 66 }));
    return {
      schluss, dazu, foehn, rez,
      ab: (q) => { const z = plaetze(api.H).find((o) => Math.abs(o.x - q[0]) < 26 && q[1] > o.y - 58); if (z) dazu(z.k); },
      zeichne: (c, dt, t, H) => {
        dreh += dt * (1.2 + spr.length * 2); zeig = Farbe.mitte(zeig, farbe, Math.min(1, dt * 3.5));
        kasten(c, -200, 0, 760, H, '#dfe8f3'); kasten(c, -200, H - 118, 760, 118, '#b98a58'); kasten(c, -200, H - 118, 760, 6, '#d3a773');
        // Farbkarte: oben Vorlage, unten eigene Probe
        const kx = 14, kb = 128, kh = enge(H - 160, 200, 260);
        kasten(c, kx + 4, 14, kb, kh, 'rgba(38,50,79,.2)', 6); kasten(c, kx, 10, kb, kh, '#fff', 6);
        kasten(c, kx + 8, 18, kb - 16, kh * 0.38, css(p.ziel)); kasten(c, kx + 8, 18 + kh * 0.38, kb - 16, kh * 0.38, probe ? css(probe) : '#eef1f5');
        if (!probe) { text(c, 'Noch keine', kx + kb / 2, 18 + kh * 0.53, 14.5, '#54627f', 'center'); text(c, 'trockene Probe', kx + kb / 2, 18 + kh * 0.53 + 18, 14.5, '#54627f', 'center'); }
        text(c, p.name || 'Vorlage', kx + 10, 18 + kh * 0.76 + 14, 14, '#1c2540', 'left', 1);
        text(c, probe && p.messen ? `Abstand ${Hand.zahl(Farbe.abstand(probe, p.ziel))}` : 'oben Vorlage', kx + 10, 18 + kh * 0.76 + 32, 13.5, '#54627f');
        // Kübel von oben
        const x = 252, y = 10 + kh / 2, r = 92;
        kreis(c, x + 4, y + 6, r + 8, 'rgba(38,50,79,.18)'); kreis(c, x, y, r + 8, '#f5f7fa'); kreis(c, x, y, r + 3, '#c3ccd8'); kreis(c, x, y, r, css(zeig.map(Math.round)));
        c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
        for (let i = spr.length - 1; i >= 0; i--) { const s = spr[i]; s.t += dt; if (s.t > 1.5) { spr.splice(i, 1); continue; } const k = 1 - s.t / 1.5; c.globalAlpha = k; for (let j = 0; j < 14; j++) { const w = dreh * 2 - j * 0.24 * s.t * 2, rr = 14 + Math.hypot(s.x, s.y) + j * 1.6; kreis(c, x + s.x * k + Math.cos(w) * rr * s.t, y + s.y * k + Math.sin(w) * rr * s.t, (9 - j * 0.45) * k + 1, s.f); } }
        c.globalAlpha = 0.2; c.strokeStyle = '#fff'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y, 24 + i * 24, dreh + i, dreh + i + 1.4); c.stroke(); } c.restore();
        const w = dreh; linie(c, [[x + Math.cos(w) * 40, y + Math.sin(w) * 40], [x + Math.cos(w) * 20 + 46, y - 96]], F.metall, 6);
        // Pasten
        plaetze(H).forEach(({ k, x: px, y: py }) => {
          const f = k === 'weiss' ? '#ffffff' : Farbe.PASTE[k].zeig, n = k === 'weiss' ? Math.round((weiss - 1) / 0.2) : rez[k];
          kasten(c, px - 21, py - 30, 42, 66, f, 6); kasten(c, px - 21, py + 8, 42, 20, '#fff'); kasten(c, px - 9, py - 42, 18, 13, '#26324f', 3); if (k === 'weiss') { c.strokeStyle = '#8793a3'; c.lineWidth = 1; c.strokeRect(px - 20.5, py - 29.5, 41, 65); }
          text(c, k === 'weiss' ? 'Weiß' : Farbe.PASTE[k].name, px, py + 18, k === 'schwarz' ? 11 : 12, '#1c2540', 'center', 1);
          if (n) { kreis(c, px + 15, py - 32, 10, '#26324f'); text(c, n, px + 15, py - 31.5, 13, '#fff', 'center', 1); }
        });
      },
    };
  };
  window.Werk = { tief, zelle, rolle, pinsel, wanne, malZonenband, HOCH, U };
})();
