/* Polterabend: alle Regeln, ohne Oberfläche. Läuft auch in Node (test/simulate.js).
   Ein Zug: ein Gerät benutzen oder saugen. Danach ist der nächste Geist in der Reihe dran.
   Aufgestellte Geräte bleiben stehen und zeigen immer den Stand von jetzt. */
(() => {
  /* ---------- Zahlen zum Drehen ---------- */
  const STUFEN = {
    leicht: { name: 'Gemütlich', text: 'Mehr Zeit und zwei Nerven extra.', zeit: 1.3, nerven: 2 },
    normal: { name: 'Gruselig', text: 'So ist es gedacht.', zeit: 1, nerven: 0 },
    schwer: { name: 'Albtraum', text: 'Wenig Zeit und ein Nerv weniger.', zeit: 0.82, nerven: -1 },
  };
  const NERVEN = 5, TAKT = 3; // so viele Plätze hat die Reihe der Geister mindestens, leere sind ruhige Züge

  /* ---------- Geister ---------- */
  const GEISTER = {
    schnarch: { name: 'Schnarchi', text: 'Schläft und rührt sich nie vom Fleck.', kurz: 'bleibt liegen' },
    husch: { name: 'Huschi', text: 'Huscht ein Feld weiter: rauf, runter, links oder rechts.', kurz: 'huscht 1 Feld' },
    nass: { name: 'Nasse Nora', text: 'Sitzt nur in nassen Sachen (mit Tropfen) und taucht von einer zur anderen.', kurz: 'nur wo es nass ist' },
    scheu: { name: 'Schreckhafter Schorsch', text: 'Rührt sich erst, wenn ihr direkt neben ihm etwas aufstellt oder ins Leere saugt. Dann flieht er ein Feld.', kurz: 'flieht, wenn ihr nahe kommt' },
    tuer: { name: 'Türknaller Toni', text: 'Wechselt ins Zimmer nebenan und knallt dort mit der Tür. Man hört, in welches.', kurz: 'knallt im neuen Zimmer' },
    fress: { name: 'Nimmersatt', text: 'Frisst ein Gerät, das direkt neben ihm steht, auch schräg. Findet er keins, geht er ein Feld weiter.', kurz: 'frisst Geräte neben sich' },
    dick: { name: 'Dicker Bertl', text: 'Einer allein kriegt ihn nicht in den Sauger. Er bleibt stecken, und der Nächste muss sofort nachsaugen.', kurz: 'zweimal saugen' },
    flummi: { name: 'Flummi', text: 'Springt genau zwei Felder weit: rauf, runter, links oder rechts.', kurz: 'springt 2 Felder' },
    warm: { name: 'Warmduscher', text: 'Thermometer spüren ihn nicht. Glöckchen und Dackel schon. Geht ein Feld weiter.', kurz: 'Thermometer blind' },
    graf: { name: 'Graf Polter', text: 'Muss dreimal gesaugt werden. Nach jedem Mal fährt er in ein anderes Zimmer. Sonst geht er ein Feld weiter.', kurz: 'dreimal saugen' },
  };

  /* ---------- Geräte ---------- */
  const GERAETE = {
    kalt: { name: 'Thermometer', text: 'Zählt die Geister auf den 8 Feldern rundherum.', bleibt: 1, info: 1, zahl: 6 },
    glocke: { name: 'Glöckchen', text: 'Zählt die Geister in der ganzen Zeile und Spalte.', bleibt: 1, info: 1, zahl: 5 },
    dackel: { name: 'Dackel', text: 'Zeigt, wie viele Schritte der nächste Geist entfernt ist. Schräg zählt zwei.', bleibt: 1, info: 1, zahl: 4 },
    licht: { name: 'Taschenlampe', text: 'Leuchtet auf 5 Felder im Kreuz. Wer dort sitzt, ist zu sehen.', info: 1, zahl: 3 },
    doppel: { name: 'Doppelsauger', text: 'Saugt zwei Felder nebeneinander.', zahl: 2 },
    tee: { name: 'Kamillentee', text: 'Bringt einen Nerv zurück.', ohneOrt: 1, zahl: 1.5 },
    salz: { name: 'Salz', text: 'Auf 5 Felder im Kreuz. Kein Geist kommt darüber: nicht hinein und nicht hinaus.', zahl: 2 },
    kaese: { name: 'Stinkekäse', text: 'Der nächste Geist, der sich im Umkreis von 3 Schritten bewegt, landet hier und ist zu sehen.', bleibt: 1, zahl: 1.5 },
  };

  /* ---------- Die sechs von der Geisterjagd ---------- */
  const LEUTE = [
    { id: 'bastler', name: 'Funki', beruf: 'Bastlerin', tat: 'Doppelschicht', text: 'Zwei Aktionen in einem Zug.' },
    { id: 'rohr', name: 'Pümpel', beruf: 'Installateur', tat: 'Rohrfrei', text: 'Saugt drei Felder nebeneinander, zusätzlich und ohne Risiko.' },
    { id: 'seher', name: 'Mirakula', beruf: 'Hellseherin', tat: 'Vision', text: 'Sieht, in welchem Zimmer ein Geist gerade steckt.' },
    { id: 'pfeife', name: 'Trill', beruf: 'Schülerlotse', tat: 'Stopp!', text: 'Drei Züge lang bewegt sich kein Geist.' },
    { id: 'oma', name: 'Oma Trude', beruf: 'Oma', tat: 'Gugelhupf', text: 'Bringt zwei Nerven zurück, auch über das Maximum.' },
    { id: 'putz', name: 'Wischmob', beruf: 'Putzkraft', tat: 'Aufräumen', text: 'Nimmt ein Gerät vom Feld wieder in die Hand.' },
  ];

  /* ---------- Zimmer und Möbel ---------- */
  const NASS = ['wanne', 'klo', 'becken', 'aquarium', 'maschine', 'tonne'];
  const ZIMMER = {
    B: { name: 'Bad', im: 'im Bad', m: ['wanne', 'klo', 'becken', 'maschine', 'palme'] },
    K: { name: 'Küche', im: 'in der Küche', m: ['kuehl', 'ofen', 'becken', 'kommode', 'tonne'] },
    W: { name: 'Wohnzimmer', im: 'im Wohnzimmer', m: ['sessel', 'uhr', 'aquarium', 'lampe', 'regal', 'palme', 'bild'] },
    S: { name: 'Schlafzimmer', im: 'im Schlafzimmer', m: ['bett', 'kasten', 'kommode', 'lampe', 'truhe'] },
    M: { name: 'Musikzimmer', im: 'im Musikzimmer', m: ['klavier', 'grammofon', 'sessel', 'palme', 'lampe', 'aquarium'] },
    R: { name: 'Rittersaal', im: 'im Rittersaal', m: ['ritter', 'bild', 'truhe', 'uhr', 'ofen'] },
    L: { name: 'Bibliothek', im: 'in der Bibliothek', m: ['regal', 'sessel', 'uhr', 'lampe', 'regal', 'aquarium'] },
    G: { name: 'Gruft', im: 'in der Gruft', m: ['sarg', 'truhe', 'sarg', 'tonne', 'ritter'] },
    H: { name: 'Schuppen', im: 'im Schuppen', m: ['tonne', 'truhe', 'kasten', 'maschine', 'grammofon'] },
  };

  const HAEUSER = [
    { id: 'schuppen', name: 'Omas Schuppen', text: 'Hier liegen die Einladungen, und zwei Geister schlafen drauf.', plan: ['HHWW', 'HHWW', 'HHWW', 'HHWW'], geister: ['schnarch', 'schnarch'], geraete: ['kalt', 'glocke'], zeit: 9 },
    { id: 'reihenhaus', name: 'Das Reihenhaus', text: 'Der Hochzeitsanzug hängt im Kasten. Leider hat ihn schon jemand an.', plan: ['KKKSS', 'KKKSS', 'KWWSS', 'WWWBB', 'WWWBB'], geister: ['schnarch', 'husch', 'schnarch'], geraete: ['kalt', 'glocke', 'licht'], zeit: 12, neu: ['g:husch', 't:licht'] },
    { id: 'hallenbad', name: 'Zum Gurgelnden Abfluss', text: 'Im Kurhotel wartet die Hochzeitstorte. Es riecht nach nassem Leintuch.', plan: ['BBBKK', 'BBBKK', 'BBWWW', 'SSWWW', 'SSSBB'], geister: ['nass', 'schnarch', 'nass', 'husch'], geraete: ['kalt', 'glocke', 'dackel', 'licht'], zeit: 13, neu: ['g:nass', 't:dackel'] },
    { id: 'bibliothek', name: 'Die Stille Bücherei', text: 'Psst. Hier sind die Tischkarten, und einer erschrickt vor allem.', plan: ['LLLWW', 'LLLWW', 'LLSSS', 'MMSSS', 'MMMBB'], geister: ['scheu', 'husch', 'schnarch', 'scheu'], geraete: ['kalt', 'glocke', 'dackel', 'licht', 'salz'], zeit: 14, neu: ['g:scheu', 't:salz'] },
    { id: 'pension', name: 'Pension Rumpel', text: 'Hier sollen die Gäste schlafen. Seit Toni eingezogen ist, schläft keiner.', plan: ['SSBBSS', 'SSBBSS', 'WWWKKK', 'WWWKKK', 'MMMKBB'], geister: ['tuer', 'nass', 'schnarch', 'tuer', 'husch'], geraete: ['kalt', 'glocke', 'dackel', 'licht', 'salz', 'doppel'], zeit: 16, neu: ['g:tuer', 't:doppel'] },
    { id: 'gasthof', name: 'Gasthof zum Hungrigen Leintuch', text: 'Das Buffet ist weg. Alles davon. Auch die Servietten.', plan: ['KKKWWW', 'KKKWWW', 'KKBWWW', 'HHBBSS', 'HHHSSS'], geister: ['fress', 'husch', 'schnarch', 'fress', 'scheu'], geraete: ['kalt', 'glocke', 'dackel', 'licht', 'doppel', 'tee', 'kaese'], zeit: 17, nerven: 6, neu: ['g:fress', 't:kaese', 't:tee'] },
    { id: 'oper', name: 'Die Oper von Unterklapper', text: 'Die Hochzeitskapelle probt. Einer singt mit und braucht zwei Sitze.', plan: ['MMMRRR', 'MMMRRR', 'MMSSRR', 'LLSSBB', 'LLLSBB'], geister: ['dick', 'tuer', 'husch', 'dick', 'schnarch'], geraete: ['kalt', 'glocke', 'dackel', 'licht', 'salz', 'doppel', 'tee'], zeit: 18, nerven: 6, neu: ['g:dick'] },
    { id: 'turnsaal', name: 'Villa Hüpfauf', text: 'Die Hüpfburg für die Kinder ist da. Etwas anderes hüpft auch.', plan: ['WWWSSS', 'WWWSSS', 'BBKKSS', 'BBKKMM', 'HHKKMM', 'HHHMMM'], geister: ['flummi', 'scheu', 'flummi', 'tuer', 'flummi'], geraete: ['kalt', 'glocke', 'dackel', 'licht', 'salz', 'doppel', 'tee', 'kaese'], zeit: 17, nerven: 6, neu: ['g:flummi'] },
    { id: 'therme', name: 'Therme Gänsehaut', text: 'Die Braut wollte einen Wellnesstag. Das Wasser ist warm, der Gast auch.', plan: ['BBBBSS', 'BBBBSS', 'WWBBSS', 'WWKKKK', 'WWKKRR', 'BBBRRR'], geister: ['warm', 'nass', 'fress', 'warm', 'nass', 'husch'], geraete: ['kalt', 'glocke', 'dackel', 'licht', 'salz', 'doppel', 'tee', 'kaese'], zeit: 21, nerven: 7, neu: ['g:warm'] },
    { id: 'schloss', name: 'Schloss Polterstein', text: 'Heute um Mitternacht wird gefeiert. Der Graf war nicht eingeladen.', plan: ['GGRRRR', 'GGRRRR', 'GGLLMM', 'BBLLMM', 'BBSSMM', 'BBSSSS'], geister: ['graf', 'husch', 'dick', 'nass', 'tuer', 'schnarch'], geraete: ['kalt', 'glocke', 'dackel', 'licht', 'salz', 'doppel', 'tee', 'kaese'], zeit: 25, nerven: 8, neu: ['g:graf'] },
  ];

  /* ---------- Handwerkszeug ---------- */
  const eins = (a, r) => a[Math.floor(r() * a.length)];
  const misch = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const xy = (S, c) => [c % S.W, Math.floor(c / S.W)];
  const kreuz = (S, c, w = 1) => { const [x, y] = xy(S, c), a = []; for (const [dx, dy] of [[0, -w], [w, 0], [0, w], [-w, 0]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < S.W && Y < S.H) a.push(Y * S.W + X); } return a; };
  const rund = (S, c) => { const [x, y] = xy(S, c), a = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if ((dx || dy) && X >= 0 && Y >= 0 && X < S.W && Y < S.H) a.push(Y * S.W + X); } return a; };
  const weit = (S, a, b) => { const [x, y] = xy(S, a), [u, v] = xy(S, b); return Math.abs(x - u) + Math.abs(y - v); };
  const reihe3 = (S, c, n) => { const [x, y] = xy(S, c), x0 = Math.max(0, Math.min(S.W - n, x - (n === 3 ? 1 : 0))); return Array.from({ length: n }, (_, i) => y * S.W + x0 + i); };

  /** Welche Felder ein Gerät betrifft, wenn man c antippt */
  function flaeche(S, art, c) {
    if (art === 'kalt') return rund(S, c);
    if (art === 'glocke') { const [x, y] = xy(S, c); return S.raum.map((_, i) => i).filter((i) => i !== c && (i % S.W === x || Math.floor(i / S.W) === y)); }
    if (art === 'dackel') return S.raum.map((_, i) => i).filter((i) => i !== c);
    if (art === 'licht' || art === 'salz') return [c, ...kreuz(S, c)];
    if (art === 'doppel') return reihe3(S, c, 2);
    if (art === 'rohr') return reihe3(S, c, 3);
    if (art === 'kaese') return S.raum.map((_, i) => i).filter((i) => weit(S, i, c) <= 3);
    return [c];
  }

  /* P ist immer die Liste der Plätze aller Geister, -1 heißt gefangen. So kann die Simulation mit Vermutungen rechnen. */
  const plaetze = (S) => S.geister.map((g) => g.p);
  function wert(S, ger, P) {
    if (ger.art === 'kaese') return null;
    if (ger.art === 'dackel') { let m = 99; P.forEach((p) => { if (p >= 0) m = Math.min(m, weit(S, p, ger.c)); }); return m === 99 ? 0 : m; }
    const f = flaeche(S, ger.art, ger.c); let n = 0;
    P.forEach((p, i) => { if (p >= 0 && f.includes(p) && !(ger.art === 'kalt' && S.geister[i].art === 'warm')) n++; }); return n;
  }
  const frei = (S, P, c) => !P.includes(c) && !S.salz.includes(c) && !S.geraete.some((g) => g.c === c);
  /** Wohin kann Geist i, wenn er dran ist? Leer heißt: er bleibt. */
  function ziele(S, i, P) {
    const g = S.geister[i], p = P[i]; if (p < 0 || S.salz.includes(p)) return [];
    const nur = (a) => a.filter((c) => frei(S, P, c));
    switch (g.art) {
      case 'husch': case 'warm': case 'fress': case 'graf': return nur(kreuz(S, p));
      case 'flummi': return nur(kreuz(S, p, 2));
      case 'nass': return nur(S.nass);
      case 'tuer': { const r = S.raum[p], nb = new Set(); S.raum.forEach((q, c) => { if (q === r) kreuz(S, c).forEach((d) => { if (S.raum[d] !== r) nb.add(S.raum[d]); }); }); return nur(S.raum.map((_, c) => c).filter((c) => nb.has(S.raum[c]))); }
      default: return [];
    }
  }
  const imZimmer = (S, P, p, gleich) => S.raum.map((_, c) => c).filter((c) => (S.raum[c] === S.raum[p]) === gleich && c !== p && frei(S, P, c));
  const futter = (S, p) => S.geraete.filter((g) => rund(S, g.c).includes(p));

  /** Sicher leer, soweit es die Geräte von selbst sagen. Als Hilfe schraffiert. */
  function leer(S) {
    const L = new Set(S.geprueft), warm = S.geister.some((g) => g.art === 'warm' && g.p >= 0);
    for (const g of S.geraete) { L.add(g.c);
      if (g.art === 'glocke' && g.wert === 0) flaeche(S, g.art, g.c).forEach((c) => L.add(c));
      if (g.art === 'kalt' && g.wert === 0 && !warm) flaeche(S, g.art, g.c).forEach((c) => L.add(c));
      if (g.art === 'dackel') S.raum.forEach((_, c) => { if (weit(S, c, g.c) < g.wert) L.add(c); });
    }
    S.geister.forEach((g) => { if (g.p >= 0 && g.zu) L.delete(g.p); }); return L;
  }

  /* ---------- Aufbau ---------- */
  function neu(haus, sitze, { stufe = 'normal', fluch = true, rnd = Math.random } = {}) {
    const W = haus.plan[0].length, H = haus.plan.length, zeichen = haus.plan.join('').split(''), St = STUFEN[stufe];
    const S = { haus: haus.id, name: haus.name, stufe, W, H, zeichen, raum: raeume(W, H, zeichen), moebel: [], nass: [], salz: [], geraete: [], geprueft: [], geister: [], notiz: {}, art: haus.geraete, dran: 0, zug: 0, runde: 0, stopp: 0, wissen: [], spur: {}, fluchAn: fluch, ende: null, extra: 0,
      nerven: (haus.nerven || NERVEN) + St.nerven, zuege: Math.round(haus.zeit * St.zeit), leute: sitze.map((id) => ({ id, hand: [], tat: true, fluch: null })) };
    S.maxNerven = S.nerven; S.zeit = S.zuege;
    const nr = [...new Set(S.raum)]; S.moebel = Array(W * H);
    for (const r of nr) { const c = S.raum.map((q, i) => [q, i]).filter((q) => q[0] === r).map((q) => q[1]), pool = ZIMMER[zeichen[c[0]]].m; let vor = []; for (const i of c) { if (!vor.length) vor = misch([...new Set(pool)], rnd); S.moebel[i] = vor.pop(); } }
    const N = haus.geister.filter((a) => a === 'nass').length; S.nass = S.moebel.map((m, i) => (NASS.includes(m) ? i : -1)).filter((i) => i >= 0);
    if (N && S.nass.length < N + 5) return neu(haus, sitze, { stufe, fluch, rnd });
    haus.geister.forEach((art) => { let p; do p = art === 'nass' ? eins(S.nass, rnd) : Math.floor(rnd() * W * H); while (S.geister.some((g) => g.p === p)); S.geister.push({ art, p, zu: false, fest: 0, leben: art === 'graf' ? 3 : 1 }); });
    S.reihe = misch(haus.geister.map((_, i) => i), rnd); while (S.reihe.length < TAKT) S.reihe.push(-1);
    S.leute.forEach((l) => { nachziehen(S, l, rnd); });
    return S;
  }
  /* Zusammenhängende gleiche Buchstaben sind ein Zimmer */
  function raeume(W, H, z) { const r = Array(W * H).fill(-1); let n = 0; for (let i = 0; i < W * H; i++) { if (r[i] >= 0) continue; const q = [i]; r[i] = n; while (q.length) kreuz({ W, H }, q.pop()).forEach((d) => { if (r[d] < 0 && z[d] === z[i]) { r[d] = n; q.push(d); } }); n++; } return r; }
  function nachziehen(S, l, rnd) {
    while (l.hand.length < 2) {
      const info = l.hand.some((a) => GERAETE[a].info), topf = []; for (const a of S.art) { if (l.hand.includes(a) || (l.hand.length === 1 && !info && !GERAETE[a].info)) continue; for (let i = 0; i < GERAETE[a].zahl * 2; i++) topf.push(a); }
      l.hand.push(eins(topf.length ? topf : S.art, rnd));
    }
  }

  /* ---------- Ein Zug ---------- */
  const messen = (S) => { const P = plaetze(S); S.geraete.forEach((g) => { g.wert = wert(S, g, P); }); };
  const offen = (S) => S.geister.filter((g) => g.p >= 0).length;
  function nerv(S, E, n, warum) { S.nerven = Math.max(0, S.nerven + n); E.push({ t: 'nerv', n, warum }); }
  function saug(S, felder, E, rnd, gratis) {
    let treffer = 0; const c0 = felder.slice();
    E.push({ t: 'saug', felder: c0 });
    S.geister.forEach((g, i) => {
      if (g.p < 0 || !felder.includes(g.p)) return; treffer++;
      const p = g.p;
      if (g.art === 'dick' && !g.fest) { g.fest = 2; g.zu = true; E.push({ t: 'fest', i, p }); return; }
      g.leben--; if (g.leben > 0) { const z = imZimmer(S, plaetze(S), p, false); g.zu = false; g.p = z.length ? eins(z, rnd) : p; E.push({ t: 'treffer', i, p, leben: g.leben }); S.geprueft = []; return; }
      g.p = -1; g.zu = false; E.push({ t: 'fang', i, p });
    });
    if (!treffer) { E.push({ t: 'leer', felder: c0 }); S.geprueft = [...new Set([...S.geprueft, ...felder])]; if (!gratis) nerv(S, E, -1, 'leer'); }
    return treffer;
  }
  function schrecken(S, felder, E, rnd) {
    S.geister.forEach((g, i) => {
      if (g.art !== 'scheu' || g.p < 0 || S.stopp || S.salz.includes(g.p) || !felder.some((c) => rund(S, c).includes(g.p))) return;
      const z = kreuz(S, g.p).filter((c) => frei(S, plaetze(S), c)); if (!z.length) return;
      const von = g.p, war = g.zu; g.p = eins(z, rnd); g.zu = false; S.geprueft = []; E.push({ t: 'flucht', i, von: war ? von : null });
    });
  }
  /** was: {t:'saug',c} | {t:'geraet',k,c}. Gibt die Ereignisse zurück, danach weiter(). */
  function zug(S, was, rnd = Math.random) {
    const E = [], l = S.leute[S.dran]; if (S.ende) return E;
    if (was.t === 'saug') { if (!saug(S, [was.c], E, rnd)) schrecken(S, [was.c], E, rnd); }
    else {
      const art = l.hand[was.k], G = GERAETE[art], c = was.c; l.hand.splice(was.k, 1);
      if (art === 'tee') { S.nerven = Math.max(S.nerven, Math.min(S.maxNerven, S.nerven + 1)); E.push({ t: 'tee' }); }
      else if (art === 'doppel') { const f = flaeche(S, art, c); if (!saug(S, f, E, rnd)) schrecken(S, f, E, rnd); }
      else if (art === 'salz') { S.salz = [...new Set([...S.salz, ...flaeche(S, art, c)])]; E.push({ t: 'salz', felder: flaeche(S, art, c) }); }
      else if (art === 'licht') { const f = flaeche(S, art, c); E.push({ t: 'licht', felder: f }); let n = 0; S.geister.forEach((g, i) => { if (f.includes(g.p)) { n++; g.zu = true; E.push({ t: 'sehen', i, p: g.p }); } }); S.geprueft = [...new Set([...S.geprueft, ...f.filter((d) => !S.geister.some((g) => g.p === d))])]; if (!n) E.push({ t: 'dunkel' }); }
      else if (G.bleibt) {
        const i = S.geister.findIndex((g) => g.p === c);
        if (i >= 0) { S.geister[i].zu = true; E.push({ t: 'buh', i, p: c, art }); if (S.fluchAn) { l.fluch = { nr: Math.floor(rnd() * 1000) }; E.push({ t: 'fluch', wer: S.dran }); } else nerv(S, E, -1, 'buh'); }
        else { S.geraete.push({ art, c, wert: null, vor: null }); E.push({ t: 'steht', c, art }); schrecken(S, [c], E, rnd); }
      }
    }
    messen(S); if (S.geraete.length) { const g = S.geraete[S.geraete.length - 1]; const e = E.find((x) => x.t === 'steht'); if (e) e.wert = g.wert; }
    merke(S, E); pruefe(S, E); return E;
  }
  function pruefe(S, E) { if (S.ende) return; if (!offen(S)) { S.ende = 'sieg'; E.push({ t: 'sieg' }); } else if (S.nerven <= 0) { S.ende = 'nerven'; E.push({ t: 'aus', warum: 'nerven' }); } }

  /** Sonderkönnen, einmal je Haus und zusätzlich zum Zug. x: Feld bei rohr und putz, Geist bei seher */
  function koennen(S, x, rnd = Math.random) {
    const l = S.leute[S.dran], art = LEUTE[l.id].id, E = []; if (!l.tat || S.ende) return E; l.tat = false;
    if (art === 'bastler') { S.extra = 1; E.push({ t: 'extra' }); }
    if (art === 'rohr') saug(S, flaeche(S, 'rohr', x), E, rnd, true);
    if (art === 'seher') { const g = S.geister[x]; E.push({ t: 'vision', i: x, raum: S.raum[g.p] }); S.wissen = S.wissen.filter((w) => w.i !== x).concat({ i: x, raum: S.raum[g.p] }); }
    if (art === 'pfeife') { S.stopp = 3; E.push({ t: 'stopp' }); }
    if (art === 'oma') { S.nerven += 2; E.push({ t: 'oma' }); }
    if (art === 'putz') { const i = S.geraete.findIndex((g) => g.c === x); l.hand.push(S.geraete[i].art); E.push({ t: 'weg', c: x }); S.geraete.splice(i, 1); }
    messen(S); merke(S, E); pruefe(S, E); return E;
  }

  /* Was alle wissen dürfen: in welchem Zimmer ein Geist steckt und wo er zuletzt zu sehen war. Gilt, bis er sich wieder bewegt. */
  function merke(S, E) {
    for (const e of E) { if (e.i === undefined) continue; const weg = ['fang', 'treffer', 'flucht', 'los', 'kaese'].includes(e.t) || (e.t === 'spuk' && !e.bleibt); if (!weg) continue;
      S.wissen = S.wissen.filter((w) => w.i !== e.i); delete S.spur[e.i];
      if (e.raum != null) S.wissen.push({ i: e.i, raum: e.raum }); if (e.von != null && e.t !== 'kaese') S.spur[e.i] = e.von;
    }
  }

  /** Nach dem Zug: der nächste Geist ist dran, dann der nächste Mensch. */
  function weiter(S, rnd = Math.random) {
    const E = []; if (S.ende) return E;
    if (S.extra) { S.extra = 0; E.push({ t: 'nochmal' }); return E; }
    nachziehen(S, S.leute[S.dran], rnd);
    const vor = S.geraete.map((g) => g.wert), i = S.reihe[S.zug % S.reihe.length], g = i >= 0 ? S.geister[i] : null;
    if (S.stopp) { S.stopp--; E.push({ t: 'starr' }); }
    else if (!g || g.p < 0) E.push({ t: 'ruhe' });
    else spuk(S, i, E, rnd);
    /* Der Dicke reißt sich los, wenn niemand nachsaugt */
    S.geister.forEach((d, k) => { if (d.fest && d.p >= 0 && --d.fest === 0) { const z = imZimmer(S, plaetze(S), d.p, true), von = d.p; if (z.length) d.p = eins(z, rnd); d.zu = false; S.geprueft = []; E.push({ t: 'los', i: k, von }); } });
    messen(S); S.geraete.forEach((q, k) => { q.vor = vor[k] !== undefined && vor[k] !== q.wert ? vor[k] : null; });
    S.zug++; S.zuege--; S.dran = (S.dran + 1) % S.leute.length;
    merke(S, E);
    if (S.zuege <= 0) { S.ende = 'zeit'; E.push({ t: 'aus', warum: 'zeit' }); }
    return E;
  }
  function spuk(S, i, E, rnd) {
    const g = S.geister[i], war = g.zu ? g.p : null;
    if (g.fest) { E.push({ t: 'spuk', i, bleibt: 1 }); return; }
    if (g.art === 'fress') { const f = futter(S, g.p); if (f.length) { const k = eins(f, rnd); S.geraete.splice(S.geraete.indexOf(k), 1); E.push({ t: 'fress', i, c: k.c, art: k.art }); return; } }
    const z = ziele(S, i, plaetze(S)); if (!z.length) { E.push({ t: 'spuk', i, bleibt: 1 }); return; }
    const k = S.geraete.find((q) => q.art === 'kaese' && weit(S, q.c, g.p) <= 3);
    S.geprueft = [];
    if (k) { S.geraete.splice(S.geraete.indexOf(k), 1); g.p = k.c; g.zu = true; E.push({ t: 'kaese', i, c: k.c, von: war }); return; }
    g.p = eins(z, rnd); g.zu = false; E.push({ t: 'spuk', i, von: war, raum: g.art === 'tuer' ? S.raum[g.p] : null });
  }
  /** Fluch vorbei: hat die Person durchgehalten? */
  function fluchVorbei(S, ja) { const E = []; S.leute[S.dran].fluch = null; if (!ja) { nerv(S, E, -1, 'fluch'); pruefe(S, E); } return E; }

  /** Drei Sterne: geschafft, kaum erschrocken, zeitig fertig */
  const sterne = (S) => (S.ende !== 'sieg' ? 0 : 1 + (S.nerven >= S.maxNerven - 1 ? 1 : 0) + (S.zuege > S.zeit * 0.2 ? 1 : 0));

  /** Spuknacht: ein Haus nach dem anderen, jedes mit weniger Zeit. nr ab 0 */
  function nacht(nr, rnd = Math.random) {
    const h = eins(HAEUSER.slice(1, 9), rnd), n = Math.min(6, 3 + Math.floor((nr + 1) / 2)), arten = ['schnarch', 'schnarch', 'husch', 'scheu', 'tuer', 'fress', 'dick', 'flummi', 'warm'], g = misch(arten, rnd).slice(0, n);
    return { id: 'nacht', name: h.name, text: h.text, plan: h.plan, geister: g, geraete: Object.keys(GERAETE), zeit: Math.max(12, 5 + n * 3 - Math.floor(nr / 2)), nerven: n > 4 ? 6 : 5 };
  }

  const api = { STUFEN, GEISTER, GERAETE, LEUTE, ZIMMER, HAEUSER, NASS, neu, zug, koennen, weiter, fluchVorbei, flaeche, wert, ziele, plaetze, frei, leer, sterne, nacht, xy, kreuz, rund, weit, offen, imZimmer, futter };
  if (typeof module !== 'undefined') module.exports = api; else window.Regeln = api;
})();
