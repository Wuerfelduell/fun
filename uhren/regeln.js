/* Das Räderwerk: Zapfen im Dreiecksraster, Räder und Triebe, Drehrichtung, Punkte, Bots. Läuft auch in Node. */
(function (root) {
  'use strict';
  const REIHEN = 10, ZEILE = Math.sqrt(3) / 2, WURZEL3 = Math.sqrt(3);
  // Typen auf einem Zapfen
  const LEER = 0, TRIEB = 1, RAD = 2, SCHRAUBE = 3, WEG = 4;
  /** Zapfen: gerade Reihen haben 7, ungerade 6. Abstand 1. */
  const P = [];
  for (let r = 0; r < REIHEN; r++) for (let c = 0; c < (r % 2 ? 6 : 7); c++) P.push({ id: P.length, r, c, x: c + (r % 2) * 0.5, y: r * ZEILE });
  const N = P.length, abst = (a, b) => Math.hypot(P[a].x - P[b].x, P[a].y - P[b].y), nah = (d, a) => P.filter(q => Math.abs(abst(a, q.id) - d) < 0.01).map(q => q.id);
  const N1 = P.map(p => nah(1, p.id)), N3 = P.map(p => nah(WURZEL3, p.id)), N2 = P.map(p => nah(2, p.id));
  const zapfen = (r, c) => P.find(p => p.r === r && p.c === c).id;
  /** Radien in Zapfenabständen: Trieb an Trieb passt bei 1, Trieb an Rad bei Wurzel 3. Rad an Rad greift nie. */
  const RADIUS = { [TRIEB]: 0.5, [RAD]: WURZEL3 - 0.5 }, ZAEHNE = { [TRIEB]: 12, [RAD]: 30 };

  const KOMP = {
    kuckuck: 'Kuckuck', mond: 'Mondphase', glocke: 'Schlagwerk', datum: 'Datum', sekunde: 'Sekunde', sonne: 'Sonnenuhr', herz: 'Spieldose', hahn: 'Krähender Hahn',
  };
  const WERKE = {
    tasche: { name: 'Taschenuhr', feder: [7, 2], weg: p => Math.hypot(p.x - 3, (p.y - 3.9) * 0.93) > 4.05 },
    kuckuck: { name: 'Kuckucksuhr', feder: [8, 3], weg: p => p.r < 3 && Math.abs(p.x - 3) > 1.3 + p.r * 0.7 },
    turm: { name: 'Turmuhr', feder: [5, 3], weg: () => false },
  };
  const VORRAT = { rad: 4, rubin: 2, pinzette: 1 }, RUNDEN = [0, 12, 12, 10, 9, 7, 7], HOECHST = 5;
  /** Breite des grünen Bereichs beim Einsetzen, nach der Zahl der Teile, die in diesem Zug schon sitzen. */
  const ZONE = [1, 0.36, 0.26, 0.19, 0.14];

  function zufall(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const leer = () => ({ typ: Array(N).fill(LEER), wer: Array(N).fill(-1), rubin: Array(N).fill(0), feder: 0, komp: [] });
  const kopie = G => ({ ...G, typ: G.typ.slice(), wer: G.wer.slice(), rubin: G.rubin.slice(), komp: G.komp.map(k => ({ ...k })) });

  /** Ein neues gemeinsames Werk mit Federhaus, Schrauben und Komplikationen. */
  function werk(art, anzahl, rnd) {
    const W = WERKE[art];
    for (let v = 0; ; v++) {
      const G = leer(); G.art = art; for (const p of P) if (W.weg(p)) G.typ[p.id] = WEG;
      G.feder = zapfen(...W.feder); G.typ[G.feder] = RAD;
      const frei = P.filter(p => G.typ[p.id] === LEER && abst(p.id, G.feder) > 2.7).sort(() => rnd() - 0.5), arten = Object.keys(KOMP).sort(() => rnd() - 0.5);
      for (const p of frei) { if (G.komp.length >= anzahl) break; if (G.komp.every(k => abst(k.id, p.id) > 1.8)) { G.typ[p.id] = TRIEB; G.komp.push({ id: p.id, art: arten[G.komp.length], dir: rnd() < 0.5 ? 1 : -1, wert: Math.round(abst(p.id, G.feder)), status: 0, von: -1 }); } }
      let s = 3; for (const p of frei) if (s && G.typ[p.id] === LEER && N1[p.id].every(q => !G.komp.some(k => k.id === q))) { G.typ[p.id] = SCHRAUBE; s--; }
      if (G.komp.length === anzahl || v > 50) return G;
    }
  }

  /** Mit wem ein Teil vom Typ t auf Zapfen id kämmt. */
  function partner(G, id, t) {
    const a = []; if (t === TRIEB) { for (const q of N1[id]) if (G.typ[q] === TRIEB) a.push(q); for (const q of N3[id]) if (G.typ[q] === RAD) a.push(q); } else for (const q of N3[id]) if (G.typ[q] === TRIEB) a.push(q);
    return a;
  }
  /** Ist auf dem Zapfen Platz, ohne dass sich Räder überlappen? */
  function platz(G, id, t) {
    if (G.typ[id] !== LEER) return false;
    if (t === TRIEB) return N1[id].every(q => G.typ[q] !== RAD);
    if (P[id].x < 1 || P[id].x > 5 || P[id].r < 1 || P[id].r > REIHEN - 2) return false; // sonst ragt es über den Rand
    return N1[id].every(q => G.typ[q] !== TRIEB && G.typ[q] !== RAD) && N3[id].every(q => G.typ[q] !== RAD) && N2[id].every(q => G.typ[q] !== RAD);
  }
  /** Kraft vom Federhaus aus verteilen: dir je Zapfen (0 steht, 1 rechtsherum, -1 links), klemmt = streitendes Paar. */
  function lauf(G) {
    const dir = new Int8Array(N), tief = new Int16Array(N).fill(-1), folge = [G.feder]; dir[G.feder] = 1; tief[G.feder] = 0; let klemmt = null;
    for (let i = 0; i < folge.length; i++) { const a = folge[i]; for (const b of partner(G, a, G.typ[a])) { if (!dir[b]) { dir[b] = -dir[a]; tief[b] = tief[a] + 1; folge.push(b); } else if (dir[b] === dir[a] && !klemmt) klemmt = [a, b]; } }
    return { dir, tief, folge, klemmt };
  }
  /** Der kürzeste Kraftweg vom Federhaus zum Ziel, bei Gleichstand der mit den meisten Punkten für wer. */
  function kraftweg(G, L, ziel, wer) {
    const best = {}; for (const a of L.folge) {
      if (a === G.feder) { best[a] = { n: 0, von: -1 }; continue; } let b = null;
      for (const q of partner(G, a, G.typ[a])) if (L.tief[q] === L.tief[a] - 1 && best[q] && (!b || best[q].n > b.n)) b = { n: best[q].n, von: q };
      if (b) best[a] = { n: b.n + (G.wer[a] === wer ? 1 + G.rubin[a] : 0), von: b.von };
    }
    const w = []; for (let a = ziel; a >= 0 && best[a]; a = best[a].von) w.push(a); return w.reverse();
  }
  /** Teil einsetzen. Ändert G. Ergebnis: { klemmt } oder { fertig: [{ komp, richtig, weg, punkte }] } */
  function setzen(G, id, t, wer, rubin) {
    G.typ[id] = t; const L = lauf(G);
    if (L.klemmt) { G.typ[id] = LEER; return { klemmt: L.klemmt, id }; }
    G.wer[id] = wer; G.rubin[id] = rubin ? 1 : 0; const fertig = [];
    for (const k of G.komp) if (!k.status && L.dir[k.id]) {
      const richtig = L.dir[k.id] === k.dir, weg = kraftweg(G, L, k.id, wer), punkte = {}; k.status = richtig ? 1 : -1; k.von = wer;
      if (richtig) { punkte[wer] = k.wert; for (const a of weg) if (G.wer[a] >= 0) punkte[G.wer[a]] = (punkte[G.wer[a]] || 0) + 1 + G.rubin[a]; } else punkte[wer] = -3;
      fertig.push({ komp: k, richtig, weg, punkte });
    }
    return { fertig, lauf: L };
  }
  /** Mögliche Zapfen: muss frei sein und etwas berühren, das sich schon dreht. */
  function stellen(G, t, L) { L = L || lauf(G); const a = []; for (let i = 0; i < N; i++) if (platz(G, i, t) && partner(G, i, t).some(q => L.dir[q])) a.push(i); return a; }
  /** Pinzette: ein Teil heraus, alles ohne Kraft fällt mit. Rubine sitzen fest. */
  const greifbar = G => P.filter(p => G.wer[p.id] >= 0 && !G.rubin[p.id]).map(p => p.id);
  function ziehen(G, id) {
    const raus = [id]; G.typ[id] = LEER; G.wer[id] = -1; const L = lauf(G);
    for (let i = 0; i < N; i++) if (G.wer[i] >= 0 && !L.dir[i]) { raus.push(i); G.typ[i] = LEER; G.wer[i] = -1; G.rubin[i] = 0; }
    return raus;
  }
  const offen = G => G.komp.filter(k => !k.status);

  // ---------- Bots ----------
  const HAND = { leicht: [1, 0.55, 0.35, 0.2, 0.1], mittel: [1, 0.75, 0.55, 0.38, 0.25], schwer: [1, 0.88, 0.74, 0.58, 0.42] };
  const naehe = (G, L) => { let s = 0; for (const k of offen(G)) { let d = 9; for (const a of L.folge) d = Math.min(d, abst(a, k.id)); s += k.wert / (0.6 + d); } return s; };
  /** Was der Nächste mit einem Teil holen könnte. */
  function gefahr(G, wer) {
    let g = 0; const L = lauf(G), ziele = offen(G); if (!ziele.length) return 0;
    for (const t of [TRIEB, RAD]) for (const id of stellen(G, t, L)) {
      if (!ziele.some(k => (t === TRIEB ? N1 : N3)[id].includes(k.id))) continue;
      const H = kopie(G), e = setzen(H, id, t, wer); if (e.fertig) g = Math.max(g, e.fertig.reduce((s, f) => s + (f.punkte[wer] || 0), 0));
    }
    return g;
  }
  /** Bester Zug: Liste von { id, t, rubin }, leer heißt passen, oder { ziehen: id }. */
  function botZug(G, wer, sp, stufe, rnd, hoechst) {
    rnd = rnd || Math.random; const h = HAND[stufe], tiefe = Math.min(hoechst || HOECHST, { leicht: 2, mittel: 3, schwer: 4 }[stufe]), vor = sp[wer], naechster = (wer + 1) % sp.length, alle = [];
    const wert = p => { let s = 0; for (const i in p) s += Number(i) === wer ? p[i] : -p[i] * 0.7 / Math.max(1, sp.length - 1); return s; };
    let strahl = [{ G, zug: [], p: 1, plus: 0, rad: vor.rad, rubin: vor.rubin }];
    for (let i = 0; i < tiefe; i++) {
      const neu = [];
      for (const s of strahl) {
        const L = lauf(s.G); for (const t of s.rad ? [TRIEB, RAD] : [TRIEB]) for (const id of stellen(s.G, t, L)) {
          const H = kopie(s.G), e = setzen(H, id, t, wer); if (e.klemmt) continue;
          const gut = e.fertig.reduce((a, f) => a + wert(f.punkte), 0), k = { G: H, zug: [...s.zug, { id, t, rubin: 0 }], p: s.p * h[i], plus: s.plus + gut, rad: s.rad - (t === RAD), rubin: s.rubin };
          k.wert = k.p * k.plus + 0.55 * naehe(H, e.lauf) * k.p - (t === RAD ? 0.4 : 0) + rnd() * (stufe === 'leicht' ? 1.6 : 0.2); neu.push(k);
        }
      }
      neu.sort((a, b) => b.wert - a.wert); strahl = neu.slice(0, 8); alle.push(...neu.slice(0, i ? 10 : 16));
    }
    if (!alle.length) return { zug: [] };
    const acht = { leicht: 0.15, mittel: 0.7, schwer: 0.95 }[stufe]; let best = { zug: [], w: -acht * gefahr(G, naechster) - 0.8 };
    for (const k of alle) { const w = k.p * k.plus - acht * (k.p * gefahr(k.G, naechster) + (1 - k.p) * gefahr(G, naechster)) + 0.12 * naehe(k.G, lauf(k.G)) + rnd() * (stufe === 'leicht' ? 1.5 : 0.1); if (w > best.w) best = { zug: k.zug, w, G: k.G, plus: k.plus }; }
    // Ein Rubin lohnt sich dort, wo der Weg weitergeht
    if (best.zug.length && vor.rubin && (best.plus > 0 || rnd() < 0.35)) { const z = best.zug.find(q => q.t === TRIEB); if (z) z.rubin = 1; }
    // Die Pinzette nur, wenn sonst der Nächste sicher zugreift
    if (vor.pinzette && stufe !== 'leicht' && best.plus <= 0) {
      const d = gefahr(G, naechster); if (d >= 5) for (const id of greifbar(G)) if (G.wer[id] !== wer) { const H = kopie(G); ziehen(H, id); const w = -acht * gefahr(H, naechster) - 0.3; if (w > best.w + 0.4) best = { ziehen: id, w, zug: [] }; }
    }
    return best;
  }

  // ---------- Kundenuhren ----------
  /** Prüft ein Rätsel nach dem Aufziehen. */
  function pruefen(G) {
    const L = lauf(G), steht = [], falsch = []; for (const k of G.komp) if (!L.dir[k.id]) steht.push(k); else if (L.dir[k.id] !== k.dir) falsch.push(k);
    return { L, klemmt: L.klemmt, steht, falsch, gut: !L.klemmt && !steht.length && !falsch.length };
  }
  function auspacken(A) {
    const G = leer(); G.art = A.art; for (const p of P) if (WERKE[A.art].weg(p)) G.typ[p.id] = WEG;
    G.feder = A.feder; G.typ[A.feder] = RAD; for (const s of A.schrauben) G.typ[s] = SCHRAUBE;
    for (const [id, art, dir] of A.komp) { G.typ[id] = TRIEB; G.komp.push({ id, art, dir, wert: 0, status: 0, von: -1 }); } return G;
  }

  const R = { P, N, N1, N3, N2, abst, zapfen, LEER, TRIEB, RAD, SCHRAUBE, WEG, RADIUS, ZAEHNE, KOMP, WERKE, VORRAT, RUNDEN, HOECHST, ZONE, HAND, ZEILE, REIHEN, zufall, leer, kopie, werk, partner, platz, lauf, kraftweg, setzen, stellen, greifbar, ziehen, offen, naehe, gefahr, botZug, pruefen, auspacken };
  if (typeof module !== 'undefined') module.exports = R; else root.Regeln = R;
})(typeof self !== 'undefined' ? self : this);
