/* Denkaufgaben, erzeugt mit test/aufgaben-bauen.js. u: Mindestabstand der Fugen in Viertelsteinen, v[n]: Vorrat an Steinen der Länge n */
(function (root) {
  root.Aufgaben = [
    {"name":"Probemauer","text":"Der Polier schaut zu. Kein Druck.","u":1,"v":[0,0,2,0,5],"plan":["########","########","########"]},
    {"name":"Hochbeet","text":"Für die Tomaten von Frau Huber.","u":1,"v":[0,0,0,6,3],"plan":["##########","##########","##########"]},
    {"name":"Grillplatz","text":"Muss bis Samstag stehen. Die Würstel sind schon da.","u":1,"v":[0,2,1,4,6],"plan":["####....####","####....####","############","############"]},
    {"name":"Stiege","text":"Für einen Dackel. Kurze Beine.","u":1,"v":[0,0,4,4,4],"plan":["....####","....####","..######","..######","########","########"]},
    {"name":"Hundehütte","text":"Der Bewohner knurrt schon.","u":1,"v":[0,0,7,2,3],"plan":["############","##SSSSSSSS##","####oooo####","####oooo####"]},
    {"name":"Schmaler Rauchfang","text":"Hier ist kein Platz für Fehler.","u":1,"v":[0,0,10,6,1],"plan":["######","######","######","######","######","######","######"]},
    {"name":"Halber Versatz","text":"Ab jetzt schaut der Bauleiter: Fugen müssen einen halben Stein Abstand halten.","u":2,"v":[0,0,4,0,8],"plan":["##########","##########","##########","##########"]},
    {"name":"Gartentor","text":"Das Tor kommt später. Vielleicht.","u":2,"v":[0,0,2,0,11],"plan":["####....####","####....####","####....####","############","############"]},
    {"name":"Kapelle","text":"Klein, aber der Pfarrer kommt.","u":2,"v":[0,0,6,0,9],"plan":["....####....","....####....","..########..","..########..","############","############"]},
    {"name":"Der Turm","text":"Oben wohnt niemand. Zum Glück.","u":2,"v":[0,0,10,0,13],"plan":["########","########","########","########","########","########","########","########","########"]},
    {"name":"Burgzinne","text":"Der Nachbar hat auch eine.","u":2,"v":[0,0,10,0,13],"plan":["####..####..####","####..####..####","################","################","################"]},
    {"name":"Meisenkasten","text":"Hier wird gebrütet. Leise mauern.","u":2,"v":[0,0,6,2,10],"plan":["############","############","#####NN#####","############","############"]},
    {"name":"Dreiviertelmond","text":"Beim Händler gab es nur krumme Längen.","u":1,"v":[0,0,4,18,2],"plan":["##############","##############","##############","##############","##############"]},
    {"name":"Kellerfenster","text":"Damit die Erdäpfel was sehen.","u":2,"v":[0,0,6,0,14],"plan":["################","####SSSSSSSS####","######oooo######","################","################"]},
    {"name":"Garage","text":"Das Auto ist breiter als gedacht.","u":2,"v":[0,2,4,2,11],"plan":["################","################","##SSSSSSSSSSSS##","####oooooooo####","####oooooooo####","####oooooooo####"]},
    {"name":"Pizzaofen","text":"Bezahlt wird in Pizza.","u":2,"v":[0,1,12,1,11],"plan":["......####......","......####......","################","####SSSSSSSS####","######oooo######","######oooo######","################"]},
    {"name":"Hühnerstall","text":"Vier Damen, ein Eingang.","u":2,"v":[0,2,9,2,12],"plan":["....########....","..############..","################","####SSSS########","#####oo####NN###","#####oo#########"]},
    {"name":"Schiefer Giebel","text":"Der Architekt nennt es modern.","u":2,"v":[0,1,6,1,14],"plan":["##..............","#####...........","########........","###########.....","##############..","################","################"]},
    {"name":"Bröselziegel","text":"Beim Abladen ist was runtergefallen.","u":1,"v":[0,2,24,2,1],"plan":["############","############","############","############","############"]},
    {"name":"Vogelhotel","text":"Ausgebucht bis September.","u":2,"v":[0,1,10,5,13],"plan":["##############","##NN######NN##","##############","######NN######","##############","##NN######NN##","##############"]},
    {"name":"Stadttor","text":"Es muss ein Pferd durchpassen.","u":2,"v":[0,2,8,2,16],"plan":["###..######..###","################","################","####SSSSSSSS####","######oooo######","######oooo######","######oooo######"]},
    {"name":"Zwei Fenster","text":"Eins zum Rausschauen, eins zum Zurückschauen.","u":2,"v":[0,2,2,6,10],"plan":["################","##SSSS####SSSS##","###oo######oo###","###oo######oo###","################"]},
    {"name":"Wirtshaus","text":"Die Gäste sitzen schon.","u":2,"v":[0,2,6,6,20],"plan":["################","################","##SSSS####SSSS##","###oo######oo###","###oo######oo###","################","################","################"]},
    {"name":"Meisterstück","text":"Wer das schafft, darf Pause machen.","u":2,"v":[0,2,10,2,21],"plan":["....########....","..############..","################","##SSSSSSSS##NN##","####oooo########","####oooo########","################","##NN############","################"]},
  ];
  if (typeof module !== 'undefined') module.exports = root.Aufgaben;
})(typeof window !== 'undefined' ? window : globalThis);
