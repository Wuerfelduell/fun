/* Sprüche, Erklärungen und Schlagzeilen */
window.Texte = {
  /* neu im Ausbruch: [Bild, Titel, Text]. Bild: t:Tier oder Zeichen */
  NEU: {
    ziel: ['tatze', 'Jedes Tier hat ein Ziel', 'Die Tatze zeigt, wer nach dem nächsten Zug wohin läuft. Ist es dort, stellt es jedes Mal Unfug an. Wer ihm im Weg steht, hält es auf.'],
    kroete: ['t:kroete', 'Schildkröte', 'Bremst um einen Schritt. Dafür verträgt sie sich mit allen und passt zwischen jeden Streit.'],
    zoff: ['blitz', 'Zoff in der Reihe', 'Löwe und Krokodil dürfen nie direkt neben Zebra, Pinguin, Affe, Gans oder Strauß gehen. Blitzt es am Ende deines Zuges, haut das ängstliche Tier ab und alle hinter ihm auch.'],
    affe: ['t:affe', 'Der Affe drängelt', 'Nach jedem Zug tauscht er mit dem Tier vor ihm. Frei hüpft er über Häuser.'],
    gans: ['t:gans', 'Die Gans läuft jedem nach', 'Steht sie neben einer Reihe, wenn sie dran ist, hängt sie sich von selbst hinten an. Auch hinter den Löwen.'],
    elefant: ['t:elefant', 'Der Elefant braucht zwei', 'Zum Einfangen muss ein zweiter Pfleger höchstens zwei Felder vom Elefanten entfernt stehen.'],
    maus: ['t:maus', 'Die Maus', 'Alle mögen sie. Nur der Elefant nicht, der haut sofort ab.'],
    bahn: ['bahn', 'Die Straßenbahn', 'Die Zahl zählt die Züge, bis sie kommt. Was dann auf den Schienen steht, wird aus der Reihe gerissen, samt allen dahinter.'],
    strauss: ['t:strauss', 'Der Strauß', 'Frei rennt er doppelt so schnell. In deiner Reihe schenkt er dir einen Schritt.'],
    stinker: ['t:stinker', 'Das Stinktier', 'Hinter ihm geht keiner, außer die Schildkröte. Also ganz ans Ende damit.'],
    tore: ['tor', 'Zwei Tore', 'Löwe und Krokodil müssen ins Raubtierhaus mit den Zähnen. Alle anderen ins Zootor.'],
    kroko: ['t:kroko', 'Das Krokodil', 'Raubtier wie der Löwe, schwimmt aber durch den Fluss. Vom Ufer aus kannst du es fangen.'],
    nacht: ['mond', 'Finster', 'Im Dunkeln siehst du nur Augen. Wer dahintersteckt, erkennst du ab zwei Feldern Entfernung.'],
    schluessel: ['schluessel', 'Der Schlüssel', 'Solange dieser Affe frei ist, sperrt er immer wieder ein Gehege auf. Den fangt ihr besser zuerst.'],
  },
  UNFUG: {
    zebra: ['frisst Streifen ins Blumenbeet.', 'hat die Tulpen aufgegessen.', 'verlangt Dressing zum Beet.'], pinguin: ['sitzt in der Eistruhe und macht nicht auf.', 'bestellt zwölf Kugeln Hering.', 'schläft im Vanilleeis.'],
    kroete: ['isst den Salat. Sehr, sehr langsam.', 'blockiert die Kassa seit gestern.', 'wurde als Salatschüssel verkauft.'], loewe: ['hat die Wurst probiert. Alle.', 'steht hinter der Theke. Der Metzger davor.', 'zahlt nicht. Es traut sich keiner fragen.'],
    affe: ['jongliert mit Melonen. Schlecht.', 'gibt Rabatt auf Bananen: 100 %.', 'bewirft die Kundschaft mit Obst.'], gans: ['zwickt den Bäcker.', 'hat alle Semmeln angepickt.', 'schnattert die Schlange zusammen.'],
    elefant: ['duscht im Stadtbrunnen.', 'hat den Brunnen ausgetrunken.', 'spritzt den Bürgermeister nass.'], maus: ['wohnt jetzt im Emmentaler.', 'hat den Käse gelocht.', 'gründet im Käseladen eine Familie.'],
    strauss: ['steckt den Kopf in den Sandkasten.', 'hat die Sandburg besetzt.', 'brütet auf einem Fußball.'], stinker: ['testet Parfüm. Umgekehrt.', 'mischt einen eigenen Duft.', 'hat die Parfümerie verbessert, findet es.'],
    kroko: ['liegt am Beckenrand. Das Bad ist leer.', 'macht den Bademeister.', 'hat das Dreimeterbrett gegessen.'],
  },
  ZOFF: { raub: ['„Ich wollte nur schnuppern!“', '„Der schaut mich so an!“', '„Ich bin zu jung zum Mittagessen!“'], maus: ['Der Elefant hat eine Maus gesehen.', '„IIIH! Eine Maus!“'], stinker: ['„Puh! Da geh ich nicht!“', 'Tränen in den Augen, Beine in der Hand.'] },
  GANS: ['Die Gans hält dich für ihre Mama.', 'Die Gans läuft dir nach. Sie stellt keine Fragen.', 'Schnatter. Eine mehr.'],
  AFFE: ['Der Affe drängelt sich vor.', 'Der Affe kennt keine Schlange.', '„Darf ich mal?“ Der Affe wartet nicht.'],
  BAHN: ['Bimmel, bimmel! Nächster Halt: mitten durch.', 'Die Linie 4 bremst für niemanden.', '„Zurückbleiben, bitte!“'],
  HEIM: ['Eingecheckt!', 'Rein mit euch!', 'Tür zu!', 'Daheim!'],
  LOS: ['Immer schön hintereinander.', 'Ruhig bleiben. Sie riechen Panik.', 'Zählt lieber zweimal.', 'Wer hat das Tor offen gelassen?'],
  /* Die Zeitung am Tag danach, nach Sternen, 0 = nicht geschafft */
  URTEIL: [
    ['Bürgermeister sperrt Zoo zu und zieht aufs Land', 'Stadt gehört jetzt den Tieren. Müllabfuhr klappt besser', 'Zoo sucht neue Pfleger. Dringend'],
    ['Alle Tiere zurück, Stadt noch nicht ganz', 'Zoo wieder voll. Blumenbeete, Wurst und Nerven leer', 'Ausbruch beendet. Aufräumen dauert bis Ostern'],
    ['Tiere spazieren brav heim, nur der Brunnen klagt', 'Pfleger haben alles im Griff. Fast alles', 'Schönste Parade seit Jahren war ein Versehen'],
    ['Ausbruch? Welcher Ausbruch? Niemand hat etwas gemerkt', 'Pfleger zu Ehrenbürgern ernannt. Gans auch', 'Zoo zählt nach: alle da, sogar einer mehr'],
  ],
};
