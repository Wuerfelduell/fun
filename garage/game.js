/* Spielregeln: Zeit, Geld, Aufträge, Teile, Rückläufer. Keine Darstellung. */
(() => {
  const AUF = 480, ZU = 1080;
  const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const rnd = (n) => Math.floor(Math.random() * n), pick = (a) => a[rnd(a.length)], chance = (p) => Math.random() < p;
  let G = null;
  const horch = [];
  const meld = (text, art = '') => horch.forEach((f) => f(text, art));

  /** Motorkennbuchstaben: im Shop liegen immer beide. Bei NUR_EINER gehört der zweite zu einem verwandten Motor, das Auto selbst hat dann immer den ersten */
  const NUR_EINER = /trabant|ente|civic|v240|e30|ka$|puchg|yaris|wj|panda|zafira|clio|sprinter|xantia|kaefer|fiat500|twingo|mini|mx5|p911|mustang|e46|jimny|ram|w124|forester|zoe|rx8|s211/;
  const CODES = { smart: ['160.920', '160.910'], golf2: ['PN', 'RF'], kaefer: ['D', 'AB'], trabant: ['P 65/66', 'P 63/64'], ente: ['A06/635', 'AK 2'], rx8: ['13B-MSP', '13B-REW'], golf7: ['CZCA', 'CHPA'], corsa: ['Z12XEP', 'A12XER'], fabia: ['AZQ', 'BME'], fiat500: ['169A4', '169A1'], twingo: ['D7F', 'D4F'], focus: ['M1DA', 'M2DA'], a4: ['CDNC', 'CAEB'], e90: ['N47D20A', 'N47D20C'], w204: ['271.820', '271.860'], octavia: ['CKFC', 'CRMB'], superb: ['DFHA', 'DFCA'], passat: ['BKP', 'BMP'], berlingo: ['HNZ', 'HNP'], v70: ['B5244S2', 'B5244S'], mini: ['N12B16A', 'N16B16A'], mx5: ['B6', 'BP'], xantia: ['LFY', 'LFX'], p206: ['KFW', 'KFX'], astra: ['Z16XE', 'X16XEL'], alfa147: ['AR32104', 'AR37203'], civic: ['B16A2', 'D16Y8'], e30: ['M20B20', 'M20B23'], ka: ['J4M', 'J4K'], yaris: ['1SZ-FE', '2NZ-FE'], wj: ['EVA', 'ERH'], puchg: ['602.930', '602.942'], panda: ['188A4', '187A1'], zafira: ['Z19DTH', 'Z19DT'], clio: ['D4F 712', 'D7F 746'], sprinter: ['611.981', '612.981'], v240: ['B230F', 'B230K'], p911: ['M96.05', 'M97.01'], prius: ['2ZR-FXE', '5ZR-FXE'], ptcruiser: ['EDZ', 'EDT'], c300: ['EZB', 'EZD'], voyager: ['EGA', 'EGM'], mustang: ['4.6 3V', '4.6 2V'], wrangler: ['ERH', 'ERB'], model3: ['3D1', '3D6'], t4: ['ACV', 'AJT'], t5: ['AXD', 'BNZ'], golf4: ['ATD', 'AXR'], e46: ['M54B25', 'M52TUB25'], jimny: ['M13A', 'G13BB'], niva: ['21214', '21213'], ram: ['EZH', 'EZA'], w124: ['602.912', '602.911'], s211: ['646.961', '646.821'], duster: ['K9K 892', 'K9K 796'], forester: ['EJ202', 'EJ204'], zoe: ['5AM 450', '5AQ 601'] };
  const MASS = { akku: ['1,2 V, Nickel', '3,0 V, Lithium'], codier: ['6 Zylinder', '4 Zylinder'], schalterh: ['M18 × 1,5', 'M14 × 1,5'], schalterv: ['M18 × 1,5', 'M14 × 1,5'], leitungh: ['Ø 4,75 mm', 'Ø 6 mm'], leitungv: ['Ø 4,75 mm', 'Ø 6 mm'], atmung: ['Innen 8 mm', 'Innen 10 mm'], leckoel: ['Innen 3,2 mm', 'Innen 4 mm'], zwischen: ['Bolzen 14 mm', 'Bolzen 16 mm'], scheibe: ['Ø 276 mm', 'Ø 288 mm'], belag: ['für Scheibe Ø 276', 'für Scheibe Ø 288'], halter: ['für Scheibe Ø 276', 'für Scheibe Ø 288'], radlager: ['Außen Ø 80 mm', 'Außen Ø 85 mm'], nabe: ['Flansch 27 mm', 'Flansch 30 mm'], reifen: ['195/65 R15', '205/55 R16'], felge: ['15 Zoll', '16 Zoll'], ventil: ['Loch 11,3 mm', 'Loch 15,7 mm'], batterie: ['Länge 207 mm', 'Länge 242 mm'], riemen: ['1050 mm lang', '1180 mm lang'], nwring: ['Welle 30 mm', 'Welle 35 mm'], antrieb: ['27 Zähne', '36 Zähne'], pollen: ['254 × 235 mm', '216 × 200 mm'], spur: ['Gewinde M14', 'Gewinde M16'], koppel: ['Länge 278 mm', 'Länge 314 mm'], masse: ['Länge 250 mm', 'Länge 400 mm'], plus: ['Kabelschuh M8', 'Kabelschuh M10'], simmer: ['35 × 48 mm', '38 × 50 mm'], simmerg: ['40 × 56 × 8 mm', '42 × 58 × 8 mm'], dlager: ['40 × 68 × 19 mm', '45 × 75 × 20 mm'], elager: ['25 × 52 × 15 mm', '25 × 62 × 17 mm'], alager: ['30 × 62 × 16 mm', '30 × 72 × 19 mm'], flex: ['Innen Ø 50 mm', 'Innen Ø 55 mm'], luftfilter: ['285 × 168 mm', '345 × 135 mm'], ablass: ['M14 × 1,5', 'M12 × 1,5'], birne: ['H7', 'H4'], stecker: ['H7-Fassung', 'H4-Fassung'] };

  const stufe = (g = G) => { let s = 0; STUFEN.forEach((t, i) => { if (g.xp >= t.xp) s = i; }); return s; };
  const lvl = () => stufe() + 1;
  const hat = (id) => G.tools.includes(id) || G.leih[id] === G.tag;
  const deko = (id) => G.deko.includes(id);
  const ruf = () => (G.sterne.length ? G.sterne.reduce((a, b) => a + b, 0) / G.sterne.length : 4);
  const auto = (j) => CARS[j.car];
  const fehler = (j) => FEHLER[j.fehler];
  /** Manches Auto hat ein Teil, wo andere zwei haben. Das Feld statt am Auto sagt, welches dann gemeint ist. */
  const statt = (s, j) => ((CARS[j.car] || {}).statt || {})[s] || s;
  /** Platzhalter: {n} Zylinder, {k} betroffenes Außenteil, {t} sein Name, {an} {der} {den} mit Artikel davor */
  const res = (s, j) => { s = statt(String(s), j).replace(/\{n\}/g, j.n); if (!j.k || !s.includes('{')) return s; const t = teilname(j.k, j), [an, der, den] = artikel(t); return s.replace(/\{k\}/g, j.k).replace(/\{t\}/g, t).replace(/\{an\}/g, `${an} ${t}`).replace(/\{der\}/g, `${der} ${t}`).replace(/\{den\}/g, `${den} ${t}`); };
  const artikel = (n) => (/Kotfl|Schweller|deckel/.test(n) ? ['am', 'der', 'den'] : /Dach|teil$/.test(n) ? ['am', 'das', 'das'] : ['an der', 'die', 'die']);
  const text = (t, j) => res(typeof t === 'function' ? t(auto(j), j) : t, j);

  // ---------- Mehrere Fehler an einem Auto ----------
  /* Der erste Fehler steht direkt am Auftrag: fehler, klage, n, k, sagt. Alle weiteren stehen genauso in j.mehr, dazu
     genannt = der Kunde hat ihn selbst erwähnt, bekannt = Tag, an dem er dir aufgefallen ist, antwort = was der Kunde am Telefon sagt.
     probleme(j) macht aus jedem eine Ansicht des Auftrags, in der nur dieser eine Fehler steht. fehler, geloest, halb und stelle fragen immer
     nach einem einzelnen. Ansichten sind zum Lesen da: ganz ist der echte Auftrag, von der Eintrag in j.mehr. */
  const probleme = (j) => { const a = j.ganz || j; return [a, ...(a.mehr || []).map((m) => ({ ...a, horst: 0, ...m, mehr: null, von: m, ganz: a }))]; };
  const genannt = (v) => !v.von || !!v.von.genannt, bekannt = (v) => genannt(v) || !!v.von.bekannt, istLack = (v) => !!KLAGEN[v.klage].lack;
  const offene = (j) => probleme(j).filter((v) => !geloest(v)), bekannte = (j) => probleme(j).filter(bekannt), stufeVon = (v) => fehler(v).lvl || KLAGEN[v.klage].lvl;
  /** Leidet das Auto an einem dieser Fehler? Für Zeichnungen, darum auch mit halben Aufträgen. */
  const leidet = (j, ids) => (j ? (j.mehr || j.ganz ? probleme(j) : [j]).find((v) => ids.split(' ').includes(v.fehler)) : undefined);
  const aufzaehlen = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}` : l[0] || '');
  /** Worum geht es bei diesem Auto? Nur, was schon bekannt ist. */
  const kurz = (j) => bekannte(j).map((v) => KLAGEN[v.klage].kurz).join('. ');
  /** Ein Fehler, von dem der Kunde nichts gesagt hat, ist aufgefallen. Er wird angerufen und will ihn gleich mitgemacht haben. */
  function entdecke(v, satz) {
    if (bekannt(v)) return; const m = v.von, j = v.ganz; m.bekannt = G.tag; m.sagt = satz; m.antwort = pick(Mehrere.ANTWORT); m.frisch = 1; j.frist = Math.max(j.frist, G.tag + 1) + 1; save();
  }
  /** Was seit dem letzten Mal aufgefallen ist, einmal zum Vorzeigen */
  const aufgefallen = (j) => (j.mehr || []).filter((m) => m.frisch).map((m) => { delete m.frisch; return m; });
  const tagname = (t) => TAGE[t % 7];
  const uhr = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

  function neu(name) {
    G = { v: 1, leiter: 2, name: name || 'Meine Garage', tag: 1, zeit: AUF, geld: 260, xp: 0, sterne: [], tools: ['ratsche'], leih: {}, stoff: { reiniger: 2 }, plaetze: [{ buehne: 0, job: null }], hof: 1, hofJobs: [], jobs: {}, anfragen: [], bestell: [], leute: [], deko: [], gelernt: [], rueck: [], nr: 1, fertig: 0, schulden: 0, stumm: false, einfuehrung: true, autos: { golf7: 1 }, letzteAutos: ['golf7'] };
    G.anfragen.push(anfrage('belag_auf', 'golf7'));
    save(); return G;
  }
  // ---------- Spielstände ----------
  // Stand 1 liegt unter dem Namen, den es schon vor den Spielständen gab. So bleibt jede alte Garage erhalten.
  const KEY = 'schrauberbude.v1', STAENDE = 3, fach = (n) => (n === 1 ? KEY : `${KEY}.${n}`);
  let stand = 1; // der offene Spielstand
  const lies = (n) => { try { const s = JSON.parse(localStorage.getItem(fach(n))); return s && s.v === 1 ? auffrischen(s) : null; } catch (e) { return null; } };
  const schreib = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ohne Speicher spielen */ } };
  /* Teile, die inzwischen anders heißen: Sicherungskasten, Rückleuchte und das Innere der Automatik sind eigene Baugruppen geworden. */
  const UMZUG = { 'strom.kasten': 'sich.deckel', 'strom.relais': 'sich.relais', 'strom.sicherung': 'sich.ablinks', 'karoh.leuchte': 'leucht.glas', 'automatik.lamellen': 'trommel.ud', 'automatik.pumpe': 'atrieb.pumpe', 'automatik.wandler': 'atrieb.wandler' };
  /* Seit jeder Motor seinen eigenen Riementrieb, seine eigene Zündung und seinen eigenen Ventiltrieb hat, gibt es manche Fehler in mehreren Fassungen:
     Es gilt die erste, die zum Auto passt. */
  const FASSUNG = [['wellehin', 'kardan_getr'], ['autowelle', 'kardan_auto'], ['pumpe', 'pumpe_riemen', 'reibrad', 'pumpe_eigen'], ['riemenservice', 'riemenservice_ohne'], ['wapu_leck', 'wapu_tropft', 'pumpe_hinten'], ['insp_zahn', 'insp_zahn_ohne'],
    ['spule', 'spulehalb', 'modultot'], ['oel_im_schacht', 'oelschacht_kabel', 'oelschacht_modul', 'kabelbruch', 'modultot'], ['lmm', 'mapfalsch', 'saugdicht'], ['kwsensor', 'winkelgeber'], ['nwsensor', 'winkelgeber', 'kwsensor'], ['stoessel', 'stoessel_block']];
  /** Wie ein Teil an diesem Auto heißt, seit jedes so gebaut ist wie in echt: ein Spulenblock statt einzelner Spulen, ein Drucksensor statt des Luftmassenmessers, nur ein Geber für die Drehzahl, die Kardanwelle beim Antriebsstrang */
  const umbau = (k, c) => { const b = Motorbau.B(c), gibt = (x) => teil(x).wenn(c); return Klappen.umzug(k, c).replace(/(kupplung|automatik)\.welle$/, (x) => (Boden.kardan(c) && !c.allrad ? 'strang.welle' : x)).replace('zahn.wapu', Triebe.wapu(c)).replace(/motor\.spule\d/, (x) => (b.zuend && b.zuend !== 'einzel' && !gibt(x) ? 'motor.zspule' : x)).replace(/motor\.lmm$/, (x) => (b.luft === 'map' ? 'motor.map' : x))
    .replace(/motor\.(kw|nw)sensor$/, (x, art) => { const y = `motor.${art === 'kw' ? 'nw' : 'kw'}sensor`; return !gibt(x) && gibt(y) ? y : x; }); };
  /** Was seither im Weg sitzt, muss vorher heraus gewesen sein. wer = ausgebaute Teile, die das betrifft, was = Teile, die dazukommen dürfen */
  function ergaenze(j, wer, was) { for (let i = 0; i < j.raus.length; i++) { const vor = wer.test(j.raus[i]) && needs(j.raus[i], j).find((x) => was.test(x) && !j.raus.includes(x)); if (vor) j.raus.splice(i--, 0, vor); } }
  /** Was am Auto nicht mehr vorkommt, fliegt aus dem Auftrag, die Wasserpumpe zieht dorthin um, wo sie bei diesem Motor sitzt, und was seither im Weg ist, ist mit ausgebaut.
      Was die alte Fassung brauchte und die neue nicht, darf niemandem als unnötig angekreidet werden: j.ueber merkt es sich, bis die Bestellungen durch sind. */
  const MOTORTEILE = /^(riemen|zahn|kette|kuehl|motor|kopf)\./;
  function trieb(j, da) {
    const c = CARS[j.car], P = MOTORTEILE, neuName = (k) => umbau(k, c), passt = (k) => { const x = k.split(':').pop(); return !P.test(x) || da(x, j); };
    [j, ...(j.mehr || [])].forEach((v) => {
      const l = FASSUNG.find((x) => x[0] === v.fehler), f = l && l.find((x) => FEHLER[x] && FEHLER[x].nur(c)); if (!f || f === v.fehler) return;
      const A = FEHLER[v.fehler], N = FEHLER[f], sicht = { ...j, ...v, fehler: f }, neu = N.fix.flat(), lang = (s) => s.map((x) => res(x, v)), fertig = A.fix.some((s) => lang(s).every((x) => j.done.includes(x)));
      j.ueber = [...(j.ueber || []), ...lang(A.fix.flat()).map(neuName).filter((k) => !neu.includes(k))]; v.fehler = f;
      if (fertig) j.done.push(...lang(N.fix[0]).filter((k) => !j.done.includes(k))); // war schon richtig repariert und bleibt es
      Object.keys(j.tests).filter((p) => A.b[p] !== undefined && !fertig).forEach((p) => { if (N.b[p] === undefined) delete j.tests[p]; else j.tests[p].t = text(N.b[p], sicht); }); // was er schon gemessen hat, steht jetzt so da, wie es dieser Motor zeigt
    });
    if (!da('motor.spule1', j)) { delete j.lose['motor.spule']; Object.keys(j.drin).filter((k) => /^motor\.spule/.test(k)).forEach((k) => { delete j.drin[k]; }); }
    ['raus', 'done', 'mangel', 'rostfrei'].forEach((l) => { if (j[l]) j[l] = [...new Set(j[l].map(neuName).filter(passt))]; });
    ['neu', 'blick', 'fest'].forEach((o) => { if (j[o]) j[o] = Object.fromEntries(Object.entries(j[o]).map(([k, v]) => [neuName(k), v]).filter(([k]) => passt(k))); });
    (j.ueber || []).forEach((k) => { delete j.neu[k]; });
    if (j.leer.klima && !da('riemen.klima', j) && c.sprit !== 'E' && c.id !== 'prius') delete j.leer.klima;
    ergaenze(j, /^(riemen|zahn|kette|kuehl|motor|kopf|abgas)\.|^oel\.simmer$/, /^(riemen|zahn|kette|kuehl|motor|kopf|abgas)\./);
  }
  /** Früher hatte jeder Motor vier Kerzen, Spulen und Einspritzventile. Beim Dreizylinder verschwindet der vierte Platz. Lag oder saß dessen Stück woanders,
      heißt es jetzt wie das, dem ein Platz fehlt, und nimmt mit, was man darüber weiß: neu, schon angesehen, Pfusch. */
  function zylinderzahl(j, c) {
    const z = c.zyl, zuviel = (k) => { const m = /^motor\.(?:spule|kerze|duese)(\d)$/.exec(k); return !!m && +m[1] > z; }, um = {};
    if (!z || c.wankel) return; [j, ...(j.mehr || [])].forEach((v) => { if (v.n > z && !/leucht\./.test(FEHLER[v.fehler].fix.flat().join())) v.n -= z; });
    const gehoert = /^Zylinder (\d) schlägt/.exec((j.tests.ventilohr || {}).t || ''); if (gehoert) [j, ...(j.mehr || [])].forEach((v) => { if (v.fehler === 'stoessel') v.n = +gehoert[1]; }); // hier war es immer der fünfte
    // Beim Motor mit zwei Köpfen muss für den Ventildeckel jetzt eine Spule von dessen eigener Reihe heraus
    const vor = j.raus.includes('kopf.deckel') && needs('kopf.deckel', j).find((k) => sippe(k) && !j.raus.includes(k)); if (vor) { const s = stueck(vor, j); j.raus.splice(j.raus.indexOf('kopf.deckel'), 0, vor); j.lose[sippe(vor)] = [...lose(sippe(vor), j), s]; delete j.drin[vor]; }
    if (z > 3) return; // vier waren immer da, die weiteren sitzen einfach noch drin
    ['motor.spule', 'motor.kerze', 'motor.duese'].forEach((f) => {
      const orte = Zylinder.bis(z).map((i) => f + i), volle = orte.filter((p) => !j.raus.includes(p)), sitzt = (p) => j.drin[p] || p, drin = volle.map(sitzt).filter((s) => !zuviel(s));
      let bank = (j.lose[f] || []).filter((s) => !zuviel(s));
      // Fehlt keine Nummer mehr, liegt auf der Werkbank eines zu viel, und das verschwindet
      const nimm = (s) => { if (!zuviel(s)) return s; const n = orte.find((o) => !drin.includes(o) && !bank.includes(o)) || orte.find((o) => !drin.includes(o)); bank = bank.filter((o) => o !== n); drin.push(n); um[s] = n; return n; };
      volle.forEach((p) => { const s = nimm(sitzt(p)); if (s === p) delete j.drin[p]; else j.drin[p] = s; }); delete j.drin[f + 4];
      if (j.lose[f]) { const rest = j.lose[f].find(zuviel), s = rest && bank.length < z - volle.length ? nimm(rest) : ''; j.lose[f] = s ? [...bank, s] : bank; }
    });
    const weg = (k) => zuviel(k) || Object.values(um).includes(k), neuName = (k) => um[k] || k;
    ['raus', 'rostfrei'].forEach((l) => { if (j[l]) j[l] = j[l].filter((k) => !zuviel(k)); }); Object.keys(j.fest).filter(zuviel).forEach((k) => { delete j.fest[k]; });
    ['done', 'mangel'].forEach((l) => { j[l] = j[l].filter((k) => um[k] || !weg(k)).map(neuName); });
    ['neu', 'blick'].forEach((o) => { j[o] = Object.fromEntries(Object.entries(j[o]).filter(([k]) => um[k] || !weg(k)).map(([k, v]) => [neuName(k), v])); });
  }
  /** Früher ging der Aufstieg schneller. Wer da schon gespielt hat, behält Rang und Fortschritt: Die Punkte rücken an dieselbe Stelle auf der neuen Leiter. */
  function leiter(g) {
    if (g.leiter) return; const alt = [0, 45, 150, 340, 640, 1100], s = alt.filter((x) => g.xp >= x).length - 1, neu = STUFEN[s].xp, a = alt[s], b = alt[s + 1];
    g.xp = Math.floor(neu + (b ? (g.xp - a) / (b - a) * (STUFEN[s + 1].xp - neu) : g.xp - a)); g.leiter = 2;
  }
  /** Aufträge aus älteren Fassungen: Bei gleichen Teilen merkt sich das Spiel seither, welches Stück wo sitzt, und ein paar Teile sind umgezogen. */
  function auffrischen(g) {
    leiter(g);
    if (!g.autos) { g.autos = {}; Object.keys(CARS).forEach((id) => { if (!/kaefer|rx8/.test(id)) g.autos[id] = 1; }); g.letzteAutos = g.letztesAuto ? [g.letztesAuto] : []; delete g.letztesAuto; } // früher hat niemand mitgezählt, nur Käfer und RX-8 waren sicher noch nie da
    const da = (k, j) => { const s = SCENES[k.split('.')[0]], p = teil(k), c = CARS[j.car]; return !!p && s.wenn(c) && (!p.wenn || p.wenn(c, j)); };
    const neuName = (k) => k.replace(/[a-z]+\.[a-z]+$/, (x) => UMZUG[x] || x), istNeu = (k) => Object.values(UMZUG).some((x) => k.endsWith(x));
    [...Object.values(g.jobs), ...g.anfragen, ...g.rueck.map((r) => r.a)].forEach((j) => {
      if (!j.drin) { j.drin = {}; j.lose = {}; j.raus.forEach((k) => { const f = sippe(k); if (f) (j.lose[f] = j.lose[f] || []).push(k); }); }
      zylinderzahl(j, CARS[j.car]);
      if (j.car === 'model3' && j.fehler === 'kurzschluss') j.fehler = 'stecker'; // dieses Auto sichert elektronisch ab, hier war es immer nur der Stecker
      if (j.raus.includes('strom.haupt') && !da('strom.haupt', j)) j.raus.splice(j.raus.indexOf('strom.haupt'), 1); // beim Elektroauto gibt es sie nicht mehr
      if (j.raus.includes('strom.haupt') && !j.raus.includes('strom.vdeckel')) j.raus.splice(j.raus.indexOf('strom.haupt'), 0, 'strom.vdeckel'); // die Vorsicherungen haben inzwischen einen Deckel
      trieb(j, da);
      ['raus', 'done', 'mangel'].forEach((l) => { j[l] = j[l].filter((k) => !/rad\.abs$/.test(k) || da('rad.abs', j)); }); ['neu', 'blick'].forEach((o) => { if ('rad.abs' in j[o] && !da('rad.abs', j)) delete j[o]['rad.abs']; }); // der Golf II hatte einmal einen ABS-Sensor, den es an ihm nie gab
      if (j.raus.includes('kupplung.getriebe') && !CARS[j.car].softip) ['kupplung.seil', 'kupplung.nehmer', 'kupplung.glager'].forEach((k) => { if (!j.raus.includes(k) && da(k, j)) j.raus.splice(j.raus.indexOf('kupplung.getriebe'), 0, k); }); // hängen am Getriebe und müssen vorher ab gewesen sein
      ergaenze(j, /^(kupplung\.(getriebe|simmerg)|automatik\.ausbau)$/, /^strang\./); // die Welle vom Getriebe gehört jetzt zum Antriebsstrang, und beim Allrad sind es mehrere
      if (j.done.includes('c:strang.vtg') && Strang.hebel(CARS[j.car]) && !j.done.includes('vtg.kette')) j.done.push('vtg.kette'); // die Kette hat jetzt einen eigenen Platz im Verteilergetriebe
      if (j.fuell.getr && j.fuell.getr.stoff === 'gl4' && Getriebe.achs(CARS[j.car])) j.fuell.getr.stoff = 'gl45'; // galt damals als richtig
      if ([...j.raus, ...j.done, ...j.mangel, ...Object.keys(j.neu), ...Object.keys(j.blick)].some((k) => neuName(k) !== k)) {
        const passt = (k) => !istNeu(k) || da(k.split(':').pop(), j); // nicht jedes Auto hat den neuen Platz
        ['raus', 'done', 'mangel', 'rostfrei'].forEach((l) => { if (j[l]) j[l] = j[l].map(neuName).filter(passt); });
        ['neu', 'blick', 'fest'].forEach((o) => { if (j[o]) j[o] = Object.fromEntries(Object.entries(j[o]).map(([k, v]) => [neuName(k), v]).filter(([k]) => passt(k))); });
      }
      // Die Trommelbremse hinten ist eine eigene Baugruppe geworden, die Backen sind darin ein eigenes Teil
      ['raus', 'done', 'mangel'].forEach((l) => { if (j[l].includes('hachse.trommel')) j[l] = j[l].flatMap((k) => (k !== 'hachse.trommel' ? [k] : l === 'done' ? ['bremst.trommel', 'bremst.backen'] : ['bremst.trommel'])); });
      ['neu', 'blick', 'fest'].forEach((o) => { if (j[o] && 'hachse.trommel' in j[o]) { j[o]['bremst.trommel'] = j[o]['hachse.trommel']; if (o === 'neu') j[o]['bremst.backen'] = j[o]['hachse.trommel']; delete j[o]['hachse.trommel']; } });
      ergaenze(j, /^(hachse\.zapfen|bremst\.trommel)$/, /^bremst\.(trommel|lager2)$/); ergaenze(j, /^hachse\.zapfen$/, /^bremsh\.(?!service|motor)/);
      ergaenze(j, /^(automatik|atrieb|trommel)\./, /^(automatik|atrieb|trommel)\.|^rad\.rad$/); ergaenze(j, /^fahrwerk\./, /^fahrwerk\.|^rad\.rad$/);
      if (!j.achse && j.done.includes('c:fahrwerk.spur')) Achse.setz(j, 'ev', Achse.ideal(j, 'ev')); else if (!j.achse && j.spurAuf) Achse.verdreh(j, 'ev'); // früher gab es nur richtig oder falsch und keine Winkel
    });
    g.bestell.forEach((b) => { b.key = UMZUG[b.key] || (b.key === 'hachse.trommel' ? 'bremst.trommel' : b.key); const j = g.jobs[b.job]; if (j && sippe(b.key) && nr(b.key) > Zylinder.anzahl(b.key, CARS[j.car])) b.key = b.key.slice(0, -1) + 1; if (j) b.key = umbau(b.key, CARS[j.car]); });
    g.bestell = g.bestell.filter((b) => { const j = g.jobs[b.job]; if (!j || !MOTORTEILE.test(b.key) || (da(b.key, j) && !(j.ueber || []).includes(b.key))) return true; if (!b.weg) g.geld += b.preis; return false; });
    [...Object.values(g.jobs), ...g.anfragen, ...g.rueck.map((r) => r.a)].forEach((j) => { delete j.ueber; });
    return g;
  }
  /** Den zuletzt gespielten Stand öffnen, sonst den ersten, den es gibt. null = noch nie gespielt */
  function load() {
    let n = 1;
    try {
      n = +localStorage.getItem(`${KEY}.offen`) || 1;
      for (let i = 1; i <= STAENDE; i++) { const roh = localStorage.getItem(fach(i)); if (roh && !lies(i)) schreib(`${fach(i)}.defekt`, roh); } // unlesbar heißt nicht wertlos: aufheben statt überschreiben
    } catch (e) { /* dann der erste */ }
    const da = [n, 1, 2, 3].find((x) => lies(x)); stand = da || 1; G = da ? lies(da) : null; return G;
  }
  function save() { schreib(fach(stand), JSON.stringify(G)); }
  /** Was in den drei Fächern liegt, für die Auswahl */
  const staende = () => Array.from({ length: STAENDE }, (_, i) => { const n = i + 1, g = n === stand ? G : lies(n); return { n, offen: n === stand, leer: !g, ...(g && { name: g.name, tag: g.tag, geld: g.geld, fertig: g.fertig, autos: Object.keys(g.jobs).length, titel: STUFEN[stufe(g)].name }) }; });
  /** Anderen Stand öffnen. Ein leeres Fach bekommt eine neue Garage, der Ton bleibt, wie er ist. */
  function oeffne(n) {
    save(); const g = lies(n), stumm = G.stumm; stand = n; schreib(`${KEY}.offen`, String(n));
    if (g) G = g; else { neu(`Garage ${n}`); G.stumm = stumm; } save(); return G;
  }
  function loesche(n) { if (n !== stand) { try { localStorage.removeItem(fach(n)); } catch (e) { /* war nie da */ } } }

  // ---------- Kundschaft ----------
  /** Außenteile und Farben, an denen dieser Lackfehler bei diesem Auto vorkommt */
  /** Bleche, die dieser Fehler treffen kann. f.blech: nur aus 'stahl' oder nur aus 'alu' */
  const stellen = (f, c) => (f.k || []).filter((k) => Karo.lackierbar(k, c) && (!f.blech || (!Karo.kunst(k, c) && (f.blech === 'alu') === Aussen.alu(k, c)))), farben = (f, c) => (f.farbe ? c.farben.filter((h) => f.farbe(h)) : c.farben);
  /** Eines aus der Liste, w sagt, wie oft es im Vergleich zu den anderen drankommen soll */
  const gewichtet = (l, w) => { let r = Math.random() * l.reduce((a, x) => a + w(x), 0); return l.find((x) => (r -= w(x)) <= 0) || l[l.length - 1]; };
  /** Wer als Nächstes kommt. Gewählt wird der Reihe nach: Schwierigkeit, Beschwerde, Fehler, Auto. So entscheidet nicht, wovon es am meisten gibt.
      reiz: Ein Auto, das noch nie da war, kommt dreimal so oft, eines, das schon oft da war, seltener, und die letzten vier fast nie. */
  const MISCHUNG = [5, 3, 1.6, 1, .7]; // eigener Rang, einer darunter, zwei darunter
  function zieh() {
    const L = Math.min(MISCHUNG.length, lvl()), autos = Object.values(CARS).filter((c) => c.lvl <= L), offen = [...G.anfragen, ...Object.values(G.jobs)], frei = autos.filter((c) => !offen.some((o) => o.car === c.id)), stufen = {};
    const male = (c) => G.autos[c.id] || 0, mittel = autos.reduce((a, c) => a + male(c), 0) / autos.length;
    const reiz = (c) => (G.letzteAutos.includes(c.id) ? .15 : male(c) ? Math.min(2, Math.max(.05, ((mittel + 1) / (male(c) + 1)) ** 2)) : 3); // im Quadrat, sonst überwiegt, wer viele eigene Fehler hat
    /* Etwa jedem zehnten Auto fehlt nichts. Das kommt erst, wenn man schon weiß, wie ein krankes klingt, und nie zweimal gleichzeitig. */
    const sorge = G.fertig >= 8 && !offen.some((o) => FEHLER[o.fehler].gesund) && chance(.1);
    const sammle = (gesund) => { for (const id in FEHLER) {
      const f = FEHLER[id], k = KLAGEN[f.c], l = f.lvl || k.lvl; if (!!f.gesund !== gesund || l > L || offen.some((o) => leidet(o, id))) continue;
      const cs = frei.filter((c) => k.nur(c) && (!f.nur || f.nur(c)) && (!f.k || stellen(f, c).length) && farben(f, c).length); if (!cs.length) continue;
      const s = stufen[l] = stufen[l] || {}; const w = G.gelernt.includes(id) ? .35 : 1; (s[f.c] = s[f.c] || []).push({ id, cs, w, r: w * cs.reduce((a, c) => a + reiz(c), 0) / cs.length });
    } };
    if (sorge) sammle(true);
    if (!Object.keys(stufen).length) sammle(false);
    const ls = Object.keys(stufen); if (!ls.length) return null; const summe = (l, k = 'w') => l.reduce((a, x) => a + x[k], 0), zuletzt = G.zuletzt || [];
    const l = gewichtet(ls, (x) => { const alle = Object.values(stufen[x]).flat(); return MISCHUNG[L - x] * Math.min(1, alle.length / 40) * summe(alle) / alle.length; }); // wo es wenig gibt oder man schon alles kennt, kommt seltener etwas
    const klage = gewichtet(Object.keys(stufen[l]), (x) => summe(stufen[l][x], 'r') / Math.sqrt(summe(stufen[l][x])) * (zuletzt.includes(x) ? .2 : 1)), f = gewichtet(stufen[l][klage], (x) => x.r), c = gewichtet(f.cs, reiz);
    G.autos[c.id] = male(c) + 1; G.letzteAutos = [c.id, ...G.letzteAutos].slice(0, 4); G.zuletzt = [klage, ...zuletzt].slice(0, 5); return [f.id, c.id];
  }
  /** Kilometerstand: Zwölf Jahre lang fährt ein Auto viel, danach wird es geschont. Diesel kauft, wer weit fährt. */
  const gefahren = (c, alter) => Math.round((Math.min(alter, 12) + Math.max(0, alter - 12) * .35) * (9000 + rnd(9000)) * (c.sprit === 'D' ? 1.35 : schlicht(c) ? .5 : 1) / 100) * 100 + rnd(100);
  function anfrage(fid, cid, extra = {}) {
    const zufall = !fid; if (zufall) { const z = zieh(); if (!z) return null; [fid, cid] = z; }
    const c = CARS[cid], f = FEHLER[fid], bj = c.jahr[0] + rnd(c.jahr[1] - c.jahr[0] + 1), erster = leiden(fid, c), mehr = extra.mehr || (zufall ? Mehrere.wuerfeln(c, erster, lvl()) : []);
    const alle = [f, ...mehr.map((m) => FEHLER[m.fehler])], [jahr, km] = Heft.passend(c, { faellig: alle.flatMap((x) => x.faellig || []) }, bj, gefahren(c, 2026 - bj));
    const grenze = 200000 + rnd(500) * 1000, neuer = chance(.5), mon = 1 + rnd(12);
    return { id: G.nr++, car: cid, farbe: pick(alle.reduce((l, x) => l.filter((h) => farben(x, c).includes(h)), c.farben)), jahr, km, kunde: pick(KUNDEN), ...erster, mehr,
      fin: grenze + (neuer ? 1 : -1) * (1000 + rnd(90000)), finGrenze: grenze, code: NUR_EINER.test(cid) ? 0 : rnd(2), bau: mon, bauGrenze: mon > 6 ? 6 : 7, mass: {}, massBekannt: {}, bis: G.tag + 2, raus: [], drin: {}, lose: {}, neu: {}, done: [], tests: {}, blick: {}, leer: {}, fuell: {}, mangel: [], kosten: 0, unnoetig: 0, min: 0, fest: {}, ...extra };
  }
  /** Satz des Kunden. {toepfe}: so viele Zylinder laufen noch, wenn einer ausfällt */
  const klagt = (f, c) => pick(f.sagt || KLAGEN[f.c].sagt).replace('{toepfe}', Zylinder.wort(c.zyl - 1));
  /** Ein Fehler an diesem Auto mit allem, was zu ihm gehört: Klage, betroffener Zylinder oder Platz, betroffenes Außenteil, Satz des Kunden */
  const leiden = (fid, c) => { const f = FEHLER[fid]; return { fehler: fid, klage: f.c, n: f.n ? pick(typeof f.n === 'function' ? f.n(c) : f.n) : 1 + rnd(c.zyl || 4), k: f.k ? pick(stellen(f, c)) : undefined, sagt: klagt(f, c) }; };
  function kundschaft(morgens) {
    const max = Math.min(5, 1 + Math.ceil(G.plaetze.length * 1.2) + (deko('neon') ? 1 : 0));
    let n = morgens ? 1 + (chance(.5 + ruf() / 12) ? 1 : 0) + (deko('neon') && chance(.6) ? 1 : 0) : (chance(.35) ? 1 : 0);
    if (morgens && ruf() < 2.5) n = 1;
    while (n-- > 0 && G.anfragen.length < max) { const a = anfrage(); if (a) G.anfragen.push(a); }
  }
  const frei = () => G.plaetze.findIndex((p) => !p.job);
  function annehmen(id) {
    const i = G.anfragen.findIndex((a) => a.id === id), j = G.anfragen[i], p = frei();
    if (p < 0 && G.hofJobs.length >= G.hof) return meld('Kein Platz frei. Bau aus oder mach erst ein Auto fertig.', 'warn');
    G.anfragen.splice(i, 1); G.jobs[j.id] = j;
    if (p >= 0) G.plaetze[p].job = j.id; else G.hofJobs.push(j.id);
    const N = probleme(j).filter(genannt), l = Math.max(...N.map(stufeVon));
    j.frist = G.tag + [2, 4, 6, 9, 11][l - 1] + N.length - 1 + (deko('radio') ? 1 : 0); j.start = G.tag;
    save(); return j;
  }
  function ablehnen(id) {
    const i = G.anfragen.findIndex((a) => a.id === id), a = G.anfragen[i]; G.anfragen.splice(i, 1);
    if (a.gratis) { stern(1); stern(1); meld(`${a.kunde} schreibt eine böse Bewertung.`, 'warn'); }
    save();
  }
  const stern = (s) => { G.sterne.push(s); if (G.sterne.length > 12) G.sterne.shift(); };
  const platzVon = (j) => G.plaetze.findIndex((p) => p.job === j.id);

  // ---------- Zeit ----------
  const tempo = () => (deko('licht') ? .95 : 1);
  /** Arbeitszeit verbrauchen. false, wenn schon Feierabend ist. */
  function arbeite(min, j) {
    if (G.zeit >= ZU) { meld('Es ist nach 18 Uhr. Mach Feierabend.', 'warn'); return false; }
    min = Math.max(1, Math.round(min * tempo())); if (j) j.min += min; weiter(min); return true;
  }
  function weiter(min) {
    const v = G.zeit; G.zeit += min;
    [720, 900].forEach((t) => { if (v < t && G.zeit >= t) { const n = G.anfragen.length; kundschaft(false); if (G.anfragen.length > n) meld('Neue Kundschaft steht am Tor.'); } });
    lieferung(); leuteFertig(); save();
  }
  function lieferung() {
    const n = {};
    G.bestell.forEach((b) => { if (!b.da && (b.tag < G.tag || (b.tag === G.tag && b.zeit <= G.zeit))) { b.da = true; n[b.name] = (n[b.name] || 0) + 1; } });
    Object.entries(n).forEach(([name, k]) => meld(`Lieferung: ${k > 1 ? `${k} × ` : ''}${name}`, 'gut'));
  }
  function leuteFertig() {
    Object.values(G.jobs).forEach((j) => {
      if (j.helfer && (j.helfer.tag < G.tag || (j.helfer.tag === G.tag && j.helfer.zeit <= G.zeit))) {
        const w = j.helfer.id; delete j.helfer; alleEin(j); meld(`${LEUTE[w].name} hat den ${auto(j).name} zusammengebaut.`, 'gut');
      }
    });
  }
  const miete = () => 18 + (G.plaetze.length - 1) * 16 + G.plaetze.reduce((a, p) => a + p.buehne * 4, 0);
  const loehne = () => G.leute.reduce((a, l) => a + LEUTE[l].lohn, 0);
  function feierabend() {
    const b = { tag: G.tag, miete: miete(), loehne: loehne() };
    G.geld -= b.miete + b.loehne;
    G.tag += tagname(G.tag) === 'Sa' ? 2 : 1; G.zeit = AUF;
    G.anfragen = G.anfragen.filter((a) => a.bis >= G.tag || a.gratis);
    G.rueck.filter((r) => r.tag <= G.tag).forEach((r) => G.anfragen.unshift(r.a)); G.rueck = G.rueck.filter((r) => r.tag > G.tag);
    kundschaft(true); lieferung(); leuteFertig(); save();
    return b;
  }
  /** Nächster Zeitpunkt heute, an dem etwas passiert. */
  function naechstes() {
    const t = [...G.bestell.filter((b) => !b.da && b.tag === G.tag).map((b) => b.zeit), ...Object.values(G.jobs).filter((j) => j.helfer && j.helfer.tag === G.tag).map((j) => j.helfer.zeit), ...Object.values(G.jobs).filter((j) => j.kleb && j.kleb.tag === G.tag).map((j) => j.kleb.zeit)].filter((x) => x > G.zeit && x <= ZU);
    return t.length ? Math.min(...t) : null;
  }

  // ---------- Zerlegen ----------
  const needs = (key, j) => { const [s, t] = key.split('.'), p = teil(key), n = (typeof p.need === 'function' ? p.need(auto(j), j) : p.need) || [], davor = Klappen.davor(key, auto(j)).filter((k) => !n.includes(k)); return [...n, ...davor].filter((k) => { const q = teil(k), sc = SCENES[k.split('.')[0]]; return q && sc.wenn(auto(j)) && (!q.wenn || q.wenn(auto(j), j)); }); };
  const istRaus = (key, j) => j.raus.includes(key);

  // ---------- Gleiche Teile ----------
  /* Zündspulen, Kerzen, Einspritzventile, Pumpe-Düse-Elemente und Batteriemodule sind untereinander gleich: Jedes Stück passt auf jeden Platz, und ein Fehler wandert mit.
     'motor.spule3' ist am Auto der Platz, in neu, done und blick das Stück, das auf diesem Platz gekommen ist.
     j.drin sagt, welches Stück auf einem Platz sitzt, wenn es nicht das eigene ist. j.lose sind die Stücke auf der Werkbank, je Sippe. */
  const sippe = (key) => (/^(motor\.(spule|kerze|duese)|kopf\.pd|hv\.modul)\d$/.test(key) ? key.slice(0, -1) : '');
  /** Am Wankelmotor gibt es Kerzen und Einspritzventile in mehreren Sorten. Nur gleiche passen auf denselben Platz. '' = alle sind gleich */
  const sorte = (key, j) => (auto(j).wankel ? Wankel.sorte(key) : ''), gleich = (a, b, j) => sorte(a, j) === sorte(b, j);
  const nr = (key) => +key.slice(-1), anzahl = (f, j) => Zylinder.anzahl(f, auto(j)), geschwister = (f, j) => Zylinder.bis(anzahl(f, j)).map((i) => f + i);
  /** Welches Stück sitzt auf diesem Platz? '' = der Platz ist leer */
  const stueck = (platz, j) => (istRaus(platz, j) ? '' : j.drin[platz] || platz);
  /** Auf welchem Platz sitzt dieses Stück? '' = es liegt auf der Werkbank */
  const sitz = (s, j) => (sippe(s) ? geschwister(sippe(s), j).find((p) => stueck(p, j) === s) || '' : s);
  const lose = (f, j) => j.lose[f] || [];
  /** Welches lose Stück kommt auf diesen Platz, wenn niemand etwas anderes sagt? Das eigene, sonst eines, das keinen leeren Platz hat. */
  const handteil = (platz, j) => { const l = lose(sippe(platz), j).filter((s) => gleich(s, platz, j)); return l.includes(platz) ? platz : l.find((s) => !istRaus(s, j)) || l[0]; };
  const stueckname = (s, j) => { const n = gattung(s, j); return j.neu[s] ? `${n}, neu` : `${n} von ${auto(j).wankel ? Wankel.platz(s) : `${/modul/.test(s) ? 'Platz' : 'Zyl.'} ${nr(s)}`}`; };
  const gattung = (key, j) => (auto(j).wankel && sippe(key) ? Wankel.gattung(key) : teilname(key, j).replace(/ (Zyl\. )?\d$/, ''));
  /** Zylinder oder Modulplatz, an dem sich der Fehler gerade zeigt */
  const stelle = (j) => { const s = fehler(j).fix[0].map((x) => res(x, j)).find(sippe), p = s && sitz(s, j); return p ? nr(p) : j.n; };
  /** Quertauschen: das Teil am kranken Zylinder gegen das vom Nachbarn. Sind die beiden schon vertauscht, geht es wieder zurück. plaetze = welche zwei, wenn die Prüfung das selbst festlegt */
  function quertausch(f, j, plaetze) {
    const a = plaetze ? plaetze[0] : stelle(j), x = stueck(f + a, j), b = plaetze ? plaetze[1] : nr(x) !== a ? nr(x) : a === anzahl(f, j) ? a - 1 : a + 1, y = stueck(f + b, j);
    [[f + a, y], [f + b, x]].forEach(([p, s]) => { if (p === s) delete j.drin[p]; else j.drin[p] = s; }); return [a, b];
  }
  /** Was muss noch ab, bevor man an dieses Teil kommt? Gilt auch fürs Einbauen: Hinter ein Rad, das nur zum Schieben dran ist, kommt man nicht. */
  const sperre = (key, j) => needs(key, j).filter((k) => !istRaus(k, j));
  /** Baugruppen und einzelne Teile, die in diesem Teil stecken. Ein Austauschgetriebe oder ein Austauschmotor bringt sie neu mit. */
  const steckt = (key, k) => (teil(key).gruppen || []).some((x) => x === k || x === k.split('.')[0]);
  /** Was muss vorher wieder rein? Alles, was danach ausgebaut wurde, und das Teil, an dem es sitzt. neu = es kommt ein neues Teil, was im alten steckt, bleibt dort. */
  const davor = (key, j, neu) => (HINTERM_RAD[key] ? radzu(j, key) : [...j.raus.filter((k) => needs(k, j).includes(key) && !(neu && steckt(key, k))), ...[wert(teil(key).sitzt, auto(j))].filter((k) => k && istRaus(k, j))]);
  /* Das Rad hält auch vor einer offenen Bremse oder ohne Radhausschale, ohne Scheibe, Nabe oder Lenker hält es nicht. */
  const HINTERM_RAD = { 'rad.rad': /^(rad\.(sattel|belag|halter)|fahrwerk\.koppel|karov\.schale|hydr\.schlauch)$/, 'hachse.rad': /^bremsh\.(?!scheibe)/ };
  const hintermRad = (j, rad) => j.raus.filter((k) => HINTERM_RAD[rad].test(k));
  const radzu = (j, rad) => j.raus.filter((k) => k !== rad && !HINTERM_RAD[rad].test(k) && needs(k, j).includes(rad));
  const wert = (v, c) => (typeof v === 'function' ? v(c) : v);
  const schrauben = (key, j) => { const b = teil(key).bolts; return (typeof b === 'function' ? b(auto(j), j) : b) || []; };
  const nm = (key, j) => wert(teil(key).nm, auto(j)), winkel = (key, j) => wert(teil(key).winkel, auto(j));
  /** Ohne dieses Teil stimmen die Steuerzeiten nicht mehr */
  const steuert = (key, j) => !!wert(teil(key).steuern, auto(j));
  const teilname = (key, j) => { const p = teil(key), c = auto(j); return p.gl && c.sprit === 'D' ? p.gl : p.nenn ? p.nenn(c) : p.name; };
  function dauer(key, j) {
    const p = teil(key), sc = SCENES[key.split('.')[0]], pl = G.plaetze[platzVon(j)];
    let m = wert(p.min, auto(j));
    if (schrauben(key, j).length) m *= hat('schlag') ? .6 : hat('akku') ? .76 : 1;
    if (wert(sc.lift, auto(j))) m *= pl && pl.buehne ? BUEHNEN[pl.buehne].tempo * (pl.buehne === 1 && /kupplung|automatik|abgas|oel/.test(key) ? 1.15 : 1) : hat('heber') ? 1.1 : 1.6;
    return Math.max(1, Math.round(m * tempo()));
  }
  /** Rostige Schraube? */
  const rostet = (key, j) => !G.einfuehrung && (nm(key, j) || 0) >= 20 && !(j.rostfrei || []).includes(key) && !j.neu[key] && chance(Math.min(.3, (2026 - j.jahr) / 110));
  /* Achse: Was die Werkstatt verstellt hat, muss sie auch wieder einstellen. spurAuf = vorn, hintenAuf = hinten. Die Winkel selbst kennt Achse (vermessung.js).
     spurAuf 'mit': Vorn hat niemand etwas gelöst, aber hinten stimmt die Richtung nicht mehr, gegen die man vorn misst. Kommt die zurück, stimmt auch vorn wieder alles. */
  const SPUR = { ev: ['spurAuf', 'c:fahrwerk.spur'], eh: ['hintenAuf', 'c:hachse.spurlenker'] };
  const spurOffen = (j, k) => { const [flagge, arbeit] = SPUR[k]; j[flagge] = true; j.done = j.done.filter((x) => x !== arbeit); };
  /** Etwas an der Achse ist gelöst: Dieser Winkel stimmt nicht mehr. */
  function verstellen(k, j) { if (!k) return; Achse.verdreh(j, k); spurOffen(j, k); achsstand(j); }
  /** Was schon eingestellt war und nicht mehr passt, zählt nicht mehr als erledigt. */
  function achsstand(j) {
    const c = auto(j), passt = (x) => Achse.imSoll(j, Achse.ARBEIT[werk(x.slice(2), c).id].setzt.filter((k) => Achse.geht(c, k)));
    j.done = j.done.filter((x) => !/^c:(fahrwerk\.(querlenker|federbein)|lenkung\.traeger|hachse\.(spurlenker|federlenker|zapfen|laengs))$/.test(x) || passt(x));
    if (!Achse.imSoll(j, ['ev'])) j.spurAuf = j.spurAuf || 'mit'; else if (j.spurAuf === 'mit') j.spurAuf = false;
    if ((j.achse || {}).eh && (c.luftkuehl || teil('hachse.spurlenker').wenn(c)) && Achse.geht(c, 'eh') && !Achse.imSoll(j, ['eh'])) j.hintenAuf = true; // nur wenn hier in der Werkstatt jemand gedreht hat
  }
  /** An der Achse einstellen. j.hand = an diesem Teil hat der Spieler selbst gedreht, sonst wird es genau das Soll. Gibt zurück, was danach auffällt. */
  function einstellen(key, j, t) {
    const c = auto(j), k = `c:${key}`, { setzt, nimmt } = Achse.ARBEIT[t.id], ks = setzt.filter((x) => Achse.geht(c, x)), vorn = !Achse.imSoll(j, ['ev']), hand = j.hand === key; let mit = false;
    if (!hand) ks.forEach((x) => Achse.setz(j, x, Achse.ideal(j, x, t.id))); delete j.hand;
    const gut = Achse.imSoll(j, ks); j.done = j.done.filter((x) => x !== k); if (gut) { j.done.push(k); j.spurOk = true; }
    if (t.id === 'einstellen') j.spurAuf = !gut; if (t.id === 'hspur') j.hintenAuf = !gut;
    if (ks[0] !== 'lenk') { if (nimmt && !c.starr) { if (!hand) verstellen(nimmt, j); mit = !Achse.imSoll(j, [nimmt]); if (mit) spurOffen(j, nimmt); } achsstand(j); }
    j.blick[key] = gut ? t.danach || 'Frisch eingestellt und gekontert.' : 'Es steht noch nicht im Soll.'; save();
    const sagt = (text, art = 'gut') => ({ text, art });
    return !gut ? sagt('Festgezogen, aber noch nicht im Soll.', 'warn') : mit ? sagt(`${t.label}: im Soll. Die Spur ${nimmt === 'eh' ? 'hinten ' : ''}hat sich dabei mitverstellt.`) : t.id !== 'einstellen' && ks[0] !== 'lenk' && !vorn && !Achse.imSoll(j, ['ev']) ? sagt(`${t.label}: im Soll. Vorn stimmt es jetzt nicht mehr, denn dort misst man gegen die Fahrachse.`) : null;
  }
  /** Flüssigkeit läuft aus oder wird abgelassen. Was in diesem Auftrag schon eingefüllt war, zählt nicht mehr. */
  const ablassen = (art, j) => { j.offen = null; j.leer[art] = true; delete j.fuell[art]; ['mangel', 'done'].forEach((l) => { j[l] = j[l].filter((x) => x !== `f:${art}`); }); if (art === 'harn' && !j.done.includes('c:adblue.stutzen')) j.done.push('c:adblue.stutzen'); };
  /** f = { stoff, menge, fehl, hart }. Richtig befüllt gilt als erledigte Arbeit „f:oel“, falsch als Pfusch. */
  function fuellen(art, j, f) {
    j.offen = null;
    j.fuell[art] = { ...f, wert: STOFFE[f.stoff].preis / STOFFE[f.stoff].gebinde * f.menge }; delete j.leer[art];
    const l = f.fehl ? 'mangel' : 'done'; if (!j[l].includes(`f:${art}`)) j[l].push(`f:${art}`); save();
  }
  /** Arbeit ohne neues Teil, die es bei diesem Auto an diesem Teil gibt */
  const werk = (key, c) => { const t = teil(key), eigen = t.werke && t.werke.find((w) => w.gilt(c)); return eigen ? eigen.tun : t.tun; }; // manches Auto hat an einem gemeinsamen Teil seine eigene Arbeit (sonder.js)
  const arbeit = (key, j) => { const c = auto(j), t = werk(key, c); return t && (!t.wenn || t.wenn(c, j)) && (!t.offen || t.offen.every((k) => istRaus(k, j) || Klappen.geht(k, j))) ? { ...t, tool: wert(t.tool, c), muss: wert(t.muss, c), label: wert(t.label, c), kosten: wert(t.kosten, c), danach: wert(t.danach, c), entwertet: wert(t.entwertet, c), stoff: wert(t.stoff, c) } : null; };
  /** Fällt eines davon herunter, sind auch die Messköpfe von den Rädern */
  const KOPFHALT = /^(rad|reifen|fahrwerk|hachse|lenkung)\.(?!lenkrad)/;
  /** Was man schon beim Losschrauben merkt */
  const gespuert = (key, j) => (!j.done.includes(key) && probleme(j).map((v) => (fehler(v).beim || {})[key]).find(Boolean)) || '';
  /** Diese Schraube findet keinen Halt mehr. dreht nennt, was das Gewinde wieder heil macht. */
  const drehtDurch = (key, j) => probleme(j).some((v) => { const d = (fehler(v).dreht || {})[key]; return !!d && !d.some((x) => j.done.includes(x)); });
  /** Arbeiten, die beim Einbauen von selbst mit erledigt sind: Wer einen Zahnriemen auflegt, stellt Marken und Spannung ein. */
  const stellt = (key, j) => wert(teil(key).stellt, auto(j)) || [];
  function raus(key, j) {
    const f = sippe(key); if (f) { (j.lose[f] = j.lose[f] || []).push(stueck(key, j)); delete j.drin[key]; }
    j.raus.push(key); delete j.fest[key]; j.offen = null;
    const p = teil(key), g = gespuert(key, j); const nass = wert(p.nass, auto(j)); if (nass) ablassen(nass, j); if (g && !j.blick[key]) j.blick[key] = g;
    if (key === 'oel.ablass') j.done = j.done.filter((x) => x !== 'c:oel.ablass'); // der Kupferring hat jetzt ausgedient
    if (steuert(key, j)) j.steuern = false; stellt(key, j).forEach((x) => { j.done = j.done.filter((y) => y !== x); });
    verstellen(wert(p.verstellt, auto(j)), j); if (KOPFHALT.test(key)) j.messkopf = false;
    save();
  }
  /** Neues Außenteil auspacken: Es ersetzt das alte auf der Werkbank und muss noch lackiert werden */
  function tausch(key, j, b) {
    if (!b.passt) { b.geprueft = true; save(); return false; }
    G.bestell = G.bestell.filter((x) => x !== b); j.neu[key] = { q: b.q, art: b.art, preis: b.preis }; if (!j.done.includes(key)) j.done.push(key);
    if (j.marke) delete j.marke[key]; j.blick[key] = 'Nagelneu.'; Lack.neuteil(key, j); j.probe = false; save(); return true;
  }
  /** Das alte Getriebe geht zurück, samt allem, was gerade aus ihm ausgebaut ist. Das neue kommt ohne Öl. */
  const leeren = (key, j) => { j.raus.filter((k) => steckt(key, k)).forEach((k) => { delete j.fest[k]; if (steuert(k, j)) j.steuern = true; }); j.raus = j.raus.filter((k) => !steckt(key, k)); const saft = teil(key).ohneOel; if (saft && (saft !== 'oel' || auto(j).oel)) j.leer[saft] = true; };
  /** Lagerteile für diesen Auftrag und dieses Teil. Gleiche Teile passen auf jeden Platz. */
  const vorrat = (key, j) => G.bestell.filter((b) => b.da && (b.key === key || (sippe(key) && sippe(b.key) === sippe(key) && gleich(b.key, key, j))) && b.job === j.id && !b.weg).map((b) => groesse(b, j));
  /** Lagerschalen, Kolben und Ringe gibt es in mehreren Größen. Welche passt, hängt davon ab, ob inzwischen geschliffen oder aufgebohrt ist. */
  function groesse(b, j) { if (b.v !== undefined) { b.passt = b.v === passung(b.key, j).richtig; if (b.passt) delete b.geprueft; } return b; }
  /** Neue Kolben kommen mit Ringen und Bolzen. Was zum Einbauen ohnehin heraus sein muss, liegt danach neu auf der Werkbank, der Rest sitzt schon dran. */
  function mitgebracht(key, j) { (wert(teil(key).bringt, auto(j)) || []).forEach((k) => { if (!j.done.includes(k)) j.done.push(k); j.blick[k] = 'Neu, kam gleich mit.'; if (!needs(key, j).includes(k)) j.raus = j.raus.filter((x) => x !== k); }); }
  /** s = das lose Stück in der Hand, wenn es mehrere gleiche gibt. Ein Neuteil b tritt an seine Stelle. */
  function rein(key, j, b, s = sippe(key) ? handteil(key, j) : key) {
    j.offen = null;
    if (b) {
      if (!b.passt) { b.geprueft = true; save(); return false; }
      b.weg = true; G.bestell = G.bestell.filter((x) => x !== b);
      j.neu[s] = { q: b.q, art: b.art, preis: b.preis };
      if (!j.done.includes(s)) j.done.push(s);
      j.blick[s] = 'Nagelneu.'; if (teil(key).gruppen) leeren(key, j); mitgebracht(key, j); verstellen(wert(teil(key).verstelltNeu, auto(j)), j); if (j.achse && /^(fahrwerk|hachse|lenkung)\./.test(key)) achsstand(j);
    }
    const f = sippe(key); if (f) { j.lose[f] = lose(f, j).filter((x) => x !== s); if (s === key) delete j.drin[key]; else j.drin[key] = s; }
    j.raus = j.raus.filter((k) => k !== key);
    if (key === 'oel.ablass' && !auto(j).absaugen) j.altring = b || j.done.includes('c:oel.ablass') ? 0 : 1; // ein Kupferring dichtet nur einmal
    if (steuert(key, j)) j.steuern = true; stellt(key, j).forEach((x) => { if (!j.done.includes(x)) j.done.push(x); });
    if (teil(key).eingebaut) teil(key).eingebaut(j, b);
    if (/^hydr\.(hbz|absblock)$/.test(key) && !j.done.includes('c:hydr.behaelter')) j.done.push('c:hydr.behaelter'); // danach wird ohnehin frisch befüllt und entlüftet
    save(); return true;
  }
  /** Ein loses Stück wegwerfen und das Neuteil an seiner Stelle bereitlegen */
  function ersetze(s, j, b) { G.bestell = G.bestell.filter((x) => x !== b); j.neu[s] = { q: b.q, art: b.art, preis: b.preis }; if (!j.done.includes(s)) j.done.push(s); j.blick[s] = 'Nagelneu.'; save(); }
  /** Gleiche Teile, bei denen der Helfer nicht wissen kann, welches alte weg soll: [Sippe, Neuteil] */
  const unklar = (j) => Object.keys(j.lose).flatMap((f) => j.lose[f].map((s) => [f, vorrat(s, j).find((b) => b.passt)])).find(([, b]) => b);
  /** Alles Ausgebaute in sinnvoller Reihenfolge wieder einbauen, Neuteile zuerst. */
  function alleEin(j) {
    let k, wache = 80; j.raus.filter((x) => teil(x).gruppen && vorrat(x, j).some((b) => b.passt)).forEach((x) => leeren(x, j));
    while (j.raus.length && wache--) {
      k = [...j.raus].reverse().find((x) => !davor(x, j).length) || j.raus[j.raus.length - 1];
      const b = Karo.lackierbar(k, auto(j)) || sippe(k) ? undefined : vorrat(k, j).find((x) => x.passt);
      if (k === 'oel.ablass' && !b && !leidet(j, 'ablasstropf') && !j.done.includes('c:oel.ablass')) j.done.push('c:oel.ablass'); // zur Routine gehört ein neuer Dichtring
      rein(k, j, b); if (k === 'tank.ring') j.tankdicht = 0; if (drehtDurch(k, j)) meld(`${teilname(k, j)}: Sie dreht durch und wird nicht fest.`, 'warn'); else if (nm(k, j)) j.fest[k] = 'gut';
    }
    save();
  }
  /** Einbauen geht schneller als Ausbauen, mit dem Akku-Drehmomentschlüssel noch schneller: eindrehen und festziehen in einem Zug */
  const reinZeit = (key, j) => dauer(key, j) * (hat('akkudreh') && schrauben(key, j).length ? .62 : .8);
  const reinDauer = (j) => [...j.raus, ...(j.raus.some((k) => sperre(k, j).length) ? ['rad.rad', 'rad.rad'] : [])].reduce((a, k) => a + reinZeit(k, j), 0);
  function helfen(j, id) {
    const min = reinDauer(j) * LEUTE[id].tempo * .8; let t = G.zeit + min, tag = G.tag;
    while (t > ZU) { t -= ZU - AUF; tag += tagname(tag) === 'Sa' ? 2 : 1; }
    j.helfer = { id, tag, zeit: Math.round(t) }; save();
  }
  /** Liegt noch nasser Lack oder ein unlackiertes Neuteil auf der Werkbank? */
  const lackOffen = (j) => j.raus.some((k) => Karo.lackierbar(k, auto(j)) && (Lack.nass(k, j) || vorrat(k, j).length || Lack.roh(k, j)));
  const helferFuer = (j) => (lackOffen(j) ? [] : G.leute).filter((l) => !Object.values(G.jobs).some((x) => x.helfer && x.helfer.id === l) && j.raus.every((k) => LEUTE[l].kann.includes(k.split('.')[0])));
  /** s = das lose Stück in der Hand, wenn es mehrere gleiche gibt */
  function tun(key, j, s = sippe(key) ? (istRaus(key, j) ? handteil(key, j) : stueck(key, j)) : key) {
    const t = arbeit(key, j) || werk(key, auto(j)), k = `c:${s}`; j.offen = null;
    if (t.klappt && !t.klappt(auto(j), j)) { const sagt = typeof t.misslingt === 'function' ? t.misslingt(auto(j), j) : t.misslingt; j.blick[s] = sagt; save(); return { text: sagt, art: 'warn' }; }
    if (t.kosten) { G.geld -= t.kosten; j.kosten += t.kosten; }
    if (Achse.ARBEIT[t.id]) return einstellen(key, j, t);
    if (!j.done.includes(k)) j.done.push(k); j.blick[s] = t.danach || 'Sauber gemacht, sieht gut aus.'; (t.entwertet || []).forEach((x) => { j.done = j.done.filter((y) => y !== x); if (j.neu[x]) j.blick[x] = 'Neu, aber seit der Bearbeitung die falsche Größe.'; }); if (t.id === 'blech') Lack.neublech(key, j); if (t.id === 'glasfaser') Lack.geharzt(key, j); if (t.id === 'kalib') { j.kamAuf = false; j.kamOk = true; } if (t.id === 'pdstell') j.pdAuf = false; if (t.id === 'anlernen') j.lageAuf = false; if (t.id === 'niveau') j.nivAuf = false; if (t.id === 'ganglernen') j.lernAuf = false; if (t.macht) t.macht(j); save();
  }

  // ---------- Was geht noch, wenn etwas fehlt? ----------
  /* Die Frage ist nie „Ist etwas ausgebaut?“, sondern „Braucht man genau das dafür?“. BRAUCHT nennt je Vorhaben oder Prüfung
     die Teile, ohne die es nicht geht, TRINKT die Flüssigkeiten. Was hier nicht steht, darf fehlen. */
  const BRAUCHT = {}, TRINKT = {}, SAFT = { oel: 'Motoröl', kuehl: 'Kühlmittel', atf: 'Automatiköl', getr: 'Getriebeöl', achs: 'Achsöl', eoel: 'Öl der Untersetzung', voel: 'Öl vom Verteilergetriebe', harn: 'AdBlue', klima: 'Kältemittel', servo: 'Öl der Lenkhilfe' };
  const nimm = (r, saft, ids) => ids.split(' ').forEach((id) => { BRAUCHT[id] = r; TRINKT[id] = saft ? saft.split(' ') : []; });
  // Auf die Straße: alles außer Abdeckungen, Griffen und dem, was nur bequem ist
  nimm(/^(?!haubs\.(?:griff|stuetze|puffer)$|heckk\.(?!schloss$|buegel$)|kombi\.|kplatte\.|sperre\.|tank\.(?:sitz|klappe2?|schale|konst|kabel)$|tmodul\.geber$|hupe\.(?!cim$)|airbag\.hfeder$|motor\.(?:abdeckung|warmluft$)|odrive\.(?:knopf|gang4|kabel)$|zvert\.deckel$|oel\.schutz|strom\.(vdeckel|haube|hkontakt|zusatz|bms|fachlicht)$|kuehl\.afuehler$|heizung\.(klappen|zuege|schlauch|hklappe|waerme|hdaempfer|wschlauch)$|rad\.kappe$|kupplung\.rfschalter$|abgas\.khalter$|sich\.(deckel|puffer|odrelais|relais|radio|laden|dose|sitz|innen|ahk|heck|spiegel|dach|klima|obd|zv|fenster|geblaese|zwp|alarm)$|karov\.(schale|griff)|karoh\.(griffh|tritt)|tuerin\.(?!schloss)|schiebe\.(?!unten$|mitte$|oben$|falle$|m?schiene$|buegel$|zapfen$)|fluegel\.(?!schloss)|luft\.(?!heizer|hschlauch|hventil|umwaelz|ptc|ikond)|laden\.(?!dose|filter|lader)|glas\.(?!frontscheibe|gummi)|strang\.(vwelle|nabe|uschlauch|uventil|vgest|vstell)$|niveau\.(filter|relais|sensor|arm)$|sbc\.stuetz$|rad\.kontakt$|bremsh\.blech$|vtg\.(hebel|stecker)$)/, 'oel kuehl atf servo getr achs eoel voel harn', 'fahren probefahrt kurve einschlag ladedruck ladekurve infraBremse abwuerg nasspur radtausch vtsperr hebelruhe wiegen');
  // Der Motor läuft ein paar Minuten in der Werkstatt, zur Not mit offenem Auspuff
  nimm(/^(motor\.(?!abdeckung|warmluft$|luftfilter|entl$|tdeckel$)|tank\.(tank|modul|dicht|ring|leitung|stecker|geber2|sieb)$|tmodul\.(?!geber$)|heben\.|block\.|sich\.(pumpe|motor|zuend|gluh|rpumpe|zschalter|schluessel|lesespule|crash)$|strom\.(batterie|masse|bsensor|crash|baum|endstufe|halter)|hydr\.kschalter$|riemen\.|raeder\.|lade\.(agr|agrkuehler|rohr|resonator|drall)$|(geblaese|vergas)\.|zvert\.(?!deckel$|radkasten$)|oel\.(?!schutz)|hydro\.(?!druck|gestaenge)|zahn\.(?!deckel)|kette\.|kopf\.|kuehl\.(?!afuehler|kondensator)|luft\.(heizer|hschlauch|hventil|umwaelz)|abgas\.(?!schild|khalter|rohr|endtopf|sonde2)|heizung\.(birnel|birner|dichtung)$|kupplung\.(?!welle|seil|pfanne|schaltplatte|rfschalter|nehmer|ablassg|simmerg)|automatik\.(?!welle)|hv\.)/, 'oel kuehl atf servo', 'laufen laden trimm kaltstart phase oeldruck warmkalt ventilohr schlaeuche kuehlerbild heizung lmmwert spritdruck peilstab oszinw co2 uv atf spultausch kerztausch dueseohr');
  nimm(/^(motor\.(?!abdeckung|warmluft$|luftfilter|entl$|tdeckel$)|tank\.(tank|modul|dicht|ring|leitung|stecker|geber2|sieb)$|tmodul\.(?!geber$)|heben\.|block\.|sich\.(pumpe|motor|zuend|gluh|rpumpe|zschalter|schluessel|lesespule|crash)$|strom\.(batterie|masse|bsensor|crash|baum|endstufe|halter)|hydr\.kschalter$|riemen\.|raeder\.|lade\.(agr|agrkuehler|rohr|resonator|drall)$|(geblaese|vergas)\.|zvert\.(?!deckel$|radkasten$)|oel\.(?!schutz)|hydro\.(?!druck|gestaenge)|zahn\.(?!deckel)|kette\.|kopf\.|kuehl\.(?!afuehler|kondensator)|luft\.(heizer|hschlauch|hventil|umwaelz)|abgas\.(?!schild|khalter)|heizung\.(?!klappen|zuege|schlauch|hklappe|waerme|hdaempfer|wschlauch)|kupplung\.(?!welle|seil|pfanne|schaltplatte|rfschalter|nehmer|ablassg|simmerg)|automatik\.(?!welle))/, 'oel kuehl atf servo', 'abgasohr sonden');
  nimm(/^(motor\.(?!abdeckung|warmluft$|luftfilter|entl$|tdeckel$)|tank\.(tank|modul|dicht|ring|leitung|stecker|geber2|sieb)$|tmodul\.(?!geber$)|heben\.|block\.|sich\.(pumpe|motor|zuend|gluh|rpumpe|zschalter|schluessel|lesespule|crash)$|strom\.(batterie|masse|bsensor|crash|baum|endstufe|halter)|hydr\.kschalter$|riemen\.|raeder\.|lade\.(agr|agrkuehler|rohr|resonator|drall)$|(geblaese|vergas)\.|zvert\.(?!deckel$|radkasten$)|oel\.(?!schutz)|hydro\.(?!druck|gestaenge)|zahn\.(?!deckel)|kette\.|kopf\.|kuehl\.(?!afuehler)|luft\.(heizer|hschlauch|hventil|umwaelz)|abgas\.(?!schild|khalter|rohr|endtopf|sonde2)|heizung\.(birnel|birner|dichtung)$|kupplung\.(?!welle|seil|pfanne|schaltplatte|rfschalter|nehmer|ablassg|simmerg)|automatik\.(?!welle)|hv\.|sich\.klima$|eantr\.(motor|umr|phasen|stecker)$|laden\.(dose|filter|lader)$|luft\.(ptc|ikond)$)/, 'oel kuehl atf servo klima', 'klimadruck klimafahrt');
  // Der Motor läuft kurz ohne Riemen
  nimm(/^(motor\.(?!abdeckung|warmluft$|luftfilter|entl$|tdeckel$)|tank\.(tank|modul|dicht|ring|leitung|stecker|geber2|sieb)$|tmodul\.(?!geber$)|heben\.|block\.|sich\.(pumpe|motor|zuend|gluh|rpumpe|zschalter|schluessel|lesespule|crash)$|strom\.(batterie|masse|bsensor|crash|baum|endstufe|halter)|hydr\.kschalter$|riemen\.(wapu|daempfer)$|raeder\.|lade\.(agr|agrkuehler|rohr|resonator|drall)$|vergas\.|zvert\.(?!deckel$|radkasten$)|geblaese\.(?!riemen|scheibe)|oel\.(?!schutz)|hydro\.(?!druck|gestaenge)|zahn\.(?!deckel)|kette\.|kopf\.|kuehl\.(?!afuehler|kondensator|luefter)|luft\.(heizer|hschlauch|hventil|umwaelz)|abgas\.(?!schild|khalter|rohr|endtopf|sonde2)|heizung\.(birnel|birner|dichtung)$|kupplung\.(?!welle|seil|pfanne|schaltplatte|rfschalter|nehmer|ablassg|simmerg)|automatik\.(?!welle)|hv\.)/, 'oel kuehl atf servo', 'kurz riemenab');
  // Der Anlasser dreht den Motor durch
  nimm(/^(strom\.(batterie|masse|bsensor|plus|baum)$|sich\.(zschalter|schluessel)$|heben\.(?!sprit)|block\.|oel\.(?!schutz|kfilter)|zahn\.(?!deckel)|kette\.|kopf\.|kupplung\.(?!welle|seil|pfanne|schaltplatte|rfschalter|nehmer|ablassg|simmerg)|automatik\.(ausbau|flex|trs|stecker)$)/, 'oel', 'drehen startspannung motormasse kl50 kompression');
  nimm(/^(kopf|zahn|kette|block)\./, '', 'verlust');
  // Kupplung und Getriebe: Wer die Kupplung tritt, braucht ihre Betätigung, wer schaltet, auch das Gestänge
  const treten = (r) => new RegExp(`${BRAUCHT.laufen.source}|${r.source}`);
  nimm(treten(/^kupplung\.nehmer$/), 'oel kuehl atf servo', 'pedal getrohr'); nimm(treten(/^kupplung\.(nehmer|seil)$/), 'oel kuehl atf servo', 'trennt');
  nimm(/^kupplung\.(getriebe|ablassg)$/, 'getr', 'getroel'); nimm(/^kupplung\.(getriebe|seil|pfanne|schaltplatte)$/, '', 'seilzug'); nimm(/^kupplung\.(getriebe|schaltplatte)$/, '', 'schaltleicht'); nimm(/^kupplung\.(getriebe|nehmer)$/, '', 'kupplhyd');
  nimm(/^(kupplung\.(getriebe|glager)|automatik\.(ausbau|glager))$/, '', 'getrlager'); nimm(/^kupplung\.(getriebe|welle)$|^rad\.(nabe|radlager)$|^strang\.(z?welle|hwelle|diff|vtg|visko|verl)$|^bremst\.trommel$|^hachse\.rad$/, '', 'raddrehen');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.rueck$|^leucht\.lampe2$/, '', 'rueckbruecke'); nimm(/^strom\.batterie$|^glas\.wpumpe$/, '', 'wpumpenprobe'); nimm(/^strom\.batterie$/, '', 'agrschalten');
  // Smart: Kupplung und Gänge bedienen zwei Elektromotoren. Zum Anlernen muss am Getriebe alles stecken, und für den letzten Schritt läuft der Motor.
  nimm(treten(/^kupplung\.(seil|nehmer|welle)$/), 'oel kuehl getr', 'ganglernen'); nimm(/^strom\.(batterie|masse|bsensor)$|^kupplung\.seil$/, '', 'gangspeicher kupplwert'); nimm(/^kupplung\.(getriebe|nehmer|stange|ausruecker|schwung)$/, '', 'federzug');
  nimm(/^strom\.(batterie|masse|bsensor)$|^kupplung\.(getriebe|seil|nehmer|stange|ausruecker|schwung|schaltmotor|gpos|drehz)$/, '', 'strichblick aktblick walzensignal kabeldruck');
  // Doppelkupplung: Kuppeln und Schalten geht mit Öldruck, also muss der Motor laufen und am Getriebe alles dran sein.
  nimm(treten(/^kupplung\.(welle|wseil|dstecker|mecha|mdeckel|n21[56]|dgeber|dfilter|dkuehler)$/), 'oel kuehl getr', 'dsglernen dsgwerte dsgstand'); nimm(treten(/^kupplung\.(getriebe|schwung)$/), 'oel kuehl getr', 'dsghorch');
  nimm(/^strom\.(batterie|masse|bsensor)$|^kupplung\.(getriebe|dstecker|mecha)$/, '', 'dsgspeicher'); nimm(/^strom\.(batterie|masse|bsensor)$|^kupplung\.(getriebe|wseil|dstecker|mecha)$/, '', 'dsghebel'); nimm(/^strom\.(batterie|masse|bsensor)$|^kupplung\.(getriebe|dstecker|mecha|dgeber)$/, 'getr', 'dsgtemp');
  nimm(/^kupplung\.(getriebe|mecha)$/, '', 'dsgstecker'); nimm(/^strom\.(batterie|masse|bsensor)$/, '', 'dsgstrom'); nimm(/^kupplung\.(getriebe|dfilter)$/, 'getr', 'dsgoelblick');
  nimm(/^strom\.(batterie|masse|bsensor)$|^lenkung\.elv$/, '', 'endschalter schlosslernen'); nimm(/^strom\.(batterie|masse|bsensor)$|^lenkung\.(elv|lenkrad)$/, '', 'schlosshorch'); // Lenkradschloss mit Motor
  // Auf eigenen Rädern stehen, ein Rad am Auto, ein Reifen auf der Felge
  nimm(/^(rad|reifen|fahrwerk|hachse)\.|^lenkung\.(?!daempfer)|^kupplung\.(getriebe|welle)$|^automatik\.(ausbau|welle)$|^strang\.hwelle$|^hydro\.(?!gestaenge)/, '', 'stehen achsmessung'); nimm(/^(rad|reifen|fahrwerk|hachse)\.|^kupplung\.(getriebe|welle)$|^automatik\.(ausbau|welle)$|^strang\.hwelle$/, '', 'wippen eckhorch gelenknass');
  nimm(/^(rad|reifen|fahrwerk)\.|^bremst\.(trommel|lager|lager2)$|^hachse\.rad$/, '', 'raddreh spiel612 lagerohr felgenblick'); nimm(/^(rad|reifen|fahrwerk)\.|^lenkung\.(axial|getriebe|schub|stange|zwischen)$/, '', 'spiel69');
  nimm(/^reifen\.|^hachse\.rad$/, '', 'lauf profilhand profiltiefe rdtrigger'); nimm(/^reifen\.|^rad\.kern$|^hachse\.rad$/, '', 'reifendruck spray'); nimm(/^reifen\.|^rad\.(rad|kern)$|^hachse\.rad$|^strom\.(batterie|masse|bsensor)$/, '', 'raeder rdlampe rdmenue'); nimm(/^(fahrwerk|hachse)\./, '', 'hebeln');
  nimm(/^lenkung\.(lenkrad|gelenk|getriebe|axial|schub|stange|zwischen)$|^fahrwerk\.(spur|querlenker|federbein|traggelenk)$/, '', 'lenkmitte'); nimm(/^fahrwerk\.(querlenker|federbein|traggelenk|oben|zugstrebe)$/, '', 'radschwenk');
  // Lenkkraft: Dazu braucht es alles vom Lenkrad bis zum Rad und die ganze Lenkhilfe. In der Luft, bei stehendem Motor, geht es auch ohne sie.
  const LENKEN = '^lenkung\\.(lenkrad|gelenk|getriebe|axial|schub|stange|zwischen)$|^fahrwerk\\.(spur|querlenker|federbein|traggelenk)$', HILFT = '^servo\\.|^riemen\\.(servo|riemen2?)$', lenken = (...r) => new RegExp([LENKEN, ...r].join('|'));
  nimm(lenken(), '', 'lenkhoch'); nimm(lenken(HILFT), 'servo', 'lenkgang'); nimm(/^servo\.|^riemen\.servo$|^lenkung\.getriebe$/, 'servo', 'servostand servofeucht'); nimm(/^strom\.(batterie|masse|bsensor|baum|haupt)$|^sich\.obd$|^servo\.(geraet|strom|epumpe)$/, '', 'lenkspeicher');
  nimm(lenken(HILFT, '^strom\\.haupt$', BRAUCHT.laufen.source), 'oel kuehl atf servo', 'lenkmotor lenkstrom lenkwerte lenklern servodruck fettprobe');
  // Strom und Steuergeräte
  nimm(/^rad\.(scheibe|nabe|radlager)$/, '', 'schlag'); nimm(/^rad\.(nabe|radlager)$/, '', 'nabenschlag'); nimm(/^fahrwerk\.(koppel|federbein)$/, '', 'stabi');
  nimm(/^strom\.(batterie|masse|bsensor|baum)$|^sich\.(obd|motor)$/, '', 'obd ohmmagnet cvi adaption getriebecode'); nimm(/^strom\.(batterie|masse|bsensor|stecker|lschalter|lrelais)$|^sich\.ablinks$/, '', 'leerspannung lastspannung kettenmess');
  nimm(/^strom\.(batterie|masse|bsensor)$/, '', 'ruhe massetest lichtrunde sicherungen relaisbruecke rundgang'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(?!deckel|hebel|bschalter|zuendventil)/, '', 'ruhestrom');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(luefter|rluefter)$|^kuehl\.luefter$/, '', 'lueftertest');
  // Licht hinten: Wer an der Fassung misst, braucht alles bis dorthin
  nimm(/^leucht\.(lampe\d|traeger|kabel|masse)$/, '', 'fadenheck'); nimm(/^strom\.(batterie|masse|bsensor)$|^leucht\.(traeger|kabel|masse)$|^sich\.(standl|brems|blink|bschalter|hebel|rblink)$/, '', 'heckspannung heckmasse');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(brems|bschalter)$/, '', 'pedalschalter'); nimm(/^strom\.(batterie|masse|bsensor)$|^leucht\.(tuelle|kennz)$/, '', 'klappentest'); nimm(/^strom\.(batterie|masse|bsensor)$|^(leucht|heckk)\.schloss$|^sich\.innen$/, '', 'klappenlicht');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(pumpe|motor|rpumpe)$|^tank\.(modul|stecker)$|^tmodul\.pumpe$/, '', 'pumpehoeren'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(pumpe|motor|rpumpe|rluefter)$|^tank\.(modul|stecker)$|^tmodul\.pumpe$/, '', 'relaistausch');
  // Tür: Fenster, Schloss und Lautsprecher hängen am selben Kabelstrang. Den ausgebauten Schalter steckt man zum Prüfen einfach an.
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.fenster$|^tuerin\.(kabel|motor|heber|gleiter|glas)$/, '', 'fensterdruck fensterstrom tuerwackel'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.fenster$|^tuerin\.kabel$/, '', 'tuerspannung');
  nimm(/^tuerin\.(kurbel|heber|gleiter|glas)$/, '', 'kurbeln'); nimm(/^tuerin\.(heber|gleiter|glas)$/, '', 'scheibezieh'); nimm(/^tuerin\.kabel$/, '', 'adern'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(radio|spiegel|zv)$|^karov\.spiegel$|^tuerin\.(kabel|laut|schloss)$/, '', 'tuerfunk');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.zv$|^tuerin\.(kabel|schloss)$/, '', 'zvhoeren schlosstrom'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(innen|kombi)$|^tuerin\.(kabel|schloss)$/, '', 'tuerkontakt'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.radio$|^tuerin\.(kabel|laut)$/, '', 'balance'); nimm(/^tuerin\.laut$/, '', 'lautohm');
  // Elektroauto: Eingeschaltet heißt, dass jeder orange Stecker sitzt und die große Batterie zugeschaltet ist. Ohne Kühlwasser wird dabei die Elektronik heiß.
  const HOCH = /^hv\.|^strom\.(batterie|masse|bsensor)$|^eantr\.(motor|umr|phasen|stecker)$|^laden\.(dose|filter|lader)$|^kuehl\.komp$|^luft\.ptc$/, hoch = (r) => new RegExp(`${HOCH.source}|${r.source}`);
  nimm(HOCH, '', 'zellen hvtemp iso dcdc vorladekurve'); nimm(hoch(/^laden\.(kabel|sperre)$|^kuehl\.(?!afuehler|kondensator)|^eantr\.pumpe$|^sich\.(laden|kmp|fahr)$/), 'kuehl', 'ladestrom ladewaerme');
  nimm(/^laden\.dose$/, '', 'dosenblick'); nimm(/^laden\.(dose|filter|lader)$/, '', 'eingang'); nimm(/^laden\.lader$/, '', 'laderdiode'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.laden$|^laden\.sperre$/, '', 'sperrtest');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.kmp$|^eantr\.pumpe$|^kuehl\.(?!afuehler|kondensator|luefter|komp)/, 'kuehl', 'pumpentest'); nimm(/^strom\.(batterie|masse|bsensor)$|^eantr\.(motor|oelpumpe|oelfilter)$/, 'eoel', 'oelpumptest'); nimm(/^eantr\.(motor|ablasse|adicht|awelle|oelpumpe|oelfilter)$/, 'eoel', 'redoel');
  nimm(/^strom\.(batterie|masse|bsensor)$|^eantr\.(motor|umr)$|^emotor\./, '', 'lagesignal'); nimm(/^eantr\.motor$|^emotor\./, '', 'laeufer'); nimm(/^(hv\.(kabel|vorlade|schuetz)|eantr\.(motor|umr|stecker)|laden\.(dose|filter|lader)|kuehl\.komp|luft\.ptc)$/, '', 'interlock isoteil'); nimm(/^hv\.(schuetz|vorlade)$/, '', 'schuetztest');
  nimm(hoch(/^eantr\.|^emotor\.|^(rad|hachse)\./), 'kuehl eoel', 'laufprobe'); nimm(/^eantr\.(awelle|motor)$|^emotor\.(ediff|zwelle|gehaeuse)$|^(rad|hachse)\./, '', 'wellenhand'); nimm(/^eantr\.(halter|motor|umr|awelle)$/, '', 'ehaltertest');
  // Dicht muss sein, was unter Druck oder Rauch gesetzt wird
  nimm(/^(motor\.(?!abdeckung|luftfilter)|abgas\.(turbo|suv|ladeschlauch)$|lade\.(rohr|llk|agr|fuehler|resonator)$|kopf\.)/, '', 'rauchan'); nimm(/^abgas\.(turbo|suv|ladeschlauch)$|^lade\.(rohr|llk|agr|fuehler|resonator)$|^motor\.(drossel|schlauch)$/, '', 'ladeabdr');
  nimm(/^abgas\.(?!schild|khalter|oelleitung|suv|ladeschlauch)/, '', 'rauchaus abgasblick'); nimm(/^kuehl\.(?!afuehler|luefter|kondensator)|^(zahn|riemen|raeder)\.wapu$|^lade\.agrkuehler$|^kopf\.|^luft\.(heizer|hschlauch|hventil|umwaelz)$|^oel\.waerme$/, 'kuehl', 'abdruecken');
  // Zahnriemen im Öl: Durch den Öleinfüllstutzen schaut man nur, wenn er auf seinem Deckel sitzt, und zum Messen dreht der Riemen mit. Das Sieb sitzt in der Wanne
  nimm(/^zahn\.(zriemen|deckel)$|^riemen\.daempfer$|^kopf\.deckel$/, '', 'riemenlehre'); nimm(/^zahn\.(zriemen|deckel)$|^kopf\.deckel$/, '', 'riemenblick'); nimm(/^oel\.wanne$/, '', 'siebendo');
  // Schiebetür: Ohne ihre Rollen steht sie am Boden, und wer am Griff zieht, braucht alles vom Griff bis zur Falle
  const ROLLT = 'unten|mitte|oben|schiene|mschiene', st = (l, ids, strom) => nimm(new RegExp(`^schiebe\\.(${l})$${strom ? '|^strom\\.(batterie|masse)$' : ''}${strom === 2 ? '|^sich\\.zv$' : strom === 3 ? '|^sich\\.obd$' : ''}`), '', ids);
  st(`innen|aussen|schloss|seil|aseil|falle|buegel|${ROLLT}`, 'stgriffe'); st('schloss|seil|falle', 'stfalle'); st('schloss|seil|aseil|hseil|aussen|falle|haken', 'stseil'); st('schloss|strang|kontakt', 'stzv stkontakt', 2); st('strang', 'stkette');
  st(ROLLT, 'stheben strollen stlicht'); st(`${ROLLT}|buegel|zapfen|falle`, 'stfuge'); st(`${ROLLT}|haken|hseil|schloss`, 'sthang'); st(`${ROLLT}|buegel|zapfen|falle|dicht`, 'stpapier'); st(`${ROLLT}|buegel|falle|strang|geraet|motor|welle`, 'stfahrt', 1); st(`${ROLLT}|falle|strang|geraet|motor|welle`, 'sttester', 3);
  // Bremspedal: Pumpen und halten geht nur mit geschlossener Leitung, der Verstärker braucht den laufenden Motor
  const mit = (was, r) => new RegExp(`${BRAUCHT[was].source}|${r.source}`);
  // Ente: Mit der Handkurbel spürt man die Verdichtung, für den Dorn genügt die Zündung samt Batterie
  nimm(/^(kopf|block|zahn)\.|^heben\.motor$|^kupplung\.schwung$/, 'oel', 'enkurbel'); nimm(/^zvert\.(?!deckel$)|^strom\.batterie$|^block\.|^heben\.motor$|^kupplung\.schwung$|^motor\.spule1$/, '', 'endorn');
  nimm(/^rad\.(rad|nabe)$|^hachse\.rad$|^fahrwerk\.(querlenker|schwenk|antrieb)$|^ibrems\.(?!kanal$)/, '', 'enhebel'); nimm(/^rad\.(rad|nabe)$|^hachse\.|^fahrwerk\.(querlenker|schwenk|federbein)$|^ftopf\./, '', 'enhoehe enwippen');
  nimm(/^hydr\.behaelter$/, '', 'enlhm'); nimm(/^fahrwerk\.(schwenk|querlenker)$|^rad\.nabe$/, '', 'enbolzen'); nimm(/^karo\.tuch$|^glas\.(frontscheibe|gummi)$/, '', 'endach'); nimm(/^ibrems\.(scheibe|sattel)$/, '', 'enscheibe'); nimm(/^geblaese\.kuehler$/, '', 'enkuehler'); nimm(/^geblaese\.riemen$/, '', 'enkeil');
  const TROMMEL = '^rad\\.(radzyl|belag|trommel)$|^bremst\\.(zylinder|backen|federn|trommel)$|^bremsh\\.(sattel|traeger|belag|scheibe)$', bremse = (r) => new RegExp(`${r.source}|${TROMMEL}`); // offene Trommel: Der Druck schiebt die Kolben aus dem Radzylinder
  nimm(mit('laufen', bremse(/^hydr\.|^rad\.(sattel|halter|belag|scheibe)$/)), 'oel kuehl atf servo', 'pedalgefuehl pedalhalten servotest zweizaehne'); nimm(mit('laufen', /^hydr\.(bkv|uleitung)$/), 'oel kuehl atf servo', 'unterdruck');
  nimm(/^hydr\.(hbz|schlauch|absblock)$/, '', 'bremslecks'); nimm(/^hydr\.hbz$/, '', 'bremsfluessig'); nimm(bremse(/^hydr\.(hbz|schlauch|absblock)$|^rad\.sattel$/), '', 'entlueften'); nimm(bremse(/^hydr\.(hbz|schlauch|absblock)$|^rad\.sattel$/), '', 'voblase'); nimm(bremse(/^rad\.(sattel|halter|belag|nabe|radlager)$|^hydr\.(hbz|schlauch|absblock)$/), '', 'nippelauf');
  nimm(/^bremst\.|^bremsh\.(?!service)/, '', 'handzug'); nimm(/^bremsh\.(scheibe|backen|federn|traeger|sattel|belag|stifte|fuehrung)$/, '', 'stellrad'); nimm(bremse(/^(rad|bremst)\.(steller|radlager|federn)$/), '', 'nachstellen');
  // Scheibenbremse hinten: Gemessen wird, was sitzt. Die elektrische Parkbremse rührt sich nur mit Strom, Schalter und Steuergerät, und in der Servicestellung gar nicht.
  const PARKB = /^strom\.(batterie|masse|bsensor|baum)$|^sich\.(pbremse|pgeraet|pschalter)$|^bremsh\.(kabel|service)$/;
  nimm(/^hachse\.rad$|^bremsh\.(scheibe|sattel|belag)$/, '', 'hfelge'); nimm(/^bremsh\.scheibe$/, '', 'hschlag'); nimm(/^bremsh\.(scheibe|backen|federn)$/, '', 'stellloch'); nimm(/^bremsh\.(sattel|seil)$/, '', 'hhebel'); nimm(/^bremsh\.(sattel|traeger|belag|fuehrung|scheibe)$/, '', 'hschieb');
  nimm(/^strom\.(batterie|masse|bsensor|baum)$|^sich\.(obd|pbremse|pgeraet)$/, '', 'pbdaten'); nimm(PARKB, '', 'pblast'); nimm(new RegExp(`${PARKB.source}|^bremsh\\.(motor|sattel|traeger|belag|scheibe)$`), '', 'pbhorch pbstrom');
  // Automatik: Luftprobe und Endspiel misst man am offenen Getriebe, aber alle Kupplungen und die Pumpe müssen sitzen
  nimm(mit('laufen', /^(automatik|strang)\.welle$/), 'oel kuehl atf servo', 'autohr'); nimm(/^automatik\.ausbau$/, 'atf', 'atfkoch'); nimm(/^automatik\.(ausbau|stecker)$/, '', 'steckerblick'); nimm(/^automatik\.(ausbau|flex)$/, '', 'flexblick');
  nimm(/^(atrieb|trommel)\.(?!wandler|tdeckel|transfer|diff)/, '', 'luftprobe aspiel'); nimm(/^automatik\.(ausbau|welle)$|^rad\.(nabe|radlager)$|^strang\.(welle|hwelle|diff)$/, '', 'ppark');
  // Antriebsstrang: Zum Drehen und Messen muss die Welle hängen, für den Allrad alles vom Verteilergetriebe bis zum Rad. Dafür läuft bei Tasten und Unterdruck auch der Motor.
  nimm(/^strang\.(welle|zwelle|vwelle|diff|mittellager)$/, '', 'kardanhand'); nimm(/^strang\.(welle|zwelle|diff|mittellager)$/, '', 'kardanschlag'); nimm(/^strang\.(diff|hwelle|ritzelring|deckel)$/, '', 'flanschspiel'); nimm(/^strang\.(diff|dlager)$/, '', 'difflager'); nimm(/^strang\.(diff|deckel|ablassd|hwelle|ring|ritzelring)$/, 'achs', 'diffoel');
  nimm(/^reifen\.|^rad\.kern$/, '', 'umfang'); nimm(/^strang\.(diff|deckel|sperrlam|hwelle)$/, '', 'sperrmoment'); nimm(/^strang\.(welle|diff|hwelle|visko|verl)$|^kupplung\.(getriebe|welle)$|^(rad|reifen)\./, '', 'viskoprobe');
  nimm(/^strang\.(vgest|vtg)$/, '', 'hebelblick'); nimm(mit('laufen', /^strang\.(vstell|vtg|uschlauch|uventil|nabe)$/), 'oel kuehl atf servo', 'tastenblick'); nimm(mit('laufen', /^strang\.(vstell|vtg|uschlauch|uventil|nabe)$|^rad\.rad$/), 'oel kuehl atf servo', 'nabendruck');
  nimm(mit('laufen', /^strang\.(?!mittellager|kreuz|sperrlam|ablassd)|^kupplung\.(getriebe|seil|nehmer)$|^automatik\.ausbau$|^(rad|reifen)\./), 'oel kuehl atf servo', 'allradprobe');
  // Verteilergetriebe: Was sich dreht oder biegt, muss hängen, was durchläuft, braucht sein Öl
  nimm(/^strang\.(vtg|zwelle|gummik|vhalter)$/, '', 'vtspalt vthalter vtkurz'); nimm(/^strang\.(vtg|vgest)$|^vtg\.(hebel|rasten)$/, '', 'vtrasten'); nimm(/^strang\.vtg$|^vtg\.(ablass|vring|hring)$/, 'voel', 'vtoel'); nimm(mit('laufen', /^strang\.(z?welle|vwelle|hwelle|diff|vtg)$|^kupplung\.(getriebe|seil|nehmer)$|^automatik\.ausbau$/), 'oel kuehl atf servo voel', 'vtohr');
  nimm(/^kopf\.(stoessel|nocken|kopf)$/, '', 'nstuetzen'); nimm(/^kopf\.(nocken|kopf)$|^kette\.(?!deckel)/, '', 'nkettenhub'); nimm(/^rad\.(nabe|radlager|stellmutter)$/, '', 'nlager'); nimm(/^strang\.welle$/, '', 'nschiebe'); nimm(/^kuehl\.kuehler$/, '', 'kuehlerlicht');
  nimm(/^strang\.vtg$|^vtg\.(schalter|stecker|hebel)$/, '', 'vtlampe'); nimm(/^vtg\.(kette|vwelle|hwelle|planet)$/, '', 'vtketten'); nimm(/^vtg\.pads$/, '', 'vtpads'); nimm(/^strom\.(batterie|masse|bsensor)$|^strang\.vtg$|^vtg\.stecker$/, '', 'vtstecker');
  // Lüftung: Der Filter darf fehlen, dann merkt man erst, was er aufgehalten hat
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.geblaese$|^luft\.(geblaese|widerstand)$/, '', 'luftstrom stufen gebstrom gebspannung'); nimm(mit('klimafahrt', /^luft\.(geblaese|widerstand)$|^sich\.geblaese$/), 'oel kuehl atf servo klima', 'klimatropf');
  // Scheibe: Ein Schaden im Glas lässt sich nur ansehen, solange das Glas drin ist. Zum Wischen braucht es alles vom Kontakt bis zum Blatt, zum Schauen nur die Kamera hinter dem Glas.
  nimm(/^glas\.frontscheibe$/, '', 'schablone nagel rissspur seifen'); nimm(/^glas\.(frontscheibe|gummi)$|^karov\.tuer$|^tuerin\.(glas|folie)$/, '', 'regenschlauch'); nimm(/^glas\.(arme|gestaenge|wmotor)$/, '', 'armspiel'); nimm(/^glas\.(frontscheibe|arme|blaetter)$/, '', 'lippenwinkel');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.wisch$|^glas\.(frontscheibe|wmotor|gestaenge|arme|blaetter)$/, '', 'wischprobe'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.wisch$|^glas\.wmotor$/, '', 'wischstrom'); nimm(/^strom\.(batterie|masse|bsensor)$|^glas\.(frontscheibe|windlauf)$/, '', 'waschtest');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.wisch$|^glas\.(frontscheibe|wmotor|gestaenge|arme|blaetter|sensor)$/, '', 'regentest'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.obd$|^glas\.(frontscheibe|kamera)$/, '', 'kamerabild'); nimm(/^strom\.(batterie|masse|bsensor)$/, '', 'kamstrom');
  // Luftfederung: Höhe misst man auf den eigenen Rädern. Druck, Strom und Seifenwasser brauchen eine geschlossene Anlage, und die Bremse alles vom Pedal bis zum Rad.
  nimm(/^(rad|reifen|hachse|fahrwerk)\.|^niveau\.(druck|leitung|ventil)$/, '', 'nivnacht'); nimm(/^strom\.(batterie|masse|bsensor)$|^niveau\.|^(rad|reifen|hachse)\./, '', 'nivlast'); nimm(/^strom\.(batterie|masse|bsensor)$|^niveau\.(?!filter|arm|sensor)|^hachse\.feder$/, '', 'nivdruck nivseife'); nimm(/^strom\.(batterie|masse|bsensor)$|^niveau\.(?!filter|arm|sensor)/, '', 'nivhorch nivstrom');
  nimm(/^niveau\.relais$/, '', 'nivrelais'); nimm(/^strom\.(batterie|masse|bsensor)$|^niveau\.(sensor|arm|geraet)$/, '', 'nivsensor');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sbc\.(?!stuetz)|^hydr\.(hbz|schlauch)$|^rad\.(sattel|halter|belag|scheibe)$/, '', 'sbchorch sbcspeicher sbcrad'); nimm(/^strom\.(batterie|masse|bsensor)$|^sbc\.(hydr|pumpe|stecker|masse|druck)$/, '', 'sbcmasse'); nimm(/^strom\.(batterie|masse|bsensor)$|^sbc\.(hydr|stecker)$/, '', 'sbcdauer'); nimm(/^sbc\.stuetz$/, '', 'sbcstuetz'); nimm(/^strom\.(batterie|masse|bsensor)$|^hydr\.hbz$|^sbc\.(hydr|stecker)$/, '', 'sbcweg');
  // Hydropneumatik: Gemessen wird mit geschlossenem Kreis und laufender Pumpe. Den Gasdruck misst man an der ausgeschraubten Kugel, dafür muss der Druck weg sein.
  const kreis = (r) => mit('laufen', new RegExp(`^hydro\\.|^hydr\\.|^fahrwerk\\.federbein$|^hachse\\.daempfer$|^rad\\.sattel$${r ? `|${r}` : ''}`)); nimm(kreis(''), 'oel kuehl atf servo', 'hylauf hyklick hytief hylade hyrueck hytropf hybremse');
  nimm(kreis('^(rad|reifen|hachse|fahrwerk)\\.'), 'oel kuehl atf servo', 'hyecke hyhub hystand hykorr hyblick');
  // Airbags und Gurte: Fehlt ein Teil davon, leuchtet die Lampe schon deswegen
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(airbag|kombi)$|^airbag\./, '', 'ablampe absitz'); nimm(/^airbag\.kabel$/, '', 'abunterm'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.hupe$|^airbag\.(feder|kissen|hfeder)$|^lenkung\.(lenkrad|getriebe|axial)$|^hupe\.(relais|tief|cim)$/, '', 'abhupe');
  // Hupe: Zum Hinhören braucht es alles vom Taster bis zur Hupe, am Stecker genügt der Weg dorthin
  const TASTER = '^strom\\.(batterie|masse|bsensor)$|^sich\\.(hupe|hebel)$|^airbag\\.(feder|kissen|hfeder)$|^lenkung\\.lenkrad$|^hupe\\.(relais|knopf|ring|cim)$', HOERT = new RegExp(`${TASTER}|^hupe\\.(tief|hoch)$`);
  nimm(HOERT, '', 'hupprobe huplenk'); nimm(new RegExp(TASTER), '', 'hupklick hupvolt hupbirne'); nimm(/^strom\.(batterie|masse|bsensor)$|^hupe\.(tief|hoch)$/, '', 'hupdirekt'); nimm(mit('fahren', HOERT), 'oel kuehl atf servo getr achs eoel voel harn', 'hupwarm');
  // Zum Fahren in der Werkstatt genügt ein Loch im Armaturenbrett, zur Probefahrt will man etwas ablesen
  nimm(mit('fahren', /^kombi\.geraet$/), 'oel kuehl atf servo getr achs eoel voel harn', 'probefahrt');
  // Kombiinstrument vom alten Dreier: Zum Ablesen muss es an seinem Platz sein, gemessen wird auf der Werkbank
  nimm(mit('laufen', /^kombi\.(geraet|codier)$|^sich\.kombi$/), 'oel kuehl atf servo', 'klschau klzange'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.kombi$|^kombi\.geraet$/, '', 'klmasse klpocher'); nimm(/^kplatte\.(si|akku)$/, '', 'klgefrier'); nimm(mit('laufen', /^kombi\.geraet$|^sich\.(kombi|innen)$/), 'oel kuehl atf servo', 'cockpitschau'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.kombi$|^kombi\.(geraet|blende)$/, '', 'pultschlag');
  // Jeep: Datenleitung, Geber und der Lüfter, den das Lenköl antreibt. Yaris: Digitalanzeige
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(kombi|obd)$|^kombi\.geraet$|^tuerin\.schalter$/, '', 'busmess absteckrunde'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(kombi|motor)$|^kombi\.geraet$|^motor\.kwsensor$/, '', 'sensorlos'); nimm(mit('laufen', /^sich\.obd$|^servo\./), 'oel kuehl atf servo', 'oellueft luftmasse luftfeucht'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.geblaese$|^luft\.(mischer|mischzug|klappe)$/, '', 'selbstklima'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(kombi|heck)$|^kombi\.geraet$/, '', 'digivolt');
  nimm(/^strom\.(batterie|masse|bsensor)$|^strang\.(diff|hwelle)$|^hachse\.rad$/, '', 'kltachog');
  // Leerlaufsteller, Schleifbahn, Kipphebel, Ausrückgabel und Ölwanne
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.motor$|^motor\.llventil$/, '', 'klsumm'); nimm(/^strom\.(batterie|masse|bsensor)$|^motor\.(lmm|poti|drossel)$/, '', 'klbahn'); nimm(/^(zahn|kette)\.(?!deckel)|^kopf\.(?!deckel|vvt$)/, '', 'klhub kluhr'); nimm(/^kupplung\.(getriebe|nehmer|ausruecker|druck|scheibe|schwung)$/, '', 'klgabelblick'); nimm(/^oel\.wanne$/, '', 'kllineal');
  // Differentialsperren: Vom Knopf bis zur Muffe muss alles angeschraubt sein
  nimm(/^sperre\.(geber|leitungh|zylh)$/, '', 'klknopf'); nimm(/^sperre\.(geber|leitungh|zylh)$|^strang\.(diff|hwelle)$|^hachse\.rad$/, 'achs', 'klraddreh klwarten'); nimm(/^sperre\.zylh$/, '', 'klpressluft');
  // Tank: Die Uhr braucht Geber, Kabel und Strom, die Pumpe dazu Relais und Sicherung. Tanken und Rauch blasen geht nur, wenn alles zu ist.
  const STROMDA = '^strom\\.(batterie|masse|bsensor|crash)$|^sich\\.(pumpe|motor|rpumpe|vorpumpe)$', PUMPT = `${STROMDA}|^tank\\.(tank|modul|dicht|ring|leitung|stecker)$|^tmodul\\.(?!geber$)`, DICHT = '^tank\\.(?!sitz$|klappe2?$|schale$|konst$|kabel$|baender$|stecker$)', SAEFTE = 'oel kuehl atf servo getr achs eoel voel harn';
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.kombi$|^tank\.(modul|geber2|stecker|konst)$|^tmodul\.geber$/, '', 'tkuhr'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.kombi$|^tank\.(stecker|konst)$/, '', 'tkbruecke'); nimm(mit('laufen', /^tank\.konst$/), 'oel kuehl atf servo', 'tkzehn'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(kombi|obd)$|^tank\.(modul|geber2|stecker)$|^tmodul\.geber$/, '', 'tkblick');
  nimm(mit('fahren', new RegExp(`${DICHT}|^tmodul\\.geber$`)), SAEFTE, 'tkliter tkpistole'); nimm(mit('fahren', new RegExp(DICHT)), SAEFTE, 'tkzisch tkkreis'); nimm(new RegExp(DICHT), '', 'tkrauch tknase'); nimm(/^tank\.(tank|entlueft)$/, '', 'tkluft'); nimm(/^tank\.stutzen$/, '', 'tkstutzen'); nimm(/^tank\.tank$/, '', 'tkglas'); nimm(/^tank\.ventil$/, '', 'tkventil');
  nimm(new RegExp(PUMPT), '', 'tkhalte tkklemme tkmenge tkamp tkhorch'); nimm(new RegExp(`${STROMDA}|^tank\\.(modul|stecker)$|^tmodul\\.pumpe$`), '', 'tkvolt'); nimm(new RegExp(`${PUMPT}|^tank\\.(geber2|saug)$`), '', 'tkstrahl'); nimm(mit('laufen', /^tank\.(entlueft|deckel)$/), 'oel kuehl atf servo', 'tkblasen');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(airbag|obd)$|^airbag\.(feder|geraet)$|^lenkung\.lenkrad$/, '', 'abwid'); nimm(/^airbag\.matte$/, '', 'abmatteohm'); nimm(/^strom\.(batterie|masse|bsensor)$|^airbag\.(schloss|straffer)$/, '', 'abschlossklick'); nimm(/^airbag\.straffer$/, '', 'abgurtzug'); nimm(/^airbag\.sensor$/, '', 'abfront'); nimm(/^airbag\.kissen$|^lenkung\.lenkrad$/, '', 'abdeckel');
  // ABS: Ein Sensor misst nur, wenn er samt Kabel und Ring am Rad sitzt. Die Pumpe braucht Block, Steuergerät und Vorsicherung.
  nimm(/^strom\.(batterie|masse|bsensor|baum)$|^sich\.obd$|^hydr\.absstg$/, '', 'absspeicher'); nimm(/^strom\.(batterie|masse|bsensor|baum)$|^sich\.obd$|^hydr\.absstg$|^airbag\.(winkel|feder)$|^lenkung\.(lenkrad|gelenk|getriebe|axial)$/, '', 'lenkwinkel');
  nimm(/^strom\.(batterie|masse|bsensor|baum|vabs)$|^hydr\.abs(block|stg)$/, '', 'abspumpentest absmassemess'); nimm(/^rad\.(abs|abskabel)$/, '', 'abskabelprobe'); nimm(/^(rad|hachse)\.absring$/, '', 'absringblick');
  nimm(/^rad\.(abs|absring|nabe|radlager)$|^fahrwerk\.antrieb$/, '', 'absspalt'); nimm(/^rad\.(nabe|radlager)$/, '', 'polkarte'); nimm(/^reifen\.(reifen|felge)$/, '', 'reifengroesse');
  nimm(/^rad\.(abs|abskabel|absring|nabe|radlager)$|^fahrwerk\.antrieb$|^bremst\.trommel$|^hachse\.(rad|absring)$|^kupplung\.(getriebe|welle)$|^strang\.(z?welle|hwelle|diff|vtg|visko|verl)$/, '', 'absdreh');
  // Heizung: Gemessen wird mit warmem Motor, vollem Kreislauf und laufendem Gebläse
  nimm(mit('laufen', /^luft\.(geblaese|widerstand|zuheizer)$|^sich\.geblaese$/), 'oel kuehl atf servo', 'heizduese heizrohr heizstand gluckern zuheizstrom'); nimm(mit('laufen', /^luft\.(geblaese|widerstand|mischer|mischzug|klappe)$|^sich\.geblaese$/), 'oel kuehl atf servo', 'klappenlauf');
  nimm(BRAUCHT.laufen, 'oel kuehl atf servo', 'heizventil zusatzpumpe'); nimm(/^kuehl\.(silikat|schlauch|kuehler)$|^luft\.(heizer|hschlauch|hventil|umwaelz)$/, 'kuehl', 'kuehlblick');
  // Kurbeltrieb: Zum Drehen von Hand braucht es alles, was Kurbelwelle und Ventile verbindet, zum Messen das, was man misst
  nimm(mit('laufen', /^kupplung\.(welle|seil|nehmer)$|^automatik\.welle$|^strang\.(z?welle|hwelle|diff|vtg|visko|verl)$/), 'oel kuehl atf servo', 'motorkipp'); nimm(/^block\.kolben$/, '', 'endozyl'); nimm(/^(oel\.lager|block\.(kolben|welle))$/, '', 'pleuelhand lagerspiel kolbenhoehe');
  nimm(/^(block\.(welle|hdeckel)|riemen\.daempfer|geblaese\.kscheibe|kupplung\.schwung)$/, '', 'kwaxial'); nimm(/^(riemen\.daempfer|geblaese\.kscheibe|block\.(welle|hdeckel)|heben\.motor|(zahn|kette)\.(?!deckel))/, '', 'handdreh');
  // Service
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(kombi|obd|motor)$|^kombi\.geraet$/, '', 'sreset russwert'); nimm(/^kopf\.deckel$/, '', 'deckelblick'); nimm(/^oel\.(wanne|ablass|filter|sieb)$/, 'oel', 'tropfen knister'); nimm(/^kuehl\.(?!afuehler|luefter|kondensator)/, 'kuehl', 'frostschutz');
  // Riemen, Zahnriemen und Kette: Zum Messen am stehenden Motor muss aufliegen, was man misst
  nimm(/^riemen\.(riemen|spanner)$/, '', 'spannermarke'); nimm(/^riemen\./, '', 'riemendruck'); nimm(/^riemen\.(?!riemen)/, '', 'riemenflucht rollendrehen'); nimm(/^riemen\.(freilauf|lima)$/, '', 'freilauftest');
  nimm(/^zahn\.(?!deckel)/, '', 'marken riemenspannung radspiel'); nimm(/^(zahn|kopf)\.(?!deckel)/, '', 'nockenpass'); nimm(mit('drehen', /^motor\.r?kerze\d$/), 'oel', 'kerzschaum'); nimm(/^strom\.batterie$|^motor\.nwventil$/, '', 'nwklack'); nimm(/^kette\.(?!deckel)/, '', 'kettenspion kettenspiel');
  nimm(/^(riemen\.klima|kuehl\.(kondensator|komp)|hv\.kabel|luft\.ikond)$/, 'klima', 'klimamenge'); nimm(/^oel\.(?!schutz)/, 'oel', 'oelstand'); nimm(/^karo/, '', 'tageslicht');
  // Zündung, Ventile und Diesel: Für den Funken muss der Anlasser drehen, für das Ventilspiel müssen Nockenwelle und Steuertrieb sitzen
  nimm(mit('drehen', /^motor\.(spule|zspule|zkabel|vkappe|vlaeufer|verteiler|hall|kwsensor|nwsensor)|^strom\.endstufe$|^sich\.(motor|zuend)$|^zvert\./), 'oel', 'funke'); nimm(/^(zahn|kette)\.(?!deckel)|^kopf\.(?!deckel|vvt$)/, '', 'ventilspiel'); nimm(/^kopf\./, '', 'einlassblick');
  // Dreht, läuft aber nicht: Wer am Tester oder mit der Zange misst, braucht dazu Sensor, Kerzen und alles, was beim Starten mitspielt
  nimm(mit('drehen', /^motor\.kwsensor$|^sich\.(obd|motor)$/), 'oel', 'startdreh startsignal'); nimm(mit('drehen', /^motor\.kerze\d$/), 'oel', 'startstrom'); nimm(mit('drehen', /^sich\.(motor|zuend)$|^motor\.(zspule|spule\d)$/), 'oel', 'kl15'); nimm(mit('drehen', /^motor\.(zspule|zkabel|verteiler)$/), 'oel', 'mittelfunke');
  nimm(mit('laufen', /^motor\.entl$/), 'oel kuehl atf servo', 'uschlauch'); nimm(mit('drehen', /^motor\.(?!abdeckung|warmluft$|luftfilter|entl$|tdeckel$)|^sich\.(pumpe|motor|zuend|gluh|rpumpe|lesespule|crash)$|^strom\.crash$/), 'oel', 'startspray zweitkey abstellab'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(kombi|zschalter|schluessel|lesespule)$/, '', 'wfslampe schluesselwackeln'); nimm(/^sich\.lesespule$/, '', 'wfsohm');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(obd|motor)$|^kuehl\.geber$/, '', 'istwerte'); nimm(/^oel\.kfilter$/, '', 'dieselglas'); nimm(/^strom\.(batterie|masse|bsensor)$|^motor\.spule\d$/, '', 'spulenreihe'); nimm(/^kopf\.(?!deckel)|^kette\.(?!deckel)/, '', 'otstand');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(gluh|motor)$|^motor\.gluehgeraet$/, '', 'gluehspannung'); nimm(/^motor\.kerze\d$/, '', 'gluehohm'); nimm(/^motor\.(vergaser|unterdruck)$|^zvert\.(dose|welle)$/, '', 'dosentest');
  // Abdrücken bei offenem Ventildeckel: Alle Elemente müssen sitzen. Der Gegendruck wird am Platz der vorderen Lambdasonde gemessen, die ist also heraußen.
  nimm(/^kopf\.(?!deckel)/, '', 'pddruck'); nimm(new RegExp(BRAUCHT.laufen.source.replace('sonde2', 'sonde\\d')), 'oel kuehl atf servo', 'gegendruck');
  // Hinter dem Kat zählt der Auspuff bis zum Ende. Ohne Luftfilter misst man an der Ansaugung nichts, und ein ausgebautes Magnetventil klackt nicht.
  nimm(new RegExp(BRAUCHT.laufen.source.replace('schild|rohr|endtopf|sonde2', 'schild|sonde2')), 'oel kuehl atf servo', 'gegendruck2'); nimm(mit('laufen', /^motor\.luftfilter$/), 'oel kuehl atf servo', 'saugweg'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(obd|motor)$|^motor\.mds$/, '', 'mdsklick');
  // Turbodiesel: Unterdruck misst man am laufenden Motor mit allen Schläuchen, die Dose prüft die Handpumpe auch ohne sie. Drücke bei stehendem Motor brauchen nur den Fühler.
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(obd|motor)$|^lade\.fuehler$/, '', 'druckgleich'); nimm(mit('laufen', /^lade\.(speicher|wandler|agrventil|schlaeuche|dose|kuehldose)$|^hydr\.bkv$/), 'oel kuehl atf servo', 'unterdruckmess abklemm wandlertausch'); nimm(/^lade\.(dose|steller)$|^abgas\.turbo$/, '', 'dosenpumpe');
  nimm(mit('laufen', /^lade\.(?!llk|rohr|fuehler)/), 'oel kuehl atf servo', 'stellglied'); nimm(/^lade\.schlaeuche$/, '', 'schlauchsuche'); nimm(mit('laufen', /^abgas\.(dsensor|dschlauch)$/), 'oel kuehl atf servo', 'filterdruck');
  nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(obd|motor)$|^lade\.(klappenmotor|drall)$|^motor\.saugrohr$/, '', 'drallweg drallstell'); nimm(/^lade\.agrkuehler$/, 'kuehl', 'agrrohr');
  nimm(/^(hachse\.rahmen|fahrwerk\.traeger)$/, '', 'traegerklopf'); nimm(/^fahrwerk\.blatt$/, '', 'blattlampe'); nimm(mit('laufen', /^kupplung\.|^strang\.|^fahrwerk\.antrieb$|^rad\.(nabe|radlager|rad)$|^hachse\.rad$/), 'oel kuehl getr', 'viererprobe');
  // Der Unterdruck zum Abstellen kommt über das Zündschloss. Die Kettenlängung liest man zwischen Nockenwelle und Schwingungsdämpfer ab, also muss dazwischen alles sitzen.
  nimm(mit('laufen', /^sich\.zuendventil$/), 'oel kuehl atf servo', 'abstellschlauch'); nimm(/^kette\.(?!deckel)|^kopf\.(?!deckel)|^riemen\.daempfer$|^block\.(welle|hdeckel)$|^heben\.motor$/, '', 'kettengrad');
  // Käfer: Kontakte und Zündzeitpunkt misst man am stehenden Motor, beim Keilriemen zählt nur, was er antreibt. Klappen, Seile und Schläuche müssen dort sein, wo man sie prüft.
  nimm(/^(zvert\.(kontakte|welle)|motor\.verteiler)$/, '', 'kontaktblick'); nimm(/^(zvert\.|motor\.(verteiler|zspule|vlaeufer)$|geblaese\.kscheibe$|strom\.(batterie|masse|bsensor)$|kopf\.|block\.)/, '', 'statischtest'); nimm(/^(vergas\.|motor\.(vergaser|benzinp)$|heben\.sprit$)/, '', 'strahlblick');
  nimm(/^strom\.(batterie|masse|bsensor)$|^motor\.vergaser$|^vergas\.(abschalt|deckel)$/, '', 'ventilklick'); nimm(mit('drehen', /^motor\.benzinp$|^heben\.sprit$/), 'oel', 'benzinglas'); nimm(/^geblaese\.(riemen|scheibe|kscheibe|lima|kasten)$/, '', 'keilriemen'); nimm(/^geblaese\.bleche$/, '', 'blechblick');
  nimm(/^strom\.haube$/, '', 'bankblick'); nimm(/^glas\.wdruck$/, '', 'reserverad'); nimm(mit('waschtest', /^glas\.wdruck$/), '', 'waschtest'); nimm(/^heizung\.(klappen|zuege|birnel|birner)$/, '', 'zugblick'); nimm(mit('fahren', /^heizung\.|^geblaese\./), 'oel kuehl atf servo getr achs eoel voel harn', 'heizluft');
  nimm(/^kupplung\.(nehmer|ausruecker|druck|scheibe|schwung|getriebe)$|^heben\.motor$/, '', 'pedalspiel'); nimm(/^kupplung\.nehmer$/, '', 'bowdenblick'); nimm(/^geblaese\.(riemen|scheibe|kscheibe|lima|rad|kasten)$/, '', 'riemenda');
  // Trabant: Am stehenden Motor zählt nur, was man dabei anfasst. Zum Abdrücken muss das Kurbelgehäuse rundum zu sein, mit beiden Zylindern und beiden Dichtringen.
  nimm(/^motor\.kerze\d$/, '', 'kerzenpaar'); nimm(/^zvert\.(platte|nocken|kontakt\d|schiene)$/, '', 'kontaktpaar nockenuhr'); nimm(/^motor\.(tank|tdeckel)$/, '', 'tankzisch'); nimm(/^motor\.(tank|hahn)$/, '', 'durchlauf'); nimm(/^motor\.hahn$/, '', 'wassersack'); nimm(/^motor\.tank$/, '', 'mischprobe');
  nimm(/^vergas\.(schwimmer|nadel)$/, '', 'schwimmerstand'); nimm(/^vergas\.[hls]duese$/, '', 'duesenblick'); nimm(/^motor\.vergaser$|^vergas\.starter$/, '', 'startzug'); nimm(/^geblaese\.(riemen|lima|rad|kscheibe)$/, '', 'riemendaumen'); nimm(/^strom\.plus$/, '', 'plusblick');
  nimm(/^(kopf|block)\.|^geblaese\.wdr$|^kupplung\.kwring$|^motor\.kerze\d$|^heben\.motor$/, '', 'gehaeusedruck'); nimm(/^(kopf|block)\.|^heben\.motor$/, '', 'kolbendruck'); nimm(/^geblaese\.kscheibe$|^block\.|^heben\.motor$/, '', 'scheibenrand');
  nimm(/^fahrwerk\.feder$/, '', 'querfeder'); nimm(/^hydr\.hbz$/, '', 'pedalleer'); nimm(/^heizung\.(hklappe|waerme|hdaempfer|wschlauch)$/, '', 'heizweg'); nimm(mit('fahren', /^heizung\.|^geblaese\./), 'oel kuehl atf servo getr achs eoel voel harn', 'warmprobe');
  nimm(/^adblue\.(tank|stecker)$/, '', 'adstand'); nimm(/^adblue\.tank$/, 'harn', 'adbrix'); nimm(/^adblue\.(tank|pumpe|filter|leitung|stecker|relais|duese)$/, 'harn', 'addruck adrueck'); nimm(/^adblue\.(tank|pumpe|filter|leitung|stecker|relais)$/, 'harn', 'addosis');
  // Start-Stopp: Batteriesensor, Haubenkontakt, Kupplungsschalter und Außenfühler reden mit
  nimm(/^strom\.(batterie|masse|bsensor)$/, '', 'ssetikett sszange bmslernen'); nimm(/^strom\.(batterie|masse|bsensor|hkontakt)$/, '', 'sshaube'); nimm(/^strom\.(batterie|masse|bsensor)$|^hydr\.kschalter$/, '', 'sspedal'); nimm(/^strom\.(batterie|masse|bsensor)$|^kuehl\.afuehler$/, '', 'ssluft');
  nimm(mit('laufen', /^hydr\.(bkv|uleitung)$/), 'oel kuehl atf servo', 'sshalt'); nimm(mit('laufen', /^hydr\.(bkv|uleitung)$|^strom\.hkontakt$|^kuehl\.afuehler$/), 'oel kuehl atf servo', 'ssgrund'); nimm(mit('fahren', /^strom\.hkontakt$|^kuehl\.afuehler$/), 'oel kuehl atf servo getr achs eoel voel harn', 'ssampel');
  nimm(mit('fahren', /^adblue\./), 'oel kuehl atf servo getr achs eoel voel harn', 'adnox'); nimm(mit('laufen', /^adblue\.(?!deckel)|^abgas\.kat$/), 'oel kuehl atf servo harn', 'adohne'); nimm(/^adblue\.(tank|leitung)$/, '', 'adheiz'); nimm(/^adblue\.(tank|stecker|relais|stg)$/, 'harn', 'adwarm');
  // Schnellgang: Die Taste braucht Strom, Relais, Gangschalter und Kabel, zum Fahren und für den Druck muss alles sitzen
  const VIERTE = 'oel kuehl atf servo getr achs eoel voel harn'; nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(odrelais|heck|zschalter)$|^odrive\.(knopf|gang4|kabel|magnet)$|^strang\.od$|^kupplung\.(getriebe|seil)$/, '', 'odtaste'); nimm(/^strom\.(batterie|masse|bsensor)$|^sich\.(heck|zschalter)$|^odrive\.(knopf|gang4|kabel|magnet)$|^strang\.od$|^kupplung\.(getriebe|seil)$/, '', 'odsockel');
  nimm(/^strom\.(batterie|masse|bsensor)$|^odrive\.magnet$|^strang\.od$/, '', 'odmagnet'); nimm(mit('fahren', /^odrive\.|^sich\.(odrelais|heck)$/), VIERTE, 'oddruck odfahrt'); nimm(/^odrive\.kabel$/, '', 'odkabel'); nimm(/^strang\.(od|welle|diff|hwelle)$|^kupplung\.getriebe$/, '', 'odhand');
  nimm(mit('laufen', /^kupplung\.(welle|seil|nehmer)$|^strang\.(welle|hwelle|diff|od)$|^odrive\.(magnet|ventil|pumpe|filter|sieb|wanne)$/), 'oel kuehl atf servo getr', 'odanfahren');
  nimm(mit('drehen', /^motor\.(hall|verteiler)$|^strom\.(endstufe|halter)$|^sich\.zschalter$/), 'oel', 'vonadel'); nimm(/^strom\.(batterie|masse|bsensor|halter)$/, '', 'vohalter'); nimm(/^motor\.(warmluft|luftfilter)$/, '', 'voklappe'); nimm(/^motor\.baum$/, '', 'vobaum'); nimm(/^kuehl\.luefter$|^riemen\.(riemen|wapu)$/, 'kuehl', 'vovisko');
  nimm(/^adblue\.(leitung|duese|stecker|tank)$/, '', 'adkruste'); nimm(/^adblue\.relais$/, '', 'adsteck'); nimm(/^adblue\.(deckel|tank)$/, '', 'addeckel'); nimm(/^adblue\.klappe$/, '', 'adklapp');
  /** Welche ausgebauten Teile und abgelassenen Flüssigkeiten fehlen dafür? was = Vorhaben oder Prüfung. PROBEN.x.muss verweist auf ein Vorhaben. */
  const regel = (was) => (PROBEN[was] && PROBEN[was].muss) || was;
  const pleuelBleibt = (was, k, j) => was === 'lagerspiel' && k === 'block.kolben' && !!CARS[j.car].luftkuehl; // am Käfer hängen die Pleuel noch an der Welle, wenn die Kolben herunten sind
  /** Treibt dieser Riemen die Lenkhilfe gar nicht an, darf er beim Messen der Lenkkraft fehlen */
  const riemenEgal = (was, k, j) => was === 'lenkgang' && /^riemen\.riemen2?$/.test(k) && !(Lenkhilfe.riemen(auto(j)) && (k === 'riemen.riemen2') === !!Triebe.zweit(auto(j), 'servo'));
  const fehltZum = (was, j) => (BRAUCHT[regel(was)] ? j.raus.filter((k) => BRAUCHT[regel(was)].test(k) && !pleuelBleibt(regel(was), k, j) && !riemenEgal(was, k, j)) : []);
  const trocken = (was, j) => (TRINKT[regel(was)] || []).filter((a) => j.leer[a]);
  /** Ohne dieses Teil darf man fahren */
  const egal = (k) => !BRAUCHT.fahren.test(k);
  const nenne = (l, j) => { const n = l.slice(0, 3).map((k) => SAFT[k] || teilname(k, j).replace(/ \(.*\)$/, '')), rest = l.length - 3; if (rest > 0) n.push(`${rest} ${rest === 1 ? 'weiteres Teil' : 'weitere Teile'}`); return n.length > 1 ? `${n.slice(0, -1).join(', ')} und ${n[n.length - 1]}` : n[0] || ''; };

  // ---------- Prüfen ----------
  /** Manches muss vor allem anderen geschehen: Steht Wasser im Zylinder, hilft kein neuer Filter. Beim zweiten Besuch ist es längst heraus. */
  const vorher = (j) => fehler(j).erst !== 'wasser' || !!j.frueher || Kurbel.trocken(j);
  const repariert = (j) => vorher(j) && fehler(j).fix.some((s) => s.every((x) => j.done.includes(res(x, j))));
  /** Alle Teile, an denen dieser Fehler hängt */
  const ursache = (v) => fehler(v).fix.flat().map((x) => res(x, v).replace(/^[a-z]:/, ''));
  /** Ein Austauschgetriebe löst alles, was im alten kaputt war, ein Austauschmotor ebenso. Was außen dran gehört, muss trotzdem gemacht sein. Den Aufpreis zur Reparatur zahlt der Kunde nicht. */
  const imMotor = (j) => fehler(j).fix.some((s) => { const l = s.map((x) => res(x, j)), drin = (x) => !x.startsWith('f:') && steckt('heben.motor', x.replace(/^[a-z]:/, '')); return l.some(drin) && l.every((x) => drin(x) || j.done.includes(x)); });
  const ersatz = (j) => (fehler(j).tausch && j.done.includes(fehler(j).tausch) ? fehler(j).tausch : j.done.includes('heben.motor') && imMotor(j) ? 'heben.motor' : ''), getauscht = (j) => !repariert(j) && !!ersatz(j);
  const geloest = (j) => repariert(j) || getauscht(j);
  /** Auf den ersten Blick gut genug. Beim zweiten Mal fällt der Kunde nicht mehr darauf herein. */
  const halb = (j) => !!fehler(j).half && !j.frueher && vorher(j) && fehler(j).half.every((x) => j.done.includes(res(x, j)));
  /* Solange der eine Fehler nicht behoben ist, lässt sich der andere oft gar nicht prüfen. Das gilt nur für Prüfungen, die nicht zu ihm selbst gehören. */
  const faehrt = (pid) => BRAUCHT[regel(pid)] === BRAUCHT.fahren, laeuft = (pid) => faehrt(pid) || (!!BRAUCHT[regel(pid)] && BRAUCHT[regel(pid)].test('motor.drossel') && trinkt(pid, 'oel')), trinkt = (pid, a) => (TRINKT[regel(pid)] || []).includes(a);
  /* [welche Prüfungen, warum nicht, wann es trotz offenem Fehler wieder geht] */
  const SPERRT = { keinready: [(pid) => laeuft(pid) || /^(dcdc|zellen|hvtemp|iso|ladestrom|ladewaerme|laufprobe|klimadruck)$/.test(pid), 'Dafür muss er angehen, und das tut er noch nicht.'], startetnicht: [laeuft, 'Dafür muss der Motor laufen, und er springt noch nicht an.'], adbluetot: [laeuft, 'Dafür muss der Motor laufen, und das lässt die Startsperre nicht zu.'], falschtank: [(pid) => laeuft(pid) || BRAUCHT[regel(pid)] === BRAUCHT.drehen, 'Den lässt du jetzt nicht an. Jede Umdrehung zieht das Falsche weiter nach vorn.'], drehtnur: [laeuft, 'Dafür muss der Motor laufen, und er springt noch nicht an.', (j) => Start.laeuft(j)], steckerfest: [faehrt, 'Solange das Ladekabel steckt, fährt er nicht los.'], platten: [faehrt, 'Mit einem platten Reifen fährst du nirgends hin.'], pedal: [faehrt, 'Mit so einem Bremspedal fährst du lieber nicht.'], bremsmeldung: [faehrt, 'Solange das Display vor der Bremse warnt, fährst du lieber nicht.'], getrtot: [faehrt, 'Der Motor läuft, aber das Auto kommt nicht vom Fleck.'], autotot: [faehrt, 'Der Motor läuft, aber das Auto kommt nicht vom Fleck.'], dsgtot: [faehrt, 'Der Motor läuft, aber das Auto kommt nicht vom Fleck.'],
    dreistriche: [(pid) => laeuft(pid) || BRAUCHT[regel(pid)] === BRAUCHT.drehen, 'Dafür muss der Motor drehen. Solange drei Striche dastehen, bekommt der Anlasser keinen Strom.'],
    motorfest: [(pid) => laeuft(pid) || BRAUCHT[regel(pid)] === BRAUCHT.drehen || /^(verlust|funke)$/.test(pid), 'Dafür muss sich der Motor drehen lassen.'] };
  /** Welche Prüfungen zu einer Klage auf diesem Auto Sinn haben. `fuer` in KLAGEN nennt die, die dort nur zu manchen Autos passen. */
  const probenVon = (klage, c) => { const { proben, fuer = {} } = KLAGEN[klage]; return proben.filter((pid) => (!PROBEN[pid].nur || PROBEN[pid].nur(c)) && (!fuer[pid] || fuer[pid](c))); };
  const gesperrt = (pid, j) => { const v = offene(j).find((x) => bekannt(x) && SPERRT[x.klage] && !probenVon(x.klage, auto(j)).includes(pid) && SPERRT[x.klage][0](pid) && !(SPERRT[x.klage][2] && SPERRT[x.klage][2](j))); return v ? SPERRT[v.klage][1] : ''; };
  /** Warum geht diese Prüfung gerade nicht? */
  function hindernis(pid, j) {
    const p = PROBEN[pid], c = auto(j);
    const imWeg = (k) => { const s = SCENES[k.split('.')[0]], t = teil(k); return s.wenn(c) && (!t.wenn || t.wenn(c, j)) && !istRaus(k, j) && !(p.altteil && j.neu[k]); }; // altteil: das ausgebaute alte Stück liegt noch da
    const fehlt = (wert(p.need, c) || []).filter((k) => (Array.isArray(k) ? k.every(imWeg) : imWeg(k))); // [a, b] = eines von beiden reicht
    if (fehlt.length && fehlt.every((k) => /^(haubs|heckk)\.deckel$/.test(k))) return `Dafür muss sie offen sein: ${teilname(fehlt[0], j)}`;
    if (fehlt.length) return `Erst ausbauen: ${fehlt.map((k) => (Array.isArray(k) ? k.map((x) => teilname(x, j)).join(' oder ') : teilname(k, j))).join(', ')}`;
    const zu = [...new Set([...(p.drin || []).filter((k) => teil(k) && istRaus(k, j)), ...fehltZum(pid, j), ...trocken(pid, j)])];
    if (zu.length) return `Dafür fehlt noch: ${nenne(zu, j)}`;
    const sp = gesperrt(pid, j); if (sp) return sp;
    if (p.dreh && Kurbel.klemmt(j)) return 'Dafür muss sich der Motor drehen lassen.';
    if (faehrt(pid) && Scheibe.klebt(j)) return `Der Scheibenkleber ist noch weich. Fahren darf man ab ${Scheibe.bis(j)}.`;
    if (pid === 'tageslicht' && steht(j)) return `Zum Rausschieben: Das Auto ${steht(j)}.`;
    if (platzVon(j) < 0) return 'Hol das Auto zuerst in die Werkstatt.';
    if (j.helfer) return `${LEUTE[j.helfer.id].name} arbeitet gerade daran.`;
    return '';
  }
  /** Zwei Befunde aus derselben Prüfung hintereinander */
  const fuege = (l) => [...new Set(l)].map((t, i) => (i ? `Dazu: ${t}` : t)).join(' ');
  /** Ein Ergebnis, das man selbst gemessen hat, zeigt nur, was man dabei auch angeschaut hat */
  const SIEHT = { sicherungen: /durchgebrannt|steckt eine|nur eine Seite|nichts an/, lichtrunde: /dunkel|glimm|mit\b|doppelt/, syncspalt: /0,[0-4] mm/, gabelmass: /1,\d mm/, zahnbild: /ausgebrochen|Grübchen|rund/, flexblick: /Riss|steht still/, schelle: /fast weg/, ventilspiel: (t, j) => Messwerte.gemessen(t, j) };
  const sieht = (pid, t, j) => { const s = SIEHT[pid]; return !s || (typeof s === 'function' ? s(t, j) : s.test(t)); };
  /** erg = Ergebnis, wenn der Spieler selbst gemessen hat. gesehen = was er beim Rundgang angeschaut hat */
  function pruefe(pid, j, erg, gesehen) {
    const p = PROBEN[pid], P = probleme(j), eigen = P.find((v) => KLAGEN[v.klage].proben.includes(pid)) || j;
    const zeigt = (v) => ({ ...v, ganz: j, n: stelle(v) }), satz = (v) => text(fehler(v).b[pid], zeigt(v)); // der Fehler zeigt sich dort, wo das kranke Teil gerade sitzt
    const alle = P.filter((v) => !geloest(v) && fehler(v).b[pid] !== undefined), krank = alle.filter((v) => !Mehrere.harmlos(pid, satz(v)) && !(p.ok && satz(v) === text(p.ok, zeigt(v)))), da = krank.length ? krank : alle;
    let t = erg || Heft.frisch(pid, j) || (da.length ? fuege(da.map(satz)) : text(p.ok, zeigt(eigen)));
    if (p.tausch && p.paar) { const vorher = stelle(eigen); quertausch(p.tausch, eigen, p.paar); t = Wankel.getauscht(p, eigen, vorher, stelle(eigen)); }
    else if (p.tausch) { const [a, b] = quertausch(p.tausch, eigen), wo = stelle(eigen); t = `${p.was} ${a} und ${b} getauscht. ${geloest(eigen) ? 'Kein Aussetzer mehr.' : wo !== a ? `Jetzt steht P030${wo} im Speicher. ${text(fehler(eigen).b[pid], eigen)}` : fehler(eigen).b[pid] ? text(fehler(eigen).b[pid], eigen) : `Der Aussetzer bleibt auf Zylinder ${a}.`}`; }
    const d = p.mess && p.mess(j); if (p.befund) t = p.befund(d, auto(j)); if (p.danach) p.danach(j, d); // gemessene Werte sprechen für sich, egal welcher Fehler dahintersteckt
    if (pid === 'klimamenge') j.leer.klima = true;
    if (gesehen) Mehrere.finde(j, gesehen); else krank.filter((v) => !bekannt(v) && sieht(pid, t, j)).forEach((v) => entdecke(v, `${text(p.name, v)}: ${satz(v)}`));
    j.tests[pid] = { t, tag: G.tag, ...(d && { d }) }; save(); return t;
  }
  const TIEF = /^(kopf\.kopf|kplatte\.|sperre\.(muffe|zylh)|tank\.(geber2|saug|dicht|modul|entlueft|behaelter|sieb)|tmodul\.|hupe\.(relais|tief|hoch|ring|cim)|lade\.(agr|agrkuehler|llk|rohr|fuehler|wandler|agrventil|kuehldose|dose|steller|klappenmotor|resonator)|strom\.lschalter|kuehl\.eisenrohr|fahrwerk\.(traeger|antrieb)|abgas\.(dsensor|dschlauch)|(zahn|riemen|kuehl|raeder)\.wapu|raeder\.w(rad|deckel)|riemen\.(umlenk|daempfer|freilauf|servo|klima|kupp2)|zahn\.(zumlenk|nwring|zriemen2|zspanner)|kette\.(versteller|spanner)|abgas\.oelleitung|kupplung\.scheibe|kuehl\.(thermostat|komp)|laden\.(dose|sperre|kabel|filter|lader)|eantr\.(motor|umr|adicht|oelpumpe|oelfilter|pumpe|awelle)|emotor\..+|hachse\.trommel|abgas\.kat|motor\.kerze.|motor\.duese.|riemen\.lima|abgas\.turbo|kopf\.deckel|kette\.kette|motor\.unterdruck|motor\.spule.|oel\.(filter|ablass|lager|waerme)|hydr\.(hbz|bkv|schlauch)|luft\.(pollen|geblaese|widerstand|heizer|klappe|mischer|zuheizer|umwaelz|ptc|ikond)|automatik\.(filter|schieber|platte|wanne|stecker|trs)|(atrieb|trommel)\..+|kupplung\.anlasser|strom\.(birne|blinkv|haupt|vluefter|vabs)|sich\.(?!deckel).+|leucht\.(lampe\d|masse|schloss|tuelle)|heben\.lager|block\.(welle|hschalen|hdeckel|duesen)|pleuel\.(bolzen|stange)|tuerin\.(motor|schalter|schloss|kurbel)|glas\.(gestaenge|wmotor|kamera)|motor\.(kwsensor|nwsensor|nwring|zspule|zkabel|vkappe|vergaser|map|saugrohr|gluehgeraet|vpumpe|abstell|foerder|leckoel)|kopf\.(stoessel|schaft)|oel\.(wanne|pumpe)|lenkung\.(axial|getriebe|lenkrad|stange|zwischen)|hachse\.zapfen|kupplung\.(getriebe|simmerg|nehmer)|strang\.(welle|kreuz|diff|sperrlam|ritzelring|ring|aring|visko|vtg|vstell|uventil|nabe)|schalt\.(diff|dlager|awelle|ewelle|rueck|gabel|schaltw|gehaeuse|gang5)|wellen\..+|wstirn\..+|wankel\..+|laeufer\..+|motor\.(ssv|apv|vdi))$/;
  /** s = welches Stück, wenn es auf der Werkbank liegt und mehrere gleiche gibt */
  function ansehen(key, j, s = '') {
    if (TIEF.test(key) && !istRaus(key, j) && !s) return 'Eingebaut sieht man nicht genug. Bau es aus und dreh es um.';
    key = s || stueck(key, j) || key; let t = j.blick[key]; const g = gespuert(key, j);
    if (!t || t === g) {
      const zu = (v) => { const l = Object.keys(fehler(v).t || {}); return l.includes(key) ? key : l.find((k) => res(k, v) === key); }, v = probleme(j).find(zu), krank = v && !j.done.includes(key);
      t = krank ? text(fehler(v).t[zu(v)], v) : pick(['Unauffällig. Normale Gebrauchsspuren.', 'Sieht gesund aus.', 'Kein Befund. Das hält noch.']);
      if (krank && !geloest(v) && ursache(v).includes(key)) entdecke(v, `${sippe(key) ? gattung(key, j) : teilname(key, j)}: ${t}`);
      if (g) t = `${g} ${t}`; j.blick[key] = t; save();
    }
    return t;
  }

  // ---------- Teile-Shop ----------
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; }; };
  function passung(key, j) {
    const p = teil(key), id = p.id.replace(/\d$/, ''), c = auto(j), sorte = wert(p.sorte, c), fit = wert(p.fit, c);
    if (sorte) return { art: p.art || 'Lampentyp', richtig: p.wahl ? p.wahl(c, j) : 0, txt: sorte, bekannt: true, ...(p.zeigt && { zeigt: p.zeigt(c, j) }) };
    if (fit === 'fin') { const n = j.fin > j.finGrenze ? 1 : 0; return { art: 'Fahrgestellnummer', richtig: n, txt: [`bis FIN …${j.finGrenze}`, `ab FIN …${j.finGrenze + 1}`], bekannt: true }; }
    if (fit === 'code') return { art: 'Motorkennbuchstabe', richtig: j.code, txt: CODES[c.id].map((x) => `für Motor ${x}`), bekannt: true };
    if (fit === 'bau') { const g = j.bauGrenze, g2 = `${String(g).padStart(2, '0')}/${j.jahr}`; return { art: 'Baumonat', richtig: j.bau > g ? 1 : 0, txt: [`bis Bau ${g2}`, `ab Bau ${String(g + 1).padStart(2, '0')}/${j.jahr}`], bekannt: true }; }
    const grup = { belag: 'scheibe', halter: 'scheibe', felge: 'reifen', vmodul: 'vspule' }[id] || id;
    if (j.mass[grup] === undefined) j.mass[grup] = rnd(2);
    if (p.genau || id === 'birne' || id === 'stecker' || (id === 'riemen' && leidet(j, 'riemenlang'))) j.mass[grup] = 0; // hier steht das richtige Maß immer zuerst, beim zu langen Riemen ist es das kürzere
    return { art: p.art || 'Maß', richtig: j.mass[grup], txt: wert(p.mass, c) || MASS[id] || ['Ausführung A', 'Ausführung B'], bekannt: !!j.massBekannt[grup], grup };
  }
  function messen(key, j) { const p = passung(key, j); j.massBekannt[p.grup] = true; save(); }
  const HAUS = ['Rheinwerk', 'Kolbinger', 'Bremtec', 'Hansa Parts', 'Donauflex'], RAMSCH = ['AutoPowr24', 'TeilXpress', 'MEGA-CAR-DEAL', 'xParts_Outlet'];
  const LOB = ['„Passt fast.“', '„Billig, hält oder auch nicht.“', '„Loch musste ich selbst bohren.“', '„Riecht komisch, funktioniert aber.“'];
  /** Gleiche Teile sucht man nur einmal, darum gilt für sie immer der Schlüssel vom ersten */
  const suchname = (key, j) => (sippe(key) ? geschwister(sippe(key), j).find((k) => gleich(k, key, j)) : key);
  function angebote(key, j) {
    key = suchname(key, j);
    const p = teil(key), c = auto(j), r = hash(`${j.id}|${key}`), f = passung(key, j), falsch = (f.richtig + 1) % f.txt.length, norm = wert(p.norm, c), us = c.herkunft === 'us' && !norm, jp = c.herkunft === 'jp' && !norm;
    const basis = wert(p.preis, c) * (c.teuer || 1) * (c.herkunft === 'us' ? 1.15 : 1) * (.94 + r() * .12);
    const eins = r() < .28 ? falsch : f.richtig, zwei = eins !== f.richtig ? f.richtig : r() < .4 ? falsch : f.richtig;
    const L = us ? [6 + Math.floor(r() * 3), 5 + Math.floor(r() * 3), 8 + Math.floor(r() * 4)] : jp ? [4, 2, 6] : [2, 1, 3 + Math.floor(r() * 3)];
    const o = [
      { art: 'oe', shop: `Original ${c.marke}`, v: eins, preis: basis * 1.8, tage: L[0], q: .995, text: `Originalteil. ${f.txt[eins]}.` },
      { art: 'marke', shop: HAUS[Math.floor(r() * 5)], v: zwei, preis: basis, tage: wert(p.lager, c) && !us && !jp ? 0 : L[1], q: .97, text: `Marken-Nachbau. ${f.txt[zwei]}.` },
      { art: 'billig', shop: RAMSCH[Math.floor(r() * 4)], v: r() < .62 ? f.richtig : falsch, preis: basis * .46, tage: L[2], q: .7, text: `Passend für ${c.marke} ${c.name.split(' ')[0]}*. *Alle Angaben ohne Gewähr.`, lob: LOB[Math.floor(r() * 4)] },
    ];
    if (p.wahl || (wert(p.fit, c) && r() < .45 && zwei === eins)) { const andere = zwei === f.richtig ? (eins === falsch && f.txt.length > 2 ? (falsch + 1) % f.txt.length : falsch) : f.richtig; o.splice(2, 0, { art: 'marke', shop: HAUS[Math.floor(r() * 5)], v: andere, preis: basis * .9, tage: L[1], q: .97, text: `Marken-Nachbau. ${f.txt[andere]}.` }); }
    const express = us ? { tage: 3, preis: Math.max(65, basis * .35) } : { tage: 1, preis: 16 };
    o.forEach((x, i) => { x.id = i; x.preis = Math.max(1, Math.round(x.preis)); x.passt = x.v === f.richtig; if (x.art !== 'billig' && x.tage > express.tage) x.express = { tage: express.tage, preis: Math.round(express.preis) }; });
    return r() < .5 ? o : [o[o.length - 1], ...o.slice(0, -1)];
  }
  const liefertag = (d) => { let t = G.tag + d; if (tagname(t) === 'So') t++; return t; };
  /** n = so viele gleiche auf einmal, der Express kostet trotzdem nur einmal */
  function bestellen(key, j, o, express, n = 1) {
    const preis = o.preis * n + (express ? o.express.preis : 0), d = express ? o.express.tage : o.tage;
    if (G.geld - preis < -1500) { meld('Der Dispo ist ausgereizt.', 'warn'); return false; }
    const b = { id: G.nr++, key, job: j.id, am: G.tag, name: `${sippe(key) ? gattung(key, j) : teilname(key, j)} (${auto(j).name})`, art: o.art, q: o.q, passt: o.passt, preis: o.preis, tag: liefertag(d), zeit: d ? AUF + 30 + rnd(150) : Math.min(ZU, G.zeit + 110), shop: o.shop };
    if (!d && G.zeit + 110 > ZU) { b.tag = liefertag(1); b.zeit = AUF; }
    if (teil(key).wahl) b.v = o.v; if (express) b.versand = o.express.preis; G.geld -= preis; j.kosten += preis; for (let i = 0; i < n; i++) G.bestell.push(i ? { ...b, id: G.nr++, versand: 0 } : b);
    if (!j.informiert || b.tag > j.frist - 1) { j.informiert = true; j.frist = Math.max(j.frist, b.tag + 2); }
    save(); return b;
  }
  function zurueck(b) {
    const w = b.art === 'billig' ? 0 : Math.round(b.preis * .8); G.geld += w; const j = G.jobs[b.job]; if (j) j.kosten -= w;
    G.bestell = G.bestell.filter((x) => x !== b); save(); return w;
  }
  /** Am selben Tag und solange nichts geliefert ist, kostet der Rückzieher nichts */
  const stornierbar = (b) => !b.da && b.am === G.tag;
  function storno(b) { if (!stornierbar(b)) return 0; const w = b.preis + (b.versand || 0), j = G.jobs[b.job]; G.geld += w; if (j) j.kosten -= w; G.bestell = G.bestell.filter((x) => x !== b); save(); return w; }
  const kaufStoff = (id) => { const s = STOFFE[id]; if (G.geld - s.preis < -1500) return false; G.geld -= s.preis; G.stoff[id] = (G.stoff[id] || 0) + s.gebinde; save(); return true; };
  const nimmStoff = (id, n) => { if ((G.stoff[id] || 0) < n - .001) return false; G.stoff[id] = Math.round((G.stoff[id] - n) * 100) / 100; save(); return true; };

  // ---------- Abschluss ----------
  const satz1 = (t) => `${t.split('. ')[0].replace(/\.$/, '')}.`, reicht = (v) => geloest(v) || halb(v);
  /** Was die Fahrt über einen Fehler verrät: weg, noch da, oder bei halber Arbeit das, was der Kunde vorerst merkt */
  const nochDa = (v, j) => (fehler(v).offen && text(fehler(v).offen, v)) || KLAGEN[v.klage].offen || `„${KLAGEN[v.klage].kurz}“ ist noch da.${bekannte(j).length > 1 ? '' : ' Du hast die Ursache noch nicht.'}`;
  /* Damit kommt man gar nicht bis zu einem anderen Fehler */
  /** Was man merkt, wenn man das Falsche getauscht hat */
  const umsonst = (v, j) => { const f = fehler(v); return f.umsonst && f.umsonst.every((x) => j.done.includes(res(x, v))) ? f.umsonstText : ''; };
  const LIEGT = { falschtank: 'Du drehst den Schlüssel lieber nicht um. Erst muss klar sein, was im Tank ist, und das Falsche muss heraus.', steckerfest: 'Startknopf, „READY“, Stufe D, und nichts. Solange ein Ladekabel steckt, fährt kein Elektroauto los.', keinready: 'Fuß auf die Bremse, Startknopf. Der Bildschirm wird hell, aber „READY“ kommt nicht. Weiter als bis zum Tor kommst du nicht.', platten: 'Nach zehn Metern walkt der platte Reifen auf der Felge. Umgedreht.', dreistriche: (v, j) => `${umsonst(v, j) || 'Bremse treten, Gang wählen: drei Striche.'} Weiter als bis zum Tor kommst du nicht.`, startetnicht: 'Er springt wieder nicht an. Weiter als bis zum Tor kommst du nicht.', adbluetot: 'Im Tacho steht noch immer: AdBlue nachfüllen. Der Anlasser rührt sich nicht, weiter als bis zum Tor kommst du nicht.', drehtnur: (v, j) => `${umsonst(v, j) || (Start.werte(j).kurz ? 'Er springt an und geht nach zwei Sekunden wieder aus.' : Start.laeuft(j) ? 'Er läuft. Aber irgendetwas passt noch nicht, und mit dem Gefühl fährst du lieber nicht hinaus.' : 'Der Anlasser dreht, und der Motor läuft nicht.')} Weiter als bis zum Tor kommst du nicht.`, getrtot: 'Gang drin, Kupplung kommen lassen, Gas: Der Motor dreht hoch, und das Auto bleibt stehen.', autotot: 'Stufe D, Fuß von der Bremse, Gas: Der Motor dreht hoch, und das Auto bleibt stehen.', dsgtot: 'Stufe D, Fuß von der Bremse, Gas: Der Motor dreht hoch, und das Auto bleibt stehen.',
    motorfest: (v, j) => (Kurbel.klemmt(j) ? 'Klack. Der Anlasser zieht an, und der Motor rührt sich nicht.' : text(fehler(v).frei || 'Er springt an. Aber er läuft hart, und da fehlt noch etwas.', v)) };
  /** Warum man mit diesem Auto noch nicht losfährt: Etwas fehlt, ist lose oder nicht eingestellt. Sonst null. */
  function unfertig(j) {
    if (Object.keys(j.leer).length) return { ok: false, text: 'Ohne aufgefüllte Flüssigkeiten fährt hier gar nichts.' };
    if (j.steuern === false) return { ok: false, text: 'Der Motor läuft wie ein Sack Nüsse: Die Steuerzeiten stimmen nicht. Riemen oder Kette noch einmal runter.' };
    if (j.hintenAuf) return { ok: false, text: 'Er läuft schräg wie ein Dackel: Das Heck will woandershin als die Schnauze. Nach Arbeiten an der Hinterachse gehört hinten die Spur eingestellt.' };
    if (j.spurAuf) return { ok: false, text: `${Math.abs(Achse.messung(j).lenk) < 3 ? 'Das Lenkrad steht gerade, aber in jeder Kurve quietschen die Reifen.' : 'Das Lenkrad steht schief, und er läuft nicht geradeaus.'} Nach Arbeiten an der Achse gehört vorn die Spur eingestellt.` };
    if (j.pdAuf) return { ok: false, text: 'Er nagelt wie ein Presslufthammer, und du drehst sofort um. Die Kipphebel über den Pumpe-Düse-Elementen waren herunten, und seither hat niemand ihren Abstand eingestellt.' };
    if (j.lageAuf) return { ok: false, text: 'Er ruckt einmal und bleibt stehen. Im Display steht: „Lagegeber nicht angelernt“. Der Umrichter weiß noch nicht, wo der Läufer steht.' };
    if (Start.fremd(j)) return { ok: false, text: `${Start.kurz(auto(j)) ? 'Er springt an und geht nach zwei Sekunden wieder aus.' : 'Der Anlasser dreht, und der Motor läuft nicht.'} Im Tacho blinkt ein kleiner Schlüssel: Den neuen kennt das Auto noch nicht.` };
    if (j.nivAuf) return { ok: false, text: 'Er steht hinten schief, und im Display steht „Niveau nicht eingemessen“. Die Luftfederung weiß nicht mehr, wie hoch sie das Heck halten soll.' };
    if (j.lernAuf && auto(j).dsg) return { ok: false, text: 'Stufe D, Bremse los: Er macht einen Satz, dann blinkt die Ganganzeige. Am Getriebe war etwas offen, und jetzt weiß das Steuergerät nicht mehr, bei welchem Druck die Kupplungen greifen.' };
    if (j.lernAuf) return { ok: false, text: 'Bremse treten, Gang wählen: drei Striche. Am Getriebe war etwas offen, und jetzt weiß das Steuergerät nicht mehr, wo die Kupplung greift und wo die Gänge sitzen.' };
    if (Scheibe.klebt(j)) return { ok: false, text: `Der Scheibenkleber ist noch weich. Beim ersten Schlagloch sitzt die Scheibe schief. Fahren darf man ab ${Scheibe.bis(j)}.` };
    if (j.kamAuf) return { ok: false, text: `Im Tacho leuchtet es gelb: „${/model3/.test(j.car) ? 'Kamera wird kalibriert. Autopilot nicht verfügbar' : 'Spurassistent nicht verfügbar'}“. Die Frontkamera weiß nicht mehr, wohin sie schaut.` };
    const los = Object.entries(j.fest).find(([, v]) => v === 'lose');
    if (los) return { ok: false, text: `Es klackert. ${teilname(los[0], j)} ist nicht fest genug. Zieh nach.`, lose: los[0] };
    const roh = Object.keys(j.lack || {}).find((k) => Lack.roh(k, j)); if (roh) return { ok: false, text: `${teilname(roh, j)} ist noch nicht fertig lackiert.` };
    return null;
  }
  function probefahrt(j) {
    const P = probleme(j), M = P.filter((v) => !istLack(v)); j.offen = null;
    if (bekannte(j).every(istLack)) { const r = Lack.kontrolle(j); if (r.ok) j.probe = true; save(); return r; } // dafür fährt man nicht, darum fällt auch nichts anderes auf
    if (!Object.keys(j.leer).length && j.steuern !== false) j.messkopf = false; // zum Fahren kommen die Messköpfe herunter
    const u = unfertig(j); if (u) return u;
    const steht = P.find((v) => (LIEGT[v.klage] || fehler(v).liegt) && !reicht(v)); if (steht) { const t = fehler(steht).liegt || LIEGT[steht.klage]; return { ok: false, text: typeof t === 'function' ? t(steht, j) : t }; }
    M.filter((v) => !bekannt(v) && !geloest(v) && KLAGEN[v.klage].fahrt).forEach((v) => entdecke(v, text(KLAGEN[v.klage].fahrt, v))); // das hört und spürt man unterwegs
    const lack = M.length < P.length ? Lack.kontrolle(j) : null, B = probleme(j).filter((v) => bekannt(v) && !istLack(v)), gut = B.filter(reicht), da = B.filter((v) => !reicht(v)), muss = da.filter(genannt);
    const satz = (v) => (geloest(v) ? '' : satz1(text(fehler(v).halfText || '', v))), halbe = gut.map(satz).filter(Boolean), weg = gut.filter(geloest);
    let t = B.length === 1 ? (gut.length ? halbe[0] || 'Läuft, wie er soll. Das Problem ist weg.' : nochDa(B[0], j)) : !da.length ? halbe.join(' ') || 'Läuft, wie er soll. Alles weg, was ihm gefehlt hat.' : [weg.length ? `Weg ${weg.length > 1 ? 'sind' : 'ist'}: ${aufzaehlen(weg.map((v) => `„${KLAGEN[v.klage].kurz}“`))}.` : '', ...halbe, ...da.map((v) => nochDa(v, j))].filter(Boolean).join(' ');
    if (lack) t += ` ${lack.text}`;
    const ok = !muss.length && (!lack || lack.ok); if (ok) j.probe = true;
    // Eines geschafft, eines nicht: So kann man das Auto auch übergeben, der Kunde weiß dann Bescheid
    else if (P.filter(genannt).some(reicht)) j.offen = P.filter((v) => genannt(v) && !reicht(v)).map((v) => v.klage);
    save(); return { ok, text: t };
  }
  function rechnung(j) {
    const P = probleme(j), satz = STUFEN[stufe()].satz, c = auto(j), fertig = P.length > 1 ? P.filter((v) => geloest(v) || (halb(v) && bekannt(v))) : P, offen = P.filter((v) => genannt(v) && !fertig.includes(v));
    const posten = fertig.map((v) => {
      const f = fehler(v), at = getauscht(v), gehen = f.fix.filter((s) => s.every((x) => j.done.includes(res(x, v)))), set = gehen.sort((a, b) => b.length - a.length)[0] || (at ? f.fix[0] : f.half) || [];
      return { v, f, at, k: KLAGEN[v.klage], teile: set.map((x) => res(x, v)).filter((x) => !/^[a-z]:/.test(x)), fremd: set.map((x) => res(x, v)).filter((x) => /^c:/.test(x) && j.done.includes(x) && (werk(x.slice(2), c) || {}).fremd), farbig: set.some((x) => x.startsWith('l:')), halb: (f.half || []).map((x) => res(x, v)) };
    });
    const noetig = [...new Set(posten.flatMap((p) => p.teile))], at = posten.some((p) => p.at), farbig = posten.some((p) => p.farbig), std = posten.reduce((a, p) => a + p.f.std, 0);
    const makel = [...Lack.maengel(j), ...(posten.some((p) => p.k.heft) && !j.gratis && !j.sreset && !j.done.includes('c:strom.dose') && Heft.anzeige(c) ? ['Die Serviceanzeige leuchtet noch'] : [])];
    let teileE = 0; noetig.forEach((x) => { if (j.neu[x]) teileE += j.neu[x].preis; else if (posten.some((p) => p.at && p.teile.includes(x))) teileE += wert(teil(x).preis, c) * (c.teuer || 1) * (c.herkunft === 'us' ? 1.15 : 1); });
    const extra = Object.keys(j.neu).filter((x) => !noetig.includes(x) && !posten.some((p) => p.halb.includes(x) || (p.at && x === ersatz(p.v))) && !teil(x).kreis && !teil(x).klein);
    const spaet = Math.max(0, G.tag - j.frist), kosten = Object.values(j.fuell).reduce((a, x) => a + x.wert, 0), auswaerts = [...new Set(posten.flatMap((p) => p.fremd))].map((x) => werk(x.slice(2), c)), fremd = auswaerts.reduce((a, t) => a + wert(t.kosten, c), 0), wer = [...new Set(auswaerts.map((t) => (t.fremd === 1 ? 'Motorenbauer' : t.fremd)))].join(' und ');
    const r = { zeilen: [], extra, spaet, at, offen, stark: j.mangel.some((x) => x.startsWith('s:')) };
    if (j.gratis) { r.summe = 0; r.zeilen.push(['Reklamation, geht auf dich', 0]); } else {
      // Jede weitere Diagnose kostet weniger, das Auto steht ja schon da
      r.zeilen.push(['Diagnose', posten.reduce((a, p, i) => a + (30 + p.k.lvl * 10) * (i ? .5 : 1), 0)], [`Arbeit, ${zahl(Math.round(std * 100) / 100)} ${std === 1 ? 'Stunde' : 'Stunden'} zu ${satz} €`, Math.round(std * satz)]);
      if (teileE) r.zeilen.push(['Teile mit Aufschlag', Math.round(teileE * 1.35)]);
      if (fremd) r.zeilen.push([`Arbeit vom ${wer}`, Math.round(fremd * 1.15)]);
      if (kosten) r.zeilen.push(['Flüssigkeiten', Math.round(kosten * 1.4)]);
      if (j.lackmat && farbig) r.zeilen.push(['Lack und Material', Math.round(j.lackmat * 1.4)]); else if (j.lackmat > 40) r.umsonst = 1;
      if (j.spurOk && (posten.some((p) => p.f.vermessen) || noetig.some((x) => wert(teil(x).verstellt, c) || wert(teil(x).verstelltNeu, c)))) r.zeilen.push(['Achse vermessen und einstellen', 79]);
      if (j.kamOk && posten.some((p) => p.v.klage === 'assistent' || p.teile.includes('glas.frontscheibe'))) r.zeilen.push(['Frontkamera einmessen', 149]);
      let s = r.zeilen.reduce((a, z) => a + z[1], 0);
      if (spaet) { const a = -Math.round(s * Math.min(.4, spaet * .1)); r.zeilen.push([`${spaet} ${spaet === 1 ? 'Tag' : 'Tage'} zu spät`, a]); s += a; }
      r.summe = s;
    }
    r.sterne = Math.max(1, Math.min(offen.length ? 3 : 5, Math.round((5 - spaet * .7 - j.mangel.length * .6 - makel.length * .5 - offen.length - (j.schief ? 1 : 0)) * 2) / 2)); r.makel = makel;
    // Wer mehr findet, als der Kunde wusste, bekommt es gedankt
    r.fund = posten.filter((p) => !genannt(p.v) && geloest(p.v)).length;
    if ((r.sterne >= 5 || (r.fund && r.sterne >= 4)) && !j.gratis) { const t = Math.round(r.summe * (deko('kaffee') ? .08 : .04)) + r.fund * 8; if (t) { r.zeilen.push(['Trinkgeld', t]); r.summe += t; } }
    r.xp = j.gratis ? 4 : Math.round(posten.reduce((a, p) => a + 8 + 9 * (p.f.lvl || p.k.lvl), 0) * r.sterne / 5) + (extra.length || at ? 0 : 5) + r.fund * 4 + Math.min(5, Math.floor((j.sauber || 0) / 3));
    return r;
  }
  /** Das Auto verlässt die Werkstatt. Übrige Teile gehen zum halben Preis weg. */
  function weg(j) {
    delete G.jobs[j.id]; G.plaetze.forEach((p) => { if (p.job === j.id) p.job = null; }); G.hofJobs = G.hofJobs.filter((x) => x !== j.id);
    G.bestell.filter((b) => b.job === j.id).forEach((b) => { G.geld += b.art === 'billig' ? 0 : Math.round(b.preis * .6); }); G.bestell = G.bestell.filter((b) => b.job !== j.id); G.einfuehrung = false; save();
  }
  /** Am nächsten Morgen erzählt der Kollege, was es war. So lernt man auch aus dem, was man nicht geschafft hat. */
  const anruf = (j, l) => { if (l.length) (G.anrufe = G.anrufe || []).push({ tag: G.tag + 1, auto: auto(j).name, text: l.map((v) => `${l.length > 1 ? `${KLAGEN[v.klage].kurz}: ` : ''}${res(fehler(v).warum, v)}`).join(' ') }); };
  /** Derselbe Kunde mit demselben Auto steht in d Tagen wieder da. v sagt, an welchem Platz es fehlt. */
  function kommtWieder(j, v, fid, txt, d, mehr) {
    const a = anfrage(fid, j.car, { kunde: j.kunde, farbe: j.farbe, jahr: j.jahr, km: j.km + 400 + rnd(900), fin: j.fin, finGrenze: j.finGrenze, code: j.code, bau: j.bau, bauGrenze: j.bauGrenze, mass: j.mass, massBekannt: j.massBekannt, n: stelle(v), k: v.k, gratis: true, sagt: txt, ...mehr });
    G.rueck.push({ tag: G.tag + d, a });
  }
  /** Was an diesen Fehlern schon richtig war, bleibt gemacht. Ausgenommen ist, was der Fehler inzwischen wieder ruiniert hat: Sicherungen und bei „wieder“ alles. */
  function schonGemacht(j, l) {
    const schon = l.flatMap((x) => (fehler(x).wieder ? [] : [...new Set(fehler(x).fix.flat().map((k) => statt(k, x)))])).filter((x) => j.done.includes(x) && !sippe(x) && !(teil(x) || {}).kreis);
    return { done: schon, frueher: [...schon], blick: Object.fromEntries(schon.filter(teil).map((x) => [x, 'Fast neu, das kam vor ein paar Tagen hinein.'])) };
  }
  /** Manches neue Teil will dem Auto erst vorgestellt werden. Was hier vergessen wurde: [Fehler, mit dem er wiederkommt, was der Kunde sagt] oder null */
  function vergessen(j) {
    const c = auto(j), offen = (key, lern) => !!j.neu[key] && !j.done.includes(lern), frage = 'Kann es sein, dass Sie da etwas vergessen haben?';
    if (Startstopp.hat(c) && offen('strom.batterie', Startstopp.LERN)) return ['sslern', `Seit der neuen Batterie läuft der Motor an jeder Ampel weiter. ${frage}`];
    if (Rdks.drehzahl(c) && offen('reifen.reifen', Rdks.LERN)) return ['rdset', `Seit dem neuen Reifen leuchtet im Tacho die Reifenlampe. ${frage}`];
    return null;
  }
  function uebergabe(j) {
    const r = rechnung(j), vor = stufe(), P = probleme(j), gut = P.filter(geloest), halbe = P.filter((v) => genannt(v) && !geloest(v) && halb(v)), ganz = !halbe.length && !r.offen.length;
    G.geld += r.summe; G.xp += r.xp; stern(r.sterne); G.fertig++;
    const neues = gut.filter((v) => !G.gelernt.includes(v.fehler)); neues.forEach((v) => G.gelernt.push(v.fehler)); r.neu = !!neues.length;
    r.lehre = gut.map((v) => ({ kurz: KLAGEN[v.klage].kurz, text: res(fehler(v).warum, v) })); r.gesund = gut.some((v) => fehler(v).gesund); r.halb = halbe.length; r.stufe = stufe() > vor ? STUFEN[stufe()] : null; r.ganz = ganz;
    r.vermerkt = P.filter((v) => !genannt(v) && bekannt(v) && !geloest(v)).map((v) => KLAGEN[v.klage].kurz);
    // Kommt er wieder?
    const kommt = (...x) => kommtWieder(j, ...x), folge = Lack.folgen(j) || Scheibe.folgen(j);
    const billig = gut.map((v) => [v, ...(Object.entries(j.neu).find(([k, x]) => Math.random() > x.q && ursache(v).includes(k)) || [])]).find((x) => x[1]);
    const falsch = Object.entries(j.fuell).find(([art, x]) => !vertraegt(auto(j), art, x.stoff));
    if (ganz && folge) kommt(j, folge[0], folge[1], folge[2] + rnd(4), { k: folge[3] });
    else if (halbe.length) {
      const v = halbe[0];
      kommt(v, v.fehler, halbe.map((x, i) => `${i ? 'Und auch das:' : 'Sie haben das doch repariert!'} ${text(fehler(x).halfText, x)}`).join(' '), 4 + rnd(3), { ...(!istLack(v) && schonGemacht(j, halbe)), mehr: halbe.slice(1).map((x) => ({ fehler: x.fehler, klage: x.klage, n: stelle(x), k: x.k, sagt: text(fehler(x).halfText, x), genannt: 1 })) });
    } else if (falsch) {
      const [art, x] = falsch, soll = STOFFE[richtig(auto(j), art)].name;
      const fid = art === 'servo' ? 'falschservo' : art === 'atf' ? 'falschesatf' : art === 'getr' ? (auto(j).dsg ? 'dsgfalsch' : 'falschesgetr') : art === 'achs' ? (Strang.W(auto(j)).sperre ? 'sperre_rupft' : 'diff_heult') : art === 'eoel' ? 'zwlager' : art === 'voel' ? (Strang.lamellen(auto(j)) ? 'vtlrupft' : 'vtfalsch') : art === 'harn' ? 'adwasser' : art === 'kuehl' && KLAGEN.heiss.nur(auto(j)) ? 'kuehler' : auto(j).luftkuehl ? 'oel5000' : auto(j).oel ? 'oelwechsel' : null;
      if (fid) kommt(j, fid, `Mein Motorsport-Cousin hat reingeschaut: Da ist ${STOFFE[x.stoff].name} drin. Da gehört ${soll} rein!`, 5 + rnd(4));
    } else if (j.fuell.kuehl && (j.fuell.kuehl.fehl === 'duenn' || (j.fuell.kuehl.hart && chance(.35))) && KLAGEN.heiss.nur(auto(j))) kommt(j, 'kuehler', j.fuell.kuehl.hart ? 'Er wird schon wieder heiß. Mein Neffe sagt, der Kühler ist voller Kalk. War das Leitungswasser?' : 'Nach der ersten kalten Nacht war das Kühlwasser Eisbrei. Jetzt wird er heiß.', 6 + rnd(5));
    else if (ganz && j.tankdicht && Tank.hat(auto(j)) && chance(.3)) kommt(j, 'tkdicht', 'Seit Ihrer Reparatur riecht es im Auto nach Sprit, aber nur mit vollem Tank!', 4 + rnd(5));
    else if (ganz && j.altring && KLAGEN.oelleck.nur(auto(j)) && chance(.3)) kommt(j, 'ablasstropf', 'Seit Ihrem Ölwechsel liegt jeden Morgen ein Tropfen in meiner Einfahrt!', 5 + rnd(5));
    else if (ganz && lvl() > 1 && vergessen(j) && chance(.5)) kommt(j, ...vergessen(j), 5 + rnd(4));
    else if (billig && teil(billig[1]).lack === 'stahl') kommt(billig[0], billig[0].fehler, `${teilname(billig[1], j)} rostet schon wieder, dabei war das Teil doch neu! War das so ein Billigding?`, 7 + rnd(6));
    else if (billig) kommt(billig[0], billig[0].fehler, `Das neue Teil (${teilname(billig[1], j)}) ist schon wieder hin. War das so ein Billigding?`, 5 + rnd(6));
    else {
      // Was niemandem aufgefallen ist oder nur auf der Rechnung stand, meldet sich später von selbst. Das ist ein neuer Auftrag und keine Reklamation.
      const v = P.find((x) => !genannt(x) && !geloest(x)), s = v && klagt(fehler(v), auto(j));
      if (v && chance(bekannt(v) ? .7 : .5)) kommt(v, v.fehler, bekannt(v) ? `Sie haben mir „${KLAGEN[v.klage].kurz}“ auf die Rechnung geschrieben. Jetzt hätte ich Zeit dafür. ${s}` : `Kaum war ich von Ihnen daheim, ging das los. ${s}`, 6 + rnd(9), { gratis: false });
    }
    anruf(j, r.offen); weg(j); if (G.fertig === 1 && !G.anfragen.length) { const a = anfrage(); if (a) G.anfragen.push(a); save(); } // nach dem allerersten Auto soll nicht gleich Ruhe sein
    return r;
  }

  // ---------- Nichts kaputt ----------
  /* Einem Fehler mit `gesund` fehlt nichts: Der Kunde macht sich Sorgen um etwas, das so gehört. Gelöst ist er mit der richtigen Erklärung, abgehakt als „n:klar“.
     Bei bestellter Arbeit und bei Autos, die gar nicht vom Fleck kommen, fragt sich das nicht. */
  const AUFTRAG = /^(service|inspektion|zahnriemen|spurauftrag|scheibe|oelbad|steuerzeit)$/;
  /** Warum man dem Kunden noch nicht sagen kann, dass seinem Auto nichts fehlt, oder ''. null: Bei diesem Auftrag gibt es das nicht. */
  function erklaerbar(j) {
    const B = bekannte(j), v = B[0]; if (G.einfuehrung || j.gratis || B.length !== 1 || istLack(v) || AUFTRAG.test(v.klage) || ((LIEGT[v.klage] || fehler(v).liegt) && v.klage !== 'falschtank')) return null;
    if (j.raus.length || unfertig(j)) return 'Erst muss das Auto wieder so dastehen, wie es gekommen ist.';
    return probenVon(v.klage, auto(j)).some((p) => j.tests[p]) ? '' : 'Ohne eine einzige Prüfung glaubt dir das niemand.';
  }
  /** Drei Erklärungen zur Auswahl, die richtige steht vorn. Auch zu einem kaputten Auto gibt es welche, die gut klingen. */
  function erklaerungen(j) {
    const v = bekannte(j)[0], c = auto(j), f = fehler(v), l = Object.values(FEHLER).filter((x) => x.gesund && x.c === v.klage && (!x.nur || x.nur(c)));
    // Sie müssen zu dem passen, was der Kunde erzählt hat, sonst verraten sie, dass doch etwas kaputt ist
    const wie = f.gesund ? f : l.find((x) => x.sagt.includes(v.sagt)) || l.find((x) => x === FEHLER[f.wie]) || l[j.id % l.length];
    return wie ? wert(wie.grund, c) : ['Das gehört bei diesem Auto so.', 'Das gibt sich nach ein paar Fahrten von selbst.', 'Das machen alle, wenn sie älter werden.'];
  }
  /** Dem Kunden sagen, dass alles so gehört. Stimmt das, ist der Fall gelöst, und die Antwort ist null. Sonst fährt das kaputte Auto vom Hof und kommt wieder. */
  function erklaeren(j, richtig) {
    const v = bekannte(j)[0]; if (fehler(v).gesund) { j.done.push('n:klar'); j.schief = !richtig; j.probe = true; save(); return null; }
    const summe = 30 + KLAGEN[v.klage].lvl * 10; G.geld += summe; stern(3);
    kommtWieder(j, v, v.fehler, `Nichts kaputt, haben Sie gesagt! ${klagt(fehler(v), auto(j))}`, 2 + rnd(3), { ...schonGemacht(j, [v]), mehr: j.mehr }); weg(j);
    return { summe, sterne: 3 };
  }

  /** Aufgeben: Was kostet es, das Auto so zurückzugeben, wie es dasteht? Zerlegt muss es abgeschleppt werden, und der Kunde ist noch saurer. */
  function rueckgabe(j) {
    const faehrt = !fehltZum('fahren', j).length && !trocken('fahren', j).length && !Scheibe.klebt(j);
    return { sterne: faehrt && !j.raus.length && !j.gratis ? 2 : 1, faehrt, kosten: faehrt ? 0 : steht(j) ? 140 : 90, rest: G.bestell.filter((b) => b.job === j.id && b.art !== 'billig').reduce((a, b) => a + Math.round(b.preis * .6), 0) };
  }
  function abbrechen(j) { const r = rueckgabe(j); stern(r.sterne); G.geld -= r.kosten; anruf(j, offene(j).length ? offene(j) : [j]); weg(j); }
  /** Warum dieses Auto gerade nicht vom Fleck kommt, oder '' */
  function steht(j) {
    if (j.helfer) return `gehört gerade ${LEUTE[j.helfer.id].name}`;
    if (Scheibe.klebt(j)) return `muss bis ${Scheibe.bis(j)} stehen bleiben, der Scheibenkleber ist noch weich`;
    if (istRaus('heben.motor', j)) return 'hat keinen Motor drin, der hängt am Ständer';
    if (istRaus('heben.lager', j)) return 'hat keine Motorlager drin, der Motor hängt nur am Kran';
    if (istRaus('eantr.halter', j) && !istRaus('eantr.motor', j)) return 'hat kein Gummilager drin, der Antrieb hängt nur am Heber';
    if (istRaus('kupplung.getriebe', j) || istRaus('automatik.ausbau', j)) return 'hat kein Getriebe drin, der Motor hängt nur an der Haltebrücke';
    if (j.raus.some((k) => /^hv\.(?!stecker)/.test(k))) return 'hat die Hochvoltbatterie offen, die muss im Trockenen bleiben';
    if (istRaus('hachse.rad', j)) { const l = davor('hachse.rad', j); return `hat hinten kein Rad dran${l.length ? `, und ohne ${nenne(l, j)} hält auch keines` : ''}`; }
    const steuer = j.raus.filter((k) => /^lenkung\.(lenkrad|gelenk|getriebe|schub)$/.test(k)); if (steuer.length) return `lässt sich nicht lenken, es fehlt noch: ${nenne(steuer, j)}`;
    if (!istRaus('rad.rad', j)) return '';
    const l = radzu(j, 'rad.rad').filter((k) => k !== 'rad.abs'); return `hat vorn kein Rad dran${l.some((k) => /^reifen/.test(k)) ? ', der Reifen ist noch nicht auf der Felge' : l.length ? `, und ohne ${nenne(l, j)} hält auch keines` : ''}`;
  }
  /** Kommt es aus eigener Kraft vom Fleck oder muss man schieben? Für die paar Meter braucht der Motor nicht einmal den Riemen. */
  const wirdGeschoben = (j) => !!fehltZum('kurz', j).length || !!trocken('fahren', j).length || j.raus.some((k) => /^(rad|hydr|eantr)\.|^bremsh\.(sattel|stifte|belag|traeger|scheibe|service)$|^sbc\.(?!stuetz)|^niveau\.druck$|^hydro\.(?!gestaenge)|^laden\.(dose|filter|lader)$/.test(k)) || offene(j).some((v) => /^(startetnicht|adbluetot|drehtnur|falschtank|keinready|steckerfest|motorfest|getrtot|autotot|dsgtot|dreistriche)$/.test(v.klage) || fehler(v).liegt);
  /** Minuten fürs Umparken. Schieben dauert doppelt so lang. */
  const parkzeit = (...js) => (js.length > 1 ? 10 : 6) * (js.some(wirdGeschoben) ? 2 : 1);
  /** Zwei Autos tauschen ihre Plätze, auch wenn Werkstatt und Hof voll sind */
  function platztausch(a, b) {
    const x = [a, b].find(steht); if (x) return meld(`${auto(x).name} ${steht(x)}.`, 'warn');
    const pa = platzVon(a), pb = platzVon(b);
    if (pa >= 0) G.plaetze[pa].job = b.id; if (pb >= 0) G.plaetze[pb].job = a.id; a.messkopf = b.messkopf = false;
    G.hofJobs = G.hofJobs.map((id) => (id === a.id ? b.id : id === b.id ? a.id : id));
    weiter(parkzeit(a, b)); return true;
  }
  function schieben(j, ziel) { // ziel: Platznummer oder 'hof'
    if (steht(j)) return meld(`${auto(j).name} ${steht(j)}.`, 'warn');
    if (ziel === 'hof') { if (G.hofJobs.length >= G.hof) return meld('Der Hof ist voll.', 'warn'); G.plaetze[platzVon(j)].job = null; G.hofJobs.push(j.id); } else {
      if (G.plaetze[ziel].job) return; const p = platzVon(j); if (p >= 0) G.plaetze[p].job = null; G.hofJobs = G.hofJobs.filter((x) => x !== j.id); G.plaetze[ziel].job = j.id;
    }
    j.messkopf = false; weiter(parkzeit(j)); return true;
  }
  /** Horst redet immer über den ersten Fehler, der bekannt und noch nicht behoben ist. Für jeden zählt er extra mit. */
  const horstFall = (j) => { const v = offene(j).find(bekannt) || j; return [v, v.von || j]; }, horstWar = (j) => horstFall(j)[1].horst || 0;
  const horst = (j) => {
    const [v, z] = horstFall(j), f = fehler(v), mal = z.horst = (z.horst || 0) + 1, kost = [12, 25, 45][Math.min(mal, 3) - 1]; G.geld -= kost; save();
    const p = PROBEN[f.key], satz = (x) => { const l = sippe(x), n = l && anzahl(l, v); return n && f.fix[0].includes(l + n) ? Zylinder.wort(n) : ''; }, fix = f.gesund ? '' : f.fix[0].filter((x) => !satz(x) || x.endsWith('1')).map((x) => { if (x.startsWith('f:')) return `${SAFT[x.slice(2)]} ablassen und frisch einfüllen`; if (satz(x)) return `${auto(j).wankel ? gattung(x, j).split(' ')[0] : gattung(x, j)}, alle ${satz(x)}`; const k = res(x, v), s = k.replace(/^[a-z]:/, ''), n = sitz(s, j) ? teilname(sitz(s, j), j) : stueckname(s, j); return k.startsWith('c:') ? `${n}: ${wert(werk(k.slice(2), auto(j)).label, auto(j)).toLowerCase()}` : k.startsWith('l:') ? `${n} lackieren` : k.startsWith('p:') ? `${n}: ${f.lack['{k}'].eisen ? 'kneten' : 'polieren'}, sonst nichts` : k.startsWith('d:') ? `${n}: nur ausbeulen, ganz ohne Farbe` : f.fix[0].includes(`l:${x}`) ? `${n} neu bestellen` : n; }).join(f.lack ? ', dann ' : ' und ');
    const t = mal === 1 ? `Hast du schon „${text(p.name, v)}“ gemacht? Das trennt hier die Spreu vom Weizen. Und dann ins Buch schauen, was normal wäre.` : mal === 2 ? (f.b[f.key] ? `Bei der Prüfung „${text(p.name, v)}“ wette ich, da steht: „${text(f.b[f.key], { ...v, ganz: j, n: stelle(v) })}“ Denk nach, was nur das erklärt.` : f.tipp || KLAGEN[v.klage].tipp || 'Mess ruhig alles, aber hier geht es um Wartung. Was gleich alt ist, kommt gemeinsam raus.') : f.gesund ? 'Na gut, bevor du mir das ganze Auto zerlegst: Dem fehlt nichts. Das gehört so, und genau das sagst du dem Kunden.' : `Na gut, bevor du mir das ganze Auto zerlegst: ${fix}.`;
    return { kost, text: `${bekannte(j).length > 1 ? `Zu „${KLAGEN[v.klage].kurz}“: ` : ''}${t}` };
  };

  window.Spiel = { artikel, probleme, probenVon, offene, bekannte, genannt, bekannt, leidet, istLack, kurz, stufeVon, aufzaehlen, entdecke, aufgefallen, ursache, leiden, stellen, farben, horstWar, hash, ablassen, fuellen, arbeit, drehtDurch, trocken, sippe, stueck, sitz, lose, handteil, stueckname, gattung, suchname, gleich, ersetze, unklar, getauscht, steckt, egal, fehltZum, nenne, hintermRad, wirdGeschoben, get G() { return G; }, neu, load, save, staende, oeffne, loesche, KEY, AUF, ZU, stufe, lvl, hat, deko, ruf, auto, fehler, res, text, stelle, tagname, uhr, annehmen, ablehnen, frei, platzVon, arbeite, weiter, feierabend, naechstes, miete, loehne, sperre, davor, schrauben, nm, winkel, steuert, teilname, dauer, rostet, raus, vorrat, rein, tausch, lackOffen, alleEin, reinDauer, reinZeit, helfen, helferFuer, tun, geloest, halb, hindernis, pruefe, ansehen, spurOffen, achsstand, passung, messen, angebote, bestellen, liefertag, zurueck, stornierbar, storno, kaufStoff, nimmStoff, probefahrt, rechnung, uebergabe, erklaerbar, erklaerungen, erklaeren, rueckgabe, abbrechen, schieben, steht, parkzeit, platztausch, horst, istRaus, codes: CODES, anfrage, onMeld: (f) => horch.push(f), meld };
})();
