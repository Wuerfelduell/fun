/* Spielregeln der Werkstatt: Zeit, Geld, Aufträge, Reihenfolge, Prüfen, Übergabe, Speichern. Kein Bild, keine Knöpfe, die stehen in ui.js. */
(() => {
  const { MANGEL, MASCHINE, TYP, STUFEN, KLINGE, neuerAuftrag } = Daten;
  const { PRUEFUNG, MASSNAHME, FALL, neuerFall } = Faelle;
  const { misch, enge } = Hand;
  const KEY = 'spanferkel.v1', AN = 7, AUS = 17, FIX = 20; // FIX: Miete und Strom je Tag

  const Bude = {
    G: null,
    neu() {
      const alt = Bude.G;
      Bude.G = { v: 1, geld: 900, ruf: 0, tag: 1, uhr: AN, wz: {}, scharf: { hobel: 0.9, eisen: 0.9, saege: 0.9 }, stuecke: [], offen: -1, angebote: [], akte: [], stumm: alt ? alt.stumm : false };
      Bude.angebote(true);
      Bude.sichern();
    },
    laden() {
      try {
        const s = JSON.parse(localStorage.getItem(KEY));
        if (s && s.v === 1) { Bude.G = s; return; }
      } catch (e) {
        try { localStorage.setItem(`${KEY}.defekt`, localStorage.getItem(KEY)); } catch (x) { /* kein Speicher */ }
      }
      Bude.neu();
    },
    sichern() { try { localStorage.setItem(KEY, JSON.stringify(Bude.G)); } catch (e) { /* kein Speicher */ } },

    // ---------- Betrieb ----------
    get S() { return Bude.G.stuecke[Bude.G.offen] || null; },
    stufe: () => STUFEN.filter(([r]) => Bude.G.ruf >= r).length - 1,
    baenke: () => STUFEN[Bude.stufe()][2],
    hat: (id, S = Bude.S) => !!Bude.G.wz[id] || !!(S && S.leih && S.leih[id]),
    leihpreis: (id) => Math.round(MASCHINE[id].p / 140) * 10,
    leihen(id) { Bude.zahl(Bude.S, Bude.leihpreis(id)); (Bude.S.leih = Bude.S.leih || {})[id] = true; Bude.sichern(); },
    kaufen(id) {
      if (Bude.G.geld < MASCHINE[id].p) return 'Dafür reicht das Geld nicht.';
      Bude.G.geld -= MASCHINE[id].p;
      Bude.G.wz[id] = true;
      Bude.sichern();
      return '';
    },
    zahl(S, e) { Bude.G.geld -= e; if (S) S.kosten += e; },
    zeit(h) {
      const G = Bude.G;
      G.uhr += h;
      while (G.uhr >= AUS - 0.01) { G.uhr -= AUS - AN; Bude.nacht(); }
      G.uhr = Math.round(G.uhr * 4) / 4;
    },
    /** Leim trocknet auch nachts: gezählt wird in echten Stunden. */
    jetzt: () => Bude.G.tag * 24 + Bude.G.uhr,
    nacht() { Bude.G.tag++; Bude.G.geld -= FIX; },
    warten(tage) { for (let i = 0; i < tage; i++) Bude.nacht(); Bude.G.uhr = AN; Bude.sichern(); },
    schleifen(id, s, eur) { Bude.G.scharf[id] = s; Bude.zahl(null, eur || 0); Bude.zeit(eur ? 0.25 : 0.5); Bude.sichern(); },
    stumpfer(id) { if (id) Bude.G.scharf[id] = enge(Bude.G.scharf[id] - 0.11, 0.1, 1); },

    // ---------- Angebote ----------
    angebote(erst) {
      const G = Bude.G, st = Bude.stufe();
      if (erst) { G.angebote = [neuerAuftrag('brett'), neuerFall('wackeltisch'), neuerAuftrag('hocker'), neuerAuftrag('regal'), neuerFall('stuhl')]; return; }
      const zuletzt = G.akte.slice(-6).map((x) => x.fall || x.typ), frisch = (l) => misch(l).sort((a, b) => zuletzt.includes(a) - zuletzt.includes(b));
      const T = Object.keys(TYP).filter((t) => TYP[t].stufe <= st), oben = T.filter((t) => TYP[t].stufe === Math.min(st, 3));
      const nimm = [...new Set([...frisch(oben).slice(0, 2), ...frisch(T)])].slice(0, 4);
      G.angebote = [...nimm.map(neuerAuftrag), ...frisch(Object.keys(FALL).filter((f) => FALL[f].stufe <= st)).slice(0, 2).map(neuerFall)];
    },
    voll: () => Bude.G.stuecke.length >= Bude.baenke(),
    annehmen(i) {
      const G = Bude.G, S = G.angebote.splice(i, 1)[0];
      S.start = G.tag;
      S.anzahlung = S.art === 'fall' ? 0 : Math.round(S.preis * 0.4 / 10) * 10;
      G.geld += S.anzahlung;
      G.stuecke.push(S);
      G.offen = G.stuecke.length - 1;
      Bude.sichern();
    },
    bautag: (S) => Bude.G.tag - S.start + 1,

    // ---------- Arbeiten ----------
    arb: (S) => TYP[S.typ].arb,
    trocken: (S, id) => Math.max(0, (S.a[id] ? S.a[id].bis || 0 : 0) - Bude.jetzt()),
    /** Was steht im Weg? Leerer Text heißt: kann losgehen. */
    imWeg(S, id) {
      const B = Bude.arb(S), A = B[id];
      for (const v of A.nach || []) {
        if (!S.a[v]) return B[v].offen;
        const t = Bude.trocken(S, v);
        if (t > 0) return `${B[v].n}: Das trocknet noch ${t < 1.01 ? 'eine Stunde' : `${Math.ceil(t)} Stunden`}.`;
      }
      if (A.art && !Object.keys(S.a).some((v) => !B[v].art)) return 'Es gibt noch nichts zu prüfen.';
      return '';
    },
    erledigt(S, id, erg, A = Bude.arb(S)[id]) {
      Bude.zahl(S, A.eur || 0);
      Bude.zeit(erg.h === undefined ? A.h : erg.h);
      const m = erg.m || [];
      const e = S.a[id] = { tag: Bude.G.tag, werte: erg.werte || [], m };
      if (A.trocken) e.bis = Bude.jetzt() + A.trocken;
      let bef = null;
      if (A.art) {
        bef = [];
        Object.entries(S.a).forEach(([von, x]) => { if (von !== id) x.m.forEach((q) => { if (MANGEL[q.id].bei === A.art) { q.gef = true; bef.push({ ...q, von }); } }); });
        e.bef = bef.length;
      } else Bude.ungueltig(S);
      Bude.sichern();
      return bef;
    },
    /** Prüfungen verlieren ihren Wert, wenn danach weitergearbeitet wird. */
    ungueltig(S) { Object.keys(S.a).forEach((t) => { if (Bude.arb(S)[t].art) delete S.a[t]; }); },
    /** Was muss alles wieder weg, wenn man id noch einmal macht? */
    haengtDran(S, id) {
      const B = Bude.arb(S), l = [id];
      for (let i = 0; i < l.length; i++) Object.keys(B).forEach((w) => { if (!l.includes(w) && S.a[w] && !B[w].art && (B[w].nach || []).includes(l[i])) l.push(w); });
      return l;
    },
    rueckbauPreis: (S, l) => ({ h: Math.max(0.25, Math.round(l.length * 0.25 * 4) / 4), eur: Math.round(l.reduce((s, i) => s + (Bude.arb(S)[i].eur || 0) * 0.4, 0) / 5) * 5 + l.length * 4 }),
    rueckbau(S, id) {
      const l = Bude.haengtDran(S, id), p = Bude.rueckbauPreis(S, l);
      l.forEach((w) => { delete S.a[w]; });
      Bude.ungueltig(S);
      Bude.zahl(S, p.eur);
      Bude.zeit(p.h);
      Bude.sichern();
    },

    // ---------- Reparatur ----------
    messwert(S, id) { return !S.taten.some((t) => MASSNAHME[t].heilt.includes(id)) && FALL[S.fall].b[id] ? FALL[S.fall].b[id] : PRUEFUNG[id].normal; },
    messen(S, id) {
      const P = PRUEFUNG[id];
      Bude.zeit(P.h);
      if (P.tage) Bude.warten(P.tage);
      S.b[id] = Bude.messwert(S, id);
      Bude.sichern();
    },
    getan(S, id, erg) {
      const M = MASSNAHME[id];
      S.taten.push(id);
      S.m.push(...(erg.m || []).map((x) => ({ ...x, von: id })));
      M.heilt.forEach((b) => { delete S.b[b]; });
      Bude.zahl(S, M.eur);
      Bude.zeit(M.h);
      Bude.sichern();
    },

    // ---------- Übergabe ----------
    offen: (S) => Object.keys(Bude.arb(S)).filter((id) => !Bude.arb(S)[id].frei && !S.a[id]),
    nass: (S) => Object.keys(S.a).find((id) => Bude.trocken(S, id) > 0),
    maengel: (S) => (S.art === 'fall' ? S.m : Object.entries(S.a).flatMap(([von, e]) => e.m.map((m) => ({ ...m, von })))),
    urteil(S) {
      const alle = Bude.maengel(S), m = alle.filter((x, i) => alle.findIndex((y) => y.id === x.id) === i), abzug = Math.min(Math.round(S.preis * 0.6), m.reduce((s, x) => s + MANGEL[x.id].k, 0));
      const verzug = Math.max(0, Bude.bautag(S) - S.frist), spaet = Math.min(Math.round(S.preis * 0.15), verzug * Math.max(5, Math.round(S.preis * 0.02))), u = { m, abzug, spaet, verzug };
      if (S.art === 'fall') {
        const L = FALL[S.fall].loes;
        u.geloest = L.every((l) => S.taten.includes(l));
        // Einstellen vor dem eigentlichen Grund hält nicht: die Reihenfolge der Lösung zählt
        u.reihe = !u.geloest || L.every((l, i) => !i || S.taten.lastIndexOf(l) > S.taten.indexOf(L[i - 1]));
        if (!u.reihe) u.geloest = false;
        u.teil = !u.geloest && L.some((l) => S.taten.includes(l));
        u.unnoetig = S.taten.filter((t) => !L.includes(t));
        u.lohn = u.geloest ? S.preis : 0;
        u.bonus = 0;
        u.ruf = u.geloest ? Math.max(3, 12 - m.length * 3 - u.unnoetig.length * 3) : -6;
      } else {
        u.lohn = S.preis;
        u.bonus = m.length ? 0 : Math.round(S.preis * 0.1);
        u.ruf = Math.max(-8, 11 + TYP[S.typ].stufe * 8 - m.length * 3 + (m.length ? 0 : 6));
      }
      if (verzug) u.ruf -= 3;
      u.summe = u.lohn + u.bonus - u.abzug - u.spaet;
      return u;
    },
    uebergeben(S) {
      const G = Bude.G, u = Bude.urteil(S), vor = Bude.stufe();
      G.geld += u.summe - S.anzahlung;
      G.ruf = Math.max(0, G.ruf + u.ruf);
      G.akte.push({ n: S.n, kunde: S.kunde, typ: S.typ, fall: S.fall, m: u.m.length, gewinn: Math.round(u.summe - S.kosten) });
      G.akte = G.akte.slice(-30);
      Bude.weg(S);
      Bude.angebote();
      Bude.sichern();
      return { ...u, auf: Bude.stufe() > vor };
    },
    weg(S) { const G = Bude.G; G.stuecke.splice(G.stuecke.indexOf(S), 1); G.offen = G.stuecke.length ? 0 : -1; },
    aufgeben(S) {
      Bude.G.geld -= S.anzahlung;
      Bude.G.ruf = Math.max(0, Bude.G.ruf - 8);
      Bude.G.akte.push({ n: S.n, kunde: S.kunde, typ: S.typ, fall: S.fall, m: 0, gewinn: Math.round(-S.kosten), auf: true });
      Bude.weg(S);
      Bude.sichern();
    },
    nachbessern(S) { Object.values(S.a).forEach((e) => e.m.forEach((m) => { m.gef = true; })); Bude.sichern(); },
    KLINGE,
  };
  window.Bude = Bude;
})();
