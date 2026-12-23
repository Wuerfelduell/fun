/* Handgriffe mit Band, Messlatte und Tapete, dazu die Proben an der Wand. */
(() => {
  const { SPIELE, Ton, enge, rnd, ruck, zeichen: { F, text, kasten, linie, kreis, flaeche, libelle } } = Hand;
  const { B, H: WH, N } = Wand, { X, Y, K } = Szene, U = Y + WH * K, HOCH = 34, { zelle } = Werk, css = Farbe.css;

  /** Kante in kurze Stücke teilen */
  function stuecke(p) { const l = []; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [d, e] = p[i + 1], n = Math.max(1, Math.round(Math.hypot(d - a, e - b) / 4)); for (let k = 0; k < n; k++) l.push([X + (a + (d - a) * (k + 0.5) / n) * K, Y + (b + (e - b) * (k + 0.5) / n) * K, Math.atan2(e - b, d - a)]); } return l; }

  /** Abkleben und Boden schützen. p: { szene, w, band, boden } → { band, boden } */
  SPIELE.abkleben = (p, api) => {
    const kt = Szene.kanten(p.szene).map((e) => ({ ...e, s: stuecke(e.p).map((q) => ({ q, da: p.band && e.id in p.band ? 1 : 0, fest: p.band && e.id in p.band ? p.band[e.id] : 0, zug: 0 })) }));
    let da = null, zug = 0, boden = p.boden ? 1 : 0, bz = false, tk = 0;
    api.info('Band der Kante entlangziehen. Ein zweiter Zug drückt es an. Unten über den Boden wischen rollt das Vlies aus.');
    const schluss = () => {
      const band = {};
      kt.forEach((e) => { const n = e.s.length, d = e.s.filter((q) => q.da).length / n; if (d > 0.5) band[e.id] = e.s.reduce((a, q) => a + q.da * q.fest, 0) / n; });
      api.fertig({ band, boden: boden >= 0.95 });
    };
    api.knoepfe([['Fertig', schluss, 'blau']]);
    return {
      schluss, kt, get boden() { return boden; },
      ab: (q) => { zug++; bz = q[1] > U + 34; da = q; },
      zug: (q, d) => {
        da = q;
        if (bz) { boden = Math.min(1, boden + Math.abs(d[0]) / 330); return; }
        const x = q[0], y = q[1] - (q[1] > 60 ? HOCH : 0);
        kt.forEach((e) => e.s.forEach((s) => { const r = Math.hypot(s.q[0] - x, s.q[1] - y); if (r > 13) return; if (!s.da) { s.da = 1; s.zug = zug; if ((tk = (tk + 1) % 5) === 0) Ton.raste(); } else if (s.zug !== zug) s.fest = Math.min(1, s.fest + (r < 9 ? 0.5 : 0.25)); }));
      },
      auf: () => { da = null; },
      zeichne: (c, dt, t, H) => {
        Szene.rahmen(c, p.szene, H, {});
        c.save(); c.beginPath(); c.rect(0, U + 10, 360 * boden, H); c.clip(); Szene.rahmen(c, p.szene, H, { boden: true }); c.restore();
        if (boden > 0 && boden < 1) kasten(c, 360 * boden - 7, U + 10, 14, H - U, '#aab2bf', 5);
        Wand.mal(c, p.w, X, Y, B * K, WH * K); Szene.masken(c, p.szene);
        kt.forEach((e) => { const re = e.id[0] === 'm' ? Szene.SZENE[p.szene].m[+e.id[1]] : null; e.s.forEach((s) => { if (!s.da) return; c.save(); c.translate(s.q[0], s.q[1]); c.rotate(s.q[2]); const o = e.id === 'decke' ? -9 : e.id === 'leiste' ? 0 : s.q[2] === Math.PI || Math.abs(s.q[2] - Math.PI) < 0.1 ? 0 : 0; kasten(c, -5, o, 10, 9, s.fest > 0.7 ? F.kreppD : F.krepp); if (s.fest <= 0.7) kasten(c, -5, o + 2, 10, 2, 'rgba(255,255,255,.4)'); c.restore(); }); });
        if (da && !bz) { const y = da[1] - (da[1] > 60 ? HOCH : 0); c.lineWidth = 7; c.strokeStyle = F.krepp; c.beginPath(); c.arc(da[0], y - 2, 13, 0, 7); c.stroke(); kreis(c, da[0], y - 2, 8, '#f3e7c8'); }
        text(c, boden >= 0.95 ? 'Boden abgedeckt' : 'Boden', 180, H - 22, 15, boden > 0.6 ? '#26324f' : '#fff', 'center', 1);
      },
    };
  };

  /** Band abziehen. p: { szene, w, band, zonen, trocken: 0 bis 1 } → { riss: Anteil } */
  SPIELE.bandab = (p, api) => {
    const l = Szene.kanten(p.szene).filter((e) => p.band && e.id in p.band).map((e) => ({ s: stuecke(e.p), id: e.id }));
    (p.zonen || []).forEach((z) => [[z.y0, z.k0], [z.y1, z.k1]].forEach(([y, k]) => l.push({ s: stuecke([[0, y], [B, y + k * B]]) })));
    l.forEach((e) => { e.n = 0; e.riss = []; });
    let ein = null, da = null, schnell = 0, hin = false;
    api.info(p.trocken > 0.6 ? 'Band an einem Ende packen und flach zurückziehen. Die Farbe darauf ist schon hart.' : 'Band an einem Ende packen und flach zurückziehen, nicht zu hastig.');
    const alle = () => l.every((e) => e.n >= e.s.length);
    const schluss = () => { let r = 0, n = 0; l.forEach((e) => { n += e.s.length; r += e.riss.length; }); api.fertig({ riss: n ? r / n : 0, offen: l.filter((e) => e.n < e.s.length).length }); };
    api.knoepfe([['Fertig', schluss, 'blau']]);
    return {
      schluss, l,
      ab: (q) => { da = q; ein = null; let b = 34; l.forEach((e) => { if (e.n >= e.s.length) return; [e.n, e.n ? -1 : e.s.length - 1].forEach((i, j) => { if (i < 0) return; const r = Math.hypot(e.s[i][0] - q[0], e.s[i][1] - q[1]); if (r < b) { b = r; ein = e; hin = j === 1; } }); }); if (ein && hin) { ein.s.reverse(); ein.gedreht = !ein.gedreht; } },
      zug: (q, d) => {
        da = q;
        if (!ein || ein.n >= ein.s.length) return;
        const w = Math.hypot(...d), s = ein.s[ein.n], v = [q[0] - s[0], q[1] - s[1]], nx = ein.s[Math.min(ein.s.length - 1, ein.n + 1)], r = [nx[0] - s[0], nx[1] - s[1]], lv = Math.hypot(...v) || 1, lr = Math.hypot(...r) || 1;
        schnell = schnell * 0.85 + w * 0.15;
        ein.weg = (ein.weg || 0) + w;
        while (ein.weg > 8 && ein.n < ein.s.length) {
          ein.weg -= 8;
          const cos = (v[0] * r[0] + v[1] * r[1]) / lv / lr, risiko = (schnell > 10 ? 0.5 : 0) + (cos > 0.75 && lv > 40 ? 0.25 : 0) + (p.trocken > 0.6 ? 0.22 + (schnell > 5 ? 0.3 : 0) : 0);
          if (Math.random() < risiko) { ein.riss.push(ein.s[ein.n]); ruck(20); }
          ein.n++;
          if (ein.n % 6 === 0) Ton.raste();
        }
        if (ein.n >= ein.s.length) { Ton.ratsch(); ein = null; if (alle()) setTimeout(schluss, 350); }
      },
      auf: () => { da = null; ein = null; },
      zeichne: (c, dt, t, H) => {
        Szene.rahmen(c, p.szene, H, { boden: p.boden }); Wand.mal(c, p.w, X, Y, B * K, WH * K); Szene.masken(c, p.szene);
        l.forEach((e) => {
          e.riss.forEach((q) => { c.save(); c.translate(q[0], q[1]); c.rotate(q[0] % 3); kasten(c, -4, -3, 8, 5, '#efece4'); c.restore(); });
          const r = e.s.slice(e.n).map((q) => [q[0], q[1] + (e.id === 'decke' ? -5 : e.id === 'leiste' ? 5 : 0)]);
          if (r.length > 1) { linie(c, r, F.krepp, 9); linie(c, r, 'rgba(255,255,255,.2)', 2); }
          if (r.length && !e.n) { kreis(c, r[0][0], r[0][1], 7, F.gelb); kreis(c, r[r.length - 1][0], r[r.length - 1][1], 7, F.gelb); }
          if (r.length && e.n) kreis(c, r[0][0], r[0][1], 7, F.gelb);
          if (e === ein && da && r.length) { c.strokeStyle = '#8fc0f5'; c.lineWidth = 9; c.beginPath(); c.moveTo(...r[0]); c.quadraticCurveTo((r[0][0] + da[0]) / 2, (r[0][1] + da[1]) / 2 + 16, da[0], da[1]); c.stroke(); }
        });
      },
    };
  };

  /** Streifen anlegen: Linie in Waage auf Höhe bringen, dann Band kleben und andrücken. p: { szene, w, soll: [[unten cm, oben cm]], laser } → { zonen: [{ y0,k0,y1,k1,druck }] } */
  SPIELE.linien = (p, api) => {
    const soll = p.soll.flatMap(([u, o]) => [o, u]), fertig = [];
    let li = null, da = null, kleb = null, zug = 0;
    const cm = (y) => (WH - y) * 2;
    const neu = () => { const k = p.laser ? 0 : rnd(3, 7) * (Math.random() < 0.5 ? -1 : 1); li = { l: rnd(30, 110), r: 0 }; li.r = li.l + k; kleb = null; api.info(`Linie ${fertig.length + 1} von ${soll.length}: ${soll[fertig.length]} cm über dem Boden. Links und rechts ziehen, dann kleben.`); knopf(); };
    const knopf = () => api.knoepfe(kleb ? [['Linie neu', neu, 'hell'], [fertig.length + 1 < soll.length ? 'Nächste Linie' : 'Fertig', weiter, 'blau']] : [['Hier kleben', () => { kleb = stuecke([[0, li.l], [B, li.r]]).map((q) => ({ q, da: 0, fest: 0, zug: 0 })); api.info('Band der Linie entlangziehen, mit einem zweiten Zug andrücken.'); knopf(); Ton.klick(); }, 'blau']]);
    function weiter() { const n = kleb.length; fertig.push({ y: li.l, k: (li.r - li.l) / B, druck: kleb.reduce((a, s) => a + s.da * s.fest, 0) / n }); if (fertig.length < soll.length) neu(); else schluss(); }
    function schluss() {
      while (fertig.length < soll.length) fertig.push({ y: WH - soll[fertig.length] / 2, k: 0, druck: 0 });
      const zonen = []; for (let i = 0; i < fertig.length; i += 2) { const [a, b] = fertig[i].y < fertig[i + 1].y ? [fertig[i], fertig[i + 1]] : [fertig[i + 1], fertig[i]]; zonen.push({ y0: a.y, k0: a.k, y1: b.y, k1: b.k, druck: (a.druck + b.druck) / 2 }); }
      const hoehe = Math.max(...fertig.map((f, i) => Math.abs(cm(f.y + f.k * B / 2) - soll[i])));
      api.fertig({ zonen, hoehe });
    }
    neu();
    return {
      schluss, weiter: () => weiter(), get li() { return li; }, get kleb() { return kleb; }, soll, get nr() { return fertig.length; },
      ab: (q) => { zug++; da = q; },
      zug: (q, d) => {
        da = q;
        if (kleb) { const y = q[1] - HOCH; kleb.forEach((s) => { if (Math.hypot(s.q[0] - q[0], s.q[1] - y) > 15) return; if (!s.da) { s.da = 1; s.zug = zug; } else if (s.zug !== zug) s.fest = Math.min(1, s.fest + 0.5); }); return; }
        const v = d[1] / K * 0.5, t = enge((q[0] - 60) / 240, 0, 1); li.l = enge(li.l + v * 2 * Math.min(1, (1 - t) * 1.5) * (p.laser ? 0.67 : 1), 6, WH - 6); li.r = p.laser ? li.l : enge(li.r + v * 2 * Math.min(1, t * 1.5), 6, WH - 6);
      },
      auf: () => { da = null; },
      zeichne: (c, dt, t, H) => {
        Szene.rahmen(c, p.szene, H, { boden: p.boden }); Wand.mal(c, p.w, X, Y, B * K, WH * K); Szene.masken(c, p.szene);
        kasten(c, X + 2, Y, 20, WH * K, F.gelb); for (let i = 0; i <= 30; i++) { linie(c, [[X + 2, U - i * 10], [X + (i % 5 ? 8 : 14), U - i * 10]], '#26324f', i % 5 ? 0.8 : 1.4); if (i % 5 === 0 && i) text(c, i * 10, X + 22, U - i * 10 + (i === 30 ? 7 : 0), 11, '#26324f', 'right', 1); }
        fertig.forEach((f) => linie(c, [[X, Y + f.y * K], [X + B * K, Y + (f.y + f.k * B) * K]], F.krepp, 9));
        const p0 = [X, Y + li.l * K], p1 = [X + B * K, Y + li.r * K];
        linie(c, [p0, p1], 'rgba(232,20,40,.25)', 5); linie(c, [p0, p1], '#f01e3c', 1.6);
        if (kleb) kleb.forEach((s) => { if (s.da) { c.save(); c.translate(s.q[0], s.q[1]); c.rotate(s.q[2]); kasten(c, -5, -4.5, 10, 9, s.fest > 0.7 ? F.kreppD : F.krepp); if (s.fest <= 0.7) kasten(c, -5, -2, 10, 2, 'rgba(255,255,255,.4)'); c.restore(); } });
        const m = (li.l + li.r) / 2; libelle(c, 180, U + 34, 150, (li.l - li.r) * 2, 14);
        text(c, `${Math.round(cm(m))} cm`, 300, U + 34, 18, '#fff', 'center', 1);
        if (kleb && da) { c.lineWidth = 7; c.strokeStyle = F.krepp; c.beginPath(); c.arc(da[0], da[1] - HOCH, 13, 0, 7); c.stroke(); kreis(c, da[0], da[1] - HOCH, 8, '#f3e7c8'); }
      },
    };
  };

  /** Alte Tapete ablösen. p: { szene, w, muster } → { rest: Anteil } */
  SPIELE.abloesen = (p, api) => {
    const BZ = 5, b = B * K / BZ, bahn = Array.from({ length: BZ }, () => ({ nass: p.dampf ? 0.9 : 0, ab: 0 })), rest = [];
    let art = 'nass', da = null, g = -1, schnell = 0;
    const m = Szene.SZENE[p.szene].maske;
    const knoepfe = () => api.knoepfe([['nass', 'Einweichen'], ['zieh', 'Abziehen'], ['kratz', 'Spachtel']].map(([a, n]) => [n, () => { art = a; knoepfe(); }, art === a ? 'an' : 'hell']).concat([['Fertig', schluss, 'blau']]));
    function schluss() { api.fertig({ rest: (bahn.reduce((a, q) => a + 1 - q.ab, 0) / BZ) * 0.9 + Math.min(0.4, rest.length / 60) }); }
    api.info('Tapete einweichen, dann jede Bahn von unten nach oben abziehen. Reste mit dem Spachtel.');
    knoepfe();
    const wo = (x) => enge(Math.floor((x - X) / b), 0, BZ - 1);
    return {
      schluss, bahn, rest, art: (a) => { art = a; knoepfe(); },
      ab: (q) => { da = q; g = -1; if (art === 'zieh') { const i = wo(q[0]), y = U - bahn[i].ab * WH * K; if (Math.abs(q[1] - y) < 50 || (!bahn[i].ab && q[1] > U - 60)) g = i; } },
      zug: (q, d) => {
        da = q; const w = Math.hypot(...d), i = wo(q[0]);
        if (art === 'nass') { bahn[i].nass = Math.min(1, bahn[i].nass + w / 620); } else if (art === 'zieh' && g >= 0 && d[1] < 0) {
          const z = bahn[g]; if (z.ab >= 1) return; schnell = schnell * 0.85 + w * 0.15; z.ab = Math.min(1, z.ab - d[1] / (WH * K));
          if (Math.random() < 0.02 + (1 - z.nass) * 0.35 + (schnell > 9 ? 0.25 : 0)) { const x = X + g * b + rnd(6, b - 6), y = U - z.ab * WH * K, ce = Math.floor((y - Y) / K) * B + Math.floor((x - X) / K); if (y > Y + 6 && !m[ce]) { rest.push({ x, y, r: rnd(6, 14), hp: 1, w: rnd(0, 6), o: [rnd(0.6, 1), rnd(0.6, 1), rnd(0.6, 1), rnd(0.6, 1), rnd(0.6, 1), rnd(0.6, 1)] }); Ton.ratsch(); } }
          if (z.ab >= 1) Ton.dumpf();
        } else if (art === 'kratz') for (let k = rest.length - 1; k >= 0; k--) { const r = rest[k]; if (Math.hypot(r.x - q[0], r.y - q[1] + HOCH) < 22) { r.hp -= w / 46; if (r.hp <= 0) { rest.splice(k, 1); Ton.raste(); } } }
      },
      auf: () => { da = null; g = -1; },
      zeichne: (c, dt, t, H) => {
        Szene.rahmen(c, p.szene, H, { boden: p.boden }); Wand.mal(c, p.w, X, Y, B * K, WH * K);
        const kcm = K / 2;
        rest.forEach((r) => { c.save(); c.beginPath(); r.o.forEach((o, i) => c[i ? 'lineTo' : 'moveTo'](r.x + Math.cos(i * 1.05 + r.w) * r.r * o, r.y + Math.sin(i * 1.05 + r.w) * r.r * o)); c.closePath(); c.fillStyle = '#eadfc4'; c.fill(); c.clip(); c.globalAlpha = 0.6 * r.hp; c.translate(X, Y); Muster.bahn(c, p.muster, 0, 300, kcm); c.translate(212 * kcm, 0); Muster.bahn(c, p.muster, 0, 300, kcm, 60); c.restore(); });
        bahn.forEach((z, i) => {
          const h = WH * K * (1 - z.ab); if (h < 1) return; c.save(); c.beginPath(); c.rect(X + i * b, Y, b, h); c.clip();
          for (let k = 0; k < 4; k++) { c.save(); c.translate(X + k * 106 * kcm, Y); Muster.bahn(c, p.muster, 0, 300, kcm); c.restore(); }
          kasten(c, X + i * b, Y, b, h, `rgba(30,40,70,${z.nass * 0.3})`); if (z.nass > 0.6) for (let k = 0; k < 5; k++) kasten(c, X + i * b + (k * 17 + i * 7) % b, Y + ((k * 71 + t * 26) % Math.max(20, h)), 1.6, 9, 'rgba(255,255,255,.4)');
          c.restore(); linie(c, [[X + i * b, Y], [X + i * b, Y + h]], 'rgba(20,20,40,.25)', 1);
          if (z.ab > 0) { flaeche(c, [[X + i * b, Y + h], [X + (i + 1) * b, Y + h], [X + (i + 1) * b - 6, Y + h + 22], [X + i * b + 5, Y + h + 26]], '#efe6d2'); kasten(c, X + i * b, Y + h, b, 4, 'rgba(38,50,79,.25)'); }
        });
        Szene.masken(c, p.szene);
        if (da) { const q = [da[0], da[1] - HOCH]; if (art === 'nass') { kasten(c, da[0] - 24, q[1] - 12, 48, 24, '#ffd34d', 7); } else if (art === 'kratz') { flaeche(c, [[q[0] - 20, q[1] + 4], [q[0] + 20, q[1] + 4], [q[0] + 7, q[1] + 26], [q[0] - 7, q[1] + 26]], F.metall); kasten(c, q[0] - 6, q[1] + 24, 12, 28, F.rot, 4); } }
      },
    };
  };

  /** Bahnen zuschneiden. p: { muster, anzahl, rollen } → { stuecke: [{ lang, phase }], rollen } Maße in cm */
  SPIELE.zuschnitt = (p, api) => {
    const T = Muster.TAPETE[p.muster], R = 1005, st = [];
    let pos = 0, rollen = 1, sch = 200, da = null;
    const knoepfe = () => api.knoepfe([['Neue Rolle', () => { rollen++; pos = 0; sag(); }, 'hell'], ['Schneiden', schnitt, 'gelb'], ['Fertig', schluss, 'blau']]);
    const sag = () => api.info(`Bahn ${Math.min(st.length + 1, p.anzahl)} von ${p.anzahl}. Raumhöhe 300 cm, Rapport ${T.r ? `${T.r} cm, ${T.ansatz}` : 'keiner, ansatzfrei'}. Rolle 10,05 m. Schere verschieben.`);
    function schnitt() { if (st.length >= p.anzahl) return; const l = Math.min(sch, R - pos); if (l < 20) { Ton.nein(); return; } st.push({ lang: l, phase: pos }); pos += l; Ton.ratsch(); sag(); }
    function schluss() { api.fertig({ stuecke: st, rollen }); }
    sag(); knoepfe();
    const k = 0.9;
    return {
      schluss, schnitt, st, get sch() { return sch; }, get rest() { return R - pos; }, neu: () => { rollen++; pos = 0; sag(); },
      ab: (q) => { da = q; if (q[1] < 210) sch = enge((q[0] - 14) / k, 20, 370); }, zug: (q, d) => { sch = enge(sch + d[0] / k, 20, 370); },
      auf: () => { da = null; },
      zeichne: (c, dt, t, H) => {
        kasten(c, -200, 0, 760, H, '#c99a66'); for (let i = 0; i < 8; i++) kasten(c, -200, i * 70, 760, 1.5, 'rgba(90,50,20,.18)');
        kasten(c, 0, 24, 360, 30, F.gelb); for (let i = 0; i <= 38; i++) { linie(c, [[14 + i * 10 * k, 54], [14 + i * 10 * k, i % 5 ? 47 : 40]], '#26324f', 1); if (i % 5 === 0) text(c, i * 10, 14 + i * 10 * k + (i ? 0 : 3), 33, 12, '#26324f', 'center', 1); }
        const rest = R - pos;
        c.save(); c.beginPath(); c.rect(14, 58, Math.min(rest, 390) * k, 106 * k); c.clip(); c.translate(14, 58 + 106 * k); c.rotate(-Math.PI / 2); Muster.bahn(c, p.muster, pos, Math.min(rest, 400), k); c.restore();
        if (rest < 385) { kasten(c, 14 + rest * k, 58, 3, 106 * k, '#fff'); text(c, 'Rolle aus', Math.min(300, 24 + rest * k), 110, 14, '#26324f', 'left', 1); }
        text(c, 'oben', 20, 170, 13, '#26324f', 'left', 1);
        const x = 14 + sch * k; linie(c, [[x, 20], [x, 188]], '#f01e3c', 2, [6, 4]); kreis(c, x - 8, 204, 9, F.rot); kreis(c, x + 8, 204, 9, F.rot); kreis(c, x - 8, 204, 5, '#c99a66'); kreis(c, x + 8, 204, 5, '#c99a66'); linie(c, [[x - 4, 197], [x + 5, 176]], F.metall, 4); linie(c, [[x + 4, 197], [x - 5, 176]], F.metall, 4);
        kasten(c, x - 27, 220, 54, 24, '#26324f', 6); text(c, `${Math.round(sch)} cm`, x, 232.5, 14, '#fff', 'center', 1);
        text(c, `Rolle ${rollen}, noch ${Math.max(0, Math.round(rest))} cm`, 14, 262, 15, '#26324f', 'left', 1);
        const h = H - 288, kk = h / 390; st.forEach((s, i) => { c.save(); c.translate(14 + i * 84, 276); c.beginPath(); c.rect(0, 0, 76, s.lang * kk); c.clip(); Muster.bahn(c, p.muster, s.phase, s.lang, kk); c.restore(); kasten(c, 14 + i * 84 + 30, 280, 46, 18, '#fff', 3); text(c, Math.round(s.lang), 14 + i * 84 + 53, 289.5, 12.5, '#26324f', 'center', 1); });
      },
    };
  };

  /** Alle Bahnen an der Wand zeichnen. b: [{ xo, xu, y, lang, phase, blasen }] x in Zellen, y und lang in cm. */
  function malBahnen(c, id, l, x, y, k) {
    const kc = k / 2;
    c.save(); c.beginPath(); c.rect(x, y, B * k, WH * k); c.clip();
    l.forEach((b) => {
      c.save(); c.transform(1, 0, (b.xu - b.xo) / WH, 1, x + b.xo * k, y); const sicht = Math.min(300, b.lang - b.y);
      if (sicht > 0) { c.translate(0, Math.max(0, -b.y) * kc); Muster.bahn(c, id, b.phase + Math.max(0, b.y), sicht + Math.min(0, b.y), kc); kasten(c, 0, 0, 0.7, sicht * kc, 'rgba(20,20,40,.25)'); }
      (b.blasen || []).forEach((q) => { const r = q.r * k; c.save(); c.translate(q.x * k, q.y * k); c.scale(1, 0.8); kreis(c, r * 0.12, r * 0.2, r, 'rgba(20,20,50,.3)'); kreis(c, 0, 0, r, 'rgba(255,255,255,.26)'); kreis(c, -r * 0.35, -r * 0.35, r * 0.28, 'rgba(255,255,255,.5)'); c.restore(); });
      c.restore();
    });
    c.restore();
  }
  Muster.bahnen = malBahnen;
  /** Wie viel cm das Muster einer Bahn gegen die vorige verschoben ist. */
  Muster.versatz = (id, a, b) => { const T = Muster.TAPETE[id]; if (!T.r) return 0; let d = (b.phase + b.y - a.phase - a.y + (T.versetzt ? T.r / 2 : 0)) % T.r; if (d < 0) d += T.r; return Math.min(d, T.r - d); };

  /** Tapezieren: Bahn ausrichten, dann Luft ausstreichen. p: { szene, w, muster, stuecke, schlecht: 0 bis 1 (Kleister) } → { bahnen } */
  SPIELE.tapezieren = (p, api) => {
    const fertig = [], n = p.stuecke.length;
    let b = null, da = null, druck = false;
    const neu = () => { const i = fertig.length, s = p.stuecke[i], x = i ? (fertig[i - 1].xo + fertig[i - 1].xu) / 2 + 53 : 0; b = { ...s, xo: x + rnd(3, 7), xu: x + rnd(-6, 6), y: enge(rnd(-6, 12), -10, 20), blasen: [] }; druck = false; api.info(`Bahn ${i + 1} von ${n}. Oben und unten seitlich schieben, in der Mitte auf und ab. ${i ? 'Stoß an Stoß.' : 'Am roten Lot ausrichten.'}`); knoepfe(); };
    const knoepfe = () => api.knoepfe(druck ? [[fertig.length + 1 < n ? 'Nächste Bahn' : 'Fertig', weiter, 'blau']] : [['Andrücken', drueck, 'blau']]);
    function drueck() { druck = true; const z = 5 + Math.round(p.schlecht * 7); for (let i = 0; i < z; i++) b.blasen.push({ x: rnd(8, 45), y: rnd(12, WH - 14), r: rnd(3, 5.5) }); api.info('Mit der Bürste von der Mitte nach außen streichen, bis die Luft draußen ist.'); knoepfe(); Ton.dumpf(); }
    function weiter() { fertig.push(b); b = null; if (fertig.length < n) neu(); else api.fertig({ bahnen: fertig }); }
    const schluss = () => { if (b) { fertig.push(b); b = null; } api.fertig({ bahnen: fertig }); };
    if (n) neu();
    return {
      schluss, drueck, weiter: () => weiter(), get b() { return b; }, fertig, get druck() { return druck; },
      ab: (q) => { da = q; },
      zug: (q, d) => {
        da = q; if (!b) return;
        const [x, y] = zelle(q[0], q[1]);
        if (!druck) {
          const oben = enge(1.5 - y / WH * 3, 0, 1), unten = enge(y / WH * 3 - 1.5, 0, 1), dx = d[0] / K * 0.5;
          if (Math.abs(d[0]) >= Math.abs(d[1])) { const mi = oben + unten < 0.4 ? 1 : 0; b.xo += dx * (mi || oben); b.xu += dx * (mi || unten); } else b.y = enge(b.y - d[1] / K * 2 * 0.55, -30, 90);
          return;
        }
        const yy = y - HOCH / K;
        for (let i = b.blasen.length - 1; i >= 0; i--) { const s = b.blasen[i], sx = s.x + b.xo + (b.xu - b.xo) * s.y / WH; if (Math.abs(sx - x) < 11 + s.r && Math.abs(s.y - yy) < 4 + s.r) { s.x += d[0] / K * 1.05; s.y += d[1] / K * 1.05; if (Math.random() < 0.06) s.r *= 0.93; if (s.x < -1 || s.x > 54 || s.y < 0 || s.y > WH || sx > B) { b.blasen.splice(i, 1); Ton.schmatz(); } } }
      },
      auf: () => { da = null; if (!b || druck) return; const i = fertig.length, v = i ? fertig[i - 1] : null, so = v ? v.xo + 53 : 0, su = v ? v.xu + 53 : 0; let z = 0; if (Math.abs(b.xo - so) < 0.6) { if (b.xo !== so) z = 1; b.xo = so; } if (Math.abs(b.xu - su) < 0.6) { if (b.xu !== su) z = 1; b.xu = su; } if (z) Ton.klick(); },
      zeichne: (c, dt, t, H) => {
        Szene.rahmen(c, p.szene, H, { boden: p.boden }); Wand.mal(c, p.w, X, Y, B * K, WH * K);
        malBahnen(c, p.muster, b ? [...fertig, b] : fertig, X, Y, K); Szene.masken(c, p.szene);
        if (!fertig.length && !druck) { linie(c, [[X + 1, Y], [X + 1, U]], '#f01e3c', 2); }
        if (b && !druck) { const m = X + ((b.xo + b.xu) / 2 + 26) * K, xm = enge(m, 40, 320); [[Y + 40, '↔'], [Y + 150, '↕'], [Y + 262, '↔']].forEach(([y, z]) => { kreis(c, xm, y, 17, 'rgba(38,50,79,.78)'); text(c, z, xm, y + 1, 21, '#fff', 'center', 1); }); }
        const q = da && druck ? [da[0], da[1] - HOCH] : [310, H - 26];
        kasten(c, q[0] - 24, q[1] - 6, 48, 13, F.holz, 4); for (let i = 0; i < 16; i++) kasten(c, q[0] - 23 + i * 3, q[1] - 15, 1.8, 10, '#efe6cf');
      },
    };
  };

  /** Musterwalze. p: { szene, w, muster, farbe: [r,g,b] } → { spuren, luecken, schief } */
  SPIELE.walze = (p, api) => {
    const sp = [], n = 7, f = css(p.farbe);
    let last = 1, da = null, s = null;
    const zeig = () => api.info(`Bahn ${Math.min(n, sp.length + 1)} von ${n}. Oben ansetzen und in einem Zug hinunter. In die Wanne tippen lädt nach.`);
    const knoepfe = () => api.knoepfe([['Bahn weg', () => { sp.pop(); zeig(); }, 'hell'], ['Fertig', schluss, 'blau']]);
    function mess() { let sch = 0, lu = 0, z = 0, ph = 0; for (let i = 0; i < n; i++) { const a = sp[i]; if (!a) { lu += 30; continue; } a.p.forEach((q, j) => { if (!q || q[1] < 0.28) { lu++; return; } if (i && sp[i - 1].p[j]) { sch += Math.abs(q[0] - sp[i - 1].p[j][0] - 25); z++; } }); if (i) { const d = Math.abs(((a.phase - sp[i - 1].phase) % 30 + 45) % 30 - 15); ph = Math.max(ph, d); } } return { schief: z ? sch / z : 9, luecken: lu / (n * 30), phase: ph }; }
    function schluss() { api.fertig({ spuren: sp, ...mess() }); }
    zeig(); knoepfe();
    return {
      schluss, sp, get last() { return last; },
      ab: (q) => { da = q; if (q[1] > Werk.tief(api.H)) { last = 1; Ton.schmatz(); s = null; return; } const [x, y] = zelle(q[0], q[1] - HOCH); const alt = sp[sp.length - 1], luecke = alt && alt.p.findIndex((v) => !v); if (alt && luecke > 0 && Math.abs(y - luecke * 5) < 24 && Math.abs(x - alt.p[luecke - 1][0]) < 12) { s = alt; return; } if (sp.length >= n) return; s = { phase: Math.max(0, Math.round(y < 9 ? 0 : y)), p: new Array(30).fill(null) }; sp.push(s); },
      zug: (q, d) => { da = q; if (!s) return; const [x, y] = zelle(q[0], q[1] - HOCH), j = Math.floor(y / 5 + 0.5); for (let i = Math.max(0, j - 1); i <= Math.min(29, j); i++) if (!s.p[i] && (i === 0 || s.p[i - 1] || i * 5 >= s.phase - 4)) { s.p[i] = [Math.round(x * 10) / 10, Math.round(enge(last * 1.5, 0.05, 1) * 100) / 100]; last = Math.max(0, last - 0.016); if (i % 3 === 0) Ton.raste(); } },
      auf: () => { da = null; s = null; zeig(); },
      zeichne: (c, dt, t, H) => {
        Szene.rahmen(c, p.szene, H, { boden: p.boden }); Wand.mal(c, p.w, X, Y, B * K, WH * K);
        c.save(); c.beginPath(); c.rect(X, Y, B * K, WH * K); c.clip(); sp.forEach((q) => Muster.spur(c, p.muster, f, q, X, Y, K)); c.restore(); Szene.masken(c, p.szene); Szene.band(c, p.szene, p.band);
        Werk.wanne(c, H, f, 0.8); const q = da && da[1] < U + 24 ? [da[0], da[1] - HOCH] : [180, H - 54];
        c.save(); c.globalAlpha = 0.93; Werk.rolle(c, q[0], q[1], 50, last, f, q[1]); c.restore();
      },
    };
  };

  /** Proben an der Wand. p: { art, zustand } → { text } */
  const PROBE = {
    wisch: { info: 'Mit der flachen Hand ein paar Mal fest über die Wand reiben.', weg: 700 }, band: { info: 'Klebeband festreiben, dann noch einmal wischen und mit einem Ruck abreißen.', weg: 620 },
    wasser: { info: 'Mit dem nassen Quast einmal über die Wand streichen und zuschauen.', weg: 260 }, kratz: { info: 'Mit der Spachtelkante quer über die Wand kratzen.', weg: 300 }, feucht: { info: 'Messgerät an die Wand halten.', weg: 60 },
  };
  SPIELE.probe = (p, api) => {
    const Q = PROBE[p.art], z = p.zustand, sp = [];
    let weg = 0, da = null, fertig = 0, lauf = 0;
    api.info(Q.info);
    const schluss = () => api.fertig({ text: p.text });
    return {
      schluss, ab: (q) => { da = q; }, auf: () => {}, zug: (q, d) => { da = q; const w = Math.hypot(...d); weg += w; if (sp.length < 260) sp.push([q[0], q[1]]); if (weg > Q.weg && !fertig) { fertig = 1; Ton.klopf(); api.info(p.text); api.knoepfe([['Notiert', schluss, 'blau']]); } },
      zeichne: (c, dt, t, H) => {
        if (fertig) lauf += dt; const an = enge(weg / Q.weg, 0, 1);
        kasten(c, -200, 0, 760, H, css(p.farbe)); for (let i = 0; i < 260; i++) kasten(c, (i * 139) % 372 - 6, (i * 197) % H, 2.5, 1.4, i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.12)');
        if (p.art === 'wisch') { c.strokeStyle = z.kreidet > 0.3 ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.07)'; c.lineWidth = 60; c.lineCap = 'round'; c.beginPath(); sp.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.stroke(); const q = fertig ? [180, H * 0.5] : da || [180, H * 0.6]; hand(c, q[0], q[1], fertig ? 1.9 : 1.2, z.kreidet > 0.3 ? an : 0); }
        if (p.art === 'band') { const y = H * 0.4; if (!fertig) { kasten(c, 40, y - 24, 280 * Math.min(1, an * 1.6), 48, '#b9c1cc', 2); kasten(c, 40, y - 24, 280 * enge(an * 2 - 0.9, 0, 1), 48, '#98a3b2', 2); } else { kasten(c, 40, y - 24, 280, 48, 'rgba(0,0,0,.05)'); c.save(); c.translate(180, H * 0.68); c.rotate(-0.08); kasten(c, -140, -24, 280, 48, '#c3cad4', 3); if (z.haftet < 0.6) for (let i = 0; i < 26; i++) { const x = (i * 83) % 270 - 135, yy = (i * 29) % 40 - 20; c.save(); c.translate(x, yy); c.rotate(i); kasten(c, -8, -5, 13 + i % 8, 9, css(p.farbe)); c.restore(); } c.restore(); if (z.haftet < 0.6) for (let i = 0; i < 26; i++) { c.save(); c.translate((i * 83) % 270 + 45, y + (i * 29) % 40 - 20); c.rotate(i); kasten(c, -8, -5, 13 + i % 8, 9, '#c9bda6'); c.restore(); } } }
        if (p.art === 'wasser') { const s = z.saugt; sp.forEach((q, i) => { if (z.glatt) { if (i % 3 === 0) { kreis(c, q[0] + (i * 7) % 40 - 20, q[1] + (i * 13) % 40 - 20 + lauf * (i % 5) * 7, 4 + i % 4, 'rgba(255,255,255,.55)'); } } else kreis(c, q[0], q[1], 34, `rgba(20,25,50,${s > 0.6 ? 0.16 : 0.035 + Math.min(0.05, lauf * 0.02)})`); }); const q = da || [180, H * 0.7]; if (!fertig) { kasten(c, q[0] - 34, q[1], 68, 12, F.holz, 3); kasten(c, q[0] - 33, q[1] - 18, 66, 20, '#d6e4ec', 2); } }
        if (p.art === 'kratz') { linie(c, sp.length ? sp : [[0, 0]], z.haftet < 0.6 ? '#c9bda6' : 'rgba(255,255,255,.55)', z.haftet < 0.6 ? 13 : 3); if (z.haftet < 0.6) sp.forEach((q, i) => { if (i % 4 === 0) { c.save(); c.translate(q[0] + (i * 5) % 26 - 13, Math.min(H - 12, q[1] + 20 + lauf * 160)); c.rotate(i); kasten(c, -7, -4, 14, 8, css(p.farbe)); c.restore(); } }); const q = da || [180, H * 0.7]; if (!fertig) flaeche(c, [[q[0] - 22, q[1]], [q[0] + 22, q[1]], [q[0] + 9, q[1] + 34], [q[0] - 9, q[1] + 34]], F.metall); }
        if (p.art === 'feucht') { const q = [180, H * 0.5]; kasten(c, q[0] - 46, q[1] - 70, 92, 170, F.gelb, 12); kasten(c, q[0] - 36, q[1] - 54, 72, 46, '#cfe0c4', 4); text(c, fertig ? `${Hand.zahl(z.feucht, 1)} %` : '– – –', q[0], q[1] - 30, 25, '#26324f', 'center', 1); linie(c, [[q[0] - 14, q[1] - 70], [q[0] - 14, q[1] - 92]], '#26324f', 3); linie(c, [[q[0] + 14, q[1] - 70], [q[0] + 14, q[1] - 92]], '#26324f', 3); }
      },
    };
  };
  function hand(c, x, y, g, mehl) {
    c.save(); c.translate(x, y); c.scale(g, g);
    c.lineCap = 'round'; c.strokeStyle = F.haut; [[-17, -14, -21, -44, 12], [-6, -18, -7, -56, 12.5], [6, -18, 7, -53, 12.5], [17, -13, 20, -40, 11], [-20, 12, -40, -8, 13]].forEach(([a, b, d, e, w]) => { c.lineWidth = w; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); });
    kasten(c, -24, -22, 48, 52, F.haut, 18); kasten(c, -17, 22, 34, 50, '#5c7bd1', 6); kasten(c, -19, 26, 38, 8, '#4a66b5', 3);
    c.globalAlpha = mehl * 0.85; kasten(c, -20, -18, 40, 38, '#fbfaf5', 14); [[-21, -40], [-7, -50], [7, -47], [20, -35]].forEach(([a, b]) => { c.beginPath(); c.ellipse(a, b, 4.6, 10, 0, 0, 7); c.fillStyle = '#fbfaf5'; c.fill(); });
    c.restore();
  }
})();
