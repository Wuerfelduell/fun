/* Schlauchsteher: alle Regeln, ohne Oberfläche. Läuft im Browser (window.Regeln) und in Node (Test).
   Ort p: 0 bis C-1 ist die Straße unter Spalte p, danach kommen die Zimmer Stock für Stock von unten nach oben.
   Feuer im Zimmer: 0 aus, 1 klein, 2 mittel, 3 Vollbrand. Wer Vollbrand noch einmal füttert, bekommt eine Ruine. */
(() => {
  /* ---------- Zahlen zum Drehen ---------- */
  const SEITEN = ['schritt', 'schritt', 'wasser', 'wasser', 'griff', 'flamme'];
  const WUERFEL = 4;
  /** So oft darf man in einem Zug noch einmal würfeln. */
  const NOCHMAL = 2;
  /** So viel öfter greift das Feuer von selbst an, je nach Zahl der Figuren. */
  const GLUT = [0, 1, 1, 1, 0.92, 0.9, 0.88];
  const STUFEN = { sanft: { name: 'Lauwarm', glut: 0.65 }, normal: { name: 'Heiß', glut: 1 }, wild: { name: 'Höllisch', glut: 1.35 } };
  const SPRUNG = { basis: 88, stock: 13, helfer: 20 };

  const ROLLEN = [
    { id: 'pumpe', name: 'Pumpen-Paul', kurz: 'Pumpe', text: 'Ein Wasser löscht bei Paul gleich zwei Stufen.' },
    { id: 'leiter', name: 'Leiter-Lotte', kurz: 'Leiter', text: 'Klettert die Drehleiter mit einem Schritt in jeden Stock und stellt sie gratis um.' },
    { id: 'rauch', name: 'Rauch-Rosi', kurz: 'Maske', text: 'Geht auch in den Vollbrand und fliegt dort nie hinaus.' },
    { id: 'tuch', name: 'Fang-Franz', kurz: 'Sprungtuch', text: 'Steht Franz mit dem Tuch unten, landet jeder Sprung weich.' },
    { id: 'chef', name: 'Funk-Fatma', kurz: 'Funk', text: 'Reicht bis zu zwei Würfel weiter statt einem.' },
    { id: 'hund', name: 'Wachtmeister Wuff', kurz: 'Hund', text: 'Läuft zwei Zimmer pro Schritt, und jeder geht ohne Griff mit ihm mit.' },
  ];
  const LEUTE = {
    oma: { name: 'Oma Hilde', puste: 3 }, wanne: { name: 'Herr Schaum', puste: 3 }, nerd: { name: 'Kevin', puste: 3 },
    lockig: { name: 'Frau Wickler', puste: 3 },
    kind: { name: 'Mimi', puste: 2, sprung: 15, text: 'hat wenig Puste, springt aber gern' },
    saenger: { name: 'Kammersänger Bruno', puste: 4, schwer: true, sprung: -15, text: 'ist schwer: Tragen kostet doppelte Schritte' },
    katze: { name: 'Kater Mokka', puste: 5, sprung: 100, laeuft: true, text: 'rennt vor dem Feuer davon und landet immer auf den Pfoten' },
  };
  const KISTE = [
    { id: 'jause', name: 'Jause', ab: 0, text: 'Alle eigenen Würfel neu, auch die Flammen.' },
    { id: 'schaum', name: 'Schaum', ab: 5, text: 'Ein Zimmer ist sofort aus und nass, egal wo.' },
    { id: 'heli', name: 'Hubschrauber', ab: 14, text: 'Holt eine Person aus dem obersten Stock.' },
    { id: 'megafon', name: 'Megafon', ab: 24, text: 'Alle im Haus haben wieder volle Puste.' },
  ];

  /* Plan: oberster Stock zuerst, ein Zeichen je Zimmer.
     T Treppe, k Küche, b Bad, s Schlafzimmer, w Wohnzimmer, i Kinderzimmer, o Büro, l Lager, m Musikzimmer,
     G Gasküche, F Feuerwerk, A Aquarium, . nichts. feuer/zu: [Spalte, Stock], leute: [wer, Spalte, Stock] */
  const EINSAETZE = [
    { id: 'toast', name: 'Der Toast', ort: 'Lindengasse 3', text: 'Kevin wollte nur schnell einen Toast.', wand: '#d98b5f',
      ziel: 'retten', plan: ['swT', 'biT', 'kwT'], feuer: [[0, 0, 2], [1, 0, 1]], leute: [['nerd', 0, 1], ['oma', 1, 2], ['lockig', 0, 2]], leiter: 1, glut: 0.4, spital: 1, ruinen: 3 },
    { id: 'katze', name: 'Kater am Kasten', ort: 'Lindengasse 5', text: 'Mokka kommt nicht freiwillig herunter.', wand: '#7fae9a',
      ziel: 'retten', plan: ['iTs', 'wTb', 'kTo'], feuer: [[0, 0, 2], [0, 1, 2]], leute: [['katze', 0, 2], ['kind', 2, 2], ['lockig', 2, 1], ['nerd', 1, 2]], leiter: 2, glut: 0.8, spital: 1, ruinen: 3 },
    { id: 'grill', name: 'Grillen im Wohnzimmer', ort: 'Am Anger 11', text: 'Alle sind draußen. Jetzt nur noch löschen.', wand: '#e0b04f',
      ziel: 'loeschen', plan: ['sTi', 'wTw', 'kTb'], feuer: [[0, 1, 3], [0, 2, 1], [2, 1, 2], [1, 1, 1]], leute: [], leiter: 0, glut: 1, spital: 0, ruinen: 3 },
    { id: 'fondue', name: 'Fondueabend', ort: 'Am Anger 14', text: 'Käse, Kirsch und eine Gasflasche.', wand: '#b8736b', neu: 'gas',
      ziel: 'retten', plan: ['bTsw', 'wTGi', 'kTol'], feuer: [[2, 0, 2], [3, 1, 2]], leute: [['wanne', 0, 2], ['lockig', 2, 2], ['oma', 3, 2], ['kind', 0, 1], ['nerd', 2, 2]], leiter: 3, glut: 0.9, spital: 1, ruinen: 3 },
    { id: 'altbau', name: 'Altbau ohne Lift', ort: 'Marktplatz 1', text: 'Vier Stockwerke, eine Treppe, viele Ausreden.', wand: '#8d9fc4',
      ziel: 'retten', plan: ['sTi', 'bTw', 'wTs', 'kTl'], feuer: [[2, 0, 2], [2, 1, 1]], leute: [['oma', 0, 3], ['kind', 2, 3], ['wanne', 0, 2], ['nerd', 2, 2], ['lockig', 1, 3]], leiter: 0, glut: 0.85, spital: 1, ruinen: 3 },
    { id: 'oper', name: 'Hohes C', ort: 'Marktplatz 7', text: 'Bruno singt weiter. Bruno wiegt etwas.', wand: '#a985b5',
      ziel: 'retten', plan: ['msT', 'wbT', 'okT'], feuer: [[1, 0, 2], [1, 1, 2]], leute: [['saenger', 0, 2], ['lockig', 1, 2], ['katze', 0, 1], ['oma', 1, 1]], leiter: 0, glut: 0.95, spital: 1, ruinen: 3 },
    { id: 'aqua', name: 'Fischers Fritz', ort: 'Hafenstraße 2', text: 'Im ersten Stock stehen viertausend Liter.', wand: '#5fa3b3', neu: 'aquarium',
      ziel: 'loeschen', plan: ['wsTi', 'oATb', 'lkTw'], feuer: [[0, 0, 3], [1, 0, 2], [0, 1, 1], [3, 0, 2], [3, 1, 1]], leute: [['nerd', 0, 2]], leiter: 0, glut: 1.15, spital: 0, ruinen: 4 },
    { id: 'foehn', name: 'Föhnsturm', ort: 'Bergweg 9', text: 'Der Wind treibt das Feuer nach rechts.', wand: '#c98a4b', wind: 1, neu: 'wind',
      ziel: 'retten', plan: ['bwTs', 'iwTb', 'lkTo'], feuer: [[0, 0, 3], [0, 1, 2]], leute: [['kind', 0, 2], ['oma', 1, 1], ['wanne', 3, 2], ['katze', 3, 1]], leiter: 0, glut: 1.15, spital: 1, ruinen: 4 },
    { id: 'silvester', name: 'Restposten Silvester', ort: 'Hafenstraße 8', text: 'Unten lagern Raketen vom Vorjahr.', wand: '#6f7fb8', neu: 'feuerwerk',
      ziel: 'retten', plan: ['swTi', 'bkTw', 'FoTF'], feuer: [[1, 0, 2], [3, 1, 1]], leute: [['lockig', 0, 2], ['nerd', 1, 2], ['kind', 3, 2], ['oma', 0, 1], ['wanne', 0, 2]], leiter: 3, glut: 0.95, spital: 1, ruinen: 4 },
    { id: 'hotel', name: 'Hotel zur Glut', ort: 'Seepromenade 1', text: 'Bitte nicht stören hängt an jeder Tür.', wand: '#d77f86', neu: 'zu',
      ziel: 'retten', plan: ['sTsb', 'sTsb', 'kTow'], feuer: [[0, 0, 2], [3, 0, 2]], leute: [['wanne', 3, 2], ['oma', 0, 2], ['saenger', 2, 1], ['lockig', 2, 2], ['kind', 0, 1]], zu: [[0, 2], [2, 2], [2, 1]], leiter: 0, glut: 1.1, spital: 2, ruinen: 4 },
    { id: 'halten', name: 'Bis der Löschzug kommt', ort: 'Fabrikstraße 40', text: 'Verstärkung steckt im Stau. Haltet durch.', wand: '#9a8f7c',
      ziel: 'halten', dauer: 16, plan: ['lTol', 'GTow', 'lTkF'], feuer: [[0, 0, 2], [2, 1, 2], [3, 2, 2]], leute: [['nerd', 2, 2], ['katze', 3, 1]], leiter: 3, glut: 1.35, spital: 1, ruinen: 5 },
    { id: 'turm', name: 'Der Glutturm', ort: 'Ringstraße 100', text: 'Fünf Stockwerke und alles auf einmal.', wand: '#7d8790',
      ziel: 'retten', plan: ['.Tsm', 'bTwi', 'oTAs', 'wTGo', 'kTlF'], feuer: [[2, 0, 2], [0, 0, 1], [2, 1, 1]], leute: [['saenger', 3, 4], ['kind', 3, 3], ['oma', 2, 4], ['wanne', 0, 3], ['katze', 3, 2]], zu: [[3, 3]], leiter: 3, glut: 1.15, spital: 2, ruinen: 5 },
  ];
  const ART = { T: 'treppe', k: 'kueche', b: 'bad', s: 'schlaf', w: 'wohn', i: 'kinder', o: 'buero', l: 'lager', m: 'musik', G: 'gas', F: 'feuerwerk', A: 'aquarium' };

  /* ---------- Zufall (steht im Spielstand, damit Laden nichts verändert) ---------- */
  function rnd(S) {
    S.seed = (S.seed + 0x6d2b79f5) | 0; let t = Math.imul(S.seed ^ (S.seed >>> 15), 1 | S.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const aus = (S, l) => l[Math.floor(rnd(S) * l.length)];
  function gewichtet(S, l) { let r = rnd(S) * l.reduce((a, x) => a + x[1], 0); for (const x of l) if ((r -= x[1]) < 0) return x[0]; return l.length ? l[l.length - 1][0] : -1; }

  /* ---------- Nachtschicht: zufällige Häuser, die immer heißer werden ---------- */
  function nacht(n, seed) {
    const S = { seed: seed | 0 }, C = n < 3 ? 3 : 4, F = n < 2 ? 2 : n < 7 ? 3 : n < 10 ? 4 : 5, t = 1 + Math.floor(rnd(S) * (C - 1));
    const sorten = 'kbswiolmswb' + (n > 2 ? 'GA' : '') + (n > 4 ? 'GFA' : ''), plan = [];
    for (let f = 0; f < F; f++) { let z = ''; for (let c = 0; c < C; c++) z += c === t ? 'T' : aus(S, [...sorten]); plan.push(z); }
    const zellen = []; for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) if (c !== t) zellen.push([c, f]);
    const zieh = (l) => l.splice(Math.floor(rnd(S) * l.length), 1)[0];
    const loeschen = n > 1 && n % 4 === 0, unten = zellen.filter((z) => z[1] < 2), oben = zellen.filter((z) => z[1] > 0);
    const herde = loeschen ? Math.min(6, 3 + Math.floor(n / 4)) : Math.min(4, 1 + Math.floor((n + 1) / 3)), feuer = [], leute = [], wer = Object.keys(LEUTE);
    for (let i = 0; i < herde && unten.length; i++) feuer.push([...zieh(unten), i % 2 ? 1 : 2]);
    if (!loeschen) for (let i = 0; i < Math.min(6, 2 + Math.floor(n / 2)) && oben.length; i++) {
      const z = zieh(oben); leute.push([wer.length ? zieh(wer) : 'nerd', ...z]);
    }
    const zu = []; if (n > 5 && leute.length) zu.push(leute[0].slice(1));
    return { id: 'nacht', nacht: n, name: `Nachtschicht, Einsatz ${n}`, ort: aus(S, ['Kirchgasse', 'Bahnhofstraße', 'Mühlweg', 'Rosenhügel', 'Kanalgasse']) + ' ' + (1 + Math.floor(rnd(S) * 60)),
      text: loeschen ? 'Niemand mehr drin, aber es brennt ordentlich.' : 'Mitten in der Nacht geht der Alarm los.', wand: aus(S, ['#d98b5f', '#7fae9a', '#8d9fc4', '#a985b5', '#5fa3b3', '#c98a4b', '#9a8f7c']),
      ziel: loeschen ? 'loeschen' : 'retten', plan, feuer, leute, zu, wind: n > 3 && rnd(S) < 0.3 ? (rnd(S) < 0.5 ? 1 : -1) : 0,
      leiter: t === 0 ? C - 1 : 0, glut: (loeschen ? 1 : 0.65) + n * 0.09, spital: leute.length > 3 ? 1 : leute.length ? 1 : 0, ruinen: C > 3 ? 4 : 3 };
  }

  /* ---------- Aufbau ---------- */
  function neu(E, rollen, opt = {}) {
    const F = E.plan.length, C = E.plan[0].length, S = { E, C, F, seed: opt.seed === undefined ? (Math.random() * 2 ** 31) | 0 : opt.seed, stufe: opt.stufe || 'normal', kiste: opt.kiste || null,
      sitze: opt.sitze || rollen.map((_, i) => i), zimmer: Array(C).fill(null), leute: [], fig: [], leiter: E.leiter, dran: 0, zug: 1, w: [], geworfen: false, ziele: [], gabe: [], nochmal: 0, ende: null };
    for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) { const z = E.plan[F - 1 - f][c]; S.zimmer.push(z === '.' ? null : { art: ART[z], feuer: 0, nass: false, ruine: false, zu: false }); }
    const p = (c, f) => c + C * (f + 1);
    E.feuer.forEach(([c, f, n]) => { S.zimmer[p(c, f)].feuer = n; });
    (E.zu || []).forEach(([c, f]) => { S.zimmer[p(c, f)].zu = true; });
    E.leute.forEach(([typ, c, f], id) => S.leute.push({ id, typ, puste: LEUTE[typ].puste, p: p(c, f), wo: 'drin', trag: -1 }));
    rollen.forEach((r, i) => S.fig.push({ rolle: r, p: Math.round((i + 0.5) * C / rollen.length - 0.5) }));
    ziele(S); return S;
  }
  const stock = (S, p) => Math.floor(p / S.C) - 1, spalte = (S, p) => p % S.C;
  const begehbar = (S, p) => p < S.C || (!!S.zimmer[p] && !S.zimmer[p].ruine);
  /** Die vier Nachbarzimmer, ohne auf Türen zu achten. */
  function neben(S, p) {
    const c = spalte(S, p), l = [];
    if (c > 0) l.push(p - 1); if (c < S.C - 1) l.push(p + 1); if (p + S.C < S.zimmer.length) l.push(p + S.C); if (p >= 2 * S.C) l.push(p - S.C);
    return l.filter((q) => S.zimmer[q]);
  }
  /** Wohin man von p aus mit einem Schritt kommt (Türen und Feuer prüft geht()). */
  function wege(S, p) {
    const c = spalte(S, p), l = [];
    if (p < S.C) { for (let q = 0; q < S.C; q++) if (q !== p) l.push(q); l.push(p + S.C); return l.filter((q) => begehbar(S, q)); }
    if (c > 0) l.push(p - 1); if (c < S.C - 1) l.push(p + 1); if (p < 2 * S.C) l.push(p - S.C);
    const steig = (q) => c === S.leiter || ((S.zimmer[p].art === 'treppe') && S.zimmer[q] && S.zimmer[q].art === 'treppe');
    if (p + S.C < S.zimmer.length && steig(p + S.C)) l.push(p + S.C); if (p >= 2 * S.C && steig(p - S.C)) l.push(p - S.C);
    return l.filter((q) => begehbar(S, q));
  }
  const heiss = (S, q, rolle) => q >= S.C && S.zimmer[q].feuer >= 3 && rolle !== 'rauch';
  function schritte(S, f) {
    const ok = (q) => !(q >= S.C && S.zimmer[q].zu) && !heiss(S, q, f.rolle), eins = wege(S, f.p).filter(ok), l = new Set(eins);
    if (f.rolle === 'hund') eins.forEach((q) => wege(S, q).filter(ok).forEach((r) => l.add(r)));
    if (f.rolle === 'leiter' && spalte(S, f.p) === S.leiter) for (let q = S.leiter; q < S.zimmer.length; q += S.C) if (begehbar(S, q) && ok(q)) l.add(q);
    l.delete(f.p); return [...l];
  }

  /* ---------- Würfel ---------- */
  const frei = (S, s) => S.w.map((w, i) => [w, i]).filter(([w]) => !w.weg && (s ? w.s === s : w.s !== 'flamme')).map((x) => x[1]);
  /** Welche Würfel eine Aktion kostet: zuerst passende, sonst zwei gleiche andere für einen. null: geht nicht. */
  function zahle(S, art, n) {
    if (!n) return []; const nimm = frei(S, art).slice(0, n); let fehlt = n - nimm.length;
    if (fehlt) for (const s of ['schritt', 'wasser', 'griff'].filter((x) => x !== art).sort((a, b) => frei(S, b).length - frei(S, a).length)) {
      const l = frei(S, s); while (fehlt && l.length > 1) { nimm.push(l.shift(), l.shift()); fehlt--; }
    }
    return fehlt ? null : nimm;
  }
  const chance = (S, b) => {
    const f = stock(S, b.p), da = S.fig.filter((x) => x.p === spalte(S, b.p)); if (!da.length) return 0;
    if (da.some((x) => x.rolle === 'tuch')) return 100;
    return Math.max(10, Math.min(100, SPRUNG.basis - SPRUNG.stock * f + SPRUNG.helfer * (da.length - 1) + (LEUTE[b.typ].sprung || 0)));
  };
  const last = (S, i) => S.leute.find((b) => b.wo === 'drin' && b.trag === i) || null;

  /** Alles, was gerade geht: [{t, p, w: Würfel, …}] mit p = Zimmer, das man dafür antippt. */
  function zuege(S) {
    if (S.ende || !S.geworfen) return [];
    const i = S.dran, f = S.fig[i], b = last(S, i), l = [], dazu = (a, art, n) => { const w = zahle(S, art, n); if (w) l.push({ ...a, w, art, n }); };
    const schritt = b && LEUTE[b.typ].schwer ? 2 : 1;
    schritte(S, f).forEach((p) => dazu({ t: 'geh', p }, 'schritt', schritt));
    wege(S, f.p).forEach((p) => { if (p >= S.C && S.zimmer[p].zu) dazu({ t: 'auf', p }, 'griff', 1); });
    const nass = f.p < S.C ? [f.p + S.C, f.p + 2 * S.C] : [f.p, ...neben(S, f.p)];
    nass.forEach((p) => { const z = S.zimmer[p]; if (z && !z.ruine && (z.feuer || !z.nass)) dazu({ t: 'spritz', p }, 'wasser', 1); });
    S.leute.forEach((x) => {
      if (x.wo !== 'drin' || x.trag >= 0) return;
      if (x.p === f.p && !b) dazu({ t: 'nimm', p: x.p, b: x.id }, 'griff', f.rolle === 'hund' ? 0 : 1);
      if (stock(S, x.p) > 0 && f.p === x.p && chance(S, x)) dazu({ t: 'spring', p: x.p, b: x.id, chance: chance(S, x) }, 'griff', 1);
    });
    if (b) {
      S.fig.forEach((x, j) => { if (j !== i && !last(S, j) && (x.p === f.p || wege(S, f.p).includes(x.p))) dazu({ t: 'gib', p: x.p, b: b.id, an: j }, 'griff', 0); });
      if (!S.zimmer[f.p].feuer) dazu({ t: 'ab', p: f.p, b: b.id }, 'griff', 0);
    }
    if (f.p < S.C && f.p !== S.leiter) dazu({ t: 'leiter', p: f.p }, 'schritt', f.rolle === 'leiter' ? 0 : 1);
    return l;
  }

  /* Jede Funktion ändert S und gibt zurück, was passiert ist, damit die Oberfläche es der Reihe nach zeigen kann. */
  function wirf(S, welche) {
    if (S.ende) return [];
    if (!S.geworfen) {
      S.w = S.gabe.map((s) => ({ s, weg: false, geschenkt: true })); S.gabe = [];
      for (let i = 0; i < WUERFEL; i++) S.w.push({ s: aus(S, SEITEN), weg: false }); S.geworfen = true; S.nochmal = NOCHMAL;
      return [{ e: 'wurf', w: S.w.map((_, i) => i).filter((i) => !S.w[i].geschenkt) }];
    }
    if (S.nochmal < 1) return [];
    const l = welche.filter((i) => S.w[i] && !S.w[i].weg && S.w[i].s !== 'flamme'); if (l.length) S.nochmal--; l.forEach((i) => { S.w[i] = { s: aus(S, SEITEN), weg: false }; });
    return [{ e: 'wurf', w: l }];
  }
  function mach(S, a) {
    const i = S.dran, f = S.fig[i], b = a.b === undefined ? null : S.leute[a.b], ev = [];
    a.w.forEach((k) => { S.w[k].weg = true; });
    if (a.t === 'geh') {
      const t = last(S, i), von = f.p; f.p = a.p; ev.push({ e: 'geh', i, von, p: a.p });
      if (t) { t.p = a.p; if (a.p < S.C) raus(S, t, ev); }
    } else if (a.t === 'auf') { S.zimmer[a.p].zu = false; ev.push({ e: 'auf', p: a.p }); }
    else if (a.t === 'spritz') { loesch(S, a.p, f.rolle === 'pumpe' ? 2 : 1); ev.push({ e: 'spritz', i, p: a.p, feuer: S.zimmer[a.p].feuer }); }
    else if (a.t === 'nimm') { b.trag = i; ev.push({ e: 'nimm', b: b.id }); }
    else if (a.t === 'ab') { b.trag = -1; ev.push({ e: 'ab', b: b.id }); }
    else if (a.t === 'gib') { b.trag = a.an; b.p = S.fig[a.an].p; ev.push({ e: 'gib', b: b.id, an: a.an }); if (b.p < S.C) raus(S, b, ev); }
    else if (a.t === 'leiter') { S.leiter = a.p; ev.push({ e: 'leiter', p: a.p }); }
    else if (a.t === 'spring') {
      const gut = rnd(S) * 100 < a.chance; ev.push({ e: 'spring', b: b.id, p: b.p, gut }); b.p = spalte(S, b.p);
      if (gut) raus(S, b, ev); else spital(S, b, ev);
    }
    pruef(S, ev); return ev;
  }
  function loesch(S, p, n) { const z = S.zimmer[p]; z.feuer = Math.max(0, z.feuer - n); if (!z.feuer) z.nass = true; }
  function raus(S, b, ev) { b.wo = 'raus'; b.trag = -1; ev.push({ e: 'raus', b: b.id }); }
  function spital(S, b, ev) { b.wo = 'spital'; b.trag = -1; ev.push({ e: 'spital', b: b.id }); }

  /** Aus der gemeinsamen Kiste, einmal je Einsatz. ziel: Zimmer (schaum) oder Person (heli). */
  function kisteZiele(S) {
    if (S.kiste === 'schaum') return S.zimmer.map((z, p) => (z && !z.ruine && z.feuer ? p : -1)).filter((p) => p >= 0);
    if (S.kiste === 'heli') return S.leute.filter((b) => b.wo === 'drin' && b.trag < 0 && !S.zimmer[b.p + S.C]).map((b) => b.id);
    return S.kiste === 'jause' && !S.geworfen ? [] : [0];
  }
  function kiste(S, ziel) {
    const k = S.kiste, ev = [{ e: 'kiste', k, ziel }]; S.kiste = null;
    if (k === 'schaum') { S.zimmer[ziel].feuer = 0; S.zimmer[ziel].nass = true; }
    if (k === 'heli') raus(S, S.leute[ziel], ev);
    if (k === 'megafon') S.leute.forEach((b) => { b.puste = LEUTE[b.typ].puste; });
    if (k === 'jause') { S.w = S.w.filter((w) => w.geschenkt); for (let i = 0; i < WUERFEL; i++) S.w.push({ s: aus(S, SEITEN), weg: false }); ev.push({ e: 'wurf', w: S.w.map((_, i) => i).filter((i) => !S.w[i].geschenkt) }); }
    pruef(S, ev); return ev;
  }

  /* ---------- Das Feuer ---------- */
  const brennt = (S) => S.zimmer.some((z) => z && z.feuer);
  /** Ein Zimmer, das das Feuer gern hätte: brennende werden heißer, größere Feuer springen über, am liebsten nach oben. */
  function opfer(S) {
    const g = new Map(), plus = (p, n) => g.set(p, (g.get(p) || 0) + n);
    S.zimmer.forEach((z, p) => {
      if (!z || !z.feuer) return; plus(p, z.feuer === 3 ? 1.2 : 2);
      if (z.feuer > 1) neben(S, p).forEach((q) => { const y = S.zimmer[q]; if (y.ruine || y.feuer) return; const d = q - p; plus(q, (d === S.C ? 1.4 : d === -S.C ? 0.4 : S.E.wind ? (d === S.E.wind ? 3 : 0.2) : 0.8)); });
    });
    return gewichtet(S, [...g]);
  }
  /** Die angekündigten Ziele: hier schlägt das Feuer am Ende des Zuges sicher zu. */
  function ziele(S) {
    const n = S.E.glut * GLUT[S.fig.length] * STUFEN[S.stufe].glut, k = Math.floor(n) + (rnd(S) < n % 1 ? 1 : 0); S.ziele = [];
    for (let i = 0; i < k * 4 && S.ziele.length < k; i++) { const p = opfer(S); if (p >= 0 && !S.ziele.includes(p)) S.ziele.push(p); }
  }
  function fuettern(S, p, ev, tiefe = 0) {
    const z = S.zimmer[p]; if (!z || z.ruine) return;
    if (z.nass) { z.nass = false; ev.push({ e: 'zisch', p }); return; }
    if (z.feuer === 3) { if (tiefe) return; ruine(S, p, ev, 'ruine'); neben(S, p).forEach((q) => fuettern(S, q, ev, 1)); return; }
    z.feuer++; ev.push({ e: 'feuer', p, feuer: z.feuer }); if (z.feuer < 3) return;
    if (z.art === 'gas') { ruine(S, p, ev, 'gas'); neben(S, p).forEach((q) => fuettern(S, q, ev, tiefe + 1)); }
    else if (z.art === 'feuerwerk') {
      ruine(S, p, ev, 'feuerwerk'); const l = S.zimmer.map((y, q) => (y && !y.ruine ? q : -1)).filter((q) => q >= 0);
      for (let i = 0; i < 3 && l.length; i++) fuettern(S, l.splice(Math.floor(rnd(S) * l.length), 1)[0], ev, tiefe + 1);
    } else if (z.art === 'aquarium') {
      z.art = 'leer'; z.feuer = 0; ev.push({ e: 'aquarium', p }); neben(S, p).forEach((q) => { const y = S.zimmer[q]; if (!y.ruine) { y.feuer = Math.max(0, y.feuer - 2); y.nass = !y.feuer; } });
    }
  }
  function ruine(S, p, ev, wie) {
    const z = S.zimmer[p]; z.ruine = true; z.feuer = 0; z.nass = false; z.zu = false; ev.push({ e: 'ruine', p, wie });
    S.fig.forEach((f, i) => { if (f.p === p) hinaus(S, i, ev); });
    S.leute.forEach((b) => { if (b.wo === 'drin' && b.p === p) spital(S, b, ev); });
  }
  function hinaus(S, i, ev) { const f = S.fig[i], b = last(S, i); if (b) b.trag = -1; f.p = spalte(S, f.p); ev.push({ e: 'hinaus', i, p: f.p }); }

  /** Zug beenden. gabe: Nummern der Würfel für den Nächsten. Danach ist das Feuer dran. */
  function fertig(S, gabe = []) {
    const ev = [], max = S.fig[S.dran].rolle === 'chef' ? 2 : 1, flammen = frei(S, 'flamme').length;
    S.gabe = gabe.filter((i) => S.w[i] && !S.w[i].weg && S.w[i].s !== 'flamme').slice(0, max).map((i) => S.w[i].s);
    if (S.gabe.length) ev.push({ e: 'gabe', w: S.gabe.slice() });
    for (const p of S.ziele) if (brennt(S)) fuettern(S, p, ev); S.ziele = [];
    for (let i = 0; i < flammen; i++) { const p = opfer(S); if (p >= 0) fuettern(S, p, ev); }
    S.fig.forEach((f, i) => { if (heiss(S, f.p, f.rolle)) hinaus(S, i, ev); });
    S.leute.forEach((b) => {
      if (b.wo !== 'drin' || b.trag >= 0) return; const z = S.zimmer[b.p]; if (!z.feuer) return;
      if (LEUTE[b.typ].laeuft) { const l = neben(S, b.p).filter((q) => !S.zimmer[q].ruine && S.zimmer[q].feuer < z.feuer); if (l.length) { b.p = aus(S, l); ev.push({ e: 'lauf', b: b.id, p: b.p }); return; } }
      b.puste = Math.max(0, b.puste - (z.feuer === 3 ? 2 : 1)); ev.push({ e: 'puste', b: b.id, puste: b.puste }); if (!b.puste) spital(S, b, ev);
    });
    S.zug++; pruef(S, ev, true); if (S.ende) return ev;
    S.dran = (S.dran + 1) % S.fig.length; S.w = []; S.geworfen = false; ziele(S); return ev;
  }

  const zahl = (S) => ({ drin: S.leute.filter((b) => b.wo === 'drin').length, raus: S.leute.filter((b) => b.wo === 'raus').length, spital: S.leute.filter((b) => b.wo === 'spital').length, ruinen: S.zimmer.filter((z) => z && z.ruine).length,
    rest: S.E.ziel === 'halten' ? Math.max(0, S.E.dauer + 1 - S.zug) : 0 });
  function pruef(S, ev, zugende) {
    if (S.ende) return; const n = zahl(S), E = S.E; let sieg = null;
    if (n.spital > E.spital) sieg = false; else if (n.ruinen >= E.ruinen) sieg = false;
    else if (E.ziel === 'retten' ? !n.drin || !brennt(S) : E.ziel === 'loeschen' ? !brennt(S) : !brennt(S) || (zugende && n.rest <= 0)) sieg = true;
    if (sieg === null) return;
    if (sieg) S.leute.forEach((b) => { if (b.wo === 'drin') b.wo = 'raus'; });
    S.ende = { sieg, grund: sieg ? '' : n.spital > E.spital ? 'spital' : 'haus', sterne: sieg ? 1 + (n.spital ? 0 : 1) + (n.ruinen < 2 ? 1 : 0) : 0 }; ev.push({ e: 'ende', sieg });
  }

  const R = { SEITEN, WUERFEL, NOCHMAL, GLUT, STUFEN, ROLLEN, LEUTE, KISTE, EINSAETZE, neu, nacht, zuege, wirf, mach, fertig, kiste, kisteZiele, zahl, chance, last, frei, neben, wege, schritte, stock, spalte, brennt, rnd };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
