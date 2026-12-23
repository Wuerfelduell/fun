/* Handgriffe für Schrauberaufträge: Lochbild anreißen, bohren, Winkel und Träger einpassen und verschrauben, alte Schrauben lösen. */
(() => {
  const { SPIELE, Ton, mm, zahl, enge, rnd, ri, ruck } = Hand, { F, text, kasten, linie, kreis, flaeche, verlauf, funkenwerk } = Hand.zeichen;
  /** Schraube nach ISO 4014 mit Teilgewinde: Mutterhöhe, Steigung, Gewindelänge, Lochdurchmesser. Scheibe 3 mm unter Kopf und Mutter. */
  const MASS = { M16: { d: 16, mu: 14.8, st: 2, b: 38, loch: 18 }, M20: { d: 20, mu: 18, st: 2.5, b: 46, loch: 22 } };
  const sechs = (c, r) => { c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(Math.cos(k * 1.0472) * r, Math.sin(k * 1.0472) * r); c.closePath(); };

  // ---------- Anreißen: vier Körnerpunkte nach Zeichnung ----------
  SPIELE.anreissen = (p, api) => {
    const pk = []; let x = 60, y = 60; const soll = [[p.e, p.a], [p.e + p.w, p.a], [p.e, p.a + p.p], [p.e + p.w, p.a + p.p]], K = 1.3, X = (v) => 70 + v * K, Y = (v) => 104 + v * K;
    api.info(`Zeichnung: vom linken Rand ${p.e}, dann ${p.w}. Vom Meterriss ${p.a}, dann ${p.p}. Alles in mm, vier Löcher.`);
    api.knoepfe([['Körnen', () => { if (pk.length > 5) return; pk.push([x, y]); Ton.hieb(); ruck(25); }], ['Letzten weg', () => { pk.pop(); Ton.raste(); }], ['Fertig', () => {
      const m = [], rest = [...pk], ab = soll.map((s) => { let b = -1, d = 1e9; rest.forEach((q, i) => { const e = Math.hypot(q[0] - s[0], q[1] - s[1]); if (e < d) { d = e; b = i; } }); if (b < 0) return [0, 0]; const q = rest.splice(b, 1)[0]; return [q[0] - s[0], q[1] - s[1]]; });
      if (pk.length !== 4) { api.info(`Auf der Zeichnung sind vier Löcher, angekörnt sind ${pk.length}.`); Ton.nein(); return; } const g = Math.max(...ab.map((a) => Math.hypot(...a))); if (g > 2) m.push({ id: 'lochbild', wert: `bis ${zahl(g)} mm neben der Zeichnung` }); if (pk.some((q) => q[0] < 1.2 * p.loch)) m.push({ id: 'randab', wert: `${zahl(Math.min(...pk.map((q) => q[0])))} mm vom Rand` });
      api.fertig({ werte: [['Angekörnt', '4 Löcher']], m, ab: ab.map((a) => a.map((v) => enge(v, -12, 12))) });
    }, 'gelb']]);
    return {
      stand: () => ({ x, y, soll, pk }), zug: (q, d) => { x = enge(x + d[0] * .32, 0, 190); y = enge(y + d[1] * .32, 0, 190); },
      zeichne(c, dt, t, H) {
        kasten(c, X(0), 0, 247, H, verlauf(c, X(0), 0, X(190), 0, '#a9583f', '#8f4532')); for (let k = 0; k <= 19; k++) { linie(c, [[X(k * 10), 40], [X(k * 10), k % 5 ? 48 : 54]], '#f3d9a0', 1.4); if (!(k % 5)) text(c, String(k * 10), X(k * 10), 28, 13, '#f3d9a0', 'center'); linie(c, [[52, Y(k * 10)], [k % 5 ? 58 : 64, Y(k * 10)]], F.kreide, 1.4); if (!(k % 5)) text(c, String(k * 10), 46, Y(k * 10), 13, F.kreide, 'right'); }
        linie(c, [[X(0), Y(0)], [X(190), Y(0)]], '#fff', 2); text(c, 'Meterriss', 310, Y(0) - 11, 13, '#fff', 'right');
        linie(c, [[X(x), 56], [X(x), H]], 'rgba(255,255,255,.45)', 1); linie(c, [[X(0), Y(y)], [X(190), Y(y)]], 'rgba(255,255,255,.45)', 1);
        pk.forEach(([a, b]) => { kreis(c, X(a), Y(b), 4.5, '#1a2024'); kreis(c, X(a), Y(b), 2, '#fff'); }); c.beginPath(); c.arc(X(x), Y(y), 11, 0, 7); c.strokeStyle = F.gelb; c.lineWidth = 2; c.stroke();
        kasten(c, 8, H - 46, 344, 38, F.tafel, 8); text(c, `vom Rand ${zahl(x)}`, 24, H - 27, 18, F.kreide, 'left', 1); text(c, `vom Riss ${zahl(y)}`, 336, H - 27, 18, F.kreide, 'right', 1);
      },
    };
  };

  // ---------- Bohren mit der Magnetbohrmaschine ----------
  SPIELE.bohren = (p, api) => {
    const N = 4; let loch = 0, tief = 0, kraft = 0, an = false, heiss = 0, spitz = 1, bohr = 0, ph = 'wahl', zack = 0, sperr = 0, kosten = 0; const grat = Array(N).fill(1), fw = funkenwerk(), M = MASS[p.g];
    api.frage(`<div class="zettel"><b>${N} Löcher für ${p.g}</b><br>normales Lochspiel, Blech ${p.t} mm</div>`, [{ id: 'd', name: 'Kernbohrer', opt: [M.d + 1, M.loch, M.loch + 2, M.loch + 4].map((d) => [d, `${d} mm`]) }], (a) => { bohr = Number(a.d); ph = 'bohr'; kn(); api.info('Vorschub halten. Zu viel Druck, und der Bohrer hakt.'); }, 'Einspannen');
    const kn = () => api.knoepfe(ph === 'bohr' ? [['Kühlen', () => { heiss = Math.max(0, heiss - .45); Ton.ton(300, .12, 'sine', .08); }], ['Vorschub', 0, 'gelb', (a) => { an = a; }]] : [['Fertig', () => { const m = [], g = grat.filter((v) => v > .3).length; if (bohr > M.loch) m.push({ id: 'lochgross', wert: `${bohr} mm für ${p.g}, richtig ${M.loch} mm` }); if (g) m.push({ id: 'grat', wert: `an ${g} von ${N} Löchern` }); api.fertig({ werte: [['Bohrer', `${bohr} mm`], ['Löcher', String(N)]], m, bohr, extra: kosten }); }, 'gelb']]);
    const ort = (i) => [105 + (i % 2) * 150, api.H * .36 + Math.floor(i / 2) * 130];
    return {
      stand: () => ({ ph, loch, kraft, heiss, tief, grat, ort: [0, 1, 2, 3].map(ort) }),
      zug: (q, d) => { if (ph !== 'grat') return; const w = Math.hypot(...d); for (let i = 0; i < N; i++) { const o = ort(i), e = Math.hypot(q[0] - o[0], q[1] - o[1]); if (e < 48) { grat[i] = Math.max(0, grat[i] - w * .004); if (Math.random() < .15) Ton.ton(rnd(1200, 1800), .03, 'sawtooth', .015); } } },
      zeichne(c, dt, t, H) {
        if (ph === 'bohr') {
          sperr -= dt; kraft = enge(kraft + (an && sperr <= 0 ? .75 : -1.1) * dt, 0, 1); const gut = kraft > .35 && kraft < .75; if (kraft > .2 && sperr <= 0) { tief += dt * (gut ? .3 : .1) * spitz; heiss = Math.min(1.2, heiss + dt * .17 * (kraft + .3)); Ton.rausch(500 + kraft * 500, .045); } else Ton.rausch(0);
          if (heiss > 1) spitz = Math.max(.35, spitz - dt * .25); if (kraft > .92) { zack++; sperr = .9; kraft = 0; Ton.hieb(); ruck(90); if (zack % 3 === 0) { kosten += 60; spitz = 1; api.info('Der Kernbohrer ist ausgebrochen. Ein neuer kostet 60 €.'); } else api.info('Der Bohrer hakt. Weniger Druck.'); }
          if (tief >= 1) { tief = 0; loch++; Ton.klong(); if (loch >= N) { ph = 'grat'; an = false; Ton.rausch(0); kn(); api.info('Alle vier Löcher sind durch. Mit dem Finger kommt der Entgrater.'); } }
        }
        if (ph !== 'grat') {
          const y = H * .56; kasten(c, -900, y, 2200, 96, F.mennige); kasten(c, -900, y, 2200, 7, F.mennigeH); const tb = tief * 96, w = 46; kasten(c, 180 - w, y, 2 * w, tb, '#1b2226'); kasten(c, 180 - w + 13, y, 2 * w - 26, tb, F.mennigeD);
          const bx = y + tb - 150; kasten(c, 180 - w, bx + 60, 13, 90, '#c7a13a'); kasten(c, 180 + w - 13, bx + 60, 13, 90, '#c7a13a'); kasten(c, 180 - w, bx + 44, 2 * w, 20, '#d9b64c'); kasten(c, 164, bx - 40, 32, 86, F.stahl); kasten(c, 126, bx - 150, 108, 118, '#1f8a70', 10); kasten(c, 252, y - 210, 26, 176, F.stahlD); kasten(c, 226, y - 36, 100, 36, '#2b3237', 5); text(c, 'Magnet', 276, y - 18, 14, F.kreide, 'center');
          if (kraft > .2 && sperr <= 0) { for (let i = 0; i < 6; i++) { const a = t * 30 + i; linie(c, [[180 - w - 4 - i * 3, y - 3], [180 - w - 12 - i * 5, y - 10 - 5 * Math.sin(a)]], '#d6dfe2', 2); } } fw.mal(c, dt);
          kasten(c, 16, 14, 26, H * .4, F.tafel, 6); kasten(c, 16, 14 + H * .4 * .25, 26, H * .4 * .4, 'rgba(92,194,138,.45)'); kasten(c, 12, 14 + H * .4 * (1 - kraft) - 3, 34, 6, F.gelb, 3); text(c, 'Druck', 52, 24, 14, F.leise); kasten(c, 318, 14, 26, H * .4, F.tafel, 6); const hh = Math.min(1, heiss) * H * .4; kasten(c, 318, 14 + H * .4 - hh, 26, hh, heiss > .8 ? F.rot : '#d99a3d', 6); text(c, 'Hitze', 308, 24, 14, F.leise, 'right'); text(c, `Loch ${Math.min(N, loch + 1)} von ${N}`, 180, H - 22, 17, F.kreide, 'center', 1);
        } else { kasten(c, 20, 0, 320, H, '#a9583f'); for (let i = 0; i < N; i++) { const [x, y] = ort(i); kreis(c, x, y, 34, '#c9d2d5'); for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283, r = 30 + grat[i] * (4 + (k * 7) % 9); if (grat[i] > .05) linie(c, [[x + Math.cos(a) * 28, y + Math.sin(a) * 28], [x + Math.cos(a + .1) * r, y + Math.sin(a + .1) * r]], '#eef3f4', 3); } kreis(c, x, y, 27, '#141a1e'); } }
      },
    };
  };

  // ---------- Einpassen und verschrauben ----------
  /* p.ab: wie weit jedes Loch im Bauwerk neben der Zeichnung liegt, p.klemm: Klemmlänge, p.laenge: true fragt nach der Schraubenlänge, p.last: Gewicht am Zug (Träger).
     Bild: das feste Teil mit dunklen Löchern, davor das neue Teil. Alles im Maß 1,3 px je mm, die Abweichung ist dreifach überhöht gezeichnet. */
  SPIELE.montage = (p, api) => {
    const M = MASS[p.g], W = p.w, P = p.p, basis = [[-W / 2, -P / 2], [W / 2, -P / 2], [-W / 2, P / 2], [W / 2, P / 2]], ab = p.ab || [[0, 0], [0, 0], [0, 0], [0, 0]], spiel = Math.max(1, (p.bohr || M.loch) - M.d), B = basis.map(() => ({ drin: false, zug: 0, auf: 0 })); let dx = rnd(5, 9) * (Math.random() < .5 ? -1 : 1), yl = rnd(-9, -4), yr = rnd(3, 8), modus = 'richten', an = -1, letzt = -1, griff = 0, sw = 0, hin = 0, lang = 0, ph = 'wahl', weg = 0; const need = p.klemm + 6 + M.mu + M.st;
    const breit = W + 60, vers = (i) => { const [x, y] = basis[i], u = (x + breit / 2) / breit; return [dx - ab[i][0] - 0 * y, yl + (yr - yl) * u - ab[i][1]]; }, off = (i) => Math.hypot(...vers(i)), kipp = () => (yr - yl) / breit * 1000, erl = (i) => spiel + B[i].auf;
    const los = () => { ph = 'bau'; kn(); api.info('Teil links oder rechts anfassen und schieben, bis die Löcher fluchten.'); };
    if (p.laenge) { const c5 = Math.ceil(need / 5) * 5, o = [...(Math.random() < .5 ? [c5 - 10] : []), c5 - 5, c5, c5 + 5, Math.ceil((p.klemm + 6 + M.b + 3) / 5) * 5]; api.frage(`<div class="zettel"><b>${p.was}</b><br>Klemmlänge ${p.klemmt} = ${p.klemm} mm<br>Sechskantschraube ${p.g}, 8.8, Teilgewinde ${M.b} mm lang<br>je eine Scheibe 3 mm unter Kopf und Mutter, Mutter ${zahl(M.mu)} mm, Steigung ${zahl(M.st)} mm</div>`, [{ id: 'l', name: 'Schraubenlänge aus der Kiste', opt: [...new Set(o)].map((l) => [l, `${p.g} × ${l}`]) }], (a) => { lang = Number(a.l); los(); }, 'Nehmen'); }
    const kn = () => api.knoepfe([['Ausrichten', () => { modus = 'richten'; kn(); }, modus === 'richten' ? 'an' : 'hell'], ['Schrauben', () => { modus = 'schrauben'; kn(); api.info('Loch antippen steckt die Schraube. Dann den Schlüssel hin und her ziehen.'); }, modus === 'schrauben' ? 'an' : 'hell'], ...(letzt >= 0 ? [[`Loch ${letzt + 1} aufreiben`, () => { B[letzt].auf += 2; Ton.rausch(900, .05); setTimeout(() => Ton.rausch(0), 350); api.info(`Loch ${letzt + 1} ist jetzt ${zahl((p.bohr || M.loch) + B[letzt].auf, 0)} mm weit.`); letzt = -1; kn(); }]] : []), ['Fertig', schluss, 'gelb']]);
    function schluss() {
      if (!B.some((b) => b.drin)) { api.info('Es steckt noch keine Schraube. Ohne Zug fällt das Teil herunter.'); Ton.nein(); return; } const m = [], fehl = B.filter((b) => !b.drin).length, lose = B.filter((b) => b.drin && b.zug < 1).length, k = Math.abs(kipp());
      if (fehl) m.push({ id: 'schraubfehlt', wert: `${fehl} von 4 Löchern leer` }); if (lose) m.push({ id: 'schraublose', wert: lose === 1 ? 'eine Schraube lose' : `${lose} Schrauben lose` }); if (k > 5) m.push({ id: 'waage', wert: `${zahl(k)} mm auf 1 m, laut Montageplan höchstens 5` }); if (B.some((b) => b.auf)) m.push({ id: 'aufgerieben', wert: `${B.filter((b) => b.auf).length} Löcher` });
      if (p.laenge && lang < need) m.push({ id: 'kurz', wert: `${p.g} × ${lang}, nötig sind ${zahl(need)} mm` }); if (p.laenge && lang - M.b > p.klemm + 6) m.push({ id: 'schaft', wert: `${p.g} × ${lang}: Schaft ${lang - M.b} mm, geklemmt werden ${p.klemm + 6} mm` });
      api.fertig({ werte: [...(p.laenge ? [['Schraube', `${p.g} × ${lang}`]] : []), ['Waage', `${zahl(k)} mm auf 1 m`], ['Schrauben fest', `${4 - fehl - lose} von 4`]], m });
    }
    const K = 1.3, cx = 180, cy = () => api.H * .42, ort = (i) => { const v = vers(i); return [cx + basis[i][0] * K, cy() + basis[i][1] * K, v[0] * 3, v[1] * 3]; };
    if (!p.laenge) los();
    /** Verschieben, solange die gesteckten Schrauben Luft haben. */
    const schieb = (a, l, r) => { const alt = [dx, yl, yr]; dx = enge(dx + a, -16, 16); yl = enge(yl + l, -16, 16); yr = enge(yr + r, -16, 16); if (B.some((b, i) => b.drin && off(i) > erl(i))) [dx, yl, yr] = alt; };
    return {
      stand: () => ({ ph, dx, yl, yr, off: [0, 1, 2, 3].map(off), B, ort: [0, 1, 2, 3].map(ort), ab, need, modus, spiel, cy: cy() }),
      ab: (q) => { weg = 0; griff = q[0] < 130 ? -1 : q[0] > 230 ? 1 : 0; if (modus !== 'schrauben') return; let d = 32, k = -1; [0, 1, 2, 3].forEach((i) => { const o = ort(i), e = Math.hypot(q[0] - o[0], q[1] - o[1]); if (e < d) { d = e; k = i; } }); if (k < 0) return;
        if (!B[k].drin) { if (off(k) <= erl(k)) { B[k].drin = true; Ton.klick(); if (letzt === k) { letzt = -1; kn(); } } else { letzt = k; Ton.nein(); api.info(`Loch ${k + 1}: Die Schraube geht nicht durch.`); kn(); return; } } if (k !== an) { an = k; sw = 0; } },
      zug: (q, d) => {
        weg += Math.abs(d[0]) + Math.abs(d[1]); if (modus === 'richten') { if (B.some((b) => b.drin && b.zug >= 1)) { if (weg > 20) api.info('Es ist schon eine Schraube fest.'); return; } const v = d[1] * .06; schieb(d[0] * .06, griff > 0 ? 0 : v, griff < 0 ? 0 : v); return; }
        if (an < 0 || !B[an].drin) return; const n = enge(sw + d[0] * .4, -32, 32), b = B[an]; if (n > sw && b.zug < 1) { b.zug = Math.min(1, b.zug + (n - sw) / 130); hin += n - sw; if (hin > 9) { hin = 0; Ton.raste(); } if (b.zug >= 1) { Ton.klick(); ruck(35); } } sw = n;
      },
      zeichne(c, dt, t, H) {
        const y0 = cy(), tr = p.last; kasten(c, 60, 0, 240, H, verlauf(c, 60, 0, 300, 0, '#8d999f', '#707d83')); kasten(c, 60, 0, 16, H, '#5d6b72'); kasten(c, 284, 0, 16, H, '#5d6b72');
        // neues Teil, mit der Schiefstellung dreifach überhöht
        const L = cx - breit / 2 * K, R = cx + breit / 2 * K, o = P / 2 * K + 34, gx = (dx) * 3; const pl = [[L + gx, y0 - o + yl * 3], [R + gx, y0 - o + yr * 3], [R + gx, y0 + o + yr * 3], [L + gx, y0 + o + yl * 3]]; flaeche(c, pl.map(([a, b]) => [a + 4, b + 5]), 'rgba(0,0,0,.3)'); flaeche(c, pl, tr ? F.mennige : F.zink); linie(c, [pl[0], pl[1]], tr ? F.mennigeH : '#e6eced', 5);
        if (tr) { flaeche(c, [[cx - 7 + gx, pl[0][1]], [cx + 7 + gx, pl[1][1]], [cx + 7 + gx, pl[2][1]], [cx - 7 + gx, pl[3][1]]], F.mennigeD); linie(c, [[cx + gx, y0 - o + (yl + yr) * 1.5], [cx, -5]], '#28333a', 3); } else { flaeche(c, [pl[3], pl[2], [pl[2][0], pl[2][1] + 18], [pl[3][0], pl[3][1] + 18]], '#84939a'); }
        [0, 1, 2, 3].forEach((i) => { const [x, y, a, b] = ort(i), r = M.loch * K * .62, q = B[i]; kreis(c, x + a, y + b, r + q.auf, '#e9eff0'); c.save(); c.beginPath(); c.arc(x + a, y + b, r - 1.5 + q.auf, 0, 7); c.clip(); kasten(c, x + a - 30, y + b - 30, 60, 60, '#71808a'); kreis(c, x, y, r + q.auf, '#0f1417'); c.restore(); if (q.drin) { c.save(); c.translate(x + a / 2, y + b / 2); if (i === an && modus === 'schrauben') kreis(c, 0, 0, 27, 'rgba(244,180,0,.4)'); kreis(c, 0, 0, 19, '#c3ced2'); c.rotate(q.zug * 5 + i); sechs(c, 14); c.fillStyle = q.zug >= 1 ? '#eef3f4' : '#a9b6bb'; c.fill(); c.strokeStyle = '#46545b'; c.lineWidth = 1.6; c.stroke(); kreis(c, 0, 0, 7, '#66757c'); c.restore(); } text(c, String(i + 1), x + (i % 2 ? 36 : -36), y, 14, tr ? '#f0d0c4' : '#26343d', 'center', 1); });
        if (modus === 'schrauben' && an >= 0 && B[an].drin) { const [x, y] = ort(an); c.save(); c.translate(x, y); c.rotate(sw / 57 + (an < 2 ? Math.PI : 0)); kasten(c, -5, 14, 10, 90, '#d5dee0', 5); kasten(c, -8, 74, 16, 50, '#c9512f', 6); c.beginPath(); c.arc(0, 0, 18, 0, 7); c.strokeStyle = '#d5dee0'; c.lineWidth = 6; c.stroke(); c.restore(); }
        // Wasserwaage
        const wy = H - 44, k = enge(kipp() / 60, -1, 1); kasten(c, 40, wy, 280, 32, F.gelb, 6); kasten(c, 130, wy + 6, 100, 20, '#cfe79a', 10); linie(c, [[164, wy + 6], [164, wy + 26]], '#3b4a1d', 1.6); linie(c, [[196, wy + 6], [196, wy + 26]], '#3b4a1d', 1.6); c.beginPath(); c.ellipse(180 - k * 38, wy + 16, 13, 7, 0, 0, 7); c.fillStyle = '#f4ffd9'; c.fill();
        if (an >= 0 && B[an].drin) text(c, `Schraube ${an + 1}: ${B[an].zug >= 1 ? 'fest' : B[an].zug > 0 ? 'noch lose' : 'gesteckt'}`, 180, 22, 15, '#fff', 'center', 1);
      },
    };
  };

  // ---------- Rohr ablängen: Maß ausrechnen, Anschlag stellen, sägen ----------
  SPIELE.saegen = (p, api) => {
    const soll = p.achse - p.d - 2 * p.luft; let mass = Math.round(soll / 100) * 100 + ri(-3, 3) * 10, ph = 'mass', tief = 0, an = false, druck = 0, haengt = 0, sperr = 0; const fw = funkenwerk();
    api.info(`Handlauf zwischen zwei Pfosten: Achsmaß ${p.achse} mm, Pfosten Rohr ${zahl(p.d)} mm, an jedem Ende ${p.luft} mm Luft für die Wurzel.`);
    const kn = () => api.knoepfe(ph === 'mass' ? [['−10', () => { mass -= 10; }], ['−1', () => { mass -= 1; }], ['+1', () => { mass += 1; }], ['+10', () => { mass += 10; }], ['Spannen', () => { ph = 'saege'; Ton.klong(); kn(); api.info('Säge herunterdrücken, aber nicht würgen.'); }, 'gelb']] : [['Sägen', 0, 'gelb', (a) => { an = a; }]]); kn();
    return {
      stand: () => ({ mass, soll, ph, druck, tief }), zug: (q, d) => { if (ph === 'mass') mass = Math.round(enge(mass + d[0] * .8, 200, 2400)); },
      zeichne(c, dt, t, H) {
        const y = H * .55; if (ph === 'saege') { sperr -= dt; druck = enge(druck + (an && sperr <= 0 ? .8 : -1.1) * dt, 0, 1); if (druck > .15 && sperr <= 0) { tief += dt * (druck > .3 && druck < .75 ? .36 : .12); Ton.rausch(1500 + druck * 1200, .045); fw.neu(212, y - 20 + tief * 40, 2, .7); } else Ton.rausch(0); if (druck > .92) { haengt++; sperr = .8; druck = 0; Ton.hieb(); ruck(80); api.info('Das Sägeblatt klemmt. Weniger Druck.'); } if (tief >= 1) { const ab = mass - soll, m = []; if (Math.abs(ab) > 1.6) m.push({ id: ab > 0 ? 'rohrlang' : 'rohrkurz', wert: `${mass} mm, nötig sind ${zahl(soll)} mm` }); return api.fertig({ werte: [['Rohr', `${mass} mm`]], m }); } }
        kasten(c, -900, y + 26, 2200, 24, '#3b474e'); for (let i = 0; i < 5; i++) kasten(c, 10 + i * 78, y + 50, 14, H, '#2b353b'); const l = -500 + (mass % 100) * .4; void l; kasten(c, -900, y - 26, 1112, 52, verlauf(c, 0, y - 26, 0, y + 26, '#dfe6e8', '#9aa8ae', '#6d7b82')); kasten(c, 214, y - 26, 120, 52, verlauf(c, 0, y - 26, 0, y + 26, '#dfe6e8', '#9aa8ae', '#6d7b82')); kasten(c, 210, y - 26, 4, tief * 52, '#141a1e');
        kasten(c, 24, y - 52, 40, 104, '#1f8a70', 5); text(c, 'Anschlag', 44, y - 66, 14, F.leise, 'center'); linie(c, [[64, y + 74], [212, y + 74]], F.gelb, 2); linie(c, [[64, y + 66], [64, y + 82]], F.gelb, 2); linie(c, [[212, y + 66], [212, y + 82]], F.gelb, 2); text(c, `${mass} mm`, 138, y + 98, 26, F.kreide, 'center', 1);
        const sy = y - 112 + tief * 52; c.save(); c.translate(212, sy); c.rotate(druck > .1 ? t * 22 : 0); c.beginPath(); for (let k = 0; k < 48; k++) { const r = k % 2 ? 80 : 86; c.lineTo(Math.cos(k * .1309) * r, Math.sin(k * .1309) * r); } c.closePath(); c.fillStyle = '#c3ced2'; c.fill(); kreis(c, 0, 0, 24, '#59676e'); linie(c, [[-50, 0], [-34, 0]], '#8c9aa1', 5); linie(c, [[50, 0], [34, 0]], '#8c9aa1', 5); c.restore(); kasten(c, 200, sy - 100, 92, 96, '#d3582f', 14); fw.mal(c, dt);
        if (ph === 'saege') { kasten(c, 14, 14, 26, H * .3, F.tafel, 6); kasten(c, 14, 14 + H * .3 * .25, 26, H * .3 * .45, 'rgba(92,194,138,.45)'); kasten(c, 10, 14 + H * .3 * (1 - druck) - 3, 34, 6, F.gelb, 3); text(c, 'Druck', 50, 24, 14, F.leise); }
      },
    };
  };

  // ---------- Klebeanker in Beton ----------
  SPIELE.duebel = (p, api) => {
    let tief = 0, bohrt = false, press = false, lose = .5, fest = 1, voll = 0, stange = 0, ph = 'bohren', luft = 0, buerste = 0, aus = 0, blas = 0;
    const kn = () => api.knoepfe(ph === 'bohren' ? [['Bohren', 0, 'hell', (a) => { bohrt = a; }], ['Loch fertig', () => { if (tief < 40) { api.info('Das ist noch kein Loch.'); return; } ph = 'putz'; Ton.rausch(0); kn(); api.info(`Loch gebohrt, ${zahl(tief, 0)} mm.`); }, 'gelb']] : ph === 'putz' ? [['Ausblasen', () => { luft = .6; blas++; aus = 24; lose *= .25; Ton.ton(3800, .35, 'sawtooth', .02, 0, 1800); }], ['Bürsten', () => { buerste = .8; const v = fest * .62; fest -= v; lose = Math.min(1.4, lose + v); for (let i = 0; i < 5; i++) Ton.ton(900 + i * 60, .04, 'sawtooth', .02, i * .07); }], ['Mörtel', () => { ph = 'moertel'; kn(); api.info('Die Düse steckt am Grund. Gedrückt halten zum Einpressen.'); }, 'gelb']] : ph === 'moertel' ? [['Einpressen', 0, 'hell', (a) => { press = a; }], ['Stange eindrehen', () => { ph = 'stange'; press = false; api.knoepfe([]); }, 'gelb']] : []);
    kn(); api.info(`Loch 18 mm, Setztiefe ${p.tief} mm. Bohren gedrückt halten.`);
    return {
      stand: () => ({ ph, tief, lose, fest, voll }),
      zeichne(c, dt, t, H) {
        if (ph === 'bohren' && bohrt) { tief = Math.min(185, tief + dt * 34); Ton.rausch(260, .08); } else if (ph === 'bohren') Ton.rausch(0); if (press && ph === 'moertel') { voll = Math.min(1.05, voll + dt * .32); Ton.rausch(200, .02); } else if (ph === 'moertel') Ton.rausch(0); luft -= dt; buerste -= dt;
        if (ph === 'stange') { stange = Math.min(1, stange + dt * .8); if (stange >= 1) { aus += dt; if (aus > 25) { const m = [], d = lose * .5 + fest; if (d > .32) m.push({ id: 'staub', wert: d > .8 ? 'Loch voller Bohrmehl' : 'noch Staub an der Wand' }); if (Math.abs(tief - p.tief) > 6) m.push({ id: 'duebtief', wert: `${zahl(tief, 0)} mm, Plan ${p.tief} mm` }); if (voll < .58) m.push({ id: 'moertelwenig', wert: `nur zu ${Math.round(voll * 100)} % gefüllt` }); return api.fertig({ werte: [['Bohrtiefe', `${zahl(tief, 0)} mm`]], m }); } } }
        if (ph !== 'stange') aus = 24; const x0 = 60, y = H * .5, K = 1.35, w = 30; kasten(c, x0, 0, 1200, H, '#a9aaa2'); for (let i = 0; i < 70; i++) kreis(c, x0 + 10 + (i * 71) % 300, (i * 97) % H, 3 + i % 6, i % 3 ? '#97988f' : '#bbbcb4'); kasten(c, x0 - 4, 0, 6, H, '#85867e');
        kasten(c, x0, y - w / 2 - 2, tief * K, w + 4, '#2c2f2f'); for (let i = 0; i < 60; i++) { const xx = x0 + ((i * 37) % 100) / 100 * tief * K; if (i / 60 < fest) { kreis(c, xx, y - w / 2 + 1, 2.4, '#d9d6c9'); kreis(c, xx + 6, y + w / 2 - 1, 2.4, '#d9d6c9'); } if (i / 60 < lose / 1.4) kreis(c, xx, y + w / 2 - 4 - (i % 4) * 2.4, 2.4, '#efece0'); }
        const len = tief * K, f = Math.min(len, len * Math.min(1, ph === 'stange' ? voll + stange * .42 : voll)); kasten(c, x0 + len - f, y - w / 2, f, w, '#7b5a3c'); if (ph === 'stange' && voll + stange * .42 > 1) { c.beginPath(); c.ellipse(x0, y, 9, 24 * stange, 0, 0, 7); c.fillStyle = '#7b5a3c'; c.fill(); }
        if (ph === 'bohren') { const bx = x0 + len; kasten(c, bx - 250, y - 8, 250, 16, '#9aa8ae'); for (let i = 0; i < 12; i++) linie(c, [[bx - 240 + i * 20 + (bohrt ? t * 90 % 20 : 0), y - 8], [bx - 230 + i * 20 + (bohrt ? t * 90 % 20 : 0), y + 8]], '#5f6e75', 3); kasten(c, bx - 6, y - 12, 8, 24, '#d5dee0'); for (let i = 1; i <= 7; i++) { const q = x0 + i * 25 * K; linie(c, [[q, y + 60], [q, y + 72]], '#33403a', 2); text(c, String(i * 25), q, y + 86, 14, '#26343d', 'center'); } linie(c, [[x0, y + 60], [x0 + 175 * K, y + 60]], '#33403a', 2); flaeche(c, [[bx, y + 58], [bx - 6, y + 46], [bx + 6, y + 46]], F.rot); }
        if (luft > 0) for (let i = 0; i < 16; i++) kreis(c, x0 - (.6 - luft) * 90 - (i * 13) % 50, y + ((i * 29) % 50) - 25, 3, 'rgba(240,238,228,.7)'); if (buerste > 0) { const s = Math.abs(Math.sin(buerste * 9)); kasten(c, x0 - 80, y - 3, 80 + len * s, 6, '#9aa8ae'); for (let i = 0; i < 9; i++) linie(c, [[x0 + len * s - i * 7, y - w / 2], [x0 + len * s - i * 7, y + w / 2]], '#d9b64c', 2); }
        if (ph === 'moertel') { kasten(c, x0 - 90, y - 5, 90 + len - f, 10, '#dfe6e8'); kasten(c, -30, y - 24, 60, 48, F.rot, 8); } if (ph === 'stange') { const sx = x0 - 60 - (1 - stange) * len; kasten(c, sx, y - 10, len + 60, 20, F.zink); for (let i = 0; i < (len + 60) / 7; i++) linie(c, [[sx + i * 7, y - 10], [sx + i * 7 + 3, y + 10]], '#7f8f95', 1.5); }
      },
    };
  };

  // ---------- Alte Schrauben lösen ----------
  SPIELE.loesen = (p, api) => {
    const N = 6, B = Array.from({ length: N }, () => ({ z: 1, fest: false, oel: 0, ab: false })), f = [ri(0, 2), ri(3, 5)]; f.forEach((i) => { B[i].fest = true; }); let an = -1, sw = 0, hin = 0, zwang = 0; const ort = (i) => [118 + (i % 2) * 124, 80 + (Math.floor(i / 2) + .5) * ((api.H - 170) / 3)];
    api.info('Schraube antippen, Schlüssel hin und her ziehen.');
    api.knoepfe([['Rostlöser', () => { if (an < 0) return; B[an].oel = Math.max(B[an].oel, .01); Ton.ton(4200, .2, 'sawtooth', .01, 0, 2400); api.info('Er kriecht ein. Das dauert ein paar Sekunden.'); }], ['Träger absetzen', () => { const r = B.filter((b) => b.z > 0 && !b.ab).length; if (r) { api.info(r === 1 ? 'Eine Schraube hält noch.' : `${r} Schrauben halten noch.`); Ton.nein(); return; } const a = B.filter((b) => b.ab).length; api.fertig({ werte: [['Schrauben gelöst', `${N - a} von ${N}`]], m: a ? [{ id: 'abgerissen', wert: a === 1 ? 'eine Schraube' : `${a} Schrauben` }] : [], std: a }); }, 'gelb']]);
    return {
      stand: () => ({ B, ort: B.map((_, i) => ort(i)) }), ab: (q) => { B.forEach((b, i) => { const o = ort(i); if (Math.hypot(q[0] - o[0], q[1] - o[1]) < 32 && i !== an) { an = i; sw = 0; zwang = 0; Ton.raste(); } }); }, auf: () => { sw *= .5; },
      zug: (q, d) => { if (an < 0) return; const b = B[an], n = enge(sw + d[0] * .4, -32, 32); if (b.z <= 0 || b.ab) return; if (n < sw) { const w = sw - n; hin += w; if (hin > 9) { hin = 0; Ton.raste(); } if (b.fest && b.oel < 1) { zwang += w; if (zwang > 60 && zwang < 90) api.info('Die sitzt fest, sie dreht sich keinen Grad.'); if (zwang > 330) { b.ab = true; Ton.hieb(); ruck(90); api.info('Abgerissen. Der Rest muss ausgebohrt werden, eine Stunde extra.'); } } else { b.z = Math.max(0, b.z - w / 130); if (b.z <= 0) { Ton.klong(); ruck(25); } } } sw = n; },
      zeichne(c, dt, t, H) {
        kasten(c, 50, 30, 260, H - 60, verlauf(c, 50, 0, 310, 0, '#7f8c88', '#66736f'), 4); kasten(c, 172, 30, 16, H - 60, 'rgba(0,0,0,.25)');
        B.forEach((b, i) => { if (b.oel) b.oel = Math.min(1, b.oel + dt / 5); const [x, y] = ort(i); if (i === an) kreis(c, x, y, 30, 'rgba(244,180,0,.4)'); if (b.z <= 0) { kreis(c, x, y, 12, '#0f1417'); return; } kreis(c, x, y, 21, b.fest ? '#8c5a38' : '#a9b3b1'); if (b.ab) { kreis(c, x, y, 9, '#d5dde0'); return; } c.save(); c.translate(x, y); c.rotate(-(1 - b.z) * 7 + i); sechs(c, 14); c.fillStyle = b.fest ? '#a8683c' : '#cfd8d8'; c.fill(); c.strokeStyle = '#46352b'; c.lineWidth = 1.6; c.stroke(); kreis(c, 0, 0, 7, b.fest ? '#704326' : '#75827f'); c.restore(); if (b.oel) { c.globalAlpha = .5; kreis(c, x, y, 8 + b.oel * 14, '#3c4a33'); c.globalAlpha = 1; } });
        if (an >= 0 && B[an].z > 0 && !B[an].ab) { const [x, y] = ort(an); c.save(); c.translate(x, y); c.rotate(sw / 57 + (an > 3 ? Math.PI : 0)); kasten(c, -5, 14, 10, 110, '#d5dee0', 5); kasten(c, -8, 90, 16, 50, '#c9512f', 6); c.beginPath(); c.arc(0, 0, 18, 0, 7); c.strokeStyle = '#d5dee0'; c.lineWidth = 6; c.stroke(); c.restore(); }
      },
    };
  };
})();
