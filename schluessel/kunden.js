/* Die Kunden: Sonderregel und Sprüche. brav und krumm ändern nur die Nachbarregel. nurWett: Die Sonderregel gilt nur im Wettfeilen. Ihre Bilder stehen in bild.js unter derselben id. */
(() => {
  const LISTE = [
    { id: 'tropf', name: 'Herr Tropf', sonder: '', spruch: 'Die Wanne läuft. Seit einer Stunde.', auf: 'Das Wasser wollte auch raus.', zu: 'Er duscht jetzt beim Nachbarn. Beim Nachbarn regnet es durch die Decke.' },
    { id: 'miezner', name: 'Frau Miezner', sonder: 'katze', regel: 'Minka legt sich immer auf die zuletzt gefeilte Kerbe.', spruch: 'Minka will nur helfen.', auf: 'Minka hat Verwandtschaft.', zu: 'Minka war die ganze Zeit durch die Katzenklappe drin.' },
    { id: 'ritter', name: 'Ritter Rostfrei', sonder: 'rost', regel: 'Rost: Manchmal bröselt eine Stufe mehr weg.', spruch: 'Seit 1348 nicht geölt.', auf: 'Drinnen trägt er am liebsten Schaum.', zu: 'Er belagert jetzt seine eigene Burg.' },
    { id: 'hund', name: 'Waldi', sonder: 'brav', spruch: 'Wuff. (Mein Mensch ist da drin.)', auf: 'Der Mensch lag brav im Körbchen.', zu: 'Waldi zieht zum Fleischhauer.' },
    { id: 'pirat', name: 'Käpt’n Holzweg', sonder: 'gold', nurWett: true, regel: 'Goldene Kerben zählen doppelt.', spruch: 'Den Schlüssel hat der Papagei verschluckt.', auf: 'In der Truhe: die nächste Truhe.', zu: 'Er sitzt jetzt auf der Truhe und nennt es Sessel.' },
    { id: 'yeti', name: 'Yeti Hubert', sonder: 'eis', regel: 'Eis taut, sobald eine Kerbe daneben sitzt.', spruch: 'Mir ist nicht kalt. Mir ist fad.', auf: 'Endlich Strandurlaub.', zu: 'Er baut sich eine Freundin aus Schnee. Sie hat einen Schlüssel.' },
    { id: 'graf', name: 'Graf Zahnweh', sonder: 'krumm', spruch: 'In zehn Minuten geht die Sonne auf.', auf: 'Er hat sich heimlich ein Solarium gekauft.', zu: 'Es hat kurz gezischt. Jetzt ist der Graf Streusand.' },
    { id: 'paul', name: 'Party-Paul', sonder: 'luege', regel: 'Genau ein Hinweis ist falsch!', spruch: 'Isch wohn hier. Glaub isch.', auf: 'Paul wohnt hier gar nicht.', zu: 'Paul schläft im Stehen. Einhörner können das.' },
    { id: 'hulda', name: 'Hulda von Spuk', sonder: '', spruch: 'Ich kann durch Wände. Meine Handtasche nicht.', auf: 'Die Handtasche war schon drin. Und beleidigt.', zu: 'Hulda spukt jetzt im Stiegenhaus. Mit Handtasche.' },
    { id: 'santa', name: 'Weihnachtsmann', sonder: 'pakete', nurWett: true, regel: 'In manchen Kerben steckt schon Trinkgeld.', spruch: 'Der Kamin war enger als letztes Jahr.', auf: 'Drinnen sitzt schon der Osterhase.', zu: 'Geschenke gibt es heuer durch den Briefschlitz.' },
  ];
  const K = { LISTE, finde: (id) => LISTE.find((k) => k.id === id) };
  if (typeof module !== 'undefined') module.exports = K; else window.Kunden = K;
})();
