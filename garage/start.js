/* Anlasser dreht, Motor läuft nicht: alles, was ein Motor zum Anspringen braucht, für alle Autos mit Kühlwasser und Verbrennungsmotor.
   Die Baugruppe sich (elektrik.js) bekommt Zündschloss, Zündanlassschalter, Lesespule und Schlüssel dazu, kuehl den Temperaturgeber, und zwei Autos haben einen Crash-Schalter.
   Der gerissene Zahnriemen wird hier gezeichnet, die Halbmonde auf den Kolben in kurbelspiele.js.
   Das Feld st am Fehler füttert Messungen, Bilder und Spiele, siehe werte(). Prüfungen und Fehler stehen in startfaelle.js, Handspiele in startspiele.js. */
window.Start = (() => {
  const { box, disc, P, L, hose } = Zeichne, O = '#23282b', KUNST = '#30373a', DUNKEL = '#1f2426', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', ROT = '#c23a2d';
  const nenne = (r) => (c) => r.test(c.id), weg = (j, k) => !!j && !!j.raus && j.raus.includes(k);
  const hat = (c) => (c.sprit === 'B' || c.sprit === 'D') && !schlicht(c);
  /** Autos ohne Diagnosestecker, an denen kein Gerät Drehzahl oder Temperatur zeigt */
  const ohneOBD = nenne(/^(golf2|mx5|t4|w124|civic|v240|e30|puchg)$/);
  /** Wegfahrsperre mit einer Lesespule rund um das Zündschloss. Aus dem Gedächtnis, welche. */
  const wfs = nenne(/^(golf4|fabia|octavia|t4|t5|corsa|ka|yaris|wj|astra|zafira|p206|berlingo|alfa147|twingo|clio|panda|sprinter|fiat500|ptcruiser|voyager|wrangler|mustang|jimny|forester|rx8)$/);
  /** Bei diesen springt der Motor mit falschem Schlüssel an und geht nach zwei Sekunden aus, bei den anderen kommt er gar nicht. */
  const kurz = nenne(/^(golf4|fabia|octavia|t4|t5|ptcruiser|voyager|wrangler|wj)$/);
  /** Zündanlassschalter hinten am Schloss, der als schwach bekannt ist */
  const schalter = nenne(/^(golf2|golf4|t4|t5|fabia|astra|civic|v240|e30)$/), schloss = (c) => wfs(c) || schalter(c);
  /** Crash-Schalter mit Knopf: beim Mustang im Fußraum, bei Twingo und Clio neben der Batterie. Twingo aus dem Gedächtnis. */
  const crash = nenne(/^(mustang|ka|twingo|clio)$/);

  /* Messwerte. Was am Fehler nicht im Feld st steht, ist gesund.
        zyl      Verdichtung, 1 = gesund, 0 = keine. Eine Zahl gilt für alle, sonst { Zylinder: Wert }, was fehlt, ist gesund
        signal   0 = von der Kurbelwelle kommt kein Signal        nocke   0 = die Nockenwelle bleibt stehen
        spaet    so viele Grad Kurbelwinkel kommt die Nockenwelle zu spät
        kerze    nach dem Orgeln: '' rehbraun | trocken (kein Sprit) | nass (nichts hat gezündet) | tropf (abgesoffen)
        spray    1 = mit Starthilfespray läuft er kurz            k15     Volt an Klemme 15, während der Anlasser dreht
        lampe    1 = die Lampe der Wegfahrsperre blinkt           key2    1 = mit dem zweiten Schlüssel läuft er            spule  0 = Lesespule gerissen
        wasser   was der Temperaturgeber bei kaltem Motor meldet, null = dasselbe wie die Luft
        glas     klar | flocken                                   riss    1 = der Zahnriemen ist gerissen                   krumm  Zylinder, in denen Ventile auf dem Kolben waren
        kurz     1 = er springt an und geht nach zwei Sekunden aus
        knopf    1 = der Crash-Schalter hat ausgelöst             wackel  1 = der Schalter hinten am Zündschloss hat einen Wackelkontakt
        tot      1 = das Motorsteuergerät antwortet nicht, auch die Geber bekommen keinen Strom */
  const GESUND = { zyl: 1, signal: 1, nocke: 1, spaet: 0, kerze: '', spray: 0, k15: 10.2, lampe: 0, key2: 0, spule: 1, wasser: null, glas: 'klar', riss: 0, krumm: [], kurz: 0, knopf: 0, wackel: 0, tot: 0 }, LUFT = 8;
  const feld = (v, j) => { const f = FEHLER[v.fehler]; return typeof f.st === 'function' ? f.st(CARS[j.car], { ...v, n: Spiel.stelle(v) }) : f.st; };
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].st && !Spiel.geloest(v)).map((v) => feld(v, j)) : []);
  /** nach im Feld st: Werte, die gelten, sobald das genannte Teil neu ist, mit c: davor, sobald die Arbeit daran gemacht ist */
  const danach = (j, n) => Object.entries(n.nach || {}).filter(([k]) => (k.startsWith('c:') ? j.done.includes(k) : j.neu && j.neu[k])).map(([, w]) => w);
  /** Ein neuer Schlüssel, den noch niemand angelernt hat. Für die Wegfahrsperre ist er ein fremder. */
  const fremd = (j) => !!j && !!j.neu && !!j.neu['sich.schluessel'] && !j.done.includes('c:sich.schluessel');
  /** Gibt das Steuergerät nichts frei, bleibt die Kerze trocken. Autos, die zwei Sekunden laufen, zeigen das nicht. */
  const gesperrt = (c) => (kurz(c) ? { lampe: 1, kurz: 1 } : { lampe: 1, kerze: c.sprit === 'B' ? 'trocken' : 'nass' });
  const werte = (j) => offen(j).reduce((w, n) => Object.assign(w, n, ...danach(j, n)), { ...GESUND, ...(fremd(j) ? { key2: 1, ...gesperrt(CARS[j.car]) } : {}) });

  const zylinder = (c) => Array.from({ length: c.zyl }, (_, i) => i + 1);
  /** Verdichtung aller Zylinder der Reihe nach, 0 bis 1 */
  const druck = (d, c) => zylinder(c).map((n) => (typeof d.zyl === 'number' ? d.zyl : d.zyl[n] ?? 1)), schnitt = (d, c) => druck(d, c).reduce((a, b) => a + b, 0) / c.zyl;
  /** Kleine feste Zahl je Auto, damit gesunde Werte nicht überall gleich sind */
  const eigen = (c, n) => [...c.id].reduce((s, x) => (s * 31 + x.charCodeAt(0)) % 997, 7) % n;
  /** Anlasserdrehzahl: Was nicht verdichtet, bremst nicht */
  const drehzahl = (d, c) => Math.round(((c.sprit === 'D' ? 204 : 212) + eigen(c, 26) + (1 - schnitt(d, c)) * 134) / 2) * 2;
  const bar = (d, c) => druck(d, c).map((x, i) => (x < .02 ? 0 : Math.round((c.sprit === 'D' ? 26.6 : 12.4) * x * 10 + [0, 2, -1, 1, -2, 2, 0, 1][i % 8]) / 10));
  /** Würde der Motor mit diesen Werten laufen? */
  const laeuft = (j) => { const c = CARS[j.car], d = werte(j); return !!d.signal && !!d.nocke && d.k15 > 8 && !d.kerze && !d.kurz && !d.lampe && d.glas === 'klar' && schnitt(d, c) > .7; };

  // ---------- Zündschloss ----------
  /** Lenkradschloss mit Zylinder. Links steckt der elektrische Teil, rechts um den Schlüssel herum die Lesespule. */
  const zylinderbild = () => L('M212 372V404', O, 15) + L('M212 372V404', '#59646a', 11) + P('M196 334h30v38h-30l-6 -7v-24z', ALU) + L('M200 341h22', '#fff', 1.800, .5);
  const schalterbild = () => L('M174 372q-2 18 -6 32M180 372q0 18 -2 32M186 372q2 18 2 32', '#c23a2d', 2.600) + box(168, 336, 25, 32, 6, '#e9e7df') + L('M173 344h15M173 350h15', '#b9b5a8', 1.600) + box(171, 364, 19, 11, 2, DUNKEL);
  const spulenbild = () => L('M231 372q2 16 -2 32', '#6b4a2e', 3) + box(226, 330, 11, 46, 4, KUNST) + L('M229 337h5M229 343h5M229 349h5M229 355h5M229 361h5M229 367h5', '#b5763c', 1.800);
  const schluesselbild = () => box(236, 349, 8, 8, 1, STAHL) + box(242, 334, 18, 38, 7, '#2a2f32') + disc(251, 344, 3, '#59646a', 1) + L('M246 354h10M246 360h10', '#6b767a', 2);
  const alterGrund = SCENES.sich.bg; SCENES.sich.bg = (c, j) => alterGrund(c, j) + (schloss(c) ? zylinderbild() : '');

  // ---------- Crash-Schalter ----------
  /** Kästchen mit rotem Gummiknopf. Hat er ausgelöst, steht der Knopf heraus. */
  const knopfbild = (x, y) => (c, j) => { const aus = werte(j).knopf && !(j && j.done && j.done.some((k) => /^c:(sich|strom)\.crash$/.test(k))) ? 7 : 0; return L(`M${x + 8} ${y + 30}v14`, DUNKEL, 4) + box(x + 17, y - 4 - aus, 20, 14 + aus, 4, ROT) + box(x, y + 5, 54, 27, 4, '#d3d8d4') + L(`M${x + 8} ${y + 14}h18M${x + 8} ${y + 20}h26`, '#8d979b', 2); };
  const crashteil = (d, wo) => ({ id: 'crash', name: 'Crash-Schalter', wenn: nenne(wo), d, bolts: [], min: 12, preis: 28, fit: 'code', lager: 1, hinweis: 'Innen hält ein Magnet eine Stahlkugel fest. Bei einem kräftigen Stoß springt sie heraus und trennt den Strom zur Benzinpumpe, damit es nach einem Unfall nicht brennt. Der Knopf oben schaltet ihn wieder ein.',
    tun: { id: 'druecken', label: 'Auf Benzin am Boden achten, Knopf drücken', min: 5, danach: 'Unter dem Auto ist alles trocken. Der Knopf ist mit einem Klick eingerastet.' } });

  const { teile } = SCENES.sich, vor = teile.findIndex((t) => t.id === 'hebel');
  teile.splice(vor, 0,
    { id: 'zschalter', name: 'Zündanlassschalter', wenn: schalter, d: schalterbild, min: 45, preis: 22, fit: 'fin', lager: 1, hinweis: 'Der elektrische Teil vom Zündschloss. Er sitzt hinten am Schloss, und der Schlüssel dreht ihn mit: zuerst Klemme 15 für die Zündung, dann Klemme 50 für den Anlasser.' },
    { id: 'lesespule', name: 'Lesespule der Wegfahrsperre', wenn: wfs, d: spulenbild, need: ['sich.schluessel'], min: 30, preis: 46, fit: 'fin', hinweis: 'Ein Ring mit vielen Windungen Kupferdraht. Er gibt dem Chip im Schlüssel Strom, ohne ihn zu berühren, und liest dessen Nummer.' },
    { id: 'schluessel', name: 'Schlüssel mit Chip', wenn: wfs, d: schluesselbild, min: 5, preis: 38, fit: 'fin', norm: 1, eingebaut: (j, neu) => { if (neu) j.done = j.done.filter((x) => x !== 'c:sich.schluessel'); }, // einen neuen kennt das Auto noch nicht
      hinweis: 'Im Griff steckt ein Chip, so groß wie ein Reiskorn. Er braucht keine Batterie, den Strom bekommt er von der Spule rund ums Schloss. Fällt der Schlüssel oft hinunter, kann er brechen.',
      tun: { id: 'schluessellernen', label: 'Schlüssel anlernen', min: 15, tool: 'obd2', muss: 'wfslampe', wenn: wfs, danach: 'Das Auto hat sich die Nummer vom Chip gemerkt.', klappt: (c, j) => werte(j).spule, misslingt: 'Der Tester bricht ab: Kein Schlüssel im Schloss erkannt.' } });
  teile.push(crashteil(knopfbild(4, 366), /^(mustang|ka)$/));
  SCENES.strom.teile.push(crashteil(knopfbild(10, 36), /^(twingo|clio)$/));

  // ---------- Temperaturgeber ----------
  const geberbild = () => L('M334 39q12 0 12 -14V-6', DUNKEL, 4) + box(302, 32, 12, 14, 2, '#c9a24a') + box(312, 28, 22, 22, 4, '#2f5d8a') + L('M318 34v10M324 34v10', '#8fb2cf', 1.800), K = SCENES.kuehl.teile;
  K.splice(K.findIndex((t) => t.id === 'thermostat') + 1, 0, { id: 'geber', name: 'Temperaturgeber', wenn: hat, d: geberbild, min: 15, preis: 17, fit: 'code', lager: 1, hinweis: 'Er sagt dem Motorsteuergerät, wie warm das Kühlwasser ist, und davon hängt ab, wie viel eingespritzt wird. Innen sitzt ein Widerstand, der im Kalten groß ist und im Warmen klein. Zieht man ihn flott heraus und steckt den neuen gleich hinein, geht nur ein Schluck Wasser verloren.' });

  // ---------- Gerissener Zahnriemen ----------
  /** Der Riemen mit einer Lücke im längsten freien Stück, an beiden Enden stehen die Fäden heraus */
  function gerissen(c, K) {
    const b = Triebe.band(K, Triebe.HALB.zahn), n = K.length, stueck = K.map((_, i) => [b.ab[i], b.an[(i + 1) % n]]).sort((p, q) => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) - Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]))[0];
    const [[x1, y1], [x2, y2]] = stueck, bei = (t, q = 0) => { const l = Math.hypot(x2 - x1, y2 - y1); return [x1 + (x2 - x1) * t - (y2 - y1) / l * q, y1 + (y2 - y1) * t + (x2 - x1) / l * q].map((v) => v.toFixed(1)).join(' '); };
    const faeden = (t, r) => [-3.600, -1.200, 1.200, 3.600].map((q, i) => L(`M${bei(t, q)}L${bei(t + r * [.09, .15, .07, .12][i], q * 2.400)}`, i % 2 ? '#e3e7dc' : '#30383c', 1.800)).join('');
    return `<mask id="mriss"><rect x="-60" y="-60" width="480" height="520" fill="#fff"/><path d="M${bei(.3)}L${bei(.72)}" stroke="#000" stroke-width="22"/></mask><g mask="url(#mriss)">${Triebe.trieb(K, 'zahn')}</g>${faeden(.3, 1)}${faeden(.72, -1)}`;
  }
  const riemen = SCENES.zahn.teile.find((t) => t.id === 'zriemen'), ganz = riemen.d;
  riemen.d = (c, j) => (j && werte(j).riss ? gerissen(c, Triebe.lauf(c, 'zahn')) : ganz(c, j));

  return { hat, ohneOBD, wfs, kurz, schalter, crash, GESUND, LUFT, offen, fremd, gesperrt, werte, druck, schnitt, drehzahl, bar, zylinder, laeuft, weg };
})();
