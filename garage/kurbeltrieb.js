/* Der Kurbeltrieb: Motor ausbauen, bis zur Kurbelwelle zerlegen, Kolben und Pleuel auf der Werkbank.
   MASSE  je Motor [Bohrung, Hub, Hauptzapfen, Pleuelzapfen] in mm. Bohrung mal Hub ergibt überall den Hubraum aus cars.js. Woher die Werte kommen, steht in der README.
   Baugruppen: heben (Motor von vorn, am Kran), block (Längsschnitt mit Kolben und Kurbelwelle), pleuel (Kolben auf der Werkbank).
   Im Längsschnitt ist links vorn, also die Seite vom Riemen oder der Kette. Zylinder 1 steht im oberen Totpunkt, alle anderen so, wie es die Kurbelwelle vorgibt.
   Beim V-Motor sieht man eine Bank, beim Boxer beide: Er liegt flach, und man schaut von oben hinein. Was die beiden Boxer unterscheidet, steht in BAU (motorblock.js): heck und silizium.
   kurbel beim Fehler ist ein Objekt oder eine Funktion (c, v):
     bild  { riefen, poliert, rost, verkokt, steg, hemd, krumm, bolzen, zapfen, pleuellager, hauptlager, anlauf, duese, wasser, ventiloel, bodenoel, alle }
           Schäden zum Zeichnen, alle = an jedem Zylinder statt nur an Zylinder n
     mass  { bohrung, oval, kolben, ring, zapfen, pl, hoehe: { Zylinder oder 'alle': mm }, hl: { Lager oder 'alle': mm }, axial: mm }  was werte(j) auf die gesunden Maße draufschlägt
     fest  riemen, ritzel, wasser, lager, kolben, rost, laeufer, einzeln oder zweitakt: Das hält den Motor fest, bis das Teil heraus oder neu ist
     still { Zylinder: Faktor }  so laut klopft es noch, wenn man diesen Zylinder abstellt. Wo nichts steht, ändert sich nichts
     rauch { start, leer, gas, stoss }  blauer Rauch von 0 bis 1: nach dem Starten, im Leerlauf, bei Gas, beim ersten Gasstoß nach langem Leerlauf. Dazu seite: 'rechts', wenn nur ein Endrohr raucht */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, grund } = Zeichne, MB = Motorbau, B = MB.B, O = '#23282b', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#2b3134', LOCH = '#15181a', KOLBEN = '#b3bdc1', PLEUEL = '#8b969b', SCHALE = '#cdb98a', KOHLE = '#2b211a';
  const z = (v) => Math.round(v * 10) / 10, reihe = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), ab = (j, k) => !!j && j.raus.includes(k), klemm = (v, a, b) => Math.max(a, Math.min(b, v));
  const T = (x, y, t, g = 14, f = '#e8ece9', an = 'middle') => `<text x="${z(x)}" y="${z(y)}" text-anchor="${an}" font-size="${z(g)}" font-weight="700" fill="${f}">${t}</text>`;

  const MASSE = {
    golf2: [81, 77.4, 54, 47.8], kaefer: [77, 64, 55, 55], golf7: [74.5, 80, 48, 42], corsa: [73.4, 72.6, 50, 43], fabia: [76.5, 86.9, 42, 42], fiat500: [70.8, 78.9, 48, 42], twingo: [69, 76.8, 44, 40], focus: [71.9, 82, 44, 40],
    a4: [82.5, 92.8, 52, 47.8], e90: [84, 90, 55, 50], w204: [82, 85, 58, 48], octavia: [81, 95.5, 54, 50.9], superb: [81, 95.5, 54, 50.9], passat: [81, 95.5, 54, 50.9], v70: [83, 90, 65, 50], mini: [77, 85.8, 45, 45], mx5: [78, 83.6, 50, 45], xantia: [83, 81.4, 60, 50], p206: [75, 77, 50, 45], berlingo: [75, 90.5, 44, 40], astra: [79, 81.5, 55, 43], alfa147: [82, 75.65, 53, 46], civic: [81, 77.4, 55, 45], e30: [80, 66, 60, 45], ka: [74, 75.5, 57, 41], yaris: [69, 66.7, 46, 40], wj: [93, 86.5, 63.5, 51], puchg: [87, 84, 58, 48], panda: [70.8, 78.9, 48, 42], zafira: [82, 90.4, 60, 50.8], clio: [69, 76.8, 44, 40], sprinter: [88, 88.3, 58, 48], v240: [96, 80, 55, 49], p911: [96, 82.8, 63, 55],
    prius: [80.5, 88.3, 48, 44], ptcruiser: [87.5, 101, 60, 50], c300: [99.5, 90.9, 65, 54], voyager: [93, 81, 64, 58], mustang: [90.2, 90, 67.5, 53], wrangler: [98.4, 86.7, 63.5, 53.2], t4: [81, 95.5, 58, 47.8], t5: [81, 95.5, 58, 47.8],
    golf4: [79.5, 95.5, 54, 47.8], smart: [66.5, 67, 42, 45], e46: [84, 75, 60, 45], jimny: [78, 69.5, 52, 42], niva: [82, 80, 50.8, 47.8], ram: [99.5, 90.9, 65, 54], w124: [87, 84, 58, 48], s211: [88, 88.3, 58, 48], duster: [76, 80.5, 48, 44], forester: [92, 75, 60, 52],
  };
  /** Austauschmotor, überholt, ohne Anbauteile: Preis beim Zubehörhändler */
  const TAUSCH = { golf2: 690, kaefer: 1900, trabant: 890, ente: 1290, golf7: 1750, corsa: 780, fabia: 890, fiat500: 690, twingo: 520, focus: 2100, a4: 2400, e90: 2600, w204: 2700, octavia: 1900, superb: 2300, passat: 1700, v70: 1300, mini: 1900, mx5: 950, xantia: 720, p206: 480, berlingo: 2300, astra: 640, alfa147: 690, civic: 1450, e30: 1300, ka: 620, yaris: 640, wj: 2700, puchg: 2100, panda: 650, zafira: 1900, clio: 600, sprinter: 2400, v240: 1100, p911: 7800, prius: 1400, ptcruiser: 900, c300: 2300, voyager: 1200, mustang: 2200, wrangler: 1500, t4: 1700, t5: 2900, golf4: 1200, e46: 1900, jimny: 1300, niva: 1250, ram: 2900, w124: 1600, s211: 2900, duster: 1400, forester: 1700, rx8: 3900, smart: 1450 };
  const boxer = (c) => !!B(c).boxer, unten = (c) => !!B(c).heck, silizium = (c) => !!(B(c).silizium || B(c).plasma), buchse = (c) => silizium(c) || !!B(c).nass, paarweise = (c) => /^(voyager|c300|mustang|ram|wj)$/.test(c.id), verbrenner = (c) => c.sprit !== 'E', diesel = (c) => c.sprit === 'D';
  /** Kühldüsen spritzen Öl von unten an die Kolben: bei Turbo und Diesel */
  const duesen = (c) => !!c.turbo;

  // ---------- Was krank ist und was man misst ----------
  const angabe = (v) => { const k = FEHLER[v.fehler].kurbel; return (typeof k === 'function' ? k(CARS[v.car], { ...v, n: Spiel.stelle(v) }) : k) || {}; }, krank = (j) => (j ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler].kurbel && !Spiel.geloest(v)) : []);
  /** Was an diesem Auto im Motor kaputt ist, fürs Zeichnen. Ohne Nummer das, was den ganzen Motor betrifft. monde nennt die Zylinder, in denen Ventile auf den Kolben geschlagen haben. */
  const schaden = (j, n) => Object.assign({}, ...krank(j).map((v) => { const { monde, ...s } = angabe(v).bild || {}; return { ...(n === undefined || s.alle || +n === +v.n ? s : {}), ...(monde && (n === undefined || monde.includes(+n)) ? { monde: 1 } : {}) }; }));
  /** Welcher Kolben auf der Werkbank gerade groß im Bild liegt. Ausgesucht wird er in der Reihe darüber. */
  const zylinder = (j) => Math.min((j && j.schau) || 1, j ? CARS[j.car].zyl : 1);
  /** Was man beim Zuhören und Zuschauen merkt, von allen Fehlern zusammen */
  const klang = (j) => Object.assign({}, ...krank(j).map((v) => angabe(v).still || {})), rauch = (j) => krank(j).map((v) => angabe(v).rauch).filter(Boolean).reduce((a, r) => {
    const n = { seite: r.seite, weiss: { ...a.weiss } }; ['start', 'leer', 'gas', 'stoss'].forEach((k) => { n[k] = Math.max(a[k] || 0, r[k] || 0); if ((r[k] || 0) > (a[k] || 0)) n.weiss[k] = !!r.weiss; }); return n; }, {});

  // ---------- Dreht er? ----------
  /** Ist das Wasser heraus? Bei offenem Kerzenloch drückt es der Kolben hinaus, und wer den Kopf abnimmt, wischt es weg. */
  const trocken = (j) => !!j.leergepumpt || ab(j, 'kopf.kopf') || j.done.includes('kopf.dichtung');
  /** Wann der Motor wieder frei ist: Das kranke Teil ist heraus oder neu */
  const FREI = {
    riemen: (j, neu) => ab(j, 'riemen.riemen') || ab(j, 'riemen.lima') || neu('riemen.lima'), ritzel: (j, neu) => ab(j, 'kupplung.anlasser') || neu('kupplung.anlasser'), wasser: trocken, lager: (j, neu) => ab(j, 'oel.lager') || neu('oel.lager'),
    kolben: (j, neu) => ab(j, 'oel.lager') || neu('pleuel.kolben'), rost: (j, neu) => ab(j, 'oel.lager') || neu('pleuel.ringe') || neu('pleuel.kolben') || neu('c:block.lauf'),
    laeufer: (j, neu) => ab(j, 'wankel.spann') || ab(j, 'wankel.hinten') || neu('laeufer.leisten') || neu('heben.motor'), // Wankelmotor: Leiste auf der Laufbahn festgerostet
    einzeln: (j, neu) => ab(j, 'kopf.zyl1') || ab(j, 'kopf.zyl2') || neu('kopf.kolben1') || neu('kopf.kolben2') || neu('heben.motor'), // Ente: Kolben im Zylinder gefressen, beide Zylinder gehen einzeln ab
    zweitakt: (j, neu) => ab(j, 'kopf.zyl1') || ab(j, 'kopf.zyl2') || neu('c:geblaese.kscheibe') || neu('kopf.kolben1') || neu('heben.motor'), // Trabant: Kolben im Zylinder fest
  };
  const halter = (j) => { const v = krank(j).find((x) => angabe(x).fest); return v ? [angabe(v).fest, Spiel.stelle(v)] : ['', 0]; };
  /** Was den Motor gerade festhält, oder nichts */
  const klemmt = (j) => { const [f] = halter(j); return f && !FREI[f](j, (k) => j.done.includes(k)) ? f : ''; };
  /** Was man spürt, wenn man ihn von Hand dreht. was = wie sich der Schlüssel verhält: frei, zu (rührt sich nicht), stoss (geht ein Stück), zaeh (geht schwer ein paar Grad) oder schwall (Wasser kommt heraus) */
  function dreht(j) {
    const [f, n] = halter(j), zu = klemmt(j), leicht = [1, 2, 3, 4, 5, 6, 7, 8].some((i) => ab(j, `motor.kerze${i}`)) || ab(j, 'kopf.kopf');
    if (zu === 'wasser' && (ab(j, `motor.kerze${n}`) || ab(j, `motor.duese${n}`))) return { was: 'schwall', n, t: `Aus dem Loch von Zylinder ${n} schießt Wasser. Danach dreht er leicht und rundherum.` };
    if (zu) return { riemen: { was: 'zu', t: 'Er rührt sich keinen Millimeter. Der Riemen vorn ist dabei straff wie eine Saite.' }, ritzel: { was: 'zu', t: 'Er steht wie angeschweißt, vor und zurück. Hinten am Schwungrad knackt es dabei.' }, wasser: { was: 'stoss', t: 'Er geht ein Stück und steht dann hart an. Zurück geht es leicht.' }, lager: { was: 'zu', t: 'Er rührt sich nicht, auch nicht mit der langen Stange.' }, kolben: { was: 'zaeh', t: 'Mit viel Kraft geht er ein paar Grad, und dabei knirscht es. Dann steht er.' }, rost: { was: 'zu', t: 'Er rührt sich nicht. Beim Ziehen federt nur der Schlüssel.' }, laeufer: { was: 'zu', t: 'Er rührt sich nicht. Beim Ziehen federt nur der Schlüssel.' }, einzeln: { was: 'zaeh', t: 'Mit viel Kraft geht er ein paar Grad, und dabei knirscht es. Dann steht er.' }, zweitakt: { was: 'zu', t: 'Er rührt sich nicht. Beim Ziehen federt nur der Schlüssel.' } }[zu];
    if (CARS[j.car].wankel) return { was: 'frei', t: f === 'riemen' && ab(j, 'riemen.riemen') ? 'Ohne Riemen dreht er leicht und rundherum.' : f === 'ritzel' && ab(j, 'kupplung.anlasser') ? 'Ohne Anlasser dreht er wieder rundherum.' : leicht ? 'Er dreht leicht und rundherum.' : 'Er dreht rundherum. Bei jeder Umdrehung wird es zweimal ein wenig schwerer: An jedem Läufer kommt gerade eine Kammer mit ihrer Kompression vorbei.' };
    return { was: 'frei', t: f === 'riemen' && ab(j, 'riemen.riemen') ? 'Ohne Riemen dreht er leicht und rundherum.' : f === 'ritzel' && ab(j, 'kupplung.anlasser') ? 'Ohne Anlasser dreht er rundherum. Nur vor jedem oberen Totpunkt wird es ein wenig schwerer.' : /lager|kolben|rost/.test(f) && ab(j, 'oel.lager') ? 'Die Kurbelwelle dreht jetzt frei. Die Kolben bleiben dabei stehen.' : leicht ? 'Er dreht leicht und rundherum.' : 'Er dreht rundherum. Nur vor jedem oberen Totpunkt wird es ein wenig schwerer, das ist die Kompression.' };
  }

  // ---------- Messwerte ----------
  /** Diesel, deren Kopfdichtung es nur in einer Dicke gibt. So weit stehen die Kolben über den Block. */
  const EINEDICKE = { w124: [.77, .95], puchg: [.77, .95], duster: [.06, .26], sprinter: [.38, .62] }, dicken = (c) => diesel(c) && !EINEDICKE[c.id];
  /** Alle Maße im Motor in mm. Gesunde Werte streuen je Auto ein wenig, aber immer gleich. Neue und bearbeitete Teile messen sich auch so. */
  function werte(j) {
    const c = CARS[j.car], [B0, , H0, P0] = MASSE[c.id], r = (k, a, b) => a + Spiel.hash(`${j.fin || j.id}|${k}`)() * (b - a), f = (...l) => l.some((x) => j.done.includes(x)), AT = f('heben.motor');
    const K = {}; if (!AT) krank(j).forEach((v) => Object.entries(angabe(v).mass || {}).forEach(([k, w]) => { K[k] = typeof w === 'object' ? { ...K[k], ...w } : w; }));
    const plus = (k, n) => { const w = K[k] || {}; return w[n] !== undefined ? w[n] : w.alle || 0; }, buchsen = buchse(c) && f('c:block.guss'), auf = f('c:block.guss') && !buchsen ? .5 : 0, welle = AT || f('block.welle'), schliff = !welle && f('c:block.welle') ? .25 : 0, glatt = welle || !!schliff;
    const kolbenNeu = AT || f('pleuel.kolben'), ringNeu = kolbenNeu || f('pleuel.ringe'), schaleNeu = AT || f('oel.lager'), hauptNeu = AT || f('block.hschalen'), stangeNeu = AT || f('pleuel.stange');
    const klasse = Math.floor(r('klasse', 0, 2.999)), eigen = AT ? 0 : Spiel.probleme(j).reduce((a, v) => a + (((angabe(v).mass || {}).hoehe || {}).alle || 0), 0); // so ist der Motor gebaut, das ändert keine Reparatur
    const hoch = (dicken(c) ? [.955, 1.055, 1.155][klasse] : r('hoch', ...(EINEDICKE[c.id] || [-.45, -.1]))) + eigen; if (K.hoehe) K.hoehe.alle = 0;
    const zyl = Zylinder.bis(c.zyl).map((n) => {
      const w = AT || auf || buchsen ? r(`w${n}`, .004, .012) : r(`w${n}`, .012, .036) + plus('bohrung', n), rund = AT || auf || buchsen ? .8 : .7 - Math.min(.45, plus('oval', n) * 4), B1 = B0 + auf, oval = glatt ? r(`o${n}`, 0, .004) : r(`o${n}`, .002, .01) + plus('zapfen', n);
      return { n, soll: B1, bohrung: [1, .62, .24].map((t) => [B1 + w * t, B1 + w * t * rund]), kolben: B0 + (kolbenNeu ? auf : 0) - .03 - (kolbenNeu ? 0 : r(`k${n}`, 0, .008) + plus('kolben', n)),
        stoss: (ringNeu ? r(`s${n}`, .24, .3) : r(`s${n}`, .32, .5) + plus('ring', n)) + 3.14 * w, zapfen: [P0 - schliff - .006, P0 - schliff - .006 - oval], pl: r(`p${n}`, .03, .05) + (schaleNeu ? 0 : plus('pl', n)) + (glatt ? 0 : plus('zapfen', n)), hoehe: hoch + r(`h${n}`, -.015, .015) + (stangeNeu ? 0 : plus('hoehe', n)) };
    });
    const haupt = Zylinder.bis(plan(c).n + 1).map((n) => { const oval = glatt ? r(`q${n}`, 0, .004) : r(`q${n}`, .002, .01) + plus('hzapfen', n); return { n, zapfen: [H0 - schliff - .006, H0 - schliff - .006 - oval], hl: r(`l${n}`, .03, .055) + (hauptNeu ? 0 : plus('hl', n)) }; });
    return { c, zyl, haupt, axial: (c.luftkuehl ? r('axial', .08, .12) : r('axial', .1, .17)) + (hauptNeu ? 0 : K.axial || 0), klasse };
  }
  /** So viel Luft hätte das weiteste Pleuellager mit neuen Schalen. Ist der Zapfen verschlissen, helfen auch die nichts. */
  const luftNeu = (j) => Math.max(...werte({ ...j, done: [...j.done, 'oel.lager'] }).zyl.map((z) => z.pl));
  /** Höchstwerte in mm: Bohrung über Nennmaß, Stoßspiel, Unrundheit vom Zapfen, Spiel im Pleuellager, im Hauptlager und längs */
  const GRENZE = (c) => ({ bohrung: diesel(c) ? .1 : .08, stoss: 1, oval: .03, pl: diesel(c) ? .08 : .12, hl: c.zyl === 5 || diesel(c) ? .1 : .17, axial: c.luftkuehl ? .15 : .3 });
  /** So viele Löcher oder Kerben muss die Kopfdichtung haben: Beim Diesel ragt der Kolben aus dem Block, und je weiter, desto dicker muss sie sein. */
  const LOECHER = ['1 Loch, die dünnste', '2 Löcher', '3 Löcher, die dickste'], loecher = (j) => { const m = Math.max(...werte(j).zyl.map((q) => q.hoehe)); return m <= 1 ? 0 : m <= 1.1 ? 1 : 2; };
  /** Welche Größe jetzt passt: Nach dem Schleifen braucht die Welle dickere Schalen, nach dem Aufbohren der Zylinder größere Kolben */
  const untermass = (c, j) => (j.done.includes('c:block.welle') && !j.done.includes('block.welle') && !j.done.includes('heben.motor') ? 1 : 0), uebermass = (c, j) => (j.done.includes('c:block.guss') && !buchse(c) && !j.done.includes('heben.motor') ? 1 : 0);
  /** Was man über das Auto weiß, wenn man die Größe im Shop aussucht. Welche dazu passt, muss man selbst wissen. */
  const wellenmass = (c, j) => (j.done.includes('heben.motor') || j.done.includes('block.welle') ? 'Kurbelwelle ist neu' : untermass(c, j) ? 'Kurbelwelle ist geschliffen, alle Zapfen 0,25 mm dünner' : 'Kurbelwelle hat noch ihr Maß vom Werk'), bohrmass = (c, j) => (j.done.includes('heben.motor') ? 'Motor ist überholt' : uebermass(c, j) ? 'Zylinder sind 0,50 mm weiter gebohrt' : j.done.includes('c:block.guss') ? 'Zylinder haben neue Buchsen im alten Maß' : 'Zylinder sind nicht aufgebohrt');
  const kolbenmass = (c, j) => { const d = (j.tests.kolbenhoehe || {}).d; return d && d.ab && !j.done.includes('heben.motor') ? `höchster Kolben steht ${Math.max(...d.z.map((x) => x[1])).toFixed(2).replace('.', ',')} mm heraus` : null; };

  // ---------- Längsschnitt: Maße im Bild ----------
  const X0 = 46, X1 = 320, plaene = {};
  /** n = Kröpfungen, die man sieht. X(i) = Mitte vom Zapfen, Z(i) = Mitte vom Zylinder, H(i) = Hauptlager, y0 = Dichtfläche zum Kopf, ky = Mitte der Kurbelwelle, D = Bohrung, r = halber Hub, l = Pleuel */
  function plan(c) {
    if (plaene[c.id]) return plaene[c.id];
    const m = MASSE[c.id], n = boxer(c) ? c.zyl : Zylinder.reihen(c)[0].length, hl = [0, 0, 0, 18, 15, 13, 10][n], p = (X1 - X0 - hl) / n, w = klemm(p * .13, 4.5, 9), zb = p - hl - 2 * w;
    const D = boxer(c) ? Math.round(Math.min(p * 1.41, 92)) : Math.min(p * .84, 66), r = boxer(c) ? 25 : klemm(D / 2 * m[1] / m[0], 19, 33), l = boxer(c) ? 76 : r * 3.1, kh = D * (boxer(c) ? .62 : .74), ch = kh * .56, hoch = ch + l + r, d = paarweise(c) ? zb / 4 : 0;
    const unten = r + 56, y0 = boxer(c) ? 212 - hoch : z(148 + Math.max(0, (234 - hoch - unten) / 2)), X = (i) => X0 + hl / 2 + p * (i + .5);
    return (plaene[c.id] = { n, hl, p, w, zb, D, r, l, kh, ch, hoch, y0, ky: y0 + hoch, yb: y0 + ch + 2 * r + kh * .44 + 3, d, X, Z: (i) => X(i) - d, H: (i) => X0 + hl / 2 + p * i, rh: klemm(D * .2, 8, 13), rp: klemm(D * .17, 7, 11) });
  }
  /** Wie weit die Mitte vom Zapfen i über der Kurbelwelle steht, von 1 (oben) bis -1 */
  const stand = (c, i) => Math.cos(Zylinder.kroepfung(c)[i] / 57.296);
  /** Höhe vom Kolbenbolzen über der Kurbelwelle, wenn der Zapfen so steht */
  const bolzen = (g, cos) => g.r * cos + Math.sqrt(g.l * g.l - g.r * g.r * (1 - cos * cos));
  /** Zylindernummern im Bild, beim Boxer liegen je zwei gegenüber */
  const nummern = (c, j) => (boxer(c) ? Zylinder.reihen(c) : [Zylinder.kopfreihe(c, j)]);
  const stein = (c) => (B(c).guss ? '#7b868b' : '#a4afb3');

  // ---------- Reihe und V ----------
  /** Block im Schnitt: Zylinderwände mit Kühlwasser, darunter die Stühle für die Hauptlager */
  function gussbild(c) {
    const g = plan(c), f = stein(c), u = g.ky + g.r * .55, zw = g.p - g.D;
    const wasser = reihe(g.n + 1, (i) => { const x = i === g.n ? X1 + 2 : g.Z(i) - g.p / 2, b = i && i < g.n ? Math.max(3, zw - 7) : 7; return `<rect x="${z(x - b / 2)}" y="${z(g.y0 + (B(c).offen ? 0 : 7))}" width="${z(b)}" height="${z((g.yb - g.y0) * .62)}" rx="2" fill="#2f4a55" stroke="${O}" stroke-width="1"/>`; });
    return P(`M${X0 - 14} ${g.y0}H${X1 + 14}V${z(g.yb)}L${X1 + 18} ${z(g.yb + 12)}V${z(u)}H${X0 - 18}V${z(g.yb + 12)}L${X0 - 14} ${z(g.yb)}Z`, f) + P(`M${X0 - 6} ${z(g.yb)}H${X1 + 6}V${z(u)}H${X0 - 6}Z`, '#1c2123', 1.2) + wasser
      + reihe(g.n + 1, (i) => { const b = g.hl / 2 + 2; return P(`M${z(g.H(i) - b)} ${z(g.yb - 1)}h${z(2 * b)}V${z(g.ky)}h${z(-2 * b)}Z`, f, 1.2); });
  }
  /** Laufbahnen: der freie Schacht je Zylinder. Sind die Kolben heraus, sieht man den Kreuzschliff oder das, was von ihm übrig ist. */
  function laufbild(c, j) {
    const g = plan(c), nr = nummern(c, j)[0];
    return reihe(g.n, (i) => { const x = g.Z(i) - g.D / 2, h = g.yb - g.y0; return `<rect x="${z(x)}" y="${z(g.y0)}" width="${z(g.D)}" height="${z(h)}" fill="#dfe4da" stroke="${O}" stroke-width="1.3"/>` + (B(c).guss ? '' : box(z(x), z(g.y0), 3.5, z(h), 0, '#59646a') + box(z(x + g.D - 3.5), z(g.y0), 3.5, z(h), 0, '#59646a')) + (ab(j, 'block.kolben') ? kratzer(j, nr[i], g.Z(i), g.y0 + 8, g.D, h - 14) : ''); });
  }
  /** Kreuzschliff, und wo der Kolben gefressen hat, senkrechte Riefen */
  function kratzer(j, n, x, y, D, h) {
    const w = j.done.includes('c:block.lauf') || j.done.includes('c:block.guss') ? {} : schaden(j, n), schraeg = (s) => reihe(5, (k) => L(`M${z(x - D * .4)} ${z(y + h * (k + (s > 0 ? .2 : .8)) / 5)}l${z(D * .8)} ${z(s * D * .3)}`, '#aab3ad', .8, .7));
    return (w.poliert ? `<rect x="${z(x - D * .3)}" y="${z(y + 2)}" width="${z(D * .6)}" height="${z(h * .7)}" rx="3" fill="#f7faf6" opacity=".95"/>` : schraeg(1) + schraeg(-1)) + (w.rost ? `<path d="M${z(x - D * .46)} ${z(y + h * .3)}q${z(D * .23)} 5 ${z(D * .46)} 0t${z(D * .46)} 1v9q${z(-D * .23)} -4 ${z(-D * .46)} 0t${z(-D * .46)} 1z" fill="#9a5a2c" opacity=".9"/>` : '') + (w.riefen ? [-.26, -.18, -.05, .07, .2].map((t, k) => L(`M${z(x + D * t)} ${z(y + (k % 2) * 7)}V${z(y + h * (k % 2 ? .8 : .95))}`, '#4b4f4c', k % 2 ? 1.6 : 2.6, .8)).join('') : '');
  }
  /** An welchem Zylinder der Zapfen i arbeitet */
  const amZapfen = (c, j, i) => { const l = nummern(c, j); return boxer(c) ? l[i % 2][Math.floor(i / 2)] : l[0][i]; };
  function wellenbild(c, j) {
    const g = plan(c), s = B(c).guss ? GUSS : PLEUEL, blau = (i) => !!schaden(j, amZapfen(c, j, i)).zapfen && !j.done.includes('block.welle') && !j.done.includes('c:block.welle');
    const wange = (x, cos) => { const h1 = g.ky - g.r * cos, h2 = g.ky + g.r * cos * .78, o = Math.min(h1 - g.rp - 2, h2 - 5, g.ky - g.rh - 3), u = Math.max(h1 + g.rp + 2, h2 + 5, g.ky + g.rh + 3); return `<rect x="${z(x)}" y="${z(o)}" width="${z(g.w)}" height="${z(u - o)}" rx="3" fill="${s}" stroke="${O}" stroke-width="1.3"/>`; };
    const nase = P(`M${X0 - 38} ${z(g.ky - g.rh * .6)}h20V${z(g.ky - g.rh)}h20v${z(2 * g.rh)}h-20V${z(g.ky + g.rh * .6)}h-20Z`, STAHL) + L(`M${X0 - 34} ${z(g.ky)}h12`, O, 2.4), flansch = box(X1 - 2, z(g.ky - g.rh), 16, z(2 * g.rh), 0, STAHL) + box(X1 + 14, z(g.ky - g.rh - 8), 9, z(2 * g.rh + 16), 2, STAHL);
    return nase + flansch + reihe(g.n + 1, (i) => box(z(g.H(i) - g.hl / 2 - 1), z(g.ky - g.rh), z(g.hl + 2), z(2 * g.rh), 0, STAHL)) + reihe(g.n, (i) => { const cos = stand(c, i), y = g.ky - g.r * cos; return box(z(g.X(i) - g.zb / 2 - 1), z(y - g.rp), z(g.zb + 2), z(2 * g.rp), 0, blau(i) ? '#5c6f94' : '#dfe5e7') + (blau(i) ? [.2, .5, .8].map((t) => L(`M${z(g.X(i) - g.zb / 2 + g.zb * t)} ${z(y - g.rp + 2)}v${z(2 * g.rp - 4)}`, '#2c3346', 1.6)).join('') : '') + wange(g.X(i) - g.zb / 2 - g.w, cos) + wange(g.X(i) + g.zb / 2, cos); });
  }
  /** Lagerschalen: Liegt die Welle noch drin, sieht man nur ihre Kanten, sonst die halben Ringe in den Stühlen */
  function schalenbild(c, j) {
    const g = plan(c), leer = ab(j, 'block.welle'), alt = !j.done.includes('block.hschalen'), krank = schaden(j), mitte = Math.floor((g.n + 1) / 2);
    const f = (i) => (alt && krank.hauptlager && (krank.alle || Math.abs(i - 2) < 2) ? '#b8683a' : SCHALE), scheibe = (i, x, b) => (i !== mitte ? '' : box(z(x - 3.5), z(g.ky - 17), 3.5, 17, 1, alt && krank.anlauf ? '#8f4a26' : '#c9a227') + box(z(x + b), z(g.ky - 17), alt && krank.anlauf ? 1.6 : 3.5, 17, 1, '#c9a227'));
    return reihe(g.n + 1, (i) => { const x = g.H(i) - g.hl / 2 - 2, b = g.hl + 4; return leer ? scheibe(i, x, b) + box(z(x), z(g.ky - 15), z(b), 15, 1, f(i)) + L(`M${z(x + b / 2)} ${z(g.ky - 11)}v6`, O, 2.4) : box(z(x), z(g.ky - g.rh - 4), z(b), 4.5, 1, SCHALE) + box(z(x), z(g.ky + g.rh), z(b), 4.5, 1, SCHALE); });
  }
  const deckelY = (c) => { const g = plan(c); return g.ky + g.rh + 4; };
  function deckelbild(c) {
    const g = plan(c), y = deckelY(c), f = B(c).guss ? '#69747a' : '#7c878b', h = 19;
    return (B(c).leiter ? box(X0 - 12, z(y + h - 6), X1 - X0 + 24, 9, 2, ALU) : '') + reihe(g.n + 1, (i) => { const b = Math.max(g.hl + 5, 15); return box(z(g.H(i) - b / 2), z(y), z(b), h, 2, f) + disc(z(g.H(i)), z(y + h - 5), 3.6, '#c6ced1', 1); });
  }
  /** Angezogen wird von der Mitte nach außen */
  const deckelschrauben = (c) => { const g = plan(c), y = deckelY(c) + 14; return Array.from({ length: g.n + 1 }, (_, i) => [z(g.H(i)), z(y)]).sort((a, b) => Math.abs(a[0] - 183) - Math.abs(b[0] - 183)); };
  /** Kolben von der Seite, Bolzenachse längs zum Motor: Man sieht die Ringe und das Hemd. s = 1 steht aufrecht, -1 zeigt nach unten */
  function kolbenbild(g, x, yb, s = 1) {
    const o = yb - s * g.ch, D = g.D - 2, h = g.kh, q = (a, b) => [Math.min(o + s * a, o + s * b), Math.abs(b - a)], [y1, h1] = q(0, h * .52), [y2, h2] = q(h * .5, h);
    return box(z(x - D * .43), z(y2), z(D * .86), z(h2), 3, '#9fabb0') + box(z(x - D / 2), z(y1), z(D), z(h1), 2, KOLBEN) + [.13, .25, .38].map((t, i) => L(`M${z(x - D / 2)} ${z(o + s * h * t)}h${z(D)}`, i === 2 ? '#59646a' : NACHT, i === 2 ? 3 : 2.2)).join('') + L(`M${z(x - D * .3)} ${z(yb)}h${z(D * .6)}`, '#59646a', Math.max(4, g.D * .1), .55);
  }
  function pleuelbild(g, x, yb, yz, b, deckel = 1) {
    const s = yz > yb ? 1 : -1, w = b * .46;
    return P(`M${z(x - w / 2)} ${z(yb)}H${z(x + w / 2)}L${z(x + w * .7)} ${z(yz - s * g.rp)}H${z(x - w * .7)}Z`, PLEUEL, 1.2) + box(z(x - b / 2), z(yz - g.rp - 5), z(b), z(deckel ? 2 * g.rp + 10 : g.rp + 5), 3, PLEUEL) + (deckel ? L(`M${z(x - b / 2)} ${z(yz)}h${z(b)}`, O, 1.3) + L(`M${z(x)} ${z(yz + s * 2)}v${z(s * (g.rp + 1))}`, '#dfe5e7', 2.4) : '');
  }
  /** Alle Kolben mit Pleueln. Fehlt die Kurbelwelle, stecken sie ganz oben in ihren Zylindern. */
  function saetze(c, j) {
    const g = plan(c), ohne = ab(j, 'block.welle'), b = paarweise(c) ? g.zb * .44 : Math.min(g.zb * .8, 24), schalen = !ab(j, 'oel.lager');
    if (boxer(c)) return boxersaetze(c, g, ohne, schalen);
    return reihe(g.n, (i) => {
      const cos = ohne ? 1 : stand(c, i), yz = g.ky - g.r * cos, yb = g.ky - bolzen(g, cos), nach = paarweise(c) && !ohne ? box(z(g.X(i) + g.zb / 4 - b / 2), z(yz - g.rp - 5), z(b), z(2 * g.rp + 10), 3, '#6d777c') : '';
      return nach + pleuelbild(g, g.Z(i), yb, yz, b, schalen) + kolbenbild(g, g.Z(i), yb);
    });
  }
  /** Bei einem gebrochenen Rohr fehlt an diesem Zylinder der Schnabel */
  function duesenbild(c, j) {
    const g = plan(c), nr = nummern(c, j)[0];
    return reihe(g.n, (i) => { const x = g.Z(i) + g.D * .36, y = g.yb + 5, d = `M${z(x + 5)} ${z(y + 8)}V${z(y)}${schaden(j, nr[i]).duese && !j.done.includes('block.duesen') ? '' : `H${z(x - 3)}V${z(y - 7)}`}`; return L(d, O, 6) + L(d, '#c9a227', 3.6); });
  }

  // ---------- Boxer: von oben in den flachen Motor geschaut ----------
  function boxerguss(c) {
    const g = plan(c), f = stein(c), h = g.r + 24, lauf = [-1, 1].map((s) => P(`M${X0 - 6} ${z(g.ky + s * h)}V${z(g.ky + s * g.hoch)}H${X1 + 6}V${z(g.ky + s * h)}Z`, f)).join('');
    const bolzen = () => [0, 1].flatMap((k) => boxerseite(c, k)).map(({ s, x }) => [-1, 1].map((q) => box(z(x + q * g.D * .43 - 2), z(s < 0 ? g.ky - g.hoch - 6 : g.ky + h), 4, z(g.hoch + 6 - h), 1, '#c6ced1')).join('')).join('');
    return (c.luftkuehl ? bolzen() : lauf) + P(`M${X0 - 14} ${z(g.ky - h)}H${X1 + 14}V${z(g.ky + h)}H${X0 - 14}Z`, f) + P(`M${X0 - 5} ${z(g.ky - h + 7)}H${X1 + 5}V${z(g.ky + h - 7)}H${X0 - 5}Z`, '#1c2123', 1.2) + reihe(g.n + 1, (i) => box(z(g.H(i) - g.hl / 2 - 1), z(g.ky - h + 6), z(g.hl + 2), z(2 * h - 12), 0, f));
  }
  const boxerseite = (c, k) => { const g = plan(c); return Zylinder.reihen(c)[k].map((n, i) => ({ n, s: k ? 1 : -1, zapfen: 2 * i + k, x: X0 + g.hl / 2 + g.p * (2 * i + .5 + k) })); };
  function boxerlauf(c, j) {
    const g = plan(c), h = g.hoch - g.r - 22;
    return [0, 1].flatMap((k) => boxerseite(c, k)).map(({ n, s, x }) => { const y = s < 0 ? g.ky - g.hoch : g.ky + g.r + 22; return (c.luftkuehl ? reihe(Math.floor((h - 12) / 8), (i) => box(z(x - g.D / 2 - 17), z(y + 6 + (s < 0 ? 0 : 6) + i * 8), z(g.D + 34), 4.4, 1, GUSS)) + box(z(x - g.D / 2 - 6), z(y), z(g.D + 12), z(h), 1, '#69747a') : '') + `<rect x="${z(x - g.D / 2)}" y="${z(y)}" width="${g.D}" height="${z(h)}" fill="#dfe4da" stroke="${O}" stroke-width="1.3"/>` + (ab(j, 'block.kolben') ? kratzer(j, n, x, y + 10, g.D, h - 26) : '') + T(x, s < 0 ? 100 : 332, n, 15, '#59646a'); }).join('');
  }
  const boxersaetze = (c, g, ohne, schalen) => [0, 1].flatMap((k) => boxerseite(c, k)).map(({ s, x, zapfen }) => { const cos = ohne ? 1 : -s * stand(c, zapfen), yb = g.ky + s * bolzen(g, cos); return pleuelbild(g, x, yb, g.ky + s * g.r * cos, Math.min(g.zb * .9, 16), schalen) + kolbenbild(g, x, yb, -s); }).join('');

  // ---------- Was rundherum noch dran ist ----------
  /** Oben im Bild derselbe Motor von oben: Ventildeckel, Kopf oder schon die Zylinder */
  function vonoben(c, j) {
    if (boxer(c)) return '';
    const r = nummern(c, j)[0], K = MB.feld(X0 - 14, 34, X1 - X0 + 28, 78, r.length, 0);
    return ab(j, 'kopf.kopf') ? MB.deck(c, K, r, ab(j, 'block.kolben')) : ab(j, 'kopf.deckel') ? MB.platte(c, K) : MB.haube(c, K, r);
  }
  function rundum(c, j) {
    const g = plan(c), kopf = !ab(j, 'kopf.kopf'), wanne = !ab(j, 'oel.wanne'), geist = 'opacity=".55"', u = g.ky + g.r * .55, t = g.ky + g.r + 12;
    if (boxer(c)) return kopf ? `<g ${geist}>${[-1, 1].map((s) => box(X0 - 6, z(s < 0 ? g.ky - g.hoch - 24 : g.ky + g.hoch), X1 - X0 + 12, 24, 5, ALU)).join('')}</g>` : '';
    return (kopf ? `<g ${geist}>${box(X0 - 14, z(g.y0 - 17), X1 - X0 + 28, 17, 3, B(c).eisen ? GUSS : ALU)}</g>` : '') + (wanne ? `<g ${geist}>${P(`M${X0 - 18} ${z(u)}H${X1 + 18}V${z(u + 8)}L${X1 + 4} ${z(t + 26)}Q${X1} ${z(t + 32)} ${X1 - 10} ${z(t + 32)}H${X0 + 10}Q${X0} ${z(t + 32)} ${X0 - 4} ${z(t + 26)}L${X0 - 18} ${z(u + 8)}Z`, B(c).wanne === 'blech' ? '#2f373b' : PLEUEL)}</g>` : '');
  }
  const staender = () => box(344, 0, 16, 400, 0, '#3d5f7d') + [60, 330].map((y) => disc(352, y, 5, STAHL, 1)).join('');
  function blockgrund(c, j) {
    const l = nummern(c, j), r = l[0], text = boxer(c) ? (c.luftkuehl ? 'Von oben. Links ist hinten, beim Keilriemen' : 'Von oben. Links ist vorn') : MB.plan(c).v ? `Bank ${Zylinder.bank(c, r)}, ${Zylinder.lage(c, r)}: Zylinder ${r.join(', ')}` : `Zylinder ${r.slice(0, -1).join(', ')} und ${r[r.length - 1]}`;
    return grund(ab(j, 'heben.motor') ? '#5a6a62' : '#4d5654') + (ab(j, 'heben.motor') ? staender() : '') + T(180, 22, text, 15) + vonoben(c, j) + rundum(c, j);
  }

  // ---------- Motor ausbauen: von vorn gesehen, am Kran ----------
  const HEB = { s: .62, y: 86 }, mittig = (c) => (c.id === 't4' ? 112 : c.id === 'voyager' ? 178 : 180), raeder = (c) => B(c).pumpe === 'raeder';
  /** Punkt aus dem Bild vom Motor (stirn) ins Bild vom Ausbauen */
  const hin = (c, x, y) => [z(180 + (x - mittig(c)) * HEB.s), z(HEB.y + (y - 16) * HEB.s)];
  /** Halbe Breite vom Block dort, wo die Motorlager sitzen, und ihre Höhe */
  const flanke = (c) => (c.zweitakt ? [110, 250] : c.ente ? [108, 250] : c.boden ? [104, 250] : boxer(c) ? [unten(c) ? 42 : 40, 262] : paarweise(c) ? [59, 258] : [c.id === 't4' ? 60 : raeder(c) ? 104 : 73, 252]);
  const motorbild = (c, j) => (c.zweitakt ? Trabant.motorvorn(c, j) : c.ente ? Ente.motorvorn(c, j) : c.boden ? Smart.antrieb(c, j) : `<g transform="translate(180 ${HEB.y}) scale(${HEB.s}) translate(${-mittig(c)} -16)">${MB.stirn(c).bild}</g>`);
  /** Zwei Längsträger, dazwischen der Achsträger. Ohne Getriebe sieht man bis zur Spritzwand. */
  function schacht(c, j) {
    if (c.zweitakt || c.boden || c.ente) return (c.ente ? Ente : c.boden ? Smart : Trabant).hebgrund(c, { ...j, raus: j.raus.filter((k) => !k.startsWith('heben.')) });
    const f = (j && j.farbe) || c.farben[0], halb = (s) => `<g transform="translate(180 0) scale(${s} 1)">${P('M200 -10H132Q140 60 134 120T140 226H200Z', f)}${P('M146 -10Q152 60 147 120T152 226H200V-10Z', Raum.ton(Raum.hell(f), .55), 1)}${P('M106 288H168V346H106Z', '#4b5559')}${L('M112 300H162', '#6b767a', 3)}${[122, 152].map((x) => disc(x, 330, 5, LOCH, 1)).join('')}${box(106, 280, 62, 10, 2, '#69747a')}</g>`;
    return grund('#39423f') + P('M52 40H308V280H52Z', '#48524f', 1) + fins(62, 52, 236, 30, 12) + P('M150 96h60v34h-60z', '#2b3134', 1) + halb(-1) + halb(1) + P('M70 346H290L280 372H80Z', '#3a4347') + L('M84 354H276', '#59646a', 3);
  }
  /** Kran mit Kette und Balken, beim Motor im Heck ein Hubtisch von unten */
  function kran(c, j) {
    const los = ab(j, 'heben.motor');
    if (unten(c)) return box(70, los ? 366 : 306, 220, 13, 3, '#3d5f7d') + (los ? '' : L('M96 320L264 372M264 320L96 372', '#2c465d', 9) + L('M96 320L264 372M264 320L96 372', '#4f7596', 5)) + box(60, 378, 240, 12, 3, '#2c465d');
    const y = los ? 30 : 58, kette = (d) => L(d, O, 7) + `<path d="${d}" fill="none" stroke="#c6ced1" stroke-width="4.5" stroke-dasharray="6 3"/>`;
    return L('M180 -20V22', O, 22) + L('M180 -20V20', '#f2b632', 18) + kette(`M180 14V${y - 6}`) + disc(180, y - 4, 7, STAHL) + kette(`M128 ${y + 4}V${los ? y + 34 : 100}M232 ${y + 4}V${los ? y + 34 : 100}`) + box(112, y, 136, 11, 4, '#f2b632') + [128, 154, 206, 232].map((x) => disc(x, y + 5.5, 3, O, 0)).join('');
  }
  function lagerbild(c) {
    const [w, y] = flanke(c);
    return [-1, 1].map((s) => `<g transform="translate(180 0) scale(${s} 1)">${P(`M${w - 5} ${y - 13}L${w + 16} ${y - 13}L132 ${y - 4}V${y + 10}H${w + 22}L${w - 5} ${y + 17}Z`, '#8b969b')}${disc(w + 6, y - 5, 4, STAHL, 1)}${disc(w + 6, y + 8, 4, STAHL, 1)}${P(`M118 280L122 ${y + 8}H146L150 280Z`, '#1f2426')}${L(`M121 ${y + 17}H147M120 ${y + 23}H148`, '#4a5458', 2)}${disc(134, y + 1, 6, STAHL, 1.2)}</g>`).join('');
  }
  /** Kabelbaum von der Spritzwand zum Motor, mit Steckern */
  const kabelbild = (c) => { const x = hin(c, mittig(c) - 90, 70)[0]; return hose(`M64 58Q78 92 100 96T${x + 4} 124`, 10, '#1f2426') + hose('M100 96Q132 74 158 96', 7, '#1f2426') + hose('M78 84Q84 130 104 156', 7, '#1f2426') + [[x + 2, 122, 14], [152, 94, 13], [100, 152, 13]].map(([a, b, l]) => box(z(a), b, l, 11, 2, '#5f7a5c')).join('') + L('M70 74l12 -6M86 90l6 -11', '#ee7a1c', 4); };
  const spritbild = (c) => { const x = hin(c, mittig(c) + 90, 120)[0]; return L(`M304 60V118Q304 136 288 136H${x + 8}`, O, 7) + L(`M304 60V118Q304 136 288 136H${x + 8}`, '#4f7fa8', 4.4) + L(`M316 60V130Q316 152 296 152H${x + 8}`, O, 7) + L(`M316 60V130Q316 152 296 152H${x + 8}`, '#8d979b', 4.4) + box(x - 4, 130, 17, 12, 3, '#d9b23c') + box(x - 4, 146, 17, 12, 3, '#d9b23c'); };
  /** Glocke vom Hybridgetriebe: Es bleibt im Auto, und seine Schrauben sitzen rund um den Motor */
  const GLOCKE = [[-98, 0], [-80, -58], [-84, 52], [98, 0], [80, -58], [84, 52]].map(([x, y]) => [180 + x, 236 + y]);
  const glockenbild = () => disc(180, 236, 110, '#7c878b') + ring(180, 236, 98, 3, '#59646a') + GLOCKE.map(([x, y]) => disc(x, y, 6, '#c6ced1', 1)).join('');

  // ---------- Werkbank: Kolben und Pleuel ----------
  /** Ein Kolben mit Pleuel, längs zur Kurbelwelle gesehen, Ursprung in der Mitte vom Kolbenbolzen. da = was noch dran ist, w = Schaden */
  function satz(da, w = {}) {
    const kx = w.krumm ? 13 : 0, my = 168, schaft = `M-10 14Q${-13 - kx * .4} 78 ${-15 + kx} 136H${15 + kx}Q${13 - kx * .4} 78 10 14Z`;
    const stange = !da.stange ? '' : P(schaft, PLEUEL) + `<path d="M0 26Q${-kx * .4} 78 ${kx} 128" fill="none" stroke="#6d777c" stroke-width="7" stroke-linecap="round"/>` + P(`M${kx - 38} ${my - 20}Q${kx - 38} ${my - 38} ${kx} ${my - 38}T${kx + 38} ${my - 20}V${my + 14}Q${kx + 30} ${my + 40} ${kx} ${my + 40}T${kx - 38} ${my + 14}Z`, PLEUEL) + disc(kx, my, 25, '#7d6b45') + disc(kx, my, 22, '#b5854e') + L(`M${kx - 38} ${my}h13M${kx + 25} ${my}h13`, O, 1.6) + [-31, 31].map((x) => L(`M${kx + x} ${my - 16}v32`, '#dfe5e7', 4) + box(kx + x - 5, my + 12, 10, 9, 2, '#c6ced1')).join('') + disc(0, 0, 20, PLEUEL) + disc(0, 0, 15.5, '#c9a24a') + disc(0, 0, 13, da.kolben ? LOCH : '#b5854e');
    const krone = w.verkokt ? KOHLE : '#7f7a70';
    const kolben = !da.kolben ? '' : P(`M-62 -50H62V-12H58V34Q58 40 50 40H40V28Q40 20 32 20H-32Q-40 20 -40 28V40H-50Q-58 40 -58 34V-12H-62Z`, KOLBEN) + box(-62, -52, 124, 5, 1, krone) + `<rect x="-34" y="-9" width="68" height="29" rx="9" fill="#96a2a7" stroke="${O}" stroke-width="1.2"/>` + [-41, -32, -21].map((y, i) => L(`M-62 ${y}H62`, w.verkokt && i === 2 ? KOHLE : '#4b5559', i === 2 ? 6 : 4)).join('')
      + (w.verkokt ? [-50, -30, -8, 16, 36, 52].map((x, i) => L(`M${x} -17v${8 + (i % 3) * 5}`, KOHLE, 5, .75)).join('') : '') + (w.steg ? P('M62 -40L36 -39L30 -30L42 -27L62 -31Z', '#3a2f24', 1) : '') + (w.hemd ? P('M58 4L38 12L44 26L40 44H62Z', da.holz || '#dbe1d8', 0) + L('M58 4L38 12L44 26L40 40', O, 1.8) + L('M38 12L20 4L14 -6', O, 1.4) : '') + (w.riefen ? [-54, -49, -45, 45, 50, 54].map((x) => L(`M${x} -8V36`, '#4b4f4c', 1.8, .8)).join('') : '') + disc(0, 0, 14, LOCH);
    const bolz = !da.bolzen ? '' : disc(0, 0, 13, w.bolzen ? '#7182a8' : STAHL) + disc(0, 0, 6.5, '#59646a', 1) + ring(0, 0, 14.6, 1.8, '#30383c') + L('M9 -12l4 -4', '#30383c', 2);
    const ringe = !da.ringe || !da.kolben ? '' : [-41, -32, -21].map((y, i) => box(-64, y - (i === 2 ? 3 : 2), 128, i === 2 ? 6 : 4, 1, i === 2 ? (w.verkokt ? '#5a4632' : '#c9a24a') : '#dfe5e7')).join('') + L('M20 -44v5M-26 -35v5', O, 2);
    return stange + kolben + bolz + ringe;
  }
  /** Beim Käfer bleiben die Pleuel an der Kurbelwelle, solange das Gehäuse zu ist */
  const pleuelda = (c, j) => !c.luftkuehl || ab(j, 'block.welle');
  const drauf = (j) => ({ kolben: !ab(j, 'pleuel.kolben'), ringe: !ab(j, 'pleuel.ringe'), bolzen: !ab(j, 'pleuel.bolzen'), stange: !ab(j, 'pleuel.stange') && pleuelda(CARS[j.car], j) });
  /** Nach dem Einbau eines neuen Teils ist sein Schaden weg */
  const befund = (j, n) => { const w = { ...schaden(j, n) }, neu = (k) => j.done.includes(k); if (neu('pleuel.kolben')) ['verkokt', 'steg', 'hemd', 'riefen'].forEach((k) => delete w[k]); if (neu('pleuel.ringe')) delete w.verkokt; if (neu('pleuel.stange')) delete w.krumm; if (neu('pleuel.bolzen')) delete w.bolzen; return w; };
  const GROSS = [118, 172], LUPE = [284, 262, 64];
  /** Schnitt durch den Rand vom Kolben: drei Nuten, dahinter die Bohrungen, durch die das abgestreifte Öl zurückläuft */
  function lupe(j, n, da) {
    const w = befund(j, n), [x, y, r] = LUPE, id = 'pllupe', nut = [[-38, 9], [-14, 9], [14, 14]];
    return `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><path d="M${GROSS[0] + 60} ${GROSS[1] - 28}L${x - r + 12} ${y - 30}" stroke="#59646a" stroke-width="1.6" stroke-dasharray="5 4"/>` + disc(x, y, r + 5, '#59646a') + `<g clip-path="url(#${id})"><rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="#e9efe9"/>${da.kolben ? P(`M${x - r - 4} ${y - 58}H${x + 18}V${y + r + 4}H${x - r - 4}Z`, KOLBEN) + (w.verkokt ? box(x - r - 4, y - 66, r + 24, 10, 0, KOHLE) : '')
      + nut.map(([q, h], i) => box(x - 14, y + q, 34, h, 0, w.verkokt && i === 2 ? KOHLE : '#3a4347') + (i === 2 ? L(`M${x - 14} ${y + q + h / 2}H${x - r}`, w.verkokt ? KOHLE : '#d9a02c', 5) : '') + (da.ringe ? (i === 2 ? box(x - 6 - (w.verkokt ? 6 : 0), y + q + 1, 32, 3.6, 1, '#c9a24a') + box(x - 6 - (w.verkokt ? 6 : 0), y + q + h - 4.6, 32, 3.6, 1, '#c9a24a') : box(x - 7, y + q + 1.2, 33, h - 2.4, 1, '#dfe5e7')) : '')).join('') + (w.steg ? P(`M${x + 21} ${y - 30}L${x - 2} ${y - 28}L${x - 8} ${y - 20}L${x + 4} ${y - 15}H${x + 21}Z`, '#e9efe9', 0) + L(`M${x + 18} ${y - 30}L${x - 2} ${y - 28}L${x - 8} ${y - 20}L${x + 4} ${y - 15}H${x + 18}`, O, 1.6) : '') : T(x, y + 5, 'leer', 14, '#59646a')}</g>` + ring(x, y, r + 2, 3, '#c6ced1');
  }
  function bankgrund(c, j) {
    const n0 = zylinder(j), da = drauf(j), N = c.zyl, b = 344 / N, s = Math.min(.34, b / 134);
    return Getriebe.bank(382) + Zylinder.bis(N).map((n, i) => `<g data-a="schau" data-n="${n}" role="button" aria-label="Kolben von Zylinder ${n}"><rect x="${z(8 + b * i + 1)}" y="3" width="${z(b - 2)}" height="106" rx="8" fill="#f2b632" fill-opacity="${n === n0 ? .55 : 0}"/><g transform="translate(${z(8 + b * (i + .5))} ${z(26 + 52 * s)}) scale(${s.toFixed(3)})">${satz(da, befund(j, n))}</g>${T(8 + b * (i + .5), 18, n, 14, n === n0 ? O : '#5b6862')}</g>`).join('') + L('M12 114H348', '#b9c2b8', 1.5) + T(LUPE[0], 176, `Zylinder ${n0}`, 15, '#46534d') + lupe(j, n0, da);
  }
  /** Der große Kolben, immer nur das eine Teil davon */
  const nur = (teil) => (c, j) => { const n = zylinder(j), da = drauf(j); return teil !== 'kolben' && teil !== 'stange' && !da.kolben && da[teil] ? '' : `<g transform="translate(${GROSS.join(' ')})">${satz({ holz: '#dbe1d8', [teil]: 1, ...(teil === 'ringe' && { kolben: 0 }) }, befund(j, n))}${teil === 'ringe' ? ringbild(befund(j, n)) : ''}</g>`; };
  const ringbild = (w) => [-41, -32, -21].map((y, i) => box(-64, y - (i === 2 ? 3 : 2), 128, i === 2 ? 6 : 4, 1, i === 2 ? (w.verkokt ? '#5a4632' : '#c9a24a') : '#dfe5e7')).join('') + L('M20 -44v5M-26 -35v5', O, 2);

  window.Kurbel = { MASSE, wellenmass, kolbenmass, plan, stand, bolzen, boxer, unten, silizium, paarweise, duesen, diesel, nummern, schaden, befund, zylinder, klang, rauch, trocken, klemmt, dreht, werte, luftNeu, GRENZE, LOECHER, dicken, loecher, deckelschrauben, stein, satz, stirn: motorbild, hin, schacht, flanke, kran, HEB, untermass, uebermass };

  // ---------- Baugruppen ----------
  const schwungrad = (c) => (c.automatik ? 'automatik.flex' : c.id === 'prius' ? 'heben.glocke' : 'kupplung.schwung'), getriebe = (c) => (c.automatik ? 'automatik.ausbau' : c.id === 'prius' ? 'heben.glocke' : 'kupplung.getriebe');
  const trieb = (c) => ({ Riemen: ['zahn.zriemen'], Kette: ['kette.kette'] }[c.steuer] || ['raeder.deckel']);
  /** Motorenbauer: ein Zylinder aufbohren, beim 911 eine Buchse aus Aluminium einsetzen und beschichten, bei nassen Buchsen eine neue mit Dichtring */
  const BOHREN = (c) => c.zyl * (silizium(c) ? 320 : B(c).nass ? 110 : 45);
  const SCHALEN = ['Standardmaß', 'Untermaß 0,25 mm'], KOLBENMASS = ['Standardmaß', 'Übermaß 0,50 mm'];
  Object.assign(SCENES, {
    heben: {
      name: 'Motor ausbauen', wenn: verbrenner,
      bg: (c, j) => schacht(c, j) + (ab(j, 'heben.lager') ? kran(c, j) : '') + (ab(j, 'heben.motor') ? T(180, 208, 'Der Motor hängt am Ständer.', 15) : ''),
      teile: [
        { id: 'glocke', name: 'Schrauben zum Getriebe', wenn: (c) => c.id === 'prius', d: glockenbild, bolts: GLOCKE, nm: 33, need: ['motor.saugrohr'], min: 35, preis: 0 },
        { id: 'motor', name: 'Motor', d: motorbild, need: (c) => [getriebe(c), 'heben.kabel', 'heben.sprit', 'heben.lager', 'kuehl.schlauch', 'motor.schlauch', ...(c.id === 'golf2' ? ['motor.luftfilter'] : []), 'abgas.flex'], min: 60, preis: (c) => Math.round(TAUSCH[c.id] / (c.teuer || 1)), fit: 'code', tool: 'kran', gruppen: ['block', 'pleuel', 'kopf', 'zahn', 'kette', 'raeder', 'oel.lager', 'oel.wanne', 'oel.pumpe', 'oel.sechskant', 'oel.ausgleich', 'oel.filter'], ohneOel: 'oel', hinweis: 'Neu heißt hier: ein überholter Austauschmotor mit Kopf, Ölwanne, Ölfilter und Steuertrieb, aber ohne Anbauteile. Klimakompressor und Servopumpe bleiben beim Ausbau an ihren Leitungen im Auto.' },
        { id: 'lager', name: 'Motorlager (Satz)', d: lagerbild, bolts: (c) => { const [w, y] = flanke(c); return [[180 - w - 6, y - 5], [180 + w + 6, y - 5], [46, y + 1], [314, y + 1]].map((p) => p.map(z)); }, nm: 60, min: 40, preis: 96, fit: 'code', tool: 'heber', hinweis: 'Gummi zwischen Motor und Karosserie. In vielen steckt eine Flüssigkeit, die Schwingungen schluckt.' },
        { id: 'kabel', name: 'Motorkabelbaum', d: kabelbild, need: ['strom.batterie'], min: 30, preis: 0 },
        { id: 'sprit', name: 'Kraftstoffleitungen', d: spritbild, need: ['strom.batterie'], min: 15, preis: 0 },
      ],
    },
    block: {
      name: 'Kolben & Kurbelwelle', wenn: verbrenner, lift: 1,
      bg: blockgrund,
      teile: [
        { id: 'guss', name: 'Motorblock', bleibt: 1, d: (c) => (boxer(c) ? boxerguss(c) : gussbild(c)), tun: { id: 'bohren', label: (c) => `Beim Motorenbauer ${buchse(c) ? `neue Laufbuchsen ${B(c).nass ? 'und Dichtringe ' : ''}setzen lassen` : 'aufbohren'} (${BOHREN(c)} €)`, min: 60, kosten: BOHREN, fremd: 1, offen: ['block.kolben', 'block.welle'], entwertet: (c) => (buchse(c) ? [] : ['pleuel.kolben', 'pleuel.ringe']), wenn: (c, j) => !j.done.includes('heben.motor'), danach: (c) => (B(c).nass ? 'Alle vier Buchsen sind neu und stehen auf frischen Dichtringen. Der Motorenbauer hat ihren Überstand mit der Messuhr geprüft.' : silizium(c) ? `Alle ${Zylinder.wort(c)} Zylinder haben neue Buchsen, im alten Maß und mit frischer Laufbahn.` : 'Alle Zylinder sind einen halben Millimeter weiter, rund und frisch gehont.') } },
        { id: 'lauf', name: 'Zylinder', bleibt: 1, d: (c, j) => (boxer(c) ? boxerlauf(c, j) : laufbild(c, j)), need: ['block.kolben'], tun: { id: 'honen', label: 'Zylinder honen', min: 45, tool: 'hone', offen: ['block.kolben'], wenn: (c) => !silizium(c), // gehärtete und aufgespritzte Laufbahnen vertragen keinen Honstein
           danach: 'Feiner Kreuzschliff auf jeder Wand. Darin hält sich das Öl, und die neuen Ringe schleifen sich ein.' } },
        { id: 'welle', name: 'Kurbelwelle', d: wellenbild, need: (c) => ['block.hdeckel', ...trieb(c), schwungrad(c)], min: 60, preis: 420, fit: 'code', tun: { id: 'schleifen', label: (c) => (c.zweitakt ? 'Vom Spezialisten neu lagern lassen (190 €)' : 'Beim Motorenbauer schleifen lassen (190 €)'), min: 60, kosten: 190, fremd: 1, lose: 1, entwertet: (c) => (c.zweitakt ? [] : ['oel.lager', 'block.hschalen']), wenn: (c, j) => !j.done.includes('block.welle'), danach: (c) => (c.zweitakt ? 'Auseinandergepresst und wieder zusammen, mit frischen Lagern an beiden Pleueln. Sie läuft leise.' : 'Alle Zapfen sind wieder rund und glatt, aber einen Viertelmillimeter dünner.') } },
        { id: 'hschalen', name: 'Hauptlagerschalen mit Anlaufscheiben', d: schalenbild, need: ['block.welle'], min: 30, preis: 74, art: 'Ausführung', sorte: SCHALEN, wahl: untermass, zeigt: wellenmass, hinweis: 'Halbe Ringe aus Stahl mit einer weichen Laufschicht. An einem Lager sitzen seitlich die Anlaufscheiben, sie halten die Kurbelwelle längs fest.' },
        { id: 'hdeckel', name: 'Hauptlagerdeckel', bleibt: (c) => !!B(c).geteilt, nenn: (c) => (boxer(c) ? (B(c).leiter ? 'Lagerbrücke der Kurbelwelle' : 'Gehäusehälfte mit den Hauptlagern') : B(c).geteilt ? 'Untere Blockhälfte mit den Hauptlagern' : B(c).leiter ? 'Hauptlagerdeckel mit Leiterrahmen' : 'Hauptlagerdeckel'), d: deckelbild, need: ['heben.motor', 'oel.wanne', 'oel.lager'], bolts: deckelschrauben, nm: 65, min: 45, preis: 0, hinweis: (c) => (boxer(c) && !B(c).leiter ? 'Der Motorblock ist senkrecht geteilt, und die Kurbelwelle liegt zwischen beiden Hälften. Die Fuge bekommt keine Dichtung, nur einen dünnen Faden Dichtmasse.' : B(c).geteilt ? 'Der Block besteht aus zwei Hälften, und die untere hält die Kurbelwelle. Das Werk hat beide zusammengeschraubt und erst dann gebohrt. Löst man diese Schrauben auch nur einmal, verziehen sich die Lagersitze. Dann gibt es Block und Kurbelwelle nur noch zusammen neu.' : 'Jeder Deckel ist zusammen mit seinem Stuhl gebohrt und passt nur dort.') },
        { id: 'duesen', name: 'Kolbenkühldüsen (Satz)', wenn: duesen, d: duesenbild, need: ['oel.wanne'], min: 30, preis: 58, fit: 'code', hinweis: 'Sie spritzen Öl von unten an die Kolben. Ein Turbomotor würde sonst Löcher in sie brennen.' },
        { id: 'kolben', name: 'Kolben mit Pleueln', d: saetze, need: (c) => ['kopf.kopf', 'oel.lager', ...(boxer(c) ? ['heben.motor'] : [])], min: 90, preis: 0, toolrein: 'ringzange', gruppen: ['pleuel'], hinweis: 'Vor dem Ausbau mit Nummern markieren. Jeder Kolben kommt in seinen eigenen Zylinder zurück.' },
      ],
    },
    pleuel: {
      name: 'Kolben auf der Werkbank', wenn: verbrenner, bank: 1, offen: (j) => ab(j, 'block.kolben'),
      bg: bankgrund,
      teile: [
        { id: 'stange', name: 'Pleuel', wenn: pleuelda, d: nur('stange'), need: ['pleuel.bolzen'], min: 15, preis: 118, fit: 'code', tun: { id: 'buchse', label: 'Pleuelbuchsen einpressen und aufreiben', min: 60, tool: 'presse', kosten: 24, lose: 1, danach: 'Neue Buchsen aus Bronze, auf das Maß vom Bolzen gerieben. Er gleitet mit Daumendruck hinein.' } },
        { id: 'kolben', name: 'Kolben (Satz mit Ringen und Bolzen)', d: nur('kolben'), need: ['pleuel.bolzen'], min: 20, preis: 265, art: 'Ausführung', sorte: KOLBENMASS, wahl: uebermass, zeigt: bohrmass, bringt: ['pleuel.ringe', 'pleuel.bolzen'] },
        { id: 'bolzen', name: 'Kolbenbolzen mit Sicherungsringen', d: nur('bolzen'), need: ['block.kolben'], min: 20, preis: 46, fit: 'code', tool: 'seeger' },
        { id: 'ringe', name: 'Kolbenringe (Satz)', d: nur('ringe'), need: ['block.kolben'], min: 30, preis: 84, art: 'Ausführung', sorte: KOLBENMASS, wahl: uebermass, zeigt: bohrmass, tool: 'ringzange', hinweis: 'Zwei Ringe halten den Druck oben, der dritte streift das Öl von der Wand.' },
      ],
    },
  });
})();
