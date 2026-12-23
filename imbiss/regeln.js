/* Die Regeln von Extrawurst, ohne Oberfläche. Läuft im Browser (window.Regeln) und in node (test/simulate.js).
   Alle Zeiten in Sekunden. Oben stehen die Zahlen zum Drehen. */
(() => {
  /* Was auf dem Tablett liegen kann. preis in Euro */
  const DING = {
    w: { name: 'Wurst', preis: 3 }, r: { name: 'rohe Wurst', preis: 4 }, k: { name: 'Kohlewurst', preis: 5 },
    p: { name: 'Pommes', preis: 3 }, l: { name: 'Limo', preis: 2 }, s: { name: 'Semmel', preis: 1 },
    t: { name: 'Ketchup', preis: 1 }, m: { name: 'Senf', preis: 1 }, g: { name: 'Gurkerl', preis: 1 }, z: { name: 'Zwiebel', preis: 1 },
  };
  /* Herdstellen: fertig ab, verdorben ab, brennt ab */
  const HERD = { grill: { n: 4, zeit: [5.5, 13, 18], gibt: 'w' }, fritt: { n: 2, zeit: [4.5, 11, 16], gibt: 'p' }, zapf: { n: 1, zeit: [2.5, 5, 1e9], gibt: 'l' } };
  const NACHBAR = [[1, 2], [0, 3], [0, 3], [1, 2]]; // Grill, zwei mal zwei
  const PLATZ_AUFM_TABLETT = 6, RUF = 5, RUHE = 1.65, BRAND = 3, OMA_TEMPO = 2;

  /* geduld: Sekunden, lohn: Faktor auf den Preis */
  const GAST = {
    gast: { geduld: 34, lohn: 1 },
    oma: { geduld: 48, lohn: 1.2, regel: 'Oma Erna bestellt sehr, sehr langsam. Unterbrechen geht nicht.', name: 'Oma Erna' },
    wankel: { geduld: 38, lohn: 1.2, regel: 'Herr Wankelmut überlegt es sich mittendrin anders.', name: 'Herr Wankelmut' },
    dackel: { geduld: 40, lohn: 1.1, regel: 'Das ist kein Herr. Das sind drei Dackel im Mantel, und jeder will eine Wurst.', name: 'Herr Wauwau' },
    geist: { geduld: 30, lohn: 1, regel: 'Das Gespenst will nichts. Gib ihm ein leeres Tablett.', name: 'Das Gespenst' },
    vampir: { geduld: 34, lohn: 1.2, regel: 'Graf Zahnlos will die Wurst roh. Nimm sie früh vom Grill.', name: 'Graf Zahnlos' },
    drache: { geduld: 46, lohn: 1.2, regel: 'Drache Dietmar isst nur Verkohltes. Lass eine Wurst schwarz werden.', name: 'Drache Dietmar' },
    pruefer: { geduld: 36, lohn: 1, regel: 'Der Prüfer schaut beim Servieren auf den Dreck. Erst wischen, dann servieren.', name: 'Der Prüfer' },
    zweikopf: { geduld: 46, lohn: 1.4, regel: 'Die Zwillinge bestellen für zwei Köpfe, zahlen aber auch so.', name: 'Die Zwillinge' },
    diva: { geduld: 32, lohn: 2, regel: 'Die Operndiva singt, bis sie Essen hat. Dabei wackelt die ganze Bude.', name: 'Die Diva' },
    alien: { geduld: 40, lohn: 1.5, regel: 'Das Alien will zur Wurst alles aus der unteren Reihe, außer dem Durchgestrichenen.', name: 'Glorp' },
  };

  /* Zutaten in der Reihenfolge der Knöpfe: oben vier, unten vier */
  const ORTE = [
    { id: 'bahnhof', name: 'Gleis 7', text: 'Alle haben Hunger und keiner hat Zeit.', zutaten: 'wstm', gaeste: { gast: 6, oma: 2 }, pannen: ['klecks', 'taube'], luft: [3, 7], panne: [15, 21], menge: 3, geduld: 1.15 },
    { id: 'freibad', name: 'Freibad', text: 'Pommes, Chlor und nasse Geldscheine.', zutaten: 'wpstm', gaeste: { gast: 6, wankel: 2, dackel: 2 }, pannen: ['klecks', 'taube', 'flucht'], luft: [3, 6.5], panne: [12, 18], menge: 4, geduld: 1.08 },
    { id: 'geisterbahn', name: 'Geisterbahn', text: 'Die Kundschaft ist zum Teil verstorben.', zutaten: 'wpstmg', gaeste: { gast: 4, geist: 2, vampir: 2, drache: 2, oma: 1 }, pannen: ['strom', 'klecks', 'flucht'], luft: [2.5, 6], panne: [11, 16], menge: 4, geduld: 1.05 },
    { id: 'finanzamt', name: 'Finanzamt', text: 'Hier prüft man auch die Serviette.', zutaten: 'wpstmgz', gaeste: { gast: 4, pruefer: 2, zweikopf: 2, wankel: 2 }, pannen: ['klecks', 'umraeumen', 'taube', 'strom'], luft: [2.5, 5.5], panne: [10, 15], menge: 4, geduld: 1.03 },
    { id: 'opernball', name: 'Opernball', text: 'Frack, Tüll und Senf auf beidem.', zutaten: 'wpstmgz', gaeste: { gast: 3, diva: 2, oma: 1, zweikopf: 2, vampir: 1, dackel: 1 }, pannen: ['hitze', 'klecks', 'flucht', 'umraeumen', 'taube'], luft: [2, 5], panne: [9, 14], menge: 5, geduld: 1 },
    { id: 'mond', name: 'Mond', text: 'Der letzte Imbiss vor dem Nichts.', zutaten: 'wpstmgz', gaeste: { gast: 2, alien: 3, geist: 1, drache: 1, pruefer: 1, diva: 1, zweikopf: 1, wankel: 1 }, pannen: ['schweben', 'strom', 'klecks', 'hitze', 'flucht'], luft: [2, 4.5], panne: [8, 13], menge: 5, geduld: 1 },
  ];
  /* Euro je Sekunde Schicht für einen, zwei, drei Sterne; eingestellt mit test/simulate.js */
  const TEMPO = [[0.55, 1.1, 1.6], [0.5, 0.9, 1.45], [0.5, 0.9, 1.45], [0.5, 0.9, 1.45], [0.5, 0.95, 1.5], [0.55, 1, 1.6]];
  /* Schichten und ihre Länge je Zahl der Leute */
  const PLAN = { 1: [5, 30], 2: [6, 30], 3: [6, 30], 4: [8, 28], 5: [10, 24], 6: [12, 22] };

  /* Mitbringsel: Wer übernimmt, sucht sich eines von zweien aus. Es wirkt nur in dieser Schicht. */
  const EXTRA = {
    asbest: { name: 'Feste Alufolie', text: 'In deiner Schicht verkohlt nichts.' },
    charme: { name: 'Gratis-Zahnstocher', text: 'Alle Wartenden haben wieder volle Geduld.' },
    turbo: { name: 'Föhn', text: 'Grill und Fritteuse werden doppelt so schnell fertig.' },
    putz: { name: 'Mamas Putzfetzen', text: 'Flecken, Feuer und Tauben sind sofort weg.' },
    trink: { name: 'Hundeblick', text: 'Doppeltes Trinkgeld in deiner Schicht.' },
    glueck: { name: 'Vierblättriges Kleeblatt', text: 'In deiner Schicht passiert keine neue Panne.' },
    vorrat: { name: 'Vorgebratenes', text: 'Auf jedem freien Grillplatz liegt schon eine Wurst.' },
    dauer: { name: 'Falsch gestellte Uhr', text: 'Deine Schicht dauert 8 Sekunden länger.' },
  };
  /* Ausrüstung, für Sterne, bleibt für immer */
  const ZEUG = [
    { id: 'eule', name: 'Plastik-Eule', text: 'Tauben trauen sich nicht mehr her.', preis: 1 },
    { id: 'stuhl', name: 'Klappstühle', text: 'Alle warten 15 Prozent länger.', preis: 2 },
    { id: 'rost', name: 'Gnädiger Grill', text: 'Fertiges bleibt länger gut, bevor es verkohlt.', preis: 2 },
    { id: 'zange', name: 'Doppelzange', text: 'Ein Tipp legt zwei Würste auf den Grill.', preis: 3 },
    { id: 'schwein', name: 'Trauriges Sparschwein', text: 'Die Hälfte mehr Trinkgeld.', preis: 3 },
    { id: 'plakat', name: 'Gefälschte Urkunde', text: 'Ihr startet mit einem Herz mehr.', preis: 4 },
  ];

  let zufall = Math.random;
  const zw = (a, b) => a + zufall() * (b - a), aus = (l) => l[Math.floor(zufall() * l.length)];
  const misch = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const gewichtet = (o) => { let x = zufall() * Object.values(o).reduce((a, b) => a + b); for (const k in o) if ((x -= o[k]) < 0) return k; return Object.keys(o)[0]; };
  const ort = (s) => ORTE[s.ort], hat = (s, z) => s.zeug.includes(z), sag = (s, t, d) => s.ev.push({ t, ...d });
  const statistik = () => ({ geld: 0, bedient: 0, falsch: 0, verloren: 0, verkohlt: 0, brand: 0, geloescht: 0, gewischt: 0, tauben: 0, gefangen: 0, muell: 0 });
  const ich = (s) => s.stat[s.dran];

  function neu(o, leute, zeug = [], rnd) {
    if (rnd) zufall = rnd;
    const [n, dauer] = PLAN[leute], P = ORTE[o], sek = n * dauer;
    const s = {
      ort: o, leute, zeug: [...zeug], schicht: 0, schichten: n, dauer, rest: dauer, dran: 0, phase: 'uebergabe', extra: null, wahl: [],
      ruf: RUF + (zeug.includes('plakat') ? 1 : 0), geld: 0, ziele: TEMPO[o].map((x) => Math.round(x * sek / 5) * 5),
      gaeste: [null, null, null], luft: [0.6, 3, 8], nr: 0, zuletzt: '',
      grill: Array(4).fill(null), fritt: Array(2).fill(null), zapf: [null], tablett: [], flecken: [],
      taube: null, flucht: null, dunkel: 0, hitze: 0, schweben: 0, ordnung: [...P.zutaten], panne: zw(9, 12),
      stat: Array.from({ length: leute }, statistik), ev: [],
    };
    s.ruf0 = s.ruf; s.wahl = biete(s); return s;
  }

  /** Zwei Mitbringsel, die gerade etwas bringen können. */
  function biete(s) {
    const geht = Object.keys(EXTRA).filter((e) => e !== s.zuletzt && (e !== 'putz' || s.flecken.length || brennt(s) || s.taube) && (e !== 'charme' || s.gaeste.some((g) => g && g.geduld < g.voll * 0.7)) && (e !== 'vorrat' || s.grill.filter((x) => !x).length > 1));
    return misch(geht).slice(0, 2);
  }
  const brennt = (s) => [...s.grill, ...s.fritt].some((x) => x && x.brand);

  function beginne(s, extra) {
    s.phase = 'schicht'; s.extra = extra; s.zuletzt = extra; s.rest = s.dauer; s.wahl = [];
    if (extra === 'dauer') s.rest += 8;
    if (extra === 'charme') s.gaeste.forEach((g) => { if (g) g.geduld = g.voll; });
    if (extra === 'putz') { s.flecken = []; s.taube = null; s.grill = s.grill.map((x) => (x && x.brand ? null : x)); s.fritt = s.fritt.map((x) => (x && x.brand ? null : x)); }
    if (extra === 'vorrat') s.grill = s.grill.map((x) => x || { t: HERD.grill.zeit[0] - 1.5 });
  }

  function bestellung(s, art) {
    const Z = ort(s).zutaten, soßen = misch([...'tmgz'].filter((x) => Z.includes(x)));
    if (art === 'geist') return [];
    if (art === 'dackel') return ['w', 'w', 'w'];
    if (art === 'vampir') return ['r', aus(['t', 's']), ...(zufall() < 0.4 ? ['l'] : [])];
    if (art === 'drache') return ['k', ...(zufall() < 0.5 ? ['l'] : []), soßen[0]];
    if (art === 'alien') return ['w', ...[...'tmgz'].filter((x) => x !== soßen[0])];
    if (art === 'pruefer') return zufall() < 0.5 ? ['l', 's'] : ['w', 's'];
    if (art === 'zweikopf') return ['w', 'w', 's', soßen[0], Z.includes('p') && zufall() < 0.5 ? 'p' : 'l'];
    const n = 2 + Math.floor(zufall() * (ort(s).menge - 1)), l = [];
    if (Z.includes('p') && zufall() < 0.4) { l.push('p'); l.push(zufall() < 0.3 ? 'w' : soßen.pop()); } else { l.push('w'); l.push(zufall() < 0.65 ? 's' : soßen.pop()); }
    const mehr = misch([...soßen, 'l', ...(l.includes('s') ? [] : ['s'])]);
    while (l.length < Math.max(n, art === 'oma' || art === 'wankel' ? 3 : 2) && mehr.length) l.push(mehr.pop());
    return l;
  }

  function komm(s, i) {
    const da = s.gaeste.filter(Boolean).map((g) => g.art), topf = { ...ort(s).gaeste };
    da.forEach((a) => { if (a !== 'gast') delete topf[a]; }); // jede Berühmtheit nur einmal zugleich
    if (s.nr < 2) for (const k in topf) if (k !== 'gast') delete topf[k];
    const art = gewichtet(topf), G = GAST[art], voll = G.geduld * RUHE * ort(s).geduld * (hat(s, 'stuhl') ? 1.15 : 1);
    s.gaeste[i] = { id: ++s.nr, art, form: Math.floor(zufall() * 1e6), will: bestellung(s, art), sagt: art === 'oma' ? 1 : 9, alter: 0, geduld: voll, voll, wende: art === 'wankel' ? zw(6, 9) : 0 };
    sag(s, 'kommt', { i, art });
  }

  function geh(s, i) { s.gaeste[i] = null; s.luft[i] = zw(...ort(s).luft); }

  function minusRuf(s, grund) { s.ruf--; sag(s, 'ruf', { grund }); if (s.ruf <= 0) { s.ruf = 0; s.phase = 'ende'; sag(s, 'ende'); } }

  function panne(s) {
    const da = { klecks: s.flecken.length > 4, taube: s.taube || hat(s, 'eule'), strom: s.dunkel, flucht: s.flucht || !s.grill.some((x) => x && x.t < HERD.grill.zeit[1] && !x.brand), umraeumen: false, hitze: s.hitze > 0, schweben: s.schweben > 0 };
    const p = aus(ort(s).pannen.filter((x) => !da[x])); if (!p) return;
    if (p === 'klecks') { const n = 2 + (zufall() < 0.4 ? 1 : 0), f = aus('tm'); for (let k = 0; k < n; k++) fleck(s, f); }
    if (p === 'taube') s.taube = { hits: 2, t: 3.5 };
    if (p === 'strom') s.dunkel = 4;
    if (p === 'flucht') { const i = aus(s.grill.map((x, j) => (x && x.t < HERD.grill.zeit[1] && !x.brand ? j : -1)).filter((j) => j >= 0)); s.grill[i] = null; s.flucht = { t: 0, dauer: 6 }; }
    if (p === 'umraeumen') { const vor = s.ordnung.join(''); do { const o = s.ordnung, a = o.filter((x) => 'wps'.includes(x)), b = o.filter((x) => !'wps'.includes(x)); s.ordnung = [...misch(a), ...misch(b)]; } while (s.ordnung.join('') === vor); }
    if (p === 'hitze') s.hitze = 9;
    if (p === 'schweben') s.schweben = 9;
    sag(s, 'panne', { p });
  }
  function fleck(s, farbe, x = zw(0.12, 0.88), y = zw(0.3, 0.94)) { if (s.flecken.length < 7) s.flecken.push({ id: ++s.nr, farbe, x, y, rest: 1, dreh: Math.floor(zw(0, 360)) }); }

  function herd(s, art, dt) {
    const H = HERD[art], strom = s.dunkel && art !== 'grill';
    s[art].forEach((x, i) => {
      if (!x || strom) return;
      const [gar, aus1, brand] = zeiten(s, art), v = art === 'zapf' ? 1 : (x.t < gar && s.extra === 'turbo' ? 2 : 1) * (s.hitze > 0 && art === 'grill' ? 1.8 : 1), alt = x.t;
      if (x.brand) { if ((x.seit += dt) > 6) { x.seit = 0; if (art === 'grill') { const j = NACHBAR[i].find((k) => s.grill[k] && !s.grill[k].brand); if (j !== undefined) { zuende(s, 'grill', j); } } } return; }
      x.t += dt * v;
      if (s.extra === 'asbest' && art !== 'zapf') x.t = Math.min(x.t, Math.max(alt, aus1 - 1));
      if (alt < gar && x.t >= gar) sag(s, 'gar', { art, i });
      if (alt < aus1 && x.t >= aus1) { if (art === 'zapf') { fleck(s, 'l', zw(0.6, 0.9), zw(0.55, 0.7)); sag(s, 'ueber'); } else { ich(s).verkohlt++; sag(s, 'kohle', { art, i }); } }
      if (alt < brand && x.t >= brand) zuende(s, art, i);
    });
  }
  function zuende(s, art, i) { Object.assign(s[art][i], { brand: BRAND, seit: 0 }); ich(s).brand++; sag(s, 'feuer', { art, i }); }
  const zeiten = (s, art) => { const [a, b, c] = HERD[art].zeit, m = hat(s, 'rost') && art !== 'zapf' ? 4 : 0; return [a, b + m, c + m]; };
  /** roh, gar, kohle, brand */
  const stufe = (s, art, x) => { const [a, b] = zeiten(s, art); return x.brand ? 'brand' : x.t < a ? 'roh' : x.t < b || art === 'zapf' ? 'gar' : 'kohle'; };

  function takt(s, dt) {
    if (s.phase !== 'schicht') return;
    s.hitze = Math.max(0, s.hitze - dt); s.schweben = Math.max(0, s.schweben - dt);
    for (const a in HERD) herd(s, a, dt);
    const eile = 1 + s.flecken.length * 0.05 + (brennt(s) ? 0.3 : 0);
    for (let i = 0; i < 3 && s.phase === 'schicht'; i++) {
      const g = s.gaeste[i];
      if (!g) { if ((s.luft[i] -= dt) <= 0) komm(s, i); continue; }
      g.alter += dt;
      if (g.art === 'oma' && g.sagt < g.will.length) { const n = 1 + Math.floor(g.alter / OMA_TEMPO); if (n > g.sagt) { g.sagt = n; sag(s, 'oma', { i }); } }
      if (g.wende && g.alter > g.wende) { g.wende = 0; wende(s, g); sag(s, 'wende', { i }); }
      if (g.art === 'diva' && Math.floor(g.alter / 5) > Math.floor((g.alter - dt) / 5)) sag(s, 'sing', { i });
      if ((g.geduld -= dt * eile) <= 0) { const a = g.art; ich(s).verloren++; sag(s, 'weg', { i, art: a }); geh(s, i); s.luft = s.luft.map((x) => x + 3); minusRuf(s, 'weg'); }
    }
    if (s.phase !== 'schicht') return;
    if (s.taube && (s.taube.t -= dt) <= 0) {
      s.taube.t = 3.5;
      if (s.tablett.length) { const [d] = s.tablett.splice(Math.floor(zufall() * s.tablett.length), 1); sag(s, 'geklaut', { d }); } else { s.taube = null; sag(s, 'taubeweg'); }
    }
    if (s.flucht && (s.flucht.t += dt) > s.flucht.dauer) { s.flucht = null; sag(s, 'entkommen'); }
    if (s.extra !== 'glueck' && (s.panne -= dt) <= 0) { panne(s); s.panne = zw(...ort(s).panne); }
    if ((s.rest -= dt) <= 0) {
      s.rest = 0; s.schicht++;
      if (s.schicht >= s.schichten) { s.phase = 'ende'; sag(s, 'ende'); return; }
      s.phase = 'uebergabe'; s.dran = s.schicht % s.leute; s.extra = null; s.wahl = biete(s); sag(s, 'schichtende');
    }
  }

  function wende(s, g) {
    const i = Math.floor(zufall() * g.will.length), neu = [...ort(s).zutaten, 'l'].filter((x) => !g.will.includes(x));
    if (neu.length) { g.will[i] = aus(neu); g.neu = i; }
  }

  const sortiert = (l) => [...l].sort().join('');
  const passt = (g, tablett) => g.sagt >= g.will.length && sortiert(g.will) === sortiert(tablett);

  /** Ein Fingertipp. Gibt true zurück, wenn etwas passiert ist. */
  function tipp(s, was, a, b) {
    if (s.phase !== 'schicht') return false;
    const platz = () => { if (s.tablett.length < PLATZ_AUFM_TABLETT) return true; sag(s, 'voll'); return false; };
    if (was === 'zutat') {
      if (a === 'w' || a === 'p') {
        const art = a === 'w' ? 'grill' : 'fritt'; let n = a === 'w' && hat(s, 'zange') ? 2 : 1, ok = false;
        for (let i = 0; i < s[art].length && n; i++) if (!s[art][i]) { s[art][i] = { t: 0 }; n--; ok = true; }
        sag(s, ok ? 'auflegen' : 'herdvoll', { art }); return ok;
      }
      if (!platz()) return false;
      s.tablett.push(a); sag(s, 'drauf', { d: a }); return true;
    }
    if (was === 'herd') {
      const x = s[a][b];
      if (!x) { if (a === 'zapf') { if (s.dunkel) return false; s.zapf[0] = { t: 0 }; sag(s, 'auflegen', { art: a }); return true; } return tipp(s, 'zutat', a === 'grill' ? 'w' : 'p'); }
      if (x.brand) { x.brand--; if (!x.brand) { s[a][b] = null; ich(s).geloescht++; sag(s, 'geloescht', { art: a, i: b }); } else sag(s, 'puste', { art: a, i: b }); return true; }
      const st = stufe(s, a, x), will = (d) => s.gaeste.some((g) => g && g.will.includes(d));
      let d = HERD[a].gibt;
      if (st === 'roh') { if (a === 'grill' && will('r')) d = 'r'; else { sag(s, 'nochroh', { art: a, i: b }); return false; } }
      if (st === 'kohle') { if (a === 'grill' && will('k')) d = 'k'; else { s[a][b] = null; ich(s).muell++; sag(s, 'muell', { n: 1 }); return true; } }
      if (!platz()) return false;
      s[a][b] = null; s.tablett.push(d); sag(s, 'drauf', { d }); return true;
    }
    if (was === 'tablett') { if (s.tablett[a] === undefined) return false; s.tablett.splice(a, 1); ich(s).muell++; sag(s, 'muell', { n: 1 }); return true; }
    if (was === 'kuebel') { if (!s.tablett.length) return false; const n = s.tablett.length; s.tablett = []; ich(s).muell += n; sag(s, 'muell', { n }); return true; }
    if (was === 'fleck') { const f = s.flecken.find((x) => x.id === a); if (!f) return false; if ((f.rest -= b) <= 0) { s.flecken.splice(s.flecken.indexOf(f), 1); ich(s).gewischt++; sag(s, 'sauber'); } return true; }
    if (was === 'taube') { if (!s.taube) return false; if (--s.taube.hits <= 0) { s.taube = null; ich(s).tauben++; sag(s, 'verscheucht'); } else sag(s, 'gurr'); return true; }
    if (was === 'sicherung') { if (!s.dunkel) return false; s.dunkel--; sag(s, s.dunkel ? 'klick' : 'licht'); return true; }
    if (was === 'flucht') {
      if (!s.flucht) return false; s.flucht = null; ich(s).gefangen++;
      const i = s.grill.indexOf(null); if (i >= 0) s.grill[i] = { t: HERD.grill.zeit[0] + 0.1 };
      verdiene(s, 2); sag(s, 'gefangen', { geld: 2 }); return true;
    }
    if (was === 'gast') return serviere(s, a);
    return false;
  }
  function verdiene(s, n) { s.geld += n; ich(s).geld += n; }

  function serviere(s, i) {
    const g = s.gaeste[i]; if (!g) return false;
    if (g.sagt < g.will.length) { sag(s, 'redetnoch', { i }); return false; }
    if (!passt(g, s.tablett)) {
      if (!s.tablett.length) { sag(s, 'leer', { i }); return false; }
      g.geduld -= g.voll * 0.12; ich(s).falsch++; sag(s, 'falsch', { i, art: g.art }); return true;
    }
    const G = GAST[g.art], preis = g.art === 'geist' ? 6 : g.will.reduce((a, d) => a + DING[d].preis, 0) * G.lohn;
    let trink = (g.geduld / g.voll) * 4 * (hat(s, 'schwein') ? 1.5 : 1) * (s.extra === 'trink' ? 2 : 1), bericht = null;
    if (g.art === 'pruefer') { bericht = s.flecken.length || brennt(s) ? 'dreck' : 'sauber'; if (bericht === 'sauber') trink += 8; }
    const geld = Math.round(preis + trink); s.tablett = []; ich(s).bedient++; verdiene(s, geld);
    sag(s, 'bedient', { i, art: g.art, geld, bericht }); geh(s, i);
    if (bericht === 'dreck') minusRuf(s, 'dreck');
    return true;
  }

  const sterne = (s) => (s.ruf <= 0 ? 0 : s.ziele.filter((z) => s.geld >= z).length);

  /** Was als Nächstes sinnvoll wäre: für die Tipps in der ersten Schicht und für die Simulation. */
  function rat(s) {
    for (const a of ['grill', 'fritt']) { const i = s[a].findIndex((x) => x && x.brand); if (i >= 0) return ['herd', a, i]; }
    if (s.dunkel) return ['sicherung'];
    if (s.taube && s.tablett.length) return ['taube'];
    if (s.flucht && s.flucht.t > 0.4) return ['flucht'];
    const da = s.gaeste.map((g, i) => ({ g, i })).filter((x) => x.g), dreck = () => ['fleck', s.flecken[0].id, 0.5];
    const nimm = (will, hab) => { const r = [...will]; for (const d of hab) { const j = r.indexOf(d); if (j < 0) return null; r.splice(j, 1); } return r; };
    for (const { g, i } of da) if (passt(g, s.tablett) ) return g.art === 'pruefer' && s.flecken.length ? dreck() : ['gast', i];
    const reihe = da.filter((x) => x.g.sagt >= x.g.will.length || x.g.art === 'oma').sort((a, b) => a.g.geduld - b.g.geduld);
    const ziel = reihe.find((x) => nimm(x.g.will, s.tablett));
    if (reihe.length && !ziel) { const g = reihe[0].g, j = s.tablett.findIndex((d, k) => !nimm(g.will, s.tablett.slice(0, k + 1))); return ['tablett', j]; }
    const alle = da.flatMap((x) => x.g.will.slice(0, x.g.sagt)), kohle = alle.includes('k');
    if (ziel) {
      const g = ziel.g, fehlt = nimm(g.will.slice(0, g.sagt), s.tablett) || [];
      const fertig = (a, st) => s[a].findIndex((x) => x && stufe(s, a, x) === st);
      for (const d of fehlt) {
        if ('stmgz'.includes(d)) return ['zutat', d];
        const [a, st] = { w: ['grill', 'gar'], r: ['grill', 'roh'], k: ['grill', 'kohle'], p: ['fritt', 'gar'], l: ['zapf', 'gar'] }[d], i = fertig(a, st);
        if (i >= 0) return ['herd', a, i];
      }
    }
    const zahl = (d) => alle.filter((x) => x === d).length, liegt = (a) => s[a].filter(Boolean).length;
    if (liegt('grill') < Math.min(4, zahl('w') + zahl('r') + zahl('k') - s.tablett.filter((d) => 'wrk'.includes(d)).length)) return ['zutat', 'w'];
    if (liegt('fritt') < Math.min(2, zahl('p') - s.tablett.filter((d) => d === 'p').length)) return ['zutat', 'p'];
    if (!s.zapf[0] && zahl('l') > s.tablett.filter((d) => d === 'l').length) return ['herd', 'zapf', 0];
    for (const a of ['grill', 'fritt']) { const i = s[a].findIndex((x) => x && stufe(s, a, x) === 'kohle'); if (i >= 0 && !(a === 'grill' && kohle)) return ['herd', a, i]; }
    if (s.flecken.length) return dreck();
    if (s.taube) return ['taube'];
    return null;
  }

  const R = { DING, HERD, GAST, ORTE, TEMPO, PLAN, EXTRA, ZEUG, PLATZ_AUFM_TABLETT, neu, beginne, takt, tipp, stufe, zeiten, sterne, passt, brennt, rat };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
