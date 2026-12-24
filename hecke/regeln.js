/* Stutzig: die Regeln. Ohne Bildschirm, läuft auch in Node.
   Die Hecke ist ein Feld aus 100 × 110 Zellen. Jede Figur ist eine Schablone darauf.
   Wer schneidet, nimmt Zellen weg; was danach nicht mehr am Stamm hängt, fällt ab. */
((welt) => {
  const F = typeof module !== 'undefined' ? require('./figuren.js') : welt.Figuren;
  const { W, H } = F, Z = W * H;

  /* ---------- Zahlen zum Drehen ---------- */
  const LAENGE = 48;        // so viel Laub schafft die Heckenschere in einem Zug (Zellen)
  const BREITE = 2.1;       // halbe Schnittbreite
  const KUNDEN = 3;         // so viele Figuren stehen je Garten zur Wahl
  const FAHNEN = KUNDEN;    // jeder hat für jeden Kunden ein Fähnchen, es kommt nur auf die Reihenfolge an
  /* Wert des ersten, zweiten … Fähnchens bei einem Kunden, nach Zahl der Spieler */
  const WERT = { 2: [10, 4], 3: [10, 6, 2], 4: [10, 7, 4, 1], 5: [10, 7, 5, 3, 1], 6: [10, 8, 6, 4, 2, 1] };
  const VOLL = 0.88;        // so viel Deckung gilt schon als 100 Prozent, ganz genau trifft es keiner
  const WUCHS = 0.5;        // so wahrscheinlich treibt eine Randzelle nach jeder Runde aus
  const GAERTEN = { 2: 3, 3: 3, 4: 3, 5: 2, 6: 2 };
  const RUNDEN = { 2: 6, 3: 5, 4: 4, 5: 4, 6: 3 };
  const GERAETE = {
    giessen: { name: 'Gießen', r: 11.5, immer: true, kurz: 'Hier wächst es sofort dicht zu.' },
    schablone: { name: 'Schablone', r: 17, kurz: 'Schneidet im Kreis genau an der Linie.' },
    saege: { name: 'Motorsäge', laenge: 100, b: 1.5, kurz: 'Ein gerader Schnitt quer durch alles.' },
    ziege: { name: 'Ziege', r: 17, ab: 56, kurz: 'Frisst ein großes Loch, kommt aber nur unten hin.' },
    nest: { name: 'Vogelnest', r: 12, frei: true, kurz: 'Eine Runde darf hier keiner schneiden. Danach bist du noch dran.' },
  };
  /* Trinkgeld je Garten nach Reihenfolge, damit kein Platz am Tisch besser ist; gemessen mit test/simulate.js */
  const TRINKGELD = { 2: [2, 0], 3: [0, 0, 6], 4: [0, 0, 0, 7], 5: [0, 0, 2, 2, 9], 6: [0, 0, 3, 8, 10, 15] };

  function wuerfler(saat) { let a = saat >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* Zufall aus dem Spielstand, damit eine geladene Partie gleich weitergeht */
  const zufall = (S) => { S.saat = (S.saat + 0x9e3779b9) >>> 0; return wuerfler(S.saat)(); };
  function mische(S, l) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(zufall(S) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }

  const STAMM = new Uint8Array(Z);
  for (let y = 66; y < H; y++) for (let x = 48; x < 52; x++) STAMM[y * W + x] = 1;

  /** Eine frische, ungeschnittene Hecke mit leicht buckligem Rand. */
  function neueHecke(S) {
    const h = new Uint8Array(Z), p = Array.from({ length: 6 }, () => zufall(S) * 6.3);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const l = 3.2 + Math.sin(y / 9 + p[0]) * 1.1 + Math.sin(y / 4 + p[1]) * 0.6, r = W - 3.2 + Math.sin(y / 10 + p[2]) * 1.1 + Math.sin(y / 4.5 + p[3]) * 0.6, o = 4.5 + Math.sin(x / 8 + p[4]) * 1.1 + Math.sin(x / 3.7 + p[5]) * 0.6;
      const ecke = 7, ex = Math.max(l + ecke - x, x - (r - ecke), 0), ey = Math.max(o + ecke - y, 0);
      if (x >= l && x <= r && y >= o && Math.hypot(ex, ey) <= ecke + 0.5) h[y * W + x] = 1;
    }
    return h;
  }

  /* Maske: für jede Zelle, zu welchen Figuren sie gehört (ein Bit je Figur) */
  const masken = new Map();
  function maske(S) {
    const k = S.figs.map((f) => f.id + (f.sp ? '<' : '')).join();
    if (!masken.has(k)) { const m = new Uint8Array(Z); S.figs.forEach((f, i) => { const r = F.raster(f.id, f.sp); for (let c = 0; c < Z; c++) if (r[c]) m[c] |= 1 << i; }); if (masken.size > 8) masken.clear(); masken.set(k, m); }
    return masken.get(k);
  }
  /** Wie viele Zellen je Maskenwert stehen: daraus folgen alle Ähnlichkeiten auf einmal. */
  function zaehle(S, h = S.h) { const m = maske(S), n = new Int32Array(64); for (let c = 0; c < Z; c++) if (h[c]) n[m[c]]++; return n; }
  /* Schnitt durch Vereinigung: 1 heißt deckungsgleich */
  function deckung(S, n, i) { let drin = 0, alles = 0; for (let k = 0; k < 64; k++) { alles += n[k]; if (k & (1 << i)) drin += n[k]; } return drin / (alles - drin + S.gross[i]); }
  /** Ähnlichkeit in Prozent: 0 ist die ungeschnittene Hecke, 100 die Figur. */
  const prozentAus = (S, n, i) => ((deckung(S, n, i) - S.null_[i]) / (1 - S.null_[i]) / VOLL) * 100;
  const prozent = (S, i, n = zaehle(S)) => Math.max(0, Math.min(100, Math.round(prozentAus(S, n, i))));

  /* Altes Holz: Was in allen drei Figuren steckt, ist zu dick für jede Schere. So bleibt die Hecke immer als Figur erkennbar. */
  const hoelzer = new Map();
  function holz(S) {
    if (S.art !== 'streit') return STAMM;
    const k = S.figs.map((f) => f.id + (f.sp ? '<' : '')).join();
    if (!hoelzer.has(k)) { const m = maske(S), voll = (1 << S.figs.length) - 1, f = new Uint8Array(Z); for (let c = 0; c < Z; c++) f[c] = STAMM[c] || m[c] === voll ? 1 : 0; for (const c of lose(f)) f[c] = 0; if (hoelzer.size > 8) hoelzer.clear(); hoelzer.set(k, f); }
    return hoelzer.get(k);
  }
  function setzeFiguren(S, figs) {
    S.figs = figs;
    const m = maske(S); S.gross = figs.map((_, i) => { let n = 0; for (let c = 0; c < Z; c++) if (m[c] & (1 << i)) n++; return n; });
    const n = zaehle(S); S.null_ = figs.map((_, i) => deckung(S, n, i));
  }

  /* ---------- Partie ---------- */
  function neu(o) {
    const S = { art: o.art || 'streit', saat: (o.saat || 1) >>> 0, leute: o.leute.map((l) => ({ punkte: 0, gaerten: [], ...l })), garten: 0, zug: 0, dran: 0, nester: [], ende: false };
    if (S.art === 'streit') { S.gaerten = o.gaerten || GAERTEN[S.leute.length]; S.runden = o.runden || RUNDEN[S.leute.length]; S.vorrat = mische(S, Object.keys(F.FIGUREN)); pflanze(S); }
    else {
      S.nr = o.nr; S.zuege = o.zuege; S.laenge = o.laenge || LAENGE; S.wuchs = o.wuchs ?? WUCHS; S.wild = o.ziege || 0; S.h = neueHecke(S); S.jung = new Uint8Array(Z);
      S.nester = (o.nester || []).map(([x, y]) => ({ x, y, bis: 1e9 })); setzeFiguren(S, o.figs.map(([id, sp]) => ({ id, sp: !!sp })));
      S.kiste = { ...(o.kiste || {}) };
    }
    return S;
  }
  /** Der nächste Garten: neue Hecke, neue Figuren, alle bekommen dasselbe Gerät. */
  function pflanze(S) {
    const n = S.leute.length; S.garten++; S.zug = 0; S.gesteckt = -1; S.nester = []; S.h = neueHecke(S); S.jung = new Uint8Array(Z);
    if (S.vorrat.length < KUNDEN * 2) S.vorrat = mische(S, Object.keys(F.FIGUREN));
    setzeFiguren(S, sucheKunden(S));
    S.erster = (S.garten - 1) % n; S.dran = S.erster; S.abgerechnet = false;
    const g = mische(S, Object.keys(GERAETE).filter((k) => !GERAETE[k].immer)).slice(0, S.runden >= 5 ? 3 : 2);
    S.leute.forEach((l) => { l.geraet = Object.fromEntries(g.map((k) => [k, 1])); l.fahnen = FAHNEN; });
    S.fahnen = S.figs.map(() => []); // je Kunde die Plätze in der Reihenfolge des Einsteckens
  }
  /* Drei Figuren, die sich genug unterscheiden, dass man um sie streiten kann, und nicht so sehr, dass nur Matsch bleibt */
  function sucheKunden(S) {
    const gleich = (a, b) => { const x = F.raster(a.id, a.sp), y = F.raster(b.id, b.sp); let i = 0, u = 0; for (let c = 0; c < Z; c++) { i += x[c] & y[c]; u += x[c] | y[c]; } return i / u; };
    let best = null, bw = 9;
    for (let k = 0; k < 14; k++) { const l = mische(S, S.vorrat).slice(0, KUNDEN).map((id) => ({ id, sp: zufall(S) < 0.5 })), g = [gleich(l[0], l[1]), gleich(l[0], l[2]), gleich(l[1], l[2])], w = g.reduce((s, x) => s + Math.max(0, 0.54 - x) + Math.max(0, x - 0.68), 0); if (w < bw) { bw = w; best = l; } if (!w) break; }
    S.vorrat = S.vorrat.filter((id) => !best.some((f) => f.id === id)); return best;
  }
  const wert = (S, n) => WERT[S.leute.length][n];
  /** Fähnchen bei einem Kunden einstecken, höchstens eines je Zug. */
  const darfFahne = (S, fig) => S.art === 'streit' && S.leute[S.dran].fahnen > 0 && S.gesteckt !== S.zug && !(fig >= 0 && S.fahnen[fig].includes(S.dran));
  function stecke(S, fig) { if (!darfFahne(S, fig)) return false; S.leute[S.dran].fahnen--; S.fahnen[fig].push(S.dran); S.gesteckt = S.zug; return true; }
  const kiste = (S) => (S.art === 'streit' ? S.leute[S.dran].geraet : S.kiste);
  const runde = (S) => Math.floor(S.zug / S.leute.length) + 1;

  /* ---------- Schneiden ---------- */
  const imNest = (S, c) => { const x = (c % W) + 0.5, y = ((c / W) | 0) + 0.5; return S.nester.some((n) => (x - n.x) ** 2 + (y - n.y) ** 2 < GERAETE.nest.r ** 2); };
  function nestfeld(S) { if (!S.nester.length) return null; const f = new Uint8Array(Z); for (let c = 0; c < Z; c++) if (imNest(S, c)) f[c] = 1; return f; }
  const stapel = new Int32Array(Z * 4 + 8);
  /** Zellen, die nicht mehr am Stamm oder an einem Nest hängen. */
  function lose(h, nest) {
    const da = new Uint8Array(Z); let n = 0;
    const rein = (c) => { if (h[c] && !da[c]) { da[c] = 1; stapel[n++] = c; } };
    for (let y = 66; y < H; y++) for (let x = 48; x < 52; x++) rein(y * W + x);
    if (nest) for (let c = 0; c < Z; c++) if (nest[c]) rein(c);
    while (n) { const c = stapel[--n], x = c % W; if (x) rein(c - 1); if (x < W - 1) rein(c + 1); if (c >= W) rein(c - W); if (c < Z - W) rein(c + W); }
    const l = []; for (let c = 0; c < Z; c++) if (h[c] && !da[c]) l.push(c); return l;
  }
  function amKreis(x, y, r, fn) { for (let b = Math.max(0, Math.floor(y - r)); b <= Math.min(H - 1, Math.ceil(y + r)); b++) for (let a = Math.max(0, Math.floor(x - r)); a <= Math.min(W - 1, Math.ceil(x + r)); a++) if ((a + 0.5 - x) ** 2 + (b + 0.5 - y) ** 2 <= r * r) fn(b * W + a); }
  function laub(h, x, y, r) { let j = false; amKreis(x, y, r, (c) => { if (h[c] && !STAMM[c]) j = true; }); return j; }

  /** Kürzt einen Fingerweg auf das, was die Schere schafft. Luft kostet nichts. Gibt { weg, rest }. */
  function messe(h, punkte, laenge, b) {
    const weg = [punkte[0]]; let rest = laenge;
    for (let i = 1; i < punkte.length; i++) {
      let [x, y] = punkte[i - 1]; const [zx, zy] = punkte[i], d = Math.hypot(zx - x, zy - y), n = Math.max(1, Math.ceil(d)), s = d / n;
      for (let k = 1; k <= n; k++) { x = punkte[i - 1][0] + ((zx - punkte[i - 1][0]) * k) / n; y = punkte[i - 1][1] + ((zy - punkte[i - 1][1]) * k) / n; if (laub(h, x, y, b)) { if (rest < s) return { weg, rest: 0 }; rest -= s; } weg.push([x, y]); }
    }
    return { weg, rest };
  }
  /** Was passiert, ohne es schon zu tun. t: { k: 'schere'|Gerät, weg: [[x, y] …] } oder { k, x, y }.
      Gibt { weg, faellt, dazu, nest } oder null, wenn es nichts bewirkt. */
  function wirkung(S, t, nest = nestfeld(S)) {
    const w = { weg: [], faellt: [], dazu: [] }, h = S.h, fest = holz(S), G = GERAETE[t.k];
    if (t.k === 'nest') { if (!laub(h, t.x, t.y, 4) || S.nester.some((n) => Math.hypot(n.x - t.x, n.y - t.y) < 14)) return null; w.nest = { x: t.x, y: t.y }; return w; }
    if (t.k === 'giessen') { amKreis(t.x, t.y, G.r, (c) => { if (!h[c]) w.dazu.push(c); }); if (!laub(h, t.x, t.y, G.r - 2)) return null; return w.dazu.length > 5 ? w : null; }
    const neu = h.slice(), nimm = (c) => { if (neu[c] && !fest[c] && !(nest && nest[c])) { neu[c] = 0; w.weg.push(c); } };
    if (t.k === 'schablone') { const m = maske(S), bits = 1 << t.fig; amKreis(t.x, t.y, G.r, (c) => { if (!(m[c] & bits)) nimm(c); }); }
    else if (t.k === 'ziege') amKreis(t.x, t.y, G.r, nimm);
    else { const b = t.k === 'saege' ? G.b : BREITE; for (const [x, y] of t.weg) amKreis(x, y, b, nimm); }
    if (!w.weg.length) return null;
    w.faellt = lose(neu, nest); return w;
  }
  /** Die Ziege braucht einen Platz am Rand, nicht höher als ihr Hals reicht. Gibt die nächste passende Stelle. */
  function ziegenplatz(S, x, y) {
    let best = null, bd = 1e9;
    for (let r = GERAETE.ziege.ab; r < H; r++) for (const seite of [0, 1]) for (let s = 0; s < W; s++) { const a = seite ? W - 1 - s : s; if (!S.h[r * W + a]) continue; const d = Math.hypot(a - x, r - y); if (d < bd) { bd = d; best = [a + 0.5, r + 0.5, seite]; } break; }
    return best;
  }
  function wende(S, t, w) {
    for (const c of w.weg) S.h[c] = 0; for (const c of w.faellt) S.h[c] = 0; for (const c of w.dazu) { S.h[c] = 1; S.jung[c] = 2; }
    if (w.nest) S.nester.push({ ...w.nest, bis: S.zug + S.leute.length, platz: S.dran });
    if (t.k !== 'schere' && !GERAETE[t.k].immer) kiste(S)[t.k]--;
  }
  /** Zug vorbei. Gibt zurück, was dabei passiert: { aus: leere Nester, faellt, dazu, frisst } */
  function weiter(S) {
    const e = { aus: [], faellt: [], dazu: [] }, n = S.leute.length;
    S.zug++; S.dran = (S.dran + 1) % n;
    const bleibt = S.nester.filter((x) => x.bis > S.zug); if (bleibt.length < S.nester.length) { e.aus = S.nester.filter((x) => x.bis <= S.zug); S.nester = bleibt; e.faellt = lose(S.h, nestfeld(S)); for (const c of e.faellt) S.h[c] = 0; }
    const schluss = S.art === 'streit' ? S.zug >= S.runden * n : S.zug >= S.zuege;
    if (!schluss) {
      const wuchs = S.art === 'streit' ? S.zug % n === 0 : S.zug % 3 === 0, p = S.art === 'streit' ? WUCHS : S.wuchs;
      if (wuchs) for (let c = 0; c < Z; c++) if (S.jung[c]) S.jung[c]--;
      if (wuchs && p) e.dazu = treibe(S, p);
      if (S.wild && S.zug % S.wild === 0) { const s = zufall(S) < 0.5 ? -9 : W + 9, z = ziegenplatz(S, s, 60 + zufall(S) * 45); if (z) { const w = wirkung(S, { k: 'ziege', x: z[0], y: z[1] }); if (w) { for (const c of w.weg) S.h[c] = 0; for (const c of w.faellt) S.h[c] = 0; e.frisst = { ...w, x: z[0], y: z[1], seite: z[2] }; } } }
    }
    S.fertig = schluss; if (schluss && S.art !== 'streit') S.ende = true;
    return e;
  }
  /* Austreiben: Randzellen wachsen, enge Schlitze schneller */
  function treibe(S, p) {
    const h = S.h, dazu = [];
    for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const c = y * W + x; if (h[c]) continue; let n = h[c - 1] + h[c + 1] + h[c - W] + (y < H - 1 ? h[c + W] + h[c + W - 1] + h[c + W + 1] : 0) + h[c - W - 1] + h[c - W + 1]; if (n >= 2 && zufall(S) < p * (n / 4)) dazu.push(c); }
    for (const c of dazu) { h[c] = 1; S.jung[c] = 2; } return dazu;
  }
  /** Ein Garten ist fertig: Die ähnlichste Figur gilt, nur ihre Fähnchen zahlen: Wert mal Ähnlichkeit.
      Gibt { fig, p: [Prozent je Figur], plus: [Punkte je Platz], trink: [davon Trinkgeld] }. */
  function abrechnen(S) {
    const n = zaehle(S), roh = S.figs.map((_, i) => prozentAus(S, n, i)), fig = roh.indexOf(Math.max(...roh)), p = S.figs.map((_, i) => prozent(S, i, n)), N = S.leute.length;
    const trink = S.leute.map((_, i) => TRINKGELD[N][(i - S.erster + N) % N]), plus = trink.slice();
    S.fahnen[fig].forEach((i, k) => (plus[i] += Math.round((wert(S, k) * p[fig]) / 10)));
    if (!S.abgerechnet) { S.abgerechnet = true; S.leute.forEach((l, i) => { l.punkte += plus[i]; l.gaerten.push(plus[i]); }); (S.album = S.album || []).push({ ...S.figs[fig], p: p[fig] }); if (S.garten >= S.gaerten) S.ende = true; }
    return { fig, p, plus, trink };
  }
  const rang = (S) => S.leute.map((l, i) => ({ i, p: l.punkte })).sort((a, b) => b.p - a.p || a.i - b.i);
  const mittel = (S) => { const n = zaehle(S), l = S.figs.map((_, i) => prozent(S, i, n)); return Math.round(l.reduce((a, b) => a + b, 0) / l.length); };

  /* ---------- Computer ---------- */
  const STUFEN = { lehrling: { proben: 45, fehl: 5, neid: 0, geraet: 0.3 }, geselle: { proben: 150, fehl: 1.5, neid: 0.25, geraet: 0.8 }, meister: { proben: 420, fehl: 0, neid: 0.4, geraet: 1 } };
  /* Von jeder Zelle zur nächsten Luft */
  function zurLuft(h) {
    const von = new Int32Array(Z).fill(-1), q = new Int32Array(Z); let a = 0, b = 0;
    for (let c = 0; c < Z; c++) if (!h[c]) { von[c] = c; q[b++] = c; }
    for (let x = 0; x < W; x++) for (const c of [x, (H - 1) * W + x]) if (h[c] && von[c] < 0) { von[c] = c; q[b++] = c; }
    while (a < b) { const c = q[a++], x = c % W; for (const n of [x ? c - 1 : -1, x < W - 1 ? c + 1 : -1, c - W, c + W < Z ? c + W : -1]) if (n >= 0 && von[n] < 0) { von[n] = von[c]; q[b++] = n; } }
    return von;
  }
  const raender = {};
  /* Umriss der Figur, um eine halbe Schnittbreite nach außen geschoben */
  function rand(f) {
    const k = f.id + (f.sp ? '<' : '');
    return (raender[k] = raender[k] || F.umriss(F.raster(f.id, f.sp), 2).filter((r) => r.length > 20).map((r) => { const l = []; for (let i = 0; i < r.length; i += 2) { const a = r[(i - 2 + r.length) % r.length], b = r[(i + 2) % r.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; l.push([r[i][0] + ((b[1] - a[1]) / d) * (BREITE + 0.5), r[i][1] - ((b[0] - a[0]) / d) * (BREITE + 0.5)]); } return l; }));
  }
  /* Was die Fähnchen wert sind, wenn die Figuren so ähnlich aussehen wie p: Punkte je Platz.
     Je mehr Züge noch kommen, desto unsicherer ist der Sieger. */
  function aussicht(S, p, neu) {
    const rest = Math.max(0, S.runden * S.leute.length - S.zug - 1), T = 2.5 + 2.2 * Math.sqrt(rest), e = p.map((x) => Math.exp(x / T)), s = e.reduce((a, b) => a + b, 0), l = S.leute.map(() => 0);
    S.fahnen.forEach((f, i) => { const q = (e[i] / s) * (Math.max(5, p[i]) + Math.min(35, rest * 3)); f.forEach((who, k) => (l[who] += (q * wert(S, k)) / 10)); if (neu === i) l[S.dran] += (q * wert(S, f.length)) / 10; });
    return l;
  }
  function nutzen(S, p, neid, neu) { const l = aussicht(S, p, neu), ich = S.dran, a = l.filter((_, i) => i !== ich); return l[ich] - neid * (0.6 * Math.max(...a) + (0.4 * a.reduce((x, y) => x + y, 0)) / a.length); }
  function besteFahne(S, p, neid) { let b = null; S.figs.forEach((_, i) => { if (!darfFahne(S, i)) return; const v = nutzen(S, p, neid, i); if (!b || v > b.v) b = { i, v }; }); return b; }
  /** Der Computer überlegt. Gibt { nest?, t? }; die Fahne fragt man danach mit botFahne ab. */
  function botZug(S, w = Math.random, stufe) {
    const B = STUFEN[stufe || S.leute[S.dran].bot || 'geselle'], streit = S.art === 'streit', nest = nestfeld(S), n0 = zaehle(S), m = maske(S), alle = S.figs.map((_, i) => i), vor = alle.map((i) => prozentAus(S, n0, i)), L = streit ? LAENGE : S.laenge, n = new Int32Array(64);
    const fahne = streit && darfFahne(S), wieGut = (p) => (streit ? (fahne ? besteFahne(S, p, B.neid).v : nutzen(S, p, B.neid)) : p.reduce((a, b) => a + b, 0) / p.length), v0 = wieGut(vor);
    let best = null;
    const pruefe = (t) => {
      const e = wirkung(S, t, nest); if (!e || e.nest) return; n.set(n0); for (const c of e.weg) n[m[c]]--; for (const c of e.faellt) n[m[c]]--; for (const c of e.dazu) n[m[c]]++;
      let v = wieGut(alle.map((i) => prozentAus(S, n, i))) - v0;
      if (t.k !== 'schere' && t.k !== 'giessen') v = v * B.geraet - (streit ? 0.8 : 3);
      v += (w() - 0.5) * 2 * B.fehl; if (!best || v > best.v) best = { v, t };
    };
    /* Um welche Figuren geht es mir? Meistens um die, bei der ich am meisten zu holen habe. */
    let ich = alle;
    if (streit) { const wer = alle.map((i) => aussicht(S, vor.map((x, j) => x + (j === i ? 12 : 0)), fahne ? i : -1)[S.dran]), o = alle.slice().sort((a, b) => wer[b] - wer[a]); ich = [o[0], o[0], o[0], o[1]]; }
    const luft = zurLuft(S.h), an = (p) => { const x = Math.max(0, Math.min(W - 1, Math.floor(p[0]))), y = Math.max(0, Math.min(H - 1, Math.floor(p[1]))), c = luft[y * W + x]; return [(c % W) + 0.5, ((c / W) | 0) + 0.5]; };
    const ringe = ich.flatMap((i) => rand(S.figs[i])), summe = ringe.reduce((s, r) => s + r.length, 0);
    const schnitt = (k, laenge) => {
      let z = Math.floor(w() * summe), r = ringe[0]; for (const q of ringe) { if (z < q.length) { r = q; break; } z -= q.length; }
      const len = 2 + Math.floor(w() * Math.min(laenge, r.length - 1)), bogen = []; for (let i = 0; i <= len; i++) bogen.push(r[(z + i) % r.length]);
      const a = bogen[0], b = bogen[len], mitte = k % 3 === 0 ? [a, b] : bogen; return [an(a), ...mitte, an(b)];
    };
    for (let k = 0; k < B.proben; k++) pruefe({ k: 'schere', weg: messe(S.h, schnitt(k, 48), L, BREITE).weg });
    /* Kein guter Schnitt in Reichweite: einen langen planen, die erste Hälfte jetzt, den Rest im nächsten Zug */
    if (B.geraet === 1 || !streit) {
      const eins = best; best = null;
      for (let k = 0; k < B.proben / 2; k++) pruefe({ k: 'schere', weg: messe(S.h, schnitt(k, 90), L * 1.9, BREITE).weg });
      const lang = best; best = eins;
      if (lang && lang.v * (streit ? 0.3 : 0.48) > (best ? best.v : 0)) best = { v: lang.v * 0.45, t: { k: 'schere', weg: messe(S.h, lang.t.weg, L, BREITE).weg } };
    }
    const K = kiste(S), stelle = () => { const r = ringe[Math.floor(w() * ringe.length)]; return r[Math.floor(w() * r.length)]; }, j = B.geraet ? Math.ceil(B.proben / 10) : 0;
    if (K.schablone) for (let k = 0; k < j; k++) { const [x, y] = stelle(); pruefe({ k: 'schablone', x: x + (w() - 0.5) * 16, y: y + (w() - 0.5) * 16, fig: ich[k % ich.length] }); }
     for (let k = 0; k < j; k++) { const [x, y] = stelle(); pruefe({ k: 'giessen', x, y }); }
    if (K.ziege) for (let k = 0; k < j; k++) { const z = ziegenplatz(S, w() < 0.5 ? 0 : W, GERAETE.ziege.ab + w() * 50); if (z) pruefe({ k: 'ziege', x: z[0], y: z[1] }); }
    if (K.saege) for (let k = 0; k < j * 2; k++) { const a = stelle(), b = stelle(), d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 8) continue; const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, g = messe(S.h, [[a[0] - ux * 120, a[1] - uy * 120], [b[0] + ux * 120, b[1] + uy * 120]], GERAETE.saege.laenge, GERAETE.saege.b); pruefe({ k: 'saege', weg: g.weg }); }
    const zug = {};
    /* Nest: dorthin, wo möglichst viel nur mir gehört */
    if (K.nest && streit && S.fahnen.some((f) => f.includes(S.dran)) && w() < 0.4 * B.geraet) { let bw = 0; const f = 1 << ich[0]; for (let k = 0; k < 40; k++) { const x = 8 + w() * 84, y = 8 + w() * 90; let v = 0; amKreis(x, y, GERAETE.nest.r, (c) => { if (S.h[c]) v += m[c] === f ? 1 : m[c] & f ? 0.2 : -1; }); if (v > bw) { bw = v; zug.nest = { k: 'nest', x, y }; } } if (bw < 130) delete zug.nest; }
    if (best && best.v > 0) zug.t = best.t; return zug;
  }
  /** Bei welchem Kunden steckt der Computer nach seinem Schnitt eine Fahne ein? -1: noch warten. */
  function botFahne(S, w = Math.random, stufe) {
    if (!darfFahne(S)) return -1;
    const B = STUFEN[stufe || S.leute[S.dran].bot || 'geselle'], n = zaehle(S), p = S.figs.map((_, i) => prozentAus(S, n, i) + (w() - 0.5) * B.fehl * 4), b = besteFahne(S, p, B.neid), bleibt = S.runden - runde(S);
    return b && (bleibt < S.leute[S.dran].fahnen || b.v > nutzen(S, p, B.neid) + 0.5) ? b.i : -1;
  }

  /* ---------- Speichern: die Hecke als Lauflängen ---------- */
  function packe(S) { const l = []; let v = 0, n = 0; for (let c = 0; c < Z; c++) { if (S.h[c] === v) n++; else { l.push(n); v = S.h[c]; n = 1; } } l.push(n); return JSON.stringify({ ...S, h: l, jung: 0 }); }
  function lade(text) { const S = JSON.parse(text), h = new Uint8Array(Z); let c = 0; S.h.forEach((n, i) => { if (i % 2) h.fill(1, c, c + n); c += n; }); if (c !== Z || !S.figs.every((f) => F.FIGUREN[f.id])) throw Error('kaputt'); S.h = h; S.jung = new Uint8Array(Z); return S; }

  const R = { W, H, LAENGE, BREITE, FAHNEN, GERAETE, STUFEN, GAERTEN, RUNDEN, STAMM, holz, neu, pflanze, kiste, runde, wert, darfFahne, stecke, botFahne, prozent, mittel, wirkung, wende, weiter, messe, ziegenplatz, abrechnen, rang, botZug, wuerfler, zaehle, imNest, lose, packe, lade };
  if (typeof module !== 'undefined') module.exports = R; else welt.Regeln = R;
})(this);
