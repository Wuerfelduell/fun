/* Die Wörter. BEKANNT erkennt der König: Reihenfolge = Ausgänge des Netzes in netz.bin, also nie umsortieren.
   Den Wortlaut darf man ändern. BLIND kennt er nicht, hier darf alles dazu. */
(() => {
const BEKANNT = `
ein Flugzeug, ein Wecker, ein Rettungswagen, ein Engel, eine Ameise, ein Apfel, ein Spargel, eine Axt, ein Rucksack, eine Banane, ein Pflaster,
ein Stadel, ein Basketball, eine Fledermaus, eine Badewanne, ein Bär, ein Bart, ein Bett, eine Biene, ein Gürtel, eine Parkbank, ein Fahrrad,
ein Fernglas, ein Vogel, eine Geburtstagstorte, ein Buch, ein Bumerang, ein Mascherl, ein Hirn, ein Brot, eine Brücke, ein Brokkoli, ein Besen,
ein Kübel, eine Planierraupe, ein Schmetterling, ein Kaktus, ein Taschenrechner, ein Kalender, ein Kamel, eine Kamera, ein Lagerfeuer, eine Kerze,
eine Kanone, ein Kanu, ein Auto, eine Karotte, eine Burg, eine Katze, ein Handy, ein Sessel, ein Kronleuchter, eine Kirche, eine Uhr, eine Wolke,
ein Kompass, ein Computer, ein Keks, ein Sofa, eine Kuh, eine Krabbe, ein Krokodil, eine Krone, ein Kreuzfahrtschiff, eine Tasse, ein Diamant,
ein Hund, ein Delfin, ein Donut, eine Tür, ein Drache, eine Bohrmaschine, ein Schlagzeug, eine Ente, eine Hantel, ein Ohr, ein Elefant, ein Brief,
ein Auge, eine Brille, ein Ventilator, eine Feder, ein Zaun, ein Hydrant, ein Kamin, ein Feuerwehrauto, ein Fisch, ein Flamingo, eine Taschenlampe,
Schlapfen, eine Stehlampe, eine Blume, ein UFO, ein Fuß, eine Gabel, ein Frosch, eine Bratpfanne, eine Giraffe, Weintrauben, Gras, eine Gitarre,
ein Hamburger, ein Hammer, eine Hand, eine Harfe, ein Hut, Kopfhörer, ein Igel, ein Hubschrauber, ein Helm, ein Pferd, ein Krankenhaus,
ein Heißluftballon, ein Hotdog, eine Sanduhr, ein Haus, eine Zimmerpflanze, ein Eis, eine Jacke, ein Gefängnis, ein Känguru, ein Schlüssel,
eine Tastatur, ein Messer, eine Leiter, eine Laterne, ein Blatt, ein Bein, eine Glühbirne, ein Leuchtturm, ein Blitz, ein Löwe, ein Lippenstift,
ein Hummer, ein Lutscher, eine Landkarte, ein Megafon, eine Meerjungfrau, ein Mikrofon, ein Affe, ein Mond, eine Gelse, ein Motorrad, ein Berg,
eine Maus, ein Schnurrbart, ein Mund, ein Schwammerl, ein Nagel, eine Halskette, eine Nase, ein Tintenfisch, eine Zwiebel, eine Eule, ein Pinsel,
eine Palme, ein Panda, eine Hose, eine Büroklammer, ein Fallschirm, ein Papagei, eine Erdnuss, eine Birne, Erbsen, ein Bleistift, ein Pinguin,
ein Klavier, ein Schwein, ein Polster, eine Ananas, eine Pizza, ein Polizeiauto, ein Eis am Stiel, ein Erdapfel, eine Steckdose, eine Handtasche,
ein Hase, ein Radio, Regen, ein Regenbogen, ein Rechen, eine Fernbedienung, ein Nashorn, eine Achterbahn, Rollschuhe, ein Segelboot, ein Sandwich,
eine Säge, ein Saxofon, ein Schulbus, eine Schere, ein Skorpion, ein Schraubenzieher, eine Schildkröte, eine Wippe, ein Hai, ein Schaf, ein Schuh,
eine kurze Hose, eine Schaufel, ein Waschbecken, ein Skateboard, ein Totenkopf, ein Hochhaus, ein Smiley, eine Schnecke, eine Schlange,
eine Schneeflocke, ein Schneemann, ein Fußball, ein Socken, eine Spinne, ein Löffel, ein Eichkätzchen, eine Stiege, ein Stern, ein Stethoskop,
eine Stopptafel, eine Erdbeere, eine Straßenlaterne, ein U-Boot, ein Koffer, eine Sonne, ein Schwan, ein Pullover, eine Schaukel, ein Schwert,
eine Spritze, ein Tisch, eine Teekanne, ein Teddybär, ein Telefon, ein Fernseher, ein Tennisschläger, ein Zelt, der Eiffelturm, die Mona Lisa,
ein Tiger, ein Toaster, ein Klo, ein Zahn, eine Zahnbürste, eine Zahnpasta, ein Tornado, ein Traktor, eine Ampel, ein Zug, ein Baum, eine Posaune,
ein Lastwagen, eine Trompete, ein T-Shirt, ein Regenschirm, eine Unterhose, eine Vase, eine Geige, eine Waschmaschine, eine Wassermelone, ein Wal,
ein Rad, eine Windmühle, eine Weinflasche, ein Weinglas, eine Armbanduhr, ein Zebra
`.trim().split(/,\s*/);
const BLIND = `
Muskelkater, Liebeskummer, Stau, Bürgermeister, Schlagobers, Sonnenbrand, Schlüsselbund, Bauchweh, Blasmusik, Christbaum, Weihnachtsmann, Osterhase,
Zahnarzt, Friseur, Hochzeit, Fasching, Schnitzel, Kaiserschmarrn, Würstelstand, Riesenrad, Bierkrug, Kater nach der Party, Lederhose, Dirndl, Almhütte,
Skilift, Schneeballschlacht, Eislaufen, Rodel, Lawine, Freibad, Sprungbrett, Bademeister, Luftmatratze, Sandburg, Schatzkarte, Pirat, Ritter, Hexe,
Gespenst, Vampir, Roboter, Außerirdischer, Astronaut, Einhorn, Dinosaurier, Zauberer, Zwerg, Riese, Prinzessin, Froschkönig, Rotkäppchen, Rapunzel,
Aschenputtel, Frankenstein, Superheld, Detektiv, Einbrecher, Bankräuber, Schwiegermutter, Zwillinge, Baby, Schnuller, Kinderwagen, Opa, Lehrer, Koch,
Müllabfuhr, Briefträger, Tankstelle, Parkplatz, Kreisverkehr, Zebrastreifen, Autobahn, Tunnel, Reifenpanne, Strafzettel, Führerschein, Flughafen, Fahrstuhl,
Rolltreppe, Klopapier, Dusche, Staubsauger, Bügeleisen, Kühlschrank, Wäscheleine, Hängematte, Grillabend, Spiegelei, Knödel, Leberkässemmel, Brezel, Ketchup,
Popcorn, Zuckerwatte, Kaugummi, Kaffeepause, Kino, Selfie, Akku leer, Passwort, Computervirus, Kein Empfang, Lottogewinn, Sparschwein, Würfel, Schach, Schnapsen,
Kegeln, Darts, Minigolf, Elfmeter, Torwart, Rote Karte, Marathon, Seiltänzer, Clown, Zirkus, Kasperl, Orchester, Karaoke, Tanzkurs, Kuss, Umarmung, Albtraum,
Schlafwandler, Schnarchen, Niesen, Schluckauf, Gänsehaut, Kitzeln, Ohrwurm, Glatze, Tattoo, Muskelprotz, Turmbau, Vogelscheuche, Maulwurf, Regenwurm, Kuhfladen,
Bienenstich, Hundehaufen, Katzenklo, Goldfischglas, Dackel, Pudel, Faultier, Steinbock, Murmeltier, Yeti, Vulkan, Wasserfall, Insel, Nordpol, Wüste, Erdbeben,
Überschwemmung, Vollmond, Sternschnuppe, Weltall, Baustelle, Kran, Presslufthammer, Schweißer, Hochofen, Baggersee, Erdkugel, Zeitreise, Flaschenpost, Kompott,
Zahnlücke, Holzweg, Eselsbrücke, Handschuh, Löwenzahn, Geldregen, Donnerwetter, Eifersucht, Langeweile, Höhenangst, Montag, Feierabend, Urlaub, Geheimnis,
Heuriger, Maibaum, Krampus, Perchtenlauf, Kirtag, Jodler, Schuhplattler, Watschen, Gipfelkreuz, Seilbahn, Kuhglocke, Melkmaschine, Misthaufen, Traktorrennen,
Käsekrainer, Germknödel, Palatschinken, Apfelstrudel, Sachertorte, Mozartkugel, Marillenknödel, Gulasch, Spaghetti, Sushi, Döner, Fondue, Lagerkoller,
Hausschuhe, Schneekugel, Adventkranz, Lebkuchenhaus, Schneepflug, Skischuh, Schneeketten, Wärmflasche, Taschentuch, Sauna, Whirlpool, Massage, Fitnessstudio,
Trampolin, Hüpfburg, Geisterbahn, Autodrom, Zuckerbäcker, Rasenmäher, Gartenzwerg, Komposthaufen, Gießkanne, Heckenschere, Akkuschrauber, Wasserwaage, Rohrbruch,
Stromausfall, Gerüst, Betonmischer, Dachdecker, Kettensäge, Werkzeugkasten, Bauhelm, Umzug, Ikea-Regal, Mülltrennung, Waschbär, Stinktier, Chamäleon, Qualle,
Seepferdchen, Papageientaucher, Nacktschnecke, Mückenstich, Ameisenhaufen, Hundeleine, Hufeisen, Maulkorb, Navi, Drohne, Fernlicht, Blitzer, Wohnwagen,
Schlauchboot, Rettungsring, Anker, Leuchtstift, Schummelzettel, Klassenfahrt, Pausenbrot, Schulglocke, Zeugnis, Hausaufgaben, Wahlkampf, Bundeshymne,
Steuererklärung, Geldwäsche, Warteschlange, Beamter, Chef, Kündigung, Gehaltserhöhung, Bewerbung, Mittagsschlaf, Dauerwelle, Zopf, Augenbrauen, Nasenbohrer,
Achselhaare, Mundgeruch, Knutschfleck, Heiratsantrag, Scheidung, Eheringe, Blind Date, Flirt, Türsteher, Diskokugel, Konfetti, Polonaise, Trinkspiel
`.trim().split(/,\s*/);
const VIELE = new Set(['Schlapfen', 'Weintrauben', 'Kopfhörer', 'Erbsen', 'Rollschuhe']);
/** „ein Hund“ -> „Hund“ */
const nackt = (w) => w.replace(/^(ein|eine|der|die) /, '');
const W = { BEKANNT, BLIND, nackt, frage: (w) => (VIELE.has(w) ? 'Sind das ' : 'Ist das ') + w + '?', doch: (w) => (VIELE.has(w) ? 'Das sind doch ' : 'Das ist doch ') + w + '!' };
if (typeof module !== 'undefined') module.exports = W; else window.Woerter = W;
})();
