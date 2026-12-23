/* Sprüche und Orden. */
window.Texte = {
  gehalten: ['Hängengeblieben!', 'Das Seil hält!', 'Kurz mal baumeln.', 'Aussicht genießen!'],
  alle: ['Alle abwärts!', 'Abflug!', 'Team-Ausflug nach unten!', 'Dominoeffekt!'],
  bricht: ['Knacks!', 'Der war locker.', 'Ups, Kieselstein.'],
  gut: ['Hält. Ab jetzt ist der Griff fest.', 'Wackelt, aber hält. Ab jetzt ist er sicher.', 'Glück gehabt: Der Griff sitzt.'],
  da: { heinz: '„War eh nicht steil“, sagt Heinz.', oma: 'Oma Trude verteilt Gugelhupf an alle.', jodler: 'Sepp jodelt jetzt im Rettungswagen weiter.', flieger: 'Franz fragt, ob jemand seinen Schirm gesehen hat.', wandler: 'Siggi schläft noch immer. Er weiß von nichts.', selfie: 'Chantal hat 412 Fotos. Auf allen ist sie.', manager: 'Dr. Koffer verlangt eine Rechnung.' },
  ende: {
    zeit: ['Das Gewitter ist da. Alle sitzen nass in der Hütte.', 'Zu spät. Der Berg hat jetzt geschlossen.', 'Es blitzt. Ab in die Hütte, morgen ist auch ein Tag.'],
    pflaster: ['Die Pflaster sind aus. Jetzt braucht die Bergrettung eine Bergrettung.', 'So viele blaue Flecken passen auf kein Foto.', 'Das Team liegt im Gipsbett und spielt Karten.'],
    sieg: ['Alle unten, alle dran, alle hungrig.', 'Gerettet! Die Gäste wollen nächste Woche wiederkommen.', 'Sauber. Der Hüttenwirt gibt eine Runde aus.'],
    heli: ['Alle im Hubschrauber! Der Pilot hat kurz mitgejodelt.', 'Abflug! Einer musste auf der Kufe sitzen.'],
  },
  /** Orden: [was gezählt wird, Titel, Satz mit der Zahl] */
  orden: [
    ['da', 'Lebensretter', (n) => `${n} ${n === 1 ? 'Gast' : 'Gäste'} abgeliefert`], ['halt', 'Fels in der Brandung', (n) => `${n}-mal andere gehalten`], ['flug', 'Freiflieger', (n) => `${n}-mal abgestürzt`], ['probe', 'Vorkoster', (n) => `${n} ${n === 1 ? 'bröseligen Griff' : 'bröselige Griffe'} getestet`],
    ['haken', 'Schmuckverkäufer', (n) => `${n} Haken eingeschlagen`], ['gib', 'Paketdienst', (n) => `${n}-mal Gäste verschickt`], ['zieh', 'Aufzug', (n) => `${n}-mal andere hochgezogen`], ['jause', 'Jausenfinder', () => 'die verlorene Jause gefunden'], ['ab', 'Fahrstuhl nach unten', (n) => `${n}-mal abgeseilt`], ['geh', 'Bergziege', (n) => `${n} Felder geklettert`],
  ],
  /** Für alle, die keinen Orden mehr bekommen */
  nichts: [['Seelische Stütze', 'hat sehr überzeugend genickt'], ['Aussichtsbeauftragter', 'hat das Panorama bewacht'], ['Gegengewicht', 'war da, und das war schwer genug'], ['Wetterfrosch', 'hat gleich gesagt, dass es regnet'], ['Knotenprüfer', 'hat an jedem Knoten einmal gezupft'], ['Hüttenkenner', 'weiß, wo es den besten Kaiserschmarrn gibt']],
};
