/* Regeln ohne Oberfläche: Zeit, Wetter, Boden, Pflanzen, Arbeiten, Ertrag, Geld, Speichern.
   W.S ist der Spielstand. Läuft auch ohne Browser (Simulation in Node). */
(() => {
  const W = {}, D = window.D, FALL = window.FALL;
  let S = null;
  const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
  const rund = (x, n = 0) => Math.round(x * 10 ** n) / 10 ** n;
  W.klemm = klemm; W.rund = rund;
  W.zahl = (x, n = 0) => rund(x, n).toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n });
  W.euro = (x) => `${Math.round(x).toLocaleString('de-DE')} €`;

  /* ---------- Zufall und Kalender ---------- */
  /* Drei getrennte Zufallsfolgen, damit zu zweit beide dasselbe Wetter und denselben Markt haben */
  let strom = 'saat';
  const im = (s, fn) => { const alt = strom; strom = s; try { return fn(); } finally { strom = alt; } };
  const z = W.z = (a = 0, b = 1) => {
    S[strom] = (S[strom] + 0x6D2B79F5) | 0;
    let t = Math.imul(S[strom] ^ (S[strom] >>> 15), 1 | S[strom]);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
  const datum = W.datum = (tag) => new Date(Date.UTC(2026, 7, 1 + tag));
  W.datumText = (tag, jahr) => { const d = datum(tag); return `${d.getUTCDate()}. ${D.MONATE[d.getUTCMonth()]}${jahr ? ` ${d.getUTCFullYear()}` : ''}`; };
  const jahrStart = (tag) => { const d = datum(tag), j = d.getUTCMonth() >= 7 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; return Math.round((Date.UTC(j, 7, 1) - Date.UTC(2026, 7, 1)) / 864e5); };
  const ht = W.ht = (tag = S.tag) => tag - jahrStart(tag);
  const monat = (tag) => datum(tag).getUTCMonth();
  W.monat = () => monat(S.tag);
  W.uhr = (h = S.std) => `${Math.floor(h + 1e-6)}:${String(Math.floor((h % 1) * 60 + .01)).padStart(2, '0')}`;

  /* ---------- Wetter ---------- */
  const neuesWetter = (tag, vor) => im('wsaat', () => wuerfleWetter(tag, vor));
  function wuerfleWetter(tag, vor) {
    const m = monat(tag), d = datum(tag).getUTCDate(), K = D.KLIMA;
    const mm = (d < 15 ? m + 11 : m + 1) % 12, q = Math.abs(d - 15) / 30;
    const normal = K.t[m] * (1 - q) + K.t[mm] * q;
    const ab = (vor ? vor.ab * .8 : 0) + z(-2.4, 2.4);
    const nass = z() < K.p[m] * .62 + (vor && vor.regen > .5 ? .33 : 0) - (vor && vor.regen > .5 ? .12 : 0);
    let regen = nass ? -Math.log(1 - z(0, .985)) * K.mm[m] : 0;
    const gewitter = m >= 4 && m <= 7 && nass && z() < .16;
    if (gewitter) regen += z(8, 26);
    const hagel = z() < .07 && gewitter ? rund(z(.08, .4), 2) : 0;
    regen = rund(regen, 1);
    const sonne = klemm(nass ? z(0, .55) : z(.45, 1), 0, 1), t = rund(normal + ab + (sonne - .5) * (m > 3 && m < 9 ? 4 : -1), 1);
    const breite = 3 + sonne * (m > 2 && m < 10 ? 8 : 5);
    return { tag, ab, t, max: rund(t + breite * .55, 1), min: rund(t - breite * .5, 1), regen, von: Math.floor(z(0, 20)), dauer: Math.ceil(gewitter ? 2 : 2 + z(0, 9)), gewitter, wind: rund(klemm(2 + z(0, 4.4) + (nass ? z(0, 3.5) : 0) + (gewitter ? 4 : 0), 1, 16), 1), sonne, fehl: z(-1, 1), hagel };
  }
  W.heute = () => S.wetter[0];
  W.prognose = (i) => { /* je weiter weg, desto ungenauer */
    const w = S.wetter[i], u = i / 6;
    const regen = Math.max(0, w.regen * (1 + w.fehl * u) + (Math.abs(w.fehl) > .72 ? w.fehl * u * 4 : 0));
    return { tag: w.tag, regen: rund(regen), max: Math.round(w.max + w.fehl * u * 4), min: Math.round(w.min + w.fehl * u * 3), sonne: w.sonne, gewitter: w.gewitter && u < .7, wind: Math.round(w.wind) };
  };
  W.regnet = (h = S.std, w = W.heute()) => w.regen > .3 && h >= w.von && h < w.von + w.dauer;
  W.wind = (h = S.std) => rund(W.heute().wind * (.42 + .58 * Math.max(0, Math.sin(Math.PI * klemm((h - 5) / 16, 0, 1)))), 1);
  W.temp = (h = S.std) => { const w = W.heute(); return rund(w.min + (w.max - w.min) * Math.max(0, Math.sin(Math.PI * klemm((h - 5) / 19, 0, 1))), 1); };

  /* ---------- Feld ---------- */
  const feld = W.feld = (id) => S.felder.find((f) => f.id === id);
  const stamm = W.stamm = (f) => D.FELDER.find((x) => x.id === f.id);
  const kult = W.kult = (f) => (f.k ? D.KULTUR[f.k.art] : null);
  W.phSoll = (f) => ({ sand: 6, lehm: 6.4, loess: 6.8, ton: 6.8 })[f.boden];
  /* Ernten seit derselben Kultur: 1 = stand direkt davor */
  W.abstand = (f, art) => { const i = f.folge.indexOf(art); return i < 0 ? 9 : i + 1; };
  W.vorfrucht = (f) => f.folge.find((x) => x !== 'senf') || null;
  const bbch = W.bbch = (f, tag = S.tag) => {
    const k = f.k; if (!k) return 0;
    const p = k.ph; if (tag < p[0][0]) return Math.max(0, rund(9 * (tag - k.saat) / (p[0][0] - k.saat)));
    for (let i = 1; i < p.length; i++) if (tag < p[i][0]) return Math.round(p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (tag - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
    return p.at(-1)[1];
  };
  W.reif = (f) => f.k && kult(f).ertrag > 0 && S.tag >= f.k.reif - (kult(f).roden ? 5 : 6);
  W.phasenName = (f) => {
    if (!f.k) return { stoppel: 'Stoppel', grub: 'gegrubbert', pflug: 'gepflügt', bett: 'Saatbett fertig' }[f.z];
    const b = bbch(f), a = kult(f).art; if (f.k.tot) return 'abgestorben';
    if (b < 9) return 'gesät';
    if (a === 'getreide') return b < 21 ? 'Blätter erscheinen' : b < 31 ? 'Bestockung' : b < 39 ? 'Schossen' : b < 51 ? 'Fahnenblatt' : b < 61 ? 'Ährenschieben' : b < 71 ? 'Blüte' : b < 87 ? 'Kornbildung' : 'reif';
    if (a === 'raps') return b < 20 ? 'Rosette' : b < 50 ? 'Längenwachstum' : b < 61 ? 'Knospen' : b < 70 ? 'Blüte' : b < 87 ? 'Schoten' : 'reif';
    if (a === 'mais') return b < 20 ? 'junge Pflanzen' : b < 51 ? 'Längenwachstum' : b < 70 ? 'Blüte' : b < 87 ? 'Kolbenbildung' : 'reif';
    if (a === 'bohne') return b < 31 ? 'junge Pflanzen' : b < 60 ? 'Längenwachstum' : b < 70 ? 'Blüte' : b < 87 ? 'Hülsen' : 'reif';
    if (a === 'kartoffel') return b < 31 ? 'junge Stauden' : b < 60 ? 'Reihen schließen' : b < 70 ? 'Blüte' : b < 86 ? 'Knollen wachsen' : 'rodereif';
    if (a === 'ruebe') return b < 31 ? 'junge Pflanzen' : b < 39 ? 'Reihen schließen' : b < 47 ? 'Rübenwachstum' : 'erntereif';
    return b < 31 ? 'junge Pflanzen' : b < 60 ? 'wächst' : 'blüht';
  };

  function neuFeld(id) {
    const s = D.FELDER.find((x) => x.id === id), b = D.BODEN[s.boden];
    return { id, boden: s.boden, phWert: s.ph, z: 'stoppel', k: null, folge: [], ober: 60, tief: 70, druck: .12, samen: .3, unkraut: 0, humus: 1, nmin: z(...b.nmin), nass: 0, frostwechsel: 0, zuensler: 0, akte: [], boni: 0, stand: 0, proben: {}, wartet: null, stoppelSeit: S.tag };
  }
  function pflanze(f, art, tag, opt) {
    const K = D.KULTUR[art], js = jahrStart(tag), h = tag - js, v = klemm((h - K.saat[2]) * .22, -6, 14);
    const auf = tag + K.auf;
    let vor = auf;
    const ph = [[auf, 10]].concat(K.ph.map(([x, b]) => { vor = Math.max(vor + 3, js + x + Math.round(v)); return [vor, b]; }));
    f.k = { art, saat: tag, ph, reif: ph.at(-1)[0], koerner: opt.koerner, tiefe: opt.tiefe, cover: opt.cover ?? 1, doppelt: opt.doppelt ?? 0, dichte: null, n: [], nEff: 0, s: 0, faelle: [], geprueft: [], unnoetig: [], lager: 0, stress: 0, regenSchoss: 0, feuchtTage: 0, guss: 0, frueh: Math.max(0, K.saat[2] - h), spaet: Math.max(0, h - K.saat[1]), zufrueh: Math.max(0, K.saat[0] - h), kf: 40, auswuchs: 0, ausfall: 0, nfehlt: 0, z: f.z, bettGuete: opt.guete ?? .9 };
    f.proben = {}; f.gewartet = 0;
  }
  const notiz = W.notiz = (f, text) => { f.akte.unshift([S.tag, text]); if (f.akte.length > 40) f.akte.length = 40; };
  const melde = W.melde = (text, wichtig) => { S.post.unshift({ tag: S.tag, text, neu: 1 }); if (S.post.length > 40) S.post.length = 40; if (wichtig) S.halt = true; };

  /* Nmin, den die Pflanze im Frühjahr vorfindet */
  W.nVorrat = (f) => f.nmin;
  W.nAbschlag = (f) => ({ raps: 10, bohne: 10, ruebe: 10 })[W.vorfrucht(f)] || 0;
  const nBedarf = (f) => kult(f).n * (f.k.bedarf ??= z(.95, 1.05));
  const nQuote = W.nQuote = (f) => { const b = nBedarf(f); return b ? (f.nmin + W.nAbschlag(f) + f.k.nEff) / b : 1; };

  /* ---------- Ein Tag auf dem Feld ---------- */
  function feldTag(f, w) {
    const B = D.BODEN[f.boden], h = ht(), m = monat(S.tag), k = f.k, K = kult(f);
    let b = k ? bbch(f) : 0;
    const decke = !k || b < 10 ? .45 : b < 30 ? .7 : b < 87 ? 1.08 : .5;
    const et = D.KLIMA.et[m] * (.5 + w.sonne) * klemm(1 + (w.t - D.KLIMA.t[m]) * .05, .4, 1.6) * decke;
    // Krume
    f.ober += (w.regen - et * .62) / B.ober * 100;
    if (f.ober > 84) { const weg = (f.ober - 84) * B.sick; f.ober -= weg; f.tief += weg * B.ober / B.tief; }
    if (f.ober > 112) f.ober = 112;
    f.ober = Math.max(6, f.ober);
    // Wurzelraum
    f.tief -= et * .38 / B.tief * 100; if (f.ober < 40) f.tief -= et * .3 / B.tief * 100;
    if (f.tief > 100) f.tief = 100; f.tief = Math.max(8, f.tief);
    f.nass = klemm(f.nass + (f.ober > 90 ? 1 : -1.2), 0, 30);
    // Frost
    f.frost = klemm((f.frost || 0) + (w.t < -.5 ? 1 : w.t > 1 ? -1.6 : -.3), 0, 6);
    if (h > 110 && h < 235 && w.min < -2 && w.max > 1.5) f.frostwechsel++;
    if (h === 240) f.frostwechsel = 0;
    // Stickstoff im Boden: Herbst bringt Nachschub, Winterregen wäscht aus
    if (h === 184) {
      f.nmin = z(...B.nmin) + (f.humus - 1) * 25 + (f.ueberSenf ? 16 : 0) + (W.vorfrucht(f) === 'bohne' ? 12 : 0) - (k && k.art === 'raps' ? 14 : 0) + (f.herbstN || 0) * .25;
      f.herbstN = 0; f.ueberSenf = 0; f.proben.labor = null;
      f.druck = Math.max(.02, f.druck - .06);
    }
    // Ausfall, Unkraut auf leerem Acker
    if (!k && (f.z === 'stoppel' || f.z === 'grub') && w.t > 6) f.unkraut = klemm(f.unkraut + .004, 0, .7);
    if (!k) return;

    if (k.art === 'senf' && !k.tot && w.min < -5 && b > 12) { k.tot = S.tag; f.ueberSenf = 1; melde(`${stamm(f).name}: Der Senf ist abgefroren.`); }
    if (k.tot) return;
    const T = S.tag - k.saat;
    if (T <= 14) { if (w.regen > 12) k.guss = Math.max(k.guss, w.regen); if (f.ober > 72) k.feuchtTage++; k.obMin = Math.min(k.obMin ?? 200, f.ober); }
    if (T > 6 && T < 45 && w.regen > 2) k.feuchtTage += .4;
    if (S.tag === k.ph[0][0]) auflauf(f);
    if (b >= 10 && b < 31 && w.t > 5) f.unkraut = klemm(f.unkraut + f.samen * .02, 0, 1);
    if (b >= 28 && b < 45) k.regenSchoss += w.regen;
    // Wasser
    if (b >= 31 && b < 78 && f.tief < 34) k.stress += (34 - f.tief) / 34 * .0068 * (K.durst || 1);
    if (w.hagel && bbch(f) >= 30 && bbch(f) < 92 && !k.tot) { k.hagel = 1 - (1 - (k.hagel || 0)) * (1 - w.hagel * (K.roden ? .5 : 1)); melde(`${stamm(f).name}: Hagel hat etwa ${Math.round(w.hagel * (K.roden ? .5 : 1) * 100)} % zerschlagen.`, 1); }
    if (k.art === 'kartoffel') k.nassTage = klemm((k.nassTage || 0) + (w.regen > 1 && w.t > 9 && w.t < 23 ? 1 : -.45), 0, 7);
    if (K.n) k.nfehlt = klemm(1 - (f.nmin + W.nAbschlag(f) + k.nEff) / (nBedarf(f) * klemm((b - 8) / 45, .15, 1)), 0, 1);
    // Lager
    if (K.art === 'getreide' && b >= 57 && (w.regen > 11 || w.wind > 9)) {
      const neigung = .05 + Math.max(0, nQuote(f) - 1.03) * 2.6 + Math.max(0, (k.dichte || 1) - 1.2) * 1.1 - (k.wachs ? .22 : 0);
      if (z() < neigung * 1.3) { const vor = k.lager; k.lager = klemm(k.lager + z(.12, .4), 0, 1); if (vor < .1) melde(`${stamm(f).name}: Nach dem Unwetter liegt ein Teil vom ${K.name === 'Braugerste' ? 'Bestand' : K.name} flach.`, 1); }
    }
    // Reife und Kornfeuchte
    if (K.ertrag && !K.roden && b >= 80) {
      const ueber = S.tag - k.reif;
      if (K.art === 'mais') k.kf = klemm(33 - Math.max(0, ueber) * .45, 21, 40) + (ueber < 0 ? -ueber * .8 : 0) + Math.min(2, w.regen * .2);
      else {
        const ziel = (K.art === 'raps' ? 7.4 : K.art === 'bohne' ? 14 : 12.6) + (ueber < 0 ? -ueber * 1.6 : 0);
        k.kfB = (k.kfB ?? ziel + 8) + (ziel - (k.kfB ?? ziel + 8)) * (.22 + .4 * w.sonne) * (w.regen > 1 ? .2 : 1) + Math.min(7, w.regen * .75) + k.lager * w.regen * .1;
        k.kfB = klemm(k.kfB, ziel - .6, Math.max(ziel, 30)); k.kf = k.kfB;
      }
      if (ueber === 0) melde(`${stamm(f).name}: ${K.name} ist reif.`, 1);
      if (ueber > 8) k.ausfall = klemm(k.ausfall + (K.art === 'raps' ? .016 : .006) * (w.wind > 7 ? 2 : 1), 0, .85);
      if (K.art === 'getreide' && ueber > 2 && w.regen > 5) k.auswuchs = klemm(k.auswuchs + .14 + k.lager * .15, 0, 1);
    }
    if (K.roden && S.tag === k.reif) melde(`${stamm(f).name}: Die ${K.art === 'ruebe' ? 'Zuckerrüben' : 'Kartoffeln'} können gerodet werden.`, 1);
    if (K.roden && S.tag > k.reif && w.min < -5) k.ausfall = klemm(k.ausfall + .08, 0, .9);
    if (K.ertrag && S.tag > k.reif + 95 && !k.verdorben) { k.verdorben = 1; k.ausfall = .9; melde(`${stamm(f).name}: ${K.name} ist auf dem Feld verdorben.`, 1); }
    faelleTag(f, w, b, h);
  }

  function auflauf(f) {
    const k = f.k, K = kult(f), d = k.tiefe, [a, e] = K.tiefe;
    let q = k.bettGuete;
    const fern = d < a ? a - d : d > e ? d - e : 0;
    q *= klemm(1 - fern * (K.art === 'raps' ? .3 : .17), .1, 1);
    k.fernTiefe = d < a ? -1 : d > e ? 1 : 0;
    if ((k.obMin ?? 60) < 24) q *= d > e ? .9 : .72;
    if (f.ober > 95) q *= .75;
    if (k.gewalzt) q *= 1.07;
    if (K.art === 'mais' && ht(k.saat) < 255) q *= .65;
    k.auflauf = klemm(q, .02, .98);
    k.dichte = k.koerner * k.auflauf / (K.koerner * .88);
    f.unkraut = klemm(f.unkraut * .3 + f.samen * .16 + (k.frueh > 6 && K.winter && K.art === 'getreide' ? .06 : 0), 0, 1);
    melde(`${stamm(f).name}: ${K.kurz || K.name} läuft auf.`, 1);
  }

  /* ---------- Krankheiten, Mangel, Schädlinge ---------- */
  W.schwelle = (f, c) => { const F = FALL[c.id]; if (!F.n) return 0; if (c.id === 'mehltau' && f.k.art === 'gerste') return 50; if (c.id === 'glanz' && (f.k.dichte < .7 || W.nQuote(f) < .5)) return 5; return F.n[2]; };
  W.ueber = (f, c) => !FALL[c.id].n || c.n >= W.schwelle(f, c);
  function faelleTag(f, w, b, h) {
    const k = f.k;
    for (const F of Object.values(FALL)) {
      if (!F.k.includes(k.art) || k.geprueft.includes(F.id) || b < F.b[0]) continue;
      if (b > F.b[1] || (F.h && h > F.h[1])) { continue; }
      if (F.h && h < F.h[0]) continue;
      if (F.wenn && !F.wenn(f, w)) continue;
      if (k.faelle.some((c) => S.tag - c.seit < 9)) continue; // nie zwei am selben Tag
      k.geprueft.push(F.id);
      if (F.id === 'krautfaeule') k.nassTage = 0;
      if (z() > F.p) continue;
      const c = { id: F.id, seit: S.tag, staerke: z(.65, 1), schaden: 0, n: F.n ? Math.round(F.n[0] + (F.n[1] - F.n[0]) * z() ** 1.15) : 0 };
      k.faelle.push(c);
      if (F.kopf) melde(`${stamm(f).name}: ${D.KULTUR[k.art].kurz || D.KULTUR[k.art].name} ${F.kopf}`, 1);
    }
    for (const c of k.faelle) {
      const F = FALL[c.id]; if (F.wieder && c.geheilt && !c.frei && S.tag - c.geheilt > F.wieder) { c.frei = c.aus = 1; k.geprueft = k.geprueft.filter((x) => x !== c.id); }
      if (c.aus || !W.ueber(f, c)) continue;
      const t = S.tag - c.seit; if (t > F.dauer) { c.aus = 1; continue; }
      c.schaden += F.max * c.staerke / F.dauer * (1 - (c.wirk || 0));
    }
  }
  W.offeneFaelle = (f) => (f.k ? f.k.faelle.filter((c) => S.tag - c.seit < FALL[c.id].dauer + 12 && !(c.wirk > .6 && S.tag - c.geheilt > 9)) : []);

  function behandle(f, was, wirk) {
    const k = f.k, b = bbch(f); let traf = false;
    for (const c of k.faelle) {
      const F = FALL[c.id];
      if (!F.heilt.includes(was) || c.aus) continue;
      if (F.bis && b > F.bis) { c.zuspaet = was; traf = true; continue; }
      if (!W.ueber(f, c)) continue;
      traf = true; c.wirk = Math.max(c.wirk || 0, wirk * (F.nurStopp || .94)); c.geheilt = S.tag; c.womit = was;
    }
    return traf;
  }

  /* ---------- Befunde ---------- */
  const text = (x, n) => (typeof x === 'function' ? x(n) : x);
  W.befund = (f, art) => {
    const k = f.k, faelle = W.offeneFaelle(f), b = k ? bbch(f) : 0, aus = { text: [], bild: {} };
    const nimm = (feld2) => faelle.forEach((c) => { const t = text(FALL[c.id][feld2], c.n); if (t) { aus.text.push(t); Object.assign(aus.bild, FALL[c.id].bild); } });
    if (art === 'blick') {
      if (!k) aus.text.push({ stoppel: 'Stoppeln und Stroh, dazwischen Ausfallgetreide.', grub: 'Stroh und Erde sind durchmischt, die Oberfläche ist grob.', pflug: 'Saubere Furchen, das Stroh ist verschwunden.', bett: 'Fein und eben, bereit für die Saat.' }[f.z]);
      else if (k.tot) aus.text.push('Die Pflanzen sind braun und liegen flach.');
      else if (b < 9) aus.text.push('Noch ist nichts zu sehen, nur die Reihen der Säschare.');
      nimm('blick');
      if (k && b >= 9 && !aus.text.length) aus.text.push('Der Bestand sieht gleichmäßig und gesund aus.');
      if (k && k.dichte && k.dichte < .6 && b < 35) aus.text.push('Er steht dünn, zwischen den Pflanzen ist viel Erde zu sehen.');
      if (k && k.dichte > 1.4 && b < 60) aus.text.push('Er steht sehr dicht.');
      if (f.unkraut > .3) aus.text.push('Zwischen den Reihen steht viel Unkraut.');
      if (k && k.lager > .1) aus.text.push(`Etwa ${Math.round(k.lager * 100)} % der Halme liegen am Boden.`);
      if (k && k.auswuchs > .4) aus.text.push('In einigen Ähren keimen schon Körner.');
      if (k && f.tief < 32 && b > 20 && b < 85) aus.text.push('Mittags rollen sich die Blätter ein.');
    }
    if (art === 'lupe') { nimm('lupe'); if (!aus.text.length) aus.text.push(k && b >= 10 ? 'Blätter und Triebe sind sauber. Keine Pusteln, keine Tiere, keine Fraßstellen.' : 'Hier wächst noch nichts, was man untersuchen könnte.'); }
    if (art === 'spaten') {
      nimm('spaten');
      if (!aus.text.length) {
        if (f.druck > .32) { aus.text.push('Ab 20 cm Tiefe liegen feste, waagrechte Platten mit glatten Flächen. Feine Wurzeln laufen darauf seitlich.'); aus.bild = { boden: 'platte', wurzel: 'knick' }; }
        else aus.text.push('Runde Krümel, viele Regenwurmgänge. Die Wurzeln gehen gerade nach unten.');
      }
      aus.text.push(f.tief < 35 ? 'In der Tiefe ist der Boden staubtrocken.' : f.tief < 60 ? 'In der Tiefe ist noch Feuchte da.' : 'In der Tiefe ist der Boden gut feucht.');
    }
    if (art === 'gelb') { faelle.forEach((c) => { const t = text(FALL[c.id].gelb, c.n); if (t) aus.text.push(t); }); if (!aus.text.length) aus.text.push('Nur ein paar Fliegen, keine Schadkäfer.'); }
    if (art === 'labor') {
      const L = { N: k && kult(f).n ? klemm(4.4 - (k.nfehlt || 0) * 2.8, 1.6, 5) : 4.4, S: k && k.art === 'raps' ? .62 : .38, Mn: 52, P: .41 };
      faelle.forEach((c) => Object.assign(L, FALL[c.id].labor || {}));
      return { nmin: Math.round(f.nmin), ph: rund(f.phWert, 1), blatt: k && b >= 13 && b < 75 ? L : null };
    }
    return aus;
  };
  W.kneten = (f) => {
    const o = f.ober;
    if (f.frost > 1.5) return { d: 0, text: 'Die Erde ist gefroren, der Spaten klingt.', st: 'frost' };
    if (o > 97) return { d: 1, text: 'Zwischen den Fingern quillt Wasser heraus, die Erde schmiert.', st: 'nass' };
    if (o > 82) return { d: .75, text: 'Die Rolle wird dünn wie ein Schnürsenkel und glänzt.', st: 'feucht' };
    if (o > 70) return { d: .5, text: 'Die Rolle hält bis etwa Bleistiftdicke, dann reißt sie.', st: 'grenz' };
    if (o > 26) return { d: .25, text: 'Die Rolle zerbröselt, bevor sie bleistiftdünn ist.', st: 'gut' };
    return { d: 0, text: 'Die Erde rieselt trocken durch die Finger.', st: 'trocken' };
  };
  W.zaehlen = (f) => {
    const k = f.k, pfl = k && k.dichte ? k.dichte * kult(f).koerner * .88 * z(.95, 1.05) : 0;
    const u = f.unkraut, gras = kult(f)?.winter ? u * 62 : u * 18;
    return { pfl: pfl > 20 ? Math.round(pfl) : rund(pfl, 1), gras: Math.round(gras * z(.9, 1.1)), kraut: Math.round(u * 118 * z(.9, 1.1)) };
  };
  W.kornfeuchte = (f, h = S.std) => f.k.kf + (h < 11 ? (11 - h) * .75 : h > 20 ? .8 : 0) + (W.regnet(h) ? 4 : 0);

  /* ---------- Arbeiten ---------- */
  W.ps = () => Math.max(...D.TRAKTOR.filter((t) => S.traktor.includes(t.id)).map((t) => t.ps));
  W.maschine = (art) => D.MASCHINE.filter((m) => m.art === art && S.masch.includes(m.id) && m.ps <= W.ps()).sort((a, b) => b.b - a.b)[0] || null;
  W.hat = (id) => S.extra.includes(id);
  W.stunden = (f, m) => Math.max(.3, stamm(f).ha / (m.b * m.v * .1 * .78));
  W.arbeiten = (f) => {
    const l = f.k && !f.k.tot && W.reif(f) ? ['ernte'] : [];
    if (f.k && !f.k.tot) return l.concat(['streuer', 'spritze', 'regen', 'walze', 'striegel', 'grubber', 'pflug']);
    return ['grubber', 'pflug', 'bett', 'saat', 'walze', 'tief', 'streuer', 'spritze'];
  };
  /* Nur was wirklich nicht geht, wird gesperrt. Unklug ist erlaubt. */
  W.sperre = (f, art) => {
    const B = ['pflug', 'grubber', 'bett', 'saat', 'tief', 'striegel', 'walze'];
    if (f.wartet) return `Hier kommt am ${W.datumText(f.wartet.tag)} der Lohnunternehmer.`;
    if (B.includes(art) && f.frost > 1.5) return 'Der Boden ist gefroren.';
    if (art !== 'ernte' && f.ober > 103) return 'Der Schlepper würde im Schlamm versinken.';
    if (art === 'saat' && f.k && !f.k.tot) return 'Hier wächst schon etwas.';
    if (art === 'saat' && (f.z === 'stoppel' || f.k?.tot)) return 'Zwischen Stroh und Stoppeln verstopfen die Säschare.';
    if (art === 'ernte') {
      if (kult(f).roden) return f.ober > 103 ? 'Der Roder würde im Schlamm versinken.' : null;
      if (f.ober > 105) return 'Der Drescher würde im Schlamm versinken.';
      if (W.regnet()) return 'Bei Regen verstopft das Stroh die Trommel.';
      const kf = W.kornfeuchte(f); if (kf > (kult(f).art === 'mais' ? 38 : 22)) return kf - f.k.kf > 2 ? 'Der Bestand ist nass, das Stroh wickelt sich um die Trommel.' : 'Das Korn ist noch weich und lässt sich nicht dreschen.';
    }
    if (art === 'regen') return f.frost > .5 || W.temp() < 3 ? 'Bei Frost platzen die Rohre.' : W.maschine('regen') ? null : 'Dafür brauchst du eine Beregnungsmaschine und einen Schlepper davor.';
    if (art === 'spritze' && W.regnet()) return 'Es regnet, die Brühe läuft vom Blatt.';
    return null;
  };
  const druckZu = (f, last, m = 1) => { if (f.ober > 80) f.druck = klemm(f.druck + ((f.ober - 80) / 24) ** 1.2 * .085 * last * m, 0, 1); };

  /* Wirkung einer Arbeit. r: {anteil, doppelt} aus der Fahrt, opt: Einstellungen */
  W.tue = (f, art, r, opt) => { konto = f; try { const b = tue(f, art, r, opt); if (W.beiTat) W.beiTat(f, art, b); return b; } finally { konto = null; } };
  const tue = (f, art, r, opt = {}) => {
    const m = opt.maschine || { last: 1 }, a = klemm(r.anteil, 0, 1), dop = r.doppelt || 0, ha = stamm(f).ha, B = D.BODEN[f.boden];
    druckZu(f, m.last * (W.ps() > 120 ? 1.15 : 1));
    if (['pflug', 'grubber', 'bett', 'tief'].includes(art)) {
      if (f.k) { if (f.k.art === 'senf') f.humus = Math.min(1.5, f.humus + .1); else if (!f.k.tot) notiz(f, `${kult(f).name} umgebrochen`); f.folge.unshift(f.k.art); f.k = null; if (f.z !== 'pflug') f.z = 'stoppel'; f.proben = {}; }
      const nass = f.ober > 82;
      if (art === 'pflug') { f.z = 'pflug'; f.samen = klemm(f.samen * (1 - .5 * a), .05, 1); f.unkraut *= 1 - .92 * a; if (a > .8) f.zuenslerHier = 0; f.humus = Math.max(.8, f.humus - .015); f.schmier = nass; }
      if (art === 'grubber') { if (f.z !== 'pflug') f.z = 'grub'; if (f.unkraut > .04) f.samen = klemm(f.samen * (1 - .16 * a), .05, 1); f.unkraut *= 1 - .75 * a; f.schmier = nass; f.gruben = (f.gruben || 0) + 1; if (f.zuenslerHier) f.zuenslerHier = Math.max(0, f.zuenslerHier - .35); }
      if (art === 'bett') { f.z = f.z === 'stoppel' ? 'grub' : 'bett'; f.unkraut *= 1 - .6 * a; f.bettNass = nass; f.bettA = a; f.bettAlt = S.tag; }
      if (art === 'tief') { if (f.ober < 62 && f.tief < 72) f.druck = Math.max(.04, f.druck * (1 - .75 * a)); else f.tiefNass = S.tag; if (f.z === 'stoppel') f.z = 'grub'; }
      notiz(f, `${{ pflug: 'Gepflügt', grubber: 'Gegrubbert', bett: 'Saatbett bereitet', tief: 'Tief gelockert' }[art]}${a < .97 ? ` (${Math.round(a * 100)} % der Fläche)` : ''}`);
    }
    if (art === 'walze') {
      const k = f.k;
      if (k && bbch(f) < 31) { if (ht() > 184 && k.saat < S.tag - 60) k.gewalzt2 = 1; else k.gewalzt = 1; behandle(f, 'walze', a * (f.ober > 80 ? .4 : 1)); }
      else if (k && bbch(f) >= 32 && !k.tot) { k.gequetscht = .12; }
      notiz(f, 'Gewalzt');
    }
    if (art === 'striegel') {
      const k = f.k, b = k ? bbch(f) : 0, trocken = f.ober < 68;
      f.unkraut *= 1 - a * (trocken ? .5 : .22) * (b < 30 ? 1 : .4);
      if (k && !k.tot) { behandle(f, 'striegel', a); if (b >= 9 && b < 12) k.dichte *= .88; if (b > 34 && kult(f).art !== 'mais') k.gequetscht = .06; }
      notiz(f, 'Gestriegelt');
    }
    if (art === 'saat') {
      const q = ({ bett: .93, grub: .74, pflug: .66 }[f.z] || .6) * (f.bettNass || f.schmier ? .87 : 1) * (f.z === 'bett' ? .7 + .3 * (f.bettA ?? 1) : 1);
      const lager = S.sack[opt.kultur], kosten = opt.kgha * ha * D.KULTUR[opt.kultur].saatgut * (1 + dop * .9);
      zahle(kosten, 'Saatgut');
      pflanze(f, opt.kultur, S.tag, { koerner: opt.kgha / lager.tkm * lager.keim, tiefe: opt.tiefe, cover: a, doppelt: dop, guete: q });
      f.unkraut *= .5; f.gruben = 0; f.schmier = f.bettNass = false; f.zuensler = 0;
      if (opt.kultur === 'mais') f.zuensler = S.zuensler > .3 ? 1 : 0;
      S.sack[opt.kultur] = neuerSack(opt.kultur);
      notiz(f, `${D.KULTUR[opt.kultur].kurz || D.KULTUR[opt.kultur].name} gesät, ${W.zahl(opt.kgha, opt.kgha < 10 ? 1 : 0)} kg/ha, ${W.zahl(opt.tiefe, 1)} cm tief`);
    }
    if (art === 'regen') {
      zahle(ha * 68, 'Beregnung'); f.ober += 25 / B.ober * 100; if (f.ober > 92) { f.tief = Math.min(100, f.tief + (f.ober - 92) * B.ober / B.tief); f.ober = 92; }
      if (f.k) { f.k.nassTage = (f.k.nassTage || 0) + .8; if (bbch(f) >= 28 && bbch(f) < 45) f.k.regenSchoss += 8; } notiz(f, '25 mm beregnet');
    }
    if (art === 'streuer') duenge(f, opt, a, dop, ha);
    if (art === 'spritze') spritze(f, opt, a, dop, ha);
    if (art === 'ernte') return ernte(f, a, opt, m);
    return null;
  };
  function duenge(f, opt, a, dop, ha) {
    const M = D.MITTEL[opt.mittel], menge = opt.menge || 0, h = ht(), k = f.k && !f.k.tot ? f.k : null, b = k ? bbch(f) : 0;
    zahle((M.ha || M.kg * menge) * ha * (a + dop * .8), M.name.replace(/ \(.*/, ''));
    if (opt.mittel === 'kalk') { f.phWert = Math.min(7.6, f.phWert + menge / 1000 * D.BODEN[f.boden].kalk * a); if (k) behandle(f, 'kalk', a); notiz(f, `${W.zahl(menge)} kg/ha Kalk gestreut`); return; }
    if (opt.mittel === 'schneck') { if (k && !behandle(f, 'schneck', a)) k.unnoetig.push('schneck'); notiz(f, 'Schneckenkorn gestreut'); return; }
    const n = menge * M.n, s = menge * (M.s || 0);
    let grund = null;
    if (f.frost > 1.5 || f.ober > 97) grund = 'Stickstoff auf gefrorenen oder wassergesättigten Boden gestreut';
    else if (h < 184) {
      const darf = h <= 61 && k && (k.art === 'raps' || k.art === 'senf' || (k.art === 'gerste' && D.KULTUR[W.vorfrucht(f)]?.art === 'getreide')) && (k.herbst || 0) + n <= 62;
      const vorErnte = k && b >= 31 && kult(f).ertrag;
      if (!darf && !vorErnte) grund = 'Stickstoff in der Sperrfrist gestreut';
    }
    if (grund && n > 0) S.verstoss.push(grund);
    if (k) {
      let eff = .93; const sand = f.boden === 'sand';
      if (h < 184) { eff = .3; k.herbst = (k.herbst || 0) + n; f.herbstN = (f.herbstN || 0) + n; }
      else if (h < 200) eff = .8; else if (b > 65) eff = .25; else if (b > 55) eff = .6;
      if (n > 95 && sand) eff *= .85;
      if (f.ober < 22) eff *= .88;
      k.nEff += n * eff * a; k.n.push([S.tag, n, b]); k.s += s * a;
      if (b >= 37 && b < 66) k.spaetN = (k.spaetN || 0) + n;
      if (dop > .15 && n > 30) k.streifen = Math.max(k.streifen || 0, dop);
      for (const w of [opt.mittel]) behandle(f, w, a * (w === 'ssa' && menge * M.s < 12 ? .4 : 1));
    } else if (h >= 184) { f.nmin += n * .85 * a; } else f.herbstN = (f.herbstN || 0) + n;
    notiz(f, `${W.zahl(menge)} kg/ha ${opt.mittel === 'harn' ? 'Harnstoff' : opt.mittel.toUpperCase()} gestreut (${Math.round(n)} kg N${s ? `, ${Math.round(s)} kg S` : ''})`);
  }
  function spritze(f, opt, a, dop, ha) {
    const M = D.MITTEL[opt.mittel], k = f.k && !f.k.tot ? f.k : null, b = k ? bbch(f) : 0, id = opt.mittel, wo = W.wind(opt.std), t = W.temp(opt.std);
    zahle(M.ha * ha * (a + dop), M.name);
    let wirk = a; const gruende = [];
    if (wo > 5) { wirk *= .65; gruende.push(`Beim Spritzen (${M.name}) wehten ${W.zahl(wo, 1)} m/s, ein Teil ist abgetrieben.`); S.verstoss.push('Bei zu viel Wind gespritzt'); }
    if (t > 25) { wirk *= .75; gruende.push(`Beim Spritzen (${M.name}) waren es ${Math.round(t)} °C, Tropfen sind verdunstet.`); }
    const w = W.heute(), regenDanach = w.regen > 1.5 && w.von + w.dauer > S.std && w.von < S.std + 4;
    if (regenDanach) { wirk *= .45; gruende.push(`Kurz nach dem Spritzen (${M.name}) hat Regen das Mittel abgewaschen.`); }
    if (k) k.fehler = (k.fehler || []).concat(gruende);
    if (id.startsWith('herb')) {
      if (k && !M.fuer.includes(k.art)) { k.verbrannt = Math.max(k.verbrannt || 0, .85 * a); melde(`${stamm(f).name}: Nach dem Spritzen kringeln sich die Blätter.`, 1); }
      else { const g = !k || b < 30 ? .93 : b < 38 ? .6 : .2; f.unkraut *= 1 - g * wirk; }
    } else if (k) {
      if (id === 'wachs') { if (M.fuer.includes(k.art) && b >= 29 && b <= 39) { k.wachs = 1; if (f.tief < 38) k.gequetscht = .05; } else k.unnoetig.push('wachs'); }
      else { if (id === 'fungi' && k.art === 'kartoffel' && wirk > .5) k.belag = S.tag; if (!behandle(f, id, wirk) && !(id === 'fungi' && k.art === 'kartoffel')) k.unnoetig.push(id); }
      const blueht = (k.art === 'raps' && b >= 60 && b < 70) || (['bohne', 'kartoffel'].includes(k.art) && b >= 60 && b < 70) || (k.art === 'senf' && b >= 58);
      if (id === 'insekt' && blueht && opt.std < 19) { S.verstoss.push('Bienengefährliches Mittel bei Bienenflug in blühenden Bestand gespritzt'); k.bienen = 1; }
      if (id === 'insekt') f.nuetzling = S.tag;
    }
    notiz(f, `${M.name} gespritzt, Wind ${W.zahl(wo, 1)} m/s`);
  }

  /* ---------- Ertrag ---------- */
  W.ertrag = (f) => {
    const k = f.k, K = kult(f), B = D.BODEN[f.boden], g = [];
    let y = K.ertrag * B.guete * (f.jahrgang ??= z(1, 1.13));
    const mal = (faktor, name, text) => { if (faktor < .985 || faktor > 1.015) g.push({ v: faktor - 1, name, text }); y *= faktor; };
    if (K.winter && k.saat - jahrStart(k.saat) > 170) mal(.12, 'Keine Kälte', 'Winterungen schossen erst, wenn sie Wochen mit Kälte erlebt haben. Im Frühjahr gesät bleiben sie Gras.');
    else if (k.spaet) mal(klemm(1 - k.spaet * .011, .25, 1), 'Zu spät gesät', `Die Saat kam ${k.spaet} Tage nach dem Ende der üblichen Zeit. Der Bestand hatte zu wenig Zeit für Triebe und Wurzeln.`);
    else if (k.zufrueh) mal(klemm(1 - k.zufrueh * .012, .4, 1), 'Zu früh gesät', `Die Saat lag ${k.zufrueh} Tage vor der üblichen Zeit.`);
    mal(klemm(k.cover, .1, 1) < .985 ? k.cover : 1, 'Lücken beim Säen', `${Math.round((1 - k.cover) * 100)} % der Fläche hat die Sämaschine nicht erreicht.`);
    const d = k.dichte ?? 1;
    if (d < .92) mal(1 - ({ getreide: .55, raps: .4, bohne: .7, mais: .9, ruebe: .85, kartoffel: .7 }[K.art] || .6) * (1 - d) ** 1.35, 'Bestand zu dünn', `Nur ${W.zahl(k.dichte * K.koerner * .88, K.koerner < 20 ? 1 : 0)} Pflanzen je m², gut wären etwa ${W.zahl(K.koerner * .88, K.koerner < 20 ? 1 : 0)}. ${k.koerner < K.koerner * .85 ? `Gesät wurden nur ${Math.round(k.koerner)} Körner je m².` : k.fernTiefe ? `Das Korn lag zu ${k.fernTiefe > 0 ? 'tief' : 'flach'}.` : k.bettGuete < .85 ? 'Das Saatbett war zu grob oder zu nass bearbeitet.' : 'Das Wetter nach der Saat war ungünstig.'}`);
    else if (d > 1.22) mal(1 - klemm((d - 1.22) * .28, 0, .3), 'Bestand zu dicht', `Mit ${Math.round(k.koerner)} Körnern je m² nehmen sich die Pflanzen gegenseitig Licht und Wasser.`);
    if (K.n) {
      const q = nQuote(f), dueng = k.n.reduce((s, x) => s + x[1], 0), soll = Math.max(0, K.n - f.nmin - W.nAbschlag(f));
      const satz = `Bedarf ${K.n}, im Boden ${Math.round(f.nmin)}, Vorfrucht ${W.nAbschlag(f)}: Richtig wären rund ${Math.round(soll)} kg N/ha gewesen, gestreut hast du ${Math.round(dueng)}.`;
      if (q < .97) mal(1 - .92 * (1 - q) ** 1.45, 'Zu wenig Stickstoff', satz);
      else { if (q > 1.12) mal(1 - klemm((q - 1.12) * .25, 0, .12), 'Zu viel Stickstoff', satz); else g.push({ v: 0, name: 'Stickstoff passte', text: satz }); if (dueng > soll * 1.12 + 12) k.ueberduengt = Math.round(dueng - soll); }
      if (k.streifen > .15) mal(1 - k.streifen * .15, 'Streifen beim Düngen', `Auf ${Math.round(k.streifen * 100)} % der Fläche hast du doppelt gestreut.`);
    }
    if (k.art === 'raps' && k.s < 20 && !k.faelle.some((c) => c.id === 'schwefel')) mal(.95, 'Wenig Schwefel', 'Der Raps hat kaum Schwefel bekommen. Diesmal ging es knapp gut.');
    const p = K.phMin - f.phWert; if (p > .1) mal(1 - klemm(p * .2, 0, .4), 'Boden zu sauer', `pH ${W.zahl(f.phWert, 1)}, ${K.name} möchte mindestens ${W.zahl(K.phMin, 1)}.`);
    if (f.druck > .16) mal(1 - klemm((f.druck - .1) * .42, 0, .35), 'Verdichteter Boden', 'Die Wurzeln kommen nicht tief genug an Wasser und Nährstoffe. Ursache ist Fahren auf nassem Boden.');
    if (k.stress > .015) mal(1 - klemm(k.stress, 0, .55), 'Trockenheit', `Zwischen Schossen und Kornfüllung fehlte Wasser. ${f.boden === 'sand' ? 'Sandiger Boden speichert wenig.' : 'Dagegen hilft nur ein Boden, den Wurzeln tief erschließen.'}`);
    if (f.unkraut > .12) mal(1 - klemm((f.unkraut - .08) * ({ mais: .95, ruebe: 1.1, kartoffel: .9, bohne: .7 }[K.art] || .5), 0, .85), 'Unkraut', `Rund ${Math.round(f.unkraut * 150)} Unkräuter je m² haben Licht, Wasser und Dünger mitverbraucht.`);
    // Fruchtfolge
    const ab = W.abstand(f, k.art), vf = W.vorfrucht(f);
    if (K.pause && ab <= K.pause) {
      const x = K.pause === 1 ? (k.art === 'weizen' ? .1 : .09) : (K.pause + 1 - ab) / K.pause * .22;
      mal(1 - x, 'Fruchtfolge zu eng', K.pause === 1 ? `${K.name} stand direkt nach sich selbst. Pilze im Boden wie die Schwarzbeinigkeit greifen dann die Wurzeln an.` : `${K.name} stand hier erst vor ${ab} ${ab === 1 ? 'Jahr' : 'Jahren'}. Nötig sind ${K.pause} Jahre Pause, sonst reichern sich Krankheiten im Boden an.`);
    } else if (k.art === 'weizen' && ['raps', 'bohne'].includes(vf)) mal(1.07, 'Gute Vorfrucht', `${D.KULTUR[vf].name} hat einen lockeren, gesunden Boden hinterlassen.`);
    if (f.humus > 1.05 && !K.winter) mal(1 + (f.humus - 1) * .1, 'Zwischenfrucht', 'Die Senfwurzeln haben den Boden über den Winter lebendig gehalten.');
    // Fälle
    const erklaert = new Set();
    for (const c of k.faelle) {
      const F0 = FALL[c.id], F = erklaert.has(c.id) ? { ...F0, warum: 'Noch einmal ausgebrochen.' } : F0, ueber = W.ueber(f, c), mit = c.womit ? (D.MITTEL[c.womit]?.name || D.ARBEIT[c.womit].name) : null;
      const zahl = F.n ? `Gezählt: ${c.n}, Schwelle: ${W.schwelle(f, c)}. ` : '';
      const was = !ueber ? 'Unter der Schwelle, Nichtstun war richtig. ' : mit ? `${mit} am ${W.datumText(c.geheilt)}. ` : c.zuspaet ? 'Die Behandlung kam zu spät. ' : F.heilt.length ? 'Nicht behandelt. ' : '';
      erklaert.add(c.id);
      if (c.schaden > .015) mal(1 - c.schaden, F.name, zahl + was + F.warum); else g.push({ v: 0, name: F.name, text: zahl + was + F.warum });
    }
    if (k.verbrannt) mal(1 - k.verbrannt, 'Falsches Herbizid', 'Das Mittel war nicht für diese Kultur gemacht und hat sie mitvergiftet.');
    if (k.gequetscht) mal(1 - k.gequetscht, 'Pflanzen beschädigt', 'Durch Walzen, Striegeln oder Wachstumsregler zum falschen Zeitpunkt.');
    if (k.lager > .05) mal(1 - k.lager * .34, 'Lager', `${Math.round(k.lager * 100)} % der Halme lagen am Boden. Viel Stickstoff und dichte Bestände machen Halme lang und weich, ein Wachstumsregler zum Schossen festigt sie.`);
    if (k.ausfall > .015) mal(1 - k.ausfall, K.roden ? 'Frost' : 'Zu lange gewartet', K.roden ? 'Strenger Frost hat die Ernte im Boden zerstört.' : `Reif war es am ${W.datumText(k.reif)}. Danach fallen jeden Tag Körner aus.`);
    if (k.hagel) mal(1 - k.hagel, 'Hagel', S.hagelschutz >= S.tag ? 'Die Körner zerschlagen Blätter und Ähren. Die Versicherung ersetzt den Schaden bis auf 8 %.' : 'Die Körner zerschlagen Blätter und Ähren. Dagegen hilft nur eine Hagelversicherung, und die muss vor dem Mai abgeschlossen sein.');
    if (k.unnoetig.length) g.push({ v: 0, name: 'Unnötig ausgebracht', text: `${[...new Set(k.unnoetig)].map((x) => D.MITTEL[x].name).join(', ')}: Zu dem Zeitpunkt gab es nichts, wogegen das hilft. Das hat nur Geld gekostet.` });
    for (const x of k.fehler || []) g.push({ v: 0, name: 'Spritzwetter', text: x });
    return { y, g };
  };

  /* Dreschwerk: Verluste in Anteilen. e: [Trommel, Korb, Wind] */
  W.dreschen = (f, e) => {
    const K = kult(f), o = f.k.dru ??= K.dru.map((x, i) => x * z(.93, 1.07) * (i === 0 ? klemm(1 + (f.k.kf - 14) * .012, .95, 1.08) : 1));
    const [t, k, w] = e.map((x, i) => x / o[i] - 1);
    const bruch = klemm(.006 + Math.max(0, t) ** 1.3 * .7 + Math.max(0, -k) ** 1.4 * .16, 0, .4);
    const drin = klemm(.004 + Math.max(0, -t) ** 1.3 * .75 + Math.max(0, k) ** 1.4 * .2, 0, .5);
    const besatz = klemm(.006 + Math.max(0, -w) ** 1.3 * .3, 0, .3);
    const hinten = klemm(.005 + Math.max(0, w) ** 1.35 * .8, 0, .5);
    return { bruch, drin, besatz, hinten };
  };
  function ernte(f, a, opt, m) {
    const k = f.k, K = kult(f), ha = stamm(f).ha, { y, g } = W.ertrag(f), b = { tag: S.tag, feld: f.id, art: k.art, saat: k.saat, g };
    let dt = y * ha * a; b.basis = K.ertrag * D.BODEN[f.boden].guete;
    if (a < .985) g.push({ v: a - 1, name: 'Stehen gelassen', text: `${Math.round((1 - a) * 100)} % der Fläche hat ${opt.lohn ? 'die Maschine' : 'dein Drescher'} nicht erwischt.` });
    let guete = 1, sorte = K.name, preisText = [];
    if (!K.roden) {
      const v = opt.dru ? W.dreschen(f, opt.dru) : { bruch: .015, drin: .008, besatz: .012, hinten: .01 }, weg = v.drin + v.hinten;
      dt *= 1 - weg;
      if (weg > .02) g.push({ v: -weg, name: 'Dreschverluste', text: `${v.drin > .012 ? `${W.zahl(v.drin * 100, 1)} % blieben in den Ähren: Trommel zu langsam oder Korb zu weit. ` : ''}${v.hinten > .012 ? `${W.zahl(v.hinten * 100, 1)} % flogen hinten hinaus: zu viel Wind.` : ''}` });
      if (v.bruch > .035) { guete *= 1 - v.bruch * .8; preisText.push(`${W.zahl(v.bruch * 100, 1)} % Bruchkorn`); }
      if (v.besatz > .025) { guete *= 1 - v.besatz * 1.1; preisText.push(`${W.zahl(v.besatz * 100, 1)} % Besatz`); }
      b.kf = rund(opt.kf ?? W.kornfeuchte(f), 1);
      const zuviel = Math.max(0, b.kf - K.feucht);
      if (zuviel > .05) { b.trocknen = dt * (.55 + zuviel * .27) * (W.hat('trock') ? .33 : 1); zahle(b.trocknen, 'Trocknung'); dt *= 1 - zuviel / (100 - K.feucht); }
      if (k.art === 'weizen') {
        const q = nQuote(f);
        if (k.auswuchs > .35) { guete *= .86; sorte = 'Futterweizen'; preisText.push('Körner in der Ähre gekeimt'); }
        else if (q > .95 && (k.spaetN || 0) >= 40) { guete *= 1.055; sorte = 'A-Weizen'; preisText.push('13 % Eiweiß durch die späte Stickstoffgabe'); }
        else if (q < .72) { guete *= .94; sorte = 'Futterweizen'; preisText.push('zu wenig Eiweiß'); }
      }
      if (k.art === 'sgerste') {
        const q = nQuote(f), e = 9.6 + Math.max(0, q - .9) * 13 + ((k.spaetN || 0) > 0 ? 1.6 : 0) + k.stress * 6;
        if (e > 11.7 || v.bruch > .05 || k.auswuchs > .3) { guete *= .86; sorte = 'Futtergerste'; preisText.push(e > 11.7 ? `${W.zahl(e, 1)} % Eiweiß, die Mälzerei nimmt höchstens 11,5 %` : 'für die Mälzerei zu beschädigt'); }
      }
    }
    b.dt = rund(dt, 1); b.dtha = rund(dt / ha, 1); b.guete = rund(guete, 3); b.sorte = sorte; b.preisText = preisText;
    if (k.ueberduengt) S.verstoss.push(`${stamm(f).name} um ${k.ueberduengt} kg N/ha überdüngt`);
    // Lager
    const L = S.lager[k.art] ||= { dt: 0, guete: 1 };
    L.guete = (L.dt * L.guete + dt * guete) / (L.dt + dt || 1); L.dt += dt;
    if (K.roden) { b.erloes = verkaufe(k.art, L.dt); b.sofort = K.art === 'ruebe' ? 'Die Zuckerfabrik holt die Rüben am Feldrand ab.' : 'Die Fabrik holt die Kartoffeln am Feldrand ab.'; }
    else { const zu = W.lagerSumme() - W.lagerPlatz(); if (zu > .5) { b.erloes = verkaufe(k.art, zu); b.sofort = `Im Silo war kein Platz mehr, ${W.zahl(zu)} dt gingen gleich weg.`; } }
    // Zurück bleibt
    f.folge.unshift(k.art); f.folge.length = Math.min(f.folge.length, 8);
    f.k = null; f.z = 'stoppel'; f.stoppelSeit = S.tag; f.proben = {}; f.jahrgang = undefined;
    f.samen = klemm(f.samen + f.unkraut * .22 - .03, .05, 1); f.unkraut = klemm(.05 + f.unkraut * .25, 0, 1);
    f.nmin = klemm(f.nmin * .5 + 12, 10, 90); f.nass = 0;
    if (k.art === 'mais') f.zuenslerHier = 1;
    if (['raps', 'bohne'].includes(k.art)) f.druck = Math.max(.03, f.druck - .04);
    f.humus = klemm(f.humus + (K.roden ? -.04 : .01), .8, 1.5);
    notiz(f, `${K.name} geerntet: ${W.zahl(b.dtha, 1)} dt/ha`);
    b.kosten = f.kosten || 0; f.kosten = 0; b.wert = b.erloes && K.roden ? b.erloes : dt * W.preis(k.art) * guete;
    if (k.hagel && S.hagelschutz >= S.tag) { b.hagelGeld = b.dtha * ha / (1 - k.hagel) * k.hagel * .92 * W.preis(k.art); S.geld += b.hagelGeld; buche(b.hagelGeld, 'Hagelversicherung'); }
    S.berichte.unshift(b); if (S.berichte.length > 24) S.berichte.length = 24;
    S.stat.ernten++; bestwert(b); ehre(b);
    return b;
  }

  /* ---------- Geld ---------- */
  /* konto: das Feld, dem eine Ausgabe zugerechnet wird, für die Rechnung im Erntebericht */
  let konto = null;
  function zahle(x, wofuer, f = konto) { S.geld -= x; buche(-x, wofuer); if (f) f.kosten = (f.kosten || 0) + x; }
  function buche(x, wofuer) { const m = datum(S.tag).getUTCFullYear() * 12 + monat(S.tag); const e = S.buch.find((r) => r.m === m && r.w === wofuer); if (e) e.x += x; else S.buch.unshift({ m, w: wofuer, x }); if (S.buch.length > 160) S.buch.length = 160; }
  W.lagerSumme = () => Object.entries(S.lager).reduce((s, [a, l]) => s + (D.KULTUR[a].roden ? 0 : l.dt), 0);
  W.lagerPlatz = () => (W.hat('silo') ? 3600 : 1600);
  W.preis = (art) => D.KULTUR[art].preis * S.preis[art];
  const verkaufe = W.verkaufe = (art, dt) => { const l = S.lager[art]; dt = Math.min(dt, l.dt); const e = dt * W.preis(art) * l.guete; l.dt -= dt; if (l.dt < .5) delete S.lager[art]; S.geld += e; buche(e, `Verkauf ${D.KULTUR[art].name}`); if (W.beiVerkauf) W.beiVerkauf(art, dt); return e; };
  W.zahle = zahle; W.buche = buche;
  const KREDIT = -25000;
  W.kannKaufen = (x) => S.geld - x >= KREDIT;
  W.KREDIT = KREDIT;
  /* Neue Maschine; die alte derselben Art geht für 40 % in Zahlung */
  W.angebot = (x, liste) => { const alt = liste === D.TRAKTOR ? D.TRAKTOR.find((t) => S.traktor.includes(t.id)) : liste === D.MASCHINE ? D.MASCHINE.find((m) => m.art === x.art && S.masch.includes(m.id)) : null; return { alt, preis: x.preis - (alt ? Math.round(alt.preis * .4) : 0) }; };
  W.kaufe = (id) => {
    for (const [l, wo] of [[D.TRAKTOR, 'traktor'], [D.MASCHINE, 'masch'], [D.EXTRA, 'extra'], [D.GERAET, 'geraet']]) {
      const x = l.find((y) => y.id === id); if (!x) continue;
      const { alt, preis } = W.angebot(x, l); if (!W.kannKaufen(preis) || S[wo].includes(id)) return false;
      zahle(preis, 'Maschinen und Geräte'); if (alt) S[wo] = S[wo].filter((y) => y !== alt.id); S[wo].push(id); return true;
    }
    return false;
  };
  W.pachte = (id, jeHa) => {
    const s = D.FELDER.find((x) => x.id === id), p = (jeHa || s.pacht) * s.ha; if (!W.kannKaufen(p)) return false;
    zahle(p, 'Pacht'); const f = neuFeld(id); f.folge = [['weizen', 'raps', 'gerste', 'mais'], ['gerste', 'weizen', 'ruebe', 'weizen'], ['mais', 'weizen', 'bohne', 'gerste']][Math.floor(z(0, 3))].slice(); f.druck = z(.08, .42); f.samen = z(.2, .5);
    f.z = 'stoppel'; f.ober = S.felder[0].ober; f.tief = S.felder[0].tief; f.frost = S.felder[0].frost; f.gepachtet = S.tag; if (jeHa) f.pachtHa = jeHa; S.felder.push(f); notiz(f, 'Gepachtet'); return true;
  };

  /* ---------- Lohnunternehmer ---------- */
  W.lohnPreis = (f, art, opt = {}) => (art === 'ernte' && kult(f).roden || D.LOHN[art === 'saat' ? W.saeArt(opt.kultur) : art]) * stamm(f).ha;
  W.saeArt = (kultur) => { const K = D.KULTUR[kultur]; return !K || !K.korn ? 'saat' : K.geraet || 'korn'; };
  W.bestelle = (f, art, opt) => { const w = art === 'ernte' ? Math.round(z(2, 6)) : Math.round(z(1, 4)); f.wartet = { art, opt, tag: S.tag + w }; notiz(f, `Lohnunternehmer bestellt: ${D.ARBEIT[art].name}`); return f.wartet.tag; };
  const bestwert = (b) => { const a = S.best ||= {}; if (!a[b.art] || b.dtha > a[b.art].dtha) a[b.art] = { dtha: b.dtha, tag: b.tag, feld: b.feld }; };
  /* Auszeichnungen: b ist der Erntebericht oder fehlt bei allem, was nicht mit einer Ernte zu tun hat */
  W.EHREN = [
    { id: 'zehn', name: 'Zehn Ernten', test: () => S.stat.ernten >= 10 },
    { id: 'sauber', name: 'Lehrbuch-Ernte', text: 'Kein einziger Abzug über 4 %', test: (b) => b && b.dtha > b.basis * .8 && b.g.every((x) => x.v > -.04) },
    { id: 'rekord', name: 'Über dem Üblichen', text: 'Mehr Ertrag, als der Boden in einem normalen Jahr hergibt', test: (b) => b && b.dtha > b.basis },
    { id: 'weizen', name: 'Backweizen', text: 'A-Weizen mit über 75 dt/ha', test: (b) => b && b.sorte === 'A-Weizen' && b.dtha > 75 },
    { id: 'brau', name: 'Prost', text: 'Braugerste, die die Mälzerei nimmt', test: (b) => b && b.art === 'sgerste' && b.sorte !== 'Futtergerste' && b.dtha > 35 },
    { id: 'knolle', name: 'Kartoffelkönig', text: 'Über 350 dt/ha Kartoffeln', test: (b) => b && b.art === 'kartoffel' && b.dtha > 350 },
    { id: 'bunt', name: 'Bunte Fruchtfolge', text: 'Sechs verschiedene Kulturen geerntet', test: () => Object.keys(S.best || {}).length >= 6 },
    { id: 'marge', name: 'Gut gerechnet', text: 'Über 1000 € je Hektar übrig', test: (b) => b && (b.wert - b.kosten) / stamm({ id: b.feld }).ha > 1000 },
    { id: 'liefer', name: 'Wort gehalten', text: 'Einen Liefervertrag ganz erfüllt', test: () => S.stat.vertraege > 0 },
    { id: 'gross', name: 'Großbauer', text: 'Alle sechs Felder bewirtschaftet', test: () => S.felder.length === D.FELDER.length },
    { id: 'reich', name: 'Schuldenfrei und satt', text: 'Hofwert über 80 000 €', test: () => W.vermoegen() > 80000 },
  ];
  const ehre = (b) => { const h = S.ehren ||= {}; for (const e of W.EHREN) if (!h[e.id] && e.test(b)) { h[e.id] = Math.max(1, S.tag); melde(`Auszeichnung: ${e.name}.`); } };
  /* Hagelversicherung, gilt bis zum nächsten 31. Oktober */
  W.hagelPreis = () => S.felder.reduce((s, f) => s + stamm(f).ha, 0) * 55;
  W.hagelZeit = () => { const h = ht(); return h >= 92 && h < 273; };
  W.versichere = () => { zahle(W.hagelPreis(), 'Hagelversicherung'); S.hagelschutz = jahrStart(S.tag) + 455; };

  function lohnTag(f) {
    const a = f.wartet; if (!a || S.tag < a.tag) return;
    S.std = 13; const w = a; f.wartet = null; const sp = W.sperre(f, w.art);
    if (sp || (f.ober > 92 && w.art !== 'streuer') || (w.art === 'spritze' && W.wind(20) > 5)) { f.wartet = w; w.tag = S.tag + 1; w.schub = (w.schub || 0) + 1; if (w.schub > 25 || (w.art === 'ernte' && !f.k)) { f.wartet = null; melde(`${stamm(f).name}: Der Lohnunternehmer hat abgesagt.`, 1); } S.std = 6; return; }
    zahle(W.lohnPreis(f, w.art, w.opt), 'Lohnunternehmer', f);
    const b = W.tue(f, w.art, { anteil: .985, doppelt: .015 }, { ...w.opt, lohn: 1, std: 20, maschine: { last: 1.5 } });
    S.std = 6; S.fertig.push({ feld: f.id, art: w.art, b });
    melde(`${stamm(f).name}: Der Lohnunternehmer ist fertig mit ${{ ernte: 'der Ernte', saat: 'der Saat' }[w.art] || `dem ${D.ARBEIT[w.art].name}`}.`, 1);
  }

  /* ---------- Zeit ---------- */
  const ENDE = 21;
  function neuerTag() {
    const w0 = W.heute();
    S.tag++; S.schnee = klemm((S.schnee || 0) + (w0.t < .8 ? w0.regen * .9 : 0) - Math.max(0, w0.t) * 1.6, 0, 14); S.wetter.shift(); S.wetter.push(neuesWetter(S.tag + 7, S.wetter.at(-1))); S.std = 6;
    const d = datum(S.tag), t = d.getUTCDate(), m = d.getUTCMonth(), w = W.heute();
    for (const f of S.felder) { feldTag(f, w0); if (f.gelbBis === S.tag) melde(`${stamm(f).name}: Die Gelbschale kann ausgezählt werden.`, 1); if (f.laborBis === S.tag) { f.proben.labor = { ...W.befund(f, 'labor'), tag: S.tag }; melde(`${stamm(f).name}: Der Laborbericht ist da.`, 1); } }
    for (const f of S.felder) lohnTag(f);
    im('msaat', () => markt(t, m));
    vertragTag(); if (t === 1) ehre();
    if (t === 1) {
      zahle(420, 'Versicherung und Haushalt'); if (S.geld < 0) zahle(-S.geld * .007, 'Zinsen');
      if (m === 10) for (const f of S.felder) { const s = stamm(f); if (s.pacht && S.tag - f.gepachtet > 120) zahle((f.pachtHa || s.pacht) * s.ha, 'Pacht', f); }
      if (m === 11) { const ha = S.felder.reduce((x, f) => x + stamm(f).ha, 0), p = ha * 230; S.geld += p; buche(p, 'Direktzahlung'); melde(`Die Direktzahlung ist da: ${W.euro(p)}.`); }
      if (m === 4) S.zuensler = Math.max(0, ...S.felder.map((f) => f.zuenslerHier || 0)) || (z() < .25 ? .4 : 0);
      if (m === 5) for (const f of S.felder) { if (f.k?.art === 'mais') f.zuensler = S.zuensler > .3 ? 1 : 0; f.zuenslerHier = 0; }
    }
    if (t === 15 && m === 7 && S.tag > 30) kontrolle();
  }
  /* Preise und Angebote. Immer gleich viele Würfe je Tag, sonst laufen die Märkte zweier Höfe auseinander */
  function markt(t, m) {
    for (const a in D.KULTUR) S.preis[a] = klemm(S.preis[a] + z(-.011, .011) + (1 - S.preis[a]) * .006 + (m === 7 || m === 6 ? -.0008 : .0004), .6, 1.4);
    if (t !== 1 || ![8, 10, 0, 1, 3, 4].includes(m)) return;
    const K = D.KUNDEN[Math.floor(z(0, D.KUNDEN.length))], dt = Math.round(z(2, 7)) * 50, auf = z(1.09, 1.2);
    let bis = jahrStart(S.tag) + K.bis; if (bis - S.tag < 90) bis += 365;
    S.angebote.push({ id: S.tag, kunde: K.name, art: K.art, will: K.will, guete: K.guete, dt, preis: rund(D.KULTUR[K.art].preis * auf, 2), bis, ab: S.tag + 40 });
    melde(`${K.name} sucht ${D.KULTUR[K.art].name}. Das Angebot liegt im Lager.`);
  }
  function vertragTag() {
    S.angebote = S.angebote.filter((a) => a.ab > S.tag);
    for (const v of S.vertraege) if (!v.fertig && S.tag > v.bis) { v.fertig = 1; const p = v.rest * v.preis * .2; zahle(p, 'Vertragsstrafe'); melde(`${v.kunde}: ${W.zahl(v.rest)} dt ${D.KULTUR[v.art].name} fehlen. Vertragsstrafe ${W.euro(p)}.`, 1); }
    S.vertraege = S.vertraege.filter((v) => !v.fertig);
  }
  W.unterschreibe = (id) => { const a = S.angebote.find((x) => x.id === id); if (!a) return; S.angebote = S.angebote.filter((x) => x !== a); S.vertraege.push({ ...a, rest: a.dt }); };
  W.lieferbar = (v) => { const l = S.lager[v.art]; return !l ? 'Davon liegt nichts im Lager.' : l.guete < v.guete ? 'Die Ware im Lager ist dafür nicht gut genug.' : null; };
  W.liefere = (id) => { const v = S.vertraege.find((x) => x.id === id), l = S.lager[v.art]; if (W.lieferbar(v)) return 0; const dt = Math.min(v.rest, l.dt), e = dt * v.preis; l.dt -= dt; v.rest -= dt; if (l.dt < .5) delete S.lager[v.art]; if (v.rest < .5) { S.vertraege = S.vertraege.filter((x) => x !== v); S.stat.vertraege = (S.stat.vertraege || 0) + 1; } S.geld += e; buche(e, 'Lieferverträge'); ehre(); return e; };
  /* Was der Hof wert ist: Geld, Maschinen zum halben Preis, Vorräte */
  W.vermoegen = () => S.geld + [[D.TRAKTOR, 'traktor'], [D.MASCHINE, 'masch'], [D.EXTRA, 'extra']].reduce((s, [l, w]) => s + l.filter((x) => S[w].includes(x.id)).reduce((a, x) => a + x.preis * .5, 0), 0) + Object.entries(S.lager).reduce((s, [a, l]) => s + l.dt * W.preis(a) * l.guete, 0);
  function kontrolle() {
    const v = [...new Set(S.verstoss)]; S.verstoss = [];
    if (v.length && z() < .75) { const s = v.reduce((x, y) => x + (y.includes('Bienen') ? 1800 : 650), 0); zahle(s, 'Bußgeld'); S.bussen = v; melde(`Kontrolle vom Landwirtschaftsamt. ${v.join('. ')}. Das kostet ${W.euro(s)}.`, 1); }
    else if (!v.length) melde('Kontrolle vom Landwirtschaftsamt: Aufzeichnungen und Düngung in Ordnung.', 1);
  }
  /* Zeit für eine Arbeit; was nicht mehr in den Tag passt, geht am nächsten weiter */
  W.arbeitszeit = (h) => { S.std += h; let s = 0; while (S.std > ENDE && s++ < 20) { const rest = S.std - ENDE; neuerTag(); S.std = 6 + rest; } };
  W.warte = (h) => { if (S.std + h > 22.01) neuerTag(); else S.std += h; };
  W.weiter = (tage, durch) => { S.halt = false; let n = 0; while (n < tage && !(W.grenze && S.tag >= W.grenze)) { neuerTag(); n++; if (S.halt && !durch) break; } S.halt = false; return n; };

  /* ---------- Neuer Hof, Speichern ---------- */
  const neuerSack = (art) => { const K = D.KULTUR[art]; return { tkm: rund(K.tkm * z(.88, 1.12), K.tkm < 20 ? 1 : 0), keim: Math.round(z(K.keim - 5, K.keim + 3)), fluss: z(.8, 1.25) }; };
  W.neu = (saat = (Math.random() * 1e9) | 0) => {
    S = W.S = { v: 1, saat, wsaat: saat ^ 0x2c1b3c6d, msaat: saat ^ 0x297a2d39, angebote: [], vertraege: [], tag: 0, std: 9, geld: 14000, wetter: [], felder: [], traktor: ['t60'], masch: ['pfl3', 'gru2', 'kre2', 'dri2', 'str12', 'spr12', 'mdr3'], extra: [], geraet: [], lager: {}, preis: {}, sack: {}, post: [], berichte: [], buch: [], verstoss: [], fertig: [], stat: { ernten: 0 }, zuensler: 0 };
    let v = null; for (let i = 0; i < 8; i++) S.wetter.push(v = neuesWetter(i, v));
    Object.assign(S.wetter[0], { regen: 0, sonne: .9, t: 21, max: 26, min: 15, wind: 4 }); Object.assign(S.wetter[1], { regen: 0, gewitter: false });
    for (const a in D.KULTUR) { S.preis[a] = z(.93, 1.05); S.sack[a] = neuerSack(a); }
    const [h, s, b] = ['hof', 'sand', 'bach'].map((id) => { const f = neuFeld(id); S.felder.push(f); return f; });
    h.folge = ['gerste', 'weizen', 'mais', 'bohne']; h.unkraut = .08; h.ober = 48; h.tief = 55; h.druck = .1; notiz(h, 'Wintergerste geerntet');
    s.folge = ['weizen', 'raps', 'gerste', 'weizen']; s.ober = 34; s.tief = 44; s.druck = .14;
    pflanze(s, 'mais', -96, { koerner: 9.2, tiefe: 5, guete: .9 }); Object.assign(s.k, { dichte: 1, auflauf: .88, nEff: 142, s: 20, geprueft: ['nmangel', 'sauer', 'verdichtet', 'staunass', 'kruste', 'phosphor'], stress: .03, n: [[-94, 150, 0]] }); s.unkraut = .1; s.nmin = 28; notiz(s, 'Körnermais gesät');
    b.folge = ['raps', 'gerste', 'weizen', 'bohne']; b.ober = 45; b.tief = 40; b.druck = .2;
    pflanze(b, 'weizen', -296, { koerner: 310, tiefe: 3, guete: .9 }); Object.assign(b.k, { dichte: .98, auflauf: .87, nEff: 152, s: 18, stress: .04, kf: 13.4, kfB: 13.4, spaetN: 45, n: [[-150, 60, 25], [-110, 60, 31], [-70, 45, 43]], geprueft: Object.keys(FALL), reif: -3 }); b.k.ph.at(-1)[0] = -3; b.unkraut = .1; b.nmin = 52; notiz(b, 'Winterweizen gesät');
    S.post = []; melde('Der Hof gehört jetzt dir. Am Bach steht reifer Weizen.');
    return S;
  };
  /* Kurze Partie: derselbe Hof am 1. März, drei Felder tragen schon Wintersaat oder warten auf die Frühjahrssaat */
  W.neuImMaerz = (saat) => {
    W.neu(saat); const [h, s, b] = S.felder; for (const f of S.felder) { if (f.k) f.folge.unshift(f.k.art); f.k = null; f.z = 'bett'; }
    const bis = (t) => { while (S.tag < t) { S.halt = false; neuerTag(); } }, auf = (f, art) => { const K = D.KULTUR[art]; bis(K.saat[2]); pflanze(f, art, S.tag, { koerner: K.koerner, tiefe: (K.tiefe[0] + K.tiefe[1]) / 2, cover: .97, doppelt: .03, guete: .9 }); notiz(f, `${K.name} gesät`); f.unkraut = .05; };
    auf(h, 'raps'); auf(b, 'weizen'); s.z = 'pflug'; bis(212);
    Object.assign(S, { std: 6, geld: 14000, post: [], buch: [], fertig: [], angebote: [], verstoss: [], halt: false }); for (const f of S.felder) { f.kosten = 0; if (f.k) f.k.faelle = []; }
    melde('Es ist März. Raps und Weizen stehen, die Sandbreite ist gepflügt und noch leer.'); return S;
  };
  const SLOT = (i) => `fruchtfolge.v1${i ? `.${i + 1}` : ''}`;
  W.slot = 0;
  W.speichern = () => { if (W.zuZweit) return W.zuZweit(); try { localStorage.setItem(SLOT(W.slot), JSON.stringify(S)); localStorage.setItem('fruchtfolge.offen', W.slot); } catch (e) { /* voll oder gesperrt */ } };
  W.lies = (i) => { const r = localStorage.getItem(SLOT(i)); if (!r) return null; try { const x = JSON.parse(r); if (x.v === 1 && x.felder) return x; } catch (e) { /* unlesbar */ } localStorage.setItem(`${SLOT(i)}.defekt`, r); return null; };
  /* Ältere Spielstände um das ergänzen, was seither dazukam */
  const auffrischen = W.auffrischen = (x) => {
    const alt = S; S = x; x.wsaat ??= x.saat ^ 0x2c1b3c6d; x.msaat ??= x.saat ^ 0x297a2d39; x.angebote ||= []; x.vertraege ||= [];
    for (const a in D.KULTUR) { x.preis[a] ??= 1; x.sack[a] ||= neuerSack(a); } if (!x.best) { x.best = {}; [...x.berichte].reverse().forEach(bestwert); } S = alt; return x;
  };
  W.setze = (x) => { S = W.S = x; return x; };
  W.oeffne = (i) => { W.slot = i; const x = W.lies(i); S = W.S = x && auffrischen(x); return S; };
  W.loesche = (i) => localStorage.removeItem(SLOT(i));
  window.W = W;
})();
