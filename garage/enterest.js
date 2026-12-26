/* Der Citroën 2CV6, zweiter Teil: Räder, Bremse am Getriebe, Federung, Auspuff, Heizung, Lenkung, Strom, Türen und Bremspedal.
   Steht hinter trabantrest.js: Auch die Baugruppen aus kabine.js, tuer.js und scheibe.js sehen bei der Ente anders aus, und zwei Teile an Auspuff und Heizung heißen wie beim Trabant. Der erste Teil ist ente.js.
   Zwei Baugruppen hat nur sie:
     ibrems   Scheibenbremse vorn, innen am Getriebe, mit eigenen kleinen Belägen für die Handbremse
     ftopf    Federung: Vorderrad und Hinterrad einer Seite hängen an zwei Federn in einem gemeinsamen Rohr */
(() => {
  const { box, disc, ring, P, L, hose, rays, grund } = Zeichne, S = SCENES, { hat, SEITE, anders, arbeit, ohne, szene, eigeneTeile, lack, pappe, rohr, sechseck, schraube } = Ente, A = Achsen, T = Motorbau.T, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#262c2f', LOCH = '#15181a', MESSING = '#c9a24a', GUMMI = '#22282b', BLECH = '#69757b', KASTEN = '#7f8b90', HEISS = '#8d7a68', LHM = '#58b368';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), teil = (s, id) => S[s].teile.find((t) => t.id === id);
  /** Zeichnet die genannten Teile in dieser Reihenfolge, alle übrigen danach */
  const reihe = (...ids) => (l) => [...ids.map((id) => l.find((t) => t.id === id)).filter(Boolean), ...l.filter((t) => !ids.includes(t.id))];

  // ---------- Vorderrad: hinter ihm steckt keine Bremse, nur die Nabe und der Achsschenkel ----------
  const TX = 180, TY = 212;
  function radgrund(c, j) {
    return grund() + P('M-5 40H365V120Q300 70 180 70T-5 130Z', lack(c, j, .62)) + P('M366 190L262 176V252L366 244Z', GUSS) + box(TX - 21, 92, 42, 240, 12, GUSS) + [112, 296].map((y) => box(TX - 27, y, 54, 26, 6, '#8a959a')).join('') + disc(TX, 338, 5, MESSING)
      + disc(TX, TY, 66, GUSS) + disc(TX, TY, 58, '#59656a') + (weg(j, 'rad.radlager') ? disc(TX, TY, 42, LOCH) : '') + wellenende();
  }
  /** Das Ende der Antriebswelle mit Keilen und Gewinde. Darauf sitzt die Nabe */
  const wellenende = () => disc(TX, TY, 21, STAHL) + rays(TX, TY, 12, () => '<path d="M0 -21v5" stroke="#59646a" stroke-width="3"/>') + disc(TX, TY, 13, '#aab4b8') + ring(TX, TY, 9, 1.4, '#59646a') + disc(TX, TY, 3, LOCH, 1);
  const radlager = () => disc(TX, TY, 43, '#dfe5e7') + ring(TX, TY, 33, 12, '#8b969b') + rays(TX, TY, 10, () => `<circle cy="-33" r="7" fill="#dfe5e7" stroke="${O}" stroke-width="1.3"/>`) + ring(TX, TY, 45, 6, '#69757b') + rays(TX, TY, 6, () => '<path d="M0 -48v7" stroke="#15181a" stroke-width="7"/>') + wellenende();
  const nabe = () => disc(TX, TY, 74, ALU) + ring(TX, TY, 64, 2, 'rgba(0,0,0,.25)') + rays(TX, TY, 3, () => `<circle cy="-50" r="9" fill="url(#mStahl)" stroke="${O}" stroke-width="1.6"/><circle cy="-50" r="4" fill="#59646a"/>`) + sechseck(TX, TY, 27) + rays(TX, TY, 6, () => '<path d="M0 -26v8" stroke="#15181a" stroke-width="4"/>') + disc(TX, TY, 12, '#aab4b8') + L(`M${TX - 24} ${TY + 5}H${TX + 24}`, MESSING, 3.4);
  eigeneTeile('rad', [
    { id: 'radlager', name: 'Radlager vorn (Satz)', d: radlager, need: () => ['rad.nabe'], bolts: () => [], nm: undefined, min: 60, preis: 46, lager: 1, tool: 'presse', hinweis: 'Ein doppeltes Kugellager je Rad. Ein großer Ring mit Gewinde hält es im Achsschenkel, zwei Körnerschläge sichern ihn.' },
    { id: 'nabe', name: 'Radnabe mit Kronenmutter', d: nabe, need: () => ['rad.rad'], bolts: () => [[TX, TY]], nm: 370, min: 25, preis: 74, fit: 'mm', tool: 'abzieher', hinweis: 'Die Kronenmutter in der Mitte sitzt mit 350 bis 400 Newtonmeter fest, dazu ein Splint. Man löst sie, solange das Rad noch am Boden steht.' },
  ], ['rad']);
  szene(S.rad, { name: 'Rad vorn', ort: ['Rad vorn', 'Rad vorn'] });
  anders('rad', 'rad', { nm: 55, hinweis: 'Drei Muttern halten es. Eine Bremse findet man dahinter nicht: Vorn sitzt sie innen am Getriebe.' });
  szene(S.rad, { bg: radgrund, ordnung: reihe('radlager', 'nabe', 'rad') });

  // ---------- Vordere Bremse, innen am Getriebe ----------
  /* Man schaut von links auf die linke Scheibe. Links im Bild ist vorn, dort steht der Motor. Der Sattel sitzt oben, darum kommt man vom Motorraum aus an die Beläge, ohne ein Rad abzunehmen.
     Weil die Bremsen nicht an den Rädern hängen, sind die Räder leichter, und die Scheiben bleiben sauber. */
  const BM = [186, 236], BR = 122;
  const bogen = (r, a, b) => { const q = (w) => `${z(BM[0] + r * Math.sin(w / 57.3))} ${z(BM[1] - r * Math.cos(w / 57.3))}`; return [q(a), q(b)]; };
  const sektor = (r0, r1, a, b) => { const [p1, p2] = bogen(r1, a, b), [q1, q2] = bogen(r0, a, b); return `M${p1}A${r1} ${r1} 0 0 1 ${p2}L${q2}A${r0} ${r0} 0 0 0 ${q1}Z`; };
  function ibgrund(c, j) {
    return grund('#454e4c') + P('M-6 -6H366V26Q200 8 -6 34Z', lack(c, j, .62)) + L('M-6 34Q200 8 366 26', lack(c, j, .84), 4)
      + (weg(j, 'heben.motor') ? '' : box(-6, 128, 34, 190, 5, ALU)) + (weg(j, 'kupplung.getriebe') ? T(186, 236, 'Das Getriebe ist ausgebaut.', 14) : P('M24 150H232Q258 150 258 172V300Q258 322 232 322H24Z', ALU) + wieder(4, (i) => L(`M34 ${182 + i * 34}H246`, 'rgba(0,0,0,.16)', 3)) + disc(...BM, 48, '#8b969b') + (weg(j, 'ibrems.simmer') ? disc(...BM, 34, LOCH) : '') + disc(...BM, 24, STAHL) + rays(...BM, 10, () => '<path d="M0 -24v5" stroke="#59646a" stroke-width="3"/>') + disc(...BM, 8, LOCH, 1))
      + rohr('M286 366V120', 15, '#59666b') + box(-6, 366, 372, 40, 0, '#39423f');
  }
  const simmer = () => ring(...BM, 35, 14, '#5f4632') + ring(...BM, 42, 2, '#3a2a1c') + ring(...BM, 29, 2, '#3a2a1c') + disc(...BM, 24, STAHL) + disc(...BM, 8, LOCH, 1);
  /** Scheibe von innen. rost = Farbe der Laufbahn */
  const scheibenbild = (bahn = '#c3cbce') => disc(...BM, BR, bahn) + ring(...BM, BR - 6, 1.4, 'rgba(0,0,0,.18)') + ring(...BM, BR - 34, 1.4, 'rgba(0,0,0,.18)') + disc(...BM, 74, '#8b969b') + disc(...BM, 62, '#aab4b8') + rays(...BM, 6, () => `<circle cy="-50" r="6" fill="#c6ced1" stroke="${O}" stroke-width="1.3"/><circle cy="-50" r="2.4" fill="#59646a"/>`) + disc(...BM, 30, STAHL) + disc(...BM, 9, LOCH, 1);
  const antrieb = (c, j) => (weg(j, 'fahrwerk.antrieb') || weg(j, 'ibrems.scheibe') ? '' : disc(...BM, 58, '#59656a') + rays(...BM, 6, () => `<circle cy="-46" r="6" fill="#c6ced1" stroke="${O}" stroke-width="1.3"/>`) + disc(...BM, 34, GUMMI) + ring(...BM, 26, 2, '#4a5458') + disc(...BM, 15, STAHL)); // die Antriebswelle zeigt genau zum Betrachter
  const sattel = () => P(sektor(BR - 40, BR + 26, -34, 36), GUSS) + P(sektor(BR - 26, BR + 6, -13, 13), LOCH) + [-24, 25].map((w) => { const [q] = bogen(BR - 8, w, w); return disc(...q.split(' ').map(Number), 15, '#8b969b') + disc(...q.split(' ').map(Number), 9, '#59646a', 1.2); }).join('') + SBOLZEN.map(([x, y]) => schraube(x, y, 6)).join('');
  const SBOLZEN = [-31, 33].map((w) => bogen(BR - 32, w, w)[0].split(' ').map(Number));
  /** Beläge von oben eingeschoben, mit Klammer. dick = 1 neu, 0 = bis aufs Blech */
  const belaege = (dick = 1) => P(sektor(BR - 30, BR + 14, -12, 12), '#59656a') + P(sektor(BR - 30, BR - 30 + 34 * Math.max(.12, dick), -11, 11), '#6b4a34') + L(`M${bogen(BR + 18, -15, 15).join('Q' + bogen(BR + 34, 0, 0)[0] + ' ')}`, O, 6) + L(`M${bogen(BR + 18, -15, 15).join('Q' + bogen(BR + 34, 0, 0)[0] + ' ')}`, '#c6ced1', 3.4);
  const [HX, HY2] = [72, 178];
  /** Kleine Beläge der Handbremse. Zwei Exzenter rücken sie nach, ein Hebel am Seil drückt sie zu. w = Stellung der Exzenter */
  const handbelaege = (w = 0) => P('M44 158Q44 146 56 146H98Q108 146 108 158V206Q108 216 98 216H56Q44 216 44 206Z', '#69757b') + box(88, 156, 17, 48, 3, '#6b4a34') + [160, 202].map((y) => `<g transform="translate(62 ${y}) rotate(${w})">${sechseck(0, 0, 9)}${disc(3, 0, 3, '#59646a', 1)}</g>`).join('') + L('M54 214L26 252', O, 9) + L('M54 214L26 252', '#c6ced1', 6) + disc(54, 214, 6, STAHL);
  const handseil = () => L('M26 252Q14 292 34 330T120 384L366 392', O, 7) + L('M26 252Q14 292 34 330T120 384L366 392', '#8b969b', 4.4) + box(16, 246, 20, 12, 3, STAHL) + box(196, 380, 44, 14, 4, STAHL) + wieder(5, (i) => L(`M${202 + i * 8} 381v12`, '#59646a', 1.8));
  const leitung = () => { const [q] = bogen(BR + 10, 26, 26), [x, y] = q.split(' ').map(Number); return L(`M${x} ${y}Q${x + 22} 76 ${x + 60} 78T366 60`, O, 7) + L(`M${x} ${y}Q${x + 22} 76 ${x + 60} 78T366 60`, '#aab4b8', 4.4) + sechseck(x, y, 9, LHM) + disc(x, y, 3, LOCH, 1) + box(x + 44, 70, 13, 14, 3, GUMMI); };
  const kanal = () => P('M-6 60H70Q104 60 122 84L146 116L112 142L92 116Q84 106 66 106H-6Z', '#30383c') + L('M-6 68H70Q96 70 112 90', '#fff', 2.6, .22) + [18, 48].map((x) => L(`M${x} 62V104`, '#4a5458', 3)).join('') + box(104, 104, 34, 9, 3, '#4a5458', '').replace('<rect', '<rect transform="rotate(-38 121 108)"');
  S.ibrems = { name: 'Bremsen vorn, innen', wenn: hat, bg: ibgrund, ebene: { vor: 'sattel', d: antrieb }, ordnung: reihe('simmer', 'scheibe', 'sattel', 'belag', 'hbelag', 'hseil', 'leitung', 'kanal'), ort: () => ['Bremsen vorn', 'Bremse'], teile: [
    { id: 'simmer', name: 'Dichtring am Getriebeausgang', wenn: hat, d: simmer, need: ['ibrems.scheibe'], min: 25, preis: 11, fit: 'mm', lager: 1, norm: 1, tool: 'hebel', toolrein: 'eintreiber', hinweis: 'Er sitzt genau hinter der Bremsscheibe. Wird er undicht, läuft Getriebeöl auf die Bremse.' },
    { id: 'scheibe', name: 'Bremsscheiben vorn (Paar)', wenn: hat, d: () => scheibenbild(), need: ['ibrems.sattel', 'fahrwerk.antrieb'], bolts: Zeichne.circle(...BM, 50, 6, -90), nm: 47, kreuz: 1, min: 35, preis: 88, fit: 'code', hinweis: 'Durchmesser 244 Millimeter, neu 7 dick, bei 4 ist Schluss. Der Schlag darf höchstens 0,2 Millimeter betragen.' },
    { id: 'sattel', name: 'Bremssättel vorn (Paar)', wenn: hat, d: sattel, need: ['ibrems.belag', 'ibrems.hbelag', 'ibrems.leitung', 'ibrems.kanal'], bolts: SBOLZEN, nm: 60, min: 40, preis: 240, fit: 'code', hinweis: 'Zwei Kolben mit 42 Millimeter Durchmesser drücken von beiden Seiten. Ihre Dichtungen vertragen nur LHM, man erkennt sie an der grünen Farbe.' },
    { id: 'belag', name: 'Bremsbeläge vorn (Satz)', wenn: hat, d: (c, j) => belaege(j && Spiel.leidet(j, 'enbelag') && !(j.neu || {})['ibrems.belag'] ? .1 : 1), need: ['ibrems.kanal'], min: 15, preis: 27, art: 'Dichtungen', lager: 1, tool: 'hebel', toolrein: 'kolben', hinweis: 'Man zieht eine Klammer weg und hebt sie nach oben heraus. Das geht vom Motorraum aus, die Räder bleiben dran.' },
    { id: 'hbelag', name: 'Beläge der Handbremse (Satz)', wenn: hat, d: () => handbelaege(), need: ['ibrems.kanal'], min: 30, preis: 19, fit: 'code', lager: 1, hinweis: 'Eigene kleine Beläge, nur sieben Quadratzentimeter groß. Sie packen dieselbe Scheibe wie die Fußbremse.', tun: { id: 'exzenter', label: 'Exzenter der Handbremse einstellen', min: 15, immer: 1, danach: 'Die Beläge liegen gerade noch frei. Am dritten Zahn beginnt sie zu schleifen, am fünften hält sie.' } },
    { id: 'hseil', name: 'Handbremsseile (Paar)', wenn: hat, d: handseil, need: ['ibrems.kanal'], min: 25, preis: 22, fit: 'mm', lager: 1, hinweis: 'Für jede Seite eines. Sind sie verschieden lang, hält die Bremse nur auf einer Seite.', tun: { id: 'spannen', label: 'Beide Seile gleich spannen', min: 10, immer: 1, danach: 'Links und rechts gleich viel Zug.' } },
    { id: 'leitung', name: 'Bremsleitungen vorn', wenn: hat, d: leitung, bolts: [bogen(BR + 10, 26, 26)[0].split(' ').map(Number)], nm: 9, min: 20, preis: 24, fit: 'mm', lager: 1, hinweis: 'Dünne Stahlrohre mit einer Gummihülse am Ende, ohne Bördel. Der linke Sattel bekommt sein LHM über den rechten.' },
    { id: 'kanal', name: 'Luftkanal zur Bremse', wenn: hat, d: kanal, min: 5, preis: 21, fit: 'code', lager: 1, hinweis: 'Er führt Luft vom Lüfter auf die Scheibe. Fehlt er, wird die Bremse bergab heiß, denn hier innen kommt kein Fahrtwind hin.' },
  ] };

  // ---------- Vorderachse: Blick von hinten auf das linke Rad ----------
  /* Beide Vorderräder hängen an Armen, die von einem dicken Querrohr nach vorn reichen. Die Federn sitzen woanders, siehe ftopf. Beim Lenken schwenkt das Rad um einen senkrechten Bolzen. */
  const AR = [26, -40, 2], RADM = [11, -3, -1], DV = [18, -6, -7], DH = [30, -62, -6];
  function kotfluegel(c, j) { const f = lack(c, j), t = lack(c, j, .6); return P('M20 134Q14 60 44 34T120 14H168Q200 18 206 60V150L196 158Q184 92 150 74T84 62Q44 70 34 136Z', f) + P('M150 74Q184 92 196 158L206 150V60Q200 18 168 14Q176 44 150 74Z', t) + L('M34 60Q52 34 116 28H160', '#fff', 4, .3); }
  function vorn(c, j) {
    const [gx, gy] = A.p([54, 6, 3]);
    return grund() + kotfluegel(c, j) + A.stab([28, -40, 2], [92, -40, 2], 34, '#59666b') + A.platte([[38, -58], [47, -58], [47, 34], [38, 34]], 5, 5, '#59656a')
      + (weg(j, 'kupplung.getriebe') ? '' : P(`M${gx} ${gy - 46}H372V${gy + 44}H${gx}Q${gx - 12} ${gy} ${gx} ${gy - 46}Z`, '#a9b2b6') + L(`M${gx + 8} ${gy - 22}H366`, '#8d979b', 3)) + (weg(j, 'ibrems.scheibe') ? '' : A.kreis(49, 12, '#8c979c', 1.6, 6, 3) + A.kreis(48, 12, 'url(#mScheibe)', 1.6, 6, 3) + A.kreis(48, 7, '#717d82', 1.2, 6, 3))
      + (weg(j, 'rad.rad') ? '' : A.rad(c)) + (weg(j, 'rad.nabe') ? '' : A.kreis(4, 7, '#8c979c') + A.kreis(6, 6, GUSS));
  }
  const schwingev = () => A.stab(AR, RADM, 26, GUSS, .35) + A.buchse(AR, 17, 6) + (([x, y]) => box(x - 9, y - 30, 20, 60, 6, GUSS))(A.p(RADM));
  /** Achsschenkelbolzen: Um ihn schwenkt das Rad. Oben und unten steckt er in Buchsen, unten sitzt der Schmiernippel */
  const bolzen = () => { const [x, y0] = A.p([9, 0, 10]), y1 = A.p([9, 0, -10])[1]; return box(x - 7, y0, 14, y1 - y0, 3, '#c6ced1') + L(`M${x - 3} ${y0 + 6}V${y1 - 6}`, '#fff', 2.2, .6) + [y0 + 6, y1 - 6].map((y) => box(x - 14, y - 8, 28, 16, 3, '#8a959a')).join('') + box(x + 14, y1 - 10, 9, 7, 1.5, MESSING); };
  function gelenkwelle() {
    const [xa, ya] = A.p([14, 0, 0]), [xi, yi] = A.p([42, 5, 2.4]), falte = (x, y, r) => wieder(4, (i) => `<ellipse cx="${z(x + i * 7 * r)}" cy="${z(y)}" rx="6" ry="${10 + i * 3.4}" fill="${GUMMI}" stroke="${O}" stroke-width="1.3"/>`);
    return A.stab([20, 1, .6], [40, 4.4, 2.2], 13, '#8d989d') + falte(xa + 34, ya - 4, -1) + falte(xi - 24, yi + 2, 1) + disc(xa, ya, 13, STAHL) + disc(xa, ya, 5, LOCH, 1) + box(xi - 3, yi - 22, 9, 44, 2, STAHL);
  }
  const daempferv = () => A.stab(DV, DH, 9, '#dfe5e7') + A.stab(DV, A.zwischen(DV, DH, .58), 18, '#2f383c', .25) + [DV, DH].map((q) => { const [x, y] = A.p(q); return disc(x, y, 9, '#59656a') + disc(x, y, 4, '#c3cbce', 1); }).join('');
  /** Schwingungstilger: Im Topf hängt ein Gewicht an einer Feder. Hüpft das Rad, hüpft das Gewicht dagegen */
  const tilger = () => { const [x, y0] = A.p([13, 10, 21]), y1 = A.p([13, 10, -4])[1]; return box(x - 13, y0, 26, y1 - y0, 7, '#2f383c') + box(x - 15, y0 + 2, 30, 10, 4, '#59656a') + L(`M${x - 6} ${y0 + 20}V${y1 - 10}`, '#fff', 2.4, .3) + A.mutter(x, y1 - 2, 6); };
  szene(S.fahrwerk, { bg: vorn, ebene: { vor: 'spur', d: () => '' }, ordnung: reihe('antrieb', 'querlenker', 'federbein', 'schwenk', 'tilger', 'spur') });
  ohne('fahrwerk', 'koppel', 'feder', 'gabel');
  anders('fahrwerk', 'querlenker', { nenn: 'Schwinge vorn', d: schwingev, need: () => ['rad.nabe', 'fahrwerk.federbein', 'fahrwerk.schwenk', 'fahrwerk.tilger', 'ftopf.zugv'], bolts: () => [A.p(AR)], nm: 50, min: 45, preis: 145, tool: '', verstellt: '', hinweis: 'Ein Arm aus Stahl, der vom Querrohr nach vorn zum Rad reicht. Er dreht sich in zwei Rollenlagern. Die Kronenmutter bekommt 50 Newtonmeter und einen Splint.' });
  anders('fahrwerk', 'antrieb', { nenn: 'Antriebswelle', d: gelenkwelle, need: () => ['rad.nabe', 'fahrwerk.schwenk'], bolts: () => [A.p([45, 5.5, 2.6])], nm: 47, min: 40, preis: 128, tool: '', hinweis: 'Zwischen Rad und Bremsscheibe. Innen halten sie sechs Schrauben, die man nach jedem Ausbau erneuert.' });
  anders('fahrwerk', 'federbein', { nenn: 'Stoßdämpfer vorn', d: daempferv, need: () => ['rad.rad'], bolts: () => [A.p(DV), A.p(DH)], nm: 37, min: 20, preis: 39, fit: 'mm', tool: '', verstellt: '', hinweis: 'Er liegt fast waagrecht neben dem Rahmen. Getragen wird das Auto von den Federn im Topf unter dem Boden.' });
  S.fahrwerk.teile.push({ id: 'tilger', name: 'Schwingungstilger', wenn: hat, d: tilger, need: ['rad.rad'], bolts: () => { const [x] = A.p([13, 10, 21]); return [[x, A.p([13, 10, -4])[1] - 2]]; }, nm: 35, min: 15, preis: 66, fit: 'mm', hinweis: 'Ein Gewicht an einer weichen Feder in einem Topf voll Öl. Springt das Rad hoch, schwingt das Gewicht dagegen und bringt es zurück auf die Straße.' });
  anders('fahrwerk', 'schwenk', { wenn: true, nenn: 'Achsschenkelbolzen mit Buchsen', d: bolzen, need: () => ['rad.nabe', 'fahrwerk.spur'], bolts: () => [], nm: undefined, min: 70, preis: 38, fit: 'mm', lager: 1, tool: 'presse', hinweis: 'Um diesen Bolzen schwenkt das Rad beim Lenken. Er lebt vom Fett, alle 1500 bis 2500 Kilometer will er welches. An jeder sechsten Ente ist er ausgeschlagen.' });
  arbeit('fahrwerk', 'schwenk', { label: 'Achsschenkelbolzen abschmieren', danach: 'Oben und unten quillt frisches Fett aus den Buchsen.' });
  anders('fahrwerk', 'spur', { nm: 25 });

  // ---------- Hinterachse: ein Arm nach hinten, mehr nicht ----------
  const HL = [24, 40, 2], HR = [11, 3, -1], HU = [18, 7, -7], HO = [30, 60, -5];
  szene(S.hachse, { bg: ((alt) => (c, j) => alt(c, j) + A.stab([26, 40, 2], [94, 40, 2], 30, '#59666b', .25))(S.hachse.bg), ordnung: reihe('rad', 'laengs', 'daempfer') });
  anders('hachse', 'laengs', { wenn: true, nenn: 'Schwinge hinten', d: () => A.stab(HL, HR, 24, GUSS, .35) + A.buchse(HL, 16, 6) + (([x, y]) => disc(x, y, 14, GUSS) + disc(x, y, 6, '#8b969b', 1))(A.p(HR)), need: () => ['hachse.rad', 'hachse.daempfer', 'ftopf.zugh'], bolts: () => [A.p(HL)], nm: 50, min: 45, preis: 138, lager: 1, verstellt: '', hinweis: 'Ein Arm aus Stahl, der vom hinteren Querrohr nach hinten reicht. Zu stellen gibt es nichts. Stimmt die Spur nicht, ist er krumm, oder der Rahmen hat nachgegeben.' });
  anders('hachse', 'daempfer', { d: () => A.stab(HU, HO, 9, '#dfe5e7') + A.stab(HU, A.zwischen(HU, HO, .58), 17, '#2f383c', .25) + [HU, HO].map((q) => { const [x, y] = A.p(q); return disc(x, y, 9, '#59656a') + disc(x, y, 4, '#c3cbce', 1); }).join(''), bolts: () => [A.p(HU), A.p(HO)], nm: 37, preis: 74, fit: 'mm', hinweis: 'Er liegt fast waagrecht unter dem Boden.' });
  ohne('hachse', 'feder');

  // ---------- Federtopf unter dem Auto, von links gesehen, links ist vorn ----------
  /* Zwei Federn stecken Rücken an Rücken in einem Rohr. Die vordere wird vom Vorderrad zusammengezogen, die hintere vom Hinterrad, jede über eine Zugstange. Das Rohr selbst schwimmt in Gummi:
     Fährt das Vorderrad über einen Buckel, zieht es das ganze Rohr ein Stück nach vorn und hebt damit das Heck. Darum nickt die Ente kaum. */
  const FY = 196, AX = { v: 52, h: 308 }, HEBEL = { v: [60, FY], h: [300, FY] };
  function topfgrund(c, j) {
    const f = lack(c, j), arm = (s) => { const x = AX[s], q = s === 'v' ? -1 : 1; return rohr(`M${x} 134L${x + q * 84} 232`, 20, '#8a959a') + P(`M${x - 15} 126H${x + 15}L${HEBEL[s][0] + 9} ${FY + 6}H${HEBEL[s][0] - 9}Z`, GUSS) + disc(x, 134, 22, '#59666b') + disc(x, 134, 11, STAHL) + disc(x, 134, 4, LOCH, 1); };
    return grund('#c7cdc4') + P('M-6 -6H366V64H-6Z', f) + L('M-6 56H366', '#fff', 3, .3) + disc(-22, 250, 72, NACHT) + disc(-22, 250, 40, '#dfe5e7') + disc(382, 250, 72, NACHT) + disc(382, 250, 40, '#dfe5e7')
      + box(-6, 322, 372, 90, 0, '#8d948c') + L('M-6 322H366', O, 2.4) + arm('v') + arm('h') + [['v', 195], ['h', 280]].map(([s, mm]) => { const x = AX[s] + (s === 'v' ? 34 : -34); return L(`M${x} 146V318M${x - 5} 156L${x} 146L${x + 5} 156M${x - 5} 308L${x} 318L${x + 5} 308`, '#3d5f7d', 2) + box(x - 21, 268, 42, 20, 5, '#f8f9f4') + T(x, 283, mm, 14, '#3d5f7d'); }).join('') + T(180, 356, 'Bodenhöhe in Millimeter', 14, '#33403a');
  }
  const ROHR = [100, 260], RHOCH = 30;
  /** Schraubenfeder liegend, von x0 bis x1 */
  const feder = (x0, x1, n = 7) => { const w = (x1 - x0) / n; return wieder(n, (i) => L(`M${z(x0 + i * w + w * .1)} ${FY - 22}L${z(x0 + i * w + w * .9)} ${FY + 22}`, O, 7) + L(`M${z(x0 + i * w + w * .1)} ${FY - 22}L${z(x0 + i * w + w * .9)} ${FY + 22}`, '#3b8a87', 4.4)); };
  /** Das Rohr, vorn aufgeschnitten. dv und dh = so weit ist der Teller jeder Feder verschoben */
  const topf = (dv = 0, dh = 0) => P(`M${ROHR[0]} ${FY - RHOCH - 6}H${ROHR[1]}Q${ROHR[1] + 8} ${FY - RHOCH - 6} ${ROHR[1] + 8} ${FY - RHOCH + 2}V${FY + RHOCH - 2}Q${ROHR[1] + 8} ${FY + RHOCH + 6} ${ROHR[1]} ${FY + RHOCH + 6}H${ROHR[0]}Q${ROHR[0] - 8} ${FY + RHOCH + 6} ${ROHR[0] - 8} ${FY + RHOCH - 2}V${FY - RHOCH + 2}Q${ROHR[0] - 8} ${FY - RHOCH - 6} ${ROHR[0]} ${FY - RHOCH - 6}Z`, '#59656a') + box(ROHR[0] - 2, FY - RHOCH + 2, ROHR[1] - ROHR[0] + 4, 2 * RHOCH - 4, 4, '#1b2124')
    + feder(ROHR[0], 164 - dv) + feder(196 + dh, ROHR[1]) + box(164 - dv, FY - 24, 8, 48, 2, STAHL) + box(188 + dh, FY - 24, 8, 48, 2, STAHL) + L(`M${ROHR[0] + 4} ${FY - RHOCH - 2}H${ROHR[1] - 4}`, '#fff', 2.4, .3);
  const stange = (s, d = 0) => { const v = s === 'v', x = HEBEL[s][0], y = FY, bis = v ? 174 : 186, q = v ? 1 : -1; return L(`M${x + q * 10} ${y}H${bis}`, O, 9) + L(`M${x + q * 10} ${y}H${bis}`, '#c6ced1', 6) + wieder(6, (i) => L(`M${x + q * (18 + i * 3)} ${y - 3}v6`, '#59646a', 1.2)) + box(x + (v ? 6 : -22), y - 8, 16, 16, 3, STAHL) + disc(x, y, 12, STAHL) + disc(x, y, 6, LOCH, 1.2) + `<rect x="${Math.min(x, x + q * 40) - 6}" y="${y - 16}" width="52" height="32" fill="#000" fill-opacity="0"/>`; };
  const schneide = (s) => { const [x, y] = HEBEL[s]; return P(`M${x - 11} ${y + 20}L${x} ${y - 5}L${x + 11} ${y + 20}Z`, MESSING) + box(x - 14, y + 19, 28, 9, 2, '#8a959a'); };
  const manschette = (s) => { const v = s === 'v', x = v ? ROHR[0] - 8 : ROHR[1] + 8, q = v ? -1 : 1; return P(`M${x} ${FY - 26}L${x + q * 9} ${FY - 16}L${x + q * 5} ${FY - 12}L${x + q * 15} ${FY - 7}V${FY + 7}L${x + q * 5} ${FY + 12}L${x + q * 9} ${FY + 16}L${x} ${FY + 26}Z`, GUMMI); };
  const zugteil = (s, wo, anderswo) => ({ id: `zug${s}`, name: `Zugstange ${wo}`, wenn: hat, d: () => stange(s), need: ['ftopf.mansch'], min: 25, preis: 34, fit: 'mm', tool: '', hinweis: `Ein Ende steckt im Federteller, das andere hängt mit einem Auge an der Schwinge ${wo}. Am Gewinde stellt man die Bodenhöhe ein: Hineindrehen hebt das Auto. Weil beide Federn im selben Rohr sitzen, ändert sich dabei auch ${anderswo} etwas.`, tun: { id: 'hoehe', label: `Bodenhöhe ${wo} einstellen`, min: 20, immer: 1, danach: `${wo === 'vorn' ? '195' : '280'} Millimeter, auf beiden Seiten gleich.` } });
  S.ftopf = { name: 'Federtopf unter dem Boden', wenn: hat, bg: topfgrund, ordnung: reihe('rahmen', 'rohr', 'zugv', 'zugh', 'messerv', 'messerh', 'mansch'), ort: () => ['Federung', 'Federtopf'], teile: [
    { id: 'rahmen', name: 'Rahmen', bleibt: 1, wenn: hat, d: () => box(-6, 64, 372, 34, 2, '#59656a') + L('M-6 72H366', '#fff', 2, .2), hinweis: 'Ein flacher Kasten aus Blech, von vorn bis hinten durch. An ihm hängen Motor, Achsen und Federung, die Karosserie ist nur aufgeschraubt. Innen ist er hohl, und dort beginnt der Rost.', tun: { id: 'schweissen', label: 'Rahmen öffnen, neues Blech einschweißen, Wachs hinein', min: 240, tool: 'schweiss', immer: 1, kosten: 140, danach: 'Rundum heller Klang, und innen glänzt frisches Wachs.' } },
    { id: 'rohr', name: 'Federtopf mit beiden Federn', wenn: hat, d: () => topf(), need: ['ftopf.zugv', 'ftopf.zugh'], min: 35, preis: 178, fit: 'bau', hinweis: 'Zwei Federn Rücken an Rücken in einem Rohr. Trocken quietscht es darin bei jedem Einfedern, und das klingt wirklich wie eine Ente.' },
    zugteil('v', 'vorn', 'hinten'), zugteil('h', 'hinten', 'vorn'),
    { id: 'messerv', name: 'Schneide vorn', wenn: hat, d: () => schneide('v'), need: ['ftopf.zugv'], min: 15, preis: 14, fit: 'mm', lager: 1, hinweis: 'Eine Kante aus hartem Stahl, auf ihr wiegt sich das Auge der Zugstange. Ein Gelenk ohne Bolzen.' },
    { id: 'messerh', name: 'Schneide hinten', wenn: hat, d: () => schneide('h'), need: ['ftopf.zugh'], min: 15, preis: 14, fit: 'mm', lager: 1, hinweis: 'Ist die Kante rund gelaufen, knackt es bei jedem Buckel, und das Auto steht dort tiefer.' },
    { id: 'mansch', name: 'Manschetten am Federtopf (Paar)', wenn: hat, d: () => manschette('v') + manschette('h'), min: 10, preis: 9, fit: 'mm', lager: 1, hinweis: 'Zwei Gummikappen halten Dreck und Wasser aus dem Rohr. Zum Schmieren zieht man eine zurück.', tun: { id: 'einoelen', label: 'Rizinusöl in den Federtopf füllen', min: 15, immer: 1, kosten: 6, danach: 'Auf jeder Seite sind rund 50 Milliliter drin. Mineralöl darf es nicht sein, das zerfrisst die Gummis.' } },
  ] };

  // ---------- Auspuff, von unten gesehen, vorn ist oben ----------
  /* Beide Zylinder blasen in einen Querkasten unter dem Getriebe. Von dort geht ein gebogenes Rohr, der Schwanenhals, zum langen Topf unter dem linken Sitz. Einen Kat und Sonden gibt es nicht. */
  function abgasgrund(c, j) {
    return grund('#4d5654') + P('M-6 -6H40V406H-6Z', lack(c, j, .5)) + P('M366 -6H336V406H366Z', lack(c, j, .5)) + box(64, 96, 16, 320, 2, '#39423f') + box(280, 96, 16, 320, 2, '#39423f') // die beiden Rahmenträger
      + (weg(j, 'heben.motor') ? '' : box(146, -10, 68, 86, 10, ALU) + [1, 2].map((n) => { const s = n === 1 ? 1 : -1, b = (a, w, y, h, r, f) => box(s > 0 ? 180 + a : 180 - a - w, y, w, h, r, f); return b(36, 56, 6, 56, 3, GUSS) + wieder(6, (i) => b(40 + i * 9, 4, 0, 68, 1, i % 2 ? '#59646a' : '#aab4b8')) + b(94, 40, 0, 68, 6, ALU); }).join(''))
      + (weg(j, 'kupplung.getriebe') ? '' : P('M144 76H216L224 236Q180 256 136 236Z', '#aab4b8') + wieder(4, (i) => L(`M${156 + i * 16} 88V230`, '#8b969b', 2.4))) + rohr('M52 262H308', 20, '#59666b')
      + [1, 2].map((n) => { const s = n === 1 ? 1 : -1, d = `M${180 + s * 112} 62Q${180 + s * 112} 112 ${180 + s * 84} 136`; return (weg(j, `heizung.tauscher${n}`) ? '' : rohr(d, 34, HEISS) + rohr(d, 17, '#6d5a48')); }).join('');
  }
  const vtopf = () => P('M64 150Q64 134 80 134H280Q296 134 296 150V182Q296 198 280 198H80Q64 198 64 182Z', '#8f8a80') + L('M80 144H280', '#fff', 3, .3) + [120, 180, 240].map((x) => L(`M${x} 138V194`, 'rgba(0,0,0,.22)', 2.4)).join('') + [[92, 128], [268, 128]].map(([x, y]) => box(x - 20, y - 2, 40, 12, 4, '#a08c78') + schraube(x - 14, y + 4, 4) + schraube(x + 14, y + 4, 4)).join('') + box(244, 194, 28, 12, 3, '#a08c78');
  const schwanenhals = () => rohr('M258 206V236Q258 252 246 262T236 292V306', 18, '#8f8a80') + box(222, 298, 28, 10, 3, '#a08c78') + box(243, 204, 30, 9, 3, '#a08c78');
  const endtopf = () => P('M196 320Q196 306 210 306H262Q276 306 276 320V384Q276 398 262 398H210Q196 398 196 384Z', '#8f8a80') + L('M206 320V384', '#fff', 3, .3) + [336, 368].map((y) => L(`M198 ${y}H274`, 'rgba(0,0,0,.22)', 2.4)).join('') + rohr('M276 352H350', 13, '#8f8a80') + [[186, 326], [186, 378]].map(([x, y]) => box(x - 14, y - 6, 24, 12, 4, GUMMI)).join('');
  const reihea = eigeneTeile('abgas', [
    { id: 'rohr', name: 'Schwanenhals', d: schwanenhals, need: () => ['abgas.endtopf'], bolts: () => [[248, 209], [268, 209]], nm: 14, min: 15, preis: 29, fit: 'bau', hinweis: 'Ein gebogenes Rohr zwischen Querkasten und Topf. Es rostet genau in der Biegung, dort steht das Schwitzwasser.' },
    { id: 'endtopf', name: 'Auspufftopf', d: endtopf, need: () => [], bolts: () => [[236, 303]], nm: 14, min: 15, preis: 54, fit: 'bau', hinweis: 'Er hängt an zwei Gummis unter dem Boden und bläst vor dem linken Hinterrad hinaus.' },
    { id: 'vtopf', name: 'Querkasten', d: vtopf, need: () => ['abgas.rohr'], bolts: () => [[78, 132], [106, 132], [254, 132], [282, 132]], nm: 14, min: 25, preis: 68, fit: 'bau', hinweis: 'Hier treffen sich die Abgase beider Zylinder. Er sitzt mit zwei Schellen an den Wärmetauschern und will spannungsfrei eingebaut werden, sonst reißt er.' },
  ]);
  szene(S.abgas, { name: 'Auspuff', bg: abgasgrund, ordnung: (l) => reihea(l) });

  // ---------- Heizung: Der Lüfter bläst Luft an den heißen Auspuffrohren vorbei nach innen ----------
  /* Ein Wärmetauscher sitzt an jedem Zylinder. Luft und Abgas sind nur durch ein dünnes Rohr getrennt. Im Sommer lässt eine Klappe die heiße Luft einfach nach unten hinaus. */
  function heizgrund(c, j) {
    return grund('#454e4c') + P('M-6 -6H366V74H-6Z', lack(c, j, .8)) + L('M-6 74H366', O, 3) + [86, 274].map((x) => disc(x, 42, 25, NACHT) + disc(x, 42, 18, LOCH, 1)).join('') + T(180, 65, 'nach innen', 14, '#23282b')
      + rohr('M20 130H340', 16, '#59666b') + (weg(j, 'kupplung.getriebe') ? '' : P('M146 82H214L222 190H138Z', ALU)) + (weg(j, 'heben.motor') ? '' : box(140, 196, 80, 120, 8, ALU) + [1, 2].map((n) => { const s = n === 1 ? 1 : -1, b = (a, w, y, h, r, f) => box(s > 0 ? 180 + a : 180 - a - w, y, w, h, r, f); return b(40, 98, 218, 84, 8, KASTEN) + b(138, 22, 226, 68, 7, '#6b777c'); }).join(''))
      + (weg(j, 'geblaese.kasten') ? '' : P('M88 356Q88 322 116 322H244Q272 322 272 356V410H88Z', KASTEN) + T(180, 372, 'Lüfter', 15, '#23282b'));
  }
  const tauscher = (n) => { const x = n === 1 ? 292 : 68, s = n === 1 ? 1 : -1; return P(`M${x - 26} 196Q${x - 26} 184 ${x - 14} 184H${x + 14}Q${x + 26} 184 ${x + 26} 196V288Q${x + 26} 300 ${x + 14} 300H${x - 14}Q${x - 26} 300 ${x - 26} 288Z`, '#a08c78') + wieder(6, (i) => L(`M${x - 18} ${204 + i * 16}H${x + 18}`, 'rgba(0,0,0,.25)', 2.6)) + L(`M${x - s * 18} 194V290`, '#fff', 2.6, .3) + box(x - 17, 172, 34, 13, 4, '#8f8a80') + [-20, 20].map((d) => schraube(x + d, 292, 4)).join(''); };
  const heizschlauch = (n) => { const x = n === 1 ? 292 : 68, m = n === 1 ? 274 : 86; return pappe(`M${x} 176Q${x + (n === 1 ? 8 : -8)} 110 ${m} 48`, 30) + box(x - 19, 162, 38, 7, 2, '#c6ced1') + box(m - 19, 58, 38, 7, 2, '#c6ced1'); };
  const heizklappen = () => [86, 274].map((x) => `<ellipse cx="${x}" cy="42" rx="17" ry="7" fill="#aab4b8" stroke="${O}" stroke-width="1.6"/>` + disc(x, 42, 3.4, STAHL, 1)).join('') + L('M104 42H256', O, 6) + L('M104 42H256', '#c6ced1', 3.4) + disc(180, 42, 6, MESSING) + L('M180 42V-6', O, 5) + L('M180 42V-6', '#59646a', 3);
  const reiheh = eigeneTeile('heizung', [
    ...[1, 2].map((n) => ({ id: `tauscher${n}`, name: `Wärmetauscher ${SEITE[n]}`, d: () => tauscher(n), need: () => [`heizung.schlauch${n}`, 'abgas.vtopf'], bolts: () => [-20, 20].map((d) => [(n === 1 ? 292 : 68) + d, 292]), nm: 14, min: 25, preis: 76, fit: 'bau', hinweis: 'Innen das heiße Auspuffrohr, außen ein Blechmantel, dazwischen die Luft für die Füße. Ist das Rohr durchgerostet, kommt mit der Wärme auch Abgas ins Auto.' })),
    { id: 'hklappe', name: 'Heizklappen mit Zug', d: heizklappen, need: () => ['heizung.schlauch1', 'heizung.schlauch2'], bolts: () => [[180, 42]], nm: 3, min: 15, preis: 18, fit: 'mm', lager: 1, hinweis: 'Eine Klappe auf jeder Seite, beide am selben Zug.', tun: { id: 'stellen', label: 'Zug neu einstellen', min: 10, immer: 1, danach: 'Bei Warm stehen beide Klappen ganz offen, bei Kalt liegen sie rundum an.' } },
    ...[1, 2].map((n) => ({ id: `schlauch${n}`, name: `Warmluftschlauch ${SEITE[n]}`, d: () => heizschlauch(n), need: () => [], min: 5, preis: 6, fit: 'mm', lager: 1, hinweis: 'Er ist aus Pappe und Alufolie. Nässe weicht ihn auf, dann bleibt die Wärme im Motorraum. Im Sommer hängen viele ihn einfach ab.' })),
  ]);
  szene(S.heizung, { name: 'Heizung', bg: heizgrund, ordnung: reiheh });

  // ---------- Schaltung: eine flache Stange vom Armaturenbrett über den Motor zum Getriebe ----------
  const schaltstange = (c) => { const [x, y] = Getriebe.hebelort(c), d = `M${x} ${y}L${x + 38} ${y - 44}H372`; return L(d, O, 12) + L(d, '#aab4b8', 8.6) + L(`M${x + 42} ${y - 46}H372`, '#fff', 2, .5) + box(x + 62, y - 58, 24, 28, 4, '#e9e2cf') + box(x + 58, y - 62, 5, 36, 1.5, BLECH) + disc(x, y, 8, STAHL) + disc(x, y, 3, LOCH, 1); };
  ohne('kupplung', 'simmerg'); // der Dichtring sitzt hinter der Bremsscheibe, siehe ibrems
  anders('kupplung', 'seil', { nenn: 'Schaltstange mit Buchse', d: schaltstange, bolts: () => [], min: 12, preis: 24, fit: 'mm', lager: 1, hinweis: 'Ein flaches Blech vom Hebel im Armaturenbrett bis nach vorn zum Getriebe. Wo es durch die Spritzwand geht, führt es eine helle Buchse aus Kunststoff. Sie läuft trocken, höchstens mit Talkum.' });
  arbeit('kupplung', 'seil', { label: 'Buchse sauber machen und mit Talkum einreiben', danach: 'Der Hebel gleitet mit zwei Fingern in jeden Gang.' });

  // ---------- Lenkung: Zahnstange, dazu der Schalthebel im Armaturenbrett ----------
  /** Der Schalthebel kommt waagrecht aus dem Armaturenbrett, sein Knauf zeigt nach oben. Statt eines Radios gibt es eine offene Ablage */
  const cockpit = () => box(224, 34, 108, 60, 5, '#2b3134') + L('M228 86H328', '#59646a', 3) + A.strich('M166 118H222V104', 7, '#aab4b8') + disc(222, 98, 9, NACHT) + disc(219, 95, 3, '#59646a', 0) + box(158, 109, 14, 18, 3, '#59646a');
  szene(S.lenkung, { bg: ((alt) => (c, j) => alt(c, j) + cockpit())(S.lenkung.bg) });
  ohne('lenkung', 'traeger');
  anders('lenkung', 'gelenk', { nenn: 'Klemmstück der Lenksäule', nm: 20, preis: 19, hinweis: 'Es verbindet die Lenksäule mit dem Ritzel der Zahnstange.' });
  anders('lenkung', 'axial', { nenn: 'Spurstangen mit Kugeln (Paar)', nm: 40, preis: 46, hinweis: 'Innen sitzt jede mit einer Kugel zwischen zwei Pfannen in der Zahnstange. Man zieht sie ganz fest und dreht dann eine Sechstelumdrehung zurück. Läuft die Kugel oval, zappelt die Lenkung über jede Bodenwelle.' });
  anders('lenkung', 'getriebe', { nm: 40, min: 120, preis: 230, hinweis: 'Zahnstange und Ritzel stecken im vorderen Querrohr. Helfer gibt es keinen, und auf schmalen Reifen braucht es auch keinen.' });

  // ---------- Batterie im Motorraum, Scheinwerfer auf seiner Stange ----------
  const SW = [214, 294], SR = 57;
  function strombild(c, j) {
    const f = lack(c, j), t = lack(c, j, .62);
    return grund('#3d4543') + P('M-6 -6H366V30H-6Z', lack(c, j, .8)) + L('M-6 30H366', O, 3) + box(26, 178, 138, 13, 3, '#59646a') + P('M186 118H262L274 214H176Z', ALU) + L('M224 124V208', 'rgba(0,0,0,.2)', 2.4) + disc(204, 192, 8, LOCH) + disc(60, 214, 5, '#59646a')
      + P('M-6 214H366V404H-6Z', '#a9b0a6') + P('M286 214Q344 238 366 300V214Z', f) + P('M-6 214H70Q34 262 -6 280Z', f) + P('M108 226H320L300 380H128Z', t) + wieder(8, (i) => L(`M${136 + i * 21} 236V372`, '#59646a', 3)) + rohr('M-6 362H366', 13, STAHL) + L('M-6 214H366', LOCH, 5) + box(SW[0] - 10, 346, 20, 18, 3, '#59646a') + disc(...SW, SR + 2, LOCH);
  }
  const MASSE = 'M52 94Q20 118 34 168T60 214', PLUS = 'M140 94Q178 92 186 130T204 192';
  szene(S.strom, { bg: strombild, ordnung: reihe('plus', 'batterie', 'regler', 'stecker', 'birne', 'scheinwerfer', 'blinkv', 'masse') });
  anders('strom', 'masse', { d: () => L(MASSE, O, 11) + L(MASSE, '#b5763c', 8) + L(MASSE, '#e0a466', 2) + disc(60, 214, 8, STAHL) + box(43, 88, 18, 13, 3, 'url(#mKup)'), bolts: () => [[60, 214]] });
  anders('strom', 'plus', { d: () => hose(PLUS, 10, '#a5342a') + disc(204, 192, 9, 'url(#mKup)'), bolts: () => [[204, 192]], need: () => ['strom.batterie'] });
  anders('strom', 'batterie', { d: () => box(30, 90, 130, 88, 6, NACHT) + box(30, 90, 130, 20, 6, '#3a4246') + wieder(6, (i) => disc(46 + i * 19.6, 104, 5, '#59646a')) + disc(52, 94, 8, STAHL) + disc(140, 94, 8, STAHL) + T(52, 134, '−', 22, '#9fb3bd') + T(140, 134, '+', 22, '#d5695e') + '<rect x="50" y="142" width="90" height="25" rx="3" fill="#d9c23c"/>' + T(95, 160, '12 V 30 Ah', 13.5, O), bolts: () => [[52, 94], [140, 94]], preis: 58, hinweis: 'Klein und leicht, denn der Motor hat nur zwei Zylinder. Und wenn sie einmal leer ist, gibt es immer noch die Andrehkurbel.' });
  anders('strom', 'regler', { wenn: true, nenn: 'Spannungsregler', d: () => box(286, 62, 60, 46, 5, ALU) + box(292, 70, 48, 20, 3, '#59646a') + wieder(3, (i) => box(296 + i * 16, 104, 8, 12, 1.5, MESSING) + L(`M${300 + i * 16} 116Q${300 + i * 16} 160 ${276 + i * 8} 214`, ['#c23a2d', '#3f8a4c', '#1f2426'][i], 3.4)) + [[290, 66], [342, 66]].map(([x, y]) => schraube(x, y, 3.4)).join(''), need: () => [], bolts: () => [[290, 66], [342, 66]], nm: 4, min: 10, preis: 34, fit: 'code', lager: 1, hinweis: 'Er sitzt nicht in der Lichtmaschine, sondern daneben am Blech. Er hält die Spannung bei rund 14 Volt, egal wie schnell der Motor dreht. Dafür braucht er selbst eine gute Masse.' });
  anders('strom', 'stecker', { nenn: 'Lampenstecker', d: () => hose(`M${SW[0] + 4} ${SW[1] + 6}Q${SW[0] + 40} ${SW[1] + 40} ${SW[0] + 84} 214`, 6, '#7a4a2a') + disc(...SW, 25, NACHT) + [[0, -14], [-13, 8], [13, 8]].map(([x, y]) => box(SW[0] + x - 5, SW[1] + y - 2, 10, 4, 1, MESSING)).join('') });
  anders('strom', 'birne', { nenn: 'Glühlampe H4 60/55 W', sorte: () => ['H4, Sockel P43t', 'R2, Sockel P45t'], fit: undefined, hinweis: 'Zwei Glühfäden in einem Kolben, einer für Abblendlicht und einer für Fernlicht.', d: () => disc(...SW, 21, STAHL) + `<circle cx="${SW[0]}" cy="${SW[1]}" r="15" fill="#e6f3f7" stroke="${O}" stroke-width="1.4"/>` + L(`M${SW[0] - 8} ${SW[1] + 4}l5 -9l5 9l5 -9M${SW[0] - 6} ${SW[1] + 8}h12`, '#a5782a', 2), need: () => ['strom.scheinwerfer'], bolts: () => [], preis: 7 });
  anders('strom', 'blinkv', { nenn: 'Blinkerlampe vorn P21W', sorte: () => ['P21W, klar', 'PY21W, orange'], need: () => [], d: () => box(300, 252, 34, 46, 9, '#ee8a1c') + wieder(4, (i) => L(`M302 ${261 + i * 9}H332`, '#c96a10', 1.4)) + [256, 294].map((y) => disc(317, y, 2.6, STAHL, 1)).join('') });
  anders('strom', 'scheinwerfer', { nenn: 'Scheinwerfer', d: () => disc(...SW, SR, STAHL) + `<clipPath id="entenglas"><circle cx="${SW[0]}" cy="${SW[1]}" r="49"/></clipPath>` + disc(...SW, 49, '#dbe8ea') + `<g clip-path="url(#entenglas)">${wieder(11, (i) => L(`M${SW[0] - 50 + i * 10} ${SW[1] - 50}v100`, '#a9bcc2', 1.6))}<path d="M${SW[0] - 50} ${SW[1] + 8}h100v10h-100z" fill="#fff" opacity=".35"/><path d="M${SW[0] - 34} ${SW[1] - 24}q14 -20 38 -20" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/></g>` + disc(SW[0], SW[1] - SR + 4, 4, STAHL), bolts: () => [[SW[0], SW[1] - SR + 4]], nm: 3, min: 8, preis: 42, hinweis: 'Er sitzt frei auf einer Stange. Mit einem Drehknopf unter dem Armaturenbrett kippt man die ganze Stange. So passt das Licht auch dann, wenn hinten vier Leute sitzen.' });

  // ---------- Sicherungen und Rückleuchten: Zeichnung in elektrik.js ----------
  ohne('leucht', 'lampe2', 'lampe3', 'tuelle');
  anders('leucht', 'schloss', { nenn: 'Schloss vom Kofferraumdeckel' });
  anders('leucht', 'glas', { nm: 2, preis: 14, hinweis: 'Dünner Kunststoff mit zwei Farben. Zieht man seine Schrauben zu fest, platzt er.' });

  // ---------- Bremspedal und Hauptzylinder ----------
  /* Schnitt von der Seite, links ist vorn. Kein Verstärker, zwei Kreise, und im Behälter schwappt grünes LHM. */
  const rohrchen = (d) => L(d, O, 6.5) + L(d, '#aab4b8', 4), nachRechts = (dx, s) => `<g transform="translate(${dx} 0)">${s}</g>`, DX = 68;
  function hydrbild(c, j) {
    const f = lack(c, j, .7);
    return grund('#48524f') + P('M234 -4H364V404H234Z', '#6b655a') + P('M262 -4H364V52H270Z', '#59564c') + P('M270 326H364V404H262Z', '#3b352d') + L('M276 336H364M274 348H364M272 360H364', '#4c453a', 3)
      + P('M226 -4H242V246L280 326H364V340H270L226 254Z', f) + P('M-4 262H120Q138 262 138 280V404H-4Z', ALU) + L('M10 282H126', 'rgba(0,0,0,.2)', 3) + disc(62, 338, 62, 'url(#mScheibe)') + disc(62, 338, 36, '#717d82', 1.2) + disc(62, 338, 12, STAHL) + box(38, 264, 48, 30, 6, GUSS)
      + rohrchen('M150 188V216Q150 226 140 226H74Q62 226 62 238V264') + rohrchen('M184 188V268Q184 280 196 280H250')
      + box(238, 84, 66, 22, 4, '#3a4246') + L('M232 170H299', O, 9) + L('M232 170H299', '#aab4b8', 6) + sechseck(270, 170, 8, MESSING) + L('M296 98Q314 196 290 282', O, 15) + L('M296 98Q314 196 290 282', '#59646a', 10.5) + disc(296, 98, 7, STAHL) + disc(301, 170, 5, STAHL) + `<g transform="translate(288 290) rotate(-64)">${box(-20, -6, 40, 14, 7, '#1f2426')}</g>`;
  }
  const altHbz = teil('hydr', 'hbz').d, altPegel = teil('hydr', 'behaelter').d, gruen = (s) => s.replace(/#e0c04a/g, LHM).replace(/#7a4a1c/g, '#5b5a2a');
  szene(S.hydr, { bg: hydrbild, ordnung: reihe('hbz', 'bschalter', 'behaelter', 'schlauch') });
  anders('hydr', 'hbz', { d: (c, j) => nachRechts(DX, gruen(altHbz(c, j))), need: () => ['hydr.bschalter'], bolts: () => [[154 + DX, 152], [154 + DX, 192]], nm: 18, min: 35, preis: 92, hinweis: 'Zwei Kolben hintereinander, 17,5 Millimeter dick, für jede Achse ein Kreis. Seine Dichtungen sind für LHM gemacht. Normale Bremsflüssigkeit lässt sie quellen, dann bleibt das Pedal unten.' });
  arbeit('hydr', 'hbz', { danach: 'Am Pedal ist wieder ein klein wenig Luft, bis die Stange den Kolben berührt.' });
  anders('hydr', 'behaelter', { nenn: 'Behälter für LHM', d: (c, j) => nachRechts(DX, gruen(altPegel(c, j))), hinweis: 'Grün heißt LHM, ein Mineralöl. Steht am Deckel ein grüner Punkt, darf nie Bremsflüssigkeit hinein.' });
  arbeit('hydr', 'behaelter', { label: 'LHM wechseln und entlüften', stoff: 'lhm', danach: 'Klar und grün bis zu MAX, und das Pedal ist fest.' });
  anders('hydr', 'bschalter', { wenn: true, d: () => box(116, 164, 18, 16, 3, MESSING) + box(98, 162, 19, 20, 4, NACHT) + hose('M100 168Q78 160 74 128', 4, '#1f2426') + hose('M100 176Q70 172 64 132', 4, '#7a4a2a'), bolts: () => [], need: () => [], hinweis: 'Er sitzt vorn im Hauptzylinder und schließt, sobald dort Druck ist.' });
  anders('hydr', 'schlauch', { need: () => [], nm: 9, preis: 16, hinweis: 'Er führt zu den hinteren Schwingen. Vorn braucht es keinen: Dort sitzen die Bremsen fest am Getriebe, nichts lenkt und nichts federt.' });
  ohne('hydr', 'bkv'); ohne('sich', 'bschalter');

  // ---------- Vordertür mit Klappfenster ----------
  /* Kein Fensterheber: Die untere Hälfte der Scheibe klappt nach außen hoch und schnappt oben in einen Halter. Lässt der Halter nach, fällt sie einem auf den Ellbogen. */
  const TUER = 'M22 386V112Q24 30 118 24H262Q330 30 338 120V386Z', OBEN = 'M52 118Q56 56 124 52H256Q302 56 308 118Z', UNTEN = 'M50 130H310V204H50Z';
  function tuergrund(c, j) {
    const f = lack(c, j);
    return grund('#59625f') + P('M338 -6H366V406H338Z', lack(c, j, .7)) + P(TUER, f) + `<path d="${OBEN}${UNTEN}" fill="#a9c3c6"/>` + P(OBEN, 'rgba(219,232,234,.55)') + L('M92 108L130 62M112 110L146 68', '#fff', 5, .5) + `<path d="${UNTEN}" fill="#8fb0b4" stroke="${O}" stroke-width="1.8"/>` + P('M40 222H320V376H40Z', lack(c, j, .72)) + [[330, 158], [330, 330]].map(([x, y]) => box(x - 4, y, 16, 34, 4, STAHL)).join('');
  }
  const klappfenster = () => P(UNTEN, 'rgba(207,224,226,.75)') + L('M80 196L128 138M104 198L152 140', '#fff', 5, .5) + L('M50 131H310', O, 9) + L('M50 131H310', '#8b969b', 6) + [94, 180, 266].map((x) => box(x - 8, 124, 16, 13, 3, STAHL)).join('') + box(168, 192, 24, 14, 5, NACHT);
  const halter = () => box(166, 96, 28, 20, 6, NACHT) + P('M170 112Q180 124 190 112V120Q180 132 170 120Z', GUMMI) + disc(180, 103, 4, STAHL) + '<rect x="152" y="86" width="56" height="36" fill="#000" fill-opacity="0"/>';
  const tschloss = () => box(20, 252, 34, 58, 5, '#59656a') + box(12, 268, 20, 22, 4, STAHL) + L('M54 280H104', O, 9) + L('M54 280H104', '#c6ced1', 6) + disc(106, 280, 9, NACHT) + [[36, 258], [36, 304]].map(([x, y]) => schraube(x, y, 4)).join('');
  const pappe2 = () => P('M46 228H314V370H46Z', '#6b5a48') + `<path d="M56 238H304V360H56Z" fill="none" stroke="#8a7560" stroke-width="2.4" stroke-dasharray="7 5"/>` + box(96, 268, 28, 24, 5, LOCH) + P('M150 316H288V356H150Z', '#4d4034') + L('M150 320H288', '#8a7560', 3) + [[60, 242], [300, 242], [60, 356], [300, 356]].map(([x, y]) => disc(x, y, 5, NACHT)).join('');
  const reihet = eigeneTeile('tuerin', [
    { id: 'schloss', name: 'Türschloss', d: tschloss, need: () => ['tuerin.verkl'], bolts: () => [[36, 258], [36, 304]], nm: 9, min: 15, preis: 38, fit: 'bau', hinweis: 'Ein einfacher Schieber mit einer Feder.' },
    { id: 'glas', name: 'Klappfenster', d: klappfenster, need: () => [], bolts: () => [94, 180, 266].map((x) => [x, 130]), nm: 3, min: 20, preis: 48, fit: 'bau', hinweis: 'Die untere Hälfte klappt nach außen hoch. Sie hängt nur an einem Scharnier aus Blech und Gummi.' },
    { id: 'halter', name: 'Halter vom Klappfenster', d: halter, need: () => [], bolts: () => [[180, 103]], nm: 2, min: 5, preis: 5, fit: 'mm', lager: 1, hinweis: 'Ein kleines Stück Gummi mit einer Nase. Es hält das hochgeklappte Fenster fest.' },
    { id: 'verkl', name: 'Türpappe', d: pappe2, need: () => [], bolts: () => [], nm: undefined, min: 5, preis: 0, hinweis: 'Eine Pappe mit Kunstleder, ringsum sitzt sie nur in Klammern.' },
  ]);
  szene(S.tuerin, { name: 'Vordertür innen', bg: tuergrund, ebene: { vor: 'schloss', d: () => '' }, ordnung: (l) => [...reihet(l), ...l.filter((t) => !['schloss', 'glas', 'halter', 'verkl'].includes(t.id))] });

  // ---------- Was es bei der Ente nicht gibt ----------
  ohne('luft'); // warme Luft kommt vom Lüfter am Motor, ein Heizgebläse gibt es nicht
  ohne('glas', 'ablauf');
  ohne('karov', 'schale'); // ein Radhaus ohne Kunststoff

  // ---------- Karosserie: Kotflügel, Hauben und Türen sind schnell abgenommen ----------
  anders('karov', 'halter', { hinweis: 'Ein Winkel aus Stahl, vorn am Rahmen angeschraubt.' });
  anders('karov', 'stoss', { hinweis: 'Ein dünnes Profil aus Stahl, von zwei Haltern am Rahmen getragen. Die Blinker sitzen nicht hier, sondern an den Kotflügeln.' });
  anders('karov', 'kotfl', { need: [], nm: 8, min: 12, preis: 96, hinweis: 'Ein paar Schrauben, und er ist ab. Der Scheinwerfer sitzt auf einer eigenen Stange und bleibt am Auto. Wer länger am Motor arbeitet, nimmt beide Kotflügel herunter und hat auf einmal Platz.' });
  anders('karov', 'tuer', { min: 10, preis: 190, hinweis: 'Dünnes Blech, eine Pappe und ein Klappfenster, sie wiegt fast nichts. Stecker oder Airbag gibt es hier keine.' });
  anders('karoh', 'seite', { hinweis: 'Das Blech zwischen der hinteren Tür und dem Heck, mit dem Boden verschweißt. Lackiert wird es am Auto.' });
  anders('karoh', 'schweller', { hinweis: 'Ein hohles Blech unter den Türen. Die Last trägt der Rahmen darunter, aber der Schweller hält Boden und Türsäulen zusammen.' });
  anders('karoh', 'kotflh', { need: [], nm: 8, min: 12, preis: 92, hinweis: 'Er deckt das halbe Rad zu und ist nur angeschraubt. In seiner unteren Kante sammelt sich nasser Dreck, dort fängt der Rost an.' });
  anders('karoh', 'stossh', { hinweis: 'Ein Profil aus Stahl wie vorn, mit zwei Haltern am Rahmen.' });
  anders('karoh', 'tuerh', { min: 10, preis: 180 });
  anders('karo', 'haube', { min: 4, preis: 160, hinweis: 'Hinten steckt sie in einem gerollten Falz unter der Scheibe. Man stellt sie auf und schiebt sie seitlich heraus.' });
  anders('karo', 'klappe', { min: 5, preis: 145, hinweis: 'Auch sie hängt oben in einem gerollten Falz. Der Falz am Rand hat unten kleine Löcher, dort muss Wasser hinaus können.' });

  Object.assign(Ente, { TX, TY, radlager, nabe, wellenende, BM, BR, sektor, bogen, ibgrund, scheibenbild, sattel, belaege, handbelaege, simmerbild: simmer, kotfluegel, bolzen, daempferv, tilger, schwingev, FY, HEBEL, ROHR, topfgrund, topf, feder, stange, schneide, manschette, cockpit, SW, SR, hydrbild, TUER, tuergrund, klappfenster, halter, reihe });
})();
