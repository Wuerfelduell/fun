/* Handgriffe Zuschnitt: Holz aussuchen, Bretter legen, anreißen, sägen, Tischkreissäge, hobeln, schärfen. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, misch, zahl } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, anzeige, staub } = Hand.zeichen;
  const { brett, ARTEN, streu } = Holz;
  const bank = (c, H) => { kasten(c, -900, 0, 2200, H, F.bankD); for (let y = 0; y < H; y += 74) brett(c, -240, y, 840, 72, 'buche', 3 + (y / 74) % 3, false, { mass: 0.38 }); kasten(c, -900, 0, 2200, H, 'rgba(60,34,14,.42)'); };
  Hand.bank = bank;

  // ---------- Holz aussuchen ----------
  /** Was mit einem Brett los sein kann. Auf den ersten Blick sieht man nicht alles. */
  const FEHLER = {
    feucht: 'Brett zu feucht', riss: 'Brett mit Endriss', ast: 'loser Ast im Brett', krumm: 'verzogenes Brett', splint: 'Splintholz dabei',
  };
  const neuesBrett = (art, fehl, soll) => {
    const s = ri(1, 9), w = soll + rnd(-1.2, 1.2);
    const b = { art, saat: s, fehl, feuchte: fehl === 'feucht' ? soll + rnd(4.5, 9) : w, krumm: fehl === 'krumm' ? rnd(5, 9) * (Math.random() < 0.5 ? -1 : 1) : rnd(-0.7, 0.7), aeste: [] };
    if (fehl === 'ast') b.aeste = [[ri(90, 230), ri(55, 95), 13, 1]];
    else if (!fehl && Math.random() < 0.4 && art !== 'ahorn') b.aeste = [[ri(60, 260), ri(50, 100), 7, 0]];
    return b;
  };
  function brettbild(c, b, x, y, w, h) {
    brett(c, x, y, w, h, b.art, b.saat, false, { aeste: b.aeste, fest: true, mass: 320 / w });
    if (b.fehl === 'splint') { kasten(c, x, y + h * 0.72, w, h * 0.28, 'rgba(255,240,196,.72)'); }
    if (b.fehl === 'riss') { linie(c, [[x + w, y + h * 0.45], [x + w * 0.86, y + h * 0.5], [x + w * 0.75, y + h * 0.47], [x + w * 0.67, y + h * 0.52]], '#2c1808', 2.6); }
    kasten(c, x, y + h - 3, w, 3, 'rgba(40,20,8,.3)');
  }
  Hand.brettbild = brettbild;
  Hand.neuesBrett = neuesBrett;
  /** p: { art, n: so viele nehmen, soll: Zielfeuchte, grund } */
  SPIELE.auswahl = (p, api) => {
    const f = misch(['feucht', 'riss', 'ast', 'krumm', 'splint', 'feucht']).slice(0, p.schlecht || 3), l = misch([...f.map((x) => neuesBrett(p.art, x, p.soll)), ...Array(p.n + 1).fill(0).map(() => neuesBrett(p.art, null, p.soll))]);
    let art = 'nehmen';
    const h = () => (api.H - 20) / l.length;
    const genommen = () => l.filter((b) => b.da);
    const knoepfe = () => api.knoepfe([
      ['Nehmen', () => { art = 'nehmen'; knoepfe(); }, art === 'nehmen' ? 'an' : 'hell'],
      ['Feuchte', () => { art = 'messen'; knoepfe(); }, art === 'messen' ? 'an' : 'hell'],
      ['Peilen', () => { art = 'peilen'; knoepfe(); }, art === 'peilen' ? 'an' : 'hell'],
      [`Aufladen, ${genommen().length} von ${p.n}`, schluss, 'haupt'],
    ]);
    const schluss = (zwang) => {
      while (zwang === true && genommen().length < p.n) l.find((b) => !b.da).da = true;
      const g = genommen(), m = [];
      if (g.length !== p.n) { api.info(`Du brauchst ${p.n} Bretter, markiert sind ${g.length}.`); Ton.nein(); return; }
      const wert = { feucht: (b) => `${zahl(b.feuchte)} % statt ${p.soll} %`, krumm: (b) => `${zahl(Math.abs(b.krumm))} mm hohl` };
      g.forEach((b) => { if (b.fehl) m.push({ id: `holz_${b.fehl}`, wert: wert[b.fehl] ? wert[b.fehl](b) : '' }); });
      api.fertig({ werte: [['Holz', `${p.n} × ${ARTEN[p.art].n}, im Mittel ${zahl(g.reduce((s, b) => s + b.feuchte, 0) / g.length)} % feucht`]], m, g: 1 - m.length / p.n * 0.8 });
    };
    api.info(`${p.grund} Such ${p.n} Bretter aus: messen, über die Kante peilen, dann nehmen.`);
    knoepfe();
    return {
      stand: () => ({ l, h: h() }), schluss: () => schluss(true),
      ab(q) {
        const b = l[Math.floor((q[1] - 10) / h())];
        if (!b) return;
        if (art === 'nehmen') { b.da = !b.da; if (b.da) Ton.klopf(); else Ton.dumpf(); knoepfe(); } else if (art === 'messen') { b.gem = true; Ton.klick(); } else { b.gepeilt = true; Ton.raste(); }
      },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#243f37');
        l.forEach((b, i) => {
          const y = 10 + i * h(), hh = h() - 9;
          b.z = (b.z || 0) + ((b.da ? 1 : 0) - (b.z || 0)) * Math.min(1, dt * 12);
          const x = 10 + b.z * 16;
          kasten(c, x + 3, y + 5, 330, hh, 'rgba(0,0,0,.3)');
          brettbild(c, b, x, y, 330, hh);
          if (b.da) { c.strokeStyle = F.gelb; c.lineWidth = 4; c.strokeRect(x, y, 330, hh); linie(c, [[x + 14, y + hh / 2], [x + 22, y + hh / 2 + 9], [x + 38, y + hh / 2 - 10]], F.gelb, 5); }
          if (b.gem) { kasten(c, x + 252, y + 6, 70, 25, F.nacht, 5); text(c, `${zahl(b.feuchte)} %`, x + 287, y + 19, 15, F.gelb, 'center', 1); }
          if (b.gepeilt) { const yy = y + hh - 13; kasten(c, x + 50, yy - 10, 190, 20, 'rgba(23,51,44,.86)', 4); linie(c, [[x + 58, yy], [x + 232, yy]], F.leise, 1); c.beginPath(); c.moveTo(x + 58, yy); c.quadraticCurveTo(x + 145, yy - b.krumm * 2.1, x + 232, yy); c.strokeStyle = F.gelb; c.lineWidth = 3; c.stroke(); }
        });
      },
    };
  };

  // ---------- Bretter für eine Fläche legen ----------
  SPIELE.legen = (p, api) => {
    const n = p.n, l = Array(n).fill(0).map((_, i) => ({ s: i + 1, kern: Math.random() < 0.5, ri: Math.random() < 0.5 }));
    if (l.every((b, i) => b.kern === (i % 2 === 0) || b.kern === (i % 2 === 1))) l[1].kern = l[0].kern;
    if (l.every((b) => b.ri === l[0].ri)) l[n - 1].ri = !l[0].ri;
    const b = 336 / n, grenze = () => api.H * 0.62;
    const schluss = () => {
      const m = [], gleich = l.filter((x, i) => i && x.kern === l[i - 1].kern).length, falsch = Math.min(l.filter((x) => x.ri).length, l.filter((x) => !x.ri).length);
      if (gleich) m.push({ id: 'jahrringe', wert: `${gleich} Mal liegt die gleiche Seite neben der gleichen` });
      if (falsch) m.push({ id: 'faserwirr', wert: `${falsch} von ${n} Brettern laufen gegen die anderen` });
      api.fertig({ werte: [['Gelegt', `${n} Bretter, mit Schreinerdreieck gezeichnet`]], m, g: 1 - (gleich ? 0.35 : 0) - (falsch ? 0.35 : 0) });
    };
    api.info('Oben siehst du die Flächen, unten das Stirnholz. Tippe oben, um ein Brett zu drehen, unten, um es umzuwenden.');
    api.knoepfe([['So verleimen', schluss, 'haupt']]);
    return {
      stand: () => ({ l, b, y1: grenze() / 2, y2: grenze() + 50 }), schluss,
      ab(q) { const i = Math.floor((q[0] - 12) / b); if (!l[i]) return; if (q[1] < grenze()) { l[i].ri = !l[i].ri; l[i].dreh = 1; } else { l[i].kern = !l[i].kern; l[i].dreh = -1; } Ton.klopf(); ruck(10); },
      zeichne(c, dt, t, H) {
        bank(c, H);
        const y0 = 16, hh = grenze() - 26, ys = grenze() + 12, hs = Math.min(92, H - ys - 30);
        l.forEach((x, i) => {
          x.dreh = x.dreh ? Math.sign(x.dreh) * Math.max(0, Math.abs(x.dreh) - dt * 5) : 0;
          const X = 12 + i * b, s = 1 - Math.abs(x.dreh);
          c.save();
          c.translate(X + b / 2, y0 + hh / 2);
          c.scale(1 - Math.min(1, Math.abs(Math.min(0, x.dreh))) * 0.7, x.ri ? s || 0.1 : -(s || 0.1));
          brett(c, -b / 2 + 1, -hh / 2, b - 2, hh, p.art, x.s + (x.kern ? 0 : 4), true, { mass: 1.05 });
          // Fladern: die Spitzen zeigen, wohin die Fasern steigen
          for (let k = 0; k < 4; k++) { const yy = -hh / 2 + hh * (0.2 + k * 0.2); c.beginPath(); c.moveTo(-b * 0.3, yy + 34); c.quadraticCurveTo(0, yy - 40, b * 0.3, yy + 34); c.strokeStyle = 'rgba(90,50,20,.55)'; c.lineWidth = 2.4; c.stroke(); }
          c.restore();
          // Stirnholz
          c.save();
          c.beginPath();
          c.rect(X + 1, ys, b - 2, hs);
          c.clip();
          brett(c, X + 1, ys, b - 2, hs, p.art, x.s, false, { stirn: true });
          for (let k = 1; k < 7; k++) { c.beginPath(); c.arc(X + b / 2, x.kern ? ys + hs + 14 : ys - 14, k * 16 + 6, 0, 7); c.strokeStyle = 'rgba(80,42,16,.6)'; c.lineWidth = 2.4; c.stroke(); }
          c.restore();
        });
        // Schreinerdreieck
        linie(c, [[40, y0 + hh * 0.86], [320, y0 + hh * 0.86], [180, y0 + hh * 0.3], [40, y0 + hh * 0.86]], 'rgba(40,40,44,.55)', 2.5);
        text(c, 'Stirnholz', 180, ys + hs + 15, 14, F.hell, 'center');
      },
    };
  };

  // ---------- Messen und anreißen ----------
  /** p.l: [{ n, soll, tol, m(abw, wert) → Mangel oder null }], p.kopf: Zeichnung in Worten */
  SPIELE.mass = (p, api) => {
    const PX = 5;
    let i = 0, x = 0, zuletzt = 0, ziel = null;
    const erg = [], M = () => p.l[i];
    const los = () => { x = Math.max(8, M().soll + (Math.random() < 0.5 ? -1 : 1) * rnd(35, 75)); api.info(`${p.kopf}<br><b>${M().n}</b>`); };
    const strich = () => {
      const w = Math.round(x * 2) / 2;
      erg.push({ ...M(), w });
      Ton.raste(); ruck(15);
      ziel = 0.5;
      i++;
      if (i >= p.l.length) { i--; schluss(); } else los();
    };
    const schluss = () => {
      while (erg.length < p.l.length) erg.push({ ...p.l[erg.length], w: Math.round(x) });
      const m = [];
      let g = 0;
      erg.forEach((e) => { const ab = e.w - e.soll; g += enge(1 - Math.max(0, Math.abs(ab) - e.tol * 0.5) / (e.tol * 3), 0, 1); if (Math.abs(ab) > e.tol) m.push({ id: e.m(ab), wert: `${zahl(e.w, e.w % 1 ? 1 : 0)} mm, richtig wären ${zahl(e.soll, e.soll % 1 ? 1 : 0)} mm` }); });
      api.fertig({ werte: erg.map((e) => [e.n.replace(/\?$/, ''), `${zahl(e.w, e.w % 1 ? 1 : 0)} mm`]), m, g: g / erg.length });
    };
    api.knoepfe([['−1', () => { x -= 1; Ton.raste(); }], ['−½', () => { x -= 0.5; Ton.raste(); }], ['Anreißen', strich, 'haupt'], ['+½', () => { x += 0.5; Ton.raste(); }], ['+1', () => { x += 1; Ton.raste(); }]]);
    los();
    return {
      grob: true, stand: () => ({ x, soll: M().soll, setze: (v) => { x = v; } }), schluss,
      zug(q, d) { x = Math.max(0, x - d[0] / PX * (1 + Math.min(5, Math.abs(d[0]) / 4))); if (Math.floor(x / 5) !== zuletzt) { zuletzt = Math.floor(x / 5); Ton.raste(); } },
      zeichne(c, dt, t, H) {
        bank(c, H);
        const y = H * 0.34, yb = y + 66;
        brett(c, -200, yb, 760, H * 0.36, p.art || 'buche', 4);
        kasten(c, -200, yb, 760, 4, 'rgba(255,255,255,.3)');
        // Meterstab
        kasten(c, -200, y, 760, 66, F.gelb);
        kasten(c, -200, y + 60, 760, 6, 'rgba(80,50,0,.25)');
        const von = Math.floor(x - 75), bis = Math.ceil(x + 75);
        for (let k = Math.max(0, von); k <= bis; k++) {
          const X = 180 + (k - x) * PX, h = k % 10 === 0 ? 30 : k % 5 === 0 ? 22 : 13;
          kasten(c, X - 0.7, y + 66 - h, 1.4, h, '#2a2010');
          if (k % 10 === 0) text(c, k % 100 === 0 ? `${k / 10}` : String(k / 10 % 10), X, y + 21, k % 100 === 0 ? 24 : 17, k % 100 === 0 ? '#b8321a' : '#2a2010', 'center', 1);
        }
        if (x < 75) kasten(c, -200, y, 180 - x * PX + 200, 66, F.bankD);
        // Bleistift und Riss
        linie(c, [[180, yb], [180, yb + H * 0.36]], ziel > 0 ? '#1b1b1f' : 'rgba(30,30,34,.35)', ziel > 0 ? 3 : 1.6, ziel > 0 ? null : [5, 6]);
        if (ziel > 0) ziel -= dt;
        flaeche(c, [[180, y + 62], [170, y + 92], [190, y + 92]], '#ecc893'); flaeche(c, [[180, y + 62], [177, y + 71], [183, y + 71]], '#222'); kasten(c, 170, y + 92, 20, 130, F.griff); kasten(c, 176, y + 92, 7, 130, 'rgba(255,255,255,.22)');
        kasten(c, 110, y - 46, 140, 36, F.nacht, 7);
        text(c, `${zahl(Math.round(x * 2) / 2, 1)} mm`, 180, y - 27, 21, F.hell, 'center', 1);
      },
    };
  };

  // ---------- Handsäge ----------
  /** p: { art, schnitte: [{ oben, unten, weg: 1|-1 }] in Zeichenpunkten um die Mitte, was } weg: auf welcher Seite der Abfall liegt */
  SPIELE.saege = (p, api) => {
    const Y0 = 70, tiefe = () => (p.kurz ? api.H * 0.42 : api.H - Y0 - 70), st = staub(), erg = [];
    let i = 0, an = 0, x = 0, t0 = 0, pfad = [], hub = 0, fingerX = null, zieh = 0, aus = false;
    const S = () => p.schnitte[i], riss = (u) => 180 + S().oben + (S().unten - S().oben) * u;
    const los = () => { an = 0; pfad = []; x = riss(0) - S().weg * rnd(8, 14) * (Math.random() < 0.5 ? 1 : -1); api.info(`${p.was}${p.schnitte.length > 1 ? ` Schnitt ${i + 1} von ${p.schnitte.length}.` : ''} Säge seitlich ansetzen, dann in langen Zügen auf und ab.`); };
    const naechster = () => {
      const ab = pfad.length ? pfad.map(([u, px]) => (px - riss(u)) * S().weg) : [30];
      erg.push({ mittel: ab.reduce((a, b) => a + b, 0) / ab.length, min: Math.min(...ab), max: Math.max(...ab) });
      Ton.klopf(); ruck(25);
      i++;
      fingerX = null; // erst neu ansetzen, sonst sägt derselbe Zug gleich in den nächsten Riss
      if (i >= p.schnitte.length) { i--; aus = true; schluss(); } else los();
    };
    const schluss = () => {
      while (erg.length < p.schnitte.length) erg.push({ mittel: 15, min: 0, max: 15 });
      const m = [], rein = Math.min(...erg.map((e) => e.min)), weit = Math.max(...erg.map((e) => e.max));
      // 1 mm sind 4 Punkte, das Blatt ist 6 Punkte breit: ideal läuft seine Mitte 3 Punkte neben dem Riss im Abfall
      if (rein < -3.5) m.push({ id: p.fehlRein || 'saegekurz', wert: `${zahl((-rein + 1.5) / 4)} mm im guten Holz` });
      else if (weit > 11) m.push({ id: p.fehlRaus || 'saegeschief', wert: `bis ${zahl((weit - 3) / 4)} mm neben dem Riss` });
      const g = erg.reduce((s, e) => s + enge(1 - Math.max(0, Math.max(Math.abs(e.min - 3), Math.abs(e.max - 3)) - 3) / 14, 0, 1), 0) / erg.length;
      api.fertig({ werte: [['Schnitt', `${p.schnitte.length} ${p.schnitte.length > 1 ? 'Schnitte' : 'Schnitt'}, weiteste Abweichung ${zahl(Math.max(...erg.map((e) => Math.max(Math.abs(e.min - 3), Math.abs(e.max - 3)))) / 4)} mm`]], m, g });
    };
    api.knoepfe([]);
    los();
    return {
      stand: () => ({ i, an, x, ziel: riss(an) + S().weg * 3, Y0, tiefe: tiefe() }), schluss,
      ab(q) { fingerX = q[0]; zieh = 0; },
      zug(q, d) {
        if (aus || fingerX === null) return;
        if (an < 0.02 && Math.abs(d[0]) > Math.abs(d[1])) { x = enge(x + d[0] * 0.6, 40, 320); fingerX = q[0]; return; }
        const w = Math.min(40, Math.abs(d[1]));
        hub += d[1];
        zieh += w;
        // Seitlich verschobene Hand verkantet das Blatt, ein stumpfes Blatt verläuft von selbst
        x += (q[0] - fingerX) * 0.0015 * w + (Math.random() - 0.5) * w * (0.03 + (1 - api.scharf) * 0.12);
        an += w / tiefe() * (p.kurz ? 0.24 : 0.12) * (0.35 + 0.65 * api.scharf);
        const u = Math.min(1, an);
        if (!pfad.length || u - pfad[pfad.length - 1][0] > 0.012) pfad.push([u, x]);
        if (w > 1) { Ton.rausch(d[1] > 0 ? 1900 : 1300, 0.05); t0 = 0.09; if (Math.random() < 0.4) st.neu(x, Y0 + u * tiefe(), 2, '#e8cf9c', 0.6); }
        if (an >= 1) naechster();
      },
      auf() { fingerX = null; },
      zeichne(c, dt, t, H) {
        if (t0 > 0) { t0 -= dt; if (t0 <= 0) Ton.rausch(0); }
        bank(c, H);
        const ti = tiefe();
        brett(c, 20, Y0, 320, H - Y0 - 60, p.art || 'buche', 5, p.senk !== false);
        kasten(c, 20, H - 62, 320, 8, 'rgba(40,20,8,.35)');
        p.schnitte.forEach((s, k) => {
          const o = 180 + s.oben, u = 180 + s.unten;
          // Abfallseite schraffiert
          c.save(); c.beginPath(); c.moveTo(o, Y0); c.lineTo(u, Y0 + ti); c.lineTo(u + s.weg * 34, Y0 + ti); c.lineTo(o + s.weg * 34, Y0); c.clip();
          for (let y = Y0 - 40; y < Y0 + ti + 40; y += 13) linie(c, [[o - 60, y + 30], [o + 60, y - 30]], k === i ? 'rgba(30,30,40,.5)' : 'rgba(30,30,40,.22)', 1.4);
          c.restore();
          linie(c, [[o, Y0], [u, Y0 + ti]], k === i ? '#1c1c22' : 'rgba(30,30,40,.5)', k === i ? 2 : 1.4);
        });
        if (p.kurz) linie(c, [[20, Y0 + ti], [340, Y0 + ti]], '#1c1c22', 1.6);
        erg.forEach((e) => { if (e.p) linie(c, e.p, '#2b1708', 6); });
        if (pfad.length > 1) linie(c, pfad.map(([u, px]) => [px, Y0 + u * ti]), '#2b1708', 6);
        st.mal(c, dt);
        // Säge von oben: Blattrücken und Griff
        const ys = Y0 + Math.min(1, an) * ti + ((hub % 260) + 260) % 260 * 0.35 - 45;
        kasten(c, x - 3, ys - 130, 6, 190, F.stahl); kasten(c, x - 4.5, ys - 130, 9, 150, F.stahlD); kasten(c, x - 13, ys + 58, 26, 66, F.griff, 9);
        kasten(c, x - 8, ys + 66, 5, 48, 'rgba(255,255,255,.2)', 3);
      },
    };
  };

  // ---------- Tischkreissäge ----------
  SPIELE.kreis = (p, api) => {
    let w = null, y = 0, x = 0, vm = 0, brand = 0, aus = 0, stock = false, luft = 0, unfall = null, t = 0, da = false, vs = 0;
    const n = p.n || 2, erg = [];
    const L = () => api.H * 0.85, blattY = () => api.H * 0.42;
    api.frage('Bevor du einschaltest, stell die Maschine ein.', [
      { id: 'hoehe', name: 'Sägeblatt', opt: [['flach', 'Genau so hoch wie das Brett'], ['gut', 'Knapp einen Zentimeter höher als das Brett'], ['hoch', 'Ganz hoch gedreht']] },
      { id: 'schutz', name: 'Spaltkeil und Haube', opt: [['ab', 'Abnehmen', 'Man sieht den Riss besser'], ['dran', 'Dranlassen']] },
    ], (a) => { w = a; Ton.rausch(700, 0.035); knoepfe(); api.info(`Schieb das Brett mit dem Finger nach oben durch das Blatt. Rechts ist der Anschlag. Schnitt 1 von ${n}.`); });
    const knoepfe = () => api.knoepfe([[stock ? 'Schiebestock liegt an' : 'Schiebestock nehmen', () => { stock = !stock; knoepfe(); }, stock ? 'an' : 'hell']]);
    const schluss = () => {
      w = w || { hoehe: 'gut', schutz: 'dran' };
      const m = [];
      if (unfall) m.push(unfall);
      if (w.hoehe === 'flach') m.push({ id: 'saegeflach', wert: 'auf halber Länge nicht durchgesägt' });
      if (w.hoehe === 'hoch' || aus > 0.8) m.push({ id: 'ausrisskante', wert: w.hoehe === 'hoch' ? 'Blatt zu hoch' : 'zu schnell geschoben' });
      if (brand > 1.1) m.push({ id: 'brand', wert: 'zu langsam geschoben' });
      if (luft > 1) m.push({ id: 'saegeschief', wert: 'Brett vom Anschlag weggelaufen' });
      api.fertig({ werte: [['Zuschnitt', `${n} Schnitte an der Tischkreissäge`]], m, g: enge(1 - m.length * 0.3, 0, 1) });
    };
    const knall = (id, wert, s) => { unfall = { id, wert }; Ton.rausch(0); Ton.krach(); ruck([60, 40, 160]); api.info(`<b>${s}</b>`); api.knoepfe([['Maschine aus', schluss, 'rot']]); };
    return {
      grob: true, stand: () => ({ y, L: L(), stock, da: !!w, unfall }), schluss,
      ab() { da = true; }, auf() { da = false; },
      zug(q, d) {
        if (!w || unfall || !da) return;
        const dy = -d[1];
        if (dy > 0) { y += dy; vs = Math.max(vs, dy); }
        x = enge(x + d[0] * 0.25, -14, 0);
        const vorn = L() * 0.12, schnitt = y > vorn && y < vorn + L();
        if (schnitt) {
          if (x < -5) { luft += dy * 0.02; if (w.schutz === 'ab' && x < -9 && Math.random() < 0.06) { knall('rueckschlag', 'ohne Spaltkeil, Brett verkantet', 'Das Brett ist dir entgegengeflogen!'); return; } }
          if (y > vorn + L() * 0.72 && !stock) { knall('finger', 'Hand näher als 12 cm am Blatt', 'Das war knapp! Die Hand war am Blatt.'); return; }
        }
        if (y > vorn + L() + 30) { erg.push(1); Ton.klopf(); y = 0; x = 0; stock = false; da = false; if (erg.length >= n) { Ton.rausch(0); schluss(); return; } knoepfe(); api.info(`Nächstes Brett. Schnitt ${erg.length + 1} von ${n}.`); }
      },
      zeichne(c, dt, tt, H) {
        t += dt;
        const vorn = L() * 0.12, schnitt = w && !unfall && y > vorn;
        vm += (vs / Math.max(dt, 0.008) - vm) * Math.min(1, dt * 5); vs = 0;
        if (schnitt) { if (vm < 45) { brand += dt * 0.8; } if (vm > 330) aus += dt * 2.2; Ton.rausch(enge(1500 - vm * 1.6, 500, 1500), 0.05); } else if (w && !unfall) Ton.rausch(700, 0.03);
        kasten(c, -900, 0, 2200, H, '#5f6f6b'); for (let i = -10; i < 24; i++) kasten(c, i * 44, 0, 2, H, 'rgba(255,255,255,.06)');
        const by = blattY(), kante = by + vorn - y;
        kasten(c, 268, 0, 26, H, '#d9dedc'); kasten(c, 268, 0, 5, H, '#a9b2b0');
        // Brett: vor dem Blatt ganz, dahinter geteilt
        const links = 70 + x, br = 198, sx = 190;
        c.save(); c.beginPath(); c.rect(-900, 0, 2200, H); c.clip();
        brett(c, links, kante, br, L(), p.art || 'buche', 2, true);
        const ab = Math.max(kante, by);
        if (kante < by) { kasten(c, sx - 2.5, kante, 5, by - kante, '#33403c'); if (brand > 0.6) kasten(c, sx + 2.5, kante, 7, by - kante, `rgba(50,24,8,${Math.min(0.7, brand * 0.4)})`); if (aus > 0.4) for (let k = kante; k < by; k += 9) flaeche(c, [[sx - 3, k], [sx - 9 - streu(k) * 5, k + 4], [sx - 3, k + 7]], '#f0dcae'); }
        linie(c, [[sx, ab], [sx, kante + L()]], 'rgba(20,20,24,.5)', 1.4, [6, 6]);
        c.restore();
        // Blatt
        kasten(c, sx - 3, by - 42, 6, 84, F.stahl, 2); for (let k = 0; k < 8; k++) kasten(c, sx - 4.5, by - 42 + ((k * 11 + t * 600) % 84), 9, 3, F.stahlD);
        if (w && w.schutz === 'dran') { kasten(c, sx - 2, by - 78, 4, 34, '#e7ecea'); c.globalAlpha = 0.45; kasten(c, sx - 15, by - 70, 30, 122, '#e8643c', 14); c.globalAlpha = 1; }
        // Hand oder Schiebestock
        if (w) { const hy = kante + L() - 24; if (stock) { linie(c, [[232, hy + 6], [250, hy + 120]], F.gelb, 13); } else { kreis(c, 232, hy + 8, 19, F.haut); for (let f = 0; f < 4; f++) kasten(c, 215 + f * 9, hy - 22, 7.5, 28, F.haut, 4); kasten(c, 214, hy + 22, 36, 90, '#3a6ea5', 10); } }
        if (unfall) kasten(c, -900, 0, 2200, H, 'rgba(200,40,20,.22)');
      },
    };
  };

  // ---------- Hobeln ----------
  /** p: { art, was, ueber: so viel mm muss runter, max: darf höchstens runter } Höhen in mm, 20 Zeichenpunkte je mm */
  SPIELE.hobel = (p, api) => {
    const N = 64, PX = 26, st = staub(), ri0 = Math.random() < 0.5 ? 1 : -1;
    const hoch = Array(N).fill(0).map((_, i) => 1.5 + 0.55 * Math.cos((i / N - 0.5) * 6.3 * (p.wellen || 1)) * (p.hohl ? -1 : 1) + rnd(-0.12, 0.12));
    let tief = 0.1, riss = 0, hx = null, lineal = 0, spaene = [], zuege = 0, bereit = true, laut = 0;
    const spalt = () => { const mi = Math.min(...hoch), ma = Math.max(...hoch); return ma - mi; };
    const knoepfe = () => api.knoepfe([['Feiner Span', () => { tief = 0.1; knoepfe(); }, tief < 0.15 ? 'an' : 'hell'], ['Grober Span', () => { tief = 0.24; knoepfe(); }, tief > 0.15 ? 'an' : 'hell'], ['Haarlineal', () => { lineal = 3; Ton.raste(); }], ['Fertig', schluss, 'haupt']]);
    const schluss = () => {
      const m = [], s = spalt(), mi = Math.min(...hoch);
      if (s > 0.3) m.push({ id: p.fehl || 'uneben', wert: `${zahl(s, 2)} mm Luft unter dem Lineal` });
      if (riss > 3) m.push({ id: 'ausriss', wert: `${zahl(Math.min(1.5, riss * 0.12), 1)} mm tief ausgerissen` });
      if (mi < -0.25) m.push({ id: 'duenn', wert: `${zahl(-mi, 1)} mm unter dem Maß` });
      api.fertig({ werte: [['Gehobelt', `${zahl(s, 2)} mm Luft unter dem Haarlineal`]], m, g: enge(1 - Math.max(0, s - 0.12) * 1.3 - Math.min(0.4, riss * 0.05) - (mi < -0.25 ? 0.3 : 0), 0, 1) });
    };
    api.info(`${p.was} Du siehst das Brett von der Seite, die Höhen sind stark vergrößert. Zieh den Hobel über die ganze Länge.`);
    knoepfe();
    const X = (i) => 14 + i / (N - 1) * 332;
    const Y0 = () => api.H * 0.52;
    return {
      stand: () => ({ ri: ri0, y: Y0() - 40, hoch, spalt: spalt(), riss }), schluss,
      ab(q) { hx = q[0]; bereit = true; },
      zug(q, d) {
        const von = hx, bis = q[0], dir = Math.sign(bis - von);
        hx = bis;
        if (!dir) return;
        const a = Math.floor((Math.min(von, bis) - 14) / 332 * (N - 1)), b = Math.ceil((Math.max(von, bis) - 14) / 332 * (N - 1));
        let weg = 0;
        for (let i = Math.max(0, a); i <= Math.min(N - 1, b); i++) {
          // Die lange Sohle liegt auf den höchsten Stellen auf, das Eisen steht um die Spandicke vor
          let sohle = -9;
          for (let k = Math.max(0, i - 15); k <= Math.min(N - 1, i + 15); k++) sohle = Math.max(sohle, hoch[k]);
          const neu = sohle - tief * (0.35 + 0.65 * api.scharf) * 0.55;
          if (hoch[i] > neu) { weg += hoch[i] - neu; hoch[i] = neu; }
        }
        if (weg > 0.01) {
          const gegen = dir !== ri0;
          if (gegen) { riss += weg * (tief > 0.15 ? 1.1 : 0.45) * (1.6 - api.scharf); laut = 0.1; Ton.rausch(520, 0.07); if (Math.random() < 0.3) ruck(8); } else { riss += weg * (1 - api.scharf) * 0.3; laut = 0.1; Ton.rausch(2600, 0.045); }
          if (spaene.length < 26 && Math.random() < 0.35) spaene.push([bis, Y0() - 60, rnd(-40, 40) - dir * 30, rnd(-130, -60), rnd(5, 11), 1.6, gegen]);
          if (bereit) { zuege++; bereit = false; }
        }
      },
      auf() { hx = null; },
      zeichne(c, dt, t, H) {
        if (laut > 0) { laut -= dt; if (laut <= 0) Ton.rausch(0); }
        bank(c, H);
        const y0 = Y0(), yo = (i) => y0 - hoch[i] * PX;
        c.save(); c.beginPath(); c.moveTo(14, H - 50); for (let i = 0; i < N; i++) c.lineTo(X(i), yo(i)); c.lineTo(346, H - 50); c.closePath(); c.clip();
        brett(c, 14, y0 - 90, 332, H - 50 - y0 + 90, p.art || 'buche', 6);
        kasten(c, 14, y0 - 90, 332, H, 'rgba(255,244,214,.35)');
        // Fasern an der Kante: in diese Richtung steigen sie an
        for (let i = -30; i < 34; i++) { const x = i * 22 + (ri0 > 0 ? 0 : 60); linie(c, ri0 > 0 ? [[x, H], [x + 420, y0 - 110]] : [[x + 420, H], [x, y0 - 110]], 'rgba(120,66,26,.5)', 2); }
        if (riss > 1.4) for (let k = 0; k < Math.min(30, riss * 2.4); k++) { const i = Math.floor(streu(k + 2) * (N - 1)); flaeche(c, [[X(i) - 4, yo(i) - 1], [X(i) + 5, yo(i) - 1], [X(i) + 1, yo(i) + 9]], '#6a3e1b'); }
        c.restore();
        linie(c, [[14, y0], [346, y0]], '#b8321a', 1.6, [8, 6]); text(c, 'Sollmaß', 340, y0 + 14, 13.5, '#7d2411', 'right', 1);
        if (lineal > 0) { lineal -= dt; const top = Math.min(...hoch.map((_, i) => yo(i))); c.beginPath(); c.moveTo(14, top); for (let i = 0; i < N; i++) c.lineTo(X(i), yo(i)); c.lineTo(346, top); c.fillStyle = '#fff6b8'; c.fill(); kasten(c, 8, top - 26, 344, 26, F.stahl); kasten(c, 8, top - 4, 344, 4, F.stahlD); kasten(c, 110, top - 70, 140, 34, F.nacht, 7); text(c, `${zahl(spalt(), 2)} mm Luft`, 180, top - 52, 17, F.hell, 'center', 1); } else {
          const x = hx === null ? 180 : enge(hx, 20, 340), i = enge(Math.round((x - 14) / 332 * (N - 1)), 0, N - 1), y = yo(i) - 1;
          kasten(c, x - 78, y - 15, 156, 14, F.stahlD, 2); kasten(c, x - 74, y - 40, 148, 27, F.griff, 5); flaeche(c, [[x - 4, y - 14], [x + 24, y - 66], [x + 34, y - 62], [x + 8, y - 14]], F.stahl); kreis(c, x - 52, y - 48, 12, F.dunkel); c.save(); c.translate(x + 52, y - 40); c.rotate(0.25); kasten(c, -9, -40, 19, 44, F.dunkel, 8); c.restore();
        }
        spaene = spaene.filter((s) => (s[5] -= dt) > 0);
        spaene.forEach((s) => { s[3] += 260 * dt; s[0] += s[2] * dt; s[1] += s[3] * dt; c.beginPath(); c.arc(s[0], s[1], s[4], s[5] * 5, s[5] * 5 + (s[6] ? 1.6 : 5.2)); c.strokeStyle = '#f5deb0'; c.lineWidth = s[6] ? 4 : 2.6; c.stroke(); });
        st.mal(c, dt);
      },
    };
  };

  // ---------- Schärfen ----------
  /** Ergebnis: scharf 0 bis 1. p: { was, winkel } */
  SPIELE.schaerf = (p, api) => {
    const PHASE = [['1000er Stein', p.winkel, 'Grund schärfen'], ['6000er Stein', p.winkel, 'Fein abziehen'], ['6000er Stein', 0, 'Spiegelseite, Grat abnehmen']];
    let i = 0, winkel = 45, menge = 0, fehl = 0, hub = 0, x = 180, da = false, laut = 0; const erg = [];
    const los = () => { menge = 0; fehl = 0; winkel = i === 2 ? 14 : 45; api.info(`<b>${PHASE[i][0]}: ${PHASE[i][2]}.</b> Hoch und runter stellt den Winkel ein, hin und her schleift. Bei ${p.was} sind es ${p.winkel}°.`); };
    const weiter = () => { erg.push(enge(menge / 1.0, 0, 1) * enge(1 - fehl / Math.max(0.2, menge + fehl) * 1.3, 0, 1)); i++; if (i > 2) { i = 2; schluss(); } else { los(); knoepfe(); } };
    const knoepfe = () => api.knoepfe([[i < 2 ? 'Nächster Schritt' : 'Am Papier testen', weiter, 'haupt']]);
    const schluss = () => { while (erg.length < 3) erg.push(0.2); const s = enge(0.15 + 0.85 * (erg[0] * 0.5 + erg[1] * 0.25 + erg[2] * 0.25), 0, 1); api.fertig({ werte: [['Schärfe', s > 0.8 ? 'schneidet Papier im Zug' : s > 0.5 ? 'schneidet, hakt aber' : 'reißt das Papier']], scharf: s, g: s }); };
    los(); knoepfe();
    return {
      stand: () => ({ i, winkel, soll: PHASE[i][1], menge, setze: (w) => { winkel = w; } }), schluss,
      ab() { da = true; }, auf() { da = false; },
      zug(q, d) {
        if (Math.abs(d[1]) > Math.abs(d[0]) * 1.6) { winkel = enge(winkel - d[1] * 0.13, 0, 60); return; }
        winkel = enge(winkel + (Math.random() - 0.5) * 0.35 - d[1] * 0.02, 0, 60);
        x = enge(x + d[0], 90, 270); hub = Math.abs(d[0]);
        const ab = Math.abs(winkel - PHASE[i][1]), k = hub / 1300;
        if (ab < 2.6) menge += k; else fehl += k;
        laut = 0.08; Ton.rausch(ab < 2.6 ? 3200 : 1700, 0.05);
      },
      zeichne(c, dt, t, H) {
        if (laut > 0) { laut -= dt; if (laut <= 0) Ton.rausch(0); }
        bank(c, H);
        const y = H * 0.66;
        kasten(c, 30, y, 300, 44, i ? '#e6d8b4' : '#b9643f', 4); kasten(c, 18, y + 44, 324, 16, F.dunkel, 3);
        kasten(c, 34, y - 2, 292, 4, 'rgba(190,225,235,.7)', 2);
        // Eisen: die Fase liegt mit dem Winkel auf
        const w = winkel * Math.PI / 180;
        c.save(); c.translate(x, y - 1); c.scale(-1, 1); c.rotate(-w);
        flaeche(c, i === 2 ? [[0, 0], [200, 0], [200, -18], [34, -18]] : [[0, 0], [34, -17], [200, -17], [200, 0]], F.stahl);
        kasten(c, 160, i === 2 ? -23 : -22, 100, 27, F.griff, 8); c.restore();
        c.beginPath(); c.moveTo(x, y); c.arc(x, y, 62, Math.PI, Math.PI + w); c.closePath(); c.fillStyle = 'rgba(242,194,48,.3)'; c.fill();
        anzeige(c, 10, [['Winkel', `${zahl(winkel)}°`], ['Schleifgefühl', !da ? 'ruht' : Math.abs(winkel - PHASE[i][1]) < 2.6 ? 'zieht satt an' : 'kratzt oder rutscht']]);
        kasten(c, 40, 72, 280, 10, F.nacht, 5); kasten(c, 40, 72, 280 * enge(menge, 0, 1), 10, F.gelb, 5);
      },
    };
  };
})();
