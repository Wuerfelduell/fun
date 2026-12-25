/* Elektrische Bremse (Feld sbc am Auto, bisher nur der Mercedes S211). Das Pedal ist nur ein Schalter mit Gefühl: Zwei Sensoren messen seinen Weg,
   und eine Hydraulikeinheit bremst mit dem Druck aus einem Speicher. Erst wenn sie ausfällt, drückt der Fuß direkt auf die Vorderräder.
   sbc.druck ist kein Teil zum Anfassen: „ausbauen“ heißt mit dem Tester abschalten und den Druck ablassen, „einbauen“ heißt wieder einschalten.
   Alles, wo Bremsflüssigkeit oder ein Kolben frei wird, braucht ihn vorher weg, denn die Anlage prüft sich beim Öffnen der Tür von selbst.
   Das Feld sb am Fehler füttert Messungen, Bilder und Spiele, siehe werte(). Prüfungen und Fehler stehen in luftfaelle.js. */
window.Sbc = (() => {
  const { box, disc, ring, P, L, fins, vf, grund } = Zeichne, { tester } = Niveau, O = '#23282b', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', GUSS = 'url(#mGuss)', KUNST = '#262c2f', HELL = '#dfe5e7';
  const hat = (c) => !!c.sbc, weg = (j, k) => !!j && j.raus.includes(k);

  /* Messwerte. Was am Fehler nicht im Feld sb steht, ist gesund.
        dauer    % der vorgesehenen Bremsungen          speicher bar, wenn er voll ist       nach    bar nach zehn Tritten       fuellt  Sekunden, bis er wieder voll ist
        horch    kurz lang still oft = was die Pumpe beim Öffnen der Tür macht               stuetz  Volt der Stützbatterie ohne und mit Last
        pedal    gleich springt = die beiden Sensoren   masse    Volt, die am Massekabel hängen bleiben    luft  Rad, in dessen Leitung Luft ist: vl vr hl hr
        kontakt  heil durch = Verschleißkontakt am Belag */
  const GESUND = { dauer: 61, speicher: 152, nach: 126, fuellt: 5, horch: 'kurz', stuetz: [12.7, 12.1], pedal: 'gleich', masse: .03, luft: '', kontakt: 'heil' };
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].sb && !Spiel.geloest(v)).map((v) => FEHLER[v.fehler].sb) : []);
  const werte = (j) => offen(j).reduce((w, n) => Object.assign(w, n), { ...GESUND });

  // ---------- Bild ----------
  const leitung = (d) => L(d, O, 6.500) + L(d, '#aab4b8', 4), ader = (d, f, w = 2.500) => L(d, O, w + 2) + L(d, f, w);
  const RAEDER = [[44, 326], [44, 376], [206, 326], [206, 376]];
  /** Vier Leitungen vom Block zu den Rädern: vorn rechts, vorn links, hinten rechts, hinten links. Im Bild ist vorn links und die Fahrerseite unten. */
  const WEGE = ['M136 244V270H44V312', 'M156 244V282H22V376H32', 'M196 244V270H206V312', 'M216 244V282H228V376H218'];
  function bild(c, j) {
    const aus = weg(j, 'sbc.druck');
    return grund('#4d5654') + P('M-6 -6H366V34Q180 58 -6 34Z', '#38424a', 0) + L('M-6 34Q180 58 366 34', '#6d7b80', 4) // Kotflügelkante
      + P('M22 344Q22 306 60 306H196Q238 306 238 344V358Q238 396 196 396H60Q22 396 22 358Z', '#5b6668') + P('M84 316H176L166 386H94Z', '#46505a', 1.2) + RAEDER.map(([x, y]) => disc(x, y, 13, 'url(#mScheibe)') + disc(x, y, 5, GUSS, 1) + box(x + 5, y - 8, 8, 16, 3, '#c23a2d')).join('')
      + leitung('M-6 122H92V170H112') + leitung('M-6 138H78V186H112') // vom Pedal, nur für den Notfall
      + ader('M88 78H112', '#c23a2d', 3.500) + ader('M-6 104H112', '#d9a02c') + box(300, 262, 40, 12, 3, '#59656a') + disc(320, 256, 5, STAHL)
      + (aus ? tester(254, 326, 'Bremse', 'aus', 1) : '');
  }
  const hydr = (c, j) => box(110, 152, 132, 94, 6, ALU) + [128, 154, 180, 206].map((x) => disc(x + 6, 172, 8, '#8d979b') + disc(x + 6, 172, 3, '#59646a', 1)).join('') + [136, 156, 196, 216].map((x) => box(x - 6, 236, 12, 10, 2, '#8d979b')).join('') + L('M122 196H230', '#8d979b', 2) + `<text x="176" y="222" text-anchor="middle" font-size="17" font-weight="700" fill="#33393c">SBC</text>` + box(104, 84, 144, 70, 8, KUNST) + vf(114, 94, 60, 40, 8) + (offen(j).some((n) => n.dauer >= 100) ? disc(236, 144, 4, '#c23a2d', 1) : '');
  const pumpe = () => box(48, 166, 64, 62, 14, '#59656a') + L('M60 170V224M72 168V226', '#3a4448', 2) + box(44, 184, 8, 26, 3, KUNST) + box(100, 178, 12, 38, 3, ALU);
  const speicher = (c, j) => box(240, 184, 20, 22, 3, STAHL) + disc(292, 194, 42, '#30373a') + `<path d="M262 172A38 38 0 0 1 300 158" fill="none" stroke="#6b767a" stroke-width="4" stroke-linecap="round"/>` + L('M252 194H332', '#1b2023', 2) + `<text x="292" y="190" text-anchor="middle" font-size="13" font-weight="700" fill="${HELL}">N₂</text>`;
  const leitungen = () => WEGE.map(leitung).join('');
  const stecker = () => box(182, 64, 62, 26, 5, '#1b2023') + box(188, 58, 50, 10, 3, '#8d979b') + ader('M213 58V34', '#59656a', 9);
  const stuetz = (c, j) => box(14, 58, 76, 46, 4, '#23292c') + box(18, 52, 14, 8, 2, STAHL) + box(72, 52, 14, 8, 2, STAHL) + box(24, 70, 56, 20, 2, '#d9c23a') + `<text x="52" y="85" text-anchor="middle" font-size="13" font-weight="700" fill="${O}">12 V</text>`;
  const masse = (c, j) => { const d = 'M242 232H282Q320 232 320 254'; return L(d, O, 9) + L(d, offen(j).some((n) => n.masse > .1) ? '#7d8a5a' : '#c98146', 6) + L(d, '#fff', 1.200, .35) + disc(320, 256, 8, '#c5cccf') + disc(320, 256, 3, '#59646a', 1); };

  SCENES.sbc = {
    name: 'Elektrische Bremse', wenn: hat, bg: bild,
    teile: [
      { id: 'hydr', name: 'Hydraulikeinheit mit Steuergerät', d: hydr, need: ['sbc.druck', 'sbc.stecker', 'sbc.leitung', 'sbc.masse', 'sbc.pumpe', 'sbc.speicher'], bolts: [[118, 160], [234, 160], [118, 238]], nm: 9, min: 90, preis: 1480, fit: 'code', hinweis: 'Ventile für jedes Rad, dazu das Steuergerät. Es liest das Pedal, die Raddrehzahlen und die Lenkung und entscheidet, wie stark jedes Rad bremst.' },
      { id: 'pumpe', name: 'Pumpenmotor', d: pumpe, need: ['sbc.druck', 'sbc.stecker'], bolts: [[106, 184], [106, 210]], nm: 6, min: 35, preis: 285, fit: 'code', hinweis: 'Ein Elektromotor mit Kohlebürsten. Er pumpt den Speicher voll, beim Fahren alle paar Bremsungen einmal.' },
      { id: 'speicher', name: 'Druckspeicher', d: speicher, need: ['sbc.druck'], bolts: [[250, 194]], nm: 40, min: 25, preis: 195, fit: 'code', hinweis: 'Eine Kugel mit einer Membran. Auf einer Seite ist Stickstoff, auf der anderen drückt die Pumpe Bremsflüssigkeit hinein. Das Gas ist die Feder.' },
      { id: 'leitung', name: 'Bremsleitungen zu den Rädern', d: leitungen, need: ['sbc.druck'], bolts: [[136, 250], [156, 250], [196, 250], [216, 250]], nm: 14, min: 35, preis: 88, fit: 'fin' },
      { id: 'masse', name: 'Massekabel der Hydraulikeinheit', d: masse, bolts: [[320, 256]], nm: 10, min: 10, preis: 16, fit: 'mm', lager: 1, tun: { id: 'blank', label: 'Massepunkt blank machen', min: 15, danach: 'Blankes Metall auf blankem Metall, darüber eine Schicht Schutzwachs.' } },
      { id: 'stecker', name: 'Stecker der Hydraulikeinheit', d: stecker, need: ['sbc.druck'], min: 5, preis: 0, hinweis: 'Ein großer Stecker mit Hebel. Der Hebel zieht ihn auf die Stifte und verriegelt ihn.', tun: { id: 'trocknen', label: 'Kontakte trocknen und reinigen', min: 20, lose: 1, stoff: 'reiniger', danach: 'Trocken und blank. Die Dichtung im Stecker ist neu gefettet.' } },
      { id: 'stuetz', name: 'Stützbatterie', d: stuetz, bolts: [[25, 56], [79, 56]], nm: 5, min: 12, preis: 74, fit: 'mm', lager: 1, hinweis: 'Eine zweite kleine Batterie nur für die Bremse. Fällt die große aus, kann das Auto noch ein paarmal kräftig bremsen.' },
      { id: 'druck', name: 'Druck in der Bremse', d: (c, j) => (weg(j, 'sbc.druck') ? tester(254, 326, 'Bremse', 'aus', 1) : tester(254, 326, 'Bremse', 'an', 0)), min: 6, preis: 0, tool: 'obd2', worte: ['Bremse abschalten', 'Bremse einschalten'], hinweis: 'Die Anlage prüft sich von selbst, sobald jemand eine Tür öffnet. Wer dann die Finger am Sattel hat, verliert sie. Darum schaltet man sie vor jeder Arbeit mit dem Tester ab.' },
    ],
  };

  // ---------- Was bei diesem Auto an der übrigen Bremse anders ist ----------
  const { anders, ohne, nicht } = Sonder(hat, 'Elektrische Bremse');
  ohne('hydr', 'bkv'); nicht(KLAGEN, 'pedal'); nicht(PROBEN, 'pedalgefuehl pedalhalten'); // das Pedal spürt nichts von der Bremse
  anders('rad', 'sattel', { need: ['rad.rad', 'sbc.druck'] });
  anders('hydr', 'schlauch', { need: ['rad.rad', 'sbc.druck'] });
  /** Statt Verstärker und Hauptzylinder: ein Gehäuse mit Kolben für den Notfall, einer Feder für das Gefühl im Fuß und zwei Sensoren */
  anders('hydr', 'hbz', { nenn: 'Pedaleinheit mit Wegsensoren', need: ['sbc.druck'], bolts: [[233, 124], [233, 216]], nm: 20, min: 45, preis: 330, fit: 'code', hinweis: 'Zwei Sensoren messen, wie weit und wie schnell du trittst. Eine Feder macht das Gefühl im Fuß. Die zwei Leitungen arbeiten nur, wenn die Elektrik ausfällt.',
    d: (c, j) => box(64, 152, 168, 40, 8, ALU) + L('M100 154V190M128 154V190', '#8d979b', 2) + disc(74, 172, 7, STAHL) + box(150, 192, 60, 34, 8, '#8b969b') + Array.from({ length: 6 }, (_, i) => L(`M${158 + i * 8} 197v24`, '#59656a', 2.400)).join('') + box(168, 118, 52, 36, 5, KUNST) + box(176, 108, 30, 12, 3, '#d9a02c') + L('M191 108V66Q191 52 176 52H-6', O, 6) + L('M191 108V66Q191 52 176 52H-6', '#d9a02c', 3.500) + box(227, 112, 10, 116, 2, STAHL) });
  // Der Verschleißkontakt steckt im Belag vorn. Ist der Belag dünn, schleift die Scheibe ihn durch, und im Display kommt eine Meldung.
  const rad = SCENES.rad.teile; rad.splice(rad.findIndex((t) => t.id === 'sattel'), 0, { id: 'kontakt', name: 'Verschleißkontakt', wenn: hat, d: (c, j) => L('M250 208Q214 262 226 344Q232 372 214 402', O, 6) + L('M250 208Q214 262 226 344Q232 372 214 402', '#59656a', 3.500) + box(238, 194, 22, 26, 4, offen(j).some((n) => n.kontakt === 'durch') ? '#8a5a2c' : '#d9a02c'), need: ['rad.rad', 'rad.sattel'], min: 6, preis: 12, fit: 'mm', lager: 1, hinweis: 'Ein Draht in einem Stück Kunststoff. Er steckt im Belag und wird mit ihm dünner.' });
  anders('rad', 'belag', { need: ['rad.rad', 'rad.sattel', 'rad.kontakt'] });

  const FEST = [
    ['Spritzwand', 'Die Blechwand zwischen Motorraum und Innenraum. Dahinter sitzt das Pedal.', 'M-6 -6H366V36Q180 60 -6 36Z'],
    ['Leitungen vom Pedal', 'Fällt die Elektrik aus, drückt der Fuß über diese zwei Rohre direkt auf die Vorderräder. Das Pedal geht dann weit und schwer, und hinten bremst gar nichts.', 'M-6 122H92V170H112M-6 138H78V186H112', { strich: 16 }],
    ['Kabel vom Pedal', 'Auf ihm kommt an, wie weit und wie schnell du trittst. Eine andere Verbindung zwischen Fuß und Bremse braucht es im Normalfall nicht.', 'M-6 104H112', { strich: 14 }],
    ['Radbremsen', 'Jedes Rad hat seine eigene Leitung und seine eigenen Ventile. So kann das Auto ein Rad allein bremsen, wenn es ins Schleudern kommt.', 'M22 344Q22 306 60 306H196Q238 306 238 344V358Q238 396 196 396H60Q22 396 22 358Z'],
    ['Massepunkt', 'Hier ist das Massekabel an die Karosserie geschraubt. Rost darunter macht dem Strom den Weg schwer.', 'M296 244h48v34h-48Z', { wenn: (c, j) => weg(j, 'sbc.masse') }],
    ['Tester an der Bremse', 'Die Bremse ist abgeschaltet, im Speicher ist kein Druck mehr. So darf man an ihr arbeiten, aber fahren darf man so nicht.', 'M254 326h92v58h-92Z', { wenn: (c, j) => weg(j, 'sbc.druck') }],
  ];
  return { hat, werte, offen, FEST, GESUND, WEGE };
})();
