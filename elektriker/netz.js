/* Der Rechenkern: Aus Dosen, Leitungen und Geräten wird ein Widerstandsnetz, das wirklich ausgerechnet wird.
   Jede Messung im Spiel kommt von hier, nichts ist als Text hinterlegt.
   Knoten heißen wie ihre Klemme, zum Beispiel "D1:w2". "E" ist das Erdreich mit 0 Volt.
   Gerechnet wird mit Wechselspannung als Zeiger (Real- und Imaginärteil), die Widerstände bleiben reell. */
(() => {
  const RHO = 0.0178; // Kupfer, Ohm mal mm² je Meter
  const KAPAZ = 1.9e-8; // Einkopplung zwischen zwei Adern einer Leitung, Siemens je Meter bei 50 Hz
  const PHASE = { L1: [230, 0], L2: [-115, -199.186], L3: [-115, 199.186] };
  const LOSE = 0.05; // ab diesem Übergangswiderstand gilt eine Klemme als schlecht

  /** Knotenpotenziale, Gauß auf der symmetrischen Matrix. el: {a,b,g,u}, u = [re, im] treibt von a nach b. */
  function loese(n, el) {
    const m = n - 1, A = new Float64Array(m * m), r = new Float64Array(m), q = new Float64Array(m);
    for (let i = 0; i < m; i++) A[i * m + i] = 1e-11;
    for (const { a, b, g, u } of el) {
      const x = a - 1, y = b - 1;
      if (x >= 0) A[x * m + x] += g;
      if (y >= 0) A[y * m + y] += g;
      if (x >= 0 && y >= 0) { A[x * m + y] -= g; A[y * m + x] -= g; }
      if (u) {
        if (y >= 0) { r[y] += g * u[0]; q[y] += g * u[1]; }
        if (x >= 0) { r[x] -= g * u[0]; q[x] -= g * u[1]; }
      }
    }
    for (let k = 0; k < m; k++) {
      const d = A[k * m + k];
      for (let i = k + 1; i < m; i++) {
        const w = A[k * m + i];
        if (!w) continue;
        const f = w / d;
        for (let j = i; j < m; j++) A[i * m + j] -= f * A[k * m + j];
        r[i] -= f * r[k];
        q[i] -= f * q[k];
      }
    }
    for (let k = m - 1; k >= 0; k--) {
      let a = r[k], b = q[k];
      for (let j = k + 1; j < m; j++) { const w = A[k * m + j]; if (w) { a -= w * r[j]; b -= w * q[j]; } }
      r[k] = a / A[k * m + k];
      q[k] = b / A[k * m + k];
    }
    return (i) => (i ? [r[i - 1], q[i - 1]] : [0, 0]);
  }

  /** Knoten eines Aderendes. Gute Klemme: der Knoten der Klemme selbst, sonst ein eigener. */
  const ende = (k, f, e) => {
    const a = k.adern[f];
    return a[e] && !(a[`r${e}`] > 0.001) ? `${k[e === 'a' ? 'von' : 'nach']}:${a[e]}` : `${k.id}.${f}.${e}`;
  };

  /** Alle Bauteile des Netzes. opt: gleich (Gleichspannung, ohne Quellen), ohneLast, ohneC, extra [[a,b,R]] */
  function baue(S, opt = {}) {
    const nr = new Map([['E', 0]]), el = [], ref = {};
    const kn = (s) => { let i = nr.get(s); if (i === undefined) nr.set(s, i = nr.size); return i; };
    const add = (a, b, R, name, u) => {
      const x = { a: kn(a), b: kn(b), g: 1 / Math.max(R, 0.002), u: opt.gleich ? null : u };
      el.push(x);
      if (name) ref[name] = x;
    };
    const A = Anlagen[S.anl];
    A.boxen.forEach((b) => TEILE[b.art].netz(b, S.b[b.id], add, (k) => `${b.id}:${k}`, opt, S));
    Object.values(S.k).forEach((k) => {
      if (k.fehlt) return;
      const F = Object.keys(k.adern);
      F.forEach((f) => {
        const a = k.adern[f];
        ['a', 'b'].forEach((e) => { if (a[e] && a[`r${e}`] > 0.001) add(ende(k, f, e), `${e === 'a' ? k.von : k.nach}:${a[e]}`, a[`r${e}`], `${k.id}.${f}.k${e}`); });
        add(ende(k, f, 'a'), ende(k, f, 'b'), a.bruch ? 1e10 : Math.max(0.004, RHO * k.len / k.q), `${k.id}.${f}`);
      });
      k.iso.forEach(([x, y, R], i) => add(ende(k, x, 'b'), ende(k, y, 'b'), R, `${k.id}.iso${i}`));
      if (!opt.gleich && !opt.ohneC) F.forEach((x, i) => F.slice(i + 1).forEach((y) => { const g = KAPAZ * k.len; el.push({ a: kn(ende(k, x, 'b')), b: kn(ende(k, y, 'b')), g }); }));
    });
    (opt.extra || []).forEach(([a, b, R], i) => add(a, b, R, `x${i}`));
    if (opt.quelle) {
      const [a, b, u, R] = opt.quelle;
      add(a, b, R, 'q');
      ref.q.u = [u, 0];
    }
    return { nr, el, ref };
  }

  /** Einmal rechnen, nichts auslösen. */
  function rechne(S, opt) {
    const { nr, el, ref } = baue(S, opt), v = loese(nr.size, el);
    const V = (s) => (nr.has(s) ? v(nr.get(s)) : [0, 0]);
    const sim = {
      V,
      kennt: (s) => nr.has(s),
      zeiger: (a, b) => { const p = V(a), q = V(b); return [p[0] - q[0], p[1] - q[1]]; },
      U: (a, b = 'E') => Math.hypot(...sim.zeiger(a, b)),
      Iz: (name) => { const x = ref[name]; if (!x) return [0, 0]; const p = v(x.a), q = v(x.b), u = x.u || [0, 0]; return [(p[0] - q[0] + u[0]) * x.g, (p[1] - q[1] + u[1]) * x.g]; },
      I: (name) => Math.hypot(...sim.Iz(name)),
    };
    return sim;
  }

  /** Rechnen, bis alles zur Ruhe kommt: Schütze ziehen an, Relais schalten um, Automaten und FI lösen aus. Ändert S. */
  function ruhe(S, opt = {}) {
    const A = Anlagen[S.anl], meld = [];
    let sim;
    for (let n = 0; n < 16; n++) {
      sim = rechne(S, opt);
      let neu = false;
      for (const b of A.boxen) if (TEILE[b.art].folge && TEILE[b.art].folge(b, S.b[b.id], sim, meld)) neu = true;
      if (!neu) break;
    }
    sim.meld = meld;
    return sim;
  }

  /** Widerstand zwischen zwei Punkten, mit eigener kleiner Prüfspannung. */
  function ohm(S, a, b, opt = {}) {
    if (a === b) return 0;
    const s = rechne(S, { ...opt, gleich: true, quelle: [b, a, 9, 1] }), i = s.I('q');
    return i < 1e-9 ? 1e10 : s.U(a, b) / i;
  }

  const kopie = (S) => JSON.parse(JSON.stringify(S));
  window.Netz = { rechne, ruhe, ohm, ende, kopie, PHASE, LOSE, RHO };
})();
