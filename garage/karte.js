/* Wo am Auto? Statt einer langen Leiste tippt man am Auto dorthin, wo man schrauben will.
   ORTE ordnet die Baugruppen den Stellen am Auto zu, ZEICHEN sind die kleinen Bilder dazu.
   Ladedose und Elektroantrieb stehen an zwei Orten, denn sie sitzen je nach Auto vorn oder hinten. orte(c) nimmt den richtigen. */
(() => {
  const O = '#23282b', alu = '#c5cccf', stahl = '#8d979b', dunkel = '#343b3f';
  const ORTE = [
    ['haube', 'Motorraum', ['motor', 'geblaese', 'zvert', 'vergas', 'eantr', 'emotor', 'strom', 'riemen', 'zahn', 'kette', 'wstirn', 'kopf', 'kuehl', 'laden', 'hydr']],
    ['tief', 'Motor zerlegen', ['heben', 'block', 'pleuel', 'wankel', 'laeufer']],
    ['achse', 'Vorderachse', ['rad', 'reifen', 'fahrwerk', 'lenkung']],
    ['hinten', 'Hinterachse', ['hachse', 'bremst']],
    ['unten', 'Unterboden', ['oel', 'abgas', 'heizung', 'kupplung', 'schalt', 'wellen', 'automatik', 'atrieb', 'trommel', 'strang', 'eantr', 'emotor', 'hv']],
    ['innen', 'Innenraum', ['sich', 'luft', 'tuerin', 'fluegel', 'glas']],
    ['heck', 'Heck', ['leucht', 'laden']],
    ['blech', 'Karosserie', ['karo', 'karov', 'karoh']],
  ];
  /* Orte mit einem eigenen ganzen Bild. Von dort geht es per Antippen in die Baugruppen. */
  const GANZ = { haube: Raum, unten: Boden, blech: Aussen };
  /* Davon stehen diese als große Kachel auf der Karte. Die Karosserie hat ihren eigenen Reiter. */
  const KACHEL = ['haube', 'unten'];
  /* Überschriften der Kacheln unter dem Auto. Orte mit wenigen Baugruppen teilen sich eine, sonst passt die Karte nicht auf kleine Handys. */
  const TAFEL = [['Räder & Achsen', ['achse', 'hinten']], ['Innenraum & Heck', ['innen', 'heck']]];
  /* Diese Orte haben keine eigene Kachel, man kommt aus einem anderen Bild zu ihnen */
  const HEIM = { tief: 'haube' };
  /* Vorder- und Hinterachse stehen auch in der Leiste nebeneinander, vermessen und eingestellt werden sie immer zusammen. */
  const NACHBARN = { achse: ['achse', 'hinten'], hinten: ['achse', 'hinten'] };
  const NAME = { motor: 'Zündung', geblaese: 'Gebläse', zvert: 'Verteiler', vergas: 'Werkbank', heizung: 'Heizung', bremst: 'Trommel', strom: 'Batterie', riemen: 'Riemen', zahn: 'Zahnriemen', kette: 'Kette', kopf: 'Kopf', kuehl: 'Kühler', rad: 'Bremse', reifen: 'Reifen', fahrwerk: 'Achse', lenkung: 'Lenkung', hachse: 'Hinten', oel: 'Öl', abgas: 'Abgas', kupplung: 'Getriebe', schalt: 'Werkbank', wellen: 'Wellen', automatik: 'Automatik', atrieb: 'Werkbank', trommel: 'Trommel', strang: 'Kardan', eantr: 'E-Motor', emotor: 'Werkbank', laden: 'Laden', hv: 'Hochvolt', karov: 'Vorn', karoh: 'Hinten', sich: 'Sicherung', leucht: 'Leuchte', tuerin: 'Tür', glas: 'Scheibe', hydr: 'Pedal', luft: 'Lüftung', heben: 'Ausbau', block: 'Kurbelwelle', pleuel: 'Werkbank', wstirn: 'Dosieröl', wankel: 'Gehäuse', laeufer: 'Werkbank', fluegel: 'Tür hinten' };
  const LANG = { motor: 'Zündung & Luft', geblaese: 'Gebläse & Riemen', zvert: 'Zündverteiler', vergas: 'Vergaser zerlegen', heizung: 'Auspuff & Heizung', bremst: 'Trommel\u00adbremse', strom: 'Batterie & Licht', riemen: 'Riementrieb', kette: 'Steuerkette', kopf: 'Zylinderkopf', kuehl: 'Kühler & Klima', rad: 'Rad & Bremse', reifen: 'Reifen & Felge', fahrwerk: 'Vorderachse', lenkung: 'Lenkung', hachse: 'Hinterachse', oel: 'Ölwanne & Filter', abgas: 'Turbo & Abgas', kupplung: 'Getriebe & Kupplung', schalt: 'Getriebe zerlegen', wellen: 'Wellen & Zahnräder', automatik: 'Automatik\u00adgetriebe', atrieb: 'Automatik zerlegen', trommel: 'Kupplungs\u00adtrommel', strang: 'Antriebsstrang', eantr: 'Elektroantrieb', emotor: 'Elektromotor zerlegen', laden: 'Laden & Kabel', karov: 'Blech vorn', karoh: 'Blech hinten', sich: 'Sicherungen & Hebel', leucht: 'Rückleuchte & Klappe', fluegel: 'Hintere Tür', wstirn: 'Stirnseite & Dosieröl', wankel: 'Gehäuse & Welle', laeufer: 'Läufer & Dichtleisten', tuerin: 'Tür & Fenster', glas: 'Scheibe & Wischer', hydr: 'Bremspedal', luft: 'Heizung & Lüftung', heben: 'Motor ausbauen', block: 'Kolben & Kurbelwelle', pleuel: 'Kolben zerlegen' };
  /* So heißen die fünf Kacheln, die sich eine Zeile teilen */
  const SCHMAL = { rad: 'Bremse', reifen: 'Reifen', bremst: 'Trommel' };
  const drei = (r, f) => [0, 120, 240].map((g) => f(12 + Math.sin(g / 57.3) * r, 12 - Math.cos(g / 57.3) * r)).join('');
  const ZEICHEN = {
    motor: `<path d="M10 1.500h4V6h-4z" fill="${stahl}"/><path d="M9.200 6h5.600l1 6H8.200z" fill="#fff"/><path d="M6.500 12h11v3.500h-11z" fill="${alu}"/><path d="M9 15.500h6v3.500H9z" fill="${stahl}"/><path d="M12 19v1.500M15 19v3.700h-3.500"/>`,
    geblaese: `<circle cx="12" cy="9.500" r="8.800" fill="${dunkel}"/>${[0, 60, 120, 180, 240, 300].map((w) => `<path d="M12 9.500q3.500-1.500 3.200-6.500" transform="rotate(${w} 12 9.500)" stroke="${alu}" stroke-width="1.700" fill="none"/>`).join('')}<circle cx="12" cy="9.500" r="2.200" fill="${alu}"/><path d="M5 17.500L9 22.500h6l4-5" fill="none" stroke-width="2.200"/>`,
    zvert: `<path d="M5.500 9h13v7.500q0 2-2 2h-9q-2 0-2-2z" fill="#a5522e"/><path d="M6 9V3.500h2.600V9M10.700 9V2h2.600v7M15.400 9V3.500H18V9" fill="#a5522e"/><path d="M9.500 18.500h5v4.500h-5z" fill="${alu}"/><path d="M7.500 12.500h9" stroke="#fff" stroke-width="1.300" opacity=".6"/>`,
    vergas: `<path d="M6 7.500h12v11H6z" fill="${alu}"/><path d="M8.500 2.500h7l-1 5h-5z" fill="${alu}"/><path d="M9.500 7.500q2.500 5.500 0 11M14.500 7.500q-2.500 5.500 0 11" fill="none" stroke-width="1.200"/><circle cx="19" cy="11.500" r="3" fill="${stahl}"/><path d="M2 10h4M2 10v4h2.500" fill="none" stroke-width="1.700"/><path d="M.500 20.500h23v3H.500z" fill="#b5854e" stroke-width="1.100"/>`,
    heizung: `<path d="M1.500 5h7v11h-7zM15.500 5h7v11h-7z" fill="#a39a8c"/><path d="M1.500 8h7M1.500 11h7M1.500 14h7M15.500 8h7M15.500 11h7M15.500 14h7" stroke-width="1"/><rect x="2" y="17" width="20" height="5" rx="2.500" fill="#b9a08a"/><path d="M12 2.500q-2 2.500 0 4.500t0 4.500" fill="none" stroke="#c23a2d" stroke-width="1.900"/>`,
    bremst: `<circle cx="12" cy="12" r="10" fill="${stahl}"/><circle cx="12" cy="12" r="7.800" fill="#f0eee4"/><path d="M9 5.200A7 7 0 0 0 9 18.800M15 5.200A7 7 0 0 1 15 18.800" fill="none" stroke-width="4.400"/><path d="M9 5.200A7 7 0 0 0 9 18.800M15 5.200A7 7 0 0 1 15 18.800" fill="none" stroke="#a9683d" stroke-width="2.400"/><path d="M9 6h6" stroke-width="3.200"/><circle cx="12" cy="12" r="2.200" fill="${alu}"/>`,
    strom: `<path d="M5 5h4.500v3H5zM14.500 5H19v3h-4.500z" fill="${stahl}"/><path d="M2.500 8h19v12h-19z" fill="${dunkel}"/><path d="M6 14h4M14.300 14h4M16.300 12v4" stroke="#f2b632" stroke-width="1.800"/>`,
    riemen: `<path d="M4 10L16.500 3.800a4 4 0 0 1 4.300 6.300L13.500 18.800A6.300 6.300 0 1 1 4 10z" fill="none" stroke-width="3"/><circle cx="8.500" cy="14.500" r="4.800" fill="${alu}"/><circle cx="8.500" cy="14.500" r="1.300" fill="${O}"/><circle cx="17.800" cy="7" r="2.400" fill="${alu}"/>`,
    zahn: `<circle cx="12" cy="12" r="8.600" fill="none" stroke-width="3.600" stroke-dasharray="3 2.400"/><circle cx="12" cy="12" r="7.600" fill="${stahl}"/><circle cx="12" cy="12" r="2.600" fill="#f8f9f4"/>`,
    kette: `<g transform="rotate(-38 12 12)"><path d="M0 12h24" stroke-width="1.400"/>${[0.5, 8.7, 16.9].map((x) => `<rect x="${x}" y="8.200" width="7" height="7.600" rx="3.500" fill="${alu}"/><circle cx="${x + 3.5}" cy="12" r="1.100" fill="${O}"/>`).join('')}</g>`,
    kopf: `<path d="M2.500 3.500h19v8h-19z" fill="${alu}"/><path d="M7.500 6.500v10.500M16.500 6.500v10.500" stroke-width="2.200"/><path d="M3.500 20.500l4-4 4 4zM12.500 20.500l4-4 4 4z" fill="${stahl}"/>`,
    kuehl: `<path d="M8.500 2h5v3h-5z" fill="${dunkel}"/><path d="M3 5h18v15H3z" fill="#9fbcc6"/><path d="M7.500 5v15M12 5v15M16.500 5v15M3 12.500h18" stroke-width="1.100"/>`,
    rad: `<circle cx="11" cy="13" r="8.800" fill="${alu}"/><circle cx="11" cy="13" r="3.300" fill="${stahl}"/><path d="M12.500 2.200a11 11 0 0 1 9.300 9.600l-5 .600a6 6 0 0 0-4.900-5.200z" fill="#c23a2d"/>`,
    reifen: `<circle cx="12" cy="12" r="10" fill="${dunkel}"/><circle cx="12" cy="12" r="5.800" fill="${alu}"/><path d="M12 12V6.200M12 12l5.500-1.800M12 12l3.400 4.700M12 12l-3.400 4.700M12 12l-5.500-1.800" stroke-width="1.300"/>`,
    fahrwerk: `<path d="M12 4v14" stroke="${stahl}" stroke-width="3"/><path d="M6.500 3.200h11" stroke-width="2.600"/><path d="M6.500 6l11 2.500-11 2.700 11 2.700-11 2.700" fill="none" stroke="#3d6f95" stroke-width="2.200"/><circle cx="12" cy="20" r="2.200" fill="${alu}"/>`,
    lenkung: `<circle cx="12" cy="12" r="9.300" fill="none" stroke-width="4.600"/><circle cx="12" cy="12" r="9.300" fill="none" stroke="${stahl}" stroke-width="2.300"/><path d="M4 11.500h16M12 12v8" stroke-width="4.400"/><path d="M4.500 11.500h15M12 12v7.600" stroke="${alu}" stroke-width="2"/><circle cx="12" cy="11.500" r="2.900" fill="${dunkel}"/>`,
    hachse: `<path d="M4 12h16" stroke-width="5"/><path d="M4 12h16" stroke="${stahl}" stroke-width="2.600"/><rect x="1" y="4.500" width="5" height="15" rx="1.800" fill="${dunkel}"/><rect x="18" y="4.500" width="5" height="15" rx="1.800" fill="${dunkel}"/><path d="M8.500 3l3 1.300-3 1.600 3 1.600-3 1.600 3 1.500M12.500 3l3 1.300-3 1.600 3 1.600-3 1.600 3 1.500" fill="none" stroke="#3d6f95" stroke-width="1.500"/>`,
    oel: '<path d="M12 2q7 8.500 7 13a7 7 0 0 1-14 0q0-4.500 7-13z" fill="#d9a02c"/><path d="M8.500 15a3.500 3.500 0 0 0 3 3.500" stroke="#fff" stroke-width="1.600" fill="none"/>',
    abgas: `<path d="M1 8.500h6M18 15.500h5" stroke="${stahl}" stroke-width="3.600"/><rect x="5.500" y="6" width="13.500" height="12" rx="5" fill="#b9a08a"/><path d="M9.500 6v12M15 6v12" stroke-width="1.100"/>`,
    heben: `<path d="M3.500 23V4H16" fill="none" stroke-width="4.400"/><path d="M3.500 23V4H16" fill="none" stroke="#f2b632" stroke-width="2"/><path d="M15 4v5" stroke-width="1.600"/><path d="M9 9.500h12v3.500l1.500 1v6.500H8.500V14.500l1.500-1z" fill="${alu}"/><path d="M11 13v6.500M14 13v6.500M17 13v6.500M20 13v6.500" stroke-width="1"/>`,
    block: `<path d="M1 14.500h3M20 14.500h3" stroke-width="4"/><path d="M4 10h3.500v10H4zM16.500 10H20v10h-3.500z" fill="${stahl}"/><path d="M7.500 11h9v3.500h-9z" fill="${alu}"/><path d="M10.800 7.500h2.400V14h-2.400z" fill="${alu}"/><path d="M7.500 1.500h9V8h-9z" fill="${stahl}"/><path d="M7.500 3.300h9M7.500 5.200h9" stroke-width="1"/>`,
    pleuel: `<path d="M7 2h10v7H7z" fill="${stahl}"/><path d="M7 3.800h10M7 5.600h10" stroke-width="1"/><path d="M10.900 8h2.200l.700 7h-3.600z" fill="${alu}"/><circle cx="12" cy="16.500" r="3.400" fill="${alu}"/><circle cx="12" cy="16.500" r="1.600" fill="#f8f9f4"/><path d="M.500 20.500h23v3H.500z" fill="#b5854e" stroke-width="1.100"/>`,
    wstirn: `<path d="M4 9q0-7 8-7t8 7v6q0 7-8 7t-8-7z" fill="${alu}"/><circle cx="12" cy="12" r="4.600" fill="${stahl}"/><circle cx="12" cy="12" r="1.500" fill="${O}"/><path d="M20 6.500q2.500 0 2.500-2.500V1M20 9.500q4 0 4-4" fill="none" stroke-width="1.300"/><path d="M12 15.300q1.900 2.300 1.900 3.700a1.900 1.900 0 0 1-3.800 0q0-1.400 1.900-3.700z" fill="#d9a02c" stroke-width="1"/>`,
    wankel: `<path d="M12 1.500q8.500 0 8.500 6.500 0 2-.900 4 .900 2 .900 4 0 6.500-8.500 6.500T3.500 16q0-2 .900-4-.900-2-.900-4 0-6.500 8.500-6.500z" fill="${alu}"/><path d="M13.500 4q5.800 5.500 5 11.500-6 2.500-13 1Q7 8.500 13.500 4z" fill="${stahl}"/><circle cx="12.300" cy="12" r="3" fill="#f8f9f4"/>`,
    laeufer: `<path d="M12 1.500q6.500 6.500 8.500 15-8.500 2.500-17 0Q5.500 8 12 1.500z" fill="${stahl}"/><circle cx="12" cy="11.500" r="4" fill="${alu}"/><circle cx="12" cy="11.500" r="2.100" fill="#f8f9f4"/><path d="M12 .800v3M2.500 17.500l2.600-1.500M21.500 17.500l-2.600-1.500" stroke-width="1.900"/><path d="M.500 20.500h23v3H.500z" fill="#b5854e" stroke-width="1.100"/>`,
    fluegel: `<path d="M21 11.500V5q0-2.500-2.500-2.500H9l-4 9z" fill="#dfeaed"/><path d="M4.500 11.500h17v8q0 2-2 2h-13q-2 0-2-2z" fill="#6b5b49"/><path d="M1 7.500h4M1 17h4" stroke="${stahl}" stroke-width="2.600"/><path d="M18.500 13.500v4.500" stroke="#e8d9b8" stroke-width="2"/>`,
    kupplung: `<path d="M1.500 2.500l8 3.500v12l-8 3.500z" fill="${alu}"/><path d="M9.500 6.500h8.500q3 0 3 3v5q0 3-3 3H9.500z" fill="${stahl}"/><path d="M12.500 6.500v11M15.500 6.500v11" stroke-width="1.100"/><path d="M21 12h3" stroke-width="2.800"/><path d="M14 6.500L16.500 2h3" fill="none" stroke-width="2"/>`,
    schalt: `<path d="M1 7.500h21M1 14.500h21" stroke-width="2"/>${[[3, 2], [9, 3.500], [15, 5]].map(([x, r]) => `<path d="M${x} ${7.5 - r}h4v${2 * r}h-4z" fill="${alu}"/><path d="M${x} ${7.5 + r}h4v${14 - 2 * r}h-4z" fill="${stahl}"/>`).join('')}<path d="M.500 20.500h23v3H.500z" fill="#b5854e" stroke-width="1.100"/>`,
    wellen: `<path d="M.500 12h23" stroke-width="3"/><path d="M3 7.500h3.500v9H3z" fill="${stahl}"/><path d="M8 4h4v16H8z" fill="${alu}"/><path d="M13.200 6.500h2.600v11h-2.600z" fill="#d8ab4a"/><path d="M17 2.500h4v19h-4z" fill="${alu}"/>`,
    automatik: `<circle cx="12" cy="12" r="9.800" fill="${stahl}"/><circle cx="12" cy="12" r="7.600" fill="#f0eee4"/>${drei(4.9, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.500" fill="#d9a02c"/>`)}<circle cx="12" cy="12" r="2.200" fill="${alu}"/>`,
    atrieb: `<path d="M1 4.500l5 2.500v7l-5 2.500z" fill="#d9b75a"/><path d="M6 10.500h17" stroke-width="2"/><path d="M8 5.500h2v10H8zM12 5.500h2v10h-2z" fill="#8f6540" stroke-width="1"/><path d="M10 4h2v13h-2zM14 4h2v13h-2z" fill="${alu}" stroke-width="1"/><path d="M18 6.500h4v8h-4z" fill="${stahl}"/><path d="M.500 20.500h23v3H.500z" fill="#b5854e" stroke-width="1.100"/>`,
    trommel: `<path d="M2 3v17.500h20V3h-3v14H5V3z" fill="${dunkel}"/>${[0, 1, 2, 3].map((i) => `<path d="M6 ${4 + i * 3.2}h12v2.200H6z" fill="${i % 2 ? '#8f6540' : alu}" stroke-width=".9"/>`).join('')}<path d="M10.500 20.500h3v3h-3z" fill="${stahl}" stroke-width="1.100"/>`,
    strang: `<path d="M12 0v13" stroke-width="5.600"/><path d="M12 0v13" stroke="${alu}" stroke-width="3"/><path d="M7.500 5.500h9" stroke-width="4.400"/><path d="M7.500 5.500h9" stroke="${stahl}" stroke-width="2"/><path d="M1 17.500h22" stroke-width="4.600"/><path d="M1 17.500h22" stroke="${stahl}" stroke-width="2.200"/><path d="M12 11.500l4.800 2.500v6L12 22.500l-4.800-2.500v-6z" fill="${dunkel}"/><circle cx="12" cy="17" r="2.100" fill="${alu}"/>`,
    eantr: `<path d="M0 12h24" stroke-width="4.200"/><path d="M0 12h24" stroke="${alu}" stroke-width="1.800"/><rect x="3" y="5" width="12.500" height="14" rx="2.200" fill="${stahl}"/><path d="M6 5.500v13M9.200 5.500v13M12.400 5.500v13" stroke-width="1"/><path d="M15.500 7.500h5.500v9h-5.500z" fill="${alu}"/><path d="M5 5V1.500M9.200 5V1.500M13.400 5V1.500" stroke="#ee7a1c" stroke-width="2.200"/>`,
    emotor: `<path d="M1 9.500h22" stroke-width="3.200"/><path d="M1 9.500h22" stroke="${alu}" stroke-width="1.200"/><path d="M5 3.500h12v12H5z" fill="${stahl}"/><path d="M6 6h10M6 9.500h10M6 13h10" stroke="#c98146" stroke-width="2"/><path d="M19 5h3v9h-3z" fill="${alu}"/><path d="M.500 20.500h23v3H.500z" fill="#b5854e" stroke-width="1.100"/>`,
    laden: `<path d="M6 3.500h12a10 10 0 1 1-12 0z" fill="${dunkel}"/>${[[9, 7.5, 1.1], [15, 7.5, 1.1], [6.8, 12, 1.7], [12, 12, 1.7], [17.2, 12, 1.7], [9.2, 16.8, 1.7], [14.8, 16.8, 1.7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dfe6e8" stroke="none"/>`).join('')}`,
    hv: '<path d="M2 6.500h17.500v11.500H2z" fill="#ee7a1c"/><path d="M19.500 10H22v5h-2.500"/><path d="M11.800 7.800L7.500 13H11l-1.200 4L14 11.500h-3.500z" fill="#fff" stroke-width="1"/>',
    sich: `<path d="M6.500 13h3.500v7.500l-1.750 1.500-1.750-1.500zM14 13h3.500v7.500l-1.750 1.500-1.750-1.500z" fill="${alu}"/><path d="M4 2.500h16v10q0 2-2 2H6q-2 0-2-2z" fill="#c23a2d"/><path d="M8 11q0-4.500 4-4.500t4 4.500" fill="none" stroke="#fff" stroke-width="1.600"/>`,
    hydr: `<path d="M20.500 2.500q1 9-4.500 15" fill="none" stroke-width="3.400"/><path d="M20.500 2.500q1 9-4.500 15" fill="none" stroke="${alu}" stroke-width="1.400"/><path d="M10.500 16.500l8 4.500 1.800-3.200-8-4.500z" fill="${dunkel}"/><path d="M1.500 7.500h9v5h-9z" fill="${stahl}"/><path d="M10.500 10h7" stroke-width="2"/><path d="M2.800 2.500h6.400v5H2.800z" fill="#f1e6b4"/>`,
    luft: `<path d="M2.500 3.500h19v6h-19z" fill="${dunkel}"/><path d="M5 6.500h14" stroke="${alu}" stroke-width="1.300"/><path d="M6.500 12.500q-3 3 0 5t0 4M12 12.500q-3 3 0 5t0 4M17.500 12.500q-3 3 0 5t0 4" fill="none" stroke="#c23a2d" stroke-width="1.900"/>`,
    tuerin: `<path d="M3 11.500V5q0-2.500 2.500-2.500H13l8 9z" fill="#dfeaed"/><path d="M2.500 11.500h19v8q0 2-2 2H5q-2.500 0-2.500-2.500z" fill="#6b5b49"/><path d="M5.500 15.500h9" stroke="#e8d9b8" stroke-width="1.800"/><circle cx="18" cy="17.500" r="1.700" fill="${dunkel}" stroke-width=".9"/>`,
    glas: `<path d="M4.500 3.500h15l3.500 14h-22z" fill="#dfeaed"/><path d="M9 5.500l-3.500 9M13 5.500l-1.800 4.500" stroke="#fff" stroke-width="1.600"/><path d="M18.500 21l-7.500-6.500M4 12.300l13 1.200" stroke-width="2"/><circle cx="18.500" cy="21" r="1.900" fill="${dunkel}" stroke-width=".9"/>`,
    leucht: `<path d="M5 2.500h11q3 0 3 3v13q0 3-3 3H5z" fill="#c23a2d"/><path d="M5 9h14v5.500H5z" fill="#ee8a1c" stroke-width="1.200"/><circle cx="11.500" cy="5.800" r="1.700" fill="#ffd9c9" stroke-width=".8"/><circle cx="11.500" cy="11.800" r="1.700" fill="#fff0c0" stroke-width=".8"/><path d="M1.500 6v3M1.500 14.500v3" stroke="#c23a2d" stroke-width="1.500"/>`,
    karov: `<path d="M1.500 17.500v-4.200l1.500-2.300 7-1.200L14 4.500h8.500v13z" fill="#6f93ab"/><path d="M13 9.800l2.400-3.600h5.100v3.600z" fill="#dfeaed" stroke-width="1.100"/><path d="M12 10.500v7M18 12.500h2" stroke-width="1.100"/><path d="M4 17.500a3.500 3.500 0 0 1 7 0z" fill="${dunkel}"/>`,
    karoh: `<path d="M22.500 17.500v-6.700l-4-6.300H1.500v13z" fill="#6f93ab"/><path d="M3.500 9.800V6.200h10l3 3.600z" fill="#dfeaed" stroke-width="1.100"/><path d="M12 10.500v7M4 12.500h2" stroke-width="1.100"/><path d="M13 17.500a3.500 3.500 0 0 1 7 0z" fill="${dunkel}"/><path d="M20.500 11h2v3h-2z" fill="#c23a2d" stroke-width=".9"/>`,
  };
  const zeichen = (s) => `<svg class="zeichen" viewBox="0 0 24 24" aria-hidden="true">${ZEICHEN[s]}</svg>`;
  const VORN = { laden: (c) => !!EAntrieb.W(c).bug, eantr: (c) => !c.heck, emotor: (c) => !c.heck };
  const orte = (c) => ORTE.map(([o, t, l]) => [o, t, l.filter((s) => !VORN[s] || (o === 'haube') === VORN[s](c))]);
  const ortVon = (s, c) => orte(c).find((o) => o[0] === s || o[2].includes(s))[0], lang = (s) => LANG[s] || NAME[s];
  const raus = (j, s) => j.raus.filter((k) => k.startsWith(`${s}.`)).length;
  /** Alle Baugruppen an diesem Ort und an denen, die von ihm aus zu erreichen sind */
  const rund = (o, c) => orte(c).filter((q) => q[0] === o || HEIM[q[0]] === o).flatMap((q) => q[2]);

  // ---------- Das Auto auf der Bühne ----------
  let uid = 0;
  /** Flächen am Auto, die man antippen kann. Kennung, Beschriftung, Umriss, Platz für die Schrift */
  function stellen(c, gr) {
    const xf = c.fo, xr = c.fo + c.wb, R = c.R, d0 = c.doors[0], hat = (o) => o === 'blech' || orte(c).find((q) => q[0] === o)[2].find((s) => gr.includes(s)), l = [], y = 27, m = Karo.masse(c);
    l.push(['blech', 'Karosserie', m.tuer + (m.tuerh || '') + m.seite + m.stoss + m.stossh, [(Math.max(d0, xf + R) + xr - R) / 2, -(c.belt + 26) / 2]]);
    const gl = c.glass, gm = (gl[0][0] + gl[gl.length - 1][0]) / 2, ry = c.rear.map((q) => q[1]), rx = Math.min(...c.rear.map((q) => q[0])) - 11;
    l.push(['innen', 'Innenraum', CarArt.path(gl), [gm, -(c.belt + Math.max(...gl.map((q) => q[1]))) / 2]], ['heck', 'Heck', `M${rx} ${-Math.max(...ry) - 9}H${c.L + 12}V${-Math.min(...ry) + 7}H${rx}Z`, [c.L, -Math.max(...ry, c.belt - 8) - 22]]);
    if (c.heckmotor) l.push(['haube', 'Motorraum', `M${c.L - 92} ${-c.belt - 40}L${c.L - 14} ${-c.belt + 6}V${-R - 26}H${xr + R + 6}V${-2 * R - 8}H${c.L - 92}Z`, [c.L - 74, -c.belt - 38]]); // der Motor sitzt hinten, vorn ist nur Kofferraum
    l.push(['haube', c.heckmotor ? 'Kofferraum' : Raum.name(c), `M-8 ${-R * 2 - 9}V${-c.belt - 14}H${d0}V${-R - 4}H${xf + R + 5}A${R + 5} ${R + 5} 0 0 0 ${xf - R - 5} ${-R - 4}H-8Z`, [Math.max(48, d0 * .46), -c.belt - 17]]);
    l.push(['unten', 'Unterboden', `M${xf + R + 7} ${-26}H${xr - R - 7}V12H${xf + R + 7}Z`, [(xf + xr) / 2 + 6, y]], ...[[xf, 'achse', 'Vorderachse'], [xr, 'hinten', 'Hinterachse']].map(([x, o, t]) => [o, t, `M${x - R - 5} ${-R}a${R + 5} ${R + 5} 0 1 0 ${2 * R + 10} 0a${R + 5} ${R + 5} 0 1 0 ${-2 * R - 10} 0Z`, [x + 2, y]]));
    return l.filter(([o]) => gr.includes(o) || (ORTE.some((q) => q[0] === o) && hat(o)));
  }
  /** Auspuff, Getriebe und Ölwanne schauen unter dem Schweller heraus */
  function boden(c) {
    const a = c.fo + c.R + 8, b = c.fo + c.wb - c.R - 6, e = c.hv && !c.oel;
    if (e) return `<rect x="${a}" y="-24" width="${b - a}" height="17" rx="3" fill="#4d575b" stroke="${O}"/><path d="M${a + 12} -7h${b - a - 24}" stroke="#ee7a1c" stroke-width="3"/>`;
    return `<path d="M${a - 16} -22h34l-4 14h-24z" fill="#5d676b" stroke="${O}"/><path d="M${a + 18} -22h40l8 6v6h-48z" fill="#8d979b" stroke="${O}"/><path d="M${a + 60} -11H${b - 34}" stroke="${O}" stroke-width="6.500"/><path d="M${a + 60} -11H${b - 34}" stroke="#b9a08a" stroke-width="4"/><rect x="${b - 40}" y="-18" width="42" height="12" rx="5" fill="#b9a08a" stroke="${O}"/>`;
  }
  function autobild(j, c, gr) {
    const u = `ka${++uid}`, B = 34, w = c.L + 32, x0 = -16, oben = -c.H - 12, unten = B + 26, m = c.L / 2;
    const zettel = (x, y, t) => { const b = t.length * 7.4 + 18; return `<g transform="translate(${Math.max(x0 + b / 2 + 3, Math.min(c.L + 13 - b / 2, x)).toFixed(1)} ${y.toFixed(1)})"><rect x="${-b / 2}" y="-12.500" width="${b}" height="25" rx="12.500"/><text y="5.500" text-anchor="middle">${t}</text></g>`; };
    return `<svg class="ganzauto" viewBox="${x0} ${oben} ${w} ${unten - oben}" preserveAspectRatio="xMidYMax meet"><defs><clipPath id="${u}"><path d="${CarArt.path(c.body)}"/></clipPath></defs>
<rect x="-400" y="-900" width="1400" height="${900 + B - 14}" fill="#e3e7dc"/><path d="M-400 -86H1000V${B - 14}H-400z" fill="#5f7a5c"/><path d="M-400 -88H1000" stroke="#24312b" stroke-width="4"/><rect x="-400" y="${B - 14}" width="1400" height="300" fill="#b4b9b3"/><path d="M-400 ${B - 14}H1000" stroke="#46604a" stroke-width="3"/>
<ellipse cx="${m}" cy="${B + 6}" rx="${c.L * .5}" ry="6" fill="#23282b" opacity=".2"/><path d="M${m - 15} -900h30V${B}h-30z" fill="#f2b632" stroke="${O}" stroke-width="1.200"/><path d="M${m - 15} -900h8V${B}h-8z" fill="#d99a1c"/><path d="M${m - 34} ${B - 2}h68v7h-68z" fill="${O}"/>
${boden(c)}<path d="M${m - 62} -9h124v6h-124z" fill="#c98a12" stroke="${O}" stroke-width="1.200"/><path d="M${m - 62} -20h14v12h-14zM${m + 48} -20h14v12h-14z" fill="${O}"/>
${CarArt.draw(j.car, Karo.auto(j))}
${stellen(c, gr).map(([o, t, d, [x, y]]) => { const n = (SCENES[o] ? [o] : rund(o, c)).reduce((a, s) => a + raus(j, s), 0); return `<g class="stelle ${n ? 'offen' : ''}" data-a="ort" data-id="${o}" role="button" tabindex="0" aria-label="${t}"><path d="${d}" ${/haube|blech|heck/.test(o) ? `clip-path="url(#${u})"` : ''}/>${zettel(x, y, t)}</g>`; }).join('')}</svg>`;
  }

  const zahlRaus = (n) => (n ? `<i>${n}</i>` : '');
  /** Große Kachel für einen Ort mit eigenem Bild: Sie zeigt ihn, wie er gerade aussieht */
  const raumkachel = (j, c, o, da) => `<button class="raumkachel" data-a="grp" data-id="${o}">${GANZ[o].klein(j, c)}<b>${GANZ[o].name(c)}</b><small>${GANZ[o].kurz(c)}</small>${zahlRaus(da.reduce((a, s) => a + raus(j, s), 0))}</button>`;
  /** Ganze Karte: Auto oben, darunter Motorraum und Unterboden als Bild und alle übrigen Baugruppen nach Ort */
  function ganz(j, c, gr, bank) {
    const da = (l) => orte(c).filter((q) => l.includes(q[0])).flatMap((q) => q[2]).filter((s) => gr.includes(s));
    const schmal = (t, l) => `<h3>${t}</h3><div class="schmal${l.length > 5 ? ' sechs' : ''}">${l.map((s) => `<button data-a="grp" data-id="${s}" aria-label="${lang(s)}">${zeichen(s)}<span>${SCHMAL[s] || lang(s)}</span>${zahlRaus(raus(j, s))}</button>`).join('')}</div>`;
    const kacheln = (t, l) => (l.length > 4 && !l.some((s) => SCENES[s].bank) && t === TAFEL[0][0] ? schmal(t, l) : l.length ? `<h3>${t}</h3>${l.map((s) => `<button data-a="grp" data-id="${s}"${SCENES[s].bank ? ' class="holz"' : l.length === 4 ? ' class="halb"' : ''}>${zeichen(s)}<span>${lang(s)}</span>${zahlRaus(raus(j, s))}</button>`).join('')}` : '');
    return `<div class="autokarte">${autobild(j, c, gr)}<div class="orte">${KACHEL.map((o) => raumkachel(j, c, o, rund(o, c).filter((s) => gr.includes(s)))).join('')}${kacheln('Auf der Werkbank', gr.filter((s) => SCENES[s].bank))}${TAFEL.map(([t, l]) => kacheln(t, da(l))).join('')}</div>${bank}</div>`;
  }
  /** Schmale Leiste über dem Bild: zurück zum Auto oder in den Motorraum oder Unterboden, daneben die Nachbarn am selben Ort. Bremse und Achse sieht man von außen und von unten, darum führen von dort beide Wege. Den Antrieb vorn sieht man von oben und von unten, zurück geht es dorthin, woher man kam (her). */
  function leiste(j, c, gr, s, her) {
    const o = ortVon(s, c), l = orte(c).filter((q) => (NACHBARN[o] || [o]).includes(q[0])).flatMap((q) => q[2]).filter((x) => gr.includes(x)), heim = s === 'eantr' && !c.heck && GANZ[her] ? her : GANZ[o] ? o : HEIM[o] || (NACHBARN[o] ? 'unten' : '');
    const [, , d] = stellen(c, gr).find((q) => q[0] === s || q[0] === o || q[0] === HEIM[o]), u = `kb${++uid}`;
    const auto = `<button class="zumauto" data-a="karte" aria-label="Zum ganzen Auto"><svg viewBox="-8 ${-c.H - 4} ${c.L + 16} ${c.H + 20}"><defs><clipPath id="${u}"><path d="${CarArt.path(c.body)}"/></clipPath></defs>${CarArt.draw(j.car, Karo.auto(j))}<path d="${d}" fill="#f2b632" fill-opacity=".8" stroke="${O}" stroke-width="5" ${/haube|blech|heck|tief/.test(o) ? `clip-path="url(#${u})"` : ''}/></svg><span>Auto</span></button>`;
    const raum = heim && heim !== s ? `<button class="zumauto raumzu" data-a="grp" data-id="${heim}" aria-label="${GANZ[heim].name(c)}">${GANZ[heim].klein(j, c, s)}<span>${GANZ[heim].name(c)}</span></button>` : '';
    return `<div class="wo ${raum && heim !== o && l.length > 5 ? 'viele' : ''}">${heim === o && raum ? raum : auto + raum}${l.map((x) => `<button data-a="grp" data-id="${x}" class="${SCENES[x].bank ? 'holz ' : ''}${x === s ? 'an' : ''}" aria-label="${lang(x)}">${zeichen(x)}<span>${NAME[x]}</span>${zahlRaus(raus(j, x))}</button>`).join('')}</div>`;
  }
  window.Karte = { orte, HEIM, GANZ, ganz, leiste, ortVon, zeichen };
})();
