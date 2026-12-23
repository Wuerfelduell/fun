/* Die Handgriffe: Leitung herrichten, Klemme anziehen, Leitung einziehen, Fehler orten, Erdspieß einschlagen. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, zahl } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, verlauf, anzeige, staub } = Hand.zeichen;
  const A = Dosen.ADER, NAME = Faelle.ADER;

  // ---------- Abmanteln und Abisolieren ----------
  SPIELE.herrichten = (p, api) => {
    const n = p.adern.length, RA = 88, RI = 68, WEG = 50, N = 72, tief = new Array(N).fill(RA), kern = p.adern.map((f, i) => { const w = i / n * 6.283 - 1.57, r = n > 3 ? 40 : 33; return { f, w, x: Math.cos(w) * r, y: Math.sin(w) * r, r: n > 3 ? 21 : 26, len: rnd(3, 19), ab: 0, nick: 0 }; });
    let teil = p.auto1 ? 2 : 1, q0 = null, an = -1, weg = 0;
    const my = () => Math.min(api.H * 0.46, 190), L0 = 210, S = 7.2; // Pixel je Millimeter
    const y = (i) => 74 + i * Math.min(62, (api.H - 130) / n);
    const zwei = () => {
      teil = 2;
      if (p.auto2) { kern.forEach((k) => { k.len = 11; k.ab = 1; }); aus(); return; }
      api.info('Zange an jeder Ader auf die richtige Länge ziehen und loslassen. Auf der Klemme steht 11 mm.');
      api.knoepfe([['Fertig', () => { if (kern.some((k) => !k.ab)) { api.info('Eine Ader ist noch zu.'); Ton.nein(); return; } aus(); }, 'blau']]);
    };
    const aus = () => api.fertig({ nick: kern.filter((k) => k.nick).map((k) => k.f), len: Object.fromEntries(kern.map((k) => [k.f, k.len])) });
    if (teil === 1) {
      api.info('Einmal rundherum schneiden: durch den Mantel, aber nicht in die Adern. Griff näher zur Mitte heißt tiefer.');
      api.knoepfe([['Mantel abziehen', () => { if (tief.some((t) => t > RI + 5)) { api.info('Der Mantel hängt noch irgendwo.'); Ton.nein(); return; } weg = 0.01; Ton.rausch(900, 0.06); }, 'blau']]);
    } else zwei();
    return {
      stand: () => ({ teil, my: my(), RA, RI, WEG, kern, y: kern.map((_, i) => y(i)), L0, S, tief }),
      ab: (q) => { q0 = q; if (teil === 2) { an = -1; kern.forEach((k, i) => { if (Math.abs(q[1] - y(i)) < 28 && !k.ab) an = i; }); } },
      auf: () => { if (teil === 1) { Ton.rausch(0); q0 = null; } else if (an >= 0) { kern[an].ab = 1; an = -1; Ton.klick(); ruck(12); } },
      zug: (q, d) => {
        if (teil === 1 && !weg) {
          q0 = q;
          const dx = q[0] - 180, dy = q[1] - my(), r = Math.max(22, Math.hypot(dx, dy) - WEG), w = Math.atan2(dy, dx), i = Math.round(((w + 6.283) % 6.283) / 6.283 * N) % N;
          if (r < RA) { [-1, 0, 1].forEach((j) => { const m = (i + j + N) % N; tief[m] = Math.min(tief[m], r); }); Ton.rausch(r < RI - 5 ? 2600 : 1500, 0.03); } else Ton.rausch(0);
          if (r < RI - 7) kern.forEach((k) => { if (Math.hypot(k.x - Math.cos(w) * r, k.y - Math.sin(w) * r) < k.r) { if (!k.nick) ruck(25); k.nick = 1; } });
        }
        if (teil === 2 && an >= 0) { const k = kern[an], a = Math.round(k.len); k.len = enge(k.len - d[0] / S * 0.6, 2, 24); if (Math.round(k.len) !== a) Ton.raste(); }
      },
      zeichne(c, dt, t, H) {
        if (weg) { weg += dt * 2.2; if (weg > 1) { Ton.rausch(0); Ton.klong(); weg = 0; zwei(); return; } }
        kasten(c, -900, 0, 2200, H, '#22313d');
        if (teil === 1) {
          const m = my();
          c.save();
          c.translate(180, m);
          c.globalAlpha = 1 - weg;
          kreis(c, 3, 5, RA + 2, 'rgba(0,0,0,.35)');
          kreis(c, 0, 0, RA, '#d5dad7');
          kreis(c, 0, 0, RI, '#8c9797');
          c.globalAlpha = 1;
          kreis(c, 0, 0, RI - 3, '#5d6768');
          kern.forEach((k) => { kreis(c, k.x, k.y, k.r, A[k.f]); if (k.f === 'gg') { c.save(); c.beginPath(); c.arc(k.x, k.y, k.r, 0, 7); c.clip(); kasten(c, k.x - 6, k.y - 30, 12, 60, '#f0d83c'); c.restore(); } kreis(c, k.x, k.y, k.r * 0.45, F.kupfer); });
          if (!weg) for (let i = 0; i < N; i++) if (tief[i] < RA - 1) { const w = i / N * 6.283; linie(c, [[Math.cos(w) * RA, Math.sin(w) * RA], [Math.cos(w) * tief[i], Math.sin(w) * tief[i]]], '#1a242c', 6); }
          if (q0 && !weg) { const w = Math.atan2(q0[1] - m, q0[0] - 180), r = Math.max(22, Math.hypot(q0[0] - 180, q0[1] - m) - WEG); c.rotate(w); flaeche(c, [[r, 0], [r + 26, -7], [r + 26, 7]], '#e7ecee'); kasten(c, r + 24, -12, 70, 24, F.orange, 10); }
          c.restore();
          const fertig = tief.filter((x) => x <= RI + 5).length / N;
          anzeige(c, H - 56, [['Leitung', `NYM-J ${n}×${zahl(p.q)} mm²`], ['Mantel durch', `${Math.round(fertig * 100)} %`]]);
          return;
        }
        kern.forEach((k, i) => {
          const v = y(i), x1 = L0 + 90, x0 = x1 - k.len * S;
          linie(c, [[-900, v], [k.ab ? x0 : x1, v]], A[k.f], 20);
          if (k.f === 'gg') { c.setLineDash([16, 16]); c.lineCap = 'butt'; c.beginPath(); c.moveTo(-10, v); c.lineTo(k.ab ? x0 : x1, v); c.strokeStyle = '#f0d83c'; c.lineWidth = 20; c.stroke(); c.setLineDash([]); }
          if (k.ab) linie(c, [[x0, v], [x1, v]], F.kupfer, 9);
          else { kasten(c, x0 - 5, v - 26, 10, 20, i === an ? F.orange : '#c5ced1', 2); kasten(c, x0 - 5, v + 6, 10, 20, i === an ? F.orange : '#c5ced1', 2); }
          for (let q = 0; q <= 22; q++) linie(c, [[x1 - q * S, v + 29], [x1 - q * S, v + (q % 5 ? 33 : 38)]], '#8fa0aa', 1);
          [0, 5, 10, 15, 20].forEach((q) => text(c, String(q), x1 - q * S, v + 46, 11, '#8fa0aa', 'center'));
        });
      },
    };
  };

  // ---------- Klemme anziehen: am Drehmomentschrauber fühlen, wann es genug ist ----------
  SPIELE.schraube = (p, api) => {
    let phi = 0, w0 = null, nm = 0, aus = 0;
    const my = () => api.H * 0.46;
    api.info(`Mit dem Finger rechtsherum im Kreis drehen, loslassen heißt fertig. Auf dem Gerät steht ${zahl(p.soll || 2.5)} Nm.`);
    api.knoepfe([]);
    return {
      stand: () => ({ my: my(), nm, phi }),
      ab: () => { w0 = null; },
      auf: () => { if (nm > 0.4 && !aus) { aus = 1; Ton.klick(); setTimeout(() => api.fertig({ nm }), 180); } },
      zug: (q) => {
        const w = Math.atan2(q[1] - my(), q[0] - 180);
        if (w0 !== null) { let d = w - w0; if (d > 3.14) d -= 6.283; if (d < -3.14) d += 6.283; if (Math.abs(d) < 1) { phi = Math.max(0, phi + d); const v = nm; nm = Math.max(0, phi - 4.2) * 0.8 + Math.max(0, phi - 7.2) * 1.4; if (Math.floor(nm * 4) !== Math.floor(v * 4)) { Ton.raste(); ruck(4); } } }
        w0 = w;
      },
      zeichne(c, dt, t, H) {
        const m = my(), z = Math.max(0, 26 - phi * 6);
        kasten(c, -900, 0, 2200, H, '#22313d');
        kasten(c, 60, m - 118, 240, 236, '#eceeea', 12);
        kasten(c, 100, m - 88, 160, 176, '#c5cbc9', 8);
        linie(c, [[180, -20], [180, m - 60 + (26 - z) * 0.4]], A[p.f], 30);
        if (p.f === 'gg') { c.setLineDash([22, 22]); c.lineCap = 'butt'; c.beginPath(); c.moveTo(180, -20); c.lineTo(180, m - 62); c.strokeStyle = '#f0d83c'; c.lineWidth = 30; c.stroke(); c.setLineDash([]); }
        kreis(c, 180, m, 62, '#8d989c'); kreis(c, 180, m, 55, '#b9c2c4');
        c.save(); c.translate(180, m); c.rotate(phi); kasten(c, -42, -6, 84, 12, '#4d585e', 3); kasten(c, -6, -42, 12, 84, '#4d585e', 3); c.restore();
        c.beginPath(); c.arc(180, m, 96, -2.2, -0.7); c.strokeStyle = F.orange; c.lineWidth = 6; c.stroke();
        const e = [180 + Math.cos(-0.7) * 96, m + Math.sin(-0.7) * 96]; flaeche(c, [[e[0] + 11, e[1] + 10], [e[0] - 11, e[1] + 6], [e[0] + 6, e[1] - 12]], F.orange);
        text(c, `${zahl(p.soll || 2.5)} Nm`, 246, m + 102, 17, '#3b4a54', 'center', 1);
        anzeige(c, H - 56, [['Drehmoment', `${zahl(nm)} Nm`], ['Klemme', p.kl]]);
      },
    };
  };

  // ---------- Leitung ins Leerrohr ziehen ----------
  SPIELE.einziehen = (p, api) => {
    const bogen = [0.24, 0.47, 0.78]; let s = 0, zugk = 0, v = 0, gleit = 2, glatt = 0, ueber = 0, schaden = 0, fertig = 0;
    const kn = () => api.knoepfe([[`Gleitmittel (${gleit})`, () => { if (gleit) { gleit--; glatt = 1; Ton.klopf(); kn(); } }]]);
    api.info(`${p.was}, ${p.len} m durchs Leerrohr. Am Zugdraht nach unten ziehen, immer wieder. In den Bögen reibt es, reißen darf nichts.`);
    kn();
    const punkt = (k) => { const P = [[40, 40], [40, 150], [170, 150], [170, 60], [318, 60], [318, 210]], l = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])), g = l.reduce((a, b) => a + b, 0); let d = k * g; for (let i = 0; i < l.length; i++) { if (d <= l[i]) { const f = d / l[i]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; } d -= l[i]; } return P[5]; };
    return {
      stand: () => ({ s, zugk, schaden }),
      auf: () => { v = 0; },
      zug: (q, d) => { if (d[1] > 0) v += d[1]; },
      zeichne(c, dt, t, H) {
        const eng = bogen.filter((b) => s > b).length, reib = (0.2 + eng * 0.16 + (bogen.some((b) => Math.abs(s - b) < 0.035) ? 0.2 : 0)) * (glatt > 0 ? 0.55 : 1), tempo = Math.min(900, v / Math.max(dt, 0.008));
        v = 0; glatt = Math.max(0, glatt - dt / 5);
        zugk += ((tempo > 5 ? reib + tempo / 1300 : 0) - zugk) * Math.min(1, dt * 9);
        if (zugk > 0.1 && !fertig) { s = Math.min(1, s + tempo * dt / 2300 * (zugk > reib * 0.6 ? 1 : 0.3)); Ton.rausch(300 + zugk * 1400, 0.03 + zugk * 0.05); } else Ton.rausch(0);
        ueber = zugk > 1 ? ueber + dt : 0;
        if (ueber > 0.16) { schaden++; ueber = -0.6; Ton.krach(); ruck(80); }
        if (s >= 1 && !fertig) { fertig = 1; Ton.rausch(0); Ton.fertig(); setTimeout(() => api.fertig({ schaden }), 500); }
        kasten(c, -900, 0, 2200, H, '#b9a88e');
        for (let i = 0; i < 9; i++) for (let j = -1; j < 6; j++) kasten(c, j * 74 + (i % 2) * 37, i * 30, 72, 28, '#c5b599', 1);
        const P = [[40, 40], [40, 150], [170, 150], [170, 60], [318, 60], [318, 210]]; linie(c, P, '#4a4d50', 26); linie(c, P, '#777c80', 18);
        const weg = []; for (let k = 0; k <= s; k += 0.01) weg.push(punkt(k)); if (weg.length > 1) linie(c, weg, '#eef0ec', 11);
        const rest = []; for (let k = s; k <= 1; k += 0.01) rest.push(punkt(k)); if (rest.length > 1) linie(c, rest, '#c8963c', 3);
        kasten(c, 14, 14, 52, 38, '#e6e9e5', 6); kasten(c, 292, 206, 52, 40, '#e6e9e5', 6); linie(c, [[318, 240], [318, H]], '#c8963c', 4);
        kasten(c, 290, H - 150 + Math.min(40, zugk * 40), 56, 18, F.orange, 9);
        const y = H - 118; kasten(c, 16, y, 246, 50, F.nacht, 8); text(c, 'Zugkraft', 28, y + 14, 13, F.leise); kasten(c, 28, y + 26, 222, 13, '#33444f', 6); kasten(c, 28, y + 26, 222 * enge(zugk / 1.3, 0.02, 1), 13, zugk > 1 ? F.rot : zugk > 0.75 ? F.gelb : F.gut, 6); linie(c, [[28 + 222 / 1.3, y + 22], [28 + 222 / 1.3, y + 43]], '#fff', 2);
        anzeige(c, H - 56, [['Eingezogen', `${zahl(s * p.len)} von ${p.len} m`]]);
      },
    };
  };

  // ---------- Fehler in der Wand orten ----------
  SPIELE.orten = (p, api) => {
    const ort = p.ort, st = staub(), loch = []; let x = 0.5, ruhig = 0, fertig = 0;
    api.info('Der Sender schickt ein Signal in die Leitung. Den Empfänger langsam an der Wand entlangziehen: Über der Schadstelle ist es am lautesten.');
    const kn = () => api.knoepfe([['Hier aufstemmen', () => { if (fertig) return; loch.push(x); st.neu(X(x), 150, 26, '#d8ccb4'); Ton.krach(); if (Math.abs(x - ort) < 0.035) { fertig = 1; Ton.rausch(0); api.info('Da ist die Stelle.'); setTimeout(() => api.fertig({ loecher: loch.length }), 1100); } else api.info('Hier ist die Leitung heil. Das Loch musst du auch wieder zumachen.'); }, 'blau']]);
    kn();
    const X = (v) => 24 + v * 312, pegel = () => Math.exp(-(((x - ort) / 0.085) ** 2)) * 0.8 + Math.exp(-(((x - ort) / 0.3) ** 2)) * 0.18;
    return {
      stand: () => ({ ort: X(ort), x: X(x) }),
      ab: (q) => { x = enge((q[0] - 24) / 312, 0, 1); }, zug: (q) => { x = enge((q[0] - 24) / 312, 0, 1); ruhig = 0; }, auf: () => Ton.rausch(0),
      zeichne(c, dt, t, H) {
        ruhig += dt;
        const e = enge(pegel() + Math.sin(t * 13) * 0.02 + Math.sin(t * 31) * 0.015, 0, 1);
        if (!fertig && ruhig < 0.5) Ton.rausch(250 + e * 1900, 0.02 + e * 0.09); else Ton.rausch(0);
        kasten(c, -900, 0, 2200, H, F.wand); for (let i = 0; i < 14; i++) kasten(c, 12 + i * 26, 0, 12, H * 0.62, 'rgba(160,120,80,.09)');
        kasten(c, -900, H * 0.62, 2200, 12, '#efe7da'); kasten(c, -900, H * 0.62 + 12, 2200, H, '#8a6a4c');
        text(c, p.von, 14, 26, 14, '#4d4335', 'left', 1); text(c, p.nach, 346, 26, 14, '#4d4335', 'right', 1);
        loch.forEach((l, i) => { const g = fertig && i === loch.length - 1; flaeche(c, [[-26, -14], [-8, -26], [16, -22], [28, -4], [20, 20], [-6, 27], [-25, 14]].map(([a, b]) => [X(l) + a, 150 + b]), '#7b6a54'); linie(c, [[X(l) - 22, 150], [X(l) + 24, 150]], '#e6e9e5', 10); if (g) { linie(c, [[X(l) - 5, 146], [X(l) + 5, 154]], '#20282e', 7); kreis(c, X(l), 150, 3 + Math.sin(t * 30), '#ff9d3c'); } });
        st.mal(c, dt);
        const y = H * 0.7, a = X(x); if (!fertig) { c.globalAlpha = 0.2 + e * 0.5; kreis(c, a, 150, 18 + e * 30, F.orange); c.globalAlpha = 1; }
        linie(c, [[a, 178], [a, y - 34]], '#20282e', 12); kreis(c, a, 170, 15, '#20282e'); kreis(c, a, 170, 8, F.orange);
        kasten(c, enge(a - 74, 8, 204), y - 40, 148, 84, F.nacht, 12); const bx = enge(a - 74, 8, 204); for (let i = 0; i < 12; i++) kasten(c, bx + 12 + i * 10.6, y + 26 - i * 3.6, 8, 8 + i * 3.6, i / 12 < e ? (i > 9 ? F.rot : i > 6 ? F.gelb : F.gut) : '#33444f', 2); text(c, String(Math.round(e * 99)), bx + 18, y - 20, 22, F.hell, 'left', 1);
      },
    };
  };

  // ---------- Erdspieß einschlagen ----------
  SPIELE.erdspiess = (p, api) => {
    const rho = rnd(190, 260); let tief = 0.2, stab = 1, hieb = 0, schlaege = 0, gut = 0, st = staub(), gemessen = null, phase = rnd(0, 6);
    const R = () => rho / (6.283 * tief) * (Math.log(4 * tief / 0.02) - 1);
    const kn = () => api.knoepfe([['Stab ansetzen', () => { if (tief < stab * 1.5 - 0.12) { api.info('Der Stab schaut noch ein gutes Stück heraus.'); Ton.nein(); return; } if (stab > 2) { api.info('Mehr Stäbe sind nicht im Auto.'); return; } stab++; Ton.klong(); }], ['Messen', () => { gemessen = R(); Ton.hell(); }], ['Fertig', () => api.fertig({ re: Math.round(R()), staebe: stab }), 'blau']]);
    api.info('Tippen schlägt zu. Der Hammer zieht am besten, wenn er in der Mitte steht. Je tiefer der Stab, desto kleiner der Widerstand.');
    kn();
    return {
      stand: () => ({ phase, tief, stab }),
      ab: () => { if (hieb > 0) return; const m = Math.abs(Math.sin(phase)); hieb = 0.22; schlaege++; gemessen = null; const w = Math.max(0.02, 0.2 - m * 0.22) * (tief > 3 ? 0.7 : 1); tief = Math.min(stab * 1.5 - 0.05, tief + w); if (m < 0.25) { gut++; Ton.klong(); ruck(25); } else Ton.dumpf(); st.neu(180, api.H * 0.42, m < 0.25 ? 8 : 3, '#8a6a4a'); },
      zeichne(c, dt, t, H) {
        const yb = H * 0.42, mm = (H - yb - 70) / 4.6; if (hieb > 0) hieb -= dt; else phase += dt * 3.1;
        kasten(c, -900, 0, 2200, yb, verlauf(c, 0, 0, 0, yb, '#7fa9c4', '#c8dbe2')); kasten(c, -900, yb, 2200, H, '#8a6a4a'); kasten(c, -900, yb, 2200, 9, '#6f9a58'); kasten(c, -900, yb + mm * 1.6, 2200, H, '#755638'); kasten(c, -900, yb + mm * 3.1, 2200, H, '#5d452f');
        for (let i = 0; i < 26; i++) kreis(c, (i * 71) % 360, yb + 22 + (i * 43) % (H - yb - 80), 2 + (i % 3), 'rgba(255,255,255,.12)');
        [1, 2, 3, 4].forEach((m) => { linie(c, [[334, yb + m * mm], [346, yb + m * mm]], '#e7dccb', 2); text(c, `${m} m`, 330, yb + m * mm, 12.5, '#e7dccb', 'right'); });
        const oben = yb + (tief - stab * 1.5) * mm, unten = yb + tief * mm; kasten(c, 175, oben, 10, unten - oben, verlauf(c, 175, 0, 185, 0, '#dfe6e8', '#8d999e')); flaeche(c, [[175, unten], [185, unten], [180, unten + 14]], '#8d999e'); for (let i = 1; i < stab; i++) kasten(c, 172, yb + (tief - i * 1.5) * mm - 5, 16, 10, '#6d787e', 2);
        const w = hieb > 0 ? 0 : Math.sin(phase); c.save(); c.translate(180, oben - 6); c.rotate(w * 0.9); const h = hieb > 0 ? 0 : 34; kasten(c, -20, -h - 26, 40, 26, '#454f55', 4); kasten(c, 16, -h - 18, 86, 9, '#b98d57', 4); c.restore();
        st.mal(c, dt);
        anzeige(c, H - 56, [['Tiefe', `${zahl(tief)} m`], ['Stäbe', String(stab)], ['Erdung', gemessen ? `${zahl(gemessen, 0)} Ω` : '– –']]);
      },
    };
  };
})();
