/* Grundstückshai: alle Regeln, ohne Oberfläche. Der Spielstand `s` ist reines JSON.
   optionen(s) nennt, was s.wer gerade darf; mach(s, z) führt es aus und liefert die Ereignisse zum Zeigen. */
(() => {
  // Zahlen zum Drehen
  const START = 36, LOHN = 9, LANDE = 5, ZAEHNE = 2, HAKEN = 4, PASCH = 3, ETAGEN = 2, PROVISION = 4, SAETZE = [3, 6, 10], SOFORT = 1.3, AUSGLEICH = 1;
  const PREIS = { 2: 8, 3: 11, 4: 14, 5: 18 }, ETAGE = { 2: 5, 3: 7, 4: 9, 5: 11 };
  // Der Rundkurs: Spalte, Zeile und was dort liegt. g = Grundmiete.
  const FELDER = [
    { x: 0, y: 4, art: 'start', name: 'Muschelbank' },
    { x: 0, y: 3, g: 2, bild: 'dose', name: 'Dosenbude' },
    { x: 0, y: 2, g: 2, bild: 'fass', name: 'Fasslstube' },
    { x: 1, y: 2, art: 'post', name: 'Flaschenpost' },
    { x: 1, y: 1, g: 3, bild: 'kanne', name: 'Teekannenvilla' },
    { x: 0, y: 1, g: 2, bild: 'stiefel', name: 'Stiefelheim' },
    { x: 0, y: 0, art: 'haken', name: 'Angelhaken' },
    { x: 1, y: 0, g: 3, bild: 'koffer', name: 'Kofferloft' },
    { x: 2, y: 0, g: 3, bild: 'glas', name: 'Glashaus' },
    { x: 3, y: 0, art: 'strudel', name: 'Strudel' },
    { x: 3, y: 1, g: 5, bild: 'uboot', name: 'U-Boot-Penthouse' },
    { x: 2, y: 1, g: 3, bild: 'toaster', name: 'Toasterduplex' },
    { x: 2, y: 2, g: 4, bild: 'wasch', name: 'Waschküche' },
    { x: 3, y: 2, art: 'muschel', name: 'Muschelspiel' },
    { x: 3, y: 3, g: 4, bild: 'helm', name: 'Helmhaus' },
    { x: 3, y: 4, g: 5, bild: 'wrack', name: 'Wrack Royal' },
    { x: 2, y: 4, art: 'post', name: 'Flaschenpost' },
    { x: 2, y: 3, g: 4, bild: 'wanne', name: 'Wannenbad' },
    { x: 1, y: 3, g: 3, bild: 'zelle', name: 'Telefonzelle' },
    { x: 1, y: 4, g: 4, bild: 'klavier', name: 'Klavierhaus' },
  ];
  const N = FELDER.length, HAEUSER = FELDER.map((f, i) => i).filter((i) => FELDER[i].g);
  for (const f of FELDER) f.preis = PREIS[f.g] || 0, f.etage = ETAGE[f.g] || 0, f.sofort = Math.ceil(f.preis * SOFORT);
  const NACHBARN = FELDER.map((a) => HAEUSER.filter((j) => a.g && Math.abs(a.x - FELDER[j].x) + Math.abs(a.y - FELDER[j].y) === 1));
  const KARTEN = [
    { id: 'fund', text: 'Du findest eine Kiesgrube. Nimm 6.' },
    { id: 'erbe', text: 'Tante Rochen vererbt dir 10.' },
    { id: 'strafe', text: 'Im Korallenriff geparkt. Zahl 5.' },
    { id: 'dach', text: 'Sturmschäden: Zahl 2 für jedes deiner Häuser.' },
    { id: 'feier', text: 'Du hast Geburtstag. Jeder schenkt dir 3.' },
    { id: 'zahn', text: 'Dir wächst ein Zahn nach. Einmal mehr zuschnappen!' },
    { id: 'start', text: 'Rückenwind! Du treibst bis zur Muschelbank.' },
    { id: 'strudel', text: 'Ein Sog packt dich. Schwimm zu irgendeinem Haus.' },
    { id: 'miete', text: 'Dein teuerstes Haus kassiert sofort eine Miete von der Bank.' },
    { id: 'bau', text: 'Baustoff treibt vorbei. Stock ein Haus gratis auf.' },
    { id: 'angel', text: 'Der Wurm war ein Trick. Du hängst am Haken.' },
    { id: 'robin', text: 'Der Hai mit dem meisten Kies gibt dem mit dem wenigsten 7.' },
  ];
  let zufall = Math.random;
  const z = (n) => Math.floor(zufall() * n);
  const mische = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = z(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function neu(sitze, runden) {
    const sp = []; sitze.forEach((art, farbe) => { if (art) sp.push({ farbe, bot: art === 'bot', geld: START, pos: 0, zaehne: ZAEHNE, haken: false }); });
    const erster = z(sp.length); sp.forEach((p, i) => { p.geld += AUSGLEICH * ((i - erster + sp.length) % sp.length); }); // wer später drankommt, startet mit etwas mehr
    return { v: 1, runden, runde: 1, sp, erster, dran: erster, wer: erster, phase: 'wurf', f: FELDER.map(() => [-1, 0]), stapel: [], wurf: null, a: null, schuld: null };
  }
  const revier = (s, i) => {
    const wem = s.f[i][0]; if (wem < 0) return [i];
    const da = [i]; for (const k of da) for (const n of NACHBARN[k]) if (s.f[n][0] === wem && !da.includes(n)) da.push(n);
    return da;
  };
  const miete = (s, i) => FELDER[i].g * (revier(s, i).length + s.f[i][1]);
  const wert = (s, i) => FELDER[i].preis + s.f[i][1] * FELDER[i].etage;
  const meine = (s, p) => HAEUSER.filter((i) => s.f[i][0] === p);
  const mieten = (s, p) => meine(s, p).reduce((a, i) => a + miete(s, i), 0);
  const besitz = (s, p) => meine(s, p).reduce((a, i) => a + wert(s, i), 0);
  const vermoegen = (s, p) => s.sp[p].geld + besitz(s, p);
  /** Miete, die Spieler p auf Feld i nehmen könnte, wenn es ihm gehörte. */
  const mieteFuer = (s, i, p) => { const alt = s.f[i][0]; s.f[i][0] = p; const m = miete(s, i); s.f[i][0] = alt; return m; };
  const ziele = (s) => { const [a, b] = s.wurf; return b ? [...new Set([a, b, a + b])].sort((x, y) => x - y) : [a]; };
  const mindest = (s) => s.a.hoch < 0 ? s.a.start : s.a.gebot + 1;

  function optionen(s) {
    const p = s.sp[s.wer], o = [];
    switch (s.phase) {
      case 'wurf': o.push({ t: 'wurf' }); if (p.haken && p.geld >= HAKEN) o.push({ t: 'schnitt' }); break;
      case 'zug': for (const n of ziele(s)) o.push({ t: 'geh', n }); break;
      case 'angebot': if (p.geld >= FELDER[p.pos].sofort) o.push({ t: 'kauf' }); o.push({ t: 'auktion' }); break;
      case 'ausbau': o.push({ t: 'ausbau' }, { t: 'lass' }); break;
      case 'miete': o.push({ t: 'zahl' }, { t: 'zock' }); break;
      case 'biss': o.push({ t: 'biss' }, { t: 'lass' }); break;
      case 'muschel': for (const n of SAETZE) if (p.geld >= n) o.push({ t: 'setz', n }); o.push({ t: 'lass' }); break;
      case 'muschelwahl': for (let k = 0; k < 3; k++) o.push({ t: 'muschel', k }); break;
      case 'strudel': for (const f of HAEUSER) o.push({ t: 'strudel', f }); break;
      case 'gratis': for (const f of meine(s, s.wer)) if (s.f[f][1] < ETAGEN) o.push({ t: 'gratis', f }); break;
      case 'not': for (const f of meine(s, s.wer)) o.push({ t: 'verkauf', f }); break;
      case 'auktion': { const m = mindest(s); for (const d of [0, 2, 5]) if (p.geld >= m + d) o.push({ t: 'biet', n: m + d }); o.push({ t: 'raus' }); break; }
    }
    return o;
  }
  const erlaubt = (s, w) => s.phase === 'auktion' && w.t === 'biet' ? w.n >= mindest(s) && w.n <= s.sp[s.wer].geld && w.n % 1 === 0
    : optionen(s).some((o) => o.t === w.t && o.n === w.n && o.k === w.k && o.f === w.f);

  function mach(s, w) {
    if (!erlaubt(s, w)) throw new Error('Geht nicht: ' + s.phase + ' ' + JSON.stringify(w));
    const ev = [], p = s.sp[s.wer], i = s.wer;
    // Jedes Ereignis trägt ein Bild des Stands, damit die Oberfläche Schritt für Schritt nachziehen kann.
    const sag = (e, d = {}) => ev.push({ e, wer: i, ...d, bild: { geld: s.sp.map((q) => q.geld), pos: s.sp.map((q) => q.pos), zaehne: s.sp.map((q) => q.zaehne), haken: s.sp.map((q) => q.haken), f: s.f.map((q) => q.slice()) } });
    const fluss = (von, an, n, grund) => { if (n <= 0) return; if (von >= 0) s.sp[von].geld -= n; if (an >= 0) s.sp[an].geld += n; sag('kies', { von, an, n, grund }); };
    const weiter = () => {
      s.phase = 'wurf'; s.wurf = null; s.a = null; s.schuld = null; s.dran = (s.dran + 1) % s.sp.length;
      if (s.dran === s.erster && ++s.runde > s.runden) {
        s.phase = 'ende'; s.runde = s.runden;
        s.schluss = s.sp.map((q, k) => ({ i: k, kies: q.geld, haus: besitz(s, k), miete: mieten(s, k), summe: vermoegen(s, k) + mieten(s, k) })).sort((a, b) => b.summe - a.summe || b.kies - a.kies);
        sag('ende'); return;
      }
      s.wer = s.dran;
      if (s.dran === s.erster) sag('runde', { n: s.runde });
    };
    /** Forderung an den Spieler am Zug. Reicht der Kies nicht, muss erst ein Haus weg. */
    const fordere = (an, n, danach) => { s.schuld = { an, n, danach }; begleiche(); };
    const begleiche = () => {
      const { an, n, danach } = s.schuld;
      if (s.sp[i].geld < n && meine(s, i).length) { if (s.phase !== 'not') sag('not', { n }); s.phase = 'not'; return; }
      const zahl = Math.min(n, s.sp[i].geld), klamm = zahl < n; s.schuld = null; fluss(i, an, zahl, 'schuld'); if (klamm) sag('blank');
      if (danach === 'biss' && s.phase !== 'not' && p.zaehne > 0 && p.geld >= wert(s, p.pos)) { s.phase = 'biss'; return; }
      weiter();
    };
    const lande = () => {
      const f = p.pos, F = FELDER[f], wem = s.f[f][0];
      if (F.g) {
        if (wem < 0) s.phase = 'angebot';
        else if (wem === i) { if (s.f[f][1] < ETAGEN && p.geld >= F.etage) s.phase = 'ausbau'; else { sag('daheim', { f }); weiter(); } }
        else s.phase = 'miete';
      } else if (F.art === 'start') { fluss(-1, i, LANDE, 'lande'); weiter(); }
      else if (F.art === 'haken') { p.haken = true; sag('haken'); weiter(); }
      else if (F.art === 'strudel') s.phase = 'strudel';
      else if (F.art === 'muschel') { if (p.geld >= SAETZE[0]) s.phase = 'muschel'; else weiter(); }
      else karte();
    };
    const karte = () => {
      if (!s.stapel.length) s.stapel = mische(KARTEN.map((_, k) => k));
      const k = s.stapel.pop(), id = KARTEN[k].id; sag('karte', { k });
      if (id === 'fund') fluss(-1, i, 6); else if (id === 'erbe') fluss(-1, i, 10);
      else if (id === 'strafe') return fordere(-1, 5);
      else if (id === 'dach') { const n = 2 * meine(s, i).length; if (n) return fordere(-1, n); }
      else if (id === 'feier') s.sp.forEach((q, j) => { if (j !== i) fluss(j, i, Math.min(3, q.geld)); });
      else if (id === 'zahn') { p.zaehne++; sag('zahn'); }
      else if (id === 'start') { const von = p.pos; p.pos = 0; sag('treib', { von }); fluss(-1, i, LOHN + LANDE, 'lohn'); }
      else if (id === 'strudel') { s.phase = 'strudel'; return; }
      else if (id === 'miete') { const m = Math.max(0, ...meine(s, i).map((f) => miete(s, f))); fluss(-1, i, m); }
      else if (id === 'bau') { if (meine(s, i).some((f) => s.f[f][1] < ETAGEN)) { s.phase = 'gratis'; return; } }
      else if (id === 'angel') { p.haken = true; sag('haken'); }
      else if (id === 'robin') {
        const g = s.sp.map((q) => q.geld), reich = g.indexOf(Math.max(...g)), arm = g.indexOf(Math.min(...g));
        if (reich !== arm) fluss(reich, arm, Math.min(7, g[reich]));
      }
      weiter();
    };
    const auktion = (art, f, dabei, start) => {
      s.a = { art, f, von: i, gebot: 0, hoch: -1, start, raus: s.sp.map((_, k) => !dabei.includes(k)), gebote: s.sp.map(() => 0), laune: s.sp.map(() => zufall()) };
      s.phase = 'auktion'; sag('auktion', { f, art });
    };
    /** Nächster Bieter ab k, oder Zuschlag. */
    const reihum = (k) => {
      const a = s.a, n = s.sp.length;
      for (let d = 0; d < n; d++) {
        const j = (k + d) % n;
        if (a.raus[j] || j === a.hoch) continue;
        if (s.sp[j].geld < mindest(s)) { a.raus[j] = true; sag('raus', { wer: j, blank: true }); continue; }
        s.wer = j; return;
      }
      zuschlag();
    };
    const zuschlag = () => {
      const a = s.a, f = a.f, alt = s.f[f][0], g = a.hoch, n = a.gebot; s.wer = a.von;
      if (g < 0) { sag('liegt', { f }); return weiter(); }
      sag('hammer', { f, wer: g, n, art: a.art, haelt: g === alt });
      if (a.art === 'biss') {
        if (g === alt) fluss(g, -1, Math.ceil(n / 2), 'wehr'); else { s.f[f][0] = g; fluss(g, alt, n, 'kauf'); sag('besitz', { f, wer: g }); }
      } else {
        s.f[f][0] = g; fluss(g, -1, n, 'kauf'); sag('besitz', { f, wer: g });
        if (g !== a.von) fluss(-1, a.von, Math.ceil(n / PROVISION), 'provision');
      }
      weiter();
    };

    switch (w.t) {
      case 'schnitt': p.haken = false; fluss(i, -1, HAKEN, 'haken'); sag('frei'); break;
      case 'wurf': {
        const einer = p.haken; s.wurf = einer ? [1 + z(6)] : [1 + z(6), 1 + z(6)]; p.haken = false; s.phase = 'zug';
        sag('wurf', { w: s.wurf.slice() }); if (s.wurf[0] === s.wurf[1]) fluss(-1, i, PASCH, 'pasch'); break;
      }
      case 'geh': {
        const von = p.pos; p.pos = (von + w.n) % N; sag('geh', { von, n: w.n });
        if (von + w.n >= N) fluss(-1, i, LOHN, 'lohn'); lande(); break;
      }
      case 'kauf': s.f[p.pos][0] = i; fluss(i, -1, FELDER[p.pos].sofort, 'kauf'); sag('besitz', { f: p.pos }); weiter(); break;
      case 'auktion': auktion('frei', p.pos, s.sp.map((_, k) => k), Math.ceil(FELDER[p.pos].preis / 2)); reihum(i); break;
      case 'ausbau': s.f[p.pos][1]++; fluss(i, -1, FELDER[p.pos].etage, 'bau'); sag('bau', { f: p.pos }); weiter(); break;
      case 'gratis': s.f[w.f][1]++; sag('bau', { f: w.f }); weiter(); break;
      case 'lass': weiter(); break;
      case 'zahl': fordere(s.f[p.pos][0], miete(s, p.pos), 'biss'); break;
      case 'zock': {
        const wurf = 1 + z(6), gut = wurf > 3; sag('zock', { w: wurf, gut });
        fordere(s.f[p.pos][0], gut ? 0 : 2 * miete(s, p.pos), 'biss'); break;
      }
      case 'biss': {
        const f = p.pos, alt = s.f[f][0]; p.zaehne--; auktion('biss', f, [i, alt], wert(s, f));
        s.a.gebot = s.a.start; s.a.hoch = i; s.a.gebote[i] = s.a.start; sag('biet', { n: s.a.start }); reihum(alt); break;
      }
      case 'biet': s.a.gebot = w.n; s.a.hoch = i; s.a.gebote[i] = w.n; sag('biet', { n: w.n }); reihum((i + 1) % s.sp.length); break;
      case 'raus': s.a.raus[i] = true; sag('raus'); reihum((i + 1) % s.sp.length); break;
      case 'setz': fluss(i, -1, w.n, 'einsatz'); s.einsatz = w.n; s.phase = 'muschelwahl'; break;
      case 'muschel': { const perle = z(3); sag('muschel', { k: w.k, perle, gut: perle === w.k }); if (perle === w.k) fluss(-1, i, 3 * s.einsatz, 'gewinn'); weiter(); break; }
      case 'strudel': { const von = p.pos; p.pos = w.f; sag('treib', { von }); lande(); break; }
      case 'verkauf': { const n = Math.ceil(wert(s, w.f) / 2); s.f[w.f] = [-1, 0]; fluss(-1, i, n, 'notverkauf'); begleiche(); break; }
    }
    return ev;
  }
  const R = { FELDER, HAEUSER, NACHBARN, KARTEN, N, START, LOHN, LANDE, ZAEHNE, HAKEN, PASCH, ETAGEN, PROVISION, SAETZE, neu, optionen, mach, revier, miete, mieteFuer, wert, meine, mieten, besitz, vermoegen, ziele, mindest, saat(fn) { zufall = fn; } };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
