/* Spielregeln: Zeit, Wetter, Geld, Arbeiten, Prüfen, Abnahme, Speichern. Kein Bild, keine Knöpfe, die stehen in ui.js. */
(() => {
  const { LEUTE, NAEHTE, MANGEL, WERKZEUG, ARBEIT, TYP, STUFEN, neueBaustelle } = Daten, { PRUEFUNG, MASSNAHME, FALL, neuerFall } = Faelle, { ri, rnd, wahl } = Hand;
  const SCHRAUB = ['winkel', 'gelschweiss', 'zwischen', 'gelschraub', 'traeger', 'vordach'], KEY = 'richtfest.v1', LOHN = 640, AN = 7, AUS = 16;
  const wetter = () => { const b = Math.random(); return { wind: Math.round(b < .2 ? rnd(10, 14) : rnd(1, 8.4)), regen: Math.random() < .26, temp: ri(2, 19) }; };
  const Bau = {
    G: null,
    neu() { const G = Bau.G = { v: 1, geld: 12000, ruf: 0, tag: 1, uhr: AN, wz: {}, bau: null, angebote: [], wetter: [{ wind: 3, regen: false, temp: 14 }, ...Array.from({ length: 4 }, wetter)], akte: [], stumm: false }; Object.entries(WERKZEUG).forEach(([k, w]) => { if (w.da) G.wz[k] = true; }); Bau.angebote(true); Bau.sichern(); },
    laden() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { Bau.auffrischen(s.bau); Bau.G = s; if (s.schrauber && !s.vordach) { s.angebote.unshift(neueBaustelle('vordach')); Bau.adressen(); } s.vordach = true; if (!s.schrauber) { s.angebote.unshift(...SCHRAUB.map((t) => neueBaustelle(t))); s.schrauber = true; Bau.sichern(); } return; } } catch (e) { try { localStorage.setItem(`${KEY}.defekt`, localStorage.getItem(KEY)); } catch (x) { /* kein Speicher */ } } Bau.neu(); },
    sichern() { try { localStorage.setItem(KEY, JSON.stringify(Bau.G)); } catch (e) { /* kein Speicher */ } },
    stufe: () => STUFEN.filter(([r]) => Bau.G.ruf >= r).length - 1,
    hat: (id) => !!Bau.G.wz[id] || !!(Bau.G.bau && Bau.G.bau.leih && Bau.G.bau.leih[id]),
    leihpreis: (id) => Math.max(60, Math.round(WERKZEUG[id].p / 80) * 10),
    leihen(id) { const e = Bau.leihpreis(id); Bau.zahl(-e); (Bau.G.bau.leih = Bau.G.bau.leih || {})[id] = true; Bau.sichern(); },
    kaufen(id) { const w = WERKZEUG[id]; if (Bau.G.geld < w.p) return 'Dafür reicht das Geld nicht.'; Bau.G.geld -= w.p; Bau.G.wz[id] = true; Bau.sichern(); return ''; },
    zahl(e) { Bau.G.geld += e; if (Bau.G.bau) Bau.G.bau.kosten = (Bau.G.bau.kosten || 0) - e; },
    /** Wetter am Arbeitsplatz: In der Halle ist es windstill und mild. */
    luft: (S) => (S && S.drin ? { wind: 0, regen: false, temp: 16 } : Bau.G.wetter[0]),
    abs: () => (Bau.G.tag - 1) * (AUS - AN) + Bau.G.uhr - AN,
    zeit(h) { const G = Bau.G; G.uhr += h; while (G.uhr >= AUS - .01) { G.uhr -= AUS - AN; Bau.nacht(); } G.uhr = Math.round(G.uhr * 10) / 10; },
    nacht() { const G = Bau.G; G.tag++; G.wetter.shift(); G.wetter.push(wetter()); if (G.bau) { Bau.zahl(-LOHN - Bau.leuteLohn()); G.bau.tage = (G.bau.tage || 0) + 1; } },
    feierabend() { Bau.G.uhr = AN; Bau.nacht(); Bau.sichern(); },

    // ---------- Leute und Können ----------
    leuteLohn: () => Object.keys(Bau.G.leute || {}).reduce((s, k) => s + LEUTE[k].lohn, 0),
    einstellen(k, an) { const L = Bau.G.leute = Bau.G.leute || {}; if (an) L[k] = true; else delete L[k]; Bau.sichern(); },
    GEUEBT: 3,
    koennen: (name) => (Bau.G.koennen && Bau.G.koennen[name]) || { n: 0, gut: 0 },
    gemacht(name, sauber) { const K = Bau.G.koennen = Bau.G.koennen || {}, k = K[name] = K[name] || { n: 0, gut: 0 }; k.n++; if (sauber) k.gut++; },
    /** Wer aus der Mannschaft kann das übernehmen? Nur Arbeiten, die der Spieler selbst schon sauber beherrscht. */
    vertreter(name) { return Bau.koennen(name).gut < Bau.GEUEBT ? null : Object.keys(Bau.G.leute || {}).find((k) => LEUTE[k].kann[name]) || null; },
    /** Ergebnis, wenn jemand anderes es macht: meist sauber, manchmal mit einem typischen Fehler, den nur eine Prüfung zeigt. */
    machenLassen(S, id, wer) {
      const name = ARBEIT[id].spiel, p = Bau.param(S, id), f = LEUTE[wer].kann[name], m = f.length && Math.random() < .14 ? [{ id: wahl(f), wo: rnd(.2, .8), wert: `von ${LEUTE[wer].n.split(',')[0]} gemacht` }] : [], e = { werte: [['Gemacht von', LEUTE[wer].n]], m };
      if (name === 'schweissen') { if (p.kalt) m.push({ id: 'kalt', wo: .5, wert: `Schiene hatte ${Math.round(p.temp)} °C` }); if (p.draussen && (p.wind > 8 || p.regen)) e.extra = p.zelt ? 30 : 190; else e.extra = 30; }
      if (name === 'heben') { const k = Hand.KRANE.find((x) => x[2][p.aus] >= p.t + .45); e.extra = k[3]; } if (name === 'vorwaermen') e.temp = 325; if (name === 'schleifen') e.h = Array(90).fill(m.length ? .8 : .1); if (name === 'anreissen') e.ab = [[0, 0], [0, 0], [0, 0], [0, 0]]; if (name === 'bohren') e.bohr = p.g === 'M16' ? 18 : 22; if (name === 'giessen' && p.luft < 5) m.push({ id: 'frost', wert: `${Math.round(p.luft)} °C beim Vergießen` }); return e;
    },
    merkFehler(l) { const F = Bau.G.fehler = Bau.G.fehler || {}; l.forEach((m) => { F[m.id] = (F[m.id] || 0) + 1; }); },
    uebung(typ, id) { const S = neueBaustelle(typ); S.uebung = true; S.a.setzen = { m: [], werte: [], peak: 2 }; S.a.anreissen = { m: [], werte: [], ab: [[0, 0], [0, 0], [0, 0], [0, 0]] }; S.a.bohren = { m: [], werte: [], bohr: S.sg === 'M16' ? 18 : 22 }; S.a.vorwaermen = { m: [], werte: [], temp: 330, um: Bau.abs() }; delete S.a.schleifen; const A = ARBEIT[id], p = { ...A.p(S, { temp: 14 }), titel: `Übung: ${A.n}`, wind: 3, regen: false, draussen: false, zelt: true, mag: Bau.hat('mag') && id !== 'stoss' }; delete p.merk; return p; },

    angebote(erst) {
      const G = Bau.G, st = Bau.stufe(); if (erst) { G.angebote = [neueBaustelle('winkel'), neueBaustelle('gelschweiss'), neueBaustelle('traeger'), neueBaustelle('tausch'), neueBaustelle('zwischen'), neuerFall('spureng'), neueBaustelle('buehne'), neuerFall('stossschlag')]; G.schrauber = G.vordach = true; } else {
        const T = Object.keys(TYP).filter((t) => TYP[t].stufe <= st).sort((a, b) => TYP[b].stufe - TYP[a].stufe + rnd(-1.6, 1.6)).slice(0, 3), sch = SCHRAUB.filter((t) => !T.includes(t)).sort(() => Math.random() - .5).slice(0, Math.max(0, 2 - T.filter((t) => SCHRAUB.includes(t)).length)), alt = G.akte.slice(-5).map((x) => x.fall), F = Object.keys(FALL).filter((f) => FALL[f].stufe <= st).sort((a, b) => (alt.includes(a) - alt.includes(b)) * 3 + rnd(-1, 1)).slice(0, 2); G.angebote = [...sch, ...T].map(neueBaustelle).concat(F.map(neuerFall));
      }
      Bau.adressen();
    },
    adressen() {
      Bau.G.angebote.forEach((s) => { if (!s.firma) { const v = neueBaustelle('buehne'); s.firma = v.firma; s.ort = v.ort; } });
    },
    annehmen(i) { const G = Bau.G; G.bau = G.angebote.splice(i, 1)[0]; G.bau.kosten = 0; G.bau.tage = 0; Bau.sichern(); },

    // ---------- Arbeiten auf der Baustelle ----------
    schienentemp(S) { const v = S.a.vorwaermen; if (!v || v.temp === undefined) return Bau.luft(S).temp; const l = Bau.luft(S).temp; return l + (v.temp - l) * Math.exp(-.8 * Math.max(0, Bau.abs() - v.um)); },
    nahtfehler: (S, nur) => (nur ? [nur] : NAEHTE).flatMap((id) => { const e = S.a[id]; return !e || e.alt ? [] : [...e.m, ...(id === 'stoss' ? [S.a.kuehlen, S.a.setzen].flatMap((x) => (x && !x.alt ? x.m : [])) : [])]; }),
    /** Alle Arbeiten, die es auf dieser Baustelle gibt. */
    arbeiten: (S) => [...TYP[S.typ].plan, ...TYP[S.typ].extra],
    fertig: (S, id) => !!S.a[id],
    fehltWz: (def) => (def.wz || []).filter((w) => !Bau.hat(w)),
    /** Was steht im Weg? Leerer Text heißt: kann losgehen. */
    imWeg(S, id) {
      const A = ARBEIT[id], im = Bau.arbeiten(S).concat(TYP[S.typ].fertig || []); for (const [v, t] of A.nach || []) if (im.includes(v) && !S.a[v]) return t; for (const [v, t] of A.zuerst || []) if (v === 'klemmen' ? Bau.klemmenZu(S) : S.a[v] && !S.a[v].alt) return t;
      if (A.naht && !NAEHTE.some((n) => S.a[n] && !S.a[n].alt)) return 'Hier ist noch nichts geschweißt.'; if (A.prueft && !A.prueft.some((n) => S.a[n] && !S.a[n].alt)) return 'Dafür gibt es noch nichts zu prüfen.';
      const w = Bau.luft(S); if (A.kran && w.wind > 9) return `Bei ${w.wind} m/s Wind hebt der Kranführer nicht.`; return '';
    },
    klemmenZu: (S) => (S.lage ? S.lage.zu.some(Boolean) : !!S.a.klemmen && !S.a.klemmen.alt),
    /** Lage der Schiene und Klemmen laufend festhalten, auch wenn der Spieler mit Zurück hinausgeht. Sind alle Klemmen offen, gilt die Schiene als nicht geklemmt. */
    schieneMerken(S, l, u) { S.lage = { ...S.lage, ...l }; if (S.a.klemmen) { if (l.zu.some(Boolean)) Object.assign(S.a.klemmen, { werte: u.werte, m: u.m }); else delete S.a.klemmen; Bau.ungueltig(S, 'klemmen'); } Bau.sichern(); },
    /** Alte Stände kannten nur „geklemmt" ohne Lage. */
    auffrischen(S) { const k = S && S.a && S.a.klemmen; if (!k || k.alt || S.lage) return; const hat = (id) => k.m.some((m) => m.id === id), n = 9, lose = Number(((k.werte.find((w) => w[0] === 'Klemmen fest') || [])[1] || '9').split(' ')[0]); S.lage = { x: Array.from({ length: n }, (_, i) => S.stegfehler / 2 * Math.sin(i / (n - 1) * 3.14) + (hat('lage') || hat('steg') ? (i % 2 ? 6 : -6) : 0)), zu: Array.from({ length: n }, (_, i) => i < lose), festp: hat('festpunkt') ? -1 : hat('festende') ? 0 : 4, bez: true }; if (!lose) delete S.a.klemmen; },
    kosten: (A) => (A.eur || 0),
    stunden: (A) => (A.spiel === 'hv' && Bau.hat('hydr') ? A.h / 2 : A.h),
    param(S, id) { const A = ARBEIT[id], w = Bau.luft(S), p = A.p ? A.p(S, w) : {}; return { ...p, titel: A.n, wind: w.wind, regen: w.regen, draussen: A.draussen && !S.drin, zelt: Bau.hat('zelt'), mag: Bau.hat('mag') && id !== 'stoss' }; },
    prueftWas: (id) => { const A = ARBEIT[id]; return A.prueft || (A.naht ? [...NAEHTE, 'setzen', 'kuehlen'] : id === 'ut' ? ['stoss', 'setzen', 'kuehlen'] : []); },
    /** Eine Arbeit ist getan: verbuchen, Zeit vergehen lassen, alte Prüfungen daran ungültig machen. Gibt bei Prüfungen die Befunde zurück. */
    erledigt(S, id, erg) {
      const A = ARBEIT[id], nach = id === 'klemmen' && S.lage && S.lage.bez, e = S.a[id] = { werte: erg.werte || [], m: [...(erg.m || []), ...(A.dazu ? A.dazu(S) : [])] }; ['opt', 'ab', 'bohr', 'temp', 'peak', 'h', 'blind'].forEach((k) => { if (erg[k] !== undefined) e[k] = erg[k]; });
      Bau.zahl(-((nach ? 0 : Bau.kosten(A)) + (erg.extra || 0))); Bau.zeit((nach ? 1 : Bau.stunden(A)) + (erg.std || 0)); if (id === 'klemmen' && S.lage) S.lage.bez = true; e.um = Bau.abs(); let bef = null;
      if (A.art) { bef = []; const g = erg.gefunden; Bau.prueftWas(id).forEach((w) => { const x = S.a[w]; if (x && !x.alt) x.m.forEach((m) => { const M = MANGEL[m.id], art = [M.bei].concat(M.auch || []); if (g ? g.includes(m.id) : art.some((q) => A.art.includes(q))) { bef.push({ ...m, von: w, alt: !!m.gef }); m.gef = true; } }); }); e.bef = bef.length; if (erg.blind) Bau.zahl(-80 * erg.blind); }
      else Bau.ungueltig(S, id);
      if (bef) Bau.merkFehler(bef.filter((m) => !m.alt)); Bau.sichern(); return bef;
    },
    ungueltig(S, id) { Bau.arbeiten(S).forEach((t) => { if (S.a[t] && !S.a[t].alt && t !== id && ARBEIT[t].art && Bau.prueftWas(t).includes(id)) delete S.a[t]; }); },
    /** Was muss mit runter, wenn man id zurückbaut? */
    haengtDran(S, id) { const l = [id]; for (let i = 0; i < l.length; i++) Bau.arbeiten(S).forEach((w) => { if (!l.includes(w) && S.a[w] && !S.a[w].alt && !ARBEIT[w].art && ((ARBEIT[w].nach || []).some(([v]) => v === l[i]) || (ARBEIT[l[i]].zuerst || []).some(([v]) => v === w))) l.push(w); }); return l; },
    rueckbauPreis: (l) => ({ h: Math.round(l.reduce((s, i) => s + ARBEIT[i].h * .5 + .3, 0) * 2) / 2, eur: Math.round(l.reduce((s, i) => s + (ARBEIT[i].eur || 0) * .3, 0) / 10) * 10 + l.length * 40 }),
    rueckbau(S, id) { const l = Bau.haengtDran(S, id), p = Bau.rueckbauPreis(l); l.forEach((w) => { delete S.a[w]; Bau.ungueltig(S, w); }); if (l.includes('setzen')) delete S.lage; else if (S.lage && l.includes('klemmen')) S.lage.zu.fill(false); Bau.zahl(-p.eur); Bau.zeit(p.h); Bau.sichern(); },

    // ---------- Störung ----------
    HEILT: { fpweg: ['ende'], puffer: ['anschlag', 'raeder'], richten: ['lage', 'spur', 'klemm'], klemmneu: ['klemm'], festp: ['ende'], unterneu: ['unter', 'klemm', 'hoehe'], glatt: ['stossmass'], stossneu: ['stossmass', 'stossmt', 'stosshb'], halsneu: ['hals'], heben: ['hoehe'], hvneu: ['kbhv'], farbeab: ['kbhv'], radneu: ['raeder'], achse: ['diag'], mauer: [], moertel: ['fuss', 'hoehe', 'lot'] },
    messen(S, id) { const P = PRUEFUNG[id], F = FALL[S.fall], heil = S.taten.some((t) => Bau.HEILT[t].includes(id)); S.b[id] = (!heil && F.b[id] ? F.b[id] : P.normal)(); Bau.zeit(P.h); Bau.sichern(); },
    getan(S, id, m) { const M = MASSNAHME[id]; S.taten.push(id); S.m = (S.m || []).filter((x) => x.von !== id).concat(m.map((x) => ({ ...x, von: id }))); Bau.HEILT[id].forEach((b) => { delete S.b[b]; }); Bau.zahl(-M.eur); Bau.zeit(M.h); Bau.sichern(); },

    // ---------- Abnahme ----------
    offen: (S) => (S.art === 'fall' ? [] : TYP[S.typ].plan.filter((id) => !S.a[id])),
    maengel: (S) => (S.art === 'fall' ? (S.m || []) : Object.entries(S.a).flatMap(([von, e]) => (e.alt ? [] : e.m.map((m) => ({ ...m, von }))))),
    urteil(S) {
      const m = Bau.maengel(S), abzug = m.reduce((s, x) => s + MANGEL[x.id].k, 0), tage = (S.tage || 0) + 1, spaet = Math.max(0, tage - S.frist) * 350, u = { m, abzug, spaet, tage };
      if (S.art === 'fall') { const L = FALL[S.fall].loes; u.geloest = L.every((l) => S.taten.includes(l)); u.teil = !u.geloest && L.some((l) => S.taten.includes(l)); u.unnoetig = S.taten.filter((t) => !L.includes(t)); u.lohn = u.geloest ? S.preis : Math.round(S.preis * .2); u.bonus = 0; u.ruf = u.geloest ? Math.max(4, 18 - m.length * 4 - u.unnoetig.length * 3) : -6; }
      else { u.lohn = S.preis; u.bonus = !m.length && !S.zurueck ? Math.round(S.preis * .1) : 0; u.ruf = Math.max(-5, 14 + TYP[S.typ].stufe * 8 - m.length * 5 + (m.length ? 0 : 8)); }
      if (spaet) u.ruf -= 3; u.summe = u.lohn + u.bonus - u.abzug - u.spaet; return u;
    },
    uebergeben() { const G = Bau.G, S = G.bau, u = Bau.urteil(S), vor = Bau.stufe(); Bau.merkFehler(u.m.filter((x) => !x.gef)); G.geld += u.summe; G.ruf = Math.max(0, G.ruf + u.ruf); G.akte.push({ n: S.n, firma: S.firma, typ: S.typ, fall: S.fall, m: u.m.length, gewinn: u.summe - S.kosten, ruf: u.ruf }); G.akte = G.akte.slice(-30); G.bau = null; G.uhr = AN; Bau.nacht(); Bau.angebote(); Bau.sichern(); return { ...u, auf: Bau.stufe() > vor }; },
    nachbessern() { const S = Bau.G.bau; Object.values(S.a).forEach((e) => { if (!e.alt) e.m.forEach((m) => { m.gef = true; }); }); S.zurueck = true; Bau.feierabend(); },
  };
  window.Bau = Bau;
})();
