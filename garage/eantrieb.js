/* Elektroauto: Laden, Antrieb und das Innere vom Elektromotor.
     laden   der Weg vom Strom, von oben nach unten: Hausanschluss, Wallbox, Kabel, Ladedose, Netzfilter, Ladegerät
     eantr   der Antrieb im Auto: Umrichter, Phasen, Motor mit Untersetzung, Antriebswelle, Lager
     emotor  derselbe Antrieb aufgeschnitten auf der Werkbank
   EV sagt je Auto, wie es dort gebaut ist. Autos ohne Eintrag haben keinen reinen Elektroantrieb.
     kw, strom   womit es an einer Wallbox mit 32 Ampere lädt, und Ampere je Phase
     saeule      so viel nimmt es an einer großen Drehstromsäule, wenn das mehr ist
     bug         die Ladedose sitzt vorn in der Nase, sonst hinten links am Kotflügel
     filter      ein Netzfilter vor dem Ladegerät, dafür keine Trennung vom Stromnetz
     ccs         zwei dicke Kontakte für Gleichstrom unter der Dose
     kohlen      der Läufer ist ein Elektromagnet und bekommt seinen Strom über Kohlebürsten, sonst stecken Magnete darin
     pumpe       Kühlmittelpumpe neben dem Antrieb
     oelpumpe    elektrische Ölpumpe mit Filter: Das Öl kühlt auch den Motor
     liter, oel  Füllmenge und Name vom Öl der Untersetzung
     dcdc        wo der Wandler für die 12 Volt steckt: im Umrichter oder im Ladegerät
     volt        so viel Spannung hat das 12-Volt-Netz, wenn der Wandler arbeitet
     hv, kwh     Spannung und Inhalt der großen Batterie, laeufer = Widerstand vom Läufer in Ohm
     kaelte      Kältemittel in Kilogramm. Wer mit einer Wärmepumpe heizt, braucht mehr davon.
   Was davon nachgelesen ist und was aus der Erinnerung kommt, steht in der README. */
(() => {
  const { box, disc, ring, P, L, hose, rays, vf, fins, circle, grund } = Zeichne, { lauf, rund, rad, lager, tx, bank } = Getriebe, S = SCENES;
  const O = '#23282b', NACHT = '#1d2326', DUNKEL = '#2a2f32', ORANGE = '#ee7a1c', TIEF = '#d9640c', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', KUPFER = 'url(#mKup)';
  const EV = {
    zoe: { kw: 22, strom: 32, saeule: 43, bug: 1, filter: 1, kohlen: 1, pumpe: 1, liter: .75, oel: '75W-80 GL-4', dcdc: 'umr', volt: 14.2, hv: 360, kwh: 22, laeufer: 8, kaelte: 1 },
    model3: { kw: 11, strom: 16, ccs: 1, oelpumpe: 1, liter: 2.3, oel: 'KAF 1', dcdc: 'lader', volt: 13.8, hv: 352, kwh: 53, kaelte: .66 },
  };
  const W = (c) => EV[c.id] || {}, hat = (c) => !!EV[c.id], mit = (...k) => (c) => hat(c) && k.every((x) => W(c)[x]), ohne = (k) => (c) => hat(c) && !W(c)[k];
  const ist = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !ist(j, k);
  /** Alles, was am Elektroauto gerade nicht stimmt: die Felder ev der offenen Fehler zusammen */
  const krank = (j) => (j && j.fehler && window.Spiel ? Spiel.offene(j) : []).reduce((z, v) => { const f = FEHLER[v.fehler].ev; return Object.assign(z, typeof f === 'function' ? f(CARS[j.car], v) : f); }, {});

  /** Der Umrichter weiß nicht mehr, wo der Läufer steht. Erst nach dem Anlernen fährt das Auto wieder. */
  const lagelos = (j) => { j.lageAuf = true; j.done = j.done.filter((x) => x !== 'c:eantr.umr'); }, lageneu = (j, b) => { if (b) lagelos(j); };

  // ---------- Stücke ----------
  /** Hochvoltleitung: orange, damit sie jeder erkennt */
  const hochvolt = (d, w = 8) => L(d, O, w + 3) + L(d, ORANGE, w) + L(d, '#fff', 1.4, .35);
  const warndreieck = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M0 -11L12.500 10.500H-12.500Z', '#f2b632', 1.5)}<path d="M1.500 -6L-4 3H-.400L-1.800 8.500L4 -.500H.400Z" fill="${O}"/></g>`;
  const schraube = (x, y, r = 3) => disc(x, y, r, '#c5ccd0', 1.1), schrauben = (l, r) => l.map(([x, y]) => schraube(x, y, r)).join('');

  // ---------- Laden: Wand mit Hausanschluss und Wallbox, darunter das Auto ----------
  const DOSE = [126, 232];
  /* Von vorn auf die Dose im Auto geschaut. Am Stecker ist alles spiegelverkehrt. */
  const STIFTE = { cp: [-15, -20, 4.6], pp: [15, -20, 4.6], l1: [-28, 1, 7.4], pe: [0, 1, 7.4], n: [28, 1, 7.4], l2: [-15, 24, 7.4], l3: [15, 24, 7.4] };
  const farbe = (c, j) => (j && j.farbe) || c.farben[0];
  const wand = () => grund('#dde2d8') + `<rect y="126" width="360" height="16" fill="#c9cfc2"/><path d="M0 126H360" stroke="#aab3a4" stroke-width="1.500"/>` + L('M62 108V120H300V104', O, 7) + L('M62 108V120H300V104', '#b4b9b3', 4.5);
  function ladebild(c, j) {
    const w = W(c), f = farbe(c, j);
    return wand() + `<path d="M0 142H360V322H0Z" fill="${f}"/><path d="M0 143.500H360" stroke="${O}" stroke-width="2"/><path d="M0 152H360" stroke="#fff" stroke-width="5" opacity=".18"/><path d="M0 312H360" stroke="${O}" stroke-width="7" opacity=".14"/>`
      + box(66, 172, 120, w.ccs ? 144 : 118, 20, NACHT) + (ist(j, 'laden.dose') ? '' : w.ccs ? hochvolt('M110 318V340') + hochvolt('M142 318V340') : hochvolt('M126 288V318L70 326V340', 9))
      + `<path d="M0 322H360V400H0Z" fill="#39434a"/><path d="M0 322H360" stroke="${O}" stroke-width="2"/>` + (w.filter && da(j, 'laden.filter') ? hochvolt('M112 362H138', 8) : '') + hochvolt('M322 388V410', 9);
  }
  /** Zählerkasten: FI-Schalter, drei Sicherungen und unten die Schiene für die Erde */
  function haus(c, j) {
    const erde = L('M26 92V132', O, 5) + L('M26 92V132', '#3f9a4f', 3) + L('M26 94v5M26 106v5M26 118v5', '#ffe23a', 3) + L('M15 133H37M19 137.500H33M23 142H29', O, 2.4);
    return erde + box(10, 12, 104, 88, 4, '#eef0e9') + box(17, 20, 32, 42, 2, '#fbfbf7') + box(28, 30, 10, 15, 1.5, '#3a4347') + disc(33, 54, 3.2, '#f2b632', 1) + tx(33, 29, 'FI', 10, O)
      + [56, 73, 90].map((x, i) => box(x, 20, 15, 42, 2, '#fbfbf7') + box(x + 4.5, 32, 6, 13, 1.5, '#3a4347') + tx(x + 7.5, 57, `L${i + 1}`, 10, O)).join('') + box(17, 72, 90, 12, 2, '#b98b3c') + [24, 36, 48, 60, 72, 84, 96].map((x) => disc(x + 1, 78, 2.6, '#e3b04a', .8)).join('') + L('M26 84v14', '#3f9a4f', 3);
  }
  const wallbox = (c, j) => { const r = krank(j).box, ring1 = r === 'aus' ? '#7d878b' : r ? '#c23a2d' : '#3f9a4f'; return box(254, 10, 94, 96, 14, '#fbfbf7') + box(262, 18, 78, 80, 9, '#eef0e9') + disc(301, 50, 22, '#dfe4da', 1.2) + ring(301, 50, 17, 5, ring1) + tx(301, 56, `${W(c).kw}`, 17, O) + tx(301, 90, 'kW', 12, '#5b6862') + box(286, 100, 30, 14, 4, DUNKEL); };
  const uhr = (z) => disc(184, 48, 12, '#fdfcf4', 1.2) + L(z ? 'M184 48V40M184 48L190 52' : 'M184 48V40M184 48H190', O, 1.8);
  const handy = (c, j) => { const z = krank(j).plan; return box(158, 8, 52, 92, 8, NACHT) + `<rect x="162" y="16" width="44" height="74" rx="2" fill="${z ? '#fff3cf' : '#e4efe4'}"/>` + uhr(z) + tx(184, 74, z ? 'ab 2:00' : 'sofort', 13, O) + tx(184, 86, z ? 'geplant' : 'laden', 11, '#5b6862') + L('M178 95h12', '#8d979b', 2); };
  /** Die Dose im Auto, von vorn. schaden: brand, wasser */
  function dose(c, j) {
    const [x, y] = DOSE, s = krank(j).dose, stift = ([a, b, r], k) => disc(x + a, y + b, r + 2.6, '#0f1416', 1) + disc(x + a, y + b, r, k === 'l2' && s === 'brand' ? '#3a2a1c' : s === 'wasser' && /cp|pe/.test(k) ? '#5f8f6a' : '#dfe6e8', 1) + disc(x + a - r * .25, y + b - r * .25, r * .3, 'rgba(255,255,255,.7)', 0);
    return (W(c).ccs ? box(78, 270, 96, 40, 18, '#30373a') + [104, 148].map((q) => disc(q, 290, 14, '#0f1416', 1.2) + disc(q, 290, 9.5, KUPFER, 1)).join('') : '')
      + P(`M${x - 34} ${y - 38}H${x + 34}A51 51 0 1 1 ${x - 34} ${y - 38}Z`, '#30373a') + P(`M${x - 28} ${y - 32}H${x + 28}A43 43 0 1 1 ${x - 28} ${y - 32}Z`, '#20272a', 1.2)
      + (s === 'brand' ? `<ellipse cx="${x - 17}" cy="${y + 25}" rx="19" ry="15" fill="#0b0705" opacity=".85"/><ellipse cx="${x - 15}" cy="${y + 24}" rx="13" ry="10" fill="#7a4a26" opacity=".7"/>` : '') + Object.entries(STIFTE).map(([k, q]) => stift(q, k)).join('')
      + (s === 'wasser' ? `<path d="M${x - 30} ${y + 33}Q${x} ${y + 24} ${x + 30} ${y + 33}Q${x + 14} ${y + 45} ${x} ${y + 45}T${x - 30} ${y + 33}Z" fill="#8fc3d6" opacity=".75"/>` + L(`M${x - 6} ${y - 14}q-4 10 2 20`, '#8fc3d6', 2.4, .9) : '');
  }
  /** Stellmotor mit Stift. Der Stift greift in eine Nut vom Stecker, dann lässt er sich nicht mehr abziehen. */
  const sperre = (c, j) => { const k = krank(j).sperre, raus = k === 'fest' ? 0 : 6; return L(`M${190 - raus} 216H200`, O, 9) + L(`M${190 - raus} 216H200`, '#dfe6e8', 6) + (k === 'schmutz' ? `<path d="M178 208q8 -4 14 1l-2 14q-8 4 -13 0z" fill="#5b5342" opacity=".9"/>` : '') + box(194, 198, 46, 36, 6, '#3a4347') + disc(217, 216, 10, '#59656a', 1.2) + L('M217 210v12M211 216h12', '#8d979b', 1.6) + L('M232 234Q236 250 230 262', '#c23a2d', 2.6) + ring(229, 270, 7, 3, '#c23a2d'); };
  /** Ladekabel: oben steckt es in der Wallbox, unten im Auto */
  const kabel = (c, j) => hose('M301 116V214Q301 306 214 306Q150 306 136 288', 12, '#343d41') + box(287, 104, 28, 26, 7, '#30373a') + P('M92 190Q92 180 102 180H150Q160 180 160 190V250Q160 262 152 268L146 296H122L112 268Q92 262 92 250Z', '#465157') + L('M97 196V248', '#fff', 2.4, .28) + box(102, 190, 48, 40, 8, '#5d6a70') + L('M108 244H146M110 252H144', '#23282b', 2.6) + tx(126, 216, 'TYP 2', 15, '#f1f5f6') + (krank(j).nut ? L('M160 204v18', '#e9a13a', 4) : '');
  const klappe = (c, j) => { const f = farbe(c, j), z = W(c).bug; return P('M64 172L78 148H174L188 172Z', f) + L('M80 151H172', '#fff', 2, .4) + (z ? P('M126 150L139 160L126 170L113 160Z', '#c5ccd0', 1.2) : P('M160 150H173L184 169H156Z', '#c23a2d', 1.2)) + [84, 168].map((x) => box(x - 5, 168, 10, 9, 2, '#59656a')).join(''); };
  const filter = (c, j) => box(12, 334, 100, 56, 5, ALU) + tx(62, 356, 'NETZFILTER', 14, '#33403a') + vf(24, 364, 76, 18, 9) + (krank(j).filter ? `<path d="M74 366q14 -10 30 2q4 14 -10 18q-20 2 -22 -8z" fill="#0b0705" opacity=".8"/>` : '') + schrauben([[20, 341], [104, 341], [20, 383], [104, 383]]);
  const lader = (c) => (W(c).filter ? box(136, 332, 214, 60, 6, '#c9d1d3') + tx(236, 356, 'LADEGERÄT', 17, '#33403a') + vf(152, 366, 160, 18, 17) + warndreieck(332, 376, .7) : box(90, 334, 262, 58, 6, '#c9d1d3') + tx(206, 356, 'LADEGERÄT, 12-V-WANDLER', 16, '#33403a') + vf(108, 366, 196, 18, 20) + warndreieck(330, 374, .7)) + schrauben(LS(c));
  const LS = (c) => { const x = W(c).filter ? 143 : 97; return [[x, 339], [345, 339], [x, 385], [345, 385]]; };

  S.laden = {
    name: 'Laden', wenn: hat, bg: ladebild,
    teile: [
      { id: 'haus', name: 'Hausanschluss beim Kunden', bleibt: 1, d: haus, hinweis: 'FI-Schalter, Sicherungen und Erde. Hier arbeitet der Elektriker, nicht du.', tun: { id: 'erden', label: 'Elektriker: neuen Erdspieß setzen', min: 45, kosten: 90, fremd: 'Elektriker', immer: 1, danach: 'Ein neuer Spieß, zwei Meter tief. Die Erde hat jetzt 36 Ω.' } },
      { id: 'wallbox', name: 'Wallbox beim Kunden', bleibt: 1, d: wallbox, hinweis: 'Sie lädt nicht selbst. Sie prüft die Leitung, sagt dem Auto, wie viel Strom es nehmen darf, und schaltet ihn ein.', tun: { id: 'klemmen', label: 'Elektriker: Klemmen nachziehen', min: 30, kosten: 65, fremd: 'Elektriker', immer: 1, danach: 'Alle Klemmen sind mit dem richtigen Moment angezogen.' } },
      { id: 'plan', name: 'Ladeplan in der App', bleibt: 1, d: handy, hinweis: 'Viele laden nachts, weil der Strom dann billiger ist. Das Auto wartet, auch wenn es niemand mehr weiß.', tun: { id: 'sofort', label: 'Ladeplan löschen', min: 2, immer: 1, danach: 'Kein Plan mehr. Angesteckt wird sofort geladen.' } },
      { id: 'klappe', name: 'Ladeklappe', d: klappe, bolts: [[84, 172], [168, 172]], nm: 4, min: 10, preis: 74, fit: 'fin' },
      { id: 'dose', name: 'Ladedose mit Leitungssatz', d: dose, need: (c) => ['hv.stecker', 'laden.kabel', 'laden.sperre', ...(W(c).bug ? ['karov.stoss'] : [])], bolts: [[78, 204], [174, 204], [126, 284]], nm: 9, min: 80, preis: 390, fit: 'fin', tool: 'hv', hinweis: (c) => `Sieben Kontakte: drei Phasen, Neutralleiter, Schutzleiter und oben zwei kleine, über die Auto und Säule reden.${W(c).ccs ? ' Darunter sitzen die zwei dicken für Gleichstrom.' : ''}`, tun: { id: 'trocknen', label: 'Reinigen, Ablauf freimachen', min: 15, stoff: 'reiniger', immer: 1, offen: ['laden.kabel'], danach: 'Kontakte blank, das Loch unten in der Dose ist offen.' } },
      { id: 'sperre', name: 'Verriegelung vom Stecker', d: sperre, need: ['laden.kabel'], bolts: [[200, 204], [234, 204], [200, 228]], nm: 3, min: 25, preis: 135, fit: 'fin', hinweis: 'Ein kleiner Motor schiebt einen Stift in den Stecker. Erst dann fließt Strom. Die rote Schlaufe zieht ihn von Hand zurück.', tun: { id: 'gangbar', label: 'Stift reinigen und schmieren', min: 12, stoff: 'spray', danach: 'Der Stift fährt ganz heraus und ganz zurück.' } },
      { id: 'kabel', name: 'Ladekabel', d: kabel, min: 3, preis: 170, sorte: ['Typ 2, dreiphasig, 32 A', 'Typ 2, dreiphasig, 20 A', 'Typ 2, einphasig, 32 A'], wahl: () => 0, art: 'Ausführung', lager: 1, hinweis: 'Ein Widerstand im Stecker sagt dem Auto, wie viel das Kabel verträgt.' },
      { id: 'filter', name: 'Netzfilter', wenn: mit('filter'), d: filter, need: ['hv.stecker'], bolts: [[20, 341], [104, 341], [20, 383], [104, 383]], nm: 8, min: 60, preis: 980, fit: 'fin', tool: 'hv', hinweis: 'Er hält die Störungen vom Ladegerät aus dem Stromnetz heraus. Ein Bauteil darin schluckt Spannungsspitzen, bis es selbst durchbrennt.' },
      { id: 'lader', name: 'Ladegerät', nenn: (c) => (W(c).filter ? 'Ladegerät mit Verteiler' : 'Ladegerät mit 12-Volt-Wandler'), d: lader, need: (c) => ['hv.stecker', ...(W(c).filter ? ['laden.filter'] : [])], bolts: LS, nm: 8, min: 130, preis: (c) => (W(c).filter ? 1750 : 1150), fit: 'fin', tool: 'hv', nass: 'kuehl', hinweis: (c) => (W(c).filter ? 'Es macht aus Wechselstrom den Gleichstrom für die Batterie. Als Spule benutzt es die Wicklung vom Motor, darum lädt es so schnell.' : 'Drei gleiche Lader nebeneinander, für jede Phase einer. Dahinter sitzt der Wandler, der die 12-Volt-Batterie lädt. Alles steckt unter der Rückbank.') },
    ],
  };

  // ---------- Der Antrieb im Auto ----------
  /* zoe: von vorn, der Umrichter liegt oben auf dem Motor. model3: von hinten, der Umrichter sitzt neben der Untersetzung. */
  const LUPE = [286, 330];
  const drin = (j) => da(j, 'eantr.motor');
  const ORT = {
    zoe: { welle: [302, 290], ablass: [248, 316], halter: [[312, 146], [336, 196]], stecker: [294, 60] },
    model3: { welle: [228, 292], ablass: [178, 306], halter: [[160, 70], [218, 70]], stecker: [296, 100], oelpumpe: [186, 336], oelfilter: [140, 332] },
  };
  /** Ist der Antrieb draußen, zeigt eine Lupe die Stellen an seinem Gehäuse, die man sonst nicht mehr sähe */
  const LO = { welle: [0, -8], ablass: [44, 28], oelpumpe: [-46, 26], oelfilter: [-46, -26] };
  const ort = (c, j, k) => (drin(j) || k === 'halter' || k === 'stecker' ? ORT[c.id][k] : [LUPE[0] + LO[k][0], LUPE[1] + LO[k][1]]);
  const stumpf = (x, y, v) => box(v > 0 ? x : x - 16, y - 14, 16, 28, 4, '#4b5558') + P(`M${x + 16 * v} ${y - 13}l${24 * v} 7v12l${-24 * v} 7z`, NACHT) + L(`M${x + 24 * v} ${y - 9}v18M${x + 32 * v} ${y - 6}v12`, '#56636a', 1.3);
  function antriebsbild(c, j) {
    const zoe = !!W(c).kohlen, [x, y] = ORT[c.id].welle;
    let s = grund('#4d5654') + (zoe ? box(-10, 364, 380, 22, 3, '#38423f') + L('M0 368H360', '#fff', 1.4, .12) : box(-10, 40, 380, 20, 3, '#38423f') + box(-10, 360, 380, 22, 3, '#38423f') + L('M0 44H360M0 364H360', '#fff', 1.4, .12));
    s += zoe ? lauf(-10, y, drin(j) ? 214 : 60, 6) : drin(j) ? lauf(-10, y, 132, 6) + stumpf(158, y, -1) : lauf(-10, y, 40, 6); // die linke Welle
    if (zoe) s += hose('M42 322Q6 280 10 150T56 70', 11, '#262c2f') + (drin(j) ? hose('M78 322Q104 306 100 270', 11, '#262c2f') : '');
    return s + (drin(j) ? '' : `<circle cx="${LUPE[0]}" cy="${LUPE[1]}" r="66" fill="#aab4b8" stroke="${O}" stroke-width="2.500"/>` + rays(...LUPE, 8, () => '<path d="M0 -44V-60" stroke="#7c888d" stroke-width="4"/>') + tx(LUPE[0], 258, 'Untersetzung', 15, '#e3e7dc'));
  }
  const rippen = (x, y, w, h, n) => Array.from({ length: n }, (_, i) => { const q = x + (i + .5) * w / n; return L(`M${q.toFixed(1)} ${y}V${y + h}`, O, 1.4, .32) + L(`M${(q + 2.4).toFixed(1)} ${y + 2}V${y + h - 2}`, '#fff', 1.2, .3); }).join('');
  const motorbild = {
    zoe: () => P('M196 134H270Q290 134 290 154V222L302 246V300Q302 320 282 320H216Q196 320 196 302Z') + fins(208, 150, 74, 84, 6) + disc(262, 288, 27, '#b5bec2', 1.2) + disc(222, 178, 17, '#b5bec2', 1.2) + schrauben([[206, 142], [280, 146], [284, 216], [206, 312], [286, 312], [206, 232]])
      + lauf(50, 210, 148, 66, 'url(#gStahl)', 10) + rippen(66, 150, 118, 120, 9) + P('M54 150L36 166V254L54 270Z', GUSS) + tx(124, 216, 'E-MOTOR', 20, '#33403a') + box(76, 130, 96, 18, 3, '#59656a'),
    model3: () => box(116, 306, 96, 38, 10, GUSS) + lauf(26, 196, 130, 74, 'url(#gStahl)', 16) + rippen(42, 128, 100, 136, 6) + L('M44 136L140 256M44 256L140 136', O, 1.3, .22) + tx(90, 202, 'E-MOTOR', 20, '#33403a') + P('M150 112H230V270Q230 316 206 320H170Q148 316 148 270Z') + fins(158, 126, 64, 140, 9) + disc(190, 292, 24, '#b5bec2', 1.2) + schrauben([[158, 120], [222, 120], [156, 262], [224, 262], [170, 312], [212, 312]]),
  };
  const umrbild = {
    zoe: () => box(56, 20, 222, 88, 9, ALU) + fins(70, 64, 196, 34, 5) + tx(152, 50, 'UMRICHTER', 22, '#33403a') + warndreieck(250, 44) + schrauben([[64, 28], [270, 28], [64, 100], [270, 100]]),
    model3: () => box(230, 122, 112, 138, 12, ALU) + fins(242, 172, 88, 76, 8) + tx(286, 152, 'UMRICHTER', 17, '#33403a') + warndreieck(286, 212) + schrauben([[238, 130], [286, 130], [334, 130], [238, 191], [334, 191], [238, 252], [286, 252], [334, 252]]),
  };
  const phasenbild = {
    zoe: () => [96, 124, 152].map((x) => hochvolt(`M${x} 104V142`, 10) + disc(x, 142, 6, '#c5ccd0', 1.2)).join(''),
    model3: () => box(150, 92, 98, 24, 5, '#8d979b') + [168, 199, 230].map((x) => disc(x, 104, 7, ORANGE, 1.2) + disc(x, 104, 3.4, '#c5ccd0', 1)).join(''),
  };
  const PH = { zoe: [[96, 142], [124, 142], [152, 142]], model3: [[168, 104], [199, 104], [230, 104]] };
  const halterbild = {
    zoe: (c, j) => P('M286 160L312 138H344L352 214H318L288 190Z', '#59656a') + disc(328, 176, 24, GUSS) + disc(328, 176, 17, NACHT) + disc(328, 176, 7, STAHL) + (krank(j).halter ? L('M314 166l8 4l-3 7M341 188l-7 -5l4 -7', '#d9c79a', 2.4) : ''),
    model3: (c, j) => P('M172 114V84H206V114Z', '#59656a') + box(146, 56, 86, 30, 5, '#59656a') + disc(189, 71, 19, GUSS) + disc(189, 71, 13.5, NACHT) + disc(189, 71, 5.5, STAHL) + (krank(j).halter ? L('M178 64l6 3l-2 6M200 80l-6 -4l3 -6', '#d9c79a', 2.4) : ''),
  };
  /** Orangefarbener Stecker mit Bügel. Steht der Bügel schräg, ist er nicht eingerastet. */
  const stecker = (c, j) => { const [x, y] = ORT[c.id].stecker, los = krank(j).stecker; return hochvolt(`M${x + 14} ${y}Q${x + 44} ${y - 4} ${x + 46} ${y - 40}V-10`, 9) + box(x - 24, y - 15, 42, 30, 5, TIEF) + box(x - 18, y - 9, 24, 18, 3, ORANGE) + `<g transform="rotate(${los ? -34 : 0} ${x - 14} ${y})">` + L(`M${x - 14} ${y - 18}H${x + 10}M${x - 14} ${y + 18}H${x + 10}M${x + 10} ${y - 18}V${y + 18}`, O, 7) + L(`M${x - 14} ${y - 18}H${x + 10}M${x - 14} ${y + 18}H${x + 10}M${x + 10} ${y - 18}V${y + 18}`, '#e3e7dc', 4) + '</g>'; };
  /** Aus einer gerissenen Manschette fliegt Fett, aus einer trockenen Verzahnung rieselt Rost */
  const awelle = (c, j) => { const [x, y] = ORT[c.id].welle; return stumpf(x + 4, y, 1) + lauf(x + 42, y, 372 - x - 42, 6) + (x < 260 ? P(`M330 ${y - 14}l-20 8v12l20 8z`, NACHT) + box(330, y - 14, 40, 28, 4, '#4b5558') : '') + ({ spiel: `<ellipse cx="${x + 24}" cy="${y + 22}" rx="16" ry="5" fill="#2b1f0e" opacity=".5"/>`, trocken: `<path d="M344 ${y + 15}h22v5q-9 7 -22 1z" fill="#8a3f1c" opacity=".7"/>` }[krank(j).welle] || ''); };
  const adicht = (c, j) => { const [x, y] = ort(c, j, 'welle'); return drin(j) ? `<ellipse cx="${x}" cy="${y}" rx="7" ry="17" fill="${NACHT}" stroke="${O}" stroke-width="1.600"/><ellipse cx="${x + 1.5}" cy="${y}" rx="4.500" ry="11" fill="#101517" stroke="#8d979b" stroke-width="2"/>` + (krank(j).leck ? `<path d="M${x - 5} ${y + 16}q4 14 0 26q-7 2 -9 -4z" fill="#c98a1c" opacity=".8"/>` : '') : disc(x, y, 27, NACHT) + ring(x, y, 21, 2, '#8d979b') + ring(x, y, 16, 1.5, '#59646a') + disc(x, y, 12, '#101517'); };
  const sechskant = (x, y) => disc(x, y, 9.5, STAHL) + P(`M${x - 4.8} ${y - 2.8}L${x} ${y - 5.6}L${x + 4.8} ${y - 2.8}V${y + 2.8}L${x} ${y + 5.6}L${x - 4.8} ${y + 2.8}Z`, '#30373b', 1);
  const pumpe = (c, j) => disc(60, 340, 25, '#30373a') + disc(60, 340, 16, '#4b5558', 1.2) + rays(60, 340, 6, () => '<path d="M0 -4Q5 -9 2 -14" stroke="#8d979b" stroke-width="2.600" fill="none"/>') + box(82, 330, 26, 20, 4, '#3a4246') + hose('M108 340Q128 340 132 366', 4, '#1f2426') + [[42, 318], [78, 318]].map(([x, y]) => box(x - 7, y - 4, 14, 12, 3, '#8d979b')).join('');
  const oelpumpe = (c, j) => { const [x, y] = ort(c, j, 'oelpumpe'); return box(x - 2, y - 11, 30, 22, 5, '#3a4246') + disc(x, y, 18, ALU) + disc(x, y, 10, '#59656a', 1.2) + L(`M${x} ${y - 6}v12M${x - 6} ${y}h12`, '#c5ccd0', 1.8); };
  const oelfilter = (c, j) => { const [x, y] = ort(c, j, 'oelfilter'); return disc(x, y, 17, '#2f6fa8') + rays(x, y, 12, () => '<path d="M0 -15v5" stroke="#173a5a" stroke-width="2.400"/>') + disc(x, y, 6, '#173a5a', 1); };

  S.eantr = {
    name: 'Elektroantrieb', lift: 1, wenn: hat, bg: antriebsbild,
    teile: [
      { id: 'motor', name: 'Antriebseinheit', d: (c) => motorbild[c.id](), need: (c) => ['hv.stecker', 'eantr.umr', 'eantr.awelle', 'eantr.halter'], bolts: (c) => (W(c).kohlen ? [[206, 142], [280, 146], [206, 312], [286, 312]] : [[158, 120], [222, 120], [170, 312], [212, 312]]), nm: 80, min: 150, preis: (c) => (W(c).kohlen ? 2900 : 3600), fit: 'fin', tool: 'getr', nass: 'eoel', gruppen: ['emotor', 'eantr.adicht'], ohneOel: 'eoel', eingebaut: lageneu, hinweis: 'Motor, Untersetzung und Differential in einem Gehäuse. Ausgebaut kommt alles auf die Werkbank. Dort lässt es sich zerlegen.' },
      { id: 'adicht', name: 'Simmerring der Antriebswelle', d: adicht, need: ['eantr.awelle'], min: 20, preis: 14, fit: 'mm', lager: 1, toolrein: 'eintreiber', nass: 'eoel' },
      { id: 'ablasse', name: 'Ablassschraube der Untersetzung', d: (c, j) => sechskant(...ort(c, j, 'ablass')), bolts: (c, j) => [ort(c, j, 'ablass')], nm: (c) => (W(c).kohlen ? 25 : 15), min: 10, preis: 0, nass: 'eoel', hinweis: (c) => `Füllung: ${String(W(c).liter).replace('.', ',')} Liter ${W(c).oel}.` },
      { id: 'oelpumpe', name: 'Elektrische Ölpumpe', wenn: mit('oelpumpe'), d: oelpumpe, bolts: (c, j) => { const [x, y] = ort(c, j, 'oelpumpe'); return [[x + 6, y - 15], [x + 6, y + 15]]; }, nm: 5, min: 35, preis: 310, fit: 'fin', nass: 'eoel', hinweis: 'Sie drückt das Öl durch die Untersetzung und durch die hohle Motorwelle. Es schmiert und kühlt zugleich.' },
      { id: 'oelfilter', name: 'Ölfilter der Antriebseinheit', wenn: mit('oelpumpe'), d: oelfilter, bolts: (c, j) => [ort(c, j, 'oelfilter')], nm: 3, winkel: [135], min: 12, preis: 24, fit: 'fin', lager: 1, nass: 'eoel' },
      { id: 'phasen', name: 'Phasenleitungen', nenn: (c) => (W(c).kohlen ? 'Phasenleitungen' : 'Phasenschrauben mit Deckel'), d: (c) => phasenbild[c.id](), need: ['hv.stecker'], bolts: (c) => PH[c.id], nm: 11.5, min: 20, preis: 85, fit: 'fin', tool: 'hv', hinweis: 'Drei Leitungen zum Motor. Der Umrichter schickt den Strom so hindurch, dass im Motor ein Magnetfeld im Kreis läuft.' },
      { id: 'umr', name: 'Umrichter', nenn: (c) => (W(c).dcdc === 'umr' ? 'Umrichter mit 12-Volt-Wandler' : 'Umrichter'), d: (c) => umrbild[c.id](), need: ['hv.stecker', 'eantr.phasen', 'eantr.stecker'], bolts: (c) => (W(c).kohlen ? [[64, 28], [270, 28], [64, 100], [270, 100]] : [[238, 130], [334, 130], [238, 252], [334, 252]]), nm: 12.5, kreuz: 1, min: 90, preis: (c) => (W(c).kohlen ? 1950 : 1700), fit: 'fin', tool: 'hv', nass: 'kuehl', eingebaut: lageneu, tun: { id: 'anlernen', label: 'Lagegeber anlernen', min: 15, tool: 'obd2', muss: 'fahren', immer: 1, danach: 'Der Motor hat sich einmal langsam gedreht. Der Umrichter weiß jetzt, wo der Läufer steht.' } },
      { id: 'stecker', name: 'Hochvoltstecker am Umrichter', d: stecker, need: ['hv.stecker'], min: 8, preis: 0, tool: 'hv', hinweis: 'Zwei kleine Kontakte darin melden dem Steuergerät, ob er richtig sitzt. Ohne sie schaltet die Batterie nicht zu.', tun: { id: 'rasten', label: 'Nachdrücken, Bügel schließen, sichern', min: 6, danach: 'Klick, klick. Der Stecker sitzt, die Sicherung ist drin.' } },
      { id: 'halter', name: 'Gummilager vom Antrieb', d: (c, j) => halterbild[c.id](c, j), bolts: (c) => ORT[c.id].halter, nm: 80, min: 25, preis: 78, fit: 'fin' },
      { id: 'pumpe', name: 'Kühlmittelpumpe vom Antrieb', wenn: mit('pumpe'), d: pumpe, bolts: [[44, 358], [76, 358]], nm: 8, min: 35, preis: 118, fit: 'fin', nass: 'kuehl', hinweis: 'Sie schickt das Wasser durch Ladegerät, Umrichter und Motor zum Kühler. Sie läuft auch beim Laden.' },
      { id: 'awelle', name: 'Antriebswelle', d: awelle, need: (c) => [W(c).kohlen ? 'rad.rad' : 'hachse.rad'], bolts: (c) => [[356, ORT[c.id].welle[1]]], nm: (c) => (W(c).kohlen ? 280 : 300), min: 45, preis: 165, fit: 'fin', nass: 'eoel', tun: { id: 'verzahnung', label: 'Verzahnung in der Nabe reinigen und fetten', min: 35, stoff: 'reiniger', lose: 1, danach: 'Rostpulver heraus, dünn Fett auf die Zähne und auf die Fläche unter der Mutter.' } },
    ],
  };

  // ---------- Auf der Werkbank, aufgeschnitten ----------
  /* Drei Wellen übereinander: oben der Läufer, dann die Zwischenwelle, unten das Differential */
  const RY = 132, ZY = 204, DY = 292;
  const paket = (y) => `<rect x="86" y="${y}" width="102" height="28" rx="2" fill="#8d979b" stroke="${O}" stroke-width="1.500"/>` + vf(88, y + 2, 98, 24, 22) + [70, 188].map((x) => `<rect x="${x}" y="${y + 1}" width="16" height="26" rx="8" fill="url(#mKup)" stroke="${O}" stroke-width="1.400"/>` + L(`M${x + 4} ${y + 6}q8 3 0 7t0 7`, '#6b3d18', 1.3, .7)).join('');
  function schnitt(c) {
    const g = (s) => P(s, '#a9b3b7');
    return bank() + g('M46 60H216V96H340V108H226V88H58V96H46Z') + g('M46 204H58V212H200V236H216V364H340V352H228V232L216 200H46Z') + paket(64 - 4) + paket(176)
      + tx(137, 48, 'Ständer mit Wicklungen', 14, '#5b6862') + (W(c).kohlen ? '' : L('M58 92V204', O, 1.2, .3));
  }
  /** Läufer: beim gewickelten sieht man Kupfer zwischen den Polen, beim anderen die Taschen mit den Magneten */
  const laeufer = (c, j) => lauf(14, RY, 262, 8.5) + (W(c).kohlen
    ? [28, 40].map((x) => lauf(x, RY, 8, 13, 'url(#mKup)')).join('') + lauf(76, RY, 122, 36, 'url(#mGuss)', 3) + [-24, -8, 8, 24].map((d, i) => `<rect x="82" y="${RY + d - 5.5}" width="110" height="11" rx="5" fill="${i % 2 ? '#8d979b' : 'url(#mKup)'}" stroke="${O}" stroke-width="1.200"/>` + (i % 2 ? '' : vf(88, RY + d - 5, 98, 10, 16))).join('')
    : lauf(86, RY, 102, 36, 'url(#gStahl)', 2) + vf(88, RY - 35, 98, 70, 26) + [-20, 0, 20].map((d) => [100, 126, 152].map((x) => `<path d="M${x} ${RY + d - 6}l9 6l9 -6" fill="none" stroke="#3d5f7d" stroke-width="4.500" stroke-linecap="round"/>`).join('')).join(''))
    + rad(236, RY, 28, 19, 4) + (krank(j).laeufer ? `<path d="M170 ${RY - 34}q18 6 26 34t-22 34q14 -34 -4 -68z" fill="#7fc48a" opacity=".55"/>` : '');
  const rlager = (c, j) => { const r = krank(j).lager; return [54, 204].map((x, i) => lager(x, RY, 13, 24, 8.5) + (r && i === 1 ? `<path d="M${x - 1} ${RY + 12}h15v11h-15z" fill="#8a3f1c" opacity=".55"/>` : '')).join(''); };
  const zwelle = (c, j) => lauf(228, ZY, 102, 8) + rad(236, ZY, 28, 52, 7) + rad(284, ZY, 30, 21, 5) + lager(226, ZY, 9, 21, 8) + lager(320, ZY, 10, 21, 8) + (krank(j).zlager ? `<path d="M319 ${ZY + 9}h12v12h-12z" fill="#8a3f1c" opacity=".6"/>` : '');
  const ediff = () => lauf(224, DY, 116, 12, 'url(#gDunk)') + lauf(238, DY, 42, 31, 'url(#mGuss)', 6) + disc(258, DY, 9, '#59656a', 1.2) + rad(284, DY, 30, 66, 9) + lager(226, DY, 10, 27, 12) + lager(320, DY, 11, 27, 12);
  /** Wicklungen hinter der Dichtung werden nass, wenn sie undicht ist: Dann kommt das Kühlwasser in den Läufer */
  const rdicht = () => lauf(198, RY, 6, 22, NACHT, 1) + lauf(199.5, RY, 3, 13, '#8d979b', 1);
  const kohlen = (c, j) => box(20, 72, 40, 24, 4, '#6b5b49') + [32, 44].map((x) => { const l = krank(j).kohlen ? 6 : 17; return `<rect x="${x - 4}" y="${119 - l}" width="8" height="${l}" fill="#2a2f32" stroke="${O}" stroke-width="1.200"/>` + L(`M${x} 96${krank(j).kohlen ? 'l-3 3l6 3l-6 3l6 3l-3 4' : 'l-3 2l6 2l-3 2'}`, '#c5ccd0', 1.5); }).join('') + L('M40 72Q40 58 24 52', '#c23a2d', 3) + (krank(j).staub ? `<path d="M16 100q20 -10 48 0l4 44q-26 16 -54 4z" fill="#15181a" opacity=".5"/>` : '');
  const lage = (c) => { const x = W(c).kohlen ? 12 : 28; return lauf(x, RY, 13, 21, '#59656a', 2) + lauf(x + 3, RY, 7, 14, 'url(#mKup)', 1) + hose(`M${x + 6} ${RY + 21}Q${x + 4} ${RY + 46} ${x - 10} ${RY + 52}`, 4, '#1f2426'); };
  const deckel = () => P('M4 96Q4 86 14 86H62V178H14Q4 178 4 168Z') + rippen(12, 92, 44, 80, 4) + tx(33, 137, 'DECKEL', 13, '#33403a');
  const gehaeuse = () => P('M218 100H330Q346 100 346 116V342Q346 360 330 360H232Q218 360 218 344Z') + disc(256, ZY, 30, '#b5bec2', 1.2) + disc(278, DY, 44, '#b5bec2', 1.2) + disc(278, DY, 20, '#8d979b', 1.2) + disc(250, RY + 4, 19, '#b5bec2', 1.2) + fins(236, 112, 96, 40, 3) + tx(311, 236, 'GETRIEBE', 14, '#33403a') + schrauben(GS, 3.4);
  const GS = [[228, 110], [284, 108], [336, 114], [338, 196], [336, 276], [334, 350], [280, 352], [228, 346]];

  S.emotor = {
    name: 'Elektromotor auf der Werkbank', bank: 1, wenn: hat, offen: (j) => ist(j, 'eantr.motor'), bg: schnitt,
    teile: [
      { id: 'ediff', name: 'Differential mit Zahnrad', d: ediff, need: ['emotor.gehaeuse', 'emotor.zwelle'], min: 15, preis: 340, fit: 'fin' },
      { id: 'zwelle', name: 'Zwischenwelle mit Lagern', d: zwelle, need: ['emotor.gehaeuse'], min: 20, preis: 215, fit: 'fin', hinweis: 'Der Motor dreht bis zu zehnmal so schnell wie die Räder. Zwei Zahnradpaare machen daraus Kraft. Einen zweiten Gang braucht er nicht.' },
      { id: 'rdicht', name: 'Dichtring am Läufer', wenn: mit('kohlen'), d: rdicht, need: ['emotor.rotor'], min: 15, preis: 26, fit: 'mm', toolrein: 'eintreiber', hinweis: 'Dahinter steht Kühlwasser. Wird er undicht, läuft es in den Motor.' },
      { id: 'rlager', name: 'Lager vom Läufer', d: rlager, need: ['emotor.rotor'], min: 40, preis: 88, fit: 'mm', tool: 'abzieher', toolrein: 'presse', hinweis: (c) => `Sie müssen ${W(c).kohlen ? '12.000' : '18.000'} Umdrehungen in der Minute aushalten.` },
      { id: 'rotor', name: 'Läufer', d: laeufer, need: (c) => ['emotor.gehaeuse', 'emotor.zwelle', 'emotor.lage', ...(W(c).kohlen ? ['emotor.kohlen'] : [])], min: 45, preis: 980, fit: 'fin', tool: 'abzieher', hinweis: (c) => (W(c).kohlen ? 'Ein Elektromagnet. Seinen Strom bekommt er über zwei Schleifringe. Ohne Strom ist er gar kein Magnet.' : 'Darin stecken starke Magnete. Kommt er schief heraus, schnappt er am Ständer fest, mit den Fingern dazwischen.') },
      { id: 'kohlen', name: 'Schleifkohlen', wenn: mit('kohlen'), d: kohlen, need: ['emotor.deckel'], bolts: [[24, 84], [56, 84]], nm: 3, min: 20, preis: 92, fit: 'mm', tun: { id: 'staub', label: 'Kohlestaub absaugen, Ringe reinigen', min: 25, stoff: 'reiniger', danach: 'Kein Staub mehr, und die Ringe glänzen wieder.' } },
      { id: 'lage', name: 'Lagegeber', d: lage, need: ['emotor.deckel'], min: 25, preis: 245, fit: 'fin', eingebaut: lagelos, hinweis: 'Er sagt dem Umrichter in jedem Augenblick, wie der Läufer steht. Ohne ihn weiß niemand, welche Spule als Nächstes Strom braucht.' },
      { id: 'deckel', name: 'Deckel am Motor', d: deckel, need: ['eantr.motor'], bolts: [[12, 94], [56, 94], [12, 170], [56, 170]], nm: 8, min: 12, preis: 0 },
      { id: 'gehaeuse', name: 'Gehäusedeckel der Untersetzung', d: gehaeuse, need: ['eantr.motor'], bolts: GS, nm: 22, kreuz: 1, min: 35, preis: 0, nass: 'eoel' },
    ],
  };

  /** Für Fahrzeugschein und Handbuch: [[Name, Wert], …] */
  const zahl = (x) => String(x).replace('.', ','), daten = (c) => {
    const w = W(c); if (!hat(c)) return c.hv ? [['Hochvoltbatterie', `${c.hv} V`]] : [];
    return [['Hochvoltbatterie', `${w.kwh} kWh, ${w.hv} V`], ['Laden an der Wallbox', `${w.kw} kW, 3 × ${w.strom} A`], w.saeule && ['An der großen Säule', `${w.saeule} kW`], w.ccs && ['Schnellladen', 'Gleichstrom, CCS'],
      ['Läufer', w.kohlen ? `Elektromagnet, ${zahl(w.laeufer)} Ω` : 'Dauermagnete'], ['Öl der Untersetzung', `${zahl(w.liter)} l, ${w.oel.replace(/ (\S+)$/, '\u00a0$1')}`], ['Kältemittel', `${zahl(menge(c, 'klima'))} kg, ${STOFFE[richtig(c, 'klima')].name.replace('Kältemittel ', '')}`]].filter(Boolean);
  };

  window.EAntrieb = { EV, W, hat, mit, ohne, krank, hochvolt, warndreieck, daten, STIFTE, ORT, DOSE };
})();
