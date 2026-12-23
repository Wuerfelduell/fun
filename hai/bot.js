/* Die Bots. Alles liegt offen auf dem Tisch, sie sehen nur, was alle sehen; in Auktionen entscheidet auch die Laune. */
(() => {
  const R = typeof module !== 'undefined' ? require('./regeln.js') : window.Regeln, F = R.FELDER;
  const BESUCH = 0.05, LAUNE = [0.7, 0.72, 0.5], STREUT = [0.9, 0.4, 0.25], NEID = [0, 0.25, 0.2];
  /** Wie oft eine Miete im Rest der Partie noch kommt, die Schlussabrechnung zählt mit. */
  const oft = (s) => 1 + (s.sp.length - 1) * (s.runden - s.runde) * BESUCH;
  const mit = (s, f, p, fn) => { const alt = s.f[f][0]; s.f[f][0] = p; const r = fn(); s.f[f][0] = alt; return r; };
  /** Was das Haus für Spieler p wert ist: Buchwert und alle zusätzlichen Mieten im Revier. */
  const nutzen = (s, f, p) => R.wert(s, f) + (mit(s, f, p, () => R.mieten(s, p)) - mit(s, f, -1, () => R.mieten(s, p))) * oft(s);
  const bauNutzen = (s, f) => F[f].g * oft(s) + F[f].etage - R.etage(s, f, s.wer); // der Buchwert deckt die Kosten
  const polster = (s) => Math.min(6, (s.runden - s.runde) * 1.5);
  function grenze(s, p, f, laune) {
    const n = nutzen(s, f, p); let neid = 0;
    s.sp.forEach((_, j) => { if (j !== p) neid = Math.max(neid, nutzen(s, f, j) - n); });
    const st = s.sp[p].bot ? s.stark : 1;
    return Math.min(s.sp[p].geld - polster(s), (n + NEID[st] * neid) * (LAUNE[st] + STREUT[st] * laune));
  }
  /** Erwarteter Preis, wenn das Haus unter den Hammer kommt. */
  const marktpreis = (s, p, f) => Math.max(R.start(s, f), ...s.sp.map((_, j) => (j === p ? 0 : grenze(s, j, f, 0.5) + 1)));
  function lohntBiss(s, p, f) {
    const q = s.sp[p], w = R.wert(s, f); if (!q.zaehne || q.geld < w + polster(s)) return 0;
    const alt = s.f[f][0], schaden = nutzen(s, f, alt) - w;
    return nutzen(s, f, p) - w + 0.3 * schaden - 6;
  }
  function landewert(s, p, f) {
    const X = F[f], q = s.sp[p], wem = s.f[f][0];
    if (X.g) {
      if (wem < 0) { const pr = Math.min(R.sofort(s, f), marktpreis(s, p, f)); return q.geld >= pr ? Math.max(2, nutzen(s, f, p) - pr) : pr / R.PROVISION; }
      if (wem === p) return s.f[f][1] < R.ETAGEN && q.geld >= R.etage(s, f, p) + 2 ? bauNutzen(s, f) : 0.5;
      return -R.miete(s, f) + Math.max(0, lohntBiss(s, p, f));
    }
    if (X.art === 'strudel') return Math.max(...R.HAEUSER.map((h) => landewert(s, p, h)));
    return { start: R.LANDE, haken: -3, post: 2.5, muschel: 0.5 }[X.art];
  }
  const beste = (l, fn, breit = 0.6) => { let b = l[0], w = -1e9; for (const o of l) { const v = fn(o) + Math.random() * breit; if (v > w) { w = v; b = o; } } return b; };

  function zug(s) {
    const o = R.optionen(s), p = s.wer, q = s.sp[p], f = q.pos, hat = (t) => o.some((x) => x.t === t);
    switch (s.phase) {
      case 'wurf': return { t: hat('schnitt') && q.geld > 14 ? 'schnitt' : 'wurf' };
      case 'zug': return beste(o, (x) => { const n = (f + x.n) % R.N; return landewert(s, p, n) + (f + x.n >= R.N ? R.lohn(s, p) : 0) + x.n * 0.3; }, s.stark ? 0.6 : 9);
      case 'angebot': {
        if (!hat('kauf')) return { t: 'auktion' };
        const pr = R.sofort(s, f), m = marktpreis(s, p, f);
        return { t: nutzen(s, f, p) >= pr && m > pr * (s.stark === 2 ? 1.2 : 1) && q.geld - pr >= Math.min(2, polster(s)) ? 'kauf' : 'auktion' };
      }
      case 'ausbau': return { t: q.geld - R.etage(s, f, p) >= polster(s) * 0.6 ? 'ausbau' : 'lass' };
      case 'miete': { const m = R.miete(s, f); return { t: m > q.geld || Math.random() < (m <= 4 ? 0.5 : 2 * m > q.geld ? 0.1 : 0.3) + (R.zockAb(s, p) < 4 ? 0.5 : 0) ? 'zock' : 'zahl' }; }
      case 'biss': return { t: s.stark && lohntBiss(s, p, f) > 0 ? 'biss' : 'lass' };
      case 'muschel': { if (Math.random() < 0.3 || q.geld < 8) return { t: 'lass' }; const l = o.filter((x) => x.t === 'setz' && x.n <= q.geld / 3); return l.length ? l[Math.floor(Math.random() * l.length)] : { t: 'lass' }; }
      case 'muschelwahl': return o[Math.floor(Math.random() * 3)];
      case 'strudel': return beste(o, (x) => landewert(s, p, x.f));
      case 'gratis': return beste(o, (x) => F[x.f].g);
      case 'not': { // zuerst das Haus, dessen Verlust am wenigsten wehtut
        const fehlt = s.schuld.n - q.geld;
        return beste(o, (x) => { const e = Math.ceil(R.wert(s, x.f) / 2); return e - nutzen(s, x.f, p) + (e >= fehlt ? 4 : 0); });
      }
      case 'auktion': {
        const a = s.a, m = R.mindest(s), l = a.laune[p]; let g = grenze(s, p, a.f, l);
        if (a.art === 'biss' && s.f[a.f][0] === p) { // Verteidigen kostet nur das halbe Gebot, Loslassen bringt das ganze
          g = Math.min(q.geld, (nutzen(s, a.f, p) * (0.85 + 0.3 * l)) / 1.5);
        }
        if (g < m) return { t: 'raus' };
        const sprung = g - m > 5 && Math.random() < 0.6 ? Math.floor((g - m) * (0.2 + 0.3 * Math.random())) : 0;
        return { t: 'biet', n: Math.min(q.geld, m + sprung) };
      }
    }
  }
  const B = { zug, nutzen, landewert };
  if (typeof module !== 'undefined') module.exports = B; else window.Bot = B;
})();
