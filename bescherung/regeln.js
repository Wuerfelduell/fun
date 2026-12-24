/* Schöne Bescherung: alle Regeln ohne Oberfläche. Läuft im Browser (window.Regeln) und in node.
   Das Dorf ist 7 mal 8 Felder groß und spiegelglatt. Felder sind Zahlen von 0 bis 55, zeilenweise.
   Wer oder was rutscht, heißt hier: f0 bis f5 Engerl, p0 ... Packerl, o0 und o1 Onkel, k Krampus.
   Richtungen: 0 hinauf, 1 rechts, 2 hinunter, 3 links. */
(() => {
  const B = 7, H = 8, FELDER = B * H;

  /* ---------- Zahlen zum Drehen ---------- */
  const GRIFFE = 4;                                        // Handgriffe pro Zug
  const STRAFE = { gesehen: 2, bruch: 1 };                 // so viele Funken kostet ein Missgeschick
  const ZEIT = { sockel: 3.2, packerl: 0.95, schub: 0.42, onkel: 1, krampus: 2.5, welpe: 0.7, kind: 1, schwer: 0.5 };
  const GRUPPE = [0, 1, 1, 1.12, 1.22, 1.22, 1.3];         // mehr Leute stehen einander öfter im Weg
  const STUFEN = {
    leicht: { name: 'Gemütlich', text: 'Der Sternspritzer brennt langsam. Gut zum Kennenlernen.', zeit: 1.4 },
    normal: { name: 'Normal', text: 'So ist es gedacht.', zeit: 1 },
    schwer: { name: 'Stressig', text: 'Der Sternspritzer brennt schneller. Wie bei euch daheim.', zeit: 0.8 },
  };
  const mehr = (n) => (n >= 5 ? 1 : 0); // zusätzliche Packerl für große Gruppen

  /* ---------- Die 24 Türchen ----------
     packerl, davon glas, schwer und welpe; kind: alle so viele Züge schaut eines heraus; onkel: wie viele;
     pflug: alle so viele Züge kommt er; knapp: Faktor auf die Zeit; splitt: Vorrat; neu: was davor erklärt wird */
  const TUEREN = [
    { name: 'Eisregen', text: 'Das Christkind liegt mit Gips im Bett. Ihr seid die Vertretung, und draußen ist alles spiegelglatt.', packerl: 2, splitt: 0, knapp: 1.5, neu: ['rutschen', 'schubsen'] },
    { name: 'Splitt muss mit', text: 'Der Bauhof hat drei Schaufeln Splitt spendiert. Mehr war im Budget nicht drin.', packerl: 3, knapp: 1.3, neu: ['splitt'] },
    { name: 'Nasen am Fenster', text: 'Die Kinder sollen im Zimmer warten. Tun sie natürlich nicht.', packerl: 3, kind: 4, knapp: 1.25, neu: ['kind'] },
    { name: 'Omas Glaskugeln', text: 'Mundgeblasen, seit 1954 in der Familie. Bis heute.', packerl: 3, glas: 1, kind: 5, knapp: 1.2, neu: ['glas'] },
    { name: 'Volle Gasse', text: 'Vier Packerl und kein einziges davon bleibt stehen, wo man es hinstellt.', packerl: 4, kind: 5, knapp: 1.15 },
    { name: 'Doppelt bestellt', text: 'Eine Familie hat gleich zwei Wunschzettel geschrieben. Zur Sicherheit.', packerl: 4, haus: 3, kind: 4, glas: 1, knapp: 1.1 },
    { name: 'Onkel Ferdl', text: 'Er war nur kurz beim Punschstand. Seit Mittag.', packerl: 3, onkel: 1, kind: 6, knapp: 1.15, neu: ['onkel'] },
    { name: 'Das Klavier', text: 'Wer schenkt einem Fünfjährigen ein Klavier? Die Nachbarn fragen sich das auch bald.', packerl: 3, schwer: 1, kind: 5, knapp: 1.15, neu: ['schwer'] },
    { name: 'Neugierige Zwillinge', text: 'Eine schaut links, einer schaut rechts, und beide petzen.', packerl: 4, kind: 2, knapp: 1.1 },
    { name: 'Ladenschluss', text: 'Um 14 Uhr sperrt alles zu. Um 13:58 fällt Papa etwas ein.', packerl: 4, onkel: 1, glas: 1, kind: 5, knapp: 1.25 },
    { name: 'Winterdienst', text: 'Einmal im Jahr kommt der Schneepflug pünktlich. Heute.', packerl: 3, pflug: 5, kind: 6, knapp: 1.1, neu: ['pflug'] },
    { name: 'Halbzeitkekse', text: 'Das halbe Dorf ist geschafft. Jetzt nur nicht auf die Vanillekipferl setzen.', packerl: 5, kind: 4, glas: 1, knapp: 1.05 },
    { name: 'Noch ein Haferl', text: 'Ferdl hat den Heimweg gefunden. Leider nicht seinen.', packerl: 4, onkel: 1, pflug: 6, kind: 5, knapp: 1.05 },
    { name: 'Packerl mit Puls', text: 'Dieses Geschenk wedelt. Bitte nicht schütteln.', packerl: 3, welpe: 1, kind: 5, knapp: 1.1, neu: ['welpe'] },
    { name: 'Porzellanhochzeit', text: 'Zwanzig Jahre verheiratet und noch immer kein Geschirrspüler.', packerl: 4, glas: 3, kind: 5, knapp: 1.05 },
    { name: 'Stau in der Siedlung', text: 'Alle wollen gleichzeitig heim, und niemand hat Winterreifen.', packerl: 5, pflug: 5, onkel: 1, knapp: 1.22 },
    { name: 'Wurf Welpen', text: 'Eigentlich war nur einer bestellt.', packerl: 4, welpe: 2, kind: 5, knapp: 1.05 },
    { name: 'Schwertransport', text: 'Hantelbank und Gusseisenpfanne. Die Liebe ist noch frisch.', packerl: 4, schwer: 2, pflug: 5, kind: 5, knapp: 1.05 },
    { name: 'Falscher Tag', text: 'Der Krampus war am fünften Dezember krank und holt jetzt nach.', packerl: 3, krampus: 1, knapp: 1.1, neu: ['krampus'] },
    { name: 'Betriebsfeier', text: 'Ferdl hat seinen Bruder mitgebracht. Der hat auch Durst.', packerl: 4, onkel: 2, glas: 1, kind: 5, knapp: 1.1 },
    { name: 'Kein Empfang', text: 'Die halbe Verwandtschaft kommt. Die andere Hälfte steht im Graben.', packerl: 5, kind: 3, schwer: 1, pflug: 5, knapp: 1 },
    { name: 'Wer hat das Klebeband?', text: 'Alles ist da, nur nichts ist eingepackt. Also fast nichts.', packerl: 5, glas: 2, welpe: 1, kind: 4, knapp: 1.12 },
    { name: 'Letzte Generalprobe', text: 'Morgen gilt es. Heute kommt trotzdem alles zusammen.', packerl: 4, krampus: 1, onkel: 1, kind: 5, knapp: 1 },
    { name: 'Heiligabend', text: 'Das ganze Dorf wartet auf das Glöckerl. Und auf euch.', packerl: 5, glas: 1, schwer: 1, welpe: 1, onkel: 1, pflug: 6, kind: 4, knapp: 1.05 },
  ];

  /* ---------- Hilfen ---------- */
  const zufall = (S) => { S.saat = (Math.imul(S.saat, 1664525) + 1013904223) >>> 0; return (S.saat >>> 4) / 268435456; };
  const wahl = (S, l) => l[Math.floor(zufall(S) * l.length)];
  const nachbar = (c, r) => (r === 0 ? (c >= B ? c - B : -1) : r === 1 ? (c % B < B - 1 ? c + 1 : -1) : r === 2 ? (c < FELDER - B ? c + B : -1) : c % B ? c - 1 : -1);
  const kehrt = (r) => (r + 2) % 4, RI = [0, 1, 2, 3], kopie = (S) => JSON.parse(JSON.stringify(S));
  const hausAuf = (S, c) => S.haus.findIndex((h) => h.c === c), fest = (S, c) => c < 0 || !!S.deko[c] || hausAuf(S, c) >= 0;
  const wesen = (S, k) => (k[0] === 'f' ? S.leute[+k.slice(1)] : k[0] === 'p' ? S.packs[+k.slice(1)] : k[0] === 'o' ? S.onkel[+k.slice(1)] : S.krampus);
  /** Wer auf dem Feld steht, sonst null */
  function wer(S, c) {
    let i = S.leute.findIndex((f) => f.c === c); if (i >= 0) return 'f' + i;
    i = S.packs.findIndex((p) => p.wo === 'eis' && p.c === c); if (i >= 0) return 'p' + i;
    i = S.onkel.findIndex((o) => o.c === c); if (i >= 0) return 'o' + i;
    return S.krampus && S.krampus.c === c ? 'k' : null;
  }
  const frei = (S, c) => c >= 0 && !fest(S, c) && !wer(S, c);
  /** Das Feld mit der Fußmatte von Haus h */
  const matte = (S, h) => nachbar(S.haus[h].c, S.haus[h].seite);

  /* ---------- Rutschen ---------- */
  const brenne = (S, was) => { S.zeit = Math.max(0, S.zeit - STRAFE[was]); S.pannen++; };
  /** Kommt k in Richtung r überhaupt vom Fleck? */
  function beweglich(S, k, r) {
    const n = nachbar(wesen(S, k).c, r); if (fest(S, n)) return false; const w = wer(S, n); return !w || (w[0] === 'p' && k !== 'k' && beweglich(S, w, r)) || ((w[0] === 'o' || w === 'k') && k[0] === 'f' && beweglich(S, w, r));
  }
  /** Liegt Packerl p auf seiner Fußmatte? Dann holt es sich die Familie. */
  function daheim(S, p, E) {
    const P = S.packs[p], h = P.haus; if (P.wo !== 'eis' || P.c !== matte(S, h)) return false; P.wo = 'da'; P.c = -1; S.geliefert++; const fertig = !S.packs.some((q) => q.haus === h && q.wo !== 'da');
    if (fertig) S.kinder = S.kinder.filter((q) => q.haus !== h); if (S.geliefert === S.packs.length) S.ende = 'geschafft'; E.push({ t: 'da', p, haus: h, fertig }); return true;
  }
  /** k rutscht, bis etwas im Weg ist, und gibt den Schwung weiter. E sammelt, was der Reihe nach passiert. */
  function rutsch(S, k, r, E, weit = 99) {
    const w = wesen(S, k), pack = k[0] === 'p', weg = [], ereignis = { t: 'weg', k, r, weg, ende: 'weich' }; if (pack && w.art === 'schwer') weit = Math.min(weit, 2); E.push(ereignis);
    for (;;) {
      const n = nachbar(w.c, r); if (weg.length >= weit) break;
      if (fest(S, n)) {
        if (weg.length) { ereignis.ende = 'hart'; if (pack && w.art === 'glas') { brenne(S, 'bruch'); w.sprung = (w.sprung || 0) + 1; E.push({ t: 'bruch', p: +k.slice(1) }); } }
        break;
      }
      const a = wer(S, n); if (a) { stoss(S, k, a, r, E); break; }
      w.c = n; weg.push(n); if (pack && daheim(S, +k.slice(1), E)) { ereignis.ende = 'tuer'; return; } if (S.splitt.includes(n)) break;
    }
  }
  /** k prallt auf a */
  function stoss(S, k, a, r, E) {
    if (a[0] === 'p') {
      if (beweglich(S, a, r)) return rutsch(S, a, r, E);
      if (k[0] === 'f') { const f = wesen(S, k), p = wesen(S, a), c = f.c; f.c = p.c; p.c = c; E.push({ t: 'tausch', k, p: a, a: f.c, b: c }); daheim(S, +a.slice(1), E); } // drüberpurzeln
      return;
    }
    if (k[0] !== 'f') return;
    if (a === 'k') {
      const K = S.krampus; K.ruhe = 3; const p = K.korb, alt = K.c; K.korb = -1; E.push({ t: 'autsch', k: a }); if (beweglich(S, a, r)) rutsch(S, a, r, E);
      if (p >= 0) { S.packs[p].wo = 'eis'; S.packs[p].c = -1; S.packs[p].c = naheFrei(S, alt); E.push({ t: 'fallen', p, c: S.packs[p].c }); daheim(S, p, E); }
    } else if (a[0] === 'o') { E.push({ t: 'autsch', k: a }); if (beweglich(S, a, r)) { rutsch(S, a, r, E); S.onkel[+a.slice(1)].r = onkelWeg(S, +a.slice(1)); } }
  }
  const naheFrei = (S, c) => { const q = [c], g = new Set(q); while (q.length) { const x = q.shift(); if (frei(S, x)) return x; RI.forEach((r) => { const n = nachbar(x, r); if (n >= 0 && !g.has(n) && !fest(S, n)) { g.add(n); q.push(n); } }); } return c; };

  /** Ein Handgriff: mit Schwung rutschen oder (klein) vorsichtig ein Feld weit, dabei schiebt man ein Packerl sanft vor sich her. Gibt die Ereignisse zurück oder null, wenn sich nichts tut. */
  function zieh(S, r, klein = false) {
    if (S.ende || S.rest < 1) return null; const k = 'f' + S.dran, n = nachbar(S.leute[S.dran].c, r); if (fest(S, n)) return null; const a = wer(S, n); if (a && a[0] === 'f') { if (!klein) return null; const F = wesen(S, a), ich = S.leute[S.dran]; [F.c, ich.c] = [ich.c, F.c]; S.rest--; return [{ t: 'platz', k, p: a, a: ich.c, b: F.c }]; } if (a && a[0] === 'o' && !beweglich(S, a, r)) return null;
    if (klein && a && a[0] === 'p' && !fest(S, nachbar(n, r))) {
      const m = nachbar(n, r), p = +a.slice(1); if (!wer(S, m)) { S.packs[p].c = m; S.leute[S.dran].c = n; S.rest--; const E = [{ t: 'schieb', k, p: a, a: n, b: m }]; daheim(S, p, E); return E; }
    }
    const E = []; rutsch(S, k, r, E, klein ? 1 : 99); if (klein && !a && E[0].weg.length !== 1) return null; S.rest--; return E;
  }
  /** Splitt streuen: kostet keinen Handgriff, nur Vorrat */
  function streu(S, c) { if (S.ende || S.vorrat < 1 || !frei(S, c) || S.splitt.includes(c)) return null; S.vorrat--; S.splitt.push(c); return [{ t: 'splitt', c }]; }
  /** Alles, was die Person am Zug gerade tun kann: je Richtung die Lage nach dem Rutschen */
  function vorschau(S) {
    const l = []; RI.forEach((r) => { const T = kopie(S), E = zieh(T, r), n = nachbar(S.leute[S.dran].c, r), K = kopie(S), e = zieh(K, r, true), gleich = E && e && JSON.stringify([K.leute, K.packs, K.onkel, K.krampus]) === JSON.stringify([T.leute, T.packs, T.onkel, T.krampus]);
      if (E || e) l.push({ r, E, ziel: T.leute[S.dran].c, schritt: e && !gleich ? n : -1 }); }); return l;
  }

  /* ---------- Was nach jedem Zug passiert ---------- */
  /** Felder, die ein Kind sieht, bis etwas im Weg steht. Trifft der Blick ein Engerl, steht es in wen. */
  function blick(S, q) { const f = []; let c = S.haus[q.haus].c; for (;;) { c = nachbar(c, q.r); if (fest(S, c)) return { felder: f, wen: -1 }; const w = wer(S, c); if (w) return { felder: f.concat(c), wen: w[0] === 'f' ? +w.slice(1) : -1 }; f.push(c); } }
  const gangbar = (S, c) => RI.filter((r) => frei(S, nachbar(c, r)));
  function onkelWeg(S, i) { const c = S.onkel[i].c, l = RI.filter((r) => beweglich(S, 'o' + i, r) || (frei(S, nachbar(c, r)))); return l.length ? wahl(S, l) : -1; }
  const welpeWeg = (S, p) => { const l = gangbar(S, p.c); return l.length ? wahl(S, l) : -1; };
  /** Nächster Schritt des Krampus: zum nächsten Packerl oder, mit vollem Korb, weg von den Engerln */
  function krampusZiel(S) {
    const K = S.krampus; if (K.ruhe > 0) return null; const flut = (start) => { const d = {}; const q = start.slice(); q.forEach((c) => { d[c] = 0; }); while (q.length) { const c = q.shift(); RI.forEach((r) => { const n = nachbar(c, r); if (n >= 0 && d[n] === undefined && !fest(S, n) && (!wer(S, n) || n === K.c)) { d[n] = d[c] + 1; q.push(n); } }); } return d; };
    if (K.korb >= 0) { const d = flut(S.leute.map((f) => f.c)), l = gangbar(S, K.c).map((r) => nachbar(K.c, r)).concat(K.c); return { art: 'geh', c: l.sort((a, b) => (d[b] || 0) - (d[a] || 0))[0] }; }
    const nah = RI.map((r) => wer(S, nachbar(K.c, r))).find((w) => w && w[0] === 'p'); if (nah) return { art: 'nimm', p: +nah.slice(1) };
    const d = flut(S.packs.filter((p) => p.wo === 'eis').map((p) => p.c)), l = gangbar(S, K.c).map((r) => nachbar(K.c, r)).filter((c) => d[c] !== undefined).sort((a, b) => d[a] - d[b]); return l.length ? { art: 'geh', c: l[0] } : null;
  }
  function neuesKind(S) {
    const l = []; S.haus.forEach((h, i) => { if (!S.packs.some((p) => p.haus === i && p.wo !== 'da')) return; [1, 2, 3].forEach((r) => { if (S.kinder.some((q) => q.haus === i)) return; const b = blick(S, { haus: i, r }); let n = 0, c = h.c; while (!fest(S, c = nachbar(c, r))) n++; if (n >= 2) l.push({ haus: i, r, w: 1 + n * 0.4 + (b.wen >= 0 ? 4 : 0) }); }); });
    if (!l.length) return null; let z = zufall(S) * l.reduce((a, q) => a + q.w, 0); const q = l.find((x) => (z -= x.w) <= 0) || l[0]; const k = { haus: q.haus, r: q.r, in: S.leute.length }; S.kinder.push(k); return k;
  }
  /** Zug beenden. Gibt die Ereignisse der Reihe nach zurück. */
  function fertig(S) {
    const E = [], T = S.regel; if (S.ende) return E;
    /* 1. Wer jetzt in einem Blick steht, wird gesehen */
    S.kinder.slice().forEach((q) => { q.in--; if (q.in > 0) return; const b = blick(S, q); if (b.wen >= 0) brenne(S, 'gesehen'); E.push({ t: 'blick', haus: q.haus, r: q.r, felder: b.felder, wen: b.wen }); S.kinder.splice(S.kinder.indexOf(q), 1); });
    /* 2. Welpen hüpfen, Onkel rutschen, Krampus stapft */
    S.packs.forEach((p) => { if (p.art !== 'welpe' || p.wo !== 'eis') return; const n = p.r >= 0 ? nachbar(p.c, p.r) : -1; if (frei(S, n)) { p.c = n; E.push({ t: 'hopp', k: 'p' + p.i, c: n }); daheim(S, p.i, E); } });
    S.onkel.forEach((o, i) => { if (o.r >= 0 && !S.ende) { const e = []; rutsch(S, 'o' + i, o.r, e); if (e.length > 1 || e[0].weg.length) E.push(...e); } });
    if (S.krampus && !S.ende) { const K = S.krampus; if (K.ruhe > 0) K.ruhe--; else for (let i = 0; i < 2; i++) { const z = krampusZiel(S); if (!z) break; if (z.art === 'nimm') { K.korb = z.p; S.packs[z.p].wo = 'korb'; S.packs[z.p].c = -1; E.push({ t: 'geklaut', p: z.p }); break; } if (z.c === K.c) break; K.c = z.c; E.push({ t: 'stapf', k: 'k', c: z.c }); if (K.korb >= 0) break; } }
    /* 3. Schneepflug */
    if (S.pflug && !S.ende && --S.pflug.in <= 0) {
      const P = S.pflug, z = P.reihe * B, r = P.von === 3 ? 1 : 3, l = []; for (let x = 0; x < B; x++) { const w = wer(S, z + x); if (w) l.push(w); } const mit = {}, voll = r === 1 ? l.reverse() : l; voll.forEach((k, i) => { mit[k] = z + (r === 1 ? B - 1 - i : i); }); const ab = {}; voll.forEach((k) => { ab[k] = wesen(S, k).c; wesen(S, k).c = mit[k]; });
      S.splitt = S.splitt.filter((c) => Math.floor(c / B) !== P.reihe); E.push({ t: 'pflug', reihe: P.reihe, r, mit }); voll.forEach((k) => { if (k[0] !== 'p') return; const p = S.packs[+k.slice(1)], m = matte(S, p.haus); if ((m - ab[k]) * (m - mit[k]) <= 0) { p.c = m; daheim(S, p.i, E); } }); P.von = kehrt(P.von); P.in = T.pflug;
    }
    if (S.ende) return E;
    /* 4. Der Sternspritzer brennt, die Nächsten sind dran */
    S.zeit = Math.max(0, S.zeit - 1); S.zug++; if (S.zeit <= 0) { S.ende = 'aus'; return E; }
    if (T.kind && (S.zug % T.kind === 0 || (!S.kinder.length && S.zug % T.kind === Math.floor(T.kind / 2) && S.leute.length > 3)) && S.kinder.length < 3 && S.zeit > S.leute.length) { const q = neuesKind(S); if (q) E.push({ t: 'nase', haus: q.haus, r: q.r }); }
    ansagen(S); S.dran = (S.dran + 1) % S.leute.length; S.rest = GRIFFE; return E;
  }
  function ansagen(S) { S.onkel.forEach((o, i) => { o.r = onkelWeg(S, i); }); S.packs.forEach((p) => { if (p.art === 'welpe' && p.wo === 'eis') p.r = welpeWeg(S, p); }); }

  /* ---------- Wie weit ist es noch? Für die Zeit und das Computerteam ---------- */
  /** Kleinste Zahl an Schubsern, bis Packerl i daheim ist, von allen Feldern aus. mit: auch die, die herumstehen, halten auf */
  function schuebe(S, i, mit = false) {
    const P = S.packs[i], ziel = matte(S, P.haus), steht = mit ? new Set(S.leute.map((f) => f.c).concat(S.packs.filter((p) => p.i !== i && p.wo === 'eis').map((p) => p.c), S.onkel.map((o) => o.c), S.krampus ? [S.krampus.c] : [])) : new Set();
    const zu = new Array(FELDER), splitt = new Set(S.splitt); for (let c = 0; c < FELDER; c++) zu[c] = fest(S, c); const nach = []; let schicht = []; const d = new Array(FELDER).fill(-1);
    for (let c = 0; c < FELDER; c++) {
      nach[c] = []; if (zu[c]) continue; RI.forEach((r) => {
        const h = nachbar(c, kehrt(r)), v = nachbar(c, r); if (h < 0 || zu[h]) return; if (v >= 0 && !zu[v] && !steht.has(v)) { if (v === ziel) { d[c] = 1; return; } nach[c].push(v); } let x = c, n = 0; const max = P.art === 'schwer' ? 2 : 99;
        for (;;) { const y = nachbar(x, r); if (n >= max || y < 0 || zu[y] || steht.has(y)) break; x = y; n++; if (x === ziel) { d[c] = 1; return; } if (splitt.has(x)) break; }
        if (!n && h === ziel) d[c] = 1; else nach[c].push(n ? x : h);
      });
    }
    for (let c = 0; c < FELDER; c++) if (d[c] === 1) schicht.push(c); let k = 1; const her = Array.from({ length: FELDER }, () => []); nach.forEach((l, c) => l.forEach((z) => her[z].push(c)));
    while (schicht.length) { k++; const neu = []; schicht.forEach((z) => her[z].forEach((c) => { if (d[c] < 0) { d[c] = k; neu.push(c); } })); schicht = neu; } return d;
  }

  /* ---------- Ein Dorf bauen ---------- */
  const DEKO = ['tanne', 'schneemann', 'tanne', 'brunnen', 'tanne', 'krippe'];
  function dorf(S, haeuser, deko, reihe, stand) {
    for (let versuch = 0; versuch < 2000; versuch++) {
      S.haus = []; S.deko = {}; const tabu = new Set(); let gut = true;
      const strasse = (c) => reihe >= 0 && Math.floor(c / B) === reihe, abst = (a, b) => Math.max(Math.abs((a % B) - (b % B)), Math.abs(Math.floor(a / B) - Math.floor(b / B)));
      for (let i = 0; i < haeuser && gut; i++) {
        let ok = false; for (let v = 0; v < 60 && !ok; v++) {
          const c = Math.floor(zufall(S) * FELDER), seite = wahl(S, [2, 2, 1, 3]); if (strasse(c) || tabu.has(c) || S.haus.some((h) => abst(h.c, c) < 2)) continue;
          const bahn = []; let x = c; while ((x = nachbar(x, seite)) >= 0 && hausAuf(S, x) < 0) bahn.push(x); if (bahn.length < 3) continue; S.haus.push({ c, seite, bild: i }); bahn.slice(0, 3).forEach((b) => tabu.add(b)); ok = true;
        } gut = ok;
      }
      if (!gut) continue; const arten = DEKO.slice(0, deko); if (stand) arten.push('stand');
      arten.forEach((a) => { for (let v = 0; v < 40; v++) { const c = Math.floor(zufall(S) * FELDER); if (strasse(c) || tabu.has(c) || S.deko[c] || hausAuf(S, c) >= 0) continue; S.deko[c] = a; break; } });
      /* alles zusammenhängend, keine Sackgassen mit nur einem Ausgang */
      const offen = []; for (let c = 0; c < FELDER; c++) if (!fest(S, c)) offen.push(c); const g = new Set([offen[0]]), q = [offen[0]]; while (q.length) { const c = q.shift(); RI.forEach((r) => { const n = nachbar(c, r); if (!fest(S, n) && !g.has(n)) { g.add(n); q.push(n); } }); }
      if (g.size !== offen.length || offen.some((c) => RI.filter((r) => !fest(S, nachbar(c, r))).length < 2)) continue;
      /* von jedem Feld muss jedes Packerl heimkommen, auch ein schweres */
      const heim = (art) => S.haus.every((_, h) => { const d = schuebe({ ...S, packs: [{ i: 0, haus: h, art }] }, 0); return offen.every((c) => c === matte(S, h) || d[c] > 0); });
      if (heim('normal') && heim('schwer')) return offen;
    }
    throw new Error('Kein Dorf gefunden');
  }

  /** Neues Spiel. opt: leute (Menschen), stufe, saat (für die Plätze), dorfSaat, regel (statt eines Türchens), zeit (Zugabe) */
  function neu(nr, opt = {}) {
    const T = opt.regel || TUEREN[nr - 1], n = Math.max(2, opt.leute || 2), packs = Math.min(7, T.packerl + mehr(n)), haeuser = Math.min(T.haus || 6, packs, 6), P = { saat: (opt.dorfSaat || nr * 7919 + 13) >>> 0 };
    const S = { nr, menschen: opt.leute || 2, stufe: opt.stufe || 'normal', regel: T, saat: P.saat, zug: 0, dran: 0, rest: GRIFFE, geliefert: 0, pannen: 0, ende: null, splitt: [], vorrat: T.splitt === undefined ? 3 : T.splitt, kinder: [], onkel: [], krampus: null, pflug: null, leute: [], packs: [] };
    const reihe = T.pflug ? 3 + Math.floor(zufall(S) * 3) : -1, offen = dorf(S, haeuser, packs > 5 ? 4 : 5 + (packs < 4 ? 1 : 0), reihe, !!T.onkel); S.saat = (opt.saat === undefined ? Math.floor(Math.random() * 4294967296) : opt.saat * 2654435761 + 7) >>> 0;
    const arten = []; ['glas', 'schwer', 'welpe'].forEach((a) => { for (let i = 0; i < (T[a] || 0); i++) arten.push(a); });
    for (let i = 0; i < packs; i++) S.packs.push({ i, haus: i % haeuser, art: arten[i] || 'normal', wo: 'eis', c: -1 });
    /* welche Familie das Besondere bekommt, wird gemischt */
    for (let i = packs - 1; i > 0; i--) { const j = Math.floor(zufall(S) * (i + 1)); [S.packs[i].art, S.packs[j].art] = [S.packs[j].art, S.packs[i].art]; }
    const summe = S.packs.reduce((a, p) => { const d = schuebe(S, p.i), l = offen.filter((c) => frei(S, c) && !tuerfrei(S, c) && d[c] >= (nr < 3 ? 1 : 2) && d[c] <= (nr < 3 ? 2 : 3)), c = l.length ? wahl(S, l) : wahl(S, offen.filter((x) => frei(S, x) && !tuerfrei(S, x) && d[x] > 0)); p.c = c; return a + d[c]; }, 0);
    const setz = () => wahl(S, offen.filter((c) => frei(S, c) && !tuerfrei(S, c))); for (let i = 0; i < n; i++) S.leute.push({ c: setz() });
    for (let i = 0; i < (T.onkel || 0); i++) S.onkel.push({ c: setz(), r: -1 }); if (T.krampus) S.krampus = { c: setz(), korb: -1, ruhe: 2 }; if (T.pflug) S.pflug = { reihe, von: wahl(S, [1, 3]), in: Math.min(T.pflug, 4) };
    const z = ZEIT.sockel + packs * ZEIT.packerl + summe * ZEIT.schub + (T.onkel || 0) * ZEIT.onkel + (T.krampus ? ZEIT.krampus : 0) + (T.welpe || 0) * ZEIT.welpe + (T.schwer || 0) * ZEIT.schwer + (T.kind ? ZEIT.kind : 0);
    S.zeit = S.zeitMax = Math.max(4, Math.round(z * T.knapp * GRUPPE[n] * STUFEN[S.stufe].zeit)) + (opt.zeit || 0); ansagen(S); return S;
  }
  const tuerfrei = (S, c) => S.haus.some((_, h) => matte(S, h) === c);
  /** Nachlieferung: Dorf nach Dorf, immer voller */
  function nachlieferung(nr, saat) {
    const Q = { saat: (saat + nr * 7717) >>> 0 }, T = { name: `Dorf ${nr}`, text: '', packerl: Math.min(5, 2 + Math.ceil(nr / 2)), knapp: Math.max(0.6, 1.1 - nr * 0.05), kind: Math.max(3, 6 - Math.floor(nr / 3)) }; zufall(Q); const l = ['glas', 'schwer', 'welpe', 'onkel', 'pflug', 'krampus'];
    for (let i = 0; i < Math.min(4, Math.floor(nr / 2) + (nr > 1 ? 1 : 0)); i++) { const a = l.splice(Math.floor(zufall(Q) * l.length), 1)[0]; T[a] = a === 'pflug' ? 5 : 1; } return T;
  }
  const sterne = (S) => (S.ende !== 'geschafft' ? 0 : S.zeit / S.zeitMax >= 0.45 ? 3 : S.zeit / S.zeitMax >= 0.22 ? 2 : 1);

  const R = { B, H, FELDER, GRIFFE, STRAFE, STUFEN, TUEREN, RI, nachbar, kehrt, kopie, fest, frei, wer, wesen, matte, hausAuf, beweglich, zieh, streu, vorschau, blick, krampusZiel, fertig, schuebe, neu, nachlieferung, sterne };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
