/* Langfinger: was die Wachen sagen und was am nächsten Morgen in der Zeitung steht. */
(() => {
  window.Texte = {
    /** Erster Blick auf eine Tarnung, je Figur. */
    blick: [
      ['Noch ein Feuerlöscher? Na ja, sicher ist sicher.', 'Den müsste auch wer überprüfen.', 'Stand der gestern nicht links?'],
      ['Ah, Wasser!', 'Endlich steht hier was zum Trinken.', 'Ein Becherl geht noch.'],
      ['Wer hat denn die Lampe abgedreht?', 'Schöner Schirm. Hässlich, aber schön.', 'Die flackert so nervös.'],
      ['Die gehört einmal gegossen.', 'War die gestern auch schon da?', 'Ficus. Oder Finger. Irgendwas mit Fi.'],
      ['Ein Schweinderl! Leider kein Kleingeld.', 'Hat das gerade gequiekt?', 'Dickes Sparschwein. Gutes Jahr gehabt.'],
      ['Moderne Kunst. Versteh ich nicht.', 'Die schaut mich an.', 'Das soll der Gründer sein?'],
    ],
    /** Die Tarnung steht neben echter Deko. */
    passt: ['Zwei davon. Muss ein Angebot gewesen sein.', 'Alles in Ordnung hier.', 'Passt genau dazu. Sehr geschmackvoll.', 'Aha, im Doppelpack.'],
    enttarnt: ['Moment. Seit wann hat das Augen?', 'Du warst vorhin auch schon da!', 'Das hat geblinzelt!', 'Hab ich dich!'],
    stockt: ['Wer stellt denn das mitten in den Weg?', 'Da komm ich nicht vorbei.', 'Dann halt außen herum.'],
    lauscht: ['Was war das?', 'Hallo? Ist da wer?', 'Hab ich was gehört?'],
    schaum: 'Huiii!', wuff: 'Wuff! Wuff!', kreisch: ['KRAAH! Bankraub! Bankraub!', 'KRAAH! Hier sind sie!', 'KRAAH! Der Code ist sieben!'], piep: 'Piep. Bitte Platz machen.', blitz: 'Klick!',
    leer: 'Leer. Nur eine Socke vom Direktor.',
    zeitung: {
      klo: 'Der Direktor muss vorerst aufs Kundenklo.', papagei: 'Der Papagei hat inzwischen alles ausgeplaudert.', jause: 'Am schlimmsten trifft es eine Wache: „Meine Wurstsemmel ist auch weg!“', bild: 'Um das Porträt vom Direktor hat bisher niemand geweint.', gold: 'Das Gold war echt, der Rest der Bank eher nicht.', kette: 'Die Perlenkette gehörte der Frau Direktor. Oder der anderen Frau Direktor.', sack: 'Auf dem Geldsack stand groß „Geldsack“. Das sei ein Fehler gewesen.',
      blicke: (n, d) => `Die Wachen sahen ${n === 1 ? 'einmal' : `${n}-mal`} direkt hin. „Wir dachten, ${d} gehört dazu.“`, still: 'Die Wachen haben niemanden gesehen. „Es war ganz ruhig“, sagen alle.', gefangen: (n) => `${n === 1 ? 'Einmal war schon wer' : `${n}-mal war schon wer`} in der Besenkammer. Aufgesperrt wurde mit einer Büroklammer.`,
      alarm: 'Am Ende läutete jede Glocke im Haus. Die Beute liegt wieder im Tresor, die Pflanzen werden jetzt gezählt.', morgen: 'Um sechs Uhr früh sperrte die Putzfrau auf und fand mehr Einrichtung vor als am Vorabend.',
    },
  };
})();
