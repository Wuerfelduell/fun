/* Sprüche, Erklärungen und Filmkritiken */
window.Texte = {
  KUEHE: ['Muhriel', 'Kuhnigunde', 'Rindtraud'],
  /* neu in einer Nacht: [Bild, Titel, Text]. Bild: w:Wesen, k:Karte, h:Feld auf dem Hof oder ein Zeichen */
  NEU: {
    strahl: ['w:gruen', 'Glubschi will beamen', 'Der gelbe Strahl zeigt, welches Feld er nach eurem Zug leer räumt. Schiebt ihn weg, dreht ihn um oder stellt ihm wen anderen in den Strahl.'],
    beule: ['stoss', 'Anstoßen macht Beulen', 'Stößt ein Außerirdischer an Zaun, Haus, Kuh oder Kollegen, kriegt er eine Beule. Sein Kollege auch. Die Punkte zeigen, wie viele er noch aushält.'],
    mist: ['h:M', 'Der Misthaufen', 'Wer hineinrutscht, fliegt sofort heim. Kühen ist er egal.'],
    kreis: ['h:O', 'Kornkreise', 'Wer in den einen rutscht, kommt beim anderen heraus.'],
    schiff: ['w:schiff', 'Das Mutterschiff', 'Es saugt nach jedem Zug vier helle Felder leer. Kühe heraus, Außerirdische hinein: Ist es voll, platzt es.'],
  },
  WEG: { mist: ['Pfui!', 'Bäh!', 'Es riecht!'], heim: ['Mama!', 'Aua!', 'Ich will heim!', 'Unfair!'], strahl: ['Hoppla!', 'Falscher!', 'He!'], platz: ['Puff!'], sog: ['Huiii!', 'Schlürf!'], zufrieden: ['Meine Kuh!', 'Tschüss!'] },
  /* Was unten steht, wenn etwas passiert ist. $ ist der Name */
  MELDUNG: {
    kuh: ['$ ist weg. Sie hat noch gewunken.', '$ sieht jetzt die Milchstraße.', '$ wurde befördert.'],
    mist: ['$ sitzt im Mist und will nach Hause.', '$ hat den Mist gebaut. Und gefunden.', 'Ein warmes Bad für $.'],
    heim: ['$ hat genug von der Erde.', '$ schreibt eine schlechte Bewertung.', '$ fliegt heim und erzählt es anders.'],
    strahl: ['$ wurde vom eigenen Kollegen gebeamt.', '$ hat sich das anders vorgestellt.', 'Eigentor! $ ist weg.'],
    kostuem: ['Er fliegt mit der falschen Kuh heim. Das wird ein Gespräch.', 'Das Kostüm war zu gut.'],
    enttarnt: ['Der Reißverschluss ist aufgegangen!', 'Das war gar keine Kuh!'],
    teilt: ['Jetzt sind es zwei Blobbs.', 'Blobb und Blobb.'],
    besetzt: ['Der Landeplatz war besetzt. Das UFO dreht um.', 'Bonk. Da stand schon wer.'],
    kreis: ['Und wieder heraus. Niemand fragt, warum.', 'Einmal durchs Korn, bitte.'],
    muh: ['Muh.', 'Die Kuh kaut weiter.', 'Muh! Das war Absicht.'],
    leer: ['Gebeamt, aber da war nichts.', 'Ein sehr sauberes Stück Wiese.'],
    sog: ['Das Mutterschiff schlürft.', 'Schmatz. Das war Personal.'],
    fertig: ['Die Wiese raschelt.', 'Sie kommen näher.', 'Irgendwo summt etwas.'],
  },
  LOS: ['Irgendetwas glubscht im hohen Gras.', 'Es ist still. Zu still für Dienstag.', 'Die Kühe kauen. Noch.'],
  /* Filmkritik nach geretteten Kühen, 0 = alle weg: [Zitat, wer] */
  KRITIK: [
    [['Drei Kühe spielen mit. Kurz.', 'Kuh und Kino'], ['Milch gibt es jetzt nur noch im All.', 'Molkerei-Rundschau'], ['Ein trauriger Film über Hafermilch.', 'Der Landbote']],
    [['Eine Kuh überlebt. Sie will nicht darüber reden.', 'Der Landbote'], ['Spannend bis zum letzten Euter.', 'Kuh und Kino'], ['Reicht noch für einen Kaffee mit Milch.', 'Molkerei-Rundschau']],
    [['Zwei von drei. In der Schule wäre das ein Befriedigend.', 'Der Landbote'], ['Man vermisst die dritte Kuh ein bisschen.', 'Kuh und Kino'], ['Habe gelacht, geweint und gemuht.', 'Stallgeflüster']],
    [['Alle Kühe da. Außerirdische nehmen jetzt Ziegen.', 'Stallgeflüster'], ['Ein Meisterwerk mit sechs Hörnern.', 'Kuh und Kino'], ['Die Kühe haben nichts bemerkt. Großartig.', 'Molkerei-Rundschau']],
  ],
};
