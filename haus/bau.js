/* Spielregeln: Zeit, Geld, Baustellen, Reihenfolge, Prüfen, Abnahme, Speichern. Kein Bild, keine Knöpfe, die stehen in ui.js. */
(() => {
  const { MANGEL, WERKZEUG, ARBEIT, TYP, STUFEN, LEUTE, PFUSCH, AUSBAU, neueBaustelle } = Daten;
  const { PRUEFUNG, MASSNAHME, FALL, neuerFall } = Faelle;
  const { misch, wahl } = Hand;
  const KEY = 'bruchbude.v1', AN = 7, AUS = 17, FIX = 25, ABGABE = 0.4; // FIX: laufende Kosten je Tag, ABGABE: Anteil vom Gewinn für Steuern und Versicherung

  const Bau = {
    G: null,
    neu() {
      Bau.G = { v: 1, geld: 5000, ruf: 0, tag: 1, uhr: AN, wz: {}, baustellen: [], offen: -1, angebote: [], akte: [], stumm: false, leute: {}, ausbau: {}, post: [], stand: 2 };
      Bau.angebote(true);
      Bau.sichern();
    },
    laden() {
      try {
        const s = JSON.parse(localStorage.getItem(KEY));
        if (s && s.v === 1) { Bau.G = s; Bau.auffrischen(); return; }
      } catch (e) {
        try { localStorage.setItem(`${KEY}.defekt`, localStorage.getItem(KEY)); } catch (x) { /* kein Speicher */ }
      }
      Bau.neu();
    },
    /** Alte Spielstände: Leute und die neuen Auftragsarten ergänzen, laufende Baustellen bleiben, wie sie sind. */
    auffrischen() {
      const G = Bau.G;
      G.leute = G.leute || {};
      G.post = G.post || [];
      G.ausbau = G.ausbau || {};
      if (G.stand >= 2) return;
      G.stand = 2;
      const st = Bau.stufe(), neu = ['stadthaus', 'bungalow', 'heizung', 'kellerdicht', 'solar', 'treppenbau', 'kuechebau', 'terrasse'].filter((t) => TYP[t].stufe <= st).slice(0, 3);
      G.angebote = [...neu.map(neueBaustelle), neuerFall('sicherung'), ...G.angebote].slice(0, 7);
      Bau.sichern();
    },
    sichern() { try { localStorage.setItem(KEY, JSON.stringify(Bau.G)); } catch (e) { /* kein Speicher */ } },

    // ---------- Betrieb ----------
    get S() { return Bau.G.baustellen[Bau.G.offen] || null; },
    stufe: () => STUFEN.filter(([r]) => Bau.G.ruf >= r).length - 1,
    plaetze: () => STUFEN[Bau.stufe()][2] + (Bau.G.ausbau.buero ? 1 : 0),
    ausbauen(id) {
      const w = AUSBAU[id];
      if (Bau.G.geld < w.p) return 'Dafür reicht das Geld nicht.';
      Bau.G.geld -= w.p;
      Bau.G.ausbau[id] = true;
      if (id === 'muster') Bau.G.angebote.forEach((a) => { a.preis = Bau.aufpreis(a.preis); });
      Bau.sichern();
      return '';
    },
    aufpreis: (p) => (Bau.G.ausbau.muster ? Math.round(p * 1.1 / 10) * 10 : p),
    /** Stunden und Material einer Arbeit mit dem, was der Betrieb inzwischen hat. */
    h: (id) => Math.round(ARBEIT[id].h * (Bau.G.ausbau.transporter ? 0.9 : 1) * (Bau.G.ausbau.kran && AUSBAU.kran.fuer.includes(id) ? 0.6 : 1) * 2) / 2,
    mat: (id) => Math.round((ARBEIT[id].eur || 0) * (Bau.G.ausbau.lager ? 0.88 : 1)),
    hat: (id, S = Bau.S) => !!Bau.G.wz[id] || !!(S && S.leih && S.leih[id]),
    fehltWz: (A) => (A.wz || []).filter((w) => !Bau.hat(w)),
    leihpreis: (id) => (id === 'bagger' ? 390 : Math.max(20, Math.round(WERKZEUG[id].p / 80) * 10)),
    leihen(id) { Bau.zahl(Bau.S, Bau.leihpreis(id)); (Bau.S.leih = Bau.S.leih || {})[id] = true; Bau.sichern(); },
    kaufen(id) {
      const w = WERKZEUG[id];
      if (Bau.G.geld < w.p) return 'Dafür reicht das Geld nicht.';
      Bau.G.geld -= w.p;
      Bau.G.wz[id] = true;
      Bau.sichern();
      return '';
    },
    zahl(S, e) { Bau.G.geld -= e; if (S) S.kosten += e; },
    zeit(h) {
      const G = Bau.G;
      G.uhr += h;
      while (G.uhr >= AUS - 0.01) { G.uhr -= AUS - AN; Bau.nacht(); }
      G.uhr = Math.round(G.uhr * 10) / 10;
      Bau.feierabend();
    },
    nacht() {
      const G = Bau.G;
      G.tag++;
      G.geld -= FIX + Bau.lohn();
      G.baustellen.forEach((S) => Object.entries(S.a || {}).forEach(([id, e]) => { if (ARBEIT[id].liefer && e.tag + ARBEIT[id].liefer === G.tag) G.post.push(`Lieferung ist da für: ${S.n}.`); }));
    },
    /** Mit bisWas endet das Warten, sobald eine Lieferung kommt oder jemand fertig ist. Zurück kommen die gewarteten Tage. */
    warten(tage, bisWas) {
      let i = 0;
      while (i < tage && !(bisWas && i && Bau.G.post.length)) { Bau.nacht(); Bau.G.uhr = AN; Bau.feierabend(); i++; }
      Bau.sichern();
      return i;
    },

    // ---------- Leute ----------
    /** Arbeitsstunden seit dem ersten Tag. */
    jetzt: () => Bau.G.tag * (AUS - AN) + Bau.G.uhr - AN,
    lohn: () => Object.keys(Bau.G.leute).reduce((s, w) => s + LEUTE[w].lohn, 0),
    maxLeute: () => Bau.stufe() + 1,
    einstellen(w) { if (Object.keys(Bau.G.leute).length >= Bau.maxLeute()) return 'Mehr Leute kann dein Betrieb noch nicht beschäftigen.'; Bau.G.leute[w] = { n: 0 }; Bau.sichern(); return ''; },
    /** Wo arbeitet w gerade? */
    einsatz(w) { for (const S of Bau.G.baustellen) for (const [id, l] of Object.entries(S.lauf || {})) if (l.wer === w) return { S, id, ende: l.ende }; return null; },
    entlassen(w) { if (Bau.einsatz(w)) return `${LEUTE[w].n} macht erst die angefangene Arbeit fertig.`; delete Bau.G.leute[w]; Bau.sichern(); return ''; },
    kannWer: (id) => Object.keys(Bau.G.leute).filter((w) => ARBEIT[id].spiel && !Bau.einsatz(w) && (!LEUTE[w].kann || LEUTE[w].kann.includes(ARBEIT[id].spiel))),
    tempo: (w) => LEUTE[w].tempo + (LEUTE[w].kann ? 0 : Math.min(0.35, Bau.G.leute[w].n * 0.02)),
    pfusch: (w) => LEUTE[w].pfusch * (LEUTE[w].kann ? 1 : Math.max(0.25, 0.93 ** Bau.G.leute[w].n)) * (Bau.G.ausbau.schule ? 0.5 : 1),
    dauer: (w, id) => Math.round(Bau.h(id) / Bau.tempo(w) * 2) / 2,
    schicken(S, id, w) { (S.lauf = S.lauf || {})[id] = { wer: w, ende: Bau.jetzt() + Bau.dauer(w, id) }; Bau.sichern(); },
    /** Alles, was inzwischen fertig ist, verbuchen. Pfusch bleibt still, bis jemand prüft. */
    feierabend() {
      Bau.G.baustellen.forEach((S) => Object.entries(S.lauf || {}).forEach(([id, l]) => {
        if (l.ende > Bau.jetzt() + 0.01) return;
        delete S.lauf[id];
        const f = PFUSCH[ARBEIT[id].spiel] || [], m = f.length && Math.random() < Bau.pfusch(l.wer) ? [{ id: wahl(f), wert: '' }] : [];
        if (Bau.G.leute[l.wer]) Bau.G.leute[l.wer].n++;
        Bau.erledigt(S, id, { werte: [['Gemacht von', LEUTE[l.wer].n]], m, ...(ARBEIT[id].spiel === 'estrich' ? { art: 'ct' } : {}) }, true);
        S.a[id].tag = Math.min(Bau.G.tag, Math.floor(l.ende / (AUS - AN) + 0.001));
        Bau.G.post.push(`${LEUTE[l.wer].n} ist fertig: ${ARBEIT[id].n}, ${S.n}.`);
      }));
    },

    // ---------- Angebote ----------
    angebote(erst) {
      const G = Bau.G, st = Bau.stufe();
      const fertig = (l) => { l.forEach((a) => { a.preis = Bau.aufpreis(a.preis); }); return l; };
      if (erst) { G.angebote = [neueBaustelle('zimmer'), neueBaustelle('garage'), neuerFall('duschfleck'), neueBaustelle('bad'), neuerFall('kaltecke'), neueBaustelle('terrasse'), neueBaustelle('kuechebau'), neueBaustelle('trenn')]; return; }
      const zuletzt = G.akte.slice(-6).map((x) => x.fall || x.typ), frisch = (l) => misch(l).sort((a, b) => zuletzt.includes(a) - zuletzt.includes(b));
      const T = Object.keys(TYP).filter((t) => TYP[t].stufe <= st), neu = T.filter((t) => TYP[t].art === 'Neubau'), rest = T.filter((t) => TYP[t].art !== 'Neubau'), gross = rest.filter((t) => TYP[t].stufe === st);
      const nimm = [...new Set([...frisch(neu).slice(0, 1), ...frisch(gross).slice(0, 1), ...frisch(rest)])].slice(0, 4);
      const F = frisch(Object.keys(FALL).filter((f) => FALL[f].stufe <= st)).slice(0, 2);
      G.angebote = fertig([...nimm.map(neueBaustelle), ...F.map(neuerFall)]);
    },
    voll: () => Bau.G.baustellen.length >= Bau.plaetze(),
    annehmen(i) {
      const G = Bau.G, S = G.angebote.splice(i, 1)[0];
      S.start = G.tag;
      S.anzahlung = S.art === 'fall' ? 0 : Math.round(S.preis * 0.4 / 100) * 100;
      G.geld += S.anzahlung;
      G.baustellen.push(S);
      G.offen = G.baustellen.length - 1;
      Bau.sichern();
    },
    /** Der wievielte Tag auf dieser Baustelle ist heute? */
    bautag: (S) => Bau.G.tag - S.start + 1,

    // ---------- Arbeiten ----------
    arbeiten: (S) => [...new Set(Object.values(TYP[S.typ].g).flat())],
    fertig: (S, id) => !!S.a[id],
    da: (S, id) => !!S.a[id] && !(ARBEIT[id].liefer && Bau.G.tag < S.a[id].tag + ARBEIT[id].liefer),
    /** Was steht im Weg? Leerer Text heißt: kann losgehen. */
    imWeg(S, id) {
      const A = ARBEIT[id], im = Bau.arbeiten(S), lauf = S.lauf || {};
      if (lauf[id]) return `${LEUTE[lauf[id].wer].n} arbeitet gerade daran.`;
      for (const [r, l] of Object.entries(lauf)) if ((ARBEIT[r].zuerst || []).some(([v]) => v === id)) return `${LEUTE[l.wer].n} ist hier noch nicht fertig: ${ARBEIT[r].n}.`;
      for (const [v, t] of A.nach || []) {
        if (!im.includes(v)) continue;
        if (!S.a[v]) return t;
        if (!Bau.da(S, v)) return `Die Lieferung kommt am Tag ${S.a[v].tag + ARBEIT[v].liefer}.`;
      }
      for (const [v, t] of A.zuerst || []) if (im.includes(v) && S.a[v]) return t;
      if (A.art && A.prueft !== 'alle' && !A.prueft.some((v) => S.a[v])) return 'Dafür gibt es noch nichts zu prüfen.';
      return '';
    },
    asbestBekannt: (S) => S.asbest && !!S.a.probe && Bau.G.tag >= S.a.probe.tag + 2,
    /** Eine Arbeit ist getan: Umstände bewerten, Zeit und Geld verbuchen. Bei Prüfungen kommen die Befunde zurück. */
    erledigt(S, id, erg, nebenbei) {
      const A = ARBEIT[id], m = [...(erg.m || []), ...(A.dazu ? A.dazu(S) : [])];
      if (A.asbest && S.asbest && !erg.fachfirma) m.push({ id: 'asbest', wert: S.a.probe ? 'Laborergebnis nicht abgewartet oder übergangen' : 'keine Probe genommen' });
      Bau.zahl(S, Bau.mat(id) + (erg.extra || 0));
      if (!nebenbei) Bau.zeit(Bau.h(id) + (erg.std || 0));
      const e = S.a[id] = { tag: Bau.G.tag, werte: erg.werte || [], m };
      ['opt', 'art'].forEach((k) => { if (erg[k] !== undefined) e[k] = erg[k]; });
      if (A.mess && id !== 'probe') e.werte = [[`Tag ${Bau.bautag(S)}`, A.mess(S)]];
      let bef = null;
      if (A.art) {
        bef = [];
        const art = [].concat(A.art);
        Object.entries(S.a).forEach(([von, x]) => { if (von !== id && (A.prueft === 'alle' || A.prueft.includes(von))) x.m.forEach((q) => { if (art.includes(MANGEL[q.id].bei)) { q.gef = true; bef.push({ ...q, von }); } }); });
        e.bef = bef.length;
      } else Bau.ungueltig(S, id);
      Bau.sichern();
      return bef;
    },
    /** Prüfungen verlieren ihren Wert, wenn sich darunter etwas ändert. */
    ungueltig(S, id) { Object.keys(S.a).forEach((t) => { const A = ARBEIT[t]; if (t !== id && A.art && (A.prueft === 'alle' || A.prueft.includes(id))) delete S.a[t]; }); },
    /** Was muss alles wieder raus, wenn man id noch einmal macht? */
    haengtDran(S, id) {
      const l = [id], im = Bau.arbeiten(S);
      for (let i = 0; i < l.length; i++) im.forEach((w) => {
        if (l.includes(w) || !S.a[w] || ARBEIT[w].art || ARBEIT[w].mess) return;
        if ((ARBEIT[w].nach || []).some(([v]) => v === l[i]) || (ARBEIT[l[i]].zuerst || []).some(([v]) => v === w)) l.push(w);
      });
      return l;
    },
    rueckbauPreis: (l) => ({ h: Math.round(l.reduce((s, i) => s + ARBEIT[i].h * 0.4 + 0.3, 0) * 2) / 2, eur: Math.round(l.reduce((s, i) => s + (ARBEIT[i].eur || 0) * 0.15, 0) / 10) * 10 + l.length * 20 }),
    /** Einmaliges wie Abbruch lässt sich nicht zurückdrehen. */
    fest: (l) => l.find((i) => ARBEIT[i].einmal),
    /** Wer arbeitet hier an etwas, das beim Rückbau von l stört? */
    stoert: (S, l) => { const r = Object.entries(S.lauf || {}).find(([x]) => (ARBEIT[x].nach || []).some(([v]) => l.includes(v))); return r ? `${LEUTE[r[1].wer].n} arbeitet hier noch: ${ARBEIT[r[0]].n}.` : ''; },
    rueckbau(S, id) {
      const l = Bau.haengtDran(S, id), p = Bau.rueckbauPreis(l);
      l.forEach((w) => { delete S.a[w]; Bau.ungueltig(S, w); });
      if (l.includes('estrich')) delete S.a.cm;
      Bau.zahl(S, p.eur);
      Bau.zeit(p.h);
      Bau.sichern();
    },

    // ---------- Störung ----------
    messwert(S, id) {
      const heil = S.taten.some((t) => MASSNAHME[t].heilt.includes(id));
      return !heil && FALL[S.fall].b[id] ? FALL[S.fall].b[id] : PRUEFUNG[id].normal;
    },
    messen(S, id) {
      const P = PRUEFUNG[id];
      Bau.zeit(P.h);
      if (P.tage) Bau.warten(P.tage);
      S.b[id] = Bau.messwert(S, id);
      Bau.sichern();
    },
    getan(S, id, erg) {
      const M = MASSNAHME[id];
      S.taten.push(id);
      S.m.push(...erg.m.map((x) => ({ ...x, von: id })));
      M.heilt.forEach((b) => { delete S.b[b]; });
      Bau.zahl(S, M.eur + (erg.extra || 0));
      Bau.zeit(M.h);
      Bau.sichern();
    },

    // ---------- Abnahme ----------
    gruppeFertig: (S, g) => { const l = TYP[S.typ].g[g].filter((id) => TYP[S.typ].plan.includes(id)); return l.length > 0 && l.every((id) => S.a[id]); },
    offen: (S) => TYP[S.typ].plan.filter((id) => !S.a[id]),
    maengel: (S) => (S.art === 'fall' ? S.m : Object.entries(S.a).flatMap(([von, e]) => e.m.map((m) => ({ ...m, von })))),
    urteil(S) {
      const alle = Bau.maengel(S), m = alle.filter((x, i) => alle.findIndex((y) => y.id === x.id) === i), abzug = Math.min(Math.round(S.preis * 0.6), m.reduce((s, x) => s + MANGEL[x.id].k, 0));
      const verzug = Math.max(0, Bau.bautag(S) - S.frist), spaet = Math.min(Math.round(S.preis * 0.1), verzug * Math.round(S.preis * 0.005)), u = { m, abzug, spaet, verzug };
      if (S.art === 'fall') {
        const L = FALL[S.fall].loes;
        u.geloest = L.every((l) => S.taten.includes(l));
        u.teil = !u.geloest && L.some((l) => S.taten.includes(l));
        u.unnoetig = S.taten.filter((t) => !L.includes(t));
        u.material = Math.round(S.taten.filter((t) => L.includes(t)).reduce((s, t) => s + MASSNAHME[t].eur, 0));
        u.lohn = u.geloest ? S.preis : 0;
        u.bonus = 0;
        u.ruf = u.geloest ? Math.max(3, 14 - m.length * 3 - u.unnoetig.length * 3) : -6;
      } else {
        u.lohn = S.preis;
        u.bonus = !m.length && !S.zurueck ? Math.round(S.preis * 0.08) : 0;
        u.ruf = Math.max(-8, 12 + TYP[S.typ].stufe * 9 - m.length * 3 + (m.length ? 0 : 6));
      }
      if (verzug) u.ruf -= 3;
      u.summe = u.lohn + u.bonus - u.abzug - u.spaet;
      u.abgabe = Math.max(0, Math.round((u.summe - S.kosten) * ABGABE));
      return u;
    },
    uebergeben(S) {
      const G = Bau.G, u = Bau.urteil(S), vor = Bau.stufe();
      G.geld += u.summe - u.abgabe - S.anzahlung;
      G.ruf = Math.max(0, G.ruf + u.ruf);
      G.akte.push({ n: S.n, kunde: S.kunde, typ: S.typ, fall: S.fall, m: u.m.length, gewinn: Math.round(u.summe - S.kosten - u.abgabe) });
      G.akte = G.akte.slice(-30);
      G.baustellen.splice(G.baustellen.indexOf(S), 1);
      G.offen = G.baustellen.length ? 0 : -1;
      Bau.angebote();
      Bau.sichern();
      return { ...u, auf: Bau.stufe() > vor };
    },
    aufgeben(S) {
      const G = Bau.G;
      G.geld -= S.anzahlung;
      G.ruf = Math.max(0, G.ruf - 8);
      G.akte.push({ n: S.n, kunde: S.kunde, typ: S.typ, fall: S.fall, m: 0, gewinn: Math.round(-S.kosten), auf: true });
      G.baustellen.splice(G.baustellen.indexOf(S), 1);
      G.offen = G.baustellen.length ? 0 : -1;
      Bau.sichern();
    },
    nachbessern(S) { Object.values(S.a).forEach((e) => e.m.forEach((m) => { m.gef = true; })); S.zurueck = true; Bau.sichern(); },
  };
  window.Bau = Bau;
})();
