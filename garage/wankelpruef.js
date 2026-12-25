/* Mazda RX-8: welche Fehler und Prüfungen der anderen Autos nicht zu ihm passen, dazu seine eigenen Prüfungen und Beschwerden.
   Das Feld wk am Fehler füttert die Messungen, siehe GESUND. Messwerte stehen darum nie von Hand in den Texten. wk.bild ist der Schaden im Bild (wankelmotor.js).
   Die Fehler stehen in wankelfaelle.js, die Spiele in wankelspiele.js. */
(() => {
  const { wankel, eigen, nicht, KENN, DNAME, angabe, krank } = Wankel, zahl = (v, n = 1) => v.toFixed(n).replace('.', ','), HIER = ['Vorn', 'Hinten'], liste = (l) => Spiel.aufzaehlen(l);
  /** Eine Reihe gesunder Werte, nur an der Stelle n steht ein anderer */
  const nur = (n, viele, gut, krank) => Array.from({ length: viele }, (_, i) => (i + 1 === +n ? krank : gut));

  // ---------- Was von den anderen nicht passt ----------
  /* Er hat keine Ventile, keine Nockenwelle, keinen Zylinderkopf und statt eines Kurbeltriebs eine Exzenterwelle. Kerzen, Spulen und Einspritzventile zählen anders. Vieles davon gibt es bei ihm in eigener Fassung. */
  nicht(FEHLER, 'oelspaene spule kerze duese ventil_verbrannt oel_im_schacht spritfilter spritfilter2 hungert kwsensor nwsensor deckeldicht wannendicht kwring_vorn kat_tot zkd kopf_krumm kardan_delle kruemmertick nurwasser verduennt sieb lagermuede saugdicht katzu kruemmerleck kondens');
  nicht(PROBEN, 'rissfarbe kompression verlust phase ventilohr endozyl zylstill pleuelhand kwaxial lagerspiel zapfenmass zylmass stossmass kolbenmass kolbenhoehe plan spultausch kerztausch peilstab verdreh');
  nicht(KLAGEN, 'tickert');
  eigen('dueseohr', { soll: 'Im Leerlauf ticken nur zwei, je Läufer eines. Dreht man hoch, kommen die anderen dazu, bis alle sechs ticken.', ok: 'Im Leerlauf zwei, hochgedreht alle sechs, eines so hell wie das andere.' });
  eigen('spritdruck', { soll: 'Rund 3,9 bar, auch beim Gasgeben. Zehn Minuten nach dem Abstellen noch mindestens 2,0.', ok: '3,9 bar, auch beim Gasgeben. Zehn Minuten nach dem Abstellen noch 3,3.' });
  eigen('oeldruck', { soll: 'Warm bei 3000 U/min rund 3,5 bar.', ok: 'Leerlauf 1,6 bar, 3000 U/min 3,6 bar.' });
  eigen('unterdruck', { soll: 'Im Leerlauf 0,56 bis 0,67 bar unter Luftdruck.', ok: '0,62 bar.' });
  eigen('oszinw', { soll: 'Der Wellengeber liefert gleichmäßige Zacken mit einer Lücke je Umdrehung, auch bei heißem Motor.', ok: 'Gleichmäßige Zacken, eine Lücke, nichts fehlt.' });
  eigen('kaltstart', { soll: 'Er springt sofort an und dreht kurz hoch. Vorn surrt dabei die Luftpumpe für den Kat, das gehört so. Ein blaues Wölkchen am Anfang ist auch keine Sorge wert.', ok: 'Springt sofort an, vorn surrt kurz die Luftpumpe.' });
  eigen('warmkalt', { soll: 'Kalt laut, warm leiser: Abgasleck, das sich zudehnt. Warm lauter: ein Lager, denn warmes Öl trägt schlechter.' });
  eigen('rauchblick', { soll: 'Warm raucht gar nichts. Blauer Rauch ist Öl und kommt an den Ölringen vorbei, weißer riecht süßlich und ist Kühlwasser, schwarzer ist zu viel Benzin.' });
  eigen('oelverbrauch', { soll: 'Er verbrennt Öl mit Absicht, denn es schmiert die Dichtleisten. Mazda schreibt: bei jedem zweiten Tanken nachsehen. Ein Liter auf 1500 bis 2000 km ist üblich. Viel mehr ist zu viel, und gar keiner ist ein Alarmzeichen.', ok: '„Bei jedem zweiten Tanken ein halber Liter.“' });
  eigen('deckelblick', { soll: 'Im langen Einfüllstutzen sammelt sich bei Kälte gelber Schleim, das ist nur Wasser aus der Luft. Am Messstab darf keiner sein.', ok: 'Im Stutzen ein Hauch gelber Schleim, am Messstab klares Öl.' });
  eigen('handdreh', { soll: 'Mit dem Schlüssel an der Exzenterwelle, im Uhrzeigersinn und mit Gefühl. Er dreht rundum, und zweimal je Umdrehung wird es ein wenig schwerer.' });

  // ---------- Messwerte ----------
  /* komp bar je Kammer bei 250 U/min, vorn und hinten · dreh U/min vom Anlasser, 0 = das Gerät sieht keine
     blitz je Zündkabel L1 T1 L2 T2: 1 gleichmäßig, .5 mit Aussetzern beim Hochdrehen, 0 nichts · kerze Abstand in mm · aussehen der Kerze, siehe KERZE · fremd Platz mit falscher Kerze · kabel Läufer, an dem L und T vertauscht sind · sicht je Läufer, was das Endoskop zeigt, siehe INNEN
     klappen { ssv, apv, vdi, vfad: 'offen' oder 'zu' } = rührt sich nicht · dose, geber, schritt, tropf, nuten, bock, ecke, pumpe, fluegel, zug, gelernt, vollgas, luft = Satz statt des gesunden Befunds
     wicklung Ohm der vier Wicklungen · schalter Ohm vom Stellungsschalter · oelduese mbar, die sie in einer Minute verliert · endspiel, leiste, bahn, plan, lauf, spalt = Maße in mm · still Anteil, den jeder Läufer leistet */
  const GESUND = {
    komp: [[8.3, 8.4, 8.2], [8.2, 8.3, 8.4]], dreh: 252, still: [1, 1], blitz: [1, 1, 1, 1], kerze: [1.2, 1.2, 1.2, 1.2], aussehen: ['', '', '', ''], fremd: 0, kabel: 0, klappen: {}, dose: '', wicklung: [33.1, 32.8, 33.4, 32.9], schalter: 120, schritt: '', tropf: '',
    oelduese: [6, 8, 7, 6], endspiel: .07, leiste: [5.2, 5.2], bruch: 0, bahn: ['', ''], plan: .02, lauf: .03, spalt: [.08, .23, .06], sicht: ['', ''], nuten: '', stand: 'Er steht zwischen LOW und FULL.', geber: '', ecke: '', bock: '', pumpe: '', fluegel: '', zug: '', gelernt: '', vollgas: '', luft: '',
  };
  /** Was man an diesem Auto gerade misst. Kerzen, Spulen und Einspritzventile nimmt der Fehler beim Tauschen mit, darum zählt, wo sein Teil jetzt sitzt. */
  const werte = (j) => Object.assign({}, GESUND, ...krank(j).map((v) => angabe({ ...v, n: Spiel.stelle(v) })));
  const tempo = (d) => d.dreh || GESUND.dreh; // ohne Wellengeber sieht das Gerät keine Drehzahl, der Anlasser dreht trotzdem
  const misst = (pid) => (c, v) => PROBEN[pid].befund(PROBEN[pid].mess(v.ganz || v), c);
  /** Dreht der Anlasser langsamer als 250, geht mehr Druck an den Leisten verloren, und das Gerät zeigt zu wenig. */
  const roh = (bar, dreh) => bar / (1 + .0037 * (250 - dreh)), umgerechnet = (bar, dreh) => bar * (1 + .0037 * (250 - dreh));
  /** Zeilen fürs Handbuch */
  const daten = () => [['Kompression je Kammer', 'neu 8,3, min. 6,8 bar bei 250 U/min'], ['Dichtleisten', 'neu 5,3, min. 4,3 mm hoch'], ['Kerzenabstand', '1,2, max. 1,5 (L) und 1,4 mm (T)']];
  Object.assign(Wankel, { GESUND, werte, misst, roh, umgerechnet, nur, tempo, daten });

  const BLITZ = (v) => (v >= 1 ? '' : v ? 'im Leerlauf gleichmäßig, beim Hochdrehen fehlen Blitze' : 'gar kein Blitz'), KERZE = { '': 'rehbraun', nass: 'nass und schwarz vom Benzin', oel: 'schwarz und ölig', russ: 'trocken verrußt', sauber: 'auffallend sauber, wie gewaschen', rund: 'die Kanten sind rund gebrannt', heiss: 'fast weiß' };
  const KL = { ssv: 'SSV', vfad: 'VFAD', apv: 'APV', vdi: 'VDI' }, zucken = (k) => ['die Nadel zuckt dreimal gleich hoch', 'auf zwei hohe Ausschläge folgt ein kleiner', 'auf einen hohen Ausschlag folgen zwei kleine'][k.filter((x) => x < Math.max(...k) - 1.5).length];
  /** Die vier Kerzen in wenigen Sätzen: gleiche zusammen, zuerst die auffälligen, dann der Rest */
  function kerzentext(d) {
    const krank = (i) => d.aussehen[i] || d.kerze[i] > 1.3, art = (i) => `${d.kerze[i] > 1.3 ? `Abstand ${zahl(d.kerze[i])} mm, ` : ''}${KERZE[d.aussehen[i]]}`, gruppen = new Map();
    [0, 1, 2, 3].filter(krank).forEach((i) => gruppen.set(art(i), [...(gruppen.get(art(i)) || []), KENN[i]]));
    const teil = [...gruppen].map(([t, wer]) => `${wer.length === 4 ? 'Alle vier' : liste(wer)}: ${t}.`), rest = [0, 1, 2, 3].filter((i) => !krank(i)).length;
    if (rest) teil.push(`${rest === 4 ? 'Alle vier' : 'Die anderen'} rehbraun, Abstand 1,2 mm.`);
    return `${teil.join(' ')}${d.fremd ? ` Auf ${KENN[d.fremd - 1]} steht ${d.fremd % 2 ? 'RE9B-T' : 'RE7C-L'}.` : ''}`;
  }
  const maß = (v) => zahl(v, 2);
  /** Was man durch das Kerzenloch sieht */
  const INNEN = {
    trocken: (wo) => `${wo} ist der Chrom matt und trocken, mit feinen Strichen in Laufrichtung. Jede Leiste ist noch ganz.`, riefen: (wo) => `${wo} fehlt an einer Ecke ein Stück der Leiste. Über den Chrom laufen zwei tiefe Riefen.`,
    rost: (wo) => `${wo} ist die Laufbahn braun. Eine Leiste klebt mitten im Rost.`, wasser: (wo) => `${wo} hängen an der Laufbahn Tropfen, blank und rosa.`,
  };

  // ---------- Prüfungen ----------
  const JE = [['motor.kerze1', 'motor.kerze2'], ['motor.kerze3', 'motor.kerze4']]; // von jedem Läufer eine Kerze heraus, welche ist gleich
  const EIGENE = {
    // Kompression
    wzucken: { name: 'Kompression messen und die Nadel beobachten', min: 25, tool: 'kompri', need: JE, muss: 'drehen', spiel: 'nadelzucken', soll: 'Ein normaler Tester behält nur die beste der drei Kammern. Darum schaut man auf die Nadel: Jede Kammer ist ein Ausschlag, und alle drei sollen gleich hoch sein. Mindestens 6,8 bar bei 250 U/min.',
      befund: (d) => d.komp.map((k, i) => `${HIER[i]} ${zahl(roh(Math.max(...k), tempo(d)))} bar, ${zucken(k)}.`).join(' ') },
    wkomp: { name: 'Kompression jeder Kammer messen', min: 20, tool: 'wkomp', need: JE, muss: 'drehen', spiel: 'dreikammern', soll: 'Neu 8,3 bar bei 250 U/min, mindestens 6,8. Innerhalb eines Läufers höchstens 1,5 bar auseinander, zwischen den Läufern höchstens 1,0. Dreht der Anlasser langsamer, zeigt es zu wenig an, dreht er schneller, zu viel: rund 4 % je 10 Umdrehungen.',
      befund: (d) => `Bei ${tempo(d)} U/min vorn ${d.komp[0].map((x) => zahl(roh(x, tempo(d)))).join(' / ')} bar, hinten ${d.komp[1].map((x) => zahl(roh(x, tempo(d)))).join(' / ')} bar.` },
    wpuffen: { name: 'Kerze heraus, von Hand drehen und zuhören', min: 12, need: JE, muss: 'handdreh', dreh: 1, spiel: 'kammerpuff', soll: 'Bei jeder Umdrehung der Welle pufft es einmal aus dem offenen Loch, für jede der drei Kammern der Reihe nach. Alle drei sollen gleich kräftig sein.',
      befund: (d) => d.komp.map((k, i) => { const h = 8.3, w = k.map((x) => (x > h * .8 ? 'kräftig' : x > h * .6 ? 'matt' : 'kaum')); return `${HIER[i]} ${new Set(w).size === 1 ? `dreimal ${w[0]}` : w.join(', ')}.`; }).join(' ') },
    wendo: { name: 'Mit dem Endoskop durch das Kerzenloch schauen', min: 15, tool: 'endo', need: JE, spiel: 'laufbahnblick', soll: 'Man sieht ein Stück Laufbahn, und wer von Hand weiterdreht, sieht jede Ecke vom Läufer vorbeikommen. Der Chrom glänzt trocken, und an jeder Ecke sitzt eine ganze Leiste.', befund: ({ sicht: [v, h] }) => (v || h ? (v === h ? INNEN[v]('Vorn und hinten') : [v, h].map((q, i) => (q ? INNEN[q](HIER[i]) : `${HIER[i]} ist alles glatt und ganz.`)).join(' ')) : 'Trockener, glatter Chrom. An jeder Ecke sitzt eine ganze Leiste.') },
    // Starten
    wdreh: { name: 'Drehzahl beim Starten ablesen', min: 5, tool: 'obd2', muss: 'drehen', soll: 'Warm rund 250 U/min. Je langsamer der Anlasser dreht, desto mehr Druck geht an den Dichtleisten verloren.', befund: (d) => (d.dreh ? `${d.dreh} U/min.` : 'Das Gerät zeigt 0, obwohl der Anlasser hörbar dreht.') },
    gasvoll: { name: 'Mit durchgetretenem Gas starten', min: 4, muss: 'drehen', soll: 'Ganz durchgetretenes Gas heißt beim Starten: kein Benzin. Der Anlasser bläst den Motor nur durch, höchstens zehn Sekunden am Stück. Ist genug Benzin drin, hustet er.', befund: (d) => d.vollgas || 'Er dreht nur durch, und nichts zündet.' },
    // Zündung
    wkerzen: { name: 'Kerzen herausdrehen und lesen', min: 20, tool: 'kerzen', need: ['motor.zkabel'], altteil: 1, spiel: 'kerzenlesen', soll: 'Rehbraun und 1,15 bis 1,25 mm Abstand. Schluss ist unten (L) bei 1,5 und oben (T) bei 1,4. Nachbiegen darf man sie nicht. Unten gehört die RE7C-L hinein, oben die RE9B-T.', befund: kerzentext },
    blitzkabel: { name: 'Zündlichtpistole an jedes Zündkabel klemmen', min: 10, tool: 'strobo', muss: 'laufen', spiel: 'blitzkabel', soll: 'An allen vier Kabeln blitzt es gleichmäßig, im Leerlauf und beim Hochdrehen.',
      befund: (d) => { const l = d.blitz.map((v, i) => (v < 1 ? `${KENN[i]}: ${BLITZ(v)}.` : '')).filter(Boolean); return l.length ? `${l.join(' ')} Die anderen gleichmäßig.` : 'An allen vier Kabeln blitzt es gleichmäßig, auch beim Hochdrehen.'; } },
    ltausch: { name: 'Führende Spulen tauschen, L1 mit L2', min: 15, muss: 'laufen', tausch: 'motor.spule', paar: [1, 3], was: 'Die Spulen L1 und L2', soll: 'Alle vier Spulen sind gleich. Wandert der Aussetzer zum anderen Läufer, war es eine von diesen beiden.', ok: 'Kein Unterschied.' },
    ttausch: { name: 'Nacheilende Spulen tauschen, T1 mit T2', min: 15, muss: 'laufen', tausch: 'motor.spule', paar: [2, 4], was: 'Die Spulen T1 und T2', soll: 'Alle vier Spulen sind gleich. Wandert der Aussetzer zum anderen Läufer, war es eine von diesen beiden.', ok: 'Kein Unterschied.' },
    wkabelweg: { name: 'Zündkabel von der Spule bis zur Kerze verfolgen', min: 6, soll: 'Jeder Läufer hat zwei Kerzen. Die führende (L) sitzt unten, die nacheilende (T) oben. Beides ist neben dem Loch ins Gehäuse geprägt.', befund: ({ kabel: n }) => (n ? `Am ${['vorderen', 'hinteren'][n - 1]} Läufer steckt das Kabel von ${KENN[n * 2 - 2]} oben und das von ${KENN[n * 2 - 1]} unten.` : 'L unten, T oben, an beiden Läufern.') },
    wlernwert: { name: 'Nachsehen, ob die Geberscheibe angelernt ist', min: 4, tool: 'obd2', soll: 'Keine Geberscheibe ist ganz gleichmäßig. Das Steuergerät lernt ihre Fehler, damit es sie nicht für Aussetzer hält.', befund: (d) => d.gelernt || 'Angelernt.' },
    wstill: { name: 'Einen Läufer nach dem anderen abstellen', min: 10, muss: 'laufen', soll: 'Man zieht nacheinander die Stecker der Einspritzung. Bei beiden muss die Drehzahl gleich stark fallen. Klopft es, wird es beim kranken Läufer leiser.', befund: (d) => {
        if (d.klopf || d.still[0] === d.still[1]) return d.klopf || 'Bei beiden fällt die Drehzahl gleich stark.';
        const [faul, gut] = d.still[0] < d.still[1] ? ['vorderen', 'hinteren'] : ['hinteren', 'vorderen']; return Math.min(...d.still) > .5 ? `Ohne den ${faul} fällt die Drehzahl weniger als ohne den ${gut}.` : `Ohne den ${faul} läuft er fast genauso weiter. Ohne den ${gut} stirbt er ab.`;
      } },
    // Saugrohr
    wklappen: { name: 'Klappen im Saugrohr ansteuern', min: 12, tool: 'obd2', soll: 'Je höher er dreht, desto mehr Kanäle gehen auf: zuerst SSV, dann VFAD, APV und VDI. Die APV bewegt ein Elektromotor, die anderen drei ein Unterdruck.',
      befund: (d) => { const s = Object.keys(KL).filter((k) => d.klappen[k]), g = Object.keys(KL).filter((k) => !d.klappen[k]).map((k) => KL[k]); return s.length ? `${s.map((k) => KL[k]).join(', ')}: ${s.length > 1 ? 'rühren sich nicht' : `rührt sich nicht und steht ${d.klappen[s[0]]}`}. ${liste(g)} ${g.length > 1 ? 'gehen' : 'geht'} auf und wieder zu.` : 'Alle vier gehen auf und wieder zu.'; } },
    wdose: { name: 'Unterdruckdosen mit der Handpumpe prüfen', min: 8, tool: 'vakuum', soll: 'Jede Dose hält den Unterdruck, und ihre Stange zieht die Klappe mit.', befund: (d) => d.dose || 'Beide halten, und ihre Stangen gehen mit.' },
    // Dosieröl
    wdosierohm: { name: 'Dosierölpumpe durchmessen', min: 6, tool: 'multi', spiel: 'dosierohm', soll: 'Vier Wicklungen mit je 30,6 bis 35,6 Ω. Der Stellungsschalter hat höchstens 400 Ω.', befund: (d) => `Wicklungen ${d.wicklung.map((x) => (x === Infinity ? 'unendlich' : zahl(x))).join(' / ')} Ω. Stellungsschalter ${d.schalter === Infinity ? 'unendlich' : `${d.schalter} Ω`}.` },
    wdosierlauf: { name: 'Dosierölpumpe ansteuern', min: 8, tool: 'obd2', soll: 'Sie fährt gleichmäßig auf und zu, ab Schritt 53 schaltet ihr Kontakt. Steht sie fest auf Schritt 7, ist das der Notlauf. Ob wirklich Öl kommt, weiß das Steuergerät nicht: Das misst niemand.', befund: (d) => d.schritt || 'Sie fährt auf und zu, bei Schritt 53 schaltet der Kontakt.' },
    wdosiertropf: { name: 'Hohlschrauben an der Dosierölpumpe lockern, Motor läuft', min: 10, muss: 'laufen', soll: 'An jeder der vier Leitungen quillt langsam Öl heraus.', befund: (d) => d.tropf || 'An allen vier quillt langsam Öl heraus.' },
    wduesenvak: { name: 'Öldüsen mit der Handpumpe prüfen', min: 12, tool: 'vakuum', need: ['wstirn.leitung'], altteil: 1, spiel: 'duesenvakuum', soll: 'In jeder sitzt ein Rückschlagventil. Von 0,67 bar Unterdruck darf sie in einer Minute höchstens 27 mbar verlieren.',
      befund: (d) => (d.oelduese.every((x) => x === Infinity) ? 'Durch keine der vier kommt etwas durch, auch nicht in die richtige Richtung.' : `Verlust in einer Minute: vorn ${d.oelduese[0]} und ${d.oelduese[1]} mbar, hinten ${d.oelduese[2]} und ${d.oelduese[3]} mbar.`) },
    wluft: { name: 'Luftschlauch der Öldüsen abziehen, Motor läuft', min: 5, muss: 'laufen', soll: 'Durch ihn bekommt jede Öldüse ein wenig Luft von außen. Zieht man ihn ab, zischt es leise, und am Finger spürt man einen Zug.', befund: (d) => d.luft || 'Es zischt leise, und am Finger zieht es.' },
    // Zerlegt
    wendspiel: { name: 'Längsspiel der Exzenterwelle messen', min: 12, tool: 'messuhr', spiel: 'laengsspiel', soll: '0,04 bis 0,09 mm, über 0,10 ist Schluss. Wie viel es wird, bestimmt der Distanzring vorn auf der Welle.', befund: (d) => `${maß(d.endspiel)} mm.` },
    wpumpmass: { name: 'Ölpumpe mit der Fühlerlehre ausmessen', min: 12, tool: 'lineal', need: ['wstirn.pumpe'], altteil: 1, soll: 'Zwischen den Spitzen der beiden Rotoren höchstens 0,15 mm, außen zum Gehäuse höchstens 0,30, seitlich höchstens 0,15.', befund: (d) => `Zwischen den Spitzen ${maß(d.spalt[0])}, außen ${maß(d.spalt[1])}, seitlich ${maß(d.spalt[2])} mm.` },
    wleisten: { name: 'Dichtleisten ausmessen', min: 12, tool: 'messuhr', need: ['laeufer.leisten'], altteil: 1, soll: 'Neu 5,3 mm hoch. Unter 4,3 mm drückt die Feder sie nicht mehr fest genug an die Laufbahn.', befund: (d) => `Höhe vorn ${zahl(d.leiste[0])} mm, hinten ${zahl(d.leiste[1])} mm.${d.bruch ? ` ${HIER[d.bruch - 1]} ist eine in Stücke gebrochen.` : ''}` },
    wnuten: { name: 'Seitenleisten mit dem Finger eindrücken', min: 8, need: ['wankel.laeufer1'], altteil: 1, soll: 'Jede federt von selbst wieder heraus.', befund: (d) => d.nuten || 'Alle zwölf federn zurück.' },
    wbahn: { name: 'Laufbahnen mit dem Fingernagel prüfen', min: 8, need: ['wankel.lauf1'], altteil: 1, soll: 'Überall glatter Chrom. Bleibt der Nagel in einer Riefe hängen, dichtet dort auch die beste neue Leiste nicht.', befund: (d) => (d.bahn.some(Boolean) ? d.bahn.map((t, i) => `${HIER[i]} ${t || 'glatt'}.`).join(' ') : 'Beide glatt.') },
    wplan: { name: 'Seitenteile mit dem Haarlineal prüfen', min: 15, tool: 'lineal', need: ['wankel.mitte'], altteil: 1, soll: 'Höchstens 0,04 mm verzogen. Wo die Seitenleisten laufen, höchstens 0,10 mm eingelaufen.', befund: (d) => `Höchstens ${maß(d.plan)} mm verzogen, ${maß(d.lauf)} mm eingelaufen.` },
    // Kühlwasser, Öl, Luftpumpe
    wpegel: { name: 'Stand im Ausgleichsbehälter ansehen', min: 2, soll: 'Kalt steht das Wasser zwischen LOW und FULL.', befund: (d) => d.stand },
    wgeber: { name: 'Kühlwasser absaugen und auffüllen, die Lampe beobachten', min: 10, soll: 'Fehlt ein halber Liter, geht die Lampe an. Ist er wieder drin, geht sie aus.', befund: (d) => d.geber || 'Halber Liter heraus: Lampe an. Wieder drin: Lampe aus.' },
    wecke: { name: 'In die Ecken der Stoßstange leuchten', min: 4, soll: 'Links und rechts sitzt je ein Ölkühler, gleich hinter den Öffnungen. Beide und ihre Leitungen sollen trocken sein.', befund: (d) => d.ecke || 'Beide Ölkühler und ihre Leitungen sind trocken.' },
    wluftpumpe: { name: 'Gleich nach dem Kaltstart vorn an der Luftpumpe horchen', min: 5, muss: 'laufen', soll: 'Sie bläst nach dem Kaltstart kurz Luft in den Auspuff, damit der Kat schnell heiß wird. Dabei surrt sie wie ein leiser Föhn, danach ist sie still.', befund: (d) => d.pumpe || 'Sie surrt leise, dann schaltet sie ab.' },
    // Innenraum
    wbock: { name: 'Kupplungspedal treten und darunter schauen', min: 4, soll: 'Der Halter bleibt stehen, nur das Pedal bewegt sich.', befund: (d) => d.bock || 'Der Halter steht still.' },
    wfluegel: { name: 'Hintere Tür oben und unten andrücken', min: 2, soll: 'Sie sitzt oben und unten satt am Rahmen. Eine Säule zwischen den Türen gibt es nicht, die hintere Tür ist die Säule.', befund: (d) => d.fluegel || 'Oben und unten sitzt sie satt.' },
    wzug: { name: 'Öffner ziehen und beide Schlösser beobachten', min: 4, soll: 'Der Öffner sitzt an der Türkante, man erreicht ihn nur bei offener vorderer Tür. Er zieht an zwei Seilen, und beide Schlösser gehen im selben Moment auf und schnappen wieder zu.', befund: (d) => d.zug || 'Beide gehen gleichzeitig auf und schnappen zurück.' },
  };
  Object.values(EIGENE).forEach((p) => { p.nur = wankel; if (p.befund) p.mess = p.mess || werte; }); Object.assign(PROBEN, EIGENE);
  /** Ergebnis vom Quertauschen: Der Fehlercode nennt nur den Läufer, nicht die Kerze */
  Wankel.getauscht = (p, v, vorher, jetzt) => {
    const f = FEHLER[v.fehler], n = f.aussetzer && f.aussetzer({ ...v, n: jetzt }), da = `${p.was} sind getauscht.`; if (Spiel.geloest(v)) return `${da} Kein Aussetzer mehr.`; if (!n) return `${da} Er läuft genau wie vorher.`;
    return vorher !== jetzt ? `${da} Der Aussetzer ist mitgewandert: Jetzt steht P030${n} im Speicher.` : `${da} Der Aussetzer bleibt, wo er war: P030${n}.`;
  };

  // ---------- Beschwerden ----------
  const auch = (id, ...proben) => KLAGEN[id].proben.push(...proben.filter((p) => !KLAGEN[id].proben.includes(p)));
  { const alt = KLAGEN.oeldruck.nur; KLAGEN.oeldruck.nur = (c) => wankel(c) || alt(c); }
  auch('startetnicht', 'gasvoll', 'wkerzen', 'wdreh', 'wzucken', 'wkomp', 'oszinw'); auch('geht_aus', 'wdreh', 'wkerzen', 'blitzkabel');
  auch('ruckelt', 'blitzkabel', 'ltausch', 'ttausch', 'wkerzen', 'wkabelweg', 'wlernwert', 'wstill', 'wzucken', 'wkomp', 'wpuffen', 'wendo', 'wleisten', 'wnuten', 'wbahn', 'spritdruck'); auch('mager', 'wkerzen', 'wzucken', 'spruehen');
  auch('schwach', 'blitzkabel', 'wkerzen', 'wkabelweg', 'wklappen', 'wdose', 'wdosierohm', 'wdosierlauf', 'wzucken', 'wkomp'); auch('kat', 'blitzkabel', 'wkerzen', 'gegendruck');
  auch('oelfresser', 'obd', 'wecke', 'wzucken', 'wkomp', 'wkerzen', 'wdosierlauf', 'wdosierohm', 'wduesenvak', 'wluft', 'wstill'); auch('oelleck', 'wecke'); auch('oeldruck', 'wpumpmass', 'tropfen');
  auch('wasserweg', 'wpegel', 'rauchblick', 'wkerzen', 'wzucken', 'wkomp', 'wendo', 'wplan', 'handdreh'); auch('klopft', 'wstill', 'wendspiel'); auch('motorfest', 'wendo', 'wkerzen', 'wbahn', 'wleisten');
  auch('kupplung', 'wbock'); auch('pfeift', 'wluftpumpe', 'kaltstart'); auch('laut', 'wluftpumpe'); auch('tuerzu', 'wfluegel', 'wzug'); auch('oelfalsch', 'wpegel');

  Object.assign(KLAGEN, {
    warmstart: { lvl: 3, kurz: 'Springt warm nicht an', nur: wankel, sagt: ['In der Früh springt er sofort an. An der Tankstelle steh ich dann eine Stunde, bis er wieder will.', 'Warm orgelt er ewig. Kalt ist nie etwas.'],
      proben: ['kaltstart', 'wdreh', 'startspannung', 'kl50', 'motormasse', 'wzucken', 'wkomp', 'wpuffen', 'gasvoll', 'wkerzen', 'spritdruck', 'oszinw', 'wendo', 'obd', 'wleisten', 'wbahn', 'wplan'], offen: 'Er läuft. Aber warm abstellen trauen sich die Leute noch immer nicht.',
      buch: 'Kaltes Öl ist dick und dichtet die Fugen am Läufer ab. Ist es heiß und dünn, bleiben nur die Leisten. Darum merkt man müde Leisten zuerst beim warmen Start. Aber Druck entsteht nur, wenn der Läufer schnell genug vorbeikommt, bevor er wieder entweicht: Dreht der Anlasser zu langsam, fehlt der Druck genauso, obwohl der Motor gesund ist. Messwerte gelten darum nur zusammen mit der Drehzahl. Und dann gibt es noch das Benzin: Tropft nach dem Abstellen ein Einspritzventil nach, ist der Motor beim nächsten Versuch abgesoffen.' },
    oelsatt: { lvl: 4, kurz: 'Braucht kein Öl mehr', nur: wankel, sagt: ['Ein Wankel braucht Öl, heißt es immer. Meiner braucht seit drei Monaten keinen Tropfen. Das ist doch gut, oder?', 'Früher hab ich bei jedem zweiten Tanken nachgefüllt. Jetzt steht der Messstab immer ganz oben.'],
      proben: ['oelverbrauch', 'oelstand', 'tropfen', 'obd', 'wdosierlauf', 'wdosierohm', 'wdosiertropf', 'wduesenvak', 'spritdruck', 'dueseohr', 'wkerzen', 'wendo', 'wzucken', 'wkomp', 'uv'], offen: 'Er fährt. Nachgefüllt hat noch immer niemand etwas.',
      buch: 'An den Dichtleisten kommt kein Öl aus der Wanne vorbei. Eine kleine Pumpe am Stirndeckel misst darum für jeden Läufer ein wenig Öl ab und drückt es durch dünne Leitungen zu Düsen im Gehäuse. Dort schmiert es die Leisten und verbrennt. Sinkt der Ölstand nicht mehr, kommt es dort nicht mehr an, und die Leisten reiben trocken. Ein Fehlercode ist dafür nicht nötig: Das Steuergerät sieht nur, ob sich die Pumpe bewegt, nicht ob Öl fließt. Der Stand kann aber auch gleich bleiben, weil etwas anderes dazukommt. Benzin im Öl riecht man.' },
    wasserlampe: { lvl: 2, kurz: 'Kühlmittel-Lampe leuchtet', nur: wankel, sagt: ['Im Tacho leuchtet das Zeichen fürs Kühlwasser. Heiß wird er aber nicht.', 'Die Lampe fürs Kühlwasser geht nicht mehr aus. Muss ich mich fürchten?'],
      proben: ['wpegel', 'wgeber', 'abdruecken', 'deckeltest', 'uv', 'schlaeuche', 'co2', 'frostschutz', 'teppich', 'wzucken', 'wkomp', 'probefahrt'], offen: 'Er fährt, und die Lampe leuchtet noch immer.',
      buch: 'Die Lampe sagt, dass im Ausgleichsbehälter zu wenig Wasser ist. Zuerst schaut man also hinein. Fehlt wirklich etwas, ist es irgendwo geblieben: Bei Druck von außen zeigt sich das Leck. Ist genug da, irrt der Geber. Beim RX-8 ist er fest im Behälter eingebaut, man bekommt ihn nur gemeinsam mit ihm. Warnlampen für Wasser soll man trotzdem nie wegdrücken: Ein Wankel verzeiht kein einziges Mal Heißlaufen, denn dabei verziehen sich die Gehäuse, und die Dichtringe dazwischen verbrennen.' },
  });
})();
