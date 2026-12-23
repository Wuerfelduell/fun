/* Regeln des Betriebs: Wetter, Schnee, Nachtschicht, Gäste, Geld, Ziele, Speichern. */
const Betrieb = (() => {
  const { klemm, mix, glatt } = Berg, KEY = 'pistenkaiser.v1';
  const TAGE = 28, AUF = 510, ZU = 990;              // 8:30 bis 16:30
  const FAHR = 26, TAGSEK = 170;                      // Fahrsekunden je echter Sekunde; echte Sekunden je Betriebstag
  const WOCHEN = [
    { name: 'Advent', gast: .8, t: -.8, s: 2.4, nass: .34, sonne: .4 },
    { name: 'Weihnachten', gast: 1.45, t: -1.5, s: 3.5, nass: .36, sonne: .4 },
    { name: 'Semesterferien', gast: 1.35, t: -4.5, s: 3.5, nass: .42, sonne: .45 },
    { name: 'Ostern', gast: 1.0, t: 3.8, s: 2.8, nass: .3, sonne: .6 }];
  const WTAG = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const KAUF = {
    raupe: { name: 'Pistenraupe', preis: 95000, text: 'Walzt 4,5 km am Abend oder 3 km in der Früh.' },
    winde: { name: 'Windenraupe', preis: 170000, text: 'Hängt am Seil und kommt auch über 45 % hinauf. Zählt zugleich als normale Raupe.' },
    teich: { name: 'Speicherteich vergrößern', preis: 60000, text: '6.000 m³ mehr Wasser für die Beschneiung.' },
    trupp: { name: 'Akia-Trupp', preis: 28000, text: 'Ein weiteres Team der Pistenrettung.' },
    skischule: { name: 'Skischule', preis: 45000, text: 'Anfänger haben mehr Spaß und trauen sich auf rote Pisten. Es kommen auch mehr.', einmal: true },
    leitstelle: { name: 'Leitstelle', preis: 70000, text: 'Schickt freie Rettungsteams von selbst los.', einmal: true },
  };
  const HUETTE = 55000;

  // --- Wetter -----------------------------------------------------------------------------------------
  function zufall(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function saisonwetter(saat) {
    const r = zufall(saat), n = () => (r() + r() + r() - 1.5) * 1.2, w = []; let t = 0, feucht = .5;
    for (let i = 0; i <= TAGE + 4; i++) {
      const W = WOCHEN[Math.min(3, i / 7 | 0)];
      t = t * .6 + n() * W.s; feucht = klemm(feucht * .45 + r() * .55 + (r() < W.nass ? .22 : 0), .1, 1);
      const nieder = feucht > .6 ? (feucht - .55) * 95 * (.4 + r()) : 0, tag = W.t + t + (nieder ? -1 : 1.2);
      const klar = !nieder && r() < W.sonne + .2, grenze = Math.round(klemm(1000 + (tag + 1.5) * 155, 700, 2600) / 50) * 50;
      w.push({
        max: Math.round((tag + (klar ? 2.2 : .8)) * 10) / 10, min: Math.round((tag - (klar ? 7 : 3)) * 10) / 10,
        feuchte: Math.round(klemm(38 + feucht * 58 + (nieder ? 10 : 0), 35, 99)), nieder: Math.round(nieder), grenze,
        wind: Math.round(klemm(10 + r() * 34 + (nieder ? r() * 26 : 0) + (r() < .1 ? 26 : 0), 5, 105)),
        himmel: klar ? 'sonne' : nieder ? 'schnee' : r() < .22 ? 'nebel' : 'wolken', inversion: klar && r() < .45,
        irr: [n(), n(), n()].map((x) => Math.round(x * 100) / 100),
      });
    }
    // Die erste Nacht ist kalt genug zum Beschneien, der erste Tag ruhig
    Object.assign(w[0], { min: -5.5, max: 1, feuchte: 68, nieder: 0, wind: 14, himmel: 'sonne', inversion: false });
    Object.assign(w[1], { nieder: 0, wind: Math.min(w[1].wind, 35) });
    return w;
  }
  /** Was der Wetterbericht für einen Tag sagt: je weiter weg, desto breiter und schiefer. */
  function bericht(S, tag) {
    const w = S.wetter[tag], f = Math.max(0, tag - S.tag + (S.phase === 'abend' ? .5 : 0)), i = w.irr;
    const n = Math.max(0, w.nieder * (1 + i[0] * .35 * f) + (w.nieder ? i[1] * 4 * f : Math.max(0, i[1] * 7 - 3) * f));
    return { ...w, min: Math.round(w.min + i[0] * f), max: Math.round(w.max + i[1] * f), von: Math.round(n * Math.max(0, 1 - .25 * f)), bis: Math.round(n * (1 + .3 * f)), wind: Math.round(w.wind * (1 + i[2] * .2 * f) / 5) * 5, grenze: Math.round((w.grenze + i[1] * 90 * f) / 100) * 100, f };
  }
  function tempBei(w, h, stunde) {
    const x = stunde < 6 ? (stunde + 10) / 16 : stunde < 14 ? 1 - (stunde - 6) / 8 : (stunde - 14) / 16;   // 1 = kälteste Stunde
    const tal = mix(w.max, w.min, glatt(0, 1, x)), nacht = stunde < 9 || stunde > 17;
    if (w.inversion && nacht) return h < 1350 ? tal + (h - 1000) * .008 : tal + 2.8 - (h - 1350) * .0055;
    return tal - (h - 1000) * .0062;
  }
  /** Feuchtkugeltemperatur nach Stull (2011) aus Lufttemperatur und relativer Feuchte. */
  const feuchtkugel = (T, rf) => T * Math.atan(.151977 * Math.sqrt(rf + 8.313659)) + Math.atan(T + rf) - Math.atan(rf - 1.676331) + .00391838 * Math.pow(rf, 1.5) * Math.atan(.023101 * rf) - 4.686035;
  const wetter = (S) => S.wetter[S.tag];
  function wetterJetzt(S) {
    const w = wetter(S), t = S.zeit / 60;
    return { temp: tempBei(w, 1500, t), wind: windJetzt(S), w };
  }
  function windJetzt(S, h = 1800) {
    const w = wetter(S), t = S.zeit / 60, b = Math.sin(t * 1.3 + S.tag * 2.1) * .28 + Math.sin(t * 3.1 + S.tag) * .12;
    return Math.max(2, w.wind * (.86 + b) * (.62 + .38 * klemm((h - 1000) / 900, 0, 1.25)));
  }

  // --- Schnee ------------------------------------------------------------------------------------------
  const BAND = 100, naturBei = (h, S) => { const x = klemm((h - 1000) / BAND, 0, 13.999), i = x | 0; return mix(S.natur[i], S.natur[Math.min(14, i + 1)], x - i); };
  const TEIL = { min: 15, gut: 30 };
  const aper = (p) => p.seg.map((s, i) => [s.t, p.r.hs[i]]).filter((s) => s[0] < TEIL.min);
  const mittel = (p) => p.seg.reduce((a, s) => a + s.t, 0) / p.seg.length;
  const duenn = (p) => p.seg.reduce((a, s) => Math.min(a, s.t), 999);
  const kanonenVoll = (p) => Math.max(2, Math.round(p.laenge / 110));
  const kanonenPreis = (p) => 6000 + kanonenVoll(p) * 4500;

  /** Ertrag der Schneekanonen einer Piste in einer Nacht: je Abschnitt cm, dazu Wasser. */
  function schneien(S, p, w, mixf, wasser = 1e9) {
    const n = p.kanonen, cm = p.seg.map(() => 0); let m3 = 0, eis = 0, stunden = 0;
    if (!n) return { cm, m3, eis, stunden };
    const je = n / p.seg.length, flaeche = Netz.SEG * Netz.SCHRITT * Netz.BREIT;
    for (let k = 0; k < 13; k++) {
      const st = (17.5 + k) % 24; let lief = false;
      p.seg.forEach((_, i) => {
        const tw = feuchtkugel(tempBei(w, p.r.hs[i], st), w.feuchte), f = klemm((-1.8 - tw) / 7.5, 0, 1);
        if (f <= 0) return;
        const v = je * 125 * (.25 + .75 * f) * mixf, brauch = v * .45;
        if (m3 + brauch > wasser) return;
        m3 += brauch; cm[i] += v / flaeche * 100; lief = true;
        if (mixf > 1 && tw > -5) eis += .10 / p.seg.length;
      });
      if (lief) stunden++;
    }
    return { cm, m3, eis, stunden };
  }

  // --- Neues Spiel, Speichern --------------------------------------------------------------------------
  function neu() {
    const saat = Math.random() * 1e9 | 0;
    const S = { v: 1, saat, lauf: 1, geld: 150000, ruf: 2.5, saison: 1, tag: 0, phase: 'abend', zeit: AUF, preis: 24, raupen: 1, winden: 0, trupps: 1, leitstelle: false, wasser: 6000, speicher: 6000, natur: [], lifte: [], pisten: [], huetten: [], wetter: saisonwetter(saat), neuschnee: 0, kredit: 0, ziele: {}, behoben: 0, rekord: 0, buch: [], heute: null };
    S.natur = Array.from({ length: 15 }, (_, i) => Math.max(0, (i * 100 - 330) / 11));
    heuteNeu(S);
    S.lifte.push(Netz.neuerLift('schlepp', { x: 1610, y: 455 }, { x: 1590, y: 1190 }, S, { name: 'Opas Schlepper', zustand: 58, alt: true, wert: 60000 }));
    const m = Netz.vermesse([[1590, 1195], [1700, 1165], [1830, 1085], [1900, 985], [1850, 875], [1730, 805], [1700, 700], [1790, 610], [1760, 520], [1615, 460]].map(([x, y]) => ({ x, y })), { a: { x: 1590, y: 1190 }, b: { x: 1612, y: 458 } });
    const p = Netz.neuePiste(m, S); p.seg.forEach((s) => { s.t = 24; s.q = .8; }); p.kanonen = kanonenVoll(p); S.pisten.push(p); p.offen = true;
    Netz.vernetze(S); Netz.nutzen(S);
    return S;
  }
  function heuteNeu(S) { S.heute = { gaeste: 0, plan: 0, fertig: 0, laune: 0, fahrten: 0, warte: 0, huette: 0, gestrandet: 0, unfaelle: 0, ticket: 0, reparatur: 0, strafe: 0, gesprengt: {}, pannen: 0, text: [] }; }
  const speichere = (S) => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* voller Speicher: dann eben ohne */ } };
  function lade() {
    let t = null;
    try {
      t = localStorage.getItem(KEY); if (!t) return null;
      const S = JSON.parse(t); if (S.v !== 1) throw 0;
      if (S.phase === 'tag') S.phase = 'morgen';
      S.lifte.forEach(Netz.richteLift); S.pisten.forEach((p) => Netz.richte(p, S)); Netz.vernetze(S); Netz.nutzen(S);
      return S;
    } catch (e) { try { if (t) localStorage.setItem(KEY + '.defekt', t); } catch (f) { /* egal */ } return null; }
  }
  const zahle = (S, n) => { S.geld = Math.round(S.geld - n); };

  // --- Nachtschicht ---------------------------------------------------------------------------------------
  function walzplan(S) {
    const km = { abend: 0, frueh: 0 }; let windeFehlt = 0;
    for (const p of S.pisten) { const w = p.plan.walze; if (w === 'abend' || w === 'frueh') { if (p.steil > .45 && !S.winden) { windeFehlt++; continue; } km[w] += p.laenge / 1000; } }
    return { km, max: { abend: (S.raupen + S.winden) * 4.5, frueh: (S.raupen + S.winden) * 3 }, windeFehlt };
  }
  function nacht(S) {
    const w = S.wetter[S.tag], T = { pisten: [], schnee: 0, wasser: 0, zeilen: [] }, plan = walzplan(S);
    // Reihenfolge: Beschneien, Schneefall, Walzen. Der Tag, der jetzt anbricht, bringt sein Wetter mit.
    const fall = w.nieder; T.neu = fall; T.grenze = w.grenze;
    for (let i = 0; i < 15; i++) {
      const h = 1000 + i * 100, s = glatt(w.grenze - 120, w.grenze + 120, h) * fall * (.75 + (h - 1000) / 2800);
      const regen = fall * (1 - glatt(w.grenze - 120, w.grenze + 120, h)) * .5;
      S.natur[i] = Math.max(0, S.natur[i] * .975 + s - regen - Math.max(0, tempBei(w, h, 6)) * .5);
    }
    S.neuschnee = S.neuschnee * .55 + (w.grenze < 2100 ? fall : 0);
    const frei = { abend: plan.max.abend, frueh: plan.max.frueh };
    let wasser = S.wasser; T.licht = 0; const abendgaeste = Math.min(420, (S.buch[S.buch.length - 1]?.g || 0) * .24), helle = S.pisten.filter((p) => flutlicht(S, p));
    for (const p of helle) { const n = Math.round(abendgaeste / helle.length); T.licht += n; p.seg.forEach((g) => { g.t = Math.max(0, g.t - n * .008); g.q = Math.max(0, g.q - .12); }); }
    S.nachtgast = Math.max(S.nachtgast || 0, T.licht);
    if (T.licht) zahle(S, helle.length * 260 - T.licht * 14);
    for (const p of S.pisten) {
      const pl = p.plan, vorher = mittel(p), z = { p, cm: 0, walze: null, m3: 0 }, kannSteil = p.steil <= .45 || S.winden > 0;
      const s = pl.schnei && p.kanonen ? schneien(S, p, w, pl.mix, wasser) : null;
      if (s) { wasser -= s.m3; z.m3 = s.m3; T.wasser += s.m3; zahle(S, p.kanonen * 60 * s.stunden / 13); z.stunden = s.stunden; }
      let art = pl.walze;
      if (pl.selbst) art = 'selbst';
      else if (art !== 'nein') { if (!kannSteil || frei[art] < p.laenge / 1000 * .5) { z.nein = kannSteil ? 'Raupe hatte keine Zeit' : 'zu steil ohne Winde'; art = 'nein'; } else { frei[art] -= p.laenge / 1000; zahle(S, p.laenge * .22); } }
      p.seg.forEach((g, i) => {
        const h = p.r.hs[i], neu = glatt(w.grenze - 120, w.grenze + 120, h) * fall * (.75 + (h - 1000) / 2800), regen = fall - neu / (.75 + (h - 1000) / 2800), tn = tempBei(w, h, 5), tauFrost = g.w2 > 1.5 && tn < -1.5;
        const abends = art === 'abend' || art === 'selbst';
        if (tauFrost && art === 'nein') g.e = klemm(g.e + .4, 0, 1);
        if (abends) { g.q = art === 'selbst' ? klemm(.6 + pl.selbst * .42, 0, 1) : .95; g.e *= .2; g.w = tn > -.5; if (neu > 4) { g.q = Math.min(g.q, .6); g.w = true; } }
        g.t += neu * .55 + (s ? s.cm[i] : 0);
        if (s && s.cm[i] > .5) { g.e = klemm(g.e + s.eis, 0, 1); if (art !== 'frueh') g.q = Math.min(g.q, .45); }
        if (art === 'nein') { g.q = neu > 4 ? .5 : g.q * .92; g.w = neu > 4; }
        if (art === 'frueh') { g.q = .92; g.e *= .2; g.w = true; }
        if (regen > 5) { g.t -= regen * .12; g.e = klemm(g.e + (tn < 0 ? .5 : .1), 0, 1); }
        g.t = klemm(g.t - Math.max(0, tn) * .3, 0, 400); g.w2 = 0;
      });
      // Raupen schieben Schnee von dicken auf dünne Stellen in der Nähe
      if (art !== 'nein') for (let k = 0; k < 4; k++) for (let i = 1; i < p.seg.length; i++) { const a = p.seg[i - 1], b = p.seg[i], d = (a.t - b.t) * .18; a.t -= d; b.t += d; }
      delete pl.selbst; z.walze = art; z.cm = mittel(p) - vorher; T.pisten.push(z);
    }
    S.wasser = Math.min(S.speicher, wasser + 2600); T.wasser = Math.round(T.wasser);
    T.stufe = lawinenstufe(S);
    Netz.nutzen(S);
    return T;
  }
  /** Nachtskilauf: Piste muss offen und beschneit sein, und bis 21 Uhr darf keine Raupe und keine Kanone laufen. */
  const flutlicht = (S, p) => p.licht && p.plan.licht !== false && p.offen && Netz.erreichbar(S).has(p) && p.plan.walze !== 'abend' && !p.plan.selbst && !(p.plan.schnei && p.kanonen) && aper(p).length === 0;
  const lichtPreis = (p) => 6000 + Math.round(p.laenge * 22 / 1000) * 1000;
  function lawinenstufe(S) { const w = wetter(S), x = S.neuschnee / 13 + Math.max(0, w.wind - 38) / 24 * (S.neuschnee > 6 ? 1 : .25) + Math.max(0, w.max - 4) / 5; return klemm(1 + Math.floor(x + .25), 1, 5); }
  const gefahr = (S, p) => p.lawine > .12 && !S.heute.gesprengt[p.id] ? Math.max(0, lawinenstufe(S) - 2) * klemm(p.lawine * 1.6, .3, 1) : 0;

  // --- Tag ----------------------------------------------------------------------------------------------
  function angebot(S) {
    const da = Netz.erreichbar(S), auf = S.pisten.filter((p) => da.has(p) && aper(p).length === 0), km = auf.reduce((a, p) => a + p.laenge, 0) / 1000, farben = new Set(auf.map((p) => p.farbe)).size;
    const komfort = S.lifte.filter((l) => l.offen).reduce((a, l) => Math.max(a, l.r.T.komfort), 0);
    const wert = 17.5 + 6.6 * Math.pow(km, .72) + farben * 1.5 + komfort * .7 + (S.ruf - 2.5) * 4 + Math.min(6, S.huetten.length * 1.5);
    return { auf, km, farben, komfort, wert };
  }
  function nachfrage(S) {
    const a = angebot(S), w = wetter(S), W = WOCHEN[Math.min(3, S.tag / 7 | 0)], wt = S.tag % 7;
    if (!a.km || !S.lifte.some((l) => l.offen)) return 0;
    const wetterF = { sonne: 1.2, wolken: 1, schnee: .84, nebel: .72 }[w.himmel] * (w.wind > 65 ? .75 : 1);
    const preisF = klemm(1.75 - .75 * Math.pow(S.preis / a.wert, 1.7), .03, 1.55);
    return andrang(S, 285 * klemm(1.12 - (S.stau || 0) / 38, .5, 1) * (S.skischule ? 1.08 : 1) * Math.pow(a.km, .93) * (1 + (a.farben - 1) * .16) * (.3 + S.ruf * .28) * (1 + a.komfort * .03) * W.gast * (wt > 4 ? 1.4 : 1) * wetterF * preisF * (1 + (S.saison - 1) * .08) * (.94 + Math.random() * .12));
  }
  /** Mehr Leute, als die Lifte schaffen, kommen kaum: Vom vollen Parkplatz drehen sie um. */
  function andrang(S, d) { let k = 0; for (const l of S.lifte) if (l.offen) k += l.r.T.pph * (Netz.imDorf(l.a) ? 1 : .6); const max = k * .4; return Math.round(d / Math.sqrt(1 + Math.pow(d / Math.max(1, max), 2))); }
  function kostenTag(S) { let k = 700 + S.raupen * 90 + S.winden * 160 + S.trupps * 180 + S.huetten.length * 240 + (S.leitstelle ? 200 : 0); for (const l of S.lifte) k += l.offen ? l.r.T.tag : 80; for (const p of S.pisten) k += p.laenge * .06; return Math.round(k); }

  let tag = null;
  function tagStart(S) {
    S.phase = 'tag'; S.zeit = AUF; const g = S.heute.gesprengt; heuteNeu(S); S.heute.gesprengt = g;
    for (const l of S.lifte) { l.r.warte = []; l.r.steht = null; l.r.befoerdert = 0; }
    for (const p of S.pisten) { p.r.unfall = null; if (p.offen && aper(p).length) p.offen = false; }
    Netz.leute = []; Netz.nutzen(S); Anlass.merkeFrueh(S); const n = nachfrage(S); S.heute.plan = n; Netz.je = Math.max(1, n / 280); Netz.stimmen = {};
    const pannen = [];
    for (const l of S.lifte) if (l.offen) { const c = .03 + Math.pow(1 - l.zustand / 100, 1.5) * .75; if (Math.random() < c && pannen.length < 2) pannen.push({ l, um: AUF + 40 + Math.random() * 330 }); }
    if (S.saison === 1 && S.tag === 1 && !S.behoben && !pannen.length && S.lifte[0].offen) pannen.push({ l: S.lifte[0], um: 600 });
    tag = { gekommen: 0, soll: n, pannen, teams: [], takt: 0 };
    Netz.nutzen(S);
  }
  /** Eine Bildlänge weiter. dt echte Sekunden mal Tempo. melde(art, daten) an die Oberfläche. */
  function tick(S, dt, melde) {
    const dmin = dt * (ZU - AUF) / TAGSEK, fdt = dt * FAHR; S.zeit += dmin;
    const w = wetter(S), anteil = klemm((S.zeit - AUF + 6) / 190, 0, 1), soll = tag.soll * (1 - Math.pow(1 - anteil, 1.7));
    while (tag.gekommen + Netz.je * .5 < soll && S.zeit < 840) {
      tag.gekommen += Netz.je; Netz.neuerGast(S); S.heute.gaeste += Netz.je;
      const e = Netz.je * S.preis * (S.zeit > 720 ? .7 : 1); S.heute.ticket += e; S.geld += e;
    }
    tag.takt -= dt;
    if (tag.takt < 0) {
      tag.takt = .8; Netz.nutzen(S);
      const tal = S.lifte.filter((l) => Netz.imDorf(l.a)).map((lift) => ({ lift }));
      for (const a of Netz.leute) if (a.zust === 'dorf') { const o = Netz.waehle(a, S, tal); if (o) Netz.anstellen(a, o.lift); else { a.laune -= 1.2; if (a.laune < 12) Netz.heim(a, S); } }
      for (const l of S.lifte) {                       // Windwächter der Bahn
        const v = windJetzt(S, l.r.hb);
        if (!l.r.steht && l.offen && v > l.r.T.wind) { l.r.steht = { art: 'wind' }; melde('wind', { l, v }); }
        else if (l.r.steht?.art === 'wind' && v < l.r.T.wind - 7) { l.r.steht = null; melde('windaus', { l }); }
      }
      for (const p of S.pisten) {
        const g = gefahr(S, p);
        if (p.offen && g > 0 && Math.random() < g * .0045) { lawine(S, p); melde('lawine', { p }); }
        const kahl = p.seg.findIndex((s) => s.t < 5);
        if (p.offen && kahl >= 0) { p.offen = false; melde('aper', { p, h: p.r.hs[kahl] }); }
      }
      for (const p of S.pisten) p.seg.forEach((g, i) => { g.w2 = Math.max(g.w2 || 0, tempBei(w, p.r.hs[i], S.zeit / 60)); });
    }
    for (const p of S.pisten) p.seg.forEach((g, i) => { const T = tempBei(w, p.r.hs[i], S.zeit / 60) + (w.himmel === 'sonne' ? 1 : 0); if (T > 0) { g.t = Math.max(0, g.t - T * .0024 * dmin); g.q = Math.max(0, g.q - T * .00012 * dmin); g.e = Math.max(0, g.e - T * .0006 * dmin); if (T > 3) g.w = true; } });
    for (const p of [...tag.pannen]) if (S.zeit > p.um && !p.l.r.steht && p.l.offen) { tag.pannen.splice(tag.pannen.indexOf(p), 1); p.l.r.steht = Stoerung.neu(p.l, S); S.heute.pannen++; melde('panne', { l: p.l }); }
    for (const l of S.lifte) { const s = l.r.steht; if (s?.art === 'panne') { if (S.zeit - s.um > 60) S.heute.langPanne = true; if (s.fertigUm && S.zeit >= s.fertigUm) { l.r.steht = null; melde('laeuft', { l }); } } if (l.bruecke && !l.r.steht && S.zeit > l.bruecke) { l.bruecke = 0; S.heute.strafe += 25000; zahle(S, 25000); S.ruf = Math.max(0, S.ruf - .7); l.r.steht = Stoerung.neu(l, S, 'seil'); melde('bruecke', { l }); } }
    // Rettung
    for (const p of S.pisten) { const u = p.r.unfall; if (!u) continue; u.seit += dmin; if (S.leitstelle && !u.team && freieTeams(S) > 0) schicke(S, p); if (u.team) { u.rest -= dmin; if (u.rest <= 0) { const ok = u.seit < 25; p.r.unfall = null; if (!ok) S.ruf = Math.max(0, S.ruf - .05); melde('gerettet', { p, dauer: u.seit }); } } else if (u.seit > 45 && !u.spaet) { u.spaet = true; S.ruf = Math.max(0, S.ruf - .15); melde('spaet', { p }); } }
    Netz.schritt(S, fdt, S.zeit, dmin, (art, d) => { if (art === 'unfall') { if (S.pisten.reduce((a, p) => a + (p.r.unfall ? 1 : 0), 0) > 3) return; d.p.r.unfall = { s: d.s, seit: 0, team: false }; S.heute.unfaelle++; } melde(art, d); });
    return S.zeit >= ZU;
  }
  const freieTeams = (S) => S.trupps - S.pisten.filter((p) => p.r.unfall?.team).length;
  function schicke(S, p) { const u = p.r.unfall; if (!u || u.team || freieTeams(S) < 1) return false; u.team = true; u.rest = 9 + u.s / 260 + Math.random() * 4; return true; }
  function lawine(S, p) {
    p.offen = false; S.heute.gesprengt[p.id] = true; S.ruf = Math.max(0, S.ruf - .6); S.heute.strafe += 35000; zahle(S, 35000);
    for (const a of Netz.leute) if (a.piste === p) { a.laune = 0; Netz.heim(a, S); }
    p.seg.forEach((g) => { g.q = .05; g.t += 20; });
  }
  function tagEnde(S) {
    for (const a of Netz.leute) if (a.zust !== 'weg') Netz.heim(a, S); Netz.leute = [];
    for (const l of S.lifte) { l.r.warte = []; l.r.steht = null; l.zustand = klemm(l.zustand - (l.offen ? l.r.T.alt * (l.alt ? 1.3 : 1) * (.8 + Math.random() * .5) : .4), 5, 100); }
    const h = S.heute, kosten = kostenTag(S), zufr = h.fertig ? h.laune / h.fertig / 100 : .4, alt = S.ruf;
    zahle(S, kosten); S.geld += Math.round(h.huette);
    if (h.gaeste > 0) S.ruf = klemm(S.ruf + (zufr * 5.6 - .25 - S.ruf) * .2, 0, 5);
    const stau = h.fahrten ? h.warte / h.fahrten : 0; if (h.gaeste > 0) S.stau = mix(S.stau || 0, stau, .5);
    let rate = 0; if (S.kredit > 0) { rate = Math.min(S.kredit, 6500); S.kredit -= rate; zahle(S, rate); }
    S.rekord = Math.max(S.rekord, Math.round(h.gaeste));
    const B = { tag: S.tag, saison: S.saison, gaeste: Math.round(h.gaeste), ticket: Math.round(h.ticket), huette: Math.round(h.huette), kosten, rate, reparatur: Math.round(h.reparatur), strafe: h.strafe, zufr, ruf: S.ruf, rufAlt: alt, fahrten: Math.round(h.fahrten), stau, unfaelle: h.unfaelle, gestrandet: Math.round(h.gestrandet) };
    B.netto = B.ticket + B.huette - kosten - rate - B.reparatur - B.strafe;
    S.buch.push({ t: S.tag, s: S.saison, g: B.gaeste, n: B.netto, z: Math.round(zufr * 100) }); if (S.buch.length > 90) S.buch.shift();
    B.stimmen = Object.entries(Netz.stimmen).map(([k, v]) => [k, v / Math.max(1, h.gaeste)]).filter((x) => Math.abs(x[1]) > .8).sort((a, b) => a[1] - b[1]);
    B.anlaesse = Anlass.schluss(S, B); B.netto += B.anlaesse.reduce((a, x) => a + x.geld, 0); S.buch[S.buch.length - 1].n = B.netto;
    B.ziele = pruefeZiele(S, B);
    S.tag++; S.phase = 'abend'; heuteNeu(S);
    if (S.tag >= TAGE) B.saisonende = true; else Anlass.abend(S);
    B.pleite = S.geld < -90000;
    return B;
  }
  function neueSaison(S) {
    const b = S.buch.filter((x) => x.s === S.saison), r = { gaeste: b.reduce((a, x) => a + x.g, 0), netto: b.reduce((a, x) => a + x.n, 0), tag: b.reduce((a, x) => Math.max(a, x.g), 0) };
    S.saison++; S.tag = 0; S.saat = Math.random() * 1e9 | 0; S.wetter = saisonwetter(S.saat); S.neuschnee = 0; S.wasser = S.speicher; S.anlass = null;
    S.natur = Array.from({ length: 15 }, (_, i) => Math.max(0, (i * 100 - 330) / 11));
    for (const p of S.pisten) p.seg.forEach((g, i) => { g.t = Math.max(p.kanonen ? 20 : 0, naturBei(p.r.hs[i], S)); g.q = .6; g.e = 0; g.w2 = 0; });
    for (const l of S.lifte) { l.zustand = Math.max(l.zustand, 82); l.gewartet = -1; }
    return r;
  }

  // --- Ziele ----------------------------------------------------------------------------------------------
  const km = (S) => S.pisten.reduce((a, p) => a + p.laenge, 0) / 1000;
  const ZIELE = [
    { id: 'lift2', text: 'Einen zweiten Lift bauen', geld: 10000, ok: (S) => S.lifte.length > 1 },
    { id: 'panne', text: 'Drei Störungen selbst beheben', geld: 12000, ok: (S) => S.behoben >= 3 },
    { id: 'km5', text: '5 km Pisten', geld: 20000, ok: (S) => km(S) >= 5 },
    { id: 'g1000', text: '1.000 Gäste an einem Tag', geld: 25000, ok: (S) => S.rekord >= 1000 },
    { id: 'farben', text: 'Blaue, rote und schwarze Piste', geld: 25000, ok: (S) => new Set(S.pisten.map((p) => p.farbe)).size > 2 },
    { id: 'hoch', text: 'Eine Bergstation über 2.000 m', geld: 40000, ok: (S) => S.lifte.some((l) => l.r.hb > 2000) },
    { id: 'ruf4', text: 'Vier Sterne', geld: 50000, ok: (S) => S.ruf >= 4 },
    { id: 'rennen', text: 'Ein Skirennen austragen', geld: 30000, ok: (S) => S.rennen > 0 },
    { id: 'abend', text: 'Nachtskilauf mit 100 Gästen', geld: 20000, ok: (S) => S.nachtgast >= 100 },
    { id: 'km15', text: '15 km Pisten', geld: 80000, ok: (S) => km(S) >= 15 },
    { id: 'g4000', text: '4.000 Gäste an einem Tag', geld: 100000, ok: (S) => S.rekord >= 4000 },
    { id: 'gondel', text: 'Eine Gondelbahn', geld: 100000, ok: (S) => S.lifte.some((l) => l.typ === 'gondel') },
    { id: 'km30', text: '30 km Pisten', geld: 200000, ok: (S) => km(S) >= 30 },
    { id: 'panne15', text: '15 Störungen selbst beheben', geld: 60000, ok: (S) => S.behoben >= 15 },
    { id: 'ruf48', text: '4,7 Sterne', geld: 250000, ok: (S) => S.ruf >= 4.7 },
    { id: 'g8000', text: '8.000 Gäste an einem Tag', geld: 250000, ok: (S) => S.rekord >= 8000 },
  ];
  function pruefeZiele(S) { const n = []; for (const z of ZIELE) if (!S.ziele[z.id] && z.ok(S)) { S.ziele[z.id] = 1; S.geld += z.geld; n.push(z); } return n; }

  return { TAGE, AUF, ZU, FAHR, TAGSEK, WOCHEN, WTAG, KAUF, HUETTE, TEIL, neu, speichere, lade, zahle, bericht, tempBei, feuchtkugel, wetter, wetterJetzt, windJetzt, naturBei, aper, mittel, duenn, kanonenVoll, kanonenPreis, schneien, walzplan, nacht, lawinenstufe, gefahr, flutlicht, lichtPreis, angebot, nachfrage, kostenTag, tagStart, tick, freieTeams, schicke, tagEnde, neueSaison, ZIELE, km };
})();
