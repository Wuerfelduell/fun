/* Daten: Mängel, Werkzeug, Arbeiten, Auftragsarten, Handbuch.
   Die Zahlen sind gerundete Praxis- und Normwerte, die Quellen stehen in der README. */
(() => {
  const { rnd, ri, wahl, zahl } = Hand;

  /** t Titel, w warum das zählt, k Kosten der Nachbesserung in €, bei: womit man es selbst findet (siehe art in ARBEIT). */
  const MANGEL = {
    // Rohbau
    frost: { t: 'Fundament nicht frostfrei', w: 'Der Boden friert bis etwa 80 cm tief. Wasser darin dehnt sich aus und hebt ein flacheres Fundament jeden Winter ein Stück an.', k: 1800, bei: 'mass' },
    sohle: { t: 'Gründungssohle uneben', w: 'Wo zu tief gegraben wurde, wird die Platte dicker und der Beton teurer. Aufgefüllter Boden gibt später nach.', k: 350, bei: 'mass' },
    gasleitung: { t: 'Leitung beim Baggern erwischt', w: 'Vor dem Graben kommt der Leitungsplan, und in der Nähe der Leitung gräbt man von Hand. Der Plan stimmt oft nur auf ein paar Dezimeter.', k: 600, bei: 'nie' },
    deckung: { t: 'Zu wenig Beton über dem Stahl', w: 'Im Erdreich braucht die Bewehrung 35 mm Betondeckung. Mit weniger erreicht Feuchtigkeit den Stahl, er rostet und sprengt den Beton ab.', k: 900, bei: 'nie' },
    deckungviel: { t: 'Bewehrung liegt zu hoch', w: 'Der Stahl muss dort liegen, wo der Beton gezogen wird. Mit viel zu großen Abstandhaltern verliert die Platte Tragkraft.', k: 700, bei: 'nie' },
    verwaessert: { t: 'Beton verwässert', w: 'Jeder Liter Wasser extra macht den Beton schwächer und rissiger, und das Transportbetonwerk haftet nicht mehr. Weicher wird Beton mit Fließmittel.', k: 1500, bei: 'nie' },
    kiesnest: { t: 'Kiesnester im Beton', w: 'Ohne Rütteln bleiben Luft und lose Steine zurück. Dort trägt der Beton nicht und lässt Wasser durch. Eintauchen, bis keine großen Blasen mehr kommen, dann eine Flaschenbreite weiter.', k: 900, bei: 'blick' },
    entmischt: { t: 'Beton entmischt', w: 'Zu lange an einer Stelle gerüttelt sinken die Steine ab und oben steht Zementschlämme. Die Oberfläche sandet später.', k: 500, bei: 'blick' },
    schwindriss: { t: 'Schwindrisse in der Platte', w: 'Frischer Beton darf nicht austrocknen. Folie drüber oder feucht halten, mindestens ein paar Tage.', k: 600, bei: 'blick' },
    jungbeton: { t: 'Beton zu früh belastet', w: 'Nach einem Tag hat Beton nur einen Bruchteil seiner Festigkeit. Vor den ersten Mauern gibt man ihm mindestens drei Tage, voll fest ist er nach 28.', k: 900, bei: 'nie' },
    sperre: { t: 'Keine Sperre gegen aufsteigende Feuchte', w: 'Stein saugt Wasser aus der Platte nach oben. Unter die erste Schicht gehört eine Mauersperrbahn. Dünne Baufolie reißt beim Mauern und zählt nicht.', k: 2600, bei: 'nie' },
    bindung: { t: 'Überbindung zu klein', w: 'Die Stoßfugen zweier Schichten müssen mindestens 0,4 × Steinhöhe auseinanderliegen, bei 24,9 cm hohen Steinen also 10 cm. Sonst reißt die Wand entlang der Fugen.', k: 1200, bei: 'blick' },
    steinschief: { t: 'Steine nicht in der Waage', w: 'Planziegel haben nur 1 mm Mörtel dazwischen. Der kann nichts ausgleichen, der Fehler wächst mit jeder Schicht.', k: 500, bei: 'mass' },
    durchhang: { t: 'Decke hängt durch', w: 'Eine Betondecke verformt sich dauerhaft, wenn die Stützen zu früh weg sind. Die Schalung darf bald runter, Hilfsstützen bleiben etwa vier Wochen.', k: 1900, bei: 'mass' },
    lotschnitt: { t: 'Sparren passen am First nicht', w: 'Der Lotschnitt hat, rechtwinklig zum Holz gemessen, genau den Winkel der Dachneigung. Sonst klafft der First.', k: 500, bei: 'blick' },
    kervetief: { t: 'Kerve zu tief', w: 'Die Kerve nimmt dem Sparren Höhe, und die Höhe zählt für die Tragkraft im Quadrat. Als Faustregel bleibt mindestens drei Viertel stehen.', k: 900, bei: 'mass' },
    kerveflach: { t: 'Sparren liegt kaum auf', w: 'Ohne ausreichende Kerve steht der Sparren nur auf einer Kante und drückt sich ins Holz.', k: 400, bei: 'mass' },
    lattweite: { t: 'Lattweite passt nicht zum Ziegel', w: 'Zu weit, und Regen läuft unter die Überdeckung. Zu eng, und die Falze liegen aufeinander auf.', k: 1100, bei: 'mass' },
    lattrest: { t: 'Lattung geht oben nicht auf', w: 'Strecke durch eine ganze Zahl von Reihen teilen. Die Zahl so wählen, dass die Lattweite im Bereich des Ziegels liegt.', k: 600, bei: 'blick' },
    ziegelriss: { t: 'Gerissene Ziegel im Dach', w: 'Im Winter friert der Riss auf, dann regnet es rein. Vor dem Verlegen ansehen und abklopfen.', k: 300, bei: 'blick' },
    // Fassade und Fenster
    uwert: { t: 'Dämmung zu dünn', w: 'Wer eine Außenwand neu dämmt, muss auf U = 0,24 W/(m²K) kommen. Rechnung: Dicke = λ × (1/U neu − 1/U alt).', k: 2400, bei: 'nie' },
    klebearm: { t: 'Zu wenig Kleber auf den Dämmplatten', w: 'Mindestens 40 % der Fläche müssen kleben. Der Sog bei Sturm zieht sonst an den Platten.', k: 1300, bei: 'nie' },
    kamin: { t: 'Luft strömt hinter der Dämmung', w: 'Ohne geschlossenen Randwulst zieht kalte Luft wie in einem Kamin hinter den Platten hoch. Die Dämmung bringt dann fast nichts, und im Brandfall ist das gefährlich.', k: 1600, bei: 'blower' },
    gewebe: { t: 'Gewebe liegt falsch', w: 'Das Armierungsgewebe gehört ins obere Drittel der Mörtelschicht. Direkt auf der Dämmplatte hält es keine Risse auf.', k: 1200, bei: 'nie' },
    fenstermass: { t: 'Fenster in falscher Größe bestellt', w: 'Rundum braucht es 10 bis 15 mm Luft zum Ausrichten und Abdichten. Rahmenmaß ist Öffnung minus zwei Mal Fuge.', k: 700, bei: 'blick' },
    fensterschief: { t: 'Fenster schließt nicht sauber', w: 'Steht der Rahmen schief, fällt der Flügel von selbst auf oder zu, und die Dichtung liegt nicht an. Mehr als 1,5 mm sollten es nicht sein.', k: 350, bei: 'mass' },
    nurschaum: { t: 'Fensterfuge nur ausgeschäumt', w: 'Schaum dämmt, aber er dichtet auf Dauer weder Luft noch Schlagregen. Innen und außen gehört ein Dichtband drauf.', k: 600, bei: 'blower' },
    dampfaussen: { t: 'Fensterfuge außen dichter als innen', w: 'Regel: innen dichter als außen. Sonst kommt feuchte Raumluft in die Fuge und nicht mehr heraus, und es schimmelt.', k: 700, bei: 'nie' },
    // Bad und Boden
    asbest: { t: 'Asbest ohne Schutz herausgerissen', w: 'Bodenplatten und schwarzer Kleber aus der Zeit vor 1993 können Asbest enthalten. Erst eine Probe ins Labor, dann macht das eine Fachfirma mit Schleuse und Unterdruck. So ist die ganze Wohnung belastet.', k: 4200, bei: 'nie' },
    gefaelle: { t: 'Abfluss mit zu wenig Gefälle', w: 'Unbelüftete Anschlussleitungen brauchen mindestens 1 cm je Meter. Darunter bleibt alles liegen.', k: 900, bei: 'mass' },
    sack: { t: 'Wassersack im Abflussrohr', w: 'In der Senke steht immer Wasser. Dort setzt sich Fett und Haar ab, bis alles dicht ist.', k: 1000, bei: 'mass' },
    steil: { t: 'Abfluss zu steil', w: 'Über 5 cm je Meter läuft das Wasser den festen Stoffen davon und lässt sie liegen.', k: 700, bei: 'mass' },
    ungepresst: { t: 'Verbindung nicht verpresst', w: 'Der Dichtring hält eine Zeit lang auch so. Irgendwann rutscht das Rohr heraus, meistens nachts. Deshalb wird vor dem Zumachen mit Druck geprüft.', k: 3500, bei: 'druck' },
    einsteck: { t: 'Rohr nicht tief genug eingesteckt', w: 'Die Pressbacke erwischt dann nur das Rohrende. Einstecktiefe vorher anzeichnen, dann sieht man es.', k: 1400, bei: 'druck' },
    rohrgrat: { t: 'Dichtring vom Grat beschädigt', w: 'Der scharfe Sägegrat schneidet beim Einstecken in den Dichtring. Innen und außen entgraten.', k: 1200, bei: 'druck' },
    rand: { t: 'Schallbrücke am Estrichrand', w: 'Berührt der Estrich die Wand, hört man unten jeden Schritt. Außerdem fehlt ihm der Platz zum Ausdehnen.', k: 1400, bei: 'nie' },
    uneben: { t: 'Estrich uneben', w: 'Auf 2 m Messstrecke sind um die 4 mm noch in Ordnung. Darüber federt der Belag und Fliesen stehen über.', k: 700, bei: 'mass' },
    estrichduenn: { t: 'Estrich zu dünn', w: 'Auf weicher Dämmung braucht er rund 45 mm, sonst bricht er unter dem Schrank durch.', k: 1500, bei: 'mass' },
    restfeuchte: { t: 'Belag auf nassem Estrich', w: 'Zementestrich muss unter 2,0 CM-% sein, mit Fußbodenheizung unter 1,8. Darunter gefangene Feuchte wellt Dielen und löst Kleber. Als Faustregel braucht er für die ersten 4 cm eine Woche je Zentimeter, danach deutlich länger.', k: 2600, bei: 'nie' },
    band: { t: 'Ecke ohne Dichtband', w: 'In der Ecke bewegt sich das Haus. Die Dichtmasse allein reißt dort, das Band überbrückt den Riss.', k: 2800, bei: 'nie' },
    manschette: { t: 'Rohrdurchführung undicht', w: 'An jedem Rohr, das durch die Abdichtung kommt, gehört eine Manschette in die frische Dichtmasse.', k: 2200, bei: 'nie' },
    schicht: { t: 'Abdichtung zu dünn', w: 'Zwei Schichten sind Pflicht, die zweite erst, wenn die erste trocken ist. Deshalb haben die Schichten oft zwei Farben: So sieht man Lücken.', k: 2000, bei: 'nie' },
    zahnung: { t: 'Zahnkelle zu fein', w: 'Je größer die Fliese, desto tiefer die Zahnung. Kleine Wandfliesen 6 mm, bis 30 × 60 etwa 8 mm, ab 30 × 60 dann 10 mm. Sonst fehlt Kleber unter der Fliese.', k: 700, bei: 'klopf' },
    kleber: { t: 'Falscher Fliesenkleber', w: 'Dispersionskleber trocknet an der Luft. Zwischen Abdichtung und Fliese kommt keine Luft hin, und in der Dusche weicht er wieder auf.', k: 1700, bei: 'nie' },
    streifen: { t: 'Schmale Streifen am Rand', w: 'Das Raster verschieben, bis links und rechts gleich große Stücke liegen. Schmale Streifen brechen beim Schneiden und sehen nach Notlösung aus.', k: 250, bei: 'blick' },
    hohl: { t: 'Fliesen liegen hohl', w: 'In den Hohlräumen sammelt sich in der Dusche Wasser, und auf dem Boden bricht die Fliese. Im Nassbereich soll fast die ganze Fläche Kleber haben.', k: 800, bei: 'klopf' },
    eckfuge: { t: 'Ecken falsch geschlossen', w: 'Wo zwei Flächen zusammenstoßen, muss die Fuge elastisch sein. Mörtel reißt, Acryl verträgt kein Dauernass. Also Sanitärsilikon.', k: 500, bei: 'blick' },
    fugenloch: { t: 'Lücke in der Silikonfuge', w: 'Durch das kleinste Loch läuft bei jedem Duschen Wasser.', k: 350, bei: 'blick' },
    wulstfuge: { t: 'Dicke Silikonwülste', w: 'Zu langsam gezogen. Auf dem breiten Rand bleibt Wasser stehen und es wird schwarz.', k: 150, bei: 'blick' },
    dehnfuge: { t: 'Kein Platz am Rand', w: 'Holz wird im Sommer breiter. Ohne 10 bis 15 mm Luft zur Wand hebt sich der Boden in der Mitte.', k: 900, bei: 'nie' },
    fugebreit: { t: 'Lücke unter der Sockelleiste sichtbar', w: 'Die Leiste deckt etwa 2 cm. 10 bis 15 mm Wandabstand reichen.', k: 250, bei: 'blick' },
    versatz: { t: 'Dielen mit zu wenig Versatz', w: 'Liegen die Querstöße zweier Reihen näher als etwa 40 cm beieinander, geht die Klickverbindung auf.', k: 500, bei: 'blick' },
    stummel: { t: 'Zu kurze Dielenstücke', w: 'Stücke unter etwa 30 cm kippeln und brechen aus der Verbindung.', k: 250, bei: 'blick' },
    // Strom
    schraeg: { t: 'Leitung schräg verlegt', w: 'Leitungen laufen nur waagerecht und senkrecht. Schräg rechnet niemand damit, und der nächste Dübel trifft.', k: 600, bei: 'emess' },
    zone: { t: 'Leitung außerhalb der Installationszone', w: 'Waagerecht 15 bis 45 cm unter der Decke oder über dem Boden, senkrecht 10 bis 30 cm neben Türen, Fenstern und Ecken. Zu einer Steckdose geht es senkrecht aus der nächsten Zone.', k: 500, bei: 'emess' },
    rohrtreffer: { t: 'Wasserrohr angefräst', w: 'Vor dem Fräsen mit dem Ortungsgerät über die Wand gehen. Besonders über und unter Waschbecken und Heizkörpern.', k: 500, bei: 'blick' },
    pefalsch: { t: 'Schutzkontakt falsch angeschlossen', w: 'Am Schutzkontakt darf nur der Schutzleiter liegen. Bei Altbauten sagt die Farbe nichts: Bis 1965 war Rot der Schutzleiter und Grau der Neutralleiter. Freigeschaltet mit dem Ohmmeter gegen die Erdungsschiene messen.', k: 1500, bei: 'emess' },
    unterspannung: { t: 'Unter Spannung gearbeitet', w: 'Die Reihenfolge rettet Leben: freischalten, gegen Wiedereinschalten sichern, Spannungsfreiheit feststellen. Welcher Schalter der richtige ist, zeigt nur das Messgerät.', k: 900, bei: 'nie' },
    ungesichert: { t: 'Nicht gegen Wiedereinschalten gesichert', w: 'Schloss und Schild an den Verteiler. Sonst schaltet jemand ein, der nur Licht im Keller will.', k: 300, bei: 'nie' },
    nichtgeprueft: { t: 'Spannungsfreiheit nicht gemessen', w: 'Nach dem Abschalten noch einmal messen, und zwar an der Dose selbst, von Ader zu Ader. Die Beschriftung im Verteiler stimmt oft nicht.', k: 300, bei: 'nie' },
    // Wand und Trockenbau
    wellig: { t: 'Wand wellig', w: 'Im Streiflicht sieht man jede Beule, und Schränke stehen ab. Lange, flache Züge in wechselnder Richtung ziehen die Fläche eben.', k: 450, bei: 'mass' },
    haftung: { t: 'Putz haftet nicht', w: 'Saugt der Untergrund das Wasser sofort weg, verdurstet der Putz und fällt später in Platten ab. Erst grundieren oder vornässen. Glatter Beton braucht dagegen eine Haftbrücke.', k: 1100, bei: 'klopf' },
    feuchtputz: { t: 'Auf feuchtem Putz gestrichen', w: 'Putz trocknet ungefähr 1 mm am Tag. Farbe davor sperrt das Wasser ein, sie blättert oder es schimmelt.', k: 700, bei: 'nie' },
    feuchtspachtel: { t: 'Auf nassem Spachtel gestrichen', w: 'Fugenspachtel braucht etwa einen Tag. Vorher zieht die Rolle ihn wieder auf und die Naht zeichnet sich ab.', k: 300, bei: 'nie' },
    kreidet: { t: 'Farbe blättert ab', w: 'Der alte Anstrich hat beim Wischen gekreidet. Darauf hält nichts. Abwaschen und mit Tiefgrund festigen.', k: 600, bei: 'nie' },
    fleckig: { t: 'Farbe deckt nicht', w: 'Der alte Ton scheint durch. Die Rolle öfter nachladen oder nach dem Trocknen ein zweites Mal streichen.', k: 250, bei: 'blick' },
    ansatz: { t: 'Ansätze in der Farbe', w: 'Wer in halb trockene Farbe rollt, bekommt sichtbare Streifen. Die Fläche in einem Zug streichen, immer an der nassen Kante weiter.', k: 250, bei: 'blick' },
    schallband: { t: 'Trennwand überträgt Schall', w: 'Unter die Schienen gehört ein weiches Trennwandband. Ohne das hört man durch Boden und Decke jedes Wort.', k: 700, bei: 'nie' },
    achsmass: { t: 'Ständer im falschen Abstand', w: 'Die Platte ist 125 cm breit, ihre Kante muss auf einem Profil liegen. Deshalb 62,5 cm von Mitte zu Mitte, und zwar immer vom selben Rand gemessen.', k: 700, bei: 'mass' },
    schraubweit: { t: 'Zu wenig Schrauben in der Platte', w: 'An der Wand höchstens 25 cm Abstand, an der Decke 17 cm.', k: 300, bei: 'mass' },
    schraubtief: { t: 'Schrauben durch den Karton gedreht', w: 'Die Kraft hält der Karton. Ist er durch, hält die Schraube nur noch Gips.', k: 300, bei: 'blick' },
    schraubhoch: { t: 'Schraubenköpfe stehen vor', w: 'Der Spachtel bleibt daran hängen, und die Köpfe drücken durch die Farbe.', k: 150, bei: 'blick' },
    // Abbruch
    tragend: { t: 'Tragende Wand ohne Abfangung geöffnet', w: 'Dicke Wand, voller Klang, Deckenbalken enden darauf: Sie trägt. Dann braucht es einen Statiker, Stützen auf beiden Seiten und einen Träger, bevor der erste Stein fällt.', k: 6500, bei: 'mass' },
    stuetzeeine: { t: 'Decke nur auf einer Seite gestützt', w: 'Die Balken liegen von beiden Seiten auf der Wand. Auf der ungestützten Seite hat sich die Decke gesenkt.', k: 2400, bei: 'mass' },
    nachbruch: { t: 'Steine nachgebrochen', w: 'Von oben nach unten abtragen. Wer unten anfängt, dem kommt der Rest entgegen.', k: 500, bei: 'blick' },
    zuweit: { t: 'Öffnung ausgefranst', w: 'Neben der Linie fehlt jetzt Mauerwerk, das Laibung und Sturz tragen soll.', k: 350, bei: 'blick' },
    kabelhin: { t: 'Stromleitung in der Wand durchgeschlagen', w: 'Leitungen laufen senkrecht über Schaltern und Dosen. Vorher orten und freischalten.', k: 300, bei: 'emess' },
    // Dach innen
    daemmluecke: { t: 'Dämmung sitzt locker', w: 'Mineralwolle schneidet man 1 bis 2 cm breiter als das Feld, dann klemmt sie. In jedem Spalt daneben zieht es.', k: 800, bei: 'blower' },
    folieaussen: { t: 'Dampfbremse auf der falschen Seite', w: 'Sie gehört auf die warme Seite. Außen hält sie die Feuchte in der Dämmung fest, und das Holz fault.', k: 3800, bei: 'nie' },
    leck: { t: 'Dampfbremse undicht', w: 'Durch eine Fuge kommt viel mehr Feuchte ins Dach als durch die ganze Fläche der Folie. Jede Naht, jeden Rand und jedes Kabel abkleben.', k: 1600, bei: 'blower' },
  };

  const WERKZEUG = {
    presse: { n: 'Presszange mit Backen', p: 1300, z: 'für Kupfer- und Verbundrohr' },
    ortung: { n: 'Ortungsgerät', p: 420, z: 'findet Rohre und Leitungen in der Wand' },
    fraese: { n: 'Mauernutfräse mit Sauger', p: 540, z: 'schneidet Schlitze für Leitungen' },
    tester: { n: 'Installationstester', p: 1600, z: 'misst Isolation, Schutzleiter und FI' },
    cm: { n: 'CM-Messgerät', p: 690, z: 'misst die Restfeuchte im Estrich' },
    pumpe: { n: 'Prüfpumpe', p: 180, z: 'drückt Wasserleitungen ab' },
    trockner: { n: 'Bautrockner', p: 980, z: 'Putz und Zementestrich trocknen damit um ein Drittel schneller', kein: true },
    bagger: { n: 'Minibagger 1,8 t', p: 19500, z: 'kaufen lohnt sich erst mit vielen Neubauten' },
    ruettler: { n: 'Rüttelflasche', p: 620, z: 'verdichtet Beton' },
    saege: { n: 'Zimmermannssäge', p: 780, z: 'schneidet Sparren schräg' },
    blower: { n: 'Blower-Door mit Nebelgerät', p: 3400, z: 'findet Luftlecks in Dach und Fenstern' },
    hammer: { n: 'Abbruchhammer', p: 650, z: 'für Mauerwerk' },
  };

  const GRUPPE = { grube: 'Grube', platte: 'Bodenplatte', mauer: 'Mauern', decke: 'Decke', dach: 'Dach', fassade: 'Fassade', fenster: 'Fenster', boden: 'Boden', wand: 'Wände', strom: 'Strom', rohre: 'Wasser', bad: 'Fliesen', trocken: 'Trockenbau', pruef: 'Prüfen', luft: 'Luft und Wand', wasser: 'Wasser', netz: 'Strom', heizung: 'Heizung', bau: 'Bauteile' };

  // ---------- Trocknen ----------
  const schnell = (S) => (Bau.hat('trockner', S) ? 1.5 : 1);
  /** Restfeuchte im Estrich in CM-%. Zementestrich erreicht 2,0 nach rund fünf Wochen, Schnellzement nach fünf Tagen. */
  const cm = (S) => { const e = S.a.estrich; if (!e || e.alt) return 1.2; const auf = S.a.aufheizen ? Math.min(14, 1.5 * (Bau.G.tag - S.a.aufheizen.tag)) : 0, t = (Bau.G.tag - e.tag) * (e.art === 'schnell' ? 1 : schnell(S)) + auf, T = e.art === 'schnell' ? 5 : 34; return Math.max(1.3, 2 + 3.6 * (1 - t / T)); };
  const boden = (S) => { const ma = S.a.heizrohr ? 1.8 : 2; return [...(cm(S) > ma + 0.04 ? [{ id: 'restfeuchte', wert: `${zahl(cm(S))} CM-%, erlaubt ${zahl(ma)}` }] : []), ...(S.a.heizrohr && !S.a.aufheizen ? [{ id: 'nichtgeheizt', wert: 'Boden wurde nie aufgeheizt' }] : [])]; };
  const nassewand = (S) => { const l = [], pz = S.a.putzen, sp = S.a.spachteln; if (pz && !pz.alt && (Bau.G.tag - pz.tag) * schnell(S) < 13) l.push({ id: 'feuchtputz', wert: `15 mm Putz, ${jung(Bau.G.tag - pz.tag)}` }); if (sp && !sp.alt && Bau.G.tag - sp.tag < 1) l.push({ id: 'feuchtspachtel', wert: 'am selben Tag gestrichen' }); return l; };
  const jung = (t) => (t < 1 ? 'noch vom selben Tag' : t === 1 ? 'erst einen Tag alt' : `erst ${t} Tage alt`);
  const alter = (S, id) => Bau.G.tag - (S.a[id] ? S.a[id].tag : 0);

  // ---------- Fragen vor einer Arbeit ----------
  const SAUGT = [['saug', 'Ein Wasserspritzer ist sofort weggesaugt.', 'grund'], ['glatt', 'Glatter Beton. Wasser perlt ab, die Fläche ist wie poliert.', 'haft'], ['gut', 'Ein Wasserspritzer zieht langsam ein, die Fläche ist rau und fest.', 'nix']];
  const putzfrage = (S) => ({ kopf: `<b>Innenputz, 15 mm</b><br>${SAUGT[S.saugt][1]}`, gruppen: [{ id: 'g', name: 'Den Untergrund vorbereiten mit', opt: [['nix', 'Gar nichts, gleich putzen'], ['grund', 'Aufbrennsperre'], ['haft', 'Haftbrücke mit Quarzsand']] }], urteil: (a) => (a.g === SAUGT[S.saugt][2] || S.saugt === 2 ? [] : [{ id: 'haftung', wert: S.saugt ? 'glatter Beton ohne Haftbrücke' : 'stark saugend ohne Aufbrennsperre' }]) });
  const malfrage = (S) => (S.a.putzen || S.a.spachteln || !S.kreide ? null : { kopf: '<b>Alter Anstrich</b><br>Beim Drüberwischen ist die Hand weiß.', gruppen: [{ id: 'g', name: 'Vor dem Streichen', opt: [['nix', 'Direkt streichen'], ['tief', 'Abwaschen, dann Tiefgrund'], ['zwei', 'Zwei Mal streichen']] }], urteil: (a) => (a.g === 'tief' ? [] : [{ id: 'kreidet', wert: 'kreidender Altanstrich' }]) });
  const gewebefrage = { kopf: '<b>Armierungsputz auf der Dämmung</b>', gruppen: [{ id: 'g', name: 'Das Glasfasergewebe', opt: [['unten', 'Auf die Dämmplatte legen, dann Mörtel drüber'], ['oben', 'Mörtel auftragen, Gewebe eindrücken, dünn überziehen']] }], urteil: (a) => (a.g === 'oben' ? [] : [{ id: 'gewebe', wert: 'direkt auf der Dämmplatte' }]) };

  // ---------- Arbeiten ----------
  /* n Name, spiel Handgriff, h Stunden, eur Material, wz Werkzeug.
     nach: [[Arbeit, was im Weg steht]] muss vorher fertig sein. zuerst: darf noch nicht fertig sein.
     art: das ist eine Prüfung, sie findet Mängel mit bei = art. einmal: lässt sich nicht wiederholen.
     dazu(S): Mängel, die durch die Umstände entstehen. mess(S): Ergebnis einer Messung. wahl: Entscheidung statt Handgriff. */
  const ARBEIT = {
    // Neubau
    aushub: { n: 'Baugrube ausheben', spiel: 'baggern', h: 6, eur: 280, wz: ['bagger'], p: (S) => ({ leitung: S.leitung }) },
    platte: { n: 'Bodenplatte betonieren', spiel: 'betonieren', h: 7, eur: 1900, wz: ['ruettler'], nach: [['aushub', 'Da ist noch Wiese.']], p: () => ({ was: 'Bodenplatte mit Frostschürze' }) },
    nachbeh: { n: 'Beton nach dem Einbau', h: 0, nach: [['platte', 'Es ist noch nichts betoniert.']], zuerst: [['mauern', 'Auf der Platte steht schon die Mauer.']], wahl: [['folie', 'Mit Folie abdecken', 'eine Stunde, 40 €', 1, 40], ['offen', 'In der Sonne trocknen lassen', 'kostet nichts', 0, 0]], urteil: (o) => (o === 'folie' ? [] : [{ id: 'schwindriss', wert: 'offen liegen gelassen' }]) },
    mauern: { n: 'Wände mauern', spiel: 'mauern', h: 14, eur: 2400, nach: [['platte', 'Worauf? Die Bodenplatte fehlt.']], p: () => ({ erste: true }), dazu: (S) => [...(alter(S, 'platte') < 3 ? [{ id: 'jungbeton', wert: `Platte ${jung(alter(S, 'platte'))}` }] : []), ...(S.a.nachbeh ? [] : [{ id: 'schwindriss', wert: 'nicht abgedeckt' }])] },
    decke: { n: 'Geschossdecke betonieren', h: 9, eur: 3100, nach: [['mauern', 'Die Decke braucht Wände.']], wahl: [['lang', 'Nach einer Woche ausschalen, Hilfsstützen bleiben vier Wochen', 'Stützen mieten, 260 €', 0, 260], ['kurz', 'Nach drei Tagen alles raus', 'die Schalung ist gemietet und teuer', 0, 0], ['ewig', 'Schalung und Stützen vier Wochen stehen lassen', 'Miete für alles, 1.350 €', 0, 1350]], urteil: (o) => (o !== 'kurz' ? [] : [{ id: 'durchhang', wert: '14 mm in der Mitte' }]) },
    mauernog: { n: 'Obergeschoss mauern', spiel: 'mauern', h: 12, eur: 2200, nach: [['decke', 'Die Geschossdecke fehlt.']], p: () => ({}) },
    sparren: { n: 'Dachstuhl richten', spiel: 'sparren', h: 10, eur: 2100, wz: ['saege'], nach: [['mauernog', 'Das Obergeschoss steht noch nicht.'], ['mauern', 'Es gibt noch keine Wände.']], p: (S) => ({ neigung: S.neigung, breite: 8, hoehe: S.sparren }) },
    decken: { n: 'Dach lattieren und decken', spiel: 'decken', h: 12, eur: 2600, nach: [['sparren', 'Es fehlt der Dachstuhl.'], ['abdecken', 'Die alten Ziegel liegen noch drauf.']], p: (S) => S.latten },
    abdecken: { n: 'Alte Ziegel abdecken', spiel: 'raus', h: 6, eur: 320, einmal: true, p: () => ({ kg: 3400, f: ['#8c5340', '#7b4636'], info: 'Alte Ziegel lösen und runterreichen.' }) },
    // Fassade und Fenster
    daemmen: { n: 'Dämmplatten kleben', spiel: 'kleben', h: 14, eur: 2300, nach: [['mauern', 'Es gibt noch keine Wand.']], p: (S) => ({ u: S.uwand, lambda: 0.035 }) },
    armieren: { n: 'Armieren und verputzen', spiel: 'glaetten', h: 10, eur: 1100, nach: [['daemmen', 'Hier ist noch keine Dämmung.']], p: () => ({ tol: 2.4, frage: gewebefrage, rgb: [214, 210, 198] }) },
    bestellen: { n: 'Fenster messen und bestellen', h: 2, eur: 0, liefer: 15, nach: [['mauern', 'Es gibt noch keine Öffnung zum Messen.'], ['mauernog', 'Oben fehlen noch die Öffnungen.']], zuerst: [['fensterein', 'Das Fenster ist schon drin.']], kopf: (S) => `Die Öffnung im Mauerwerk misst ${S.roh[0]} × ${S.roh[1]} mm. Welches Rahmenmaß bestellst du? Lieferzeit gut zwei Wochen.`, wahl: (S) => [[0, 'genau'], [24, 'luft'], [70, 'viel']].map(([d, o]) => [o, `${S.roh[0] - d} × ${S.roh[1] - d} mm`, `${S.preisfenster} €`, 0, S.preisfenster]), urteil: (o) => (o === 'luft' ? [] : [{ id: 'fenstermass', wert: o === 'genau' ? 'ohne Luft zum Mauerwerk' : '35 mm Fuge auf jeder Seite' }]) },
    fensterraus: { n: 'Altes Fenster ausbauen', spiel: 'raus', h: 2, einmal: true, p: () => ({ kg: 60, f: ['#e6ddc9', '#cfe3ee'], info: 'Rahmen durchsägen und in Stücken herausnehmen.' }) },
    fensterein: { n: 'Fenster einbauen', spiel: 'fenster', h: 4, eur: 60, nach: [['bestellen', 'Es ist noch kein Fenster bestellt.'], ['fensterraus', 'Das alte Fenster steckt noch in der Wand.']], p: () => ({}) },
    // Boden
    probe: { n: 'Probe vom alten Belag ins Labor', h: 0.5, eur: 90, zuerst: [['raus', 'Der Belag ist schon draußen.'], ['fliesenraus', 'Die alten Fliesen sind schon draußen.']], mess: (S) => { const t = S.a.probe ? S.a.probe.tag + 2 : 0; return Bau.G.tag < t ? `Ergebnis kommt am Tag ${t}` : S.asbest ? 'Asbest im Belag und im Kleber nachgewiesen' : 'kein Asbest'; } },
    raus: { n: 'Alten Bodenbelag herausreißen', spiel: 'raus', h: 4, eur: 120, einmal: true, asbest: true, p: () => ({ kg: 380, f: ['#6e5a4c', '#857060'], info: 'Kleine, harte Platten auf schwarzem Kleber.' }) },
    fliesenraus: { n: 'Altes Bad herausreißen', spiel: 'raus', h: 8, eur: 260, einmal: true, asbest: true, p: () => ({ kg: 1600, f: ['#b9cfb4', '#9fbf9b'], info: 'Fliesen aus den Siebzigern, dunkler Kleber dahinter.' }) },
    estrich: { n: 'Estrich einbauen', spiel: 'estrich', h: 6, eur: 300, nach: [['fliesenraus', 'Der alte Boden liegt noch drin.'], ['pressen', 'Die Leitungen im Boden fehlen noch.'], ['abwasser', 'Das Abwasserrohr im Boden fehlt noch.'], ['decken', 'Es regnet noch rein.'], ['heizrohr', 'Die Rohre der Fußbodenheizung fehlen noch.']], p: (S) => ({ was: S.typ === 'bad' ? 'Estrich im Bad' : 'Estrich im ganzen Haus', preis: 300 }) },
    cm: { n: 'Restfeuchte im Estrich messen', h: 0.5, wz: ['cm'], nach: [['estrich', 'Hier liegt noch kein Estrich.']], oft: true, mess: (S) => `${zahl(cm(S))} CM-% nach ${alter(S, 'estrich')} Tagen` },
    dielen: { n: 'Dielenboden verlegen', spiel: 'dielen', h: 8, eur: 900, nach: [['raus', 'Der alte Belag liegt noch da.'], ['estrich', 'Es fehlt der Estrich.']], p: (S) => ({ was: 'Mehrschichtdielen, schwimmend mit Klick', raum: S.raum, diele: 180 }), dazu: boden },
    // Wasser
    abwasser: { n: 'Abwasserrohr verlegen', spiel: 'gefaelle', h: 4, eur: 160, nach: [['fliesenraus', 'Da liegen noch die alten Fliesen davor.'], ['mauern', 'Es gibt noch keine Wand dafür.']], zuerst: [['estrich', 'Das Rohr liegt unter dem Estrich.']], p: () => ({ was: 'Duschablauf DN 50, unbelüftet' }) },
    pressen: { n: 'Wasserleitungen verpressen', spiel: 'pressen', h: 5, eur: 310, wz: ['presse'], nach: [['fliesenraus', 'Da liegen noch die alten Fliesen davor.'], ['mauern', 'Es gibt noch keine Wand dafür.']], zuerst: [['estrich', 'Die Leitung liegt unter dem Estrich.']], p: () => ({}) },
    druck: { n: 'Leitungen abdrücken', h: 1, wz: ['pumpe'], nach: [['pressen', 'Es gibt noch keine Leitungen.']], prueft: ['pressen'], art: 'druck' },
    // Fliesen
    abdichten: { n: 'Dusche abdichten', spiel: 'rollen', h: 5, eur: 190, nach: [['estrich', 'Es fehlt der Estrich.'], ['pressen', 'Die Wasserleitungen fehlen noch.']], zuerst: [['fliesen', 'Darüber kleben schon die Fliesen.']], p: () => ({ dicht: true }), dazu: boden },
    fliesen: { n: 'Fliesen legen', spiel: 'fliesen', h: 9, eur: 780, nach: [['abdichten', 'Hinter die Fliesen gehört laut Vertrag eine Abdichtung.']], p: (S) => S.fliesen },
    silikon: { n: 'Verfugen, Ecken schließen', spiel: 'silikon', h: 3, eur: 60, nach: [['fliesen', 'Es liegen noch keine Fliesen.']], p: () => ({}) },
    // Strom
    orten: { n: 'Wand mit dem Ortungsgerät absuchen', h: 0.5, wz: ['ortung'], mess: () => 'Rohre und Leitungen sind auf der Wand angezeichnet' },
    schlitzen: { n: 'Leitungsweg fräsen', spiel: 'schlitzen', h: 3, eur: 70, wz: ['fraese'], nach: [['mauern', 'Es gibt noch keine Wand.'], ['mauernog', 'Oben fehlen noch die Wände.']], zuerst: [['putzen', 'Die Wand ist frisch verputzt.']], p: (S) => ({ gesucht: !!S.a.orten }) },
    klemmen: { n: 'Steckdose anklemmen', spiel: 'klemmen', h: 1.5, eur: 25, nach: [['schlitzen', 'Da kommt noch keine Leitung an.'], ['beplanken', 'Die Wand für die Steckdose fehlt noch.']], p: (S) => ({ alt: S.altnetz, wirr: S.altnetz && S.wirr }) },
    emess: { n: 'Elektrik durchmessen', h: 1, wz: ['tester'], prueft: ['klemmen', 'schlitzen', 'abbrechen'], art: 'emess' },
    // Wände
    putzen: { n: 'Wände verputzen', spiel: 'glaetten', h: 7, eur: 260, nach: [['mauern', 'Es gibt noch keine Wand.'], ['mauernog', 'Oben fehlen noch die Wände.'], ['schlitzen', 'Die Leitungen liegen noch nicht in der Wand.'], ['abbrechen', 'Hier kommt erst noch der Durchbruch hin.'], ['fensterein', 'Die Laibung wird erst nach dem Fenster verputzt.']], p: (S) => ({ tol: 2.2, grob: 1.2, frage: putzfrage(S) }) },
    spachteln: { n: 'Fugen und Löcher spachteln', spiel: 'glaetten', h: 4, eur: 70, nach: [['beplanken', 'Es hängen noch keine Platten.']], p: () => ({ tol: 1.6, grob: 0.6, fugen: true, rgb: [230, 228, 222] }) },
    streichen: { n: 'Wände streichen', spiel: 'rollen', h: 5, eur: 140, nach: [['putzen', 'Hier ist noch der blanke Stein.'], ['spachteln', 'Man sieht noch jedes Loch.']], p: (S) => ({ was: 'Wand', farbe: [S.farbe, '#d8c79f'], frage: malfrage(S) }), dazu: nassewand },
    // Trockenbau
    staender: { n: 'Ständerwerk stellen', spiel: 'staender', h: 4, eur: 210, zuerst: [['beplanken', 'Die Platten hängen schon.']], p: () => ({}) },
    beplanken: { n: 'Gipskarton anschrauben', spiel: 'schrauben', h: 5, eur: 240, nach: [['staender', 'Es fehlt das Ständerwerk.'], ['folie', 'Dahinter fehlt noch die Dampfbremse.']], p: (S) => ({ decke: S.typ === 'dachaus' }) },
    folie: { n: 'Dämmen und Dampfbremse verkleben', spiel: 'folie', h: 7, eur: 620, zuerst: [['beplanken', 'Die Platten hängen schon davor.']], p: (S) => ({ feld: S.feld }) },
    blower: { n: 'Luftdichtheit prüfen', h: 2, wz: ['blower'], prueft: ['folie', 'fensterein', 'daemmen'], art: 'blower' },
    // Durchbruch
    klopfen: { n: 'Wand untersuchen', h: 0.5, mess: (S) => (S.tragend ? '24 cm dick, klingt voll. Auf dem Dachboden enden die Deckenbalken genau darüber.' : '11,5 cm dick, klingt hell. Auf dem Dachboden laufen die Deckenbalken ohne Stoß darüber weg.') },
    abfangen: { n: 'Decke abfangen, Träger einziehen', h: 0, zuerst: [['abbrechen', 'Die Öffnung ist schon drin.']], wahl: [['beide', 'Statiker holen, Stützen auf beiden Seiten, Stahlträger', 'acht Stunden, 1.450 €', 8, 1450], ['eine', 'Stützen auf einer Seite, Stahlträger', 'fünf Stunden, 850 €', 5, 850]], urteil: () => [] },
    abbrechen: { n: 'Öffnung herausbrechen', spiel: 'abbrechen', h: 6, eur: 180, wz: ['hammer'], einmal: true, p: (S) => ({ kabelfrei: !!S.a.orten }), dazu: (S) => (!S.tragend ? [] : !S.a.abfangen ? [{ id: 'tragend', wert: 'Decke um 22 mm gesenkt' }] : S.a.abfangen.opt === 'eine' ? [{ id: 'stuetzeeine', wert: 'Decke auf einer Seite um 9 mm gesenkt' }] : []) },
    // Prüfen
    rundgang: { n: 'Rundgang mit Richtlatte und Zollstock', h: 0.5, prueft: 'alle', art: ['blick', 'mass'] },
    klopfprobe: { n: 'Fliesen und Putz abklopfen', h: 0.5, prueft: ['fliesen', 'putzen'], art: 'klopf' },
  };

  // ---------- Auftragsarten ----------
  /* bild: Zimmer oder Haus. g: Gruppen mit ihren Arbeiten. plan: das steht im Vertrag, alles andere ist freiwillig. */
  const TYP = {
    zimmer: { n: 'Zimmer herrichten', art: 'Wohnung', bild: 'zimmer', stufe: 0, frist: 9, preis: 5200, z: 'Alter Belag raus, Dielen rein, Wände neu, eine Steckdose tauschen.', g: { boden: ['probe', 'raus', 'dielen'], wand: ['spachteln', 'streichen'], strom: ['klemmen', 'emess'], pruef: ['rundgang'] }, plan: ['raus', 'dielen', 'spachteln', 'streichen', 'klemmen'] },
    bad: { n: 'Bad sanieren', art: 'Wohnung', bild: 'bad', stufe: 0, frist: 48, preis: 13800, z: 'Alles raus bis auf den Rohbau, neue Rohre, Estrich, Dusche, Fliesen.', g: { boden: ['probe', 'fliesenraus', 'estrich', 'cm'], rohre: ['abwasser', 'pressen', 'druck'], bad: ['abdichten', 'fliesen', 'silikon'], pruef: ['rundgang', 'klopfprobe'] }, plan: ['fliesenraus', 'abwasser', 'pressen', 'estrich', 'abdichten', 'fliesen', 'silikon'] },
    kueche: { n: 'Neue Leitung in der Küche', art: 'Wohnung', bild: 'kueche', stufe: 0, frist: 24, preis: 4300, z: 'Neue Steckdose auf der anderen Seite der Tür, danach Wand wieder schön.', g: { strom: ['orten', 'schlitzen', 'klemmen', 'emess'], wand: ['putzen', 'streichen'], pruef: ['rundgang', 'klopfprobe'] }, plan: ['schlitzen', 'klemmen', 'putzen', 'streichen'] },
    trenn: { n: 'Kinderzimmer teilen', art: 'Wohnung', bild: 'trenn', stufe: 0, frist: 8, preis: 4600, z: 'Eine Trockenbauwand mit Steckdose, fertig gestrichen.', g: { trocken: ['staender', 'beplanken', 'spachteln'], strom: ['klemmen', 'emess'], wand: ['streichen'], pruef: ['rundgang'] }, plan: ['staender', 'beplanken', 'spachteln', 'klemmen', 'streichen'] },
    garage: { n: 'Garage bauen', art: 'Neubau', bild: 'haus', stufe: 0, frist: 22, preis: 21500, z: 'Von der Wiese bis zum Ziegeldach.', g: { grube: ['aushub'], platte: ['platte', 'nachbeh'], mauer: ['mauern'], dach: ['sparren', 'decken'], pruef: ['rundgang'] }, plan: ['aushub', 'platte', 'mauern', 'sparren', 'decken'] },
    fenster: { n: 'Fenster tauschen', art: 'Haus', bild: 'haus', stufe: 0, frist: 40, preis: 7900, z: 'Alte Holzfenster raus, neue rein, Laibung verputzen.', g: { fenster: ['bestellen', 'fensterraus', 'fensterein', 'blower'], wand: ['putzen', 'streichen'], pruef: ['rundgang', 'klopfprobe'] }, plan: ['bestellen', 'fensterraus', 'fensterein', 'putzen', 'streichen'] },
    durchbruch: { n: 'Küche und Wohnzimmer verbinden', art: 'Wohnung', bild: 'durch', stufe: 1, frist: 26, preis: 8800, z: 'Eine Öffnung von 1,20 m in die Wand dazwischen.', g: { mauer: ['klopfen', 'orten', 'abfangen', 'abbrechen'], wand: ['putzen', 'streichen'], pruef: ['rundgang', 'emess', 'klopfprobe'] }, plan: ['abbrechen', 'putzen', 'streichen'] },
    dachaus: { n: 'Dachboden ausbauen', art: 'Haus', bild: 'dachraum', stufe: 1, frist: 14, preis: 12600, z: 'Dämmen, Dampfbremse, Gipskarton, Farbe und Dielen.', g: { dach: ['folie', 'blower'], trocken: ['beplanken', 'spachteln'], wand: ['streichen'], boden: ['dielen'], pruef: ['rundgang'] }, plan: ['folie', 'beplanken', 'spachteln', 'streichen', 'dielen'] },
    dach: { n: 'Dach neu decken', art: 'Haus', bild: 'haus', stufe: 1, frist: 7, preis: 14200, z: 'Alte Ziegel runter, neue Latten, neue Ziegel.', g: { dach: ['abdecken', 'decken'], pruef: ['rundgang'] }, plan: ['abdecken', 'decken'] },
    fassade: { n: 'Fassade dämmen', art: 'Haus', bild: 'haus', stufe: 1, frist: 9, preis: 15800, z: 'Dämmplatten, Gewebe, Putz. Die Wand soll danach dem Gesetz genügen.', g: { fassade: ['daemmen', 'armieren'], pruef: ['rundgang', 'blower'] }, plan: ['daemmen', 'armieren'] },
    altbau: { n: 'Altes Haus sanieren', art: 'Haus', bild: 'haus', stufe: 2, frist: 80, preis: 68000, z: 'Dach, Fassade, Fenster, Strom, Wasser, Bad, Böden. Alles.', g: { dach: ['abdecken', 'decken'], fassade: ['daemmen', 'armieren'], fenster: ['bestellen', 'fensterraus', 'fensterein', 'blower'], strom: ['orten', 'schlitzen', 'klemmen', 'emess'], rohre: ['abwasser', 'pressen', 'druck'], boden: ['probe', 'fliesenraus', 'estrich', 'cm', 'dielen'], bad: ['abdichten', 'fliesen', 'silikon'], wand: ['putzen', 'streichen'], pruef: ['rundgang', 'klopfprobe'] }, plan: ['abdecken', 'decken', 'daemmen', 'armieren', 'bestellen', 'fensterraus', 'fensterein', 'schlitzen', 'klemmen', 'fliesenraus', 'abwasser', 'pressen', 'estrich', 'dielen', 'abdichten', 'fliesen', 'silikon', 'putzen', 'streichen'] },
    neubau: { n: 'Einfamilienhaus bauen', art: 'Neubau', bild: 'haus', stufe: 2, frist: 110, preis: 118000, z: 'Zwei Geschosse, von der Grube bis zum Dielenboden.', g: { grube: ['aushub'], platte: ['platte', 'nachbeh'], mauer: ['mauern', 'mauernog'], decke: ['decke'], dach: ['sparren', 'decken'], fenster: ['bestellen', 'fensterein', 'blower'], fassade: ['daemmen', 'armieren'], strom: ['schlitzen', 'klemmen', 'emess'], rohre: ['abwasser', 'pressen', 'druck'], boden: ['estrich', 'cm', 'dielen'], bad: ['abdichten', 'fliesen', 'silikon'], wand: ['putzen', 'streichen'], pruef: ['rundgang', 'klopfprobe'] }, plan: ['aushub', 'platte', 'mauern', 'decke', 'mauernog', 'sparren', 'decken', 'bestellen', 'fensterein', 'daemmen', 'armieren', 'schlitzen', 'klemmen', 'abwasser', 'pressen', 'estrich', 'dielen', 'abdichten', 'fliesen', 'silikon', 'putzen', 'streichen'] },
  };
  /** Ruf, Name, gleichzeitige Baustellen. */
  const STUFEN = [[0, 'Einmannbetrieb', 2], [35, 'Kleiner Betrieb', 3], [110, 'Meisterbetrieb', 3], [220, 'Bauunternehmen', 4]];

  const ORT = ['Gmunden', 'Wels', 'Passau', 'Steyr', 'Linz', 'Rosenheim', 'Deggendorf', 'Traun', 'Regensburg', 'Ried', 'Salzburg', 'Landshut', 'Vöcklabruck', 'Altötting'];
  const KUNDE = ['Familie Hofer', 'Frau Yıldız', 'Herr Brandner', 'Familie Nowak', 'WG Lindengasse', 'Frau Dr. Seidl', 'Oma Resi', 'Familie Petrović', 'Herr Wimmer', 'Familie Okafor', 'Frau Lechner', 'Gasthaus Krone'];
  const WANDFARBEN = ['#f4f3ee', '#dfe9df', '#dbe7ef', '#f3e3d3', '#ece0ea', '#f2ecc9'];

  function neueBaustelle(typ) {
    const T = TYP[typ], neu = T.art === 'Neubau', reihen = ri(16, 21), decklaenge = wahl([[31.5, 34.5], [33, 36], [34, 37]]), lw = rnd(decklaenge[0] + 0.7, decklaenge[1] - 0.7), roh = [10 * ri(98, 138) + 5 * ri(0, 1), 10 * ri(118, 146)];
    return {
      art: 'bau', typ, n: T.n, kunde: wahl(KUNDE), ort: wahl(ORT), jahr: neu ? null : ri(1928, 1986), frist: T.frist, preis: Math.round(T.preis * rnd(0.94, 1.1) / 100) * 100, a: {}, start: 0, kosten: 0,
      asbest: Math.random() < 0.45, saugt: ri(0, 2), kreide: true, tragend: Math.random() < 0.6, altnetz: !neu && typ !== 'trenn', wirr: Math.random() < 0.6,
      farbe: wahl(WANDFARBEN), raum: 5 * ri(76, 104), feld: ri(58, 74), neigung: ri(30, 45), sparren: wahl([16, 18, 20, 22]), latten: { strecke: Math.round(reihen * lw * 10) / 10, decklaenge }, uwand: neu ? 0.8 : wahl([1.2, 1.4, 1.7]),
      roh, preisfenster: typ === 'fenster' ? 1900 : 7200, fliesen: { fliese: wahl([[30, 20], [60, 30], [40, 25]]), breite: ri(168, 246) }, leitung: { ...wahl([{ n: 'Gasleitung', f: '#f0d02a' }, { n: 'Stromkabel', f: '#d8402f' }, { n: 'Wasserleitung', f: '#3d8fe0' }]), x: Math.round(rnd(0.6, 1.5) * 20) / 20, t: Math.round(rnd(0.45, 0.65) * 20) / 20 },
    };
  }

  // ---------- Handbuch ----------
  const tab = (kopf, ...z) => `<table><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${z.map((r) => `<tr>${r.map((q) => `<td>${q}</td>`).join('')}</tr>`).join('')}</table>`;
  const BUCH = [
    ['Beton', `<p>Bewehrung braucht rundum Beton, damit sie nicht rostet: im Erdreich auf Sauberkeitsschicht 35 mm, innen im Trockenen 20 mm. Rütteln, bis keine großen Blasen mehr kommen. Wasser auf der Baustelle zugeben ist verboten.</p>${tab(['Alter', 'was geht'], ['1 Tag', 'betreten'], ['3 Tage', 'mauern'], ['7 Tage', 'Schalung weg'], ['28 Tage', 'Stützen weg, volle Festigkeit'])}<p>Fundamente reichen mindestens 80 cm tief, sonst hebt sie der Frost.</p>`],
    ['Mauern', '<p>Überbindemaß mindestens 0,4 × Steinhöhe, nie unter 4,5 cm. Bei 24,9 cm hohen Planziegeln sind das 10 cm. Unter der ersten Schicht liegt eine Mauersperrbahn, die erste Schicht im Ausgleichsmörtel ganz genau in Waage.</p>'],
    ['Dachstuhl und Ziegel', '<p>Lotschnitt am First: Winkel wie die Dachneigung, gemessen von rechtwinklig zum Holz. Kerve als Faustregel höchstens ein Viertel der Sparrenhöhe, mindestens 2,5 cm.</p><p>Lattweite: Strecke durch eine ganze Zahl teilen, das Ergebnis muss im Bereich aus dem Ziegel-Datenblatt liegen. Beispiel: 594 cm, Ziegel 31,5 bis 34,5 cm. 594 : 18 = 33,0 cm passt.</p>'],
    ['Dämmung und U-Wert', `<p>Bei neuer Dämmung verlangt das Gebäudemodernisierungsgesetz (seit Juli 2026, vorher GEG) in Wohnhäusern höchstens:</p>${tab(['Bauteil', 'U in W/(m²K)'], ['Außenwand', '0,24'], ['Dach, oberste Decke', '0,24'], ['Fenster', '1,3'], ['Dachfenster', '1,4'])}<p>Nötige Dicke = λ × (1/U neu − 1/U alt). Beispiel mit λ = 0,035 und U alt = 1,0: 0,035 × (4,17 − 1,00) = 0,11 m. Dann die nächste dickere Platte nehmen.</p><p>Kleber: Wulst rund um den Rand, dazu drei Batzen in der Mitte, zusammen mindestens 40 % der Fläche.</p>`],
    ['Fenster', '<p>Rahmen = Öffnung minus Fuge auf beiden Seiten, je 10 bis 15 mm. Mit Keilen in Waage und Lot. Die Fuge hat drei Ebenen: innen luftdicht, in der Mitte Dämmung, außen schlagregendicht. Innen immer dichter als außen.</p>'],
    ['Dampfbremse', '<p>Warme Luft trägt Wasser nach außen und lässt es im Kalten fallen. Die Folie sitzt deshalb auf der Raumseite. Dämmwolle 1 bis 2 cm breiter schneiden als das Feld. Undichte Stellen findet die Blower-Door, solange noch keine Platten davor hängen.</p>'],
    ['Estrich', `${tab(['Dicke', 'Zementestrich trocken nach'], ['4 cm', '4 Wochen'], ['4,5 cm', '5 Wochen'], ['5 cm', '6 Wochen'], ['6 cm', '8 Wochen'])}<p>Schnellzementestrich ist nach etwa 5 Tagen so weit. Ob es stimmt, sagt nur die CM-Messung: höchstens 2,0 CM-% ohne, 1,8 mit Fußbodenheizung. Am Rand trennt ein Dämmstreifen den Estrich von der Wand.</p>`],
    ['Dusche und Fliesen', `<p>Zwei Schichten Dichtmasse, dazwischen trocknen lassen. In die Ecken Dichtband, um Rohre Manschetten, beides in die frische erste Schicht.</p>${tab(['Fliese', 'Zahnung'], ['bis 20 × 25', '6 mm'], ['bis 30 × 60', '8 mm'], ['ab 30 × 60', '10 mm'])}<p>Kleber der Klasse C2, im Nassbereich fast vollflächig. Randstücke links und rechts gleich, möglichst größer als eine halbe Fliese. Ecken und Bodenanschluss elastisch schließen.</p>`],
    ['Abwasser', '<p>Unbelüftete Anschlussleitung mindestens 1 cm Gefälle je Meter, höchstens 5 cm. Dusche DN 50, Waschbecken DN 40, WC DN 90 oder DN 100. Über dem Dach endet die Lüftung des Fallstrangs. Ist sie zu, saugt jede Spülung die Geruchsverschlüsse leer.</p>'],
    ['Wasserleitung pressen', `<p>Absägen, innen und außen entgraten, Einstecktiefe anzeichnen, bis zum Strich einschieben, pressen. Vor dem Zumachen abdrücken.</p>${tab(['Rohr', 'Einstecktiefe im Spiel'], ['22 mm', '21 mm'])}<p>Die genaue Tiefe steht beim Hersteller.</p>`],
    ['Strom', `<p>1. Freischalten. 2. Gegen Wiedereinschalten sichern. 3. Spannungsfreiheit feststellen. Erst dann anfassen.</p>${tab(['Leiter', 'bis 1965', 'heute'], ['Außenleiter L', 'schwarz', 'braun, schwarz, grau'], ['Neutralleiter N', 'grau', 'blau'], ['Schutzleiter PE', 'rot', 'grün-gelb'])}<p>Im Altbau zählt nur die Messung. Freigeschaltet hat allein der Schutzleiter fast null Ohm zur Erdungsschiene. In echt gehört das alles in die Hand einer Elektrofachkraft.</p>`],
    ['Installationszonen', `${tab(['Zone', 'Lage'], ['oben', '15 bis 45 cm unter der Decke'], ['unten', '15 bis 45 cm über dem Boden'], ['Mitte, nur Küche', '100 bis 130 cm über dem Boden'], ['neben Tür, Fenster, Ecke', '10 bis 30 cm'])}<p>Liegt eine Dose außerhalb, geht es senkrecht aus der nächsten waagerechten Zone hin.</p>`],
    ['Putz, Spachtel, Farbe', '<p>Untergrund prüfen: Zieht Wasser sofort weg, braucht es eine Aufbrennsperre. Perlt es ab, eine Haftbrücke. Kreidet alte Farbe, abwaschen und Tiefgrund. Putz trocknet etwa 1 mm am Tag, 15 mm also zwei Wochen. Fugenspachtel einen Tag.</p>'],
    ['Trockenbau', '<p>Ständer alle 62,5 cm, von Achse zu Achse, ab der Wand gemessen. Schrauben an der Wand höchstens alle 25 cm, an der Decke alle 17 cm. Der Kopf sitzt knapp unter dem Karton, ohne ihn zu zerreißen.</p>'],
    ['Dielen und Klickböden', '<p>10 bis 15 mm Abstand zu allen festen Bauteilen. Querstöße um mindestens 40 cm versetzen, kein Stück kürzer als 30 cm.</p>'],
    ['Altbau: Asbest und tragende Wände', '<p>Asbest ist in Deutschland seit 1993 verboten, in Österreich seit 1990. Davor steckt er oft in kleinen, harten Bodenplatten, schwarzem Kleber und Fliesenkleber. Sicher weiß es nur das Labor.</p><p>Eine Wand trägt meistens, wenn sie mindestens 17,5 cm dick ist oder Deckenbalken darauf enden. Entscheiden darf das der Statiker.</p>'],
    ['Feuchte und Schimmel', `<p>Schimmel braucht kein flüssiges Wasser. Ihm reichen 80 % Luftfeuchte direkt an der Wand.</p>${tab(['Raumluft', 'Tauwasser unter', 'Schimmel unter'], ['20 °C, 50 %', '9,3 °C', '12,6 °C'], ['20 °C, 60 %', '12,0 °C', '15,4 °C'], ['20 °C, 70 %', '14,4 °C', '17,9 °C'])}<p>Feuchte von unten nimmt nach oben hin ab und lässt Salz zurück. Ein kalter Keller wird im Sommer beim Lüften nass, weil warme Luft an der Wand abkühlt.</p>`],
    ['Heizung', '<p>Der Anlagendruck liegt im Einfamilienhaus meist zwischen 1 und 2 bar. Das Ausdehnungsgefäß hat auf einer Seite Luft. Kommt am Luftventil Wasser, ist die Membran kaputt. Werden nahe Heizkörper heiß und ferne nicht, fehlt der hydraulische Abgleich.</p>'],
    ['Hinweis', '<p>Alle Werte sind gerundet und zum Lernen gedacht. Auf der echten Baustelle gelten Normen, Herstellerangaben, Statik und die Fachleute. An Strom, Gas und tragende Wände dürfen nur Fachbetriebe.</p>'],
  ];
  window.Daten = { MANGEL, WERKZEUG, ARBEIT, GRUPPE, TYP, STUFEN, BUCH, neueBaustelle };
})();
