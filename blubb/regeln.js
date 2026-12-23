/* Alle Regeln von Blubb, ohne Oberfläche. Läuft auch in Node (test/simulate.js). */
(() => {
  // Kantenlänge der Wanne. Ab fünf Leuten ist sie kleiner und der Dampfer fehlt, sonst dauert es zu lang.
  let N = 8;
  const KLEIN = 6, KLEINE_FLOTTE = ['uboot', 'faehre', 'schlepper', 'ente'];
  const groesse = (G) => { N = G && G.n ? G.n : 8; };
  // Zahlen zum Drehen: Preise in Dampf, Dampf am Anfang (Nachteil des Ersten schon eingerechnet), Höchststand
  const PREIS = { kanone: 0, salve: 3, bombe: 4, torpedo: 4, aal: 3, radar: 2, brause: 2, umparken: 2, ring: 3 };
  const START = 2, NACHZUG = 1, MAX = 9, KUGELN = 4;
  // Jedes Schiff trägt eine von zwei Waffen (sitz.wahl). Ist es versenkt, ist die Waffe weg.
  const SCHIFFE = {
    dampfer: { l: 4, name: 'Dampfer', waffen: ['salve', 'bombe'] },
    uboot: { l: 3, name: 'U-Boot', waffen: ['torpedo', 'aal'] },
    faehre: { l: 3, name: 'Fähre', waffen: ['radar', 'brause'] },
    schlepper: { l: 2, name: 'Schlepper', waffen: ['umparken', 'ring'] },
    ente: { l: 1, name: 'Ente', waffen: [] },
  };
  const IDS = Object.keys(SCHIFFE);
  const TRAEGER = Object.fromEntries(IDS.flatMap((i) => SCHIFFE[i].waffen.map((w) => [w, i])));
  // Diese gehen einmal je Zug nebenbei, danach darf man noch schießen
  const SPAEHEN = ['radar', 'brause'], HEIMLICH = ['umparken', 'ring'];
  const EREIGNISSE = ['hahn', 'salz', 'blase', 'strudel', 'rabatt'];
  const waffen = (sitz) => ['kanone', ...IDS.map((i) => sitz.wahl[i]).filter(Boolean)];
  const X = (c) => c % N, Y = (c) => Math.floor(c / N), drin = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const zufall = (n) => Math.floor(Math.random() * n);

  /** Felder eines Schiffs. s: { id, x, y, quer, treffer } */
  const felder = (s) => Array.from({ length: SCHIFFE[s.id].l }, (_, k) => (s.quer ? s.y * N + s.x + k : (s.y + k) * N + s.x));
  const rundum = (c) => { const l = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if ((dx || dy) && drin(X(c) + dx, Y(c) + dy)) l.push(c + dy * N + dx); return l; };
  const quadrat = (c) => [c, ...rundum(c)];

  const kreuz = (c) => [c, ...rundum(c).filter((q) => X(q) === X(c) || Y(q) === Y(c))];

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
  function zufallsflotte(ids = N === KLEIN ? KLEINE_FLOTTE : IDS) {
    for (;;) {
      const f = [];
      for (const id of ids) { const p = plaetze(f, id); if (!p.length) break; f.push(p[zufall(p.length)]); }
      if (f.length === ids.length) return f;
    }
  }

  const zufallswahl = () => Object.fromEntries((N === KLEIN ? KLEINE_FLOTTE : IDS).filter((i) => SCHIFFE[i].waffen.length).map((i) => [i, SCHIFFE[i].waffen[zufall(2)]]));
  /** extras: alle zwei Runden eine Überraschung. In der Liga (G.liga) zielen alle Bots auf den Menschen. */
  const neu = (typen, extras = false) => { groesse({ n: typen.filter(Boolean).length > 4 ? KLEIN : 8 }); return leer(typen, extras); };
  const leer = (typen, extras) => ({
    n: N, extras, runde: 1, start: -1, rabatt: false, letztes: null, liga: null,
    sitze: typen.map((typ) => typ && { typ, wahl: zufallswahl(), plus: 0, frisch: [], dampf: START, schiffe: zufallsflotte(), feld: Array(N * N).fill('.'), radar: [], raus: false, schuss: 0, treffer: 0 }),
    dran: -1, gepeilt: false, geparkt: false, zug: 0, sieger: null,
  });
  const lebt = (G) => G.sitze.map((s, i) => (s && !s.raus ? i : -1)).filter((i) => i >= 0);
  const versenkt = (s) => s.treffer.length === SCHIFFE[s.id].l;
  const kahn = (sitz, id) => sitz.schiffe.find((s) => s.id === id);

  /** Der Nächste ist dran und bekommt einen Dampf. Liefert die Überraschung, falls gerade eine passiert. */
  function weiter(G) {
    const l = lebt(G), alt = G.dran;
    let was = null;
    if (alt >= 0) G.sitze[alt].frisch = [];
    if (G.dran < 0) { G.dran = G.start = l[zufall(l.length)]; l.forEach((i) => { G.sitze[i].dampf = START + (i !== G.dran ? NACHZUG : 0); }); } else {
      do G.dran = (G.dran + 1) % G.sitze.length; while (!l.includes(G.dran));
      G.sitze[G.dran].dampf = Math.min(MAX, G.sitze[G.dran].dampf + 1 + G.sitze[G.dran].plus);
      const platz = (i) => (i - G.start + G.sitze.length) % G.sitze.length;
      if (platz(G.dran) <= platz(alt)) {
        G.runde++; G.rabatt = false;
        const immer = G.liga && G.liga.immer;
        if (immer) { if (G.runde % (immer === 'hahn' ? 3 : 1) === 0) was = ereignis(G, immer); }
        else if (G.extras && G.runde >= 3 && G.runde % 2) { const m = EREIGNISSE.filter((e) => e !== G.letztes); was = ereignis(G, m[zufall(m.length)]); }
      }
    }
    G.gepeilt = G.geparkt = false; G.zug++;
    return was;
  }
  const preis = (G, w) => Math.max(0, PREIS[w] - (G.rabatt && w !== 'kanone' ? 1 : 0));

  /** Eine Überraschung trifft alle Wannen. felder[i]: was sich in Wanne i sichtbar ändert */
  function ereignis(G, art) {
    G.letztes = art; const e = { art, felder: {} };
    if (art === 'rabatt') G.rabatt = true;
    for (const i of lebt(G)) {
      const s = G.sitze[i];
      if (art === 'salz') s.dampf = Math.min(MAX, s.dampf + 2);
      if (art === 'hahn') {
        // neuer Schaum rund um eine Stelle
        const m = zufall(N * N), w = s.feld.map((f, c) => (f === 'w' ? c : -1)).filter((c) => c >= 0).sort((a, b) => Math.hypot(X(a) - X(m), Y(a) - Y(m)) - Math.hypot(X(b) - X(m), Y(b) - Y(m))).slice(0, 6);
        w.forEach((c) => { s.feld[c] = '.'; }); e.felder[i] = w;
      }
      if (art === 'blase') {
        const l = s.schiffe.filter((q) => q.id !== 'ente').flatMap(felder).filter((c) => s.feld[c] === '.');
        if (l.length) { const c = l[zufall(l.length)]; s.feld[c] = 'g'; e.felder[i] = [c]; }
      }
      if (art === 'strudel') {
        for (const q of s.schiffe) {
          if (q.treffer.length) continue;
          const p = plaetze(s.schiffe, q.id, ohneAuge(s, q)).filter((t) => (t.quer === q.quer || q.id === 'ente') && Math.abs(t.x - q.x) + Math.abs(t.y - q.y) === 1);
          if (p.length) { const t = p[zufall(p.length)]; verlegen(s, q, t); }
        }
        s.radar = [];
      }
    }
    return e;
  }
  /** Das Feld, als wäre nichts von s verpetzt */
  const ohneAuge = (sitz, s) => { const f = felder(s); return sitz.feld.map((v, c) => (v === 'g' && f.includes(c) ? '.' : v)); };
  function verlegen(sitz, s, t) { sitz.feld = ohneAuge(sitz, s); s.x = t.x; s.y = t.y; s.quer = t.quer; }

  const umparkbar = (sitz) => sitz.schiffe.filter((s) => !s.treffer.length && plaetze(sitz.schiffe, s.id, ohneAuge(sitz, s)).some((p) => p.x !== s.x || p.y !== s.y || p.quer !== s.quer));
  /** Warum geht die Waffe nicht? null: sie geht. */
  function sperre(G, i, w) {
    const s = G.sitze[i];
    if (w === 'kanone') return null;
    const k = kahn(s, TRAEGER[w]); if (!k || versenkt(k)) return 'versenkt';
    if (SPAEHEN.includes(w) && G.gepeilt) return 'gepeilt';
    if (HEIMLICH.includes(w) && G.geparkt) return 'geparkt';
    if (w === 'ring' && s.schiffe.some((q) => q.ring)) return 'ringda';
    if (s.dampf < preis(G, w)) return 'dampf';
    if (w === 'umparken' && !umparkbar(s).length) return 'eng';
    return null;
  }

  /** Felder, die ein Torpedo durchläuft. von: 'l' | 'r' | 'o' | 'u', k: Reihe oder Spalte */
  const bahn = (von, k) => Array.from({ length: N }, (_, j) => ({ l: k * N + j, r: k * N + N - 1 - j, o: j * N + k, u: (N - 1 - j) * N + k })[von]);

  /** Führt einen Zug aus und liefert, was der Reihe nach passiert. a: { art, ziel, c } | { art:'torpedo', ziel, von, k } | { art:'umparken', schiff } | { art:'ring', id } */
  function tu(G, a) {
    const ich = G.sitze[G.dran], er = G.sitze[a.ziel], ev = [];
    let getroffen = false, ente = false;
    ich.dampf -= preis(G, a.art);
    function schuss(c) {
      ich.schuss++;
      er.frisch.push(c);
      const s = er.schiffe.find((q) => felder(q).includes(c));
      if (!s) { er.feld[c] = 'w'; ev.push({ t: 'wasser', c }); return; }
      if (s.ring) { s.ring = false; er.feld[c] = 'g'; ev.push({ t: 'boing', c }); return; }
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
    if (a.art === 'bombe') for (const c of kreuz(a.c)) if (offen(er.feld[c]) && !er.raus) schuss(c);
    if (a.art === 'aal') {
      schuss(a.c);
      const s = er.feld[a.c] === 'x' && er.schiffe.find((q) => q.treffer.includes(a.c));
      if (s && !versenkt(s)) { const l = felder(s).filter((c) => offen(er.feld[c])).sort((p, q) => Math.abs(p - a.c) - Math.abs(q - a.c)); ev.push({ t: 'blitz', von: a.c, c: l[0] }); schuss(l[0]); }
    }
    if (a.art === 'brause') {
      const da = (c) => offen(er.feld[c]) && er.schiffe.some((s) => felder(s).includes(c));
      for (let d = 0; d < N; d++) {
        const l = Array.from({ length: N * N }, (_, c) => c).filter((c) => Math.max(Math.abs(X(c) - X(a.c)), Math.abs(Y(c) - Y(a.c))) === d);
        if (l.some(da)) { if (!d) er.feld[a.c] = 'g'; ev.push({ t: 'stopp', c: a.c, d }); break; }
        const n = l.filter((c) => er.feld[c] === '.'); n.forEach((c) => { er.feld[c] = 'w'; }); ev.push({ t: 'spuelt', l: n });
      }
      G.gepeilt = true;
    }
    if (a.art === 'ring') { kahn(ich, a.id).ring = true; G.geparkt = true; ev.push({ t: 'beringt' }); }
    if (a.art === 'torpedo') {
      for (const c of bahn(a.von, a.k)) {
        ev.push({ t: 'lauf', c });
        if (offen(er.feld[c])) { schuss(c); if (er.feld[c] !== 'w') break; }
      }
    }
    if (a.art === 'radar') {
      const n = quadrat(a.c).filter((c) => er.schiffe.some((s) => felder(s).includes(c) && !s.treffer.includes(c))).length;
      er.radar = er.radar.filter((r) => r.c !== a.c).concat({ c: a.c, n, x: quadrat(a.c).filter((c) => er.feld[c] === 'x').length });
      G.gepeilt = true; ev.push({ t: 'radar', c: a.c, n });
    }
    if (a.art === 'umparken') {
      verlegen(ich, kahn(ich, a.schiff.id), a.schiff); ich.radar = []; G.geparkt = true;
      ev.push({ t: 'umgeparkt' });
    }
    const l = lebt(G);
    if (l.length === 1) G.sieger = l[0];
    return { ev, nochmal: G.sieger === null && !ente && (getroffen || SPAEHEN.includes(a.art) || HEIMLICH.includes(a.art)) };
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

  const R = { get N() { return N; }, groesse, preis, waffen, EREIGNISSE, SPAEHEN, HEIMLICH, ereignis, kreuz, ohneAuge, PREIS, MAX, KUGELN, SCHIFFE, IDS, TRAEGER, X, Y, felder, rundum, quadrat, passt, plaetze, zufallsflotte, neu, lebt, versenkt, kahn, weiter, umparkbar, sperre, bahn, tu, offen, sicht, zufall };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
