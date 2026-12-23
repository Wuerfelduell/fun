/* Schieflage: alle Regeln ohne Oberfläche. Läuft im Browser (window.Regeln) und in Node.
   Das Boot fährt nach rechts. Räume 0 bis 4: Heck, Maschine, Zentrale, Kombüse, Bug. Tiefe 0 ist die Oberfläche, 6 ganz unten. */
(function (ziel) {
  /* ---------- Zahlen zum Drehen ---------- */
  const HAND = 3, TIEFEN = 7, TIEFSEE = 5, VOLL = 10, LUFTBLASE = 4, REICHWEITE = 5;
  /** Alle wie viele Züge es knackt, nach Zahl der Figuren (Index). Mehr Leute decken mehr Räume ab. */
  const TAKT = [0, 0, 4, 4, 3, 3, 3];
  const STUFEN = {
    leicht: { name: 'Badewanne', text: 'Mehr Luft, und das Boot hält besser zusammen.', luft: 4, takt: 1, voll: 2 },
    normal: { name: 'Nordsee', text: 'So, wie es sich gehört.', luft: 0, takt: 0, voll: 0 },
    schwer: { name: 'Kap Hoorn', text: 'Weniger Luft, und es knackt dauernd.', luft: -2, takt: -1, voll: -2 },
  };
  const RAEUME = [
    { id: 'heck', name: 'Heck', im: 'im Heck', geraet: 'Pumpe' }, { id: 'maschine', name: 'Maschine', im: 'in der Maschine', geraet: 'Bremse' },
    { id: 'zentrale', name: 'Zentrale', im: 'in der Zentrale', geraet: 'Pressluft' }, { id: 'kombuese', name: 'Kombüse', im: 'in der Kombüse', geraet: 'Suppe' },
    { id: 'bug', name: 'Bug', im: 'im Bug', geraet: 'Gurkenkanone' },
  ];
  const CREW = [
    { id: 'walross', name: 'Wumms', art: 'Walross', gewicht: 2, kurz: 'wiegt doppelt', text: 'Wiegt doppelt. Wo Wumms hingeht, geht das Boot hin.' },
    { id: 'krake', name: 'Tinti', art: 'Krake', kurz: 'flickt nebenan mit', text: 'Flickt auch Löcher im Raum nebenan.' },
    { id: 'pinguin', name: 'Flutsch', art: 'Pinguin', kurz: 'rutscht bergab gratis', text: 'Rutscht bergab, so weit das Boot reicht. Kostet nichts.' },
    { id: 'krabbe', name: 'Zwicki', art: 'Krabbe', kurz: 'zwickt Risse zu', text: 'Jeder Raum, den Zwicki betritt, hat danach keinen Riss mehr.' },
    { id: 'otter', name: 'Schlürf', art: 'Otter', kurz: 'trinkt Wasser doppelt weg', text: 'Trinkt zwei Wasser auf einmal weg. Andere schöpfen nur eines.' },
    { id: 'moewe', name: 'Kreisch', art: 'Möwe', kurz: 'scheucht andere', text: 'Scheucht jemand anderen einen Raum weiter.' },
  ];
  /** Wo die Crew beim Ablegen steht, damit das Boot gerade liegt. */
  const START = { 2: [1, 3], 3: [2, 1, 3], 4: [1, 3, 0, 4], 5: [2, 1, 3, 0, 4], 6: [2, 1, 3, 0, 4, 2] };

  /* ---------- Fahrten ----------
     L Länge, luft Reserve über die Länge hinaus, weit freie Reihen um den Weg, min/max Tiefe des Wegs, decke 'eis' oder 'fels',
     dinge wie viele wovon, kisten Räume mit rollendem Klavier, saat legt die Karte fest. */
  const FAHRTEN = [
    { id: 'hafen', name: 'Hafenbecken', text: 'Probefahrt. Das Ruder ist leider beim Pfandleiher.', L: 13, luft: 6, weit: [2, 3], min: 1, max: 4, dinge: { perle: 3, luft: 1 }, takt: 3, voll: 2, saat: 11 },
    { id: 'quallen', name: 'Quallenbucht', text: 'Wunderschön und furchtbar kribbelig.', L: 15, luft: 5, weit: [1, 3], min: 1, max: 4, dinge: { perle: 3, qualle: 7, luft: 1 }, takt: 1, neu: 'qualle', saat: 23 },
    { id: 'minen', name: 'Minengürtel', text: 'Günstig vom Flohmarkt, aber alle noch gut.', L: 16, luft: 4, weit: [1, 3], min: 1, max: 4, dinge: { perle: 3, mine: 8, fass: 1, luft: 1 }, neu: 'mine', saat: 35 },
    { id: 'klavier', name: 'Klaviertransport', text: 'Frau Admiral möchte es heute noch haben.', L: 16, luft: 4, weit: [1, 3], min: 1, max: 4, dinge: { perle: 3, mine: 4, qualle: 2, luft: 1 }, kisten: [2], neu: 'klavier', saat: 47 },
    { id: 'tang', name: 'Tangwald', text: 'Wickelt sich gern um Schrauben.', L: 17, luft: 5, weit: [1, 3], min: 1, max: 4, dinge: { perle: 3, tang: 9, mine: 3, luft: 1, fass: 1 }, neu: 'tang', saat: 59 },
    { id: 'eis', name: 'Unterm Eis', text: 'Auftauchen fällt heute aus.', L: 18, luft: 4, weit: [1, 3], min: 1, max: 4, decke: 'eis', dinge: { perle: 3, mine: 3, qualle: 2, luft: 2, fass: 1 }, neu: 'eis', saat: 61 },
    { id: 'wale', name: 'Walkindergarten', text: 'Sie wollen nur spielen. Mit dem Boot.', L: 18, luft: 4, weit: [2, 3], min: 1, max: 4, dinge: { perle: 3, wal: 4, mine: 3, luft: 1, fass: 1 }, neu: 'wal', saat: 73 },
    { id: 'strom', name: 'Strudelstraße', text: 'Oben, unten, wer weiß das schon so genau.', L: 19, luft: 4, weit: [1, 3], min: 1, max: 4, dinge: { perle: 3, strom: 9, mine: 5, luft: 1, fass: 1 }, neu: 'strom', saat: 83 },
    { id: 'graben', name: 'Tiefseegraben', text: 'Ganz unten drückt es auf die Nieten.', L: 20, luft: 4, weit: [1, 2], min: 2, max: 6, dinge: { perle: 3, mine: 6, qualle: 3, luft: 2, fass: 2 }, neu: 'tief', saat: 97 },
    { id: 'atlantis', name: 'Atlantis', text: 'Alles auf einmal, und das Klavier ist auch wieder dabei.', L: 22, luft: 5, weit: [1, 2], min: 1, max: 5, decke: 'fels', dinge: { perle: 3, mine: 6, wal: 2, tang: 3, strom: 3, qualle: 2, luft: 2, fass: 2 }, kisten: [2], saat: 101 },
  ];
  /** Was die Werft auf der großen Fahrt einbaut. */
  const UMBAUTEN = {
    pumpe: { name: 'Dickerer Pumpenschlauch', text: 'Die Pumpe schafft zwei Wasser mehr.' }, rumpf: { name: 'Zweiter Eimer Teer', text: 'Das Boot hält zwei Wasser mehr aus.' },
    tank: { name: 'Größere Luftflasche', text: 'Zweimal Pressluft mehr auf jeder Etappe.' }, gurken: { name: 'Noch ein Gurkenfass', text: 'Zwei Gurken mehr auf jeder Etappe.' },
    luft: { name: 'Fenster zum Kippen', text: 'Zwei Züge mehr Luft auf jeder Etappe.' }, suppe: { name: 'Schärferes Rezept', text: 'Suppe bringt zwei Handgriffe statt einem.' },
  };

  const zufall = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), 
    /** Kopie zum Ausprobieren. Grund und Decke ändern sich nie und werden geteilt. */
    klon = (S) => ({ ...S, fig: S.fig.map((f) => ({ ...f })), wasser: S.wasser.slice(), lecks: S.lecks.slice(), risse: S.risse.slice(), kisten: S.kisten.slice(), K: { ...S.K, dinge: S.K.dinge.map((d) => (d.w === 'wal' ? { ...d } : d)) } });

  /** Würfelt eine Karte. Zuerst entsteht ein fahrbarer Weg, dann Grund und Decke darum herum, dann der Rest daneben. */
  function karte(o) {
    const r = zufall(o.saat), zahl = (a, b) => a + Math.floor(r() * (b - a + 1)), weg = [2], L = o.L; let s = 0;
    for (let x = 1; x <= L; x++) {
      const w = [s - 1, s, s + 1].filter((n) => Math.abs(n) <= (r() < 0.25 ? 2 : 1)), gut = w.filter((n) => { const y = weg[x - 1] + n; return y >= o.min && y <= o.max; });
      s = gut.length ? gut[zahl(0, gut.length - 1)] : weg[x - 1] < o.min ? 1 : weg[x - 1] > o.max ? -1 : 0; if (!gut.length && weg[x - 1] + s < 0) s = 0; weg.push(klemm(weg[x - 1] + s, 1, 6));
    }
    const boden = [], decke = [];
    for (let x = 0; x <= L; x++) { const u = Math.max(weg[x], weg[Math.min(L, x + 1)] - 1); boden.push(x < 2 ? 5 : klemm(u + 1 + zahl(...o.weit) - 1, weg[x] + 1, 7)); const d = weg[x] - zahl(...o.weit) + (o.decke === 'eis' ? 1 : 0); decke.push(!o.decke || (o.decke === 'fels' && x < 3) ? 0 : klemm(d, o.decke === 'eis' ? 1 : 0, Math.min(3, weg[x]))); }
    const dinge = [], frei = (x, y) => y >= decke[x] && y < boden[x] && !dinge.some((d) => d.x === x && d.y === y);
    let nr = 0; const setz = (w, x, y, mehr) => dinge.push({ w, x, y, nr: nr++, ...mehr });
    /* Perlen gleichmäßig über die Strecke, höchstens eine Reihe neben dem Weg */
    for (let i = 0; i < (o.dinge.perle || 0); i++) { const x = klemm(Math.round((i + 0.65) * (L - 1) / o.dinge.perle) + zahl(-1, 0), 2, L - 1), y = [weg[x] + zahl(-1, 1), weg[x]].find((k) => frei(x, k) && k > 0) ?? weg[x]; setz('perle', x, y); }
    for (let i = 0; i < (o.dinge.wal || 0); i++) { const x = Math.round(4 + i * (L - 6) / o.dinge.wal), a = Math.max(decke[x], 1), b = boden[x] - 1; if (b > a) setz('wal', x, zahl(a, b), { a, b, dy: r() < 0.5 ? 1 : -1 }); }
    for (const w of ['luft', 'fass', 'mine', 'tang', 'strom', 'qualle']) for (let i = 0, v = 0; i < (o.dinge[w] || 0) && v < 90; v++) {
      const x = w === 'luft' || w === 'fass' ? klemm(Math.round((i + 0.5) * L / o.dinge[w]) + zahl(-2, 2), 3, L - 2) : zahl(3, L - 1), y = zahl(decke[x], boden[x] - 1), gut = w === 'luft' || w === 'fass';
      if (!frei(x, y) || dinge.some((d) => d.x === x && d.w === 'wal') || (!gut && (y === weg[x] || dinge.filter((d) => d.x === x && d.w !== 'perle').length > 1)) || (gut && Math.abs(y - weg[x]) > 1) || (w !== 'mine' && w !== 'qualle' && y === 0)) continue;
      setz(w, x, y, w === 'strom' ? { dy: y >= boden[x] - 1 ? -1 : y <= Math.max(1, decke[x]) ? 1 : r() < 0.5 ? 1 : -1 } : {}); i++;
    }
    return { L, weg, boden, decke, dinge, eis: o.decke === 'eis' };
  }

  /** Neue Fahrt. crew: Nummern aus CREW in Sitzreihenfolge. */
  function neu(f, crew, o = {}) {
    const st = STUFEN[o.stufe || 'normal'], n = crew.length, u = o.umbau || {}, K = karte(f), z = (k) => u[k] || 0;
    const S = { f, K, stufe: o.stufe || 'normal', umbau: u, x: 0, y: 2, luft: f.L + f.luft + st.luft + 2 * z('luft'), voll: VOLL + st.voll + (f.voll || 0) + 2 * z('rumpf'), pumpe: 3 + 2 * z('pumpe'), wuerze: 1 + z('suppe'),
      takt: Math.max(2, TAKT[n] + st.takt + (f.takt || 0)), fig: crew.map((id, i) => ({ id, p: START[n][i] })), dran: 0, hand: HAND, wasser: [0, 0, 0, 0, 0], lecks: [0, 0, 0, 0, 0], risse: [0, 0, 0, 0, 0],
      kisten: (f.kisten || []).slice(), tank: 2 + 2 * z('tank'), gurken: 2 + 2 * z('gurken'), perlen: 0, zug: 0, schub: 0, stopp: false, suppe: 0, tang: false, kopf: 0, seed: o.seed ?? Math.floor(Math.random() * 1e9), ende: null };
    S.luftMax = S.luft; return S;
  }

  const wuerfel = (S, n) => { const r = zufall(S.seed); S.seed = S.seed * 7 + 13 | 0; return Math.floor(r() * n); };
  const gewicht = (f) => CREW[f.id].gewicht || 1;
  /** Drehmoment: links minus, rechts plus. Plus heißt: der Bug sinkt. */
  const moment = (S) => S.fig.reduce((a, f) => a + gewicht(f) * (f.p - 2), 0) + S.wasser.reduce((a, w, p) => a + w * (p - 2), 0) + S.kisten.reduce((a, p) => a + 2 * (p - 2), 0);
  const ausMoment = (m) => { const a = Math.abs(m); return Math.sign(m) * (a < 2 ? 0 : a < 4 ? 1 : 2); };
  const neigung = (S) => ausMoment(moment(S)), kopfstand = (S) => Math.abs(moment(S)) >= 6;
  const nass = (S) => S.wasser.reduce((a, b) => a + b, 0);

  /** Was der Weg in einen Raum kostet. */
  function preis(S, ziel) {
    const f = S.fig[S.dran], d = ziel - f.p; if (CREW[f.id].id === 'pinguin' && d && Math.sign(d) === neigung(S)) return 0; return Math.abs(d);
  }
  /** Alles, was die Figur an der Reihe gerade tun kann. */
  function taten(S) {
    const f = S.fig[S.dran], c = CREW[f.id].id, T = [], p = f.p; if (S.ende) return T;
    for (let z = 0; z < 5; z++) if (z !== p && preis(S, z) <= S.hand) T.push({ t: 'geh', p: z, kosten: preis(S, z) });
    if (!S.hand) return T;
    const da = [p]; if (c === 'krake') da.push(p - 1, p + 1);
    for (const z of da) { if (S.lecks[z] > 0) T.push({ t: 'flick', p: z, kosten: 1 }); if (S.risse[z] > 0) T.push({ t: 'riss', p: z, kosten: 1 }); }
    if (S.wasser[p]) { if (c === 'otter') T.push({ t: 'trink', p, kosten: 1 }); else if (p) T.push({ t: 'eimer', p, kosten: 1 }); }
    if (p === 0 && S.wasser[0]) T.push({ t: 'pump', p, kosten: 1 });
    if (p === 1) { if (S.tang) T.push({ t: 'schneid', p, kosten: 1 }); else if (!S.stopp) T.push({ t: 'brems', p, kosten: 1 }); }
    if (p === 2 && S.tank && !S.stopp && !S.tang) { if (S.schub > -1) T.push({ t: 'hoch', p, kosten: 1 }); if (S.schub < 1) T.push({ t: 'tief', p, kosten: 1 }); }
    if (p === 3 && !S.suppe && S.fig.length > 1) T.push({ t: 'suppe', p, kosten: 1 });
    if (p === 4 && S.gurken && treffer(S)) T.push({ t: 'schuss', p, kosten: 1 });
    if (S.kisten.includes(p)) for (const z of [p - 1, p + 1]) if (z >= 0 && z < 5) T.push({ t: 'schieb', p, z, kosten: 1 });
    if (c === 'moewe') S.fig.forEach((g, i) => { if (i !== S.dran) for (const z of [g.p - 1, g.p + 1]) if (z >= 0 && z < 5) T.push({ t: 'scheuch', i, p: g.p, z, kosten: 1 }); });
    return T;
  }
  /** Das erste Ding vor der Gurkenkanone, das sie treffen kann. Fels hält die Gurke auf. */
  function treffer(S) {
    for (let x = S.x + 1; x <= Math.min(S.K.L, S.x + REICHWEITE); x++) { if (S.y >= S.K.boden[x] || S.y < S.K.decke[x]) return null; const d = S.K.dinge.find((q) => q.x === x && q.y === S.y && ['mine', 'qualle', 'tang', 'wal'].includes(q.w)); if (d) return d; }
    return null;
  }
  /** Führt eine Tat aus taten() aus. */
  function tu(S, a) {
    const f = S.fig[S.dran]; S.hand -= a.kosten;
    const E = { t: a.t, wer: S.dran, ...a };
    switch (a.t) {
      case 'geh': { const d = Math.sign(a.p - f.p); E.von = f.p; while (f.p !== a.p) { f.p += d; if (CREW[f.id].id === 'krabbe' && S.risse[f.p]) { S.risse[f.p] = 0; E.zu = true; } } break; }
      case 'flick': S.lecks[a.p]--; break;
      case 'riss': S.risse[a.p] = 0; break;
      case 'trink': case 'eimer': E.n = Math.min(a.t === 'trink' ? 2 : 1, S.wasser[a.p]); S.wasser[a.p] -= E.n; break;
      case 'pump': E.n = Math.min(S.pumpe, S.wasser[0]); S.wasser[0] -= E.n; break;
      case 'schneid': S.tang = false; break;
      case 'brems': S.stopp = true; S.tank += Math.abs(S.schub); S.schub = 0; break;
      case 'hoch': case 'tief': { const v = a.t === 'hoch' ? -1 : 1; if (S.schub === -v) { S.schub = 0; S.tank++; } else { S.schub = v; S.tank--; } break; }
      case 'suppe': S.suppe = S.wuerze; break;
      case 'schuss': { const d = treffer(S); E.ding = d; S.gurken--; S.K.dinge = S.K.dinge.filter((q) => q !== d); break; }
      case 'schieb': S.kisten[S.kisten.indexOf(a.p)] = a.z; f.p = a.z; break;
      case 'scheuch': { const g = S.fig[a.i]; g.p = a.z; break; }
    }
    return E;
  }

  const leck = (S, p, E, n = 1) => { for (let i = 0; i < n; i++) if (S.lecks[p] < 3) { S.lecks[p]++; E.push({ t: 'leck', p }); } };
  /** Zug vorbei: Das Boot fährt ein Stück, dann kommt das Wasser. Gibt der Reihe nach zurück, was passiert ist. */
  function fahre(S) {
    const E = [], K = S.K, m = moment(S), n = ausMoment(m), kopf = Math.abs(m) >= 6; S.zug++;
    for (const d of K.dinge) if (d.w === 'wal') { if (d.y + d.dy > d.b || d.y + d.dy < d.a) d.dy *= -1; d.y += d.dy; }
    let naechste = HAND + S.suppe;
    if (S.stopp || S.tang) E.push({ t: 'steht', tang: S.tang });
    else {
      S.x++; const vorher = S.y; let y = klemm(S.y + n + S.schub, 0, TIEFEN); const unten = K.boden[S.x] - 1, oben = K.decke[S.x];
      const tief = y > unten || y < oben, wo = y > unten || y < oben ? (n > 0 ? 4 : n < 0 ? 0 : 2) : -1; S.y = klemm(y, oben, unten);
      E.push({ t: 'fahrt', von: vorher, y: S.y, n }); if (tief) { E.push({ t: 'rumms', p: wo, oben: y < oben }); leck(S, wo, E); }
      for (let runde = 0; runde < 3; runde++) { /* Strömung kann das Boot in das nächste Ding tragen */
        const d = K.dinge.find((q) => q.x === S.x && q.y === S.y); if (!d) break;
        if (d.w !== 'strom') K.dinge = K.dinge.filter((q) => q !== d);
        E.push({ t: 'ding', w: d.w, ding: d });
        if (d.w === 'perle') S.perlen++; else if (d.w === 'luft') S.luft = Math.min(S.luftMax, S.luft + LUFTBLASE); else if (d.w === 'fass') { S.gurken++; S.tank++; } else if (d.w === 'qualle') naechste--; else if (d.w === 'tang') S.tang = true;
        else if (d.w === 'mine') { leck(S, 4, E); leck(S, 3, E); } else if (d.w === 'wal') { leck(S, 2, E); leck(S, 1, E); } else { const z = S.y + d.dy; if (z < oben || z > unten) break; E.push({ t: 'strom', von: S.y, y: z }); S.y = z; continue; }
        break;
      }
    }
    if (S.y === 0 && !K.decke[S.x]) { S.luft = Math.min(S.luftMax, S.luft + 1); E.push({ t: 'frischluft' }); } else S.luft--;
    if (kopf) { naechste--; E.push({ t: 'kopfstand', n }); }
    /* Risse gehen auf, außer jemand lehnt sich dagegen */
    for (let p = 0; p < 5; p++) if (S.risse[p] && !--S.risse[p]) { if (S.fig.some((f) => f.p === p)) E.push({ t: 'gehalten', p }); else leck(S, p, E); }
    /* Wasser kommt herein und läuft bergab */
    let neu = 0; for (let p = 0; p < 5; p++) { S.wasser[p] += S.lecks[p]; neu += S.lecks[p]; } if (neu) E.push({ t: 'wasser', n: neu });
    const weit = kopf ? 4 : Math.abs(n), r = Math.sign(n);
    if (weit && nass(S)) { const w = [0, 0, 0, 0, 0]; S.wasser.forEach((v, p) => { w[klemm(p + r * weit, 0, 4)] += v; }); if (w.some((v, p) => v !== S.wasser[p])) E.push({ t: 'fliesst', n: r }); S.wasser = w; }
    if (weit > 1) S.kisten = S.kisten.map((p) => { const z = klemm(p + r * (weit - 1), 0, 4); if (z !== p) E.push({ t: 'rollt', von: p, p: z }); return z; });
    /* Neue Risse: regelmäßig, und in der Tiefsee in jedem Zug */
    const knack = (warum) => { const f = [0, 1, 2, 3, 4].filter((p) => !S.risse[p] && !S.lecks[p]); if (f.length) { const p = f[wuerfel(S, f.length)]; S.risse[p] = 2; E.push({ t: 'riss', p, warum }); } };
    if (S.y >= TIEFSEE) knack('tief'); else if (S.zug % S.takt === 0) knack('alt');
    S.stopp = false; S.schub = 0; S.suppe = 0; S.dran = (S.dran + 1) % S.fig.length; S.hand = Math.max(1, naechste);
    if (nass(S) >= S.voll) S.ende = { sieg: false, grund: 'wasser' };
    else if (S.x >= K.L) { const g = K.dinge.filter((d) => d.w === 'perle').length + S.perlen; S.ende = { sieg: true, alle: S.perlen >= (S.f.dinge.perle || 0), trocken: nass(S) <= 2, von: g }; S.ende.sterne = 1 + (S.ende.alle ? 1 : 0) + (S.ende.trocken ? 1 : 0); }
    else if (S.luft <= 0) S.ende = { sieg: false, grund: 'luft' };
    if (S.ende) E.push({ t: 'ende', ...S.ende });
    return E;
  }
  /** Wohin das Boot jetzt fahren würde, ohne etwas zu verändern. Neue Risse verrät sie nicht. */
  function vorschau(S) { const Z = klon(S), E = fahre(Z); return { x: Z.x, y: Z.y, n: neigung(S), kopf: kopfstand(S), nass: nass(Z), E: E.filter((e) => e.t !== 'riss'), schlecht: E.some((e) => e.t === 'rumms' || (e.t === 'ding' && ['mine', 'wal', 'qualle', 'tang'].includes(e.w))) }; }

  /** Etappe nr (ab 1) der großen Fahrt. */
  function etappe(nr, saat = Math.floor(Math.random() * 1e9)) {
    const r = zufall(saat), k = Math.min(nr, 9), dinge = { perle: 2, luft: 1 + (r() < 0.5 ? 1 : 0), fass: 1, mine: 2 + Math.floor(k * 0.7) }, extra = ['qualle', 'tang', 'strom', 'wal'].sort(() => r() - 0.5).slice(0, nr < 2 ? 1 : nr < 5 ? 2 : 3); for (const w of extra) dinge[w] = w === 'wal' ? 2 : 3 + Math.floor(r() * 3);
    const tief = nr > 2 && r() < 0.35;
    return { id: 'grosse', etappe: nr, name: `Etappe ${nr}`, text: '', L: 12 + Math.floor(k / 3), luft: Math.max(2, 5 - Math.floor(k / 3)), weit: nr < 4 ? [1, 3] : [1, 2], min: tief ? 2 : 1, max: tief ? 6 : 4, decke: r() < 0.3 ? 'eis' : r() < 0.3 ? 'fels' : undefined, dinge, takt: nr < 3 ? 1 : 0, kisten: nr > 3 && r() < 0.3 ? [2] : [], saat };
  }

  const R = { HAND, TIEFEN, TIEFSEE, VOLL, LUFTBLASE, REICHWEITE, STUFEN, RAEUME, CREW, FAHRTEN, UMBAUTEN, neu, karte, etappe, taten, tu, fahre, vorschau, treffer, preis, moment, neigung, kopfstand, nass, klon, gewicht };
  if (typeof module !== 'undefined') module.exports = R; else ziel.Regeln = R;
})(typeof window !== 'undefined' ? window : this);
