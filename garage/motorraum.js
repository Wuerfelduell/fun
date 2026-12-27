/* Der Motorraum als ganzes Bild: Haube offen, Blick von oben. Unten ist vorn, rechts im Bild die Fahrerseite.
   Jedes Auto hat seine eigene Anordnung (RAUM). Was ausgebaut ist, fehlt auch hier. Tippt man eine Baugruppe an, kommt ihr Einzelbild.
   Vereinfacht gezeichnet, aber die Hauptsachen stimmen: Motor quer oder längs, Zahl der Zylinder, Seite von Riemen und Kette, Platz der Batterie.
   umgedreht = der Motor steht andersherum im Auto: Riemen auf der Fahrerseite, Auspuff vorn beim Kühler. Gezeichnet wird er wie die anderen und dann gedreht
   lade = Platz der Ventile für den Ladedruck und ihres Schilds, nur beim Turbodiesel
   zonen = Flächen zum Antippen: [Baugruppe, Beschriftung, Umriss, Platz der Schrift]
   sagt  = Teile, die keine eigene Baugruppe sind und beim Antippen nur erklären, was sie tun */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf } = Zeichne, MB = Motorbau, B = MB.B, O = '#23282b', LOCH = '#15181a', NACHT = '#262c2f', MATT = '#3a4246', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)';
  const weg = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !weg(j, k);
  const ton = (hex, f) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[16, 8, 0].map((s) => Math.min(255, Math.round(((n >> s) & 255) * f))).join()})`; };
  const hell = (hex) => { const n = parseInt(hex.slice(1), 16), v = [16, 8, 0].map((q) => (n >> q) & 255), l = (v[0] * .3 + v[1] * .59 + v[2] * .11), m = Math.max(0, 74 - l) / 1.1; return `#${v.map((q) => Math.min(255, Math.round(q + m)).toString(16).padStart(2, '0')).join('')}`; };
  const T = (x, y, t, g = 13, f = '#e8ece9', extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${g}" font-weight="700" fill="${f}" ${extra}>${t}</text>`;
  const recht = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
  const reihe = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const LANG = { 3: 116, 4: 140, 5: 172, 6: 148 }; // so lang ist ein quer eingebauter Motor im Bild

  /* Was je Auto anders ist. bau: quer, laengs, v6, v8, flach (Boxer vorn), boxer (911, hinten), wankel (RX-8, längs hinter der Vorderachse, gezeichnet in wankel.js), bug (Kofferraum statt Motor), evorn (Elektromotor vorn quer). d: Abdeckung [Art, Schrift, Schriftfarbe, Farbe]; bat: Batterie [x, y, b, h] oder pol: Fremdstartpunkt, wenn sie hinten liegt.
     luft: Luftfilterkasten, rohr: Weg der Ansaugluft, tank: Ausgleichsbehälter [Form, x, y], servo: Behälter der Lenkhilfe (dritte Zahl: er sitzt auf der Pumpe), topf: runder Luftfilter auf dem Vergaser [x, y, r],
     oel: Einfüllstutzen, wenn er nicht auf dem Ventildeckel sitzt. lhm: Behälter der Hydropneumatik, dazu sitzt auf jedem Federbeindom eine Kugel.
     Ventildeckel, Öldeckel, Zündung und Auspuffseite stehen hier nicht: Die kommen aus motorblock.js, damit sie zu den Einzelbildern passen. */
  const RAUM = {
    golf2: { bau: 'quer', d: ['blank', '', '', '#2b3134'], topf: [160, 46, 35], bat: [244, 150, 68, 44], tank: ['kugel', 292, 110], wisch: [34, 118], sitz: 'quer, leicht nach hinten geneigt' },
    golf7: { bau: 'quer', d: ['platte', 'TSI', '#e6ebe8'], luft: [182, 100, 58, 66], bat: [250, 146, 66, 48], kasten: [268, 112, 44, 30], tank: ['kugel', 36, 118], wisch: [28, 158], sitz: 'quer, um zwölf Grad nach hinten geneigt' },
    corsa: { bau: 'quer', d: ['platte', 'ECOTEC', '#cfd6d4'], luft: [246, 100, 68, 38], rohr: 'M250 118Q232 104 214 92', bat: [246, 146, 68, 46], tank: ['eckig', 34, 116], wisch: [28, 158], sitz: 'quer' },
    fabia: { bau: 'quer', d: ['platte', '1.2 12V', '#e6ebe8'], luft: [226, 100, 60, 42], bat: [250, 146, 66, 48], kasten: [256, 194, 54, 14], tank: ['kugel', 36, 118], servo: [66, 50], wisch: [28, 160], sitz: 'quer' },
    fiat500: { bau: 'quer', d: ['platte', 'FIRE', '#e6ebe8'], luft: [126, 62, 92, 36], bat: [246, 146, 66, 46], kasten: [254, 128, 50, 20], tank: ['eckig', 34, 118], wisch: [28, 158], sitz: 'quer' },
    twingo: { bau: 'quer', d: ['blank', '', '', '#8d979b'], luft: [112, 56, 100, 34], bat: [246, 142, 66, 48], tank: ['eckig', 292, 112], wisch: [34, 118], sitz: 'quer' },
    focus: { bau: 'quer', d: ['platte', 'EcoBoost', '#d9e0dd'], luft: [224, 146, 60, 48], rohr: 'M232 160Q206 176 176 186', bat: [246, 92, 70, 48], tank: ['eckig', 34, 118], wisch: [28, 158], kasten: [292, 146, 26, 44], sitz: 'quer' },
    berlingo: { bau: 'quer', d: ['platte', 'PureTech', '#e6ebe8'], luft: [232, 98, 68, 42], rohr: 'M240 112Q226 98 206 86', bat: [248, 146, 66, 48], kasten: [256, 197, 54, 14], tank: ['eckig', 34, 118], servo: [66, 50], wisch: [28, 160], sitz: 'quer' },
    passat: { bau: 'quer', lade: [214, 20, 230, 4], d: ['platte', 'TDI', '#e6ebe8'], luft: [240, 98, 74, 42], rohr: 'M248 112Q234 96 214 82', bat: [248, 146, 68, 48], tank: ['kugel', 36, 118], wisch: [28, 158], sitz: 'quer' },
    superb: { bau: 'quer', lade: [214, 20, 230, 4], d: ['platte', 'TDI', '#e6ebe8'], luft: [240, 98, 74, 42], rohr: 'M248 112Q234 96 214 82', bat: [248, 146, 68, 48], tank: ['kugel', 36, 118], wisch: [28, 158], sitz: 'quer' },
    octavia: { bau: 'quer', lade: [214, 20, 230, 4], d: ['platte', 'TDI', '#e6ebe8'], luft: [242, 98, 72, 40], rohr: 'M250 112Q236 96 214 82', bat: [250, 146, 66, 48], tank: ['kugel', 36, 118], wisch: [28, 158], sitz: 'quer' },
    v70: { bau: 'quer', d: ['platte', 'VOLVO', '#e6ebe8'], x: 84, luft: [262, 96, 56, 40], rohr: 'M272 112Q262 92 238 82', bat: [262, 148, 58, 48], tank: ['eckig', 30, 122], servo: [66, 48], wisch: [28, 158], sitz: 'quer, fünf Zylinder nebeneinander' },
    mini: { bau: 'quer', d: ['platte', 'COOPER', '#e6ebe8'], luft: [238, 100, 76, 40], rohr: 'M246 116Q236 100 214 88', bat: [22, 4, 74, 40], kasten: [270, 146, 44, 40], schrift: { kette: [56, 84] }, tank: ['rund', 292, 204], wisch: [28, 158], sitz: 'quer' },
    prius: { bau: 'quer', d: ['platte', 'HYBRID', '#8fd0e0'], luft: [110, 54, 96, 30], umrichter: [236, 104, 78, 78], pol: [296, 196], tank: ['eckig', 34, 118], wisch: [28, 158], sitz: 'quer, daneben die beiden E-Maschinen' },
    ptcruiser: { bau: 'quer', d: ['platte', '2.4 DOHC', '#e6ebe8', '#8d979b'], luft: [242, 132, 74, 40], rohr: 'M250 146Q238 150 222 142', bat: [246, 150, 66, 46], tank: ['eckig', 34, 118], servo: [64, 50], wisch: [28, 158], sitz: 'quer' },
    t4: { bau: 'quer', lade: [220, 20, 236, 4], d: ['platte', 'TDI', '#e6ebe8'], x: 84, luft: [262, 98, 56, 40], rohr: 'M272 112Q262 92 240 82', bat: [262, 148, 58, 48], tank: ['kugel', 32, 122], servo: [66, 48], wisch: [28, 158], sitz: 'quer, fünf Zylinder nebeneinander' },
    t5: { bau: 'quer', lade: [220, 20, 236, 4], d: ['platte', 'TDI', '#e6ebe8'], x: 84, luft: [262, 96, 58, 44], rohr: 'M272 112Q262 92 240 82', bat: [260, 148, 62, 46], kasten: [262, 197, 54, 14], tank: ['eckig', 32, 118], servo: [66, 48], wisch: [28, 160], sitz: 'quer, fünf Zylinder nebeneinander, die Zahnräder auf der Getriebeseite' },
    voyager: { bau: 'v6', d: ['platte', '3.3 V6', '#23282b', '#c5cccf'], luft: [250, 98, 66, 42], rohr: 'M258 112Q244 100 230 96', bat: [250, 150, 66, 46], tank: ['eckig', 34, 118], servo: [64, 50], wisch: [28, 158], sitz: 'quer, die hintere Zylinderbank liegt an der Spritzwand' },
    a4: { bau: 'laengs', schrift: { motor: [216, 90] }, d: ['platte', 'TFSI', '#e6ebe8'], luft: [252, 152, 66, 54], rohr: 'M270 160Q262 120 232 112', pol: [40, 34], tank: ['kugel', 292, 116], wisch: [36, 118], servo: [250, 40], sitz: 'längs, weit vorn, der Riementrieb schaut zum Kühler' },
    e90: { bau: 'laengs', lade: [272, 112, 288, 140], schrift: { kopf: [134, 64] }, d: ['platte', '320d', '#d9e0dd'], hinten: 1, luft: [118, 146, 106, 30], rohr: 'M214 158Q238 150 238 124', pol: [44, 32], tank: ['eckig', 38, 196], wisch: [300, 206], servo: [84, 126], streben: 1, sitz: 'längs und weit hinten. Die Steuerkette sitzt auf der Getriebeseite' },
    w204: { bau: 'laengs', d: ['platte', 'CGI', '#e6ebe8'], luft: [250, 146, 66, 56], rohr: 'M262 156Q256 122 232 112', bat: [22, 6, 74, 42], tank: ['rund', 40, 194], wisch: [300, 112], servo: [100, 150], sitz: 'längs' },
    s211: { bau: 'laengs', lade: [70, 26, 84, 8], schrift: { motor: [170, 84] }, d: ['platte', 'CDI', '#e6ebe8'], luft: [250, 74, 68, 60], rohr: 'M262 134Q258 116 232 104', pol: [44, 32], tank: ['eckig', 36, 150], wisch: [46, 210], servo: [100, 118], sitz: 'längs' },
    mx5: { bau: 'laengs', schrift: { motor: [96, 98] }, d: ['blank', '16 VALVE', '#3a4145', '#c5cccf'], luft: [252, 154, 66, 50], rohr: 'M262 178Q250 206 190 204T98 176V120', pol: null, tank: ['eckig', 40, 200], wisch: [300, 112], servo: [100, 40], sitz: 'längs' },
    xantia: { bau: 'quer', d: ['blank', '', '', '#b4bec2'], luft: [236, 98, 66, 38], rohr: 'M242 112Q230 98 212 88', bat: [262, 148, 56, 46], kasten: [262, 197, 50, 14], lhm: [234, 166], tank: ['eckig', 34, 118], wisch: [28, 160], sitz: 'quer, um 30 Grad nach hinten geneigt' },
    p206: { bau: 'quer', d: ['blank', '', '', '#2b3134'], luft: [232, 98, 70, 38], rohr: 'M238 112Q226 98 208 88', bat: [246, 146, 62, 46], kasten: [258, 194, 52, 14], tank: ['eckig', 34, 118], servo: [66, 50], wisch: [28, 160], sitz: 'quer, der Auspuff schaut nach vorn zum Kühler' },
    astra: { bau: 'quer', d: ['platte', 'ECOTEC 16V', '#e6ebe8', '#343c40'], luft: [16, 130, 58, 52], rohr: 'M40 138Q44 96 78 84', bat: [246, 146, 66, 48], kasten: [258, 194, 52, 14], tank: ['rund', 292, 96], servo: [66, 40], wisch: [276, 126], sitz: 'quer' },
    alfa147: { bau: 'quer', d: ['platte', 'TWIN SPARK 16V', '#e6ebe8', '#23282b'], luft: [234, 98, 70, 40], rohr: 'M250 104Q242 80 212 79', bat: [246, 146, 66, 46], kasten: [258, 194, 52, 14], tank: ['rund', 36, 118], servo: [66, 50], wisch: [28, 160], sitz: 'quer, der Auspuff schaut nach vorn zum Kühler' },
    civic: { bau: 'quer', umgedreht: 1, d: ['platte', 'DOHC VTEC', '#c23a2d', '#c5cccf'], luft: [28, 150, 62, 52], rohr: 'M66 156Q64 92 118 84', bat: [20, 92, 62, 44], kasten: [252, 194, 52, 14], tank: ['eckig', 304, 164], servo: [306, 122], wisch: [30, 220], schrift: { kopf: [176, 186], motor: [174, 63], zahn: [272, 206], riemen: [284, 92] }, sitz: 'quer und andersherum als bei den meisten. Der Riemen läuft auf der Fahrerseite, der Auspuff schaut nach vorn zum Kühler, und der Motor dreht links herum' },
    e30: { bau: 'laengs', d: ['blank', '', '', '#a9b4b8'], luft: [252, 126, 64, 54], rohr: 'M262 136Q258 104 232 98', bat: [22, 160, 62, 44], tank: ['eckig', 38, 120], wisch: [302, 206], servo: [246, 200], schrift: { motor: [278, 154] }, sitz: 'längs und zur Beifahrerseite geneigt, sechs Zylinder hintereinander' },
    ka: { bau: 'quer', d: ['blank', '', '', '#2f373b'], luft: [112, 54, 100, 34], bat: [246, 142, 66, 48], tank: ['eckig', 34, 118], servo: [66, 50], wisch: [28, 158], sitz: 'quer, der Auspuff schaut nach vorn zum Kühler' },
    yaris: { bau: 'quer', d: ['platte', 'VVT-i', '#e6ebe8'], luft: [232, 98, 66, 42], rohr: 'M240 112Q226 98 206 86', bat: [248, 146, 66, 48], tank: ['eckig', 34, 118], servo: [66, 50], wisch: [28, 158], sitz: 'quer, der Auspuff schaut nach vorn zum Kühler' },
    wj: { bau: 'v8', d: ['platte', '4.7 V8', '#e6ebe8', '#343c40'], luft: [256, 146, 64, 58], rohr: 'M268 168Q240 196 190 178', bat: [16, 150, 62, 46], kasten: [16, 112, 48, 30], tank: ['eckig', 38, 70], wisch: [304, 118], servo: [237, 208], sitz: 'längs, zwei Zylinderbänke im Winkel von 90 Grad' },
    puchg: { bau: 'laengs', schrift: { motor: [226, 110] }, d: ['blank', '', '', '#b9c2c6'], luft: [196, 72, 58, 80], rohr: 'M232 146Q236 184 262 214', bat: [22, 6, 74, 42], kasten: [286, 98, 32, 32], tank: ['eckig', 38, 146], wisch: [302, 150], servo: [246, 170], sitz: 'längs, fünf Zylinder hintereinander' },
    panda: { bau: 'quer', d: ['platte', 'FIRE 1.2', '#e6ebe8'], luft: [122, 60, 98, 42], bat: [246, 146, 66, 46], kasten: [254, 126, 50, 20], tank: ['eckig', 34, 118], wisch: [28, 158], sitz: 'quer. Hinten am Getriebe sitzt ein Winkeltrieb, der die Kardanwelle zu den Hinterrädern dreht' },
    zafira: { bau: 'quer', lade: [214, 20, 230, 4], d: ['platte', 'CDTI', '#e6ebe8'], luft: [16, 130, 58, 52], rohr: 'M40 138Q44 96 78 84', bat: [246, 146, 66, 48], kasten: [258, 194, 52, 14], tank: ['rund', 292, 96], wisch: [276, 126], sitz: 'quer' },
    clio: { bau: 'quer', d: ['blank', '', '', '#2b3134'], luft: [112, 54, 100, 34], bat: [246, 142, 66, 48], tank: ['eckig', 34, 118], servo: [66, 50], wisch: [28, 158], sitz: 'quer, der Auspuff schaut nach vorn zum Kühler' },
    sprinter: { bau: 'laengs', lade: [70, 26, 84, 8], schrift: { motor: [170, 84] }, d: ['platte', 'CDI', '#e6ebe8'], luft: [20, 146, 66, 58], rohr: 'M74 158Q92 128 112 116', bat: [250, 150, 66, 48], tank: ['eckig', 296, 104], wisch: [34, 116], servo: [240, 190, 1], sitz: 'längs und halb unter der Windschutzscheibe. Von oben kommt man vorn gut hin, hinten kaum' },
    v240: { bau: 'laengs', schrift: { motor: [238, 91] }, d: ['blank', '', '', '#aab4b8'], luft: [20, 150, 66, 54], rohr: 'M78 176Q104 210 170 208T238 176V140', bat: [250, 152, 66, 46], tank: ['eckig', 40, 104], wisch: [34, 130], servo: [252, 116], sitz: 'längs. Der Auspuff geht rechts hinunter, links sitzen Saugrohr und Verteiler' },
    wrangler: { bau: 'laengs', d: ['blank', '4.0 LITER', '#c5cccf', '#2b3134'], luft: [22, 140, 62, 56], rohr: 'M74 158Q104 140 146 142T226 116', bat: [22, 48, 62, 44], tank: ['eckig', 298, 178], wisch: [302, 122], servo: [252, 176], jeep: 1, sitz: 'längs, sechs Zylinder hintereinander' },
    c300: { bau: 'v8', d: ['platte', '5.7 HEMI', '#d9b23c'], luft: [18, 150, 62, 54], rohr: 'M66 172Q100 196 150 178', pol: [36, 40], tank: ['eckig', 302, 176], wisch: [304, 122], servo: [258, 196], sitz: 'längs, zwei Zylinderbänke im Winkel von 90 Grad' },
    mustang: { bau: 'v8', d: ['platte', '4.6 V8', '#e6ebe8'], luft: [260, 150, 60, 54], rohr: 'M272 172Q240 196 190 178', bat: [18, 50, 58, 46], tank: ['eckig', 38, 184], wisch: [304, 122], servo: [84, 190], sitz: 'längs, zwei Zylinderbänke im Winkel von 90 Grad' },
    golf4: { bau: 'quer', lade: [214, 20, 230, 4], d: ['platte', 'TDI', '#e6ebe8'], luft: [242, 96, 70, 42], rohr: 'M250 110Q238 94 214 80', bat: [248, 146, 66, 48], kasten: [262, 196, 50, 14], tank: ['kugel', 36, 118], servo: [66, 50], wisch: [28, 160], sitz: 'quer' },
    e46: { bau: 'laengs', d: ['platte', '325i', '#d9e0dd'], luft: [252, 126, 64, 54], rohr: 'M262 136Q258 104 232 98', pol: [44, 32], tank: ['eckig', 296, 208], wisch: [36, 206], servo: [246, 200], schrift: { motor: [170, 126], strom: [60, 232] }, sitz: 'längs, sechs Zylinder hintereinander, vorn liegt der Riementrieb' },
    niva: { bau: 'laengs', schrift: { motor: [156, 96] }, d: ['blank', '', '', '#aab4b8'], luft: [22, 140, 62, 56], rohr: 'M74 158Q96 150 108 128', bat: [22, 48, 62, 44], tank: ['eckig', 298, 178], wisch: [302, 122], servo: [252, 176], sitz: 'längs. Links daneben sitzt das Differential der Vorderachse. Das Reserverad liegt sonst quer über allem, hier ist es schon herausgenommen' },
    jimny: { bau: 'laengs', schrift: { motor: [214, 98] }, d: ['platte', 'SUZUKI', '#e6ebe8'], luft: [20, 136, 66, 52], rohr: 'M80 162Q112 184 156 176Q218 168 236 136', bat: [22, 40, 62, 44], tank: ['eckig', 298, 184], wisch: [302, 126], servo: [100, 44], sitz: 'längs, weit hinten über der Starrachse' },
    ram: { bau: 'v8', d: ['platte', '5.7 HEMI', '#e6ebe8', '#343c40'], luft: [16, 146, 66, 58], rohr: 'M70 170Q104 198 150 180', bat: [258, 148, 64, 46], kasten: [262, 104, 54, 34], tank: ['eckig', 38, 114], wisch: [34, 38], servo: [237, 208], sitz: 'längs, zwei Zylinderbänke im Winkel von 90 Grad. Rundherum bleibt viel Platz' },
    w124: { bau: 'laengs', schrift: { motor: [226, 110] }, d: ['blank', '', '', '#b9c2c6'], luft: [196, 72, 58, 80], rohr: 'M232 146Q236 184 262 214', bat: [22, 6, 74, 42], kasten: [286, 98, 32, 32], tank: ['eckig', 38, 146], wisch: [302, 150], servo: [246, 170], sitz: 'längs, fünf Zylinder hintereinander' },
    duster: { bau: 'quer', lade: [214, 20, 230, 4], d: ['platte', 'dCi', '#e6ebe8'], luft: [240, 102, 74, 38], rohr: 'M250 118Q236 100 214 86', bat: [246, 146, 68, 46], tank: ['eckig', 36, 112], wisch: [30, 162], sitz: 'quer' },
    forester: { bau: 'flach', d: ['blank', '', '', '#8b969b'], luft: [16, 106, 46, 66], rohr: 'M56 124Q92 88 126 104T168 126', bat: [262, 146, 60, 48], kasten: [270, 104, 48, 34], tank: ['eckig', 40, 200], wisch: [306, 34], servo: [106, 170, 1], oel: [135, 152], sitz: 'längs und ganz vorn. Die vier Zylinder liegen flach, je zwei links und rechts, dahinter kommt gleich das Getriebe mit dem Allradantrieb' },
    zoe: { bau: 'evorn', bat: [250, 146, 66, 48], tank: ['eckig', 34, 116], wisch: [28, 158], sitz: 'vorn quer. Von oben sieht man nur das Ladegerät und die Leistungselektronik, der Motor steckt darunter' },
    rx8: { bau: 'wankel', d: ['platte', 'RENESIS', '#e6ebe8', '#343c40'], luft: [246, 152, 72, 52], rohr: 'M262 162Q236 156 226 126T196 76', bat: [252, 100, 64, 44], tank: ['eckig', 40, 200], wisch: [36, 118], oel: [128, 116], sitz: 'längs und so weit hinten, dass er hinter der Vorderachse sitzt. Er ist kaum länger als ein Getriebe, darum bleibt vor ihm Platz für einen großen, schräg gestellten Kühler' },
    ente: { bau: 'ente', d: ['ohne'], sitz: 'vor der Vorderachse, gekühlt von Luft und Öl. Links und rechts liegt je ein Zylinder, ganz vorn sitzt der Lüfter. Dahinter kommen das Getriebe und die vorderen Bremsen' },
    trabant: { bau: 'zweitakt', d: ['ohne'], bat: [250, 172, 66, 44], wisch: [298, 122], sitz: 'quer vor der Vorderachse und wird von Luft gekühlt. Dahinter steht der Tank, das Benzin läuft von selbst hinunter' },
    kaefer: { bau: 'kaefer', d: ['ohne'], sitz: 'hinten im Heck, flach und nur von Luft gekühlt. Vorn liegen Kofferraum, Tank und Reserverad, die Batterie steckt unter der Rückbank' },
    smart: { bau: 'quer', x: 66, d: ['ohne'], luft: [238, -4, 74, 52], bat: [40, 175, 66, 31], tank: ['eckig', 70, 236], wisch: [106, 244], sitz: 'hinten unter dem Kofferraumboden, quer und schräg nach hinten gekippt. Vorn unter den zwei kleinen Klappen stecken nur Behälter' },
    p911: { bau: 'boxer', sitz: 'hinten im Heck. Vorn liegen der Kofferraum, die Batterie und die Kühler' },
    model3: { bau: 'bug', sitz: 'unten an der Hinterachse. Vorn sind nur Kofferraum, 12-Volt-Batterie und Kühlung' },
  };

  /** Teile ohne eigene Baugruppe: Name und was sie tun */
  const SAGT = {
    dom: ['Federbeindom', 'Hier ist das Federbein von oben verschraubt. Unter der Kappe sitzt das Domlager, um das sich beim Lenken das ganze Federbein dreht.'],
    wisch: (c) => ['Scheibenwaschwasser', c.zweitakt ? 'Ein kleiner Behälter mit einer elektrischen Pumpe. Drückt man bei Frost auf den Knopf und das Wasser ist gefroren, brennt die Pumpe durch.' : 'Der Tank liegt tief im Kotflügel, oben schaut nur der Stutzen heraus. Im Winter gehört Frostschutz hinein, sonst friert auch die Pumpe ein.'],
    servo: (c) => ['Hydrauliköl der Lenkhilfe', Achsen.hilfe(c) === 'epumpe' ? 'Die Pumpe hat hier ihren eigenen Elektromotor und hängt nicht am Riemen. Darum hilft sie auch dann, wenn der Motor nur im Leerlauf dreht, und auf der Autobahn spart sie Strom. Die ganze Anlage steht bei der Lenkung.' : 'Eine Pumpe drückt Öl ins Lenkgetriebe. Neuere Autos lenken elektrisch und brauchen kein Öl mehr. Die ganze Anlage steht bei der Lenkung.'],
    getriebe: ['Getriebe', 'Es sitzt direkt am Motor, von oben sieht man nur das Gehäuse und die Schaltzüge. Ausgebaut wird es nach unten.'],
    umrichter: ['Umrichter', 'Er macht aus dem Gleichstrom der Hochvoltbatterie Drehstrom für die E-Maschinen, beim Bremsen umgekehrt. Orange heißt Hochvolt.'],
    kkomp: ['Elektrischer Klimakompressor', 'Er hat seinen eigenen Hochvoltmotor und braucht keinen Riemen. Im Sommer kühlt er auch die Batterie, im Winter arbeitet er als Wärmepumpe.'],
    schloss: ['Haubenschloss', 'Springt die erste Raste auf, hält der Fanghaken die Haube noch fest. So klappt sie während der Fahrt nicht hoch.'],
    pol: ['Fremdstartpunkt', 'Die Batterie liegt bei diesem Auto hinten im Kofferraum. Unter der roten Kappe kommt man trotzdem an Plus, zum Laden oder für Starthilfe.'],
    kofferraum: ['Kofferraum', 'Vorn ist Platz, weil der Motor hinten sitzt.'],
    reserverad: ['Reserverad', 'Es liegt vorn im Kofferraum. Sein Reifendruck drückt das Wasser auf die Scheibe, eine Pumpe gibt es nicht. Ein Ventil sperrt ab, sobald nur noch 1,8 bar drin sind, damit das Rad im Notfall noch taugt.'],
    tank: ['Benzintank', 'Er sitzt vorn über der Achse. Zum Motor im Heck führt eine Leitung durch den Mitteltunnel, und die Pumpe am Motor saugt das Benzin den ganzen Weg an.'],
    wischrad: ['Scheibenwaschwasser', 'Der Behälter hängt mit einem Schlauch am Reserverad. Ist dessen Reifen platt, kommt auch kein Wasser mehr.'],
    sam: ['Sicherungen, Relais und Steuergerät', 'Beim Smart ist das alles ein einziges Teil. Es sitzt links im Fußraum unter dem Armaturenbrett. Läuft dort Wasser von der Scheibe hinein, spinnt ein Verbraucher nach dem anderen.'],
    oelstutzen: ['Öleinfüllstutzen', 'Hier kommt das Motoröl hinein. Gemessen wird bei warmem Motor auf ebenem Boden, ein paar Minuten nach dem Abstellen.'],
  };

  // ---------- Bausteine ----------
  /** Kotflügel, Frontscheibe, Wasserkasten, Schlossträger und Stoßfänger. Die Flächen reichen weit über das Bildfeld, damit jedes Handy voll wird. */
  function karosserie(c, j, o) {
    const f = (j && j.farbe) || c.farben[0], tief = ton(hell(f), .62), kante = ton(f, .8);
    const wischer = (x, s) => L(`M${x} -20Q${x + s * 70} -30 ${x + s * 128} -46`, '#15181a', 6) + disc(x, -19, 6, NACHT), einer = Scheibe.BLATT[c.id].length < 2;
    return `<rect x="-900" y="-900" width="2200" height="2200" fill="#aeb4ad"/>` + P('M-86 -420L-52 -30Q-46 130 -30 262Q-20 326 44 342Q170 358 296 342Q360 326 370 262Q386 130 392 -30L426 -420Z', f, 2) + L('M-34 -20Q-30 130 -14 250', '#fff', 5, .22) + L('M374 -20Q370 130 354 250', kante, 6, .7)
      + P('M-20 -420L2 -46Q170 -66 338 -46L360 -420Z', '#8b9fa1', 2) + L('M60 -110L110 -300M96 -104L160 -330', '#fff', 7, .16) + P('M2 -46Q170 -66 338 -46L330 -14Q170 -30 10 -14Z', '#2a3033') + reihe(16, (i) => L(`M${40 + i * 17} -${36 + Math.sin(i / 15 * 3.14) * 13}v10`, '#4a5458', 2.4)) + (einer ? wischer(232, -1) : wischer(64, 1) + wischer(196, 1))
      + P('M34 -14H306Q332 -14 332 12V206Q332 242 296 248H44Q8 242 8 206V12Q8 -14 34 -14Z', '#2b3134', 2)
      + P('M34 -14H46Q28 -6 28 18V200Q28 226 52 246L44 248Q8 242 8 206V12Q8 -14 34 -14Z', tief) + P('M306 -14H294Q312 -6 312 18V200Q312 226 288 246L296 248Q332 242 332 206V12Q332 -14 306 -14Z', tief)
      + P('M56 -12H284Q294 -12 292 -2L286 16Q170 30 54 16L48 -2Q46 -12 56 -12Z', '#3b4448', 1.200) + reihe(2, (k) => reihe(11, (i) => disc(68 + i * 20.400, -3 + k * 13, 1.500, '#2a3135', 0))) + L('M50 30Q170 46 262 34', '#15181a', 4.500) + reihe(5, (i) => box(74 + i * 40, 32 + Math.sin(i / 4 * 3.14) * 5, 5, 8, 1.500, '#5d676b'))
      + (o.jeep || o.bau === 'zweitakt' ? '' : [36, 304].map((x) => disc(x, 70, 25, tief) + disc(x, 70, 13, NACHT) + rays(x, 70, 3, () => `<circle cy="-18.500" r="3.200" fill="#aab2b5" stroke="${O}"/>`)).join(''));
  }
  /** Front über dem Kühler: Schlossträger mit Haubenschloss, davor Stoßfänger und Scheinwerfer */
  function front(c, j, o) {
    const f = (j && j.farbe) || c.farben[0], lampe = (x, s) => { if (s > 0 && weg(j, 'strom.scheinwerfer')) return P(`M${x} 238q${-46 * s} 4 ${-62 * s} 14l6 24q${34 * s} 6 ${58 * s} -6z`, '#15181a') + hose(`M${x - 24 * s} 250q8 10 4 16`, 4, '#7a4a2a');
      return c.round ? disc(x - 30 * s, 261, o.jeep ? 21 : 18, '#c6d3d6') + disc(x - 30 * s, 261, 11, '#eef6f6') + L(`M${x - 30 * s - 8} 252q7 -6 15 -3`, '#fff', 2.4) : P(`M${x} 236q${-40 * s} 4 ${-74 * s} 16q${6 * s} 22 ${26 * s} 26q${30 * s} 0 ${46 * s} -16z`, '#cfdcde') + disc(x - 26 * s, 256, 9, '#eef6f6') + disc(x - 48 * s, 262, 6.500, '#eef6f6') + P(`M${x} 236q${-10 * s} 1 ${-18 * s} 3l${4 * s} 14l${15 * s} 8z`, '#ee9a34', 1.200); };
    return P('M40 244H300L318 262Q300 290 170 294Q40 290 22 262Z', o.jeep ? f : NACHT) + (o.jeep ? reihe(7, (i) => box(107 + i * 19, 258, 11, 32, 5, '#15181a')) : fins(74, 262, 192, 24, 4)) + P('M-28 276Q60 306 170 308T368 276Q360 326 296 342Q170 358 44 342Q-20 326 -28 276Z', /chrom|schiene/.test(c.bumper) ? '#c9d1d3' : c.bumper === 'black' || o.jeep ? '#2f3639' : ton(f, 1.04), 2) + box(134, 316, 72, 18, 3, '#f4f5f0') + T(170, 330, 'WERKSTATT', 11, O)
      + P('M56 236H284L292 250H48Z', '#3f484c') + box(154, 238, 32, 14, 4, STAHL) + L('M162 245h16', O, 2.600) + lampe(332, 1) + lampe(8, -1);
  }
  /** Lüfter auf der Wasserpumpe: ein großer in der Mitte, die Kupplung ist die helle Nabe */
  /** Lüfter mit Ölmotor vom Grand Cherokee: ein großes Rad, davor der gegossene Motor mit zwei Rohren */
  const oelrad = (x, y) => `<ellipse cx="${x}" cy="${y + 1}" rx="80" ry="7.500" fill="#15181a" stroke="${O}"/>` + reihe(11, (i) => L(`M${x - 72 + i * 14.5} ${y - 3}l5 8`, '#5d686c', 3.400)) + `<path d="M${x - 8} ${y - 8}v-9q0 -5 -6 -5h-26M${x + 8} ${y - 8}v-15q0 -5 -6 -5h-42" fill="none" stroke="${O}" stroke-width="6"/><path d="M${x - 8} ${y - 8}v-9q0 -5 -6 -5h-26M${x + 8} ${y - 8}v-15q0 -5 -6 -5h-42" fill="none" stroke="#c3cbce" stroke-width="3.600"/>` + `<ellipse cx="${x}" cy="${y - 4}" rx="24" ry="9" fill="#8d979b" stroke="${O}"/>` + box(x + 16, y - 13, 20, 11, 3, '#30373a');
  const viskorad = (x, y) => box(x - 5, y - 20, 10, 16, 2, STAHL) + `<ellipse cx="${x}" cy="${y + 1}" rx="76" ry="7.500" fill="#15181a" stroke="${O}"/>` + reihe(9, (i) => L(`M${x - 66 + i * 16} ${y - 3}l5 8`, '#5d686c', 3.400)) + `<ellipse cx="${x}" cy="${y - 3}" rx="20" ry="8" fill="#c3cbce" stroke="${O}"/>` + reihe(5, (i) => L(`M${x - 12 + i * 6} ${y - 8}v9`, '#7f8b8f', 1.400));
  const kuehler = (j, a = 66, b = 274, y = 212, ein = false) => (weg(j, 'kuehl.kuehler') ? (weg(j, 'kuehl.kondensator') ? '' : box(a + 4, y + 16, b - a - 8, 8, 2, '#a9b3b7')) : box(a, y + 8, b - a, 18, 5, NACHT) + vf(a + 8, y + 12, b - a - 16, 10, 26))
    + (weg(j, 'kuehl.luefter') ? '' : P(`M${a + 14} ${y + 10}V${y}q0 -8 8 -8h${b - a - 44}q8 0 8 8v10z`, MATT) + (ein ? (ein === 'oel' ? oelrad : viskorad)((a + b) / 2, y) : [.32, .7].slice(0, b - a > 170 ? 2 : 1).map((t) => { const x = a + (b - a) * t; return `<ellipse cx="${x}" cy="${y + 1}" rx="33" ry="6.500" fill="#15181a" stroke="${O}"/>` + reihe(5, (i) => L(`M${x - 24 + i * 12} ${y - 3}l4 8`, '#5d686c', 3)); }).join('')));
  /** Beim RX-8 liegt der Kühler schräg, darum sieht man von oben beide Lüfter fast ganz */
  const schraegkuehler = (j) => (weg(j, 'kuehl.kuehler') ? (weg(j, 'kuehl.kondensator') ? '' : P('M70 236L84 176H256L270 236Z', '#a9b3b7') + vf(92, 182, 156, 50, 22)) : P('M66 238L82 168H258L274 238Z', NACHT) + vf(90, 174, 160, 56, 24)
    + (weg(j, 'kuehl.luefter') ? '' : P('M74 232L88 166H252L266 232Z', MATT) + [126, 214].map((x) => `<ellipse cx="${x}" cy="200" rx="37" ry="27" fill="#15181a" stroke="${O}"/>` + reihe(7, (i) => `<path d="M${x} 200l${(Math.cos(i * .898) * 33).toFixed(1)} ${(Math.sin(i * .898) * 24).toFixed(1)}" stroke="#5d686c" stroke-width="5"/>`) + `<ellipse cx="${x}" cy="200" rx="10" ry="7.500" fill="#4a5458" stroke="${O}"/>`).join('')));
  const kschlauch = (j, d) => (weg(j, 'kuehl.schlauch') ? '' : hose(d, 11, '#262c2f'));
  function tank([art, x, y], j, col = '#d06fa0') {
    const zu = weg(j, 'kuehl.deckel') ? disc(x, y - 4, 8, '#15181a') : disc(x, y - 4, 10, '#2f6fa8') + rays(x, y - 4, 8, () => '<path d="M0 -9.500v3" stroke="#173a5a" stroke-width="1.800"/>');
    if (art === 'kugel') return disc(x, y, 19, '#e6ebe6') + `<path d="M${x - 17} ${y + 6}a18 18 0 0 0 34 0z" fill="${col}" opacity=".55"/>` + L(`M${x - 18} ${y + 3}h36`, '#9aa7a2', 1.200) + zu;
    if (art === 'rund') return disc(x, y, 18, '#2f3639') + zu;
    return box(x - 17, y - 20, 34, 40, 9, '#e6ebe6') + `<rect x="${x - 15}" y="${y + 6}" width="30" height="12" rx="5" fill="${col}" opacity=".55"/>` + zu;
  }
  function batterie([x, y, w, h], j) {
    if (weg(j, 'strom.batterie')) return box(x, y, w, h, 5, '#1b1f21') + L(`M${x + 8} ${y + h - 9}h${w - 16}`, '#3a4246', 4) + L(`M${x + 12} ${y + 14}q-8 -14 4 -20`, '#1f2426', 5) + L(`M${x + w - 12} ${y + 14}q8 -14 -4 -20`, '#a5342a', 5);
    return box(x, y, w, h, 5, '#2b3235') + box(x + 5, y + h - 17, w - 10, 12, 2, '#d9c23c') + T(x + w / 2, y + h - 7, '12 V', 10, O) + L(`M${x + 13} ${y + 11}q-14 -12 -2 -20`, '#1f2426', 5) + L(`M${x + w - 13} ${y + 11}q14 -12 0 -22`, '#a5342a', 5) + disc(x + 13, y + 11, 6, STAHL) + disc(x + w - 13, y + 11, 7, '#c23a2d') + T(x + 13, y + 15, '−', 12, O) + T(x + w - 13, y + 15.500, '+', 12, '#fff');
  }
  const pol = ([x, y]) => box(x - 15, y - 13, 30, 26, 5, NACHT) + box(x - 9, y - 8, 18, 16, 4, '#c23a2d') + T(x, y + 5, '+', 14, '#fff');
  /** Bremsventil der Hydropneumatik: kein Verstärker und kein Behälter, nur eine Druckleitung hinein und zwei Leitungen zu den Rädern */
  const bremsventil = (j, x = 278, y = 18) => (weg(j, 'hydr.hbz') ? disc(x, y, 8, '#15181a') : L(`M${x} ${y - 24}V${y - 10}`, O, 6) + L(`M${x} ${y - 24}V${y - 10}`, '#58b368', 2) + L(`M${x - 6} ${y + 14}q-10 10 -4 24M${x + 6} ${y + 14}q10 10 4 24`, '#aab4b8', 2.600) + box(x - 13, y - 14, 26, 30, 4, ALU) + [-5, 5].map((v) => disc(x + v, y + 8, 2.600, '#59646a', 1)).join('') + disc(x, y - 4, 4.500, '#59646a', 1));
  /** Bremskraftverstärker mit Hauptzylinder und Behälter, Linkslenker */
  const brems = (c, j, x = 278, y = 18) => (c.sbc ? (weg(j, 'hydr.hbz') ? disc(x, y, 9, '#15181a') : box(x - 13, y - 22, 26, 30, 5, ALU) + box(x - 9, y - 16, 18, 14, 3, NACHT)) : weg(j, 'hydr.bkv') ? disc(x, y, 11, '#15181a') + rays(x, y, 4, () => disc(0, -16, 2.600, STAHL, 1)) : disc(x, y, 23, NACHT) + ring(x, y, 16, 1.600, '#4a5458')) + (Kabine.servo(c) && da(j, 'hydr.uleitung') ? hose(`M${x - 15} ${y - 8}Q${x - 34} ${y - 14} ${x - 44} ${y + 10}`, 5, '#1f2426') : '')
    + (weg(j, 'hydr.hbz') ? L(`M${x - 6} ${y + 30}q-10 8 -4 18M${x + 6} ${y + 30}q10 8 4 18`, '#aab4b8', 2.600) : box(x - 8, y + 16, 16, 24, 4, STAHL) + box(x - 15, y + 12, 30, 22, 5, '#e9ebe0') + disc(x, y + 21, 8, '#d9b23c') + L(`M${x - 5} ${y + 21}h10`, O, 1.800));
  /** Hydraulikeinheit der elektrischen Bremse mit Steuergerät, Pumpenmotor und Druckspeicher */
  const elbremse = (j, x = 262, y = 142) => (weg(j, 'sbc.hydr') ? box(x + 4, y + 8, 44, 34, 5, '#15181a') + L(`M${x + 12} ${y + 40}q-8 8 -4 14M${x + 24} ${y + 40}q8 8 4 14`, '#aab4b8', 2.400)
    : [10, 20, 30, 40].map((a) => L(`M${x + a} ${y + 38}v14`, O, 4) + L(`M${x + a} ${y + 38}v14`, '#aab4b8', 2.200)).join('') + (da(j, 'sbc.pumpe') ? box(x - 14, y + 16, 18, 20, 5, '#59656a') : '') + box(x, y + 12, 50, 30, 4, ALU) + box(x + 2, y, 46, 22, 5, NACHT) + (da(j, 'sbc.stecker') ? box(x + 26, y - 5, 18, 11, 3, '#8d979b') : '')) + (da(j, 'sbc.speicher') ? disc(x + 59, y + 27, 12, '#30373a') + `<path d="M${x + 51} ${y + 23}a10 10 0 0 1 8 -5" fill="none" stroke="#8b969b" stroke-width="2"/>` : '');
  /** Hydropneumatik: der Behälter mit dem grünen Öl, der Druckregler vorn am Block und die Kugeln auf den Federbeindomen */
  const hydraulik = (j, [x, y]) => [['kugelv1', 312, 74], ['kugelv2', 36, 70]].map(([k, u, v]) => (weg(j, `hydro.${k}`) ? disc(u, v, 9, STAHL) + disc(u, v, 5, LOCH, 1) : disc(u, v, 15, '#4d6b58') + ring(u, v, 11, 1.200, 'rgba(0,0,0,.35)') + `<path d="M${u - 9} ${v - 2}a9 9 0 0 1 8 -7" fill="none" stroke="#a9c4b1" stroke-width="2.200" stroke-linecap="round"/>`)).join('')
    + (weg(j, 'hydro.behaelter') ? box(x - 14, y - 12, 28, 24, 4, LOCH) : L(`M${x - 8} ${y + 14}v10M${x} ${y + 14}v10M${x + 8} ${y + 14}v10`, '#69757b', 2.400) + box(x - 16, y - 16, 32, 32, 6, '#d5dccb') + box(x - 12, y + 1, 24, 11, 3, '#58b368') + disc(x, y - 6, 7, '#2f7a45'));
  const wisch = ([x, y]) => disc(x, y, 9.500, '#2f6fa8') + L(`M${x - 5} ${y + 3}q5 -9 10 0M${x} ${y - 5}v3`, '#dfeaf2', 1.700);
  const servo = ([x, y]) => disc(x, y, 12, '#e3e7e2') + disc(x, y, 8, NACHT) + L(`M${x - 4} ${y}h8M${x} ${y - 4}v8`, '#aab2b5', 1.700);
  const kasten = ([x, y, w, h]) => box(x, y, w, h, 4, '#1f2426') + L(w > h ? `M${x + 7} ${y + h / 2}h${w - 14}` : `M${x + w / 2} ${y + 7}v${h - 14}`, '#4a5458', 3);
  /** Luftfilterkasten: ohne Filter ist er offen */
  function luft([x, y, w, h], j, c) {
    if (B(c).filterdeckel && da(j, 'motor.abdeckung')) return P(`M${x - 22} ${y + 6}H${x + w - 8}Q${x + w} ${y + 6} ${x + w} ${y + 14}V${y + h - 8}Q${x + w} ${y + h} ${x + w - 8} ${y + h}H${x + 6}Q${x - 4} ${y + h} ${x - 8} ${y + h - 10}H${x - 22}Z`, '#2f3639') + vf(x + 4, y + 13, w - 14, h - 20, Math.round(w / 8));
    if (weg(j, 'motor.luftfilter')) return box(x, y, w, h, 7, '#15181a') + box(x + 5, y + 5, w - 10, h - 10, 4, '#2f3639');
    return box(x, y, w, h, 7, '#30373a') + vf(x + 8, y + 7, w - 16, h - 14, Math.round(w / 8)) + [[x + 9, y], [x + w - 9, y], [x + 9, y + h], [x + w - 9, y + h]].map(([a, b]) => box(a - 4, b - 3, 8, 6, 2, STAHL)).join('');
  }
  const rohr = (d, j) => (weg(j, 'motor.schlauch') || !d ? '' : hose(d, 17, '#2a3033') + `<path d="${d}" fill="none" stroke="#15181a" stroke-width="17" stroke-dasharray="1.800 6" opacity=".55"/>`);
  /** Riemenscheibe von oben: Man sieht nur die Kante. quer = Achse waagrecht im Bild */
  const scheibe = (x, y, w, h, quer) => box(x, y, w, h, 3, STAHL) + (quer ? reihe(3, (i) => L(`M${x + (i + 1) * w / 4} ${y + 2}v${h - 4}`, '#59646a', 1.200)) : reihe(3, (i) => L(`M${x + 2} ${y + (i + 1) * h / 4}h${w - 4}`, '#59646a', 1.200)));
  const oeldeckel = (x, y) => disc(x, y, 10, '#1f2426') + disc(x, y, 7, '#d9b23c') + L(`M${x - 4.500} ${y}h9`, O, 2.200);
  /** Hitzeblech mit Noppen, davor beim Turbo der Lader */
  const heiss = (x, y, w, h, turbo, j) => (weg(j, 'abgas.schild') ? box(x, y + 3, w, h - 6, 6, '#8d7a68') + reihe(4, (i) => (w > h ? L(`M${x + (i + .5) * w / 4} ${y + 2}v${h - 4}`, '#6b5a4a', 3) : L(`M${x + 2} ${y + (i + .5) * h / 4}h${w - 4}`, '#6b5a4a', 3))) : box(x, y, w, h, 7, '#c0c6c4') + reihe(Math.round(w * h / 150), (i) => { const n = Math.max(1, Math.round(w / 12)); return `<circle cx="${(x + 7 + (i % n) * ((w - 14) / Math.max(1, n - 1))).toFixed(1)}" cy="${(y + 6 + Math.floor(i / n) * 11).toFixed(1)}" r="1.600" fill="#8d979b"/>`; }))
    + (turbo ? (weg(j, 'abgas.turbo') ? '' : disc(x + (w > h ? w * .3 : w / 2), y + (w > h ? h / 2 : h * .34), 14, '#a08c78') + disc(x + (w > h ? w * .3 : w / 2), y + (w > h ? h / 2 : h * .34), 6, '#4a4038')) : '');

  // Zylinderkopf, Zündung und Einspritzung sind dieselben Bilder wie bei „Zylinderkopf“ und „Zündung & Luft“, nur kleiner und in die Einbaulage gedreht
  /** Platz des vorderen oder einzigen Kopfs: [x, y, b, h], ob er längs liegt und ob der Auspuff unten oder rechts im Bild ist */
  function kopfplatz(c, o) {
    const x0 = o.x || 92, um = B(c).um ? 1 : 0, y0 = c.zyl === 6 ? 10 : 22;
    return o.bau === 'flach' ? [[66, 43, 46, 92], 1, 0] : o.bau === 'v8' ? [[78, 20, 40, 136], 1, 0] : o.bau === 'v6' ? [[x0 + 4, 128, LANG[6] - 8, 38], 0, 1] : o.bau === 'quer' ? [[x0 + 4, 74, LANG[c.zyl] - 8, 64], 0, um] : [[134, y0 + 5, 72, 158 - y0], 1, um];
  }
  /** Längs eingebaut liegt die Riemenseite unten. s und t = Maßstab entlang und quer zum Motor */
  const einpassen = ([[x, y, , h], laengs], s, t, bild) => `<g transform="translate(${x} ${laengs ? y + h : y})${laengs ? ' rotate(-90)' : ''} scale(${s.toFixed(3)} ${t.toFixed(3)})">${bild}</g>`;
  /** Kopf von oben, Schicht für Schicht freigelegt. r = Zylinder darunter ab der Riemenseite */
  function kopf(c, j, platz, r) {
    const [[, , w, h], laengs, um] = platz, b = B(c), s = (laengs ? h : w) / 222, K = MB.feld(0, 0, 222, (laengs ? w : h) / s, r.length, um), stange = MB.unten(c), kipp = stange || /^kipp/.test(b.vt);
    const ab = (k) => weg(j, `kopf.${k}`) && (!Zylinder.ZWEI[c.id] || Zylinder.kopfreihe(c, j) === r);
    return einpassen(platz, s, s, ab('kopf') ? MB.deck(c, K, r.map(() => '')) : !ab('deckel') ? MB.haube(c, K, r)
      : MB.platte(c, K) + (kipp || ab('stoessel') ? '' : MB.stoessel(c, K)) + (stange || b.einteil || ab('nocken') ? '' : MB.wellen(c, K, r)) + (!kipp || ab('kipp') ? '' : MB.kipphebel(c, K)) + MB.elemente(c, K, j));
  }
  /** Kerzen, Spulen, Zündkabel und Verteiler an diesen Kopf setzen, beim Diesel die Injektoren. i = welcher Kopf, nur = davon bloß diese Teile */
  function anbau(c, j, platz, i = 0, nur = 0) {
    const [[, , w, h], laengs] = platz, K = MB.plan(c).K[i], r = Zylinder.reihen(c)[i], was = nur || c.sprit === 'D' ? nur || /^(kerze|duese)/ : /^(kerze|spule|zspule|verteiler|vlaeufer|vkappe|zkabel|vflansch|vergaser)/;
    const bild = teile('motor', c, j).filter((p) => was.test(p.id) && da(j, `motor.${p.id}`) && (!/\d/.test(p.id) || r.includes(+p.id.slice(-1)))).map((p) => p.d(c, j)).join('');
    return einpassen(platz, (laengs ? h : w) / K.w, (laengs ? w : h) / K.h, `<g transform="translate(${-K.x} ${-K.y})">${B(c).sprit === 'pumpe' && !B(c).reihe ? MB.pumpenbild(c, 44) : ''}${bild}</g>`);
  }
  /** Die Reihenpumpe liegt neben dem Motor unter dem Saugrohr */
  const reihenpumpe = (c, platz) => { const [[, , w, h], laengs] = platz, K = MB.plan(c).K[0]; return einpassen(platz, (laengs ? h : w) / K.w, (laengs ? w : h) / K.h, `<g transform="translate(${-K.x} ${-K.y})">${MB.pumpenbild(c)}</g>`); };
  /** So wie der Motor gezeichnet wird. Bei einem umgedrehten Motor dreht sich der Punkt danach noch mit. */
  const oelplatz = (c, o) => { if (o.oel) return o.oel; const [[x, y, w, h], laengs, um] = kopfplatz(c, o), [a, q] = MB.OEL[c.id], t = um ? 1 - q : q; return laengs ? [x + w * t, y + h * (1 - a)] : [x + w * a, y + h * t]; };
  /** Der gelbe Öldeckel sitzt auf seinem Ventildeckel, solange der drauf ist */
  const oel = (c, j, o) => (!o.oel && (weg(j, 'kopf.deckel') || weg(j, 'kopf.kopf')) && Zylinder.kopfreihe(c, j)[0] === MB.oelreihe(c)[0] ? '' : oeldeckel(...oelplatz(c, o)));
  /** Saugrohr aus Alu oder Kunststoff: ein Sammler und je Zylinder ein Arm. seite = 1: Der Kopf liegt darüber oder links davon. Ohne Saugrohr sieht man die Einlasskanäle. */
  function saug(c, j, x, y, w, h, quer, seite) {
    const b = B(c), n = c.zyl, alu = b.saug === 'alu', M = (i) => (quer ? x + w * (i + .5) / n : y + h * (i + .5) / n);
    if (weg(j, 'motor.saugrohr')) return reihe(n, (i) => (quer ? box(M(i) - 8, seite > 0 ? y - 1 : y + h - 9, 16, 10, 4, LOCH) : box(seite > 0 ? x - 1 : x + w - 9, M(i) - 8, 10, 16, 4, LOCH)));
    const [kx, ky, kw, kh] = quer ? [x, y + (seite > 0 ? h * .4 : 0), w, h * .6] : [x + (seite > 0 ? w * .4 : 0), y, w * .6, h];
    const arme = reihe(n, (i) => (quer ? box(M(i) - 7, y, 14, h, 5, alu ? '#b0babd' : '#3a4246') : box(x, M(i) - 7, w, 14, 5, alu ? '#b0babd' : '#3a4246')));
    return box(kx, ky, kw, kh, 8, alu ? ALU : '#2f3639') + (b.llk ? box(kx + 4, ky + 3, kw - 8, kh - 6, 4, ALU) + (quer ? vf : fins)(kx + 9, ky + 6, kw - 18, kh - 12, 14) : arme); // llk: Der Ladeluftkühler sitzt mitten im Saugrohr
  }
  /** Kunststoffplatte über dem Motor, geformt wie im Einzelbild. Beim V liegt sie zwischen den Köpfen, beim Volvo nur über den Spulen. */
  function deckel(c, o, x, y, w, h) {
    const [, t, tf, f = '#2f3639'] = o.d, glatt = /^v/.test(o.bau) || !!B(c).schmal, g = Math.min(19, h * .72, w / (t.length * .62));
    return (glatt ? box(x, y, w, h, Math.min(11, h / 4), f) + (h < 40 ? '' : box(x + 8, y + 8, w - 16, h - 16, 7, 'rgba(255,255,255,.07)') + L(`M${x + 16} ${y + h - 13}h${w - 32}M${x + 16} ${y + h - 18}h${w - 32}`, LOCH, 1.6, .7)) : `<g transform="translate(${x} ${y}) scale(${(w / 230).toFixed(3)} ${(h / 180).toFixed(3)}) translate(-24 0)">${MB.plattform(c, 0, f)}</g>`)
      + T(x + w * (c.id === 'e90' ? .587 : .5), y + h / 2 + g * .36, t, g.toFixed(1), tf, 'letter-spacing=".5"');
  }

  // ---------- Bauarten ----------
  /** Steuertrieb von der Seite: Deckel oder, wenn er ab ist, Riemen oder Kette */
  function steuer(c, j, x, y, w, h, quer) {
    const s = c.steuer === 'Kette' ? 'kette' : 'zahn', offen = weg(j, `${s}.deckel`), kette = s === 'kette', trieb = weg(j, kette ? 'kette.kette' : 'zahn.zriemen');
    if (!offen) return box(x, y, w, h, 6, kette ? ALU : NACHT) + (quer ? reihe(4, (i) => disc(x + w / 2, y + 9 + i * (h - 18) / 3, 2.800, kette ? '#7c888d' : '#aab2b5', 1)) : reihe(4, (i) => disc(x + 9 + i * (w - 18) / 3, y + h / 2, 2.800, kette ? '#7c888d' : '#aab2b5', 1)));
    const band = quer ? `M${x + w / 2} ${y + 6}v${h - 12}` : `M${x + 6} ${y + h / 2}h${w - 12}`;
    return box(x, y, w, h, 4, '#4d5654') + (quer ? box(x + 3, y + 8, w - 6, h * .34, 3, STAHL) + box(x + 5, y + h * .7, w - 10, h * .2, 3, STAHL) : box(x + w * .1, y + 3, w * .34, h - 6, 3, STAHL) + box(x + w * .56, y + 3, w * .34, h - 6, 3, STAHL)) + (trieb ? '' : kette ? L(band, O, 9) + `<path d="${band}" stroke="#c2cacd" stroke-width="6" stroke-dasharray="6 2.500" fill="none"/>` : L(band, O, 12) + L(band, '#2a3033', 9.500) + `<path d="${band}" stroke="#6b767a" stroke-width="8" stroke-dasharray="1.500 3" fill="none"/>`);
  }
  /** Glocke und Gehäuse vom Getriebe neben dem Motor, x1 = dort hört der Motor auf */
  const getriebe = (x1) => P(`M${x1 - 6} 100h30l18 16v46l-16 18h-32z`, ALU) + fins(x1 + 2, 118, 34, 50, 6) + disc(x1 + 22, 112, 8, STAHL);
  /** Blick durch den leeren Motorraum: Längsträger, Achsträger mit Lenkgetriebe, darunter der Werkstattboden */
  const grube = (c, j) => P('M56 38H284V208H56Z', '#15181a', 1.4) + P('M78 50H262V200H78Z', '#a4aaa3', 1) + [56, 264].map((x) => box(x, 38, 20, 170, 3, ton(hell((j && j.farbe) || c.farben[0]), .5)) + [62, 122, 184].map((y) => disc(x + 10, y, 3.4, '#15181a', 1)).join('')).join('')
    + P('M72 70H268V96H236L228 148H268V174H72V148H112L104 96H72Z', '#3b4448') + P('M124 96H216L210 148H130Z', '#8f968f', 1.2) + [84, 256].map((x) => [82, 160].map((y) => disc(x, y, 4, STAHL, 1)).join('')).join('') + L('M70 60H270', O, 11) + L('M70 60H270', '#8d979b', 8) + [92, 230].map((x) => box(x, 54, 18, 12, 3, NACHT)).join('');
  /** Leerer Motorraum beim Verbrenner. Der Klimakompressor hängt an seinen Leitungen, der Umriss zeigt, wo der Motor hingehört. */
  function leer(c, j, o) {
    const q = /quer|v6/.test(o.bau), breit = o.bau === 'flach', x0 = q ? (o.x || 92) - 6 : breit ? 72 : 104, w = q ? LANG[c.zyl] + 12 : breit ? 196 : 132, h = q ? 158 : c.wankel ? 136 : 164, klima = teil('riemen.klima').wenn(c) && da(j, 'riemen.klima');
    return grube(c, j) + (c.id === 'prius' ? getriebe(232) : '') + (klima ? `<g${breit ? ' transform="translate(340 0) scale(-1 1)"' : ''}>${hose('M66 196Q70 170 84 168', 5, '#30373a') + hose('M60 192Q62 158 86 158', 5, '#30373a') + box(80, 152, 34, 26, 6, ALU) + disc(80, 165, 9, NACHT)}</g>` : '')
      + `<rect x="${x0}" y="${q ? 26 : 8}" width="${w}" height="${h}" rx="9" fill="none" stroke="#f8f9f4" stroke-width="2.4" stroke-dasharray="8 6" opacity=".8"/>` + T(x0 + w / 2, { mx5: 76, a4: 124, rx8: 60 }[c.id] || (q ? 116 : 100), 'Motor am Ständer', 14, '#f8f9f4', 'paint-order="stroke" stroke="#2b3134" stroke-width="5" stroke-linejoin="round"');
  }
  /** Quer eingebaut: Riemen und Kette links im Bild, Getriebe rechts */
  function quer(c, j, o) {
    const b = B(c), l = LANG[c.zyl], x0 = o.x || 92, x1 = x0 + l, v6 = o.bau === 'v6', platz = kopfplatz(c, o), um = platz[2], R = Zylinder.reihen(c), cover = o.d[0] === 'platte' && da(j, 'motor.abdeckung');
    let s = getriebe(x1) + (c.boden ? '' : hose(`M${x1 + 22} 112Q${x1 + 34} 70 236 -6`, 5, '#1f2426') + hose(`M${x1 - 52} 74Q${x1 - 46} 40 ${x1 - 62} 8`, 7, '#30373a') + hose(`M${x1 - 36} 74Q${x1 - 28} 42 ${x1 - 44} 10`, 7, '#30373a'));
    if (Raeder.ist(c)) s += (weg(j, 'riemen.klima') ? '' : box(x1 - 104, 178, 40, 40, 7, '#a9b3b7') + disc(x1 - 84, 204, 6, '#59646a', 1.2)) + (weg(j, 'riemen.lima') ? box(x1 - 60, 178, 58, 42, 7, '#2b3134') : box(x1 - 60, 176, 58, 46, 9, ALU) + vf(x1 - 54, 198, 46, 20, 6)); // hängen vorn am Rädergehäuse, unter dem Saugrohr
    s += box(x0, 60, l, 122, 8, b.guss ? GUSS : ALU);
    if (v6) {
      // Zwei Köpfe, der hintere liegt an der Spritzwand. Das Saugrohr sitzt dazwischen, darauf der Spulenblock, und seine Kabel laufen nach vorn und nach hinten.
      const M = (i) => x0 + l * (i + .5) / 3, zu = da(j, 'motor.saugrohr');
      s += kopf(c, j, [[x0 + 4, 46, l - 8, 30], 0, 0], R[0]) + kopf(c, j, platz, R[1]) + (zu ? reihe(3, (i) => box(M(i) - 9, 104, 18, 30, 7, ALU)) + (cover ? '' : box(x0 + 6, 70, l - 12, 46, 14, '#8d979b') + fins(x0 + 20, 78, l - 44, 28, 4)) : box(x0 + 6, 76, l - 12, 52, 4, '#4d5654') + reihe(3, (i) => [84, 122].map((y) => box(M(i) - 9, y - 6, 18, 11, 4, LOCH)).join('')));
      s += `<g transform="translate(${x0 + 4} 46) scale(.631 .43) translate(-28 -70)">${['zspule', 'zkabel'].filter((k) => da(j, `motor.${k}`)).map((k) => teil(`motor.${k}`).d(c, j)).join('')}</g>` + (cover ? deckel(c, o, x0 + 6, 70, l - 12, 48) : '');
    } else {
      s += heiss(x0 + 16, um ? 164 : 44, l - 34, um ? 26 : 24, c.turbo, j) + (um || b.gegen ? saug(c, j, x0 + 14, 44, l - 28, 32, 1, -1) : saug(c, j, x0 + 14, 138, l - 28, 40, 1, 1)) + kopf(c, j, platz, R[0]) + anbau(c, j, platz);
      if (cover) s += b.schmal ? deckel(c, o, x0 + 6, 95, l - 12, 22) : deckel(c, o, x0 + 7, 100, o.luft[0] > x0 && o.luft[0] < x1 - 20 && o.luft[1] > 95 ? o.luft[0] - x0 - 10 : l - 14, 64);
    }
    s += oel(c, j, o);
    const raeder = Raeder.ist(c); if (raeder) s += box(x1 - 4, 60, 22, 118, 6, ALU) + reihe(5, (i) => disc(x1 + 7, 70 + i * 24, 2.800, '#7c888d', 1)); else s += steuer(c, j, x0 - 24, 66, 26, 108, 1); // Zahnräder sitzen beim Getriebe
    if (c.hv) s += disc(x0 - 6, 148, 11, STAHL); // dieser Motor hat keinen Riementrieb
    if (raeder) return s;
    s += box(x0 - 22, 180, 54, 30, 8, ALU) + vf(x0 - 14, 184, 40, 22, 7) + scheibe(x0 - 42, 122, 18, 42, 1) + scheibe(x0 - 41, 182, 16, 26, 1);
    if (weg(j, 'riemen.lima')) s += box(x0 - 24, 178, 58, 34, 8, '#2b3134') + L(`M${x0 - 14} 206h38`, '#59646a', 3);
    if (da(j, 'riemen.riemen')) s += L(`M${x0 - 33} 122V208`, O, 13) + L(`M${x0 - 33} 122V208`, '#30373a', 10) + L(`M${x0 - 36} 124V206M${x0 - 30} 124V206`, '#5a6468', 1.200);
    return s;
  }
  /** Der ganze Motor um die Mitte gedreht, nur die Schrift bleibt aufrecht. Flächen und Punkte drehen genauso mit. */
  const MITTE = [170, 121], drum = (x, y) => [2 * MITTE[0] - x, 2 * MITTE[1] - y];
  const umgedreht = (bild) => `<g transform="rotate(180 ${MITTE.join(' ')})">${bild.replace(/<text x="(-?[\d.]+)" y="(-?[\d.]+)"([^>]*?)font-size="([\d.]+)"/g, (m, x, y, r, g) => `<text transform="rotate(180 ${x} ${y - g * .36})" x="${x}" y="${y}"${r}font-size="${g}"`)}</g>`;
  /** Längs eingebaut: Riementrieb zum Kühler hin */
  function laengs(c, j, o) {
    const b = B(c), platz = kopfplatz(c, o), um = platz[2], l = c.zyl === 6 ? 158 : 146, y0 = 168 - l, cx = 170;
    let s = box(cx - 26, -8, 52, y0 + 14, 8, ALU) + box(cx - 52, y0, 104, l, 8, b.guss ? GUSS : ALU);
    s += heiss(um ? cx + (b.gegen ? 42 : 50) : cx - (b.gegen ? 68 : 76), y0 + 26, 26, l - 46, c.turbo, j) + (b.reihe ? reihenpumpe(c, platz) : '') + (!!um !== !!b.gegen ? saug(c, j, cx - 84, y0 + 20, 48, l - 40, 0, -1) : saug(c, j, cx + 36, y0 + 20, 50, l - 40, 0, 1));
    s += kopf(c, j, platz, Zylinder.reihen(c)[0]) + anbau(c, j, platz);
    if (b.schmal && da(j, 'motor.abdeckung')) { const [[x, y, w, h]] = platz, [t0, t1] = b.schmal; s += `<g transform="translate(${(x + w * t0).toFixed(1)} ${y + h - 5}) rotate(-90)">${deckel(c, o, 0, 0, h - 10, w * (t1 - t0))}</g>`; } // schmale Abdeckung über den Zündspulen, längs im Bild
    else if (o.d[0] === 'platte' && da(j, 'motor.abdeckung')) s += deckel(c, o, cx - 46, y0 + 44, 96, o.luft[1] < 150 && o.luft[0] < 200 ? 80 : l - 52);
    s += oel(c, j, o);
    if (o.hinten) s += steuer(c, j, cx - 46, y0 - 8, 92, 20, 0) + box(cx - 46, y0 + l - 4, 92, 18, 6, GUSS);
    else s += steuer(c, j, cx - 48, y0 + l - 6, 96, 24, 0);
    return s + riemenlaengs(c, j, cx, 62);
  }
  function riemenlaengs(c, j, cx, a) {
    const rechts = teil('riemen.klima').wenn(c) ? 'riemen.klima' : 'riemen.servo', d = `M${cx - a - 30} 195H${cx + a + 30}`;
    return (weg(j, 'riemen.lima') ? '' : box(cx - a - 32, 154, 34, 36, 7, ALU) + fins(cx - a - 28, 158, 26, 28, 6)) + (weg(j, rechts) ? '' : box(cx + a - 2, 154, 34, 36, 7, ALU) + fins(cx + a + 2, 158, 26, 28, 5)) + scheibe(cx - a - 28, 187, 26, 16) + scheibe(cx + a + 2, 187, 26, 16) + scheibe(cx - 22, 187, 44, 17) + (weg(j, 'riemen.riemen') ? '' : L(d, O, 11) + L(d, '#30373a', 8.500) + L(`M${cx - a - 28} 193H${cx + a + 28}M${cx - a - 28} 197H${cx + a + 28}`, '#5a6468', 1.200));
  }
  function v8(c, j, o) {
    const cx = 170, y0 = 14, l = 150;
    // links im Bild liegt die Beifahrerseite, die Riemenseite ist unten
    const bank = (x, i) => { const platz = [[x - 20, y0 + 6, 40, l - 14], 1, i], r = Zylinder.reihen(c)[i]; return box(x + (i ? 26 : -42), y0 + 18, 16, l - 34, 6, '#8d7a68') + kopf(c, j, platz, r) + (weg(j, 'kopf.deckel') && Zylinder.kopfreihe(c, j) === r ? '' : anbau(c, j, platz, i)); };
    let s = box(cx - 26, -8, 52, 24, 8, ALU) + box(cx - 92, y0 + 2, 184, l - 4, 12, B(c).guss ? GUSS : ALU) + bank(cx - 72, 0) + bank(cx + 72, 1) + oel(c, j, o);
    s += weg(j, 'motor.saugrohr') ? box(cx - 50, y0 + 8, 100, l - 30, 4, '#4d5654') + reihe(4, (i) => [-46, 38].map((x) => box(cx + x, y0 + 17 + i * 32, 8, 19, 4, LOCH)).join('')) : reihe(4, (i) => box(cx - 52, y0 + 18 + i * 32, 104, 17, 7, '#3a4246')) + (da(j, 'motor.abdeckung') ? deckel(c, o, cx - 44, y0 + 8, 88, l - 34) : box(cx - 34, y0 + 10, 68, l - 38, 14, '#4a5458') + vf(cx - 26, y0 + 18, 52, l - 56, 6));
    s += (weg(j, 'motor.drossel') ? '' : disc(cx, y0 + l - 16, 13, ALU) + `<ellipse cx="${cx}" cy="${y0 + l - 16}" rx="9" ry="3.500" fill="#c9a86a" stroke="${O}"/>`);
    return s + steuer(c, j, cx - 60, y0 + l - 2, 120, 22, 0) + riemenlaengs(c, j, cx, 66);
  }

  /** Boxer vorn: links im Bild die rechte Bank, rechts die linke, dazwischen das Saugrohr. Vorn läuft der Zahnriemen über die ganze Breite, davor zwei Riemen hintereinander. */
  function flach(c, j, o) {
    const cx = 170, y0 = 40, l = 98, M = (i) => y0 + l * (1 - (i + .5) / 2), R = Zylinder.reihen(c), je = (fn) => [0, 1].map((k) => reihe(2, (i) => fn(k, i, k ? 1 : -1))).join('');
    const bank = (k) => { const platz = [[k ? 228 : 66, y0 + 3, 46, l - 6], 1, k]; return kopf(c, j, platz, R[k]) + (weg(j, 'kopf.deckel') && Zylinder.kopfreihe(c, j) === R[k] ? '' : anbau(c, j, platz, k, /^kerze/)); };
    let s = box(cx - 32, -8, 64, y0 + 14, 8, ALU) + fins(cx - 26, 2, 52, 30, 5) + box(cx - 62, y0, 124, l, 10, ALU) + L(`M${cx} ${y0 + 3}v${l - 6}`, '#59646a', 3) + bank(0) + bank(1);
    if (weg(j, 'motor.saugrohr')) s += hose(`M112 ${y0 + l - 12}H228`, 9, '#8b969b') + disc(cx, y0 + 46, 9, NACHT) + disc(cx, y0 + 46, 3.500, STAHL, 1) + je((k, i) => box(k ? 219 : 111, M(i) - 8, 10, 16, 4, LOCH));
    else {
      s += je((k, i, r) => box(cx + (r < 0 ? -60 : 16), M(i) - 9, 44, 18, 8, '#b0babd')) + box(cx - 25, y0 + 7, 50, l - 16, 15, ALU) + L(`M${cx - 15} ${y0 + 18}v${l - 40}`, '#fff', 2.600, .5) + T(cx, y0 + 24, 'SUBARU', 10, '#59646a') + (weg(j, 'motor.drossel') ? '' : disc(cx, y0 + l - 14, 11, ALU) + `<ellipse cx="${cx}" cy="${y0 + l - 14}" rx="7.500" ry="3" fill="#c9a86a" stroke="${O}"/>`);
      s += [120, 220].map((x) => L(`M${x} ${y0 + 10}V${y0 + l - 10}`, O, 6.500) + L(`M${x} ${y0 + 10}V${y0 + l - 10}`, '#c6ced1', 4)).join('');
    }
    if (da(j, 'motor.zspule')) s += box(cx - 14, y0 + 36, 28, 26, 4, '#1f2426') + je((k, i, r) => disc(cx + r * 7, y0 + 55 - i * 12, 3.600, '#4a5458', 1));
    if (da(j, 'motor.zkabel')) s += je((k, i, r) => { const d = `M${cx + r * 7} ${y0 + 55 - i * 12}Q${cx + r * 52} ${M(i) + (i ? -22 : 10)} ${k ? 260 : 80} ${M(i)}`; return L(d, O, 5) + L(d, '#59646a', 3) + disc(k ? 260 : 80, M(i), 6, '#1b1f21'); });
    const riemen = (d) => L(d, O, 10) + L(d, '#30373a', 7.500) + L(d, '#5a6468', 1.200);
    s += steuer(c, j, 62, y0 + l - 2, 216, 22, 0) + oel(c, j, o);
    s += (weg(j, 'riemen.servo') ? '' : box(90, 157, 32, 30, 6, GUSS)) + (weg(j, 'riemen.lima') ? '' : box(148, 154, 42, 36, 8, ALU) + fins(153, 158, 32, 28, 6)) + (weg(j, 'riemen.klima') ? '' : box(212, 154, 40, 36, 7, ALU) + fins(217, 158, 30, 28, 5)) + scheibe(92, 187, 28, 15) + scheibe(154, 187, 30, 15) + scheibe(216, 187, 32, 15);
    return s + (weg(j, 'riemen.riemen2') ? '' : riemen('M166 198H250')) + (weg(j, 'riemen.riemen') ? '' : riemen('M90 193H186'));
  }

  // ---------- Flächen zum Antippen ----------
  /** Fläche eines umgedrehten Motors. Sie besteht nur aus M, H, V, h, v und z. */
  const gewendet = (d) => d.replace(/([MHVhv])(-?[\d.]+)(?: (-?[\d.]+))?/g, (m, b, x, y) => (b === 'M' ? `M${drum(+x, +y).join(' ')}` : b === 'H' ? `H${2 * MITTE[0] - x}` : b === 'V' ? `V${2 * MITTE[1] - x}` : b + -x));
  const cover = (c) => RAUM[c.id].d[0] === 'platte';
  function zonenquer(c, o) {
    const l = LANG[c.zyl], x0 = o.x || 92, x1 = x0 + l, st = c.steuer === 'Kette' ? 'kette' : 'zahn', v6 = o.bau === 'v6', auf = o.topf || o.luft[1] < 70; // Filter über dem Ventildeckel
    const z = [['kopf', 'Zylinderkopf', v6 ? recht(x0 + 4, 122, l, 58) : recht(x0 + 4, auf ? 90 : 42, l, auf ? 36 : 54), [x0 + l / 2 - 6, v6 ? 190 : 26]]];
    let m = v6 ? recht(x0 + 4, 48, l, 74) : recht(x0 + 4, auf ? 126 : 96, l, auf ? 60 : 90); if (auf) m += recht(x0 + 4, o.topf ? 12 : 42, l, o.topf ? 78 : 48); else if (o.luft[0] > x1 - 30) m += recht(...o.luft);
    z.push(['motor', 'Zündung & Luft', m, v6 ? [x0 + l / 2 - 6, 26] : [x0 + l / 2 + 22, B(c).kerze === 'mitte' || cover(c) ? 189 : 205]]);
    if (Raeder.ist(c)) { z[1][3] = [x0 + l / 2 - 42, 187]; return [...z, ['raeder', 'Zahnräder', recht(x1 - 6, 56, 28, 126), [x1 + 2, 164]], ['riemen', 'Nebentriebe', recht(x1 - 106, 190, 106, 34), [x1 - 42, 212]]]; }
    z.push([st, st === 'kette' ? 'Steuerkette' : 'Zahnriemen', recht(x0 - 27, 56, 31, 88), [52, 4]]);
    z.push(['riemen', 'Riementrieb', `M${x0 - 84} 96H${x0 - 27}V144H${x0 + 4}V176H${x0 + 44}V212H${x0 - 84}Z`, [56, 222]]);
    return z;
  }
  function zonenlaengs(c, o) {
    const st = c.steuer === 'Kette' ? 'kette' : 'zahn', hint = o.hinten, v = o.bau === 'v8';
    const z = v ? [['kopf', 'Zylinderkopf', recht(74, 14, 48, 146) + recht(218, 14, 48, 146), [96, 4]], ['motor', 'Zündung & Luft', recht(122, 8, 96, 142) + recht(...o.luft), [170, 122]]]
      : [['kopf', 'Zylinderkopf', recht(114, hint ? 38 : 4, 112, hint ? 34 : 60), [170, hint ? 54 : 6]], ['motor', 'Zündung & Luft', recht(94, hint ? 72 : 64, 156, hint ? 104 : 86) + (o.luft[0] < 90 || o.luft[0] > 230 ? recht(...o.luft) : ''), [170, hint ? 134 : 140]]];
    z.push([st, st === 'kette' ? 'Steuerkette' : 'Zahnriemen', hint ? recht(114, -8, 112, 46) : recht(114, 150, 112, 34), [170, hint ? 14 : 171]]);
    z.push(['riemen', 'Riementrieb', `M68 150H112V184H228V150H272V206H68Z`, [170, 196]]);
    return z;
  }

  const zonenflach = (c, o) => [['kopf', 'Zylinderkopf', recht(62, 38, 52, 98) + recht(226, 38, 52, 98), [104, 30]], ['motor', 'Zündung & Luft', recht(116, 36, 108, 100) + recht(...o.luft), [170, 98]], ['zahn', 'Zahnriemen', recht(62, 136, 216, 22), [208, 146]], ['riemen', 'Riementrieb', 'M86 158H256V208H86Z', [170, 180]]];

  /** Vom Wankelmotor sieht man oben das Saugrohr mit seinen Klappen, davor die Stirnseite mit der Dosierölpumpe */
  const zonenwankel = (c, o) => [['motor', 'Zündung & Luft', recht(98, 6, 146, 88) + recht(...o.luft), [166, 50]], ['wstirn', 'Stirnseite', recht(112, 94, 116, 26), [196, 107]], ['riemen', 'Riementrieb', recht(72, 120, 196, 30), [170, 138]]];

  // ---------- Der 911 und der Tesla ----------
  /** Zwei Klappen: hinten der Motor, vorn Batterie und Kühler */
  function elfer(c, j) {
    const f = (j && j.farbe) || c.farben[0];
    const lampe = (x, s) => (s > 0 && weg(j, 'strom.scheinwerfer') ? disc(x, 246, 19, '#15181a') : disc(x, 246, 19, '#c6d3d6') + disc(x, 246, 11, '#eef6f6') + L(`M${x - 9} 237q8 -7 16 -2`, '#fff', 2.400));
    return `<rect x="-900" y="-900" width="2200" height="2200" fill="#aeb4ad"/>` + P('M-60 -400Q-44 -40 -40 60Q-40 134 -20 141H360Q380 134 380 60Q384 -40 400 -400Z', f, 2) + P('M-10 -400L22 -34H318L350 -400Z', '#8b9fa1', 2)
      + P('M32 -14H308Q326 -14 324 2L313 110Q309 130 288 130H52Q31 130 27 110L16 2Q14 -14 32 -14Z', '#2b3134', 2) + T(170, 138.500, 'CARRERA', 7.500, ton(hell(f), .5), 'letter-spacing="3"')
      // Heckmotor, von hinten gesehen. Ist er heraus, schaut man auf den Träger, an dem er hängt.
      + (weg(j, 'heben.motor') ? P('M40 40H300L292 116H48Z', '#15181a', 1.4) + P('M62 50H278L272 108H68Z', '#a4aaa3', 1) + P('M58 62H282V80H238L230 96H110L102 80H58Z', '#3b4448') + [74, 266].map((x) => disc(x, 71, 5, STAHL, 1)).join('') + '<rect x="50" y="44" width="240" height="70" rx="9" fill="none" stroke="#f8f9f4" stroke-width="2.4" stroke-dasharray="8 6" opacity=".8"/>' : box(44, 74, 252, 40, 14, GUSS) + [36, 250].map((x, b) => box(x, 64, 54, 48, 8, weg(j, 'kopf.deckel') ? ALU : '#4a5458') + (weg(j, 'kopf.deckel') ? box(x + 6, 80, 42, 8, 4, STAHL) + box(x + 6, 94, 42, 8, 4, STAHL) : reihe(3, (i) => { const k = Zylinder.reihen(c)[b][i]; return weg(j, `motor.spule${k}`) ? disc(x + 10.5 + i * 16, 86, 6, '#15181a') + (weg(j, `motor.kerze${k}`) ? '' : disc(x + 10.5 + i * 16, 86, 3, '#f1f2ee')) : box(x + 4 + i * 16, 74, 13, 24, 3, '#1f2426'); }))).join('')
      + (weg(j, 'motor.luftfilter') ? box(96, -6, 148, 54, 12, '#15181a') : box(96, -8, 148, 58, 12, '#30373a') + vf(110, 0, 120, 16, 14)) + (da(j, 'motor.abdeckung') ? box(108, 18, 124, 28, 7, '#3a4246') + T(170, 38, '3.6', 17, '#e6ebe8') : reihe(6, (i) => box(112 + i * 20, 50, 13, 22, 5, '#4a5458')))
      + oeldeckel(60, 24) + steuer(c, j, 104, 74, 132, 17, 0)
      + (weg(j, 'riemen.lima') ? '' : box(188, 90, 34, 22, 6, ALU)) + (weg(j, 'riemen.klima') ? '' : box(114, 90, 34, 22, 6, ALU)) + scheibe(118, 108, 26, 14) + scheibe(192, 108, 26, 14) + scheibe(154, 106, 32, 17) + (weg(j, 'riemen.riemen') ? '' : L('M116 115H222', O, 10) + L('M116 115H222', '#30373a', 7.500) + L('M118 113H220M118 117H220', '#5a6468', 1.100))) + tank(['eckig', 288, 26], j)
      // Kofferraum vorn
      + P('M-34 154H374Q374 226 346 270Q300 312 170 316Q40 312 -6 270Q-34 226 -34 154Z', f, 2) + P('M44 158H296L286 230Q280 250 256 250H84Q60 250 54 230Z', '#2b3134', 2) + P('M136 166H246L240 226Q236 238 224 238H122Q110 238 108 226Z', '#5a6468') + L('M144 180H238M132 194H236M122 208H234M118 222H232', '#6b7579', 1.500)
      + batterie([62, 164, 62, 38], j) + (weg(j, 'hydr.hbz') ? box(258, 168, 20, 16, 3, '#15181a') : box(254, 166, 28, 22, 5, '#e9ebe0') + disc(268, 175, 8, '#d9b23c') + L('M263 175h10', O, 1.800)) + wisch([264, 208]) + (Klappen.zu(j, 'haubs') ? Klappen.vorndeckel(c, j) : '') + lampe(18, -1) + lampe(322, 1)
      + [[72, 1], [268, -1]].map(([x, s]) => (weg(j, 'kuehl.kuehler') ? '' : P(`M${x - 22 * s} 256l${52 * s} 7l${-3 * s} 17l${-54 * s} -9z`, '#7f8b90') + L(`M${x - 16 * s} 262l${42 * s} 6M${x - 18 * s} 267l${42 * s} 6`, '#59646a', 1.500))).join('');
  }
  /** Käfer: oben der Motor hinter seiner Klappe, in der Mitte die offene Rückbank mit Batterie und Regler, unten der Kofferraum mit Tank und Reserverad */
  function kaeferraum(c, j) {
    const f = (j && j.farbe) || c.farben[0], motorlos = weg(j, 'heben.motor'), offen = (k) => weg(j, `geblaese.${k}`), ohne = (k) => weg(j, `motor.${k}`), BLECH = '#262c2f';
    const lampe = (x, s) => (s > 0 && weg(j, 'strom.scheinwerfer') ? disc(x, 236, 18, '#15181a') : disc(x, 236, 18, '#c6d3d6') + disc(x, 236, 11, '#eef6f6') + L(`M${x - 9} 228q8 -7 16 -2`, '#fff', 2.4));
    let s = '<rect x="-900" y="-900" width="2200" height="2200" fill="#aeb4ad"/>' + P('M-80 -420Q-66 -40 -30 40Q-14 118 4 146H336Q354 118 370 40Q406 -40 420 -420Z', f, 2) + L('M-20 -30Q-12 70 14 130', '#fff', 5, .2)
      + P('M34 -16Q170 -34 306 -16L318 90Q320 138 290 140H50Q20 138 22 90Z', '#15181a', 2);
    if (motorlos) s += P('M96 20H244L236 128H104Z', '#59646a') + disc(170, 74, 44, GUSS) + disc(170, 74, 30, '#2b3134') + disc(170, 74, 8, STAHL) + [[118, 34], [222, 34], [122, 116], [218, 116]].map(([x, y]) => disc(x, y, 5.5, '#15181a')).join('') + '<rect x="46" y="6" width="248" height="124" rx="10" fill="none" stroke="#f8f9f4" stroke-width="2.4" stroke-dasharray="8 6" opacity=".8"/>';
    else {
      s += (offen('kasten') ? box(116, 18, 26, 66, 5, ALU) + fins(119, 24, 20, 54, 7) + L('M96 86H244', '#59646a', 5) : P('M90 104V66Q92 4 170 4T250 66V104Z', BLECH) + L('M106 96V68Q110 20 166 18', '#fff', 3, .16) + [[90, 1], [250, -1]].map(([x, r]) => hose(`M${x + 4 * r} 92Q${x - 22 * r} 94 ${x - 30 * r} 118`, 13, '#4a5458')).join(''))
        + (offen('bleche') ? [30, 246].map((x) => box(x, 106, 64, 28, 4, ALU) + fins(x + 4, 109, 56, 22, 8)).join('') : box(24, 104, 292, 32, 6, BLECH) + L('M34 109H306', '#fff', 2, .14))
        + L('M62 96Q110 88 146 70M278 96Q230 88 196 70', O, 13) + L('M62 96Q110 88 146 70M278 96Q230 88 196 70', '#aab4b8', 9.5) // Saugrohr zu beiden Köpfen
        + (offen('lima') ? box(152, 88, 36, 14, 3, '#59646a') : disc(170, 78, 25, '#30373a') + rays(170, 78, 8, () => '<path d="M0 -21v5" stroke="#15181a" stroke-width="3"/>') + (offen('scheibe') ? disc(170, 78, 6, STAHL) : disc(170, 78, 18, '#6b767a') + disc(170, 78, 6, STAHL)))
        + (offen('kscheibe') ? disc(170, 126, 9, STAHL) : disc(170, 126, 26, '#6b767a') + ring(170, 126, 19, 1.4, '#3a4246') + disc(170, 126, 7, STAHL) + L('M170 101v6', '#fff', 2.4))
        + (offen('riemen') ? '' : L('M151 80L143 124M189 80L197 124', O, 8) + L('M151 80L143 124M189 80L197 124', '#30373a', 5.5))
        + (ohne('verteiler') ? disc(112, 100, 8, '#15181a') : box(105, 100, 14, 16, 2, ALU) + (ohne('vkappe') ? disc(112, 98, 11, STAHL) : disc(112, 98, 13, '#a5522e') + disc(112, 98, 5, '#7a3a20')))
        + (ohne('zspule') ? '' : box(96, 34, 18, 34, 6, '#1f2426') + disc(105, 34, 5, '#a5522e'))
        + (ohne('zkabel') ? '' : L('M106 92Q74 78 56 116M110 88Q84 70 80 114M118 90Q180 52 262 114M116 96Q200 60 286 116', O, 4.4) + L('M106 92Q74 78 56 116M110 88Q84 70 80 114M118 90Q180 52 262 114M116 96Q200 60 286 116', '#59646a', 2.6)) + [56, 80, 262, 286].map((x) => disc(x, 118, 6.5, '#1b1f21')).join('')
        + (ohne('luftfilter') ? (ohne('vergaser') ? '' : box(156, 34, 28, 26, 4, ALU) + disc(170, 38, 9, '#15181a')) : box(112, 6, 116, 42, 12, '#3a4246') + vf(122, 14, 72, 24, 9) + hose('M226 24Q256 20 262 -4', 15, '#4a5458') + box(204, 16, 14, 22, 3, '#c9d1d3'))
        + box(226, 84, 18, 26, 4, ALU) + oeldeckel(235, 82);
    }
    // Unter der Rückbank: links der Regler, rechts die Batterie
    s += P('M-40 150H380V188H-40Z', '#5d5243', 1.4) + P('M34 154H306V186H34Z', '#2f3639', 1.4) + (weg(j, 'strom.regler') ? box(52, 162, 32, 18, 2, '#15181a') : box(52, 160, 32, 21, 3, '#c9d1d3') + L('M58 181v5M68 181v5M78 181v5', '#c23a2d', 2)) + T(150, 175, 'UNTER DER RÜCKBANK', 9.5, '#aab4b8') + batterie([222, 154, 62, 32], j);
    // Vorn: Tank, Reserverad, Waschwasser und der Behälter der Bremse
    return s + P('M-44 192H384Q380 236 346 262Q306 296 170 298Q34 296 -6 262Q-40 236 -44 192Z', f, 2) + P('M50 194H290L280 246Q272 272 244 274H96Q68 272 60 246Z', '#2b3134', 2)
      + box(80, 197, 180, 26, 8, '#59646a') + L('M92 203H214', '#fff', 2, .3) + disc(236, 208, 9, STAHL) + disc(170, 250, 27, '#1f2426') + disc(170, 250, 16, '#c9d1d3') + disc(170, 250, 6, '#8b969b') + [0, 90, 180, 270].map((w) => disc(170 + 10.5 * Math.cos(w / 57.3), 250 + 10.5 * Math.sin(w / 57.3), 1.8, '#15181a', 0)).join('')
      + box(222, 232, 34, 28, 7, '#e6ebe6') + `<rect x="224" y="246" width="30" height="12" rx="4" fill="#7fb6cf" opacity=".7"/>` + wisch([239, 238]) + hose('M224 254Q206 262 196 256', 3, '#1f2426') + (weg(j, 'hydr.hbz') ? box(96, 236, 22, 16, 3, '#15181a') : box(92, 232, 30, 24, 5, '#e9ebe0') + disc(107, 242, 8, '#d9b23c') + L('M102 242h10', O, 1.8)) + lampe(14, -1) + lampe(326, 1);
  }
  /** Smart: oben der offene Kofferraum mit dem Motor unter dem Boden, in der Mitte die beiden Fußräume, unten die zwei Serviceklappen vorn */
  function smartraum(c, j, o) {
    const f = (j && j.farbe) || c.farben[0], los = weg(j, 'heben.motor'), drin = (k) => da(j, `lade.${k}`);
    const lampe = (x, s) => (s > 0 && weg(j, 'strom.scheinwerfer') ? P(`M${x} 226q${-34 * s} -2 ${-40 * s} 22q${-2 * s} 26 ${-30 * s} 24q${40 * s} 14 ${62 * s} -8z`, '#15181a') : disc(x - 46 * s, 264, 13, '#c6d3d6') + disc(x - 18 * s, 246, 19, '#c6d3d6') + disc(x - 18 * s, 246, 11, '#eef6f6') + disc(x - 46 * s, 264, 7, '#eef6f6') + L(`M${x - 18 * s - 9} 237q8 -7 16 -2`, '#fff', 2.400));
    let s = '<rect x="-900" y="-900" width="2200" height="2200" fill="#aeb4ad"/>' + P('M-64 -66Q170 -104 404 -66L418 168H-78Z', f, 2) + P('M-14 -42Q170 -60 354 -42L362 168H-22Z', c.zelle, 2)
      + P('M4 -26H336V164H4Z', '#4a5458', 1.400) + P('M26 -14H314Q324 -14 324 -4V150Q324 160 314 160H26Q16 160 16 150V-4Q16 -14 26 -14Z', '#1b1f21', 2) + [[10, -8], [330, -8], [10, 152], [330, 152]].map(([x, y]) => disc(x, y, 4, STAHL, 1)).join('');
    if (los) s += P('M36 6H304V142H36Z', '#a4aaa3', 1) + '<rect x="44" y="14" width="252" height="120" rx="9" fill="none" stroke="#f8f9f4" stroke-width="2.4" stroke-dasharray="8 6" opacity=".8"/>' + T(170, 80, 'Motor und Hinterachse am Ständer', 14, '#f8f9f4', 'paint-order="stroke" stroke="#2b3134" stroke-width="5" stroke-linejoin="round"');
    else {
      s += `<g transform="translate(0 -48)">${quer(c, j, o)}</g>`;
      // Luft von links: Schacht, Ladeluftkühler mit eigenem Lüfter, Rohre zum Turbo und zur Drosselklappe
      if (drin('schacht')) s += P('M300 86L344 78V146L300 138Z', NACHT) + [310, 320, 330].map((x) => L(`M${x} 90v44`, '#4a5458', 2)).join('');
      if (drin('druckrohr')) s += hose('M100 12Q150 -12 214 24T252 92', 11, '#59656a');
      if (da(j, 'motor.schlauch')) s += hose('M250 132Q214 146 176 116', 12, '#2a3033');
      s += drin('llk') ? box(234, 80, 70, 64, 5, ALU) + vf(240, 86, 58, 52, 13) : '';
      if (drin('luefter')) s += disc(270, 112, 25, NACHT) + ring(270, 112, 20, 1.500, '#4a5458') + rays(270, 112, 6, () => '<path d="M0 -6L5 -17" stroke="#5d686c" stroke-width="5"/>') + disc(270, 112, 6, '#4a5458');
      if (drin('tik')) s += hose('M240 22Q200 -10 150 0T104 10', 13, '#2a3033');
      s += luft(o.luft, j, c);
    }
    // Links der Fußraum vom Beifahrer mit der Batterie unter dem Teppich, rechts der vom Fahrer mit dem Sicherungskasten
    s += P('M-60 172H400V209H-60Z', '#5d5243', 1.400) + P('M24 174H316V207H24Z', '#2f3639', 1.400) + T(172, 195, 'FUSSRAUM', 9.500, '#aab4b8') + batterie(o.bat, j) + box(238, 177, 66, 27, 3, '#1f2426') + reihe(2, (k) => reihe(8, (i) => box(242 + i * 7.500, 181 + k * 11, 5, 8, 1, ['#c23a2d', '#2f6fa8', '#d9b23c', '#5a8f57', '#c9d1d3'][(i * 3 + k * 2) % 5], 'stroke-width=".6"')));
    // Ganz vorn: Kunststoffhaut mit zwei Klappen, darunter der Kühler hinter dem Gitter
    return s + P('M-54 212H394Q390 256 350 280Q306 304 170 306Q34 304 -10 280Q-50 256 -54 212Z', f, 2) + [[44, 0], [216, 1]].map(([x, k]) => P(k ? `M${x} 216H${x + 82}Q${x + 80} 244 ${x + 66} 256Q${x + 60} 260 ${x + 50} 260H${x + 8}Q${x} 260 ${x} 252Z` : `M${x + 82} 216H${x}Q${x + 2} 244 ${x + 16} 256Q${x + 22} 260 ${x + 32} 260H${x + 74}Q${x + 82} 260 ${x + 82} 252Z`, '#2b3134', 2)).join('')
      + tank(o.tank, j) + wisch(o.wisch) + (weg(j, 'hydr.hbz') ? box(246, 224, 24, 18, 3, '#15181a') : box(242, 222, 32, 24, 5, '#e9ebe0') + disc(258, 232, 8, '#d9b23c') + L('M253 232h10', O, 1.800)) + P('M96 268H244L236 284H104Z', LOCH) + (weg(j, 'kuehl.kuehler') ? '' : vf(106, 270, 128, 12, 22)) + lampe(18, -1) + lampe(322, 1);
  }
  const SMARTZONEN = [['motor', 'Zündung & Luft', recht(70, 44, 114, 78) + recht(236, -8, 80, 60), [128, 104]], ['kopf', 'Zylinderkopf', recht(82, 14, 104, 30), [150, 28]], ['kette', 'Steuerkette', recht(39, 8, 31, 90), [52, -2]], ['riemen', 'Riementrieb', recht(20, 98, 50, 60) + recht(20, 66, 19, 32), [62, 148]], ['lade', 'Ladeluft', recht(232, 78, 86, 68), [272, 150]],
    ['strom', 'Batterie', recht(38, 173, 70, 35) + recht(-6, 226, 40, 50) + recht(306, 226, 40, 50), [73, 192]], ['kuehl', 'Kühler', recht(94, 264, 152, 22) + recht(50, 214, 40, 44), [170, 274]], ['hydr', 'Bremse', recht(238, 218, 40, 32), [262, 254]]];
  const KAEFERZONEN = [['motor', 'Zündung & Vergaser', recht(94, -8, 150, 66) + recht(94, 58, 38, 60), [170, 12]], ['geblaese', 'Gebläse', recht(134, 58, 78, 90), [170, 96]], ['kopf', 'Zylinderkopf', recht(20, 98, 70, 44) + recht(250, 98, 70, 44), [58, 138]], ['strom', 'Batterie', recht(214, 148, 78, 42) + recht(44, 154, 48, 32) + recht(304, 214, 42, 44) + recht(-6, 214, 42, 44), [253, 170]], ['hydr', 'Bremse', recht(84, 226, 46, 38), [94, 246]]];
  const ELFERZONEN = [['motor', 'Zündung & Luft', recht(92, -8, 156, 60), [170, 6]], ['kopf', 'Zylinderkopf', recht(28, 56, 66, 60) + recht(246, 56, 66, 60), [270, 88]], ['kette', 'Steuerkette', recht(94, 52, 152, 38), [170, 70]], ['riemen', 'Riementrieb', recht(94, 90, 152, 44), [170, 112]], ['strom', 'Batterie', recht(54, 156, 76, 52) + recht(298, 222, 48, 48) + recht(-6, 222, 48, 48), [92, 214]], ['kuehl', 'Kühler', recht(44, 250, 252, 34), [170, 266]], ['hydr', 'Bremse', recht(248, 158, 42, 34), [296, 156]]];
  function tesla(c, j) {
    const f = (j && j.farbe) || c.farben[0];
    return karosserie(c, j, { jeep: 1 }) + P('M40 -6H300L314 30V200L296 238H44L26 200V30Z', '#30373a', 2) + L('M52 4H288M52 236H288', '#4a5458', 2)
      + P('M86 74H254L262 190Q258 216 232 218H108Q82 216 78 190Z', '#4d5659') + P('M100 88H240L246 184Q242 200 226 202H114Q98 200 94 184Z', '#626d71') + L('M112 104H228M110 122H230M108 140H232M106 158H234', '#747f83', 1.600)
      + batterie([40, 14, 76, 44], j) + tank(['eckig', 282, 122], j, '#4f8fc0') + wisch([54, 118]) + brems(c, j, 268, 22) + kuehler(j, 92, 248, 214) + front(c, j, {});
  }
  const TRABANTZONEN = [['motor', 'Zündung & Vergaser', recht(94, -8, 168, 54) + recht(118, 42, 152, 78) + recht(20, 34, 30, 104), [178, 62]], ['geblaese', 'Lüfter', recht(48, 122, 36, 98), [66, 156]], ['zvert', 'Unterbrecher', recht(10, 192, 34, 34), [58, 232]], ['kopf', 'Zylinder', recht(86, 120, 142, 90), [155, 192]], ['heizung', 'Heizung', recht(54, -8, 40, 128), [74, 34]],
    ['strom', 'Batterie', recht(262, 236, 74, 46) + recht(4, 236, 74, 46) + recht(248, 170, 70, 48), [283, 228]], ['abgas', 'Auspuff', recht(84, 212, 164, 28), [170, 228]], ['hydr', 'Bremse', recht(280, -8, 34, 72), [296, 60]]];
  const TESLAZONEN = [['strom', 'Batterie & Licht', recht(32, 0, 92, 66) + recht(262, 238, 72, 44) + recht(6, 238, 72, 44), [84, 40]], ['kuehl', 'Kühler', recht(258, 94, 56, 56) + recht(84, 204, 172, 44), [170, 226]], ['hydr', 'Bremse', recht(242, -4, 54, 64), [268, 72]]];

  /** Elektromotor vorn: Zuoberst sitzt das Ladegerät, dahinter die Leistungselektronik, darunter liegt der Motor quer. Alles Orange ist Hochvolt. */
  const { hochvolt, warndreieck } = EAntrieb;
  function evorn(c, j, o) {
    const f = (j && j.farbe) || c.farben[0], motor = da(j, 'eantr.motor'), umr = da(j, 'eantr.umr'), lader = da(j, 'laden.lader');
    let s = karosserie(c, j, o) + kuehler(j) + grube(c, j);
    if (motor) s += L('M80 124H20M226 124H320', O, 15) + L('M80 124H20M226 124H320', '#8d979b', 11) + [58, 262].map((x) => box(x, 114, 18, 20, 4, NACHT) + L(`M${x + 6} 116v16M${x + 12} 116v16`, '#4d585d', 1.6)).join('')
      + box(118, 66, 116, 106, 18, GUSS) + vf(130, 74, 94, 90, 9) + P('M120 78H92Q78 78 78 92V150Q78 164 92 164H120Z', ALU) + fins(86, 90, 28, 62, 6) + disc(98, 122, 15, ALU) + disc(98, 122, 6, STAHL);
    s += kschlauch(j, 'M232 150Q256 176 244 218') + hose('M100 58Q60 62 44 100', 8, '#262c2f');
    if (umr) s += hochvolt('M122 40Q112 12 126 -10') + hochvolt('M140 40Q132 14 146 -10') + box(96, 28, 146, 74, 9, ALU) + fins(108, 58, 122, 34, 6) + T(152, 49, 'UMRICHTER', 12, '#33403a') + warndreieck(222, 46, .8);
    else if (motor) s += [140, 166, 192].map((x) => box(x - 9, 84, 18, 12, 3, 'url(#mKup)')).join('');
    if (lader) s += hochvolt('M92 160Q70 164 66 178', 6) + (umr ? hochvolt('M224 92V120', 7) : '') + box(88, 108, 156, 90, 10, '#c9d1d3') + vf(100, 116, 132, 16, 14) + T(154, 156, 'LADEGERÄT', 14, '#33403a') + warndreieck(116, 178, .8) + warndreieck(216, 178, .8) + reihe(4, (i) => disc([96, 236][i % 2], [116, 190][i > 1 ? 1 : 0], 3, '#7c888d', 1));
    s += hochvolt(`M170 252V${lader ? 204 : 226}`, 9) + box(160, lader ? 192 : 216, 20, 16, 4, '#d9640c'); // die dicke Leitung kommt von der Ladedose vorn in der Nase
    s += box(44, 174, 42, 26, 8, ALU) + disc(52, 187, 8, NACHT) + hose('M70 176Q66 150 40 146', 4.5, '#aab2b5'); // elektrischer Klimakompressor
    s += batterie(o.bat, j) + tank(o.tank, j, '#c9c04a') + brems(c, j) + wisch(o.wisch) + front(c, j, o);
    const zu = da(j, 'laden.klappe');
    return s + box(144, 252, 52, 48, 12, zu ? ton(f, 1.04) : '#15181a') + (zu ? P('M170 257L184 276L170 295L156 276Z', 'none', 0) + `<path d="M170 259L183 276L170 293L157 276Z" fill="none" stroke="#d3dadc" stroke-width="4" stroke-linejoin="round"/>` : disc(170, 276, 19, NACHT) + disc(170, 276, 15, '#3a4246') + [[-7, -5], [0, -6], [7, -5], [-7, 3], [0, 4], [7, 3]].map(([x, y]) => disc(170 + x, 276 + y, 2.4, '#c9a24a', .8)).join(''));
  }
  const evornzonen = (o) => [['laden', 'Laden', recht(88, 106, 156, 92) + recht(140, 248, 60, 54), [166, 142]], ['eantr', 'E-Antrieb', recht(96, 26, 146, 78), [150, 78]], ['strom', 'Batterie', recht(262, 236, 74, 46) + recht(4, 236, 74, 46) + recht(...o.bat), [284, 206]], ['kuehl', 'Kühler', recht(66, 204, 208, 34) + recht(o.tank[1] - 20, o.tank[2] - 22, 40, 42), [170, 226]], ['hydr', 'Bremse', recht(254, -8, 48, 62), [286, 60]]];

  // ---------- Das ganze Bild ----------
  function plan(c) {
    const o = RAUM[c.id]; if (o.bau === 'boxer') return { o, zonen: ELFERZONEN, extra: [['kofferraum', recht(132, 160, 112, 84)], ['oelstutzen', recht(36, 0, 48, 48)], ['wisch', recht(248, 192, 36, 34)]] };
    if (o.bau === 'kaefer') return { o, zonen: KAEFERZONEN, extra: [['reserverad', recht(142, 222, 56, 54)], ['tank', recht(132, 192, 130, 28)], ['oelstutzen', recht(216, 66, 40, 46)], ['wischrad', recht(216, 224, 46, 42)]] };
    if (o.bau === 'ente') return { o, zonen: Ente.ZONEN, extra: Ente.EXTRA };
    if (o.bau === 'zweitakt') return { o, zonen: TRABANTZONEN, extra: [['getriebe', recht(230, 128, 74, 40)], ['wisch', recht(280, 104, 36, 36)]] };
    if (c.boden) return { o, zonen: SMARTZONEN, extra: [['sam', recht(236, 175, 70, 31)], ['oelstutzen', recht(...oelplatz(c, o).map((v, i) => v - 17 - i * 48), 34, 34)], ['getriebe', recht(188, 50, 40, 82)], ['wisch', recht(90, 228, 34, 32)]] };
    if (o.bau === 'bug') return { o, zonen: TESLAZONEN, extra: [['kofferraum', recht(90, 78, 160, 118)], ['wisch', recht(34, 98, 42, 42)]] };
    if (o.bau === 'evorn') return { o, zonen: evornzonen(o), extra: [['wisch', recht(10, 140, 36, 36)], ['dom', recht(12, 46, 44, 46) + recht(286, 56, 34, 36)], ['kkomp', recht(40, 170, 46, 34)]] };
    const q = /quer|v6/.test(o.bau), z = q ? zonenquer(c, o) : o.bau === 'flach' ? zonenflach(c, o) : c.wankel ? zonenwankel(c, o) : zonenlaengs(c, o), licht = recht(262, 236, 74, 46) + recht(4, 236, 74, 46), T1 = o.tank;
    if (B(c).kappe) z.push(['zvert', 'Verteiler', recht(78, 98, 48, 46), [112, 91]]); // hier schon im gedrehten Bild
    if (o.umgedreht) z.slice(0, 4).forEach((a) => { a[2] = gewendet(a[2]) + (a[0] === 'motor' ? recht(...o.luft) : ''); });
    z.push(['strom', o.bat ? 'Batterie' : 'Batterie & Licht', licht + (o.bat ? recht(...o.bat) : o.pol ? recht(o.pol[0] - 22, o.pol[1] - 22, 44, 44) : '') + (o.kasten ? recht(...o.kasten) : ''), o.bat ? [o.bat[0] + o.bat[2] / 2, o.bat[1] + o.bat[3] + 11] : [286, 226]]);
    z.push(['kuehl', 'Kühler', recht(78, 208, 184, 50) + recht(T1[1] - 20, T1[2] - 22, 40, 42), [170, 270]]);
    z.push(['hydr', 'Bremse', recht(254, -8, 48, 62), [286, 60]]); if (c.sbc) z.push(['sbc', 'SBC', recht(246, 134, 90, 62), [290, 192]]); if (o.lhm) z.push(['hydro', 'Hydraulik', recht(o.lhm[0] - 20, o.lhm[1] - 20, 40, 48) + recht(292, 52, 42, 44) + recht(14, 48, 44, 44), [46, 40]]);
    const e = [['oelstutzen', recht(...(o.umgedreht ? drum(...oelplatz(c, o)) : oelplatz(c, o)).map((v) => v - 17), 34, 34)], ['wisch', recht(o.wisch[0] - 18, o.wisch[1] - 18, 36, 36)], ...(o.jeep || o.lhm ? [] : [['dom', recht(12, 46, 44, 46) + recht(286, 56, 34, 36)]])];
    if (o.servo) e.push(['servo', recht(o.servo[0] - 16, o.servo[1] - 16, 32, 32)]); if (o.umrichter) e.push(['umrichter', recht(...o.umrichter)]);
    if (q && !o.umrichter) { const x1 = (o.x || 92) + LANG[c.zyl]; e.unshift(['getriebe', (o.umgedreht ? gewendet : String)(recht(x1, 98, 40, 82))]); }
    if (c.sprit === 'D') z.find(([s]) => s === 'motor')[1] = 'Einspritzung'; // gezündet wird hier nichts
    if (o.lade) z.push(['lade', 'Ladeluft', recht(o.lade[0] - 8, o.lade[1] - 10, 48, 34), o.lade.slice(2)]);
    if (o.schrift) z.forEach((q) => { if (o.schrift[q[0]]) q[3] = o.schrift[q[0]]; });
    return { o, zonen: z, extra: e };
  }
  /** Turbodiesel: Druckwandler und Umschaltventil sitzen klein am Rand. Beim elektrischen Steller schaut nur der Stellmotor der Drallklappen heraus. */
  function ladeventile(c, j, [x, y]) {
    const B = Turbo.B(c), klotz = (k, a, b = 13) => (weg(j, `lade.${k}`) ? box(x + a, y + 2, b, 12, 2, '#15181a') : box(x + a + 3, y - 4, b - 6, 7, 1.500, '#15181a') + box(x + a, y, b, 16, 2.500, '#3a4246') + L(`M${x + a + 3} ${y + 5}h${b - 6}`, '#8d979b', 1.500));
    if (B.dose === 'strom') return klotz('klappenmotor', 0, 28) + L(`M${x + 28} ${y + 9}h10`, STAHL, 4);
    return (weg(j, 'lade.schlaeuche') ? '' : L(`M${x + 6} ${y + 15}v7M${x + 21} ${y + 15}v7M${x + 1} ${y + 21}h28`, O, 4) + L(`M${x + 6} ${y + 15}v7M${x + 21} ${y + 15}v7M${x + 1} ${y + 21}h28`, '#59656a', 2)) + klotz('wandler', 0) + (B.agr === 'unter' ? klotz('agrventil', 15) : '');
  }
  function malen(c, j) {
    const o = RAUM[c.id]; if (o.bau === 'boxer') return elfer(c, j); if (o.bau === 'kaefer') return kaeferraum(c, j); if (o.bau === 'ente') return Ente.raum(c, j); if (o.bau === 'zweitakt') return karosserie(c, j, o) + Trabant.oben(c, j) + batterie(o.bat, j) + wisch(o.wisch) + front(c, j, o); if (c.boden) return smartraum(c, j, o); if (o.bau === 'bug') return tesla(c, j); if (o.bau === 'evorn') return evorn(c, j, o);
    const q = /quer|v6/.test(o.bau), los = weg(j, 'heben.motor'), x0 = q ? o.x || 92 : 114, xm = o.luft ? o.luft[0] + o.luft[2] / 2 : 0, auf = xm > x0 && xm < (q ? x0 + LANG[c.zyl] : 226); // auf: der Luftfilterkasten sitzt am Motor und geht mit ihm hinaus
    let s = karosserie(c, j, o) + (c.wankel ? schraegkuehler(j) : kuehler(j, 66, 274, 212, c.luefter === 'oel' ? 'oel' : visko(c))) + (los ? leer(c, j, o) : o.umgedreht ? umgedreht(quer(c, j, o)) : q ? quer(c, j, o) : o.bau === 'v8' ? v8(c, j, o) : o.bau === 'flach' ? flach(c, j, o) : c.wankel ? Wankel.oben(c, j, o) : laengs(c, j, o));
    if (o.streben && !los) s += L('M40 70L120 -6M300 70L220 -6', O, 9) + L('M40 70L120 -6M300 70L220 -6', '#59646a', 6);
    s += kschlauch(j, o.umgedreht ? 'M112 150Q84 154 84 218' : q ? `M${(o.x || 92) + LANG[c.zyl] - 4} 92Q${o.umrichter ? 246 : 252} 96 246 150T236 218` : o.bau === 'v8' ? 'M196 176Q240 200 246 220' : c.wankel ? 'M142 122Q96 140 92 180' : o.bau === 'flach' ? 'M118 132Q76 146 78 220' : 'M210 172Q236 184 240 220');
    if (o.bat && c.id === 'ptcruiser') s += batterie(o.bat, j); // liegt unter dem Luftfilterkasten
    if (o.topf && da(j, 'motor.luftfilter')) s += box(o.topf[0] + 20, o.topf[1] - 12, 62, 22, 9, NACHT) + disc(...o.topf, '#262c2f') + ring(o.topf[0], o.topf[1], o.topf[2] - 7, 1.800, '#4a5458') + disc(o.topf[0], o.topf[1], 7, STAHL) + rays(o.topf[0], o.topf[1], 5, () => `<rect x="-3.500" y="${-o.topf[2] - 2}" width="7" height="9" rx="2" fill="#aab2b5" stroke="${O}"/>`);
    if (o.umrichter) { const [x, y, w, h] = o.umrichter; s += hose(`M${x + 8} ${y + h - 6}Q${x - 22} ${y + h + 6} ${x - 20} ${y + h - 30}`, 9, '#ee7a1c') + hose(`M${x + 26} ${y + h - 2}Q${x + 20} ${y + h + 26} ${x + 50} ${y + h + 24}`, 9, '#ee7a1c') + box(x, y, w, h, 8, ALU) + fins(x + 8, y + 24, w - 16, h - 34, 6) + T(x + w / 2, y + 18, 'HV ⚡', 12, '#c2410c'); }
    if (o.luft && !(los && auf)) s += rohr(o.rohr, j) + luft(o.luft, j, c);
    if (o.kasten) s += kasten(o.kasten); if (o.bat && c.id !== 'ptcruiser') s += batterie(o.bat, j); if (o.pol) s += pol(o.pol);
    s += tank(o.tank, j, richtig(c, 'kuehl') === 'g48' ? '#4f8fc0' : '#d06fa0') + (Hydro.ist(c) ? bremsventil(j) : brems(c, j)) + (c.sbc ? elbremse(j) : '') + (o.lhm ? hydraulik(j, o.lhm) : '') + (o.lade ? ladeventile(c, j, o.lade) : '') + wisch(o.wisch) + (o.servo && !(o.servo[2] && (los || weg(j, 'riemen.servo'))) ? servo(o.servo) : '');
    return s + front(c, j, o);
  }
  /** Kleines Schild im Bild, n = so viele Teile sind dort ausgebaut */
  const zettel = (x, y, t, n) => { const b = t.length * 6.900 + 16 + (n ? 14 : 0); x = Math.max(b / 2 + 2, Math.min(338 - b / 2, x)); return `<g transform="translate(${x.toFixed(1)} ${y})"><rect x="${(-b / 2).toFixed(1)}" y="-12" width="${b.toFixed(1)}" height="24" rx="12"/><text y="5" text-anchor="middle">${t}${n ? ` <tspan font-weight="800">${n}</tspan>` : ''}</text></g>`; };
  /** Aus einer Zeichnung ein Bild mit Flächen zum Antippen machen, hier der Motorraum, in unterboden.js der Unterboden.
      plan(c) gibt zonen = [Baugruppe, Schild, Fläche, Platz fürs Schild], extra = [Kennung, Fläche] für Teile ohne eigene Baugruppe und unter = dasselbe hinter den Zonen. sagt(Kennung, c) erklärt sie.
      bild: gr = Baugruppen, die dieses Auto hat, info = angetipptes Teil ohne eigene Baugruppe. klein: für Kacheln und Leiste, die Baugruppe s gelb markiert */
  const ansicht = ({ plan, malen, sagt }) => ({
    bild(j, c, gr, info) {
      const p = plan(c), raus = (s) => j.raus.filter((k) => k.startsWith(`${s}.`)).length, z = p.zonen.filter(([s]) => gr.includes(s));
      const neben = (l = []) => l.map(([id, d]) => `<path class="flaeche neben ${info === id ? 'an' : ''}" d="${d}" data-a="erklaer" data-id="${id}" role="button" aria-label="${sagt(id, c)[0]}"/>`).join('');
      return `<svg viewBox="0 -8 340 290" class="raum">${malen(c, j)}${neben(p.unter)}${z.map(([s, , d]) => `<path class="flaeche" d="${d}" data-a="grp" data-id="${s}"/>`).join('')}${neben(p.extra)}${z.map(([s, t, , [x, y]]) => `<g class="stelle ${raus(s) ? 'offen' : ''}" data-a="grp" data-id="${s}" role="button" tabindex="0" aria-label="${t}">${zettel(x, y, t, raus(s))}</g>`).join('')}</svg>`;
    },
    /** Wo im Bild sitzt die Baugruppe s? In Prozent, für den Zoom */
    mitte: (c, s) => { const z = plan(c).zonen.find(([x]) => x === s); return z && [Math.round(z[3][0] / 3.4), Math.round((z[3][1] + 8) / 2.9)]; },
    klein: (j, c, s) => { const z = plan(c).zonen.find(([x]) => x === s); return `<svg viewBox="0 -8 340 290">${malen(c, j)}${z ? `<path d="${z[2]}" fill="#f2b632" fill-opacity=".85" stroke="${O}" stroke-width="7"/>` : ''}</svg>`; },
  });
  const hinweis = (c) => `${c.sprit === 'E' ? 'Der Motor sitzt' : 'So liegt der Motor hier:'} ${RAUM[c.id].sitz}.`;
  const name = (c) => (c.id === 'model3' ? 'Fronthaube' : 'Motorraum');
  const kurz = (c) => { const o = RAUM[c.id]; return o.bau === 'bug' ? 'Kofferraum vorn, kein Motor' : o.bau === 'evorn' ? 'Elektromotor quer, darüber die Elektronik' : o.bau === 'boxer' ? 'Sechszylinder-Boxer im Heck' : o.bau === 'kaefer' ? 'Vierzylinder-Boxer im Heck, luftgekühlt' : o.bau === 'zweitakt' ? 'Zweizylinder-Zweitakter, quer, luftgekühlt' : o.bau === 'ente' ? 'Zweizylinder-Boxer, längs, luftgekühlt' : o.bau === 'flach' ? 'Vierzylinder-Boxer, längs eingebaut' : c.wankel ? 'Wankelmotor mit zwei Läufern, längs eingebaut' : `${o.bau === 'v6' ? 'V6' : c.zyl === 8 ? 'V8' : { 3: 'Dreizylinder', 4: 'Vierzylinder', 5: 'Fünfzylinder', 6: 'Reihensechser' }[c.zyl]}, ${/quer|v6/.test(o.bau) ? 'quer' : 'längs'} ${c.boden ? 'im Heck, unter dem Kofferraum' : 'eingebaut'}`; };
  window.Raum = { RAUM, plan, malen, name, kurz, hinweis, sagt: (id, c) => (typeof SAGT[id] === 'function' ? SAGT[id](c) : SAGT[id]), ansicht, ton, hell, recht, reihe };
  Object.assign(Raum, ansicht(Raum));
})();
