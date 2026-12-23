/* Regeln: Betrieb, Bus, Aufträge, Störung, Einbau, Abrechnung, Speichern. Dazu das Reihum-Spiel. Kein Bild, keine Knöpfe. */
(() => {
  const { MANGEL, WERKZEUG, STUFEN, BAU, NAMEN, ORTE } = Daten;
  const { TEIL, TUN, FALL } = Faelle;
  const { misch, wahl, ri } = Hand;
  const KEY = 'rohrkrepierer.v1', DKEY = 'rohrkrepierer.reihum.v1';
  const lies = (k) => { try { const s = JSON.parse(localStorage.getItem(k)); return s && s.v === 1 ? s : null; } catch (e) { try { localStorage.setItem(`${k}.defekt`, localStorage.getItem(k)); } catch (x) { /* kein Speicher */ } return null; } };
  const schreib = (k, w) => { try { if (w) localStorage.setItem(k, JSON.stringify(w)); else localStorage.removeItem(k); } catch (e) { /* kein Speicher */ } };
  const anlage = (id) => { const f = FALL[id]; return Anlage[f.sys].neu(f.F, f.o); };

  const Firma = {
    G: null,
    neu() { Firma.G = { v: 1, geld: 2500, ruf: 0, wz: {}, bus: { svheiz: 1, glocke: 1, filter: 1, eck: 1, kart: 1 }, job: null, angebote: [], akte: [], stumm: false }; Firma.angebote(); Firma.sichern(); },
    laden() { Firma.G = lies(KEY); if (!Firma.G) Firma.neu(); },
    sichern() { schreib(KEY, Firma.G); },
    stufe: () => STUFEN.filter(([r]) => Firma.G.ruf >= r).length - 1,

    // ---------- Bus und Werkzeug ----------
    platz: () => (Firma.G.wz.regal ? 14 : 8),
    beladen: () => Object.values(Firma.G.bus).reduce((a, b) => a + b, 0),
    einladen(t) { const G = Firma.G; if (TEIL[t].gross) return 'Das passt in keinen Bus. Es wird auf die Baustelle geliefert.'; if (Firma.beladen() >= Firma.platz()) return 'Der Bus ist voll.'; if (G.geld < TEIL[t].p) return 'Dafür reicht das Geld nicht.'; G.geld -= TEIL[t].p; G.bus[t] = (G.bus[t] || 0) + 1; Firma.sichern(); return ''; },
    ausladen(t) { const G = Firma.G; if (!G.bus[t]) return; G.bus[t]--; if (!G.bus[t]) delete G.bus[t]; G.geld += TEIL[t].p; Firma.sichern(); },
    hat: (w) => !!Firma.G.wz[w] || !!(Firma.G.job && Firma.G.job.leih[w]),
    leihpreis: (w) => Math.round(WERKZEUG[w].p / 12 / 5) * 5,
    kaufen(w) { const G = Firma.G; if (G.geld < WERKZEUG[w].p) return 'Dafür reicht das Geld nicht.'; G.geld -= WERKZEUG[w].p; G.wz[w] = 1; Firma.sichern(); return ''; },
    leihen(w) { Firma.zahl(Firma.leihpreis(w)); Firma.G.job.leih[w] = 1; Firma.sichern(); },
    zahl(e) { Firma.G.geld -= e; if (Firma.G.job) Firma.G.job.kosten += e; },

    // ---------- Aufträge ----------
    kunde: () => ({ kunde: wahl(NAMEN), ort: wahl(ORTE) }),
    neuerFall: (id) => ({ art: 'fall', id, n: FALL[id].n, ...Firma.kunde(), text: FALL[id].klage, preis: FALL[id].preis, zeit: FALL[id].zeit }),
    neuerBau(id) { const B = BAU[id], S = { art: 'bau', id, n: B.n, ...Firma.kunde(), text: B.z, preis: Math.round(B.preis * (0.95 + Math.random() * 0.12) / 10) * 10, zeit: B.zeit, z: {}, a: {}, nr: 0 }; if (B.neu) B.neu(S); return S; },
    angebote() {
      const G = Firma.G, st = Firma.stufe(), alt = G.akte.slice(-9).map((a) => a.id), nimm = (l, n, stufe) => misch(Object.keys(l).filter((k) => l[k].stufe <= st)).sort((a, b) => alt.includes(a) - alt.includes(b) || (l[b].stufe === stufe) - (l[a].stufe === stufe)).slice(0, n);
      const sys = {}, F = nimm(FALL, 40, st).filter((k) => { const s = FALL[k].sys; sys[s] = (sys[s] || 0) + 1; return sys[s] < 2 || (st && sys[s] < 3 && s !== 'abfluss'); }).slice(0, 4), B = nimm(BAU, 2, st);
      G.angebote = misch([...F.map(Firma.neuerFall), ...B.map(Firma.neuerBau)]);
    },
    annehmen(i) { const G = Firma.G, J = G.angebote.splice(i, 1)[0]; Object.assign(J, { min: 0, kosten: 0, leih: {}, m: [], taten: [], log: [] }); if (J.art === 'fall') J.s = anlage(J.id); G.job = J; Firma.sichern(); return J; },
    zeit(min) { const J = Firma.G.job; J.min += min; if (J.s) Anlage.von(J.s).lauf(J.s, min); },
    fahren(t) { Firma.zeit(TEIL[t].gross ? 120 : 50); Firma.sichern(); },

    // ---------- Störung ----------
    messen(M, name) { const J = Firma.G.job; Firma.zeit(M.min); const w = M.w(J.s); J.log = J.log.filter((l) => l.id !== M.id); J.log.push({ id: M.id, teil: name, n: M.n, w, min: J.min }); Firma.sichern(); return w; },
    /** Wendet eine Arbeit auf die Anlage an. offen: die Störung bleibt trotzdem. */
    wirkt(s, id, erg) { const T = TUN[id], m = (erg && erg.m) || [], offen = m.some((x) => MANGEL[x.id].offen); let geheilt = 0; if (!offen) T.heilt.forEach((d) => { if (s.F[d]) { delete s.F[d]; geheilt = 1; } }); if (T.nach) T.nach(s, erg || {}, offen); return geheilt; },
    getan(id, erg) {
      const J = Firma.G.job, T = TUN[id], g = Firma.wirkt(J.s, id, erg); if (T.teil) { if (Firma.G.bus[T.teil]) { Firma.G.bus[T.teil]--; if (!Firma.G.bus[T.teil]) delete Firma.G.bus[T.teil]; J.kosten += TEIL[T.teil].p; } else Firma.zahl(TEIL[T.teil].p); }
      J.m = J.m.filter((x) => x.von !== id); ((erg && erg.m) || []).forEach((x) => J.m.push({ ...x, von: id })); if (T.schlecht) J.m.push({ id: T.schlecht, von: id }); J.taten.push([id, g]); J.log = []; Firma.zeit(T.min); Firma.sichern();
    },
    /** Was beim Gehen noch nicht stimmt. */
    hinterlassen(s) {
      const m = [], A = Anlage.von(s); if (s.v && Object.values(s.v).some((x) => !x)) m.push({ id: 'hahnzu' }); if (s.z && Object.values(s.z).some(Boolean)) m.push({ id: 'hahnauf' }); if (s.sys === 'heizung') { if (!s.an) m.push({ id: 'ausgelassen' }); if (!Object.keys(s.F).length) { const p = A.druck({ ...s, T: 20 }); if (p < 1.05 || p > 2.15) m.push({ id: 'druckfalsch', wert: `kalt ${Hand.zahl(p)} bar` }); } } return m;
    },
    urteil() {
      const J = Firma.G.job, u = { spaet: Math.max(0, J.min - J.zeit) };
      if (J.art === 'fall') { u.geloest = !Object.keys(J.s.F).length; u.m = [...J.m, ...Firma.hinterlassen(J.s)]; u.unnoetig = [...new Set(J.taten.filter(([t, g]) => !g && !TUN[t].immer && !TUN[t].schlecht).map(([t]) => t))]; } else { u.geloest = true; u.m = Object.entries(J.a).flatMap(([von, e]) => e.m.map((m) => ({ ...m, von }))); u.unnoetig = []; }
      u.m = u.m.filter((m, i) => u.m.findIndex((x) => x.id === m.id) === i); u.lohn = u.geloest ? J.preis : 0; u.abzug = u.geloest ? Math.min(Math.round(J.preis * 0.6), u.m.reduce((s, m) => s + MANGEL[m.id].k, 0)) : 0;
      u.sterne = u.geloest ? Math.max(1, 5 - Math.min(3, u.m.length * (J.art === 'bau' ? 0.7 : 1)) - u.unnoetig.filter((t) => TUN[t].teil).length - (u.spaet > J.zeit * 0.5 ? 1 : u.spaet > 5 ? 0.5 : 0)) : 1; u.sterne = Math.round(u.sterne); u.ruf = u.geloest ? [0, -2, 2, 5, 9, 13][u.sterne] + (FALL[J.id] || BAU[J.id]).stufe * 4 : -6; u.gewinn = u.lohn - u.abzug - J.kosten; return u;
    },
    abschliessen(auf) {
      const G = Firma.G, J = G.job, vor = Firma.stufe(), u = auf ? { m: [], ruf: -6, gewinn: -J.kosten, sterne: 1, lohn: 0, abzug: 0 } : Firma.urteil(); G.geld += u.lohn - u.abzug; G.ruf = Math.max(0, G.ruf + u.ruf); G.akte.push({ id: J.id, n: J.n, kunde: J.kunde, gewinn: u.gewinn, sterne: u.sterne, auf: !!auf }); G.akte = G.akte.slice(-40); G.job = null; Firma.angebote(); Firma.sichern(); u.auf = Firma.stufe() > vor; return u;
    },

    // ---------- Einbau ----------
    imWeg(id) { const J = Firma.G.job, A = BAU[J.id].a; for (const [v, t] of Object.entries(A[id].nach || {})) if (!J.a[v]) return t; return ''; },
    erledigt(id, erg) {
      const J = Firma.G.job, A = BAU[J.id].a[id], e = J.a[id] = { nr: ++J.nr, werte: (erg && erg.werte) || [], m: [...((erg && erg.m) || [])] }; if (erg && erg.opt !== undefined) { e.opt = erg.opt; if (A.urteil) e.m.push(...A.urteil(erg.opt, J)); } if (A.dazu) e.m.push(...A.dazu(J)); if (A.nachher) A.nachher(J, e); Firma.zahl((A.eur || 0) + ((erg && erg.extra) || 0)); Firma.zeit(A.min + ((erg && erg.std) || 0)); Firma.sichern();
    },
    /** Was hängt alles an dieser Arbeit und muss mit weg? */
    haengtDran(id) { const J = Firma.G.job, A = BAU[J.id].a, l = [id]; for (let i = 0; i < l.length; i++) for (const k of Object.keys(A)) if (J.a[k] && !l.includes(k) && (A[k].nach || {})[l[i]]) l.push(k); return l; },
    rueckbau(id) { const J = Firma.G.job, A = BAU[J.id].a, l = Firma.haengtDran(id); l.forEach((k) => { delete J.a[k]; }); Firma.zahl(Math.round(l.reduce((s, k) => s + (A[k].eur || 0) * 0.3, 0))); Firma.zeit(Math.round(l.reduce((s, k) => s + A[k].min * 0.3, 0))); Firma.sichern(); },
    offen: () => { const J = Firma.G.job; return Object.keys(BAU[J.id].a).filter((k) => !J.a[k]); },
    rundgang() { const J = Firma.G.job; Firma.zeit(10); let n = 0; Object.values(J.a).forEach((e) => e.m.forEach((m) => { if (MANGEL[m.id].sicht) { m.gef = 1; n++; } })); Firma.sichern(); return n; },
  };

  // ================= Reihum =================
  // Alle suchen im selben Haus. Eine Messung oder eine Reparatur, dann ist der Nächste dran. Der Topf wird mit jeder Runde kleiner.
  const STUECK = { loeten: ['Weichlöten', { n: 1 }], hanf: ['Einhanfen', { was: 'Außenhahn' }], wc: ['WC hängen', {}], fuellen: ['Anlage füllen', { start: 0.4 }], entlueften: ['Entlüften', {}], kartusche: ['Kartusche tauschen', {}], abgleich: ['Hydraulischer Abgleich', {}], kasten: ['Spülkasten einstellen', {}], spirale: ['Mit der Spirale', {}], tausch: ['Pumpe tauschen', { was: 'Pumpe' }], siphon: ['Siphon putzen', {}], pressen: ['Rohr pressen', { n: 1 }] };
  const Reihum = {
    D: null, STUECK,
    laden() { Reihum.D = lies(DKEY); return Reihum.D; }, sichern() { schreib(DKEY, Reihum.D); }, ende() { Reihum.D = null; schreib(DKEY, null); },
    neu(n, haeuser) {
      const f = misch(Object.keys(FALL)), sys = misch(['heizung', 'wasser', 'abfluss']), st = misch(Object.keys(STUECK)), plan = []; for (let i = 0; i < haeuser; i++) { const w = sys[i % 3], k = f.findIndex((x) => FALL[x].sys === w); plan.push({ art: 'haus', id: f.splice(k, 1)[0] }); plan.push({ art: 'stueck', id: st[i % st.length], saat: ri(1, 1e9) }); }
      Reihum.D = { v: 1, n, plan, i: 0, punkte: Array(n).fill(0), start: 0, dran: 0 }; Reihum.beginn(); Reihum.sichern();
    },
    get P() { return Reihum.D.plan[Reihum.D.i]; },
    beginn() { const D = Reihum.D, P = Reihum.P; D.start = D.i % D.n; D.dran = D.start; if (P.art === 'haus') Object.assign(P, { s: anlage(P.id), log: [], weg: [], zug: 0, schritt: 'uebergabe', sieger: null }); else Object.assign(P, { erg: Array(D.n).fill(null), schritt: 'uebergabe' }); },
    topf: () => Math.max(2, 7 - Math.floor(Reihum.P.zug / Reihum.D.n)),
    messen(M, name) { const P = Reihum.P; Anlage.von(P.s).lauf(P.s, M.min); const w = M.w(P.s); P.log = P.log.filter((l) => l.id !== M.id); P.log.push({ id: M.id, teil: name, n: M.n, w, wer: Reihum.D.dran }); P.schritt = 'gemessen'; Reihum.sichern(); return w; },
    warten(min) { const P = Reihum.P; Anlage.von(P.s).lauf(P.s, min); P.schritt = 'gemessen'; Reihum.sichern(); },
    /** Reparatur ansagen. true: richtig. */
    raten(id) { const D = Reihum.D, P = Reihum.P; if (FALL[P.id].loes.includes(id)) { P.sieger = D.dran; P.loesung = id; P.bekommt = Reihum.topf(); D.punkte[D.dran] += P.bekommt; P.schritt = 'geloest'; Reihum.sichern(); return true; } D.punkte[D.dran]--; P.weg.push(id); P.schritt = 'gemessen'; Reihum.sichern(); return false; },
    bonus(g) { const b = g >= 88 ? 2 : g >= 65 ? 1 : 0; Reihum.D.punkte[Reihum.D.dran] += b; Reihum.P.schritt = 'fertig'; Reihum.P.bonus = b; Reihum.sichern(); return b; },
    weiter() { const D = Reihum.D, P = Reihum.P; P.zug++; D.dran = (D.dran + 1) % D.n; P.schritt = 'uebergabe'; Reihum.sichern(); },
    stueck(g) { const D = Reihum.D, P = Reihum.P; P.erg[D.dran] = g; if (P.erg.includes(null)) { D.dran = (D.dran + 1) % D.n; P.schritt = 'uebergabe'; } else { const s = [...new Set(P.erg)].sort((a, b) => b - a); const lohn = D.n > 4 ? [3, 2, 1] : D.n > 2 ? [3, 1] : [3]; P.plus = P.erg.map((x) => lohn[s.indexOf(x)] || 0); P.plus.forEach((x, i) => { D.punkte[i] += x; }); P.schritt = 'fertig'; } Reihum.sichern(); },
    naechste() { const D = Reihum.D; if (D.i >= D.plan.length - 1) return false; D.i++; Reihum.beginn(); Reihum.sichern(); return true; },
  };
  Object.assign(window, { Firma, Reihum });
})();
