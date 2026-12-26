/* Die Autos von oben. Maße in Zentimetern: x läuft von der Front (0) nach hinten, y quer, 0 ist die Mitte.
   Vorn ist links, darum liegt die Fahrerseite unten. Das ist dieselbe Seite, die man auch in der Seitenansicht sieht.
   Aus denselben Umrissen kommen Motorhaube, Dach und Heckklappe für den Lackplatz (form). Dort liegt die Haube mit der Front nach unten,
   das Dach wie im Bild, und die Heckklappe sieht man von hinten.
   Die Längen folgen der Seitenansicht in cars.js. Breiten und Formen sind nach Augenmaß eingetragen. */
(() => {
  const { mix, f } = CarArt, weg = (j, k) => !!j && j.raus.includes(k), O = '#23282b';

  /* w       halbe Breite ohne Spiegel, taille ihr Anteil an [Vorderrad, Tür, Hinterrad]
     bug, heck  Rundung vorn und hinten: [Tiefe, volle Breite ab, gerades Stück bis]
     haube, scheibe, dach, fenster (Heckscheibe), klappe   [x Mitte, x außen, halbe Breite] vorn und dasselbe hinten
     hinten  die Klappe von hinten gesehen, von oben nach unten [halbe Breite, Höhe]; loch: Heckscheibe darin; knick: Kante zwischen Deckel und Heckfläche
     lv, lh  Scheinwerfer und Rückleuchte auf der Fahrerseite, sicken: Kanten auf der Haube [y vorn, y hinten]
     nase, ende  beim Käfer statt bug und heck: der Umriss als Punkte von der Mitte nach außen, x gezählt ab dem jeweiligen Ende der Stoßstange
     rumpf   die Kotflügel stehen frei neben einem schmalen Rumpf, dazwischen liegt das Trittbrett
     grill   [halbe Breite, Tiefe, Art], ant: Antenne [Art, x, y], rinne: schwarze Leisten am Dach, hw: Heckwischer
     Beim Pick-up ist klappe die Ladeklappe, davor liegt die offene Pritsche (bett) */
  const OBEN = {
    smart: { w: 76, glas: 1, bug: [13, 56, 40], heck: [8, 36, 54], haube: [17, 30, 38, 36, 48, 50], scheibe: [40, 54, 58, 95, 106, 54], dach: [97, 108, 54, 214, 210, 52], fenster: [218, 214, 48, 238, 234, 54], klappe: [215, 211, 52, 247, 242, 58], lv: [[7, 38], [10, 54], [26, 66], [34, 63], [30, 48], [17, 36]], lh: [[249, 52], [247, 66], [239, 71], [237, 60]], sicken: [], grill: [22, 4, 'k'], ant: ['s', 112, 0], hw: 1,
      hinten: [[49, 148], [55, 108], [56, 92], [51, 74]], loch: [[43, 141], [51, 107]] },
    trabant: { w: 75, bug: [4, 22, 58], heck: [4, 18, 62], haube: [13, 17, 55, 92, 99, 62], scheibe: [95, 102, 61, 128, 133, 54], dach: [131, 135, 54, 248, 246, 53], fenster: [252, 250, 52, 285, 282, 58], klappe: [288, 286, 58, 349, 346, 61], lv: [[6, 51], [7, 66], [18, 68], [20, 53]], lh: [[351, 63], [351, 72], [341, 73], [341, 64]], sicken: [[17, 19], [38, 43]], grill: [42, 5, 'k'], rinne: 1, ant: ['p', 101, 60],
      hinten: [[58, 97], [60, 92], [61, 72], [57, 62]], knick: 95 },
    rx8: { w: 88.5, bug: [16, 74, 44], heck: [11, 60, 52], haube: [16, 32, 50, 128, 142, 70], scheibe: [134, 149, 70, 208, 219, 56], dach: [211, 221, 56, 312, 306, 51], fenster: [316, 310, 50, 370, 362, 60], klappe: [373, 366, 61, 438, 427, 62], lv: [[8, 46], [15, 60], [38, 80], [50, 78], [36, 60], [18, 46]], lh: [[440, 44], [434, 64], [414, 80], [408, 76], [418, 58], [430, 42]], sicken: [[22, 44], [40, 58]], grill: [30, 8, 'k'], taille: [1, .955, 1], ant: ['f', 300, 0],
      hinten: [[56, 101], [59, 98], [60, 78], [50, 66], [46, 60]], knick: 97 },
    golf2: { w: 83, bug: [3, 20, 70], heck: [3, 18, 70], haube: [13, 15, 66, 104, 110, 70], scheibe: [107, 113, 69, 152, 157, 57], dach: [154, 159, 57, 334, 332, 57], fenster: [342, 340, 53, 372, 370, 60], klappe: [336, 333, 60, 391, 389, 66], lv: [[4, 40], [4, 68], [11, 72], [12, 68], [11, 40]], lh: [[389, 52], [390, 76], [383, 79], [382, 68], [384, 52]], sicken: [[16, 17], [53, 57]], grill: [38, 7, 'k'], rinne: 1, ant: ['s', 176, 0], hw: 1,
      hinten: [[56, 135], [64, 100], [66, 84], [64, 56]], loch: [[50, 128], [59, 98]] },
    ente: { w: 74, nase: [[21, 0], [20, 15], [22, 26], [30, 35], [27, 46], [23, 57], [27, 66], [40, 73], [56, 74]], ende: [[14, 0], [15, 24], [19, 42], [27, 52], [35, 62], [50, 71], [72, 74]], taille: [1, .93, 1], haube: [23, 27, 22, 116, 122, 50], scheibe: [120, 126, 52, 142, 146, 49], dach: [144, 148, 49, 292, 284, 45], fenster: [298, 292, 34, 326, 320, 36], klappe: [330, 326, 38, 368, 362, 34], lv: [[33, 39], [32, 47], [35, 54], [42, 55], [46, 48], [43, 40]], lh: [[371, 44], [367, 55], [361, 55], [364, 44]], sicken: [[6, 12], [14, 30]], rumpf: 1, ant: ['p', 128, 53],
      hinten: [[34, 104], [38, 80], [37, 56], [34, 48]] },
    kaefer: { w: 77, nase: [[20, 0], [19.5, 16], [18, 27], [13, 37], [9.5, 47], [9, 56], [12, 65], [20, 72], [33, 76], [46, 77]], ende: [[23, 0], [24, 18], [26.5, 32], [28, 46], [28.5, 56], [32, 66], [41, 73], [53, 76.4], [64, 77]], taille: [1, .955, 1], haube: [22, 37, 33, 118, 130, 51], scheibe: [122, 134, 52, 149, 158, 47], dach: [151, 160, 47, 270, 263, 42], fenster: [276, 270, 34, 306, 300, 37], klappe: [324, 319, 33, 380, 368, 34], lv: [[13.5, 46], [12.5, 54], [15, 62], [22, 65], [28, 61], [29.5, 53], [27, 45], [20, 42]], lh: [[379.5, 51], [377.5, 62], [370, 67], [365, 62], [368, 51]], sicken: [], rumpf: 1, ant: ['p', 112, 57],
      hinten: [[31, 98], [36, 82], [35, 64], [30, 46]] },
    golf7: { w: 90, bug: [7, 52, 58], heck: [6, 46, 58], haube: [14, 30, 60, 102, 114, 71], scheibe: [104, 118, 71, 166, 176, 57], dach: [168, 178, 57, 364, 360, 54], fenster: [373, 369, 50, 401, 397, 58], klappe: [366, 361, 56, 422, 413, 63], lv: [[7, 44], [14, 62], [36, 80], [42, 80], [34, 66], [19, 48]], lh: [[420, 40], [418, 58], [402, 78], [396, 76], [402, 60], [408, 40]], sicken: [[30, 34], [56, 60]], grill: [41, 4, 'c'], ant: ['s', 334, 0], hw: 1,
      hinten: [[54, 138], [62, 100], [60, 84], [52, 64]], loch: [[46, 128], [56, 101]] },
    corsa: { w: 87, bug: [10, 60, 52], heck: [10, 48, 54], haube: [20, 40, 52, 88, 104, 68], scheibe: [90, 107, 69, 154, 166, 55], dach: [156, 168, 55, 344, 339, 52], fenster: [352, 347, 46, 373, 367, 55], klappe: [345, 339, 54, 398, 387, 60], lv: [[9, 40], [20, 58], [44, 76], [50, 76], [40, 62], [22, 44]], lh: [[393, 48], [386, 66], [366, 74], [362, 70], [374, 58], [386, 46]], sicken: [[30, 26], [48, 52]], grill: [36, 4, 'c'], ant: ['s', 310, 0], hw: 1,
      hinten: [[51, 139], [60, 104], [58, 84], [51, 62]], loch: [[43, 129], [54, 104]] },
    fabia: { w: 82, bug: [7, 46, 54], heck: [6, 42, 57], haube: [14, 27, 55, 92, 104, 66], scheibe: [94, 107, 66, 154, 164, 54], dach: [156, 166, 54, 342, 339, 52], fenster: [350, 347, 47, 377, 373, 55], klappe: [344, 340, 54, 391, 385, 59], lv: [[8, 42], [14, 59], [33, 73], [40, 72], [32, 60], [18, 43]], lh: [[388, 50], [385, 66], [372, 73], [367, 70], [373, 58], [382, 50]], sicken: [[20, 23], [46, 50]], grill: [30, 6, 'c'], ant: ['s', 322, 0], hw: 1,
      hinten: [[52, 138], [59, 101], [59, 84], [53, 60]], loch: [[45, 128], [54, 102]] },
    fiat500: { w: 81, bug: [14, 62, 46], heck: [14, 54, 46], haube: [17, 34, 47, 74, 90, 62], scheibe: [76, 93, 63, 118, 131, 53], dach: [120, 133, 53, 270, 264, 49], fenster: [277, 271, 44, 318, 308, 53], klappe: [271, 264, 50, 351, 338, 56], lv: [[13, 48], [18, 62], [30, 68], [36, 62], [32, 50], [22, 45]], lh: [[336, 60], [330, 68], [322, 70], [322, 62], [330, 56]], sicken: [[14, 12], [42, 44]], grill: [13, 2.6, 'm'], ant: ['s', 236, 0], hw: 1,
      hinten: [[48, 139], [57, 100], [56, 80], [49, 56]], loch: [[40, 129], [50, 101]] },
    twingo: { w: 81, bug: [9, 44, 54], heck: [6, 34, 56], haube: [13, 25, 55, 52, 66, 67], scheibe: [54, 69, 68, 118, 130, 56], dach: [120, 132, 56, 300, 297, 54], fenster: [307, 304, 50, 326, 322, 57], klappe: [301, 298, 55, 340, 336, 62], lv: [[9, 42], [14, 60], [26, 68], [32, 60], [28, 46], [18, 40]], lh: [[334, 56], [331, 70], [324, 73], [324, 60]], sicken: [], schlitze: [36, 7, [12, 18, 24, 30, 36, 42]], ant: ['s', 144, 0], hw: 1,
      hinten: [[54, 132], [61, 96], [62, 80], [58, 56]], loch: [[48, 124], [57, 96]] },
    focus: { w: 91, bug: [11, 64, 54], heck: [9, 50, 56], haube: [21, 42, 55, 104, 121, 71], scheibe: [106, 124, 71, 178, 190, 56], dach: [180, 192, 56, 374, 369, 53], fenster: [384, 378, 48, 406, 400, 57], klappe: [375, 369, 55, 434, 422, 62], lv: [[9, 48], [22, 64], [54, 82], [60, 82], [52, 68], [22, 52]], lh: [[426, 52], [418, 70], [398, 80], [394, 76], [406, 62], [416, 50]], sicken: [[24, 30], [48, 54]], grill: [42, 3, 'k'], ant: ['s', 341, 0], hw: 1,
      hinten: [[52, 137], [61, 104], [59, 84], [51, 61]], loch: [[44, 127], [55, 104]] },
    a4: { w: 91, bug: [8, 58, 58], heck: [7, 50, 62], haube: [15, 30, 62, 118, 130, 73], scheibe: [120, 133, 72, 182, 193, 56], dach: [184, 195, 56, 316, 310, 53], fenster: [320, 314, 52, 396, 389, 63], klappe: [398, 391, 65, 467, 458, 68], lv: [[6, 48], [14, 64], [42, 82], [50, 82], [42, 68], [20, 50]], lh: [[465, 42], [462, 66], [440, 82], [432, 82], [440, 68], [450, 42]], sicken: [[26, 32], [56, 60]], grill: [27, 7, 'c'], ant: ['f', 300, 0],
      hinten: [[62, 142], [65, 78], [54, 66], [52, 46]], knick: 78 },
    e90: { w: 91, bug: [7, 54, 58], heck: [6, 46, 62], haube: [11, 25, 60, 122, 134, 72], scheibe: [124, 137, 71, 186, 196, 56], dach: [188, 198, 56, 310, 304, 53], fenster: [314, 308, 52, 378, 371, 62], klappe: [380, 373, 64, 449, 441, 67], lv: [[4, 40], [10, 62], [38, 80], [46, 80], [36, 66], [14, 42]], lh: [[448, 44], [445, 66], [426, 82], [418, 82], [426, 68], [434, 44]], sicken: [[13, 24], [44, 50]], grill: [16, 6, 'n'], ant: ['f', 294, 0],
      hinten: [[62, 138], [65, 76], [54, 64], [52, 46]], knick: 76 },
    w204: { w: 88, bug: [7, 52, 56], heck: [6, 46, 60], haube: [13, 26, 58, 122, 133, 71], scheibe: [124, 136, 70, 184, 194, 55], dach: [186, 196, 55, 314, 308, 52], fenster: [318, 312, 51, 388, 381, 61], klappe: [390, 383, 63, 455, 447, 66], lv: [[6, 44], [12, 62], [42, 78], [49, 78], [42, 64], [16, 46]], lh: [[454, 42], [450, 64], [430, 80], [422, 80], [430, 66], [438, 42]], sicken: [[15, 26], [36, 44]], grill: [38, 6, 'c'], ant: ['f', 298, 0],
      hinten: [[61, 136], [64, 76], [53, 62], [51, 44]], knick: 76 },
    octavia: { w: 90, bug: [7, 52, 60], heck: [5, 36, 62], haube: [14, 28, 62, 110, 122, 72], scheibe: [112, 125, 72, 176, 187, 57], dach: [178, 189, 57, 418, 415, 54], fenster: [426, 423, 50, 448, 444, 58], klappe: [419, 416, 57, 464, 457, 65], lv: [[6, 48], [13, 64], [38, 80], [46, 80], [38, 66], [18, 50]], lh: [[461, 46], [459, 66], [444, 80], [437, 80], [442, 64], [450, 46]], sicken: [[18, 24], [42, 48]], grill: [37, 6, 'c'], ant: ['f', 398, 0], hw: 1,
      hinten: [[55, 140], [64, 100], [63, 82], [55, 62]], loch: [[47, 130], [58, 101]] },
    superb: { w: 93, bug: [7, 52, 62], heck: [5, 37, 63], haube: [14, 29, 63, 116, 128, 74], scheibe: [118, 131, 74, 186, 197, 59], dach: [188, 199, 59, 438, 435, 56], fenster: [446, 443, 52, 468, 464, 60], klappe: [439, 436, 59, 484, 477, 67], lv: [[6, 50], [14, 68], [41, 83], [49, 82], [41, 68], [19, 52]], lh: [[481, 47], [479, 68], [463, 82], [456, 82], [461, 66], [470, 48]], sicken: [[18, 26], [44, 51]], grill: [36, 7, 'c'], ant: ['f', 416, 0], hw: 1,
      hinten: [[58, 146], [67, 104], [66, 86], [58, 65]], loch: [[50, 136], [61, 105]] },
    xantia: { w: 87, bug: [9, 56, 54], heck: [7, 42, 58], haube: [16, 32, 56, 114, 126, 70], scheibe: [116, 129, 70, 186, 198, 55], dach: [188, 200, 55, 371, 366, 52], fenster: [377, 372, 50, 424, 418, 58], klappe: [372, 367, 55, 448, 440, 64], lv: [[7, 42], [14, 60], [40, 80], [46, 79], [38, 62], [18, 44]], lh: [[449, 42], [446, 64], [430, 79], [421, 78], [428, 62], [440, 42]], sicken: [[18, 28], [38, 46]], grill: [30, 5, 'c'], ant: ['p', 214, 0], hw: 1,
      hinten: [[53, 131], [60, 104], [62, 100], [60, 66]], loch: [[45, 126], [55, 107]] },
    berlingo: { w: 90.5, bug: [10, 54, 58], heck: [4, 26, 76], haube: [17, 34, 60, 87, 104, 77], scheibe: [89, 107, 77, 151, 164, 67], dach: [153, 166, 67, 420, 417, 64], fenster: [426, 424, 57, 431, 429, 64], klappe: [421, 418, 66, 436, 432, 74], lv: [[9, 52], [18, 70], [42, 86], [50, 84], [39, 69], [22, 54]], lh: [[434, 70], [432, 84], [420, 87], [421, 74]], sicken: [[22, 30], [48, 56]], grill: [36, 5, 'c'], ant: ['s', 172, 0], hw: 1,
      hinten: [[65, 168], [72, 114], [73, 84], [70, 56]], loch: [[55, 158], [64, 116]] },
    p206: { w: 82.5, bug: [12, 62, 46], heck: [8, 42, 52], haube: [17, 34, 48, 88, 102, 66], scheibe: [90, 105, 67, 152, 164, 54], dach: [154, 166, 54, 326, 322, 50], fenster: [333, 328, 46, 358, 352, 54], klappe: [327, 322, 52, 378, 369, 58], lv: [[11, 40], [20, 58], [48, 76], [55, 74], [44, 58], [24, 40]], lh: [[376, 46], [370, 62], [356, 72], [351, 68], [360, 56], [369, 44]], sicken: [[24, 26], [44, 48]], grill: [30, 4, 'c'], ant: ['s', 300, 0], hw: 1,
      hinten: [[50, 133], [58, 100], [58, 84], [52, 58]], loch: [[43, 125], [53, 102]] },
    astra: { w: 85.5, bug: [9, 56, 54], heck: [7, 42, 56], haube: [16, 32, 56, 96, 109, 69], scheibe: [98, 112, 69, 158, 169, 56], dach: [160, 171, 56, 356, 352, 53], fenster: [364, 360, 49, 388, 384, 57], klappe: [358, 353, 55, 404, 396, 61], lv: [[8, 42], [15, 60], [40, 78], [47, 77], [39, 62], [19, 44]], lh: [[402, 52], [398, 68], [384, 76], [380, 71], [387, 58], [396, 50]], sicken: [[22, 28], [46, 51]], grill: [34, 4, 'c'], ant: ['s', 340, 0], hw: 1,
      hinten: [[53, 135], [60, 102], [60, 84], [54, 60]], loch: [[45, 126], [55, 104]] },
    alfa147: { w: 86.5, bug: [12, 62, 44], heck: [9, 46, 54], haube: [15, 38, 48, 104, 119, 69], scheibe: [106, 121, 69, 167, 179, 56], dach: [169, 181, 56, 352, 347, 52], fenster: [362, 356, 47, 393, 387, 56], klappe: [354, 348, 54, 411, 401, 61], lv: [[12, 44], [20, 60], [42, 79], [49, 77], [41, 62], [24, 45]], lh: [[405, 56], [398, 70], [384, 78], [380, 73], [388, 62], [397, 54]], sicken: [[14, 40], [21, 54]], grill: [13, 9, 's'], ant: ['s', 336, 0], hw: 1,
      hinten: [[52, 137], [61, 104], [60, 84], [52, 60]], loch: [[44, 127], [55, 105]] },
    civic: { w: 85, bug: [11, 62, 48], heck: [8, 44, 54], haube: [16, 34, 48, 102, 115, 66], scheibe: [104, 118, 66, 165, 176, 54], dach: [167, 178, 54, 338, 334, 50], fenster: [346, 342, 46, 378, 373, 54], klappe: [339, 335, 52, 398, 390, 60], lv: [[10, 42], [18, 60], [44, 77], [51, 76], [42, 60], [21, 43]], lh: [[398, 50], [394, 66], [380, 74], [376, 69], [384, 56], [392, 48]], sicken: [[22, 28], [46, 50]], grill: [32, 5, 'c'], ant: ['p', 116, 64], hw: 1,
      hinten: [[53, 131], [60, 104], [60, 84], [54, 60]], loch: [[45, 122], [55, 98]] },
    v240: { w: 85.5, bug: [3, 18, 74], heck: [3, 16, 74], haube: [14, 17, 64, 134, 142, 70], scheibe: [137, 145, 69, 187, 194, 58], dach: [189, 196, 58, 440, 439, 56], fenster: [448, 447, 52, 465, 464, 59], klappe: [441, 440, 60, 472, 471, 68], lv: [[8, 40], [9, 72], [28, 78], [30, 70], [14, 42]], lh: [[472, 64], [471, 78], [458, 80], [458, 68]], sicken: [[14, 17], [48, 54]], grill: [36, 6, 'c'], rinne: 1, ant: ['p', 128, 70], hw: 1,
      hinten: [[55, 139], [62, 103], [66, 84], [66, 58]], loch: [[49, 132], [58, 101]] },
    passat: { w: 91, bug: [8, 54, 61], heck: [5, 38, 62], haube: [15, 30, 62, 118, 130, 73], scheibe: [120, 133, 73, 185, 196, 58], dach: [187, 198, 58, 431, 428, 55], fenster: [439, 436, 51, 460, 456, 59], klappe: [432, 429, 58, 475, 468, 66], lv: [[7, 50], [15, 67], [42, 82], [50, 81], [42, 67], [20, 52]], lh: [[472, 46], [470, 67], [454, 81], [447, 81], [452, 65], [461, 47]], sicken: [[20, 30], [46, 52]], grill: [20, 6, 'c'], ant: ['f', 408, 0], hw: 1,
      hinten: [[57, 143], [66, 102], [65, 84], [57, 63]], loch: [[49, 133], [60, 103]] },
    v70: { w: 90, bug: [7, 46, 58], heck: [4, 24, 66], haube: [15, 28, 57, 118, 130, 71], scheibe: [120, 133, 71, 174, 184, 57], dach: [176, 186, 57, 432, 430, 56], fenster: [440, 438, 52, 456, 454, 59], klappe: [433, 431, 60, 468, 464, 66], lv: [[8, 44], [13, 62], [32, 78], [40, 78], [34, 62], [18, 46]], lh: [[466, 66], [464, 80], [434, 80], [434, 68], [456, 66]], sicken: [[14, 26], [44, 52]], schulter: 1, grill: [26, 6, 'c'], ant: ['s', 400, 0], hw: 1,
      hinten: [[56, 142], [63, 100], [65, 76], [64, 50]], loch: [[49, 133], [58, 100]] },
    s211: { w: 91, bug: [6, 50, 58], heck: [5, 40, 64], haube: [15, 24, 58, 124, 136, 72], scheibe: [126, 139, 71, 190, 200, 56], dach: [192, 202, 56, 438, 435, 55], fenster: [446, 443, 51, 466, 463, 59], klappe: [439, 436, 59, 481, 476, 66], lv: [[7, 42], [12, 62], [38, 80], [47, 80], [38, 64], [17, 45]], lh: [[479, 54], [476, 72], [456, 81], [449, 81], [456, 69], [469, 56]], sicken: [[18, 26], [42, 50]], grill: [27, 7, 'c'], ant: ['f', 424, 0], hw: 1,
      hinten: [[54, 146], [63, 104], [65, 84], [58, 58]], loch: [[46, 138], [56, 108]] },
    mini: { w: 84, bug: [9, 52, 52], heck: [8, 40, 54], haube: [17, 34, 57, 100, 111, 69], scheibe: [102, 113, 69, 138, 147, 59], dach: [140, 149, 59, 324, 321, 56], fenster: [331, 328, 52, 346, 342, 57], klappe: [325, 322, 57, 368, 360, 60], lv: [[16, 48], [18, 62], [30, 72], [42, 66], [40, 52], [28, 44]], lh: [[362, 60], [358, 72], [348, 74], [346, 64], [352, 58]], sicken: [[18, 18], [40, 42]], grill: [35, 5, 'c'], ant: ['s', 164, 0], hw: 1,
      hinten: [[55, 131], [61, 98], [60, 76], [53, 52]], loch: [[48, 123], [55, 98]] },
    mx5: { w: 84, bug: [15, 72, 44], heck: [14, 60, 48], haube: [17, 30, 40, 130, 140, 64], scheibe: [132, 143, 64, 172, 179, 55], dach: [174, 181, 55, 292, 285, 58], fenster: [250, 247, 38, 287, 282, 45], klappe: [296, 291, 56, 391, 377, 56], lv: [[7, 40], [11, 52], [22, 64], [26, 60], [18, 45]], lh: [[392, 42], [386, 60], [368, 74], [366, 66], [376, 46]], sicken: [[10, 18], [30, 40]], taille: [1, .955, 1], klapp: [[29, 46], [29, 66], [52, 71], [53, 48]], ant: ['p', 352, -67],
      hinten: [[55, 148], [56, 70], [50, 58], [48, 44]], knick: 70 },
    forester: { w: 87, bug: [7, 46, 60], heck: [5, 32, 64], haube: [17, 30, 59, 108, 119, 71], scheibe: [110, 122, 71, 169, 179, 57], dach: [171, 181, 57, 398, 395, 55], fenster: [405, 402, 50, 427, 423, 58], klappe: [399, 396, 57, 439, 434, 64], lv: [[7, 44], [12, 64], [36, 79], [43, 79], [36, 65], [18, 47]], lh: [[438, 64], [435, 79], [419, 82], [420, 73]], sicken: [[20, 26], [46, 54]], grill: [40, 6, 'c'], ant: ['s', 186, 0], hw: 1,
      hinten: [[56, 147], [64, 104], [65, 84], [60, 62]], loch: [[49, 138], [59, 106]] },
    zoe: { w: 86.5, bug: [10, 60, 50], heck: [9, 48, 56], haube: [18, 38, 50, 80, 99, 68], scheibe: [82, 102, 69, 150, 163, 55], dach: [152, 165, 55, 348, 343, 52], fenster: [354, 349, 46, 376, 368, 56], klappe: [350, 344, 54, 404, 393, 62], lv: [[9, 38], [18, 58], [44, 78], [57, 79], [44, 64], [22, 42]], lh: [[402, 44], [396, 64], [376, 77], [372, 73], [384, 60], [396, 42]], sicken: [[28, 24], [46, 52]], grill: [30, 4, 'c'], ant: ['s', 330, 0], hw: 1,
      hinten: [[51, 145], [60, 108], [61, 86], [54, 62]], loch: [[44, 136], [55, 109]] },
    p911: { w: 90, bug: [15, 78, 42], heck: [16, 66, 46], haube: [27, 44, 40, 118, 129, 58], scheibe: [122, 137, 64, 182, 193, 53], dach: [184, 195, 53, 298, 292, 47], fenster: [302, 296, 45, 364, 356, 48], klappe: [369, 361, 50, 430, 420, 55], lv: [[26, 52], [31, 66], [46, 74], [58, 68], [54, 54], [38, 46]], lh: [[438, 40], [430, 62], [404, 78], [402, 72], [418, 56], [428, 38]], sicken: [], taille: [.965, .945, 1], gitter: [378, 394, 34],
      hinten: [[49, 128], [53, 86], [51, 60]] },
    prius: { w: 87, bug: [13, 70, 48], heck: [6, 40, 58], haube: [24, 46, 53, 94, 112, 67], scheibe: [96, 116, 68, 190, 204, 55], dach: [192, 206, 55, 338, 333, 50], fenster: [345, 340, 47, 408, 403, 56], klappe: [339, 333, 52, 444, 435, 62], lv: [[14, 44], [26, 62], [50, 80], [58, 78], [50, 64], [30, 46]], lh: [[441, 52], [437, 70], [420, 80], [414, 78], [422, 62], [430, 50]], sicken: [[22, 30], [46, 50]], grill: [18, 2.6, 'k'], kante: 417, ant: ['s', 304, 0], hw: 1,
      hinten: [[50, 152], [59, 112], [61, 86], [54, 60]], loch: [[44, 144], [56, 116]], loch2: [[53, 107], [54, 95]] },
    ptcruiser: { w: 85, bug: [10, 40, 40], heck: [7, 34, 58], haube: [15, 32, 36, 112, 122, 63], scheibe: [114, 125, 65, 152, 162, 55], dach: [154, 164, 55, 364, 359, 53], fenster: [373, 368, 49, 398, 392, 56], klappe: [365, 360, 55, 425, 416, 62], lv: [[14, 42], [17, 58], [32, 66], [42, 60], [38, 46], [24, 38]], lh: [[418, 60], [414, 74], [402, 78], [400, 66], [408, 58]], sicken: [[6, 12], [22, 36]], taille: [1, .93, 1], backen: 1, grill: [28, 5, 'c'], ant: ['s', 96, -71], hw: 1,
      hinten: [[52, 148], [61, 108], [60, 86], [54, 62]], loch: [[44, 139], [55, 109]] },
    c300: { w: 94, bug: [4, 28, 68], heck: [4, 28, 72], haube: [15, 22, 67, 142, 152, 77], scheibe: [144, 155, 76, 192, 201, 59], dach: [194, 203, 59, 332, 327, 57], fenster: [336, 331, 55, 402, 396, 66], klappe: [404, 398, 69, 495, 488, 74], lv: [[6, 55], [9, 78], [34, 88], [38, 86], [30, 72], [15, 57]], lh: [[494, 54], [492, 82], [474, 90], [470, 86], [478, 70], [482, 54]], sicken: [[32, 36], [56, 62]], grill: [50, 9, 'w'],
      hinten: [[67, 160], [72, 78], [58, 66], [56, 44]], knick: 78 },
    voyager: { w: 100, bug: [11, 58, 62], heck: [5, 26, 72], haube: [21, 44, 62, 92, 112, 80], scheibe: [94, 116, 80, 170, 185, 67], dach: [172, 187, 67, 446, 442, 64], fenster: [455, 451, 59, 468, 464, 67], klappe: [447, 443, 66, 480, 474, 74], lv: [[10, 52], [22, 72], [46, 88], [54, 86], [44, 72], [24, 56]], lh: [[477, 72], [474, 88], [458, 91], [460, 74]], sicken: [[22, 28], [48, 54]], grill: [40, 5, 'c'], rippen: [208, 424, [14, 30]], ant: ['s', 100, -84], hw: 1,
      hinten: [[62, 167], [70, 112], [71, 84], [69, 54]], loch: [[54, 157], [64, 113]] },
    mustang: { w: 94, bug: [6, 38, 68], heck: [4, 24, 74], haube: [13, 17, 61, 150, 160, 72], scheibe: [152, 163, 71, 210, 219, 57], dach: [212, 221, 57, 318, 313, 54], fenster: [322, 317, 53, 394, 387, 62], klappe: [396, 390, 66, 468, 463, 72], lv: [[7, 46], [9, 74], [24, 84], [28, 80], [24, 64], [14, 48]], lh: [[468, 40], [467, 80], [456, 86], [454, 78], [460, 40]], sicken: [[18, 22], [30, 38]], grill: [43, 5, 'k'], fluegel: 1, ant: ['s', 124, -80],
      hinten: [[64, 148], [69, 82], [66, 60], [64, 46]], knick: 82 },
    wrangler: { w: 82, bug: [2, 10, 56], heck: [2, 10, 70], haube: [20, 22, 46, 116, 118, 62], scheibe: [120, 121, 64, 144, 145, 59], dach: [145, 146, 60, 342, 342, 62], fenster: [334, 334, 44, 348, 348, 48], klappe: [345, 345, 58, 354, 354, 58], lv: [[13, 30], [13, 46], [18, 46], [18, 30]], lh: [[352, 64], [352, 76], [357, 76], [357, 64]], sicken: [[13, 19], [32, 44]], ant: ['s', 112, -71],
      hinten: [[46, 108], [46, 48]] },
    model3: { w: 92, bug: [12, 66, 52], heck: [8, 48, 60], haube: [26, 48, 52, 108, 127, 70], scheibe: [111, 131, 71, 196, 210, 57], dach: [198, 212, 57, 324, 319, 55], fenster: [326, 321, 55, 428, 421, 64], klappe: [430, 422, 66, 464, 453, 70], lv: [[15, 48], [27, 64], [52, 82], [62, 82], [52, 68], [30, 50]], lh: [[463, 48], [456, 70], [434, 84], [428, 82], [440, 70], [450, 48]], sicken: [[18, 26], [44, 52]], glas: 1,
      hinten: [[64, 112], [67, 78], [56, 66], [54, 44]], knick: 78 },
    t4: { w: 92, bug: [6, 30, 72], heck: [3, 16, 78], haube: [13, 22, 70, 68, 80, 82], scheibe: [70, 84, 82, 130, 141, 72], dach: [132, 143, 72, 452, 450, 70], fenster: [459, 458, 62, 465, 464, 68], klappe: [453, 451, 72, 468, 466, 78], lv: [[8, 52], [12, 78], [26, 86], [30, 82], [26, 60], [16, 54]], lh: [[466, 74], [465, 88], [455, 90], [455, 80]], sicken: [[28, 34], [52, 60]], grill: [50, 6, 'k'], rinne: 1, rippen: [160, 436, [14, 32, 50]], ant: ['s', 150, 0], hw: 1,
      hinten: [[68, 182], [75, 112], [76, 84], [75, 58]], loch: [[58, 173], [67, 116]] },
    t5: { w: 95, bug: [8, 44, 64], heck: [4, 20, 82], haube: [14, 26, 66, 88, 100, 84], scheibe: [90, 103, 84, 152, 163, 74], dach: [154, 165, 74, 470, 467, 72], fenster: [477, 475, 64, 484, 482, 71], klappe: [471, 468, 74, 487, 484, 81], lv: [[9, 50], [13, 74], [32, 89], [42, 87], [35, 66], [18, 52]], lh: [[485, 76], [483, 91], [471, 93], [470, 82]], sicken: [[24, 32], [52, 62]], grill: [42, 7, 'c'], rinne: 1, ant: ['s', 176, 0], hw: 1,
      hinten: [[70, 183], [78, 112], [79, 84], [77, 58]], loch: [[60, 173], [69, 116]] },
    golf4: { w: 87, bug: [7, 46, 58], heck: [5, 40, 62], haube: [13, 26, 60, 104, 115, 70], scheibe: [106, 119, 70, 164, 173, 56], dach: [166, 175, 56, 351, 348, 54], fenster: [359, 356, 50, 389, 385, 58], klappe: [353, 349, 56, 409, 402, 63], lv: [[7, 44], [11, 62], [30, 77], [37, 77], [30, 64], [16, 46]], lh: [[405, 52], [403, 68], [389, 77], [384, 75], [390, 64], [397, 52]], sicken: [[20, 25], [48, 54]], grill: [37, 5, 'c'], ant: ['s', 330, 0], hw: 1,
      hinten: [[55, 137], [62, 100], [62, 84], [55, 60]], loch: [[47, 127], [57, 101]] },
    e46: { w: 87, bug: [7, 52, 56], heck: [6, 44, 60], haube: [11, 25, 58, 118, 130, 69], scheibe: [120, 133, 68, 181, 191, 54], dach: [183, 193, 54, 306, 300, 51], fenster: [310, 304, 50, 368, 361, 59], klappe: [370, 363, 61, 443, 435, 65], lv: [[5, 40], [11, 60], [36, 76], [43, 76], [34, 62], [15, 42]], lh: [[443, 44], [440, 64], [421, 78], [414, 78], [421, 64], [429, 44]], sicken: [[13, 22], [42, 48]], grill: [16, 6, 'n'], ant: ['f', 290, 0],
      hinten: [[59, 141], [63, 78], [53, 64], [51, 46]], knick: 78 },
    niva: { w: 84, bug: [3, 16, 72], heck: [3, 12, 72], haube: [11, 13, 68, 108, 113, 74], scheibe: [110, 115, 72, 150, 155, 62], dach: [152, 157, 62, 320, 318, 60], fenster: [324, 323, 52, 346, 345, 58], klappe: [321, 320, 62, 358, 356, 68], lv: [[5, 46], [5, 64], [11, 66], [11, 45]], lh: [[358, 64], [358, 76], [351, 77], [351, 65]], sicken: [[14, 15], [58, 64]], grill: [44, 5, 'k'], rinne: 1, ant: ['s', 126, -58], hw: 1,
      hinten: [[58, 158], [66, 110], [68, 88], [68, 58]], loch: [[50, 150], [60, 114]] },
    jimny: { w: 80, bug: [5, 30, 60], heck: [3, 14, 66], haube: [13, 17, 54, 103, 107, 62], scheibe: [106, 110, 63, 142, 147, 57], dach: [144, 149, 57, 328, 327, 56], fenster: [332, 332, 46, 339, 339, 50], klappe: [329, 329, 57, 344, 344, 62], lv: [[9, 50], [11, 65], [23, 69], [27, 65], [25, 53], [15, 48]], lh: [[343, 64], [342, 73], [335, 74], [335, 65]], sicken: [[17, 20], [44, 50]], grill: [38, 5, 'k'], ant: ['s', 154, 0], hw: 1,
      hinten: [[54, 160], [60, 108], [61, 86], [58, 66]], loch: [[44, 152], [52, 114]] },
    ram: { w: 101, bug: [5, 36, 74], heck: [2, 10, 88], haube: [15, 24, 68, 151, 161, 84], scheibe: [153, 164, 83, 206, 217, 68], dach: [208, 219, 68, 380, 377, 66], fenster: [382, 379, 58, 393, 391, 64], klappe: [571, 571, 80, 578, 578, 80], lv: [[13, 64], [15, 88], [32, 97], [40, 96], [34, 80], [20, 62]], lh: [[576, 90], [576, 99], [565, 100], [565, 91]], sicken: [[26, 30], [58, 66]], grill: [46, 8, 'c'], ant: ['s', 128, -88],
      hinten: [[78, 127], [78, 74]] },
    w124: { w: 87, bug: [5, 40, 62], heck: [5, 38, 64], haube: [13, 20, 60, 126, 137, 69], scheibe: [128, 140, 68, 191, 200, 55], dach: [193, 202, 55, 324, 318, 53], fenster: [328, 322, 52, 389, 383, 62], klappe: [391, 385, 63, 464, 459, 66], lv: [[5, 42], [8, 66], [30, 81], [36, 80], [26, 66], [14, 44]], lh: [[466, 46], [464, 68], [444, 82], [437, 82], [446, 66], [457, 47]], sicken: [[27, 34], [44, 50]], grill: [27, 9, 'c'], ant: ['p', 424, 72],
      hinten: [[61, 139], [64, 81], [54, 66], [50, 48]], knick: 81 },
    duster: { w: 91, bug: [8, 48, 60], heck: [6, 38, 66], haube: [20, 36, 61, 102, 114, 73], scheibe: [104, 117, 72, 160, 170, 59], dach: [162, 172, 59, 385, 382, 57], fenster: [392, 389, 51, 409, 405, 61], klappe: [386, 383, 58, 422, 417, 66], lv: [[9, 50], [14, 68], [38, 84], [45, 84], [38, 70], [20, 52]], lh: [[419, 68], [417, 82], [402, 87], [402, 78]], sicken: [[24, 30], [52, 58]], grill: [44, 5, 'c'], ant: ['s', 186, 0], hw: 1,
      hinten: [[56, 152], [65, 108], [66, 88], [58, 68]], loch: [[48, 142], [58, 111]] },
  };

  // ---------- Kurven ----------
  /** Bogen von p über den Scheitel m nach q, als Punkte */
  const bogen = (p, m, q, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, k = (d) => 2 * m[d] - (p[d] + q[d]) / 2; return [0, 1].map((d) => u * u * p[d] + 2 * u * t * k(d) + t * t * q[d]); });
  /** Kurve mit dem Stützpunkt k, als Punkte */
  const quad = (p, k, q, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((d) => u * u * p[d] + 2 * u * t * k[d] + t * t * q[d]); });
  /** Weiche Linie durch alle Punkte p */
  const glatt = (p, n = 5) => p.slice(1).flatMap((q, i) => { const a = p[Math.max(0, i - 1)], b = p[i], e = p[Math.min(p.length - 1, i + 2)]; return Array.from({ length: n }, (_, k) => { const t = (k + 1) / n; return [0, 1].map((d) => b[d] + .5 * t * (q[d] - a[d] + t * (2 * a[d] - 5 * b[d] + 4 * q[d] - e[d] + t * (3 * (b[d] - q[d]) + e[d] - a[d])))); }); });
  /** Kanten zu einem geschlossenen Zug, die Ecken mit Radius r gerundet */
  function zug(kanten, r) {
    const kuerze = (p, s) => { const a = p.slice(); while (a.length > 1 && s > 0) { const l = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (l > s) { a[0] = [0, 1].map((d) => a[0][d] + (a[1][d] - a[0][d]) * s / l); break; } s -= l; a.shift(); } return a; };
    const aus = [];
    kanten.forEach((k, i) => { const ecke = k[k.length - 1], a = kuerze(kuerze(k, r).reverse(), r).reverse(), b = kuerze(kanten[(i + 1) % kanten.length], r)[0], e = a[a.length - 1]; aus.push(...a); for (let t = .2; t < .95; t += .2) aus.push([0, 1].map((d) => (1 - t) ** 2 * e[d] + 2 * (1 - t) * t * ecke[d] + t * t * b[d])); });
    return aus;
  }
  /** Fläche aus sechs Maßen: Vorder- und Hinterkante gebogen, die Seiten um b nach außen gewölbt */
  const feld = ([a, as, ab, e, es, eb], r = 6, b = 0) => zug([bogen([as, -ab], [a, 0], [as, ab]), bogen([as, ab], [(as + es) / 2, (ab + eb) / 2 + b], [es, eb]), bogen([es, eb], [e, 0], [es, -eb]), bogen([es, -eb], [(as + es) / 2, -(ab + eb) / 2 - b], [as, -ab])], r);
  const d = (p, zu = 1) => `M${p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}${zu ? 'Z' : ''}`;
  /** Vorder- und Hinterkante eines Felds an der Stelle y */
  const vorn = (q, y) => q[0] + (q[1] - q[0]) * (y / q[2]) ** 2, hinten = (q, y) => q[3] + (q[4] - q[3]) * (y / q[5]) ** 2;

  const merk = {};
  /** Alle Umrisse eines Autos von oben, als Punktlisten */
  function geo(c) {
    if (merk[c.id]) return merk[c.id];
    const o = OBEN[c.id], { w } = o, [b, r, q] = o.bug || [0, o.nase[o.nase.length - 1][0], 0], [b2, r2, q2] = o.heck || [0, o.ende[o.ende.length - 1][0], 0], [tv, tm, th] = o.taille || [1, .985, 1], L = o.ende ? c.L : CarArt.ende(c), xf = c.fo, xr = c.fo + c.wb;
    // Bug und Heck: flacher Bogen bis zur Ecke, dann weich in die Seite; dazwischen läuft die Breite sanft von Rad zu Rad
    const ecke = (b, r, q, W) => [...Array.from({ length: 7 }, (_, i) => [b * (i / 6) ** 2, q * i / 6]), ...Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 9, u = 1 - t, k = (W - q) * .5; return [u ** 3 * b + 3 * u * u * t * (b + 2 * b / q * k) + 3 * u * t * t * (b + (r - b) * .5) + t ** 3 * r, u ** 3 * q + 3 * u * u * t * (q + k) + (3 * u * t * t + t ** 3) * W]; })];
    const seite = (x0, x1, y0, y1) => Array.from({ length: 6 }, (_, i) => { const t = (i + 1) / 6, s = t * t * (3 - 2 * t); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * s]; }), xm = (xf + xr) / 2;
    const unten = [...(o.nase ? [o.nase[0], ...glatt(o.nase)] : ecke(b, r, q, w * tv)), ...seite(r, xm, w * tv, w * tm), ...seite(xm, L - r2, w * tm, w * th).slice(0, -1), ...(o.ende ? [o.ende[0], ...glatt(o.ende)] : ecke(b2, r2, q2, w * th)).map(([x, y]) => [L - x, y]).reverse()], umriss = [...unten, ...unten.map(([x, y]) => [x, -y]).reverse().slice(1, -1)];
    const [, ss, sb, , ts, tb] = o.scheibe, gu = w - (o.schulter ? 15 : 11), g1 = c.glass[c.glass.length - 1][0], q3 = c.quarter ? Math.max(...c.quarter.map((z) => z[0])) : 0, ende = Math.max(g1, q3) + 4, dk = Math.min(ende - 10, o.dach[4]);
    // Seitenfenster: von der Schulter bis zur Dachkante. Sie liegen schräg und sind darum von oben schmal
    const e = [ende, Math.min(gu, o.dach[5] + 13)], v = [ss + 9, sb + 4], t = [ts + 6, tb + 4], h = [dk, o.dach[5] + 5];
    return (merk[c.id] = { o, w, L, flanke: o.rumpf ? gu + 1 : w, umriss, haube: feld(o.haube, 7, 2), scheibe: feld(o.scheibe, 5), dach: feld(o.dach, 8, 1.5), fenster: feld(o.fenster, 5), klappe: feld(o.klappe, 7, 1), seit: zug([[v, t], [t, h], [h, e], bogen(e, [(ende + ss) / 2, gu + 1], v)], 3), gu, ende });
  }

  // ---------- Bild ----------
  let uid = 0;
  const SCHWARZ = '#2a2e31', NACHT = '#1d2225', TIEF = '#0c1014';
  const stop = (l) => l.map(([o, z]) => `<stop offset="${o}" stop-color="${z}"/>`).join('');
  /** Licht von oben: in der Mitte hell, zu den Seiten fällt das Blech ab */
  const quer = (id, col, w, matt) => `<linearGradient id="${id}" x1="0" y1="${f(-w)}" x2="0" y2="${f(w)}" gradientUnits="userSpaceOnUse">${stop(matt ? [[0, mix(col, TIEF, .2)], [.5, mix(col, '#ffffff', .08)], [1, mix(col, TIEF, .26)]] : [[0, mix(col, TIEF, .3)], [.1, mix(col, TIEF, .08)], [.32, mix(col, '#ffffff', .26)], [.5, mix(col, '#ffffff', .1)], [.72, col], [.9, mix(col, TIEF, .16)], [1, mix(col, TIEF, .42)]])}</linearGradient>`;
  const linie = (p, farbe, w, o = 1) => `<path d="${p}" fill="none" stroke="${farbe}" stroke-width="${w}" ${o < 1 ? `opacity="${o}"` : ''} stroke-linecap="round" stroke-linejoin="round"/>`;
  const beide = (fn) => fn(1) + fn(-1), eckig = (p, s = 1, r = 3) => CarArt.path(p.map(([x, y]) => [x, -y * s, r])), farbe = (c, j) => (j && j.farbe) || c.farben[0];
  const kanten = (y0, y1, q, col, m = 1) => { const [a, b] = [vorn(q, y0) + 4, hinten(q, y1) - 4]; return beide((s) => linie(`M${f(a)} ${f(s * y0)}Q${f((a + b) / 2)} ${f(s * (y0 + (y1 - y0) * .35))} ${f(b)} ${f(s * y1)}`, mix(col, TIEF, .3), 1.1, .55 * m) + linie(`M${f(a)} ${f(s * y0 - 1.3)}Q${f((a + b) / 2)} ${f(s * (y0 + (y1 - y0) * .35) - 1.3)} ${f(b)} ${f(s * y1 - 1.3)}`, mix(col, '#ffffff', .5), .9, .7 * m)); };

  /** Beim RX-8 ist in die Haube ein flacher Läufer geprägt, wie er im Motor steckt */
  const laeuferform = (x, r, col) => { const s = r * 1.857, q = r * .866, bogen = `A${f(s)} ${f(s)} 0 0 1`, p = (dx) => `M${f(x - r + dx)} 0${bogen} ${f(x + r / 2 + dx)} ${f(-q)}${bogen} ${f(x + r / 2 + dx)} ${f(q)}${bogen} ${f(x - r + dx)} 0Z`; return `<path d="${p(0)}" fill="#fff" fill-opacity=".07" stroke="${mix(col, TIEF, .3)}" stroke-width="1.400"/><path d="${p(1.4)}" fill="none" stroke="#fff" stroke-width="1" opacity=".3"/>`; };
  /** Was auf Haube, Dach und Klappe außer Lack noch zu sehen ist */
  const ZIER = {
    haube: (c, o, col) => (o.sicken || []).map(([a, b]) => kanten(a, b, o.haube, col)).join('') + (c.wankel ? laeuferform(66, 21, col) : '') + (o.schlitze ? o.schlitze[2].map((y) => `<rect x="${f(o.schlitze[0] + y * .05)}" y="${-y - 1.2}" width="${o.schlitze[1]}" height="2.400" rx="1.200" fill="${NACHT}"/>`).join('') : '') + (c.jeep ? beide((s) => `<rect x="30" y="${s * 44 - 2.5}" width="9" height="5" rx="1" fill="${SCHWARZ}"/>`) : '') + beide((s) => (c.sprit === 'E' || o.klapp ? '' : `<ellipse cx="${f(hinten(o.haube, 26) - 6)}" cy="${s * 26}" rx="1.3" ry="2.400" fill="${NACHT}"/>`)),
    dach: (c, o, col) => {
      const [, a, ab, , e, eb] = o.dach; let s = '';
      if (c.soft) return beide((q) => linie(`M${a + 8} ${q * (ab - 9)}L${e - 6} ${q * (eb - 9)}`, '#4a4d4f', 1)) + [.34, .67].map((t) => linie(`M${f(a + (e - a) * t)} ${-ab + 5}Q${f(a + (e - a) * t) - 3} 0 ${f(a + (e - a) * t)} ${ab - 5}`, '#4a4d4f', 1.200, .8)).join('') + `<path d="${d(feld(o.fenster, 6))}" fill="#7f8f94" stroke="#15181a" stroke-width="1.400"/><path d="M${o.fenster[0] + 4} -20L${o.fenster[3] - 5} -8V4L${o.fenster[0] + 4} -8Z" fill="#fff" opacity=".22"/>`;
      if (o.glas) return beide((q) => linie(`M${a + 8} ${q * (ab - 6)}L${e - 4} ${q * (eb - 6)}`, TIEF, 1.200)) + `<path d="M${(a + e) / 2 - 3} ${-ab + 3}h7V${ab - 3}h-7Z" fill="${TIEF}" opacity=".55"/><path d="M${a + 4} -26L${(a + e) / 2 - 8} -12V6L${a + 4} -8ZM${(a + e) / 2 + 10} -10L${e - 8} 2V14L${(a + e) / 2 + 10} 4Z" fill="#fff" opacity=".12"/>`;
      s += beide((q) => linie(`M${a + 6} ${q * (ab - 2.5)}Q${(a + e) / 2} ${q * ((ab + eb) / 2 - 1)} ${e - 6} ${q * (eb - 2.5)}`, o.rinne ? NACHT : mix(col, TIEF, .45), o.rinne ? 2.6 : 1));
      if (o.rippen) s += o.rippen[2].map((y) => beide((q) => linie(`M${o.rippen[0]} ${q * y}H${o.rippen[1]}`, mix(col, TIEF, .3), 1.6, .5) + linie(`M${o.rippen[0]} ${q * y - 1.6}H${o.rippen[1]}`, mix(col, '#ffffff', .5), 1, .6))).join('');
      return s;
    },
    klappe: (c, o, col) => {
      const q = o.klappe; let s = '';
      if (o.gitter) { const [a, b, h] = o.gitter; s += `<rect x="${a}" y="${-h}" width="${b - a}" height="${2 * h}" rx="4" fill="${NACHT}"/>` + Array.from({ length: 5 }, (_, i) => linie(`M${a + 2 + i * (b - a - 4) / 4} ${-h + 3}V${h - 3}`, '#4c5559', 1)).join('') + linie(`M${b + 9} -44Q${b + 14} 0 ${b + 9} 44`, mix(col, TIEF, .4), 1.200); return s; }
      if (o.rumpf) return linie(`M${q[0] + 8} 0H${q[3] - 12}`, mix(col, '#ffffff', .4), 2, .5) + `<rect x="${q[3] - 7}" y="-9" width="5" height="18" rx="2.500" fill="#d3d8da" stroke="${TIEF}" stroke-width=".8"/>`;
      if (o.loch) { s += linie(`M${f(q[1] + 3)} ${-q[2] + 5}Q${f(q[0] + 4)} 0 ${f(q[1] + 3)} ${q[2] - 5}`, mix(col, '#ffffff', .5), 1, .6) + `<rect x="${f(q[0] + 1.6)}" y="-13" width="2.400" height="26" rx="1.200" fill="#a3231f"/>`; return s + (q[3] - o.fenster[3] > 9 ? linie(`M${f(q[4] - 7)} ${-q[5] + 7}Q${f(q[3] - 7)} 0 ${f(q[4] - 7)} ${q[5] - 7}`, mix(col, TIEF, .4), 1.200, .8) : ''); }
      if (c.jeep) return '';
      if (c.pritsche) return `<rect x="${q[0] + 2}" y="-13" width="3" height="26" rx="1.500" fill="${NACHT}"/>`;
      s += linie(`M${f(q[4] - 6)} ${-q[5] + 6}Q${f(q[3] - 6)} 0 ${f(q[4] - 6)} ${q[5] - 6}`, mix(col, '#ffffff', .5), 1.200, .8) + linie(`M${f(q[4] - 4.6)} ${-q[5] + 6}Q${f(q[3] - 4.6)} 0 ${f(q[4] - 4.6)} ${q[5] - 6}`, mix(col, TIEF, .4), 1, .7);
      if (o.fluegel) s += `<path d="M452 -60Q456 0 452 60" fill="none" stroke="${TIEF}" stroke-width="9" opacity=".25" stroke-linecap="round"/><path d="M455 -63Q460 0 455 63" fill="none" stroke="${mix(col, TIEF, .3)}" stroke-width="9" stroke-linecap="round"/><path d="M454 -62Q459 0 454 62" fill="none" stroke="${mix(col, '#ffffff', .16)}" stroke-width="6" stroke-linecap="round"/>`;
      return s;
    },
  };

  /** Haube, Dach oder Klappe im Bild von oben, in Wagenfarbe oder im Zustand z = {farbe, matt, auf} */
  function teil(c, id, j, z) {
    const g = geo(c), { o } = g, u = `o${++uid}`, glas = id === 'dach' && o.glas, col = z ? z.farbe : id === 'dach' && c.roof ? c.roof : farbe(c, j);
    const auf = z && z.auf && FORM[id] ? `<g clip-path="url(#${u}c)"><g transform="${matrix(c, id)}">${z.auf}</g></g>` : '';
    return `<defs>${quer(u, glas ? '#39474e' : col, o[id][2] + 12, z && z.matt)}${auf ? `<clipPath id="${u}c"><path d="${d(g[id])}"/></clipPath>` : ''}</defs><path d="${d(g[id])}" fill="url(#${u})" stroke="${mix(col, TIEF, .5)}" stroke-width="1.100"/>${auf}${ZIER[id](c, o, col)}`;
  }
  const spiegelung = ([a, , b, e, , b2], op) => `<path d="M${a + 4} ${f(-b * .2)}L${e - 3} ${f(-b2 * .5)}V${f(-b2 * .24)}L${a + 4} ${f(b * .14)}ZM${a + 4} ${f(b * .3)}L${e - 3} ${f(-b2 * .06)}V${f(b2 * .04)}L${a + 4} ${f(b * .42)}Z" fill="#fff" opacity="${op}"/>`;
  function lampen(c, j, o) {
    const L = (p, s, a, b) => `<path d="${eckig(p, s)}" fill="${a}" stroke="${b}" stroke-width=".9"/>`;
    const ab = (s, k) => s > 0 && o.rumpf && weg(j, k); // beim Käfer sitzen sie im Kotflügel und gehen mit ihm
    return beide((s) => (ab(s, 'karov.kotfl') ? '' : s > 0 && weg(j, 'strom.scheinwerfer') ? L(o.lv, s, NACHT, NACHT) : L(o.lv, s, '#e9f1f2', '#7d8a90')) + (ab(s, 'karoh.kotflh') ? '' : s > 0 && weg(j, 'leucht.glas') ? L(o.lh, s, NACHT, NACHT) : L(o.lh, s, '#b3231f', '#6b1512')));
  }
  function spiegel(c, j, g, col, seam) {
    const x = c.doors[0] + 13, y = g.flanke - 7, fb = CarArt.spiegelfarbe(c, col);
    return beide((s) => (s > 0 && (weg(j, 'karov.spiegel') || weg(j, 'karov.tuer')) ? '' : `<path d="M${x + 3} ${s * y}L${x} ${s * (y + 9)}Q${x - 4} ${s * (y + 21)} ${x + 4} ${s * (y + 23)}Q${x + 14} ${s * (y + 21)} ${x + 13} ${s * (y + 8)}L${x + 11} ${s * y}Z" fill="${fb}" stroke="${seam}" stroke-width=".9"/><path d="M${x + 2} ${s * (y + 11)}Q${x} ${s * (y + 18)} ${x + 5} ${s * (y + 20)}" fill="none" stroke="${mix(fb, '#ffffff', .5)}" stroke-width="1.200" opacity=".7"/>`));
  }
  /** Kühlergrill: schmaler Streifen zwischen Haube und Stoßstange */
  function grill(c, o, col) {
    if (!o.grill) return ''; const [h, t, art] = o.grill, q = o.haube, kurve = (dx, k = h) => Array.from({ length: 13 }, (_, i) => { const y = -k + 2 * k * i / 12; return [vorn(q, y) - dx, y]; }), band = (a, b, k) => d([...kurve(a, k), ...kurve(b, k).reverse()]);
    if (art === 's') return `<path d="M${f(q[0] + 1.5)} ${-h}V${h}Q${f(q[0] - t * .5)} ${f(h * .8)} ${f(q[0] - t)} ${f(h * .28)}V${f(-h * .28)}Q${f(q[0] - t * .5)} ${f(-h * .8)} ${f(q[0] + 1.5)} ${-h}Z" fill="${NACHT}" stroke="#dfe4e5" stroke-width="1.6" stroke-linejoin="round"/>` + linie(`M${f(q[0] - t + 1.5)} 0H${f(q[0] + 1)}`, '#aab4b8', 1.1);
    if (art === 'm') return linie(d(kurve(3.4), 0), '#dfe4e5', 1.800) + `<circle cx="${f(q[0] - 3.4)}" r="3" fill="#c23a2d" stroke="#dfe4e5" stroke-width="1"/>`;
    if (art === 'n') return beide((s) => `<path d="M${f(q[0] - 1.6)} ${s * 2}Q${f(q[0] - 1)} ${s * 12} ${f(q[0] + .4)} ${s * 15}Q${f(q[0] - 4)} ${s * 18} ${f(q[0] - 7)} ${s * 14}Q${f(q[0] - 8.5)} ${s * 7} ${f(q[0] - 7.5)} ${s * 2}Z" fill="${NACHT}" stroke="#d3d8da" stroke-width="1.300"/>`);
    return `<path d="${band(1.6, 1.6 + t)}" fill="${art === 'w' ? '#aeb7ba' : NACHT}" stroke="${art === 'k' ? NACHT : '#d9dedf'}" stroke-width="1.100"/>${art === 'w' ? linie(d(kurve(1.6 + t / 3, h - 1), 0), '#5a6468', 1) + linie(d(kurve(1.6 + t * 2 / 3, h - 1), 0), '#5a6468', 1) : t > 4.5 ? linie(d(kurve(1.6 + t / 2, h - 2), 0), art === 'k' ? '#59636a' : '#aab3b7', .8) : ''}<circle cx="${f(q[0] - 1.6 - t / 2)}" r="${f(Math.max(2.4, t * .5))}" fill="#d9dedf" stroke="#7d8a90" stroke-width=".8"/>`;
  }
  function antenne(o, col) {
    if (!o.ant) return ''; const [art, x, y] = o.ant;
    if (art === 'f') return `<path d="M${x - 9} ${y}Q${x} ${y - 4.500} ${x + 7} ${y - 2}V${y + 2}Q${x} ${y + 4.500} ${x - 9} ${y}Z" fill="${mix(col, TIEF, .25)}" stroke="${mix(col, TIEF, .5)}" stroke-width=".8"/>`;
    return art === 'p' ? `<circle cx="${x}" cy="${y}" r="2.200" fill="#d9dedf" stroke="${O}" stroke-width=".8"/>` : `<circle cx="${x}" cy="${y}" r="2.600" fill="${SCHWARZ}"/>${linie(`M${x} ${y}h26`, SCHWARZ, 1.400)}`;
  }

  /** Felder der Fahrerseite im Bild von oben. Haube, Scheiben und Dach liegen darüber */
  function felder(c) {
    const g = geo(c), { o, w } = g; if (g.felder) return g.felder; if (o.rumpf) return (g.felder = freiefelder(c, g)); const m = Karo.masse(c), y = w + 6, tip = (p, s) => p.reduce((a, q) => (q[1] - s * q[0] * .02 > a[1] - s * a[0] * .02 ? q : a)), tv = tip(o.lv, -1), th = tip(o.lh, 1), D = c.doors, gi = o.dach[5] + 2, r = {};
    r.stoss = [[-6, 0], [o.haube[0] + 6, 0], [o.haube[1] + 6, o.haube[2] - 4], [tv[0], tv[1] - 6], [tv[0], tv[1]], [m.xA, y], [-6, y]];
    r.kotfl = [[o.haube[1] + 6, o.haube[2] - 6], [tv[0], tv[1] - 6], [tv[0], tv[1]], [m.xA, y], [D[0], y], [D[0], o.haube[5] - 4]];
    r.tuer = [[D[0], g.gu - 4], [D[0], y], [D[1], y], [D[1], gi], [Math.min(D[1], o.scheibe[4] + 6), gi], [D[0] + 4, o.scheibe[2] + 3]];
    if (D.length > 2) r.tuerh = [[D[1], gi], [D[1], y], [D[2], y], [D[2], gi]];
    const l = m.ds;
    r.seite = c.pritsche ? [[l, w - 13], [l, y], [m.xB, y], [th[0], th[1]], [th[0], w - 13]] : [[l, gi], [l, y], [m.xB, y], [th[0], th[1]], [th[0], Math.min(th[1] - 6, o.klappe[5] - 3)], [o.klappe[1], o.klappe[2] - 4], [o.dach[4], gi]];
    r.stossh = [[th[0], th[1]], [m.xB, y], [g.L + 6, y], [g.L + 6, 0], [o.klappe[3] - 4, 0], [o.klappe[4] - 4, o.klappe[5] - 4]];
    if (c.zelle) { // Front und Heck in einem Stück
      delete r.kotfl; delete r.seite; r.stoss = [[-6, 0], [o.haube[0] + 6, 0], [o.haube[1] + 6, o.haube[2] - 4], [D[0], o.haube[5] - 4], [D[0], y], [-6, y]];
      r.stossh = [[180, gi], [180, y], [g.L + 6, y], [g.L + 6, 0], [o.klappe[3] - 4, 0], [o.klappe[4] - 4, o.klappe[5] - 4], [o.klappe[1], o.klappe[2] - 4], [o.dach[4], gi]];
    }
    return (g.felder = r);
  }

  /** Dieselben Felder beim Käfer: Kotflügel und Trittbrett neben dem Rumpf, davor und dahinter die Stoßstangen */
  function freiefelder(c, g) {
    const { o, w, L, flanke: y } = g, [a, b] = c.doors, gi = o.dach[5] + 2, vorn = quad([31, o.haube[2] - 6], [70, o.haube[2] + 14], [a - 14, y - 3]), hinten = quad([o.klappe[4] + 2, o.klappe[5]], [c.fo + c.wb, y - 9], [b + 22, y]);
    const halb = [[20, 0], [19.500, 16], [19, o.haube[2] - 6], ...vorn, [a - 10, y], ...hinten.slice().reverse(), [L - 26, o.klappe[5]], [L - 24, 18], [L - 23, 0]];
    return {
      rumpf: [...halb, ...halb.slice(1, -1).reverse().map(([x, y]) => [x, -y])],
      stoss: [[-7, 0], [10, 0], [9, 34], [7, 52], [11, 67], [25, 73], [25, 83], [-7, 83]], stossh: [[L + 7, 0], [L - 10, 0], [L - 9, 34], [L - 7, 52], [L - 11, 67], [L - 25, 73], [L - 25, 83], [L + 7, 83]],
      kotfl: [[8, o.haube[2] - 6], ...vorn, [a - 6, w + 6], [8, w + 6]], kotflh: [[L - 26, o.klappe[5]], ...hinten, [b + 26, w + 6], [L - 26, w + 6]], tritt: [[a - 10, y], [b + 30, y], [b + 30, w + 3], [a - 10, w + 3]],
      tuer: [[a, g.gu - 4], [a, y], [b, y], [b, gi], [Math.min(b, o.scheibe[4] + 6), gi], [a + 4, o.scheibe[2] + 3]], seite: [[b, gi], [b, y], ...hinten.slice().reverse(), [o.klappe[4], o.klappe[5] - 3], [o.klappe[1], o.klappe[2] - 4], [o.dach[4], gi]],
    };
  }

  /** Der schmale Rumpf vom Käfer mit den Kotflügeln und Trittbrettern daneben. Was auf der Fahrerseite fehlt, gibt den Blick auf Reifen und Boden frei. u = Kennung der Verläufe */
  function rumpf(c, j, g, u, col, seam) {
    const F = felder(c), { w } = g, hell = mix(col, '#ffffff', .42), blech = mix(col, TIEF, .13), xf = c.fo, xr = c.fo + c.wb, dunkel = mix(col, TIEF, .58);
    const seite = (q) => { const fort = (k) => q > 0 && weg(j, k), haut = (p) => `<path d="${d(p)}" fill="${blech}"/><path d="${d(p)}" fill="url(#${u}n)" stroke="${seam}" stroke-width="1.500"/>`, glanz = (x, l, r, y0, y1) => linie(`M${x + l} ${w - y0}Q${x + (l < -40 ? -8 : 8)} ${w - 2} ${x + r} ${w - y1}`, hell, 2.400, .8);
      return `<g ${q < 0 ? 'transform="scale(1 -1)"' : ''}>${c.ente || fort('karoh.tritt') ? '' : `<path d="${d(F.tritt)}" fill="#23282b"/><path d="M${F.tritt[0][0] + 6} ${w - 5}H${F.tritt[1][0] - 6}" stroke="#c3cacd" stroke-width="1.200"/>`}${fort('karov.kotfl') ? linie(d(F.kotfl.slice(0, -2), 0), dunkel, 4) : haut(F.kotfl) + glanz(xf, -44, 34, 14, 9)}${fort('karoh.kotflh') ? linie(d(F.kotflh.slice(0, -2), 0), dunkel, 4) : haut(F.kotflh) + glanz(xr, -34, 44, 9, 16)}</g>`; };
    return seite(1) + seite(-1);
  }
  const reifen = (c, x, w) => `<rect x="${x - c.R}" y="${w - 23}" width="${2 * c.R}" height="20" rx="6" fill="#33393c"/><path d="M${x - c.R + 6} ${w - 17}h${2 * c.R - 12}M${x - c.R + 6} ${w - 10}h${2 * c.R - 12}" stroke="#1c1f21" stroke-width="1.600"/>`;
  /** Stoßstangen vom Käfer: gebogene Rohre aus Chrom, jedes von zwei Armen gehalten. Vorn sitzen die Blinker darin */
  const rohr = (x0, s) => { const x = (n) => f(x0 + s * n); return `M${x(24)} -74Q${x(9)} -74 ${x(6)} -60Q${x(3)} -30 ${x(3.5)} 0Q${x(3)} 30 ${x(6)} 60Q${x(9)} 74 ${x(24)} 74`; };
  function stangen(c, j, g) {
    const p = rohr(0, 1), eine = (spiegeln, rohr, arme, blinker) => `<g ${spiegeln ? `transform="matrix(-1 0 0 1 ${g.L} 0)"` : ''}>${arme ? beide((q) => `<rect x="7" y="${q * 36 - 3}" width="20" height="6" fill="#59646a" stroke="${O}" stroke-width=".8"/>`) : ''}${rohr ? linie(p, '#7d8a90', 8.6) + linie(p, '#d5dcde', 7) + linie('M10 -72Q6 -70 4.600 -59Q1.500 -30 2 0Q1.500 30 4.600 59Q6 70 10 72', '#ffffff', 1.600, .85) : ''}${rohr && blinker ? beide((q) => `<rect x=".5" y="${q * 48 - 6}" width="4" height="12" rx="1.800" fill="#e8892c" stroke="#a65a16" stroke-width=".6"/>`) : ''}</g>`;
    return eine(0, !weg(j, 'karov.stoss'), !weg(j, 'karov.halter'), 1) + eine(1, !weg(j, 'karoh.stossh'), !weg(j, 'karoh.stossh'), 0);
  }

  /** Die Zelle vom Smart in ihrer eigenen Farbe: rund um die Fenster und als breite Säule hinter der Tür */
  const zelle = (c, g, u) => { const { o, w, gu } = g, d1 = c.doors[c.doors.length - 1]; return `<defs>${quer(`${u}z`, c.zelle, w)}</defs>` + beide((q) => `<path d="M${o.scheibe[0]} ${q * 40}L${o.scheibe[1] - 5} ${q * (o.scheibe[2] + 4)}H${d1}V${q * (w + 5)}H180V${q * gu}H${o.klappe[1] + 24}L${o.klappe[0] + 26} ${q * 40}Z" fill="url(#${u}z)" stroke="${mix(c.zelle, TIEF, .5)}" stroke-width="1"/>`); };
  /** Das ganze Auto von oben, Mitte bei y = 0. j = Auftrag: dann fehlt Ausgebautes, und jede Fläche zeigt ihren Lack */
  function oben(c, j) {
    const g = geo(c), { o, w, L } = g, u = `o${++uid}`, col = farbe(c, j), seam = mix(col, TIEF, .5), xf = c.fo, xr = c.fo + c.wb, stoss = c.bumper && !o.rumpf ? CarArt.stoss(c).farbe : null, glas = (id, a, b) => `<linearGradient id="${id}" x1="${a}" x2="${b}">${stop([[0, '#8fa5ac'], [1, '#3a4a52']])}</linearGradient>`;
    const lack = (key) => (j && window.Lack && Lack.anders(key, j) ? Lack.bild(key, j, c) : null), top = (id) => (weg(j, `karo.${id}`) ? luke(c, id, j) : teil(c, id, j, lack(`karo.${id}`)));
    let s = `<defs>${quer(`${u}k`, col, w)}${glas(`${u}g`, 0, 1)}${glas(`${u}h`, 1, 0)}<linearGradient id="${u}n" x1="0" y1="0" x2="${L}" y2="0" gradientUnits="userSpaceOnUse">${[[0, .34], [.035, .1], [.08, 0], [.93, 0], [.97, .12], [1, .4]].map(([q, a]) => `<stop offset="${q}" stop-color="${TIEF}" stop-opacity="${a}"/>`).join('')}</linearGradient><clipPath id="${u}c"><path d="${d(g.umriss)}"/></clipPath></defs>`;
    if (c.jeep) s += jeep(c, j, g, u, col, seam);
    else {
      if (c.reserve) s += reserve(L + 3);
      if (o.rumpf) s += stangen(c, j, g) + (weg(j, 'karov.kotfl') ? reifen(c, xf, w) : '') + (weg(j, 'karoh.kotflh') ? reifen(c, xr, w) : '');
      s += `<path d="${d(o.rumpf ? felder(c).rumpf : g.umriss)}" fill="url(#${u}k)"/><g clip-path="url(#${u}c)">`;
      if (stoss) s += `<path d="M-5 ${-w - 5}H${o.bug[0] + 9}V${w + 5}H-5ZM${L + 5} ${-w - 5}H${L - o.heck[0] - 7}V${w + 5}H${L + 5}Z" fill="${stoss}"/>`;
      s += o.rumpf ? `<path d="${d(felder(c).rumpf)}" fill="url(#${u}n)"/>` : `<rect x="-5" y="${-w - 5}" width="${L + 10}" height="${2 * w + 10}" fill="url(#${u}n)"/>`;
      if (o.backen) s += beide((q) => `<path d="M24 ${q * 40}Q70 ${q * 52} 118 ${q * 66}" fill="none" stroke="${TIEF}" stroke-width="7" opacity=".22"/><path d="M30 ${q * 66}Q74 ${q * 78} 116 ${q * 74}" fill="none" stroke="${mix(col, '#ffffff', .5)}" stroke-width="3" opacity=".5"/>`);
      s += o.rumpf ? rumpf(c, j, g, u, col, seam) : beide((q) => linie(`M${xf - 40} ${q * (w - 5)}Q${(xf + xr) / 2} ${q * (g.gu + 5)} ${xr + 40} ${q * (w - 5)}`, mix(col, '#ffffff', .5), 1.300, .6));
      if (c.trim) s += beide((q) => linie(`M${c.doors[0]} ${q * (w - .8)}H${c.doors[c.doors.length - 1]}`, SCHWARZ, 2.400));
      if (c.radlauf) s += beide((q) => [xf, xr].map((x) => `<path d="M${x - c.R - 9} ${q * (w + 2)}Q${x - c.R} ${q * (w - 6)} ${x - c.R + 10} ${q * (w - 7)}H${x + c.R - 10}Q${x + c.R} ${q * (w - 6)} ${x + c.R + 9} ${q * (w + 2)}Z" fill="${SCHWARZ}"/>`).join(''));
      const F = felder(c), nah = (p, i) => linie(`M${f(p[i][0])} ${f(p[i][1])}L${f(p[i + 1][0])} ${f(p[i + 1][1])}M${f(p[i][0])} ${f(-p[i][1])}L${f(p[i + 1][0])} ${f(-p[i + 1][1])}`, seam, 1);
      if (!stoss && !o.rumpf) s += nah(F.stoss, c.zelle ? 3 : 4) + nah(F.stossh, 0);
      s += seiten(c, j, g, lack) + (c.zelle ? zelle(c, g, u) : '') + '</g>';
      s += beide((q) => `<g ${q < 0 ? 'transform="scale(1 -1)"' : ''}><path d="${d(g.seit)}" fill="#33424a"/>${c.pillars.map(([a, b]) => linie(`M${a} ${g.gu + 3}L${b} ${o.dach[5] + 1}`, NACHT, 5)).join('')}${c.quarter ? linie(`M${c.quarter[0][0] - 12} ${g.gu - 4}L${c.quarter[1][0] - 12} ${o.dach[5] + 3}`, col, 7) : ''}</g>`);
      s += `<g clip-path="url(#${u}c)">${beide((q) => c.doors.map((x) => linie(`M${x} ${q * (g.gu - 2)}V${q * (o.rumpf ? g.flanke : w + 4)}`, seam, 1.100)).join('') + c.doors.slice(1).map((_, i) => ((c.freestyle && i) || (q > 0 && weg(j, i ? 'karoh.griffh' : 'karov.griff')) ? '' : `<rect x="${c.slide && i === 1 ? c.doors[1] + 7 : c.doors[i + 1] - 21}" y="${q > 0 ? g.flanke - 4.4 : -g.flanke + 1.4}" width="14" height="3" rx="1.500" fill="${c.chrome ? '#e6eaeb' : mix(col, TIEF, .4)}"/>`)).join(''))}${loecher(c, j, g, col)}</g>`;
      if (c.pritsche) s += bett(c, g, seam);
      if (o.klapp) s += beide((q) => `<path d="${eckig(o.klapp, q, 5)}" fill="${mix(col, '#ffffff', q > 0 ? .04 : .12)}" stroke="${seam}" stroke-width="1"/>`);
    }
    s += `<path d="${d(g.scheibe)}" fill="url(#${u}g)" stroke="${NACHT}" stroke-width="2.600"/>` + linie(`M${f(o.scheibe[1] - 1)} ${-o.scheibe[2] + 3}Q${f(2 * (o.scheibe[0] - 1) - o.scheibe[1] + 1)} 0 ${f(o.scheibe[1] - 1)} ${o.scheibe[2] - 3}`, NACHT, 4) + spiegelung(o.scheibe, .2) + `<rect x="${o.scheibe[3] - 7}" y="-8" width="4" height="16" rx="2" fill="${NACHT}" opacity=".75"/>`;
    if (!o.loch && !c.soft) s += heckscheibe(c, o, `${u}h`);
    if (o.rumpf) s += beide((q) => [5, 11, 17, 23].map((y) => linie(`M${o.fenster[3] + 3.500} ${q * y}H${o.klappe[0] - 7}`, NACHT, 2)).join('')); // hier saugt das Gebläse vom Käfer seine Luft an
    s += grill(c, o, col) + top('haube') + top('dach') + top('klappe');
    if (o.loch && !weg(j, 'karo.klappe')) s += heckscheibe(c, o, `${u}h`);
    s += wischer(c, o) + (c.jeep ? lampen(c, j, o) : `<g clip-path="url(#${u}c)">${lampen(c, j, o)}</g>`) + spiegel(c, j, g, col, seam) + antenne(o, col);
    if (c.rails) s += beide((q) => linie(`M${c.rails[0]} ${q * (o.dach[2] - 1)}H${c.rails[1]}`, '#50585c', 3.400) + linie(`M${c.rails[0] + 2} ${q * (o.dach[2] - 1) - .7}H${c.rails[1] - 2}`, '#8d979b', 1));
    return s;
  }
  const wischer = (c, o) => { const [a, as, b] = o.scheibe; return Scheibe.BLATT[c.id].length < 2 ? linie(`M${f(a + 1)} ${f(b * .24)}L${f(as + 3)} ${f(-b * .62)}`, NACHT, 2.4) : linie(`M${f(as - 2)} ${f(b * .74)}L${a + 8} ${f(b * .06)}`, NACHT, 2) + linie(`M${a + 1} ${f(-b * .1)}L${f(as + 7)} ${f(-b * .76)}`, NACHT, 2); };
  const heckscheibe = (c, o, u) => { const q = o.fenster, n = Math.max(2, Math.round((q[3] - q[0]) / 9)); return `<path d="${d(geo(c).fenster)}" fill="url(#${u})" stroke="${NACHT}" stroke-width="2"/>${Array.from({ length: n }, (_, i) => { const t = (i + 1) / (n + 1), x = q[1] + (q[4] - q[1]) * t, m = q[0] + (q[3] - q[0]) * t, y = q[2] + (q[5] - q[2]) * t - 5; return linie(`M${f(x)} ${f(-y)}Q${f(2 * m - x)} 0 ${f(x)} ${f(y)}`, '#1d2225', .7, .35); }).join('')}${o.kante ? linie(`M${o.kante - 5} -50Q${o.kante + 5} 0 ${o.kante - 5} 50`, '#33424a', 4) : ''}${o.hw ? linie(`M${f(q[3] + 1)} 2L${f(q[3] - Math.min(6, (q[3] - q[0]) * .3))} -30`, NACHT, 1.800) + `<circle cx="${f(q[3] + 1)}" cy="2" r="2.200" fill="${NACHT}"/>` : ''}`; };
  /** Reserverad an der Hecktür, x = seine Vorderseite */
  const reserve = (x) => `<rect x="${x - 6}" y="-9" width="9" height="18" fill="${SCHWARZ}"/><rect x="${x}" y="-32" width="19" height="64" rx="7" fill="#1c1f21"/><path d="M${x + 5} -26V26M${x + 10} -28V28M${x + 15} -26V26" stroke="#33383b" stroke-width="1.600"/>`;
  /** Offene Ladefläche: Kunststoffwanne mit Rippen, Radkästen und den Leisten auf den Bordwänden */
  function bett(c, g, seam) {
    const { w } = g, x = c.pritsche, e = g.o.klappe[0], i = w - 14, xr = c.fo + c.wb, r = c.R - 3;
    return `<rect x="${x - 3}" y="${-w}" width="5" height="${2 * w}" fill="${NACHT}"/><rect x="${x + 4}" y="${-i}" width="${e - x - 4}" height="${2 * i}" rx="4" fill="#39434a" stroke="${NACHT}" stroke-width="1.400"/>${Array.from({ length: 11 }, (_, k) => linie(`M${x + 12} ${f(-i + 14 + k * (2 * i - 28) / 10)}H${e - 6}`, k % 2 ? '#2f383e' : '#4a555b', 2.4)).join('')}`
      + beide((q) => `<rect x="${xr - r}" y="${q > 0 ? i - 20 : -i}" width="${2 * r}" height="20" rx="6" fill="#4a555b" stroke="${NACHT}" stroke-width="1.200"/>` + linie(`M${x + 5} ${q * (w - 8)}H${e + 4}`, NACHT, 9) + linie(`M${x + 6} ${q * (w - 9.5)}H${e + 3}`, '#5d686d', 1.200)) + linie(`M${x + 4} ${-i}V${i}`, seam, 2);
  }
  /** Lackzustand der Seitenteile, soweit man ihn von oben sieht. Das Bild kommt aus der Seitenansicht und wird flach gedrückt */
  function seiten(c, j, g, lack) {
    const F = felder(c); return Object.entries({ kotfl: 'karov.kotfl', tuer: 'karov.tuer', stoss: 'karov.stoss', tuerh: 'karoh.tuerh', stossh: 'karoh.stossh', seite: 'karoh.seite', kotflh: 'karoh.kotflh' }).map(([id, key]) => {
      const z = F[id] && !weg(j, key) && lack(key); if (!z) return ''; const u = `o${++uid}`;
      return `<defs>${quer(u, z.farbe, g.w, z.matt)}<clipPath id="${u}c"><path d="${d(F[id])}"/></clipPath></defs><path d="${d(F[id])}" fill="url(#${u})"/><g clip-path="url(#${u}c)"><g transform="matrix(1 0 0 .22 0 ${f(g.w + 7)})">${z.auf || ''}</g></g>`;
    }).join('');
  }
  /** Ausgebaute Türen, Kotflügel und Stoßstangen: Man sieht Rohbau und Reifen */
  function loecher(c, j, g, col) {
    if (!j) return ''; const F = felder(c), dunkel = mix(col, TIEF, .58), { w } = g, frei = g.o.rumpf; let s = '';
    if (weg(j, 'karov.stoss') && !frei) s += `<path d="${d(F.stoss)}" fill="${NACHT}"/><path d="${d(F.stoss.map(([x, y]) => [x, -y]))}" fill="${NACHT}"/><rect x="7" y="-56" width="8" height="112" rx="3" fill="#9aa3a6" stroke="${O}" stroke-width=".8"/>`;
    if (weg(j, 'karov.kotfl') && !frei) s += `<path d="${d(F.kotfl)}" fill="${NACHT}"/><path d="M${F.kotfl[0][0] + 2} ${g.o.haube[2] - 2}L${c.doors[0]} ${g.o.haube[5] - 1}" stroke="${dunkel}" stroke-width="7"/>${reifen(c, c.fo, w)}`;
    [['karov.tuer', 'tuer', 0], ['karoh.tuerh', 'tuerh', 1]].forEach(([k, id, i]) => { if (weg(j, k) && F[id]) s += `<path d="${d(F[id])}" fill="${NACHT}"/><path d="M${c.doors[i]} ${g.flanke - 5}H${c.doors[i + 1]}" stroke="${dunkel}" stroke-width="7"/><rect x="${c.doors[i + 1] - 62}" y="${g.o.dach[5] + 4}" width="46" height="${g.flanke - g.o.dach[5] - 17}" rx="7" fill="#434b4f"/>`; });
    if (weg(j, 'karoh.stossh') && !frei) s += `<path d="${d(F.stossh)}" fill="${NACHT}"/><path d="${d(F.stossh.map(([x, y]) => [x, -y]))}" fill="${NACHT}"/>${c.zelle && weg(j, 'karoh.prall') ? '' : `<rect x="${g.L - 17}" y="-58" width="8" height="116" rx="3" fill="#9aa3a6" stroke="${O}" stroke-width=".8"/>`}`;
    return s;
  }
  /** Offene Haube oder fehlende Klappe: Motorraum, Kofferraum oder Innenraum */
  function luke(c, id, j) {
    const g = geo(c), q = g.o[id], u = `o${++uid}`, p = d(g[id]), motor = window.Raum && !c.jeep && (c.heckmotor ? id === 'klappe' : id === 'haube'), m = (q[0] + q[3]) / 2, h = q[3] - q[0], b = 2 * Math.max(q[2], q[5]);
    const s = Math.max(h / 214, b / 330), innen = motor ? `<g transform="translate(${f(m)} 0) rotate(${id === 'haube' ? 90 : -90}) scale(${s.toFixed(3)}) translate(-170 -131)">${Raum.malen(c, j)}</g>`
      : c.jeep && id === 'haube' ? `<rect x="24" y="-58" width="92" height="116" fill="#262c2f"/><rect x="30" y="-17" width="76" height="34" rx="4" fill="#5b666b" stroke="${O}"/><rect x="26" y="-34" width="7" height="68" rx="2" fill="#7d8a90"/><rect x="40" y="26" width="26" height="22" rx="2" fill="#30383c" stroke="#59636a"/><circle cx="78" cy="-32" r="11" fill="#30383c" stroke="#59636a"/>`
        : `<rect x="${f(Math.min(q[0], q[1]) - 5)}" y="${-b / 2 - 4}" width="${f(h + 16)}" height="${b + 8}" fill="#33393c"/><rect x="${f(q[0] + 5)}" y="${f(-b / 2 + 9)}" width="${f(Math.max(6, h - 12))}" height="${f(b - 18)}" rx="7" fill="#4a5357"/><path d="M${f(q[0] + 9)} -14h${f(Math.max(4, h - 20))}M${f(q[0] + 9)} 14h${f(Math.max(4, h - 20))}" stroke="#3a4246" stroke-width="1.600"/>`;
    return `<defs><clipPath id="${u}"><path d="${p}"/></clipPath></defs><g clip-path="url(#${u})">${innen}</g><path d="${p}" fill="none" stroke="${NACHT}" stroke-width="2"/>`;
  }
  /** Der Wrangler: schmale Haube, frei stehende Kotflügel mit schwarzen Verbreiterungen, Reserverad am Heck */
  function jeep(c, j, g, u, col, seam) {
    const rad = (x, s) => `<rect x="${x - c.R}" y="${s > 0 ? 58 : -82}" width="${2 * c.R}" height="24" rx="7" fill="#1c1f21"/>`, blatt = (x0, x1, s) => `<path d="M${x0} ${s * 60}L${x0 + 8} ${s * 82}Q${x0 + 10} ${s * 85} ${x0 + 16} ${s * 85}H${x1 - 14}Q${x1 - 7} ${s * 85} ${x1 - 5} ${s * 80}L${x1} ${s * 60}Z" fill="${SCHWARZ}" stroke="#15181a" stroke-width="1"/><path d="M${x0 + 12} ${s * 80}H${x1 - 12}" stroke="#59636a" stroke-width="1.200"/>`;
    let s = beide((q) => rad(c.fo, q) + rad(c.fo + c.wb, q));
    s += `<rect x="0" y="-62" width="11" height="124" rx="3" fill="${SCHWARZ}"/><path d="M3 -56V56" stroke="#59636a" stroke-width="1.400"/><rect x="354" y="-66" width="10" height="132" rx="3" fill="${SCHWARZ}"/><rect x="361" y="-9" width="7" height="18" fill="${SCHWARZ}"/><rect x="363" y="-37" width="25" height="74" rx="8" fill="#1c1f21"/><path d="M369 -30V30M375 -32V32M381 -30V30" stroke="#33383b" stroke-width="1.600"/>`;
    s += beide((q) => blatt(20, 104, q) + blatt(258, 340, q));
    s += beide((q) => `<path d="M20 ${q * 44}H118V${q * 72}H34Q24 ${q * 70} 20 ${q * 60}Z" fill="${mix(col, TIEF, q > 0 ? .16 : .06)}" stroke="${seam}" stroke-width="1"/>`);
    s += `<rect x="11" y="-50" width="9" height="100" rx="2" fill="${col}" stroke="${seam}" stroke-width="1"/>${Array.from({ length: 7 }, (_, i) => `<rect x="12" y="${-27 + i * 8.200}" width="6" height="4.800" rx="1.500" fill="${NACHT}"/>`).join('')}`;
    s += `<path d="M118 -76H350Q354 -76 354 -72V72Q354 76 350 76H118Z" fill="url(#${u}k)" stroke="${seam}" stroke-width="1"/><path d="M146 -67H344V67H146Z" fill="${NACHT}"/>`;
    s += beide((q) => c.doors.map((x) => linie(`M${x} ${q * 64}V${q * 76}`, seam, 1.200)).join('') + `<rect x="209" y="${q > 0 ? 72 : -75}" width="13" height="3" rx="1.500" fill="${SCHWARZ}"/><rect x="${q > 0 ? 292 : -400}" y="${q * 71 - 4}" width="9" height="8" rx="2" fill="${SCHWARZ}"/>`);
    return s;
  }

  // ---------- Flächen für den Lackplatz ----------
  /** Lage im Bild von oben: rechnet vom Lackplatz (u, v) auf (x, y) um */
  const FORM = {
    haube: (c) => geo(c).haube.map(([x, y]) => [y + geo(c).w, -x]),
    dach: (c) => geo(c).dach.map(([x, y]) => [x, y - geo(c).w]),
    klappe: (c) => { const { o, w } = geo(c), p = o.hinten; return zug([[[w + p[0][0], -p[0][1]], [w - p[0][0], -p[0][1]]], ...p.slice(1).map((q, i) => [[w - p[i][0], -p[i][1]], [w - q[0], -q[1]]]), [[w - p[p.length - 1][0], -p[p.length - 1][1]], [w + p[p.length - 1][0], -p[p.length - 1][1]]], ...p.slice(0, -1).map((_, i) => { const a = p[p.length - 1 - i], b = p[p.length - 2 - i]; return [[w + a[0], -a[1]], [w + b[0], -b[1]]]; })], 5); },
  };
  function matrix(c, id) {
    const { o, w } = geo(c); if (id === 'haube') return `matrix(0 1 -1 0 0 ${-w})`; if (id === 'dach') return `matrix(1 0 0 1 0 ${w})`;
    const p = o.hinten, h0 = p[p.length - 1][1], k = (o.klappe[3] - o.klappe[0]) / (p[0][1] - h0);
    return `matrix(0 -1 ${k.toFixed(4)} 0 ${f(o.klappe[3] + h0 * k)} ${w})`;
  }
  /** Was hinten aufgeht: Heckklappe mit Scheibe, Kofferdeckel, beim 911 der Motordeckel, bei Wrangler und Jimny eine Tür, beim Pick-up die Ladeklappe */
  const artKlappe = (c) => (motordeckel(c) ? 'Motordeckel' : c.jeep || c.reserve ? 'Hecktür' : c.pritsche ? 'Ladeklappe' : OBEN[c.id].loch ? 'Heckklappe' : 'Kofferdeckel');
  /** Öffnungen in der Klappe: die Heckscheibe, beim Prius zwei übereinander */
  const luecken = (c) => { const { o, w } = geo(c); return [o.loch, o.loch2].filter(Boolean).map(([a, b]) => zug([[[w - a[0], -a[1]], [w + a[0], -a[1]]], [[w + a[0], -a[1]], [w + b[0], -b[1]]], [[w + b[0], -b[1]], [w - b[0], -b[1]]], [[w - b[0], -b[1]], [w - a[0], -a[1]]]], 5)); };

  window.Aufsicht = { OBEN, geo, oben, teil, felder, rohre: (c) => [rohr(0, 1), rohr(c.L, -1)], matrix, luecken, artKlappe, ZIER, form: (c, id) => FORM[id](c), d, feld, bogen, zug, vorn, hinten };
})();
