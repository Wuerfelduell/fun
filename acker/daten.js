/* Alle festen Zahlen: Kulturen, Böden, Felder, Maschinen, Mittel, Handbuch.
   Hoftage: 0 = 1. August. Phasen: [Hoftag, BBCH]; Werte über 365 liegen im nächsten Hofjahr. */
(() => {
  const D = {};
  D.MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  /* ober/tief: Speicher in mm (Krume, Wurzelraum). sick: Anteil, der an einem Tag versickert. */
  D.BODEN = {
    sand: { name: 'lehmiger Sand', ober: 28, tief: 105, sick: .55, guete: .82, nmin: [18, 34], kalk: .2, farbe: ['#a98257', '#8d6a45', '#6d5034'] },
    lehm: { name: 'sandiger Lehm', ober: 42, tief: 175, sick: .34, guete: 1, nmin: [35, 60], kalk: .12, farbe: ['#8f6843', '#73502f', '#573a22'] },
    loess: { name: 'Lößlehm', ober: 48, tief: 220, sick: .3, guete: 1.1, nmin: [45, 78], kalk: .12, farbe: ['#87623c', '#69492c', '#4e341f'] },
    ton: { name: 'toniger Lehm', ober: 45, tief: 160, sick: .17, guete: .98, nmin: [38, 66], kalk: .1, farbe: ['#7d5f49', '#5f4636', '#453227'] },
  };

  /* Umriss in Kartenkoordinaten; die Kante vom ersten zum zweiten Punkt gibt die Fahrtrichtung vor. */
  D.FELDER = [
    { id: 'hof', name: 'Hinterm Hof', ha: 4.2, boden: 'loess', ph: 6.7, form: [[22, 150], [138, 126], [150, 206], [92, 222], [28, 224]] },
    { id: 'sand', name: 'Sandbreite', ha: 5.6, boden: 'sand', ph: 5.7, form: [[180, 122], [338, 98], [346, 192], [262, 206], [216, 200]] },
    { id: 'bach', name: 'Am Bach', ha: 3.6, boden: 'ton', ph: 6.9, form: [[16, 262], [112, 246], [146, 300], [148, 338], [24, 356]] },
    { id: 'kirche', name: 'Kirchweg', ha: 6.4, boden: 'lehm', ph: 6.3, pacht: 380, form: [[200, 256], [342, 236], [348, 334], [206, 344]] },
    { id: 'lang', name: 'Lange Äcker', ha: 7.8, boden: 'loess', ph: 6.6, pacht: 520, form: [[18, 392], [252, 374], [262, 440], [150, 458], [22, 460]] },
    { id: 'galgen', name: 'Galgenberg', ha: 8.9, boden: 'lehm', ph: 5.9, pacht: 320, form: [[52, 34], [296, 16], [316, 78], [66, 106]] },
  ];

  /* saat: [frühestens, spätestens, am besten]. ertrag/n: Bezugswerte der Düngeverordnung, Anlage 4.
     tiefe: Ablage in cm. reihe: Reihenabstand in cm. dru: Dreschwerk [Trommel m/s, Korbspalt mm, Wind %]. */
  D.KULTUR = {
    weizen: { name: 'Winterweizen', art: 'getreide', winter: 1, saat: [48, 108, 70], auf: 13, koerner: 300, tkm: 47, keim: 95, tiefe: [2, 4], reihe: 12.5, ertrag: 80, n: 230, preis: 20.4, saatgut: .62, feucht: 14.5, pause: 1, phMin: 6, dru: [30, 10, 68],
      ph: [[112, 21], [200, 25], [254, 31], [284, 39], [300, 55], [310, 65], [325, 75], [354, 89]] },
    gerste: { name: 'Wintergerste', art: 'getreide', winter: 1, saat: [42, 72, 53], auf: 11, koerner: 280, tkm: 51, keim: 95, tiefe: [2, 4], reihe: 12.5, ertrag: 70, n: 180, preis: 18, saatgut: .64, feucht: 14.5, pause: 1, phMin: 6.3, dru: [27, 9, 58],
      ph: [[90, 21], [200, 26], [246, 31], [272, 39], [284, 55], [290, 65], [306, 75], [331, 89]] },
    raps: { name: 'Winterraps', art: 'raps', winter: 1, saat: [8, 38, 22], auf: 8, koerner: 45, tkm: 5.5, keim: 94, tiefe: [1.5, 2.5], reihe: 12.5, ertrag: 40, n: 200, preis: 49.5, saatgut: 72, feucht: 9, pause: 3, phMin: 6.2, dru: [20, 20, 34],
      ph: [[50, 15], [90, 18], [210, 19], [232, 31], [250, 53], [264, 61], [287, 69], [323, 79], [346, 89]] },
    sgerste: { name: 'Braugerste', art: 'getreide', saat: [210, 254, 225], auf: 13, koerner: 320, tkm: 47, keim: 95, tiefe: [2, 4], reihe: 12.5, ertrag: 50, n: 140, preis: 20.7, saatgut: .66, feucht: 14.5, pause: 1, phMin: 6.2, dru: [27, 9, 58],
      ph: [[264, 21], [282, 31], [300, 39], [311, 55], [317, 65], [331, 75], [357, 89]] },
    bohne: { name: 'Ackerbohne', art: 'bohne', saat: [208, 246, 222], auf: 18, koerner: 45, tkm: 510, keim: 90, tiefe: [6, 8], reihe: 12.5, ertrag: 40, n: 0, preis: 23.5, saatgut: .9, feucht: 15, pause: 5, phMin: 6.4, dru: [14, 25, 86],
      ph: [[262, 14], [284, 31], [304, 61], [331, 69], [348, 79], [380, 89]] },
    mais: { name: 'Körnermais', art: 'mais', korn: 1, saat: [258, 286, 268], auf: 12, koerner: 9, tkm: 300, keim: 96, tiefe: [4, 6], reihe: 75, ertrag: 90, n: 200, preis: 23.8, saatgut: 7.8, feucht: 15, pause: 0, phMin: 5.6, dru: [16, 26, 84],
      ph: [[300, 14], [323, 31], [348, 55], [358, 65], [379, 75], [415, 87], [431, 89]] },
    ruebe: { name: 'Zuckerrübe', art: 'ruebe', korn: 1, roden: 330, saat: [226, 262, 240], auf: 14, koerner: 10, tkm: 30, keim: 96, tiefe: [2, 3], reihe: 45, ertrag: 650, n: 170, preis: 3.9, saatgut: 78, feucht: 100, pause: 3, phMin: 6.6,
      ph: [[275, 14], [300, 31], [320, 39], [380, 45], [418, 49]] },
    roggen: { name: 'Winterroggen', art: 'getreide', winter: 1, saat: [45, 92, 66], auf: 10, koerner: 200, tkm: 33, keim: 94, tiefe: [1.5, 2.5], reihe: 12.5, ertrag: 70, n: 170, preis: 16.3, saatgut: 1.6, feucht: 14.5, pause: 0, phMin: 5.3, durst: .55, dru: [26, 9, 60],
      ph: [[100, 21], [200, 26], [243, 31], [268, 39], [280, 55], [295, 65], [315, 75], [361, 89]] },
    kartoffel: { name: 'Kartoffeln für die Fabrik', kurz: 'Kartoffeln', art: 'kartoffel', korn: 1, geraet: 'lege', roden: 620, saat: [248, 284, 263], auf: 24, koerner: 4, tkm: 60000, keim: 97, tiefe: [5, 8], reihe: 75, ertrag: 450, n: 180, preis: 13.5, saatgut: .5, feucht: 100, pause: 4, phMin: 5, durst: 1.3,
      ph: [[296, 15], [312, 31], [326, 61], [350, 70], [385, 85], [401, 91]] },
    senf: { name: 'Gelbsenf (Zwischenfrucht)', kurz: 'Gelbsenf', art: 'senf', saat: [0, 46, 20], auf: 6, koerner: 220, tkm: 7, keim: 92, tiefe: [1, 3], reihe: 12.5, ertrag: 0, n: 0, preis: 0, saatgut: 3, pause: 0, phMin: 5.5,
      ph: [[35, 16], [55, 31], [75, 61], [95, 65]] },
  };

  D.TRAKTOR = [
    { id: 't60', name: 'Alter Hinterradschlepper', ps: 60, preis: 9000 },
    { id: 't110', name: 'Allradschlepper, gebraucht', ps: 110, preis: 31000 },
    { id: 't165', name: 'Allradschlepper, fast neu', ps: 165, preis: 78000 },
  ];
  /* art: Arbeit. b: Breite m, v: km/h, ps: nötige Leistung, l: Diesel l/ha, px: Breite im Fahrbild, last: Druck auf den Boden */
  D.MASCHINE = [
    { id: 'pfl3', art: 'pflug', name: 'Pflug, 3 Schare', b: 1.05, v: 7, ps: 60, l: 24, px: 30, last: 1, preis: 3200 },
    { id: 'pfl5', art: 'pflug', name: 'Drehpflug, 5 Schare', b: 2.1, v: 7.5, ps: 110, l: 21, px: 48, last: 1.2, preis: 14500 },
    { id: 'gru2', art: 'grubber', name: 'Grubber 2,2 m', b: 2.2, v: 8, ps: 60, l: 11, px: 38, last: .9, preis: 2400 },
    { id: 'gru3', art: 'grubber', name: 'Grubber 3 m, dreibalkig', b: 3, v: 10, ps: 110, l: 10, px: 54, last: 1.1, preis: 9800 },
    { id: 'gru5', art: 'grubber', name: 'Grubber 5 m, aufgesattelt', b: 5, v: 11, ps: 165, l: 9, px: 78, last: 1.3, preis: 27000 },
    { id: 'kre2', art: 'bett', name: 'Kreiselegge 2,5 m', b: 2.5, v: 6, ps: 60, l: 11, px: 40, last: .9, preis: 4200 },
    { id: 'kre4', art: 'bett', name: 'Kreiselegge 4 m', b: 4, v: 7, ps: 110, l: 10, px: 64, last: 1.1, preis: 13500 },
    { id: 'dri2', art: 'saat', name: 'Drillmaschine 2,5 m', b: 2.5, v: 7, ps: 60, l: 4, px: 40, last: .7, preis: 3600 },
    { id: 'dri4', art: 'saat', name: 'Drillmaschine 4 m, pneumatisch', b: 4, v: 9, ps: 110, l: 4, px: 64, last: .9, preis: 19500 },
    { id: 'ein3', art: 'korn', name: 'Einzelkornsämaschine 3 m', b: 3, v: 6, ps: 60, l: 4, px: 48, last: .7, preis: 8500 },
    { id: 'leg2', art: 'lege', name: 'Kartoffellegemaschine, 4 Reihen', b: 3, v: 5, ps: 60, l: 9, px: 48, last: .9, preis: 7800 },
    { id: 'str12', art: 'streuer', name: 'Schleuderstreuer 12 m', b: 12, v: 9, ps: 60, l: 1.6, px: 78, last: .7, preis: 1900 },
    { id: 'str21', art: 'streuer', name: 'Scheibenstreuer 21 m, mit Waage', b: 21, v: 11, ps: 110, l: 1.4, px: 116, last: .9, preis: 12500 },
    { id: 'spr12', art: 'spritze', name: 'Feldspritze 12 m', b: 12, v: 6, ps: 60, l: 1.6, px: 78, last: .7, preis: 2800 },
    { id: 'spr21', art: 'spritze', name: 'Feldspritze 21 m', b: 21, v: 8, ps: 110, l: 1.4, px: 116, last: .9, preis: 21000 },
    { id: 'wal3', art: 'walze', name: 'Cambridgewalze 3 m', b: 3, v: 7, ps: 60, l: 4, px: 48, last: .5, preis: 2600 },
    { id: 'wal6', art: 'walze', name: 'Cambridgewalze 6 m, klappbar', b: 6, v: 8, ps: 110, l: 3, px: 80, last: .6, preis: 9500 },
    { id: 'stg6', art: 'striegel', name: 'Hackstriegel 6 m', b: 6, v: 7, ps: 60, l: 3, px: 80, last: .5, preis: 4800 },
    { id: 'tie3', art: 'tief', name: 'Tiefenlockerer 3 m', b: 3, v: 6, ps: 110, l: 24, px: 54, last: 1, preis: 8800 },
    { id: 'ber1', art: 'regen', name: 'Beregnungsmaschine, 300 m Rohr', b: 0, v: 0, ps: 60, l: 0, px: 0, last: 0, preis: 15500 },
    { id: 'mdr3', art: 'ernte', name: 'Mähdrescher von 1984, 3 m', b: 3, v: 4, ps: 0, l: 17, px: 48, last: 1.5, tank: .34, preis: 7500 },
    { id: 'mdr5', art: 'ernte', name: 'Mähdrescher 5,4 m, gebraucht', b: 5.4, v: 5, ps: 0, l: 16, px: 76, last: 1.9, tank: .5, preis: 62000 },
  ];
  D.EXTRA = [
    { id: 'lenk', name: 'Lenksystem mit GPS', text: 'Zeichnet die Spuren ein und hält den Schlepper darauf.', preis: 6900 },
    { id: 'teil', name: 'Teilbreitenschaltung', text: 'Drille, Streuer und Spritze schalten über schon behandelter Fläche von selbst ab.', preis: 4400 },
    { id: 'silo', name: 'Zweites Silo', text: 'Lager für 2000 dt mehr.', preis: 14000 },
    { id: 'trock', name: 'Kleiner Satztrockner', text: 'Trocknen kostet nur noch ein Drittel.', preis: 11500 },
  ];
  D.GERAET = [
    { id: 'lupe', name: 'Lupe', text: 'Blätter und Knospen von Nahem, dazu Auszählen an 30 Pflanzen.', preis: 15 },
    { id: 'rahmen', name: 'Zählrahmen', text: 'Pflanzen und Unkräuter je Quadratmeter zählen.', preis: 20 },
    { id: 'gelb', name: 'Gelbschale', text: 'Fängt Käfer. Aufstellen, nach drei Tagen zählen.', preis: 25 },
    { id: 'phset', name: 'pH-Testset', text: 'Säuregrad des Bodens, gleich auf dem Feld.', preis: 35 },
    { id: 'meter', name: 'Kornfeuchtemesser', text: 'Genaue Feuchte vor dem Dreschen statt Beißprobe.', preis: 180 },
  ];

  /* ger: Gerät. n/s: Gehalt. wahl: Aufwandmenge in kg/ha wählt der Spieler [min, max, schritt]. ha: fester Preis je ha */
  D.MITTEL = {
    kas: { name: 'Kalkammonsalpeter (KAS)', ger: 'streuer', n: .27, kg: .33, wahl: [0, 900, 10], text: '27 % N' },
    harn: { name: 'Harnstoff', ger: 'streuer', n: .46, kg: .51, wahl: [0, 500, 10], text: '46 % N, wirkt etwas langsamer' },
    ssa: { name: 'Schwefelsaures Ammoniak (SSA)', ger: 'streuer', n: .21, s: .24, kg: .3, wahl: [0, 600, 10], text: '21 % N, 24 % S' },
    kalk: { name: 'Kohlensaurer Kalk', ger: 'streuer', kg: .042, wahl: [0, 6000, 250], text: 'hebt den pH-Wert' },
    schneck: { name: 'Schneckenkorn', ger: 'streuer', ha: 27, text: 'Köder, 4 bis 6 kg/ha' },
    herbg: { name: 'Herbizid Getreide', ger: 'spritze', ha: 38, fuer: ['weizen', 'gerste', 'sgerste', 'roggen'], text: 'gegen Gräser und Kräuter in Getreide' },
    herbr: { name: 'Herbizid Raps', ger: 'spritze', ha: 72, fuer: ['raps', 'senf'], text: 'gegen Gräser und Kräuter in Raps' },
    herbm: { name: 'Herbizid Mais', ger: 'spritze', ha: 66, fuer: ['mais'], text: 'gegen Hirsen und Kräuter in Mais' },
    herbu: { name: 'Herbizid Rüben', ger: 'spritze', ha: 160, fuer: ['ruebe'], text: 'Spritzfolge für Zuckerrüben' },
    herbk: { name: 'Herbizid Kartoffeln', ger: 'spritze', ha: 68, fuer: ['kartoffel'], text: 'gegen Gräser und Kräuter in Kartoffeln' },
    herbb: { name: 'Herbizid Ackerbohnen', ger: 'spritze', ha: 70, fuer: ['bohne'], text: 'gegen Kräuter in Ackerbohnen' },
    fungi: { name: 'Fungizid', ger: 'spritze', ha: 47, text: 'gegen Pilzkrankheiten auf Blatt und Ähre' },
    insekt: { name: 'Insektizid', ger: 'spritze', ha: 16, text: 'gegen beißende und saugende Insekten, bienengefährlich (B2)' },
    mangan: { name: 'Mangan-Blattdünger', ger: 'spritze', ha: 9, text: 'Manganlösung für das Blatt' },
    wachs: { name: 'Wachstumsregler', ger: 'spritze', ha: 14, fuer: ['weizen', 'gerste', 'sgerste', 'roggen'], text: 'kürzt und festigt Getreidehalme' },
  };
  /* Lieferverträge: bis ist der Hoftag nach der Ernte, guete der Mindestwert */
  D.KUNDEN = [
    { art: 'weizen', name: 'Bachmühle', will: 'nur A-Weizen mit 13 % Eiweiß', guete: 1.03, bis: 425 }, { art: 'sgerste', name: 'Brauerei Adler', will: 'nur Ware mit höchstens 11,5 % Eiweiß', guete: .95, bis: 425 }, { art: 'raps', name: 'Ölmühle Steinfeld', will: 'saubere, trockene Ware', guete: .95, bis: 425 },
    { art: 'roggen', name: 'Bäckerei Krume', will: 'saubere Ware', guete: .93, bis: 425 }, { art: 'mais', name: 'Geflügelhof Hahn', will: 'wenig Bruchkorn', guete: .95, bis: 487 }, { art: 'bohne', name: 'Futterwerk Nord', will: 'wenig Bruchkorn', guete: .93, bis: 455 },
  ];
  D.LOHN = { pflug: 115, grubber: 48, bett: 52, saat: 58, korn: 65, lege: 125, streuer: 14, spritze: 19, walze: 24, striegel: 22, tief: 95, ernte: 155 };
  D.ARBEIT = {
    grubber: { name: 'Grubbern', text: 'Mischt Stroh, Ausfallkorn und Unkraut in den Boden.', gruppe: 'Boden' },
    pflug: { name: 'Pflügen', text: 'Wendet den Boden 25 cm tief.', gruppe: 'Boden' },
    bett: { name: 'Saatbett bereiten', text: 'Kreiselegge: feine Krume oben, fest darunter.', gruppe: 'Boden' },
    walze: { name: 'Walzen', text: 'Drückt den Boden an und bricht Krusten.', gruppe: 'Boden' },
    striegel: { name: 'Striegeln', text: 'Federzinken reißen kleine Unkräuter und Krusten auf.', gruppe: 'Boden' },
    tief: { name: 'Tief lockern', text: 'Bricht den Unterboden 45 cm tief auf.', gruppe: 'Boden' },
    saat: { name: 'Säen', text: 'Kultur wählen, Menge einstellen, drillen.', gruppe: 'Bestand' },
    streuer: { name: 'Streuen', text: 'Dünger, Kalk oder Schneckenkorn.', gruppe: 'Bestand' },
    spritze: { name: 'Spritzen', text: 'Pflanzenschutz oder Blattdünger.', gruppe: 'Bestand' },
    regen: { name: 'Beregnen', text: '25 mm Wasser aus dem Brunnen.', gruppe: 'Bestand' },
    ernte: { name: 'Ernten', text: 'Dreschwerk einstellen und los.', gruppe: 'Bestand' },
  };

  /* Monatsmittel Januar bis Dezember: Temperatur, Verdunstung mm/Tag, Regenwahrscheinlichkeit, mm je Regentag */
  D.KLIMA = {
    t: [1, 2, 5.5, 9.5, 14, 17.2, 19.2, 18.6, 14.6, 10, 5, 2],
    et: [.4, .7, 1.4, 2.4, 3.3, 3.9, 4, 3.5, 2.1, 1.1, .5, .3],
    p: [.5, .45, .42, .38, .4, .4, .38, .36, .37, .42, .48, .52],
    mm: [3.5, 3.3, 3.5, 4, 5.5, 6, 6.5, 6, 5, 4.5, 4, 4],
  };

  const t = (kopf, zeilen) => `<div class="tab"><table><tr>${kopf.map((x) => `<th>${x}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const k = D.KULTUR, komma = (x) => String(x).replace('.', ',');
  const tag = (h) => { const d = new Date(Date.UTC(2026, 7, 1 + h)); return `${d.getUTCDate()}.${d.getUTCMonth() + 1}.`; };
  D.BUCH = [
    ['Anbaukalender', t(['Kultur', 'Saat', 'reif ab etwa', 'Pause'], Object.values(k).map((x) => [x.kurz || x.name, `${tag(x.saat[0])} bis ${tag(x.saat[1])}`, x.ertrag ? tag(x.ph.at(-1)[0]) : 'friert ab', x.pause > 1 ? `${x.pause} Jahre` : x.pause ? 'nicht nach sich' : 'keine']))
      + '<p>Winterungen brauchen Kälte, sonst schossen sie nicht. Mais keimt erst ab etwa 8 bis 10 °C Bodentemperatur. „Pause" ist der Abstand, bis dieselbe Kultur wieder auf demselben Feld stehen sollte.</p><p>Raps und Ackerbohnen hinterlassen einen lockeren Boden und machen den Weizen danach besser. Ackerbohnen holen sich den Stickstoff mit Knöllchenbakterien aus der Luft.</p>'],
    ['Saatmenge ausrechnen', '<p class="formel">kg/ha = Körner je m² × TKM ÷ Keimfähigkeit in %</p><p>TKM ist die Tausendkornmasse in Gramm. Sie steht wie die Keimfähigkeit auf dem Sack und ist bei jeder Lieferung etwas anders.</p>'
      + t(['Kultur', 'Körner/m²', 'Tiefe cm', 'Reihe cm'], Object.values(k).map((x) => [x.kurz || x.name, x.koerner, x.tiefe.map(komma).join(' bis '), komma(x.reihe)]))
      + '<p><b>Abdrehprobe.</b> Man dreht die Kurbel, als wäre die Maschine über 1/40 Hektar (250 m²) gefahren, und wiegt das Korn in der Schale. Gramm × 40 ÷ 1000 ergibt kg/ha. Die Menge wächst gleichmäßig mit der Skala: doppelte Zahl, doppelte Menge.</p><p><b>Einzelkorn</b> (Mais, Rüben, Kartoffeln): statt Kilo stellt man den Abstand in der Reihe ein.</p><p class="formel">Abstand in cm = 10 000 ÷ (Reihenabstand in cm × Körner je m²)</p>'],
    ['Boden: Struktur und Feuchte', '<p><b>Fingerprobe.</b> Eine Handvoll Erde zwischen den Händen rollen. Lässt sie sich dünner als ein Bleistift ausrollen, ohne zu bröckeln, ist sie zum Bearbeiten zu nass: Der Pflug schmiert, die Räder pressen den Unterboden zusammen. Bröckelt sie vorher, trägt sie.</p><p><b>Spatenprobe.</b> Gut sind runde Krümel und Wurzeln, die gerade nach unten wachsen. Waagrechte Platten mit glatten Flächen und abgeknickte Wurzeln zeigen Verdichtung. Graublaue Farbe und fauliger Geruch zeigen Luftmangel durch Staunässe.</p><p>Tief lockern hilft nur in trockenem Boden, weil er dann bricht. In feuchtem Boden zieht das Schar bloß einen Schlitz.</p>'
      + t(['Boden', 'speichert', 'verhält sich'], [['lehmiger Sand', 'wenig', 'trocknet schnell, verliert leicht Stickstoff'], ['sandiger Lehm', 'mittel', 'gutmütig'], ['Lößlehm', 'viel', 'ertragreich, verschlämmt bei Starkregen'], ['toniger Lehm', 'mittel', 'lange nass, dann hart']])],
    ['Stickstoff berechnen', '<p class="formel">Bedarf (Tabelle) − Nmin − Abschlag Vorfrucht = zu düngen</p>'
      + t(['Kultur', 'bei dt/ha', 'kg N/ha'], Object.values(k).filter((x) => x.ertrag).map((x) => [x.name, x.ertrag, x.n]))
      + '<p>Nmin ist der Stickstoff, der schon im Boden liegt. Das Labor misst ihn. Er verändert sich über den Winter, deshalb zählt die Probe ab Februar. Abschläge: nach Raps, Ackerbohnen und Zuckerrüben je 10 kg, nach Getreide und Mais nichts.</p><p>Umrechnen in Dünger: kg N ÷ N-Gehalt. 54 kg N sind 54 ÷ 0,27 = 200 kg KAS.</p><p><b>Aufteilen.</b> Winterweizen bekommt meist drei Gaben: zu Vegetationsbeginn, zum Schossen (BBCH 31) und zum Fahnenblatt oder Ährenschieben (BBCH 39 bis 51). Die letzte macht vor allem Eiweiß, also bessere Qualität. Wintergerste und Raps kommen mit zwei Gaben früh im Jahr aus. Mais, Rüben und Braugerste bekommen alles rund um die Saat. Zu viel oder zu später Stickstoff verdirbt Braugerste durch hohen Eiweißgehalt.</p><p><b>Sperrfrist.</b> Von der Ernte bis 31. Januar darf auf Acker kein Stickstoff gestreut werden. Ausnahme bis 1. Oktober mit höchstens 60 kg N/ha: Winterraps, Zwischenfrüchte und Wintergerste nach Getreide. Auf gefrorenen, verschneiten oder wassergesättigten Boden nie.</p><p><b>Schwefel.</b> Raps braucht 30 bis 40 kg S/ha im zeitigen Frühjahr.</p>'],
    ['Kalk und pH-Wert', t(['Boden', 'pH anstreben'], [['lehmiger Sand', '5,8 bis 6,2'], ['sandiger Lehm', '6,2 bis 6,6'], ['Lößlehm, toniger Lehm', '6,6 bis 7,2']]) + '<p>Grob gerechnet heben 1000 kg kohlensaurer Kalk je Hektar den pH-Wert auf Sand um 0,2 und auf Lehm um 0,12. Gerste, Rüben, Raps und Bohnen leiden unter saurem Boden, Mais kaum. Am besten auf die Stoppel streuen und einarbeiten.</p>'],
    ['Schadschwellen', '<p>Unter der Schwelle kostet Spritzen mehr, als es bringt, und trifft auch die Nützlinge.</p>'
      + t(['Schädling, Krankheit', 'Schwelle'], [
        ['Rapserdfloh, bis 4 Blätter', '10 % Blattfläche zerfressen'], ['Rapsglanzkäfer, BBCH 53 bis 61', '10 Käfer je Pflanze, schwacher Bestand 5'], ['Großer Rapsstängelrüssler', '5 Käfer je Gelbschale in 3 Tagen'], ['Schnecken', '1 je Kontrollstelle'],
        ['Mehltau in Getreide', '60 % befallene Pflanzen, Wintergerste 50 %'], ['Gelbrost', 'erste Befallsnester'], ['Septoria tritici', '30 % befallene Halme'], ['Netzflecken', '20 % befallene Pflanzen'], ['Blattläuse an der Ähre, ab Ende Blüte', '65 % befallene Ähren'],
        ['Schwarze Bohnenlaus', '10 % befallene Pflanzen'], ['Braunrost in Roggen', '30 % befallene Pflanzen'], ['Kartoffelkäfer', '15 Larven je Pflanze'], ['Krautfäule in Kartoffeln', 'keine, bei feuchtwarmem Wetter vorbeugen'], ['Cercospora in Rüben', '5 % befallene Blätter'], ['Ackerfuchsschwanz in Getreide', 'etwa 20 Pflanzen je m²'], ['Kräuter in Getreide', 'etwa 50 Pflanzen je m²']])
      + '<p>Amtliche Werte aus Baden-Württemberg, gerundet. Für Ackerbohnen, Cercospora und Unkräuter übliche Faustzahlen.</p>'],
    ['Spritzen: wann es wirkt', '<p>Höchstens 5 m/s Wind, sonst treibt die Brühe ab. Über 25 °C verdunsten die Tropfen. Nach dem Spritzen sollte es ein paar Stunden trocken bleiben. Morgens und abends ist der Wind meist am schwächsten.</p><p>Unkrautmittel wirken am besten auf kleine Unkräuter, also vor dem Schossen.</p><p>Bienengefährliche Mittel gehören nicht in blühende Bestände, solange Bienen fliegen. Mit B2 darf man erst nach dem täglichen Bienenflug fahren, abends bis 23 Uhr. Im Spiel ist das ab 19 Uhr.</p>'],
    ['Mangel am Blatt lesen', '<p>Bewegliche Nährstoffe zieht die Pflanze aus alten Blättern ab, unbewegliche fehlen zuerst in den jungen.</p>' + t(['Nährstoff', 'zuerst', 'Bild'], [['Stickstoff', 'alte Blätter', 'gleichmäßig hell, von der Spitze her gelb'], ['Schwefel', 'junge Blätter', 'hell zwischen den Adern, bei Raps löffelförmig, blasse Blüten'], ['Magnesium', 'alte Blätter', 'Perlschnur aus grünen Punkten'], ['Mangan', 'mittlere bis junge Blätter', 'streifige Flecken, Blatt knickt ab, in festen Fahrspuren bleibt es grün'], ['Phosphor', 'alte Blätter', 'dunkel, rötlich bis violett']]) + t(['Pflanzenanalyse', 'ausreichend ab'], [['N in %', '3,5'], ['S in %, Raps', '0,50'], ['S in %, andere', '0,30'], ['Mn in mg/kg', '30'], ['P in %', '0,30']])],
    ['Dreschen und Feuchte', '<p>Ohne Trocknen lagerfähig sind Getreide bis 14,5 %, Ackerbohnen und Mais bis 15 %, Raps bis 9 % Feuchte. Morgens liegt Tau, nach Regen dauert es ein bis zwei sonnige Tage. Körnermais kommt immer nass vom Feld und muss getrocknet werden.</p>'
      + t(['Kultur', 'Trommel m/s', 'Korb mm', 'Wind %'], [['Weizen', '26 bis 33', '7 bis 13', '55 bis 80'], ['Gerste', '24 bis 30', '6 bis 12', '45 bis 70'], ['Raps', '16 bis 23', '14 bis 25', '25 bis 45'], ['Ackerbohne', '11 bis 17', '20 bis 30', '75 bis 95'], ['Mais', '13 bis 19', '20 bis 32', '75 bis 95']])
      + '<p><b>Bruchkorn:</b> erst Trommel langsamer, dann Korb weiter. <b>Körner bleiben in der Ähre:</b> Trommel schneller, Korb enger. <b>Spelzen und Kurzstroh im Tank:</b> mehr Wind. <b>Körner liegen hinter dem Drescher:</b> weniger Wind.</p><p>Reifer Raps platzt auf und fällt aus. Weizen, der reif im Regen steht, keimt in der Ähre und taugt nur noch als Futter.</p>'],
    ['Kartoffeln', '<p>Kartoffeln bringen viel Geld je Hektar, kosten aber schon mit dem Pflanzgut etwa 1250 €. Vier Reihen legt eine Maschine auf einmal, der Damm hält die Knollen trocken und dunkel. Auf dem Sack steht das Gewicht einer Knolle. Eine Knolle von 60 g entspricht einer TKM von 60 000 g.</p><p><b>Krautfäule</b> kommt bei feuchtem Wetter zwischen 10 und 23 °C und kann ein Feld in zwei Wochen zerstören. Man wartet nicht auf Befall. Ein Belag schützt nur etwa zwölf Tage, danach muss er erneuert werden. Bei trockener Hitze kann man sich die Spritzung sparen.</p><p>Trockenheit zur Blüte kostet besonders viel Ertrag, darum werden Kartoffeln oft beregnet. Gerodet wird, wenn das Kraut abgestorben ist, vor dem ersten starken Frost.</p>'],
    ['Beregnen', '<p>Eine Gabe sind 25 mm, also 25 Liter je m². Auf Sand reicht das im Sommer eine gute Woche, auf Lehm länger. Es lohnt sich vom Schossen bis zur Kornfüllung, danach nicht mehr. Nasses Laub fördert Pilze, deshalb lieber selten und viel als oft und wenig.</p>'],
    ['Entwicklungsstadien (BBCH)', t(['Zahl', 'Getreide', 'Raps'], [['10 bis 19', 'Blätter erscheinen', 'Blätter erscheinen'], ['21 bis 29', 'Bestockung', 'Rosette'], ['31 bis 39', 'Schossen bis Fahnenblatt', 'Stängel streckt sich'], ['51 bis 59', 'Ähre schiebt', 'Knospen'], ['61 bis 69', 'Blüte', 'Blüte'], ['71 bis 79', 'Kornbildung, Milchreife', 'Schoten wachsen'], ['87 bis 89', 'Gelb- bis Vollreife', 'Vollreife']])],
  ];
  window.D = D;
})();
