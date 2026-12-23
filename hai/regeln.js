/* Grundstückshai: alle Regeln, ohne Oberfläche. Der Spielstand `s` ist reines JSON.
   optionen(s) nennt, was s.wer gerade darf; mach(s, z) führt es aus und liefert die Ereignisse zum Zeigen. */
(() => {
  // Zahlen zum Drehen
  const START = 36, LOHN = 9, LANDE = 5, ZAEHNE = 2, HAKEN = 4, PASCH = 3, ETAGEN = 2, PROVISION = 4, SAETZE = [3, 6, 10], SOFORT = 1.3, AUSGLEICH = 1, REVIER_MAX = 5, BLAU = 2, SAEGE = 1, WAL = 5, GROSS = 5;
  const PREIS = { 2: 8, 3: 11, 4: 14, 5: 18 }, ETAGE = { 2: 5, 3: 7, 4: 9, 5: 11 };
  const HAEUSERARTEN = [
    { g: 2, bild: 'dose', name: 'Dosenbude' }, { g: 2, bild: 'fass', name: 'Fasslstube' }, { g: 3, bild: 'kanne', name: 'Teekannenvilla' }, { g: 2, bild: 'stiefel', name: 'Stiefelheim' },
    { g: 3, bild: 'koffer', name: 'Kofferloft' }, { g: 3, bild: 'glas', name: 'Glashaus' }, { g: 5, bild: 'uboot', name: 'U-Boot-Penthouse' }, { g: 3, bild: 'toaster', name: 'Toasterduplex' },
    { g: 4, bild: 'wasch', name: 'Waschküche' }, { g: 4, bild: 'helm', name: 'Helmhaus' }, { g: 5, bild: 'wrack', name: 'Wrack Royal' }, { g: 4, bild: 'wanne', name: 'Wannenbad' },
    { g: 3, bild: 'zelle', name: 'Telefonzelle' }, { g: 4, bild: 'klavier', name: 'Klavierhaus' },
    { g: 2, bild: 'laterne', name: 'Laternenhütte' }, { g: 3, bild: 'hut', name: 'Zylindersuite' }, { g: 4, bild: 'radio', name: 'Radiostudio' }, { g: 5, bild: 'uhr', name: 'Kuckucksschloss' },
  ];
  const SONDER = { start: 'Muschelbank', post: 'Flaschenpost', haken: 'Angelhaken', strudel: 'Strudel', muschel: 'Muschelspiel' };
  // Drei Bretter: je ein geschlossener Weg über alle Felder (Spalte und Zeile), dazu wo die Sonderfelder liegen.
  // Zuerst mit 4 x 5 Feldern, danach dieselben drei mit 4 x 6 für fünf und sechs Haie.
  const BRETTER = [
    { name: 'Schlangenriff', weg: '04 03 02 12 11 01 00 10 20 30 31 21 22 32 33 34 24 23 13 14', sonder: { 0: 'start', 3: 'post', 6: 'haken', 9: 'strudel', 13: 'muschel', 16: 'post' } },
    { name: 'Seegraben', weg: '00 10 20 30 31 32 33 34 24 23 22 21 11 12 13 14 04 03 02 01', sonder: { 0: 'start', 3: 'post', 6: 'haken', 9: 'strudel', 13: 'muschel', 16: 'post' } },
    { name: 'Korallenlabyrinth', weg: '00 10 11 21 20 30 31 32 22 23 33 34 24 14 04 03 13 12 02 01', sonder: { 0: 'start', 4: 'strudel', 7: 'haken', 11: 'post', 14: 'muschel', 17: 'post' } },
    { name: 'Schlangenriff', weg: '05 04 03 13 12 02 01 00 10 11 21 20 30 31 32 22 23 33 34 35 25 24 14 15', sonder: { 0: 'start', 4: 'post', 7: 'haken', 11: 'strudel', 14: 'post', 19: 'muschel' } },
    { name: 'Seegraben', weg: '00 10 20 30 31 32 33 34 35 25 24 23 22 21 11 12 13 14 15 05 04 03 02 01', sonder: { 0: 'start', 3: 'post', 8: 'haken', 12: 'strudel', 16: 'post', 19: 'muschel' } },
    { name: 'Korallenlabyrinth', weg: '00 10 20 30 31 21 11 12 22 32 33 23 13 14 24 34 35 25 15 05 04 03 02 01', sonder: { 0: 'start', 3: 'post', 8: 'strudel', 12: 'haken', 16: 'post', 19: 'muschel' } },
  ];
  // Jeder Hai kann etwas Eigenes; die Nummer ist seine Farbe.
  const KANN = [
    { kurz: 'baut zum halben Preis', text: 'Hammerhai stockt Häuser zum halben Preis auf.' },
    { kurz: `holt ${BLAU} Kies mehr Lohn`, text: 'Blauhai ist flott und holt an der Muschelbank 2 Kies mehr Lohn.' },
    { kurz: 'kassiert 1 mehr Miete', text: 'Zitronenhai kassiert bei jeder Miete 1 Kies mehr.' },
    { kurz: `bekommt bei jedem Hauskauf ${SAEGE} zurück`, text: `Sägehai sägt am Preis und bekommt bei jedem Hauskauf ${SAEGE} Kies zurück.` },
    { kurz: 'gewinnt beim Zocken schon ab 3', text: 'Koboldhai hat Glück: Zockt er um die Miete, gewinnt er schon ab 3.' },
    { kurz: `startet mit ${WAL} Kies mehr`, text: `Walhai ist ein großes Tier und startet mit ${WAL} Kies mehr.` },
  ];
  // Meeresnachrichten gelten eine ganze Runde lang für alle.
  const NEWS = [
    { id: 'touristen', titel: 'Hochsaison', kurz: 'Mieten doppelt', text: 'Die Touristen kommen! Diese Runde sind alle Mieten doppelt.' },
    { id: 'ebbe', titel: 'Ebbe', kurz: 'Mieten halb', text: 'Kaum Wasser, kaum Gäste. Diese Runde sind alle Mieten nur halb so hoch.' },
    { id: 'ausverkauf', titel: 'Ausverkauf', kurz: 'Häuser billiger', text: 'Die Bank braucht Kies. Sofort kaufen kostet diese Runde nur den Richtpreis, Auktionen starten bei 1.' },
    { id: 'bauboom', titel: 'Bauboom', kurz: 'Bauen halb so teuer', text: 'Beton schwimmt vorbei. Aufstocken kostet diese Runde die Hälfte.' },
    { id: 'zahltag', titel: 'Zahltag', kurz: 'Lohn doppelt', text: 'Die Muschelbank ist spendabel. Diese Runde gibt es doppelten Lohn.' },
    { id: 'sturm', titel: 'Sturmflut', kurz: 'Ein Stockwerk weg', text: 'Es kracht! Das Haus mit der höchsten Miete verliert ein Stockwerk.' },
    { id: 'zahnfee', titel: 'Zahnfee', kurz: 'Ein Zahn für jeden', text: 'Die Zahnfee war da. Jeder Hai bekommt einen Zahn dazu.' },
  ];
  // Das gerade aufgelegte Brett. lege() tauscht den Inhalt aus, die Listen selbst bleiben dieselben.
  const FELDER = [], HAEUSER = [], NACHBARN = [], anzahl = () => FELDER.length;
  let liegt = '';
  /** brett = { k: Nummer in BRETTER, h: Reihenfolge der Häuser } */
  function lege(brett) {
    const kenn = JSON.stringify(brett); if (kenn === liegt) return; liegt = kenn;
    const B = BRETTER[brett.k]; let n = 0; FELDER.length = HAEUSER.length = NACHBARN.length = 0;
    B.weg.split(' ').forEach((o, i) => {
      const art = B.sonder[i], x = Number(o[0]), y = Number(o[1]);
      if (art) FELDER.push({ x, y, art, name: SONDER[art], preis: 0, etage: 0 });
      else { const H = HAEUSERARTEN[brett.h[n++]], preis = PREIS[H.g]; HAEUSER.push(i); FELDER.push({ x, y, ...H, preis, etage: ETAGE[H.g], sofort: Math.ceil(preis * SOFORT) }); }
    });
    for (const a of FELDER) NACHBARN.push(HAEUSER.filter((j) => a.g && Math.abs(a.x - FELDER[j].x) + Math.abs(a.y - FELDER[j].y) === 1));
  }
  const ERSTES = { k: 0, h: HAEUSERARTEN.map((_, i) => i) }; // so lag das erste Brett, für alte Spielstände
  const KARTEN = [
    { id: 'fund', text: 'Du findest eine Kiesgrube. Nimm 6.' },
    { id: 'erbe', text: 'Tante Rochen vererbt dir 10.' },
    { id: 'strafe', text: 'Im Korallenriff geparkt. Zahl 5.' },
    { id: 'dach', text: 'Sturmschäden: Zahl 2 für jedes deiner Häuser.' },
    { id: 'handel', text: 'Ein Makler zahlt dir 2 für jedes deiner Häuser.' },
    { id: 'reich', text: 'Vermögenssteuer. Zahl ein Viertel von deinem Kies.' },
    { id: 'nochmal', text: 'Volle Strömung! Du darfst gleich noch einmal würfeln.' },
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

  /** wie: { brett: 0 bis 2 oder null für Zufall, news: false schaltet die Meeresnachrichten ab, stark: 0 bis 2 für die Bots } */
  function neu(sitze, runden, wie = {}) {
    const sp = []; sitze.forEach((art, farbe) => { if (art) sp.push({ farbe, bot: art === 'bot', geld: START + (farbe === 5 ? WAL : 0), pos: 0, zaehne: ZAEHNE, haken: false, st: { miete: 0, zock: 0, biss: 0, gebot: 0 } }); });
    const erster = z(sp.length); sp.forEach((p, i) => { p.geld += AUSGLEICH * ((i - erster + sp.length) % sp.length); }); // wer später drankommt, startet mit etwas mehr
    const brett = { k: (wie.brett >= 0 && wie.brett < 3 ? wie.brett : z(3)) + (sp.length >= GROSS ? 3 : 0), h: mische(HAEUSERARTEN.map((_, i) => i)) }; lege(brett);
    return { v: 2, brett, stark: wie.stark === undefined ? 1 : wie.stark, mitNews: wie.news !== false, news: null, zeitung: [], runden, runde: 1, sp, erster, dran: erster, wer: erster, phase: 'wurf', f: FELDER.map(() => [-1, 0]), stapel: [], wurf: null, a: null, schuld: null };
  }
  const revier = (s, i) => {
    const wem = s.f[i][0]; if (wem < 0) return [i];
    const da = [i]; for (const k of da) for (const n of NACHBARN[k]) if (s.f[n][0] === wem && !da.includes(n)) da.push(n);
    return da;
  };
  const faktor = (s, i) => Math.min(REVIER_MAX, revier(s, i).length) + s.f[i][1];
  /** Miete ohne die Nachrichten der Runde, so zählt sie auch in der Schlussabrechnung. */
  const grundmiete = (s, i) => FELDER[i].g * faktor(s, i) + (s.f[i][0] >= 0 && s.sp && s.sp[s.f[i][0]].farbe === 2 ? 1 : 0);
  const miete = (s, i) => { const m = grundmiete(s, i); return s.news === 'touristen' ? 2 * m : s.news === 'ebbe' ? Math.ceil(m / 2) : m; };
  const sofort = (s, i) => (s.news === 'ausverkauf' ? FELDER[i].preis : FELDER[i].sofort);
  const etage = (s, i, p) => Math.ceil(FELDER[i].etage * (s.sp[p].farbe === 0 ? .5 : 1) * (s.news === 'bauboom' ? .5 : 1));
  const lohn = (s, p) => (LOHN + (s.sp[p].farbe === 1 ? BLAU : 0)) * (s.news === 'zahltag' ? 2 : 1);
  const wert = (s, i) => FELDER[i].preis + s.f[i][1] * FELDER[i].etage;
  const meine = (s, p) => HAEUSER.filter((i) => s.f[i][0] === p);
  const mieten = (s, p) => meine(s, p).reduce((a, i) => a + grundmiete(s, i), 0);
  const besitz = (s, p) => meine(s, p).reduce((a, i) => a + wert(s, i), 0);
  const vermoegen = (s, p) => s.sp[p].geld + besitz(s, p);
  /** Miete, die Spieler p auf Feld i nehmen könnte, wenn es ihm gehörte. */
  const mieteFuer = (s, i, p) => { const alt = s.f[i][0]; s.f[i][0] = p; const m = miete(s, i); s.f[i][0] = alt; return m; };
  const ziele = (s) => { const [a, b] = s.wurf; return b ? [...new Set([a, b, a + b])].sort((x, y) => x - y) : [a]; };
  const zockAb = (s, p) => (s.sp[p].farbe === 4 ? 3 : 4);
  /** Kurze und lange Partie; mit vielen Haien weniger Runden. */
  const runden = (haie, lang) => (haie >= GROSS ? (lang ? 8 : 6) : lang ? 12 : 8);
  const start = (s, i) => (s.news === 'ausverkauf' ? 1 : Math.ceil(FELDER[i].preis / 2));
  const mindest = (s) => s.a.hoch < 0 ? s.a.start : s.a.gebot + 1;

  function optionen(s) {
    const p = s.sp[s.wer], o = [];
    switch (s.phase) {
      case 'wurf': o.push({ t: 'wurf' }); if (p.haken && p.geld >= HAKEN) o.push({ t: 'schnitt' }); break;
      case 'zug': for (const n of ziele(s)) o.push({ t: 'geh', n }); break;
      case 'angebot': if (p.geld >= sofort(s, p.pos)) o.push({ t: 'kauf' }); o.push({ t: 'auktion' }); break;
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
    lege(s.brett);
    if (!erlaubt(s, w)) throw new Error('Geht nicht: ' + s.phase + ' ' + JSON.stringify(w));
    const ev = [], p = s.sp[s.wer], i = s.wer;
    // Jedes Ereignis trägt ein Bild des Stands, damit die Oberfläche Schritt für Schritt nachziehen kann.
    const sag = (e, d = {}) => ev.push({ e, wer: i, ...d, bild: { geld: s.sp.map((q) => q.geld), pos: s.sp.map((q) => q.pos), zaehne: s.sp.map((q) => q.zaehne), haken: s.sp.map((q) => q.haken), f: s.f.map((q) => q.slice()), news: s.news } });
    const fluss = (von, an, n, grund, f) => { if (n <= 0) return; if (von >= 0) s.sp[von].geld -= n; if (an >= 0) s.sp[an].geld += n; sag('kies', { von, an, n, grund, f }); };
    const rabatt = (j) => { if (s.sp[j].farbe === 3) fluss(-1, j, SAEGE, 'rabatt'); };
    const weiter = () => {
      s.phase = 'wurf'; s.wurf = null; s.a = null; s.schuld = null; s.dran = (s.dran + 1) % s.sp.length;
      if (s.dran === s.erster && ++s.runde > s.runden) {
        s.phase = 'ende'; s.runde = s.runden; s.news = null;
        s.schluss = s.sp.map((q, k) => ({ i: k, kies: q.geld, haus: besitz(s, k), miete: mieten(s, k), summe: vermoegen(s, k) + mieten(s, k) })).sort((a, b) => b.summe - a.summe || b.kies - a.kies);
        sag('ende'); return;
      }
      s.wer = s.dran;
      if (s.dran === s.erster) { s.news = null; if (s.mitNews && s.runde % 2 === 0) nachricht(); sag('runde', { n: s.runde }); }
    };
    const nachricht = () => {
      if (!s.zeitung.length) s.zeitung = mische(NEWS.map((_, k) => k));
      const k = s.zeitung.pop(), id = NEWS[k].id; let f = -1;
      if (id === 'sturm') { // trifft es niemanden, kommt gleich die nächste Meldung
        for (const h of HAEUSER) if (s.f[h][1] && (f < 0 || grundmiete(s, h) > grundmiete(s, f))) f = h;
        if (f < 0) return nachricht(); s.f[f][1]--;
      }
      if (id === 'zahnfee') s.sp.forEach((q) => { q.zaehne++; });
      s.news = id; sag('news', { k, f });
    };
    /** Forderung an den Spieler am Zug. Reicht der Kies nicht, muss erst ein Haus weg. */
    const fordere = (an, n, danach) => { s.schuld = { an, n, danach }; begleiche(); };
    const begleiche = () => {
      const { an, n, danach } = s.schuld;
      if (s.sp[i].geld < n && meine(s, i).length) { if (s.phase !== 'not') sag('not', { n }); s.phase = 'not'; return; }
      const zahl = Math.min(n, s.sp[i].geld), klamm = zahl < n; if (an >= 0) s.sp[an].st.miete += zahl; s.schuld = null; fluss(i, an, zahl, 'schuld'); if (klamm) sag('blank');
      if (danach === 'biss' && s.phase !== 'not' && p.zaehne > 0 && p.geld >= wert(s, p.pos)) { s.phase = 'biss'; return; }
      weiter();
    };
    const lande = () => {
      const f = p.pos, F = FELDER[f], wem = s.f[f][0];
      if (F.g) {
        if (wem < 0) s.phase = 'angebot';
        else if (wem === i) { if (s.f[f][1] < ETAGEN && p.geld >= etage(s, f, i)) s.phase = 'ausbau'; else { sag('daheim', { f }); weiter(); } }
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
      else if (id === 'handel') fluss(-1, i, 2 * meine(s, i).length);
      else if (id === 'reich') fluss(i, -1, Math.floor(p.geld / 4), 'schuld');
      else if (id === 'nochmal') { s.phase = 'wurf'; s.wurf = null; return; }
      else if (id === 'feier') s.sp.forEach((q, j) => { if (j !== i) fluss(j, i, Math.min(3, q.geld)); });
      else if (id === 'zahn') { p.zaehne++; sag('zahn'); }
      else if (id === 'start') { const von = p.pos; p.pos = 0; sag('treib', { von }); fluss(-1, i, lohn(s, i) + LANDE, 'lohn'); }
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
      if (s.a.hoch >= 0) { const q = s.sp[s.a.hoch].st; q.gebot = Math.max(q.gebot, s.a.gebot); }
      const a = s.a, f = a.f, alt = s.f[f][0], g = a.hoch, n = a.gebot; s.wer = a.von;
      if (g < 0) { sag('liegt', { f }); return weiter(); }
      sag('hammer', { f, wer: g, n, art: a.art, haelt: g === alt });
      if (a.art === 'biss') {
        if (g === alt) fluss(g, -1, Math.ceil(n / 2), 'wehr', f); else { s.f[f][0] = g; fluss(g, alt, n, 'kauf'); rabatt(g); sag('besitz', { f, wer: g }); }
      } else {
        s.f[f][0] = g; fluss(g, -1, n, 'kauf'); rabatt(g); sag('besitz', { f, wer: g });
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
        const von = p.pos; p.pos = (von + w.n) % anzahl(); sag('geh', { von, n: w.n });
        if (von + w.n >= anzahl()) fluss(-1, i, lohn(s, i), 'lohn'); lande(); break;
      }
      case 'kauf': s.f[p.pos][0] = i; fluss(i, -1, sofort(s, p.pos), 'kauf'); rabatt(i); sag('besitz', { f: p.pos }); weiter(); break;
      case 'auktion': auktion('frei', p.pos, s.sp.map((_, k) => k), start(s, p.pos)); reihum(i); break;
      case 'ausbau': { const n = etage(s, p.pos, i); s.f[p.pos][1]++; fluss(i, -1, n, 'bau', p.pos); }; sag('bau', { f: p.pos }); weiter(); break;
      case 'gratis': s.f[w.f][1]++; sag('bau', { f: w.f }); weiter(); break;
      case 'lass': weiter(); break;
      case 'zahl': fordere(s.f[p.pos][0], miete(s, p.pos), 'biss'); break;
      case 'zock': {
        p.st.zock++;
        const wurf = 1 + z(6), gut = wurf >= zockAb(s, i); sag('zock', { w: wurf, gut });
        fordere(s.f[p.pos][0], gut ? 0 : 2 * miete(s, p.pos), 'biss'); break;
      }
      case 'biss': {
        const f = p.pos, alt = s.f[f][0]; p.zaehne--; p.st.biss++; auktion('biss', f, [i, alt], wert(s, f));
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
  /** Titel für die Schlusstafel, höchstens einer je Hai. */
  function titel(s) {
    const t = {}; for (const [k, name, ab] of [['miete', 'Miethai', 10], ['biss', 'Beißer', 2], ['gebot', 'Großmaul', 12], ['zock', 'Zocker', 2]]) {
      const l = s.sp.map((p, i) => [p.st[k], i]).filter(([n, i]) => n >= ab && !t[i]).sort((a, b) => b[0] - a[0]); if (l.length) t[l[0][1]] = { name, k, n: l[0][0] };
    } return t;
  }
  /** Bringt einen gespeicherten Stand auf den heutigen Aufbau und legt sein Brett auf. */
  function lade(s) {
    if (!s || (s.v !== 1 && s.v !== 2)) return null;
    if (s.v === 1) { Object.assign(s, { v: 2, brett: ERSTES, stark: 1, mitNews: true, news: null, zeitung: [] }); s.sp.forEach((p) => { p.st = { miete: 0, zock: 0, biss: 0, gebot: 0 }; }); }
    lege(s.brett); return s;
  }
  lege(ERSTES);
  const R = { BRETTER, KANN, NEWS, lege, lade, titel, faktor, grundmiete, sofort, etage, lohn, start, zockAb, runden, GROSS, HAEUSERARTEN, REVIER_MAX, FELDER, HAEUSER, NACHBARN, KARTEN, get N() { return anzahl(); }, START, LOHN, LANDE, ZAEHNE, HAKEN, PASCH, ETAGEN, PROVISION, SAETZE, neu, optionen, mach, revier, miete, mieteFuer, wert, meine, mieten, besitz, vermoegen, ziele, mindest, saat(fn) { zufall = fn; } };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
