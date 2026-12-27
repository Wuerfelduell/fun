/* Vier Alltagsautos: was an Fiat Panda 4x4, Opel Zafira, Renault Clio und Mercedes Sprinter anders ist als überall sonst. Hier stehen die Teile und der Zustand, Prüfungen und Fehler in werktagfaelle.js, die Spiele in werktagspiele.js.
     Panda     zwölf eingeklebte Schrauben am Flansch der Kardanwelle, Manschette der linken Welle (offen zum Getriebe), Stecker am Sicherungskasten im Fußraum, Kühlwasserrohr aus Stahl (auch am Fiat 500)
     Zafira    Achskörper vorn zum Ausbauen, Lampe im Handschuhfach, Kugelkopf am Stellmotor der Drallklappen (auch am S211)
     Clio      Relais vom Abblendlicht im Fußraum vom Beifahrer, Kabelstrang am Blech vom Steuergerät
     Sprinter  Querblattfeder in Klemmplatten, Nabenmutter mit Klemmschraube, Resonator am Turbo, Federbock am Rahmen (auch an Wrangler und Jimny)
   Dazu für viele Autos der Stecker vom Kurbelwellensensor und bei drei älteren VW der Lichtschalter.
   Dieses Modul lädt nach allen Baugruppen und vor entepruef.js. */
window.Werktag = (() => {
  const { box, disc, ring, P, L, hose } = Zeichne, A = Achsen, { p } = A, O = '#23282b', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', KUNST = '#1d2224', NACHT = '#11181b', ROST = '#9c5a34', TIEFROST = '#5d2f1a', GRUEN = '#5fae8b', KUPFER = '#c98a4b';
  const eines = (...l) => (c) => l.includes(c.id), PANDA = eines('panda'), ZAFIRA = eines('zafira'), CLIO = eines('clio'), SPRINTER = eines('sprinter');
  const weg = (j, k) => !!(j && j.raus && j.raus.includes(k)), getan = (j, k) => !!(j && (j.done || []).includes(k)), neu = (j, k) => !!(j && j.neu && j.neu[k]);
  const teil = (key) => { const [s, id] = key.split('.'); return SCENES[s].teile.find((t) => t.id === id); }, vor = (s, id, ...t) => SCENES[s].teile.splice(SCENES[s].teile.findIndex((q) => q.id === id), 0, ...t);
  const leidet = (j, f) => { const v = j && Spiel.leidet(j, f); return !!v && !Spiel.geloest(v); };
  const tipp = (x, y, b, h) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="#000" fill-opacity="0"/>`;

  /* Messwerte. Was am Fehler nicht im Feld wt steht, ist gesund.
       klopf   wo der Träger dumpf klingt: '', 'rohr' (Panda hinten), 'traeger' (Zafira vorn), 'bock' (am Leiterrahmen), 'quer' (Querrohr hinten beim Puch G)
       vier    alle Räder in der Luft: 'alle' drehen mit, 'flansch' (nur der Flansch dreht), 'visko' (dahinter steht alles), 'halb' (nur der Stummel innen dreht)
       drall   Stellmotor der Drallklappen: 'mit' oder 'steht' (der Motor dreht, die Stange nicht)
       hebel   Schalthebel beim Gasgeben und Loslassen: 'still' oder 'wandert'
       kette   wo die Spannung auf dem Weg zum Abblendlicht verloren geht: '', 'schalter', 'sicherung', 'kabel', 'stecker', 'masse'
       blatt   Querblattfeder: '' oder 'riss'
       waage   Gewicht auf der Vorder- und auf der Hinterachse in kg */
  const GESUND = { klopf: '', vier: 'alle', drall: 'mit', hebel: 'still', kette: '', blatt: '', waage: [1180, 1240] };
  const werte = (j) => Object.assign({}, GESUND, ...Spiel.offene(j).map((v) => FEHLER[v.fehler].wt).filter(Boolean));

  // ---------- Panda: Kardanwelle, Manschette, Stecker im Fußraum, Rohr aus Stahl ----------
  const LUPE = [66, 96];
  /** Der vordere Flansch in der Lupe. Drei Schrauben je Gelenkseite, hier sieht man die eine Hälfte */
  function flanschlupe(c, j) {
    const [x, y] = LUPE, los = leidet(j, 'pschrauben') && !getan(j, 'c:strang.wschrauben');
    return L(`M${x + 34} ${y - 20}L160 44`, O, 1.6) + disc(x, y, 42, '#c9d0cb', 2.4) + ring(x, y, 31, 15, '#7d898e') + ring(x, y, 39, 1.4, 'rgba(0,0,0,.35)') + disc(x, y, 13, '#5b676c', 1.6) + disc(x, y, 5, los ? ROST : STAHL, 1.2)
      + [0, 60, 120, 180, 240, 300].map((g, i) => { const a = (g - 90) * Math.PI / 180, u = x + Math.cos(a) * 30, v = y + Math.sin(a) * 30; return los && i % 5 ? disc(u, v, 6, '#15181a', 1.2) + ring(u, v, 7.4, 1.6, ROST) : disc(u, v, 6.6, los ? '#a9867a' : '#c6ced1', 1.3) + disc(u, v, 2.8, '#59646a', .8); }).join('')
      + (los ? L(`M${x - 14} ${y + 14}q-7 4 -10 10M${x + 12} ${y + 16}q6 5 7 11`, '#dfe5e7', 1.6, .8) : '');
  }
  SCENES.strang.teile.push({ id: 'wschrauben', name: 'Schrauben am vorderen Flansch', wenn: PANDA, bleibt: 1, d: flanschlupe, hinweis: 'Zwölf Schrauben halten die Kardanwelle, an jedem Ende sechs. Im Werk sind sie mit Schraubensicherung eingeklebt, denn diese Welle zittert den ganzen Tag.',
    tun: { id: 'einkleben', label: 'Zwölf neue Schrauben einkleben', min: 40, kosten: 14, immer: 1, danach: 'Zwölf neue Schrauben, jede mit einem Tropfen Schraubensicherung und auf Drehmoment.' } });

  // Die innere Manschette der linken Welle: Beim Panda gibt es dort keinen Dichtring am Getriebe, der Gummibalg selbst hält das Getriebeöl drin
  const panda = Sonder(PANDA, 'Panda');
  panda.werk('fahrwerk', 'antrieb', { id: 'manschette', label: 'Innere Manschette ersetzen', min: 35, kosten: 19, lose: 1, danach: 'Neuer Balg, zwei neue Schellen, und die Lippe am Getriebe sitzt rundherum.' });
  Sonder((c) => !window.schlicht(c), 'Antriebswelle').anders('fahrwerk', 'antrieb', { hinweis: (c) => (PANDA(c) ? 'Innen steckt ihr Gelenk offen im Getriebe. Die Manschette hält dort kein Fett, sondern das Getriebeöl.' : 'Zwei Gelenke, eines innen, eines außen. Ihre Manschetten halten das Fett drin und den Sand draußen.') });

  /** Stecker unten am Sicherungskasten im Fußraum vom Fahrer, zwei Stifte davon für das Abblendlicht */
  function fussstecker(c, j) {
    const heiss = leidet(j, 'pbodyc') && !getan(j, 'c:strom.bodyc');
    return box(6, 6, 74, 34, 5, '#3d484d', 1.8) + box(12, 11, 26, 10, 2, '#59646a', 1) + box(44, 11, 30, 10, 2, '#59646a', 1) + box(12, 44, 60, 30, 4, '#9aa5a9', 1.8) + [0, 1, 2, 3, 4].map((i) => box(17 + i * 11, 49, 7, 9, 1, heiss && i === 3 ? '#2a1c14' : '#59646a', .8)).join('')
      + (heiss ? P('M46 46q6 -7 12 -1q5 8 0 15q-8 5 -13 -2q-3 -7 1 -12z', '#4a3222', 0) + disc(52, 53, 3.4, '#14100d', 0) : '') + L('M22 74v10M33 74v12M44 74v10', '#59646a', 3.4) + L('M55 74v12M66 74v10', heiss ? '#6b4a35' : '#8d979b', 3.4);
  }
  /** Lampe im Handschuhfach. Ein Stift neben der Lampe wird von der Klappe hineingedrückt und schaltet sie aus. */
  function fachlicht(c, j) {
    const an = leidet(j, 'zfachlicht') && !neu(j, 'strom.fachlicht');
    return (an ? disc(36, 40, 34, 'rgba(255,214,110,.35)', 0) : '') + box(8, 18, 62, 50, 7, '#2b3236', 1.8) + box(14, 24, 50, 32, 4, an ? '#6b5a34' : '#1a1f22', 1.2) + box(20, 28, 24, 14, 3, an ? '#ffe9a0' : '#c9d0cc', 1.4) + L('M24 35h16', an ? '#fff7d6' : '#8d979b', 2) + box(50, 30, 9, 9, 2, '#59646a', 1.2) + L(an ? 'M54.500 39v4' : 'M54.500 39v11', an ? '#8d979b' : '#e3e7dc', 3.6) + L('M12 60h54', '#4d585d', 2.4);
  }
  /** Lichtschalter am Armaturenbrett: Bei diesen Autos fließt der ganze Strom vom Abblendlicht durch ihn hindurch */
  function lichtschalter(c, j) {
    const heiss = leidet(j, 'lschalterheiss') && !neu(j, 'strom.lschalter');
    return box(6, 12, 66, 62, 8, '#2b3236', 2) + disc(39, 42, 23, '#3d484d', 1.8) + ring(39, 42, 19, 1.4, '#59646a') + `<g transform="rotate(${heiss ? 60 : 0} 39 42)">${box(33, 24, 12, 36, 5, '#59646a', 1.6)}${L('M39 27v8', '#e3e7dc', 2.4)}</g>` + disc(14, 20, 2.4, '#e3e7dc', 0) + L('M58 16l6 0M60 21l5 2', '#7fc4e8', 1.8) + (heiss ? P('M50 58q10 -5 16 4q2 8 -6 11q-10 0 -10 -15z', '#5a3c28', .8) + disc(58, 66, 3, '#1b120d', 0) : '');
  }
  /** Relais vom Abblendlicht am Clio. Es steckt im Fußraum vom Beifahrer, und wer dort sitzt, kommt mit dem Schuh hin. */
  function clicht(c, j) {
    const schief = leidet(j, 'crelais') && !getan(j, 'c:strom.lrelais') && !neu(j, 'strom.lrelais'), fertig = getan(j, 'c:strom.lrelais');
    return box(296, 44, 52, 14, 3, '#59646a', 1.6) + L('M306 58v8M320 58v8M334 58v8', '#8d979b', 3) + `<g${schief ? ' transform="rotate(-14 300 40) translate(-3 -5)"' : ''}>${box(300, 8, 44, 34, 5, '#33393c', 1.8)}${L('M306 14h32', '#fff', 1.4, .25)}<text x="322" y="31" text-anchor="middle" font-size="13" font-weight="700" fill="#e8ece9">LICHT</text>${L('M310 42v4M322 42v4M334 42v4', '#c6ced1', 3)}</g>` + (fertig ? L('M296 26H348M348 26V50M296 26V50', '#e3e7dc', 3) + box(343, 20, 9, 11, 2, '#e3e7dc', 1) : '');
  }
  SCENES.strom.teile.push(
    { id: 'bodyc', name: 'Grauer Stecker am Sicherungskasten', wenn: PANDA, bleibt: 1, d: fussstecker, hinweis: 'Er steckt unten am Sicherungskasten im Fußraum, gleich neben der Diagnosebuchse. Über zwei seiner Stifte fließt der ganze Strom für das Abblendlicht, links und rechts je einer.',
      tun: { id: 'pinneu', label: 'Verstärkten Kontakt einsetzen', min: 35, kosten: 23, stoff: 'verbinder', immer: 1, danach: 'Der verschmorte Stift ist heraus. Statt ihm sitzt der verstärkte aus dem Reparatursatz.' } },
    { id: 'fachlicht', name: 'Schalter vom Handschuhfachlicht', wenn: ZAFIRA, d: fachlicht, need: [], min: 12, preis: 11, fit: 'fin', lager: 1, hinweis: 'Ist die Klappe zu, drückt sie den Stift hinein, und die Lampe geht aus. Bei Autos aus 2005 gab es dafür einen Rückruf.' },
    { id: 'lschalter', name: 'Lichtschalter', wenn: eines('golf2', 't4', 'golf4'), d: lichtschalter, need: [], min: 12, preis: 24, fit: 'fin', lager: 1, hinweis: 'Dieses Auto hat für das Abblendlicht kein Relais. Der ganze Strom beider Lampen fließt durch die kleinen Kontakte in diesem Schalter.' },
    { id: 'lrelais', name: 'Relais vom Abblendlicht', wenn: CLIO, d: clicht, need: [], min: 5, preis: 13, fit: 'code', lager: 1, stellt: ['c:strom.lrelais'], hinweis: 'Es steckt unter dem Handschuhfach im Fußraum vom Beifahrer. Dort hängt es frei, und jeder Schuh kommt hin.',
      tun: { id: 'festzurren', label: 'Eindrücken, mit Kabelbinder sichern', min: 10, kosten: 1, immer: 1, danach: 'Es sitzt fest im Sockel, und ein Kabelbinder hält es dort.' } },
  );

  /** Kühlwasserrohr aus Stahl vorn am Motor. Es steckt mit einem Gummiring in der Wasserpumpe. */
  const rostrohr = (c, j) => { const faul = leidet(j, 'prohrrost') && !neu(j, 'kuehl.eisenrohr'); return L('M-6 345H366', O, 17) + L('M-6 345H366', faul ? '#7d5a45' : '#8d979b', 13) + L('M-6 341H366', '#fff', 2, faul ? .12 : .35) + box(20, 334, 18, 22, 3, '#59646a', 1.6) + box(322, 334, 18, 22, 3, '#59646a', 1.6) + (faul ? [[86, 343, 9], [128, 348, 6], [178, 343, 12], [231, 347, 7], [276, 342, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .5}" fill="${ROST}"/>`).join('') + disc(180, 349, 3, TIEFROST, .6) + P('M178 354q-6 9 0 12q6 -3 0 -12z', '#e58fb0', 1) : ''); };
  SCENES.kuehl.teile.push({ id: 'eisenrohr', name: 'Kühlwasserrohr aus Stahl', wenn: eines('panda', 'fiat500'), d: rostrohr, need: [], bolts: [[29, 345], [331, 345]], nm: 9, min: 45, preis: 38, fit: 'code', nass: 'kuehl', hinweis: 'Es läuft vorn am Motor entlang bis in die Wasserpumpe, dort dichtet ein Gummiring. Salz und Spritzwasser kommen genau hin.' });

  // ---------- Zafira: Achskörper vorn ----------
  /** Das Rostloch sitzt dort, wo der Querlenker angeschraubt ist */
  const loch = (x, y, k = 1) => P(`M${x - 13 * k} ${y - 3 * k}L${x - 4 * k} ${y - 9 * k}L${x + 8 * k} ${y - 7 * k}L${x + 14 * k} ${y + 1 * k}L${x + 5 * k} ${y + 8 * k}L${x - 8 * k} ${y + 7 * k}Z`, NACHT, 0) + P(`M${x - 13 * k} ${y - 3 * k}L${x - 4 * k} ${y - 9 * k}L${x + 8 * k} ${y - 7 * k}L${x + 14 * k} ${y + 1 * k}L${x + 5 * k} ${y + 8 * k}L${x - 8 * k} ${y + 7 * k}Z`, 'none', 0).replace('/>', ` stroke="${TIEFROST}" stroke-width="${3.4 * k}"/>`) + [[-20, 5, 4], [17, -9, 3.4], [-9, 13, 3], [21, 8, 2.6]].map(([a, b, r]) => disc(x + a * k, y + b * k, r * k, ROST, 0)).join('');
  const traegerrost = (c, j) => { const [x, y] = p([44, 14, -9.5]), faul = leidet(j, 'ztraegerrost') && !neu(j, 'fahrwerk.traeger'); return `<path d="M${A.TRAEGER.map((q) => p([...q, -9.5]).map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="#000" fill-opacity="0"/>` + (faul ? loch(x + 10, y - 2, .9) : ''); };
  SCENES.fahrwerk.teile.unshift({ id: 'traeger', name: 'Vorderachskörper', wenn: ZAFIRA, d: traegerrost, need: ['rad.rad', 'fahrwerk.querlenker', 'fahrwerk.stabilager'], bolts: () => [[74, 12], [74, -14]].map((q) => p([...q, -8])), nm: 90, winkel: [45, 15], min: 210, preis: 390, fit: 'fin', hinweis: 'Ein Rahmen aus Blech quer unter dem Motor. Die Querlenker, der Stabilisator, das Lenkgetriebe und das hintere Motorlager hängen daran. Zum Ausbauen hält man den Motor oben fest und bindet das Lenkgetriebe hoch.' });

  // Kugelkopf am Stellmotor der Drallklappen
  const KM = teil('lade.klappenmotor');
  KM.tun = { id: 'kugelkopf', label: 'Kugelkopf aufdrücken und sichern', min: 25, kosten: 4, immer: 1, danach: 'Die Pfanne sitzt auf der Kugel, und ein Clip hält sie dort. Die Klappen folgen wieder.' };

  // ---------- Clio: Kabelstrang am Steuergerät ----------
  /** Der Strang läuft über die Kante einer Abdeckung aus Blech. Zittert dort etwas Tag für Tag, ist die Isolierung irgendwann durch. */
  const kabelstrang = (c, j) => { const wund = leidet(j, 'csteuerkabel') && !getan(j, 'c:motor.mstrang'), d = 'M60 22Q92 40 128 26T236 24'; return box(4, 4, 62, 34, 5, '#8d979b', 1.8) + L('M12 12h34M12 19h28', '#59646a', 1.8) + P('M60 4H86V14L70 32H60Z', '#b9c3c7', 1.6) + L(d, O, 13) + L(d, KUNST, 10) + `<path d="${d}" fill="none" stroke="#59646a" stroke-width="10" stroke-dasharray="1.6 9" opacity=".7"/>` + (wund ? L('M72 28l12 6', KUPFER, 4.4) + L('M75 25l10 6', '#e3b07a', 1.6) + L('M88 22l5 -6M92 28l8 -2', '#ffd75e', 2) : getan(j, 'c:motor.mstrang') ? L('M68 26Q80 36 98 34', '#59646a', 13) + L('M68 26Q80 36 98 34', '#3d484d', 10) : '') + tipp(56, 6, 186, 36); };
  SCENES.motor.teile.push({ id: 'mstrang', name: 'Kabelstrang am Steuergerät', wenn: CLIO, bleibt: 1, d: kabelstrang, hinweis: 'Alle Kabel vom Motor laufen hier zusammen. Über dem Steuergerät sitzt ein Deckel aus Blech, und seine Kante liegt genau am Strang.', tun: { id: 'umwickeln', label: 'Isolieren und von der Kante wegbinden', min: 35, stoff: 'band', immer: 1, danach: 'Jede Ader hat wieder ihre Hülle, darüber liegt ein Schutzschlauch. Die Kante berührt nichts mehr.' } });

  // Der Stecker vom Kurbelwellensensor gehört zum Sensor. Man kann ihn herrichten, ohne den Sensor auszubauen.
  const steckbar = Sonder((c) => !c.wankel, 'Kurbelwellensensor'); // am RX-8 wischt man seine Spitze ab
  steckbar.werk('motor', 'kwsensor', { id: 'steckerkur', label: 'Stecker putzen, Kontakte nachbiegen', min: 18, stoff: 'reiniger', immer: 1, danach: 'Die Hülsen klemmen wieder, und nichts ist mehr grün.' });
  steckbar.anders('motor', 'kwsensor', { hinweis: 'Er sieht, wie schnell die Kurbelwelle dreht und wo sie steht. Ohne ihn gibt es keinen Funken und kein Benzin. Sein Kabel endet in einem kleinen Stecker nahe am Motor.' });

  // ---------- Sprinter: Resonator, Federbock, Blattfeder ----------
  /** Schwarzer Topf aus Kunststoff im Ladeluftrohr gleich nach dem Turbo. Er besteht aus zwei verklebten Schalen. */
  const resonator = (c, j) => { const auf = leidet(j, 'sresonator') && !neu(j, 'lade.resonator'); return box(96, 292, 48, 42, 8, KUNST, 2.2) + L('M96 313H144', '#59646a', 2.4) + box(108, 284, 24, 10, 2, '#59646a', 1.4) + box(108, 332, 24, 9, 2, '#59646a', 1.4) + L('M102 299h20', '#fff', 1.6, .25) + (auf ? P('M124 309q8 -4 20 1v6q-10 3 -20 -1z', '#0b0e10', .8) + L('M146 306q10 -4 14 -12M147 313h16M146 320q10 3 14 10', '#dfe5e7', 2, .7) + L('M128 322q8 6 14 14', '#4a3a24', 5, .6) : ''); };
  SCENES.lade.teile.push({ id: 'resonator', name: 'Resonator am Turbo', wenn: SPRINTER, d: resonator, need: [], bolts: [[112, 288], [128, 288]], nm: 5, min: 25, preis: 58, fit: 'code', hinweis: 'Ein Topf aus Kunststoff im Ladeluftrohr, gleich hinter dem Turbo. Er schluckt dessen Pfeifen. Seine zwei Schalen sind nur verklebt, und dort drückt der volle Ladedruck.' });

  const jeep = eines('wrangler', 'jimny');
  /** Beim Sprinter hängt die Blattfeder in diesem Bock, bei Wrangler und Jimny der untere Längslenker. Dort ist er schon im Hintergrund gezeichnet. */
  function rahmenbock(c, j) {
    const [x, y] = SPRINTER(c) ? p([21, 62, 5]) : p(A.LAGER(c)[0]), faul = leidet(j, 'rahmenrost') && !getan(j, 'c:hachse.bock'), fertig = getan(j, 'c:hachse.bock');
    const blech = SPRINTER(c) ? P(`M${x - 26} ${y - 46}H${x + 26}V${y - 26}L${x + 14} ${y - 12}H${x - 14}L${x - 26} ${y - 26}Z`, fertig ? '#7d898e' : '#59656a', 1.8) + A.mutter(x - 14, y - 36, 4.5) + A.mutter(x + 14, y - 36, 4.5) : tipp(x - 22, y - 44, 44, 62);
    return blech + (faul ? loch(x + (SPRINTER(c) ? 2 : 0), y - (SPRINTER(c) ? 30 : 26), .72) : fertig ? L(`M${x - 18} ${y - 22}H${x + 18}`, '#c9d0d2', 5) + L(`M${x - 17} ${y - 22}h2m3 0h2m3 0h2m3 0h2m3 0h2m3 0h2m3 0h2`, '#7d898e', 4) : '');
  }
  SCENES.hachse.teile.push({ id: 'bock', name: 'Halter am Rahmen', nenn: (c) => (SPRINTER(c) ? 'Federbock am Rahmen' : 'Lenkerhalter am Rahmen'), wenn: (c) => SPRINTER(c) || jeep(c), bleibt: 1, d: rahmenbock,
    hinweis: (c) => (SPRINTER(c) ? 'Ein Winkel aus Blech, mit dem Rahmen verschweißt. In ihm hängt das vordere Auge der Blattfeder, also ein Viertel vom ganzen Auto. Hinter ihm bleibt nasser Schmutz liegen.' : 'Ein Winkel aus Blech, mit dem Leiterrahmen verschweißt. An ihm zieht der Längslenker die ganze Achse. Hinter ihm bleibt nasser Schmutz liegen.'),
    tun: { id: 'einschweissen', label: 'Rost heraustrennen, neuen Halter einschweißen', min: 150, kosten: (c) => (SPRINTER(c) ? 46 : 39), tool: 'schweiss', immer: 1, danach: 'Der neue Halter sitzt auf blankem, dickem Blech. Darüber liegen Grundierung und Wachs.' } });

  teil('fahrwerk.blatt').tun = { id: 'klemmplatten', label: 'Klemmplatten lösen, auf den Rädern festziehen', min: 35, muss: 'stehen', immer: 1, danach: 'Sie waren kurz locker, die Feder hat sich gesetzt. Festgezogen sind sie mit dem ganzen Gewicht auf den Rädern.' };

  const RAHMEN = eines('panda', 'zafira', 'sprinter', 'wrangler', 'jimny', 'puchg');
  return { PANDA, ZAFIRA, CLIO, SPRINTER, RAHMEN, GESUND, werte, eines, leidet, topf: SPRINTER, loch, ROST, TIEFROST };
})();
