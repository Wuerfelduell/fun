/* Verfliest: alle Regeln. Der Spielstand S ist reines JSON, gezeichnet wird anderswo. Läuft im Browser und in node. */
(() => {
  /* Farben: 0 Terrakotta (rot), 1 Zementfliese (blau), 2 Glasur (grün), 3 Terrazzo (weiß) */
  const FARBEN = ['Rot', 'Blau', 'Grün', 'Weiß'];
  const EIMER = 3;
  /* Zeichen im Raum: . Boden, o Rohr (Boden mit Loch), X Einbau, alles andere Wand */
  const LEER = -1, WAND = -2, ROHR = -3, KATZE = -4, EINBAU = -5;
  const RICHT = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  /* Format, Häufigkeit, Wahrscheinlichkeit für ein Werkzeug obendrauf */
  const FORMATE = [[1, 1, 2, 1], [2, 1, 4, 0.5], [3, 1, 4, 0.25], [2, 2, 4, 0.25], [3, 2, 4, 0], [4, 1, 2, 0.2], [3, 3, 1.3, 0], [4, 2, 1.5, 0]];
  const WERKZEUG = {
    bohrer: { name: 'Lochbohrer', text: 'Damit legst du eine Fliese über ein Rohr. Das zählt 3 statt 1.' },
    nass: { name: 'Nassschneider', text: 'Schneidet einmal ganz von selbst und sauber.' },
    hammer: { name: 'Hammer', text: 'Holt eine gelegte Fliese wieder heraus.' },
    katze: { name: 'Katze', text: 'Legt sich bei jemand anderem auf den Boden und bleibt einen Zug lang liegen.' },
  };

  const zufall = (n) => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const wuerfler = (saat) => { let k = 0; return () => zufall(Math.imul(saat, 7919) + k++ * 104729); };
  const rnd = (S) => zufall(S.saat + S.wurf++ * 104729);
  const klon = (x) => JSON.parse(JSON.stringify(x));

  /* ---------- Raum und Boden ---------- */
  const zeichen = (raum, r, c) => (raum[r] && raum[r][c]) || '#';
  const istBoden = (raum, r, c) => { const z = zeichen(raum, r, c); return z === '.' || z === 'o'; };
  const felder = (raum) => raum.join('').split('').filter((z) => z === '.').length;
  function gitter(raum, boden) {
    const g = raum.map((zeile) => [...zeile].map((z) => (z === '.' ? LEER : z === 'o' ? ROHR : z === 'X' ? EINBAU : WAND)));
    boden.steine.forEach((s, i) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) g[s.r + y][s.c + x] = i; });
    const k = boden.katze; if (k) for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (g[k.r + y][k.c + x] === LEER) g[k.r + y][k.c + x] = KATZE;
    return g;
  }
  /** Darf der Stein hierher? Liefert null oder { rohr: Zahl der überdeckten Rohre }. */
  function passt(g, st, r, c, bohrer) {
    let rohr = 0;
    for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) { const v = g[r + y] ? g[r + y][c + x] : undefined; if (v === ROHR) rohr++; else if (v !== LEER) return null; }
    return rohr > (bohrer ? 1 : 0) || rohr === st.w * st.h ? null : { rohr };
  }

  /* ---------- Wünsche der Kundschaft ---------- */
  const amRand = (raum, s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) for (const [a, b] of RICHT) if (zeichen(raum, s.r + y + a, s.c + x + b) === '#') return true; return false; };
  const anEinbau = (raum, s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) for (const [a, b] of RICHT) if (zeichen(raum, s.r + y + a, s.c + x + b) === 'X') return true; return false; };
  const zaehl = (B, f) => B.steine.filter(f).length;
  const ecken = (raum) => { const l = []; raum.forEach((z, r) => [...z].forEach((_, c) => { if (!istBoden(raum, r, c)) return; const w = RICHT.map(([a, b]) => zeichen(raum, r + a, c + b) === '#'); if ((w[0] || w[2]) && (w[1] || w[3])) l.push([r, c]); })); return l; };
  function flecken(g, B, nur) {
    const da = new Set(), l = []; g.forEach((z, r) => z.forEach((v, c) => {
      if (v < 0 || da.has(r * 99 + c)) return; const f = B.steine[v].f; if (nur !== undefined && f !== nur) return;
      const st = [[r, c]], fl = []; da.add(r * 99 + c);
      while (st.length) { const [y, x] = st.pop(); fl.push([y, x]); for (const [a, b] of RICHT) { const w = g[y + a] && g[y + a][x + b]; if (w >= 0 && B.steine[w].f === f && !da.has((y + a) * 99 + x + b)) { da.add((y + a) * 99 + x + b); st.push([y + a, x + b]); } } } l.push(fl);
    })); return l;
  }
  const WUENSCHE = {
    rand: { name: 'Roter Rand', text: 'Jede rote Fliese an der Wand: +3', f: (R, B) => 3 * zaehl(B, (s) => s.f === 0 && amRand(R, s)) },
    gross: { name: 'Groß\u00ADformat', text: 'Jede Fliese ab 6 Feldern: +4', f: (R, B) => 4 * zaehl(B, (s) => s.w * s.h >= 6) },
    klein: { name: 'Klein\u00ADkram', text: 'Jede Fliese mit 1 oder 2 Feldern: +2', f: (R, B) => 2 * zaehl(B, (s) => s.w * s.h <= 2) },
    flaeche: { name: 'Am Stück', text: 'Größte Fläche in einer Farbe: +1 je 2 Felder', f: (R, B, g) => Math.floor(Math.max(0, ...flecken(g, B).map((l) => l.length)) / 2) },
    allein: { name: 'Kunter\u00ADbunt', text: 'Jede Fliese, neben der keine gleiche Farbe liegt: +1', f: (R, B, g) => {
      const nein = new Set(); g.forEach((z, r) => z.forEach((v, c) => { if (v >= 0) for (const [a, b] of [[0, 1], [1, 0]]) { const w = g[r + a] && g[r + a][c + b]; if (w >= 0 && w !== v && B.steine[w].f === B.steine[v].f) { nein.add(v); nein.add(w); } } })); return B.steine.length - nein.size; } },
    spiegel: { name: 'Spiegel\u00ADbild', text: 'Links und rechts gespiegelt gleiche Farbe: +1 je Paar', f: (R, B, g) => { let n = 0; g.forEach((z) => { for (let c = 0; c < z.length >> 1; c++) { const a = z[c], b = z[z.length - 1 - c]; if (a >= 0 && b >= 0 && B.steine[a].f === B.steine[b].f) n++; } }); return n; } },
    ecken: { name: 'Blaue Ecken', text: 'Jede Ecke des Raums in Blau: +4', f: (R, B, g) => 4 * ecken(R).filter(([r, c]) => g[r][c] >= 0 && B.steine[g[r][c]].f === 1).length },
    reihe: { name: 'Bunte Reihen', text: 'Jede Querreihe mit mindestens drei Farben: +2', f: (R, B, g) => 2 * g.filter((z) => new Set(z.filter((v) => v >= 0).map((v) => B.steine[v].f)).size >= 3).length },
    laengs: { name: 'Zum Fenster', text: 'Jeder schmale Streifen ab 3 Feldern: längs +3, quer −1', f: (R, B) => B.steine.reduce((n, s) => n + (Math.min(s.w, s.h) === 1 && Math.max(s.w, s.h) >= 3 ? (s.h > s.w ? 3 : -1) : 0), 0) },
    ganz: { name: 'Ganze Fliesen', text: 'Jede ganze Fliese ohne Schnitt: +1', f: (R, B) => zaehl(B, (s) => !s.schnitt) },
    quadrat: { name: 'Quadrate', text: 'Jedes Quadrat ab 2 × 2: +4', f: (R, B) => 4 * zaehl(B, (s) => s.w === s.h && s.w > 1) },
    wenig: { name: 'Von allem etwas', text: '+2 je Feld der seltensten Farbe', f: (R, B) => 2 * Math.min(...[0, 1, 2, 3].map((f) => B.steine.reduce((n, s) => n + (s.f === f ? s.w * s.h : 0), 0))) },
    laeufer: { name: 'Grüner Läufer', text: 'Grüne Fläche am Stück: +2 je Reihe, über die sie reicht', f: (R, B, g) => 2 * Math.max(0, ...flecken(g, B, 2).map((l) => new Set(l.map((p) => p[0])).size)) },
    wanne: { name: 'Weiß am Einbau', text: 'Jede weiße Fliese an einem Einbau: +4', f: (R, B) => 4 * zaehl(B, (s) => s.f === 3 && anEinbau(R, s)) },
    kreuz: { name: 'Omas Raster', text: 'Kreuzfugen sind erwünscht: +3 statt −2', f: () => 0 },
  };
  function kreuzfugen(g) { const l = []; for (let r = 1; r < g.length; r++) for (let c = 1; c < g[r].length; c++) { const v = [g[r - 1][c - 1], g[r - 1][c], g[r][c - 1], g[r][c]]; if (v.every((x) => x >= 0) && new Set(v).size === 4) l.push([r, c]); } return l; }

  /** Punkte eines Bodens, nach Zeilen aufgeschlüsselt. ende: Lücken zählen mit. */
  function wertung(S, L, ende) {
    const R = S.raum, B = L.boden, g = gitter(R, B), z = []; let belag = 0, luecke = 0;
    g.forEach((zeile, r) => zeile.forEach((v, c) => { if (v >= 0) belag += R[r][c] === 'o' ? 3 : 1; else if (v === LEER || v === KATZE) luecke++; }));
    z.push({ id: 'belag', name: 'Belag', p: belag });
    const k = kreuzfugen(g).length, will = S.wuensche.includes('kreuz');
    if (!will) z.push({ id: 'kreuzfugen', name: k === 1 ? 'Kreuzfuge' : 'Kreuzfugen', p: -2 * k });
    for (const w of S.wuensche) z.push({ id: w, name: WUENSCHE[w].name, p: w === 'kreuz' ? 3 * k : WUENSCHE[w].f(R, B, g), wunsch: true });
    z.push({ id: 'macken', name: 'Macken', p: -zaehl(B, (s) => s.macke) }, { id: 'container', name: 'Container', p: -L.abfall });
    if (ende) z.push({ id: 'luecken', name: 'Lücken', p: -luecke });
    z.push({ id: 'feierabend', name: 'Feierabend', p: L.bonus });
    return { zeilen: z, summe: z.reduce((n, x) => n + x.p, 0), luecke, belag };
  }

  /* ---------- Partie ---------- */
  function palette(S) {
    const w = wuerfler(S.grund * 131 + S.runde), n = Math.max(3, S.leute.length + 1), ges = FORMATE.reduce((a, f) => a + f[2], 0), l = [];
    const kasten = [S.raum.join('').includes('o') ? ['bohrer', 4] : null, ['nass', 3], ['hammer', 2], S.leute.length > 1 ? ['katze', 3] : null].filter(Boolean), kges = kasten.reduce((a, k) => a + k[1], 0);
    for (let i = 0; i < n; i++) {
      let x = w() * ges, F = FORMATE[0]; for (const f of FORMATE) { if ((x -= f[2]) < 0) { F = f; break; } }
      const s = { w: F[0], h: F[1], f: Math.floor(w() * 4) }; if (w() < F[3]) { let y = w() * kges; for (const k of kasten) if ((y -= k[1]) < 0) { s.zeug = k[0]; break; } } l.push(s);
    }
    /* Eine Palette nur aus Brocken wäre am Ende gemein: mindestens zwei handliche Fliesen sind immer dabei. */
    for (let i = 0; l.filter((s) => s.w * s.h <= 3).length < 2; i++) if (l[i].w * l[i].h > 3) l[i] = { w: 2 + (i % 2), h: 1, f: l[i].f };
    return l;
  }
  function neu(o) {
    const S = { v: 1, art: o.art, nr: o.nr, name: o.name, raum: o.raum, wuensche: o.wuensche, runden: o.runden, grund: o.saat, saat: o.saat, wurf: 0, runde: 0, start: 0, dran: 0, genommen: false, hand: null, letzte: false, ende: false, tier: !!o.tier,
      leute: o.leute.map((l) => ({ name: l.name, platz: l.platz, bot: l.bot || null, boden: { steine: [], katze: null }, eimer: [], zeug: {}, abfall: 0, bonus: 0, fertig: false })) };
    S.start = S.dran = S.leute.length > 1 ? Math.floor(rnd(S) * S.leute.length) : 0; S.palette = palette(S); if (S.tier) katzeHin(S, 0, true); return S;
  }
  const ich = (S) => S.leute[S.dran];
  function katzeHin(S, i, bleibt) {
    const L = S.leute[i]; L.boden.katze = null; const g = gitter(S.raum, L.boden), frei = g.flat().filter((v) => v === LEER).length; if (frei < 6) return false;
    for (const [w, h] of [[2, 2], [2, 1], [1, 1]]) {
      const l = []; for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++) { if (!passt(g, { w, h }, r, c)) continue; let n = 0; for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (g[r + y] && g[r + y][c + x] === LEER) n++; l.push([n + rnd(S) * 3, r, c]); }
      if (l.length) { l.sort((a, b) => b[0] - a[0]); L.boden.katze = { r: l[0][1], c: l[0][2], w, h, bleibt: !!bleibt }; return true; }
    } return false;
  }
  /** Fliese aus Palette oder Eimer in die Hand nehmen; was vorher unverändert in der Hand war, liegt wieder an seinem Platz. */
  function nimm(S, von, i) {
    const L = ich(S), H = S.hand, quelle = von === 'palette' ? S.palette : L.eimer; if (!quelle[i] || (von === 'palette' && S.genommen)) return false;
    if (H && H.von === 'schnitt') { if (von !== 'eimer') return false; const s = L.eimer[i]; L.eimer[i] = H.stein; S.hand = { von: 'schnitt', stein: s }; return true; }
    S.hand = { von, i, stein: klon(quelle[i]) }; return true;
  }
  const zurueck = (S) => { if (S.hand && S.hand.von !== 'schnitt') { S.hand = null; return true; } return false; };
  const drehe = (S) => { const s = S.hand.stein; [s.w, s.h] = [s.h, s.w]; };
  /** Ab hier gehört die Fliese wirklich dem Spieler. */
  function loese(S) {
    const H = S.hand, L = ich(S); if (H.von === 'palette') { S.palette[H.i] = null; S.genommen = true; if (H.stein.zeug) { L.zeug[H.stein.zeug] = (L.zeug[H.stein.zeug] || 0) + 1; delete H.stein.zeug; } } else if (H.von === 'eimer') L.eimer.splice(H.i, 1);
    H.von = 'schnitt'; delete H.i;
  }
  const kannBohren = (S) => (ich(S).zeug.bohrer || 0) > 0 || (S.hand && S.hand.von === 'palette' && S.hand.stein.zeug === 'bohrer');
  const darf = (S, r, c) => S.hand && passt(gitter(S.raum, ich(S).boden), S.hand.stein, r, c, kannBohren(S));
  /** Was bringt es, die Fliese in der Hand hier hinzulegen? Nach Zeilen, nur was sich ändert. */
  function vorschau(S, r, c) {
    const p = darf(S, r, c); if (!p) return null; const L = ich(S), a = wertung(S, L); L.boden.steine.push({ ...S.hand.stein, r, c }); const b = wertung(S, L); L.boden.steine.pop();
    return { rohr: p.rohr, summe: b.summe - a.summe, zeilen: b.zeilen.map((z, i) => ({ name: z.name, p: z.p - a.zeilen[i].p })).filter((z) => z.p) };
  }
  function lege(S, r, c) {
    const p = darf(S, r, c); if (!p) return null; loese(S); const L = ich(S); if (p.rohr) L.zeug.bohrer--;
    L.boden.steine.push({ ...S.hand.stein, r, c }); S.hand = null; if (!gitter(S.raum, L.boden).flat().some((v) => v === LEER || v === KATZE)) L.fertig = true; return p;
  }
  /** quer: Schnittlinie waagrecht. k: Felder bis zur Linie. guete: 2 sauber, 1 Macke am kleinen Stück, 0 kleines Stück zerbröselt und das große hat eine Macke. */
  function schneide(S, quer, k, guete) {
    const s = S.hand.stein, seite = quer ? s.h : s.w; if (!(k > 0 && k < seite)) return null; loese(S); const L = ich(S), teil = (n) => ({ w: quer ? s.w : n, h: quer ? n : s.h, f: s.f, schnitt: true, ...(s.macke ? { macke: 1 } : {}) });
    const gross = teil(Math.max(k, seite - k)), klein = teil(Math.min(k, seite - k)); let weg = false;
    if (guete === 1) klein.macke = 1; if (guete === 0) gross.macke = 1;
    S.hand = { von: 'schnitt', stein: gross }; if (guete > 0) { if (L.eimer.length < EIMER) L.eimer.push(klein); else { L.abfall++; weg = true; } } return { guete, weg };
  }
  function weglegen(S) { const L = ich(S); if (!S.hand) return null; if (S.hand.von === 'eimer') { S.hand = null; return 'eimer'; } loese(S); const s = S.hand.stein; S.hand = null; if (L.eimer.length < EIMER) { L.eimer.push(s); return 'eimer'; } L.abfall++; return 'container'; }
  function hammer(S, i) { const L = ich(S); if (S.hand && S.hand.von === 'schnitt' || !L.zeug.hammer || !L.boden.steine[i]) return false; const [s] = L.boden.steine.splice(i, 1); L.zeug.hammer--; delete s.r; delete s.c; S.hand = { von: 'schnitt', stein: s }; L.fertig = false; return true; }
  function schickKatze(S, i) { const L = ich(S); if (!L.zeug.katze || i === S.dran || S.leute[i].fertig || S.leute[i].boden.katze || !katzeHin(S, i)) return false; L.zeug.katze--; return true; }
  const katzenziele = (S) => S.leute.map((_, i) => i).filter((i) => i !== S.dran && !S.leute[i].fertig && !S.leute[i].boden.katze && wertung(S, S.leute[i]).luecke >= 6);
  const darfFertig = (S) => S.genommen && !(S.hand && S.hand.von === 'schnitt');
  /** Bleibt in diesem Zug noch etwas zu tun? Sonst geht es von selbst weiter. */
  const nochwas = (S) => { const L = ich(S), z = L.zeug; return !!S.hand || (!L.fertig && (L.eimer.length > 0 || z.hammer > 0)) || (z.katze > 0 && katzenziele(S).length > 0); };
  function weiter(S) {
    const L = ich(S), n = S.leute.length; S.hand = null; S.genommen = false; if (L.boden.katze) { if (L.boden.katze.bleibt) katzeHin(S, S.dran, true); else L.boden.katze = null; }
    if (L.fertig) { if (n === 1) { L.bonus = 2 * (S.runden - S.runde - 1); S.ende = true; return; } L.bonus = 5; S.letzte = true; }
    S.dran = (S.dran + 1) % n;
    if (S.dran === S.start) { if (S.letzte || S.runde + 1 >= S.runden) { S.ende = true; return; } S.runde++; S.start = (S.start + 1) % n; S.dran = S.start; S.palette = palette(S); if (S.runde + 1 >= S.runden) S.letzte = true; }
  }
  /** Rangliste: Punkte, bei Gleichstand weniger Lücken. Gleiche Werte teilen sich den Platz. */
  function rang(S) { const l = S.leute.map((L, i) => { const w = wertung(S, L, true); return { i, ...w }; }).sort((a, b) => b.summe - a.summe || a.luecke - b.luecke); l.forEach((x, k) => { x.rang = k && l[k - 1].summe === x.summe && l[k - 1].luecke === x.luecke ? l[k - 1].rang : k + 1; }); return l; }

  /* ---------- Computergegner ---------- */
  const BOTS = { lehrling: { name: 'Lehrling Poldi', rausch: 10, hand: [0.5, 0.8] }, geselle: { name: 'Gesellin Resi', rausch: 4, hand: [0.75, 0.95] }, meister: { name: 'Meister Ferdl', rausch: 0, hand: [0.92, 1] } };
  function blick(S, L) {
    const w = wertung(S, L), g = gitter(S.raum, L.boden); let eng = 0;
    g.forEach((z, r) => z.forEach((v, c) => { if (v !== LEER) return; const n = RICHT.filter(([a, b]) => { const q = g[r + a] && g[r + a][c + b]; return q === LEER || q === KATZE; }).length; if (n === 0) eng += 1.3; else if (n === 1) eng += 0.35; })); return w.summe - w.luecke - eng;
  }
  function besterPlatz(S, stein, bohrer, rausch, wurf) {
    const L = ich(S), g = gitter(S.raum, L.boden), v0 = blick(S, L); let best = null;
    for (const [w, h] of stein.w === stein.h ? [[stein.w, stein.h]] : [[stein.w, stein.h], [stein.h, stein.w]]) for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) {
      const st = { ...stein, w, h }; if (!passt(g, st, r, c, bohrer)) continue; L.boden.steine.push({ ...st, r, c }); const v = blick(S, L) - v0 + (wurf() - 0.5) * rausch; L.boden.steine.pop(); if (!best || v > best.v) best = { v, w, h, r, c };
    } return best;
  }
  /** Nächster Handgriff des Computers: { t:'nimm'|'schneide'|'lege'|'eimer'|'katze'|'fertig', ... } */
  function botZug(S, wurf = Math.random) {
    const L = ich(S), B = BOTS[L.bot] || BOTS.meister, bohr = (s) => (L.zeug.bohrer || 0) > 0 || s.zeug === 'bohrer';
    if (S.hand) { const p = besterPlatz(S, S.hand.stein, kannBohren(S), 0, wurf); return p && p.v > 0 ? { t: 'lege', ...p } : { t: 'eimer' }; }
    if (L.zeug.katze) { const z = katzenziele(S).sort((a, b) => wertung(S, S.leute[b]).summe - wertung(S, S.leute[a]).summe); if (z.length) return { t: 'katze', i: z[0] }; }
    let best = null; const merke = (v, z) => { if (!best || v > best.v) best = { ...z, v }; };
    const proben = (s, von, i) => {
      const plus = von === 'palette' && s.zeug ? 1.2 : 0, p = besterPlatz(S, s, bohr(s), B.rausch, wurf); if (p) merke(p.v + plus, { t: 'nimm', von, i });
      if (s.w * s.h > 2 || (s.w * s.h === 2 && !p)) for (const quer of [false, true]) { const n = quer ? s.h : s.w; for (let k = Math.ceil(n / 2); k < n; k++) { const st = { ...s, w: quer ? s.w : k, h: quer ? k : s.h, schnitt: true, zeug: undefined }, q = besterPlatz(S, st, bohr(s), B.rausch, wurf), rest = quer ? s.w * (n - k) : s.h * (n - k), platz = L.eimer.length - (von === 'eimer' ? 1 : 0) < EIMER; if (q) merke(q.v + plus - 0.6 + (platz ? rest * 0.5 : -1), { t: 'nimm', von, i, schnitt: { quer, k } }); } }
    };
    if (!S.genommen) S.palette.forEach((s, i) => s && proben(s, 'palette', i)); L.eimer.forEach((s, i) => proben(s, 'eimer', i));
    if (best && best.v > 0.4) return best; if (S.genommen) return { t: 'fertig' };
    if (best && best.von === 'palette') return best; const i = S.palette.map((s, k) => [s ? s.w * s.h - (s.zeug ? 2 : 0) : 99, k]).sort((a, b) => a[0] - b[0])[0][1]; return { t: 'nimm', von: 'palette', i, weg: true };
  }
  function botGuete(S, wurf = Math.random) { const h = BOTS[ich(S).bot || 'meister'].hand, x = wurf(); return x < h[0] ? 2 : x < h[1] ? 1 : 0; }

  /* ---------- Partien zum Losspielen ---------- */
  const passend = (raum) => { const s = raum.join(''), sym = raum.every((z) => { const t = z.replace(/o/g, '.'); return t === [...t].reverse().join(''); }), breit = raum.filter((z) => [...z].filter((x) => x === '.').length >= 5).length; return Object.keys(WUENSCHE).filter((w) => (w !== 'spiegel' || sym) && (w !== 'wanne' || s.includes('X')) && (w !== 'reihe' || breit >= 5) && (w !== 'ecken' || ecken(raum).length >= 4)); };
  function ziehWuensche(raum, n, wurf) { const l = passend(raum), o = []; while (o.length < n) { const w = l.splice(Math.floor(wurf() * l.length), 1)[0]; if ((w === 'gross' && o.includes('klein')) || (w === 'klein' && o.includes('gross')) || (w === 'allein' && o.includes('flaeche')) || (w === 'flaeche' && o.includes('allein'))) continue; o.push(w); } return o; }

  const api = { FARBEN, EIMER, WERKZEUG, WUENSCHE, BOTS, LEER, WAND, ROHR, KATZE, EINBAU, wuerfler, klon, zeichen, istBoden, felder, gitter, passt, ecken, kreuzfugen, wertung, neu, ich, nimm, zurueck, drehe, darf, vorschau, lege, schneide, weglegen, hammer, schickKatze, katzenziele, darfFertig, nochwas, weiter, rang, botZug, botGuete, passend, ziehWuensche, kannBohren };
  if (typeof module !== 'undefined') module.exports = api; else window.Regeln = api;
})();
