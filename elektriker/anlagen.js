/* Die Anlagen: Räume, Kästen, Leitungen. So wie sie hier stehen, sind sie heil.
   Leitung: k(id, von, nach, Aderart, mm², Meter, 'Ader Klemme>Klemme …', { q wählbar … })
   Ein leeres Ende (">" ohne Klemme) heißt: die Ader bleibt frei.
   soll beschreibt, was bei der Abnahme gehen muss. */
(() => {
  const FARBEN = { 3: 'bn bl gg', 5: 'bn sw gr bl gg', '2a': 'sw gr', '3a': 'sw gr rt' };
  const k = (id, von, nach, typ, q, len, plan, plus) => {
    const m = Object.fromEntries(plan.split(' ').map((s) => { const [f, r] = s.split(':'), [a, b] = r.split('>'); return [f, [a || null, b || null]]; }));
    return { id, von, nach, typ, q, len, adern: FARBEN[typ].split(' ').map((f) => [f, ...(m[f] || [null, null])]), ...plus };
  };
  const FI = (id) => ({ id, art: 'FI', n: 'FI 40 A, 30 mA' });
  const LS = (id, fuer, c, a, ph, fi, plus) => ({ id, art: 'LS', pol: 1, fuer, c, a, ph, fi, ...plus });
  const uv = (x, y, geraete, plus) => ({ id: 'UV', art: 'uv', n: 'Verteiler', x, y, geraete, ...plus });
  const D = (id, x, y, n = 6, name = 'Abzweigdose') => ({ id, art: 'dose', n, name, x, y });
  const box = (id, art, name, x, y, plus) => ({ id, art, name, x, y, ...plus });
  const G = {
    sauger: { n: 'Staubsauger', d: 'der Staubsauger', b: 'sauger', P: 1500 }, foen: { n: 'Föhn', d: 'der Föhn', b: 'foen', P: 1800 }, wasch: { n: 'Waschmaschine', d: 'die Waschmaschine', b: 'wasch', P: 2100, leck: 1 },
    kuehl: { n: 'Kühlschrank', d: 'der Kühlschrank', b: 'kuehl', P: 140, an: 1 }, spuel: { n: 'Geschirrspüler', d: 'der Geschirrspüler', b: 'spuel', P: 2100, leck: 1 }, kocher: { n: 'Wasserkocher', d: 'der Wasserkocher', b: 'kocher', P: 2000 },
    pumpe: { n: 'Teichpumpe', d: 'die Teichpumpe', b: 'pumpe', P: 90, an: 1 }, grill: { n: 'Elektrogrill', d: 'der Elektrogrill', b: 'grill', P: 2000 }, radio: { n: 'Radio', d: 'das Radio', b: 'radio', P: 25, elek: 1, an: 1 },
    pc: { n: 'PC-Platz', d: 'der PC-Platz', b: 'pc', P: 450, leck: 8, elek: 1, an: 1 }, druck: { n: 'Drucker', d: 'der Drucker', b: 'druck', P: 300, leck: 2, elek: 1, an: 1 }, traenke: { n: 'Tränkeheizung', d: 'die Tränkeheizung', b: 'traenke', P: 1000, leck: 1, an: 1 },
    tv: { n: 'Fernseher', d: 'der Fernseher', b: 'tv', P: 120, elek: 1, an: 1 }, lader: { n: 'Handylader', d: 'der Handylader', b: 'lader', P: 20, elek: 1, an: 1 },
  };

  const L = {
    kammer: {
      n: 'Abstellraum', stufe: 0, raeume: [['flur', 0, 0, 118, 190], ['kammer', 122, 0, 238, 190]],
      boxen: [uv(48, 82, [FI('F1'), LS('Q1', 'Abstellraum', 'B', 13, 'L1', 'F1')]), D('D1', 196, 26), box('S1', 'aus', 'Schalter', 146, 108), box('LA1', 'lampe', 'Deckenlampe', 262, 34, { P: 12 }), box('ST1', 'steck', 'Steckdose', 316, 150, { g: G.sauger })],
      kabel: [k('k1', 'UV', 'D1', 3, 1.5, 9, 'bn:Q1>w1 bl:N1>w2 gg:PE>w3'), k('k2', 'D1', 'S1', 3, 1.5, 3, 'bn:w1>L bl:w4>1 gg:w3>'), k('k3', 'D1', 'LA1', 3, 1.5, 3, 'bn:w4>L bl:w2>N gg:w3>PE'), k('k4', 'D1', 'ST1', 3, 1.5, 5, 'bn:w1>L bl:w2>N gg:w3>PE')],
      soll: { licht: [{ l: ['LA1'], s: [['S1', 'a']] }] },
    },
    bad: {
      n: 'Badezimmer', stufe: 0, raeume: [['flur', 0, 0, 100, 190], ['bad', 104, 0, 256, 190]],
      boxen: [uv(48, 82, [FI('F1'), LS('Q1', 'Licht Bad', 'B', 13, 'L1', 'F1'), LS('Q2', 'Steckdose Spiegel', 'B', 16, 'L2', 'F1'), LS('Q3', 'Waschmaschine', 'B', 16, 'L3', 'F1')]), D('D1', 160, 24), box('S1', 'serie', 'Serienschalter', 122, 106), box('LA1', 'lampe', 'Deckenlampe', 236, 32, { P: 14 }), box('LA2', 'lampe', 'Spiegellampe', 186, 62, { P: 8 }), box('ST1', 'steck', 'Steckdose Spiegel', 212, 100, { g: G.foen }), box('ST2', 'steck', 'Steckdose Waschmaschine', 334, 104, { g: G.wasch })],
      kabel: [k('k1', 'UV', 'D1', 3, 1.5, 8, 'bn:Q1>w1 bl:N1>w2 gg:PE>w3'), k('k2', 'D1', 'S1', 5, 1.5, 3, 'bn:w1>L sw:w4>1 gr:w5>2 bl:> gg:w3>'), k('k3', 'D1', 'LA1', 3, 1.5, 3, 'bn:w4>L bl:w2>N gg:w3>PE'), k('k4', 'D1', 'LA2', 3, 1.5, 2, 'bn:w5>L bl:w2>N gg:w3>PE'), k('k5', 'UV', 'ST1', 3, 2.5, 11, 'bn:Q2>L bl:N1>N gg:PE>PE'), k('k6', 'UV', 'ST2', 3, 2.5, 14, 'bn:Q3>L bl:N1>N gg:PE>PE')],
      soll: { licht: [{ l: ['LA1'], s: [['S1', 'a']] }, { l: ['LA2'], s: [['S1', 'b']] }] },
    },
    treppe: {
      n: 'Reihenhaus', stufe: 0, raeume: [['oben', 0, 0, 360, 92], ['unten', 0, 96, 360, 94]],
      boxen: [uv(42, 138, [FI('F1'), LS('Q1', 'Stiege und Diele', 'B', 13, 'L1', 'F1'), LS('Q2', 'Wohnzimmer', 'B', 16, 'L2', 'F1')]), D('D1', 170, 108), box('S1', 'wechsel', 'Schalter unten', 108, 150), box('S2', 'wechsel', 'Schalter oben', 122, 52), box('LA1', 'lampe', 'Stiegenlampe', 196, 26, { P: 15 }), box('ST1', 'steck', 'Steckdose Diele', 236, 168, { g: G.sauger }), box('ST2', 'steck', 'Steckdose Wohnzimmer', 318, 168, { g: G.tv })],
      kabel: [k('k1', 'UV', 'D1', 3, 1.5, 10, 'bn:Q1>w1 bl:N1>w2 gg:PE>w3'), k('k2', 'D1', 'S1', 5, 1.5, 4, 'bn:w1>L sw:w5>1 gr:w6>2 bl:> gg:w3>'), k('k3', 'D1', 'S2', 5, 1.5, 5, 'bn:w4>L sw:w5>1 gr:w6>2 bl:> gg:w3>'), k('k4', 'D1', 'LA1', 3, 1.5, 5, 'bn:w4>L bl:w2>N gg:w3>PE'), k('k5', 'D1', 'ST1', 3, 1.5, 5, 'bn:w1>L bl:w2>N gg:w3>PE'), k('k6', 'UV', 'ST2', 3, 2.5, 13, 'bn:Q2>L bl:N1>N gg:PE>PE')],
      soll: { licht: [{ l: ['LA1'], s: [['S1', 'a'], ['S2', 'a']] }] },
    },
    haus3: {
      n: 'Stiegenhaus mit drei Schaltern', stufe: 1, raeume: [['stock', 0, 0, 360, 62, 2], ['stock', 0, 64, 360, 62, 1], ['stock', 0, 128, 360, 62, 0]],
      boxen: [uv(40, 158, [FI('F1'), LS('Q1', 'Stiegenlicht', 'B', 13, 'L2', 'F1')]), D('D1', 178, 138, 8, 'Dose Erdgeschoss'), D('D2', 178, 10, 6, 'Dose 2. Stock'), box('S1', 'wechsel', 'Schalter Erdgeschoss', 116, 160), box('S2', 'kreuz', 'Schalter 1. Stock', 116, 98), box('S3', 'wechsel', 'Schalter 2. Stock', 116, 36), box('LA1', 'lampe', 'Lampe 2. Stock', 244, 18, { P: 12 }), box('LA2', 'lampe', 'Lampe 1. Stock', 244, 80, { P: 12 })],
      kabel: [k('k1', 'UV', 'D1', 3, 1.5, 8, 'bn:Q1>w1 bl:N1>w2 gg:PE>w3'), k('k2', 'D1', 'S1', 5, 1.5, 4, 'bn:w1>L sw:w5>1 gr:w6>2 bl:> gg:w3>'), k('k3', 'D1', 'S2', 5, 1.5, 6, 'bn:w5>1 sw:w6>2 gr:w7>3 bl:w8>4 gg:w3>'), k('k4', 'D1', 'D2', 5, 1.5, 9, 'bn:> sw:w7>w5 gr:w8>w6 bl:w2>w2 gg:w3>w3'), k('k5', 'D2', 'S3', 5, 1.5, 4, 'bn:w4>L sw:w5>1 gr:w6>2 bl:> gg:w3>'), k('k6', 'D2', 'LA1', 3, 1.5, 3, 'bn:w4>L bl:w2>N gg:w3>PE'), k('k7', 'D2', 'LA2', 3, 1.5, 6, 'bn:w4>L bl:w2>N gg:w3>PE')],
      soll: { licht: [{ l: ['LA1', 'LA2'], s: [['S1', 'a'], ['S2', 'a'], ['S3', 'a']] }] },
    },
    taster: {
      n: 'Stiegenhaus mit Tastern', stufe: 1, raeume: [['stock', 0, 0, 360, 62, 2], ['stock', 0, 64, 360, 62, 1], ['stock', 0, 128, 360, 62, 0]],
      boxen: [uv(40, 158, [FI('F1'), LS('Q1', 'Stiegenlicht', 'B', 13, 'L1', 'F1'), { id: 'K1', art: 'SR', n: 'N1', von: 'Q1' }]), D('D1', 178, 74, 6), box('T1', 'taster', 'Taster Erdgeschoss', 116, 160), box('T2', 'taster', 'Taster 1. Stock', 116, 98), box('T3', 'taster', 'Taster 2. Stock', 116, 36), box('LA1', 'lampe', 'Lampe 2. Stock', 244, 18, { P: 12 }), box('LA2', 'lampe', 'Lampe Erdgeschoss', 244, 144, { P: 12 })],
      kabel: [k('k1', 'UV', 'D1', 5, 1.5, 10, 'bn:Q1>w1 sw:K1.A1>w4 gr:K1.2>w5 bl:N1>w2 gg:PE>w3'), k('k2', 'D1', 'T1', 3, 1.5, 6, 'bn:w1>L bl:w4>1 gg:>'), k('k3', 'D1', 'T2', 3, 1.5, 3, 'bn:w1>L bl:w4>1 gg:>'), k('k4', 'D1', 'T3', 3, 1.5, 6, 'bn:w1>L bl:w4>1 gg:>'), k('k5', 'D1', 'LA1', 3, 1.5, 6, 'bn:w5>L bl:w2>N gg:w3>PE'), k('k6', 'D1', 'LA2', 3, 1.5, 6, 'bn:w5>L bl:w2>N gg:w3>PE')],
      soll: { licht: [{ l: ['LA1', 'LA2'], t: ['T1', 'T2', 'T3'], k: 'K1' }] },
    },
    kueche: {
      n: 'Küche', stufe: 1, raeume: [['flur', 0, 0, 80, 190], ['kueche', 84, 0, 276, 190]],
      boxen: [uv(40, 82, [FI('F1'), LS('Q1', 'Herd', 'B', 16, 'L1', 'F1', { pol: 3 }), LS('Q2', 'Geschirrspüler', 'B', 16, 'L2', 'F1'), FI('F2'), LS('Q3', 'Steckdosen Küche', 'B', 16, 'L3', 'F2'), LS('Q4', 'Licht Küche', 'B', 13, 'L1', 'F2')]), D('D1', 298, 82, 3), D('D2', 132, 18, 6), box('S1', 'aus', 'Lichtschalter', 98, 106), box('LA1', 'lampe', 'Küchenlampe', 206, 34, { P: 18 }), box('HD', 'herd', 'Herdanschluss', 190, 168), box('ST1', 'steck', 'Steckdose Geschirrspüler', 246, 168, { g: G.spuel }), box('ST2', 'steck', 'Steckdose Kühlschrank', 338, 92, { g: G.kuehl }), box('ST3', 'steck', 'Steckdose Arbeitsplatte', 262, 104, { g: G.kocher })],
      kabel: [k('k1', 'UV', 'HD', 5, 2.5, 12, 'bn:Q1.1>L1 sw:Q1.2>L2 gr:Q1.3>L3 bl:N1>N gg:PE>PE'), k('k2', 'UV', 'ST1', 3, 2.5, 13, 'bn:Q2>L bl:N1>N gg:PE>PE'), k('k3', 'UV', 'D1', 3, 2.5, 14, 'bn:Q3>w1 bl:N2>w2 gg:PE>w3'), k('k4', 'D1', 'ST2', 3, 2.5, 3, 'bn:w1>L bl:w2>N gg:w3>PE'), k('k5', 'D1', 'ST3', 3, 2.5, 3, 'bn:w1>L bl:w2>N gg:w3>PE'), k('k6', 'UV', 'D2', 3, 1.5, 7, 'bn:Q4>w1 bl:N2>w2 gg:PE>w3'), k('k7', 'D2', 'S1', 3, 1.5, 3, 'bn:w1>L bl:w4>1 gg:w3>'), k('k8', 'D2', 'LA1', 3, 1.5, 4, 'bn:w4>L bl:w2>N gg:w3>PE')],
      soll: { licht: [{ l: ['LA1'], s: [['S1', 'a']] }], herd: 'HD' },
    },
    garten: {
      n: 'Garten mit Teich', stufe: 0, nass: 1, raeume: [['flur', 0, 0, 86, 190], ['garten', 90, 0, 270, 190]],
      boxen: [uv(42, 82, [FI('F1'), LS('Q1', 'Steckdosen außen', 'B', 16, 'L1', 'F1'), LS('Q2', 'Licht außen', 'B', 13, 'L2', 'F1')]), box('ST1', 'steck', 'Steckdose Terrasse', 126, 138, { g: G.grill }), box('ST2', 'steck', 'Steckdose Teich', 288, 150, { g: G.pumpe }), box('BM1', 'bm', 'Bewegungsmelder', 122, 52), box('LA1', 'lampe', 'Wegleuchte', 206, 122, { P: 10 })],
      kabel: [k('k1', 'UV', 'ST1', 3, 2.5, 9, 'bn:Q1>L bl:N1>N gg:PE>PE'), k('k2', 'ST1', 'ST2', 3, 2.5, 24, 'bn:L>L bl:N>N gg:PE>PE', { erde: 1 }), k('k3', 'UV', 'BM1', 3, 1.5, 7, 'bn:Q2>L bl:N1>N gg:PE>PE'), k('k4', 'BM1', 'LA1', 3, 1.5, 14, 'bn:S>L bl:N>N gg:PE>PE', { erde: 1 })],
      soll: { licht: [{ l: ['LA1'], bm: 'BM1' }] },
    },
    garage: {
      n: 'Garage mit Wallbox', stufe: 2, raeume: [['flur', 0, 0, 80, 190], ['garage', 84, 0, 276, 190]],
      boxen: [uv(40, 82, [FI('F1'), LS('Q1', 'Garage Licht, Tor', 'B', 13, 'L1', 'F1'), FI('F2'), LS('Q2', 'Wallbox', 'C', 20, 'L1', 'F2', { pol: 3 })]), D('D1', 140, 18), box('S1', 'aus', 'Schalter', 104, 106), box('LA1', 'lampe', 'Garagenlampe', 218, 26, { P: 20 }), box('ST1', 'steck', 'Steckdose Werkbank', 322, 104, { g: G.lader }), box('WB', 'wallbox', 'Wallbox', 142, 112)],
      kabel: [k('k1', 'UV', 'D1', 3, 1.5, 9, 'bn:Q1>w1 bl:N1>w2 gg:PE>w3'), k('k2', 'D1', 'S1', 3, 1.5, 3, 'bn:w1>L bl:w4>1 gg:w3>'), k('k3', 'D1', 'LA1', 3, 1.5, 4, 'bn:w4>L bl:w2>N gg:w3>PE'), k('k4', 'D1', 'ST1', 3, 1.5, 8, 'bn:w1>L bl:w2>N gg:w3>PE'), k('k5', 'UV', 'WB', 5, 2.5, 18, 'bn:Q2.1>L1 sw:Q2.2>L2 gr:Q2.3>L3 bl:N2>N gg:PE>PE')],
      soll: { licht: [{ l: ['LA1'], s: [['S1', 'a']] }], wallbox: 'WB' },
    },
    altbau: {
      n: 'Altbauküche von 1961', stufe: 1, alt: 1, raeume: [['flur', 0, 0, 86, 190], ['alt', 90, 0, 270, 190]],
      boxen: [uv(42, 82, [LS('Q1', 'Küche', 'B', 13, 'L1', null)]), D('D1', 168, 22), box('S1', 'aus', 'Drehschalter', 110, 106), box('LA1', 'lampe', 'Küchenlampe', 234, 34, { P: 40 }), box('ST1', 'steck', 'Steckdose Kühlschrank', 330, 106, { g: G.kuehl, br: 1 }), box('ST2', 'steck', 'Steckdose Radio', 196, 102, { g: G.radio, br: 1 })],
      kabel: [k('k1', 'UV', 'D1', '2a', 1.5, 9, 'sw:Q1>w1 gr:N0>w2'), k('k2', 'D1', 'S1', '2a', 1.5, 3, 'sw:w1>L gr:w4>1'), k('k3', 'D1', 'LA1', '3a', 1.5, 3, 'sw:w4>L gr:w2>N rt:w2>PE'), k('k4', 'D1', 'ST1', '2a', 1.5, 7, 'sw:w1>L gr:w2>N'), k('k5', 'D1', 'ST2', '2a', 1.5, 3, 'sw:w1>L gr:w2>N')],
      soll: { licht: [{ l: ['LA1'], s: [['S1', 'a']] }] },
    },
    werkstatt: {
      n: 'Tischlerei, Absauganlage', stufe: 2, raeume: [['werk', 0, 0, 360, 190]],
      boxen: [uv(44, 82, [FI('F1'), LS('Q1', 'Motor', 'C', 10, 'L1', 'F1', { pol: 3 }), LS('Q2', 'Steuerung', 'B', 6, 'L1', 'F1'), { id: 'K1', art: 'SCH', n: 'N1', von: 'Q1' }], { name: 'Schaltschrank' }), box('TK', 'tk', 'Tasterkasten', 142, 108), box('M1', 'motor', 'Motor der Absaugung', 268, 128)],
      kabel: [k('k1', 'UV', 'TK', 5, 1.5, 8, 'bn:Q2>0a sw:K1.13>0b gr:K1.A1>1b bl:> gg:PE>'), k('k2', 'UV', 'M1', 5, 2.5, 14, 'bn:K1.T1>U sw:K1.T2>V gr:K1.T3>W bl:> gg:PE>PE')],
      soll: { motor: 'M1' },
    },
    buero: {
      n: 'Steuerbüro', stufe: 2, alle: 1, raeume: [['buero', 0, 0, 360, 190]],
      boxen: [uv(36, 66, [FI('F1'), LS('Q1', 'Platz 1', 'B', 16, 'L1', 'F1'), LS('Q2', 'Platz 2', 'B', 16, 'L1', 'F1'), LS('Q3', 'Platz 3', 'B', 16, 'L1', 'F2'), FI('F2'), LS('Q4', 'Drucker', 'B', 16, 'L1', 'F2')], { um: 1 }), box('ST1', 'steck', 'Steckdose Platz 1', 104, 160, { g: G.pc }), box('ST2', 'steck', 'Steckdose Platz 2', 184, 160, { g: G.pc }), box('ST3', 'steck', 'Steckdose Platz 3', 264, 160, { g: G.pc }), box('ST4', 'steck', 'Steckdose Drucker', 334, 160, { g: G.druck })],
      kabel: [k('k1', 'UV', 'ST1', 3, 2.5, 10, 'bn:Q1>L bl:N1>N gg:PE>PE'), k('k2', 'UV', 'ST2', 3, 2.5, 13, 'bn:Q2>L bl:N1>N gg:PE>PE'), k('k3', 'UV', 'ST3', 3, 2.5, 16, 'bn:Q3>L bl:N2>N gg:PE>PE'), k('k4', 'UV', 'ST4', 3, 2.5, 19, 'bn:Q4>L bl:N2>N gg:PE>PE')],
      soll: { licht: [] },
    },
    stall: {
      n: 'Kuhstall mit eigenem Erder', stufe: 2, raeume: [['stall', 0, 0, 360, 190]],
      boxen: [uv(40, 76, [FI('F1'), LS('Q1', 'Tränke', 'B', 16, 'L1', 'F1'), LS('Q2', 'Licht Stall', 'B', 13, 'L2', 'F1')], { tt: 1, re: 28 }), D('D1', 150, 20), box('S1', 'aus', 'Schalter', 92, 104), box('LA1', 'lampe', 'Stallampe', 222, 28, { P: 24 }), box('ST1', 'steck', 'Steckdose Tränke', 320, 104, { g: G.traenke })],
      kabel: [k('k1', 'UV', 'D1', 3, 1.5, 9, 'bn:Q2>w1 bl:N1>w2 gg:PE>w3'), k('k2', 'D1', 'S1', 3, 1.5, 3, 'bn:w1>L bl:w4>1 gg:w3>'), k('k3', 'D1', 'LA1', 3, 1.5, 4, 'bn:w4>L bl:w2>N gg:w3>PE'), k('k4', 'UV', 'ST1', 3, 2.5, 22, 'bn:Q1>L bl:N1>N gg:PE>PE')],
      soll: { licht: [{ l: ['LA1'], s: [['S1', 'a']] }] },
    },
  };
  Object.entries(L).forEach(([id, A]) => { A.id = id; A.boxen.forEach((b) => { if (typeof b.n === 'string' && !b.name) b.name = b.n; }); A.box = Object.fromEntries(A.boxen.map((b) => [b.id, b])); });

  /** Frischer, heiler Zustand einer Anlage. */
  function neueAnlage(anl) {
    const A = L[anl], S = { anl, b: {}, k: {} };
    A.boxen.forEach((b) => {
      const st = { d: {}, gd: {} };
      if (b.art === 'uv') b.geraete.forEach((g) => { st[g.id] = g.art === 'FI' || g.art === 'LS' ? 1 : 0; });
      if (b.art === 'steck') { st.stk = 1; st.an = b.g.an || 0; if (b.br) st.br = 1; }
      if (b.art === 'bm') st.mel = 0;
      S.b[b.id] = st;
    });
    A.kabel.forEach((c) => { S.k[c.id] = { id: c.id, von: c.von, nach: c.nach, q: c.q, len: c.len, typ: c.typ, iso: [], adern: Object.fromEntries(c.adern.map(([f, a, b]) => [f, { a, b, ra: 0, rb: 0 }])) }; });
    return S;
  }
  window.Anlagen = L;
  window.neueAnlage = neueAnlage;
})();
