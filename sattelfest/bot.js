/* Computergegner. Sie sehen nur, was alle sehen, und rechnen mit derselben Vorschau wie die Menschen.
   Stufe 1 gemütlich, 2 tüchtig, 3 ausgefuchst. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln; const { K, D } = R, ST = K.STAEDTE;
  const STUNDE = 42; // was eine Lkw-Stunde wert sein muss
  const LAUNE = { 1: 0.35, 2: 0.12, 3: 0 };

  /* Gewicht richtig verteilen: probiert alle Stellplätze der noch nicht geladenen Frachten. */
  function verteile(l) {
    const los = l.fracht.filter((f) => !f.auf); if (!los.length || !R.ueberladen(l)) return; const alt = los.map((f) => f.p); let best = null, bestW = 9e9;
    const last = () => R.lastProbe(l).reduce((a, x) => a + (x.da.length ? x.achsen.zu.length * 10 + R.ueberTonnen(x.achsen) : 0), 0);
    const setz = (i) => { if (i === los.length) { if (R.passt(l)) { const w = last(); if (w < bestW) { bestW = w; best = los.map((f) => f.p); } } return; } for (let p = 0; p + los[i].j.r <= R.REIHEN && bestW > 0; p++) { los[i].p = p; setz(i + 1); } };
    if (los.length < 4) setz(0); (best || alt).forEach((p, i) => { los[i].p = p; });
  }
  function bewerte(s, p, l, extra) { // Gewinn je Stunde der ganzen Tour
    const v = R.vorschau(s, l); if (v.offen) return null; let geld = -v.euro - v.liter * s.diesel - (D.LKW[l.typ].strom || 0) * v.km;
    for (const h of v.halte) if (h.a === 'liefer') { const j = l.fracht.find((f) => f.j.id === h.j).j, d = R.spaetTage(j, h.tag, h.t); geld += R.wert(s, p, l, j) * R.nachlass(d) - (d ? 120 : 0); if (s.tage !== Infinity && h.tag >= s.tage) geld -= j.preis * 0.55; }
    const std = Math.max(3, (v.tag - s.tag) * 11 + Math.min(11, v.t - 6)); const ziel = v.ende.ort ? ST[v.ende.ort].aus : 1;
    return { netto: geld, rate: (geld + 110 * Math.log(ziel + 0.2)) / std, std, v };
  }
  function tour(s, p, l, stufe) {
    const darf = [...s.markt, ...p.buch].filter((j) => !R.hindernis(l, j)); let best = null; const basis = l.halte.length ? bewerte(s, p, l) : null;
    const wackel = () => 1 + (R.rnd(s) - 0.5) * 2 * LAUNE[stufe];
    for (const j of darf) {
      const n = l.halte.length, stellen = n ? [[n, n], [0, 0], [0, n], [Math.min(1, n), n]] : [[0, 0]];
      for (const an of stellen) {
        const c = R.klon(l); if (!probe(c, j, an)) continue; verteile(c); if (R.ueberladen(c) && !(stufe === 3 && j.schwer && j.preis > 1500)) continue;
        const w = bewerte(s, p, c); if (!w) continue; let g = w.rate; if (p.buch.includes(j)) g += 25;
        const x = { g: g * wackel(), j, an, w }; if (!best || x.g > best.g) best = x;
      }
    }
    if (!best) return false; if (basis ? best.g < basis.rate * 1.06 || best.w.std > 34 : best.g < 12) return false;
    if (R.nimm(s, l, best.j.id, best.an)) return false; verteile(l); return true;
  }
  function probe(c, j, an) { // wie R.nimm, aber nur auf dem Klon
    const f = { j, p: 0, auf: false }; c.fracht.push(f); c.halte.splice(an[1], 0, { a: 'liefer', j: j.id }); c.halte.splice(an[0], 0, { a: 'lade', j: j.id });
    for (; f.p + j.r <= R.REIHEN; f.p++) if (R.passt(c)) return true; return false;
  }
  function plane(s, p, stufe = p.bot || 2) {
    const rest = s.tage - s.tag; investiere(s, p, stufe, rest);
    for (const l of p.lkw) {
      if (l.pos.ort && l.zustand < 58 && !l.halte.some((h) => h.a === 'werk') && l.pos.ort === p.heim) l.halte.unshift({ a: 'werk', o: p.heim });
      for (let i = 0; i < 3; i++) { if (i === 0 && l.fracht.length > 1) continue; if (l.fracht.length >= (stufe === 1 ? 1 : 3) || !tour(s, p, l, stufe)) break; }
      if (!l.halte.length && l.pos.ort && ST[l.pos.ort].aus < 0.9) { // tote Ecke: zur nächsten guten Stadt vorfahren
        const o = Object.keys(ST).filter((x) => ST[x].aus > 1).sort((a, b) => K.stunden(l.pos.ort, a) - K.stunden(l.pos.ort, b))[0]; l.halte.push({ a: 'fahr', o });
      }
    }
    if (stufe === 3 && s.spieler.length > 1 && p.geld > 3000 && R.rnd(s) < 0.3) for (const q of s.spieler) if (q !== p) for (const l of q.lkw) if (p.anzeige !== s.tag && l.fracht.some((f) => f.auf) && R.achsen(l, l.fracht.filter((f) => f.auf)).zu.length) R.zeigeAn(s, p, l);
  }
  function investiere(s, p, stufe, rest) {
    const puffer = 1400 + p.lkw.length * 500;
    if (rest >= 4 && p.lkw.length < R.maxLkw(s, p) && p.geld > puffer + 600 && (stufe > 1 || R.rnd(s) < 0.4)) {
      const weg = R.vergeben(s), f = Object.keys(D.FAHRER).filter((x) => !weg.has(x)).sort((a, b) => D.FAHRER[a].lohn - D.FAHRER[b].lohn); const w = f[Math.floor(R.rnd(s) * Math.min(5, f.length))]; if (w) R.miete(s, p, p.geld > puffer + 2500 ? 'chrom' : 'pferd', w);
    }
    if (stufe > 1 && rest >= 7 && !p.ausbau.stern && p.geld > puffer + 2600) R.baueAus(s, p, 'stern');
  }
  /** Wie weit geht der Bot bei einer Ausschreibung hinunter? */
  function grenze(s, p) {
    const j = s.aus.j; let best = null;
    for (const l of p.lkw) if (!R.hindernis(l, j)) { const v = R.vorschau(s, l), ort = v.ende.ort || v.ende.nach, tag = v.tag; const leer = K.km(ort, j.von), std = K.stunden(ort, j.von) + K.stunden(j.von, j.nach) + 2.5; if (tag + std / 10 > j.bis.tag + 1.5) continue; const k = (leer + j.km) * 0.82 + std * STUNDE; if (best === null || k < best) best = k; }
    const mut = { 1: 1.25, 2: 1.05, 3: 0.98 }[p.bot || 2]; return best === null ? Infinity : best * mut * (p.buch.length ? 1.4 : 1);
  }
  function bieten(s) { const p = s.spieler[R.bieter(s)], g = grenze(s, p); if (R.gebot(s, 1) < g) return 0; return R.gebot(s, 2) > g * 1.3 && R.rnd(s) < 0.5 ? 2 : 1; }
  function antwort(s, l) {
    const f = l.frage, p = R.besitzer(s, l), st = p.bot || 2; if (f.art === 'meldung') return 0;
    if (f.art === 'feierabend') { if (f.zehner) return 'zehner'; const naechste = f.rest < 1.05 && f.ueber < 2; return st === 3 && naechste && f.kontrolle < 0.2 ? 'schwarz' : 'schlafen'; }
    if (f.id === 'karten') return st === 1 ? 1 : 2; if (f.id === 'schnitzel') return 0; if (f.id === 'beiladung') return st > 1 ? 0 : 1; if (f.id === 'reifen') return 0; if (f.id === 'kuehl') return 0;
    if (f.id === 'stau') return 1; if (f.id === 'kollege' || f.id === 'navi') return 1; return f.id === 'schafe' ? 0 : R.rnd(s) < 0.5 ? 0 : 1;
  }
  const Bot = { plane, bieten, antwort, grenze, verteile, bewerte };
  if (typeof module !== 'undefined') module.exports = Bot; else window.Bot = Bot;
})();
