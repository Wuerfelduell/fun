/* Was in den Dosen steckt: Klemmen, innere Verbindungen und was sich von selbst schaltet.
   netz(b, st, add, K, opt)   Bauteile fürs Netz, K('L') ist der Knoten der Klemme L
   folge(b, st, sim, meld)    schaltet nach, true heißt: noch einmal rechnen
   klemmen(b, st, H)          [{ id, x, y, w, max, n, schraub }] im offenen Bild, Breite aus breite(b)
   st ist der Zustand des Kastens, st.d seine Defekte, st.gd die Defekte des angesteckten Geräts. */
(() => {
  const R = (P) => 230 * 230 / P;
  const reihe = (ids, y, x0, dx, plus = {}) => ids.map(([id, n], i) => ({ id, n: n === undefined ? id : n, x: x0 + i * dx, y, w: 34, max: 2, ...plus }));
  const phasen = ['L1', 'L2', 'L3'];
  const schieneVon = (b, fi) => (fi ? `N${fi.slice(1)}` : 'N0');

  const FABRIK = {
    c: (b, st, g) => (st.ls && st.ls[g.id] ? st.ls[g.id] : [g.c, g.a]),
    fi: (st, g) => (st.fi && g.id in st.fi ? st.fi[g.id] : g.fi),
    schienen: (b) => { const f = b.geraete.filter((g) => g.art === 'FI').map((g) => schieneVon(b, g.id)); return f.length ? f : ['N0']; },
    breiteVon: (g) => ({ FI: 86, LS: g.pol === 3 ? 126 : 50, SR: 92, SCH: 150 }[g.art]),
  };

  const schalter = (kl, netz, rest) => ({ breite: () => 360, klemmen: (b, st, H) => reihe(kl, H * 0.5, 180 - (kl.length - 1) * 38, 76), netz, ...rest });
  const TEILE = {
    // ---------- Verteiler ----------
    uv: {
      breite: (b) => Math.max(360, 142 + b.geraete.reduce((s, g) => s + FABRIK.breiteVon(g), 0) + 14),
      /** Lage der Geräte auf der Schiene. */
      lage(b) { let x = 142; return b.geraete.map((g) => { const w = FABRIK.breiteVon(g), o = { g, x, w }; x += w; return o; }); },
      klemmen(b, st, H) {
        const W = TEILE.uv.breite(b), l = reihe([['L1'], ['L2'], ['L3'], ['N']], H * 0.5, 26, 31, { max: 0, w: 26, zu: 1 }), s = FABRIK.schienen(b), sb = (W - 24) / s.length;
        l.push({ id: 'PE', n: 'PE', x: W / 2, y: H * 0.24, w: W - 24, max: 12, schiene: 1, schraub: 1 });
        s.forEach((n, i) => l.push({ id: n, n, x: 12 + sb * (i + 0.5), y: H * 0.345, w: sb - 10, max: 9, schiene: 1, schraub: 1 }));
        if (b.tt) l.push({ id: 'E', n: 'Erdreich', x: 70, y: H * 0.93, w: 90, max: 0, erde: 1 });
        TEILE.uv.lage(b).forEach(({ g, x, w }) => {
          const y = H * 0.5, k = (id, n, dx, plus) => l.push({ id, n, x: x + dx, y, w: 32, max: 2, schraub: 1, ...plus });
          if (g.art === 'LS') { if (g.pol === 3) [1, 2, 3].forEach((i) => k(`${g.id}.${i}`, '', i * 42 - 21)); else k(g.id, '', w / 2); }
          if (g.art === 'SR') { k(`${g.id}.A1`, 'A1', 24); k(`${g.id}.2`, '2', 68); }
          if (g.art === 'SCH') [['A1', 'A1/14'], ['13', '13'], ['T1', 'T1'], ['T2', 'T2'], ['T3', 'T3']].forEach(([i, n], j) => k(`${g.id}.${i}`, n, 16 + j * 29.5, { w: 26 }));
        });
        return l;
      },
      netz(b, st, add, K) {
        const u = Netz.PHASE;
        add('E', 'TR', 1.5);
        phasen.forEach((p) => add('TR', K(p), 0.18, `${b.id}.${p}`, u[p]));
        add('TR', K('N'), 0.15);
        add(K('PE'), 'E', st.re || b.re || 10);
        if (!b.tt) add(K('N'), K('PE'), 0.004);
        add(K('N'), K('N0'), st.nz || 0.004, `${b.id}.nz`);
        b.geraete.forEach((g) => {
          const i = g.id, d = (st.d && st.d[i]) || {};
          if (g.art === 'FI' && st[i]) [...phasen, 'N'].forEach((p) => add(K(p === 'N' ? 'N0' : p), K(p === 'N' ? schieneVon(b, i) : `${i}.${p}`), 0.004, `${b.id}.${i}.${p}`));
          if (g.art === 'LS' && st[i]) {
            const f = FABRIK.fi(st, g), ein = (p) => K(f ? `${f}.${p}` : p);
            if (g.pol === 3) phasen.forEach((p, n) => { if (d.pol !== n + 1) add(ein(p), K(`${i}.${n + 1}`), 0.006, `${b.id}.${i}.${n}`); });
            else if (!d.pol) add(ein(g.ph), K(i), 0.006, `${b.id}.${i}.0`);
          }
          if (g.art === 'SR') { add(K(`${i}.A1`), K(g.n), 9000); if (st[i]) add(K(g.von), K(`${i}.2`), 0.01); }
          if (g.art === 'SCH') {
            add(K(`${i}.A1`), K(g.n), 6000);
            if (st[i]) { [1, 2, 3].forEach((n) => add(K(`${g.von}.${n}`), K(`${i}.T${n}`), 0.01)); if (!d.hilf) add(K(`${i}.13`), K(`${i}.A1`), 0.02); }
          }
        });
      },
      folge(b, st, sim, meld) {
        let neu = false;
        b.geraete.forEach((g) => {
          const i = g.id, d = (st.d && st.d[i]) || {};
          if (g.art === 'FI' && st[i] && !d.tot) {
            const s = [...phasen, 'N'].map((p) => sim.Iz(`${b.id}.${i}.${p}`)).reduce((a, q) => [a[0] + q[0], a[1] + q[1]], [0, 0]), id = Math.hypot(...s);
            if (id > (d.ia || 21) / 1000) { st[i] = 0; meld.push({ t: 'FI', id: i, wert: id }); neu = true; }
          }
          if (g.art === 'LS' && st[i]) {
            const [c, a] = FABRIK.c(b, st, g), I = Math.max(...[0, 1, 2].map((n) => sim.I(`${b.id}.${i}.${n}`)));
            if (I > a * 1.45) { st[i] = 0; meld.push({ t: 'LS', id: i, wert: I, kurz: I > a * (c === 'C' ? 10 : 5) }); neu = true; }
          }
          if (g.art === 'SR' || g.art === 'SCH') {
            const u = sim.U(`${b.id}:${i}.A1`, `${b.id}:${g.n}`), zieht = u > (st[`${i}sp`] ? 100 : 160);
            if (zieht !== !!st[`${i}sp`]) {
              st[`${i}sp`] = zieht ? 1 : 0;
              if (d.tot) return;
              if (g.art === 'SCH') { st[i] = zieht ? 1 : 0; neu = true; } else if (zieht) { st[i] = st[i] ? 0 : 1; neu = true; }
              if (neu) meld.push({ t: 'klack', id: i });
            }
          }
        });
        return neu;
      },
    },
    // ---------- Abzweigdose ----------
    dose: {
      breite: () => 360,
      klemmen: (b, st, H) => { const sp = b.n > 6 ? 4 : 3, dx = sp === 4 ? 88 : 116; return Array.from({ length: b.n }, (_, i) => ({ id: `w${i + 1}`, n: '', x: 180 + ((i % sp) - (sp - 1) / 2) * dx, y: H * (0.42 + Math.floor(i / sp) * 0.18), w: dx - 12, max: 5, wago: 1 })); },
      netz: () => {},
    },
    // ---------- Schalter ----------
    aus: schalter([['L'], ['1', '↗']], (b, st, add, K) => { if ((st.a || st.d.zu) && !st.d.auf) add(K('L'), K('1'), 0.02); else if (st.d.glimm) add(K('L'), K('1'), 3.3e5); }),
    serie: schalter([['1', '↗1'], ['L'], ['2', '↗2']], (b, st, add, K) => { if (st.a && !st.d.auf) add(K('L'), K('1'), 0.02); if (st.b) add(K('L'), K('2'), 0.02); }),
    wechsel: schalter([['1', '↗1'], ['L'], ['2', '↗2']], (b, st, add, K) => { if (!st.d.auf || !st.a) add(K('L'), K(st.a ? '2' : '1'), 0.02); }),
    kreuz: schalter([['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']], (b, st, add, K) => { add(K('1'), K(st.a ? '4' : '3'), 0.02); add(K('2'), K(st.a ? '3' : '4'), 0.02); }),
    taster: schalter([['L'], ['1', '↗']], (b, st, add, K) => { if ((st.p || st.d.zu) && !st.d.auf) add(K('L'), K('1'), 0.02); }),
    tk: schalter([['0a', '1'], ['0b', '2 / 3'], ['1b', '4']], (b, st, add, K) => { if (!st.p0) add(K('0a'), K('0b'), 0.02); if ((st.p1 || st.d.zu) && !st.d.auf) add(K('0b'), K('1b'), 0.02); }),
    // ---------- Verbraucher ----------
    steck: {
      breite: () => 360,
      klemmen: (b, st, H) => reihe([['L'], ['PE', '⏚'], ['N']], H * 0.46, 104, 76),
      netz(b, st, add, K, opt) {
        if (st.br) add(K('N'), K('PE'), 0.01);
        if (st.d.nass) add(K('L'), K('PE'), st.d.nass);
        if (st.d.npe) add(K('N'), K('PE'), st.d.npe);
        if (!st.stk || opt.ohneLast) return;
        if (st.an && !st.gd.tot) { add(K('L'), K('N'), R(b.g.P), `${b.id}.last`); if (b.g.leck) add(K('L'), K('PE'), 230 / b.g.leck * 1000); }
        if (st.gd.koerper && st.an) add(K('L'), K('PE'), st.gd.koerper);
      },
      folge(b, st, sim, meld) {
        if (!st.stk || st.gd.tot || !b.g.elek || sim.U(`${b.id}:L`, `${b.id}:N`) < 285) return false;
        st.gd.tot = 1;
        meld.push({ t: 'rauch', id: b.id, n: b.g.n });
        return true;
      },
    },
    lampe: {
      breite: () => 360,
      klemmen: (b, st, H) => reihe([['L'], ['PE', '⏚'], ['N']], H * 0.46, 104, 76),
      netz(b, st, add, K, opt) { if (!opt.ohneLast && !st.d.tot) add(K('L'), K('N'), R(b.P || 12), `${b.id}.last`); if (st.d.koerper) add(K('L'), K('PE'), st.d.koerper); },
    },
    herd: {
      breite: () => 360,
      klemmen: (b, st, H) => reihe([['L1'], ['L2'], ['L3'], ['N'], ['PE', '⏚']], H * 0.46, 48, 66, { schraub: 1 }),
      netz(b, st, add, K, opt) { if (!opt.ohneLast) phasen.forEach((p, i) => { if (st[`p${i + 1}`]) add(K(p), K('N'), R(2000), `${b.id}.p${i + 1}`); }); if (st.d.koerper) add(K('L1'), K('PE'), st.d.koerper); },
    },
    wallbox: {
      breite: () => 360,
      klemmen: (b, st, H) => reihe([['L1'], ['L2'], ['L3'], ['N'], ['PE', '⏚']], H * 0.46, 48, 66, { schraub: 1 }),
      netz(b, st, add, K, opt) { if (st.an && !opt.ohneLast) phasen.forEach((p, i) => add(K(p), K('N'), R(3680), `${b.id}.p${i + 1}`)); },
    },
    bm: {
      breite: () => 360,
      klemmen: (b, st, H) => reihe([['L'], ['S', 'L’'], ['N'], ['PE', '⏚']], H * 0.46, 66, 76),
      netz(b, st, add, K, opt) { if (!opt.ohneLast) add(K('L'), K('N'), 45000); if (st.r || st.d.zu) add(K('L'), K('S'), 0.03); },
      folge(b, st, sim) { const r = st.mel && !st.d.tot && sim.U(`${b.id}:L`, `${b.id}:N`) > 180 ? 1 : 0; if (r === (st.r || 0)) return false; st.r = r; return true; },
    },
    motor: {
      breite: () => 360,
      klemmen: (b, st, H) => reihe([['U'], ['V'], ['W'], ['PE', '⏚']], H * 0.46, 66, 76, { schraub: 1 }),
      netz(b, st, add, K, opt) { if (!opt.ohneLast) ['U', 'V', 'W'].forEach((p) => add(K(p), K('stern'), R(500), `${b.id}.${p}`)); if (st.d.koerper) add(K('U'), K('PE'), st.d.koerper); },
      /** 1 rechtsherum, -1 linksherum, 0 steht oder brummt. */
      dreht(b, sim) {
        const [u, v, w] = ['U', 'V', 'W'].map((p) => sim.zeiger(`${b.id}:${p}`, `${b.id}:stern`)), n = [u, v, w].map((q) => Math.hypot(...q));
        if (Math.min(...n) < 180) return 0;
        return u[0] * v[1] - u[1] * v[0] < 0 ? 1 : -1;
      },
    },
  };
  window.TEILE = TEILE;
  window.Fabrik = FABRIK;
})();
