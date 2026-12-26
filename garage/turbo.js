/* Turbodiesel: wie der Ladedruck entsteht, wer ihn regelt und was dazwischenkommen kann.
   Hier steht die Baugruppe lade „Ladeluft & Steuerung“, dazu im Auspuff der Druckfühler vom Partikelfilter. Turbo, Öldruckleitung und Ladeluftschlauch selbst bleiben in abgas.
   Prüfungen, Klage und Fehler: turbofaelle.js. Handspiele: turbospiele.js.

   BAU sagt je Auto, was verbaut ist. Gefragt wird immer nach dem Feld, nie nach der Kennung vom Auto.
     soll     Ladedruck bei Vollgas und 3000 Umdrehungen in mbar. Gerechnet ist absolut, also mit der Außenluft, die allein fast 1000 ausmacht.
     dose     wer den Turbo regelt: unter (Dose mit Unterdruck verstellt die Leitschaufeln) | druck (Dose mit Ladedruck öffnet eine Klappe am Turbo vorbei, Leitschaufeln gibt es keine) | strom (Elektromotor verstellt die Leitschaufeln)
     agr      Ventil der Abgasrückführung: unter (eigene Unterdruckdose und eigenes Umschaltventil) | strom
     kuehler  das Abgas wird vor dem Saugrohr mit Kühlwasser gekühlt      klappe   am Kühler sitzt eine Umgehungsklappe mit eigener Unterdruckdose
     llk      Ladeluftkühler: front | seite (klein, vor dem rechten Rad) | rohr (steckt im Saugrohr, siehe motor.saugrohr)
     drall    Drallklappen im Saugrohr mit elektrischem Stellmotor        filter   Partikelfilter mit Druckfühler */
window.Turbo = (() => {
  const { box, disc, ring, P, L, hose, fins, vf, grund } = Zeichne, S = SCENES, O = '#23282b', KUNST = '#30373a', DUNKEL = '#1f2426', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', GUSS = '#8d7a68', LOCH = '#15181a';
  const BAU = {
    golf4: { soll: 2050, dose: 'unter', agr: 'unter', llk: 'seite' },
    t5: { soll: 2100, dose: 'unter', agr: 'unter', kuehler: 1, klappe: 1, llk: 'front' },
    t4: { soll: 1850, dose: 'druck', agr: 'unter', llk: 'front' },
    passat: { soll: 2300, dose: 'unter', agr: 'unter', kuehler: 1, klappe: 1, llk: 'front' }, superb: { soll: 2500, dose: 'unter', agr: 'strom', kuehler: 1, klappe: 1, llk: 'rohr', filter: 1 }, octavia: { soll: 2350, dose: 'unter', agr: 'strom', kuehler: 1, klappe: 1, llk: 'rohr', filter: 1 },
    e90: { soll: 2250, dose: 'unter', agr: 'strom', kuehler: 1, klappe: 1, llk: 'front', filter: 1 },
    duster: { soll: 2200, dose: 'unter', agr: 'strom', kuehler: 1, llk: 'front', filter: 1 },
    s211: { soll: 2250, dose: 'strom', agr: 'strom', llk: 'front', drall: 1 }, zafira: { soll: 2300, dose: 'unter', agr: 'strom', kuehler: 1, llk: 'front', drall: 1, filter: 1 }, sprinter: { soll: 2200, dose: 'unter', agr: 'unter', llk: 'front' },
  };
  const B = (c) => BAU[c.id] || {}, ist = (c) => !!BAU[c.id], hat = (feld, wert) => (c) => (wert ? B(c)[feld] === wert : !!B(c)[feld]);
  /** Leitschaufeln im Turbo, also alle außer dem mit der Klappe */
  const schaufeln = (c) => ist(c) && B(c).dose !== 'druck', unter = hat('dose', 'unter'), leitung = (c) => ist(c) && B(c).dose !== 'strom';
  const weg = (j, k) => !!j && !!j.raus && j.raus.includes(k), fertig = (j, k) => !!j && !!j.done && j.done.includes(k);

  /* Messwerte. Was am Fehler nicht im Feld td steht, ist gesund. Drücke in mbar.
        kurve     Ladedruck bei Vollgas: '' folgt dem Soll | flach (bleibt darunter) | ueber (schießt darüber) | bricht (fällt in sich zusammen) | spaet (kommt erst ab 2400) | warm (nur kalt gut)
        teil      wie viel vom verlangten Überdruck ankommt, 1 = alles
        druck     Zündung an, Motor steht: Außenluft, Ladedruckfühler, Saugrohr
        uv        Unterdruck im Leerlauf: an der Pumpe, vor dem Druckwandler, an der Dose bei voller Ansteuerung
        zweig     durch welchen Abgang der Unterdruck verschwindet: '' | turbo | agr | klappe | bremse
        stange    Dose mit der Handpumpe: '' | hakt | riss
        ventil    welches Magnetventil tot ist: '' | turbo
        stell     Stellgliedtest: '' | stumm (nichts klickt) | still (es klickt, aber die Stange bleibt stehen) | tausch (die Stange vom anderen Ventil fährt) | zittert | agr (nur das Ventil der Abgasrückführung bleibt stehen)
        dp        Druck vor dem Partikelfilter: Zündung an, Leerlauf, 2500 Umdrehungen
        schlauch  Unterdruckschläuche: '' | marder | klemm | tausch | ab
        leck, bar Ladestrecke: '' | schlauch | kuehler | ring | suv, am Smart rohr | steuer, und ab welchem Überdruck es aufgeht
        drall     Drallklappen: '' | koks (Welle verkokt) | steller (Elektronik misst falsch)
        nass      1 = im Abgaskühler steht Kühlwasser */
  const GESUND = { kurve: '', teil: 1, druck: [985, 985, 984], uv: [930, 920, 880], zweig: '', stange: '', ventil: '', stell: '', dp: [0, 9, 95], schlauch: '', leck: '', bar: 9, drall: '', nass: 0 };
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].td && !Spiel.geloest(v)).map((v) => FEHLER[v.fehler].td) : []);
  /** nach im Feld td: Werte, die gelten, sobald das genannte Teil neu ist */
  const danach = (j, n) => Object.entries(n.nach || {}).filter(([k]) => j.neu && j.neu[k]).map(([, w]) => w);
  const werte = (j) => offen(j).reduce((w, n) => Object.assign(w, n, ...danach(j, n)), { ...GESUND });
  /** Was bei Vollgas und 3000 Umdrehungen am Fühler ankommt */
  const istdruck = (d, c) => Math.round((1000 + (B(c).soll - 1000) * d.teil) / 10) * 10;

  // ---------- Bild: oben der Unterdruck, in der Mitte das Abgas, unten die Ladeluft ----------
  const luft = (d) => L(d, O, 25) + L(d, '#aab4b8', 21) + L(d, '#fff', 2.500, .4), gummi = (d) => L(d, O, 25) + L(d, '#2b3235', 21) + L(d, '#59646a', 2.500, .5), abgas = (d, w = 17) => L(d, O, w + 4) + L(d, '#8a7f72', w) + L(d, '#cfc6ba', 2, .4);
  const duenn = (d, farbe = '#59656a') => L(d, O, 7) + L(d, '#30373a', 4.600) + L(d, farbe, 1.200, .9);
  const schrift = (x, y, t, f = '#dfe5e7', g = 10) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${g}" font-weight="600" font-family="Barlow Condensed" fill="${f}">${t}</text>`;
  /** Magnetventil mit drei Anschlüssen: U = Unterdruck, T = zur Dose, E = Entlüftung zum Luftfilter */
  const ventil = (x, erster = 'U') => box(x + 9, 16, 26, 14, 3, DUNKEL) + box(x, 26, 44, 44, 5, KUNST) + L(`M${x + 6} 37h32`, '#59656a', 2) + [[9, erster], [22, 'T'], [35, 'E']].map(([d, t]) => box(x + d - 4, 68, 8, 11, 2, '#59656a') + schrift(x + d, 62, t)).join('');
  const kapsel = (x, y, r, f = '#c9a24a') => disc(x, y, r, f) + ring(x, y, r * .74, 1.400, 'rgba(0,0,0,.35)') + disc(x, y, r * .28, STAHL, 1.200);
  /** Hebel am Turbo. w = Grad, wie weit ihn die Stange gezogen hat */
  const hebel = (w = 0) => `<g transform="translate(78 230) rotate(${w})">${P('M-6 0L8 -16L17 -10L6 6Z', STAHL, 1.500)}</g>${disc(78, 230, 5, '#59646a', 1.200)}`;
  const lader = (c) => abgas(`M44 214V166Q44 148 62 148H${B(c).kuehler ? 66 : 182}`) + disc(62, 252, 42, GUSS) + disc(62, 252, 15, '#4a4038') + (schaufeln(c) ? ring(62, 252, 29, 2, 'rgba(0,0,0,.35)') + [0, 45, 90, 135, 180, 225, 270, 315].map((w) => `<path d="M-3 -33L4 -24" stroke="#cfc6ba" stroke-width="3" stroke-linecap="round" transform="translate(62 252) rotate(${w})"/>`).join('') : '') + disc(120, 252, 36, ALU) + disc(120, 252, 14, '#3a4145') + [0, 60, 120, 180, 240, 300].map((w) => `<path d="M0 -13L4 -4" stroke="#cfd6d8" stroke-width="2" transform="translate(120 252) rotate(${w})"/>`).join('');
  const KASTEN = { front: [150, 312, 326], seite: [214, 322, 320], rohr: [0, 0, 0] };
  /** Weg der Luft vom Verdichter bis zum Ladeluftkühler */
  const hinweg = (c) => { const [x] = KASTEN[B(c).llk]; return gummi(x ? `M120 286V336Q120 354 138 354H${x}` : 'M120 286V336Q120 354 138 354H180'); };
  function saugrohr(c) {
    if (B(c).drall) return box(108, 10, 238, 58, 8, ALU) + [0, 1, 2, 3].map((i) => box(122 + i * 54, 18, 40, 26, 6, '#8f9a9e')).join('') + abgas('M224 148H326', 15);
    return (B(c).llk === 'rohr' ? box(266, 92, 104, 96, 8, ALU) + fins(276, 102, 84, 60, 8) + hose('M276 176H262Q252 176 252 186V206', 9, '#262c2f') + hose('M292 180V206', 9, '#262c2f') : box(286, 100, 84, 78, 8, ALU) + vf(294, 108, 70, 60, 14)) + abgas('M224 148H290', 15);
  }
  const bild = (c) => grund('#4d5654') + saugrohr(c) + lader(c) + hinweg(c) + (B(c).dose === 'strom' ? '' : disc(20, 48, 22, '#59646a') + disc(20, 48, 14, STAHL) + box(38, 43, 12, 10, 2, '#8d979b')) + (B(c).dose === 'strom' ? '' : box(290, 10, 84, 58, 8, KUNST) + vf(300, 18, 62, 40, 9) + box(280, 40, 12, 9, 2, '#59656a'));

  /** Alle Schläuche in einem Satz. Welcher Schlauch wohin gehört, sieht man, wenn man ihm nachfährt. */
  function schlaeuche(c, j) {
    const zwei = B(c).agr === 'unter', druck = B(c).dose === 'druck', w = j ? werte(j).schlauch : '', tausch = w === 'tausch', dose = tausch ? 'M228 78V88Q228 106 212 106H190Q172 106 172 122V186' : 'M164 78V150Q164 166 172 172V186', ventilweg = tausch ? 'M164 78V92Q164 118 182 118H190Q200 118 200 124' : 'M228 78V96Q228 112 214 112H210Q200 112 200 124';
    return duenn('M48 48H74') + box(54, 42, 9, 12, 2, '#f1efe6') + box(62, 42, 9, 12, 2, '#23282b')
      + (druck ? (zwei ? duenn('M114 52Q128 52 128 66V88Q128 98 138 98H205Q215 98 215 88V78', '#c23a2d') : '') + duenn('M120 218V110Q120 104 126 104H143Q151 104 151 96V78', '#f2b632') : duenn(`M114 52Q128 52 128 66V88Q128 98 138 98H143Q151 98 151 88V78${zwei ? 'M138 98H205Q215 98 215 88V78' : ''}`, '#c23a2d'))
      + duenn(`M177 78V82Q177 88 184 88H${zwei ? '234Q241 88 241 82V78M238 86Q242 88 250 88' : '250'}H260Q270 88 270 78V54Q270 45 281 45`, '#8fb7cf') + (B(c).klappe ? duenn('M128 94V166Q128 184 116 184', '#c23a2d') : '')
      + (w === 'ab' ? duenn('M164 78V146Q166 158 182 164') : duenn(dose, '#7cc08a')) + (zwei ? duenn(ventilweg, '#7cc08a') : '')
      + (w === 'marder' ? L('M160 134l7 2M161 139l7 -1M160 143l6 2', '#dfe5e7', 1.600) : w === 'klemm' ? L('M158 140h12', '#e3a13a', 8, .9) : '');
  }
  const speicher = () => disc(94, 48, 22, KUNST) + L('M78 40Q84 32 94 31', '#59656a', 3) + L('M72 50H116', DUNKEL, 2) + box(112, 47, 7, 10, 2, '#59656a');
  const dose = (c, j) => L('M150 212L94 218', O, 7) + L('M150 212L94 218', '#aab4b8', 4) + hebel(j && werte(j).stange === 'hakt' ? 14 : 0) + box(166, 178, 12, 10, 2, '#59656a') + kapsel(172, 208, 24, B(c).dose === 'druck' ? '#aab4b8' : '#c9a24a') + (fertig(j, 'c:lade.dose') ? L('M126 210v9', '#f2b632', 5) : '');
  const steller = () => L('M150 212L94 218', O, 7) + L('M150 212L94 218', '#aab4b8', 4) + hebel() + box(146, 180, 58, 50, 7, KUNST) + disc(162, 212, 12, STAHL) + box(178, 172, 20, 12, 3, DUNKEL) + L('M172 194h24', '#59656a', 2.500);
  const agr = (c) => P('M176 130H220L226 138V160L220 168H182L176 160Z', ALU) + (B(c).agr === 'unter' ? kapsel(200, 134, 17, '#aab4b8') + box(196, 116, 8, 9, 2, '#59656a') : box(184, 108, 34, 28, 5, KUNST) + box(190, 100, 20, 11, 3, DUNKEL) + L('M190 118h22', '#59656a', 2)) + L('M184 158h34', '#7c878b', 2);
  const agrkuehler = () => hose('M74 132V118Q74 108 64 108H-6', 9, '#262c2f') + hose('M132 132V120Q132 112 142 112', 9, '#262c2f') + box(64, 130, 84, 36, 6, ALU) + fins(76, 136, 60, 24, 6) + box(146, 138, 34, 20, 3, '#8a7f72');
  const kuehldose = () => L('M96 184V164', O, 6) + L('M96 184V164', '#aab4b8', 3.200) + kapsel(104, 184, 13, '#aab4b8');
  function kuehler(c, j) {
    const [a, b, y] = KASTEN[B(c).llk], riss = j && werte(j).leck === 'kuehler';
    return box(a, y, 18, 384 - y + 4, 5, '#2a3033') + box(b - 18, y, 18, 384 - y + 4, 5, '#2a3033') + box(a + 16, y + 5, b - a - 32, 384 - y - 6, 3, '#8f9a9e', vf(a + 18, y + 7, b - a - 36, 384 - y - 10, Math.round((b - a) / 9))) + (riss ? L(`M${b - 18} ${y + 8}v30`, '#5a4326', 4, .8) + L(`M${b - 21} ${y + 38}q-8 14 -24 18`, '#5a4326', 8, .35) : '');
  }
  function rohr(c, j) {
    const b = KASTEN[B(c).llk][1], neu = fertig(j, 'c:lade.rohr') || fertig(j, 'lade.rohr'), leck = j && werte(j).leck === 'ring', y = B(c).drall ? 78 : 188;
    return luft(b ? `M${b + 4} 354H320Q336 354 336 338V${y}` : `M176 354H318Q336 354 336 338V${y}`) + box(323, y - 4, 26, 12, 3, STAHL) + box(321, 291, 30, 18, 3, STAHL) + L('M323 300H349', neu ? '#f2b632' : '#15181a', 3.400) + (leck ? L('M322 292q-10 -4 -14 -14', '#5a4326', 9, .45) + L('M322 304q-12 4 -16 16', '#5a4326', 8, .35) : '');
  }
  const fuehler = () => box(320, 240, 10, 12, 2, STAHL) + box(296, 234, 27, 24, 4, KUNST) + box(282, 240, 17, 12, 3, DUNKEL) + L('M302 242h15', '#59656a', 2);
  const klappenmotor = () => L('M74 58L112 58', O, 7) + L('M74 58L112 58', '#aab4b8', 4) + box(34, 30, 46, 40, 6, KUNST) + disc(68, 58, 7, STAHL) + box(24, 38, 14, 18, 3, DUNKEL);
  const drall = (c, j) => { const koks = j && werte(j).drall === 'koks' && !fertig(j, 'c:lade.drall'); return L('M106 58H342', O, 6) + L('M106 58H342', '#aab4b8', 3) + [0, 1, 2, 3].map((i) => box(126 + i * 54, 49, 32, 16, 4, koks ? '#2b2622' : '#c9a24a') + (koks ? L(`M${128 + i * 54} 66q8 4 28 1`, '#17120f', 5) : '')).join(''); };

  S.lade = { name: 'Ladeluft & Steuerung', wenn: ist, bg: bild, teile: [
    { id: 'llk', name: 'Ladeluftkühler', wenn: (c) => ist(c) && B(c).llk !== 'rohr', d: kuehler, need: ['lade.rohr'], bolts: (c) => { const [a, b, y] = KASTEN[B(c).llk]; return [[a + 9, y + 8], [b - 9, y + 8], [a + 9, 380], [b - 9, 380]]; }, nm: 8, min: 55, preis: 148, fit: 'fin', hinweis: 'Verdichtete Luft wird über 100 Grad heiß, und heiße Luft braucht viel Platz. Gekühlt passt mehr davon in die Zylinder.' },
    { id: 'rohr', name: 'Ladeluftrohr mit Dichtring', wenn: ist, d: rohr, bolts: (c) => [[336, B(c).drall ? 80 : 190], [336, 300]], nm: 6, min: 20, preis: 62, fit: 'code', hinweis: 'Es führt die gekühlte Luft zum Motor. An der Steckverbindung in der Mitte dichtet nur ein Gummiring.',
      tun: { id: 'ring', label: 'Neuen Dichtring einlegen', min: 10, kosten: 6, lose: 1, danach: 'Neuer Ring, dünn geölt. Das Rohr schnappt satt ein.' } },
    { id: 'fuehler', name: 'Ladedruckfühler', wenn: ist, d: fuehler, bolts: [[309, 254]], nm: 5, min: 10, preis: 39, fit: 'code', lager: 1, hinweis: 'Er meldet dem Steuergerät, wie viel Druck wirklich ankommt. Danach richtet sich alles andere.',
      tun: { id: 'putzen', label: 'Ruß und Öl abwischen', min: 10, lose: 1, danach: 'Die kleine Öffnung ist wieder frei und trocken.' } },
    { id: 'agrkuehler', name: 'Kühler der Abgasrückführung', wenn: hat('kuehler'), d: agrkuehler, need: (c) => ['lade.agr', ...(B(c).klappe ? ['lade.kuehldose'] : [])], bolts: [[70, 136], [142, 136], [70, 160], [142, 160]], nm: 22, min: 90, preis: 238, fit: 'code', nass: 'kuehl', hinweis: 'Durch dünne Rohre fließt heißes Abgas, rundherum Kühlwasser. Dazwischen ist nur ein Blech.' },
    { id: 'kuehldose', name: 'Unterdruckdose am Abgaskühler', wenn: hat('klappe'), d: kuehldose, need: ['lade.schlaeuche'], bolts: [[104, 196]], nm: 8, min: 20, preis: 36, fit: 'code', hinweis: 'Sie stellt eine Klappe um: Kalt darf das Abgas am Kühler vorbei, warm muss es durch.' },
    { id: 'agr', name: 'Ventil der Abgasrückführung', wenn: ist, d: agr, need: (c) => (B(c).agr === 'unter' ? ['lade.schlaeuche'] : []), bolts: [[182, 162], [220, 162]], nm: 10, min: 35, preis: 168, fit: 'code', hinweis: 'Bei wenig Gas mischt es Abgas unter die Ansaugluft, damit weniger Stickoxide entstehen. Bei Vollgas muss es dicht zu sein.',
      tun: { id: 'entrussen', label: 'Ruß herauskratzen', min: 30, lose: 1, stoff: 'reiniger', danach: 'Der Teller geht wieder leicht auf und schließt rundherum.' } },
    { id: 'speicher', name: 'Unterdruckspeicher mit Rückschlagventil', wenn: leitung, d: speicher, need: ['lade.schlaeuche'], bolts: [[94, 66]], nm: 6, min: 10, preis: 18, fit: 'fin', hinweis: 'Gibt man Vollgas, bleibt im Speicher noch genug für ein paar Schaltvorgänge. Das Ventil davor lässt nichts mehr zurück.' },
    { id: 'wandler', name: 'Druckwandler für den Turbo', nenn: (c) => (B(c).dose === 'druck' ? 'Magnetventil für den Ladedruck' : 'Druckwandler für den Turbo'), wenn: leitung, d: (c) => ventil(142, B(c).dose === 'druck' ? '' : 'U'), need: ['lade.schlaeuche'], bolts: [[148, 32], [180, 32]], nm: 6, min: 12, preis: 64, fit: 'code',
      hinweis: (c) => (B(c).dose === 'druck' ? 'Das Steuergerät taktet es viele Male in der Sekunde. So kommt mehr oder weniger vom Ladedruck an der Dose an.' : 'Das Steuergerät taktet ihn viele Male in der Sekunde. So kommt mehr oder weniger Unterdruck an der Dose an.') },
    { id: 'agrventil', name: 'Umschaltventil der Abgasrückführung', wenn: hat('agr', 'unter'), d: () => ventil(206), need: ['lade.schlaeuche'], bolts: [[212, 32], [244, 32]], nm: 6, min: 12, preis: 58, fit: 'code', hinweis: 'Gleiche Bauart wie das Ventil daneben. Zum Probieren kann man die beiden sogar tauschen.' },
    { id: 'dose', name: 'Unterdruckdose am Turbo', nenn: (c) => (B(c).dose === 'druck' ? 'Druckdose am Turbo' : 'Unterdruckdose am Turbo'), wenn: leitung, d: dose, need: ['lade.schlaeuche'], bolts: [[160, 226], [184, 226]], nm: 10, min: 40, preis: 74, fit: 'code',
      hinweis: (c) => (B(c).dose === 'druck' ? 'Innen drückt der Ladedruck gegen eine Membran. Wird er zu hoch, öffnet die Stange eine Klappe, und ein Teil vom Abgas geht am Turbo vorbei.' : 'Innen zieht der Unterdruck an einer Gummimembran, und die Stange verstellt die Leitschaufeln im Turbo. Viele Hersteller geben sie nur mit dem ganzen Turbo her, im Zubehör gibt es sie einzeln.'),
      eingebaut: (j, neu) => { if (neu) j.done = j.done.filter((x) => x !== 'c:lade.dose'); }, // die Länge der Stange stimmt bei einer neuen noch nicht
      tun: { id: 'stange', label: 'Stange einstellen', min: 25, tool: 'vakuum', muss: 'dosenpumpe', immer: 1, danach: 'Mit voller Kraft liegt der Hebel gerade am Anschlag, und die Kontermutter ist fest.' } },
    { id: 'steller', name: 'Elektrischer Steller am Turbo', wenn: hat('dose', 'strom'), d: steller, bolts: [[152, 186], [198, 186], [174, 224]], nm: 10, min: 50, preis: 215, fit: 'code', hinweis: 'Ein kleiner Motor mit Getriebe bewegt die Leitschaufeln, ein Fühler meldet, wo sie gerade stehen.',
      eingebaut: (j, neu) => { if (neu) j.done = j.done.filter((x) => x !== 'c:lade.steller'); }, // ein neuer kennt seine Anschläge noch nicht
      tun: { id: 'anschlag', label: 'Anschläge anlernen', min: 12, tool: 'obd2', muss: 'stellglied', immer: 1, danach: 'Er ist einmal ganz auf und einmal ganz zu gefahren und kennt jetzt beide Enden.' } },
    { id: 'klappenmotor', name: 'Stellmotor der Drallklappen', wenn: hat('drall'), d: klappenmotor, bolts: [[40, 36], [74, 36]], nm: 9, min: 30, preis: 128, fit: 'code', hinweis: 'Er dreht die Welle mit den Klappen im Saugrohr. Im Leerlauf sind sie fast zu, dann wirbelt die Luft stärker.' },
    { id: 'drall', name: 'Welle mit Drallklappen im Saugrohr', wenn: hat('drall'), bleibt: 1, d: drall, need: ['motor.saugrohr'], hinweis: 'Vier Klappen auf einer Welle, eine vor jedem Zylinder. Öldunst und Ruß setzen sich genau hier an.',
      tun: { id: 'entkoken', label: 'Welle und Klappen entkoken', min: 70, stoff: 'reiniger', danach: 'Die Welle dreht sich mit einem Finger, von Anschlag zu Anschlag.' } },
    { id: 'schlaeuche', name: 'Unterdruckschläuche', nenn: (c) => (B(c).dose === 'druck' ? 'Steuerschläuche' : 'Unterdruckschläuche'), wenn: leitung, d: schlaeuche, min: 25, preis: 19, fit: 'mm', lager: 1, hinweis: (c) => (B(c).dose === 'druck' ? 'Innen nur dreieinhalb Millimeter weit. T führt zur Dose, E zur Entlüftung am Luftfilter. Am Magnetventil für den Turbo kommt am dritten Anschluss Ladedruck herein.' : 'Innen nur dreieinhalb Millimeter weit. An den Ventilen steht U für Unterdruck, T für die Dose und E für die Entlüftung zum Luftfilter.'),
      eingebaut: (j) => { if (!j.done.includes('c:lade.schlaeuche')) j.done.push('c:lade.schlaeuche'); }, // wer sie abzieht, steckt sie nach Plan wieder auf
      tun: { id: 'plan', label: 'Nach Plan verlegen und aufstecken', min: 15, danach: 'Jeder Schlauch sitzt dort, wo er hingehört, und nirgends knickt oder scheuert er.' } },
  ] };

  // ---------- Partikelfilter: der Fühler, der misst, wie voll er ist ----------
  const filter = hat('filter'), KAT = S.abgas.teile;
  KAT.push(
    { id: 'dsensor', name: 'Druckfühler vom Partikelfilter', wenn: filter, d: () => box(306, 128, 46, 28, 4, KUNST) + box(346, 134, 16, 16, 3, DUNKEL) + L('M312 137h26', '#59656a', 2) + box(312, 153, 7, 9, 1.500, '#8d979b') + box(326, 153, 7, 9, 1.500, '#8d979b'), need: ['abgas.dschlauch'], bolts: [[312, 132], [340, 150]], nm: 5, min: 12, preis: 58, fit: 'code', hinweis: 'Er vergleicht den Druck vor und hinter dem Filter. Je mehr Ruß drinsteckt, desto größer ist der Unterschied.' },
    { id: 'dschlauch', name: 'Schläuche zum Druckfühler', wenn: filter, d: (c, j) => duenn('M192 240V220Q192 198 212 190L300 172Q315 169 315 160', '#c23a2d') + duenn('M284 240V214Q284 196 300 186Q329 176 329 160', '#7cc08a') + (j && Spiel.leidet(j, 'dsensorriss') ? L('M196 200l6 -8M200 204l6 -8', '#0d0f10', 2.600) : ''), min: 15, preis: 16, fit: 'mm', lager: 1, hinweis: 'Zwei Schläuche, einer von vorn, einer von hinten. Das heiße Abgas macht den Gummi mit den Jahren spröd.' },
  );
  const turbo = KAT.find((t) => t.id === 'turbo');
  turbo.tun = { id: 'schaufeln', label: 'Leitschaufeln vom Ruß befreien', min: 90, lose: 1, stoff: 'reiniger', wenn: schaufeln, danach: 'Der Ring mit den Schaufeln geht wieder ohne Haken von Anschlag zu Anschlag.' };
  // Ein neuer Turbo kommt mit fertig eingestellter Dose. Den elektrischen Steller muss er trotzdem erst kennenlernen.
  turbo.bringt = (c) => (leitung(c) ? ['lade.dose'] : hat('dose', 'strom')(c) ? ['lade.steller'] : []);
  turbo.eingebaut = (j, neu) => { if (!neu || !ist(CARS[j.car])) return; j.done = j.done.filter((x) => x !== 'c:lade.steller' && x !== 'c:lade.dose'); if (leitung(CARS[j.car])) j.done.push('c:lade.dose'); };

  return { BAU, B, ist, hat, schaufeln, unter, leitung, filter, GESUND, offen, werte, istdruck, kapsel, ventil, duenn, abgas, luft, gummi, lader, hebel, schrift, agrbild: agr };
})();
