/* Durchhänger: alle Regeln ohne Oberfläche. Läuft im Browser (window.Regeln) und in Node.
   Die Wand ist 7 Felder breit. Reihe 0 ist ganz oben, die letzte Reihe ist der Talboden.
   Felder: '=' Band (breiter Absatz), 'o' Griff, '?' bröseliger Griff, '*' Eisgriff, '.' glatte Wand. */
(function (ziel) {
  /* ---------- Zahlen zum Drehen ---------- */
  const B = 7, SEIL = 3, HAND = 3, BRUCH = 1 / 3, WEH_AB = 2;
  /** Wie viel Gewicht hängen darf, bis der Halt reißt. */
  const HALT = { '=': 3, o: 1, '?': 1, '*': 0 }, FEST = 99;
  /** Umrechnung der Zeit eines Einsatzes auf die Zahl der Figuren (Index). */
  const TEMPO = [0, 0, 1, 1.25, 1.5, 1.75, 2];
  const STUFEN = {
    leicht: { name: 'Kaiserwetter', text: 'Mehr Zeit, mehr Pflaster, weniger Steine.', zeit: 1.35, pflaster: 2, haken: 1, takt: 2 },
    normal: { name: 'Bergwetter', text: 'So, wie es im Wetterbericht nicht stand.', zeit: 1, pflaster: 0, haken: 0, takt: 0 },
    schwer: { name: 'Sauwetter', text: 'Wenig Zeit, und der Berg wirft mit Sachen.', zeit: 0.82, pflaster: -2, haken: -1, takt: -1 },
  };
  const TEAM = [
    { id: 'bernd', name: 'Bernd', art: 'Bernhardiner', kurz: 'hält eins mehr', text: 'Stark wie ein Kasten: Jeder Halt trägt bei Bernd eins mehr.' },
    { id: 'gitti', name: 'Gitti', art: 'Gams', kurz: 'nichts bröselt', text: 'Trittsicher: Unter Gitti bricht nie ein Griff, und auf Eis rutscht sie nicht.' },
    { id: 'murmel', name: 'Murmel', art: 'Murmeltier', kurz: 'Haken gratis', text: 'Schlägt Haken ein, ohne dass es Kraft kostet.' },
    { id: 'dora', name: 'Dora', art: 'Dohle', kurz: 'wiegt nichts', text: 'Wiegt nichts. Wer Dora halten muss, merkt es gar nicht.' },
    { id: 'zottel', name: 'Zottel', art: 'Yeti', kurz: 'reicht gratis weiter', text: 'Lange Arme: Gäste anseilen und weiterreichen kostet nichts.' },
    { id: 'resi', name: 'Resi', art: 'Kuh', kurz: 'Steine prallen ab', text: 'Steine prallen an Resi ab. Wer unter ihr klettert, bleibt auch heil.' },
  ];
  const GAESTE = {
    heinz: { name: 'Heinz', titel: 'Schlapfen-Heinz', text: 'In Badeschlapfen auf den Berg. „Im Prospekt war das flacher.“' },
    oma: { name: 'Oma Trude', titel: 'Oma Trude', text: 'Hat Gugelhupf dabei: Wer sie trägt, hat eine Kraft mehr.' },
    jodler: { name: 'Sepp', titel: 'Jodel-Sepp', text: 'Jodelt ununterbrochen. Steine fallen immer dort, wo er ist.' },
    flieger: { name: 'Franz', titel: 'Flatter-Franz', text: 'Hängt mit dem Gleitschirm mitten in der glatten Wand.' },
    wandler: { name: 'Siggi', titel: 'Schlaf-Siggi', text: 'Schlafwandelt: Nach jedem Zug geht er ein Feld weiter.' },
    selfie: { name: 'Chantal', titel: 'Selfie-Chantal', text: '„Kurz stillhalten!“ Wer sie trägt, hat eine Kraft weniger.' },
    manager: { name: 'Dr. Koffer', titel: 'Dr. Koffer', text: 'Reist nur mit Rollkoffer. Wiegt doppelt.' },
  };

  /* ---------- Einsätze ----------
     H Höhe der Wand, start/ziel 'tal' oder 'gipfel', gaeste [wer, Höhe von 0 unten bis 1 oben], dicht Anteil Griffe,
     broesel/eis Anteil davon, stein alle wie viele Züge etwas fällt, lawine statt Steinen, saat legt die Wand fest. */
  const EINSAETZE = [
    { id: 'kuhsteig', name: 'Kuhsteig', text: 'Heinz wollte nur kurz schauen, wo der Weg hinführt.', H: 9, start: 'tal', ziel: 'tal', gaeste: [['heinz', 0.75]], dicht: 0.62, zeit: 15, haken: 3, pflaster: 4, saat: 11 },
    { id: 'broesel', name: 'Bröselwand', text: 'Hält alles. Meistens. Fast.', H: 12, start: 'tal', ziel: 'tal', gaeste: [['oma', 0.8]], dicht: 0.55, broesel: 0.5, zeit: 19, haken: 3, pflaster: 4, neu: 'broesel', saat: 23 },
    { id: 'stein', name: 'Jodelkar', text: 'Sepp jodelt. Der Berg antwortet mit Steinen.', H: 12, start: 'tal', ziel: 'tal', gaeste: [['jodler', 0.8]], dicht: 0.55, broesel: 0.2, stein: 4, zeit: 17, haken: 4, pflaster: 4, neu: 'stein', saat: 35 },
    { id: 'glatt', name: 'Glatte Lüge', text: 'Oben absetzen, unten abholen. Dazwischen: nichts.', H: 15, start: 'gipfel', ziel: 'tal', gaeste: [['flieger', 0.45], ['heinz', 0.7]], dicht: 0.36, broesel: 0.2, stein: 6, zeit: 17, haken: 4, pflaster: 5, neu: 'glatt', saat: 47 },
    { id: 'wandler', name: 'Schnarchspitze', text: 'Siggi träumt von einem Spaziergang. Er macht ihn auch.', H: 13, start: 'tal', ziel: 'tal', gaeste: [['wandler', 0.8], ['heinz', 0.4]], dicht: 0.52, broesel: 0.25, stein: 6, zeit: 26, haken: 4, pflaster: 5, neu: 'wandler', saat: 59 },
    { id: 'bock', name: 'Bockmist', text: 'Dem Steinbock gehört das Band. Alle Bänder, sagt er.', H: 13, start: 'tal', ziel: 'tal', gaeste: [['heinz', 0.82], ['oma', 0.45]], dicht: 0.52, broesel: 0.25, stein: 7, bock: 2, zeit: 28, haken: 4, pflaster: 5, neu: 'bock', saat: 61 },
    { id: 'eis', name: 'Eisbein', text: 'Oben wartet der Hubschrauber. Dazwischen ist es rutschig.', H: 13, start: 'tal', ziel: 'gipfel', gaeste: [['heinz', 0.3], ['flieger', 0.6]], dicht: 0.54, broesel: 0.1, eis: 0.35, stein: 6, zeit: 26, haken: 4, pflaster: 5, neu: 'eis', saat: 73 },
    { id: 'nebel', name: 'Waschküche', text: 'Man sieht die Hand vor Augen nicht. Aber man hört Chantal.', H: 14, start: 'tal', ziel: 'tal', gaeste: [['selfie', 0.8], ['oma', 0.5]], dicht: 0.52, broesel: 0.3, stein: 6, nebel: true, zeit: 25, haken: 4, pflaster: 5, neu: 'nebel', saat: 83 },
    { id: 'lawine', name: 'Frau Holle', text: 'Wer zu laut niest, hat verloren. Dr. Koffer ist erkältet.', H: 14, start: 'tal', ziel: 'tal', gaeste: [['manager', 0.75], ['heinz', 0.4]], dicht: 0.54, broesel: 0.15, eis: 0.15, stein: 7, lawine: true, zeit: 32, haken: 5, pflaster: 5, neu: 'lawine', saat: 97 },
    { id: 'watschen', name: 'Watschenspitz', text: 'Alle auf einmal. Und oben fliegt ein Hubschrauber, der heim will.', H: 15, start: 'tal', ziel: 'gipfel', gaeste: [['jodler', 0.3], ['manager', 0.55], ['selfie', 0.75]], dicht: 0.52, broesel: 0.25, eis: 0.15, stein: 5, bock: 1, zeit: 38, haken: 5, pflaster: 6, saat: 101 },
  ];
  /** Was die Hütte in der Hochsaison spendiert. */
  const AUSRUESTUNG = {
    haken: { name: 'Eine Handvoll Haken', text: 'Zwei Haken mehr in jedem Einsatz.' }, pflaster: { name: 'Pflaster mit Bärchen', text: 'Zwei Pflaster mehr in jedem Einsatz.' },
    zeit: { name: 'Besserer Wetterbericht', text: 'Vier Züge mehr Zeit in jedem Einsatz.' }, sohle: { name: 'Neue Sohlen', text: 'Bröselige Griffe brechen nur noch halb so oft.' },
    handschuh: { name: 'Klebrige Handschuhe', text: 'Griffe und Bänder tragen eins mehr.' }, thermos: { name: 'Thermoskanne', text: 'Der erste Zug jeder Figur hat eine Kraft mehr.' },
  };

  const wuerfel = (S) => { S.z = S.z + 0x6D2B79F5 | 0; let t = S.z; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), weit = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

  /** Der k-te Einsatz der Hochsaison. */
  function einsatz(k, saat = Math.floor(Math.random() * 1e9)) {
    const q = { z: saat }, r = () => wuerfel(q), wer = Object.keys(GAESTE).filter((g) => g !== 'flieger' || k > 2).sort(() => r() - 0.5), n = k < 3 ? 1 : k < 7 ? 2 : 3, oben = k > 2 && r() < 0.35;
    const hoch = n === 1 ? [0.75] : n === 2 ? [0.78, 0.42] : [0.8, 0.55, 0.3], H = Math.min(15, 9 + Math.ceil(k / 2)), art = Math.floor(r() * 4);
    return { id: 'saison', nr: k, name: `Einsatz ${k}`, text: 'Das Telefon läutet schon wieder.', H, start: !oben && k > 2 && r() < 0.25 ? 'gipfel' : 'tal', ziel: oben ? 'gipfel' : 'tal', gaeste: hoch.map((h, i) => [wer[i], h]), dicht: 0.55 - Math.min(0.08, k * 0.01), broesel: 0.2 + 0.1 * r(), eis: art === 1 ? 0.25 : 0, stein: Math.max(4, 8 - Math.floor(k / 2)), lawine: art === 2 && k > 3, bock: art === 3 ? 1 : 0, nebel: k > 4 && r() < 0.2, zeit: Math.round((H + 5 + n * 6 + (oben ? 2 : 0)) * Math.max(0.8, 1.12 - k * 0.03)), haken: 4, pflaster: 5, saat };
  }

  /* ---------- Wand bauen ---------- */
  function wand(f) {
    const q = { z: f.saat }, r = () => wuerfel(q), rr = (a, b) => a + Math.floor(r() * (b - a + 1)), H = f.H, W = [...Array(H)].map(() => Array(B).fill('.'));
    W[H - 1].fill('=');
    /* Bänder alle drei bis vier Reihen, seitlich versetzt */
    const baender = []; let links = r() < 0.5;
    for (let y = H - 4; y >= 2; y -= rr(2, 4)) { const b = rr(2, 3), x = links ? rr(0, 1) : B - b - rr(0, 1); links = !links; for (let i = 0; i < b; i++) W[y][x + i] = '='; baender.push({ y, x0: x, x1: x + b - 1 }); }
    if (f.start === 'gipfel' || f.ziel === 'gipfel') W[0].fill('=');
    /* Zwei Wege aus Griffen vom Tal nach oben, damit jede Reihe erreichbar ist */
    for (const seite of [1, 5]) { let x = seite; for (let y = H - 2; y >= 0; y--) { x = klemm(x + rr(-1, 1), 0, B - 1); if (W[y][x] === '.') W[y][x] = 'o'; if (r() < 0.25) { x = klemm(x + (r() < 0.5 ? 1 : -1), 0, B - 1); if (W[y][x] === '.') W[y][x] = 'o'; } } }
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < B; x++) if (W[y][x] === '.' && r() < (f.dicht - 0.3) * 1.2) W[y][x] = 'o';
    /* Bänder müssen von irgendwo erreichbar sein */
    for (const b of baender) if (!W[b.y + 1].slice(Math.max(0, b.x0 - 1), b.x1 + 2).includes('o')) W[b.y + 1][klemm(rr(b.x0, b.x1), 0, B - 1)] = 'o';
    /* Gäste */
    const gaeste = [], besetzt = (x, y) => gaeste.some((g) => g.x === x && Math.abs(g.y - y) < 2);
    for (const [wer, h] of f.gaeste) {
      const y = Math.round((H - 2) * (1 - h));
      if (wer === 'flieger') {
        /* mitten ins Glatte: rundherum freiräumen, darüber einen Griff lassen */
        const x = rr(2, 4); for (let v = y - 1; v <= y + 1; v++) for (let u = x - 1; u <= x + 1; u++) if (W[v][u] !== '=' || v === y) W[v][u] = '.';
        W[y - 2][x] = W[y - 2][x] === '=' ? '=' : 'o'; W[y - 2][x - 1] = W[y - 2][x - 1] === '=' ? '=' : 'o'; W[y - 1][x - 2] = W[y - 1][x - 2] === '=' ? '=' : 'o'; W[y][x - 2] = W[y][x - 2] === '=' ? '=' : 'o'; W[y + 1][x - 2] = W[y + 1][x - 2] === '=' ? '=' : 'o'; W[y + 2][x - 1] = W[y + 2][x - 1] === '=' ? '=' : 'o';
        gaeste.push({ wer, x, y }); continue;
      }
      const b = baender.filter((c) => !besetzt(c.x0, c.y)).sort((a, c) => Math.abs(a.y - y) - Math.abs(c.y - y))[0] || baender[0], x = wer === 'wandler' ? b.x0 : rr(b.x0, b.x1);
      gaeste.push({ wer, x, y: b.y, ...(wer === 'wandler' ? { dx: 1 } : {}) });
    }
    /* Brösel und Eis verteilen */
    for (let y = 1; y < H - 2; y++) for (let x = 0; x < B; x++) if (W[y][x] === 'o') { const w = r(); if (w < (f.broesel || 0)) W[y][x] = '?'; else if (w < (f.broesel || 0) + (f.eis || 0)) W[y][x] = '*'; }
    /* Jause: abseits der Gäste, auf einem Griff oder Band */
    const frei = []; for (let y = 1; y < H - 4; y++) for (let x = 0; x < B; x++) if (W[y][x] !== '.' && !gaeste.some((g) => weit(g, { x, y }) < 3)) frei.push({ x, y }); const jause = frei[Math.floor(r() * frei.length)] || { x: 3, y: H - 4 }; if (W[jause.y][jause.x] === '.') W[jause.y][jause.x] = 'o';
    const boecke = baender.filter((b) => b.x1 - b.x0 > 0 && !gaeste.some((g) => g.wer === 'wandler' && g.y === b.y)).slice(-(f.bock || 0) || 99).map((b) => ({ x: b.x1, y: b.y, dx: -1 }));
    return { W: W.map((z) => z.join('')), gaeste, jause, boecke: f.bock ? boecke : [] };
  }

  /** Neuer Einsatz. ids: Figuren in Sitz- und Seilreihenfolge. */
  function neu(f, ids, { stufe = 'normal', extra = {} } = {}) {
    const u = STUFEN[stufe], w = wand(f), n = ids.length, H = f.H, y = f.start === 'gipfel' ? 0 : H - 1, e = (k) => extra[k] || 0, mitte = (B - 1) / 2;
    const S = { f, stufe, extra, H, W: w.W, gaeste: w.gaeste.map((g, nr) => ({ ...g, nr, bei: -1, da: false })), jause: { ...w.jause, da: false }, boecke: w.boecke, nagel: [], stein: null, gesehen: [],
      fig: ids.map((id, i) => ({ id, x: Math.round(klemm(mitte + (i - (n - 1) / 2), 0, B - 1)), y, hang: false })), dran: 0, zug: 0, hand: 0,
      haken: Math.max(2, f.haken + (n > 3 ? 1 : 0) + u.haken + 2 * e('haken')), pflaster: Math.max(3, f.pflaster + u.pflaster + 2 * e('pflaster')), verbraucht: 0, zeit: Math.round(f.zeit * TEMPO[n] * u.zeit) + 4 * e('zeit'), ende: null, z: (f.saat * 7919 + ids.length) | 0 };
    S.zeit0 = S.zeit; S.takt = f.stein ? Math.max(3, f.stein + u.takt) : 0; S.bis = S.takt; S.hand = kraft(S, 0); schauen(S); return S;
  }

  /* ---------- Halt, Gewicht, Seil ---------- */
  const id = (S, i) => S.fig[i].id, feld = (S, x, y) => (x < 0 || x >= B || y < 0 || y >= S.H ? null : S.W[y][x]);
  const genagelt = (S, x, y) => S.nagel.some((k) => k.x === x && k.y === y), boden = (S, y) => y === S.H - 1;
  const griffig = (S, x, y) => { const c = feld(S, x, y); return c !== null && (c !== '.' || genagelt(S, x, y)); };
  const last = (S, i) => { const g = S.gaeste.find((q) => q.bei === i); return (id(S, i) === 'dora' ? 0 : 1) + (g ? (g.wer === 'manager' ? 2 : 1) : 0); };
  function halt(S, i) { const p = S.fig[i]; if (boden(S, p.y) || genagelt(S, p.x, p.y)) return FEST; return (HALT[feld(S, p.x, p.y)] || 0) + (id(S, i) === 'bernd' ? 1 : 0) + (S.extra.handschuh || 0); }
  /** Zusammenhängende Hängende: {a, b} erster und letzter, links und rechts davon die Haltenden (oder -1). */
  function trauben(S) { const T = [], F = S.fig; for (let i = 0; i < F.length; i++) if (F[i].hang) { let b = i; while (b + 1 < F.length && F[b + 1].hang) b++; T.push({ a: i, b, l: i - 1, r: b + 1 < F.length ? b + 1 : -1 }); i = b; } return T; }
  /** Was an jeder Figur hängt. Zwei Haltende teilen sich die Last, aufgerundet. frisch: wer gerade stürzt, der Ruck zählt eins mehr. */
  function lasten(S, frisch) { const L = S.fig.map(() => 0); for (const t of trauben(S)) { let g = 0, ruck = 0; for (let i = t.a; i <= t.b; i++) { g += last(S, i); if (frisch && frisch.has(i)) ruck = 1; } g += ruck; const h = [t.l, t.r].filter((k) => k >= 0); for (const k of h) L[k] += Math.ceil(g / h.length); } return L; }
  const ueberlastet = (S) => { const L = lasten(S); return S.fig.findIndex((p, i) => !p.hang && L[i] > halt(S, i)); };
  /** Wo die i-te Figur wegen des Seils sein darf, gemessen an den nächsten Haltenden (und an wem noch). */
  function spielraum(S, i, auch = -1) {
    let x0 = 0, x1 = B - 1, y0 = 0, y1 = S.H - 1, oben = 99; const n = S.fig.length;
    for (const d of [-1, 1]) for (let j = i + d; j >= 0 && j < n; j += d) { const p = S.fig[j]; if (p.hang && j !== auch) continue; const w = SEIL * Math.abs(i - j); x0 = Math.max(x0, p.x - w); x1 = Math.min(x1, p.x + w); y0 = Math.max(y0, p.y - w); y1 = Math.min(y1, p.y + w); if (!p.hang) { oben = Math.min(oben, p.y); break; } }
    return { x0, x1, y0, y1, oben };
  }
  const drin = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;
  /** Nach einer Bewegung von i: Wer hängt, wird am Seil mitgezogen. */
  function nachziehen(S, i) { for (const d of [-1, 1]) for (let j = i + d; j >= 0 && j < S.fig.length && S.fig[j].hang; j += d) { const p = S.fig[j], R = spielraum(S, j, i), y0 = Math.min(R.y1, Math.max(R.y0, Math.min(R.oben, S.H - 1))); p.x = klemm(p.x, R.x0, R.x1); p.y = klemm(p.y, y0, R.y1); if (feld(S, p.x, p.y) === '=') p.hang = false; } }
  const besetzt = (S, x, y, i) => S.boecke.some((b) => b.x === x && b.y === y) || (feld(S, x, y) !== '=' && S.fig.some((p, k) => k !== i && !p.hang && p.x === x && p.y === y));

  /* ---------- Abrutschen ---------- */
  /** Alle in `wer` verlieren den Halt. Das Seil fängt sie, oder es reißt die anderen mit. */
  function sturz(S, wer, E) {
    const F = S.fig, von = {}, ab = {}, offen = new Set(); let weh = 0; const los = (i) => { if (!(i in von)) von[i] = F[i].y; if (!F[i].hang) ab[i] = F[i].y; /* auf dem Band, das nicht hielt, bleibt keiner liegen */ F[i].hang = true; offen.add(i); }; wer.forEach(los);
    const bandUnter = (x, y, bis) => { for (let v = y + 1; v <= bis; v++) if (feld(S, x, v) === '=') return v; return -1; };
    for (let runde = 0; runde < 200; runde++) {
      const T = trauben(S), ganz = T.find((t) => t.l < 0 && t.r < 0);
      if (ganz) { /* Keiner hält mehr: Alle fallen gemeinsam, bis der Erste auf einem Band landet. */
        F.forEach((p, i) => los(i)); const tief = Math.min(...F.map((p) => bandUnter(p.x, p.y, S.H - 1) - p.y));
        F.forEach((p, i) => { p.y += tief; if (feld(S, p.x, p.y) !== '=') { E.push({ t: 'fall', i, x: p.x, y: p.y }); return; } p.hang = false; if (p.y - von[i] >= WEH_AB) weh++; E.push({ t: 'fall', i, x: p.x, y: p.y, plumps: true }); }); continue;
      }
      const L = lasten(S, offen), k = F.findIndex((p, i) => !p.hang && L[i] > halt(S, i));
      if (k >= 0) { los(k); E.push({ t: 'reisst', i: k }); continue; }
      /* Alles hält: die Gestürzten ans straffe Seil hängen */
      let wieder = false;
      for (const t of T) {
        let neu = false; for (let i = t.a; i <= t.b; i++) if (offen.has(i)) neu = true; if (!neu) continue;
        for (let i = t.a; i <= t.b; i++) offen.add(i);
        const l = t.l >= 0 ? F[t.l] : null, r = t.r >= 0 ? F[t.r] : null, m = t.b - t.a + 2;
        const plan = []; /* erst schauen, wer unterwegs auf einem Band landet, sonst alle zugleich ins Seil */
        for (let i = t.a; i <= t.b && !wieder; i++) {
          const a = i - t.a + 1, b = m - a, p = F[i], x = l && r ? Math.round(l.x + (r.x - l.x) * a / m) : (l || r).x, y = Math.min(S.H - 1, l ? l.y + SEIL * a : 99, r ? r.y + SEIL * b : 99) /* zu tief gefallen: Das Seil federt zurück */, mind = Math.max(0, l ? l.y - SEIL * a : 0, r ? r.y - SEIL * b : 0);
          const tabu = i in ab ? ab[i] : -1, v = y <= p.y ? (feld(S, x, y) === '=' && y > tabu ? y : -1) : bandUnter(x, Math.max(p.y, mind - 1, tabu), y); if (v > 0) { p.x = x; p.y = v; p.hang = false; wieder = true; E.push({ t: 'fall', i, x, y: v, plumps: true }); } else plan.push({ i, x, y });
        }
        if (!wieder) for (const { i, x, y } of plan) { F[i].x = x; F[i].y = y; E.push({ t: 'fall', i, x, y }); }
        if (wieder) break;
      }
      if (!wieder) break;
    }
    if (weh) { weh = Math.min(2, weh); S.pflaster -= weh; S.verbraucht += weh; E.push({ t: 'weh', n: weh }); if (S.pflaster <= 0) S.ende = { sieg: false, grund: 'pflaster' }; }
    else if (Object.keys(von).length) E.push({ t: 'gehalten', wer: Object.keys(von).map(Number), von: F.map((p, i) => i).filter((i) => !F[i].hang && !(i in von) && ((F[i - 1] || {}).hang || (F[i + 1] || {}).hang)) });
    ankommen(S, E);
  }

  const imZiel = (S, p) => p.y === (S.f.ziel === 'gipfel' ? 0 : S.H - 1);
  function ankommen(S, E) {
    for (const g of S.gaeste) if (g.bei >= 0 && !S.fig[g.bei].hang && imZiel(S, S.fig[g.bei])) { E.push({ t: 'da', g: g.nr, i: g.bei }); g.da = true; g.bei = -1; }
    for (const p of S.fig) if (!S.jause.da && p.x === S.jause.x && p.y === S.jause.y) { S.jause.da = true; E.push({ t: 'jause', i: S.fig.indexOf(p) }); }
    if (!S.ende && S.gaeste.every((g) => g.da)) { const heil = S.verbraucht <= 1; S.ende = { sieg: true, heil, jause: S.jause.da, sterne: 1 + (heil ? 1 : 0) + (S.jause.da ? 1 : 0) }; }
    schauen(S);
  }
  /** Im Nebel sieht man nur, was in der Nähe war. */
  function schauen(S) { if (S.f.nebel) for (const p of S.fig) for (let y = Math.max(0, p.y - 3); y <= Math.min(S.H - 1, p.y + 2); y++) if (!S.gesehen.includes(y)) S.gesehen.push(y); }

  /* ---------- Zug ---------- */
  function kraft(S, i) { const g = S.gaeste.find((q) => q.bei === i); return HAND + (g && g.wer === 'oma' ? 1 : 0) - (g && g.wer === 'selfie' ? 1 : 0) + (S.zug < S.fig.length ? S.extra.thermos || 0 : 0); }
  const klon = (S) => ({ ...S, W: S.W.slice(), fig: S.fig.map((p) => ({ ...p })), gaeste: S.gaeste.map((g) => ({ ...g })), jause: { ...S.jause }, boecke: S.boecke.map((b) => ({ ...b })), nagel: S.nagel.slice(), stein: S.stein && { ...S.stein }, gesehen: S.gesehen.slice() });
  /** Versetzt i nach x, y und sagt, warum es nicht geht (oder null). S wird verändert. */
  function setz(S, i, x, y) {
    const p = S.fig[i], g = griffig(S, x, y), F = S.fig; if (feld(S, x, y) === null) return 'rand';
    if (g && besetzt(S, x, y, i)) return S.boecke.some((b) => b.x === x && b.y === y) ? 'bock' : 'voll'; if (!g && S.boecke.some((b) => b.x === x && b.y === y)) return 'bock';
    const R = spielraum(S, i); if (!drin(R, x, y)) return 'seil';
    if (!g) { if (R.oben > 90) return 'keiner'; if (y < R.oben) return 'glatt'; }
    p.x = x; p.y = y; p.hang = !g; if (F.every((q) => q.hang)) return 'keiner'; nachziehen(S, i); return ueberlastet(S) >= 0 ? 'schwer' : null;
  }
  /** Probiert ein Feld aus: warum geht es nicht? */
  const warum = (S, x, y) => (weit(S.fig[S.dran], { x, y }) > 1 && x !== S.fig[S.dran].x ? 'weit' : setz(klon(S), S.dran, x, y));

  function taten(S) {
    if (S.ende || S.hand < 0) return []; const i = S.dran, p = S.fig[i], T = [], h = S.hand, zottel = id(S, i) === 'zottel';
    if (h > 0) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = p.x + dx, y = p.y + dy; if (!dx && !dy && !(p.hang && griffig(S, x, y))) continue; if (feld(S, x, y) !== null && !setz(klon(S), i, x, y)) T.push({ t: 'geh', x, y }); }
      /* Abseilen: in einem Rutsch geradeaus hinunter, höchstens bis zum nächsten Band */
      if (feld(S, p.x, p.y + 1) !== '=') for (let y = p.y + 2; y < S.H; y++) { if (!setz(klon(S), i, p.x, y)) T.push({ t: 'geh', x: p.x, y, ab: true }); if (feld(S, p.x, y) === '=') break; }
      const N = genagelt(S, p.x, p.y);
      if (N && feld(S, p.x, p.y) !== '.') { const Q = klon(S); Q.nagel = Q.nagel.filter((k) => k.x !== p.x || k.y !== p.y); if (ueberlastet(Q) < 0) T.push({ t: 'raus' }); }
      if (!p.hang) for (const j of [i - 1, i + 1]) if (S.fig[j]) { const q = S.fig[j], k = feld(S, p.x, p.y) === '=' ? p.y : p.y + 1; if (q.y > k && !setz(klon(S), j, p.x, k)) T.push({ t: 'zieh', i: j, x: p.x, y: k }); }
    }
    if ((h > 0 || id(S, i) === 'murmel') && S.haken > 0 && !boden(S, p.y) && !genagelt(S, p.x, p.y) && (!p.hang || (feld(S, p.x, p.y) === '.' || !besetzt(S, p.x, p.y, i)))) T.push({ t: 'haken' });
    /* Haken über den Kopf: macht aus glatter Wand einen Tritt */
    if ((h > 0 || id(S, i) === 'murmel') && S.haken > 0 && !p.hang && feld(S, p.x, p.y - 1) === '.' && !genagelt(S, p.x, p.y - 1)) T.push({ t: 'haken', oben: true });
    if (h > 0 || zottel) {
      const traegt = S.gaeste.find((g) => g.bei === i);
      if (!traegt) { for (const g of S.gaeste) if (!g.da && g.bei < 0 && weit(g, p) <= 1) { const Q = klon(S); Q.gaeste[g.nr].bei = i; if (ueberlastet(Q) < 0) T.push({ t: 'nimm', g: g.nr }); } }
      else for (const j of [i - 1, i + 1]) if (S.fig[j] && !S.gaeste.some((g) => g.bei === j)) { const Q = klon(S); Q.gaeste[traegt.nr].bei = j; if (ueberlastet(Q) < 0) T.push({ t: 'gib', g: traegt.nr, i: j }); }
    }
    return T;
  }
  const kosten = (S, a) => ((a.t === 'haken' && id(S, S.dran) === 'murmel') || ((a.t === 'nimm' || a.t === 'gib') && id(S, S.dran) === 'zottel') ? 0 : 1);
  const bruch = (S, i) => (id(S, i) === 'gitti' ? 0 : BRUCH / (1 + (S.extra.sohle || 0)));

  /** Führt eine Tat aus und liefert, was passiert ist. glueck: true/false legt den Wurf beim Bröselgriff fest (fürs Vorausdenken). */
  function tu(S, a, glueck) {
    const i = S.dran, p = S.fig[i], E = []; S.hand -= kosten(S, a);
    if (a.t === 'geh' || a.t === 'zieh') {
      const k = a.t === 'geh' ? i : a.i, q = S.fig[k]; setz(S, k, a.x, a.y);
      if (!q.hang && feld(S, a.x, a.y) === '?' && !genagelt(S, a.x, a.y)) {
        const b = bruch(S, k), haelt = b === 0 || (glueck === undefined ? wuerfel(S) >= b : glueck), z = [...S.W[a.y]]; z[a.x] = haelt ? 'o' : '.'; S.W[a.y] = z.join(''); E.push({ t: 'geh', i: k }, { t: haelt ? 'gut' : 'bricht', x: a.x, y: a.y, i: k });
        if (!haelt) sturz(S, [k], E);
      } else E.push({ t: 'geh', i: k });
    } else if (a.t === 'haken' && a.oben) { S.haken--; S.nagel.push({ x: p.x, y: p.y - 1 }); }
    else if (a.t === 'haken') { S.haken--; S.nagel.push({ x: p.x, y: p.y }); p.hang = false; if (feld(S, p.x, p.y) === '?') { const z = [...S.W[p.y]]; z[p.x] = 'o'; S.W[p.y] = z.join(''); } }
    else if (a.t === 'raus') { S.haken++; S.nagel = S.nagel.filter((k) => k.x !== p.x || k.y !== p.y); }
    else if (a.t === 'nimm') { const g = S.gaeste[a.g]; g.bei = i; E.push({ t: 'nimm', g: a.g }); }
    else if (a.t === 'gib') { S.gaeste[a.g].bei = a.i; E.push({ t: 'gib', g: a.g, i: a.i }); }
    if (!S.ende) ankommen(S, E); return E;
  }

  /* ---------- Der Berg ist dran ---------- */
  /** Wen der Stein (oder die Lawine) trifft: alle auf der Bahn, die nur an einem Griff kleben. */
  function getroffen(S, st = S.stein) {
    if (!st) return []; const schirm = (p) => S.fig.some((q, k) => id(S, k) === 'resi' && !q.hang && q.x === p.x && q.y <= p.y && q.y >= st.y0);
    return S.fig.map((p, i) => i).filter((i) => { const p = S.fig[i]; return !p.hang && Math.abs(p.x - st.x) <= st.b && p.y >= st.y0 && p.y <= st.y1 && !boden(S, p.y) && !genagelt(S, p.x, p.y) && (st.b || feld(S, p.x, p.y) !== '=') && !schirm(p); });
  }
  /** Alles, was nach diesem Zug sicher passiert: Eis, Stein, Bock, Schlafwandler. */
  function berg(S, E) {
    const i = S.dran, p = S.fig[i];
    if (!p.hang && feld(S, p.x, p.y) === '*' && !genagelt(S, p.x, p.y) && id(S, i) !== 'gitti') { E.push({ t: 'rutsch', i }); const Q = klon(S); if (griffig(S, p.x, p.y + 1) && !setz(Q, i, p.x, p.y + 1)) { setz(S, i, p.x, p.y + 1); E.push({ t: 'geh', i }); } else sturz(S, [i], E); if (S.ende) return; }
    if (S.stein && --S.stein.n <= 0) { const st = S.stein, T = getroffen(S, st); S.stein = null; E.push({ t: st.b ? 'lawine' : 'stein', st, wer: T, resi: S.fig.some((q, k) => id(S, k) === 'resi' && !q.hang && Math.abs(q.x - st.x) <= st.b && q.y >= st.y0 && q.y <= st.y1) }); if (T.length) sturz(S, T, E); if (S.ende) return; }
    for (const b of S.boecke) {
      const x = b.x + b.dx; if (feld(S, x, b.y) !== '=') { b.dx = -b.dx; E.push({ t: 'bock', b: S.boecke.indexOf(b) }); continue; }
      const da = S.fig.map((q, k) => k).filter((k) => !S.fig[k].hang && S.fig[k].x === x && S.fig[k].y === b.y); if (da.length && genagelt(S, x, b.y)) { b.dx = -b.dx; E.push({ t: 'bock', b: S.boecke.indexOf(b), prallt: true }); continue; }
      b.x = x; E.push({ t: 'bock', b: S.boecke.indexOf(b), wer: da }); if (da.length) { sturz(S, da, E); if (S.ende) return; }
    }
    for (const g of S.gaeste) if (g.dx && !g.da && g.bei < 0) { if (feld(S, g.x + g.dx, g.y) !== '=') g.dx = -g.dx; if (feld(S, g.x + g.dx, g.y) === '=') g.x += g.dx; E.push({ t: 'wandelt', g: g.nr }); }
    ankommen(S, E);
  }
  /** Wo als Nächstes etwas herunterkommt. */
  function loest(S, E) {
    if (!S.takt || S.stein || --S.bis > 0) return; S.bis = S.takt; const F = S.fig, J = S.gaeste.find((g) => g.wer === 'jodler' && !g.da), breit = S.f.lawine ? 1 : 0;
    const klebt = F.filter((p) => !boden(S, p.y) && (breit || feld(S, p.x, p.y) !== '=')), wo = J ? (J.bei >= 0 ? F[J.bei] : J) : klebt.length ? klebt[Math.floor(wuerfel(S) * klebt.length)] : null; let x = wo ? wo.x : Math.floor(wuerfel(S) * B), yy = wo ? wo.y : 3;
    if (breit) x = klemm(x, 1, B - 2);
    let y0 = yy; if (breit) y0 = Math.max(0, yy - 5); else while (y0 > 0 && yy - y0 < 4 && feld(S, x, y0 - 1) !== '=') y0--;
    let y1 = Math.max(yy, y0); if (breit) y1 = Math.min(S.H - 1, yy + 4); else while (y1 < S.H - 1 && feld(S, x, y1) !== '=') y1++;
    S.stein = { x, y0, y1, b: breit, n: breit ? 3 : 2 }; E.push({ t: 'loest', st: { ...S.stein } });
  }
  function fertig(S) {
    const E = []; berg(S, E); if (S.ende) return E; S.zeit--; S.zug++; if (S.zeit <= 0) { S.ende = { sieg: false, grund: 'zeit' }; E.push({ t: 'aus' }); return E; }
    loest(S, E); S.dran = (S.dran + 1) % S.fig.length; S.hand = kraft(S, S.dran); return E;
  }

  ziel.Regeln = { B, SEIL, HAND, HALT, FEST, STUFEN, TEAM, GAESTE, EINSAETZE, AUSRUESTUNG, einsatz, wand, neu, klon, taten, kosten, bruch, tu, warum, getroffen, berg, fertig, lasten, halt, last, feld, genagelt, griffig, boden, weit, kraft, trauben };
})(typeof module === 'undefined' ? window : module.exports);
