/* Schicht im Schacht: alle Regeln, ohne Oberfläche. Läuft im Browser (window.Regeln) und in Node (Tests).
   Der Kern: Was im Licht steht, rührt sich nicht. Was im Dunkeln steht, kommt näher.
   Zufall steckt nur im Bau einer Sohle und in der Rast. Während einer Sohle ist alles berechenbar. */
(() => {
  const B = 7, H = 8, F = B * H;                       // Felder: Breite, Höhe, Anzahl
  const RICHT = [[0, -1], [1, 0], [0, 1], [-1, 0]];    // oben, rechts, unten, links
  const zufall = (n) => Math.floor(Math.random() * n), eins = (a) => a[zufall(a.length)];
  const misch = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = zufall(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Stellschrauben ---------- */
  const STUFEN = {
    frueh: { name: 'Frühschicht', text: 'Hart. Einer kommt oft durch, alle selten.', mehr: -0.5, loch: 5, wasser: 6, oel: 8, kanne: 4 },
    nacht: { name: 'Nachtschicht', text: 'Mehr von ihnen, weniger Öl.', mehr: 0.3, loch: 4, wasser: 5, oel: 7, kanne: 4 },
    letzte: { name: 'Letzte Schicht', text: 'Rechnet nicht damit, dass jemand heimkommt.', mehr: 1, loch: 3, wasser: 5, oel: 6, kanne: 3 },
  };
  const SCHRITTE = 3, OEL_MAX = 12, NOTLICHT = 3;
  const figuren = (n) => (n === 1 ? 3 : n === 2 ? 4 : n);     // allein führt man drei, zu zweit je zwei
  const sohlen = (n) => (figuren(n) > 4 ? 3 : 4);
  /* Wie viele Dinger zu Beginn auf der Sohle sind (tiefe 0 = unterste) */
  const menge = (S, tiefe) => Math.max(2, Math.round(1.3 + 0.55 * S.leute.filter((l) => !l.tot).length + 0.9 * tiefe + STUFEN[S.stufe].mehr));

  /* ---------- Wer mitspielt ---------- */
  const LEUTE = [
    { id: 'hauer', name: 'Vinzenz', beruf: 'Hauer', tat: 'Durchschlag', text: 'Schlägt einen Felsblock neben sich weg. Jeder seiner Hiebe zählt doppelt.' },
    { id: 'lampen', name: 'Ignaz', beruf: 'Lampenwart', tat: 'Rundlicht', text: 'Seine Lampe leuchtet diese Runde in alle vier Richtungen.' },
    { id: 'sani', name: 'Burgi', beruf: 'Sanitäterin', tat: 'Verbinden', text: 'Verbindet sich selbst oder wen neben sich.' },
    { id: 'spreng', name: 'Resi', beruf: 'Schießmeisterin', tat: 'Sprengen', text: 'Wirft eine Stange Dynamit, bis zu zwei Felder weit.' },
    { id: 'bub', name: 'Poldi', beruf: 'Lehrbub', tat: 'Rennen', text: 'Geht in diesem Zug drei Schritte mehr.' },
    { id: 'ruf', name: 'Leni', beruf: 'Fördermaid', tat: 'Herrufen', text: 'Schreit. Diese Runde wollen alle zu ihr, außer Blinde und Motten.' },
  ];

  /* ---------- Was da unten wohnt ---------- */
  const DINGER = {
    bleich: { name: 'Bleicher', v: 2, zaeh: 2, text: 'Kommt im Dunkeln zwei Schritte näher. Ein Biss zählt als Schritt. Im Licht erstarrt er.' },
    hetz: { name: 'Hetzer', v: 4, zaeh: 1, text: 'Wie ein Bleicher, aber vier Schritte weit. Im Licht erstarrt auch er.' },
    blind: { name: 'Blinder', v: 3, zaeh: 2, text: 'Licht ist ihm egal. Er geht drei Schritte auf den Lautesten zu. Laut ist, wer in der Runde mehr als einen Schritt geht.' },
    motte: { name: 'Ölmotte', v: 3, zaeh: 1, text: 'Will ins Licht. Sie säuft der nächsten brennenden Lampe das ganze Öl aus und platzt. Lampe aus, und sie bleibt sitzen.' },
    alter: { name: 'Alter', v: 2, zaeh: 4, text: 'Eine Lampe hält ihn nicht. Er erstarrt erst, wenn zwei auf ihn leuchten. Sein Biss tötet sofort.' },
  };
  const DINGE = {
    fackel: { name: 'Fackel', text: 'Bis zu drei Felder geradeaus werfen. Erhellt zwei Runden lang alles rundherum und zählt wie zwei Lampen.' },
    dynamit: { name: 'Dynamit', text: 'Bis zu zwei Felder geradeaus werfen. Knallt vor dem Dunkel: Dort und auf den vier Feldern daneben stirbt jedes Ding, Fels und Löcher brechen zusammen, Leute werden verletzt.' },
    verband: { name: 'Verband', text: 'Heilt dich oder wen neben dir.' },
  };

  /* ---------- Gelände ---------- */
  const xy = (p) => [p % B, Math.floor(p / B)];
  const NACHBAR = Array.from({ length: F }, (_, p) => { const [x, y] = xy(p); return RICHT.map(([a, b]) => (x + a < 0 || x + a >= B || y + b < 0 || y + b >= H ? -1 : p + a + b * B)); });
  const RUND = Array.from({ length: F }, (_, p) => { const [x, y] = xy(p), a = []; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (x + u >= 0 && x + u < B && y + v >= 0 && y + v < H) a.push(p + u + v * B); return a; });
  function weit(fels, von, zu = []) {
    const d = Array(F).fill(-1), q = [von]; d[von] = 0;
    for (let i = 0; i < q.length; i++) for (const n of NACHBAR[q[i]]) if (n >= 0 && !fels[n] && d[n] < 0 && !zu.includes(n)) { d[n] = d[q[i]] + 1; q.push(n); }
    return d;
  }
  /* Würfelt Stollen, bis sie taugen: verbunden, eng, mit Umwegen, Ausgang weit weg. */
  function stollen() {
    for (let v = 0; ; v++) {
      const fels = Array(F).fill(false);
      for (const p of misch([...Array(F).keys()])) {
        if (fels.filter(Boolean).length >= 19) break;
        fels[p] = true;
        const offen = fels.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0), d = weit(fels, offen[0]);
        const sack = NACHBAR[p].some((n) => n >= 0 && !fels[n] && NACHBAR[n].filter((m) => m >= 0 && !fels[m]).length < 2);
        if (offen.some((i) => d[i] < 0) || (sack && Math.random() < 0.8)) fels[p] = false;
      }
      let plaetze = 0; for (let y = 0; y < H - 1; y++) for (let x = 0; x < B - 1; x++) { const p = x + y * B; if (!fels[p] && !fels[p + 1] && !fels[p + B] && !fels[p + B + 1]) plaetze++; }
      const oben = [...Array(B).keys()].filter((p) => !fels[p]), unten = [...Array(B).keys()].map((x) => x + (H - 1) * B).filter((p) => !fels[p]);
      if (!oben.length || !unten.length || (plaetze > 6 && v < 200)) continue;
      const start = eins(unten), d = weit(fels, start), ziel = oben.filter((p) => d[p] >= 8 && d[p] <= 11);
      if (ziel.length) return { fels, start, ziel: eins(ziel) };
    }
  }

  /* ---------- Eine Schicht beginnen ---------- */
  function neu(menschen, ids, o = {}) {
    const stufe = o.stufe || 'frueh', S = { v: 1, stufe, menschen, sohle: 0, von: sohlen(menschen), runde: 1, dran: 0, ende: null, tote: [], rast: misch(RAST.map((r) => r.id)), extra: {} };
    S.leute = ids.slice(0, figuren(menschen)).map((id, i) => ({ sitz: i % menschen, id, name: (o.namen && o.namen[id]) || LEUTE[id].name, oel: STUFEN[stufe].oel, hp: 2, item: null, tot: false, raus: false }));
    sohle(S); return S;
  }
  /* Das Grundwasser steigt: ab Runde `wasser` läuft am Ende jeder Runde eine Reihe voll. flut = oberste volle Reihe. */
  const nass = (S, p) => p >= S.flut * B, bald = (S) => (S.runde >= STUFEN[S.stufe].wasser ? S.flut - 1 : -1);
  const lebt = (l) => !l.tot, da = (l) => !l.tot && !l.raus;
  function sohle(S) {
    const { fels, start, ziel } = stollen(), T = STUFEN[S.stufe], N = S.leute.filter(lebt).length, x = S.extra || {}, letzte = S.sohle === S.von - 1;
    Object.assign(S, { fels, runde: 1, dran: 0, lichter: [], leichen: [], bomben: [], flut: H, kisten: {}, loecher: [], dinger: [], lock: -1, nr: 0, extra: {}, starr: x.starr || 0 });
    const d = weit(fels, start, [ziel]), nah = [...Array(F).keys()].filter((p) => d[p] >= 0).sort((a, b) => d[a] - d[b]);
    let k = 0;
    for (const l of S.leute) { Object.assign(l, { raus: false, dir: 0, an: true, tat: true, rund: false, laut: 0, matt: x.matt || 0, hand: false }); if (lebt(l)) { l.p = nah[k++]; l.oel = Math.max(l.oel, NOTLICHT); } else l.p = -1; l.rest = weitKann(l); }
    if (x.matt1 !== undefined) { S.leute[x.matt1].matt = 99; S.leute[x.matt1].rest = weitKann(S.leute[x.matt1]); }
    /* Ausgang: Leiter, Korb (kommt später) oder Schutt */
    const art = letzte ? 'mauer' : S.sohle === 0 ? 'leiter' : eins(['leiter', 'korb', 'schutt']);
    S.start = start; S.ziel = { p: ziel, art, ab: art === 'korb' ? 6 : 0, schutt: art === 'mauer' ? Math.max(2, 2 + N - (x.mauer || 0)) : art === 'schutt' ? 1 + Math.ceil(N / 2) : 0 };
    /* Löcher: dort, wo sie keinen Weg versperren */
    const zuweg = (p) => { const e = weit(fels, start, [p]); return nah.every((q) => q === p || e[q] >= 0) && e[ziel] >= 0; };
    const lochPlatz = misch(nah.filter((p) => d[p] >= 6 && p !== ziel && !NACHBAR[ziel].includes(p) && zuweg(p)));
    const loch = Math.min(lochPlatz.length, S.sohle === 0 ? (S.stufe === 'frueh' ? 0 : 1) : letzte && N > 3 ? 2 : 1);
    const lager = lochPlatz.slice(0, loch).filter((p, i, a) => i === 0 || (weit(fels, start, [a[0], p])[ziel] >= 0));
    S.loecher = lager.map((p, i) => ({ p, in: T.loch - 1 + i * 2 }));
    /* Dinger: je höher, desto mehr Sorten */
    const topf = [['bleich'], ['bleich', 'bleich', 'hetz', 'blind'], ['bleich', 'hetz', 'blind', 'motte'], ['bleich', 'hetz', 'blind', 'motte', 'alter']][Math.min(3, Math.round(S.sohle * 4 / (S.von - 1 || 1)))] || ['bleich'];
    S.topf = topf; const n = Math.max(1, menge(S, S.sohle) + (x.dinger || 0)), besetzt = () => S.dinger.map((q) => q.p).concat(lager, ziel);
    const heim = S.tote.filter((t) => !t.heim).map((t) => t.name);
    for (let i = 0; i < n; i++) {
      const frei = (ab) => nah.filter((p) => d[p] >= ab && !besetzt().includes(p) && !NACHBAR[p].some((q) => besetzt().includes(q) && q !== ziel));
      let l = frei(6); if (!l.length) l = nah.filter((p) => d[p] >= 5 && !besetzt().includes(p)); if (!l.length) break;
      let a = i < 1 ? 'bleich' : eins(topf); if (S.dinger.filter((q) => q.art === a).length >= (a === 'alter' ? 1 : a === 'bleich' ? 9 : 2)) a = 'bleich';
      S.dinger.push({ nr: S.nr++, art: a, p: eins(l), brems: 0, name: a === 'bleich' ? heim.shift() : undefined });
    }
    /* Was herumliegt: Öl auf Umwegen, dazu Fackeln, Dynamit, Verband */
    const gut = misch(nah.filter((p) => d[p] >= 3 && !besetzt().includes(p))), leg = (a) => { if (gut.length) S.kisten[gut.pop()] = a; };
    for (let i = 0; i < Math.ceil(N * 0.6); i++) leg('oel');
    for (let i = 0; i < Math.ceil(N / 3); i++) leg(eins(['fackel', 'fackel', 'dynamit', 'verband']));
    while (S.dran < S.leute.length - 1 && !kannZiehen(S, S.dran)) S.dran++;
  }
  function weitKann(l) { return l.matt > 0 ? 1 : l.hp < 2 ? SCHRITTE - 1 : SCHRITTE; }
  /* Tote ziehen auch: Sie halten ein Ding auf. Wer oben ist, wartet. */
  const kannZiehen = (S, i) => da(S.leute[i]) || (S.leute[i].tot && S.dinger.length > 0);

  /* ---------- Licht ---------- */
  function strahl(S, p, r, L, belegt) { for (let q = NACHBAR[p][r]; q >= 0 && !S.fels[q]; q = NACHBAR[q][r]) { L[q]++; if (belegt[q]) break; } }
  function licht(S) {
    const L = new Uint8Array(F), b = new Uint8Array(F);
    for (const l of S.leute) if (da(l)) b[l.p] = 1; for (const d of S.dinger) b[d.p] = 1;
    for (const l of S.leute) if (da(l) && l.an && l.oel > 0) { if (l.rund) for (let r = 0; r < 4; r++) strahl(S, l.p, r, L, b); else strahl(S, l.p, l.dir, L, b); }
    for (const l of S.lichter) if (l.fackel) { for (const q of RUND[l.p]) if (!S.fels[q]) L[q] += 2; } else strahl(S, l.p, l.dir, L, b);
    return L;
  }
  const starr = (d, L) => (d.art === 'alter' ? L[d.p] >= 2 : d.art === 'bleich' || d.art === 'hetz' ? L[d.p] >= 1 : false);

  /* ---------- Züge der Leute ---------- */
  const offen = (S) => S.ziel.schutt <= 0 && S.runde > S.ziel.ab;
  /* Alle erreichbaren Felder mit Schrittzahl */
  function wege(S, i) {
    const l = S.leute[i], d = new Int8Array(F).fill(-1), q = [l.p], zu = new Uint8Array(F), stop = new Uint8Array(F); d[l.p] = 0;
    for (const x of S.dinger) zu[x.p] = 1; for (const x of S.loecher) zu[x.p] = 1; zu.fill(1, S.flut * B); if (!offen(S)) zu[S.ziel.p] = 1;
    S.leute.forEach((m, k) => { if (k !== i && da(m)) stop[m.p] = 1; });
    for (let k = 0; k < q.length; k++) { if (d[q[k]] >= l.rest || (q[k] === S.ziel.p && k)) continue; for (const n of NACHBAR[q[k]]) if (n >= 0 && !S.fels[n] && !zu[n] && d[n] < 0) { d[n] = d[q[k]] + 1; q.push(n); } }
    for (let p = 0; p < F; p++) if (stop[p]) d[p] = -1; return d;
  }
  function geh(S, p) {
    const l = S.leute[S.dran], d = wege(S, S.dran)[p]; if (!(d > 0)) return null;
    l.p = p; l.rest -= d; l.laut += d; const ev = [{ t: 'geh', i: S.dran, p }];
    if (p === S.ziel.p) { l.raus = true; ev.push({ t: 'raus', i: S.dran }); return ev; }
    const k = S.kisten[p];
    if (k === 'oel') { l.oel = Math.min(OEL_MAX, l.oel + STUFEN[S.stufe].kanne); l.an = true; delete S.kisten[p]; ev.push({ t: 'nimm', i: S.dran, was: k }); }
    else if (k && !l.item) { l.item = k; delete S.kisten[p]; ev.push({ t: 'nimm', i: S.dran, was: k }); }
    return ev;
  }
  function leuchte(S, r) { const l = S.leute[S.dran]; if (r < 0) l.an = false; else { l.dir = r; l.an = l.oel > 0; } }
  /* Mögliche Handgriffe des Spielers, der dran ist: { art, ziele } ; ziele null = kein Ziel nötig */
  const wurf = (S, p, n) => { const a = [p]; for (let r = 0; r < 4; r++) { let q = p; for (let k = 0; k < n; k++) { q = NACHBAR[q][r]; if (q < 0 || S.fels[q]) break; a.push(q); } } return a; };
  const wund = (S, l) => S.leute.map((m, i) => i).filter((i) => { const m = S.leute[i]; return da(m) && m.hp < 2 && (m === l || NACHBAR[l.p].includes(m.p)); }).map((i) => S.leute[i].p);
  function griffe(S) {
    const l = S.leute[S.dran], a = []; if (!da(l) || l.hand) return a;
    if (S.ziel.schutt > 0 && NACHBAR[l.p].includes(S.ziel.p)) a.push({ art: 'hacken', ziele: null });
    const nah = S.dinger.filter((d) => NACHBAR[l.p].includes(d.p)).map((d) => d.p); if (nah.length) a.push({ art: 'hieb', ziele: nah });
    if (l.tat) {
      const id = LEUTE[l.id].id;
      if (id === 'hauer') { const z = NACHBAR[l.p].filter((q) => q >= 0 && S.fels[q]); if (z.length) a.push({ art: 'tat', ziele: z }); }
      else if (id === 'sani') { const z = wund(S, l); if (z.length) a.push({ art: 'tat', ziele: z }); }
      else if (id === 'spreng') a.push({ art: 'tat', ziele: wurf(S, l.p, 2) });
      else if (id !== 'lampen' || l.oel > 0) a.push({ art: 'tat', ziele: null });
    }
    if (l.item === 'fackel') a.push({ art: 'fackel', ziele: wurf(S, l.p, 3) });
    if (l.item === 'dynamit') a.push({ art: 'dynamit', ziele: wurf(S, l.p, 2) });
    if (l.item === 'verband') { const z = wund(S, l); if (z.length) a.push({ art: 'verband', ziele: z }); }
    const boden = S.lichter.find((x) => !x.fackel && x.p === l.p);
    if (boden) a.push({ art: 'aufheben', ziele: null }); else if (l.oel > 0) a.push({ art: 'abstellen', ziele: null });
    return a;
  }
  function griff(S, art, z) {
    const l = S.leute[S.dran], g = griffe(S).find((x) => x.art === art); if (!g || (g.ziele && !g.ziele.includes(z))) return null;
    const id = LEUTE[l.id].id, i = S.dran, ev = [{ t: 'griff', art, i, p: g.ziele ? z : l.p, id }]; l.hand = true;
    const heil = () => { S.leute.find((m) => da(m) && m.p === z).hp = 2; };
    if (art === 'hacken') S.ziel.schutt = Math.max(0, S.ziel.schutt - (id === 'hauer' ? 2 : 1));
    else if (art === 'hieb') { const d = S.dinger.find((x) => x.p === z); d.hiebe = (d.hiebe || 0) + (id === 'hauer' ? 2 : 1); if (d.hiebe >= DINGER[d.art].zaeh) { S.dinger = S.dinger.filter((x) => x !== d); ev.push({ t: 'weg', nr: d.nr, p: z }); } }
    else if (art === 'fackel') { S.lichter.push({ fackel: true, p: z, oel: 2 }); l.item = null; }
    else if (art === 'dynamit') { S.bomben.push(z); l.item = null; }
    else if (art === 'verband') { heil(); l.item = null; }
    else if (art === 'abstellen') { S.lichter.push({ p: l.p, dir: l.dir, oel: l.oel }); l.oel = 0; l.an = false; }
    else if (art === 'aufheben') { const k = S.lichter.findIndex((x) => !x.fackel && x.p === l.p); l.oel = Math.min(OEL_MAX, l.oel + S.lichter[k].oel); l.an = true; S.lichter.splice(k, 1); }
    else { l.tat = false; if (id === 'hauer') S.fels[z] = false; else if (id === 'sani') heil(); else if (id === 'spreng') S.bomben.push(z); else if (id === 'lampen') { l.rund = true; l.an = true; } else if (id === 'bub') l.rest += 3; else S.lock = i; }
    return ev;
  }
  /* Ein Toter hält ein Ding auf: einen Schritt weniger */
  function halte(S, nr) { const d = S.dinger.find((x) => x.nr === nr); if (d) d.brems++; return [{ t: 'halte', i: S.dran, nr }]; }

  /* Zug beenden. War es der letzte der Runde, kommt das Dunkel. */
  function fertig(S) {
    do S.dran++; while (S.dran < S.leute.length && !kannZiehen(S, S.dran));
    if (S.leute.every((l) => !da(l))) return schluss(S);
    if (S.dran < S.leute.length) return [];
    const ev = dunkel(S); if (S.leute.every((l) => !da(l))) return ev.concat(schluss(S));
    S.dran = 0; while (!kannZiehen(S, S.dran)) S.dran++; return ev;
  }
  function schluss(S) {
    if (!S.leute.some(lebt)) S.ende = 'tot'; else if (S.sohle === S.von - 1) S.ende = 'oben'; else S.ende = 'sohle';
    return [{ t: 'ende', ende: S.ende }];
  }

  /* ---------- Das Dunkel ---------- */
  /* Weg eines Dings zum Ziel: nächster Schritt und Entfernung. ziele: Feld -> true */
  function spuer(S, d, ziele, durch) {
    const w = new Int8Array(F).fill(-1), her = new Int8Array(F).fill(-1), q = [d.p], b = new Uint8Array(F); w[d.p] = 0; b[S.ziel.p] = 1;
    if (!durch) for (const x of S.dinger) b[x.p] = 1; for (const l of S.leute) if (da(l)) b[l.p] = 1;
    for (let k = 0; k < q.length; k++) for (const n of NACHBAR[q[k]]) {
      if (n < 0 || S.fels[n] || w[n] >= 0) continue; w[n] = w[q[k]] + 1; her[n] = q[k];
      if (ziele[n]) { let s = n; while (her[s] !== d.p) s = her[s]; return { ziel: n, schritt: s, weit: w[n] }; }
      if (!b[n]) q.push(n);
    }
    return null;
  }
  function wohin(S, d) {
    const z = new Uint8Array(F); let n = 0; const setz = (p) => { if (p !== d.p) { z[p] = 1; n++; } };
    if (d.art === 'motte') { for (const l of S.leute) if (da(l) && l.an && l.oel > 0) setz(l.p); for (const l of S.lichter) setz(l.p); }
    else if (d.art === 'blind') { const m = Math.max(0, ...S.leute.filter(da).map((l) => l.laut)); if (m > 1) for (const l of S.leute) if (da(l) && l.laut === m) setz(l.p); }
    else if (S.lock >= 0 && da(S.leute[S.lock])) setz(S.leute[S.lock].p); else for (const l of S.leute) if (da(l)) setz(l.p);
    return n ? spuer(S, d, z, false) || spuer(S, d, z, true) : null;
  }
  function beisse(S, d, p, ev) {
    const i = S.leute.findIndex((l) => da(l) && l.p === p), l = S.leute[i]; l.hp -= d === 'bombe' ? 1 : d.art === 'alter' ? 2 : 1;
    const art = d === 'bombe' ? 'dynamit' : d.art; ev.push({ t: d === 'bombe' ? 'splitter' : 'biss', i, p, nr: d.nr, tot: l.hp <= 0 }); if (l.hp > 0) return;
    l.hp = 0; l.tot = true; l.an = false; S.tote.push({ name: l.name, sohle: S.von - S.sohle, art, von: d.name }); S.leichen.push({ p, name: l.name, in: 2 });
    if (l.oel > 0) { S.lichter.push({ p, dir: l.dir, oel: l.oel }); l.oel = 0; } if (l.item) { if (!S.kisten[p]) S.kisten[p] = l.item; l.item = null; }
  }
  function dunkel(S) {
    const ev = [{ t: 'dunkel' }];
    for (const p of S.bomben) {
      const wo = [p, ...NACHBAR[p].filter((q) => q >= 0)]; ev.push({ t: 'knall', p, wo });
      for (const q of wo) { if (q !== S.ziel.p) S.fels[q] = false; else if (S.ziel.schutt) S.ziel.schutt = Math.max(0, S.ziel.schutt - 2); }
      S.loecher = S.loecher.filter((x) => !wo.includes(x.p)); S.dinger = S.dinger.filter((d) => { if (!wo.includes(d.p)) return true; ev.push({ t: 'weg', nr: d.nr }); return false; });
      S.leichen = S.leichen.filter((x) => !wo.includes(x.p)); S.lichter = S.lichter.filter((x) => x.fackel || !wo.includes(x.p));
      for (const l of S.leute) if (da(l) && wo.includes(l.p)) beisse(S, 'bombe', l.p, ev);
    }
    S.bomben = [];
    if (S.starr > 0) { S.starr--; ev.push({ t: 'starr' }); }
    else {
      const folge = S.dinger.map((d) => { const w = wohin(S, d); return { d, w: w ? w.weit : 99 }; }).sort((a, b) => a.w - b.w || a.d.nr - b.d.nr);
      for (const { d } of folge) {
        for (let k = Math.max(0, DINGER[d.art].v - d.brems); k > 0; k--) {
          if (starr(d, licht(S))) { ev.push({ t: 'starr1', nr: d.nr }); break; }
          if (d.art === 'motte') { const f = S.lichter.find((x) => x.p === d.p); if (f) { trink(S, d, f, ev); break; } }
          const w = wohin(S, d); if (!w) break;
          if (d.art === 'motte') {
            if (w.weit === 1) { const l = S.leute.find((m) => da(m) && m.p === w.ziel); trink(S, d, l || S.lichter.find((x) => x.p === w.ziel), ev); break; }
          } else if (w.weit === 1) { beisse(S, d, w.ziel, ev); break; }
          if (S.dinger.some((x) => x.p === w.schritt)) break;
          d.p = w.schritt; ev.push({ t: 'kriech', nr: d.nr, p: d.p });
        }
      }
    }
    for (const l of S.leute) if (da(l) && l.an && l.oel > 0 && --l.oel === 0) { l.an = false; ev.push({ t: 'aus', p: l.p, i: S.leute.indexOf(l) }); }
    for (const l of S.lichter) l.oel--; S.lichter = S.lichter.filter((l) => l.oel > 0);
    const L = licht(S), voll = (p) => S.dinger.some((d) => d.p === p) || S.leute.some((l) => da(l) && l.p === p);
    for (const c of S.leichen) if (--c.in <= 0 && !voll(c.p)) { c.auf = true; const d = { nr: S.nr++, art: 'bleich', p: c.p, brems: 0, name: c.name }; S.dinger.push(d); ev.push({ t: 'aufstehen', nr: d.nr, p: d.p, name: c.name }); }
    S.leichen = S.leichen.filter((c) => !c.auf);
    for (const o of S.loecher) if (--o.in <= 0) {
      if (L[o.p] || voll(o.p)) { o.in = 1; ev.push({ t: 'zu', p: o.p }); continue; }
      o.in = STUFEN[S.stufe].loch; const a = S.topf.filter((x) => x !== 'alter'), d = { nr: S.nr, art: a[S.nr % a.length], p: o.p, brems: 0 }; S.nr++; S.dinger.push(d); ev.push({ t: 'schluepf', nr: d.nr, p: d.p });
    }
    if (bald(S) >= 0) {
      S.flut--; ev.push({ t: 'flut', y: S.flut });
      S.leute.forEach((l, i) => { if (!da(l) || !nass(S, l.p)) return; ev.push({ t: 'ertrunken', i, p: l.p }); l.hp = 0; l.tot = true; l.an = false; l.oel = 0; S.tote.push({ name: l.name, sohle: S.von - S.sohle, art: 'wasser' }); });
      S.lichter = S.lichter.filter((l) => !nass(S, l.p)); S.loecher = S.loecher.filter((l) => !nass(S, l.p)); for (const p of Object.keys(S.kisten)) if (nass(S, +p)) delete S.kisten[p];
      S.dinger = S.dinger.filter((d) => { if (!nass(S, d.p)) return true; ev.push({ t: 'weg', nr: d.nr, wasser: true }); return false; }); S.leichen = S.leichen.filter((c) => !nass(S, c.p));
    }
    for (const d of S.dinger) d.brems = 0; S.lock = -1; S.runde++;
    for (const l of S.leute) { if (l.matt > 0) l.matt--; l.laut = 0; l.rund = false; l.hand = false; l.rest = weitKann(l); if (l.oel <= 0) l.an = false; }
    if (S.ziel.ab && S.runde === S.ziel.ab + 1) ev.push({ t: 'korb' });
    return ev;
  }
  function trink(S, d, l, ev) { ev.push({ t: 'sauf', nr: d.nr, p: l.p, fackel: !!l.fackel }); if (!l.fackel) { if (S.lichter.includes(l)) S.lichter.splice(S.lichter.indexOf(l), 1); else { l.oel = 0; l.an = false; } } S.dinger = S.dinger.filter((x) => x !== d); }

  const kopie = (S) => ({ ...S, leute: S.leute.map((l) => ({ ...l })), dinger: S.dinger.map((d) => ({ ...d })), lichter: S.lichter.map((l) => ({ ...l })), leichen: S.leichen.map((l) => ({ ...l })), loecher: S.loecher.map((l) => ({ ...l })), bomben: S.bomben.slice(), fels: S.fels.slice(), kisten: { ...S.kisten }, ziel: { ...S.ziel }, tote: S.tote.slice() });
  /* Was geschähe, wenn es jetzt dunkel würde? */
  const vorschau = (S) => { const T = kopie(S), ev = dunkel(T); return { ev, S: T }; };

  /* ---------- Rast zwischen den Sohlen ---------- */
  const lebende = (S) => S.leute.filter(lebt);
  const oel = (S, n) => lebende(S).forEach((l) => { l.oel = Math.max(0, Math.min(OEL_MAX, l.oel + n)); });
  const schlag = (l) => { l.hp = Math.max(1, l.hp - 1); };
  /* wahl: ein Lebender wird ausgesucht. tu(S, l) gibt den Satz zurück, der danach dasteht. */
  const RAST = [
    { id: 'wasser', titel: 'Ein Schluck Wasser', text: 'In der Flasche ist noch ein Rest. Für alle reicht er nicht.', wege: [
      { t: 'Einer verzichtet', f: 'Wer verzichtet, geht auf der nächsten Sohle nur einen Schritt pro Zug.', wahl: 'Wer trinkt nichts?', tu: (S, l) => { S.extra.matt1 = S.leute.indexOf(l); return `${l.name} sagt, es macht nichts.`; } },
      { t: 'Alle nippen', f: 'Alle gehen in den ersten zwei Runden nur einen Schritt.', tu: (S) => { S.extra.matt = 2; return 'Es war weniger, als ihr gedacht habt.'; } }] },
    { id: 'klopfen', titel: 'Klopfzeichen', wenn: (S) => S.leute.some((l) => l.tot), text: 'Hinter dem Schutt klopft jemand. Dreimal kurz, dann Pause.', wege: [
      { t: 'Graben', f: 'Jeder verliert 2 Öl. Ein Verletzter kommt heraus und nimmt den Platz eines Toten ein.', tu: (S) => { oel(S, -2); const l = S.leute.find((m) => m.tot), n = eins(['Hannes', 'Josefa', 'Ferdl', 'Mizzi', 'Alois', 'Kathi']); Object.assign(l, { tot: false, hp: 1, oel: 4, item: null, name: n }); return `${n} ist seit elf Tagen hier unten. Wovon gelebt wurde, fragt keiner.`; } },
      { t: 'Weitergehen', f: 'Es kostet nichts.', tu: () => 'Das Klopfen wird schneller. Dann hört es auf.' }] },
    { id: 'lampe', titel: 'Die volle Lampe', text: 'Einer von der letzten Schicht sitzt an der Wand. Seine Lampe ist voll. Seine Finger bewegen sich noch.', wege: [
      { t: 'Einer nimmt sie', f: '6 Öl. Mit halber Wahrscheinlichkeit wird er dabei verletzt.', wahl: 'Wer greift hin?', tu: (S, l) => { l.oel = Math.min(OEL_MAX, l.oel + 6); if (Math.random() < 0.5) { schlag(l); return `Die Finger schließen sich. ${l.name} reißt sich los, aber nicht ganz.`; } return `${l.name} hat die Lampe. Die Finger greifen ins Leere.`; } },
      { t: 'Sitzen lassen', f: 'Nichts geschieht.', tu: () => 'Ihr geht vorbei. Er dreht den Kopf mit.' }] },
    { id: 'pferd', titel: 'Das Grubenpferd', text: 'Ein Pferd steht im Stollen, blind vom Dunkel. Es war sein Leben lang hier unten.', wege: [
      { t: 'Vorausschicken', f: 'Auf der nächsten Sohle rühren sich die Dinger zwei Runden lang nicht.', tu: (S) => { S.extra.starr = 2; return 'Es geht brav voraus. Ihr hört, wie sie sich darüber hermachen.'; } },
      { t: 'Schlachten', f: 'Alle Verletzten werden heil.', tu: (S) => { lebende(S).forEach((l) => { l.hp = 2; }); return 'Ihr esst schweigend und seht einander nicht an.'; } }] },
    { id: 'fass', titel: 'Das Ölfass', text: 'Ein Fass Lampenöl, halb verschüttet. Der Stempel darüber knackt schon.', wege: [
      { t: 'Einer kriecht hinein', f: 'Alle bekommen 3 Öl. Der eine wird verletzt.', wahl: 'Wer kriecht?', tu: (S, l) => { oel(S, 3); schlag(l); return `Der Stempel bricht. ${l.name} schreit nur einmal.`; } },
      { t: 'Finger weg', f: 'Nichts geschieht.', tu: () => 'Hinter euch kommt die Decke herunter.' }] },
    { id: 'kiste', titel: 'Die Sprengkiste', text: 'Dynamit, das schwitzt. Die Tropfen glitzern an den Stangen.', wege: [
      { t: 'Zwei Stangen nehmen', f: 'Zwei mit freien Händen bekommen Dynamit. Eins zu drei, dass es dabei zwei verletzt.', tu: (S) => { if (zufall(3) === 0) { misch(lebende(S)).slice(0, 2).forEach(schlag); return 'Es war nur eine Stange. Eine reicht.'; } lebende(S).filter((l) => !l.item).slice(0, 2).forEach((l) => { l.item = 'dynamit'; }); return 'Ihr tragt es wie ein schlafendes Kind.'; } },
      { t: 'Leise weitergehen', f: 'Nichts geschieht.', tu: () => 'Niemand atmet, bis ihr um die Ecke seid.' }] },
    { id: 'rasten', titel: 'Eine stille Kammer', text: 'Trockener Boden, eine Tür mit Riegel. Ihr könntet euch setzen.', wege: [
      { t: 'Rasten', f: 'Alle Verletzten werden heil. Auf der nächsten Sohle sind zwei Dinger mehr.', tu: (S) => { lebende(S).forEach((l) => { l.hp = 2; }); S.extra.dinger = 2; return 'Ihr schlaft. Als ihr aufwacht, ist die Tür von außen zerkratzt.'; } },
      { t: 'Weiter', f: 'Nichts geschieht.', tu: () => 'Wer sitzt, steht nicht mehr auf.' }] },
    { id: 'spalt', titel: 'Der Spalt', text: 'Ein Riss im Berg, eine Handbreit zu schmal. Dahinter zieht frische Luft.', wege: [
      { t: 'Durchzwängen', f: 'Auf der nächsten Sohle sind zwei Dinger weniger. Jeder verliert 2 Öl.', tu: (S) => { S.extra.dinger = -2; oel(S, -2); return 'Es geht, wenn man ganz ausatmet.'; } },
      { t: 'Die Leiter nehmen', f: 'Nichts geschieht.', tu: () => 'Die Leiter hat Bissspuren.' }] },
    { id: 'brief', titel: 'Ein Brief der Direktion', text: '„Der Schacht ist mit heutigem Tag zuzumauern. Die Belegschaft ist nicht zu verständigen.“', wege: [
      { t: 'Den Plan studieren', f: 'Die Mauer ganz oben ist um 2 Hiebe dünner.', tu: (S) => { S.mauer = (S.mauer || 0) + 2; return 'Links unten haben sie am Mörtel gespart.'; } },
      { t: 'Als Zunder nehmen', f: 'Eine Fackel für den Ersten mit freier Hand, 1 Öl für alle.', tu: (S) => { oel(S, 1); const l = lebende(S).find((m) => !m.item); if (l) l.item = 'fackel'; return 'Das gute Papier brennt lang.'; } }] },
    { id: 'lied', titel: 'Jemand singt', text: 'Im Seitenstollen singt eine Frau. Es ist das Lied, mit dem ihr alle eingeschlafen seid.', wege: [
      { t: 'Einer geht nachsehen', f: 'Halb und halb: Er kommt heil und mit Verband zurück, oder verletzt.', wahl: 'Wer geht?', tu: (S, l) => { if (Math.random() < 0.5) { l.hp = 2; l.item = 'verband'; return `${l.name} kommt verbunden zurück und will nicht sagen, von wem.`; } schlag(l); return `Das Lied hört auf. ${l.name} kommt auf allen vieren zurück.`; } },
      { t: 'Ohren zuhalten', f: 'Nichts geschieht.', tu: () => 'Sie singt eure Namen. Alle, der Reihe nach.' }] },
  ];
  function rast(S) { const i = S.rast.findIndex((id) => { const r = RAST.find((x) => x.id === id); return !r.wenn || r.wenn(S); }); const id = S.rast.splice(i, 1)[0]; S.rastId = id; return RAST.find((r) => r.id === id); }
  function hinauf(S) { S.sohle++; S.ende = null; S.rastId = null; if (S.sohle === S.von - 1 && S.mauer) S.extra.mauer = S.mauer; sohle(S); }

  const api = { B, H, F, RICHT, NACHBAR, RUND, STUFEN, LEUTE, DINGER, DINGE, RAST, OEL_MAX, figuren, sohlen, xy, weit, neu, sohle, licht, starr, offen, nass, bald, da, lebt, wege, geh, leuchte, griffe, griff, halte, fertig, dunkel, vorschau, wohin, kopie, rast, hinauf, kannZiehen };
  if (typeof module !== 'undefined') module.exports = api; else window.Regeln = api;
})();
