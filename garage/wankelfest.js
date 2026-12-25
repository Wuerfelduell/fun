/* Was am RX-8 bleibt, wenn man schraubt: Schilder für alles, was in den Bildern rund um den Wankelmotor festsitzt.
   Für diese Baugruppen gilt nur die Tafel hier, für alle übrigen die allgemeine in fest.js. Aufbau wie dort: Wankel.FEST.baugruppe = [Name, Text, Fläche, { wenn, vor, strich, voll, lage }] */
(() => {
  const W = Wankel, G = Getriebe, { umriss, flanken, rand, VORN, WANNE } = W;
  const k = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const weg = (key) => (c, j) => !!(j && j.raus && j.raus.includes(key)), drin = (key) => (c, j) => !weg(key)(c, j);
  /** Flächen in Millimetern um die Wellenmitte, dx dy verschiebt sie für den Riementrieb */
  const vorn = (dy = 0) => () => `translate(${VORN[0]} ${VORN[1] + dy}) scale(${VORN[2]})`, laeufer = () => 'translate(170 262)';
  const DECKEL = 'M-90 128V54Q-90 42 -78 34Q-68 26 -69 8Q-68 -58 0 -60Q38 -58 54 -34L98 -28Q106 -26 106 -18V48Q106 58 96 60L74 66V128Z';
  const LUFT = 'Hier kommt die Luft herein. Zerlegt wird das Saugrohr bei Zündung & Luft.', AUS = 'Hier geht das Abgas hinaus. Zerlegt wird es bei Turbo & Abgas.', KERZEN = 'Unten zündet die führende Kerze zuerst, die obere folgt ein paar Grad später. So brennt der lange, schmale Brennraum gleichmäßig durch. Gewechselt werden sie bei Zündung & Luft.';
  const RAD = 'Es ist am Seitenteil angeschraubt und dreht sich nie. Der Läufer rollt mit seinem Zahnkranz darum herum und bleibt dadurch auf seiner Bahn.', SEITE = 'Grauguss, innen glatt geschliffen. Dahinter dreht sich der vordere Läufer.', WANNEN = 'Darin steht das Motoröl. Ausgebaut wird sie bei Ölwanne & Filter.';
  const rundum = (dy) => [
    ['Ansaugkanal', LUFT, k(-132, -122, 48, 82), { lage: vorn(dy) }], ['Abgaskanal', AUS, k(-138, 22, 54, 96), { lage: vorn(dy) }], ['Kerzen vom vorderen Läufer', KERZEN, k(96, -50, 54, 86), { lage: vorn(dy) }], ['Ölwanne', WANNEN, 'M-84 104H84V126L72 150H-72L-84 126Z', { lage: vorn(dy) }], ['Vorderes Seitenteil', SEITE, umriss(0, 0, 1, 14), { lage: vorn(dy) }],
  ];
  /** Die Kanäle im Seitenteil, einmal für den Einlass, einmal für den Auslass */
  const EIN = 'M278 172Q300 178 297 208Q284 214 273 202Z', AB = 'M272 260H295Q298 286 276 286Z';

  Wankel.FEST = {
    motor: [
      ['Seitenteile', 'Aus Grauguss, eines vorn, eines hinten, eines zwischen den Läufern. In ihnen sitzen Einlass und Auslass, Ventile gibt es keine.', k(58, 238, 36, 96) + k(138, 238, 38, 96) + k(220, 238, 36, 96)],
      ['Laufbahn vom vorderen Läufer', 'In diesem Gehäuse aus Aluminium dreht sich Läufer 1. Zwei Kerzen zünden kurz nacheinander, weil der Brennraum lang und schmal ist.', k(94, 238, 44, 96)],
      ['Laufbahn vom hinteren Läufer', 'Hier dreht sich Läufer 2. Der Motor hat keine Kolben, darum zählt man Läufer statt Zylinder.', k(176, 238, 44, 96)],
      ['Unteres Saugrohr', 'Sechs Kanäle, drei für jeden Läufer. Die zweiten und dritten gehen erst auf, wenn die Drehzahl steigt.', k(54, 74, 206, 80)],
      ['Stirndeckel', 'Dahinter läuft die Kette der Ölpumpe. Zerlegt wird er bei Stirnseite & Dosieröl.', k(28, 184, 30, 154)],
      ['Riemenscheibe und Geberscheibe', 'Sie sitzen vorn auf der Exzenterwelle. Die Riemenscheibe kommt beim Riementrieb heraus, die Geberscheibe bei Stirnseite & Dosieröl.', k(4, 244, 26, 80)],
      ['Getriebe', 'Es sitzt hinten am Motor. Ausgebaut wird es bei Getriebe & Kupplung.', 'M256 150H316V172H360V318H316V340H256Z'],
      ['Ölfilter', 'Er steht aufrecht oben auf dem Motor. Gewechselt wird er bei Ölwanne & Filter.', o(78, 206, 20)],
      ['Öleinfüllstutzen', 'Ein langer Hals, in dem gern Kondenswasser stehen bleibt. Heller Schleim am Deckel heißt bei diesem Motor noch lange nicht, dass eine Dichtung hin ist.', o(44, 164, 15)],
      ['Längsträger', 'Er trägt vorn das ganze Auto. Der Kasten vom Luftfilter sitzt gleich darüber.', k(112, 352, 250, 28)],
    ],
    riemen: [
      ...rundum(18),
      ['Stirndeckel', 'Er schließt den Motor vorn öldicht ab. Dahinter sitzen die Kette der Ölpumpe und das Drucklager der Welle. Ausgebaut wird er bei Stirnseite & Dosieröl.', DECKEL, { lage: vorn(18), wenn: drin('wstirn.deckel') }],
      ['Ende der Exzenterwelle', 'Hier sitzt sonst die Riemenscheibe.', o(180, 250, 16), { wenn: weg('riemen.daempfer') }],
    ],
    oel: [
      ['Halter vom Ölfilter', 'Er sitzt vorn oben auf dem Motor. Das Öl kommt gekühlt von den beiden Ölkühlern, geht hier durch den Filter und dann in die Welle.', k(110, 32, 226, 74)],
      ['Getriebe', 'Es sitzt hinten am Motor. Ausgebaut wird es bei Getriebe & Kupplung.', k(256, 146, 104, 210)],
      ['Stirndeckel', 'Auch an ihm ist die Ölwanne festgeschraubt. Zerlegt wird er bei Stirnseite & Dosieröl.', k(28, 164, 32, 176)],
      ['Motor von unten', 'Fünf Gehäuseteile hintereinander: Guss, Aluminium, Guss, Aluminium, Guss. Eine Kurbelwelle hängt hier nicht, der Motor ist unten geschlossen.', k(60, 156, 198, 192)],
      ['Fenster im Gehäuse', 'Hier rinnt das Öl in die Wanne zurück, das die Läufer von innen gekühlt hat.', k(102, 196, 30, 108) + k(184, 196, 30, 108)],
      ['Ansaugsieb der Ölpumpe', 'Hier saugt die Pumpe das Öl aus der Wanne. Das Gitter hält groben Schmutz auf, zum Beispiel Krümel von alter Dichtmasse.', k(118, 226, 62, 52)],
    ],
    abgas: [
      ['Auslässe am Motor', 'Drei Löcher für zwei Läufer. Das Abgas kommt hier noch brennend heraus, darum sind Krümmer und Hitzeschild so groß.', k(16, 20, 200, 92)],
    ],
    kupplung: [
      ['Hinteres Seitenteil vom Motor', 'Hier wird das Getriebe angeflanscht.', 'M0 62H84Q96 62 96 74V300L82 318H0Z'],
      ['Ölwanne', 'Darin steht das Motoröl. Zerlegt wird sie am Unterboden, unter dem Schutz.', 'M0 319H78L70 352H0Z'],
      ['Hinteres Ende der Exzenterwelle', 'Es ist ein Kegel mit Gewinde und Keil. Darauf steckt das Schwungrad.', o(110, 190, 20), { wenn: weg('kupplung.getriebe') }],
      ['Kardanwelle', 'Sie bringt die Kraft vom Getriebe nach hinten. Ausgebaut wird sie beim Antriebsstrang.', (c) => { const [x, y] = G.flansch(c); return k(x, y - 20, 85, 40); }, { wenn: (c, j) => drin(Strang.anschluss(c))(c, j) }],
      ['Getriebeausgang', 'Das Getriebe von der anderen Seite. Hier geht hinten die Kardanwelle hinein, und rundum dichtet der Simmerring.', o(...G.LUPE, 55), { wenn: weg('kupplung.getriebe') }],
    ],
    wstirn: [
      ['Motor von oben', 'So liegen die beiden Laufbahnen hintereinander. In jeder stecken zwei Öldüsen, dazwischen und an den Enden sitzen die Seitenteile aus Guss.', k(20, 40, 300, 38)],
      ...rundum(0),
      ['Wasserpumpe', 'Der Riemen der Lichtmaschine treibt sie an. Ausgebaut wird sie beim Riementrieb.', o(-4, -108, 35), { lage: vorn(), wenn: drin('riemen.wapu') }],
      ['Festes Zahnrad', RAD, o(0, 0, 34), { lage: vorn(), wenn: weg('wstirn.distanz') }],
      ['Riemenscheibe', 'Sie sitzt vorn auf der Exzenterwelle. Ausgebaut wird sie beim Riementrieb.', o(0, 0, 45), { lage: vorn(), wenn: drin('riemen.daempfer'), vor: 'dosier' }],
    ],
    wankel: [
      ['Vorderes Seitenteil', 'Die unterste Schicht, auf ihr steht der ganze Motor.', rand(14) + k(14, 308, 72, 46), { voll: 1 }],
      ['Festes Zahnrad', RAD, o(226, 234, 33), { wenn: weg('wankel.laeufer1') }],
      ['Einlass', 'Der Läufer selbst gibt ihn frei und schließt ihn wieder, während er vorbeistreicht. Ventile braucht der Motor darum nicht.', EIN, { wenn: weg('wankel.laeufer1') }],
      ['Auslass', 'Beim RX-8 sitzt er im Seitenteil, bei früheren Wankelmotoren war er in der Laufbahn. So mischt sich kaum noch Frischluft ins Abgas.', AB, { wenn: weg('wankel.laeufer1') }],
      ['Ständer', 'Der Motor steht auf seiner Stirnseite. So geht eine Schicht nach der anderen nach oben weg.', k(2, 354, 96, 50)],
    ],
    laeufer: [
      ['Läufer', 'Ein Dreieck aus Grauguss mit bauchigen Seiten. An jeder Seite liegt ein eigener Arbeitsraum: In einem wird angesaugt und verdichtet, im zweiten brennt es, aus dem dritten geht das Abgas hinaus.', flanken(1.28, 104), { lage: laeufer }],
      ['Zahnkranz', 'Mit ihm rollt der Läufer auf dem festen Zahnrad am Seitenteil ab. Er dreht sich dabei einmal, während die Welle sich dreimal dreht.', o(0, 0, 61) + o(0, 0, 54), { lage: laeufer }],
      ['Die Spitze vom Läufer, vergrößert', 'Unten drücken zwei Federn, oben streicht die Leiste über die Laufbahn. Läuft der Motor, presst sie der Gasdruck zusätzlich an.', o(306, 172, 48)],
    ],
    fluegel: [
      ['Seitenwand', 'Hier hinten ist die Tür angeschlagen. Zerlegt wird das Blech in der Karosserie.', k(0, 0, 90, 400)],
      ['Öffnung der vorderen Tür', 'Eine Säule in der Mitte gibt es nicht. Zuerst muss die vordere Tür auf, erst dann lässt sich die hintere öffnen.', 'M300 0H360V400H290L300 372Z'],
      ['Türblech', 'Innen steckt eine senkrechte Verstärkung. Sie ersetzt die Säule, die dem Auto in der Mitte fehlt.', W.TUER],
      ['Seitenscheibe', 'Klein und fest, aber hinten sitzt man ohnehin tief.', 'M112 52H222Q250 56 258 74L264 122H112Z'],
      ['Scharniere', 'Sie sitzen hinten statt vorn. Darum geht diese Tür nach hinten auf.', k(80, 74, 24, 28) + k(80, 286, 24, 28)],
      ['Fenster im Türblech', 'Hinter der Verkleidung kommt man hier an Gurt und Züge.', k(128, 152, 118, 78) + k(128, 246, 88, 84), { wenn: weg('fluegel.pappe') }],
    ],
  };
})();
