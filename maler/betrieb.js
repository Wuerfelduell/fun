/* Der Malerbetrieb: Zeit, Geld, Baustellen, was jede Arbeit an der Wand ändert, und die Übergabe.
   Fehler werden nirgends gemeldet, sie stehen nur im Zustand der Wand. Erst uebergabe() rechnet ab und erklärt. */
(() => {
  const { GRUND, AUFTRAG, GERAET } = Daten, { ri, wahl, rnd, enge } = Hand, SCHLUESSEL = 'tapetenwechsel.v1';
  const { N, B, H } = Wand;
  let G = null;
  const jetzt = () => (G.tag - 1) * 24 + G.stunde;
  const neuesSpiel = () => ({ v: 1, tag: 1, stunde: 8, geld: 350, fertig: 0, sterne: [], jobs: [], angebote: [], geraete: {}, stumm: false, offen: null, nr: 0, gemacht: [] });

  // ---------- Speichern ----------
  const wand = new Map();
  function w(j) { if (!wand.has(j.nr)) wand.set(j.nr, Wand.entpacke(j.w)); return wand.get(j.nr); }
  function speichern(j) {
    if (j) j.w = Wand.packe(w(j));
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(G)); } catch (e) { /* dann eben nur bis zum Schließen */ }
  }
  function laden() { try { const s = JSON.parse(localStorage.getItem(SCHLUESSEL)); if (s && s.v === 1) { G = s; wand.clear(); Hand.stumm = !!G.stumm; return true; } } catch (e) { /* neu anfangen */ } return false; }
  function neu() { G = neuesSpiel(); wand.clear(); angebote(); speichern(); }

  // ---------- Aufträge ----------
  function zufall() {
    const g = wahl(['gesund', 'putz', 'staub', 'leim', 'latex', 'nikotin', 'wasser', 'schimmel']), t = Object.keys(Farbe.TON), a = wahl(t), b = wahl(t.filter((q) => Farbe.abstand(Farbe.TON[q].rgb, Farbe.TON[a].rgb) > 25)), alt = g !== 'nikotin' && g !== 'wasser' && g !== 'latex' && g !== 'schimmel' && Math.random() < 0.3;
    const m = wahl(Object.keys(Muster.TAPETE)), M = Muster.TAPETE[m], sorte = wahl(['vlies', 'papier']), art = wahl(['farbe', 'farbe', 'streifen', 'tapete', 'tapete', 'walze']), u = ri(4, 9) * 10, o = u + ri(2, 5) * 10, mu = wahl(Object.keys(Muster.WALZE));
    const ziel = art === 'farbe' ? [{ art: 'farbe', ton: a }] : art === 'streifen' ? [{ art: 'farbe', ton: a }, { art: 'streifen', ton: b, cm: [[u, o]] }] : art === 'walze' ? [{ art: 'farbe', ton: a }, { art: 'walze', ton: b, muster: mu }] : [{ art: 'tapete', muster: m, sorte }];
    const T = Farbe.TON, text = art === 'farbe' ? `${T[a].name}, bitte.` : art === 'streifen' ? `${T[a].name}, dazu ein Streifen in ${T[b].name} von ${u} bis ${o} Zentimeter.` : art === 'walze' ? `${T[a].name}, darauf ${Muster.WALZE[mu].name} mit der Musterwalze in ${T[b].name}.` : `${sorte === 'vlies' ? 'Vliestapete, Kleister auf die Wand' : 'Papiertapete, 10 Minuten Weichzeit'}, ${M.r ? `${M.r} Zentimeter Rapport, ${M.ansatz}` : 'ansatzfrei'}.`;
    const schwer = { gesund: 0, putz: 60, staub: 80, leim: 200, latex: 120, nikotin: 160, wasser: 180, schimmel: 160 }[g];
    return { id: 'z' + G.nr, ab: 0, wer: wahl(Daten.LEUTE), titel: wahl(Daten.RAUM), szene: wahl(['fenster', 'tuer', 'wand', 'zwei']), grund: g, start: wahl(t), alt: alt ? wahl(['kreise', 'strich', 'zitrone']) : undefined, loecher: ri(1, 9), risse: ri(0, 3), ziel, tage: 5 + ziel.length + (alt ? 1 : 0) + (g === 'wasser' ? 2 : 0), preis: Math.round((560 + schwer + (alt ? 180 : 0) + { farbe: 0, streifen: 320, walze: 420, tapete: 520 }[art]) / 10) * 10, wunsch: `${text} ${Daten.SPRUCH[g]}` };
  }
  function angebote() {
    const da = new Set([...G.gemacht, ...G.jobs.map((j) => j.o.id), ...G.angebote.map((o) => o.id)]);
    for (const o of AUFTRAG) if (G.angebote.length < 3 && o.ab <= G.fertig && !da.has(o.id)) G.angebote.push(o);
    while (G.angebote.length < 3 && G.fertig >= 5) { G.nr++; G.angebote.push(zufall()); }
  }
  const platz = () => (G.geraete.bus ? 3 : 2);
  function annehmen(id) {
    if (G.jobs.length >= platz()) return `Mehr als ${platz() === 2 ? 'zwei' : 'drei'} Baustellen schaffst du nicht gleichzeitig.`;
    const i = G.angebote.findIndex((o) => o.id === id), o = G.angebote[i];
    if (!o) return 'Der Auftrag ist weg.';
    G.angebote.splice(i, 1); G.nr++;
    const g = GRUND[o.grund], wa = Wand.neu(Farbe.TON[o.start].rgb), m = Szene.SZENE[o.szene].maske;
    const frei = (x, y, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const c = (y + b) * B + x + a; if (x + a < 2 || x + a > B - 3 || y + b < 3 || y + b > H - 4 || m[c]) return false; } return true; };
    for (let n = 0, v = 0; n < o.loecher && v < 400; v++) { const r = ri(1, 3), x = ri(8, B - 8), y = ri(10, H - 24); if (frei(x, y, r + 3)) { Wand.loch(wa, x, y, r, ri(26, 60)); n++; } }
    for (let n = 0, v = 0; n < o.risse && v < 400; v++) { const x = ri(12, B - 12), y = ri(4, 90); if (frei(x, y, 4) && frei(x, y + 24, 5)) { Wand.riss(wa, x, y, ri(26, 52)); n++; } }
    const j = { nr: G.nr, o, z: { ...g, bis: g.nass ? jetzt() + g.nass : 0 }, flecken: [], band: {}, boden: false, trocken: 0, gemalt: 0, k: {}, log: [], frist: G.tag + o.tage, kosten: 0, klecks: 0, spritz: 0, laeufer: 0, ansatz: 0, nassFehler: 0, alt: o.alt || null, rest: 0, fuell: null, lagen: 0 };
    if (g.fleck === 'wasser') for (let k = 0; k < 3; k++) j.flecken.push([ri(30, 90), ri(6, 26), ri(16, 30)]);
    if (g.fleck === 'schimmel') for (let k = 0; k < 13; k++) j.flecken.push([ri(3, 34), H - ri(3, 40), ri(3, 8)]);
    wand.set(j.nr, wa); G.jobs.push(j); G.offen = j.nr; angebote(); speichern(j);
    return '';
  }
  const flecken = new Map();
  /** Fleckenbild 0 bis 255 je Zelle, oder null. */
  function schmutz(j) {
    if (!j.z.fleck || j.z.gesperrt || j.z.weg || j.fleckZu) return null;
    if (flecken.has(j.nr)) return flecken.get(j.nr);
    const f = new Uint8Array(N);
    for (let c = 0; c < N; c++) {
      const x = c % B, y = Math.floor(c / B); let v = 0;
      if (j.z.fleck === 'nikotin') v = 105 + Wand.korn[c] * 7 + (y < 40 ? (40 - y) * 1.4 : 0);
      else for (const [a, b, r] of j.flecken) { const d = Math.hypot(x - a, (y - b) * 1.15) + Math.sin(x * 0.4 + b) * 1.3; if (j.z.fleck === 'wasser') { if (d < r) v = Math.max(v, d > r - 3 ? 150 : 52 + d); } else if (d < r) v = Math.max(v, (1 - d / r) * 230 + Wand.korn[c] * 40); }
      f[c] = enge(v, 0, 255);
    }
    flecken.set(j.nr, f);
    return f;
  }
  const SCHMUTZ = { nikotin: [196, 146, 62], wasser: [158, 112, 58], schimmel: [44, 52, 46] };

  // ---------- Zeit ----------
  const TAGESKOSTEN = 45;
  function zeit(h) { G.stunde = Math.round((G.stunde + h) * 10) / 10; }
  function feierabend() { trocknerlauf(32 - G.stunde); G.tag++; G.stunde = 8; G.geld -= TAGESKOSTEN; speichern(); }
  function pause(h) { if (G.stunde + h > 18) return false; trocknerlauf(h); zeit(h); speichern(); return true; }
  function trocknerlauf(h) { G.jobs.forEach((j) => { if (j.trockner && j.z.bis > jetzt()) j.z.bis -= h * 2; }); }
  const feucht = (j) => { const r = Math.max(0, j.z.bis - jetzt()); return 0.4 + r * 0.045; };
  const nass = (j) => jetzt() < j.trocken;
  const uhr = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;

  // ---------- Arbeiten ----------
  const Z = (j, art) => j.o.ziel.find((z) => z.art === art);
  const ton = (j, i) => { const q = j.k[i]; return { rgb: q.rgb, nass: q.nass, deck: q.deck }; };
  const zelleM = (j) => Szene.SZENE[j.o.szene].maske;
  function deckWeiss(j, feld) { const wa = w(j); for (let c = 0; c < N; c++) if (feld[c] > 100) for (let k = 0; k < 3; k++) wa.rgb[c * 3 + k] = Math.round(wa.rgb[c * 3 + k] * 0.32 + [243, 243, 240][k] * 0.68); }
  function zonenmaske(j) {
    const f = new Uint8Array(N);
    j.streifen.zonen.forEach((z) => { for (let x = 0; x < B; x++) { const un = (1 - z.druck) * 7, a = z.y0 + z.k0 * x - Math.max(0, Wand.korn[x * 7]) * un, b = z.y1 + z.k1 * x + Math.max(0, Wand.korn[x * 11 + 5]) * un; for (let y = Math.max(0, Math.round(a)); y < Math.min(H, b); y++) f[y * B + x] = 1; } });
    return f;
  }
  const anfang = (j) => { if (nass(j)) j.nassFehler++; };
  const basis = (j) => ({ szene: j.o.szene, w: w(j), band: j.band, boden: j.boden, schmutz: schmutz(j), schmutzfarbe: SCHMUTZ[j.z.fleck] });
  const vorneu = (j) => (j.tapete ? 'Da klebt schon die neue Tapete.' : j.alt ? 'Da ist noch die alte Tapete drauf.' : '');
  const offeneBand = (j) => (j.streifen && j.streifen.klebt ? 'Da kleben noch die Bänder für die Streifen.' : '');

  /* id: { name, gruppe, h: Stunden, geld, weg(j): was im Weg ist, frage(j), spiel(j, a): [Handgriff, Werte], nach(j, erg, a): Notiz } */
  const PROBE = {
    wisch: (z) => (z.kreidet > 0.6 ? 'Die ganze Hand ist voll Farbe. Mit einem Tropfen Wasser wird daraus weißer Brei.' : z.kreidet > 0.2 ? 'Ein feiner heller Staub liegt auf der Hand.' : z.glatt ? 'Die Hand rutscht darüber wie über einen Teller. Nichts bleibt hängen.' : 'Die Hand bleibt sauber.'),
    band: (z) => (z.haftet < 0.6 ? 'Am Band kleben lauter Farbblättchen, an der Wand ist ein heller Streifen.' : 'Das Band ist sauber, die alte Schicht sitzt fest.'),
    wasser: (z) => (z.glatt ? 'Das Wasser perlt ab und rinnt hinunter.' : z.saugt > 0.6 ? 'Die Wand wird sofort dunkel, das Wasser ist weg.' : 'Die Wand wird langsam ein wenig dunkler.'),
    kratz: (z) => (z.haftet < 0.6 ? 'Die Farbe springt in Schollen ab.' : z.glatt ? 'Ein zäher Film wie Plastik, darunter fester Putz.' : 'Eine feine Spur, mehr nicht.'),
  };
  const probe = (art, name) => ({ name, gruppe: 'pruefen', h: 0.2, ton: 'himmel', weg: vorneu, spiel: (j) => ['probe', { art, zustand: { ...j.z }, text: art === 'feucht' ? `Das Gerät zeigt ${Hand.zahl(feucht(j))} Prozent.` : PROBE[art](j.z), farbe: Farbe.TON[j.o.start].rgb }], nach: (j, e) => e.text });
  const liter = { id: 'l', name: 'Wie viel anrühren?', opt: [['1.4', '1,4 Liter', '13 €'], ['2.8', '2,8 Liter', '25 €'], ['4.2', '4,2 Liter', '38 €']] };
  const mische = (i, art) => ({
    name: '', gruppe: 'farbe', h: 0.5, ton: 'pink', frage: () => [liter],
    spiel: (j, a) => { const t = Farbe.TON[zielton(j, i)]; return ['mischen', { ziel: t.rgb, name: t.name, messen: !!G.geraete.messer, liter: +a.l }]; },
    nach: (j, e, a) => { const alt = j.k[i]; j.k[i] = { rgb: e.rgb, nass: e.nass, de: e.de, liter: Math.round(e.liter * 10) / 10, deck: Farbe.TON[zielton(j, i)].deck }; j.kosten += Math.round(+a.l * 9); if (alt && alt.gemalt) j.k[i].zweiter = true; return `${Hand.zahl(e.liter)} Liter gemischt`; },
  });
  const zielton = (j, i) => (i === 1 ? (Z(j, 'farbe') || Z(j, 'lack') || {}).ton : (Z(j, 'streifen') || Z(j, 'walze') || {}).ton);
  function malNach(j, e, i, h, zone) {
    const q = j.k[i];
    q.liter = Math.round(e.liter * 100) / 100; q.gemalt = true;
    j.klecks += e.klecks; j.spritz += j.boden ? 0 : e.spritz; j.laeufer += e.laeufer; j.ansatz = zone ? j.ansatz : e.ansatz;
    if (e.menge > 0.02) { j.trocken = jetzt() + h; j.gemalt = jetzt(); if (!zone) { j.lagen++; if (j.z.fleck && !j.z.gesperrt && !j.z.weg) j.fleckZu = true; j.nachSchliff = false; } }
    return `${Hand.zahl(e.menge * 1)} Liter verstrichen, noch ${Hand.zahl(q.liter)} im Kübel`;
  }

  const ARBEIT = {
    wisch: probe('wisch', 'Wischprobe'), klebprobe: probe('band', 'Klebebandprobe'), wasser: probe('wasser', 'Wasserprobe'), kratz: probe('kratz', 'Kratzprobe'),
    feucht: { ...probe('feucht', 'Feuchte messen'), braucht: 'feuchte' },
    abkleben: { name: 'Abkleben und Boden schützen', gruppe: 'vorbereiten', h: 0.5, geld: 12, ton: 'donau', nur: (j) => !Szene.SZENE[j.o.szene].moebel, spiel: (j) => ['abkleben', basis(j)], nach: (j, e) => { j.band = e.band; j.boden = j.boden || e.boden; return `${Object.keys(e.band).length} Kanten abgeklebt${j.boden ? ', Boden abgedeckt' : ''}`; } },
    abloesen: { name: 'Alte Tapete ablösen', gruppe: 'vorbereiten', h: 3, geld: 8, ton: 'maroni', nur: (j) => !!j.o.alt, weg: (j) => (j.alt ? '' : 'Die alte Tapete ist schon unten.'), spiel: (j) => ['abloesen', { ...basis(j), muster: j.alt, dampf: !!G.geraete.dampf }], nach: (j, e) => { if (e.rest > 0.5) return 'Die Tapete hängt noch zum größten Teil'; j.alt = null; j.rest = e.rest; j.trocken = jetzt() + 6; return 'Alte Tapete abgelöst'; } },
    waschen: { name: 'Abwaschen', gruppe: 'vorbereiten', h: 1.5, geld: 6, ton: 'himmel', weg: (j) => vorneu(j) || offeneBand(j), frage: () => [{ id: 'm', name: 'Womit?', opt: [['wasser', 'Warmes Wasser und Bürste'], ['anlauger', 'Anlauger', 'löst Fett und macht alten Lack stumpf'], ['alkohol', 'Alkohol, 70 bis 80 Prozent', 'gut lüften, nicht rauchen']] }],
      spiel: (j, a) => { const f = new Uint8Array(N), s = schmutz(j), gl = a.m === 'wasser' && j.z.kreidet > 0.5, m = zelleM(j); for (let c = 0; c < N; c++) f[c] = m[c] ? 0 : gl ? 150 : Math.max(26, s && !(a.m === 'wasser' && j.z.fleck !== 'nikotin') ? s[c] * 0.8 : 0); return ['wischen', { ...basis(j), art: 'weg', schmutz: f, farbe: gl ? [236, 234, 226] : j.z.fleck ? SCHMUTZ[j.z.fleck] : [190, 190, 186] }]; },
      nach: (j, e, a) => { const gut = e.anteil; if (a.m === 'wasser' && j.z.kreidet > 0.1) { j.z.kreidet *= gut > 0.9 ? 0.12 : 1 - gut * 0.75; if (gut > 0.9) j.z.haftet = 1; } if (a.m === 'anlauger' && j.z.glatt && gut > 0.85) j.z.stumpf = true; if (a.m === 'alkohol' && j.z.fleck === 'schimmel' && gut > 0.85) { j.z.tot = true; j.z.weg = true; flecken.delete(j.nr); } if (a.m === 'anlauger' && j.z.fleck === 'nikotin') j.z.schwach = true; j.trocken = jetzt() + (a.m === 'alkohol' ? 1 : 5); return `${Math.round(gut * 100)} Prozent der Wand abgewaschen, ${a.m === 'wasser' ? 'mit Wasser' : a.m === 'anlauger' ? 'mit Anlauger' : 'mit Alkohol'}`; } },
    rat: { name: 'Mit den Leuten reden', gruppe: 'pruefen', h: 0.3, ton: 'dotter', nur: (j) => j.o.grund === 'schimmel', frage: () => [{ id: 'r', name: 'Der Kasten steht direkt an der Außenwand, im Winter wird kaum gelüftet. Was sagst du?', opt: Hand.misch([['kasten', 'Kasten zehn Zentimeter vorrücken, kurz und kräftig lüften, heizen'], ['farbe', 'Mit einer dickeren Farbschicht ist das erledigt'], ['kipp', 'Fenster den ganzen Winter gekippt lassen']]) }], nach: (j, e, a) => { j.rat = a.r; return a.r === 'kasten' ? 'Geraten: Kasten vorrücken, stoßlüften' : a.r === 'kipp' ? 'Geraten: Fenster gekippt lassen' : 'Geraten: dickere Farbe'; } },
    spachteln: { name: 'Spachteln', gruppe: 'vorbereiten', h: 1, geld: 9, ton: 'vanille', weg: (j) => vorneu(j) || offeneBand(j), spiel: (j) => { anfang(j); j.sp = { fuell: new Uint8Array(N) }; return ['spachteln', { ...basis(j), sp: j.sp }]; }, nach: (j) => { delete j.sp; j.trocken = Math.max(j.trocken, jetzt() + 4); j.gespachtelt = true; j.z.saugt = Math.max(j.z.saugt, 0.45); return 'Gespachtelt'; } },
    schleifen: { name: 'Schleifen', gruppe: 'vorbereiten', h: 1, geld: 5, ton: 'ziegel', weg: (j) => vorneu(j) || offeneBand(j), spiel: (j) => { if (nass(j)) j.nassFehler++; return ['schleifen', { ...basis(j), maschine: !!G.geraete.schleifer, matt: j.z.glatt ? new Uint8Array(N) : null }]; }, nach: (j, e) => { j.laeufer = 0; if (j.z.glatt && e.matt > 0.85) { j.z.glatt = 0; j.z.matt = true; } if (!nass(j)) j.nassFehler = 0; return j.z.matt || j.z.glatt ? `Geschliffen, ${Math.round(e.matt * 100)} Prozent matt` : 'Geschliffen'; } },
    grund: { name: 'Grundieren', gruppe: 'vorbereiten', h: 1, geld: 28, ton: 'taube', weg: (j) => vorneu(j) || offeneBand(j), frage: () => [{ id: 'g', name: 'Welche Grundierung?', opt: [['tief', 'Tiefgrund', 'durchsichtig, trocknet 12 Stunden'], ['sperr', 'Sperrgrund', 'weiß, trocknet 6 Stunden'], ['haft', 'Haftgrund', 'weiß, trocknet 6 Stunden']] }],
      spiel: (j, a) => { anfang(j); return ['wischen', { ...basis(j), art: 'drauf', name: a.g === 'tief' ? 'Tiefgrund' : a.g === 'sperr' ? 'Sperrgrund' : 'Haftgrund', farbe: a.g === 'tief' ? [172, 200, 226] : [246, 246, 243] }]; },
      nach: (j, e, a) => { const gut = e.anteil > 0.93; if (a.g !== 'tief') deckWeiss(j, e.feld); if (gut) { if (a.g === 'tief') { j.z.saugt = Math.min(j.z.saugt, 0.2); if (j.z.kreidet <= 0.4) { j.z.kreidet = 0; j.z.haftet = 1; } } else j.z.saugt = Math.min(j.z.saugt, 0.35); if (a.g === 'sperr' && j.z.fleck && j.z.fleck !== 'schimmel') { j.z.gesperrt = true; j.fleckZu = false; flecken.delete(j.nr); } if (a.g === 'haft') j.z.haftgrund = true; } if (a.g !== 'tief' && j.z.fleck && !j.z.gesperrt && !j.z.weg) j.fleckZu = true; j.trocken = jetzt() + (a.g === 'tief' ? 12 : 6); return `${a.g === 'tief' ? 'Tiefgrund' : a.g === 'sperr' ? 'Sperrgrund' : 'Haftgrund'} auf ${Math.round(e.anteil * 100)} Prozent der Fläche`; } },
    trockner: { name: 'Bautrockner aufstellen', gruppe: 'vorbereiten', h: 0.3, ton: 'donau', braucht: 'trockner', weg: (j) => (j.trockner ? 'Der Bautrockner läuft schon.' : ''), nach: (j) => { j.trockner = true; return 'Bautrockner läuft'; } },
    putzen: { name: 'Kleckse wegputzen', gruppe: 'vorbereiten', h: 0.5, ton: 'salbei', nach: (j) => { const w0 = j.klecks + j.spritz; j.klecks = 0; j.spritz = 0; if (w0) zeit(jetzt() < j.trocken ? 0 : 0.7); return w0 ? 'Kleckse weggeputzt' : 'Einmal durchgewischt'; } },
    misch1: { ...mische(1), name: 'Farbe mischen', nur: (j) => !!zielton(j, 1) },
    streich1: { name: 'Streichen', gruppe: 'farbe', h: 1.5, ton: 'marille', nur: (j) => !!Z(j, 'farbe'), weg: (j) => vorneu(j) || offeneBand(j) || (j.k[1] ? (j.k[1].liter < 0.05 ? 'Der Kübel ist leer.' : '') : 'Es ist noch keine Farbe gemischt.'),
      spiel: (j) => { anfang(j); if (jetzt() < j.z.bis) j.z.eingesperrt = true; return ['streichen', { ...basis(j), ton: ton(j, 1), liter: j.k[1].liter, breit: !!G.geraete.rolle, offen: j.z.saugt > 0.6 ? 7 : 32 }]; }, nach: (j, e) => malNach(j, e, 1, 5) },
    lack1: { name: 'Lackieren', gruppe: 'farbe', h: 1.5, ton: 'taube', nur: (j) => !!Z(j, 'lack'), weg: (j) => (j.k[1] ? (j.k[1].liter < 0.05 ? 'Die Dose ist leer.' : '') : 'Es ist noch kein Lack gemischt.'), spiel: (j) => { anfang(j); return ['streichen', { ...basis(j), ton: ton(j, 1), liter: j.k[1].liter, lack: true, offen: 26 }]; }, nach: (j, e) => malNach(j, e, 1, 14) },
    misch2: { ...mische(2), name: 'Zweite Farbe mischen', nur: (j) => !!zielton(j, 2) },
    linien: { name: 'Streifen anzeichnen und abkleben', gruppe: 'farbe', h: 0.7, geld: 6, ton: 'donau', nur: (j) => !!Z(j, 'streifen'), weg: (j) => vorneu(j) || offeneBand(j), spiel: (j) => { if (nass(j)) j.streifenNass = true; return ['linien', { ...basis(j), soll: Z(j, 'streifen').cm, laser: !!G.geraete.laser }]; }, nach: (j, e) => { j.streifen = { zonen: e.zonen, hoehe: e.hoehe, klebt: true, gemalt: 0 }; return 'Streifen abgeklebt'; } },
    streich2: { name: 'Streifen streichen', gruppe: 'farbe', h: 0.5, ton: 'ziegel', nur: (j) => !!Z(j, 'streifen'), weg: (j) => (!j.k[2] ? 'Die zweite Farbe ist noch nicht gemischt.' : j.k[2].liter < 0.05 ? 'Der Kübel ist leer.' : !j.streifen || !j.streifen.klebt ? 'Es sind keine Streifen abgeklebt.' : ''),
      spiel: (j) => { anfang(j); return ['streichen', { ...basis(j), ton: ton(j, 2), liter: j.k[2].liter, offen: 32, zone: zonenmaske(j), zonen: j.streifen.zonen }]; }, nach: (j, e) => { j.streifen.gemalt++; return malNach(j, e, 2, 5, true); } },
    walze: { name: 'Musterwalze', gruppe: 'farbe', h: 1.5, ton: 'dotter', nur: (j) => !!Z(j, 'walze'), weg: (j) => vorneu(j) || (!j.k[2] ? 'Die zweite Farbe ist noch nicht gemischt.' : j.walze ? 'Das Muster ist schon drauf. Zum Neumachen zuerst überstreichen.' : ''), spiel: (j) => { if (nass(j)) j.walzeNass = true; return ['walze', { ...basis(j), muster: Z(j, 'walze').muster, farbe: j.k[2].rgb }]; }, nach: (j, e) => { j.walze = { spuren: e.spuren, schief: e.schief, luecken: e.luecken, phase: e.phase, farbe: j.k[2].rgb }; j.trocken = jetzt() + 4; return `${e.spuren.length} Bahnen gewalzt`; } },
    zuschnitt: { name: 'Tapete zuschneiden', gruppe: 'tapete', h: 0.5, ton: 'vanille', nur: (j) => !!Z(j, 'tapete'), spiel: (j) => ['zuschnitt', { muster: Z(j, 'tapete').muster, anzahl: 4 }], nach: (j, e) => { j.stuecke = e.stuecke; j.kosten += e.rollen * Muster.TAPETE[Z(j, 'tapete').muster].preis; return `${e.stuecke.length} Bahnen aus ${e.rollen} ${e.rollen === 1 ? 'Rolle' : 'Rollen'}`; } },
    kleister: { name: 'Einkleistern', gruppe: 'tapete', h: 0.5, geld: 9, ton: 'taube', nur: (j) => !!Z(j, 'tapete'), weg: (j) => vorneu(j) || (j.stuecke && j.stuecke.length ? '' : 'Es sind noch keine Bahnen zugeschnitten.'), frage: () => [{ id: 'o', name: 'Wohin mit dem Kleister?', opt: [['wand', 'Auf die Wand'], ['bahn', 'Auf die Tapete']] }, { id: 't', name: 'Weichen lassen?', opt: [['0', 'Gar nicht'], ['10', '10 Minuten'], ['30', '30 Minuten']] }],
      spiel: (j, a) => ['wischen', a.o === 'wand' ? { ...basis(j), art: 'drauf', name: 'Kleister', farbe: [214, 224, 232] } : { szene: 'tisch', w: Wand.neu([232, 224, 206]), art: 'drauf', name: 'Kleister', farbe: [196, 206, 214] }], nach: (j, e, a) => { if (nass(j)) j.nassFehler++; j.kleister = { ...a, anteil: e.anteil }; return `Kleister ${a.o === 'wand' ? 'auf der Wand' : 'auf den Bahnen'}, ${a.t === '0' ? 'ohne Weichzeit' : `${a.t} Minuten geweicht`}`; } },
    tapezieren: { name: 'Tapezieren', gruppe: 'tapete', h: 2, ton: 'kernoel', nur: (j) => !!Z(j, 'tapete'), weg: (j) => vorneu(j) || (!j.stuecke || !j.stuecke.length ? 'Es sind noch keine Bahnen zugeschnitten.' : !j.kleister ? 'Es ist noch nirgends Kleister drauf.' : ''),
      spiel: (j) => ['tapezieren', { ...basis(j), muster: Z(j, 'tapete').muster, stuecke: j.stuecke, schlecht: kleisterfehler(j) + (j.z.saugt > 0.6 ? 0.5 : 0) }], nach: (j, e) => { j.tapete = { muster: Z(j, 'tapete').muster, bahnen: e.bahnen.map((b) => ({ ...b, xo: r2(b.xo), xu: r2(b.xu), y: r2(b.y) })), kl: j.kleister, saugt: j.z.saugt }; j.trocken = jetzt() + 16; j.stuecke = null; j.kleister = null; return `${e.bahnen.length} Bahnen geklebt`; } },
    tapeteweg: { name: 'Neue Tapete wieder abziehen', gruppe: 'tapete', h: 1, ton: 'maroni', nur: (j) => !!Z(j, 'tapete'), weg: (j) => (j.tapete ? '' : 'Da klebt keine neue Tapete.'), nach: (j) => { j.tapete = null; j.trocken = jetzt() + 4; return 'Tapete wieder abgezogen'; } },
    bandab: { name: 'Band abziehen', gruppe: 'fertig', h: 0.3, ton: 'donau', nur: (j) => !Szene.SZENE[j.o.szene].moebel, weg: (j) => (Object.keys(j.band).length || (j.streifen && j.streifen.klebt) ? '' : 'Da klebt kein Band.'), spiel: (j) => ['bandab', { ...basis(j), zonen: j.streifen && j.streifen.klebt ? j.streifen.zonen : null, trocken: j.gemalt ? enge((jetzt() - j.gemalt) / 5, 0, 1) : 0 }],
      nach: (j, e) => { if (e.offen) { j.bandrest = e.offen; } else j.bandrest = 0; j.band = {}; j.riss = Math.max(j.riss || 0, e.riss); if (j.streifen && j.streifen.klebt) { j.streifen.klebt = false; j.streifen.riss = e.riss; } return e.offen ? 'Band teilweise abgezogen' : 'Band abgezogen'; } },
  };
  const r2 = (x) => Math.round(x * 100) / 100;
  const kleisterfehler = (j) => { const s = Z(j, 'tapete').sorte, k = j.kleister; return s === 'vlies' ? (k.o === 'bahn' ? 0.4 : 0) + (k.t === '0' ? 0 : 0.2) : (k.o === 'wand' ? 0.6 : 0) + (k.t === '10' ? 0 : 0.7); };
  // Überstreichen löscht Muster und Streifen
  const alt1 = ARBEIT.streich1.nach;
  ARBEIT.streich1.nach = (j, e) => { const t = alt1(j, e); if (e.menge > 0.5) { j.walze = null; j.walzeNass = false; if (j.streifen && !j.streifen.klebt) j.streifen = null; j.streifenNass = false; j.riss = 0; } return t; };

  /** Arbeit beginnen. ui: { frage(gruppen, cb), handgriff(name, werte, cb) }, danach(Notiz) */
  function tu(j, id, ui, danach) {
    const A = ARBEIT[id];
    if (A.braucht && !G.geraete[A.braucht]) return `Dafür brauchst du: ${GERAET[A.braucht].name}. Gibt es im Laden.`;
    const im = A.weg && A.weg(j);
    if (im) return im;
    if (G.stunde + A.h > 18.5) return 'Das geht sich heute nicht mehr aus.';
    const ab = (a) => {
      const ende = (e) => {
        if (!e) { delete j.sp; danach(''); return; }
        trocknerlauf(A.h); zeit(A.h); j.kosten += A.geld || 0;
        const n = A.nach(j, e, a);
        j.log.push([G.tag, uhr(G.stunde), n, A.name]);
        speichern(j); danach(n);
      };
      if (!A.spiel) { ende({}); return; }
      const [n, p] = A.spiel(j, a);
      ui.handgriff(n, { titel: A.name, ...p }, ende);
    };
    if (A.frage) ui.frage(A.name, A.frage(j), ab); else ab({});
    return '';
  }

  // ---------- Übergabe ----------
  function pruefen(j) {
    const l = [], m = zelleM(j), wa = w(j), z = j.z, tap = Z(j, 'tapete'), sag = (wert, titel, text) => l.push({ wert: Math.round(wert * 10) / 10, titel, text });
    const moebel = !!Z(j, 'lack'), da = moebel ? 'Möbel' : 'Wand';
    const etwas = tap ? !!j.tapete : j.lagen > 0;
    if (!etwas) sag(5, tap ? 'Da ist keine Tapete' : 'Da ist keine neue Farbe', 'Der Auftrag ist nicht gemacht.');
    if (j.alt) sag(3, 'Die alte Tapete klebt noch', 'Die sollte herunter.');
    if (etwas) {
      if (z.kreidet > 0.45) sag(2.5, tap ? 'Die Tapete rollt sich ab' : 'Die Farbe blättert ab', 'Darunter war Leimfarbe. Sie weicht im Wasser der neuen Schicht auf und trägt nichts. Sie muss mit warmem Wasser ganz herunter, auch Tiefgrund hilft da nicht.');
      else if (z.kreidet > 0.2) sag(1.3, 'Die Farbe hält stellenweise nicht', 'Die alte Schicht hat gestaubt. Den Staub bindet Tiefgrund, oder man wäscht ihn ab.');
      if (z.glatt && !tap) sag(2, 'Die Farbe lässt sich abziehen', 'Auf glattem Glanz findet sie keinen Halt. Matt schleifen, dann Haftgrund.');
      else if ((z.matt || z.stumpf) && !z.haftgrund && !tap) sag(0.6, 'Kratzer gehen bis auf den alten Anstrich', 'Matt geschliffen war es, der Haftgrund hat gefehlt.');
      if (z.fleck && !z.gesperrt && !z.weg) sag(z.fleck === 'schimmel' ? 2.5 : 2, z.fleck === 'nikotin' ? 'Nach drei Wochen ist die Wand wieder gelb' : z.fleck === 'wasser' ? 'Der Wasserrand ist wieder da' : 'Der Schimmel wächst durch die neue Farbe', z.fleck === 'schimmel' ? 'Überstreichen tötet ihn nicht. Mit Alkohol abwaschen, bevor Farbe daraufkommt.' : 'Das löst sich im Wasser der Farbe und wandert nach oben, egal wie viele Schichten. Nur Sperrgrund hält es zurück.');
      if (z.fleck === 'schimmel' && j.rat !== 'kasten') sag(1.2, 'Im Winter kommt der Schimmel wieder', 'Die Ursache ist geblieben: ein Kasten an der kalten Außenwand und feuchte Luft. Die Leute müssten den Kasten vorrücken, kurz und kräftig lüften und heizen.');
      if (z.eingesperrt || jetzt() < z.bis) sag(1.8, 'Blasen in der Farbe', 'Die Wand war innen noch nass. Das Wasser will heraus und drückt die Farbe weg. Zuerst trocknen lassen und nachmessen.');
      if (j.nassFehler) sag(Math.min(1.2, 0.6 * j.nassFehler), 'Auf Nassem weitergearbeitet', 'Die untere Schicht war noch nicht trocken, wurde aufgerissen und wolkig.');
      if (j.rest > 0.06) sag(Math.min(1.2, 0.4 + j.rest * 2), 'Alte Tapetenreste zeichnen sich ab', 'Beim Ablösen sind Fetzen geblieben. Einweichen, langsam ziehen, den Rest mit dem Spachtel.');
    }
    const f1 = j.k[1], zone = j.streifen ? zonenmaske(j) : null, gegen = zone ? zone.map((v) => 1 - v) : null;
    if (!tap && etwas && f1) {
      const p = Wand.pruefe(wa, m, f1.rgb, gegen);
      if (p.durch > 0.03) sag(Math.min(2.2, 0.5 + p.durch * 3), 'Der alte Ton scheint durch', `Auf ${Math.round(p.durch * 100)} Prozent der ${da === 'Wand' ? 'Wand' : 'Fläche'}. ${f1.deck < 1 ? 'Dieser Ton deckt von Natur aus schlecht und braucht eine Schicht mehr.' : 'Eine weitere Schicht hätte es geschlossen, oder mehr Farbe auf der Rolle.'}`);
      if (f1.de > 4) sag(f1.de > 10 ? 1.7 : 0.8, 'Der Farbton stimmt nicht', `Abstand zur Vorlage ${Hand.zahl(f1.de)}. Ab 5 sieht es jeder. Verglichen wird trocken, nicht nass.`);
      if (j.ansatz > 0.015) sag(Math.min(1.2, 0.4 + j.ansatz * 6), 'Sichtbare Ansätze', z.saugt > 0.6 ? 'Die Wand hat so stark gesaugt, dass die Farbe sofort angezogen hat. Tiefgrund bremst das.' : 'Du hast in Farbe gerollt, die schon angezogen war. Zügig und nass in nass arbeiten.');
    }
    if (etwas) {
      const p = Wand.pruefe(wa, m);
      if (p.loecher > 8) sag(Math.min(1.6, 0.4 + p.loecher / 110), 'Löcher und Risse sind zu sehen', 'Spachtelmasse schwindet, tiefe Löcher brauchen einen zweiten Gang.');
      if (p.hoecker > 25 + j.laeufer * 14) sag(Math.min(1, 0.3 + p.hoecker / 900), 'Buckel im Seitenlicht', 'Gespachteltes gehört geschliffen, und zwar bei Licht von der Seite.');
      if (j.laeufer) sag(Math.min(1.4, 0.35 * j.laeufer), `${j.laeufer} ${j.laeufer === 1 ? 'Läufer' : 'Läufer'}`, 'Zu viel Farbe auf einer Stelle rinnt. Frisch ausrollen, trocken abschleifen und neu streichen.');
    }
    if (j.klecks > 16) sag(Math.min(1.3, 0.3 + j.klecks / 200), 'Farbe an Decke, Leisten oder Fenster', 'Abkleben und andrücken, oder die Ränder mit ruhiger Hand. Frische Kleckse lassen sich wegputzen.');
    if (j.spritz > 2) sag(Math.min(1, 0.3 + j.spritz / 30), 'Farbspritzer auf dem Boden', 'Schnelles Rollen spritzt. Der Boden war nicht abgedeckt.');
    if (Object.keys(j.band).length || j.bandrest || (j.streifen && j.streifen.klebt)) sag(0.8, 'Da klebt noch Band', 'Das gehört herunter, bevor man geht.');
    if ((j.riss || 0) > 0.05) sag(Math.min(1, 0.3 + j.riss * 1.5), 'Ausgerissene Kanten', 'Das Band war zu lange dran oder wurde zu hastig abgezogen.');
    const st = Z(j, 'streifen');
    if (st) {
      if (!j.streifen || !j.streifen.gemalt) sag(2.5, 'Der Streifen fehlt', 'Bestellt war er.');
      else {
        const s = j.streifen, k = Math.max(...s.zonen.flatMap((q) => [Math.abs(q.k0), Math.abs(q.k1)])) * B * 2, p = Wand.pruefe(wa, m, j.k[2].rgb, zone);
        if (k > 1.6) sag(Math.min(1.2, 0.3 + k / 10), 'Der Streifen ist schief', `Er fällt auf der ganzen Wand um ${Hand.zahl(k)} Zentimeter.`);
        if (s.hoehe > 2.5) sag(0.7, 'Der Streifen sitzt falsch', `Er ist ${Hand.zahl(s.hoehe)} Zentimeter neben dem bestellten Maß.`);
        if (Math.min(...s.zonen.map((q) => q.druck)) < 0.7) sag(0.7, 'Farbe ist unter das Band gelaufen', 'Das Band war nicht überall angedrückt.');
        if (p.durch > 0.06) sag(Math.min(1.2, 0.4 + p.durch), 'Der Streifen deckt nicht', 'Eine Schicht mehr hätte gereicht.');
        if (j.k[2].de > 4) sag(0.7, 'Der Ton des Streifens stimmt nicht', `Abstand zur Vorlage ${Hand.zahl(j.k[2].de)}.`);
        if (j.streifenNass) sag(0.7, 'Das Band hat Farbe mitgenommen', 'Es wurde auf die noch nasse Wandfarbe geklebt.');
      }
    }
    const wz = Z(j, 'walze');
    if (wz) {
      if (!j.walze) sag(2.5, 'Das Muster fehlt', 'Bestellt war eines mit der Walze.');
      else {
        if (j.walze.schief > 1.3) sag(Math.min(1.3, 0.3 + j.walze.schief / 4), 'Das Muster läuft auseinander', `Im Schnitt liegen die Bahnen ${Hand.zahl(j.walze.schief * 2)} Zentimeter neben der Nachbarbahn.`);
        if (j.walze.luecken > 0.03) sag(Math.min(1.5, 0.3 + j.walze.luecken * 3), 'Blasse Stellen und Lücken', 'Die Musterwalze braucht nach gut einer Bahn neue Farbe.');
        if (j.walze.phase > 2.2) sag(0.6, 'Das Muster springt in der Höhe', 'Jede Bahn muss ganz oben beginnen.');
        if (j.walzeNass) sag(0.9, 'Das Muster ist verschmiert', 'Der Grund war noch nass.');
        if (j.k[2].de > 5) sag(0.6, 'Der Ton des Musters stimmt nicht', `Abstand zur Vorlage ${Hand.zahl(j.k[2].de)}.`);
      }
    }
    if (tap && j.tapete) {
      const t = j.tapete, b = t.bahnen; let v = 0, sp = 0, bl = 0, ku = 0;
      b.forEach((q, i) => { bl += q.blasen.length; if (300 - (q.lang - q.y) > 1.5 || q.y < -1.5) ku++; if (i) { v = Math.max(v, Muster.versatz(t.muster, b[i - 1], q)); sp = Math.max(sp, Math.abs(q.xo - b[i - 1].xo - 53), Math.abs(q.xu - b[i - 1].xu - 53)); } });
      const lot = b.length ? Math.abs(b[0].xo - b[0].xu) * 2 : 0, kf = Z(j, 'tapete').sorte;
      if (b.length < 4) sag(1.5 * (4 - b.length), 'Da fehlt Tapete', `Die Wand braucht vier Bahnen, es hängen ${b.length}.`);
      if (v > 1.8) sag(Math.min(1.8, 0.5 + v / 14), 'Das Muster passt nicht zusammen', `An einer Naht ist es um ${Hand.zahl(v)} Zentimeter verschoben. ${Muster.TAPETE[t.muster].versetzt ? 'Versetzter Ansatz heißt: jede zweite Bahn um den halben Rapport tiefer.' : ''}`);
      if (sp > 0.4) sag(Math.min(1.2, 0.4 + sp / 5), 'Offene oder überlappte Nähte', 'Bahnen kommen Stoß an Stoß.');
      if (ku) sag(1 + ku * 0.2, 'Tapete zu kurz', 'Ein Streifen Wand bleibt frei. Der Rapport kostet Länge, die gehört beim Zuschneiden dazu.');
      if (lot > 1.2) sag(0.7, 'Die Tapete hängt schief', 'Schon die erste Bahn war nicht im Lot, alle anderen folgen ihr.');
      if (bl > 1) sag(Math.min(1.2, bl * 0.15), `${bl} Luftblasen`, 'Mit der Bürste von der Mitte nach außen streichen.');
      const k = t.kl;
      if (kf === 'vlies' ? k.o === 'bahn' || k.t !== '0' : k.o === 'wand' || k.t !== '10') sag(1, 'Falsch gekleistert', kf === 'vlies' ? 'Vlies dehnt sich nicht: Kleister auf die Wand, keine Weichzeit.' : 'Papier braucht den Kleister auf der Bahn und 10 Minuten Weichzeit. Sonst dehnt es sich erst an der Wand.');
      if (k.anteil < 0.9) sag(0.7, 'Die Ränder lösen sich', 'Dort war kein Kleister.');
      if (t.saugt > 0.6) sag(0.7, 'Die Tapete sitzt nicht fest', 'Die Wand hat dem Kleister das Wasser weggesaugt. Tiefgrund hätte das gebremst.');
    }
    return l.sort((a, b) => b.wert - a.wert);
  }
  function uebergabe(j) {
    const l = pruefen(j), summe = l.reduce((a, q) => a + q.wert, 0), sterne = enge(Math.round((5 - summe) * 2) / 2, 0, 5), spaet = Math.max(0, G.tag - j.frist);
    const faktor = sterne >= 4 ? 1 : sterne >= 3 ? 0.9 : sterne >= 2 ? 0.6 : sterne > 0 ? 0.25 : 0, lohn = Math.round(j.o.preis * faktor), abzug = Math.min(lohn, Math.round(j.o.preis * 0.08 * spaet)), trink = sterne === 5 ? Math.round(j.o.preis * 0.1) : 0;
    const plus = lohn + trink - abzug - j.kosten;
    G.geld += plus; G.sterne.push(sterne); if (sterne >= 2.5) G.fertig++; G.gemacht.push(j.o.id);
    G.jobs = G.jobs.filter((q) => q !== j); G.offen = G.jobs.length ? G.jobs[0].nr : null;
    if (sterne < 2.5 && AUFTRAG.some((o) => o.id === j.o.id)) G.gemacht.pop(); // der Kunde fragt noch einmal an
    angebote(); speichern();
    return { l, sterne, lohn, trink, abzug, spaet, kosten: j.kosten, plus };
  }
  const ruf = () => (G.sterne.length ? G.sterne.slice(-8).reduce((a, b) => a + b, 0) / Math.min(8, G.sterne.length) : 0);
  function kaufen(id) { const g = GERAET[id]; if (G.geraete[id]) return 'Das hast du schon.'; if (G.geld < g.preis) return 'Dafür reicht das Geld nicht.'; G.geld -= g.preis; G.geraete[id] = 1; speichern(); return ''; }

  window.Firma = { get G() { return G; }, neu, laden, speichern, w, wand, schmutz, SCHMUTZ, annehmen, platz, ARBEIT, tu, pruefen, uebergabe, ruf, kaufen, feierabend, pause, nass, jetzt, uhr, Z, feucht, zonenmaske };
})();
