/* Sattelfest: alle Regeln. Kein DOM, läuft auch in Node (siehe test/simulate.js).
   Zeit: s.tag zählt Arbeitstage ab 0 (Montag), Stunden sind Uhrzeiten. Das Wochenende liegt zwischen zwei Freitagen und Montagen. */
(() => {
  const K = typeof module !== 'undefined' ? require('./karte.js') : window.Karte, D = typeof module !== 'undefined' ? require('./daten.js') : window.Daten;
  const { STAEDTE, STRASSEN } = K, ORTE = Object.keys(STAEDTE);

  // ---- Stellschrauben ----
  const REIHEN = 11, KM_SATZ = 2.05, GRUND = 95, BUERO = 260;
  const PAUSE_NACH = 4.5, PAUSE = 0.75, LENK = 9, SCHICHT = 13;
  const KONTROLLE = 0.1, SCHWARZ_KONTROLLE = 0.17, SEKUNDENSCHLAF = 0.03, EREIGNIS = 0.3;
  const HAUS_AB = { match: 3, solo: 4 }, HAUS_BONUS = 0.12, SPESEN = 60, STORNO = 0.3;
  const TANK_MAX = 5000, DISPO_MINUS = -8000;
  const HEIME = ['LNZ', 'NUE', 'WIE', 'PRG', 'MUC', 'GRZ', 'SBG', 'LEJ'];
  const TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr'];

  // ---- Zufall mit gespeichertem Stand ----
  const rnd = (s) => { s.saat = (s.saat + 0x6D2B79F5) | 0; let t = Math.imul(s.saat ^ (s.saat >>> 15), 1 | s.saat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const zwischen = (s, a, b) => a + rnd(s) * (b - a), aus = (s, l) => l[Math.floor(rnd(s) * l.length)];
  const gewichtet = (s, l, w) => { let sum = 0; for (const x of l) sum += w(x); let r = rnd(s) * sum; for (const x of l) { r -= w(x); if (r <= 0) return x; } return l[l.length - 1]; };
  const mische = (s, l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  const ware = (j) => D.WAREN[j.ware], solo = (s) => s.art === 'solo';
  const spieler = (s) => s.spieler[s.reihe[s.dran]];
  const wochentag = (tag) => TAGE[tag % 5];

  // ---- Aufträge ----
  const aktiveNews = (s) => D.NEUES.find((n) => s.news && n.id === s.news.id) || {};
  function neuerAuftrag(s, wunsch = {}) {
    const n = aktiveNews(s), typen = Object.keys(D.WAREN), brauch = { plane: 1, kuehl: 0.95, tank: 0.8, tief: 0.4 };
    const von = wunsch.von || gewichtet(s, ORTE, (o) => STAEDTE[o].aus * (n.von === o ? 5 : 1));
    let w = wunsch.ware || gewichtet(s, typen, (x) => { const v = D.WAREN[x]; return brauch[v.auf] * (v.von ? (v.von.includes(von) ? 2.4 : 0.15) : 0.7) * (n.ware === x ? 5 : 1); });
    const nach = wunsch.nach || (n.nach && von !== n.nach && rnd(s) < 0.22 ? n.nach : gewichtet(s, ORTE.filter((o) => o !== von), (o) => { const d = K.km(von, o); return (d < 130 ? 0.15 : d < 750 ? 1 : d < 1000 ? 0.45 : 0.15) * Math.pow(STAEDTE[o].aus, -0.15); }));
    if (n.ware2 && n.nach === nach && rnd(s) < 0.6) w = n.ware2;
    const v = D.WAREN[w], f = rnd(s), r = Math.round(v.r[0] + f * (v.r[1] - v.r[0]));
    let t = Math.round((v.t[0] + Math.min(1, Math.max(0, f + zwischen(s, -0.2, 0.2))) * (v.t[1] - v.t[0])) * 2) / 2;
    const schwer = v.auf === 'plane' && t >= 20 && rnd(s) < 0.15; if (schwer) t = Math.round(zwischen(s, 26, 28.5) * 2) / 2;
    const km = K.km(von, nach), voll = Math.max(r / REIHEN, Math.min(t, 24) / 24);
    const express = rnd(s) < 0.16, ungleich = Math.pow(STAEDTE[von].aus / STAEDTE[nach].aus, 0.24);
    let preis = (GRUND + km * KM_SATZ * (0.32 + 0.68 * voll)) * v.w * ungleich * zwischen(s, 0.9, 1.14) * (express ? 1.3 : 1) * (schwer ? 1.25 : 1);
    if ((n.nach === nach && !n.ware2) || n.ware === w || (n.ware2 === w && n.nach === nach)) preis *= n.mal || 1;
    const fahrt = K.stunden(von, nach) + 2.2, tage = Math.ceil(fahrt / 10.5) + (express ? 0 : 1 + Math.floor(rnd(s) * 2));
    return { id: s.nr++, ware: w, von, nach, r, t, km, preis: Math.round(preis / 10) * 10, bis: { tag: s.tag + tage, h: express ? 13 : 20 }, express, schwer, seit: s.tag, weg: s.tag + 1 + Math.floor(rnd(s) * 2) };
  }
  const marktGroesse = (s) => solo(s) ? 17 + Math.min(16, spieler(s) ? s.spieler[0].lkw.length * 2 : 2) : 14 + 4 * s.spieler.length;
  function marktAuffrischen(s) {
    s.markt = s.markt.filter((j) => j.weg >= s.tag && j.bis.tag > s.tag);
    for (const j of s.morgen) { j.seit = s.tag; s.markt.push(j); } s.morgen = [];
    while (s.markt.length < marktGroesse(s)) s.markt.push(neuerAuftrag(s));
    // Kühler, Tank und Tieflader sollen nie ganz ohne Arbeit dastehen
    const arten = new Set(s.spieler.flatMap((p) => p.lkw.map((l) => l.auflieger)));
    for (const a of arten) if (a !== 'plane' && s.markt.filter((j) => ware(j).auf === a).length < 3) {
      const w = aus(s, Object.keys(D.WAREN).filter((x) => D.WAREN[x].auf === a)); s.markt.push(neuerAuftrag(s, { ware: w, von: D.WAREN[w].von ? aus(s, D.WAREN[w].von) : undefined }));
    }
    s.tag++; for (let i = 0; i < 4 + s.spieler.length; i++) s.morgen.push(neuerAuftrag(s)); s.tag--;
  }
  const finde = (s, id) => s.markt.find((j) => j.id === id) || s.spieler.flatMap((p) => p.buch).find((j) => j.id === id);

  // ---- Laderaum und Achslasten ----
  /* Sattelzug: Zugmaschine leer 7,5 t, Königszapfen 1,6 m hinter der Stirnwand, Achsgruppe 7,7 m dahinter.
     Hebelgesetz: Ladung bei x Metern drückt mit (9,3 - x) / 7,7 auf den Zapfen, der Rest auf die Achsen des Aufliegers. */
  const mitte = (f) => 0.1 + (f.p + f.j.r / 2) * 1.2;
  function achsen(l, da) {
    const typ = D.LKW[l.typ], [zapfen, hinten] = D.AUFLIEGER[l.auflieger].leer; let t = 0, z = zapfen, a = hinten;
    for (const f of da) { const x = mitte(f); t += f.j.t; z += f.j.t * (9.3 - x) / 7.7; a += f.j.t * (x - 1.6) / 7.7; }
    const antrieb = 2.2 + z * 0.86, vorn = 5.3 + z * 0.14, gesamt = 7.5 + zapfen + hinten + t, zu = [];
    const starr = l.auflieger === 'tank' || l.auflieger === 'tief'; // Fachfahrzeuge verteilen selbst
    if (gesamt > typ.gesamt + 0.05) zu.push('gesamt');
    if (!starr) { if (antrieb > 11.55) zu.push('antrieb'); if (a > 24.05) zu.push('achsen'); if (t > 3 && antrieb < gesamt * 0.25 - 0.05) zu.push('leicht'); }
    return { antrieb, vorn, achsen: a, gesamt, ladung: t, max: typ.gesamt, zu };
  }
  const ueberTonnen = (a) => Math.max(0, a.gesamt - a.max, a.antrieb - 11.5, a.achsen - 24);
  /** Was nach jedem Halt auf der Ladefläche steht. [0] ist jetzt. */
  function ladungen(l) {
    let da = l.fracht.filter((f) => f.auf); const alle = [{ da }];
    for (const h of l.halte) {
      if (h.a === 'lade') { const f = l.fracht.find((x) => x.j.id === h.j); da = [...da, f]; } else if (h.a === 'liefer') da = da.filter((x) => x.j.id !== h.j);
      alle.push({ da, halt: h });
    }
    return alle;
  }
  const stossen = (a, b) => a.p < b.p + b.j.r && b.p < a.p + a.j.r;
  function passt(l) {
    for (const { da } of ladungen(l)) for (let i = 0; i < da.length; i++) { if (da[i].p < 0 || da[i].p + da[i].j.r > REIHEN) return false; for (let k = 0; k < i; k++) if (stossen(da[i], da[k])) return false; }
    return true;
  }
  function geordnet(l) { // erst laden, dann liefern
    const auf = new Set(l.fracht.filter((f) => f.auf).map((f) => f.j.id));
    for (const h of l.halte) { if (h.a === 'lade') auf.add(h.j); else if (h.a === 'liefer' && !auf.has(h.j)) return false; } return true;
  }
  /** Warum darf dieser Lkw die Ware nicht fahren? null, wenn er darf. */
  function hindernis(l, j) {
    const v = ware(j), a = l.auflieger;
    if (v.auf !== a && !(v.auf === 'plane' && a === 'kuehl')) return `Braucht ${{ plane: 'Plane oder Kühler', kuehl: 'einen Kühler', tank: 'einen Tank', tief: 'einen Tieflader' }[v.auf]}`;
    if (v.adr && D.FAHRER[l.fahrer].kann !== 'adr') return `${D.FAHRER[l.fahrer].name} hat keinen Gefahrgutschein`;
    return null;
  }

  // ---- Planen ----
  const startzeit = (l) => 6 - (D.FAHRER[l.fahrer].kann === 'frueh' ? 2 : 0) + (l.spaet || 0);
  const ladezeit = (l, j) => (0.5 + j.r * 0.06) * (D.FAHRER[l.fahrer].kann === 'stapler' ? 0.55 : 1);
  const tempo = (l) => D.FAHRER[l.fahrer].kann === 'blei' ? 1.07 : 1;
  function haltOrt(l, h) { if (h.a === 'fahr' || h.a === 'werk') return h.o; const j = l.fracht.find((f) => f.j.id === h.j).j; return h.a === 'lade' ? j.von : j.nach; }
  function arbeit(l, h) {
    if (h.a === 'fahr') return 0; if (h.a === 'werk') return 2;
    const f = l.fracht.find((x) => x.j.id === h.j); let z = ladezeit(l, f.j);
    if (h.a === 'liefer' && l.auflieger === 'kuehl') z += 0.5 * l.fracht.filter((x) => x.auf && x !== f && x.p > f.p).length; // von hinten: was davor steht, muss erst raus
    return z;
  }
  const neuerTag = (l, tag) => { const st = startzeit(l); return { tag, start: st, t: st, fahr: 0, seit: 0, limit: LENK, km: 0, segs: [] }; };
  const seg = (h, art, von, bis, mehr) => { const x = h.segs[h.segs.length - 1]; if (x && x.art === art && art === 'pause' && Math.abs(x.bis - von) < 1e-6) x.bis = bis; else h.segs.push({ art, von, bis, ...mehr }); };
  const EPS = 1e-6;
  /* Ein Schritt des Tages. Verändert l (Ort, Fracht, Halte) und l.heute. bisFahr: Lenkstunde, bei der angehalten wird.
     Gibt { was } zurück: 'fahrt', 'pause', 'lade', 'liefer', 'werk', 'da', 'marke', 'limit', 'fertig'. */
  function schritt(l, h, bisFahr = Infinity) {
    const halt = l.halte[0]; if (!halt) return { was: 'fertig' };
    const ziel = haltOrt(l, halt), ende = h.start + SCHICHT + h.limit - LENK;
    if (l.pos.ort === ziel) {
      if (halt.a !== 'fahr' && h.t > ende - 0.25) return { was: 'limit', arbeit: true };
      const dauer = arbeit(l, halt); l.halte.shift();
      if (halt.a === 'fahr') return { was: 'da', halt };
      seg(h, halt.a === 'werk' ? 'werk' : 'arbeit', h.t, h.t + dauer, { ort: ziel }); h.t += dauer;
      const f = l.fracht.find((x) => x.j.id === halt.j);
      if (halt.a === 'lade') f.auf = true; else if (halt.a === 'liefer') l.fracht = l.fracht.filter((x) => x !== f);
      return { was: halt.a, halt, j: f && f.j, t: h.t };
    }
    const kmGrenze = D.LKW[l.typ].maxKm, frei = Math.min(h.limit - h.fahr, ende - h.t, kmGrenze ? (kmGrenze - h.km) / 70 : 99);
    if (frei <= EPS) return { was: 'limit', akku: kmGrenze && h.km >= kmGrenze - 0.5 };
    if (h.seit >= PAUSE_NACH - EPS) { seg(h, 'pause', h.t, h.t + PAUSE); h.t += PAUSE; h.seit = 0; return { was: 'pause' }; }
    if (bisFahr - h.fahr <= EPS) return { was: 'marke' };
    const w = K.weiter(l.pos, ziel), v = w.e.v * tempo(l), rest = w.e.km - w.ab;
    let km = Math.min(rest, v * Math.min(frei, PAUSE_NACH - h.seit, bisFahr - h.fahr)); if (kmGrenze) km = Math.min(km, kmGrenze - h.km + 0.01);
    const z = km / v, leer = !l.fracht.some((f) => f.auf);
    seg(h, 'fahrt', h.t, h.t + z, { e: w.e.i, von_: w.von, a: w.ab, b: w.ab + km, leer });
    h.t += z; h.fahr += z; h.seit += z; h.km += km;
    const da = rest - km < 0.05; l.pos = da ? { ort: w.nach } : { e: w.e.i, von: w.von, nach: w.nach, km: w.ab + km };
    return { was: 'fahrt', km, e: w.e, leer, da: da && w.nach === ziel, z };
  }
  const klon = (l) => ({ ...l, fracht: l.fracht.map((f) => ({ ...f })), halte: l.halte.slice(), heute: null });
  /** Vorschau ohne Zufall: wann ist der Lkw wo, wenn nichts dazwischenkommt? */
  function vorschau(s, l, tagVon = s.tag) {
    const c = klon(l), halte = [], x = { halte, km: 0, leer: 0, euro: 0, stunden: 0, liter: 0 }; let h = neuerTag(c, tagVon), heute = h;
    for (let n = 0; n < 400 && c.halte.length; n++) {
      const voll = c.fracht.reduce((a, f) => a + (f.auf ? f.j.t : 0), 0), r = schritt(c, h);
      if (r.was === 'fahrt') { x.km += r.km; if (r.leer) x.leer += r.km; x.euro += mautFuer(c, r.e, r.km); x.liter += verbrauch(c, r.km, voll); x.stunden += r.z; }
      else if (r.was === 'limit') { h = neuerTag(c, h.tag + 1); if (h.tag > tagVon + 12) break; }
      else if (r.halt) { x.stunden += r.was === 'da' ? 0 : arbeit(l, { ...r.halt, a: r.halt.a === 'liefer' ? 'lade' : r.halt.a }) || 0; halte.push({ ...r.halt, tag: h.tag, t: h.t }); }
    }
    x.heute = heute; x.ende = c.pos; x.tag = h.tag; x.t = h.t; x.offen = c.halte.length; return x;
  }
  const spaetTage = (j, tag, t) => { const d = tag * 24 + t - (j.bis.tag * 24 + j.bis.h); return d <= 0.001 ? 0 : 1 + Math.floor(d / 24); };
  const nachlass = (tage) => Math.max(0.2, 1 - 0.25 * tage);

  /** Fracht auf den Lkw planen. Gibt null oder den Hinderungsgrund zurück. an: Stellen in der Halteliste [laden, liefern] */
  function nimm(s, l, id, an) {
    const p = besitzer(s, l), buch = p.buch.find((j) => j.id === id), j = buch || s.markt.find((x) => x.id === id);
    if (!j) return 'Schon weg'; const g = hindernis(l, j); if (g) return g;
    const f = { j, p: 0, auf: false, buch: !!buch, neu: s.tag }, vorher = l.halte.slice();
    l.fracht.push(f);
    if (an) { l.halte.splice(an[1], 0, { a: 'liefer', j: id }); l.halte.splice(an[0], 0, { a: 'lade', j: id }); } else l.halte.push({ a: 'lade', j: id }, { a: 'liefer', j: id });
    let ok = false; for (f.p = 0; f.p + j.r <= REIHEN; f.p++) if (passt(l)) { ok = true; break; }
    if (ok && l.fracht.length === 1) { // eine einzelne Fracht stellt der Stapler von selbst richtig hin, erst das Mischen ist Kunst
      let best = f.p, w = 9e9; for (let q = 0; q + j.r <= REIHEN; q++) { f.p = q; const a = achsen(l, [f]), x = a.zu.length * 10 + ueberTonnen(a); if (x < w) { w = x; best = q; } } f.p = best;
    }
    if (!ok) { l.fracht.pop(); l.halte = vorher; return 'Dafür ist kein Platz'; }
    if (buch) p.buch = p.buch.filter((x) => x !== j); else s.markt = s.markt.filter((x) => x !== j);
    return null;
  }
  const besitzer = (s, l) => s.spieler.find((p) => p.lkw.some((x) => x.id === l.id));
  function storno(s, l, id) { // zurückgeben: am selben Tag gratis, später kostet es
    const f = l.fracht.find((x) => x.j.id === id); if (!f || f.auf) return null;
    const p = besitzer(s, l), gebuehr = f.neu === s.tag || f.buch ? 0 : Math.round(f.j.preis * STORNO / 10) * 10;
    l.fracht = l.fracht.filter((x) => x !== f); l.halte = l.halte.filter((h) => h.j !== id);
    if (f.buch) p.buch.push(f.j); else s.markt.push({ ...f.j, weg: Math.max(f.j.weg, s.tag + 1) });
    if (gebuehr) buche(s, p, -gebuehr, 'strafe'); return gebuehr;
  }
  const stornoPreis = (s, l, id) => { const f = l.fracht.find((x) => x.j.id === id); return !f || f.auf ? null : f.neu === s.tag || f.buch ? 0 : Math.round(f.j.preis * STORNO / 10) * 10; };
  function schiebe(l, i) { // Halt i eins nach vorn
    if (i < 1 || i >= l.halte.length) return false; const alt = l.halte.slice(); [l.halte[i - 1], l.halte[i]] = [l.halte[i], l.halte[i - 1]];
    if (geordnet(l)) { if (passt(l)) return true; const alteP = l.fracht.map((f) => f.p); if (ordneNeu(l)) return true; l.fracht.forEach((f, k) => { f.p = alteP[k]; }); }
    l.halte = alt; return false;
  }
  function ordneNeu(l) { const los = l.fracht.filter((f) => !f.auf); const setz = (i) => { if (i === los.length) return passt(l); for (let p = 0; p + los[i].j.r <= REIHEN; p++) { los[i].p = p; if (setz(i + 1)) return true; } return false; }; return los.length < 4 && setz(0); }
  /** Die ganze Tour auf Überladung prüfen: Liste je Zustand der Ladefläche. */
  const lastProbe = (l) => ladungen(l).map((x) => ({ ...x, achsen: achsen(l, x.da) }));
  const ueberladen = (l) => lastProbe(l).some((x) => x.da.length && x.achsen.zu.length);

  // ---- Geld ----
  function buche(s, p, euro, art) { euro = Math.round(euro); p.geld += euro; const h = p.woche; h[art] = (h[art] || 0) + euro; if (p.tagGeld !== undefined) p.tagGeld += euro; return euro; }
  const verbrauch = (l, km, last) => { const t = D.LKW[l.typ], k = D.FAHRER[l.fahrer].kann; return t.strom ? 0 : km / 100 * t.l * (0.72 + 0.5 * last / 25) * (k === 'spar' ? 0.88 : k === 'blei' ? 1.08 : 1); };
  const mautFuer = (l, e, km) => { const a = km / e.km; if (D.LKW[l.typ].strom) return (e.euro - (e.maut.DE || 0) * K.MAUT.DE) * 0.25 * a; return e.euro * a; };
  const grenzwert = (s) => HAUS_AB[s.art === 'solo' ? 'solo' : 'match'];
  function hausspedition(s, p, kunde) {
    const w = p.treue[kunde] || 0; if (w < grenzwert(s)) return false;
    return solo(s) || s.spieler.every((q) => q === p || (q.treue[kunde] || 0) < w);
  }
  const aufschlag = (s, p, l, j) => 1 + (hausspedition(s, p, ware(j).k) ? HAUS_BONUS : 0) + (p.ausbau.stern ? 0.06 : 0) + (D.LKW[l.typ].bonus || 0);
  const wert = (s, p, l, j) => Math.round(j.preis * aufschlag(s, p, l, j) / 10) * 10;

  // ---- Fahren ----
  function losfahren(s) {
    const p = spieler(s); s.phase = 'fahrt'; p.tagGeld = 0; s.meldung = [];
    for (const l of p.lkw) {
      if (!l.halte.length) { l.heute = null; continue; }
      const h = l.heute = neuerTag(l, s.tag), n = aktiveNews(s), k = D.FAHRER[l.fahrer].kann; h.marken = [];
      const kp = l.anzeige ? 1 : KONTROLLE * (n.kontrolle || 1) * (k === 'kennt' ? 0.5 : 1);
      if (rnd(s) < kp) h.marken.push({ f: zwischen(s, 0.4, 5), art: 'kontrolle', tipp: l.anzeige });
      l.anzeige = undefined;
      const z = Math.max(0, 1 - l.zustand / 100); if (rnd(s) < 0.015 + z * z * 0.42) h.marken.push({ f: zwischen(s, 0.6, 8), art: 'panne' });
      if (rnd(s) < EREIGNIS) h.marken.push({ f: zwischen(s, 0.5, 7), art: 'ereignis' });
      h.marken.sort((a, b) => a.f - b.f);
    }
  }
  const lkwDran = (s) => spieler(s).lkw.find((l) => l.heute && !l.heute.fertig);
  const naechsteStunden = (l) => l.halte.length ? K.rest(l.pos, haltOrt(l, l.halte[0]), 'h') / tempo(l) : 0;
  /* Fährt den Lkw weiter bis zu einer Frage oder bis zum Feierabend. Neue Abschnitte landen in heute.segs, Meldungen im Ergebnis. */
  function fahreWeiter(s, l) {
    const p = besitzer(s, l), h = l.heute, log = [];
    for (let n = 0; n < 500; n++) {
      if (h.schluss) { tagesende(s, p, l); break; }
      const marke = h.marken[0], last = l.fracht.reduce((a, f) => a + (f.auf ? f.j.t : 0), 0), r = schritt(l, h, marke ? marke.f : Infinity);
      if (r.was === 'fahrt') { kosten(s, p, l, r, last); continue; }
      if (r.was === 'pause') continue;
      if (r.was === 'fertig') { h.schluss = 1; continue; }
      if (r.was === 'da') { log.push({ art: 'da', ort: l.pos.ort, t: h.t }); continue; }
      if (r.was === 'werk') { const e = werkPreis(p, l, r.halt.o); buche(s, p, -e, 'reparatur'); l.zustand = 100; log.push({ art: 'werk', euro: -e, t: h.t }); continue; }
      if (r.was === 'lade') { p.stat.zugleich = Math.max(p.stat.zugleich, l.fracht.filter((f) => f.auf).length); if (l.pos.ort === 'ZRH') p.stat.zuerich |= 2; log.push({ art: 'lade', j: r.j, t: h.t }); continue; }
      if (r.was === 'liefer') { log.push(abrechnen(s, p, l, r.j, r.t)); continue; }
      if (r.was === 'marke') {
        h.marken.shift(); const f = frage(s, p, l, marke); if (f === null) continue;
        if (f.fertig) { log.push(f.fertig); continue; } l.frage = f; return log;
      }
      if (r.was === 'limit') {
        const nahe = l.halte.length ? naechsteStunden(l) : 99;
        if (r.akku || h.gestoppt || nahe > 3.4 || (h.limit - LENK >= 5)) { h.schluss = 1; continue; }
        const zehner = l.zehner > 0 && h.limit === LENK; h.schwarz = h.schwarz || 0;
        l.frage = { art: 'feierabend', rest: nahe, arbeit: !!r.arbeit, zehner, ueber: h.schwarz, kontrolle: kontrollChance(s, l), schlaf: schlafChance(h) }; return log;
      }
    }
    return log;
  }
  const kontrollChance = (s, l) => SCHWARZ_KONTROLLE * (aktiveNews(s).kontrolle ? 1.5 : 1) * (D.FAHRER[l.fahrer].kann === 'kennt' ? 0.5 : 1);
  const schlafChance = (h) => SEKUNDENSCHLAF * ((h.schwarz || 0) + 0.34);
  function kosten(s, p, l, r, last) {
    const typ = D.LKW[l.typ]; p.stat.km += r.km; p.woche.km = (p.woche.km || 0) + r.km; l.km += r.km; if (r.leer) { p.stat.leer += r.km; p.woche.leer = (p.woche.leer || 0) + r.km; }
    buche(s, p, -mautFuer(l, r.e, r.km), 'maut');
    if (typ.strom) buche(s, p, -r.km * typ.strom, 'diesel');
    else { let li = verbrauch(l, r.km, last); const hof = Math.min(p.tank, li); p.tank -= hof; li -= hof; buche(s, p, -li * s.diesel, 'diesel'); }
    l.zustand = Math.max(5, l.zustand - r.km / 260 / typ.robust * (achsen(l, l.fracht.filter((f) => f.auf)).zu.length ? 2 : 1));
  }
  function abrechnen(s, p, l, j, t) {
    const d = spaetTage(j, s.tag, t), fr = l.verdorben && l.verdorben.id === j.id ? 1 - l.verdorben.ab : 1, voll = wert(s, p, l, j), euro = Math.round(voll * nachlass(d) * fr / 10) * 10, k = ware(j).k, fahrer = D.FAHRER[l.fahrer].kann;
    if (fr < 1) l.verdorben = undefined;
    const vorher = hausspedition(s, p, k); p.treue[k] = Math.max(0, (p.treue[k] || 0) + (d ? -1 : fahrer === 'charme' ? 2 : 1));
    buche(s, p, euro, 'fracht'); if (!d && fahrer === 'trink') buche(s, p, 60, 'extra');
    const st = p.stat; st.geliefert++; if (!d) st.puenktlich++; st.waren[j.ware] = (st.waren[j.ware] || 0) + 1; if (ware(j).adr) st.adr++; if (j.nach === 'ZRH') st.zuerich |= 1; if (st.zuerich === 3) st.zuerich = 2 | 1;
    return { art: 'liefer', j, euro, spaet: d, t, haus: !vorher && hausspedition(s, p, k) ? k : null };
  }
  const strafe = (p, e) => Math.round(e * (p.ausbau.anwalt ? 0.5 : 1) / 10) * 10;
  /* Was an einer Marke passiert: null (nichts), { fertig } (nur Meldung) oder eine Frage. */
  function frage(s, p, l, m) {
    const h = l.heute;
    if (m.art === 'kontrolle') {
      const a = achsen(l, l.fracht.filter((f) => f.auf)), zuviel = a.zu.length > 0;
      if (zuviel) { const e = strafe(p, 380 + 170 * ueberTonnen(a)); buche(s, p, -e, 'strafe'); h.t += 1; seg(h, 'halt', h.t - 1, h.t); p.stat.erwischt++; return { art: 'meldung', titel: 'Kontrolle!', text: `Ab auf die Waage: ${LAST_TEXT[a.zu[0]]}. Das kostet ${euro(e)} und eine Stunde.${m.tipp ? ' Da hat dich wohl wer verpfiffen.' : ''}`, schlecht: 1 }; }
      if (m.tipp) { const q = s.spieler[m.tipp.von]; buche(s, p, 250, 'extra'); return { art: 'meldung', titel: 'Falscher Alarm', text: `${q ? q.name : 'Jemand'} hat dich angezeigt. Alles in Ordnung, du bekommst 250 € Entschädigung.` }; }
      h.t += 0.25; seg(h, 'halt', h.t - 0.25, h.t); return { fertig: { art: 'ok', text: 'Kontrolle: alles in Ordnung', t: h.t } };
    }
    if (m.art === 'panne') {
      const e = Math.round(zwischen(s, 380, 820) / 10) * 10; p.stat.pannen++;
      if (D.FAHRER[l.fahrer].kann === 'schraub') { h.t += 1; seg(h, 'halt', h.t - 1, h.t); l.zustand = Math.min(100, l.zustand + 8); return { fertig: { art: 'ok', text: 'Panne, selbst repariert', t: h.t } }; }
      h.t += 3; seg(h, 'halt', h.t - 3, h.t); buche(s, p, -e, 'reparatur'); l.zustand = Math.min(100, l.zustand + 14);
      return { art: 'meldung', titel: 'Panne', text: `${aus(s, ['Die Lichtmaschine', 'Der Turbolader', 'Die Wasserpumpe', 'Die Kupplung', 'Der Anlasser'])} hat aufgegeben. Drei Stunden warten und ${euro(e)}.`, schlecht: 1 };
    }
    const c = umstand(s, l), l2 = Object.keys(D.EREIGNISSE).filter((id) => { const e = D.EREIGNISSE[id]; return (id === 'schnee' ? aktiveNews(s).schnee || rnd(s) < 0.4 : 1) && e.wo(c) && !(s.letzte || []).includes(id); });
    if (!l2.length) return null; const id = gewichtet(s, l2, (x) => ['block', 'schnee', 'kuehl', 'zoll'].includes(x) ? 4 : x === 'stau' ? 1.8 : 1);
    s.letzte = [id, ...(s.letzte || [])].slice(0, 5); const e = D.EREIGNISSE[id];
    return { art: 'ereignis', id, titel: e.titel, text: e.text(c), wahl: e.wahl.map((w) => [w[0], w[1]]) };
  }
  function umstand(s, l) {
    const e = l.pos.ort ? null : STRASSEN[l.pos.e], fz = D.FAHRER[l.fahrer];
    return { strasse: e ? e.name : 'Autobahn', berg: !!e && e.berg, grenze: !!e && Object.keys(e.maut).length > 1 && !e.maut.CH, zuerich: !!e && (e.a === 'ZRH' || e.b === 'ZRH'), kuehl: l.auflieger === 'kuehl' && l.fracht.some((f) => f.auf && ware(f.j).auf === 'kuehl'), strom: !!D.LKW[l.typ].strom, fahrer: fz.name, ziel: STAEDTE[haltOrt(l, l.halte[0])].name };
  }
  const euro = (n) => `${n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} €`;
  const LAST_TEXT = { gesamt: 'zu schwer', antrieb: 'die Antriebsachse trägt zu viel', achsen: 'die Achsen hinten tragen zu viel', leicht: 'vorn fehlt Gewicht auf der Antriebsachse' };
  /** Antwort auf l.frage. Gibt { text, euro, schlecht } für die Anzeige oder null zurück. */
  function antworte(s, l, wahl) {
    const p = besitzer(s, l), h = l.heute, f = l.frage, vorher = p.geld; l.frage = undefined;
    if (f.art === 'meldung') return null;
    if (f.art === 'feierabend') {
      if (wahl === 'schlafen') { h.schluss = 1; return null; }
      if (wahl === 'zehner') { l.zehner--; h.limit += 1; return null; }
      h.schwarz = (h.schwarz || 0) + 1; h.limit += 1; p.stat.schwarz++;
      if (rnd(s) < f.kontrolle) { const e = strafe(p, 420 * h.schwarz); buche(s, p, -e, 'strafe'); h.gestoppt = h.schluss = 1; p.stat.erwischt++; return { titel: 'Erwischt!', text: `Der Beamte liest die Tachoscheibe wie einen Krimi. ${euro(e)} Strafe und sofort ins Bett.`, schlecht: 1 }; }
      if (rnd(s) < f.schlaf) { const e = strafe(p, 900); buche(s, p, -e, 'reparatur'); l.zustand = Math.max(5, l.zustand - 30); h.schluss = 1; return { titel: 'Sekundenschlaf', text: `Der Leitplanke geht es gut, dem Lkw weniger. ${euro(e)} und 30 Punkte Zustand.`, schlecht: 1 }; }
      return null;
    }
    const x = {
      geld: (e, art) => buche(s, p, art === 'strafe' ? -strafe(p, -e) : e, art), zeit: (z) => { h.t = Math.max(h.start, h.t + z); if (z > 0) seg(h, 'halt', h.t - z, h.t); }, zustand: (n) => { l.zustand = Math.max(5, Math.min(100, l.zustand + n)); },
      chance: (c) => rnd(s) < c, treue: (n) => { const da = l.fracht.find((y) => y.auf) || l.fracht[0]; if (da) { const k = ware(da.j).k; p.treue[k] = (p.treue[k] || 0) + n; } }, verdorben: (ab) => { const da = l.fracht.find((y) => y.auf && ware(y.j).auf === 'kuehl'); if (da) l.verdorben = { id: da.j.id, ab }; },
    };
    const text = D.EREIGNISSE[f.id].wahl[wahl][2](x); return { titel: f.titel, text, schlecht: p.geld < vorher };
  }
  function tagesende(s, p, l) {
    const h = l.heute; h.fertig = 1; l.spaet = Math.max(0, h.limit - LENK - (h.schwarz ? 0 : 1)); if (h.schwarz) l.spaet = h.schwarz;
    if (l.pos.ort !== p.heim) buche(s, p, -SPESEN, 'spesen'); else if (p.ausbau.werk) l.zustand = Math.max(l.zustand, 96);
  }

  // ---- Büro ----
  const werkPreis = (p, l, ort) => Math.round((60 + (100 - l.zustand) * 17) * (ort === p.heim ? 0.75 : 1) / 10) * 10;
  const maxLkw = (s, p) => solo(s) ? 2 + 2 * (p.ausbau.hof || 0) : s.spieler.length > 4 ? 3 : 4;
  const frei = (l) => !l.halte.length && !l.fracht.length;
  const vergeben = (s) => new Set(s.spieler.flatMap((p) => p.lkw.map((l) => l.fahrer)));
  function miete(s, p, typ, fahrer) {
    const preis = D.LKW[typ].woche; if (p.lkw.length >= maxLkw(s, p)) return 'Kein Platz am Hof'; if (p.geld < preis) return 'Zu wenig Geld'; if (vergeben(s).has(fahrer)) return 'Schon vergeben';
    buche(s, p, -preis, 'leasing'); p.lkw.push(neuerLkw(s, p, typ, fahrer)); return null;
  }
  const neuerLkw = (s, p, typ, fahrer) => ({ id: s.nr++, typ, fahrer, auflieger: 'plane', zustand: D.LKW[typ].zustand, pos: { ort: p.heim }, fracht: [], halte: [], zehner: zehnerVoll(fahrer), km: 0, laune: 3, seit: s.tag });
  const zehnerVoll = (f) => D.FAHRER[f].kann === 'sitz' ? 3 : 2;
  function gibZurueck(s, p, l) { if (!frei(l) || l.pos.ort !== p.heim) return 'Nur leer und am Hof'; if (p.lkw.length < 2) return 'Einen brauchst du noch'; p.lkw = p.lkw.filter((x) => x !== l); return null; }
  function sattleUm(s, p, l, a) { if (!frei(l) || l.pos.ort !== p.heim) return 'Nur leer und am Hof'; l.auflieger = a; return null; }
  const ausbauPreis = (p, id) => { const a = D.AUSBAU[id]; return Array.isArray(a.preis) ? a.preis[p.ausbau[id] || 0] : p.ausbau[id] ? undefined : a.preis; };
  function baueAus(s, p, id) { const e = ausbauPreis(p, id); if (e === undefined) return 'Hast du schon'; if (p.geld < e) return 'Zu wenig Geld'; buche(s, p, -e, 'ausbau'); p.ausbau[id] = (p.ausbau[id] || 0) + 1; return null; }
  function tanke(s, p, liter) { liter = Math.min(liter, TANK_MAX - p.tank); if (liter <= 0) return 'Der Tank ist voll'; if (p.geld < liter * s.diesel) return 'Zu wenig Geld'; buche(s, p, -liter * s.diesel, 'diesel'); p.tank += liter; return null; }
  function zeigeAn(s, p, l) { const q = besitzer(s, l); if (p.anzeige === s.tag || q === p) return 'Heute nicht mehr'; if (p.geld < 200) return 'Zu wenig Geld'; buche(s, p, -200, 'extra'); p.anzeige = s.tag; l.anzeige = { von: s.spieler.indexOf(p) }; return null; }

  // ---- Ausschreibung: Wer fährt billiger? ----
  function ausschreiben(s) {
    s.tag++; let j; for (let i = 0; i < 30; i++) { j = neuerAuftrag(s, { ware: aus(s, ['papier', 'coil', 'traeger', 'teile', 'dosen', 'bier', 'moebel', 'waschm', 'fliesen']) }); if (j.km > 380 && j.km < 850 && !j.schwer && !j.express) break; } s.tag--;
    j.preis = Math.round(j.preis * 1.65 / 50) * 50; j.bis.tag += 1; j.gross = 1;
    const n = s.spieler.length, r = Array.from({ length: n }, (_, i) => (s.reihe[0] + i) % n);
    s.aus = { j, start: j.preis, preis: j.preis, hoch: null, drin: solo(s) ? [0, ...s.gegner.map((g, i) => -1 - i)] : r, dran: 0 }; s.phase = 'ausschreibung';
    if (solo(s)) for (const g of s.gegner) g.grenze = Math.round(j.preis * zwischen(s, 0.42, 0.8) / 50) * 50;
  }
  const bieter = (s) => s.aus.drin[s.aus.dran];
  const gebot = (s, stufe) => s.aus.hoch === null && stufe === 1 ? s.aus.preis : Math.round(s.aus.preis * (stufe === 1 ? 0.93 : 0.8) / 10) * 10;
  /* stufe: 0 raus, 1 knapp unterbieten, 2 kräftig unterbieten */
  function biete(s, stufe) {
    const a = s.aus, wer = bieter(s);
    if (stufe) { a.preis = gebot(s, stufe); a.hoch = wer; a.dran = (a.dran + 1) % a.drin.length; }
    else { a.drin.splice(a.dran, 1); if (a.dran >= a.drin.length) a.dran = 0; }
    if (!a.drin.length || (a.drin.length === 1 && a.hoch === a.drin[0])) {
      a.fertig = 1; a.j.preis = a.hoch === null ? a.start : a.preis;
      if (a.hoch === null) s.markt.push({ ...a.j, preis: Math.round(a.start * 0.62 / 10) * 10 }); else if (a.hoch >= 0) s.spieler[a.hoch].buch.push(a.j);
    }
  }
  const gegnerGebot = (s) => { const g = s.gegner[-1 - bieter(s)]; return gebot(s, 1) >= g.grenze ? (gebot(s, 2) > g.grenze * 1.25 && rnd(s) < 0.35 ? 2 : 1) : 0; };

  // ---- Ablauf ----
  function neu({ art = 'match', spieler: leute, tage = 10, saat }) {
    const s = { v: 1, art, saat: saat === undefined ? (Math.random() * 2 ** 31) | 0 : saat, nr: 1, tag: 0, tage: art === 'solo' ? Infinity : tage, markt: [], morgen: [], diesel: 1.32, dieselLauf: [1.32], news: null, spieler: [], reihe: [], dran: 0, phase: 'plan' };
    if (art === 'solo') s.gegner = [{ name: 'Huber Trans', farbe: '#5a6b7c' }, { name: 'Pünktlich & Co', farbe: '#7a4bb0' }];
    const topf = mische(s, ['ferdl', 'milena', 'kurti', 'ayse', 'branko', 'lois', 'hanni', 'dragana', 'resi', 'jean', 'uschi', 'zoltan', 'gitti', 'fatima']);
    leute.forEach((x, i) => {
      const p = { name: x.name, farbe: x.farbe, dunkel: x.dunkel, platz: x.platz, bot: x.bot || 0, heim: x.heim, geld: art === 'solo' ? 4500 : 4000, lkw: [], buch: [], tank: 0, treue: {}, ausbau: {}, woche: {}, wochen: [], ziele: [], stat: { geliefert: 0, puenktlich: 0, km: 0, leer: 0, zugleich: 0, waren: {}, adr: 0, zuerich: 0, schwarz: 0, erwischt: 0, pannen: 0, besteLeer: 9, besteWoche: 0 } };
      s.spieler.push(p); s.reihe.push(i); p.lkw.push(neuerLkw(s, p, art === 'solo' ? 'rost' : 'pferd', art === 'solo' ? 'gustl' : topf[i * 2]));
      if (art !== 'solo') p.lkw.push(neuerLkw(s, p, 'rost', topf[i * 2 + 1]));
    });
    const von = Math.floor(rnd(s) * leute.length); s.erster = von; ordne(s); marktAuffrischen(s);
    for (const p of s.spieler) for (let i = 0; i < 2; i++) s.markt.push(neuerAuftrag(s, { von: p.heim, ware: i ? undefined : aus(s, ['teile', 'bier', 'moebel', 'dosen', 'waschm', 'zwerge']) }));
    if (art === 'match') ausschreiben(s); return s;
  }
  const ordne = (s) => { const n = s.spieler.length; s.reihe = Array.from({ length: n }, (_, i) => (s.erster + s.tag + i) % n); s.dran = 0; };
  /** Nach dem Feierabend aller Lkw: nächster Spieler oder nächster Tag. */
  function weiter(s) {
    const p = spieler(s); for (const l of p.lkw) l.heute = null; pruefeZiele(s, p);
    if (s.dran < s.reihe.length - 1) { s.dran++; s.phase = 'plan'; return; }
    s.tag++;
    for (const q of s.spieler) for (const j of q.buch.slice()) if (j.bis.tag + 1 < s.tag) { q.buch = q.buch.filter((x) => x !== j); buche(s, q, -strafe(q, j.preis * 0.4), 'strafe'); }
    if (s.tag % 5 === 0) { wochenende(s); return; } morgen(s);
  }
  function morgen(s) {
    const n = aktiveNews(s), alt = s.diesel; let d = s.diesel * (1 + zwischen(s, -0.045, 0.045)) + (1.32 - s.diesel) * 0.12;
    if (n.diesel && s.news.tag === s.tag - 1) d = alt * (1 + n.diesel * (rnd(s) < 0.75 ? 1 : -0.5)); // Gerüchte stimmen nicht immer
    s.diesel = Math.round(Math.min(1.95, Math.max(0.95, d)) * 100) / 100; s.dieselLauf = [...s.dieselLauf, s.diesel].slice(-12);
    if (!s.news || s.tag - s.news.tag >= 2) { const frei_ = D.NEUES.filter((x) => !s.news || x.id !== s.news.id); s.news = rnd(s) < 0.75 ? { id: aus(s, frei_).id, tag: s.tag } : null; }
    ordne(s); marktAuffrischen(s); s.phase = 'plan';
    const takt = solo(s) ? s.tag % 5 === 1 || s.tag % 5 === 3 : s.spieler.length > 3 ? s.tag % 2 === 0 : true;
    if (takt && s.tag < s.tage - 1) ausschreiben(s);
  }
  function wochenende(s) {
    s.phase = 'woche'; s.letzteWoche = s.tag >= s.tage;
    for (const p of s.spieler) {
      let lohn = 0, lea = 0; const heim = [];
      for (const l of p.lkw) {
        lohn += D.FAHRER[l.fahrer].lohn; lea += D.LKW[l.typ].woche + D.AUFLIEGER[l.auflieger].woche; l.zehner = zehnerVoll(l.fahrer); l.spaet = 0;
        if (l.pos.ort === p.heim || D.FAHRER[l.fahrer].kann === 'genuegsam') { l.laune = Math.min(3, l.laune + 1); if (l.pos.ort === p.heim && p.ausbau.werk) l.zustand = Math.max(l.zustand, 96); } else { l.laune--; if (l.laune <= 0) { buche(s, p, -400, 'lohn'); l.laune = 2; heim.push(l.fahrer); } }
      }
      buche(s, p, -lohn, 'lohn'); buche(s, p, -lea, 'leasing'); buche(s, p, -BUERO, 'buero');
      if (p.geld < 0) buche(s, p, p.geld * 0.06, 'zinsen');
      if (s.letzteWoche) schlussrechnung(s, p);
      const w = p.woche, st = p.stat; w.gewinn = Object.entries(w).reduce((a, [k, v]) => ['km', 'leer', 'gewinn', 'heim'].includes(k) ? a : a + v, 0); w.heim = heim;
      if (w.km > 1200) st.besteLeer = Math.min(st.besteLeer, (w.leer || 0) / w.km); st.besteWoche = Math.max(st.besteWoche, w.gewinn);
      p.wochen.push(w); if (p.wochen.length > 30) p.wochen.shift(); p.woche = {}; pruefeZiele(s, p);
    }
    if (solo(s) && s.spieler[0].geld < DISPO_MINUS) s.pleite = 1;
  }
  /* Am Schluss zählt auch, was noch rollt: angefangene Ladung nach gefahrener Strecke, gebunkerter Diesel zum Tagespreis. */
  function schlussrechnung(s, p) {
    for (const l of p.lkw) for (const f of l.fracht) if (f.auf) { const rest = K.rest(l.pos, f.j.nach, 'km'); buche(s, p, Math.max(0, 1 - rest / f.j.km) * 0.75 * wert(s, p, l, f.j), 'fracht'); }
    if (p.tank > 0) { buche(s, p, p.tank * s.diesel * 0.9, 'diesel'); p.tank = 0; }
  }
  function montag(s) { if (s.letzteWoche || s.pleite) { s.phase = 'ende'; return; } morgen(s); }
  function pruefeZiele(s, p) { if (!solo(s)) return; for (const z of D.ZIELE) if (!p.ziele.includes(z.id) && z.wenn(p)) { p.ziele.push(z.id); buche(s, p, z.lohn, 'extra'); (s.neueZiele = s.neueZiele || []).push(z.id); } }
  const rangliste = (s) => s.spieler.map((p, i) => ({ p, i })).sort((a, b) => b.p.geld - a.p.geld);

  const Regeln = { K, D, REIHEN, LENK, SCHICHT, PAUSE, TANK_MAX, DISPO_MINUS, HEIME, TAGE, HAUS_BONUS, SPESEN, BUERO, LAST_TEXT, rnd, neu, spieler, wochentag, ware, finde, aktiveNews, mitte, achsen, ueberTonnen, ladungen, passt, hindernis, startzeit, arbeit, haltOrt, vorschau, klon, spaetTage, nachlass, nimm, storno, stornoPreis, schiebe, lastProbe, ueberladen, besitzer, verbrauch, wert, aufschlag, hausspedition, grenzwert, losfahren, lkwDran, fahreWeiter, antworte, werkPreis, maxLkw, frei, vergeben, miete, gibZurueck, sattleUm, ausbauPreis, baueAus, tanke, zeigeAn, bieter, gebot, biete, gegnerGebot, weiter, montag, rangliste, euro };
  if (typeof module !== 'undefined') module.exports = Regeln; else window.Regeln = Regeln;
})();
