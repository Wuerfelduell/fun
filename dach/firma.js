/* Spielregeln des Betriebs: Zeit, Wetter, Geld, Reihenfolge, offene Dächer, Übergabe, Speichern. Keine Bilder, keine Knöpfe. */
(() => {
  const { MANGEL, WERK, STUFEN, TYP, neuerAuftrag } = Daten;
  const { TUN, FALL, neuerFall } = Faelle;
  const { misch, enge, rnd, ri, wahl } = Hand;
  const KEY = 'dachschaden.v1', AN = 7, AUS = 17, FIX = 35, STURM = 60, STUNDE = 45, STEUER = 0.4;

  const Firma = {
    G: null, STURM,
    neu() { const alt = Firma.G; Firma.G = { v: 1, geld: 1500, ruf: 0, tag: 1, uhr: AN, wz: {}, wetter: [], jobs: [], offen: -1, angebote: [], akte: [], stumm: alt ? alt.stumm : false }; Firma.himmel(); Firma.angebote(true); Firma.sichern(); },
    laden() {
      try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { Firma.G = s; Firma.himmel(); return; } } catch (e) { try { localStorage.setItem(`${KEY}.defekt`, localStorage.getItem(KEY)); } catch (x) { /* kein Speicher */ } }
      Firma.neu();
    },
    sichern() { try { localStorage.setItem(KEY, JSON.stringify(Firma.G)); } catch (e) { /* kein Speicher */ } },
    get S() { return Firma.G.jobs[Firma.G.offen] || null; },

    // ---------- Wetter ----------
    /** Jeder Tag: drei Abschnitte (Vormittag, Nachmittag, Nacht) mit Wahrscheinlichkeit p und dem, was wirklich kommt. wetter[0] ist heute. */
    neuerTag(tag, vor) {
      const jahr = Math.cos((tag + 95 - 200) / 365 * 6.283), lage = enge((vor ? vor.lage : 0.35) + rnd(-0.32, 0.32) + (0.38 - (vor ? vor.lage : 0.35)) * 0.25, 0.03, 0.95);
      const a = [0, 1, 2].map(() => { const p = Math.round(enge(lage + rnd(-0.16, 0.16), 0.03, 0.95) * 20) * 5; return { p, r: Math.random() * 100 < p }; });
      return { tag, lage, a, wind: Math.round(enge(12 + lage * 34 + rnd(-10, 26) + (Math.random() < 0.08 ? 25 : 0), 4, 95)), temp: Math.round(9 + jahr * 10 + rnd(-4, 4) - lage * 3), dreh: [rnd(-12, 12), rnd(-22, 22)] };
    },
    himmel() { const W = Firma.G.wetter; while (W.length && W[0].tag < Firma.G.tag) W.shift(); while (W.length < 4) W.push(Firma.neuerTag(W.length ? W[W.length - 1].tag + 1 : Firma.G.tag, W[W.length - 1])); },
    heute: () => Firma.G.wetter[0],
    teil: () => (Firma.G.uhr < 12 ? 0 : 1),
    regnet: () => Firma.heute().a[Firma.teil()].r,
    /** Vorhersage für Tag i (0 = heute): weiter weg wird sie unschärfer. */
    vorhersage(i) { const w = Firma.G.wetter[i], f = i < 2 ? 0 : w.dreh[i - 2]; return w.a.map((x) => Math.round(enge(x.p + f, 5, 95) / 5) * 5); },

    zeit(h) {
      const G = Firma.G; let nass = [];
      while (h > 0.001) { const bis = G.uhr < 12 ? 12 : AUS, s = Math.min(h, bis - G.uhr); if (s > 0) { if (Firma.regnet()) nass = nass.concat(Firma.regenrein()); G.uhr += s; h -= s; } if (G.uhr >= AUS - 0.01) nass = nass.concat(Firma.nacht()); }
      G.uhr = Math.round(G.uhr * 4) / 4; return [...new Set(nass)];
    },
    /** Es regnet gerade: Wer hat ein offenes Dach ohne Plane? Je Abschnitt einmal. */
    regenrein() { const G = Firma.G, st = `${G.tag}.${G.uhr >= AUS - 0.01 ? 2 : Firma.teil()}`; return G.jobs.filter((S) => S.art === 'bau' && S.offen && !S.plane && S.zuletzt !== st).map((S) => { S.zuletzt = st; S.nass++; return S.id; }); },
    nacht() { const G = Firma.G; let n = []; if (Firma.heute().a[2].r) { G.uhr = AUS; n = Firma.regenrein(); } G.tag++; G.uhr = AN; G.geld -= FIX; Firma.himmel(); return n; },
    feierabend() { const h = AUS - Firma.G.uhr; return Firma.zeit(h); },
    abwarten() { return Firma.zeit(Firma.G.uhr < 12 ? 12 - Firma.G.uhr : AUS - Firma.G.uhr); },

    // ---------- Betrieb ----------
    stufe: () => STUFEN.filter(([r]) => Firma.G.ruf >= r).length - 1,
    plaetze: () => STUFEN[Firma.stufe()][2],
    hat: (id, S = Firma.S) => !!Firma.G.wz[id] || !!(S && S.leih && S.leih[id]),
    leihpreis: (id) => Math.max(20, Math.round(WERK[id].p / 100) * 10),
    leihen(id, S = Firma.S) { Firma.zahl(S, Firma.leihpreis(id)); (S.leih = S.leih || {})[id] = true; Firma.sichern(); },
    kaufen(id) { const G = Firma.G; if (G.geld < WERK[id].p) return 'Dafür reicht das Geld nicht.'; G.geld -= WERK[id].p; G.wz[id] = true; Firma.sichern(); return ''; },
    zahl(S, e) { Firma.G.geld -= e; if (S) S.kosten += e; },
    angebote(erst) {
      const G = Firma.G, st = Firma.stufe(); if (erst) { G.angebote = [neuerFall('rutsch'), neuerAuftrag('huette'), neuerFall('riss'), neuerAuftrag('rinne'), neuerAuftrag('sturm')]; return; }
      const zul = G.akte.slice(-7).map((x) => x.was), fr = (l) => misch(l).sort((a, b) => zul.includes(a) - zul.includes(b)), T = Object.keys(TYP).filter((t) => TYP[t].stufe <= st), F = Object.keys(FALL).filter((t) => FALL[t].stufe <= st);
      const hoch = fr(T.filter((t) => TYP[t].stufe === st)).slice(0, 2), fh = fr(F.filter((t) => FALL[t].stufe === st)).slice(0, 2);
      G.angebote = misch([...[...new Set([...hoch, ...fr(T)])].slice(0, 3).map(neuerAuftrag), ...[...new Set([...fh, ...fr(F)])].slice(0, 3).map(neuerFall)]);
    },
    annehmen(i) { const G = Firma.G, S = G.angebote.splice(i, 1)[0]; S.start = G.tag; S.anzahlung = S.art === 'bau' ? Math.round(S.preis * 0.4 / 10) * 10 : 0; G.geld += S.anzahlung; G.jobs.push(S); G.offen = G.jobs.length - 1; Firma.sichern(); },
    bautag: (S) => Firma.G.tag - S.start + 1,

    // ---------- Bau ----------
    arb: (S) => TYP[S.typ].arb,
    /** Was steht im Weg? Leerer Text: kann losgehen. */
    imWeg(S, id) {
      const B = Firma.arb(S), A = B[id], w = Firma.heute();
      for (const v of A.nach || []) if (!S.a[v]) return B[v].offen;
      if (A.art && !Object.keys(S.a).some((v) => !B[v].art)) return 'Es gibt noch nichts zu prüfen.';
      if (A.trocken && Firma.regnet()) return 'Es regnet. Auf nassem Grund hält das nicht.';
      if ((A.dach || A.auf) && w.wind >= STURM) return `Wind mit ${w.wind} km/h. Heute geht niemand aufs Dach.`;
      return '';
    },
    erledigt(S, id, erg) {
      const B = Firma.arb(S), A = B[id]; Firma.zahl(S, (erg.eur === undefined ? A.eur : erg.eur) || 0);
      let h = erg.h === undefined ? A.h : erg.h; if (A.aufzug && Firma.hat('aufzug', S)) h = Math.max(1, h / 2); if (A.plan && Firma.hat('plane', S)) h = 0.5;
      const dach = A.dach || A.auf || A.zu; if (S.plane && dach && !A.plan) { S.plane = false; h += 0.25; } if (A.auf) S.offen = true; const m = erg.m || [];
      // Schließt die Arbeit das Dach, ist es erst danach dicht. Regen während der Arbeit zählt noch.
      const n = Firma.zeit(h); if (A.zu) S.offen = false; if (A.plan && !m.some((x) => x.id === 'planelose')) S.plane = true;
      const e = S.a[id] = { tag: Firma.G.tag, werte: erg.werte || [], m, wahl: erg.wahl }; let bef = null;
      if (A.art) { bef = []; Object.entries(S.a).forEach(([von, x]) => { if (von !== id) x.m.forEach((q) => { if (MANGEL[q.id].bei === A.art) { q.gef = true; bef.push({ ...q, von }); } }); }); e.bef = bef.length; } else Object.keys(S.a).forEach((t) => { if (B[t].art) delete S.a[t]; });
      Firma.sichern(); return { bef, nass: n };
    },
    zudecken(S, erg) { Firma.zahl(S, Firma.G.wz.plane ? 0 : 30); const lose = (erg.m || []).some((x) => x.id === 'planelose'); const n = Firma.zeit(Firma.hat('plane', S) ? 0.5 : 1); S.plane = !lose; Firma.sichern(); return n; },
    haengtDran(S, id) { const B = Firma.arb(S), l = [id]; for (let i = 0; i < l.length; i++) Object.keys(B).forEach((w) => { if (!l.includes(w) && S.a[w] && !B[w].art && (B[w].nach || []).includes(l[i])) l.push(w); }); return l; },
    rueckbauPreis: (S, l) => ({ h: Math.max(0.5, Math.round(l.length * 0.75 * 4) / 4), eur: Math.round(l.reduce((s, i) => s + (Firma.arb(S)[i].eur || 0) * 0.35, 0) / 5) * 5 + l.length * 10 }),
    rueckbau(S, id) { const l = Firma.haengtDran(S, id), p = Firma.rueckbauPreis(S, l), B = Firma.arb(S); l.forEach((w) => { delete S.a[w]; }); Object.keys(S.a).forEach((t) => { if (B[t].art) delete S.a[t]; }); if (l.some((w) => B[w].zu)) S.offen = true; Firma.zahl(S, p.eur); const n = Firma.zeit(p.h); Firma.sichern(); return n; },
    fehlt: (S) => Object.keys(Firma.arb(S)).filter((id) => !Firma.arb(S)[id].frei && !S.a[id]),

    // ---------- Schadenssuche ----------
    dauer(S, min) { S.min += min; const n = Firma.zeit(Math.ceil(min / 15) / 4); Firma.sichern(); return n; },
    schlauch(S, x, y) { const r = Leck.wasser(S.haus, { schlauch: [x, y] }); Firma.dauer(S, 15); return r; },
    reparieren(S, id, x, y, ort, erg) {
      const T = TUN[id], h = S.haus, da = h.D.filter((d) => !d.fest && !d.harmlos), hier = (d) => (Math.abs(d.x - x) <= (y < 0 ? 12 : ['kaminneu', 'fblech', 'fneu', 'kblech', 'kraeum', 'neudach', 'neuflach', 'eisdaemm', 'luke', 'abluft', 'rohrdaemm', 'attika', 'eishack', 'first', 'kuppel'].includes(id) ? 12 : 0) && (y < 0 || Math.abs(d.y - y) <= (T.heilt.length > 1 || ort === 'innen' || ['kblech', 'kraeum', 'first', 'attika', 'eishack', 'kuppel'].includes(id) ? 12 : 0)));
      const fern = (id === 'rohrdaemm' && 1) || (id === 'abluft' && 3), nah = (d) => Math.abs(d.x - x) <= 1 && Math.abs(d.y - y) <= 1; let getroffen = da.filter((d) => T.heilt.includes(d.id) && (hier(d) || (['nacken', 'frinne', 'mansch', 'mast', 'gully', 'kappe'].includes(id) && nah(d))));
      if (id === 'silikon') getroffen = da.filter((d) => d.x === x && d.y === y && !DTR(d)); if (id === 'tausch' || id === 'flick' || id === 'schweiss') getroffen = da.filter((d) => T.heilt.includes(d.id) && d.x === x && d.y === y);
      if (id === 'unten') { getroffen = []; const vor = h.udloch.length; h.udloch = h.udloch.filter(([a, b]) => Math.abs(a - x) > 1 || Math.abs(b - y) > 1); if (h.udloch.length < vor) S.m.push({ id: 'nurunten' }); }
      if (fern) getroffen = getroffen.filter((d) => Math.hypot(d.x - x, d.y - y) <= fern + 0.5);
      getroffen.forEach((d) => { d.fest = 1; d.mit = id; }); const m = erg && erg.m ? erg.m.map((q) => ({ ...q })) : []; if (T.m && id !== 'unten' && (id !== 'silikon' || getroffen.length) && (!T.nurwenn || getroffen.some((d) => d.id === T.nurwenn)) && (id !== 'rloet' || getroffen.length)) m.push({ id: T.m, x, y });
      // Wer dieselbe Stelle später ordentlich macht, löscht das Silikon
      if (id !== 'silikon') { S.m = S.m.filter((q) => !(q.id === 'silikon' && q.x === x && q.y === y)); h.D.filter((d) => d.mit === 'silikon' && T.heilt.includes(d.id) && (hier(d) || nah(d))).forEach((d) => { d.mit = id; S.m = S.m.filter((q) => !(q.id === 'silikon' && q.x === d.x && q.y === d.y)); }); } if (['rtrenn'].includes(id)) { S.m = S.m.filter((q) => q.id !== 'kupferwieder'); h.D.filter((d) => d.id === 'kupfer').forEach((d) => { d.fest = 1; }); }
      S.m = S.m.concat(m); S.taten.push(id); Firma.zahl(S, T.eur); Firma.dauer(S, T.min); return getroffen.length;
    },

    // ---------- Übergabe ----------
    maengel(S) { const roh = S.art === 'fall' ? S.m.filter((q) => q.id !== 'nurunten' || S.haus.D.some((d) => !d.fest && !d.harmlos)) : Object.entries(S.a).flatMap(([von, e]) => e.m.map((m) => ({ ...m, von }))); if (S.nass) roh.push({ id: 'nassdach', wert: `${S.nass}-mal`, mal: S.nass }); return roh.filter((x, i) => roh.findIndex((y) => y.id === x.id) === i); },
    urteil(S) {
      const m = Firma.maengel(S), ab = Math.min(Math.round(S.preis * 0.65), m.reduce((s, x) => s + Math.round(MANGEL[x.id].k * (x.mal || 1) * (S.art === 'fall' ? 0.6 : 1)), 0)), u = { m, abzug: ab, spaet: 0, verzug: 0, bonus: 0 };
      if (S.art === 'fall') {
        const alle = S.haus.D.filter((d) => !d.harmlos); u.rest = Leck.offen(S.haus); u.gefunden = alle.length - alle.filter((d) => !d.fest).length; u.alle = alle.length; u.geloest = !u.rest.length;
        u.unnoetig = S.taten.filter((t) => TUN[t].teuer); u.ueber = Math.max(0, S.min - S.zeit); u.lohn = u.geloest ? S.preis : Math.round(S.preis * 0.35 * u.gefunden / u.alle); u.spaet = Math.round(u.ueber / 60 * STUNDE);
        u.bonus = u.geloest && !m.length && S.min <= S.zeit * 0.6 ? Math.round(S.preis * 0.12) : 0; u.ruf = u.geloest ? Math.max(2, 9 + FALL[S.fall].stufe * 4 - m.length * 3 - u.unnoetig.length * 4 - (u.ueber > 120 ? 2 : 0)) : -7;
      } else { u.verzug = Math.max(0, Firma.bautag(S) - S.frist); u.spaet = Math.min(Math.round(S.preis * 0.18), u.verzug * Math.max(20, Math.round(S.preis * 0.02))); u.lohn = S.preis; u.bonus = m.length ? 0 : Math.round(S.preis * 0.08); u.ruf = Math.max(-9, 9 + TYP[S.typ].stufe * 8 - m.length * 3 + (m.length ? 0 : 6) - (u.verzug ? 3 : 0)); }
      u.summe = u.lohn + u.bonus - u.abzug - u.spaet; u.steuer = Math.round(Math.max(0, u.summe - S.kosten) * STEUER); u.summe -= u.steuer; u.sterne = enge(5 - m.length - (u.verzug || u.ueber > 60 ? 1 : 0) - (S.art === 'fall' && !u.geloest ? 4 : 0), 1, 5); return u;
    },
    uebergeben(S) { const G = Firma.G, u = Firma.urteil(S), vor = Firma.stufe(); G.geld += u.summe - S.anzahlung; G.ruf = Math.max(0, G.ruf + u.ruf); G.akte.push({ n: S.n, was: S.typ || S.fall, kunde: S.kunde, sterne: u.sterne, gewinn: Math.round(u.summe - S.kosten) }); G.akte = G.akte.slice(-40); Firma.weg(S); Firma.angebote(); Firma.sichern(); return { ...u, auf: Firma.stufe() > vor }; },
    weg(S) { const G = Firma.G; G.jobs.splice(G.jobs.indexOf(S), 1); G.offen = G.jobs.length ? 0 : -1; },
    aufgeben(S) { const G = Firma.G; G.geld -= S.anzahlung; G.ruf = Math.max(0, G.ruf - 8); G.akte.push({ n: S.n, was: S.typ || S.fall, kunde: S.kunde, sterne: 1, gewinn: Math.round(-S.kosten), auf: true }); Firma.weg(S); if (!G.angebote.length) Firma.angebote(); Firma.sichern(); },
    /** Beim Absturzrisiko schaut manchmal das Arbeitsinspektorat vorbei. */
    kontrolle(S) { if (S.art !== 'bau' || S.kontrolliert || !S.a.sicher || !S.a.sicher.m.some((q) => q.id === 'absturz') || Math.random() > 0.14) return 0; S.kontrolliert = true; Firma.zahl(S, 480); return 480; },
  };
  const DTR = (d) => { const D = Leck.DEFEKT[d.id]; return D.trocken || D.stau || D.flaeche; };
  window.Firma = Firma;
})();
