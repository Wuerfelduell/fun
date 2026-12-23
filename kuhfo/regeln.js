/* Kuhfo: alle Regeln, ohne Oberfläche. Läuft im Browser (window.Regeln) und in Node (Tests).
   Ein Zug: zwei Karten spielen, dann beamen, landen und laufen die Außerirdischen. Alles ist vorher zu sehen. */
(() => {
  const B = 6, H = 7, HAND = 4, KARTEN = 2, HANDMAX = 6;
  /* Schwierigkeit: jede wievielte Landung ausfällt (weg) oder doppelt kommt (dazu) */
  const STUFEN = {
    leicht: { name: 'Gemütlich', text: 'Es landen weniger Außerirdische.', weg: 4, dazu: 0 },
    normal: { name: 'Bauernschlau', text: 'So ist es gedacht.', weg: 0, dazu: 0 },
    schwer: { name: 'Stockfinster', text: 'Es landen mehr. Viel mehr Glubschaugen.', weg: 0, dazu: 3 },
  };
  /* Außerirdische: nerven = Beulen, bis sie heimfliegen, tempo = Felder pro Lauf */
  const WESEN = {
    gruen: { name: 'Glubschi', nerven: 2, tempo: 2, text: 'Läuft zwei Felder zur nächsten Kuh und beamt sie dann weg.' },
    huepf: { name: 'Hüpfdings', nerven: 1, tempo: 3, text: 'Hüpft drei Felder weit und über alles drüber. Hält dafür nur eine Beule aus.' },
    lothar: { name: 'Laser-Lothar', nerven: 2, tempo: 1, text: 'Beamt über das ganze Feld. Getroffen wird das Erste, was im Weg steht.' },
    dick: { name: 'Dicke Berta', nerven: 3, tempo: 1, text: 'Hält drei Beulen aus und rutscht nie weiter als ein Feld.' },
    kostuem: { name: 'Kuhstüm', nerven: 2, tempo: 2, text: 'Ein Außerirdischer im Kuhkostüm. Die anderen fallen darauf herein und beamen ihn weg.' },
    blobb: { name: 'Blobb', nerven: 2, tempo: 1, text: 'Stößt er an, zerfällt er in zwei kleine Blobbs.' },
  };
  const KARTE = {
    gabel: { name: 'Gabel', ziel: 'ding', dann: 'richtung', text: 'Schiebt eines zwei Felder weit.' },
    stiefel: { name: 'Stiefel', ziel: 'alien', text: 'Ein Wurf, eine Beule.' },
    rudi: { name: 'Rudi', ziel: 'ding', dann: 'richtung', text: 'Der Stier schleudert eines so weit, bis es wo anstößt.' },
    schlauch: { name: 'Schlauch', ziel: 'feld', dann: 'richtung', text: 'Schwemmt eine ganze Reihe oder Spalte ein Feld weiter.' },
    heu: { name: 'Heu', ziel: 'frei', text: 'Ein Ballen auf ein freies Feld. Hält einen Strahl oder ein UFO auf.' },
    glocke: { name: 'Glocke', ziel: 'kuh', dann: 'weg', text: 'Eine Kuh geht bis zu drei Felder.' },
    most: { name: 'Most', ziel: 'alien', dann: 'richtung', text: 'Ein beschwipster Außerirdischer beamt dorthin, wohin ihr ihn dreht.' },
    boeller: { name: 'Böller', ziel: 'feld', text: 'Alle daneben fliegen ein Feld weg, wer draufsteht, kriegt eine Beule.' },
    kran: { name: 'Kran', ziel: 'ding', dann: 'linie', text: 'Hebt eines auf ein freies Feld in derselben Reihe oder Spalte.' },
  };
  const MENGE = { gabel: 5, stiefel: 3, rudi: 4, schlauch: 4, heu: 3, glocke: 3, most: 3, boeller: 3, kran: 3 };
  const ROLLEN = [
    { id: 'kraft', name: 'Kraftlackel', text: 'Gabel, Schlauch und Böller schieben ein Feld weiter.' },
    { id: 'kuh', name: 'Kuhflüsterer', text: 'Lockt jeden Zug eine Kuh gratis ein Feld weiter.' },
    { id: 'vorrat', name: 'Hamsterer', text: 'Hat fünf Karten statt vier.' },
    { id: 'tritt', name: 'Raufbold', text: 'Kann jede Karte als Tritt spielen: ein Feld schieben.' },
    { id: 'tausch', name: 'Tandler', text: 'Tauscht jeden Zug eine Karte gegen eine neue.' },
    { id: 'nacht', name: 'Nachteule', text: 'Darf einmal pro Nacht vier Karten spielen.' },
  ];
  /* Hof: . Wiese, B Scheune, T Baum, M Misthaufen, O Kornkreis (immer zwei), k Kuh
     wellen: was vor jedem Zug angekündigt wird, ein Buchstabe pro Landung */
  const KURZ = { g: 'gruen', h: 'huepf', l: 'lothar', d: 'dick', k: 'kostuem', b: 'blobb' };
  const NAECHTE = [
    { id: 'milch', name: 'Sie kamen wegen der Milch', text: 'Drei Kühe, ein Hof und sehr viele Glubschaugen.', karten: ['gabel', 'stiefel', 'rudi'], neu: ['strahl', 'beule'], bild: ['gruen'],
      hof: ['......', '.T....', '....k.', '.k....', '...k..', '....T.', 'B.....'], wellen: ['gg', '', 'g', 'g', 'g', '', 'gg', 'g', '', ''] },
    { id: 'mist', name: 'Das Ding im Misthaufen', text: 'Wer hineinfällt, will danach nur noch duschen.', karten: ['gabel', 'stiefel', 'rudi', 'schlauch'], neu: ['mist', 'k:schlauch'], bild: ['gruen', 'mist'],
      hof: ['......', '..k...', 'M...T.', '...M..', '.k..k.', '......', 'BT....'], wellen: ['gg', 'g', 'g', 'gg', 'g', 'g', 'gg', '', 'g', ''] },
    { id: 'huepf', name: 'Angriff der Hüpfdinger', text: 'Kein Zaun hält sie auf. Eine Watsche schon.', karten: ['gabel', 'stiefel', 'rudi', 'schlauch', 'heu'], neu: ['w:huepf', 'k:heu'], bild: ['huepf'],
      hof: ['T.....', '...k..', '......', '.k..M.', '....k.', '.T....', '....B.'], wellen: ['gh', 'g', 'gh', 'h', 'g', 'gh', 'g', 'gg', 'h', ''] },
    { id: 'wiederkehr', name: 'Kuh ohne Wiederkehr', text: 'Die Kühe stehen am Zaun. Die UFOs auch.', karten: ['gabel', 'stiefel', 'rudi', 'schlauch', 'heu', 'glocke'], neu: ['k:glocke'], bild: ['kuh'],
      hof: ['k....T', '......', '..B...', '.....k', '..M...', '......', 'k...T.'], wellen: ['gg', 'h', 'g', 'gg', '', 'gh', 'g', 'gg', 'h', 'g', ''] },
    { id: 'grauen', name: 'Der Strahl des Grauens', text: 'Laser-Lothar trifft alles. Leider auch seine Freunde.', karten: ['gabel', 'stiefel', 'rudi', 'schlauch', 'glocke', 'most'], neu: ['w:lothar', 'k:most'], bild: ['lothar'],
      hof: ['......', '.k..T.', '......', 'M...k.', '..B...', '.k....', '.....T'], wellen: ['ggl', 'g', 'lg', 'g', 'gl', 'gg', 'g', 'lg', 'gg', ''] },
    { id: 'dick', name: 'Dick und Dicker im Weltall', text: 'Zwei UFOs mussten verstärkt werden.', karten: ['gabel', 'stiefel', 'rudi', 'schlauch', 'heu', 'most', 'boeller'], neu: ['w:dick', 'k:boeller'], bild: ['dick'],
      hof: ['..T...', '....k.', '.M....', '..k...', '....M.', '.k....', '....BT'], wellen: ['gd', 'g', 'h', 'gg', 'd', 'g', 'gh', '', 'gg', 'g', ''] },
    { id: 'kostuem', name: 'Der Wolf im Kuhpelz', text: 'Eine der Kühe hat einen Reißverschluss.', karten: ['gabel', 'rudi', 'schlauch', 'heu', 'glocke', 'most', 'kran'], neu: ['w:kostuem', 'k:kran'], bild: ['kostuem'],
      hof: ['.....T', '.k....', '...M..', 'B...k.', '......', '..k..M', '......'], wellen: ['ggk', 'g', 'gh', 'kg', 'gl', 'gg', 'gh', 'kg', 'gg', 'gh', ''] },
    { id: 'kreise', name: 'Unheimliche Kreise im Korn', text: 'Hinein beim einen, heraus beim anderen. Niemand fragt, warum.', karten: ['gabel', 'stiefel', 'rudi', 'schlauch', 'glocke', 'boeller', 'kran'], neu: ['kreis'], bild: ['gruen', 'kreis'],
      hof: ['...T..', '.O..k.', '......', '..k...', 'M...O.', '.k....', '.....B'], wellen: ['ggh', 'dg', 'gg', 'hg', 'gl', 'gg', 'dg', 'hg', 'gg', 'gh', ''] },
    { id: 'blobb', name: 'Blobb schlägt zurück', text: 'Und zwar mit beiden Hälften.', karten: ['gabel', 'stiefel', 'rudi', 'schlauch', 'heu', 'most', 'boeller', 'kran'], neu: ['w:blobb'], bild: ['blobb'],
      hof: ['......', '..k.M.', 'T.....', '....k.', '.M....', '...k..', 'B....T'], wellen: ['ggb', 'gg', 'bh', 'gg', 'bg', 'gg', 'bl', 'gg', 'bg', 'gh', ''] },
    { id: 'schiff', name: 'Das Mutterschiff hat Hunger', text: 'Stopft es mit seinen eigenen Leuten voll.', karten: ['gabel', 'stiefel', 'rudi', 'schlauch', 'glocke', 'most', 'boeller', 'kran'], neu: ['schiff'], bild: ['schiff'], schiff: 5,
      hof: ['......', '.k..T.', '......', '....k.', '.M....', '..k...', 'B....M'], wellen: ['ggg', 'g', 'g', 'gg', 'g', 'lg', 'g', 'gh', 'g', 'gg', 'g', ''] },
  ];

  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], kopie = (S) => JSON.parse(JSON.stringify(S));
  const nb = (c, d) => { const x = c % B + DX[d], y = (c / B | 0) + DY[d]; return x < 0 || y < 0 || x >= B || y >= H ? -1 : y * B + x; };
  const NB = Array.from({ length: B * H }, (_, c) => [0, 1, 2, 3].map((d) => nb(c, d)));
  const abstand = (a, b) => Math.abs(a % B - b % B) + Math.abs((a / B | 0) - (b / B | 0));
  const zufall = (S) => { S.saat = (Math.imul(S.saat, 1664525) + 1013904223) >>> 0; return S.saat / 4294967296; };
  const eins = (S, a) => a[Math.floor(zufall(S) * a.length)];
  const mische = (S, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(zufall(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const feld = (S, c) => S.hof[c], fest = (S, c) => S.hof[c] === 'B' || S.hof[c] === 'T';
  const auf = (S, c) => S.dinge.find((o) => o.c === c), ding = (S, i) => S.dinge.find((o) => o.i === i);
  const istAlien = (o) => o.art !== 'kuh' && o.art !== 'heu', aliens = (S) => S.dinge.filter(istAlien), kuehe = (S) => S.dinge.filter((o) => o.art === 'kuh');
  const rolle = (S, i = S.dran) => ROLLEN[S.rollen[i]].id, handgroesse = (S, i) => HAND + (rolle(S, i) === 'vorrat' ? 1 : 0);

  function neu(id, o = {}) {
    const N = o.nacht || NAECHTE.find((n) => n.id === id), leute = o.leute || 1, n = Math.max(2, leute), f = STUFEN[o.stufe || 'normal'];
    const S = { id: N.id, leute, stufe: o.stufe || 'normal', rollen: (o.rollen || [0, 1, 2, 3, 4, 5]).slice(0, n), saat: o.saat || (Math.random() * 4294967296) >>> 0, zug: 0, dauer: N.wellen.length, dran: o.dran || 0,
      hof: N.hof.join('').replace(/k/g, '.'), dinge: [], landung: [], hand: [], stapel: [], ablage: [], gespielt: 0, limit: KARTEN, gesteckt: false, getauscht: false, gelockt: false, eule: Array(n).fill(false), weg: 0, geklaut: 0, voll: 0, ende: '', nr: 0 };
    if (N.schiff) S.schiff = { voll: 0, max: N.schiff + (f.dazu ? 1 : f.weg ? -1 : 0), zone: null };
    let k = 0; const kmax = o.kuehe || 3; [...N.hof.join('')].forEach((z, c) => { if (z === 'k' && k < kmax) S.dinge.push({ i: S.nr++, art: 'kuh', wer: k++, c }); }); S.anfang = k;
    /* Wellen an die Schwierigkeit anpassen */
    let z = 0; S.wellen = N.wellen.map((w, t) => { let r = ''; for (const a of w) { z++; if (f.weg && z % f.weg === 0) continue; r += a; if (f.dazu && z % f.dazu === 0 && t < N.wellen.length - 1) r += 'g'; } return r; });
    const summe = N.karten.reduce((a, q) => a + MENGE[q], 0), mal = Math.ceil((n * 5 + 12) / summe); for (const q of N.karten) for (let j = 0; j < MENGE[q] * mal; j++) S.stapel.push(q); mische(S, S.stapel);
    for (let i = 0; i < n; i++) { S.hand.push([]); while (S.hand[i].length < handgroesse(S, i)) zieh(S, i); }
    lande(S, [], S.wellen[0]); aufstellen(S); melde(S, S.wellen[1] || ''); zone(S); return S;
  }
  const zieh = (S, i) => { if (!S.stapel.length) S.stapel = mische(S, S.ablage.splice(0)); if (S.stapel.length) S.hand[i].push(S.stapel.pop()); };
  /** Die erste Welle steht schon auf der Wiese */
  function aufstellen(S) { for (const l of S.landung) S.dinge.push(alien(S, l.art, l.c)); S.landung = []; }
  const alien = (S, art, c, hp) => ({ i: S.nr++, art, c, hp: hp || WESEN[art].nerven, d: -1 });
  function lande(S, E, w) {
    for (const z of w) {
      const frei = []; for (let c = 0; c < B * H; c++) if (feld(S, c) === '.' && !auf(S, c) && !S.landung.some((l) => l.c === c)) { const n = Math.min(9, ...kuehe(S).map((k) => abstand(k.c, c))); if (n >= 2) frei.push(c); }
      if (frei.length) S.landung.push({ c: eins(S, frei), art: KURZ[z] });
    }
  }
  const melde = (S, w) => { if (aliens(S).length < 7) lande(S, [], w); };
  function zone(S) {
    if (!S.schiff) return; const k = kuehe(S); if (!k.length) return; const c = eins(S, k).c, x = c % B, y = c / B | 0;
    const zx = Math.max(0, Math.min(B - 2, x - Math.floor(zufall(S) * 2))), zy = Math.max(0, Math.min(H - 2, y - Math.floor(zufall(S) * 2))), a = zy * B + zx; S.schiff.zone = [a, a + 1, a + B, a + B + 1];
  }

  /* ---------- Schieben, Stoßen, Verschwinden. E sammelt, was zu zeigen ist ---------- */
  function raus(S, E, o, wie) { S.dinge = S.dinge.filter((q) => q !== o); if (istAlien(o)) S.weg++; else if (o.art === 'kuh') S.geklaut++; E.push({ t: 'raus', i: o.i, art: o.art, wie }); }
  function beule(S, E, o) {
    if (o.art === 'kuh') { E.push({ t: 'muh', i: o.i }); return; } if (o.art === 'heu') return raus(S, E, o, 'platz');
    o.hp--; E.push({ t: 'beule', i: o.i, hp: o.hp }); if (o.hp <= 0) return raus(S, E, o, 'heim');
    if (o.art === 'kostuem') { o.art = 'gruen'; E.push({ t: 'enttarnt', i: o.i }); }
    if (o.art === 'blobb') { const c = NB[o.c].find((q) => q >= 0 && feld(S, q) === '.' && !auf(S, q)); o.hp = 1; if (c !== undefined) { const b = alien(S, 'blobb', c, 1); S.dinge.push(b); E.push({ t: 'teilt', i: o.i, neu: b.i, c }); } }
  }
  /** Ding o betritt Feld c. true, wenn es dort nicht weiterrutscht */
  function betritt(S, E, o, c) {
    o.c = c; const z = feld(S, c); if (z === 'M' && o.art !== 'kuh') { raus(S, E, o, 'mist'); return true; }
    if (z === 'O') { const a = S.hof.indexOf('O'), b = S.hof.lastIndexOf('O'), n = c === a ? b : a; if (!auf(S, n)) { o.c = n; E.push({ t: 'kreis', i: o.i, von: c, nach: n }); return true; } }
    return false;
  }
  function schub(S, E, o, d, n) {
    if (o.art === 'dick') n = Math.min(n, 1); const e = { t: 'schub', i: o.i, d, nach: o.c, stoss: false }; E.push(e);
    while (n-- > 0) {
      const c = NB[o.c][d], q = c >= 0 ? auf(S, c) : null;
      if (c < 0 || fest(S, c) || q) { e.stoss = true; e.zaun = c < 0; e.an = q ? q.i : -1; beule(S, E, o); if (q) beule(S, E, q); return; }
      e.nach = c; if (betritt(S, E, o, c)) return;
    }
  }
  const linie = (c, d) => { const r = [c]; for (let q = NB[c][d]; q >= 0; q = NB[q][d]) r.unshift(q); for (let q = NB[c][(d + 2) % 4]; q >= 0; q = NB[q][(d + 2) % 4]) r.push(q); return r; }; /* vorderstes zuerst */
  /** Wohin eine Kuh mit n Schritten kommt: {Feld: Weg} */
  function kuhwege(S, c, n) { const W = {}, q = [[c, []]]; const da = new Set([c]); while (q.length) { const [a, w] = q.shift(); if (w.length) W[a] = w; if (w.length < n) for (const b of NB[a]) if (b >= 0 && !da.has(b) && !fest(S, b) && !auf(S, b)) { da.add(b); q.push([b, w.concat(b)]); } } return W; }

  /* ---------- Karten ---------- */
  /** Felder, auf die man mit Karte k tippen darf. k = 'tritt' oder 'locken' für die Sonderkräfte */
  function ziele(S, k) {
    const art = k === 'tritt' ? 'ding' : k === 'locken' ? 'kuh' : KARTE[k].ziel, r = [];
    for (let c = 0; c < B * H; c++) { const o = auf(S, c); if (art === 'ding' ? o : art === 'alien' ? o && istAlien(o) : art === 'kuh' ? o && o.art === 'kuh' : art === 'frei' ? !o && feld(S, c) === '.' : k === 'boeller' ? !fest(S, c) && (o || NB[c].some((q) => q >= 0 && auf(S, q))) : linie(c, 0).concat(linie(c, 1)).some((q) => auf(S, q))) r.push(c); }
    return r;
  }
  /** Zweites Tippen: erlaubte Felder für Glocke, Kran und Locken */
  function zweite(S, k, c) {
    if (k === 'glocke' || k === 'locken') return Object.keys(kuhwege(S, c, k === 'locken' ? 1 : 3)).map(Number);
    if (k === 'kran') { const o = auf(S, c), r = []; for (let q = 0; q < B * H; q++) if (q !== c && (q % B === c % B || (q / B | 0) === (c / B | 0)) && !fest(S, q) && !auf(S, q) && !(o.art === 'heu' && feld(S, q) !== '.')) r.push(q); return r; }
    return [];
  }
  const dann = (k) => (k === 'tritt' ? 'richtung' : k === 'locken' ? 'weg' : KARTE[k].dann);
  /** Karte n der Hand spielen. z: {c, d} oder {c, z}, tritt: true spielt sie als Tritt. Gibt die Ereignisse zurück oder null */
  function spiele(S, n, z) {
    const k = S.hand[S.dran][n]; if (S.ende || !k || S.gespielt >= S.limit || (z.tritt && rolle(S) !== 'tritt')) return null; const w = z.tritt ? 'tritt' : k;
    if (!ziele(S, w).includes(z.c)) return null; const da = dann(w); if (da === 'richtung' ? !(z.d >= 0 && z.d < 4) : da && !zweite(S, w, z.c).includes(z.z)) return null;
    const E = [], o = auf(S, z.c), plus = rolle(S) === 'kraft' ? 1 : 0; S.hand[S.dran].splice(n, 1); S.ablage.push(k); S.gespielt++; E.push({ t: 'karte', k: w, c: z.c, d: z.d });
    if (w === 'tritt') schub(S, E, o, z.d, 1); else if (w === 'gabel') schub(S, E, o, z.d, 2 + plus); else if (w === 'rudi') schub(S, E, o, z.d, 99); else if (w === 'stiefel') beule(S, E, o);
    else if (w === 'schlauch') linie(z.c, z.d).map((c) => auf(S, c)).filter(Boolean).forEach((q) => { if (S.dinge.includes(q)) schub(S, E, q, z.d, 1 + plus); });
    else if (w === 'heu') { const h = { i: S.nr++, art: 'heu', c: z.c }; S.dinge.push(h); E.push({ t: 'heu', i: h.i }); }
    else if (w === 'glocke') lock(S, E, o, z.z, 3); else if (w === 'most') { o.d = z.d; E.push({ t: 'most', i: o.i }); }
    else if (w === 'boeller') { if (o) beule(S, E, o); [0, 1, 2, 3].map((d) => [d, NB[z.c][d] >= 0 && auf(S, NB[z.c][d])]).forEach(([d, q]) => { if (q && S.dinge.includes(q)) schub(S, E, q, d, 1 + plus); }); }
    else if (w === 'kran') { E.push({ t: 'hebt', i: o.i, nach: z.z }); betritt(S, E, o, z.z); }
    pruefeEnde(S); return E;
  }
  function lock(S, E, o, z, n) { const w = kuhwege(S, o.c, n)[z]; E.push({ t: 'geht', i: o.i, weg: w }); betritt(S, E, o, z); }
  function locke(S, c, z) { if (S.ende || S.gelockt || rolle(S) !== 'kuh' || !ziele(S, 'locken').includes(c) || !zweite(S, 'locken', c).includes(z)) return null; const E = []; S.gelockt = true; lock(S, E, auf(S, c), z, 1); return E; }
  /** Eine Karte dem Nächsten zustecken, einmal pro Zug */
  const naechster = (S) => (S.dran + 1) % S.hand.length;
  function stecke(S, n) { const j = naechster(S); if (S.ende || S.gesteckt || !S.hand[S.dran][n] || S.hand[j].length >= HANDMAX) return false; S.hand[j].push(S.hand[S.dran].splice(n, 1)[0]); S.gesteckt = true; return true; }
  function tausche(S, n) { if (S.ende || S.getauscht || rolle(S) !== 'tausch' || !S.hand[S.dran][n]) return false; const k = S.hand[S.dran].splice(n, 1)[0]; zieh(S, S.dran); S.ablage.push(k); S.getauscht = true; return true; }
  function wach(S) { if (S.ende || rolle(S) !== 'nacht' || S.eule[S.dran]) return false; S.eule[S.dran] = true; S.limit = 4; return true; }

  /* ---------- Außerirdische ---------- */
  /** Was der Strahl von o trifft: {ding, felder} */
  function strahl(S, o) { const f = []; if (o.d < 0) return { ding: null, felder: f }; let c = NB[o.c][o.d]; while (c >= 0 && !fest(S, c)) { f.push(c); const q = auf(S, c); if (q) return { ding: q, felder: f }; if (o.art !== 'lothar') break; c = NB[c][o.d]; } return { ding: null, felder: f }; }
  function beamen(S, E) {
    for (const o of aliens(S)) {
      if (!S.dinge.includes(o) || o.d < 0) continue; const { ding: q, felder } = strahl(S, o); E.push({ t: 'strahl', i: o.i, felder, trifft: q ? q.i : -1, art: q ? q.art : '' }); o.d = -1; if (!q) continue;
      raus(S, E, q, 'strahl'); if (q.art === 'kuh' || q.art === 'kostuem') { S.weg--; raus(S, E, o, 'zufrieden'); if (q.art === 'kostuem') S.weg++; }
    }
    if (S.schiff && S.schiff.zone) { const M = S.schiff; E.push({ t: 'sog', zone: M.zone }); for (const c of M.zone) { const q = auf(S, c); if (!q) continue; raus(S, E, q, 'sog'); if (istAlien(q)) { M.voll++; E.push({ t: 'voll', n: M.voll }); } } }
  }
  /** Wen es treffen wird, wenn jetzt niemand mehr etwas tut: Nummern der Dinge */
  function gefahr(S) { const T = { ...S, dinge: S.dinge.map((o) => ({ ...o })), schiff: S.schiff && { ...S.schiff } }, E = []; beamen(T, E); return E.filter((e) => e.t === 'raus' && (e.wie === 'strahl' || e.wie === 'sog')).map((e) => e.i); }
  const beute = (S, o) => S.dinge.filter((q) => q !== o && (q.art === 'kuh' || q.art === 'kostuem'));
  function ausschau(S, o) { /* Richtung, in die o beamen will, oder -1 */
    const kann = []; for (let d = 0; d < 4; d++) { const q = strahl(S, { ...o, d }).ding; if (q && q !== o && (q.art === 'kuh' || q.art === 'kostuem')) kann.push(d); } return kann.length ? eins(S, kann) : -1;
  }
  function lauf(S, E, o) {
    let d = ausschau(S, o);
    if (d < 0) {
      const art = WESEN[o.art], huepft = o.art === 'huepf', leer = (c) => feld(S, c) === '.' && (c === o.c || !auf(S, c)), ruhig = (c) => leer(c) && !S.landung.some((l) => l.c === c);
      const gut = (c) => { for (let q = 0; q < 4; q++) { const t = strahl({ ...S, dinge: S.dinge.filter((x) => x !== o) }, { ...o, c, d: q }).ding; if (t && (t.art === 'kuh' || t.art === 'kostuem')) return true; } return false; };
      const vor = { [o.c]: -1 }, q = [o.c]; let ziel = -1; while (q.length) { const c = q.shift(); if (c !== o.c && ruhig(c) && gut(c)) { ziel = c; break; } for (const n of mische(S, NB[c].slice())) if (n >= 0 && !(n in vor) && (huepft || leer(n))) { vor[n] = c; q.push(n); } }
      if (ziel >= 0) { let w = []; for (let c = ziel; c !== o.c; c = vor[c]) w.unshift(c); w = w.slice(0, art.tempo); while (w.length && !ruhig(w[w.length - 1])) w.pop(); if (w.length) { o.c = w[w.length - 1]; E.push({ t: 'geht', i: o.i, weg: w }); } }
      d = ausschau(S, o); if (d < 0 && ziel < 0) d = [0, 1, 2, 3].find((k) => { const t = NB[o.c][k] >= 0 && auf(S, NB[o.c][k]); return t && t.art === 'heu'; }) ?? -1;
    }
    o.d = d; if (d >= 0) E.push({ t: 'zielt', i: o.i, d });
  }
  function landen(S, E) {
    for (const l of S.landung) { const q = auf(S, l.c); if (q) { E.push({ t: 'besetzt', c: l.c, an: q.i, art: l.art }); S.weg++; beule(S, E, q); } else { const a = alien(S, l.art, l.c); S.dinge.push(a); E.push({ t: 'landet', i: a.i, c: l.c, art: l.art }); } } S.landung = [];
  }
  function pruefeEnde(S) {
    if (S.ende) return; if (!kuehe(S).length) S.ende = 'kuhlos'; else if (S.schiff && S.schiff.voll >= S.schiff.max) S.ende = 'geplatzt'; else if (!aliens(S).length && !S.landung.length && !S.wellen.slice(S.zug + 2).join('')) S.ende = 'verjagt'; }
  /** Zug beenden: beamen, landen, laufen, neue Landungen melden. Der Nächste ist dran */
  function fertig(S) {
    if (S.ende) return []; const E = [], alt = aliens(S).map((o) => o.i); beamen(S, E); pruefeEnde(S); if (S.ende) return E; const vorher = alt.map((i) => ding(S, i)).filter(Boolean); landen(S, E); S.zug++;
    if (S.zug >= S.dauer) { S.ende = 'morgen'; return E; }
    for (const o of vorher) if (S.dinge.includes(o)) lauf(S, E, o);
    while (S.hand[S.dran].length < handgroesse(S, S.dran)) { const n = S.hand[S.dran].length; zieh(S, S.dran); if (S.hand[S.dran].length === n) break; }
    melde(S, S.wellen[S.zug + 1] || ''); zone(S); S.dran = naechster(S); S.gespielt = 0; S.limit = KARTEN; S.gesteckt = S.getauscht = S.gelockt = false; pruefeEnde(S); return E;
  }
  const geschafft = (S) => !!S.ende && S.ende !== 'kuhlos', sterne = (S) => (geschafft(S) ? kuehe(S).length : 0);

  /** Dauernacht: gewürfelter Hof und Wellen, jede Nacht mehr */
  function dauernacht(nr, leute) {
    const N = NAECHTE[Math.floor(Math.random() * NAECHTE.length)], n = Math.min(nr, 24), schiff = nr % 5 === 0, arten = 'gg' + 'hlkdb'.slice(0, 1 + Math.floor(n / 2)), z = () => arten[Math.floor(Math.random() * arten.length)], alle = Object.keys(KARTE), wellen = []; let last = 0;
    for (let i = 0; i < 9; i++) { last += (0.85 + n * 0.055) * (schiff ? 0.75 : 1); let w = i ? '' : 'g'; while (last >= 1 && i < 8) { last--; w += z(); } wellen.push(w); } while (alle.length > 7) alle.splice(1 + Math.floor(Math.random() * (alle.length - 1)), 1);
    return { id: 'dauer', karten: alle, wellen, hof: N.hof, schiff: schiff ? 4 : 0 };
  }
  const api = { B, H, HAND, STUFEN, WESEN, KARTE, ROLLEN, NAECHTE, NB, neu, kopie, auf, ding, aliens, kuehe, istAlien, rolle, ziele, zweite, dann, spiele, locke, stecke, tausche, wach, naechster, strahl, gefahr, fertig, geschafft, sterne, dauernacht, abstand, linie, HANDMAX, kuhwege };
  if (typeof module !== 'undefined') module.exports = api; else window.Regeln = api;
})();
