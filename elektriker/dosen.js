/* Das Bild der offenen Dose: Mantel, Adern, Klemmen, Schalter, Steckdose, Verteiler.
   Dosen.lage(S, b, H)            wo jedes Aderende sitzt
   Dosen.male(c, S, b, H, o)      zeichnen. o: { sim, t, zieh, wahl, sonden, waerme, zange }
   Dosen.tasten(b, st, H)         was man antippen und schalten kann */
(() => {
  const Z = Hand.zeichen, { text, kasten, linie, kreis, flaeche, verlauf } = Z;
  const ADER = { bn: '#7d4a28', bl: '#2c7fd6', gg: '#4f9e3a', sw: '#24262b', gr: '#8f949c', rt: '#c63b2c' };
  const HELL = { bn: '#a56a42', bl: '#6aaeee', gg: '#7cc463', sw: '#565b64', gr: '#bcc1c8', rt: '#e6705f' };
  const ORANGE = '#f07d1a', KUPFER = '#d98a55', GRAU = '#dfe2dd', TINTE = '#1b2630';

  /** Leitungen an diesem Kasten, in fester Reihenfolge. */
  const kabelAn = (S, b) => Object.values(S.k).filter((k) => !k.fehlt && (k.von === b.id || k.nach === b.id)).map((k) => ({ k, e: k.von === b.id ? 'a' : 'b', zu: k.von === b.id ? k.nach : k.von }));

  function lage(S, b, H) {
    const W = TEILE[b.art].breite(b), st = S.b[b.id], kl = TEILE[b.art].klemmen(b, st, H), an = kabelAn(S, b), oben = b.art === 'dose' ? Math.ceil(an.length / 2) : an.length, enden = [];
    // Im Verteiler kommt jede Leitung dort herein, wo ihre Außenleiter hingehören
    let px = null;
    if (b.art === 'uv') {
      const P = Anlagen[S.anl].kabel;
      px = an.map((q) => { const l = P.find((k) => k.id === q.k.id).adern.map(([, a, z]) => kl.find((t) => !t.schiene && t.id === (q.e === 'a' ? a : z))).filter(Boolean); return l.reduce((s, t) => s + t.x, 0) / l.length; });
      px.map((x, i) => i).sort((i, k) => px[i] - px[k]).forEach((i, n, o) => { px[i] = Math.max(px[i], n ? px[o[n - 1]] + 84 : 60); });
      const zuviel = Math.max(...px) - (W - 50);
      if (zuviel > 0) px = px.map((x) => x - zuviel);
    }
    an.forEach((q, i) => {
      const u = i >= oben, n = u ? an.length - oben : oben, j = u ? i - oben : i;
      q.x = px ? px[i] : W * (j + 0.5) / n;
      q.y = u ? H : 0;
      q.r = u ? -1 : 1;
      const F = Object.keys(q.k.adern);
      q.sp = Math.min(24, ((px ? 84 : W / n) - 8) / F.length);
      F.forEach((f, m) => {
        const a = q.k.adern[f], dx = (m - (F.length - 1) / 2);
        enden.push({ k: q.k, e: q.e, f, q, kl: a[q.e], mx: q.x + dx * 5.5, my: q.y + q.r * 26, x: q.x + dx * q.sp, y: q.y + q.r * 74 });
      });
    });
    kl.forEach((t) => {
      const l = enden.filter((x) => x.kl === t.id);
      if (t.schiene) {
        l.sort((p, q) => p.x - q.x);
        const x0 = t.x - t.w / 2 + 34, x1 = t.x + t.w / 2 - 10;
        l.forEach((x, i) => { x.x = Math.max(x0 + i * 22, Math.min(x1 - (l.length - 1 - i) * 22, x.x)); });
        for (let i = 1; i < l.length; i++) if (l[i].x < l[i - 1].x + 22) l[i].x = l[i - 1].x + 22;
        l.forEach((x) => { x.y = t.y; });
        return;
      }
      ['o', 'u'].forEach((s) => {
        const m = l.filter((x) => (x.q.r > 0) === (s === 'o'));
        m.sort((p, q) => p.mx - q.mx);
        const sp = t.wago ? Math.min(17, (t.w - 12) / Math.max(1, m.length)) : 14;
        m.forEach((x, i) => { x.x = t.x + (i - (m.length - 1) / 2) * sp; x.y = t.y + (t.wago ? (s === 'o' ? -9 : 9) : -4); });
      });
    });
    return { W, kl, an, enden };
  }

  /** Bézierweg einer Ader vom Mantel zum Ende. */
  function weg(x) {
    const h = Math.max(22, Math.abs(x.y - x.my) * 0.5), r = x.q.r;
    return [x.mx, x.my, x.mx, x.my + r * h, x.x, x.y - r * h, x.x, x.y - r * 9];
  }
  const punkt = ([a, b, c, d, e, f, g, h], t) => { const u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t; return [p * a + q * c + r * e + s * g, p * b + q * d + r * f + s * h]; };

  function ader(c, x, o = {}) {
    const w = weg(x), zug = () => { c.beginPath(); c.moveTo(w[0], w[1]); c.bezierCurveTo(...w.slice(2)); };
    c.lineCap = 'round';
    if (o.hell) { zug(); c.strokeStyle = 'rgba(240,125,26,.55)'; c.lineWidth = 14; c.stroke(); }
    zug();
    c.strokeStyle = 'rgba(20,28,34,.34)';
    c.lineWidth = 8.5;
    c.stroke();
    zug();
    c.strokeStyle = ADER[x.f];
    c.lineWidth = 7;
    c.stroke();
    if (x.f === 'gg') { zug(); c.setLineDash([7, 8]); c.lineCap = 'butt'; c.strokeStyle = '#f0d83c'; c.lineWidth = 7; c.stroke(); c.setLineDash([]); } else { zug(); c.strokeStyle = HELL[x.f]; c.lineWidth = 1.8; c.stroke(); }
    c.lineCap = 'round';
    const r = x.q.r;
    if (x.q.k.roh && x.q.k.roh[x.e]) return;
    linie(c, [[x.x, x.y - r * 8], [x.x, x.y]], KUPFER, 4);
  }

  // ---------- Was unter den Klemmen sitzt ----------
  const wippe = (c, x, y, w, h, an, pfeil) => {
    kasten(c, x - w / 2, y - h / 2, w, h, '#f8f8f5', 5);
    kasten(c, x - w / 2, an ? y : y - h / 2, w, h / 2, an ? '#e2e4df' : '#ffffff', 5);
    kasten(c, x - w / 2 + 2, an ? y - h / 2 : y + h / 2 - 4, w - 4, 4, '#c3c8c3', 2);
    if (pfeil) text(c, pfeil, x, y - h * 0.24, 13, '#9ba29f', 'center', 1);
  };
  const rahmen = (c, y, w, h) => { kasten(c, 180 - w / 2, y - h / 2 + 3, w, h, 'rgba(20,28,34,.25)', 10); kasten(c, 180 - w / 2, y - h / 2, w, h, '#fbfbf8', 10); };

  const MALE = {
    dose() {},
    schalt(c, S, b, st, H) {
      const y = H * 0.76, z = b.art === 'serie';
      rahmen(c, y, 112, 104);
      if (z) { wippe(c, 158, y, 40, 84, st.a, '1'); wippe(c, 202, y, 40, 84, st.b, '2'); } else if (b.art === 'taster') { wippe(c, 180, y, 84, 84, st.p); kreis(c, 180, y, 8, '#e6e8e3'); kreis(c, 180, y, 4, ORANGE); } else wippe(c, 180, y, 84, 84, st.a);
    },
    tk(c, S, b, st, H) {
      const y = H * 0.76;
      kasten(c, 120, y - 50, 120, 100, '#e9b91f', 10);
      [[152, '#c8321f', '0', st.p0], [208, '#2f9a4d', 'I', st.p1]].forEach(([x, f, s, p]) => { kreis(c, x, y, 25, '#3a4148'); kreis(c, x, y, p ? 18 : 21, f); text(c, s, x, y + 1, 18, '#fff', 'center', 1); });
    },
    steck(c, S, b, st, H, o) {
      const y = H * 0.77;
      kasten(c, 48, y - 53, 112, 112, 'rgba(20,28,34,.25)', 10);
      kasten(c, 48, y - 56, 112, 112, '#fbfbf8', 10);
      kreis(c, 104, y, 42, '#e3e6e1');
      kreis(c, 104, y, 38, '#d3d7d2');
      kasten(c, 100, y - 40, 8, 11, KUPFER, 2);
      kasten(c, 100, y + 29, 8, 11, KUPFER, 2);
      kreis(c, 88, y, 4.5, '#20262b');
      kreis(c, 120, y, 4.5, '#20262b');
      if (st.d.nass) for (let i = 0; i < 5; i++) { const q = (o.t * 0.4 + i / 5) % 1; c.globalAlpha = 1 - q; kreis(c, 80 + i * 12, y - 30 + q * 80, 2.6, '#68a9dd'); c.globalAlpha = 1; }
      if (st.stk) { kreis(c, 104, y, 29, '#30383f'); kreis(c, 104, y, 22, '#424c54'); c.beginPath(); c.moveTo(130, y + 6); c.bezierCurveTo(180, y + 40, 190, y + 20, 232, y + 12); c.strokeStyle = '#30383f'; c.lineWidth = 7; c.stroke(); }
      const l = o.sim.I(`${b.id}.last`);
      Bild.geraet(c, b.g.b, 278, y + 2, 1.9, st.stk && st.an && l > 0.02 ? 1 : 0, o.t, st.gd.tot);
    },
    lampe(c, S, b, st, H, o) {
      const y = H * 0.78, h = Pruefung.licht(b, st, o.sim);
      if (h > 0) { const g = c.createRadialGradient(180, y, 6, 180, y, 120); g.addColorStop(0, `rgba(255,214,120,${Math.min(0.9, h)})`); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.fillRect(0, y - 120, 360, 240); }
      kasten(c, 162, y - 58, 36, 28, '#c8cdc9', 4);
      [0, 1, 2].forEach((i) => linie(c, [[163, y - 52 + i * 8], [197, y - 49 + i * 8]], '#99a19d', 2));
      c.beginPath();
      c.moveTo(166, y - 30);
      c.bezierCurveTo(130, y + 6, 146, y + 44, 180, y + 44);
      c.bezierCurveTo(214, y + 44, 230, y + 6, 194, y - 30);
      c.fillStyle = h > 0.5 ? '#fff3c4' : h > 0 ? '#cdb87a' : '#8e9aa1';
      c.fill();
      if (st.d.tot) flaeche(c, [[168, y - 10], [186, y + 6], [176, y + 18], [192, y + 34], [182, y + 14], [194, y + 2]], '#3b4247');
    },
    herd(c, S, b, st, H, o) {
      const y = H * 0.77;
      kasten(c, 56, y - 50, 248, 106, '#20272d', 10);
      [1, 2, 3].forEach((i) => {
        const x = 98 + (i - 1) * 82, I = o.sim.I(`${b.id}.p${i}`), h = Math.min(1, (I / 8.7) ** 2);
        kreis(c, x, y - 8, 31, '#3a434a');
        for (let r = 27; r > 4; r -= 7) { c.beginPath(); c.arc(x, y - 8, r, 0, 7); c.strokeStyle = `rgb(${70 + 185 * h},${74 + 20 * h},${80 - 40 * h})`; c.lineWidth = 3.4; c.stroke(); }
        kasten(c, x - 16, y + 34, 32, 14, st[`p${i}`] ? ORANGE : '#59646c', 7);
        kreis(c, x + (st[`p${i}`] ? 9 : -9), y + 41, 5.5, '#fff');
      });
    },
    wallbox(c, S, b, st, H, o) {
      const y = H * 0.77, kw = [1, 2, 3].reduce((s, i) => s + o.sim.I(`WB.p${i}`) ** 2 * 14.375, 0) / 1000;
      kasten(c, 40, y - 54, 96, 108, '#f5f6f2', 14);
      kasten(c, 52, y - 42, 72, 34, '#1c252c', 6);
      text(c, `${Pruefung.z(kw)} kW`, 88, y - 25, 17, kw > 0.1 ? '#7ce39d' : '#7d8890', 'center', 1);
      kreis(c, 88, y + 22, 17, '#2d363d');
      if (st.an) { c.beginPath(); c.moveTo(104, y + 24); c.bezierCurveTo(150, y + 60, 170, y + 20, 208, y + 10); c.strokeStyle = '#2d363d'; c.lineWidth = 7; c.stroke(); }
      Bild.auto(c, 262, y + 26, 1.25);
    },
    bm(c, S, b, st, H, o) {
      const y = H * 0.74;
      flaeche(c, [[96, y], [330, y - 34], [330, y + 70]], st.mel ? 'rgba(240,125,26,.32)' : 'rgba(255,255,255,.09)');
      kasten(c, 52, y - 26, 54, 58, '#f5f6f2', 8);
      kreis(c, 82, y + 4, 19, '#dadfd9');
      kreis(c, 82, y + 4, 13, st.r ? '#e2502f' : '#8c979c');
      const x = st.mel ? 220 + Math.sin(o.t * 2) * 34 : 338, s = Math.sin(o.t * 9) * (st.mel ? 1 : 0);
      kreis(c, x, y - 18, 9, '#e8c1a0');
      linie(c, [[x, y - 6], [x, y + 20]], '#4f7cae', 13);
      linie(c, [[x, y + 24], [x + 7 * s, y + 48]], '#2f3c48', 6);
      linie(c, [[x, y + 24], [x - 7 * s, y + 48]], '#2f3c48', 6);
    },
    motor(c, S, b, st, H, o) {
      const y = H * 0.77, r = TEILE.motor.dreht(b, o.sim), I = Math.max(...['U', 'V', 'W'].map((p) => o.sim.I(`M1.${p}`))), z = !r && I > 0.3 ? Math.sin(o.t * 70) * 1.5 : 0;
      b.w = (b.w || 0) + r * 0.16;
      kasten(c, 58 + z, y - 40, 112, 80, '#3f6f8f', 12);
      for (let i = 0; i < 7; i++) kasten(c, 68 + z + i * 14, y - 40, 5, 80, '#35607d');
      kasten(c, 170 + z, y - 7, 34, 14, '#a5aeb3');
      kreis(c, 252, y, 50, '#5b666d');
      kreis(c, 252, y, 45, '#263037');
      c.save();
      c.translate(252, y);
      c.rotate(b.w);
      for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(4, -5); c.quadraticCurveTo(24, -22, 40, -8); c.quadraticCurveTo(24, -4, 6, 6); c.fillStyle = '#c4ccd0'; c.fill(); }
      kreis(c, 0, 0, 8, ORANGE);
      c.restore();
      c.beginPath();
      c.arc(252, y, 58, -2.3, -0.9);
      c.strokeStyle = '#e8c33a';
      c.lineWidth = 3;
      c.stroke();
      const e = [252 + Math.cos(-0.9) * 58, y + Math.sin(-0.9) * 58];
      flaeche(c, [[e[0] + 7, e[1] + 6], [e[0] - 6, e[1] + 4], [e[0] + 4, e[1] - 7]], '#e8c33a');
    },
    uv(c, S, b, st, H, o, W) {
      const y0 = H * 0.5, y = y0 + 16, h = H * 0.3;
      kasten(c, 8, y + h * 0.34, W - 16, 15, '#aab2b4', 2);
      kasten(c, 8, y + h * 0.34 + 4, W - 16, 4, '#d6dbdb');
      kasten(c, 10, y0 - 15, 124, h + 34, '#47525a', 5);
      text(c, b.tt ? 'Zuleitung, TT-Netz' : 'Zuleitung', 72, y + h * 0.42, 13, '#e8ecea', 'center', 1);
      text(c, 'immer unter Spannung', 72, y + h * 0.42 + 15, 11.5, '#f3b98a', 'center');
      TEILE.uv.lage(b).forEach(({ g, x, w }) => {
        const an = st[g.id], cx = x + w / 2;
        kasten(c, x + 2, y0 - 15, w - 4, h + 34, '#f4f5f1', 4);
        kasten(c, x + 2, y0 - 15, w - 4, 30, '#dde1dc', 4);
        if (g.art === 'FI' || g.art === 'LS') {
          const hw = g.pol === 3 ? w - 40 : g.art === 'FI' ? 40 : 24, hy = y + h * 0.36;
          kasten(c, cx - hw / 2 - 4, hy - 17, hw + 8, 38, '#c5cbc7', 4);
          kasten(c, cx - hw / 2, an ? hy - 15 : hy + 2, hw, 17, an ? (g.art === 'FI' ? '#2c5f8a' : '#20303c') : '#7d878c', 3);
          text(c, an ? 'I' : '0', cx, an ? hy - 6 : hy + 11, 12, '#fff', 'center', 1);
          text(c, g.id, cx, y + 6, 14, TINTE, 'center', 1);
          if (g.art === 'LS') { const [q, a] = Fabrik.c(b, st, g); text(c, `${q}${a}`, cx, y + h * 0.36 + 34, 14, '#2b3a45', 'center', 1); } else { text(c, '40 A  0,03 A', cx, y + h * 0.36 + 33, 11.5, '#2b3a45', 'center'); kasten(c, x + w - 20, y - 1, 14, 13, '#e8c33a', 2); text(c, 'T', x + w - 13, y + 6, 10.5, TINTE, 'center', 1); }
          if (st.schloss && st.schloss[g.id]) { kasten(c, cx - 10, hy + 0, 20, 17, '#d8321f', 3); c.beginPath(); c.arc(cx, hy + 1, 6.5, Math.PI, 0); c.strokeStyle = '#d8321f'; c.lineWidth = 3; c.stroke(); }
        } else {
          text(c, g.id, cx, y + 23, 14, TINTE, 'center', 1);
          text(c, g.art === 'SR' ? 'Stromstoß' : 'Schütz', cx, y + 37, 12, '#4c5b66', 'center');
          kasten(c, cx - 18, y + 46, 36, 24, '#20303c', 4);
          kasten(c, an ? cx + 1 : cx - 15, y + 49, 14, 18, an ? ORANGE : '#8a969d', 3);
          if (g.art === 'SR') text(c, `speist: ${g.von}`, cx, y + h - 8, 11, '#4c5b66', 'center'); else { text(c, `Haupt: ${g.von}`, cx, y + h - 12, 11.5, '#4c5b66', 'center'); text(c, 'A2 liegt auf N1', cx, y + h + 1, 11.5, '#4c5b66', 'center'); }
        }
      });
      // Zu welchem FI gehört der Automat?
      const yb = y0 + h + 28;
      TEILE.uv.lage(b).forEach(({ g, x, w }) => {
        if (g.art === 'FI') { kasten(c, x + 8, yb, w - 16, 7, FI_F[g.id], 3); }
        if (g.art === 'LS') { const f = Fabrik.fi(st, g); if (f) kasten(c, x + 5, yb, w - 10, 7, FI_F[f], 3); }
        const nm = (g.fuer || '').replace(/(Wasch|Geschirr|Abstell|Wohn|Steck)(maschine|spüler|raum|zimmer|dosen?)/, '$1- $2'); if (nm) { const z = nm.split(' '); const l = []; z.forEach((q) => { if (l.length && (`${l[l.length - 1]} ${q}`).length * 5.4 < w) l[l.length - 1] += ` ${q}`; else l.push(q); }); l.slice(0, 3).forEach((q, i) => text(c, q, x + w / 2, yb + 17 + i * 12, q.length * 5.6 > w ? 10 : 11.5, '#33424d', 'center')); } else if (g.art === 'FI') text(c, g.id, x + w / 2, yb + 17, 11.5, '#33424d', 'center');
      });
    },
  };
  const FI_F = { F1: '#2f8f6b', F2: '#b0562f' };
  ['aus', 'serie', 'wechsel', 'kreuz', 'taster'].forEach((a) => { MALE[a] = MALE.schalt; });

  function klemme(c, t, l) {
    if (t.wago) {
      const h = 34;
      kasten(c, t.x - t.w / 2 + 3, t.y - h / 2 + 3, t.w - 6, h, 'rgba(20,28,34,.18)', 6);
      kasten(c, t.x - t.w / 2 + 3, t.y - h / 2, t.w - 6, h, l.length ? 'rgba(214,226,232,.96)' : 'rgba(214,226,232,.55)', 6);
      kasten(c, t.x - t.w / 2 + 9, t.y - 5, t.w - 18, 10, l.length ? ORANGE : 'rgba(240,125,26,.4)', 3);
      return;
    }
    if (t.schiene) {
      kasten(c, t.x - t.w / 2, t.y - 9, t.w, 18, t.id === 'PE' ? '#5da546' : '#3f8bdc', 4);
      for (let x = t.x - t.w / 2 + 33; x < t.x + t.w / 2 - 6; x += 22) kreis(c, x, t.y, 4.6, 'rgba(20,28,34,.35)');
      text(c, t.n, t.x - t.w / 2 + 6, t.y + 0.5, 13, '#fff', 'left', 1);
      return;
    }
    if (t.erde) { kasten(c, t.x - t.w / 2, t.y - 9, t.w, 18, '#7a5a3e', 4); text(c, t.n, t.x, t.y, 12.5, '#fff', 'center', 1); return; }
    kasten(c, t.x - t.w / 2, t.y - 12, t.w, 24, '#aeb6b7', 4);
    kreis(c, t.x, t.y + 1, 7.5, '#6c777c');
    if (t.schraub || t.zu) linie(c, [[t.x - 4, t.y - 2], [t.x + 4, t.y + 4]], '#e9edec', 2.2); else kasten(c, t.x - 4, t.y - 3, 8, 8, '#2c353b', 2);
    if (t.n) text(c, t.n, t.x, t.y + 21, 13, t.zu ? '#e8ecea' : TINTE, 'center', 1);
  }

  function male(c, S, b, H, o) {
    const L = lage(S, b, H), st = S.b[b.id], { W, kl, an, enden } = L;
    kasten(c, 0, 0, W, H, '#5d6b75');
    kasten(c, 5, 16, W - 10, H - (b.art === 'dose' && an.length > 1 ? 32 : 20), GRAU, 14);
    MALE[b.art](c, S, b, st, H, o, W);
    kl.forEach((t) => { if (!t.wago && !t.schiene) klemme(c, t, enden.filter((x) => x.kl === t.id)); });
    kl.forEach((t) => { if (t.wago || t.schiene) klemme(c, t, enden.filter((x) => x.kl === t.id)); });
    // Mäntel mit Beschriftung
    an.forEach((q, nr) => {
      const y = q.r > 0 ? 0 : H - 28, n = Object.keys(q.k.adern).length, hell = o.wahl && o.wahl.k === q.k.id && !o.wahl.f;
      if (hell) kasten(c, q.x - n * 3.4 - 7, y - 2, n * 6.8 + 14, 32, ORANGE, 6);
      kasten(c, q.x - n * 3.4 - 3, y, n * 6.8 + 6, 28, verlauf(c, q.x - 20, 0, q.x + 20, 0, '#f6f7f4', '#c2c8c5'), 4);
      const name = Anlagen[S.anl].box[q.zu].name, s = q.r > 0 ? 38 + (b.art === 'uv' && nr % 2 ? 18 : 0) : H - 38;
      c.font = '700 12.5px "Barlow Semi Condensed",system-ui,sans-serif';
      const br = c.measureText(name).width + 12;
      q.schild = [Math.max(6, Math.min(W - br - 6, q.x - br / 2)), s - 8, br, 17];
    });
    enden.slice().sort((p, q) => (q.kl ? 1 : 0) - (p.kl ? 1 : 0)).forEach((x) => {
      if (o.zieh && o.zieh.x.k === x.k && o.zieh.x.f === x.f) return;
      ader(c, x, { hell: o.wahl && o.wahl.k === x.k.id && o.wahl.f === x.f });
    });
    an.forEach((q) => {
      const [x, y, w, h] = q.schild;
      kasten(c, x, y, w, h, '#1b2630', 4);
      text(c, Anlagen[S.anl].box[q.zu].name, x + w / 2, y + h / 2 + 0.5, 12.5, '#fff', 'center', 1);
      if (q.k.roh && q.k.roh[q.e]) { const n = Object.keys(q.k.adern).length; kasten(c, q.x - n * 3.4 - 3, q.r > 0 ? 46 : H - 96, n * 6.8 + 6, 50, verlauf(c, q.x - 20, 0, q.x + 20, 0, '#f6f7f4', '#c2c8c5'), 4); }
    });
    if (st.br) { linie(c, [[180, H * 0.46], [218, H * 0.41], [256, H * 0.46]], '#8f949c', 5); }
    if (o.zieh) { const x = { ...o.zieh.x, x: o.zieh.q[0], y: o.zieh.q[1] }; const z = ziel(L, o.zieh.q); if (z) { c.strokeStyle = ORANGE; c.lineWidth = 3; c.beginPath(); c.roundRect(z.x - z.w / 2 - 4, z.y - 20, z.w + 8, 40, 8); c.stroke(); } ader(c, x, { hell: 1 }); }
    if (o.waerme) {
      c.globalAlpha = 0.72;
      kasten(c, 0, 0, W, H, '#1c1450');
      c.globalAlpha = 1;
      const fleck = (x, y, P) => { const T = Math.min(320, 21 + P * 2.1), q = Math.min(1, (T - 21) / 120); if (q < 0.03) return; const g = c.createRadialGradient(x, y, 1, x, y, 16 + 34 * q); g.addColorStop(0, q > 0.5 ? '#fffbe0' : '#ff9d3c'); g.addColorStop(0.4, q > 0.5 ? '#ffb02e' : '#c2387a'); g.addColorStop(1, 'rgba(70,20,130,0)'); c.fillStyle = g; c.fillRect(x - 54, y - 54, 108, 108); text(c, `${Math.round(T)} °C`, x, y - 24, 15, '#fff', 'center', 1); };
      enden.forEach((x) => { const r = x.k.adern[x.f][`r${x.e}`]; if (x.kl && r > 0.001 && r < 1e6) fleck(x.x, x.y, o.sim.I(`${x.k.id}.${x.f}.k${x.e}`) ** 2 * r); });
      if (b.art === 'uv' && st.nz > 0.01) fleck(119, H * 0.5, Math.min(300, o.sim.I('UV.nz') ** 2 * st.nz));
      if (b.art === 'uv') TEILE.uv.lage(b).forEach(({ g, x, w }) => { if (g.art === 'LS') fleck(x + w / 2, H * 0.62, Math.max(...[0, 1, 2].map((i) => o.sim.I(`UV.${g.id}.${i}`))) ** 2 * 0.012); });
    }
    (o.sonden || []).forEach((s, i) => {
      if (!s || s.box !== b.id) return;
      const [x, y] = ortSonde(L, s, i);
      const f = i ? '#15191d' : '#e02f1f', dx = i ? 30 : -30;
      linie(c, [[x + dx, y + 58], [x, y]], 'rgba(20,28,34,.3)', 10);
      linie(c, [[x + dx, y + 56], [x + dx * 0.3, y + 17]], f, 11);
      linie(c, [[x + dx * 0.3, y + 17], [x, y]], '#cfd6d8', 3.5);
      kreis(c, x, y, 3.5, '#fff');
    });
    if (o.zange && o.zange.box === b.id) {
      const q = an.find((p) => p.k.id === o.zange.k), x = enden.find((p) => p.k.id === o.zange.k && p.f === o.zange.f);
      const [px, py] = o.zange.f && x ? punkt(weg(x), 0.45) : q ? [q.x, q.y + q.r * 20] : [0, 0];
      c.beginPath(); c.arc(px, py, 19, 0, 7); c.strokeStyle = '#e02f1f'; c.lineWidth = 8; c.stroke();
      kasten(c, px + 17, py - 9, 34, 18, '#20262b', 5);
    }
    return L;
  }
  function ortSonde(L, s, i) {
    if (s.frei) { const x = L.enden.find((e) => e.k.id === s.k && e.f === s.f); return x ? [x.x, x.y] : [-99, -99]; }
    const t = L.kl.find((k) => k.id === s.kl);
    if (!t) return [-99, -99];
    return t.schiene ? [Math.min(t.x + t.w / 2 - 12, Math.max(t.x - t.w / 2 + 36, s.x || t.x)), t.y] : [t.x + (i ? 5 : -5), t.y + 3];
  }

  const imKasten = (t, q, m = 8) => Math.abs(q[0] - t.x) < t.w / 2 + m && Math.abs(q[1] - t.y) < (t.wago ? 24 : 18) + m;
  /** Klemme, in die eine Ader an dieser Stelle fallen würde. */
  function ziel(L, q) {
    const l = L.kl.filter((t) => t.max && imKasten(t, q, 9));
    return l.sort((a, b) => Math.hypot(a.x - q[0], a.y - q[1]) - Math.hypot(b.x - q[0], b.y - q[1]))[0] || null;
  }
  /** Was liegt unter dem Finger? Zum Ziehen gilt das nächste Aderende, zum Tippen die Klemme. */
  function griff(L, q) {
    let best = null, d = 27;
    L.enden.forEach((x) => { const m = Math.hypot(x.x - q[0], x.y - x.q.r * 7 - q[1]); if (m < d) { d = m; best = x; } });
    return best;
  }
  const klemmeBei = (L, q) => L.kl.filter((t) => imKasten(t, q, t.schiene ? 1 : 5)).sort((a, b) => Math.hypot(a.x - q[0], (a.y - q[1]) * 2) - Math.hypot(b.x - q[0], (b.y - q[1]) * 2))[0] || null;
  function aderBei(L, q) {
    let best = null, d = 13;
    L.enden.forEach((x) => { const w = weg(x); for (let t = 0; t <= 1; t += 0.05) { const p = punkt(w, t), m = Math.hypot(p[0] - q[0], p[1] - q[1]); if (m < d) { d = m; best = x; } } });
    return best;
  }
  const mantelBei = (L, q, H) => L.an.find((k) => (k.r > 0 ? q[1] < 47 : q[1] > H - 47) && Math.abs(q[0] - k.x) < 34) || null;

  /** Schaltflächen im Bild: [x, y, w, h, Tat] */
  function tasten(b, st, H) {
    const y = H * 0.76;
    if (b.art === 'serie') return [[136, y - 46, 44, 92, 'a'], [180, y - 46, 44, 92, 'b']];
    if (['aus', 'wechsel', 'kreuz'].includes(b.art)) return [[132, y - 46, 96, 92, 'a']];
    if (b.art === 'taster') return [[132, y - 46, 96, 92, 'p']];
    if (b.art === 'tk') return [[122, y - 34, 58, 68, 'p0'], [180, y - 34, 58, 68, 'p1']];
    if (b.art === 'herd') return [1, 2, 3].map((i) => [58 + (i - 1) * 82, y - 42, 80, 100, `p${i}`]);
    if (b.art === 'steck') return [[48, y - 50, 112, 112, 'stk'], [220, y - 44, 116, 100, 'an']];
    if (b.art === 'wallbox') return [[40, y - 50, 300, 108, 'an']];
    if (b.art === 'bm') return [[110, y - 56, 246, 112, 'mel']];
    if (b.art === 'uv') { const o = H * 0.5 + 22, h = H * 0.3; return TEILE.uv.lage(b).map(({ g, x, w }) => [x, o, w, h, g.id]); }
    return [];
  }
  window.Dosen = { lage, male, tasten, griff, klemmeBei, aderBei, mantelBei, ziel, kabelAn, ADER, ORANGE };
})();
