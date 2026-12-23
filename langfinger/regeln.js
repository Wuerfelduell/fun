/* Langfinger: alle Regeln ohne Oberfläche. Was nacheinander passiert, liefern Generatoren Schritt für Schritt (yield),
   damit die Oberfläche es vorspielen kann. Oben stehen die Zahlen zum Drehen. */
(() => {
  const { BANKEN } = typeof module !== 'undefined' ? require('./karten.js') : window.Karten;

  const SCHRITTE = 4, PREIS = { nimm: 1, knack: 1, klau: 1, frei: 2, pfeif: 1, tarn: 1 }, HOERWEITE = 8, KLAMMERN = 3, ZAHLEN = 10;
  /** alarm: so viele Glocken, dann ist Schluss. zeit: Faktor auf die Züge. sicht: wie weit Lampen leuchten. tempo: Felder je Zug. */
  const STUFEN = {
    leicht: { name: 'Schläfrig', text: 'Kurze Lampen, viel Zeit.', alarm: 6, zeit: 1.35, sicht: 2, tempo: 2 },
    normal: { name: 'Wach', text: 'So ist es gedacht.', alarm: 5, zeit: 1, sicht: 3, tempo: 2 },
    schwer: { name: 'Doppelter Espresso', text: 'Schnelle Wachen, wenig Zeit.', alarm: 4, zeit: 0.95, sicht: 3, tempo: 3 },
  };
  /** Zeit bei mehr Figuren: jede muss hinein und wieder heraus. */
  const ZEIT_JE_KOPF = 0.17;
  /** Nach welchen Zügen die Wachen gehen: 1 ja, 0 Verschnaufpause. Je mehr mitspielen, desto öfter Pause, damit jeder zwischen zwei
      eigenen Zügen etwa gleich viel aushalten muss. Die Längen gehen nicht in der Spielerzahl auf, so trifft die Pause reihum jeden. */
  const TAKT = { 2: '1', 3: '1110', 4: '10101', 5: '10', 6: '10100' };
  /** Mehr Glocken für mehr Köpfe, und mit wie vielen der zweite Stern noch gilt. */
  const GLOCKEN_DAZU = [0, 0, 0, 1, 2, 2, 3], leise = (n) => (n < 4 ? 1 : 2);
  const BANDE = [
    { name: 'Löschi', als: 'Feuerlöscher', der: 'der Feuerlöscher', kurz: 'Entwischt einmal', text: 'Wer ihn schnappt, rutscht auf dem Schaum aus. Einmal je Bank.' },
    { name: 'Gluck', als: 'Wasserspender', der: 'der Wasserspender', kurz: 'Wachen trinken', text: 'Wachen bleiben bei ihm stehen und trinken etwas.' },
    { name: 'Watt', als: 'Stehlampe', der: 'die Stehlampe', kurz: 'Knackt leise', text: 'Verdreht sie sich am Tresor, hört das niemand.' },
    { name: 'Blatt', als: 'Zimmerpflanze', der: 'die Zimmerpflanze', kurz: 'Tarnt sich gratis', text: 'Tarnen kostet sie keinen Schritt.' },
    { name: 'Rosi', als: 'Sparschwein', der: 'das Sparschwein', kurz: 'Trägt zwei Stück', text: 'In sie passen zwei Beutestücke.' },
    { name: 'Büste', als: 'Statue', der: 'die Statue', kurz: 'Hält länger still', text: 'Bei ihr müssen Wachen dreimal hinschauen.' },
  ];
  const BEUTE = {
    sack: { name: 'der Geldsack', wen: 'den Geldsack', wert: 300 }, kette: { name: 'die Perlenkette', wen: 'die Perlenkette', wert: 400 }, bild: { name: 'das Porträt vom Direktor', wen: 'das Porträt vom Direktor', wert: 250 },
    gold: { name: 'der Goldbarren', wen: 'den Goldbarren', wert: 600, schwer: true, text: 'Schwer: ein Schritt weniger je Zug.' },
    klo: { name: 'das goldene Klo', wen: 'das goldene Klo', wert: 1200, schwer: true, sperrig: true, text: 'Schwer, und Tarnen geht damit nicht.' },
    papagei: { name: 'der Papagei', wen: 'den Papagei', wert: 700, laut: true, text: 'Kreischt am Ende jedes Zugs und lockt Wachen an.' },
  };
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], ZU = 'BSVKdTM';

  const wuerfle = (n) => Math.floor(Math.random() * n), eins = (a) => a[wuerfle(a.length)];
  const mische = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = wuerfle(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Aufbau ---------- */
  function neu(bank, ids, { stufe = 'normal', nr = 0, zeit = 1 } = {}) {
    const st = STUFEN[stufe], P = bank.plan, w = (P[0].length - 1) / 2, h = (P.length - 1) / 2, N = w * h, KANTE = { '|': 1, '-': 1, '=': 2, L: 3, X: 4 };
    const S = { bank: { ...bank }, stufe, nr, w, h, N, feld: [], rechts: [], unten: [], fig: [], wachen: [], kameras: [], orte: [], deko: {}, geholt: [], alarm: 0, glocken: st.alarm + GLOCKEN_DAZU[ids.length], zug: 0, takt: 0, dran: 0, schritte: SCHRITTE, schluessel: false, jause: false, blicke: 0, gefangen: 0, ende: null };
    const n = ids.length;
    S.zeit = Math.round(bank.zeit * st.zeit * zeit * (1 + ZEIT_JE_KOPF * (n - 2))); S.soll = bank.soll[n < 4 ? 0 : n < 6 ? 1 : 2];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = y * w + x; S.feld[p] = P[2 * y + 1][2 * x + 1]; S.rechts[p] = KANTE[P[2 * y + 1][2 * x + 2]] || 0; S.unten[p] = KANTE[P[2 * y + 2][2 * x + 1]] || 0;
    }
    const art = mische(ids), beute = mische(bank.beute); let d = 0, menschen = 0;
    S.feld.forEach((c, p) => {
      if (c === 'd') S.deko[p] = art[d++ % art.length];
      if ('BSV'.includes(c)) S.orte.push({ p, was: beute[S.orte.length % beute.length], codes: c === 'B' ? [] : Array.from({ length: c === 'V' ? 2 : 1 }, () => ({ zahl: 1 + wuerfle(ZAHLEN), von: 1, bis: ZAHLEN })) });
      if (c === 'K') S.kammerl = p; if (c === 'M') S.kameras.push({ p, dir: 0, dann: 0 });
      if ('WHR'.includes(c)) { S.wachen.push({ typ: c, p, dir: 2, weg: [], ziel: null, starr: 0, wer: c === 'W' ? menschen++ % 3 : 0 }); S.feld[p] = '.'; }
    });
    const M = S.wachen.filter((x) => x.typ === 'W'); M[0].jause = true; if (bank.plan.some((z) => z.includes('X'))) M[M.length - 1].schluessel = true;
    S.fig = ids.map((id) => ({ id, p: N, tarn: false, blicke: 0, sah: {}, last: [], haft: 0, schaum: id === 0 }));
    S.kameras.forEach((k) => { k.dir = eins(augen(S, k.p)); dreh(S, k); });
    S.wachen.forEach((x) => { x.dir = eins([0, 1, 2, 3].filter((r) => { const q = nach(S, x.p, r); return q >= 0 && q < N && !fest(S, q); })); plane(S, x); });
    return S;
  }

  /* ---------- Karte ---------- */
  const fest = (S, p) => ZU.includes(S.feld[p]);
  function kante(S, p, r) { const x = p % S.w, y = (p - x) / S.w; return r === 0 ? (y ? S.unten[p - S.w] : 1) : r === 1 ? (x < S.w - 1 ? S.rechts[p] : 1) : r === 2 ? S.unten[p] : x ? S.rechts[p - 1] : 1; }
  /** Nachbarfeld in Richtung r, N für das Auto, -1 für nichts. */
  function nach(S, p, r) { const k = kante(S, p, r); if (k === 1) return -1; const y = Math.floor(p / S.w) + DY[r]; return y >= S.h ? S.N : p + DX[r] + DY[r] * S.w; }
  const ausgaenge = (S) => { const a = []; for (let x = 0; x < S.w; x++) if (S.unten[S.N - S.w + x] === 2) a.push(S.N - S.w + x); return a; };
  /** ohne: diese Figur zählt nicht mit, denn beim Weggehen verlässt sie die Platte. */
  const laserAus = (S, ohne) => S.fig.some((f) => f !== ohne && !f.haft && S.feld[f.p] === 'P');
  const gegner = (S, p) => S.wachen.find((x) => x.p === p), wer = (S, p) => S.fig.findIndex((f) => f.p === p && !f.haft && p !== S.N);
  const augen = (S, p) => [0, 1, 2, 3].filter((r) => { const q = nach(S, p, r); return q >= 0 && q < S.N && !fest(S, q); });

  /** Felder im Lichtkegel: geradeaus, ab dem zweiten Feld auch links und rechts davon. Wände und Möbel halten das Licht auf. */
  function kegel(S, p, r, weit) {
    const sieht = (a, b) => { const k = kante(S, a, b); if (k === 1 || k === 4) return -1; const q = nach(S, a, b); return q < 0 || q === S.N || fest(S, q) ? -1 : q; };
    const aus = [], li = (r + 3) % 4, re = (r + 1) % 4; let m = p, a = -1, b = -1;
    for (let d = 1; d <= weit; d++) {
      const m2 = m < 0 ? -1 : sieht(m, r); let a2 = a < 0 ? -1 : sieht(a, r), b2 = b < 0 ? -1 : sieht(b, r);
      if (d > 1 && m2 >= 0) { if (a2 < 0) a2 = sieht(m2, li); if (b2 < 0) b2 = sieht(m2, re); }
      m = m2; a = a2; b = b2; for (const q of [m, a, b]) if (q >= 0) aus.push(q);
    }
    return aus;
  }
  const sicht = (S) => STUFEN[S.stufe].sicht;
  const lampe = (S, x, p = x.p, dir = x.dir) => x.typ === 'W' && !x.starr ? kegel(S, p, dir, sicht(S)) : [];
  /** Was gerade beleuchtet ist: dort geht niemand freiwillig hin. */
  function licht(S) { const s = new Set(); S.wachen.forEach((x) => lampe(S, x).forEach((q) => s.add(q))); S.kameras.forEach((k) => kegel(S, k.p, k.dir, 3).forEach((q) => s.add(q))); return s; }
  const richtung = (S, a, b) => [0, 1, 2, 3].find((r) => nach(S, a, r) === b);
  /** Was nach diesem Zug beleuchtet wird. pfad: Felder, über die Wachen laufen. */
  function vorschau(S) {
    const seh = new Set(), pfad = new Set();
    for (const x of S.wachen) { if (x.starr) continue; let p = x.p; if (!x.weg.length) lampe(S, x).forEach((q) => seh.add(q)); for (const q of x.weg) { const r = richtung(S, p, q); p = q; pfad.add(q); lampe(S, x, p, r).forEach((z) => seh.add(z)); } }
    S.kameras.forEach((k) => kegel(S, k.p, k.dann, 3).forEach((q) => seh.add(q)));
    return { seh, pfad };
  }

  /* ---------- Wachen ---------- */
  /** Kürzester Weg einer Wache. Wo einer aus der Bande steht, geht sie nicht durch: so lässt sich eine Tür zustellen. */
  function wachweg(S, von, bis) {
    const V = { [von]: von }, q = [von];
    while (q.length && V[bis] === undefined) { const p = q.shift(); for (let r = 0; r < 4; r++) { const z = nach(S, p, r); if (z < 0 || z === S.N || fest(S, z) || V[z] !== undefined || (z !== bis && wer(S, z) >= 0)) continue; V[z] = p; q.push(z); } }
    if (V[bis] === undefined) return null; const w = []; for (let p = bis; p !== von; p = V[p]) w.unshift(p); return w;
  }
  const tempo = (S, x) => (x.typ === 'W' ? STUFEN[S.stufe].tempo : 3);
  function plane(S, x) {
    if (x.typ === 'R') { /* fährt geradeaus und dreht ab, wo es nicht weitergeht */
      x.weg = []; let p = x.p, r = x.dir; const geht = (a, b) => { const q = nach(S, a, b); return q >= 0 && q < S.N && !fest(S, q); };
      for (let i = 0; i < tempo(S, x); i++) { if (!geht(p, r) || Math.random() < 0.18) { const a = [0, 1, 2, 3].filter((b) => geht(p, b)), c = a.filter((b) => b !== (r + 2) % 4); r = eins(c.length ? c : a); } p = nach(S, p, r); x.weg.push(p); }
      return;
    }
    if (x.ziel === x.p || (x.ziel !== null && wer(S, x.ziel) >= 0 && [0, 1, 2, 3].some((r) => nach(S, x.p, r) === x.ziel))) { x.ziel = null; x.lauscht = false; }
    let w = x.ziel === null ? null : wachweg(S, x.p, x.ziel);
    for (let i = 0; !w && i < 60; i++) { const z = wuerfle(S.N); if (fest(S, z) || wer(S, z) >= 0) continue; const v = wachweg(S, x.p, z); if (v && v.length >= (i < 40 ? 4 : 1)) { x.ziel = z; w = v; } }
    w = w || []; if (w.length && wer(S, w[w.length - 1]) >= 0) w.pop();
    x.weg = w.slice(0, tempo(S, x));
  }
  /** Lärm lockt alle Wachen in Hörweite an. */
  function laerm(S, p) {
    let n = 0; if (p === S.N) p = ausgaenge(S)[0];
    if (p === S.kammerl) p = nach(S, p, augen(S, p)[0]);
    for (const x of S.wachen) { if (x.typ !== 'W' || x.p === p) continue; const w = wachweg(S, x.p, p); if (w && w.length <= HOERWEITE) { x.ziel = p; x.lauscht = true; plane(S, x); n++; } }
    return n;
  }
  function dreh(S, k) { const a = augen(S, k.p), b = a.filter((r) => r !== k.dir); k.dann = eins(b.length ? b : a); }

  const passt = (S, f) => [0, 1, 2, 3].some((r) => { const q = nach(S, f.p, r); return q >= 0 && S.deko[q] === f.id; });
  const geduld = (f) => (f.id === 5 ? 2 : 1);
  function* fang(S, i, x) {
    const f = S.fig[i];
    if (f.schaum) { f.schaum = false; f.tarn = false; x.starr = 3; x.weg = []; yield { t: 'schaum', i, x }; return; }
    f.last.forEach((b) => { const o = S.orte.find((o) => o.p === b.von); o.was = b.was; }); const weg = f.last.length; f.last = [];
    Object.assign(f, { p: S.kammerl, haft: KLAMMERN, tarn: false, blicke: 0, sah: {} }); S.gefangen++; S.alarm++; x.weg = []; x.ziel = null; yield { t: 'erwischt', i, x, weg };
    if (S.alarm >= S.glocken) S.ende = { sieg: false, grund: 'alarm' };
  }
  /** Wache x schaut. Gibt true zurück, wenn sie stehen bleibt. */
  function* schau(S, x) {
    const K = S.wachen.indexOf(x), L = lampe(S, x); let halt = false;
    for (let i = 0; i < S.fig.length; i++) {
      const f = S.fig[i]; if (f.haft || f.p === S.N || !L.includes(f.p) || S.ende) continue;
      if (!f.tarn) { yield* fang(S, i, x); return true; }
      const kennt = f.sah[K] >= S.zug - 1; f.sah[K] = S.zug; if (kennt) continue;
      const ok = passt(S, f); if (!ok) f.blicke++; S.blicke++;
      if (f.blicke > geduld(f)) { yield { t: 'enttarnt', i, x }; yield* fang(S, i, x); return true; }
      yield { t: 'blick', i, x, ok }; if (f.id === 1) halt = true;
    }
    return halt;
  }
  function* wachen(S) {
    for (const x of S.wachen) {
      if (x.starr) { x.starr--; if (!x.starr) yield { t: 'wach', x }; continue; }
      if (!x.weg.length && x.typ === 'W') yield* schau(S, x);
      for (const q of x.weg.slice()) {
        x.dir = richtung(S, x.p, q); const i = wer(S, q);
        if (i >= 0 && x.typ === 'W') { if (S.fig[i].tarn) { x.ziel = null; yield { t: 'stockt', i, x }; } else yield* fang(S, i, x); break; }
        if (i >= 0 && x.typ === 'H') break;
        if (i >= 0) { const z = nach(S, q, x.dir); if (z < 0 || z === S.N || fest(S, z) || wer(S, z) >= 0 || gegner(S, z)) break; S.fig[i].p = z; S.fig[i].sah = {}; x.p = q; yield { t: 'schiebt', i, x }; continue; }
        x.p = q; yield { t: 'geht', x }; if (S.ende) return;
        if (yield* schau(S, x)) break;
      }
      if (S.ende) return;
      if (x.typ === 'H') { const i = S.fig.findIndex((f) => !f.haft && f.p < S.N && [0, 1, 2, 3].some((r) => nach(S, x.p, r) === f.p)); if (i >= 0) { x.weg = []; S.bellt = S.fig[i].p; yield { t: 'bellt', i, x }; } }
    }
    for (const k of S.kameras) {
      k.dir = k.dann; yield { t: 'kamera', k }; const L = kegel(S, k.p, k.dir, 3);
      for (let i = 0; i < S.fig.length; i++) { const f = S.fig[i]; if (f.haft || f.p === S.N || f.tarn || !L.includes(f.p)) continue; S.alarm++; yield { t: 'gefilmt', i, k }; if (S.alarm >= S.glocken) { S.ende = { sieg: false, grund: 'alarm' }; return; } }
      dreh(S, k);
    }
    S.wachen.forEach((x) => { if (!x.starr) plane(S, x); });
    if (S.bellt >= 0) { laerm(S, S.bellt); delete S.bellt; }
  }

  /* ---------- Die Bande ---------- */
  const platz = (f) => (f.id === 4 ? 2 : 1), kann = (S) => S.fig[S.dran];
  /** Erreichbare Felder der Figur, die dran ist: dist und vorgänger. Durch Kollegen geht man durch, stehen bleiben darf man dort nicht. */
  function wege(S) {
    const f = kann(S), D = Array(S.N + 1).fill(99), V = [], L = licht(S), aus = laserAus(S, f), q = [f.p]; D[f.p] = 0;
    while (q.length) {
      const p = q.shift(); if (D[p] >= S.schritte) continue;
      const nb = p === S.N ? ausgaenge(S) : [0, 1, 2, 3].filter((r) => { const k = kante(S, p, r); return !(k === 3 && !aus) && !(k === 4 && !S.schluessel); }).map((r) => nach(S, p, r));
      for (const z of nb) { if (z < 0 || D[z] < 99 || (z < S.N && (fest(S, z) || L.has(z) || gegner(S, z)))) continue; D[z] = D[p] + 1; V[z] = p; q.push(z); }
    }
    return { D, V };
  }
  const frei = (S, p) => p === S.N || (wer(S, p) < 0 || wer(S, p) === S.dran);
  function pfad(S, W, p) { const a = []; for (const v = kann(S).p; p !== v; p = W.V[p]) a.unshift(p); return a; }
  function darf(S) { return !S.ende && !kann(S).haft; }

  /** Alles, was man außer Gehen tun kann. ort: wo man dafür steht, kosten samt Weg. */
  function taten(S, W = wege(S)) {
    if (!darf(S)) return []; const f = kann(S), aus = [];
    const steh = (z, k) => { let b = -1; for (let r = 0; r < 4; r++) { const o = nach(S, z, r); if (o < 0 || o >= S.N || W.D[o] >= 99 || !frei(S, o)) continue; const e = kante(S, o, (r + 2) % 4); if (e === 3 || (e === 4 && !S.schluessel)) continue; if (W.D[o] + k <= S.schritte && (b < 0 || W.D[o] < W.D[b])) b = o; } return b; };
    const dazu = (t, z, k, mehr) => { const ort = steh(z, k); if (ort >= 0) aus.push({ t, z, ort, kosten: W.D[ort] + k, ...mehr }); };
    for (const o of S.orte) { if (o.codes.length) dazu('knack', o.p, PREIS.knack); else if (o.was && f.last.length < platz(f)) dazu('nimm', o.p, PREIS.nimm, { was: o.was }); }
    for (const x of S.wachen) if (x.schluessel || x.jause) dazu('klau', x.p, PREIS.klau, { was: x.schluessel ? 'schluessel' : 'jause' });
    if (S.fig.some((g) => g.haft)) dazu('frei', S.kammerl, PREIS.frei);
    S.fig.forEach((g, i) => { if (i === S.dran || g.haft || g.p === S.N) return; if (f.last.length && g.last.length < platz(g)) dazu('gib', g.p, 0, { an: i }); else if (g.last.length && f.last.length < platz(f)) dazu('hol', g.p, 0, { an: i }); });
    return aus;
  }
  function gehe(S, p, W = wege(S)) {
    const f = kann(S), a = pfad(S, W, p); if (!a.length) return a; S.schritte -= a.length; Object.assign(f, { p, tarn: false, blicke: 0, sah: {} });
    if (p === S.N) { S.geholt.push(...f.last.map((b) => b.was)); f.last = []; pruef(S); }
    return a;
  }
  function pruef(S) { if (!S.ende && S.geholt.length >= S.soll && S.fig.every((f) => f.p === S.N)) S.ende = { sieg: true, sterne: 1 + (S.alarm <= leise(S.fig.length)) + S.jause }; }
  /** Führt eine Tat aus, wenn man schon richtig steht. Tresore gehen extra mit drehe(). */
  function tu(S, a) {
    const f = kann(S); f.tarn = false;
    if (a.t === 'nimm') { const o = S.orte.find((o) => o.p === a.z); f.last.push({ was: o.was, von: o.p }); o.was = null; S.schritte -= PREIS.nimm; }
    if (a.t === 'klau') { const x = gegner(S, a.z); if (x.schluessel) { x.schluessel = false; S.schluessel = true; } else { x.jause = false; S.jause = true; } S.schritte -= PREIS.klau; }
    if (a.t === 'frei') { S.fig.forEach((g) => { if (g.haft) g.haft = 0; }); S.schritte -= PREIS.frei; }
    if (a.t === 'gib') S.fig[a.an].last.push(f.last.pop()); if (a.t === 'hol') f.last.push(S.fig[a.an].last.pop());
  }
  /** Am Tresor z die Zahl n probieren. Antwort: 'offen', 'klick' (erste von zwei), 'hoeher' oder 'tiefer'. */
  function drehe(S, z, n) {
    const o = S.orte.find((o) => o.p === z), c = o.codes[0], f = kann(S); f.tarn = false; S.schritte -= PREIS.knack;
    if (n === c.zahl) { o.codes.shift(); return { t: o.codes.length ? 'klick' : 'offen', was: o.was }; }
    if (n < c.zahl) c.von = Math.max(c.von, n + 1); else c.bis = Math.min(c.bis, n - 1);
    return { t: n < c.zahl ? 'hoeher' : 'tiefer', laut: f.id === 2 ? -1 : laerm(S, f.p) };
  }
  const tarnpreis = (f) => (f.id === 3 ? 0 : PREIS.tarn);
  function tarnbar(S) { const f = kann(S); return darf(S) && f.p !== S.N && f.p !== S.kammerl && !f.tarn && S.schritte >= tarnpreis(f) && !f.last.some((b) => BEUTE[b.was].sperrig); }
  function tarne(S) { const f = kann(S); S.schritte -= tarnpreis(f); f.tarn = true; }
  function pfeife(S) { S.schritte -= PREIS.pfeif; return laerm(S, kann(S).p); }
  /** In der Kammer: eine Büroklammer probieren. */
  function klammer(S) { const f = kann(S), ok = wuerfle(f.haft) === 0; if (ok) { f.haft = 0; S.schritte = start(f) - 1; } else f.haft--; return ok; }

  const start = (f) => SCHRITTE - (f.last.some((b) => BEUTE[b.was].schwer) ? 1 : 0);
  /** Gehen die Wachen nach diesem Zug? */
  const gehtlos = (S) => { const t = TAKT[S.fig.length]; return t[S.takt % t.length] === '1'; };
  function* fertig(S) {
    const f = kann(S);
    if (f.p < S.N && !f.haft && f.last.some((b) => BEUTE[b.was].laut)) { laerm(S, f.p); yield { t: 'kreischt', i: S.dran }; }
    if (gehtlos(S)) { yield* wachen(S); S.zug++; } S.takt++;
    if (!S.ende && S.zug >= S.zeit) S.ende = { sieg: false, grund: 'morgen' };
    if (S.ende) return;
    do S.dran = (S.dran + 1) % S.fig.length; while (S.geholt.length >= S.soll && kann(S).p === S.N);
    S.schritte = kann(S).haft ? 0 : start(kann(S));
  }

  /* ---------- Einbruchserie: Zufallsbanken, die immer weniger Zeit lassen ---------- */
  function serie(nr) {
    const wahl = BANKEN.slice(Math.min(1 + Math.floor(nr / 2), 5), Math.min(4 + nr, BANKEN.length)), b = eins(wahl);
    const plan = Math.random() < 0.5 ? b.plan : b.plan.map((z) => [...z].reverse().join(''));
    return { ...b, plan, id: 'serie', text: `Bank Nummer ${nr} in dieser Nacht.`, neu: '', serie: nr, von: b.id, faktor: Math.max(0.8, 1.15 - nr * 0.05) };
  }

  const A = { BANKEN, STUFEN, BANDE, BEUTE, PREIS, ZAHLEN, neu, leise, gehtlos, fest, kante, nach, kegel, licht, vorschau, wege, frei, pfad, taten, gehe, tu, drehe, tarnbar, tarnpreis, tarne, pfeife, klammer, fertig, passt, geduld, laserAus, ausgaenge, wer, gegner, darf, platz, serie, augen, start };
  if (typeof module !== 'undefined') module.exports = A; else window.Regeln = A;
})();
