/* Sprüche: Familien, Geschenke, Erklärungen. */
window.Texte = (() => {
  const FAMILIE = ['Sternbacher', 'Herzog', 'Mondl', 'Glöckl', 'Tannhauser', 'Wachsler'];
  /* Was drin war. Kommt nach „Familie Mondl packt aus:“ */
  const GESCHENK = {
    normal: ['Socken. Schon wieder.', 'Ein Fonduegerät. Das vierte.', 'Ein Gutschein für „einmal Rasenmähen“.', 'Eine Krawatte mit Elchen drauf.', 'Ein Buch über das Loslassen. Von der Ex.', 'Eine Blockflöte. Die Eltern weinen.', 'Ein Schlagzeug. Die Nachbarn auch.', 'Das Kabel für das Geschenk vom Vorjahr.', 'Ein Pyjama im Partnerlook. Für den Hund.', 'Ein Laubbläser. Im Dezember.', 'Ein Selbstbräuner. Papa ist jetzt orange.', 'Ein Puzzle mit 5000 Teilen. Nur Himmel.', 'Ein Kochbuch. Das war ein Hinweis.', 'Ein Hometrainer-Handbuch. Der Hometrainer kommt noch.', 'Die Vase, die sie der Tante geschenkt haben.', 'Batterien. Nur Batterien.', 'Ein Jodelkurs. Für die ganze Familie.', 'Eine Waage. Es wird still im Raum.', 'Ein Nasenhaartrimmer. Danke, Oma.', 'Ein Massagegutschein, abgelaufen 2019.', 'Badesalz. Sie haben nur eine Dusche.', 'Ein Kuckucksuhr-Bausatz mit 412 Teilen.', 'Ein Raclette. Zum Fondue.', 'Ein Kaktus. Eingepackt von einem Mutigen.', 'Handschuhe. Zwei linke.', 'Ein Wasserkocher, der singt. Leider gut.', 'Eine Angel. Der Goldfisch ist nervös.', 'Ein Taschenrechner. Das Kind wollte ein Handy.', 'Ein Regenschirm, der sofort aufgeht. Am Christbaum.', 'Ein selbst gestrickter Pullover mit drei Ärmeln.'],
    glas: ['Eine Glaskugel. Hängt jetzt ganz oben, sicherheitshalber.', 'Omas Punschschüssel, Baujahr 1954.', 'Ein Buddelschiff. Schwimmt noch.', 'Sechs Sektgläser. Oder fünf. Schüttelt lieber nicht.'],
    kaputt: ['Ein Mosaik. War früher eine Vase.', 'Ein 200-teiliges Glaspuzzle. War so nicht geplant.', 'Eine Glaskugel zum Selberkleben.', 'Scherben. Bringen angeblich Glück.'],
    schwer: ['Ein Klavier. Niemand kann Klavier.', 'Eine Hantelbank. Wird ein schöner Kleiderständer.', 'Eine Gusseisenpfanne. Der Boden hat jetzt ein Loch.', 'Ein Amboss. Auf ausdrücklichen Wunsch der Oma.'],
    welpe: ['Ein Welpe! Er hat schon auf den Teppich gemacht.', 'Ein Welpe! Der Christbaum steht nicht mehr.', 'Ein Welpe! Das Raclette ist auch schon weg.'],
  };
  const NEU = {
    rutschen: ['wisch', 'Alles rutscht', 'Wisch übers Eis: Dein Engerl schlittert, bis etwas im Weg steht. Tipp auf das Feld daneben, wenn du nur einen kleinen Schritt willst.'],
    schubsen: ['matte', 'Ab auf die Matte', 'Rutschst du in ein Packerl hinein, schlittert es weiter. Kommt es über die Matte mit seinem Zeichen, ist es geliefert.'],
    splitt: ['splitt', 'Splitt', 'Auf Splitt bleibt alles stehen. Er kostet keinen Handgriff, aber ihr habt nur drei Schaufeln für alle.'],
    kind: ['kind', 'Neugierige Kinder', 'Die Zahl sagt, nach wie vielen Zügen ein Kind hinausschaut. Steht dann ein Engerl im Lichtstreifen, kostet das 2 Funken. Hinter Packerln seid ihr versteckt.'],
    glas: ['glas', 'Zerbrechlich', 'Kracht eine Kugel mit Schwung gegen Haus, Baum oder Rand, kostet das 1 Funken. Engerl, Splitt und die eigene Matte fangen sie sanft auf.'],
    onkel: ['onkel', 'Onkel Ferdl', 'Er schlittert nach jedem Zug in Pfeilrichtung und schiebt mit, was ihm im Weg steht. Rutscht ihr in ihn hinein, rutscht er davon.'],
    schwer: ['schwer', 'Schweres Packerl', 'Es rutscht höchstens zwei Felder weit. Mühsam, aber dafür brav.'],
    pflug: ['pflug', 'Schneepflug', 'Er räumt seine Straße leer und schiebt alles mit bis ans Ende. Auch euch. Manchmal ist das genau der richtige Bus.'],
    welpe: ['welpe', 'Ein Packerl, das bellt', 'Es hüpft nach jedem Zug ein Feld in Pfeilrichtung. Mit Glück sogar heim.'],
    krampus: ['krampus', 'Der Krampus', 'Er stapft zum nächsten Packerl und steckt es ein. Rutscht in ihn hinein, dann lässt er es fallen und sieht kurz Sterne.'],
  };
  const LOS = ['<b>Der Sternspritzer brennt.</b> Wer fängt an?', '<b>Leise, die Kinder horchen!</b>', '<b>Los geht’s.</b> Und bitte nicht hinfallen.'];
  const PURZEL = ['Hoppala!', 'Purzelbaum!', 'Drüber!'], AUTSCH = ['Hicks!', 'Hoppla, Tschuldigung!', 'Prost!'], ERTAPPT = ['Mama! Da ist ein Finger!', 'Ich hab was gesehen!', 'Papaaa!'], UFF = ['Leer ausgegangen.', 'Nichts zu sehen.'];
  const AUS = ['Der Sternspritzer ist aus, und die Kinder stehen vor dem leeren Baum. Oma singt, um Zeit zu gewinnen.', 'Das Glöckerl hat geläutet, aber ihr wart noch unterwegs. Papa verteilt vorerst Mandarinen.', 'Zu spät. Die Familie packt jetzt aus Verlegenheit die Kekse aus.'];
  const DA = ['Das Glöckerl läutet, die Türen gehen auf, und niemand hat euch gesehen. Fast niemand.', 'Alles geliefert. Das Christkind schickt aus dem Gipsbett ein Daumen-hoch.', 'Die Kinder schwören, sie hätten Flügel gesehen. Glaubt ihnen keiner.'];
  return { FAMILIE, GESCHENK, NEU, LOS, PURZEL, AUTSCH, ERTAPPT, UFF, AUS, DA };
})();
