/* Airbags und Gurte, für alle Autos mit einer Airbag-Sicherung im Plan (elektrik.js).
   Die Baugruppe airbag zeigt das Lenkrad von vorn, darunter den Fahrersitz von der Seite und links die Autospitze mit dem Crashsensor.
   Vor jeder Arbeit muss die Batterie ab: Das Steuergerät hat eigene Kondensatoren und könnte sonst noch eine Minute lang zünden.
   Das Feld ab am Fehler füttert Messungen, Bilder und Spiele, siehe werte(). Prüfungen und Fehler stehen in airbagfaelle.js, Handspiele in airbagspiele.js. */
window.Airbag = (() => {
  const { box, disc, ring, P, L, fins, vf, grund } = Zeichne, O = '#23282b', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', GUSS = 'url(#mGuss)', KUNST = '#30373a', DUNKEL = '#262c2f', ZUEND = '#f2c62f', HELL = '#dfe5e7';
  const hat = (c) => !!Elektrik.platz(c, 'airbag'), weg = (j, k) => !!j && j.raus.includes(k);
  /** Diese Autos erkennen am Sitz, ob jemand drinsitzt, und schalten danach den Airbag vom Beifahrer. Aus dem Gedächtnis. */
  const matte = (c) => /^(s211|w204|e90|e46|mini|golf7|a4|focus|octavia|superb|passat|prius|mustang|model3|ram|c300)$/.test(c.id);
  /** Bei diesen sitzt vorn kein eigener Sensor, dort misst das Steuergerät allein. Aus dem Gedächtnis. */
  const vorn = (c) => hat(c) && !/^(golf4|e46|jimny|wrangler|panda|clio|sprinter|ka|yaris|wj)$/.test(c.id);

  /* Messwerte. Was am Fehler nicht im Feld ab steht, ist gesund.
        lampe    geht | bleibt | kommt (und geht wieder) | falsch (hängt an der Öllampe) | nie
        sitz     '' | flackert = beim Schieben des Sitzes
        hupe     '' | stumm = in keiner Stellung | halb = nur in der Mitte
        kreis    Ohm im Zündkreis vom Fahrer-Airbag, mit Prüfwiderstand gemessen
        matte    Ohm der Sitzmatte, wenn niemand drinsitzt      schloss  '' | klebt
        gurt     '' | steht = der Gurtstraffer hat gezündet      sensor   '' | gruen
        unterm   '' | offen = Stecker unter dem Sitz halb offen | geklemmt = Kabelstrang liegt auf der Schiene
        deckel   '' | falsch = hinter dem Deckel im Lenkrad ist kein Airbag */
  const GESUND = { lampe: 'geht', sitz: '', hupe: '', kreis: 2.3, matte: 620, schloss: '', gurt: '', sensor: '', unterm: '', deckel: '' };
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].ab && !Spiel.geloest(v)).map((v) => FEHLER[v.fehler].ab) : []);
  const werte = (j) => offen(j).reduce((w, n) => Object.assign(w, n), { ...GESUND });

  // ---------- Bild ----------
  const LX = 96, LY = 116, ader = (d, f = ZUEND, w = 3) => L(d, O, w + 2.400) + L(d, f, w);
  /** Das Zeichen der Lampe: jemand sitzt, und vor ihm geht der Airbag auf */
  const zeichen = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${f}" fill="none" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><circle cx="-3" cy="-8" r="2.600" fill="${f}"/><path d="M-4 -3V4H4L7 9M-7 -4V7H-1"/><circle cx="6" cy="-4" r="4.600"/></g>`;
  const lenkrad = (x, y, r = 57) => ring(x, y, r, 12, DUNKEL) + `<path d="M${x - r + 3} ${y - 14}A${r} ${r} 0 0 1 ${x - 20} ${y - r + 3}" fill="none" stroke="#5f6b70" stroke-width="3" stroke-linecap="round"/>` + P(`M${x - r + 5} ${y - 8}H${x - 20}V${y + 12}H${x - r + 6}ZM${x + r - 5} ${y - 8}H${x + 20}V${y + 12}H${x + r - 6}ZM${x - 9} ${y + 18}H${x + 9}L${x + 7} ${y + r - 5}H${x - 7}Z`, KUNST);
  const SITZ = 'M206 304Q198 274 222 270H296Q312 270 312 288V316H212Z', LEHNE = 'M290 276Q296 206 314 186Q324 178 338 184Q346 190 342 214L330 306H298Z';
  function bild(c, j) {
    const an = offen(j).some((n) => /bleibt|kommt/.test(n.lampe)), front = vorn(c);
    return grund('#5a625e') + P('M-6 -6H366V74Q250 92 180 88Q90 84 -6 62Z', '#33403a', 0) + L('M-6 62Q90 84 180 88Q250 92 366 74', '#6d7b80', 4)
      + P('M34 52Q36 12 96 10Q156 12 158 52Z', '#1b2023') + ring(72, 38, 14, 1.600, '#6d7b80') + ring(120, 38, 14, 1.600, '#6d7b80') + (an ? `<circle cx="96" cy="26" r="13" fill="#ff8c2a" opacity=".28"/>` : '') + zeichen(96, 27, .85, an ? '#ff9a3c' : '#4a5458')
      + `<g opacity=".9">${box(222, 22, 118, 40, 7, '#3b4843')}<text x="281" y="48" text-anchor="middle" font-size="15" font-weight="600" fill="#8f9d97" letter-spacing="2">AIRBAG</text></g>`
      + P('M154 128H210V262H154Z', '#454e4b') + box(164, 134, 36, 50, 8, '#2b3134') + disc(182, 150, 9, '#59656a') // Mitteltunnel
      + P('M-6 356H366V406H-6Z', '#3a3632', 0) + L('M-6 356H366', '#59504a', 3) + box(204, 344, 112, 9, 3, '#8b969b') + L('M226 316V344M296 316V344', O, 7) + L('M226 316V344M296 316V344', '#8b969b', 4)
      + P('M346 60H366V356H346Z', '#48534f') + P(LEHNE, '#4d463f') + box(316, 150, 36, 30, 10, '#4d463f') + P(SITZ, '#5b5249') + L('M218 286H300', '#6f655a', 2.400)
      + (front ? P('M42 406V318Q44 292 66 284Q85 278 104 284Q126 292 128 318V406Z', (j && j.farbe) || '#7f8c88') + L('M60 384Q58 326 68 302M110 384Q112 326 102 302', O, 1.400, .6) + P('M52 392Q85 374 118 392L114 406H56Z', '#24343c') + P('M46 312Q48 300 60 296L62 306Q54 308 50 318ZM124 312Q122 300 110 296L108 306Q116 308 120 318Z', '#dfe9ec', 1.200) + L('M54 291Q85 274 116 291', '#262c2f', 6) + `<circle cx="85" cy="282" r="6" fill="none" stroke="${ZUEND}" stroke-width="2.600"/>` + L('M85 276V256', ZUEND, 1.800) + ader('M106 242H148', ZUEND, 2.400) : '')
      + ader('M96 172V210H148', ZUEND, 2.400);
  }
  /** Von der Säule zum Schloss, wenn beide da sind */
  const gurtband = (c, j) => (weg(j, 'airbag.straffer') ? '' : L('M346 172Q300 196 232 250', '#1b2023', 11) + L('M346 172Q300 196 232 250', '#59636a', 7.500) + L('M352 172V330', '#1b2023', 9) + L('M352 172V330', '#59636a', 6));
  const feder = (c, j) => { const w = Array.from({ length: 150 }, (_, i) => { const a = i / 7, r = 9 + i * .115; return `${i ? 'L' : 'M'}${(LX + Math.cos(a) * r).toFixed(1)} ${(LY + Math.sin(a) * r).toFixed(1)}`; }).join(''); return disc(LX, LY, 29, KUNST) + `<path d="${w}" fill="none" stroke="${ZUEND}" stroke-width="1.900"/>` + disc(LX, LY, 7, STAHL) + box(LX - 8, LY + 24, 16, 10, 2, ZUEND) + (offen(j).some((n) => n.hupe) ? L(`M${LX + 14} ${LY + 12}l8 6`, KUNST, 6) + L(`M${LX + 13} ${LY + 11}l3 5M${LX + 21} ${LY + 15}l3 6`, ZUEND, 2) : ''); };
  const kissen = () => P(`M${LX - 28} ${LY - 16}Q${LX} ${LY - 28} ${LX + 28} ${LY - 16}L${LX + 23} ${LY + 18}Q${LX} ${LY + 28} ${LX - 23} ${LY + 18}Z`, '#3a4246') + L(`M${LX - 20} ${LY - 13}Q${LX} ${LY - 21} ${LX + 20} ${LY - 13}`, '#6b767a', 2) + `<text x="${LX}" y="${LY + 7}" text-anchor="middle" font-size="11" font-weight="700" fill="#aeb9bd">AIRBAG</text>`;
  const geraet = () => box(148, 196, 70, 46, 4, ALU) + [[154, 202], [212, 202], [154, 236], [212, 236]].map(([x, y]) => disc(x, y, 3, '#59646a', 1)).join('') + P('M172 211h14v-6l12 10l-12 10v-6h-14z', '#59656a', 1) + box(158, 240, 48, 12, 3, ZUEND);
  const unterm = (j, x) => offen(j).some((n) => n.unterm === x);
  /** Vom Steuergerät zum Stecker. Eingeklemmt hängt der Strang auf der Sitzschiene, und eine Ader schaut heraus. */
  const kabel = (c, j) => (unterm(j, 'geklemmt') ? ader('M182 252V318Q184 346 208 345Q230 344 240 330', ZUEND, 3.600) + L('M203 343l5 -5M208 346l6 -5M213 344l3 -6', '#d98a4a', 1.800) : ader('M182 252V322Q182 330 192 330H240', ZUEND, 3.600)) + box(176, 282, 12, 9, 2, '#262c2f');
  const stecker = (c, j) => ader('M282 330H306V304', ZUEND, 3) + (unterm(j, 'offen') ? `<g transform="rotate(9 262 330)">${box(268, 322, 24, 18, 3, ZUEND)}</g>` : box(262, 320, 24, 20, 3, ZUEND)) + box(238, 319, 24, 22, 4, '#e8b91c') + L('M244 326h12', '#8a6a10', 2) + (unterm(j, 'offen') ? '' : box(256, 315, 12, 6, 2, '#c23a2d'));
  const sitzmatte = () => P('M216 292Q214 278 226 277H290Q300 277 300 288V300H220Z', '#cfd6cf') + [0, 1, 2, 3, 4].map((i) => L(`M${230 + i * 14} 280V298`, '#b5892a', 2)).join('') + L('M222 289H298', '#b5892a', 2) + ader('M250 300V316', '#59656a', 2.500);
  const schloss = () => L('M222 300V280', O, 9) + L('M222 300V280', '#8b969b', 6) + box(210, 236, 24, 46, 5, KUNST) + box(214, 240, 16, 11, 2, '#c23a2d');
  const straffer = () => box(328, 312, 30, 42, 5, GUSS) + disc(343, 330, 11, '#8d979b') + disc(343, 330, 4, '#59646a', 1) + box(312, 338, 20, 11, 4, STAHL) + ader('M314 344H300V352', ZUEND, 2.500);
  const sensor = (c, j) => box(63, 228, 44, 28, 4, KUNST) + disc(70, 250, 3, '#8d979b', 1) + disc(94, 250, 3, '#8d979b', 1) + box(99, 234, 14, 16, 3, offen(j).some((n) => n.sensor) ? '#7fae8c' : ZUEND) + `<text x="84" y="246" text-anchor="middle" font-size="12" font-weight="700" fill="${HELL}">G</text>`;

  SCENES.airbag = {
    name: 'Airbags & Gurte', wenn: hat, bg: bild,
    ebene: { vor: 'kissen', d: (c, j) => (weg(j, 'lenkung.lenkrad') ? '' : lenkrad(LX, LY)) },
    teile: [
      { id: 'geraet', name: 'Airbag-Steuergerät', d: geraet, need: ['strom.batterie'], bolts: [[154, 202], [212, 202], [154, 236], [212, 236]], nm: 9, min: 50, preis: 460, fit: 'code', hinweis: 'Es sitzt fest auf dem Mitteltunnel, möglichst in der Mitte vom Auto. Der Pfeil zeigt nach vorn, denn es misst selbst mit, wie stark das Auto abbremst.', tun: { id: 'loeschen', label: 'Fehlerspeicher löschen', min: 6, tool: 'obd', muss: 'obd', immer: 1, danach: 'Speicher leer. Die Lampe geht nach dem Selbsttest aus, und jetzt zeigt sich, ob sie aus bleibt.' } },
      { id: 'feder', name: 'Wickelfeder', d: feder, need: ['strom.batterie', 'airbag.kissen', 'lenkung.lenkrad'], bolts: [[LX - 22, LY - 14], [LX + 22, LY - 14]], nm: 2, min: 20, preis: 145, fit: 'fin', hinweis: 'Ein langes, flaches Kabel, aufgewickelt wie eine Uhrfeder. So bleibt der Airbag verbunden, auch wenn du das Lenkrad drehst.' },
      { id: 'kissen', name: 'Fahrer-Airbag', d: kissen, need: ['strom.batterie'], bolts: [[LX - 20, LY + 8], [LX + 20, LY + 8]], nm: 8, min: 15, preis: 320, fit: 'fin', hinweis: 'Ein Sack, eine Treibladung und ein Deckel, der an der dünnen Stelle aufreißt. Voll ist er schneller, als du blinzeln kannst.' },
      { id: 'sensor', name: 'Crashsensor vorn', wenn: vorn, d: sensor, need: ['strom.batterie'], bolts: [[70, 250], [94, 250]], nm: 9, min: 30, preis: 68, fit: 'fin', hinweis: 'Er sitzt vorn am Querträger, hinter der Stoßstange. Er merkt den Aufprall ein paar Tausendstel früher als das Steuergerät.' },
      { id: 'kabel', name: 'Kabelstrang unter dem Sitz', d: kabel, need: ['strom.batterie'], min: 40, preis: 46, fit: 'fin', hinweis: 'Er muss jede Bewegung vom Sitz mitmachen. Darum liegt er in einer Schlaufe und nicht straff.', tun: { id: 'ader', label: 'Ader neu verbinden', min: 30, stoff: 'verbinder', lose: 1, danach: 'Quetschverbinder mit Schrumpfschlauch, der Strang ist umwickelt und liegt in seiner Halterung.' } },
      { id: 'stecker', name: 'Gelber Stecker unter dem Sitz', d: stecker, need: ['strom.batterie'], bleibt: 1, preis: 0, hinweis: 'Durch ihn gehen die Leitungen zum Gurt und, wenn es einen gibt, zum Airbag in der Lehne. Gelb heißt im Auto fast immer: Hier hängt Sprengstoff dran.', tun: { id: 'einrasten', label: 'Kontakte reinigen, neu einrasten', min: 20, stoff: 'reiniger', danach: 'Beide Sicherungen sind zu, und der Kabelstrang hat genug Luft, wenn der Sitz fährt.' } },
      { id: 'matte', name: 'Sitzmatte vom Beifahrer', wenn: matte, d: sitzmatte, need: ['strom.batterie'], min: 95, preis: 210, fit: 'fin', hinweis: 'Eine Folie mit Leiterbahnen unter dem Bezug. Sie merkt, ob jemand auf dem Sitz sitzt. Auf der Beifahrerseite, im Bild ist sie der Einfachheit halber hier eingezeichnet.' },
      { id: 'schloss', name: 'Gurtschloss', d: schloss, need: ['strom.batterie'], bolts: [[222, 294]], nm: 45, min: 20, preis: 74, fit: 'fin', hinweis: 'In ihm sitzt ein kleiner Schalter. Er sagt dem Steuergerät, ob du angeschnallt bist.', tun: { id: 'spuelen', label: 'Mit warmem Wasser spülen und trocknen', min: 25, lose: 1, danach: 'Es klickt wieder klar, und der Schalter schaltet jedes Mal.' } },
      { id: 'straffer', name: 'Gurt mit Gurtstraffer', d: (c, j) => gurtband(c, j) + straffer(), need: ['strom.batterie'], bolts: [[334, 318], [354, 348]], nm: 40, min: 35, preis: 190, fit: 'fin', hinweis: 'Beim Aufprall zündet eine kleine Ladung und zieht den Gurt stramm, noch bevor dein Körper nach vorn rutscht. Danach ist er verbraucht.' },
    ],
  };

  const FEST = [
    ['Armaturenbrett', 'Dahinter stecken Lüftung, Kabel und der Airbag vom Beifahrer.', 'M-6 -6H366V74Q250 92 180 88Q90 84 -6 62Z'],
    ['Kombiinstrument', 'Tacho und alle Warnlampen in einem Gehäuse.', 'M34 52Q36 12 96 10Q156 12 158 52Z'],
    ['Wagenboden', 'Unter dem Teppich laufen die Kabel zu den Sitzen.', 'M-6 356H366V406H-6Z'],
    ['Türsäule', 'An ihr sitzt oben der Umlenker vom Gurt und unten der Gurtstraffer.', 'M342 60H366V356H342Z'],
    ['Airbag-Lampe', 'Bei Zündung ein leuchtet sie ein paar Sekunden, dann geht sie aus. Bleibt sie an oder kommt sie nie, stimmt etwas nicht.', 'M82 12h28v28h-28Z'],
    ['Beifahrer-Airbag', 'Er ist viel größer als der im Lenkrad, weil er einen weiteren Weg hat. Ein Kindersitz gegen die Fahrtrichtung darf nie davor stehen, solange er scharf ist.', 'M222 22h118v40h-118Z'],
    ['Lenkrad', 'Abgenommen wird es bei der Lenkung.', `M${LX - 63} ${LY}a63 63 0 1 0 126 0a63 63 0 1 0 -126 0Z`, { vor: 'hfeder', wenn: (c, j) => !weg(j, 'lenkung.lenkrad') }],
    ['Leitung zum Lenkrad', 'Zwei dünne Adern, miteinander verdrillt. So stören Funk und Zündung sie nicht.', 'M96 180V210H146', { strich: 12 }],
    ['Fahrersitz', 'Seitlich in der Lehne steckt bei vielen Autos ein eigener Airbag. Schonbezüge darüber sind darum keine gute Idee.', `${SITZ}${LEHNE}M316 150h36v30h-36Z`],
    ['Mitteltunnel', 'Hier ist das Auto am steifsten. Darum sitzt das Steuergerät für die Airbags genau hier.', 'M154 128H210V262H154Z'],
    ['Sitzschiene', 'Auf ihr fährt der Sitz vor und zurück, und der Kabelstrang darunter fährt jedes Mal mit.', 'M204 344h112v9h-112Z', { rand: 8 }],
    ['Autospitze', 'Hier misst der Sensor vorn. Dort trifft ihn auch das Salzwasser.', 'M42 400V318Q44 292 66 284Q85 278 104 284Q126 292 128 318V400Z', { wenn: vorn }],
  ];
  return { hat, werte, offen, matte, vorn, lenkrad, zeichen, GESUND, FEST, ZUEND };
})();
