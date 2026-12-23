/* Verfliest: die Baustellen. Zeichen im Plan: . Boden, o Rohr, X Einbau, # Wand. Höchstens 8 breit und 9 hoch.
   Die Sternegrenzen in ZIELE sind mit test/ziele.js ausgerechnet. Nach jeder Regeländerung neu rechnen. */
(() => {
  const B = (id, name, kunde, text, wuensche, runden, plan, mehr) => ({ id, name, kunde, text, wuensche: wuensche.split(' '), runden, raum: plan.split('/'), ...mehr });
  const BAUSTELLEN = [
    B('klo', 'Gäste-WC', 'Frau Navratil', 'Klein, aber mein. Und bitte rot am Rand.', 'rand', 9, '...../...../...../...../...../.....'),
    B('speis', 'Speisekammer', 'Herr Blaha', 'Große Fliesen, wenig putzen.', 'gross', 9, '....../....../....../....../....../......'),
    B('dusche', 'Dusche', 'Familie Hrdlicka', 'In der Mitte schaut ein Rohr heraus. Es stört uns nicht.', 'allein', 9, '....../....../..o.../....../....../......'),
    B('vorzimmer', 'Vorzimmer', 'Herr Sedlak', 'Schlank machen, bitte. Den Raum, nicht mich.', 'laengs', 9, '...../...../...../...../...../...../.....'),
    B('wasch', 'Waschküche', 'Hausverwaltung', 'Die Maschinen bleiben stehen. Fliesen Sie drumherum.', 'wanne', 9, 'XX...../XX...../......./......./.....XX/.....XX'),
    B('kueche', 'Kleine Küche', 'Oma Erna', 'Früher waren die Fugen gerade und man war zufrieden.', 'kreuz', 11, '....../....../....../....../....../......'),
    B('balkon', 'Balkon', 'WG Neubaugasse', 'Hauptsache bunt. Und bis Freitag.', 'reihe klein', 10, '......../......../......../......../........'),
    B('bad', 'Badezimmer', 'Frau Doktor Pichler', 'Die Wanne ist frei stehend. Der Preis hoffentlich nicht.', 'wanne ganz', 11, '......./......./..XXX../..XXX../......./......./...o...'),
    B('stiege', 'Stiegenhaus', 'Hausmeister Kraus', 'Über Eck, und dass mir keiner drauf ausrutscht.', 'laeufer rand', 11, '....###/....###/....###/......./......./......./.......'),
    B('katz', 'Katzencafé', 'Mizzi', 'Die Katze gehört dazu. Sie sucht sich ihren Platz selbst.', 'flaeche', 11, '......./......./......./...X.../......./.......', { tier: true }),
    B('kiosk', 'Würstelstand', 'Leopold Knacker', 'Senfspritzer sollen nicht auffallen.', 'allein ecken', 10, '#....../......./..XXX../......./......./......#'),
    B('terrasse', 'Terrasse', 'Familie Gruber', 'Wir haben Quadrate gekauft. Glauben wir.', 'quadrat spiegel', 12, '......../......../......../......../......../........'),
    B('fleisch', 'Fleischerei', 'Herr Radatz', 'Weiß bei der Theke. Den Rest wischt man eh weg.', 'wanne wenig', 11, 'XXXX.../......./......./......./...XXXX/......./.......'),
    B('pizza', 'Pizzeria', 'Signor Bruno', 'Rund kann der Ofen nicht, also muss der Boden.', 'rand flaeche', 12, '##....##/#......#/......../...XX.../...XX.../......../#......#/##....##'),
    B('schule', 'Schulklo', 'Direktorin Weiß', 'Vier Rohre. Fragen Sie nicht.', 'klein wenig', 11, '......./.o...o./......./......./.o...o./.......'),
    B('friseur', 'Salon Haarscharf', 'Jacqueline', 'Symmetrisch wie ein guter Scheitel.', 'spiegel laengs', 12, '......./......./.X...X./......./.X...X./......./.......'),
    B('kapelle', 'Kapelle', 'Pfarrer Alois', 'Der Läufer führt zum Altar. Bitte am Stück.', 'laeufer ecken', 12, '##...##/......./......./#.....#/#.....#/#.....#/#.....#/#.....#'),
    B('labor', 'Labor', 'Professor Zwickl', 'Alles muss messbar sein, auch die Buntheit.', 'reihe quadrat', 12, '......../......../..o..o../......../......../......../........'),
    B('ubahn', 'U-Bahn-Station', 'Wiener Tiefbau', 'Säulen bleiben. Zug fährt ab.', 'gross allein', 13, '......../......../.X.XX.X./......../......../......../........'),
    B('altbau', 'Altbau', 'Baronin Trauttmann', 'Schief war es immer. Schön war es auch immer.', 'ganz rand laeufer', 12, '#......#/......../......../###..###/......../......../#......#/#......#'),
    B('hotel', 'Hotelhalle', 'Direktor Sacherl', 'Drei Wünsche, wie im Märchen. Nur mit Rechnung.', 'gross ecken wenig', 14, '......../......../...XX.../...XX.../......../......../......../........'),
    B('tierarzt', 'Tierarzt', 'Doktor Wuff', 'Die Patientin läuft gerade frei herum.', 'klein spiegel rand', 13, '......./......./..o.o../......./......./......./.......', { tier: true }),
    B('becken', 'Hallenbad', 'Bademeister Kurt', 'Nicht vom Beckenrand springen, bevor es trocken ist.', 'flaeche laengs ganz', 14, '......../......../..XXXX../..XXXX../..XXXX../......../......../...oo...'),
    B('meister', 'Meisterprüfung', 'Die Innung', 'Oma Erna sitzt in der Kommission.', 'kreuz allein quadrat', 14, '#......#/......../..o..o../......../......../..o..o../......../#......#'),
  ];
  /* Saat der Paletten, dann die Punkte für 1, 2, 3 Sterne */
  const ZIELE = {
    klo: [1, 34, 45, 46], speis: [302, 37, 44, 46], dusche: [103, 35, 44, 45], vorzimmer: [4, 30, 36, 40],
    wasch: [305, 34, 46, 52], kueche: [206, 39, 46, 47], balkon: [107, 52, 62, 66], bad: [108, 51, 63, 66],
    stiege: [9, 55, 65, 70], katz: [10, 36, 46, 50], kiosk: [311, 46, 54, 58], terrasse: [112, 58, 70, 78],
    fleisch: [13, 54, 63, 71], pizza: [314, 55, 66, 70], schule: [215, 56, 71, 76], friseur: [316, 59, 73, 79],
    kapelle: [217, 61, 80, 86], labor: [318, 83, 102, 107], ubahn: [319, 62, 76, 78], altbau: [220, 75, 89, 97],
    hotel: [121, 99, 120, 122], tierarzt: [122, 71, 90, 97], becken: [123, 77, 90, 97], meister: [224, 79, 95, 108],
  };
  BAUSTELLEN.forEach((b, i) => { const [saat, ...ziel] = ZIELE[b.id] || [i, 1, 2, 3]; b.saat = saat; b.ziel = ziel; });

  /* Räume fürs Wettfliesen, nach Größe */
  const WETT = {
    klein: [['Kammerl', '...../...../..o../...../...../.....'], ['Winkelbad', '...###/...###/....../....../..o.../......'], ['Podest', '#....#/....../....../....../....../#....#'], ['Ofenecke', 'XX..../XX..../....../....../...o../......']],
    mittel: [['Gemeinschaftsbad', '......./......./..o.o../......./......./.......'], ['Milchladen', '......./......./..XXX../......./......./...o...'], ['Durchgang', '####.../####.../......./......./......./...o.../.......'], ['Erker', '##...##/#.....#/......./...o.../......./......./.......']],
    gross: [['Tanzcafé', '......../......../..o..o../......../......../......../........'], ['Markthalle', '......../......../..XX..../..XX.o../......../......../........'], ['Brunnenhof', '#......#/......../......../...XX.../...XX.../......../..o..o../#......#']],
  };
  const RUNDEN = { klein: 9, mittel: 12, gross: 15 };
  const zerlegt = Object.fromEntries(Object.entries(WETT).map(([k, l]) => [k, l.map(([name, p]) => ({ name, raum: p.split('/') }))]));
  const api = { BAUSTELLEN, WETT: zerlegt, RUNDEN };
  if (typeof module !== 'undefined') module.exports = api; else window.Raeume = api;
})();
