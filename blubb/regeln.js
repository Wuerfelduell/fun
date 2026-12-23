/* Alle Regeln von Blubb, ohne Oberfläche. Läuft auch in Node (test/simulate.js). */
(() => {
  const N = 8;
  // Zahlen zum Drehen: Preise in Dampf, Dampf am Anfang (Nachteil des Ersten schon eingerechnet), Höchststand
  const PREIS = { kanone: 0, salve: 3, torpedo: 4, radar: 2, umparken: 2 };
  const START = 2, NACHZUG = 1, MAX = 9, KUGELN = 4;
  // Jede Waffe steht auf einem Schiff. Ist es versenkt, ist die Waffe weg.
  const SCHIFFE = {
    dampfer: { l: 4, name: 'Dampfer', waffe: 'salve' },
    uboot: { l: 3, name: 'U-Boot', waffe: 'torpedo' },
    faehre: { l: 3, name: 'Fähre', waffe: 'radar' },
    schlepper: { l: 2, name: 'Schlepper', waffe: 'umparken' },
    ente: { l: 1, name: 'Ente', waffe: null },
  };
  const IDS = Object.keys(SCHIFFE);
  const TRAEGER = Object.fromEntries(IDS.filter((i) => SCHIFFE[i].waffe).map((i) => [SCHIFFE[i].waffe, i]));
  const X = (c) => c % N, Y = (c) => Math.floor(c / N), drin = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const zufall = (n) => Math.floor(Math.random() * n);

  /** Felder eines Schiffs. s: { id, x, y, quer, treffer } */
  const felder = (s) => Array.from({ length: SCHIFFE[s.id].l }, (_, k) => (s.quer ? s.y * N + s.x + k : (s.y + k) * N + s.x));
  const rundum = (c) => { const l = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if ((dx || dy) && drin(X(c) + dx, Y(c) + dy)) l.push(c + dy * N + dx); return l; };
  const quadrat = (c) => [c, ...rundum(c)];

  /** Darf s dort liegen? Schiffe berühren sich nie, auch nicht schräg. Mit feld nur dort, wo noch Schaum ist. */
  function passt(flotte, s, feld) {
    const l = SCHIFFE[s.id].l;
    if (!drin(s.x, s.y) || !drin(s.x + (s.quer ? l - 1 : 0), s.y + (s.quer ? 0 : l - 1))) return false;
    const f = felder(s);
    if (feld && f.some((c) => feld[c] !== '.')) return false;
    const nah = new Set(f.flatMap(quadrat));
    return !flotte.some((o) => o.id !== s.id && felder(o).some((c) => nah.has(c)));
  }
  function plaetze(flotte, id, feld) {
    const l = [];
    for (const quer of SCHIFFE[id].l > 1 ? [true, false] : [true]) for (let c = 0; c < N * N; c++) { const s = { id, x: X(c), y: Y(c), quer, treffer: [] }; if (passt(flotte, s, feld)) l.push(s); }
    return l;
  }
  function zufallsflotte() {
    for (;;) {
      const f = [];
      for (const id of IDS) { const p = plaetze(f, id); if (!p.length) break; f.push(p[zufall(p.length)]); }
      if (f.length === IDS.length) return f;
    }
  }

  const neu = (typen) => ({
    sitze: typen.map((typ) => typ && { typ, dampf: START, schiffe: zufallsflotte(), feld: Array(N * N).fill('.'), radar: [], raus: false, schuss: 0, treffer: 0 }),
    dran: -1, gepeilt: false, geparkt: false, zug: 0, sieger: null,
  });
  const lebt = (G) => G.sitze.map((s, i) => (s && !s.raus ? i : -1)).filter((i) => i >= 0);
  const versenkt = (s) => s.treffer.length === SCHIFFE[s.id].l;
  const kahn = (sitz, id) => sitz.schiffe.find((s) => s.id === id);

  /** Der Nächste ist dran und bekommt einen Dampf. */
  function weiter(G) {
    const l = lebt(G);
    if (G.dran < 0) { G.dran = l[zufall(l.length)]; l.forEach((i) => { G.sitze[i].dampf = START + ((i - G.dran + 4) % 4 ? NACHZUG : 0); }); } else {
      do G.dran = (G.dran + 1) % 4; while (!l.includes(G.dran));
      G.sitze[G.dran].dampf = Math.min(MAX, G.sitze[G.dran].dampf + 1);
    }
    G.gepeilt = G.geparkt = false; G.zug++;
  }

  const umparkbar = (sitz) => sitz.schiffe.filter((s) => !s.treffer.length && plaetze(sitz.schiffe, s.id, sitz.feld.map((f, c) => (f === 'g' && felder(s).includes(c) ? '.' : f))).some((p) => p.x !== s.x || p.y !== s.y || p.quer !== s.quer));
  /** Warum geht die Waffe nicht? null: sie geht. */
  function sperre(G, i, w) {
    const s = G.sitze[i];
    if (w === 'kanone') return null;
    if (versenkt(kahn(s, TRAEGER[w]))) return 'versenkt';
    if (w === 'radar' && G.gepeilt) return 'gepeilt';
    if (w === 'umparken' && G.geparkt) return 'geparkt';
    if (s.dampf < PREIS[w]) return 'dampf';
    if (w === 'umparken' && !umparkbar(s).length) return 'eng';
    return null;
  }

  /** Felder, die ein Torpedo durchläuft. von: 'l' | 'r' | 'o' | 'u', k: Reihe oder Spalte */
  const bahn = (von, k) => Array.from({ length: N }, (_, j) => ({ l: k * N + j, r: k * N + N - 1 - j, o: j * N + k, u: (N - 1 - j) * N + k })[von]);

  /** Führt einen Zug aus und liefert, was der Reihe nach passiert. a: { art, ziel, c } | { art:'torpedo', ziel, von, k } | { art:'umparken', schiff } */
  function tu(G, a) {
    const ich = G.sitze[G.dran], er = G.sitze[a.ziel], ev = [];
    let getroffen = false, ente = false;
    ich.dampf -= PREIS[a.art];
    function schuss(c) {
      ich.schuss++;
      const s = er.schiffe.find((q) => felder(q).includes(c));
      if (!s) { er.feld[c] = 'w'; ev.push({ t: 'wasser', c }); return; }
      s.treffer.push(c); er.feld[c] = 'x'; ich.treffer++;
      if (s.id === 'ente') ente = true; else { getroffen = true; er.dampf = Math.min(MAX, er.dampf + 1); }
      ev.push({ t: 'treffer', c, ente: s.id === 'ente' });
      if (!versenkt(s)) return;
      const frei = [...new Set(felder(s).flatMap(rundum))].filter((q) => er.feld[q] === '.');
      frei.forEach((q) => { er.feld[q] = 'w'; });
      ev.push({ t: 'versenkt', id: s.id, frei });
      if (s.id === 'ente') {
        const heil = ich.schiffe.filter((q) => q.id !== 'ente').flatMap(felder).filter((q) => ich.feld[q] === '.');
        if (heil.length) { const q = heil[zufall(heil.length)]; ich.feld[q] = 'g'; ev.push({ t: 'petzt', sitz: G.dran, c: q }); }
      }
      if (er.schiffe.every((q) => q.id === 'ente' || versenkt(q))) { er.raus = true; ev.push({ t: 'raus', sitz: a.ziel }); }
    }
    if (a.art === 'kanone') schuss(a.c);
    if (a.art === 'salve') {
      const l = quadrat(a.c).filter((c) => offen(er.feld[c]));
      for (let k = 0; k < KUGELN && l.length; k++) { const c = l.splice(zufall(l.length), 1)[0]; if (offen(er.feld[c]) && !er.raus) schuss(c); }
    }
    if (a.art === 'torpedo') {
      for (const c of bahn(a.von, a.k)) {
        ev.push({ t: 'lauf', c });
        if (offen(er.feld[c])) { schuss(c); if (er.feld[c] === 'x') break; }
      }
    }
    if (a.art === 'radar') {
      const n = quadrat(a.c).filter((c) => er.schiffe.some((s) => felder(s).includes(c) && !s.treffer.includes(c))).length;
      er.radar = er.radar.filter((r) => r.c !== a.c).concat({ c: a.c, n, x: quadrat(a.c).filter((c) => er.feld[c] === 'x').length });
      G.gepeilt = true; ev.push({ t: 'radar', c: a.c, n });
    }
    if (a.art === 'umparken') {
      const alt = kahn(ich, a.schiff.id);
      felder(alt).forEach((c) => { if (ich.feld[c] === 'g') ich.feld[c] = '.'; });
      Object.assign(alt, a.schiff, { treffer: [] }); ich.radar = []; G.geparkt = true;
      ev.push({ t: 'umgeparkt' });
    }
    const l = lebt(G);
    if (l.length === 1) G.sieger = l[0];
    return { ev, nochmal: G.sieger === null && !ente && (getroffen || ['radar', 'umparken'].includes(a.art)) };
  }
  const offen = (f) => f === '.' || f === 'g';

  /** Was alle über eine Wanne wissen. Mehr sehen auch die Bots nicht. */
  function sicht(sitz) {
    const x = sitz.feld;
    return {
      feld: x, laengen: sitz.schiffe.filter((s) => !versenkt(s)).map((s) => SCHIFFE[s.id].l),
      wunden: sitz.schiffe.filter((s) => !versenkt(s)).flatMap((s) => s.treffer),
      radar: sitz.radar.map((r) => ({ c: r.c, rest: r.n - (quadrat(r.c).filter((c) => x[c] === 'x').length - r.x) })).filter((r) => quadrat(r.c).some((c) => offen(x[c]))),
    };
  }

  const R = { N, PREIS, MAX, KUGELN, SCHIFFE, IDS, TRAEGER, X, Y, felder, rundum, quadrat, passt, plaetze, zufallsflotte, neu, lebt, versenkt, kahn, weiter, umparkbar, sperre, bahn, tu, offen, sicht, zufall };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
