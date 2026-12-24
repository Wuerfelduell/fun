# Schrauberbude

Eine kleine Autowerkstatt: annehmen, messen, zerlegen, Teile suchen, reparieren. Hochformat, Fingerbedienung, ein Spieler.
Live unter https://wuerfelduell.github.io/fun/garage/

Ohne Bauschritt und ohne Abhängigkeiten. Jede Datei hängt ein paar Namen an `window`, die Reihenfolge steht in `index.html`.

| Datei | Inhalt |
|---|---|
| `cars.js` | 28 Autos mit Maßen, Füllmengen, Drehmomenten und Seitenansicht (`CARS`, `CarArt`) |
| `zylinder.js` | wie viele Zylinder der Motor hat, in wie vielen Reihen sie liegen und wie der Hersteller sie zählt (`Zylinder`) |
| `scenes.js` | Baugruppen zum Zerlegen: Teile, Schrauben, Reihenfolge, Zeichnung (`SCENES`) |
| `motorblock.js` | der Motor selbst: Bauart je Auto (`BAU`), daraus Ventildeckel, Zylinderkopf, Ventiltrieb, Block, Kurbelraum, Stirnseite, Zündung und Ansaugung in allen Bildern (`Motorbau`) |
| `kurbeltrieb.js` | Kolben, Pleuel, Lager und Kurbelwelle: Maße je Motor (`MASSE`), was davon wie verschlissen ist, Längsschnitt, Motor am Kran, Kolben auf der Werkbank (`Kurbel`) |
| `vermessung.js` | die Winkel der Achsen: Sollwerte je Auto (`SOLL`), was davon einstellbar ist, was die Messbühne anzeigt, das Protokoll, dazu Profiltiefe, Standhöhe, Radstand und Kraft am Lenkrad (`Achse`) |
| `achsen.js` | Vorderachse, Hinterachse und Lenkung zum Zerlegen, je Bauart gezeichnet, vom Federbein bis zur Blattfeder (`Achsen`) |
| `getriebe.js` | Schaltgetriebe: Bauart je Auto (quer, längs, mit Achsantrieb im selben Gehäuse), am Auto, auf der Werkbank und die beiden Wellen mit Rädern, Synchroneinheiten und Lagern (`Getriebe`) |
| `automat.js` | Automatikgetriebe: drei Familien (Chrysler mit vier Gängen, Mercedes und Dodge mit fünf), am Auto, offen auf der Werkbank und die Kupplungstrommeln mit einzelnen Lamellen (`Automat`) |
| `triebe.js` | Riementrieb, Zahnriemen und Steuerkette: jeder Motor mit eigener Anordnung (`MOTOR`), daraus Laufweg, Riemenlänge und die Bilder der drei Baugruppen (`Triebe`) |
| `elektrik.js` | Sicherungskasten und Rückleuchte: je Auto ein eigener Belegungsplan, welche Lampe bei welchem Schalter leuchtet, Ruhestrom (`Elektrik`) |
| `tuer.js` | Fahrertür von innen: Zeichnung je Bauart (Kurbel oder Motor, mit oder ohne Rahmen, eine oder zwei Schienen), Klagen, Prüfungen, Fehler und Handgriffe für Fenster, Schloss und Lautsprecher (`Tuer`) |
| `kabine.js` | Bremspedal mit Kraftverstärker und Hauptzylinder, Heizung und Lüftung mit Pollenfilter: Zeichnung, Klagen, Prüfungen und Fehler (`Kabine`) |
| `karosserie.js` | alle Außenteile: Umriss, Halter, was abgeklebt wird, wo ein Schaden sitzt, Bild der Lackschäden am Auto (`Karo`) |
| `motorraum.js` | der ganze Motorraum als Bild von oben, je Auto eigene Anordnung (`RAUM`), Flächen zum Antippen, Erklärtexte (`Raum`). Den Motor darin zeichnet `motorblock.js`. Ausgebautes fehlt auch hier |
| `unterboden.js` | der ganze Unterboden als Bild von unten, je Auto mit eigener Hinterachse, eigenem Tank und Auspuff (`BODEN`), Flächen zum Antippen, Erklärtexte (`Boden`) |
| `aufsicht.js` | jedes Auto von oben und die Klappe von hinten, in Zentimetern (`OBEN`), daraus die Umrisse von Haube, Dach und Klappe (`Aufsicht`) |
| `aussen.js` | Haube, Dach und Klappe als Baugruppe und das ganze Auto von der Seite und von oben für den Reiter Karosserie. `ALU` sagt, welche Bleche aus Aluminium sind (`Aussen`) |
| `karte.js` | Auto-Karte: welche Baugruppe wo am Auto sitzt, die ganzen Bilder (`GANZ`), große Kacheln für Motorraum und Unterboden, Zeichen und schmale Leiste (`Karte`) |
| `cases.js` | Kundenklagen, Prüfungen, Fehler mit Messwerten und Erklärung (`KLAGEN`, `PROBEN`, `FEHLER`) |
| `lackfaelle.js` | dasselbe für Lack: 14 Prüfungen, 3 Klagen, 18 Fehler |
| `blechfaelle.js` | dasselbe für Hagel, durchgerostete Schweller und Radläufe, Aluminium und Lackschäden auf Haube, Dach und Klappe |
| `elektrikfaelle.js` | dasselbe für Licht, Blinker, Sicherungen und Startstrom, die zusätzlichen Felder stehen oben in der Datei |
| `riemenfaelle.js` | dasselbe für Riemen, Zahnriemen, Steuerkette und Wasserpumpe |
| `getriebefaelle.js` | dasselbe für Schaltgetriebe und Betätigung der Kupplung |
| `automatfaelle.js` | dasselbe für die Automatik. Prüfberichte entstehen aus dem Feld `auto` am Fehler |
| `motorfaelle.js` | dasselbe für Zündung, Gemisch, Ventilspiel und kalten Diesel. Messwerte entstehen aus dem Feld `motor` am Fehler (`Messwerte`) |
| `spurfaelle.js` | dasselbe für Spur, Sturz, Nachlauf, Reifenbild, Lenkung und Hinterachse. Messwerte entstehen aus den Feldern `achse`, `profil`, `lenkung`, `spielt` und `stand` am Fehler |
| `kurbelfaelle.js` | dasselbe für Klopfen, Ölverbrauch und Motoren, die nicht drehen. Was man misst, hört und im Zylinder sieht, entsteht aus dem Feld `kurbel` am Fehler |
| `service.js` | Serviceheft mit den Intervallen je Auto (`Heft`), Klagen und Fehler rund um Öl und Inspektion, Handgriffe wie Öltropfen, Gewindeeinsatz und Dichtring |
| `typisch.js` | Krankheiten, für die einzelne Motoren bekannt sind: Pumpe-Düse und Tandempumpe, VANOS, Umschaltklappe und Entlüftungsventil beim BMW, Zylinderabschaltung beim HEMI, Unterdruck, Steuerkette, Vorglühen und Förderpumpe beim alten Mercedes-Diesel. Dazu die Klagen „Diesel läuft unrund“, „Zieht nicht mehr richtig“ und „Motor geht nicht aus“ für alle passenden Autos |
| `scheibe.js` | Windschutzscheibe, Wischer, Regensensor, Frontkamera und Wasserabläufe: Zeichnung je Auto (`FORM`, `BLATT`), Baugruppe, Klagen, Prüfungen und Fehler (`Scheibe`) |
| `scheibenspiele.js` | Schablone, Gartenschlauch, Wischprobe, Klebeband, Harz, Schneiddraht, Kleber abziehen, grundieren, Raupe ziehen, einsetzen, Gelkissen, Messtafel, Wischerarm, Spritzdüse (hängt an `Griff`) |
| `fest.js` | was zu sehen ist, aber am Auto bleibt: Fläche und Erklärtext je Baugruppe (`Fest`) |
| `mehrere.js` | mehrere Fehler an einem Auto: was zusammenpasst, woran man Verschwiegenes merkt, der Rundgang ums Auto (`Mehrere`) |
| `data.js` | Werkzeug, Öl und Mittel, Hebebühnen, Leute, Stufen, alle Preise |
| `game.js` | Regeln ohne Darstellung: Zeit, Geld, Lieferungen, Passung, Rechnung, Rückläufer (`Spiel`) |
| `handgriffe.js`, `handspiele.js` | Schrauben, Hammer, Presse, Mischen, Schweißen und die übrigen Handgriffe (`Griff`) |
| `elektrikspiele.js` | Lichtrunde ums Auto, Prüflampe, Ruhestrom, Sicherung stecken, Lampe einsetzen, Kabel flicken (hängt an `Griff`) |
| `riemenspiele.js` | Marken decken, von Hand durchdrehen, spannen, abhören, Wasserprobe, Laser (hängt an `Griff`) |
| `getriebespiele.js` | in jedem Gang hinhören, durchschalten, Sicherungsringe, Lager wärmen, Fühlerlehre, vorspannen, Zähne anschauen (hängt an `Griff`) |
| `automatspiele.js` | jede Fahrstufe fahren, Öldruck, Luftprobe, Stethoskop, Endspiel, Lamellen schichten, Wandlerschrauben, Anlernen (hängt an `Griff`) |
| `motorspiele.js` | Funken, Kabel, Spulen und Glühkerzen messen, im Dunkeln Wasser sprühen, Rücklauf auffangen, Ventilspiel, Zündfolge, Zündzeitpunkt, Leerlauf, Einlasskanäle strahlen (hängt an `Griff`) |
| `spurspiele.js` | Messköpfe anbauen, Spurstange und Schubstange drehen, Exzenter, Keilscheiben, Lenkrad versetzen, Druckstück, Lenkung in die Mitte stellen, Reifenprofil, Standhöhe, Kraft am Lenkrad, Spiel suchen, Pfütze (hängt an `Griff`) |
| `kurbelspiele.js` | Zylinder abstellen, Rauch, Endoskop, von Hand durchdrehen, Messuhr, Quetschfaden, Bügelmessschraube, Innenmessgerät, Fühlerlehre, dazu Kran, Kolbenringe, Honen und Ventilkeile (hängt an `Griff`) |
| `griffplan.js` | welcher Handgriff an welchem Teil kommt (`HAND`) |
| `lackbuehne.js` | Die Bühne des Lackplatzes in WebGL2 (`Buehne`): Farbe, Glanz, Rauheit und Höhe je Zelle, Spiegelung der Röhren, Handlampe. Ohne WebGL2 oder mit `?ohnegl` zeichnet sie einfacher |
| `lackspiele.js` | Handspiele direkt auf der Bühne: schleifen, spritzen, spachteln, ausbeulen, kneten, polieren (`LackSpiel`) |
| `blechspiele.js` | Hageldellen drücken und Hohlraumwachs auf der Bühne, Scharnier, Rost heraustrennen und Lochpunkte im Fenster (`Blech`, hängt auch an `Griff`) |
| `lack.js` | Schichten und Zustand jedes Außenteils, was jeder Arbeitsschritt bewirkt, Lackplatz (`Lack`) |
| `buch.js` | das Handbuch: Fehlerbilder nach Bereich, Autos, Gelerntes, Grundlagen (`GRUND`) und die Suche über alles. Dazu die Gruppen zum Aufklappen, die auch das Werkzeugregal nutzt (`Buch`) |
| `halle.js`, `ui.js` | Werkstattbild und Oberfläche |

**Kein Vorsagen:** Das Spiel soll lehren. Es sagt, was man sieht oder was im Weg ist, aber nie, wo ein Teil sitzt oder was der nächste Schritt wäre. Fehler, die in echt möglich sind, gehen auch hier und haben Folgen: sichtbare Mängel kosten Sterne, versteckte bringen das Auto nach Tagen zurück (`suenden` in `lack.js`).

**Zylinder:** Kein Bild und keine Regel zählt selbst. `Zylinder.anzahl(sippe, c)` sagt, wie viele Kerzen, Spulen, Einspritzventile oder Batteriemodule es gibt, `Motorbau.platz(c, n)` wo der Zylinder im Motorbild liegt, `Zylinder.reihen(c)` welche nebeneinander sitzen. V-Motoren und der Boxer haben zwei Reihen und zwei Köpfe. Im Bild vom Zylinderkopf liegt der, um den es beim Auftrag geht. Die Teile `motor.spule1` bis `8` gibt es bei jedem Auto nur so weit, wie es Zylinder hat (`wenn`).

**Motor:** `BAU` in `motorblock.js` nennt je Auto Ventiltrieb (`vt`), Zündung, Einspritzung, Material und Zündfolge, die Felder stehen oben in der Datei. Alle Bilder vom Motor, das Handbuch und die Frage, welche Teile, Prüfungen und Fehler es an einem Auto gibt, lesen von dort. `motor` am Fehler ist eine Funktion `(c, v)` und nennt nur die Messwerte, die krank sind. Was nicht dasteht, misst `Messwerte` als gesund. Teile, die ein Motor nicht hat, benennt `umbau` in `game.js` in alten Spielständen um. Aus dem Gedächtnis und nicht nachgelesen sind: Platz des Verteilers beim Golf II, Lage der Öldeckel und Spulenblöcke, Zündfolgen außer MX-5, HEMI und Wrangler, ob ein Motor die Luftmasse oder den Druck misst, Platz des Kurbelwellensensors, Material der Ölwannen, dazu der ganze Aufbau der Motoren von Golf II, Corsa, A4, 911 und Wrangler.

**Kolben und Kurbelwelle:** `kurbel` am Fehler sagt, was krank ist, auch als Funktion `(c, v)`: `mass` für Verschleiß in Millimetern je Zylinder oder für alle, `still` für das Klopfen beim Abstellen, `rauch`, `bild` für das Endoskop und die Zeichnungen, `fest`, wenn der Motor blockiert. Daraus rechnet `Kurbel.werte(j)` jedes Maß im Motor, und Prüfung, Handspiel und Bild lesen dieselbe Zahl. Gesunde Maße streuen je Auto ein wenig, aber immer gleich. Neue, gehonte, gebohrte und geschliffene Teile messen sich auch so. `beim` am Fehler heißt: Das sieht man erst beim Ausbauen. `erst: 'wasser'` heißt, dass zuerst das Wasser aus dem Zylinder muss (`j.leergepumpt`), vorher hilft kein neues Teil. Nach dem Bohren braucht es Kolben im Übermaß, nach dem Schleifen Schalen im Untermaß (`wahl`, `zeigt`, `entwertet`). `fremd: 1` an einer Arbeit heißt, dass sie der Motorenbauer macht und der Kunde sie bezahlt. Der Motor kommt mit `heben.motor` heraus, bei den meisten nach oben, beim 911 nach unten. Kolben gehen bei allen außer dem Boxer auch im eingebauten Motor.

Nachgelesen sind die Verschleißgrenzen von VW, das Stoßspiel, der Honwinkel, das Spiel im Pleuellager, die Reihenfolge beim Klopfen (Zylinder abstellen, Öl, Lager), Blaurauch, Quetschfaden, Stufen für Übermaß und Untermaß, die Kopfdichtung beim Diesel mit ihren Löchern, der Ölverbrauch beim A4 2.0 TFSI und beim Prius, die Laufbahnen vom 911 und die Kolben vom Jeep. Bohrung und Hub sind gegen den Hubraum geprüft, aber nicht einzeln nachgelesen. Die Zapfen der Kurbelwelle sind nur bei Golf II und Prius nachgelesen, bei den übrigen aus dem Gedächtnis oder typisch für die Größe. Aus dem Gedächtnis sind auch die Preise für Austauschmotoren, der Druck mancher Öldüsen, die festgefressene Lichtmaschine und das festsitzende Anlasserritzel. Die Grenzen von VW gelten im Spiel für alle Motoren.

**Achse und Lenkung:** Alle Winkel stehen in Minuten und als `[links, rechts]`. `Achse.werte(j)` rechnet sie aus: Zustand ab Werk mit etwas Streuung aus der Fahrgestellnummer, dazu das Feld `achse` am Fehler, dazu `j.achse`, sobald in der Werkstatt jemand gedreht hat. Vorn gilt die Spur gegen die Richtung, in die die Hinterräder schieben, darum steht vorn alles auf Rot, wenn hinten etwas schief ist. Was unter `krumm` steht, geht erst mit dem neuen Teil `bis` weg. Teile mit `verstellt` oder `verstelltNeu` bringen einen Winkel durcheinander: `j.spurAuf` heißt, dass vorn einzustellen ist, `j.hintenAuf` hinten, und `'mit'`, dass vorn niemand gedreht hat und nur hinten die Richtung nicht mehr stimmt. Hat der Spieler selbst gedreht, steht das Teil in `j.hand` und seine Werte gelten, auch falsche. Ein Griff muss immer so anfangen, dass das Soll zu erreichen ist (`anfang` in `spurspiele.js`). Prüfungen mit `mess(j)`, `befund(d, c)` und `blatt(d, c, j)` messen selbst und kennen den Fehler nicht.

Woher die Sollwerte kommen, steht je Auto unter `q` in `SOLL` und auch im Handbuch: Werksangabe bei Golf II, A4, 3er, Prius und Model 3, vom nahen Verwandten bei Golf VII, Corsa und Octavia, zum Teil nachgelesen bei V70, MX-5, 300C, Mustang und Wrangler, bei den übrigen nur typisch für die Bauart. Nachgelesen sind auch die Reihenfolge beim Einstellen, das Bild der abgefahrenen Reifen, die Suche beim Ziehen, bei klemmender Lenkung und beim flatternden Lenkrad vom Jeep, die Achsen von A4, C-Klasse, 911 und T4. Aus dem Gedächtnis sind: ob das Lenkgetriebe vor oder hinter der Achse sitzt, Lage und Material der Lenker, Trommelbremsen hinten, Art der Lenkhilfe, die Anzeigen im Cockpit und die meisten Drehmomente der Achsteile. Angenommen sind 8 mm Profil bei neuen Reifen, 5 mm Toleranz beim Radstand, 10 mm bei der Standhöhe und die Kraft am Lenkrad.

**Gleiche Teile:** Zündspulen, Kerzen, Einspritzventile und Batteriemodule passen auf jeden Platz (`sippe` in `game.js`). `motor.spule3` ist am Auto der Platz, in `neu`, `done` und `blick` das Stück, das dort gekommen ist. Welches Stück wo sitzt, steht in `j.drin`, was auf der Werkbank liegt, in `j.lose`. In Prüftexten ist `{n}` der Platz, an dem sich der Fehler gerade zeigt.

**Was geht noch, wenn etwas fehlt?** Umparken, Probefahrt und jede Prüfung fragen die Tabelle `BRAUCHT` und `TRINKT` in `game.js`. Neue Teile und Prüfungen gehören dort eingetragen, sonst darf alles fehlen.

**Spielstände:** Stand 1 liegt unter `schrauberbude.v1`, die anderen unter `.2` und `.3`, der offene in `.offen`. Alte Stände bringt `auffrischen` auf den neuen Aufbau, unlesbare werden als `.defekt` aufgehoben.

**Ganze Bilder:** Motorraum, Unterboden und Karosserie haben je ein eigenes Bild. Dafür gibt das Modul `plan(c)` und `malen(c, j)`, und `Raum.ansicht` macht daraus das Bild zum Antippen und das kleine für Kachel und Leiste. `plan` nennt die Baugruppen (`zonen`) und alles, was nur erklärt wird (`extra` darüber, `unter` dahinter). Eingehängt wird es in `GANZ` (`karte.js`). Im Unterboden ist das Auto breiter gezeichnet, als es ist, damit der Finger alles trifft. Welche Hinterachse Golf VII, Octavia, A4, C-Klasse, 911 und T4 haben, ist nachgelesen. Die der anderen Autos, die Lage von Tank und Endrohren und die Zahl der Schalldämpfer sind aus dem Gedächtnis oder vereinfacht.

**Karosserie:** Sie hat einen eigenen Reiter. Welcher Reiter offen ist, folgt aus der Baugruppe (`reiter` in `ui.js`), das ganze Bild kommt aus `aussen.js`. Bleche, die nur dort vorkommen, haben in der Baugruppe `bild: 'blech'`. `Karo.lackierbar(teil, c)` sagt, ob ein Teil auf den Lackplatz darf, `Karo.fest(teil)`, ob es verschweißt ist und am Auto lackiert wird. Alle Flächen der Lackbühne sind in Zentimetern. Beim Lackschaden heißt `blech: 'stahl'` oder `'alu'`, dass es ihn nur auf solchen Blechen gibt. Die Felder eines Blechs (`hagel`, `platte`, `weiss`, `neublech`, `wachs` und die übrigen) stehen oben in `lack.js`. Breiten und Lage der Fugen im Bild von oben sind nach Augenmaß und aus dem Gedächtnis gezeichnet. Nachgelesen ist, welche Bleche beim Prius, beim MX-5, bei der C-Klasse und beim Mustang aus Aluminium sind. Ob es bei den anderen Autos noch mehr sind, ist offen, sie gelten hier als Stahl. Wo die Verstrebungen unter Haube, Dach und Klappe laufen, ist vereinfacht.

**Windschutzscheibe:** Wie sauber zuletzt geklebt wurde, steht in `j.glas`: Kratzer im Lack mit und ohne Grundierung, eine Lücke in der Raupe, eine schief gesetzte Scheibe. Was davon später nachkommt, sagt `Scheibe.folgen(j)`. `j.kleb` ist der Zeitpunkt, ab dem das Auto fahren darf, `j.kamAuf` heißt, dass die Kamera noch einzumessen ist. Der Golf II hat statt Kleber einen Gummi (`gummi`). `eingebaut(j, b)` an einem Teil läuft nach dem Einbauen, das nützt auch anderen Baugruppen. Nachgelesen sind die Grenzen für Harz, die Schritte beim Kleben, das Einmessen, die Suche nach Wasser und Windgeräuschen und die Wischerlängen von Focus und Twingo. Form der Scheiben, Lage der Wischer und die übrigen Längen sind aus dem Gedächtnis. Welche Autos Regensensor und Kamera haben, ist angenommen, denn das hängt an der Ausstattung. Wie lange ein Kleber braucht, steht auf der Kartusche, hier sind es vier Stunden und eine.

**Neues Auto:** Es braucht einen Eintrag in `cars.js` (Seitenansicht in Zentimetern, Füllmengen, Drehmomente) und in jeder Tabelle, die nach der Kennung des Autos fragt: `OBEN` und `ALU` (von oben), `RAUM` und `BODEN` (ganze Bilder), `BAU` und die Zeichnungen daneben (`motorblock.js`), `MASSE` und `TAUSCH` (`kurbeltrieb.js`), `MOTOR` (`triebe.js`), `SOLL` (`vermessung.js`), `PLAN` (`service.js`), `CODES` (`game.js`), dazu Achsen, Getriebe, Tür, Scheibe, Sicherungen und Heizung. Danach geht man die Fehler durch, denn viele nennen ihre Autos unter `nur`. Besondere Formen stehen als Feld am Auto: `starr` Starrachse vorn, `sill` eigener Rahmen, `pritsche` Ladefläche, `reserve` Reserverad an der Hecktür, `radlauf` Kunststoff an den Radläufen, `bumper` Stoßstange ohne Lack, `bretter` Kunststoff an den Flanken, `rahmen` eigener Leiterrahmen, `stern` Stern auf der Haube. Beim Motor (`BAU`) heißt `reihe` Reiheneinspritzpumpe ohne Steuergerät und ohne Diagnosestecker, `kammer` Vorkammer, `frei` keine Drosselklappe, `abstell` Abstellen mit Unterdruck. Bei den Achsen (`VORN` in `achsen.js`) heißt `feder` Feder neben dem Dämpferbein, `klemme` Stabilisator ohne Koppelstange, `umlauf` Lenkgetriebe mit Lenkstange und Zwischenhebel statt Zahnstange. Nach der Kennung fragt man nur, wenn etwas wirklich nur dieses eine Auto betrifft.

**Golf IV, E46, Jimny und Ram:** Nachgelesen sind Maße, Leistung, Füllmengen, Bremsscheiben und die Drehmomente am Motor, das Einstellen der Pumpe-Düse-Elemente, der Druck der Tandempumpe und ihre O-Ringe, VANOS, Umschaltklappe und Entlüftung beim M54, die Achsgelenke, Vakuumnaben und das flatternde Lenkrad beim Jimny, Zündfolge, zwei Kerzen je Zylinder und Zylinderabschaltung beim HEMI. Beim E46 widersprechen einander zwei Quellen zur Hinterachse, hier gilt Brake & Front End. Aus dem Gedächtnis sind: Serviceplan vom E46, Lage der Riemenscheiben, der Steuerkette und ihrer Spanner, Wischer von Golf und Ram, Tank und Auspuff bei Jimny und Ram, Bild der Rückleuchten, Grenze der Mengenkorrektur (±1 mg gesund, ab 2 mg krank) und die meisten Teilepreise.

**Mercedes W124 250 D und Dacia Duster 1.5 dCi:** Nachgelesen sind beim W124 Maße, Leistung, Füllmengen, Drehmomente am Motor, an der Vorderachse und an der Lenkung, Kompression, Öffnungsdruck der Düsen, Glühkerzen, Lagerspiele, Kettenlängung samt Grenzen, das Abstellen mit Unterdruck, die Unterdruckpumpe und ihr Lager, der Streifen im Vorglührelais, die Leckölschläuche, die Plättchen unter den Einspritzdüsen und die Buchsen vom Lenkzwischenhebel. Die Menge der Förderpumpe (150 cm³ in 30 Sekunden) gilt laut Handbuch für den E 300 Diesel und ist hier übernommen. Beim Duster sind es Maße, Leistung, Füllmengen, Bremsen, fast alle Drehmomente, Ventilspiel, Kolbenüberstand, Öldruck und der Wechsel des Zahnriemens. Die Winkel der Achsen gelten beim Duster für den Logan auf derselben Plattform. Aus dem Gedächtnis sind beim W124 der Motorraum, die Lage der Querlenker am Aufbau, die Namen der hinteren Lenker, der Sturz hinten, das Drehmoment am Lenkzwischenhebel und die Radioskala, beim Duster die Radschrauben, die Lage der Rollen am Zahnriemen und das Reserverad im Korb, bei beiden die Preise der kleinen Teile und zum Teil der Serviceplan. Der W124 im Spiel hat weder Klimaanlage noch elektrische Fensterheber.

**Zylinder abstellen:** `matt` am Fehler sagt, wie viel ein Zylinder noch mitarbeitet (1 gesund, .15 fast nichts). Klopft der Motor, zeigt das Handspiel die Lautstärke, sonst die Drehzahl.

**Kilometerstand:** Zwölf Jahre lang fährt ein Auto viel, danach wenig, Diesel mehr als Benziner (`gefahren` in `game.js`).

**Pumpe-Düse:** Wer die Kipphebelwelle oder ein Element herausnimmt, muss danach den Abstand einstellen (`j.pdAuf`, Arbeit an `kopf.pdstell`), sonst nagelt der Motor. Die vier Elemente passen auf jeden Platz wie Injektoren.

**Neue Baugruppe:** Eintrag in `SCENES`, dazu in `karte.js` der Ort (`ORTE`), der Name und ein Zeichen. Was fest am Auto bleibt und trotzdem Teile verdeckt, kommt als `ebene: { vor, d }` dazu und wird vor dem genannten Teil gezeichnet.

**Alles Sichtbare antwortet:** Was in einem Bild zu sehen ist, ist entweder ein Teil und lässt sich ausbauen, oder es steht in `FEST` (`fest.js`) und sagt beim Antippen, was es ist und warum es dranbleibt. Nur leere Wände und Böden dürfen stumm sein. Nichts malen, was wie ein Teil aussieht und keines ist. Überdecken sich die Umrisse eines Eintrags, gehört `voll: 1` dazu, sonst wird die Überdeckung zum Loch.

**Mehrere Fehler:** Der erste steht direkt am Auftrag, alle weiteren in `j.mehr`. `Spiel.probleme(j)` macht aus jedem eine Ansicht des Auftrags mit nur diesem einen Fehler, und wer nach `fehler`, `geloest` oder `halb` fragt, gibt so eine Ansicht hinein. Ob das Auto an etwas leidet, sagt `Spiel.leidet(j, 'fehler1 fehler2')`, nie `j.fehler` allein. `genannt` hat der Kunde erzählt, `bekannt` ist dir selbst aufgefallen. Solange keines von beiden gilt, darf kein Text den Fehler verraten. Eine neue Klage braucht in `mehrere.js` ihr Gebiet (`GEBIET`), und in `STOERT` steht, welche Gebiete einander die Messwerte verfälschen.

**Nach jeder Änderung** die Zahl hinter `?v=` in `index.html` erhöhen, sonst mischen Handys alte und neue Dateien.

**Welcher Kunde kommt:** `anfrage()` zieht zuerst die Stufe (`MISCHUNG`, die eigene am häufigsten, leichtere werden seltener), dann die Klage, dann den Fehler und zuletzt das Auto. Klagen aus den letzten fünf Aufträgen (`G.zuletzt`) und schon gelernte Fehler kommen seltener dran, und eine Stufe mit wenigen Fällen drängt sich nicht vor. Ab wie viel Erfahrung ein Rang gilt, steht in `STUFEN`. Wer das ändert, rechnet alte Spielstände in `leiter()` um, `g.leiter` ist die Fassung.

**Lieferzeit:** Teile für Autos aus den USA und Japan brauchen länger. `norm: 1` am Teil heißt genormt und überall lagernd, zum Beispiel Glühlampen, Reifenventile und Ölfilter. Was am selben Tag bestellt wurde und noch nicht da ist, lässt sich stornieren (`storno`).

**Prüfung mit Handspiel:** `spiel` in `PROBEN` nennt das Spiel aus `Griff`. Es legt sein Ergebnis in `o.erg` ab, und was der Spieler dabei nicht angeschaut hat, steht auch nicht darin. `nur(c)` sagt, an welchen Autos es die Prüfung gibt.

**Sicherungen** kommen aus dem Sortiment im Regal und nicht aus dem Shop. Die Stärke sucht der Spieler aus: Zu klein brennt sofort durch, zu groß hält und kommt als Mangel zurück (`Elektrik.stecken`).

**Teile umbenennen oder verschieben:** alten und neuen Schlüssel in `UMZUG` (`game.js`) eintragen, sonst verlieren alte Spielstände das Teil.

**Arbeiten ohne neues Teil** stehen als `tun` am Teil. `lose`: nur am ausgebauten Teil. `immer`: auch wenn der Weg versperrt ist. `muss`: was dafür zusammengebaut und eingefüllt sein muss, wie beim Entlüften. Teile mit `bleibt` lassen sich nicht ausbauen.

**Werkbank:** Ein Aggregat, das ausgebaut noch weiter zerlegt wird, nennt unter `gruppen` seine Baugruppen (`kupplung.getriebe` hat `schalt` und `wellen`, `automatik.ausbau` hat `atrieb` und `trommel`). Die Baugruppe selbst sagt mit `offen(j)`, ab wann sie daliegt, und mit `bank: 1`, dass sie nicht am Auto ist. Solange innen etwas fehlt, kommt das Aggregat nicht zurück ins Auto, ein ganzes neues aber schon. `toolrein` ist das Werkzeug zum Einbauen, wenn es ein anderes ist als zum Ausbauen, und leer (`''`), wenn es keines braucht.

**Schaltgetriebe:** `getr` am Fehler sagt den Handspielen, was kaputt ist: `ohr` woher das Geräusch kommt, `kratzt`, `springt` und `spalt` welche Gänge es trifft, `zahn` welches Rad wie aussieht. Alle Felder stehen oben in `getriebespiele.js`. Welche Räder auf welcher Welle sitzen, steht in `QUER`, `ACHS` und `LAENGS` (`getriebe.js`), daraus kommen Bilder und Prüfungen. Die Zähnezahlen sind gezeichnet und keine Werksangaben.

**Automatik:** `PAKET` in `automat.js` nennt zu jeder Kupplung die Zahl der Reib- und Stahllamellen und das erlaubte Spiel, `GANG`, welche in welcher Stufe halten. Welche Familie ein Auto hat, folgt aus `getriebe` in `cars.js`. Bilder, Prüfungen und Handbuch lesen beides von dort. `auto` am Fehler sagt nur, was vom Normalen abweicht: Rutscht ein Paket, stehen dort seine Stufen, und den Text zu jeder Prüfung schreibt `BERICHT`. Alle Felder stehen oben in `automatfaelle.js`. Ist das Getriebe draußen, zeigt die Lupe seine Unterseite, darum rechnen `inLupe` und `punkte` dort um. Die Zahl der Lamellen beim 722.6 und W5A580 ist je Motor verschieden und hier angenommen. Beim 545RFE sind Kupplungen, Stufen, der Notgang im dritten und der zweite Filter nachgelesen, die Zahl der Stahllamellen, das erlaubte Spiel und die Schrauben der Glocke stammen aus dem Gedächtnis.

**Riemen und Ketten:** `MOTOR` in `triebe.js` nennt je Auto alle Räder als `[x, y, r, Zähne, Bauart]` und den Weg des Riemens. Ein `-` vor dem Rad heißt, dass er mit dem Rücken darüberläuft. `trieb` am Fehler sagt den Handspielen, was kaputt ist: `wo` das Lager mahlt, `nass` (1 wird lauter, −1 kurz leiser), `flucht` in Millimetern je Scheibe, `zahn` in Zähnen je Rad. `stellt` am Teil sind Arbeiten, die mit dem Auflegen schon erledigt sind, `steuern` heißt, dass nach dem Ausbau die Steuerzeiten nicht mehr stimmen, `tun.offen` nennt die Teile, die für eine Arbeit heraußen sein müssen. Die Länge auf dem Riemen ist aus der Zeichnung gerechnet und keine echte Teilenummer.

**Fehler, die je nach Bauart anders heißen** (Wasserpumpe am Zahnriemen, am Keilrippenriemen, elektrisch …), stehen in `FASSUNG` (`game.js`), damit alte Spielstände den richtigen finden.

**Je Auto verschieden** dürfen `nenn`, `need`, `bolts`, `nm`, `winkel`, `sorte` und `mass` am Teil sein, ebenso Namen und Texte in `FEST` und die Befunde am Fehler: einfach eine Funktion hinschreiben. Hängt der Sollwert einer Prüfung vom Auto ab, steht unter `buch`, was das Handbuch allgemein dazu sagt.

**Flüssigkeiten:** `nass` am Teil sagt, was beim Ausbauen ausläuft, `saft` ändert den Text dazu. `ablassen` und `fuellen` in `game.js` führen Buch. In einer Lösung heißt `f:oel` „Öl erneuert“, `c:teil` „Arbeit an diesem Teil gemacht“.

**Serviceheft:** `PLAN` in `service.js` nennt je Auto Kilometer und Jahre. `faellig` am Fehler sagt, welche Posten überzogen sind, `gelogen` einen Stempel, der nicht stimmt. Kilometerstand und Einträge ergeben sich daraus.

**Neuer Fehler:** Eintrag in `FEHLER` mit Klage `c`, Befunden je Prüfung `b`, Befunden je Teil `t`, Lösung `fix`, der Prüfung, die ihn verrät (`key`), und der Erklärung `warum`.

Das Vollbild gehört in der Spiele-App dem äußeren Fenster (`bande.full`), allein geöffnet merkt sich das Spiel den Schalter selbst (`schrauberbude.voll`). Der Akku-Drehmomentschlüssel zieht auf den Wert in `G.dm` an, richtig oder falsch entscheidet `akkuUrteil` in `handgriffe.js`.

Drehmomente, Grenzwerte und Füllmengen sind gerundete Richtwerte aus öffentlich zugänglichen Quellen. Am echten Auto gelten die Angaben des Herstellers.
