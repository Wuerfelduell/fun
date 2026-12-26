/* Honda Civic 1.6 VTi: ein kleiner Motor, der bis 8000 dreht. Hier steht, was nur dieses Auto hat:
     zvert    Verteiler mit Spule, Zündmodul und Gebern unter einer Kappe. Er steckt am Ende der Nockenwelle
     kopf     das Magnetventil vom VTEC mit seinem Sieb und seinem Druckschalter, unter den Hebeln die Federstößel
     motor    der ganze Verteiler, das Schnelllaufventil und das Leerlaufventil am Saugrohr
     sich     das Hauptrelais, das Einspritzung und Benzinpumpe versorgt, und der Gummipuffer am Bremspedal
   Gefragt wird nach der Bauart: hat(c) = Ventiltrieb vtec2 in motorblock.js. Prüfungen und Fehler stehen in civicfaelle.js, die Spiele in civicspiele.js. */
window.Civic = (() => {
  const { box, disc, ring, P, L, hose, gear, grund } = Zeichne, S = SCENES, T = Motorbau.T, O = '#23282b';
  const ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', NACHT = '#262c2f', LOCH = '#15181a', MESSING = '#c9a24a', KAPPE = '#4b3730', GUMMI = '#22282b', STECKER = '#8d979b';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), weg = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !weg(j, k);
  const hat = (c) => !!c && Motorbau.B(c).vt === 'vtec2', teil = (key) => { const [s, id] = key.split('.'); return S[s].teile.find((t) => t.id === id); }, vor = (s, id, ...t) => S[s].teile.splice(S[s].teile.findIndex((q) => q.id === id), 0, ...t);
  const schraube = (x, y, r = 4) => disc(z(x), z(y), r, '#c6ced1', 1) + `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r * .4)}" fill="#59646a"/>`, tipp = (x, y, b, h) => `<rect x="${z(x)}" y="${z(y)}" width="${b}" height="${h}" fill="#000" fill-opacity="0"/>`;
  const krank = (j, fehler, ...heil) => !!j && !!Spiel.leidet(j, fehler) && !heil.some((k) => j.done.includes(k));
  const { anders, arbeit, ohne, szene, eigen, nicht, eigeneTeile } = Sonder(hat, 'Civic');
  const litze = (d, f, w = 3) => L(d, O, w + 2) + L(d, f, w);

  // ---------- Verteiler, von vorn in ihn hineingeschaut ----------
  /* Links dreht sich die Welle, rechts steht die Spule, unten liegt das Zündmodul. Ganz unten derselbe Verteiler noch einmal von der Seite, wie er im Zylinderkopf steckt. */
  const AX = 134, AY = 150, SEITE = 344;
  const umriss = (d) => `M${AX} ${54 + d}H${z(300 - d * .6)}Q${334 - d} ${54 + d} ${334 - d} ${z(88 + d * .6)}V${z(248 - d * .6)}Q${334 - d} ${282 - d} ${z(300 - d * .6)} ${282 - d}H${z(74 + d * .6)}Q${38 + d} ${282 - d} ${38 + d} ${z(246 - d * .6)}V${AY}A${96 - d} ${96 - d} 0 0 1 ${AX} ${54 + d}Z`;
  const KSCHR = [[54, 224], [316, 72], [190, 268]], turm = (i, r = 42) => [z(AX + Math.cos((i * 90 - 135) / 57.3) * r), z(AY + Math.sin((i * 90 - 135) / 57.3) * r)];
  const geber = (g) => `<g transform="rotate(${g} ${AX} ${AY})">${box(AX - 15, AY - 78, 30, 19, 3, NACHT)}${box(AX - 8, AY - 61, 16, 9, 2, '#b5763c')}${L(`M${AX - 5} ${AY - 74}h10`, '#fff', 2, .3)}</g>`;
  function vgrund(c, j) {
    const s = grund('#5b6664') + box(-10, 300, 380, 110, 0, '#4a5452') + T(212, 316, weg(j, 'motor.verteiler') ? 'Ausgebaut, auf der Werkbank' : 'Von der Seite', 12, '#c5cfca');
    const kopf = box(-10, 322, 96, 74, 4, '#8b969b') + box(56, SEITE - 13, 32, 34, 1, LOCH) + L('M4 330V390M22 330V390', '#59646a', 2, .6) + T(30, 364, 'Kopf', 12, '#30383c');
    const spaene = krank(j, 'cvlager', 'motor.verteiler');
    return s + [[46, 206], [334, 128], [232, 50]].map(([x, y]) => disc(x, y, 15, ALU) + schraube(x, y, 6)).join('') + P(umriss(0), ALU) + P(umriss(11), '#3c4648') + L(umriss(11), 'rgba(0,0,0,.35)', 3)
      + gear(AX, AY, 49, 24, STAHL, .3) + gear(AX, AY, 32, 4, '#c6ced1', .36) + [-118, 0, 62].map(geber).join('') + (spaene ? wieder(9, (i) => L(`M${z(AX - 9 + i * 2.2)} ${AY - 52}l${(i % 3) - 1} ${5 + (i * 7) % 5}`, '#dfe5e6', 1.3)) : '')
      + disc(AX, AY, 15, STAHL) + box(AX - 9, AY - 4, 18, 8, 1, '#59646a')
      + litze('M322 246Q300 262 262 258T214 252', '#e9c23c') + litze('M322 254Q300 272 262 266T214 260', '#3f7ab0') + box(316, 228, 34, 40, 4, STECKER) + box(320, 160, 30, 40, 4, STECKER) + litze('M320 178Q296 196 284 214', '#23282b')
      + kopf + verteilerseite(j, weg(j, 'motor.verteiler') ? 40 : 0);
  }
  /** Seitenansicht: dx = so weit steckt er heraus */
  function verteilerseite(j, dx) {
    const x = 90 + dx; return box(x - 34, SEITE - 10, 36, 28, 2, '#aab4b8') + box(x - 44, SEITE - 3, 12, 14, 1, STAHL) + box(x, 322, 14, 74, 3, ALU) + box(x + 14, 328, 82, 62, 6, ALU) + L(`M${x + 22} 338h66`, '#fff', 3, .35)
      + (da(j, 'zvert.kappe') ? P(`M${x + 96} 326H${x + 118}Q${x + 132} 326 ${x + 132} 338V380Q${x + 132} 392 ${x + 118} 392H${x + 96}Z`, KAPPE) + [338, 350, 366, 380].map((y) => box(x + 130, y - 4, 13, 8, 2, KAPPE)).join('') : box(x + 96, 340, 14, 36, 2, NACHT));
  }
  const finger = () => `<g transform="rotate(${-135 + 90} ${AX} ${AY})">${P(`M${AX - 17} ${AY - 17}H${AX + 24}L${AX + 40} ${AY - 9}V${AY + 9}L${AX + 24} ${AY + 17}H${AX - 17}Q${AX - 27} ${AY} ${AX - 17} ${AY - 17}Z`, LOCH)}${box(AX, AY - 4, 47, 8, 1.5, MESSING)}${disc(AX, AY, 8, MESSING)}${disc(AX, AY, 3, '#59646a', 1)}</g>` + schraube(AX - 12, AY + 12, 4.4);
  const staubdeckel = () => `<path fill-rule="evenodd" d="M${AX - 66} ${AY}a66 66 0 1 0 132 0a66 66 0 1 0 -132 0ZM${AX - 17} ${AY}a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z" fill="#30383c" stroke="${O}" stroke-width="2"/>` + ring(AX, AY, 55, 2, '#59646a') + wieder(6, (i) => `<path d="M${AX} ${AY - 24}V${AY - 50}" transform="rotate(${i * 60 + 30} ${AX} ${AY})" stroke="#4a5458" stroke-width="4" stroke-linecap="round"/>`);
  const spule = () => box(222, 78, 92, 122, 9, '#1b1f21') + L('M230 88H304', '#fff', 3, .22) + box(232, 100, 72, 46, 4, '#2b3236') + T(268, 128, 'SPULE', 13, '#c5cccf') + litze('M242 192V218Q240 236 214 240', '#e4e7e2') + litze('M294 192V216Q292 232 214 246', '#c23a2d') + [[242, 190], [294, 190]].map(([x, y]) => disc(x, y, 9, MESSING) + schraube(x, y, 5)).join('') + box(212, 122, 14, 16, 3, MESSING);
  function modul(c, j) { // sitzt auf der Aluplatte vom Verteiler, damit seine Wärme weg kann
    const heiss = krank(j, 'cvhitzetod cvpaste', 'zvert.vmodul', 'motor.verteiler');
    return box(78, 224, 138, 46, 5, '#aab4b8') + box(94, 228, 106, 38, 5, heiss ? '#2b2220' : NACHT) + (heiss ? `<ellipse cx="146" cy="248" rx="30" ry="12" fill="#5c3a26" opacity=".7"/>` : '') + T(140, 252, 'MODUL', 12, '#c5cccf') + schraube(85, 247, 5) + schraube(208, 236, 4.4) + wieder(4, (i) => box(202, 238 + i * 6.5, 14, 4, 1, MESSING));
  }
  function kappe(c, j) {
    const oelig = krank(j, 'cvoelkappe', 'zvert.kappe', 'motor.verteiler');
    return P(umriss(4), KAPPE) + L(umriss(16), '#fff', 2.4, .16) + box(222, 84, 92, 148, 12, '#5a443b') + wieder(5, (i) => L(`M234 ${104 + i * 26}H302`, 'rgba(0,0,0,.3)', 3)) + disc(AX, AY, 70, '#5a443b') + disc(AX, AY, 15, KAPPE)
      + [1, 3, 4, 2].map((n, i) => { const [x, y] = turm(i, 44), [a, b] = turm(i, 77); return disc(x, y, 19, KAPPE) + disc(x, y, 11, '#33241f') + disc(x, y, 5.5, MESSING) + T(a, b + 5, String(n), 13, '#e4d9cf'); }).join('') + (oelig ? `<path d="M${AX - 62} ${AY + 96}q20 12 60 8t58 6" fill="none" stroke="#c98a2a" stroke-width="5" opacity=".8" stroke-linecap="round"/>` : '') + KSCHR.map(([x, y]) => schraube(x, y, 6)).join('');
  }
  const dichtring = (c, j) => { const x = weg(j, 'motor.verteiler') ? 104 : 64; return [SEITE - 12, SEITE + 20].map((y) => disc(x + 8, y, 5, krank(j, 'cvring', 'zvert.ring', 'motor.verteiler') ? '#6b4a2e' : '#1b1f21')).join('') + (weg(j, 'motor.verteiler') ? L(`M${x + 8} ${SEITE - 10}V${SEITE + 18}`, '#1b1f21', 5) : '') + tipp(x - 8, SEITE - 22, 32, 54); };
  const FABRIKAT = ['von TEC', 'von Hitachi'];
  const reihe = eigeneTeile('zvert', [
    { id: 'ring', name: 'Dichtring vom Verteiler', d: dichtring, need: () => ['motor.verteiler'], min: 4, preis: 4, fit: 'code', lager: 1, norm: 1, hinweis: 'Er sitzt am Hals, der im Zylinderkopf steckt. Dahinter ist Motoröl.' },
    { id: 'vspule', name: 'Zündspule im Verteiler', d: () => spule(), need: () => ['zvert.blech'], bolts: () => [[242, 190], [294, 190]], nm: 2, min: 15, preis: 68, art: 'Hersteller', mass: FABRIKAT, hinweis: 'Zwei Kabel gehen hinein: Strom vom Zündschloss und die Leitung zum Zündmodul. Heraus kommt die Hochspannung für den Finger. Es gibt sie von zwei Herstellern, und die passen nicht zusammen. Welcher es ist, steht außen am Gehäuse.' },
    { id: 'vmodul', name: 'Zündmodul', d: modul, need: () => ['zvert.blech'], bolts: () => [[85, 247], [208, 236]], nm: 2, min: 12, preis: 112, art: 'Hersteller', mass: FABRIKAT, hinweis: 'Ein Schalter für viel Strom, ohne bewegte Teile. Er wird heiß und gibt seine Wärme über die Aluplatte ab.', tun: { id: 'paste', label: 'Sitz blank putzen, Wärmeleitpaste auftragen', min: 10, kosten: 4, lose: 1, danach: 'Ein dünner weißer Film liegt auf dem blanken Alu. So kommt die Wärme aus dem Modul heraus.' } },
    { id: 'blech', name: 'Staubdeckel unter dem Finger', d: () => staubdeckel(), need: () => ['zvert.finger'], min: 2, preis: 6, fit: 'code', lager: 1, hinweis: 'Er hält die Funken und den Abrieb vom Finger von den Gebern darunter fern.' },
    { id: 'finger', name: 'Verteilerfinger', d: () => finger(), need: () => ['zvert.kappe'], bolts: () => [[AX - 12, AY + 12]], nm: 1, min: 3, preis: 9, fit: 'code', lager: 1, hinweis: 'Er dreht sich mit halber Motordrehzahl. Eine kleine Schraube hält ihn auf der Welle, und in ihr Gewinde gehört Sicherungslack.' },
    { id: 'kappe', name: 'Verteilerkappe', d: kappe, need: () => ['motor.zkabel', 'motor.schlauch'], bolts: () => KSCHR, nm: 2, min: 6, preis: 27, fit: 'code', lager: 1, hinweis: 'Innen sitzen vier Kontakte im Kreis und in der Mitte eine Kohle mit Feder. Zwischen ihnen steht die volle Hochspannung.' },
  ]);
  szene(S.zvert, { bg: vgrund, ordnung: reihe, name: () => 'Verteiler', ort: (c) => (hat(c) ? ['Verteiler', 'Verteiler'] : '') });

  // ---------- Motor von oben: der ganze Verteiler, zwei Ventile für den Leerlauf ----------
  const [VX, VY] = Motorbau.B(CARS.civic).kappe, ohr = [[-28, -20], [-28, 20], [30, 14]].map(([a, b]) => [VX + a, VY + b]);
  const verteiler = (c, j) => box(248, VY - 24, 20, 48, 3, ALU) + ohr.map(([x, y]) => disc(x, y, 9, ALU)).join('') + disc(VX, VY, 32, ALU) + ohr.map(([x, y]) => schraube(x, y, 4)).join('') + (weg(j, 'zvert.kappe') ? disc(VX, VY, 25, '#3c4648') + (weg(j, 'zvert.finger') ? disc(VX, VY, 7, STAHL) : disc(VX, VY, 10, LOCH) + box(VX, VY - 3, 20, 6, 1, MESSING)) : disc(VX, VY, 27, KAPPE) + ring(VX, VY, 24, 1.6, '#6d5449') + wieder(4, (i) => disc(z(VX + Math.cos((i * 90 - 135) / 57.3) * 19), z(VY + Math.sin((i * 90 - 135) / 57.3) * 19), 7.5, '#33241f')));
  anders('motor', 'verteiler', { wenn: true, nenn: 'Verteiler mit Spule und Zündmodul', bleibt: 0, d: verteiler, need: ['motor.zkabel', 'motor.schlauch'], bolts: () => ohr, nm: 24, min: 25, preis: 290, fit: 'code', hinweis: 'Er steckt am Ende der Nockenwelle und dreht mit ihr. Spule, Zündmodul und drei Geber sitzen mit im Gehäuse. Verdreht man es in seinen Langlöchern, verstellt sich der Zündzeitpunkt.' });
  teil('motor.verteiler').bringt = (c) => (hat(c) ? ['zvert.vspule', 'zvert.vmodul', 'zvert.blech', 'zvert.ring'] : []);
  arbeit('motor', 'verteiler', { danach: 'Im Blitzlicht steht die rote Kerbe still am Zeiger, und die drei Schrauben sind fest.' });
  teil('motor.verteiler').tun.immer = 1; // abgeblitzt wird am laufenden Motor, da sitzen Kabel und Schlauch drauf
  ohne('motor', 'zspule');
  const ventil = (x, y, t, f) => box(x, y, 50, 22, 5, ALU) + box(x + 46, y + 3, 22, 16, 4, f) + T(x + 24, y + 15.5, t, 10, '#23282b'), WASSER = '#2a3033';
  S.motor.teile.push(
    { id: 'schnell', name: 'Schnelllaufventil', wenn: hat, d: () => hose('M52 392V410', 9, WASSER) + hose('M78 392V410', 9, WASSER) + box(38, 366, 56, 26, 6, ALU) + T(66, 383, 'WACHS', 9.5, '#23282b') + [[42, 379], [90, 379]].map(([x, y]) => schraube(x, y, 3.4)).join(''), need: ['motor.schlauch'], bolts: [[42, 379], [90, 379]], nm: 12, min: 25, preis: 88, fit: 'code',
      hinweis: 'Durch sein Gehäuse fließt Kühlwasser, und innen steckt eine Kapsel mit Wachs. Kalt ist ein Luftweg an der Drosselklappe vorbei offen. Wird das Wasser warm, dehnt sich das Wachs aus und drückt ihn zu.', tun: { id: 'reinigen', label: 'Zerlegen, Sitz reinigen, Kapsel nachstellen', min: 20, lose: 1, danach: 'Im heißen Wasser drückt die Kapsel den Kegel satt in seinen Sitz.' } },
    { id: 'llventil', name: 'Leerlaufventil', wenn: hat, d: () => ventil(132, 367, 'LUFT', '#3f7f86') + [[140, 384], [174, 384]].map(([x, y]) => schraube(x, y, 3)).join(''), need: ['motor.schlauch'], bolts: [[140, 384], [174, 384]], nm: 10, min: 15, preis: 118, fit: 'code',
      hinweis: 'Das Steuergerät öffnet und schließt es viele Male in der Sekunde und stellt damit die Leerlaufdrehzahl ein.', tun: { id: 'reinigen', label: 'Mit Reiniger ausspülen, bis es klappert', min: 12, stoff: 'reiniger', lose: 1, danach: 'Beim Schütteln klappert der Kolben wieder frei hin und her.' } });

  // ---------- Zylinderkopf: Öldruck schaltet die Nocken um ----------
  const VEN = [308, 96], ventilbild = () => box(VEN[0], VEN[1], 40, 34, 4, ALU) + box(VEN[0] + 8, VEN[1] - 34, 24, 36, 5, NACHT) + L(`M${VEN[0] + 13} ${VEN[1] - 28}v24`, '#fff', 2.4, .25) + box(VEN[0] + 12, VEN[1] - 46, 16, 13, 3, '#3f7f86') + [[314, 124], [342, 124], [342, 102]].map(([x, y]) => schraube(x, y, 3.6)).join('') + tipp(VEN[0], VEN[1] - 46, 42, 82);
  const sieb = (c, j) => { const zu = krank(j, 'cvsieb', 'kopf.vtecsieb', 'c:kopf.vtecsieb'); return `<ellipse cx="322" cy="113" rx="12" ry="14" fill="${zu ? '#3b2a1c' : '#d8dcdc'}" stroke="${GUMMI}" stroke-width="4"/>` + wieder(4, (i) => L(`M${313 + i * 6} 103v20M312 ${105 + i * 5.4}h20`, zu ? '#241a12' : '#8b969b', 1)); };
  vor('kopf', 'stoessel', { id: 'vtecfeder', name: 'Federstößel unter den mittleren Hebeln (Satz)', wenn: hat, d: (c) => federn(c), need: ['kopf.stoessel'], min: 20, preis: 96, fit: 'code', hinweis: 'Acht kleine Töpfe mit Federn. Unter 5000 Umdrehungen läuft der mittlere Hebel leer mit, und die Feder hält ihn an seinem Nocken. Ohne sie klappert er.' });
  S.kopf.teile.push(
    { id: 'vtecsieb', name: 'Sieb und Dichtung vom VTEC-Ventil', wenn: hat, d: sieb, need: ['kopf.vtecventil'], min: 3, preis: 12, fit: 'code', lager: 1, hinweis: 'Alles Öl, das die Nocken umschaltet, muss hier durch. Schlamm aus zu altem Öl bleibt in den feinen Maschen hängen.', tun: { id: 'auswaschen', label: 'Sieb auswaschen', min: 6, stoff: 'reiniger', lose: 1, danach: 'Man sieht wieder durch jede Masche.' } },
    { id: 'vtecventil', name: 'VTEC-Magnetventil', wenn: hat, d: ventilbild, need: [], bolts: [[314, 124], [342, 124], [342, 102]], nm: 12, min: 12, preis: 138, fit: 'code', hinweis: 'Unter Strom lässt es Öldruck zu den Schlepphebeln. Dort schiebt er kleine Stifte quer durch alle drei, und ab da bestimmt der scharfe Nocken.', tun: { id: 'gaengig', label: 'Kolben mit Reiniger gängig machen', min: 10, stoff: 'reiniger', lose: 1, danach: 'Der Kolben lässt sich mit dem Finger drücken und schnappt zurück.' } },
    { id: 'vtecschalter', name: 'VTEC-Öldruckschalter', wenn: hat, d: () => P('M342 108l7 -4l7 4v9l-7 4l-7 -4z', STAHL) + box(343, 90, 13, 15, 3, '#7b5a2c') + tipp(340, 88, 20, 36), need: [], bolts: [[349, 112]], nm: 22, min: 8, preis: 44, fit: 'code', hinweis: 'Er meldet dem Steuergerät, ob der Öldruck wirklich bei den Hebeln ist. Im Stand ist sein Kontakt geschlossen, mit Druck öffnet er.' });
  /** Die Federstößel sitzen zwischen den beiden Ventilen eines Paars */
  function federn(c) { const K = Motorbau.kopffeld(c); return wieder(K.n, (i) => [.2, .8].map((t) => disc(z(K.X(i)), z(K.q(t)), 6.4, STAHL) + ring(z(K.X(i)), z(K.q(t)), 3.6, 1.4, '#59646a')).join('')); }

  // ---------- Kabel, Hauptrelais, Tempofühler, oberer Lenker ----------
  S.kopf.teile.push({ id: 'vteckabel', name: 'Kabel zum VTEC-Ventil', wenn: hat, bleibt: 1, d: (c, j) => litze('M328 52V32Q328 18 342 18H368', '#4f7f4a', 4) + (krank(j, 'cvkabel', 'c:kopf.vteckabel') ? L('M331 25l5 -5', '#e08a4a', 4) : '') + box(338, 8, 9, 20, 2, STAHL) + tipp(308, 2, 56, 46), need: [],
    hinweis: 'Ein einzelner Draht bringt den Strom zum Ventil. Auf dem Weg dorthin hält ihn eine Klammer aus Blech.', tun: { id: 'flicken', label: 'Schadhaftes Stück ersetzen, mit Schutzschlauch verlegen', min: 15, stoff: 'verbinder', danach: 'Der Draht ist wieder ganz und liegt frei von jeder Kante.' } });
  anders('sich', 'rpumpe', { nenn: 'Hauptrelais', min: 10, preis: 54, hinweis: 'Es versorgt die Einspritzung und beim Einschalten zwei Sekunden lang die Benzinpumpe. Es steckt unter dem Armaturenbrett, wo es im Sommer sehr heiß wird. Innen sitzt eine kleine Platine.',
    tun: { id: 'loeten', label: 'Öffnen und alle Lötstellen nachlöten', min: 20, lose: 1, wenn: hat, danach: 'Jede Lötstelle glänzt wieder wie ein kleiner Kegel.' } });
  S.kupplung.teile.push({ id: 'tempo', name: 'Tempofühler am Getriebe', wenn: hat, sitzt: 'kupplung.getriebe', d: (c, j) => (weg(j, 'kupplung.getriebe') && !weg(j, 'kupplung.tempo') ? '' : hose('M186 208Q182 160 168 100', 4, '#1f2426') + P('M172 222a14 14 0 0 1 14 -14h22a7 7 0 0 1 0 14l-10 6a14 14 0 0 1 -26 -6Z', ALU) + disc(186, 222, 10.5, NACHT) + box(179, 202, 14, 13, 2, STECKER) + schraube(207, 215, 4)), bolts: [[207, 215]], nm: 22, min: 15, preis: 72, fit: 'code',
    hinweis: 'Ein kleines Zahnrad im Getriebe dreht ihn mit, vier Impulse je Umdrehung. Davon leben der Tacho und das Motorsteuergerät.' });
  { const { p, mutter } = Achsen, hinten = p([36, -16, 31]), vorn = p([36, 16, 31]), schrauben = [-8, 8].map((v) => p([36, v, 31])), l = S.fahrwerk.teile;
    l.splice(l.findIndex((t) => t.id === 'oben') + 1, 0, { id: 'oflansch', name: 'Flansch vom oberen Querlenker', wenn: (c, j) => hat(c) && !(j && j.raus.includes('fahrwerk.oben')), bleibt: 1, need: ['rad.rad'],
      d: (c, j) => L(`M${hinten}L${vorn}`, O, 19) + L(`M${hinten}L${vorn}`, krank(j, 'cvflansch', 'c:fahrwerk.oflansch') ? '#8f8a80' : '#8d979b', 16) + schrauben.map(([x, y]) => mutter(x, y, 6)).join(''),
      hinweis: 'Zwei Schrauben halten den oberen Querlenker innen am Blech. Er selbst dreht sich in den Gummilagern dahinter.', tun: { id: 'flansch', label: 'Neue Schrauben einsetzen, mit Drehmoment anziehen', min: 25, kosten: 6, tool: 'dreh', danach: 'Der Lenker sitzt fest am Blech. Kein Klacken mehr, auch wenn man mit dem Montiereisen daran zieht.' } }); }
  { const vorher = teil('kopf.nocken').need; anders('kopf', 'nocken', { need: (c, j) => [...vorher(c, j), 'motor.verteiler'] }); }
  arbeit('kopf', 'stoessel', { label: 'Ventilspiel einstellen', kosten: 0, danach: 'Alle sechzehn Ventile haben wieder ihr Maß: Einlass 0,17 und Auslass 0,19 mm.' });

  /* Gaszug und Anschlagschraube sitzen an der Drosselklappe, der Stromfühler am dicken Pluskabel */
  S.motor.teile.push(
    { id: 'gaszug', name: 'Gaszug', wenn: hat, bleibt: 1, d: (c, j) => { const lose = krank(j, 'cvgaszug', 'c:motor.gaszug'); return hose(lose ? 'M290 312Q296 292 292 276Q300 236 336 240T368 226' : 'M290 312Q296 262 330 246T368 226', 5, '#59646a') + `<g transform="rotate(${lose ? 34 : 0} 300 274)">${box(292, 268, 16, 11, 2, MESSING)}</g>` + tipp(284, 236, 76, 74); }, need: [],
      hinweis: 'Ein Drahtseil in einer Hülle, vom Pedal bis zur Drosselklappe. Ein Halter mit zwei Muttern bestimmt, wie viel Spiel es hat.', tun: { id: 'stellen', label: 'Hülle einrasten, Spiel einstellen', min: 10, danach: 'Pedal am Boden, Klappe ganz offen. Und losgelassen hat der Zug einen Hauch Spiel.' } },
    { id: 'anschlag', name: 'Anschlagschraube der Drosselklappe', wenn: hat, bleibt: 1, d: (c, j) => { const zuweit = krank(j, 'cvanschlag', 'c:motor.anschlag'); return box(254, 296, 26, 9, 2, ALU) + box(264, zuweit ? 292 : 284, 6, 20, 1, STAHL) + disc(267, zuweit ? 292 : 284, 5, zuweit ? STAHL : '#e0b53c', 1.4) + tipp(250, 276, 34, 34); }, need: [],
      hinweis: 'Sie hält die geschlossene Klappe einen Hauch von der Wand weg, damit sie nicht klemmt. Im Werk wird sie eingestellt und mit gelbem Lack versiegelt. Den Leerlauf stellt man hier nicht ein.', tun: { id: 'zurueck', label: 'Zurückdrehen, bis die alte Lackspur wieder passt', min: 10, danach: 'Die Klappe liegt wieder an, und auf der Schraube sitzt ein frischer Tupfen Lack.' } });
  S.strom.teile.push({ id: 'eld', name: 'Stromfühler am Pluskabel', wenn: hat, d: () => hose('M232 134Q300 132 368 104', 4, '#3f7f86') + box(190, 118, 44, 32, 5, '#3a4246') + T(212, 139, 'AMP', 13, '#c5cccf'), need: ['strom.plus'], min: 15, preis: 64, fit: 'code',
    hinweis: 'Durch ihn läuft der ganze Strom vom Auto, und er meldet dem Steuergerät, wie viel es ist. Danach richtet sich, wie stark die Lichtmaschine lädt.' });
  anders('zvert', 'finger', { tun: { id: 'lack', label: 'Schraube mit einem Tropfen Sicherungslack festziehen', min: 5, wenn: hat, danach: 'Der Finger sitzt fest auf der Welle. Der Lack wird in einer Stunde hart.' } });

  // ---------- Was fest ist ----------
  const k = (x, y, b, h) => `M${x} ${y}h${b}v${h}h${-b}Z`, o = (x, y, r) => `M${z(x - r)} ${z(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, offen = (c, j) => weg(j, 'zvert.blech');
  const FEST = { zvert: [
    ['Gehäuse vom Verteiler', 'Aus Aluminium. In seinen drei Langlöchern lässt es sich ein Stück verdrehen, und damit verstellt man den Zündzeitpunkt. Losgeschraubt wird es bei Zündung und Luft.', umriss(0)],
    ['Welle mit Geberrädern', 'Die Nockenwelle dreht sie mit halber Motordrehzahl. Jeder Zahn, der an einem Geber vorbeikommt, macht dort einen kleinen Stromstoß.', o(AX, AY, 49), { wenn: offen }],
    ['Drei Geber', 'Einer meldet die Drehzahl, einer den oberen Totpunkt, einer den ersten Zylinder. Einzeln gibt es sie nicht zu kaufen, nur mit dem ganzen Verteiler.', [-118, 0, 62].map((g) => o(AX + Math.sin(g / 57.3) * 68, AY - Math.cos(g / 57.3) * 68, 17)).join(''), { wenn: offen }],
    ['Stecker vom Kabelbaum', 'Hier kommt der Strom vom Zündschloss herein, und die Signale der Geber gehen hinaus zum Steuergerät.', k(316, 158, 38, 44) + k(314, 226, 40, 44)],
    ['Zylinderkopf', 'In ihm endet die Nockenwelle. Sie hat dort einen Schlitz, und in den greift der Mitnehmer vom Verteiler.', k(-10, 322, 66, 74)],
    ['Verteiler von der Seite', 'Der Hals steckt im Zylinderkopf, ganz außen sitzt die Kappe. Es ist derselbe Verteiler wie im großen Bild.', (c, j) => k(weg(j, 'motor.verteiler') ? 144 : 104, 326, 130, 68)],
  ] };

  return { hat, FEST, AX, AY, umriss, turm, FABRIKAT };
})();
