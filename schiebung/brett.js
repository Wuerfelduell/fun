/* Das Nagelbrett: Nägel, angeschraubte Teile und der Fall der Kugel. Ohne Bildschirm, läuft auch in Node.
   Maße in Brettpunkten: 360 breit, Fächer ab y = 352. Die Quoten und die echte Kugel benutzen denselben Code. */
(() => {
  const B = 360, LINKS = 8, RECHTS = 352, FACH_Y = 354, BODEN = 424, FAECHER = 7, FB = (RECHTS - LINKS) / FAECHER;
  const DT = 1 / 120;
  const Z = {
    g: 760, vmax: 380, r: 7, prall: 0.4, gummiPrall: 0.8, quer: 2.5, daempf: 0.72,
    latte: 56, quirl: 46, quirlTempo: 5.5, pilz: 12, pilzStoss: 300,
    kaugummi: 11, klebt: 0.7, zaeh: 1.3, magnetWeite: 88, magnetKraft: 1500, magnetR: 8, akku: 0.8,
    foehnHalb: 27, foehnKraft: 1500, foehnWeite: 250, zange: 30, rinneSchritt: 60, rinneStreu: 9,
  };

  function zufall(s) {
    let a = s >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------- Bretter ---------- */
  function reihen(weg) {
    const n = [];
    for (let j = 0; j < 9; j++) for (let x = 180 - (j % 2 ? 3 : 3.5) * 42.6; x < 340; x += 42.6) {
      const y = 86 + j * 30.5;
      if (!weg || !weg(x, y, j)) n.push([Math.round(x * 10) / 10, y]);
    }
    return n;
  }
  const nah = (x, y, a, b, r) => (x - a) ** 2 + (y - b) ** 2 < r * r;
  const fest = (t, x, y, w = 0) => ({ t, x, y, w, wer: -1 });
  const BRETTER = {
    klassik: { name: 'Das Brave', neu: () => ({ naegel: reihen(), teile: [] }) },
    pilze: { name: 'Pilzwald', neu: () => { const p = [[95, 170], [265, 170], [180, 255]]; return { naegel: reihen((x, y) => p.some((q) => nah(x, y, q[0], q[1], 31))), teile: p.map((q) => fest('pilz', q[0], q[1])) }; } },
    trichter: { name: 'Zwei Trichter', neu: () => { const p = [[58, 196, 0.62], [142, 196, -0.62], [218, 196, 0.62], [302, 196, -0.62]]; return { naegel: reihen((x, y) => p.some((q) => nah(x, y, q[0], q[1], 40))), teile: p.map((q) => fest('latte', ...q)) }; } },
    muehle: { name: 'Die Mühle', neu: () => { const p = [[112, 208, 1], [248, 208, -1]]; return { naegel: reihen((x, y) => p.some((q) => nah(x, y, q[0], q[1], 38))), teile: p.map((q) => fest('quirl', ...q)) }; } },
    luecke: { name: 'Zahnlücke', neu: () => ({ naegel: reihen((x, y) => Math.abs(x - 180 - Math.sin(y / 42) * 62) < 32 && y > 100 && y < 310), teile: [] }) },
    dach: { name: 'Das Dach', neu: () => { const p = [[122, 150, -0.62], [238, 150, 0.62], [66, 262, 0.6], [294, 262, -0.6]]; return { naegel: reihen((x, y) => p.some((q) => nah(x, y, q[0], q[1], 40))), teile: p.map((q) => fest('latte', ...q)) }; } },
  };
  function neu(art, rnd) {
    const b = BRETTER[art].neu(); b.art = art; b.rinne = [120, 150, 180, 210, 240][Math.floor(rnd() * 5)]; return b;
  }

  /* ---------- Teile ---------- */
  /* dreh: Zahl der Stellungen. Latte: Neigung w im Bogenmaß, Quirl: Drehrichtung w. */
  const TEILE = {
    latte: { name: 'Latte', tut: 'Die Kugel rutscht darauf ab.', dreh: 1 },
    pilz: { name: 'Prallpilz', tut: 'Schleudert die Kugel weg.' },
    kaugummi: { name: 'Kaugummi', tut: 'Klebt kurz fest, macht die Kugel träge.' },
    magnet: { name: 'Magnet', tut: 'Zieht die Kugel an, bis der Akku leer ist.' },
    quirl: { name: 'Quirl', tut: 'Dreht sich und schaufelt zur Seite.', dreh: 1 },
    foehn: { name: 'Föhn', tut: 'Bläst von der Wand her quer übers Brett.' },
    zange: { name: 'Zange', tut: 'Reißt Nägel und Teile im Kreis heraus.' },
    rinne: { name: 'Schieber', tut: 'Schiebt den Einwurf ein Stück zur Seite.' },
  };
  const stelle = (t) => t === 'latte' ? 0.6 : t === 'quirl' ? 1 : 0;
  function klemme(b, p) {
    const c = (v, a, z) => Math.max(a, Math.min(z, v));
    if (p.t === 'rinne') { p.x = c(p.x, Math.max(60, b.rinne - Z.rinneSchritt), Math.min(300, b.rinne + Z.rinneSchritt)); p.y = 40; }
    else if (p.t === 'foehn') { p.w = p.x < B / 2 ? 1 : -1; p.x = p.w > 0 ? 14 : B - 14; p.y = c(p.y, 100, 315); }
    else { const r = p.t === 'latte' || p.t === 'quirl' ? 30 : 20; p.x = c(p.x, LINKS + r, RECHTS - r); p.y = c(p.y, 92, 322); }
    return p;
  }
  /* Zu dicht an einem anderen Teil geht nicht, sonst könnte man das Brett zumauern. */
  function passt(b, p) {
    if (p.t === 'zange') return true;
    if (p.t === 'rinne') return Math.abs(p.x - b.rinne) > 4;
    if (p.t === 'foehn') return !b.teile.some((q) => q.t === 'foehn' && q.w === p.w && Math.abs(q.y - p.y) < 40);
    return !b.teile.some((q) => q.t !== 'foehn' && nah(q.x, q.y, p.x, p.y, q.t === 'latte' && p.t === 'latte' ? 52 : 40));
  }
  /* Ein Teil braucht Luft: Nägel, zwischen denen und dem Teil die Kugel stecken bliebe, kommen heraus. */
  const LUFT = { pilz: 31, kaugummi: 22, magnet: 27, quirl: 34 };
  function imWeg(p, x, y) {
    if (p.t === 'zange') return gezwickt(p, x, y);
    if (p.t !== 'latte') return LUFT[p.t] ? nah(p.x, p.y, x, y, LUFT[p.t]) : false;
    const c = Math.cos(p.w), s = Math.sin(p.w), u = Math.max(-Z.latte / 2, Math.min(Z.latte / 2, (x - p.x) * c + (y - p.y) * s));
    return nah(p.x + u * c, p.y + u * s, x, y, 23);
  }
  const gezwickt = (p, x, y) => nah(p.x, p.y, x, y, Z.zange);
  function schraube(b, p) {
    if (p.t === 'rinne') b.rinne = p.x;
    else if (p.t === 'zange') b.teile = b.teile.filter((q) => !gezwickt(p, q.x, q.y));
    else b.teile.push({ t: p.t, x: p.x, y: p.y, w: p.w || 0, wer: p.wer });
    b.naegel = b.naegel.filter((n) => !imWeg(p, n[0], n[1]));
    return b;
  }
  const kopie = (b) => ({ art: b.art, rinne: b.rinne, naegel: b.naegel, teile: b.teile.slice() });

  /* ---------- Fall ---------- */
  const ZELLE = 20, SP = Math.ceil(B / ZELLE) + 1, ZL = 24;
  /* Bereitet ein Brett für viele Kugeln vor: Kreise und Strecken in ein Raster einsortiert. */
  function bau(b, o = {}) {
    const m = { r: Z.r, prall: o.gummi ? Z.gummiPrall : Z.prall, daempf: o.gummi ? 0.9 : Z.daempf, rinne: b.rinne, kreise: [], strecken: [], quirle: [], magnete: [], foehne: [], raster: [] };
    for (const n of b.naegel) m.kreise.push({ x: n[0], y: n[1], r: 3.6, art: 0 });
    for (let i = 1; i < FAECHER; i++) m.kreise.push({ x: LINKS + i * FB, y: FACH_Y, r: 3, art: 3 });
    b.teile.forEach((p, i) => {
      if (p.t === 'pilz') m.kreise.push({ x: p.x, y: p.y, r: Z.pilz, art: 1, teil: i });
      else if (p.t === 'kaugummi') m.kreise.push({ x: p.x, y: p.y, r: Z.kaugummi, art: 2, teil: i });
      else if (p.t === 'magnet') { m.kreise.push({ x: p.x, y: p.y, r: Z.magnetR, art: 0, teil: i }); m.magnete.push({ x: p.x, y: p.y, nr: m.magnete.length }); }
      else if (p.t === 'latte') { const c = Math.cos(p.w) * Z.latte / 2, s = Math.sin(p.w) * Z.latte / 2; m.strecken.push({ x: p.x, y: p.y, c, s, teil: i }); }
      else if (p.t === 'quirl') m.quirle.push({ x: p.x, y: p.y, w: p.w, teil: i });
      else if (p.t === 'foehn') m.foehne.push({ y: p.y, w: p.w });
    });
    for (let j = 0; j < ZL; j++) for (let i = 0; i < SP; i++) {
      const cx = (i + 0.5) * ZELLE, cy = (j + 0.5) * ZELLE, l = m.kreise.filter((k) => nah(k.x, k.y, cx, cy, k.r + m.r + ZELLE * 0.72));
      m.raster.push(l.length ? l : null);
    }
    return m;
  }
  function kugel(m, rnd) {
    return { x: m.rinne + (rnd() * 2 - 1) * Z.rinneStreu, y: 56, vx: (rnd() - 0.5) * 24, vy: 40, t: rnd() * 6, alter: 0, fest: 0, los: 0, zaeh: 0, kaut: null, akku: m.magnete.map(() => Z.akku), hoch: 56, seit: 0, stoesse: 0, geist: false, fach: -1, neu: null };
  }
  function strecke(k, x, y, c, s, dicke, prall, wv) {
    const dx = k.x - x, dy = k.y - y, ll = c * c + s * s, u = Math.max(-1, Math.min(1, (dx * c + dy * s) / ll));
    const px = dx - u * c, py = dy - u * s, d2 = px * px + py * py, R = Z.r + dicke;
    if (d2 >= R * R || d2 === 0) return false;
    const d = Math.sqrt(d2), nx = px / d, ny = py / d; k.x += nx * (R - d); k.y += ny * (R - d);
    const wx = -wv * u * s, wy = wv * u * c, vn = (k.vx - wx) * nx + (k.vy - wy) * ny;
    if (vn < 0) { k.vx -= (1 + prall) * vn * nx; k.vy -= (1 + prall) * vn * ny; return vn < -40; }
    return false;
  }
  /* Ein Zeitschritt. melde(art, x, y, teil) nur für Bild und Ton. */
  function schritt(m, k, rnd, melde) {
    k.t += DT; k.alter += DT;
    if (k.fest > 0) {
      k.fest -= DT; if (k.fest <= 0) { k.zaeh = Z.zaeh; k.vx = 0; k.vy = 0; k.seit = 0; }
      return;
    }
    k.vy += Z.g * DT; k.vx *= 1 - (k.zaeh > 0 ? 9 : Z.quer) * DT; if (k.zaeh > 0) k.zaeh -= DT;
    for (let i = 0; i < m.magnete.length; i++) {
      const q = m.magnete[i]; if (k.akku[i] <= 0) continue;
      const dx = q.x - k.x, dy = q.y - k.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < Z.magnetWeite) {
        const a = Z.magnetKraft * (1 - d / Z.magnetWeite) * DT / (d + 1); k.vx += dx * a; k.vy += dy * a;
        if (d < 26) { k.akku[i] -= DT; k.vx *= 0.985; k.vy *= 0.985; if (k.akku[i] <= 0 && melde) melde('akku', q.x, q.y); }
      }
    }
    for (const f of m.foehne) if (Math.abs(k.y - f.y) < Z.foehnHalb) {
      const d = f.w > 0 ? k.x - LINKS : RECHTS - k.x; if (d < Z.foehnWeite) k.vx += f.w * Z.foehnKraft * (1 - d / Z.foehnWeite) * DT;
    }
    const v = Math.sqrt(k.vx * k.vx + k.vy * k.vy); if (v > Z.vmax) { k.vx *= Z.vmax / v; k.vy *= Z.vmax / v; }
    k.x += k.vx * DT; k.y += k.vy * DT;
    if (k.x < LINKS + m.r) { k.x = LINKS + m.r; k.vx = Math.abs(k.vx) * 0.6; } else if (k.x > RECHTS - m.r) { k.x = RECHTS - m.r; k.vx = -Math.abs(k.vx) * 0.6; }
    if (k.y < 30) { k.y = 30; k.vy = Math.abs(k.vy); }

    if (k.y > FACH_Y + 9) {
      if (k.fach < 0) { k.fach = Math.max(0, Math.min(FAECHER - 1, Math.floor((k.x - LINKS) / FB))); if (melde) melde('fach', k.x, k.y); }
      const a = LINKS + k.fach * FB + m.r + 2, z = a + FB - 2 * m.r - 4;
      if (k.x < a) { k.x = a; k.vx = Math.abs(k.vx) * 0.5; } else if (k.x > z) { k.x = z; k.vx = -Math.abs(k.vx) * 0.5; }
      if (k.y > BODEN - m.r) { k.y = BODEN - m.r; k.vy = k.vy > 60 ? -k.vy * 0.35 : 0; k.vx *= 0.8; }
      return;
    }
    if (!k.geist) {
      const l = m.raster[Math.floor(k.y / ZELLE) * SP + Math.floor(k.x / ZELLE)];
      if (l) for (let i = 0; i < l.length; i++) {
        const q = l[i], dx = k.x - q.x, dy = k.y - q.y, R = q.r + m.r, d2 = dx * dx + dy * dy;
        if (d2 >= R * R) { if (k.kaut === q) k.kaut = null; continue; }
        if (q.art === 2) {
          if (k.kaut === q || k.los & (1 << q.teil)) continue;
          k.kaut = q; k.los |= 1 << q.teil; k.fest = Z.klebt; if (melde) melde('klebt', q.x, q.y, q.teil); return;
        }
        const d = Math.sqrt(d2) || 0.01, w = (rnd() - 0.5) * 0.24, nx = dx / d - w * dy / d, ny = dy / d + w * dx / d;
        k.x = q.x + dx / d * R; k.y = q.y + dy / d * R;
        const vn = k.vx * nx + k.vy * ny;
        if (vn < 0) {
          k.vx -= (1 + m.prall) * vn * nx; k.vy -= (1 + m.prall) * vn * ny;
          if (q.art === 1) { const s = Z.pilzStoss - (k.vx * nx + k.vy * ny); if (s > 0) { k.vx += s * nx; k.vy += s * ny; } if (melde) melde('pilz', q.x, q.y, q.teil); }
          else if (vn < -30) k.vx *= k.zaeh > 0 ? 0.4 : m.daempf;
          if (q.art !== 1 && melde && vn < -40) melde('nagel', q.x, q.y, -vn);
        }
      }
      for (const s of m.strecken) if (strecke(k, s.x, s.y, s.c, s.s, 3.5, m.prall * 0.45, 0) && melde) melde('holz', k.x, k.y);
      for (const q of m.quirle) if (nah(k.x, k.y, q.x, q.y, 34)) {
        const wv = q.w * Z.quirlTempo, a = wv * k.t, c = Math.cos(a) * Z.quirl / 2, s = Math.sin(a) * Z.quirl / 2;
        const t1 = strecke(k, q.x, q.y, c, s, 3, 0.35, wv), t2 = strecke(k, q.x, q.y, -s, c, 3, 0.35, wv);
        if ((t1 || t2) && melde) melde('quirl', k.x, k.y);
      }
    }
    /* Steckt sie fest, wird gerüttelt. Hilft das nicht, fällt sie einfach durch. */
    if (k.y > k.hoch + 5) { k.hoch = k.y; k.seit = 0; } else if ((k.seit += DT) > 1.5) {
      k.seit = 0; k.stoesse++; k.vx = (rnd() < 0.5 ? -1 : 1) * (120 + rnd() * 120); k.vy = -150 - rnd() * 60; k.hoch = k.y;
      if (k.stoesse > 4) k.geist = true;
      if (melde) melde('ruettel', k.x, k.y);
    }
  }
  /* n Kugeln fallen lassen und zählen, wo sie landen. */
  function zaehle(m, n, rnd, zahl = new Array(FAECHER).fill(0)) {
    for (let i = 0; i < n; i++) { const k = kugel(m, rnd); let s = 0; while (k.fach < 0 && s++ < 9000) schritt(m, k, rnd); zahl[k.fach < 0 ? 3 : k.fach]++; }
    return zahl;
  }
  const api = { B, LINKS, RECHTS, FACH_Y, BODEN, FAECHER, FB, DT, Z, zufall, BRETTER, TEILE, neu, stelle, klemme, passt, gezwickt, imWeg, schraube, kopie, bau, kugel, schritt, zaehle };
  if (typeof module !== 'undefined') module.exports = api; else window.Brett = api;
})();
