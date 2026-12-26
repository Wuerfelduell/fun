/* Lenkhilfe: alles, was beim Drehen am Lenkrad mithilft. Die Baugruppe servo gehört zur Lenkung und hat dort ihren Knopf (karte.js, UNTER).
   Vier Bauarten. Welche ein Auto hat, steht in achsen.js (HILFE) und bei den Riemen (triebe.js):
     pumpe    eine Pumpe am Riemen drückt Öl ins Lenkgetriebe, und das Öl schiebt die Zahnstange mit
     epumpe   dieselbe Anlage, aber die Pumpe hat ihren eigenen Elektromotor
     saeule   kein Öl, ein Elektromotor dreht an der Lenksäule mit
     zahn     kein Öl, ein Elektromotor schiebt am Lenkgetriebe mit
   Der Xantia gehört nicht dazu, dort hilft die Hydropneumatik (hydro.js). Golf II, Käfer und Trabant haben gar keine Hilfe.
   Das Feld sv am Fehler füttert Messungen, Bilder und Spiele, siehe werte(). Prüfungen und Fehler: lenkfaelle.js, Spiele: lenkspiele.js. */
window.Lenkhilfe = (() => {
  const { box, disc, ring, P, L, hose, rays, gear, grund } = Zeichne, A = Achsen, O = '#23282b', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', GUSS = 'url(#mGuss)', KUNST = '#2a3034', GUMMI = '#2f3538', KUPFER = '#c9a24a', ROST = '#a4572c', DUNKEL = '#39434a';
  const z = (v) => Math.round(v * 10) / 10, weg = (j, k) => !!j && !!j.raus && j.raus.includes(k), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const { mutter, strich } = A, tipp = (d, w = 26) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="${w}" stroke-linecap="round" pointer-events="stroke"/>`;

  /** '' = keine Lenkhilfe oder eine, die zu einer anderen Anlage gehört */
  const art = (c) => { const h = A.hilfe(c); return h === 'ohne' || c.hydropneu ? '' : h; };
  const hat = (c) => !!art(c), ist = (...a) => (c) => a.includes(art(c)), riemen = ist('pumpe'), epumpe = ist('epumpe'), fluessig = ist('pumpe', 'epumpe'), strom = ist('epumpe', 'saeule', 'zahn'), motor = ist('saeule', 'zahn'), saeule = ist('saeule'), zahn = ist('zahn');
  /** Hat das Lenkgetriebe eine Zahnstange? Dann liegt der Kolben neben dem Ventil, und zwei Rohre verbinden sie. */
  const stange = (c) => !A.kugellenk(c);
  /* Diese Autos bekommen grünes Zentralhydrauliköl, alle anderen rotes Automatiköl */
  const gruen = (c) => window.richtig(c, 'servo') === 'chf', oelname = (c) => (gruen(c) ? 'grün' : 'rot');

  /* Messwerte. Was am Fehler nicht im Feld sv steht, ist gesund.
        motor    wie viel die Hilfe hilft, der Motor läuft: 1 ganz | 0 gar nicht | dazwischen zu wenig | 'gas' erst mit Gas | 'spaet' erst 20 Sekunden nach dem Start | 'kalt' erst nach zehn Minuten
        seite    '' | links | rechts: nur nach dieser Seite fehlt die Hilfe          boden    Newton, die es nur am Boden schwerer geht, weil die Reifen zu wenig Luft haben
        stand    Ölstand: mitte | leer          farbe    '' wie frisch | milch = voller Luft | braun | schwarz | falsch = die andere Sorte          steigt   mm, um die der Ölstand beim Abstellen steigt
        druck    bar: geradeaus, am linken Anschlag, am rechten Anschlag, geradeaus mit geschlossenem Hahn. Immer im Leerlauf
        leck     wo es nass wird: '' | rueck | rohr          laut     1 = die Pumpe jault          saugt    1 = der Saugschlauch zieht Luft
        strom    Ampere: geradeaus und beim Lenken im Stand          volt     am Stecker, während die Hilfe arbeitet          masse    Volt, die dabei am Massepunkt hängen bleiben
        moment   was der Drehmomentsensor meldet, wenn niemand lenkt, in Newtonmetern          winkel   dasselbe vom Lenkwinkel, in Grad
        code     Eintrag im Steuergerät          stumm    1 = es meldet sich gar nicht          platt    1 = die Kühlschlange ist gequetscht */
  const GESUND = { motor: 1, seite: '', boden: 0, stand: 'mitte', farbe: '', steigt: 1, druck: [5, 97, 98, 99], leck: '', laut: 0, saugt: 0, strom: [2, 44], volt: 13.4, masse: .04, moment: 0, winkel: 0, code: '', stumm: 0, platt: 0 };
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].sv && !Spiel.geloest(v)).map((v) => FEHLER[v.fehler].sv) : []);
  /** Frisch aufgefüllt, und nur das Öl hat gefehlt: Bis es wieder draußen ist, lenkt er sich gut */
  const voll = (j) => !!(j && j.fuell && j.fuell.servo) && offen(j).length > 0 && offen(j).every((w) => w.stand === 'leer');
  function werte(j) {
    const w = offen(j).reduce((a, n) => Object.assign(a, n), { ...GESUND }), neues = j && j.fuell && j.fuell.servo; if (!neues) return w; const { fehl, stoff } = neues;
    if (voll(j)) Object.assign(w, { motor: 1, druck: GESUND.druck, laut: 0 }); w.frisch = stoff === 'chf' ? 'gruen' : 'rot'; w.stand = fehl === 'wenig' ? 'leer' : 'mitte'; if (!w.saugt) { w.farbe = ''; w.steigt = fehl === 'luft' ? 9 : 1; }
    return w;
  }
  const neu = (j, k) => !!(j && j.neu && j.neu[k]), leer = (j) => !!(j && j.leer && j.leer.servo);
  const FARBE = { rot: '#b3303a', gruen: '#4f9e62', braun: '#5a3a20', schwarz: '#2c2320' }, SCHAUM = { rot: '#dfa9a4', gruen: '#b9d6bb' };
  /** Welche Farbe das Öl hat, das wirklich drin ist: gruen oder rot */
  const sorte = (c, w) => w.frisch || (gruen(c) === (w.farbe !== 'falsch') ? 'gruen' : 'rot');
  const oelfarbe = (c, j) => { const w = werte(j), f = w.farbe, a = sorte(c, w); return f === 'milch' ? SCHAUM[a] : FARBE[f] || FARBE[a]; };

  // ---------- Stücke ----------
  /** Stahlrohr */
  const rohr = (d, w = 7) => L(d, O, w + 3) + L(d, '#aab3b7', w) + L(d, '#fff', z(w * .2), .45);
  /** Schlauchschelle, quer über dem Schlauch. senkrecht = der Schlauch läuft von oben nach unten */
  const schelle = (x, y, w, senkrecht = 1) => (senkrecht ? box(x - w / 2 - 3, y - 4, w + 6, 8, 2, '#c3cbce') + box(x + w / 2 + 1, y - 6, 9, 12, 2, '#8d979b') : box(x - 4, y - w / 2 - 3, 8, w + 6, 2, '#c3cbce') + box(x - 6, y + w / 2 + 1, 12, 9, 2, '#8d979b'));
  /** Überwurfmutter am Ende einer Druckleitung */
  const ueber = (x, y, senkrecht = 1) => (senkrecht ? box(x - 9, y - 7, 18, 14, 3, '#8d979b') + L(`M${x - 3} ${y - 6}V${y + 6}M${x + 3} ${y - 6}V${y + 6}`, O, 1, .5) : box(x - 7, y - 9, 14, 18, 3, '#8d979b') + L(`M${x - 6} ${y - 3}H${x + 6}M${x - 6} ${y + 3}H${x + 6}`, O, 1, .5));
  const balg = (x, y, s) => wieder(6, (i) => `<ellipse cx="${z(x + s * i * 5.200)}" cy="${y}" rx="5" ry="${z(10 + i * 1.300)}" fill="#2b3236" stroke="${O}" stroke-width="1.300"/>`);
  const schrift = (x, y, t, g = 11, f = '#4a555a') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${g}" font-weight="700" font-family="Barlow Condensed" fill="${f}">${t}</text>`;

  // ---------- Mit Öl ----------
  /* Unten das Lenkgetriebe mit dem Ventilturm, links die Kühlschlange im Rücklauf, oben Behälter und Pumpe */
  const TX = 184, KOPF = [TX, 240], RY = 322;
  const WEG = {
    saug: 'M94 134V154Q94 178 118 178H200Q222 178 222 156V136',
    druck: (c) => (epumpe(c) ? 'M98 172V186Q98 200 112 200H238Q254 200 254 216V246Q254 262 238 262H218' : 'M291 146V246Q291 262 275 262H218'),
    rueck: (c) => (epumpe(c) ? 'M150 270H112Q100 270 100 258V238Q100 226 88 226H66Q54 226 54 238V374Q54 384 44 384H38Q28 384 28 374V84Q28 72 40 72H50' : 'M150 270H112Q100 270 100 258V226Q100 214 88 214H66Q54 214 54 226V374Q54 384 44 384H38Q28 384 28 374V170Q28 156 42 156Q58 156 58 142V134'),
    rohre: ['M214 280H296V310', 'M214 296H252V310'],
  };
  /** Behälter mit Deckel, durch den Kunststoff sieht man das Öl. ox, oy verschieben ihn */
  function behaelter(c, j) {
    const e = epumpe(c), [x, y] = e ? [84, 34] : [76, 46], w = werte(j), s = leer(j) ? 74 : w.stand === 'leer' ? 68 : 30, f = oelfarbe(c, j), H = e ? 66 : 84;
    const h = e ? s * .74 : s;
    return P(`M${x - 32} ${y + 14}Q${x - 32} ${y + 6} ${x - 24} ${y + 6}H${x + 24}Q${x + 32} ${y + 6} ${x + 32} ${y + 14}V${y + H - 12}Q${x + 32} ${y + H} ${x + 20} ${y + H}H${x - 20}Q${x - 32} ${y + H} ${x - 32} ${y + H - 12}Z`, '#e6eadf')
      + `<path d="M${x - 30} ${z(y + h)}H${x + 30}V${y + H - 12}Q${x + 30} ${y + H - 2} ${x + 20} ${y + H - 2}H${x - 20}Q${x - 30} ${y + H - 2} ${x - 30} ${y + H - 12}Z" fill="${f}" opacity=".82"/>`
      + (w.farbe === 'milch' && !leer(j) ? [[-20, 4, 3], [-8, 2, 4], [4, 5, 3], [15, 3, 4], [23, 7, 2.500], [-14, 12, 2], [9, 13, 2.400]].map(([a, b, r]) => disc(x + a, z(y + h + b), r, '#f4e3df', .8)).join('') : '')
      + L(`M${x + 20} ${y + (e ? 17 : 24)}h10M${x + 20} ${y + (e ? 33 : 46)}h10`, O, 1.600) + schrift(x + 8, y + (e ? 21 : 28), 'MAX', 10) + schrift(x + 9, y + (e ? 37 : 50), 'MIN', 10)
      + box(x - 19, y - 10, 38, 18, 5, KUNST) + L(`M${x - 12} ${y - 8}v14M${x - 4} ${y - 8}v14M${x + 4} ${y - 8}v14M${x + 12} ${y - 8}v14`, '#59646a', 1.600)
      + (e ? '' : box(x + 10, y + 82, 16, 8, 2, '#cfd6cc') + box(x - 25, y + 82, 14, 8, 2, '#cfd6cc'));
  }
  const saug = (c, j) => { const w = werte(j), alt = w.saugt && !neu(j, 'servo.saug'); return hose(WEG.saug, 14, GUMMI) + (alt ? L('M112 173l5 4l-3 5M122 172l4 5l-4 6M133 173l3 5l-3 4', '#8d979b', 1.300) : '') + schelle(94, 142, 14) + schelle(222, 144, 14) + tipp(WEG.saug, 34); };
  const rueck = (c, j) => {
    const d = WEG.rueck(c), w = werte(j), platt = w.platt && !neu(j, 'servo.rueck'), nass = w.leck === 'rueck' && !neu(j, 'servo.rueck'), y0 = 254;
    return hose(d, 9, GUMMI) + box(18, y0, 47, 92, 3, '#b9c2c7') + wieder(11, (i) => L(`M20 ${y0 + 6 + i * 8}H63`, '#69757b', 1.500)) + L(`M28 ${y0}V${y0 + 92}M54 ${y0}V${y0 + 92}`, '#8d979b', 5)
      + (platt ? P(`M46 ${y0 + 40}Q56 ${y0 + 52} 47 ${y0 + 64}Q62 ${y0 + 60} 68 ${y0 + 52}Q62 ${y0 + 44} 46 ${y0 + 40}Z`, '#8d979b', 1.200) + L(`M50 ${y0 + 44}l8 8l-8 8`, O, 1.600) : '')
      + (epumpe(c) ? schelle(42, 72, 9, 0) : schelle(58, 144, 9)) + schelle(142, 270, 9, 0)
      + (nass ? `<path d="${epumpe(c) ? 'M30 78q-5 10 0 26' : 'M57 152q-6 12 -1 26'}" fill="none" stroke="${FARBE[gruen(c) ? 'gruen' : 'rot']}" stroke-width="5" opacity=".75" stroke-linecap="round"/>` : '') + tipp(d, 26);
  };
  const druck = (c) => { const d = WEG.druck(c), e = epumpe(c), a = e ? [98, 174] : [291, 150], b = [216, 262]; return rohr(d) + hose(e ? 'M124 200H226' : 'M291 176V236', 12, GUMMI) + (e ? box(116, 193, 14, 14, 2, '#c3cbce') + box(220, 193, 14, 14, 2, '#c3cbce') : box(284, 168, 14, 14, 2, '#c3cbce') + box(284, 230, 14, 14, 2, '#c3cbce')) + ueber(a[0], a[1]) + ueber(b[0], b[1], 0) + tipp(d, 26); };
  const rohre = (c, j) => { const nass = werte(j).leck === 'rohr' && !neu(j, 'servo.rohre'); return WEG.rohre.map((d) => rohr(d, 5.500)).join('') + (nass ? L('M262 280h12M291 288v9', ROST, 6) + L('M268 283q-2 10 1 18', FARBE[gruen(c) ? 'gruen' : 'rot'], 4, .8) : '') + ueber(218, 280, 0) + ueber(218, 296, 0) + ueber(296, 306) + ueber(252, 306) + WEG.rohre.map((d) => tipp(d, 17)).join(''); };
  /** Kopf vom Drehschieberventil: darunter stecken die vier Teflonringe */
  const ringe = () => box(TX - 9, 206, 18, 26, 3, STAHL) + L(`M${TX - 4} 208v14M${TX + 1} 208v14M${TX + 6} 208v14`, O, 1, .5) + box(TX - 30, 228, 60, 24, 6, ALU) + mutter(TX - 21, 240, 5) + mutter(TX + 21, 240, 5) + ring(TX, 232, 12, 2, '#59646a');
  /** Von außen sieht man nur die Verschlussschraube, hinter der Feder und Kolben stecken */
  const stromventil = (c, j) => (weg(j, 'riemen.servo') ? '' : box(188, 78, 28, 22, 4, '#8d979b') + mutter(194, 89, 9) + tipp('M192 89H212', 40));
  const pumpenblock = (c, j) => {
    if (weg(j, 'riemen.servo')) return box(222, 60, 80, 78, 8, '#2b3236') + [[232, 70], [292, 70], [262, 128]].map(([x, y]) => disc(x, y, 4, '#15181a', 1)).join('');
    const rad = c.id === 't5';
    return P('M216 72Q216 62 226 62H292Q304 62 304 74V126Q304 138 292 138H226Q216 138 216 126Z', GUSS) + box(214, 126, 16, 12, 3, STAHL) + box(283, 130, 16, 16, 3, '#8d979b')
      + (rad || weg(j, 'riemen.riemen') || (Triebe.zweit(c, 'servo') && weg(j, 'riemen.riemen2')) ? '' : L('M224 94L206 -8', O, 13) + L('M224 94L206 -8', '#2b3134', 10) + L('M300 94L318 -8', O, 13) + L('M300 94L318 -8', '#2b3134', 10))
      + (rad ? gear(262, 98, 42, 24, STAHL, 0) + disc(262, 98, 13, '#8d979b') : disc(262, 98, 42, '#3a4246') + ring(262, 98, 37, 1.600, '#15191b') + ring(262, 98, 32, 1.600, '#15191b') + disc(262, 98, 27, STAHL) + rays(262, 98, 3, () => box(-4, -21, 8, 11, 3, '#59646a')) + disc(262, 98, 8, '#8d979b'));
  };
  /** Pumpe und Elektromotor in einem Stück */
  const eblock = (c, j) => box(50, 100, 66, 68, 8, ALU) + L('M58 112H108M58 156H108', '#7d888d', 1.500) + disc(83, 134, 16, '#8d979b') + ring(83, 134, 10, 1.600, '#59646a') + box(90, 164, 16, 12, 3, '#8d979b') + box(112, 104, 100, 60, 13, '#4b575c') + wieder(7, (i) => L(`M${126 + i * 11} 107V161`, '#343f44', 2.400)) + L('M120 112H204', '#fff', 2, .18) + box(206, 112, 16, 44, 5, KUNST) + [[60, 176], [206, 172]].map(([x, y]) => box(x - 12, y - 8, 24, 12, 4, GUMMI)).join('');
  const oelbild = (c, j) => {
    const e = epumpe(c), g = !weg(j, 'lenkung.getriebe'), lose = weg(j, 'lenkung.balg');
    return grund('#4d5654') + P('M-6 -8H366V30H-6Z', '#3b4549', 0) + L('M-6 30H366', O, 1.600) + P('M236 -8H366V56H262Q236 56 236 30Z', A.lack(j, c, .22), 1.600) + box(76, 352, 300, 30, 6, '#39434a')
      + (weg(j, 'lenkung.gelenk') ? '' : strich(`M${TX} 206L170 -8`, 13, '#8d979b') + P(`M${TX - 13} 214V194Q${TX - 13} 184 ${TX - 3} 184H${TX + 3}Q${TX + 13} 184 ${TX + 13} 194V214Z`, '#69757b') + disc(TX, 194, 5, '#c3cbce'))
      + (e ? box(262, 128, 104, 74, 7, A.lack(j, c, .22)) : pumpenblock(c, j))
      + (!g ? [[126, 340], [300, 340]].map(([x, y]) => disc(x, y, 6, '#15181a', 1)).join('')
        : stange(c) ? strich(`M70 ${RY}H366`, 9, '#aab4b8') + (lose ? '' : balg(82, RY, 1) + balg(346, RY, -1)) + strich(`M114 ${RY}H322`, 28, '#a4adb2', .5) + P(`M${TX - 28} 252H${TX + 30}L${TX + 34} 300L${TX + 22} 346H${TX - 20}L${TX - 32} 300Z`, '#b9c2c7') + disc(TX, 332, 10, '#8d979b') + mutter(TX, 332, 6) + [126, 300].map((x) => box(x - 8, RY + 8, 16, 18, 3, '#8d979b') + mutter(x, RY + 20, 5)).join('')
          : box(112, 256, 122, 100, 12, '#7d898e') + L('M124 268V344M222 268V344', '#5b676c', 3) + disc(150, 312, 28, '#69757b') + rays(150, 312, 4, () => `<circle cy="-20" r="3" fill="#c3cbce" stroke="${O}"/>`) + mutter(150, 312, 7) + strich('M150 352V392', 18, '#5b676c', .3) + box(198, 252, 24, 60, 5, '#8d979b'))
      + (weg(j, 'servo.ringe') && g ? disc(TX, 252, 20, '#59646a') + disc(TX, 252, 14, '#15181a') : '');
  };

  // ---------- Mit Elektromotor an der Lenksäule: der Fußraum von der Seite, die Säule läuft schräg hinunter zur Spritzwand ----------
  const SX = 172, SY = 158, W = 28, co = Math.cos(W / 57.296), si = Math.sin(W / 57.296), q = (x, y) => [z(SX + x * co - y * si), z(SY + x * si + y * co)], schraeg = (s) => `<g transform="translate(${SX} ${SY}) rotate(${W})">${s}</g>`;
  const BALKEN = [286, 34], ZAPFEN = [58, 52];
  const saeulenbild = (c, j) => '<rect width="360" height="400" fill="#59656a"/>' + P('M-6 300Q120 288 200 318T366 330V406H-6Z', '#353e42', 0) + P('M306 -8H366V406H330Q306 300 312 180Z', '#8d979b') + P('M306 -8H366V58H306Z', A.lack(j, c, .2), 1.600) + strich('M-8 34H372', 28, '#78857a', .25) + [40, 150, 340].map((x) => box(x - 9, 22, 18, 24, 3, '#69757b') + mutter(x, 34, 5)).join('')
    + P('M196 352Q210 336 230 344L262 356Q268 372 250 376L206 370Q190 364 196 352Z', '#2b3236') + L('M244 352Q286 300 292 236', O, 11) + L('M244 352Q286 300 292 236', '#8d979b', 7.500)
    + strich(`M${q(-62, -20)}L${q(-92, -74)}`, 16, '#69757b') + schraeg(box(-216, -8, 430, 16, 4, STAHL) + box(-190, -18, 130, 36, 6, '#8d979b') + box(36, -16, 116, 32, 6, '#8d979b') + L('M-196 -92V92', O, 21) + L('M-196 -92V92', '#353e42', 17) + L('M-200 -84V60', '#fff', 2.400, .2) + box(-190, -15, 22, 30, 6, '#454f54') + box(-160, -28, 44, 56, 8, KUNST) + L('M-140 26l-16 44M-134 26l14 40', O, 9) + L('M-140 26l-16 44M-134 26l14 40', '#454f54', 6)
      + P('M-36 -40H20Q42 -40 42 -16V22Q42 40 24 40H-36Q-46 40 -46 28V-28Q-46 -40 -36 -40Z', ALU) + disc(0, 0, 27, '#aab4b8') + ring(0, 0, 21, 1.600, '#69757b') + rays(0, 0, 4, () => '<circle cy="-33" r="3.400" fill="#c3cbce" stroke="#23282b"/>') + (weg(j, 'servo.emotor') ? disc(0, 40, 9, '#15181a') : '')
      + (weg(j, 'lenkung.gelenk') ? '' : box(186, -15, 30, 30, 5, '#69757b') + disc(201, 0, 5.500, '#c3cbce')));

  // ---------- Mit Elektromotor am Lenkgetriebe: von vorn unten gesehen ----------
  const ZY = 212;
  const zahnbild = (c, j) => {
    const g = !weg(j, 'lenkung.getriebe');
    return grund('#4d5654') + P('M-6 -8H96V84Q96 96 84 96H-6Z', A.lack(j, c, .22), 1.600) + P('M40 176Q40 166 52 166H316Q328 166 328 176V300Q328 312 316 312H52Q40 312 40 300Z', '#5f6b70') + box(70, 184, 228, 110, 10, '#4b575c')
      + (weg(j, 'lenkung.gelenk') ? '' : strich('M112 118L140 -8', 13, '#8d979b') + box(98, 78, 28, 32, 6, '#69757b') + disc(112, 92, 5.500, '#c3cbce'))
      + (g ? strich(`M-6 ${ZY + 6}L60 ${ZY}M366 ${ZY + 6}L304 ${ZY}`, 9, '#aab4b8') + (weg(j, 'lenkung.balg') ? '' : balg(46, ZY, 1) + balg(318, ZY, -1)) + strich(`M80 ${ZY}H288`, 34, '#a4adb2', .5) + P(`M86 158H138L146 204L138 ${ZY + 28}H88L78 204Z`, '#b9c2c7') + box(270, 190, 44, 112, 14, ALU) + L('M280 202V290M304 202V290', '#8d979b', 2) + [164, 244].map((x) => box(x - 9, 178, 18, 18, 3, '#8d979b') + mutter(x, 187, 5)).join('') + (weg(j, 'servo.emotor') ? disc(276, 266, 12, '#15181a') : '')
        : [[164, 187], [244, 187]].map(([x, y]) => disc(x, y, 6, '#15181a', 1)).join(''));
  };

  // ---------- Elektrische Teile, je Bauart an ihrem Platz ----------
  const emotor = (c) => (saeule(c) ? schraeg(box(-34, 38, 68, 14, 4, '#8d979b') + box(-27, 50, 54, 92, 10, DUNKEL) + wieder(4, (i) => L(`M${-16 + i * 11} 58V134`, '#59646a', 2.400)) + disc(0, 142, 7, '#59646a')) : box(180, 236, 94, 60, 12, DUNKEL) + wieder(7, (i) => L(`M${194 + i * 11} 241V291`, '#59646a', 2.400)) + box(262, 242, 14, 48, 3, '#8d979b'));
  const geraet = (c) => (saeule(c) ? schraeg(box(52, 24, 88, 64, 7, ALU) + wieder(7, (i) => L(`M${62 + i * 11} 32V72`, '#8d979b', 4)) + box(60, 76, 40, 8, 2, '#f2efe4')) : box(100, 236, 78, 62, 7, ALU) + wieder(6, (i) => L(`M${110 + i * 11.500} 244V280`, '#8d979b', 4)) + box(108, 284, 40, 8, 2, '#f2efe4'));
  const moment = (c) => (saeule(c) ? schraeg(L('M-66 -36Q-60 -62 -20 -60Q60 -56 78 24', O, 6) + L('M-66 -36Q-60 -62 -20 -60Q60 -56 78 24', '#59646a', 3.400) + box(-98, -34, 52, 68, 8, '#aab4b8') + ring(-72, 0, 17, 2, '#69757b') + rays(-72, 0, 8, () => '<path d="M0 -15v5" stroke="#69757b" stroke-width="2.4"/>') + box(-86, -48, 30, 18, 3, KUNST)) : hose('M150 136H162Q172 136 172 146V232', 5, '#59646a') + box(84, 112, 56, 46, 8, '#aab4b8') + ring(112, 135, 15, 2, '#69757b') + rays(112, 135, 8, () => '<path d="M0 -13v5" stroke="#69757b" stroke-width="2.4"/>') + box(136, 124, 22, 22, 3, KUNST));
  /** Kabel mit Stecker und Sicherung. rot = Plus von der Batterie, braun = Masse zum Blech */
  const KABEL = { epumpe: ['M248 124H300Q316 124 316 108V-8', 'M248 146H284Q300 146 300 160V166'], saeule: ['M294 296Q334 300 336 250V-8', 'M282 266Q250 150 286 48'], zahn: ['M128 312V334Q128 350 144 350H322Q338 350 338 334V-8', 'M150 312V322Q150 332 140 332H36Q22 332 22 318V100Q22 84 36 72L52 58'] };
  const SICH = { epumpe: [316, 40], saeule: [336, 92], zahn: [338, 88] }, STECK = { epumpe: [220, 116, 32, 38], zahn: [116, 296, 46, 22] };
  const stromkabel = (c, j) => {
    const a = art(c), [plus, minus] = KABEL[a], [x, y] = SICH[a], g = werte(j).volt < 11 && !neu(j, 'servo.strom') && !(j && (j.done || []).includes('c:servo.strom')), s = STECK[a];
    const stecker = s ? box(...s, 5, KUNST) + (g ? P(`M${s[0] + 4} ${s[1] + 4}q8 -5 14 0t${s[2] - 22} 1v6q-10 4 -18 0t-${s[2] - 26} -2Z`, '#6fae8c', 1) : '') : schraeg(box(136, 32, 26, 46, 5, KUNST) + (g ? P('M140 38q6 -4 10 1t8 0v8q-8 4 -18 0Z', '#6fae8c', 1) : ''));
    return hose(minus, 7, '#6b4a2c') + hose(plus, 8, '#a33026') + box(x - 13, y - 24, 26, 48, 5, KUNST) + box(x - 8, y - 14, 16, 28, 3, '#d8a13a') + schrift(x, y + 4, '80', 12, '#24312b') + stecker + tipp(plus, 24) + tipp(minus, 18);
  };
  const MASSE = { epumpe: [300, 178], saeule: BALKEN, zahn: ZAPFEN };
  const masse = (c, j) => { const [x, y] = MASSE[art(c)], w = werte(j).masse > 1 && !(j && (j.done || []).includes('c:servo.masse')); return (w ? disc(x, y, 18, ROST, 0) + disc(x - 4, y + 3, 13, '#7d3f1e', 0) : '') + disc(x, y, 11, w ? '#b08a62' : KUPFER) + mutter(x, y, 6.500) + `<circle cx="${x}" cy="${y}" r="26" fill="#000" fill-opacity="0"/>`; };

  // ---------- Baugruppe ----------
  /** Ein neues Steuergerät oder ein neuer Sensor weiß noch nicht, wo die Mitte ist: Das Anlernen von vorhin gilt nicht mehr */
  const fremd = (j, neues) => { if (neues) j.done = j.done.filter((x) => x !== 'c:servo.geraet'); };
  const bolz = (o) => (c) => (typeof o[art(c)] === 'function' ? o[art(c)](c) : o[art(c)] || []);
  SCENES.servo = {
    name: 'Lenkhilfe', wenn: hat, knopf: () => ['grp', 'Zur Lenkung', 'lenkung'],
    bg: (c, j) => (fluessig(c) ? oelbild(c, j) : saeule(c) ? saeulenbild(c, j) : zahnbild(c, j)),
    teile: [
      { id: 'stromventil', name: 'Stromregelventil der Pumpe', wenn: riemen, bleibt: 1, d: stromventil, hinweis: 'Ein kleiner Kolben mit einer Feder, gleich im Gehäuse der Pumpe. Er lässt überflüssiges Öl im Kreis laufen und hält so die Menge gleich, egal wie schnell der Motor dreht.',
        tun: { id: 'kolbenputz', label: 'Ventilkolben herausnehmen und putzen', min: 35, danach: 'Der Kolben ist blank und gleitet von selbst in seine Bohrung.' } },
      { id: 'epumpe', name: 'Elektrische Pumpe der Lenkhilfe', wenn: epumpe, d: eblock, need: ['servo.behaelter', 'servo.druck', 'servo.strom'], bolts: [[60, 176], [206, 172]], nm: 20, min: 45, preis: 290, fit: 'fin', hinweis: 'Pumpe, Motor und Elektronik in einem Stück. Sie läuft nur so schnell, wie es zum Lenken gerade nötig ist.' },
      { id: 'saug', name: 'Saugschlauch', wenn: riemen, d: saug, nass: 'servo', min: 15, preis: 19, fit: 'mm', lager: 1, hinweis: 'Dick und weich. Durch ihn saugt die Pumpe das Öl aus dem Behälter. Druck ist hier keiner, im Gegenteil.' },
      { id: 'rueck', name: 'Rücklaufschlauch mit Kühlschlange', wenn: fluessig, d: rueck, nass: 'servo', min: 25, preis: 46, fit: 'fin', hinweis: 'Durch ihn läuft das Öl zurück in den Behälter. Unterwegs kommt es durch eine Schlange aus Aluminium vor dem Kühler, denn beim Pressen wird es heiß.' },
      { id: 'rohre', name: 'Rohre am Lenkgetriebe', wenn: (c) => fluessig(c) && stange(c), d: rohre, nass: 'servo', bolts: [[218, 280], [218, 296], [296, 306], [252, 306]], nm: 24, min: 30, preis: 34, fit: 'fin', hinweis: 'Zwei dünne Rohre vom Ventil zum Zylinder. Durch das eine kommt der Druck beim Linkslenken, durch das andere beim Rechtslenken.' },
      { id: 'ringe', name: 'Dichtringe vom Drehschieber', wenn: fluessig, d: ringe, need: ['servo.druck', 'servo.rueck', 'lenkung.gelenk'], nass: 'servo', bolts: [[TX - 21, 240], [TX + 21, 240]], nm: 22, min: 60, preis: 22, fit: 'mm', lager: 1, hinweis: 'Unter dem Kopf steckt das Ventil: ein Rohr mit Schlitzen in einem zweiten Rohr. Vier Ringe aus Teflon halten die Ölwege auseinander.' },
      { id: 'druck', name: 'Druckleitung', nenn: () => 'Druckleitung der Lenkhilfe', wenn: fluessig, d: druck, nass: 'servo', bolts: bolz({ pumpe: [[291, 150], [216, 262]], epumpe: [[98, 174], [216, 262]] }), nm: 32, min: 25, preis: 84, fit: 'fin', hinweis: 'Vorn und hinten Stahl, dazwischen ein Stück dicker Schlauch, der die Stöße der Pumpe schluckt. Beim Lenken stehen hier rund hundert bar an.' },
      { id: 'behaelter', name: 'Behälter der Lenkhilfe', wenn: fluessig, d: behaelter, need: (c) => (riemen(c) ? ['servo.saug', 'servo.rueck'] : ['servo.rueck']), nass: 'servo', min: 15, preis: 38, fit: 'bau', hinweis: 'Unten drin ist ein feines Sieb eingegossen. Es fängt den Abrieb auf, bevor ihn die Pumpe schluckt, und lässt sich nicht einzeln tauschen.' },
      { id: 'emotor', name: 'Elektromotor der Lenkhilfe', wenn: motor, d: emotor, bolts: bolz({ saeule: () => [q(-29, 45), q(29, 45)], zahn: [[269, 250], [269, 282]] }), need: ['servo.strom'], nm: 20, min: 50, preis: 190, fit: 'fin', hinweis: (c) => (saeule(c) ? 'Er dreht über eine Schnecke an der Lenksäule mit.' : 'Er schiebt über einen Riemen und eine Mutter voller Kugeln an der Zahnstange mit.') },
      { id: 'geraet', name: 'Steuergerät der Lenkhilfe', wenn: motor, d: geraet, need: ['servo.strom'], bolts: bolz({ saeule: () => [q(58, 82), q(134, 30)], zahn: [[106, 242], [172, 292]] }), nm: 9, min: 25, preis: 340, fit: 'code', eingebaut: fremd, hinweis: 'Es liest, wie fest du am Lenkrad drehst, und sagt dem Motor, wie viel er helfen soll.',
        tun: { id: 'lenklern', label: 'Lenkhilfe anlernen', min: 15, tool: 'obd2', muss: 'laufen', immer: 1, danach: 'Angelernt. Das Gerät kennt die Mitte und beide Anschläge.' } },
      { id: 'moment', name: 'Drehmomentsensor', wenn: motor, d: moment, need: (c) => (saeule(c) ? ['lenkung.gelenk'] : ['lenkung.gelenk']), bolts: bolz({ saeule: () => [q(-91, 26), q(-53, 26)], zahn: [[92, 150], [132, 150]] }), nm: 9, min: 70, preis: 120, fit: 'fin', eingebaut: fremd, hinweis: 'Die Welle ist hier geteilt, und ein dünner Stab verbindet beide Hälften. Drehst du am Lenkrad, verwindet er sich ein wenig. Diese paar Grad misst der Sensor.' },
      { id: 'strom', name: 'Stromkabel der Lenkhilfe', wenn: strom, d: stromkabel, min: 20, preis: 36, fit: 'fin', hinweis: 'Dick wie ein Finger, und in der Mitte sitzt eine Sicherung mit 80 Ampere. So viel braucht die Lenkhilfe beim Einparken.', tun: { id: 'kontakt', label: 'Stecker trocknen und Kontakte putzen', min: 12, danach: 'Die Kontakte sind blank, und im Stecker ist Fett gegen Wasser.' } },
      { id: 'masse', name: 'Massepunkt der Lenkhilfe', wenn: strom, bleibt: 1, d: masse, hinweis: 'Eine Schraube im Blech. Durch sie fließt der ganze Strom der Lenkhilfe wieder zurück.', tun: { id: 'blank', label: 'Masse blank schleifen', min: 12, danach: 'Blech, Öse und Schraube glänzen, darüber liegt ein Hauch Fett.' } },
    ],
  };

  // ---------- Was an den Nachbarn dazugehört ----------
  // In Pumpe und Lenkgetriebe steht Öl. Wer sie abbaut, hat es auf dem Boden und muss danach auffüllen und entlüften.
  const nassdazu = (key, wenn) => { const t = teil(key), alt = t.nass; t.nass = (c) => (wenn(c) ? 'servo' : typeof alt === 'function' ? alt(c) : alt); };
  nassdazu('riemen.servo', riemen); nassdazu('lenkung.getriebe', fluessig);
  const lenk = SCENES.lenkung; lenk.knopf = (j) => (hat(CARS[j.car]) ? ['grp', 'Zur Lenkhilfe', 'servo'] : null);

  // ---------- Was am Auto bleibt ----------
  const vier = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, kreis = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, eck = (...l) => `M${l.map((p) => q(...p).join(' ')).join('L')}Z`, da = (k) => (c, j) => !weg(j, k), und = (...f) => (c, j) => f.every((g) => g(c, j));
  const FEST = [
    ['Motorraum', 'Die Anlage ist hier so gezeichnet, dass man jeden Schlauch bis zum Ende verfolgen kann. Im Auto liegt alles viel enger beisammen.', 'M-6 -8H366V406H-6Z', { wenn: fluessig, voll: 1 }],
    ['Pumpe der Lenkhilfe', (c) => (c.id === 't5' ? 'Hier treiben sie Zahnräder an. Ausgebaut wird sie bei den Zahnrädern.' : 'Der Motor treibt sie mit einem Riemen an. Ausgebaut wird sie beim Riementrieb.'), vier(214, 56, 92, 90), { wenn: und(riemen, da('riemen.servo')), voll: 1 }],
    ['Kreuzgelenk der Lenksäule', 'Es bringt die Drehung um die Ecke ins Lenkgetriebe. Ausgebaut wird es bei der Lenkung.', (c) => (fluessig(c) ? vier(TX - 16, 180, 32, 38) : saeule(c) ? eck([184, -18], [218, -18], [218, 18], [184, 18]) : vier(96, 74, 32, 40)), { wenn: da('lenkung.gelenk'), voll: 1 }],
    ['Lenkgetriebe', (c) => (motor(c) ? 'Die Zahnstange läuft durch eine Mutter voller Kugeln. Dreht der Motor die Mutter, schiebt sie die Stange. Ausgebaut wird es bei der Lenkung.' : stange(c) ? 'Auf der Zahnstange sitzt ein Kolben. Das Öl drückt ihn von einer Seite, und er schiebt die Stange mit. Ausgebaut wird es bei der Lenkung.' : 'Innen laufen Kugeln in einer Schnecke, und das Öl drückt auf die Mutter darum herum. Ausgebaut wird es bei der Lenkung.'), (c) => (zahn(c) ? vier(76, 158, 72, 84) + vier(78, 194, 236, 38) + vier(268, 188, 48, 116) : stange(c) ? vier(110, 306, 216, 34) + vier(TX - 32, 252, 68, 96) : vier(110, 254, 126, 104)), { wenn: und((c) => !saeule(c), da('lenkung.getriebe')), voll: 1 }],
    ['Faltenbalg', 'Er hält Wasser und Sand von der Zahnstange fern. Zu haben ist er bei der Lenkung.', (c) => (zahn(c) ? vier(40, 194, 34, 38) + vier(286, 194, 34, 38) : vier(76, 304, 36, 38) + vier(318, 304, 34, 38)), { wenn: und((c) => !saeule(c) && stange(c), da('lenkung.balg')), voll: 1 }],
    ['Lenkrad', 'Von der Seite gesehen. Ausgebaut wird es bei der Lenkung.', () => eck([-210, -98], [-166, -98], [-166, 98], [-210, 98]), { wenn: saeule }],
    ['Lenkstockschalter', 'Blinker und Wischer. Mit der Lenkhilfe haben sie nichts zu tun.', () => eck([-164, -32], [-112, -32], [-112, 72], [-164, 72]), { wenn: saeule }],
    ['Schneckengetriebe', 'Innen treibt eine Schnecke am Motor ein Zahnrad auf der Lenksäule an. Es ist mit der Säule aus einem Stück.', () => eck([-46, -42], [44, -42], [44, 42], [-46, 42]), { wenn: saeule }],
    ['Querträger vom Armaturenbrett', 'Ein Rohr aus Stahl von Tür zu Tür. Daran hängt die Lenksäule, und an einer Schraube sitzt die Masse der Lenkhilfe.', vier(-6, 18, 372, 32), { wenn: saeule, voll: 1 }],
    ['Spritzwand', 'Sie trennt den Innenraum vom Vorderwagen. Durch sie geht die Lenksäule hinaus.', 'M306 50H366V406H330Q306 300 312 180Z', { wenn: saeule, voll: 1 }],
    ['Pedal', 'Der Fußraum. Wer hier an der Lenksäule arbeitet, liegt auf dem Rücken unter dem Armaturenbrett.', 'M190 334H270V380H190Z', { wenn: saeule }],
    ['Achsträger', 'Ein Rahmen unter dem Motor. Das Lenkgetriebe ist an ihm festgeschraubt.', vier(38, 164, 292, 150), { wenn: zahn, voll: 1 }],
    ['Radhaus', 'Blech der Karosserie. An ihm sitzt die Schraube für die Masse.', (c) => (zahn(c) ? vier(-6, -8, 102, 104) : vier(262, 128, 104, 74)), { wenn: (c) => zahn(c) || epumpe(c), voll: 1 }],
  ];

  /** Zeile fürs Datenblatt im Handbuch */
  const daten = (c) => [['Lenkhilfe', c.hydropneu ? 'hängt an der Hydropneumatik' : !hat(c) ? 'keine' : fluessig(c) ? `${riemen(c) ? (c.id === 't5' ? 'Pumpe an den Zahnrädern' : 'Pumpe am Riemen') : 'elektrische Pumpe'}, ${STOFFE[window.richtig(c, 'servo')].name}` : saeule(c) ? 'Elektromotor an der Lenksäule' : 'Elektromotor am Lenkgetriebe']];
  return { daten, sorte, voll, art, hat, ist, riemen, epumpe, fluessig, strom, motor, saeule, zahn, stange, gruen, oelname, GESUND, werte, FARBE, SCHAUM, oelfarbe, FEST, WEG };
})();
