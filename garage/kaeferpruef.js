/* VW Käfer: welche Fehler und Prüfungen der anderen Autos zu ihm passen, dazu seine eigenen Prüfungen und Beschwerden.
   Das Feld kf am Fehler füttert die Messungen, siehe GESUND. Messwerte stehen darum nie von Hand in den Texten.
   Die Fehler stehen in kaeferfaelle.js, die Spiele in kaeferspiele.js. Alles über Trommelbremsen gilt auch für andere Autos und steht in trommelfaelle.js. */
(() => {
  const { luft } = Kaefer, zahl = (v, n = 1) => v.toFixed(n).replace('.', ',');

  // ---------- Was von den anderen passt ----------
  /* Kein Kühlwasser, kein Computer, keine Scheibenbremse, kein Kraftstofffilter: Das meiste gibt es an ihm nicht. Ein Fehler von anderswo kommt am Käfer darum nur vor, wenn er hier steht. */
  const PASST = new Set(`daempferleer nachspur vorspur blinkbirne blinkfassung blinkhebel blinkled blinkrelais blinkvorn blinkwasser kabelfeucht getrklaue2 getrring2 kupplseil schaltbuchse getraus getrdiff getrein getrrad3 getrzahn getrgabel getrklauen getrraste nabelos
    hageldelle hagelriss ausruecker kuppl_auf kuppl_oel kurbelrund kurbelschwer kurbelseil aufglanz auslauf bombe falschton flugrost gelbfleck klarab spachtellos vogelkot waschkratzer birne kurzschluss masse_licht stecker ritzelfest gummileck kastenzu nassfolie zuvieloel ablasstropf
    delle knick kratzklar kratztief bremsluft bremswasser hbz_innen schlauchleck schwellerflick schwellerflug schwellerloch nagel ventil spurstange daempferhinten restrost rostklappe rosttuer kreide steinschlag bremsbirne einfaden heckkurz heckmasse lampehinten zustark
    hitzeriss steinalt steinfeld steingut steininnen steinrand lenkradversatz spurschief stangekrumm vermessneu vermessspiel anlasser batterie motormasse armlose armschief blattalt parkkontakt stangeab wachsfilm wellefest wischsich wmotortot konus randstein schleichplatt
    hbseilriss hbseilrost radzylhinten backenglas trommelweit hbverstellt backenstaub federbruchtr trommelrund belaglose kappenriss laeuferbrand fruehdose`.split(/\s+/));
  Object.entries(FEHLER).forEach(([id, f]) => { if (PASST.has(id)) return; const alt = f.nur; f.nur = (c) => !luft(c) && (!alt || alt(c)); });
  ['kappenriss', 'laeuferbrand', 'fruehdose'].forEach((id) => { const f = FEHLER[id], alt = f.nur; f.nur = (c) => luft(c) || alt(c); }); // bisher nur am Golf II
  // Prüfungen, für die ihm etwas fehlt
  `felgenblick belag dicke schlag nabenschlag stabi einschlag dueseohr trimm spritdruck peilstab riemenab phase oszinw klappe schlaeuche kuehlerbild lueftertest abdruecken deckeltest co2 heizung plan klimadruck klimafahrt klimamenge sonden ladedruck ladeabdr verdreh iso zellen hvtemp klappentest klappenlicht
    pumpehoeren relaistausch riemenhoeren riemenwasser verbraucher rippenlehre riemenflucht rollendrehen kreidestrich luftstrom stufen gebstrom gebspannung frostschutz spaene kolbenhoehe kerztausch`.split(/\s+/).forEach((id) => { const p = PROBEN[id], alt = p.nur; p.nur = (c) => !luft(c) && (!alt || alt(c)); });
  ['kappeblick', 'vergaserblick', 'dosentest', 'blitzen'].forEach((id) => { const p = PROBEN[id], alt = p.nur; p.nur = (c) => luft(c) || alt(c); });

  /** Am Käfer gilt ein anderer Sollwert oder ein anderer gesunder Befund */
  const eigen = (pid, neu) => Object.entries(neu).forEach(([k, w]) => { const p = PROBEN[pid], alt = p[k]; if (k === 'soll' && typeof alt === 'string') p.buch = p.buch || alt; p[k] = (c, ...r) => { const x = luft(c) ? w : alt; return typeof x === 'function' ? x(c, ...r) : x; }; });
  eigen('kompression', { soll: 'Neu 7 bis 9 bar, unter 6 bar ist Schluss. Höchstens 2 bar Unterschied. Vorher das Ventilspiel einstellen und beim Messen voll Gas geben.', ok: '7,8 / 7,9 / 7,6 / 7,8 bar.' });
  eigen('verlust', { soll: 'Unter 10 % gut, über 20 % defekt. Zischt es im Auspuff: Auslassventil. Im Vergaser: Einlassventil. Im Öleinfüllstutzen: Kolbenringe.' });
  eigen('oeldruck', { soll: 'Warm bei 2000 U/min mindestens 2 bar. Im Leerlauf darf es unter 1 bar sein, die Lampe geht erst bei rund 0,3 bar an.', ok: 'Leerlauf 0,9 bar, 2000 U/min 2,8 bar.' });
  eigen('kwaxial', { soll: '0,07 bis 0,13 mm, über 0,15 mm ist Schluss. Man misst hinten an der Riemenscheibe.', ok: '0,10 mm.' });
  eigen('kaltstart', { soll: 'Er springt gleich an und dreht mit der Startautomatik etwas höher. Nach zwei Minuten beruhigt er sich.', ok: 'Springt an, dreht hoch, beruhigt sich.' });

  // ---------- Messwerte ----------
  /* spalt Kontaktabstand in mm · kontakt wie die Kontakte aussehen · zuend Grad vor dem oberen Totpunkt, negativ = danach · strahl, klick, benzin: 1 = kommt, 0 = nichts, .4 = schwach · reif 1 = Saugrohr vereist
     riemen Durchhang in mm, 0 = keiner da · klappen '' gut, 'zu' oder 'offen' = bewegen sich nicht · luft [links, rechts] Anteil der gesunden Kühlluft · bleche was fehlt · oelwarm °C nach 20 km
     df 1 = lädt, wenn man den Regler überbrückt · lampe welche im Tacho brennen · bogen Durchhang vom Kupplungsrohr in mm · pedal Spiel am Kupplungspedal in mm · reserve Druck im Reserverad */
  const GESUND = { spalt: .4, kontakt: '', zuend: 7.5, strahl: 1, klick: 1, benzin: 1, reif: 0, riemen: 14, klappen: '', luft: [1, 1], bleche: '', oelwarm: 88, df: 1, lampe: '', bogen: 35, pedal: 15, reserve: 2.2, sieb: '', heiz: '', zug: '', tropfen: '' };
  const werte = (j) => Object.assign({}, GESUND, ...Spiel.offene(j).map((v) => { const k = FEHLER[v.fehler].kf; return typeof k === 'function' ? k(v) : k || {}; }));
  const misst = (pid) => (c, v) => PROBEN[pid].befund(PROBEN[pid].mess(v.ganz || v), c);
  Object.assign(Kaefer, { werte, misst });
  { // Die Kontakte sehen im Bild so aus, wie man sie misst
    const t = SCENES.zvert.teile.find((x) => x.id === 'kontakte'); t.d = (c, j) => { const w = j && j.fehler ? werte(j) : GESUND; return Kaefer.kontakte(12.5 * w.spalt, w.kontakt === 'krater' ? '#3a3f42' : w.kontakt === 'fett' ? '#a08a52' : '#dfe5e7'); };
  }

  const KONTAKT = { '': 'Die Kontakte sind grau und eben.', funken: 'Sie sind grau verbrannt. Dreht der Anlasser, funkt es hell zwischen ihnen.', krater: 'Auf dem einen Kontakt sitzt ein kleiner Berg, im anderen ein Krater, beide sind blau verbrannt.', fett: 'Auf den Kontakten liegt ein Film aus Fett.' };
  const BLECH = { '': 'Alle Bleche sitzen, und rundherum liegt der Gummi an.', unten: 'Unter den Zylindern 3 und 4 fehlt das Leitblech, man sieht direkt auf die Rippen.', gummi: 'Der Gummi rund um den Motor hängt auf einer Seite herunter. Dort kommt die heiße Luft vom Auspuff herauf.' };
  const neu = (o) => Object.values(o).forEach((p) => { p.nur = luft; if (p.befund) p.mess = p.mess || werte; });
  const EIGENE = {
    // Zündung
    kontaktblick: { name: 'Unterbrecherkontakte ansehen und Abstand messen', min: 6, spiel: 'kontaktabstand', tool: 'lineal', need: ['motor.vlaeufer'], soll: 'Steht der Hebel genau auf der Nockenspitze, passt die Lehre mit 0,40 mm saugend durch. Die Kontakte sind grau, eben und trocken.', befund: (d) => `${d.spalt < .03 ? 'Auf der Nockenspitze berühren sie sich noch immer.' : `Auf der Nockenspitze ${zahl(d.spalt, 2)} mm Abstand.`} ${KONTAKT[d.kontakt]}` },
    statischtest: { name: 'Zündzeitpunkt mit der Prüflampe suchen', min: 8, spiel: 'statisch', soll: 'Zündung an, Motor von Hand drehen. Sobald die Kontakte öffnen, geht die Lampe an. Das soll 7,5° vor dem oberen Totpunkt sein: Die Kerbe der Riemenscheibe steht dann genau an der Fuge vom Motorgehäuse.', befund: (d) => (d.spalt < .03 ? 'Die Lampe bleibt dunkel, wie weit man den Motor auch dreht.' : Math.abs(d.zuend - 7.5) < 1.5 ? `Die Lampe geht an, wenn die Kerbe an der Fuge steht: ${zahl(d.zuend)}° vor dem oberen Totpunkt.` : `Die Lampe geht ${zahl(Math.abs(d.zuend), 0)}° ${d.zuend > 0 ? 'vor' : 'nach'} dem oberen Totpunkt an. Das ist zu ${d.zuend > 7.5 ? 'früh' : 'spät'}.`) },
    // Vergaser und Benzin
    strahlblick: { name: 'Von oben in den Vergaser schauen und Gas geben, Motor aus', min: 3, need: ['motor.luftfilter'], soll: 'Bei jedem Druck aufs Gas spritzt sofort ein kräftiger Strahl in den Schacht.', befund: (d) => (d.strahl > .8 ? 'Ein kräftiger Strahl, bei jedem Druck.' : d.strahl ? 'Erst nichts, dann ein paar Tropfen.' : 'Es kommt gar nichts.') },
    ventilklick: { name: 'Zündung ein und aus, am Vergaser horchen', min: 2, soll: 'Bei jedem Einschalten klickt das kleine Ventil am Vergaser. Es gibt die Leerlaufdüse frei.', befund: (d) => (d.klick ? 'Klick. Jedes Mal.' : 'Kein Klick. Am Kabel liegen aber 12 Volt an.') },
    benzinglas: { name: 'Benzinschlauch in ein Glas halten, Anlasser drehen', min: 6, soll: 'Bei jeder zweiten Umdrehung schießt ein kräftiger Stoß ins Glas, ohne Blasen.', befund: (d) => (d.benzin === 1 ? 'Kräftige Stöße, keine Blasen.' : d.benzin === 'blasen' ? 'In jedem Stoß sind Luftblasen.' : d.benzin ? 'Nur ein dünnes Rinnsal.' : 'Es kommt kein Tropfen.') },
    eisblick: { name: 'Nach der Fahrt das Saugrohr anfassen', min: 15, muss: 'fahren', soll: 'In der Mitte wird es handwarm. Dafür zweigt ein dünnes Rohr heißes Abgas ab und führt es unter dem Vergaser vorbei.', befund: (d) => (d.reif ? 'Eiskalt, und rund um den Vergaser sitzt weißer Reif.' : 'Handwarm, kein Reif.') },
    tropfnase: { name: 'Tropfen auf die Finger nehmen und riechen', min: 3, soll: 'Motoröl ist dunkel und riecht nach Garage. Getriebeöl ist dick und stinkt nach Schwefel. Benzin verdunstet, bevor man lang nachdenkt.', befund: (d) => d.tropfen || 'Dunkles, dünnes Motoröl.' },
    // Kühlluft
    keilriemen: { name: 'Keilriemen mit dem Daumen durchdrücken', min: 3, spiel: 'distanz', soll: 'In der Mitte gibt er 11 bis 15 mm nach. Er treibt Lichtmaschine und Lüfterrad zugleich.', befund: (d) => (d.riemen ? `Er gibt ${d.riemen} mm nach.` : 'Da ist keiner mehr. Unten im Blech liegen schwarze Fetzen.') },
    klappenblick: { name: 'Die Luftklappen beobachten, kalt und warm', min: 20, muss: 'laufen', soll: 'Kalt sind sie fast zu, damit der Motor schnell warm wird. Nach einer Viertelstunde stehen sie ganz offen.', befund: (d) => (d.klappen === 'zu' ? 'Kalt zu. Nach zwanzig Minuten noch immer zu.' : d.klappen === 'offen' ? 'Schon kalt stehen sie ganz offen, und dabei bleibt es.' : 'Kalt zu, nach einer Viertelstunde offen.') },
    luftfuehlen: { name: 'Hand unter den Motor halten, wo die Luft herauskommt', min: 4, muss: 'laufen', soll: 'Links und rechts bläst es gleich kräftig heraus. Wo wenig kommt, werden die Zylinder heiß.', befund: ({ luft: [a, b] }) => (a > .8 && b > .8 ? 'Links und rechts gleich kräftig.' : a < .1 && b < .1 ? 'Es kommt überhaupt nichts.' : a < .7 && b < .7 ? 'Auf beiden Seiten kommt nur ein Hauch.' : `${a < b ? 'Links' : 'Rechts'} kommt kaum etwas, ${a < b ? 'rechts' : 'links'} bläst es kräftig.`) },
    blechblick: { name: 'Leitbleche und Gummi rund um den Motor absuchen', min: 5, soll: 'Oben ist der Motorraum kühl, unten heiß. Bleche und ein Gummi trennen beides. Jede Lücke saugt heiße Luft an.', befund: (d) => BLECH[d.bleche] },
    oeltemp: { name: 'Öltemperatur nach 20 Kilometern messen', min: 20, tool: 'infra', muss: 'fahren', soll: 'Am Ölsieb 80 bis 100 °C. Über 120 °C trägt der Schmierfilm nicht mehr.', befund: (d) => (d.oelwarm > 140 ? `Du brichst ab: ${d.oelwarm} °C nach fünf Minuten.` : `${d.oelwarm} °C.`) },
    limaohr: { name: 'Motor eine halbe Minute ohne Keilriemen laufen lassen', min: 6, muss: 'riemenab', soll: 'Ist das Geräusch weg, kam es von der Lichtmaschine oder vom Lüfterrad. Länger darf er so nicht laufen: Ohne Riemen kühlt nichts.', ok: 'Kein Unterschied zu vorher.' },
    // Motor
    siebblick: { name: 'Ölsieb ansehen, Magnet darüberziehen', min: 6, need: ['oel.sieb'], altteil: 1, soll: 'Ein wenig dunkler Schlamm ist normal. Einen Ölfilter hat er nicht, das grobe Sieb ist alles.', befund: (d) => d.sieb || 'Ein wenig dunkler Schlamm, nichts am Magneten.' },
    // Strom
    reglertest: { name: 'Regler überbrücken: DF kurz an D+ halten', min: 6, tool: 'multi', muss: 'laufen', soll: 'Die Spannung steigt sofort über 15 V. Dann kann die Lichtmaschine laden, und der Regler hindert sie. Höchstens zwei Sekunden, sonst kocht die Batterie.', befund: (d) => (d.df ? 'Sofort 15,6 V.' : 'Es bleibt bei 12,1 V.') },
    ladelampe: { name: 'Zündung ein und Motor starten, dabei den Tacho anschauen', min: 3, muss: 'laufen', soll: 'Zündung ein: Ladelampe und Öllampe leuchten. Läuft der Motor, gehen beide aus. Die Lämpchen stecken hinten im Tacho, man kommt vom Kofferraum aus hin.', befund: (d) => (d.lampe === 'dunkel' ? 'Zündung ein: Nur die Öllampe leuchtet. Die Ladelampe bleibt dunkel, von Anfang an.' : d.lampe === 'glimmt' ? 'Zündung ein: Beide leuchten. Der Motor läuft, und die Ladelampe glimmt weiter.' : 'Zündung ein: Beide leuchten. Der Motor läuft: Beide sind aus.') },
    bankblick: { name: 'Rückbank anheben und hineinschauen', min: 3, soll: 'Rechts sitzt die Batterie unter einer Abdeckung. Die ist wichtig: Darüber sind die Stahlfedern vom Sitz.', ok: 'Die Abdeckung sitzt, die Pole sind sauber.' },
    reserverad: { name: 'Vorn im Kofferraum: Druck im Reserverad prüfen', min: 4, soll: 'Über 2 bar. Mit seiner Luft spritzt der Scheibenwascher, eine Pumpe gibt es nicht. Unter 1,8 bar sperrt ein Ventil, damit das Rad noch zum Fahren reicht.', befund: (d) => `${zahl(d.reserve)} bar.` },
    // Heizung
    heizluft: { name: 'Heizung ganz auf, fühlen und riechen', min: 12, soll: 'Nach ein paar Kilometern kommt es vorn und hinten warm heraus, und es riecht nach nichts.', befund: (d) => d.heiz || 'Warm, und es riecht nach nichts.' },
    zugblick: { name: 'Heizhebel ziehen, unten auf die Klappen schauen', min: 4, soll: 'Beide Hebel an den Heizbirnen gehen mit, auf und wieder zu.', befund: (d) => d.zug || 'Beide gehen auf und wieder zu.' },
    // Kupplung
    pedalspiel: { name: 'Spiel am Kupplungspedal messen', min: 3, soll: '10 bis 20 mm, bis man den Widerstand spürt. Ohne Spiel liegt das Ausrücklager dauernd an, und die Kupplung rutscht.', befund: (d) => (d.pedal > 60 ? 'Es fällt ohne Widerstand bis zum Boden.' : d.pedal ? `${d.pedal} mm.` : 'Gar keines, es drückt sofort gegen den Fuß.') },
    bowdenblick: { name: 'Von unten den Bogen am Kupplungsrohr messen', min: 6, soll: 'Das Rohr vor dem Getriebe soll 25 bis 45 mm durchhängen. Dieser Bogen bremst das Seil ein wenig, und die Kupplung greift sanft.', befund: (d) => (d.bogen > 5 ? `Es hängt ${d.bogen} mm durch.` : 'Es ist gerade gespannt wie eine Saite.') },
    // Bremse vorn
    trommelmassv: { name: 'Bremstrommel vorn ausmessen', min: 12, tool: 'innenmess', need: ['rad.trommel'], altteil: 1, mess: Trommel.werte, soll: (c) => PROBEN.trommelmass.soll(c), buch: 'Wie hinten: Die Verschleißgrenze ist eingegossen, über Kreuz höchstens 0,1 mm Unterschied.', befund: (d, c) => { const m = Trommel.T(c).d[0] + d.weitv; return `${zahl(m)} mm${d.rundv ? `, über Kreuz aber ${zahl(m + d.rundv)} mm. Sie ist unrund.` : ', rundherum gleich.'}`; } },
  };
  neu(EIGENE); Object.assign(PROBEN, EIGENE);

  // ---------- Beschwerden ----------
  const auch = (id, ...proben) => KLAGEN[id].proben.push(...proben.filter((p) => !KLAGEN[id].proben.includes(p))), offenFuer = (...l) => l.forEach((id) => { const alt = KLAGEN[id].nur; KLAGEN[id].nur = (c) => luft(c) || alt(c); });
  offenFuer('stottert', 'oeldruck', 'pfeift', 'schlaegt', 'brummt');
  { const alt = KLAGEN.ruckelt.nur; KLAGEN.ruckelt.nur = (c) => !luft(c) && alt(c); } // Motorleuchte hat er keine, bei ihm heißt es „Stottert“
  auch('startetnicht', 'ladelampe', 'limaplus', 'reglertest', 'keilriemen', 'bankblick', 'funke', 'kontaktblick', 'vergaserblick', 'kaltstart'); auch('stottert', 'kontaktblick', 'statischtest', 'strahlblick', 'ventilklick', 'eisblick', 'zylstill', 'kompression', 'verlust', 'ventilspiel', 'oeltemp', 'tropfnase', 'benzinglas');
  auch('feucht', 'kontaktblick'); auch('geht_aus', 'funke', 'spulohm', 'benzinglas', 'tropfnase', 'oelstand', 'kontaktblick'); auch('oelleck', 'tropfnase', 'blechblick'); auch('oeldruck', 'siebblick', 'oeltemp'); auch('pfeift', 'limaohr', 'keilriemen');
  auch('tickert', 'zylstill'); auch('klopft', 'statischtest'); auch('oelfresser', 'zylstill'); auch('laut', 'heizluft'); auch('kupplung', 'pedalspiel', 'bowdenblick', 'motorkipp', 'tropfnase'); auch('inspektion', 'ventilspiel', 'kontaktblick', 'statischtest', 'siebblick'); auch('getrkratzt', 'pedalspiel'); auch('wischer', 'reserverad'); auch('pedal', 'handzug');
  auch('rubbeln', 'trommelmassv', 'handzug'); auch('zieht', 'raddreh', 'bremslecks'); auch('handbremse', 'tropfnase'); auch('getrtot', 'seilzug'); auch('motorfest', 'keilriemen'); auch('poltertheck', 'raddrehen'); auch('service', 'siebblick', 'tropfnase');
  for (const k of ['mager', 'heiss', 'klima', 'kat', 'wasserweg', 'beschlag', 'geblaese']) { const alt = KLAGEN[k].nur; KLAGEN[k].nur = (c) => !luft(c) && alt(c); } // kein Steuergerät, kein Wasser, keine Klimaanlage und kein Gebläse im Innenraum

  Object.assign(KLAGEN, {
    zuheiss: { lvl: 2, kurz: 'Motor wird zu heiß', nur: luft, sagt: ['Nach einer halben Stunde Autobahn riecht es nach heißem Öl, und die Öllampe flackert.', 'Am Berg wird er immer langsamer, und hinten knistert es, wenn ich ihn abstelle.'],
      proben: ['keilriemen', 'klappenblick', 'luftfuehlen', 'blechblick', 'oeltemp', 'statischtest', 'blitzen', 'kerzenbild', 'ladelampe', 'oelstand', 'uv', 'probefahrt'], offen: 'Er fährt. Aber am Berg riecht es hinten noch immer nach heißem Öl.',
      buch: 'Der Käfer hat kein Kühlwasser und keine Anzeige dafür. Seine Kühlung ist ein Lüfterrad auf der Welle der Lichtmaschine, und beide treibt derselbe Keilriemen. Reißt er, brennt die Ladelampe, und zugleich steht die Kühlung. Dann hält man sofort an. Der Gebläsekasten schickt die Luft links über den Ölkühler und über alle vier Zylinder. Luftklappen halten den kalten Motor warm, ein Balg unter den Zylindern öffnet sie, sobald es heiß wird. Bleche und ein Gummi trennen oben von unten, damit er nicht die Hitze vom eigenen Auspuff ansaugt. Dazu kommt, was jeden Motor heiß macht: zu frühe Zündung, zu mageres Gemisch, zu wenig Öl. Denn gekühlt wird er auch vom Öl.' },
    heizkalt: { lvl: 1, kurz: 'Heizung macht Ärger', nur: luft, sagt: ['Im Käfer friert man, das weiß jeder. Aber so arg war es noch nie.', 'Mit der Heizung stimmt etwas nicht. Meine Beifahrerin steigt nicht mehr ein.'],
      proben: ['heizluft', 'zugblick', 'luftfuehlen', 'rauchaus', 'uv', 'klappenblick', 'abgasblick', 'probefahrt'], offen: 'Er fährt. Nur mit der Heizung ist es noch immer ein Kreuz.',
      buch: 'Warmes Wasser für die Heizung gibt es im Käfer nicht. Er schickt einen Teil der Kühlluft durch zwei Heizbirnen, das sind Blechmäntel um die heißen Auspuffrohre. Klappen lassen sie ins Auto oder ins Freie, bewegt werden sie mit Seilzügen vom Hebel neben der Handbremse. Die warme Luft läuft dann durch die hohlen Schweller nach vorn. Das ist einfach, hat aber einen Haken: Ist ein Rohr in der Birne durchgerostet, kommt Abgas mit. Kohlenmonoxid riecht man nicht, man wird nur müde. Bei Abgasgeruch im Auto fährt man darum mit offenem Fenster heim und repariert zuerst das. Tropft Öl auf die Birnen, stinkt es verbrannt, das ist lästig, aber weniger gefährlich.' },
  });
})();
