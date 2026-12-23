/* Zu zweit an einem Handy, immer abwechselnd. Ein Zug dauert bis zum 1. oder 16. eines Monats, im Winter einen ganzen Monat.
   gegen: zwei Höfe mit gleichem Start, gleichem Wetter und gleichem Markt. mit: ein gemeinsamer Hof.
   Gespeichert wird getrennt von den Spielständen für einen Spieler. Kein DOM in dieser Datei. */
(() => {
  const D = window.D, KEY = 'fruchtfolge.duell', T = window.T = { d: null };
  const tagVon = (j, m, t) => Math.round((Date.UTC(j, m, t) - Date.UTC(2026, 7, 1)) / 864e5);
  T.NAMEN = ['Rot', 'Blau']; T.FARBEN = ['#c22d2d', '#2159d6'];
  T.EINSATZ = [500, 1000, 2000];
  /* Was ein ordentlich geführter gemeinsamer Hof nach 1, 2, 3 Ernten wert ist */
  T.ZIEL = [0, 43000, 48000, 55000];

  T.naechste = (tag) => { const x = W.datum(tag), j = x.getUTCFullYear(), m = x.getUTCMonth(); return x.getUTCDate() < 16 && ![11, 0, 1].includes(m) ? tagVon(j, m, 16) : tagVon(j, m + 1, 1); };
  const gegen = () => !!T.d && T.d.art === 'gegen';
  T.gegen = gegen;
  T.name = (i = T.d.dran) => T.NAMEN[i];
  T.anderer = () => 1 - T.d.dran;
  /* Rechnet kurz auf dem Hof von Spieler i */
  const mit = T.mit = (i, fn) => { const alt = W.S, g = W.grenze; W.setze(T.d.hoefe[i]); W.grenze = 0; try { return fn(W.S); } finally { W.setze(alt); W.grenze = g; } };
  const sage = (i, text) => T.d.post[i].push(text);

  function haken() {
    W.zuZweit = T.d ? T.speichern : null; W.grenze = T.d ? T.d.grenze : 0;
    W.vergeben = gegen() ? (id) => T.d.weg.includes(id) : null;
    W.beiVertrag = gegen() ? (id) => T.d.weg.push(id) : null;
    /* Wer viel verkauft, drückt den Preis für beide */
    W.beiVerkauf = gegen() ? (art, dt) => { for (const S of T.d.hoefe) S.preis[art] = Math.max(.6, S.preis[art] * (1 - Math.min(.12, dt * 6e-5))); } : null;
  }
  T.speichern = () => { try { localStorage.setItem(KEY, JSON.stringify(T.d)); } catch (e) { /* voll oder gesperrt */ } };
  T.lies = () => {
    let r = null; try { r = localStorage.getItem(KEY); if (!r) return null; const x = JSON.parse(r); if (x.v === 1 && x.hoefe.length) return x; } catch (e) { /* unlesbar */ }
    try { if (r) localStorage.setItem(`${KEY}.defekt`, r); } catch (e) { /* ohne Speicher */ } return null;
  };
  T.neu = (art, jahre) => {
    const saat = (Math.random() * 1e9) | 0;
    T.d = { v: 1, art, jahre, dran: 0, grenze: 15, ende: tagVon(2026 + jahre, 10, 1), hoefe: [], post: [[], []], gebote: {}, wetten: [], weg: [], bilanz: [] };
    for (let i = 0; i < (art === 'gegen' ? 2 : 1); i++) { W.neu(saat); T.d.hoefe.push(W.S); }
    W.setze(T.d.hoefe[0]); haken(); T.speichern();
  };
  T.oeffne = (x) => { T.d = x; x.hoefe.forEach(W.auffrischen); W.setze(gegen() ? x.hoefe[x.dran] : x.hoefe[0]); haken(); };
  T.schliesse = () => { if (T.d) T.speichern(); T.d = null; haken(); };

  T.zugUm = () => !!T.d && W.S.tag >= T.d.grenze;
  T.wert = (S) => { const a = W.S; W.setze(S); let w = W.vermoegen(); if (S.tag >= T.d.ende) for (const f of S.felder) { const s = W.stamm(f); if (s.pacht) w += (f.pachtHa || s.pacht) * s.ha; } W.setze(a); return w; };
  T.vorbei = () => T.zugUm() && T.d.grenze >= T.d.ende && (!gegen() || T.d.dran === 1);
  T.weiter = () => {
    const d = T.d; if (!T.zugUm()) return;
    if (gegen() && d.dran === 0) d.dran = 1;
    else { if (gegen()) wettenZahlen(); d.dran = gegen() ? 0 : 1 - d.dran; d.grenze = T.naechste(d.grenze); while (d.grenze <= Math.max(...d.hoefe.map((S) => S.tag))) d.grenze = T.naechste(d.grenze); if (d.grenze > d.ende && W.S.tag < d.ende) d.grenze = d.ende; }
    if (gegen()) W.setze(d.hoefe[d.dran]); W.grenze = d.grenze; T.speichern();
  };
  /* Der letzte Tag: offene Wetten auszahlen, Ergebnis festhalten */
  T.schluss = () => {
    const d = T.d; if (d.ergebnis) return d.ergebnis;
    if (gegen()) wettenZahlen(1);
    const w = d.hoefe.map(T.wert); d.ergebnis = { w, sieger: gegen() ? (Math.abs(w[0] - w[1]) < 1 ? -1 : +(w[1] > w[0])) : -1, neu: 1 }; T.speichern(); return d.ergebnis;
  };

  /* ---------- Um Felder bieten ---------- */
  T.besitzer = (id) => (gegen() ? T.d.hoefe.findIndex((S) => S.felder.some((f) => f.id === id)) : -1);
  T.biete = (id, ha) => { T.d.gebote[id] = { von: T.d.dran, ha }; };
  T.offenesGebot = () => { const e = gegen() && Object.entries(T.d.gebote).find(([, g]) => g.von !== T.d.dran); return e ? { id: e[0], von: e[1].von } : null; };
  T.gegengebot = (id, ha) => {
    const g = T.d.gebote[id], ich = T.d.dran, s = D.FELDER.find((x) => x.id === id); delete T.d.gebote[id];
    const reihe = ha > g.ha ? [[ich, ha], [g.von, g.ha]] : [[g.von, g.ha], ...(ha ? [[ich, ha]] : [])];
    for (const [i, h] of reihe) if (mit(i, () => W.pachte(id, h))) {
      const beide = ha ? ` Geboten waren ${g.ha} € und ${ha} € je Hektar.` : ''; sage(g.von, `${s.name}: ${T.NAMEN[i]} bekommt das Feld für ${h} € je Hektar.${beide}`); return { i, h, text: `${T.NAMEN[i]} bekommt ${s.name} für ${h} € je Hektar.${beide}` };
    }
    sage(g.von, `${s.name}: Für die Pacht fehlt das Geld, das Feld bleibt frei.`); return { i: -1, text: `${s.name} bleibt frei, das Geld reicht nicht.` };
  };

  /* ---------- Maschine vom anderen leihen ---------- */
  T.leihbar = (art) => (!gegen() || art === 'regen' ? null : mit(T.anderer(), () => W.maschine(art)));
  T.leihPreis = (f, art, opt) => W.lohnPreis(f, art, opt) * .5;
  T.leihe = (m, p) => { W.zahle(p, 'Geliehene Maschinen'); mit(T.anderer(), (S) => { S.geld += p; W.buche(p, 'Verliehene Maschinen'); }); sage(T.anderer(), `${T.name()} hat sich deine Maschine geliehen (${m.name}). Du bekommst ${W.euro(p)}.`); };

  /* ---------- Erntewette: wer erntet mehr je Hektar? ---------- */
  T.wettzeit = () => { const m = W.datum(W.S.tag).getUTCMonth(); return m >= 10 || m < 5; };
  T.wette = (art, einsatz) => { const x = W.datum(W.S.tag); T.d.wetten.push({ art, einsatz, von: T.d.dran, ab: W.S.tag, bis: tagVon(x.getUTCFullYear() + (x.getUTCMonth() >= 10 ? 1 : 0), 10, 1), an: 0 }); };
  T.offeneWette = () => (gegen() ? T.d.wetten.find((w) => !w.an && w.von !== T.d.dran) : null);
  T.antworte = (w, ja) => { if (ja) w.an = 1; else T.d.wetten = T.d.wetten.filter((x) => x !== w); sage(w.von, `${T.name()} ${ja ? 'nimmt die Wette an' : 'lehnt die Wette ab'}: ${D.KULTUR[w.art].name}, ${W.euro(w.einsatz)}.`); };
  const schnitt = (S, w) => { const b = S.berichte.filter((x) => x.art === w.art && x.tag >= w.ab && x.tag <= w.bis), dt = b.reduce((a, x) => a + x.dt, 0), ha = b.reduce((a, x) => a + D.FELDER.find((s) => s.id === x.feld).ha, 0); return ha ? dt / ha : 0; };
  function wettenZahlen(alle) {
    T.d.wetten = T.d.wetten.filter((w) => {
      if (!alle && T.d.grenze < w.bis) return true; if (!w.an) return false;
      const [a, b] = T.d.hoefe.map((S) => schnitt(S, w)), stand = `${D.KULTUR[w.art].name}: Rot ${W.zahl(a, 1)} dt/ha, Blau ${W.zahl(b, 1)} dt/ha.`;
      if (Math.abs(a - b) < .05) { [0, 1].forEach((i) => sage(i, `Erntewette unentschieden. ${stand}`)); return false; }
      const s = +(b > a); mit(s, (S) => { S.geld += w.einsatz; W.buche(w.einsatz, 'Erntewetten'); }); mit(1 - s, () => W.zahle(w.einsatz, 'Erntewetten'));
      [0, 1].forEach((i) => sage(i, `${T.NAMEN[s]} gewinnt die Erntewette und bekommt ${W.euro(w.einsatz)}. ${stand}`)); return false;
    });
  }
})();
