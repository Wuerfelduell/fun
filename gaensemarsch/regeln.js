/* Gänsemarsch: alle Regeln ohne Oberfläche. Läuft auch in Node (test/simulate.js).
   Ein Feld ist eine Zahl: Zeile mal 7 plus Spalte. */
(() => {
  const B = 7, H = 9, SCHRITTE = 4, LANG = 5;

  /* ---------- Zahlen zum Drehen ---------- */
  const STUFEN = {
    leicht: { name: 'Streichelzoo', chaos: 15, takt: 2, text: 'Die Stadt ist geduldig. Zum Kennenlernen.' },
    normal: { name: 'Safari', chaos: 10, takt: 2, text: 'So ist es gedacht.' },
    schwer: { name: 'Raubtierkäfig', chaos: 8, takt: 3, text: 'Nach jedem Zug laufen drei Tiere statt zwei, und die Stadt ist schneller sauer.' },
  };

  const MEHR = [0, 0, 0, 1, 3, 5, 7]; /* so viel mehr Chaos ist mit 3, 4, 5, 6 Figuren erlaubt: Es sind auch mehr Tiere */

  /* art: beute und raub vertragen sich nicht. ziel: Zeichen auf der Karte. unfug: Chaos je Mal */
  const TIERE = {
    zebra: { name: 'Zebra', der: 'das Zebra', art: 'beute', ziel: 'b', unfug: 1, text: 'Hat Angst vor Raubtieren. Frisst das Blumenbeet leer.' },
    pinguin: { name: 'Pinguin', der: 'der Pinguin', art: 'beute', ziel: 'e', unfug: 1, text: 'Hat Angst vor Raubtieren. Will in die Eistruhe.' },
    kroete: { name: 'Schildkröte', der: 'die Schildkröte', art: '', ziel: 's', unfug: 1, text: 'Verträgt sich mit allen, bremst aber: ein Schritt weniger. Läuft selbst nur jedes zweite Mal.' },
    loewe: { name: 'Löwe', der: 'der Löwe', art: 'raub', ziel: 'm', unfug: 1, text: 'Raubtier. Neben ihm hält es kein Beutetier aus. Will zur Wurst.' },
    affe: { name: 'Affe', der: 'der Affe', art: 'beute', ziel: 'o', unfug: 1, text: 'Drängelt: Nach deinem Zug tauscht er mit dem Tier vor ihm. Frei springt er über Häuser.' },
    gans: { name: 'Gans', der: 'die Gans', art: 'beute', ziel: 'a', unfug: 1, text: 'Läuft dem Erstbesten nach: Kommt sie an einer Reihe vorbei, hängt sie sich hinten an.' },
    elefant: { name: 'Elefant', der: 'der Elefant', art: '', ziel: 'f', unfug: 1, text: 'Zum Einfangen muss noch jemand höchstens zwei Felder daneben stehen. Hat Angst vor der Maus.' },
    maus: { name: 'Maus', der: 'die Maus', art: '', ziel: 'k', unfug: 1, text: 'Zu klein zum Fressen. Nur der Elefant fürchtet sich vor ihr.' },
    strauss: { name: 'Strauß', der: 'der Strauß', art: 'beute', ziel: 'p', unfug: 1, text: 'Rennt zwei Felder auf einmal. In deiner Reihe macht er Tempo: ein Schritt mehr.' },
    stinker: { name: 'Stinktier', der: 'das Stinktier', art: '', ziel: 'd', unfug: 1, text: 'Hinter ihm will keiner gehen, nur die Schildkröte. Gehört ans Ende.' },
    kroko: { name: 'Krokodil', der: 'das Krokodil', art: 'raub', ziel: 'w', unfug: 1, text: 'Raubtier. Schwimmt durch den Fluss.' },
  };

  const ROLLEN = [
    { id: 'flink', name: 'Flitzer', text: 'Hat 5 Schritte statt 4.' },
    { id: 'lock', name: 'Lockruf', text: 'Fängt Tiere aus zwei Feldern Entfernung.' },
    { id: 'kehrt', name: 'Dompteur', text: 'Darf seine Reihe einmal pro Zug umdrehen.' },
    { id: 'stark', name: 'Muskeln', text: 'Fängt Elefanten allein. Keine Schildkröte bremst.' },
    { id: 'tee', name: 'Teekanne', text: 'Die ersten zwei Tiere hinter ihm streiten nie.' },
    { id: 'busch', name: 'Pfadfinder', text: 'Geht quer durch Büsche.' },
  ];

  /* ---------- Die Ausbrüche ----------
     # Haus   T Busch   ~ Fluss   = Brücke   - Gleis   Z Zootor   R Raubtierhaus
     Buchstaben sind die Ziele aus TIERE. tiere: immer dabei, mehr: das erste kommt ab 4 Figuren dazu, das zweite ab 6. */
  const AUSBRUECHE = [
    { id: 'probe', name: 'Probealarm', text: 'Jemand hat das Tor nicht zugemacht. Niemand war es.', neu: ['ziel', 'kroete'], tiere: ['zebra', 'pinguin', 'kroete', 'pinguin'], mehr: ['zebra', 'kroete'],
      karte: ['b..#..e', '.#...#.', '.#.T.#.', '...#...', '.T...T.', '.#.#.#.', '...s...', '.#.T.#.', '.#.Z.#.'] },
    { id: 'theke', name: 'Einmal Gelbwurst', text: 'Der Löwe steht beim Metzger an. Er hat keine Nummer gezogen.', neu: ['zoff'], tiere: ['loewe', 'zebra', 'pinguin', 'kroete', 'zebra'], mehr: ['pinguin', 'loewe'],
      karte: ['m.#..b.', '..#.#..', '#...#.#', '..T....', '.#..#T.', '.#e.#..', '.......', '#.#T#.#', '...Z.s.'] },
    { id: 'affen', name: 'Affentheater', text: 'Der Affe drängelt vor. Die Gans läuft jedem nach. Los geht’s.', neu: ['affe', 'gans'], tiere: ['affe', 'gans', 'loewe', 'zebra', 'kroete', 'pinguin'], mehr: ['gans', 'zebra'],
      karte: ['o..#..m', '.#...T.', '.#.#.#.', '.......', 'T#.#.#a', '..b....', '.#T.#.e', '.#..#.#', 's..Z...'] },
    { id: 'dick', name: 'Dickhäuter', text: 'Der Elefant duscht im Stadtbrunnen. Seife hat er schon.', neu: ['elefant', 'maus'], tiere: ['elefant', 'maus', 'zebra', 'loewe', 'pinguin', 'gans'], mehr: ['kroete', 'maus'],
      karte: ['k.T..e.', '..#.#..', '#....#.', '..f..#m', '.#.....', '.#T#.T.', 'b....#.', '#.#..#a', 's..Z...'] },
    { id: 'bahn', name: 'Linie 4', text: 'Die Straßenbahn fährt nach Plan. Euer Plan ist ihr egal.', neu: ['bahn', 'strauss'], bahn: 4, tiere: ['strauss', 'zebra', 'loewe', 'affe', 'kroete', 'gans'], mehr: ['pinguin', 'strauss'],
      karte: ['p..#.b.', '.#...#.', '.T.#..m', '...#.#.', '-------', '.#...#.', 'o#.T.#e', '..k#...', 's#.Z.#a'] },
    { id: 'luft', name: 'Dicke Luft', text: 'Das Stinktier war in der Parfümerie. Es ist jetzt schlimmer.', neu: ['stinker'], tiere: ['stinker', 'elefant', 'zebra', 'loewe', 'maus', 'gans', 'kroete'], mehr: ['affe', 'stinker'],
      karte: ['d..T...', '.#...#.', '.#m#.#.', '...#.f.', 'T.....T', '.#.#.#k', 'b#.#.#.', '.......', 'aoeZpsT'] },
    { id: 'tore', name: 'Zwei Tore', text: 'Raubtiere bitte hinten rein. Steht auf dem Schild. Kann nur keiner lesen.', neu: ['tore', 'kroko'], tiere: ['kroko', 'loewe', 'zebra', 'pinguin', 'gans', 'strauss', 'kroete'], mehr: ['zebra', 'kroko'],
      karte: ['R..#..w', '.#...#.', '....#m.', '.b#....', '~=~~~=~', '...T..e', 'p#...#.', '.#o#.T.', '..aZs..'] },
    { id: 'nacht', name: 'Stromausfall', text: 'In der ganzen Stadt ist das Licht aus. Man sieht nur Augen.', neu: ['nacht'], nacht: true, tiere: ['loewe', 'zebra', 'elefant', 'maus', 'affe', 'stinker', 'pinguin'], mehr: ['gans', 'loewe'],
      karte: ['...#..o', '.#.f.#.', '...T...', '#.#.#.#', 'm.....b', '#T#.#T#', 'd..k..e', '.#.#.#.', 'a..Z..p'] },
    { id: 'schluessel', name: 'Der Affe hat ihn', text: 'Den Schlüssel nämlich. Und er sperrt gern auf.', neu: ['schluessel'], schluessel: 5, vorrat: ['zebra', 'gans', 'loewe'], tiere: ['affe', 'elefant', 'strauss', 'maus', 'pinguin', 'loewe'], mehr: ['zebra', 'kroete'],
      karte: ['o..T.f.', '.#.#..#', '.#...#.', '...#..p', '#.b#.#.', '...T.m.', '.#...#.', 'e#k#.#s', 'd..Z..a'] },
    { id: 'tag', name: 'Tag der offenen Tür', text: 'So war das nicht gemeint.', neu: [], bahn: 5, tiere: ['kroko', 'elefant', 'maus', 'loewe', 'affe', 'stinker', 'gans'], mehr: ['strauss'],
      karte: ['R..f..w', '.#...#.', '..T#..m', '~=~~=~~', '-------', 'k#...#b', '..#T#..', 'o.....d', 'peaZs#.'] },
  ];
  const DAUER = 5; /* so viele Züge zwischen zwei Straßenbahnen */

  const wuerfel = (n) => Math.floor(R.zufall() * n), mische = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = wuerfel(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nachbar = (c) => { const x = c % B, o = []; if (x) o.push(c - 1); if (x < B - 1) o.push(c + 1); if (c >= B) o.push(c - B); if (c < B * (H - 1)) o.push(c + B); return o; };
  const NB = Array.from({ length: B * H }, (_, c) => nachbar(c));
  const abstand = (a, b) => Math.abs((a % B) - (b % B)) + Math.abs(Math.floor(a / B) - Math.floor(b / B));
  const feld = (S, c) => S.karte[Math.floor(c / B)][c % B], suche = (S, z) => { const i = S.karte.join('').indexOf(z); return i; };
  const tor = (S, c) => { const f = feld(S, c); return f === 'Z' || f === 'R'; };
  const gehbar = (S, c, rolle) => { const f = feld(S, c); return !(f === '#' || f === '~' || (f === 'T' && rolle !== 'busch')); };
  /** Breitensuche. frei(c): darf man durch? Liefert je Feld [Entfernung, Vorgänger]. */
  function flut(start, frei) {
    const d = new Array(B * H).fill(-1), v = new Array(B * H).fill(-1), q = [start]; d[start] = 0;
    for (let i = 0; i < q.length; i++) for (const n of NB[q[i]]) if (d[n] < 0 && frei(n)) { d[n] = d[q[i]] + 1; v[n] = q[i]; q.push(n); }
    return { d, v };
  }
  const pfad = (v, c) => { const o = []; while (v[c] >= 0) { o.unshift(c); c = v[c]; } return o; };

  /* ---------- Aufbau ---------- */
  function neu(id, opt = {}) {
    const A = AUSBRUECHE.find((a) => a.id === id), leute = opt.leute || 1, n = Math.max(2, leute), st = STUFEN[opt.stufe || 'normal'];
    const arten = opt.arten || A.tiere.concat(A.mehr.slice(0, Math.floor((n - 2) / 2)));
    const S = { id, leute, figuren: n, stufe: opt.stufe || 'normal', karte: A.karte, tiere: [], leutchen: [], dran: 0, zug: 0, rest: 0, gedreht: false, folge: [], chaos: opt.chaos || 0, max: st.chaos + MEHR[n], takt: st.takt, zoff: 0, unfug: {}, ende: null, bahn: A.bahn ? { reihe: A.karte.indexOf('-------'), alle: DAUER, in: DAUER } : null, nacht: !!A.nacht, schluessel: null };
    const z = suche(S, 'Z'), wege = flut(z, (c) => gehbar(S, c)).d;
    for (let i = 0; i < n; i++) S.leutchen.push({ c: z, rolle: (opt.rollen || [0, 1, 2, 3, 4, 5])[i], reihe: [], spur: Array(LANG + 1).fill(z) });
    arten.forEach((art, i) => {
      const ziel = suche(S, TIERE[art].ziel), frei = []; let weit = 4;
      while (!frei.length) { wege.forEach((d, c) => { if (d >= Math.min(3, weit) && !tor(S, c) && feld(S, c) !== '-' && abstand(c, ziel) >= weit && !S.tiere.some((t) => t.c === c)) frei.push(c); }); weit--; }
      S.tiere.push({ i, art, wo: 'frei', c: frei[wuerfel(frei.length)] });
    });
    if (A.schluessel && !opt.arten) { S.tiere.find((t) => t.art === 'affe').schluessel = true; S.schluessel = { alle: A.schluessel, in: A.schluessel, vorrat: A.vorrat.slice() }; }
    S.folge = mische(S.tiere.map((t) => t.i)); S.rest = schritte(S, 0); return S;
  }
  /** Der nächste Einsatz der Überstunden: jedes Mal ein, zwei Tiere mehr */
  function schicht(nr, n, letzte) {
    const A = AUSBRUECHE.filter((a) => a.id !== letzte && a.id !== 'probe' && a.id !== 'schluessel'), w = A[wuerfel(A.length)], s = w.karte.join('');
    const topf = Object.keys(TIERE).filter((k) => s.includes(TIERE[k].ziel)), arten = [], menge = Math.min(12, 3 + nr + Math.floor((n - 2) / 2));
    while (arten.length < menge) { mische(topf); for (const k of topf) if (arten.length < menge && !(k === 'elefant' && nr < 2)) arten.push(k); }
    return { id: w.id, arten };
  }

  /* ---------- Auskünfte ---------- */
  const ich = (S) => S.leutchen[S.dran], rolle = (S, i) => ROLLEN[S.leutchen[i].rolle].id, tierAuf = (S, c) => S.tiere.find((t) => t.wo === 'frei' && t.c === c);
  function schritte(S, i) {
    const arten = S.leutchen[i].reihe.map((k) => S.tiere[k].art), r = rolle(S, i);
    return SCHRITTE + (r === 'flink' ? 1 : 0) + (arten.includes('strauss') ? 1 : 0) - (arten.includes('kroete') && r !== 'stark' ? 1 : 0);
  }
  /** Wohin die Figur, die dran ist, mit ihren Schritten kommt: Feld -> Weg */
  function wege(S, i = S.dran, rest = S.rest) {
    const L = S.leutchen[i], r = rolle(S, i), { d, v } = flut(L.c, (c) => gehbar(S, c, r) && !tierAuf(S, c)), o = {};
    d.forEach((k, c) => { if (k > 0 && k <= rest && (tor(S, c) || !S.leutchen.some((q, j) => j !== i && q.c === c))) o[c] = pfad(v, c); }); return o;
  }
  /** Warum es mit dem Einfangen nicht geht: '' = geht, 'weit', 'voll', 'rest', 'helfer' */
  function fangbar(S, k, i = S.dran, rest = S.rest) {
    const t = S.tiere[k], L = S.leutchen[i], r = rolle(S, i); let nah = NB[L.c].includes(t.c);
    if (!nah && r === 'lock') nah = NB[L.c].some((c) => gehbar(S, c) && NB[c].includes(t.c));
    if (!nah) return 'weit'; if (L.reihe.length >= LANG) return 'voll'; if (rest < 1) return 'rest';
    if (t.art === 'elefant' && r !== 'stark' && !S.leutchen.some((q, j) => j !== i && abstand(q.c, t.c) <= 2)) return 'helfer'; return '';
  }
  const partner = (S, i = S.dran) => S.leutchen.map((_, j) => j).filter((j) => { if (j === i) return false; const q = S.leutchen[j], c = S.leutchen[i].c; return abstand(q.c, c) <= 1 || q.reihe.some((_, k) => abstand(q.spur[k + 1], c) <= 1); });
  /** Streit zwischen zwei Tieren, die hintereinander gehen: wer von beiden ausreißt, 0 vorn, 1 hinten, -1 niemand */
  function streit(a, b) {
    const A = TIERE[a].art, Q = TIERE[b].art;
    if (a === 'elefant' && b === 'maus') return 0; if (a === 'maus' && b === 'elefant') return 1;
    if (a === 'stinker' && b !== 'kroete' && b !== 'stinker') return 1; if (A === 'beute' && Q === 'raub') return 0; if (A === 'raub' && Q === 'beute') return 1; return -1;
  }
  /** Alle Streitpaare einer Reihe: [Stelle des vorderen, wer ausreißt] */
  function krach(S, i, reihe = S.leutchen[i].reihe) { const o = []; for (let k = rolle(S, i) === 'tee' ? 1 : 0; k < reihe.length - 1; k++) { const w = streit(S.tiere[reihe[k]].art, S.tiere[reihe[k + 1]].art); if (w >= 0) o.push([k, k + w]); } return o; }

  /* ---------- Handgriffe ---------- */
  function geh(S, ziel) {
    const w = wege(S)[ziel], L = ich(S); if (!w) return null; const E = { weg: w, heim: [] };
    w.forEach((c) => { L.c = c; L.spur.unshift(c); L.spur.length = LANG + 1; if (tor(S, c)) E.heim.push(...abgeben(S, S.dran)); }); S.rest -= w.length; sieg(S); return E;
  }
  /** Am Tor gehen alle hinein, die dort hineindürfen. Gibt es ein Raubtierhaus, trennt sich die Reihe. */
  function abgeben(S, i) {
    const L = S.leutchen[i], zwei = suche(S, 'R') >= 0, f = feld(S, L.c), rein = L.reihe.filter((k) => !zwei || (TIERE[S.tiere[k].art].art === 'raub') === (f === 'R'));
    rein.forEach((k) => { S.tiere[k].wo = 'zoo'; }); L.reihe = L.reihe.filter((k) => !rein.includes(k)); return rein;
  }
  const sieg = (S) => { if (!S.ende && S.tiere.every((t) => t.wo === 'zoo')) S.ende = 'geschafft'; return !!S.ende; };
  function fang(S, k) { if (fangbar(S, k)) return false; anhaengen(S, S.dran, k); S.rest--; return true; }
  function anhaengen(S, i, k) { const t = S.tiere[k]; t.wo = 'reihe'; S.leutchen[i].reihe.push(k); }
  function gib(S, j) { const L = ich(S), Q = S.leutchen[j]; if (S.rest < 1 || !L.reihe.length || Q.reihe.length >= LANG || !partner(S).includes(j)) return false; Q.reihe.push(L.reihe.pop()); S.rest--; return true; }
  function nimm(S, j) { const L = ich(S), Q = S.leutchen[j]; if (S.rest < 1 || !Q.reihe.length || L.reihe.length >= LANG || !partner(S).includes(j)) return false; L.reihe.push(Q.reihe.pop()); S.rest--; return true; }
  function lass(S) { const L = ich(S); if (!L.reihe.length) return false; const c = platz(S, L.spur[L.reihe.length], 0, true, true); if (c < 0) return false; const t = S.tiere[L.reihe.pop()]; t.wo = 'frei'; t.c = c; hinten(S, t.i); return true; }
  function kehrt(S) { const L = ich(S); if (rolle(S, S.dran) !== 'kehrt' || S.gedreht || L.reihe.length < 2) return false; L.reihe.reverse(); S.gedreht = true; return true; }
  const hinten = (S, i) => { S.folge = S.folge.filter((k) => k !== i).concat(i); };
  const belegt = (S) => { const o = new Set(); S.tiere.forEach((t) => { if (t.wo === 'frei') o.add(t.c); }); S.leutchen.forEach((L) => { o.add(L.c); L.reihe.forEach((_, k) => o.add(L.spur[k + 1])); }); return o; };
  /** Freies Feld in der Nähe, mindestens ab Schritte weg */
  function platz(S, c, ab, gleis = true, fest = false) {
    const zu = belegt(S), { d } = flut(c, (f) => gehbar(S, f)), ok = (f) => d[f] >= ab && gehbar(S, f) && !tor(S, f) && (!zu.has(f) || (f === c && !tierAuf(S, f) && !S.leutchen.some((q) => q.c === f))) && (gleis || feld(S, f) !== '-');
    for (let k = ab; k < 20; k++) { const o = []; d.forEach((e, f) => { if (e === k && ok(f)) o.push(f); }); if (o.length) return o[fest ? 0 : wuerfel(o.length)]; } return -1;
  }
  /** Ab Stelle k reißt die Reihe von Figur i */
  function reisst(S, i, k, gleis = true) {
    const L = S.leutchen[i], weg = L.reihe.splice(k), alt = weg.map((_, n) => L.spur[k + 1 + n]), o = [];
    weg.forEach((t, n) => { const c = platz(S, alt[n], 1, gleis); S.tiere[t].wo = 'frei'; S.tiere[t].c = c; hinten(S, t); o.push({ i: t, von: alt[n], nach: c }); }); return o;
  }

  /* ---------- Die Tiere laufen ---------- */
  /** Wer nach diesem Zug läuft: höchstens die Hälfte der freien Tiere, damit das letzte nicht alles allein verwüstet */
  const naechste = (S) => { const f = S.folge.filter((k) => S.tiere[k].wo === 'frei'); return f.slice(0, Math.min(S.takt, Math.ceil(f.length / 2))); };
  function plan(S, k) {
    const t = S.tiere[k], T = TIERE[t.art], ziel = suche(S, T.ziel), zu = belegt(S); zu.delete(t.c);
    if (t.c === ziel || (NB[ziel].includes(t.c) && tierAuf(S, ziel))) return { art: 'unfug' };
    if (t.art === 'gans') { const j = S.leutchen.findIndex((L) => L.reihe.length < LANG && (NB[t.c].includes(L.c) || L.reihe.some((_, n) => NB[t.c].includes(L.spur[n + 1])))); if (j >= 0) return { art: 'nach', wer: j }; }
    if (t.art === 'kroete' && !t.wach) return { art: 'ruht' };
    const darf = (c) => { const f = feld(S, c); return !tor(S, c) && (t.art === 'affe' ? true : f === '~' ? t.art === 'kroko' : gehbar(S, c)); };
    let { d, v } = flut(t.c, (c) => darf(c) && !(zu.has(c) && t.art !== 'affe') ); if (d[ziel] < 0) { ({ d, v } = flut(t.c, darf)); }
    const w = pfad(v, ziel), weit = t.art === 'strauss' ? 2 : 1; let n = 0;
    if (t.art === 'affe') { n = w.length > 3 ? 3 : w.length; while (n > 0 && (zu.has(w[n - 1]) || !gehbar(S, w[n - 1]))) n--; } else while (n < weit && n < w.length && !zu.has(w[n])) n++;
    return n ? { art: 'geht', weg: w.slice(0, n) } : { art: 'wartet' };
  }
  function laeuft(S, k) {
    const p = plan(S, k), t = S.tiere[k], e = { t: 'tier', i: k, von: t.c, ...p }; hinten(S, k);
    if (p.art === 'unfug') { const u = TIERE[t.art].unfug; S.chaos += u; S.unfug[t.art] = (S.unfug[t.art] || 0) + u; e.plus = u; } else if (p.art === 'nach') anhaengen(S, p.wer, k); else if (p.art === 'geht') t.c = p.weg[p.weg.length - 1];
    if (t.art === 'kroete') t.wach = p.art === 'ruht'; return e;
  }
  /** Schluss mit dem Zug: Streit, Affe, Straßenbahn, Tiere, Schlüssel. Liefert alles, was passiert ist, der Reihe nach. */
  function fertig(S) {
    const E = [], i = S.dran, L = S.leutchen[i], tot = () => { if (S.chaos >= S.max && !S.ende) S.ende = 'chaos'; return !!S.ende; };
    if (S.ende) return E;
    const z = krach(S, i); if (z.length) { const ab = Math.min(...z.map((p) => p[1])), p = z.find((q) => q[1] === ab), a = S.tiere[L.reihe[p[0]]].art, b = S.tiere[L.reihe[p[0] + 1]].art; S.chaos++; S.zoff++; E.push({ t: 'zoff', wer: i, wen: L.reihe[ab], a, b, weg: reisst(S, i, ab), plus: 1 }); }
    const f = L.reihe.findIndex((k, n) => n && S.tiere[k].art === 'affe' && S.tiere[L.reihe[n - 1]].art !== 'affe'); if (f > 0) { [L.reihe[f - 1], L.reihe[f]] = [L.reihe[f], L.reihe[f - 1]]; E.push({ t: 'draengelt', wer: i, i: L.reihe[f - 1] }); }
    if (S.bahn && !tot() && --S.bahn.in <= 0) { S.bahn.in = S.bahn.alle; E.push(bahn(S)); }
    if (!tot()) for (const k of naechste(S)) { if (S.tiere[k].wo !== 'frei') continue; E.push(laeuft(S, k)); if (tot()) break; }
    const K = S.schluessel; if (K && !S.ende && K.vorrat.length) { const a = S.tiere.find((t) => t.schluessel); if (a.wo === 'frei' && --K.in <= 0) { K.in = K.alle; const c = platz(S, suche(S, 'Z'), 1), t = { i: S.tiere.length, art: K.vorrat.shift(), wo: 'frei', c }; S.tiere.push(t); S.folge.push(t.i); E.push({ t: 'schluessel', i: t.i, von: suche(S, 'Z'), nach: c }); } }
    tot(); S.dran = (i + 1) % S.figuren; S.zug++; S.gedreht = false; S.rest = schritte(S, S.dran); return E;
  }
  function bahn(S) {
    const e = { t: 'bahn', risse: [], spruenge: [], plus: 0 }, auf = (c) => feld(S, c) === '-';
    S.leutchen.forEach((L, i) => {
      const k = auf(L.c) ? 0 : L.reihe.findIndex((_, n) => auf(L.spur[n + 1]));
      if (k >= 0 && L.reihe.length) { e.risse.push(...reisst(S, i, k, false)); S.chaos++; e.plus++; }
      if (auf(L.c)) { const c = platz(S, L.c, 1, false); if (c >= 0) { e.spruenge.push({ wer: i, von: L.c, nach: c }); L.c = c; L.spur = Array(LANG + 1).fill(c); } }
    });
    S.tiere.forEach((t) => { if (t.wo === 'frei' && auf(t.c)) { const von = t.c, c = platz(S, von, 1, false); t.c = c; e.risse.push({ i: t.i, von, nach: c }); } }); return e;
  }
  /** Im Dunkeln sieht man nur Tiere in der Nähe und solche, die gerade Unfug machen */
  const sichtbar = (S, k) => { const t = S.tiere[k]; if (!S.nacht || t.wo !== 'frei' || t.c === suche(S, TIERE[t.art].ziel)) return true; return S.leutchen.some((L) => abstand(L.c, t.c) <= 2 || L.reihe.some((_, n) => abstand(L.spur[n + 1], t.c) <= 2)); };
  const sterne = (S) => (S.ende !== 'geschafft' ? 0 : S.chaos <= Math.floor(S.max * 0.35) ? 3 : S.chaos <= Math.floor(S.max * 0.7) ? 2 : 1);

  const R = { B, H, LANG, STUFEN, TIERE, ROLLEN, AUSBRUECHE, zufall: Math.random, neu, schicht, schritte, wege, fangbar, partner, streit, krach, geh, fang, gib, nimm, lass, kehrt, fertig, naechste, plan, sichtbar, sterne, abstand, gehbar, feld, suche, tor, flut, NB, tierAuf, kopie: (S) => JSON.parse(JSON.stringify(S)) };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
