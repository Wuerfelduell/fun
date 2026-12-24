/* Regeln von Schlüsselreiz. Ohne Bildschirm, läuft auch in Node.
   Ein Schloss hat n Kerben mit geheimer Tiefe 1 bis T. Gefeilt wird nur tiefer, nie zurück. */
(() => {
  const T = 6;            // Stufen je Kerbe
  const STRAFE = 2;       // zu tief gefeilt
  const TUER = 2;         // Trinkgeld für die letzte Kerbe
  const GUMMI = 2;        // so viele Kaugummis hält der Schlüssel im Notdienst aus
  const BROESEL = 1 / 3;  // Rost: so oft bricht eine Stufe mehr weg
  const PAKET = 3;        // Trinkgeld, das beim Weihnachtsmann schon in Kerben steckt
  const WERK = ['hoer', 'kaffee', 'gold'], WERK_DIENST = ['hoer', 'kaffee', 'zinn'];

  /* Zufall, dessen Stand im Spielstand liegt: Neuladen ändert nichts. */
  function zufall(S) { S.saat = (S.saat + 0x6d2b79f5) | 0; let t = Math.imul(S.saat ^ (S.saat >>> 15), 1 | S.saat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const aus = (S, l) => l[Math.floor(zufall(S) * l.length)];

  /* Alle Schlüssel, deren Nachbarkerben höchstens norm Stufen auseinanderliegen */
  const lager = {};
  function alle(n, norm) {
    const k = n + '/' + norm; if (lager[k]) return lager[k];
    let l = [[]]; for (let i = 0; i < n; i++) { const m = []; for (const a of l) for (let d = 1; d <= T; d++) if (!i || Math.abs(a[i - 1] - d) <= norm) m.push([...a, d]); l = m; }
    return (lager[k] = l);
  }

  /* Hinweise: wahr(s, h) prüft, text(h) sagt es, wuerfel(S, n) schlägt einen vor (Zahlen, die vom Schlüssel abhängen, kommen aus s). */
  const zwei = (S, n) => { const a = Math.floor(zufall(S) * n); let b = Math.floor(zufall(S) * (n - 1)); if (b >= a) b++; return [a, b]; };
  const verschieden = (s) => new Set(s).size;
  const HINWEIS = {
    summe: { neu: (S, n, s) => ({ z: s.reduce((a, b) => a + b) }), wahr: (s, h) => s.reduce((a, b) => a + b) === h.z, text: (h) => `Stufen zusammen: ${h.z}.` },
    tiefer: { neu: (S, n, s) => { const [a, b] = zwei(S, n); return s[a] > s[b] ? { a, b } : { a: b, b: a }; }, wahr: (s, h) => s[h.a] > s[h.b], text: (h) => `Kerbe ${h.a + 1} tiefer als ${h.b + 1}.` },
    gleich: { neu: (S, n, s) => { const l = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (s[a] === s[b]) l.push({ a, b }); return l.length ? aus(S, l) : { a: 0, b: 1 }; }, wahr: (s, h) => s[h.a] === s[h.b], text: (h) => `Kerbe ${h.a + 1} so tief wie ${h.b + 1}.` },
    paar: { neu: (S, n, s) => { const [a, b] = zwei(S, n).sort(); return { a, b, z: s[a] + s[b] }; }, wahr: (s, h) => s[h.a] + s[h.b] === h.z, text: (h) => `Kerbe ${h.a + 1} plus ${h.b + 1} gibt ${h.z}.` },
    tiefste: { neu: (S, n, s) => ({ z: Math.max(...s) }), wahr: (s, h) => Math.max(...s) === h.z, text: (h) => `Tiefste Stufe: ${h.z}.` },
    flachste: { neu: (S, n, s) => ({ z: Math.min(...s) }), wahr: (s, h) => Math.min(...s) === h.z, text: (h) => `Flachste Stufe: ${h.z}.` },
    ohne: { neu: (S) => ({ z: 1 + Math.floor(zufall(S) * T) }), wahr: (s, h) => !s.includes(h.z), text: (h) => `Stufe ${h.z} gibt es nicht.` },
    nachbarn: { neu: () => ({}), wahr: (s) => s.every((x, i) => !i || x !== s[i - 1]), text: () => 'Nachbarn nie gleich.' },
    sorten: { neu: (S, n, s) => ({ z: verschieden(s) }), wahr: (s, h) => verschieden(s) === h.z, text: (h) => `${h.z} verschiedene Tiefen.` },
    enden: { neu: (S, n, s) => ({ z: Math.sign(s[0] - s[n - 1]) }), wahr: (s, h) => Math.sign(s[0] - s[s.length - 1]) === h.z, text: (h) => (h.z ? (h.z > 0 ? 'Erste tiefer als letzte.' : 'Letzte tiefer als erste.') : 'Erste so tief wie letzte.') },
    flach: { neu: (S, n, s) => ({ z: s.filter((x) => x <= 2).length }), wahr: (s, h) => s.filter((x) => x <= 2).length === h.z, text: (h) => (h.z ? `Stufe 1 oder 2: ${h.z}-mal.` : 'Stufe 1 und 2 fehlen.') },
  };
  const hinweisText = (h) => HINWEIS[h.t].text(h);
  const wahr = (s, h) => HINWEIS[h.t].wahr(s, h);
  const passt = (s, S) => (S.luege ? S.hinweise.filter((h) => !wahr(s, h)).length === 1 : S.hinweise.every((h) => wahr(s, h)));

  /* Ein neues Schloss. was: { kunde, n, hinweise }, sonder kommt aus kunden.js */
  function schloss(S, { kunde, n, hinweise }) {
    const sonder = (typeof Kunden !== 'undefined' ? Kunden : require('./kunden.js')).finde(kunde).sonder;
    const norm = sonder === 'brav' ? 1 : sonder === 'krumm' ? 3 : 2, liste = alle(n, norm), luege = sonder === 'luege';
    if (sonder === 'krumm') n = Math.min(n, 6); // sonst werden es zu viele mögliche Schlüssel fürs Handy
    Object.assign(S, { kunde, n, norm, sonder, luege, katze: -1, gummis: 0, arbeit: null, offen: false, letzte: null, zuege: 0 });
    for (let anlauf = 0; ; anlauf++) {
      const s = aus(S, liste), hs = []; let rest = liste, dazu = luege ? Math.max(3, hinweise) : hinweise;
      for (let v = 0; v < 90 && hs.length < dazu; v++) {
        const t = aus(S, Object.keys(HINWEIS)); if (hs.some((h) => h.t === t)) continue;
        const falsch = luege && hs.length === 0, h = { t, ...HINWEIS[t].neu(S, n, falsch ? aus(S, liste) : s) };
        if (wahr(s, h) === falsch) continue;
        if (luege) { hs.push(h); continue; }
        const neu = rest.filter((x) => wahr(x, h)); if (neu.length > rest.length * 0.62 || neu.length < 4) continue;
        hs.push(h); rest = neu;
      }
      if (hs.length < dazu) continue;
      if (luege) { hs.sort(() => zufall(S) - 0.5); S.hinweise = hs; const m = liste.filter((x) => passt(x, S)).length; if (m > liste.length * 0.45 && anlauf < 60) continue; }
      S.hinweise = hs; S.geheim = s; break;
    }
    S.feil = Array(n).fill(0); S.lo = Array(n).fill(1); S.hi = Array(n).fill(T); S.fest = Array(n).fill(null); S.topf = Array(n).fill(0);
    const wahl = (k, ok = () => true) => { const l = [...Array(n).keys()].filter(ok), r = []; while (r.length < k && l.length) { const i = aus(S, l); r.push(i); l.splice(l.indexOf(i), 1); } return r; };
    S.gold = sonder === 'gold' && S.art === 'wett' ? wahl(2) : []; S.rost = sonder === 'rost' ? wahl(Math.ceil(n / 2)) : [];
    S.eis = sonder === 'eis' ? (n > 5 ? [1, 3, 5].filter((i) => i < n - 1) : [1, 3]) : [];
    if (sonder === 'pakete' && S.art === 'wett') for (const i of wahl(3)) S.topf[i] = PAKET;
    S.kerbe = -1; S.kaffee = S.goldfeile = false;
    return S;
  }

  /* leute: [{ name, platz, bot }] */
  function partie(leute, kunden, saat) {
    const S = { art: 'wett', saat: saat | 0, runde: 0, kunden, leute: leute.map((l) => ({ ...l, punkte: 0, klicks: 0, gummis: 0, werk: { hoer: 1, kaffee: 1, gold: 1 } })), dran: 0, ende: false };
    S.dran = Math.floor(zufall(S) * leute.length); return schloss(S, { kunde: kunden[0], n: kerben(leute.length, 0), hinweise: 2 });
  }
  const kerben = (n, runde) => (n >= 5 ? 7 : n >= 3 ? 6 : 5) + (runde >= 2 && n < 5 ? 1 : 0);
  /* Der nächste Kunde: Wer am wenigsten hat, fängt an. */
  function weiter(S) {
    S.runde++; if (S.runde >= S.kunden.length) { S.ende = true; return S; }
    const m = Math.min(...S.leute.map((l) => l.punkte)); do S.dran = (S.dran + 1) % S.leute.length; while (S.leute[S.dran].punkte !== m);
    return schloss(S, { kunde: S.kunden[S.runde], n: kerben(S.leute.length, S.runde), hinweise: 2 });
  }
  /* auftrag: { kunde, n, hinweise, versuche, hoer, kaffee, zinn } */
  function dienst(leute, auftrag, saat) {
    const S = { art: 'dienst', saat: saat | 0, leute: leute.map((l) => ({ ...l, punkte: 0, klicks: 0, gummis: 0 })), dran: 0, ende: false, versuche: auftrag.versuche, von: auftrag.versuche, werk: { hoer: auftrag.hoer | 0, kaffee: auftrag.kaffee | 0, zinn: auftrag.zinn | 0 } };
    return schloss(S, auftrag);
  }

  const offene = (S) => S.fest.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0);
  /* Warum geht diese Kerbe gerade nicht? '' heißt: geht. */
  function sperre(S, i) {
    if (S.fest[i]) return 'fertig';
    if (S.arbeit && S.arbeit.i !== i) return 'arbeit';
    if (S.eis.includes(i) && !S.fest[i - 1] && !S.fest[i + 1]) return 'eis';
    if (S.katze === i && offene(S).some((j) => j !== i && !(S.eis.includes(j) && !S.fest[j - 1] && !S.fest[j + 1]))) return 'katze';
    return '';
  }
  /* Eine Stufe feilen. Gibt zurück, wie viele Stufen weg sind (Rost bröselt), 0 heißt: geht nicht. */
  function feile(S, i) {
    if (S.offen || sperre(S, i) || S.feil[i] >= T) return 0;
    if (!S.arbeit) S.arbeit = { i, von: S.feil[i] };
    const w = S.rost.includes(i) && S.feil[i] < T - 1 && zufall(S) < BROESEL ? 2 : 1; S.feil[i] += w; return w;
  }
  const wert = (S, i, stufen) => (stufen + S.topf[i]) * (S.gold.includes(i) ? 2 : 1) * (S.goldfeile ? 2 : 1) + (offene(S).length === 1 ? TUER : 0);
  /* Schlüssel ins Schloss. */
  function probiere(S) {
    if (!S.arbeit) return null;
    const { i, von } = S.arbeit, d = S.feil[i], s = S.geheim[i], wer = S.leute[S.dran], e = { i, d, wer: S.dran, art: d < s ? 'flach' : d === s ? 'klick' : 'tief', punkte: 0 };
    S.zuege++;
    if (e.art === 'flach') { S.lo[i] = Math.max(S.lo[i], d + 1); if (S.art === 'wett') S.topf[i]++; }
    else {
      if (e.art === 'klick') { wer.klicks++; if (S.art === 'wett') e.punkte = wert(S, i, d - von); }
      else { wer.gummis++; S.gummis++; if (S.art === 'wett') e.punkte = -STRAFE; }
      S.fest[i] = { art: e.art, wer: S.dran }; S.lo[i] = S.hi[i] = s; S.topf[i] = 0;
    }
    wer.punkte += e.punkte; S.arbeit = null; S.goldfeile = false; S.letzte = e;
    if (S.sonder === 'katze') S.katze = S.fest[i] ? -1 : i;
    S.offen = !offene(S).length;
    if (S.art === 'dienst') {
      if (!S.kaffee) S.versuche--;
      if (S.gummis > GUMMI) { S.ende = true; S.offen = false; S.grund = 'bruch'; } else if (S.offen) S.ende = true; else if (S.versuche <= 0) { S.ende = true; S.grund = 'geduld'; }
      e.frei = S.kaffee; S.kaffee = false; if (!S.ende) S.dran = (S.dran + 1) % S.leute.length;
    } else { e.nochmal = S.kaffee && !S.offen; if (!e.nochmal && !S.offen) S.dran = (S.dran + 1) % S.leute.length; S.kaffee = false; }
    return e;
  }
  const kasten = (S) => (S.art === 'wett' ? S.leute[S.dran].werk : S.werk);
  function kannWerk(S, w, i = -1) {
    if (S.ende || S.offen || !(kasten(S)[w] > 0)) return false;
    if (w === 'hoer') return i < 0 || (!S.arbeit && !sperre(S, i) && S.lo[i] !== S.hi[i]);
    if (w === 'kaffee') return !S.kaffee;
    if (w === 'gold') return !S.goldfeile;
    return S.gummis > 0;
  }
  /* Hörrohr an Kerbe i: noch höchstens 2 Stufen (true) oder mehr (false)? Gemessen ab der gefeilten Tiefe. */
  function werk(S, w, i = -1) {
    if (!kannWerk(S, w, i)) return null; kasten(S)[w]--;
    if (w === 'hoer') { const g = S.feil[i] + 2, nah = S.geheim[i] <= g; if (nah) S.hi[i] = Math.min(S.hi[i], g); else S.lo[i] = Math.max(S.lo[i], g + 1); return { nah }; }
    if (w === 'kaffee') S.kaffee = true; else if (w === 'gold') S.goldfeile = true;
    else { const j = S.fest.findIndex((f) => f && f.art === 'tief'); S.fest[j] = { art: 'klick', wer: S.dran, zinn: true }; S.gummis--; }
    return {};
  }
  /* Welche Stufen sind nach Proben und Nachbarregel noch möglich? Hinweise des Kunden rechnet das nicht mit. */
  function moeglich(S) {
    const lo = [...S.lo], hi = [...S.hi];
    for (let r = 0; r < S.n; r++) for (let i = 0; i < S.n; i++) for (const j of [i - 1, i + 1]) if (j >= 0 && j < S.n) { lo[i] = Math.max(lo[i], lo[j] - S.norm); hi[i] = Math.min(hi[i], hi[j] + S.norm); }
    return lo.map((l, i) => [l, hi[i]]);
  }
  const sterne = (S, ziel) => (!S.offen ? 0 : 1 + (S.gummis ? 0 : 1) + (S.versuche >= ziel ? 1 : 0));

  /* ---- Computer ---- Sie wissen nur, was alle sehen. Der Lehrling überhört die Kunden und verrechnet sich. */
  function chancen(S, mitHinweis) {
    const l = alle(S.n, S.norm).filter((s) => s.every((x, i) => x >= S.lo[i] && x <= S.hi[i]) && (!mitHinweis || passt(s, S))), c = Array.from({ length: S.n }, () => Array(T + 1).fill(0));
    for (const s of l) s.forEach((x, i) => { c[i][x] += 1 / l.length; }); return c;
  }
  /* → { i, d, hoer, gold, kaffee, zinn }: Kerbe i bis Stufe d feilen */
  function botZug(S, stufe = 'geselle', rnd = Math.random) {
    const klug = stufe !== 'lehrling', c = chancen(S, stufe === 'meister' || (klug && S.zuege % 2 === 0)), n = S.leute.length, l = [];
    const dienst = S.art === 'dienst';
    for (let i = 0; i < S.n; i++) {
      if (sperre(S, i)) continue; const f = S.feil[i], fertig = S.arbeit && S.arbeit.i === i, von = fertig ? S.arbeit.von : f; let p0 = 0;
      for (let d = 1; d <= T; d++) {
        const p = c[i][d]; if (d > f || (fertig && d === f)) {
          let g;
          if (dienst) g = p - (S.gummis >= GUMMI ? 3 : 0.75) * p0;
          else {
            const w = wert(S, i, d - von), nach = 1 - p0 - p; let leck = 0, q = 0;
            if (nach > 0.001 && S.sonder !== 'katze') for (let e = d + 1; e <= T; e++) { leck = Math.max(leck, (c[i][e] / nach) * (e - d + S.topf[i] + 1) - (q / nach) * STRAFE); q += c[i][e]; }
            g = p * w - p0 * STRAFE - (klug && n > 1 ? (0.5 * nach * Math.max(0, leck)) / Math.sqrt(n - 1) : 0);
          }
          if (S.rost.includes(i)) g -= (dienst ? 0.3 : 0.8) * BROESEL;
          l.push({ i, d, g: g + (klug ? 0 : rnd() * 1.6), p, ueber: p0 });
        }
        p0 += p;
      }
    }
    l.sort((a, b) => b.g - a.g); const z = { ...l[0] }, zweite = l.find((x) => x.i !== z.i);
    if (dienst) { z.zinn = kannWerk(S, 'zinn'); z.hoer = z.p < 0.5 && kannWerk(S, 'hoer', z.i); z.kaffee = !z.hoer && z.p < 0.6 && kannWerk(S, 'kaffee'); return z; }
    const spaet = S.runde >= S.kunden.length - 1;
    z.gold = z.p >= (spaet ? 0.45 : 0.7) && wert(S, z.i, z.d - S.feil[z.i]) >= (spaet ? 2 : 4) && kannWerk(S, 'gold');
    z.hoer = klug && !z.gold && z.p < 0.45 && S.topf[z.i] >= (spaet ? 0 : 2) && kannWerk(S, 'hoer', z.i);
    z.kaffee = klug && !!zweite && zweite.g > (spaet ? 0.7 : 1.6) && kannWerk(S, 'kaffee');
    return z;
  }

  const R = { T, STRAFE, TUER, GUMMI, WERK, WERK_DIENST, zufall, alle, partie, dienst, weiter, schloss, offene, sperre, feile, wert, probiere, kannWerk, kasten, werk, moeglich, sterne, botZug, hinweisText, wahr, passt, chancen };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
