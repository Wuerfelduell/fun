/* Handspiele für den Škoda Fabia.
   Prüfungen: schienenschau (Kette am Ende der Gleitschiene), uschlauch (Druck im Kurbelgehäuse, warm und nach einer Frostnacht), baumwackel (am Kabelbaum wackeln, auch an anderen Autos). Sie lesen ihre Werte aus Fabia.werte(j).
   Arbeit: blankschnitt (verrottete Adern zurückschneiden, bis das Kupfer blank ist).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, grundbild, balken, fort } = Griff, { box, disc, ring, P, L, gear } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, rnd, f1, wahl, waehlt, falsch } = Griff.helfer, GRUND = '#4d5654', KUNST = '#30373a', MATT = '#c3ccc4', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)';
  const ende = (f, t) => schluss(Math.min(3, f), t), nah = (p, x, y, r) => Math.hypot(p[0] - x, p[1] - y) < r, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  // ---------- Prüfung: Kette am Ende der Gleitschiene ----------
  /** Der Schlüssel an der Kurbelwelle ruckt den Motor hin und her. Wo keine Schiene liegt, schlägt die Kette aus. */
  function schienenschau(o) {
    const kurz = Fabia.werte(o.j).kurz, X = 128, Y = 76, R = 46, OBEN = kurz ? 146 : 86, xk = (y) => X + R - (y - Y) * .13; let a = 0, seit = 0, weg = 0, richtung = 0, ruck = 0, n = 0, f = 0, zieht = false;
    const kante = (d, y) => `${f1(xk(y) + d)} ${y}`, schiene = P(`M${kante(10, OBEN)}L${kante(10, 236)}L${kante(27, 236)}L${kante(25, OBEN + 14)}Q${kante(23, OBEN - 4)} ${kante(10, OBEN)}Z`, '#c9a068') + L(`M${kante(14, OBEN + 8)}L${kante(14, 230)}`, '#8a6a3e', 1.600, .7);
    const svg = rahmen('schienenschau', { neu: 1, ...o, text: 'Zieh den Schlüssel unten links ein paar Mal schnell hin und her und schau auf die Kette, vom Rad bis dorthin, wo die Schiene anfängt.' },
      `${grundbild(GRUND)}<path d="M196 -20V240H340V-20Z" fill="#6f7b7c"/>${L('M196 -20V240', O, 2)}${schiene}<g id="kr"></g><g id="kk"></g>${tx(206, OBEN + 40, 'Schiene', 15, HELL, 'start')}<g id="kq"></g>`, wahl([['an', 'Liegt überall an'], ['frei', 'Schlägt oben aus']]));
    const mal = () => {
      const b = Math.sin(seit * 46) * ruck * (kurz ? 17 : 1.200), m = (Y + OBEN) / 2 + 8, d = `M-40 ${Y - R}H${X}A${R} ${R} 0 0 1 ${X + R} ${Y}Q${f1(xk(m) + b * 2)} ${f1(m)} ${kante(0, OBEN + 10)}L${kante(0, 240)}`;
      $('#kr').innerHTML = `<g transform="rotate(${f1(a * 1.6)} ${X} ${Y})">${gear(X, Y, R - 3, 24, 'url(#mStahl)', .2)}${[0, 72, 144, 216, 288].map((w) => `<g transform="rotate(${w} ${X} ${Y})">${disc(X, Y - 25, 7, '#3d474a', 1.200)}</g>`).join('')}</g>`;
      $('#kk').innerHTML = `${L(d, O, 17)}${L(d, '#8d979b', 13)}<path d="${d}" fill="none" stroke="#3a4346" stroke-width="13" stroke-dasharray="2.600 8.400" stroke-dashoffset="${f1(-a * 1.3)}"/>`;
      $('#kq').innerHTML = `<g transform="rotate(${f1(a * 1.8)} 40 196)">${box(34, 190, 84, 12, 5, '#c3cacc')}${disc(40, 196, 17, '#9fa9ad')}${disc(40, 196, 8, '#4a5458', 1.200)}</g>`;
    }; mal();
    finger(svg, { ab: () => { zieht = !vorbei(); weg = 0; }, zug: (p, q) => {
      if (!zieht || vorbei()) return; a = enge(a + q[0] * .28, -15, 15); const s = Math.sign(q[0]);
      if (s && s !== richtung) { if (richtung && weg > 16) { ruck = 1; n++; if (kurz) { Ton.klack(); brumm(18); } else Ton.tack(.25); } richtung = s; weg = 0; } weg += Math.abs(q[0]); mal();
    }, auf: () => { zieht = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; seit += dt; if (ruck > .02) { ruck *= Math.exp(-dt * 4.5); mal(); } return true; });
    waehlt((q) => { if (n < 4) return falsch('Ruck noch ein paar Mal hin und her, so wie ein Motor, der stehen bleibt.'); if (q !== (kurz ? 'frei' : 'an')) { f++; return falsch('Schau auf das Stück zwischen dem Rad und dem Anfang der Schiene.'); } ende(f, kurz ? 'Zwischen Schiene und Rad hängt sie frei. Dort schlägt sie jedes Mal aus.' : 'Die Schiene reicht bis zum Rad, die Kette hat keinen Platz zum Schlagen.'); });
  }

  // ---------- Prüfung: Druck im Kurbelgehäuse ----------
  /** Wasser in einem U aus durchsichtigem Schlauch. Saugt der Motor, steigt es auf seiner Seite, drückt er, spritzt es drüben hinaus. */
  function uschlauch(o) {
    const eis = Fabia.werte(o.j).eis, XL = 176, XR = 236, M = 118, ZU = `M101 128V74Q101 32 132 32H${XL - 10}Q${XL} 32 ${XL} 44`; let kalt = 0, nacht = 0, an = false, lief = 0, h = 0, gesehen = [0, 0], f = 0, tick = 0, spritzt = 0, gewarnt = false;
    const flocken = wieder(9, (i) => disc(17 + (i * 31) % 62, 20 + (i * 23) % 44, 1.800, '#fff', 0));
    const svg = rahmen('uschlauch', { neu: 1, ...o, text: 'Starte den Motor und schau, wohin das Wasser geht. Dann abstellen, Nacht im Freien, noch einmal starten. Drückt es das Wasser hoch, stell sofort ab.' },
      `${grundbild(GRUND)}<g id="uf"></g>${P('M8 226V140Q8 128 20 128H104Q116 128 116 140V226Z', ALU)}${box(24, 150, 76, 28, 5, '#8d979b')}${tx(62, 170, 'Motor', 15, NACHT)}${box(140, 26, 134, 172, 8, '#f1efe4')}${wieder(10, (i) => L(`M${XL + 12} ${48 + i * 14}H${XR - 12}`, i === 5 ? '#c23a2d' : '#b9b9a8', i === 5 ? 2 : 1.200))}<g id="uw"></g>`,
      `${reihe(taste('Motor starten'), taste('Nacht im Freien', 'un', 'hell'))}${wahl([['gut', 'Er saugt immer'], ['eis', 'Kalt drückt er']])}`);
    const U = `M${XL} 40V160A30 30 0 0 0 ${XR} 160V40`;
    const mal = () => {
      const l = M - h, r = M + h, w = `M${XL} ${f1(l)}V160A30 30 0 0 0 ${XR} 160V${f1(Math.max(40, r))}`;
      $('#uw').innerHTML = `${L(ZU, O, 14)}${L(ZU, '#c4d6da', 11)}${L(U, O, 16)}${L(U, '#dfeaec', 13)}<path d="${w}" fill="none" stroke="#3f8fb5" stroke-width="13"/>${spritzt > 0 ? wieder(6, (i) => disc(XR - 14 + i * 8, 34 - Math.sin(i * 1.7) * 12 - spritzt * 8, 3.500, '#3f8fb5', .6)) : ''}`;
    };
    const wetter = () => { const d = nacht > 0; $('#uf').innerHTML = `${box(10, 14, 76, 58, 6, d ? '#141f33' : kalt ? '#b9ccd8' : '#8fb7cc')}${d ? `${disc(66, 30, 8, '#f4efd2', 0)}${flocken}` : kalt ? flocken + L('M15 67Q36 54 81 66', '#fff', 5) : disc(66, 30, 9, '#f6d35b', 0)}${L('M48 14V72M10 43H86', '#e3e7dc', 3)}${tx(48, 90, d ? 'Es friert' : kalt ? 'Gefroren' : 'Warm', 15, HELL)}`; };
    mal(); wetter();
    const aus = () => { an = false; lief = 0; const k = $('#gk'); if (k) { k.textContent = 'Motor starten'; k.classList.add('gelb'); } };
    $('#gk').onclick = () => { if (vorbei() || nacht > 0) return; if (an) { Ton.klick(); return aus(); } an = true; lief = 0; gewarnt = false; Ton.surr(); $('#gk').textContent = 'Motor abstellen'; };
    $('#un').onclick = () => { if (vorbei() || nacht > 0) return; if (an) return sag('Zuerst den Motor abstellen.'); if (gesehen[0] < 1) return sag('Schau zuerst, was er warm macht. Sonst fehlt der Vergleich.'); nacht = 1.8; kalt = 1; Ton.klick(); wetter(); sag('Der Wagen steht draußen, und es friert.'); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (nacht > 0) { nacht -= dt; if (nacht <= 0) { wetter(); sag('In der Früh. Jetzt kalt starten.', 'gut'); } }
      if (spritzt > 0) spritzt = Math.max(0, spritzt - dt * 1.4);
      let soll = 0; if (an) { lief += dt; gesehen[kalt] += dt; tick += dt; if (tick > .11) { tick = 0; Ton.tack(.22); } soll = kalt && eis && lief > 1.1 ? -90 : 9; }
      h += (soll - h) * Math.min(1, dt * (soll < -20 ? .55 : 4)); if (an && !gewarnt && h < -16) { gewarnt = true; sag('Es drückt! Stell ihn ab, bevor alles herausspritzt.', 'rot'); }
      if (an && h < -72) { f++; spritzt = 1; h = -40; Ton.blubb(); brumm(60); aus(); sag('Zu spät, das Wasser ist hinausgespritzt. Beim Kunden war es das Öl.', 'rot'); } mal(); return true;
    });
    waehlt((q) => { if (gesehen[0] < 1) return falsch('Starte ihn zuerst, warm in der Werkstatt.'); if (gesehen[1] < 1.5) return falsch('Und nach einer Nacht in der Kälte?'); if (q !== (eis ? 'eis' : 'gut')) { f++; return falsch('Steht das Wasser auf der Seite vom Motor höher, saugt er. Steht es drüben höher, drückt er.'); } if (an) aus(); ende(f, eis ? 'Warm saugt er, gefroren drückt er. Das Eis sitzt im Entlüftungsschlauch.' : 'Er saugt, warm und kalt. Die Entlüftung ist frei.'); });
  }

  // ---------- Prüfung: am Kabelbaum wackeln ----------
  /** Vier Stellen am selben Strang. An der kranken fällt die Drehzahl zusammen, sobald man dort wackelt. */
  function baumwackel(o) {
    const krank = { 0: -1, 1: 3, steuer: 0, geber: 2 }[Fabia.werte(o.j).baum], fabia = Fabia.ist(o.c), S = [[46, 92, 'Steuergerät', 46, 124], [118, 62, 'Spritzwand', 118, 94], [178, 116, 'Motor', 134, 190], [250, 180, fabia ? 'Unter der Batterie' : 'Beim Getriebe', 222, 212]]; let hin = -1, dx = 0, richtung = 0, weg = 0, letzte = -1, u = 780, tot = 0, tick = 0, f = 0, gemerkt = false; const oft = [0, 0, 0, 0];
    const svg = rahmen('baumwackel', { neu: 1, ...o, text: 'Der Motor läuft. Fass den Kabelbaum an jeder der vier Stellen an und wackle ihn schnell hin und her. Schau dabei auf die Drehzahl.' },
      `${grundbild(GRUND)}<path d="M-40 -20H340V44Q150 26 -40 44Z" fill="#6f7b7c"/>${L('M-40 44Q150 26 340 44', O, 2)}${box(10, 58, 52, 44, 5, '#8d979b')}${wieder(4, (i) => L(`M${18 + i * 12} 64V80`, '#59646a', 2))}${P('M80 226V146Q80 132 94 132H174Q188 132 188 146V226Z', ALU)}<g id="ba"></g>${fabia ? box(206, 112, 84, 48, 5, '#262c2f') + box(206, 112, 84, 11, 5, '#3a4246') + disc(220, 111, 5, STAHL, 1.200) + disc(276, 111, 5, STAHL, 1.200) + tx(248, 146, '12 V', 15, '#d9c23c') : P('M206 160V126L222 112H290V160Z', ALU)}${box(186, 6, 104, 34, 6, '#161d20')}${tx(280, 31, '780', 22, GELB, 'end', 'id="bu"')}${tx(194, 30, 'U/min', 13, MATT, 'start')}`, reihe(taste('Hier ist es'), taste('Überall ruhig', 'br', 'hell')));
    const mal = () => {
      const Q = S.map(([x, y], i) => [x + (i === hin ? dx : 0), y - (i === hin ? 8 : 0)]), d = `M28 76Q34 92 ${f1(Q[0][0])} ${Q[0][1]}C${f1(Q[0][0] + 26)} ${Q[0][1]} ${f1(Q[1][0] - 34)} ${Q[1][1] - 6} ${f1(Q[1][0])} ${Q[1][1]}S${f1(Q[2][0] - 24)} ${Q[2][1] - 30} ${f1(Q[2][0])} ${Q[2][1]}S${f1(Q[3][0] - 22)} ${Q[3][1] - 24} ${f1(Q[3][0])} ${Q[3][1]}Q276 190 290 236`;
      $('#ba').innerHTML = `${L(d, O, 15)}${L(d, '#1f2426', 12)}<path d="${d}" fill="none" stroke="#59646a" stroke-width="12" stroke-dasharray="1.600 9" opacity=".8"/>${Q.map(([x, y], i) => `${disc(x, y, 14, i === letzte ? GELB : '#e3e7dc', 1.600)}${oft[i] >= 4 ? L(`M${x - 6} ${y}L${x - 1} ${y + 5}L${x + 7} ${y - 6}`, i === letzte ? NACHT : '#46604a', 3) : tx(x, y + 5, i + 1, 15, NACHT)}`).join('')}${S.map(([, , t, x, y], i) => tx(x, y, t, 13, i === 2 ? NACHT : HELL)).join('')}`;
    }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; hin = S.findIndex(([x, y]) => nah(p, x, y, 34)); if (hin >= 0) { letzte = hin; dx = 0; weg = 0; richtung = 0; mal(); } }, zug: (p, q) => {
      if (hin < 0 || vorbei()) return; dx = enge(dx + q[0] * .7, -17, 17); const s = Math.sign(q[0]);
      if (s && s !== richtung) { if (richtung && weg > 10) { oft[hin]++; Ton.tack(.3); if (hin === krank && oft[hin] > 1 && !tot) { tot = 1.5; Ton.klack(); brumm(50); if (!gemerkt) { gemerkt = true; sag('Er stirbt ab! Lass kurz los, dann läuft er wieder.', 'rot'); } } } richtung = s; weg = 0; } weg += Math.abs(q[0]); mal();
    }, auf: () => { if (hin < 0) return; hin = -1; dx = 0; mal(); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (tot) { if (hin !== krank) tot = Math.max(0, tot - dt); if (!tot) Ton.surr(); } u += ((tot ? 0 : 780) - u) * Math.min(1, dt * (tot ? 7 : 4)); tick += dt * u; if (tick > 90) { tick = 0; if (u > 200) Ton.tack(.16); } const e = $('#bu'); if (e) { e.textContent = u < 60 ? '0' : Math.round(u / 10 + Math.sin(tick)) * 10; at('#bu', { fill: tot ? '#ff8d7e' : GELB }); } return true; });
    $('#gk').onclick = () => { if (vorbei()) return; if (letzte < 0) return falsch('Fass zuerst eine Stelle an.'); if (letzte !== krank || oft[krank] < 2) { f++; return falsch(oft[letzte] < 4 ? 'Dort hast du noch kaum gewackelt.' : 'Dort ist er ruhig weitergelaufen.'); } ende(f, `${S[krank][2]}: Dort stirbt er ab, sobald sich der Strang bewegt.`); };
    $('#br').onclick = () => { if (vorbei()) return; if (gemerkt) { f++; return falsch('Einmal ist er abgestorben. Wo war das?'); } if (oft.some((x) => x < 4)) return falsch(`Bei Nummer ${oft.findIndex((x) => x < 4) + 1} hast du noch nicht genug gewackelt.`); ende(f, 'Er läuft ruhig, egal wo man anfasst. Am Kabelbaum liegt es nicht.'); };
  }

  // ---------- Arbeit: faule Adern zurückschneiden ----------
  /** Der Rost kriecht im Draht weiter, als man außen sieht. Am Querschnitt liest man, ob das Kupfer schon blank ist. */
  function blankschnitt(o) {
    const ADER = [['gr/ro', '#8d979b', '#c23a2d'], ['bl/ro', '#3d6fa5', '#c23a2d'], ['gn/ws', '#3f8a52', '#eef2ec']], neu = () => Math.round(rnd(84, 176)); let i = 0, grenze = neu(), bis = 262, x = 236, f = 0, zieht = false, fallt = null, warte = 0;
    const svg = rahmen('blankschnitt', { neu: 1, titel: 'Faule Stücke herausschneiden', ...o, text: 'Zieh die Zange ein kleines Stück nach links und schneide. Der Querschnitt zeigt, wie das Kupfer innen aussieht. Weiter, bis es blank ist, aber nicht mehr als nötig.' },
      `${grundbild('#59625f')}<g id="bd"></g><g id="bz"></g>${box(12, 150, 146, 62, 8, '#24312b')}<g id="bq"></g>${balken}`, reihe(taste('Schneiden')));
    const zustand = () => { const d = bis - grenze; return d <= 0 ? ['blank', '#e8a46a', '#ffd9b0'] : d < 26 ? ['stumpf', '#a9653a', '#c08050'] : d < 64 ? ['braun', '#6b4428', '#7d5636'] : ['grün', '#4f7f62', '#7fb394']; };
    const mal = () => {
      const [, farbe, streif] = ADER[i], [name, k1, k2] = zustand(), Y = 82;
      $('#bd').innerHTML = `${L(`M-40 ${Y}H${bis}`, O, 23)}<path d="M-40 ${Y}H${bis}" stroke="${farbe}" stroke-width="20" fill="none"/><path d="M-40 ${Y - 3}H${bis}" stroke="${streif}" stroke-width="4" fill="none"/><ellipse cx="${bis}" cy="${Y}" rx="4" ry="10" fill="${k1}" stroke="${O}" stroke-width="1.400"/>${fallt ? `<g transform="translate(0 ${f1(fallt.y)}) rotate(${f1(fallt.y * .3)} ${fallt.a} ${Y})" opacity="${f1(1 - fallt.y / 90)}"><path d="M${fallt.a} ${Y}H${fallt.b}" stroke="${farbe}" stroke-width="20" fill="none"/></g>` : ''}${tx(284, 40, `Ader ${i + 1} von 3: ${ADER[i][0]}`, 14, HELL, 'end')}`;
      $('#bz').innerHTML = `<g transform="translate(${f1(x)} ${Y})">${L('M0 -22V22', '#fff', 1.600, .7)}${P('M-9 -46Q-12 -26 0 -14Q12 -26 9 -46Z', '#9aa5a9')}${P('M-9 46Q-12 26 0 14Q12 26 9 46Z', '#9aa5a9')}${box(-12, 44, 24, 16, 6, '#c23a2d')}${box(-12, -60, 24, 16, 6, '#c23a2d')}</g>`;
      $('#bq').innerHTML = `${disc(46, 181, 26, farbe)}${disc(46, 181, 20, k1, 1.200)}${[[0, 0], ...Array.from({ length: 6 }, (_, n) => [Math.cos(n * 1.047) * 12.5, Math.sin(n * 1.047) * 12.5])].map(([a, b]) => disc(46 + a, 181 + b, 5.800, k2, 1)).join('')}${tx(86, 176, 'Kupfer', 13, MATT, 'start')}${tx(86, 196, name, 17, name === 'blank' ? '#8fe0a0' : '#ffd98a', 'start')}`;
    }; mal();
    finger(svg, { ab: (p) => { zieht = !vorbei() && nah(p, x, 82, 60); }, zug: (p, q) => { if (!zieht || warte) return; x = enge(x + q[0], 24, bis - 4); mal(); }, auf: () => { zieht = false; } });
    takt(svg, (dt) => { if (vorbei() && !fallt) return false; if (fallt) { fallt.y += dt * 190; if (fallt.y > 88) fallt = null; mal(); } if (warte) { warte = Math.max(0, warte - dt); if (!warte) { i++; grenze = neu(); bis = 262; x = 236; mal(); sag(`Ader ${i + 1} von 3.`); } } return true; });
    $('#gk').onclick = () => {
      if (vorbei() || warte) return; if (x > bis - 6) return sag('Zieh die Zange zuerst ein Stück nach links.'); fallt = { a: x, b: bis, y: 0 }; const zuviel = grenze - x; bis = x; x = enge(x - 14, 24, bis - 4); Ton.klack(); brumm(20); mal();
      if (zustand()[0] !== 'blank') return sag({ stumpf: 'Fast. Noch ein kleines Stück.', braun: 'Innen ist es noch braun.', 'grün': 'Grün und bröselig. Da hält kein Lot.' }[zustand()[0]]);
      if (zuviel > 34) { f++; Ton.nein(); sag('Blank war es schon viel weiter rechts. Jetzt fehlt dir Länge.', 'rot'); } else sag('Blank. Hier hält das Lot.', 'gut');
      fort((i + 1) / 3); if (i === 2) return ende(f, 'Drei Adern, alle bis auf das blanke Kupfer.'); warte = 1.1;
    };
  }

  Object.assign(Griff, { schienenschau, uschlauch, baumwackel, blankschnitt });
  const strang = (o) => `${grundbild(GRUND)}${P('M30 20H270V110Q270 120 260 120H40Q30 120 30 110Z', '#39443f')}${L('M-40 40Q90 92 150 94T340 46', O, 17)}${L('M-40 40Q90 92 150 94T340 46', '#1f2426', 14)}<path d="M-40 40Q90 92 150 94T340 46" fill="none" stroke="#59646a" stroke-width="14" stroke-dasharray="2 12" opacity=".8"/>`;
  Object.assign(GRIFFPLAN, {
    'motor.entl': { raus: ['druck', { bild: 'clip', farbe: '#2a3033', titel: 'Schlauch abziehen', text: 'An beiden Enden sitzt eine Raste. Drück sie und zieh gerade ab, der alte Kunststoff bricht gern.', fest: 'Zu fest! Der Stutzen bricht ab.', taste: 'Ziehen', gut: 'Beide Enden sind ab. Aus dem Schlauch rinnt etwas heraus.' }],
      statt: ['passen', { punkte: [[46, 376], [253, 372]], titel: 'Neuen Schlauch aufstecken', text: 'Schieb beide Enden auf ihre Stutzen, bis die Rasten klicken. Zuletzt kommt der Stecker für die Heizung dran.', gut: 'Beide Enden sind eingerastet, der Stecker sitzt.' }] },
    'strom.baum': { raus: ['folge', { bild: strang, vb: '0 0 300 128', titel: 'Kabelbaum herausnehmen', text: 'Dutzende Stecker, und jeder hat genau einen Platz. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Der Strang ist heraus, und auf den Fotos ist jeder Stecker zu sehen.', schritte: ['Alles fotografieren, Stecker beschriften', 'Großen Stecker am Steuergerät öffnen', 'Kleine Stecker an den Sensoren abziehen', 'Strang aus den Clips heben'], nein: ['', 'Und wie weißt du nachher, was wohin gehört?', 'Fang beim Steuergerät an, dort hängt alles dran.', 'Er steckt noch überall.'] }],
      statt: ['passen', { punkte: [[34, 118], [105, 126], [178, 118]], titel: 'Kabelbaum einlegen', text: 'Der neue Strang kommt in die Clips über der Mulde, nicht mehr hinein.', gut: 'Er liegt fest und trocken.' }],
      tun: [['blankschnitt', {}], ['kabel', { n: 4, titel: 'Neue Adern einsetzen', text: 'Zieh jede Ader zu ihrem Gegenstück und schrumpf den Verbinder dicht. Hier darf nie wieder Wasser hinein.', gut: 'Alle Adern verbunden und dicht verschrumpft.' }]] },
  });
})();
