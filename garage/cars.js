/* Die Autos: Daten und Zeichnung.
   Alle Umrisse stehen in Zentimetern, maßstäblich zueinander. x läuft von der Front (0) nach hinten, y vom Boden nach oben.
   body   Umriss von der Schürze vorn über das Dach bis zur Heckschürze: [x, y, Eckenradius]
   glass  Seitenfenster als ein Feld, pillars teilt es: [x unten, x oben, Breite]
   Die technischen Daten sind Richtwerte fürs Spiel, keine Reparaturvorgabe. */
(() => {
  const C = {};
  const add = (id, d) => { d.id = id; C[id] = d; };

  add('golf2', {
    marke: 'VW', name: 'Golf II 1.6', jahr: [1986, 1991], motor: '1.6 Vergaser', ps: 70, ccm: 1595, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu',
    oel: 3.5, oelspez: '10W-40', rad: 110, bolzen: 4, kerze: 25, scheibe: [12, 10], getriebe: '5-Gang', lvl: 1,
    typisch: 'Rost an Tankstutzen und Heckklappe, müde Vergaser-Unterdruckdose, sonst fast unzerstörbar.',
    farben: ['#b3372c', '#e9e7df', '#2f5b46', '#8d9aa3'],
    L: 398, H: 141, wb: 247, fo: 80, R: 29, rim: 'steel', bumper: 'black',
    body: [[6, 24, 4], [1, 32, 4], [0, 50, 4], [6, 54, 3], [8, 80, 5], [14, 84, 6], [104, 97, 12], [156, 137, 14], [215, 141, 40], [322, 138, 14], [336, 134, 6], [378, 92, 8], [386, 84, 5], [390, 54, 3], [398, 50, 4], [397, 32, 4], [392, 24, 4]],
    glass: [[121, 96, 5], [161, 131, 8], [318, 131, 9], [343, 97, 6]], pillars: [[212, 206, 5], [285, 285, 13]], doors: [118, 214, 296], belt: 92, trim: 58,
    front: [[7, 60], [7, 78], [20, 80], [20, 62]], rear: [[381, 60], [389, 60], [388, 82], [378, 82]],
  });
  add('kaefer', {
    marke: 'VW', name: 'Käfer 1200 L', jahr: [1975, 1978], motor: '1.2 Boxer, luftgekühlt', ps: 34, ccm: 1192, zyl: 4, sprit: 'B', steuer: 'Zahnräder', herkunft: 'eu',
    oel: 2.5, oelspez: '20W-50', rad: 130, bolzen: 4, kerze: 30, scheibe: [0, 0], getriebe: '4-Gang', lvl: 2, heck: 1, heckmotor: 1, luftkuehl: 1,
    typisch: 'Rost an Heizkanälen und Rahmenkopf, Ventilspiel bei jeder Wartung. Läuft, solange der Keilriemen hält.',
    farben: ['#d9c9a0', '#b9d3dc', '#c8452f', '#5d7f52', '#e9e4d4'], chrome: 1, sill: 30, bumper: 'stange', fuge: [[126, 99.5], [104, 95.5], [80, 87]],
    L: 407, H: 150, wb: 240, fo: 76, R: 32, rim: 'kaefer', kotfluegel: 1,
    body: [[34, 30, 6], [22, 46, 10], [24, 66, 22], [58, 92, 34], [130, 107, 10], [154, 141, 20], [205, 151, 60], [268, 143, 60], [330, 112, 60], [372, 74, 30], [384, 48, 12], [378, 30, 6]],
    glass: [[143, 108, 5], [160, 138, 9], [204, 143, 30], [226, 142, 8], [226, 108, 4]], quarter: [[234, 108, 4], [234, 141, 6], [262, 137, 18], [283, 114, 10], [276, 108, 6]], pillars: [], doors: [140, 230], belt: 104,
    front: [[17, 62], [17, 80], [29, 82], [29, 64]], round: [21, 71, 9.5], rear: [[372, 58], [380, 58], [377, 80], [368, 78]],
  });
  add('ente', {
    marke: 'Citroën', name: '2CV6 Club', jahr: [1982, 1988], motor: '0.6 Boxer, luftgekühlt', ps: 29, ccm: 602, zyl: 2, sprit: 'B', steuer: 'Zahnräder', herkunft: 'eu', ente: 1,
    oel: 2.3, oelspez: '20W-50', rad: 50, bolzen: 3, kerze: 20, scheibe: [7, 4], getriebe: '4-Gang', lvl: 2,
    typisch: 'Der Rahmen rostet von innen, die Achsschenkel wollen alle 1.500 Kilometer Fett, und in die Bremse gehört grünes Mineralöl.',
    farben: ['#9db7c4', '#a83b32', '#d9c98f', '#7f9b6b', '#dfe2dc'], roof: '#3d4347', rolldach: 1, sill: 33, bumper: 'stange', fuge: [[118, 101], [82, 101], [46, 92]],
    L: 383, H: 160, wb: 240, fo: 62, R: 30, rim: 'ente', kotfluegel: 1,
    body: [[27, 34, 4], [24, 52, 8], [27, 78, 10], [38, 95, 12], [72, 105, 30], [115, 111, 6], [142, 149, 13], [206, 160, 90], [280, 153, 60], [330, 126, 34], [362, 82, 26], [374, 50, 12], [368, 32, 6]],
    glass: [[125, 107, 4], [146, 142, 8], [205, 152, 50], [272, 147, 14], [281, 107, 5]], quarter: [[290, 107, 5], [284, 144, 7], [301, 137, 12], [321, 110, 9]], pillars: [[203, 203, 7]], doors: [118, 203, 285], belt: 103,
    front: [[34, 80], [34, 94], [48, 94], [48, 80]], round: [41, 88, 8.5], rear: [[366, 58], [374, 56], [369, 78], [361, 78]],
  });
  add('golf7', {
    marke: 'VW', name: 'Golf VII 1.4 TSI', jahr: [2014, 2018], motor: '1.4 TSI Turbo', ps: 125, ccm: 1395, zyl: 4, sprit: 'B', turbo: 1, steuer: 'Riemen', rdks: 'abs', stopp: 1, herkunft: 'eu',
    oel: 4.0, oelspez: 'VW 504 00', rad: 120, bolzen: 5, kerze: 22, scheibe: [25, 22], getriebe: '6-Gang', lvl: 1,
    typisch: 'Undichte Panoramadächer, knackende Hinterachse, Kühlmittelverlust an der Pumpe.',
    farben: ['#cf3f31', '#f1f1ee', '#3f5f86', '#4b5054', '#9aa3a8'],
    L: 426, H: 145, wb: 264, fo: 86, R: 31.5, rim: '5',
    body: [[12, 20, 5], [3, 30, 8], [0, 50, 10], [3, 70, 8], [14, 80, 12], [102, 101, 34], [170, 139, 30], [235, 146, 80], [345, 139, 20], [366, 135, 4], [402, 97, 8], [418, 88, 8], [423, 62, 8], [426, 42, 8], [418, 22, 8]],
    glass: [[122, 99, 6], [172, 133, 14], [235, 138, 60], [330, 133, 12], [352, 105, 8]], pillars: [[222, 214, 6], [304, 303, 5]], doors: [116, 224, 316], belt: 88,
    front: [[4, 66], [9, 75], [36, 82], [42, 77], [18, 68]], rear: [[400, 78], [420, 74], [418, 88], [398, 90]],
  });
  add('corsa', {
    marke: 'Opel', name: 'Corsa D 1.2', jahr: [2007, 2013], motor: '1.2 Twinport', ps: 80, ccm: 1229, zyl: 4, sprit: 'B', steuer: 'Kette', herkunft: 'eu',
    oel: 3.5, oelspez: 'dexos2 5W-30', rad: 110, bolzen: 4, kerze: 25, scheibe: [22, 19], getriebe: '5-Gang', lvl: 1,
    typisch: 'Rasselnde Steuerkette bei schlampigem Ölservice, Zündmodul, Fahrwerksfedern.',
    farben: ['#3b78b5', '#d9512f', '#dfe3e4', '#23272b'],
    L: 400, H: 149, wb: 251, fo: 81, R: 30.5, rim: 'multi',
    body: [[12, 21, 5], [3, 30, 8], [0, 48, 10], [4, 68, 10], [18, 82, 16], [88, 102, 30], [158, 143, 34], [220, 150, 70], [318, 143, 26], [346, 136, 6], [372, 100, 10], [392, 84, 10], [398, 56, 8], [400, 40, 8], [392, 22, 8]],
    glass: [[108, 101, 6], [160, 136, 16], [222, 142, 60], [300, 138, 14], [328, 112, 10]], pillars: [[212, 206, 6], [288, 284, 6]], doors: [104, 214, 296], belt: 92,
    front: [[5, 64], [14, 78], [44, 90], [48, 82], [24, 66]], rear: [[372, 82], [391, 78], [384, 96], [366, 112], [360, 106]],
  });
  add('fabia', {
    marke: 'Škoda', name: 'Fabia I 1.2 HTP', jahr: [2003, 2007], motor: '1.2 12V HTP', ps: 64, ccm: 1198, zyl: 3, sprit: 'B', steuer: 'Kette', herkunft: 'eu',
    oel: 2.8, oelspez: 'VW 502 00', rad: 120, bolzen: 5, kerze: 30, scheibe: [18, 15], getriebe: '5-Gang', lvl: 1,
    typisch: 'Drei Zylinder und eine Steuerkette, die weder Anschieben noch Parken mit eingelegtem Gang mag. Im Winter friert auf kurzen Strecken die Entlüftung vom Motor ein.',
    farben: ['#4f7f5b', '#b7bfc3', '#35608f', '#e6e4db', '#b23a2c'],
    L: 397, H: 145, wb: 246, fo: 80, R: 29.3, rim: 'cap',
    body: [[12, 21, 5], [4, 29, 7], [0, 45, 8], [2, 61, 6], [9, 75, 10], [23, 84, 16], [92, 99, 24], [153, 138, 28], [216, 145, 74], [322, 142, 26], [349, 135, 7], [375, 100, 9], [384, 90, 7], [388, 66, 5], [395, 60, 5], [397, 41, 7], [390, 22, 7]],
    glass: [[110, 98, 6], [157, 132, 13], [216, 138, 58], [306, 135, 15], [330, 102, 8]], pillars: [[205, 198, 6], [289, 285, 5]], doors: [103, 209, 297], belt: 89, trim: 54,
    front: [[4, 62], [10, 75], [37, 84], [43, 78], [31, 65]], rear: [[369, 72], [387, 70], [383, 95], [364, 100]],
  });
  add('fiat500', {
    marke: 'Fiat', name: '500 1.2 8V', jahr: [2008, 2016], motor: '1.2 8V', ps: 69, ccm: 1242, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu',
    oel: 2.8, oelspez: '5W-40', rad: 86, bolzen: 4, kerze: 25, scheibe: [22, 20], getriebe: '5-Gang', lvl: 1,
    typisch: 'Koppelstangen poltern, Traggelenke, gebrochene Kabel an der Heckklappe.',
    farben: ['#9ed0c4', '#f3efe4', '#d63a3a', '#f0c8c6'],
    L: 355, H: 149, wb: 230, fo: 67, R: 29, rim: 'cap',
    body: [[10, 21, 5], [2, 30, 8], [0, 46, 10], [6, 66, 14], [26, 86, 24], [74, 99, 24], [122, 141, 34], [186, 150, 60], [262, 146, 40], [312, 118, 34], [336, 92, 22], [350, 64, 12], [355, 42, 8], [348, 22, 8]],
    glass: [[92, 99, 6], [128, 134, 16], [186, 142, 50], [248, 137, 20], [282, 108, 14]], pillars: [[196, 192, 6]], doors: [92, 204], belt: 90, chrome: 1,
    front: [[12, 66], [14, 78], [24, 82], [32, 76], [30, 66], [20, 62]], round: [22, 73, 9], rear: [[330, 72], [340, 72], [338, 92], [328, 96]],
  });
  add('twingo', {
    marke: 'Renault', name: 'Twingo I 1.2', jahr: [1996, 2006], motor: '1.2 8V', ps: 58, ccm: 1149, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu',
    oel: 4.0, oelspez: '10W-40', rad: 90, bolzen: 4, kerze: 25, scheibe: [12, 10.5], getriebe: '5-Gang', lvl: 1,
    typisch: 'Defekter Leerlaufsteller, Undichte Ventildeckeldichtung, ausgeschlagene Spurstangenköpfe.',
    farben: ['#7fbf4d', '#7a5ab0', '#f2c230', '#2f8f9e'],
    L: 343, H: 142, wb: 235, fo: 58, R: 27.5, rim: 'cap', bumper: 'grey',
    body: [[8, 22, 5], [1, 32, 6], [0, 48, 6], [5, 60, 8], [16, 76, 16], [52, 90, 20], [122, 134, 34], [190, 143, 60], [276, 138, 26], [304, 130, 8], [326, 92, 14], [336, 80, 8], [340, 52, 6], [343, 44, 5], [337, 23, 6]],
    glass: [[78, 92, 6], [128, 128, 14], [190, 136, 50], [268, 131, 14], [292, 98, 10]], pillars: [[196, 192, 6]], doors: [82, 206], belt: 84,
    front: [[14, 62], [18, 76], [32, 82], [36, 72], [28, 60]], round: [25, 70, 8], rear: [[322, 66], [334, 66], [330, 92], [320, 92]],
  });
  add('focus', {
    marke: 'Ford', name: 'Focus III 1.0', jahr: [2012, 2017], motor: '1.0 EcoBoost', ps: 125, ccm: 998, zyl: 3, sprit: 'B', turbo: 1, steuer: 'Riemen', stopp: 1, herkunft: 'eu',
    oel: 4.1, oelspez: 'WSS-M2C948-B', rad: 135, bolzen: 5, kerze: 12, scheibe: [25, 23], getriebe: '6-Gang', lvl: 2,
    typisch: 'Zahnriemen läuft im Öl und verträgt nur das richtige Öl, Kühlwasserschläuche werden porös.',
    farben: ['#2f63a8', '#e5e7e8', '#a5282c', '#5b6166'],
    L: 436, H: 148, wb: 265, fo: 89, R: 32, rim: '5',
    body: [[12, 20, 5], [3, 30, 8], [0, 50, 12], [6, 70, 10], [26, 84, 18], [104, 103, 30], [182, 141, 40], [240, 148, 80], [350, 140, 26], [376, 134, 5], [404, 102, 10], [424, 88, 10], [431, 60, 8], [436, 42, 8], [426, 21, 8]],
    glass: [[122, 101, 6], [186, 135, 18], [242, 141, 60], [334, 135, 16], [372, 112, 8]], pillars: [[228, 219, 6], [314, 308, 6]], doors: [118, 230, 322], belt: 90,
    front: [[6, 66], [14, 76], [58, 92], [60, 86], [26, 68]], rear: [[402, 76], [428, 74], [420, 92], [398, 100]],
  });
  add('a4', {
    marke: 'Audi', name: 'A4 B8 2.0 TFSI', jahr: [2009, 2012], motor: '2.0 TFSI Turbo', ps: 211, ccm: 1984, zyl: 4, sprit: 'B', turbo: 1, steuer: 'Kette', rdks: 'abs', herkunft: 'eu',
    oel: 4.6, oelspez: 'VW 504 00', rad: 120, bolzen: 5, kerze: 30, scheibe: [25, 23], getriebe: '6-Gang', lvl: 2,
    typisch: 'Hoher Ölverbrauch durch verkokte Ölabstreifringe, Kettenspanner, Querlenkerlager der Vorderachse.',
    farben: ['#2d3338', '#c9ced1', '#22406a', '#7b2229'],
    L: 470, H: 143, wb: 281, fo: 84, R: 33, rim: '10',
    body: [[12, 20, 5], [3, 30, 8], [0, 50, 8], [3, 70, 8], [16, 80, 12], [118, 99, 34], [186, 135, 34], [250, 143, 80], [318, 138, 44], [398, 105, 34], [456, 100, 8], [464, 86, 8], [469, 62, 8], [470, 42, 8], [462, 22, 8]],
    glass: [[140, 97, 6], [190, 130, 16], [250, 137, 60], [312, 132, 26], [358, 105, 10]], pillars: [[244, 238, 6], [324, 316, 5]], doors: [130, 246, 340], belt: 86,
    front: [[4, 64], [10, 75], [44, 84], [48, 76], [20, 66]], rear: [[432, 78], [466, 76], [462, 90], [436, 94]],
  });
  add('e90', {
    marke: 'BMW', name: '320d E90', jahr: [2007, 2011], motor: '2.0 Diesel N47', ps: 177, ccm: 1995, zyl: 4, sprit: 'D', turbo: 1, steuer: 'Kette', rdks: 'abs', stopp: 1, herkunft: 'eu',
    oel: 5.2, oelspez: 'BMW LL-04', rad: 120, bolzen: 5, kerze: 0, scheibe: [24, 22.4], getriebe: '6-Gang', lvl: 3, heck: 1,
    typisch: 'Steuerkette sitzt auf der Getriebeseite und längt sich. Rasselt sie beim Kaltstart, eilt es.',
    farben: ['#1f2a3a', '#d5d8da', '#3f4448', '#7d8b95'],
    L: 452, H: 142, wb: 276, fo: 76, R: 32.5, rim: 'multi',
    body: [[12, 20, 5], [3, 30, 8], [0, 48, 8], [2, 68, 6], [10, 78, 10], [122, 98, 30], [190, 135, 32], [250, 142, 70], [312, 137, 40], [380, 103, 30], [438, 100, 6], [446, 88, 8], [451, 62, 8], [452, 42, 8], [444, 22, 8]],
    glass: [[144, 97, 6], [194, 130, 16], [250, 136, 60], [306, 131, 24], [342, 112, 10], [338, 102, 6]], pillars: [[240, 234, 6], [316, 310, 5]], doors: [134, 242, 332], belt: 84,
    front: [[3, 64], [8, 74], [42, 82], [44, 74], [18, 65]], rear: [[418, 76], [449, 74], [444, 90], [424, 94]],
  });
  add('w204', {
    marke: 'Mercedes', name: 'C 180 W204', jahr: [2009, 2011], motor: '1.8 CGI Turbo', ps: 156, ccm: 1796, zyl: 4, sprit: 'B', turbo: 1, steuer: 'Kette', rdks: 'abs', herkunft: 'eu',
    oel: 5.5, oelspez: 'MB 229.5', rad: 130, bolzen: 5, kerze: 23, scheibe: [25, 22.4], getriebe: '5-Gang-Automatik 722.6', lvl: 3, heck: 1, automatik: 1,
    typisch: 'Gelängte Steuerkette mit eingelaufenen Nockenwellenrädern, Zündschloss-Elektronik, Federn.',
    farben: ['#c5cacc', '#25282b', '#ebebe7', '#51626f'],
    L: 459, H: 145, wb: 276, fo: 79, R: 32.5, rim: '5',
    body: [[12, 20, 5], [3, 30, 8], [0, 50, 6], [4, 74, 6], [14, 83, 10], [122, 101, 30], [188, 138, 32], [250, 145, 70], [316, 139, 42], [390, 105, 30], [444, 102, 6], [452, 90, 8], [458, 62, 8], [459, 42, 8], [450, 22, 8]],
    glass: [[144, 99, 6], [192, 133, 16], [250, 139, 60], [308, 133, 24], [352, 106, 8]], pillars: [[242, 236, 6], [322, 314, 5]], doors: [134, 244, 336], belt: 86,
    front: [[5, 64], [10, 77], [46, 87], [46, 74], [22, 65]], rear: [[420, 78], [456, 74], [450, 93], [426, 96]], chrome: 1,
  });
  add('octavia', {
    marke: 'Skoda', name: 'Octavia III Combi', jahr: [2014, 2019], motor: '2.0 TDI', ps: 150, ccm: 1968, zyl: 4, sprit: 'D', turbo: 1, steuer: 'Riemen', rdks: 'abs', stopp: 1, herkunft: 'eu',
    oel: 4.7, oelspez: 'VW 507 00', rad: 120, bolzen: 5, kerze: 0, scheibe: [25, 22], getriebe: '6-Gang', lvl: 2,
    typisch: 'Regelschieber der Wasserpumpe klemmt, AGR-Kühler, viel Laderaum für Teile.',
    farben: ['#4a6b52', '#e8e9e7', '#3a4a5e', '#8b2f2a'],
    L: 466, H: 148, wb: 269, fo: 88, R: 32, rim: '10', rails: [200, 392],
    body: [[12, 20, 5], [3, 30, 8], [0, 50, 8], [3, 72, 8], [14, 82, 10], [110, 101, 32], [180, 139, 32], [245, 146, 80], [395, 142, 30], [418, 136, 6], [448, 98, 10], [458, 88, 8], [463, 62, 8], [466, 42, 8], [458, 22, 8]],
    glass: [[132, 99, 6], [184, 133, 16], [245, 139, 60], [394, 134, 14], [418, 106, 8]], pillars: [[234, 227, 6], [318, 314, 6], [342, 340, 5]], doors: [124, 236, 330], belt: 88,
    front: [[4, 66], [9, 77], [44, 85], [46, 77], [18, 68]], rear: [[440, 76], [461, 74], [457, 90], [438, 94]],
  });
  add('superb', {
    marke: 'Skoda', name: 'Superb III Combi', jahr: [2017, 2019], motor: '2.0 TDI', ps: 190, ccm: 1968, zyl: 4, sprit: 'D', turbo: 1, steuer: 'Riemen', herkunft: 'eu', adblue: 13, rdks: 'abs', stopp: 1,
    oel: 4.7, oelspez: 'VW 507 00', rad: 120, bolzen: 5, kerze: 0, scheibe: [25, 22], getriebe: '6-Gang', lvl: 3,
    typisch: 'Reinigt seine Abgase mit AdBlue, 13 Liter davon stecken im Heck. Streikt die Anlage oder ist der Tank leer, startet er nach einer Frist nicht mehr. In jeder vorderen Tür wohnt ein Regenschirm.',
    farben: ['#3a4e63', '#e8e9e7', '#5b6166', '#25282b', '#7b2229'],
    L: 486, H: 148, wb: 284, fo: 90, R: 33, rim: 'multi', rails: [212, 420], chrome: 1,
    body: [[13, 20, 5], [3, 30, 8], [0, 50, 7], [3, 73, 6], [15, 84, 8], [116, 102, 30], [190, 139, 32], [258, 147, 80], [414, 142, 30], [440, 136, 6], [467, 100, 9], [478, 90, 7], [483, 64, 8], [486, 44, 8], [477, 22, 8]],
    glass: [[139, 100, 6], [194, 134, 16], [258, 140, 60], [412, 134, 14], [437, 107, 8]], pillars: [[249, 242, 6], [340, 336, 6], [364, 362, 5]], doors: [131, 250, 352], belt: 89,
    front: [[4, 68], [9, 78], [47, 87], [49, 79], [18, 70]], rear: [[458, 79], [481, 76], [478, 92], [456, 96]],
  });
  add('v70', {
    marke: 'Volvo', name: 'V70 II 2.4', jahr: [2001, 2007], motor: '2.4 Fünfzylinder', ps: 140, ccm: 2435, zyl: 5, sprit: 'B', steuer: 'Riemen', herkunft: 'eu',
    oel: 5.8, oelspez: 'ACEA A5 5W-30', rad: 140, bolzen: 5, kerze: 30, scheibe: [26, 23], getriebe: '5-Gang', lvl: 2,
    typisch: 'Domlager und Querlenker, elektronische Drosselklappe, zugesetzte Kurbelgehäuseentlüftung.',
    farben: ['#26384f', '#b9a878', '#8f1f28', '#c9cdce'],
    L: 471, H: 149, wb: 276, fo: 92, R: 32, rim: 'multi', rails: [196, 408],
    body: [[10, 22, 5], [2, 32, 6], [0, 50, 6], [5, 74, 6], [16, 83, 10], [118, 100, 26], [178, 140, 28], [240, 148, 70], [420, 145, 16], [434, 138, 6], [456, 98, 10], [462, 84, 6], [466, 56, 6], [471, 46, 6], [464, 23, 8]],
    glass: [[138, 99, 6], [182, 134, 14], [240, 141, 60], [416, 137, 10], [432, 103, 8]], pillars: [[236, 230, 6], [316, 312, 7], [350, 348, 5]], doors: [130, 238, 330], belt: 90, trim: 56,
    front: [[6, 64], [10, 78], [36, 84], [38, 70], [24, 64]], rear: [[442, 60], [464, 60], [458, 96], [436, 136], [430, 134], [444, 96]],
  });
  add('mini', {
    marke: 'Mini', name: 'Cooper R56', jahr: [2007, 2010], motor: '1.6 N12', ps: 120, ccm: 1598, zyl: 4, sprit: 'B', steuer: 'Kette', rdks: 'abs', stopp: 1, herkunft: 'eu',
    oel: 4.2, oelspez: 'BMW LL-04', rad: 130, bolzen: 4, kerze: 23, scheibe: [22, 20.4], getriebe: '6-Gang', lvl: 2, roof: '#f2f2ee',
    typisch: 'Kettenspanner rasselt, Thermostatgehäuse aus Kunststoff wird undicht, durstig nach Öl.',
    farben: ['#a3282d', '#1f4a3a', '#2c5da0', '#2b2e31'],
    L: 370, H: 141, wb: 247, fo: 70, R: 30.5, rim: 'multi',
    body: [[10, 20, 5], [2, 30, 8], [0, 48, 10], [4, 70, 12], [18, 86, 18], [100, 98, 20], [142, 134, 18], [200, 141, 60], [310, 136, 18], [326, 130, 8], [346, 96, 12], [360, 82, 10], [366, 58, 8], [370, 42, 8], [362, 21, 8]],
    glass: [[110, 97, 5], [146, 128, 10], [200, 133, 50], [306, 129, 12], [328, 98, 10]], pillars: [[216, 214, 6]], doors: [108, 222], belt: 90, chrome: 1,
    front: [[14, 68], [16, 82], [28, 88], [38, 80], [36, 68], [24, 62]], round: [27, 75, 11], rear: [[348, 66], [360, 66], [356, 88], [346, 90]],
  });
  add('mx5', {
    marke: 'Mazda', name: 'MX-5 NA 1.6', jahr: [1990, 1996], motor: '1.6 16V', ps: 115, ccm: 1598, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'jp',
    oel: 3.6, oelspez: '10W-40', rad: 110, bolzen: 4, kerze: 20, scheibe: [18, 16], getriebe: '5-Gang', lvl: 2, heck: 1,
    typisch: 'Rostige Schweller, undichter Nockenwellensensor, Klappscheinwerfer mit eigenem Willen.',
    farben: ['#c42a2a', '#f1efe8', '#2c5aa0', '#1f4d38'], roof: '#26282a',
    L: 397, H: 123, wb: 227, fo: 79, R: 28.5, rim: '7',
    body: [[14, 18, 5], [4, 28, 8], [0, 42, 12], [10, 60, 18], [40, 72, 30], [130, 86, 30], [176, 117, 14], [206, 123, 24], [250, 119, 24], [292, 88, 18], [372, 82, 26], [390, 68, 14], [397, 44, 10], [388, 19, 8]],
    glass: [[146, 85, 5], [181, 112, 8], [208, 117, 20], [240, 113, 10], [252, 87, 8]], pillars: [], doors: [142, 260], belt: 76, soft: 1,
    front: [[10, 50], [12, 56], [28, 60], [30, 54]], rear: [[374, 60], [391, 56], [388, 70], [374, 76]],
  });
  add('p911', {
    marke: 'Porsche', name: '911 Carrera 997', jahr: [2005, 2008], motor: '3.6 Boxer', ps: 325, ccm: 3596, zyl: 6, sprit: 'B', steuer: 'Kette', rdks: 'funk', herkunft: 'eu',
    oel: 8.25, oelspez: 'Porsche A40 0W-40', rad: 130, bolzen: 5, kerze: 30, scheibe: [28, 26], getriebe: '6-Gang', lvl: 4, heck: 1, heckmotor: 1,
    typisch: 'Zwischenwellenlager, Kurbelwellendichtring, Zylinderlaufbahnen. Teile kosten doppelt.',
    farben: ['#d9dcdd', '#e8b920', '#b5202a', '#23262a'], teuer: 2,
    L: 446, H: 130, wb: 235, fo: 97, R: 33, rim: '5',
    body: [[16, 17, 5], [5, 26, 8], [0, 42, 12], [12, 62, 20], [48, 82, 24], [70, 84, 20], [128, 88, 24], [186, 125, 34], [232, 131, 50], [300, 122, 70], [380, 92, 50], [428, 78, 18], [440, 60, 10], [446, 40, 10], [436, 18, 8]],
    glass: [[146, 88, 5], [190, 120, 16], [234, 125, 40], [288, 116, 30], [322, 94, 14]], pillars: [[254, 250, 5]], doors: [142, 262], belt: 80,
    front: [[26, 66], [32, 78], [50, 82], [56, 72], [46, 62]], round: [41, 72, 10], rear: [[404, 68], [438, 62], [430, 78], [406, 84]],
  });
  add('prius', {
    marke: 'Toyota', name: 'Prius III Hybrid', jahr: [2010, 2015], motor: '1.8 Hybrid', ps: 136, ccm: 1798, zyl: 4, sprit: 'H', steuer: 'Kette', herkunft: 'jp', hv: 202,
    oel: 4.2, oelspez: '0W-20', rad: 103, bolzen: 5, kerze: 18, scheibe: [22, 19], getriebe: 'Automatik', lvl: 4,
    typisch: 'AGR-Kühler setzt sich zu, Zylinderkopfdichtung, Lüfter der Hybridbatterie verstaubt.',
    farben: ['#a9c3c9', '#eceded', '#3f5a4d', '#5a3440'],
    L: 446, H: 149, wb: 270, fo: 92, R: 31, rim: 'turbo',
    body: [[12, 19, 5], [3, 28, 8], [0, 46, 12], [8, 68, 16], [30, 82, 20], [94, 99, 30], [196, 144, 60], [240, 150, 60], [340, 138, 60], [412, 112, 8], [424, 106, 5], [432, 84, 8], [441, 60, 8], [446, 42, 8], [438, 20, 8]],
    glass: [[118, 100, 6], [196, 138, 24], [242, 143, 50], [330, 133, 24], [366, 110, 10]], pillars: [[232, 226, 6], [318, 312, 6]], doors: [112, 236, 330], belt: 90,
    front: [[10, 64], [18, 76], [54, 88], [52, 78], [26, 64]], rear: [[414, 74], [436, 70], [428, 104], [416, 106]],
  });
  add('ptcruiser', {
    marke: 'Chrysler', name: 'PT Cruiser 2.4', jahr: [2001, 2008], motor: '2.4 16V', ps: 143, ccm: 2429, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'us', automatik: 1,
    oel: 4.7, oelspez: 'MS-6395 5W-30', rad: 135, bolzen: 5, kerze: 18, scheibe: [23, 21], getriebe: '4-Gang-Automatik 41TE', lvl: 2,
    typisch: 'Lüftermotor fällt aus, Nockenwellensensor (P0340), Automatik will ausschließlich ATF+4.',
    farben: ['#5a1f33', '#1f2430', '#c8b68c', '#5e6a72'],
    L: 429, H: 160, wb: 262, fo: 80, R: 31.5, rim: '5', chrome: 1, fender: 1,
    body: [[10, 22, 5], [2, 32, 8], [0, 52, 8], [10, 70, 8], [18, 94, 14], [44, 102, 18], [112, 109, 18], [156, 151, 26], [216, 161, 70], [318, 156, 40], [366, 138, 34], [398, 104, 18], [412, 90, 10], [420, 58, 6], [429, 50, 6], [422, 24, 8]],
    glass: [[132, 109, 6], [163, 144, 14], [218, 152, 60], [316, 147, 26], [360, 114, 14]], pillars: [[212, 207, 7], [292, 290, 7]], doors: [122, 216, 304], belt: 98,
    front: [[14, 72], [18, 90], [32, 96], [42, 86], [38, 72], [26, 66]], round: [28, 80, 11], rear: [[402, 66], [416, 66], [410, 94], [398, 96]],
  });
  add('c300', {
    marke: 'Chrysler', name: '300C 5.7 HEMI', jahr: [2005, 2010], motor: '5.7 V8 HEMI', ps: 340, ccm: 5654, zyl: 8, sprit: 'B', steuer: 'Kette', rdks: 'funk', herkunft: 'us',
    oel: 6.6, oelspez: 'MS-6395 5W-20', rad: 150, bolzen: 5, kerze: 18, scheibe: [32, 30.4], getriebe: '5-Gang-Automatik W5A580', lvl: 4, heck: 1, automatik: 1,
    typisch: 'HEMI-Ticken: gebrochene Krümmerbolzen oder verschlissene Rollenstößel. Zugstreben vorn.',
    farben: ['#1d2023', '#b8bdbf', '#3a4e63', '#efeee9'],
    L: 501, H: 148, wb: 305, fo: 87, R: 36, rim: '10', chrome: 1,
    body: [[10, 21, 5], [2, 32, 6], [0, 54, 5], [4, 86, 6], [16, 96, 10], [142, 108, 24], [196, 141, 24], [258, 148, 70], [334, 144, 40], [404, 112, 26], [482, 110, 6], [490, 100, 8], [497, 66, 6], [501, 52, 8], [492, 23, 8]],
    glass: [[160, 108, 5], [200, 136, 12], [258, 141, 60], [328, 137, 20], [364, 112, 8]], pillars: [[256, 252, 7], [338, 332, 6]], doors: [150, 260, 354], belt: 94,
    front: [[6, 74], [9, 92], [36, 96], [38, 80], [24, 74]], rear: [[474, 78], [495, 76], [490, 102], [472, 104]],
  });
  add('voyager', {
    marke: 'Chrysler', name: 'Voyager 3.3 V6', jahr: [2001, 2007], motor: '3.3 V6', ps: 174, ccm: 3301, zyl: 6, sprit: 'B', steuer: 'Kette', herkunft: 'us', automatik: 1,
    oel: 4.7, oelspez: 'MS-6395 5W-30', rad: 135, bolzen: 5, kerze: 18, scheibe: [28, 26.4], getriebe: '4-Gang-Automatik 41TE', lvl: 3,
    typisch: 'Automatik geht in den Notlauf (2. Gang), Lamellen verschleißen, Schiebetürmotoren streiken.',
    farben: ['#5b6b52', '#a9afb1', '#6a1f2a', '#27364a'],
    L: 481, H: 175, wb: 288, fo: 92, R: 33, rim: '7', rails: [190, 420],
    body: [[10, 22, 5], [2, 32, 8], [0, 52, 8], [6, 72, 10], [22, 90, 14], [92, 110, 24], [176, 164, 36], [240, 175, 80], [430, 170, 18], [446, 162, 8], [468, 108, 12], [474, 88, 8], [477, 58, 6], [481, 48, 6], [474, 24, 8]],
    glass: [[120, 110, 6], [180, 157, 18], [240, 167, 70], [424, 161, 12], [444, 114, 10]], pillars: [[222, 214, 7], [322, 320, 7]], doors: [114, 226, 326], belt: 98, slide: 1, trim: 56,
    front: [[7, 66], [16, 80], [44, 92], [46, 80], [28, 66]], rear: [[460, 66], [476, 66], [466, 112], [456, 116]],
  });
  add('mustang', {
    marke: 'Ford', name: 'Mustang GT 4.6 V8', jahr: [2005, 2009], motor: '4.6 V8', ps: 304, ccm: 4601, zyl: 8, sprit: 'B', steuer: 'Kette', herkunft: 'us',
    oel: 5.7, oelspez: '5W-20', rad: 135, bolzen: 5, kerze: 34, scheibe: [30, 28], getriebe: '5-Gang', lvl: 4, heck: 1,
    typisch: 'Zweiteilige Zündkerzen reißen beim Ausbau gern ab, Kupplung leidet unter Ampelstarts.',
    farben: ['#b8231f', '#24355c', '#e8a21c', '#1c1e20'], stripe: 1,
    L: 477, H: 140, wb: 272, fo: 96, R: 34, rim: '5',
    body: [[12, 19, 5], [4, 28, 6], [2, 46, 5], [8, 58, 3], [0, 84, 5], [12, 91, 8], [150, 102, 24], [214, 134, 28], [262, 140, 50], [320, 134, 60], [396, 104, 34], [464, 101, 6], [470, 92, 5], [470, 60, 5], [477, 48, 8], [466, 21, 8]],
    glass: [[170, 101, 5], [218, 129, 14], [264, 134, 40], [302, 129, 14], [320, 104, 8]], pillars: [], quarter: [[334, 106, 4], [324, 124, 6], [346, 117, 6], [360, 107, 4]], doors: [162, 316], belt: 92,
    front: [[6, 66], [4, 82], [26, 86], [28, 70]], round: [16, 76, 8], rear: [[452, 72], [470, 72], [469, 92], [452, 94]],
  });
  add('wrangler', {
    marke: 'Jeep', name: 'Wrangler TJ 4.0', jahr: [2003, 2006], motor: '4.0 Reihensechser', ps: 177, ccm: 3956, zyl: 6, sprit: 'B', steuer: 'Kette', herkunft: 'us', automatik: 1,
    oel: 5.7, oelspez: '10W-30', rad: 130, bolzen: 5, kerze: 18, scheibe: [24, 22.7], getriebe: '4-Gang-Automatik 42RLE', lvl: 3, heck: 1,
    typisch: 'Rahmenrost, Riss im Abgaskrümmer, Lenkungsflattern durch ausgeschlagene Gelenke.',
    farben: ['#c9862a', '#3f5a3a', '#9a2323', '#d8d5c8'], roof: '#2b2a28',
    L: 388, H: 178, wb: 237, fo: 60, R: 37, rim: '7', jeep: 1, rahmen: 1, starr: 1,
    body: [[14, 42, 3], [12, 46, 3], [14, 104, 6], [24, 110, 6], [118, 117, 6], [124, 122, 3], [146, 172, 8], [160, 178, 8], [326, 176, 10], [344, 168, 8], [352, 114, 4], [354, 110, 3], [354, 46, 4], [350, 42, 3]],
    glass: [[134, 118, 4], [152, 165, 6], [222, 167, 6], [222, 118, 4]], quarter: [[240, 120, 6], [240, 165, 8], [326, 163, 10], [336, 120, 8]], pillars: [], doors: [126, 230], belt: 106, soft: 1,
    front: [[16, 78], [16, 96], [26, 96], [26, 78]], round: [22, 87, 9], rear: [[348, 74], [356, 74], [356, 94], [348, 94]],
  });
  add('model3', {
    marke: 'Tesla', name: 'Model 3', jahr: [2019, 2022], motor: 'Elektro, Heckantrieb', ps: 283, ccm: 0, zyl: 0, sprit: 'E', steuer: '', rdks: 'funk', herkunft: 'us', hv: 350,
    oel: 0, oelspez: '', rad: 175, bolzen: 5, kerze: 0, scheibe: [25, 23], getriebe: '1-Gang', lvl: 4, heck: 1,
    typisch: 'Querlenker vorn knarzen, 12-V-Batterie, Bremsen rosten, weil kaum gebremst wird.',
    farben: ['#e9ebec', '#2b2f36', '#a51d2b', '#2f5aa0'],
    L: 469, H: 144, wb: 288, fo: 84, R: 33.5, rim: 'turbo',
    body: [[12, 18, 5], [3, 27, 8], [0, 44, 12], [10, 66, 18], [40, 80, 26], [110, 95, 34], [200, 139, 60], [252, 145, 70], [330, 136, 70], [430, 104, 20], [452, 101, 6], [459, 86, 8], [466, 60, 8], [469, 42, 8], [460, 20, 8]],
    glass: [[136, 96, 6], [202, 133, 24], [254, 139, 60], [326, 130, 34], [376, 107, 12]], pillars: [[248, 242, 5], [334, 324, 5]], doors: [128, 252, 346], belt: 84,
    front: [[10, 58], [16, 68], [56, 80], [50, 72], [24, 60]], rear: [[428, 80], [464, 74], [458, 86], [432, 92]],
  });
  add('t4', {
    marke: 'VW', name: 'T4 Multivan 2.5 TDI', jahr: [1996, 2003], motor: '2.5 TDI Fünfzylinder', ps: 102, ccm: 2461, zyl: 5, sprit: 'D', turbo: 1, steuer: 'Riemen', herkunft: 'eu',
    oel: 5.5, oelspez: 'VW 505 00', rad: 160, bolzen: 5, kerze: 0, scheibe: [24, 21], getriebe: '5-Gang', lvl: 2,
    typisch: 'Rost überall, zwei Zahnriemen, Traggelenke. Läuft trotzdem ewig.',
    farben: ['#3f7f86', '#f0ede2', '#8f2b26', '#2a4a7a'],
    L: 471, H: 194, wb: 292, fo: 83, R: 32.5, rim: 'steel', bumper: 'grey',
    body: [[8, 24, 5], [1, 34, 5], [0, 54, 5], [6, 60, 4], [8, 88, 8], [20, 98, 12], [70, 114, 18], [134, 178, 24], [180, 192, 40], [250, 194, 60], [440, 191, 16], [454, 182, 10], [464, 110, 8], [465, 58, 4], [471, 52, 4], [468, 26, 6]],
    glass: [[92, 116, 6], [138, 170, 12], [170, 178, 20], [440, 176, 10], [448, 122, 8]], pillars: [[192, 192, 10], [318, 318, 9]], doors: [98, 194, 320], belt: 104, slide: 1, trim: 62,
    front: [[8, 66], [10, 86], [26, 90], [28, 70]], rear: [[455, 66], [465, 66], [464, 106], [455, 106]],
  });
  add('t5', {
    marke: 'VW', name: 'T5 Multivan 2.5 TDI', jahr: [2003, 2006], motor: '2.5 TDI Pumpe-Düse, fünf Zylinder', ps: 131, ccm: 2461, zyl: 5, sprit: 'D', turbo: 1, steuer: 'Räder', herkunft: 'eu',
    oel: 7.4, oelspez: 'VW 506 01', rad: 180, bolzen: 5, kerze: 0, scheibe: [29.5, 26.5], getriebe: '6-Gang', lvl: 3,
    typisch: 'Elf Zahnräder statt Zahnriemen und Keilriemen. Wasserpumpe, die ins Motoröl leckt, Steckwelle rechts, Gummikupplungen der Nebentriebe, Notlauf vom Turbo.',
    farben: ['#aeb4b6', '#eceae1', '#2f4a6b', '#a3302a', '#5f6766'],
    L: 489, H: 195, wb: 300, fo: 89, R: 34.3, rim: 'steel',
    body: [[10, 24, 5], [2, 32, 6], [0, 54, 6], [4, 72, 8], [14, 92, 14], [86, 118, 18], [150, 180, 26], [205, 194, 46], [300, 197, 60], [450, 193, 16], [468, 182, 12], [480, 112, 10], [484, 62, 5], [489, 54, 5], [486, 28, 7]],
    glass: [[106, 118, 6], [158, 172, 14], [205, 182, 30], [452, 180, 12], [462, 124, 9]], pillars: [[212, 212, 10], [330, 330, 9]], doors: [108, 212, 332], belt: 110, slide: 1, trim: 64, heckheizung: 1,
    front: [[6, 70], [12, 92], [34, 100], [40, 84], [22, 70]], rear: [[470, 70], [482, 70], [478, 118], [468, 118]],
  });
  add('xantia', {
    marke: 'Citroën', name: 'Xantia 1.8i 16V', jahr: [1998, 2001], motor: '1.8 16V', ps: 110, ccm: 1761, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu', hydropneu: 1,
    oel: 4.75, oelspez: '10W-40', rad: 90, bolzen: 4, kerze: 25, scheibe: [20.5, 18.6], getriebe: '5-Gang', lvl: 2,
    typisch: 'Schwebt auf Öl und Stickstoff: Eine einzige Pumpe versorgt Federung, Bremse und Lenkhilfe. Müde Federkugeln, klickender Druckregler, undichte Rücklaufschläuche und Rost an der Leitung nach hinten.',
    farben: ['#3f6b5c', '#b9c0c2', '#2f4a72', '#7a2734', '#e6e6df'],
    L: 452, H: 140, wb: 274, fo: 95, R: 31, rim: 'cap',
    body: [[13, 20, 5], [4, 28, 7], [0, 46, 8], [3, 63, 7], [14, 73, 12], [66, 86, 40], [122, 97, 24], [190, 134, 30], [242, 140.5, 80], [330, 137, 60], [372, 130, 14], [420, 106, 12], [443, 103, 6], [447, 82, 8], [449, 62, 5], [452, 46, 7], [444, 21, 8]],
    glass: [[137, 96, 6], [194, 128, 15], [242, 134, 70], [330, 131, 50], [364, 125, 10], [396, 104, 8]], pillars: [[240, 234, 6], [334, 327, 6]], doors: [128, 242, 340], belt: 88, trim: 54,
    front: [[4, 61], [9, 71], [42, 80], [46, 73], [20, 62]], rear: [[422, 82], [446, 80], [444, 98], [420, 100]],
  });
  add('p206', {
    marke: 'Peugeot', name: '206 1.4', jahr: [2001, 2005], motor: '1.4 8V', ps: 75, ccm: 1361, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu',
    oel: 3, oelspez: '10W-40', rad: 90, bolzen: 4, kerze: 25, scheibe: [20.4, 18.5], getriebe: '5-Gang', lvl: 2,
    typisch: 'Die Hinterräder hängen an Schwingen auf Rollenlagern. Kommt Wasser hinein, stehen sie schief. Dazu ein Schaltgestänge, das aushakt, und eine Heckleuchte, die vollläuft.',
    farben: ['#8fb0c9', '#c9cdca', '#27477a', '#b23a2c', '#4a5f4e'],
    L: 383.5, H: 143, wb: 244.2, fo: 78, R: 28.7, rim: 'cap',
    body: [[12, 20, 5], [3, 28, 8], [0, 44, 10], [3, 58, 8], [14, 71, 12], [92, 99, 30], [158, 137, 30], [208, 143, 60], [300, 139, 26], [333, 131, 7], [364, 98, 9], [374, 88, 7], [380, 62, 7], [383.5, 48, 8], [376, 22, 8]],
    glass: [[111, 97, 6], [161, 131, 13], [208, 137, 54], [288, 134, 15], [317, 104, 9]], pillars: [[205, 199, 6], [272, 268, 5]], doors: [106, 208, 284], belt: 88, trim: 52,
    front: [[5, 60], [10, 71], [50, 87], [52, 80], [28, 65]], rear: [[361, 92], [373, 88], [379, 66], [368, 66], [358, 80]],
  });
  add('berlingo', {
    marke: 'Citroën', name: 'Berlingo 1.2 PureTech', jahr: [2015, 2018], motor: '1.2 PureTech Turbo', ps: 110, ccm: 1199, zyl: 3, sprit: 'B', turbo: 1, steuer: 'Riemen', rdks: 'abs', stopp: 1, herkunft: 'eu',
    oel: 3.5, oelspez: 'PSA B71 2312', rad: 90, bolzen: 4, kerze: 22, scheibe: [26, 24], getriebe: '5-Gang', lvl: 2,
    typisch: 'Der Zahnriemen läuft im Motoröl. Kurze Strecken lassen ihn aufquellen, und seine Krümel verstopfen das Sieb der Ölpumpe. Dazu zwei Schiebetüren, die von Rollen und Seilzügen leben.',
    farben: ['#dfe2e0', '#8c3a34', '#5f7384', '#b49c78', '#2f4a63'],
    L: 438, H: 180, wb: 273, fo: 92, R: 32.4, rim: 'cap', rails: [196, 408],
    body: [[12, 23, 5], [3, 31, 7], [0, 50, 8], [3, 70, 8], [13, 90, 14], [82, 114, 20], [150, 164, 26], [202, 177, 46], [290, 180, 60], [408, 177, 16], [424, 168, 12], [431, 110, 10], [434, 66, 5], [438, 56, 5], [435, 27, 7]],
    glass: [[104, 113, 6], [155, 158, 14], [204, 168, 30], [407, 166, 12], [418, 116, 9]], pillars: [[205, 205, 9], [316, 316, 9]], doors: [100, 206, 317], belt: 106, slide: 1, trim: 60,
    front: [[5, 70], [11, 90], [44, 103], [48, 89], [24, 74]], rear: [[425, 86], [433, 86], [430, 136], [420, 136]],
  });
  add('astra', {
    marke: 'Opel', name: 'Astra G 1.6 16V', jahr: [2000, 2004], motor: '1.6 16V Ecotec', ps: 100, ccm: 1598, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu',
    oel: 3.5, oelspez: 'dexos2 5W-30', rad: 110, bolzen: 4, kerze: 25, scheibe: [24, 21], getriebe: '5-Gang', lvl: 1,
    typisch: 'Zündmodul, verklebtes AGR-Ventil und verkokte Ölringe. Die Lenkhilfe hat ihre eigene elektrische Pumpe, und der ABS-Sensor steckt fest in der Radnabe.',
    statt: { 'rad.abs': 'rad.radlager', 'rad.nabe': 'rad.radlager', 'c:rad.nabe': 'c:rad.radlager' }, // Nabe, Lager und Sensor sind vorn ein einziges Teil
    farben: ['#3a5c86', '#c3c8c9', '#1f2428', '#7c2b33', '#5f7a6a'],
    L: 411, H: 142.5, wb: 260.6, fo: 79.1, R: 31, rim: '5',
    body: [[12, 20, 5], [3, 29, 8], [0, 47, 9], [3, 64, 7], [15, 78, 13], [100, 97, 28], [164, 136, 30], [224, 142.5, 76], [328, 137, 26], [354, 130, 6], [386, 100, 10], [396, 92, 7], [401, 72, 5], [409, 64, 6], [411, 44, 8], [402, 22, 8]],
    glass: [[118, 96, 6], [168, 130, 13], [226, 137, 58], [314, 133, 15], [340, 102, 8]], pillars: [[215, 209, 6], [301, 297, 5]], doors: [112, 219, 311], belt: 88, trim: 56,
    front: [[4, 62], [11, 75], [42, 85], [47, 80], [28, 65]], rear: [[380, 70], [401, 70], [396, 93], [387, 102], [378, 100]],
  });
  add('alfa147', {
    marke: 'Alfa Romeo', name: '147 1.6 Twin Spark', jahr: [2001, 2004], motor: '1.6 16V Twin Spark', ps: 120, ccm: 1598, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu', griffhoch: 1,
    oel: 4.4, oelspez: '10W-40', rad: 98, bolzen: 5, kerze: 25, scheibe: [22, 20.2], getriebe: '5-Gang', lvl: 2,
    typisch: 'Acht Zündkerzen für vier Zylinder. Der Nockenwellenversteller klappert nach dem Start wie ein Diesel, der Zahnriemen hält nur halb so lang wie versprochen, und vorn quietschen die oberen Querlenker, bis es regnet.',
    farben: ['#a81c26', '#1f2428', '#b9bfc3', '#2c4a74', '#5f7480'],
    L: 417, H: 144, wb: 254.6, fo: 92.1, R: 31.1, rim: 'loch',
    body: [[13, 20, 5], [4, 29, 8], [0, 47, 9], [2, 63, 8], [14, 77, 14], [104, 98, 28], [170, 137, 30], [228, 144, 76], [330, 138.5, 26], [357, 131, 6], [392, 104, 12], [405, 94, 8], [409, 75, 6], [415, 64, 6], [417, 44, 8], [408, 22, 8]],
    glass: [[122, 97, 6], [173, 131, 13], [230, 138, 58], [316, 134, 15], [346, 106, 7]], pillars: [[221, 215, 6], [308, 303, 7]], doors: [116, 223, 316], belt: 90,
    front: [[4, 62], [10, 75], [40, 86], [47, 81], [30, 66]], rear: [[386, 74], [409, 74], [405, 92], [395, 99], [383, 92]],
  });
  add('civic', {
    marke: 'Honda', name: 'Civic 1.6 VTi', jahr: [1996, 2000], motor: '1.6 16V DOHC VTEC', ps: 160, ccm: 1595, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'jp',
    oel: 4, oelspez: '10W-40', rad: 108, bolzen: 4, kerze: 18, scheibe: [21, 19], getriebe: '5-Gang', lvl: 2, linksrum: 1, hauptrelais: 1,
    statt: { 'c:kopf.kipp': 'c:kopf.stoessel', 'kopf.kipp': 'kopf.stoessel', 'motor.zspule': 'zvert.vspule' }, // die Schlepphebel tragen Einstellschrauben, und die Spule sitzt im Verteiler
    typisch: 'Dreht bis 8.000. Ab 5.600 schiebt der Öldruck eine schärfere Nocke dazu, und wehe, der Ölstand stimmt nicht. Zündspule und Zündmodul stecken im Verteiler, der Motor dreht links herum, und hinten rosten die Radläufe.',
    farben: ['#b3202c', '#c3c8ca', '#1d2124', '#27407a', '#e8e5da'],
    L: 418, H: 137.5, wb: 262, fo: 79, R: 29.8, rim: '5',
    body: [[12, 19, 5], [3, 28, 8], [0, 45, 9], [3, 58, 8], [16, 69, 12], [106, 92, 30], [167, 130, 30], [220, 137.5, 76], [316, 133.5, 26], [342, 127.5, 6], [381, 97, 10], [393, 89, 7], [399, 68, 5], [414, 61, 7], [418, 42, 8], [408, 21, 8]],
    glass: [[122, 92, 6], [172, 125.5, 13], [222, 132, 58], [314, 128, 15], [349, 98, 8]], pillars: [[232, 226, 7]], doors: [114, 236], belt: 86, trim: 53,
    front: [[5, 58], [12, 68], [47, 79], [51, 73], [30, 61]], rear: [[379, 71], [399, 70], [394, 88], [383, 94]],
  });
  add('panda', {
    marke: 'Fiat', name: 'Panda 1.2 4x4 Climbing', jahr: [2005, 2008], motor: '1.2 8V', ps: 60, ccm: 1242, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu', allrad: 1,
    oel: 2.8, oelspez: '10W-40', rad: 86, bolzen: 4, kerze: 25, scheibe: [22, 20.2], getriebe: '5-Gang', lvl: 2,
    typisch: 'Allrad mit einer Trommel voll Silikonöl vor der Hinterachse. Dazu müde Koppelstangen, und der hintere Achsträger rostet von innen.',
    farben: ['#c9a24a', '#4f6b52', '#d9dbd6', '#a33a2c', '#3f5f7c'],
    L: 357, H: 159, wb: 230.5, fo: 72, R: 29.8, rim: '5', bumper: 'black', radlauf: 1, trim: 56, rails: [118, 306],
    body: [[12, 26, 4], [3, 32, 6], [0, 52, 7], [2, 74, 6], [9, 91, 8], [24, 98, 10], [76, 108, 14], [126, 150, 14], [172, 158, 40], [240, 159.5, 70], [312, 157, 14], [330, 150, 5], [345, 108, 7], [350, 93, 5], [353, 60, 5], [357, 52, 5], [350, 30, 6]],
    glass: [[88, 107, 5], [130, 145, 10], [172, 151, 26], [302, 151, 12], [317, 144, 5], [329, 110, 7]], pillars: [[186, 184, 6], [276, 273, 8]], doors: [86, 186, 276], belt: 98,
    front: [[3, 68], [7, 88], [30, 97], [35, 88], [30, 72], [16, 67]], rear: [[340, 90], [351, 88], [338, 134], [330, 136]],
  });
  add('zafira', {
    marke: 'Opel', name: 'Zafira B 1.9 CDTI', jahr: [2005, 2008], motor: '1.9 CDTI', ps: 150, ccm: 1910, zyl: 4, sprit: 'D', turbo: 1, steuer: 'Riemen', herkunft: 'eu',
    oel: 4.3, oelspez: 'dexos2 5W-30', rad: 110, bolzen: 5, kerze: 0, scheibe: [25, 22], getriebe: '6-Gang', lvl: 2,
    typisch: 'Sieben Sitze und ein Sechsganggetriebe, dessen Lager im Deckel zu klein geraten sind. Dazu verkokte Drallklappen im Saugrohr.',
    statt: { 'rad.abs': 'rad.radlager', 'rad.nabe': 'rad.radlager', 'c:rad.nabe': 'c:rad.radlager' }, // Nabe, Lager und Sensor sind vorn ein einziges Teil
    farben: ['#7f8d96', '#2f3b46', '#c8cbc9', '#8a2f2c', '#43608a'],
    L: 446.7, H: 164, wb: 270.3, fo: 93, R: 31.6, rim: 'multi', trim: 50, rails: [196, 392],
    body: [[12, 21, 5], [3, 30, 8], [0, 48, 9], [2, 68, 7], [12, 84, 12], [94, 110, 24], [168, 155, 24], [240, 166, 80], [372, 162, 26], [412, 153, 7], [434, 110, 9], [441, 90, 6], [443, 58, 6], [446.7, 48, 6], [438, 23, 8]],
    glass: [[116, 109, 5], [172, 149, 14], [240, 158, 64], [374, 153, 14], [403, 145, 7], [415, 114, 9]], pillars: [[142, 160, 5], [226, 220, 7], [318, 315, 7]], doors: [116, 226, 322], belt: 97,
    front: [[4, 64], [9, 79], [52, 97], [58, 91], [30, 69]], rear: [[426, 92], [441, 89], [420, 142], [409, 144]],
  });
  add('clio', {
    marke: 'Renault', name: 'Clio II 1.2 16V', jahr: [2001, 2005], motor: '1.2 16V', ps: 75, ccm: 1149, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu',
    oel: 4.8, oelspez: '5W-40', rad: 90, bolzen: 4, kerze: 23, scheibe: [20, 17.7], getriebe: '5-Gang', lvl: 1,
    typisch: 'Auf jeder Kerze sitzt eine eigene Spule, aber immer zwei hängen in Reihe. Dazu der Geber am Schwungrad und eine schlechte Masse im Armaturenbrett.',
    farben: ['#3f6fa8', '#c5342c', '#d7d9d6', '#e0b23c', '#5b6a5c'],
    L: 381, H: 142, wb: 247.2, fo: 75, R: 29.2, rim: 'cap', trim: 50,
    body: [[12, 21, 5], [3, 29, 8], [0, 46, 10], [3, 62, 8], [14, 75, 13], [84, 96, 28], [150, 134, 30], [205, 141, 60], [288, 136, 26], [318, 126, 8], [352, 92, 10], [368, 82, 9], [376, 58, 7], [381, 46, 8], [373, 23, 8]],
    glass: [[104, 95, 6], [154, 128, 13], [205, 135, 52], [276, 131, 15], [300, 122, 7], [318, 100, 9]], pillars: [[198, 193, 6], [268, 264, 6]], doors: [98, 199, 270], belt: 87,
    front: [[4, 60], [10, 75], [40, 85], [45, 77], [24, 63]], rear: [[352, 64], [373, 62], [368, 81], [350, 86]],
  });
  add('sprinter', {
    marke: 'Mercedes-Benz', name: 'Sprinter 313 CDI', jahr: [2001, 2005], motor: '2.2 CDI', ps: 129, ccm: 2148, zyl: 4, sprit: 'D', turbo: 1, steuer: 'Kette', herkunft: 'eu', heck: 1, fracht: 1,
    oel: 7.5, oelspez: 'MB 229.3', rad: 190, bolzen: 5, kerze: 0, scheibe: [22, 19], getriebe: '5-Gang', lvl: 3,
    typisch: 'Paketwagen im Dauereinsatz. Vorn trägt eine einzige Blattfeder aus Kunststoff quer unter dem Motor, hinten sitzt eine Starrachse auf Blattfedern. Und unter den Injektoren wächst der Schwarze Tod.',
    farben: ['#f2f0e8', '#e0b52f', '#b9bfbf', '#35506e', '#a3372c'],
    L: 489, H: 235.5, wb: 300, fo: 86, R: 34.8, rim: 'steel', bumper: 'black', trim: 66,
    body: [[10, 26, 4], [2, 34, 6], [0, 60, 6], [3, 82, 6], [9, 103, 10], [58, 130, 14], [120, 210, 20], [162, 232, 28], [240, 236, 70], [456, 235, 18], [477, 230, 7], [484, 170, 50], [486, 62, 5], [489, 55, 5], [486, 30, 6]],
    glass: [[82, 134, 5], [126, 200, 12], [176, 208, 10], [180, 129, 7]], pillars: [], doors: [92, 190], belt: 124,
    front: [[4, 70], [10, 100], [30, 112], [40, 104], [34, 80], [20, 70]], rear: [[476, 84], [485, 84], [483, 136], [474, 136]],
  });
  add('e30', {
    marke: 'BMW', name: '320i E30', jahr: [1987, 1990], motor: '2.0 Reihensechser M20', ps: 129, ccm: 1991, zyl: 6, sprit: 'B', steuer: 'Riemen', herkunft: 'eu',
    oel: 4.25, oelspez: '10W-40', rad: 100, bolzen: 4, kerze: 30, scheibe: [22, 20.4], getriebe: '5-Gang', luefter: 'visko', lvl: 3, heck: 1,
    typisch: 'Sechs Zylinder, ein Zahnriemen und Ventilspiel, das man noch mit einem Haken einstellt. Dazu zwei kleine Akkus im Tacho, die auslaufen, und ein Hinterachsträger auf weichen Gummis.',
    farben: ['#a8231f', '#ecebe5', '#23272b', '#aeb0ac', '#2c4a74'],
    L: 432.5, H: 138, wb: 257, fo: 76.5, R: 30.4, rim: 'multi', trim: 53,
    body: [[14, 21, 5], [5, 27, 4], [0, 42, 3], [5, 50, 2], [3, 72, 3], [8, 78, 4], [122, 95, 12], [169, 131, 11], [212, 138, 46], [280, 137, 18], [328, 103, 12], [405, 99, 4], [413, 95, 3], [416, 54, 3], [432.5, 48, 4], [431, 31, 5], [421, 21, 6]],
    glass: [[133, 94, 4], [174, 127, 8], [212, 132, 40], [274, 131, 12], [303, 108, 5], [299, 98, 4]], pillars: [[246, 241, 7]], doors: [124, 247], belt: 84,
    front: [[4, 57], [4, 72], [11, 74], [12, 59]], rear: [[401, 66], [415, 65], [414, 88], [403, 90]],
  });
  add('ka', {
    marke: 'Ford', name: 'Ka 1.3i', jahr: [1997, 1998], motor: '1.3 Endura-E', ps: 60, ccm: 1299, zyl: 4, sprit: 'B', steuer: 'Kette', herkunft: 'eu',
    oel: 3.25, oelspez: '5W-30', rad: 85, bolzen: 4, kerze: 17, scheibe: [12, 10], getriebe: '5-Gang', lvl: 1,
    typisch: 'Rund wie ein Kiesel, darunter ein Motor mit Stoßstangen, der gern klappert. Rost am Tankstutzen und an den Schwellern, ein verkokter Leerlaufregler, und die Heizung kennt nur heiß.',
    farben: ['#3e63a6', '#b9bfc1', '#2f6b5e', '#b02a2c', '#4f4478'],
    L: 362, H: 138, wb: 244.8, fo: 68, R: 27.4, rim: 'cap', bumper: 'grey', radlauf: 1,
    body: [[10, 19, 5], [2, 28, 8], [0, 44, 9], [4, 58, 9], [22, 73, 16], [84, 94, 22], [138, 131, 22], [196, 138.5, 66], [262, 134, 36], [312, 114, 26], [342, 88, 14], [354, 66, 12], [362, 44, 9], [354, 21, 8]],
    glass: [[96, 95, 6], [142, 126, 12], [196, 132, 48], [252, 128, 20], [288, 112, 14], [282, 101, 8]], pillars: [[210, 204, 7]], doors: [90, 208], belt: 86,
    front: [[8, 58], [14, 68], [38, 77], [42, 70], [24, 59]], rear: [[334, 72], [350, 68], [345, 87], [332, 90]],
  });
  add('puchg', {
    marke: 'Puch', name: 'G 250 GD', jahr: [1987, 1990], motor: '2.5 Diesel OM 602', ps: 84, ccm: 2497, zyl: 5, sprit: 'D', steuer: 'Kette', herkunft: 'eu',
    oel: 6.5, oelspez: 'MB 229.1', rad: 130, bolzen: 5, kerze: 0, scheibe: [16, 13], getriebe: '5-Gang', luefter: 'visko', lvl: 3, heck: 1, rostet: 1,
    typisch: 'In Graz gebaut: Leiterrahmen, zwei starre Achsen, drei Kardanwellen und Sperren, die kaum einer benutzt, bis sie festsitzen. Vorn dreht sich alles um zwei verchromte Kugeln voller Fett.',
    farben: ['#59664a', '#ebe8de', '#7b2c25', '#33475a', '#b39a6b'],
    L: 411, H: 192, wb: 240, fo: 73, R: 36.6, rim: 'steel', bumper: 'black', stossoben: 69, sill: 50, rahmen: 1, starr: 1, blinkoben: [24, 112.5], reserve: [402, 104, 35],
    body: [[14, 46, 3], [2, 50, 3], [0, 66, 3], [9, 69, 2], [8, 106, 4], [14, 112, 5], [106, 118, 5], [133, 181, 8], [146, 190, 9], [250, 192, 90], [378, 189.5, 9], [386, 182, 5], [390, 112, 5], [391, 69, 3], [398, 66, 3], [397, 50, 3], [386, 46, 3]],
    glass: [[116, 121, 4], [140, 176, 6], [208, 179, 4], [208, 120, 4]], quarter: [[220, 120, 5], [220, 179, 6], [370, 177, 6], [375, 121, 5]], pillars: [], doors: [110, 214], belt: 113,
    front: [[8, 78], [8, 100], [18, 102], [20, 80]], round: [15, 90, 8], rear: [[380, 74], [390, 74], [389, 100], [380, 100]],
  });
  add('yaris', {
    marke: 'Toyota', name: 'Yaris 1.0 VVT-i', jahr: [1999, 2003], motor: '1.0 16V VVT-i', ps: 68, ccm: 998, zyl: 4, sprit: 'B', steuer: 'Kette', herkunft: 'jp',
    oel: 3.2, oelspez: '5W-30', rad: 103, bolzen: 4, kerze: 18, scheibe: [18, 16], getriebe: '5-Gang', lvl: 1,
    typisch: 'Tacho in der Mitte, als Leuchtziffern hinter einem Spiegel, und genau die werden dunkel. Der Rest hält ewig, wenn man Leerlaufventil, Kupplung und Rückleuchten im Auge behält.',
    farben: ['#b9bfc4', '#2f5d8c', '#b3262b', '#4b7a62', '#e2b93b'],
    L: 361.5, H: 150, wb: 237, fo: 72, R: 28.6, rim: 'cap',
    body: [[11, 20, 5], [3, 28, 8], [0, 46, 10], [4, 63, 9], [20, 79, 14], [76, 97, 24], [136, 141, 30], [198, 150, 64], [270, 146, 32], [314, 135, 14], [343, 101, 13], [353, 86, 9], [357, 64, 7], [361.5, 47, 8], [353, 22, 8]],
    glass: [[97, 98, 6], [143, 135, 13], [198, 143, 52], [258, 140, 18], [297, 130, 9], [313, 106, 9]], pillars: [[207, 202, 7]], doors: [92, 211], belt: 91,
    front: [[5, 64], [11, 80], [39, 92], [47, 84], [26, 66]], rear: [[334, 72], [355, 67], [349, 93], [331, 97]],
  });
  add('wj', {
    marke: 'Jeep', name: 'Grand Cherokee 4.7 V8', jahr: [2002, 2003], motor: '4.7 V8 SOHC', ps: 220, ccm: 4701, zyl: 8, sprit: 'B', steuer: 'Kette', herkunft: 'us', automatik: 1,
    oel: 5.7, oelspez: '10W-30', rad: 135, bolzen: 5, kerze: 27, scheibe: [26, 24.5], getriebe: '5-Gang-Automatik 545RFE', lvl: 3, heck: 1, luefter: 'oel',
    typisch: 'Bremsscheiben, die sich nach jedem Bergabfahren verziehen. Mischklappen, die im Heizungskasten brechen. Ein Verteilergetriebe, das in engen Kurven rubbelt, und ein Geber, der den ganzen Motorrechner lahmlegt.',
    farben: ['#2f4037', '#a9aca6', '#5a2328', '#20293a', '#d9d4c4'],
    L: 461, H: 177, wb: 269, fo: 83, R: 37, rim: '5', sill: 37, starr: 1, trim: 60, rails: [192, 404],
    body: [[15, 36, 6], [4, 43, 7], [0, 60, 7], [2, 76, 5], [4, 97, 8], [16, 107, 10], [118, 117, 18], [172, 165, 20], [240, 175, 80], [398, 171, 22], [424, 163, 9], [446, 119, 9], [450, 100, 6], [451, 74, 5], [461, 68, 5], [460, 47, 6], [447, 37, 7]],
    glass: [[134, 119, 5], [178, 159, 12], [240, 168, 66], [394, 164, 14], [416, 156, 8], [429, 121, 8]], pillars: [[231, 228, 8], [328, 328, 9]], doors: [126, 229, 328], belt: 108,
    front: [[4, 80], [6, 98], [30, 105], [36, 88], [22, 80]], rear: [[434, 78], [449, 78], [446, 112], [434, 112]],
  });
  add('v240', {
    marke: 'Volvo', name: '240 GL Kombi', jahr: [1985, 1986], motor: '2.3 B230F', ps: 116, ccm: 2316, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'eu',
    oel: 3.85, oelspez: '10W-40', rad: 115, bolzen: 5, kerze: 25, scheibe: [22, 20.4], getriebe: '4-Gang', schnellgang: 1, luefter: 'visko', vierkolben: 1, lvl: 2, heck: 1,
    typisch: 'Vier Gänge, und auf Knopfdruck am Schalthebel ein fünfter: der Schnellgang. Motor und Achsen halten ewig, die Kabel im Motorraum zerbröseln.',
    farben: ['#8fa6b4', '#e9e6db', '#6f2431', '#37513f', '#c6bd9f'],
    L: 479, H: 146, wb: 265, fo: 88, R: 30.7, rim: 'steel', bumper: 'gummi', chrome: 1, trim: 60,
    body: [[16, 22, 4], [8, 27, 4], [5, 34, 2], [0, 37, 3], [0, 55, 3], [7, 58, 2], [10, 62, 2], [10, 87, 3], [18, 92, 6], [139, 103, 7], [189, 140, 8], [250, 146, 46], [432, 145.5, 14], [452, 142, 6], [469, 103, 5], [471, 60, 2], [474, 58, 2], [479, 55, 3], [479, 37, 3], [473, 34, 2], [471, 27, 4], [462, 23, 4]],
    glass: [[153, 102.5, 3], [194, 135, 5], [250, 140, 44], [430, 139.5, 10], [446, 137, 4], [461, 105, 4]], pillars: [[247, 241, 7], [343, 338, 8]], doors: [139, 245, 346], belt: 90,
    front: [[9, 63], [10, 87], [28, 89], [31, 65]], rear: [[456, 62], [471, 61], [470, 98], [459, 100]],
  });
  add('passat', {
    marke: 'VW', name: 'Passat B6 Variant 2.0 TDI', jahr: [2005, 2008], motor: '2.0 TDI', ps: 140, ccm: 1968, zyl: 4, sprit: 'D', turbo: 1, steuer: 'Riemen', herkunft: 'eu', dsg: 1, elv: 1,
    oel: 4, oelspez: 'VW 507 00', rad: 120, bolzen: 5, kerze: 0, scheibe: [25, 22], getriebe: '6-Gang-DSG', lvl: 3,
    typisch: 'Parkbremse auf Knopfdruck, Schlüssel ohne Bart und zwei Kupplungen im Öl. Schwach sind die Sechskantwelle der Ölpumpe, das Lenkradschloss und die Mikroschalter in den Türen.',
    farben: ['#5d6a72', '#1f2a3a', '#a9afb2', '#22272a', '#6f6a5a'],
    L: 477, H: 152, wb: 271, fo: 95, R: 32, rim: 'multi', rails: [206, 412],
    body: [[14, 21, 5], [4, 31, 8], [0, 51, 9], [4, 73, 9], [17, 85, 10], [118, 104, 32], [188, 143, 32], [254, 150, 80], [408, 146, 30], [431, 140, 6], [460, 103, 10], [470, 90, 8], [474, 63, 8], [477, 44, 8], [468, 22, 8]],
    glass: [[140, 102, 6], [192, 137, 16], [254, 143, 60], [406, 138, 14], [430, 109, 8]], pillars: [[243, 236, 6], [330, 326, 6], [354, 352, 5]], doors: [132, 244, 342], belt: 91,
    front: [[5, 66], [10, 79], [48, 89], [50, 79], [20, 68]], rear: [[452, 80], [472, 77], [469, 94], [450, 98]],
  });
  add('golf4', {
    marke: 'VW', name: 'Golf IV 1.9 TDI', jahr: [2000, 2003], motor: '1.9 TDI Pumpe-Düse', ps: 101, ccm: 1896, zyl: 4, sprit: 'D', turbo: 1, steuer: 'Riemen', herkunft: 'eu',
    oel: 4.3, oelspez: 'VW 505 01', rad: 120, bolzen: 5, kerze: 0, scheibe: [22, 19], getriebe: '5-Gang', lvl: 2,
    typisch: 'Luftmassenmesser, klemmende Turboschaufeln, Fensterscheiben, die in die Tür fallen. Der Motor selbst hält ewig.',
    farben: ['#2c4a7c', '#b9bfc3', '#2f4a3c', '#1d2225'],
    L: 415, H: 144, wb: 251, fo: 87, R: 31, rim: '7',
    body: [[13, 21, 5], [4, 29, 7], [0, 46, 7], [1, 62, 5], [6, 74, 9], [20, 82, 14], [104, 98, 24], [164, 137, 26], [226, 144, 76], [330, 140, 26], [358, 133, 7], [391, 100, 8], [402, 90, 6], [406, 66, 5], [413, 60, 5], [415, 42, 6], [408, 22, 7]],
    glass: [[122, 97, 6], [168, 131, 13], [226, 137, 56], [314, 133, 15], [338, 100, 7]], pillars: [[213, 206, 6], [297, 293, 5]], doors: [115, 217, 306], belt: 88, trim: 57,
    front: [[4, 61], [8, 73], [35, 82], [40, 77], [30, 65]], rear: [[384, 72], [404, 70], [400, 91], [386, 95]],
  });
  add('e46', {
    marke: 'BMW', name: '325i E46', jahr: [2001, 2005], motor: '2.5 Reihensechser M54', ps: 192, ccm: 2494, zyl: 6, sprit: 'B', steuer: 'Kette', herkunft: 'eu',
    oel: 6.5, oelspez: 'BMW LL-01', rad: 120, bolzen: 5, kerze: 25, scheibe: [22, 20.4], getriebe: '5-Gang', lvl: 3, heck: 1,
    typisch: 'Harte Dichtringe in der Doppel-VANOS, die Klappe im Ansaugrohr, Kühlung aus Kunststoff. Und Risse, wo der Hinterachsträger sitzt.',
    farben: ['#27477a', '#aab1b5', '#1c2023', '#8e1d22'],
    L: 447, H: 141, wb: 272.5, fo: 75, R: 31.5, rim: '10',
    body: [[13, 20, 5], [4, 28, 7], [0, 46, 7], [2, 64, 5], [7, 75, 8], [118, 97, 26], [182, 133, 28], [244, 141, 66], [304, 136, 36], [368, 103, 28], [424, 98, 6], [434, 87, 7], [440, 64, 5], [447, 58, 6], [446, 40, 7], [438, 21, 7]],
    glass: [[138, 96, 6], [187, 128, 15], [244, 135, 56], [298, 130, 22], [333, 111, 9], [329, 101, 6]], pillars: [[234, 228, 6], [307, 301, 5]], doors: [129, 237, 324], belt: 83, trim: 54,
    front: [[3, 61], [7, 73], [39, 80], [42, 72], [20, 62]], rear: [[411, 74], [437, 71], [432, 88], [416, 92]],
  });
  add('niva', {
    marke: 'Lada', name: 'Niva 1.7i 4x4', jahr: [2010, 2014], motor: '1.7i', ps: 83, ccm: 1690, zyl: 4, sprit: 'B', steuer: 'Kette', herkunft: 'eu',
    oel: 3.75, oelspez: '10W-40', rad: 70, bolzen: 5, kerze: 35, scheibe: [10.9, 9.9], getriebe: '5-Gang', lvl: 2, heck: 1, allrad: 1, kasten: 'alt', rostet: 1,
    typisch: 'Ständiger Allrad mit Mitteldifferential, Sperre und Geländegängen. Ist das Verteilergetriebe nicht genau ausgerichtet, zittert der Boden unter den Sitzen. Das Reserverad liegt vorn auf dem Motor.',
    farben: ['#8f2d27', '#e6e4da', '#46603f', '#2f4d70', '#c1ae83'],
    L: 372, H: 164, wb: 220, fo: 70.5, R: 34.2, rim: 'steel', bumper: 'black', sill: 34,
    body: [[14, 34, 4], [3, 40, 4], [0, 55, 4], [6, 59, 3], [6, 97, 5], [13, 103, 6], [114, 111, 10], [155, 157, 13], [232, 164, 60], [318, 160, 14], [332, 153, 8], [357, 108, 6], [362, 60, 3], [372, 56, 4], [371, 41, 5], [360, 34, 4]],
    glass: [[126, 110, 5], [161, 152, 9], [226, 157, 8], [228, 107, 4]], quarter: [[240, 107, 4], [238, 157, 7], [316, 153, 10], [336, 109, 7]], pillars: [], doors: [122, 234], belt: 101, trim: 62,
    front: [[4, 74], [6, 97], [17, 99], [18, 74]], round: [10.5, 82, 7], rear: [[352, 64], [361, 64], [359, 90], [351, 90]],
  });
  add('jimny', {
    marke: 'Suzuki', name: 'Jimny 1.3 4x4', jahr: [2006, 2012], motor: '1.3 VVT', ps: 86, ccm: 1328, zyl: 4, sprit: 'B', steuer: 'Kette', herkunft: 'jp',
    oel: 4.2, oelspez: '5W-30', rad: 95, bolzen: 5, kerze: 25, scheibe: [10, 8], getriebe: '5-Gang', lvl: 2, heck: 1,
    typisch: 'Flatterndes Lenkrad, Allrad, der wegen eines rissigen Schlauchs nicht sperrt, Rost hinter den Scheinwerfern.',
    farben: ['#4f6b4a', '#c9ccca', '#9b2a24', '#d9b84a'],
    L: 366, H: 170, wb: 225, fo: 68, R: 33.5, rim: '5', sill: 42, rahmen: 1, starr: 1, radlauf: 1, reserve: [354, 92, 32],
    body: [[14, 38, 4], [3, 43, 5], [0, 60, 4], [6, 66, 3], [7, 92, 6], [13, 101, 7], [104, 109, 12], [143, 160, 12], [168, 169, 14], [240, 170.5, 40], [324, 168, 12], [333, 158, 7], [341, 108, 5], [343, 66, 3], [350, 62, 4], [349, 42, 5], [340, 38, 4]],
    glass: [[117, 110, 5], [150, 157, 8], [206, 160, 5], [206, 109, 4]], quarter: [[218, 109, 4], [218, 160, 7], [318, 157, 9], [327, 111, 7]], pillars: [], doors: [109, 211], belt: 103,
    front: [[7, 78], [7, 96], [22, 98], [30, 92], [26, 80]], round: [18, 86, 8], rear: [[336, 66], [343, 66], [341, 92], [336, 92]],
  });
  add('ram', {
    marke: 'Dodge', name: 'Ram 1500 5.7 HEMI', jahr: [2009, 2012], motor: '5.7 V8 HEMI VVT', ps: 390, ccm: 5654, zyl: 8, sprit: 'B', steuer: 'Kette', rdks: 'funk', herkunft: 'us',
    oel: 6.6, oelspez: 'MS-6395 5W-20', rad: 175, bolzen: 5, kerze: 18, scheibe: [28, 26.4], getriebe: '5-Gang-Automatik 545RFE', lvl: 4, heck: 1, automatik: 1,
    typisch: 'Tickt kalt: abgerissene Krümmerschrauben. Tickt warm: Rollenstößel. Dazu Traggelenke und das große Strommodul im Motorraum.',
    farben: ['#8c1f1c', '#1d2124', '#d9dcdc', '#30425a'],
    L: 582, H: 191, wb: 357, fo: 102, R: 40, rim: '5', sill: 46, rahmen: 1, bumper: 'chrom', chrome: 1, pritsche: 402,
    body: [[16, 40, 6], [4, 46, 6], [0, 60, 5], [3, 72, 4], [2, 104, 6], [8, 116, 9], [28, 122, 14], [152, 130, 18], [206, 180, 22], [272, 191, 70], [362, 187, 26], [386, 180, 12], [399, 131, 5], [406, 127, 3], [574, 127, 4], [577, 122, 4], [576, 74, 3], [582, 70, 4], [581, 52, 5], [570, 44, 6]],
    glass: [[168, 131, 6], [212, 175, 14], [270, 183, 60], [356, 180, 14], [378, 168, 10], [384, 134, 6]], pillars: [[268, 262, 9], [372, 366, 4]], doors: [158, 272, 384], belt: 126,
    front: [[5, 80], [5, 106], [14, 112], [34, 110], [30, 90]], rear: [[565, 82], [576, 82], [576, 118], [565, 118]],
  });
  add('w124', {
    statt: { 'tmodul.geber': 'tank.modul' }, // der Tankgeber ist ein ganzes Rohr, zerlegen lässt sich daran nichts
    marke: 'Mercedes', name: '250 D W124', jahr: [1989, 1993], motor: '2.5 Diesel Fünfzylinder', ps: 94, ccm: 2497, zyl: 5, sprit: 'D', steuer: 'Kette', herkunft: 'eu',
    oel: 7, oelspez: 'MB 229.1', rad: 110, bolzen: 5, kerze: 0, scheibe: [12, 10], getriebe: '5-Gang', lvl: 3, heck: 1,
    typisch: 'Fast alles läuft hier mit Unterdruck, sogar das Abstellen. Rost an Schwellern und Wagenheberaufnahmen. Der Motor überlebt meistens das Blech.',
    farben: ['#2f4358', '#a3a9a6', '#5d2129', '#e3d6ae'],
    L: 474, H: 143, wb: 280, fo: 84, R: 31.7, rim: 'gulli', chrome: 1, bumper: 'grey', trim: 53, bretter: 1,
    body: [[13, 21, 5], [4, 29, 6], [0, 44, 6], [1, 57, 4], [6, 62, 3], [9, 85, 4], [20, 90, 8], [127, 100, 13], [194, 137, 15], [250, 143, 60], [325, 139, 18], [394, 106, 13], [460, 101, 6], [467, 92, 5], [468, 62, 4], [474, 57, 5], [474, 40, 6], [465, 23, 7]],
    glass: [[145, 99, 5], [198, 131.5, 8], [252, 137, 40], [319, 133, 9], [353, 106, 5]], pillars: [[244, 238, 6], [330, 322, 4]], doors: [132, 243, 340], belt: 87,
    front: [[6, 64], [8, 84], [33, 88], [36, 67]], rear: [[442, 71], [467, 69], [466, 93], [444, 95]], stern: [17, 91],
  });
  add('s211', {
    marke: 'Mercedes', name: 'E 220 CDI T-Modell', jahr: [2003, 2005], motor: '2.2 CDI', ps: 150, ccm: 2148, zyl: 4, sprit: 'D', turbo: 1, steuer: 'Kette', herkunft: 'eu',
    oel: 6.5, oelspez: 'MB 229.5', rad: 130, bolzen: 5, kerze: 0, scheibe: [28, 25.4], getriebe: '5-Gang-Automatik 722.6', lvl: 4, heck: 1, automatik: 1, luftfeder: 1, sbc: 1,
    typisch: 'Hinten steht er auf Luft, und gebremst wird mit Strom. Beides altert und meldet sich dann in Rot. Der Diesel selbst schafft mit gutem Öl 400.000 Kilometer.',
    farben: ['#aeb4b6', '#26384b', '#1f2325', '#6d2430', '#8b8f7f'],
    L: 485, H: 150, wb: 285, fo: 85, R: 32.7, rim: '5', chrome: 1, rails: [206, 430],
    body: [[13, 21, 5], [4, 30, 8], [0, 49, 6], [3, 72, 7], [14, 84, 12], [62, 95, 40], [126, 102, 26], [192, 140, 26], [262, 149, 80], [414, 147, 26], [446, 141, 9], [470, 104, 12], [477, 88, 6], [480, 63, 5], [485, 54, 5], [484, 40, 6], [474, 23, 8]],
    glass: [[148, 101, 6], [197, 135, 15], [262, 143, 70], [420, 140, 12], [444, 109, 9]], pillars: [[250, 244, 6], [336, 331, 6], [376, 371, 5]], doors: [138, 250, 346], belt: 92, trim: 55,
    front: [[6, 63], [9, 77], [22, 86], [47, 91], [50, 82], [30, 70]], rear: [[452, 72], [479, 69], [474, 99], [456, 103]], stern: [16, 88],
  });
  add('duster', {
    marke: 'Dacia', name: 'Duster 1.5 dCi', jahr: [2010, 2013], motor: '1.5 dCi 110', ps: 110, ccm: 1461, zyl: 4, sprit: 'D', turbo: 1, steuer: 'Riemen', herkunft: 'eu',
    oel: 4.5, oelspez: 'RN0720 5W-30', rad: 105, bolzen: 5, kerze: 0, scheibe: [22.5, 19.8], getriebe: '6-Gang', lvl: 2,
    typisch: 'Pleuellager mögen keine langen Ölwechselabstände, die Hochdruckpumpe streut Späne, die Kugelgelenke leiden auf Feldwegen. Sonst ein ehrliches Auto.',
    farben: ['#7b6046', '#b4b8b6', '#8e2a26', '#34516b'],
    L: 431.5, H: 163, wb: 267, fo: 82, R: 34.3, rim: '10', sill: 28, trim: 47, rails: [178, 356],
    body: [[15, 29, 5], [5, 37, 7], [0, 53, 7], [2, 72, 6], [6, 92, 7], [20, 104, 12], [105, 115, 18], [163, 156, 20], [236, 163, 76], [352, 159, 24], [388, 152, 6], [410, 113, 10], [418, 101, 6], [421, 76, 5], [430, 70, 5], [431.5, 50, 6], [422, 32, 7]],
    glass: [[128, 114, 5], [169, 150, 11], [236, 157, 60], [358, 151, 11], [382, 122, 7]], pillars: [[222, 217, 7], [318, 323, 11]], doors: [118, 222, 317], belt: 104,
    front: [[5, 77], [8, 93], [38, 104], [44, 91], [24, 79]], rear: [[404, 79], [420, 77], [417, 105], [402, 109]],
  });
  add('forester', {
    marke: 'Subaru', name: 'Forester 2.0 X', jahr: [2002, 2005], motor: '2.0 Boxer', ps: 125, ccm: 1994, zyl: 4, sprit: 'B', steuer: 'Riemen', herkunft: 'jp',
    oel: 4, oelspez: '5W-30', rad: 100, bolzen: 5, kerze: 21, scheibe: [24, 22], getriebe: '5-Gang', lvl: 3, allrad: 1,
    typisch: 'Kopfdichtungen schwitzen unten am Boxer, die Viskokupplung rubbelt beim Einparken, hinten rosten die Dome. Dafür kommt er überall hin.',
    farben: ['#2f4a3c', '#b3b8b5', '#2b4468', '#7c2a27'],
    L: 445, H: 159, wb: 252.5, fo: 91, R: 33.4, rim: '7', sill: 27, bumper: 'grey', trim: 51, bretter: 1, rails: [184, 384],
    body: [[14, 29, 5], [4, 38, 6], [0, 53, 6], [1, 66, 5], [5, 88, 5], [17, 97, 8], [114, 106, 12], [172, 150, 14], [240, 157, 80], [380, 156, 22], [411, 151, 5], [430, 106, 8], [437, 97, 5], [439, 67, 5], [444, 63, 4], [445, 47, 6], [437, 32, 7]],
    glass: [[131, 102, 5], [177, 145, 9], [240, 151, 60], [390, 149, 9], [410, 104, 6]], pillars: [[234, 230, 7], [330, 328, 7]], doors: [120, 235, 328], belt: 97,
    front: [[3, 71], [5, 87], [36, 94], [45, 90], [43, 76]], rear: [[422, 70], [438, 69], [435, 101], [420, 104]],
  });
  add('zoe', {
    marke: 'Renault', name: 'Zoe Q210', jahr: [2013, 2015], laden: 'bug', griffhoch: 1, klar: 1, motor: 'Elektro, Frontantrieb', ps: 88, ccm: 0, zyl: 0, sprit: 'E', steuer: '', rdks: 'funk', herkunft: 'eu', hv: 360,
    oel: 0, oelspez: '', rad: 105, bolzen: 4, kerze: 0, scheibe: [22, 19.8], getriebe: '1-Gang', lvl: 3,
    typisch: 'Lager im Motor, Ladegerät und Ladedose. Und was an jedem Kleinwagen altert: Traggelenke, Federn, Trommeln hinten.',
    farben: ['#7fb0c4', '#e4e7e6', '#33383d', '#5d3b61'],
    L: 408, H: 156, wb: 259, fo: 84, R: 31, rim: 'multi',
    body: [[13, 20, 5], [3, 30, 8], [0, 50, 10], [3, 72, 10], [17, 87, 14], [80, 107, 30], [154, 148, 38], [214, 156, 80], [318, 150, 40], [350, 144, 5], [372, 112, 12], [392, 94, 9], [403, 78, 10], [408, 56, 7], [407, 36, 6], [396, 22, 8]],
    glass: [[106, 107, 5], [160, 144, 16], [216, 149, 70], [306, 143, 14], [334, 120, 7], [326, 113, 6]], pillars: [[218, 212, 7], [298, 294, 5]], doors: [106, 220, 312], belt: 100,
    front: [[7, 70], [12, 82], [44, 97], [56, 96], [48, 85], [26, 73]], rear: [[374, 91], [400, 83], [397, 98], [380, 107]],
  });
  add('rx8', {
    marke: 'Mazda', name: 'RX-8', jahr: [2003, 2008], motor: '1.3 Wankel, zwei Läufer', ps: 231, ccm: 1308, zyl: 2, sprit: 'B', steuer: '', herkunft: 'jp', wankel: 1,
    oel: 3.5, oelspez: '5W-30', rad: 103, bolzen: 5, kerze: 16, scheibe: [24, 22], getriebe: '6-Gang', lvl: 3, heck: 1, freestyle: 1, kiemen: 1, klar: 1,
    typisch: 'Müde Zündspulen, wenig Kompression im Alter, und er säuft ab, wenn man ihn kalt nur umparkt. Öl verbrennt er mit Absicht.',
    farben: ['#b3222b', '#2a4d8c', '#c4c8cb', '#1e2124', '#7d8388'],
    L: 443, H: 134, wb: 270, fo: 82, R: 33, rim: '5',
    body: [[12, 18, 5], [3, 27, 8], [0, 42, 10], [4, 57, 10], [20, 71, 18], [86, 90, 30], [146, 95, 24], [216, 130, 26], [252, 134, 60], [306, 127, 40], [374, 101, 26], [424, 98, 6], [434, 90, 6], [440, 62, 6], [443, 50, 7], [435, 21, 8]],
    glass: [[152, 94, 5], [213, 124, 14], [252, 128, 46], [290, 123, 18], [316, 103, 7]], pillars: [[249, 246, 6]], doors: [139, 246, 300], belt: 88,
    front: [[7, 59], [13, 71], [40, 81], [50, 79], [38, 68], [20, 60]], rear: [[410, 74], [437, 72], [432, 91], [413, 92]],
  });

  add('smart', {
    marke: 'Smart', name: 'fortwo 0.7 Turbo', jahr: [2003, 2006], motor: '0.7 Turbo im Heck', ps: 61, ccm: 698, zyl: 3, sprit: 'B', turbo: 1, steuer: 'Kette', herkunft: 'eu',
    oel: 3.1, oelspez: 'MB 229.3', rad: 110, bolzen: 3, kerze: 22, scheibe: [9, 8], getriebe: '6-Gang automatisiert', lvl: 3, heck: 1, heckmotor: 1, boden: 1, softip: 1, absaugen: 1, zelle: '#b9c1c4',
    typisch: 'Schaltet selbst und zeigt manchmal nur drei Striche. Die Entlüftung vom Motor klemmt und verbrennt Ventile, der Krümmer am Turbo reißt, und Wasser tropft auf den Sicherungskasten.',
    farben: ['#e8b820', '#c8332b', '#2f5f9e', '#e9e9e4', '#33383b'],
    L: 250, H: 155, wb: 181, fo: 35, R: 28.5, rim: '6', sill: 24,
    body: [[9, 21, 5], [2, 30, 7], [0, 46, 9], [3, 62, 10], [9, 78, 14], [30, 93, 18], [46, 100, 10], [98, 147, 26], [150, 155, 70], [208, 150, 16], [228, 145, 10], [240, 104, 10], [247, 84, 7], [250, 60, 8], [249, 36, 8], [241, 21, 6]],
    glass: [[56, 101, 5], [101, 141, 14], [136, 148, 30], [150, 148, 8], [150, 105, 6]], quarter: [[176, 107, 6], [177, 147, 5], [208, 143.5, 10], [223, 139, 8], [229, 110, 8]], pillars: [], doors: [50, 157], belt: 96,
    front: [[6, 66], [9, 79], [27, 90], [36, 88], [31, 74], [17, 65]], rear: [[241, 70], [250, 68], [246, 99], [237, 101]],
  });
  add('trabant', {
    marke: 'Trabant', name: '601 S', jahr: [1983, 1984], motor: '0.6 Zweitakt, luftgekühlt', ps: 26, ccm: 594, zyl: 2, sprit: 'B', steuer: '', herkunft: 'eu', zweitakt: 1, duro: 1,
    oel: 0, oelspez: 'Zweitaktöl 1:50', rad: 65, bolzen: 4, kerze: 25, scheibe: [0, 0], getriebe: '4-Gang', lvl: 2,
    typisch: 'Zwei Zylinder, zwei Zündspulen, zwei Unterbrecher, und das Öl schwimmt im Benzin. Die Haut ist aus Kunststoff und rostet nie, das Gerippe darunter schon.',
    farben: ['#b9d0d4', '#e6dfc8', '#9fae93', '#c9b48e', '#a9b0b2'], chrome: 1, bumper: 'schiene',
    L: 355, H: 144, wb: 202, fo: 70, R: 29, rim: 'steel',
    body: [[12, 23, 4], [3, 30, 5], [0, 44, 4], [4, 56, 6], [4, 71, 9], [15, 82, 14], [54, 88, 30], [93, 93, 10], [130, 139, 12], [172, 143.5, 60], [222, 142.5, 50], [249, 137, 14], [285, 98, 9], [330, 96, 14], [350, 95, 4], [350, 58, 4], [354, 46, 4], [352, 32, 5], [344, 23, 4]],
    glass: [[108, 95, 5], [136, 131, 8], [180, 136, 30], [241, 133, 8], [270, 99, 6]], pillars: [[208, 205, 6]], doors: [103, 208], belt: 91,
    front: [[4, 60], [4, 76], [16, 78], [16, 60]], round: [10, 69, 8.5], rear: [[343, 63], [351, 63], [351, 88], [343, 88]],
  });

  // ---------- Zeichnen ----------
  const f = (n) => Math.round(n * 10) / 10;
  /** Polygonzug mit abgerundeten Ecken; closed=false lässt die Enden offen. */
  function path(pts, closed = true) {
    const n = pts.length; let d = '';
    for (let i = 0; i < n; i++) {
      const [x, y, r = 0] = pts[i];
      const p = pts[(i + n - 1) % n], q = pts[(i + 1) % n];
      if (!closed && (i === 0 || i === n - 1)) { d += `${i ? 'L' : 'M'}${f(x)} ${f(-y)}`; continue; }
      const lp = Math.hypot(p[0] - x, p[1] - y) || 1, lq = Math.hypot(q[0] - x, q[1] - y) || 1;
      const a = Math.min(r, lp * .48), b = Math.min(r, lq * .48);
      d += `${i ? 'L' : 'M'}${f(x + (p[0] - x) / lp * a)} ${f(-(y + (p[1] - y) / lp * a))}Q${f(x)} ${f(-y)} ${f(x + (q[0] - x) / lq * b)} ${f(-(y + (q[1] - y) / lq * b))}`;
    }
    return d + (closed ? 'Z' : '');
  }
  const mix = (hex, to, t) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const m = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    return `#${((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1)}`;
  };

  /** Rad, Mittelpunkt 0/0. */
  function wheel(R, style = '5', flat = false, bolts = 5) {
    const r = R * .69, M = '#d3d8da', D = '#8e979c', K = '#24282b';
    let s = `<circle r="${R}" fill="#1c1f21"/><circle r="${f(R * .95)}" fill="none" stroke="#33383b" stroke-width="1"/><circle r="${f(r)}" fill="${K}"/>`;
    const rays = (n, fn) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${f(i * 360 / n)})">${fn(i)}</g>`).join('');
    s += `<circle r="${f(r * .8)}" fill="#6b7276"/><circle r="${f(r * .74)}" fill="#565d61"/>`; // Bremsscheibe hinter der Felge
    if (style === 'kaefer') { // Stahlfelge mit Schlitzen und gewölbter Chromkappe
      return s.replace(/<circle r="[^"]*" fill="#6b7276".*$/, '') + `<circle r="${f(r)}" fill="#c9cfd1"/><circle r="${f(r * .93)}" fill="#aeb7ba"/>` + rays(12, () => `<ellipse cy="${f(-r * .76)}" rx="${f(r * .07)}" ry="${f(r * .1)}" fill="${K}"/>`)
        + `<circle r="${f(r * .56)}" fill="#e6ebec" stroke="${D}" stroke-width=".9"/><circle r="${f(r * .4)}" fill="#cfd7d9"/><path d="M${f(-r * .38)} ${f(-r * .2)}A${f(r * .43)} ${f(r * .43)} 0 0 1 ${f(r * .2)} ${f(-r * .38)}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle r="${f(r)}" fill="none" stroke="${M}" stroke-width="1.8"/>`;
    }
    if (style === 'ente') // Stahlfelge mit drei Muttern
      return s.replace(/<circle r="[^"]*" fill="#6b7276".*$/, '') + `<circle r="${f(r)}" fill="#c3cacc"/><circle r="${f(r * .86)}" fill="#aab3b6"/><circle r="${f(r * .62)}" fill="#c9d0d2" stroke="${D}" stroke-width=".8"/><circle r="${f(r * .26)}" fill="#8f999d" stroke="${D}" stroke-width=".8"/>` + rays(3, () => `<circle cy="${f(-r * .43)}" r="${f(r * .09)}" fill="${K}"/>`) + `<circle r="${f(r)}" fill="none" stroke="${M}" stroke-width="1.6"/>`;
    if (style === 'steel' || style === 'cap') {
      s += `<circle r="${f(r)}" fill="${style === 'cap' ? M : '#aeb5b8'}"/>` + rays(style === 'cap' ? 10 : 8, () => `<ellipse cy="${f(-r * .74)}" rx="${f(r * (style === 'cap' ? .1 : .13))}" ry="${f(r * .1)}" fill="${K}"/>`);
      s += `<circle r="${f(r * .5)}" fill="${style === 'cap' ? '#e4e8e9' : '#c4cacc'}" stroke="${D}" stroke-width=".8"/>`;
    } else if (style === 'multi') s += rays(14, () => `<path d="M-1.1 0L-1.5 ${f(-r)}H1.5L1.1 0Z" fill="${M}"/>`);
    else if (style === '10') s += rays(5, () => `<path d="M-1 0L-4.6 ${f(-r)}h3L0 ${f(-r * .3)}L1.6 ${f(-r)}h3L1 0Z" fill="${M}"/>`);
    else if (style === 'turbo') s += `<circle r="${f(r)}" fill="#a9b1b5"/>` + rays(9, () => `<path d="M0 ${f(-r * .3)}Q${f(r * .22)} ${f(-r * .6)} ${f(r * .08)} ${f(-r * .92)}L${f(r * .3)} ${f(-r * .86)}Q${f(r * .32)} ${f(-r * .55)} 0 ${f(-r * .3)}Z" fill="${K}"/>`);
    else if (style === 'gulli') s += `<circle r="${f(r)}" fill="#b9c0c3"/><circle r="${f(r * .55)}" fill="#c9cfd1" stroke="${D}" stroke-width=".6"/>` + rays(15, () => `<circle cy="${f(-r * .78)}" r="${f(r * .095)}" fill="${K}"/>`);
    else if (style === 'loch') s += `<circle r="${f(r)}" fill="#c3cace"/><circle r="${f(r * .9)}" fill="#cfd6d9"/>` + rays(5, () => `<circle cy="${f(-r * .6)}" r="${f(r * .255)}" fill="${K}" stroke="${D}" stroke-width=".9"/>`);
    else if (style === '6') s += rays(6, () => `<path d="M-2.600 0L-3.800 ${f(-r)}H3.800L2.600 0Z" fill="${M}"/>`);
    else if (style === '7') s += rays(7, () => `<path d="M-2.2 0L-2.9 ${f(-r)}H2.9L2.2 0Z" fill="${M}"/>`);
    else s += rays(5, () => `<path d="M-3 0L-4.4 ${f(-r)}H4.4L3 0Z" fill="${M}"/>`);
    s += `<circle r="${f(r)}" fill="none" stroke="${M}" stroke-width="1.8"/><circle r="${f(r * .3)}" fill="${M}"/>`;
    s += rays(bolts, () => `<circle cy="${f(-r * .19)}" r="1" fill="#5a6165"/>`) + `<circle r="${f(r * .09)}" fill="${D}"/>`;
    return flat ? `<g transform="translate(0 ${f(R * .1)}) scale(1.04 .9)">${s}</g>` : s;
  }

  /** Lackverlauf von Dach bis Schweller, matt ohne Glanzkante. */
  const verlauf = (c, col, id, matt) => `<linearGradient id="${id}" x1="0" y1="${-c.H}" x2="0" y2="0" gradientUnits="userSpaceOnUse">${(matt ? [[0, '#ffffff', .12], [.5, col, 0], [1, '#0c1014', .22]] : [[0, '#ffffff', .28], [.36, '#ffffff', .1], [.5, col, 0], [.74, '#0c1014', .12], [1, '#0c1014', .34]]).map(([o, z, t]) => `<stop offset="${o}" stop-color="${mix(col, z, t)}"/>`).join('')}</linearGradient>`;
  /** Unterkante der Karosserie zwischen den Rädern, und wie viel höher sie liegt als bei einem gewöhnlichen Auto */
  const schwelle = (c) => c.sill || (c.jeep ? 42 : 20), hub = (c) => (c.jeep ? 0 : schwelle(c) - 20);
  /** Wo das Blech hinten aufhört. Ein Reserverad an der Hecktür zählt nur zur Länge des Autos */
  const ende = (c) => Math.max(...c.body.map((q) => q[0]));
  /** Stoßstangen ohne Lack: Farbe und Oberkante. Beim Pick-up ist die hintere nur ein kurzes Stück hinter der Bordwand. stange = schmales Profil frei vor den Kotflügeln (Käfer), schiene = ein Band aus Blech von tief bis hoch vor dem Lack (Trabant) */
  const STOSS = { black: { farbe: '#2a2e31', hoch: 54, matt: true }, grey: { farbe: '#6e7578', hoch: 58, matt: true }, chrom: { farbe: '#bcc5c8', hoch: 72, matt: false }, stange: { farbe: '#d5dcde', hoch: 51, matt: false }, gummi: { farbe: '#2a2e31', hoch: 56, tief: 36, matt: true }, schiene: { farbe: '#b4bdc0', hoch: 49, tief: 38, matt: false } };
  /** Hoch gebaute Autos nennen die Oberkante selbst (stossoben, in Zentimetern über dem Boden) */
  const stoss = (c) => (STOSS[c.bumper] ? { ...STOSS[c.bumper], hoch: c.stossoben || STOSS[c.bumper].hoch } : null);
  /** Farbe der Außenspiegel: meist wie das Auto, sonst wie die Stoßstange */
  const spiegelfarbe = (c, col) => ({ black: '#2a2e31', gummi: '#2a2e31', stange: '#d5dcde', schiene: '#d5dcde' }[c.bumper] || col);
  const nebel = (c, op = .35) => `<rect x="6" y="${-38 - hub(c)}" width="14" height="5" rx="2.5" fill="#0c1014" opacity="${op}"/>`;
  const strahler = (c) => (c.pritsche ? '' : `<rect x="${ende(c) - 20}" y="${-36 - hub(c)}" width="13" height="4" rx="2" fill="#b3231f" opacity=".8"/>`);
  /** Planke aus Kunststoff unten an den Türen, vom Schweller bis zur Zierleiste. Sie hat die Farbe der Stoßstangen */
  const planke = (c, x, b) => `<rect x="${x}" y="${-c.trim}" width="${b}" height="${c.trim - schwelle(c) - 5}" fill="${STOSS[c.bumper].farbe}"/><path d="M${x} ${-c.trim + 1}h${b}" stroke="#c3cacd" stroke-width="1.4"/><path d="M${x} ${-c.trim + 13}h${b}" stroke="#0c1014" stroke-width="1" opacity=".25"/>`;
  /** Luftschlitz hinter dem Vorderrad mit dem Seitenblinker darüber (RX-8) */
  function kiemen(c, col) {
    const x = c.fo + c.R + 4.5;
    return `<path d="M${x + 4} -61q7 -2 11 1l-2 12q-4 3 -9 2z" fill="${mix(col, '#0c1014', .72)}"/><path d="M${x + 5} -56h9M${x + 4.6} -52h9" stroke="${mix(col, '#0c1014', .4)}" stroke-width="1.1"/><rect x="${x + 4}" y="-65.500" width="8" height="2.600" rx="1.300" fill="#e8912c"/>`;
  }
  /** Dekorstreifen, Lichtkante, Schulterlinie, dunkler Schweller, Leisten */
  function kanten(c, col, matt) {
    const xf = c.fo, xr = c.fo + c.wb, arch = c.R + 4.5, sill = schwelle(c); let s = '';
    if (c.stripe && !matt) s += `<path d="M${xf + arch + 4} -34H${xr - arch - 4}v5H${xf + arch + 4}Z" fill="#f2f2ee" opacity=".85"/>`;
    if (!matt) s += `<path d="M0 ${-c.belt + 9}Q${c.L / 2} ${-c.belt - 1} ${c.L} ${-c.belt + 7}" stroke="${mix(col, '#ffffff', .5)}" stroke-width="1.3" fill="none" opacity=".75"/>`;
    s += `<path d="M0 ${-c.belt + 11}Q${c.L / 2} ${-c.belt + 1} ${c.L} ${-c.belt + 9}V${-c.belt + 24}H0Z" fill="#0c1014" opacity=".07"/>`;
    s += `<rect x="0" y="${-sill - 9}" width="${c.L}" height="12" fill="#0c1014" opacity=".3"/>`;
    if (c.kiemen) s += kiemen(c, col);
    if (c.trim && !matt) s += c.bretter ? planke(c, 0, c.L) : `<rect x="0" y="${-c.trim}" width="${c.L}" height="6" fill="#2b2f32"/>`;
    return s;
  }

  /** Die Sicherheitszelle vom Smart: Stahl in eigener Farbe. Sichtbar sind Schweller, die breite Säule hinter der Tür mit dem Lufteinlass und alles rund um die Fenster. Der Rest ist angeschraubter Kunststoff. */
  const ZELLE = 'M-6 -170H262V-104H178Q179 -84 182 -64L186 -10H44V-37H144Q157 -37 158 -50L157 -94Q157 -101 150 -101L54 -98H-6Z';
  const zelle = (c, id) => `<path d="${ZELLE}" fill="url(#${id})" stroke="${mix(c.zelle, '#0c1014', .5)}" stroke-width="1.1"/><path d="M163 -67q6 -2 11 0l1 17q-6 3 -11 1z" fill="#23282b"/><path d="M164 -62h10M164.400 -57.500h10M164.800 -53h9.600" stroke="${mix(c.zelle, '#0c1014', .3)}" stroke-width="1"/>`;

  /** Pritsche eines Pick-ups: Spalt zur Kabine und Kunststoff auf der Bordwand */
  const pritsche = (c, col) => {
    const x = c.pritsche, h = c.belt + 1, e = ende(c) - 7;
    return `<path d="M${x} ${-h - 1}V${-c.sill - 2}" stroke="#15181a" stroke-width="3"/><path d="M${x + 5} ${-h}H${e}" stroke="#23282b" stroke-width="3.4" stroke-linecap="round"/><path d="M${x + 6} ${-h + 34}H${e - 14}" stroke="${mix(col, '#ffffff', .3)}" stroke-width="1" opacity=".5"/>`;
  };
  /** Schwarze Kunststoffkanten um die Radausschnitte eines Geländewagens */
  const radlauf = (c) => { const R = c.R, a = R + 4.5, sill = schwelle(c) - 4; return [c.fo, c.fo + c.wb].map((x) => `<path d="M${f(x - a - 6)} ${-sill}L${f(x - a - 3)} ${-R - 6}Q${f(x - a * .9)} ${f(-R - a * .98)} ${f(x - a * .42)} ${f(-R - a - 4)}H${f(x + a * .42)}Q${f(x + a * .9)} ${f(-R - a * .98)} ${f(x + a + 3)} ${-R - 6}L${f(x + a + 6)} ${-sill}Z" fill="#2a2f32"/>`).join(''); };

  /** Umrisse der Teile, die beim Käfer außen angeschraubt sind: frei stehende Kotflügel, dazwischen das Trittbrett, davor und dahinter die Stoßstangen. voll = Kotflügel ohne Radausschnitt */
  function anbauten(c, voll) {
    const R = c.R, a = R + 4.5, xr = c.fo + c.wb, v = (n) => f(c.fo + n), h = (n) => f(xr + n), rad = (x) => (voll ? '' : `H${x(a)}V${-R}A${a} ${a} 0 0 0 ${x(-a)} ${-R}V-29`);
    const stange = (x) => `M${x + 4.5} -51H${x + 19.5}Q${x + 24} -51 ${x + 24} -46.5V-45Q${x + 24} -40.5 ${x + 19.5} -40.5H${x + 4.5}Q${x} -40.5 ${x} -45V-46.5Q${x} -51 ${x + 4.5} -51Z`;
    if (c.ente) return {
      kotfl: `M${v(-45)} -36C${v(-50)} -58 ${v(-40)} -84 ${v(-10)} -88C${v(18)} -91 ${v(36)} -74 ${v(45)} -54C${v(49)} -44 ${v(53)} -38 ${v(58)} -35V-29${rad(v)}H${v(-38)}Q${v(-44)} -30 ${v(-45)} -36Z`,
      kotflh: `M${h(-41)} -30C${h(-41)} -58 ${h(-28)} -80 ${h(4)} -82C${h(32)} -83 ${h(54)} -66 ${h(62)} -40Q${h(63)} -31 ${h(55)} -30Z`, stoss: stange(0), stossh: stange(c.L - 24),
    };
    return {
      kotfl: `M${v(-63)} -39C${v(-68)} -58 ${v(-64)} -80 ${v(-46)} -88C${v(-22)} -98 ${v(16)} -92 ${v(33)} -62C${v(38)} -50 ${v(43)} -40 ${v(52)} -35V-29${rad(v)}H${v(-52)}Q${v(-61)} -30 ${v(-63)} -39Z`,
      kotflh: `M${h(-52)} -29V-35C${h(-46)} -40 ${h(-44)} -50 ${h(-40)} -62C${h(-28)} -92 ${h(14)} -98 ${h(40)} -84C${h(58)} -74 ${h(65)} -56 ${h(63)} -40Q${h(62)} -30 ${h(54)} -29${rad(h)}Z`,
      tritt: `M${v(46)} -35.5H${h(-46)}V-27.5H${v(46)}Z`, stoss: stange(0), stossh: stange(c.L - 24),
    };
  }
  /** Eines dieser Teile als Zeichnung. o: {farbe, matt, auf: Zeichnung über dem Lack} */
  function anbau(c, id, o = {}) {
    const d = anbauten(c)[id], col = o.farbe || c.farben[0], xr = c.fo + c.wb;
    if (id === 'tritt') return `<path d="${d}" fill="#23282b"/><path d="M${c.fo + 50} -33.500H${xr - 50}" stroke="#c3cacd" stroke-width="1.600"/>`;
    if (/stoss/.test(id)) { const x = id === 'stoss' ? 0 : c.L - 24; return `<path d="${d}" fill="${STOSS.stange.farbe}" stroke="#7d8a90" stroke-width=".8"/><path d="M${x + 4} -48h16" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/><path d="M${x + 4} -43h16" stroke="#8b989d" stroke-width="1.300" stroke-linecap="round" opacity=".7"/>`; }
    const u = `b${++uid}`, x = id === 'kotfl' ? c.fo : xr, [x0, y0, x1, y1, x2, y2, x3, y3] = (c.ente ? { kotfl: [-41, 62, -34, 78, -14, 85, 12, 82], kotflh: [-33, 62, -24, 76, 6, 79, 34, 71] } : { kotfl: [-56, 74, -48, 88, -12, 96, 16, 78], kotflh: [-30, 76, -16, 94, 26, 94, 48, 72] })[id];
    const lauf = (o.matt ? [[0, '#ffffff', .06], [1, '#0c1014', .24]] : [[0, '#ffffff', .1], [.3, '#0c1014', .1], [1, '#0c1014', .34]]).map(([q, z, t]) => `<stop offset="${q}" stop-color="${mix(col, z, t)}"/>`).join('');
    return `<defs><linearGradient id="${u}" x1="0" y1="-94" x2="0" y2="-29" gradientUnits="userSpaceOnUse">${lauf}</linearGradient>${o.auf ? `<clipPath id="${u}c"><path d="${d}"/></clipPath>` : ''}</defs><path d="${d}" fill="url(#${u})" stroke="${mix(col, '#0c1014', .5)}" stroke-width="1.600"/>${o.auf ? `<g clip-path="url(#${u}c)">${o.auf}</g>` : ''}`
      + (o.matt ? '' : `<path d="M${f(x + x0)} ${-y0}C${f(x + x1)} ${-y1} ${f(x + x2)} ${-y2} ${f(x + x3)} ${-y3}" fill="none" stroke="${mix(col, '#ffffff', .45)}" stroke-width="2.600" stroke-linecap="round" opacity=".8"/>`);
  }
  /** Name des Teils in o.ohne und sein Umriss, in der Reihenfolge, in der sie übereinander liegen */
  const ANBAU = [['tritt', 'tritt'], ['kv', 'kotfl'], ['kh', 'kotflh'], ['sv', 'stoss'], ['sh', 'stossh']];

  let uid = 0;
  /** Fuge zwischen Haube und Kotflügel als Bogen [Tür, Stützpunkt, Scheinwerfer], so hoch, dass über dem Radlauf genug Blech bleibt */
  const FUGE = {};
  function fuge(c) {
    if (c.fuge) return c.fuge; if (FUGE[c.id]) return FUGE[c.id];
    const p = new Path2D(path(c.body)), t = document.createElement('canvas').getContext('2d'), oben = (x) => { for (let y = c.H; y > c.R; y -= .5) if (t.isPointInPath(p, x, -y)) return y; return c.belt; };
    const lx = c.round ? c.round[0] + c.round[2] * .8 : Math.max(...c.front.map((q) => q[0])), ly = c.round ? c.round[1] + c.round[2] * .7 : Math.max(...c.front.filter((q) => q[0] > lx - 3).map((q) => q[1]));
    const S = [c.doors[0], c.belt - 1], E = [lx - 2, ly], u = (S[0] - c.fo) / (S[0] - E[0]), y = Math.min(oben(c.fo) - 5.5, Math.max(S[1] + (E[1] - S[1]) * u + 1.5, 2 * c.R + 4.5 + 13));
    return (FUGE[c.id] = [S, [(S[0] + E[0]) / 2, (y - (1 - u) ** 2 * S[1] - u * u * E[1]) / (2 * u * (1 - u))], E].map((q) => q.map((z) => Math.round(z * 10) / 10)));
  }
  /** Auto als SVG-Gruppe. Boden bei y = 0, Front links. o: {farbe, ohneRad: 'v'|'h', platt, auf: Zeichnung über dem Lack, ohne: Liste aus lv, lh, spiegel, griff1, griff2, beim Käfer auch kv, kh (Kotflügel), sv, sh (Stoßstangen) und tritt} */
  function draw(id, o = {}) {
    const c = C[id], col = o.farbe || c.farben[0], u = `c${++uid}`, fehlt = (x) => !!o.ohne && o.ohne.includes(x);
    const xf = c.fo, xr = c.fo + c.wb, R = c.R, sill = schwelle(c);
    const seam = mix(col, '#0c1014', .5);
    const body = path(c.body), arch = R + 4.5;
    let s = `<defs>${verlauf(c, col, u + 'b')}
<linearGradient id="${u}g" x1="0" y1="${-c.H}" x2="0" y2="${-c.belt}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3a4a52"/><stop offset="1" stop-color="#8fa5ac"/></linearGradient>
<clipPath id="${u}c"><path d="${body}"/></clipPath><clipPath id="${u}w"><path d="${path(c.glass)}${c.quarter ? path(c.quarter) : ''}"/></clipPath></defs>`;
    // Unterboden
    s += `<rect x="${xf - 10}" y="${-sill - 6}" width="${c.wb + 20}" height="${c.jeep ? 12 : 12}" rx="3" fill="#202427"/>`;
    s += `<path d="${body}" fill="url(#${u}b)"/><g clip-path="url(#${u}c)">`;
    if (c.roof) s += `<path d="M0 ${-c.H - 5}H${c.L}V${c.soft ? -c.belt - 9 : -c.glass[1][1] + 1}H0Z" fill="${c.roof}"/>`;
    s += kanten(c, col);
    if (c.zelle) s += `<defs>${verlauf(c, c.zelle, u + 'z')}</defs>` + zelle(c, u + 'z');
    const st = stoss(c);
    if (st && st.tief) s += [[-5, xf - arch - 2], [xr + arch + 2, c.L + 5]].map(([x0, x1]) => `<rect x="${f(x0)}" y="${-st.hoch}" width="${f(x1 - x0)}" height="${st.hoch - st.tief}" rx="2.5" fill="${st.farbe}" stroke="#6d777b" stroke-width=".7"/><path d="M${f(x0 + 4)} ${-st.hoch + 2.6}H${f(x1 - 4)}" stroke="#fff" stroke-width="1.8" opacity=".75"/><path d="M${f(x0 + 4)} ${-st.tief - 2.4}H${f(x1 - 4)}" stroke="#6d777b" stroke-width="1.2" opacity=".6"/>`).join('');
    else if (st && !c.kotfluegel) s += `<path d="M-5 0V${-st.hoch}H${xf - arch + 6}V0ZM${c.pritsche ? ende(c) - 28 : xr + arch - 6} 0V${-st.hoch}H${c.L + 5}V0Z" fill="${st.farbe}"/>${c.bumper === 'chrom' ? `<path d="M0 ${-st.hoch + 5}H${xf - arch}M${ende(c) - 27} ${-st.hoch + 5}H${c.L}" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M-5 0V${-sill - 5}H${xf}V0ZM${ende(c) - 28} 0V${-sill - 7}H${c.L + 5}V0Z" fill="#30373a"/>` : ''}`;
    s += '</g>';
    // Fenster
    s += `<path d="${path(c.glass)}" fill="url(#${u}g)"/>`;
    if (c.quarter) s += `<path d="${path(c.quarter)}" fill="url(#${u}g)"/>`;
    s += `<g clip-path="url(#${u}w)">`;
    const gx = c.glass[0][0], gw = c.glass[c.glass.length - 1][0] - gx;
    s += `<path d="M${gx + gw * .1} ${-c.belt + 10}L${gx + gw * .36} ${-c.H}h${gw * .12}L${gx + gw * .22} ${-c.belt + 10}ZM${gx + gw * .56} ${-c.belt + 10}L${gx + gw * .8} ${-c.H}h${gw * .05}L${gx + gw * .61} ${-c.belt + 10}Z" fill="#fff" opacity=".16"/>`;
    // Kopfstützen
    c.doors.slice(0, 2).forEach((d, i) => { const hx = (c.doors[i + 1] || d + 100) - 20; s += `<rect x="${hx - 12}" y="${-c.belt - 21}" width="11" height="13" rx="4" fill="#232a2e" opacity=".6"/><rect x="${hx - 16}" y="${-c.belt - 7}" width="17" height="30" rx="5" fill="#232a2e" opacity=".6"/>`; });
    c.pillars.forEach(([a, b, w]) => { s += `<path d="M${a - w / 2} ${-c.belt + 6}L${b - w / 2} ${-c.H}h${w}L${a + w / 2} ${-c.belt + 6}Z" fill="#1d2226"/>`; });
    s += `</g><path d="${path(c.glass)}${c.quarter ? path(c.quarter) : ''}" fill="none" stroke="${c.chrome ? '#d9dedf' : '#1d2226'}" stroke-width="1.6"/>`;
    if (c.ente) s += `<path d="M${c.glass[0][0] + 9} ${-c.belt - 21}H${c.pillars[0][0] - 4}" stroke="${c.chrome ? '#d9dedf' : '#1d2226'}" stroke-width="2.2"/><g clip-path="url(#${u}c)">` + [172, 222, 272].map((x) => `<path d="M${x} ${-c.H - 1}q5 8 4 17" fill="none" stroke="#23282b" stroke-width="1.2" opacity=".8"/>`).join('') + '</g>'; // vorn klappt die untere Hälfte vom Fenster hinauf; Nähte im Rolldach
    // Türfugen und Griffe
    const top = (x) => { const g = c.glass; for (let i = 1; i < g.length; i++) if (x >= g[i - 1][0] && x <= g[i][0]) return g[i - 1][1] + (g[i][1] - g[i - 1][1]) * (x - g[i - 1][0]) / (g[i][0] - g[i - 1][0]); return c.belt; };
    c.doors.forEach((x, i) => {
      if (c.zelle && i) return;
      const last = i === c.doors.length - 1, nearRear = last && xr - arch < x + 14;
      const end = nearRear ? `Q${x} ${-c.belt + 34} ${f(xr - arch - 4)} ${-sill - 14}L${f(xr - arch - 8)} ${-sill - 9}` : `V${-sill - 9}`;
      s += `<path d="M${x} ${-(last || !i ? c.belt - 2 : c.belt + 2)}${end}" fill="none" stroke="${seam}" stroke-width="1"/>`;
    });
    if (!c.zelle) s += `<path d="M${c.doors[0]} ${-sill - 9}H${Math.min(c.doors[c.doors.length - 1], xr - arch - 8)}" stroke="${seam}" stroke-width="1"/>`;
    for (let i = 1; i < c.doors.length; i++) if (fehlt(`griff${i}`) || (c.freestyle && i === 2)) continue; else if (c.griffhoch && i === 2) s += `<rect x="${c.pillars[1][0] + 5}" y="${-c.belt - 17}" width="17" height="4.400" rx="2.200" fill="#4a5359" stroke="#1d2226" stroke-width=".8"/>`; else s += `<rect x="${c.slide && i === 2 ? c.doors[1] + 7 : c.doors[i] - 21}" y="${-c.belt + 9}" width="14" height="3.6" rx="1.8" fill="${c.chrome ? '#e6eaeb' : mix(col, '#0c1014', .3)}"/>`;
    if (c.slide) s += `<path d="M${c.doors[2]} ${-c.belt + 14}H${c.L - 26}" stroke="${seam}" stroke-width="1.6"/>`;
    if (c.pritsche) s += pritsche(c, col);
    // Haubenfuge
    if (!c.jeep) s += `<path d="${((q) => `M${q[2].join(' -')}Q${q[1].join(' -')} ${q[0].join(' -')}`)(fuge(c))}" fill="none" stroke="${seam}" stroke-width=".9" opacity=".8"/>`;
    if (c.laden !== 'bug' && !c.kotfluegel && !c.zweitakt) s += `<rect x="${xr + R * .6}" y="${-c.belt + 8}" width="11" height="11" rx="2.5" fill="none" stroke="${seam}" stroke-width=".8"/>`;
    if (c.kotfluegel) { const da = anbauten(c); s += ANBAU.filter(([k, id]) => da[id] && !fehlt(k) && !(c.ente && id === 'kotflh')).map(([, id]) => anbau(c, id, { farbe: col })).join(''); }
    // Lampen
    const L = (p, fill, st) => `<path d="${path(p.map((q) => [q[0], q[1], 3]))}" fill="${fill}" stroke="${st}" stroke-width=".8"/>`;
    if (fehlt('lv')) s += c.kotfluegel && fehlt('kv') ? '' : c.round ? `<ellipse cx="${c.round[0]}" cy="${-c.round[1]}" rx="${c.round[2] * .8}" ry="${c.round[2]}" fill="#1d2225"/>` : L(c.front, '#1d2225', '#1d2225');
    else if (c.round) s += `<ellipse cx="${c.round[0]}" cy="${-c.round[1]}" rx="${c.round[2] * .8}" ry="${c.round[2]}" fill="#eef4f4" stroke="${c.chrome || c.jeep ? '#c5cccf' : seam}" stroke-width="2"/><ellipse cx="${c.round[0] - 1}" cy="${-c.round[1]}" rx="${c.round[2] * .4}" ry="${c.round[2] * .55}" fill="#bccbd0"/>`;
    else s += L(c.front, '#e9f1f2', '#7d8a90') + `<path d="${path(c.front.map((q) => [q[0] * .6 + c.front[1][0] * .4, q[1] * .6 + c.front[2][1] * .4 - 3, 2]))}" fill="#b6c7cd"/>`;
    const innen = (p, k) => { const m = [0, 1].map((i) => p.reduce((t, q) => t + q[i], 0) / p.length); return p.map((q) => [m[0] + (q[0] - m[0]) * k, m[1] + (q[1] - m[1]) * k]); };
    s += fehlt('lh') ? (c.kotfluegel && fehlt('kh') ? '' : L(c.rear, '#1d2225', '#1d2225')) : c.klar ? L(c.rear, '#dde7eb', '#7d8a90') + L(innen(c.rear, .55), '#c8322b', '#8f1d19') : L(c.rear, '#b3231f', '#6b1512');
    if (c.lit !== undefined || o.licht) s += `<path d="M${c.front[0][0]} ${-c.front[0][1] - 6}L-150 -20V-110Z" fill="#fff3b8" opacity=".35"/>`;
    if (c.blinkoben) s += `<rect x="${c.blinkoben[0]}" y="${-c.blinkoben[1] - 6.5}" width="11" height="7" rx="1.6" fill="#e8912c" stroke="${seam}" stroke-width=".8"/>`; // Puch G: Blinker oben auf dem Kotflügel
    // Nebelleuchte, Blinker
    if (c.zweitakt) s += `<rect x="3" y="-57" width="9" height="5.5" rx="2" fill="#e8912c" stroke="${seam}" stroke-width=".7"/>`;
    else if (!c.jeep && !c.kotfluegel && c.bumper !== 'gummi') s += nebel(c) + strahler(c);
    // Spiegel
    const mx = c.doors[0] + 14;
    if (!fehlt('spiegel')) s += `<path d="M${mx} ${-c.belt - 9}q-1 -12 9 -12h7q5 0 5 6v4q0 4 -5 4h-10z" fill="${spiegelfarbe(c, col)}" stroke="${seam}" stroke-width=".8"/>`;
    if (c.stern) s += `<path d="M${c.stern[0]} ${-c.stern[1]}v-3" stroke="#c5cccf" stroke-width="1.4"/><circle cx="${c.stern[0]}" cy="${-c.stern[1] - 6}" r="3" fill="none" stroke="#c5cccf" stroke-width="1.1"/><path d="M${c.stern[0]} ${-c.stern[1] - 6}v-3m0 3l2.6 1.5m-2.6 -1.5l-2.6 1.5" stroke="#c5cccf" stroke-width=".9"/>`;
    if (c.rails) s += `<path d="M${c.rails[0]} ${-c.H + 2}q4 -5 9 -5H${c.rails[1] - 9}q6 0 9 5" fill="none" stroke="#50585c" stroke-width="2.6"/>`;
    if (c.soft && !c.jeep) s += `<path d="M${c.doors[1]} ${-c.belt - 9}h34" stroke="#101214" stroke-width="2"/>`;
    // Radhäuser
    const hoch = sill - 3 - R, breit = Math.sqrt(Math.max(0, arch * arch - hoch * hoch));
    const A = (x) => (hoch > 0 ? `<path d="M${f(x - breit)} ${-sill + 3}A${arch} ${arch} 0 0 1 ${f(x + breit)} ${-sill + 3}Z" fill="#15181a"/>` : `<path d="M${f(x - arch)} ${-sill + 3}V${-R}A${arch} ${arch} 0 0 1 ${f(x + arch)} ${-R}V${-sill + 3}Z" fill="#15181a"/>`);
    if (c.jeep) {
      s += `<path d="M${xf - 50} -78Q${xf - 46} -92 ${xf - 26} -92H${xf + 24}Q${xf + 44} -92 ${xf + 56} -50L${xf + 48} -48Q${xf + 38} -82 ${xf + 20} -84H${xf - 24}Q${xf - 40} -84 ${xf - 44} -76Z" fill="#23272a"/><path d="M${xr - 48} -56Q${xr - 36} -90 ${xr - 18} -90H${xr + 24}Q${xr + 40} -90 ${xr + 46} -72L${xr + 40} -70Q${xr + 34} -82 ${xr + 22} -82H${xr - 16}Q${xr - 30} -82 ${xr - 40} -54Z" fill="#23272a"/>`;
      s += `<path d="M${xf - 38} -42V-70Q${xf - 34} -82 ${xf - 22} -83H${xf + 20}Q${xf + 34} -82 ${xf + 44} -48V-40ZM${xr - 40} -42L${xr - 34} -60Q${xr - 26} -81 ${xr - 14} -81H${xr + 22}Q${xr + 34} -80 ${xr + 38} -66V-42Z" fill="#15181a"/>`;
      s += `<rect x="0" y="-60" width="16" height="13" rx="3" fill="#2a2e31"/><rect x="350" y="-60" width="14" height="13" rx="3" fill="#2a2e31"/><g transform="translate(366 -92)"><ellipse rx="11" ry="36" fill="#1c1f21"/><ellipse cx="3" rx="6" ry="24" fill="#33383b"/></g>`;
    } else {
      if (c.radlauf) s += radlauf(c);
      s += A(xf) + A(xr);
      if (c.fender) s += [xf, xr].map((x) => `<path d="M${x - arch - 7} -34A${arch + 7} ${arch + 5} 0 0 1 ${x + arch + 7} -34" fill="none" stroke="${mix(col, '#ffffff', .22)}" stroke-width="2.4"/>`).join('');
      else if (!c.radlauf) { const h = Math.max(0, sill - R), w = Math.sqrt(arch * arch - h * h); s += [xf, xr].map((x) => `<path d="M${f(x - w)} ${-R - h}A${arch} ${arch} 0 0 1 ${f(x + w)} ${-R - h}" fill="none" stroke="${mix(col, '#ffffff', .25)}" stroke-width="1" opacity=".7"/>`).join(''); }
    }
    if (c.reserve) s += `<g transform="translate(${c.reserve[0]} ${-c.reserve[1]})"><rect x="-12" y="-9" width="12" height="18" rx="2" fill="#23282b"/><ellipse rx="10" ry="${c.reserve[2]}" fill="#1c1f21"/><ellipse cx="3" rx="6" ry="${f(c.reserve[2] * .68)}" fill="#33383b"/></g>`;
    if (o.auf) s += o.auf;
    const hub = (x, trommel) => `<g transform="translate(${x} ${-R})"><circle r="${R * .55}" fill="#8b9296"/><circle r="${R * .52}" fill="#a5adb1"/><circle r="${R * .22}" fill="#5a6266"/><circle r="4" fill="#33393c"/>${trommel ? '' : `<path d="M${R * .2} ${-R * .5}a${R * .55} ${R * .55} 0 0 1 ${R * .3} ${R * .9}l-6 -4a${R * .3} ${R * .3} 0 0 0 -3 ${-R * .55}z" fill="#c0392f"/>`}</g>`;
    [[xf, 'v'], [xr, 'h']].forEach(([x, k]) => { s += o.ohneRad === k || o.ohneRad === 'vh' ? hub(x, Trommel.hat(c) && (k === 'h' || schlicht(c))) : `<g transform="translate(${x} ${-R})">${wheel(R, c.rim, o.platt === k, c.bolzen)}</g>`; });
    if (c.ente && !fehlt('kh')) s += anbau(c, 'kotflh', { farbe: col }); // Bei der Ente deckt er das halbe Hinterrad zu
    return s;
  }

  /** Bildausschnitt für kleine Bilder. Alle Autos erscheinen im selben Maßstab, nur für überlange wird er weiter */
  const ausschnitt = (c) => { const b = Math.max(520, c.L + 22), h = Math.round(b * 210 / 520); return `-10 ${10 - h} ${b} ${h}`; };

  /* Reifengröße ab Werk, vorn. Dahinter zwei, die nicht passen: eine auf anderer Felge und eine auf derselben Felge mit flacherer Flanke, die dreht sich bei gleichem Tempo schneller.
     Belegt sind die Größen von Fabia, T5, Xantia, Zoe, RX-8, Smart, Jimny, Ram, S211 und Duster, die übrigen sind aus dem Gedächtnis. */
  const REIFEN = {
    golf2: '175/70 R13, 185/60 R14, 175/50 R13', ente: '125/80 R15, 145/70 R14, 135/65 R15', kaefer: '155/80 R15, 165/70 R14, 145/65 R15', golf7: '205/55 R16, 195/65 R15, 205/45 R16', corsa: '185/70 R14, 185/65 R15, 185/60 R14', fabia: '165/70 R14, 185/60 R15, 165/60 R14', fiat500: '175/65 R14, 185/55 R15, 185/50 R14', panda: '185/65 R14, 175/65 R15, 175/60 R14', zafira: '205/55 R16, 225/45 R17, 195/50 R16', clio: '175/65 R14, 185/55 R15, 165/55 R14', sprinter: '225/70 R15 C, 195/70 R15 C, 235/65 R16 C', e30: '195/65 R14, 185/70 R14, 205/50 R16', ka: '155/70 R13, 165/65 R13, 145/80 R13', puchg: '205 R16, 215/80 R16, 7.50 R16', yaris: '155/80 R13, 165/70 R14, 175/65 R14', wj: '245/70 R16, 225/75 R16, 235/65 R17',
    twingo: '155/70 R13, 155/65 R14, 175/50 R13', focus: '205/55 R16, 195/65 R15, 205/45 R16', a4: '225/50 R17, 225/55 R16, 215/45 R17', e90: '205/55 R16, 225/45 R17, 205/45 R16', w204: '205/55 R16, 225/45 R17, 205/45 R16', octavia: '205/55 R16, 225/45 R17, 205/45 R16', superb: '215/55 R17, 235/45 R18, 205/55 R17',
    v70: '195/65 R15, 205/55 R16, 195/55 R15', mini: '175/65 R15, 195/55 R16, 175/55 R15', mx5: '185/60 R14, 195/50 R15, 185/50 R14', p911: '235/40 R18, 235/35 R19, 225/35 R18', prius: '195/65 R15, 215/45 R17, 195/55 R15', ptcruiser: '205/55 R16, 195/65 R15, 205/45 R16',
    c300: '225/60 R18, 215/65 R17, 225/50 R18', voyager: '215/65 R16, 215/70 R15, 215/55 R16', mustang: '235/55 R17, 235/50 R18, 235/45 R17', wrangler: '225/75 R15, 225/70 R16, 235/60 R15', model3: '235/45 R18, 235/40 R19, 225/40 R18', t4: '195/70 R15, 205/55 R16, 195/60 R15',
    t5: '215/65 R16, 235/55 R17, 215/55 R16', xantia: '185/65 R15, 175/70 R14, 185/55 R15', p206: '175/65 R14, 165/70 R13, 175/50 R14', astra: '185/65 R15, 175/70 R14, 185/55 R15', alfa147: '185/65 R15, 185/60 R14, 195/50 R15', civic: '195/55 R15, 205/45 R16, 195/45 R15', v240: '185/70 R14, 195/60 R15, 175/65 R14', passat: '215/55 R16, 235/45 R17, 205/55 R16', berlingo: '205/65 R15, 195/65 R15, 215/55 R16', golf4: '195/65 R15, 205/55 R16, 195/55 R15', e46: '205/55 R16, 225/45 R17, 205/45 R16', jimny: '205/70 R15, 215/75 R16, 205/60 R15', niva: '185/75 R16, 215/65 R16, 195/65 R15', ram: '265/70 R17, 275/60 R20, 265/60 R17',
    w124: '195/65 R15, 205/55 R16, 195/55 R15', s211: '225/55 R16, 245/45 R17, 205/50 R16', duster: '215/65 R16, 205/70 R15, 215/55 R16', forester: '215/60 R16, 205/70 R15, 205/50 R16', zoe: '195/55 R16, 185/65 R15, 195/45 R16', rx8: '225/45 R18, 225/55 R16, 225/35 R18',
    smart: '145/65 R15, 175/65 R14, 165/50 R15', trabant: '145/80 R13, 155/70 R14, 145/65 R13',
  };
  Object.entries(REIFEN).forEach(([id, r]) => { C[id].reif = r.split(', '); });

  window.CARS = C;
  /** Motor im Heck unter einem eigenen Deckel, wie beim Käfer und beim 911. Beim Smart liegt er unter dem Kofferraumboden: Hinten bleibt es eine Heckklappe, und vorn gibt es nur zwei kleine Serviceklappen. */
  window.motordeckel = (c) => !!(c && c.heckmotor && !c.boden);
  /** Käfer und Trabant: von Luft gekühlt, rundum Trommelbremsen ohne Verstärker, Scheiben in Gummi, kaum Kabel */
  window.schlicht = (c) => !!(c.luftkuehl || c.zweitakt || c.ente);
  /** Sitzt der Kühlerlüfter auf der Wasserpumpe? Dann gibt es an ihm nichts, wo Strom hinkommt. */
  window.visko = (c) => c.luefter === 'visko';
  /** Den Kühlerlüfter treibt ein Elektromotor. Sonst treibt ihn der Riemen über eine Viskokupplung ('visko') oder ein Ölmotor ('oel') */
  window.stromluefter = (c) => !c.luefter;
  window.CarArt = { fuge, draw, wheel, path, mix, f, verlauf, kanten, schwelle, hub, ende, stoss, spiegelfarbe, anbauten, anbau, nebel, strahler, radlauf, planke, ausschnitt, kiemen, zelle, ZELLE };
})();

/** Reifendruck in bar, vorn und hinten. Beim Käfer sitzt der Motor hinten, darum gehört dort deutlich mehr hinein als vorn. */
window.Luft = (() => {
  const EIGEN = { ente: [1.4, 1.8], kaefer: [1.2, 1.8], trabant: [1.4, 1.4], smart: [2, 2.5] }, soll = (c) => EIGEN[c.id] || [2.3, 2.3], bar = (v) => v.toFixed(1).replace('.', ','), gleich = (c) => soll(c)[0] === soll(c)[1];
  return { soll, bar, gleich, gut: (c) => (gleich(c) ? `Alle vier ${bar(soll(c)[0])} bar.` : `Vorne beide ${bar(soll(c)[0])} bar, hinten beide ${bar(soll(c)[1])} bar.`),
    /** Vorne links verliert Luft */
    platt: (c) => (gleich(c) ? `Vorne links ${soll(c)[0] < 2 ? '0,5' : '1,1'} bar, die anderen drei ${bar(soll(c)[0])} bar.` : `Vorne links 0,4 bar, vorne rechts ${bar(soll(c)[0])} bar, hinten beide ${bar(soll(c)[1])} bar.`) };
})();
