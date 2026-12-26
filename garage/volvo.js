/* Volvo 240 GL Kombi: was nur dieses Auto hat. Der Schnellgang steht in schnellgang.js, Prüfungen und Fehler in volvofaelle.js, die Spiele in volvospiele.js.
     motor    Hallgeber im Verteiler, Flammsieb der Motorentlüftung, Warmluftklappe am Luftfilter, Motorkabelbaum
     strom    Zündendstufe am Kotflügel, die 25-Ampere-Sicherung der Einspritzung in ihrem eigenen Halter
     kuehl    Lüfter mit Viskokupplung vorn auf der Wasserpumpe (Feld luefter: 'visko')
     sich     Einspritzrelais und das Relais vom Schnellgang, beide mit Lötstellen
   Gefragt wird nach der Bauart: hat(c) = Verteiler vorn am Block (Feld fuss in motorblock.js). */
window.Volvo = (() => {
  const { box, disc, ring, P, L, hose, rays } = Zeichne, S = SCENES, MB = Motorbau, T = MB.T, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', NACHT = '#262c2f', LOCH = '#15181a', MESSING = '#c9a24a', STECKER = '#8d979b';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k);
  const hat = (c) => !!c && !!MB.B(c).fuss, teil = (key) => { const [s, id] = key.split('.'); return S[s].teile.find((t) => t.id === id); }, vor = (s, id, ...t) => S[s].teile.splice(S[s].teile.findIndex((q) => q.id === id), 0, ...t);
  const schraube = (x, y, r = 4) => disc(z(x), z(y), r, '#c6ced1', 1) + `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r * .4)}" fill="#59646a"/>`, tipp = (x, y, b, h) => `<rect x="${z(x)}" y="${z(y)}" width="${b}" height="${h}" fill="#000" fill-opacity="0"/>`;
  const { anders, nicht } = Sonder(hat, 'Volvo');

  /* Zustand, am Fehler im Feld vo (Objekt oder Funktion (v), wenn der Zylinder v.n darin vorkommt). Was dort nicht steht, ist gesund.
       nadel    1 = beim Orgeln zittert die Nadel vom Drehzahlmesser, 0 = sie bleibt liegen          foehn  0 = Wärme stört ihn nicht, 'hall', 'stufe' = dort stirbt er ab
       stufe    °C an der Zündendstufe nach zwanzig Minuten
       halter   Volt, die an der 25-Ampere-Sicherung verloren gehen
       lhr      'gut', 'riss' = Lötstellen im Einspritzrelais
       fuehler  Ohm am Temperaturgeber bei 20 und bei 80 °C
       klappe   'gut', 'offen' = sie lässt auch warm noch Krümmerluft herein         luft  °C im Ansaugschlauch nach der Autobahn
       baum     'gut', 'broeselt'
       oeldeckel 'liegt', 'huepft' = der gelöste Öldeckel im Leerlauf
       visko    'gut', 'leer', 'fest'
       marke    'gut', 'verrutscht' = der äußere Ring der Riemenscheibe         zeit  Grad vor dem oberen Totpunkt
       luftmm   'gut', 'tot' = Luftmassenmesser
       blase    'unten' = Luft in den unteren Kammern der vorderen Sättel, 'weg' = keine */
  const GESUND = { nadel: 1, foehn: 0, stufe: 46, halter: .1, lhr: 'gut', fuehler: [2500, 330], klappe: 'gut', luft: 31, baum: 'gut', oeldeckel: 'liegt', visko: 'gut', marke: 'gut', zeit: 12, luftmm: 'gut', blase: 'weg' };
  const werte = (j) => (j && Spiel.offene ? Spiel.offene(j) : []).reduce((a, v) => { const w = (FEHLER[v.fehler] || {}).vo; return Object.assign(a, typeof w === 'function' ? w(v) : w); }, { ...GESUND });
  const heil = (j, ...k) => k.some((x) => j && (j.done.includes(x) || j.neu[x]));

  // ---------- Motor ----------
  const [VX, VY] = MB.verteilerort(CARS.v240);
  /** Hallgeber: Eine Blende mit vier Schlitzen dreht sich durch den Spalt eines Magneten */
  const hall = () => disc(VX, VY, 26, '#3c4648') + rays(VX, VY, 4, () => `<path d="M-9 -17A19 19 0 0 1 9 -17" fill="none" stroke="#c6ced1" stroke-width="5"/>`) + disc(VX, VY, 8, STAHL) + box(VX + 9, VY - 9, 17, 18, 3, LOCH) + L(`M${VX + 15} ${VY - 9}v18`, '#8d979b', 2.4) + tipp(VX - 26, VY - 26, 54, 52);
  const SIEB = [204, 292], flammsieb = (c, j) => hose(`M${SIEB[0]} ${SIEB[1] - 14}Q${SIEB[0] - 2} 256 ${SIEB[0] + 6} 240`, 8, NACHT) + box(SIEB[0] - 13, SIEB[1] - 16, 26, 30, 7, NACHT) + box(SIEB[0] - 15, SIEB[1] - 4, 30, 8, 2, STECKER) + (werte(j).oeldeckel === 'huepft' && !heil(j, 'motor.flammsieb', 'c:motor.flammsieb') ? `<ellipse cx="${SIEB[0] + 5}" cy="${SIEB[1] + 12}" rx="9" ry="4" fill="#3a2a14" opacity=".9"/>` : '');
  const warmluft = () => hose('M236 40Q216 40 206 58', 15, '#8d979b') + L('M231 32v17M224 33v17M217 37l7 15M211 44l10 11', O, 1.2, .5) + box(232, 25, 28, 32, 4, '#3a4246') + disc(246, 41, 8, MESSING, 1.3) + L('M241 46l10 -10', O, 2);
  const baum = (c, j) => { const b = werte(j).baum === 'broeselt' && !heil(j, 'motor.baum'), d = `M${VX + 40} ${VY + 22}Q${VX + 70} 398 ${VX + 130} 392T372 376`; return L(d, O, 12) + L(d, NACHT, 9) + L(d, '#59646a', 9, .5).replace('/>', ' stroke-dasharray="2 5"/>') + (b ? [[132, 391, '#c23a2d'], [139, 392, '#e08a3c'], [146, 392, '#3f7ab0'], [250, 387, '#e08a3c'], [257, 387, '#c23a2d']].map(([x, y, f]) => L(`M${x} ${y - 5}l3 9`, f, 2.6)).join('') : ''); };
  S.motor.teile.push(
    { id: 'baum', name: 'Motorkabelbaum', wenn: hat, d: baum, need: ['motor.schlauch'], min: 150, preis: 168, fit: 'fin', hinweis: 'Alle Leitungen vom Motor in einem Bündel: Einspritzventile, Geber, Zündung, Öldruck, Lichtmaschine. Bei den Volvos dieser Jahre wird die Hülle der einzelnen Adern spröde.' },
    { id: 'flammsieb', name: 'Flammsieb der Motorentlüftung', wenn: hat, d: flammsieb, need: ['motor.schlauch'], min: 15, preis: 8, fit: 'fin', lager: 1, norm: 1, hinweis: 'Ein kleines Sieb unter dem Saugrohr, zwischen dem dritten und dem vierten Rohr. Durch dieses Loch atmet der ganze Motor.', tun: { id: 'auswaschen', label: 'Sieb und Schläuche auswaschen', min: 15, stoff: 'reiniger', lose: 1, danach: 'Bläst man hinein, spürt man keinen Widerstand mehr.' } },
    { id: 'warmluft', name: 'Warmluftklappe am Luftfilter', wenn: hat, d: warmluft, need: [], bolts: [[238, 30], [254, 52]], nm: 4, min: 20, preis: 36, fit: 'fin', hinweis: 'Innen steckt eine Kapsel mit Wachs. Bei Kälte lässt die Klappe warme Luft vom Krümmer herein. Über zehn Grad soll sie nur noch frische nehmen.' });
  vor('motor', 'vlaeufer', { id: 'hall', name: 'Hallgeber im Verteiler', wenn: hat, d: (c, j) => (weg(j, 'motor.vlaeufer') ? hall() : ''), need: ['motor.vlaeufer'], min: 35, preis: 62, fit: 'fin', hinweis: 'Eine Blende mit vier Schlitzen dreht sich durch einen Magneten. Jeder Schlitz ist ein Funke. Daraus macht das Auto auch die Drehzahl, und ohne sie laufen weder Pumpe noch Einspritzung.' });

  // ---------- Neben der Batterie ----------
  const stufe = () => box(258, 40, 92, 62, 4, ALU) + L('M264 46v50M271 46v50M337 46v50M344 46v50', O, 1.2, .35) + box(278, 50, 52, 42, 4, LOCH) + T(304, 76, 'ZÜNDUNG', 10.5, '#8d979b') + hose('M304 50Q304 22 340 8', 5, NACHT) + box(293, 42, 22, 11, 2, STECKER) + schraube(268, 71, 4.6) + schraube(340, 71, 4.6);
  const halter = (c, j) => { const b = werte(j).halter > 1 && !heil(j, 'strom.halter', 'c:strom.halter'); return hose('M258 146Q236 150 226 176', 4, '#c23a2d') + hose('M336 146Q352 146 366 134', 4, '#c23a2d') + box(256, 130, 82, 32, 7, '#3a4246') + box(268, 136, 58, 20, 3, b ? '#6f7d58' : '#dfe3da') + T(297, 151, '25 A', 13, b ? '#23301c' : O); };
  S.strom.teile.push(
    { id: 'endstufe', name: 'Zündendstufe', wenn: hat, d: stufe, need: [], bolts: [[268, 71], [340, 71]], nm: 4, min: 12, preis: 84, fit: 'fin', hinweis: 'Ein Schalter ohne bewegte Teile, der viertausend Mal in der Minute die Zündspule ein- und ausschaltet. Die Wärme geht über die Aluplatte in den Kotflügel.', tun: { id: 'paste', label: 'Rückseite putzen, Wärmeleitpaste auftragen', min: 10, kosten: 4, lose: 1, danach: 'Ein dünner grauer Film liegt zwischen Endstufe und Platte. Jetzt kommt die Wärme weg.' } },
    { id: 'halter', name: 'Sicherungshalter der Einspritzung', wenn: hat, d: halter, need: ['strom.batterie'], min: 15, preis: 14, fit: 'mm', lager: 1, norm: 1, hinweis: 'Die Einspritzung hat ihre eigene Sicherung mit 25 Ampere, vorn beim Radhaus. Dorthin spritzt bei Regen das Wasser.', tun: { id: 'kontaktblank', label: 'Kontakte blank putzen und fetten', min: 12, stoff: 'reiniger', immer: 1, danach: 'Beide Klemmen glänzen wieder, und darauf liegt ein Film Fett.' } });

  // ---------- Lüfter auf der Wasserpumpe ----------
  const LX = 180, LY = 204, NABE = [[180, 184], [200, 204], [180, 224], [160, 204]];
  const lueferbild = (c, j) => { const leck = werte(j).visko === 'leer' && !heil(j, 'kuehl.luefter'); return box(62, 100, 236, 208, 16, '#2a3135') + disc(LX, LY, 95, '#171c1f') + rays(LX, LY, 9, () => '<path d="M-10 -34Q-33 -58 -23 -88Q4 -96 17 -84Q-1 -56 10 -34Z" fill="#46535a" stroke="#23282b" stroke-width="1.4"/>') + disc(LX, LY, 44, ALU) + rays(LX, LY, 22, () => '<path d="M0 -42V-29" stroke="#59646a" stroke-width="2"/>') + disc(LX, LY, 28, '#aab4b8')
    + NABE.map(([x, y]) => schraube(x, y, 4.4)).join('') + `<path d="M${LX} ${LY}q5 -5 8 1t-6 10t-13 -4t4 -17t18 4" fill="none" stroke="${MESSING}" stroke-width="3"/>` + (leck ? rays(LX, LY, 5, () => '<path d="M-3 -40l3 -34l4 33z" fill="#201a12" opacity=".75"/>') : ''); };
  { const lt = teil('kuehl.luefter'), alt = { d: lt.d, bolts: lt.bolts, nenn: lt.nenn, hinweis: lt.hinweis, nm: lt.nm, preis: lt.preis, min: lt.min }, wert = (q, c, j) => (typeof q === 'function' ? q(c, j) : q);
    Object.assign(lt, { d: (c, j) => (visko(c) ? lueferbild(c, j) : alt.d(c, j)), bolts: (c, j) => (visko(c) ? NABE : wert(alt.bolts, c, j)), nenn: (c) => (visko(c) ? 'Lüfter mit Viskokupplung' : wert(alt.nenn, c) || lt.name), nm: (c) => (visko(c) ? 9 : wert(alt.nm, c)), preis: (c) => (visko(c) ? 112 : wert(alt.preis, c)), min: (c) => (visko(c) ? 25 : wert(alt.min, c)),
      hinweis: (c) => (visko(c) ? 'Er sitzt vorn auf der Wasserpumpe, und der Motor treibt ihn an. Dazwischen steckt eine Kupplung mit zähem Silikonöl: Ist es kalt, rutscht sie. Kommt vom Kühler heiße Luft, lässt eine Feder aus zwei Metallen mehr Öl hinein, und der Lüfter dreht mit.' : wert(alt.hinweis, c) || '') }); }

  // ---------- Relais mit Lötstellen ----------
  anders('sich', 'rpumpe', { nenn: 'Einspritzrelais', min: 12, preis: 58, hinweis: 'Es versorgt die Einspritzung und beide Benzinpumpen. Einschalten darf es das Steuergerät, und das tut es nur, wenn sich der Motor dreht. Innen sitzt eine Platine.' });
  { const t = teil('sich.rpumpe').tun, alt = t.wenn; t.wenn = (c, j) => hat(c) || alt(c, j); }
  Object.assign(teil('sich.odrelais'), { preis: 46, min: 8, hinweis: 'Ein Druck auf die Taste, und es zieht an. Danach hält es sich selbst, bis der vierte Gang heraus ist. Es ist kleiner als ein Würfel und hat innen eine Platine.', tun: { id: 'loeten', label: 'Öffnen und alle Lötstellen nachlöten', min: 20, lose: 1, wenn: hat, danach: 'Jede Lötstelle glänzt wieder wie ein kleiner Kegel.' } });

  // Ohne Diagnosestecker liest hier niemand aus. Der Lüfter hängt am Motor, sein Einspritzrelais hat keinen Zwilling, und ein Relais der Zusatzwasserpumpe oder Sicherungen fürs Licht hat er auch nicht
  nicht(PROBEN, 'obd trimm lmmwert phase oszinw sonden lueftertest relaistausch'); nicht(FEHLER, 'ruhestrom kurzschluss pumprelais plaettchen');
  return { hat, GESUND, werte, SIEB, NABE, hall, lueferbild, heil };
})();
