/* Platzangst, die Regeln. Ohne Bildschirm, läuft im Browser und in Node. Alle Stellschrauben stehen oben. */
(function (wurzel) {
  const KUNDEN = typeof module !== 'undefined' ? require('./kunden.js') : wurzel.KUNDEN;

  /* Garne: hält = so viel Zug, bis es reißt. menge = wie oft es im Nähkasten liegt */
  const GARNE = {
    heft: { name: 'Heftfaden', haelt: 3, menge: 2, text: 'Hält wenig, geht aber leicht von der Hand.' },
    garn: { name: 'Nähgarn', haelt: 5, menge: 4, text: 'Das Übliche.' },
    zwirn: { name: 'Zwirn', haelt: 7, menge: 3, text: 'Hält viel, die Maschine läuft damit schneller.' },
    gummi: { name: 'Gummi', haelt: 4, menge: 2, text: 'Gibt nach: Lachen, Niesen und Arie machen ihm nichts.' },
    gold: { name: 'Goldfaden', haelt: 4, menge: 2, text: 'Zählt am Ende doppelt.' },
  };
  const NAHTGUETE = { sauber: 1, geht: 0, krumm: -1 };
  const VOLL = 6;          // mehr passt in kein Teil
  const KNOPF = 2;         // Punkte für jede fremde Naht, die man zum Platzen bringt
  const NADEL = 3;         // so viel hilft die Sicherheitsnadel
  const TRENNER = 3;       // so viel nimmt der Nahttrenner
  const GERICHTE_AUF_TISCH = 4;
  const RUNDEN = [0, 9, 9, 7, 6, 5, 4];                 // nach Zahl der Leute am Tisch
  const RUNDEN_KLEIN = [0, 6, 6, 5, 4, 4, 4];           // Kunden mit wenigen Nähten
  const TRINKGELD = { 2: [2, 0], 3: [3, 2, 0], 4: [2, 2, 1, 0], 5: [2, 2, 1, 1, 0], 6: [2, 2, 1, 1, 1, 0] }; // gleicht aus, dass Spätere beim Schluss näher dran sind

  /* Was wohin rutscht */
  const SPEISEN = {
    arm: ['Spinat', 'Hendlhaxe', 'Grillspieß'],
    brust: ['Soda', 'Backhendl', 'Omelett'],
    seite: ['Pommes', 'Käsekrainer', 'Speckbrot'],
    bauch: ['Knödel', 'Gulasch', 'Bratl', 'Germknödel'],
    huefte: ['Krapfen', 'Sachertorte', 'Bohnen'],
    bein: ['Schnitzel', 'Leberkäs', 'Strudel'],
  };
  /* Zwischen den Runden: kurzer Ruck, danach ist er wieder weg */
  const EREIGNISSE = {
    arm: ['streckt sich', 'Arme'], brust: ['niest', 'Brust'], seite: ['tanzt', 'Seiten'],
    bauch: ['lacht', 'Bauch'], huefte: ['setzt sich', 'Hüften'], bein: ['hüpft', 'Beine'],
  };

  function wuerfler(saat) { let a = saat >>> 0; const w = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; w.stand = () => a; return w; }
  const zufall = (S) => { const w = wuerfler(S.wuerfel), x = w(); S.wuerfel = w.stand(); return x; };
  const eines = (S, L) => L[Math.floor(zufall(S) * L.length)];
  const kunde = (S) => KUNDEN[S.kunde];

  function garnZiehen(S) { const sack = Object.keys(GARNE).flatMap((g) => Array(S.kasten ? S.kasten[g] || 0 : GARNE[g].menge).fill(g)); return eines(S, sack); }
  /* wohin: Liste [Teil, wie viel] */
  function gericht(S) {
    const d = speise(S);
    if (d.name !== 'Schnaps' && zufall(S) < S.hunger) d.wohin.forEach((x) => x[1]++);
    return d;
  }
  function speise(S) {
    const K = kunde(S), r = zufall(S), zone = eines(S, K.zonen), T = K.teile.map((t, i) => ({ ...t, i })).filter((t) => t.zone === zone);
    const seiten = T.filter((t) => t.seite), mitte = T.filter((t) => !t.seite);
    if (r < 0.1) return { name: 'Schnaps', zone, wohin: T.map((t) => [t.i, -2]) };
    const name = eines(S, SPEISEN[zone]);
    if (r < 0.4 || !seiten.length) return { name, zone, wohin: T.map((t) => [t.i, 1]) };
    if (r < 0.88 || !mitte.length) { const s = zufall(S) < 0.5 ? 1 : -1, t = seiten.find((x) => x.seite === s); return { name, zone, wohin: [[t.i, r > 0.74 ? 3 : 2]] }; }
    return { name, zone, wohin: mitte.map((t) => [t.i, 2]) };
  }

  /* o: kunde, saat, leute [{name, platz, bot}], art 'fest' oder 'auftrag', dazu bei Aufträgen zuege, geheftet, ziel [3 Grenzen], kasten {garn: Menge}, hunger (0 bis 1) und fruehstueck */
  function neu(o) {
    const K = KUNDEN[o.kunde], n = o.leute.length;
    const S = {
      art: o.art || 'fest', kunde: o.kunde, wuerfel: (o.saat || 1) * 7919, nr: o.nr,
      voll: K.teile.map(() => 0), naehte: K.naehte.map(() => null),
      leute: o.leute.map((l) => ({ ...l, garne: [], knoepfe: 0, geplatzt: 0, nadel: 1, trenner: 1 })),
      dran: 0, zug: 0, zuege: 0, tisch: [], programm: [], genaeht: false, ende: false, ziel: o.ziel || [], kasten: o.kasten || null, hunger: o.hunger || 0, geplatzt: 0,
    };
    S.zuege = o.zuege || n * (K.naehte.length < 14 ? RUNDEN_KLEIN : RUNDEN)[n];
    const jeRunde = S.art === 'auftrag' ? 4 : n;
    S.jeRunde = jeRunde;
    for (let i = 0; i < Math.ceil(S.zuege / jeRunde) - 1; i++) { let z; do z = eines(S, K.zonen); while (K.zonen.length > 1 && z === S.programm[i - 1]); S.programm.push(z); }
    // Gefrühstückt hat der Kunde schon
    for (const z of K.zonen) { const v = Math.floor(zufall(S) * 3) + (o.fruehstueck || 0); K.teile.forEach((t, i) => { if (t.zone === z) S.voll[i] = v; }); }
    for (let i = 0; i < (o.geheftet || 0); i++) { const frei = S.naehte.map((x, j) => (x ? -1 : j)).filter((j) => j >= 0 && zug(S, j) <= 3); if (frei.length) S.naehte[eines(S, frei)] = { wer: -1, garn: 'heft', haelt: 4, lagen: 1 }; }
    for (const l of S.leute) while (l.garne.length < 3) l.garne.push(garnZiehen(S));
    while (S.tisch.length < GERICHTE_AUF_TISCH) S.tisch.push(gericht(S));
    return S;
  }

  /** So stark zieht es an einer Naht. ruck: kurzer Zusatz je Teil (Niesen, Arie) */
  function zug(S, i, ruck) {
    const { a, b } = kunde(S).naehte[i], x = S.naehte[i];
    return S.voll[a] + S.voll[b] + (ruck && !(x && x.garn === 'gummi') ? ruck[a] + ruck[b] : 0);
  }
  const rest = (S, i, ruck) => S.naehte[i].haelt - zug(S, i, ruck);

  /** Darf der, der dran ist, hier mit diesem Garn nähen? Liefert '' oder den Grund, warum nicht. */
  function warumNicht(S, i, garn) {
    const x = S.naehte[i];
    if (S.genaeht) return 'Du hast schon genäht.';
    if (x && S.art === 'fest' && x.wer !== S.dran) return 'Diese Naht gehört jemand anderem.';
    if (x && x.lagen > 1) return 'Hier ist schon doppelt genäht.';
    const h = GARNE[garn].haelt + (x ? x.haelt : 0);
    if (h < zug(S, i)) return `Hier zieht es mit ${zug(S, i)}. Dieses Garn hält nur ${h}.`;
    return '';
  }
  function naehen(S, i, g, guete, linie) {
    const l = S.leute[S.dran], garn = l.garne[g];
    if (warumNicht(S, i, garn)) return false;
    const x = S.naehte[i], h = GARNE[garn].haelt + NAHTGUETE[guete];
    S.naehte[i] = x ? { ...x, wer: S.dran, haelt: x.haelt + h, lagen: 2, garn: x.garn === 'gold' || garn === 'gold' ? 'gold' : garn, linie } : { wer: S.dran, garn, haelt: h, lagen: 1, linie };
    l.garne[g] = garnZiehen(S);
    S.genaeht = true;
    return true;
  }

  /** Lässt reißen, was nicht mehr hält, immer die engste Naht zuerst. Liefert die Schritte fürs Bild. */
  function reissen(S, wer, ruck) {
    const K = kunde(S), schritte = [];
    for (;;) {
      let i = -1, min = 0;
      S.naehte.forEach((x, j) => { if (x && rest(S, j, ruck) < min) { min = rest(S, j, ruck); i = j; } });
      if (i < 0) return schritte;
      const x = S.naehte[i], { a, b } = K.naehte[i], schub = [];
      S.naehte[i] = null;
      S.geplatzt++;
      S.voll[a] = S.voll[b] = 0;
      if (ruck) ruck[a] = ruck[b] = 0;
      // Der Druck wandert durch die Nähte, die noch zu sind, zu den Nachbarn
      K.naehte.forEach((n, j) => { if (!S.naehte[j]) return; const t = n.a === a || n.a === b ? n.b : n.b === a || n.b === b ? n.a : -1; if (t >= 0 && t !== a && t !== b && !schub.includes(t)) schub.push(t); });
      for (const t of schub) S.voll[t] = Math.min(VOLL, S.voll[t] + 1);
      let knopf = false;
      if (x.wer >= 0) S.leute[x.wer].geplatzt++;
      if (wer >= 0 && x.wer >= 0 && x.wer !== wer && S.art === 'fest') { S.leute[wer].knoepfe++; knopf = true; }
      schritte.push({ naht: i, war: x, a, b, schub, voll: S.voll.slice(), knopf });
    }
  }

  function servieren(S, g) {
    const d = S.tisch[g];
    for (const [t, n] of d.wohin) S.voll[t] = Math.max(0, Math.min(VOLL, S.voll[t] + n));
    S.tisch[g] = gericht(S);
    const voll = S.voll.slice();
    return { gericht: d, voll, schritte: reissen(S, S.dran) };
  }

  function nadel(S, i) { const l = S.leute[S.dran], x = S.naehte[i]; if (!l.nadel || !x || (S.art === 'fest' && x.wer !== S.dran)) return false; x.haelt += NADEL; x.nadel = true; l.nadel = 0; return true; }
  function trennen(S, i) { const l = S.leute[S.dran], x = S.naehte[i]; if (!l.trenner || !x || x.wer === S.dran || S.art !== 'fest') return null; x.haelt -= TRENNER; l.trenner = 0; return reissen(S, S.dran); }

  /** Das Finale: drei Töne. Beim ersten drückt es überall, bei den zwei hohen in je einer Zone noch mehr, und welche das ist, weiß vorher niemand. */
  function arie(S) {
    const K = kunde(S), toene = [];
    for (let k = 0; k < 3; k++) {
      let zone = null;
      if (k) do zone = eines(S, K.zonen); while (toene[k - 1].zone === zone);
      toene.push({ zone, schritte: reissen(S, -1, K.teile.map((t) => (t.zone === zone ? 2 : 1))) });
    }
    return toene;
  }

  /** Nächster ist dran. Liefert, was dazwischen passiert: null, ein Ereignis oder das Finale. */
  function weiter(S) {
    S.zug++; S.genaeht = false; S.dran = (S.dran + 1) % S.leute.length;
    const K = kunde(S);
    if (S.zug >= S.zuege) { S.ende = true; return { art: 'arie', toene: arie(S) }; }
    if (S.zug % S.jeRunde) return null;
    const zone = S.programm[S.zug / S.jeRunde - 1];
    return { art: 'ereignis', zone, schritte: reissen(S, -1, K.teile.map((t) => (t.zone === zone ? 1 : 0))) };
  }

  const wert = (S, i) => zug(S, i) * (S.naehte[i].garn === 'gold' ? 2 : 1);
  const haelt = (S) => S.naehte.filter(Boolean).length;
  function trinkgeld(S, p) { return S.art === 'fest' && S.leute.length > 1 ? TRINKGELD[S.leute.length][p] : 0; }
  function punkte(S, p) { return S.naehte.reduce((n, x, i) => n + (x && x.wer === p ? wert(S, i) : 0), 0) + S.leute[p].knoepfe * KNOPF + trinkgeld(S, p); }
  function rang(S) { const L = S.leute.map((_, i) => ({ i, p: punkte(S, i) })).sort((a, b) => b.p - a.p); L.forEach((x) => { x.platz = 1 + L.filter((y) => y.p > x.p).length; }); return L; }
  function sterne(S) { return S.ende ? S.ziel.filter((z) => haelt(S) >= z).length : 0; }

  /* ---------- Computer ---------- */
  const kopie = (S) => ({ ...S, voll: S.voll.slice(), naehte: S.naehte.map((x) => x && { ...x }), leute: S.leute.map((l) => ({ ...l, garne: l.garne.slice() })), tisch: S.tisch.slice() });
  /* Wie wahrscheinlich eine Naht bis zum Schluss hält: Luft gegen die Bissen, die noch kommen */
  function chance(luft, zuegeNoch, gummi) {
    if (!gummi) luft -= 2;
    if (zuegeNoch <= 0) return gummi || luft >= 2 ? 1 : luft < 0 ? 0 : luft ? 0.88 : 0.65;
    if (luft < 0) return 0.12;
    return 1 - Math.exp(-(luft + 0.6) / (0.5 + zuegeNoch * 0.16));
  }
  function guteLage(S, ich) {
    const noch = S.zuege - S.zug - 1;
    if (S.art !== 'fest') return S.naehte.reduce((n, x, i) => n + (x ? 1 + 3 * chance(rest(S, i), noch, x.garn === 'gummi') : -0.12 * zug(S, i)), 0);
    const p = S.leute.map((l) => l.knoepfe * KNOPF);
    S.naehte.forEach((x, i) => { if (x && x.wer >= 0) { const z = zug(S, i); p[x.wer] += (z + Math.min(noch * 0.12, 2)) * (x.garn === 'gold' ? 2 : 1) * chance(x.haelt - z, noch, x.garn === 'gummi'); } });
    const andere = p.filter((_, i) => i !== ich);
    return p[ich] - (andere.length ? 0.5 * Math.max(...andere) + (0.5 * andere.reduce((a, b) => a + b, 0)) / andere.length : 0);
  }
  const KOENNEN = { lehrling: { streu: 5, sauber: 0.15, krumm: 0.45 }, geselle: { streu: 1.6, sauber: 0.35, krumm: 0.2 }, meister: { streu: 0, sauber: 0.6, krumm: 0.05 } };
  /** Der ganze Zug eines Computers: { naht, garn, guete, nadel, trenner, gericht }, -1 heißt nichts */
  function botZug(S, w, koennen) {
    const k = KOENNEN[koennen || S.leute[S.dran].bot] || KOENNEN.geselle, l = S.leute[S.dran], ich = S.dran;
    let best = null, bw = -1e9;
    const naht = [[-1, -1]];
    if (!S.genaeht) l.garne.forEach((g, gi) => { if (l.garne.indexOf(g) === gi) S.naehte.forEach((_, i) => { if (!warumNicht(S, i, g)) naht.push([i, gi]); }); });
    const probiere = (basis, plan, malus) => S.tisch.forEach((_, d) => {
      const T = kopie(basis); servieren(T, d);
      const x = guteLage(T, ich) - malus + (w() - 0.5) * k.streu;
      if (x > bw) { bw = x; best = { ...plan, gericht: d }; }
    });
    for (const [i, g] of naht) { const T = kopie(S); if (i >= 0) naehen(T, i, g, 'geht'); probiere(T, { naht: i, garn: g, nadel: -1, trenner: -1 }, 0); }
    const T = kopie(S), plan = { ...best };
    if (plan.naht >= 0) naehen(T, plan.naht, plan.garn, 'geht');
    const teuer = 0.8 + 2 * (S.zuege - S.zug) / S.zuege;
    if (koennen !== 'lehrling') S.naehte.forEach((x, i) => {
      if (T.leute[ich].nadel && T.naehte[i]) { const U = kopie(T); if (nadel(U, i)) probiere(U, { ...plan, nadel: i, trenner: -1 }, teuer); }
      if (T.leute[ich].trenner && T.naehte[i]) { const U = kopie(T); if (trennen(U, i)) probiere(U, { ...plan, nadel: -1, trenner: i }, teuer); }
    });
    const r = w(); best.guete = r < k.sauber ? 'sauber' : r > 1 - k.krumm ? 'krumm' : 'geht';
    return best;
  }

  const Regeln = { GARNE, NAHTGUETE, SPEISEN, EREIGNISSE, VOLL, KNOPF, NADEL, TRENNER, TRINKGELD, KUNDEN, wuerfler, neu, kunde, zug, rest, warumNicht, naehen, servieren, nadel, trennen, weiter, wert, haelt, trinkgeld, punkte, rang, sterne, botZug, kopie };
  if (typeof module !== 'undefined') module.exports = Regeln; else wurzel.Regeln = Regeln;
})(typeof window === 'undefined' ? globalThis : window);
