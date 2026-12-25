/* Motoren ohne Riemen und ohne Kette: der Fünfzylinder-Diesel im VW T5.
   Elf schräg verzahnte Räder sitzen auf der Getriebeseite. Sie treiben Nockenwelle, Ölpumpe, Wasserpumpe und alle Nebenaggregate.
   riemen   behält seine Kennung, heißt hier aber Nebentriebe. Man schaut von der rechten Autoseite auf das glatte Motorende, an dem sonst der Riemen läuft.
            Rechts im Bild ist vorn. Dort hängen Lichtmaschine, Klimakompressor und Lenkhilfepumpe hinten am Rädergehäuse. Lichtmaschine und Kompressor
            stecken in je einer Gummikupplung mit Freilauf. Die Lichtmaschine geht erst heraus, wenn die ganze Front mit dem Kühler vorgezogen ist (Teil front).
   raeder   ist die Getriebeseite: die Räder unter ihrem Deckel, daneben die Wasserpumpe hinter einem eigenen kleinen Deckel. Links im Bild ist vorn.
   Welche Autos das betrifft, sagt pumpe: 'raeder' in motorblock.js (BAU). ist(c) fragt danach, nie nach der Kennung vom Auto.
   Fehler haben das Feld rd: { gummi: 'lima' oder 'klima' = zerfetzte Gummikupplung, leck: 1 = die Wasserpumpe drückt Wasser ins Öl } */
window.Raeder = (() => {
  const { box, disc, ring, P, L, hose, rays, grund } = Zeichne;
  const O = '#23282b', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#2b3134', LOCH = '#15181a', GUMMI = '#262b2e', KUPFER = '#c98a3c', TIEF = '#39434a';
  const S = window.SCENES, ist = (c) => Motorbau.B(c).pumpe === 'raeder', weg = (j, k) => !!j && j.raus.includes(k), z = (v) => +v.toFixed(1);
  const zug = (p) => `M${p.map((q) => `${z(q[0])} ${z(q[1])}`).join('L')}Z`, punkt = (x, y, w, r) => [z(x + Math.cos(w / 57.3) * r), z(y + Math.sin(w / 57.3) * r)];
  const werte = (j) => Object.assign({}, ...(j ? Spiel.offene(j) : []).map((v) => { const w = FEHLER[v.fehler].rd; return typeof w === 'function' ? w(CARS[j.car], v) : w || {}; }));

  // ---------- Getriebeseite: elf Räder ----------
  /* [x, y, Radius, Zähne]. Jedes Paar, das ineinandergreift, steht genau um die Summe seiner Radien auseinander. */
  const RAD = { kw: [232, 322, 22, 22], zw1: [232, 268, 32, 32], zw2: [232, 198, 38, 38], nw: [232, 116, 44, 44], zw3: [168, 284, 34, 34], zw4: [104, 284, 30, 30], lima: [78, 239, 22, 22], klima: [78, 329, 22, 22], servo: [154, 232, 20, 20], oel: [268, 343, 20, 20], wapu: [284, 252, 22, 22] };
  /* Wer wen antreibt, der Reihe nach. Die Drehrichtung kehrt sich bei jedem Rad um. */
  const PAARE = [['kw', 'zw1'], ['zw1', 'zw2'], ['zw2', 'nw'], ['zw1', 'zw3'], ['zw3', 'zw4'], ['zw4', 'lima'], ['zw4', 'klima'], ['zw3', 'servo'], ['kw', 'oel'], ['zw1', 'wapu']];
  const rad = (k, dreh = 0) => { const [x, y, r, n] = RAD[k], b = Triebe.zahnrad(x, y, r + 1.4, n, r > 26 ? 'l' : 'a'); return dreh ? `<g transform="rotate(${z(dreh)} ${x} ${y})">${b}</g>` : b; };
  const rand = (abstand) => Triebe.huelle(Object.entries(RAD).filter(([k]) => k !== 'wapu').map(([, q]) => q), abstand);
  /** n Punkte in gleichen Abständen entlang eines geschlossenen Linienzugs */
  function entlang(p, n) {
    const q = [...p, p[0]], l = p.map((a, i) => Math.hypot(q[i + 1][0] - a[0], q[i + 1][1] - a[1])), ganz = l.reduce((a, b) => a + b, 0);
    let i = 0, vorher = 0;
    return Array.from({ length: n }, (_, k) => { const t = ganz * k / n; while (vorher + l[i] < t) vorher += l[i++]; const f = l[i] ? (t - vorher) / l[i] : 0; return [0, 1].map((m) => z(q[i][m] + (q[i + 1][m] - q[i][m]) * f)); });
  }
  /** Schrauben rund um den großen Deckel, neben dem Pumpendeckel bleibt eine Lücke */
  const deckelschrauben = entlang(rand(7), 12).filter(([x, y]) => Math.hypot(x - RAD.wapu[0], y - RAD.wapu[1]) > 48);
  const um = (k, r, n, ab) => Array.from({ length: n }, (_, i) => punkt(RAD[k][0], RAD[k][1], ab + i * 360 / n, r));

  /** Der Motor von der Getriebeseite: Wanne, Block, Kopf und das Gehäuse, in dem die Räder laufen */
  function getriebeseite() {
    return grund('#4d5654') + P('M320 336H98V360L116 386H300L320 360Z', '#8b969b') + [0, 1, 2, 3, 4, 5].map((i) => L(`M${124 + i * 32} 352v24`, '#59646a', 3)).join('')
      + P('M330 146H98V330L110 342H318L330 330Z', '#929ca0') + [0, 1, 2, 3].map((i) => L(`M326 ${166 + i * 18}l-22 12`, '#6b767a', 3.4)).join('') + P('M320 148V104L286 50H178L144 104V148Z', ALU) + P('M288 52V38Q288 18 268 18H196Q176 18 176 38V52Z', '#3b454a') + L('M198 26H266', '#fff', 2.2, .25)
      + P(zug(rand(15)), ALU) + P(zug(rand(6)), TIEF) + disc(RAD.wapu[0], RAD.wapu[1], 38, ALU) + disc(RAD.wapu[0], RAD.wapu[1], 28, TIEF);
  }
  /** Schwungrad vor dem Räderdeckel. Solange es dran ist, kommt man nicht an den Deckel. */
  const schwung = () => { const [x, y] = RAD.kw; return disc(x, y, 50, STAHL) + ring(x, y, 46.5, 5, '#59646a') + `<circle cx="${x}" cy="${y}" r="46.500" fill="none" stroke="${O}" stroke-width="5" stroke-dasharray="1.600 3.200"/>` + disc(x, y, 38, '#8f9a9e', 1.2) + rays(x, y, 6, () => '<circle cy="-29" r="3" fill="#3c4549"/>') + disc(x, y, 20, '#7c878b', 1.2) + rays(x, y, 8, () => `<circle cy="-14" r="3.200" fill="#dfe5e7" stroke="${O}"/>`) + disc(x, y, 6, LOCH, 1); };
  function raederdeckel() {
    const p = rand(11), [x, y] = RAD.kw;
    return P(zug(p), ALU) + L(zug(rand(3)), '#5d686c', 1.4, .6) + L(`M${RAD.nw[0]} 92V250M${RAD.nw[0]} 176L98 268M210 280H70`, '#7c878b', 5, .7) + ['nw', 'zw2', 'zw3', 'zw4'].map((k) => ring(RAD[k][0], RAD[k][1], RAD[k][2] * .56, 2, 'rgba(0,0,0,.16)')).join('')
      + disc(x, y, 29, '#8f9a9e') + disc(x, y, 24, '#1b1f21') + disc(x, y, 19, STAHL) + rays(x, y, 8, () => '<circle cy="-13" r="2.700" fill="#3c4549"/>') + disc(x, y, 5, LOCH, 1);
  }
  const pumpe = (c, j) => { const [x, y] = RAD.wapu, nass = werte(j).leck; return um('wapu', 27, 3, -90).map(([a, b]) => disc(a, b, 8, ALU)).join('') + disc(x, y, 24, '#aab4b8') + ring(x, y, 19, 2, 'rgba(0,0,0,.25)') + disc(x, y, 10, '#59646a', 1.2) + disc(x, y, 6, STAHL) + (nass ? L(`M${x - 14} ${y + 16}q-4 12 3 20M${x + 9} ${y + 19}q3 9 -1 17`, '#c7b26a', 4, .9) : ''); };
  const pumpenrad = () => { const [x, y, r, n] = RAD.wapu; return Triebe.zahnrad(x, y, r + 1.4, n, 'a'); };
  const pumpendeckel = () => { const [x, y] = RAD.wapu; return um('wapu', 31, 4, 45).map(([a, b]) => disc(a, b, 7.5, ALU)).join('') + disc(x, y, 31, ALU) + ring(x, y, 25, 2, 'rgba(0,0,0,.22)') + rays(x, y, 4, () => '<path d="M0 -20V-9" stroke="#7c878b" stroke-width="4"/>') + disc(x, y, 8, '#8f9a9e', 1.2) + L(`M${x - 18} ${y - 18}a25 25 0 0 1 18 -7`, '#fff', 2, .5); };

  S.raeder = {
    name: 'Stirnräder & Wasserpumpe', wenn: ist, bg: getriebeseite,
    ebene: { vor: 'wapu', d: (c, j) => (weg(j, 'kupplung.schwung') ? '' : schwung()) },
    teile: [
      { id: 'raeder', name: 'Stirnräder', d: () => Object.keys(RAD).filter((k) => k !== 'wapu').map((k) => rad(k)).join(''), need: ['raeder.deckel'], bleibt: 1, preis: 0, hinweis: 'Einzeln gibt es sie nicht zu kaufen. Sie laufen im Motoröl und halten meistens so lang wie der Motor.' },
      { id: 'deckel', name: 'Deckel vom Rädergehäuse', d: raederdeckel, need: ['kupplung.schwung'], bolts: deckelschrauben, nm: 10, min: 40, preis: 0, nass: 'oel', hinweis: 'Zwischen ihm und dem Gehäuse liegt keine Dichtung, nur ein dünner Faden Dichtmasse.' },
      { id: 'wapu', name: 'Wasserpumpe', d: pumpe, need: ['raeder.wrad'], bolts: um('wapu', 27, 3, -90), nm: 20, winkel: [90], min: 30, preis: 138, fit: 'code', tool: 'abzieher', toolrein: '', nass: 'kuehl', hinweis: 'Sie steckt tief im Block. Zwei O-Ringe trennen das Kühlwasser vom Motoröl, beide werden nur mit Kühlwasser benetzt. Die drei Schrauben sind Dehnschrauben und immer neu.' },
      { id: 'wrad', name: 'Zahnrad der Wasserpumpe', d: pumpenrad, need: ['raeder.wdeckel'], bolts: [RAD.wapu.slice(0, 2)], nm: 84, min: 20, preis: 48, fit: 'code', tool: 'abzieher', toolrein: '', hinweis: 'Es sitzt auf einem Kegel und geht nur mit dem Abzieher herunter. Beim Lösen hält ein Halter die Kurbelwelle fest.' },
      { id: 'wdeckel', name: 'Deckel vor der Wasserpumpe', d: pumpendeckel, bolts: um('wapu', 31, 4, 45), nm: 20, min: 10, preis: 24, fit: 'code', lager: 1, nass: 'oel', hinweis: 'Seine Dichtung ist fest eingegossen. Darum kommt er nach jedem Öffnen neu.' },
    ],
  };

  // ---------- Von der rechten Autoseite: was vorn am Rädergehäuse hängt ----------
  const ORT = { servo: [214, 142, 28], lima: [260, 230, 50], klima: [218, 334, 40] };
  const ohren = (k, r, l) => l.map((w) => punkt(ORT[k][0], ORT[k][1], w, r)), OHR = { servo: ohren('servo', 34, [-150, -30, 90]), lima: ohren('lima', 57, [-52, 62, 168]), klima: ohren('klima', 49, [-128, 0, 128]) };
  const lasche = (k) => OHR[k].map(([a, b]) => L(`M${ORT[k][0]} ${ORT[k][1]}L${a} ${b}`, O, 19) + L(`M${ORT[k][0]} ${ORT[k][1]}L${a} ${b}`, '#a9b3b7', 16)).join('');
  /** Glattes Motorende mit Wanne, Kopf und der Rückseite vom Rädergehäuse, ohne Hintergrund */
  function motorende() {
    const auge = (k) => { const [x, y, r] = ORT[k]; return disc(x, y, r * .82, '#8f9a9e') + disc(x, y, r * .7, TIEF); };
    return P('M316 172Q316 112 258 112H164V388H258L316 330Z', ALU) + L('M302 178Q302 126 254 126H168', '#fff', 2, .35) + [[240, 184], [188, 214], [276, 300], [186, 286]].map(([x, y]) => L(`M${x + 12} ${y - 6}l-24 12`, '#7c878b', 5)).join('') + Object.keys(ORT).map(auge).join('')
      + P('M160 338H-10V360L6 384H142L160 360Z', '#8b969b') + [0, 1, 2, 3, 4].map((i) => L(`M${20 + i * 28} 350v24`, '#59646a', 3)).join('') + P('M172 146H-20V330L-8 342H160L172 330Z', '#929ca0') + [0, 1, 2, 3, 4].map((i) => L(`M-16 ${164 + i * 30}l22 13`, '#6b767a', 3.4)).join('')
      + P('M164 148V104L130 50H22L-12 104V148Z', ALU) + P('M132 52V38Q132 18 112 18H40Q20 18 20 38V52Z', '#3b454a') + L('M42 26H110', '#fff', 2.2, .25) + box(10, 172, 134, 150, 24, '#a3adb1') + L('M24 182H130', '#fff', 2, .4) + [[132, 184], [22, 184], [132, 310], [22, 310], [77, 178]].map(([x, y]) => disc(x, y, 4.6, '#dfe5e7', 1)).join('')
      + disc(77, 284, 30, '#8f9a9e') + disc(77, 284, 24, STAHL) + rays(77, 284, 3, () => '<circle cy="-15" r="4" fill="#3c4549"/>') + disc(77, 284, 7, LOCH, 1);
  }
  /** Gummikupplung mit Freilauf: außen sechs Klauen im Gummi, innen der Freilauf mit Vielzahn. kaputt = der Gummi ist zerbröselt */
  function kupplung(x, y, r, kaputt) {
    const stern = Array.from({ length: 12 }, (_, i) => punkt(x, y, i * 30, i % 2 ? r * .17 : r * .11));
    return disc(x, y, r, '#59646a') + disc(x, y, r * .9, GUMMI) + rays(x, y, 6, () => `<path d="M${-r * .13} ${-r * .86}h${r * .26}v${r * .3}h${-r * .26}z" fill="${kaputt ? '#8f9a9e' : '#aab4b8'}" stroke="${O}"/>`)
      + (kaputt ? L(`M${x - r * .7} ${y - r * .3}l${r * .3} ${r * .16}l-${r * .1} ${r * .24}M${x + r * .5} ${y + r * .5}l${r * .2} -${r * .34}M${x - r * .16} ${y + r * .72}l${r * .24} -${r * .2}`, '#0d0f10', 3.4) + [[-.62, .46], [.3, .78], [.7, -.36], [-.3, -.7], [.02, 1.02], [-.46, .98]].map(([a, b]) => P(`M${z(x + a * r)} ${z(y + b * r)}l5 -3l3 4l-4 4z`, '#15191b', 1)).join('') : ring(x, y, r * .74, 1.4, '#4a5357'))
      + disc(x, y, r * .5, STAHL) + ring(x, y, r * .4, 1.2, 'rgba(0,0,0,.35)') + disc(x, y, r * .26, '#59646a', 1.2) + P(zug(stern), LOCH, 1);
  }
  const lima = () => { const [x, y, r] = ORT.lima; return lasche('lima') + disc(x, y, r, ALU) + rays(x, y, 16, () => `<path d="M0 ${-r + 4}v9" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`) + disc(x, y, r * .7, '#2f373b') + rays(x, y, 8, () => `<path d="M0 ${-r * .58}v${r * .24}" stroke="#15191b" stroke-width="4" stroke-linecap="round"/>`) + disc(x, y, r * .2, '#434e53', 1.2) + box(x - 32, y - 38, 22, 15, 3, '#1b1f21') + L(`M${x - 28} ${y - 31}h14`, '#59646a', 3) + disc(x + 25, y - 21, 8, KUPFER) + disc(x + 25, y - 21, 4.4, STAHL); };
  const klima = () => { const [x, y, r] = ORT.klima; return hose(`M${x + 18} ${y - 22}Q${x + 44} ${y - 34} ${x + 50} ${y - 62}`, 10, '#30383c') + hose(`M${x + 4} ${y - 30}Q${x + 24} ${y - 44} ${x + 32} ${y - 66}`, 7, '#30383c') + lasche('klima') + P(`M${x - r} ${y - r * .5}Q${x - r} ${y - r} ${x - r * .5} ${y - r}H${x + r * .5}Q${x + r} ${y - r} ${x + r} ${y - r * .5}V${y + r * .5}Q${x + r} ${y + r} ${x + r * .5} ${y + r}H${x - r * .5}Q${x - r} ${y + r} ${x - r} ${y + r * .5}Z`, ALU) + rays(x, y, 7, () => `<path d="M0 ${-r * .82}v${r * .4}" stroke="#7c878b" stroke-width="5"/>`) + disc(x, y, r * .36, '#8f9a9e', 1.2) + box(x - 2, y - 34, 32, 16, 4, '#aab4b8') + disc(x + 7, y - 26, 3.2, LOCH, 1) + disc(x + 21, y - 26, 4.4, LOCH, 1) + box(x - 32, y + 17, 24, 14, 4, '#1f2528'); };
  const servo = () => { const [x, y, r] = ORT.servo; return lasche('servo') + P(`M${x - r * .7} ${y - r}h${r * 1.4}l${r * .3} ${r * .5}v${r}l${-r * .3} ${r * .5}h${-r * 1.4}l${-r * .3} ${-r * .5}v${-r}z`, GUSS) + disc(x, y, r * .6, '#6d787d', 1.2) + disc(x, y, r * .24, '#4a5357', 1) + box(x - 9, y - r - 9, 18, 13, 3, NACHT) + disc(x - r * .74, y - r * .5, 6, KUPFER, 1.2); };
  const gummi = (k) => (c, j) => { const [x, y] = ORT[k]; return kupplung(x, y, k === 'lima' ? 33 : 27, werte(j).gummi === k && !(j && j.done.includes(k === 'lima' ? 'riemen.freilauf' : 'riemen.kupp2'))); };
  /** Stütze quer vor beiden Kupplungen. Sie fängt das Drehmoment vom Motor am Vorbau ab. */
  const stuetze = () => P('M172 278L188 270L300 276V304L188 310L172 302Z', ALU) + L('M196 284L282 286M196 298L282 294', '#7c878b', 4) + disc(184, 290, 7, STAHL) + disc(302, 290, 19, '#59646a') + disc(302, 290, 13, GUMMI) + disc(302, 290, 6, STAHL);
  /** Schlossträger, Kühler und Lüfter von der Seite. In Servicestellung hängt das alles ein Stück weiter vorn. */
  const front = () => P('M286 66H372V94H322L286 84Z', '#434e53') + L('M294 74H366', '#fff', 2, .2) + box(300, 54, 22, 14, 4, STAHL) + disc(311, 61, 3.4, LOCH, 1) + box(322, 94, 12, 240, 4, NACHT) + [0, 1, 2, 3, 4, 5].map((i) => L(`M325 ${116 + i * 38}h6`, '#59646a', 5)).join('') + box(334, 90, 40, 252, 5, '#8b969b') + Array.from({ length: 19 }, (_, i) => L(`M340 ${102 + i * 12.5}h24`, '#59646a', 2.4)).join('') + hose('M340 338Q326 352 330 382', 13, '#30383c');

  const { anders, ohne, szene } = Sonder(ist, 'Stirnräder'), alt = S.riemen.wenn;
  S.riemen.wenn = (c) => ist(c) || alt(c);
  szene(S.riemen, { bg: () => grund('#4d5654') + motorende(), ordnung: (l) => ['servo', 'freilauf', 'kupp2', 'klima', 'lima', 'stuetze', 'front'].map((k) => l.find((p) => p.id === k)).filter(Boolean) });
  ohne('riemen', 'riemen', 'daempfer', 'wapu');
  anders('riemen', 'servo', { wenn: true, d: servo, need: [], bolts: OHR.servo, nm: 25, hinweis: 'Auch sie hängt an den Zahnrädern. Sie pumpt Hydrauliköl ins Lenkgetriebe, die Leitungen bleiben beim Ausbau so lange wie möglich dran.' });
  anders('riemen', 'klima', { wenn: true, d: klima, need: ['riemen.stuetze'], bolts: OHR.klima, nm: 25, hinweis: 'Einen Riemen hat er hier nicht. Er steckt in einer Gummikupplung und dreht immer mit, außen am Kompressor sitzt nur das Regelventil.' });
  anders('riemen', 'lima', { d: lima, need: ['riemen.front', 'riemen.stuetze'], bolts: OHR.lima, nm: 23, min: 45, preis: 285, tun: { wenn: (c) => !ist(c) }, hinweis: 'Sie steckt mit einem Vielzahn in der Gummikupplung. Lichtmaschine und Halter bleiben immer zusammen: Trennt man sie, stimmt die Flucht nicht mehr, und die Kupplung reißt bald wieder.' });
  anders('riemen', 'freilauf', { wenn: true, nenn: 'Gummikupplung der Lichtmaschine', d: gummi('lima'), need: ['riemen.lima'], bolts: [ORT.lima.slice(0, 2)], nm: 80, min: 20, preis: 143, tool: '', hinweis: 'Gummiring und Freilauf in einem: Der Gummi schluckt die Stöße der Zahnräder, der Freilauf lässt die Lichtmaschine auslaufen. Die Schraube in der Mitte hat ein Linksgewinde und einen Vielzahn.' });
  S.riemen.teile.push(
    { id: 'kupp2', name: 'Gummikupplung vom Klimakompressor', wenn: ist, d: gummi('klima'), need: ['riemen.klima'], bolts: [ORT.klima.slice(0, 2)], nm: 80, min: 20, preis: 143, fit: 'code', hinweis: 'Dieselbe Bauart wie an der Lichtmaschine: ein Gummiring, der Stöße schluckt, und ein Freilauf mit Linksgewinde.' },
    { id: 'stuetze', name: 'Drehmomentstütze vorn', wenn: ist, d: stuetze, bolts: [[184, 282], [184, 298], [302, 290]], nm: 60, min: 15, preis: 74, fit: 'code', hinweis: 'Sie hält den Motor beim Gasgeben am Vorbau fest und sitzt quer vor den beiden Gummikupplungen.' },
    { id: 'front', name: 'Front mit Kühler', wenn: ist, d: front, bolts: [[311, 78], [350, 78]], nm: 8, min: 40, preis: 0, worte: ['In Servicestellung ziehen', 'Front wieder festschrauben'], hinweis: 'Schlossträger, Kühler und Lüfter lassen sich in einem Stück rund zehn Zentimeter nach vorn ziehen. Kühlwasser und Klimagas bleiben dabei drin.' },
  );

  S.riemen.ort = (c) => (ist(c) ? 'Nebentriebe' : '');
  /** Der ganze Motor von seinem glatten Ende, wie ihn der Kran heraushebt (Aufbau wie stirn in motorblock.js) */
  const gesicht = () => ({ bild: `<g transform="translate(32 0)">${motorende() + servo() + klima() + lima()}</g>`, block: 'M204 146H12V330L24 342H192L204 330Z', saug: '', aus: '' });

  // ---------- Schilder für das, was festsitzt (Aufbau wie in fest.js) ----------
  const k = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, drin = (key) => (c, j) => !weg(j, key), kopf = 'Darin öffnet eine Nockenwelle zwei Ventile je Zylinder und drückt über Kipphebel auf die fünf Pumpe-Düse-Elemente. Zerlegt wird er bei Zylinderkopf.';
  const FEST = {
    riemen: [
      ['Glattes Motorende', 'An dieser Stelle läuft bei anderen Motoren der Riemen. Hier treiben Zahnräder auf der Getriebeseite alles an, darum gibt es weder Keilriemen noch Zahnriemen.', k(10, 172, 134, 150)],
      ['Ende der Kurbelwelle', 'In den drei Löchern hält ein Werkzeug die Kurbelwelle fest, wenn man auf der anderen Seite das Rad der Wasserpumpe löst. Ihr Schwingungsdämpfer steckt innen im Motor.', o(77, 284, 30)],
      ['Zylinderkopf', kopf, 'M164 148V104L132 52V38Q132 18 112 18H40Q20 18 20 38V52L-12 104V148Z'], ['Ölwanne', 'Darin stehen 7,4 Liter Öl. Ausgebaut wird sie bei Ölwanne & Filter.', k(-10, 338, 170, 46)],
      ['Motorblock', 'Aus Aluminium. Fünf Zylinder stehen hier in einer Reihe hintereinander.', 'M172 146H-20V330L-8 342H160L172 330Z'],
      ['Rädergehäuse', 'Die Rückseite vom Gehäuse, in dem die Zahnräder laufen. Alles, was sich hier dreht, steckt in einer Öffnung und wird von innen angetrieben.', 'M316 172Q316 112 258 112H172V388H258L316 330Z'],
    ],
    raeder: [
      ['Schwungrad', 'Davor hängt noch das Getriebe. Hinter dem Schwungrad liegt der Deckel, unter dem die Zahnräder laufen.', o(RAD.kw[0], RAD.kw[1], 50), { wenn: drin('kupplung.schwung'), vor: 'wapu' }],
      ['Zylinderkopf', kopf, 'M320 148V104L288 52V38Q288 18 268 18H196Q176 18 176 38V52L144 104V148Z'], ['Ölwanne', 'Darin stehen 7,4 Liter Öl. Ausgebaut wird sie bei Ölwanne & Filter.', k(98, 338, 222, 48)],
      ['Motorblock', 'Aus Aluminium. Auf dieser Seite sitzt das Getriebe.', 'M330 146H98V330L110 342H318L330 330Z'],
    ],
  };

  return { ist, werte, gesicht, FEST, RAD, PAARE, ORT, rad, rand, zug, kupplung, getriebeseite, raederdeckel, schwung, motorende, bild: { lima, klima, servo, pumpe, pumpenrad, pumpendeckel, stuetze, front } };
})();
