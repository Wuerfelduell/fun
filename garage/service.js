/* Service: Ölwechsel, Inspektion und das Serviceheft.
   PLAN sagt je Auto, was nach wie vielen Kilometern oder Jahren fällig ist. Heft.lage(j) macht daraus die Einträge für einen Auftrag:
   Was in FEHLER.x.faellig steht, ist überfällig, alles andere hat noch Zeit. Der Spieler liest das Heft selbst, das Spiel urteilt nicht. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf } = Zeichne, O = '#23282b', E = Elektrik, K = Kabine;
  const zahlen = (n) => Math.round(n).toLocaleString('de-DE');

  // ---------- Serviceheft ----------
  const POSTEN = { oel: ['Motoröl und Filter', 'oel.filter'], kfilter: ['Kraftstofffilter', 'oel.kfilter'], luft: ['Luftfilter', 'motor.luftfilter'], pollen: ['Pollenfilter', 'luft.pollen'], kerzen: ['Zündkerzen', 'motor.kerze1'], bremsfl: ['Bremsflüssigkeit', 'c:hydr.behaelter'], kuehlm: ['Kühlmittel', 'f:kuehl'], zahn: ['Zahnriemen', 'zahn.zriemen'] };
  /* Tausend Kilometer / Jahre, 0 = keine Grenze. Gerundete Richtwerte aus öffentlich zugänglichen Wartungsplänen. */
  const PLAN = {
    golf2: 'oel 15/1, kerzen 30/2, luft 30/2, bremsfl 0/2, kuehlm 0/3, zahn 120/8', golf7: 'oel 30/2, pollen 60/2, kerzen 60/4, luft 90/6, bremsfl 0/2, zahn 240/0', corsa: 'oel 30/1, pollen 30/1, kerzen 60/4, luft 60/4, bremsfl 0/2, kuehlm 0/5',
    fiat500: 'oel 30/2, pollen 15/1, kerzen 30/0, luft 30/0, bremsfl 0/2, zahn 120/5', twingo: 'oel 15/1, kerzen 60/4, luft 60/4, bremsfl 0/2, kuehlm 0/4, zahn 120/5', focus: 'oel 20/1, pollen 20/1, kerzen 60/3, luft 60/3, bremsfl 0/2, zahn 240/10',
    a4: 'oel 30/2, pollen 30/1, kerzen 90/6, luft 90/6, bremsfl 0/2', e90: 'oel 25/2, pollen 30/1, kfilter 60/0, luft 60/0, bremsfl 0/2', w204: 'oel 25/1, pollen 25/1, kerzen 75/4, luft 75/4, bremsfl 0/2', octavia: 'oel 30/2, pollen 60/2, kfilter 90/0, luft 90/6, bremsfl 0/2, zahn 210/0',
    v70: 'oel 20/1, pollen 20/1, kerzen 60/0, luft 60/0, bremsfl 0/2, zahn 160/8', mini: 'oel 30/2, pollen 30/1, kerzen 60/0, luft 60/0, bremsfl 0/2', mx5: 'oel 10/1, kerzen 40/0, luft 40/0, bremsfl 0/2, kuehlm 0/2, zahn 90/5', p911: 'oel 30/2, pollen 30/2, kerzen 60/4, luft 60/4, bremsfl 0/2',
    prius: 'oel 15/1, pollen 30/2, kerzen 90/6, luft 45/3, bremsfl 0/2, kuehlm 150/10', ptcruiser: 'oel 12/1, pollen 24/2, kerzen 48/0, luft 48/0, bremsfl 0/2, kuehlm 0/5, zahn 160/8', c300: 'oel 10/1, kerzen 48/2, luft 48/2, bremsfl 0/2, kuehlm 160/5', voyager: 'oel 12/1, kerzen 160/0, luft 48/0, bremsfl 0/2, kuehlm 160/5',
    mustang: 'oel 12/1, kerzen 160/0, luft 48/0, bremsfl 0/2, kuehlm 160/5', wrangler: 'oel 12/1, kerzen 48/0, luft 48/0, bremsfl 0/2, kuehlm 0/5', t4: 'oel 15/1, kfilter 30/2, luft 60/0, bremsfl 0/2, zahn 120/0', model3: 'pollen 0/2, bremsfl 0/4',
  };
  const plan = (c) => PLAN[c.id].split(', ').map((s) => { const [id, w] = s.split(' '), [k, a] = w.split('/').map(Number); return { id, name: POSTEN[id][0], tkm: k, jahre: a, alle: [k && `${zahlen(k * 1000)} km`, a && `${a} Jahr${a > 1 ? 'e' : ''}`].filter(Boolean).join(' oder ') }; });
  const hat = (c, id) => plan(c).some((p) => p.id === id), JETZT = 2026 * 12 + 11; // Dezember 2026, gezählt in Monaten
  const monat = (m) => `${String(m % 12 + 1).padStart(2, '0')}/${Math.floor(m / 12)}`;
  /** Was steht im Heft? Wer das Auto bringt, fährt immer gleich viel, daraus folgt, was zuerst kommt: Kilometer oder Jahre.
      j.frueher sind Arbeiten vom letzten Besuch, wenn der Kunde wiederkommt. */
  function lage(j) {
    const c = CARS[j.car], F = Spiel.probleme(j).map((v) => FEHLER[v.fehler]), alter = Math.max(1, 2026 - j.jahr + .5), jahr = Math.max(3000, j.km / alter), alt = j.frueher || [], dran = j.gratis && j.fehler === 'oelwechsel' ? [] : F.flatMap((f) => f.faellig || []);
    return plan(c).map((p) => {
      const r = Spiel.hash(`${j.id}|heft|${p.id}`)(), frist = Math.min(p.tkm ? p.tkm * 1000 / jahr : 99, p.jahre || 99);
      let her = frist * (dran.includes(p.id) ? 1.15 + r * .5 : .15 + r * .55); // Jahre seit dem letzten Mal
      if (F.some((f) => f.gelogen === p.id)) her = .33; if (j.gratis && j.fehler === 'oelwechsel' && p.id === 'oel') her = .02;
      const schon = j.done.includes(POSTEN[p.id][1]), neu = schon && !alt.includes(POSTEN[p.id][1]), nie = !schon && her >= alter - .1; if (schon) her = neu ? 0 : .02;
      const km = Math.max(0, Math.round((j.km - her * jahr) / 100) * 100);
      return { ...p, nie, her, km, wann: monat(JETZT - Math.round(her * 12)), text: nie ? 'noch nie' : neu ? 'heute' : `${monat(JETZT - Math.round(her * 12))}, bei ${zahlen(km)}`, ueber: nie ? alter > frist : her > frist };
    });
  }
  /** Baujahr und Kilometer so wählen, dass überfällig sein kann, was der Fehler verlangt */
  function passend(c, f, jahr, km) {
    const l = plan(c).filter((p) => (f.faellig || []).includes(p.id)); l.forEach((p) => { if (p.jahre) jahr = Math.min(jahr, 2026 - Math.ceil(p.jahre * 1.3)); }); jahr = Math.max(c.jahr[0], jahr);
    l.forEach((p) => { if (p.tkm && (!p.jahre || 2026 - jahr < p.jahre * 1.2)) km = Math.max(km, p.tkm * 1180 + km % 9973); }); return [jahr, km];
  }
  /** Was heute schon erneuert wurde, misst sich auch neu, selbst wenn der eigentliche Fehler noch drin ist */
  const FRISCH = {
    oelstand: (j) => j.fuell.oel && ({ viel: 'Weit über Max, aber hell und klar.', wenig: 'Unter Min, aber hell und klar.' }[j.fuell.oel.fehl] || 'Genau auf Max, hell und klar.'),
    tropfen: (j) => j.fuell.oel && 'Goldgelb und fast durchsichtig. So sieht frisches Öl aus.',
    frostschutz: (j) => j.fuell.kuehl && ({ duenn: 'Nur −14 °C.', dick: 'Nur −30 °C, es ist zu viel Konzentrat drin.' }[j.fuell.kuehl.fehl] || '−31 °C, klar und bunt.'),
    bremsfluessig: (j) => j.done.includes('c:hydr.behaelter') && '0,3 % Wasser, siedet erst bei rund 250 °C.',
  };
  const frisch = (pid, j) => (FRISCH[pid] && FRISCH[pid](j)) || '';
  /** Autos mit einer Anzeige, die den nächsten Service zählt */
  const anzeige = (c) => /golf7|corsa|fiat500|focus|a4|e90|w204|octavia|mini|p911|v70|c300|prius/.test(c.id), dpf = (c) => /e90|octavia/.test(c.id);

  // ---------- Prüfungen ----------
  const mitOel = (c) => c.sprit !== 'E';
  Object.assign(PROBEN, {
    heft: { name: 'Serviceheft lesen', min: 5, spiel: 'heft', soll: 'Zu jedem Posten stehen zwei Grenzen, Kilometer und Jahre. Was zuerst erreicht ist, zählt.', ok: 'Alles eingetragen.' },
    sreset: { name: 'Serviceanzeige zurückstellen', min: 3, spiel: 'sreset', nur: anzeige, soll: 'Kommt ganz zum Schluss. Ab jetzt zählt sie neu bis zum nächsten Termin.', ok: 'Zurückgestellt.' },
    deckelblick: { name: 'Unter den Öldeckel schauen', min: 2, nur: mitOel, soll: 'Ein dunkler Ölfilm. Gelber Schleim ist Öl mit Wasser. Die Frage ist, woher das Wasser kommt.', ok: 'Dunkler Ölfilm, kein Schleim.' },
    tropfen: { name: 'Öltropfen auf Filterpapier', min: 6, nur: mitOel, spiel: 'tropfen', soll: 'Gleichmäßig grau mit weichem Rand ist gut. Scharfer schwarzer Kern: Das Öl trägt den Ruß nicht mehr. Breiter gelblicher Rand: Kraftstoff. Gezackter Rand: Wasser.', ok: 'Gleichmäßig grau mit weichem Rand.' },
    spaene: { name: 'Ölfilter aufschneiden, Magnet daran', min: 10, nur: mitOel, need: ['oel.filter'], altteil: 1, soll: 'Ein paar feine graue Flocken sind normaler Abrieb. Was am Magneten hängt, ist Stahl. Kupferfarbener Glitzer, der nicht hängen bleibt, kommt aus Lagern.', ok: 'Ruß und ein paar feine graue Flocken.' },
    frostschutz: { name: 'Frostschutz vom Kühlwasser messen', min: 4, tool: 'refrakto', soll: 'Mindestens −25 °C, in den Bergen besser −30 °C.', ok: '−31 °C, klar und bunt.' },
    russwert: { name: 'Partikelfilter mit dem Tester auslesen', min: 6, tool: 'obd2', nur: dpf, soll: 'Unter 40 % Ruß, und die letzte Reinigung liegt höchstens tausend Kilometer zurück.', ok: '22 % Ruß, letzte Reinigung vor 340 km.' },
  });
  PROBEN.oelstand.nur = mitOel;

  // ---------- Beschwerden ----------
  Object.assign(KLAGEN.service, { heft: 1, offen: 'Er fährt gut. Nur der Service ist noch nicht gemacht.', proben: ['heft', 'oelstand', 'tropfen', 'spaene', 'sreset', 'obd'],
    buch: 'Öl altert nach Kilometern und nach Jahren. Es sammelt Ruß, Wasser und Kraftstoff, und seine Zusätze verbrauchen sich. Welche Norm hineingehört, steht im Fahrzeugschein, die Zahl auf der Dose allein genügt nicht. Beim Service lohnt sich ein Blick auf alles, was ohnehin offen ist: Schraube, Filter, Späne. Und ins Heft, denn mancher Kunde fragt nur nach dem, was er kennt.' });
  Object.assign(KLAGEN, {
    inspektion: { lvl: 2, kurz: 'Inspektion fällig', nur: () => 1, heft: 1, offen: 'Er fährt gut. Nur steht im Serviceheft noch etwas offen.', tipp: 'Leg Kilometerstand und Datum neben das Heft. Was eines von beiden überschritten hat, ist dran, alles andere nicht.',
      sagt: ['Einmal Service nach Heft, bitte. Und nichts, was nicht nötig ist!', 'Der letzte Stempel ist eine Weile her. Machen Sie, was fällig ist.', 'Ich will nach Kroatien. Schauen Sie ins Heft und machen Sie ihn reisefertig.'], proben: ['heft', 'oelstand', 'bremsfluessig', 'frostschutz', 'luftstrom', 'sreset'],
      buch: 'Im Serviceheft hat jeder Posten zwei Grenzen, Kilometer und Jahre, und die erste zählt. Wer wenig fährt, landet bei den Jahren, wer viel fährt, bei den Kilometern. Bremsflüssigkeit kennt nur Jahre, Zündkerzen meist nur Kilometer. Was noch Zeit hat, bleibt drin. Ein Stempel ist aber nur eine Behauptung: Was du leicht ansehen kannst, schau an.' },
    oelfalsch: { lvl: 3, kurz: 'Öl sieht komisch aus', nur: mitOel, sagt: ['Mit meinem Öl stimmt was nicht. Schauen Sie sich das einmal an!', 'Mein Nachbar hat unter die Haube geschaut und nur den Kopf geschüttelt.'], proben: ['oelstand', 'deckelblick', 'tropfen', 'co2', 'abdruecken', 'russwert', 'probefahrt'],
      buch: 'Öl verrät, was im Motor passiert. Zu viel davon, obwohl niemand nachgefüllt hat, heißt Kraftstoff im Öl. Schleim heißt Wasser. Schwimmt Öl im Kühlwasser, gibt es zwei Wege: die Kopfdichtung und den Ölkühler. Bei der Dichtung kommt fast immer Abgas mit, und das zeigt der CO₂-Test.' },
  });

  // ---------- Fehler ----------
  const KZ = [1, 2, 3, 4].map((i) => `motor.kerze${i}`), VIER = (c) => c.zyl === 4 && /B|H/.test(c.sprit), schwarz = 'An der Min-Marke, schwarz.', filter = 'Schwarz und voll Schlamm.', leckt = (c) => KLAGEN.oelleck.nur(c);
  Object.assign(FEHLER.oelwechsel, { key: 'heft', faellig: ['oel'], fleck: 'alt' }); Object.assign(FEHLER.oelwechsel.b, { tropfen: 'Scharfer schwarzer Kern, kaum ein Rand.' });
  Object.assign(FEHLER, {
    gewindetot: { c: 'service', lvl: 2, std: 1.3, key: 'oelstand', faellig: ['oel'], fleck: 'alt', name: 'Gewinde in der Ölwanne ausgerissen', sagt: ['Bitte Öl wechseln. Letztes Mal war ich bei so einer Schnellwerkstatt, da haben sie zu zweit an der Schraube gezogen.', 'Ölservice, bitte. Unten ist es immer ein bisschen feucht.'],
      b: { oelstand: schwarz, tropfen: 'Scharfer schwarzer Kern, kaum ein Rand.' }, beim: { 'oel.ablass': 'Sie geht schwer bis zum letzten Gang, und an ihr hängen helle Späne.' }, dreht: { 'oel.ablass': ['c:oel.gewinde', 'oel.wanne'] }, t: { 'oel.ablass': 'Aus Stahl und heil. Zwischen ihren Gängen klemmen Späne aus Aluminium.', 'oel.gewinde': 'Die halben Gänge sind herausgerissen. Hier hält keine Schraube mehr.', 'oel.filter': filter }, fix: [['oel.filter', 'c:oel.gewinde'], ['oel.filter', 'oel.wanne']], half: ['oel.filter'], halfText: 'Um den Block hat sie gehalten. Nach 300 Kilometern lag die Ablassschraube auf der Straße und das Öl daneben. Zum Glück hab ich sofort abgestellt!',
      warum: 'Die Schraube ist aus Stahl, die Wanne aus Aluminium. Zieht jemand zu fest an, reißt das weichere Gewinde aus, und die Späne hängen an der Schraube. Man spürt es beim Lösen und spätestens beim Festziehen, wenn sie durchdreht. Ein Gewindeeinsatz aus Stahl hält danach besser als das Original. Eine neue Wanne geht auch, kostet nur mehr.' },
    oelspaene: { c: 'service', lvl: 4, std: 4.5, key: 'spaene', faellig: ['oel'], fleck: 'metall', sagt: ['Ölservice, bitte. Beim Kaltstart klopft er ein bisschen, aber das macht er schon länger.', 'Nur Öl. Und falls Sie ein Klopfen hören: Das ist das Radio.'],
      b: { oelstand: 'An der Min-Marke, schwarz. In der Sonne schimmert es wie Goldstaub.', tropfen: 'Scharfer schwarzer Kern, und im Fleck glitzert es.', spaene: 'Zwischen den Falten sitzt kupferfarbener Glitzer. Der Magnet zieht nichts davon an.' }, t: { 'oel.filter': 'Schwarz, und in den Falten glitzert es.', 'oel.wanne': 'Am Boden liegt ein feiner Schimmer wie Goldstaub.', 'oel.lager': 'Zwei Schalen sind bis auf die kupferfarbene Schicht abgenutzt. Die Welle ist noch glatt.' }, fix: [['oel.lager', 'oel.filter']], half: ['oel.filter'], wieder: 1, halfText: 'Frisches Öl, und er klopft leiser. Zwei Wochen später klopft er lauter als vorher, und im Öl glitzert es wieder.',
      warum: 'Eisen wäre am Magneten hängen geblieben, Kupfer nicht. Kupferfarbener Glitzer kommt fast immer aus Lagerschalen: Oben tragen sie eine weiche graue Schicht, darunter liegt Bronze. Ist die weiche Schicht durch, frisst das Lager bald, und dann ist die Kurbelwelle hin. Wer in den Filter schaut, rettet den Motor für den Preis von ein paar Schalen.' },
    insp_zahn: { c: 'service', lvl: 3, std: 4.8, key: 'heft', nur: (c) => /golf2|fiat500|twingo|v70|mx5|ptcruiser|t4/.test(c.id), faellig: ['oel', 'zahn'], fleck: 'alt', name: 'Zahnriemen überfällig', tipp: 'Im Heft steht mehr als nur das Öl. Lies jede Zeile.', sagt: ['Nur Ölwechsel, bitte! Der läuft ja wie ein Uhrwerk.', 'Einmal Öl, sonst nichts. Für mehr hab ich heuer kein Geld.'],
      b: { oelstand: schwarz, tropfen: 'Scharfer schwarzer Kern, kaum ein Rand.' }, t: { 'oel.filter': filter, 'zahn.zriemen': 'Am Rücken feine Risse, an einer Kante franst er aus.', 'zahn.wapu': 'Am Entlastungsloch ist eine Kruste, sie schwitzt.', 'zahn.zspanner': 'Heult, wenn man ihn dreht.' }, fix: [['oel.filter', 'zahn.zriemen', 'zahn.zspanner', 'zahn.wapu']], half: ['oel.filter'], halfText: 'Er läuft wie ein Uhrwerk. Drei Wochen später ist beim Ausrollen vor der Garage der Zahnriemen gerissen.',
      warum: 'Der Kunde wollte nur Öl, aber im Heft war der Zahnriemen seit Jahren überfällig. Er kündigt sich nicht an: Er läuft, bis er reißt, und dann schlagen Ventile auf Kolben. Spannrolle und Wasserpumpe laufen im selben Trieb und kommen gleich mit, sonst zahlt man die ganze Arbeit zweimal. Eine gute Werkstatt sagt so etwas, auch wenn niemand fragt.' },

    doppeldicht: { c: 'oelleck', lvl: 2, std: .6, key: 'uv', nur: (c) => leckt(c) && !!teil('oel.flansch').wenn(c), name: 'Alter Filterring am Flansch vergessen', sagt: ['Vor zwei Wochen war Ölservice, und seither tropft es.', 'Seit dem letzten Ölwechsel sieht meine Einfahrt aus wie eine Tankstelle.'],
      b: { oelstand: 'Ein halber Liter fehlt, das Öl ist frisch und hell.', uv: 'Es leuchtet rund um den Ölfilter und läuft von dort nach hinten. Weiter oben ist alles trocken.' }, t: { 'oel.filter': 'Fast neu. Seine Dichtung ist auf einer Seite wellig gedrückt.', 'oel.flansch': 'Hier klebt der Gummiring vom vorigen Filter.', 'oel.ablass': 'Dicht, mit neuem Kupferring.', 'oel.wanne': 'Dicht, nur von oben nass.' }, fix: [['c:oel.flansch', 'oel.filter'], ['c:oel.flansch']], half: ['oel.filter'], halfText: 'Neuer Filter, nichts tropft. Zwei Tage später ist der Fleck wieder da.',
      warum: 'Jeder Filter bringt seinen eigenen Gummiring mit. Beim letzten Wechsel blieb der alte am Motor kleben, und zwei Ringe übereinander drückt es irgendwann zur Seite. Darum schaut man nach dem Abschrauben immer, ob der Ring am alten Filter hängt. Im schlimmsten Fall pumpt der Motor in einer Minute sein ganzes Öl hinaus.' },
    ablasstropf: { c: 'oelleck', lvl: 1, std: .4, key: 'uv', nur: leckt, name: 'Alter Dichtring an der Ablassschraube', sagt: ['Seit dem letzten Service liegt jeden Morgen ein Tropfen in der Einfahrt. Nur einer, aber jeden Tag.'],
      b: { oelstand: 'Fast voll, das Öl ist frisch und hell.', uv: 'Nur die Ablassschraube leuchtet. An ihr hängt ein Tropfen.' }, t: { 'oel.ablass': 'Der Kupferring ist platt und hart. Der war schon ein paarmal drin.', 'oel.filter': 'Fast neu und trocken.', 'oel.wanne': 'Dicht.' }, fix: [['c:oel.ablass'], ['oel.ablass']],
      warum: 'Ein Kupferring dichtet, weil er sich beim ersten Festziehen in jede kleine Riefe drückt. Dabei wird das Kupfer hart, und beim zweiten Mal gibt es nicht mehr nach. Fester anziehen hilft nicht, das reißt nur das Gewinde aus. Ein neuer Ring kostet ein paar Cent.' },
    filterfalsch: { c: 'rasselt', lvl: 3, std: .7, key: 'oeldruck', nur: (c) => c.id === 'a4', name: 'Ölfilter ohne Rücklaufventil', sagt: ['Seit dem letzten Ölwechsel rasselt er bei jedem Start. Den Filter hab ich günstig im Internet gefunden.'],
      b: { kaltstart: 'Drei Sekunden Rasseln, dann Ruhe.', oelstand: 'Knapp unter Max, frisch und hell.', oeldruck: 'Beim Starten drei Sekunden lang nichts. Dann 1,6 bar im Leerlauf und 3,4 bar bei 2000 U/min.', phase: '0,3° Abweichung.', riemenab: 'Rasselt genauso.' }, t: { 'oel.filter': 'Ein Billigfilter. Das Rücklaufventil aus Gummi fehlt.', 'kette.kette': 'Länge in Ordnung.', 'kette.spanner': 'Fährt sauber aus, sobald er Druck bekommt.' }, fix: [['oel.filter']], half: ['kette.spanner'], halfText: 'Neuer Spanner, und nach einer Nacht rasselt er wieder genauso.',
      warum: 'Der Kettenspanner lebt vom Öldruck. Im Filter hält ein kleines Gummiventil das Öl oben, wenn der Motor steht. Fehlt es, läuft der Filter leer, und beim Start vergehen Sekunden, bis wieder Druck da ist. So lange schlackert die Kette. Das Manometer hat es gezeigt: gute Werte, nur zu spät.' },

    dieselimoel: { c: 'oelfalsch', std: 1.6, key: 'russwert', nur: dpf, fleck: 'sprit', name: 'Diesel im Öl, Partikelfilter nie freigebrannt', sagt: ['Mein Öl wird mehr statt weniger! Und ich hab sicher nichts nachgefüllt.', 'Am Messstab riecht es nach Tankstelle.'],
      b: { oelstand: 'Zwei Zentimeter über Max, dünn, riecht nach Diesel. Der Kunde fährt jeden Tag drei Kilometer zur Arbeit.', tropfen: 'Um den dunklen Kern liegt ein breiter, gelblicher Rand.', russwert: '78 % Ruß. Die letzten sechs Reinigungen wurden abgebrochen.', probefahrt: 'Der Lüfter läuft nach dem Abstellen weiter, und es riecht heiß.' }, t: { 'oel.filter': 'Was heraustropft, ist dünn wie Wasser.', 'abgas.kat': 'Außen heil, innen schwarz bis zum Rand.' }, fix: [['oel.filter', 'c:abgas.kat']], half: ['oel.filter'], wieder: 1, halfText: 'Frisches Öl, und der Stand passt. Nach drei Wochen Kurzstrecke steht es wieder über Max.',
      warum: 'Alle paar hundert Kilometer brennt sich der Partikelfilter frei. Dafür spritzt der Motor zusätzlich Diesel ein, damit der Filter 600 °C erreicht. Das dauert eine Viertelstunde. Wer nach drei Kilometern abstellt, bricht jedes Mal ab, und ein Teil vom Diesel rinnt an der Zylinderwand ins Öl. Öl allein hilft nur kurz. Der Filter muss einmal ganz frei werden, am besten vor dem Ölwechsel, denn dabei kommt noch einmal Diesel dazu. Und danach braucht das Auto ab und zu eine lange Fahrt.' },
    kondens: { c: 'oelfalsch', std: .8, key: 'co2', nur: (c) => /B|H/.test(c.sprit), fleck: 'alt', name: 'Kondenswasser von Kurzstrecken', sagt: ['Unter dem Öldeckel ist gelber Schleim! Mein Nachbar sagt, die Zylinderkopfdichtung ist hin.', 'Schauen Sie unter den Deckel. Wie Mayonnaise! Muss ich jetzt den Motor tauschen?'],
      b: { oelstand: 'Am Messstab dunkel und klar, kein Schleim.', deckelblick: 'Gelber, cremiger Schleim, aber nur im Deckel selbst.', tropfen: 'Scharfer schwarzer Kern, der Rand ist glatt.', probefahrt: 'Läuft ruhig, hinten kommt kein weißer Dampf. Der Kunde fährt damit jeden Tag nur zum Bäcker und zurück.' }, t: { 'kopf.deckel': 'Schleim nur ganz oben, wo es am kältesten ist.', 'kopf.dichtung': 'Unversehrt.', 'oel.filter': filter }, fix: [['oel.filter']],
      warum: 'Schleim ist Öl mit Wasser, aber woher kommt das Wasser? Bei der Verbrennung entsteht immer welches, und in einem kalten Motor schlägt es sich nieder. Wird er nie richtig heiß, verdampft es nicht mehr und sammelt sich am kältesten Fleck, dem Deckel. Eine kaputte Kopfdichtung sähe anders aus: Schleim auch am Messstab, Druckverlust im Kühlsystem, und die blaue Prüfflüssigkeit wird gelb.' },
    oelkuehler: { c: 'oelfalsch', std: 2, key: 'co2', nur: (c) => teil('oel.waerme').wenn(c), sagt: ['Im Kühlwasser schwimmt eine braune Soße. Die Werkstatt im Ort will den ganzen Motor zerlegen.', 'Im Ausgleichsbehälter sieht es aus wie Kakao. Das gehört da nicht hinein, oder?'],
      b: { oelstand: 'Ein halber Liter fehlt. Das Öl selbst ist sauber.', co2: 'Bleibt blau. Im Behälter schwimmt eine braune, fettige Schicht.', abdruecken: '1,4 bar, hält.' }, t: { 'oel.waerme': 'Innen ist eine Wand durchgefressen. Bläst man auf der Ölseite hinein, kommt es auf der Wasserseite heraus.', 'kopf.dichtung': 'Unversehrt.', 'kuehl.deckel': 'Innen klebt brauner Schmier.', 'oel.filter': 'Dunkel, sonst normal.' }, fix: [['oel.waerme']], half: ['kopf.dichtung'], halfText: 'Neue Kopfdichtung, eine Woche lang klares Wasser. Dann schwimmt wieder Öl oben.',
      warum: 'Zwei Wege führen vom Öl ins Kühlwasser: die Kopfdichtung und der Ölkühler. Wäre es die Dichtung, käme fast immer auch Abgas mit, und die blaue Flüssigkeit würde gelb. Im Ölkühler trennt die beiden nur ein dünnes Blech. Läuft der Motor, hat das Öl mehr Druck, darum wandert es ins Wasser und nicht umgekehrt. Das Kühlsystem gehört danach gespült, sonst quellen die Schläuche.' },
    zuvieloel: { c: 'oelfalsch', lvl: 2, std: .4, key: 'oelstand', fleck: 'gut', name: 'Zu viel Öl eingefüllt', sagt: ['Ich hab zwei Liter nachgeleert, sicher ist sicher. Seither raucht er.', 'Die Öllampe hat kurz geleuchtet, da hab ich gleich die ganze Dose genommen.'],
      b: { oelstand: 'Vier Zentimeter über Max, hell und voller Bläschen.', deckelblick: 'Heller Schaum.', probefahrt: 'Zieht träge, und hinten kommt bläulicher Rauch.' }, t: { 'oel.ablass': 'Sauber und dicht.', 'oel.wanne': 'Sauber.' }, fix: [['f:oel']],
      warum: 'Steht das Öl zu hoch, schlägt die Kurbelwelle hinein und rührt es zu Schaum. Schaum schmiert schlecht, und über die Entlüftung kommt Öl in den Ansaugtrakt und verbrennt, daher der blaue Rauch. Zwischen Min und Max liegt meist nur ein Liter. Nachfüllen heißt: ein halber Liter, warten, nachmessen.' },

    insp_klein: { c: 'inspektion', std: .9, key: 'heft', nur: (c) => mitOel(c) && K.pollen(c), faellig: ['oel', 'pollen'], name: 'Öl und Pollenfilter', b: { oelstand: schwarz, luftstrom: K.durchFilter('Etwas schwach, riecht staubig.') }, t: { 'oel.filter': filter, 'luft.pollen': 'Grau, voller Pollen und Blätter.' }, fix: [['oel.filter', 'luft.pollen']], half: ['oel.filter'], halfText: 'Er läuft ruhig mit frischem Öl. Daheim hab ich ins Heft geschaut: Der Pollenfilter war auch fällig, und den hat keiner angerührt.',
      warum: 'Zu jedem Posten nennt das Heft Kilometer und Jahre, und was zuerst erreicht ist, zählt. Öl altert auch im Stehen, weil sich Wasser und Säure darin sammeln. Der Pollenfilter hält Staub und Laub ab, bis er selbst zu ist. Alles andere hatte noch Zeit, und was nicht fällig ist, zahlt niemand gern.' },
    insp_kerzen: { c: 'inspektion', std: 1.7, key: 'heft', nur: VIER, faellig: ['oel', 'kerzen', 'luft'], name: 'Öl, Zündkerzen und Luftfilter', b: { oelstand: schwarz }, t: { 'oel.filter': filter, 'motor.luftfilter': 'Grau, in den Falten liegen Fliegen und Sand.', ...Object.fromEntries(KZ.map((k) => [k, 'Hellbraun, also gesund. Aber der Spalt ist fast doppelt so groß wie neu.'])) }, fix: [['oel.filter', ...KZ, 'motor.luftfilter']], half: ['oel.filter'], halfText: 'Er läuft ruhig mit frischem Öl. Beim ersten Frost hat er geruckelt, und im Heft stehen die Zündkerzen als überfällig.',
      warum: 'Bei jedem Funken verdampft ein winziges Stück Elektrode. Der Spalt wächst, und die Zündspule braucht immer mehr Spannung, bis sie selbst aufgibt. Kerzen wechselt man, bevor es ruckelt. Der Luftfilter hält Sand vom Motor fern. Ist er zu, kostet das Leistung, hat er ein Loch, kostet es den Motor.' },
    insp_bremse: { c: 'inspektion', std: 1.6, key: 'heft', nur: mitOel, faellig: ['oel', 'bremsfl'], name: 'Öl und Bremsflüssigkeit', b: { oelstand: schwarz, bremsfluessig: '3,2 % Wasser, siedet bei rund 160 °C.' }, t: { 'oel.filter': filter, 'hydr.behaelter': 'Bernsteinfarben. Frisch wäre sie hellgelb.' }, fix: [['oel.filter', 'c:hydr.behaelter']], half: ['oel.filter'], halfText: 'Er läuft ruhig mit frischem Öl. Im Urlaub am Berg wurde auf einmal das Bremspedal weich, und im Heft war die Bremsflüssigkeit überfällig.',
      warum: 'Bremsflüssigkeit geht nach Jahren, nicht nach Kilometern. Sie zieht Wasser aus der Luft, auch wenn das Auto nur steht. Man merkt nichts, bis die Bremse einmal richtig heiß wird und das Wasser zu kochen beginnt. Darum steht im Heft bei ihr keine Kilometerzahl.' },
    insp_diesel: { c: 'inspektion', std: 1.4, key: 'heft', nur: (c) => c.sprit === 'D', faellig: ['oel', 'kfilter', 'luft'], name: 'Öl, Kraftstofffilter und Luftfilter', b: { oelstand: schwarz }, t: { 'oel.filter': filter, 'oel.kfilter': 'Dreht man ihn um, läuft unten Wasser heraus.', 'motor.luftfilter': 'Grau, in den Falten liegen Fliegen und Sand.' }, fix: [['oel.filter', 'oel.kfilter', 'motor.luftfilter']], half: ['oel.filter'], halfText: 'Er läuft ruhig mit frischem Öl. Beim ersten Frost ging er auf der Autobahn aus: Im alten Kraftstofffilter war Wasser gefroren.',
      warum: 'Die Einspritzpumpe vom Diesel wird vom Kraftstoff selbst geschmiert, Wasser darin zerstört sie. Im Tank schlägt sich immer etwas nieder, und der Filter fängt es auf, bis er voll ist. Bei Frost friert es dort ein. Darum steht im Heft vom Diesel eine Zeile mehr als beim Benziner.' },
    insp_kuehl: { c: 'inspektion', std: 1.5, key: 'heft', nur: (c) => hat(c, 'kuehlm'), faellig: ['oel', 'kuehlm'], name: 'Öl und Kühlmittel', b: { oelstand: schwarz, frostschutz: 'Nur −14 °C, und die Brühe ist bräunlich.' }, t: { 'oel.filter': filter, 'kuehl.schlauch': 'Außen gut. Innen ist er braun belegt.' }, fix: [['oel.filter', 'f:kuehl']], half: ['oel.filter'], halfText: 'Er läuft ruhig mit frischem Öl. Nach der ersten Nacht mit minus 18 Grad war das Kühlwasser Eisbrei.',
      warum: 'Kühlmittel friert nicht und schützt den Motor innen vor Rost. Die Schutzstoffe verbrauchen sich mit den Jahren, darum steht es im Heft. Wer immer nur Wasser nachleert, verdünnt es noch dazu. Dann reicht es nur mehr bis −14 °C, und Eis sprengt den Motorblock.' },
    insp_e: { c: 'inspektion', lvl: 2, std: 1, key: 'heft', nur: (c) => c.sprit === 'E', faellig: ['pollen', 'bremsfl'], name: 'Pollenfilter und Bremsflüssigkeit', b: { bremsfluessig: '3,1 % Wasser, siedet bei rund 160 °C.', luftstrom: K.durchFilter('Etwas schwach, riecht muffig.') }, t: { 'luft.pollen': 'Grau, voller Pollen und Blätter.', 'hydr.behaelter': 'Bernsteinfarben. Frisch wäre sie hellgelb.' }, fix: [['luft.pollen', 'c:hydr.behaelter']], half: ['luft.pollen'], halfText: 'Frische Luft aus den Düsen. Im Heft war aber auch die Bremsflüssigkeit offen, sagt der TÜV.',
      warum: 'Ein Elektroauto hat kein Öl, keine Kerzen und keinen Riemen. Im Heft bleiben zwei Zeilen übrig. Die Bremse wird selten warm, weil der Motor beim Verzögern Strom macht, aber die Flüssigkeit zieht trotzdem Wasser. Und durch den Pollenfilter geht die Luft für Mensch und Klimaanlage.' },
    insp_gelogen: { c: 'inspektion', lvl: 3, std: .9, key: 'luftstrom', nur: (c) => mitOel(c) && K.pollen(c), faellig: ['oel'], gelogen: 'pollen', name: 'Pollenfilter nur auf dem Papier gewechselt', tipp: 'Papier ist geduldig. Halt einmal die Hand vor die Düsen.', sagt: ['Service nach Heft, bitte. Komisch, seit dem letzten Mal beschlagen mir die Scheiben.', 'Im Sommer war er in der Kettenwerkstatt, da haben sie alles gemacht. Bläst aber schwach seither.'],
      b: { oelstand: schwarz, luftstrom: K.durchFilter('Nur ein Hauch, auch auf der höchsten Stufe.') }, t: { 'oel.filter': filter, 'luft.pollen': 'Schwarz und voller Laub. Vier Monate ist der nicht alt, eher vier Jahre.' }, fix: [['oel.filter', 'luft.pollen']], half: ['oel.filter'], halfText: 'Er läuft ruhig mit frischem Öl. Aus den Düsen kommt aber genauso wenig wie vorher.',
      warum: 'Im Heft stand, der Pollenfilter sei erst vier Monate alt. Die Hand vor der Düse sagte etwas anderes, und der Filter selbst war Kompost. Ein Stempel ist eine Behauptung. Was man in fünf Minuten nachsehen kann, sieht man nach.' },
  });

  // ---------- Handgriffe ----------
  const $ = (q) => document.querySelector(q), { rahmen, schluss, sag, tx, taste, reihe, balken, fort, at, drehe, vorbei, finger, halten, takt, kreisen, enge, brumm } = Griff, grund = Griff.grundbild, BLAU = '#3d5f7d', rnd = (a, b) => a + Math.random() * (b - a);

  /** Das Heft selbst: Der Spieler vergleicht Tacho und Datum mit den letzten Einträgen und kreuzt an, was er machen will. Ob das stimmt, sagt ihm niemand. */
  function heft(o) {
    const j = o.j, l = lage(j); j.kreuz = j.kreuz || [];
    UI.modal(`<h2>Serviceheft</h2><div class="heute"><span>Heute ${monat(JETZT)}</span><b>${zahlen(j.km)} km</b></div><div class="heft"><div><span>Was</span><span>Alle</span><span>Zuletzt</span></div>${l.map((p) => `<button data-p="${p.id}"><b>${p.name}</b><span>${p.alle}</span><span>${p.text}</span></button>`).join('')}</div><p class="leise">Kreuz an, was du vorhast. Nur ein Merkzettel.</p>${taste('Zuklappen', 'hzu')}`, { fest: true });
    const mal = () => document.querySelectorAll('.heft button').forEach((b) => { const an = j.kreuz.includes(b.dataset.p); b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); }); mal();
    document.querySelectorAll('.heft button').forEach((b) => { b.onclick = () => { const p = b.dataset.p; j.kreuz = j.kreuz.includes(p) ? j.kreuz.filter((x) => x !== p) : [...j.kreuz, p]; Ton.klick(); mal(); }; });
    $('#hzu').onclick = () => { const an = l.filter((p) => j.kreuz.includes(p.id)); o.erg = `Heute ${monat(JETZT)}, ${zahlen(j.km)} km. ${l.map((p) => `${p.name}: alle ${p.alle}, zuletzt ${p.text}`).join('. ')}.${an.length ? ` Dein Kreuz: ${an.map((p) => p.name).join(', ')}.` : ''}`; UI.zu(); o.fertig(0); };
  }

  /** Serviceanzeige ohne Tester zurückstellen */
  const cockpit = () => grund('#1b2225') + [[84, 'U/min'], [216, 'km/h']].map(([x, t]) => `<circle cx="${x}" cy="104" r="62" fill="#0f1416" stroke="#8d979b" stroke-width="4"/>${rays(x, 104, 24, (w) => (w > 130 && w < 230 ? '' : '<path d="M0 -56v7" stroke="#e8ece9" stroke-width="2.500"/>'))}<path d="M${x} 104L${x - 38} 136" stroke="#e5392f" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="104" r="8" fill="#3a4246"/>${tx(x, 88, t, 14, '#9fb0b6')}`).join('') + box(108, 158, 84, 40, 5, '#0a1a14') + tx(150, 176, 'SERVICE', 17, '#ffb52e') + tx(150, 192, 'jetzt', 14, '#ffb52e') + box(141, 204, 18, 10, 4, '#59646a');
  function sreset(o) {
    const p = plan(o.c).find((x) => x.id === 'oel'), fertig = o.fertig;
    Griff.folge({ ...o, text: 'So geht es bei vielen Autos ohne Tester: mit der Taste am Tacho. Tipp die Schritte in der richtigen Reihenfolge an.', bild: cockpit, gut: '„Service zurückgesetzt.“ Ab jetzt zählt sie neu.',
      schritte: ['Zündung aus', 'Taste am Tacho drücken und halten', 'Zündung ein, Taste weiter halten', 'Loslassen, sobald „Service“ blinkt', 'Noch einmal kurz drücken'],
      nein: ['', 'Mit Zündung stellst du so nur den Tageskilometerzähler auf null.', 'Die Taste muss schon gedrückt sein, wenn der Tacho aufwacht.', 'Da blinkt noch nichts.', 'Bestätigen kannst du erst, wenn gefragt wird.'],
      fertig: (f) => { o.j.sreset = 1; o.erg = `Zurückgestellt. Der nächste Service kommt in ${p.alle}.`; fertig(f); } });
  }

  // Ein Tropfen vom Messstab auf Filterpapier. Der Fleck wächst im Zeitraffer und zeigt, was im Öl steckt.
  const zacken = (r, n = 26) => `M${Array.from({ length: n }, (_, i) => { const w = i / n * 6.283, q = r * (i % 2 ? .78 : 1) * (.93 + (i * 37 % 11) / 80); return `${(Math.cos(w) * q).toFixed(1)} ${(Math.sin(w) * q).toFixed(1)}`; }).join('L')}Z`;
  const rund = (r, f, o = 1, e = '') => `<circle r="${Math.max(0, r).toFixed(1)}" fill="${f}" opacity="${o}" ${e}/>`;
  const FLECK = {
    neu: (q) => rund(70 * q, '#ecc873', .55) + rund(58 * q, '#e0b04a', .55),
    gut: (q) => rund(70 * q, '#b9ad97', .6) + rund(62 * q, '#8f8474', .55) + rund(52 * q, '#6d6458', .55) + rund(38 * q, '#5c544a', .5),
    alt: (q) => rund(66 * q, '#cfc4ab', .55) + rund(36 * Math.min(1, q * 1.6), '#17130f', 1, 'stroke="#000" stroke-width="2"'),
    sprit: (q) => rund(82 * q, '#e9d48c', .75) + rund(68 * q, '#d9c07a', .5) + rund(34 * Math.min(1, q * 1.4), '#4a4036', .9),
    wasser: (q) => `<path d="${zacken(72 * q)}" fill="#cbbd9c" opacity=".7"/><path d="${zacken(46 * q, 20)}" fill="#6d6458" opacity=".85"/>`,
    metall: (q) => rund(66 * q, '#cfc4ab', .55) + rund(38 * Math.min(1, q * 1.6), '#17130f') + Array.from({ length: 26 }, (_, i) => { const w = i * 2.4, r = Math.sqrt(i / 26) * 54 * q; return `<path d="M${(Math.cos(w) * r).toFixed(1)} ${(Math.sin(w) * r).toFixed(1)}l3 -1l-1 3z" fill="#e0a04a"/>`; }).join(''),
  };
  function tropfen(o) {
    const j = o.j, art = j.fuell.oel ? 'neu' : Spiel.offene(j).map((v) => FEHLER[v.fehler].fleck).find(Boolean) || 'gut', farbe = art === 'neu' ? '#c98a1c' : '#2a2018'; let v = 0, an = false, zu = false, f = 0, y = 0, q = 0;
    const svg = rahmen('tropfen', { neu: 1, ...o, text: 'Halt die Taste, bis am Messstab ein schöner runder Tropfen hängt, und lass ihn dann fallen. Ein einziger genügt.' }, grund('#8b9591') + `<g transform="translate(-16 0)"><ellipse cx="150" cy="172" rx="120" ry="42" fill="#fbfaf2" stroke="${O}" stroke-width="1.600"/><ellipse cx="150" cy="172" rx="106" ry="36" fill="none" stroke="#e4e0d0" stroke-width="2"/><g id="tf" transform="translate(150 172) scale(1 .34)"></g><g id="tm">${box(144, -20, 12, 74, 3, 'url(#mStahl)') + L('M146 30h8M146 40h8', O, 1.600)}</g><path id="tt" fill="${farbe}" stroke="${O}" stroke-width="1"/></g>` + `<rect x="271" y="22" width="17" height="184" rx="8.500" fill="#24312b"/><rect x="271" y="76" width="17" height="48" fill="#57b36a"/><path id="tn" d="M266 0h27" stroke="#f2b632" stroke-width="6" stroke-linecap="round"/>`, reihe(taste('Halten, dann loslassen')));
    const mal = () => { const r = v * 11; at('#tt', { d: zu && y >= 116 ? '' : `M150 ${54 + y}Q${150 + r} ${58 + y + r * .7} ${150 + r * .8} ${60 + y + r * 1.300}A${r * .8} ${r * .8} 0 0 1 ${150 - r * .8} ${60 + y + r * 1.300}Q${150 - r} ${58 + y + r * .7} 150 ${54 + y}Z` }); drehe('#tn', `translate(0 ${206 - enge(v, 0, 1) * 184})`); }; mal();
    const los = () => { if (zu || vorbei()) return; if (v < .45) { Ton.nein(); sag('Zu klein, der bleibt am Stab hängen.', 'rot'); return; } if (v > .71) { f++; sag('Platsch, das waren drei auf einmal. Der Fleck läuft ineinander.', 'rot'); } zu = true; Ton.plopp(); };
    halten([$('#gk'), svg], () => { an = true; }, () => { an = false; los(); });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!zu) { v = enge(v + (an ? .5 : -.9) * dt, 0, 1); if (v >= 1) los(); mal(); return true; }
      if (y < 116) { y += dt * 420; mal(); if (y >= 116) { Ton.blubb(); sag('Zeitraffer: Das Papier saugt, und nach zwei Stunden sieht man, wie weit was gewandert ist.'); } return true; }
      q = Math.min(1, q + dt / 2.6); $('#tf').innerHTML = FLECK[art](1 - Math.pow(1 - q, 2)); if (q < 1) return true; schluss(f, f ? 'Lesen kann man ihn trotzdem.' : 'Ein schöner Fleck. Jetzt lesen.'); return false;
    });
  }

  /** Gewindeeinsatz: aufbohren und schneiden, dabei den Span brechen, dann den Stahleinsatz eindrehen */
  function schneiden(o) {
    let w = 0, weg = 0, last = 0, rueck = 0, f = 0, teil2 = false, warn = 0; const Z = [1300, 640];
    // Schnitt durch die Wanne: Links und rechts vom Loch wachsen die Gewindegänge nach unten
    const loch = (q) => { const zahn = (x) => 'v3' + `l${x} 3l${-x} 3`.repeat(Math.round(q * 9)); return `<path d="M0 126H116${zahn(-6)}V186H0Z" fill="url(#mAlu)" stroke="${O}" stroke-width="1.600"/><path d="M300 126H184${zahn(6)}V186H300Z" fill="url(#mAlu)" stroke="${O}" stroke-width="1.600"/>`; };
    const svg = rahmen('schneiden', { ...o }, grund('#59625f') + '<path d="M0 186H300V220H0Z" fill="#33393c"/><g id="sl"></g><g id="sb"></g>' + Griff.kraft(271) + balken);
    const bild = () => {
      const q = enge(weg / Z[teil2 ? 1 : 0], 0, 1), t = 26 + q * 56, k = Math.cos(w / 57.3), b = 24 + Math.abs(k) * 78; $('#sl').innerHTML = loch(teil2 ? 1 : q);
      const quer = `<rect x="${150 - b}" y="${t - 14}" width="${b * 2}" height="13" rx="6.500" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/><circle cx="${150 + b * Math.sign(k || 1)}" cy="${t - 7.500}" r="9" fill="${BLAU}" stroke="${O}" stroke-width="1.600"/>`;
      $('#sb').innerHTML = teil2 ? box(141, t - 20, 18, 66, 3, 'url(#mStahl)') + quer + `<rect x="119" y="${t + 42}" width="62" height="58" rx="2" fill="#c9d1d4" stroke="${O}" stroke-width="1.600"/>${Array.from({ length: 7 }, (_, i) => `<path d="M119 ${t + 48 + i * 8}L181 ${t + 44 + i * 8}" stroke="${O}" stroke-width="1.200"/>`).join('')}` : box(138, t - 18, 24, 58, 3, 'url(#mStahl)') + quer + `<path d="M121 ${t + 38}h58v54l-8 14h-42l-8 -14z" fill="#c9a24a" stroke="${O}" stroke-width="1.600"/>${Array.from({ length: 7 }, (_, i) => `<path d="M121 ${t + 46 + i * 7}h58" stroke="${O}" stroke-width="1"/>`).join('')}<path d="M138 ${t + 40}v62M162 ${t + 40}v62" stroke="${O}" stroke-width="5" opacity=".55"/>${last > .3 ? `<path d="M${182} ${t + 60}q${10 + last * 16} -6 ${8 + last * 10} ${-14 - last * 10}" fill="none" stroke="#e4e9eb" stroke-width="3"/>` : ''}`;
      Griff.zeigKraft(teil2 ? .1 : last, .33, .33); fort(((teil2 ? Z[0] : 0) + weg) / (Z[0] + Z[1]));
    }; bild();
    const kr = kreisen((d) => {
      if (vorbei()) return; w += d;
      if (teil2) { if (d < 0) { if (performance.now() - warn > 1200) { warn = performance.now(); sag('Rückwärts springt die Kerbe vom Einsatz aus dem Halter. Nur rechts herum.'); } return; } weg += d; if (Math.random() < .07) Ton.raste(); bild(); if (weg >= Z[1]) { Ton.klack(); schluss(Math.min(3, f), f ? '' : 'Der Stahleinsatz sitzt eine halbe Umdrehung unter der Kante.'); } return; }
      if (d > 0) { rueck = 0; weg = Math.min(Z[0], weg + d); last += d / 330; if (Math.random() < .05 + last * .1) Ton.knarz(); if (last > 1) { f++; last = .2; weg = Math.max(0, weg - 160); Ton.nein(); brumm(90); sag('Der Span klemmt, der Bohrer federt! Ein Stück zurückdrehen, sonst bricht er ab und steckt im Loch.', 'rot'); } } else { rueck -= d; if (rueck > 38 && last > .12) { last = 0; Ton.klick(); brumm(20); sag('Knack, der Span ist ab. Weiter.', 'gut'); } }
      if (weg >= Z[0]) { teil2 = true; weg = 0; last = 0; Ton.sauber(); sag('Das Gewinde ist geschnitten. Jetzt der Einsatz: ohne Druck eindrehen, nur rechts herum.', 'gut'); } bild();
    }); finger(svg, { ab: kr.ab, zug: kr.zug });
  }

  /** Lagerspiel mit dem Messfaden: Je breiter er gequetscht ist, desto enger ist der Spalt */
  function quetsch(o) {
    const WERT = [.025, .038, .051, .076, .102], BR = [40, 30, 23, 15, 10], ist = Math.random() < .5 ? 1 : 2; let s = 0, f = 0;
    const svg = rahmen('quetsch', { ...o }, grund() + box(18, 40, 176, 74, 8, 'url(#mStahl)') + '<path d="M26 58H186M26 96H186" stroke="#8d979b" stroke-width="2"/><g id="qf"><path d="M34 77H178" stroke="#4fae5f" stroke-width="5" stroke-linecap="round"/></g>' + `<g id="qd" transform="translate(0 -96)">${P('M18 40V22Q18 10 32 10H180Q194 10 194 22V40Z', 'url(#mGuss)') + box(18, 34, 176, 10, 2, '#cfc7b4') + disc(40, 22, 7, 'url(#mStahl)') + disc(172, 22, 7, 'url(#mStahl)')}</g>` + '<g id="qs"></g>' + tx(106, 146, 'Kurbelzapfen, von oben', 14), '<div id="qt"></div>');
    const knopf = (h) => { $('#qt').innerHTML = h; };
    const skala = () => { $('#qs').innerHTML = `<g transform="translate(212 14)"><rect width="80" height="196" rx="4" fill="#fdfcf4" stroke="${O}" stroke-width="1.600"/>${tx(40, 15, 'mm', 14)}${WERT.map((v, i) => `<rect x="8" y="${40 + i * 34 - BR[i] / 2 + 2}" width="26" height="${BR[i]}" fill="#4fae5f"/>${tx(56, 47 + i * 34, String(v).replace('.', ','), 14)}`).join('')}</g>`; };
    const messen = () => { skala(); sag('Der Faden ist breit gequetscht. Vergleich seine Breite mit der Skala auf der Packung. Welcher Streifen ist gleich breit?'); knopf(`<div class="reihe">${WERT.map((v, i) => `<button class="knopf hell" data-q="${i}">${String(v).replace('.', ',')}</button>`).join('')}</div>`); document.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => { if (vorbei()) return; if (+b.dataset.q === ist) return schluss(Math.min(3, f), `${String(WERT[ist]).replace('.', ',')} mm. Erlaubt sind 0,02 bis 0,06, also passen die Schalen.`); f++; Ton.nein(); sag(+b.dataset.q < ist ? 'So breit ist er nicht.' : 'Er ist breiter als dieser Streifen.', 'rot'); }; }); };
    knopf(reihe(taste('Deckel festziehen')));
    $('#gk').onclick = () => { if (s) return; s = 1; $('#gk').disabled = true; let t = 0; takt(svg, (dt) => { if (vorbei()) return false; t += dt; const q = t < .6 ? t / .6 : t < 1.5 ? 1 : enge(1 - (t - 1.5) / .6, 0, 1); drehe('#qd', `translate(0 ${-96 + q * 90})`); if (t > .6 && s === 1) { s = 2; Ton.ratsche(); $('#qf').innerHTML = `<rect x="34" y="${77 - BR[ist] / 2}" width="144" height="${BR[ist]}" rx="3" fill="#4fae5f"/>`; } if (t < 2.200) return true; messen(); return false; }); };
  }

  /** Der passende Kupferring: innen so groß wie das Gewinde der Schraube */
  function ringwahl(o) {
    const g = Spiel.passung('oel.ablass', o.j), m = /M14/.test(g.txt[g.richtig]) ? 14 : 12, RI = [[10, 14], [12, 16], [14, 18], [16, 20]]; let f = 0;
    rahmen('ringwahl', { text: 'Der Messschieber liegt am Gewinde. Der Ring muss gerade noch darübergehen, ohne zu wackeln. Welcher passt?', ...o }, grund() + `<g transform="translate(112 118)">${P('M-46 -40h40v80h-40z', 'url(#mStahl)') + box(-6, -30, 12, 60, 2, 'url(#mStahl)')}<rect x="6" y="${-m * 1.500}" width="74" height="${m * 3}" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${11 + i * 8} ${-m * 1.500}l4 ${m * 3}" stroke="${O}" stroke-width="1.300"/>`).join('')}</g>` + `<g transform="translate(160 118)">${P(`M-6 ${-m * 1.500 - 92}h26v84l-9 8h-17z`, '#aab4b8') + P(`M-6 ${m * 1.500}h17l9 8v20h-26z`, '#aab4b8')}</g>` + box(196, 20, 92, 44, 7, BLAU) + `<rect x="204" y="28" width="76" height="28" rx="3" fill="#dfeedd"/>` + tx(242, 50, `${zahl(m - .1)} mm`, 22) + box(166, 30, 30, 22, 2, '#aab4b8'), `<div class="reihe">${RI.map(([a, b]) => `<button class="knopf hell breit" data-r="${a}">${a} × ${b}</button>`).join('')}</div>`);
    document.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { if (vorbei()) return; const a = +b.dataset.r; if (a === m) return schluss(Math.min(3, f), f ? '' : 'Passt. Außen einmessen muss man nicht, das Gewinde sagt alles.'); f++; Ton.nein(); sag(a < m ? 'Zu klein, der geht nicht über das Gewinde.' : 'Zu groß. Er rutscht zur Seite und dichtet nur halb.', 'rot'); }; });
  }

  /** Pollenfilter: Der Pfeil am Rahmen muss in Richtung Gebläse zeigen */
  function pfeil(o) {
    let auf = Math.random() < .5; const X = 0, Y = 40, [kx, ky] = [147 - X, 136 - Y];
    rahmen('pfeil', { text: 'Am Rahmen steht ein Pfeil für die Richtung, in die die Luft strömt. Die grobe Seite fängt das Laub, die feine den Staub.', ...o }, Griff.szene({ ...o, ohne: 1 }, X, Y) + `<g transform="translate(${kx} ${ky})"><g id="pf"></g></g>`, reihe(taste('Umdrehen', 'gu', 'hell'), taste('Einschieben')));
    const mal = () => { $('#pf').innerHTML = `<g transform="translate(0 -58)">${box(-52, -17, 104, 34, 4, '#f1efe4') + vf(-46, -13, 92, 26, 17) + box(-17, -15, 34, 30, 3, '#fdfcf4')}<g transform="rotate(${auf ? 180 : 0})"><path d="M0 11L-9 -1H-4V-11H4V-1H9Z" fill="#c23a2d"/></g></g>`; }; mal();
    $('#gu').onclick = () => { auf = !auf; Ton.wisch(); mal(); };
    $('#gk').onclick = () => { if (vorbei()) return; if (!auf) { Ton.klack(); return schluss(0, 'Der Pfeil zeigt zum Gebläse. So soll es sein.'); } schluss(2, 'Verkehrt herum. Laub und Staub landen jetzt auf der feinen Seite, und er ist im Nu zu.'); };
  }

  /** Partikelfilter freibrennen: Drehzahl im grünen Bereich halten, bis der Ruß weg ist */
  Griff.PRESSEN.tacho = {
    bild: () => grund('#2b3134') + `<circle cx="76" cy="104" r="60" fill="#0f1416" stroke="#8d979b" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map((n) => { const w = (-125 + n * 50) / 57.3; return tx(76 + Math.sin(w) * 45, 110 - Math.cos(w) * 45, n, 16, '#e8ece9'); }).join('')}<path id="tz" d="M76 104V60" stroke="#e5392f" stroke-width="4.500" stroke-linecap="round"/><circle cx="76" cy="104" r="8" fill="#59646a"/>${tx(76, 142, '1000/min', 13, '#9fb0b6')}` + P('M150 74h8l10 -16h72l10 16h8v60h-8l-10 16h-72l-10 -16h-8z', 'url(#mStahl)') + '<rect id="tw" x="170" y="66" width="68" height="76" fill="#1c1510"/>' + Array.from({ length: 9 }, (_, i) => `<path d="M170 ${72 + i * 8}h68" stroke="#8d979b" stroke-width="2"/>`).join('') + tx(204, 176, '78 % Ruß', 19, '#f4f1e2', 'middle', 'id="tr"') + tx(204, 196, '180 °C', 17, '#ffb52e', 'middle', 'id="tg"'),
    mal: (p, v) => { drehe('#tz', `rotate(${-125 + v * 205} 76 104)`); at('#tw', { fill: CarArt.mix('#1c1510', p > .92 ? '#7c6a58' : '#e8641c', enge(v * 1.1, 0, .9) * (1 - p * .3)) }); $('#tr').textContent = `${Math.round(78 - p * 73)} % Ruß`; $('#tg').textContent = `${Math.round(180 + v * 780)} °C`; },
  };

  Object.assign(Griff, { heft, sreset, tropfen, schneiden, quetsch, ringwahl, pfeil });
  window.Heft = { POSTEN, plan, lage, passend, frisch, hat, anzeige, zeile: (c) => plan(c).map((p) => `${p.name} ${p.alle}`).join(', ') };
})();
