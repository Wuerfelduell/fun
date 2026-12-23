/* Handgriffe Haustechnik und Innenausbau: Heizrohr legen, Heizung abgleichen, Verteiler, Treppe, Pflaster, Tapete, Dübel, Solar. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, zahl, wahl, misch } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, verlauf, anzeige, libelle, staub } = Hand.zeichen;
  const hint = (c, H, f) => kasten(c, -900, 0, 2200, H, f);

  // ---------- Fußbodenheizung: ein Rohr ohne Kreuzung vom Vorlauf zum Rücklauf ----------
  SPIELE.heizrohr = (p, api) => {
    const W = 8, Z = 9, VOR = [3, Z - 1], RUECK = [4, Z - 1];
    let weg = [VOR], zieht = false, frage = null, los = false;
    const g = () => { const h = Math.min(42, (api.H - 100) / Z); return { h, x: 180 - W * h / 2, y: 26 }; };
    const gleich = (a, b) => a[0] === b[0] && a[1] === b[1];
    const zelle = (q) => { const o = g(), x = Math.floor((q[0] - o.x) / o.h), y = Math.floor((q[1] - o.y) / o.h); return x < 0 || y < 0 || x >= W || y >= Z ? null : [x, y]; };
    const ist = (z) => weg.findIndex((w) => gleich(w, z));
    const ende = () => gleich(weg[weg.length - 1], RUECK);
    const schritt = (z) => {
      const e = weg[weg.length - 1];
      if (gleich(z, e)) return;
      const i = ist(z);
      if (i >= 0) { if (i === weg.length - 2) { weg.pop(); Ton.raste(); } return; }
      if (ende() || Math.abs(z[0] - e[0]) + Math.abs(z[1] - e[1]) !== 1) return;
      weg.push(z);
      Ton.klick();
    };
    api.frage('<b>Rohr und Estrich</b><br>Nach dem Verlegen kommt der Estrich drüber.', [{ id: 'd', name: 'Während der Estrich eingebaut wird, ist das Rohr', opt: [['leer', 'leer, damit es leicht bleibt'], ['druck', 'gefüllt und unter Druck'], ['zu', 'an beiden Enden zugeklebt']] }], (a) => {
      frage = a.d;
      los = true;
      api.info('Vom roten Vorlauf zum blauen Rücklauf ziehen. Zurückfahren nimmt das Rohr wieder auf.');
      api.knoepfe([['Rohr einrollen', () => { weg = [VOR]; Ton.raste(); }], ['Fertig', () => {
        if (!ende()) { api.info('Das Rohr endet noch nicht am Rücklauf.'); Ton.nein(); return; }
        const leer = W * Z - weg.length, m = [];
        if (leer > 5) m.push({ id: 'heizluecke', wert: `${leer} von ${W * Z} Feldern ohne Rohr` });
        if (frage !== 'druck') m.push({ id: 'leerrohr', wert: frage === 'leer' ? 'Rohr war leer' : 'nur zugeklebt' });
        api.fertig({ werte: [['Rohr im Boden', `${zahl(weg.length * 0.15)} m auf diesem Stück, Abstand 15 cm`]], m });
      }, 'blau']]);
    });
    return {
      stand: () => ({ weg, W, Z, g: g(), ende: ende() }),
      ab: (q) => { const z = zelle(q); if (!los || !z) return; const i = ist(z); if (i >= 0) { zieht = true; if (i < weg.length - 1 && weg.length - i > 1) { weg.length = Math.max(1, i + 1); Ton.raste(); } } else schritt(z); zieht = true; },
      zug: (q, d) => { if (!zieht) return; const n = Math.ceil(Math.hypot(...d) / 9); for (let i = n - 1; i >= 0; i--) { const z = zelle([q[0] - d[0] * i / n, q[1] - d[1] * i / n]); if (z) schritt(z); } },
      auf: () => { zieht = false; },
      zeichne(c, dt, t, H) {
        const o = g(), m = ([x, y]) => [o.x + (x + 0.5) * o.h, o.y + (y + 0.5) * o.h];
        hint(c, H, '#c3bfb4');
        kasten(c, o.x - 9, o.y - 9, W * o.h + 18, Z * o.h + 18, '#8f8a7e');
        kasten(c, o.x, o.y, W * o.h, Z * o.h, '#dfe6e9');
        for (let y = 0; y < Z; y++) for (let x = 0; x < W; x++) { const [a, b] = m([x, y]); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, k]) => kreis(c, a + i * o.h * 0.3, b + k * o.h * 0.3, o.h * 0.11, '#c5d0d5')); }
        const pt = weg.map(m), n = pt.length;
        linie(c, [[pt[0][0], o.y + Z * o.h + 26], pt[0]], '#d8502f', 9);
        linie(c, [[m(RUECK)[0], o.y + Z * o.h + 26], m(RUECK)], ende() ? '#3d7fd0' : 'rgba(61,127,208,.35)', 9);
        for (let i = 1; i < n; i++) { const k = i / (W * Z); linie(c, [pt[i - 1], pt[i]], `rgb(${Math.round(216 - 155 * k)},${Math.round(80 + 47 * k)},${Math.round(47 + 161 * k)})`, 9); }
        pt.forEach((q) => kreis(c, q[0] - 1.5, q[1] - 1.5, 1.8, 'rgba(255,255,255,.7)'));
        if (!ende()) kreis(c, ...pt[n - 1], 9 + Math.sin(t * 5) * 1.5, 'rgba(38,36,43,.3)');
        text(c, 'Vorlauf', o.x + 3 * o.h - 6, o.y + Z * o.h + 24, 13, '#8c2c14', 'right', 1);
        text(c, 'Rücklauf', o.x + 5 * o.h + 6, o.y + Z * o.h + 24, 13, '#1c4f8f', 'left', 1);
      },
    };
  };

  // ---------- Hydraulischer Abgleich: jedes Ventil beeinflusst die anderen ----------
  SPIELE.abgleich = (p, api) => {
    const RAUM = misch(['Wohnzimmer', 'Küche', 'Bad', 'Schlafzimmer', 'Kinderzimmer', 'Büro']).slice(0, 5), N = 5;
    const g = RAUM.map((_, i) => 1.15 - i * 0.14), ziel = RAUM.map(() => rnd(1.6, 5.2)), K = 0.07;
    const strom = (v, P) => { const s = v.reduce((a, x, i) => a + x * g[i], 0); return v.map((x, i) => P * x * g[i] / (1 + K * s)); };
    const eins = strom(ziel, 1), P = 78 / (eins.reduce((a, b) => a + b, 0) / N), watt = strom(ziel, P).map((q) => Math.round(q * 11.6 / 10) * 10), soll = watt.map((w) => w / 11.6);
    const v = RAUM.map(() => 6); let an = -1;
    api.info('Spreizung 10 K. Ziehen verstellt das Ventil. Die Heizlast jedes Zimmers steht dabei, der Durchfluss kommt vom Messgerät.');
    api.knoepfe([['Ventile sichern, fertig', () => {
      const q = strom(v, P), ab = q.map((x, i) => (x / soll[i] - 1) * 100), w = ab.reduce((a, x, i) => (Math.abs(x) > Math.abs(ab[a]) ? i : a), 0), m = [];
      if (Math.abs(ab[w]) > 12) m.push({ id: 'abgleich', wert: `${RAUM[w]}: ${zahl(q[w], 0)} l/h, nötig ${zahl(soll[w], 0)}` });
      api.fertig({ werte: [['Größte Abweichung', `${zahl(Math.abs(ab[w]), 0)} %`]], m });
    }, 'blau']]);
    const Y = (i) => 14 + i * ((api.H - 26) / N), HO = () => (api.H - 26) / N - 8;
    return {
      stand: () => ({ v, soll, q: strom(v, P), Y: v.map((_, i) => Y(i) + HO() / 2) }),
      ab: (q) => { an = v.findIndex((_, i) => q[1] >= Y(i) && q[1] <= Y(i) + HO()); }, auf: () => { an = -1; },
      zug: (q, d) => { if (an < 0) return; const a = Math.round(v[an] * 4); v[an] = enge(v[an] + d[0] * 0.02, 0.5, 6); if (Math.round(v[an] * 4) !== a) Ton.raste(); },
      zeichne(c, dt, t, H) {
        hint(c, H, '#dcd6c8');
        strom(v, P).forEach((q, i) => {
          const y = Y(i), h = HO(), my = y + h / 2;
          kasten(c, 8, y, 344, h, an === i ? '#fff' : '#f3f1ea', 6);
          for (let k = 0; k < 6; k++) kasten(c, 18 + k * 11, my - 22, 8, 44, verlauf(c, 0, my - 22, 0, my + 22, '#fdfdfd', '#c3c9d0'), 3);
          const w = enge(q / soll[i], 0.3, 2);
          linie(c, [[16, my + 27], [84, my + 27]], w > 1.12 ? '#d8502f' : w < 0.88 ? '#3d7fd0' : '#8a7a70', 4);
          text(c, RAUM[i], 96, my - 20, 14.5, '#26242b', 'left', 1);
          text(c, `Heizlast ${watt[i]} W`, 96, my - 3, 13.5, '#4a4854');
          text(c, `${zahl(q, 0)} l/h`, 344, my - 12, 19, '#26242b', 'right', 1);
          kasten(c, 96, my + 13, 244, 7, '#c9c5ba', 3);
          const x = 96 + (v[i] - 0.5) / 5.5 * 244;
          kasten(c, 96, my + 13, x - 96, 7, F.kupfer, 3);
          kreis(c, x, my + 16, 11, an === i ? F.blau : '#5c5966');
          text(c, zahl(v[i]), x, my + 16.5, 10.5, '#fff', 'center', 1);
        });
      },
    };
  };

  // ---------- Verteiler: Sicherung zum Querschnitt, zwei FI, Klemmen mit Drehmoment ----------
  const MAXA = { 1.5: 16, 2.5: 20, 6: 32 };
  SPIELE.sichern = (p, api) => {
    const KREIS = [{ n: 'Licht', q: 1.5, i: 4 }, { n: 'Steckdosen Wohnen', q: 1.5, i: 12 }, { n: 'Waschmaschine', q: 2.5, i: 10 }, { n: p.solar ? 'Solaranlage 5 kW' : 'Herd, drei Phasen', q: 2.5, i: p.solar ? 8 : 16 }, { n: 'Durchlauferhitzer 21 kW', q: 6, i: 30 }];
    const A = [10, 16, 20, 25, 32], w = KREIS.map(() => 0), fi = KREIS.map(() => 1), nm = KREIS.map(() => 0); let dreht = -1, letzt = -1;
    api.info('Sicherung und FI durch Antippen wählen. Die Schraube rechts halten, bis 2,0 bis 2,5 Nm erreicht sind.');
    api.knoepfe([['Letzte Schraube lösen', () => { if (letzt >= 0) { nm[letzt] = 0; Ton.raste(); } }], ['Deckel drauf', () => {
      const m = [], gr = KREIS.filter((k, i) => A[w[i]] > MAXA[k.q]), kl = KREIS.filter((k, i) => A[w[i]] < k.i), lo = nm.filter((x) => x < 2).length, ue = nm.filter((x) => x > 2.8).length;
      if (gr.length) m.push({ id: 'sichgross', wert: gr.map((k) => `${k.n}: ${A[w[KREIS.indexOf(k)]]} A auf ${zahl(k.q)} mm²`).join(', ') });
      if (kl.length) m.push({ id: 'sichklein', wert: kl.map((k) => `${k.n}: ${A[w[KREIS.indexOf(k)]]} A, zieht ${k.i} A`).join(', ') });
      if (new Set(fi).size < 2) m.push({ id: 'einfi', wert: `alle Kreise am FI ${fi[0]}` });
      if (lo) m.push({ id: 'klemmlose', wert: `${lo} von 5 Klemmen` });
      if (ue) m.push({ id: 'klemmueber', wert: `${ue} von 5 Klemmen` });
      api.fertig({ werte: [['Stromkreise', '5 an zwei FI']].map(([a, b]) => [a, new Set(fi).size < 2 ? '5 an einem FI' : b]), m });
    }, 'blau']]);
    const HO = () => (api.H - 60) / 5, Y = (i) => 50 + (i + 0.5) * HO();
    return {
      stand: () => ({ A, w, fi, nm, max: KREIS.map((k) => MAXA[k.q]), i: KREIS.map((k) => k.i), Y: KREIS.map((_, i) => Y(i)), X: [206, 262, 322] }),
      ab: (q) => { const i = Math.floor((q[1] - 50) / HO()); if (i < 0 || i > 4) return; if (q[0] > 294) { dreht = i; letzt = i; } else if (q[0] > 236) { fi[i] = fi[i] === 1 ? 2 : 1; Ton.klick(); } else if (q[0] > 172) { w[i] = (w[i] + 1) % A.length; Ton.klick(); } },
      auf: () => { dreht = -1; Ton.rausch(0); },
      zeichne(c, dt, t, H) {
        if (dreht >= 0) { const a = Math.floor(nm[dreht] * 5); nm[dreht] = Math.min(3.6, nm[dreht] + dt * (1.5 + nm[dreht] * 0.25)); if (Math.floor(nm[dreht] * 5) !== a) { Ton.raste(); ruck(6); } if (nm[dreht] >= 3.6) { Ton.krach(); dreht = -1; } }
        hint(c, H, '#c9ced4'); kasten(c, 6, 6, 348, H - 12, '#eef0f2', 8);
        [['Leitung', 18, 'left'], ['Sicherung', 206, 'center'], ['FI', 262, 'center'], ['Klemme', 322, 'center']].forEach(([s, x, o]) => text(c, s, x, 28, 13, '#5c5966', o, 1));
        KREIS.forEach((k, i) => {
          const y = Y(i), h = HO(); if (i % 2 === 0) kasten(c, 10, y - h / 2, 340, h, '#e1e5e9', 4);
          const [n1, n2] = k.n.length > 17 ? [k.n.slice(0, k.n.lastIndexOf(' ', 17)), k.n.slice(k.n.lastIndexOf(' ', 17) + 1)] : [k.n, ''];
          text(c, n1, 18, y - (n2 ? 18 : 10), 14, '#26242b', 'left', 1); if (n2) text(c, n2, 18, y - 2, 14, '#26242b', 'left', 1);
          linie(c, [[20, y + 17], [44, y + 17]], F.kupfer, 2 + k.q); text(c, `${zahl(k.q)} mm²`, 54, y + 17, 13, '#4a4854');
          kasten(c, 180, y - 26, 52, 52, '#fff', 4); kasten(c, 198, y - 22, 16, 15, F.blau, 3); text(c, `B${A[w[i]]}`, 206, y + 10, 17, '#26242b', 'center', 1);
          kasten(c, 244, y - 22, 38, 44, fi[i] === 1 ? '#f3d36b' : '#a9cfe9', 4); text(c, String(fi[i]), 263, y + 1, 19, '#26242b', 'center', 1);
          kreis(c, 322, y - 6, 19, '#8995a0'); kreis(c, 322, y - 6, 15, '#c5cdd4'); c.save(); c.translate(322, y - 6); c.rotate(nm[i] * 2.2); kasten(c, -11, -2, 22, 4, '#4a525a'); kasten(c, -2, -11, 4, 22, '#4a525a'); c.restore();
          text(c, `${zahl(nm[i])} Nm`, 322, y + 24, 13.5, '#26242b', 'center', 1);
        });
      },
    };
  };

  // ---------- Treppe: rechnen, dann die Wange sägen ----------
  SPIELE.treppe = (p, api) => {
    const HOEHE = p.hoehe, n0 = Math.round(HOEHE / 17.8), RAUM = Math.round((n0 - 1) * (63 - 2 * HOEHE / n0) + ri(4, 16));
    let n = n0 + wahl([-3, -2, 3, 4]), a = 22, ph = 'plan', pos = 0, ab = 0, saegt = false, vs = [0, 0]; const st = staub(), m = [];
    const s = () => HOEHE / n, lang = () => (n - 1) * a;
    const plan = () => api.knoepfe([['− Stufe', () => { n = Math.max(10, n - 1); Ton.raste(); }], ['+ Stufe', () => { n = Math.min(22, n + 1); Ton.raste(); }], ['Wange anreißen', () => {
      const x = 2 * s() + a;
      if (s() > 20 || s() < 14) m.push({ id: 'steigung', wert: `${zahl(s())} cm je Stufe` });
      if (a < 23) m.push({ id: 'auftritt', wert: `${zahl(a)} cm` });
      if (x < 59 || x > 65) m.push({ id: 'schrittmass', wert: `2 × ${zahl(s())} + ${zahl(a)} = ${zahl(x)} cm` });
      if (lang() > RAUM) m.push({ id: 'treppelang', wert: `${zahl(lang() - RAUM, 0)} cm zu lang` });
      ph = 'saegen';
      api.info('Die Säge folgt deinem Finger, egal wo du anfasst. Von links unten den Strich entlang. Neben dem Strich wird die Stufe ungleich.');
      api.knoepfe([['Neues Brett', () => { pos = 0; ab = 0; Ton.klopf(); }], ['Einbauen', () => { if (pos < 0.985) { api.info('Die Wange ist noch nicht durchgesägt.'); Ton.nein(); return; } if (ab > 13) m.push({ id: 'stufenungleich', wert: `${zahl(ab * 0.42, 0)} mm Unterschied, erlaubt 5` }); api.fertig({ werte: [['Stufen', `${n} × ${zahl(s())} cm hoch, ${zahl(a)} cm tief`]], m }); }, 'blau']]);
    }, 'blau']]);
    api.info(`Geschosshöhe ${zahl(HOEHE, 0)} cm, Platz bis zur Tür ${RAUM} cm. Waagerecht ziehen ändert den Auftritt.`); plan();
    const zick = () => { const l = [], x0 = 26, y0 = api.H - 60, b = 76, h = Math.min(76 * s() / a, (api.H - 130) / 4); for (let i = 0; i < 4; i++) l.push([x0 + i * b, y0 - i * h], [x0 + i * b, y0 - (i + 1) * h]); l.push([x0 + 4 * b, y0 - 4 * h]); return l; };
    const laenge = (l) => l.slice(1).reduce((x, q, i) => x + Math.hypot(q[0] - l[i][0], q[1] - l[i][1]), 0);
    const punkt = (l, k) => { let r = k * laenge(l); for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (r <= d) return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * r / d, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * r / d]; r -= d; } return l[l.length - 1]; };
    return {
      stand: () => ({ n, a, s: s(), lang: lang(), RAUM, ph, pos, ab, weg: ph === 'saegen' ? Array.from({ length: 41 }, (_, i) => punkt(zick(), i / 40)) : [] }),
      ab: (q) => { if (ph === 'saegen') { const o = punkt(zick(), pos); vs = [o[0] - q[0], o[1] - q[1]]; saegt = true; } }, auf: () => { saegt = false; Ton.rausch(0); },
      zug: (f, d) => {
        const q = [f[0] + vs[0], f[1] + vs[1]]; if (ph === 'plan') { const v = Math.round(a * 2); a = enge(a + d[0] * 0.05, 18, 36); if (Math.round(a * 2) !== v) Ton.raste(); return; }
        if (!saegt || pos >= 1) return; const l = zick(); let best = pos, dd = 1e9; for (let k = pos; k <= Math.min(1, pos + 0.07); k += 0.004) { const o = punkt(l, k), e = Math.hypot(q[0] - o[0], q[1] - o[1]); if (e < dd) { dd = e; best = k; } }
        if (dd > 34) { saegt = false; Ton.rausch(0); return; } if (best > pos) { ab = Math.max(ab, dd); pos = best > 0.985 ? 1 : best; st.neu(q[0], q[1], 2, F.holzH); Ton.rausch(2100, 0.05); }
      },
      zeichne(c, dt, t, H) {
        if (ph === 'plan') {
          hint(c, H, '#ece7dc'); const K = Math.min(330 / (RAUM + 90), (H - 130) / (HOEHE + 40)), x0 = 14, yb = H - 66, dx = (v) => x0 + v * K, dy = (v) => yb - v * K;
          kasten(c, -900, yb, 2200, 90, '#9b9892'); kasten(c, -900, dy(HOEHE) - 0, 914 + 12, 14, '#b4b6b5'); kasten(c, dx(RAUM), dy(205), 60 * K + 30, 205 * K, '#b98d57'); kasten(c, dx(RAUM) + 5, dy(200), 60 * K + 30, 200 * K, '#e6cfa4'); text(c, 'Tür', dx(RAUM) + 12, dy(100), 13, '#6a4d22', 'left', 1);
          const l = [[dx(lang()), yb]]; for (let i = 0; i < n; i++) { const x = lang() - i * a; l.push([dx(x), dy((i + 1) * s())]); if (i < n - 1) l.push([dx(x - a), dy((i + 1) * s())]); } l.push([dx(0), yb]);
          flaeche(c, l, F.holz); for (let i = 0; i < n - 1; i++) linie(c, [[dx(lang() - i * a) + 2, dy((i + 1) * s())], [dx(lang() - (i + 1) * a), dy((i + 1) * s())]], F.holzD, 3);
          anzeige(c, H - 54, [['Stufen', String(n)], ['Steigung', `${zahl(s())} cm`], ['Auftritt', `${zahl(a)} cm`], ['Lauf', `${zahl(lang(), 0)} cm`]]); return;
        }
        hint(c, H, '#6f6a62'); const l = zick(); flaeche(c, [[0, H - 14], [0, l[0][1] - 90], [l[8][0] - 60, l[8][1] - 60], [360, l[8][1] - 60], [360, H - 14]], F.holz);
        for (let i = 0; i < 6; i++) linie(c, [[4, H - 26 - i * 13], [200 + i * 25, H - 26 - i * 13]], 'rgba(150,105,50,.25)', 1.5);
        linie(c, l, '#26242b', 1.8, [7, 5]); if (pos > 0) { const q = []; for (let k = 0; k <= pos; k += 0.01) q.push(punkt(l, k)); q.push(punkt(l, pos)); linie(c, q, '#4e3617', 5); }
        const [x, y] = punkt(l, pos); if (pos < 1) { kreis(c, x, y, 17, 'rgba(61,143,224,.35)'); kasten(c, x - 6, y - 6, 12, 12, F.blau, 3); } st.mal(c, dt);
      },
    };
  };

  // ---------- Pflaster: Gefälle abziehen, legen, Fugen füllen, abrütteln ----------
  SPIELE.pflastern = (p, api) => {
    let ph = 'ziehen', wz = 'stein', gef = wahl([-1.6, -0.9, 4.2]), rad = 0; const W = 6, Z = 8, da = Array(W * Z).fill(0), sand = da.slice(), fest = da.slice(), st = staub(), m = [];
    const B = 344 / W, g = () => ({ y: 40, h: (api.H - 52) / Z }), voll = (l) => l.filter((x) => x >= 1).length / l.length;
    const kn = () => api.knoepfe([['Steine', () => { wz = 'stein'; kn(); }, wz === 'stein' ? 'an' : ''], ['Fugensand', () => { wz = 'sand'; kn(); }, wz === 'sand' ? 'an' : ''], ['Rüttelplatte', () => { wz = 'platte'; kn(); }, wz === 'platte' ? 'an' : ''], ['Fertig', () => {
      if (voll(da) < 1) { api.info('Da fehlen noch Steine.'); Ton.nein(); return; }
      if (voll(sand) < 0.9) m.push({ id: 'fugeleer', wert: `${Math.round((1 - voll(sand)) * 100)} % der Fugen offen` }); if (voll(fest) < 0.9) m.push({ id: 'ungeruettelt', wert: `${Math.round((1 - voll(fest)) * 100)} % nicht abgerüttelt` });
      if (rad) m.push({ id: 'steinkante', wert: `${rad} Steine` }); api.fertig({ werte: [['Gefälle vom Haus weg', `${zahl(gef)} %`]], m });
    }, 'blau']]);
    api.info('Links steht das Haus. Die rechte Schiene ziehen, darüber wird der Splitt abgezogen.');
    api.knoepfe([['Splitt abziehen', () => { if (gef < 0.95) m.push({ id: 'pflastergef', wert: gef < 0 ? `${zahl(-gef)} % zum Haus hin` : `${zahl(gef)} %` }); if (gef > 3) m.push({ id: 'pflastersteil', wert: `${zahl(gef)} %` }); ph = 'legen'; api.info('Mit dem Finger über die Fläche fahren. Unten wählst du, womit.'); kn(); Ton.klong(); }, 'blau']]);
    const reib = (q, d) => { const o = g(), z0 = Math.floor((q[1] - o.y) / o.h); if (z0 < 0 || z0 >= Z) return; const nah = wz === 'stein' ? [z0, (q[1] - o.y) / o.h % 1 < 0.5 ? z0 - 1 : z0 + 1] : [z0 - 1, z0, z0 + 1]; nah.filter((z) => z >= 0 && z < Z).forEach((z) => { const x = Math.floor((q[0] - 8 + (z % 2) * B / 2) / B), i = z * W + enge(x, 0, W - 1); if (wz === 'stein') { if (!da[i]) { da[i] = 1; Ton.klopf(); st.neu(q[0], q[1], 3, '#b5ab98'); } } else if (!da[i]) return; else if (wz === 'sand') { sand[i] = Math.min(1, sand[i] + d / 36); if (Math.random() < 0.3) st.neu(q[0], q[1], 1, '#e3d3a4', 0.5); } else { if (fest[i] < 1 && sand[i] < 0.5 && fest[i] + d / 60 >= 1) rad++; fest[i] = Math.min(1, fest[i] + d / 60); Ton.rausch(110, 0.12); } }); };
    return {
      stand: () => ({ ph, gef, g: g(), W, Z, B, da, sand, fest }), auf: () => Ton.rausch(0),
      ab: (q) => { if (ph === 'legen') reib(q, 4); },
      zug: (q, d) => { if (ph === 'ziehen') { const a = Math.round(gef * 5); gef = enge(gef + d[1] * 0.025, -3, 6); if (Math.round(gef * 5) !== a) Ton.raste(); return; } const l = Math.hypot(...d), n = Math.max(1, Math.ceil(l / 12)); for (let i = 0; i < n; i++) reib([q[0] - d[0] * i / n, q[1] - d[1] * i / n], l / n); },
      zeichne(c, dt, t, H) {
        if (ph === 'ziehen') {
          hint(c, H, F.himmel); const y0 = H * 0.5, y1 = y0 + gef * 9; kasten(c, -900, y0 + 40, 2200, H, F.erde); kasten(c, -900, 0, 944, y0 + 60, '#e4dcc8'); kasten(c, 44, 0, 5, y0 + 60, '#c9c0a8'); text(c, 'Haus', 14, 40, 14, '#5c5230', 'left', 1);
          flaeche(c, [[49, y0 + 44], [360, y1 + 44], [360, y1 + 96], [49, y0 + 96]], '#8f8d88'); for (let i = 0; i < 60; i++) kreis(c, 54 + (i * 53) % 300, y0 + 54 + (i * 31) % 36 + ((i * 53) % 300) / 300 * gef * 9, 4, i % 2 ? '#a5a39d' : '#7b7974'); flaeche(c, [[49, y0], [360, y1], [360, y1 + 44], [49, y0 + 44]], '#c9bfa9');
          linie(c, [[56, y0 - 4], [350, y0 - 4 + (y1 - y0) * 0.97]], F.stahl, 8); c.save(); c.translate(190, (y0 + y1) / 2 - 22); c.rotate(Math.atan2(y1 - y0, 311)); libelle(c, 0, 0, 120, -gef, 3); c.restore();
          kreis(c, 334, y1 - 4, 21, 'rgba(61,143,224,.35)'); kreis(c, 334, y1 - 4, 8, F.blau); anzeige(c, H - 58, [['Außenkante auf 3 m', `${zahl(Math.abs(gef * 3))} cm ${gef < 0 ? 'höher' : 'tiefer'}`]]); return;
        }
        const o = g(); hint(c, H, '#c9bfa9'); kasten(c, -900, 0, 2200, 32, '#e4dcc8'); kasten(c, -900, 32, 2200, 4, '#9b9076'); c.save(); c.beginPath(); c.rect(8, o.y, 344, o.h * Z); c.clip();
        for (let z = 0; z < Z; z++) for (let s = 0; s < W; s++) { const i = z * W + s; if (!da[i]) continue; const x = 8 + s * B - (z % 2) * B / 2, y = o.y + z * o.h, teile = z % 2 && s === W - 1 ? [x, x + B] : [x]; teile.forEach((q) => { kasten(c, q, y, B, o.h, sand[i] >= 1 ? '#dccb9b' : '#6d675b'); kasten(c, q + 2, y + 2 + (fest[i] < 1 ? ((i * 7) % 3) - 1 : 0), B - 4, o.h - 4, ['#a7a5a0', '#9b9893', '#b2afa8'][(i * 5) % 3], 3); if (sand[i] > 0 && sand[i] < 1) { c.globalAlpha = 0.4 * sand[i]; kasten(c, q, y, B, o.h, '#e3d3a4'); c.globalAlpha = 1; } if (fest[i] < 1) kasten(c, q + 4, y + 4, B - 12, 2.5, 'rgba(255,255,255,.35)', 1); }); }
        c.restore(); st.mal(c, dt); text(c, wz === 'stein' ? `${Math.round(voll(da) * W * Z)} von ${W * Z} Steinen` : wz === 'sand' ? `Fugen gefüllt: ${Math.round(voll(sand) * 100)} %` : `abgerüttelt: ${Math.round(voll(fest) * 100)} %`, 180, 17, 14.5, '#3f3826', 'center', 1);
      },
    };
  };

  // ---------- Tapete: erste Bahn im Lot, danach Muster und Stoß, dann glatt streichen ----------
  SPIELE.tapezieren = (p, api) => {
    const N = 3, B = 114, bahn = Array.from({ length: N }, (_, i) => ({ x: i ? wahl([-1, 1]) * rnd(5, 11) : 0, y: i ? wahl([-1, 1]) * rnd(18, 42) : 0, w: i ? 0 : wahl([-1, 1]) * rnd(9, 16), bl: Array.from({ length: 6 }, () => ({ x: rnd(0.15, 0.85), y: rnd(0.12, 0.88), r: rnd(9, 15) })), klebt: false })), m0 = [];
    let an = 0, bl = -1;
    const kn = () => api.knoepfe([['Wieder abziehen', () => { bahn[an].klebt = false; bahn[an].bl.forEach((b) => { b.r = Math.max(b.r, 9); }); sag(); kn(); }], [bahn[an].klebt ? (an < N - 1 ? 'Nächste Bahn' : 'Fertig') : 'So ankleben', () => { if (!bahn[an].klebt) { bahn[an].klebt = true; Ton.klopf(); sag(); kn(); return; } if (an < N - 1) { an++; sag(); kn(); return; } schluss(); }, 'blau']]);
    const sag = () => api.info(bahn[an].klebt ? 'Blasen mit der Bürste zum Rand hinaus streichen.' : an ? 'Die Bahn an die vorige schieben. Die Lupe zeigt den Stoß.' : 'Erste Bahn: waagerecht ziehen dreht sie. Die Schnur mit dem Gewicht hängt senkrecht.');
    const schluss = () => { const m = [...m0], r = bahn.slice(1).filter((b) => Math.abs(b.y) > 2.5), s = bahn.slice(1).filter((b) => Math.abs(b.x) > 1.2), k = bahn.reduce((a, b) => a + b.bl.filter((q) => q.r > 3).length, 0); if (Math.abs(bahn[0].w) > 3) m.push({ id: 'tapschief', wert: `${zahl(Math.abs(bahn[0].w))} mm auf 2,5 m` }); if (r.length) m.push({ id: 'rapport', wert: `${zahl(Math.max(...r.map((b) => Math.abs(b.y))))} mm versetzt` }); if (s.length) m.push({ id: 'stoss', wert: s[0].x > 0 ? `${zahl(s[0].x)} mm Lücke` : `${zahl(-s[0].x)} mm überlappt` }); if (k) m.push({ id: 'blasen', wert: `${k} Blasen` }); api.fertig({ werte: [['Bahnen', '3, auf Stoß geklebt']], m }); };
    api.frage('<b>Vliestapete</b><br>Auf der Rolle steht: Rapport 32 cm, gerader Ansatz.', [{ id: 'k', name: 'Der Kleister kommt', opt: [['wand', 'auf die Wand'], ['tap', 'auf die Tapete, dann zehn Minuten weichen']] }], (a) => { if (a.k === 'tap') m0.push({ id: 'kleister', wert: 'Vlies eingeweicht' }); sag(); kn(); });
    const Xb = (i) => 9 + i * B, blase = (i, b) => [Xb(i) + b.x * B, 10 + b.y * (api.H - 20)];
    const blatt = (c, x, y) => { c.save(); c.translate(x, y); [0, 1, 2, 3, 4].forEach((k) => { c.rotate(1.2566); c.beginPath(); c.ellipse(0, -13, 6, 12, 0, 0, 7); c.fillStyle = k % 2 ? '#4f8a78' : '#6fa892'; c.fill(); }); kreis(c, 0, 0, 5, '#e6b04c'); c.restore(); };
    const muster = (c, i, H, dx, dy) => { const x = Xb(i) + dx; for (let y = -40; y < H + 40; y += 72) { blatt(c, x, y + dy); blatt(c, x + B, y + dy); blatt(c, x + B / 2, y + 36 + dy); } };
    return {
      stand: () => ({ an, bahn, B, X: Xb(an), blasen: bahn[an].bl.map((b) => blase(an, b)) }),
      ab: (q) => { bl = -1; if (bahn[an].klebt) bahn[an].bl.forEach((b, i) => { const o = blase(an, b); if (b.r > 3 && Math.hypot(q[0] - o[0], q[1] - o[1]) < b.r + 14) bl = i; }); }, auf: () => { bl = -1; },
      zug: (q, d) => { const b = bahn[an]; if (!b.klebt) { if (!an) b.w = enge(b.w + d[0] * 0.09, -25, 25); else { b.x = enge(b.x + d[0] * 0.09, -20, 20); b.y = enge(b.y + d[1] * 0.25, -60, 60); } return; } if (bl < 0) b.bl.forEach((e, i) => { const o = blase(an, e); if (e.r > 3 && Math.hypot(q[0] - o[0], q[1] - o[1]) < e.r + 12) bl = i; }); if (bl < 0) return; const e = b.bl[bl]; e.x += d[0] / B; e.y += d[1] / (api.H - 20); if (e.x < 0.02 || e.x > 0.98 || e.y < 0 || e.y > 1) { e.r = 0; bl = -1; Ton.raste(); } },
      zeichne(c, dt, t, H) {
        hint(c, H, F.putz); bahn.forEach((b, i) => { if (i > an) return; c.save(); if (!i) { c.translate(Xb(0) + B / 2, 0); c.rotate(b.w / 2500 * -3.2); c.translate(-Xb(0) - B / 2, 0); } const sx = b.x * 0.9; c.beginPath(); c.rect(Xb(i) + sx, i || b.klebt ? 0 : 6, B, H); c.fillStyle = '#e9efe4'; c.fill(); c.clip(); muster(c, i, H, sx, b.y * 0.9); c.restore(); if (b.klebt) b.bl.forEach((e) => { if (e.r <= 3) return; const o = blase(i, e); kreis(c, o[0] + 1.5, o[1] + 2, e.r, 'rgba(40,50,40,.28)'); kreis(c, o[0], o[1], e.r - 1, '#eef3ea'); kreis(c, o[0] - e.r * 0.3, o[1] - e.r * 0.3, e.r * 0.25, '#fff'); }); });
        const b = bahn[an]; if (!an && !b.klebt) { linie(c, [[9 + B + 12, 0], [9 + B + 12, H - 60]], '#26242b', 1.6); flaeche(c, [[9 + B + 5, H - 60], [9 + B + 19, H - 60], [9 + B + 12, H - 38]], F.kupfer); }
        if (!b.klebt) { const lx = an === 2 ? 74 : 286, ly = H - 92, R = 64; kreis(c, lx, ly, R + 5, F.nacht); c.save(); c.beginPath(); c.arc(lx, ly, R, 0, 7); c.clip(); if (an) { kasten(c, lx - R, ly - R, 2 * R, 2 * R, F.putz); const vb = (x, y, w, dy) => { kasten(c, x, y - R, w, 2 * R, '#e9efe4'); kasten(c, x, y - 26 + dy, w, 16, '#4f8a78'); kasten(c, x, y + 12 + dy, w, 9, '#e6b04c'); }; vb(lx - R, ly, R, 0); vb(lx + b.x * 5, ly, 2 * R, b.y * 2.2); linie(c, [[lx + b.x * 5, ly - R], [lx + b.x * 5, ly + R]], 'rgba(40,60,50,.5)', 1.5); } else { kasten(c, lx - R, ly - R, 2 * R, 2 * R, F.putz); c.save(); c.translate(lx, ly); c.rotate(-b.w * 0.022); kasten(c, -2 * R - 6, -2 * R, 2 * R, 4 * R, '#b9d0c0'); c.restore(); linie(c, [[lx + 6, ly - R], [lx + 6, ly + R]], '#26242b', 2.5); } c.restore(); }
      },
    };
  };

  // ---------- Dübeln: Schiene in Waage, Untergrund erkennen, Tiefe treffen ----------
  const GRUND = { voll: { t: 'Rotes, trockenes Bohrmehl. Der Bohrer kommt gleichmäßig voran.', f: '#b5563a', d: 'spreiz', s: 1 }, loch: { t: 'Rotes Bohrmehl. Der Bohrer ruckt, geht leicht, ruckt wieder.', f: '#c26b4a', d: 'sieb', s: 0 }, beton: { t: 'Hellgraues, feines Mehl. Ohne Schlag geht nichts.', f: '#a5a7a6', d: 'spreiz', s: 1 }, gips: { t: 'Weißer Staub, nach einem Zentimeter geht der Bohrer ins Leere.', f: '#efeee9', d: 'hohl', s: 0 } };
  SPIELE.duebeln = (p, api) => {
    const G = GRUND[p.grund], N = 4, tief = Array(N).fill(0), sauber = Array(N).fill(false), m = []; let ph = 'waage', lage = wahl([-1, 1]) * rnd(7, 13), an = -1, zuletzt = -1, schlag = 0; const st = staub(), VOLL = 95, SOLL = 60;
    api.info(`${p.was || 'Hängeschrank'}: die Schiene am rechten Ende ziehen, bis sie in Waage ist.`);
    const bohr = () => { api.info('Dübel 50 mm lang. Loch halten zum Bohren, danach aussaugen.'); api.knoepfe([['Aussaugen', () => { if (zuletzt < 0 || !tief[zuletzt]) return; tief.forEach((x, i) => { if (x) sauber[i] = true; }); Ton.rausch(1400, 0.06); setTimeout(() => Ton.rausch(0), 350); }], ['Dübel rein, aufhängen', () => { if (tief.some((x) => x < 8)) { api.info('Da fehlt noch ein Loch.'); Ton.nein(); return; } const fl = tief.filter((x) => x < SOLL - 2).length, dr = tief.filter((x) => x > 82).length, sb = sauber.filter((x) => !x).length; if (fl && p.grund !== 'gips') m.push({ id: 'lochflach', wert: `${fl} von ${N}, das flachste ${zahl(Math.min(...tief), 0)} mm` }); if (dr && p.grund !== 'gips') m.push({ id: 'lochtief', wert: `${dr} von ${N} Löchern` }); if (sb && p.grund !== 'gips') m.push({ id: 'lochstaub', wert: `${sb} von ${N} Löchern` }); api.fertig({ werte: [['Aufgehängt an', `${N} Schrauben`]], m }); }, 'blau']]); };
    api.knoepfe([['Anzeichnen', () => { if (Math.abs(lage) > 2) m.push({ id: 'schrankschief', wert: `${zahl(Math.abs(lage))} mm auf 2 m` }); Ton.klopf(); api.frage(`<b>Probeloch</b><br>${G.t}`, [{ id: 'd', name: 'Welcher Dübel?', opt: [['spreiz', 'Spreizdübel aus Nylon'], ['sieb', 'Langer Dübel mit vielen Rippen für Lochstein'], ['hohl', 'Hohlraumdübel aus Metall']] }, { id: 's', name: 'Wie bohren?', opt: [['mit', 'mit Schlag'], ['ohne', 'ohne Schlag']] }], (a) => { if (a.d !== G.d) m.push({ id: 'duebelfalsch', wert: G.t.split('.')[0] }); if (a.s === 'mit' && !G.s) m.push({ id: 'schlagloch', wert: 'Stege ausgebrochen' }); schlag = a.s === 'mit' ? 1 : p.grund === 'beton' ? 0.22 : 0.8; ph = 'bohren'; bohr(); }, 'Bohren'); }, 'blau']]);
    const X = (i) => 48 + i * 88, YL = () => Math.min(150, api.H * 0.3);
    return {
      stand: () => ({ ph, lage, tief, sauber, X: tief.map((_, i) => X(i)), y: YL(), SOLL }),
      ab: (q) => { if (ph !== 'bohren') return; tief.forEach((_, i) => { if (Math.abs(q[0] - X(i)) < 32 && Math.abs(q[1] - YL()) < 44) { an = i; zuletzt = i; } }); }, auf: () => { an = -1; Ton.rausch(0); },
      zug: (q, d) => { if (ph === 'waage') { const a = Math.round(lage); lage = enge(lage + d[1] * 0.12, -20, 20); if (Math.round(lage) !== a) Ton.raste(); } },
      zeichne(c, dt, t, H) {
        const y = YL(); if (an >= 0) { tief[an] = Math.min(VOLL, tief[an] + dt * 34 * schlag * (p.grund === 'loch' && Math.floor(tief[an] / 13) % 2 ? 1.7 : 1)); sauber[an] = false; Ton.rausch(schlag === 1 ? 260 : 900, 0.09); if (Math.random() < 0.5) st.neu(X(an), y + 6, 1, G.f, 0.6); }
        hint(c, H, '#e8e2d4'); if (ph === 'waage') { const dy = lage * 1.7; flaeche(c, [[14, y - 9], [346, y - 9 + dy], [346, y + 9 + dy], [14, y + 9]], F.stahl); for (let i = 0; i < 4; i++) kreis(c, X(i), y + dy * (X(i) - 14) / 332, 5, '#3b3a42'); c.save(); c.translate(180, y - 24 + dy / 2); c.rotate(Math.atan2(dy, 332)); libelle(c, 0, 0, 130, -lage, 9); c.restore(); kreis(c, 334, y + dy, 21, 'rgba(61,143,224,.35)'); kasten(c, 40, y + 90, 280, 110, 'rgba(120,150,140,.18)', 4); text(c, p.was || 'Hängeschrank', 180, y + 145, 15, '#6b7a70', 'center', 1); return; }
        kasten(c, 14, y - 10, 332, 20, 'rgba(137,149,160,.35)', 3); tief.forEach((v, i) => { const x = X(i); if (v) { kreis(c, x, y, 9, '#4a3a30'); if (!sauber[i]) for (let k = 0; k < 6; k++) kreis(c, x - 9 + k * 3.6, y + 12 + (k % 2) * 3, 3, G.f); } else { linie(c, [[x - 8, y], [x + 8, y]], '#26242b', 2); linie(c, [[x, y - 8], [x, y + 8]], '#26242b', 2); } });
        // Schnitt durch die Wand
        const sy = Math.max(y + 80, H * 0.52), h = Math.min(96, H - sy - 80), i = an >= 0 ? an : zuletzt, w = p.grund === 'gips' ? 34 : 300; text(c, i < 0 ? 'Schnitt durch die Wand' : `Loch ${i + 1} von der Seite`, 30, sy - 14, 13.5, '#5c5966', 'left', 1); kasten(c, 30, sy, w, h, G.f); if (p.grund === 'loch') for (let k = 0; k < 7; k++) for (let r = 0; r < 2; r++) kasten(c, 44 + k * 41, sy + 8 + r * (h / 2), 28, h / 2 - 16, '#8a4327', 4); kasten(c, 22, sy - 4, 8, h + 8, F.putz); if (i >= 0) { kasten(c, 30, sy + h / 2 - 7, tief[i] * 2.7, 14, '#2f2a28'); if (an >= 0) { kasten(c, -30, sy + h / 2 - 5, 60 + tief[i] * 2.7, 10, '#c9d1d8', 3); } }
        [0, 20, 40, 60, 80, 100].forEach((v) => { linie(c, [[30 + v * 2.7, sy + h + 5], [30 + v * 2.7, sy + h + 12]], '#5c5966', 1.6); text(c, String(v), 30 + v * 2.7, sy + h + 22, 12.5, '#5c5966', 'center'); }); st.mal(c, dt); anzeige(c, H - 50, [['Bohrtiefe', i < 0 ? '–' : `${zahl(tief[i], 0)} mm`], ['Loch', i < 0 ? '–' : sauber[i] ? 'ausgesaugt' : tief[i] ? 'voll Bohrmehl' : 'noch nicht gebohrt']]);
      },
    };
  };

  // ---------- Solar: Dachhaken, Module, Stränge ----------
  SPIELE.solar = (p, api) => {
    const W = 7, Z = 4, kam = [ri(1, 3), 1], U = p.uoc, WR = p.wr, SOLL = 16, kalt = U * (1 + 0.0028 * 35), H0 = 4;
    const schatten = (x, y) => (y === kam[1] && x === kam[0] + 1) || (y === kam[1] + 1 && (x === kam[0] || x === kam[0] + 1 || x === kam[0] + 2)) || (y === kam[1] + 2 && (x === kam[0] + 1 || x === kam[0] + 2));
    const feld = Array(W * Z).fill(0), sparren = Array.from({ length: H0 }, (_, i) => 52 + i * 84 + rnd(-10, 10)), haken = sparren.map((x) => x + wahl([-1, 1]) * rnd(20, 34)), m = []; let ph = 'haken', an = -1, strang = 1;
    const g = () => { const h = Math.min(92, (api.H - 128) / Z); return { x: 8, y: 66, b: 344 / W, h }; }, zahlS = (k) => feld.filter((x) => x === k).length;
    const modul = () => { api.info(`Vertrag: mindestens ${SOLL} Module. Antippen legt eins in den gewählten Strang oder nimmt es weg. Dunkel ist der Schatten vom Kamin.`); const kn = () => api.knoepfe([['Strang 1', () => { strang = 1; kn(); }, strang === 1 ? 'an' : ''], ['Strang 2', () => { strang = 2; kn(); }, strang === 2 ? 'an' : ''], ['Fertig', () => {
      const n = zahlS(1) + zahlS(2); if (n < SOLL) { api.info(`Im Vertrag stehen ${SOLL} Module, es liegen ${n}.`); Ton.nein(); return; }
      const s = feld.filter((v, i) => v && schatten(i % W, Math.floor(i / W))).length, ma = Math.max(zahlS(1), zahlS(2)), kl = [1, 2].filter((k) => zahlS(k) && zahlS(k) < 5); if (s) m.push({ id: 'verschattet', wert: `${s} Module` }); if (ma * kalt > WR) m.push({ id: 'stringvolt', wert: `${ma} × ${zahl(kalt)} V = ${zahl(ma * kalt, 0)} V bei −10 °C, erlaubt ${WR} V` }); if (kl.length) m.push({ id: 'stringkurz', wert: `Strang ${kl[0]} mit ${zahlS(kl[0])} Modulen` }); api.fertig({ werte: [['Module', String(n)], ['Stränge', [1, 2].map(zahlS).filter(Boolean).join(' + ')]], m });
    }, 'blau']]); kn(); };
    api.info('Dachhaken ziehen. Unter den hochgeschobenen Ziegeln sieht man die Sparren.');
    api.knoepfe([['Haken festschrauben', () => { const d = haken.map((x, i) => Math.abs(x - sparren[i])), n = d.filter((x) => x > 8).length; if (n) m.push({ id: 'hakenneben', wert: `${n} von ${H0} Haken` }); ph = 'module'; Ton.klong(); modul(); }, 'blau']]);
    return {
      stand: () => ({ ph, sparren, haken, W, Z, g: g(), feld, schatten: feld.map((_, i) => schatten(i % W, Math.floor(i / W))), kam: kam[1] * W + kam[0], max: Math.floor(WR / kalt), SOLL, hy: api.H * 0.5 }),
      ab: (q) => { if (ph === 'haken') { an = haken.findIndex((x) => Math.abs(q[0] - x) < 28); return; } const o = g(), x = Math.floor((q[0] - o.x) / o.b), y = Math.floor((q[1] - o.y) / o.h); if (x < 0 || y < 0 || x >= W || y >= Z || (x === kam[0] && y === kam[1])) return; const i = y * W + x; feld[i] = feld[i] === strang ? 0 : strang; Ton.klick(); }, auf: () => { an = -1; }, zug: (q, d) => { if (an >= 0) haken[an] = enge(haken[an] + d[0] * 0.7, 14, 346); },
      zeichne(c, dt, t, H) {
        hint(c, H, '#a84d36'); for (let y = 0; y < H; y += 22) { for (let x = -4; x < 366; x += 24) { kasten(c, x, y, 21, 20, '#b85a40', 6); } linie(c, [[0, y + 21], [360, y + 21]], '#8a3725', 2); }
        if (ph === 'haken') { const y = H * 0.5; kasten(c, -900, y - 60, 2200, 120, '#4b3a2c'); sparren.forEach((x) => { kasten(c, x - 15, y - 60, 30, 120, F.holz); kasten(c, x - 15, y - 60, 4, 120, F.holzH); }); kasten(c, -900, y + 34, 2200, 12, F.holzD); haken.forEach((x, i) => { if (an === i) kreis(c, x, y, 30, 'rgba(61,143,224,.45)'); kasten(c, x - 12, y - 24, 24, 40, F.zink, 3); [[-6, -16], [6, -16], [0, 6]].forEach(([a, b]) => kreis(c, x + a, y + b, 3, '#4a525a')); linie(c, [[x, y + 14], [x, y + 74], [x + 9, y + 84]], F.zink, 8); }); return; }
        const o = g(); feld.forEach((v, i) => { const x = i % W, y = Math.floor(i / W), a = o.x + x * o.b, b = o.y + y * o.h; if (schatten(x, y)) { c.globalAlpha = 0.45; kasten(c, a, b, o.b, o.h, '#1d1520'); c.globalAlpha = 1; } if (!v) { c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.strokeRect(a + 2, b + 2, o.b - 4, o.h - 4); c.setLineDash([]); return; } kasten(c, a + 1.5, b + 1.5, o.b - 3, o.h - 3, v === 1 ? '#1d3a66' : '#1f5a56', 2); for (let k = 1; k < 4; k++) linie(c, [[a + 3, b + k * o.h / 4], [a + o.b - 3, b + k * o.h / 4]], 'rgba(255,255,255,.18)', 1); linie(c, [[a + o.b / 2, b + 3], [a + o.b / 2, b + o.h - 3]], 'rgba(255,255,255,.18)', 1); if (schatten(x, y)) { c.globalAlpha = 0.4; kasten(c, a + 1.5, b + 1.5, o.b - 3, o.h - 3, '#000'); c.globalAlpha = 1; } text(c, String(v), a + o.b / 2, b + o.h / 2, 18, '#fff', 'center', 1); });
        const kx = o.x + kam[0] * o.b, ky = o.y + kam[1] * o.h; kasten(c, kx + 4, ky + 6, o.b - 8, o.h - 12, '#8f4a34', 2); kasten(c, kx + 12, ky + 16, o.b - 24, o.h - 32, '#2a2020', 2); anzeige(c, 8, [['Modul bei 25 °C', `${zahl(U)} V`], ['je Grad', '−0,28 %'], ['WR höchstens', `${WR} V`]]); kasten(c, 8, H - 34, 344, 28, 'rgba(38,36,43,.85)', 6); text(c, `Strang 1: ${zahlS(1)} Module`, 22, H - 20, 14.5, '#fff', 'left', 1); text(c, `Strang 2: ${zahlS(2)} Module`, 338, H - 20, 14.5, '#fff', 'right', 1);
      },
    };
  };
})();
