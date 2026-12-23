/* Steinreich: alle Regeln, ohne Oberfläche. Läuft auch in Node (test/simulate.js).
   Ein Zustand S ist reines JSON. Richtungen: 0 oben, 1 rechts, 2 unten, 3 links; offene Seiten einer Platte als Bits 1, 2, 4, 8. */
(() => {
  const B = 6, H = 6, N = B * H;
  /* ---------- Zahlen zum Drehen ---------- */
  const SCHRITTE = 4, KUGEL = 2, NACHSCHUB = 6, RUHE = 3, BROECKEL = 3, MAX_LOECHER = 6, PUFFER = 4, REST = 10;
  const STUFEN = {
    leicht: { name: 'Gemütlich', mal: 1.35, text: 'Der Busfahrer macht noch ein Nickerchen.' },
    normal: { name: 'Pünktlich', mal: 1, text: 'Der Bus fährt genau nach Plan.' },
    schwer: { name: 'Eilig', mal: 0.82, text: 'Der Busfahrer will heim.' },
  };
  /** Die Reisegruppe. Jeder kann eine Sache, und zwar immer. */
  const LEUTE = [
    { name: 'Renate', kurz: 'Geht fünf Schritte', text: 'Wandert jeden Sonntag: fünf Schritte statt vier.' },
    { name: 'Horst', kurz: 'Schiebt zweimal', text: 'Rangiert sonst Wohnwagen: Schiebt ein zweites Mal, das kostet zwei Schritte.' },
    { name: 'Gerti', kurz: 'Wirft über Mauern', text: 'War früher beim Volleyball: Wirft auch über Mauern.' },
    { name: 'Günter', kurz: 'Kugel kehrt um', text: 'Hat sein Handtuch hingelegt: Wo Günter steht, ist reserviert. Die Kugel kehrt um.' },
    { name: 'Uschi', kurz: 'Trägt zwei Sachen', text: 'In ihre Handtasche passt alles: Trägt zwei Sachen.' },
    { name: 'Kevin', kurz: 'Angelt durch Wände', text: 'Hat den Selfiestick dabei: Angelt Schätze vom Nachbarfeld, auch durch Mauern.' },
  ];
  /** Die zehn Tempel. zeit: Züge bis zur Abfahrt für 2, 3, 4, 5 und 6 Figuren (gemessen mit test/simulate.js). */
  const TEMPEL = [
    { id: 'schieb', name: 'Tempel der Türsteher', text: 'Hier sind die Wände das Problem. Und die Lösung.', neu: 'schieb', same: 11, soll: 4, kugeln: 0, souvenir: 'Schneekugel', zeit: [25, 25, 26, 30, 31] },
    { id: 'kugel', name: 'Tempel der runden Sache', text: 'Irgendwo rumpelt es.', neu: 'kugel', same: 22, soll: 5, kugeln: 1, souvenir: 'Kühlschrankmagnet', zeit: [19, 23, 23, 23, 25] },
    { id: 'loch', name: 'Tempel der Baustelle', text: 'Der Boden wird seit 900 Jahren repariert.', neu: 'loch', same: 33, soll: 5, kugeln: 1, loch: 4, souvenir: 'Bierkrug', zeit: [20, 20, 21, 24, 26] },
    { id: 'kroete', name: 'Tempel der dicken Kröte', text: 'Bitte nicht streicheln. Oder doch.', neu: 'kroete', same: 44, soll: 5, kugeln: 1, loch: 3, kroete: 3, insel: 1, souvenir: 'Badeente', zeit: [22, 23, 23, 29, 32] },
    { id: 'gang', name: 'Tempel der Abkürzung', text: 'Zwei Löcher, eine Rutsche.', neu: 'gang', same: 55, soll: 6, kugeln: 1, loch: 2, gang: 1, souvenir: 'Strohhut', zeit: [21, 22, 22, 24, 25] },
    { id: 'zu', name: 'Tempel ohne Türen', text: 'Der Architekt hat etwas vergessen.', neu: 'zu', same: 66, soll: 5, kugeln: 1, zu: 1, souvenir: 'Kuckucksuhr', zeit: [19, 20, 20, 22, 23] },
    { id: 'affe', name: 'Tempel des Affen', text: 'Er nennt es Sammeln.', neu: 'affe', same: 77, soll: 6, kugeln: 1, affe: 1, gang: 1, souvenir: 'Bananenlampe', zeit: [26, 29, 29, 37, 37] },
    { id: 'zwei', name: 'Tempel der zwei Murmeln', text: 'Die Kugel hat eine Freundin gefunden.', neu: 'zwei', same: 88, soll: 6, kugeln: 2, loch: 3, kroete: 2, souvenir: 'Lebkuchenherz', zeit: [23, 30, 31, 42, 40] },
    { id: 'riss', name: 'Tempel mit Sanierungsbedarf', text: 'Betreten auf eigene Gefahr.', neu: 'riss', same: 99, soll: 5, kugeln: 1, kroete: 3, zu: 1, riss: 1, souvenir: 'Schüttelgiraffe', zeit: [28, 26, 28, 30, 30] },
    { id: 'goetze', name: 'Tempel des goldenen Dackels', text: 'Er schläft. Noch.', neu: 'goetze', same: 110, soll: 6, kugeln: 1, loch: 2, kroete: 2, gang: 1, affe: 1, goetze: 1, souvenir: 'Wackeldackel', zeit: [20, 21, 26, 28, 31] },
  ];
  /** Mitbringsel der Rundreise: gelten für alle, bis der Bus weg ist. */
  const PLUS = {
    schuhe: { name: 'Wanderschuhe', text: 'Alle gehen einen Schritt weiter.', max: 2 },
    oel: { name: 'Salatöl', text: 'Alle dürfen für zwei Schritte ein zweites Mal schieben.', max: 1 },
    tasche: { name: 'Bauchtaschen', text: 'Alle tragen eine Sache mehr.', max: 1 },
    polster: { name: 'Sofakissen', text: 'Das erste Missgeschick in jedem Tempel kostet keine Zeit.', max: 1 },
    trinkgeld: { name: 'Trinkgeld', text: 'Für jeden Schatz wartet der Bus einen Zug länger.', max: 1 },
    kaffee: { name: 'Kaffeepause', text: 'Der Busfahrer wartet sofort fünf Züge länger.', max: 99 },
  };

  /* ---------- Kleinkram ---------- */
  const wuerfel = (S) => { S.same = (S.same + 0x6d2b79f5) | 0; let t = Math.imul(S.same ^ (S.same >>> 15), 1 | S.same); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const klon = (S) => ({ ...S, platten: S.platten.map((t) => ({ ...t })), fig: S.fig.map((f) => ({ ...f, last: f.last.slice() })), dinge: S.dinge.map((d) => ({ ...d })), kugeln: S.kugeln.map((k) => ({ ...k })), affe: S.affe && { ...S.affe }, geholt: S.geholt.slice() });
  let mit = null; /* Mitschrift für die Oberfläche: jedes Ereignis mit dem Zustand danach */
  const log = (S, t, x) => { if (mit) mit.push({ t, ...x, S: klon(S) }); };
  /** Führt fn aus und gibt die Ereignisse zurück. */
  const mitschrift = (fn) => { mit = []; try { fn(); return mit; } finally { mit = null; } };
  const nach = (p, r) => (r === 0 ? (p >= B ? p - B : -1) : r === 1 ? (p % B < B - 1 ? p + 1 : -1) : r === 2 ? (p < N - B ? p + B : -1) : p % B ? p - 1 : -1);
  const hat = (S, p, r) => (S.platten[p].o >> r) & 1;
  const offen = (S, p, r) => { const q = nach(p, r); return q >= 0 && hat(S, p, r) && hat(S, q, (r + 2) % 4) ? q : -1; };
  const kugelAuf = (S, p) => S.kugeln.some((k) => k.p === p);
  const torfeld = (S) => N - B + S.tor;
  const platz = (S, f) => (f.id === 4 ? 2 : 1) + (S.plus.tasche || 0) - f.last.length;
  const zwilling = (S, p) => (S.platten[p].art === 'gang' ? S.platten.findIndex((t, q) => q !== p && t.art === 'gang') : -1);
  const ding = (S, id) => S.dinge.find((d) => d.id === id);
  const schwer = (S, f) => f.last.some((id) => ding(S, id).art === 'goetze');
  /** Preis eines Schrittes: Der goldene Dackel wiegt so viel, dass jeder doppelt zählt. */
  const preis = (S, f) => (schwer(S, f) ? 2 : 1);

  /* ---------- Tempel bauen ---------- */
  function neu(T, crew, stufe = 'normal', plus = {}, zeit = null) {
    const S = { tempel: T.id, same: T.same * 7919 + 13, platten: [], tor: 0, maul: 0, fig: [], dinge: [], geholt: [], kugeln: [], affe: null, soll: T.soll + (crew.length > 4 && !T.reise ? 1 : 0), zug: 0, zeit: 0, dran: 0, schritte: 0, schub: 1, warten: 0, wach: 0, riss: T.riss ? BROECKEL : 0, plus, polster: plus.polster || 0, ende: null };
    const w = () => wuerfel(S), eins = (a) => a[Math.floor(w() * a.length)];
    const formen = [5, 5, 5, 3, 3, 3, 3, 7, 7, 7, 7, 15], dreh = (o, n) => { for (; n > 0; n--) o = ((o << 1) & 15) | (o >> 3); return o; };
    for (let p = 0; p < N; p++) S.platten.push({ id: p, o: dreh(eins(formen), Math.floor(w() * 4)), art: null, riss: 0, m: Math.floor(w() * 4) });
    S.tor = 1 + Math.floor(w() * (B - 2)); S.maul = 1 + Math.floor(w() * (B - 2));
    const reihe = [0, 1, 2, 3, 4, 5].sort((a, b) => Math.abs(a - S.tor) - Math.abs(b - S.tor) || a - b);
    S.fig = crew.map((id, i) => ({ id, p: N - B + reihe[i], last: [], z: null, zr: 0 }));
    const frei = [...Array(N - 2 * B).keys()].filter((p) => p !== S.maul && p !== S.maul + B), nimm = (bis = 99) => { let a = frei.filter((p) => p < bis); if (!a.length) a = frei; const p = eins(a); frei.splice(frei.indexOf(p), 1); return p; };
    const stein = [0, 1, 2, 3, 4, 5, 6, 7], leg = (p, art) => S.dinge.push({ id: S.dinge.length, art, p, m: stein.splice(Math.floor(w() * stein.length), 1)[0] || 0 });
    for (let i = 0; i < S.soll; i++) {
      const p = nimm(i % 2 ? 3 * B : 4 * B); leg(p, T.goetze && i === 0 ? 'goetze' : 'schatz');
      if (i > 0 && i <= (T.insel || 0)) S.platten[p].art = 'loch';
      if (i > 0 && i > (T.insel || 0) && i <= (T.insel || 0) + (T.zu || 0)) Object.assign(S.platten[p], { art: 'zu', o: 0 });
    }
    leg(nimm(2 * B), 'souvenir');
    for (const [art, z] of [['loch', T.loch], ['kroete', T.kroete], ['gang', T.gang ? 2 : 0]]) for (let i = 0; i < (z || 0); i++) S.platten[nimm()].art = art;
    for (let i = 0; i < T.kugeln; i++) S.kugeln.push({ id: i, p: S.maul + i * B, r: 2 });
    S.naechste = T.kugeln; S.sollKugeln = T.kugeln;
    if (T.affe) S.affe = { p: nimm(2 * B), last: null, ruh: 1 };
    S.voll = S.zeit = zeit === null ? Math.round(T.zeit[crew.length - 2] * STUFEN[stufe].mal) : zeit;
    beginn(S); return S;
  }
  const beginn = (S) => { const f = S.fig[S.dran]; S.schritte = SCHRITTE + (f.id === 0 ? 1 : 0) + (S.plus.schuhe || 0); S.schub = 1; aufheben(S, S.dran); };

  /* ---------- Was unterwegs passiert ---------- */
  const panne = (S, was, i) => { if (S.polster) { S.polster = 0; log(S, was, { i, weich: true }); } else { S.zeit = Math.max(0, S.zeit - 1); log(S, was, { i }); } };
  function abgeben(S, i) { const f = S.fig[i]; if (f.p !== torfeld(S) || !hat(S, f.p, 2)) return; while (f.last.length) raus(S, f.last.pop(), i); }
  function raus(S, id, i) {
    const d = ding(S, id); d.p = -1; S.geholt.push(id); if (S.plus.trinkgeld && d.art !== 'souvenir') S.zeit++;
    log(S, 'raus', { id, i }); if (S.geholt.filter((x) => ding(S, x).art !== 'souvenir').length >= S.soll && !S.ende) { S.ende = 'sieg'; }
  }
  function nehmen(S, i, d) { d.p = -1; S.fig[i].last.push(d.id); log(S, 'nimm', { i, id: d.id }); if (d.art === 'goetze' && !S.wach) { S.wach = 1; log(S, 'wach', { i }); } }
  function aufheben(S, i) {
    const f = S.fig[i], a = S.affe; if (a && a.p === f.p && !a.ruh) { a.ruh = RUHE; if (a.last !== null) { ding(S, a.last).p = f.p; a.last = null; } log(S, 'kitzel', { i }); }
    /* Schätze vor Mitbringseln */
    for (const d of S.dinge.filter((x) => x.p === f.p).sort((x, y) => (x.art === 'souvenir') - (y.art === 'souvenir'))) if (platz(S, f) > 0) nehmen(S, i, d);
    abgeben(S, i);
  }

  /* ---------- Die Züge ---------- */
  /** Felder, auf die f von p aus in einem Schritt kommt */
  function nachbarn(S, f, p) {
    const q = []; for (let r = 0; r < 4; r++) { const x = f.z === 'platt' ? nach(p, r) : offen(S, p, r); if (x >= 0) q.push(x); } const g = zwilling(S, p); if (g >= 0) q.push(g);
    return q.filter((x) => !kugelAuf(S, x) && (f.z === 'ballon' || S.platten[x].art !== 'loch'));
  }
  /** Wohin die Figur am Zug noch kommt: { feld: [weg] }. Kröten halten auf. */
  function wege(S) {
    const f = S.fig[S.dran], w = {}, weit = Math.floor(S.schritte / preis(S, f)); let rand = [[f.p]]; if (S.ende) return w; const seh = new Set([f.p]);
    for (let n = 0; n < weit; n++) { const neu = []; for (const a of rand) { const p = a[a.length - 1]; if (n && S.platten[p].art === 'kroete' && f.z !== 'ballon') continue; for (const q of nachbarn(S, f, p)) if (!seh.has(q)) { seh.add(q); const b = [...a, q]; w[q] = b.slice(1); neu.push(b); } } rand = neu; }
    return w;
  }
  function geh(S, weg) {
    const f = S.fig[S.dran];
    for (const q of weg) {
      if (S.ende || S.schritte < preis(S, f) || !nachbarn(S, f, f.p).includes(q)) break;
      S.schritte -= preis(S, f); const rutsch = zwilling(S, f.p) === q; f.p = q; log(S, 'schritt', { i: S.dran, rutsch }); aufheben(S, S.dran);
      if (S.platten[q].art === 'kroete' && f.z !== 'ballon' && !S.ende) { f.z = 'ballon'; f.zr = 1; panne(S, 'ballon', S.dran); }
    }
  }
  /** Was ein Schieben gerade kostet, oder -1 */
  const schubPreis = (S) => (S.ende ? -1 : S.schub ? 0 : (S.fig[S.dran].id === 1 || S.plus.oel) && !S.zweit && S.schritte >= 2 ? 2 : -1);
  const linie = (achse, k) => [...Array(achse ? H : B).keys()].map((i) => (achse ? i * B + k : k * B + i));
  /** achse 0: Reihe k nach rechts (d=1) oder links (-1); achse 1: Spalte k nach unten oder oben */
  function schieb(S, achse, k, d) {
    const c = schubPreis(S); if (c < 0) return false; if (c) { S.schritte -= c; S.zweit = 1; } else S.schub = 0;
    const L = linie(achse, k), n = L.length, alt = L.map((p) => S.platten[p]), neuP = {}; L.forEach((p, i) => { const q = L[(i + d + n) % n]; S.platten[q] = alt[i]; neuP[p] = q; });
    const z = (o) => { if (o.p in neuP) o.p = neuP[o.p]; }; S.fig.forEach(z); S.dinge.forEach(z); S.kugeln.forEach(z); if (S.affe) z(S.affe);
    log(S, 'schieb', { achse, k, d }); abgeben(S, S.dran); return true;
  }
  /** An wen die Figur am Zug werfen kann; -1 ist der Bus */
  function wurfziele(S) {
    const f = S.fig[S.dran], z = []; if (S.ende || !f.last.length || S.schritte < 1) return z; const drueber = f.id === 2, felder = new Set([f.p]); let bus = false;
    for (let r = 0; r < 4; r++) { let p = f.p; for (;;) { if (r === 2 && p === torfeld(S) && (drueber || hat(S, p, 2))) bus = true; const q = drueber ? nach(p, r) : offen(S, p, r); if (q < 0 || kugelAuf(S, q)) break; felder.add(q); p = q; } }
    if (bus) z.push(-1); S.fig.forEach((g, i) => { if (i !== S.dran && felder.has(g.p) && platz(S, g) > 0) z.push(i); }); return z;
  }
  function wirf(S, i) {
    if (!wurfziele(S).includes(i)) return; const f = S.fig[S.dran], id = f.last.pop(); S.schritte--;
    if (i < 0) { log(S, 'wurf', { id, i }); raus(S, id, S.dran); return; } S.fig[i].last.push(id); log(S, 'wurf', { id, i }); abgeben(S, i);
  }
  /** Was Kevin mit dem Selfiestick erreicht */
  function angelbar(S) {
    const f = S.fig[S.dran]; if (S.ende || f.id !== 5 || S.schritte < 1 || platz(S, f) < 1) return []; const nb = [0, 1, 2, 3].map((r) => nach(f.p, r));
    return S.dinge.filter((d) => (d.p >= 0 && nb.includes(d.p)) || (S.affe && S.affe.last === d.id && nb.includes(S.affe.p))).map((d) => d.id);
  }
  function angel(S, id) { if (!angelbar(S).includes(id)) return; S.schritte--; if (S.affe && S.affe.last === id) { S.affe.last = null; S.affe.ruh = RUHE; } nehmen(S, S.dran, ding(S, id)); abgeben(S, S.dran); }

  /* ---------- Nach jedem Zug ---------- */
  const reserviert = (S, p) => S.fig.some((f) => f.id === 3 && f.p === p);
  /** Geradeaus, sonst rechts, sonst links, sonst zurück */
  function rollt(S, k) { for (const r of [k.r, (k.r + 1) % 4, (k.r + 3) % 4, (k.r + 2) % 4]) { const q = offen(S, k.p, r); if (q >= 0 && !reserviert(S, q) && !S.kugeln.some((x) => x !== k && x.p === q)) return { p: q, r }; } return null; }
  function ueberroll(S, p) {
    S.fig.forEach((f, i) => { if (f.p !== p || f.z || f.id === 3) return; for (const id of f.last) ding(S, id).p = p; f.last = []; f.z = 'platt'; f.zr = 0; panne(S, 'platt', i); });
    const a = S.affe; if (a && a.p === p) { if (a.last !== null) { ding(S, a.last).p = p; a.last = null; } a.ruh = RUHE; log(S, 'affeplatt', {}); }
  }
  const tempo = (S) => KUGEL + S.wach;
  function kugelzug(S) {
    for (const k of S.kugeln.slice()) for (let n = 0; n < tempo(S); n++) {
      const z = rollt(S, k); if (!z) break; k.p = z.p; k.r = z.r; log(S, 'roll', { k: k.id }); ueberroll(S, k.p);
      if (S.platten[k.p].art === 'loch') { S.platten[k.p].art = null; S.platten[k.p].voll = 1; S.kugeln.splice(S.kugeln.indexOf(k), 1); S.warten = NACHSCHUB; log(S, 'versenkt', { p: k.p }); break; }
    }
    if (S.kugeln.length < S.sollKugeln && S.warten > 0 && --S.warten === 0) {
      if (kugelAuf(S, S.maul) || S.platten[S.maul].art === 'loch' || reserviert(S, S.maul)) S.warten = 1;
      else { S.kugeln.push({ id: S.naechste++, p: S.maul, r: 2 }); if (S.kugeln.length < S.sollKugeln) S.warten = NACHSCHUB; log(S, 'spuck', {}); ueberroll(S, S.maul); }
    }
  }
  /** Der Weg des Affen zum nächsten Schatz, bis zu zwei Felder */
  function affenweg(S) {
    const a = S.affe; if (!a || a.ruh) return [];
    if (a.last !== null) { const naeh = (p) => Math.min(...S.fig.map((f) => Math.abs((f.p % B) - (p % B)) + Math.abs(Math.floor(f.p / B) - Math.floor(p / B)))); let best = a.p; for (let r = 0; r < 4; r++) { const q = offen(S, a.p, r); if (q >= 0 && !kugelAuf(S, q) && naeh(q) > naeh(best)) best = q; } return best === a.p ? [] : [best]; }
    const ziel = (p) => S.dinge.some((d) => d.p === p && d.art !== 'goetze') || S.fig.some((f) => f.p === p && f.z !== 'ballon' && f.last.some((id) => ding(S, id).art !== 'goetze'));
    if (ziel(a.p)) return [a.p]; const seh = new Set([a.p]); let rand = [[a.p]];
    while (rand.length) { const neu = []; for (const w of rand) for (let r = 0; r < 4; r++) { const q = offen(S, w[w.length - 1], r); if (q < 0 || seh.has(q) || kugelAuf(S, q)) continue; seh.add(q); const v = [...w, q]; if (ziel(q)) return v.slice(1, 3); neu.push(v); } rand = neu; }
    return [];
  }
  function affenzug(S) {
    const a = S.affe; if (!a) return; if (a.ruh) { a.ruh--; return; }
    for (const p of affenweg(S)) { a.p = p; log(S, 'affe', {}); }
    if (a.last !== null) return; let d = S.dinge.find((x) => x.p === a.p && x.art !== 'goetze');
    if (!d) for (const f of S.fig) if (f.p === a.p && f.z !== 'ballon') { const id = f.last.find((x) => ding(S, x).art !== 'goetze'); if (id !== undefined) { f.last.splice(f.last.indexOf(id), 1); d = ding(S, id); break; } }
    if (d) { d.p = -1; a.last = d.id; log(S, 'geklaut', { id: d.id }); }
  }
  function broeckeln(S) {
    if (!S.riss) return; const p = S.platten.findIndex((t) => t.riss), belegt = (q) => S.fig.some((f) => f.p === q) || S.dinge.some((d) => d.p === q) || kugelAuf(S, q) || (S.affe && S.affe.p === q);
    if (p >= 0) { if (S.riss > 1) S.riss--; else if (!belegt(p)) { S.platten[p].riss = 0; S.platten[p].art = 'loch'; S.riss = BROECKEL; log(S, 'einsturz', { p }); } return; }
    if (S.platten.filter((t) => t.art === 'loch').length >= MAX_LOECHER) return; const a = S.platten.map((t, q) => q).filter((q) => !S.platten[q].art && !belegt(q)); if (!a.length) return;
    S.platten[a[Math.floor(wuerfel(S) * a.length)]].riss = 1; log(S, 'knacks', {});
  }
  function ende(S) {
    if (S.ende) return; const i = S.dran, f = S.fig[i];
    if (f.z) { if (f.zr > 0) f.zr--; else {
      const war = f.z, t = S.platten[f.p]; f.z = null; if (war === 'ballon' && t.art === 'loch') panne(S, 'plumps', i); else log(S, 'normal', { i, war });
      if (t.art === 'zu') { t.art = null; t.o = 15; log(S, 'spreng', { i }); } } }
    kugelzug(S); affenzug(S); broeckeln(S); S.zug++; S.zeit--; S.zweit = 0;
    if (S.zeit <= 0) { S.zeit = 0; S.ende = 'aus'; log(S, 'bus', {}); return; }
    S.dran = (S.dran + 1) % S.fig.length; beginn(S); log(S, 'dran', {});
  }
  /** Was nach diesem Zug passieren wird: Wege der Kugeln und des Affen, dazu wer unter die Kugel kommt */
  function vorschau(S) {
    const V = { kugeln: [], platt: [], affe: [], loch: [] }; if (S.ende) return V; const T = klon(S), alt = mit; mit = null; const f = T.fig[T.dran]; if (f.z && f.zr <= 0) f.z = null; if (!f.z && T.platten[f.p].art === 'zu') Object.assign(T.platten[f.p], { art: null, o: 15 });
    for (const k of T.kugeln.slice()) { const w = [k.p]; for (let n = 0; n < tempo(T); n++) { const z = rollt(T, k); if (!z) break; k.p = z.p; k.r = z.r; w.push(k.p); T.fig.forEach((g, i) => { if (g.p === k.p && !g.z && g.id !== 3) { g.z = 'platt'; V.platt.push(i); } }); if (T.platten[k.p].art === 'loch') { V.loch.push(k.p); T.platten[k.p].art = null; T.kugeln.splice(T.kugeln.indexOf(k), 1); break; } } V.kugeln.push(w); }
    if (T.affe && !T.affe.ruh) V.affe = [T.affe.p, ...affenweg(T)]; mit = alt; return V;
  }
  const sterne = (S) => (S.ende !== 'sieg' ? 0 : 1 + (S.zeit >= PUFFER ? 1 : 0) + (S.geholt.some((id) => ding(S, id).art === 'souvenir') ? 1 : 0));

  /* ---------- Rundreise ---------- */
  /** Der n-te Tempel (ab 0) einer Rundreise. bonus: so viele Züge kommen zur Restzeit dazu. */
  function reise(n, same) {
    const r = { same: same + n * 101 }, w = () => wuerfel(r), T = { id: 'reise', name: `Tempel Nummer ${n + 1}`, same: (same % 100000) + n * 37, soll: n < 2 ? 2 : n < 9 ? 3 : 4, kugeln: n < 1 ? 0 : n < 6 ? 1 : 2, souvenir: null, reise: n + 1 };
    const zutaten = [() => { T.loch = 3; }, () => { T.kroete = 3; T.insel = 1; T.loch = 1; }, () => { T.gang = 1; }, () => { if (T.kugeln) T.zu = 1; else T.gang = 1; }, () => { T.affe = 1; }, () => { T.riss = 1; T.kroete = 2; }];
    for (let i = 0; i < Math.min(3, Math.ceil(n / 2)); i++) zutaten.splice(Math.floor(w() * zutaten.length), 1)[0]();
    T.bonus = Math.max(3, n < 2 ? 16 - n : 18 - Math.floor(n * 1.4)); return T;
  }
  /** Züge für diesen Tempel: Anfangs etwas mehr, und zu fünft oder sechst dauert die Übergabe länger */
  const reisezeit = (T, n, stufe) => Math.round((T.bonus + (T.reise === 1 ? 4 : 0) + (n > 4 ? 3 : 0)) * STUFEN[stufe].mal);
  function angebot(plus, same) { const r = { same }, a = Object.keys(PLUS).filter((k) => (plus[k] || 0) < PLUS[k].max), z = []; while (z.length < 3 && a.length) z.push(a.splice(Math.floor(wuerfel(r) * a.length), 1)[0]); return z; }

  const R = { B, H, N, PUFFER, REST, STUFEN, LEUTE, TEMPEL, PLUS, neu, klon, mitschrift, nach, offen, hat, torfeld, platz, ding, schwer, wege, geh, schubPreis, linie, schieb, wurfziele, wirf, angelbar, angel, ende, vorschau, sterne, reise, reisezeit, angebot, tempo, kugelAuf };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
