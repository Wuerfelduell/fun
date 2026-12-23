/* Regeln der Werkstatt: Zeit, Geld, Aufträge, Reihenfolge, Neumachen, Prüfen, Übergabe, Speichern (gluehwuermchen.v1). */
(() => {
  const { STUECK, MANGEL, GERAET, STUFEN, LEUTE } = Daten, { FALL } = Faelle;
  const KEY = 'gluehwuermchen.v1', AUF = 7, ZU = 18, MIETE = 40, PLATZ = 3;
  const { wahl, misch, rnd } = Hand;
  let G;
  const frisch = () => ({ v: 1, tag: 1, uhr: AUF, geld: 700, ruf: 0, jobs: [], angebote: [], akte: [], geraet: {}, stumm: false, nr: 1, gesehen: {} });
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) { /* ohne Speicher */ } };
  function laden() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) return { ...frisch(), ...d }; } catch (e) { /* neu */ } return null; }
  const stufe = () => STUFEN.reduce((a, s, i) => (G.ruf >= s[0] ? i : a), 0);

  function angebot() {
    const s = stufe(), da = [...G.jobs, ...G.angebote].map((j) => j.typ || j.fall);
    const st = Object.keys(STUECK).filter((k) => STUECK[k].stufe <= s && !da.includes(k)), fa = Object.keys(FALL).filter((k) => FALL[k].stufe <= s && !da.includes(k) && !G.gesehen[k]);
    // Neue Stücke der eigenen Stufe kommen öfter als alte
    const neu = st.filter((k) => !G.akte.some((a) => a.typ === k)), kunde = wahl(LEUTE);
    if (fa.length && Math.random() < 0.3) { const k = wahl(fa); return { id: G.nr++, fall: k, kunde, preis: 70 + FALL[k].stufe * 40, log: [] }; }
    const k = wahl(neu.length && Math.random() < 0.65 ? neu : st.length ? st : Object.keys(STUECK).filter((q) => STUECK[q].stufe <= s)), S = STUECK[k];
    return { id: G.nr++, typ: k, kunde, preis: Math.round(S.preis * rnd(0.95, 1.15) / 5) * 5, tage: S.tage, fertig: {}, f: {}, ruhe: [], proben: [] };
  }
  const fuellen = () => { while (G.angebote.length < 3) G.angebote.push(angebot()); };
  function neu() { G = frisch(); fuellen(); sichern(); }
  G = laden(); if (!G) neu(); fuellen();

  /** Zeit vergeht. Nach Feierabend geht es am nächsten Morgen weiter. */
  function zeit(h) { G.uhr += h; let nacht = false; while (G.uhr >= ZU) { G.uhr = AUF + Math.min(3, G.uhr - ZU); G.tag++; G.geld -= MIETE; nacht = true; if (Math.random() < 0.6 && G.angebote.length) { G.angebote.shift(); fuellen(); } } sichern(); return nacht; }
  const hat = (g) => !!G.geraet[g];
  function kaufen(g) { if (G.geld < GERAET[g].p) return 'Dafür reicht das Geld nicht.'; G.geld -= GERAET[g].p; G.geraet[g] = 1; sichern(); return ''; }
  function annehmen(id) { if (G.jobs.length >= PLATZ) return 'Auf der Werkbank ist kein Platz mehr.'; const i = G.angebote.findIndex((a) => a.id === id), a = G.angebote.splice(i, 1)[0]; if (a.typ) a.bis = G.tag + a.tage; G.jobs.push(a); fuellen(); sichern(); return ''; }
  function abgeben(j) { G.jobs = G.jobs.filter((x) => x !== j); G.ruf = Math.max(0, G.ruf - 4); sichern(); }

  // ---------- Arbeiten ----------
  const S = (j) => STUECK[j.typ];
  /** Was im Weg ist, oder ''. */
  function imWeg(j, id) { const a = S(j).arb[id], f = (a.nach || []).find((n) => !j.fertig[n]); return f ? `Vorher fehlt: ${S(j).arb[f].n}.` : ''; }
  function param(j, id) { const a = S(j).arb[id], p = a.p(j); return { titel: a.n, ...p, pyro: hat('pyro'), gas: hat('gas'), ...(a.spiel === 'schmieden' ? { auto: hat('federhammer') } : {}), ...(a.spiel === 'schleifen' ? { band: hat('band') } : {}) }; }
  const dauer = (j, id) => { const a = S(j).arb[id]; return a.h * (a.spiel === 'schmieden' && hat('federhammer') ? 0.5 : 1); };
  function ergebnis(j, id, r) {
    const a = S(j).arb[id];
    if (a.spiel === 'stahl') { j.st = r.st; j.zugabe = r.zugabe; G.geld -= Math.round(Stahl.STAHL[r.st].kg * 3); }
    if (r.form) j.f[id] = r.form;
    if (r.bogen) j.bogen = r.bogen; if (r.drall) j.drall = r.drall;
    if (a.spiel === 'haerten') { j.hart = r.hart; j.voll = r.voll; j.hrc = r.hart; j.Tan = null; }
    if (a.spiel === 'anlassen') { j.hrc = r.hrc; j.Tan = r.Tan; }
    (a.weg || []).filter((w) => S(j).arb[w]).forEach((w) => loesche(j, w));
    j.fertig[id] = { werte: r.werte || [], m: r.m || [], g: r.g ?? 1, wahl: r.wahl, nr: (j.lauf = (j.lauf || 0) + 1) };
    j.proben = []; const n = zeit(dauer(j, id)); sichern(); return n;
  }
  function loesche(j, id) { delete j.fertig[id]; delete j.f[id]; const A = S(j).arb[id]; if (A.spiel === 'biegen') j.bogen = null; if (A.spiel === 'drehen') j.drall = null; if (A.spiel === 'haerten') { j.hrc = j.hart = null; } if (A.spiel === 'anlassen') { j.Tan = null; j.hrc = j.hart; } }
  /** Neu machen: Alles, was darauf aufbaut, muss auch noch einmal gemacht werden. */
  function folgen(j, id) { const l = new Set([id]); let n; do { n = l.size; for (const [k, a] of Object.entries(S(j).arb)) if ((a.nach || []).some((x) => l.has(x)) && j.fertig[k]) l.add(k); } while (l.size > n); return [...l].filter((k) => j.fertig[k]); }
  function nochmal(j, id) { folgen(j, id).forEach((k) => loesche(j, k)); j.proben = []; sichern(); }

  /** Alle Mängel eines Stücks, so wie es gerade ist. */
  function maengel(j) {
    const T = S(j), l = [];
    for (const [k, a] of Object.entries(T.arb)) { const f = j.fertig[k]; if (!f) { l.push({ id: 'fehlt', wert: a.n }); continue; } f.m.forEach((m) => l.push({ ...m, bei: k })); if (a.wahl && f.wahl !== a.wahl.gut) l.push({ id: 'ober_falsch', wert: a.wahl.opt.find((o) => o[0] === f.wahl)[1], w: a.wahl.warum, bei: k }); }
    if (j.st && !T.stahl.includes(j.st)) l.push({ id: 'stahl_falsch', wert: `${Stahl.STAHL[j.st].n}, gebraucht wird ${Stahl.STAHL[T.stahl[0]].n}` });
    else if (T.soll && j.fertig.haerten && j.hrc) { const h = Math.round(j.hrc), [a, b] = T.soll; if (h < a - 1) l.push({ id: 'zu_weich', wert: `${h} HRC statt ${a} bis ${b}` }); if (h > b + 1) l.push({ id: 'zu_hart', wert: `${h} HRC statt ${a} bis ${b}` }); }
    const s = j.fertig.schleifen, an = j.fertig.anlassen; if (s && an && s.nr < an.nr) l.push({ id: 'falschrum', wert: '' });
    return l;
  }
  /** Eine Probe zeigt nur, was man mit ihr finden kann. */
  function pruefen(j, wie) { const l = maengel(j).filter((m) => m.id !== 'fehlt' && MANGEL[m.id].p === wie); zeit(Daten.PRUEFEN[wie].h); let zusatz = ''; if (wie === 'haerte') zusatz = j.hrc ? `Schneide: ${Math.round(j.hrc)} HRC` : 'Nicht gehärtet, 10 bis 25 HRC'; if (wie === 'feile' && j.hrc) zusatz = j.hrc > 56 ? 'Die Feile rutscht ab.' : j.hrc > 45 ? 'Die Feile kratzt nur ein wenig.' : 'Die Feile greift.'; j.proben = [...j.proben.filter((p) => p.wie !== wie), { wie, l, zusatz }]; sichern(); return { l, zusatz }; }
  function uebergeben(j) {
    const l = maengel(j), T = S(j); let k = 0, s = 0; l.forEach((m) => { k += MANGEL[m.id].k; s += MANGEL[m.id].s; });
    const spaet = Math.max(0, G.tag - j.bis); if (spaet) { k += Math.min(30, spaet * 10); s += 1; }
    const sterne = Math.max(1, 5 - s), g = Object.values(j.fertig).reduce((a, f) => a + f.g, 0) / Object.keys(T.arb).length, lohn = Math.round(j.preis * Math.max(0, 1 - k / 100)), trink = sterne === 5 && g > 0.9 ? Math.round(j.preis * 0.12) : 0, ruf = [0, -4, -1, 3, 6, 9][sterne] + (sterne === 5 ? T.stufe : 0);
    G.geld += lohn + trink; G.ruf = Math.max(0, G.ruf + ruf); const vorher = G.titel ?? 0; G.jobs = G.jobs.filter((x) => x !== j); G.akte.push({ typ: j.typ, sterne, tag: G.tag, lohn: lohn + trink, kunde: j.kunde }); const auf = stufe() > vorher; G.titel = Math.max(vorher, stufe()); fuellen(); sichern();
    return { l, sterne, lohn, trink, ruf, spaet, auf, g };
  }

  // ---------- Reklamationen ----------
  function probe(j, i) { if (j.log.includes(i)) return; j.log.push(i); zeit(FALL[j.fall].t[i][1]); }
  function urteil(j, ok) { const lohn = ok ? j.preis - 0 : 0, ruf = ok ? 5 : -2; G.geld += lohn; G.ruf = Math.max(0, G.ruf + ruf); G.gesehen[j.fall] = 1; if (Object.keys(FALL).every((k) => G.gesehen[k])) G.gesehen = {}; const vor = G.titel ?? 0; G.titel = Math.max(vor, stufe()); G.jobs = G.jobs.filter((x) => x !== j); G.akte.push({ fall: j.fall, sterne: ok ? 5 : 1, tag: G.tag, lohn, kunde: j.kunde }); fuellen(); sichern(); return { lohn, ruf, auf: G.titel > vor }; }
  const mischung = (j) => { if (!j.ur) { j.ur = misch(FALL[j.fall].ur); sichern(); } return j.ur; };

  window.Betrieb = { get G() { return G; }, neu, sichern, stufe, zeit, hat, kaufen, annehmen, abgeben, imWeg, param, dauer, ergebnis, folgen, nochmal, maengel, pruefen, uebergeben, probe, urteil, mischung, PLATZ };
})();
