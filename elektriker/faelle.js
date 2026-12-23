/* Fehler, die man einbauen kann, die Störungen mit Kundenwort und Auflösung, die Neubauten und der Zufall für die Duelle. */
(() => {
  const wahl = (l) => l[Math.floor(Math.random() * l.length)];
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  /** Einen Fehler einbauen:
      ab    Ader sitzt scheinbar in der Klemme, hat aber keinen Kontakt      [ab, Leitung, Ader, Ende]
      los   schlechter Kontakt mit R Ohm                                     [los, Leitung, Ader, Ende, R]
      leg   Ader auf eine andere Klemme (oder null)                          [leg, Leitung, Ader, Ende, Klemme]
      bruch Ader in der Wand unterbrochen                                    [bruch, Leitung, Ader]
      iso   Verbindung zwischen zwei Adern in der Wand                       [iso, Leitung, Ader, Ader, R]
      d/gd/uv/st   Defekt am Kasten, am Gerät, an einem Teil im Verteiler, Zustand */
  function brich(S, [t, ...x]) {
    if (t === 'ab') S.k[x[0]].adern[x[1]][`r${x[2]}`] = 1e10;
    if (t === 'los') S.k[x[0]].adern[x[1]][`r${x[2]}`] = x[3];
    if (t === 'leg') S.k[x[0]].adern[x[1]][x[2]] = x[3];
    if (t === 'bruch') S.k[x[0]].adern[x[1]].bruch = 1;
    if (t === 'iso') S.k[x[0]].iso.push([x[1], x[2], x[3]]);
    if (t === 'bruch' || t === 'iso') S.k[x[0]].ort = 0.15 + Math.random() * 0.7;
    if (t === 'd' || t === 'gd') Object.assign(S.b[x[0]][t], x[1]);
    if (t === 'uv') S.b.UV.d[x[0]] = { ...S.b.UV.d[x[0]], ...x[1] };
    if (t === 'st') Object.entries(x[1]).forEach(([k, v]) => { S.b[x[0]][k] = v && typeof v === 'object' ? { ...S.b[x[0]][k], ...v } : v; });
  }

  // ---------- Störungen ----------
  const F = (anl, stufe, n, preis, min, klage, f, warum) => ({ anl, stufe, n, preis, min, klage, f, warum });
  const FALL = {
    birne: F('kammer', 0, 'Dunkel im Abstellraum', 95, 40, 'Im Abstellraum geht das Licht nicht. Ich hab den Schalter schon tausend Mal gedrückt. Der Staubsauger geht aber.', [['d', 'LA1', { tot: 1 }]], 'An der Lampe kamen 230 V an, also war bis dahin alles gesund. Dann ist es die Lampe selbst. Zuerst dort messen, wo es fehlt, das spart das halbe Haus.'),
    nweg: F('kammer', 0, 'Strom da, Licht nicht', 140, 50, 'Mein Schwager hat mit dem Phasenprüfer nachgeschaut: Strom ist da! Neue Birne ist auch drin. Trotzdem finster.', [['ab', 'k3', 'bl', 'a']], 'Der Neutralleiter hatte in der Abzweigdose keinen Kontakt. Der Phasenprüfer leuchtet dann sogar an beiden Adern, weil der Außenleiter durch die Lampe hindurch bis zum offenen Ende steht. Erst zweipolig zwischen L und N sieht man, dass nichts anliegt.'),
    nagel: F('kammer', 0, 'Seit das Regal hängt', 260, 95, 'Ich hab nur ein Regal aufgehängt! Ein kleiner Funke, und jetzt lässt sich der Automat nicht mehr einschalten.', [['iso', 'k4', 'bn', 'gg', 0.4]], 'Die Schraube verband Außenleiter und Schutzleiter der Steckdosenleitung. Wer in der Dose eine Leitung nach der anderen abklemmt, sieht, mit welcher der Fehler verschwindet. Leitungen verlaufen senkrecht über und unter Dosen, dort bohrt man nicht.'),
    wasch: F('bad', 0, 'Waschtag im Dunkeln', 150, 45, 'Kalt spülen geht. Aber sobald die Waschmaschine warm werden soll, ist das ganze Bad finster.', [['gd', 'ST2', { koerper: 4200 }]], 'Der Heizstab der Waschmaschine hatte einen Riss, Strom floss über das Gehäuse in den Schutzleiter. Der FI und die Leitung waren in Ordnung. Stecker ziehen und Leitung messen trennt das Gerät vom Haus.'),
    maler: F('bad', 0, 'Der Maler war da', 170, 60, 'Seit der Maler die Schalter abgenommen hat, geht der Spiegel nur, wenn auch die Decke brennt. Allein geht er nicht.', [['leg', 'k2', 'bn', 'b', '1'], ['leg', 'k2', 'sw', 'b', 'L']], 'Am Serienschalter waren Außenleiter und der Draht zur Deckenlampe vertauscht. Der gemeinsame Anschluss bekam erst Strom, wenn der linke Taster geschlossen war. Welche Ader die Dauerphase ist, zeigt das Messgerät, nicht die Farbe.'),
    gewischt: F('kammer', 1, 'Gewischt trotz Schalter aus', 230, 60, 'Ich wechsle die Birne, der Schalter ist AUS, und trotzdem hab ich eine gewischt bekommen! Das Licht geht sonst ganz normal.', [['leg', 'k2', 'bn', 'a', 'w2'], ['leg', 'k3', 'bl', 'a', 'w1']], 'Der Schalter lag im Neutralleiter. Das Licht geht so an und aus, aber die Fassung bleibt unter Spannung. Aufgefallen wäre es sofort, wenn jemand bei ausgeschaltetem Licht gegen Erde gemessen hätte.'),
    glimm: F('kammer', 0, 'Das Licht geht nie ganz aus', 120, 45, 'Seit wir LED haben, glimmt die Lampe die ganze Nacht. Früher mit der Glühbirne war das nie!', [['d', 'S1', { glimm: 1 }]], 'Im Schalter saß ein Glimmlämpchen. Sein winziger Strom fließt durch die Lampe zurück. Eine Glühbirne merkt das nicht, eine LED beginnt zu glimmen. Ein Schalter ohne Glimmlampe behebt es.'),
    stiege: F('treppe', 0, 'Immer im falschen Stock', 180, 65, 'Von unten geht das Stiegenlicht nur, wenn oben der Schalter richtig steht. Meine Frau sagt, ich bilde mir das ein.', [['leg', 'k2', 'bn', 'b', '1'], ['leg', 'k2', 'sw', 'b', 'L']], 'Am unteren Schalter waren Zuleitung und eine Korrespondierende vertauscht. In einer von zwei Stellungen fehlt dann der Weg. Die Zuleitung gehört auf L, die beiden Korrespondierenden auf die Pfeile.'),
    sauger: F('treppe', 1, 'Das Licht wird dunkler', 240, 70, 'Immer wenn ich in der Diele staubsauge, wird das Stiegenlicht dunkel und der Sauger jault. Und es riecht ein bissl.', [['los', 'k1', 'bl', 'b', 6]], 'Eine Klemme am Neutralleiter in der Abzweigdose saß lose. Ohne Last misst man dort saubere 230 V. Erst mit laufendem Staubsauger fielen an der Klemme etliche Volt ab, und sie glühte mit weit über 200 W. Solche Klemmen zünden Häuser an.'),
    kreuz: F('haus3', 1, 'Drei Schalter, null Verlass', 290, 90, 'Drei Stockwerke, drei Schalter. Manchmal geht das Licht, manchmal muss man in den ersten Stock rennen, damit es im Erdgeschoss angeht.', [['leg', 'k3', 'sw', 'b', '3'], ['leg', 'k3', 'gr', 'b', '2']], 'Am Kreuzschalter gehören die zwei Korrespondierenden von unten auf ein Paar und die zwei nach oben auf das andere. Hier war je eine vertauscht, dann verbindet der Schalter in einer Stellung die falschen Adern.'),
    bruch: F('haus3', 1, 'Nur jedes zweite Mal', 380, 110, 'Seit im ersten Stock ein Bild hängt, geht das Stiegenlicht nur in der Hälfte der Fälle.', [['bruch', 'k4', 'gr']], 'Eine Ader zwischen den beiden Dosen war in der Wand unterbrochen. Beide Dosen waren richtig verdrahtet, der Durchgang fehlte trotzdem. In der Leitung lag noch eine unbenutzte braune Ader. Wer sie statt der grauen nimmt, spart sich die Baustelle.'),
    klebt: F('taster', 1, 'Das Relais ist beleidigt', 210, 65, 'Das Licht brennt, und keiner der drei Taster macht etwas. Im Verteiler brummt es.', [['d', 'T2', { zu: 1 }]], 'Ein Taster klebte und hielt die Spule des Stromstoßschalters dauernd unter Spannung. Er schaltet nur beim Einschalten der Spule um, deshalb blieben auch die anderen Taster ohne Wirkung.'),
    relais: F('taster', 1, 'Drei Taster, kein Klack', 200, 60, 'Man drückt und drückt, es bleibt finster. Früher hat man im Kasten ein Klacken gehört.', [['uv', 'K1', { tot: 1 }]], 'Beim Drücken lag Spannung an der Spule, trotzdem schaltete der Kontakt nicht um. Kommt am Eingang alles an und am Ausgang nichts heraus, ist das Bauteil dazwischen defekt.'),
    fremdn: F('kueche', 1, 'Der Neue in der Küche', 280, 80, 'Der Geschirrspüler ist nagelneu, zwei Mal umgetauscht! Jedes Mal fliegt der FI, sobald er läuft.', [['leg', 'k2', 'bl', 'a', 'N2']], 'Der Neutralleiter vom Geschirrspüler lag auf der Schiene des anderen FI. Hin fließt der Strom durch den einen, zurück durch den anderen, also sehen beide einen Unterschied. Die Isolation ist dabei einwandfrei.'),
    herdn: F('kueche', 2, 'Der Herd kocht nur zu zweit', 320, 85, 'Eine Platte allein wird nicht heiß. Schalte ich eine zweite dazu, werden beide lauwarm. Der Herd ist zwei Jahre alt!', [['ab', 'k1', 'bl', 'b']], 'Am Herdanschluss fehlte der Neutralleiter. Zwei Platten hängen dann hintereinander zwischen zwei Außenleitern an 400 V und bekommen je 200 V. Laufen alle drei gleich, heben sich die Ströme auf und man merkt fast nichts.'),
    dick: F('kueche', 1, 'Der Automat, der nie mehr fliegt', 220, 60, 'Früher ist der Automat fürs Küchenlicht dauernd geflogen. Mein Nachbar hat einen stärkeren eingebaut, jetzt ist Ruhe. Nur die Hausverwaltung meckert.', [['st', 'UV', { ls: { Q4: ['B', 25] } }]], 'Vor einer Leitung mit 1,5 mm² saß ein Automat mit 25 A. Er löst erst aus, wenn die Leitung in der Wand längst schmort. Der Automat richtet sich immer nach dem schwächsten Stück dahinter. Hier ist das der Lichtschalter, der für 10 A gebaut ist.'),
    nullweg: F('treppe', 2, 'Licht wie in der Disco', 520, 70, 'Fernseher kaputt, Licht zu hell, und wenn der Staubsauger läuft, wird es ganz arg. Das ganze Haus spinnt!', [['st', 'UV', { nz: 1e6 }], ['gd', 'ST2', { tot: 1, vorher: 1 }]], 'Der Neutralleiter der Zuleitung war lose. Die Stromkreise hängen dann hintereinander zwischen zwei Außenleitern, die 400 V teilen sich je nach Verbraucher auf. Wer wenig Strom braucht, bekommt zu viel Spannung. Bei Spannungen, die beim Zuschalten auseinanderlaufen, sofort den Hauptneutralleiter prüfen.'),
    regen: F('garten', 0, 'FI fliegt bei Regen', 190, 55, 'Bei Sonne geht alles. Kaum regnet es, ist der FI draußen. Heute regnet es.', [['d', 'ST1', { nass: 4500 }]], 'In die Steckdose auf der Terrasse war Wasser gelaufen, ein Strom floss vom Außenleiter zum Schutzleiter. Der FI hat genau richtig gearbeitet. Messen bei ausgeschaltetem Automaten zeigt den nassen Kreis sofort.'),
    spaten: F('garten', 1, 'Der neue Rosenbusch', 420, 120, 'Ich hab nur einen Rosenbusch gesetzt. Seither fliegt der FI, und die Fische bekommen keine Luft mehr!', [['iso', 'k2', 'bn', 'gg', 900]], 'Der Spaten hatte das Erdkabel zum Teich verletzt. Mit abgeklemmter Teichleitung blieb der FI drin, also lag der Fehler dahinter. Mit dem Leitungssucher findet man die Stelle, sonst muss das ganze Kabel neu.'),
    wegdauer: F('garten', 0, 'Die Wegleuchte schläft nie', 160, 55, 'Ich hab den Bewegungsmelder selber montiert. Er klickt auch brav, aber die Lampe brennt Tag und Nacht.', [['leg', 'k4', 'bn', 'a', 'L']], 'Der Draht zur Lampe saß auf L statt auf L’. Am L liegt immer Spannung, damit der Melder überhaupt arbeiten kann. Geschaltet wird nur L’.'),
    zweiph: F('garage', 1, 'Das Auto lädt ewig', 340, 70, 'Auf dem Papier 11 kW, das Auto sagt 7. Der Autohändler schiebt es auf die Wallbox, die Wallbox auf das Auto.', [['ab', 'k5', 'gr', 'b']], 'Ein Außenleiter hatte an der Wallbox keinen Kontakt, sie lud nur mit zwei Phasen. Zwei Phasen zu je 16 A sind 7,4 kW. Alle drei Außenleiter einzeln gegen N messen zeigt es sofort.'),
    heiss: F('garage', 2, 'Es riecht im Verteiler', 460, 80, 'Wenn das Auto über Nacht lädt, riecht es in der Früh nach heißem Plastik. Sonst funktioniert alles.', [['los', 'k5', 'sw', 'a', 0.45]], 'Eine Klemme am Automaten der Wallbox war nicht fest. 0,45 Ω klingen nach nichts, bei 16 A sind das 115 W auf der Größe eines Fingernagels. Deshalb werden Klemmen mit Drehmoment angezogen.'),
    kribbelt: F('altbau', 1, 'Der Kühlschrank beißt', 360, 80, 'In der Küche ist alles tot. Und wenn ich den Kühlschrank angreife, zieht es mir den Arm zusammen!', [['ab', 'k1', 'gr', 'b']], 'In alten Anlagen ohne Schutzleiter ist der Schutzkontakt in der Steckdose mit dem Neutralleiter gebrückt. Bricht dieser weiter vorne, liegt über das eingeschaltete Gerät der volle Außenleiter am Gehäuse. Genau deshalb wird so nicht mehr gebaut.'),
    rot: F('altbau', 2, 'Rot heißt doch Strom', 330, 75, 'Ich hab die neue Küchenlampe angeschlossen: Rot ist Strom, das weiß jeder. Sie leuchtet nicht, aber sie elektrisiert.', [['leg', 'k3', 'rt', 'a', 'w4'], ['leg', 'k3', 'sw', 'a', 'w2']], 'Bis in die Sechzigerjahre war Rot der Schutzleiter, Grau der Neutralleiter und Schwarz der Außenleiter. Jetzt stand das Lampengehäuse unter Spannung. In alten Dosen gilt nur, was das Messgerät sagt.'),
    linksrum: F('werkstatt', 1, 'Die Absaugung bläst', 260, 60, 'Der Motor war beim Service. Seither bläst uns die Absaugung die Späne ins Gesicht.', [['leg', 'k2', 'bn', 'b', 'V'], ['leg', 'k2', 'sw', 'b', 'U']], 'Zwei Außenleiter waren am Motor vertauscht, das Drehfeld lief links herum. Zwei beliebige tauschen, und er dreht richtig.'),
    haelt: F('werkstatt', 2, 'Finger am Knopf', 380, 80, 'Die Absaugung läuft nur, solange einer den grünen Knopf drückt. Der Lehrling hat schon einen Krampf.', [['uv', 'K1', { hilf: 1 }]], 'Der Hilfskontakt 13/14 des Schützes war abgebrannt. Er muss den Starttaster überbrücken, sobald der Schütz angezogen hat. Die Verdrahtung war richtig, das Bauteil nicht.'),
    brummt: F('werkstatt', 2, 'Der Motor brummt nur', 390, 80, 'Er brummt, dreht aber nicht, und nach einer Minute stinkt er. Der Motor ist neu gewickelt!', [['uv', 'Q1', { pol: 2 }]], 'Ein Pol des Motorautomaten hatte innen keinen Kontakt. Mit zwei Phasen entsteht kein Drehfeld. Am Ausgang des Automaten fehlte ein Außenleiter, am Eingang waren alle drei da.'),
    summe: F('buero', 2, 'FI fliegt jeden Vormittag', 480, 90, 'Um acht geht alles. Kommt die dritte Kollegin und fährt ihre Rechner hoch, ist es finster. Jeder Platz einzeln geht!', [['st', 'UV', { fi: { Q3: 'F1' } }], ['leg', 'k3', 'bl', 'a', 'N1']], 'Kein Gerät war kaputt. Jedes Netzteil leitet über seinen Entstörfilter ein paar Milliampere zur Erde ab, alle zusammen überschritten die Auslöseschwelle. Die Lösung ist, die Kreise auf zwei FI zu verteilen. Der Neutralleiter muss immer mitwandern.'),
    beruehrt: F('buero', 2, 'Der FI würfelt', 520, 100, 'Der FI vorne fliegt einmal beim Drucken, einmal beim Kaffee, einmal gar nicht. Drei Elektriker waren schon da.', [['d', 'ST1', { npe: 0.3 }]], 'In der Steckdose von Platz 1 berührten sich Neutralleiter und Schutzleiter. Ein Teil des Betriebsstroms läuft dann über den Schutzleiter zurück. Gemessen zwischen N und PE bei ausgeschaltetem FI fällt es auf, zwischen L und PE nie.'),
    kuehe: F('stall', 2, 'Die Kühe trinken nicht', 620, 120, 'Die Kühe zucken zurück, wenn sie an die Tränke gehen. Der Tierarzt sagt, die Tiere sind gesund. Ich spür nichts.', [['st', 'UV', { re: 1400 }], ['gd', 'ST1', { koerper: 16000 }]], 'Die Tränkeheizung hatte einen kleinen Isolationsfehler, zu klein für den FI. Weil der Erder verrostet war, lagen dadurch rund 20 V an der Tränke. Kühe stehen barfuß im Nassen und spüren schon wenige Volt. Beides gehört behoben: das Gerät und der Erder.'),
  };
  Object.entries(FALL).forEach(([id, x]) => { x.id = id; });

  // ---------- Neubauten: lose Leitungen, die fertig geklemmt werden wollen ----------
  const N = (anl, stufe, n, preis, min, klage, lose, plus) => ({ neu: 1, anl, stufe, n, preis, min, klage, lose, ...plus });
  const alle = (anl) => Anlagen[anl].kabel.map((c) => c.id);
  const NEU = {
    n_kammer: N('kammer', 0, 'Abstellraum anschließen', 320, 100, 'Die Leitungen hängen, jetzt fehlt nur noch der Elektriker. Eine Lampe mit Schalter, eine Steckdose.', alle('kammer')),
    n_garten: N('garten', 0, 'Gartenlicht mit Bewegungsmelder', 360, 85, 'Wenn wer beim Gartentor hereinkommt, soll die Wegleuchte angehen. Kabel liegen schon.', ['k3', 'k4']),
    n_bad: N('bad', 0, 'Neues Bad, zwei Lampen', 540, 130, 'Ein Doppelschalter, links die Decke, rechts der Spiegel. Und bitte, die Waschmaschine auf einen eigenen Automaten.', alle('bad')),
    n_treppe: N('treppe', 1, 'Stiegenlicht von oben und unten', 520, 115, 'Unten einschalten, oben ausschalten und umgekehrt. Die Steckdose in der Diele soll immer Strom haben.', ['k1', 'k2', 'k3', 'k4', 'k5']),
    n_kueche: N('kueche', 1, 'Herd und Geschirrspüler', 480, 100, 'Die Küche kommt morgen. Herd und Geschirrspüler müssen hängen. Der zweite FI ist für die anderen Kreise.', ['k1', 'k2']),
    n_taster: N('taster', 1, 'Stiegenhaus mit drei Tastern', 640, 130, 'Drei Stockwerke, drei Taster, ein Stromstoßschalter im Kasten. Mit den fünf Adern musst du auskommen.', alle('taster')),
    n_kreuz: N('haus3', 2, 'Drei Schalter für ein Licht', 780, 155, 'Kein Relais, das klackt mir zu laut. Drei Schalter, und von jedem aus soll das Licht an und aus gehen.', alle('haus3')),
    n_wallbox: N('garage', 2, 'Wallbox mit 11 kW', 980, 125, 'Das Auto kommt am Freitag. Die Leitung fehlt noch, 18 Meter durchs Leerrohr. Der Automat mit C20 sitzt schon.', ['k5'], { einziehen: ['k5'] }),
    n_motor: N('werkstatt', 2, 'Absaugung mit Schütz', 860, 115, 'Grün heißt laufen, rot heißt stehen. Nach einem Stromausfall darf er nicht von selbst anlaufen, sonst fehlen uns Finger.', alle('werkstatt')),
    n_stall: N('stall', 2, 'Stall mit neuem Erder', 890, 145, 'Neuer Stall, eigener Erder. Licht, Tränke, fertig. Der Boden ist trocken wie Zwieback.', alle('stall'), { st: { re: 2500 } }),
  };
  Object.entries(NEU).forEach(([id, x]) => { x.id = id; });

  const WER = ['Frau Huber', 'Herr Demir', 'Familie Egger', 'Frau Novak', 'Herr Pichler', 'Familie Lang', 'Frau Adeyemi', 'Herr Strobl', 'Frau Ziegler', 'Herr Kovač'];
  const ORT = ['Gmunden', 'Wels', 'Steyr', 'Linz', 'Traun', 'Ried', 'Enns', 'Perg'];

  /** Auftrag aus der Liste zu einer spielbaren Baustelle machen. */
  function auftrag(id) {
    const x = FALL[id] || NEU[id], S = neueAnlage(x.anl);
    if (x.f) x.f.forEach((f) => brich(S, f));
    if (x.neu) {
      x.lose.forEach((k) => { S.k[k].roh = { a: 1, b: 1 }; Object.values(S.k[k].adern).forEach((a) => { a.a = a.b = null; }); });
      (x.einziehen || []).forEach((k) => { S.k[k].fehlt = 1; });
      if (x.st) Object.assign(S.b.UV, x.st);
      Anlagen[x.anl].boxen.forEach((b) => { if (b.art === 'uv') b.geraete.forEach((g) => { if (g.art === 'LS' || g.art === 'FI') S.b.UV[g.id] = 0; }); });
    }
    return Object.assign(S, { auf: id, wer: wahl(WER), wo: wahl(ORT), zeit: 0, material: 0, umsonst: 0, schlag: 0, offen: {} });
  }
  /** Zufallsauftrag: Kundenwort aus dem, was der Kunde wirklich merkt. */
  function ueberraschung(anl) {
    const z = zufall(anl);
    return Object.assign(z.S, { auf: 'zufall', klage: z.klage, warum: z.warum, n: z.n, wer: wahl(WER), wo: wahl(ORT), zeit: 0, material: 0, umsonst: 0, schlag: 0, offen: {} });
  }

  const ADER = { bn: 'braun', sw: 'schwarz', gr: 'grau', bl: 'blau', gg: 'grün-gelb', rt: 'rot' };
  /** Wo steckt der Unterschied zwischen heiler und kaputter Anlage? Für die Auflösung nach dem Duell. */
  function beschreibe(f, anl) {
    const A = Anlagen[anl], [t, x, y, e, w] = f, c = A.kabel.find((q) => q.id === x), n = (id) => A.box[id].name;
    const lt = c ? `Leitung ${n(c.von)} – ${n(c.nach)}` : '', wo = c ? n(e === 'a' ? c.von : c.nach) : '';
    if (t === 'ab') return `${wo}: Die Ader ${ADER[y]} (${lt}) steckt, hat aber keinen Kontakt.`;
    if (t === 'los') return `${wo}: Die Klemme der Ader ${ADER[y]} (${lt}) sitzt locker.`;
    if (t === 'leg') return `${wo}: Die Ader ${ADER[y]} (${lt}) sitzt ${w ? 'auf der falschen Klemme' : 'in keiner Klemme'}.`;
    if (t === 'bruch') return `${lt}: Die Ader ${ADER[y]} ist in der Wand unterbrochen.`;
    if (t === 'iso') return `${lt}: In der Wand berühren sich ${ADER[y]} und ${ADER[e]}.`;
    if (t === 'uv') return `Verteiler: ${x} ist defekt.`;
    if (t === 'd') return y.nass ? `${n(x)}: Es ist Wasser drin.` : y.npe ? `${n(x)}: Neutralleiter und Schutzleiter berühren sich.` : `${n(x)} ist defekt.`;
    if (t === 'gd') return `${n(x)}: Das angesteckte Gerät (${A.box[x].g.n}) ist defekt.`;
    return '';
  }

  /** Ein zufälliger Fehler, den man wirklich merkt. */
  function zufall(anl, versuche = 200) {
    const A = Anlagen[anl];
    for (let i = 0; i < versuche; i++) {
      const S = neueAnlage(anl), art = wahl(['ab', 'ab', 'tausch', 'tausch', 'bruch', 'iso', 'iso', 'los', 'd', 'd']), c = wahl(A.kabel), ad = c.adern.filter(([, a, b]) => a && b), [f, a, b] = wahl(ad), e = wahl(['a', 'b']);
      let l;
      if (art === 'ab') l = [['ab', c.id, f, e]];
      if (art === 'los') l = [['los', c.id, f, e, wahl([4, 7])]];
      if (art === 'bruch') l = [['bruch', c.id, f]];
      if (art === 'iso') { const g = wahl(ad.filter(([q]) => q !== f)); l = [['iso', c.id, f, g[0], wahl([0.4, 1500, 5000])]]; }
      if (art === 'tausch') { const g = wahl(ad.filter(([q]) => q !== f)), p = e === 'a' ? 1 : 2; if (g[p] === (e === 'a' ? a : b)) continue; l = [['leg', c.id, f, e, g[p]], ['leg', c.id, g[0], e, e === 'a' ? a : b]]; }
      if (art === 'd') {
        const x = wahl(A.boxen), d = { aus: { auf: 1 }, serie: { auf: 1 }, wechsel: { auf: 1 }, taster: { zu: 1 }, steck: wahl([{ nass: 4000 }, { npe: 0.3 }]), lampe: { tot: 1 }, bm: { tot: 1 }, motor: { koerper: 3000 }, herd: { koerper: 3500 } }[x.art];
        if (x.art === 'uv') { const g = wahl(x.geraete); l = [['uv', g.id, g.art === 'LS' ? { pol: g.pol === 3 ? ri(1, 3) : 1 } : { FI: { ia: 6 }, SR: { tot: 1 }, SCH: { hilf: 1 } }[g.art]]]; } else if (d) l = [[x.art === 'steck' && Math.random() < 0.5 ? 'gd' : 'd', x.id, d]];
        if (l && l[0][0] === 'gd') l[0][2] = { koerper: 4000 };
        if (!l) continue;
      }
      if (A.alt && l.some((q) => q[2] && q[2].npe)) continue;
      l.forEach((q) => brich(S, q));
      const m = Pruefung.alles(S).m, laie = [...new Set(m.map((x) => x.laie).filter(Boolean))];
      if (!laie.length) continue;
      return { S, f: l, m, klage: laie.slice(0, 2).join(' '), warum: l.map((q) => beschreibe(q, anl)).join(' '), n: A.n };
    }
    return null;
  }

  /** Teile: Preis und Minuten für den Tausch. */
  const TAUSCH = { aus: ['Schalter', 9], serie: ['Serienschalter', 12], wechsel: ['Wechselschalter', 10], kreuz: ['Kreuzschalter', 15], taster: ['Taster', 9], tk: ['Tasterkasten', 38], steck: ['Steckdose', 8], lampe: ['Lampe', 14], bm: ['Bewegungsmelder', 48], herd: ['Herdanschlussdose', 12], wallbox: ['Wallbox', 790], motor: ['Motor', 380], FI: ['FI-Schalter', 48], LS: ['Automat', 12], LS3: ['Automat dreipolig', 38], SR: ['Stromstoßschalter', 34], SCH: ['Schütz', 42] };

  window.Faelle = { FALL, NEU, TAUSCH, ADER, brich, auftrag, ueberraschung, zufall, beschreibe };
})();
