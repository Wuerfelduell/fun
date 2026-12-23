/* Zu zweit bis zu sechst an einem Handy, immer abwechselnd im Kreis.
   gegen: jeder hat einen Hof, gleicher Start, gleiches Wetter, gleicher Markt. mit: ein gemeinsamer Hof.
   Zuglänge (takt): halb = bis zum 1. oder 16. eines Monats, im Winter ein Monat; monat = ganze Monate, der Winter am Stück.
   Gespeichert wird getrennt von den Spielständen für einen Spieler. Kein DOM in dieser Datei. */
(() => {
  const D = window.D, KEY = 'fruchtfolge.duell', T = window.T = { d: null };
  const tagVon = (j, m, t) => Math.round((Date.UTC(j, m, t) - Date.UTC(2026, 7, 1)) / 864e5);
  T.NAMEN = ['Rot', 'Blau', 'Gelb', 'Grün', 'Pink', 'Türkis'];
  T.FARBEN = ['#c22d2d', '#2159d6', '#ffc400', '#0c7a45', '#ff7ac8', '#7deaf0']; T.SCHRIFT = ['#fff', '#fff', '#2b1145', '#fff', '#2b1145', '#2b1145'];
  T.EINSATZ = [500, 1000, 2000];
  /* Was ein ordentlich geführter gemeinsamer Hof wert ist: kurze Partie, dann nach 1, 2, 3 Ernten */
  T.ZIEL = [36000, 43000, 48000, 55000];

  T.naechste = (tag, takt = T.d.takt) => {
    const x = W.datum(tag), j = x.getUTCFullYear(), m = x.getUTCMonth();
    if (takt === 'monat') return m === 11 ? tagVon(j + 1, 2, 1) : m < 2 ? tagVon(j, 2, 1) : tagVon(j, m + 1, 1);
    return x.getUTCDate() < 16 && ![11, 0, 1].includes(m) ? tagVon(j, m, 16) : tagVon(j, m + 1, 1);
  };
  const gegen = () => !!T.d && T.d.art === 'gegen', alle = () => [...Array(T.d.n).keys()];
  T.gegen = gegen;
  T.name = (i = T.d.dran) => T.NAMEN[i];
  T.andere = () => alle().filter((i) => i !== T.d.dran);
  T.dranDanach = () => (T.d.dran + 1) % T.d.n;
  /* Rechnet kurz auf dem Hof von Spieler i */
  const mit = T.mit = (i, fn) => { const alt = W.S, g = W.grenze; W.setze(T.d.hoefe[i]); W.grenze = 0; try { return fn(W.S); } finally { W.setze(alt); W.grenze = g; } };
  const sage = (i, text) => T.d.post[i].push(text);

  function haken() {
    W.zuZweit = T.d ? T.speichern : null; W.grenze = T.d ? T.d.grenze : 0;
    /* Wer viel verkauft, drückt den Preis. Das wirkt erst nach der Runde, sonst hätte der Erste immer den besseren Preis */
    W.beiVerkauf = gegen() ? (art, dt) => { const v = T.d.verkauft; v[art] = (v[art] || 0) + dt; } : null;
    W.beiTat = T.d ? () => { T.d.taten[T.d.dran]++; } : null;
  }
  T.speichern = () => { try { localStorage.setItem(KEY, JSON.stringify(T.d)); } catch (e) { /* voll oder gesperrt */ } };
  T.lies = () => {
    let r = null; try { r = localStorage.getItem(KEY); if (!r) return null; const x = JSON.parse(r); if (x.v === 1 && x.hoefe.length) return ergaenze(x); } catch (e) { /* unlesbar */ }
    try { if (r) localStorage.setItem(`${KEY}.defekt`, r); } catch (e) { /* ohne Speicher */ } return null;
  };
  /* Partien aus der ersten Fassung hatten immer zwei Spieler */
  function ergaenze(x) {
    x.n ||= 2; x.takt ||= 'halb'; x.verkauft ||= {}; x.taten ||= Array(x.n).fill(0);
    for (const g of Object.values(x.gebote)) g.antw ||= {};
    for (const w of x.wetten) if (!w.dabei) { w.dabei = w.an ? [0, 1] : [w.von]; w.nein = []; }
    return x;
  }
  T.neu = (art, jahre, n = 2) => {
    const saat = (Math.random() * 1e9) | 0, g = art === 'gegen', takt = g && n > 2 ? 'monat' : 'halb';
    T.d = null; haken(); if (jahre) W.neu(saat); else W.neuImMaerz(saat);
    const hof = JSON.stringify(W.S);
    T.d = { v: 1, art, jahre, n, takt, flott: n > 2, dran: 0, grenze: T.naechste(W.S.tag, takt), ende: tagVon(2026 + Math.max(1, jahre), 10, 1), hoefe: Array.from({ length: g ? n : 1 }, () => JSON.parse(hof)), post: Array.from({ length: n }, () => []), gebote: {}, wetten: [], verkauft: {}, taten: Array(n).fill(0) };
    W.setze(T.d.hoefe[0]); haken(); T.speichern();
  };
  T.oeffne = (x) => { T.d = x; x.hoefe.forEach(W.auffrischen); W.setze(gegen() ? x.hoefe[x.dran] : x.hoefe[0]); haken(); };
  T.schliesse = () => { if (T.d) T.speichern(); T.d = null; haken(); };

  T.zugUm = () => !!T.d && W.S.tag >= T.d.grenze;
  T.wert = (S) => { const a = W.S; W.setze(S); let w = W.vermoegen(); if (S.tag >= T.d.ende) for (const f of S.felder) { const s = W.stamm(f); if (s.pacht) w += (f.pachtHa || s.pacht) * s.ha; } W.setze(a); return w; };
  T.vorbei = () => T.zugUm() && T.d.grenze >= T.d.ende && (!gegen() || T.d.dran === T.d.n - 1);
  T.runden = () => { let t = T.d.grenze, k = 1; while (t < T.d.ende && k < 99) { t = T.naechste(t); k++; } return k; };
  T.weiter = () => {
    const d = T.d; if (!T.zugUm()) return;
    d.dran = T.dranDanach();
    if (!gegen() || d.dran === 0) {
      if (gegen()) rundeZu();
      do d.grenze = T.naechste(d.grenze); while (d.grenze <= Math.max(...d.hoefe.map((S) => S.tag)));
      if (d.grenze > d.ende && W.S.tag < d.ende) d.grenze = d.ende;
    }
    if (gegen()) W.setze(d.hoefe[d.dran]); W.grenze = d.grenze; T.speichern();
  };
  function rundeZu() {
    wettenZahlen();
    for (const [art, dt] of Object.entries(T.d.verkauft)) for (const S of T.d.hoefe) S.preis[art] = Math.max(.6, S.preis[art] * (1 - Math.min(.12, dt / T.d.n * 12e-5)));
    T.d.verkauft = {};
  }
  /* Der letzte Tag: offene Wetten auszahlen, Ergebnis festhalten */
  T.schluss = () => {
    const d = T.d; if (d.ergebnis) return d.ergebnis;
    if (gegen()) wettenZahlen(1);
    const w = d.hoefe.map(T.wert), top = Math.max(...w), vorn = w.map((x, i) => i).filter((i) => top - w[i] < 1);
    d.ergebnis = { w, sieger: gegen() && vorn.length === 1 ? vorn[0] : -1, neu: 1 }; T.speichern(); return d.ergebnis;
  };

  /* ---------- Um Felder bieten: einer eröffnet, alle anderen antworten in ihrem nächsten Zug einmal ---------- */
  T.besitzer = (id) => (gegen() ? T.d.hoefe.findIndex((S) => S.felder.some((f) => f.id === id)) : -1);
  T.biete = (id, ha) => { T.d.gebote[id] = { von: T.d.dran, ha, antw: {} }; };
  T.offenesGebot = () => { const e = gegen() && Object.entries(T.d.gebote).find(([, g]) => g.von !== T.d.dran && g.antw[T.d.dran] === undefined); return e ? { id: e[0], von: e[1].von } : null; };
  T.gegengebot = (id, ha) => {
    const g = T.d.gebote[id], s = D.FELDER.find((x) => x.id === id); g.antw[T.d.dran] = ha;
    if (Object.keys(g.antw).length < T.d.n - 1) return null;
    delete T.d.gebote[id];
    const reihe = [[g.von, g.ha]]; for (let k = 1; k < T.d.n; k++) { const i = (g.von + k) % T.d.n; if (g.antw[i]) reihe.push([i, g.antw[i]]); }
    const alleGebote = reihe.length > 1 ? ` Geboten haben ${reihe.map(([i, h]) => `${T.NAMEN[i]} ${h} €`).join(', ')}.` : '';
    reihe.sort((a, b) => b[1] - a[1]);
    let r = { i: -1, text: `${s.name} bleibt frei, für die Pacht fehlt das Geld.` };
    for (const [i, h] of reihe) if (mit(i, () => W.pachte(id, h))) { r = { i, h, text: `${T.NAMEN[i]} bekommt ${s.name} für ${h} € je Hektar.${alleGebote}` }; break; }
    T.andere().forEach((i) => { if (i === g.von || g.antw[i] || i === r.i) sage(i, r.text); });
    return r;
  };

  /* ---------- Maschine von anderen leihen: wer am wenigsten hat, verdient zuerst daran ---------- */
  T.leiher = (art) => { if (!gegen() || art === 'regen') return null; return T.andere().map((i) => ({ i, m: mit(i, () => W.maschine(art)), w: T.wert(T.d.hoefe[i]) })).filter((x) => x.m).sort((a, b) => a.w - b.w)[0] || null; };
  T.leihPreis = (f, art, opt) => W.lohnPreis(f, art, opt) * .5;
  T.leihe = (i, m, p, f) => { W.zahle(p, 'Geliehene Maschinen', f); mit(i, (S) => { S.geld += p; W.buche(p, 'Verliehene Maschinen'); }); sage(i, `${T.name()} hat sich deine Maschine geliehen (${m.name}). Du bekommst ${W.euro(p)}.`); };

  /* ---------- Erntewette: wer erntet am meisten je Hektar? Jeder Verlierer zahlt den Einsatz an den Sieger ---------- */
  T.wettzeit = () => { const m = W.datum(W.S.tag).getUTCMonth(); return m >= 10 || m < 5; };
  T.wette = (art, einsatz) => { const x = W.datum(W.S.tag); T.d.wetten.push({ art, einsatz, von: T.d.dran, ab: W.S.tag, bis: tagVon(x.getUTCFullYear() + (x.getUTCMonth() >= 10 ? 1 : 0), 10, 1), dabei: [T.d.dran], nein: [] }); };
  T.offeneWette = () => (gegen() ? T.d.wetten.find((w) => !w.dabei.includes(T.d.dran) && !w.nein.includes(T.d.dran)) : null);
  T.antworte = (w, ja) => {
    (ja ? w.dabei : w.nein).push(T.d.dran); sage(w.von, `${T.name()} ${ja ? 'nimmt die Wette an' : 'lehnt die Wette ab'}: ${D.KULTUR[w.art].name}, ${W.euro(w.einsatz)}.`);
    if (w.nein.length === T.d.n - 1) T.d.wetten = T.d.wetten.filter((x) => x !== w);
  };
  const schnitt = (S, w) => { const b = S.berichte.filter((x) => x.art === w.art && x.tag >= w.ab && x.tag <= w.bis), dt = b.reduce((a, x) => a + x.dt, 0), ha = b.reduce((a, x) => a + D.FELDER.find((s) => s.id === x.feld).ha, 0); return ha ? dt / ha : 0; };
  function wettenZahlen(schluss) {
    T.d.wetten = T.d.wetten.filter((w) => {
      if (!schluss && T.d.grenze < w.bis) return true; if (w.dabei.length < 2) return false;
      const e = w.dabei.map((i) => [i, schnitt(T.d.hoefe[i], w)]).sort((a, b) => b[1] - a[1]), stand = `${D.KULTUR[w.art].name}: ${e.map(([i, y]) => `${T.NAMEN[i]} ${W.zahl(y, 1)}`).join(', ')} dt/ha.`;
      if (e[0][1] - e[1][1] < .05) { w.dabei.forEach((i) => sage(i, `Erntewette unentschieden. ${stand}`)); return false; }
      const s = e[0][0], topf = w.einsatz * (e.length - 1);
      mit(s, (S) => { S.geld += topf; W.buche(topf, 'Erntewetten'); }); e.slice(1).forEach(([i]) => mit(i, () => W.zahle(w.einsatz, 'Erntewetten')));
      w.dabei.forEach((i) => sage(i, `Erntewette: ${T.NAMEN[s]} gewinnt ${W.euro(topf)}. ${stand}`)); return false;
    });
  }
})();
